# 관리자 로그 및 감사 기록 명세

## UI-L2 관리자 순차 로그인 감사 (2026-11-27)

`auth.admin_challenge_started`는 비밀번호 확인과 challenge 생성 완료만 뜻하며 category=security/status=success로 기록한다. 이 이벤트를 로그인 완료/session 발급으로 집계하지 않는다. 실제 두 요소 완료·session 생성 후에만 기존 `auth.login_succeeded`를 기록한다. 비밀번호/코드 실패와 제한은 기존 `auth.login_failed`/`auth.login_rate_limited`를 재사용한다. actorLabel은 기존 길이 제한을 따르고 password/TOTP/challenge token/cookie·원문 IP/UA를 metadata나 오류에 넣지 않는다. 상태·수명·권한 원장은 SECURITY_SPEC UI-L2, API는 API_SPEC UI-L2, 시험 결과는 TEST_PLAN UI-L2다.

## R4-COMPARE — 사용량 기록 (2026-11-27, 구현·검증 완료)

CHAT_STATE_SPEC R4-COMPARE의 두 답변은 각각 기존 usage_events/chat_quota_reservations를 사용한다. 비교 parent를 새로운 과금 요청으로 세지 않는다. 각 job 전송·완료/실패/중지·제공된 토큰을 유지하고 미전송분만 환급한다. 요약/제목의 기존 별도 operation_type은 유지한다. 비교 본문·API key·개별 raw payload를 새 감사 로그에 기록하지 않는다. 신규 관리자 보고서/가격 추정은 범위 밖이다. 검증은 TEST_PLAN R4-08, 미결정 없음.

## R4-MESSAGE 사용량 보존 (2026-11-26, 구현·검증 완료)

메시지 편집은 새 turn job/새 usage event로 계상한다. 기존 원문·assistant usage/토큰·요청 기록을 재작성하지 않으며 현재 경로 삭제는 과거 사용량을 지우지 않는다. pending 자동 제목 task만 취소 상태로 종료한다. 삭제 성공 시 해당 대화의 세션 전송 trace cache는 비워 오래된 표시를 방지한다. 원문/첨부 내용을 새 감사 필드에 저장하지 않는다. 계약 CHAT_STATE_SPEC R4-MESSAGE.

## R4-MODEL 감사 (2026-11-26, 로컬 구현·검증 완료)

custom 정보 수정은 provider.model_updated, 삭제는 provider.model_deleted로 provider_model UUID를 기록한다. 삭제 after에는 modelId만 기록하며 중복 삭제는 추가 감사 없이204다. 기존 manual 생성/동기화/활성·capability 감사는 유지한다. 원문 대화·키·민감 목적지는 추가하지 않는다. 기능 원장은 PROVIDER_REGISTRATION_SPEC R4-MODEL이다.

## R4-PROVIDER 감사 (2026-11-26, 로컬 구현·검증 완료)

수정 audit에는 이름/활성·credentialChanged 여부만 추가하고 key/암호문/nonce/tag/목적지 비밀값은 기록하지 않는다. 삭제 성공은 provider.deleted에 deleted/credentialRemoved boolean과 Provider UUID만 기록한다. DELETE 재시도는 중복 감사 기록을 만들지 않는다. 실패한 transaction은 설정과 audit 모두 rollback한다. 삭제 의미·호출 보호는 PROVIDER_REGISTRATION_SPEC R4-PROVIDER를 따른다.

## R3 템플릿 감사 (2026-11-05, 구현)

관리자 저장/삭제는 같은 transaction의 audit_logs에 template.saved/template.deleted, target_type=chat_template, after_data={id,version}을 기록한다. 프롬프트·파라미터 본문·대화 내용은 추가하지 않는다. 사용자 적용은 기존 대화 설정 경로를 사용하며 별도 원문 로그를 만들지 않는다. DB 시험에서 prompt가 audit payload에 없는지 확인했다(TEST_PLAN R3).

## N13 Provider 응답 메타데이터 진단 (2026-10-01, 구현·로컬 fixture 검증 완료)

