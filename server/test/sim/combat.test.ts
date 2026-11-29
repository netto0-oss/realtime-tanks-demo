import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { battleFixture, fireOnce, sendInput, tankFor } from "./fixture";

const openBattle = battleFixture();

async function setupDuel(t: TestContext) {
  const battle = await openBattle(t);
  const { room, first, second } = battle;
  const attacker = tankFor(room, first);
  const defender = tankFor(room, second);
  // Open lane, facing east. Give the joined tanks time to leave spawn protection.
  attacker.x = 23;
  defender.x = 26;
  attacker.y = defender.y = 15.5;
  room.step(45);
  return { ...battle, attacker, defender };
}

test("적 탱크에 기본탄 1발을 맞히면 체력이 10에서 7이 된다", async (t) => {
  const { room, first, defender } = await setupDuel(t);
  assert.equal(defender.hp, 10);

  await fireOnce(room, first, 90);
  room.step(10);

  assert.equal(defender.hp, 7);
  assert.equal(room.state.bullets.size, 0);
});

test("쉴드 10에 기본탄 1발을 맞히면 쉴드는 7, 체력은 10이다", async (t) => {
  const { room, first, defender } = await setupDuel(t);
  defender.shield = 10;

  await fireOnce(room, first, 90);
  room.step(10);

  assert.equal(defender.shield, 7);
  assert.equal(defender.hp, 10);
});

test("체력 0에서 사망하고 공격자와 공격자 팀 점수가 각각 1 오른다", async (t) => {
  const { room, first, attacker, defender } = await setupDuel(t);
  const team = room.state.teams[attacker.team];
  const playerScore = attacker.score;
  const teamScore = team.score;
  assert.equal(defender.dead, false);
  await fireOnce(room, first, 90);
  defender.hp = 3;
  defender.tHit = attacker.lastShot; // Model a recent hit so auto-recovery cannot heal before impact.
  room.step(10);

  assert.equal(defender.hp, 0);
  assert.equal(defender.dead, true);
  assert.equal(defender.killer, first.sessionId);
  assert.equal(attacker.score, playerScore + 1);
  assert.equal(team.score, teamScore + 1);
});

test("적 포탑이 파괴되면 승리 팀이 설정되고 이후 전투 입력을 무시한다", async (t) => {
  const { room, first } = await openBattle(t);
  const attacker = tankFor(room, first);
  const turret = room.state.turrets.get("1");
  assert.ok(turret);
  assert.equal(room.state.winnerTeam, -1);
  turret.hp = 3;
  attacker.x = turret.x - 3;
  attacker.y = turret.y;
  room.step();

  await fireOnce(room, first, 90);
  room.step(10);

  assert.equal(turret.hp, 0);
  assert.equal(room.state.winnerTeam, attacker.team);
  const { x, y, angle } = attacker;
  await sendInput(room, first, "move", { x: 1, y: 0 });
  assert.deepEqual([attacker.dirX, attacker.dirY], [0, 0]);
  await sendInput(room, first, "moveTo", { x: x - 1, y });
  assert.equal(attacker.moveDestination, null);
  await sendInput(room, first, "target", 180);
  assert.equal(attacker.angle, angle);
  await sendInput(room, first, "shoot", true);
  assert.equal(attacker.shooting, false);

  room.step(20);
  assert.deepEqual([attacker.x, attacker.y], [x, y]);
  assert.equal(room.state.bullets.size, 0);
  assert.equal(room.state.winnerTeam, attacker.team);
});

test("탄이 아군 탱크와 아군 포탑을 피해 없이 통과한다", async (t) => {
  const { room, first, join } = await openBattle(t);
  const turret = room.state.turrets.get("0");
  assert.ok(turret);
  const attacker = tankFor(room, first);
  const ally = tankFor(room, await join());
  assert.equal(ally.team, attacker.team);
  assert.equal(turret.team, attacker.team);
  const [allyHp, turretHp] = [ally.hp, turret.hp];
  attacker.x = turret.x + 5;
  ally.x = turret.x + 2.8;
  attacker.y = ally.y = turret.y;
  room.step(45);

  await fireOnce(room, first, 270);
  room.step(7);

  const [bullet] = room.state.bullets.values();
  assert.ok(bullet && bullet.x < turret.x, "The bullet must travel past both allies");
  assert.equal(ally.hp, allyHp);
  assert.equal(turret.hp, turretHp);
});
