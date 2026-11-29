# client — Phaser 클라이언트

Lanefall의 본 클라이언트. 입력을 서버에 보내고, 서버 상태를 그린다. 게임 판정은 하지 않는다.

![스크린샷](screenshot.png)

## 실행

```bash
cd server && npm ci && npm run dev     # 먼저 서버
cd client && npm ci && npm run dev     # http://localhost:5173
```

- 우클릭: 이동
- 주소 옵션: `?server=wss://주소` (다른 서버), `?room=<id>` (그 방에 입장), `?new=1` (새 방)

## 구조

| 파일 | 맡는 일 |
|---|---|
| `src/main.ts` | Phaser 게임 생성 |
| `src/world.ts` | 서버 좌표 ↔ 화면 좌표 변환(1유닛 = 32px), 팀 색 |
| `src/net/connection.ts` | 서버 접속, 메시지 보내기 |
| `src/scenes/BattleScene.ts` | 뷰 생성, 상태 콜백 연결, 매 프레임 갱신 |
| `src/views/*.ts` | 화면에 그리는 것 하나당 파일 하나 |
| `src/input/moveInput.ts` | 우클릭 → 이동 명령 |

## 뷰 만드는 법

모든 뷰는 `View`(`src/views/View.ts`)를 구현한다: `constructor(scene, state)`에서 표시 객체를 만들고, `update(dt)`에서 서버 상태(`state`)를 읽어 따라가고, `destroy()`로 치운다. 새 뷰는 `ChampionView.ts`를 본떠 만든다.

서버 스키마는 `server/src/schema/BattleState.ts`에서 **타입만** 가져온다(`import type`).
