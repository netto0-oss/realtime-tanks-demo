# [P0-C4] 옛 클라이언트 제거 (Unity, Three.js)

- 담당: Claude
- 선행: P0-C2 머지 (새 클라이언트가 옛 클라이언트와 같은 것을 보여줌)
- 영역: `client-unity/**`(삭제), `client-web/**`(삭제), `.github/workflows/ci.yml`, `.gitattributes`, `start-game.command`, `README.md`, `AGENTS.md`, `docs/ASSETS.md`, `docs/KNOWN-ISSUES.md`
- 건드리지 말 것: `server/**`, `client/src/**`

## 목표

본 클라이언트가 `client/` 하나만 남게 한다.

## 스펙

1. 삭제 전에 확인하고 PR에 근거를 적는다: `client/`와 `server/`가 `client-web`·`client-unity`의 어떤 파일도 import하지 않음(`grep -rn "client-web\|client-unity" client server --include=*.ts --include=*.json`). C1에서 복사해 온 맵 데이터가 아직 옛 폴더를 참조하지 않는지 포함.
2. `client-unity/`, `client-web/` 삭제. **삭제만 담은 커밋**으로 따로 둔다.
3. CI: `client-web` 잡과 C# 스키마 동기화 검사 제거. `server` 잡의 나머지와 `client` 잡은 유지.
4. `.gitattributes`: Unity 관련 규칙 제거.
5. `start-game.command`: `client-web` → `client`.
6. 문서: 폴더 구조 표, 실행 안내, 에셋 표(Knight.glb, pixelTank 줄 삭제), 알려진 문제(웹 타입 오류 15건, Unity 항목 삭제).
7. `AGENTS.md`의 "스키마는 계약이다" 규칙에서 C# 재생성 문장을 뺀다.

## 완료 기준

- [ ] `./start-game.command`로 서버와 새 클라이언트가 뜸
- [ ] CI 통과
- [ ] `grep -rn "client-web\|client-unity\|Unity" --include=*.md --include=*.yml --include=*.command . | grep -v "docs/decisions\|docs/review\|docs/PLAN"` 결과 없음
