# [P0-C1] Phaser 클라이언트 뼈대

- 담당: Codex (또는 Claude). 에디터 없이 코드만으로 진행 가능
- 선행: 없음
- 영역: `client/**` (새로 만듦), `.github/workflows/ci.yml`에 `client` 잡 추가, `README.md` 실행 안내
- 건드리지 말 것: `server/**`, `client-web/**`, `client-unity/**` (둘은 C4에서 지움. 참고만 한다)

## 목표

새 본 클라이언트의 뼈대를 만든다. **서버에 접속해서 맵이 보이고, 내 캐릭터가 우클릭으로 움직이는 것**까지.
배경: [결정 문서](../decisions/2026-11-29-2d-pixel-phaser.md)

## 하지 않는 것

- 미니언·포탑·총알·HUD (C2에서 한다)
- 최종 아트. 색칠한 사각형·원 같은 임시 도형으로 충분하다
- 게임 판정. 클라이언트는 입력을 보내고 서버 상태를 그리기만 한다
- 사격 입력(좌클릭 연사, WASD). Phase 1에서 우클릭 타겟 평타로 바뀌므로 만들지 않는다

## 스펙

1. `client/`: Vite + TypeScript(strict) + Phaser 최신 안정 버전(작성 시점 npm 기준 4.x) + `@colyseus/sdk` 0.17 계열(서버와 같은 계열).
2. 서버 스키마 타입은 `server/src/schema/BattleState.ts`에서 **타입만** import한다. 기존 웹 클라의 tsconfig 설정(`experimentalDecorators`, `@colyseus/schema` 경로 고정)을 참고한다.
3. 좌표: 서버 1유닛 = 화면 32px. 서버의 (x, y)를 그대로 화면 (x, y)로 쓴다. 변환은 한 곳(`world.ts`)에만 둔다.
4. 픽셀이 뭉개지지 않게 설정한다(텍스처 보간 끔, 카메라 위치 정수로 반올림).
5. 파일 구성 (파일당 책임 하나, 각 200줄 이하)

   | 파일 | 맡는 일 |
   |---|---|
   | `src/main.ts` | Phaser 게임 생성 |
   | `src/net/connection.ts` | 접속(`?server=`, `?room=`, `?new=1` 지원. 기존 웹 클라와 같은 규칙), 메시지 보내기 |
   | `src/scenes/BattleScene.ts` | 씬 조립만: 뷰 생성, 상태 콜백 연결, 매 프레임 갱신 호출 |
   | `src/views/MapView.ts` | 바닥과 블록 그리기 (맵 데이터는 우선 `client-web/src/MapRenderer.ts`의 `LEVEL`을 복사. B1에서 공용 JSON으로 바꿈) |
   | `src/views/ChampionView.ts` | 플레이어 표시: 팀 색 임시 도형, 서버 위치로 부드럽게 보간, 머리 위 체력바, 사망 시 숨김 |
   | `src/input/moveInput.ts` | 우클릭한 지점을 서버 좌표로 바꿔 `moveTo` 전송, 우클릭 메뉴 막기 |
   | `src/world.ts` | 좌표 변환, 팀 색 |

6. **뷰는 전부 같은 모양**으로 만든다: `constructor(scene, state)` → `update(dt)` → `destroy()`. C2의 뷰도 이 모양을 따른다.
7. 카메라는 내 캐릭터를 따라간다.
8. `server/src/schema`의 `tanks` 맵을 쓴다(이름 변경은 E1에서).
9. CI에 `client` 잡: `npm ci`, `npx tsc --noEmit`, `npm run build`. 타입 검사는 **실패 조건**으로 둔다.

## 완료 기준

- [ ] `cd client && npm ci && npx tsc --noEmit && npm run build` 통과 (`any`, `as` 캐스트로 덮지 않음)
- [ ] 서버를 켜고 브라우저 탭 2개로 접속하면 서로의 캐릭터가 보이고, 우클릭 이동이 양쪽에 보임
- [ ] 벽 뒤를 찍으면 돌아서 감(서버 길찾기), 벽을 통과해 보이지 않음
- [ ] 한쪽 탭을 닫으면 다른 쪽에서 캐릭터가 사라짐
- [ ] 스크린샷 1장 첨부

## 검증

```bash
cd server && npm ci && LANEFALL_DEV_TOOLS=1 npm run dev   # D1 전이라면 그냥 npm run dev
cd client && npm ci && npx tsc --noEmit && npm run build && npm run dev
```

## 열린 질문

- 기존 웹 클라에서 났던 `callbacks.listen` 타입 오류(스키마 인스턴스를 넘기는 호출)가 여기서도 나면: **기본값** — 타입 안전한 작은 헬퍼 하나(`listenTo`)를 `src/net/`에 만들고 이유를 주석으로 남긴다.
