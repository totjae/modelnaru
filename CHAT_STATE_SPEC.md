# ModelNaru 채팅 상태 명세

## UI-R 추론 조절 (2026-11-27, 구현·검증 완료)

기본/커스텀 입력·보존·오류/검증 계약은 AI_INTEGRATION_SPEC.md의 UI-R 사용자 추론 조절 계약을 따른다. 기존 모델 설정·권한/데이터는 유지하고 명시 커스텀 job에만 별도 추론값을 적용한다.

## R4-COMPARE — 두 모델 순차 비교 (2026-11-27, 구현·검증 완료)

목적/범위: 소유 사용자/게스트가 새 질문과 첨부를 서로 다른 허용 모델2개로 비교한다. 하나의 공유 질문과 서로 다른 assistant/branch/job을 만들고 서버가 A→B 순서로 실행한다. UI 두 번 전송으로 orchestration하지 않는다. 기존 단일 생성/재생성·Provider/모델/설정·첨부·사용량 이력을 보존한다. 분기 이름/삭제 관리와 여러 질문 동시 비교는 제외한다.

접수/동시성: 기존 principal advisory lock 아래 대화 revision·두 모델 권한/활성/정책 xmin·이미지/검색 capability·출력/추론/한도 검증 후 같은 transaction에서 질문/두 답변/비교·두 quota 예약을 만든다. 하나라도 실패하면 전체 rollback한다. A=pending, B=queued이며 실제 pending/streaming unique index와 전역 실행 슬롯1개는 유지한다. queued도 일반 생성·설정/템플릿·삭제·Provider 변경·파일 만료/회수의 busy 판정에 포함한다. B의 대기 기간도 공통30분 실행 수명에 포함한다. 입력 모델2개는 중복 금지, unsupported 설정/첨부를 자동 제거하지 않는다. 비교 시작 입력의 두 파라미터 객체를 각각 정규화한다.

동일 문맥: 접수 transaction의 ChatTurnRecord(질문 포함 이전 경로·system prompt·이미지/텍스트첨부·이미지 예약값·설정)를 두 실행에 공유한다. 두 모델 중 작은 유효 입력 예산을 공통 한도로 사용하고 필요한 요약은 A 실행 전에 한번만 수행한 결과를 B에도 전달한다. A 답변은 B의 입력에 넣지 않는다. runtime timestamp도 A.startedAt으로 고정한다. 모델별 출력/추론 설정 차이와 공통 입력한도를 결과에 표시한다. 요청2건과 별도 요약 호출 가능성을 안내하고, 각 답변은 message 생성~job 종료(보존기간 후에는 message 완료) 경과시간(대기 포함, 진행 중·종료시각 기록 없음은 null)과 제공된 토큰만 표시한다. 첨부 파일은 B job에 in_use를 걸어 대기 중에도 보호한다. 이미지 bytes/텍스트원문 복제 저장 없음.

상태/중지/회복: 비교 parent는 cancel_requested와 chosen_message_id, shared user/두 assistant ID·공통 input limit을 저장한다. jobs는 comparison_id/index를 갖는다. A 성공 후 parent 잠금으로 cancel 여부·A 완료를 검사하고 B queued→pending, 그 직후 기존 실행기로 시작한다. 두 작업 사이 신규 일반 접수는 queued 때문에 거부된다. A 실패/취소/중지/세션 만료/종료면 B는 호출하지 않고 cancelled(CHAT_COMPARISON_NOT_RUN 또는 CHAT_CANCELLED)로 종료해 미전송 quota를 반환한다. B 실패해도 A 성공 결과를 유지한다. 시작 세션/권한은 기존 보안 timer와 B 직전 재검사다. 재시작은 미완료 queued/pending/streaming을 failed(CHAT_SERVER_RESTARTED)로 정리하며 유료 자동 재호출하지 않는다. child cancel도 비교 전체 cancel로 해석한다. 완료된 child는 취소로 덮어쓰지 않는다. 이미 전송된 quota/usage는 보존, 미전송분만 기존 reservation 규칙으로 반환한다. 자동 요약 호출의 기존 과금 정책은 유지한다.

DB/API: additive migration0028에서 chat_comparisons와 jobs의 comparison_id/index, queued status/terminal CHECK를 추가한다. 기존 status/row/설정/migration은 재작성하지 않는다. parent는 메시지 FK로 대화 수명 동안 유지하고 job7일 보존이 지나도 message 상태/본문/출처/사용량으로 비교 결과를 읽는다. POST conversations/:id/comparisons body {content,attachmentIds,settingsRevision,models:[{providerModelId,parameters},{providerModelId,parameters}]} + Idempotency-Key,202/동일키200. GET conversations/:id/comparisons/latest는 현재 경로에 있는 최신 공유 질문의 비교 또는 null. GET .../comparisons/:comparisonId는 같은 소유권/현재 경로. POST .../:comparisonId/cancel, POST .../:comparisonId/choose body {messageId,settingsRevision}. 인증401/타인·현재경로밖404·invalid400/CSRF403·기존busy/revision/quota오류 유지. 선택 필요409 CHAT_COMPARISON_SELECTION_REQUIRED. no-store, secret/raw request 제외. 단일 job 공개 응답에는 comparisonId/index를 추가한다.

결과 선택: 두 child가 종료한 뒤 completed 답변만 '이 답변으로 계속'으로 선택한다. 소유 대화 잠금·revision·현재 마지막 질문을 다시 확인하고 active_branch와chosen_message_id/revision만 변경한다. 대화 모델/파라미터 설정은 유지한다. 선택 전 완료 답변이 있는 비교는 후속 일반 생성/비교를409로 막는다. 레거시 message 생성/재생성도 공통 repository에서 비교 진행·선택 대기를 거부하며, 결과 선택은 이후 생성 중에도 거부한다. 한번 선택한 뒤의 기존 재생성/답변 전환은 현행 규칙을 유지한다. 성공 답변이 하나도 없으면 실패 경로를 유지하고 선택 없이 새 질문을 허용한다. 원래 두 답변과 사용량은 삭제하지 않는다. 수정·삭제는 결과 선택 전에도 허용한다. 사용자 메시지 수정/삭제로 비교 질문이 현재 경로에서 제외되면 해당 비교가 이후 접수를 막지 않는다.

UI: 전송할 질문/첨부 옆 비교 버튼→두 모델/개별 파라미터 확인·두 호출 비용 안내→시작. 데스크톱 두 열, 모바일 탭으로 모델명/대기·생성·완료·실패/본문·출처·호출/토큰/공통한도를 표시한다. 별도 비교 GET polling(진행 중1초, 종료하면중지)으로 탭닫기/재접속과 대기 전환을 복원하고 기존 job SSE는 단일 작업에 유지한다. close/poll abort는 서버 작업을 취소하지 않는다. 현재 최신 질문 비교는 두 결과를 보여주며 이후 질문에서는 선택한 답변을 기존 대화처럼 표시한다. 명시 중지/선택, 빈/오류/401·loading·2테마4폭·키보드 지원. 실패 자동 재시도 없음; 다시 비교는 새 명시 요청이다.

검증/중단: 남은 quota1에서 전체 rollback,2에서 두 예약·미전송환급, 동시/동일키·다른대화끼어들기·A/B 실패·cancel/세션/재시작·동일 wire messages/timestamp·첨부와revision 보존·현재경로/choice/설정·job삭제후이력·출처/export·browser refresh/mobile를 실제 격리DB/HTTP/mock Provider로 검사한다. 단계 필수 검증과 임시자원 정리 전 R4-09 착수 금지. 설계와 구현이 달라지면 이 절 먼저 수정한다. 실키/운영배포 제외, 미결정 없음.


## R4-CITATIONS 상태 (2026-11-27, 구현·검증 완료)

출처 정규화/저장 상한은 AI_INTEGRATION_SPEC R4-CITATIONS 원장이다. job state SSE의 citations는 append와 같은 직렬 queue의 DB commit 후 revision+1로 전달한다. message/job JSONB를 함께 보존하며 재접속 GET·종료/취소/실패·restart·각 branch는 해당 답변 출처를 유지한다. 내보내기 JSON의 메시지에 citations envelope를 추가하고 Markdown은 출처 목록을 덧붙인다. 내보내기 사전8MiB 제한은 본문과 출처 JSON의 합이다. 본문 검색 원문 preview도 해당 메시지 출처를 보여준다.


## R4-EXPORT — 현재 경로 Markdown/JSON (2026-11-27, 구현·검증 완료)

