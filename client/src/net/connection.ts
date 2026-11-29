import { Client, type Room } from "@colyseus/sdk";
import type { BattleState } from "../../../server/src/schema/BattleState";

export type BattleRoom = Room<BattleState>;

const ROOM_NAME = "battle";
const DEFAULT_PORT = 2567;

/**
 * 서버 주소를 정한다. 우선순위:
 * 1. 주소창의 `?server=wss://...`
 * 2. 빌드 환경 변수 `VITE_SERVER_URL`
 * 3. 지금 페이지와 같은 호스트의 2567 포트
 */
function serverUrl(params: URLSearchParams): string {
  const fromQuery = params.get("server");
  if (fromQuery) return fromQuery;

  const fromEnv: unknown = import.meta.env.VITE_SERVER_URL;
  if (typeof fromEnv === "string" && fromEnv !== "") return fromEnv;

  const protocol = window.location.protocol === "https:" ? "wss" : "ws";
  return `${protocol}://${window.location.hostname}:${DEFAULT_PORT}`;
}

/** 초대 링크(`?room=<id>`)로 들어왔으면 그 방 id, 아니면 null. */
export function requestedRoomId(): string | null {
  return new URLSearchParams(window.location.search).get("room");
}

/**
 * 방에 들어간다.
 * - `?room=<id>`: 그 방에 입장 (초대 링크)
 * - `?new=1`: 새 방을 만든다
 * - 둘 다 없으면: 빈자리가 있는 방에 들어가거나 새로 만든다
 */
export async function connect(): Promise<BattleRoom> {
  const params = new URLSearchParams(window.location.search);
  const client = new Client(serverUrl(params));

  const roomId = requestedRoomId();
  if (roomId) return client.joinById<BattleState>(roomId);
  if (params.get("new") === "1") return client.create<BattleState>(ROOM_NAME);
  return client.joinOrCreate<BattleState>(ROOM_NAME);
}

export function sendMoveTo(room: BattleRoom, x: number, y: number): void {
  room.send("moveTo", { x, y });
}
