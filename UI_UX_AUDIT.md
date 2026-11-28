# UI/UX 전체 검사 — UI-A2

## 후속 조치 완료 (2026-11-28)

후속 사용자 요청으로 A2-01~05 전부 구현·로컬 검증 완료했다. 원래 재현 결과는 아래 검사 시점 기록으로 보존한다. 현행 계약은 WEB_UI_SPEC UI-A2, 실행/결과는 IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN 최신 UI-C/A2를 따른다. 운영 미반영이며 실기기/실Provider 검사 한계는 그대로다.

## 1. 목적·상태

- 검사일: 2026-11-28 (Asia/Seoul).
- 기준: HEAD `72cbc2b0534951b74a66281b7074c90def02b266`, 제품 UI-L3D `b78c7bf`. 시작 작업 트리 clean.
- 검사 시점 상태: **검사 완료. 확정 개선 대상 3건, 선택 개선 제안 2건. 제품 수정·배포는 미실행.**
- 시각/상호작용 원장: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) 6~12절. 화면 계약: [WEB_UI_SPEC.md](WEB_UI_SPEC.md). 결과/진행 원장: TEST_PLAN/IMPLEMENTATION_STATUS UI-A2.
- 이번 검사는 현재 소스의 로컬 빌드와 모의 API를 사용했다. 운영 서버/실제 계정/DB/API 키·설정·데이터에 접근하거나 변경하지 않았다.

## 2. 적용 범위·검사 방법

| 화면/영역 | 검사 범위 | 근거 |
| --- | --- | --- |
| 사용자·관리자 진입 | 사용자 전용 메인, 관리자 별도 URL, 비밀번호→TOTP, 오류/만료/취소/제한, 역할별 이동 | N11 |
| 게스트 | 활성/비활성 진입, 실패 안내, 소개 시연, 좁은 화면 | N11 |
| 대화 | 본문·코드/표·첨부·말풍선·복사·편집·삭제·모델/추론·설정·검색/내보내기·스트리밍/중지·기존 답변 탐색 | N10/R3 |
| 비교 | 생성/대기/결과·모바일 A/B·선택/오류/복구·추론 설정 | comparison |
| 관리자 | 사용량·Provider/커스텀 모델·접근/모델·로그/모달·템플릿·서버 설정 | N11 |
| 접근성/경계 | 라이트/다크, 320~2560px(하네스별 조합 상이), 1023/1024 경계, 200% 확대에 해당하는 CSS viewport reflow, 낮은 가상키보드 viewport, 키보드/모달 Escape·Tab/포커스, reduced-motion | 기존 하네스 및 코드 대조 |
| 추가 실패 재현 | 미저장 Provider 등록 초안, 로그인 오류 필드 의미, Provider 인증 실패/사용량 조회 실패 알림 | `tmp/ui-a2/probes.mjs`, `probes.json` |

N10/N11/R3/comparison의 각 최신 result.json과 design-audit.json만 집계했다. 공용 tmp 폴더에 남은 과거 failure.png 등은 이번 실패 증거가 아니다. 캡처 311개를 모두 육안 검토했다고 주장하지 않는다. 자동 검사에 더해 대화1440/모바일320 설정·Provider390·게스트1440 및 실패 DOM을 직접 확인했다.

## 3. 우선순위별 개선 사항

P1은 핵심 이용 불가/실제 저장 데이터 손실, P2는 반복 사용·실패 복구·접근성을 저해하는 결함, P3는 사용 편의·일관성 제안으로 구분한다. **이번 검사 범위에서는 P1을 확인하지 않았다.**

### 1순위 · A2-01 · P2 — 관리자 메뉴 이동 시 미저장 초안 소실 [재현 확정]

- 재현: Provider 등록의 연결 이름에 `미저장 초안` 입력 → 사용량 메뉴 → Provider 메뉴로 복귀.
- 결과: 입력값이 빈 문자열, 이동 확인창 0회. 저장된 데이터는 손상되지 않지만 작성 중 내용은 복원할 수 없다.
- 원인: `apps/web/app/admin-workspace.tsx:31`의 즉시 setTab 및 `:37`의 key={tab}/조건부 렌더링으로 기존 폼이 unmount된다. 등록 초안이 부모 상태에 유지되지 않는다.
- 범위: Provider 등록 폼에서 직접 확인. 다른 관리자 폼도 같은 수명 구조지만 각각의 초안 유실은 별도 검증 필요.
- 개선안: 수정 중 메뉴 이동 시 ‘계속 편집 / 변경 버리기’ 선택을 제공한다. API 키/비밀번호를 localStorage에 저장하는 방식으로 해결하지 않는다. 기존 저장/삭제/권한 정책은 유지한다.
- 인수: 이동 취소 시 입력·포커스 유지, 버리기 선택 후에만 이동, 저장 성공/초안 없음은 추가 확인 없음, 관련 모달 키보드 조작 확인.

