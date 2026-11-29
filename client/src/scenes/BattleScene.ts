import Phaser from "phaser";
import { Callbacks } from "@colyseus/sdk";
import { connect, requestedRoomId, sendMoveTo, type BattleRoom } from "../net/connection";
import { installMoveInput } from "../input/moveInput";
import { ChampionView } from "../views/ChampionView";
import { ARENA_01, MapView } from "../views/MapView";
import type { View } from "../views/View";
import { toScreen } from "../world";

/** 전투 화면. 뷰를 만들고, 서버 상태와 연결하고, 매 프레임 갱신한다. */
export class BattleScene extends Phaser.Scene {
  private readonly views = new Set<View>();
  private readonly champions = new Map<string, ChampionView>();

  constructor() {
    super("battle");
  }

  create(): void {
    this.views.add(new MapView(this, ARENA_01));
    this.cameras.main.setBounds(0, 0, toScreen(ARENA_01.width), toScreen(ARENA_01.height));
    this.cameras.main.centerOn(toScreen(ARENA_01.width / 2), toScreen(ARENA_01.height / 2));

    connect().then(
      (room) => this.onConnected(room),
      (error: unknown) => {
        console.error(error);
        setStatus(
          requestedRoomId()
            ? "이 방에 들어갈 수 없습니다. 끝났거나 가득 찬 방입니다. 주소에서 ?room= 부분을 지우고 다시 접속하세요."
            : "접속하지 못했습니다. 서버가 켜져 있는지 확인하세요.",
        );
      },
    );
  }

  update(_time: number, deltaMs: number): void {
    const dt = deltaMs / 1000;
    for (const view of this.views) view.update(dt);
  }

  private onConnected(room: BattleRoom): void {
    setStatus("");
    this.bindChampions(room);
    installMoveInput(this, (x, y) => sendMoveTo(room, x, y));
    room.onLeave(() => setStatus("서버와 연결이 끊겼습니다. 새로고침하세요."));
  }

  private bindChampions(room: BattleRoom): void {
    const callbacks = Callbacks.get(room);

    callbacks.onAdd("tanks", (state, sessionId) => {
      const view = new ChampionView(this, state);
      this.champions.set(sessionId, view);
      this.views.add(view);
      if (sessionId === room.sessionId) {
        this.cameras.main.startFollow(view.container, true);
      }
    });

    callbacks.onRemove("tanks", (_state, sessionId) => {
      const view = this.champions.get(sessionId);
      if (!view) return;
      this.champions.delete(sessionId);
      this.views.delete(view);
      view.destroy();
    });
  }
}

function setStatus(text: string): void {
  const element = document.getElementById("status");
  if (element) element.textContent = text;
}