공통 streamProviderRequest는 요청마다 종료 시 provider_response_diagnostic 한 건을 기본 API process 로그에 기록한다. 원본 trace opt-in/보존 한도와 독립적이며 DB·관리자 log API의 새로운 레코드는 아니다. 허용 필드는 무작위 진단 id, protocol, HTTP 상태, Content-Type 분류(text/event-stream·application/json·text/html·text/plain·other·missing), 요청/헤더/첫 byte/마지막 byte/종료 ISO 시각과 경과 ms, 수신 byte/chunk/frame/data event 수, outcome, 처리 단계, 고정 내부 원인 코드 및 기존 공개 오류 코드다. frame은 처리한 완성 SSE block(주석 포함), event는 크기 검사 후 처리한 비어 있지 않은 data block([DONE] 포함)이며 실패 JSON도 event 수에 포함한다. chunk/byte는 읽은 전체 수로, terminal 뒤 같은 chunk의 미처리 frame까지 event 수로 계산하지 않는다. 미수신 시각/상태는 null이고 0 byte chunk는 첫 byte 시각을 만들지 않는다.

URL·credential·request/response header 전체·prompt·생성 본문·원본 event·Provider 오류 문구·임의 finish_reason·예외 message/stack은 제외한다. Content-Type은 매개변수를 제거하고 고정 allowlist로 분류해 임의 header 값을 보존하지 않는다. 실패 위치를 JSON parse/이벤트 검증/종료 검사/UTF-8/SSE framing/byte 상한/HTTP/timeout 등으로 구분하며 실패한 event 자체는 저장하지 않는다. 진단 callback 실패는 호출 결과를 바꾸지 않는다. 기존 process log rotation/접근 제한을 따른다. 실제 Gateway 재시험은 별도 승인·격리 DB·1회 전송 제한·원본 trace 비활성 조건이 필요하다. 검증 증거는 TEST_PLAN.md를 따른다.

내부 원인 코드는 로컬 상수만 사용한다: HTTP_STATUS, BODY_MISSING, NETWORK_ERROR, DESTINATION_DENIED, HEADER_TIMEOUT, IDLE_TIMEOUT, TOTAL_TIMEOUT, CALLER_ABORT, CONSUMER_CLOSED, RESPONSE_BYTE_LIMIT, SSE_FRAME_BYTE_LIMIT, UTF8_INVALID, EMPTY_BODY, TRUNCATED_FRAME, JSON_INVALID, EVENT_SCHEMA_INVALID, UPSTREAM_ERROR_EVENT, EVENT_AFTER_TERMINAL, DONE_BEFORE_FINISH, MISSING_TERMINAL, INVALID_TERMINATION, EMPTY_TEXT, OUTPUT_TOKEN_LIMIT, OUTPUT_BYTE_LIMIT, PROVIDER_REFUSAL, STREAM_READ_ERROR, INTERNAL_ERROR. 정상 종료는 null이다. 공개 오류/상태 전이·usage/quota는 변경하지 않는다. process 강제 종료 이전의 미완료 호출은 종료 요약이 남지 않을 수 있으며 이 진단이 SIGKILL 복구 원장을 대신하지 않는다.

## N01 생성·보조 호출 usage 계약 (2026-09-30, 확정·미구현)

`usage_events`는 DB의 chat job/제목 task와 연결된 별도 호출 원장이다(DATABASE_SCHEMA.md N01). `operation_type`은 `chat`, `summary`, `title`이며 실제 Provider 전송 시도마다 event 하나를 둔다. chat은 job당 1회, summary는 job당 최대 4회, title은 대화당 자동 시도 1회다. 재구독·동일 idempotency key 응답·미전송 quota 해제에는 새 usage event가 없다. 전송 여부가 불확실한 호출은 `sent_at`과 안전한 결과 상태를 보존하고 0 token·0 비용으로 단정하지 않는다.

