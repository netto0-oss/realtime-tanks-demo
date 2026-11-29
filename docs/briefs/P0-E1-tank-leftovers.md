# [P0-E1] 탱크 데모 잔재 정리 (Phase 0 마무리)

- 담당: Claude
- 선행: P0-A4, P0-B1, P0-C4 머지
- 영역: 리포 전체. 이름 변경이 넓게 퍼지므로 **다른 열린 PR이 없을 때** 진행
- 건드리지 말 것: 게임 규칙(데미지·속도·쿨다운 값)

## 목표

`docs/PLAN.md` Phase 0의 남은 정리 항목을 끝낸다. 이 작업이 끝나면 코드에 "탱크 게임" 흔적이 없고, Phase 1(전투 코어 교체)을 깨끗한 바닥에서 시작할 수 있다.

## 스펙

1. **이름 변경**: `TankState` → `ChampionState`, 상태 맵 `tanks` → `champions`, `SimTank` → `SimChampion`, `TankNavigation` → `Navigation`, 클라이언트 HUD 문구("DESTROYED" → "DEFEATED", "Realtime Tanks Demo" 타이틀).
   - 스키마 이름이 바뀌므로 `client/`의 참조를 같은 PR에서 고친다.
2. **픽업 아이템 제거**: 수리·탄 강화·쉴드 아이템 스폰, 줍기 시스템, `PickableState`, 클라이언트 표시와 효과음. 쉴드 필드(`shield`)는 Phase 1 보호막 스킬에 쓸 수 있으니 **남긴다**.
3. **4팀 잔재 제거**: 팀 2개 고정, 4팀 색·이름 배열 정리.
4. (옛 에셋은 C4에서 폴더째 삭제됨. 남은 탱크 관련 파일이 있으면 grep 근거와 함께 삭제)
5. **A4에서 남긴 결정 반영**: Cory가 킬 로그를 안 쓰기로 했으면 `killer`, `totalScore` 제거.
6. 삭제는 이름 변경과 **커밋을 나눈다**(삭제 커밋에 grep 근거).

## 완료 기준

- [ ] `grep -rni "tank" server/src client/src --include=*.ts` 결과 없음 (주석·문서는 예외)
- [ ] 픽업 관련 테스트는 삭제, 나머지 테스트 통과
- [ ] 클라이언트로 한 판 수동 확인
- [ ] CI 전부 통과, `docs/PLAN.md` Phase 0 체크박스 갱신

## 검증

```bash
cd server && npm test && npx tsc --noEmit
cd ../client && npx tsc --noEmit && npm run build
grep -rni "tank" ../server/src src --include=*.ts
```
