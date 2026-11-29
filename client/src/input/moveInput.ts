import Phaser from "phaser";
import { toWorld } from "../world";

/** 우클릭한 지점을 서버 좌표로 바꿔 `onMove`에 넘긴다. */
export function installMoveInput(scene: Phaser.Scene, onMove: (x: number, y: number) => void): void {
  scene.input.mouse?.disableContextMenu();

  scene.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
    if (!pointer.rightButtonDown()) return;
    onMove(toWorld(pointer.worldX), toWorld(pointer.worldY));
  });
}