완료·실패·취소 모두 terminal 시각, 모델/Provider snapshot, 알려진 input/output token, 오류 code, 처리 시간을 기록한다. Provider가 usage를 주지 않으면 token은 null·`usage_known=false`; 사용량 0을 제공한 경우만 0·true다. 자동 제목/요약 실패는 본 대화 사용량과 분리하고 본문·prompt·추출문·파일 원본·자격증명·내부 URL은 기본 로그와 CSV에서 제외한다. 삭제된 대화/주체의 집계는 개인정보 보존 정책에 따라 비식별 snapshot만 남긴다. 관리자 Usage 화면은 operation별 성공/실패/취소와 known/unknown을 구분한다. 실제 저장·화면/CSV 구현과 로그 마스킹 시험은 N08/N11/N13이다.

## 1. 목적

고정 관리자가 서비스 운영, 보안 사고, AI 요청 실패와 파일 처리 문제를 관리자 웹 화면에서 조회할 수 있게 한다. 로그는 문제를 진단할 수 있을 만큼 상세해야 하지만 API 키, 비밀번호, 대화 본문과 첨부파일 내용은 기본적으로 기록하지 않는다.

## 2. 로그 분류

### 2.1 감사 로그

관리자 또는 시스템이 설정을 변경한 기록이다.

- 사용자 생성·수정·비활성화·삭제
- 사용자 비밀번호 변경
- 제공자 연결 생성·수정·삭제·활성화
- API 키 등록·교체·삭제
- 모델 동기화와 모델 활성화 변경
- 사용자별 모델 권한 변경
- 게스트 체험 활성화·코드 교체·모델 권한·호출 제한 변경
- 게스트 session 개별·전체 강제 종료
- 파일 보관 기간 등 시스템 설정 변경
- provider template import·업데이트 승인
- 로그 보관 정책 변경
- 관리자 대화 본문 열람 기능 사용

변경 작업에는 변경 전·후 값을 저장하되 비밀번호, API 키, private key와 토큰은 `***`로 대체한다.

### 2.2 인증 및 보안 로그

- 로그인 성공·실패
- 로그아웃
- 세션 만료와 강제 종료
- 4번째 로그인에 따른 가장 오래된 세션 종료
- 비활성 계정 로그인 시도
- 권한 없는 대화·파일·모델 접근 시도
- CSRF 검증 실패
- 로그인 속도 제한 발생
- 게스트 코드 실패·session 생성 제한·용량 초과
- 사용자·게스트 일일 호출 제한 거부
- 차단된 파일 업로드
- SSRF 방어로 차단된 provider URL
- 의심스러운 관리자 API 호출

로그인 실패 로그에는 입력한 비밀번호를 절대 저장하지 않는다. 존재하지 않는 사용자와 잘못된 비밀번호를 사용자 화면에서는 같은 오류로 처리한다.

### 2.3 AI 요청 로그

각 AI 요청에 다음 정보를 저장한다.

- 요청 ID와 추적 ID
- 사용자 ID와 대화방 ID
- 메시지 ID와 활성 분기 ID
- 제공자 연결 ID와 템플릿 ID
- 모델 ID와 요청 형식
- 사용한 자격증명 내부 ID 또는 키 그룹 ID
- 스트리밍 여부
- 입력·출력·추론·캐시 토큰
- 예상 비용과 실제 비용(제공되는 경우)
- 요청 시작·첫 토큰·완료 시각
- 첫 토큰 지연과 전체 처리 시간
- HTTP 상태와 표준화된 오류 코드
- 중단 사유
- 재시도 횟수와 fallback 모델
- 파일 첨부 개수와 형식, 총 크기
- 컨텍스트 요약 사용 여부와 요약 모델
- 사용자 취소 여부

기본 요청 로그에는 system prompt, 사용자 메시지, AI 답변, 추출 문서 내용과 이미지 데이터를 저장하지 않는다.

### 2.4 파일 처리 로그

