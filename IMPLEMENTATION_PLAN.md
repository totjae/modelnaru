# ModelNaru 새 버전 실행 계획

## 대화 목록·파라미터 운영 반영 (2026-12-01)

메인이 beed119 기준에서 아래 밀도 조정의 Web 제품 파일 2개, 관련 시험·문서만 반영한다. Linux Web 이미지 빌드, 활성 작업 확인, 새 백업과 격리 복구, 원본 행·보호 파일 대조를 순서대로 통과한 뒤 Web을 교체한다. 운영 HTTPS와 임시 계정 UI, 배포 자산으로 제목·아이콘과 파라미터 입력을 재검증한다. 교체 오류 시 직전 Web 이미지를 복귀시키며 API·DB 교체와 마이그레이션은 범위 밖이다.

## 대화 목록과 생성 파라미터 밀도 조정 (2026-12-01)

선행 기준은 운영 반영된 UI-LC와 UI-DF다. 메인이 먼저 styles.css에서 대화 제목의 가용 폭을 늘리고 고정·삭제 아이콘을 우측 하단에 배치한다. 긴 제목의 말줄임, 44px 클릭 영역, 키보드·고정·삭제 취소를 검증한 뒤 다음 항목을 시작한다. 두 번째는 styles.css와 provider-parameter-fields.tsx의 대화 설정 전용 표시를 조정한다. 접힌 높이, 안내 펼침, 직접 설정, 저장값과 생성 잠금을 확인한다. 관련 Web 회귀 시험과 설계·시험·현황 문서만 함께 갱신한다. 완료 범위는 로컬 UI이며 기존 데이터와 운영 배포는 별개다.

## UI-DFD 운영 배포 계약 (2026-12-01, 완료)

사용자가 UI-DF 완료 후 서버 반영·검증을 승인했다. 메인이 기존 UI-LC/UI-MC 및 UI-DF 제품 변경을 함께 배포한다. 기준은 WEB_UI_SPEC/DESIGN_SYSTEM UI-LC/UI-MC/UI-DF, TEST_PLAN의 로컬 게이트, DEPLOYMENT_RUNBOOK의 기존 Web 전용 백업/복구 절차다. 확인된 서버 baseline은 0f42ea808d32204e845fcaf38abc6842644d3bf5, Web f2ad25a/API c978f24, 4서비스 healthy다.

제품 변경 범위는 apps/web/app의 styles.css, chat-workspace.tsx, chat-workspace-menu.tsx, chat-template-manager.tsx, custom-provider-form.tsx, custom-model-form.tsx, provider-parameter-fields.tsx 7개다. 이미 검증된 n10/r3 시험·조사 자료·관련 문서도 보존하여 릴리스에 기록한다. 새 일회성 scripts/deploy-ui-df.py와 scripts/ui-df-deployment-browser.mjs, tmp/ui-df-deploy-20261201의 시험/전송 자료, PLAN/STATUS/TEST_PLAN/HANDOFF/WEB_UI_SPEC/UI_UX_AUDIT/DEPLOYMENT_RUNBOOK 기록만 추가 허용한다. API/DB/의존성/배포 설정·실제 설정값은 변경하지 않는다. 일반 운영 명령은 기존 그대로라 README 변경은 불필요하다.

순서: 변경 범위/로컬 게이트 확인 → 명시한 파일만 commit → 소스 전용 archive/bundle을 서버 새 /tmp/modelnaru-ui-deploy-df-20261201에 전송·해시 검증 → 운영을 유지하며 Linux Web 빌드 → 유휴/maintenance lock·앱 일시 정지 → 새 비공개 백업 및 격리 복구·원본 행/파일 검증 → Web만 교체 → 원래 API/Gateway 재개 → 임시 시험 계정/local mock으로 실제 HTTPS 로그인·대화·설정·내보내기·비교/UI 검사 → 배포 자산+모의 API의 집중 147기록과 R3/비교/N10 회귀 → 데이터/설정·컨테이너·migration·로그/HTTPS 대조 → 임시 자원 정리·문서 동기화. 각 gate 종료 후 다음 단계로 진행한다.

백업·이전 Web rollback image·private 검증 state를 서버에 보존한다. 비밀값/원본 데이터는 로컬로 가져오거나 출력하지 않는다. 시험 계정 자격증명만 브라우저 프로세스 메모리에서 사용하고 종료 후 삭제한다. 실제 유료 Provider 호출은 하지 않는다. 유휴 아님/예상 밖 변경/백업·복구·보존 실패 시 교체를 중단한다. 교체 실패 시 이전 Web image만 복귀하고 실제 DB를 덮어쓰지 않는다. 사용자 활동이 사후 대조와 충돌하면 구분해 조사하며 되돌리지 않는다. 기존 DF-X1 대비 1종은 명시된 후속 항목으로 유지하고 새 위반은 허용하지 않는다. 완료 조건은 전 gate 통과 및 운영 적용 결과/한계 기록이다.

최종 결과: 모든 배포 게이트를 종료했다. 제품 1bf0e81의 Web만 교체했고 실제 UI 70상태 + 배포 자산/모의 API 355상태를 확인했다. 추가 대비 관찰 DF-X2는 소프트 파일 추가 버튼 호버 4.48:1이며, 배포 전 CSS와 현재 CSS의 일반/호버 색·합성 배경·감사 결과가 같음을 별도 재현해 기존 결함으로 분리했다. 기준값이나 원본 감사 결과는 바꾸지 않았고 helper는 이 정확한 1건과 비교 증거만 기록한다. 기능·데이터 회귀와는 별도이며 UI_UX_AUDIT UI-DFD가 후속 원장이다. 처음 집계 경로가 로컬 결과를 가리킨 부분을 배포 전용 경로로 고쳤고, 기본 N10 두 테마 56상태 대신 기존 로컬 검사와 같은 4테마 98상태로 최종 검증했다. 중간 결과는 합계에서 제외한다.

전송/시험 자원 정리, 새 백업·rollback·private 증거 보존, 원본 조사 자료 178개 해시 확인까지 완료했다. 제품 이후 변경은 이 결과 문서 및 verify의 기존 결함 분류뿐이며 Web을 다시 빌드하지 않는다. 상세 실측·한계는 TEST_PLAN UI-DFD, 실행/복구는 DEPLOYMENT_RUNBOOK UI-DFD를 따른다.

## UI-DF 조사된 UI 개선의 순차 구현 (2026-12-01, 완료·운영 미반영)

사용자가 UI-DV의5항목과 이전 BA-03 대화 설정 정리를 모두 구현하되 한 항목 구현→검증이 종료된 이후 다음 항목을 시작하도록 승인했다. 메인이 직접 수행한다. 선행 기준은 UI_UX_AUDIT UI-DV/UI-BA, DESIGN_SYSTEM 현행 공통 토큰, WEB_UI_SPEC UI-DF다. UI-LC/UI-MC와 기존 문서/미커밋 결과를 보존하며 UI-DR dated snapshot을 덮어쓰지 않는다.

| 단계 | 범위·허용 제품 파일 | 검증 게이트 |
| --- | --- | --- |
| 1 | BA-01: styles.css의 웹 검색 안내 행 축소 방지 | Web build/형식 +4테마×1440/390의 내용 포함·설정 스크롤/고정 하단/생성 잠금 |
| 2 | DV-01: chat-template-manager.tsx/custom-provider-form.tsx의 공통 banner 연결, styles.css 관리자 상태 글자색 | build/형식 +성공/실패/긴 문구의4테마×두 폭 여백·대비·role/aria-live |
| 3 | DV-02: custom-model-form.tsx/styles.css의 설명 독립 행·저장/취소 동작 묶음 | build/형식 +4테마×두 폭 정렬·44px +모의 수정/취소/저장·실패 초안 보존 |
| 4 | DV-03: styles.css의 커스텀 Provider submit 늘어남 방지 | build/형식 +4테마×두 폭×목적지/인증 조합44px·입력 비겹침·수정 폼 취소 |
| 5 | BA-02: styles.css 내보내기 직계 margin 정리 | build/형식 +4테마×두 폭 치수·긴 안내/오류·다운로드/닫기/포커스 |
| 6 | BA-03: provider-parameter-fields.tsx/chat-workspace.tsx/styles.css의 대화 설정 전용 접힌 안내·미설정 입력 숨김 | build/타입/lint/관련 단위시험 +4테마×두 폭 레이아웃·펼침·설정/해제/저장·기존값/0/문자열/정책 잠금·템플릿/비교/요약 기존 UI 보존 |

각 게이트의 성공 기록을 TEST_PLAN/STATUS에 남긴 후 다음 제품 변경을 시작한다. 실패 시 해당 단계만 수정·재검증하고 원인/미검증을 기록한다. 각 단계의 tmp/ui-dark-fixes-20261201 모의 하네스·실제 캡처/JSON과 문서 DESIGN_SYSTEM/WEB_UI_SPEC/PLAN/STATUS/TEST_PLAN/UI_UX_AUDIT/HANDOFF를 허용한다. 단계6의 의미 있는 회귀는 기존 provider-parameter-fields.test.ts 또는 정식 브라우저 하네스 범위에 추가할 수 있다. API/DB/의존성/lockfile/배포 설정·실데이터/운영 서버는 변경하지 않는다. HA-01~03/HC-01 제외, 배포는 별도 요청 대상이다.

5단계 검증 중 필수 보완: 다운로드 중 disabled 버튼의 blur가 상위 details를 닫아 실패 알림을 숨기는 기존 문제가 재현됐다(dialog.open=true/details.open=false/active=BODY). 오류 후 재시도 인수를 완료하기 위해 chat-workspace-menu.tsx의 blur 닫기만 수정 허용한다. 열린 dialog를 자식으로 가진 동안에는 메뉴를 blur로 닫지 않고, dialog 종료 후 기존 바깥 클릭/Escape/포커스 동작은 유지한다. 정식 r3-browser.mjs에 실패 후 재시도 회귀 검증을 추가할 수 있다.

완료:1→6 순서의 구현/검증을 모두 종료했다(TEST_PLAN UI-DF).6단계의 최소 회귀는 정식r3-browser.mjs에 미설정 숨김·설명 토글 후 저장값 보존을 추가하고 기존 파라미터 변환51시험과비교/요약/템플릿 표시를 검증했다. 제품/문서 결과와새 이미지 자료를 검토하며 운영/실데이터는 변경하지 않는다. 다른 테마의 기존 비활성 배지 대비DF-X1은 이번6개 범위와 별도다.

## UI-DV 다크 조사 자료의 어색한 UI 재검증 (2026-12-01, 완료·미수정)

사용자 요청은 UI-DR에서 관찰한 차이 중 실제 어색함/결함인지 검증하고 결과를 보고하는 것이다. 메인이 UI_DARK_REFERENCE/dated snapshot, DESIGN_SYSTEM 현행 dark, UI_UX_AUDIT UI-BA를 기준으로 정적 자료→실제 캡처 육안 검토→의심 항목의 일반 데스크톱1440×900/모바일390×844 재현·실측 순서로 진행한다. 역할별 의도된 차이, 개선 제안, 재현된 결함을 구분한다.

허용 변경은 본 계획과 UI_UX_AUDIT/TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF의 조사 기록이다. tmp/ui-dark-validation-20261201에 로컬 fixture/측정/실제 PNG를, 승인된 시각화 폴더에 주석 자료를 생성한다. 제품/정식 시험/의존성/빌드·운영 설정/기존 데이터/서버는 수정하지 않고 UI-DR dated snapshot과 기존 미커밋 변경을 보존한다. 기존 build+loopback 가짜 API만 사용한다. HA-01~03 극단 비율과 HC-01은 보류한다. 완료 조건은 의심 항목의 실제 재현 여부·치수/출처·검증 한계와 수정 여부를 문서 및 사용자에게 명시하고 제품 해시 보존을 확인하는 것이다. 검증 실패 시 하네스와 제품 원인을 분리하며 자동 수정/배포하지 않는다.

완료:2하네스18측정/20최종 성공 캡처로 신규 DV-01~03과 기존 BA-01/02를 검증했다. 역할별 차이/모바일 정상 배치를 구분했고 실제 캡처 주석 이미지·보고서를 저장했다. 결과 원장은 UI_UX_AUDIT UI-DV, 검증/한계는 TEST_PLAN UI-DV다. 제품 및 dated snapshot 보존을 확인하고 구현·배포는 하지 않는다.

## UI-DR 다크 테마 전체 요소 기준 자료 (2026-12-01, 조사·자료화 완료)

사용자가 개선 구현 전에 버튼/아이콘/텍스트박스 등을 포함한 전체 UI를 다크 테마만 조사해 향후 테마 개선 자료로 보관하도록 요청했다. 메인이 기존 UI-LC/UI-MC 미커밋 로컬본을 보존한다. 기준은 HANDOFF UI-BA, DESIGN_SYSTEM의 현행 dark/공통 구성요소, WEB_UI_SPEC의 화면/상태이며 폐기된 midnight 기록은 적용하지 않는다. 범위는 사용자/관리자 로그인·TOTP·게스트·대화/첨부/메시지/선택/비교/설정과 관리자 전체 메뉴, 공통 컨트롤/글꼴/색/크기/간격/상태다.

허용 수정은 AGENTS 문서 색인, IMPLEMENTATION_PLAN/STATUS/TEST_PLAN/HANDOFF/UI_UX_AUDIT의 조사 기록이다. 신규 UI_DARK_REFERENCE.md와 docs/ui-dark-reference/2026-12-01의 실제 캡처·정적/실측 inventory·HTML 열람 자료, tmp/ui-dark-reference-20261201의 로컬 fixture/수집·검증 스크립트, 승인된 시각화 폴더의 대표 PNG 생성을 허용한다. 제품/정식 시험/의존성/빌드·운영 설정·기존 데이터/설정·서버 변경/배포는 금지한다. 실API/키/사용자 데이터를 쓰지 않고 기존 production build+loopback fixture를 사용한다.

순서: 정적 TSX/CSS/화면 목록과 보존 해시→다크 전용 화면/상태 캡처·계산값 수집→누락 기능/요소와 상호작용 상태 보충→현행 값/차이/제안·미검증 구분→검색 가능한 기준 자료와 대표 이미지→링크/JSON/가독성/제품 보존 검사. 완료 조건은 모든 기능 화면·요소 계열의 출처/치수/색/상태/대표 캡처를 연결하고, 동적 데이터의 모든 조합을 검증했다고 주장하지 않으며 미도달 상태를 표시하는 것이다. 실패는 조사 하네스와 제품 문제를 구분해 기록하고 실제 UI는 수정하지 않는다.

완료: UI_DARK_REFERENCE.md를 AGENTS에 등록하고 docs/ui-dark-reference/2026-12-01에 독립 열람 HTML/대표 PNG·163실제 캡처·14,804관찰·1,130스타일/상태 패턴·47변수·40TSX/1,382JSX/144button/17아이콘 소스 색인을 저장했다.6개 소스 전용 클래스와 의미/미검증 상태를 명시했다. 전체 제품·정식 시험 보존과 JSON/CSV/링크/브라우저 열람을 확인하며 실제 UI 수정·배포는 하지 않는다. 다음은 자료를 바탕으로 사용자가 선택할 테마 개선 범위다.

## UI-BA 박스 비율 실측·이미지 조사 (2026-12-01, 조사 완료·제안 미적용)

사용자가 다른 박스의 비율을 조사해 이해할 수 있는 이미지로 보여달라고 요청했다. 메인이 현재 UI-LC/UI-MC 로컬 수정본과 기존 디자인 기준을 바탕으로 대화 화면의 카드/입력창·모델/추론/템플릿·비교·설정/확인창을 실측한다. 가짜 API만 사용하는 기존 브라우저 하네스를 재사용하며 실제 사용자 데이터/운영 서버에 접근하지 않는다. 구현/배포 요청이 아니므로 제품/테스트·설정·기존 미커밋 변경을 수정하지 않는다.

허용 생성은 tmp/ui-box-audit-20261201의 계측/실제 캡처·도표 렌더러, 승인된 대화 시각화 폴더의 최종 PNG다. 문서 PLAN/UI_UX_AUDIT/TEST_PLAN/STATUS/HANDOFF에 적용 버전/측정 조건·추천과 미적용 상태를 기록한다. 순서는 기준/대상 확인→같은 viewport/배율 실제 캡처·실측→과도한 여백/적정 영역 구분→한국어 치수/추천 주석 이미지→육안/원본 보존 확인이다. 완료는 사용자에게 보이는 실측 이미지와 근거가 있는 우선순위 제안이며 자동 UI 수정/배포하지 않는다.

완료: dark1440×900/390×844의26상태·기본28/보충3캡처·최종 주석 PNG2장. 제품/테스트4파일 해시 보존. 결과 원장은 UI_UX_AUDIT UI-BA이며 BA-01 안내 행 넘침, BA-02 내보내기 중복 여백, BA-03 설정 정보 축소 제안을 기록했다. 임시 DOM 시안은 제품에 반영하지 않았다. 검증/한계는 TEST_PLAN UI-BA, 다음은 사용자 피드백이다.

## UI-MC 대화 더보기 메뉴 폭 축소 (2026-12-01, 로컬 구현·검증 완료)

사용자가 첨부한 내보내기/테마/로그아웃 메뉴가 넓다고 지적해 소폭 축소를 요청했다. 메인이 UI-LC 미커밋 변경을 보존한다. 수정 허용은 apps/web/app/styles.css의 .workspace-menu-panel 최대 폭280→240px 한 곳이다. 기준은 DESIGN_SYSTEM/WEB_UI_SPEC UI-MC. 계정 메뉴의 기존 width100% override와 버튼44px·내부 padding12px/gap8px·모바일12px 제한·닫기/포커스/내보내기/테마·초안을 보존한다. API/DB/데이터/설정·TSX·의존성·배포·HA/HC 보류 변경 금지. 문서 DESIGN_SYSTEM/WEB_UI_SPEC/PLAN/STATUS/TEST_PLAN/HANDOFF와 tmp/ui-menu-compact-20261201 검증 자료만 추가 허용한다.

순서: 계약→CSS 한 줄→형식/Web build→4테마/320·390·768·1440의 실제 메뉴 폭·가로 잘림/44px·계정 메뉴 보존·테마/닫기/포커스/내보내기 확인→문서. 실패 시 수정 후 검증하며 완료는 로컬 구현/검증이다. 운영 반영은 별도 요청 대상이다.

검증 중 추가 확인:768px의 기존 계정 메뉴는 width100% override 때문에 이번 폭 변경의 영향을 받지 않지만, 내부 테마 줄이 줄바꿈 불가여서 가로로 넘친다. 동일 .workspace-menu-panel .theme-control-inline에 flex-wrap:wrap 한 속성 추가를 허용한다. 계정 메뉴 외곽 폭/위치는 유지하고 부족한 경우에만 선택 필드를 다음 줄로 보낸다. 이 경계를 그대로 검증하며 기준을 완화하지 않는다.

완료: 최대 폭240px와 테마 줄 wrap 두 CSS 속성만 변경했다. Web build/타입·CSS 형식,4테마×4폭×상단/계정32상태의 디자인·가로 잘림/44px·테마/초안·내보내기 열기·Escape/포커스·바깥 클릭을 검증했다. UI-LC의 기존 미커밋 결과를 보존했으며 운영 접근/배포 없음. 상세는 TEST_PLAN UI-MC다.

## UI-LC 대화 목록 카드 높이 축소 (2026-12-01, 로컬 구현·검증 완료)

사용자가 한 줄 제목의 대화 목록 카드가 너무 높다고 지적해 축소를 요청했다. 메인이 UI-TBFD 배포 후 clean 상태에서 시작한다. 기준은 DESIGN_SYSTEM UI-LC/WEB_UI_SPEC UI-LC이며 원인은 제목44px+메타/아이콘44px+padding16px+border2px의106px 카드다. 제목과 메타를 선택 버튼 안의 왼쪽 정보 묶음으로 배치하고 오른쪽 고정/삭제44px 버튼을 한 행에 정렬하여 기본 높이를62px로 줄인다.

허용 수정은 apps/web/app/chat-workspace.tsx의 목록 카드 내부 마크업/접근 가능한 이름, styles.css의 해당 카드 grid/선택 버튼 정렬, apps/web/test/n10-browser.mjs의 카드 높이 인수값뿐이다. 문서 DESIGN_SYSTEM/WEB_UI_SPEC/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF 갱신, tmp/ui-list-compact-20261201 검증 자료 생성을 허용한다. 제목 한 줄/전체 title·메타 설명·44px 클릭영역·선택/고정/삭제 확인·스크롤/테마/초안/데이터·설정은 보존한다. API/DB/테마 색상/다른 화면·의존성/배포 및 HA-01~03/HC-01 변경 금지.

순서: 계약→최소 마크업/CSS·기존 높이 인수 갱신→형식/lint·Web build→4테마/일반 모바일·데스크톱의 높이/긴 제목·조작영역/비겹침·선택/고정/삭제 취소·초안 보존→문서 기록. 실패 시 원인 수정 후 재검증하며 완료는 로컬 구현/검증이다. 운영 배포는 별도 요청 대상이다.

완료: 메타를 선택 버튼 안으로 옮기고 한 행 grid로 바꿔106→62px(약42% 축소)를 확인했다.44px 조작영역·접근 가능한 제목/메타·기존 핸들러 보존. Web build/타입·형식/lint,4테마 N10 회귀98상태와 목록을 연 집중20상태(320/390/768/1024/1440)의 디자인/높이·비겹침·초안/선택/고정/삭제 취소·모바일 복귀 통과. 결과/한계는 TEST_PLAN UI-LC. 운영 접근/배포 없이 로컬 완료다.

## UI-TBFD 안내 여백·관리자 버튼 운영 배포 (2026-12-01, 완료)

사용자가 기존 데이터/설정을 유지하는 배포·사전 백업·사후 검증을 승인했다. 메인이 운영 baseline a7faed2 clean/Web cd16a29·API c978f24와4서비스healthy·여유104GB를 읽기 확인했다. 선행 계약은 WEB_UI_SPEC UI-TB/TBF, 배포 기준은 DEPLOYMENT_RUNBOOK UI-TD와 기존 백업 명세다. 제품 변경은 apps/web/app/styles.css·provider-diagnostics.tsx·admin-log-viewer.tsx3개로 고정한다. 기존 미커밋 문서를 포함해 release로 기록하고 API/DB/migration/의존성/환경·설정/키는 변경하지 않는다.

허용 생성 scripts/deploy-ui-buttons.py 및 scripts/ui-buttons-deployment-browser.mjs는 기존 Web 전용 배포/실제 임시 사용자 검증을 새 baseline과 경로로 재사용한다. 허용 임시 범위는 로컬 tmp/ui-buttons-deploy-20261201, 서버 /tmp/modelnaru-ui-deploy-buttons-20261201 및 저장소 tmp/ui-buttons-deploy-20261201이다. 문서 PLAN/STATUS/TEST_PLAN/HANDOFF/DEPLOYMENT_RUNBOOK/README/UI_UX_AUDIT 갱신을 허용한다. 코드 전용 Git archive/bundle을 승인된 서버에 직접 전송하며 GitHub에는 전송하지 않는다.

순차 gate: release·전송 해시 확인→서비스 유지 상태 Linux Web build→유휴 확인/일시 정지→새 DB·첨부·설정·키 백업 및 별도 복구 시험→원본 전체행/보호파일/첨부·API/DB container/28migration 대조→Web만 교체/healthy·TLS→임시 계정+local mock의 실제 API/UI·배포 자산의6버튼/안내 여백 검사→시험 자원 정리 및 보존/로그/공개HTTP 최종 대조→결과 기록. 각 단계 실패 시 다음 단계로 진행하지 않으며 Web 전환 실패 시 이전 image로 복구한다. 완료 기준은 백업 복구와 기능·데이터/설정 보존 검증 완료이고 실기기/유료 Provider·HA-01~03/HC-01은 제외한다. 원본 데이터나 비밀값을 로컬로 복사하지 않는다.

완료: Web f2ad25a668fc5875bf6a13db33a3566b28a5ad4a 배포, API c978f24/image/container 유지. 새 backup-20261201T032838Z-5affb4e1 격리복구33테이블·credential·첨부6, 전환 전 원본32테이블 전체행/사후 중요8테이블·보호파일6/첨부6·28migration·API/DB container 보존 통과. 실제 API mock5/유료0·실제 UI62+배포 자산65감사 위반0·기본 버튼 후보0·안내16px·공개HTTP/TLS/4서비스healthy·치명/미처리 오류0 검증. staging/시험 자격증명·임시container를 정리하고 새 백업/rollback/서버 증거를 보존했다. 이후 문서만 직접 bundle/ff-only로 동기화하며 새 배포를 실행하지 않는다. 결과/한계는 TEST_PLAN UI-TBFD다.

## UI-TBF 관리자 기본 버튼6개 수정 (2026-12-01, 로컬 구현·검증 완료)

사용자가 UI-TB에서 확인한6개 기본 버튼 수정을 승인했다. 메인이 원인/기준을 확인하고 구현·검증한다. 기준은 UI_UX_AUDIT TB-01/02, DESIGN_SYSTEM의 Primary/Secondary·44px·포커스 규칙, WEB_UI_SPEC UI-TBF다. 선행 UI-TB 안내 여백과 기존 미커밋 문서를 보존한다. 제품 수정 허용은 apps/web/app/provider-diagnostics.tsx의 반복 진단 button class, admin-log-viewer.tsx의 페이지 이동 button class, styles.css의 기존 보조/Primary 스타일 연결과 관련 상태 규칙이다. API/DB/요청·권한·비용 확인/페이지 로직·테마값·의존성·배포 변경 금지. 문서 WEB_UI_SPEC/UI_UX_AUDIT/TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF 갱신과 tmp/ui-buttons-fix-20261201 검증 자료 생성을 허용한다.

순서: 계약→기존 스타일 연결→범위 형식/lint·Web build→4테마/320·390·768·1440의 기본·hover·focus·disabled/진단·조회·페이지 이동 fixture 검증→문서/보존 확인. 실패 시 수정 후 동일 검증을 통과해야 완료한다. 완료는6개에서 기본 스킨이 제거되고 기존 동작을 보존한 로컬 결과이며 운영 배포는 별도다. 극단 비율/HA-01~03/HC-01은 계속 제외한다.

완료: 진단/페이지 이동의5개 버튼에 quiet-button을 연결하고 로그 조회에 기존 Primary 크기/테두리·관리자 accent 채움을 적용했다. 비활성 보조 버튼의 hover를 제외하고 해당 진단/페이지 이동 비활성 표현을 연결했다. Web build/타입·제품 형식/TSX lint,4테마×4폭 및 활성 전환49상태/53캡처의 디자인/기본 스킨 검사·fixture 동작을 통과했다. 결과는 TEST_PLAN UI-TBF. 이전 안내 여백 및 미커밋 작업 보존, 운영 미반영이다.

## UI-TB 운영 기본 버튼 검사·안내 여백 수정 (2026-12-01, 검사/로컬 수정 완료)

추가 사용자 피드백: 생성 중 설정 잠금 안내 문구의 왼쪽 여백 누락을 이 작업에서 수정한다. 추가 허용 파일은 apps/web/app/styles.css의 해당 안내 선택자 한 곳과 WEB_UI_SPEC이다. 기존 settings-modal-body와 같은16px 좌우 여백을 적용하며 role=status·생성 중 비활성화·초안·버튼 동작은 보존한다. 운영 자산으로 누락을 재현한 후 로컬 수정/build·4테마/320·390·768·1440 확인을 순서대로 수행한다. 기본 버튼 조사에서 발견된 다른 항목의 수정/운영 재배포는 이번 추가 요청에 포함되지 않는다.

사용자가 전체 UI를 검증하며 기본 브라우저 스타일로 남은 버튼을 확인하도록 요청했다. 운영 HEAD a7faed2/Web cd16a29·API c978f24 healthy와 로컬 clean을 확인했다. 메인이 운영 Web 자산에 loopback fixture를 연결해 사용자/로그인/관리자/게스트/비교·일반 모바일·4개 명시 테마를 검사한다. 실제 사용자 데이터·계정/키·운영 API 쓰기·유료 호출·배포 및 제품 수정은 제외한다. HA-01~03 극단 비율과 HC-01 보류는 유지한다.

허용 생성은 tmp/ui-buttons-audit-20261201의 기존 하네스 사본·버튼 CSS 적용/계산값 수집기·증거다. 갱신 문서는 UI_UX_AUDIT/TEST_PLAN/IMPLEMENTATION_STATUS/IMPLEMENTATION_PLAN/HANDOFF. 시각 기준은 DESIGN_SYSTEM/WEB_UI_SPEC이며 단계는 배포 버전/범위 확인→정적 버튼 위치 조사→기존 전체 흐름+버튼 기본 스타일 계측→의심 항목 육안/재현 대조→결과/한계 기록이다. appearance:auto만으로 오류 판정하지 않으며 작성된 배경/테두리 CSS와 실제 브라우저 기본값을 함께 대조한다. 미완료 흐름은 원인과 미검증 범위를 명시하고 통과로 집계하지 않는다. 완료는 확인된 기본 버튼의 위치/근거 또는 검증 범위 내 미발견 결과이며 자동 수정/재배포하지 않는다.

완료: 운영 자산+격리 fixture의 4개 전체 하네스에서 671상태를 검사하고 기본 버튼6개를 확인했다. 해당6개는 조사 결과로 남겼으며 수정하지 않았다. 추가 요청한 안내 문구는 CSS 선택자 한 곳에만 여백을 적용했다. 운영16상태에서 좌측0px를 재현하고 로컬 build 후 동일16상태에서 본문과 같은16px 정렬·줄바꿈·생성 중 비활성화를 확인했다. 범위/원인은 UI_UX_AUDIT UI-TB, 실제 검증과 한계는 TEST_PLAN UI-TB다. 운영 배포는 수행하지 않았다.

## UI-TD 두 신규 테마 운영 배포 (2026-12-01, 완료)

사용자가 남은 페이퍼/소프트 테마를 포함한 개선사항의 운영 배포·사전 백업·사후 검증을 승인했다. 서버 mihoservice_server /home/totquf4171/modelnaru-git의 HEAD0ec71ddc40a4100e9490dac8bc4ed798ec659f7b clean·Web92581ad/API c978f24·4서비스healthy를 읽기 확인했다. 메인이 배포/검증을 수행한다. 기준은 WEB_UI_SPEC UI-HB/HR/T3/T4R, DESIGN_SYSTEM UI-T3/T4R, 기존 DEPLOYMENT_RUNBOOK UI-HD 및 백업 명세다.

제품 허용 변경은 apps/web/app의 chat-workspace-menu.tsx/chat-workspace.tsx/layout.tsx/styles.css/theme-toggle.tsx/theme.ts/themes.css 7개다. 기존 미커밋 검사/문서도 함께 버전으로 고정하되 API/DB/migration/의존성/런타임 설정/운영 자격증명은 변경하지 않는다. 허용 생성 scripts/deploy-ui-themes.py 및 scripts/ui-themes-deployment-browser.mjs(기존 Web 전용 배포와 실제 임시 계정 검증을 새 baseline/테마 범위로 갱신), tmp/ui-themes-deploy-20261201 검증 자료. 문서 PLAN/STATUS/HANDOFF/TEST_PLAN/DEPLOYMENT_RUNBOOK/README를 갱신한다. GitHub 전송 없이 승인된 운영 서버로 코드 전용 archive/bundle을 직접 전송한다.

순서/gate: 변경 범위·기존51시험/build 확인→release 고정/해시 검증→운영을 유지한 Linux Web image build→유휴 확인/앱 일시 정지→새 DB/첨부/설정/키 백업 및 별도 DB 복구 검증→32테이블·보호파일/첨부·28migration·API/DB container 대조→Web만 교체→health/HTTP/TLS→임시 계정과 로컬 mock Provider로 실제 API/화면(기존2+신규2테마) 검증→배포 자산/모의API 신규2테마 회귀→임시 fixture 정리·보존 재확인·문서. 한 gate 실패 시 다음 단계로 진행하지 않는다. 배포 실패는 보존한 Web image로 복구하고 실제 DB를 덮어쓰지 않는다.

완료 조건은 사전 백업/격리복구·새2테마/폐기테마 비노출·실제 로그인/대화/설정·모바일320/390·서버4서비스·데이터/설정 보존과 임시 자원 정리다. API의 유료 Provider 호출은 하지 않으며 HA-01~03/HC-01 보류 및 실기기/보조기술 한계를 유지한다. 백업/rollback image/비밀값 없는 검증 기록은 보존한다.

완료: Web cd16a297ecfa60989f50cc2fb453d5aebb91da0d 배포/API c978f24 유지. 새 backup-20261130T162026Z-c5cb8a41의33테이블/자격증명/첨부6 격리복구, 전환 전32테이블 전체행 및 사후 중요8테이블·보호파일6/첨부6/API·DB container/28migration 보존 통과. 실제 UI62/배포자산305감사 위반0·실제 API mock5/유료0·HTTPS/health/로그 통과. 기존 R3의 dark 전용 캡처 조건을 신규2테마에도 적용해 최종94상태를 확인했다. 시험 자격증명·fixture·build/restore/smoke container·전송 소스 정리, 백업/rollback/증거 보존. 결과/한계는 TEST_PLAN UI-TD, 실행/복구는 DEPLOYMENT_RUNBOOK UI-TD. 제품 이후 문서와 검증 집계 수정만 직접 bundle/ff-only 동기화한다.

## UI-T4R 포커스 폐기 (2026-12-01, 로컬 완료)

사용자가 UI-T4 콘셉트를 폐기하고 나머지 신규2종 구현 여부를 확인하도록 요청했다. 메인이 theme.ts의 midnight 옵션, themes.css의 midnight 전용 스타일/공유 선택자, 디자인 감사의 해당 테마 예외만 제거한다. 기존 theme.test.ts의 허용값/폐기값 시험을 갱신한다. 다른 테마·TSX/상태·대화/초안·저장 원본·API/DB/의존성/배포는 변경하지 않는다. 폐기된 midnight 저장값은 기존 미지원 값 처리대로 시스템 테마로 표시되며 저장값 자체를 지우거나 덮어쓰지 않는다.

문서 허용: DESIGN_SYSTEM/WEB_UI_SPEC/README/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF. 검증 자료는 tmp/ui-t4-retire-20261201에 생성한다. 순서: 계약→포커스 제거→단위/build/범위 정적 검사·페이퍼/소프트/기존모드 전환/초안 검증→기록. 완료는 포커스 비노출·잔여2종과 기존3모드 보존 확인이며 운영 배포는 제외한다. 실패 시 후속 단계 전에 원인을 수정한다.

완료: 포커스 옵션/전용 CSS·감사 예외를 제거했다. Web51시험·build/타입·lint/형식, 남은2테마/기존모드 전환8캡처/8감사 위반0, 저장/초안/폐기 ID fallback 및 기존5제품 파일/나머지 CSS 보존을 확인했다. 실제 결과는 TEST_PLAN UI-T4R, 운영 미반영이다.

## UI-T4 포커스 콘셉트 교체 (2026-12-01, 로컬 구현·검증 완료)

사용자가 UI-T3F를 포함한 기존 글래스 콘셉트를 폐기하고 Android AI Glasses 디자인 원칙을 기준으로 새 콘셉트 하나를 요청했다. 메인이 공식 원칙/스타일/색상/구성요소와 시각 예시를 읽고 웹 채팅용 포커스로 재설계한다. UI-T3F의 블랙·골드/질감/유리 방향은 현행 기준에서 폐기하지만 기존5테마·기능/설정·미커밋 작업은 보존한다. 시각 원장은 DESIGN_SYSTEM UI-T4, 상태/호환은 WEB_UI_SPEC UI-T4다.

수정 허용: apps/web/app/themes.css의 midnight 범위, app/theme.ts의 표시 이름, test/design-system-audit.mjs의 명시된 새 형태 검사, DESIGN_SYSTEM/WEB_UI_SPEC/README/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF. 폐기 허용 자산: apps/web/public/textures/black-grain.svg 및 black-relief.svg(이전 작업 자체 제작, 백업 후 삭제). ignored tmp/ui-t4-focus-20261201 검증 자료와 승인된 시각화 폴더 naru-focus.html 생성 허용. TSX/상태 로직/API/DB/의존성/런타임/운영 배포 변경 금지.

순서: 새 콘셉트 계약→단색/읽기 폭/타이포·조작 형태 교체→build/기존 단위 검사→실제 채팅/모바일/선택 패널/관리자/테마 복원·초안·대비 검증→한 가지 인터랙티브 시안/문서. 저장 ID midnight와 기존 modelnaru-theme를 유지하여 기존 선택이 포커스를 표시하도록 한다. 2줄 입력창·400px/모바일12px·44px·HA/HC 보류를 유지한다. 대비/패널/조작 접근성이 깨지면 다음 단계 전에 수정한다. 완료는 로컬 새 콘셉트/시안·검증이며 운영 배포는 범위 밖이다.

