// 서버 좌표(유닛)와 화면 좌표(픽셀) 사이의 변환은 이 파일에만 둔다.

/** 서버 1유닛이 화면에서 차지하는 픽셀 수. */
export const UNIT_PX = 32;

export function toScreen(units: number): number {
  return units * UNIT_PX;
}

export function toWorld(pixels: number): number {
  return pixels / UNIT_PX;
}

const TEAM_COLORS = [0xe5484d, 0x3b82f6];
const UNKNOWN_TEAM_COLOR = 0xffffff;

export function teamColor(team: number): number {
  return TEAM_COLORS[team] ?? UNKNOWN_TEAM_COLOR;
}
