# ModelNaru 4차 개선 요구·설계 검토

## 운영 반영 상태 (2026-11-27)

계획된 R4 순차 구현·검증에 이어 사용자가 승인한 운영 배포도 완료했다. 기존 데이터/설정 유지, 사전 백업과 격리 복구, migration28·4서비스health·공개HTTPS·무료채팅기능 검증을 확인했다. TEST_PLAN의 R4 운영 배포 절 및 IMPLEMENTATION_STATUS가 실제 결과 원장이다. 아래 계획/미배포 이력은 해당 시점의 기록이다.

## 1. 목적·적용 범위

- 작성일: 2026-11-26. 기준 소스: `674dfafdadab890dacc2f1a1a1e867a57ffc97bc`, 조사 시작 시 작업 트리 clean.
- 최신 사용자 결정: **계획대로 순차 구현하고 각 단계 검증 종료 후 다음 단계로 진행한다. 기존 데이터·설정 유지.** 이전 계획만 진행 조건을 대체한다. 실행 계약은 IMPLEMENTATION_PLAN의 R4 순차 구현 실행 계약을 따른다. 운영 배포·초기화·실키 유료 호출은 포함하지 않는다.
- 사용자가 선택한 번호는 2026-11-26 우선순위 목록의 **1~4, 6, 9**다. 이전 조사 답변의 표 번호와 혼동하지 않는다.
- 같은 날 CRUD 점검 후 범위를 보강했다. 커스텀 모델은 사용자가 **커스텀 Provider의 모든 모델(조회된 모델 포함)**로 확정했다. 파일 관리 개선은 추후 RAG로 이관하고 답변 분기 관리·사용자 계정 관리는 현행 유지한다. 후속 요청으로 순차 구현에 착수한다.
- 이 문서는 요구 추적, 현행 코드 조사, 설계 제안과 미결정을 관리한다. 실행 순서는 [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)의 R4, 진행 상태는 [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md)의 R4가 원장이다.
- 아래 설계는 명시적으로 확정한 사용자 요구를 제외하면 **제안**이다. 구현 전에 각 항목에 지정된 기준 문서에 API·DB·상태·보안 계약을 확정하고 이 문서에서는 해당 절로 연결한다. 동일 계약을 두 곳에서 유지하지 않는다.

R4-REQ-04 내보내기는 CHAT_STATE_SPEC R4-EXPORT 계약으로 구현했으며 최신 검증/진행은 TEST_PLAN·IMPLEMENTATION_STATUS R4-06을 따른다. 아래 정적 확인은 구현 전 조사 이력이다.

## 2. 요구 추적과 현재 확인 결과

| 요구 ID | 사용자 요청 | 2026-11-26 정적 확인 | 계획 단계 |
| --- | --- | --- | --- |
| R4-REQ-01 | 1. 기존 기능 검증·현재 문서 정리 | 최신 배포 기록과 과거 미배포 문구가 함께 존재. R3 실제 계정·모바일 후속 인수는 기록상 대기 | R4-00, R4-09 |
| R4-REQ-02 | 2. 백업 자동화·복구 검증 | 배포 시 수동 백업 기록은 있으나 `bin/modelnaru`에 backup/restore 명령 없음. 외부 백업은 현행 제외 | R4-01 |
| R4-REQ-03 | 3. 대화 본문 검색 | `ChatsRepository.list`의 검색은 `c.title ILIKE` 기반 제목 검색 | R4-05 |
| R4-REQ-04 | 4. 대화 내보내기 | 관리자 로그 CSV와 메시지 복사는 존재. 사용자 대화 export endpoint는 현재 controller에 없음 | R4-06 |
| R4-REQ-06 | 6. 검색 출처 표시·보존 | 웹 검색 요청 옵션은 있으나 `ChatEvent`에 출처 event가 없고 공통 저장 경로 미구현 | R4-07 |
| R4-REQ-09 | 9. 모델 답변 비교 | 재생성 branch는 존재. 두 모델 비교 작업·선택 UI는 없음. 주체당 활성 job 1개 계약 보존 필요 | R4-08 |
| R4-REQ-P | 관리자 Provider 이름·API 키 수정, 삭제 개선 | 이름 PATCH 존재. 기본 Provider 카드에는 편집/삭제 없음. apiKey PATCH는 `updateCustom`으로 분기하므로 내장 키 교체 경로가 아님. DELETE는 비활성화만 수행 | R4-02 |
| R4-REQ-R | OpenAI 호환·커스텀 등을 포함한 모델 추론량 설정 | `provider-parameter-policy.ts`의 모델명 정규식/profile에 의존. 임의 별칭·라우팅 prefix 모델은 추론 설정을 놓칠 수 있음. 일부 native 필드는 OpenAI wire에서 미지원 처리 | R4-03 |
| R4-REQ-U | 사용자 메시지 복사를 박스 안에서 박스 밖 하단 우측으로 이동 | `chat-workspace.tsx`의 사용자 article 내부에 `MessageCopyButton`이 있음. 첨부 이미지 육안 확인 | R4-04 |
| R4-REQ-M | 커스텀 Provider의 모든 모델 CRUD, 내장 Provider 모델의 정보 수정/삭제는 현행 유지 | 수동 모델 INSERT와 제한된 capability PATCH만 존재. 조회 모델 upsert는 이름/한도를 덮어쓰므로 수정값·삭제 상태 보존 설계 필요 | R4-02M |
| R4-REQ-F | Provider 모델 목록 부분 문자열 필터 | 관리자 목록 전체 렌더링. `gp` 입력 시 model ID/표시 이름에 `gp`가 포함된 모델만 표시하는 필터 추가 | R4-02M |
| R4-REQ-I | 이미지 토큰을 사용자 대화 설정의 공통값으로 이동, 모델 관리에서는 토큰 제거·이미지 체크 직접 설정 | 모델별 `imageTokenEstimate` null이면 UI 체크를 막고 서버 `contextBudget`도 오류. 대화 저장과 실행 예산 경로 변경 필요 | R4-03I |
| R4-REQ-E | 사용자 메시지 수정·삭제를 복사와 함께 박스 아래 아이콘으로 제공 | 메시지 편집/개별 삭제 API 없음. 후속 문맥·요약·첨부·실행 job 보존 계약 필요 | R4-04 |