목적/범위: 사용자/게스트가 소유한 현재 선택 경로의 user/assistant 전체 메시지를 서버에서 읽어 내려받는다. UI 최근50개 제한과 무관하며 archived/다른 경로·내부 요약은 제외한다. 생성 중 job 또는 legacy pending/streaming 메시지가 있으면409 CHAT_CONVERSATION_BUSY. 조회는 repeatable-read의 동일 snapshot이며 시작 직후 별도 생성이 시작해도 내보내기 snapshot은 유지한다.

API: GET /api/conversations/:id/export?format=markdown|json&includeSystemPrompt=true|false. format 기본markdown, prompt 기본false. no-store/nosniff, attachment Content-Disposition의 안전한ASCII fallback+UTF-8 filename*, JSON application/json 또는 text/markdown UTF-8. 타인/관리자404·비인증401·invalid400, 크기413 CHAT_EXPORT_TOO_LARGE, SQL3초 초과503 CHAT_EXPORT_BUSY. 최대10000메시지/10000첨부 참조·원문·출처 metadata 합8MiB·최종 파일16MiB. 제한은 초과를 명시 거부하며 부분 파일을 성공으로 내보내지 않는다. HTTP 취소 후 단계 사이 abort를 검사하고 각 DB statement는3초로 제한한다.

JSON v1: format='modelnaru.conversation', version=1, exportedAt, conversation {title,createdAt,updatedAt,systemPrompt?(명시 선택)}, messages [{role,status,content,createdAt,completedAt,model:{provider,id}|null,usage:{inputTokens,outputTokens},attachments:[{name,mediaType,fileKind,byteSize,status,expiresAt}]}]. 원본 UUID·소유자/내부 경로·키/쿠키/trace·requestParameters·첨부 binary/추출문을 제외한다. 추후 import 가능성을 보장하지 않는다. R4-07에서 구조화 출처 필드를 추가한다.

Markdown은 제목/시각·역할/상태/모델·사용량·첨부 metadata와 본문을 기록한다. 각 본문을 Markdown blockquote 컨테이너로 분리하여 코드 fence/미완성 fence가 다음 메시지 형식을 삼키지 않도록 하며 원문 줄 순서를 보존한다. 시스템 프롬프트도 opt-in일 때만 별도 구간에 포함한다. 파일명은 modelnaru-UTC날짜-정규화제목(최대80 codepoint) 확장자로 경로/제어문자·Windows 예약기호를 제거한다.

보존/검증: 읽기만 수행하며 대화·설정·첨부·사용량을 변경하지 않는다. snapshot의 허용 필드만 직렬화, raw message/attachment row를 그대로 반환하지 않는다. 소유권/guest·수정/삭제/중첩 경로·100개 이상/failed/cancelled·만료첨부·한글/코드 fence·secret/internal 제외·상한/생성 중409·JSON파싱/Markdown파일·브라우저 실제 다운로드를 검증한다. 미결정 없음. bulk/export-all·binary zip·import·공개 링크는 제외한다.

## R4-SEARCH — 현재 경로 본문 검색 (2026-11-26, 구현·검증 완료)

목적/범위: 기존 제목 검색은 유지하고 별도 본문 검색 창을 제공한다. 사용자/게스트 본인이 소유한 모든 대화의 현재 선택 경로에서 user/assistant의 completed/failed/cancelled 본문을 서버 검색한다. summary·생성 중 답변·다른 주체·비활성/archived 원문은 제외한다. 이력 검색 필터는 첫 범위에 추가하지 않는다. 수정/삭제는 현재 branch 경계에 따라 즉시 반영한다.

API: GET /api/chat-search?query=...&limit=20&cursor=... (limit1~50). query trim·NFC·1~200자, 대소문자 무시 부분 문자열, %, _, 역슬래시는 일반 문자다. 결과는 conversationId/title/messageId/branchId/role/status/modelIdSnapshot/createdAt/snippet(최대240자), nextCursor. 순서는 message created_at DESC,id DESC; microsecond 시각을 보존하고 cursor는 버전/owner+query fingerprint와 형식을 검사한다. 변경 없는 결과에서 누락/중복 없이 이어가며 동시 새 생성/분기 변경의 전 시점 snapshot을 유지하지는 않는다. 검색어를 감사/운영 로그에 추가하지 않는다.

GET /api/chat-search/conversations/:id/messages/:messageId/context는 같은 소유 현재 경로만 다시 검사하고 target과 가까운20개(최대21개)를 sequence 순서로 반환한다. target은 원문 전체, 주변은2000자와 truncated 표식. 전체 직렬화16MiB 초과413 CHAT_SEARCH_CONTEXT_TOO_LARGE, SQL 시간3초 초과503 CHAT_SEARCH_BUSY. 타인/이전 경로로 바뀐 target404. 이미지 원문·credential·trace·내부 파일 경로 없음, no-store/인증 필수. 상태를 변경하지 않는다.

UI는 결과 선택 시 원문 위치와 주변 메시지를 읽기 전용으로 열고 대상에 표시/초점을 둔다. 현재 대화 열기는 명시 버튼으로 제공한다. 검색 미리보기가 활성 branch나 대화 설정을 바꾸지 않는다. 검색/추가 페이지/원문 요청 중 오래된 응답을 취소하며 빈 결과·로딩·오류·닫기·키보드를 지원한다. 원문 화면에는 수정/삭제/전송 동작을 넣지 않는다.

구현/검증: 기존 PostgreSQL 인덱스와 parameterized strpos(lower(...))를 우선 사용하며 새 검색 서버/extension/migration은 추가하지 않는다. 현재 경로 recursive 경계는 R4-MESSAGE 누적 최소값을 따른다. 실제 DB10,000개 이상 메시지에서 응답시간을 측정하고3초 내 결과를 확인한다. 본인/타인/guest·한글/특수문자·50개 밖 메시지·중첩/삭제·keyset·오래된 결과404·긴 본문·2테마모바일·실제 HTTP 인증을 검사한다. 미결정 없음; history/import/RAG 확장은 제외한다.

## R4-MESSAGE — 사용자 메시지 수정·현재 경로 삭제 (2026-11-26, 구현·검증 완료)

목적/범위: 사용자·게스트 소유 대화의 현재 선택 경로에 보이는 완료 사용자 메시지를 수정/삭제한다. 수정은 원본을 보존하는 새 branch/새 메시지 UUID와 새 답변 job을 만든다. 버튼은 비용 발생을 알리는 **수정하여 전송**이며 취소는 무변경이다. 기존 질문/연결 답변·후속 메시지는 새 경로에 포함하지 않는다. 삭제는 대상 질문 직전까지의 빈 새 branch로 전환해 해당 질문과 후속 메시지를 현재 경로에서 제거한다. 원본 이력·다른 경로·사용량·첨부 원본은 물리 삭제하지 않는다. 전체 원본 제거는 기존 대화 삭제 기능이다. 새로운 분기 관리 UI는 추가하지 않는다.

상태/보존: 기존 active branch만 is_archived=true로 만들어 다시 선택되지 않게 하고 다른 branch는 유지한다. parent 참조는 보존한다. recursive active path는 각 조상의 before_sequence에 누적 최소 경계를 적용해 중첩 branch에서 과거 질문을 수정/삭제해도 이후 문맥이 다시 포함되지 않는다. 새 empty branch도 현재 active이면 selectable이다. 기존 메시지를 재작성하지 않으므로 요약 재사용은 원래 message UUID 경계 검증으로 유효한 이전 prefix에만 한정된다. 진행 중 자동 제목 task/usage는 취소하되 기존 제목/설정은 보존한다.

첨부: 새 message_attachment_links와 references view를 사용해 원래 attachment/storage_key/수명·토큰/추출 결과를 공유한다. 원본 row·파일을 복제/이동/삭제하지 않는다. ready·미만료 첨부만 새 요청에 전송하고 만료 메타데이터는 이력 표시로 보존한다. 새 질문이 빈 문자열이면 유효 첨부가 하나 이상 있어야 한다. 첨부 추가/삭제 편집은 이번 범위 밖이다.

API: POST conversations/:id/messages/:messageId/edit-jobs는 기존 turn body(content/parameters/providerModelId/settingsRevision), Idempotency-Key를 사용하며 attachmentIds는 생략/빈 배열만 허용한다. 202/재시도200, 원문과 같은 trim본문·비사용자/비현재경로·무효 빈값은409 CHAT_MESSAGE_EDIT_INVALID, 형식/길이200000 초과400. 소유권404·CSRF403·quota/모델/가용성·활성 작업 거부는 기존 계약이다. branch/참조·메시지·job·quota는 동일 transaction으로 실패 시 전체 rollback. editUserMessageId는 fingerprint에 포함한다. 재시작/취소/부분 실패는 기존 turn job 정책이다.