- 업로드 시작·완료·실패
- 파일 내부 ID, 사용자 ID와 메시지 ID
- 원본 파일명은 선택적으로 마스킹한 값만 표시
- 확장자, MIME, 크기와 PDF 페이지 수
- 인코딩 감지 결과
- 텍스트 추출 성공·실패
- 이미지 검증과 EXIF 제거 결과
- 파일 만료·삭제
- 사용자·대화 삭제에 따른 연쇄 삭제
- 악성 또는 바이너리 파일 차단 사유

파일 본문과 원본 파일 경로는 로그에 저장하지 않는다. 저장소 객체 키가 필요하면 관리자에게도 전체 값 대신 축약값을 표시한다.

### 2.5 시스템 및 작업 로그

- 애플리케이션 시작·종료와 버전
- 데이터베이스 연결 오류
- migration 실행 결과
- provider model sync 결과
- 파일 정리 작업 결과
- 백업·복구 작업 결과
- 디스크 부족 경고
- 외부 API 연결 시간초과
- 백그라운드 요약 작업 실패
- 로그 정리 작업 결과

## 3. 로그 수준

- `DEBUG`: 개발 환경 전용 상세 진단
- `INFO`: 정상 작업 완료
- `WARN`: 복구 가능한 오류, 재시도, 제한 초과 접근
- `ERROR`: 요청 실패 또는 운영자 확인 필요
- `SECURITY`: 인증·권한·SSRF 등 보안 이벤트

운영 환경 기본값은 `INFO` 이상이며 `DEBUG`는 전체 서비스에 장시간 활성화할 수 없게 한다. 관리자가 제한된 시간 동안 특정 제공자 또는 요청 ID에 대해서만 상세 진단을 활성화할 수 있게 확장한다.

## 4. 관리자 로그 화면

관리자 첫 화면의 `Usage`는 전체 로그 검색보다 먼저 구현하는 요약 화면이다. 대화 본문과 요청 파라미터를 제외한 별도 `usage_events` 원장에서 상대 기간별 요청 수, 대화·자동 요약 유형, 상태, 입력·출력 token, 처리 시간과 사용자·모델 snapshot을 집계한다. 사용자·대화 삭제 후에도 통계 원장은 유지하며 상세 통합 로그의 조회·내보내기 기능과는 구분한다.

관리자 메뉴에 “로그”를 두고 다음 탭을 제공한다.

- AI 요청
- 로그인·보안
- 관리자 감사
- 파일 처리
- 시스템·작업

### 4.1 목록 화면

목록에는 다음 열을 기본 표시한다.

- 발생 시각
- 수준
- 로그 종류
- 사용자 또는 관리자
- 제공자·모델
- 작업 또는 오류 요약
- HTTP 상태
- 처리 시간
- 요청 ID

목록은 최신순이며 1부터 시작하는 page와 page size 10~100을 사용한다.

### 4.2 검색과 필터

- 시작·종료 일시
- 로그 종류와 수준
- 사용자명 또는 사용자 ID
- 제공자와 모델
- HTTP 상태
- 성공·실패·취소
- 오류 코드
- 요청 ID·추적 ID
- 파일 형식
- 관리자 작업 종류

검색 문자열은 원문 메시지나 첨부파일 내용을 검색하지 않는다.

### 4.3 상세 화면

상세 화면은 다음 정보를 구역별로 표시한다.

- 요청·이벤트 기본 정보
- 사용자와 대화 식별자
- 제공자·모델·요청 형식
- 파라미터 값
- 토큰·비용·처리 시간
- 재시도와 fallback 이력
- 마스킹된 요청·응답 헤더
- 표준화된 오류와 upstream 오류 요약
- 관련 감사·보안 이벤트 링크

Authorization, Cookie, API key, private key, session token, OAuth token과 proxy auth는 필드 전체를 숨긴다.

## 5. 원본 요청·응답 진단

원본 body 저장은 기본 비활성화한다. 제공자 호환성 문제를 진단하기 위해 필요한 경우 다음 조건에서만 제한적으로 활성화한다.

