# ModelNaru 설계 결정 기록

## UI-C3-01 추론 값과 출력 한도 필드 분리 (2026-11-29, 확정·구현)

사용자가 직접 입력한 추론 수준은 게이지보다 우선해야 하지만 원래 게이지/모델 디폴트는 보존해야 한다. 기존 요청에 effortOverride만 추가하고 해당 요청의 임시 policy에만 적용한다. 출력 한도 필드는 추론량이 아니라 최대 출력 토큰 전송 방법이므로 공통 generationParameters로 이동한다. 기존 JSON/요청 builder/ProviderParameterFields를 재사용해 별도 테이블/전역 설정/새 의존성을 만들지 않는다. 구형 tokenParameter 입력과 미설정 모델 규칙은 유지한다. 세부 입력/우선순위·검증 원장은 AI_INTEGRATION_SPEC UI-C3 및 TEST_PLAN UI-C3며, 새 API 계약 때문에 다음 배포는 API/Web을 함께 반영한다.

## UI-A2-01 기존 폼·확인 UI 재사용 (2026-11-28, 확정)

관리자 초안 보호는 필드값 복제/신규 저장소 대신 현재 폼 식별자와 명시적인 저장성공·reset 통지를 사용한다. 원복 여부까지 추적하는 범용 폼 라이브러리를 추가하지 않고 보수적인 확인을 선택했다. 삭제 확인은 기존 ChatDialog, 오류/성공은 기존 banner에 올바른 접근성 역할을 부여한다. 로그인은 API/인증정책 변경 없이 오류와 필드 연결만 보완한다. 모델필터 초기화는 화면 상태만 바꾼다. 동작 원장은 WEB_UI_SPEC UI-A2, 근거/한계는 TEST_PLAN 최신 절이다.

## UI-C-01 작성창에 연결된 인라인 조작 (2026-11-28, 구현·로컬 검증 완료)

추론은 작은 펼침 설정, 템플릿은 목록/미리보기, 비교는 작성 모드로 전환한다. 대화와 메시지 초안을 유지한 채 설정하도록 하며 추가 사이드바 없이 작성창과 같은 열을 사용한다. 새 라이브러리/DB/API 변경 없이 기존 필드·검증·요청 경로를 재사용한다. 교환 비용은 본문 가용 높이 감소이므로 높이 제한/내부 스크롤/스크롤 앵커 검증을 필수로 한다. 세부 계약은 COMPOSER_UX_SPEC, 단계별 실행/검증은 IMPLEMENTATION_PLAN/TEST_PLAN UI-C가 원장이다.


## UI-L2-01 — 관리자 첫 요소 확인과 일회용 TOTP 대기 (2026-11-27)

상태: 사용자 요청에 따른 구현 결정, 로컬 시험 결과는 TEST_PLAN UI-L2. UI-L의 별도 관리자 URL에서 ID/비밀번호를 서버가 먼저 검증하고, 한 번만 사용할 수 있는 짧은 challenge로 TOTP를 확인한 뒤 기존 session을 생성한다. 화면만 두 장으로 나누고 비밀번호를 계속 보관하는 방식은 채택하지 않았다. 세부 값/오류/제한은 SECURITY_SPEC 및 API_SPEC UI-L2가 원장이며 여기서 중복 정의하지 않는다.

현재 단일 API 프로세스 및 기존 in-memory 제한 구조에 맞춰 bounded map을 선택했다. 기존 session 저장·DB28migration/계정/설정은 변경하지 않는다. API 재시작은 미완료 로그인만 초기화하며 발급된 세션은 기존 검증을 계속한다. 다중 API 인스턴스가 필요해지면 challenge와 rate limit에 공유 원자 저장소를 도입해야 하며 현재는 지원 범위 밖이다. 기존 두 요소 동시 로그인 API는 이전 클라이언트 호환을 위해 유지하되 TOTP를 생략할 수 없다.

## UI-R: 사용자 추론 조절과 디자인 원장 (2026-11-27, 확정)

시각 기준은 DESIGN_SYSTEM.md의13개 분야를 원장으로 삼고 기존 매트 테마·공통 아이콘·ChatDialog·네이티브 range를 재사용한다. 전역 모델 허용 UI 대신 작성창에서 기본/커스텀을 선택한다. 추론 요청·보존 정책 원장은 AI_INTEGRATION_SPEC.md의 UI-R이다.

대안인 모델 reasoning_config 일괄변경/신규 DB 저장 대신 기존 설정과 요청 snapshot을 활용했다. 이유는 커스텀 시도가 다른 사용자·기존 기본값에 영향을 주지 않게 하기 위해서다. 커스텀은 현재 탭에서 대화·모델별로 유지하며 동기화 저장은 보류한다. 공개 API 오류는 기존 파라미터 오류400 계약을 유지한다. 검증 결과와 미검증 범위는 TEST_PLAN.md UI-R을 따른다.


## R3 결정 (2026-11-05, 구현)

사용자 Q1~Q4에 따라 명시 출력의 공통8192 상한을 제거하고 미설정 기본만 유지한다(AI_INTEGRATION_SPEC R3-OUTPUT). 템플릿은 선택적 권장 모델과 현재 대화 snapshot 적용으로 구현하며 게스트에도 허용한다(CHAT_STATE_SPEC/GUEST_ACCESS_SPEC R3). 기존 설정 UI·parser·권한·transaction·아이콘을 재사용하고 새 dependency를 추가하지 않았다. 템플릿 version과 대화 revision/preview 결과 비교로 부분 적용을 막는다(API_SPEC R3). 재생성은 DB 이력을 바꾸지 않고 동일 부모 응답의 표시를 교체한다(CHAT_STATE_SPEC R3). 운영 배포는 이번 로컬 구현과 별개다.

## 1. 목적

구현 중 내려진 중요한 기술 결정을 이유와 영향까지 기록한다. 상태는 `확정`, `대체`, `보류`로 구분한다.

## 2. 결정 목록

### ADR-001: TypeScript monorepo

- 상태: 확정
- 결정일: 2026-07-21
- 결정: pnpm workspace 안에 Next.js Web, NestJS API, 공통 설정 package와 관리자 CLI를 둔다.
- 이유: 소규모 운영 환경에서 공통 type과 검증 규칙을 공유하고 배포 단위를 명확히 나눌 수 있다.
- 대안: 단일 NestJS 애플리케이션, Python FastAPI와 별도 frontend.
- 영향: Node.js 24 LTS 계열과 pnpm을 표준 개발 환경으로 사용한다.

