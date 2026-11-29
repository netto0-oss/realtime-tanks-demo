import assert from "node:assert/strict";
import { test } from "node:test";
import { battleFixture } from "./fixture";

const openBattle = battleFixture();

test("팀당 미니언 3마리가 이동해 교전하고 수가 줄어든다 (현재 동작)", async (t) => {
  const { room } = await openBattle(t);
  const minions = room.state.minions;
  assert.equal(minions.size, 6);
  const red = [...minions.values()].filter(({ team }) => team === 0);
  const blue = [...minions.values()].filter(({ team }) => team === 1);
  assert.equal(red.length, 3);
  assert.equal(blue.length, 3);
  const [redFront] = red;
  const [blueFront] = blue;
  const redStartX = redFront.x;
  const blueStartX = blueFront.x;
  assert.ok(redStartX < blueStartX);

  room.step(220);
  assert.ok(redFront.x > redStartX && blueFront.x < blueStartX);
  for (const front of [redFront, blueFront]) {
    assert.ok(front.attacks > 0 && front.hp < front.maxHp, "Both teams attack and take damage");
  }

  room.step(100);
  assert.ok(minions.size < 6, "At least one minion must be removed");
  assert.equal(room.state.totalScore, 0);
  assert.deepEqual([room.state.teams[0].score, room.state.teams[1].score], [0, 0]);
});