DELETE conversations/:id/messages/:messageId body {settingsRevision}는 동일 소유권/CSRF·낙관 revision으로204. 대상 부재/현재경로 밖/비사용자404, active job 또는 legacy pending/streaming message409, stale revision409. 반복/동시 요청은 두 번째409/404로 추가 branch를 만들지 않는다. API mutation 이후 현재 경로 GET/문맥에서 제거됨을 보장하며 R4-05/06은 현재 경로만 검색/export한다. old archive branch를 API 활성화할 수 없다.

UI: 사용자 본문 bubble과 하단 우측 44px 수정·삭제·복사 아이콘을 별도 행으로 구성한다. AI 복사/탐색/재생성 배치는 유지한다. 편집 초안·실패 유지, 취소 무변경, 삭제 영향 확인·취소, busy/unknown 접수 중 중복 제어·키보드/모바일을 검증한다. 미결정 없음. 검증은 실제 DB 중첩경로/공유첨부/보존/경합/권한 및 실제 HTTP/mock wire·2테마4폭 브라우저이며 외부 Provider/운영 배포는 제외한다.

## R4-IMAGE 상태 (2026-11-26, 구현·검증 완료)

대화별 공통 이미지 예약값 계약은 AI_INTEGRATION_SPEC R4-IMAGE다. beginTurn/beginRegeneration은 대화 잠금으로 읽은 값을 turn에 고정하고 신규 job snapshot에 보존한다. 대화 설정 변경은 revision/활성 작업 검사를 재사용한다. 이미지 수는 실제 전송 대상으로 수집한 과거 재포함/현재 첨부 배열의 길이이며 모델 token값이 null이어도 capability 허용이면 계산 가능하다. 요약/제목의 이미지 없는 요청은 추가 예약0이다.

## R4-REASONING job 상태 (2026-11-26, 구현·검증 완료)

모델 설정 정책은 AI_INTEGRATION_SPEC R4-REASONING을 따른다. job 접수 전 runtime의 모델 xmin과 부모 Provider 잠금 이후 모델 xmin이 다르면409 CHAT_MODEL_CONFLICT로 접수·quota 차감 없이 거부한다. 접수 후 실행은 해당 runtime/정규화 파라미터를 유지하고 model_reasoning_snapshot에 capability를 보존한다. 기존 job의 null snapshot과 재시작 시 미완료 job 정리 정책은 유지한다. 관리자 정책 변경이 기존 대화 generationParameters를 자동 재작성하지 않는다.

## R3 답변 표시 상태 (2026-11-05, 구현)

서버 메시지/branch 이력과 활성 branch 정책은 유지한다. Web은 같은 parentMessageId의 assistant 응답을 한 위치에 표시하며 pending/streaming/terminal callback도 동일 위치를 갱신한다. 실패·취소 branch는 표시용으로 탐색할 수 있으나 서버의 활성 branch로 선택하지 않는다. 다음 질문은 활성 완료 branch 기준임을 화면에 안내한다. 대화/선택 답변 ID를 URL의 conversation/response에 보존하고 새로고침 시 소유 대화의 실제 후보로만 복원한다. 새 질문 전송은 표시 선택을 해제한다. 다른 질문·부모 없는 메시지는 합치지 않는다. 검증은 TEST_PLAN R3 및 기존 N10을 따른다.

## R3-TEMPLATE-APPLY 사용자 결정 (2026-11-05, 구현·로컬 검증 완료)

템플릿은 사용 중인 현재 대화의 설정에 적용한다. 적용 후 사용자는 해당 대화의 설정을 자유롭게 수정할 수 있으며 템플릿에 종속되어 편집이 잠기지 않는다. 템플릿 정의 자체를 사용자 편집으로 변경하는 기능은 요청 범위가 아니다.

지정 항목만 덮어쓰고 미지정 항목은 유지하며 관리자 수정/삭제는 기존 대화 snapshot에 소급하지 않는다. generationParameters의 개별 기본값 복원은 resetParameters로 표현한다. 상세 입출력·원자성은 API_SPEC R3가 원장이다. 인수는 현재 대화 적용·새로고침 복원·사용자 후속 수정·다른 대화 보존을 포함한다.

### R3-TEMPLATE-MODEL 모델 선택·권한 예외 (2026-11-05, 사용자 확정·구현 완료)

모델은 템플릿의 선택적 권장값이다. 필수 모델 강제 모드나 자동 대체 모델 탐색은 추가하지 않는다. 일반 사용자와 게스트에 같은 흐름을 적용한다.

| 적용 시 상황 | 동작 |
| --- | --- |
| 모델 미지정 | 현재 대화 모델을 유지하고 설정 미리보기 |
| 지정 모델 사용 가능 | 해당 모델로 변경됨을 미리 보여주고 적용 |
| 지정 모델 권한 없음·비활성·삭제 | 템플릿 전체를 숨기지 않고 “지정 모델 사용 불가” 표시. 사용자가 현재 모델로 적용을 선택할 수 있음 |
| 현재 모델도 사용 불가 | 허용 모델 선택 후 진행. 사용할 모델이 없으면 적용 차단·기존 설정 보존 |
| 대체 모델이 일부 설정 미지원 | 제외 필드와 이유를 표시하고 사용자 확인 후 호환 설정만 적용. 조용한 누락/전체 자동 초기화 금지 |
| 수치가 모델 한도 초과 | 임의 축소하지 않고 값 수정 안내. 유효해지기 전 적용 차단 |
| 미리보기 이후 권한/모델/템플릿 변경 | 저장 시 서버 재검증, 충돌/불가 안내. 일부 값만 저장하지 않고 원자적으로 적용 |

예: 모델 A + 프롬프트 + temperature 0.7 템플릿을 A 권한 없는 사용자가 선택하면 현재 모델 B로 적용을 선택한다. B가 temperature를 지원하면 0.7을 적용하고, 미지원이면 제외 내용을 확인한 뒤 프롬프트와 호환 설정만 적용한다. 비허용 모델의 내부 ID·Provider 정보는 노출하지 않는다.

인수: 지정/미지정 모델, 권한 없음/삭제/비활성, 대체 모델 없음, 미지원 필드 확인, 한도 초과, 저장 직전 권한 회수, 실패 시 기존 설정 보존을 검증한다. API 오류 코드·미리보기/적용 요청 형식은 API_SPEC R3를 따른다.

## N09 구현 현황 (2026-10-01)

대화 목록의 검색·고정·owner/filter cursor, 설정과 branch의 revision CAS, 모델 선택 권한 재검사와 비호환 파라미터 제거를 연결했다. 정책·입출력은 `API_SPEC.md` N09가 원장이다. PATCH/branch는 소유권 행 잠금을 먼저 잡아 job 시작 transaction과 직렬화하고 다른 탭의 stale 설정은 최신 snapshot을 포함한 충돌로 반환한다. 내부 저장소 호출의 revision 생략은 기존 서버 시험/호환 코드만 위한 것이며 공개 API는 필수다.

첨부의 수신 완료 이후 처리 상태/명시 재처리와 active job TTL 보호는 `FILE_PROCESSING_SPEC.md` N09를 따른다. 선택 첨부와 실제 컨텍스트의 이전 이미지도 같은 시작 transaction에서 고정하고 terminal에서 해제한다. 즐겨찾기는 현재 모델 권한과 분리하며 게스트 삭제에서 cascade한다.

기존 화면은 아직 새 PATCH/branch revision과 목록 nextCursor를 사용하지 않는다. N09 서버를 기존 화면의 운영 완제품으로 배포한 상태가 아니며 N10에서 새 클라이언트를 연결한다. 실제 UI·OCR·운영 통합 인수는 후속 단계다. 실행 증거와 한계는 `TEST_PLAN.md` 최신 N09 절을 따른다.

## N08 구현 현황 (2026-10-01)

N01의 보조 호출 계약을 새 job 경로에 연결했다. quota는 요약 이전에 예약하고 전송 여부를 확정하며 요약+본 생성 전체에 논리 요청 1회만 적용한다. 요약별 usage는 성공·실패·취소 및 부분 token/unknown을 기록한다. 요약 저장은 활성 job 및 시작 session 유효 조건을 요구한다. 입력 계산은 `AI_INTEGRATION_SPEC.md` N02/N08이 원장이다.

