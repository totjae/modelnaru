# AI 연동 및 모델 설정 명세

## UI-C3D 운영 적용 상태 (2026-11-29)

아래 UI-C3 계약을 API/Web 제품c978f24로 함께 운영 반영했다. 기존 데이터/설정·28migration 보존 및 백업/격리복구·실제 API/UI·배포 자산 회귀 검증을 완료했다. 상세 현황은 IMPLEMENTATION_STATUS UI-C3D, 증거/한계는 TEST_PLAN UI-C3D, 실행/복구는 DEPLOYMENT_RUNBOOK UI-C3D를 따른다. 아래 로컬 완료/운영 미반영 표현은 구현 당시 기록이며 계약 내용은 유지한다.

## UI-C3 추론 문자열·출력 필드 분리 (2026-11-29, 로컬 구현·검증 완료)

UI-R 커스텀 요청에 optional `effortOverride:string`을 추가한다. openai-effort/gemini-level/anthropic-adaptive만 허용하며 ASCII 영문자로 시작하는 영문·숫자·밑줄·하이픈1~64자(`^[A-Za-z][A-Za-z0-9_-]{0,63}$`)다. 공백/빈 값/임의 JSON/숫자 budget 모드의 override는 거부한다. 기존 value enum은 게이지 선택으로 유지하고 effortOverride가 있으면 이 문자열만 실제 effort/level 필드에 전달한다. Provider별 max/ultra/min 등 지원 여부를 앱이 보증하지 않으며 자동 fallback/재시도하지 않는다. 해당 요청의 임시 reasoningConfig options에만 적용값을 허용하고 관리자 모델 정책/기존 디폴트 enum은 확대하지 않는다. 일반/재생성/수정/비교·fingerprint/snapshot은 기존 공통 경로를 사용한다.

공통 생성 설정에 optional `outputTokenParameter: auto|max_tokens|max_completion_tokens`를 추가한다. OpenAI Chat Completions 전송 형식(NovelAI 제외)에만 노출/허용하고 모델 이름 기반 profile과 구분한다. 대화 generationParameters·템플릿/비교 override·요약 providerParameters·기존 request_parameters JSON을 사용하며 migration 없음. 최대 출력 토큰 수(maxOutputTokens) 자체와 독립이며 추론 budget이 아니다. 명시값은 해당 출력 필드로 전송하고 auto는 기존 모델명 자동 선택을 사용한다. 필드 미설정은 기존 reasoningConfig.tokenParameter/모델 자동 선택을 그대로 보존한다. 구형 reasoning.tokenParameter 요청은 호환성을 위해 수용하되, 새 outputTokenParameter가 있으면 그것이 우선한다. 새 UI는 reasoning.tokenParameter를 생성하지 않는다. 네이티브 Gemini/Anthropic·NovelAI에 지정하면 미지원 설정으로 거부한다.

보존/경계: 기존 JSON/계정/키/대화 설정을 초기화하지 않는다. 직접 추론 문자열은 기존 탭 메모리 수명, 출력 필드는 대화 저장/비교 슬롯 수명을 따른다. 구형 API와 새 Web의 부분 배포는 지원하지 않으므로 다음 운영 반영은 API/Web을 함께 갱신해야 한다. 기존 실패 응답·권한·멱등·설정 revision 검사를 유지한다.

검증: 문자열 우선·원문 보존/길이·문자/모드 경계, 출력 enum·미설정/auto/명시/구형값 우선순위, 기본값 불변·네이티브 protocol 배제·템플릿/비교/일반/재생성 경로를 검사한다. 실키 지원값 인수는 별도이며 미결정 없음. OpenAI max_completion_tokens는 가시 답변과 추론 토큰을 포함하는 총 상한이다([공식 API](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create),2026-11-29 확인). 호환 Provider의 실제 지원/계산은 각 Provider가 판단한다.

## UI-R 사용자 추론 조절 계약 (2026-11-27, 구현·검증 완료)

아래는 UI-R 도입 시점 계약이며 현행 추가 필드/전송 우선순위는 위 UI-C3를 함께 적용한다.

기본/디폴트는 기존 모델 reasoning_config·자동판별·대화 generationParameters를 보존한다. 관리자 모델 목록의 추론 허용 폼은 제거한다. 커스텀은 모델 선택 오른쪽 조절창에서 명시 선택하며 기존 권한이 있는 모델에만 요청할 수 있다. 커스텀 값은 현재 작업공간의 대화ID+모델ID별 메모리에 유지하며 새로고침/로그아웃 시 기본으로 복귀한다. 기본 추론 값은 기존 대화설정 PATCH로 저장한다. 전역 모델/다른 대화/기본 저장값을 커스텀 선택이 덮어쓰지 않는다.

job/질문수정/재생성 요청의 optional `reasoning` 및 비교 `models[].reasoning`은 `{mode,value,tokenParameter?}`다. OpenAI effort 옵션은 기존 R4 enum, Gemini level/Claude adaptive도 기존 enum; budget은0~131072(Gemini),1024~131072(Claude), NovelAI는0/1. tokenParameter는 openai-effort에서만auto/max_tokens/max_completion_tokens를 허용한다. 전송 protocol 불일치·추가키·잘못된 값은 요청 경계에서 거부하고 Claude budget은 실제 출력한도 미만이어야 한다. 모델이 실제로 해당 값을 지원하는지는 Provider가 판단하며 실패를 자동 재시도하지 않는다.

커스텀은 해당 요청의 다른 reasoning 설정과 충돌하는 sampling만 제거한 복사본을 만든다. 기본 경로·자동 제목/요약에는 전파하지 않는다. model_reasoning_snapshot/request_parameters의 기존 필드로 실제 적용값을 기록하며 DB schema는 변경하지 않는다. fingerprint에는 reasoning을 포함하여 같은 idempotency-key의 서로 다른 override를 재사용하지 못한다. A/B 비교는 모델별 설정을 따로 적용하며, 비교 창에서 바꾼 기본/커스텀 값은 해당 비교 요청에만 사용하고 대화 기본값으로 저장하지 않는다. allowed models 응답에 요청형식 기반 reasoningProtocol을 제공한다. 세부 입력과 오류는 API_SPEC UI-R을 따른다.

## R4-COMPARE — 공통 문맥 실행 (2026-11-27, 구현·검증 완료)

두 모델 비교의 상태·보존·입출력 원장은 [CHAT_STATE_SPEC.md R4-COMPARE](./CHAT_STATE_SPEC.md)다. 기존 protocol별 adapter와 R4-REASONING을 각각 적용한다. 두 runtime/파라미터를 접수 전에 검증하고, 유효 입력 예산의 최소값으로 한 번 준비한 문맥·공통 이미지 예약값·A.startedAt의 runtime 시각을 공유한다. 첫 답변은 두 번째 입력에 포함하지 않는다. 공통 한도에 맞춘 요약 결과를 공유하며 두 번째 실행에서 다시 요약할 필요가 없다. 프로토콜별 wire 구조는 달라도 같은 canonical context를 변환한다.

이미지/웹 검색 미지원 모델이 하나라도 있으면 접수 전체를 거부한다. 각 모델별 usage/출처·정규화 파라미터를 보존하고 미전송 예약만 반환한다. 실제 요약 전송 시점의 기존 quota 정책은 유지한다. 실키 Provider 호출은 이번 검증 범위 밖이며 검증 근거는 TEST_PLAN R4-08이다. 미결정 없음.

## R4-CITATIONS — 구조화 출처 (2026-11-27, 구현·검증 완료)

목적/범위: 기존 SSE protocol별 구조화 웹 출처를 원문 답변과 독립된 `citations={sources:[{url,title,provider}],truncated:boolean}`로 정규화한다. provider는 openai/anthropic/gemini protocol이다. 본문 URL을 출처로 추측하거나 Responses/Interactions adapter·crawler를 추가하지 않는다. 원본 offset은 단위/stream part 차이가 있어 inline 위치를 임의 계산하지 않고 답변 아래 번호·제목·도메인의 링크 목록을 제공한다. 원문 안의 기존 인용은 변경하지 않는다.

입력: OpenAI 호환 `choices[0].delta.annotations[].url_citation`(type=url_citation), Anthropic `content_block_delta.delta.citation`(type=citations_delta, citation.type=web_search_result_location) 및 content_block_start의 text.citations, Gemini `candidates[0].groundingMetadata.groundingChunks[].web.{uri,title}`. Gemini stream은 chunk가 증분이며 전체 source 순서를 수신 순서로 유지한다. 지원되지 않는 metadata/손상 item은 답변 생성 실패 없이 무시한다. 암호화 search payload·cited_text·HTML searchEntryPoint·검색어·raw metadata는 정규화 저장/export에 넣지 않는다.

상한/보안: 절대 HTTP(S), URL2048자 이하, userinfo/제어문자 금지. 제목 제어문자 제거·200 codepoint 이하, 누락 시 hostname. URL canonical href 완전 동일 중복은 첫 항목 유지. 메시지당24개·JSON UTF-8 16KiB 이내, 초과한 경우 truncated=true로 UI/파일에 알린다. 각 batch 최대256개만 검사하며 이후는 잘림 표시. 서로 다른 URL은 query/fragment를 임의 제거하지 않는다. 링크는 React text+안전한 href, 새창 noopener/noreferrer/referrerPolicy no-referrer. 자동 fetch/favicon/HTML 삽입 없음.

상태/저장: migration0027은 messages/chat_jobs.citations JSONB NOT NULL 기본 빈 envelope를 추가하고 기존 row내용/설정/수정시각을 재작성하지 않는다. 배열/boolean shape·개수/DB serialized24KiB CHECK. job 출처 갱신은 append와 같은 직렬 commit queue, job revision+1와 message 출처를 한 transaction에 저장한 뒤 `state` SSE의 citations로 전달한다. terminal/recover는 저장된 출처를 유지하고 GET snapshot/이전 메시지/분기/export에서 복원한다. legacy execution도 출처 수신 즉시 저장 후 event를 내보낸다. raw trace 정책은 기존과 동일하며 별도 출처 로그를 추가하지 않는다. 모델 입력에 출처 metadata를 다시 넣지 않는다.

