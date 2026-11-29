import type Phaser from "phaser";
import { toScreen } from "../world";
import type { View } from "./View";

/** 블록 하나: [중심 x, 중심 y, 너비, 높이] (서버 유닛). */
export type BlockRect = readonly [x: number, y: number, w: number, h: number];

export interface MapData {
  width: number;
  height: number;
  blocks: readonly BlockRect[];
}

// 서버 `BattleRoom.ts`의 LEVEL과 같은 값. P0-B1에서 shared/maps JSON으로 바꾼다.
export const ARENA_01: MapData = {
  width: 48,
  height: 48,
  blocks: [
    [13.5, 2, 1, 4], [13.5, 12, 1, 2], [12.5, 13.5, 3, 1], [2, 13.5, 4, 1],
    [11.5, 15, 1, 2], [11.5, 23.5, 1, 5],
    [10, 26.5, 4, 1], [6, 26.5, 4, 1],
    [2, 34.5, 4, 1], [12.5, 34.5, 3, 1], [13.5, 36, 1, 2], [15, 36.5, 2, 1],
    [13.5, 46, 1, 4],
    [23.5, 36.5, 5, 1], [26.5, 38, 1, 4], [26.5, 42, 1, 4],
    [34.5, 46, 1, 4], [34.5, 36, 1, 2], [35.5, 34.5, 3, 1], [36.5, 33, 1, 2],
    [46, 34.5, 4, 1],
    [36.5, 24.5, 1, 5], [38, 21.5, 4, 1], [42, 21.5, 4, 1],
    [46, 13.5, 4, 1], [35.5, 13.5, 3, 1], [34.5, 12, 1, 2], [33, 11.5, 2, 1],
    [34.5, 2, 1, 4],
    [24.5, 11.5, 5, 1], [21.5, 10, 1, 4], [21.5, 6, 1, 4],
    // center
    [18.5, 22, 1, 6], [19, 18.5, 2, 1], [26, 18.5, 6, 1], [29.5, 19, 1, 2],
    [29.5, 26, 1, 6], [29, 29.5, 2, 1], [22, 29.5, 6, 1], [18.5, 29, 1, 2],
  ],
};

const FLOOR_COLOR = 0x1b2b40;
const GRID_COLOR = 0x243750;
const BLOCK_COLOR = 0x5b6f8c;
const BLOCK_EDGE_COLOR = 0x8fa3bf;

/** 바닥과 블록. 한 번 그리면 바뀌지 않는다. */
export class MapView implements View {
  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, map: MapData) {
    const g = scene.add.graphics();
    g.setDepth(-1);
    this.graphics = g;

    const width = toScreen(map.width);
    const height = toScreen(map.height);

    g.fillStyle(FLOOR_COLOR);
    g.fillRect(0, 0, width, height);

    g.lineStyle(1, GRID_COLOR);
    for (let x = 0; x <= map.width; x++) g.lineBetween(toScreen(x), 0, toScreen(x), height);
    for (let y = 0; y <= map.height; y++) g.lineBetween(0, toScreen(y), width, toScreen(y));

    g.fillStyle(BLOCK_COLOR);
    g.lineStyle(2, BLOCK_EDGE_COLOR);
    for (const [x, y, w, h] of map.blocks) {
      const left = toScreen(x - w / 2);
      const top = toScreen(y - h / 2);
      g.fillRect(left, top, toScreen(w), toScreen(h));
      g.strokeRect(left, top, toScreen(w), toScreen(h));
    }
  }

  update(_dt: number): void {
    // 고정된 배경이라 매 프레임 할 일이 없다.
  }

  destroy(): void {
    this.graphics.destroy();
  }
}
