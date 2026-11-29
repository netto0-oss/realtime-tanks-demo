# Phase 0 작업 지시서

[코드 품질 리뷰](../review/2026-11-29-code-quality.md)와 [2D 도트 + Phaser 결정](../decisions/2026-11-29-2d-pixel-phaser.md)에서 나온 Phase 0 작업을 에이전트에게 바로 넘길 수 있게 나눈 것입니다.
지시서 하나가 GitHub 이슈 하나, 브랜치 하나, PR 하나입니다.

## 모든 지시서 공통 규칙

- 먼저 [`AGENTS.md`](../../AGENTS.md)를 읽는다.
- **"동작 유지"라고 적힌 작업은 게임 동작을 바꾸지 않는다.** 바꿔야 할 것을 발견하면 PR에 적고 따로 이슈를 연다.
- 자기 지시서의 **영역** 밖 파일은 고치지 않는다. 꼭 필요하면 PR 설명에 이유를 적는다.
- `package.json`, CI 설정처럼 여러 지시서가 같이 건드리는 파일은 충돌이 나면 최신 `master`에 리베이스해서 푼다.
- 완료 기준의 검증 명령 결과를 PR 설명에 붙인다.

## 순서와 병렬 진행

서버 트랙(A, D)과 클라이언트 트랙(C)은 폴더가 달라서 동시에 진행할 수 있다.

```
1차 (지금 바로, 서로 겹치지 않음)
  A0 시뮬레이션 테스트 하네스 ── Codex
  D1 서버 진입점·배포 빌드    ── Codex
  C1 Phaser 클라이언트 뼈대   ── Codex 또는 Claude
  C3 도트 아트 규격 결정      ── Cory (결정만)

2차
  A1 BattleRoom 분리 (A0 후)        ── Claude
  C2 미니언·포탑·총알·HUD (C1 후)   ── Codex 또는 Claude

3차
  A2 → A3 → A4 (같은 에이전트가 순서대로) ── Claude
  B1 맵 데이터 단일 원본 (A1, C1 후)       ── Codex
  C4 옛 클라이언트 제거 (C2 후)            ── Claude

4차
  E1 탱크 잔재 정리 (A4, B1, C4 후) ── Claude
```

## 목록

| ID | 이슈 | 제목 | 담당 | 선행 |
|---|---|---|---|---|
| [A0](P0-A0-sim-test-harness.md) | #1 | 시뮬레이션 테스트 하네스 | Codex | — |
| [A1](P0-A1-split-battleroom.md) | #2 | BattleRoom을 시스템별 파일로 분리 | Claude | A0 |
| [A2](P0-A2-single-sim-clock.md) | #3 | 시뮬레이션 시간 기준 하나로 | Claude | A1 |
| [A3](P0-A3-single-damage-path.md) | #4 | 데미지 적용 경로 하나로 + 모서리 NaN | Claude | A2 |
| [A4](P0-A4-separate-sim-from-schema.md) | #5 | 시뮬레이션 엔티티와 스키마 분리 | Claude | A3 |
| [B1](P0-B1-map-single-source.md) | #6 | 맵 데이터 원본 하나로 | Codex | A1, C1 |
| [C1](P0-C1-phaser-client-skeleton.md) | #7 | Phaser 클라이언트 뼈대 | Codex / Claude | — |
| [C2](P0-C2-phaser-entities-hud.md) | #8 | Phaser 클라이언트: 미니언·포탑·총알·HUD | Codex / Claude | C1 |
| [C3](P0-C3-art-direction.md) | #9 | 도트 아트 규격 결정 | **Cory** | — |
| [C4](P0-C4-remove-old-clients.md) | 새 이슈 | 옛 클라이언트 제거 (Unity, Three.js) | Claude | C2 |
| [D1](P0-D1-server-entry-and-deploy.md) | #10 | 서버 진입점·배포 빌드 정리 | Codex | — |
| [E1](P0-E1-tank-leftovers.md) | #12 | 탱크 데모 잔재 정리 | Claude | A4, B1, C4 |

취소: #11 (옛 웹 클라 타입 오류 정리). 옛 클라이언트를 지우기로 해서 필요 없어졌다.
길찾기 성능은 Phase 2 지시서에서 다룬다.