### 2순위 · A2-02 · P2 — 관리자 오류/성공 알림 의미가 불일치 [재현 확정]

- 재현1: 사용량 API 500 → 화면에는 실패 문구가 나타나지만 role/aria-live 및 이를 제공하는 조상 요소가 모두 없다. `apps/web/app/usage-dashboard.tsx:174`.
- 재현2: Provider 등록 API 인증 실패 → error-banner에 `role="status"`. `apps/web/app/provider-manager.tsx:552`. 오류도 성공과 같은 일반 상태 안내로 취급한다.
- 추가 코드 확인: 로그 목록 상단 알림 `apps/web/app/admin-log-viewer.tsx:256`은 role/aria-live 없음. 사용자 목록 알림도 오류/성공을 status로 공유한다. 계정 기능을 확장하자는 제안은 아니다.
- 영향: 화면이 바뀐 것만으로 오류를 인지하기 어려운 사용자에게 실패 전달이 불균일하다. 실제 화면낭독기에서의 발화 여부는 이번에 직접 시험하지 않았으며 DOM 의미 누락을 확인한 것이다.
- 개선안: 대화 화면의 기존 패턴처럼 오류 alert/assertive, 성공 status/polite를 구분한다. 오류 자동 소멸은 피하고 동작별 재시도/닫기 경로를 검토한다. 고정 알림으로 일괄 변경해 입력/저장 버튼을 가리지 않는다.
- 인수: 모의500/인증 실패/성공 각 상태의 접근성 역할 및 중복 낭독 방지, 모바일 알림과 조작 영역 겹침 없음.

### 3순위 · A2-03 · P2 — 로그인 오류와 입력란의 접근성 연결 누락 [재현 확정]

- 재현: 사용자 로그인 실패 후 username/password의 aria-invalid·aria-describedby·aria-errormessage가 모두 null. 오류 자체는 role=alert로 표시된다.
- 위치: `apps/web/app/entry-workspace.tsx:468~520`의 입력란/오류 슬롯. TOTP·게스트 입력도 관련 오류 연결 속성이 없는 것을 코드로 확인했다.
- 영향: 오류를 들은 후 해당 입력으로 다시 이동하면 오류 설명이 입력 맥락에서 제공되지 않는다. DESIGN_SYSTEM 12절의 ‘오류는 alert와 필드 연결’ 요구가 충족되지 않는다.
- 개선안: 오류 영역에 안정된 id를 부여해 관련 필드와 연결한다. 자격증명 실패는 어느 요소가 틀렸는지 노출하지 않는 현재 문구를 유지한다. 네트워크/서버 실패는 필드의 값 자체가 잘못됐다고 표시하지 않는다.
- 인수: 사용자 로그인/관리자1단계/TOTP/게스트의 자격증명 오류와 네트워크 오류를 구분, 코드 재입력 포커스/비밀번호 비저장/서버 인증 계약 유지.

### 4순위 · A2-04 · P3 — 삭제 확인창의 시각·조작 일관성 [선택 제안]

- 코드: Provider/커스텀 모델 삭제 `provider-manager.tsx:152,247`, 대화/메시지 삭제 `chat-workspace.tsx:1085,1765`, 템플릿 삭제 `chat-template-manager.tsx:174` 등이 window.confirm을 사용한다.
- 브라우저 네이티브 확인창은 기존 회귀의 취소/확인 동작을 통과했다. 접근성 결함이나 삭제 오동작으로 분류하지 않는다. DESIGN_SYSTEM에서 native dialog를 허용하므로 엄격한 위반도 아니다.
- 개선안: 제품 테마와 맞는 ChatDialog로 통일하면 ‘삭제/취소’ 및 보존·삭제 범위를 명확히 구분할 수 있다. 특히 긴 커스텀 모델 삭제 안내의 구조화를 우선 검토한다.
- 인수: 기본 포커스 취소, Escape/Tab/호출 버튼 복귀, 삭제 API 호출 횟수·기존 데이터 보존 안내 유지. 계정 관리/답변 분기 정책 확장은 제외.

### 5순위 · A2-05 · P3 — 모델 검색의 필터 초기화 경로 [선택 제안]