검증:3protocol fixture·없는/중복/손상/위험URL·한글/emoji·과다/byte상한·commit/revision·취소/재시작·branch 격리·조회/export·2테마모바일/UI 안전링크. Provider 실제 호출은 제외. 미결정 없음; offset inline 배치·검색suggestion HTML·외부preview·신규adapter는 보류.

근거(2026-11-27 확인): [OpenAI Chat Completions URL citation](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/retrieve), [Anthropic web search](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool), [Anthropic citations delta](https://platform.claude.com/docs/en/api/typescript/messages), [Gemini GenerateContent grounding](https://aistudio.google.com/api-reference/generate-content). Gemini byte offset/증분 chunk 계약을 확인했으며 저장은 URL/title로 한정한다.


## R4-IMAGE — 대화 공통 이미지 예약값 (2026-11-26, 구현·검증 완료)

목적/적용: 사용자·게스트의 각 대화에 imageTokenEstimate 정수를 저장한다. 이 대화의 모든 모델·일반 생성/재생성/추후 비교에서 실제 포함 이미지 수×공통값을 문맥에서 예약한다. 실제 청구량/모델 추론량이 아니며 이미지 capability·byte 제한·출력/문맥 안전 여유는 유지한다.

기본/이행: 새 대화는4096, 범위1024~2147483647. 기존 대화는 migration0025에서 max(4096, 모든 기존 모델 image_token_estimate의 최댓값)으로 새 열만 초기화한다. 선택 모델뿐 아니라 모델 전환/과거 첨부에서도 기존 예약보다 작아지지 않게 하는 보수적 이행이다. 큰 기존값 때문에 문맥이 부족하면 사용자가 대화 설정에서 확인 후 조정한다. 기존 모델 열/값·capability·설정/대화 원문은 삭제·재작성하지 않는다. 모델의 옛 예약값은 호환 API에서 보존되지만 새 실행 계산에는 사용하지 않는다. 새 이미지 입력 checkbox는 이 값이 null이어도 직접 저장한다. Provider가 실제 이미지를 지원하는지 관리자가 확인해야 한다.

API/상태: 대화 GET/create/PATCH의 imageTokenEstimate. create 생략4096, PATCH 생략유지; null/문자열/소수/범위 밖400. 기존 소유권/CSRF/settingsRevision·활성 job409를 재사용한다. 준비된 turn은 대화 잠금 안에서 값을 읽고 job.image_token_estimate_snapshot에 저장; 실행은 해당 turn값을 고정한다. 기존 job snapshot은null로 남겨 사후 사실을 만들지 않는다. 모델 전환은 대화값을 유지한다. 템플릿 선택필드도 지원하며 미지정은 대화값 유지, 명시값만 preview/apply하고 기존 템플릿 JSON은 변경하지 않는다. 이미지 없는 제목/요약은 예약0으로 영향 없다.

검증: migration 전의 여러 모델값/null·대화/설정 보존, 새 대화 기본/범위·소유권·revision·busy, 모델 전환/게스트/템플릿 보존, 일반/재생성 snapshot, 이미지0/1/여러장과 과거 첨부·문맥 초과, UI 저장/재접속·checkbox 단독/실패복원·두 테마/모바일. R4-08 비교 통합은 해당 단계에서 추가 검증한다. 외부 Provider·실기기·운영 배포는 제외. 미결정 없음; 전 계정 일괄 덮어쓰기/파일 관리 확장은 범위 밖이다.

## R4-REASONING — 모델별 추론 capability (2026-11-26, 구현·검증 완료)

목적: 내장/호환/커스텀 모델에 관리자가 지원하는 추론 방식·값을 지정하고 대화/요약 설정·템플릿·실제 wire에 동일하게 적용한다. 기존 reasoning_config=null은 기존 자동 policy/설정을 유지한다. 모델명만으로 새 외부 모델의 실제 지원을 인증하지 않는다. 기본값 선택은 해당 추론 필드 미전송이며 명시 none/0과 구분한다.

관리자 모델 PATCH의 reasoningConfig는 null(자동 복원) 또는 아래 객체다. key 외 임의 body/header/엔진 확장 입력은 받지 않는다. source/manual 여부와 무관하며 builtin도 가능하다. sync는 값을 변경하지 않는다. protocol은 Provider template.defaultFormat을 기준으로 검사한다.

| mode | 허용 설정 | 전송과 제한 |
| --- | --- | --- |
| unsupported | mode만 | 추론 제어 필드를 선택/전송하지 않음. 모델 자체의 추론을 강제로 끄는 의미가 아님 |
| openai-effort | options: none/minimal/low/medium/high/xhigh/max 중 비어 있지 않은 중복 없는 부분집합, allowSampling:boolean, tokenParameter: auto/max_tokens/max_completion_tokens | OpenAI Chat Completions 형식에서만 reasoning_effort. allowSampling=false면 temperature/topP 금지. 출력 한도 필드는 기존 자동 또는 명시 선택으로 별칭도 지원 |
| gemini-level | options: minimal/low/medium/high 중 부분집합 | native Gemini thinkingConfig.thinkingLevel만 선택 가능 |
| gemini-budget | minimum/maximum:0~131072 정수, minimum<=maximum | native Gemini thinkingConfig.thinkingBudget. 0은 minimum=0일 때만 허용. level과 동시 전송 없음 |
| anthropic-budget | minimum/maximum:1024~131072 정수, minimum<=maximum | native Messages thinking.type=enabled/budget_tokens. 요청 budget은 max_tokens보다 작아야 함. 선택하지 않으면 미전송. sampling 동시 사용 금지. 기존 thinkingDisplay 지원 |
| anthropic-adaptive | options:low/medium/high/xhigh/max 중 부분집합 | native Messages output_config.effort + thinking.type=adaptive. effort 미설정이면 두 필드 미전송. budget 입력 없음, sampling 금지 |

숫자/enum/불명 필드·protocol 불일치는400 PROVIDER_INPUT_INVALID. 허용값은 서비스 지원 보증이 아니라 관리자의 모델 capability 설정이다. 초기 UI 제안값은 low/medium/high, budget1024~32768이며 관리자가 확인하고 저장한다. 현재 자동 profile을 일괄 재작성하지 않는다. NovelAI 기존 enable_thinking 경로는 자동 상태에서 유지한다.

보존/경합: 추가 migration의 nullable JSON만 사용하고 기존 대화 generationParameters/키/모델값은 변경하지 않는다. 관리자 capability 변경은 부모 Provider lock·활성 registry/pending/streaming job 검사 후 저장한다. job 접수는 runtime을 읽을 때의 모델 xmin을 부모 잠금 이후 재검사하여 변경 경합을409 CHAT_MODEL_CONFLICT로 거부하고 사용자에게 새로고침을 안내한다. 접수된 job에는 추론 설정 snapshot을 남기고 실행 runtime/정규화 값은 접수 당시 값을 유지한다. 완료 대화의 저장값은 그대로 보존하며 모델 정책 변경 후 유효하지 않은 명시값은 무음 누락 없이 거부/템플릿 제외 확인 경로를 따른다.

모든 경로: 관리자 GET/PATCH→사용자·게스트 allowed-model policy→대화 설정 저장/GET→템플릿 preview/apply→일반/재생성 job 및 legacy SSE→request builder, 요약 설정/실행·제목 builder가 같은 reasoningConfig를 전달한다. 추론 budget과 출력 상한을 혼동하지 않고 최종 출력값 확정 뒤 Anthropic budget 경계를 다시 검사한다. override 없는 기존 동작 회귀를 유지한다.

검증: protocol별 body fixture(미설정/none/0/범위/별칭/미지원/동시 설정), DB migration 보존·sync·busy/version 경합·snapshot, 실제 HTTP 저장/권한·템플릿, 두 테마/모바일 관리자 폼과 대화 선택/복원. 외부 Provider 실호출·운영 배포는 범위 밖. 미결정 항목 없음; 비표준 엔진별 JSON·새 protocol·개별 모델 최신 목록 자동 보증은 범위 밖이다.

공식 근거 확인2026-11-26: [OpenAI reasoning](https://developers.openai.com/api/docs/guides/reasoning)는 Chat Completions reasoning_effort와 모델별 허용값 차이를 설명한다. [Gemini GenerateContent](https://aistudio.google.com/api-reference/generate-content)는 thinkingConfig의 budget/level을 정의한다. [Claude manual thinking](https://platform.claude.com/docs/en/build-with-claude/extended-thinking)은 최소1024 및 출력 한도보다 작은 budget, [effort](https://platform.claude.com/docs/en/build-with-claude/effort)는 모델별 effort, [adaptive](https://platform.claude.com/docs/en/build-with-claude/thinking-steering-and-cost)는 adaptive 전송을 정의한다. 현행 Chat Completions/GenerateContent/Messages 범위를 유지하며 다른 API로 이전하지 않는다.

## R3-OUTPUT 사용자 결정 (2026-11-05, 구현·로컬 검증 완료)

최대 출력 토큰 미설정 시 기존 기본값 8,192와 모델 한도 처리를 유지한다. 직접 설정한 경우 그 값을 출력 예약·job snapshot·Provider 요청에 적용하며, 기존 공통 상한 8,192를 명시값에 일괄 적용하지 않는다. 아래 N08 및 기존 OUTPUT-8192 기록의 공통 상한은 이전 구현 기록이며 이 새 요구의 목표 동작이 아니다.

실제 모델 출력 한도·문맥 용량·기존 byte/timeout 제한은 무한 생성 허용으로 해석하지 않는다. 명시값을 지원할 수 없는 경우 조용히 기본값으로 바꾸지 않고 제한 이유를 표시해야 한다. 명시값은 정수1~131072로 제한하고 알려진 모델 출력 상한 초과는 CHAT_PARAMETER_INVALID(400)로 거부한다. 모델 출력 한도 null은8192 상한으로 간주하지 않으며 문맥 한도 불명은 기존16384 fallback을 유지한다. 문맥 부족 시 출력값을 줄이지 않고 기존 입력 예산 검사/요약/문맥 오류를 따른다. 요약·자동 제목의 독립 예산은 유지한다.

인수: 미설정 기존 동작, 명시값 1,024 보존, 지원 가능한 모델/문맥에서 명시값 16,384가 job와 wire body에 16,384로 유지되는지 검사한다. 모델 한도 초과·문맥 부족·한도 불명은 확정된 오류 계약대로 시험한다. 구현·fixture 시험 결과는 TEST_PLAN R3 참조. 실제 Provider별 인증 호출은 미실행이다.

## N13 응답 진단 보완 (2026-10-01, 구현·로컬 검증 완료)

streamProviderRequest의 공통 종료/실패 경계에서 본문 없는 메타데이터 진단을 남긴다. JSON parse·구조 검증·finish 검사 이전의 실패도 기록하므로 기존 onRawEvent가 실행되지 않은 경우를 진단할 수 있다. 필드·마스킹·보존·원인 코드의 기준은 ADMIN_LOGGING_SPEC.md의 N13 Provider 응답 메타데이터 진단 절이다. 원본 trace 위치/opt-in과 공개 오류·protocol 종료·usage/quota 계약은 보존한다. 로컬 fixture 이후 진단 적용 실제 Gateway 재시험의 정상 생성·SSE·usage/quota 인수도 통과했다. 기존 실패 원인은 미확정이고 다른 Provider까지 실제 호환을 검증한 것은 아니다. TEST_PLAN.md 최상단 참조.

## N08 구현 기록 (2026-10-01, 작업 트리)

- `context-budget.ts`를 본 생성·요약·제목에서 공유한다. 아래 N02의 UTF-8 직렬화 추정·고정/message overhead·출력 예약·안전 여유·이미지 비용을 적용한다. 이는 실제 tokenizer 결과가 아니며 사용량은 Provider usage 또는 unknown으로 보존한다. 출력 요청은 사용자/모델/기본 상한의 최솟값으로 정규화하고 job 시작 snapshot에도 저장한다.
- 요약은 메시지를 절단하지 않고 경계에서 분할하며 다음 호출에 직전 요약을 포함한다. 재사용은 동일 모델·prompt version 및 입력 prefix의 첫/마지막 message·개수 일치를 요구한다. 새 요약으로 바꾼 최종 본 요청이 budget을 통과해야 저장·전송한다. 최신 질문 하나도 맞지 않으면 유료 호출 없이 거부한다.
- 호출·quota·제목 정책은 `CHAT_STATE_SPEC.md` N01이 원장이다. 요약은 호출 직전 모델 가용성/목적지를 재확인하고 진행 중 15초 간격으로 모델 가용성을 검사한다. 각 보조 호출의 부분 usage를 즉시 별도 기록하며 실패·취소·재시작에서도 보존한다. 원문은 감사 로그에 넣지 않는다.
- 보조 응답의 방어적 생성 text byte 상한은 요약 16 KiB·제목 4 KiB다. token 출력 요청 상한을 대체하지 않는다. 초과·비정상 종료는 실패이고 자동 재시도하지 않는다.
- 별도 HTTP API 프로세스→승인된 사설 IP mock Provider와 격리 PostgreSQL에서 제목을 검증했다. 요약 분할·usage·quota 경합은 실DB/fixture로 검증했다(`TEST_PLAN.md` N08). 실제 Provider·Docker→실모델·브라우저 UI는 N11~N13 인수로 남는다.

## N02 Provider 종료·예산 계약 (2026-09-30, 확정·N05 parser 구현)

이 절은 N05~N08에서 구현할 모든 본 대화·요약·제목 Provider 호출의 공통 계약이다. 작업/일일 quota 정책은 CHAT_STATE_SPEC.md N01 절, 목적지 정책은 SECURITY_SPEC.md N02 절을 따른다. 현행 parser가 비정상 EOF를 성공으로 바꾸는 동작은 새 버전에서 폐기한다.

### 정상 종료와 오류

| protocol | 정상 완료 신호 | 실패로 보존할 신호 |
| --- | --- | --- |
| OpenAI Chat Completions SSE(내장·커스텀) | 첫 choice의 `finish_reason=stop`를 확인하고 이어서 `[DONE]` 수신 | `[DONE]` 없음/선행 finish 없음→`CHAT_PROVIDER_INCOMPLETE`; `length`→`CHAT_OUTPUT_LIMIT`; `content_filter`/refusal→`CHAT_PROVIDER_REFUSED`; 지원하지 않는 tool call→`CHAT_PROVIDER_RESPONSE_INVALID` |
| Anthropic Messages SSE | `message_delta.stop_reason=end_turn` 또는 `stop_sequence` 뒤 `message_stop` | `message_stop` 없음→incomplete; `max_tokens`/`model_context_window_exceeded`→output limit; `refusal`/error event→refused/Provider error |
| Gemini GenerateContent SSE | 단일 candidate `finishReason=STOP` 수신 후 stream EOF | finishReason 없음→incomplete; `MAX_TOKENS`→output limit; SAFETY/RECITATION/BLOCKLIST/PROHIBITED_CONTENT/SPII/IMAGE_SAFETY→refused; 기타 비정상 reason→response invalid |

Protocol 필드의 근거는 [OpenAI Chat API reference](https://developers.openai.com/api/reference/resources/chat), [Anthropic streaming](https://platform.claude.com/docs/en/build-with-claude/streaming), [Gemini GenerateContent reference](https://ai.google.dev/api/generate-content)다. 그 위에 적용하는 `CHAT_*` 결과 분류는 ModelNaru의 정책이다. OpenAI 호환 커스텀 서버도 같은 종료 신호를 내야 1차 지원 대상으로 판정한다.

어느 protocol이든 HTTP 비2xx, HTTP 200 내부 `error`/`type:error`, 파싱 불가 JSON, 빈 body, 잘못된 event 구조, 끝나지 않은 UTF-8/SSE block, 명시적 정상 종료 전 EOF는 성공 `done`이 아니다. 정상 종료를 받았어도 텍스트가 비어 있으면 `CHAT_EMPTY_RESPONSE`로 실패한다. 예외적으로 사전에 구현·시험된 비텍스트 결과가 없으므로 빈 답변을 완료로 저장하지 않는다. Provider가 준 부분 token usage는 실패·취소에도 원장에 보존하고 누락 값은 null/unknown으로 둔다. `done`은 parser가 위 신호를 모두 확인한 뒤 한 번만 내보낸다. 시작된 job의 오류는 부분 본문을 `failed`와 함께 저장하며 자동 재호출하지 않는다. 비밀이 담긴 upstream 오류 본문은 사용자 응답·일반 로그에 넣지 않는다.

### 입력·출력·시간 상한

- 각 모델의 적용 context window는 관리자가 검증한 `context_window`와 사용자 설정의 작은 값이다. 모델 한도가 null이면 16,384 token으로 취급한다. 모델별 실제 tokenizer가 없으므로 text estimate는 모든 system/developer/user/assistant/파일 추출문·요약문을 직렬화한 UTF-8 byte 수 + 메시지당 64 + 요청 고정 1,024를 token의 보수적 근사치로 사용한다. 이것은 정확한 과금 token이 아니며 UI에서 추정값으로 표시한다.
- 출력 예약은 선택 `maxOutputTokens`, 모델 상한, 서버 기본/공통 상한 8,192 중 가장 작은 값이다. 안전 여유는 `max(1,024, contextWindow의 10%)` token이다. `입력 추정 + 출력 예약 + 안전 여유 <= 적용 context window`가 아니면 요약을 시도하거나 `CHAT_CONTEXT_LIMIT_EXCEEDED`로 거부한다. 이미지 입력은 모델 `supportsImageInput=true`와 관리자가 검증한 `image_token_estimate`가 있을 때만 허용하고, 이미지마다 해당 값과 1,024 token 중 큰 값을 입력에 더한다. 미설정 이미지는 추측해 보내지 않고 `CHAT_IMAGE_BUDGET_UNKNOWN`으로 거부한다. 이미지 raw byte 합계는 기존 20 MiB 기본 상한을 함께 적용한다.
- 요약은 요약 모델 자체의 window/출력 예약을 별도로 계산한다. CHAT_STATE_SPEC.md N01의 호출당 12,000자·1,024 출력 token·최대 4회·각 60초를 상한으로 하되, 실제 budget에 맞는 메시지 경계에서 더 작게 분할한다. 메시지 하나가 모델 budget을 넘으면 무단 절단하지 않고 context 오류로 중단한다. 제목은 같은 계산을 거쳐 N01의 입력 2,000자·64 출력 token·15초 상한을 적용한다.
- serialized upstream 요청 body 최대 32 MiB, upstream SSE 개별 event 최대 1 MiB, upstream response 누적 최대 64 MiB, 작업 총 30분이다. **생성된 assistant 본문**은 `limits.maximumGeneratedTextBytes`의 UTF-8 byte 수(기본 2 MiB, 설정 가능 범위 64 KiB~8 MiB)를 생성·DB checkpoint·최종 message·GET 복원에 동일하게 적용한다. DB는 별도로 8 MiB 절대 상한을 둔다. chunk 처리 전에 누적 byte를 검사한다. Provider 응답 상한 또는 생성 본문 설정값을 넘으면 upstream을 취소하고 부분 출력·`CHAT_OUTPUT_LIMIT` 또는 `CHAT_PROVIDER_RESPONSE_INVALID`로 마친다. 64 MiB upstream 총량은 최대 8 MiB 본문의 JSON/SSE escaping 여유를 포함하되, 비정상적으로 많은 작은 event는 이 상한에서 먼저 중단될 수 있다. 사용자가 설정한 1~1,800초 idle timeout은 총 30분 상한을 연장하지 않는다. 연결 10초, 첫 header 30초, 모델 목록 전체 15초/5 MiB/10,000개 한도다.
- 단일 API 프로세스에서 Provider 네트워크 호출 전체 기본 3개, 주체의 활성 chat job 1개다. 요약은 자신이 속한 chat job의 슬롯을 이어 사용하고, 제목은 본 호출이 끝난 뒤 빈 슬롯에서만 시작한다. 별도 무제한 queue는 없다. SSE 구독은 job당 최대 3개·프로세스 전체 최대 30개다. 첫 outbound SSE `snapshot`은 본문 없는 메타데이터이고 전체 저장 본문은 별도 GET job 응답으로 전송한다. 서버 구독자 미전송 buffer는 `limits.maximumSsePendingBytes`(기본 256 KiB, 64 KiB~1 MiB)이고 클라이언트의 GET 대기 event buffer는 256 KiB다. 양쪽 모두 **UTF-8로 인코딩된 완성 SSE frame** byte를 센다: `id:`·`event:`·`data:` 줄, `JSON.stringify` 결과, 줄바꿈과 빈 줄 포함이다. 한 frame 상한은 `min(1 MiB, floor(min(서버 pending 설정값, 256 KiB) / 2))` byte다. 따라서 서버 설정 최솟값에서는 frame 최대 32 KiB, 기본값에서는 128 KiB다. 본문을 Unicode scalar 경계에서 나누고 각 조각을 JSON/SSE frame으로 직렬화한 **뒤** byte 길이를 검사한다. 넘으면 더 작게 나눠 다시 직렬화한다. 일반 checkpoint 하나는 frame 하나·revision 하나에 대응하고, terminal metadata와 마지막 본문 조각도 함께 직렬화해 같은 frame 상한을 지킨다. 큰 Provider chunk는 일반 checkpoint 여러 건으로 먼저 저장하여 최종 terminal 조각을 맞춘다. 빈 buffer에는 한 frame이 반드시 들어가며 이미 대기 중인 frame을 합쳐 서버/클라이언트 buffer를 넘으면 해당 구독만 닫고 GET/재구독한다. heartbeat 15초는 revision을 올리지 않는다. `request_trace`의 기존 세션당/프로세스 byte 상한도 유지한다.

이 수치는 8 GB 단일 서버의 최초 기본값이며 N13 부하 결과로 조정할 때 AI_INTEGRATION_SPEC·SERVER_CONFIG_SPEC·DEPLOYMENT_PROFILE·시험 결과를 함께 갱신한다. N05에서 `chat-streaming.ts`의 세 protocol 종료 판정, SSE/UTF-8·출력/요청/응답 byte 상한, header 30초·idle·총 30분 timeout을 구현했다. 본문 상한은 parser 입력의 `maximumGeneratedTextBytes`(미지정 시 2 MiB)로 받는다. N06/N08에서 job config snapshot·terminal transaction·부분 usage·context budget·전역 슬롯·구독 상한을 구현하고 격리 DB/HTTP로 검증했다(`TEST_PLAN.md` N06/N08). N05 fixture 통과는 실제 Provider 통신 검증을 뜻하지 않는다.

## 새 버전 생성 수명 결정 (2026-09-30, 미구현)

- 브라우저 연결 해제와 Provider 취소를 분리한다. 화면이 없어도 서버 작업은 계속 생성·저장하며 재구독은 새 Provider 요청을 만들지 않는다.
- 명시적 중지·주체/session 종료·권한 회수·실행 상한은 upstream 취소로 전달한다. 브라우저 구독 속도가 생성과 영속 저장을 막지 않게 한다.
- 재시작 후 자동 유료 재호출은 하지 않는다. 생성·요약·제목은 공통 Provider 동시성 상한을 지키며 정확한 정책은 CHAT_STATE_SPEC.md의 새 버전 절을 따른다.

## 새 버전 커스텀 Provider 범위 (2026-09-30 확정, N07 기본 호출 구현)

- 관리자 직접 주소·API 키 등록과 인증 없는 로컬 모델 연결을 새 버전에 포함한다. 기존 고정 HTTPS 전용 정책의 예외는 PROVIDER_REGISTRATION_SPEC.md와 SECURITY_SPEC.md의 새 버전 절을 따른다.
- 1차 설계안은 OpenAI 호환 Chat Completions Adapter 재사용이며 모델 조회 미지원 시 수동 ID를 제공한다. 기타 프로토콜은 미확정이다.
- 로컬 모델 추론 서버에 연결하는 기능이며 ModelNaru가 추론 엔진을 직접 설치·구동한다는 의미가 아니다. N07/N08에서 모델 조회·채팅·요약·제목은 같은 목적지 검증을 거치고 이미지 입력 budget을 적용했다. 실제 로컬 추론 엔진과 공인 HTTPS 연결은 N13에서 시험한다.

## 새 버전 자동 제목 생성 (2026-10-01, N08 API 구현)

- 지정 모델을 통한 대화 제목 자동 생성 기능을 새 버전에 포함한다.
- 실행 시점·입력 범위·실패·수동 제목 우선·중복 방지와 사용량 분리는 [채팅 상태 명세](./CHAT_STATE_SPEC.md) N01이 확정 원장이다.
- 공통 Provider parser/목적지 검증을 재사용하고 별도 제목 usage를 기록한다. 관리자 설정 API는 `API_SPEC.md` N08을 따른다. 관리자 UI는 N11에 남는다.

## 1. 목적과 참고 범위

이 문서는 `provider-manager-v1.10.0.js`의 구조를 참고하여 본 서비스의 AI 공급자 연동, 모델 동기화, 요청 형식 변환, 스트리밍 응답 처리 및 사용자별 설정 방식을 정의한다. 제공자 등록 UI와 template 규격은 [PROVIDER_REGISTRATION_SPEC.md](./PROVIDER_REGISTRATION_SPEC.md)를 따른다.

참고 파일은 RisuAI 플러그인용으로 압축된 배포 코드이며 내장 제공자 엔진과 JSON 기반 provider registry를 함께 제공한다. 본 서비스는 이 구조를 서버용으로 재구성하여 관리자가 서비스 제공자를 선택하고 API 키만 입력해 기본 사용이 가능하게 한다. LLM Gateway는 기본 제공자 중 하나이며 이를 통해 GPT, Gemini, Claude를 사용할 수 있다.

- 공급자와 모델 정보를 분리한다.
- 모델의 기능과 지원 엔드포인트를 메타데이터로 관리한다.
- 내부 공통 요청을 공급자별 요청 형식으로 변환한다.
- 공급자별 스트리밍 이벤트를 하나의 공통 응답 형식으로 정규화한다.
- 모델이 지원하는 파라미터만 화면에 표시하고 서버에서 다시 검증한다.
- 토큰 사용량, 중단 사유 및 오류를 공통 형식으로 기록한다.

## 2. 참고 파일 분석 결과

### 2.1 공급자 프로필

참고 파일은 공급자를 다음 두 종류로 구분한다.

- 내장 엔진: OpenAI, Anthropic, Google AI Studio, Gemini Express, NovelAI, Vertex AI, AWS Bedrock, GitHub Copilot
- registry template: LLM Gateway, OpenRouter, DeepSeek 등 URL·인증·지원 형식으로 정의할 수 있는 제공자

본 서비스에서는 이를 `provider template + connection + credential + model + protocol engine` 구조로 일반화한다. GitHub Copilot은 선택형 고급 제공자로만 둔다.

### 2.2 인증과 모델 조회

참고 파일은 API key, Vertex service account·access token, Bedrock API key·IAM, Copilot OAuth 자격증명을 구분한다. API 키 제공자는 provider template의 `modelListing`을 호출하고, 내장 제공자는 전용 모델 조회 함수를 사용한다.

첫 버전의 기본 흐름은 다음과 같다.

1. 관리자가 제공자를 선택하고 API 키를 입력한다.
2. 템플릿에 정의된 인증 헤더로 연결을 검증한다.
3. 모델 목록을 자동 조회한다.
4. 관리자가 사용할 모델을 선택한다.
5. 템플릿 기본 형식과 모델 기능으로 endpoint와 파라미터를 구성한다.
6. 테스트 요청에 성공한 모델만 활성화한다.

모델 응답에서는 다음 정보를 활용한다.

- 모델 ID, 이름, 버전, 공급사
- `/chat/completions`, `/responses`, `/v1/messages`, Gemini GenerateContent·Interactions 지원 여부
- 최대 입력·출력 토큰
- vision, reasoning, tool calls, structured output 지원 여부
- 허용 reasoning effort 값
- 활성화 정책 상태, preview 상태
- 과금 배수 및 premium 여부

### 2.3 요청 형식 선택

참고 파일은 모델과 설정을 기준으로 요청 형식을 다음과 같이 결정한다.

1. Anthropic 계열 모델이고 `/v1/messages`를 지원하며 Anthropic 형식 사용이 설정되어 있으면 Anthropic Messages 형식을 사용한다.
2. 그 외 모델이 `/responses`를 지원하고 Responses 형식 사용이 설정되어 있으면 OpenAI Responses 형식을 사용한다.
3. 위 조건에 해당하지 않으면 `/chat/completions` 형식을 사용한다.

본 서비스도 같은 방식의 명시적 라우팅을 사용하되 모델 이름을 정규식으로 추측하지 않는다. 관리자가 등록하거나 모델 조회 API에서 얻은 `vendor`, `supportedEndpoints`, `capabilities`를 기준으로 판단한다.

### 2.4 요청과 응답 변환

참고 파일은 세 형식 각각에 대해 독립적인 builder, parser, stream parser를 둔다.

- Anthropic Messages: `system`과 `messages`를 분리하고 이미지, thinking, cache control을 Anthropic content block으로 변환한다.
- OpenAI Chat Completions: `messages`, `image_url`, `max_tokens` 또는 `max_completion_tokens`와 모델 파라미터를 구성한다.
- OpenAI Responses: 대화 내용을 `input` item으로 변환하고 `instructions`, `reasoning`, `text.verbosity`, `max_output_tokens`를 구성한다.
- 스트리밍: SSE의 `data:` 행과 `[DONE]`을 읽고 text, thinking, usage, tool call 및 완료 사유를 누적한다.
- 비스트리밍: JSON 응답을 동일한 내부 결과 형식으로 변환한다.

본 서비스에는 이미지 생성과 도구 실행이 필요하지 않다. 이미지 입력 변환은 구현하지만 이미지 생성 요청과 tool 실행기는 구현하지 않는다. 향후 확장성을 위해 tool call 응답은 오류로 깨뜨리지 않고 메타데이터로 보존할 수 있다.

### 2.5 목표 기능 대응 원칙

`provider-manager-v1.10.0.js`의 기능은 다음 세 종류로 구분한다.

- **동일 구현:** 서버형 서비스에서도 같은 동작을 만들 수 있는 기능
- **조건부 구현:** 선택한 제공자와 모델이 지원할 때만 활성화되는 기능
- **대체 또는 비적용:** RisuAI 플러그인 런타임에만 필요한 기능

“동일하게 가져온다”는 것은 제공자 등록과 모델 설정 결과의 동등성을 뜻한다. 플러그인 저장소나 RisuAI IPC를 그대로 복제한다는 뜻은 아니다.

### 2.6 참고 파일 전체 설정 대응표

| 참고 파일 설정                            | 본 서비스 적용                                      | 권한                             |
| ----------------------------------------- | --------------------------------------------------- | -------------------------------- |
| API 키와 별칭                             | 동일 구현                                           | 관리자                           |
| 복수 키·순차 회전                         | 조건부 구현, 동일 제공자 복수 키 등록 시            | 관리자                           |
| HTTP 429 시 키 회전                       | 조건부 구현                                         | 관리자                           |
| 스트리밍                                  | 동일 구현                                           | 사용자 또는 관리자 기본값        |
| thinking 표시                             | 조건부 구현                                         | 사용자                           |
| 모든 응답을 받은 뒤 한 번에 표시          | 동일 구현                                           | 사용자                           |
| 스트리밍 수신 글자·속도 표시              | 동일 구현                                           | 사용자                           |
| 플로팅 상태 창                            | 채팅 화면의 선택형 상태 패널로 동일 구현            | 사용자                           |
| Anthropic/OpenAI/Responses 형식 선택      | 조건부 구현                                         | 관리자 기본값과 사용자 고급 설정 |
| Claude adaptive thinking                  | 조건부 구현                                         | 사용자                           |
| Claude thinking 숨김                      | 조건부 구현                                         | 사용자                           |
| thinking budget                           | 조건부 구현                                         | 사용자                           |
| OpenAI instructions 사용                  | 조건부 구현                                         | 사용자                           |
| detailed reasoning summary                | 조건부 구현                                         | 사용자                           |
| OpenAI reasoning effort                   | 조건부 구현                                         | 사용자                           |
| Gemini thinking 단계                      | reasoning effort에 대응하여 조건부 구현             | 사용자                           |
| verbosity                                 | 조건부 구현                                         | 사용자                           |
| temperature, top_p                        | 조건부 구현                                         | 사용자                           |
| frequency/presence penalty                | 조건부 구현                                         | 사용자                           |
| system·assistant·all 캐시 범위            | 제공자 캐시 지원 시 조건부 구현                     | 관리자 또는 사용자 고급 설정     |
| thinking signature·encrypted content 복원 | 응답이 해당 값을 제공할 때 조건부 구현              | 서버 내부 기능                   |
| thinking 저장 위치·복원 개수·최대 기록 수 | 조건부 구현                                         | 관리자                           |
| 모델별 effort 제한 보정                   | 동일 구현하되 우회 옵션은 관리자만 사용             | 관리자                           |
| API 오류에서 부분 응답 복구               | `partial_failed` 상태로 안전하게 대체 구현          | 관리자 정책                      |
| AbortSignal 무시                          | 비적용, 사용자 취소는 항상 upstream에 전달          | 해당 없음                        |
| OpenCode·VSCode·CLI 시뮬레이션            | Copilot 제공자를 활성화할 때만 내부 사용            | 서버 내부 기능                   |
| Copilot internal 요청                     | Copilot 제공자 활성화 시에만 조건부 구현            | 서버 내부 기능                   |
| 세션 ID 자동 재생성                       | 제공자가 요구하는 경우 내부 구현                    | 서버 내부 기능                   |
| Assignment Context                        | 비적용                                              | 해당 없음                        |
| custom·RisuAI·Yumi 프록시                 | 공개 프록시는 제외하고 검증된 서버 프록시로 대체    | 관리자                           |
| 자동 제목 요청 모사                       | 모사는 비적용, 일반 제목 생성은 향후 선택 기능      | 해당 없음                        |
| Machine ID·Device ID                      | 비적용                                              | 해당 없음                        |
| 요청 로그 저장·최대 개수                  | 동일 구현하되 민감정보 마스킹                       | 관리자                           |
| 모델 목록 조회·캐시·숨김                  | 동일 구현                                           | 관리자                           |
| 모델 정책·preview·과금 배수 표시          | 제공자가 제공할 때 조건부 구현                      | 관리자                           |
| 사용량·잔액 표시                          | provider template의 usage API가 있을 때 조건부 구현 | 관리자                           |
| IPC                                       | 비적용, 서버 내부 서비스 인터페이스로 대체          | 해당 없음                        |

## 3. 목표 아키텍처

```text
사용자 웹 화면
    -> 채팅 API 및 권한 검사
    -> 공통 ChatRequest 생성
    -> 모델 라우터
    -> Provider Connection
    -> Protocol Engine
       ├─ OpenAI Chat Completions
       ├─ OpenAI Responses
       ├─ Anthropic Messages
       └─ Gemini GenerateContent
    -> 선택한 외부 AI 서비스
    -> 공급자별 Parser / Stream Parser
    -> 공통 ChatEvent
    -> 브라우저 SSE 스트림
```

프론트엔드는 공급자별 API 형식을 알지 못한다. 서버의 공통 채팅 API만 호출하고, 인증키 선택·요청 변환·응답 해석은 모두 서버에서 처리한다.

## 4. 공급자 어댑터 계약

각 공급자 어댑터는 다음 인터페이스를 구현한다.

```ts
interface ProviderAdapter {
  validateCredential(credentialId: string): Promise<CredentialStatus>;
  discoverModels(credentialId: string): Promise<DiscoveredModel[]>;
  buildRequest(input: NormalizedChatRequest): Promise<UpstreamRequest>;
  parseResponse(response: unknown): NormalizedChatResult;
  parseStream(stream: ReadableStream<Uint8Array>): AsyncIterable<ChatEvent>;
  normalizeError(status: number, body: unknown): ProviderError;
}
```

어댑터는 상태를 가능한 한 갖지 않도록 하고 모델 캐시와 요청 상태는 별도 서버 서비스에 보관한다. 웹 서버를 여러 대 실행해도 일관되게 동작해야 하므로 장기 상태를 프로세스 메모리에만 의존하지 않는다.

## 5. 공통 데이터 형식

### 5.1 내부 채팅 요청

```ts
type NormalizedChatRequest = {
  requestId: string;
  userId: string;
  conversationId: string;
  providerId: string;
  credentialId: string;
  modelId: string;
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    text: string;
    images?: Array<{
      mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
      data: Uint8Array;
    }>;
  }>;
  parameters: {
    stream: boolean;
    maxOutputTokens?: number;
    temperature?: number;
    topP?: number;
    frequencyPenalty?: number;
    presencePenalty?: number;
    reasoningEffort?:
      'none' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max';
    thinkingBudget?: number;
    verbosity?: 'low' | 'medium' | 'high';
  };
  abortSignal?: AbortSignal;
};
```

### 5.2 브라우저 스트림 이벤트

서버와 브라우저 사이에는 SSE를 사용한다.

```ts
type ChatEvent =
  | { type: 'start'; messageId: string; modelId: string }
  | { type: 'thinking_delta'; text: string }
  | { type: 'text_delta'; text: string }
  | {
      type: 'usage';
      inputTokens?: number;
      outputTokens?: number;
      cachedInputTokens?: number;
      reasoningTokens?: number;
    }
  | { type: 'done'; stopReason?: string; durationMs: number }
  | { type: 'error'; code: string; message: string; retryable: boolean };
```

thinking 원문은 모델과 공급자가 제공하는 경우에만 전달한다. 관리자가 thinking 표시를 금지한 모델에서는 저장하거나 브라우저에 전송하지 않는다.

## 6. 데이터베이스 명세

이 절의 `ai_*` 이름은 AI 계층에서 사용하는 논리 개념명이다. 실제 물리 테이블은 [PROVIDER_REGISTRATION_SPEC.md](./PROVIDER_REGISTRATION_SPEC.md)의 `provider_templates`, `provider_connections`, `provider_credentials`, `provider_models`를 기준으로 하며 같은 데이터를 담는 `ai_*` 테이블을 중복 생성하지 않는다. `model_parameter_policies`와 `provider_model_cache`는 상세 DB 설계에서 해당 물리 테이블을 참조한다.

### 6.1 `ai_providers`

- `id`
- `name`
- `template_id`: `llm-gateway`, `openai`, `anthropic`, `google` 등
- `base_url`
- `auth_type`: `api_key`, `bearer_token`, `vertex`, `bedrock`, `copilot_oauth`
- `default_request_format`: `auto`, `openai_chat`, `openai_responses`, `anthropic_messages`, `gemini_generate_content`, `gemini_interactions`
- `enabled`
- `connect_timeout_ms`
- `response_timeout_ms`
- `created_at`, `updated_at`

### 6.2 `ai_credentials`

- `id`, `provider_id`
- `alias`
- `encrypted_secret`
- `secret_key_version`
- `status`: `active`, `invalid`, `disabled`
- `last_validated_at`
- `last_error_code`
- `rotation_order`

인증값은 애플리케이션 암호화 키로 암호화한다. 복호화된 값은 요청 직전에만 메모리에 두고 로그, 오류 응답 및 브라우저에 포함하지 않는다.

### 6.3 `ai_models`

- `id`, `provider_id`
- `upstream_model_id`
- `display_name`, `vendor`, `version`
- `supported_endpoints` JSON
- `capabilities` JSON
- `max_input_tokens`, `max_output_tokens`
- `allowed_reasoning_efforts` JSON
- `billing_multiplier`, `is_premium`, `is_preview`
- `upstream_policy_state`
- `enabled`
- `discovered_at`, `updated_at`

`capabilities`에는 최소한 `text`, `vision`, `reasoning`, `streaming`, `toolCalls`, `structuredOutputs`를 저장한다.

### 6.4 `model_parameter_policies`

- `model_id`
- `parameter_name`
- `supported`
- `user_editable`
- `default_value` JSON
- `minimum_value`, `maximum_value`
- `allowed_values` JSON

### 6.5 `provider_model_cache`

- `provider_id`
- `payload` JSON
- `fetched_at`
- `expires_at`
- `last_sync_status`

모델 동기화 실패 시 마지막 정상 캐시는 보존하되 새 사용자 권한 부여에는 관리자 확인을 요구한다.

## 7. 관리자 설정 화면

### 7.1 공급자 등록

관리자는 다음 순서로 공급자를 등록한다.

1. 공급자 유형을 선택한다.
2. 표시 이름과 API 기본 URL을 입력한다.
3. 인증 방식과 인증값을 등록한다.
4. 연결 테스트를 수행한다.
5. 모델 목록을 동기화하거나 모델을 수동 등록한다.
6. 모델별 기능과 제한을 확인·수정한다.
7. 사용자별 모델 권한을 부여한다.

API 기본 URL은 `https`만 허용하고 허용 도메인 또는 관리자의 명시적 승인 정책을 적용한다. 리디렉션 후 목적지에도 SSRF 검사를 반복한다.

### 7.2 제공자 간편 등록

관리자 화면은 제공자 카탈로그, 연결 이름과 API 키를 우선 표시한다. 등록 시 연결 테스트와 모델 조회를 실행하고 모델별 기본 endpoint와 기능을 자동 구성한다. API 키는 등록 후 마스킹하며 다시 전체 값을 보여주지 않는다.

고급 설정에서는 기본 URL, 모델 조회 경로, 요청 형식, 커스텀 필드, 캐시, 재시도와 사용량 API를 제공자 template 범위에서 조정한다. Vertex AI, Bedrock과 Copilot은 전용 자격증명 폼을 사용한다.

### 7.3 모델 동기화

- 관리자가 수동으로 “모델 새로고침”을 실행할 수 있다.
- 선택적으로 정기 동기화 작업을 실행한다.
- 새 모델은 기본 비활성화하거나 관리자 승인 후 공개한다.
- 사라진 모델은 즉시 삭제하지 않고 `unavailable` 상태로 변경한다.
- 모델 메타데이터 변경 내역을 감사 로그로 남긴다.
- 동일 표시 이름의 모델이 여러 개면 vendor와 version을 함께 표시한다.

원격 provider registry를 실행 중에 그대로 신뢰하지 않는다. 검수된 template snapshot과 각 제공자의 모델 조회 결과를 사용하고, template 변경은 관리자 승인 후 반영한다.

### 7.4 인증키 회전

공급자에 여러 인증키가 있을 때 다음 정책 중 하나를 선택한다.

- `disabled`: 지정한 기본 키만 사용
- `round_robin`: 요청마다 다음 활성 키 사용
- `on_rate_limit`: HTTP 429일 때만 다음 활성 키로 한 번씩 재시도

회전은 동일 공급자 내에서만 수행한다. 인증 실패인 401·403에서는 자동으로 다른 키를 무한 시도하지 않고 해당 키 상태를 점검 대상으로 표시한다. 키마다 사용량 제한이 다를 수 있으므로 어떤 키를 사용했는지 내부 ID만 기록한다.

## 8. 사용자 모델 설정

### 8.1 공통 설정

| 설정              | 기본 정책                                              |
| ----------------- | ------------------------------------------------------ |
| 스트리밍          | 켜짐                                                   |
| 최대 출력 토큰    | 모델 최대값 이하에서 관리자 설정값 사용                |
| temperature       | 모델 지원 시 0~2, 공급자 제한이 더 작으면 그 제한 적용 |
| top_p             | 모델 지원 시 0~1                                       |
| frequency penalty | 모델 지원 범위 적용                                    |
| presence penalty  | 모델 지원 범위 적용                                    |

### 8.2 추론 모델 설정

- `reasoningEffort`: 모델 메타데이터의 허용값만 선택한다.
- `thinkingBudget`: Anthropic 형식과 지원 모델에서만 표시한다.
- `verbosity`: 지원되는 OpenAI 계열 모델에서만 표시한다.
- reasoning 또는 thinking을 활성화해 temperature·top_p와 함께 쓸 수 없으면 해당 항목을 숨기지 않고 비활성 상태와 이유를 표시하며 서버 요청에서는 제거한다.
- 관리자가 모델별 기본값, 최댓값과 사용자 변경 가능 여부를 정한다.

참고 파일은 일부 지원 여부를 모델 ID 패턴으로 보정하지만, 본 서비스는 모델 메타데이터와 관리자 정책을 우선한다. 메타데이터가 없는 경우 안전한 최소 기능만 활성화한다.

### 8.3 설정 저장 단위

설정 우선순위는 다음과 같다.

1. 서버의 절대 안전 제한
2. 공급자 제한
3. 모델 제한
4. 관리자가 정한 사용자별 제한
5. 대화방별 사용자 설정
6. 모델 기본값

사용자 설정은 대화 UUID별 `defaultProviderModelId`, `generationParameters`, `responseTimeoutSeconds`로 저장하여 같은 대화를 다시 열었을 때 복원한다. 동일한 제목의 대화도 설정을 공유하지 않는다. 모델을 변경하면 지원되지 않는 기존 파라미터는 제거하고 변경 사실을 화면에 알린다. 각 assistant 메시지에는 대화 기본값과 별개로 실제 호출 모델과 정규화된 요청 파라미터 snapshot을 저장한다. 응답 타임아웃은 Provider 생성 파라미터가 아니라 서버 실행 설정이므로 upstream body에는 포함하지 않는다.

### 8.4 system prompt와 컨텍스트 설정

- system prompt는 사용자가 대화방별로 작성·수정한다.
- 이전 대화 범위는 완료된 user-assistant 턴 수로 지정하며 `0`은 현재 활성 분기 전체를 뜻한다.
- 컨텍스트 토큰 목표값은 기본 100,000이며 사용자가 대화방별로 변경할 수 있다.
- 적용 한도는 `min(사용자 설정값, 모델 최대 입력 토큰, 서버 안전 한도)`이다.
- 답변 재생성은 부모 메시지를 공유하는 별도 분기로 저장하고 선택된 활성 분기만 컨텍스트로 전송한다.
- 모델을 변경해도 system prompt, 활성 분기와 첨부 설정을 유지한다.

컨텍스트가 적용 한도를 넘으면 관리자가 지정한 요약 모델과 프롬프트로 가장 오래된 구간부터 요약한다. 요약은 별도 `context_summaries` 레코드로 저장하고 원본 메시지는 유지한다. 요약 결과에는 포함한 최초·최종 메시지 ID와 사용한 모델·프롬프트 버전을 기록하여 중복 요약을 방지한다.

관리자 요약 설정과 일반 채팅은 `provider-manager-v1.10.0.js`에서 확인한 동일한 중앙 parameter policy를 사용한다. 각 항목은 용도 설명, Provider 기본 동작, `직접 설정` 체크박스와 설정 입력을 항상 같은 위치에 표시하며 빈 입력을 기본값의 의미로 사용하지 않는다. 최대 출력은 관리자 설정과 모델 상한 중 작은 값으로 제한한다. 모델·prompt·parameter 설정을 저장할 때 version을 증가시켜 설정이 다른 기존 요약을 재사용하지 않는다.

- OpenAI 호환 일반 모델: `temperature`, `topP`, frequency·presence penalty, seed, stop sequence
- GPT-5·o 계열 추론 모델: 기존 sampling 항목과 `reasoningEffort`, `verbosity`를 함께 표시한다. reasoning effort를 직접 설정한 동안 상호 배타적인 temperature·topP는 비활성화하고 요청에서 제거하며 `max_completion_tokens`를 사용한다.
- Anthropic: temperature 상한 1, `topP`, `topK`, stop sequence, thinking budget·표시, output effort. thinking이 활성화되면 상호 배타적인 sampling 값을 제거
- Gemini: `temperature`, `topP`, `topK`, frequency·presence penalty, seed, stop sequence, thinking budget·level
- NovelAI: OpenAI 호환 sampling에 `topK`와 thinking budget을 추가
- Vertex AI, Bedrock, Copilot: 모델 계열과 실제 route에 따라 Anthropic·Gemini·OpenAI 정책을 선택
- 나머지 registry template Provider: 명시적 override가 없으면 OpenAI 호환 정책을 사용

현재 tokenizer가 없는 모델도 일관되게 보호하기 위해 system prompt와 메시지 본문의 Unicode 문자 수를 1문자당 최대 1 token으로 보수적으로 계산한다. 최근 컨텍스트는 적용 한도의 약 55% 안에서 보존하고 나머지 오래된 prefix를 요약한다. 활성 경로에 기존 요약의 최종 메시지가 포함되고 요약 모델·프롬프트 버전이 같으면 해당 요약 뒤의 메시지만 붙여 재사용한다.

요약 모델이 비활성화되었거나 요청에 실패하면 원본을 무단 절단하지 않고 본 요청을 중단한다. 사용자에게 컨텍스트 범위를 줄이거나 다시 시도하도록 안내한다.

이 단계는 시간순으로 오래된 구간을 압축하는 방식이며 요약을 근거로 원본 메시지를 검색해 재삽입하지 않는다. 따라서 embedding이나 vector database는 필요하지 않다. 향후 대화·문서 전체에서 관련 원문을 검색하는 RAG를 도입할 때 embedding을 별도 기능으로 추가한다.

## 9. 요청 처리 흐름

1. 관리자 생성 사용자 또는 유효한 격리 게스트 session과 CSRF 보호를 확인한다.
2. 대화방의 `user_id` 또는 `guest_id` 소유권을 확인한다.
3. 해당 주체가 모델을 사용할 권한이 있는지 확인한다.
4. 첨부파일 소유권, 형식, 크기와 모델의 vision 지원 여부를 확인한다.
5. 파라미터를 모델 정책과 사용자 정책에 맞춰 검증·정규화한다.
6. 선택된 메시지 분기와 사용자가 지정한 이전 턴 범위를 불러온다.
7. 예상 토큰이 적용 한도를 넘으면 지정된 모델과 프롬프트로 오래된 구간을 요약한다.
8. 사용자·모델 또는 게스트 session·모델·전체 게스트의 일일 호출 제한을 DB transaction으로 확인하고 1회를 예약한다.
9. 선택한 제공자의 활성 자격증명 또는 키 그룹을 선택한다.
10. 모델 메타데이터에 따라 요청 형식을 선택한다.
11. provider connection과 protocol engine이 외부 요청을 만든다.
12. 외부 응답을 공통 이벤트로 변환하여 브라우저에 스트리밍한다.
13. 사용자가 중단하면 서버의 upstream 요청도 `AbortController`로 취소한다.
14. 최종 텍스트, 사용량, 처리 시간, 중단 사유와 오류 코드를 저장한다.

게스트 주체와 일일 호출 집계의 상세 규칙은 [GUEST_ACCESS_SPEC.md](./GUEST_ACCESS_SPEC.md)를 따른다. 한도는 upstream 전송 직전에 원자적으로 예약하고 이미 전송한 요청이 실패·취소돼도 반환하지 않는다.

## 10. 형식별 변환 규칙

### 10.1 OpenAI Chat Completions

- 엔드포인트: `/chat/completions`
- 대화는 `messages` 배열로 변환한다.
- 이미지는 user 메시지의 `image_url` content로 변환한다.
- Provider 요청 JSON은 호출당 한 번만 직렬화하며, 전송 기록과 실제 fetch가 같은 준비된 요청을 사용한다.
- GPT-5·o 계열처럼 필요한 모델에는 `max_completion_tokens`, 그 외에는 `max_tokens`를 사용하되 모델 설정에서 명시적으로 선택할 수 있게 한다.
- 스트리밍 시 사용량을 받을 수 있으면 `stream_options.include_usage`를 활성화한다.

### 10.2 OpenAI Responses

- 엔드포인트: `/responses`
- 대화는 `input` item 배열로 변환한다.
- 선두 system 메시지는 공급자가 지원하면 `instructions`로 분리한다.
- 최대 출력은 `max_output_tokens`로 전달한다.
- 추론은 `reasoning.effort`, 출력 길이 성향은 `text.verbosity`로 전달한다.
- 서버 저장을 강제하지 않도록 기본적으로 `store: false`를 사용한다.

### 10.3 Anthropic Messages

- 엔드포인트: `/v1/messages`
- 선두 system 메시지를 `system`으로 분리한다.
- user와 assistant 역할이 번갈아야 하는 공급자 제약을 정규화한다.
- 이미지는 base64 source block으로 변환한다.
- `thinkingBudget > 0`이면 지원 모델에서 thinking 설정을 구성한다.
- thinking 사용 시 공급자 제약에 따라 temperature와 top_k를 제거한다.

### 10.4 Gemini GenerateContent

- 이 형식은 `provider-manager-v1.10.0.js` 호환과 기존 Gemini endpoint 지원을 위해 유지한다. Google이 최신 기능에 권장하는 Interactions API와 형식이 다르므로 template version을 바꾸면서 기존 connection을 자동 전환하지 않는다.
- 엔드포인트는 제공자 template과 API 버전에 따라 `models/{model}:generateContent` 또는 `models/{model}:streamGenerateContent`를 사용한다.
- system 메시지는 지원 API에서 `systemInstruction`으로 분리하고, 나머지 대화는 `contents`의 `user`·`model` role로 변환한다.
- 텍스트는 `parts[].text`, 이미지는 MIME type과 base64 data를 가진 `inlineData` part로 변환한다.
- `temperature`, `topP`, 최대 출력 토큰 등은 지원되는 항목만 `generationConfig`로 전달한다.
- Gemini의 safety setting과 thinking 설정은 model capability와 관리자 정책에 선언된 경우에만 전달하며 사용자 임의 필드는 허용하지 않는다.
- 스트리밍 응답의 candidate별 text part를 `text_delta`로 변환하고 finish reason, prompt feedback와 block 사유를 표준 오류·완료 상태로 정규화한다.
- `usageMetadata`가 제공되면 prompt, candidate, cached content 및 전체 token을 공통 usage 필드로 변환한다.
- candidate가 safety 정책으로 차단되거나 text가 없으면 빈 성공 응답으로 저장하지 않고 명시적인 차단 또는 오류 상태로 기록한다.

## 11. 텍스트 파일, PDF 및 이미지 연결

- 지원 텍스트 확장자는 `.txt`, `.md`, `.markdown`, `.json`, `.jsonl`, `.csv`, `.tsv`, `.log`, `.xml`, `.yaml`, `.yml` 및 요구사항에 정의된 일반 소스 코드 확장자이다.
- UTF-8·UTF-16·CP949를 감지하며 바이너리 데이터가 포함된 파일은 거부한다.
- 텍스트 파일과 PDF 본문은 서버에서 추출한 뒤 사용자 메시지에 문서명, 페이지 또는 구간 표시와 함께 삽입한다.
- 파일당 최대 10MB, 메시지당 최대 10개, PDF당 최대 100페이지를 적용한다.
- 원본 파일과 추출 데이터를 모두 저장하며 기본 30일 후 삭제한다. 관리자는 기본 보관 기간을 변경할 수 있다.
- 첨부별 `includeInFutureTurns` 값을 저장하여 후속 메시지 포함 여부를 사용자가 선택할 수 있게 한다.
- 이미지 이해는 모델의 `capabilities.vision`이 참일 때만 허용한다.
- 공급자별 이미지 표현은 어댑터가 OpenAI `image_url`, Responses `input_image`, Anthropic image block 또는 Gemini inline data part로 변환한다.
- 추출 텍스트와 이미지를 포함한 전체 예상 입력량이 모델의 최대 입력 토큰을 넘으면 요청 전에 사용자에게 알린다.
- 현재 요청에 포함할 이미지 원본 합계는 설정 상한을 먼저 검사한다. 전송 기록용 요청은 직렬화된 JSON을 다시 parse하지 않고 요청 builder가 만든 이미지 제거 사본을 사용한다.
- 이미지 생성 엔드포인트와 관련 파라미터는 등록하거나 호출하지 않는다.

## 12. 스트리밍 및 취소

- upstream이 SSE를 지원하면 서버가 이벤트를 한 줄씩 증분 해석한다.
- 불완전한 UTF-8 문자와 여러 청크에 걸친 JSON을 버퍼링한다.
- `[DONE]`, 공급자별 완료 이벤트 또는 연결 종료를 완료 조건으로 처리한다.
- text와 thinking을 별도 채널로 정규화한다.
- usage가 마지막 이벤트에서만 오는 경우 완료 직전에 별도 usage 이벤트를 보낸다.
- 사용자가 중단하면 upstream 연결도 취소하고 메시지를 `cancelled` 상태로 저장한다.
- 연결 오류가 발생했을 때 받은 일부 문장은 자동으로 성공 처리하지 않는다. `partial_failed` 상태로 저장하고 사용자에게 재시도 여부를 보여준다.

## 13. 오류와 재시도 정책

| 상황                  | 처리                                                 |
| --------------------- | ---------------------------------------------------- |
| 400                   | 파라미터 또는 요청 형식 오류로 기록, 재시도 안 함    |
| 401·403               | 인증키 상태 점검 표시, 사용자에게 일반화된 오류 제공 |
| 404                   | 모델·엔드포인트 동기화 필요 표시                     |
| 408·네트워크 시간초과 | 멱등성이 보장되는 조건에서 제한 재시도               |
| 429                   | `on_rate_limit` 정책이면 다음 키로 제한 재시도       |
| 5xx                   | 짧은 지수 백오프로 제한 재시도                       |
| 사용자 취소           | 재시도하지 않고 `cancelled` 저장                     |

최대 시도 횟수와 총 시간 제한을 둔다. 오류 응답의 API 키, 토큰, 내부 헤더 및 외부 응답 전문은 사용자에게 노출하지 않는다.

## 14. 로그 및 사용량

로그 저장, 관리자 조회 화면, 보관 기간과 민감정보 마스킹의 상세 기준은 [ADMIN_LOGGING_SPEC.md](./ADMIN_LOGGING_SPEC.md)를 따른다.

다음 항목을 저장한다.

- 요청 ID, 사용자 ID, 대화방 ID
- 공급자, 모델, 인증키 내부 ID
- 요청 형식과 스트리밍 여부
- 입력·출력·캐시·추론 토큰
- 처리 시간, HTTP 상태, 완료 사유
- 재시도 횟수와 표준화된 오류 코드

기본 로그에는 system prompt, 전체 대화, 첨부파일 본문, Authorization 헤더와 원본 응답을 기록하지 않는다. 문제 분석용 원본 로그가 필요하면 관리자만 제한된 기간 동안 별도로 활성화하며 민감정보를 마스킹한다.

## 15. 구현 모듈 제안

```text
src/server/ai/
  adapters/
    provider-registry.ts
    vertex-ai.ts
    aws-bedrock.ts
    github-copilot.ts
  builders/
    openai-chat.ts
    openai-responses.ts
    anthropic-messages.ts
    gemini-generate-content.ts
  parsers/
    openai-chat.ts
    openai-responses.ts
    anthropic-messages.ts
    gemini-generate-content.ts
    sse.ts
  model-router.ts
  context-builder.ts
  summarization-service.ts
  parameter-policy.ts
  credential-service.ts
  model-cache.ts
  usage-service.ts
  types.ts
```

builder와 parser는 공급자 인증이나 데이터베이스에 직접 접근하지 않는 순수 함수 중심으로 작성한다. 형식별 fixture를 사용해 스트림 청크 분할, usage 집계 및 오류 응답을 단위 테스트한다.

## 16. 제외하거나 수정할 참고 파일 동작

다음 동작은 참고 파일에 존재하더라도 본 서비스에 그대로 적용하지 않는다.

- 외부 공개 프록시 및 제3자 업데이트 서버 의존
- 브라우저 또는 플러그인 저장소에 인증 토큰 보관
- 사용자가 API 키와 원본 요청 로그를 볼 수 있는 UI
- AbortSignal을 무시하는 호환성 옵션
- 오류 상태인데 일부 텍스트가 있다는 이유로 성공 처리
- 모델 ID 정규식만으로 기능을 확정하는 방식
- 임의 엔드포인트와 임의 헤더를 일반 사용자에게 입력받는 기능
- 사용자 동의 없이 내부 thinking 내용을 장기 저장하는 기능
- 불필요한 자동 제목 생성 요청과 클라이언트 행동 모사

## 17. 단계별 구현 범위

### 1단계

- 공통 요청·응답 타입
- OpenAI Chat Completions builder/parser
- OpenAI Responses builder/parser
- Anthropic Messages builder/parser
- SSE 스트리밍과 취소
- 제공자 카탈로그와 API 키 기반 간편 등록
- LLM Gateway, OpenAI, Anthropic, Google AI Studio template
- Provider 카탈로그는 OpenAI, Anthropic, Google AI Studio, Vertex AI를 상단에 고정하고 나머지를 표시 이름 알파벳순으로 정렬
- 채팅·파일 처리 구현과 검증이 끝날 때까지 신규 Provider adapter 추가 보류
- 사용자별 모델 권한과 파라미터 정책
- 지정된 텍스트 파일, 텍스트 PDF, 이미지 입력과 보관 정책
- system prompt, 이전 턴 범위, 100,000토큰 기본 한도
- 컨텍스트 요약과 답변 분기

### 2단계

- `/models` 동기화 및 모델 기능 표시
- 제한된 키 회전
- thinking 및 usage 정규화
- 캐시와 thinking signature 복원
- 관리자 대화 본문 열람

### 3단계

- 사용자별 비용·사용량 한도
- 대용량 문서 처리와 RAG
- Gemini Interactions API protocol engine과 기존 GenerateContent connection의 수동 migration

## 18. 인수 조건

- 프론트엔드 코드를 변경하지 않고 새 공급자 어댑터를 추가할 수 있다.
- 모델이 지원하는 엔드포인트에 따라 올바른 요청 형식이 선택된다.
- Provider가 전혀 지원하지 않는 파라미터는 표시하지 않는다. 선택한 기능과 충돌해 일시적으로 적용할 수 없는 기존 파라미터는 숨기지 않고 비활성 상태와 이유를 표시하며 서버도 요청에서 제거한다.
- 이미지 입력은 vision 모델에서만 가능하며 이미지 생성 요청은 존재하지 않는다.
- 세 가지 응답 형식이 동일한 `ChatEvent`로 브라우저에 전달된다.
- 스트리밍 중단 시 upstream 요청도 취소된다.
- 429 키 회전은 설정된 최대 횟수를 넘지 않는다.
- 제공자 API 키와 클라우드 자격증명이 브라우저, 일반 로그 및 오류 메시지에 노출되지 않는다.
- 모델 동기화 실패 시 기존 승인 모델은 보존되고 관리자에게 오류가 표시된다.

현재 OpenAI Chat Completions 호환, Anthropic Messages와 Gemini GenerateContent SSE adapter, 공통 text·usage·done·error event, 메시지 최종 상태 저장, upstream 취소, 답변 재생성 분기, 자동 컨텍스트 요약과 이미지 입력 변환이 구현됐다. 이미지는 각각 OpenAI `image_url`, Anthropic base64 image block, Gemini `inline_data`로 변환한다. 실제 credential 기반 protocol별 이미지 smoke test와 Responses API는 후속 검증·구현 범위다.

- 사용자별 모델 권한과 파라미터 제한이 서버에서 강제된다.

## 19. 구현 전 확정 사항

1. 1차 기본 노출 제공자 목록
2. 원격 provider registry 업데이트 승인 절차
3. Vertex AI, Bedrock, Copilot의 1차 포함 여부
4. 모델 자동 동기화 주기
5. thinking, 캐시 및 reasoning signature 저장 정책
6. 복수 API 키와 키 회전 기본 활성화 여부
7. 수동 provider template 허용 범위
8. 관리자가 등록할 수 있는 제공자 도메인 정책

## 20. Registry Provider 실행 범위와 채팅 기본값

- 2026-07-23 기준 Provider Manager 원격 registry의 32개 API template은 모델 조회 또는 고정 모델 snapshot을 통해 등록할 수 있다.
- 모든 registry template의 기본 채팅 protocol은 해당 template의 OpenAI 호환 `formats.openai` endpoint다.
- 원격 registry를 실행 중 자동 반영하지 않는다. 검수한 snapshot만 배포 코드에 포함한다.
- 일반 채팅의 초기 Temperature 직접 설정값은 `1.0`이며, 선택 모델의 parameter policy가 허용할 때만 요청에 포함한다.
- 자동 요약은 관리자 전역 설정을 별도로 사용하므로 일반 채팅의 Temperature와 값을 공유하지 않는다.
- GPT-5·o 계열 추론 모델처럼 sampling 값을 거부하는 모델은 Temperature·Top P 입력을 화면에 비활성 상태로 남기고 요청에서는 제거한다.

## 21. AI 스트림 런타임 안전 기준

- Provider 연결은 호출자의 취소 신호와 별도로 대화별 1~1,800초 idle timeout을 적용하며 기본값은 120초다.
- 정상 chunk를 받을 때마다 idle timeout을 다시 시작하고 초과 시 `CHAT_PROVIDER_TIMEOUT`으로 종료한다.
- 구분자가 완성되지 않은 단일 SSE 이벤트는 최대 1MiB까지만 버퍼링한다.
- 한도를 넘은 응답은 `CHAT_PROVIDER_RESPONSE_INVALID`, timeout은 재시도 가능한 Provider network 오류로 정규화한다.
- 브라우저 SSE parser도 미완성 이벤트를 최대 1MiB까지만 유지한다.
- Provider 오류 후 DB 상태 저장이나 요청 추적 종료가 실패해도 나머지 종료 절차와 브라우저 오류 전달을 계속 시도한다.
- 브라우저로 보내는 `response.write()`가 `false`를 반환하면 Provider event 소비를 중단하고 Node writable의 `drain`을 기다린다.
- `drain` 대기 중 연결이 닫히면 대기 Promise를 즉시 거부하고 기존 연결 취소 절차를 실행한다.
- Provider 모델 목록 응답은 body stream을 읽는 동안 5MiB를 검사하며 초과
  즉시 reader와 upstream 요청을 중단한다. JSON parse는 상한 안에서 수신을
  완료한 뒤 한 번만 수행한다.
- 모델 목록 원소는 최대 10,000개로 제한해 작은 항목이 매우 많이 포함된
  응답의 정규화·정렬 CPU와 heap 사용량을 제한한다.
# 모델별 Provider 웹 검색과 호출 시각 (2026-08-10)

- 관리자는 `provider_models.supports_web_search`로 실제 웹 검색이 가능한 모델만 명시적으로 허용한다.
- 사용자는 허용 모델을 선택한 대화에서 `web_search_enabled`를 켤 수 있다. 기본값은 `false`이다.
- 실행 시 두 플래그가 모두 참이어야 검색 도구를 전송한다. 모델 변경으로 조건이 깨지면 호출은 `CHAT_WEB_SEARCH_MODEL_UNSUPPORTED`로 거부한다.
- Anthropic은 `web_search_20250305`, Gemini는 `google_search`, LLM Gateway는 게이트웨이 계약의 `web_search: true`로 변환한다.
- OpenAI 공식 연결은 현재 Chat Completions 어댑터를 사용하므로 Responses API 기반 웹 검색을 제공하지 않는다. Responses 어댑터 도입 전에는 검색 능력을 허용하지 않는다.
- 모든 Provider 호출 직전에 저장된 시스템 프롬프트의 사본에 현재 UTC 시각을 ISO 8601로 덧붙인다. DB의 시스템 프롬프트 원문은 변경하지 않는다.
- 검색 결과의 정확성과 최신성은 Provider에 의존한다. 검색 사용 여부와 전체 요청 본문은 기존 세션 한정 요청 추적 정책의 적용을 받는다.