### ADR-002: 단일 gateway port

- 상태: 확정
- 결정일: 2026-07-21
- 결정: 내부 gateway만 host의 `127.0.0.1:32432`에 publish하고 `/api`는 API, 나머지는 Web으로 전달한다.
- 이유: 기존 host Nginx 설정과 연결 지점을 하나로 유지하고 PostgreSQL·Valkey·내부 서비스의 직접 노출을 막는다.
- 대안: Next.js rewrites, host Nginx에서 Web/API를 각각 직접 연결.
- 영향: Compose 내부에 경량 Nginx gateway가 포함된다. 실제 외부 HTTPS 종료는 기존 host Nginx가 담당한다.
- Network: gateway·Web·API가 사용하는 frontend network는 API의 외부 LLM 호출을 위해 outbound를 허용한다. PostgreSQL·Valkey의 backend network는 `internal`로 격리하며 host 공개 여부는 `ports`가 gateway에만 존재하도록 제한한다.

### ADR-003: 시작 설정과 runtime 환경 분리

- 상태: 확정
- 결정일: 2026-07-21
- 결정: 배포 root의 `config.yaml`을 기준 설정으로 사용하고, Compose가 필요한 bind 주소와 port만 `apichat-admin render-env`가 `.runtime.env`로 생성한다.
- 이유: Compose는 YAML 애플리케이션 설정을 직접 읽을 수 없으며 실제 비밀값을 image나 저장소에 넣어서는 안 된다.
- 대안: 모든 설정을 환경 변수로 관리, Compose 파일에 값을 직접 기록.
- 영향: `config.yaml`과 `.runtime.env`는 Git에서 제외한다. API와 CLI는 같은 schema로 원본 설정을 검증한다.

### ADR-004: 기반 단계의 영속 서비스

- 상태: 확정
- 결정일: 2026-07-21
- 결정: PostgreSQL 17과 Valkey 8을 Compose 내부 서비스로 준비하되 애플리케이션 table과 migration은 인증 단계에서 도입한다.
- 이유: 기반 배포 연결은 먼저 검증하면서 아직 확정하지 않은 인증·대화 schema를 성급히 고정하지 않기 위함이다.
- 영향: 현재 readiness는 설정 유효성까지 검사하며 DB·Valkey 실제 연결 검사는 다음 단계에 추가한다.

### ADR-005: Versioned SQL migration과 얇은 database client

- 상태: 확정
- 결정일: 2026-07-21
- 결정: PostgreSQL schema는 순서가 고정된 SQL migration으로 관리하고, 애플리케이션 연결에는 `postgres.js`를 사용한다.
- 이유: 1~3명 규모의 N100 서버에서 ORM code generation과 별도 query engine 없이 SQL 계약을 직접 검토할 수 있고 image와 build 부담이 작다.
- 대안: Prisma ORM, Drizzle ORM, TypeORM.
- 영향: migration 파일은 한 번 적용되면 수정하지 않는다. 자체 runner가 checksum과 PostgreSQL advisory lock을 검증하며 Compose 시작 시 API보다 먼저 실행한다.

### ADR-006: 고정 관리자와 일반 사용자의 session principal 분리

- 상태: 확정
- 결정일: 2026-07-21
- 결정: 고정 관리자는 `config.yaml`에 유지하고 `users` table에는 관리자가 생성한 일반 사용자만 저장한다. `sessions`는 `admin`과 `user` principal을 모두 표현한다.
- 이유: 고정 관리자 bootstrap 요구를 유지하면서 session 만료·동시 로그인 제한은 하나의 저장 구조로 관리하기 위함이다.
- 영향: 관리자 session은 `user_id`가 없고 credential fingerprint로 설정 변경을 감지한다. 일반 사용자 삭제 시 FK cascade로 session을 함께 삭제한다.

### ADR-007: Production runtime에서 package manager 미사용

- 상태: 확정
- 결정일: 2026-07-22
- 결정: API, Web, migration container는 build 단계에서 생성된 결과물을 `node`로 직접 실행하고 runtime command에서 `pnpm`이나 Corepack을 호출하지 않는다.
- 이유: backend internal network는 외부 인터넷이 차단되어 있으며 실행 사용자별 Corepack cache가 없으면 container 시작 중 package manager download가 발생할 수 있다.
- 대안: runtime image에 pnpm을 별도 고정 설치, backend network의 외부 통신 허용.
- 영향: production 시작은 package registry 상태와 무관하며, 실행 경로가 바뀌면 Dockerfile과 runtime command 정적 검증을 함께 갱신한다.

### ADR-008: Opaque server session과 double-submit CSRF

- 상태: 확정
- 결정일: 2026-07-22
- 결정: 인증은 browser에 무작위 opaque session cookie를 발급하고 DB에는 SHA-256 hash와 만료·폐기 상태만 저장한다. 상태 변경 요청은 읽기 가능한 CSRF cookie, `X-CSRF-Token` header와 DB hash를 모두 검증한다.
- 이유: JWT처럼 credential 변경 이후에도 자체 유효한 token을 남기지 않고, 고정 관리자 설정 변경·동시 session 제한·강제 logout을 server에서 즉시 적용하기 위함이다.
- 대안: stateless JWT access·refresh token, cookie session middleware 저장소, SameSite cookie만 사용하는 CSRF 방어.
- 영향: 모든 후속 관리자·사용자 mutation API는 공통 session 인증과 CSRF 검증을 적용하며, cookie 원문과 CSRF 원문을 log나 DB에 저장하지 않는다.

### ADR-009: 사용자 mutation과 감사 기록의 단일 transaction

- 상태: 확정
- 결정일: 2026-07-22
- 결정: 사용자 생성·수정·비활성화·비밀번호 변경·삭제와 해당 `audit_logs` insert, 필요한 session 폐기를 하나의 PostgreSQL transaction에서 처리한다.
- 이유: 계정은 변경됐지만 감사 기록이나 session 폐기가 누락되는 부분 성공을 방지하기 위함이다.
- 대안: application log만 기록, 비동기 audit queue, 사용자 변경 후 별도 audit insert.
- 영향: audit insert 실패 시 사용자 mutation도 rollback한다. password·hash·token은 snapshot에서 제외하고 삭제 이벤트는 사용자 표시 identity도 제거한다.