비선택 항목: 비용 표시·예산 알림(5), 개인 템플릿(7), 폴더·프로젝트(8), RAG(10), 결과물 패널(11). 비교 기능에 필요한 호출 수·토큰 표시는 비용 대시보드 전체 구현으로 확대하지 않는다.

CRUD 점검 후 제외/보류: 전송 후 첨부 수정·삭제·후속 포함 변경·원본 다운로드/미리보기는 추후 RAG 작업에서 함께 검토한다. 답변 분기 이름 변경/개별 삭제·관리 화면, 사용자 자기 비밀번호 변경/접속 기기·세션 관리는 추가하지 않는다. 기존 파일의 백업·메시지 수정/삭제에 필요한 참조 정합성 보호는 이번 범위다. 원래 선택한 두 모델 비교는 유지하며, 분기 관리 기능을 별도로 확장하지 않는다.

UI 원본: [사용자 첨부 이미지](./design/refactor-v4/user-copy-before.png). 현재 상태 증거이며 목표 시안이 아니다. 사용자 요구의 배치 원장은 [WEB_UI_SPEC.md](./WEB_UI_SPEC.md)의 R4-UI-COPY다.

## 3. 확정 계약·구현 결과

### R4-01 백업 자동화·복구

확정 계약은 [DEPLOYMENT_RUNBOOK.md](./DEPLOYMENT_RUNBOOK.md)의 **R4-BACKUP**으로 이관했다. 명령/지원 배포/일관성/잠금/오류/보관/격리 복구를 그곳에서 관리한다. 사용법은 README, 검증 결과와 미검증은 TEST_PLAN, 진행 상태는 IMPLEMENTATION_STATUS를 따른다. 기존 데이터·설정 보존과 비밀값 비출력 요구를 유지한다. 외부 저장, 운영 덮어쓰기 복원과 운영 timer 활성화는 이 단계 범위 밖이다.

### R4-02 Provider 편집·삭제

확정 계약은 [PROVIDER_REGISTRATION_SPEC.md](./PROVIDER_REGISTRATION_SPEC.md)의 **R4-PROVIDER**로 이관했다. 실제 API/DB 형식은 API_SPEC/DATABASE_SCHEMA의 동일 ID, 구현·검증 결과는 IMPLEMENTATION_STATUS/TEST_PLAN R4-02를 따른다. 내장/커스텀 이름·키 수정과 빈 키 유지, credential 폐기/tombstone, 기존 이력 보존·활성 호출 경합 보호, 삭제 영향 확인 요구를 유지한다.

### R4-02M 커스텀 모델 CRUD·Provider 모델 목록 필터

확정 계약은 [PROVIDER_REGISTRATION_SPEC.md](./PROVIDER_REGISTRATION_SPEC.md)의 **R4-MODEL**로 이관했다. API/DB는 동일 ID, 결과는 IMPLEMENTATION_STATUS/TEST_PLAN R4-02M을 따른다. custom의 수동/조회 모델 전체 CRUD, 기존 이력·UUID 보존, 수정값·삭제 ID의 동기화 유지, 내장 정보 변경 거부와 literal 부분 문자열 검색 요구를 유지한다.

### R4-03 모델 추론량