완료: 기존 효과/자산을 제거하고 단색 포커스·880px 읽기/작성 폭·둥근 조작 형태와 표시 이름을 적용했다. Web51시험·build/타입·범위 lint/형식, 실제 UI181캡처/180감사 위반0, 시안3폭/조작·기존5제품 파일/다른 테마 CSS 보존 통과. 저장 ID midnight는 호환을 위해 유지했다. 최종 증거와 한계는 TEST_PLAN UI-T4, 운영 미반영이다.

## UI-T3F 실제 배경 투과 글래스 (2026-12-01, 로컬 구현·검증 완료)

사용자가 실제 글래스 UI 사례 조사와 제작 방식을 반영한 구현을 요청했다. 메인이 Apple regular/clear와 Microsoft Acrylic의 공식 시각 예제·재료 레이어를 확인하고 직접 구현한다. 선행 UI-T3B의 검은색/골드·선택적 적용 범위와 기존 미커밋 작업을 보존한다. 시각 원장은 DESIGN_SYSTEM UI-T3F, 상태/보존은 WEB_UI_SPEC UI-T3이다.

허용 수정은 apps/web/app/themes.css의 midnight 범위, apps/web/test/design-system-audit.mjs의 해당 효과 검사, DESIGN_SYSTEM/WEB_UI_SPEC/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF이다. 자체 배경 apps/web/public/textures/black-relief.svg와 ignored tmp/ui-t3-realglass-20261201 검증 자료, 승인된 시각화 폴더의 glass-materials.html 생성을 허용한다. 다른 테마/레이아웃/상태/TSX/API/DB/의존성/운영 배포 변경은 금지한다.

순서: 공식 사례/제작 원리와 계약→실제 backdrop-filter와 별도 작성창 배경 층/자체 검은 판재 질감→build/형식→실제 UI·모바일/패널 좌표/클릭/초안·픽셀 기반 흐림 비교/불투명 대체 검증→시안/문서. 작성창 본체에는 filter/transform을 적용하지 않는다. 400px/12px·44px 및 기존 HA/HC 보류를 유지한다. 흐림이 실제 배경을 바꾸지 않거나 패널 위치·대비가 깨지면 완료하지 않고 수정한다. 완료는 로컬 구현/검증과 출처·시안을 제공하는 것이며 운영 배포는 별도 요청 대상이다.

완료: 공식 regular/clear/Acrylic 시각 사례를 확인하고 CSS/자체 SVG로 실제 배경 투과를 구현했다. Web build/타입·형식/lint, 182 UI 캡처/181감사 위반0, 실제 on/off 픽셀 흐림·미지원 규칙 모의·투명도 감소/강제 색상·배경 대비·기존7파일/다른 테마 CSS 보존 통과. 비교 시안3종×3폭도 검증했다. 검증 중 :is 최고 명시도로 불투명 배경이 남는 문제를 수정하고 검사에 추가했다. 결과/한계는 TEST_PLAN UI-T3F, 운영 미반영이다.

## UI-T3B 블랙 면적·선택적 글래스·배경 후보 (2026-12-01, 로컬 구현·검증 완료)

사용자가 midnight의 검은 면적/골드 분리감을 늘리고 글래스를 입력창·일부 버튼·대화 카드에 한정하며 우주 그라데이션 대신 어울리는 배경을 조사하도록 요청했다. 메인이 기존 미커밋 변경을 보존한다. 기준은 DESIGN_SYSTEM UI-T3B, 선택/저장 계약은 WEB_UI_SPEC UI-T3다. 무광 미세 질감을 기본 제안으로 구현하고 헤어라인 메탈/절제한 석재 결을 비교 시안으로만 제공한다.

허용 수정 themes.css의 midnight 범위, design-system-audit.mjs의 해당 효과 허용 선택자; 허용 생성 apps/web/public/textures/black-grain.svg. 문서 DESIGN_SYSTEM/WEB_UI_SPEC/README/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF 갱신, 임시 검증 tmp/ui-t3-black-20261201 및 승인된 시각화 폴더 black-gold-backgrounds.html. 레이아웃·다른5모드·상태·API/DB/의존성/서버/배포 변경 금지. 입력창 본체 filter 금지와 기존400px/모바일12px·44px 조작영역 보존.

순서: 소재 조사/시각 계약→검은 바탕·효과 제한/자체 제작 미세 SVG 질감→build/형식→실제 대화/모바일/선택창·로그인/관리자·대비/보존 검증→비교 시안/문서. 실패하면 다음 단계 전에 원인을 수정한다. 완료는 선택적 글래스 실화면과 출처가 있는 배경 후보/검증 한계 제공이며, 배경 최종 취향 선택 및 운영 반영은 후속이다.

완료: 소재3종 조사/출처와 배경 비교 시안을 제공하고, 제품은 무광 미세 질감을 기본 제안으로 반영했다. themes.css의 midnight·751byte SVG·더 좁은 감사 예외만 수정했다. Web build/타입·형식/lint, UI181캡처/180감사 위반0·실제 질감3장 픽셀 대비·자산200/MIME·효과 적용7곳·기존6제품 파일 보존 통과. 별도 비교 시안6화면/실제 이전·다음/입력 포커스 검증 통과. 결과/한계는 TEST_PLAN UI-T3B다. 운영 미반영이며 금속/석재는 후보로만 남긴다.

## UI-T3A 앰버·골드 팔레트 (2026-11-30, 로컬 구현·검증 완료)

사용자가 midnight 글래스의 새 색으로 앰버·골드를 선택했다. 메인이 현재 미커밋 변경을 보존하고 apps/web/app/themes.css의 midnight 색상값만 수정한다. 형태/68% 반투명/18px blur·우주 배경 구조·다른5모드/선택 저장 키·초안·API/DB/의존성·서버/배포는 변경하지 않는다. 기준은 DESIGN_SYSTEM UI-T3A(팔레트), UI-T3G(표면/배치), WEB_UI_SPEC UI-T3(상태)다. 문서 DESIGN_SYSTEM/WEB_UI_SPEC/README/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF를 갱신하고 ignored tmp/ui-t3-amber-20261130에 기존 하네스·증거를 생성한다.

순서: 팔레트 계약→색상 변경→형식/build→실제 대화·선택/모바일/로그인·관리자 및 픽셀 대비→문서/보존 확인. 본문4.5:1·컨트롤3:1 기준에 못 미치면 밝기를 조정한 뒤 재검증한다. 완료는 차콜·금빛 실화면과 기존 기능/설정 보존을 검증한 로컬 결과다.

완료: midnight 색상값만 변경했다. 최종 Web build/타입·CSS 형식, R3/N11/전환170캡처·169감사 위반0, 배경3장 모든 픽셀 대비 통과. 첫 팔레트의 muted4.20:1/컨트롤2.98:1을 밝게 보완해 최종 최소4.66:1/3.30:1로 검증했다. 기존 제품/감사7파일 해시 동일, CSS 색상 외 구조 동일. 검증/한계는 TEST_PLAN UI-T3A, 운영 미반영이다.

## UI-T3G 우주 배경·글래스 보강 (2026-11-30, 로컬 구현·검증 완료)

사용자가 미드나이트를 첨부 참고처럼 더 유리답게 표현하고 universe 분위기의 배경을 추가하도록 요청했다. 메인이 UI-T3 완료 상태와 기존 미커밋18파일을 보존한다. 시각 기준은 DESIGN_SYSTEM UI-T3G, 상태/선택은 WEB_UI_SPEC UI-T3를 따른다. 제품 수정은 apps/web/app/themes.css의 midnight 범위만 허용하고, 시험은 apps/web/test/design-system-audit.mjs의 명시적인 midnight 표면 gradient/blur 규칙만 갱신한다. 문서 DESIGN_SYSTEM/WEB_UI_SPEC/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF를 갱신하며 ignored tmp/ui-t3-glass-20261130 아래 기존 브라우저 하네스/증거를 재사용한다.

CSS 별빛·성운 배경→반투명 유리/경계 하이라이트→build/형식/lint→데스크톱·일반 모바일/선택창·비교·로그인/관리자·대비·기존 테마 회귀→문서 순서로 검증 후 진행한다. 작성창 본체 filter/transform, 레이아웃·저장 키/초안·API/DB·의존성·외부 자산/애니메이션/운영 배포 변경은 금지한다. 새 배경과 반투명이 본문·컨트롤 대비를 해치면 색/불투명도를 수정한 뒤 재검증한다. 완료는 실제 화면에서 우주·유리 표현이 보이며 기존 기능·400px/모바일12px 여백이 보존된 로컬 결과다.

완료: themes.css의 midnight 범위와 문서화된 감사 허용 규칙만 수정했다. Web build/타입·범위 lint/형식, R3/N11/비교/전환181캡처·180디자인 감사 위반0, 추가 배경3장의 전체 픽셀 대비를 검증했다. 별빛의 초기 과한 밝기를 낮춰 대표3크기에서 본문 최소7.49:1·보조5.13:1·강조4.89:1·컨트롤3.36:1을 확보했다. 기존 제품6파일 해시 동일, 페이퍼/소프트 대표 화면의 PNG 동일을 확인했다. 증거/한계는 TEST_PLAN UI-T3G이며 운영 미반영이다.

## UI-T3 세 가지 독립 테마 (2026-11-30, 로컬 구현·검증 완료)

사용자가 페이퍼 스튜디오·미드나이트 글래스·소프트 포커스 모두를 실제 선택 가능한 테마로 요청했다. 메인이 기존 미커밋10파일을 보존하며 수행한다. 기준은 DESIGN_SYSTEM UI-T3와 WEB_UI_SPEC UI-T3다. 시스템/라이트/다크와 localStorage의 기존 modelnaru-theme 값·대화/설정/초안·UI-HB/HR를 유지한다. 극단 비율 최적화·감사 HC-01 경합·운영 배포는 범위 밖이다.

허용 수정: apps/web/app/{layout.tsx,theme-toggle.tsx}, 기존 apps/web/test/design-system-audit.mjs의 명시적 새 테마별 시각 규칙; 허용 생성: apps/web/app/{theme.ts,themes.css}, apps/web/test/theme.test.ts. 문서 DESIGN_SYSTEM/WEB_UI_SPEC/README/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF를 갱신한다. 별도 브라우저 계측은 ignored tmp/ui-t3-themes-20261130에 기존 R3/N11 fixture를 재사용한다. 기존 styles.css나 UI-HB/HR 제품 변경을 다시 덮어쓰지 않는다. 새 의존성/외부 폰트·이미지/API/DB/인증 정책/서버 설정 변경 금지.

순서: 테마별 시각·저장 계약→공유 선택/첫 페인트 초기화·독립 CSS→단위/형식/lint/build→새3테마의 로그인·대화·설정·관리자/게스트 및 일반 모바일·키보드·대비/초안/재시작 검증→기존3모드 회귀/문서·시각 확인. 단계별 실패는 원인을 확인하고 통과 후 진행한다. 기존 매트 감사 기준은 라이트/다크에 그대로 적용하고 새 테마 예외는 명세한 모서리·그림자·허용 영역의 blur/gradient에만 한정한다. 완료는3테마 로컬 구현·검증이며 운영 반영은 별도다.

완료: 공유 선택 목록/첫 화면 초기화와 독립 themes.css를 추가했다. Web51시험·타입/build·범위 lint/형식 및 새 테마 R3/N11/비교, 기존 라이트·다크 N10, 전환·저장·첫 화면 검증을 통과했다. 총501캡처/500디자인 감사 위반0. 소프트 보조 글자 대비와 미드나이트 작성창 blur로 인한 fixed 패널 좌표 문제를 수정하고 재검증했다. 실제 실행·한계는 TEST_PLAN UI-T3, 상태는 IMPLEMENTATION_STATUS UI-T3다. 기존 미커밋 변경/데이터·설정을 유지했으며 운영 미반영이다.

## UI-HR 모바일 복귀 버튼 (2026-11-30, 로컬 구현·검증 완료)

사용자가 HC-02만 수정하고 극단적인 화면 비율은 대응하지 않도록 지정했다. 메인이 기존 미커밋10파일을 보존하고 chat-workspace.tsx의 mobile-list-close에 기존 quiet-button만 연결한다. 기준은 WEB_UI_SPEC UI-HR와 DESIGN_SYSTEM 보조 버튼 규칙이다. 허용 문서는 WEB_UI_SPEC/UI_UX_AUDIT/TEST_PLAN/IMPLEMENTATION_STATUS/IMPLEMENTATION_PLAN/HANDOFF, 임시 검증은 ignored tmp/ui-hr-return-20261130이다. 새 CSS/동작·의존성/API/DB/설정/운영 배포, HA-01~03 및 HC-01 수정은 제외한다. 계약→한 줄 클래스 수정→범위 형식/lint/build·일반 모바일 두 테마의 모양/키보드/복귀·초안 보존/데스크톱 숨김 검증→기록 순으로 진행한다. 완료는 HC-02 로컬 해결이며 극단 비율 대응은 사용자 요청으로 보류한다.

완료: 클래스 한 곳만 추가한 것을 이전 제품 해시 대조로 확인했다. Web build/타입·범위 lint/형식·모바일6상태/데스크톱768·1024·1440 숨김·클릭/Enter·초안 보존 통과. 운영 미반영, 자세한 증거는 TEST_PLAN UI-HR.

## UI-HC 최신 로컬 UI 전체 검사 (2026-11-30, 검사 완료·미해결 5건)

사용자가 UI-HB 버튼 수정 후 전체 UI 검사를 요청했다. 메인이 HEAD0ec71dd와 기존 미커밋10파일을 보존하며 최신 로컬 Web build를 대상으로 검사한다. 운영 Web92581ad에는 UI-HB가 아직 배포되지 않았다. 기준은 DESIGN_SYSTEM/WEB_UI_SPEC UI-H·HB/COMPOSER_UX_SPEC C4와 UI_UX_AUDIT UI-HA다.

허용 변경은 UI_UX_AUDIT/TEST_PLAN/IMPLEMENTATION_STATUS/IMPLEMENTATION_PLAN/HANDOFF의 검사 기록과 ignored tmp/ui-hc-audit-20261130의 임시 계측뿐이다. 기존 R3/N10/N11/비교 하네스를 로컬 모의API로 실행하고 결과를 새 감사 폴더에 보존한다. 최신 build에 대한 기존 UI-HB 검증을 재사용하되 전체 화면 회귀와 추가 잔여 기본 버튼/초기 목록 경합/낮은 높이를 확인한다. 제품·기존 시험 기준/의존성/API/DB/설정/운영 서버 수정·배포·유료 호출 금지. 순서는 실행 범위/보존 확인→전체 회귀→실패·의심 항목 재현/소스 대조→기존/신규 결함과 한계 문서화다. 완료는 전체 검사 결과와 개선 우선순위 보고이며 자동 수정으로 확대하지 않는다.

완료: 전체 회귀360캡처 통과 후 추가37캡처로 기존 HA-01~03 잔존·HC-01 초기 더 보기 경합·HC-02 모바일 복귀 버튼 스타일을 확정했다. 총397캡처/396페이지 감사, 제품 해시 보존/운영 접근0. 미해결5건의 우선순위·원인·인수/한계는 UI_UX_AUDIT/TEST_PLAN UI-HC에 기록했다. 추가 제품 변경·배포 없이 감사만 완료했다.

## UI-HB 보조 버튼 스타일 정리 (2026-11-30, 로컬 구현·검증 완료)

사용자 요청은 첨부 이미지의 대화 설정 하단 ‘취소’ 가시성, 목록 ‘대화 더 보기’, 계정/상단 메뉴 ‘로그아웃’의 매트 디자인 정리다. 파일 첨부 삭제 버튼 변경 요청으로 해석하지 않는다. 메인이 직접 수행하며 baseline0ec71dd 이후 UI-HA 미커밋6파일을 보존한다. 기준은 DESIGN_SYSTEM 7/9/12절과 WEB_UI_SPEC UI-HB다.

허용 수정은 apps/web/app/{chat-workspace.tsx,chat-workspace-menu.tsx,styles.css} 및 WEB_UI_SPEC/TEST_PLAN/IMPLEMENTATION_STATUS/IMPLEMENTATION_PLAN/HANDOFF 문서다. 임시 브라우저 검증은 ignored tmp/ui-hb-buttons-20261130에 기존 R3 fixture를 재사용해 생성한다. 새 의존성/공개 API/DB/데이터·설정/인증·페이지네이션·취소 동작 변경, UI-HA 높이 문제 수정, 운영 배포 금지. 순서: 계약→기존 quiet-button 재사용·CSS 범위 조정→형식/lint/build 및 로컬 두 테마·모바일/데스크톱 가시성·키보드·취소/더보기/로그아웃 검증→문서 기록. 완료는 로컬 변경·검증이며 미해결 UI-HA3건과 미배포 상태를 구분한다.

완료: 제품3파일에 quiet-button 연결과 대화 범위의 중립 surface/control-line/text·hover/disabled 스타일을 적용했다. Web build(타입 포함)·범위 ESLint/Prettier 및 두 테마×3크기의30캡처/42버튼 측정·기존 동작 검사 통과. UI-HA 변경 보존, 운영 미반영. 실행 한계와 초기 목록 갱신 경계는 TEST_PLAN UI-HB를 따른다.

## UI-HA 운영 화면·모바일 전체 검사 (2026-11-30, 검사 완료·개선 미구현)

사용자가 운영 화면의 시안 일치 및 모바일 대화/입력창 잘림을 포함한 전체 UI/UX 검사를 요청했다. 메인이 직접 수행한다. baseline0ec71dd clean, 운영 Web92581ad/API c978f24·4서비스healthy 확인. 기준은 승인된 ‘대화 중심·기존 입력창’ 시안, WEB_UI_SPEC UI-H, COMPOSER_UX_SPEC C4, DESIGN_SYSTEM이다.

허용 수정: 기존 apps/web/test/n10-browser.mjs의 배포 Web 자산 연결 지원(이미 R3/N11/비교에서 사용하는 loopback API 방식 재사용), UI_UX_AUDIT/TEST_PLAN/IMPLEMENTATION_STATUS/IMPLEMENTATION_PLAN/HANDOFF 검사 기록. 임시 재현 코드는 ignored tmp/ui-ha-audit-20261130 아래만 생성한다. 기존 배포 Web/R3/N11/비교 증거와 새 N10·모바일 경계 측정을 대조한다. 실제 HTTPS는 새로운 임시 검사 계정/로컬 mock Provider만 사용하며 기존 운영 계정/대화/설정은 건드리지 않는다. 서버 기존 UI-C3 smoke를 새 private tmp/ui-ha-audit-20261130에서 실행하고 종료 시 fixture/자격증명/container 정리 및 중요 데이터 보존을 확인한다. 이 임시 검사 외 제품/API/DB schema/의존성/운영 설정 변경·재배포·GitHub push·유료 호출 금지.

순서: 기준/운영 버전 확인→기존 회귀 증거 및 시안 대조→배포 자산 N10/실제 운영 UI·추가 모바일 경계 검사→재현 시 screenshot/좌표/hit-test/관련 코드로 원인 확인→우선순위/검증 한계/인계 기록. 검사 결과가 실패해도 기준을 완화하지 않고 확정 결함과 추가 확인 필요를 구분한다. 필요한 개선은 보고하며 이 검사 요청을 제품 수정·재배포 승인으로 확대하지 않는다. 완료 기준은 시안 항목별 판정, 일반 모바일/낮은 높이/긴 입력·첨부/비교/설정·메뉴/로그인·관리자의 검증 범위와 미검증 실기기 항목, 결함별 재현·영향·개선안 기록이다.

완료: 새208캡처와 동일 배포 버전 기존 R3/비교/N11 증거 대조. 시안 기본 배치 반영 확인, HA-01 P1/HA-02·03 P2 재현 및 코드 원인·개선안·인수 조건 기록. 결함 원장은 UI_UX_AUDIT UI-HA, 실행 증거/한계는 TEST_PLAN UI-HA. 실제API mock5/유료0·중요8테이블/보호파일6/첨부6 보존·임시 fixture/자격증명/container 정리 완료. 제품은 수정하지 않았다. 다음 구현 요청 시 HA-01 높이 배분→HA-02 비교 요약→HA-03 목록 접근 순으로 정확한 허용 파일과 단계별 검증 계약을 먼저 확정한다.

## UI-HD 운영 배포 계약 (2026-11-30, 배포·검증 완료)

사용자가 UI-H 운영 배포를 승인했다. 메인이 직접 수행하며 기존 로컬16파일 변경을 보존한다. 서버 baseline6cbf2c751ddd6e7d406b8788ba03bdff9f01e84c clean, API/Web/DB/Gateway4서비스healthy·여유106GiB를 확인했다. 기준은 WEB_UI_SPEC UI-H, 로컬 검증은 TEST_PLAN UI-H, 기존 백업/복구 방식은 DEPLOYMENT_RUNBOOK UI-C4D다.

허용 생성 scripts/deploy-ui-h.py, scripts/ui-h-deployment-browser.mjs: 기존 deploy-ui/backup 공통 함수·UI-C4 배포 절차·UI-C3 API smoke를 재사용하되 새 baseline/제품5파일/상단·계정 메뉴/검증 수량을 적용한다. 허용 수정 README/DEPLOYMENT_RUNBOOK/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/HANDOFF/TEST_PLAN/WEB_UI_SPEC/COMPOSER_UX_SPEC의 배포 기록. 제품/API/DB/migration/의존성/인증/운영 설정 변경 금지. 운영 API c978f24 image/container와 DB28migration·기존 데이터·설정·키·첨부를 유지한다.

순서: 배포 helper/기존 로컬 증거 검사→제품 commit·tracked source/bundle을 승인된 서버 /tmp/modelnaru-ui-deploy-h-20261130로 전송/hash 대조→제한 Linux Web build(기존 서비스 유지)→유휴/maintenance lock/앱정지→새 백업 checksum·격리 복구 및 전환 전 모든 기존 행·보호파일/첨부 보존→ff-only/Web만 no-deps 교체/원래 API·Gateway 재개→임시 사용자 실제 API/UI32상태→배포 Web R3/비교/N11 모의API303상태→사후 중요8테이블/파일·container·migration/HTTP/TLS/로그 검증→임시자원 정리/기록 동기화. 각 gate 성공 후 다음 단계로 진행하며 실패 시 해당 gate에서 원인을 진단한다.

private 증거 tmp/ui-h-deploy-20261130/state.json, rollback modelnaru-ui-h-rollback-web:20261130. 이전 백업과 rollback은 보존하고 전환 실패 시 기존 Web image를 복구하며 실제 DB를 되돌리지 않는다. 사후 사용자 활동이 있으면 실제 증거를 조사하고 이전 배포의 hash 예외를 재사용하지 않는다. 실제 비밀값은 출력하지 않으며 smoke는 임시 사용자·모의 Provider만 생성 후 제거하고 유료 호출0을 확인한다. GitHub push 없이 승인된 서버에 직접 bundle/ff-only 동기화한다. 실기기·실제 관리자 TOTP·외부 Provider 한계는 TEST_PLAN UI-HD에 구분한다.

완료: Web92581ad76f0b205cc5ad331cc1868b6b25a408ea 반영/API c978f24 유지. backup-20261129T152420Z-6ae9d69c/격리복구33테이블·자격증명·첨부6, 전환 전32테이블 전체행·사후 중요8테이블/보호파일6/첨부6/API·DB container/28migration 동일. 실제API mock5/유료0·실제UI32/배포자산303상태·HTTP/TLS·4서비스healthy 검증 통과. 임시 source/fixture/container 정리, 백업·rollback·private 증거 보존. 제품 이후 기록만 직접 bundle로 동기화한다. 결과/한계는 TEST_PLAN UI-HD.

## UI-H 대화 중심 레이아웃 (2026-11-29, 구현·로컬 검증 완료)

사용자가 수정 시안(기존 두 줄 입력창 유지)을 승인하고 구현을 요청했다. baseline6cbf2c7 clean, 운영 Web8cf035d/API c978f24. 메인이 직접 수행한다. 기준은 WEB_UI_SPEC UI-H와 DESIGN_SYSTEM, 작성창/템플릿 상태는 COMPOSER_UX_SPEC C4다. 기존 데이터·설정·초안·인증·Provider 호출 계약을 보존한다.

허용 수정: apps/web/app/{entry-workspace.tsx,chat-workspace.tsx,chat-icons.tsx,styles.css}, 허용 생성 apps/web/app/chat-workspace-menu.tsx. 검증은 기존 apps/web/test/{r3-browser.mjs,n10-browser.mjs,n11-browser.mjs,comparison-browser.mjs} 중 영향받는 흐름을 보완한다. 문서 WEB_UI_SPEC/DESIGN_SYSTEM/COMPOSER_UX_SPEC/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF/README 갱신. API/DB/migration/의존성/관리자 인증/운영 서버·배포 변경 금지. 범위 추가가 필요하면 먼저 원인을 기록한다.

순차 gate: ① 계약→상단 통합/사이드바 계정·더보기/메뉴 접근성→타입/build·R3 브라우저 검증 ② 빈 상태줄 제거→타입 및 생성/재연결/제목 생성 표시 검증 ③ 실패 안내·재생성 정리→Web 시험/타입/lint/build·R3/N10/N11/비교 회귀→문서/diff. 각 gate 검증 완료 후 다음 작업에 착수한다. 실패 시 다음 gate를 중단하고 원인을 수정한다. 기존 helper의 직접 내보내기/로그아웃 접근은 새 실제 메뉴 경로로 바꾸며 인수 검사를 생략하지 않는다.

완료 기준: 사용자/게스트의 상단 중복 헤더 제거·56px 도구줄, 접힘/모바일에서도 계정·테마·내보내기 접근/키보드 복귀, 기존 두 줄 textarea56px/자동높이 상한160px 및44px 클릭영역 유지, 빈 상태줄0px/실제 진행상태 안내, 실패 부분본문·출처·분기·재생성 확인 보존,320~1440·낮은 화면·두 테마에서 넘침/겹침 없음. 이번 완료는 로컬 구현·검증이며 배포는 별도 요청 단계다.

순차 완료: ① 타입/build·R3 77상태 통과 후 ② 빈 상태줄 구현 및 타입/build·N10 56상태 통과 후 ③ 실패 안내 구현·Web42/타입/build/lint/형식·R3 92/N10 56/N11 192/비교20캡처 통과. 최종 육안 확인에서 더보기 아이콘을 명확한 원형 점으로 보완한 뒤 build·범위 lint/형식·R3를 재검증했다. 테스트의 메뉴 경로/취소 답변 계약·viewport 측정 동기화 및 기존 tsx 실행 방법을 맞췄으며 기준 완화나 테스트 생략은 없다. 문서/diff와 한계는 TEST_PLAN UI-H에 기록한다. 미커밋 로컬 변경이며 운영은 그대로다.

## UI-C4D 운영 배포 계약 (2026-11-29, 배포·검증 완료)

사용자가 UI-C4를 기존 데이터·설정 유지/사전 백업/사후 검증 조건으로 운영 배포하도록 승인했다. 메인이 baseline82e983795ad2b3ff4cdd665d13eac516385f6723에서 직접 수행한다. 기존 미커밋13파일과 UI-C3E 조사 기록을 보존한다. 선행 기준은 COMPOSER_UX_SPEC C4, TEST_PLAN UI-C4 및 DEPLOYMENT_RUNBOOK UI-C3D다. 로컬 Web42·타입/build/lint·R3 73/비교20 검증을 완료했다.

허용 생성 scripts/deploy-ui-c4.py와 scripts/ui-c4-deployment-browser.mjs. 기존 backup/deploy-ui 공통 함수 및 UI-C3 실제 API smoke를 재사용한다. 허용 수정은 README/DEPLOYMENT_RUNBOOK/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/HANDOFF/TEST_PLAN/COMPOSER_UX_SPEC/WEB_UI_SPEC의 배포 기록과 재사용 smoke의 적용 범위 주석이다. 제품3파일 외 API/DB/migration/의존성/인증/배포 환경 변경 금지. 현재 운영 API c978f24의 이미지·container를 유지하고 Web만 교체한다.

순서: 계약/helper 검사→제품 commit·tracked source/bundle을 승인된 서버 /tmp/modelnaru-ui-deploy-c4-20261129로 직접 전송/hash 검증→제한 Linux Web build→유휴/lock/앱 정지→새 백업 checksum·격리 복구→기존32테이블·설정/키/첨부 보존 대조→ff-only/Web no-deps 교체·API/Gateway 재개→실제 API/UI24 및 배포 Web 모의API93상태→보존/HTTP/TLS/서비스/image 검증→임시 자원 정리·기록 동기화. 각 gate 성공 후 다음 단계로 진행한다. 실패 시 다음 gate를 중지하고 원인을 진단한다.

private 증거 tmp/ui-c4-deploy-20261129/state.json, rollback modelnaru-ui-c4-rollback-web:20261129. 전환 실패는 기존 Web 이미지/서비스를 재개하고 운영 DB를 복원하지 않는다. DB28migration·계정/세션/Provider/템플릿/대화 설정/키/첨부를 보존한다. 사후 사용자 활동 차이가 있으면 근거를 먼저 확인하며 이전 배포의 hash 예외를 재사용하지 않는다. 실제 비밀값은 서버에만 보관하며 임시 시험 사용자/모의 Provider는 종료 시 제거하고 유료 호출은 하지 않는다. GitHub push 없이 승인된 운영 서버로 직접 bundle을 동기화한다. 실기기/실제 관리자 TOTP/외부 Provider 한계는 TEST_PLAN에 기록한다.

완료: Web8cf035d 반영/API c978f24 유지, 새 backup-20261128T165101Z-90b87ff5/격리복구·보존/실제API mock5·실제UI24+배포자산93상태/HTTPS·4서비스 검증 통과. 원래32테이블·사후중요8테이블·보호파일/첨부/API·DB container/28migration 동일. 임시 source/fixture/container 정리, 백업/rollback/증거 보존. 제품 이후 문서만 직접 bundle로 동기화했다. 상세 결과/한계는 TEST_PLAN UI-C4D.

## UI-C4 선택창 폭·템플릿 요약 (2026-11-29, 로컬 구현·검증 완료)

기준82e9837/API·Web 운영c978f24. 기존 UI-C3E 조사 문서4개의 미커밋 변경을 보존한다. 메인이 직접 수행하며 COMPOSER_UX_SPEC C4가 UI 계약, DESIGN_SYSTEM이 시각 기준이다. 사용자 승인: 모델/추론/템플릿 최대400px·모바일 양옆 최소12px, 템플릿 제목/짧은 개요만 먼저 표시하고 나머지는 기본 접힘, 적용 버튼 접근 유지. Provider 조사에서는 사용자 제보 ‘DevPass에서 오류 상세를 찾을 수 없음’을 미확인 서비스 제약과 구분해 기록하고 로그인 대기를 종료한다.

허용 제품 수정 apps/web/app/{composer-tools.tsx,chat-template-picker.tsx,styles.css}; 검증 apps/web/test/r3-browser.mjs(기존 회귀 확장); 문서 COMPOSER_UX_SPEC/DESIGN_SYSTEM/WEB_UI_SPEC/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF/README/PROVIDER_CONTRACT_TESTS. API/DB/대화·템플릿 내용/Provider/키/설정 수명·의존성/비교 상세480px·운영 배포 변경 금지. 필요 시 범위 확장 원인을 기록한다.

순서: 계약→폭 수정·Web 타입 검증→템플릿 접기/스크롤·기존 경합/동의/저장 보존 및 Web 타입/시험/lint/build→실제 로컬 Web R3·비교 브라우저(모의API)→문서/diff. 각 gate 확인 후 다음으로 진행한다. 인수:400px 상한/320~1440·짧은 화면의12px 경계, 장문 프롬프트 기본 숨김·키보드 펼침/다른 템플릿 전환 시 접힘, 전체 원문 접근·적용값 불변, 펼쳐도 취소/적용이 화면 안에서 접근 가능, 초안/취소/미지원 동의/지연 미리보기/실패 복구 유지. 실패 시 다음 gate를 멈추고 수정한다. 완료는 로컬 검증이며 운영 반영은 별도 요청 시 수행한다.

완료: 폭 변경 뒤 타입 gate를 통과하고 템플릿 접힘/본문 스크롤을 구현했다. Web42·타입/lint/build/형식 및 R3 73/비교20캡처 디자인 위반0·오류0·운영API요청0 통과. 장문/모바일 끝까지 스크롤 시 footer 좌표 동일과 원문 접근·기존 경합/동의/취소 보존 확인. 원래 데이터/설정·제품API/DB/의존성 변경 없음, 운영c978f24는 유지. 제품3파일·기존R3 harness1개와 문서만 변경했다. Provider 조사 가능한 범위/해결 방법은 PROVIDER_CONTRACT_TESTS UI-C3E에 정리했고 DevPass 사용자 제보에 따라 외부 로그인 대기를 종료했다.

## UI-C3E Provider 오류2건 추가 조사 (2026-11-29, 조사 중)

메인이 현행82e9837/API·Web c978f24를 기준으로 수행한다. 사용자 요청은 이전2건의 정확한 원인·해결 방법 조사이며 추가로 세 선택창의 현재 너비와400px 통일 의견을 확인한다. 선행 근거는 TEST_PLAN UI-C3 진단/UI-C3D, ADMIN_LOGGING_SPEC N13, PROVIDER_CONTRACT_TESTS다. 서버 읽기 전용 DB/로그·코드 경로·공식 공급자 문서·사용자가 로그인한 LLMGateway Activity만 조사한다. 허용 수정은 이 계획/IMPLEMENTATION_STATUS/HANDOFF/TEST_PLAN/PROVIDER_CONTRACT_TESTS의 조사 기록이다. API/Web 코드·데이터·설정·의존성·배포 변경/유료 재현 호출/키·대화 원문 출력 금지.400px는 제안 상태이며 구현하지 않는다.

완료 기준은 사건2건별 앱 증거와 Gateway 상세 코드/실제 Provider를 대조하고 확정/추정/미확정 및 해결책을 분리하는 것이다. Gateway 로그 접근이 없으면 최종 원인을 지어내지 않고 확인된 범위와 필요한 로그를 인계한다. 서버 조회는 완료했으며 외부 LLMGateway 로그인 제어 반환을 기다린다.

## UI-C3D API/Web 동시 운영 배포 (2026-11-29, 배포·검증 완료)

사용자가 API/Web 함께 배포·기존 데이터/설정 유지·사전 백업·사후 정상 동작 검증을 승인했다. 메인이 직접 수행한다. 운영 baseline98a4fd2ff136c1976c73622c635533b149d6c75d clean,4서비스healthy·여유106.4GiB·진행 작업0·28migration 확인. UI-C3 미커밋 제품12파일·시험8파일·문서12파일을 보존하고 기존 API288/Web42·타입/build/lint·브라우저85상태 증거를 재사용한다.

허용 생성 scripts/deploy-ui-c3.py, scripts/ui-c3-deployment-smoke.mjs, scripts/ui-c3-deployment-browser.mjs(기존 검증 helper 재사용). 허용 수정은 README/DEPLOYMENT_RUNBOOK/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/HANDOFF/TEST_PLAN/COMPOSER_UX_SPEC/WEB_UI_SPEC/AI_INTEGRATION_SPEC/API_SPEC의 배포 상태 기록뿐이다. 제품 코드/DB migration/의존성/인증/배포 설정 추가 변경 금지. 운영 설정·키·원문 데이터는 서버 밖으로 옮기지 않는다. 유료 Provider 호출 없이 임시 fixture만 사용하고 제거한다.

순서: 배포 계약/helper 검사→제품 commit·tracked source와 Git bundle을 승인된 서버 /tmp/modelnaru-ui-deploy-c3-20261129/release에 전송/hash 대조→제한 Linux API/Web build→유휴/maintenance lock/앱정지→새 백업 checksum·격리복구→원래32테이블/파일 보존 대조→ff-only/API·Web no-deps 교체·기존 Gateway 재개→실제 HTTPS/API/UI(직접 effort·출력 필드 저장/전송·재생성/비교) 및 배포 자산 모의API85상태 검사→보존/서비스/image 대조→임시 자원 정리·기록 동기화. 각 gate 성공 뒤 다음 단계로 진행한다.

DB/기존28migration 및 PostgreSQL container는 유지하며 migration 실행/DB복원/초기화를 하지 않는다. 전송된 migration은 의미 일치 후 운영 원본 byte를 빌드 source에 맞춰 기존 체크섬 호환을 보존한다. private state는 tmp/ui-c3-deploy-20261129/state.json, rollback은 modelnaru-ui-c3-rollback-{api,web}:20261129. 전환 실패는 두 기존 이미지로 서비스를 재개하고 실제 DB를 되돌리지 않는다. 보존 불일치는 무시하지 않고 원인을 진단하며 실제 사용자 활동이면 증거를 구분해 보존한다. GitHub의 기존 전송 권한 제한은 유지하며 직접 서버 bundle만 사용한다. 완료/실제 관리자 TOTP·실키·실기기 한계는 TEST_PLAN UI-C3D에 기록한다.