### ADR-010: 역할 공통 로그인 endpoint와 UUID 기반 사용자 session

- 상태: 확정
- 결정일: 2026-07-22
- 결정: `/api/auth/login` 하나에서 고정 관리자 username은 비밀번호·TOTP, 그 외 username은 DB 사용자 비밀번호로 검증한다. 일반 사용자 session의 `account_key`는 사용자 UUID에서 파생한다.
- 이유: 관리자 ID 충돌 금지 정책을 활용해 endpoint와 cookie 체계를 하나로 유지하고, username 변경과 무관하게 계정별 동시 session 제한을 안정적으로 적용하기 위함이다.
- 대안: 관리자와 사용자 login endpoint·cookie를 분리, username을 사용자 account key로 사용.
- 영향: 관리자 전용 guard가 principal type을 별도로 검사한다. 일반 사용자는 현재 활성 상태와 credential version을 매 session 인증에서 확인한다.

### ADR-011: 고정 Provider 카탈로그와 AES-256-GCM 자격증명 저장

- 상태: 확정
- 결정일: 2026-07-22
- 결정: 참고 파일의 전체 서비스 이름은 내장 카탈로그에 보존하고 계약이 준비된 템플릿만 등록 가능하게 한다. API 키는 배포 secret의 32-byte master key와 레코드별 nonce를 사용하는 AES-256-GCM으로 암호화한다.
- 이유: 원격 registry나 관리자 임의 endpoint를 실행하지 않으면서 필요한 LLM Gateway 간편 등록을 먼저 제공하고, DB 유출만으로 API 키를 복구할 수 없게 하기 위함이다.
- 대안: API 키를 config 파일에 저장, DB 평문·단순 hash 저장, 원격 provider JSON을 즉시 신뢰, 외부 secret manager 사용.
- 영향: master key 없이는 기존 자격증명을 복호화할 수 없다. 첫 구현은 고정 HTTPS endpoint·redirect 거부·timeout을 사용하며 key rotation 도구와 전용 인증 Provider는 후속 구현한다.

### ADR-012: 공유 계정 대신 격리된 게스트 임시 주체

- 상태: 확정
- 결정일: 2026-07-22
- 결정: 공개 시험용 사용자 계정을 공유하지 않고, 관리자가 설정한 공유 코드를 인증할 때마다 독립 `guest_id`와 수명이 제한된 임시 session을 발급한다. 게스트 대화와 첨부파일은 session 주체별로 격리하고 로그아웃·만료 후 삭제한다.
- 이유: 하나의 사용자 계정을 공유하면 시험자가 서로의 대화와 파일을 열람하고 기존 최대 3 session 정책과 충돌하므로, 공개 체험과 사용자 데이터 격리를 동시에 만족시키기 위함이다.
- 대안: 일반 사용자 계정과 비밀번호 공유, 코드 없는 완전 익명 session, 시험자마다 관리자가 사용자 계정 생성.
- 영향: 별도 게스트 설정·주체·모델 권한·일일 counter와 정리 작업이 필요하다. 공유 코드 반복 사용 우회는 session당 제한만으로 막을 수 없어 전체 게스트·IP별 제한을 함께 적용한다.

### ADR-013: 핵심 Provider 우선 표시와 adapter 개발 순서

- 상태: 확정
- 결정일: 2026-07-22
- 결정: Provider 카탈로그는 OpenAI, Anthropic, Google AI Studio, Vertex AI를 상단에 고정하고 나머지는 표시 이름 알파벳순으로 정렬한다. 신규 Provider adapter는 대화와 파일 처리 구현을 마친 뒤 추가한다.
- 이유: 실제 사용 빈도가 높은 제공자를 빠르게 찾을 수 있게 하고, Provider 범위를 넓히기 전에 대화 저장·스트리밍·첨부 처리의 공통 기반을 안정화하기 위함이다.
- 영향: LLM Gateway는 등록 가능 상태를 유지하지만 고정 상단 대상에서는 제외된다. 준비 중 Provider는 카탈로그에 남아 있으며 구현 우선순위만 연기한다.

### ADR-014: 고정 Provider endpoint와 POST SSE 채팅

- 상태: 부분 대체 — 새 버전 커스텀 목적지는 ADR-029, 생성 시작·구독 분리는 ADR-030을 따른다. 내장 endpoint 검증은 유지한다.
- 결정일: 2026-07-22
- 결정: 채팅은 CSRF로 보호한 `POST /api/conversations/:id/messages` 응답에서 공통 SSE event를 전송한다. outbound URL·인증 header·request protocol은 내장 Provider template에서만 선택한다.
- 이유: 긴 사용자 입력과 parameter를 URL에 노출하지 않고 같은 요청에서 검증·메시지 저장·스트리밍을 시작하며, 관리자 또는 사용자가 임의 outbound 목적지를 만들지 못하게 하기 위함이다.
- 대안: POST로 request ID를 만든 뒤 별도 GET EventSource 연결, WebSocket, Provider 응답 완료 후 단일 JSON 반환.
- 영향: 내부 gateway와 host Nginx 모두 실제 메시지 endpoint의 buffering을 꺼야 한다. 단일 API process에서는 in-memory AbortController로 즉시 중지하며 다중 instance 도입 전 공유 취소 신호가 필요하다.

### ADR-015: 부모 경로 공유형 답변 재생성 분기

- 상태: 확정
- 결정일: 2026-07-22
- 결정: 답변 재생성은 기존 메시지를 복사하지 않고 현재 활성 분기를 부모로 하는 자식 분기에 새 assistant 메시지만 저장한다. 자식 경로는 `forked_from_message_id` 직전까지 부모 경로를 논리적으로 상속하며 성공한 재생성만 활성화한다.
- 이유: 원본 답변과 후속 대화를 변경하지 않으면서 반복 재생성의 중복 저장을 줄이고 어느 답변 경로가 컨텍스트에 포함되는지 명확히 하기 위함이다.
- 대안: 분기마다 이전 메시지를 전부 복사, 같은 branch에 여러 assistant 후보 저장, 기존 assistant 본문 덮어쓰기.
- 영향: 대화 상세 조회와 후속 메시지 컨텍스트 구성은 branch ancestry를 합성해야 한다. 실패·취소 분기는 기록되지만 선택할 수 없으며, 동시 활성 분기 변경이 있으면 재생성 완료가 사용자의 더 최근 선택을 강제로 덮어쓰지 않는다.

