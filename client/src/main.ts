import Phaser from "phaser";
import { BattleScene } from "./scenes/BattleScene";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: "#0d1b2a",
  // 도트 그래픽이 뭉개지지 않게: 텍스처 보간을 끄고 위치를 정수 픽셀에 맞춘다.
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [BattleScene],
});