구현·검증 완료. 확정 계약과 공식 근거는 AI_INTEGRATION_SPEC의 R4-REASONING이 원장이다. nullable override/migration0024, 관리자 폼·사용자 설정·템플릿·생성/요약/제목 경로를 구현했다. 시험 결과와 외부 Provider 미검증 범위는 TEST_PLAN R4-03을 따른다. 기존 자동 판별·데이터·키를 유지하며 별칭 모델은 관리자가 protocol에 맞는 지원 범위를 지정한다.

### R4-03I 대화별 공통 이미지 토큰

구현·검증 완료. 확정 계약은 AI_INTEGRATION_SPEC R4-IMAGE, DB는 migration0025, 실제 시험은 TEST_PLAN R4-03I를 따른다. 사용자·게스트 대화의 공통 예약값/템플릿 선택 적용과 turn/job snapshot을 구현하고 모델 토큰 UI는 제거했다. 기존 데이터·모델값/설정/수정 시각은 보존한다. 비교 통합 검증은 TEST_PLAN R4-08에서 확인한다.

### R4-04 사용자 메시지 수정·삭제·복사

구현·검증 완료. 확정 상태/API·보존 계약은 CHAT_STATE_SPEC R4-MESSAGE, UI는 WEB_UI_SPEC 동일 ID가 원장이다. 사용자 질문 아래 수정/삭제/복사 아이콘, 수정 후 새 답변 job과 현재 경로 삭제를 구현했다. 원문 이력·다른 경로·공유 첨부·사용량은 보존한다. 실제 DB/HTTP/브라우저 결과는 TEST_PLAN R4-04를 따른다. 분기 관리 UI와 파일 관리 확장은 추가하지 않았다.

### R4-05 대화 본문 검색

구현·검증 완료. 확정 계약은 CHAT_STATE_SPEC R4-SEARCH, API/UI/보안은 해당 문서 동일 ID가 원장이다. 현재 경로 소유 본문 서버 검색·문맥 snippet·원문 주변 읽기 전용 열기·keyset과 시간/크기 제한을 구현했다. 이력 검색은 이번 범위에서 제외하며 제목 검색은 유지한다. 실제 DB10002메시지 성능과 HTTP/브라우저 결과는 TEST_PLAN R4-05를 따른다.

### R4-06 대화 내보내기

구현·검증 완료. 확정 계약은 CHAT_STATE_SPEC R4-EXPORT, API/보안/UI는 해당 문서 동일 ID, 결과는 TEST_PLAN R4-06을 따른다. 현재 선택 경로 전체를 Markdown/버전명시 JSON으로 내보내며 시스템 프롬프트 opt-in, 첨부 metadata/구조화 출처와 failed/cancelled 상태를 보존한다. 생성 중409·크기/시간 상한·읽기 전용 snapshot·비밀값 제외·한글 파일명/코드 fence·실제 다운로드를 검증했다. import/전체일괄/공개링크는 제외한다.

### R4-07 검색 출처 표시·보존

구현/검증 완료. 확정 정책은 AI_INTEGRATION_SPEC R4-CITATIONS, 결과는 TEST_PLAN R4-07을 따른다. 아래 후보/제안은 초기 설계 이력이다.

기준 문서: AI_INTEGRATION_SPEC, CHAT_STATE_SPEC, DATABASE_SCHEMA, API_SPEC, SECURITY_SPEC, PROVIDER_CONTRACT_TESTS.

- Provider가 **구조화해서 반환한 출처**를 정규화해 메시지/답변 버전과 함께 저장한다. 모델이 본문에 쓴 URL만으로 검증된 검색 출처를 만들어내지 않는다.
- 첫 필드 후보는 source ID, 제목, URL, Provider, 가능한 경우 본문 위치·인용 구간이다. 개수·문자열/byte 상한, 중복 규칙과 stream 중 갱신·종료 시 저장을 확정한다. UTF-8 byte/문자 offset 차이를 검증하지 못한 경우 강제 inline 번호 대신 출처 카드만 표시한다.
- 웹 검색을 지원하는 기존 경로별 fixture로 실제 metadata 위치를 확인한다. 출처를 반환하지 않는 gateway는 `출처 정보 없음`으로 처리한다. OpenAI Responses 신규 adapter와 서버 자체 웹 crawler는 별도 범위다.
- 링크는 안전한 HTTP(S)만 허용하고 HTML·script·임의 scheme을 거부한다. 서버가 링크를 자동 fetch하거나 favicon/미리보기 자원을 요청하지 않는다. 제목·URL은 외부 입력으로 렌더링한다.
- 재접속·분기 전환·과거 메시지·실패/취소·export에서 동일한 출처가 복원되어야 한다. DB commit과 SSE revision의 정합성을 보존한다.
- 인수: native/호환 응답, 출처 없음/중복/손상, 위험 URL, 한글 offset, 재구독, 각 분기 격리, export 회귀.