### ADR-016: 마지막 답변 인라인 분기 탐색

- 상태: 확정
- 결정일: 2026-07-23
- 결정: 재생성은 활성 경로의 마지막 assistant 메시지에만 허용하고, 상단 전역 분기 선택기 대신 해당 답변 아래에서 같은 질문의 답변 후보를 좌우로 탐색한다.
- 이유: 서로 다른 시점에서 생성된 다단계 분기를 평면 목록으로 표시하면 어느 메시지에서 갈라졌는지 알기 어렵고 과거 답변 재생성 시 이후 대화가 갑자기 사라진 것처럼 보이기 때문이다.
- 대안: 전체 분기 tree 화면, 모든 assistant 메시지의 인라인 후보 탐색, 상단 flat branch selector 유지.
- 영향: 과거 assistant ID를 사용한 재생성은 서버에서도 거부한다. 답변 후보는 동일한 `parent_message_id`를 가진 branch 자체의 assistant 메시지로 계산하며 후속 대화는 현재 선택한 답변 경로에서 이어진다.

### ADR-017: 원본과 분리한 버전형 컨텍스트 요약

- 상태: 확정
- 결정일: 2026-07-23
- 결정: 컨텍스트 초과 시 오래된 활성 경로 prefix를 관리자가 지정한 모델·프롬프트로 요약하고 `context_summaries`에 별도 저장한다. 같은 모델·프롬프트 버전이며 현재 경로에 포함되는 요약은 재사용한다.
- 이유: 사용자에게 보이는 원본과 답변 분기를 훼손하지 않으면서 긴 대화의 반복 요약 비용을 줄이고 설정 변경 전후 결과를 구분하기 위함이다.
- 대안: 원본 메시지를 summary role로 교체, 매 요청 전체 재요약, 한도 초과 구간을 자동 절단.
- 영향: 내부 요약 호출은 사용자 일일 quota를 차감하지 않고 본 답변만 요약 성공 후 예약한다. 요약이 불가능하면 원문을 자르지 않고 본 요청을 실패시킨다.
- 추가 기준: 요약은 순차 context 압축이며 원문 retrieval을 수행하지 않는다. 따라서 현재 단계에는 embedding·vector database를 도입하지 않고 관련 원문 검색이 필요한 RAG 단계에서 별도로 결정한다.

### ADR-018: Provider Manager 기반 중앙 파라미터 정책

- 상태: 확정
- 결정일: 2026-07-23
- 결정: `provider-manager-v1.10.0.js`의 요청 builder를 기준으로 Provider catalog 전체에 parameter profile을 부여하고 일반 채팅과 자동 요약이 하나의 서버 정책을 사용한다. 각 파라미터는 설명·Provider 기본 동작·직접 설정 체크박스·설정값을 고정된 구조로 표시한다. 다른 설정과 충돌한 항목은 제거하지 않고 비활성화 사유를 표시한다.
- 이유: 모든 Provider에 같은 sampling 필드를 보내거나 특정 모델에서 입력을 비워 두도록 안내하면 upstream 오류와 설정 의미의 혼동이 발생하기 때문이다.
- 대안: Provider별 화면·검증을 각각 구현, 모든 모델에 OpenAI sampling 필드 노출, upstream 400 응답에 의존.
- 영향: OpenAI reasoning, Anthropic thinking, Gemini, NovelAI와 routed Provider 정책을 중앙에서 정규화한다. 준비 중 Provider도 profile은 갖지만 전용 인증·endpoint adapter가 완료되기 전까지 등록 가능 상태로 승격하지 않는다.

### ADR-019: Provider Manager registry snapshot과 기본 Temperature

- 상태: 부분 대체 — 새 버전의 Temperature 직접 설정 기본값은 ADR-028의 Provider 기본값으로 대체한다. Registry 결정은 유지한다.
- 결정일: 2026-07-23
- 결정: Provider Manager 1.10.0이 참조하는 원격 registry의 API template 32개를 검수한 서버 내장 snapshot으로 제공한다. 동적 조회가 없는 template은 static model을 사용한다. 일반 채팅은 Temperature 1.0을 초기 직접 설정값으로 사용하되 모델 정책이 허용하지 않으면 전송하지 않는다.
- 이유: 원격 JSON을 실행 중 신뢰하면 공급망 변경이 즉시 운영 요청 경로에 반영되며, 이름만 추가하고 잘못된 공통 endpoint를 사용하면 등록 성공 후 채팅이 실패한다.
- 영향: API 키 기반 registry Provider는 즉시 등록 가능하다. Vertex·Bedrock·Copilot은 보안상 전용 인증 adapter 전에는 등록할 수 없다. 자동 요약 파라미터는 채팅 기본값과 분리한다.

### ADR-020: 채팅 설정을 기본 닫힘 모달로 전환

- 상태: 대체 — 새 버전의 설정 배치는 ADR-027을 따른다. 아래 내용은 현행 배포 버전 기록이다.
- 결정일: 2026-07-23
- 결정: 채팅의 상시 오른쪽 설정 열을 제거하고 기본 닫힘 상태의 중앙 모달로 전환한다. 데스크톱은 최대 860px, 모바일은 전체 화면을 사용하며 본문 스크롤과 고정 하단 동작을 분리한다.
- 이유: 설정보다 대화 본문을 더 자주 사용하는 화면에서 상시 설정 열이 본문 너비를 과도하게 줄이기 때문이다.
- 영향: 상단에는 현재 모델과 설정 버튼을 표시한다. 미저장 상태로 취소·바깥 클릭·Esc를 사용하면 확인 후 모달을 열기 전 모델·파라미터 상태로 복원한다.

### ADR-021: 대화와 분리된 사용량 원장과 관리자 기본 Usage 화면

- 상태: 부분 대체 — 새 버전의 메뉴 배치는 ADR-027을 따른다. 사용량 원장과 기본 Usage 화면 결정은 유지한다.
- 결정일: 2026-07-23
- 결정: 관리자 로그인 후 `Usage`를 기본 화면으로 표시하고 기존 기능은 사용자·게스트·프로바이더·장기기억 탭으로 분리한다. 생성·재생성 요청은 대화 본문과 분리된 `usage_events`에 주체·모델 snapshot, 상태, 입출력 token과 처리 시간만 기록한다.
- 이유: 메시지에서 직접 집계하면 사용자·대화 삭제 시 과거 통계가 함께 사라지고, 모든 관리 기능을 한 페이지에 나열하면 필요한 설정을 찾기 어렵기 때문이다.
- 대안: 메시지 table을 실시간 집계, 일별 aggregate만 저장, 외부 metrics 시스템만 사용.
- 영향: 사용자와 대화를 삭제해도 사용량 원장은 유지되며 메시지 FK만 `NULL`이 된다. 비용은 Provider별 가격표가 확정되기 전까지 계산하지 않고, 10분부터 30일까지의 상대 기간별 token·요청·상태만 표시한다.