첫 정상 답변의 terminal transaction에서 제목 task를 unique하게 예약한다. 본 job의 Provider 슬롯을 반환한 뒤 동일 전역 상한의 빈 슬롯에서만 실행하며 슬롯이 없으면 실패로 정리한다. 대기열·자동 재시도는 없다. 첫 성공 당시 제목 모델이 꺼져 있거나 수동 제목이면 이후 답변에서 소급 실행하지 않는다.

명시적 제목 입력은 값이 기본 문구와 같아도 manual이다. 수동 변경은 pending task와 usage를 같은 transaction에서 취소한다. 제목은 대화·주체·시작 session·모델 가용성을 진행 중 500ms 및 최종 저장 때 다시 검사한다. 삭제 뒤 usage의 task FK가 해제돼도 usage ID로 종료한다. 재시작은 pending summary/title usage와 task를 failed로 정리하며 Provider를 재호출하지 않는다. 실패가 이미 완료된 chat의 상태/usage를 뒤집지 않는다.

검증: 격리 PostgreSQL의 요약 선예약·한도 거부·실패/취소 usage·늦은 저장 거부, 제목 수동 변경/삭제/session 폐기·재시작 정리 및 실제 HTTP 제목 설정/저장을 확인했다(`TEST_PLAN.md` N08). 기존 동기 SSE 호환 endpoint에도 입력 budget과 요약 전 quota 검사를 적용했지만 자동 제목·지속 생성·공유 슬롯의 인수 대상은 새 job endpoint다. 화면 전환은 N10/N11이다.

## N01 확정 계약: 생성 작업·보조 호출·설정 (2026-09-30, N06 job 구현)

이 절은 새 버전의 실행 정책 원장이다. 아래 `새 버전` 절의 `제안`·`미정`과 현행 3절의 동기 SSE·Temperature 1.0·브라우저 종료 취소·모델 자동 대체 기록은 새 버전에서 이 절로 대체한다. API 필드와 DB column은 각각 API_SPEC.md와 DATABASE_SCHEMA.md의 N01 절을 따른다. Provider별 종료 판정·token/byte 예산·전역 자원 설정은 AI_INTEGRATION_SPEC.md와 SERVER_CONFIG_SPEC.md N02 절을 따른다.

N06/N08 구현 현황: job 수명·독립 구독·idempotency·quota 예약 및 terminal transaction, 보조 호출 예산·자동 제목을 구현하고 격리 PostgreSQL+mock Provider에서 경합을 검증했다(`TEST_PLAN.md` N06/N08). 조건부 설정 PATCH·탐색은 N09에서 구현했고 새 화면 연결은 N10/N11에서 수행한다.

### 1. 주체·작업·상태

- 작업 종류는 새 질문 `turn`과 마지막 assistant 재생성 `regenerate`다. 서버가 발급한 `jobId`는 assistant message와 1:1이며 user/guest 소유자, 대화, 시작 session, 고정 모델·파라미터·분기·첨부 snapshot을 연결한다. 관리자는 채팅 작업을 만들 수 없다.
- 상태는 `pending → streaming → completed | failed | cancelled`이고, `pending → failed | cancelled`도 허용한다. terminal 상태에서는 어떤 재전이도 금지한다. `completed`는 Provider별 정상 종료가 확인된 뒤에만 가능하다(N02). 오류·비정상 EOF는 저장된 부분 답변이 있어도 `failed`다.
- 대화당·주체당 활성 chat job은 각각 하나다. 새 시작과 재생성 모두 같은 제한을 공유한다. 다른 대화에서 이미 생성 중이면 `CHAT_PRINCIPAL_BUSY`, 같은 대화면 `CHAT_CONVERSATION_BUSY`다. server 전체 Provider 호출 기본 3개는 본 호출·요약·제목이 공유한다. 대기열은 두지 않으며 보조 호출은 본 호출에 우선권을 주장하지 않는다.
- 시작 session이 로그아웃·폐기·만료되거나 주체/게스트가 삭제·비활성화되면 job을 취소하고 upstream을 중단한다. 모델 권한 회수·모델/연결 비활성화와 대화 삭제도 같은 종료 경계다. 다른 유효 session의 소유자는 조회·구독·중지할 수 있지만 시작 session의 수명은 연장하지 못한다. 인증·권한은 시작 시, 각 조회·구독 시, 실행 중 Provider 호출 직전과 주기 점검에서 재확인한다.
- 브라우저 연결 종료는 구독만 닫는다. 명시적 중지와 terminal 전이는 DB 조건부 갱신 한 건으로 경쟁을 정리한다. 완료가 먼저 commit되면 중지는 `CHAT_NOT_CANCELLABLE`; 중지가 먼저 commit되면 늦은 완료·제목·summary 결과는 저장하지 않는다. 재시작 시 남은 `pending/streaming`을 마지막 checkpoint와 `CHAT_SERVER_RESTARTED`를 가진 `failed`로 정리하고 자동 유료 재호출은 하지 않는다.

### 2. 시작·중복 방지·저장 경계

1. 클라이언트는 새 논리 요청마다 UUID v4 idempotency key를 생성하고 응답을 모를 때 같은 key·동일 입력으로만 재시도한다. key는 주체별로 terminal 후 7일 보존한다. 입력 fingerprint에는 작업 종류·대화/대상 메시지·정규화 본문·첨부 ID 순서·모델 UUID·정규화 파라미터·설정 revision을 포함한다. 같은 key와 fingerprint는 기존 job을 반환하고 다른 fingerprint는 `CHAT_IDEMPOTENCY_CONFLICT`다. 보존 만료 뒤 key 재사용은 새 요청이므로 클라이언트는 항상 새 UUID를 써야 한다.
2. 시작 transaction은 인증·소유권을 확인한 뒤 동일 key의 기존 job을 먼저 찾는다. fingerprint가 같으면 변경된 현재 설정으로 재검증·재실행하지 않고 기존 job을 반환한다. 새 key일 때만 모델 권한·대화 설정 revision·첨부 ready 상태를 검증하고 활성 job 제약을 선점한다. user/assistant 메시지 또는 재생성 branch, job, quota reservation을 함께 commit한다. 유효성 거부·동시성 충돌은 메시지나 quota를 만들지 않는다. 생성 응답이 유실돼도 같은 key 요청으로 동일 job을 찾는다.
3. quota 예약은 유료 요약을 포함한 어떤 Provider 요청보다 앞선다. 예약은 job당 한 번이며 주체·모델·일일 한도를 원자적으로 잡는다. Provider 요청이 한 번도 전송되지 않았으면 예약을 원자적으로 해제한다. 요약이 전송됐지만 본 호출이 실패/취소된 경우에도 논리 요청 1회는 차감한다. 같은 job의 재구독·중복 시작·내부 보조 호출은 추가 차감하지 않는다. 명시적 재시도는 새 job/key와 quota 1회다. guest 날짜·범위와 카운터 규칙은 GUEST_ACCESS_SPEC.md N01 절을 따른다.
4. 실행은 DB commit 후 단일 API 프로세스의 bounded scheduler가 맡는다. 전역 슬롯을 즉시 확보할 수 없으면 시작 transaction을 만들지 않고 재시도 가능한 `CHAT_SERVER_BUSY`로 거부한다. 시작 성공 후 예약한 슬롯은 요약/본 호출 동안 유지하되, 요약이 자신의 슬롯을 다시 기다리지 않는다. 제목은 chat job 종료 후 별도로 슬롯을 얻을 때만 시작한다. 프로세스 재시작은 1차 범위에서 작업을 재개하지 않는다.
5. 생성 본문은 서버 메모리에 누적하되 최소 1초 경과 또는 새 텍스트 4 KiB마다 DB에 checkpoint한다. 각 작업은 시작 때 `maximumGeneratedTextBytes`를 snapshot하고 UTF-8 byte로 누적 본문을 검사한다. 큰 Provider chunk나 JSON escape가 많은 본문은 AI_INTEGRATION_SPEC.md N02의 **완성 SSE frame byte** 상한을 만족하는 여러 일반 checkpoint로 나눈다. Unicode scalar 경계를 보존하고 각 checkpoint는 revision 하나와 outbound frame 하나에 대응한다. terminal 전이는 같은 frame 상한에 맞는 남은 본문·usage·종료 사유·메시지 상태를 **하나의 DB transaction**에서 저장하고 revision을 정확히 1 증가시킨다. terminal 직전에 마지막 본문만 따로 commit하지 않는다. 취소/완료 경합의 패자는 본문·usage·event를 추가하지 않는다. 무변경 heartbeat는 revision을 올리지 않는다. 작업 전체 시간과 출력 상한은 AI_INTEGRATION_SPEC.md N02 절을 따른다.