완료: 제품c978f24 API/Web 동시 반영, 새 백업 checksum/격리복구33테이블, 전환 전32테이블·사후 중요8테이블·보호파일/첨부/DB container/28migration 동일,4서비스healthy. 실제UI24+배포자산85상태 위반0, 실제 API mock5/유료0 및 HTTP/TLS 통과. 검증 helper의 접힘 상태/비교 요청 순서 보완과 첫 실패·재시험은 TEST_PLAN UI-C3D에 기록했다. source·시험 fixture·임시 자원 정리, 백업/rollback/증거 보존. 제품 이후 기록은 helper/문서만 동기화한다.

## UI-C3 운영 피드백 후속 (2026-11-29, 로컬 구현·검증 완료)

기준98a4fd2 clean/운영 Web9713b45·API850263c. 메인이 직접 조사·구현·검증한다. 사용자 최종 정정: 재생성 확인창은 취소→재생성 순서 그대로 두 버튼 묶음을 오른쪽 정렬. 템플릿은 작성창 우측 위, 폭은 기존440px의70%인308px(좁은 화면은 가용 폭), 새로고침은 검색 입력 위 오른쪽. 추론 커스텀의 문자열 직접 입력은 게이지보다 우선. 출력 한도 전송 방식은 추론에서 제거하고 최대 출력 토큰 설정에 함께 배치한다.

순차 gate: ① 운영 오류2건 읽기 전용 진단/기록 → ② 확인창·템플릿 배치 구현 및 타입/build/R3 브라우저 검증 → ③ 추론 문자열/출력 필드 API·Web 구현 및 API/Web 시험·타입/build/R3/비교 브라우저 검증 → 문서/diff/인계. 각 gate 검증 완료 후 다음 구현을 시작한다. 오류 시 해당 gate에서 원인을 해결한다.

허용 제품 파일: apps/web/app/{confirm-action.tsx,composer-tools.tsx,chat-template-picker.tsx,styles.css,chat-reasoning-control.tsx,chat-reasoning.ts,provider-parameter-fields.tsx}, apps/api/src/{chat-reasoning.ts,provider-parameter-policy.ts,chats.controller.ts,chat-streaming.ts}. 시험: apps/web/test/{r3-browser.mjs,comparison-browser.mjs,provider-parameter-fields.test.ts}, apps/api/test/{chat-reasoning.test.ts,provider-parameter-policy.test.ts,chats.controller.test.ts,chat-templates.test.ts}. 문서: 이 문서와 COMPOSER_UX_SPEC/WEB_UI_SPEC/DESIGN_SYSTEM/AI_INTEGRATION_SPEC/API_SPEC/TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF/README/DECISIONS. 추가 파일/의존성/DB migration/인증/운영 설정 변경 및 재배포 금지. 기존 대화·키·설정·게이지·초안/취소·서버 권한/경합/비교 분리를 유지한다. 운영 로그는 상태/안전한 진단값만 확인하고 원문 대화·키를 출력하지 않는다. 유료 재현 호출 없이 진단 가능한 범위와 원인 미확정 범위를 구분한다.

요청/설정 계약은 AI_INTEGRATION_SPEC UI-C3, UI 계약은 COMPOSER_UX_SPEC C3가 원장이다. 새 optional 필드는 기존 JSON에만 저장하고 미설정/구형 클라이언트 동작을 보존한다. 이번 작업 완료는 로컬 구현·검증이며 서버에는 읽기 전용 조사만 수행한다.

공통 ProviderParameterFields가 관리자 요약에도 사용됨을 추적했다. 새 policy field를 UI에서 제공한 뒤 서버에서 거부하는 불일치를 피하기 위해 apps/api/src/summarization.controller.ts의 기존 입력 allowlist와 apps/api/test/summarization.controller.test.ts의 경계 검증을 추가 허용한다. 요약 동작/권한/설정 초기화는 변경하지 않는다. gate② 타입/build/R3 통과 후 gate③에 착수했다.

완료: gate② 타입/build/R3 통과 후 gate③ API288/Web42·타입/build/lint/형식·R3 65/비교20캡처 위반0 통과. Provider 계약 시험 문서(PROVIDER_CONTRACT_TESTS.md)에도 기존 시험 확장 결과를 기록했다. 제품/DB/의존성 변경 범위는 위 계약 안이며 운영은 읽기 전용 진단만 수행했다. 실제 Gateway 내부 원문 원인은 미확정, 실DB17개 skip·실키/실기기 검증은 TEST_PLAN UI-C3 한계로 남긴다. 새 배포 시 API/Web을 함께 반영해야 한다.

## UI-C2D 운영 배포 계약 (2026-11-28 승인, 2026-11-29 배포·검증 완료)

사용자가 UI-C2를 기존 데이터/설정 유지·사전 백업·사후 정상 동작 검증과 함께 배포하도록 승인했다. 메인이 직접 진행한다. 서버 baseline1a97c3553e21cdc8219907e7b3af5ecd194ba93f clean,4서비스healthy·여유108GiB 확인. 기존 제품6파일·시험2파일·문서 변경을 전부 보존한다.

허용 생성: scripts/deploy-ui-c2.py, scripts/ui-c2-deployment-browser.mjs(기존 검증된 UI-CD/backup/smoke helper 재사용). 허용 수정: README/DEPLOYMENT_RUNBOOK/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/HANDOFF/TEST_PLAN/COMPOSER_UX_SPEC/WEB_UI_SPEC의 배포 기록. 제품/API/DB/migration/의존성·배포환경·인증 정책 변경 금지. 문제가 있으면 다음 gate를 중단하고 원인·복구 결과를 기록한다.

순서: 기존 로컬 검증/diff 확인→제품commit·tracked source와 bundle을 승인된 서버 /tmp/modelnaru-ui-deploy-c2-20261128/release로 직접 전송→제한 Linux Web build→유휴 확인/maintenance lock/앱중지→사전 백업 checksum·격리 복구→기존32테이블 전체행·설정/키/runtime/첨부 hash 검증→Git ff-only 및 Web만 no-deps 교체→원래 API/Gateway 재개→실제 HTTPS/API·임시 사용자UI/배포 Web R3·비교 모의API 검증→중요8테이블/파일/API·DB container/28migration 재대조→임시 자원 정리·기록 commit/서버 동기화. 각 gate 성공 후 다음 단계로 진행한다.

private state는 tmp/ui-c2-deploy-20261128/state.json, rollback은 modelnaru-ui-c2-rollback-web:20261128. 실제 설정/키/데이터는 서버 밖으로 전송하지 않는다. 시험 데이터는 임시 사용자/모의 Provider에 한정하며 유료 호출0, 완료 후 제거·감사 로그 보존. Web 전환 실패는 기존 이미지/서비스를 재개하고 DB를 자동 복원하지 않는다. GitHub 전송 제한은 UI-CD 기록대로 유지하며 이번에도 승인된 운영 서버에 직접 bundle로 반영한다. 검증 결과·실기기/실제 관리자 TOTP·유료 Provider 한계는 TEST_PLAN에 기록한다.

2026-11-29 사후 보존 검사 보완: 재개된 운영에서 기존 한 대화의 새 요청/재생성으로3테이블 hash가 달라졌다. 별도 네트워크 없는 백업 복구 DB와 열별 hash를 비교해 기존 메시지209/분기57 및 모든 저장 설정 보존을 확인했다. 기존 대화1행의 updated_at/active_branch_id와 후속 settings_revision만 변화했으며 실제 설정 열은 모두 동일하다. settings_revision은 chats.repository의 분기 선택에서도 증가하는 상태 카운터다. scripts/deploy-ui-c2.py의 사후 검사에 서버 private 진단 증거 기준 원래 행·열 보존 검사를 추가한다. 해당 대화ID의 세 메타데이터 열과 백업 이후 그 대화에 추가된 행만 허용하며 원래 행 삭제/내용·설정 변경/다른 대화 변화는 계속 실패한다. 전환 시 전체32테이블 검사는 완화하지 않는다. 실제 사용자 활동을 삭제/롤백하지 않으며 새로운 fixture의 API/UI smoke 성공과 보완된 최종 verify를 모두 확인해야 완료한다.

완료: Web9713b45 배포, backup-20261128T145654Z-04f4936c/격리복구·보존 검사·실제 API/UI20·배포 Web78상태·HTTPS·4서비스healthy 및 최종 verify 통과. 임시 자원 정리 완료, 백업/rollback/private 증거 보관. 사후 검증 helper와 문서만 기록 commit으로 서버에 연결하며 제품 이미지는 유지한다. 결과/한계는 TEST_PLAN UI-C2D를 따른다.

## UI-C2 작은 설정 패널 (2026-11-28, 구현·로컬 검증 완료)

사용자 운영 피드백: 추론/템플릿의 전체 폭 설정을 작은 필수 조작 패널로 줄이고 비교 작성 모드는 유지하되 A/B 상세 높이를 확보한다. 메인이 직접 수행한다. baseline1a97c35 clean, 운영 Web b516bea 보존. 계약은 COMPOSER_UX_SPEC C2가 원장이며 기존 API/DB/설정/초안 수명은 유지한다.

순서: ① 공통 위치/포커스 및 추론 간소화→타입/빌드/R3 검증 ② 템플릿 목록·점진적 미리보기→타입/빌드/R3 검증 ③ 비교 상세 분리→타입/빌드/비교 및 N10 회귀→문서·diff 검증. 각 gate 완료 후 다음 단계 착수. 허용 제품 파일은 apps/web/app/composer-tools.tsx, chat-reasoning-control.tsx, chat-template-picker.tsx, chat-comparison.tsx, styles.css; 필요 시 chat-workspace.tsx의 패널 연결만 변경 가능. 시험은 apps/web/test/r3-browser.mjs, comparison-browser.mjs, n10-browser.mjs만. 기록은 COMPOSER_UX_SPEC/DESIGN_SYSTEM/WEB_UI_SPEC/README/TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF와 이 문서. 신규 의존성/파일/API/DB/Provider 요청 계약/인증/운영 변경 금지. 동작 회귀·잘림·비밀값 노출 시 다음 gate를 중단한다. 이번 요청에는 새 운영 배포/GitHub 업로드가 포함되지 않는다.

최종 경계 검사에서 모델 메뉴→추론 클릭 시 두 영역이 함께 남음을 실제 R3에서 재현했다. 메인 판단으로 apps/web/app/chat-model-picker.tsx의 외부 pointerdown 닫기만 추가 허용한다. 모델/검색/즐겨찾기/요청 변경 금지, 닫기는 필터 초안을 유지하고 클릭 대상의 포커스를 가로채지 않는다. 보완 후 R3/N10/비교를 다시 통과해야 완료한다.

① 타입/build/R3 51→② 타입/build/R3 51(시각 검토 후 입력/하단 겹침 보완 포함)→③ 타입/build/비교17/N10 56 순차 통과. 최종 메뉴 겹침 보완 및 강화된 검사는 R3 59/비교19/N10 56·Web41·범위 lint/형식으로 완료했다. 비교 데스크톱 상단 정렬 보완 후 비교19를 다시 검증했다. 신규 파일/의존성/API/DB/운영 변경 없음. 증거와 실기기 미검증 한계는 TEST_PLAN UI-C2를 따른다.

## UI-CD 운영 배포 계약 (2026-11-28, 배포·검증 완료)

사용자가 기존 데이터/설정 보존·사전 백업·사후 정상 동작 검증을 포함한 운영 배포를 승인했다. 서버 read-only 사전 점검: Git72cbc2b0534951b74a66281b7074c90def02b266 clean, API/Web/PostgreSQL/Gateway4 healthy, 여유108GiB. 메인이 직접 배포하며 기존 미커밋 UI-C/A2 제품/문서 전부를 보존한다.

허용: scripts/deploy-ui-c.py(기존 deploy-ui/backup helper 재사용), scripts/ui-c-deployment-browser.mjs(임시 사용자 실제UI), apps/web/test/r3-browser.mjs 및 comparison-browser.mjs의 기존N11 방식 운영Web+모의API 선택 지원, README/DEPLOYMENT_RUNBOOK/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/HANDOFF/TEST_PLAN 배포 기록. 제품 코드/API/DB/migration/패키지·lockfile/인증/배포환경은 변경하지 않는다.

실행 순서: 로컬 검사/제품 commit → tracked source와 Git bundle만 /tmp/modelnaru-ui-deploy-c-20261128/release에 전송 → 제한 Linux Web build(운영계속) → 작업유휴 확인/maintenance lock/앱중지 → 사전백업 checksum·격리복구 → 기존32테이블 전체행·config/secrets/runtime·첨부 hash 확인 → Git ff-only/Web만 no-deps 교체/API·Gateway 원래컨테이너 재개 → HTTPS/health·실제API 무료fixture+실제UI·운영Web 모의API UI검사 → 원래데이터/컨테이너/28migration 재대조 → 임시자원정리/기록 commit·서버동기화. 각 gate 성공 후 다음 단계로 진행했다. 당초 push는 자동 승인 검토에서 GitHub에 대한 비공개 소스 전송 권한 부족으로 거절되어 재시도하지 않았고, 승인된 운영 서버에 직접 bundle을 전달했다.

서버 private state는 tmp/ui-c-deploy-20261128/state.json, rollback Web tag는 modelnaru-ui-c-rollback-web:20261128. 백업·복구/보존 불일치나 health 실패 시 전환을 중단하며 Web 전환 실패는 기존image를 복구하고 상태를 기록한다. 임시 smoke 사용자·Provider·대화만 생성/삭제하고 실제 계정·설정·키를 변경하거나 유료Provider를 호출하지 않는다. 검증용 자격증명은 private 임시파일/메모리만 사용하고 결과에 출력하지 않는다. 서버code 전송은 이 배포 승인에 포함되며 실제 데이터/설정은 서버 밖으로 옮기지 않는다. 사후 source/image와검증/잔여한계는 TEST_PLAN에 기록한다.

결과: Web 제품b516bea38f9220675abb980eb995617e99127215 배포·최종 verify 통과. 백업/보존·276캡처/275디자인 상태의 실제 증거와 R3 스트리밍 검사 도구 보완은 TEST_PLAN UI-CD를 따른다. 제품 이후 변경은 허용된 시험 도구와 기록 문서뿐이며 기록 commit을 서버에 ff-only로 연결한다. 신규 제품 변경·재빌드 없이 전송 폴더/임시 시험 자원 정리 완료. 미완료 외부 작업은 GitHub 동기화이며 별도 전송 승인 전 자동 push하지 않는다.

## UI-C/A2 실행 승인 (2026-11-28, 전체 구현·로컬 검증 완료)

사용자가 UI-C 구현과 UI-A2 개선5건 전체를 승인했다. 기존 문서 변경 보존. C0 확인 뒤 C1→C2→C3→C4→C5→A1~A5를 순차 구현·검증 완료했다. 최종 근거는 TEST_PLAN UI-C/A2이며 아래 계약/표는 실행 시 사용한 기준으로 보존한다. 메인이 직접 수행하며 제품 API/DB/의존성/운영 배포는 변경하지 않는다. 완료 문서에는 README 사용자 조작법 및 DEVELOPMENT_WORKFLOW gate 종료 기록을 포함한다. 최종 검토 보완은 기존 허용 파일에서 템플릿 충돌 복구·적용 중 이동·낮은 화면 조작·최근 적용 표시 수명을 검증한 뒤 종료했다. C1의 공통 초안 저장 hook은 apps/web/app/composer-tools.tsx, 순수 상태 helper는 같은 파일에서 export 가능. 각 기능에서 실제 초안 통합 후 해당 gate로 검증하며 C1은 공통 기반과 기존 화면 회귀를 검사한다.

추가 승인 범위/계약: A1 관리자 폼의 미저장 상태는 admin-workspace의 form 변경/실제 저장성공 통지·reset 기준으로 추적하고 메뉴 전환 시 ChatDialog에서 계속 편집/버리기를 선택한다. 민감값 디스크 저장 금지, 실제 저장 성공 또는 명시 취소 때 해제하고 실패 때 유지한다. 실제 구현은 admin-form-state의 form 식별자 Set과 성공 통지, section/form aria-busy를 사용하며 값은 복사하지 않는다. A2 오류 alert/성공 status 및 필드 연계는 기존 API 문구 유지. A3 로그인 credential 오류만 해당 필드 invalid로 연결하고 서버/네트워크 오류는 설명만 연결. A4 기존 window.confirm 호출을 비동기 공통 ChatDialog로 교체, 기본 focus 취소/Escape/Tab/복귀 및 원래 확인문구·삭제API 횟수 유지. A5 모델 필터 초기화는 검색/Provider/즐겨찾기/이미지/웹 조건만 비우고 모델 선택·저장된 즐겨찾기는 유지한다.

A1~4 허용 파일: apps/web/app/admin-workspace.tsx, user-manager.tsx, provider-manager.tsx, custom-provider-form.tsx, custom-model-form.tsx, access-manager.tsx, server-settings.tsx, title-settings.tsx, summarization-manager.tsx, usage-dashboard.tsx, admin-log-viewer.tsx, chat-template-manager.tsx, entry-workspace.tsx, chat-workspace.tsx, chat-dialog.tsx, styles.css; 필요 생성 admin-form-state.tsx 및 confirm-action.tsx. A5는 chat-model-picker.tsx/styles.css. 관련 시험 n10/n11/r3/comparison-browser.mjs·단위시험 생성 허용. C1~4에서 구조변경에 영향받는 이 네 브라우저 harness 선택자/인수 갱신도 허용(동작 기대 완화 금지). 모든 단계 공통 원장문서 갱신, 실패 시 다음 단계 금지. 최종 전체시험·타입/build/lint/4브라우저/문서 정합성 확인.

## UI-C 작성창 인라인 개선 계획 (2026-11-28, 계획 완료·구현 미착수)

사용자가 승인한 방향: 추론 펼침, 템플릿 목록/미리보기, 비교 작성 모드. 이번 요청은 **계획 작성만**이다. 예정 화면/초안/요청 경계의 원장은 [COMPOSER_UX_SPEC.md](COMPOSER_UX_SPEC.md) C-01~06이고, 이 절은 작업 순서/파일 범위/검증 gate의 원장이다. 기존 UI-A2 미커밋 문서와 운영UI-L3D를 유지한다. UI-A2의 발견3건/제안2건은 이 계획에 자동 편입하지 않는다.

역할: 설계/상태/API 연계·검증·최종 판단은 메인. 현재 하위 에이전트 배정 없음. 수정 허용은 각 단계의 정확한 파일과 공통 기록 문서(COMPOSER_UX_SPEC.md, WEB_UI_SPEC.md, IMPLEMENTATION_PLAN.md, IMPLEMENTATION_STATUS.md, TEST_PLAN.md, HANDOFF.md, 필요한 DESIGN_SYSTEM.md·DECISIONS.md)다. 신규 영구 문서는 AGENTS 등록. API_SPEC/DB/인증/Provider 저장/패키지/lockfile/배포환경 변경은 금지, 계약 확대 필요 시 중단하고 메인이 재설계한다. 유료 호출과 운영 배포 금지. ignored `tmp/ui-c/`는 임시 fixture·결과·캡처 전용이며 실제 비밀값 기록 금지.

| 단계 | 선행 | 작업/수정 허용 파일 | 생성 허용 파일 | 완료 검증 |
| --- | --- | --- | --- | --- |
| C0 계약 확인 | 이번 계획 이후 구현 요청 | 위 공통 문서만; 작업 트리·기준 빌드/최근 검증 확인 | 없음 | 원장/보존 조건·현행 UI-A2 변경 확인, 실제 착수 승인 범위 확인 |
| C1 작성창 확장 영역·초안 수명 | C0 | apps/web/app/chat-workspace.tsx, apps/web/app/styles.css, apps/web/app/chat-scroll.ts, apps/web/test/chat-scroll.test.ts, apps/web/test/n10-browser.mjs | 필요할 때만 apps/web/app/composer-tools.tsx(영역/최소 상태), apps/web/test/composer-tools.test.ts | C-01~03: 위치/한 영역/접기·취소·대화 격리/낮은 화면·스크롤·포커스, 기존 전송·패널 회귀 |
| C2 추론 펼침 | C1 검증 완료 | apps/web/app/chat-reasoning-control.tsx, apps/web/app/chat-workspace.tsx, apps/web/app/composer-tools.tsx(생성됐다면), apps/web/app/styles.css, apps/web/test/r3-browser.mjs, apps/web/test/chat-reasoning.test.ts, apps/web/test/composer-tools.test.ts(생성됐다면) | 없음 | C-04: 디폴트 PATCH/커스텀 메모리/허용값/적용실패·취소·접기, dialog 생성0 |
| C3 템플릿 목록·미리보기 | C2 검증 완료 | apps/web/app/chat-template-picker.tsx, apps/web/app/chat-workspace.tsx, apps/web/app/composer-tools.tsx(존재시), apps/web/app/styles.css, apps/web/test/r3-browser.mjs, apps/web/test/composer-tools.test.ts(존재시) | 없음 | C-06: 검색/선택/최신 preview/excluded 동의/apply·409/응답역전/접기/재조회실패, dialog 생성0 |
| C4 비교 작성 모드 | C3 검증 완료 | apps/web/app/chat-comparison.tsx, apps/web/app/chat-reasoning-control.tsx, apps/web/app/chat-workspace.tsx, apps/web/app/composer-tools.tsx(존재시), apps/web/app/styles.css, apps/web/test/comparison-browser.mjs, apps/web/test/composer-tools.test.ts(존재시), apps/web/test/n10-browser.mjs | 없음 | C-05: A/B 분리/진입·종료/두 모델로 전송·Enter/IME/정확히1POST/4xx/응답불명 같은key·payload/기존결과복원 |
| C5 통합 디자인·회귀·인계 | C4 검증 완료 | apps/web/test/n10-browser.mjs, apps/web/test/n11-browser.mjs, apps/web/test/r3-browser.mjs, apps/web/test/comparison-browser.mjs, apps/web/test/design-system-audit.mjs | 없음 | 최종 두 테마·경계 폭/viewport/키보드/4개브라우저·Web전체시험·타입/build/범위lint·문서/인계 |

파일 생성 허용은 의무가 아니다. 기존 컴포넌트를 우선 재사용하며 범용 상태 머신/새 모달 라이브러리/상태 패키지는 추가하지 않는다. chat-reasoning의 값 계산·API/DB 저장 계약은 유지한다. C5에서 제품 결함을 찾으면 해당 C1~C4의 파일 범위로 돌아가 수정한 뒤 영향 검증을 재수행하고 최종 gate로 복귀한다.

각 단계는 **구현 → 해당 시험 → diff/보존 대조 → TEST_PLAN·STATUS 기록 → 통과 확인**이 끝나야 다음 단계를 시작한다. 선행 구현만 끝났거나 검증 도구가 실패한 상태에서 다음 기능을 만들지 않는다. 테스트를 삭제/skip하거나 기준을 낮추지 않는다. 새 비동기 상태에 의미 있는 단위시험은 추가하되 단순 CSS 선언을 복제하는 시험은 만들지 않는다. 모달 제거로 인한 접근 가능한 이름/region 선택자 갱신은 실제 새 UI 계약과 함께 수행한다.

단계 공통 정적 검사는 변경 TS/TSX lint·형식·Web typecheck. 각 단계의 관련 브라우저 실행 전 Web build, C1/C2/C3/C4 관련 상태 시험과 C5 Web 전체시험/브라우저군을 실행한다. API wire계약이 그대로면 UI 변경만으로 전체 운영/DB 시험을 반복하지 않는다. 각 완료의 정확한 명령·결과·미검증은 TEST_PLAN 원장에 기록한다. 실행은 로컬 모의 API/fixture만 사용한다.

중단 조건: 초안/기존 설정 손실, 다른 대화로 상태 누출, 모드 전환만으로 API 저장/유료 요청, 중복 전송·응답불명 새key 재호출, previewToken 검증 우회, 작성/전송/접기 잘림, 새 의존성/DB/API 변경 필요. 해당 원인을 해결하기 전 후속 단계 불가. 최종 완료는 구현·검증·문서 일치이며 배포는 별도 사용자 요청 시 사전 백업·보존·운영 인수 계약으로 진행한다.


## UI-A2 전체 UI/UX 검사 (2026-11-28, 검사 완료·개선 미구현)

사용자 요청은 전체 검사다. 메인이 현행72cbc2b clean 기준 DESIGN_SYSTEM/WEB_UI_SPEC와 구현을 대조한다. 허용 수정은 이 계획·UI_UX_AUDIT.md(신규)·AGENTS 문서등록·HANDOFF/IMPLEMENTATION_STATUS/TEST_PLAN이며 재현 도구/캡처는 ignored tmp/ui-a2. 제품 코드/DB/API/설정/의존성/운영 배포는 검사 단계에서 변경하지 않는다. 기존 N10/N11/R3/비교 브라우저·Web build/test 및 추가 키보드/오류·확대 검사로 범위와 한계를 기록한다. 완료 조건은 재현 근거와 우선순위·개선안 및 통과/미검증 구분; 실패를 통과로 바꾸지 않고 제품 결함과 검증 도구 문제를 분리한다.

## UI-L3D 운영 반영·검증 완료 (2026-11-27)

Web 제품b78c7bfa91d1966da4910f3b1157d735d240dd26 배포 완료. 사전 backup-20261127T005949Z-38f93d37 및33테이블 격리 복구/credential·첨부6 검증 통과. 기존32테이블·보호파일/첨부 hash·API/DB container·28migration 보존,4서비스healthy. 실제 운영Web을 대상으로 light/dark·8폭·게스트 링크 유무·오류 상태64조건에서 양쪽 top/bottom/height 차이1px 이내와 모바일 세로배치·가로 넘침 없음/pageerror0 확인. 이 브라우저 검사는 모의 인증API이며 운영API 요청0; 별도 공개HTTPS4조건과 내부TLS 검증 통과. API 기능 변경이 없어 실제계정 로그인/유료 호출은 재실행하지 않았다.

서버 tmp/ui-l3-deploy-20261127/state.json 및 결과JSON·백업·modelnaru-ui-l3-rollback-web:20261127 보존. 배포 도구는 scripts/deploy-ui-l3.py, baseline ce96a8d 전용이므로 재사용 전 새 계약 필요. build→deploy→verify 각 성공 후 진행했다. 검증 후 /tmp/modelnaru-ui-deploy-l3-20261127 전송폴더 정리, builder/복원 컨테이너 자동 제거. 이전 미배포 문구는 과거 기록. 다음 작업은 사용자 운영 피드백이다.


## UI-L3D 승인 배포 (2026-11-27)

사용자 승인으로 기존 ce96a8d baseline에서 Web만 배포한다. scripts/deploy-ui-l3.py는 검증된 UI-F 절차를 새 baseline/고유경로/제품CSS1파일 allowlist/64조건 브라우저 결과에 맞춘 도구다. 메인이 백업·격리복구→보존대조→Web전환→health/TLS/운영Web64조건 검증→임시정리 순서로 진행한다. API/DB container·28migration·설정/키/첨부를 유지하고 유료 호출/초기화 금지. tmp/ui-l3-deploy-20261127 state와 backup/rollback 보존. 실패 시 다음 단계 중단 및 기존 Web복구. 허용 변경은 CSS/관련문서·본 도구 및 ignored tmp 검사파일이다.

## UI-L3 메인 양쪽 영역 정렬 (2026-11-27, 로컬 구현·검증 완료)

메인 담당. 선행 UI-L2D 완료/HEAD ce96a8d clean. WEB_UI_SPEC UI-L3 및 DESIGN_SYSTEM 6/11 기준으로 apps/web/app/styles.css와 WEB_UI_SPEC/TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF/본 계획만 수정한다. 1024px 이상에서 안내·로그인 영역의 위/아래/높이를 일치시키고 1024px 미만 세로배치와 관리자·게스트 화면을 보존한다. 고정 높이/본문 잘림 없이 긴 오류도 수용. API/DB/설정/인증/의존성/운영 배포는 범위 밖. 임시 브라우저 도구/캡처는 ignored tmp/ui-l3에 생성 가능. 완료 조건은 두 테마·경계 폭·게스트 링크 유무·오류 상태의 실제 bounds 차이1px 이내/가로 넘침 없음 및 Web build/형식 검사. 실패 시 후속 배포하지 않고 원인 수정한다.

## UI-L2D 운영 배포 완료 (2026-11-27)

제품850263c9da1ef1366cbb78b42cb7821ad413b473을 기존 mihoservice_server /home/totquf4171/modelnaru-git에 API/Web 함께 배포했다. 메인은 사용자 로그인만, 관리자 주소는 https://chat.mihoservice.xyz/admin/login 이며 ID·비밀번호→TOTP 순서다. 기존 계정/DB28migration/발급 세션/config/키/첨부를 유지했다. 사전 backup-20261127T004424Z-7f9258c1 checksum·33테이블 격리복구/credential 복호화/첨부6 검증 통과. 전환 전 기존32테이블 전체 hash와 보호파일6·첨부6 byte/hash 동일, PostgreSQL container 동일. 최종4서비스healthy·공개HTTPS10조건·내부TLS·무료 실제API/사용자UI16캡처·배포Web188캡처/187디자인 상태 위반0을 확인했다.

최초 실제 브라우저 검사에서 모바일 viewport 변경 직후 상태 전환과 검사 사이 경합으로 멈췄다. 도구에 두 animation frame 대기를 추가한 후 동일 검사를 통과했다. 운영 앱 변경은 없었다. 사후 provider_models hash 차이는 격리 백업과 열별 비교로 기존 모델 한 개의 updated_at만 변경됨을 확인했다. 감사 로그의 관리자 enabled→disabled(00:46:13 UTC)와 일치하며 모든 모델 실제 값·행 집합은 동일했다. 이를 private state의 acceptedModelTimestampDrift에 원본/현재 hash와 근거로 제한해 기록하고 나머지 보존 검사를 유지했다. 운영 중 관리자 활동을 되돌리지 않았다.

무료 smoke는 임시 사용자·모의 Provider로 로그인/생성/비교/수정·삭제/검색·내보내기/출처/추론 override와 디폴트 보존을 검사했고 mock4회·유료0회, 생성 fixture와 자격증명을 정리했다. 배포 Web의 관리자 단계/만료/재입력/역할 이동 검사는 모의 API를 사용하며 운영 API 호출0이다. 실제 운영 API는 인증 전 접근401·잘못된 입력400·challenge 없는 TOTP401·취소204·session 미발급을 확인했다. 실제 관리자 자격증명으로 성공 로그인을 자동 수행하지 않았으므로 해당 사용자 인수는 별도다. 기존 로컬 API283/Web40 등은 TEST_PLAN UI-L2 기록을 참조하며 배포 중 불필요하게 재실행하지 않았다.

서버 tmp/ui-l2-deploy-20261127/state.json·검증 JSON과 backup·modelnaru-ui-l2-rollback-{api,web,migrate,admin-tool}:20261127을 보존한다. 제품 이후 배포 도구/문서 보완은 별도 기록 커밋으로 동기화한다. /tmp/modelnaru-ui-deploy-l2-20261127은 검증 완료 후 정리하며 builder/복원·smoke 컨테이너는 각 finally에서 제거했다. 다음 작업은 사용자 운영 피드백 처리이고 자동 reset/유료시험/재배포는 하지 않는다. 아래 미배포 표현은 이전 시점 기록이다.


## UI-L2D 승인 운영 배포 계약 (2026-11-27, 진행 중)

사용자가 운영 배포와 검증을 승인했다. 메인이 기존 baseline3f50732/28migration을 확인하고 scripts/deploy-ui-l2.py 및 scripts/ui-l2-deployment-browser.mjs만 추가하여 기존 검증 도구를 재사용한다. 제품/시험/UI-L2 문서 변경 전부 보존. 기존 서버의 config/secret/DB/첨부/계정/세션을 초기화하지 않는다. 별도 Linux build → 유휴 확인/중지 → 사전 백업·검증·격리 복구 → 전체 기존 행/파일 hash 대조 → ff-only/API·Web 교체 → health/TLS/무료 fixture·배포 Web 브라우저 검증 → 임시 fixture/전송 폴더 정리 순서다. 작업 경로는 /tmp/modelnaru-ui-deploy-l2-20261127/release, private 상태는 기존 설치 tmp/ui-l2-deploy-20261127/state.json, rollback은 modelnaru-ui-l2-rollback-{api,web,migrate,admin-tool}:20261127. 소스만 전송하고 실제 설정/키는 서버에 유지한다. 백업 실패/보존 불일치/health 실패 시 다음 단계 중단, 기존 복구 절차를 적용한다. 관리자 실제 비밀번호/TOTP를 요청하거나 변경하지 않으며 실제 관리자 인증 성공은 별도 사용자 인수 범위이고 배포 UI의 단계별 동작은 모의 API, 실제 운영 API의 인증 경계는 비인증 HTTP로 검증한다. 운영 timer·유료 호출·의존성/배포 환경 변경 금지. 결과는 TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF 및 본 문서에 기록한다.

## UI-L2 관리자 순차 인증 (2026-11-27, 로컬 구현·검증 완료)

완료: 서버 첫 요소 검증/challenge·TOTP 완료 세션/취소와 순차 폼을 구현했다. 인증45시험 포함 API283통과/기존 PostgreSQL17skip, Web40·API/Web typecheck/build·범위 lint/형식, 실제 Nest HTTP(메모리 repository) 세션401→200·재사용401, N11 188캡처/187디자인 위반0 검증 종료. 상세 근거/제한은 TEST_PLAN UI-L2. UI-L 미커밋 변경·DB28migration·계정/설정/기존 session API 보존. 이번도 미커밋·운영 미반영이며 배포에는 API/Web 함께 갱신이 필요하다.

임시 검증 보완 허용: ignored tmp/ui-l2-checks/http-smoke.mjs에서 실제 빌드된 AuthController/AuthService를 Nest HTTP로 실행하고, repository만 메모리 fixture로 대체해 challenge-cookie/첫 단계 session401/TOTP완료/session200/재사용 거부를 검증한다. 운영/실DB/실키 접근과 의존성 추가는 금지하며 서버는 finally에서 종료하고 결과는 비밀값 없는 요약 JSON만 기록한다.

사용자는 관리자 로그인을 ID/비밀번호→TOTP 순서로 변경하도록 요청했다. 선행 UI-L의 미커밋 변경 전부 보존. 메인이 인증 설계/API·보안·상태 구현/원인 분석/검증을 직접 수행한다. 단순 화면 숨김이 아니라 서버의 첫 요소 검증 후 challenge를 발급하고 TOTP 성공 시에만 기존 session을 생성한다. API 계약은 API_SPEC UI-L2, 보안 계약은 SECURITY_SPEC UI-L2, 화면은 WEB_UI_SPEC UI-L2가 원장이다. 기존 계정/설정/TOTP secret/인증 cookie/DB28migration·사용자/게스트 로그인·legacy 두 요소 동시 API는 유지한다. 운영 배포/실계정·키 접근 금지.

수정 허용: apps/api/src/auth.service.ts(5분 일회용 challenge·기존 제한/세션 생성 재사용), auth.controller.ts(시작/TOTP/취소 endpoint·전용 cookie), apps/api/test/auth.service.test.ts 및 auth.controller.test.ts(권한/쿠키/만료/제한/재사용/동시성 검사), apps/web/app/entry-workspace.tsx(순차 폼/비밀번호 제거/뒤로가기·만료), apps/web/app/styles.css(보조 버튼/단계 표기), apps/web/test/n11-browser.mjs(fixture·순차 로그인/오류/만료/뒤로가기·반응형), apps/web/test/n13-integration.mjs 및 n13-server-acceptance.mjs(관리자 ID/비밀번호 다음 로그인 클릭, 최종 버튼명을 인증하고 로그인으로 변경). 파일 생성/패키지·환경·DB schema 변경 없음. code_light에는 N13 두 파일의 위2가지 기계적 수정만 배정한다.

문서 허용 API_SPEC/SECURITY_SPEC/WEB_UI_SPEC/ADMIN_LOGGING_SPEC/DECISIONS/README/DEPLOYMENT_RUNBOOK/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF. 순서: 계약→API/서비스·보안시험→Web 순차 폼/fixture→API/Web typecheck/test/build·lifecycle/범위 lint/형식→실제 Next/Edge N11→문서 인계. TOTP 미완료 상태의 session 발급/보호 API 접근, 실패 제한 우회, credential 저장/출력/전송 발견 시 중단해 해결한다. 완료는 필수 검사 통과·범위/보존 대조와 미배포 인계다. API 메모리 challenge는 현재 단일 API 프로세스 한정이며 재시작 시 처음부터 재로그인; 다중 인스턴스는 공유 원자 저장소 도입 전 보류한다.