### ADR-022: 대화방별 기본 모델과 생성 파라미터 저장

- 상태: 부분 대체 — 새 버전의 모델 선택 저장 UI는 ADR-028을 따른다. 대화별 저장·요청 snapshot은 유지한다.
- 결정일: 2026-07-23
- 결정: 설정 모달에서 선택한 기본 모델과 생성 파라미터를 `conversations` 행에 저장하고 대화 UUID별로 복원한다. 각 assistant 메시지에는 실제 호출 모델과 검증된 파라미터 snapshot을 별도로 유지한다.
- 이유: Web의 단일 상태만 사용하면 대화를 전환할 때 직전 대화 설정이 다른 대화에 남고, 마지막 assistant 메시지만으로는 아직 호출하지 않은 설정 변경을 복원할 수 없기 때문이다.
- 대안: 브라우저 전역 상태만 유지, 마지막 assistant 메시지를 설정 원본으로 사용, 사용자 계정 단위 기본값만 저장.
- 영향: 제목이 같아도 대화 UUID가 다르면 설정이 독립된다. 기존 대화는 활성 분기의 최신 assistant 메시지로 한 번 backfill하며, 저장 모델을 사용할 수 없으면 마지막 허용 모델 또는 첫 허용 모델로 대체한다. 저장 설정은 권한이 아니므로 호출 시 서버가 다시 검증한다.

### ADR-023: 로컬 Poppler·Tesseract 기반 스캔 PDF OCR

- 상태: 확정
- 결정일: 2026-07-24
- 결정: 텍스트 레이어가 전혀 없는 PDF만 Poppler `pdftoppm`으로 페이지별 200 DPI PNG를 만들고 Tesseract `kor+eng`로 OCR한다. API container에 실행 파일과 언어 데이터를 포함한다.
- 이유: 1~3명이 사용하는 N100 서버에서 별도 Python worker와 대형 OCR model을 상시 운영하지 않고도 한국어·영어 스캔 문서를 외부 전송 없이 처리하기 위함이다.
- 대안: PaddleOCR Python worker, 외부 Cloud Vision, OCR 미지원 유지.
- 영향: OCR은 PDF·OCR worker를 각각 기본 1개로 제한하며 페이지별 명령 제한을 적용한다. 임시 이미지는 즉시 삭제하고 `ocr_page_count`만 metadata로 보존한다. 표·필기·복잡한 다단 편집은 인식 정확도가 낮을 수 있다.

### ADR-024: 이미지 요청 전체 byte 상한과 Provider 요청 단일 직렬화

- 상태: 확정
- 결정일: 2026-07-27
- 결정: 파일별 10MB 제한과 별도로 한 Provider 요청에 포함되는 이미지 원본 합계를 기본 20MiB로 제한한다. DB metadata로 storage read 전에 검사하고 실제 byte를 다시 확인한다. Provider 요청 JSON은 한 번만 직렬화해 trace와 fetch가 재사용하며 trace에는 builder가 만든 image 제거 사본만 전달한다.
- 이유: 후속 포함 이미지까지 최대 10개가 모이면 원본 Buffer, base64, JSON 문자열과 trace용 재파싱 객체가 동시에 유지돼 작은 서버에서 순간 heap 사용량이 크게 증가할 수 있다.
- 대안: 파일별 제한만 유지, 이미지를 모두 병렬로 읽기, trace 단계에서 직렬화 JSON을 다시 parse, multipart 또는 Provider별 파일 API 사용.
- 영향: 큰 이미지 묶음은 호출량 차감 전에 `CHAT_IMAGE_PAYLOAD_TOO_LARGE`로 실패한다. 이미지는 순차적으로 읽어 원본 Buffer 동시 보유를 줄이며 Provider별 wire format과 사용자 메시지 내용은 바뀌지 않는다.

### ADR-025: 새 버전 UI 전면 개편과 매트 디자인 방향

- 상태: 디자인 방향 확정, 시안·구현 전
- 결정일: 2026-09-30
- 결정: 사용자·관리자 화면을 전면 개편한다. Linear의 화면 계층과 정렬, Raycast의 입력·선택 도구, Craft의 본문 가독성을 참고한다. 흑연·차콜 기반 다크 테마와 따뜻한 회백색 라이트 테마에 아이리스 보라색 강조를 적용한다.
- 이유: 매트하고 깔끔하면서도 정교한 대비·여백·상호작용과 브랜드 개성이 있는 화면을 사용자가 선택했다.
- 대체 관계: 새 버전에서 WEB_UI_SPEC.md의 기존 7색 역할 배정·기존 색상값·글라스 브랜드 마크 기준을 대체한다. 기존 기준은 현행 배포 기록으로 보존한다. 이후 확정한 기본 화면 구성은 ADR-027을 따른다.
- 영향: 새 버전 디자인 기준의 원장은 WEB_UI_SPEC.md다. 색상값·글꼴·화면 구조는 후속 시안에서 확정하고 실제 구현·검증 상태와 구분한다.

### ADR-026: 새 버전의 기존 운영 데이터 이전 제외

- 상태: 확정, 초기화 미실행
- 결정일: 2026-09-30
- 결정: 사용자가 기존 운영 데이터를 초기화하고 새로 시작해도 된다고 명시했으므로 이번 새 버전은 기존 데이터 보존·이전을 필수 조건으로 두지 않는다.
- 이유: 새 버전 구조를 설계할 때 기존 운영 데이터 호환을 필수 제약으로 삼지 않기 위함이다.
- 영향: 신규 설치를 기준으로 DB 구조와 초기화 절차를 설계할 수 있다. 실제 서버 전환·초기화 시점과 대상은 배포 계획에 구체화한다. 이번 문서화 작업에서는 데이터 삭제나 서버 변경을 수행하지 않는다. 향후 새 버전의 업데이트 정책은 별도로 정한다.