### 3. snapshot·구독과 설정 경합

- job revision은 DB의 1부터 시작하는 단조 증가 정수이며 JSON에서는 정밀도 손실을 피하도록 십진 문자열로 표현한다. 각 일반 checkpoint·상태·terminal commit에서 정확히 1 증가한다. 대화 상세/목록의 `activeJob`으로 재접속할 job ID를 찾고 assistant message의 nullable `jobId`로 해당 답변을 식별한다. 메시지가 페이지 밖에 있어도 활성 ID는 상세에 남는다. 정확한 JSON과 보존 범위는 API_SPEC.md N01 절을 따른다.
- 구독은 listener 등록 후 DB revision을 읽고 본문 없는 첫 `snapshot` 메타데이터를 보낸다. 클라이언트는 별도 GET job에서 전체 checkpoint를 받아 그 revision 이하 SSE 변경을 버리고 이후 연속 revision만 적용한다. terminal transaction의 최종 본문과 상태는 같은 revision의 단일 `terminal` event로 표시한다. 구독 중 revision이 연속되지 않으면 구독을 닫고 GET/재구독한다. 이벤트 history는 저장하지 않으며 `Last-Event-ID`는 복구 기준으로 사용하지 않는다.
- SSE 연결마다 bounded buffer를 둔다. `maximumSsePendingBytes`는 직렬화된 미전송 SSE frame에만 적용하고 job의 `maximumGeneratedTextBytes`까지 허용하는 GET 본문은 그 buffer에 넣지 않는다. 느린 구독자는 종료하고 GET/재동기화를 안내한다. 구독/조회는 Provider 호출·quota 예약을 하지 않는다. terminal event 또는 terminal GET 이후 SSE는 닫힌다. 15초 heartbeat마다 인증/session/권한을 다시 확인하고 실패하면 연결을 닫으며 해당 시작 session의 무효화는 job 취소로 이어진다.
- 대화 설정은 `settingsRevision`으로 조건부 갱신한다. 모델 즉시 저장과 고급 설정 `적용` 모두 이전 revision을 제출하고, stale이면 `CHAT_SETTINGS_CONFLICT`와 현재 설정을 반환한다. 서버는 활성 job 중 모델·생성 설정·분기 변경을 `CHAT_CONVERSATION_BUSY`로 거부한다. 시작 job은 이미 저장된 설정 revision의 모델/파라미터를 snapshot한다. 모델 변경 시 이전 모델의 비호환 파라미터는 제거하고 그 사실을 응답에 표시한다. 저장된 모델이 권한에서 사라지면 자동 대체하지 않고 다음 시작을 막아 새 허용 모델 선택을 요구한다.
- 새 대화의 마지막 선택 모델은 모델 저장 성공 transaction에서 주체별로 갱신하며 권한이 유지될 때만 제안한다. guest 값은 임시 주체 삭제와 함께 제거한다. 본문 입력 초안은 화면 전환 중 브라우저 메모리에서 보존한다.

### 4. 보조 호출·제목·탐색·첨부

- 자동 요약 모델과 제목 모델은 관리자 전역 지정이다. 두 보조 호출은 사용자 모델 allowlist의 예외지만 활성/가용 연결·목적지 검증·전역 Provider 슬롯·자원 한도는 동일하게 적용한다. 사용자에게 그 모델을 직접 채팅에 호출할 권한을 주지 않는다. 요약은 예약된 chat job 안에서만 실행하고 동일 job의 자동 재시도는 없다. 요약 입력은 호출당 최대 12,000 Unicode 문자, 출력 요청 상한은 1,024 token, job당 최대 4회·각 호출 60초다. 더 작은 모델 입력/출력 한도는 N02 계산을 우선하고 부족하면 본 호출 전 `CHAT_CONTEXT_LIMIT_EXCEEDED`로 실패한다.
- 제목 모델 미지정 시 자동 제목은 꺼진다. 첫 정상 chat 답변 뒤, 수동 제목이 없는 대화에 정확히 한 번 시도한다. 입력은 첫 사용자 본문 최대 1,000자와 첫 정상 assistant 본문 최대 1,000자만 사용하며 첨부 원본·이미지는 제외한다. 출력 요청 상한 64 token, 호출 전체 15초, 저장 제목은 공백·제어문자 정규화 후 한 줄 1~200자다. 제목 실패·빈 출력·재시작은 임시 제목을 유지하고 자동 재시도하지 않는다. 제목 작업 시작 여부를 DB에 먼저 기록해 중복을 막고, 저장 시 `titleSource = default` 대기·대화 존재·시작 session 유효 조건을 재확인한다. 사용자가 제목을 수정하면 `manual`이 우선하며 pending 제목 작업을 취소하고 늦은 자동 결과는 폐기한다.
- 제목/요약 호출은 사용자·게스트 일일 채팅 횟수를 추가 차감하지 않는다. 각각 별도 usage event에 성공·실패·취소와 제공된 token 수를 기록한다. upstream이 token을 제공하지 않으면 `unknown`으로 두고 0으로 추정하지 않는다. 기본 로그에는 prompt·대화/요약/제목 본문을 저장하지 않는다.
- 즐겨찾기는 주체+모델 UUID unique이며 권한이 아니다. 제목 검색은 소유권을 먼저 적용하고 고정 우선·최근 갱신·UUID 순서의 안정 cursor를 사용한다. 대화 삭제·게스트 만료 시 해당 탐색 상태를 제거한다.
- 시작 transaction에서 첨부를 선택·연결한 뒤 실행이 끝날 때까지 원본 정리를 막는다. 실행 중 만료되더라도 요청 snapshot은 유효하지만 새 요청에 재사용할 수 없다. 삭제·권한 종료 시 작업을 먼저 취소하고 원본은 파일 cleanup queue로 정리한다. 파일 처리 상태 조회/재시도는 FILE_PROCESSING_SPEC.md의 N09 계약에서 구체화한다.

### 5. N01 인수와 후속 경계

- N04~N09 구현 시 동일 key 동시 시작, 새 session의 `activeJob` 발견, message/job 1:1, GET/SSE snapshot·commit 경합, 큰 본문 GET과 slow subscriber, 완료/중지 경합, session 폐기, quota 해제/차감, summary 선호출 방지, 제목 수동 변경/삭제 경합을 실제 PostgreSQL과 mock Provider로 검증한다.
- N02 Provider 종료·오류·예산 계약과 N03 UI 상태 계약은 각 원장 문서에 확정했다. N06 job 경로는 실DB로 검증했고 N08~N13 후속 범위는 `IMPLEMENTATION_STATUS.md`를 따른다.

## 새 버전: 화면과 독립된 생성·탐색 개선 (2026-09-30, 설계 확정·미구현)

이 절은 새 버전에서 기존 브라우저 연결 종료 시 upstream 취소 규칙보다 우선한다. 사용자는 계속 생성과 즐겨찾기를 확정하고 나머지 개선 판단을 위임했다.

### 생성 수명과 복원

