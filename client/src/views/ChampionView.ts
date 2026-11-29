import Phaser from "phaser";
import type { TankState } from "../../../server/src/schema/BattleState";
import { teamColor, toScreen } from "../world";
import type { View } from "./View";

// 서버 스키마에 최대 체력 필드가 아직 없다(Phase 1에서 추가 예정). 그때까지 서버의 시작 체력과 같은 값을 쓴다.
const MAX_HP = 10;

const BODY_RADIUS = toScreen(0.75);
const HP_BAR_WIDTH = 44;
const HP_BAR_HEIGHT = 5;
const HP_BAR_OFFSET_Y = -BODY_RADIUS - 10;
const HP_BAR_BACK_COLOR = 0x101820;
const HP_BAR_FILL_COLOR = 0x7ee081;

/** 서버 위치를 따라붙는 빠르기. 클수록 빨리 붙는다. */
const FOLLOW_RATE = 14;

/** 플레이어 캐릭터 하나. 임시 도형으로 그린다. */
export class ChampionView implements View {
  readonly container: Phaser.GameObjects.Container;
  private readonly hpFill: Phaser.GameObjects.Rectangle;
  private wasDead: boolean;

  constructor(scene: Phaser.Scene, private readonly state: TankState) {
    const body = scene.add.circle(0, 0, BODY_RADIUS, teamColor(state.team));
    body.setStrokeStyle(2, 0xffffff, 0.8);

    const hpBack = scene.add.rectangle(0, HP_BAR_OFFSET_Y, HP_BAR_WIDTH + 2, HP_BAR_HEIGHT + 2, HP_BAR_BACK_COLOR);
    this.hpFill = scene.add.rectangle(-HP_BAR_WIDTH / 2, HP_BAR_OFFSET_Y, HP_BAR_WIDTH, HP_BAR_HEIGHT, HP_BAR_FILL_COLOR);
    this.hpFill.setOrigin(0, 0.5);

    this.container = scene.add.container(toScreen(state.x), toScreen(state.y), [body, hpBack, this.hpFill]);
    this.wasDead = state.dead;
    this.container.setVisible(!state.dead);
  }

  update(dt: number): void {
    const { state, container } = this;
    const targetX = toScreen(state.x);
    const targetY = toScreen(state.y);

    const respawned = this.wasDead && !state.dead;
    this.wasDead = state.dead;

    if (respawned) {
      // 리스폰은 순간이동이므로 미끄러지지 않게 바로 옮긴다.
      container.setPosition(targetX, targetY);
    } else {
      const t = 1 - Math.exp(-FOLLOW_RATE * dt);
      container.setPosition(
        Phaser.Math.Linear(container.x, targetX, t),
        Phaser.Math.Linear(container.y, targetY, t),
      );
    }

    container.setVisible(!state.dead);
    container.setDepth(container.y);
    this.hpFill.setScale(Phaser.Math.Clamp(state.hp / MAX_HP, 0, 1), 1);
  }

  destroy(): void {
    this.container.destroy();
  }
}