### ADR-027: 새 버전 채팅·관리자·진입 화면 기본 구성

- 상태: 기본 구성 확정, 시안·구현 전
- 결정일: 2026-09-30
- 결정: 채팅은 왼쪽 대화 목록과 중앙 본문·입력창, 기본 닫힘 오른쪽 설정 패널로 구성한다. 입력창에서 모델을 선택하고 고급 파라미터는 설정 패널에 둔다. 답변의 Markdown·코드·표·복사·재생성·분기 탐색을 기본 구성으로 한다. 관리자는 고정 사이드 메뉴와 목록·상세, 사용량 첫 화면을 사용한다. 첫 방문은 짧은 소개와 로그인·게스트 진입 중심이며 모바일 대화 목록과 설정은 각각 별도 화면으로 연다.
- 이유: 사용자가 제안된 기본 구성에 동의했으며, 일상 채팅에 집중하면서 필요할 때 대화를 보며 설정할 수 있도록 한다.
- 대체 관계: 새 버전에서 ADR-020의 중앙 설정 모달과 ADR-021의 관리자 탭 배치를 대체한다. 사용량 원장과 권한·소유권 정책은 유지한다.
- 영향: 상세 기준은 WEB_UI_SPEC.md에 기록한다. 모델 변경 적용 시점·설정 저장 방식은 후속 ADR-028에서 확정했으며 세부 메뉴·시안은 후속 결정 대상이다.

### ADR-028: 새 버전 모델·설정 적용과 자동 제목 기능

- 상태: 모델·설정 동작과 자동 제목 기능 포함 확정, 자동 제목 세부 정책 제안, 미구현
- 결정일: 2026-09-30
- 결정: 모델은 대화별 즉시 저장하고 다음 요청부터 적용한다. 생성 중에는 변경 조작을 비활성화한다. 고급 설정은 적용 버튼으로 저장하고 미적용 변경을 버릴 때 확인한다. 새 대화는 마지막 사용 가능한 모델과 Provider 기본 파라미터로 시작한다. 지정 모델을 이용한 자동 대화 제목 생성을 추가한다.
- 이유: 사용자가 제안한 설정 동작에 동의하고 대화명을 수동으로 정하는 수고를 줄이는 기능을 요청했다.
- 대체 관계: 새 대화의 Provider 기본 파라미터는 ADR-019의 Temperature 1.0 직접 설정 기본값을 대체한다. ADR-022의 대화별 저장·요청 snapshot은 유지하고 모델 선택의 저장 UI는 즉시 적용으로 바꾼다.
- 추가 확정: 제목 생성 모델은 관리자만 전역 지정·변경하고 사용자·게스트별 제목 모델 설정은 제공하지 않는다. 대화·자동 요약 모델과 별도로 관리한다.
- 후속 결정: 보조 호출의 사용자별 모델 권한 예외와 첫 정상 답변 후 1회·수동 제목 우선·실패 격리·사용량 분리는 ADR-032와 CHAT_STATE_SPEC.md N01 절에서 확정했다. Provider별 자원 한도는 N02 대상이다.

### ADR-029: 관리자 지정 커스텀·로컬 Provider 연결

- 상태: 기능 포함 확정, 세부 설계안·미구현
- 결정일: 2026-09-30
- 결정: 관리자가 API 주소·키를 직접 입력해 커스텀 Provider를 등록하고 인증 없는 로컬 모델 서버도 연결할 수 있게 한다.
- 이유: 내장 카탈로그 밖의 API와 자체 로컬 모델을 같은 채팅·권한 체계에서 사용하려는 사용자 요청이다.
- 대체 관계: 새 버전에서 ADR-014의 내장 URL 전용 범위와 Provider 신규 Adapter 보류 원칙에 커스텀 연결 예외를 둔다. 내장 Provider의 고정 URL 검증은 유지한다.
- 설계안: OpenAI 호환 Adapter 재사용, 수동 모델 ID, 관리자만 목적지 설정, 외부 HTTPS·명시적 로컬 HTTP 구분. 상세 기준은 PROVIDER_REGISTRATION_SPEC.md와 SECURITY_SPEC.md다.
- 영향: API·DB·UI·계약 시험·README 및 배포 실행서 갱신이 필요하다. 실제 프로토콜 범위와 목적지 승인·접속 검증은 구현 전에 확정한다. 모델 추론 엔진 설치·실행 관리는 포함하지 않는다.

### ADR-030: 화면과 독립된 생성 작업과 모델 즐겨찾기

- 상태: 설계 확정·미구현
- 결정일: 2026-09-30
- 결정: 화면 이동·새로고침·탭 닫기에는 생성을 계속한다. 서버 작업과 SSE 구독을 분리하고 작업 ID·부분 본문 checkpoint·revision 및 주체별 idempotency key로 복원·중복 방지를 구현한다. 모델 검색·Provider 필터·계정별 즐겨찾기를 제공한다.
- 이유: 사용자가 계속 생성과 즐겨찾기를 선택했고 나머지 개선 판단을 위임했다.
- 대체 관계: ADR-014의 한 POST 응답에 생성 수명을 결합한 방식과 기존 브라우저 disconnect 시 upstream 취소 정책을 새 버전에서 대체한다. 명시적 중지는 유지한다.
- 영향: 로그아웃·만료·삭제·권한 회수·실행 상한은 중단 조건이다. 서버 재시작 후에는 마지막 저장 부분과 실패 상태를 복원하고 upstream을 자동 재호출하지 않는다. 즐겨찾기는 권한과 별개이며 게스트 수명 종료 시 제거한다.
- 상세 정책: CHAT_STATE_SPEC.md가 기준이며 대화·주체당 1개, 전체 Provider 호출 3개, 전체 실행 기본 30분 상한을 둔다. schema·API·저장 주기와 동시성 구현은 후속 기술 설계에서 정한다.

### ADR-031: 새 버전 사용성·운영 개선 우선순위