## UI-L 로그인 경로 분리 (2026-11-27, 로컬 구현·검증 완료)

완료: 지정 Web5파일(신규 경로2개 포함)·시험3파일 수정, Web40시험/typecheck/build·범위 lint/형식·N11 178캡처/177디자인 상태 위반0 및 역할별 라우팅5묶음 검증을 종료했다. 결과/실서버 미검증 범위는 TEST_PLAN UI-L. 기존 데이터/설정/API·인증 정책 유지, 미커밋 변경을 보존한다. 운영은 UI-FD Web40036a0/API d1d7dd1 그대로이며 UI-L은 미배포다.

사용자가 제안한 `/` 사용자 로그인·`/admin/login` 관리자 로그인·`/admin` 관리 화면 분리를 승인했다. 선행 UI-FD 배포 완료, 시작 HEAD3f50732·작업 트리 clean. 화면/경계 계약은 WEB_UI_SPEC UI-L, 보안 원장은 SECURITY_SPEC, 디자인은 DESIGN_SYSTEM이다. 메인이 요구/라우팅/세션 처리·구현·검증을 맡는다. 기존 계정·세션 cookie·ID/비밀번호/TOTP·CSRF·API 권한·DB·설정·게스트 기능·디자인 토큰은 보존한다. 이번은 로컬 개선이며 운영 재배포는 포함하지 않는다.

제품 수정 허용: apps/web/app/entry-workspace.tsx(명시적인 user/guest/admin-login/admin 진입 모드·역할별 이동·탭 제거·관리자 전용 로그인 카드), apps/web/app/guest/page.tsx(진입 prop), apps/web/app/styles.css(사용하지 않는 탭 규칙 제거·관리자 로그인 카드의 중앙1열/제목·돌아가기 링크). 생성 허용: apps/web/app/admin/page.tsx, apps/web/app/admin/login/page.tsx(진입 모드와 noindex metadata). API/DB·권한 정책/패키지/배포 설정 변경·실계정/키 접근·유료 호출 금지.

검증 수정 허용: apps/web/test/n11-browser.mjs(탭 전환 검사를 각 URL/역할 경계·로그아웃/새로고침·TOTP·관리자 API 미요청 검사로 교체), apps/web/test/n13-integration.mjs 및 n13-server-acceptance.mjs(기존 관리자 로그인 진입2줄만 `/admin/login` 직접 탐색1줄로 교체). code_light에는 마지막2파일의 해당 기계적 교체만 배정하며 그 외 파일/명세/테스트 기대·환경·자격증명 변경 금지. 문서 허용 WEB_UI_SPEC/SECURITY_SPEC/README/DEPLOYMENT_RUNBOOK/IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF. API·DB 계약은 그대로이므로 해당 기준 문서 변경 불필요.

순서: 기준/경계 명세→제품·기존 시험 경로 수정→Web typecheck/단위/lint/format/build→실제 Next/Edge N11의 light/dark·320~2560·낮은 높이/오류/역할별 진입·기존 관리자/사용자/게스트 회귀→문서 인계. 필수 검사 실패 또는 기존 세션/데이터 보존을 해치는 변경 발견 시 완료 처리하지 않는다. 완료는 위 검증 통과 및 로컬/운영 상태 구분이며 새 운영 배포·실DB N13 실행은 별도다.

## UI-FD Provider 버튼 운영 배포 (2026-11-27, 배포·검증 완료)

완료: Web 제품40036a0, backup-20261127T000646Z-c65eef13·33테이블 격리복구, 기존32테이블/6보호파일/6첨부/28migration/API·DB container 보존,4서비스healthy·외부HTTPS/내부TLS·실제배포UI176캡처 검증을 통과했다. 임시 전송 폴더·builder/복원 자원을 정리했다. 정확한 근거/검증 한계는 TEST_PLAN UI-FD이며 아래 UI-F 미배포 문구는 이전 단계 기록이다.

검증 경로 보완: 실제 외부 N11/HTTPS는 통과했지만 서버에서 공인 주소로 재진입하는 curl은 연결 timeout이었다. 서버 검증 curl은 --resolve로 동일 호스트명/인증서의127.0.0.1:443을 사용하고, 외부 클라이언트에서 별도로 /·live·ready200/비인증 관리자401을 기록한 public-http.json을 함께 검증한다. 서비스/네트워크 설정 변경은 없고 deploy-ui-f.py의 verify만 수정한다. 수정 helper는 임시 전송 폴더에 반영하고 최종 기록 커밋에도 포함하며 Web 제품release40036a0은 유지한다.

선행 UI-F 검증 완료. 사용자 서버 배포/검증 요청으로 해당 미배포 조건을 이번 배포에 한해 대체한다. 기준 로컬/서버 HEAD7cd76e942f21dade5982922e3653881d47a31840, 서버 tracked clean·4서비스healthy. 메인이 배포/보존/실패 복구/최종 판단을 직접 수행한다. 운영 root /home/totquf4171/modelnaru-git·SSH mihoservice_server·HTTPS chat.mihoservice.xyz 유지. 기존9개 미커밋 파일을 보존해 release로 고정한다.

추가 생성 허용 scripts/deploy-ui-f.py: 기존 deploy-ui.py의 읽기/보존 helper와 backup.py 재사용, 새 tmp/ui-f-deploy-20261127·builder·rollback 태그로 분리, 기존 Dockerfile의 Web target만 빌드하고 Web만 no-deps 교체한다. API/DB container·이미지·28migration·설정/키/첨부·운영 포트/배포 설정은 보존한다. backup 일관성 확보 시 기존 앱만 잠시 중지하며 백업 생성/checksum/격리복구·원래32테이블 해시/파일 대조 통과 후 전환한다. 기존 백업은 삭제하지 않는다. 새 migration 실행·init/reset·자격증명 재발급·유료 호출 금지.

수정 허용 apps/web/test/n11-browser.mjs: 선택적 MODELNARU_WEB_ORIGIN=https://chat.mihoservice.xyz 경로에서 실제 HTTPS HTML/JS/CSS를 읽고 모든 /api 요청은 loopback fixture로 가로채어 관리자 상태/변경을 검증한다. 운영에 GET/HEAD 이외 요청을 보내지 않는 차단을 두며 실제 관리자 자격증명/데이터는 사용하지 않는다. 이 결과는 배포된 UI 검증이며 운영 관리자 인증/저장 API 검증으로 표현하지 않는다. 원래 로컬 실행 경로 보존. 새 검증 도구/명령 문서는 README/DEPLOYMENT_RUNBOOK, 진행/결과/인계는 IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN/HANDOFF만 수정한다.

순서: 계약/기존 diff·검증 근거 확인→helper/시험 경로 lint·구문/로컬 회귀→commit/code-only archive+bundle 전송→서비스 유지한 Linux build→유휴/maintenance lock→백업·격리복구/보존 대조→Git ff-only·Web만 교체→4서비스health·실제 HTTPS/비인증401·배포 UI N11 검증→원본/자원정리·결과 기록. 각 단계 성공 후 다음 단계로 진행한다. 서버 임시 전송 root는 /tmp/modelnaru-ui-deploy-f-20261127만 사용한다. 실패 시 원본 DB 복원 없이 보존한 Web image로 회복하고 원인을 해결하며, 검증 미완료를 배포 완료로 기록하지 않는다. 보조 code_light는 지정 로컬 결과12조건/변경3파일만 읽기 집계하며 서버/수정/비밀값 접근 금지.

## UI-F Provider 버튼 후속 보완 (2026-11-27, 구현·검증 완료)

완료: 지정3파일 스타일/클래스 수정, Web typecheck/build·범위 ESLint/Prettier·N11 브라우저176캡처 검증 종료. 모델 전환4조건의 행 배치 동일·두 취소 폼8조건의 공통 스타일/저장 없음 확인. 결과/한계는 TEST_PLAN UI-F. 이번 후속 변경은 로컬 미커밋·운영 미반영이다.

선행 UI-D 배포·검증 완료, 시작 HEAD7cd76e9·작업 트리 clean. 사용자 요청은 내장/커스텀 Provider 수정의 취소 버튼을 공통 보조 버튼으로 맞추고, 모델의 사용 중/사용 안 함 전환 시 폭 변화와 주변 이동을 없애는 것이다. 기준 DESIGN_SYSTEM 7·9절, 동작 원장 WEB_UI_SPEC. 메인이 원인·계약·검증·최종 판단을 맡고 code_light에는 아래 확정된3파일의 기계적 변경만 배정한다.

제품 수정 허용: apps/web/app/custom-provider-form.tsx 및 provider-manager.tsx의 Provider 수정 취소 버튼에 기존 quiet-button 적용, provider-manager.tsx의 모델 상태 버튼에 상태와 무관한 provider-model-status 클래스 추가(활성 클래스 유지), apps/web/app/styles.css의 해당 버튼에 min-inline-size:96px 추가. 모바일의 가용 폭 채움과 기존44px 높이·활성색은 유지한다. 생성 파일 없음. 저장/취소 처리·API/DB·모델 정렬/권한·설정·의존성·배포 환경 변경 금지. 운영 배포는 이번 추가 수정에 포함하지 않는다.

메인 수정 허용: apps/web/test/n11-browser.mjs에 두 취소 폼의 light/dark·320/1440px computed style 및 취소 시 저장 없음, 모델 상태 전환의 폭/주변 위치 동일 검사 추가. 문서는 IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/HANDOFF/WEB_UI_SPEC/TEST_PLAN만 수정한다. 검증 순서: diff/형식·Web typecheck/build→N11 실제 브라우저 회귀→문서 결과 기록. 완료는 요구 동작/스타일·보존 조건과 필수 검사 통과, 중단은 범위 밖 변경 필요 또는 필수 검증 실패이며 미검증을 성공으로 기록하지 않는다.

## UI-D 운영 배포 실행 계약 (2026-11-27, 배포·검증 완료)

완료: 제품d1d7dd1 배포, 사전 백업/33테이블 격리복구,28migration·원본 데이터/설정/DB container 보존,4서비스healthy·HTTPS200·무료API 및 실브라우저16캡처 검증, fixture/임시자원 정리를 완료했다. TEST_PLAN UI-D가 결과 원장이다.

사용자가 UI-R/UI-A 개선을 기존 데이터·설정 보존, 사전 백업, 사후 정상 동작 검증 조건으로 배포하도록 승인했다. 이전 운영 미반영 조건을 이번 배포에 한해 대체한다. 메인이 배포·보존 판단을 직접 수행한다. 기준은 로컬/서버 HEAD abc97b8, 서버 tracked clean·4서비스 healthy·migration28이며 정확한 상태는 실행 때 재확인한다. 운영 root /home/totquf4171/modelnaru-git, SSH mihoservice_server, HTTPS chat.mihoservice.xyz, 기존 PostgreSQL 컨테이너·설정·키·첨부·Nginx·인증서·포트는 보존한다. 새 migration/의존성 변경은 없다.

생성 허용 scripts/deploy-ui.py, scripts/ui-deployment-smoke.mjs, scripts/ui-deployment-browser.mjs. 검증된 R4 배포/무료 smoke 도구를 재사용하되 별도 UI-D 상태/rollback tag/builder/fixture 이름으로 충돌을 피하고, 기존28 migration 바이트/checksum 일치 및 추론 override/원래 설정 보존·실제 배포 UI를 추가 검증한다. 수정 허용 문서 README, DEPLOYMENT_RUNBOOK, DEPLOYMENT_PROFILE, IMPLEMENTATION_PLAN, IMPLEMENTATION_STATUS, HANDOFF, TEST_PLAN, AGENTS(신규 도구 설명은 기존 문서에 등록), eslint.config.mjs(새 JavaScript 검증 스크립트의 기존 규칙 등록만). 제품 코드 추가 변경은 결함 원인과 범위를 먼저 기록한다. 원래 UI-R/UI-A 미커밋 파일은 전부 보존하고 릴리스로 commit한다. 비밀값 없는 tracked code archive/bundle만 새 /tmp/modelnaru-ui-deploy-* 폴더에 전송한다.

순서: 사전 범위/로컬 검증→release 고정→서비스 실행 상태에서 제한 builder Linux API/Web/admin build→유휴/maintenance lock·앱 중지→backup/checksum/격리restore→원래 모든 행/설정/첨부 snapshot→Git ff-only·동일28 migration 검증→API/Web만 no-deps 교체→health/HTTPS→임시 fixture를 통한 무료 API/실브라우저 smoke→fixture/시험자원 정리→원본보존 확인/문서화. 각 선행 검증이 성공한 뒤 다음 단계로 진행한다. DB 교체·init/reset·키 재발급·기존 계정 변경·유료 Provider 호출은 금지한다. smoke는 무작위 새 사용자/키 없는 로컬 mock Provider만 사용하며 임시 자격증명은 서버0700/0600 파일과 브라우저 메모리에만 두고 출력하지 않는다. 브라우저 검사 후 정확한 fixture UUID를 정리한다. 실패는 서비스를 안전한 상태로 유지하며 백업과 rollback 이미지를 보존해 원인을 해결한다. 완료는 백업 복원 가능·보존 대조·서비스/정상 기능 검증·자원 정리와 최종 인계다.

보조 code_light는 지정한4개 로컬 브라우저 결과/디자인 보고서의 수치와 migration/lockfile/환경 경로 Git 변경 여부만 읽기 전용으로 집계한다. 서버/비밀값/파일 수정은 금지하며 배포·원인 판단은 메인이 맡는다.

## UI-A 전체 디자인 시스템 대조·개선 (2026-11-27, 구현·검증 완료)

완료 결과: 아래 계약의 수정과 검증을 종료했다. Web40시험·타입/빌드·전체 lint·브라우저283캡처/282상태 디자인 검사 불일치0건. 기준선/실패 원인과 보완/검증 범위·한계는 TEST_PLAN UI-A에 기록했다. 이전 미커밋 변경을 보존했고 운영 배포는 수행하지 않았다.

선행: UI-R 구현/검증 완료, 미커밋 소스·문서 전부 보존. 메인은 전체 화면/상태와 computed style을 조사하고 원인·수정·검증·최종 판단을 맡는다. 목표는 DESIGN_SYSTEM.md의13개 분야와 실제 로그인/게스트/대화/비교/관리자 화면 사이의 불일치 제거다. API/DB/권한/저장값/의존성/배포 환경은 변경하지 않는다. 운영 배포·유료 Provider 호출은 범위 밖이다.

점검·문서 허용: IMPLEMENTATION_PLAN.md, IMPLEMENTATION_STATUS.md, HANDOFF.md, TEST_PLAN.md, WEB_UI_SPEC.md, DESIGN_SYSTEM.md(규칙 완화가 아닌 적용 명확화/검증 범위 기록), AGENTS.md(새 문서 등록 필요 시). 시험 허용: apps/web/test/n11-browser.mjs, r3-browser.mjs, comparison-browser.mjs; 신규 공통 검사 apps/web/test/design-system-audit.mjs. 제품 수정은 조사 후 아래 정확한 파일·규칙을 추가하고 시작한다. 시작 snapshot/해시는 ignored tmp/design-system-audit/before에 보존한다.

제한 작업 계약: 보조 code_light는 DESIGN_SYSTEM 색상 표와 styles.css의 root/light/dark 토큰 및 control-line 선언만 읽어 대비 수치를 산출한다. 파일 수정·추가, 서비스/키 접근, 패키지/환경 변경 금지. 일반 본문/강조색 위 글자4.5:1, 컨트롤 경계3:1 비교를 표로 보고하고 실제 적용 여부는 메인이 확인한다. 토큰 파싱 불가 시 추측하지 말고 해당 조합만 미검증 보고한다.

검증 순서: 기존 화면별 harness에 실제 렌더링 검사 추가→기준선 불일치 기록→공통 원인 수정→해당 화면 재검증→전체 Web 단위/typecheck/build/lint 및 로그인·게스트/대화/비교/관리자 브라우저 회귀. light/dark·320~1440 경계·저높이/확대·키보드/reduced-motion 포함. 완료는 불일치 해결과 문서 결과 일치, 중단은 기존 기능/데이터 보존을 해칠 원인 발견 또는 재현 불가능한 검사 환경이며 미검증을 성공으로 기록하지 않는다.


### UI-A 수정 계약 (기준선 실제 화면 확인 후)

최종 범위 보완: 기존 n10-browser.mjs도 공통 디자인 검사를 연결해 첨부·스트리밍·Markdown 표/코드·좁은 높이/IME 흐름을 검증한다. 수정 허용은 검사 연결과 현재 DOM의 동일 동작을 가리키는 selector 보완뿐이다. 기존 동작 기대/보안 검사는 완화하지 않는다.

N10 현행 기준 보완: 기존 N10의 작성창 무조건1행/최대160px 검사는 UI-R 이후 모델+추론 묶음을 모바일에서 별도44px행으로 두는 DESIGN_SYSTEM §7/§11과 충돌한다. 모바일은 기존 상한에 추가 행44px만 반영하고, 모델·추론 같은 줄/다른 버튼 둘째 줄/각44px/작성창 안 포함을 좌표로 검사한다. 실제 첨부 유지 checkbox label 높이18px도 발견해 styles.css에서44px로 수정한다.

같은 N10의 대화목록 높이88~96px은 제목 조작행28px에 기반한 과거 기준이다. UI-A의44px 조작행2개와 기존 상하8px 여백을 보존하면104px+테두리가 필요하다. 목록은104~112px 상한과 버튼별44px/영역 내 포함을 함께 검증하며 클릭영역을 축소해 과거 검사에 맞추지 않는다.

N10 실제 결함 보완:1024px에서 양쪽 패널을 모두 열면 모델 선택 폭16px로 압축되어 추론 버튼이 클릭을 가렸다. CSS의 모델 grid 최소44px를 보장하고1024~1199px 양쪽 패널 상태에 모바일과 같은2행 배치를 적용한다. DESIGN_SYSTEM §11의 실제 가용폭 기준으로 명시하며 자동 검사의 기준값을 낮추지 않는다.

N10 측정 안정화: viewport 변경 직후 기존 visualViewport resize handler가 CSS 높이를 갱신하기 전에 측정하는 경합을 확인했다(실패 직후 캡처는 정상450px 안에 위치). harness에서 해당 CSS 변수/viewport 일치와2개 프레임을 기다린 뒤 원래 경계 검사를 수행한다. 타임아웃/경계값 완화나 제품 높이 처리 변경은 없다.

N10 최종 캡처의 긴 제목/320px에서 toolbar 버튼 글자가 축소된 버튼 밖으로 튀어 제목과 겹침을 확인했다. styles.css에서 toolbar 버튼 축소를 막고 제목 영역만 가용폭에서 말줄임하며8px 간격을 사용한다. 공통 검사에 실제 버튼 label의 경계 내 포함을 추가한다.

검사 등록 허용: eslint.config.mjs의 기존 JavaScript harness 목록에 design-system-audit.mjs를 추가한다. 전체 lint 실행에서 기존 scripts/r4-deployment-smoke.mjs도 같은 목록에서 누락되어 TypeScript parser 정보 없이 await-thenable이 실행되는 오류를 확인했다. 이 파일도 기존 JavaScript 검사 설정에 등록하며 스크립트 내용·기존 규칙·의존성은 변경하지 않는다. 모바일 모델 메뉴의 화면 높이를 강제하던 inset은 내용 높이와 최대 가용 높이로 제한해 짧은 목록의 빈 공간을 제거한다. 추가 검증은 낮은 viewport와 reduced-motion·실제 키보드 focus 측정이며 물리 기기/OS 확대 검증과 구분한다.

수정 허용: apps/web/app/styles.css(공통 글자 최소/44px영역/8px컨트롤·16px모달/매트표면·대비/경계·focus·줄바꿈), chat-icons.tsx(공통 별 아이콘), chat-model-picker.tsx(기존 별SVG 재사용·검색/필터 label), admin-log-viewer.tsx(필터 label·닫기 공통 아이콘), provider-parameter-fields.tsx(실제 검사에서 이름 없는 공통 파라미터 input/select/textarea 확인: useId로 보이는 제목 label·설명을 해당 필드와 연결). 기존 동작/API 호출/저장값은 유지한다. 메인은 CSS·레이아웃 수정과 검증을 직접 수행한다. 추가 발견으로 다른 제품 파일이 필요하면 원인/범위를 먼저 기록한다.

code_light의 다음 단순 수정은 styles.css의 지정된 설명글자 선언만12px로 바꾸는 작업이다. 허용 원본 줄 번호152,759,1198,1243,1267,1295,1312,1335,1401,1462,1549,1740,2263,2311,2395,2402,2528,2575,2754,2973,3024,3149,3228이며 값이10/11px임을 확인한 경우만 수정한다. 다른 선언/파일/공통 동작/환경 변경 금지, 기대값이 다르면 해당 위치를 멈추고 보고한다. 메인은 같은 CSS를 워커 완료 전 편집하지 않고 결과 diff와 브라우저를 검증한다.

## UI/UX 디자인 시스템·작성창 개선 (2026-11-27, 구현·검증 완료)

사용자 요청: 현행 콘셉트의13개 분야 DESIGN_SYSTEM 작성→불일치 개선→비교아이콘→사용자 말풍선 최소너비→모델 옆 기본/커스텀 추론 게이지. 담당 메인. 선행 운영 R4배포/검증 완료, 시작 HEADabc97b8 및 clean. 기존 데이터/설정/의존성/인증 보존, 실키 호출·운영 자동재배포 금지.

1단계 문서/시각: 생성 DESIGN_SYSTEM.md; 수정 AGENTS.md, WEB_UI_SPEC.md, IMPLEMENTATION_PLAN.md, IMPLEMENTATION_STATUS.md, HANDOFF.md, TEST_PLAN.md. 구현 허용 apps/web/app/styles.css, chat-icons.tsx, chat-workspace.tsx. 검증 보완 허용 apps/web/test/r3-browser.mjs, comparison-browser.mjs, n11-browser.mjs. 디자인 원장은 DESIGN_SYSTEM, 화면 동작은 WEB_UI_SPEC. 기존 컴포넌트/네이티브 컨트롤 재사용, 불필요한 전역CSS 재작성·패키지 추가 금지. 색/포커스/target·짧은/긴 메시지·dark/light·경계 폭·기존대화/비교/관리자 회귀를 직접 검증한다.

2단계 추론: 사용자의 커스텀 범위 답변 및 현재 API 흐름 조사 후 정확한 추가 파일/API 계약을 아래 확정하고 구현한다. 미정인 요청 형식이나 저장 범위를 추측한 하위 작업 배정 금지. 기본/커스텀 전환이 기존 설정을 지우지 않아야 한다. 추론 capability와 실제 지원은 구분하고 잘못된 값/형식은 요청 경계에서 거부한다. 완료조건은 문서·타입/빌드/관련자동시험·실제브라우저 회귀 종료 및 검증 한계 기록이다.

### 추론 조절 추가 실행 계약 (UI-R)

해석: 관리자 모델별 허용 설정 UI를 제거하되 기존 reasoning_config/API/DB는 보존한다. 기본 경로는 기존 정책/대화 generationParameters를 그대로 사용하고, 커스텀은 명시적 job 요청의 reasoning 필드로만 우회한다. UI 커스텀 선택은 현재 작업공간 메모리에서 대화ID+모델ID별 유지하며 새로고침/로그아웃 시 기본으로 돌아간다. 기본 값 조절은 기존 revision PATCH로 저장한다. 이 보존 차이는 UI에 짧게 안내한다. 커스텀 지원을 실제 모델 지원 보증으로 표시하지 않는다.

수정 허용 추가: apps/web/app/provider-manager.tsx, model-reasoning-form.tsx, chat-comparison.tsx; apps/api/src/access.service.ts, chats.controller.ts, chat-jobs.service.ts. 생성 허용 apps/web/app/chat-reasoning.ts, chat-reasoning-control.tsx 및 apps/web/test/chat-reasoning.test.ts; apps/api/src/chat-reasoning.ts 및 apps/api/test/chat-reasoning.test.ts. 기존 테스트 수정 허용 apps/api/test/chats.controller.test.ts, chat-jobs-http-postgres.test.ts, chat-comparisons-http-postgres.test.ts; 앞서 지정한 web브라우저3개. 명세 수정 허용 API_SPEC.md, AI_INTEGRATION_SPEC.md, CHAT_STATE_SPEC.md, PROVIDER_REGISTRATION_SPEC.md, PROVIDER_CONTRACT_TESTS.md, DATABASE_SCHEMA.md(기존snapshot 재사용 기록만), DESIGN_SYSTEM.md, DECISIONS.md, README.md(사용자 추론 조절 사용법) 및 위 상태/인계문서.

입력 계약: job/수정/재생성의 optional reasoning={mode,value,tokenParameter?}, 비교 각models 원소에도 동일. 모드는 openai-effort/gemini-level/gemini-budget/anthropic-adaptive/anthropic-budget/novelai-toggle; protocol와 enum/정수 범위를 서버가 검증한다. 잘못된 mode/범위는400 CHAT_INPUT_INVALID, protocol/출력한도 충돌은 기존400 CHAT_PARAMETER_INVALID이며 job/과금예약 전 거부. 임의 JSON/body/key/endpoint는 허용하지 않는다. 출력한도/권한/동시성/파일/SSRF는 기존 검증 유지. 커스텀의 상충 reasoning/sampling 항목만 요청 복사본에서 제거하며 기존 저장값은 유지한다. effective reasoning config는 기존 job model_reasoning_snapshot, effective 값은 기존 request_parameters에 기록한다. idempotency fingerprint에 override를 포함한다. DB migration/의존성/운영 config 변경 없음.

단계: 디자인/레이아웃 타입 검사→UI-R 경계/실제adapter payload 단위시험·API타입/build→Web 전체시험/build 및기존브라우저 확장→격리HTTP실DB 회귀→문서 완료. 실패/미검증을 통과로 기록하지 않는다. 운영/유료호출은 수행하지 않는다.

완료: 시각 기준 작성/적용, 추론 요청/UX 구현, 관련 검증·문서 인계와 임시 자원 정리를 종료했다. 구체적 결과는 TEST_PLAN UI-R이다. 다음 작업은 사용자 피드백 또는 명시 운영 배포 요청이다.

## R4 운영 배포 실행 계약 (2026-11-27, 사용자 승인·검증 완료)

사용자가 기존 데이터/설정 유지·배포 전 백업·배포 후 정상 동작 검증을 명시 승인했다. 이전 운영 미반영/승인 전 조건을 이 작업에 한해 대체한다. 메인 직접 수행, 서버 mihoservice_server, 확인된 root `/home/totquf4171/modelnaru-git`, project `modelnaru-git`, public `https://chat.mihoservice.xyz`, 기존 loopback32432·PostgreSQL 컨테이너/데이터/설정/키·Nginx/인증서 유지. 시작 HEAD 로컬/서버674dfaf, 서버 tracked tree clean, migration21·4서비스healthy·유휴 확인.

생성 허용 `scripts/deploy-r4.py`, `scripts/r4-deployment-smoke.mjs`. 배포 중 확인된 Compose start 의존성 재실행을 방지하는 정확한 보완 범위로 `scripts/backup.py`, `scripts/test-backup.py`, `scripts/test-backup-integration.py`를 추가 허용한다. resume은 원래 app 컨테이너 ID만 Docker start하며, 실제 실패 migrate 의존성이 재실행되지 않는 격리 회귀를 검증한다. build는 원래 migration21개와 릴리스 SQL의 줄바꿈 제외 내용 일치를 먼저 확인하고 기존 DB checksum에 맞는 원본 바이트를 이미지에 보존한다. DB checksum/기존 SQL 의미 변경은 금지한다. 기존 검증된 backup.py를 재사용하고 비공개 backup/rollback metadata는 서버의 지정 data/backups 및 tmp/r4-deploy-*에0600/0700으로만 저장한다. 로컬 R4 변경을 검토·commit하고 baseline 이후 한 release Git bundle/code archive를 전송해 Git fast-forward 경로를 유지한다. 새 제한 builder에서 빌드→기존 image/tag·source 보존→유휴 확인/maintenance lock·앱만 중지→backup/verify/격리restore→기존 행/첨부/설정 snapshot→ff-only→추가0022~0028 migration→동일old-column 행/파일/설정 비교→API/Web만 no-deps 갱신·gateway 재개→health/외부HTTPS/무료시험→정리 순서다. DB 컨테이너 재생성·init/reset·키/비밀번호 변경·유료 Provider 호출·자동backup timer 활성화·기존데이터 삭제 금지.

정상 검증은 임시 명시 fixture 계정/키없는 mock Provider만 사용하며 수동제목/짧은문맥으로 운영 제목/요약 모델의 호출을 방지한다. 실제 로그인/생성·비교/선택·수정/삭제·검색/export와 출처·운영 자격증명 복호화/원본보존을 확인한다. fixture는 정확한 UUID만 정리하고 기존계정/대화/권한을 건드리지 않는다. 실패 시 신규접수를 차단한 상태에서 원인 분석하며, migration 적용 후 현재DB를 구버전 image로 임의 실행하지 않는다. 보존backup/image/source로 복구가 필요하면 최신변경사본과 실제복구범위를 먼저 확인한다.

문서 수정 허용 README/DEPLOYMENT_RUNBOOK/DEPLOYMENT_PROFILE/TEST_PLAN/IMPLEMENTATION_STATUS/IMPLEMENTATION_PLAN/HANDOFF/REFACTOR_V4/SPEC_STATUS/PROVIDER_CONTRACT_TESTS/AGENTS(신규세부문서가 필요할 때만등록). 완료조건은 backup/restore 성공·실제마이그레이션28/앱healthy/HTTPS·핵심기능/원본보존·fixture/builder정리와 롤백정보 인계다. 유료실키 인수는 별도이며 불필요한 재승인을 묻지 않는다.

## R4 순차 구현 실행 계약 (2026-11-26)

사용자가 전체 R4 계획의 순차 구현을 요청했다. 기존의 계획만 허용 조건은 이 요청으로 대체한다. **각 단계 검증을 종료하고 결과/제한을 기록한 뒤에만 다음 단계에 착수한다. 필수 검사 실패·필수 환경 미확보 상태로 건너뛰지 않는다.** 기존 데이터·설정은 유지한다. 운영 배포/데이터 초기화/실키 유료 호출은 포함하지 않는다. 격리 fixture 검증과 로컬 구현은 승인 범위이며 별도 재확인을 요구하지 않는다.