- 대화 전환·새로고침·탭 닫기·일시적 네트워크 단절은 화면 구독만 종료한다. 서버의 생성 작업은 계속한다.
- 생성 시작과 이벤트 구독을 분리한다. 서버 발급 작업 ID로 현재 상태·저장된 부분 본문을 복원하고 이후 갱신을 이어 받는다. 재접속은 Provider 호출이나 일일 한도 예약을 다시 실행하지 않는다.
- 부분 본문은 제한된 주기로 DB에 checkpoint하고 완료·실패·취소 시 최종 상태와 함께 저장한다. token마다 DB에 쓰지 않는다. 재접속 snapshot과 후속 이벤트에는 단조 증가 revision을 사용해 유실·중복·순서 역전을 방지한다. 정확한 주기와 API 형태는 구현 설계에서 정한다.
- 시작 요청은 주체별 idempotency key와 입력 일치 검증으로 중복 메시지·Provider 호출·한도 예약을 막는다. 동일 key의 다른 입력은 충돌로 거부한다. 정상 재시도는 별도 명시적 동작과 새 key를 사용한다.
- 명시적 중지, 대화 삭제, 시작 session의 로그아웃·폐기·만료, 주체 비활성화·삭제는 진행 작업과 upstream을 취소한다. 권한 회수·모델 비활성화도 실행 지속 여부를 재검사하고 해당 작업을 중단한다.
- 완료와 취소의 경합은 조건부 상태 전이로 처리한다. terminal 상태를 뒤집거나 usage를 중복 기록하지 않는다. 다른 session이라도 같은 소유자는 유효 인증·권한 아래 작업 조회·중지가 가능하나, session 전송 기록은 기존 session 격리를 유지한다.
- API 프로세스 재시작 후 Provider 응답 자체를 이어 생성하는 것은 1차 범위가 아니다. 남은 pending/streaming 작업은 중단 사유가 있는 failed 상태로 정리하고 마지막 저장 부분을 복원한다. upstream을 자동 재호출하지 않는다.
- 서버는 브라우저의 읽기 속도와 독립적으로 생성·저장한다. 느린 구독자의 버퍼에는 상한을 적용하며 초과 시 구독을 종료하고 snapshot 재동기화를 유도한다.
- 새 버전 기본 동시성은 대화당 1개, 주체당 1개, 서버 전체 Provider 호출 3개다. 본 생성·요약·제목이 공통 상한을 공유하고 보조 호출보다 본 대화를 우선한다. 슬롯을 잡은 작업이 내부 보조 호출 슬롯을 기다리며 교착하지 않도록 설계한다.
- 무제한 대기열은 두지 않고 혼잡 시 재시도 가능한 상태로 안내한다. Provider idle timeout과 별도로 한 생성 작업의 전체 실행 상한은 기본 30분으로 둔다. 숫자는 성능 시험 결과에 따라 관련 문서를 함께 갱신한다.

### 모델·대화 탐색

- 모델명 검색·Provider 필터·즐겨찾기를 제공한다. 즐겨찾기는 사용자 계정별 서버 저장, 게스트는 임시 주체 수명 동안만 저장한다.
- 즐겨찾기는 Provider model UUID로 식별해 같은 모델 ID의 다른 연결을 구분한다. 즐겨찾기가 권한을 부여하지 않으며 삭제·비활성화·권한 회수 모델은 선택할 수 없다.
- 대화는 제목 검색·고정·이름 변경·삭제를 제공한다. 고정은 해당 소유자 범위이며 본문 검색·폴더·태그는 후속 범위다.
- 입력 초안은 대화 전환 중 보존한다. 새로고침 이후 초안 복구는 1차 보장 범위가 아니며 비밀 대화 내용을 브라우저에 영구 저장하지 않는다.

### 실패와 컨텍스트 안내

- 인증·모델 권한·호출 한도·접속 실패·timeout·Provider 오류를 구분하고 사용자에게 가능한 다음 행동을 안내한다.
- 명시적 재시도 전에는 새 유료 호출을 자동 실행하지 않는다. 실패·취소 시 부분 답변과 원래 사용자 입력을 보존하고 요청 시작 여부가 불명확하면 작업 상태부터 조회한다.
- 자동 요약 여부, 적용 컨텍스트 설정, 첨부 후속 포함 여부를 표시한다. 추정 token은 실제 사용량과 명확히 구분하고 출처 없는 정확도를 표시하지 않는다.

### 검증·남은 기술 설계

- 이 기능은 구현 전이며 대화 전환·새로고침 복원, 중복 시작, 이벤트 경계 경합, 중지·삭제·권한 회수, 서버 재시작, 동시성 상한을 통합 시험한다.
- 남은 기술 설계: 작업·revision·checkpoint schema, API와 SSE 재구독 계약, 종료 처리, 동시성 구현. 단일 API 배포를 우선하며 별도 broker·다중 worker 도입은 필수로 두지 않는다.

## 새 버전: 모델 선택·설정 저장과 자동 제목 (2026-09-30, 미구현)

### 확정한 설정 동작

- 입력창에서 모델을 선택하면 해당 대화에 즉시 저장하고 다음 요청부터 적용한다. 저장 실패 시 기존 선택으로 복원하고 오류를 알린다.
- 실행 중 요청은 시작 시점의 모델·설정 snapshot을 유지한다. 해당 대화의 생성 중에는 모델·설정 변경 조작을 비활성화한다.
- 고급 설정은 패널에서 수정한 뒤 `적용`으로 저장한다. 미적용 변경을 버리고 닫으려면 확인한다.
- 새 대화는 마지막 사용 가능한 모델과 Provider 기본 파라미터로 시작한다. 이전 선택이 없거나 권한이 사라졌으면 허용 모델을 선택하도록 한다. 마지막 선택은 사용자·게스트 주체별로 격리하며 저장 위치는 구현 설계에서 확정한다.
- 기존 대화는 해당 대화에 저장한 모델·설정을 복원한다. 저장 모델을 사용할 수 없으면 이를 표시하고 새 허용 모델을 선택하게 한다.
- 이 절은 새 버전에서 기존 Temperature 1.0 직접 설정 기본값과 사용 불가능한 저장 모델의 자동 대체 규칙을 대체한다.

### 자동 제목 생성 요구사항

- 기능 포함 확정: 제목 생성용 모델을 지정하면 대화 내용을 바탕으로 제목을 자동 생성한다. 사용자는 제목을 수동으로 수정할 수 있다.
- 지정 주체 확정: 관리자만 제목 생성 모델을 전역으로 지정·변경한다. 사용자·게스트에게 개별 제목 모델 선택 설정은 제공하지 않는다. 대화 모델·자동 요약 모델과는 별도로 설정한다.
- 이 절을 자동 제목 동작의 기준 문서로 사용한다. 아래 세부 정책은 제안이며 후속 확정이 필요하다.

### 세부 동작 제안

- 미지정 상태는 기능 꺼짐으로 취급한다.
- 첫 정상 답변 완료 후, 제목을 수동 지정하지 않은 대화에서 한 번 실행한다. 본 답변 완료와 입력창 사용을 제목 생성 때문에 지연시키지 않는다.
- 입력은 첫 사용자 메시지와 첫 정상 답변의 길이가 제한된 텍스트만 사용한다. 첨부 원본·이미지·전체 대화·자격증명은 추가하지 않는다. 첨부만 있는 질문은 정상 답변의 텍스트로 제목을 만든다.
- 제목은 대화 언어에 맞는 짧은 한 줄의 일반 텍스트로 정규화하고 기존 제목 길이 상한을 지킨다. 메시지는 제목 생성 지시를 변경하는 명령이 아니라 요약 대상 데이터로 취급한다.
- 실패·빈 응답·시간 초과·모델 비활성화 시 기존 임시 제목을 유지한다. 대화 생성이나 본 답변을 실패시키지 않으며 자동 반복 재시도와 답변 재생성에 따른 반복 호출은 하지 않는다.
- 사용자가 수동 제목을 저장했으면 늦게 도착한 자동 결과가 덮어쓰지 않는다. 삭제·게스트 만료된 대화에는 결과를 저장하거나 대화를 다시 만들지 않는다.
- 동시 요청으로 제목 작업이 중복 실행되지 않게 하고 재시작 후 중복 방지 상태를 유지한다. 정확한 작업 저장·복구 방식은 구현 설계에서 확정한다.
- 내부 보조 호출로 사용자·게스트 일일 채팅 횟수와 분리하되 실제 Provider 비용은 발생한다. 모델·token·성공/실패·처리 시간은 제목 생성 유형으로 집계하고 입력·출력 본문은 관리자 로그에 남기지 않는다.
- 관리자 지정 보조 모델로 텍스트가 전송됨을 사용 안내에 포함한다. 사용자별 모델 권한과 보조 모델 사용 정책, 입력·출력·시간·동시 실행 상한을 구현 전에 확정한다.

### 검증·미결정

- 모델 저장 실패 복원, 생성 중 snapshot 유지, 미적용 설정 확인, 주체별 기본 모델 격리를 검증한다.
- 자동 제목 성공·실패·수동 제목 우선·대화 삭제·게스트 만료·중복 작업·재생성·모델 미지정 시나리오를 검증한다.
- 미결정: 입력 범위와 상한의 최종값, 보조 호출의 사용자별 모델 권한 적용·한도, DB 필드·작업 상태·API 계약.

## 1. 목적

대화방, 메시지, 응답 분기와 AI 요청 상태를 사용자·게스트별로 안전하게 저장하고 후속 스트리밍·재생성·요약 구현이 따라야 할 기준을 정의한다.

## 2. 적용 범위