- 상태: 위임에 따른 범위 확정·미구현
- 결정일: 2026-09-30
- 결정: 제목 검색·대화 고정, 오류별 안내·명시적 재시도, 첨부 처리 상태·준비 확인, 컨텍스트 요약·추정량 안내, Provider 단계별 진단, README 기반 신규 설치와 핵심 통합 시험을 포함한다.
- 이유: 기존 기능의 사용성과 실패 복구를 우선 개선한다. 추가 사용자 결정 없이 진행해도 된다는 위임에 따른다.
- 후속 범위: 대화 본문 검색·폴더·태그, 새로고침 후 입력 초안 복구, 다중 API worker와 서버 재시작 후 Provider 생성 재개는 1차 필수 범위에서 제외한다.
- 영향: WEB_UI_SPEC.md·CHAT_STATE_SPEC.md·FILE_PROCESSING_SPEC.md·TEST_PLAN.md를 기준으로 구현·검증하며 현재는 문서 계획만 변경했다.

### ADR-032: 새 버전 생성 작업·quota·보조 호출의 단일 DB 계약

- 상태: N01 기술 계약 확정·미구현·미검증
- 결정일: 2026-09-30
- 결정: 단일 API 프로세스의 생성 실행과 DB의 `chat_jobs`를 결합한다. 주체별 UUID v4 key와 입력 fingerprint로 중복 시작을 막고, 부분 본문은 revision checkpoint로 복원한다. SSE는 저장된 snapshot과 이후 commit만 전달하며 브라우저 연결은 생성 수명을 소유하지 않는다. 시작 transaction이 quota를 유료 요약보다 먼저 예약한다. 어떤 Provider 요청도 전송되지 않은 경우만 해제하고, 요약 또는 본 호출 전송 뒤에는 논리 요청 1회를 차감한다. 관리자 지정 요약·제목 모델은 사용자 allowlist와 독립된 보조 호출이지만 공통 Provider 슬롯·보안·자원 검증을 따른다. 제목은 첫 정상 답변 뒤 한 번만 시도하고 수동 제목이 우선한다.
- 이유: AUD-01~03의 재접속 중복·동시성·선요약 비용 문제와 AUD-08~11의 제목/설정/탐색 경합을 DB 조건부 전이와 명시적 요청 계약으로 해결하기 위해서다. 이벤트 history 저장이나 별도 broker 없이 단일 API 배포의 경계를 검증할 수 있다.
- 대체 관계: ADR-030의 방향을 구체화하며, 새 버전에서 기존 브라우저 disconnect 취소와 요약 후 quota 예약을 대체한다. ADR-028의 자동 제목 제안을 위 조건으로 확정한다. 현행 배포 동작은 구현 전까지 유지한다.
- 기준 문서: 정책은 CHAT_STATE_SPEC.md N01, HTTP/SSE는 API_SPEC.md N01, 관계·제약은 DATABASE_SCHEMA.md N01, guest 차감은 GUEST_ACCESS_SPEC.md N01, usage는 ADMIN_LOGGING_SPEC.md N01.
- 영향·검증: N04~N09에서 migration·런타임·API를 구현하고 실제 PostgreSQL+mock Provider로 중복 시작, quota 해제/차감, 재구독, terminal 경합, session 종료, title 수동 우선을 시험한다. N02에서 Provider 종료 판정·정확한 자원 상한·config 기본값을 맞춘다. 서버·데이터는 이 결정만으로 변경하지 않는다.

### ADR-033: 새 버전 Provider·보안·운영 경계

- 상태: N02 기술 계약 확정·미구현·미검증
- 결정일: 2026-09-30
- 결정: 1차 커스텀 연결은 OpenAI 호환 Chat Completions 한 종류만 지원한다. 공개 목적지는 검증된 HTTPS, 로컬 목적지는 관리자가 승인한 단일 private IP literal과 port의 HTTP만 허용한다. outbound 호출마다 DNS와 실제 접속 대상을 검사하고 redirect·환경 proxy를 사용하지 않는다. Provider별 정상 종료 신호가 없거나 stream 내부 오류·거부·빈 출력·출력 한도가 발생하면 성공으로 기록하지 않는다. 입력 추정·이미지 예산·출력 byte·시간·구독·버퍼 상한과 Provider 호출 슬롯은 AI_INTEGRATION_SPEC.md N02를 따른다. 비신뢰 Markdown은 안전한 링크와 이미지 정책으로 렌더링하고 관리자 TOTP 복구는 host CLI에서 재설정한다. 새 릴리스는 config v2와 새 데이터 volume으로 설치하며 기존 v1 설정·volume은 rollback을 위해 보존한다.
- 이유: AUD-04~07·12~14의 비정상 성공, 내부 주소 접근, 자원 고갈, 렌더링 경계, 관리자 복구 및 버전 혼합 위험을 구현 전 계약으로 고정하기 위해서다.
- 대체 관계: ADR-004의 Valkey 준비와 ADR-014의 단일 POST SSE 경로는 현행 배포 기록이다. 새 버전의 job SSE 경로와 Valkey 제거는 N12에서 구현·검증한다. 기존 설치의 자동 데이터 이전이나 v1 config 자동 변환은 이번 릴리스에서 약속하지 않는다.
- 기준 문서: protocol·예산은 AI_INTEGRATION_SPEC.md N02, 등록은 PROVIDER_REGISTRATION_SPEC.md N02, SSRF·렌더링·복구는 SECURITY_SPEC.md N02, 설정은 SERVER_CONFIG_SPEC.md N02, 설치·rollback은 DEPLOYMENT_RUNBOOK.md N02가 원장이다. API_SPEC.md와 DATABASE_SCHEMA.md N02는 해당 입출력과 저장 제약만 관리한다.
- 영향·검증: N04~N08에서 schema·parser·runtime·Provider 등록과 fixture를 구현하고 N10·N12에서 렌더링·CLI·gateway·패키징을 검증한다. 실제 Provider 연결, PostgreSQL migration, 브라우저와 배포 검증은 아직 하지 않았다.

### ADR-034: 새 버전 UI 구조와 상태 경계

- 상태: N03 디자인 계약 확정·미구현·브라우저 미검증
- 결정일: 2026-09-30
- 결정: 매트 다크/라이트 토큰, 왼쪽 대화 목록·중앙 채팅·기본 닫힘 오른쪽 설정, 모바일 전체 화면 목록/설정, 관리자 사용량 첫 화면과 Provider 단계별 진단, 첫 방문 로그인·조건부 게스트 진입을 WEB_UI_SPEC.md N03 기준으로 고정한다. 생성 작업 구독·모델 즉시 저장·설정 초안은 표시 컴포넌트와 서버 요청 상태를 분리한다. 정적 시안은 design/n03-preview.html이다.
- 이유: N01/N02의 지속 생성·설정 충돌·커스텀 Provider·보안 계약을 화면 상태와 연결하고 N10/N11의 구현 범위를 구체화하기 위해서다.
- 대체 관계: 기존 7색 역할 장식·글라스 표면·중앙 설정 모달은 현행 UI 기록으로 남기고 새 화면에서 사용하지 않는다. 이 결정은 API·권한 정책을 변경하지 않는다.
- 영향·검증: N10/N11에서 실제 브라우저의 반응형·테마·키보드·화면 읽기·CSP·오류·재연결을 시험한다. 정적 시안은 동작 검증 결과가 아니다.

