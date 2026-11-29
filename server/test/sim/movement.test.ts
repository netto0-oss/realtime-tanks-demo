import assert from "node:assert/strict";
import { test } from "node:test";
import { battleFixture, sendInput, tankFor } from "./fixture";

const openBattle = battleFixture();
const TOLERANCE = 0.1;

test("두 SDK 클라이언트가 같은 방에서 팀 0과 1에 배정된다", async (t) => {
  const { room, first, second } = await openBattle(t);
  assert.equal(first.roomId, second.roomId);
  assert.equal(room.state.tanks.size, 2);
  assert.deepEqual([tankFor(room, first).team, tankFor(room, second).team], [0, 1]);
});

test("moveTo로 장애물 없는 목적지에 12틱 안에 도착한다", async (t) => {
  const { room, first } = await openBattle(t);
  const tank = tankFor(room, first);
  const target = { x: tank.x, y: tank.y + 2 };

  await sendInput(room, first, "moveTo", target);
  room.step(12);

  assert.ok(Math.hypot(tank.x - target.x, tank.y - target.y) <= TOLERANCE);
});

test("moveTo로 벽 뒤를 찍으면 벽의 끝을 돌아 목적지에 도착한다", async (t) => {
  const { room, first } = await openBattle(t);
  const tank = tankFor(room, first);
  // Vertical center wall with a face at x=18 and endpoints at y=19 and y=25.
  const wall = { left: 18, right: 19, top: 19, bottom: 25 };
  tank.x = 16;
  tank.y = 22;
  const target = { x: 21, y: tank.y };

  await sendInput(room, first, "moveTo", target);
  let passedEnd = false;
  for (let tick = 0; tick < 65; tick++) {
    room.step();
    if (tank.x >= wall.left && tank.x <= wall.right) {
      assert.ok(tank.y < wall.top || tank.y > wall.bottom, "The path crossed the wall");
      passedEnd = true;
    }
  }

  assert.ok(passedEnd, "The tank must cross the wall's x-range beyond an endpoint");
  assert.ok(Math.hypot(tank.x - target.x, tank.y - target.y) <= TOLERANCE);
});