- 일반 사용자와 게스트의 대화방 생성·목록·조회·수정·삭제
- 대화별 시스템 프롬프트, 전송할 이전 메시지 수와 컨텍스트 토큰 한도
- 대화 중 모델 변경, 메시지 상태와 Provider·모델 snapshot
- 답변 재생성 분기와 활성 분기
- 스트리밍 시작·완료·실패·취소 상태
- 사용자·게스트 소유권 격리와 cascade 삭제

관리자 대화 본문 열람과 파일 첨부는 별도 단계다. 첨부는 [FILE_PROCESSING_SPEC.md](./FILE_PROCESSING_SPEC.md)가 생성된 뒤 이 구조에 연결한다.

## 3. 상세 명세

### 3.1 소유권

- 대화는 `user_id` 또는 `guest_id` 중 정확히 하나를 소유자로 가진다.
- 일반 사용자는 자신의 `user_id`, 게스트는 자신의 임시 `guest_id`에 속한 대화만 조회·변경할 수 있다.
- 고정 관리자는 일반 채팅 API를 사용하지 않는다.
- 사용자 삭제 시 대화·분기·메시지를 cascade 삭제한다.
- 게스트 로그아웃·만료 정리로 `guest_principals`가 삭제되면 같은 방식으로 임시 대화를 삭제한다.
- 존재하지만 다른 주체가 소유한 ID와 존재하지 않는 ID는 모두 `404 CHAT_NOT_FOUND`로 응답한다.

### 3.2 대화 설정

대화는 다음 설정을 가진다.

| 항목               | 기본값           | 범위             | 설명                                               |
| ------------------ | ---------------- | ---------------- | -------------------------------------------------- |
| 제목               | `새 대화`        | 1~200자          | 사용자가 수정할 수 있으며 후속 자동 제목 생성 가능 |
| 시스템 프롬프트    | 빈 문자열        | 최대 100,000자   | 대화마다 사용자 수정 가능                          |
| 이전 메시지 수     | `0`              | 0~10,000         | `0`은 개수 제한 없음                               |
| 컨텍스트 토큰 한도 | `100000`         | 1,000~2,000,000  | 초과 시 관리자 설정에 따라 자동 요약               |
| 기본 모델          | `null`           | 허용 모델 UUID   | 대화 설정에서 선택한 다음 호출 모델                |
| 생성 파라미터      | temperature `1`  | 모델별 policy    | 대화방별로 독립 저장되는 생성 기본값               |
| 응답 타임아웃      | `120초`          | 1~1,800초        | 첫 응답·다음 streaming chunk의 최대 유휴 대기 시간 |
| 전송 기록 보관 수  | `3`              | 0~3              | 현재 session에서 확인할 최근 요청·응답 수          |
| 활성 분기          | 생성된 root 분기 | 같은 대화의 분기 | 다음 요청에서 사용할 메시지 경로                   |

대화는 UUID로 식별하며 제목이 같아도 설정을 공유하지 않는다. 설정 모달에서 저장한 기본 모델, 생성 파라미터와 응답 타임아웃은 해당 대화 행에만 저장한다. 대화를 다시 열면 저장한 기본 모델·파라미터·타임아웃을 복원하고, 저장 모델이 삭제·비활성화·권한 회수된 경우에는 활성 분기의 마지막 허용 모델, 그 다음 첫 허용 모델 순서로 대체한다.

응답 타임아웃은 Provider 요청 body에 포함하지 않는다. 서버는 요청을 시작한 시점과 정상 chunk를 받은 시점마다 이 타이머를 다시 시작한다. 제한 시간 동안 새 데이터가 없으면 upstream 요청을 취소하고 `CHAT_PROVIDER_TIMEOUT`으로 실패 처리한다. 따라서 정상 streaming 데이터가 계속 도착하는 장문 응답의 전체 생성 시간을 직접 제한하지 않는다.

기본 모델은 다음 요청의 선택값이며 과거 메시지의 실행 기록을 바꾸지 않는다. 각 assistant 메시지에는 실제 Provider model UUID, Provider template·model ID snapshot과 요청 당시 검증된 파라미터를 계속 저장한다.

### 3.3 분기

- 대화 생성 transaction에서 root 분기를 정확히 하나 생성하고 활성 분기로 지정한다.
- 답변 재생성 시 기존 assistant 메시지를 덮어쓰지 않고, 원래 분기를 부모로 하는 새 분기를 만든다.
- 재생성 대상은 현재 활성 경로의 가장 마지막 assistant 메시지로 제한한다. 중간 답변에서 새로운 다단계 분기를 만드는 기능은 제공하지 않는다.
- 새 분기는 교체할 기존 assistant 메시지를 `forked_from_message_id`로 참조하며 부모 분기의 해당 메시지 직전까지를 공유한다. 부모 메시지를 새 행으로 복사하지 않는다.
- 재생성이 완료되면 새 분기를 활성 분기로 전환한다. 실패·취소 시 기존 활성 분기를 유지한다.
- 이전 답변을 선택하면 root 또는 정상 완료된 재생성 분기를 활성 분기로 바꾸며 이후 요청은 선택한 경로만 컨텍스트로 사용한다.
- 재생성 중 다른 session에서 활성 분기를 먼저 바꾼 경우 완료된 새 분기는 보존하되 현재 활성 분기를 강제로 덮어쓰지 않는다.
- 첫 단계에서는 분기 삭제·이름 변경 API를 제공하지 않는다.

### 3.4 메시지와 상태

메시지 역할은 `user`, `assistant`, `summary`다. 상태는 다음과 같다.

| 상태        | 의미                               | 허용되는 다음 상태                 |
| ----------- | ---------------------------------- | ---------------------------------- |
| `pending`   | 요청을 저장했으나 upstream 전송 전 | `streaming`, `failed`, `cancelled` |
| `streaming` | 응답 조각을 수신 중                | `completed`, `failed`, `cancelled` |
| `completed` | 정상 완료                          | 없음                               |
| `failed`    | 검증·네트워크·upstream 오류        | 없음, 재생성은 새 분기             |
| `cancelled` | 사용자가 중지                      | 없음, 재생성은 새 분기             |

- 사용자 메시지는 생성과 동시에 `completed`다.
- assistant 메시지는 `pending`으로 만든 후 upstream 연결 직전에 `streaming`으로 바꾼다.
- 스트리밍 본문은 동일 assistant 메시지에 누적하고 완료 시 token usage와 `completed_at`을 기록한다.
- 실패·취소 시 이미 받은 부분 본문은 보존할 수 있으며 오류 code만 저장하고 upstream 원문 오류는 저장하지 않는다.
- `(branch_id, sequence_number)`는 유일하며 분기 내 순서를 결정한다.
- 요청 parameter는 서버 검증을 통과한 값만 JSON으로 저장한다.
- user 메시지는 같은 대화에 속한 텍스트·PDF·이미지 attachment metadata를 가질 수 있다. 원본 본문은 그대로 저장하며 AI context를 만들 때만 현재 첨부와 후속 포함 첨부를 합성한다. PDF 추출문은 페이지 구분자를 유지하고 이미지는 활성 경로의 가장 최근 user 요청에 멀티모달 block으로 연결한다.
- attachment가 만료되면 메시지 연결과 표시 metadata는 유지하되 상태를 `expired`로 바꾸고 이후 context·재생성 입력에서는 제외한다.

### 3.5 컨텍스트 자동 요약

- 활성 분기와 이전 메시지 수 설정으로 구성한 컨텍스트가 적용 한도를 넘을 때만 요약을 실행한다.
- 오래된 prefix를 요약하고 최근 메시지는 그대로 보존한다. 요약문은 Provider에 전달할 임시 context 항목일 뿐 사용자 메시지 목록에는 표시하지 않는다.
- `context_summaries`에는 대화·생성 분기, 포함한 최초·최종 메시지 ID, 메시지 수, 요약 모델 snapshot, prompt version과 usage를 저장한다.
- 현재 활성 경로에 최종 메시지 ID가 존재하고 모델·prompt version이 같은 기존 요약은 재사용한다. 따라서 재생성 자식 분기도 공유된 부모 prefix의 요약을 사용할 수 있다.
- 요약 모델 요청은 사용자의 일일 호출량을 차감하지 않으며 본 답변은 요약 성공과 최종 한도 검사 뒤 1회를 예약한다.
- 요약은 오래된 원문을 대신해 직접 Provider context에 포함된다. 요약 내용에 따라 과거 원문을 다시 검색하는 retrieval 단계는 수행하지 않는다.
- 요약 실패 시 원본 메시지를 삭제·수정·무단 절단하지 않는다.