- 고정 관리자만 활성화 가능
- 특정 제공자 또는 요청 ID 범위 지정
- 최대 30분 후 자동 비활성화
- 활성화 사유 입력
- 감사 로그 기록
- API 키와 인증 헤더 강제 제거
- 대화 본문·파일 내용은 기본 마스킹
- 저장된 진단 로그는 최대 24시간 후 자동 삭제

대화 본문을 포함한 진단은 관리자 본문 열람 기능과 동일한 권한·사유·감사 정책을 적용하며 2차 기능으로 둔다.

## 6. 데이터 구조

### `audit_logs`

- `id`, `occurred_at`
- `actor_type`, `actor_id`
- `action`, `target_type`, `target_id`
- `before_data`, `after_data`
- `reason`, `ip_hash`, `user_agent_summary`
- `request_id`

현재 `audit_logs` table에는 사용자 생성·수정·비활성화·비밀번호 변경·삭제, Provider 연결·모델 변경, `user.model_access_updated`, `guest.settings_updated`, `summarization.settings_updated`, `file.retention_updated`, 로그 조회·내보내기와 보관 설정 변경을 기록한다. `usage_events`에는 AI 요청의 주체·모델 snapshot, 상태, token과 처리 시간만 저장한다. `operational_logs`에는 인증·보안, 파일 처리와 시스템 작업 이벤트를 저장한다. 관리자 통합 화면은 세 원장을 `AI · 보안 · 감사 · 파일 · 시스템` 범주로 합쳐 조회한다.

자동 파일 cleanup 결과는 `attachment_settings`의 최근 실행 요약과 `operational_logs`에 남기며 수동 실행은 감사 로그에도 기록한다. 요약 설정 감사 snapshot에는 선택한 model ID, prompt version과 비밀값이 아닌 생성 파라미터만 기록하며 prompt 본문은 남기지 않는다. password·password hash·게스트 코드·API key·ciphertext는 before/after snapshot에 포함하지 않는다.

### `operational_logs`

- `id`, `occurred_at`, `category`, `level`, `action`, `status`
- `actor_type`, `actor_id`, `actor_label`
- `target_type`, `target_id`
- `provider_template_id_snapshot`, `model_id_snapshot`
- `error_code`, `duration_ms`, `metadata`

### `usage_events`

- `id`, `request_id`, `trace_id`
- `user_id`, `conversation_id`, `message_id`, `branch_id`
- `provider_connection_id`, `provider_template_id`, `model_id`
- `credential_id`, `key_group_id`
- `request_format`, `streaming`
- `input_tokens`, `output_tokens`, `reasoning_tokens`, `cached_tokens`
- `estimated_cost`, `actual_cost`, `currency`
- `started_at`, `first_token_at`, `completed_at`, `duration_ms`
- `http_status`, `result_status`, `stop_reason`, `error_code`
- `retry_count`, `fallback_history`
- `attachment_count`, `attachment_bytes`
- `summary_used`, `summary_model_id`
- `safe_metadata`

### `file_processing_logs`

- `id`, `occurred_at`
- `user_id`, `attachment_id`, `message_id`
- `operation`, `result`, `reason_code`
- `mime_type`, `extension`, `size_bytes`, `page_count`
- `encoding`, `duration_ms`
- `request_id`, `safe_metadata`

시스템 프로세스의 상세 stack은 stdout에 남기고 관리자 화면에 필요한 안전한 요약만 `operational_logs`에 저장한다.

## 7. 보관 기간 기본값

| 로그                | 기본 보관 | 관리자 변경 범위 |
| ------------------- | --------: | ---------------: |
| AI 요청 로그        |      90일 |          7~365일 |
| 인증·보안 로그      |     180일 |         30~730일 |
| 관리자 감사 로그    |     365일 |       90~1,825일 |
| 파일 처리 로그      |      90일 |          7~365일 |
| 시스템 이벤트 로그  |      30일 |          7~180일 |
| 제한 진단 원본 로그 |    24시간 |         최대 7일 |

로그 삭제 작업은 하루 1회 실행하고 삭제 건수와 실패 여부를 시스템 이벤트로 남긴다.