- 코드: `apps/web/app/chat-model-picker.tsx:51~56,178~187`에 검색·Provider·즐겨찾기·이미지·웹 필터 상태가 있고, 닫기 함수는 open만 해제한다. 빈 결과 안내에 모든 조건을 한 번에 해제하는 동작은 없다.
- 현재 각각의 필터 해제는 가능하며 잘못된 모델 표시 문제는 발견하지 않았다. 필터 유지 자체는 유용할 수 있으므로 자동 초기화를 요구하지 않는다.
- 개선안: 활성 조건이 있을 때만 ‘필터 초기화’를 제공하고 빈 결과에 이를 연결한다. 선택 모델·즐겨찾기 저장값·Provider별 모델 권한은 변경하지 않는다.
- 인수: 초기화 후 허용 모델 목록 복원, 선택 모델 유지, 기존 검색 문자열 포함/대소문자 무시 유지.

## 4. 오류·경계 및 보존 조건

- API/DB/비밀키/인증 정책 변경 없이 UI와 표시 상태로 해결할 항목이다. 특히 A2-01은 비밀값을 디스크에 저장하지 않는 구현을 선택해야 한다.
- 이전에 보류한 파일 관리/RAG·계정 자체 CRUD·답변 분기 확장은 이번 개선 대상으로 넣지 않았다.
- ‘자동 디자인 위반0’은 하네스가 방문한 화면/속성에 대한 결과다. 미저장 폼 수명이나 입력-오류 연결을 기존 디자인 감사가 검사하지 않으므로 A2-01~03과 모순되지 않는다.
- 200% 검사에는 viewport 축소에 해당하는 reflow를 사용했다. 실제 브라우저 확대 UI/OS 텍스트 확대나 400%를 완전히 검증한 것으로 해석하지 않는다.

## 5. 검증 결과·재현

| 검사 | 이번 결과 |
| --- | --- |
| Web build(타입 검사 포함) | 통과 |
| Web 단위 시험 | 9파일40시험 통과 |
| N11 진입/관리자 | 188캡처, 디자인187상태/위반0, 533모의HTTP |
| N10 대화 | 56캡처/디자인56상태/위반0, page error/외부 요청/CSP 위반0 |
| R3 상세 대화·템플릿·설정 | 51캡처/디자인51상태/위반0, page error/외부 요청0 |
| 비교 | 16캡처/디자인16상태/위반0, page error/외부 요청0 |
| 합계 | 311캡처, 디자인310상태 위반0 |
| 추가 실패 재현 | 로그인 필드 연결 누락·초안 유실·관리자 오류 의미 불일치 확인, page error0 |

실행 위치는 저장소 root, 기존 설치된 pnpm/Edge/Playwright를 사용했다. 패키지 설치/버전 변경 없음.

```powershell
pnpm --filter @modelnaru/web build
pnpm --filter @modelnaru/web test
$env:MODELNARU_BROWSER_MODULE = 'C:/Users/Jae/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs'
# 운영 origin override 없이 로컬 모의 API 사용
pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs
node apps/web/test/n10-browser.mjs
node apps/web/test/r3-browser.mjs
node apps/web/test/comparison-browser.mjs
node --import ./apps/api/node_modules/tsx/dist/loader.mjs tmp/ui-a2/probes.mjs
```

추가 probe는 기존 N11 모의 API/서버 종료 코드를 임시 복사해 짧은 실패 흐름만 실행한다. 파일은 ignored tmp에 있어 다른 checkout에서는 본 문서의 재현 순서로 다시 구성해야 한다. 결과는 tmp/ui-a2/probes.json과 login-error/provider-error/usage-error.png. 모든 로컬 서버/브라우저는 finally에서 종료했다.

## 6. 미결정·보류 및 다음 단계

- 검사 당시 A2-01~03은 권장, A2-04~05는 선택 제안이었다. 후속 사용자 승인으로 모두 구현했다. 현재 상태는 본 문서 상단 후속 조치와 IMPLEMENTATION_STATUS를 따른다.
- 최초 검사는 제품 수정 없이 종료했고 이후 UI-C/A2 작업에서 수정·검증했다. 운영 재배포는 아직 하지 않았다.
- 미검증: 실제 모바일 Safari/Android 키보드, OS 글자 확대, 실기기 VoiceOver/NVDA/TalkBack, 실제 Provider 응답/운영 계정·운영 네트워크. 로컬 모의 결과로 이를 통과했다고 주장하지 않는다.