R4-00 담당은 메인. 수정 허용은 `README.md`, `SPEC_STATUS.md`, `DEVELOPMENT_WORKFLOW.md`, `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `HANDOFF.md`, `REFACTOR_V4.md`, `TEST_PLAN.md`. 기존 미커밋 7개 문서와 REFACTOR_V4/사용자 이미지 보존. 제품 파일 변경 없음. 검증은 기존 단위시험·typecheck·build·lint와 R3 loopback fixture 브라우저, 문서 링크/diff. 실제 DB 시험은 환경 유무와 skip 이유를 기록하고 R4-01에서 격리 복구 환경을 확보한 후 데이터 변경 단계에 진입한다. 실제 운영 사용자 인수 대기는 과거 상태 그대로 보존한다.

R4-00 시험 호환 보완 허용: `apps/web/test/r3-browser.mjs`. 현재 Edge의 computed justifyContent가 `flow-end`를 반환해 `flex-end` 문자열 비교가 실패했다. 제품 CSS는 그대로 두고 실제 각 줄 버튼 오른쪽 좌표와 action 행 content box 끝의 정렬(1px 미만)을 검증하도록 교체한다. 동작 기대 완화/skip이 아니라 시각 요구의 직접 측정이며 불일치 시 실패해야 한다.

아래 R4-P는 계획 단계 기록이다. 진행 상태의 현재 원장은 IMPLEMENTATION_STATUS의 R4 표이며 새 기술 계약/정확한 파일 범위는 각 단계 착수 전에 이 절 아래에 추가한다.

## R4 — 선택 개선 계획 (2026-11-26)

R4-09 종료 결과(2026-11-27): 전체 순차 구현/검증 종료. 추가 backup queued 보호·최신28migration/33테이블복구·349시험/브라우저196캡처·원본보존/문서/시험자원정리를 TEST_PLAN R4-09에 기록했다. 운영 반영은 별도이며 더 진행할 미구현 R4 단계는 없다.

### R4-09 실행 계약 (2026-11-27)

형식 검증 추가 허용: `apps/web/test/n11-browser.mjs`에 기존 Prettier만 적용한다(브라우저144캡처 통과한 fixture의 공백 정렬, 동작 변경 없음).

종합검사 결함 보완 허용: `scripts/backup.py` ACTIVE_SQL에 queued를 추가하고, `scripts/test-backup-integration.py`에 비교 parent/job fixture 및 queued만 남은 경우 백업거부/서비스보존 검사를 추가한다. 원인: 두 모델 사이 queued는 진행 중이지만 기존 pending/streaming만 세던 유휴 판정이 누락했다. 정책/운영환경/이전migration 변경 금지, Linux 실제복구/실패회복 통과 전 완료 처리 금지.

선행 R4-08 필수검증·문서화·전용자원 정리 종료. 메인 직접 수행. 앞 단계에서 통과한 API/Web/실DB/HTTP 결과를 재사용하고 최근 변경 또는 미확인 범위만 추가 검증한다. 기존 관리자 N11 브라우저, workspace config/database/provider/admin-tool 시험/타입, 보존 대상·문서 링크/명세 상태/이전migration·의존성 변경 없음, 현행 migration 전체를 포함한 Linux 백업/복구를 점검한다. 생성 fixture는 tmp/r4-final-*와 승인서버 /tmp/modelnaru-r4-*만, 코드-only allowlist 기존 backup/시험script·migration·예제배포파일 사용. 운영 서비스/실DB/키·기존사용자파일·배포/유료호출 금지. 제품 수정은 결함 원인과 정확한 파일을 먼저 추가한다. 문서 수정 허용 README/DEPLOYMENT_RUNBOOK/PROVIDER_CONTRACT_TESTS/TEST_PLAN/IMPLEMENTATION_STATUS/IMPLEMENTATION_PLAN/HANDOFF/REFACTOR_V4/SPEC_STATUS/DEVELOPMENT_WORKFLOW/AI_INTEGRATION_SPEC/API_SPEC/CHAT_STATE_SPEC/DATABASE_SCHEMA/WEB_UI_SPEC/SECURITY_SPEC/GUEST_ACCESS_SPEC/ADMIN_LOGGING_SPEC/FILE_PROCESSING_SPEC. 완료는 필수 검사 통과·기존데이터/설정보존 근거·운영 미반영 한계·시험자원 정리를 포함한 최종인계다.

### R4-08 실행 계약 (2026-11-27)

검증 harness 등록 추가 허용: `eslint.config.mjs`의 기존 JavaScript browser 시험 목록에 `apps/web/test/comparison-browser.mjs` 한 항목을 추가한다. 규칙·의존성 변경 없음.

선행 R4-07 공개DTO 보완 검증까지 종료. 메인 수행, CHAT_STATE_SPEC R4-COMPARE 원장. 생성 허용: `packages/database/migrations/0028_chat_comparisons.sql`, `apps/api/src/chat-comparisons.ts`, `apps/web/app/chat-comparison.tsx`, `apps/api/test/chat-comparisons-postgres.test.ts`, `apps/api/test/chat-comparisons-http-postgres.test.ts`, `apps/web/test/comparison-browser.mjs`. 수정 허용: `apps/api/src/chat-jobs.repository.ts`, `apps/api/src/chat-jobs.service.ts`, `apps/api/src/chat-messages.repository.ts`, `apps/api/src/chats.repository.ts`, `apps/api/src/chats.controller.ts`, `apps/api/src/chat-streaming.ts`, `apps/api/src/chat-export.ts`, `apps/api/src/chat-templates.ts`, `apps/api/src/providers.repository.ts`, `apps/api/src/attachments.repository.ts`, `apps/api/src/attachment-lifecycle.repository.ts`, `apps/web/app/chat-workspace.tsx`, `apps/web/app/job-subscription.ts`, `apps/web/app/chat-api.ts`, `apps/web/app/styles.css`, `apps/api/test/chat-jobs-postgres.test.ts`, `apps/api/test/chats.controller.test.ts`, `apps/api/test/chat-streaming.test.ts`, `apps/web/test/job-subscription.test.ts`, `apps/web/test/r3-browser.mjs`. fixture는新queued/comparison 필드 호환 보완과 객관적 검증 추가만 허용. 기존 기대값/보안/한도 완화 금지. 문서: CHAT_STATE_SPEC/AI_INTEGRATION_SPEC/DATABASE_SCHEMA/API_SPEC/SECURITY_SPEC/GUEST_ACCESS_SPEC/ADMIN_LOGGING_SPEC/FILE_PROCESSING_SPEC/PROVIDER_CONTRACT_TESTS/WEB_UI_SPEC/README/REFACTOR_V4/PLAN/STATUS/HANDOFF/TEST_PLAN. 의존성·이전migration·기존데이터/설정·운영 배포 변경 금지. 타입/build/lint·전체단위/실DB/HTTP·브라우저 검증·시험자원 정리 후 R4-09 착수한다.

### R4-07 실행 계약 (2026-11-27)

선행 R4-06 검증 종료. 메인 수행, AI_INTEGRATION_SPEC R4-CITATIONS 원장. 생성 허용: `apps/api/src/chat-citations.ts`, `apps/web/app/chat-citations.tsx`, `packages/database/migrations/0027_message_citations.sql`, `apps/api/test/chat-citations.test.ts`, `apps/api/test/chat-citations-postgres.test.ts`. 수정 허용: `apps/api/src/chats.controller.ts`(publicJob 출처 snapshot), `apps/api/src/chat-streaming.ts`, `apps/api/src/chat-execution.service.ts`, `apps/api/src/chat-jobs.repository.ts`, `apps/api/src/chat-jobs.service.ts`, `apps/api/src/chat-messages.repository.ts`, `apps/api/src/chats.repository.ts`, `apps/api/src/chat-export.ts`, `apps/api/src/chat-search.ts`, `apps/web/app/chat-workspace.tsx`, `apps/web/app/chat-search.tsx`, `apps/web/app/job-subscription.ts`, `apps/web/app/styles.css`, `apps/api/test/chat-streaming.test.ts`, `apps/api/test/chat-jobs-postgres.test.ts`, `apps/api/test/chat-jobs-http-postgres.test.ts`, `apps/api/test/chat-export.test.ts`, `apps/web/test/job-subscription.test.ts`, `apps/web/test/r3-browser.mjs`. 영향받는 기존 fixture는 interface 필드 추가만 허용, 기존 기대값 완화 금지. 문서: AI_INTEGRATION_SPEC/CHAT_STATE_SPEC/DATABASE_SCHEMA/API_SPEC/SECURITY_SPEC/PROVIDER_CONTRACT_TESTS/WEB_UI_SPEC/README/REFACTOR_V4/PLAN/STATUS/HANDOFF/TEST_PLAN. 기존 migration·데이터/설정·의존성·배포 변경 금지. 타입/build/lint·전체 API/Web·실제DB/HTTP·브라우저 안전링크/재접속/다운로드 및 자체 자원 정리 후 R4-08 착수.

### R4-06 실행 계약 (2026-11-26)

선행 R4-05 검증 종료. 메인 수행, CHAT_STATE_SPEC R4-EXPORT 원장. 생성 허용: `apps/api/src/chat-export.ts`, `apps/web/app/chat-export.tsx`, `apps/api/test/chat-export.test.ts`, `apps/api/test/chat-export-postgres.test.ts`. 수정 허용: `apps/api/src/app.module.ts`, `apps/web/app/chat-workspace.tsx`, `apps/web/app/styles.css`, `apps/web/app/chat-api.ts`, `apps/api/test/chat-jobs-http-postgres.test.ts`, `apps/web/test/r3-browser.mjs`. 문서: CHAT_STATE_SPEC, API_SPEC, SECURITY_SPEC, WEB_UI_SPEC, README, REFACTOR_V4, IMPLEMENTATION_PLAN, IMPLEMENTATION_STATUS, HANDOFF, TEST_PLAN. DB/schema·기존 데이터/설정·의존성·배포 변경 금지. snapshot read-only와 명시 whitelist를 지킨다. 타입/build/lint·단위/전체 API/Web·실제 DB/HTTP·다운로드 브라우저 검사와 시험 자원 정리 종료 후 R4-07 착수한다.

### R4-05 실행 계약 (2026-11-26)

선행 R4-04 검증 종료. 메인 수행, CHAT_STATE_SPEC R4-SEARCH 원장. 생성 허용: `apps/api/src/chat-search.ts`, `apps/web/app/chat-search.tsx`, `apps/api/test/chat-search-postgres.test.ts`, `apps/api/test/chat-search.test.ts`. 수정 허용: `apps/api/src/app.module.ts`, `apps/web/app/chat-workspace.tsx`, `apps/web/app/styles.css`, `apps/web/app/chat-api.ts`, `apps/api/test/chat-jobs-http-postgres.test.ts`, `apps/web/test/r3-browser.mjs`. 문서: CHAT_STATE_SPEC, API_SPEC, SECURITY_SPEC, GUEST_ACCESS_SPEC, WEB_UI_SPEC, README, REFACTOR_V4, IMPLEMENTATION_PLAN, IMPLEMENTATION_STATUS, HANDOFF, TEST_PLAN. DB/기존 데이터/설정·migration·의존성·운영 변경 금지. 검색/원문은 read-only. 타입/lint/build·단위/전체 API/Web·실제 DB/HTTP·성능/브라우저 검증과 시험 자원 정리를 종료한 뒤 R4-06 착수한다.

### R4-04 실행 계약 (2026-11-26)

검증 harness 추가 허용: `apps/api/test/conversation-image-budget-postgres.test.ts`.0025 전후 보존 비교를 유지하고 현재 repository 호출 전 후속 migration도 적용해 현행 스키마로 검증한다.

선행 R4-03I 검증 종료. 메인 직접 수행, CHAT_STATE_SPEC R4-MESSAGE 원장. 수정 허용: `apps/api/src/chats.controller.ts`, `apps/api/src/chats.service.ts`, `apps/api/src/chats.repository.ts`, `apps/api/src/chat-messages.repository.ts`, `apps/api/src/chat-jobs.repository.ts`, `apps/api/src/chat-jobs.service.ts`, `apps/web/app/chat-workspace.tsx`, `apps/web/app/styles.css`, `apps/web/app/chat-icons.tsx`, `apps/web/app/chat-api.ts`. 생성 허용: `packages/database/migrations/0026_message_revisions.sql`, `apps/api/test/message-revisions-postgres.test.ts`, `apps/api/src/chat-message-revisions.ts`. 시험 수정 허용: `apps/api/test/chats.controller.test.ts`, `apps/api/test/chat-jobs.test.ts`, `apps/api/test/chat-jobs-postgres.test.ts`, `apps/api/test/chat-jobs-http-postgres.test.ts`, `apps/api/test/chat-execution.service.test.ts`, `apps/api/test/chat-branches.test.ts`, `apps/web/test/r3-browser.mjs` 및 새 필드가 필요한 기존 fixture만. 문서: API_SPEC, DATABASE_SCHEMA, CHAT_STATE_SPEC, SECURITY_SPEC, FILE_PROCESSING_SPEC, WEB_UI_SPEC, ADMIN_LOGGING_SPEC, README, REFACTOR_V4, IMPLEMENTATION_PLAN, IMPLEMENTATION_STATUS, HANDOFF, TEST_PLAN. 기존 SQL·원문/설정/사용량·키·의존성·운영 변경 금지. 스키마 변경은 추가형, 새 분기 관리 UI/파일 관리 확장 금지. 타입/build/lint·전체 API/Web·격리 DB/HTTP와 브라우저 검증/자원 정리가 끝나기 전 R4-05 착수 금지.

### R4-03I 실행 계약 (2026-11-26)

선행 R4-03 검증 종료(TEST_PLAN). 메인이 직접 수행, 계약 원장 AI_INTEGRATION_SPEC R4-IMAGE. 수정 허용: `apps/api/src/context-budget.ts`, `apps/api/src/chats.controller.ts`, `apps/api/src/chats.repository.ts`, `apps/api/src/chat-messages.repository.ts`, `apps/api/src/chat-jobs.repository.ts`, `apps/api/src/chat-jobs.service.ts`, `apps/api/src/chat-execution.service.ts`, `apps/api/src/chat-templates.ts`, `apps/api/src/chat-templates.controller.ts`, `apps/web/app/provider-manager.tsx`, `apps/web/app/chat-workspace.tsx`, `apps/web/app/chat-template-manager.tsx`, `apps/web/app/chat-template-picker.tsx`, `apps/web/app/chat-template-types.ts`, `apps/web/app/styles.css`. 생성 허용: `packages/database/migrations/0025_conversation_image_budget.sql`, `apps/api/test/conversation-image-budget-postgres.test.ts`. 시험 수정 허용: `apps/api/test/context-budget.test.ts`, `apps/api/test/chats.controller.test.ts`, `apps/api/test/chat-execution.service.test.ts`, `apps/api/test/chat-jobs-postgres.test.ts`, `apps/api/test/chat-jobs-http-postgres.test.ts`, `apps/api/test/chat-templates.test.ts`, `apps/api/test/chat-templates-postgres.test.ts`, `apps/web/test/n11-browser.mjs`, `apps/web/test/r3-browser.mjs`. 타입 검사에서 새 필드가 필요한 기존 fixture만 추가 수정 가능하며 동작 기대/검사를 완화하지 않는다.

문서 수정 허용: AI_INTEGRATION_SPEC, API_SPEC, DATABASE_SCHEMA, CHAT_STATE_SPEC, PROVIDER_REGISTRATION_SPEC, FILE_PROCESSING_SPEC, WEB_UI_SPEC, README, REFACTOR_V4, IMPLEMENTATION_PLAN, IMPLEMENTATION_STATUS, HANDOFF, TEST_PLAN. 기존 migration·데이터/설정·키·의존성·배포 변경 금지. 타입/lint/build 후 관련 단위·전체 API/Web·실제 격리 PostgreSQL·브라우저 검사 및 자원 정리까지 종료한 뒤 R4-04 착수한다.

### R4-03 실행 계약 (2026-11-26)

선행 R4-02M 검증 종료. 메인이 수행한다. 계약 원장 AI_INTEGRATION_SPEC R4-REASONING. 수정 허용 제품: `apps/api/src/provider-parameter-policy.ts`, `apps/api/src/chat-streaming.ts`, `apps/api/src/providers.controller.ts`, `apps/api/src/providers.service.ts`, `apps/api/src/providers.repository.ts`, `apps/api/src/chat-provider.service.ts`, `apps/api/src/access.service.ts`, `apps/api/src/access.repository.ts`, `apps/api/src/chats.repository.ts`, `apps/api/src/chat-jobs.service.ts`, `apps/api/src/chat-jobs.repository.ts`, `apps/api/src/chat-execution.service.ts`, `apps/api/src/chat-templates.ts`, `apps/api/src/chat-templates.controller.ts`, `apps/api/src/summarization.service.ts`, `apps/api/src/summarization.repository.ts`, `apps/api/src/title-generation.service.ts`, `apps/web/app/provider-manager.tsx`, `apps/web/app/provider-parameter-fields.tsx`, `apps/web/app/chat-api.ts`, `apps/web/app/styles.css`. 생성 허용: `apps/api/src/model-reasoning.ts`, `apps/web/app/model-reasoning-form.tsx`, `packages/database/migrations/0024_model_reasoning.sql`, `apps/api/test/model-reasoning-postgres.test.ts`. 시험 수정 허용: `apps/api/test/provider-parameter-policy.test.ts`, `apps/api/test/chat-streaming.test.ts`, `apps/api/test/providers.controller.test.ts`, `apps/api/test/providers.service.test.ts`, `apps/api/test/chat-jobs-postgres.test.ts`, `apps/api/test/chat-templates.test.ts`, `apps/api/test/chat-templates-postgres.test.ts`, `apps/api/test/providers-custom-http-postgres.test.ts`, `apps/web/test/provider-parameter-fields.test.ts`, `apps/web/test/n11-browser.mjs`, `apps/web/test/r3-browser.mjs`.

문서 수정 허용: AI_INTEGRATION_SPEC, PROVIDER_REGISTRATION_SPEC, PROVIDER_CONTRACT_TESTS, API_SPEC, DATABASE_SCHEMA, CHAT_STATE_SPEC, WEB_UI_SPEC, SECURITY_SPEC, ADMIN_LOGGING_SPEC, README, REFACTOR_V4, IMPLEMENTATION_PLAN, IMPLEMENTATION_STATUS, HANDOFF, TEST_PLAN. 기존 migration·데이터/설정·key·의존성·배포·유료 호출 변경 금지. 실제 wire는 로컬 mock으로 검증한다. 모든 저장/복원/사용자·게스트 policy·템플릿·생성/재생성·요약·제목 경로에 동일 override를 전달하고, 활성 호출/대기 job 중 관리 변경은409다. 타입/lint/build→관련/전체 API·Web 및 실제 PostgreSQL/브라우저 검증을 끝낸 뒤 R4-03I를 시작한다.

### R4-02M 실행 계약 (2026-11-26)

경합 보완 수정 허용: `apps/api/src/provider-activity.service.ts`, `apps/api/src/chat-jobs.repository.ts`. 모델 tombstone은 부모 Provider를 삭제하지 않으므로 부모 잠금을 획득한 뒤 새 statement로 모델 가용성을 재확인한다. 잠금 대기 전 snapshot으로 삭제된 모델 호출을 접수하지 않는지 실제 DB에서 검증한다.

검증 추가 수정 허용: `apps/api/test/providers-custom-http-postgres.test.ts`. 실제 HTTP 모델 PATCH/DELETE의 관리자·사용자/CSRF 거부·no-store와 삭제 후404를 기존 격리 fixture에서 검증한다.

선행 R4-02 검증 종료. 메인이 직접 설계·구현·검증한다. 계약 원장은 PROVIDER_REGISTRATION_SPEC의 R4-MODEL. 수정 허용: `apps/api/src/providers.repository.ts`, `apps/api/src/providers.service.ts`, `apps/api/src/providers.controller.ts`, `apps/web/app/provider-manager.tsx`, `apps/web/app/provider-diagnostics.tsx`, `apps/web/app/styles.css`, `apps/api/test/providers.controller.test.ts`, `apps/api/test/providers.service.test.ts`, `apps/api/test/providers-custom-postgres.test.ts`, `apps/web/test/n11-browser.mjs`. 생성 허용: `packages/database/migrations/0023_custom_model_lifecycle.sql`, `apps/api/test/custom-model-lifecycle-postgres.test.ts`, `apps/web/app/custom-model-form.tsx`. 문서 수정 허용: PROVIDER_REGISTRATION_SPEC, API_SPEC, DATABASE_SCHEMA, WEB_UI_SPEC, PROVIDER_CONTRACT_TESTS, SECURITY_SPEC, ADMIN_LOGGING_SPEC, README, REFACTOR_V4, IMPLEMENTATION_PLAN, IMPLEMENTATION_STATUS, HANDOFF, TEST_PLAN. 기존 migration/데이터/설정/키/의존성/운영 변경 금지. 격리 PostgreSQL과 기존 loopback 브라우저로 검증한다. CRUD·동기화·삭제/재등록·참조/권한·busy 경합·부분 문자열/빈 결과·모바일 검사를 종료하기 전 R4-03 착수 금지.

### R4-02 실행 계약 (2026-11-26)

선행 R4-00/01 검증 종료. 메인이 설계·구현·검증한다. 기능 계약 원장은 PROVIDER_REGISTRATION_SPEC의 R4-PROVIDER, API/DB는 각 문서의 동일 ID. 수정 허용 제품: `apps/api/src/providers.controller.ts`, `apps/api/src/providers.service.ts`, `apps/api/src/providers.repository.ts`, `apps/api/src/chat-provider.service.ts`, `apps/api/src/chat-execution.service.ts`, `apps/api/src/chat-jobs.repository.ts`, `apps/api/src/summarization.service.ts`, `apps/api/src/title-generation.service.ts`, `apps/api/src/app.module.ts`, `apps/web/app/provider-manager.tsx`, `apps/web/app/custom-provider-form.tsx`, `apps/web/app/chat-workspace.tsx`. 생성 허용: `apps/api/src/provider-activity.service.ts`, `packages/database/migrations/0022_provider_lifecycle.sql`. 시험 수정 허용: `apps/api/test/providers.controller.test.ts`, `apps/api/test/providers.service.test.ts`, `apps/api/test/providers-custom-postgres.test.ts`, `apps/api/test/chat-jobs-postgres.test.ts`, `apps/api/test/chat-jobs-http-postgres.test.ts`, `apps/api/test/chat-execution.service.test.ts`, `apps/api/test/summarization.service.test.ts`, `apps/api/test/title-generation.test.ts`, `apps/api/test/n08-postgres.test.ts`, `apps/web/test/n11-browser.mjs`. 생성 허용 시험: `apps/api/test/provider-activity-postgres.test.ts`. ignored tmp에서 격리 DB 실행 보조 스크립트/결과를 만들 수 있다.

수정 허용 문서: `PROVIDER_REGISTRATION_SPEC.md`, `API_SPEC.md`, `DATABASE_SCHEMA.md`, `SECURITY_SPEC.md`, `ADMIN_LOGGING_SPEC.md`, `WEB_UI_SPEC.md`, `README.md`, `REFACTOR_V4.md`, `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `HANDOFF.md`, `TEST_PLAN.md`. 기존 SQL/설정/비밀/의존성/lockfile/운영 수정 금지. 한 번에 한 API 인스턴스라는 현행 배포 범위에서 짧은 DB transaction의 호출 등록과 Provider 행 lock으로 key/delete 경합을 막으며 네트워크 중 DB connection을 점유하지 않는다. 기존 message/usage/model UUID·권한·즐겨찾기를 보존하는 tombstone 방식이다.

검증은 API 관련 단위·타입/lint/build, 실제 격리 PostgreSQL의 tombstone/credential 폐기·동시 요청/키 교체·참조 보존과 startup 호출 기록 정리, 내장/커스텀 편집/삭제 취소/완료/키 비노출 및 모바일 브라우저다. 실패 시 R4-02M으로 진행하지 않는다. 정확한 변경이 필요한 추가 파일은 먼저 이 계약에 등록한다.

### R4-01 실행 계약 (2026-11-26)

선행 R4-00 검증 종료. 메인이 백업/복구 구현과 검증을 직접 수행한다. 계약 원장은 DEPLOYMENT_RUNBOOK의 R4-BACKUP. 수정 허용: `bin/modelnaru`, `.gitignore`, `README.md`, `DEPLOYMENT_RUNBOOK.md`, `DEPLOYMENT_PROFILE.md`, `SERVER_CONFIG_SPEC.md`, `SECURITY_SPEC.md`, `FILE_PROCESSING_SPEC.md`, `REFACTOR_V4.md`, `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `HANDOFF.md`, `TEST_PLAN.md`. 생성 허용: `scripts/backup.py`, `scripts/test-backup.py`, `scripts/test-backup-integration.py`, `deploy/modelnaru-backup.service`, `deploy/modelnaru-backup.timer`. ignored tmp에는 전송용 code-only archive와 검증 결과를 생성할 수 있다. API/DB/schema/패키지/lockfile 변경, 운영 서비스 변경, 실키 호출 금지.

지원 범위는 표준 Compose 로컬 PostgreSQL·config v2·배포 root 내부 data/secrets다. 외부 경로/심볼릭 링크/다른 DB는 작업 전 명시 오류로 중단한다. 설정을 자동 변환하지 않는다. create는 기존 app 컨테이너만 잠시 중지하여 파일/DB 일관성을 확보하고 finally에서 원래 실행 집합만 재개한다. 격리 복구는 별도 network-none PostgreSQL에서만 수행하며 복원 API/job worker를 시작하지 않는다. 실제 운영 restore 명령은 제공하지 않는다.

필수 검증: Python 단위(손상·경로·보관·잠금·공간·실패 재개), 기존 shell 구문, 별도 `/tmp/modelnaru-r4-*` fixture의 실제 PostgreSQL 백업/복구·migration·인증 hash 검증·AES credential 복호화·대화/분기/첨부/템플릿 보존과 원본 불변. 운영 timer는 활성화하지 않는다. 필수 검증 실패 시 R4-02로 넘어가지 않는다.

사용자가 우선순위 목록의 1~4·6·9와 Provider 이름/API 키 수정·삭제, 모델 추론량, 사용자 복사 버튼 위치 변경을 선택했다. 이어 **계획 정리부터**라고 명시했다. 이번 작업은 문서 설계이며 제품 구현·배포는 시작하지 않는다. 요구/현행 조사/제안/인수는 [REFACTOR_V4.md](./REFACTOR_V4.md), 상태는 IMPLEMENTATION_STATUS R4가 원장이다. 과거 N00~N14의 본문 검색 제외는 당시 범위이며 이번 선택 요구를 배제하는 근거가 아니다.

### R4-P 현재 계획 작업 계약

2026-11-26 CRUD 후속 범위: 커스텀 Provider의 수동·조회 모델 모두 CRUD(R4-02M), Provider 모델 문자열 필터(R4-02M), 대화별 공통 이미지 예약 토큰/모델 체크박스(R4-03I), 사용자 메시지 수정·삭제·복사(R4-04)를 포함한다. 파일 관리 확장은 RAG로 보류, 분기 관리·사용자 계정 관리 확장은 제외한다. 원래 두 모델 비교는 유지한다. 요구는 REFACTOR_V4의 13개 ID를 따른다.

- 담당: 메인 직접 조사·설계·문서화. 하위 워커 배정 없음.
- 선행: AGENTS/HANDOFF/DEVELOPMENT_WORKFLOW 및 현행 코드·최근 배포 기록 확인. 기준 HEAD `674dfafdadab890dacc2f1a1a1e867a57ffc97bc`, 시작 시 clean.
- 읽기: REFACTOR_V3, README, IMPLEMENTATION_STATUS, TEST_PLAN, 이 계획 및 아래 단계별 기준 문서와 코드 후보.
- 수정 허용: `AGENTS.md`, `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `HANDOFF.md`, `DEVELOPMENT_WORKFLOW.md`, `WEB_UI_SPEC.md`, `TEST_PLAN.md`, `REFACTOR_V4.md`(앞선 계획에서 생성한 파일의 후속 갱신).
- 생성 허용: `REFACTOR_V4.md`, `design/refactor-v4/user-copy-before.png`(사용자 첨부 원본의 정확 복사).
- 금지: 제품 코드·migration·package/lockfile·배포 파일 변경, 운영 접속/변경, 실제 Provider 호출, 계정·키 수정, timer 활성화. 비밀정보는 읽거나 출력하지 않는다.
- 완료: 요구 13개 및 제외/보류 추적, 설계안/확정사항 구분, 단계 순서·선행·설계 대상·중단 조건, 원본 이미지 hash 일치, 신규 문서 색인 등록·링크·diff 확인.
- 중단: 첨부 누락/정책 충돌은 명시하고 추측 확정하지 않는다. 구현은 후속 사용자 요청 전까지 진행하지 않는다.

### R4 순서·의존관계

우선순위는 기존 기능 확인→데이터 보호→Provider/추론 설정 기반→UI·탐색/반출→출처→비교다. 번호는 추천 목록 번호가 아닌 작업 ID다. 모든 단계는 메인 담당이며 R4-P 이후 **설계 확정(D)→구현(I)→검증(V)**을 순차 수행한다. 현재는 P만 허용되었고 D/I/V는 미착수다.

| 단계 | 작업 | 선행 | 완료 산출물 |
| --- | --- | --- | --- |
| R4-00 | 검증 기준선·현재 문서 정리 | R4-P, 후속 구현 진행 요청 | 현재 기능/배포/미검증 표와 과거 이력 구분, 실행 가능한 검증 기준선. 실제 계정 인수 결과와 대기를 분리 |
| R4-01 | 백업 자동화·격리 복구 | R4-00 | 백업 계약·로컬 도구·운영 안내 및 격리 복구 증거. 외부 보관/운영 timer는 별도 상태 |
| R4-02 | Provider 수정·삭제 | R4-00, DB 변경 전 R4-01 복구 증거 | 내장/커스텀 편집, 실제 삭제 의미, credential·이력 보존, 경합/권한 시험 |
| R4-02M | 커스텀 전체 모델 CRUD·목록 필터 | R4-02 | 수동/조회 모델 CRUD, 내장 모델 정보 보존, 동기화 override/삭제 보존, literal 부분 검색 |
| R4-03 | 모델 추론량 설정 | R4-02M | 모델 capability override와 세 protocol 표시/저장/전송 정합성, mock 계약 시험 |
| R4-03I | 대화별 공통 이미지 토큰 | R4-03 | 대화 저장/예산/snapshot 전환, 모델 토큰 UI 제거·이미지 checkbox 직접 설정, 기존 대화 회귀 |
| R4-04 | 사용자 메시지 수정·삭제·복사 | R4-00, 데이터 변경 전 R4-01 | 상태/API 계약·후속 문맥/요약/첨부 보존과 WEB_UI_SPEC R4-UI-COPY 만족, 2테마·4폭 인수. 복사 위치만 분리할 경우 메인이 별도 파일 계약 등록 |
| R4-05 | 본문 검색 | R4-04, schema 변경 시 R4-01 | 소유권 제한 검색·결과 위치 이동·분기/페이지 경계·수정/삭제 반영 검증 |
| R4-06 | 대화 내보내기 | R4-05 | 선택 경로 전체 Markdown/JSON, 권한·분기·큰 대화 인수 |
| R4-07 | 검색 출처 보존·표시 | R4-01, R4-03, R4-06 | parser→저장→재접속→UI→export 출처 연결 및 protocol fixture |
| R4-08 | 두 모델 답변 비교 | R4-02M, R4-03, R4-03I, R4-04, R4-06, R4-07 | 서버 순차 비교·quota·취소/복원·후속 답변 선택·모바일 인수. 별도 분기 관리 UI 추가 없음 |
| R4-09 | 종합 회귀·운영 인계 | R4-01~08(02M/03I 포함) | 시험·미검증 원장, 배포/복구 계획. 운영 반영은 별도 요청된 범위에서만 수행 |

### 단계별 설계 문서와 코드 조사 범위

아래 파일은 **향후 설계의 읽기 대상/구현 후보**이며 지금 수정 허용 목록이 아니다. 각 D 단계에서 해당 기준 문서만 편집하고 정확한 endpoint/type/schema/오류·검증을 확정한 뒤 I 단계의 수정·생성 파일 목록을 이 계획에 추가한다. 새 SQL 번호와 새 파일 경로는 당시 저장소 상태 확인 후 지정하며 wildcard 허용을 하지 않는다. 계약 없이 아래 후보 전체를 일괄 수정하지 않는다.