### R4-08 모델 답변 비교

구현·검증 완료. 확정된 상태/입출력/보존 계약은 CHAT_STATE_SPEC R4-COMPARE, UI는 WEB_UI_SPEC 동일 ID, DB는 migration0028을 따른다. 두 모델 순차 실행·동일 문맥/시각·원자적2quota 예약·미전송 환급·실패 격리·명시 결과 선택을 구현했다. 게스트/권한/첨부·혼합 protocol/재접속/재시작·2테마4폭 검증은 TEST_PLAN R4-08에서 기록한다. 모델 생성2건과 별도 요약 가능성, 대기 포함 경과시간·제공된 토큰을 표시하며 정확한 금액 추정은 제외한다. 운영 배포·실키 호출은 하지 않는다.

## 4. 오류·경계·보존 조건

- 기존 사용자·Provider·대화·분기·첨부·관리자 설정을 보존한다. 과거 초기화·유료 호출 승인은 재사용하지 않는다.
- 이번 계획은 코드·migration·의존성·lockfile·운영 서버·계정·스케줄을 변경하지 않는다. 사용자 이미지의 저장소 내 원본 복사만 허용한다.
- 현행 `DELETE`의 의미 변경, credential 폐기와 capability override, 검색/출처/비교 schema는 메인이 설계한다. 이름만 같은 API를 유지하는 것으로 호환성 검토를 생략하지 않는다.
- 한 항목의 설계가 미정이면 그 항목 구현은 계약 확정 단계에서 멈춘다. 독립적인 다른 문서 조사까지 막지 않는다. 임의 전체 파일 변경·기준 테스트 완화는 금지한다.

## 5. 검증·인수 조건

계획 완료 조건: 최초 9개와 CRUD 후속 4개를 합한 **13개 사용자 요구**의 누락 없음, 제외/보류 3범위(파일·분기 관리·사용자 계정 관리) 명시, 현행/제안/미검증 구분, 원본 이미지 보존, 실행 순서·정확한 문서 편집 범위 등록, 내부 링크와 diff 검증. 제품 단위시험·브라우저 시험은 계획 문서 검증의 근거로 대신 실행하지 않는다.

향후 구현 공통 조건: 관련 단위·실DB/HTTP·브라우저 검증과 typecheck/build, 변경 파일 lint, 데이터 보존·오류·권한 회귀, 관련 기준 문서 갱신. 실행 환경이 없거나 실제 모델 호출을 하지 않았다면 범위를 그대로 남긴다. 최근 운영 상태는 실시간 확인 없이 기록을 그대로 현재 사실로 단정하지 않는다.

## 6. 확정 원장과 보류 범위 (2026-11-27)

R4 전체 구현·순차 검증은 종료했다. 단계별 실제 결과는 IMPLEMENTATION_STATUS/TEST_PLAN, 아래는 정책 원장 참조이며 세부 계약을 중복 정의하지 않는다.

| 항목 | 확정 원장 | 남은 범위 |
| --- | --- | --- |
| 백업·보관·격리 복구 | DEPLOYMENT_RUNBOOK R4-BACKUP, R4 최종 업데이트·복구 인계 | 운영 timer 설치/외부 보관/실데이터 복구는 별도 |
| Provider 삭제·키·이름 | PROVIDER_REGISTRATION_SPEC R4-PROVIDER | 없음 |
| 커스텀 전체 모델 CRUD/동기화 | PROVIDER_REGISTRATION_SPEC R4-MODEL | 없음 |
| 모델 추론량 | AI_INTEGRATION_SPEC R4-REASONING | 실제 engine별 실키 인수는 별도 |
| 대화 이미지 공통값 | AI_INTEGRATION_SPEC R4-IMAGE | 없음 |
| 사용자 메시지 수정/삭제 | CHAT_STATE_SPEC R4-MESSAGE | 분기 관리/첨부 관리 확장은 제외 |
| 본문 검색/내보내기 | CHAT_STATE_SPEC R4-SEARCH/R4-EXPORT | 과거 비활성 이력 검색/import는 제외 |
| 출처 | AI_INTEGRATION_SPEC R4-CITATIONS | 검증되지 않은 inline offset 추정 제외 |
| 비교 | CHAT_STATE_SPEC R4-COMPARE | 실키 Provider 인수/가격 추정은 별도 |

기존 데이터·설정과 이전 migration을 보존했다. 운영 반영은 수행하지 않았으며 실제 배포·예약 활성화는 사용자 후속 요청 범위에서 수행한다. 파일 관리 개선은 추후 RAG로 보류, 사용자 계정 관리·답변 분기 관리 확장은 이번 범위에서 제외한다.
