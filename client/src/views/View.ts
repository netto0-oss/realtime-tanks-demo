/**
 * 화면에 그려지는 모든 것의 공통 모양.
 * 뷰는 `constructor(scene, state)`에서 표시 객체를 만들고,
 * 매 프레임 `update(dt)`로 서버 상태를 따라가고, `destroy()`로 치운다.
 */
export interface View {
  /** @param dt 지난 프레임부터 흐른 시간(초) */
  update(dt: number): void;
  destroy(): void;
}