사용자 삭제 시 AI 요청·파일 처리 로그의 사용자 식별자는 익명화한다. 대화 ID, 메시지 ID와 파일 ID는 제거한다. 관리자 감사 로그는 무결성을 위해 보존하되 삭제된 사용자 표시명 대신 비가역 식별자를 사용한다.

게스트 log에는 무작위 guest ID의 축약값만 사용한다. 게스트 코드 원문·hash와 원본 IP는 저장·표시하지 않으며 session 만료 데이터 삭제 후 운영 집계에 필요한 비식별 수치만 보존한다.

## 8. IP와 개인정보

- 원본 IP는 기본 저장하지 않고 서버 비밀 salt를 사용한 hash와 필요한 경우 축약된 네트워크 대역만 저장한다.
- User-Agent는 전체 문자열 대신 브라우저·OS 요약을 저장한다.
- 대화 제목, 메시지 본문, 파일명은 기본 로그에서 제외한다.
- 이메일 등 사용자 개인정보가 오류 메시지에 포함될 경우 저장 전에 마스킹한다.
- 로그 다운로드에도 동일한 마스킹 정책을 적용한다.

## 9. 내보내기

- 현재 필터 결과를 CSV로 내보낼 수 있다.
- 한 번에 최대 10,000건을 동기식으로 내보낸다.
- 내보내기 작업을 감사 로그에 남긴다.
- 민감정보가 제거된 컬럼만 포함한다.

## 10. 알림과 대시보드

관리자 대시보드에 다음 정보를 표시한다.

- 최근 24시간 요청 수와 성공률
- 제공자·모델별 오류율
- 평균·95백분위 첫 토큰 시간과 전체 처리 시간
- 401·403·429·5xx 발생 수
- 로그인 실패와 보안 이벤트 수
- 파일 처리 실패 수
- 토큰 사용량과 추정 비용

다음 조건에는 경고 표시를 제공한다.

- 동일 제공자에서 연속 인증 실패
- 짧은 시간 내 429 또는 5xx 급증
- 로그인 실패 급증
- 디스크 사용량 또는 로그 저장소 임계치 초과
- 파일 정리·백업 작업 반복 실패

외부 이메일·Slack 알림은 2차 범위로 둔다.

## 11. 서버 API

- `GET /api/admin/logs`: 기간·범주·수준·상태·검색·page 조회
- `GET /api/admin/logs/export`: 현재 필터 결과 CSV
- `GET /api/admin/logs/settings`: 보관 기간과 최근 정리 결과
- `PUT /api/admin/logs/settings`: 범주별 보관 기간 변경
- `POST /api/admin/logs/cleanup`: 보관 기간이 지난 로그 즉시 정리
- `GET /api/admin/logs/:id`: 통합 로그 상세 조회

로그 조회·내보내기·설정 변경은 고정 관리자만 가능하다. 모든 조회와 내보내기도 감사 로그에 남긴다.

## 12. 인수 조건

- 관리자가 웹 화면에서 AI 요청, 보안, 감사, 파일과 시스템 로그를 조회할 수 있다.
- 사용자·제공자·모델·상태·기간·요청 ID로 필터링할 수 있다.
- AI 요청 실패의 HTTP 상태, 오류 코드와 재시도 이력을 확인할 수 있다.
- API 키, 비밀번호, 토큰과 private key가 목록·상세·내보내기에 나타나지 않는다.
- 대화와 첨부파일 본문은 기본 로그에 저장되지 않는다.
- 설정된 기간이 지난 로그가 자동 삭제된다.
- 사용자 삭제 후 운영 로그의 사용자·대화·파일 식별자가 익명화된다.
- 관리자 로그 조회와 내보내기가 감사 기록에 남는다.
- 게스트 참가·만료·호출 제한·임시 데이터 정리 이벤트가 본문과 코드 없이 기록된다.
- 로그 저장 실패가 AI 응답 자체를 불필요하게 실패시키지 않으며 시스템 경고가 남는다.
