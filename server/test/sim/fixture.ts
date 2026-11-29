import assert from "node:assert/strict";
import { after, before, mock, type TestContext } from "node:test";
import type { Room } from "@colyseus/sdk";
import { ColyseusTestServer } from "@colyseus/testing";
import { Server, WebSocketTransport } from "colyseus";
import { BattleRoom } from "../../src/rooms/BattleRoom";
import type { BattleState } from "../../src/schema/BattleState";

type SimulationCallback = NonNullable<Parameters<BattleRoom["setSimulationInterval"]>[0]>;

class SteppedBattleRoom extends BattleRoom {
  private simulation?: { callback: SimulationCallback; intervalMs: number };
  private now = Date.now();

  override setSimulationInterval(callback?: SimulationCallback, intervalMs = 1000 / 60) {
    if (callback) this.simulation = { callback, intervalMs };
  }

  step(ticks = 1) {
    assert.ok(this.simulation, "BattleRoom must register a simulation callback");
    const { callback, intervalMs } = this.simulation;
    this.now = Math.max(this.now, Date.now());
    // Advance game time only while the synchronous simulation callback runs.
    // The SDK connection, room lifecycle, and networking timers use real time.
    const clock = mock.method(Date, "now", () => this.now);
    try {
      for (let i = 0; i < ticks; i++) {
        this.now += intervalMs;
        callback(intervalMs);
      }
    } finally {
      clock.mock.restore();
    }
  }
}

class SimulationServer extends Server {
  async listenOnLoopback() {
    await this.listen(0, "127.0.0.1");
    const address = this.transport.server?.address();
    assert.ok(address && typeof address !== "string");
    // ColyseusTestServer builds SDK URLs from Server.port, which still holds 0.
    this.port = address.port;
  }
}

type BattleClient = Room<SteppedBattleRoom, BattleState>;

export function battleFixture() {
  let testServer: ColyseusTestServer;

  before(async () => {
    const server = new SimulationServer({
      transport: new WebSocketTransport(),
      gracefullyShutdown: false,
      greet: false,
    });
    server.define("battle", SteppedBattleRoom);
    await server.listenOnLoopback();
    testServer = new ColyseusTestServer(server);
  });

  after(async () => {
    await testServer?.shutdown();
  });

  return async (t: TestContext) => {
    const room = await testServer.createRoom<SteppedBattleRoom>("battle");
    t.after(async () => { await room.disconnect(); });
    const join = () => testServer.connectTo(room);
    const first = await join();
    const second = await join();
    return { room, first, second, join };
  };
}

export function tankFor(room: SteppedBattleRoom, client: BattleClient) {
  const tank = room.state.tanks.get(client.sessionId);
  assert.ok(tank, `No tank for SDK session ${client.sessionId}`);
  return tank;
}

type Input =
  | [type: "move" | "moveTo", value: { x: number; y: number }]
  | [type: "target", value: number]
  | [type: "shoot", value: boolean];

export async function sendInput(room: SteppedBattleRoom, client: BattleClient, ...input: Input) {
  const [type, value] = input;
  const received = room.waitForMessage(type);
  client.send(type, value);
  const [sender] = await received;
  assert.equal(sender.sessionId, client.sessionId);
}

export async function fireOnce(room: SteppedBattleRoom, client: BattleClient, angle: number) {
  await sendInput(room, client, "target", angle);
  await sendInput(room, client, "shoot", true);
  room.step();
  assert.equal(room.state.bullets.size, 1, "The first tick must produce exactly one shot");
  await sendInput(room, client, "shoot", false);
}