### 3.6 기본 API 단계

현재 다음 API를 제공한다.

- `GET /api/conversations`: 현재 주체의 대화 목록
- `POST /api/conversations`: 대화와 root 분기 생성
- `GET /api/conversations/:id`: 대화 설정·분기 선택 정보와 활성 경로의 최근
  50개 메시지를 포함한 상세 조회
- `GET /api/conversations/:id/messages`: 활성 경로의 이전 메시지를
  `beforeSequence` cursor와 `limit`으로 조회
- `PATCH /api/conversations/:id`: 제목·시스템 프롬프트·컨텍스트·기본 모델·생성 파라미터·응답 타임아웃 설정 변경
- `DELETE /api/conversations/:id`: 대화 hard delete
- `POST /api/conversations/:id/messages`: attachment를 user 메시지에 연결하고 user·assistant 메시지를 저장한 뒤 SSE로 AI 응답 전송
- `POST /api/conversations/:id/messages/:messageId/cancel`: 진행 중인 upstream 요청 취소
- `POST /api/conversations/:id/messages/:messageId/regenerate`: 기존 답변을 보존한 새 분기에서 SSE 재생성
- `PATCH /api/conversations/:id/branches/:branchId/active`: 정상 완료된 답변 분기로 전환

메시지 전송은 `content`, `providerModelId`와 검증된 `temperature`, `topP`, `maxOutputTokens`만 받는다. 재생성은 새 `content` 없이 대상 assistant ID와 새 답변에 사용할 모델·parameter를 받는다. 모델 권한을 먼저 확인하고 컨텍스트 한도를 검사한 뒤 일일 호출량을 예약한다. 브라우저 연결 종료 또는 취소 API 요청은 같은 `AbortController`를 통해 upstream 연결도 중단한다. 모든 mutation은 CSRF 검증을 요구한다.

### 3.7 session 한정 Provider 전송 기록

- 대화별 `request_trace_limit`은 0~3이며 기본값은 3이다. 0이면 새 기록을 만들지 않는다.
- 실제 Provider로 보낸 protocol·URL·method·header·JSON body와 수신한 원시 이벤트, 최종 본문·token·처리 시간을 API process 메모리에만 저장한다.
- Authorization·API key 계열 header와 URL query secret은 마스킹하고 이미지 data/base64는 길이 안내로 대체한다.
- 단일 기록은 최대 2MB, session 전체는 최대 30개다. 초과분은 오래된 순서로 삭제하거나 안전한 미리보기로 절단한다.
- 일반 사용자와 게스트는 현재 session·자신의 대화 기록만 조회·삭제할 수 있다. 관리자 통합 로그에는 이 본문이 복제되지 않는다.
- 로그아웃, idle·absolute 만료, 최대 동시 session 초과, 비밀번호 변경, 계정 비활성화·삭제, 대화 삭제와 게스트 설정 저장·만료 정리 때 해당 메모리 기록을 즉시 제거한다.
- API process 재시작 시 기록은 자연스럽게 사라진다. Valkey와 PostgreSQL에는 기록하지 않는다.
- API는 `GET /api/conversations/:id/traces`와 `DELETE /api/conversations/:id/traces`를 제공한다.

## 4. 오류·예외 또는 경계 조건

- `CHAT_INPUT_INVALID`(`400`): UUID, 제목, 설정 범위 또는 허용되지 않은 필드 값
- `AUTH_SESSION_REQUIRED`(`401`): session 없음·만료
- `AUTH_CSRF_INVALID`(`403`): mutation의 CSRF 검증 실패
- `CHAT_NOT_FOUND`(`404`): 대상 없음, 다른 주체 소유 또는 관리자 workspace 요청
- `CHAT_CONTEXT_LIMIT_EXCEEDED`: 요약을 사용할 수 없는 상태에서 설정한 컨텍스트 한도 초과
- `CHAT_IMAGE_PAYLOAD_TOO_LARGE`: 현재 요청의 이미지 원본 합계가 서버 설정 상한 초과
- `CHAT_NOT_CANCELLABLE`(`409`): 이미 완료됐거나 진행 중이 아닌 메시지 취소
- `CHAT_REGENERATION_INVALID`: 활성 경로의 마지막 답변이 아니거나 생성 중인 assistant 메시지를 재생성 대상으로 지정
- 활성 분기와 대화의 관계가 일치하지 않으면 DB 제약으로 거부한다.
- 브라우저 연결이 끊기면 현재 단일 API process의 upstream 요청을 중단하고 assistant 메시지를 `cancelled`로 저장한다.
- 같은 client mutation의 중복 전송 방지는 후속 idempotency key 단계에서 확정한다.

## 5. 검증·인수 조건

- 대화 생성 시 대화와 root 분기, 활성 분기 지정이 하나의 transaction으로 commit된다.
- 사용자·게스트 소유권이 DB 제약과 repository query 양쪽에서 강제된다.
- 다른 주체의 대화 ID는 목록·상세·수정·삭제 어디에서도 노출되지 않는다.
- 사용자와 게스트 삭제 시 대화·분기·메시지가 cascade 삭제된다.
- 기본값은 이전 메시지 무제한(`0`)과 컨텍스트 100,000 token이다.
- 제목이 같은 여러 대화에서도 기본 모델과 생성 파라미터가 대화 UUID별로 독립 저장·복원된다.
- 대화별 응답 타임아웃을 저장·복원하며 첫 응답 또는 streaming chunk가 제한 시간 안에 없으면 timeout 오류로 종료한다.
- 대화 중 서로 다른 Provider 모델 snapshot을 가진 assistant 메시지를 저장할 수 있다.
- OpenAI 호환·Anthropic·Gemini SSE를 공통 이벤트로 변환하고 완료·실패·취소 상태를 저장한다.
- 허용되지 않은 모델은 메시지를 만들기 전에 거부하고 컨텍스트 초과는 quota 예약 전에 중단한다.
- 컨텍스트 요약은 별도 행으로 저장되고 사용자에게 표시되는 원본 메시지와 분기 경로를 변경하지 않는다.
- 같은 모델·prompt version·활성 경로의 요약을 재사용하며 요약이 불가능하면 quota 예약 전에 표준 오류로 중단한다.
- 재생성 결과는 기존 답변을 덮어쓰지 않는 새 분기로 저장할 수 있다.
- 성공한 재생성만 활성화되고 이전·새 답변 분기를 왕복해도 각 경로가 보존된다.
- 가장 최근 질문의 답변 후보만 인라인 탐색 대상으로 묶이며 과거 메시지에는 재생성 조작을 표시하지 않는다.
- 상세 화면과 Provider 컨텍스트는 비활성 분기의 전체 본문을 읽지 않고
  `active_branch_id`에서 root 방향으로 이어지는 경로만 조회한다.
- 상세 화면은 활성 경로 최근 50개를 먼저 표시하고 이전 기록은 사용자가
  요청할 때 최대 100개 단위로 추가한다. cursor는 현재 page의 최소
  `sequence_number`이며 중복 없이 역방향으로 이동한다.
- controller·service 단위시험, migration 정적 시험, typecheck와 production build가 통과한다.
- 서로 다른 session이 같은 계정·대화를 열어도 전송 기록을 공유하지 않으며 종료된 session의 기록은 조회할 수 없다.

## 6. 미결정·보류 항목

- 스트리밍 중 DB 본문 갱신 주기와 브라우저 재연결 cursor
- 중복 과금 방지를 위한 idempotency key 수명
- Provider별 tokenizer 연결과 보수적 Unicode 문자 추정치의 교체 시점
- 대화 자동 제목 생성 시점과 사용할 모델의 실제 선택값. 지정 주체는 새 버전에서 관리자로 확정했다.
- 관리자 대화 본문 열람 기능과 별도 감사 절차
# 대화별 웹 검색 상태와 동적 시각 (2026-08-10)

- 웹 검색 사용 여부는 사용자 전역값이 아니라 대화별 설정이며 분기와 무관하게 대화 전체에 적용한다.
- 재생성도 현재 대화의 웹 검색 설정을 동일하게 사용한다.
- 호출 시각은 대화 상태로 저장하지 않는다. 매 호출·재생성 시점의 UTC ISO 8601 값을 동적으로 시스템 문맥에 추가한다.
- 모델을 검색 미지원 모델로 바꾼 상태에서는 웹 검색 호출을 시작하지 않고 명시적 오류를 반환한다.