### ADR-035: 작업 발견·원자 종료와 대용량 재구독 보완

- 상태: 대체 (ADR-036; 구현·검증 전)
- 결정일: 2026-09-30
- 결정: 대화 상세/목록의 `activeJob`과 assistant message의 nullable `jobId`로 유효한 다른 session에서도 실행 중 작업을 찾는다. 종료는 마지막 본문·메시지 상태·job 상태·usage를 단일 DB transaction에 저장하고 SSE terminal event 한 건으로 표시한다. SSE 첫 snapshot은 본문 없는 메타데이터이며 최대 2 MiB 저장 본문은 별도 GET job으로 가져온다. 256 KiB 구독 buffer에는 미전송 SSE event만 계산한다.
- 이유: 새로고침 뒤 job ID 발견 경로 누락, 마지막 checkpoint/terminal의 두 commit 충돌, 큰 snapshot과 작은 SSE buffer의 충돌을 제거하기 위해서다.
- 대체 관계: ADR-032의 지속 생성·revision 방향을 유지하고 API_SPEC.md N01, CHAT_STATE_SPEC.md N01, DATABASE_SCHEMA.md N01, AI_INTEGRATION_SPEC.md N02의 전달·종료 세부를 이 결정으로 보완한다. 기존 SSE 전체 본문 snapshot과 terminal 직전 별도 append commit 설명은 폐기한다.
- 영향·검증: N04~N06에서 assistant message/job 관계와 terminal 단일 transaction을 실제 DB로, N06/N10에서 2 MiB GET·SSE 경합·256 KiB buffer와 새 session 복원을 시험한다. N03의 시각 검토는 별도 미완료이며 이 결정으로 완료되지 않는다.

### ADR-036: 설정 출력 상한과 직렬화 SSE frame 기준

- 상태: N01/N02 계약 확정·미구현·미검증
- 결정일: 2026-09-30
- 결정: ADR-035의 `activeJob`·message `jobId`, terminal 단일 transaction, GET 본문과 SSE 분리 방향을 계승한다. assistant 생성 본문의 UTF-8 byte 상한은 작업 시작 시 `maximumGeneratedTextBytes` snapshot 하나로 정하고 생성·checkpoint·최종 message·GET 복원에 같은 값을 적용한다(기본 2 MiB, 설정 최대 8 MiB). DB는 8 MiB 절대 상한을 강제하고 N04에서 기존 assistant message의 2,000,000자 CHECK를 교체한다. GET JSON body는 escaping을 고려해 `6 × 작업 상한 + 1 MiB`까지 허용한다. SSE frame은 JSON 직렬화와 `id/event/data` 줄·구분자를 포함한 UTF-8 byte로 계산하고 `min(1 MiB, floor(min(서버 pending 설정, 256 KiB) / 2))` 이하로 본문을 나눈다. upstream 응답 누적 상한은 64 MiB다.
- 이유: 설정 최대 8 MiB와 2 MiB GET·DB 문자 제약의 불일치, 제어문자 JSON escaping으로 64 KiB 원문이 256 KiB buffer를 넘는 문제를 해소하기 위해서다.
- 대체 관계: ADR-035 전체를 이 결정이 대체한다. 세부 정책은 SERVER_CONFIG_SPEC.md·AI_INTEGRATION_SPEC.md N02, API_SPEC.md·DATABASE_SCHEMA.md·CHAT_STATE_SPEC.md N01이 각각 원장이다.
- 영향·검증: N04~N06에서 설정 64 KiB/2 MiB/8 MiB 경계의 생성·저장·복원, 기존 message CHECK 교체, 제어문자/emoji escaping의 실제 frame byte·min pending buffer·terminal 원자성을 시험한다. N03 시각 검토는 여전히 별개로 남는다.

### ADR-037: 최종 무채색 매트 시안과 N03 종료

- 상태: 2026-09-30 확정·정적 시안 검토 완료·앱 미구현.
- 배경: 글로우·리퀴드·반투명 변형 검토 후 사용자가 정돈된 매트 채팅과 단일 보라 강조색을 승인했고 나머지 시안에도 적용하도록 요청했다. 8종 통합 후 N04 진행을 위한 문서 인계를 요청했다.
- 결정: WEB_UI_SPEC.md 상단의 매트 디자인 공통 기준을 최종 시각 원장으로 삼는다. 불투명 무채색 표면, 타이포그래피와 간격, 얇은 경계·SVG 조작 아이콘으로 계층을 표현하고 주요 동작·포커스에 보라색을 사용한다. 성공·주의·오류의 의미색은 별도 유지한다.
- 대체 관계: ADR-025/034의 제품 방향·화면/상태 구조는 유지하고 색·표면 세부 표현은 현 공통 기준으로 구체화한다. 중간 글로우·리퀴드·반투명 탐색안과 당시 검토 대기 기록은 현재 구현 기준이 아니다.
- 검증·영향: TEST_PLAN.md의 8종 통합 렌더링·320/390px 검토와 사용자 후속 진행 요청을 근거로 N03을 종료한다. N04는 착수 가능·미착수다. N10/N11의 실제 UI 구현·접근성·기능·반응형 시험과 N13 통합 인수는 남는다. 데이터·API·보안 정책을 변경하지 않는다.

## 3. 변경 규칙

기존 결정을 바꾸면 원문을 삭제하지 않고 상태를 `대체`로 바꾼 뒤 새 ADR에서 대체 관계를 밝힌다.

## 4. 검증·인수 조건

- 구현 구조와 Compose routing이 결정 내용과 일치한다.
- 새 중요 결정은 코드 변경과 같은 작업에서 추가한다.
- 실제 secret이나 운영 도메인을 기록하지 않는다.

## 5. 미결정·보류 항목

- production container image 배포 방식은 최초 실제 배포 전에 확정한다.
