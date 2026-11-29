# [P0-B1] 맵 데이터 원본 하나로

- 담당: Codex
- 선행: P0-A1 머지(서버 맵이 `server/src/config/map.ts`에 있음), P0-C1 머지(새 클라이언트의 `MapView`가 있음)
- 영역: `shared/maps/**`, `server/src/config/map.ts`, `client/src/views/MapView.ts`, `client/tsconfig.json`·`vite.config.ts`(공용 폴더 import 설정)
- 건드리지 말 것: 게임 로직, 맵 내용(좌표값), `client-web/**`·`client-unity/**`(C4에서 지움)

## 목표

같은 맵 숫자가 서버와 클라이언트에 따로 복사돼 있다. **`shared/maps/arena-01.json` 하나를 원본**으로 만들고 양쪽이 이 파일을 읽게 한다.

## 하지 않는 것

- 좌표 변경. 옮기기만 한다
- 맵 에디터나 범용 로더

## 스펙

1. `shared/maps/arena-01.json`
   ```json
   {
     "id": "arena-01",
     "width": 48, "height": 48,
     "blocks": [ { "x": 13.5, "y": 2, "w": 1, "h": 4 } ],
     "lane": { "y": 15.5, "left": 13.5, "right": 43.5 },
     "turrets": [ { "team": 0, "x": 13 }, { "team": 1, "x": 44.6 } ],
     "minionSpawns": [ { "team": 0, "x": 16.5, "direction": 1 }, { "team": 1, "x": 40.5, "direction": -1 } ],
     "pickables": [ { "x": 23.5, "y": 9.5, "type": "repair", "delay": 5000 } ]
   }
   ```
2. **서버**: `config/map.ts`가 이 JSON을 읽고 시작할 때 한 번 형식을 검사한다(필드 누락·숫자 아님이면 시작 실패). 나머지 코드는 지금처럼 `config/map.ts`의 export만 쓴다.
3. **클라이언트**: `MapView`가 같은 파일을 JSON import로 읽는다. 타입은 서버의 맵 타입을 타입 import로 공유한다.

## 완료 기준

- [ ] `grep -rn "13.5, 2, 1, 4" server/src client/src` 결과 없음
- [ ] JSON의 블록 40개가 기존 `LEVEL`과 순서·값까지 같음 (비교 스크립트 결과를 PR에 첨부)
- [ ] 서버 테스트 통과, 클라이언트 `tsc`·빌드 통과
- [ ] 맵이 전과 똑같이 보임 (스크린샷 1장)

## 검증

```bash
cd server && npm test
cd ../client && npx tsc --noEmit && npm run build
```