공통 문서 갱신 대상은 `REFACTOR_V4.md`(요구 추적·제안의 기준 문서 이관), `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `HANDOFF.md`, `TEST_PLAN.md`다. 추가 기준 문서는 아래와 같다. 설계 확정 후 관련 본문은 기준 문서 한 곳에서 관리하고 REFACTOR_V4에는 링크를 남긴다.

| 단계 | 추가 기준 문서(D 단계 편집 후보) | 제품·시험 읽기 대상/I 단계 후보 |
| --- | --- | --- |
| R4-00 | `README.md`, `DEVELOPMENT_WORKFLOW.md`, `SPEC_STATUS.md` | `package.json`, `apps/api/package.json`, `apps/web/package.json`, `apps/web/test/r3-browser.mjs`, `apps/web/test/n10-browser.mjs`, `apps/web/test/n11-browser.mjs` |
| R4-01 | `README.md`, `DEPLOYMENT_RUNBOOK.md`, `DEPLOYMENT_PROFILE.md`, `SERVER_CONFIG_SPEC.md`, `SECURITY_SPEC.md`, `FILE_PROCESSING_SPEC.md` | `bin/modelnaru`, `compose.yaml`, `deploy/compose.production.yaml`, `packages/config/src/schema.ts`, `apps/api/src/main.ts`, `apps/api/src/attachment-lifecycle.service.ts`, `scripts/test-n12-deployment.py` |
| R4-02 | `PROVIDER_REGISTRATION_SPEC.md`, `API_SPEC.md`, `DATABASE_SCHEMA.md`, `SECURITY_SPEC.md`, `ADMIN_LOGGING_SPEC.md`, `WEB_UI_SPEC.md` | `apps/web/app/provider-manager.tsx`, `apps/web/app/custom-provider-form.tsx`, `apps/api/src/providers.controller.ts`, `apps/api/src/providers.service.ts`, `apps/api/src/providers.repository.ts`, `apps/api/src/provider-credentials.ts`, `apps/api/src/chat-provider.service.ts`, `apps/api/src/access.repository.ts`, `apps/api/test/providers.controller.test.ts`, `apps/api/test/providers.service.test.ts`, `apps/api/test/providers-custom-postgres.test.ts` |
| R4-03 | `AI_INTEGRATION_SPEC.md`, `PROVIDER_REGISTRATION_SPEC.md`, `PROVIDER_CONTRACT_TESTS.md`, `API_SPEC.md`, `DATABASE_SCHEMA.md`, `WEB_UI_SPEC.md` | `apps/api/src/provider-parameter-policy.ts`, `apps/api/src/chat-streaming.ts`, `apps/api/src/provider-catalog.ts`, `apps/api/src/providers.controller.ts`, `apps/api/src/providers.service.ts`, `apps/api/src/providers.repository.ts`, `apps/api/src/chat-provider.service.ts`, `apps/api/src/access.service.ts`, `apps/api/src/chat-templates.ts`, `apps/api/src/chat-templates.controller.ts`, `apps/api/src/summarization.service.ts`, `apps/web/app/provider-manager.tsx`, `apps/web/app/provider-parameter-fields.tsx`, `apps/api/test/provider-parameter-policy.test.ts`, `apps/api/test/chat-streaming.test.ts`, `apps/web/test/provider-parameter-fields.test.ts` |
| R4-02M | `PROVIDER_REGISTRATION_SPEC.md`, `API_SPEC.md`, `DATABASE_SCHEMA.md`, `WEB_UI_SPEC.md`, `PROVIDER_CONTRACT_TESTS.md` | `apps/web/app/provider-manager.tsx`, `apps/web/app/provider-diagnostics.tsx`, `apps/api/src/providers.controller.ts`, `apps/api/src/providers.service.ts`, `apps/api/src/providers.repository.ts`, `apps/api/src/provider-discovery.ts`, `apps/api/test/providers.controller.test.ts`, `apps/api/test/providers-custom-postgres.test.ts`, `apps/web/test/n11-browser.mjs` |
| R4-03I | `AI_INTEGRATION_SPEC.md`, `CHAT_STATE_SPEC.md`, `API_SPEC.md`, `DATABASE_SCHEMA.md`, `PROVIDER_REGISTRATION_SPEC.md`, `WEB_UI_SPEC.md` | `apps/api/src/context-budget.ts`, `apps/api/src/chat-provider.service.ts`, `apps/api/src/chat-execution.service.ts`, `apps/api/src/chat-jobs.repository.ts`, `apps/api/src/chats.controller.ts`, `apps/api/src/chats.repository.ts`, `apps/api/src/chat-templates.ts`, `apps/api/src/chat-templates.controller.ts`, `apps/web/app/provider-manager.tsx`, `apps/web/app/chat-workspace.tsx`, `apps/api/test/context-budget.test.ts`, `apps/api/test/chat-jobs-postgres.test.ts`, `apps/web/test/n11-browser.mjs` |
| R4-04 | `WEB_UI_SPEC.md`, `CHAT_STATE_SPEC.md`, `API_SPEC.md`, `DATABASE_SCHEMA.md`, `SECURITY_SPEC.md`, `FILE_PROCESSING_SPEC.md`(참조 정합성만) | `apps/web/app/chat-workspace.tsx`, `apps/web/app/styles.css`, `apps/web/app/message-copy-button.tsx`, `apps/web/app/chat-icons.tsx`, `apps/api/src/chats.controller.ts`, `apps/api/src/chats.repository.ts`, `apps/api/src/chat-messages.repository.ts`, `apps/api/src/chat-branches.ts`, `apps/api/src/summarization.repository.ts`, `apps/api/src/attachments.repository.ts`, `apps/api/test/chats.controller.test.ts`, `apps/api/test/chat-branches.test.ts`, `apps/web/test/r3-browser.mjs` |
| R4-05 | `CHAT_STATE_SPEC.md`, `API_SPEC.md`, `DATABASE_SCHEMA.md`, `SECURITY_SPEC.md`, `GUEST_ACCESS_SPEC.md`, `WEB_UI_SPEC.md` | `apps/api/src/chats.controller.ts`, `apps/api/src/chats.repository.ts`, `apps/api/src/chats.service.ts`, `apps/api/src/conversation-cursor.ts`, `apps/web/app/chat-workspace.tsx`, `apps/web/app/chat-message-pagination.ts`, `apps/api/test/chats.controller.test.ts`, `apps/api/test/n09-postgres.test.ts` |
| R4-06 | `CHAT_STATE_SPEC.md`, `API_SPEC.md`, `SECURITY_SPEC.md`, `WEB_UI_SPEC.md`, `README.md` | `apps/api/src/chats.controller.ts`, `apps/api/src/chats.repository.ts`, `apps/api/src/chat-branches.ts`, `apps/web/app/chat-workspace.tsx`, `apps/api/test/chats.controller.test.ts`, `apps/api/test/chat-branches.test.ts` |
| R4-07 | `AI_INTEGRATION_SPEC.md`, `CHAT_STATE_SPEC.md`, `DATABASE_SCHEMA.md`, `API_SPEC.md`, `SECURITY_SPEC.md`, `PROVIDER_CONTRACT_TESTS.md`, `WEB_UI_SPEC.md` | `apps/api/src/chat-streaming.ts`, `apps/api/src/chat-execution.service.ts`, `apps/api/src/chat-jobs.repository.ts`, `apps/api/src/chat-job-events.ts`, `apps/api/src/chat-messages.repository.ts`, `apps/api/src/chats.repository.ts`, `apps/web/app/chat-workspace.tsx`, `apps/web/app/job-subscription.ts`, `apps/web/app/safe-markdown.tsx`, `apps/api/test/chat-streaming.test.ts`, `apps/api/test/chat-jobs-postgres.test.ts` |
| R4-08 | `CHAT_STATE_SPEC.md`, `AI_INTEGRATION_SPEC.md`, `API_SPEC.md`, `DATABASE_SCHEMA.md`, `GUEST_ACCESS_SPEC.md`, `ADMIN_LOGGING_SPEC.md`, `WEB_UI_SPEC.md` | `apps/api/src/chat-jobs.service.ts`, `apps/api/src/chat-jobs.repository.ts`, `apps/api/src/chat-execution.service.ts`, `apps/api/src/chats.controller.ts`, `apps/api/src/access.repository.ts`, `apps/api/src/chat-branches.ts`, `apps/web/app/chat-workspace.tsx`, `apps/web/app/job-subscription.ts`, `apps/web/app/chat-response-navigation.ts`, `apps/api/test/chat-jobs-http-postgres.test.ts`, `apps/api/test/chat-jobs-postgres.test.ts` |
| R4-09 | `README.md`, `DEPLOYMENT_RUNBOOK.md`, `PROVIDER_CONTRACT_TESTS.md` | 앞 단계에서 확정한 변경 파일과 기존 API/Web/DB 시험. 추가 범위는 먼저 이 계획에 등록 |

### 공통 검증·중단 조건

- 기존 실제 명령(실행 위치 저장소 root): `pnpm --filter @modelnaru/api test`, `pnpm --filter @modelnaru/web test`, `pnpm typecheck`, `pnpm build`. 변경 lint는 확정 파일에 `pnpm exec eslint <파일 목록> --max-warnings=0`를 적용한다. 문서만 수정한 이번 작업에서는 제품 시험을 실행하지 않는다.
- DB·브라우저 시험의 환경 변수/fixture/외부 module은 실행 harness를 먼저 읽고 구성한다. `r3-browser.mjs`의 `MODELNARU_BROWSER_MODULE` 등 환경이 없으면 통과로 기록하지 않는다. 의존성을 임의 설치해 해결하지 않는다.
- 각 단계는 REFACTOR_V4 해당 절의 오류·권한·보존·인수 항목과 새 계약을 검증해야 완료다. 코드 존재/단위시험/fixture/실DB/실Provider/운영 인수를 구분한다.
- API/DB 계약 미확정, 허용 파일 밖 변경 필요, 기존 데이터 손실 위험, 실제 자격증명/운영 권한 필요 시 해당 구현을 중단하고 메인이 범위·계약을 먼저 정리한다. 계획의 미결정만으로 전체 독립 작업을 중단하지 않는다.
- 현재 기능과 과거 이력 분리 시 이전 증거를 삭제하지 않는다. 기존 미검증 항목을 새 계획만으로 완료 처리하지 않는다.

## 헤더 순서 정정 운영 반영 (2026-11-05)

완료: 제품3677af6 Web-only 운영 배포와 외부 검증을 마쳤다. 실제 결과는 TEST_PLAN의 템플릿 헤더 순서 운영 검증 완료 절을 따른다. 아래 계약과 로컬 상태는 배포 전 기록이다.

사용자가 실서버 반영을 요청했다. 기존 Web-only 배포 절차를 재사용한다. 메인 담당, 변경 소스 commit/push·clean 서버 ff-only·이전 Web 복구 태그·설정/API/DB 보존 확인·제한 Linux Web build·활성 job0 확인·Web 교체·gateway reload/HTTPS 확인 후 문서에 기록한다. API/DB/migration 변경·유료 호출 없음. 허용 변경은 기존 정정 파일과 배포 기록 문서/ignored tmp 보조파일이다.

## 템플릿 헤더 버튼 순서 정정 (2026-11-05)

사용자 정정에 따라 새 템플릿을 왼쪽, 새로고침을 오른쪽에 배치한다. 이전 반대 순서 기록보다 이 결정이 우선한다. 메인이 chat-template-manager.tsx의 헤더 버튼 순서와 기존 r3-browser.mjs 인수 기대 순서만 수정했으며 동작·비활성 조건·카드 버튼은 보존했다. 로컬 수정이며 운영은 아직594a013이다.

## 템플릿 카드·대화 버튼 실서버 반영 (2026-11-05)

사용자가 두 로컬 완료 변경의 실서버 적용을 요청했다. 메인이 검증 소스 commit/push→clean 운영 ff-only→Web만 제한 build→활성 job0 확인→no-deps Web 교체→gateway/HTTPS/health를 확인한다. API/DB container 및 config/secrets hash 보존, 이전 Web image 복구 태그 확보. 변경 허용 배포 결과 관련 문서와 ignored tmp 보조파일. 새 migration·초기화·유료 Provider 호출 없음. 실제 계정 기능 인수는 사용자가 진행한다.

## 대화 버튼 배치 확정·구현 (2026-11-05)

사용자가 message-actions-preview 시안대로 구현을 승인했다. 사용자 복사는 첨부/본문 뒤 박스 우측 하단, AI 복사는 본문·상태 안내 뒤 오른쪽, 탐색/순번/재생성은 그 아래 줄 오른쪽 한 그룹이다.44px 버튼·복사 피드백·비활성/분기·재생성 조건은 보존한다. 메인 담당. 수정 허용 chat-workspace.tsx/styles.css/r3-browser.mjs 및 WEB_UI_SPEC/PLAN/STATUS/HANDOFF/TEST_PLAN/README. 기존 템플릿 카드 로컬 변경 보존. API/DB/운영 변경 없음. build/타입/lint·4폭2테마 좌표/기존 재생성·복사 인수 통과 시 로컬 완료. 이전 시안 선택 대기는 해소됐다.

## 대화 버튼 배치 시안 (2026-11-05, 제품 미적용)

추가 요청은 적용 전 시안 제출이다. 생성 허용 design/refactor-v3/message-actions-preview.html 및 message-actions-dark.png/message-actions-light.png, 수정 허용 WEB_UI_SPEC/TEST_PLAN/STATUS/HANDOFF/본 계획. 메인 담당, 제품 메시지 CSS/상태/배포는 이번에 변경 금지. 앞선 관리자 템플릿 카드 변경은 별도 로컬 완료로 보존한다. 시안 light/dark/390px·오른쪽 정렬·다음 줄 배치 검사 후 사용자에게 제출하고 선택 뒤 구현한다.

## 템플릿 목록 관리 UI 통일 (2026-11-05)

사용자 관리의 user-list/user-row/user-identity/account-status/row-actions/danger-button을 재사용한다. 새로고침 왼쪽/새 템플릿 오른쪽, 활성 초록 배지, 목록 버튼 우측 정렬, 비활성화/활성화 toggle과 빨간 삭제. 기존 PUT version CAS로 공개 상태만 전환하며 편집 중 초안은 보존한다. 메인 담당, 수정 허용 chat-template-manager.tsx/styles.css/r3-browser.mjs 및 진행·사용법·시험 문서. API/DB/권한·배포 변경 없음. 완료 조건 build/타입/lint와 토글·초안 보존·모바일 정렬 브라우저 확인.

## R3 UI 후속 운영 배포 (2026-11-05)

사용자가 A안·템플릿 UI 후속의 운영 배포와 검증 사항 기록을 요청했다. 메인 담당. 검증한 변경만 기존 codex/refactor-v2에 commit/push, clean 서버 ff-only. 이번 제품 변경은 Web만 해당하므로 이전 Web image 복구 태그 및 config/secrets hash·API/DB container ID를 보존하고 제한 builder로 Web만 build한다. 활성 job 상태 확인 후 Web만 no-deps 교체/healthy, gateway nginx 검사/reload, 공인 HTTPS·새 CSS/번들·비인증 API 차단 검증. API/DB/migration/config 변경·유료 호출 없음. 실패 시 이전 Web image 복구. 수정 허용 계획/STATUS/HANDOFF/TEST_PLAN/README/DEPLOYMENT_RUNBOOK 및 ignored tmp 배포 보조파일.

## R3 템플릿 적용 버튼 보완 (2026-11-05)

사용자 요청: 적용 버튼을 미리보기 밖의 하단 오른쪽으로 옮기고 닫기와 같은 줄에 둔다. 미리보기는 펼침/접힘을 제공한다. 직접 적용 시 UI를 펼치지 않고 서버 preview를 먼저 받아 기존 token/원자성 계약을 유지한다. 미지원 제외 항목은 접힌 상태에도 별도로 표시하며 확인 전 적용하지 않는다. 템플릿/모델 변경·오류는 이전 preview와 확인 상태를 폐기한다. 수정 허용 chat-template-picker.tsx/styles.css/r3-browser.mjs 및 관련 진행·시험·사용법 문서. API/DB/권한/배포 변경 없음. 검증은 build/타입/lint 및 직접 적용·접기·미지원 확인 브라우저 인수다.

## R3 대화창 A안 확정 (2026-11-05)

사용자가 A안을 선택했다. 수정 허용은 styles.css의 기존 R3 메시지 규칙 및 r3-browser.mjs의 폭/테마 검사, WEB_UI_SPEC/TEST_PLAN/STATUS/HANDOFF/README다. AI 전체 폭·배경/테두리 제거, 사용자 fit-content 최대94%와 약한 배경, 모바일 사용자 안쪽 여백만 축소한다. 기존 상태·이력·재생성·복사 동작 보존. Web build/변경 lint/R3 브라우저 및 N10 회귀를 통과하면 로컬 완료. 운영 배포는 별도다.

## R3 UI 후속 작업 (2026-11-05)

사용자 요청: 템플릿 미지정=기존 값 유지/직접 해제=기본값으로 되돌릴 항목으로 안내, 관리자 목록 새로고침·새 템플릿을 기존 section-heading/quiet-button 형식에 정렬, 채팅 템플릿 아이콘 통일. 대화 박스는 실제 제품 수정 전에3개 시안을 비교하고 사용자 선택을 기다린다. 메인 담당. 수정 허용 apps/web/app/chat-template-manager.tsx, provider-parameter-fields.tsx, chat-workspace.tsx, chat-icons.tsx, styles.css 및 R3 browser harness/WEB_UI_SPEC/TEST_PLAN/STATUS/HANDOFF/README. 시안 생성 허용 design/refactor-v3/chat-layout-options.html 및 PNG. API/DB/권한/저장 의미/대화 박스 실제 CSS/배포 변경 금지. 완료: 타입·빌드·변경 lint·기존 R3 브라우저 인수와 시안 light/dark/mobile 확인. 시안은 가상 본문으로 작성한다.

## R3 운영 배포 계약 (2026-11-05)

사용자가 운영 배포와 검증 사항 정리를 요청했다. 메인이 기존 codex/refactor-v2 소스를 commit/push하고 clean 운영 checkout을 ff-only 갱신한다. 사전 활성 job0·DB backup·기존 API/Web image 복구 태그를 확보하고 제한 builder(CPU1.5/RAM3GiB)로 Linux build 후 기존 update 절차의 validate/migration/health를 수행한다. config/secrets/사용자·대화·첨부를 보존한다. 새 migration0021은 추가형이다. 실패 시 이전 API/Web image로 복구하고 추가 schema는 보존한다. 유료 Provider 생성은 실행하지 않으며 health/HTTPS/인증 차단/배포 코드 계산·schema 검증과 사용자 후속 UI 체크리스트를 기록한다. 수정 허용 문서는 본 계획/TEST_PLAN/STATUS/HANDOFF/README/DEPLOYMENT_RUNBOOK이며 배포 보조 스크립트는 ignored tmp에 둔다.

## R3-G 최종 인수 범위 보완 (2026-11-05)

기존 R3 계약의 정확한 추가 파일: eslint.config.mjs의 기존 browser mjs lint 대상 목록에 apps/web/test/r3-browser.mjs 한 항목만 등록한다. 신규 harness가 기존 TypeScript 전용 lint 설정을 상속해 parser 정보 오류가 발생한 것을 기존 N10/N11 처리와 동일하게 정렬하며 제품/테스트 규칙을 약화하지 않는다. README/DEPLOYMENT_RUNBOOK/SECURITY_SPEC/ADMIN_LOGGING_SPEC/PROVIDER_REGISTRATION_SPEC/PROVIDER_CONTRACT_TESTS/WEB_UI_SPEC/DECISIONS 및 진행 문서는 실제 구현에 맞춰 갱신한다. 선행 C/E/F 완료, 담당 메인, 완료 조건은 TEST_PLAN R3의 타입·빌드·lint·DB·브라우저 검사다. 운영 반영/의존성 변경은 제외한다.

## R3 — 3차 리팩토링 준비 (2026-11-05)

요청·초기 조사·질문 원장은 [REFACTOR_V3.md](./REFACTOR_V3.md)다. 이번 범위는 계획 준비까지이며 제품 구현과 배포는 미착수다. 아래 단계는 메인이 담당하며 미정 설계의 워커 배정은 금지한다. 기존 N/UI/OUTPUT 기록은 당시 결과다.

후속 답변 반영: Q1~Q4 사용자 결정 완료. AI_INTEGRATION_SPEC R3-OUTPUT, CHAT_STATE_SPEC R3-TEMPLATE-APPLY/R3-TEMPLATE-MODEL, GUEST_ACCESS_SPEC R3-GUEST-TEMPLATE가 확정 요구 원장이다. 해당 절 갱신을 준비 범위에 포함한다. 사용자 답변 대기는 없으며 미지정 필드 병합·기본값 복원·API/DB/오류 코드 등 세부 기술 계약은 B/D에서 메인이 구체화한다.

| 단계 | 선행·기준 | 작업과 완료 조건 | 허용 수정/생성 범위 |
| --- | --- | --- | --- |
| R3-A 조사·질문·계획 | HANDOFF 및 REFACTOR_V3 | 정적 경로·기존 시험·5개 요청·질문·순서 문서화. 이번 수행 범위 | REFACTOR_V3.md 생성, AGENTS.md, HANDOFF.md, IMPLEMENTATION_PLAN.md, IMPLEMENTATION_STATUS.md, TEST_PLAN.md, DEVELOPMENT_WORKFLOW.md 수정; design/refactor-v3/regeneration-before.png 생성 |
| R3-B 설정 감사·정책 확정 | A; AI_INTEGRATION_SPEC, PROVIDER_REGISTRATION_SPEC, API_SPEC, CHAT_STATE_SPEC; R3-OUTPUT 확정 요구 적용 | 전수 설정표와 UI→저장→snapshot→wire 재현. Q1 확정 정책·검증 기준 작성. 현행 시험 실패와 새 결함 구분 | REFACTOR_V3.md, AI_INTEGRATION_SPEC.md, PROVIDER_REGISTRATION_SPEC.md, PROVIDER_CONTRACT_TESTS.md, API_SPEC.md, CHAT_STATE_SPEC.md, WEB_UI_SPEC.md, DECISIONS.md 및 공통 진행 문서. 재현 시험 파일은 착수 때 정확한 목록을 본 절에 추가 |
| R3-C 설정 수정·검증 | B 완료 | 저장·복원·일반/재생성 전수표 통과, 제한 이유 표시, 보조 호출 보존 | 조사 대상 apps/web/app/chat-workspace.tsx, provider-parameter-fields.tsx; apps/api/src/chats.controller.ts, chats.service.ts, chats.repository.ts, chat-jobs.service.ts, chat-jobs.repository.ts, chat-execution.service.ts, provider-parameter-policy.ts, chat-streaming.ts, context-budget.ts. **이 목록은 읽기 대상이며 수정 허용은 원인 확정 뒤 파일별로 좁혀 기록** |
| R3-D 템플릿 계약 | C 완료; R3-TEMPLATE-APPLY/MODEL 및 R3-GUEST-TEMPLATE | 필드/기본값 복원·원자성·권한·오류·삭제·schema/migration·API 요청/응답 계약 확정 | REFACTOR_V3.md, API_SPEC.md, DATABASE_SCHEMA.md, SECURITY_SPEC.md, GUEST_ACCESS_SPEC.md, ADMIN_LOGGING_SPEC.md, CHAT_STATE_SPEC.md, WEB_UI_SPEC.md, DECISIONS.md 및 공통 진행 문서 |
| R3-E 템플릿 구현 | C·D 완료 | 관리자 관리→사용자 선택→저장→생성 mock 요청까지 인수 | 신설 API/DB/Web/test의 정확한 파일·migration 번호를 D 종료 때 본 절에 기록한 뒤에만 구현. 폴더 전체 수정 권한이나 추측 구현을 부여하지 않음 |
| R3-F 메시지 UI | A; WEB_UI_SPEC·CHAT_STATE_SPEC에 REFACTOR_V3 C의 세부 동작 확정 | 복사 아이콘, 같은 질문의 재생성 박스 1개, 오른쪽 사용자·왼쪽 AI 박스. 이력·취소·재구독 보존 | apps/web/app/chat-workspace.tsx, chat-icons.tsx, chat-response-navigation.ts, styles.css; apps/web/test/chat-response-navigation.test.ts, n10-browser.mjs; WEB_UI_SPEC.md, CHAT_STATE_SPEC.md 및 공통 진행 문서. 추가 상태 helper/test가 필요하면 정확한 파일명부터 계약에 추가 |
| R3-G 통합 인수·인계 | C·E·F 완료 | REFACTOR_V3 §5 전체 인수와 문서 정렬. 운영 미검증 구분 | 앞 단계에서 확정한 시험 파일, TEST_PLAN.md, PROVIDER_CONTRACT_TESTS.md, IMPLEMENTATION_STATUS.md, HANDOFF.md; 실제 사용법 변경에 맞춰 README.md·DEPLOYMENT_RUNBOOK.md 갱신 |

확정 진행 순서 A → B → C → D → E → F → G. A~G 로컬 구현·검증 완료이며 실제 결과는 IMPLEMENTATION_STATUS와 TEST_PLAN R3를 따른다. E 내부는 DB migration·repository → 관리자/사용자 API와 권한 검증 → 관리자 관리 UI → 채팅 선택·미리보기·적용 UI 순서다. F 내부는 답변 그룹/재생성 상태 → 사용자·AI 박스 배치 → 복사 아이콘·피드백 순서다. 각 단계 관련 시험을 먼저 통과시키고 G에서 통합 회귀한다. 공유 chat-workspace.tsx는 순차 편집한다. 공통 진행 문서는 IMPLEMENTATION_PLAN.md, IMPLEMENTATION_STATUS.md, TEST_PLAN.md, HANDOFF.md다.

각 구현 단계 시작 전에 최신 HEAD·사용자 diff·관련 시험 기준선을 확인한다. 공개 API/DB·인증·복잡한 상태는 메인이 직접 설계/검증한다. 범위 밖 파일·미정 계약·새 의존성이 필요하면 해당 부분을 중단하고 메인이 계약을 갱신한다. 기존 데이터/설정/branch를 보존하고 무관한 리팩토링·패키지/lockfile·배포 설정 변경·운영 초기화·유료 호출은 포함하지 않는다. 배포는 이 계획의 완료 조건과 별개다.

### R3-B/C 실행 계약 (2026-11-05)

사용자가 순차 구현 착수를 요청했다. 기존 미커밋 문서·이미지를 보존한다. 메인이 설정 전수 경로 조사 및 수정/시험 담당. 수정 허용: apps/api/src/context-budget.ts, provider-parameter-policy.ts, chats.controller.ts, chats.repository.ts; apps/web/app/provider-parameter-fields.tsx; apps/api/test/context-budget.test.ts, provider-parameter-policy.test.ts, chats.controller.test.ts; apps/web/test/provider-parameter-fields.test.ts 및 본 계획/상태/인계/시험/AI_INTEGRATION_SPEC/PROVIDER_CONTRACT_TESTS/REFACTOR_V3. 다른 제품 파일은 필요 근거와 계약 추가 후 변경. 새로운 dependency/실 Provider 호출/운영 변경 없음.

명시 출력은 1~131072 범위 유지, 알려진 모델 상한 초과는 CHAT_PARAMETER_INVALID(400)로 거부하며 미지정 기본만 모델 상한과8192 중 최소값이다. 모델 출력 한도 null은8192 상한으로 간주하지 않는다. 문맥 한도 불명은 기존16384 fallback과 입력 예산 검사를 유지한다. 출력 예약을 줄여 맞추지 않는다. 일반 생성/재생성/기존 SSE 경로가 공통 계산을 사용하며 제목/요약의 호출부 개별 제한은 유지한다. 중계 protocol에서 전송되지 않는 필드는 disabled 이유 표시 및 정규화 제외, 명시 저장은 기존 CHAT_PARAMETER_INVALID로 거부한다.

## OUTPUT-8192 운영 반영 (2026-11-04)

사용자 commit/push/배포 승인. 메인 담당. 기존 Git 브랜치 ff-only, 이전 API image rollback 태그 보존, CPU1.5/RAM3GiB builder로 API만 build. 활성 chat_jobs0 확인 후 API만 no-deps 재생성/healthy, Gateway nginx -t/reload. DB/Web/config/secrets와 사용자 설정 보존, migration 실행 없음. 새 container 내부 contextBudget 기본8192 및 작은 사용자/모델 상한 계산과 외부 HTTPS ready 확인. 실 Provider 호출 금지. 실패 시 이전 API image 복구. 결과 TEST_PLAN/STATUS/HANDOFF 기록.

## OUTPUT-8192 (2026-11-04)

사용자 기본값2배 요청, 메인 담당. AI_INTEGRATION_SPEC 출력 예산 원장에 맞춰 context-budget.ts의 기본/공통 상한 및 chat-streaming.ts Anthropic 미지정 fallback을4096→8192로 변경. 수정 허용 해당2파일, context-budget.test.ts와 관련 AI_INTEGRATION_SPEC/README/TEST_PLAN/STATUS/HANDOFF/본 계획. 모델 상한·사용자 작은 설정·컨텍스트/이미지 여유·제목/요약 개별 제한 보존. DB/의존성/운영 설정/Provider 실호출 변경 금지. 검증 API 시험/typecheck/build/lint. 운영 반영 별도.


## UI-J 운영 반영 계약 (2026-10-02)

사용자 commit/push/운영 반영 명시 승인. 메인 담당, 검증한 UI-J를 기존 codex/refactor-v2에 push·clean 서버 ff-only 반영. 이전 Web rollback 태그 보존, CPU1.5/RAM3GiB builder로 Web build 후 Web만 교체·Gateway nginx -t/reload. API/DB container·config/secrets/data 보존, migration/유료 호출/인증정보 열람 금지. health 및 공인 HTTPS의 실제 사용자/관리자 전환 소개/카드 좌표 검증. 실패 시 이전 Web 복구, 결과는 TEST_PLAN/STATUS/HANDOFF 기록.

## UI-J 작업 계약 (2026-10-02)

메인 담당, 선행 UI-I/현행 UI-H 로그인. 수정 허용 apps/web/app/styles.css, apps/web/test/n11-browser.mjs, WEB_UI_SPEC/본 계획/TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF. 소개/로그인 상단 정렬과 desktop 여백만 변경. API/인증/DB/의존성/운영 변경 금지. CSS→build/N11 다중 폭 위치 회귀/캡처→문서 갱신. 카드 축소를 유지하면서 두 모드 소개/카드 상단 좌표 동일해야 완료.


## UI-I 운영 반영 계약 (2026-10-02)

사용자 운영 적용 승인. 메인 담당, 검증된 UI-I를 codex/refactor-v2에 commit/push·서버 ff-only 반영. 이전 Web image 별도 보존→CPU1.5/RAM3GiB builder로 Web build→Web만 no-deps 교체/healthy→Gateway nginx -t/graceful reload→공인 HTTPS 검증. API/PostgreSQL container·config/secrets/data 보존. migration/인증정보 읽기/유료 호출/초기화 금지. 실패하면 보존 Web image로 복구하며 TEST_PLAN/STATUS/HANDOFF에 결과와 미검증 범위 기록.

## UI-I 계약 (2026-10-02)

선행 UI-H. 메인 수행, WEB_UI_SPEC UI-I와 기존 즐겨찾기 API/CHAT_STATE 기준. 수정 허용 apps/web/app/{chat-model-picker.tsx,chat-workspace.tsx,styles.css,theme-toggle.tsx}, apps/web/test/{n10-browser.mjs,n11-browser.mjs}, WEB_UI_SPEC/TEST_PLAN/STATUS/HANDOFF/본 계획/README. API/DB/권한/의존성/운영 변경 금지. 순서 원인 확인→즐겨찾기 표현/테마 위치/입력 focus→Web 빌드·시험·브라우저 경계→문서. 완료는 기존 기능 회귀 및 새 UI 조건 통과, 실기기 미검증 명시.


## UI-H 운영 반영 계약 (2026-10-02)

사용자 운영 적용 승인. UI-H 검증 완료 변경을 codex/refactor-v2에 commit/push하고 clean 운영 checkout에서 ff-only 반영한다. 메인 담당, UI-G와 동일한 Web-only 절차: 이전 Web image rollback tag 보존→CPU1.5/RAM3GiB builder build→Web만 no-deps 교체/healthy→Gateway 설정 검사/graceful reload→공인 HTTPS 로그인 여백·guest 소개·health 확인. API/DB container·config/secrets/data 보존. migration/인증정보 열람/유료 호출/초기화 금지. 실패하면 보존 Web image로 복구하며 결과/한계를 TEST_PLAN/STATUS/HANDOFF에 기록한다.

## UI-H 작업 계약 (2026-10-02)

선행 UI-G 운영 완료, 메인 직접 수행. 기준 WEB_UI_SPEC UI-H·AI_INTEGRATION_SPEC·GUEST_ACCESS_SPEC·현재 기능. 수정 허용 apps/web/app/{entry-workspace.tsx,chat-workspace.tsx,styles.css}, apps/web/test/{n10-browser.mjs,n11-browser.mjs}; 생성 허용 apps/web/app/guest-showcase.tsx. 관련 WEB_UI_SPEC/GUEST_ACCESS_SPEC/README/TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF/본 계획 함께 갱신. API/DB/의존성·lockfile/인증 정책/운영 설정 변경 금지. 순서 계약→아이콘/로그인→정적 포트폴리오→Web 시험/typecheck/build/lint/Edge 회귀 및 캡처→인계. 완료 조건 UI-H 인수 및 실제 검증 기록, 미통과는 완료 처리 금지.


## UI-G 운영 반영 계약 (2026-10-02)

사용자 운영 적용 요청 승인. 메인 담당. 로컬 검증 완료 UI-G와 관리자 README 보완을 codex/refactor-v2에 commit/push하고 clean 서버 checkout에서 ff-only 반영한다. Web만 변경하므로 DB migration/API 재시작 없이 제한된 builder로 web image를 build한 뒤 Web만 교체하고 Gateway의 nginx 설정 검사 후 graceful reload로 upstream DNS를 갱신한다. 기존 Web image를 별도 rollback tag로 보존하고 실패 시 그 image로 Web을 복구한다. config/secrets/data와 API/PostgreSQL container를 보존한다. 공인 HTTPS ready·/·/guest·아이콘과 실제 브라우저 진입을 검증한다. 인증정보 읽기/유료 호출/데이터 초기화 금지. 결과는 TEST_PLAN/STATUS/HANDOFF에 기록한다.

## UI-G 추가 시각/게스트 경로 보완 (2026-10-02)

선행 UI-F 구현. 메인 담당, 기준 WEB_UI_SPEC UI-G·GUEST_ACCESS_SPEC·기존 auth API. 순서: 버튼 토큰/위계와 답변 액션 수정→게스트 /guest 분리→기존 Web/unit/typecheck/build/lint·N10/N11 실제 브라우저 fixture→결과 문서. 수정 허용 apps/web/app/page.tsx, styles.css, chat-workspace.tsx, apps/web/test/n10-browser.mjs, n11-browser.mjs. 사용자 추가 favicon 요구로 수정 허용 apps/web/app/layout.tsx, apps/web/public/modelnaru-icon.svg, modelnaru-logo.svg, favicon.ico, manifest.webmanifest, icons/*.png(기존7개). 모두 같은 현재 SVG 모노그램에서 생성하며 dependency 추가 없음. 생성 허용 apps/web/app/entry-workspace.tsx(기존 세션/로그인 공통 component), apps/web/app/guest/page.tsx. 문서 WEB_UI_SPEC/GUEST_ACCESS_SPEC/TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF/본 계획 및 README 게스트 이용 안내. 기존 미커밋 관리자 README 문서는 보존한다. API/DB/auth 정책/의존성/lockfile/운영 변경·실 Provider 호출 금지. 완료: UI-G 기대동작과 접근성·기존 분기/재생성/제목/첨부·게스트 권한 회귀 유지. 실패/미검증은 명시하고 테스트 기대값을 단순 완화하지 않는다.


## GIT-RESET — Git 기반 재설치 (2026-10-02)

사용자는 새 리팩토링 브랜치 생성, 기존 ModelNaru 운영 데이터/이전 백업 삭제와 새 설치를 명시 요청했고 관리자 ID/비밀번호/TOTP도 재생성을 선택했다. 메인 담당. 범위: 전체 N00~N14/UI-F 작업을 codex/refactor-v2로 커밋/원격 push, Git clone 배포 /home/totquf4171/modelnaru-git, project modelnaru-git, 새 DB·업로드·암호화 키·관리자. 선행: 소스 비밀값 검사·회귀·새 build/빈 DB 인수. 순서: 새 checkout 준비→32433 staging 검증→기존 v2 중지→32432 전환·외부 HTTPS 검증→정확한 기존 ModelNaru 경로/컨테이너/network/image와 N04 DB 제거. 새 배포 실패 시 삭제를 실행하지 않는다.

수정/생성 허용: .gitignore/.dockerignore/.gitattributes/eslint.config.mjs, bin 두 파일의 실행 mode 및 bin/modelnaru의 .env/.runtime.env 동시 로드, deploy/compose.production.yaml, scripts/cleanup-legacy-modelnaru.py와 README/DEPLOYMENT_RUNBOOK/DEPLOYMENT_PROFILE/DEVELOPMENT_WORKFLOW/TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF/본 계획. 로컬 tmp/git-deploy 아래 준비/안전 결과 허용. 제품/API/DB 명세·의존성/lockfile 변경 없음. tmp lint 제외는 생성 진단 artifact에 한정하며 제품/시험 lint를 유지한다. 이전 UI-F 배포/초기화 금지는 이번 명시 사용자 요청 범위에서 대체된다.

보존: host Nginx·현재 공인 인증서·SSH·다른 서비스/volume·공유 base image. docker system prune/전역 디렉터리 삭제 금지. scripts/cleanup-legacy-modelnaru.py는 dry-run 기본이며 새 서비스 healthy/cutoverVerified 검증 후 명시 old allowlist만 삭제한다. root 파일 삭제에 사용자 sudo 실행이 필요하면 새 배포를 먼저 검증하고 검토 가능한 최종 명령을 인계한다. 완료: 원격 branch/서버 HEAD 일치·Git clean·새4서비스 healthy·로그인/빈 DB/migration·외부 HTTPS·old 자원0과 사용법 문서 일치. 실제 삭제 전 완료로 기록하지 않는다.


## UI-F 작업 순서 (2026-10-02, N14 이후)

사용자 주석 이미지 기반 후속 UI 개선이다. N00~N14 완료 이력과 구분한다. 정확한 읽기/수정/생성 허용 파일·금지 범위·단계별 완료/중단 조건은 [UI_FEEDBACK_HANDOFF.md](./UI_FEEDBACK_HANDOFF.md) 4절, 동작 계약은 WEB_UI_SPEC.md UI-F, 상태는 IMPLEMENTATION_STATUS.md가 원장이다.

| 순서 | 작업 | 선행 | 담당 |
| --- | --- | --- | --- |
| UI-F0 | 수정 전 상태·화면 재현 | 인계 확인 | 메인 |
| UI-F1 | 본문 폭·설정 오른쪽 위치/폭·하단 정렬 | UI-F0 | 메인 |
| UI-F2 | 대화 목록·작성창·토스트 | UI-F1 | 메인 |
| UI-F3 | 관리자 공통·Provider 등록 배치 | UI-F2 | 메인 |
| UI-F4 | 모델 정렬·이미지 설정 접기 | UI-F3 | 메인 |
| UI-F5 | 로그인 모드 높이 안정화 | UI-F4 | 메인 |
| UI-F6 | 전체 시각/기능 회귀·사용자 확인 인계 | UI-F1~5 | 메인 |

공유 CSS/컴포넌트 충돌을 피하려 순차 구현한다. API/DB/인증·의존성·유료 호출·운영 변경은 범위 밖이다. 2026-10-02 후속 사용자 요청으로 메인이 UI-F0~F6 구현·로컬 검증을 순차 수행했다. 실행 결과는 IMPLEMENTATION_STATUS.md·TEST_PLAN.md 최신 UI-F 절을 따른다. F6 캡처 검토에서 발견한 picker 잘림/테마 겹침은 UI-F2 범위에서 보완 후 재검증했다. 운영 배포는 별도다.

## 1. 목적과 적용 범위

- 작성일: 2026-09-30
- 상태: 작업 순서·인계 형식 확정. 기능 구현·배포 작업은 아직 시작하지 않았다.
- 목적: 메인과 하위 에이전트가 대화 이력을 추측하지 않고 다음 작업, 선행 조건, 변경 범위와 인수 조건을 확인할 수 있게 한다.
- 범위: [SPEC_AUDIT.md](./SPEC_AUDIT.md)의 AUD-01~15와 확정된 새 버전 기능·디자인·설치 개선.
- 제외: 기존 운영 데이터 이전 보장, 다중 API worker, 로컬 추론 엔진 설치·GPU 관리, 본문 검색·폴더·태그, 외부 backup 도입. 이번 전환의 데이터 초기화 허용은 이후 업데이트의 데이터 삭제 허용이 아니다.
- 이 문서는 순서와 작업 계약의 원장이다. API 필드·DB schema·색상값 등을 여기서 중복 정의하지 않는다. 상세 계약은 관련 기준 문서에서 확정한다.

## 2. 참여자와 문서 읽기 순서

### 역할

- 메인: 저장소 파악, 정책·API·DB·보안·배포 설계, 복잡한 구현, 원인 분석, 의존성 변경, 통합 검증과 완료 판정.
- code_light: 메인이 구체화한 작은 변경만 수행한다. 이 계획의 단계 전체를 통째로 위임하지 않는다.
- 기본은 순차 작업이다. 독립적인 작업이라는 이유만으로 동시 실행하지 않는다. 공용 문서·같은 파일은 한 작성자만 편집한다.
- 이 문서의 역할은 작업 분담이며 도구·파일 접근 권한을 부여하지 않는다. 실제 도구 schema와 권한을 확인한다. code_light 도구가 없으면 메인이 처리하며 다른 워커를 같은 도구라고 가정하지 않는다.

### 시작할 때 읽을 문서

메인 역할을 처음 이어받으면 [HANDOFF.md](./HANDOFF.md)에서 전체 문서 지도·기존 검증 증거·미커밋 변경과 첫 작업 계약을 먼저 확인한다. 현재 착수 단계는 IMPLEMENTATION_STATUS.md에서 확인한다. 하위 워커는 아래 순서에 따라 배정 범위의 자료만 전달받는다.

1. [AGENTS.md](./AGENTS.md): 문서 색인과 에이전트 작업 제한.
2. [DEVELOPMENT_WORKFLOW.md](./DEVELOPMENT_WORKFLOW.md): 문서·구현·검증 절차.
3. [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md): 작업 원장의 현재 상태·차단 사유.
4. 이 문서의 배정 단계와 직전 인계 기록.
5. 해당 단계에 명시된 기준 문서의 적용 절 및 허용 파일만 읽고 작업한다. 추가 탐색이 필요하면 메인에게 범위 확정을 요청한다.

사용자 최신 결정이 우선한다. 그 다음 해당 기능의 확정된 새 버전 절·ADR을 적용한다. 현행 구현 기록과 초기 계획은 참고 자료다. 새 버전 절끼리 충돌하거나 제안밖에 없으면 워커가 임의로 선택하지 않고 메인에게 보고한다. 기술 결정 위임 범위 안의 사항은 메인이 판단하며 사용자 확인을 반복하지 않는다.

## 3. 작업 상태와 착수 조건

상태 기록은 IMPLEMENTATION_STATUS.md 한 곳에서 관리한다. 본문 작업표를 실행 상태표로 복제하지 않는다.

- 계획: 목적·의존관계만 정리됨.
- 착수 가능: 선행 완료, 적용 계약 확정, 파일 범위·검사와 기존 변경을 메인이 확인함.
- 진행 중: 담당자와 실제 수정 파일 기록.
- 검토 대기: 산출물과 명령·결과·잔여 위험을 제출함.
- 완료: 메인이 diff·실행 증거·문서 정합성을 확인함.
- 차단: 필수 환경·정보·계약 부족을 구체적으로 기록함. 재개 조건을 함께 적음.

다음 단계 착수 조건은 선행 작업의 이름이 언급된 것이 아니라 완료 산출물이 존재하는 것이다. 설계 완료는 구현 완료가 아니다. fixture 통과는 실제 DB/Provider 시험을 대체하지 않는다.

워커 배정 전에 반드시 다음을 확정한다.

- 기준 commit과 미커밋 변경을 포함한 현재 파일 상태. 이전 응답의 코드 위치를 그대로 신뢰하지 않는다.
- 기준 문서 경로·절·결정 ID·확정 상태. 필요한 문단을 인계에 포함한다.
- 읽기 대상, 수정 허용 파일, 생성 허용 파일을 각각 정확한 경로로 열거한다.
- 입력·출력·공개 인터페이스·기존 동작의 보존 조건과 금지 대상.
- 작동하는 검증 명령, 실행 위치, 예상 결과. 없는 검사 도구는 설치 대신 보고한다.
- 기준 문서 변경이 필요한 경우 작업을 멈추고 메인이 계약을 먼저 수정한다.

## 4. 실행 순서와 의존관계

기본 실행 순서는 아래 위에서 아래다. 날짜 추정 대신 각 단계의 완료 조건으로 다음 단계 진입을 결정한다. 세부 계약 확정 전에는 뒤 단계의 파일을 미리 구현하지 않는다.

| ID | 작업 | 선행 | 주 담당 | 완료 산출물 |
| --- | --- | --- | --- | --- |
| N00 | 작업 기준선·문서 적용 범위 정리 | 없음 | 메인 | 변경 보존 목록, 검증 기준선, 기준 문서 지도 |
| N01 | 작업·데이터·보조 호출 상세 계약 | N00 | 메인 | 실행 가능한 API/DB/상태·권한 계약 |
| N02 | Provider·보안·자원·운영 계약 | N01 | 메인 | protocol/SSRF/예산/복구·배포 계약 |
| N03 | UI 시안·컴포넌트 계약 | N01, N02 | 메인 | 테마·화면·상태·접근성 시안과 컴포넌트 입력/출력 |
| N04 | DB·config·계약 시험 기반 | N01, N02 | 메인 | 신규 설치 schema, 설정, 실제 DB 시험 기반 |
| N05 | Provider parser·공통 호출 개선 | N04 | 메인 | 정상/실패·취소·usage 계약 시험 통과 |
| N06 | 지속 생성·재접속·admission/quota | N04, N05 | 메인 | 독립 생성 job와 실제 DB 경합 시험 |
| N07 | 커스텀·로컬 Provider | N02, N05, N06 | 메인 | 등록·시험·수동 모델·목적지 검증 |
| N08 | 컨텍스트·요약·자동 제목 | N06, N07 | 메인 | 입력 budget·보조 호출·제목 경합 검증 |
| N09 | 탐색·설정 충돌·첨부 상태 API | N06, N08 | 메인 | 즐겨찾기·검색·고정·첨부·revision 계약 구현 |
| N10 | 공통 UI와 채팅 화면 | N03, N07, N08, N09 | 메인 | 새 테마·지속 생성 채팅·모델/첨부 UI |
| N11 | 관리자·로그인·게스트 UI | N03, N07, N08, N09, N10 | 메인 | 전면 개편된 관리·진입 화면 |
| N12 | 복구·패키징·설치·업데이트 | N02, N11 | 메인 | 신규 설치·복구 수단, README·runbook |
| N13 | 통합 인수·부하·릴리스 판정 | N05~N12 | 메인 | 시험 결과와 배포 후보 판정 |
| N14 | 실제 서버 전환·사후 확인 | N13 | 메인 | 배포 식별, 새 설치와 실제 동작 확인 |

N03 시안 작업은 백엔드 구현 전에 완료해 화면 구조 재작업을 줄인다. 실제 데이터 연결은 N10에서 한다. 아래 구현 후보 경로는 메인의 조사 범위이며 워커에게 디렉터리 전체 쓰기 권한을 부여하는 목록이 아니다. 신규 파일명은 메인이 해당 단계에서 결정하고 등록한다.

### 기존 코드 리팩토링 경로

이 표는 새 기능을 붙이기 전에 현행 책임을 어디서 정리할지 지정한다. 정확한 수정 파일은 N00에서 현재 코드를 다시 확인하고 각 단계 착수 시 메인이 확정한다. 새 추상화·패키지 분리는 실제 중복이나 검증할 경계가 드러날 때만 선택한다.

| 순서 | 현행 코드와 문제 | 리팩토링 결과 | 보존·검증 경계 |
| --- | --- | --- | --- |
| N00~N02 | `chat-execution.service.ts`의 요청 처리, `chat-streaming.ts`의 완료 판정, `chat-workspace.tsx`의 연결 상태가 현재 요청 수명에 묶여 있음 | 실행 job·구독·화면 상태의 소유권을 계약으로 분리하고 API/DB/상태 문서에 단일 기준을 정한다. 이 단계에서는 코드 이동을 하지 않는다 | 현재 호출·취소·권한·quota 경로와 기존 검사의 기준선을 기록한다 |
| N04~N05 | Provider stream parser가 비정상 EOF와 stream 내 오류를 성공으로 처리할 수 있음 | parser에서 protocol별 정상 종료 조건을 판정하고 공통 실행 경로가 실패·부분 출력·usage를 한 번만 기록하게 한다 | 기존 3종 protocol의 정상 출력·취소 동작, 오류/EOF fixture, byte·시간 상한 |
| N06 | HTTP 연결 종료가 생성 실행과 결합되어 있고 동시성 config가 실행 경로에서 소비되지 않음 | DB에 작업 수명·checkpoint를 두고 실행, 구독, admission/quota를 각각 명확한 경계에서 처리한다. 브라우저는 snapshot+revision으로 복원한다 | 같은 idempotency key의 upstream·quota 1회, session·소유권 검사, 중지·재시작 시 무자동재호출 |
| N07~N09 | Provider 등록/호출, 요약, 제목, 첨부와 대화 설정이 새 작업 수명에 맞춰지지 않음 | 공통 목적지 검증과 호출 제한을 재사용하고 보조 호출·첨부·설정의 경합을 서버 조건부 갱신으로 처리한다 | 내장 Provider 회귀, 비허용 주소 차단, quota 선예약, 수동 제목 우선, stale 설정 거부, 첨부 사용 중 보호 |
| N10~N11 | 채팅/관리 화면의 상태와 스타일이 기존 요청·설정 모달 구조에 맞춰져 있음 | N03 시안 기준으로 화면을 구성하고 API 응답·job 구독·설정 초안 상태를 표시 컴포넌트에서 분리한다 | 인증·역할 분리, 초안 보존, 키보드/모바일 조작, Markdown 렌더링 보안, 비밀값 비노출 |
| N12~N14 | 현재 설치·복구 절차는 새 schema/job/stream 동작을 검증하지 않음 | 새 release의 설정·종료·복구 절차를 구현과 README/runbook에 맞추고 격리 환경에서 먼저 검증한다 | 기존 운영 서버는 N13 인수 전 변경하지 않으며 N14에서 대상과 데이터 범위를 재확인한다 |

각 행은 앞 단계 산출물과 관련 시험을 확인한 뒤 진행한다. 책임 분리가 필요해도 기존 공개 API·DB 계약·인증 정책을 암묵적으로 바꾸지 않는다. 변경이 불가피하면 N01/N02의 기준 문서와 ADR을 먼저 정렬하고 해당 단계의 허용 파일·시험을 다시 확정한다. 단순 파일 분할이나 이름 변경만으로 완료 처리하지 않는다.

## 5. 단계별 작업 계약

### N00 — 작업 기준선과 적용 범위

- 읽기: AGENTS.md, SPEC_STATUS.md, SPEC_AUDIT.md, DECISIONS.md, IMPLEMENTATION_STATUS.md, package.json.
- 수행: git 상태·현재 변경 소유권 확인, 기존 검사 가능 환경 확인. 각 기준 문서에 새 버전/현행/초기 구분과 원장 절을 표시한다.
- 산출물: TEST_PLAN.md에 환경·명령·결과, SPEC_STATUS.md에 기준 문서 지도, IMPLEMENTATION_STATUS.md에 다음 작업 상태.
- 금지: 사용자 변경 정리·초기화, 패키지 설치, 기능 수정, 운영 서버 재시작·삭제.
- 완료: 다음 담당자가 기존 실패와 신규 실패를 구분할 수 있다. 환경상 미실행은 통과로 쓰지 않는다.

### N01 — 실행·데이터·보조 호출 계약 확정

- 읽기: CHAT_STATE_SPEC.md, API_SPEC.md, DATABASE_SCHEMA.md, GUEST_ACCESS_SPEC.md, ADMIN_LOGGING_SPEC.md와 현 chat/auth/access/repository 코드.
- 작성: 위 문서와 필요 시 DECISIONS.md. 아직 schema나 런타임 코드는 변경하지 않는다.
- 필수 결정: 시작/조회/구독/중지 요청·응답·오류·인증, idempotency key 유일 범위·보존·충돌, revision/cursor와 snapshot 경계, job 상태 전이·checkpoint·재시작 복구, DB 관계·제약·index.
- 필수 결정: 동시성 admission과 quota 예약/해제/전송 시점, 실패·취소 usage, 로그아웃/만료/권한 회수, 다른 탭 설정 충돌, 첨부 사용 중 보호.
- 필수 결정: 제목 모델 권한·입력·출력·시간 예산과 1회 실행, 요약 모델 budget·재사용·실패 처리, 즐겨찾기·검색·고정의 소유권과 pagination.
- 완료: 샘플 JSON·상태 전이표·DB 갱신 경계·실패 예시가 맞물린다. 구현 담당자가 key 의미·반환 상태·예산을 추측할 항목이 없다. 허용되는 기술 선택은 ADR로 고정한다.
- 감사 연결: AUD-01~03, 06, 08~11.

### N02 — Provider·보안·자원·운영 계약 확정

- 읽기: PROVIDER_REGISTRATION_SPEC.md, AI_INTEGRATION_SPEC.md, SECURITY_SPEC.md, SERVER_CONFIG_SPEC.md, DEPLOYMENT_PROFILE.md, DEPLOYMENT_RUNBOOK.md, PROVIDER_CONTRACT_TESTS.md.
- 작성 허용: 위 일곱 문서와 API_SPEC.md, DATABASE_SCHEMA.md, REQUIREMENTS.md, README.md, DECISIONS.md, TEST_PLAN.md, SPEC_STATUS.md, SPEC_AUDIT.md, IMPLEMENTATION_STATUS.md, HANDOFF.md, 이 계획 문서. 다른 파일 생성·수정 및 의존성·Compose·런타임 변경은 이 단계 범위 밖이다.
- 필수 결정: 커스텀 1차 protocol, 기본 URL·상대 경로, 키/무인증, DNS/실접속 검증·승인 로컬 목적지, redirect/IPv6, capability와 진단 상태.
- 필수 결정: protocol별 정상 종료·오류·거부·빈 답변·부분 usage, 입력/출력 byte/token 예산, 총시간·idle·구독 수·버퍼·보조 호출 상한.
- 필수 결정: Markdown/링크/외부 이미지 신뢰 경계, 관리자 복구 방식, release/config/schema 호환·신규 설치·rollback·종료 처리. 기술·라이브러리 변경이 필요하면 이유와 검증 방법을 메인이 정한다.
- 완료: 정상/실패 fixture 목록과 검증 기준이 있고 로컬 HTTP 허용이 전체 사설망 허용으로 바뀌지 않는다. README에 안내할 구현 대상 명령이 정해져 있다.
- 감사 연결: AUD-04~07, 12~14.

### N03 — 디자인 시안과 컴포넌트 입력/출력

- 읽기: WEB_UI_SPEC.md의 새 기준, N01 API/상태, N02 렌더링 보안, 현 apps/web/app 구조.
- 작성 허용: WEB_UI_SPEC.md, design/n03-preview.html, DECISIONS.md, TEST_PLAN.md, IMPLEMENTATION_STATUS.md, SPEC_STATUS.md, HANDOFF.md, 이 계획 문서. 앱 코드·의존성·API·DB·배포 파일은 이 단계에서 수정하지 않는다.
- 산출물: 다크/라이트 데스크톱 채팅, 모바일 채팅, 관리자 Provider·사용량·진입 화면. 색상·간격·글꼴·아이콘·반응형 값 및 컴포넌트별 props/event를 확정한다.
- 필수 상태: 빈 화면·로딩·진행 중·연결 복구·오류·권한 없음·긴 모델명·첨부 준비 중·미적용 설정·계정 동시성 제한.
- 완료: 기본 6종과 필수 상태 시안에서 실제 기능이 빠지지 않고 구현할 API와 상태를 연결할 수 있다. 실제 렌더링의 색상·계층·overflow·비활성 표현을 시각 검토해 TEST_PLAN.md에 기록한다. 소스 구조 검사만으로 완료 처리하지 않으며 정적 시안을 앱 브라우저 인수 완료로 표시하지 않는다.

### N01~N03 검토 보완 (2026-09-30)

- 담당: 메인. 선행: N01/N02 문서 계약과 N03 기본 시안. 기준: CHAT_STATE_SPEC.md·API_SPEC.md·DATABASE_SCHEMA.md N01, AI_INTEGRATION_SPEC.md N02, WEB_UI_SPEC.md N03.
- 수정 허용: 위 다섯 기준 문서, SERVER_CONFIG_SPEC.md, DEPLOYMENT_PROFILE.md, design/n03-preview.html, DECISIONS.md, TEST_PLAN.md, IMPLEMENTATION_PLAN.md, IMPLEMENTATION_STATUS.md, SPEC_STATUS.md, HANDOFF.md. 앱 코드·migration·의존성·배포 파일과 운영 서버는 변경하지 않는다.
- 완료: `activeJob`/message `jobId`, terminal 단일 transaction/SSE 표현, 설정 출력 상한의 생성·DB·GET 일치와 직렬화된 SSE frame/buffer 범위를 맞춘다. 필수 상태 시안의 소스·실제 렌더링을 검토하고 결과를 기록한다. 실제 렌더링을 확인할 수 없으면 N03을 부분 완료, N04를 대기로 남긴다.

### N04 — schema·config와 시험 기반

- 실행 파일 확정(2026-09-30): 새 SQL은 `packages/database/migrations/0020_n04_foundation.sql`, 실DB 시험은 `packages/database/test/n04-postgres.test.ts`만 생성한다. 기존 `0001`~`0019`는 수정하지 않는다. v2 `init` 실패 방지를 위해 `tools/admin-cli/src/cli.ts`의 버전·주체 상한 값만 메인이 갱신한다.
- 후보 범위: packages/database/src 및 migrations, packages/config/src/schema.ts, config.example.yaml, 관련 test. v2 schema로 기존 `init`이 즉시 실패하는 것을 막는 최소 변경은 `tools/admin-cli/src/cli.ts`에 한해 메인이 직접 수행한다. 공개 타입의 공유 위치는 N01 결정에 따른다.
- 수행: 새 버전 job·revision·idempotency·설정·제목·즐겨찾기·고정·첨부에 필요한 schema와 실제 설정 기본값을 구현한다. 일회성 신규 설치와 기존 migration 보존/새 기준선 선택은 N02 결정을 따른다.
- 완료: 격리 PostgreSQL에서 신규 설치·중복 key·FK·cascade·조건부 갱신·migration 재실행 검증, config 경계값 검증. 데이터 초기화 허용만으로 운영 DB에서 시험하지 않는다.
- 환경: Docker/시험 DB가 없으면 메인이 시험 환경을 확보하거나 DB 검증을 차단 상태로 남긴다. SQL 문자열 검사만으로 완료하지 않는다.

### N05 — parser와 공통 Provider 실행

- 후보 범위: apps/api/src/chat-streaming.ts, provider-parameter-policy.ts와 메인이 확정한 분리 파일, 해당 test.
- 이번 구현 허용 파일: `apps/api/src/chat-streaming.ts`, `apps/api/test/chat-streaming.test.ts`; 문서 `AI_INTEGRATION_SPEC.md`, `API_SPEC.md`, `PROVIDER_CONTRACT_TESTS.md`, `TEST_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `HANDOFF.md`, 이 계획. protocol fixture는 기존 test 파일의 mock SSE로 작성하며 별도 파일을 만들지 않는다. `provider-parameter-policy.ts` 및 N06 job/API/DB/Web/배포 파일은 수정하지 않는다. 단위 fixture와 API typecheck/lint로 검증한다.
- 수행: 공통 stream/usage/error 계약 구현, EOF/error 결함 수정, 출력 byte·idle·전체 시간·취소 정리. 실제 필요한 protocol별 경계만 분리한다.
- 완료: 3종 protocol의 정상·분할 chunk·오류·비정상 EOF·거부·길이 제한·사용량 누락 fixture와 parser 회귀 통과. Provider 실제 통신 완료라고 표시하지 않는다.
- 결과: `TEST_PLAN.md` N05 절의 mock fixture·API 회귀·typecheck/lint로 완료. N06에서 job config snapshot과 실패/취소 usage DB 보존을 연결한다.

### N06 — 독립 작업 실행·저장·재구독

- 후보 범위: chat-execution.service.ts, chats.controller.ts, chat-messages.repository.ts, access/auth 관련 서비스·저장소와 job 파일, 관련 test.
- 착수 범위 1: `apps/api/src/chat-execution.service.ts`, `apps/api/src/chat-messages.repository.ts`, `apps/api/test/chat-execution.service.test.ts`; 문서는 `AI_INTEGRATION_SPEC.md`, `CHAT_STATE_SPEC.md`, `API_SPEC.md`, `DATABASE_SCHEMA.md`, `TEST_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `HANDOFF.md`, 이 계획. parser의 job 본문 상한 전달과 실패·취소 usage 보존을 먼저 고친다. job/API/DB transaction 및 새 파일은 호출 경로를 확정한 후 정확한 목록을 여기에 추가한다. 기존 사용자 변경과 N04 migration을 보존한다.
- 착수 범위 2: 시작 transaction을 위해 `apps/api/src/access.repository.ts`의 quota 예약과 `apps/api/src/chat-messages.repository.ts`의 메시지 시작을 동일 transaction에서 호출 가능하게 한다. 신규 `apps/api/src/chat-jobs.repository.ts`, `apps/api/src/chat-jobs.service.ts`와 그 시험을 허용한다. controller/대화 조회/모듈 연결 파일은 경로 확정 뒤 별도로 추가한다. N04 migration 내용은 수정하지 않는다.
- 확정한 N06 연결 파일: `apps/api/src/app.module.ts`, `apps/api/src/chats.controller.ts`, `apps/api/src/chats.repository.ts`, `apps/api/src/chats.service.ts`, `apps/api/src/summarization.service.ts`, `apps/api/src/chat-jobs.repository.ts`, `apps/api/src/chat-jobs.service.ts`, `apps/api/src/chat-job-events.ts`, `apps/api/test/chat-jobs.test.ts`, `apps/api/test/chat-jobs-postgres.test.ts`를 추가 허용한다. 새 endpoint·대화 `activeJob`/message `jobId`·job runner/구독·실DB 경합 시험과 요약 Provider 전송 직전 quota 확정 callback만 다룬다. `packages/database/migrations/0020_n04_foundation.sql`, Web·배포·의존성은 수정하지 않는다.
- N06 통합 검증 보완 허용 파일(2026-10-01): `apps/api/test/chat-jobs-http-postgres.test.ts`를 생성하고, 실제 HTTP/SSE 시험에서 확인된 N06 결함에 한해 위 N06 연결 소스 파일을 수정한다. 격리 API 프로세스·테스트 PostgreSQL schema·로컬 mock Provider를 사용한다. 시험 결과는 `TEST_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `HANDOFF.md`와 이 계획에 반영한다. 운영 DB·서비스·실제 자격증명은 사용하지 않는다.
- 수행: DB 작업 수명과 메모리 실행의 연결, checkpoint·snapshot/revision, 구독 종료 분리, idempotency, quota와 공통 슬롯, 종료·권한 회수·재시작 정리.
- 완료: A에서 생성 후 B로 이동·재접속해 동일 job 복원, 중복 시작에도 upstream/차감 1회, 느린 구독자 격리, terminal 경합, session 종료, restart 복원과 무자동재호출을 실제 DB+mock Provider로 확인.
- 보존: 주체·대화 소유권, session 한정 trace, 명시적 중지. 브라우저 연결 해제만 upstream 취소에서 제외한다.
- 결과(2026-10-01): 독립 job API·단일 시작/terminal transaction·SSE revision/버퍼·quota/slot·시작 session 폐기·재시작 복구를 구현했다. 격리 PostgreSQL+mock Provider의 저장소·서비스 경합 시험에 더해 별도 API 프로세스의 실제 HTTP/SSE·재연결·강제 종료/재시작·세션 폐기·주체/전역 동시성 시험을 통과했다(`TEST_PLAN.md` 최신 N06 절). 실제 외부 Provider·Web UI·운영 배포는 각각 N07/N13·N10·N12/N14 범위다.

### N07 — 커스텀·로컬 Provider

- 후보 범위: providers 서비스·저장소·controller, provider-discovery/credentials/catalog, chat-provider.service.ts, 목적지 검증 파일과 test.
- 착수 범위(2026-10-01, 메인 직접 수행): `apps/api/src/providers.controller.ts`, `apps/api/src/providers.service.ts`, `apps/api/src/providers.repository.ts`, `apps/api/src/provider-discovery.ts`, `apps/api/src/provider-catalog.ts`, `apps/api/src/chat-provider.service.ts`, `apps/api/src/chat-streaming.ts`, `apps/api/src/chat-execution.service.ts`, `apps/api/src/chat-jobs.service.ts`, `apps/api/src/summarization.service.ts`, `apps/api/src/app.module.ts`, 신규 `apps/api/src/provider-destination.ts`, 관련 `apps/api/test/provider-*.test.ts`, `apps/api/test/chat-streaming.test.ts`, 신규 `apps/api/test/provider-destination.test.ts`를 허용한다. 문서는 `PROVIDER_REGISTRATION_SPEC.md`, `SECURITY_SPEC.md`, `API_SPEC.md`, `DATABASE_SCHEMA.md`, `AI_INTEGRATION_SPEC.md`, `PROVIDER_CONTRACT_TESTS.md`, `TEST_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `HANDOFF.md`, 이 계획과 설치·운영법이 바뀌는 경우에 한해 `README.md`, `DEPLOYMENT_RUNBOOK.md`를 갱신한다. `0020` migration·Web·의존성·배포 설정·운영 데이터는 수정하지 않는다.
- 수행: 관리자 입력·암호화·연결 시험·수동 모델·capability, 공통 outbound 검증. 채팅·요약·제목이 같은 검증 경로를 사용한다.
- 완료: 내장 Provider 회귀, 키/무인증·목록 미지원·수동 모델 시험, 비허용 목적지·DNS/IPv6/redirect 차단. 실제 로컬 서버가 없으면 fixture 완료/실연동 대기를 구분하고 N13에서 해소한다.
- 결과(2026-10-01): N07 구현과 격리 PostgreSQL·별도 API 프로세스→사설 IP mock Provider의 실제 HTTP/SSE 시험, 내장/N06 회귀를 통과했다(`TEST_PLAN.md` N07). 이 단계는 fixture 인수로 완료한다. 공인 HTTPS·실제 자격증명·Docker→실제 로컬 모델 엔진 시험은 N13 인수에 남긴다. N08은 제목·이미지 입력 budget을 구현한다.

- 후속 점검·해결(2026-10-01): fixture 인수 뒤 재현된 transport 결함 N07-R1/R2를 고쳤다. Node 기본 주소군 선택의 도메인 소켓, HEAD/204/205와 변환 오류 rejection, 전체 API 190개 및 수정 빌드의 격리 DB·HTTP 시험 2개가 통과했다(`TEST_PLAN.md` 최신 보완 절). N07은 다시 fixture 인수 완료이며 N08 착수 가능하다. 실제 공인 HTTPS·자격증명·Docker 로컬 모델 시험은 N13에 남긴다.

### N08 — 컨텍스트·요약·자동 제목

- 후보 범위: summarization 서비스·저장소·controller, context budget/제목 파일, usage 기록과 test.
- 추가 허용(2026-10-01): `apps/api/src/chats.controller.ts`의 생성 입력에서 명시적 수동 제목 여부를 repository에 전달한다. 이 필드의 사용자 override는 허용하지 않는다.
- 운영 사용법 문서 추가 허용: `README.md`, `DEPLOYMENT_RUNBOOK.md`에 구현된 관리자 제목 설정 API 사용과 아직 미배포인 범위를 함께 기록한다. 설치·환경·배포 명령은 변경하지 않는다.
- 착수 계약(2026-10-01, 메인): 선행 N06·N07 완료. 기준은 CHAT_STATE_SPEC.md N01 및 AI_INTEGRATION_SPEC.md N02, API_SPEC.md 제목 API와 DATABASE_SCHEMA.md N01이다. 수정 허용: `apps/api/src/summarization.service.ts`, `summarization.repository.ts`, `chat-jobs.service.ts`, `chat-jobs.repository.ts`, `chats.repository.ts`, `chat-execution.service.ts`, `app.module.ts`와 관련 기존 시험. 생성 허용: `apps/api/src/context-budget.ts`, `title-generation.repository.ts`, `title-generation.service.ts`, `title-generation.controller.ts`, `apps/api/test/context-budget.test.ts`, `title-generation.test.ts`, `n08-postgres.test.ts`. 문서는 AI_INTEGRATION_SPEC·CHAT_STATE_SPEC·API_SPEC·DATABASE_SCHEMA·TEST_PLAN·IMPLEMENTATION_STATUS·HANDOFF·이 계획을 갱신한다. schema/migration·의존성·lockfile·Web UI·운영 데이터/서비스 변경과 실제 유료 호출은 금지한다. 격리 DB·mock Provider로 예산·요약 횟수/usage·제목 경합을 확인하고 완료 조건을 충족하지 못하면 원장에 구체적인 차단 원인을 남긴다.
- 수행: 본/요약 모델 각각의 입력 budget, 출력 예약·이미지·overhead, 보조 호출 quota/admission·권한, 제목 1회와 수동 변경 경합·실패 격리.
- 완료: 한도 소진 요청에서 유료 요약이 시작되지 않음, 큰 transcript의 정해진 분할/거부, 제목 실패 시 본 응답 정상, 삭제/수동 변경 뒤 늦은 결과 미저장, 실패·취소 usage 및 본문 로그 비노출.
- 결과(2026-10-01): N08 완료. `TEST_PLAN.md` N08에 전체 API 203개(격리 PostgreSQL 5개 포함), 실제 HTTP 제목 API/저장·N06/N07 회귀 및 typecheck/build/lint 증거를 기록했다. 운영·실 Provider·Web UI는 변경하지 않았고 다음 단계는 N09다.

### N09 — 탐색·설정·첨부 API

- 착수 계약(2026-10-01): 메인이 N06·N08 결과를 보존하며 직접 구현한다. 수정 허용 파일은 `apps/api/src/chats.controller.ts`, `chats.service.ts`, `chats.repository.ts`, `access.controller.ts`, `access.service.ts`, `access.repository.ts`, `attachments.controller.ts`, `attachments.service.ts`, `attachments.repository.ts`, `attachment-lifecycle.repository.ts`, `app.module.ts` 및 해당 기존 시험이다. 생성 허용은 `apps/api/src/conversation-cursor.ts`, `apps/api/test/n09-postgres.test.ts`다. 기존 HTTP 격리 시험에 N09 endpoint 검증을 추가할 수 있다. 문서는 API_SPEC·CHAT_STATE_SPEC·DATABASE_SCHEMA·FILE_PROCESSING_SPEC·TEST_PLAN·IMPLEMENTATION_STATUS·HANDOFF·README와 이 계획을 갱신한다. migration·의존성·lockfile·Web UI·운영 DB/서비스는 변경하지 않는다.
- 세부 계약은 API_SPEC.md N09 및 FILE_PROCESSING_SPEC.md N09에서 확정한다. 소유권 적용 뒤 keyset pagination, revision CAS/활성 job 제한, 권한 재검사·모델 변경 파라미터 제거, 첨부 준비 상태/명시 재처리·TTL 보호를 격리 PostgreSQL 및 실제 HTTP로 확인한다. 환경 차단 시 해당 인수를 미완료로 기록하며 임시 프로세스·터널·컨테이너를 정리한다.
- 첨부 참조 보호를 위한 추가 허용: `apps/api/src/chat-messages.repository.ts`와 `chat-jobs.repository.ts`에서 선택 파일 외 이전 메시지의 실제 이미지 컨텍스트도 시작 transaction에서 잠금·in_use 참조로 보호한다. 생성/Provider 계약·migration은 바꾸지 않는다.

- 후보 범위: chats 서비스·저장소·controller, access/model 조회, attachments와 lifecycle 서비스·저장소, 관련 test.
- 수행: 검색·고정·pagination·즐겨찾기·설정 조건부 저장, 첨부 처리 상태 조회/재시도와 실행 중 TTL 보호.
- 완료: 주체별 격리, 권한 회수 모델 선택 차단, 안정 cursor, 다른 탭의 stale 설정 충돌, 첨부 처리/삭제/만료 경합을 실제 DB에서 확인.
- 결과(2026-10-01): N09 서버 API 완료. TEST_PLAN.md 최신 절의 전체 API 206개·격리 PostgreSQL 6개·실제 HTTP/SSE 및 typecheck/build/lint가 통과했다. cursor 마이크로초 누락과 파라미터 제거 표시를 실DB 실패에서 고쳐 재검증했다. 새 UI/실 OCR/운영 인수는 N10~N14에 남긴다.

- 독립 점검 후속(2026-10-01): N09-R1 재처리 오류 분류, N09-R2 PATCH/충돌 snapshot의 activeJob 누락을 보완한다. 정확한 수정 범위·완료 조건은 HANDOFF.md의 N09 재점검 후속 계약, 증거는 TEST_PLAN.md 최신 독립 점검 절을 따른다. attachments.controller.ts는 retry의 disconnect signal 전달 제거만 추가 허용한다. N10은 보완 재검증 뒤 착수한다.
- 후속 판정(2026-10-01): 위 R1/R2 보완 완료. 전체 API 214개(실DB 6개 포함)·실제 HTTP 회귀 및 typecheck/build/lint 통과. TEST_PLAN.md 최신 보완 절을 근거로 N10 착수 가능하다.

### N10 — 공통 UI와 채팅

- 결과(2026-10-01): 공통·채팅 UI 구현과 production Web+loopback HTTP fixture의 실제 Edge 인수 완료. Web 8개 파일·31개, typecheck/build/lint, 22개 화면 캡처·반응형/포커스/대비 검증 통과. 상세 증거와 실제 서버/실기기 후속 범위는 TEST_PLAN.md N10을 따른다. N11 착수 가능하다.

- 착수 계약(2026-10-01): 선행 N09 보완 완료, 메인이 구현·검증한다. 수정 허용 파일은 apps/web/app/chat-workspace.tsx, styles.css, client-auth.ts, provider-parameter-fields.tsx, layout.tsx, apps/web/next.config.ts 및 기존 Web test다. 생성 허용 파일은 apps/web/app/chat-api.ts, job-subscription.ts, safe-markdown.tsx, chat-model-picker.tsx, chat-dialog.tsx, chat-icons.tsx, apps/web/proxy.ts, apps/web/test/job-subscription.test.ts, safe-markdown.test.tsx, chat-ui.test.tsx, apps/web/test/n10-browser.mjs다. 문서는 WEB_UI_SPEC.md, SECURITY_SPEC.md, TEST_PLAN.md, IMPLEMENTATION_STATUS.md, HANDOFF.md와 이 계획을 갱신한다. DB/API 계약·의존성·lockfile·운영 배포는 변경하지 않는다. 기존 사용자 변경과 인증/CSRF/소유권·분기·첨부·페이지 기능을 보존한다. 아래 완료 조건과 Web typecheck/test/build/lint·브라우저 검증을 충족해야 완료한다. 환경 차단은 구체적으로 기록한다.
- 검증 도구 보완 허용: eslint.config.mjs에 신규 n10-browser.mjs만 JavaScript lint로 검사하도록 등록한다. 이 파일은 외부의 기존 Playwright runtime 경로를 받아 실행하는 격리 시험 runner이며 저장소 패키지/lockfile을 바꾸지 않는다. 기존 TypeScript lint 규칙은 유지한다.

- 후보 범위: apps/web/app/chat-workspace.tsx, styles.css, client-auth.ts, provider-parameter-fields.tsx와 N03에서 정한 컴포넌트·hook·API 계층, Web test.
- 수행: 디자인 token·공통 요소, API 오류 처리, job 구독·재접속 상태를 분리하고 대화 목록·모델 검색/즐겨찾기·입력·답변·첨부·설정 패널을 연결한다.
- 완료: 기능별 UI 상태·keyboard/IME·모바일 입력·길고 미완성인 Markdown·XSS fixture·대화 전환 초안 보존을 확인한다. CSS 분리만으로 완료하지 않는다.
- 워커 후보: 메인이 props/event·시안·정확한 파일을 정한 단일 표시 컴포넌트, 확정 token 치환, 원인이 확정된 짧은 회귀 수정. job hook·상태 경합·렌더링 보안은 메인이 맡는다.

### N11 — 관리자·로그인·게스트 화면

- 결과(2026-10-01): 구현 및 production Web+loopback HTTP fixture의 실제 Edge 인수 완료. Web 31개, typecheck/build/lint, HTTP 160건·캡처 61개. 실제 API/DB/HTTPS·실기기는 N13이며 TEST_PLAN.md N11에 구분했다. N12 착수 가능.

- 착수 계약(2026-10-01): 메인 직접 구현. 수정 허용은 apps/web/app/page.tsx, admin-workspace.tsx, provider-manager.tsx, usage-dashboard.tsx, admin-log-viewer.tsx, styles.css 및 eslint.config.mjs의 N11 browser mjs override이다. 생성 허용은 apps/web/app/custom-provider-form.tsx, provider-diagnostics.tsx, title-settings.tsx, apps/web/test/n11-browser.mjs이다. 추가 수정 파일은 apps/web/app/access-manager.tsx(게스트 첨부 허용 및 중복 label ID), user-manager.tsx(native dialog), server-settings.tsx(미조회 상태)이다. summarization-manager.tsx는 재사용하며 수정하지 않는다.
- 문서 갱신: WEB_UI_SPEC.md, TEST_PLAN.md, IMPLEMENTATION_STATUS.md, HANDOFF.md. API/DB/패키지·lockfile/운영 환경 변경 금지. 실제 production Web+loopback fixture HTTP로 역할별 진입·관리자 설정/진단·오류·비밀값·모바일을 검증한다. 실제 API+DB/HTTPS 전체 인수는 N13이다.
- 사용량 표시: 기존 API 전체 합계는 보고된 토큰 합계라고 명시하고, 최근 요청의 nullable input/output을 사용해 미보고를 구분한다. 최근 요청의 대화/요약/제목 구분을 전체 기간 집계로 오인하게 표시하지 않는다.

- 후보 범위: apps/web/app/page.tsx, admin-workspace.tsx, *-manager.tsx, usage-dashboard.tsx, admin-log-viewer.tsx, server-settings.tsx, 관련 test.
- 수행: 공통 디자인 적용, 고정 관리자 메뉴, Provider 진단·제목/요약 설정·사용량 구분, 간결한 로그인·게스트 진입과 전송 안내.
- 완료: 일반/게스트의 관리자 접근 차단, 관리자 API와 표시 상태 일치, 비밀값 비노출, 좁은 화면 표·폼·오류 상태를 검증한다.
- 워커 후보: 승인된 문구·단순 화면 표현만 정확한 파일로 분리한다. 권한·설정 저장·진단 호출은 메인이 담당한다.

- 독립 점검 후속(2026-10-01): N10-R1의 title 무조건 PATCH와 N11-R1의 imageTokenEstimate UI 누락을 보완한다. 증거는 TEST_PLAN.md 최신 독립 점검, 파일 범위·인수 계약은 HANDOFF.md 상단 UI/API 연결 보완 계약을 따른다. N12는 보완 재검증 뒤 착수한다.

### N12 — 관리자 복구·운영 구성·README

- 결과(2026-10-01): 완료. TEST_PLAN.md N12의 격리 Docker 배포 11개 인수, API 208개/CLI 5개·typecheck/lint 통과. TOTP 복구, 실제 job SSE, SIGTERM 원자 저장·SIGKILL 복구, checksum 거부·같은 release update·stop/start 보존을 검증했다. 시험 자원/비밀값 정리, 운영 미변경. 다음 N13은 실제 HTTPS/Provider·전체 UI/API 인수다.

- 착수 계약(2026-10-01): 메인 직접 수행, N11-R1 완료 선행. 수정 허용: Dockerfile, .dockerignore, compose.yaml, deploy/gateway.conf, bin/modelnaru, bin/apichat-admin, tools/admin-cli/src/cli.ts, tools/admin-cli/src/helpers.ts, tools/admin-cli/test/helpers.test.ts, apps/api/src/chat-jobs.service.ts, apps/api/test/chat-jobs-http-postgres.test.ts. 생성 허용: scripts/test-n12-deployment.py. 문서: README.md, DEPLOYMENT_RUNBOOK.md, DEPLOYMENT_PROFILE.md, SERVER_CONFIG_SPEC.md, SECURITY_SPEC.md, TEST_PLAN.md, IMPLEMENTATION_STATUS.md, HANDOFF.md 및 이 계획. 기존 사용자 변경·API/DB 계약·의존성/lockfile 보존. 운영 서비스·DB·실 Provider 사용 금지. mihoservice_server의 고유 임시 폴더·Compose project·loopback port만 사용하고 시험 후 정리한다. 종료 hook을 DB close 이전 단계로 옮겨 접수 차단·최종 저장을 제한 시간 내 기다린다. 격리 이미지 설치/복구/업데이트 검증이 막히면 원인·미검증을 남기며 완료 처리하지 않는다.

- 후보 범위: tools/admin-cli, config, Dockerfile, compose.yaml, deploy/gateway.conf, bin/modelnaru, bin/apichat-admin, README.md, DEPLOYMENT_RUNBOOK.md와 관련 test.
- 수행: N02의 복구 정책 구현·session 폐기, runtime 버전 일치, 새 stream endpoint proxy/heartbeat·종료 처리, 출력/로그 자원 설정, 미사용 서비스 유지/제거 판단.
- 완료: 격리 환경에서 README 순서만으로 설치·설정·시작·로그·health·중지·업데이트·복구를 실행한다. 명령의 작업 위치·사전 조건·데이터 영향·지원 환경을 명시한다.
- 금지: 기존 서비스 healthy만으로 새 이미지 검증 완료 표시, migration 호환 확인 없는 rollback, 워커의 의존성·운영 설정 변경.

### N13 — 최종 인수

- 복구 모델 앱 경로 후속 계약: 사용자 "일단 테스트 계속해"에 따라 메인이 기존 n13-integration.mjs의 LOCAL 모드를 재사용해 PC→192.168.0.12:8080의 승인 사설 custom API 등록·실제 생성 1회 max64·HTTPS SSE·usage/quota·안전 진단을 검증한다. 수정 허용은 apps/web/test/n13-integration.mjs 및 TEST_PLAN.md, IMPLEMENTATION_STATUS.md, IMPLEMENTATION_PLAN.md, PROVIDER_CONTRACT_TESTS.md, HANDOFF.md, SPEC_AUDIT.md다. LOCAL 시험 결과는 tmp/n13/local-restored/에 저장해 기존 Gateway/부하 증거를 보존하고 본문은 byte 수만 기록한다. 이미 통과한 큰 본문 부하는 LOCAL 전용 시험에서 중복 실행하지 않는다. 새 전용 PostgreSQL/network/tunnel을 사용하며 상용 키 파일/Provider·운영·보안 계약·제품 코드·의존성은 변경하지 않는다. 실제 서버의 공인 HTTP 등록 지원이나 공인 HTTPS/실기기 완료로 이 결과를 확대하지 않는다. 실패는 안전한 진단과 DB 상태를 남기고 임시 자원을 정리한다.
- 복구 모델 앱 경로 결과: 완료. 실제 PC custom 등록·생성1회 max64·pending SSE 끊기 뒤 계속 생성·streaming GET+SSE 재접속 정확 복원·terminal·usage72/39·charged/각 원장1개·안전 진단 통과. 통합6개·HTTP63건·브라우저 오류0, 전용 자원 정리. PC 사설 연결의 결과이며 서버 공인 HTTP 등록 지원/공인 Web HTTPS/실기기 인수는 대기다. TEST_PLAN.md 최상단 참조.

- 로컬 모델 복구 재확인 계약: 사용자가 복구한 mihoservice.iptime.org:8080/v1/models의 사용을 허용했다. 메인이 PC/서버/일회용 격리 컨테이너의 models GET과 서버 컨테이너에서 gemma4-12b 짧은 생성 1회(출력 64토큰)를 검증한다. keyless endpoint이며 상용 Gateway 키/호출을 사용하지 않는다. 운영 설정·라우팅·방화벽·SSRF 계약은 변경하지 않는다. HTTP 공인 도메인의 직접 전송 결과를 앱의 승인 사설 IP 경로 통과로 대체하지 않는다. 문서 수정 허용: TEST_PLAN.md, IMPLEMENTATION_STATUS.md, IMPLEMENTATION_PLAN.md, HANDOFF.md, PROVIDER_CONTRACT_TESTS.md, SPEC_AUDIT.md. 임시 컨테이너는 운영 image를 runtime으로만 재사용하며 운영 env/mount/network를 복사하지 않고 제한 자원을 사용한다. 원본 모델 목록의 args/preset·prompt·생성 본문은 증거에서 제외한다. 동일 모델의 서버에서 접근 가능한 사설 주소/공인 HTTPS가 없으면 앱 연결 인수는 차단으로 남긴다.
- 로컬 모델 재확인 결과: 사용자 설명으로 192.168.0.12는 작업 PC 망 주소임을 정정했다. 사용자 요청 210.223.161.68:808은 서버/PC에서 timeout, :8080 및 기존 도메인은 HTTP 200이었다. 서버 격리 컨테이너의 gemma4-12b 64토큰 생성 1회는 22.230초·usage21/49·stop/DONE으로 완료했고 컨테이너를 정리했다. 공인 HTTP의 직접 연결 시험이므로 기존 앱 HTTPS/사설 IP 등록 정책을 통과한 결과가 아니다. 앱 지원 endpoint/정책 선택은 미결정이며 제품/보안 정책은 변경하지 않았다. TEST_PLAN.md 최상단 참조.
- 사용자 포트 확정: 808은 오타이며 210.223.161.68:8080이 정확하다. 이후 연결 시험 대상은 :8080으로 고정한다.

- Gateway 재시험 승인: 사용자가 256토큰·추가 1회·예상 $0.01 이내 재시험 제안에 대해 "시작해"로 승인했다. 로컬 process 환경에서 출력 예산만 256으로 덮어쓰고 사용자 .env는 보존한다. 새로운 격리 DB/network/tunnel에서 기존 Gateway 모드를 1회 실행하며 성공/실패 결과를 보존하고 자원을 정리한다.
- Gateway 재시험 결과: 승인된 256토큰 1회는 약 572초 후 CHAT_PROVIDER_RESPONSE_INVALID·본문 없음·usage unknown·quota charged로 실패했다. HTTPS SSE terminal과 암호화 등록은 확인했다. 원본 응답은 보존하지 않아 구체적 원인은 미확정이다. 결과 파일과 TEST_PLAN.md에 기록했고 모든 전용 자원을 정리했다. 이 승인 범위는 소진됐으며 추가 유료 호출은 새 승인이 필요하다.
- N13 응답 진단 보완 계약: 사용자 요청에 따라 메인이 공통 streamProviderRequest의 HTTP 상태·정규화 Content-Type·수신 시각/시간·chunk/frame/data event 수·실패 단계·고정 내부 원인 코드를 기록한다. 수정 허용: apps/api/src/chat-streaming.ts, apps/api/test/chat-streaming.test.ts, apps/web/test/n13-integration.mjs 및 ADMIN_LOGGING_SPEC.md, AI_INTEGRATION_SPEC.md, TEST_PLAN.md, IMPLEMENTATION_STATUS.md, PROVIDER_CONTRACT_TESTS.md, HANDOFF.md. 필요 시 로컬 fixture 시험 apps/api/test/provider-response-diagnostic.test.ts를 생성한다. 기존 공개 오류·terminal/usage/quota·SSRF·원본 trace opt-in 정책을 보존한다. DB/schema·의존성·키 파일·운영 환경 변경과 실제 Provider 호출은 금지한다. 진단은 trace가 꺼져 있어도 실패 지점에서 작동하며 키·URL·prompt·본문·임의 upstream 오류 문구/필드값을 제외한다. 로컬 실패/성공 fixture·기밀값 비노출·API 회귀/typecheck/lint를 검증하고 재시험 조건을 문서화하면 완료한다.
- 응답 진단 보완 결과: 완료. 새 fixture 21개·공통 parser 포함 57개, 전체 로컬 API 229개(실DB 6개 제외), API typecheck/build·변경 코드 lint·harness 구문·diff 검사 통과. 추가 실제 Provider 호출은 없다. TEST_PLAN.md 최상단에 실제 재시험 조건을 정리했으며 Gateway 정상 생성 인수와 기존 실패 원인 확정은 남아 있다.
- 진단 적용 실제 재시험: 사용자 "다음작업시작해"로 직전에 정리한 gemini-3.8-flash/256토큰/추가 1회/예상 $0.01 이내 조건의 실행을 승인했다. 새 전용 DB/network/tunnel에서 현재 진단 빌드와 기존 Gateway harness를 실행한다. 자동 유료 재시도 없이 HTTP/SSE·안전 진단·usage/quota를 보존하고 모든 시험 자원을 정리한다. 이전 256토큰 결과는 gateway-256-no-diagnostic-result.json으로 보존해 이번 결과와 구분한다. 운영/키 파일/의존성/DB schema는 변경하지 않는다.
- 진단 적용 실제 재시험 결과: 완료·정상 생성 인수 통과. HTTP 200/text/event-stream·약 249초·5개 data event, completed·usage 56/100·quota charged, 통합 7개·HTTP 60건·브라우저 오류 0. 생성 본문 없이 진단/byte 수를 보존하고 키 비포함을 확인했다. 모든 시험 자원을 정리했으며 이전 실패 원인은 소급 확정하지 않는다. 이번 승인 범위는 소진됐다. N13 환경 차단과 N14 대기는 유지한다. TEST_PLAN.md 최상단 참조.
- 재시험 결과 문서 범위: TEST_PLAN.md, IMPLEMENTATION_STATUS.md, IMPLEMENTATION_PLAN.md, PROVIDER_CONTRACT_TESTS.md, HANDOFF.md, AI_INTEGRATION_SPEC.md, SPEC_AUDIT.md의 인수 결과/참조만 갱신한다. 기존 정책·공개 인터페이스는 변경하지 않는다.

- Gateway 실행 범위: 기존 apps/web/test/n13-integration.mjs에 명시적 MODELNARU_N13_GATEWAY_TEST=1 모드를 추가한다. 로컬 .env.n13-test를 읽고 선택 모델 가격·streaming을 확인하며, 내장 등록/암호화·사용자 job·실제 HTTPS SSE·usage/quota를 검증한다. 유료 POST는 fetch 경계에서 1회로 제한한다. 기존 부하 시험은 Gateway 모드에서 중복 실행하지 않는다. 키는 자식 process 환경에서 제외하고 원격 DB에는 임시 master key로 암호화된 fixture만 저장한다. 시험 후 DB·private fixture를 삭제하며 .env 사용자 파일은 보존한다.

- LLM Gateway 시험 준비: 사용자 요청에 따라 root .env.n13-test를 생성한다. 실제 키는 사용자가 작성하며 파일은 기존 .env.* ignore를 따른다. 공식 https://api.llmgateway.io/v1의 내장 llm-gateway 등록/키 확인/모델 조회와 실제 job 생성을 후속 검증한다. 모델·가격을 확인한 뒤 생성 1회/출력 64토큰/예상 비용 0.01 USD 이내로 제한한다. 키를 로그/문서/원격 서버에 복사하지 않는다. 키가 없으면 네트워크 시험을 실행하지 않는다.

- 최신 재개 결과: 통합 8개(실제 LAN 모델·5분 느린 SSE/RSS 포함), 제목/요약 실제 HTTP 강제 종료, 실제 OCR 인수 완료. 독립 잔여 시험은 수행했고 서버→LAN 모델 연결 timeout 및 웹 앱 공인 HTTPS/실기기 환경이 남아 부분 완료·N14 대기다. TEST_PLAN.md 최상단의 실행/정리·제한이 아래 초기 결과보다 우선한다.

- 잔여 인수 재개(2026-10-01): apps/api/test/chat-jobs-http-postgres.test.ts에 현재 HTTP harness를 재사용한 summary/title 실제 프로세스 강제 종료 복구 인수를 추가한다. apps/web/test/n13-integration.mjs의 격리 프로세스에 느린 SSE 수신자/반복 부하·메모리 관측을 추가할 수 있다. 제품 수정이 필요하면 원인과 정확한 파일을 먼저 등록한다. 이전 3개 OCR 파일 전송은 자동 승인에서 재차 거절됐으며 명시적 사용자 동의 전 재시도/우회하지 않는다. 실제 Provider/공인 HTTPS/실기기는 환경 정보 요청 중이다.
- 재개 승인/범위: 사용자가 OCR 3개 파일 전송과 mihoservice.iptime.org:8080 및 192.168.0.12:8080 로컬 모델 시험을 명시적으로 허용했다. 기존 n13-integration.mjs에 환경 변수로 승인 endpoint/model을 지정해 실제 custom API 등록/권한/job 검증을 추가한다. OCR은 일회용 격리 runtime에서 통과·정리했다. 서버의 LAN 접속 timeout은 보안 규칙 변경으로 우회하지 않는다. 최신 결과는 TEST_PLAN.md 최상단 참조.

- 결과(2026-10-01): 부분 완료. 전체 287개 회귀 통과·OS 조건 1개 제외, typecheck/lint/build 및 실제 Web/API/테스트 HTTPS/격리 DB 인수 6개 통과. 3 MiB+제어문자 GET/SSE 정확 복원과 64 KiB serialized frame 경계를 확인했다. 임시 자원 정리, 운영 미변경. 실제 Provider/LAN 연결 정보, OCR 전송 승인, 공인 HTTPS/실기기와 잔여 부하·보조 호출 강제 종료 인수가 남아 N14는 대기한다. TEST_PLAN.md N13과 SPEC_AUDIT.md N13 참조.

- 범위 추가: apps/api/test/chat-jobs-postgres.test.ts의 terminal 알림 검사는 DB commit 관측과 이벤트 발행 사이의 비동기 경계를 기다린다. 기대 이벤트/본문/상태는 유지하며 제품 코드나 timeout 정책은 변경하지 않는다.
- OCR 인수 추가 생성 허용: apps/api/test/n13-ocr.mjs. 기존 이미지의 도구·의존성만 재사용하는 network=none, read-only 일회용 컨테이너에 현재 pdf-ocr.js/pdf-attachments.js와 시험 script만 읽기 전용으로 연결한다. 생성 fixture·tmpfs만 사용하고 운영 mount/env/계정은 전달하지 않는다. 현재 전체 API 이미지 인수로 확대 해석하지 않는다.

- 착수 계약(2026-10-01): 메인 직접 담당. 수정 허용: apps/web/test/n11-browser.mjs(비동기 checkbox 검증), eslint.config.mjs(신규 mjs 시험 범위). 생성 허용: apps/web/test/n13-integration.mjs. 문서: TEST_PLAN.md, IMPLEMENTATION_STATUS.md, HANDOFF.md, SPEC_AUDIT.md, PROVIDER_CONTRACT_TESTS.md 및 이 계획. 기존 N12 배포 증거를 재사용하고 별도 PostgreSQL·API·Web·테스트 인증서 HTTPS proxy·mock으로 실제 브라우저 통합을 검증한다. mock 없는 실제 Provider/로컬 모델은 사용자 제공 대상·시험키·호출 한도가 확보된 경우에만 실행한다. 운영 DB·자격증명·서비스 변경, 의존성/lockfile·schema 변경 금지. 발견된 제품 결함은 원인 조사 후 정확한 파일 범위를 추가한다. 실제 연동/공인 HTTPS/실기기·OCR 등 필수 미검증을 기록하며 완료를 추정하지 않는다.

- 읽기: TEST_PLAN.md, PROVIDER_CONTRACT_TESTS.md, SPEC_AUDIT.md와 각 단계 인계 결과.
- 수행: 실제 PostgreSQL·브라우저·HTTPS proxy·허용된 실제 Provider/로컬 모델, 신규 설치·재시작·자원 한도 시험. 필요한 자격증명·환경은 메인이 확보하며 워커에 비밀값을 전달하지 않는다.
- 완료: AUD-01~15마다 해결 근거 또는 명시적 후속 범위가 있고, 필수 항목의 미검증이 없다. 실연동 불가 항목은 지원 등급과 릴리스 범위를 줄이거나 해당 항목을 차단으로 남긴다. 조용히 통과로 변경하지 않는다.
- 결과: 변경 release·환경·명령·성공/실패·잔여 제한을 기록하고 메인이 배포 후보를 판정한다.

### N14 — 실제 서버 전환

- 대상: mihoservice_server의 ModelNaru 배포. 실제 경로·컨테이너·volume·인접 서비스는 작업 직전 다시 확인한다.
- 선행: N13 완료 및 구체적인 전환·데이터 초기화 대상/복구 범위 기록. 기존 데이터 초기화 허용은 ModelNaru 데이터에 한정하며 host 전체·다른 서비스·SSH/인증서 삭제로 확대하지 않는다.
- 수행: N12 runbook을 적용하고 release·migration·설정 검증·외부 HTTPS·로그인·생성·재접속·중지·로컬 연결을 확인한다.
- 완료: 실제 실행 image/commit/config 식별과 기능 결과가 문서에 일치한다. 실패하면 기록된 복구 계획을 적용하고 미완료 상태를 유지한다.

## 6. 감사 항목과 실행 단계 추적

| 감사 | 계약 확정 | 구현 | 최종 검증 |
| --- | --- | --- | --- |
| AUD-01 지속 생성 계약 | N01 | N04, N06 | N13 |
| AUD-02 동시성 | N01, N02 | N04, N06 | N13 |
| AUD-03 quota 순서 | N01 | N06, N08 | N13 |
| AUD-04 stream 오류 | N02 | N05 | N13 |
| AUD-05 커스텀 목적지 | N02 | N07, N12 | N13 |
| AUD-06 context budget | N01, N02 | N08 | N13 |
| AUD-07 렌더링 보안 | N02, N03 | N10 | N13 |
| AUD-08 보조 호출 | N01, N02 | N08, N11 | N13 |
| AUD-09 설정 충돌 | N01 | N06, N09, N10 | N13 |
| AUD-10 첨부 경합 | N01 | N09, N10 | N13 |
| AUD-11 목록 조회 | N01 | N09, N10 | N13 |
| AUD-12 관리자 복구 | N02 | N12 | N13 |
| AUD-13 배포/복구 | N02 | N12 | N13, N14 |
| AUD-14 자원 상한 | N02 | N04~N08, N12 | N13 |
| AUD-15 문서 불일치 | N00 | 모든 단계 | 각 단계와 N13 |

## 7. 하위 작업 인계 형식

별도 task 파일이 반드시 필요한 것은 아니다. 아래 형식을 실제 호출의 지원 필드에 맞춰 채운다. task/scope/requirements 필드가 제공되지 않는 도구에는 임의 필드를 추가하지 않고 지원되는 본문 필드에 계약을 담는다. 미정·자리표시자·디렉터리 wildcard가 남은 상태로 배정하지 않는다.

```text
작업 ID / 상위 단계:
역할 / 담당:
목표 (하나의 검증 가능한 결과):
현재 상태 / 기준 commit / 보존할 미커밋 변경:
선행 작업과 인계 결과:
기준 문서 경로 / 절 / 결정 ID / 확정일:
읽기 대상 파일:
수정 허용 파일 (정확한 경로):
생성 허용 파일 (없으면 없음):
변경 금지 파일·영역:
입력 / 기대 출력 / 예시:
유지할 동작·인터페이스:
오류·경계 조건:
의존성·환경·API·DB·보안 변경 금지:
검증 명령 / 작업 디렉터리 / 기대 결과:
완료 조건:
중단 조건 (범위 확대·계약 충돌·환경 부재 등):
반환할 내용 (변경 파일, diff 요약, 명령·결과, 미검증·잔여 문제):
```

워커는 TEST_PLAN.md·IMPLEMENTATION_STATUS.md·DECISIONS.md 같은 공용 원장을 자동 편집하지 않는다. 별도 허용하지 않은 경우 결과를 메인에게 반환하고 메인이 검증 후 기록한다. 기준 문서 변경 필요를 발견하면 완료로 선언하지 않는다.

## 8. 검증과 인수 조건

### 현재 존재하는 검사 명령

작업 디렉터리는 저장소 root다. 아래 명령은 package.json에 존재하는 기준선이며 이번 계획 작성에서 실행했다는 뜻이 아니다.

| 검사 | 명령 |
| --- | --- |
| 문서·공백 | git diff --check |
| API 단위 | pnpm --filter @modelnaru/api test |
| Web 단위 | pnpm --filter @modelnaru/web test |
| config 단위 | pnpm --filter @modelnaru/config test |
| DB 정적/단위 | pnpm --filter @modelnaru/database test |
| CLI 단위 | pnpm --filter @modelnaru/admin-cli test |
| 전체 타입 | pnpm typecheck |
| lint | pnpm lint |
| 전체 단위 | pnpm test |
| production build | pnpm build |

대상 파일만 실행하는 명령은 메인이 실제 test runner 동작을 확인한 후 인계한다. 기존 DB 단위 시험은 실제 PostgreSQL 통합 시험이 아니다. 새 DB/E2E/부하 시험 명령은 N04/N13에서 실제로 만들어 TEST_PLAN.md에 등록하고, 그 전에는 존재하는 명령처럼 기재하지 않는다.

문서·표시 문구만 바꾸면 관련 문서 링크·diff·표시 검사로 충분하다. 코드 변경은 영향받는 단위·타입·lint, runtime·의존성 변경은 build·배포 검증까지 메인이 수행한다. 최종 릴리스는 전체 검사와 실제 환경 시험을 요구한다.

### 단계 종료 인계

- 변경된 정확한 파일과 기준 문서 절, 적용 결정, 다음 작업이 읽을 산출물.
- 검사별 명령·디렉터리·환경·종료 코드·검증한 의미와 미검증 범위.
- 기존 실패/신규 실패 구분, 허용 범위 밖 수정 여부, 미커밋 변경 보존 확인.
- 메인의 검토 결과와 다음 단계의 착수 가능 여부. 워커의 완료 선언은 최종 근거가 아니다.

## 9. 오류·예외와 미결정 항목

- 계약 충돌: 해당 작업만 멈추고 메인이 기준 문서·ADR을 정렬한다. 독립 작업은 진행 가능하지만 순서를 바꾼 이유와 파일 소유권을 기록한다.
- worker 실패/시간 초과: 실제 파일과 프로세스 상태를 확인하고 중복 재실행하지 않는다. 계약 오류만 한 번 보정할 수 있으며 원인 분석·품질 문제는 메인이 처리한다.
- 환경 부재: 도구를 임의 설치하거나 시험을 skip해 통과시키지 않는다. 필요한 환경·재개 조건을 명시한다.
- 서버 실통신: 테스트 대상·예상 비용·데이터 범위를 메인이 제한한다. 이미 부여된 사용자 권한 안에서 진행하고 요구 범위를 넓히지 않는다.
- 후속 확정: N01 값은 해당 기준 문서와 ADR-032에서 확정했다. N02의 Provider·자원·운영 값, N03의 시안/컴포넌트 파일, N04의 실제 migration과 시험 harness, N12의 release/config 버전은 각각 선행 단계의 필수 산출물이다. 워커가 추측하지 않는다.
- N00~N02 문서 계약과 N03의 정적 시안·상태 보완은 TEST_PLAN.md와 해당 기준 문서의 N01~N03 절에 기록했다. N03 시각 검토와 최종 매트 디자인 확정을 완료했다(ADR-037). N04의 `0020_n04_foundation.sql`·config v2·시험 파일은 분리된 PostgreSQL 17에서 실제 runner·제약/경합·재실행까지 검증해 완료했다. 다음은 N05이며 운영 데이터 초기화는 수행하지 않았다.

### N10-R1/N11-R1 보완 범위 추가 (2026-10-01)

- HANDOFF.md UI/API 연결 보완 계약을 따른다. provider-manager.tsx, chat-workspace.tsx 및 기존 n10/n11-browser.mjs를 수정한다. 추가로 apps/web/app/styles.css의 관리자 모델 행에 한해 이미지 예산 form의 grid 배치·모바일 줄바꿈을 보완한다. API/DB/의존성/운영 환경은 변경하지 않는다.

- N10-R1/N11-R1 결과: Web 31개·typecheck/build/lint, N10 HTTP/SSE 전체 브라우저 회귀 및 N11 HTTP 167건·63개 캡처 통과. 일반 설정의 자동 제목 보존과 이미지 estimate 저장/로드/경계/실패 초안을 검증했다. N12 착수 가능. 실제 DB/Provider 인수는 N13이다.

- N12 범위 보완: apps/api/test/n08-postgres.test.ts의 직접 lifecycle 호출을 새 beforeApplicationShutdown으로 정렬한다.

### N13 잔여 시험 실행 계약 (2026-10-02)

메인이 기존 통합 harness를 확장해 승인된 keyless LAN 모델의 제목·요약 호출 및 첨부 HTTP 처리, 한국어 OCR을 확인한다. 수정 허용: apps/web/test/n13-integration.mjs, apps/api/test/n13-ocr.mjs와 시험/상태/인계/Provider 계약 문서. fixture 생성은 tmp/n13 안에서 수행한다. 실제 로컬 호출은 정상 생성 1회·제목 1회·요약 최대 4회로 제한하고 유료 호출은 하지 않는다. 운영·보안 정책·schema·의존성 변경 금지. 기존 격리 DB와 Linux OCR runtime을 사용하고 모든 소유 임시 자원을 정리한다. 완료는 실제 HTTP 및 원장·usage 확인과 OCR 결과/정리 확인이며, 실패·환경 부재를 완료로 대체하지 않는다.

- 2026-10-02 실행 결과: 첨부HTTP2개·실제 요약1개와 기존공통5개 PASS, 한국어/영문 OCR exit0. 제목 고정64는 length 실패·harness exit1이며 실패 격리를 실제 DB로 확인했다. 현재 잔여 LOCAL_REMAINING 모드는 기존 기본 생성을 반복하지 않고 요약 max512 및 제목 고정64를 실행하며 finally에 진단/실행 상태를 저장한다. TEST_PLAN.md 최신 절이 실행/실패/정리 및 다음 환경 계약의 근거다. N13 부분 완료·N14 대기.

### N13 서버 시험 환경 후속 (2026-10-02, 실행 중)

사용자 요청으로 mihoservice_server에 API/Web/PostgreSQL/파일 저장소를 분리하고 Web HTTPS와 모델 HTTPS를 별개로 검증한다. 메인이 scripts/prepare-n13-server.py를 생성하고 기존 config.example.yaml·deploy/gateway.conf·Linux 의존성 image를 재사용한다. tmp/n13/server-*의 allowlist 코드 archive/build 파일만 전송한다(.env·실제 config·secret·사용자 파일·.git·node_modules 제외). 현재 lockfile hash가 기존 Linux image와 같음을 확인했다. 시험 전용 image/tag/container/network·새 계정/키와 전용 저장소만 사용한다. 운영 재시작·DB/기존 인증서 수정 및 public HTTP 허용 정책 변경 금지. Web DNS/주소·모델 역할/비용은 사용자 입력 전까지 미확정이다. 모델 목록 조회는 키가 있는 PC에서 실행하고 키를 출력/문서/코드 archive에 포함하지 않는다. 완료/중단은 실제 health·경로·OCR·호출별 증거와 환경 미확보를 구분하며 N13 필수 항목 전체 통과 전 N14로 넘어가지 않는다.

- 서버 후속 구현 허용 추가: scripts/enable-n13-test-https.sh, apps/web/test/n13-server-acceptance.mjs. 전자는 사용자 sudo로 새 test-chat site/cert만 추가하며 운영 site 수정 금지, 후자는 공인HTTPS에서 브라우저 PDF·PNG 업로드 및 Gemini Pro main256/제목64를 각1회만 실행한다. main에 OCR PDF와 고정 이미지를 함께 넣어 별도 OCR 유료 호출을 하지 않는다. 가격 조회 후 입력 main2048/title512·출력320의 예상 합계가 $0.01 이내일 때만 진행하고 재시도/다른 모델 전환 금지. 제목/본문/키를 결과 파일에 저장하지 않고 고정 기대값의 참/거짓과 token/status만 저장한다. 서버 시험 관리자 secret의 PC 전송은 자동 검토가 별도 동의를 요구해 사용자 응답 전까지 차단되어 있다. 사용자 sudo 실행으로 test-chat 인증서 생성은 완료했으며 기본 TLS readiness200을 확인했다.
- 추가 변경 허용: eslint.config.mjs의 기존 브라우저 mjs 시험 파일 목록에 n13-server-acceptance.mjs 한 항목만 등록한다. 의존성/전역 규칙 변경은 하지 않는다.

- 허용 추가: scripts/n13-mobile-provider.cjs. 시험 frontend의 전용 private IP:9090에서 무료 SSE fixture를 제공한다. 첫 요청은 짧은 제목 시험용 즉시 완료, 후속 요청은 실기기 재접속 확인용 지연 SSE이며 입력을 기록하지 않는다. Gemini 이미지 1회는 length로 실패·known1221/252, 제목 호출0으로 확인했다. 이미지 추가 호출 없이 새 mock main에 자동 제목1회만 연결한다. 실제 제목 검사 후 관리자 제목 설정은 반드시 해제해 모바일 mock 시험이 유료 호출을 만들지 않도록 한다.

### N13 서버 인수 실행 결과·후속 계약 (2026-10-02)

메인이 전용 Linux 환경·공인 Web HTTPS·Gateway HTTPS, 실제 제목64/15초 및 무료 mock를 사용한 전체 스캔 PDF 흐름을 검증했다. 정확한 결과/fixture 보완은 TEST_PLAN.md 최상단, 자원은 HANDOFF와 DEPLOYMENT_RUNBOOK의 최신 절을 따른다. scripts/n13-mobile-provider.cjs의 UTF-8/공백 정규화와 정확한 ESLint fixture 설정만 보완했으며 제품/정책 변경 없음.

후속 담당 메인, 수정 허용은 사용자 실기기 결과에 따른 기존 Web UI와 관련 회귀/문서이며 원인 분석 후 정확한 파일을 이 절에 먼저 추가한다. 이미지 실패 재시험은 모델·출력 예산·예상 비용·호출 수를 구체화하고 새 사용자 승인을 받아야 한다(현재 승인2회 소진). 제목64/15초 계약·HTTPS 목적지·운영 분리·민감 본문 없는 진단을 보존한다. 실기기/실제 이미지 인수가 남으면 N13 완료/N14 착수 금지. 무료 fixture/전용 환경은 실기기 결과까지 유지하고 종료 후 정리 증거를 기록한다.

### N13 잔여 두 항목 마무리 계약 (2026-10-02)

사용자가 N14 요청을 중단하고 N13 이미지/모바일 두 항목만 마무리하도록 범위를 제한했다. 메인 직접 담당, 이미지는 현재 가격/vision 조회만 완료하고 새 추가1회 승인 전 미실행이다. 확정된 제안·금액의 추정 성격·성공/중단 조건 및 짧은 모바일 체크리스트는 TEST_PLAN.md 최상단을 참조한다. 문서 수정 허용 TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF/이 계획/SPEC_AUDIT/PROVIDER_CONTRACT_TESTS. 승인 후 fixture를 수정해야 하면 실제 코드 변경 전에 정확한 파일을 여기 추가한다. 운영·DB schema·키 파일·의존성/정책 변경 금지. 두 필수 인수 결과 또는 명시 출시 범위 조정 전 N14 실제 전환 착수 불가이며 이미 실행한 조회를 전환 완료로 해석하지 않는다.

### N13 모바일 수동 인수 결과 (2026-10-02)

사용자가 체크리스트/스크린리더 설명 후 네 항목 전부 문제없음과 캡처5개를 제공했다. TEST_PLAN.md의 사용자 보고/직접 시각 확인 구분으로 모바일 수동 인수 통과를 반영했다. 모바일 추가 질문은 필요하지 않다. 실제 이미지 성공 인수만 남아 N13 부분 완료·N14 대기를 유지한다. 이 응답은 이미지 추가1회 비용 승인으로 해석하지 않으며 생성/설정/운영 변경 없이 문서만 갱신했다.

### N13 이미지 추가1회 실행 승인 (2026-10-02)

사용자가 제안 gemini-pro-latest/출력1024/예상 $0.01536·새 예산 $0.02/추가1회를 승인했다. 메인은 기존 apps/web/test/n13-server-acceptance.mjs에 IMAGE_ONLY 모드만 추가해 전용 새 시험 사용자 quota1·자동 제목 null·고정 PNG만 사용한다. 별도 image-retest-result.json에 이전 실패와 분리 기록하고 입력/가격 사전 확인, 실제 HTTP/SSE·색/도형/위치·usage·안전 진단·파일 삭제·모델 비활성화를 검증한다. 추가 자동 재시도/Provider 전환/운영 변경/의존성 변경 금지. 문서는 TEST_PLAN/STATUS/HANDOFF/PROVIDER_CONTRACT_TESTS/SPEC_AUDIT/이 계획. 실패하면 승인 소진과 차단 근거를 기록하고 추가 호출 없이 중단한다.


- N13 인수 종료 정리 생성 허용: scripts/cleanup-n13-server.sh. 현재 단일 시험 root/state의 정확한 Docker/site/cert 이름만 검증·제거하며 운영 자원 금지. 사용자 sudo로 실행하고 안전 결과는 PC에 먼저 보존한다. 최종 인수 완료와 실제 시험 환경 정리 상태를 구분한다.


### N13 승인 이미지 실행 결과 (2026-10-02)

승인 추가1회·출력1024 실제 이미지 인수 통과, usage1159/631·chat1개/보조0개·색/도형/위치·SSE completed·파일0·모델 비활성화 확인. N13 필수 기능 인수 완료·시험 환경 사용자 sudo 정리 대기이며 N14 준비 착수 가능. 실제 운영 전환은 이번에 미실행. 정확한 증거·지원 제한·정리 명령은 TEST_PLAN/HANDOFF/README/DEPLOYMENT_RUNBOOK 최신 절을 따른다.

### N13 종료·N14 선행 충족 (2026-10-02)

사용자 sudo 정리와 메인 SSH 읽기 전용 재확인으로 시험 containers/networks/images0·root/site/cert/renewal/ACME 제거, 운영5개 healthy를 검증했다. N13 필수 인수·정리 완료로 N14 착수 가능. 이전 N13 대기/정리 대기 문구는 당시 기록이다. N14 실제 전환은 아직 실행하지 않았다. 첫 작업은 운영 대상과 구체적인 새 release·별도 데이터 초기화·기존 보존/복구 범위 재확인이다.

### N14 실행 승인·작업 계약 (2026-10-02)

사용자 N14 승인에 따라 메인이 운영 전환을 수행한다. 기존 /home/totquf4171/modelnaru·project modelnaru·DB/uploads/config/secrets·실행 image를 보존하고 새 /home/totquf4171/modelnaru-v2-20261002·project modelnaru-v2·빈 v2 DB/새키를 준비한다. 사전 port32433에서 validate/migration/HTTP를 검증하고 기존 loopback32432를 새 gateway로 전환한다. 운영 domain/cert/host Nginx는 기존 구성을 유지한다. 기존 관리자 ID/hash/TOTP만 서버 내부에서 보존해 새 config에 적용하며 사용자/대화/Provider DB를 이식하지 않는다. 코드 archive는 명시한 소스만 포함하고 비밀파일/.git/의존성/기존데이터를 제외한다. 생성 허용 scripts/deploy-n14.py 및 필요한 smoke 전용 scripts/n14-smoke.mjs, 문서 README/DEPLOYMENT_RUNBOOK/PROFILE/TEST_PLAN/STATUS/HANDOFF/이 계획. 임시 관리자·무료 mock으로 실행 경로 검증 후 제거하고 보존 관리자 config로 재검증한다. 새 유료 호출 승인 없음. 검증 실패 시 기존 컨테이너와 port로 복구하고 중단 원인을 기록한다. 새 설치 init CLI와 기존 config의 관리자 섹션 보존 절차를 사용한다.


### N14 실행 결과 (2026-10-02 완료)

새 code-only archive 공식 Linux build/별도 v2 DB/CLI init·validate·20개 migration/checksum·staging smoke 후 32432 운영 전환 완료. 서버 자체 WAN timeout으로 실제 rollback 후 CA/SNI 유지 host HTTPS 및 PC 외부 경로 검증으로 재전환 성공. 운영 관리자만 보존·일반 사용자/Provider/대화 빈 상태, 이전 설치/DB/image 보존. 임시 mock/계정/password/builder 제거. 정확한 release/image/한계·운영/복구 명령은 TEST_PLAN/README/DEPLOYMENT_RUNBOOK/HANDOFF 최신 N14 절 참조. 제품/의존성/schema 변경과 유료 호출 없음.

### R3-D/E 정확한 파일 계약 (2026-11-05)

메인 직접 수행. API_SPEC R3 템플릿 구현 계약을 기준으로 신규 packages/database/migrations/0021_chat_templates.sql, apps/api/src/chat-templates.ts, chat-templates.controller.ts, apps/api/test/chat-templates.test.ts, apps/web/app/chat-template-manager.tsx, chat-template-picker.tsx, chat-template-types.ts를 생성한다. 수정 허용 apps/api/src/app.module.ts, chats.controller.ts(parseUpdate export), chats.repository.ts(transaction 재사용·잠금), apps/web/app/admin-workspace.tsx, chat-workspace.tsx, styles.css. 검증 추가 필요 시 apps/api/test/chat-templates-postgres.test.ts 생성 허용. API_SPEC/DATABASE_SCHEMA/SECURITY_SPEC/ADMIN_LOGGING_SPEC/GUEST_ACCESS_SPEC/CHAT_STATE_SPEC/WEB_UI_SPEC/README/DEPLOYMENT_RUNBOOK 및 공통 진행 문서 갱신. 기존 사용자 데이터/관리자 키·인증·quota·의존성 보존. D 완료 뒤 E 구현, 단위·타입 검사와 가능한 격리 DB 검증 후 F 진행.

R3-E 추가 허용: apps/web/app/chat-api.ts (템플릿 충돌/설정 범위 오류의 사용자 안내).

### R3-F 실행 보강 (2026-11-05)

E API/Web typecheck와 입력·merge 단위시험 통과 후 F 착수. E 격리 PostgreSQL 인수는 G에서도 연속 검증한다. 서버 branch 활성화는 completed만 허용하는 계약을 유지한다. failed/cancelled 재생성은 UI에서 이력 미리보기로 선택하며 활성 문맥을 바꾸지 않는다. 재생성 중에는 해당 parent 질문의 표시 응답만 교체하고 같은 박스 key를 유지한다. 완료 후/새로고침에도 선택/실패 기록을 복원한다. 새 파일 apps/web/app/message-copy-button.tsx 생성 허용, 기존 response-navigation helper/test에 같은 질문 투영 검사를 추가. 브라우저 시험 apps/web/test/r3-browser.mjs 생성 허용.

R3-C 후속 허용: apps/api/src/chat-jobs.service.ts (직접 job API 호출도 미지원 필드의 무음 누락을 거부), apps/web/test/provider-parameter-fields.test.ts (thinking 종속 필드 직렬화 검사). NovelAI thinkingBudget은 wire에서 enable_thinking boolean이므로 값 범위를0/1로 정확하게 표시·검증한다. Anthropic thinkingDisplay는 positive budget이 있을 때만 전송·선택 가능하다.

R3-C 추가 허용: apps/api/src/chat-execution.service.ts (기존 SSE 경로도 명시 미지원 필드 거부), R3-F 선택 답변 ID는 기존 conversation URL과 함께 response query에 보존하며 서버가 반환한 같은 질문 후보에만 적용한다. 새 API나 branch 활성 규칙은 추가하지 않는다.
