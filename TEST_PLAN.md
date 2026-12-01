# ModelNaru 시험 계획·결과

## 대화 목록과 생성 설정 밀도 운영 검증 (2026-12-01)

Web `a556615`를 대상으로 격리 기동, 새 백업의 33개 테이블 복구·자격증명 복호화·첨부 6개 대조, 교체 시 32개 테이블 전체 행 대조를 통과했다. 운영 시험 이후 중요 8개 테이블, 보호 파일 6개, 첨부 6개, 마이그레이션 28개와 기존 API·DB 컨테이너를 다시 확인했다. 최초 기동 실패·복귀와 권한 수정 이력은 DEPLOYMENT_RUNBOOK의 대화 목록·생성 파라미터 배포 절에 있다.

운영 HTTPS의 임시 계정으로 로그인·로그아웃, 설정 저장 후 다시 열기, 생성·비교·재생성·메시지 수정/삭제·검색·내보내기를 확인했다. 4개 테마의 실제 UI 70상태에서 브라우저 오류·디자인 위반은 0건이었다. 서버 내부 모의 Provider 5회로 검증했고 시험 계정과 Provider 제거를 확인했다.

배포 자산과 로컬 모의 API로 목록 20상태 및 파라미터 15상태를 추가 확인했다. 1440px 화면에서 카드 폭 207px, 제목 폭 189px, 우측 하단 아이콘 14px, 클릭 영역 각각 44×44px다. 320·390·1440px의 4개 테마에서 접힌 기본 파라미터 높이는 54px였다. 안내 펼침·직접 설정·오류 시 초안 보존·저장 후 명시값 복원·생성 중 잠금 및 고정·삭제 취소·긴 제목 선택을 통과했다. 이 집중 검사에서 운영 API 호출과 디자인 위반은 각각 0건이다.

외부 HTTPS와 서버 내부 TLS로 로그인/관리자 로그인·live/ready 200, 비인증 보호 API 두 곳 401을 확인했다. 최종 4서비스 healthy, 전환 후 API·Web 치명/미처리 로그 0건이다. 모바일은 브라우저 뷰포트로 검사했다. 로컬 캡처·측정은 `tmp/ui-density-deploy-20261201`에 있다.

## 대화 목록과 생성 설정 밀도 검증 (2026-12-01, 로컬)

1. 목록을 먼저 빌드하고 4개 테마 × 320/390/768/1024/1440px로 검사했다. 1440px 화면의 207px 카드에서 제목 폭 101→189px, 카드 높이 62→67.5px, 아이콘 20→14px를 확인했다. 제목 오른쪽 끝과 두 버튼 중심의 클릭 대상, 44×44px 조작 영역, 긴 제목 말줄임, 키보드 포커스, 고정 토글, 삭제 취소, 대화 전환 시 초안 보존을 통과했다.
2. 목록 검사 후 생성 설정을 변경하고 다시 빌드했다. 4개 테마 × 320/390/1440px에서 기본 카드 높이 122→54px, 안내와 직접 설정의 한 줄 배치, 펼친 설명 전체 폭, 키보드 Enter, 입력 이름 연결을 확인했다. 명시된 0/none/문자열/목록의 저장 및 복원, 최소값 검사, 저장 실패 초안, 생성 잠금, 정책 안내와 관리자 템플릿 양식을 확인했다.

모의 API를 사용한 로컬 브라우저 회귀는 N10 56상태와 R3 92상태를 통과했다. Web 빌드·타입·형식·lint도 통과했다. 집중 검사와 회귀에서 디자인 감사 위반은 0건이다. 측정 결과와 캡처는 tmp/ui-card-density/sidebar 및 parameters에 있다. 모바일은 브라우저 화면 폭으로 검증했다.

## UI-DFD 배포 검증 완료 (2026-12-01)

대상은 UI-LC/UI-MC/UI-DF Web 릴리스 1bf0e8152f039396e015d674cce7991500a7c024, 서버 시작 baseline 0f42ea8이다. 운영을 유지하며 Linux Web build/타입 검사를 통과한 뒤, 유휴 확인·maintenance lock·앱 정지 중 새 백업 backup-20261201T081122Z-08a5beeb을 생성했다. checksum 검증 및 별도 DB의 33테이블 복구·암호화 credential 복호화·ready 첨부 6개 일치를 확인했다. 실제 DB를 복구본으로 덮어쓰지 않았다.

전환 전 원본 32테이블의 전체 행 해시/개수, 설정·키·runtime 보호파일 6개와 첨부 6개를 대조했다. Web만 no-deps로 교체하고 기존 API/Gateway를 재개했다. API image/container·DB container 및 28migration 동일, 사후 중요 8테이블(사용자/Provider/모델/대화/분기/메시지/첨부/템플릿)과 보호파일·첨부 보존을 최종 verify에서 다시 통과했다.

실제 HTTPS는 임시 시험 사용자 및 서버 내부 mock Provider만 사용했다. 로그인/로그아웃·설정 저장·생성/비교/재생성·메시지 수정/삭제·검색/내보내기·출처·추론 문자열/출력 토큰 전송·잘못된 입력 거절·기본값 보존을 통과했다. mock 호출 5회, 유료 0회다. 실제 UI 70상태에서 4테마의 320/1440px와 추가 1024px 동작, 목록 62px·메뉴 최대 240px·두 줄 작성창·선택창 최대 400px·대화 설정 접기/명시값/미설정 숨김·안내 포함을 확인했다. 실제 UI의 디자인 위반/JS 오류/외부 요청은 0이고 임시 fixture는 제거됐다.

배포 자산만 읽고 API는 모의 서버에 연결한 집중 검사는 147개 측정/145개 캡처다(16/18/9/8/64/11/11/8). 정식 R3 92상태, 비교 20상태, N10을 기존 로컬과 동일한 4테마로 확장한 98상태까지 총 355상태를 확인했다. 첫 집계가 로컬 R3/비교 결과 폴더를 읽은 오류는 배포 전용 경로로 수정했다. 기본 N10 두 테마 56상태는 최종 98상태와 중복 집계하지 않는다. 원본 캡처·감사·실행 로그 및 26개 최종 증거 JSON을 해시 확인 후 서버에 보관했다.

기존 대비 관찰은 숨기지 않고 분리했다. DF-X1은 라이트 비활성 배지 3.91:1의 4회 관찰이다. DF-X2는 소프트 320px 파일 추가 버튼의 호버 4.48:1의 1회 관찰이다. 후자는 별도 진단에서 배포 전 styles.css/themes.css와 현재 CSS 모두 일반 상태 정상/호버 동일 색·합성 배경·4.48:1, 진행 중 애니메이션 없음으로 재현했다. 첫 임시 style 주입은 CSP에 차단돼 페이지가 허용한 nonce로 진단 화면에만 적용했다. 운영 보안 정책/제품 CSS는 바꾸지 않았다. 감사 최소 대비 4.5:1이나 실패 결과는 완화하지 않았고 두 기존 결함만 별도 후속으로 남긴다. 나머지 대상·회귀 상태의 새로운 위반은 0이다.

공개/내부 HTTPS에서 / 및 /admin/login 200, live/ready 200, 비로그인 Provider·대화 API 401을 확인했다. 4서비스 healthy, API/Web 검증 구간 치명·미처리/framework 오류 0, 최종 Web image sha256:fee1b726a3a5173d2bf00c88573ea4516aa4daf1a671d3a2a5f606681e36ba32 일치. 원본 UI-DR 178개 아티팩트의 Git 저장 및 서버 해시도 일치한다. 원본 CRLF를 보존하므로 해당 자료의 diff 검사는 cr-at-eol 옵션으로 구분했으며 내용이나 manifest를 바꾸지 않았다.

증거: 로컬 tmp/ui-df-deploy-20261201 및 tmp/ui-df-deployment-browser, 서버 tmp/ui-df-deploy-20261201. 임시 자격증명·container·staging 정리 완료, 백업/rollback/private state 보존. 실제 사용자 내용/비밀값은 로컬로 가져오지 않았다. 실기기 및 실제 유료 Provider의 품질·장애는 검증하지 않았다. 운영 명령/패키지/API/DB 계약 변경 없음.

## UI-DF 순차 구현 검증 (2026-12-01, 완료)

IMPLEMENTATION_PLAN/WEB_UI_SPEC UI-DF의 단계별 게이트를 순서대로 수행했다. 각 단계의 수정·빌드·검증이 성공한 뒤에만 다음 제품 변경을 시작했다. 증거는 tmp/ui-dark-fixes-20261201/stage-N의 result.json, design-audit.json, PNG이며, 실제 운영/Provider/DB를 사용하지 않는 로컬 fixture다. 기존 미커밋 작업 및 UI-DR 원본 자료를 보존했다.

1. **BA-01 완료:** 웹 검색 안내에 flex-shrink:0 적용 후 Web build·타입·CSS 형식 통과. 4테마 × 1440/390px × 일반/생성 잠금의 16상태에서 행 84px 안에 내용 58px와 상하 여백 12px가 포함됨을 확인했다. 본문 스크롤·하단 고정·생성 잠금 유지, 모의 재생성 1회/취소 1회·설정 저장 0회. JS 오류·외부 요청·디자인 위반 0. 전체 구현 이후 같은 16상태도 다시 통과했고 최초 게이트 결과는 gate-result.json/gate-design-audit.json으로 보존했다.

2. **DV-01 완료:** 템플릿 성공/오류 및 커스텀 Provider 오류에 공통 banner를 연결하고 관리자 상태 글자색을 보완했다. 27개 측정(4테마/두 폭의 3종 알림 24 + 긴 문구 3)에서 여백 12px 15px·1px 테두리·의미 색·role/aria-live·실패 초안 보존·가로 넘침 없음을 확인했다. Web build·타입·형식 통과, JS 오류·외부 요청·대상 알림 디자인 위반 0. 전체 화면 감사에는 기존 라이트 템플릿 비활성 span.account-status 대비 3.91:1 문제가 4회 관찰됐다. 해당 배지·배경·규칙은 이번 변경 대상이 아니며 DF-X1로 기록했다. 검사를 완화하거나 숨기지 않았다.

3. **DV-02 완료:** 설명을 독립 행으로 분리하고 기존 row-actions로 저장→취소를 묶었다. 최초 모바일 검사에서 공통 규칙의 왼쪽 정렬을 확인해 이 폼에 오른쪽 정렬을 명시했다. 수정 후 4테마/두 폭의 8화면에서 같은 y 위치·44px 높이·비겹침·오른쪽 정렬 통과. 모의 저장 실패의 초안 유지, 취소 후 원본 복원, 성공 저장 시 다른 모델 값 보존까지 총 9개 기록을 확인했다. Web build·타입·형식 통과, JS 오류·외부 요청·디자인 위반 0.

4. **DV-03 완료:** 커스텀 Provider 제출 버튼에 align-self:end를 적용했다. 4테마 × 두 폭 × 등록/수정 × 목적지 2종 × 인증 2종의 64상태에서 높이 44px·입력과 비겹침·가로 넘침 없음·옵션 전환 시 이름 초안 유지·수정 취소 시 원본 연결 보존을 확인했다. Web build·타입·CSS 형식 통과, JS 오류·외부 요청·디자인 위반 0. Provider 저장·실제 호출 0.

5. **BA-02 완료:** 내보내기의 직계 margin을 정리했다. 기존 select 라벨 :has 규칙의 우선순위를 확인해 .chat-confirm-dialog .chat-export 범위로 적용했다. 기본 8화면(4테마/두 폭), 긴 안내 2화면, 실패/재시도 1건의 총 11개 기록에서 다크 높이 436.2→347px·44px 조작영역·가로 잘림 없음·긴 내용 스크롤·JSON 다운로드 옵션·자동 닫기·포커스 복귀를 확인했다. 실패 시험 중 기존 메뉴 blur가 비활성화된 다운로드 버튼에서 발생해 dialog.open=true/details.open=false로 오류를 숨기는 문제를 발견했다. 열린 dialog가 있는 동안만 blur 닫기를 보류하도록 수정하고 정식 R3에 실패 후 재시도 회귀를 추가했다. Web build·타입·형식 및 R3 92상태 통과. 원본 회귀 결과는 stage-5/r3-result.json 및 r3-design-audit.json에 보존했다.

6. **BA-03 완료:** 기본 false인 compact 표시를 ProviderParameterFields에 추가하고 대화 설정 한 곳에서만 사용했다. 4테마/두 폭 8화면 + 저장·복원/정책 제한/생성 잠금/템플릿 보존 4기록, 요약 관리 8상태를 확인했다. 기본 최대 토큰 카드 218→122px, native details의 키보드 펼침·접힘, 직접 설정 입력 표시·미설정 숨김을 검증했다. 0/none/전송 문자열/중지 문자열 목록 보존, 해제한 키만 제거, 최소값 검증, 저장 실패 초안 보존, 다른 대화 설정 보존, 생성 잠금 통과. 안내만 펼치면 변경으로 취급하지 않으며 실제 입력 변경의 기존 미저장 확인 정책은 유지한다. 템플릿·요약 관리의 전체 필드 표시와 요약 필수 최소값 128을 보존했다. Web build·타입·형식·lint, 단위 시험 11파일/51개, 최종 R3 92상태 및 비교 20상태 통과. JS 오류·외부 요청·해당 디자인 위반 0.

합계는 집중 측정 147개 기록/145개 성공 캡처다. 중간 실패 화면 및 최종 1단계 재실행은 중복 집계하지 않는다. 요청한 대상은 모두 통과했으며 DF-X1 기존 배지 대비 1종만 후속 관찰로 남는다. 최종 변경·보존 확인은 final-verification.json, 개선 화면은 승인된 시각화 폴더 dark-ui-fixes-20261201/implemented-changes.png다. 운영 배포·실데이터/실제 Provider 호출·실기기는 검증 범위 밖이다.

## UI-DV 다크 조사 후보의 실제 재현 검증 (2026-12-01, 완료)

계약은 IMPLEMENTATION_PLAN UI-DV, 결과 원장은 UI_UX_AUDIT UI-DV다. 기존 production build를 재사용하고 제품/정식 시험을 수정하지 않았다. UI-DR 원시 관찰에서 과도한 버튼 높이/알림 여백0 후보를 추리고 관련 실제 캡처·현행 CSS/TSX를 확인했다. 전체163상태 재실행이 아닌 dark1440×900/390×844 집중 검증이다.

tmp/ui-dark-validation-20261201의 chat-browser.mjs는 기존 R3 loopback fixture, admin-browser.mjs는 N11 fixture/기존 tsx 실행기를 사용한다. 두 하네스 최종 종료0,18개 측정 기록(chat8/admin10),성공 PNG20개(chat12/admin8). page screenshot에 연결된 기존 디자인 감사8상태 위반0은 이번5개 시각 결함/개선 후보를 검출하지 못하므로 무결함 근거로 사용하지 않는다. JS/외부 요청0,실제 Provider/운영API/실DB/배포0. 대화 생성/설정 적용0,Provider 저장 성공0. 템플릿 비활성화와500실패는 메모리 가짜 API/로컬 route에만 적용했다.

웹 검색 행44/내용58의 상하7px 넘침→임시 flex-shrink0에서84/58과내용 포함, 내보내기 외곽436.2→직계 margin0에서347을 두 폭에서 확인했다. 데스크톱 모델 버튼윗변58px 차이→설명 전체 열 임시 적용에서0, Provider 버튼68px→align-self:end에서44px; 모바일 기존44px를 확인했다. 템플릿 성공·오류와 커스텀 Provider 오류의padding/border/radius0 및role를 실측했다. 로그인 입력50px/가로 넘침0. 임시 스타일은 원인 확인 후 제거했고 제품 패치를 만들지 않았다.

중간 admin 실행1회는 select의 option 텍스트까지 포함한 label에 exact 이름을 가정한 조사 선택자 때문에 실패했다. 기존 테스트와 같은 비정확 label/^인증 combobox를 사용해 하네스만 수정하고 최종 성공했다. 남은 failure PNG/JSON은 완료 증거에서 제외한다. 로컬 이미지 콜라주 시도 시 PIL 부재를 확인해 설치하지 않고 HTML/Edge 렌더를 사용했다.

주석 보고서1200×1800의5개 카드·실제 캡처/글자·가로 넘침0·JS/외부 요청0을 렌더/육안 확인했다. 제품273파일 SHA256 및 UI-DR manifest178개 아티팩트의 원본 보존, JSON 파싱·보고 이미지/문서 참조를 검사한다. 결과는 tmp/ui-dark-validation-20261201/final-verification.json이다. 새로운 제품 변경이 없어 build/전체회귀를 반복하지 않았으며 다른 테마·실기기·모든 내용/상태 조합과 극단 비율은 미검증/보류다.

## UI-DR 다크 UI 기준 자료 수집·열람 검증 (2026-12-01, 완료)

기준은 IMPLEMENTATION_PLAN UI-DR, 조사 자료 원장은 UI_DARK_REFERENCE.md다. 기존 UI-LC/UI-MC 로컬 production build를 변경하지 않고 사용했다. 정식 n10/n11/r3/comparison 하네스를 ignored tmp/ui-dark-reference-20261201에 복사해 다크/주 비교 폭390·1440으로 수집 범위를 정하고, 첨부/공통 컨트롤/생성·충돌/진단/관리자 고급·진입의5개 하네스를 보충했다. 기존 작은 높이/320·360/720/1024 등 일부 경계는 원래 동작 확인 흐름에 남겨 정확한 viewport를 기록했다. 이번은 제품 수정 회귀가 아닌 스냅샷 수집이므로 복사본의 테마/폭 순회와 가짜 응답을 조정했으며 정식 테스트의 인수값을 변경하지 않았다.

최종9하네스는 모두 완료했고 JS/외부 요청0, 실제 운영API/Provider/실DB 접근0이다. 생성·설정·진단·삭제 등 기능 실행은 loopback 메모리 fixture에서만 일어났다. n11은 기존 apps/api의 tsx 실행기를 사용했으며 패키지를 설치하지 않았다.163개의 최종 성공 감사 이름과 state JSON/PNG를 교차 대조해 다크 외/실패/이전 실행 잔여 캡처를 자료에서 제외했다. 기존 디자인 감사 규칙 위반0이나 BA-01 같은 내용 넘침을 포함한 모든 UI 결함 부재를 뜻하지 않는다.

수집 결과:40TSX/1,382JSX 선언/144button 선언/ChatIcon17 path,163실제 캡처·14,804요소 관찰·14계열/1,130스타일·상태 패턴·47값 있는 root CSS변수. 소스의6클래스는 정적만 확인했으며 기준 문서에 숨김/미사용/미재현을 구분했다. 기본/hover/focus-visible/active12개 집중 샘플과 disabled/checked/selected/expanded/invalid/open·오류/로딩을 기록했다. 원본 값은 CSS px이며 동적 내용·viewport에 의존한다. input.value와 실제 비밀값을 수집하지 않는다.

중간 조사 실패는 R3의 라이트 선택 잔여/메뉴 마운트 초기 system 값, n11의 일반 Node로 TS import 실행, controls의 누락 trace fixture·잘못된 jobs 경로·로딩 후 빈 화면 가정, admin-extra의 잘못된 guest 활성 변수에서 발생했다. 실제 계약/기존 실행기/상태 대기를 사용하도록 임시 하네스만 고쳤다. 최종 자료는 각 성공 실행의 design-audit 이름으로 한정하며 이전 result/failure를 완료 근거로 사용하지 않는다. 제품에서 발견한 사항은 기존 BA-01~03과 별도로 혼동하지 않는다.

열람 자료 검증:6탭, 화면 검색, 요소 분류/상태/문자열 검색, 결과0/60→120 더 보기, 아이콘17·소스40,390px 개요 가로 넘침 없음, 외부 요청/JS오류0. 대표1320×1600 PNG의10개 실제 발췌와17원본 아이콘을 렌더링하고 육안으로 캡처/치수/상태를 대조했다. 로그인 입력50px와 일반 선택44px의 차이를 표기했다. JSON/CSV/gzip 파싱, 전체163이미지/문서 링크·원본 스타일 hash, 제품/정식 시험 사전/사후 SHA256과 git diff --check를 확인했다. 최종 자료는 docs/ui-dark-reference/2026-12-01에 있으며 임시 하네스 없이 열람할 수 있다.

미검증: 다른 테마·실운영/실API, OS 네이티브 파일/option 창, 실기기 IME·낭독기·모든 동적 데이터/오류 조합. 제품 변경이 없어 Web build/타입/lint를 반복하지 않았다. sourceHints는 정적 클래스/라벨 연관 후보이며 수정 전 소스를 확인해야 한다. UI 구현 및 배포는 별도 후속 요청이다.

## UI-BA 박스 실측·주석 이미지 검증 (2026-12-01, 완료)

기존 UI-LC/UI-MC 로컬 production build와 R3 loopback fixture를 재사용했다. 계약은 IMPLEMENTATION_PLAN UI-BA, 결과·제안 원장은 UI_UX_AUDIT UI-BA다. 새 기능/제품/정식 시험 변경이 없어 전체 build/회귀는 반복하지 않았다. dark1440×900 및390×844/deviceScaleFactor1에서26상태의 DOM 치수·padding/margin·자식 요소를 JSON에 기록하고28정상 PNG(상태26+전체 화면2)를 캡처했다. 대상은 일반 대화 카드/작성창/메뉴/선택창/설정/검색/확인/비교다. 각 창을 실제 UI로 열고 닫았으며 생성·설정 적용·다운로드를 실행하지 않았다.

보충 조사에서 내보내기 직계 h2/p/label margin만 임시 DOM으로0 처리해440×436.1875→440×347을 확인했다. 웹 검색 안내는 두 viewport 모두 행44/내용58/상하7px 넘침이며 flex-shrink1→0 임시 변경 시 행84/넘침0이다. 보충 캡처3개. 이는 제품 패치가 아닌 디자인/원인 확인용 실험이다. 루프백 fixture 결과 starts0/applyCalls0/JS오류0/외부요청0, 운영 서버 접근·실DB·Provider 호출 없음.

최종 주석 보고서 PNG2개는1040×1461,1320×1348이다. 실제 캡처를 HTML/CSS 보드에 배치해 렌더링했으며 이미지 모두 로드/가로 넘침0, 육안으로 문구·치수·시안 표기와 원본 대응을 확인했다. 새 제품 이미지나 AI 생성 화면이 아니다. 코드/테마/N10시험4파일의 SHA256이 조사 전과 동일하며 기존 미커밋 변경을 보존했다.

ignored 증거는 `tmp/ui-box-audit-20261201`의 raw/measurements·result, supplement/result, report-verification 및 product-before/after다. 중간 failure 파일은 잘못된 카드 선택자, 미저장 draft로 비교 비활성, 열린 모바일 모델창의 클릭 가림, 임시 addStyleTag의 CSP 거부 이력이다. 실제 선택자·정상 닫기/새로고침·직접 DOM 속성의 임시 변경으로 조사 스크립트만 보완했으며 제품/CSP 정책은 변경하지 않았다. 최종 결과만 인수 근거로 사용한다. 유한 예시 내용/다크2뷰포트에 대한 비율 조사이며4테마 전체·실기기/키보드·운영 UI/실API 검증을 완료했다고 주장하지 않는다. BA-01~03 실제 제품 수정은 별도 사용자 요청 대상이다.

## UI-MC 대화 더보기 메뉴 폭 축소 (2026-12-01, 로컬 검증 완료)

UI-LC 미커밋 결과를 보존한 채 styles.css의 메뉴 최대 폭280→240px와 동일 테마 줄 flex-wrap:wrap만 추가 변경했다. 계약은 DESIGN_SYSTEM/WEB_UI_SPEC/IMPLEMENTATION_PLAN UI-MC다. CSS Prettier·Web production build/타입 검사를 통과했다. 다른 제품 파일/테스트·의존성/운영 설정은 이번 작업에서 변경하지 않았다.

로컬 Web+가짜 API에서4테마×320/390/768/1440px×상단/계정 메뉴32상태를 측정했고 최종 디자인 위반/JS/외부 요청/오류 토스트0이다. 실제 상단 폭240px·계정 메뉴 기존 가용 폭100%, padding12px/gap8px·조작영역44px 이상·viewport 안쪽/가로 넘침 없음 통과. 테마 옵션 선택/저장·초안 보존·내보내기 확인창 열기/닫기·Escape/호출 버튼 포커스 복귀·바깥 클릭 닫기를 확인했다. PNG는 상태32개+메뉴 요소4개이며 최종 dark 메뉴와 paper768 계정 배치를 육안 대조했다. 실제 로그아웃/내보내기 파일 생성은 이번 CSS 범위 밖이므로 반복하지 않았다.

초기 검사는 모바일 목록에서 숨겨진 textbox 역할을 조회해 중단됐으며 대화 복귀 후 초안을 확인하도록 시험 흐름을 수정했다. 이어768px 계정 메뉴에서 기존 nowrap의 가로 넘침을 발견해 같은 메뉴에 wrap을 추가하고 기준을 유지한 채 통과했다. fixture의 비교 없음 endpoint 누락은 실제 계약의 comparison:null 응답으로 보완했다. 이는 제품 API 변경이 아니다. 기존 failure 파일은 중간 기록이며 최종 근거는 ignored tmp/ui-menu-compact-20261201/results의 result/design-audit.json 및 최종 PNG다.

실기기 Safari/모바일 키보드는 미검증이며 운영 접근/배포·실데이터/설정/키·유료 호출은 없다. UI-LC 축소 결과와 HA-01~03/HC-01 보류 유지. 기존 전체 회귀는 UI-LC 결과를 재사용하고 이번 메뉴 영향 범위만 검증했다.

## UI-LC 대화 목록 카드 축소 (2026-12-01, 로컬 검증 완료)

clean HEAD0f42ea8에서 시작했다. 계약은 IMPLEMENTATION_PLAN/WEB_UI_SPEC/DESIGN_SYSTEM UI-LC다. 제품 변경은 chat-workspace.tsx의 메타 위치/선택 aria-label 및 styles.css의 카드 grid·정렬뿐이다. 제목 한 줄 정보와44px 조작영역을 한 행으로 묶는 요구에 맞춰 기존 N10의 카드 인수 높이를104~112→60~68px, 긴 제목 상한112→68px로 갱신했다. 동작·다른 검사 기준을 완화하지 않았다.

- Web production build/타입 검사, 제품2파일·N10 하네스 Prettier 및 TSX/N10 ESLint --max-warnings=0 통과. 의존성 변경/추가 단위시험 없음.
- 기존 N10을 로컬 가짜 API와4테마로 실행해98측정 상태·96PNG, 디자인 위반/JS/외부 요청0. 생성3회/취소1회·SSE 재구독6회·대화 전환/검색/설정·기존 회귀 통과. 이미 같은 경로로 캡처하는 상태가 있어 파일 수와 측정 수가 다르다.
- 목록을 실제 연 상태에서4테마×320/390/768/1024/1440px 집중20상태·24PNG(카드 요소4장 포함)를 확인했다. 모든 카드 높이62px,3버튼 각각44×44px 이상·서로 비겹침·카드/viewport 밖으로 나가지 않음. 제목 한 줄 말줄임/전체 title·aria-label·메타 aria-describedby 일치·메타와 제목 비겹침 통과.
- 키보드2px focus-visible, 대화 전환/초안 복원, 고정→해제, 삭제 확인 취소 시 DELETE 없음, 모바일 선택 후 대화로 복귀와 초안 보존을 검증했다. 다크 데스크톱 카드와 소프트390px 목록을 육안 확인했다. 집중 검사는 모델 생성0회다.

증거는 ignored tmp/ui-list-compact-20261201의 regression/focused result·design-audit JSON과 PNG다. 기존 설치된 Playwright/Edge와 로컬 production Web만 사용하며 운영 서버 접근/배포·실DB·유료 Provider 호출 없음. 데이터/설정/첨부·테마 색상 및 보류 HA-01~03/HC-01은 변경하지 않았다. 실기기 Safari/모바일 키보드는 미검증이며 운영 반영은 별도 요청 대상이다.

## UI-TBFD 안내 여백·관리자 버튼 운영 배포 검증 (2026-12-01, 완료)

승인된 범위는 IMPLEMENTATION_PLAN UI-TBFD, 시각 계약은 WEB_UI_SPEC UI-TB/TBF다. 운영 baseline a7faed2 clean/Web cd16a29·API c978f24 healthy에서 Web 제품 f2ad25a668fc5875bf6a13db33a3566b28a5ad4a를 배포했다. 운영 제품 변경은 Web3파일뿐이며 API/DB/migration/의존성/설정·키를 변경하지 않았다. Git archive/bundle415항목에 실제 설정/키/데이터/임시 파일이 없는지 확인하고 전송 SHA256을 대조했다.

| 순차 gate | 실제 결과 |
| --- | --- |
| 배포 전 검사 | Web51시험·제품3파일/새 브라우저 helper 형식·Python compile/Node 구문 검사 통과. 이전 UI-TBF build/타입·TSX lint/49상태를 재사용했다. 새 .mjs helper의 ESLint는 기존 저장소 type-aware 설정에 JS parserServices가 없어 실행 불가였으며 설정을 완화하지 않았다. 형식/구문과 실제62상태 실행으로 별도 검증했다. |
| Linux build | 서비스 유지 상태 새 Web image 생성 성공, protected files 동일. 빌더 메모리3GB/CPU1.5 제한 유지. |
| 사전 백업·복구 | backup-20261201T032838Z-5affb4e1 생성/무결성·격리복구33테이블·credential 복호화·ready 첨부6 검증. 기존 백업 보존. |
| 전환·보존 | 유휴 확인/일시 정지 후 원본32테이블 전체행·보호파일6·첨부6·28migration·API/DB container 대조, Web만 교체.4서비스healthy·Nginx 설정 통과. |
| 실제 API/UI | private 임시 사용자/local mock Provider로 로그인·생성/재생성·비교·수정/삭제·검색/내보내기·추론/출력 토큰·기본값 보존 검증. mock5회/유료0, actual browser62캡처/62디자인 위반0·JS/외부 요청0. 임시 사용자·Provider·대화/usage·자격증명 파일 제거 확인. |
| 변경 UI | 배포 Web 자산+loopback fixture로4테마/320·390·768·1440px 버튼49상태·53PNG의 디자인 위반/기본 스킨 후보0. hover/focus/disabled·진단3단계/비용 확인·조회/페이지 이동 통과. 안내16상태/16PNG에서16px 정렬·잘림 없음·생성 잠금 확인. fixture의 운영 API 요청0. 대표 소프트 진단/390px 안내를 육안 확인. |
| 최종 검증 | 중요8테이블·보호파일6/첨부6·API image/container·DB container·28migration 유지. 공개HTTPS/로컬TLS에서 /·/admin/login·health live/ready200, 비인증 Provider/대화API401. 새 Web image 대조·4서비스healthy·API/Web 치명/미처리 패턴0. |

디자인 감사 합계127상태(실제62+fixture65), PNG131개(진단 요소 캡처4개 추가)다. 서버 private 증거 tmp/ui-buttons-deploy-20261201의 state/verification-summary·로그·백업/복구 정보, 로컬 ignored 동명 폴더의 buttons/notice·public-http·verification-summary와 tmp/ui-buttons-deployment-browser를 보존한다. staging/임시container/시험 자격증명은 정리했다. 원본 데이터/비밀값을 로컬로 복사하지 않았다. 소스 임시 경로가 제거됐으므로 one-off helper를 그대로 재실행하지 않는다.

검증 한계: Chromium viewport 모의이며 실기기 Safari/키보드·유료 Provider/기존 운영 계정 전체 조합은 시험하지 않았다. HA-01~03/HC-01 보류 유지. 이전 미배포/미수정 표시는 각 작업 당시 기록이며 UI-TB/TBF 모두 이번 배포에서 반영됐다. 제품 이후 문서는 별도 commit/bundle로 동기화하며 실행 image는 그대로다.

## UI-TBF 관리자 기본 버튼6개 검증 (2026-12-01, 완료)

선행 UI-TB 미커밋 안내 CSS·문서를 보존하고 Provider 진단/로그 페이지 button class3곳(렌더5개) 및 기존 CSS 연결만 수정했다. 기준은 IMPLEMENTATION_PLAN/WEB_UI_SPEC UI-TBF다. 운영 서버 접근·배포·실데이터/설정·의존성 변경 없음.

- 제품3파일 Prettier, TSX2파일 ESLint --max-warnings=0, Web production build/타입 검사 통과. 초기 sandbox 빌드는 standalone mkdir EPERM으로 중단됐으며 승인된 동일 명령 재실행으로 정상 완료했다. 검증을 위해 제품/의존성을 우회 변경하지 않았다.
- 이전 집중 fixture 하네스를 재사용하여 로컬 production Web + loopback mock API만 실행했다.4테마×320/390/768/1440px에서 진단3개, 로그 조회/이전/다음과1·2페이지를 검사하고 진단 전체 활성1상태를 더해49상태/53PNG를 저장했다. 디자인 감사 위반0, author CSS/기본 버튼 계산값 대조 후보0, CSSOM 접근 실패0, JS/외부 요청/운영 API 요청0.
- 모든 대상의1px solid 테두리·44×44px 이상 조작영역·가로 잘림 없음, hover 크기 유지, 활성 버튼 키보드 focus-visible/2px outline을 검증했다. 비활성 버튼은 opacity0.5/금지 커서이며 hover 배경이 변하지 않는다. 소프트 진단/다크390 로그/페이퍼320 페이지 이동 화면을 육안 확인했다.
- mock network 요청 중 진단3버튼 잠금→성공, models 오류 표시, 모델 선택 후 chat 비용 확인 취소 시 요청 없음→확인 후 실행을 검증했다. 진단 단계는 network/models/chat 각1회다. 로그 조회 요청과1→2→1 페이지 전환·경계 비활성화도 확인했다. 실제 Provider를 호출하지 않았다.

증거는 ignored tmp/ui-buttons-fix-20261201/results의 result/design-audit/button-audit.json 및 PNG다. 저장소 root에서 기존 MODELNARU_BROWSER_MODULE을 지정하고 MODELNARU_WEB_ORIGIN 없이 node tmp/ui-buttons-fix-20261201/browser.mjs로 재현한다. 하네스 첫 실행의 사용하지 않는 contextBudget TS import 해석 오류는 해당 불필요한 import를 제거해 해결했다. 제품 실패와 구분한다. 기존 전체 UI-TB671상태는 반복하지 않고 수정 영향 범위를 검증했다. 실기기 Safari·모바일 키보드/유료 Provider·운영 배포는 미검증이며 HA-01~03/HC-01 보류 유지. 새로운 단위시험/패키지 추가 없음.

## UI-TB 기본 버튼 검사·생성 중 안내 여백 (2026-12-01, 완료)

작업 계약은 IMPLEMENTATION_PLAN UI-TB, 시각 계약은 WEB_UI_SPEC UI-TB, 발견 항목 원장은 UI_UX_AUDIT UI-TB다. clean HEAD a7faed2에서 시작하여 운영 Web cd16a29/API c978f24 healthy를 읽기 확인했다. 아래 전체 검사는 운영 Web 정적 자산을 사용하고 API는 loopback fixture로만 연결했다. 실제 운영 API 요청/쓰기·유료 Provider 호출0이며 실제 계정/DB/설정·첨부에 접근하거나 변경하지 않았다.

| 기존 하네스 | 저장된 PNG 파일 | 디자인/버튼 측정 상태 | 버튼 관측 수(중복 포함) | 기본 버튼 발견 |
| --- | ---: | ---: | ---: | --- |
| R3 대화·설정·선택 UI | 176 | 176 | 3,057 | 없음 |
| 비교 작성 | 38 | 38 | 468 | 없음 |
| N11 로그인·관리자·게스트 | 360 | 359 | 5,780 | 실제6개(TB-01/02) |
| N10 사용자 대화 흐름 | 96 | 98 | 2,289 | 없음 |
| 합계 | 670 | 671 | 11,594 | 실제6개 |

상태는 측정 횟수이며 고유 화면 수가 아니다. 일부 같은 경로 재캡처와 별도 캡처가 있어 PNG 수와 다르다.4테마 전체 기존 하네스 통과, JS 오류/외부 요청0, 기존 디자인 감사 위반0, CSSOM 읽기 실패0. 임시 수집기로 적용되는 배경/테두리 author rule과 shadow root의 기본 button 계산값을 대조하고 후보를 육안 재현했다. 기존 감사가 기본 스킨 자체를 검사하지 않았으므로 위반0을 UI 무결함으로 해석하지 않는다. 정적26개 TSX/144개 button 위치도 대조했다.

집중 재현: Provider 연결 진단3개와 로그3개를4테마×320/1440px에서 검사했다. focused/result.json의16개 측정 묶음에서 공통 스킨 누락/2px outset를 확인했으며28개 PNG(페이지24+진단 요소4)를 저장했다. JS/외부 요청/진단 실행/실제 운영 API 요청0. 해당6개는 수정하지 않았다.

추가 요청한 안내 문구는 운영16상태(4테마×320/390/768/1440px, 높이900)에서 좌측 inset0px를 재현했다. styles.css의 form 직계 p[role=status] 규칙만 수정한 뒤 pnpm --filter @modelnaru/web build 및 CSS prettier 검사를 통과했다. 로컬 production build의 동일16상태에서 inset16px/본문 시작선 일치/가로 잘림 없음, 생성 중 fieldset·저장 비활성화를 확인했다. mock 생성1회/취소1회, JS/외부 요청0이며 실제 생성 상태 동작 코드는 변경하지 않았다. CSS만 바뀌므로 별도 단위시험 추가/전체 단위시험 반복은 하지 않았다.

증거는 ignored tmp/ui-buttons-audit-20261201의 각 하네스 result/design-audit/button-audit JSON, summary.json, focused 및 notice-before/notice-after/result.json·PNG다. notice-before의 passed는 결함 재현 성공을 의미한다. 모든 검사는 데스크톱 Chromium의 viewport 모의이고 실기기 Safari/모바일 키보드·실제 권한/데이터 전체 조합·유료 응답은 미검증이다. HA-01~03/HC-01 보류 유지. 이번 제품 수정은 안내 CSS 한 곳뿐이며 운영 배포는 하지 않았다.

## UI-TD 두 신규 테마 운영 배포 검증 (2026-12-01, 완료)

사용자 승인에 따라 baseline0ec71dd clean/Web92581ad·API c978f24에서 Web cd16a297ecfa60989f50cc2fb453d5aebb91da0d를 배포했다. 허용 범위/순차 gate는 IMPLEMENTATION_PLAN UI-TD, 화면 계약은 WEB_UI_SPEC UI-T3/T4R/HB/HR다. 실제 자격증명은 서버 private fixture와 브라우저 프로세스 메모리에서만 사용했다. 증거는 서버 tmp/ui-themes-deploy-20261201 및 로컬 ignored 동명 폴더, 실제 화면은 tmp/ui-themes-deployment-browser다.

| 검사 | 실제 결과 |
| --- | --- |
| 릴리스/빌드 | 7개 Web 제품 파일 범위·413 archive 항목·데이터/설정/키 제외·전송 archive/bundle SHA256 일치. 기존 Web51시험/타입·build 통과 상태와 동일 제품, 서버 Linux build 통과 |
| 사전 백업/복구 | backup-20261130T162026Z-c5cb8a41 생성·무결성 확인, 별도 network-none DB33테이블·credential 복호화·ready 첨부6 복구 통과. 기존 백업 삭제 없음 |
| 보존 | 유휴·앱 정지 후32테이블 전체행 해시 대조 통과. 사후 중요8테이블·보호파일6·첨부6·API/DB container·API image·28migration 동일 |
| 실제 API | 임시 계정과 로컬 mock Provider로 로그인/생성/비교/재생성/직접 추론/출력 한도 필드/검색/내보내기/수정/삭제·기본설정 보존 통과. mock5, 유료0. fixture/자격증명 정리 확인 |
| 실제 운영 UI | 기존 light/dark와 신규 paper/soft,320/1440·1024 화면62캡처/62감사 위반0. 실제 선택 목록5개·폐기테마 없음·초안/선택 저장·새로고침·모델/추론/비교·설정·로그아웃/재로그인 통과 |
| 배포 자산 회귀 | 운영 Web 자산+loopback fixture: R3 94캡처/94감사, 비교20/20, N11 192/191. 합계306캡처/305감사 위반0, 운영 API 요청0. 로그인/관리자/게스트/모바일·선택창·오류 상태 포함 |
| HTTP/health/로그 | 공개HTTPS와 내부TLS에서 /,/admin/login,/api/health/live,/api/health/ready 200, 비인증 관리자/provider·대화401.4서비스healthy, API/Web 미처리·치명/framework 예외0 |
| 정리 | build/restore/smoke container·임시 계정/Provider·시험 자격증명·전송 /tmp 소스 제거. 백업/rollback image·검증 기록 보존 |

최종 화면 합계368캡처/367디자인 감사 위반0. 실제 운영 테마 화면을 육안으로도 확인했다. 수집 단계에서 과거 light/dark 하네스의 예상92와 신규2테마 R3의90이 달라 중단했다. 원인은 dark만 캡처하던2상태 조건이었다. 해당 메시지 버튼 검사를 paper/soft 모두 캡처하도록 넓히고 이름 충돌을 제거해 R3만 재실행, 최종94상태로 집계했다. 검사 기준/기대 동작을 완화하지 않았다. 새 helper의 기본 ESLint 실행은 기존 mjs 적용 목록 밖이라 타입 설정 오류가 났으며, 기존 deployment-browser와 동일한 stdin 파일명 규칙으로 실제 내용을 검사해 통과했다. Python AST/Node 구문·형식 검사도 통과했다.

증거: final-summary.json, evidence-summary.json, transfer-hashes.json, package-check.json, 각 result/design-audit 및 public-http.json. 기존 사용자 실제 대화/키는 검사 출력이나 문서에 기록하지 않았다. 실기기 Safari/Android 키보드·스크린리더·실제 유료 Provider 연동은 미검증이며 기존 HA-01~03/HC-01 보류를 유지한다. 서버 설치/운영 명령과 API/DB는 변경하지 않았다.

## UI-T4R 포커스 폐기 검증 (2026-12-01, 로컬 완료)

사용자 폐기 요청에 따라 포커스 비노출과 남은 페이퍼·소프트/기존모드 보존을 검증했다. 계약은 WEB_UI_SPEC/DESIGN_SYSTEM UI-T4R다. 증거 위치는 ignored tmp/ui-t4-retire-20261201이며 최신 Web build·loopback fixture만 사용했다.

- pnpm --filter @modelnaru/web test: 기존11파일/51시험 통과. 폐기 midnight는 유효값에서 제외되며 OS light/dark에 맞는 시스템 fallback을 확인한다.
- Web build/타입과 theme.ts/theme.test.ts/design-system-audit.mjs lint, 수정4파일 형식 통과.
- switching/result.json·design-audit.json: 실제 선택 목록5개, 페이퍼/소프트2종 전환·저장·새로고침·JS 로딩 전 첫 페인트, 작성 초안·키보드, 데스크톱1440/모바일390·320 및 라이트/다크8캡처/8감사 위반0. errors/external0. 기존 midnight 원본을 유지하면서 시스템 모드로 표시되는 것을 브라우저에서도 확인했다.
- preservation.json: 이전5제품 파일 해시 동일 및 나머지2종 CSS 보존. 제거 대상은 테마 옵션/전용 CSS·감사 예외이며 상태/API/DB 변경 없음.

실기기 키보드/Safari·보조기술·운영 화면은 이번에 재검증하지 않았다. 두 테마의 기존 로그인/관리자/선택창 전반 검사 결과는 UI-T3이며 새 전체 검사를 했다고 주장하지 않는다. HA-01~03/HC-01 보류 유지. 운영 배포는 수행하지 않았다.

## UI-T4 포커스 검증 (2026-12-01, 로컬 완료)

목적: DESIGN_SYSTEM UI-T4의 새 단색 콘셉트와 WEB_UI_SPEC UI-T4의 midnight 저장 호환·다른 테마/초안 보존을 확인한다. 사용자가 UI-T3F를 폐기한 요청이며 비교 대상은 작업 전 로컬 미커밋 상태다. 서버/실DB/유료 Provider를 사용하지 않고 최신 production Web build와 loopback fixture로 실행했다. 증거는 ignored tmp/ui-t4-focus-20261201이다.

| 검사 | 실제 결과 |
| --- | --- |
| Web 단위·build | pnpm --filter @modelnaru/web test 51시험/11파일 통과, 최종 build/타입 통과 |
| 범위 정적 검사 | theme.ts·design-system-audit.mjs lint 및 themes.css/theme.ts/audit 형식 통과 |
| R3 대화/선택 패널 | 51캡처/51디자인 감사, errors/external/위반0 |
| 두 모델 비교 | 11캡처/11감사, errors/external/위반0 |
| N11 로그인/관리자/게스트 | 108캡처/107감사, errors/external/위반0 |
| 테마 선택/복원 | 11최종 캡처/11감사, 기존5모드·시스템/잘못된 값·JS 로딩 전 첫 페인트·초안·키보드 통과 |
| 포커스 형태/일반 모바일 | 작성창 최대880px·배경 image/filter/가상요소 없음·전송 버튼22px 곡률. 320/390px에서 작성창 양옆12px, 전송44px가 화면 안에 있으며 수평 넘침 없음 |
| 보존 | chat-workspace-menu.tsx/chat-workspace.tsx/layout.tsx/styles.css/theme-toggle.tsx 작업 전5해시 동일. 다른 테마 CSS 동일. 제거한 black-grain/black-relief SVG의 백업 해시 일치 |
| 한 가지 시안 | naru-focus.html 1080/390/320의3폭, 모델/추론/템플릿 조작·목록 복귀·초안 보존·수평 넘침 없음·JS errors0 |

제품 브라우저 합계181캡처/180디자인 감사 위반0이며 실제 화면을 추가 육안 확인했다. 기존 대비 기준 본문4.5:1/컨트롤3:1·44px·400px/모바일12px를 완화하지 않았다. 첫 switching 실행은 Escape로 메뉴를 닫고 사라진 option을 조회한 하네스 오류로 실패했고, 메뉴가 열린 상태에서 이름을 검증하도록 수정했다. 이후 최종 result.json과 design-audit.json이 성공이다. failure.png/failure.json은 중간 실패 이력이며 최종 개수에 포함하지 않는다.

최종 증거: r3/comparison/n11/switching의 result.json·design-audit.json, verification-summary.json, preview-result.json. 시안은 로컬 화면 예시이며 실제 API 전송을 하지 않는다. 실제 iOS Safari/Android 키보드·스크린리더·운영 화면은 미검증이다. 기존 HA-01~03 및 HC-01은 사용자 지정 보류이고 이번 수정으로 해결했다고 주장하지 않는다. 운영 배포 및 새 유료 Provider 재현은 범위 밖이다.

## UI-T3F 배경 투과 글래스 검증 (2026-12-01, 로컬 완료)

기준은 DESIGN_SYSTEM UI-T3F, 범위는 IMPLEMENTATION_PLAN UI-T3F다. 기존 UI-T3B 결과와 구분하여 ignored tmp/ui-t3-realglass-20261201에 원본 하네스/캡처/JSON을 저장했다. 실제 API/DB/자격증명과 외부 Provider를 사용하지 않았다.

- Web production build(타입 포함), CSS/감사 Prettier, 감사 ESLint, 자체 SVG XML 파싱 통과. 새 패키지/lockfile/런타임 변경 없음. CSS 중심 변경이므로 기존51개 Web 단위 시험은 이번에 다시 실행하지 않았다.
- R3 51캡처/51감사, 비교11/11, N11 로그인·게스트·관리자108/107, 테마 전환12/12: 총182 UI 캡처/181감사 위반0. 각 최종 result/design-audit JSON, pageerror/외부 요청0 확인. 400px/12px 패널·초안/모바일·선택 저장/새로고침/OS/첫 화면·다른 테마 복귀를 검사했다.
- 실제 작성창 뒤에5px 간격 밝고 어두운 패턴을 놓고 ::before 필터만 on/off했다. 중앙 빈 영역의 인접 픽셀 변화량은21.1712→0.01251, 두 화면 평균 차이는53.025/255였다. 즉 칠해진 gradient가 아니라 실제 뒤쪽 패턴이 확산된다. optical-filtered/unfiltered.png와 switching/result.json에 증거가 있다.
- 검증 중 :is의 가장 높은 명시도가 작성창 배경을 불투명하게 덮는 결함(픽셀 차이0)을 발견하고 작성창 기본 스타일을 분리해 해결했다. 감사에 본체 투명/필터 없음·가상요소 필터/클릭 통과·그라데이션 없음 검사를 추가했다. 첫 테스트의 임시 스타일 삽입은 CSP에 차단되어 기존 nonce를 사용하는 모의 검사로 수정했으며 제품 CSP는 변경하지 않았다. failure 파일은 중간 시도이며 최종 result가 성공 근거다.
- prefers-reduced-transparency를 CDP로 모의하고 forced-colors를 emulation하여 필터 none/불투명 표면 확인. CSS @supports 규칙을 일시 제외한 모의 상태에서5표면 모두 filter none/rgb(16,17,19), 검사 후 복원 확인. 실제 구형 브라우저 시험은 아니다.
- 배경1440×900/390×844/320×568 전체 픽셀을 분석했다. 초기 판재 선에서 경계2.87:1이 나와 선 밝기를 낮췄다. 최종 최저 본문10.50:1·보조6.47:1·골드6.57:1·컨트롤 경계3.10:1. 실제 사진/유동 콘텐츠를 배경으로 쓰는 테마가 아니며 명도 상한을 자체 SVG로 제한한다.
- baseline.json 대비 기존 제품7파일 hash 일치, themes.css의 paper/soft/공통·기존 light/dark CSS 동일. 검사 종료 후 서버/브라우저 프로세스 정리. verification-summary.json에 집계한다.
- glass-materials.html 시안은 스모크/검은 판재, 프로스트/직조, 클리어/리브드 메탈3종×1080/390/320px 총9뷰 overflow0/pageerror0, 실제 carousel 전환/초안 포커스 통과. 화면을 직접 확인했다. 제품에는 첫 방향만 적용했으며 나머지2종은 시안이다. 세 가지 모두 실제 backdrop-filter를 사용한다. 시각화 플러그인 버전 경로가 작업 중 바뀌어 이전 검증의 standalone wrapper를 재사용했고 새 fragment를 삽입해 검사했다.

한계: Windows headless Edge/모의 API·viewport 검사이며 실제 iOS Safari/Android·모바일 GPU 비용/배터리·보조기술/Apple Liquid Glass의 물리적 굴절 동일성은 검증하지 않았다. 운영 배포·실DB 변경 없음. 기존 HA-01~03 극단 비율/HC-01 경합 보류는 유지한다.

## UI-T3B 검은 면적·선택적 글래스 검증 (2026-12-01, 로컬 완료)

대상은 DESIGN_SYSTEM UI-T3B의 midnight CSS·자체 제작 질감 SVG·효과 감사 선택자다. Web production build(TypeScript/standalone 포함), themes.css/design-system-audit.mjs Prettier, 감사 파일 ESLint, SVG XML 파싱 통과. 새 asset은 기존 Dockerfile의 public 전체 복사 대상이며 실제 로컬 HTTP200/image/svg+xml과 렌더링을 확인했다. 새 의존성·동작 로직은 없어 기존 단위시험을 반복하지 않고 렌더링/상태 회귀를 수행했다.

R3 51캡처/51감사·207HTTP, N11 108캡처/107감사·358HTTP, 비교11캡처/11감사·57HTTP, 전환11캡처/11감사 합계181캡처/180감사 위반0. 모든 하네스 pageerror/외부요청0이다. 모델·추론·템플릿/비교/로그인·게스트·관리자/설정·오류 및 실제 테마 선택·초안/저장·첫 화면·OS/키보드·320×568/390×844/1440×900을 확인했다. 상단/사이드바는 gradient/blur 없음, 작성창은 반사만 있고 filter 없음, 말풍선/활성 카드/새 대화·첨부 버튼은 반사/12px blur임을7선택자에서 명시 검증했다. 더 좁은 gradient/blur 감사 예외가 다른 화면도 검사한다.

별도 질감3장을 실제 렌더링해 모든 픽셀을 조사한 최대 밝기 RGB11/11/12에서 text17.56, text-soft13.81, muted10.82, accent10.99, control-line5.18로 기준을 통과했다. switching/result.json의 skyContrast 필드명은 기존 검사 재사용 명칭이며 현재 내용은 우주가 아닌 무광 질감이다. baseline.json의 기존 제품6파일 해시 동일, 다른 테마 CSS 보존을 확인했다. 증거는 ignored tmp/ui-t3-black-20261201/{r3,n11,comparison,switching}, verification-summary.json과 기존/새 CSS다.

배경 비교 시안 black-gold-backgrounds.html은 제품과 구분한 대화용 시안이다. 1080/390px에서3후보 총6화면의 실제 순환 이전/다음·보이는 variant·가로 넘침 없음·입력/포커스 및 pageerror0을 검증하고 육안 확인했다. preview-result.json/preview-*.png가 증거다. 중간 검증은 캐러셀 끝에서 이전 버튼이 비활성화된다고 가정해 순환했으므로 종료하고, 실제 active variant를 최대3회 이내에 확인하는 검사로 수정했다. 시안은 금속/석재 배경을 제품에 저장하거나 서버에 쓰지 않는다. 원본 재질 이미지는 복사하지 않았고 출처/디자인 판단은 DESIGN_SYSTEM에 구분했다.

한계: 로컬 headless Edge·모의 API 결과다. 실제 모바일 기기/키보드·보조기술, blur 미지원 브라우저, 실제 Docker 배포·운영/실 Provider 호출은 수행하지 않았다. 기존 극단 비율 HA-01~03·HC-01 경합은 범위 밖이다. 배경 최종 취향은 사용자 피드백 대상이며 검증 완료가 사용자의 배경 선택을 뜻하지 않는다.

## UI-T3A 앰버·골드 검증 (2026-11-30, 로컬 완료)

DESIGN_SYSTEM UI-T3A의 midnight 색상값만 변경했다. 최종 Web production build(TypeScript/standalone 포함), themes.css Prettier 통과. 동작 코드·의존성/시험 기준은 그대로이며 기존 단위시험을 재실행하지 않고 영향받는 브라우저 렌더링을 검증했다. 모든 생성/실행은 로컬 모의 API이며 pageerror/외부요청0이다.

R3 midnight51캡처/51감사·207HTTP(모델/추론/템플릿·모바일 패널), N11 midnight 및 고정 모드108캡처/107감사·358HTTP(로그인/게스트/관리자·Provider·모델·오류/설정), 전환11캡처/11감사(신규3종·기존3모드/초안/복원·OS·첫 화면/키보드·320×568/390×844/1440×900) 통과. 합계170캡처/169감사 위반0. 조건부 메뉴의 저장값 effect가 적용되기 전에 읽는 하네스 경합은 dark 복원 완료 대기를 추가해 동기화했으며 제품 동작·기대값은 변경하지 않았다.

별도 배경3장을 캔버스로 읽어 모든 픽셀의 최대 상대 휘도에서 대비를 계산했다. 최종1440에서 RGB100/85/53 기준 text6.61, text-soft5.53, muted4.66, accent4.80, control-line3.30이며390/320은 이보다 높다. 초기 muted4.20/control-line2.98 실패를 밝기 보완 후 재검증한 결과다. 실제 데스크톱 화면도 육안 확인했다. 증거는 ignored tmp/ui-t3-amber-20261130/{r3,n11,switching}, verification-summary.json, switching/result.json의 skyContrast이며 failure 파일은 중간 실행 이력이다.

baseline.json으로 기존 제품/감사7파일 해시 동일을 확인했고 themes-before.css와 현재 CSS의 색상 리터럴을 제거한 구조가 완전히 같다. 다른 테마/형태·배치·저장 상태 변경 없음. 이전 UI-T3G의 비교/글래스 좌표 검증은 구조가 동일한 범위에서 유지하되 이번에 비교 하네스를 별도 재실행했다고 주장하지 않는다. 한계는 headless Edge·모의 API·대표3크기이며 실제 모바일 기기/키보드·보조기술·모든 해상도/브라우저·운영 배포는 미검증이다. HA-01~03/HC-01은 범위 밖이다.

## UI-T3G 우주 배경 글래스 검증 (2026-11-30, 로컬 완료)

DESIGN_SYSTEM UI-T3G의 midnight CSS와 해당 명세에 따른 감사 허용 선택자/blur값만 변경했다. 최종 production build(TypeScript/standalone 포함), themes.css·design-system-audit.mjs Prettier와 감사 파일 ESLint 통과. 선택/저장 로직과 단위시험 대상은 변경하지 않아 UI-T3의 Web51시험 결과를 유지하고, 이번에는 영향받는 실제 렌더링을 검증했다.

| 검사                           | 최종 결과                                                                                                                                                                                                                                                      |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R3 midnight                    | 51캡처/51감사·207HTTP, 대화/모델·추론/템플릿·모바일 패널 좌표 통과                                                                                                                                                                                             |
| N11 midnight 및 기존 고정 모드 | 108캡처/107감사·358HTTP, 로그인·게스트·관리자/Provider·모델/설정·오류 상태 통과                                                                                                                                                                                |
| 비교 midnight                  | 11캡처/11감사·57HTTP, 비교 작성·설정·결과 통과                                                                                                                                                                                                                 |
| 테마 전환/보존                 | 11캡처/11감사, 신규3종·기존3모드의 메뉴 선택/초안/저장 복원·OS 변경·첫 화면·키보드·320×568/390×844/1440×900 통과                                                                                                                                               |
| 실제 우주 배경 대비            | 별/성운을 동일 CSS로 렌더링한 배경3장을 캔버스로 읽어 모든 픽셀의 최대 상대 휘도를 조사. 1440의 가장 밝은 RGB52/80/110에서 text7.49, text-soft6.75, muted5.13, accent4.89, control-line3.36. 390/320은 이보다 높은 대비로 통과                                 |
| 기존 변경 보존                 | styles.css/chat-workspace.tsx/chat-workspace-menu.tsx/theme.ts/theme-toggle.tsx/layout.tsx6파일 사전 해시 동일. 페이퍼/소프트 데스크톱·대표 모바일, 기존 다크 대표 PNG 바이트 동일. 기존 라이트는 전환/컨트롤/감사를 통과했으며 PNG 완전 동일 판정은 하지 않음 |

UI181캡처/180감사 위반0이며 별도 배경3장이다. 모든 하네스 pageerror/외부요청0. 실제 화면 육안 확인도 완료했다. 증거/재현 하네스는 ignored tmp/ui-t3-glass-20261130/{r3,n11,comparison,switching}, 종합 verification-summary.json, 보존 baseline.json이다. switching/result.json의 skyContrast에 실제 픽셀 대비가 있다. 중간 failure 파일은 최종 result/design-audit와 구분한다.

검사 중 chat-main의 기존 불투명 배경이 우주를 가리는 원인을 찾아 midnight에서만 투명하게 수정했다. 초기 별빛의 가장 밝은 픽셀이 muted2.35:1로 측정되어 별의 불투명도를 낮춘 뒤 위 수치로 재검증했다. 조건부 테마 메뉴의 effect 적용 전 값을 읽는 하네스 경합은 실제 선택 복원 완료 대기로 수정했으며 제품 로직이나 인수 기준은 완화하지 않았다.

한계: 로컬 Windows headless Edge·모의 API 검증이며 운영/실제 Provider·실계정/실데이터에는 접근하지 않았다. 실제 iOS/Android 키보드·보조기술 및 backdrop-filter 미지원 브라우저의 육안 fallback은 미검증이다. 배경 대비 수치는 위3크기의 실제 렌더링 전체 픽셀에 대한 결과이며 임의의 모든 해상도/브라우저를 측정했다는 뜻은 아니다. 기존 HA-01~03 극단 비율/HC-01 경합은 범위 밖이며 운영 배포도 하지 않았다.

## UI-T3 세 테마 검증 (2026-11-30, 로컬 완료)

대상은 DESIGN_SYSTEM/WEB_UI_SPEC UI-T3의 새3테마와 기존 시스템·라이트·다크 호환이다. UI-HB/HR 등 이전 미커밋 변경을 포함한 로컬 production build를 사용했다. Web Vitest11파일51시험(초기 테마/저장 예외 신규9시험 포함), Next build/TypeScript/standalone, 변경 제품·시험 파일 ESLint/Prettier 통과. 기존 매트 감사는 유지하고 문서에 정의된 새 테마별 모서리와 미드나이트의 제한된 gradient/blur 허용만 명시했다.

| 검사                 | 결과·증거                                                                                                                                                                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 새3테마 R3           | 129캡처/129감사·207HTTP, 대화/추론·직접 문자열/템플릿/모바일 선택창·관리 템플릿 회귀 통과. tmp/ui-t3-themes-20261130/r3                                                                                                                                |
| 새3테마 N11          | 276캡처/275감사·726HTTP, 로그인/관리자·게스트/Provider·모델/설정·입력 오류 상태 통과. tmp/ui-t3-themes-20261130/n11                                                                                                                                    |
| 새3테마 비교         | 29캡처/29감사·57HTTP, 비교 작성·모델별 설정·실행/결과 상태 통과. tmp/ui-t3-themes-20261130/comparison                                                                                                                                                  |
| 기존 라이트·다크 N10 | 56캡처/56감사·150HTTP, 레이아웃·모델/설정·생성/취소/오류 회귀 통과. tmp/ui-feedback/n10                                                                                                                                                                |
| 실제 테마 전환       | 11캡처/11감사, 1440×900 및320×568/390×844. 실제 메뉴에서6옵션 확인, 새3종 전환 중 초안 보존·새로고침 선택 복원·명시 테마의 OS 독립·system 추종·기존8px 컨트롤 복원·잘못된 저장값 fallback·Escape 포커스 복귀 통과. tmp/ui-t3-themes-20261130/switching |

총501캡처/500디자인 감사 위반0, 모든 하네스 pageerror/외부요청0이다. 신규3테마는 별도 브라우저 context에서 Next JavaScript 자산을 차단해 React hydration 없이 저장된 테마·color-scheme이 초기 스크립트로 적용되는 것도 확인했다. 이 의도적인 자산 차단은 기능 실패로 집계하지 않았다. 저장 접근 실패는 theme.test.ts에서 검사했다. 실제 fixture의 대표 대화 화면3종과 모바일 화면을 육안 확인했다. 결과 JSON과 PNG는 위 ignored 경로에 있으며 초기 failure 파일은 중간 실행 이력이므로 최종 result/design-audit와 구분한다.

검사 중 소프트 테마 보조 문구 대비4.44:1을 발견해 muted를 #626075로 진하게 조정했고, 미드나이트 작성창의 backdrop-filter가 자식 fixed 모델 선택창 기준점을 바꾸는 문제를 확인해 작성창은 반투명 배경만 남겼다. 이후 R3/N11을 strict 감사로 재실행해 통과했다. 테마 전환 probe의 조건부 메뉴 렌더링 대기도 실제 표시 완료를 기다리도록 수정했으며 제품 인수 기준을 완화하지 않았다. 기존 최대400px 선택창·모바일12px 여백·두 줄 입력창 및 기존 theme 저장 키를 유지한다.

한계: Windows headless Edge와 loopback 모의 API 결과다. 운영 API/DB·실제 Provider/실계정·실첨부에 접근하지 않았으며 운영 배포, 실제 iOS Safari/Android 키보드·보조기술, 지원하지 않는 브라우저의 blur fallback 육안 검증은 미실시다. 사용자 지정으로 HA-01~03 극단 비율 대응은 보류하며 HC-01 초기 목록 경합도 범위 밖이다. 신규 의존성·서버 설정·설치 명령 변경 없음. 검증 원장에 기록한 이 한계를 전체 UI 결함 해소로 확대하지 않는다.

## UI-HR 모바일 복귀 버튼 검증 (2026-11-30, 로컬 완료)

사용자가 HC-02만 선택해 chat-workspace.tsx의 `mobile-list-close`에 `quiet-button`을 추가했다. Web build(타입/standalone 포함), 해당 TSX ESLint/Prettier 통과. 직전 UI-HC 제품 해시와 대조해 이 문자열 추가를 제외한 TSX 바이트가 동일하고 styles.css/chat-workspace-menu.tsx 해시도 동일함을 확인했다.

기존 R3 fixture/디자인 감사를 재사용한 ignored `tmp/ui-hr-return-20261130/browser.mjs`에서 실제 테마 UI를 선택하고 light/dark×320×568/390×844/767×900 총6상태를 검사했다. border1px solid/radius8px/44px 이상/viewport·가로 넘침 없음·hover 배경/동일 문구색·focus-visible 통과. 클릭 또는 Enter로 복귀 후 선택 대화 제목과 작성 초안 유지, 두 테마에서768/1024/1440px의 CSS display none 확인. 디자인 위반/pageerror/외부 요청0, 다크390 캡처 육안 확인. 증거는 같은 폴더 results/{result,design-audit}.json 및6개 PNG다.

모든 API는 로컬 fixture이며 운영/API/DB/설정에 접근하지 않았다. 한 줄 스타일 연결이므로 별도 단위시험/전체 UI 회귀를 추가 반복하지 않았다. 사용자 요청에 따라 극단적인 화면 비율과 다른 감사 결함은 수정·재검사하지 않았으며 실제 모바일 기기/키보드·운영 배포 검증으로 확대하지 않는다. 운영 미반영이다.

## UI-HC 최신 로컬 UI 전체 검사 (2026-11-30, 검사 완료·미해결 5건)

사용자의 UI-HB 이후 전체 검사 요청을 IMPLEMENTATION_PLAN UI-HC 범위로 수행했다. HEAD0ec71dd 이후 미커밋10파일과 UI-HB 제품3파일을 보존했다. 직전 UI-HB에서 성공한 production build를 사용했으며 제품 해시가 동일해 다시 빌드하지 않았다. 운영 Web92581ad는 UI-HB 미반영 상태다. 이번 확정 결함/원인/개선 제안은 UI_UX_AUDIT UI-HC가 원장이다.

| 새 실행        | 캡처/감사 | 결과·범위                                                                                                                  | 최종 증거                                                       |
| -------------- | --------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| R3             | 92/92     | 사용자 메뉴/설정·미저장/템플릿·검색·내보내기·추론·선택창·메시지 조작 인수 통과. HTTP206/pageerror0/외부0                   | `tmp/r3-browser`, 새 감사 폴더의 r3 result/design-audit 복사본  |
| N11            | 192/191   | 사용자·관리자 로그인/TOTP 단계·게스트·관리자6탭·CRUD·실패/취소/오류 연결·키보드 인수 통과. HTTP542/pageerror0/외부0        | `tmp/ui-feedback/n11`, 새 감사 폴더의 n11 JSON 복사본           |
| N10            | 56/56     | 대화 생성3/취소1/subscription6·첨부/복사/이전 메시지·반응형/테마/대비·reflow 인수 통과. HTTP150/pageerror0/외부0/CSP 위반0 | `tmp/ui-feedback/n10`, 새 감사 폴더의 n10 JSON 복사본           |
| comparison     | 20/20     | 비교 작성/상세 설정·생성/취소/오류·결과 선택/복구 인수 통과. HTTP57/pageerror0/외부0                                       | `tmp/comparison-browser`, 새 감사 폴더의 comparison JSON 복사본 |
| 첨부·낮은 높이 | 14/14     | 두 테마×7크기,6상태의 기존 하단 잘림 재현. pageerror/외부0                                                                 | `tmp/ui-hc-audit-20261130/attachments`                          |
| 원인 집중 재현 | 11/11     | HA-01~03 재현,1첨부/없음 대조·visualViewport 모의·비교 B 스크롤·목록 높이. pageerror/외부0                                 | 같은 감사 폴더 focused                                          |
| 버튼·목록 경합 | 12/12     | HC-01 초기 클릭3/3 취소·준비 후 클릭 성공, HC-02 복귀 버튼 스타일 확인. pageerror/외부0                                    | 같은 감사 폴더 controls                                         |

합계397캡처/396전체 페이지 감사, 지정 디자인 규칙 위반0. N11 locator 캡처1개는 페이지 감사에서 제외된다. 최초4개 전체 회귀360캡처가 통과했어도 추가37캡처의 결함을 무시하지 않는다. HA-01 P1·HA-02/03 P2는 기존 미해결, HC-01 P2는 UI-HB 관찰의 재현 확정, HC-02 P3는 새 시각 불일치다. UI-HB의 직전30캡처/42측정은 동일 제품이므로 재사용하고 신규 수량에 더하지 않았다.

방법·경계:

- root에서 기존 `MODELNARU_BROWSER_MODULE`을 지정하고 `MODELNARU_WEB_ORIGIN`을 제거한 뒤 R3/N10/comparison은 `node apps/web/test/<이름>.mjs`, N11은 `pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs` 실행. 각각 독립 loopback port/모의 API이며 운영 API·실키/실DB·유료 호출 없음. 서로 다른 결과 폴더를 사용하는 독립 검사만 병행했다.
- 이전 UI-HA focused/attachment probes를 새 ignored 감사 폴더로 복사하고 출력 경로/로컬 build 사용만 변경했다. 집중 재현 비교latest404 4건은 fixture 미구현으로 기존 한계와 동일하다. 토스트를 닫고 좌표를 재며 운영 Provider 오류로 집계하지 않았다. 키보드 검사는 layout390×844/visual300·360 getter/event 모의이며 실제 휴대전화 검증이 아니다.
- controls.mjs는 UI-HB의 R3 fixture를 재사용해 실제 테마 UI를 선택한 뒤 목록/메뉴/내보내기/미저장 확인의 버튼 computed style을 확인했다. 복귀 버튼만2px outset/radius0의 기본 스타일로 판정했다. 테두리 없는 pin/모델 선택은 의도된 예외로 구분했다. 현재 공통 감사는 radius>8만 실패하므로0px 네이티브 버튼을 놓칠 수 있다. 이 기준을 제품 완료의 전부로 보지 않는다.
- 첫 목록 표시 직후 더 보기 클릭·cursor 응답800ms 지연을3회 실행했다. cursor 없는 초기250ms 갱신이 약200ms 뒤 발생해 cursor 요청이 모두 abort되고 추가 대화0건이었다. 실제 타이머/제품 코드 변조 없음. 초기 갱신 응답 후 클릭한 대조는 성공했다. API 실패 원인이 아닌 프런트의 요청 순서 경합이며 목록 준비 이후 기능 정상과 구분한다.
- R3 light46/dark46, N11 light92/dark99, N10 light22/dark34, 비교 light9/dark11, 첨부 light7/dark7, focused light11, controls light4/dark8로 실제 dataset 기준 수량을 대조했다. 관리자 Provider320·게스트390·모바일 목록·첨부 가로를 추가 시각 확인했다.397개 전부를 육안 검토했다고 주장하지 않는다.

기존 제품3파일 SHA256은 `tmp/ui-hc-audit-20261130/product-hashes.json`과 최종 값이 동일하다. 변경은 감사 문서5개와 ignored 계측뿐이며 기존 UI-HA/HB 구현/시험 수정은 보존했다. 이번에는 제품 수정이 없어 build/lint/단위시험을 중복 실행하지 않았다. 실기기 Safari/Android 키보드·주소창/IME/safe area·보조기술·실제 관리자 TOTP/외부 Provider·운영 배포 검증은 미실행이다. 자동 수정·배포 없이 미해결5건을 보고한다.

## UI-HB 보조 버튼 검증 (2026-11-30, 로컬 완료)

첨부 이미지의 대화 설정 취소·목록 추가 조회·메뉴 로그아웃 스타일만 변경했다. 제품 파일은 chat-workspace.tsx/chat-workspace-menu.tsx/styles.css3개이며 기존 UI-HA 미커밋6파일을 보존했다. 동작 계약은 WEB_UI_SPEC UI-HB.

- 제품3파일 Prettier 및 TSX2파일 ESLint 통과. Web production build의 컴파일/TypeScript/페이지 생성/standalone 패키징 통과. 첫 sandbox 실행은 최종 symlink에서 Windows EPERM으로 실패했으며 같은 소스를 권한 있는 실행으로 재검증해 성공했다. 패키지/빌드 설정/검증 기준 변경 없음.
- ignored `tmp/ui-hb-buttons-20261130/browser.mjs`는 기존 R3 로컬 API fixture/자산 프록시/디자인 감사를 재사용했다. 실제 테마 UI 선택 후 light/dark 각각320×568/390×844/1440×900, 총30캡처(테마별15)/42버튼 측정. 실제 dataset.theme도 각 측정에서 확인했다. 정상·hover·disabled·focus-visible,44px 이상/8px 모서리/1px 테두리/불투명 배경·화면 bounds 통과. 공통 디자인 위반0/pageerror0/외부 요청0/유료 호출0.
- 초기 목록 갱신 완료 후 ‘대화 더 보기’는 cursor 요청1회·loading disabled/opacity0.5·다음 대화 표시/마지막 페이지 버튼 제거를 확인했다. 계정 메뉴/상단 더보기 로그아웃 두 위치를 검사하고 로그아웃 POST1회 후 로그인 화면 이동을 확인했다.
- 설정 취소는 미저장 상태에서 ‘계속 편집’ 선택 시 입력 유지, 재취소→‘버리고 이동’ 후 저장 PATCH0회·다시 열었을 때 기존 값 복원 확인. 취소→설정 저장 순서, Primary/danger 색 구분과 모바일2열 footer는 유지됐다. 다크390 설정·다크320 메뉴·라이트1440 목록 등을 육안 확인했다.
- 시험 보완: 처음에는 초기 목록 조회와 cursor 조회를 합산해 요청 수 검사가 실패했다. query를 함께 기록해 다음 페이지 요청을 분리했다. 이어 초기250ms 목록 갱신이 너무 이른 cursor 요청을 취소하는 경계를 관찰해 초기 갱신 완료를 시험 시작 조건으로 삼았다. 해당 요청 흐름은 이번 수정 대상이 아닌 기존 코드이며 **초기 로딩 직후 더 보기 경합은 해결됐다고 주장하지 않는다**. 별도 기능 개선 시 조사 대상이다.
- 캡처 확인 중 dataset만 바꾸면 메뉴의 ThemeToggle mount가 저장된 system 테마를 다시 적용함을 확인했다. 시험을 실제 테마 선택 UI로 수정하고30상태 전부 재검사했다. 최종 design-audit.json의 light15/dark15와 각 실제 theme assertion을 근거로 삼는다. 제품 테마 동작은 변경하지 않았다.

최종 증거: `tmp/ui-hb-buttons-20261130/results/{result,design-audit}.json` 및 이름에 테마/폭/상태를 포함한 PNG. 같은 폴더의 failure.json/png는 위 중간 실행 이력이며 최종 결과와 구분한다. 새 상호작용 로직을 만들지 않아 단위시험을 추가하거나 전체 API/DB 시험을 재실행하지 않았다. 운영 서버/실데이터·설정·파일은 접근·수정하지 않았고 로컬 fixture만 사용했다. UI-HA 높이3건·실기기 키보드/보조기술·운영 반영은 이번 완료에 포함되지 않는다.

## UI-HA 운영 화면·모바일 감사 (2026-11-30, 검사 완료·결함 3건 미해결)

IMPLEMENTATION_PLAN UI-HA에 따라 메인이 baseline0ec71dd clean/운영 Web92581ad·API c978f24/4서비스healthy를 확인하고 승인 시안과 운영 화면을 검사했다. 결함·원인·개선안·인수 기준의 원장은 [UI_UX_AUDIT.md](UI_UX_AUDIT.md) UI-HA다. 제품/API/DB/배포 설정은 변경하지 않았으며 검사 코드와 문서만 로컬 변경했다.

| 실행                      | 결과·구분                                                                                                                                                                                                       | 증거                                                                                                                         |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 실제 HTTPS 임시 사용자 UI | 기본 UI32+추가 모바일65=97캡처. 기존 두 줄 입력/56px 상단·계정/더보기·템플릿 등 확인. pageerror/외부 요청0. 낮은 높이 비교·목록 문제 재현                                                                       | `tmp/ui-ha-audit-20261130/real/{result,mobile-layout-audit,design-audit}.json`                                               |
| 배포 자산 N10             | 56캡처, 생성3/취소1/재연결 subscription5, 기존 상호작용/상태/레이아웃 인수 통과. 운영API요청0, pageerror/외부 요청/CSP 위반0                                                                                    | `tmp/ui-feedback/n10-deployed/{result,design-audit}.json`                                                                    |
| 긴 입력+첨부 경계         | 두 테마×7크기=14캡처. 844×390/768×360/320×280의6상태에서 하단 잘림. 다른4크기×2테마는 해당 경계 통과. pageerror/외부/운영API요청0                                                                               | `tmp/ui-ha-audit-20261130/attachments/attachment-layout-audit.json`                                                          |
| 원인 집중 재현            | 11캡처. 상태줄 없는 첨부1개/없음 대조, 바깥 스크롤, visualViewport 단독 축소, 비교 B 내부 스크롤, 목록 높이 확인. pageerror/외부 요청0                                                                          | `tmp/ui-ha-audit-20261130/focused/focused-results.json`                                                                      |
| 공개 진입 화면            | 실제 `/`·`/admin/login`·`/guest`×두 테마×320×568/390×844/844×390/390×360/320×280=30캡처. 가로 넘침0, 스크롤 후 입력/제출 버튼 전체 bounds·hit-test 통과, pageerror0                                             | `tmp/ui-ha-audit-20261130/public/{result,design-audit}.json`                                                                 |
| 동일 배포 버전 기존 회귀  | R3 92/비교20/N11 192캡처(감사191) 결과 대조. 관리자 CRUD·미저장 이동·오류/TOTP 단계·게스트·설정 접근성·선택창400px 등 기존 인수 유지                                                                            | `tmp/r3-browser-deployed`, `tmp/comparison-browser-deployed`, `tmp/ui-feedback/n11-deployed`. 신규 실행 수량에 포함하지 않음 |
| 실제 API·보존/정리        | 모의 Provider5/유료0. 로그인/생성/재생성/비교/편집·삭제/출처/검색·내보내기/추론 문자열·출력 필드·기본값 보존/잘못된 입력 통과. 중요8테이블/보호파일6/첨부6 검사 전후 동일. 임시 fixture/자격증명/container 제거 | 서버 private `tmp/ui-ha-audit-20261130/result.json`, `before.json`                                                           |

새208캡처의 디자인 토큰 자동 위반은0이다. 이 검사는 버튼 크기·색상 등 지정 규칙을 확인하며, 잘린 조상의 실제 표시 영역까지 보장하지 않는다. 별도 좌표·hit-test·스크롤 검사로 **HA-01 P1 전송 버튼 잘림 / HA-02 P2 낮은 비교 영역 / HA-03 P2 목록 축소**를 확정했다. ‘208상태 전부 정상’으로 보고하지 않는다. 이전 UI-HD335상태는 당시 조합의 통과 기록이며 긴 입력+첨부+가로 화면이나 layout viewport와 visual viewport가 서로 다른 조건을 모두 검증한 것은 아니다.

재현 품질·시험 자체 제한:

- N10에 기존 R3/N11 방식의 선택적 `MODELNARU_WEB_ORIGIN=https://chat.mihoservice.xyz` 지원만 추가했다. 배포 자산 GET/HEAD 허용, cookie/authorization 제거, API는 loopback fixture, 비loopback 브라우저 요청 차단, service worker 차단. 환경변수가 없으면 기존 로컬 Next 경로 유지. 직접 실행 후 JS 구문·ESLint/Prettier/diff 확인. 제품 코드는 바꾸지 않아 전체 제품 build/단위시험을 중복 실행하지 않았다.
- 임시 `real-audit.mjs`/`mobile-probes.mjs`/`attachment-probes.mjs`/`focused-probes.mjs`/`public-pages.mjs`/`server-audit.py`는 ignored `tmp/ui-ha-audit-20261130`에만 생성했다. 기존 실제API smoke와 디자인 감사 함수를 재사용했다. 실제 사용자의 대화 본문이나 비밀값을 보고서에 기록하지 않았다.
- 모델 팝업844×390의 top8px는 자동 후보였으나 C4의12px 계약은 좌우이므로 결함에서 제외했다. 비교 모델 B는 처음 가려졌지만 내부 scrollTop26/87 후 hit-test가 통과해 ‘접근 불가’로 판정하지 않았다.
- 집중 재현에서 N10 fixture가 지원하지 않는 `/api/conversations/a/comparisons/latest`에404 4회가 발생했다. fixture 한계로 기록하고 오류 토스트를 닫은 뒤 높이를 측정했다. 실제 운영API 오류로 집계하지 않았다. 별도의 실제 HTTPS97상태/API smoke는 정상 종료했다.
- 공개 화면의 networkidle 대기가30초 timeout되어 `.n11-entry` 표시·font 준비를 기준으로 변경했다. 최초 경계 후보3건은 스크롤 종료 전 측정이었으며 즉시 스크롤+2 animation frame 후 동일 bounds 기준으로30상태 재검사해0건을 확인했다. 기준값을 완화하지 않았다.
- visualViewport 재현은 layout390×844에서 height getter360/300과 resize 이벤트를 모의한 통제 시험이다. 실제 기기 키보드를 열었다고 주장하지 않는다. 실기기 Safari/Android 키보드·safe area·주소창·IME·보조기술/실제 관리자 TOTP·실키 Provider는 미검증이다.
- 최종 JS 구문/ESLint/Prettier·diff 검사는 통과했다. 변경 문서5개 전체의 Prettier 검사는 기존 HEAD 원문에서도 모두 실패하는 형식 차이가 있어, 이번 추가 절만 포맷하고 과거 기록 전체를 재작성하지 않았다. 이를 새 제품 실패나 문서 전체 형식 통과로 보고하지 않는다.

대표 실제 모바일390×844·데스크톱, 낮은 비교/사이드바, 첨부 가로·키보드 모의 및 관리자 로그인 화면을 육안 확인했다. 전208개를 모두 육안 검사했다고 주장하지 않는다. 기존 데이터/설정 보존과 임시 자원 정리를 마친 감사 완료이며, 개선3건은 별도 구현·검증이 필요하다. 새 제품 배포는 수행하지 않았다.

## UI-HD 운영 배포 검증 (2026-11-30 완료)

사용자 배포 승인 및 IMPLEMENTATION_PLAN UI-HD 계약에 따라 단계별 검증 후 진행했다. 서버 baseline6cbf2c7 clean/4서비스healthy/여유106GiB 확인, 로컬 UI-H16파일을 보존하고 제품92581ad76f0b205cc5ad331cc1868b6b25a408ea로 확정했다. API c978f24는 유지하며 Web만 교체했다. 제품·DB·의존성 추가 변경 없음.

- helper Python AST/JS 구문·Prettier·ESLint/diff 및 이전 로컬359상태 감사 증거 확인. 새 scripts JS의 직접 ESLint 실행은 기존 설정의 type 정보 오류가 나서 기존 배포 JS와 동일한 규칙을 `--stdin --stdin-filename scripts/ui-deployment-browser.mjs`로 적용했다. 감사 JSON 읽기는 Windows 기본 cp949 오류 후 UTF-8 명시로 확인했다. 전역 설정/의존성/검증 기준 변경 없이 해결했고 제품 결함은 없었다.
- tracked source408항목에 runtime 설정/키/데이터 없음 확인, tar/bundle SHA256 대조 통과. 제한 Linux buildx Web build(메모리3GiB/1.5CPU) 중 기존 서비스healthy·보호파일 유지. migration28개 의미 동일 확인 후 기존 byte를 source에 적용해 체크섬 호환 보존.
- 유휴/maintenance lock/앱정지 후 backup-20261129T152420Z-6ae9d69c 생성·checksum 검증. network none 격리 PostgreSQL 복구33테이블/credential 복호화/ready 첨부6 확인. 전환 전32테이블 전체행·보호파일6·첨부6 일치 후 ff-only 및 Web no-deps 교체. 원래 API/Gateway 재개·4서비스healthy. 실제 DB에 migration/복원/초기화 없음.
- 실제 HTTPS/API 임시 사용자·모의 Provider: 로그인/보안 cookie·401, 생성/재생성/비교/출처/검색/내보내기/사용자 메시지 수정·삭제, 직접 effort/출력 token 필드 wire·잘못된 입력400·저장 기본값 보존 통과. mock5/유료0. 브라우저 후 fixture 사용자/Provider/관련 시험 행·자격증명 제거, 감사 로그 보존.
- 실제 운영 UI32캡처/32디자인 상태: 두 테마·320/1440 및1024 설정/비교, 헤더 top0/56px·textarea56px·빈 status0px, 계정/더보기 테마 공유·메뉴 bounds·Escape 복귀·내보내기 dialog·로그아웃/재로그인 확인. 복사·편집 취소·모델 필터/초기화·추론 문자열·설정 저장/재읽기/원복·비교 작성/상세·템플릿400px/우측·재생성 확인 오른쪽 정렬도 통과. pageerror0/external0.
- 배포 Web 자산+loopback 모의API: R3 92/비교20/N11 192캡처, 디자인303상태 위반0(별도 locator 캡처1개 제외). 새 계정/게스트 접근과 관리자 TOTP 단계·역할 격리·CRUD, 실패/취소 부분답변·실제 출처·분기 탐색,320×420 메뉴/오류·세 선택창400px/모바일12px·템플릿 장문 접힘/버튼 유지 등 기존 인수 통과. fixture의 운영API요청0·pageerror0/external0. 데스크톱 실제 운영 화면도 육안 확인했다.
- 최종 공개HTTPS/내부TLS 각6조건: /·/admin/login·live/ready200, 보호API2개401. 중요8테이블(사용자/Provider/모델/대화/분기/메시지/첨부/템플릿), 보호파일/첨부 hash, API image/container·DB container·28migration 동일, 실행 Web image 일치/4서비스healthy. Web 재기동 이후 API116/Web4로그에 미처리·치명·framework 예외0.
- verified 상태 확인 후 이번 전송 경로의 realpath/비symlink를 확인해 /tmp/modelnaru-ui-deploy-h-20261130만 제거했다. 임시 browser-fixture·build/restore/smoke container 없음. 백업/rollback/검증 증거 보존. 제품 이후 기록만 서버에 직접 bundle/ff-only로 동기화한다.

실행 명령과 경로는 DEPLOYMENT_RUNBOOK UI-HD. 서버 private 증거 tmp/ui-h-deploy-20261130의 state.json/build-web.log/browser-result.json/real-ui-design-audit.json/{r3,comparison,n11}-{result,design-audit}.json/public-http.json/log-check.json. 로컬 ignored 증거는 tmp/ui-h-deployment-browser, tmp/r3-browser-deployed, tmp/comparison-browser-deployed, tmp/ui-feedback/n11-deployed, tmp/ui-h-release-20261130. 실제 자격증명은 결과 문서에 기록하지 않았다.

범위/한계: 실기기 Safari/Android 가상 키보드·보조기술/실제 관리자 인증 앱 TOTP/실키 Provider는 이번에 직접 시험하지 않았다. N11의 관리자/게스트는 배포 자산에 모의API를 연결한 회귀이며 실제 운영 사용자는 임시 계정으로 검증했다. 과거 LLMGateway 하위 오류 원인 해결을 의미하지 않는다. 추가 요구사항 미결정 없음. 다음은 사용자 운영 피드백이며 자동 재배포·DB 복원·유료 재현은 하지 않는다.

## UI-H 대화 중심 화면 검증 (2026-11-29, 로컬 완료)

대상은 baseline6cbf2c7 이후 로컬 Web 변경이다. 승인된 수정 시안에서 기존 두 줄 입력창을 유지한다. 계약은 WEB_UI_SPEC UI-H, 작업 순서·허용 파일은 IMPLEMENTATION_PLAN UI-H다. 메인이 다음 단계 전에 선행 검증을 완료했다. 모든 브라우저 검사는 기존 headless Edge/실제 Next production build와 loopback fixture API를 사용했으며 운영 서버/실DB/실Provider에는 접근하지 않았다.

| 단계 | 수행 및 결과 |
| --- | --- |
| 1. 상단 통합·메뉴 | 타입/build·R3 77캡처/디자인77상태 통과 후 단계2 착수. 계정/더보기·테마 공유·내보내기·Escape 복귀·외부 클릭 닫기 검증 |
| 2. 빈 상태줄 | 타입/build·N10 56캡처/디자인56상태 통과 후 단계3 착수. 대기0px, 실제 제목 생성/응답 생성24px 이상, 연결 단절 후 재구독·부분 답변 복원 확인 |
| 3. 실패 안내·전체 회귀 | Web10파일42시험, 타입/build, 변경 TSX/브라우저 JS ESLint·Prettier, diff 검사 통과. 최종 R3 92/N10 56/N11 192/비교20캡처 모두 통과 |

최종 디자인 감사359상태 위반0(총360캡처 중 N11의 locator 캡처1개 제외). pageerror/외부요청/운영API요청0. R3 생성2/템플릿 preview6·apply2, N10 생성3/취소1/구독6, 비교 시작2, N11 542 HTTP 요청을 확인했다. 마지막 시각 검토에서 더보기 아이콘의 점을 원형 path로 명확히 보완하고 build·범위 lint/형식·R3 전체를 재검증했다. 기존 관리자/게스트 회귀의 다른 제품 로직은 추가로 변경하지 않았다.

추가 인수 항목:

- light/dark 및320/390/767/768/1023/1024/1440px: 도구줄 top0/높이56px, 비어 있는 textarea56px,44px 클릭영역, 기존400px 선택창/모바일12px 여백과 비교 상세 배치 유지. 새 헤더에 중복 모델명이 없고 모델 선택은 작성창에서 그대로 동작한다.
- 계정 메뉴의 테마 변경→Escape 포커스 복귀→다른 메뉴 재진입 시 현재 테마 반영. 더보기의 내보내기 dialog→Escape→내보내기 버튼 복귀→Escape→더보기 summary 복귀. 외부 클릭 닫기 및 모바일 목록/돌아가기 확인.320×420에서도 상단/계정 메뉴 경계가 viewport 안이며 내부 스크롤을 지원한다.
- 사용자 로그아웃→사용자 로그인, 게스트 로그인/재진입·관리자 URL 역할 격리·게스트 이름 표시 통과. 기존 관리자 ID/비밀번호→TOTP, 미저장 입력/오류/CRUD 흐름도 N11로 회귀 확인했다.
- 실패 빈 답변/실패 부분 답변+실제 출처/취소 부분 답변을 두 테마·320×420/1440×900에서 검증. 내용/실제 출처/답변 분기 탐색을 보존하고 빈 출처 안내만 제거했다. 재생성 확인의 사용량 안내·취소 시 추가 시작0 유지. 완료 답변·분기 전환·복사·메시지 수정/삭제·내보내기·템플릿/추론 저장·취소 회귀 통과.
- 실제1440×900/목록 펼침/대기 상태 측정: 도구줄0~56, 대화 본문56~750(694px), 상태줄0px, 작성창750~884(134px), textarea56px. 기존 CSS 계약의64px 공간 헤더 제거+도구줄8px 축소+빈 상태줄24px 제거로 데스크톱96px를 확보한다. 이 증분은 이전 CSS와의 비교이며 같은 화면을 이전 빌드로 재측정한 결과는 아니다. 낮은 화면에서 증가율이 달라지므로 시안의30%를 일괄 실제 측정치로 사용하지 않는다.

초기 실패·보완: R3 테마 locator가 숨겨진 전역 테마와 중복되어 열린 메뉴로 범위를 한정했고 N10의 기존 직접 테마 접근도 계정 메뉴를 여는 실제 경로로 바꿨다. N11의 순수 Node 실행은 TypeScript 내부 .js import를 해석하지 못했으며 이미 설치된 tsx 로더를 쓰는 기존 실행 명령으로 해결했다. 새 의존성은 없다. ESLint가 지적한 불필요한 relatedTarget 타입 단언을 제거했다. 취소 답변의 ‘출처 정보 없음’ 검사는 UI-H의 확정 계약에 맞춰0개와 ‘중지됨’ 표시를 함께 확인하도록 변경했다. viewport 전환 직후 높이가 이전 프레임을 읽은 측정은 실제 workspace 하단이 viewport와 일치할 때까지 기다린 뒤 재측정했다. 제품 결함을 감추는 기대값 완화/skip은 없다.

재현 위치는 저장소 root: `pnpm --filter @modelnaru/web test`, `pnpm --filter @modelnaru/web typecheck`, `pnpm --filter @modelnaru/web build`; 변경 TSX와 기존 R3/N10/N11 JS에 ESLint `--max-warnings=0`, 변경 제품/시험에 Prettier `--check`, `git diff --check`. 기존 Playwright index.mjs 경로를 MODELNARU_BROWSER_MODULE로 지정하고 MODELNARU_WEB_ORIGIN은 설정하지 않는다. `node apps/web/test/r3-browser.mjs`, `node apps/web/test/n10-browser.mjs`, `node apps/web/test/comparison-browser.mjs`, `pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs`. Windows Next symlink/브라우저 실행은 기존 승인된 권한을 사용했다.

증거(ignored): tmp/ui-h-checks/stage1·stage2의 result/design-audit JSON, final-build.log; 최종 tmp/r3-browser·tmp/ui-feedback/n10·tmp/ui-feedback/n11·tmp/comparison-browser의 result/design-audit JSON 및 PNG. workspace-layout.json과 conversation-layout-light/dark.png는 최종 실제 제품 측정/화면이다. 데스크톱 다크·실패 모바일·낮은 모바일 계정 메뉴를 육안 확인했다. harness finally에서 브라우저/fixture/Next를 정리했다.

보존/한계: API·DB·migration·패키지/lockfile·인증·운영 설정·원래 composer 높이/초안/저장 계약 변경 없음. 서버 배포/백업/실DB/실 Provider·실제 TOTP·실기기 Safari/Android 키보드 및 스크린리더 인수는 이번 로컬 UI 검증에 포함되지 않는다. 기존 데이터·설정은 운영에 접근하지 않아 그대로이며 Provider 과거 오류의 하위 원인 해결을 의미하지 않는다. 운영 Web8cf035d/API c978f24 유지. 미결정 요구사항 없음, 다음은 사용자 확인 또는 별도 배포 요청이다.

## UI-C4D 운영 배포 검증 (2026-11-29 완료)

대상: Web8cf035dc4215044fb3c72c45704b598a8a2cbc2e/API 기존c978f24. 사용자 배포 승인 및 IMPLEMENTATION_PLAN UI-C4D 계약에 따라 메인이 각 gate 성공 후 진행했다. baseline82e9837 clean/4서비스healthy/여유105.5GiB/진행작업0/28migration. 초기 단순 읽기 전용 SQL은 잘못된 table 이름으로 실패했고 기존 backup.ACTIVE_SQL로 정확히 재확인했다. 제품/설정 변경이나 검증 기준 완화는 없었다.

- 배포 helper Python 구문·브라우저 JS 구문/ESLint/Prettier, diff 검사 통과. tracked405항목 소스에 runtime 설정·비밀·데이터 없음 확인 후 직접 전송, tar/bundle SHA256 일치. 제한 Linux Web build 성공 중 기존 운영 유지. 원래 migration28개와 의미 일치 후 빌드 source에 기존 byte를 적용해 체크섬 호환 보존.
- 유휴/maintenance lock/앱 정지 후 `backup-20261128T165101Z-90b87ff5` 생성. checksum 및 network none 별도 PostgreSQL 복원33테이블/키 복호화/ready 첨부6 검증 통과. 이전 백업은 삭제하지 않았다. 전환 전32테이블 전체행 hash·설정/키/runtime 보호파일6·첨부6 동일. ff-only 및 Web no-deps 교체 뒤 기존 API/Gateway 재개, 실제 DB에 migration/복원/초기화 없음.
- 실제 HTTPS/API는 임시 사용자·로컬 mock Provider만 사용했다. 로그인/보안cookie·미인증401, 생성/재생성/비교/수정·삭제/검색·내보내기/출처, 직접effort와 출력필드 wire·저장·잘못된 입력400·기본값 보존 통과. mock5회·유료0회. UI 브라우저 완료 이후 시험 사용자/Provider/대화·사용량 및 자격증명 제거, 감사 로그 유지.
- 실제 사용자UI24캡처/디자인24상태: light/dark·320/1440 및 설정/비교1024, 모델 필터/복사/수정 취소·추론문자열/설정 저장·다시읽기/원복/재진입·비교/템플릿 우측배치/재생성 오른쪽 그룹. 세 선택창 최대400px 확인. pageerror0·외부요청0.
- 배포 자산에 loopback 모의API를 연결한 R3 73/비교20캡처/디자인93상태 위반0·pageerror0·external0·운영API요청0.320~1440 및320×420, 모델/추론/템플릿400px 상한·모바일12px 여백, 템플릿100줄 prompt/장문 설명 기본 접힘·키보드 펼침·다른선택 접힘·전문동일·각 폭에서 끝까지 스크롤해도 footer좌표 동일/버튼hit-test, 기존 동의/경합/취소/적용/실패복구 회귀 통과. desktop 접힌템플릿/mobile 펼친상세 끝 화면도 직접 확인했다.
- 공개HTTPS 및 내부TLS 각각6조건: /·/admin/login·live/ready200, 보호API2개401. 최종 중요8테이블·보호파일/첨부·API image/container·DB container·28migration 동일, 새로운 Web image 일치/4서비스healthy. 배포 후 API117/Web5로그에서 미처리·치명·framework 예외0. 임시 builder/restore/smoke container 및 browser-fixture 없음.

서버 근거: tmp/ui-c4-deploy-20261129/{state.json,post-deploy-check.json,browser-result.json,real-ui-design-audit.json,r3-result.json,r3-design-audit.json,comparison-result.json,comparison-design-audit.json,public-http.json}. 로컬 근거: tmp/ui-c4-deployment-browser, tmp/r3-browser-deployed, tmp/comparison-browser-deployed, tmp/ui-c4-package-20261129. 백업/rollback 보존, 전송 /tmp/modelnaru-ui-deploy-c4-20261129는 검증 후 정리. 이번 배포에서 사용자 활동에 따른 hash 예외는 필요하지 않았다.

한계: 실제 관리자 자격증명/TOTP 성공 로그인, 외부 유료 Provider의 응답/과거 Gateway 오류 해결, 실기기 Safari/Android 키보드·스크린리더는 검증하지 않았다. API 기능 검증은 실제 운영API와 별도 mock을 사용했고, 장문 템플릿 인수는 실제 배포Web+모의API였다. 운영 기존 템플릿/대화 내용은 변경하지 않았다. 제품 이후 문서만 동기화하며 새 제품 build는 하지 않는다.

## UI-C4 선택창·템플릿 검증 (2026-11-29, 로컬 완료)

대상:82e9837 이후 composer-tools.tsx/chat-template-picker.tsx/styles.css와 기존 R3 harness 변경. UI-C3E 조사 문서4개는 시작 시 미커밋이었으며 보존했다. 기준은 COMPOSER_UX_SPEC C4. 폭 수정→Web typecheck 통과 후 템플릿 구현→Web42/타입/범위 ESLint/Prettier/build→브라우저 gate 순서로 진행했다. API/DB/의존성·실데이터·운영 배포 변경 없음.

- 모델/추론/템플릿 최대400px, 양옆 최소12px을 light/dark 및320/390/424/767/768/1024/1440폭에서 검사했다(추론은1023도 포함).320/390은viewport−24px, 충분한 데스크톱은 정확히400px, 작성창 폭/visualViewport clamp와 우측 배치 보존. 비교 상세480px는 유지했다.
- 템플릿에100줄 시스템 프롬프트와40회 반복 장문 설명을 넣어 제목·두 줄 개요/기본 접힘, Enter로 상세 펼침, 전문 textContent 동일, 다른 템플릿 전환/재진입 접힘을 확인했다. 320×420 포함 각 폭에서 본문 scrollTop이 실제로 증가하며 끝까지 스크롤돼도 footer 좌표 동일·화면 안의 취소/적용에 hit-test 성공. 창/작성창 높이 밀림 없음, 새로고침 위치 유지.
- 기존 지연 미리보기 경합·모델 사용 불가·미지원 제외 동의·초안/취소·설정 충돌/새로고침·적용 후 조회 실패 복구 및 실제 적용2회 조건을 유지했다. prompt를 자르거나 API 입력/저장 의미를 바꾸지 않았다.
- R3 최종73캡처/디자인73상태, 비교20캡처/디자인20상태, 합계93상태 위반0·pageerror0·external0·productionApiRequests0. 실제 로컬 빌드 Web와 loopback 모의API이며 운영 기능/외부 유료 Provider 검증이 아니다.
- 초기 R3에서 개요 line-height normal을 숫자로 비교하는 검사가 실패했다. 개요의 줄 높이를1.5로 명시해 두 줄 높이/가독성 기준을 고정한 뒤 재빌드했다. 다음 실행의 기존 label 문자열 exact 매칭은 select option 텍스트 때문에 실패해 combobox 역할/이름으로 보완했다. 인수 기준을 삭제/완화하지 않고 최종 전체 R3를 통과했다. 추가로 모든 시험 폭에서 장문 끝 스크롤/고정 footer를 확인했다.

증거: tmp/ui-c4-checks/r3 및 comparison의 result.json/design-audit.json/주요PNG, 원본 tmp/r3-browser(73)/tmp/comparison-browser(20). 두 번째 검사 실패는 tmp/ui-c4-checks/attempt-2에 보존. 제품 diff/문서 링크·형식 검사 완료. Web42·타입/build/lint 통과; 새 단위시험/의존성을 추가하지 않았다. 미검증: 실기기 Safari/Android 소프트키보드·스크린리더 및 운영 배포. 변경된 제품 동작의 필요한 로컬 검증은 완료했다.

## UI-C3E 서버 추가 조사 (2026-11-29, Gateway 상세 대기)

운영 서버 SSH 읽기 전용으로 UTC14:55~15:20의 llm-gateway chat_jobs/messages 메타데이터10건을 확인했다. 대상2건(14:57:30.685731,14:59:56.756335 생성)은 gemini-4-neon/maxOutputTokens8192·reasoning override 없음, checkpoint0bytes·usage null의 CHAT_PROVIDER_UPSTREAM_ERROR다. 직후14:57:56.051346→14:58:23.156283 및15:00:05.354337→15:00:51.027585의 regenerate는 completed다. 각 실패/재생성은 같은 대화·부모 메시지·모델·전체 request_parameters·reasoning snapshot임을 SQL boolean으로 비교했다. 이 사실은 동일 설정으로 성공할 수 있음을 뜻하며 Gateway 라우팅/요청 전체 byte까지 동일했다는 증거는 아니다. 후속4실패 중2건은xhigh,2건은override없음으로 최초2건과 구분한다. usage null은 무료/무과금 증거로 해석하지 않는다.

코드 chat-streaming.ts는 event.error/type=error를 발견하면 onRawEvent 호출 이전에 공통 오류를 던진다. request-trace.service.ts는 rawEvents를 process Map에만 보관하며 DB trace table은 없다. 현재API startedAt=2026-11-28T16:01:08.588988369Z, 로그 json-file/max-size10m/max-file3 확인. 따라서 현재 앱 재시작 후 화면으로 과거 raw trace를 되살릴 수 없고, 실패 이벤트 자체도 원래 저장되지 않았다. ADMIN_LOGGING_SPEC N13의 원문 제외 계약에 따른 진단 한계다.

외부 브라우저 로그인 세션이 없어 사용자 승인으로 LLMGateway 로그인 화면에 제어를 전달했다. 반환 전에는 CUA를 조작하지 않는다. 공식 Activity는 요청별 실제Provider/모델/라우팅/오류 상태를 보여주므로 해당2건의 세부 error code/message·실제Provider·request ID 대조가 남아 있다(https://docs.llmgateway.io/learn/activity). 공식 MCP의 읽기 도구는 계정/집계 사용량·분류이며 문서상 개별 과거 오류 payload 조회는 제공되지 않는다(https://docs.llmgateway.io/developers/mcp). 이 제한을 우회해 키를 추출하거나 추측 endpoint를 호출하지 않았다.

현재 너비(코드 확인): 모델 선택은768px 이상 최대440px/모바일viewport−24px, 추론최대360px, 템플릿최대308px. 후자2개는 작성창너비와visual viewport−24px 중 작은 값으로 제한한다. 사용자의400px 통일 질문에는 desktop최대400px와 모바일12px 양옆 여백을 권장했으며 제품 변경·재배포는 수행하지 않았다. 신규 기능 변경이 없어 build/전체 시험은 재실행하지 않았다.

## UI-C3D API/Web 운영 배포 검증 (2026-11-29 완료)

대상: 승인된 mihoservice_server의 제품 `c978f249d1c471b0c07122e5c3b9b94812ebffcd`, 이전 Git98a4fd2/Web9713b45/API850263c. 계약은 IMPLEMENTATION_PLAN UI-C3D. 제품12파일·시험8파일의 기존 로컬 API288/Web42·타입/build/lint/형식·85상태 결과를 보존하고, helper Python/Node 구문·JS ESLint/Prettier·diff 검사를 수행했다. build→백업/복구→전환→실제 smoke→배포 자산 회귀→보존/정리 각 gate 통과 후 다음으로 진행했다.

- 소스: tracked archive/Git bundle SHA256 대조 후 서버 전송, Linux API/Web 순차 build(CPU1.5·memory3GiB) 통과. 빌드 중 기존4서비스 유지. 기존28migration 의미 일치 확인 후 운영 원본 byte로 build source의 줄바꿈 호환을 보존했다. migration 실행/설정 변경/DB 초기화 없음.
- 백업: 유휴 확인·maintenance lock·앱 정지 후 `backup-20261128T160040Z-665d5e59` 생성 및 checksum 검증. 격리 복구33테이블·credential 복호화·첨부6 검증 통과. ID 시각은 UTC이며 사용자 기록일은 한국시간2026-11-29다.
- 보존: 전환 전32테이블 전체행 hash·보호파일6·첨부6 byte/hash 동일. 사후 중요8테이블(사용자/Provider/모델/대화/분기/메시지/첨부/템플릿) hash·보호파일·첨부·PostgreSQL container·28migration 동일. 이번에는 hash 차이 예외/사용자 활동 제외 규칙 없이 통과했다. 시험에 따른 감사/사용량/세션 로그는 검사 범위와 구분했다.
- 실제 API: 임시 사용자·권한2모델·로컬 모의 Provider로 HTTPS 로그인, 일반 생성, 비교 A/B, 선택, 재생성, 메시지 수정/삭제, 검색/JSON·Markdown 내보내기, 출처 확인. effortOverride ultra/max/min이 wire에 그대로 전송되고 max_tokens/max_completion_tokens가 중복 없이 선택됨을 확인했다. 대화 출력 필드 저장/조회·잘못된 effort/output field400·모델 reasoning_config null 및 대화 기본값 보존 통과. 최종 mock5회·유료0회, fixture 제거.
- 실제 UI: light/dark·320/1440·설정 동시패널1024폭, 복사/수정취소·모델검색/초기화·직접 effort/게이지 비활성·새로고침 후 디폴트·출력 필드 변경저장/재조회/원복·비교 상세·템플릿308px 우측/새로고침 상단·취소→재생성 우측 정렬24캡처 통과. 디자인24상태 위반0/pageerror0/external0.
- 배포 자산 회귀: R3 65 + 비교20캡처/디자인85상태 위반0/pageerror0/external0. 실제 배포 Web 자산과 loopback 모의API를 사용했고 운영API요청0. 전체 UI 증거109상태.
- 상태: 외부 공개HTTPS6조건과 서버 내부 동일 도메인 TLS6조건(루트/관리자 로그인/health live·ready200, 미인증 관리자/대화401), Nginx 설정,4서비스healthy·실행API/Web 이미지 일치 통과. 배포 이후 API/Web 미처리 예외·FATAL·framework exception 표식0.
- 정리: 시험 사용자/Provider/대화·임시 자격증명·builder/격리복원/smoke container·이번 /tmp 전송폴더 제거. 서버 백업·이전API/Web 이미지·private 검증 JSON은 보존했다.

첫 실제 UI 실행은 기존 override를 지운 뒤 고급 details가 접혀 fill이 대기하다 종료됐다. pageerror/external0이며 API 생성·비교·재생성4 mock 호출까지 통과한 상태였다. 해당 fixture 제거·원래 데이터 hash/4서비스 정상 확인 후, helper가 접힌 고급 설정을 다시 여는 사용자 조작을 추가했다. 비교 동시 호출 도착 순서에 의존하던 새 helper도 모델 ID별 대조로 보완했다. 제품 소스·인수 기대값을 바꾸지 않았고 두 helper syntax/lint/형식 확인 후 새 fixture로 전체 smoke/UI를 통과했다. 최초 실패의 로컬 증거는 `tmp/ui-c3-deployment-browser/attempt-1`에 보존한다. 두 실행 합계 로컬 mock9회·유료0회다.

증거: 서버 `tmp/ui-c3-deploy-20261129/state.json`, `browser-result.json`, `real-ui-design-audit.json`, `r3-{result,design-audit}.json`, `comparison-{result,design-audit}.json`, `public-http.json`, `runtime-log-summary.json`; 로컬 `tmp/ui-c3-deployment-browser`, `tmp/r3-browser-deployed`, `tmp/comparison-browser-deployed`, `tmp/ui-c3-package-20261129`. 실제 비밀번호/키/DB URL/원문 대화는 문서나 출력에 남기지 않는다.

한계: 실제 외부 유료 Provider의 max/ultra 지원이나 기존 LLMGateway SSE 장애 해결은 검증하지 않았다. 실제 관리자 자격증명/TOTP 성공 및 실기기 Safari/Android·보조기술 인수도 별도다. 로컬 일반 실DB 시험17skip은 기존 UI-C3 기록이며 이번 운영 DB 기반 smoke·격리 복구 결과와 구분한다. 완료에 필요한 배포 검증은 모두 종료했다.

## UI-C3 구현 검증 (2026-11-29, 로컬 완료·운영 미반영)

기준98a4fd2의 clean 작업 트리에서 시작했다. 운영 진단→확인창/템플릿 수정·타입/build/R3 gate→추론/출력 필드 구현·API/Web/브라우저 gate 순서로 완료했다. API/화면 계약은 AI_INTEGRATION_SPEC UI-C3 및 COMPOSER_UX_SPEC C3다.

| 검사 | 결과 |
| --- | --- |
| API 시험 | 288통과, PostgreSQL 환경을 요구하는 기존17개 skip. 새 직접 문자열의3 protocol wire/우선·형식/길이/기존 enum 보존, 출력 필드 명시·auto·구형 fallback 및 템플릿 저장/초기화·요약 입력 회귀 포함 |
| Web 시험 | 42통과, 출력 필드 문자열 직렬화와 미지원 policy 제외 포함 |
| 정적/빌드 | API/Web 타입·build, 변경 TS/TSX/MJS ESLint, Prettier, diff 검사 통과 |
| R3 브라우저 | 로컬 빌드/모의API65캡처·디자인65상태 위반0. 템플릿308px/우측 정렬·새로고침 검색 위 우측·버튼 순서/오른쪽 정렬, 직접값 입력/오류/게이지 우선·초안/취소/재진입/64자·최대 출력 필드 저장/재로드·재생성 wire 검증 |
| 비교 브라우저 | 20캡처·디자인20상태 위반0. A=ultra+max_completion_tokens, B=기존 게이지·출력 자동, A/B 변경·접기/미적용 보호·실패/충돌/응답불명 복구 회귀 통과 |

총85화면 상태, 브라우저 오류/외부요청/운영API요청0. 증거는 tmp/r3-browser 및 tmp/comparison-browser의 result/design-audit JSON·PNG, API 결과 tmp/ui-c3-api-tests.log. 메인이 템플릿/확인창/모바일 직접 추론/출력 필드/비교 캡처를 시각 확인했다. 새 출력 필드는 동일 공통 생성 파라미터 UI를 쓰는 템플릿/관리자 요약에도 기존 저장 계약으로 노출되며 원래 값은 바꾸지 않는다.

검증 중 처리: 템플릿 하단 버튼 검사는 실제 위치 변경(새로고침 상단 이동)에 맞게 수정하고 별도 좌표 검사를 추가했다. 공통 확인창 버튼의4px 마진이 우측 끝에 남아 재생성 묶음에서만 제거했다. 직접값 input의 도움말이 label 이름에 합쳐진 문제는 설명을 label 밖으로 옮기고 aria-describedby로 연결했다. 초기 API3실패는 sandbox 로컬 연결 EACCES였으며 같은 시험을 필요한 권한으로 재실행해 전부 통과했다. 테스트 삭제/skip 추가·기준 완화·패키지 변경은 없다.

한계: PostgreSQL17개·실키 유료 Provider·실기기 키보드/스크린리더는 이번 로컬 검사에서 실행하지 않았다. 운영 서버에는 아래 오류 읽기 전용 조사만 수행했고 제품/DB/설정/키/첨부 변경 없음. 다음 배포는 API/Web을 함께 교체하고 새 사전 백업/사후 검증을 해야 한다. Provider 오류를 해결한 변경은 아니다.

## UI-C3 운영 Provider 진단 (2026-11-29, 읽기 전용 완료)

UI-C2D에서 관찰한2건은 LLMGateway(api.llmgateway.io)의 gemini-4-neon 요청이었다. KST2026-11-28 23:57:30.748→23:57:33.895(3147ms),23:59:56.786→2026-11-29 00:00:01.248(4462ms) 모두 HTTP200/text/event-stream 연결 후 첫 SSE 이벤트가 Provider 오류였다. 진단 stage=event_validation, internalCause=UPSTREAM_ERROR_EVENT, 각각658bytes/1event, CHAT_PROVIDER_UPSTREAM_ERROR. JSON/UTF-8 파싱·네트워크 연결·로컬 timeout 실패가 아니다. 두 요청 모두 maxOutputTokens8192, 추론 override 없음이며 뒤이은 같은 모델/설정의 재생성은 완료됐다. 00:04~00:15의 후속 실패4건도 같은 오류 이벤트 유형이며 일부는 출력 도중 발생했다.

근거: 운영 DB chat_jobs/messages의 해당 요청 상태/설정 snapshot과 API container의 provider_response_diagnostic를 시각으로 대조했다. ANSI log suffix 때문에 최초 JSON parse가 실패해 {} 범위로 파싱한 뒤 진단20건 중 실패6건을 확인했다. 안전한 진단 메타데이터만 읽고 메시지 본문/키/원문 응답은 출력하지 않았다. 운영 수정·유료 재현 호출 없음.

한계: 앱은 upstream error event를 감지하면 원문을 저장하기 전에 거부하며, 요청 trace는 세션 메모리에 최근 제한 개수만 보관한다. 따라서 LLMGateway/그 하위 Provider의 구체 오류 코드·내용은 현재 보관된 앱 로그로 복구할 수 없다. 외부 Gateway의 해당 시각 요청 로그가 있어야 더 아래 원인을 확정할 수 있다. ‘HTTP200이면 정상’, ‘추론 설정/배포로 발생’, ‘일시적 과부하’로 단정하지 않는다. 이번 UI 변경으로 해결됐다고 주장하지 않는다.

## UI-C2D 운영 검증 완료 (2026-11-29)

요청/배포 준비는2026-11-28, 완료는KST2026-11-29다. 서버 baseline1a97c35→Web9713b45eb876890888224f3f649778d973cb19f4, API850263c/DB28migration 유지. 기존 로컬 UI-C2 41단위시험/134디자인 상태와 build/타입/lint 결과를 확인했으며 추가 제품 변경 없이 서버 Linux Web build를 통과했다.

| 검증 | 실제 결과 |
| --- | --- |
| 사전 백업/복구 | backup-20261128T145654Z-04f4936c checksum·격리 PostgreSQL33테이블 복구·credential 복호화/첨부6 확인, 기존 백업 세트 보존 |
| 전환 시 보존 | 원래32테이블 전체행 count/hash·보호파일6/첨부6 byte/hash 동일, 원래 API/PostgreSQL container·28migration 유지 |
| 실제 API/UI | 일회용 사용자/무료 모의 Provider로 로그인·생성/출처/추론 override·비교/선택·검색/내보내기·수정/삭제·저장 기본값 유지 통과. 최종 실행mock4/유료0·fixture 제거. 실제 Web20캡처/디자인20상태 위반0 |
| 배포 Web 회귀 | R3 59·비교19캡처/디자인 상태 위반0. 추론360/템플릿440/비교480px, 작은420~600px 높이, 모드/초안·제외 동의·실패/충돌/복구·A/B 격리 확인. 모두 loopback fixture API, 운영 API 요청0 |
| HTTPS/최종 서비스 | 공개HTTPS와 내부TLS에서 메인·관리자 로그인·live/ready200, 미인증 Provider/대화401. 인증서 검증 유지. 최종4서비스healthy·실행 Web image 일치 |
| 정리 | 임시 사용자/Provider/대화·자격증명·builder/복구/진단/smoke container·전송 폴더 정리. 백업/rollback image/private 증거 및 운영 감사 로그 보존 |

최종 화면 합계98캡처/디자인98상태 위반0·pageerror0·외부요청0. 실제 UI는 공개TLS origin을 사용했고 원래 운영 템플릿을 적용/변경하지 않았다. R3는 배포 HTML/JS/CSS만 HTTPS로 프록시하고 API/SSE는 loopback에 직접 연결한다. 비교 harness는 공개origin에서 API만 mock으로 route한다. 증거는 서버 tmp/ui-c2-deploy-20261128/{state,browser-result,real-ui-design-audit,public-http,r3-result,r3-design-audit,comparison-result,comparison-design-audit}.json 및 로컬 tmp/ui-c2-deployment-browser, tmp/r3-browser-deployed, tmp/comparison-browser-deployed다.

사후 보존 검사 경과: 첫 기능 smoke/UI는 성공했지만 기존 conversations/branches/messages의 전체 hash 대조가 실패했다. 운영을 멈추거나 데이터를 되돌리지 않고 사전 백업을 추가 격리 DB에 복원해 원래 행의 열별 hash와 추가/삭제를 조사했다. 기존 메시지209·분기57은 모두 그대로이고 기존 한 대화의 updated_at/active_branch_id만 변했으며 이후 settings_revision 변화도 관찰했다. 모든 실제 설정 열은 동일했다. API chats.repository의 분기 선택은 settings_revision을 증가시킨다. 진단 시점에 실제 사용자의 새 turn2회·regenerate2회와 시각/새 행이 일치했다. turn2회는 CHAT_PROVIDER_UPSTREAM_ERROR, 재생성2회는 completed였다. 해당 오류의 upstream 상세 원인/유료 Provider 계약은 이번 작업에서 확정하지 않았으며 배포로 해결했다고 주장하지 않는다.

검증 helper를 보완해 **해당 한 대화ID의 상태 메타데이터3열과 백업 이후 그 대화에 추가된 행만 구분**했다. 원래 행 삭제·본문/설정 변경·다른 대화 변화는 여전히 실패한다. 다른 중요5테이블/파일/컨테이너/migration은 기존 strict hash 검사를 유지하고 전환 시 전체32테이블 비교도 유지했다. 새 fixture로 실제 기능/UI를 다시 통과했고 smoke 결과를 보존 검사보다 먼저 저장하도록 보완했다. 최종 검증 시 원래44대화/57분기/209메시지 보존, 새 운영 분기2·메시지8을 확인했다(사용자가 계속 사용하므로 이후 개수는 달라질 수 있음). private preservation-diagnosis.json/latest-conversation-changes.json/concurrent-activity-verification.json과 state에 근거를 남겼고 원본 hash를 현재 hash로 덮어쓰지 않았다.

도구 검사: Python compile/Node syntax/Prettier 통과. 신규 mjs 경로는 기존 ESLint typed 규칙 적용 대상으로 오분류되어 최초 lint가 설정 오류로 중단됐다. 전역 설정/규칙을 바꾸지 않고 기존 scripts/ui-deployment-browser.mjs의 비타입 JS 프로필로 stdin lint해 통과했다. 배포 제품 이후 변경은 보존 검증 helper와 기록 문서뿐이며 재빌드/제품 수정 없음.

한계: 실제 관리자 비밀번호/TOTP 성공 로그인·실기기 iOS/Android 키보드/스크린리더·유료 Provider 생성은 자동 재검증하지 않았다. 실제 사용자 활동에서 관찰한 Provider 오류와 자동 무료 fixture 성공을 구분한다. 기존 GitHub 전송 제한으로 운영 서버에 직접 bundle을 전달했으며 원격 브랜치 동기화는 미완료다.

## UI-C2 작은 설정 패널 검증 (2026-11-28)

로컬 baseline1a97c35 이후 UI 변경. 기존 설정/초안/요청 계약을 유지하며 실제 Next build와 Edge/loopback fixture로 검사했다. 운영 Web/API·실제 계정/DB·유료 Provider에 연결하지 않았다. 추론 단계 타입/build/R3 통과 후 템플릿, 템플릿 보완/재검증 후 비교 구현에 착수했다.

| 검사 | 결과 | 주요 조건 |
| --- | --- | --- |
| Web 단위·정적 검사 | 10파일41시험·typecheck·Next build·변경 범위 ESLint/Prettier 통과 | 의존성/기대값/테스트 skip 변경 없음 |
| R3 | 59캡처/디자인59상태 위반0 | 추론360px/초기 높이360px 이내·작성창 좌표 유지·외부 클릭 초안 보존·모델 메뉴 닫힘·추론 저장 실패; 템플릿 선택 전 빈 영역 없음/440px·320×420/1440×1000 두테마 경계 내 배치·상세 펼침·제외 동의·지연 미리보기 경합/409/적용 후 조회 실패 |
| 비교 | 19캡처/디자인19상태 위반0 | 360×600 상세 높이240px 이상·입력창 좌표 유지·큰 화면 A/B 요약 위 배치/480px 이내·파라미터 접기/복원·A/B 격리·일반 기본값 보존·같은 key 응답 불명 복구·전송/결과 |
| N10 | 56캡처/디자인56상태 위반0 | 기존 채팅·모델 선택/필터·양쪽 패널·긴 모델/제목/첨부·320~2560px·200% 확대 상당 reflow·키보드 viewport·전송/취소 회귀 |

합계134캡처/디자인134상태, pageerror/외부요청0. 결과는 tmp/r3-browser, tmp/comparison-browser, tmp/ui-feedback/n10의 result.json·design-audit.json. 대표 추론/템플릿/비교 라이트·다크 화면을 육안 확인했다. 최종 비교 데스크톱 anchor 보완 후 같은19상태 검사를 다시 통과했고 변경과 무관한 N10/R3 성공 결과는 유지했다.

검사 과정의 발견/보완: 첫 기본 권한 Web build는 Windows standalone symlink EPERM으로 실패했고 동일 명령을 허용 권한에서 재실행해 통과했다. 제품/설정/패키지 변경으로 우회하지 않았다. 시각 검토에서 템플릿 기본 입력 스타일과 sticky 하단 버튼 겹침을 발견해 공통 토큰·정상 흐름 하단으로 수정한 뒤 R3 재검증했다. 새 작은 패널과 모델 메뉴 동시 열림은 assertion 실패로 재현했고 모델 메뉴의 외부 pointerdown 닫기로 해결했다. 비교 화면 크기 변경 직후 기존1000px 높이의 좌표를 읽는 검사 경합은 visualViewport 반영과 두 frame 대기 후 측정하도록 보완했으며 레이아웃 기대값을 완화하지 않았다. 실패 캡처가 남아 있을 수 있으므로 최신 result/종료코드를 판정 기준으로 사용한다.

미검증/추가 인수: 실제 iOS Safari·Android 키보드 열린 상태의 visualViewport offset/회전, NVDA/VoiceOver/TalkBack의 focus/읽기 순서, 수십 개 실제 템플릿과 매우 긴 프롬프트에서 검색/내부 스크롤 사용성. 자동 viewport/reflow 검사는 실기기 입력기 검증과 구분한다. 실제 모델별 Provider 수용값/유료 생성은 재실행하지 않았다. 운영 재배포는 별도 요청 시 사전 백업 및 배포된 자산으로 다시 검증한다.

## UI-CD 운영 배포·사후 검증 완료 (2026-11-28)

대상은 mihoservice_server /home/totquf4171/modelnaru-git, 공개 https://chat.mihoservice.xyz. baseline72cbc2b→Web 제품b516bea38f9220675abb980eb995617e99127215. API/DB/migration/패키지·설정 변경 없음. 사전 로컬 Web41·타입·빌드·범위 lint/형식 및 UI-C/A2 회귀를 확인하고 서버 Linux Web build를 통과했다. build→백업/격리복구·deploy→smoke·브라우저→verify 순서로 진행했다.

| 검증 | 결과 / 증거 |
| --- | --- |
| 사전 백업 | backup-20261128T140012Z-136efcf2, checksum 통과. 기존 백업 세트를 삭제하지 않는 keep 값 사용 |
| 격리 복구 | 네트워크 없는 임시 PostgreSQL에서33테이블 복구·credential 복호화·ready 첨부6 검증, 운영 DB 교체 없음 |
| 전환 시 보존 | 기존32데이터 테이블 전체행 count/hash, 보호파일6·첨부6 bytes/hash 동일. API/PostgreSQL 원래 container·28migration 유지 |
| 외부 HTTPS·내부 TLS | `/`, `/admin/login`, `/api/health/live`, `/api/health/ready`200; 미인증 `/api/admin/provider-connections`, `/api/conversations`401. 인증서 검증 유지. 내부는 서버의 공개IP hairpin 한계 때문에 `--resolve` 사용 |
| 실제 API·사용자 UI | 일회용 사용자/모의 Provider로 로그인·생성·출처·추론 override/저장 디폴트 보존·비교/결과선택·검색/내보내기·메시지 수정/삭제 통과. mock4호출, 유료0. 실제 Web16캡처/디자인16상태 위반0 |
| 배포 Web N11 | 192캡처/191디자인 상태, 관리자 미저장 보호·오류·필드접근성·공통 삭제 확인·기존 관리 UI 회귀 통과 |
| 배포 Web R3 | 51캡처/51디자인 상태, 추론 펼침·템플릿 목록/미리보기/충돌/조회 실패 복구·스트리밍 출처·메시지 회귀 통과 |
| 배포 Web 비교 | 17캡처/17디자인 상태, 비교 작성 모드·A/B 설정·전송/복구·낮은 화면 회귀 통과 |
| 최종 상태 | 전체276캡처/275디자인 상태 위반0·pageerror0·외부요청0. 4서비스healthy·실행 Web image 일치. 중요8테이블·보호파일/첨부·container/migration 재대조 통과 |
| 정리 | 생성한 임시 사용자/Provider/대화 등 시험 데이터와 임시 자격증명 제거. 감사 기록은 보존. 전송 폴더·builder/격리복구/smoke container 정리, 백업·private 증거·rollback 이미지 보존 |

배포 Web 회귀3종은 API를 loopback fixture에만 연결했고 운영 API 요청0을 검증했다. N11/비교는 실제 공개 origin에서 API만 route 처리한다. R3 첫 실행은 route.fetch가 끝나지 않은 SSE를 버퍼링하여 새 출처 표시를 기다리다 실패했으며 종료 중 route callback 오류도 발생했다. 제품 결함이나 assertion 완화 없이 시험 도구를 수정했다. 로컬 프록시가 실제 배포 HTML/JS/CSS의 GET/HEAD만 HTTPS로 읽고 cookie/authorization을 제거하며, API/SSE는 브라우저와 loopback fixture를 직접 연결한다. 동일51상태 전체 재실행 통과; 결과의 webOrigin과 browserOrigin으로 실제 자산 출처/검사 origin을 구분한다. 본 변경은 운영 제품 재빌드를 요구하지 않는다.

증거: 서버 tmp/ui-c-deploy-20261128/state.json, browser-result.json, real-ui-design-audit.json, public-http.json, {n11,r3,comparison}-{result,design-audit}.json. 로컬 tmp/ui-c-deployment-browser, tmp/ui-feedback/n11-deployed, tmp/r3-browser-deployed, tmp/comparison-browser-deployed. 실패 캡처/기록이 남아 있어도 최신 result와 종료코드를 기준으로 판정한다. 대표 실제 화면을 육안 확인했으며 모든 캡처를 육안 검토했다고 주장하지 않는다.

한계: 실제 관리자 비밀번호/TOTP 성공 로그인, 유료 실제 Provider, 실기기 Safari/Android 키보드·스크린리더는 재검사하지 않았다. 실제 관리자 UI 동작은 모의 API, 운영 인증 경계는 미인증 HTTPS로 검증했다. 운영 재개 후 감사/세션 등 자연 변화는 허용하며 전환 시에는 전체32테이블, 시험 정리 후에는 중요8테이블을 비교한 범위를 구분한다. GitHub push는 자동 승인 검토에서 명시적 외부 전송 권한 부족으로 거절됐고 운영 서버에 직접 bundle을 전달했다. GitHub 동기화는 미완료지만 운영 배포·검증은 완료다.

## UI-C/A2 최종 회귀·한계 (2026-11-28)

최종 Web41시험·typecheck·Next build·변경 범위eslint/prettier 통과. 브라우저는 실제 Next/Edge + loopback 모의 API, 운영 origin override 없이 실행했다. 제품/API/DB/계정/유료Provider 외부 호출 없음.

| 검사 | 캡처 / 디자인 상태 | 결과 파일 | 핵심 추가 검증 |
| --- | --- | --- | --- |
| N10 | 56 / 56 | tmp/ui-feedback/n10/result.json, design-audit.json | 다섯필터 초기화/선택·즐겨찾기유지/추가HTTP0/기존채팅·모달 회귀 |
| R3 | 51 / 51 | tmp/r3-browser/result.json, design-audit.json | 인라인추론/지연미리보기경합/템플릿409재조회·확인/적용후GET실패재조회/템플릿삭제취소·성공/메시지삭제 |
| 비교 | 17 / 17 | tmp/comparison-browser/result.json, design-audit.json | A/B독립설정/접기미적용차단/모델변경초기화/Enter·동일key재시도/360×600/결과선택·중지 |
| N11 | 192 / 191 | tmp/ui-feedback/n11/result.json, design-audit.json | 초안이동보호·실패보존/오류alert·성공status/로그인field연결·500구분/삭제영향·확인창4조건 |

합계316캡처/315디자인상태, 위반0·pageerror0·외부요청0. N11의 추가 팝업 fixture 화면1개는 기존 감사 집계 제외 정책 그대로다. 과거 tmp/failure.json·png는 최신 성공 결과와 구분한다. 최종 비교 배치 보완 뒤 비교17을 다시 검사했고 나머지 검사 파일은 성공 결과를 유지했다.

최종 검토에서 비교 상세 내부의 중복 접기 버튼을 제거해 공통 접기만 사용하도록 했다. 파라미터2048 입력→접기→재열기 유지 검사를 추가했다. 최종 점검에서 낮은 화면 상세가34px로 줄어드는 결함을 실제로 발견해 최소88px 및 비교 요약 내부 스크롤/모바일 A/B 우선 배치로 수정했다. 템플릿 충돌 후 오래된 revision으로 반복 적용되는 복구 한계를 최신 대화 재조회+명시 확인으로 보완하고 다시 통과했다. 적용 중 새 대화 이동도 차단한다. 실패 숨김·테스트skip·기대조건 완화는 없으며 새 인터랙션에 맞춰 native confirm/dialog locator만 갱신했다.

미검증: 실기기 Safari/Android 키보드·OS글자 확대·NVDA/VoiceOver/TalkBack, 실제 Provider·운영 인증/데이터. 이번은 프런트엔드 변경이며 운영/실DB/API 테스트를 통과했다고 주장하지 않는다. 모든 브라우저/fixture 서버는 harness finally에서 종료했다.

## UI-A2 A5 실제 검증 (2026-11-28)

N10 56캡처/디자인위반0·pageerror0. 다섯필터를 동시에 걸어 결과0→초기화 후 검색어/Provider빈값·checkbox3해제·선택모델/저장즐겨찾기 유지·추가HTTP0·검색포커스복귀 확인. 기존 즐겨찾기검사의 검색어를 초기화 후 다시 입력해 별도 시나리오를 유지했다. 범위eslint·Next build(TypeScript 포함) 통과.

## UI-A2 A4 실제 검증 (2026-11-28)

N10 56·R3 51·N11 192(디자인191) 캡처/위반0·pageerror0. 대화삭제취소/메시지삭제취소·409·성공/커스텀모델삭제취소·409·성공/Provider 영향문구·Escape·실패·성공/재생성확인 회귀 통과. 추가 확인창 light/dark320/1440 네화면 감사. typecheck·Next build·범위eslint 통과. API와삭제정책 변경없음.

## UI-A2 A3 실제 검증 (2026-11-28)

N11 188캡처/디자인187위반0/HTTP542·pageerror0. 사용자 두필드→login-error, 잘못된TOTP→totp/login-error, 게스트→guest-error 및 로그인500일 때 두필드 aria-invalid 없음 확인. 관리자단계/만료/역할격리 회귀 통과. 범위eslint/Next build(TypeScript 포함) 통과. 실제스크린리더 사용검사는 미실행.

## UI-A2 A2 실제 검증 (2026-11-28)

범위eslint·Next build(TypeScript 포함)·N11 188캡처/디자인187위반0 통과. Provider 인증실패/사용량500의 alert, 제목저장실패 alert→성공 status를 DOM으로 확인했고 기존 저장/권한/반응형 회귀 통과. 실제 스크린리더 소리 출력을 시험하지는 않았다.

## UI-A2 A1 실제 검증 (2026-11-28)

N11 브라우저188캡처/디자인187위반0, HTTP541 모의요청·pageerror0. Provider 초안→메뉴이동 확인→계속편집 값보존→폐기 후 빈폼, 저장400→메뉴이동 확인→Escape 값보존, 성공한 제목/요약/보관/게스트 저장 후 확인 없는 이동 검사. Web41시험·범위eslint·typecheck/build 통과. 원래 값으로 직접 되돌리는 입력은 보수적으로 미저장 취급하며 저장 또는 명시폐기로 해제한다.

## UI-C C5 실제 통합 검증 (2026-11-28)

N10 56·N11 188(디자인187)·R3 51·비교16 캡처 통과(합311/디자인310, 위반0). N11 HTTP533 모의요청. R3 저장성공·후속GET500을 주입해 재조회 시 applyCalls가 늘지 않음을 확인했다. 비교B 모델변경은 B만 초기화하고 A 유지, 접힌 미적용 설정은 전송차단. 두모델 Enter/동일키 재확인 통과. Web41·eslint·Next빌드 통과. 실제 모바일OS 키보드/스크린리더·운영·유료Provider 시험은 미수행.

## UI-C C4 실제 검증 (2026-11-28)

Web41시험·범위eslint·Next build(TypeScript 포함)와 comparison-browser 16캡처/디자인위반0 통과. 빈 질문 진입/빈 전송 차단/중복모델 option disabled/일반복귀 입력보존/A·B 개별 추론/실패 후 Enter 재전송/응답불명 동일 key 재확인/일반 jobs 요청0/성공모드종료/재시작 결과복원/선택/중지 검증. tmp/comparison-browser/result.json. 실Provider·운영 호출0.

## UI-C C3 실제 검증 (2026-11-28)

Web41시험, typecheck, Next build, 범위eslint 통과. R3 실제 Next/Edge 모의API 51캡처/디자인위반0, pageerror/외부요청0. 이전 미리보기 응답을 지연하고 새 템플릿 선택·검색·접기/재열기·확인 후 적용을 검사했다. 결과 tmp/r3-browser/result.json (previewCalls4/applyCalls2). 실제 Provider·운영 검증은 이 단계 범위 밖이다.

## UI-C C2 추론 펼침 검증 완료 (2026-11-28)

일반 추론을 작성창 위 region으로 전환하고 대화/모델별 초안·접기/취소·revision 확인·미적용 전송 차단을 연결했다. Web41시험·타입/build·범위lint/형식 및 R3 51캡처/디자인위반0 통과. 새 region 이름 중복/JSX 닫힘 오류를 수정 후 재검증했다. 브라우저는 접기/재열기값 유지·API추가0·미적용전송차단·저장실패초안/디폴트PATCH/커스텀재시작복귀를 확인. 비교 내부는 C4까지 기존 대화창이며 C3 착수 가능. 운영/API/DB 변경0.

## UI-C C1 검증 완료 (2026-11-28)

공통 ComposerPanel/메모리 초안 helper·CSS 기반을 추가했다. 아직 실제 도구는 기존 UI이며 C2부터 통합한다. Web41시험·typecheck 포함 build·범위eslint/prettier·N10 56캡처/디자인위반0 통과. API/DB/의존성 변경0. C2 착수 가능.

## UI-C 예정 인수 시험 (2026-11-28, 아직 실행하지 않음)

아래는 시험 계획이며 이번 문서 작성에서 제품 시험/빌드를 재실행하지 않았다. 현행 UI-A2 통과 결과를 새 UI의 검증 근거로 재사용하지 않는다. 기준은 COMPOSER_UX_SPEC C-01~06, 순서와 파일 범위는 IMPLEMENTATION_PLAN UI-C.

| ID | gate | 필수 시험/기대 |
| --- | --- | --- |
| C-T01 | C1 | 패널이 본문을 덮지 않음/단일 상세/중첩 form 없음/본문 읽기 위치·하단 추적 유지 |
| C-T02 | C1~4 | 접기는 초안 유지·API0, 취소만 해당 초안 폐기, 대화/모델별 격리, revision 변경은 적용 무효화, settingsDirty 안내 |
| C-T03 | C2 | 디폴트 PATCH와 커스텀 메모리 분리; 재시작 기본 복귀; 유효범위/예산한도·409/실패 초안 보존 |
| C-T04 | C3 | 이름/설명 검색·빈목록/빈결과/실패/재시도·사용불가 모델·빠른 A→B 선택의 늦은 A preview 폐기 |
| C-T05 | C3 | 최신 version/revision/token/모델 일치 전 apply불가·excluded 동의·충돌 후 재확인·접기만으로 재적용0·적용성공/재조회실패 구분 |
| C-T06 | C4 | 빈초안 비교진입 가능/전송불가; A/B초기값·동일모델거부·슬롯별 모델변경초기화·비교추론 적용시 대화PATCH0 |
| C-T07 | C4 | 일반/비교의 Enter 및 버튼이 각각 정확한 경로1회 호출; IME/Shift+Enter 전송0; 이중클릭중복0 |
| C-T08 | C4 | 성공/4xx/5xx·네트워크불명·늦은응답·같은key/body 재확인·모드종료와서버취소 구별·새로고침 결과복원/선택대기 |
| C-T09 | C2~4 | 사용자·게스트의 허용모델/기존첨부·대화설정·템플릿/모델레코드 변경범위 보존·유료호출0 |
| C-T10 | 매단계/C5 | light/dark·320/390/767/768/1023/1024/1440·가상키보드/확대reflow/reduced-motion·긴값·44px·가로넘침/작성/닫기/전송잘림0 |
| C-T11 | 매단계/C5 | region/expanded-controls/포커스복귀/자연스러운Tab/IME/Escape접기·필드연결오류·패널간전환시초안유지 |
| C-T12 | C5 | 기존 N10/N11/R3/비교 회귀와 Web전체시험/typecheck/build/변경범위lint·diffcheck. 다른 모달/로그인·관리자 회귀 |

실제 모바일/보조기술/운영 네트워크 검증은 viewport 모의시험과 분리 기록한다. 각 gate 실패 시 다음 단계 중단, 관련 소스 범위 내 수정 후 영향 검증. 결과는 구현 시 새 절로 덧붙이고 이 예정 표의 미실행 상태를 과거 통과 수치로 덮어쓰지 않는다.


## UI-A2 전체 UI/UX 검사 완료 (2026-11-28, 제품 변경 없음)

현행72cbc2b/UI-L3D를 기준으로 Web build·40단위시험·N11/N10/R3/비교311캡처/디자인310상태 위반0을 확인했다. 추가 모의 실패 재현에서 관리자 메뉴 전환의 미저장 Provider 초안 소실, 관리자 오류 알림 의미 불일치, 로그인 오류-입력 연결 누락3건을 확정했다. 선택 제안2건과 상세 우선순위·코드/재현/인수·미검증 한계는 [UI_UX_AUDIT.md](UI_UX_AUDIT.md)가 검사 결과 원장이다. 원장 시각정책은 DESIGN_SYSTEM을 유지한다. 제품 소스·DB/API/설정·운영 서버는 변경하지 않았고 발견 사항은 아직 미수정. 다음 작업은 결과 검토와 개선 범위 확정이다.


## UI-L3D 운영 반영·검증 완료 (2026-11-27)

Web 제품b78c7bfa91d1966da4910f3b1157d735d240dd26 배포 완료. 사전 backup-20261127T005949Z-38f93d37 및33테이블 격리 복구/credential·첨부6 검증 통과. 기존32테이블·보호파일/첨부 hash·API/DB container·28migration 보존,4서비스healthy. 실제 운영Web을 대상으로 light/dark·8폭·게스트 링크 유무·오류 상태64조건에서 양쪽 top/bottom/height 차이1px 이내와 모바일 세로배치·가로 넘침 없음/pageerror0 확인. 이 브라우저 검사는 모의 인증API이며 운영API 요청0; 별도 공개HTTPS4조건과 내부TLS 검증 통과. API 기능 변경이 없어 실제계정 로그인/유료 호출은 재실행하지 않았다.

서버 tmp/ui-l3-deploy-20261127/state.json 및 결과JSON·백업·modelnaru-ui-l3-rollback-web:20261127 보존. 배포 도구는 scripts/deploy-ui-l3.py, baseline ce96a8d 전용이므로 재사용 전 새 계약 필요. build→deploy→verify 각 성공 후 진행했다. 검증 후 /tmp/modelnaru-ui-deploy-l3-20261127 전송폴더 정리, builder/복원 컨테이너 자동 제거. 이전 미배포 문구는 과거 기록. 다음 작업은 사용자 운영 피드백이다.


## UI-L3 메인 높이 정렬 검증 (2026-11-27, 로컬 완료)

Web build(타입 검사 포함)·CSS Prettier·git diff check 통과. 기존 설치 Edge/Playwright로 local Next 빌드와 모의 인증 API를 사용해 light/dark×게스트 링크 있음/없음×320/390/768/1023/1024/1280/1440/1920×정상/로그인 오류64조건 통과. 1024px 이상 안내/로그인 bounds의 top/bottom/height 및 로고 시작/보안문구 끝 차이1px 이내, 이하 세로 순서/전체 가로 넘침 없음, page error0 확인. 관리자 로그인 안내 영역 없음도 확인. ignored tmp/ui-l3/check.mjs·result.json·6캡처가 재현/결과이며 dark1440 캡처 직접 확인. 도구의 Windows import URL과 Next route announcer 중복 선택자를 수정한 뒤 통과했으며 제품 오류가 아니었다. API/DB/운영 변경 없는 CSS 수정이므로 전체 API/DB 시험·운영 배포는 실행하지 않았다.


## UI-L2D 운영 배포 완료 (2026-11-27)

제품850263c9da1ef1366cbb78b42cb7821ad413b473을 기존 mihoservice_server /home/totquf4171/modelnaru-git에 API/Web 함께 배포했다. 메인은 사용자 로그인만, 관리자 주소는 https://chat.mihoservice.xyz/admin/login 이며 ID·비밀번호→TOTP 순서다. 기존 계정/DB28migration/발급 세션/config/키/첨부를 유지했다. 사전 backup-20261127T004424Z-7f9258c1 checksum·33테이블 격리복구/credential 복호화/첨부6 검증 통과. 전환 전 기존32테이블 전체 hash와 보호파일6·첨부6 byte/hash 동일, PostgreSQL container 동일. 최종4서비스healthy·공개HTTPS10조건·내부TLS·무료 실제API/사용자UI16캡처·배포Web188캡처/187디자인 상태 위반0을 확인했다.

최초 실제 브라우저 검사에서 모바일 viewport 변경 직후 상태 전환과 검사 사이 경합으로 멈췄다. 도구에 두 animation frame 대기를 추가한 후 동일 검사를 통과했다. 운영 앱 변경은 없었다. 사후 provider_models hash 차이는 격리 백업과 열별 비교로 기존 모델 한 개의 updated_at만 변경됨을 확인했다. 감사 로그의 관리자 enabled→disabled(00:46:13 UTC)와 일치하며 모든 모델 실제 값·행 집합은 동일했다. 이를 private state의 acceptedModelTimestampDrift에 원본/현재 hash와 근거로 제한해 기록하고 나머지 보존 검사를 유지했다. 운영 중 관리자 활동을 되돌리지 않았다.

무료 smoke는 임시 사용자·모의 Provider로 로그인/생성/비교/수정·삭제/검색·내보내기/출처/추론 override와 디폴트 보존을 검사했고 mock4회·유료0회, 생성 fixture와 자격증명을 정리했다. 배포 Web의 관리자 단계/만료/재입력/역할 이동 검사는 모의 API를 사용하며 운영 API 호출0이다. 실제 운영 API는 인증 전 접근401·잘못된 입력400·challenge 없는 TOTP401·취소204·session 미발급을 확인했다. 실제 관리자 자격증명으로 성공 로그인을 자동 수행하지 않았으므로 해당 사용자 인수는 별도다. 기존 로컬 API283/Web40 등은 TEST_PLAN UI-L2 기록을 참조하며 배포 중 불필요하게 재실행하지 않았다.

서버 tmp/ui-l2-deploy-20261127/state.json·검증 JSON과 backup·modelnaru-ui-l2-rollback-{api,web,migrate,admin-tool}:20261127을 보존한다. 제품 이후 배포 도구/문서 보완은 별도 기록 커밋으로 동기화한다. /tmp/modelnaru-ui-deploy-l2-20261127은 검증 완료 후 정리하며 builder/복원·smoke 컨테이너는 각 finally에서 제거했다. 다음 작업은 사용자 운영 피드백 처리이고 자동 reset/유료시험/재배포는 하지 않는다. 아래 미배포 표현은 이전 시점 기록이다.


## UI-L2 관리자 순차 인증 검증 (2026-11-27, 로컬 완료·운영 미반영)

UI-L 미커밋 결과를 보존하며 서버 ID/비밀번호 확인→일회용 challenge→TOTP 완료 후 기존 session 발급을 구현했다. API_SPEC/SECURITY_SPEC/WEB_UI_SPEC UI-L2가 기준이다. API의 기존 session 생성·실패 제한을 재사용하고 legacy 두 요소 동시 로그인/사용자·게스트·계정·설정·DB28migration을 유지했다. 의존성/lockfile/배포 환경/실키 변경 없음.

- 인증 서비스/controller/guard/crypto/제한5파일45시험 통과(신규21개 포함): 첫 단계 session 미발급·challenge의 session 대체 거부·올바른2단계 발급·재사용/동시1회·없음/만료/재시작·IP/UA 불일치·교체/취소·legacy와 공유 실패 제한·첫 요소 성공만으로 제한 초기화 불가·두 요소 성공 후 초기화·생성 빈도 제한·cookie 범위/HttpOnly/Strict/Secure·오류/Retry-After/기존 session 보존.
- 전체 `pnpm --filter @modelnaru/api test`:48파일283통과, 기존 PostgreSQL 환경 조건17skip(총300). 최초 제한 환경에서 기존 로컬 네트워크3시험이 EACCES로 실패해, 코드/기대값을 바꾸지 않고 로컬 통신 권한으로 재실행하여 모두 통과했다. 결과 로그 ignored tmp/ui-l2-checks/api-tests.log. Web9파일40시험, API/Web typecheck 및 API/Web build, 변경 TS/TSX/시험 ESLint·Prettier·diffcheck 통과. N13 helper2개의 단계 클릭/최종 버튼만 변경하고 구문검사를 통과했다.
- 실제 빌드된 AuthController/AuthService를 Nest HTTP로 실행한 ignored tmp/ui-l2-checks/http-smoke.mjs 통과. repository만 메모리 fixture: 첫 단계200/challenge cookie만 발급·session row0, challenge를 session으로 제시하면401, malformed OTP400, 실제 생성한 유효 TOTP 후200/session row1·session 조회200, 같은 challenge 재사용401·추가 row0, cancel204 이후 기존 session200. 결과 http-result.json. 실제 DB/운영 자격증명을 사용하지 않았고 finally에서 서버를 종료했다.
- 실제 Next/Edge N11 최종188캡처/533 fixture HTTP 요청·187디자인 감사 상태 위반0(page locator 별도 캡처1개 제외), pageerror0·외부 요청0. light/dark×9폭의18조합에서 계정 단계→TOTP 단계 각각 중앙 정렬·필수 입력·포커스·44px/대비·새로고침 초기화를 확인했다. dark1440 TOTP와 light390 계정 단계 캡처를 직접 검토했고 유효시간 안내를 코드 자체 수명과 혼동되지 않게 정리한 최종 빌드도 재검증했다.
- 브라우저 첫 단계에는 TOTP가 없고, 성공 후 ID/비밀번호 DOM이 없으며 비밀번호는 local/sessionStorage에 저장되지 않는다. 첫 단계 후 principal은 익명·관리자 API0. 잘못된 비밀번호는1단계 오류, 빈/5자리 OTP는 요청0, 잘못된6자리 code는 비우고 재입력, 계정 다시 입력은 cancel 및 빈1단계, 만료/429는 안내 후1단계·재시도 성공. UI-L의 역할별 경로5묶음과 기존 관리자/사용자/게스트·Provider12조건 회귀도 통과했다.

근거는 tmp/ui-feedback/n11의 result.json(authLayouts/routeChecks)·design-audit.json·캡처, tmp/ui-l2-checks의 HTTP 결과/로그다. 실제 PostgreSQL 통합17개·운영 관리자/TOTP·실기기 인수는 실행하지 않았으며 미검증으로 남긴다. 변경된 서비스/controller는 단위 및 실제 HTTP+메모리 repository로 검증했고 schema/repository 구현은 변경하지 않았다. 시험 서버/브라우저는 종료했다. 운영 미배포·미커밋 상태를 유지하며 배포 시 API/Web 함께 갱신이 필요하다. 추가 미결정 사항 없음.

## UI-L 로그인 경로 분리 검증 (2026-11-27, 로컬 완료·운영 미반영)

기준 HEAD3f50732·시작 clean. WEB_UI_SPEC UI-L의4진입 모드/역할별 이동 표에 따라 사용자·관리자 로그인 탭을 별도 경로로 분리했다. 제품은 entry-workspace·guest page·styles 및 새 admin/page·admin/login/page의5파일만 변경했다. API/DB·migration·패키지/lockfile·config/배포 환경/실계정·키 변경 없음.

- `pnpm --filter @modelnaru/web typecheck`, `pnpm --filter @modelnaru/web test`(9파일/40시험), `pnpm --filter @modelnaru/web build` 통과. 빌드에 `/`, `/admin`, `/admin/login`, `/guest` 경로 생성 확인. 변경 TSX/시험3파일 ESLint·제품/시험 Prettier·`git diff --check` 통과. N13 helper2개는 관리자 로그인 진입2줄을 전용 URL1줄로만 교체한 diff와 `node --check`를 확인했다.
- 루트에서 기존 Playwright 경로를 MODELNARU_BROWSER_MODULE로 지정하고 `pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs` 실행. 실제 Next 빌드·headless Edge와 loopback 시험 API:178캡처/474요청·177디자인 감사 상태 위반0·pageerror0·외부 요청0. 별도 locator 캡처1개는 page 감사 대상에서 제외한다. 결과는 ignored tmp/ui-feedback/n11/result.json 및 design-audit.json이다.
- 미인증 `/admin`→`/admin/login`, 세션 응답 대기 중 관리 화면/관리자 API 없음, 관리자 로그인 페이지의 사용자 돌아가기 링크, 메인의 관리자 탭/링크/TOTP 없음, 관리자 두 경로 noindex 확인.
- light/dark×9폭(320/390/768/1023/1024/1280/1440/1920/2560), 높이600px에서 사용자/관리자 카드18조합 확인. 관리자 중앙 정렬·직접 URL 새로고침 후 좌표/크기 유지·필수 TOTP, 사용자 폼의 TOTP 공간 제거 확인. dark1440 관리자/사용자 및 light390 관리자 캡처를 직접 검토했다.
- 빈/5자리 TOTP는 요청 없음, 잘못된6자리 code는 일반 인증 오류,429는 재시도 안내 후 정상 재시도 가능. 성공 시 `/admin`; 기존 관리자 세션으로 `/`·`/guest`·`/admin/login` 접근 시 `/admin`으로 이동, 관리 화면 새로고침 유지. 관리자 로그아웃과 뒤로가기 후 로그인 화면 유지·관리자 API 추가 호출 없음.
- 사용자/게스트의 `/admin`·`/admin/login` 접근은 기존 대화 세션을 유지하며 `/`로 복귀, 관리자 component/API 요청 없음. 게스트 진입/활성화·오류·기존 관리자 관리/Provider 버튼12조건 회귀도 통과. routeChecks에5개 검증 묶음, authLayouts에18조합을 기록했다.

시험 서버/브라우저는 harness finally에서 종료했다. 실제 API/DB/N13·운영 관리자/TOTP·실기기 검증은 이번 Web 변경에서 실행하지 않았으며 성공으로 주장하지 않는다. 기존 서버 인증/권한 계약은 변경하지 않았다. 운영 배포하지 않았고 미커밋 결과를 보존한다. 추가 미결정 사항은 없다.

## UI-FD Provider 버튼 운영 배포 검증 (2026-11-27, 완료)

사용자 서버 배포·검증 요청으로 UI-F Web 제품 `40036a0a00ad50b95ffc64d1926b2dceff4f070d`을 기존 mihoservice_server의 /home/totquf4171/modelnaru-git·Compose modelnaru-git·https://chat.mihoservice.xyz에 반영했다. 시작 로컬/서버7cd76e9, 서버 tracked clean·4서비스healthy. 사전 로컬 Web 타입/build·범위 lint/형식·176캡처 결과를 확인했고, 배포 UI 경로 추가 후 Python 구문/ESLint/Prettier·로컬 N11 176캡처/299요청 회귀도 다시 통과했다. tracked archive/bundle의 SHA256 일치 확인 후 전용 CPU1.5/RAM3GiB builder에서 Linux Web target 빌드 성공, 서비스 실행 중 보호파일 보존을 확인했다.

- 사전 백업 `backup-20261127T000646Z-c65eef13`(2026-11-27 09:06:46 KST): checksum,33테이블/28migration 격리복원 inventory, Provider credential 복호화,6개 ready첨부 확인. 백업 폴더0700/파일0600, 기존 백업 삭제 없음.
- 유휴·maintenance lock과 graceful 앱 중지 후 snapshot을 취하고, Web 교체 전후32개 데이터 테이블 전체 행 해시·6개 설정/키/env 보호파일·6개 업로드 해시 일치를 확인했다. 사후8핵심테이블·첨부/설정 및 migration inventory 대조도 통과. PostgreSQL과 API container ID 유지, Web만 no-deps 교체했으며 migration 실행/DB 초기화/설정 변경 없음.
- 사후 API/Web/Gateway/Postgres 모두 healthy, Nginx 설정검사 성공. 외부 클라이언트 실제 HTTPS의 /·live·ready200, 비인증 /api/admin/provider-connections401. 서버 공인 주소 재진입 curl은20초 timeout이었으나 외부 브라우저/클라이언트는 정상. 검증 helper만 --resolve 동일 hostname:443:127.0.0.1로 보완해 인증서 검증을 유지한 내부TLS4경로를 통과했고 네트워크/서비스 설정은 변경하지 않았다.
- 실제 배포 HTTPS HTML/JS/CSS105개 GET 읽기를 사용한 N11:176캡처,175디자인 감사 상태 위반0, pageerror0·외부 origin0. API299요청은 전부 loopback fixture, 운영 API 변경 요청0. light/dark×320/1440px의 상태 전환4조건에서 버튼 폭 동일(1440px=96px,320px=226px)·행 요소 위치/크기 불변, 내장/커스텀 취소8조건의 공통 스타일·44px target·저장 없이 닫기 확인. 관리자 CRUD 등 나머지 UI 회귀 통과. 모델 dark1440/커스텀 취소 light320 캡처도 직접 확인했다.
- 이 UI 시험은 실제 배포 자산과 시험 API 상태를 결합한 검증이다. 실제 관리자 계정/TOTP/저장 API·유료 Provider 추론은 이번 CSS/클래스 배포에서 재시험하지 않았으며 운영 시험 사용자/Provider/모델을 생성하지 않았다. 모바일은 viewport 검사로 실기기 인수와 구분한다.

근거: 로컬 ignored tmp/ui-feedback/n11-deployed의 result.json·design-audit.json·public-http.json·캡처, 서버 private tmp/ui-f-deploy-20261127의 state.json·build-web.log·browser-result.json·design-audit.json·public-http.json. verified/finalHealthy/temporaryCodeRemoved=true. 정확한 /tmp/modelnaru-ui-deploy-f-20261127 전송 폴더 및 builder/복원 컨테이너 정리 완료, API/DB container 최종 보존 확인. rollback image `modelnaru-ui-f-rollback-web:20261127`과 백업 세트는 보존했다. Web 제품release는40036a0, 최종 결과 문서와 verify의 내부TLS 경로 보완은 별도 기록 커밋에 포함한다. 미결정 사항 없음.

## UI-F Provider 버튼 후속 검증 (2026-11-27, 완료·운영 미반영)

기준 HEAD7cd76e9·시작 clean, IMPLEMENTATION_PLAN UI-F의3개 제품 파일만 수정했다. 내장/커스텀 Provider 수정의 취소에 기존 quiet-button을 적용하고, 모델 상태 버튼의 공통 최소 폭96px를 설정했다. 저장/취소 handler·API/DB·설정·의존성·운영 환경은 변경하지 않았다.

검증 통과: `pnpm --filter @modelnaru/web typecheck`, `pnpm --filter @modelnaru/web build`, 변경 TSX2개/N11 harness의 ESLint, 제품3파일/harness의 Prettier, `git diff --check`. N11은 기존 Playwright 경로를 MODELNARU_BROWSER_MODULE로 지정하고 루트에서 `pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs`로 실행했다. 로컬 loopback fixture API와 실제 Next build·headless Edge만 사용했다.

- `tmp/ui-feedback/n11/result.json`: passed true,176캡처·299 fixture HTTP 요청·pageerror0·외부 요청0. `design-audit.json`:175개 page 검사 상태·위반0(별도 locator 캡처1개는 page 감사 대상 아님).
- light/dark×320/1440px에서 상태 버튼 양방향 전환 후 행의 모든 직계 요소 x/y/width/height 동일. 버튼은1440px 화면에서 두 상태 모두96px,320px 화면에서 두 상태 모두226px로 가용 폭 유지·높이44px 이상. 검사4조건을 providerButtonChecks에 기록했다.
- 내장/커스텀 각각 light/dark×320/1440px에서 취소의 배경·문자·경계·radius가 같은 카드의 공통 보조 버튼과 일치·44px target 확인(8조건). 이름 초안 입력 후 취소 시 Provider PATCH 증가 없음·원래 제목 유지. 기존 API 키 변경/빈 키 유지·모델 CRUD 회귀도 통과했다.
- 내장 dark1440/커스텀 light320 취소 및 모델 dark1440 캡처를 직접 확인했다. 모바일은 브라우저 viewport 검증이며 실제 휴대폰 검증은 수행하지 않았다. 앱 로직 변경이 없어 기존 Web 단위/API/DB 시험은 재실행하지 않았다.

시험 서버/브라우저는 harness finally에서 종료했다. 캡처·결과는 ignored tmp/ui-feedback/n11에 있으며 비밀값/실서버 데이터는 사용하지 않았다. 운영은 이전 UI-D 제품d1d7dd1 상태로 유지했고 이번 변경은 배포하지 않았다. 추가 미결정 요구는 없다.

## UI-D 운영 배포·백업·사후 검증 완료 (2026-11-27)

사용자의 데이터·설정 보존 배포 요청으로 UI-R/UI-A를 운영에 반영했다. 제품 release `d1d7dd1baf8dd6c9892fd3cf88390f1787992f55`, 기준 `abc97b82235fb1533c7565cfcc27fb86bba2786f`, root `/home/totquf4171/modelnaru-git`, Compose `modelnaru-git`, 공개 주소 `https://chat.mihoservice.xyz`. 기존28 migration의 추가/삭제/내용 변경과 dependency/config 변경은 없다. 아래 로컬 미반영 문구는 이번 배포 전 기록이다.

- 사전: 이전 브라우저283캡처/282검사·Web40 및 API279 검증 근거를 재확인하고 추론/Controller19시험·API typecheck·새 도구 구문/lint를 재검증했다. tracked 코드 archive/bundle만 전송했고 SHA256을 양쪽에서 대조했다. 전용 builder CPU1.5/RAM3GiB에서 frozen-lockfile Linux API/Web/admin build를 완료했으며 빌드 중 기존4서비스healthy 및 설정 hash 불변을 확인했다. 새 API 런타임 사용자로28개 SQL의 읽기 권한/DB checksum 일치를 확인했다. Git archive와 운영 SQL28개의 줄바꿈 차이는 의미 동일을 확인한 후 기존 원본 바이트를 빌드에 보존했으며 DB checksum은 수정하지 않았다.
- 백업: 유휴/maintenance lock·앱만 중지 후 `data/backups/backup-20261126T230444Z-da1a3bc2`를 생성했다(UTC 세트명, 한국시간2026-11-27 08:04:44). checksum 확인과 격리 PostgreSQL 복원에서33테이블·28migration·Provider credential 복호화·ready 첨부6개 검증을 통과했다. 실제 운영 DB에 덮어쓰기 복원하지 않았다. 백업은 서버0700/0600 접근 제한으로 보존한다.
- 보존: 원래32개 데이터 테이블의 모든 열/행 hash, 첨부 원본6파일 hash, config.yaml·.env·.runtime.env·secrets 바이트를 전환 전후 대조했다. 기존 사용자2·Provider5·모델1360·대화42·메시지202·첨부18행과 기존 PostgreSQL container ID를 유지했다. 설정 재작성·키 발급·DB 초기화 없이 Git ff-only와 동일28 migration 검증 후 API/Web만 no-deps로 교체하고 gateway를 재개했다. 핵심8테이블은 임시 fixture 정리 후에도 원래 값과 일치했다.
- 운영: 새 API/Web/Gateway/PostgreSQL4서비스healthy, nginx 구문·내부 live/ready 및 외부 HTTPS 홈페이지/ready200을 확인했다. 앱 중지 구간의 임시502는 재개 후200으로 정상화됐다. 기존 인증서/host Nginx/포트/DB 컨테이너는 변경하지 않았다.
- 실제 API: 임시 새 사용자와 키 없는 로컬 mock Provider를 통해 실제 TLS 로그인·미인증401·Secure cookie, 생성·출처·비교/선택·검색·Markdown/JSON export·메시지 수정/삭제를 검증했다. OpenAI 호환 custom reasoning high 및 비교 A=low/B=high가 실제 upstream payload에 전달됐고 기존 모델 reasoning_config=null/대화 기본 파라미터가 유지됐다. mock4회, 유료 실 Provider 호출0회다.
- 실제 브라우저: 배포 주소에 임시 계정으로 로그인해 메시지 복사/수정 취소·모델 문자열 필터·추론 게이지/커스텀 적용·새로고침 시 디폴트 복귀·비교 아이콘/창·양쪽 패널 모델 선택을 검증했다. light/dark320/1024/1440,16캡처/16자동 디자인 상태 불일치0·pageerror0·외부 origin 요청0. 임시 계정 자격증명은 서버 비공개 파일과 프로세스 메모리에서만 다뤘고 출력하지 않았다. 상세 산출물은 ignored tmp/ui-deployment-browser/result.json 및 design-audit.json이다.
- 정리: 임시 사용자/Provider와 연관 fixture·임시 자격증명·smoke/restore-check 컨테이너·builder를 제거했다. 검증 완료 후 정확한 /tmp/modelnaru-ui-deploy-20261127 코드 전송 폴더도 정리했다. 운영 로그의 감사 흔적은 유지한다. backup 및 `tmp/ui-deploy-20261127/state.json`과 build 로그, `modelnaru-ui-rollback-{api,web,migrate,admin-tool}:20261127` 이미지4개는 복구용으로 보존한다.

판정: 배포·백업/격리복구·기존 데이터/설정 보존·무료 기능/실제 UI 검증 완료. 실제 유료 Provider별 모델 지원과 물리 모바일/음성 보조기술 전체 검증은 포함하지 않는다. 운영 관리자 실계정/TOTP 설정은 변경하거나 사용하지 않았으며 관리자 UI는 앞선 N11 로컬160캡처와 동일 Linux release build 근거를 따른다. 재현/복구/중단 조건은 DEPLOYMENT_RUNBOOK UI-D가 원장이다.

## UI-A 전체 디자인 시스템 대조·개선 (2026-11-27, 로컬 검증 완료)

범위: DESIGN_SYSTEM의 현행 기준과 로그인·게스트·대화·비교·관리자 및 관련 모달을 대조했다. 시작 시점의 UI-R 미커밋 변경을 `tmp/design-system-audit/before`의 파일/해시로 보존하고 이번 변경만 별도로 검토했다. 기존 데이터·저장값·API·DB·권한·의존성·배포 환경은 이번 작업에서 변경하지 않았다. 운영 접속/배포·유료 Provider 호출 없이 빌드 Web과 loopback fixture로 검증한다.

| 발견한 불일치 | 개선 결과 |
| --- | --- |
| 실제 조작/설명10~11px, 작은 버튼 글자, 과도한 제목/굵기 | UI14px·설명12px 이상, 화면 제목24~28px/모달20px, 일반 조작600 이하·보조 라벨500으로 정리; 대화 본문16px 보존 |
| 로그인 모드·로그아웃·목록·닫기·체크박스 등의 작은 조작영역 | 최소44px 영역, 대화 제목행44px, 첨부 유지 label44px; 모델 선택도44px 미만 축소 금지 |
| 컨트롤9~12px/모달12px 모서리·희미한 입력 경계 | 컨트롤8px·모달16px·카드12~16px, control-line과2px focus 규칙 적용 |
| 선택된 행/모델 설명·게스트 안내 등 합성 배경에서 대비 부족 | 실제 배경 대비를 계산해 text-soft 또는 적절한 표면으로 교체; 기본 토큰64조합 점검과 별개로 검증 |
| 관리자 메뉴 blur·중첩 행 카드·장식별 색상 | 매트 표면, 목록 구분선, 중립 로그 분류 라벨; 성공/경고/오류 의미색 유지 |
| 모델/로그 필터 및 공통 파라미터의 label 누락 | 보이는 label, useId/aria-describedby 연결; placeholder만으로 이름을 제공하지 않음 |
| 서로 다른 즐겨찾기/닫기 아이콘 | ChatIcon의20px·stroke1.6 선형 아이콘 재사용 |
| 모바일 모델 메뉴의 과도한 빈 공간 | 내용 높이와 viewport 최대높이, 내부 스크롤 적용 |
|1024px 양쪽 패널에서 모델 선택16px·추론 버튼 클릭 가림 |1024~1199px 양쪽 패널 상태의 작성 동작2행 배치, 실제 모델 선택 클릭 회귀 |
|320px 긴 제목에서 상단 버튼 글자가 제목과 겹침 | 버튼 폭 유지·제목만 말줄임·8px 간격, 실제 label의 버튼 경계 내 포함 검사 |
| reduced-motion에도0.01ms 전환이 남아 focus 측정 중간값 발생 | reduce에서 animation/transition 자체 제거, 실제 Tab focus2px/offset2px 확인 |

공통 `apps/web/test/design-system-audit.mjs`는 실제 캡처 상태의 글자·조작 크기/굵기·대비·입력 경계·접근 가능한 이름·모서리·모달 높이·blur/gradient를 검사한다. 색은 alpha 및 조상 배경을 합성하며 유한 전환 완료 후 측정한다. 숨긴 파일 입력/보조 label과 DESIGN_SYSTEM이 예외로 정한 정적 showcase 그림은 제외한다. 비활성 컨트롤 대비도 제외한다. 화면별 중복 검출 수는 서로 다른 결함 수로 세지 않는다. 기본 실행은 불일치가 하나라도 있으면 실패하며 `MODELNARU_DESIGN_AUDIT=report`는 기준선 조사 때만 사용했다.

검증 결과:

- Web9파일40단위시험·typecheck·프로덕션 build 통과. 전체 `pnpm lint` 통과. 최초 전체 lint는 기존 `scripts/r4-deployment-smoke.mjs`에 TypeScript 규칙이 잘못 적용되어 중단됐다. 기존 JavaScript harness 설정에 이 파일 및 새 검사 파일을 등록해 해결했고 스크립트/검사 규칙/의존성은 변경하지 않았다. 변경 파일 Prettier 및 `git diff --check` 통과.
- R3:51캡처158요청, 비교:16캡처57요청, N11:160캡처291요청 통과. 세 흐름의 캡처226상태 자동 디자인 불일치0건(관리자1장은 locator 잘라내기이므로 page 검사 집계 제외). 기존 편집·삭제·템플릿·검색/export·추론 기본/커스텀·비교·Provider/모델 CRUD·인증/권한 흐름의 기대값은 유지했다.
- N10 확장 검사:56캡처150요청, 생성3/취소1/구독6·pageerror/외부요청/CSP 위반0 통과. light/dark320~2560px, 대화/설정/모델 메뉴, 제목·메시지 수가 긴 목록, 첨부10개·긴 입력·Markdown 표/코드·IME·SSE 재접속/취소·세션 만료/권한 오류,720×500 확대 reflow 및390×450 키보드 viewport를 검증했다. 네 흐름 합계283캡처/282자동 디자인 검사 상태에서 불일치0건이다. 기존1행 작성창/28px 제목행 기반 검사만 현행44px 및 모바일 모델·추론 별도 행 계약에 맞췄다. 클릭영역·위치·가로 넘침 검사는 더 직접적으로 추가했으며 실패를 숨기는 skip은 없다. visualViewport 이벤트로 높이가 갱신되기 전 측정하던 경합은 해당 CSS값 일치와2프레임 대기로 해결한다.
- R3의 추가320×480/390×420/1440×480에서 모델 메뉴 영역/닫기·추론 적용 접근, 가로 넘침 없음, 네이티브 slider 키보드, Tab2px focus와 Escape 후 focus 복귀, reduced-motion의 전환/애니메이션/자동 스크롤 제거를 확인했다. 두 테마의 모바일·데스크톱 진입/로그/대화/비교·추론·모델 메뉴 캡처를 메인이 직접 확인했다. 추론 선택 배경 전체 너비도 회귀 검사로 고정했다.

재현: 저장소 root에서 `pnpm --filter @modelnaru/web test`, `pnpm --filter @modelnaru/web typecheck`, `pnpm --filter @modelnaru/web build`, `pnpm lint`. 기존 Playwright 설치의 `index.mjs` 절대경로를 MODELNARU_BROWSER_MODULE에 지정한 뒤 `node apps/web/test/n10-browser.mjs`, `node apps/web/test/r3-browser.mjs`, `node apps/web/test/comparison-browser.mjs`, `pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs`. 실제 키나 DB 접속정보는 필요 없다. 결과/캡처는 ignored `tmp/ui-feedback/n10`, `tmp/ui-feedback/n11`, `tmp/r3-browser`, `tmp/comparison-browser`의 result.json/design-audit.json에 있으며 기준선은 `tmp/design-system-audit/baseline-*.json`에 남긴다. 브라우저/로컬 서버는 각 harness의 finally에서 종료한다.

한계: 자동 검사와 대표 캡처 검토는 전체 WCAG 인증이 아니다. 실제 모바일 가상 키보드·OS/브라우저 확대·음성 화면 낭독기 전체 인수는 수행하지 않았으며 viewport 축소에 의한 reflow와 구분한다. 이 단계는 화면 변경만이므로 API 실DB/실 Provider 시험을 재실행하지 않았고 앞선 UI-R 결과를 유지한다. 새 제품 요구나 DB migration은 없으며 운영 반영은 별도 요청 시 기존 백업/배포 절차로 수행한다.

## UI-R 디자인 시스템·사용자 추론 조절 (2026-11-27, 로컬 검증 완료)

범위: DESIGN_SYSTEM.md의13개 분야, 비교 아이콘, 사용자 말풍선 최소140px, 작성창 모델 선택 오른쪽의 디폴트/커스텀 추론 게이지, 관리자 추론 허용 폼 제거. 원장 계약은 AI_INTEGRATION_SPEC/API_SPEC UI-R. 기존 모델 reasoning_config·대화 기본값·migration·dependency·운영 설정 보존이 인수 조건이다.

- Web 단위9파일40시험, API 관련 단위3파일31시험, API/Web typecheck 및 build 통과. 첫 Web build는 Windows sandbox symlink EPERM에서 중단됐고 동일 명령의 권한 조정 후 성공했다. 제품/의존성 변경으로 우회하지 않았다. 변경 코드 lint/Prettier 검사 수행.
- API 전체: 격리 PostgreSQL17+loopback SSH tunnel/합성 스키마/모의 Provider로65파일279시험 실행. 최초278통과/1실패는 신규 검사의 protocol 오류422 예상과 기존400 CHAT_PARAMETER_INVALID 계약의 불일치였다. 기존 mapError 계약을 확인하고400 및 정확한 오류 코드까지 검사하도록 보완했다. 해당 실제 HTTP/SSE1시험 재실행 통과(94.17초)로 총279시험 모두 통과했다. custom 전송값·동일 키/동일 canonical 입력 재사용·다른 추론값409·실행 snapshot·메시지 request_parameters·모델/대화 기본값 불변·접수 전 오류 시 job0을 확인했다. 추가 타입 정리 후 추론 단위7시험과 API typecheck/lint도 재통과했다.
- 대화 브라우저: 실제 빌드Web+Edge+loopback 모의 API,40캡처158요청, pageerror0/외부요청0. dark/light320/390/767/768/1023/1024/1440에서 짧은 ‘안녕’ 말풍선이 세44px버튼 폭을 수용하고, 모델·추론 순서/정렬·가로 넘침 없음 확인. 비교 SVG, 기본값 저장 실패 시 선택 보존/재시도, 커스텀 전환/키보드 Home·End·방향키/aria-valuetext·Escape·focus 복귀, 새로고침 시 디폴트 복귀, 재생성 요청 override와 기존 기본값 보존, 기존 편집·삭제·템플릿·검색·export·게스트 회귀 통과.
- 비교 브라우저:16캡처57요청, pageerror0/외부요청0. 중첩 추론창 닫기 후 비교 창 유지, A=none/B=max 독립 요청값, 대화 기본값 불변, 기존 비교 취소/재확인/모바일 탭/선택/중지 회귀 통과.
- 관리자 브라우저:144캡처290요청 통과. 추론 허용 폼 없음 및 기존 저장 reasoningConfig 불변, Provider/커스텀 모델 CRUD·모델 필터·이미지 checkbox 등 기존 흐름 유지. dark390 관리자/짧은 메시지, dark320 추론창, light1440 추론창을 육안 확인했다.

재현 위치는 저장소 root. `pnpm --filter @modelnaru/web test`, API/Web `typecheck`/`build`; 격리 시험 DB 환경변수에서 `pnpm --filter @modelnaru/api exec vitest run --silent=true --maxWorkers=2`. 브라우저는 MODELNARU_BROWSER_MODULE을 기존 Playwright 설치 경로로 지정하고 `node apps/web/test/r3-browser.mjs`, `node apps/web/test/comparison-browser.mjs`, `pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs`. 결과는 ignored `tmp/ui-r/`, `tmp/r3-browser/result.json`, `tmp/comparison-browser/result.json`, `tmp/ui-feedback/n11/result.json`에 있으며 실제 키/운영 DB URL을 기록하지 않는다.

정리: 시험 전용 컨테이너의 ID/이름/라벨 및 SSH tunnel 명령을 대조한 뒤 컨테이너·익명 볼륨·터널·임시 접속정보 파일을 제거했다. 운영4서비스healthy 유지, 기존 migration/lockfile/배포 설정 변경 없음. Markdown 링크 검사는 코드 블록 안의 문서 등록 예시를 제외해 통과했다.

한계: 실제 유료 Provider의 모든 모델·추론 enum 지원, 실기기/음성 보조기술 전체 인수는 미실행이다. 잘못된 값은 접수 전에 거부하고 실제 모델이 지원하지 않는 값은 Provider 실패로 표시하며 자동 재호출하지 않는다. 이번 변경의 운영 배포는 수행하지 않았다.


## R4 운영 배포·백업·사후 검증 완료 (2026-11-27)

사용자의 기존 데이터·설정 보존 배포 요청으로 실행했다. 제품 release `da34e33aeaa0a13a774ef47c8e524885c616bb9c`, 대상 `/home/totquf4171/modelnaru-git`/Compose `modelnaru-git`, 공개 주소 `https://chat.mihoservice.xyz`. 기준674dfaf/migration21에서 추가0022~0028을 적용했고 API/Web만 교체했다. PostgreSQL 컨테이너 ID·host Nginx/인증서/도메인·운영 설정은 유지했다. 아래 이전 미배포 기록은 당시 상태다.

- 사전: 제한 builder CPU1.5/RAM3GiB에서 frozen-lockfile Linux API/Web/admin build 성공. Git commit 이후 코드 전용 bundle/archive 전송 SHA256 및 baseline 검증. 최초 migration21개 Git blob 무변경 확인. 운영 secret/config는 외부로 복사하지 않았다.
- 백업: 앱 유휴 확인·maintenance lock·gateway/API/Web 중지 후 `data/backups/backup-20261126T163101Z-73a461fc` 생성 및 checksum 검증. 세트명은 UTC이며 한국시간11-27 생성이다. 전체1,668,538bytes, 폴더0700/파일0600. 별도 network-none PostgreSQL에서 **29개 기존 테이블·migration21개 복원, Provider 자격증명 복호화, ready첨부6개 존재/크기 검증** 통과. 운영 덮어쓰기 복원은 하지 않았다.
- 보존: 기준 사용자2/Provider5/모델1360/대화41/메시지199/첨부18. 기존 모든 테이블의 원래 열 전체 행 hash를 migration 직전/직후 대조해 일치했다. 원래 설정·key·`.env`/`.runtime.env`·모든 첨부파일 hash도 일치했다. 새 열만 추가됐고 과거 message/branch/모델/설정은 초기화하지 않았다. 무료 smoke 직후 핵심8테이블 재대조도 통과했다. 최종 재점검에서는 정상 새 사용 대화1개가 추가되어42대화/202메시지였다. 이 정상 사용 변경과 maintenance/session/log 변동을 되돌리지 않았다.
- 실패/수정: 최초 새 이미지의 LF SQL과 운영의 CRLF SQL21개가 checksum 불일치해 migration 적용 전 거부됐다(기존21개 유지). 줄바꿈 제외 내용 동일을 확인하고 원본 SQL 바이트를 보존하는 API 호환 layer로 해결했으며 DB checksum은 수정하지 않았다. 후속 배포 도구 build에도 이 사전 보존 검사를 추가했다. 다음 gateway Compose start가 과거 migrate 컨테이너를 재실행해 중단됐다. API/Web/DB는 정상이고 gateway만 직접 재개한 뒤 migrate 컨테이너를 새 호환 이미지로 교체해 exit0 확인했다.
- 백업 보완: 같은 의존성 문제를 막기 위해 backup.resume은 기존 앱 container ID에만 Docker start를 실행한다. Windows 단위7 중Linux전용1skip, Linux 단위7/7 및 실제 격리 Docker backup/restore 전체 회귀 통과. 실패(exit1) migrate 의존성의 StartedAt/exitcode 불변, 원래 stopped Web 유지, 원본행/관리자 verifier/키·첨부 복원, 동시잠금·dump실패복구·active/queued거부·손상검출을 검증했다. 테스트 기대값을 완화하지 않았다.
- 운영 기능: 실제 인증서/SNI를 검증하는 host Nginx TLS→gateway→API→기존DB 경로에서 임시 사용자/키없는 로컬 mock Provider로 로그인/Secure cookie·답변생성·출처저장·2모델순차비교/동일문맥/선택·검색·JSON/Markdown내보내기·질문수정/삭제를 통과했다. mock4회, 실키 유료호출0회. 수동 제목/짧은 문맥으로 실제 제목·요약 Provider 호출을 피했다. fixture 사용자/Provider/모델/대화·사용량은 생성 UUID만 제거, fixture잔재0. 보안/운영 로그는 감사 이력으로 유지했다.
- 외부 PC Edge 실제 DNS/공인 CA HTTPS: 로그인 화면1280×900 및390×844·모바일 가로 넘침 없음·pageerror0, live200/ready200/비인증 conversations401. `tmp/r4-production-login.png`, `tmp/r4-production-login-mobile.png` 캡처. 첫 harness의 Windows ESM URL 및 networkidle timeout은 file URL/실제 DOM 준비 기준으로 수정했고 최종 exit0. curl HTTPS200도 확인했다.
- 실행 API image `sha256:645773bd87901d20367e97d1649f37475c546cbb757f6e0d8e2c1608aafb573a`, Web image `sha256:c8cf51da6d89af4eb09ef532e7e590803d8c104ac84bc6bae94e672d5c639eab`. 4서비스healthy·gateway nginx -t·migration28/재실행no-op·공개HTTPS 모두 정상. 원래 이미지는 `modelnaru-r4-rollback-<api|web|migrate|admin-tool>:20261127`, private 실행기록은 `tmp/r4-deploy-20261127/state.json`에 보존한다. schema21 복구는 검증된 백업과 구버전 소스를 함께 사용해야 하며 현재DB에 구버전 API를 임의 연결하지 않는다.

완료 범위는 R4 운영 반영과 위 실제 검증이다. 자동 backup timer는 활성화하지 않았고 실Provider별 유료 인수·실기기 전체 조합·외부 백업은 수행하지 않았다. 운영 시험 자원·builder·전송/격리시험 폴더 정리 후 backup·rollback image·비공개 실행기록만 보존한다. 이 운영도구 보완은 앱 소스/의존성/설정 변경이 없어 앱 이미지를 다시 교체하지 않는다.

## R4-09 종합 회귀·운영 인계 — 검증 종료 (2026-11-27)

R4-08 필수검증/문서화/전용자원 정리 후 착수했다. 최근 전체 API271/Web36·비교/기존대화 브라우저 검증은 R4-08 결과를 재사용하고 변경·미확인 범위를 아래처럼 추가 확인했다. 모든 단계 종료 후 다음 단계로 진행했고 운영 배포/실데이터 초기화/실키 유료 호출은 수행하지 않았다.

- workspace 추가 단위시험: config15·database22·admin-cli5 통과. database 초기 환경변수 미설정 skip은 별도 PostgreSQL17+loopback tunnel에서 재실행해 **28 migration 전체 적용/재실행·제약 포함22개 통과**로 종료했다. Windows에서 제외되는 config symlink1건은 변경 없는 Linux admin-tool runtime의 실제 writeConfigAtomic로 거부/원본 바이트 보존을 별도 확인했다. 기존 skip/기대값을 변경하지 않았다. 전체 workspace typecheck 통과. 종합 자동시험은 API271+Web36+config15+database22+admin-cli5=349개 통과와 별도 Linux 검증이다.
- 관리자 N11 브라우저144캡처·292 HTTP요청 통과. Provider 이름/키/삭제 영향·커스텀 전체모델 CRUD/동기화·문자열필터·추론·이미지 checkbox/공통 설정 회귀를 검증했다. R4-08 비교16·기존대화36을 포함한 최신 브라우저196캡처,2테마/다양한 화면 폭. 제품 API/Web build·형식·lint는 R4-08 및 최종 변경 대상 검사 통과. N11 fixture 공백만 Prettier로 정렬했다.
- 발견/수정: backup.py의 ACTIVE_SQL이 queued를 세지 않아 모델 사이 대기 중 백업할 수 있었다. PLAN의 정확한 파일 범위를 추가한 후 queued를 포함하고 Linux 실제 시험을 보강했다. 새 합성 비교parent/답변/출처/job을 포함한 최신 migration28개·**33테이블**을 backup→verify→restore-check로 복구했다. 계정/Provider/모델/대화/분기/첨부/템플릿/비교/job의 전체 행 일치, 관리자 password verifier·Provider credential 복호화·config/key바이트 일치·첨부1개 복구를 확인했다. 운영 데이터는 사용하지 않았다.
- Linux 백업 단위6개 통과. 실제 실패주입 dump·checksum손상·동시유지보수·첨부processing·queued단독 거부, 원래 실행api/gateway재개·원래 정지web유지·원본DB/config/secret 보존도 통과했다. stdout/문서에 합성 비밀값도 출력하지 않았다.
- 보존 검사: HEAD의 기존 migration21개 내용 불변(작업 트리 CRLF/LF 차이는 정규화하여 비교), 추가0022~0028만 존재. package.json/lockfile/런타임config예제/Compose/tsconfig 변경 없음. 기존 작업 트리를 reset하거나 덮어쓰지 않았고 커밋/배포 없음. 관련 문서 링크는 코드블록 예시를 제외해 실제경로 확인, diff/구문/형식 검사 통과.
- 자원 정리: 전용 modelnaru-r4-final-db-20261127(label09)의 schema0 확인 후 container/anonymous volume·tunnel 제거. 백업전용 /tmp/modelnaru-r4-final-20261127-0110의 Compose container/network/volume0·restore-check container0 검증 후 정확한 임시root만 제거. 합성config/키/DB/백업도 함께 제거했다. tmp/r4-final-backup-result.json에는 restored=true/tables33/credentials verified/readyAttachments1/productionTouched=false만 보존했다.

실행: 기존 API/Web build/test/typecheck/브라우저 명령은 R4-08. 추가 `pnpm --filter @modelnaru/config --filter @modelnaru/database --filter @modelnaru/admin-cli test`, `pnpm typecheck`, 격리DB 환경에서 `pnpm --filter @modelnaru/database test`. 관리자 브라우저는 repo에서 `pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs`(MODELNARU_BROWSER_MODULE 설정). Linux의 새 /tmp/modelnaru-r4-* root에 allowlist35개 코드파일만 전송 후 `python3 scripts/test-backup.py` 및 `python3 scripts/test-backup-integration.py` 실행. 개발 PC 파일이나 실제 DB URL/키를 배포 명령으로 복사하지 않는다.

완료 범위: 요청된 R4 기능/문서/순차 검증. 운영 반영은 별도이며 README/DEPLOYMENT_RUNBOOK의 기존설치 보존 업데이트·백업/복구 절차를 인계한다. 파일 관리확장은 RAG로 보류, 분기/사용자 계정 관리확장 제외. 실제 Provider 모든조합·실사용자/실기기 인수·운영 예약 활성화를 수행했다고 주장하지 않는다.

## R4-08 두 모델 순차 비교 — 검증 종료 (2026-11-27)

담당 메인, 선행 R4-07 검증/정리 후 구현. 기준 CHAT_STATE_SPEC R4-COMPARE·PLAN 정확한 파일 계약. 운영 데이터·키/설정·기존 migration은 변경하지 않았다. 모든 Provider 응답은 무료 loopback mock이며 실키 호출 없음.

- API build 후 격리 PostgreSQL17에서 전체 Vitest64파일 **271통과/0skip**,111.95초. 일반 생성·설정/권한·모델/이미지·수정/삭제·검색/내보내기·출처 회귀 포함. API/Web typecheck, API/Web build, 변경 코드 lint(경고0), diff 검사 통과. Web8파일36통과.
- 신규 DB 시험: 남은quota1 전체rollback/2개예약, 같은키/실행사이busy, shared question/context, cancelled미전송환급, 선택필수/revision/원문·설정 보존, job7일purge후부모결과, restart2개정리. 레거시 message 경로의 비교중/선택전 거부와 이후생성중choose409 검증. 추가 guest/globalquota1rollback·2예약/환급·타인404도 통과.
- 신규 실제 HTTP 시험: 인증/CSRF·동일키 동시200/202·외부호출1개, 순차실행/공통wire와timestamp, A/B각실패·세션폐기·B중지·서버강제재시작, 미실행환급·출처DTO·선택후현재경로/export·대화모델보존 검증. 추가 text첨부공유/대기job보호/종료해제와 이미지미지원접수400·무변경, **OpenAI→Gemini 혼합protocol** canonical질문/system시각 일치까지 통과. 최종추가 HTTP1시험78.85초; extra DB1시험도 통과.
- 비교 브라우저: 실제 Edge+빌드Web,2테마×360/768/1024/1440,16캡처. 중복모델차단/취소·429초안보존·502동일키확인·새로고침복원·두상태전환·선택충돌/성공·설정보존·중지·모바일화살표탭·출처안전/외부요청0·입력창같은행 검증. 기존 R3도36캡처 회귀 통과, 콘솔오류/외부요청0. tmp/comparison-browser 및 tmp/r3-browser는 로컬 증거이며 배포물은 아니다.
- 발견/보완: 실패 message에는completed_at이 없으므로 보존job.finished_at을 경과시간에 사용. job삭제후 기록없음은null. 브라우저 fixture 작업GET 누락과 viewport 전환 직후 동기검사를 실제응답/표시대기로 보완(제품오류와 구분). 이미지 fixture는 DB가 요구하는 width/height를 갖추도록 정정. 전송버튼 줄바꿈은 제품 grid5열로 수정하고 같은행 검사로 재검증. 기존 검사를 skip하거나 기대값을 완화하지 않았다.
- 자원: 승인된 modelnaru-r4-comparison-test-20261127(label08)만 사용. 모든 시험schema0 확인 후 해당 container/anonymous volume·SSH tunnel 제거. 운영 서비스/DB/파일과 실제 설정은 접근·변경하지 않았다. 정확한 공개 endpoint/필드와보존조건은 API_SPEC/DATABASE_SCHEMA 및 CHAT_STATE_SPEC를 참조한다.

실행(C:\Users\Jae\Documents\APIchat): `pnpm --filter @modelnaru/api build`, 격리DB환경변수 설정 후 `pnpm --filter @modelnaru/api exec vitest run --silent=true`; 추가는 test/chat-comparisons-postgres.test.ts와 test/chat-comparisons-http-postgres.test.ts. `pnpm --filter @modelnaru/web test`, typecheck/build, `node test/comparison-browser.mjs`/`node test/r3-browser.mjs`(web폴더, MODELNARU_BROWSER_MODULE 설정 필요). 실제 DB URL/키는 문서에 기록하지 않는다. 운영배포/실Provider 유료 인수는 범위 밖이며 R4-09 착수 가능.

## R4-07 구조화 출처 검증 종료 (2026-11-27)

AI_INTEGRATION_SPEC R4-CITATIONS/migration0027 구현. 기존 메시지/설정을 유지하며 source envelope를 additive로 저장한다. 출처 없는 본문 URL은 추측하지 않고 임의 inline offset을 만들지 않는다.

- 전체 API **62파일268시험·skip0** 통과, `tmp/r4-citations-api-all.log`. 추가 native/호환 fragmented stream 인수1을 넣고 해당37시험 전체 통과(`tmp/r4-citations-stream.log`), 총 현행269시험. Web **8파일36시험**, API/Web 타입/build·변경 lint/format/diff 통과.
- 새 정규화2시험: OpenAI delta annotations·Anthropic delta/start citations·Gemini grounding web, 한글/emoji·없는/중복/손상metadata·위험 scheme/userinfo/control·24개/16KiB 상한. 추가 stream 시험은3protocol의 실제 SSE byte 분할→본문/출처/done 전달을 확인했다.
- 실DB 새1: migration0027 적용 전후 기존 메시지 row/대화 설정·수정시각 보존, detail/export·guest/타인·잘못된 JSON shape 거부·삭제 후 현재경로 제외/원본 출처 유지. 기존 job 시험에 source commit revision4/동시terminal 보존/완료후갱신거부/restart·미실행quota환급/서비스 state와GET 동일/재생성 빈 출처 격리를 추가해 통과.
- 실제 HTTP mock wire annotations→job/message저장→JSONexport source 동일 검증. 기존 SSE/권한/부분 실패/취소 회귀 통과. Web 단위는 source state 중복/revision/terminal 유지·unsafe URL 거부를 확인했다.
- 브라우저 **36캡처133요청 errors0/external0**, `tmp/r3-browser/result.json`. 출처 state 수신→reload GET복원→terminal·답변별 출처/없음 격리·HTML처럼 생긴 제목을 literal text로 표시·안전 링크 속성·2테마390/1440·내보내기JSON출처 포함. dark390 육안 확인. 초기 fixture는 취소 답변에서 원본 출처를 찾았으므로 실제 이전 답변 전환을 넣어 검사했다. 초기 job state 개수 가정도 구독 전에 발생한 streaming state 대신 실제 citation payload를 직접 검증하도록 수정했다.
- DB name/label07·잔여 schema0 확인 후 자체 DB/volume/SSH tunnel 정리. 운영 migration/배포와 실키 Provider 호출은 미실행이다.

추가 보완: R4-08 코드 착수 전 경로 검토에서 chats.controller의 publicJob whitelist가 citations를 누락한 것을 발견했다. repository/브라우저 mock 검증만으로 실제 공개 DTO 복원을 보장하지 못한 검증 공백이다. 공개 GET·동일키 재응답에 citations를 추가하고 API build 후 실제 HTTP GET/동일키 응답과 controller **12시험 재통과**(`tmp/r4-citations-dto.log`,91.93초), 타입/lint/format/diff 통과. 별도07dto DB/schema0 확인과 container/volume/tunnel 정리 완료.

R4-07 보완 검증까지 종료한 후 R4-08 두 모델 비교 착수 가능.


## R4-06 대화 내보내기 검증 종료 (2026-11-27)

CHAT_STATE_SPEC R4-EXPORT 구현. 현재 선택 경로 전체를 repeatable-read 읽기 전용 snapshot과 필드 whitelist로 Markdown/JSON 직렬화한다. 기존 데이터·설정·DB schema·의존성은 변경하지 않았다.

- API build 후 전체 **60파일265시험 통과·skip0**, `tmp/r4-export-api-all.log`. Web **8파일35시험**, API/Web 타입/build·변경 lint·format/diff 통과.
- 새 단위2/실DB1: 한글/경로·header 제어문자 파일명, 옵션/배열 거부, JSON 원문 보존·미완성 코드 fence의 blockquote 격리, prompt opt-in·최종16MiB 상한. 120메시지/failed/cancelled/만료 첨부와 공유참조·사용자/guest 격리·원본 row/대화 수정시각 무변경·본문8MiB/10000메시지 상한·nested 삭제 이후50→0 경로/원본10001 유지·abort 확인. 초기 fixture의 완료시각 제약/SQL 문자열 escape와 타입을 수정했고 제품 기대값은 완화하지 않았다.
- 실제 HTTP: 인증401·타인404·잘못된 형식400·생성 중409·no-store/nosniff/attachment·수정된 현재 경로만 JSON 반환·Markdown prompt opt-in 통과.
- 브라우저 **32캡처120요청, errors0/external0**, `tmp/r3-browser/result.json`. 실제 JSON/Markdown 다운로드·한글 파일명·UI 최근 메시지와 별개120개·prompt 기본 제외/체크 포함·취소와2테마390/1440·기존 회귀 통과. `tmp/r3-browser/export.json`, `export.md`, dark390 캡처 육안 확인.
- 이름/label06·잔여 schema0 확인 후 자체 DB/volume/SSH tunnel 정리. 운영 배포·실계정/실기기·Provider 호출은 미실행이다.

R4-06 검증 종료 후 R4-07 착수 가능.


## R4-05 현재 경로 본문 검색 검증 종료 (2026-11-26)

CHAT_STATE_SPEC R4-SEARCH 구현. 별도 검색/원문 조회는 read-only이며 기존 제목 검색·데이터/설정·schema/의존성을 유지한다.

- API build 후 전체 **58파일262시험 통과·skip0**, `tmp/r4-search-api-all.log`. Web **8파일35시험**, API/Web 타입/build·변경 lint/format/diff 통과.
- 새 단위2건: Unicode NFC/literal·잘못된 query/page/배열/control 거부, microsecond cursor 보존/owner-query binding·malformed/날짜 검증. 초기 시험은 HttpException의 일반 message 대신 실제 response.error.code/status를 확인하도록 고쳤다.
- 실제 DB 인수1:10002메시지로3페이지150결과 정확한 순서·중복0(동일 밀리초에 다른 microsecond), 타인/guest 격리·literal %/_/역슬래시·긴 한글 본문snippet240자·최근50개 밖 원문전체/주변21개·중첩 삭제 후 결과와 오래된 context404·원래 메시지10000개 보존 확인. 최초 원문 조회가3초 timeout이었다. target을 materialized visible에서 다시 찾던 CTE를 원본 messages PK 조회로 바꿔 중복 계산을 제거하고 같은3초 상한으로 통과했다.
- 최종 전체 회귀 중 성능 **10002메시지·5회142/176/135/155/182ms, 중앙155ms·최대182ms**(SSH loopback/0.5CPU 격리 PostgreSQL, 실제 운영 성능 보증 아님), `tmp/r4-search-performance.json`. 첫 개별 재검증은 중앙244ms/최대245ms였다.
- 실제 HTTP: 인증401/잘못된 입력400·타인 결과0/원문404·no-store·수정 후 새 본문 검색·현재 경로 삭제 후 결과0/context404 확인. 기존 HTTP/SSE·변경 경로 회귀 포함.
- 브라우저 **28캡처118요청·errors0/external0**, `tmp/r3-browser/result.json`. 빈 결과/시간 오류/부분 문자열·특수문자 literal 표시/추가 페이지/원문 위치 초점·읽기 전용/branch 무변경/현재 대화 이동·2테마390/1440와 기존 메시지/템플릿 회귀 통과. 초기 새로고침 직후 sidebar 상태 검사 경합은 첫 화면 완료 후 aria-expanded를 확인하도록 수정. 상태 한글화·카드 왼쪽 정렬 보완 후 build→브라우저 재실행 통과, dark390 육안 확인.
- label05/name·잔여 schema0 확인 후 자체 DB/volume/SSH tunnel 정리. 운영 서비스/실계정/실기기·Provider 호출은 미실행이다.

R4-05 필수 검증 종료. 다음은 R4-06 대화 내보내기다.

## R4-04 사용자 메시지 수정·삭제·외부 아이콘 검증 종료 (2026-11-26)

CHAT_STATE_SPEC R4-MESSAGE/migration0026 구현. 수정은 원문 보존 새 turn job, 삭제는 현재 경로의 해당 질문·이후 제거다. 원래 메시지·설정·사용량·다른 경로·첨부 파일/수명을 유지하며 새 links/view로 첨부를 공유한다. 이전 active branch만 archive한다.

- API build 후 최종 전체 **56파일259시험 통과·skip0**, `tmp/r4-message-api-final.log`. Web **8파일35시험**, API/Web 타입·build와 변경 파일 lint/format/diff 통과.
- 새 실제 DB 인수1: 원문 두 턴→재생성 중첩 경로에서 첫 질문 수정 후 문맥은 수정 질문/공유 첨부만 포함, 다른 후속 질문 누출0. 원래 messages/usage row 동일·attachment/storage/수명 동일·links1·재생성에서도 공유텍스트 유지, archive 활성화 거부·같은 내용 수정 전체 rollback·동일 key 재사용1job·busy/revision/타인 거부 확인. 중첩경로 삭제 후 GET와 다음 일반 요청에 이전 내용0, cleanup 큐0 확인.
- 실제 HTTP harness 추가: 원래 질문/답변을 로컬 Provider로 생성한 뒤 edit-jobs202/재시도200·물리 호출1, 원문/옛답변이 새 wire에 없음, edit/delete 타인404·CSRF403·no-store·활성 중409·삭제204/반복409·원문 row 보존 확인. 기존 SSE/재접속/취소/재시작/보조 호출 회귀 유지.
- 최초 전체 실행은55파일258통과/이미지 migration 시험1실패였다. 해당 시험이0025까지만 준비한 뒤 현행 repository를 호출해0026 열이 없었다.0025 전후 원본 비교를 그대로 유지하고 이후 현행 migration도 적용하도록 harness를 보완하여 최종259 통과. 새 DB 시험의 RowList any 반환은 ID를 명시 문자열로 변환해 lint 해결. 기대값 완화/skip 없음.
- 브라우저 **24캡처109요청·errors0/external0**, `tmp/r3-browser/result.json`. 사용자 bubble 밖 하단 우측 수정/삭제/복사44px 좌표·순서, 두 테마360/768/1024/1440·키보드·생성 중 비활성, 편집 원문/취소/실패 초안/성공/재접속, 삭제 취소/실패/성공/빈 경로 확인. AI 복사/탐색/재생성·템플릿/게스트/관리자 기존 회귀 통과. 오류 toast는 텍스트+버튼을 포함하므로 exact-text 대신 alert의 실제 오류 내용을 검증하도록 고쳤다. 편집창/버튼 테마와 남은 마지막 답변 재생성 조건 보완 후 build→브라우저 재실행 통과. dark360 일반/편집 화면 육안 확인.
- 자체 시험 DB label04/name·잔여 schema0 확인 후 DB/volume/SSH tunnel 정리. 기존 마이그레이션 checksum·실제 데이터/설정·운영 서비스/Provider 실호출은 변경하지 않았다. R4-05/06 현재 경로 검색/export에서 수정·삭제 반영을 추가 검증한다.

R4-04 필수 검증 종료. 다음은 R4-05 본문 검색이다.

## R4-03I 대화 공통 이미지 예약값 검증 종료 (2026-11-26)

계약 AI_INTEGRATION_SPEC R4-IMAGE, migration0025. 기존 모델값은 유지하고 새 대화 열·job snapshot만 추가했다. 기존 대화 이행 시 timestamp trigger를 동일 transaction 안에서 잠시 비활성/복원하여 원래 수정 시각과 정렬을 보존했다.

- API build 완료 후 전체 **55파일258시험 통과·skip0**, `tmp/r4-image-api-all.log`. Web **8파일35시험**, API/Web 타입·build·변경 파일 lint/포맷·diff 통과. 관련 단위4파일25시험 선행 통과.
- 새 격리 DB 인수1건: 여러 모델값2048/16384/null을 준비하고0025 적용 전후 대화의 새 열 외 모든 필드·모델 전체 row 동일, 이전 대화16384/새 기본4096 확인. capability는 null 모델값에서도 직접 활성화. 대화 저장/GET·모델 전환·소유권/revision 거부·활성 job409·guest·템플릿 미지정 유지/명시 적용·일반12288/재생성4096 snapshot과 이전 snapshot 유지 확인. 단위에서 이미지0/1/여러장·legacy 모델값 무시·큰 값 문맥 부족·null/소수/범위 밖 거부 확인. 기존 첨부/실제 HTTP 회귀도 전체258에 포함했다.
- 관리자 브라우저 **144캡처292요청**, 모델 토큰 폼 없음·null 상태 직접 체크·저장실패 원복/성공·새로고침 보존·기존 관리자 회귀 통과. 초기 실패 인수에서 Playwright check()가 체크 상태 유지를 기대해 원복을 실패로 판정한 것을 click 후 명시적 원복 검증으로 수정했다. 제품 동작 변경 없이 재실행 통과. `tmp/ui-feedback/n11/result.json`, errors0/external0.
- 사용자 브라우저 **16캡처88요청**, 공통 이미지값4096→8192 저장·새로고침 복원·두 테마390/1440 화면·기존 템플릿/재생성/게스트 회귀 통과. `tmp/r3-browser/result.json`, errors0/external0. dark390 설정과 관리자 checkbox 화면 육안 확인.
- 자체 시험 DB label03I/name·잔여 schema0 확인 후 DB/volume/SSH tunnel 정리. 실계정/실기기/Provider 호출·운영 배포는 미실행. R4-08에서 두 모델 비교 통합을 추가 검증한다.

R4-03I 필수 검증 종료. 다음은 R4-04 사용자 메시지 수정·삭제·복사다.

## R4-03 모델 추론량 검증 종료 (2026-11-26)

AI_INTEGRATION_SPEC R4-REASONING과 migration0024 구현. 기존 nullable 자동 정책·데이터/설정/credential·migration checksum을 보존하고 실제 Provider/운영은 변경하지 않았다.

- API build 이후 전체 **54파일256시험 통과·skip0**, `tmp/r4-reasoning-api-all.log`. Web **8파일35시험 통과**. API/Web 타입·build·변경 파일 lint/포맷·diff 검사 통과.
- 공통 policy/builder fixture: 별칭 OpenAI effort/none/출력 필드·sampling·verbosity 보존, Gemini level/budget0 배타, Claude adaptive/manual/출력 경계·미설정 미전송·알 수 없는 필드/protocol 거부. 실제 HTTP mock의 wire body와 job reasoning snapshot, 활성 중 설정409·CSRF/권한·사용자 allowed policy 확인.
- 별도 PostgreSQL: migration 이전 행 보존·sync override 유지·대화/게스트/요약/템플릿 전달·유효하지 않은 템플릿값 제외·model xmin 충돌 시 job 미접수·설정 복원 후 snapshot 유지 통과. 초기 fixture의 guest 테이블명/preview 응답명/타입을 실제 계약에 맞춰 수정한 뒤 전체 통과했으며 기대값 완화나 skip 없음.
- 관리자 브라우저 **144캡처294요청**, 추론 방식/옵션/출력 필드 저장·실패 초안 유지·복원 및 기존 관리자 회귀 통과. 모바일 육안 확인에서 checkbox/name 정렬 문제를 수정하고 build→144캡처 재실행 통과. `tmp/ui-feedback/n11/result.json`, errors0/external0.
- 사용자 브라우저 **12캡처86요청**, 대화 설정의 미설정·명시 none 저장→새로고침 복원→high 변경과 기존 템플릿/재생성/게스트 회귀 통과. `tmp/r3-browser/result.json`, errors0/external0. 최초 관리자 selector가 새 details와 중복되거나 접근성 이름이 부정확한 실패는 정확한 panel selector/aria-label로 해결했다.
- label03/name 확인 및 잔여 schema0 확인 후 자체 격리 DB·익명 volume·SSH tunnel 정리. 외부 Provider 인증·실기기·운영 배포는 미실행이며 fixture를 공급자 실지원 보증으로 해석하지 않는다.

R4-03 필수 검증 종료. 다음은 R4-03I 대화 공통 이미지 토큰이다.

## R4-02M 커스텀 전체 모델 CRUD·필터 검증 종료 (2026-11-26)

계약 PROVIDER_REGISTRATION_SPEC R4-MODEL, migration0023과 custom manual/discovered CRUD·동기화 제외/override·내장/커스텀 literal 검색을 구현했다. 기존 SQL/실제 데이터·설정·운영은 변경하지 않았다.

- API 빌드 완료 후 전체 회귀 **53파일/251시험 통과·skip0·exit0**, `tmp/r4-model-api-final.log`. Web 단위 **8파일/34시험 통과**. API/Web 타입·build, 변경 파일 lint/포맷·diff 검증 통과.
- 별도 PostgreSQL: 기존 모델 row를0023 직전에 만들고 신규2필드 외 모든 값의 동일성 확인. custom 조회/수동 CRUD·중복 ID rollback·활성 호출409·이름/한도/가용성 sync 보존·rename 전ID/삭제 ID 재발견 제외·동일 ID 명시 재등록 새UUID·builtin403·삭제반복/새 호출 차단 통과. 대화 기본UUID·메시지/usage row·권한/즐겨찾기 보존, summary/title/template 모델만 해제·나머지 설정/버전 유지 확인. 실제 DB lock 대기를 관측한 뒤 삭제를 commit하여 대기하던 호출의404와 등록 잔재0 확인.
- 초기 신규 시험은 PostgreSQL bigint의 문자열 `"2"` 반환을 number로 기대해 실패했고 실제 타입으로 수정했다. 최초 전체 회귀는 빌드와 병행하여 dist 서버를 시작한 HTTP sync1건이500이었다. 기존 빌드를 읽는 harness임을 확인하고 빌드를 완료한 뒤 같은 HTTP/DB 시험2건 및 전체251건을 다시 실행해 통과했다. 제품 기대값 완화/skip 없음.
- 브라우저 **140캡처·292 HTTP 요청·errors0·external0**, `tmp/ui-feedback/n11/result.json`. 편집 실패 초안/성공, 조회 모델 편집, 삭제 취소/활성오류/성공, builtin 편집/삭제 버튼 없음, gp/GP/앞뒤공백/한글/대괄호/%/빈값/빈결과와 접기 검색어 보존·검색 중 요청0 통과. 390/1440·라이트/다크 검색/편집 캡처를 추가했고 dark390 폼을 육안 확인했다. 기존320~1440 관리자 회귀도 통과.
- 실제 HTTP 추가 인수1건 통과: 새 모델 생성/수정/삭제204·반복204·삭제후PATCH404, 일반 사용자403·잘못된 CSRF403·no-store 확인(`tmp/r4-model-http-permissions.log`). 변경 시험 lint/format 통과. label/name이 일치하는 시험 DB의 잔여 schema0 확인 후 자체 컨테이너·익명 volume과 SSH tunnel 정리 완료. 운영 배포/실계정/실기기/실제 Provider 호출은 범위 밖이다.

R4-02M 필수 검증 종료. 다음은 R4-03 모델 추론량 설정이다.

후속 타입 보완: 추가 HTTP 권한 시험의 DELETE RequestInit에 body:undefined를 전달한2곳이 exactOptionalPropertyTypes 검사에서 발견됐다. 미설정 body를 생략하도록 시험 호출만 수정하여 API typecheck/lint를 재확인했다. 해당 HTTP 실행 결과와 제품 동작은 동일하며, 이후 모든 추가 시험 변경 후에도 타입 검사를 종료 조건에 포함한다.

## R4-02 Provider 수정·삭제 검증 종료 (2026-11-26)

내장/커스텀 공통 이름·키 편집, 영향 확인 후 tombstone 삭제와 credential 폐기, 실제 채팅/요약/제목/진단/동기화 호출 등록을 구현했다. migration0022는 추가형이며 기존 SQL checksum·운영 설정·데이터를 변경하지 않았다. 단일 API 인스턴스가 호출 등록 복구의 전제다. API/DB/보존 계약은 PROVIDER_REGISTRATION_SPEC R4-PROVIDER를 따른다.

- 최종 전체 API: `MODELNARU_TEST_DATABASE_URL`을 SSH로 연결한 별도 loopback 시험 DB로 지정하고 `pnpm --filter @modelnaru/api exec vitest run --silent=true` 실행. **52파일/248시험 통과·skip0·exit0**, 로그 `tmp/r4-api-final.log`. 테스트마다 임시 schema를 생성·삭제하며 운영 DB와 연결하지 않았다. 비밀값이나 실제 Provider 호출은 사용하지 않았다.
- 새 DB 인수: 활성 호출 중 key/delete 거부와 원래 key/name 유지, duplicate-name 전체 rollback, 삭제/호출 시작 경합, custom stale-version 거부, 재시작의 호출 잔재 정리, 삭제 재시도 감사1건, credential3필드/hintNULL·목록 제거·이름 재사용/새UUID 통과. 대화/메시지·사용량 원문 row, 선택 model UUID·권한·즐겨찾기 보존 및 제목/요약/추천 template 모델 해제·template 나머지 설정 유지 확인.
- 최초 관련 단위9건과 전체 DB 회귀 N08은 이전 resolve-only fixture 때문에 실패했다. 실제 호출의 acquire/finally release를 검증하는 fixture로 갱신한 뒤 기존 기대값을 유지하여 재검사했다. N08은 실제 DB 호출 등록을 사용한다. 최종 전체248통과 결과가 이전 실패를 대체한다.
- API typecheck/build, Web Next build(타입 포함), 변경 TS/TSX/mjs lint/포맷 통과. 신규 migration 외 기존 SQL 변경 없음. Windows symlink와 loopback 접근은 허용된 실행 권한에서 검증했다.
- N11 browser: 기존 tsx로 실행(`pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs`, 기존 Playwright module 환경변수 사용), **132캡처·287 HTTP 요청**, 내장 키 교체/빈 키 유지·key input 비움, 커스텀 편집, 삭제 취소/사용 중 오류/성공·목록 보존/제거와 기존 관리자 인수 통과. `tmp/ui-feedback/n11/result.json`, dark390 Provider 화면 육안 확인. 최초 순수 Node 실행은 TypeScript 내부 .js import를 해석하지 못했고 기존 tsx 로더로 실행하여 해결했다. 의존성 추가 없음.
- 시험 DB의 잔재 schema0 확인 후 label/이름이 일치하는 자체 컨테이너·volume만 제거했고 PC의 해당 SSH tunnel도 종료했다. 운영 서비스·예약·실계정/모바일 실기기·실키 호출은 미변경/미실행이다.

R4-02 필수 검증 종료. 다음 단계는 R4-02M 커스텀 전체 모델 CRUD/목록 필터다.

## R4-01 백업·격리 복구 검증 종료 (2026-11-26)

신규 stdlib Python 도구와 bin 명령(backup/status/verify/restore-check), maintenance flock, 선택적 systemd 템플릿을 구현했다. DB/API/설정 schema와 의존성은 변경하지 않았다. 실제 운영 설정/데이터/서비스/예약은 변경하지 않았다. 최초 원격 코드 전송은 자동 승인 검토에서 명시적 전송 승인 부족으로 거절됐고, 사용자가 목적지와 code-only payload의 전송 및 격리 검증을 승인한 뒤 진행했다.

- Windows `python scripts/test-backup.py`:5통과/Unix1skip. 승인된 Linux에서는6/6통과(손상/누락/추가 파일/경로·symlink 거부, 보관, 동시 잠금, 공간 부족, 실패 시 원래 서비스 재개). `sh -n bin/modelnaru` 통과.
- 기존 image를 읽기 전용으로 사용한 `/tmp/modelnaru-r4-*` fixture에서 migration21개를 새 PostgreSQL에 적용했다. 첫 실제 backup은 inactive tools profile 누락으로 admin image 조회 실패. `--profile tools config`로 수정 후 재검증했다. 실패 상태는 완료 세트로 표시하지 않았다.
- 실제 PostgreSQL 복원29테이블, migration checksum/행 수와 계정·session·Provider·모델·대화·분기·메시지·첨부·템플릿 원문 row 비교 통과. Provider AES-GCM credential 복호화, 관리자 hash의 password verify, ready 첨부1개 존재/크기, config/key byte 보존 통과. 사용한 비밀번호/키는 생성한 fixture 값이며 출력하지 않았다.
- 실제 dump 실패 주입 후 원래 api/gateway만 재개·기존 중지 web 유지·마지막 정상 세트 보존·partial 표시 통과. 활성 첨부 처리 거부, 동시 backup/stop 거부, 손상 checksum/restore 거부, 원본 DB container/config/secrets 보존 통과.
- 최종 파일(실행 image ID 기록·완료 rename fsync 포함)로 CLI create/verify/restore-check 재실행 통과. systemd 템플릿은 임시 경로/사용자로 치환하여 `systemd-analyze verify` 통과했으며 설치/활성화하지 않았다. 자체 Compose 프로젝트/복구 컨테이너·volume 및 임시 폴더3개/전송 archive 제거 확인.
- 추가 문서 로컬 링크12개 존재와 `git diff --check` 통과. 제품 API/Web는 이 단계 변경이 없어 R4-00 타입/빌드/브라우저 기준선을 유지한다. 외부 백업, 운영 덮어쓰기 복구, 운영 예약 활성화, 실계정 로그인과 실Provider 호출은 이 단계 범위 밖이다.

R4-01 필수 검증을 종료했으므로 R4-02 착수가 가능하다. 이 시험의 mock 앱 프로세스 재개 검사를 실제 운영 장애 복구나 새 릴리스 migration 호환성 검증으로 확대 해석하지 않는다.

## R4-00 기준선 검증 종료 (2026-11-26)

기준 HEAD `674dfafdadab890dacc2f1a1a1e867a57ffc97bc`와 기존 계획 문서/이미지를 보존했다. Node24.19.0/pnpm11.25.0, Windows 환경. config15/DB21/admin CLI5/Web34/API238, 합계313 통과. config Unix 권한1·DB integration1·API DB fixture7은 환경 조건에 따라 skip9. 실제 DB 통과로 표시하지 않으며 R4-01 격리 복구 환경에서 이어 검증한다.

최초 `pnpm test`는 API의 loopback/private interface HTTP 시험3건이 sandbox EACCES로 실패했다. 권한 범위를 조정한 API 재시험은238 통과/7 skip, exit0. `pnpm typecheck`, `pnpm lint` exit0. `pnpm build`의 비Web4패키지 통과 후 Windows standalone symlink EPERM으로 Web 실패, 권한 조정 후 `pnpm --filter @modelnaru/web build` exit0. 테스트 기대값·제품 코드·의존성 변경 없음.

R3 브라우저 첫 실행에서 computed justifyContent가 `flow-end`로 반환돼 문자열 비교 실패. 동일 화면의 실제 각 버튼 줄 오른쪽 좌표가 content box 끝과1px 미만으로 정렬되는지 검사하도록 harness만 보완했다. 변경 mjs lint/포맷 통과, Edge fixture 재실행 exit0: `tmp/r3-browser/result.json`,12캡처·78요청·pageerror0·외부요청0. 이 시험은 실계정/실Provider/실기기 인수가 아니다.

로컬 Docker/WSL distro는 없으나 SSH 별칭 서버에서 Docker/Python3 존재를 읽기 전용으로 확인했다. 운영 서비스를 변경하지 않았으며 R4-01 시험은 별도 임시 경로/프로젝트의 synthetic fixture로 수행한다. README/SPEC_STATUS의 현재 상태와 과거 이력을 구분하고 순차 gate를 문서화했다.

## R4-P CRUD 후속 계획 검증 (2026-11-26)

사용자 선택: 커스텀 Provider의 전체 모델(조회 모델 포함) CRUD, 모델 목록 문자열 필터, 대화별 공통 이미지 토큰/모델 checkbox, 사용자 메시지 수정·삭제·복사 아이콘. 파일 관리 확장은 RAG로 보류, 분기/사용자 계정 관리 확장은 제외한다. 기존 계획 단계이며 구현 시험이 아니다.

- 정적 확인: `providers.repository.ts` upsert가 조회 모델 이름/한도를 갱신하므로 override·삭제 상태 유지 설계가 필요함. `provider-manager.tsx`는 이미지 토큰 null일 때 checkbox를 막고 `context-budget.ts`는 모델 토큰을 직접 참조하므로 대화 저장/서버 예산 전환이 필요함.
- root의 Node 내장 fs/assert 읽기 전용 검사 exit 0: 요구 ID 13개 중복/누락 없음, 구현 후보 경로 109개와 추가 로컬 링크 11개 존재, 제품 파일 diff 없음. `git diff --check` exit 0. 앞선 R4-P의 요구 9개/경로 78개는 후속 보강 전 결과다.
- 제품 코드·migration·설정·의존성·서버·이미지 원본 변경 없음. 실제 Provider·API/DB·브라우저·단위시험은 실행하지 않았다. 수정/삭제 의미와 이미지 값 전환의 미결정은 REFACTOR_V4 §6에 유지한다.

## R4-P 계획 문서 검증 (2026-11-26)

적용: 기준 HEAD `674dfafdadab890dacc2f1a1a1e867a57ffc97bc` 위의 문서·사용자 이미지 변경만 해당. 사용자는 계획 정리만 요청했다. 요구/설계 제안은 REFACTOR_V4, 정확한 변경 허용 범위는 IMPLEMENTATION_PLAN R4-P를 따른다.

- 정적 조사: Provider 편집·DELETE/API key 분기, 모델 파라미터 정책·wire builder, 본문 검색/출처 공통 event 부재, 복사 DOM 위치와 배포 CLI를 확인했다. 이 조사는 제품 실행 시험이나 운영 재검증이 아니다.
- 원본 이미지 육안 확인 후 `design/refactor-v4/user-copy-before.png`로 정확 복사. 원본/사본 SHA256 모두 `1FCFD6385490BD29ED3E60C2C5B54ACD3CC9352214A3105C71D28E587805FF7A`로 일치한다.
- 문서 검증: root에서 Node 내장 `fs`/`assert`와 `git diff`/`git ls-files`를 사용하는 읽기 전용 검사 exit 0. 변경 9개 파일이 허용 목록과 일치, 요구 ID 9개, 추가한 로컬 링크 11개와 제품/시험 후보 경로 78개 존재, 제품 파일 불변 확인. 최초 검사는 계획에 혼입된 다른 언어의 불필요한 문장으로 실패했으며 해당 문장을 제거한 뒤 같은 조건으로 재검사했다. `git diff --check` exit 0. Git의 기존 AGENTS 줄바꿈 변환 안내만 있으며 공백 오류 없음.
- 미실행: 제품 단위/통합/build/브라우저/실DB 시험, 실제 계정/Provider/모바일 인수, 운영 접속·백업·복구·스케줄 활성화·배포. 기존 R3 통과 수를 R4 시험 결과로 사용하지 않는다.

## 템플릿 헤더 순서 운영 검증 완료 (2026-11-05)

제품3677af64e65ffddeefcd9bd800c10eda8a751d3e 운영 Web-only 반영 완료. 제한 builder(CPU1.5/RAM3GiB) Linux build/타입 검사 통과. 실행 Web image는 sha256:bd5e6a22a2e05dd58da2238be5f8b66bf8b2e33a6df292825ee615c541756f3e. 준비/교체 직전 active job0, API/DB container ID 및 config/secrets/.runtime.env hash 불변. nginx 검사/reload·health·4서비스 healthy 확인. 임시 builder 제거, 이전 Web 복구 태그 modelnaru-r3-header-rollback-web 보존.

외부 Edge 검사 exit0: live/ready200, 비인증 template API401, 배포 JS에서 CHAT PRESETS의 새 템플릿→새로고침 순서 확인, 기존 R3 CSS/문구 확인. 로그인 화면1440/360 캡처2개·모바일 overflow 없음·pageerror0(tmp/r3-header-live). 인증된 관리자 화면 조작과 유료 Provider 호출은 실행하지 않았다. 사용자는 관리자 템플릿에서 새 템플릿 왼쪽/새로고침 오른쪽 및 각 버튼 동작을 확인한다. 아래 로컬 미배포 표기는 배포 전 기록이다.

## 템플릿 헤더 순서 정정 검증 (2026-11-05)

새 템플릿 왼쪽/새로고침 오른쪽 DOM 순서 및 각 onClick/disabled 조건 보존 정적 검사 통과. 변경 TSX/mjs lint·diff 검사 exit0. 기존 브라우저 인수의 기대 순서를 사용자 정정에 맞춰 갱신했다. 단순 버튼 순서 변경으로 전체 build/브라우저는 재실행하지 않았고 운영 미반영이다.

## 템플릿 카드·대화 버튼 운영 적용 (2026-11-05)

제품594a013df8d5f699a6805f3700d1cd3c8765bc9a commit/push·clean 서버 ff-only 완료. 준비와 Web 교체 직전 active job0 확인. CPU1.5/RAM3GiB frozen-lockfile Linux Web build(타입 포함) 통과. 실행 Web image sha256:544a7c3f248f0af27ac6b7376dad2579654986f27f5e5f4870db8d18f4e9d5a8. 이전 Web 복구 태그 modelnaru-r3-actions-rollback-web 보존, 임시 buildx 제거. API/DB container ID 및 config/secrets/.runtime.env hash 불변,4서비스 healthy, nginx -t/reload·서버 HTTPS ready 정상. 외부 Edge에서 live/ready200·비인증 template API401·로그인1440/360 화면/overflow 없음/pageerror0, 새로운 template-list row-actions/message-actions CSS 및 상태 변경 UI 번들 확인(exit0, tmp/r3-actions-live). 실계정 기능 테스트와 유료 Provider 호출은 미실행이며 사용자가 직접 테스트 예정이다. 확인 항목은 템플릿 toggle/편집 초안 보존·카드 버튼 색상/우측 정렬, 사용자 복사 우측 하단, AI 복사 아래 탐색/재생성·복사 성공/실패·모바일 배치다. 기존 대화·설정·Provider 키를 초기화하지 않았다.

## 대화 버튼 배치 로컬 완료 (2026-11-05)

Web build(타입 포함), 변경 TSX/mjs lint, 최종 R3 browser exit0. 라이트/다크 각각360/768/1024/1440에서 사용자·AI 복사 버튼이 본문 오른쪽에1px 이내 정렬, AI 탐색이 복사 아래, 재생성 오른쪽=복사 오른쪽, 탐색/재생성 같은 줄·간격13px 이하 검사. 기존 복사 Clipboard 성공/실패·재생성/취소·템플릿 적용·관리자 toggle/초안 보존 인수 유지. 최초 viewport 전환 직후0크기 측정으로 실패하여2 animation frame 및 visible 대기 후 재검증 통과; 기준값 완화 없음.12캡처, 모바일 dark 육안 확인. API/실운영/유료 생성 변경·검증 없음.

## 대화 버튼 배치 시안 (2026-11-05, 제품 미적용)

관리자 템플릿 최종 재빌드 및 R3 browser exit0(10캡처/77요청/pageerror0/외부요청0). 모바일 row-actions flex-end와 초안 보존 포함. 이어서 별도 메시지 버튼 HTML 시안은 Edge1380px dark/light PNG2개 생성, 데스크톱/모바일 시안 모두 AI 복사 오른쪽과 재생성 오른쪽1px 이내 일치·탐색 줄이 복사 아래 배치됨 확인.390px 페이지 overflow 없음. 가상 데이터·시안이며 운영/제품 메시지 버튼 배치를 검증한 것은 아니다.

## 템플릿 목록 카드 관리 보완 (2026-11-05)

템플릿 관리 Web build/타입 및 변경 TSX·브라우저 harness lint 통과. 로컬 R3 browser에서 활성→비활성→활성 전환, badge/action 이름과 공개 checkbox 반영, 저장 전 설명 초안 보존, 저장된 settings 불변, 헤더 새로고침/새 템플릿 순서, danger-button과360px overflow 없음 확인. 최초 모바일 캡처에서 공통 row-actions의 왼쪽 정렬을 발견해 템플릿 전용 우측 정렬 보완 후 재검증했다. 기존 R3 적용/재생성/복사 인수도 유지한다. API/실운영/유료 호출은 재실행하지 않았다.

## R3 UI 후속 운영 배포 검증 완료 (2026-11-05)

- 배포 제품 ccb10da3ae4f71002b5c13f5ff47b4cf762c22bb, clean 서버 ff-only. Web만 배포했으며 API는 a087c3f 유지. Dockerfile 공통 build stage에서 컴파일되지만 실행 API/migrate/admin image는 교체하지 않았다. builder CPU1.5/RAM3GiB·frozen-lockfile Linux build exit0.
- 준비/교체 전 active job0 확인. 이전 Web은 modelnaru-r3-ui-rollback-web 태그로 보존. data/config/secrets를 변경하지 않는 Web-only 배포로 신규 DB backup/migration은 실행하지 않았으며 기존 R3 backup은 유지한다. 보존 판정은 서버 tmp/r3-ui-ccb10da/state.json(0600, 상위0700)에 기록했다. API/PostgreSQL container ID 및 config/secrets/.runtime.env hash 불변.
- Web up --no-deps --no-build --force-recreate --wait, nginx -t/reload, health 통과.4개 서비스 healthy. 실행 Web image sha256:35ab51a1ea3df86600e84e872459c98ddafcbe966d0bb051b2ce437b6a04027e. 임시 buildx 제거 완료. 배포 실패/rollback 없음.
- 외부 PC Edge에서 실제 DNS/공인 HTTPS live/ready200, 사용자·관리자 template GET 비인증401. 새 CSS의 template-dialog-actions/composer-template-button 및 실행 JS 번들의 미리보기 닫기/기본값으로 되돌릴 항목/기존 값 유지 문구 확인. 로그인 표시/1440·360캡처/모바일 overflow 없음/pageerror0. tmp/r3-ui-live/result.json과 캡처2개, 검사 exit0. 서버 SNI/CA 검증 HTTPS ready도 정상.
- 실제 인증된 관리자/사용자/게스트 동작은 기존 로컬 R3 fixture(미리보기 token·직접 적용·미지원 확인·버튼 정렬·A안2테마4폭 포함) 근거를 유지한다. 운영 계정을 생성·수정하거나 인증정보를 읽지 않았으며 실계정/휴대폰·유료 Provider 생성은 아래 운영 인수 체크리스트의 대기 상태다. 배포 자산 확인을 실제 로그인 기능 검증으로 바꾸어 기록하지 않는다.

## R3 UI 후속 운영 인수 체크리스트 (2026-11-05)

배포 smoke와 실제 로그인 후 기능 인수를 구분한다. 아래 기능은 로컬 fixture 인수를 통과했으며 운영 실제 계정·모바일 확인은 대기다.

| 항목 | 확인할 동작 | 운영 사용자 인수 |
| --- | --- | --- |
| A안 대화창 | AI 답변이 짧아도 전체 본문 폭·무테두리/무배경, 사용자만 은은한 배경. light/dark·휴대폰·긴 코드/표에서 넘침 없음 | 대기 |
| 관리자 템플릿 | 제목 오른쪽 새로고침/새 템플릿 배치와 기존 UI 스타일 일치, 편집/목록 갱신 정상 | 대기 |
| 유지/기본값 복원 | 미지정은 기존 값 유지, 복원 체크는 기존 직접값 삭제. 직접 값을 다시 지정하면 복원 체크가 해제됨. 설명과 적용 결과 일치 | 대기 |
| 템플릿 선택 | 모델 옆 아이콘으로 열기. 닫기/적용이 하단 같은 줄, 적용이 오른쪽. 미리보기를 열지 않고 적용 가능 | 대기 |
| 미리보기 토글 | 펼치면 미리보기 닫기로 변경, 클릭하면 본문 접힘. 접어도 적용/닫기 및 필요한 제외 확인 사용 가능 | 대기 |
| 예외·보존 | 미지원 설정은 제외 확인 전 적용되지 않음. stale revision/권한 변경 시 오류와 기존 값 보존. 사용자·게스트 동일 흐름 | 대기 |
| 기존 채팅 회귀 | 재생성1박스/이전답변·중지·새로고침·복사·스크롤 유지. 실제 생성은 호출 비용 승인 후 확인 | 대기 |

브라우저에 이전 화면이 남으면 새로고침 후 확인한다. 로그인 검증을 위해 관리자 비밀번호나 TOTP를 문서/채팅에 기록하지 않는다.

## 템플릿 적용·미리보기 보완 (2026-11-05)

Web typecheck·build 및 변경 chat-template-picker.tsx/r3-browser.mjs lint exit0. R3 브라우저 exit0: 미리보기 없이 적용 클릭→미지원 목록 표시/저장0, 펼치기/미리보기 닫기→본문 제거, 닫힌 상태의 제외 확인 후 적용, 하단 닫기/적용 top 차1px 미만과 적용의 오른쪽 위치, guest 미지원 없음은 미리보기 없이 즉시 적용을 확인했다. 기존 A안 light/dark4개 폭·복사·재생성·취소·관리자 인수 유지. 직접 적용도 서버 previewToken을 사용하며 API 정책은 변경하지 않았다. API/실Provider/운영 인수는 재실행하지 않았다.

## R3 A안 적용 (2026-11-05)

pnpm --filter @modelnaru/web build exit0(타입 검사 포함), r3-browser.mjs ESLint 및 diff 공백 검사 통과. 설치된 Edge+로컬 fixture R3 browser exit0:9캡처/72요청/pageerror0/외부요청0. light/dark 각각360/768/1024/1440px에서 AI 너비가 부모 본문 가용 폭과1px 이내 일치, border0/투명 배경, 사용자·AI 오른쪽 끝 정렬, 페이지 overflow 없음 검사. 기존 템플릿/복사/재생성·취소 인수 유지.1440 light와360 dark 캡처 육안 확인. CSS/브라우저 검사 변경으로 API 시험·단위시험은 재실행하지 않았으며 직전 Web34개 통과 기록은 보존한다. 기존 N10 브라우저 회귀도 exit0(시작3/취소1/구독6/56캡처), 스크롤·설정·재생성 상태 보존 확인. 실제 운영·실기기 검증은 별도다.

## R3 UI 후속 검증 (2026-11-05)

- Web typecheck·프로덕션 build exit0. 변경 TS/TSX/mjs ESLint --max-warnings=0 및 git diff --check 통과. Web suite8파일34개 통과. 최초 sandbox Temp rename EPERM으로0개 실행 실패 후 TEMP/TMP를 tmp/r3-test-temp로 지정해 재실행 통과했다.
- 빌드한 Web으로 기존 R3 browser 인수 통과. 관리자 제목 영역의 새로고침/새 템플릿 위치, 미설정 기존 값 유지 표시→복원 체크 시 기본값으로 복원 표시→직접 설정 시 복원 체크 해제/비활성→resetParameters 저장을 추가 검사했다. 기존 템플릿 적용·게스트·재생성·취소·복사·4개 폭 검사는 유지했다. 아이콘과 select 이름 중복으로 첫 harness strict selector가 실패하여 combobox 역할로 구체화 후 통과. 접근성 이름은 유지했다.
- 시안 HTML의 A/B/C 선택·light/dark·모바일390px에서 가로 넘침 없음 확인. 비교 PNG2개와 실제 관리자 캡처 육안 확인. 시안은 가상 데이터이며 실제 API를 호출하지 않는다.
- 실제 운영 배포/Provider 호출/API·DB 변경 없음. 실제 메시지 CSS 변경과 해당 회귀 인수는 사용자 시안 선택 후 수행한다. 스크린샷 비교안은 WEB_UI_SPEC R3 UI 후속 기준 참조.

## R3 운영 배포 검증 (2026-11-05)

- 제품 commit a087c3f92f8321bebe6064aa420b181c363fe193을 origin/codex/refactor-v2에 push하고 clean 서버 /home/totquf4171/modelnaru-git를 ff-only 갱신했다. buildx CPU1.5/RAM3GiB, frozen-lockfile Linux API/Web/admin/migrate build 및 config validate 통과. 운영 교체 전 활성 job0을 두 차례 확인했다.
- 서버 내부 data/backups/r3-20261105-a087c3f에 DB custom dump와 configuration archive를0700/0600으로 보존했다. 비밀값/backup은 PC로 가져오거나 문서에 출력하지 않았다. 복구 태그 modelnaru-r3-rollback-api/-web/-migrate/-admin-tool 보존.
- 최초 migration은 Git 신규 SQL 파일0600으로 런타임 node 읽기가 거부(EACCES)돼 미적용. 즉시 이전 API/Web image로 복구하고 health 통과. 배포 보조 스크립트의 제한 umask가 원인이었으며 tracked 일반 파일0644/실행 파일0755만 복원하여 재빌드했다. config/secrets 권한은 변경하지 않았다. 재시도 전 새 이미지의 비관리자 런타임 사용자가 모든 SQL을 읽는 사전 검사를 통과했다.
- 재시도 migration0021 적용, API/Web 교체, gateway nginx -t/reload·health 통과. 기존 update와 같은 build/validate/render-env/migrate/health 단계를 분리 실행해 PostgreSQL container를 재생성하지 않았다. 원본 config/secrets 파일 hash 일치, DB container ID 보존, template 테이블0건/적용 migration1건 확인. 시험 템플릿/계정/대화를 운영에 만들지 않았다.
- 실행 API image sha256:d53272c30b265daa6a975d9855c4b01d901cd12ac01f0fd39379c5e823723074, Web sha256:a3603e8f6f596d0c0879fa580157d013ed1c86153fe1ba1895af87d096a6ce8d. 서버 backup/state.json에 이전 image와 새 release/image·보존 판정 기록.
- 실제 API container의 contextBudget 직접 검사5개 통과: 기본8192, 명시16384/1024, 출력 상한 null에서16384 유지, 알려진4096 한도에16384 거부. Provider 호출 없이 검증했다. migration 재실행 checksum/no-op 통과. 서버 SNI/CA 검증 HTTPS ready 정상, api/web/gateway/postgres4개 healthy. 임시 buildx 제거 완료.
- 외부 PC Edge 공인 HTTPS: live/ready200, 비인증 사용자·관리자 template GET401, 로그인 DOM/새 R3 CSS 확인,1440/360 캡처2개와 모바일 overflow 없음, pageerror0. tmp/r3-live/result.json 및 screenshots. 첫 harness는 Windows ESM 경로, 다음은 networkidle 대기로 실패했으며 file URL/DOM·로그인 표시 기준으로 수정 후 exit0. 제품 변경 없이 통과했다.
- 실제 Provider 유료 생성·인증된 관리자/사용자/게스트 UI·실제 휴대폰은 이번 운영 smoke 범위 밖이며 아래 체크리스트의 대기 상태를 유지한다. 로컬 fixture 결과와 혼동하지 않는다.

## R3 운영 사용자 인수 체크리스트 (2026-11-05)

아래는 실제 계정/모델/휴대폰에서 남은 기능 인수다. 로컬245/34개 시험 및 fixture 브라우저 통과와 구분한다. 기존 업무 대화 대신 별도 시험 대화를 사용한다. 실제 생성은 Provider 비용이 발생할 수 있으므로 호출 승인 후 수행한다.

| 확인 항목 | 실행·기대 결과 | 운영 기능 인수 |
| --- | --- | --- |
| 설정 저장/복원 | 설정 미지정 기본8192 유지. 지원 모델에서 최대 출력16384 저장→새로고침→일반 생성/재생성의 전송 기록에서16384 확인. 작은 명시값1024도 유지. 모델 상한 초과는 오류, 자동8192 축소 없음 | 대기 |
| 나머지 설정 | temperature/topP·penalty·seed의0, stop 배열, thinking 및 모델별 지원 항목을 저장/새로고침/전송 기록으로 대조. system prompt·history/context·timeout·web search·trace는 각 실행 동작으로 확인. 미지원 항목에는 이유 표시 | 대기 |
| 관리자 템플릿 | 생성→수정→복제→비활성/활성→삭제. 프롬프트/모든 설정 저장, 선택항목 미지정은 기존값 유지, reset 항목은 기본 복원. 삭제/수정해도 적용한 대화는 유지 | 대기 |
| 사용자·게스트 | 모델 옆 버튼으로 선택·미리보기·현재 대화 적용→새로고침→사용자 직접 수정. 다른 대화는 그대로. 게스트에도 동일하며 만료 세션은 거부 | 대기 |
| 모델 예외·경합 | 권장 모델 권한 없음/비활성/삭제 시 현재 또는 허용 모델 선택. 미지원 필드 제외 확인, 사용할 모델 없으면 차단. 미리보기 이후 템플릿/권한 변경·다른 탭 설정 변경 시 충돌, 부분 저장 없음 | 대기 |
| 재생성 | 시작/스트리밍/완료/취소/실패/새로고침에서 같은 질문의 AI 박스1개. 이전/다음 버전 보존, 다른 질문 이력 유지. 실패 버전 표시와 다음 질문의 활성 문맥 안내 확인 | 대기 |
| 복사·배치·휴대폰 | 사용자 오른쪽/AI 왼쪽, 아이콘 hover/focus/눌림·성공 체크·Clipboard 내용. 실패 안내. 실제 Android/iOS 터치/키보드, light/dark360~1440, 긴 코드/표/첨부/스크롤에서 넘침 없음 | 대기 |

완료 시 사용 모델/계정 역할·브라우저·시각·결과만 기록하고 인증정보나 대화/전송 기록 원문은 문서에 넣지 않는다. 전송 기록은 시험 후 기존 보관 설정으로 복원한다.

## R3 최종 로컬 검증 (2026-11-05)

범위: 설정 전수 경로·명시 출력값, 관리자 템플릿/사용자·게스트 적용, 복사 아이콘, 답변 한 박스·좌우 배치. 기준 HEAD b0d6b75 위 작업 트리이며 운영 반영/외부 Provider 호출은 하지 않았다. 아래 A 절은 수정 전 기준선이다.

| 검사 | 실제 결과·증거 |
| --- | --- |
| API 전체 | root에서 TEMP/TMP를 tmp/r3-test-temp로 설정하고 격리 loopback PostgreSQL용 MODELNARU_TEST_DATABASE_URL을 지정한 뒤 pnpm --filter @modelnaru/api exec vitest run --silent. exit0,51파일245개 통과. tmp/r3-api-final.log |
| Web 전체 | pnpm --filter @modelnaru/web exec vitest run, exit0,8파일34개 통과 |
| 타입·빌드 | pnpm --filter @modelnaru/api typecheck 및 build, Web typecheck 및 build 통과. 설치된 의존성 사용, 패키지/lockfile 변경 없음 |
| 변경 lint | git diff 및 untracked의 변경 TS/TSX와 신규 r3-browser.mjs에 pnpm exec eslint … --max-warnings=0. 기존 browser harness 설정에 R3 경로만 추가 |
| R3 브라우저 | 빌드한 Next+loopback HTTP fixture, 설치된 Playwright/Edge에서 node apps/web/test/r3-browser.mjs. exit0,5캡처/72요청, pageerror0·외부요청0. tmp/r3-browser/result.json |
| 기존 채팅 N10 | node apps/web/test/n10-browser.mjs, exit0. 시작3/취소1/구독6/56캡처. tmp/ui-feedback/n10 |
| 기존 진입/관리자 N11 | pnpm --filter @modelnaru/api exec tsx ../web/test/n11-browser.mjs, exit0.132캡처/280HTTP. TS helper의 런타임 import를 해석하도록 설치된 tsx 사용 |

브라우저 명령은 MODELNARU_BROWSER_MODULE에 설치된 Playwright index.mjs 절대경로를 지정한다. R3는 복사 hover/성공 Clipboard 본문/키보드 실패 안내, 미지원 권장 모델 fallback과 제외 확인, 현재 설정16384 적용, 재생성 pending·새로고침·완료·이전 버전·취소·새로고침마다 AI 박스1개,360/768/1024/1440 overflow 없음/사용자 오른쪽, 게스트 선택, 관리자 생성까지 검사했다. chat-360.png/admin.png를 육안 점검했다. 기존 N10/N11은 light/dark·다중 폭·기존 탐색/스크롤/로그인 회귀 근거다. 신규 템플릿 모든 필드의 모든 실제 브라우저 조합을 검사한 것은 아니다.

DB 시험은 새로 만든 테스트 전용 PostgreSQL17 cluster 및 시험 DB에서 migration 전체와 독립 schema를 사용하고 finally로 schema를 정리했다. CRUD/version 경합, 명시16384 저장/GET 복원, guest 적용, 소유권/모델 권한 거부, 비허용 권장 모델 ID 비노출, 미지원 항목, preview 변조/변경·권한 회수 시 원자적 실패, 삭제 후 snapshot 보존 및 audit에 prompt 미기록을 검사했다. 실제 운영 DB/키는 사용하지 않았다.

실행 중 환경/검사 보완: 최초 sandbox 전체 API는 loopback EACCES로3건 실패·DB 조건부6건 제외되어 완료로 계산하지 않았다. 별도 native loopback 테스트 환경으로 재실행해245개 전체 통과했다. sandbox initdb 지연은 중단 후 테스트 전용 native cluster에서 재생성했다. Web build의 sandbox symlink EPERM은 승인된 로컬 빌드 재실행으로 해소했다. fixture의 접근 가능한 select 이름과 admin usage 응답을 보완하고 R3 브라우저 재실행 통과했다. 최종 테스트 fixture 타입 단언 및 metadata reflection lint를 수정했다. 테스트 삭제/skip/기대값 완화로 실패를 숨기지 않았다.

최종 정리: 변경 diff 공백 검사와 실제 상대 문서 링크 검사 통과(AGENTS의 코드 블록 예시 링크 제외). 마지막 reflection 수정 뒤 템플릿 parser/guard 시험5개 재통과. 시험용 PostgreSQL은 pg_ctl fast stop으로 정상 종료했고 운영 프로세스는 건드리지 않았다.

미검증/별도 인수: 외부 실제 Provider 인증/유료 생성, Linux Docker 배포·실운영, 실제 모바일 터치/OS Clipboard 정책, 모든 parameter×provider×model 조합, 여러 사용자의 실제 동시 조작은 미실행이다. fixture/실DB 결과를 해당 검증 완료로 해석하지 않는다. 운영 배포는 API+Web+migration0021이 함께 필요하며 README/DEPLOYMENT_RUNBOOK R3를 따른다.

## R3-A 계획 준비 검증 (2026-11-05)

- 추가 결정 반영: Q2 사용자 동의를 CHAT_STATE_SPEC R3-TEMPLATE-MODEL에 반영하고 제안 표를 원장으로 이관했다. 실행 순서 및 템플릿/UI 내부 순서를 구체화했다. 문서만 변경했으며 제품 시험은 재실행하지 않았다. 아래 후속 답변의 Q2 제안 표기는 이 동의 이전 기록이다.

- 후속 사용자 답변 문서화: Q1/Q3/Q4 확정 요구를 기능 기준 문서에 반영하고 Q2 권한 예외를 제안으로 구분했다. 진행/인계 문서의 대기 항목을 정렬했다. 문서만 변경하여 제품 시험은 재실행하지 않았으며 아래 45개는 앞선 기준선 결과다. 명시 16,384 보존 및 템플릿 권한 예외 시험은 향후 인수 항목이다.

- 환경: Windows PowerShell, 기준 HEAD b0d6b75, 초기 git status clean. 제품 코드 수정 없음.
- 정적 조사: Web 입력/PATCH/생성·재생성 body, API parsing·job 정규화·context budget·protocol body, 재생성 구독 callback와 렌더링. 사실/추정 구분과 향후 인수표는 REFACTOR_V3.md §2~5 참조.
- 저장소 root에서 `pnpm --filter @modelnaru/api exec vitest run test/chat-streaming.test.ts test/provider-parameter-policy.test.ts test/context-budget.test.ts`: 첫 실행 exit 1, sandbox Temp의 SSR cache rename EPERM으로 0개 실행. 제품 실패로 판정하지 않음.
- `tmp/r3-test-temp`를 만들고 같은 PowerShell 프로세스의 TEMP/TMP를 해당 절대경로로 지정한 뒤 같은 명령 재실행: exit 0, 3파일 45개 통과. 테스트/기대값/의존성 변경 없음. mock 시험이며 유료 호출 없음.
- 문서 및 이미지 검증: 변경 파일 범위, 상대 파일 링크, 이미지 원본/보존본 SHA256, `git diff --check` 확인. 최종 결과는 이번 작업 보고를 함께 참조한다.
- 미검증: 모든 설정의 UI→DB→wire 전수 비교, 실제 브라우저 재생성 재현, 실제 Provider/운영, 템플릿 신규 기능 및 새 UI. 이번 기존 시험 통과를 R3-B~G 인수로 재사용하지 않는다.

## OUTPUT-8192 운영 검증 완료 (2026-11-04)

제품28a869e commit/push 및 서버 ff-only 반영. 제한 builder(CPU1.5/RAM3GiB) frozen-lockfile Linux build 통과. API image sha256:ee184752fc7994fd226e7d69794f73bcd65b99a88b2895a57036acec69f9bd2f로 API만 교체했다. 재시작 전 미종료 job0건 확인, gateway nginx -t/reload 및 live/ready·공인 HTTPS ready 정상,4서비스 healthy. 실제 실행 API의 contextBudget 검사4개 통과: 기본8192·명시1024 유지·모델4096 유지·큰 요청8192 제한. PostgreSQL container ID 보존, DB/config/secrets/Web 변경 및 migration 없음. Provider 호출0회로 실제 생성 재시험은 미실행. rollback image modelnaru-output8192-rollback-api 보존, 임시 builder 제거. 아래 로컬 미배포 기록은 당시 상태다.


## OUTPUT-8192 로컬 검증 (2026-11-04)

기본 출력 예약/공통 상한과 Anthropic 미지정 fallback4096→8192 변경. API230개 통과·조건부6개 제외, API typecheck/build·변경 코드 lint·diff 검사 통과. 기본 context16384에서 출력8192/입력6553, 명시1024 유지·모델4096 상한 유지·큰 요청8192 제한 회귀 확인. DB 변경·실 Provider 호출·운영 반영 없음. 실패 trace 기록 보완은 이번 범위에 포함하지 않는다.


## UI-J 운영 반영 및 위치 검증 완료 (2026-10-02)

제품8159953 commit/push·clean 서버 ff-only 반영. 제한 builder(CPU1.5/RAM3GiB) frozen-lockfile Linux build 통과, Web image sha256:1579c101023cb67cccf385dfe0ec4eeefa69e5f1b3d20e8b3985bfd09ee134fe로 Web만 교체. Gateway nginx -t/reload·health 정상. API/PostgreSQL container ID 보존. 이전 image modelnaru-ui-j-rollback-web 보존, 임시 builder 제거. DB/config/secrets 수정·migration·Provider 호출0.

공인 HTTPS 인앱 브라우저에서 사용자→관리자 전환 실제 측정: 로고top172,제목top294.4,게스트링크top522.575,카드top124 모두 전환 전후 동일(top/left delta0). 카드 높이는566.6→660.2로 관리자 필드만 추가. 사용자 빈 TOTP 공간 복원 없이 소개 위치 고정 확인. 인증 제출 및 실제 모바일 재시험은 미실행.


## UI-J 로그인 위치 고정 검증 (2026-10-02)

운영에서 관리자 전환 시 카드 높이 약94px 증가에 따라 소개 top이 약47px 움직이는 현상을 확인했다. landing-hero 상단 정렬과 desktop 소개 padding-top48px로 카드 높이와 분리했다. Web build(타입 검사 포함)·변경 harness lint·diff 검사 통과. N11 Edge132캡처/HTTP280건 exit0: dark/light320/390/768/1023/1024/1280/1440/1920/2560에서 로고·제목·게스트 링크·카드 top/left 변화1px 이하, 사용자 TOTP DOM 없음/관리자 required 및 사용자 카드 높이 축소 유지. dark1440 사용자/관리자 캡처 육안 비교 완료. API/인증 변경 없음. 운영 반영·실기기 인수 미실행.


## UI-I 운영 반영 완료 (2026-10-02)

제품200a171 Git push·clean 서버 ff-only 완료. CPU1.5/RAM3GiB frozen-lockfile Linux build 통과, Web image sha256:2f35f609528ffbc530e3e4c2701c919f976ae258773b3b391cc4cebe9102189b로 Web만 교체. Gateway nginx -t/reload,4서비스 healthy,live/ready 정상. API/PostgreSQL container ID 불변,config/secrets/data·migration 변경0,Provider 호출0. 이전 image modelnaru-ui-i-rollback-web 보존, 임시 builder 제거.

외부 PC Edge 공인 HTTPS에서 로그인·guest 소개/복귀·390px overflow·favicon·ready200/pageerror0 및 배포 CSS의 model-favorite-toggle/theme-control-inline/composer:focus-within 포함 확인. 증거 tmp/ui-i/production-check.mjs 및 production 캡처. 인증 후 채팅은 로컬 N10 회귀 증거를 유지하며 실제 Android 가상키보드/운영 계정 즐겨찾기 시험은 미실행.


## UI-I 로컬 검증 완료 (2026-10-02)

Web31개·build·전체 lint 통과. N10 Edge56캡처/생성3·취소1·구독6 및 N11 Edge132캡처/HTTP280건 정상 종료. 즐겨찾기 별 등록/해제→필터 빈 안내→재등록, aria-pressed 일치 확인. textarea 자체 outline/shadow 없음 및 composer focus-within 바탕색 변화 확인. dark/light320~2560 회귀에서 모바일 composer 하단 viewport 간격12px 이하, 전역 테마 컨트롤 숨김·목록 내부 테마 선택 확인. 기존 첨부·모델 메뉴·낮은 viewport·IME/중지 시험 유지.

원본 휴대폰 이미지는 하단 고정 테마 예약46px 및 textarea 기존 focus 효과와 일치했다. 코드에서 예약 제거·테마 목록 이동·전체 박스 면 변화로 수정. 즐겨찾기 개인별 API는 기존 구현을 유지하고 표현만 개선. 실제 Android 가상키보드 재시험/운영 반영은 미실행.


## UI-H 운영 적용·공인 HTTPS 검증 완료 (2026-10-02)

제품 commit2b544e5를 codex/refactor-v2에 push·서버 clean checkout ff-only 반영. CPU1.5/RAM3GiB builder에서 frozen-lockfile Linux build 통과. Web image sha256:6305cb179da9ab0d28141fbc878672374161ad5746cb32b8b5592ba638de09c6로 Web만 교체, Gateway nginx -t 및 graceful reload 통과. API/PostgreSQL 컨테이너 ID 불변,4서비스 healthy,live/ready 정상. 이전 Web image는 modelnaru-ui-h-rollback-web로 보존, 임시 builder 제거. config/secrets/data·migration 변경과 외부 Provider 호출 없음.

외부 PC Edge 실제 DNS/공인 CA HTTPS에서 사용자 TOTP 슬롯0/관리자 필수 필드/사용자 카드 높이 감소, 게스트 링크·소개5절/예시2개/부가기능6개·390px 가로 넘침 없음·로그인 복귀·favicon·ready200/pageerror0 확인. 증거 tmp/ui-h/production 및 production-check.mjs. 인증 후 실제 채팅·보내기/중지는 이번 운영 시험에 포함하지 않았고 로컬 N10 인수 근거 유지.


## UI-H 로컬 구현·검증 완료 (2026-10-02)

Web31개·typecheck/build·전체 lint·변경 파일 Prettier/diff 검사 통과. N10 Edge56개 캡처/생성3·취소1·구독6 통과:44px 아이콘 전송/빈 입력 비활성/입력 활성·중지·첨부 오류/재처리 등 기존 흐름 유지. N11 Edge132개 캡처/HTTP280건 정상 종료: 사용자 TOTP DOM 부재·관리자 required·사용자 카드가 관리자보다50px 이상 짧고 너비 유지, dark/light320~2560 로그인 회귀, guest320/390/768/1440 가로 넘침 없음, 소개5절/가상 예시2개/기능6개 및 비조작 예시 확인.

초기 레이아웃 시험은 로고를 카드로 잘못 참조한 harness를 수정했고, 기존 카드 동일 높이 검사는 사용자 요청으로 내용에 맞는 높이 계약으로 대체했다. 소개 추가로 종료 시 발생한 proxy headers 중복 오류는 headersSent/종료 여부 guard로 수정 후 전체 N11 재실행 exit0을 확인했다. 최종 dark 채팅/사용자 로그인·dark desktop/light mobile 소개 캡처 육안 확인. 실제 캡처는 tmp/ui-feedback/n10,n11이며 소개는 실데이터 캡처가 아닌 명시된 정적 가상 UI다. 운영 반영/실 Provider 호출 없음, 실기기 및 사용자 시각 인수는 미실행.


## UI-G 운영 반영 완료 (2026-10-02)

사용자 요청으로 codex/refactor-v2 제품 commit 99d0940을 운영 /home/totquf4171/modelnaru-git에 ff-only 반영했다. 제한 builder(CPU1.5/RAM3GiB) frozen-lockfile Linux build 통과. Web image sha256:9b0eef0a64c5406840e6615c61cff7a6c255d5cb84da84a98c6bc3a3ee801bc8로 Web만 교체, Gateway nginx -t/reload 성공. API/PostgreSQL container ID 불변,4서비스 healthy·live/ready 정상. config/secrets/data 수정·migration·실 Provider 호출 없음. 이전 Web은 modelnaru-ui-g-rollback-web 태그로 보존, 임시 builder 제거.

외부 PC의 공인 DNS/CA HTTPS Edge에서 로그인·약한 선택색/Primary 구분·로그인 하단 guest 부재·/guest 링크 및390px 가로 넘침 없음·로그인 복귀·새 SVG favicon 버전/내용·ready200·pageerror0 검증. 게스트 활성=true. 최초 networkidle 대기는30초 timeout이었으며 실제 DOM 준비/요소 기반 재시험은 통과했다. 증거 tmp/ui-g/production/login.png,guest-mobile.png 및 production-check.mjs. 실제 사용자 로그인·채팅/재생성은 이번 운영 점검에서 실행하지 않았으며 로컬 fixture 회귀 증거를 유지한다. 사용자 시각 인수는 별도다.


## UI-G 로컬 검증 완료 (2026-10-02)

버튼 역할·답변 액션·독립 /guest·모노그램 favicon을 수정했다. Web 단위31개, Web typecheck/build, 전체 lint 통과. Edge 실제 로컬 Web+fixture API에서 N10 채팅56개 캡처(생성3/취소1/구독6), N11 진입·관리자·게스트128개 캡처/HTTP280건 통과. 검증은 버튼 역할별 computed 색상·대비, 답변44px 버튼/20px SVG, 분기/재생성, 로그인 하단 guest 부재, /guest 링크·뒤로가기·직접/새로고침·비활성·잘못된 코드·429·정상 참가·인증 후 복귀, 새 SVG 아이콘 HTTP200/버전/경로를 포함한다. 390/1440px guest overflow 없음. dark desktop 로그인/설정·dark mobile guest 캡처를 육안 확인했다.

증거: tmp/ui-feedback/n10, n11. API는 fixture이며 실제 Provider/운영 접속·배포0회. 실제 모바일·Safari/Firefox·기존 브라우저 캐시 갱신은 미검증. 새 아이콘 URL 버전은 적용했지만 운영 반영 전 기존 사이트 표시가 바뀌었다고 주장하지 않는다. 사용자 최종 디자인 인수는 대기다.


## 2026-10-02 관리자 계정 사용법 문서 보완

README 관리자 계정 관리와 DEPLOYMENT_RUNBOOK 4절에 실행 위치/사전 조건, ID3~64자 허용문자, 비밀번호10자·확인 입력, 최초 TOTP와 재발급 구분, QR/수동 등록(SHA-1·6자리·30초), validate→restart→status/health→로그인, 초기 사본의 비동기화/삭제 조건, 오류·복구 절차를 추가했다. tools/admin-cli/src/cli.ts·helpers.ts 및 bin/modelnaru와 명령/검증 규칙을 정적으로 대조했다. 제품·실제 관리자 설정·서버·운영 데이터는 이번 작업에서 변경하지 않았고 자격증명/QR 출력 명령을 실행하지 않았다. 문서 상대 링크·code fence·CLI 명령명 확인 통과, git diff --check exit0(LF→CRLF 안내만 있음). 제품 시험은 문서 변경이므로 재실행하지 않았다.


## Git 운영 CLI 환경 파일 보완 (2026-10-02)

최종 health에서 기존 CLI가 --env-file .runtime.env만 전달해 .env의 COMPOSE_PROJECT_NAME/COMPOSE_FILE을 누락하는 결함을 확인했다. 새 Docker 서비스 자체는 정상이며 helper의 두 env-file 호출은 이미 통과했다. bin/modelnaru가 .env 존재 시 .env→.runtime.env 순으로 명시 로드하도록 보완했다. .env 없는 설치는 기존 동작을 유지한다. host 실행 스크립트만 변경하며 API/Web 이미지 재빌드 대상은 아니다. 서버 sh -n 통과, 실제 ./bin/modelnaru status가 새 modelnaru-git 서비스만 조회하고 health의 live/ready/Web 모두 통과했다. 임시 디렉터리/가짜 Docker로 .env 유무×status/health/logs/stop/start/restart/update 14개 인자 전달 검증도 통과했고 실제 서비스 재시작은 하지 않았다. CLI 보완 commit eb6088b, API/Web build commit5bfe5db로 구분한다.

## 2026-10-02 Git 재설치 운영 인수 (전환 완료·old 삭제 대기)

- 사용자 승인: codex/refactor-v2 새 브랜치·전체139개 코드/명세/이미지 GitHub push, 기존 운영/백업과 관리자 로그인 정보까지 초기화. 최초 push 자동 검토 거절 후 저장소/범위 명시 승인을 받아 진행했다. 실제 repo origin https://github.com/totjae/modelnaru.git. 소스 build commit 5bfe5dbc9e410fd400bdb0c3f4fb3c489a68a4fb. 이후 결과 문서 commit은 제품 source와 구분한다.
- 소스 검사: staged139개 파일의 제외 경로/주요 key·private key 패턴 검사0건. config/runtime/secrets/data/tmp/agent 첨부 제외. pnpm test301개 통과·8개 조건부 제외(API229/Web31/config15/database21/admin-cli5), pnpm typecheck/lint exit0. tmp 생성 진단 mjs와 agent 첨부만 eslint ignore에 추가했고 실제 소스/시험 규칙은 완화하지 않았다. bin2개 실행mode와 LF를 Git 관리했다.
- 새 서버: /home/totquf4171/modelnaru-git에 실제 git clone·branch checkout. .env의 COMPOSE_PROJECT_NAME=modelnaru-git 및 COMPOSE_FILE=compose.yaml:deploy/compose.production.yaml. 전용 frontend와 backend, 기존 한도의4서비스를 사용한다. Docker builder CPU1.5/RAM3GiB로 frozen-lockfile Linux config/database/admin/API/Web build 및 image4개 완료. 초기 shell 전달 마지막 CR로 service 이름 오류가 났으나 build 명령을 정상 재실행했고 dependency/lockfile 변경0이다. builder는 제거했다.
- fresh init: 관리자 admin/새 random password/TOTP·DB password·Provider master key 모두 서버 내부에서 생성. 기존 config/secret 복사0. config0600, secrets0700, bootstrap-admin.json0600. 사용자는 서버 private 파일에서 확인한다. 문서/로그/PC에 비밀값 저장0. subnet을 실제 Docker network에서 조회해 trustProxy에 정확히 반영했다.
- 32433 staging: migration20개 적용, migrate 재실행 checksum 검사, 실제 관리자 로그인/TOTP/session/health 통과. 운영 전환 후32432·기존 host Nginx 공인 CA HTTPS에서 같은 로그인과 ready 통과. PC 실제 DNS/CA에서 ready config/database ok 및 Web HTTP200. 새 api/web/gateway/postgres4개 healthy.
- 무료 mock: 새 임시 private-IP Provider/model/user로 공인 HTTPS 실제 HTTP 생성→완료→GET snapshot/SSE terminal 일치, 별도 취소→cancelled 검증. 외부 유료 호출0. 임시 user/provider/conversation/mock container/파일 제거 후 users/provider_connections/conversations/attachments 각0개. 새 운영에는 시험 모델·키가 남지 않았다. 안전 state는 서버 deployment-state.json, PC tmp/git-deploy/deployment-state.json으로 보존한다.
- source/운영: build commit에서 checkout clean 확인. API image sha256:1422d9cf6f15b6efb0c074183bca3856b3c95b71dbdf5885dacd9d1cbd3233e1, Web sha256:634b5536a98f627f94b4280a9cfefb9698cf51c4180859b957c8bad8d257dac8. 전체 image는 safe state 참조. 제품 UI는 앞선 UI-F Edge 인수 재사용이며 이번 변경에서 실기기 음성/가상 키보드를 다시 검증했다고 주장하지 않는다.
- old 삭제: cleanup-legacy-modelnaru.py 구문과 실제 dry-run 통과. old root3개, container12개, network4개, N04 volume1개, old image tag10개를 정확히 검사했다. root 삭제에는 사용자 sudo가 필요해 실행하지 않았다. 기존 v2 gateway/api/web는 중지했으며 old PostgreSQL 등 남은 자원은 최종 cleanup 대상이다. host site/cert/SSH·다른 risuai volume/network 보존. 실제 데이터 삭제 완료가 아니므로 GIT-RESET은 부분 완료다.
- 다음: README/RUNBOOK의 sudo cleanup 실행 뒤 old 자원0·새 healthy를 다시 확인한다. 과거 N14 rollback 명령은 old 삭제 이후 폐기된다. 미래 신규 데이터 초기화는 이번 승인에 포함하지 않는다.


## UI-F 구현·로컬 검증 완료 (2026-10-02 최신)

상태: F01~F11 로컬 구현·검증 완료. 사용자 최종 시각 확인·실기기 재검증·운영 반영은 별도다. 아래 최초 UI-F 계획은 당시 기록이다. 기준은 WEB_UI_SPEC.md UI-F, 수정 범위는 UI_FEEDBACK_HANDOFF.md4절이며 메인이 순차 수행했다.

### 환경·기준선·변경 범위

- Windows/Node24.19.0/기존 pnpm·Next16.2.10·Playwright/Edge headless, 실제 production Web와 loopback HTTP fixture. 운영 서버/실DB/실Provider 호출 없음.
- 기준 HEAD `992662520773a5e74262b2b9b6808e02a1578e4e`와 기존 다수 미커밋 변경을 유지했다. `tmp/ui-feedback/before/`에 git status/stat, Web app/test 원본, 기존 N10/N11 캡처와 결과를 보존했다. API·DB·의존성·lockfile·운영/배포 파일 변경 없음. 작업 전 Web build·N10(22캡처)/N11(63캡처·167 HTTP) 통과.
- 이번 변경 제품 파일: apps/web/app/{chat-dialog.tsx,chat-icons.tsx,chat-model-picker.tsx,chat-workspace.tsx,page.tsx,provider-manager.tsx,styles.css}. 시험: 기존 apps/web/test/n10-browser.mjs·n11-browser.mjs. 문서: WEB_UI_SPEC/TEST_PLAN/IMPLEMENTATION_STATUS/IMPLEMENTATION_PLAN/HANDOFF/UI_FEEDBACK_HANDOFF. 원본 대비 목록은 `tmp/ui-feedback/changed-files.json`이다.
- 첫 sandbox build는 설치된 Next.js 파일 접근 EPERM으로 exit1. 기존 설치에 대한 승인된 권한 실행으로 build 성공했으며 설치/버전 변경은 하지 않았다.

### 실제 명령·결과

실행 위치는 저장소 root. 브라우저 모듈은 기존 `C:/Users/Jae/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs` 존재 확인 후 `MODELNARU_BROWSER_MODULE`로 지정했다.

| 명령 | 실제 결과 |
| --- | --- |
| `pnpm --filter @modelnaru/web test` | exit0,8파일31개 통과 |
| `pnpm --filter @modelnaru/web typecheck` | 최종 변경 후 exit0 |
| `pnpm --filter @modelnaru/web build` | 최종 변경 후 exit0,production build 성공 |
| `pnpm lint` | exit1(pnpm, 내부 ESLint2): 기존 tmp/n13/gateway-pro-discovery.mjs의 @typescript-eslint/await-thenable typed parser 설정 오류. 미통과로 기록 |
| `pnpm exec eslint . --ignore-pattern 'tmp/**' --max-warnings=0` | exit0, 임시 증거/과거 실행 스크립트 제외 실제 소스 검사. 전역 설정·규칙 변경 없음 |
| `node apps/web/test/n10-browser.mjs` | exit0,56캡처·125 HTTP·무료 fixture job 시작3/취소1·SSE 구독6, errors/external/CSP violation0 |
| `node apps/web/test/n11-browser.mjs` | exit0,124캡처·258 HTTP, errors/external/CSP violation0 |
| `git diff --check` | exit0. 기존 LF→CRLF 경고는 검사 실패와 구분 |

최종 캡처/JSON은 `tmp/ui-feedback/n10`·`n11`; 이전 실패 시도는 failure 파일에 남을 수 있으므로 최신 result.json의 passed 판정과 실행 기록을 사용한다. browser runner는 종료 시 자신이 띄운 Edge/Next/fixture를 정리한다.

### F01~F11 증거·검증 내용

모든 경로의 기준은 `tmp/ui-feedback/`. `review.html`은 로컬 비교용이며 운영 화면이 아니다. 수정 전후 합성 데이터·스크롤 상태가 일부 다르므로 픽셀 단위 동일 장면 비교를 주장하지 않는다.

| 항목 | 수정 전 증거 | 수정 후 증거·결과 |
| --- | --- | --- |
| F01 관리자 시작 높이 | before/n11/dark-1440-사용량.png | n11/dark-1440-사용량.png 및 모든 탭·1024px 이상 상단 차이≤1px |
| F02/F03 여백·우측 액션·등록 순서 | before/n11/dark-1440-Provider.png | n11/dark-1440-Provider.png. 모든 탭 헤더 액션 우측 차이≤1px, 일반→커스텀→카탈로그 DOM 순서·독립 등록2종 성공·키 입력 초기화 |
| F04 정렬·이미지 편집 | before/n11/image-budget-1440.png | n11/models-collapsed-1440.png·image-budget-1440.png·image-budget-390.png. 한글/숫자/대소문자/중복 표시명/비활성 모델·ID 동률 정렬, 저장 실패 초안, sync/다른 모델 PATCH 초안 유지, null 저장 시 image off·실제 서버 contextBudget 회귀 |
| F05 로그인 높이 | design/ui-feedback/4.jpg, before/n11의 entry 캡처 | n11/*-user-stable.png·*-admin-stable.png.9개 폭×2테마18쌍, 같은600px 높이에서 카드·로고 상하좌우 차이≤1px. 일반 사용자 TOTP DOM/FormData 없음, 관리자 required 유지·기존 단일 로그인 성공 |
| F06 대화 카드 | before/n10/dark-1440.png | n10/dark-1440.png·stress-long-title-attachments.png. 카드90px, 긴 제목·9자리 수 말줄임, 아이콘44px·aria-pressed·전체 제목/상태 접근성, 이름 변경은 설정에서 성공·삭제 취소 보존·빈 검색 목록 |
| F07/F09 본문·작성창 | before/n10/dark-1440-settings.png·dark-390.png | n10/dark-1440-settings.png·dark-390.png. 가용 폭에서48px/24px만 제외, 기본134px/126px,2행→최대160px 자동 성장, 모델은 보내기 왼쪽·긴 이름 생략·첨부10개·IME Enter 미전송 |
| F08 토스트 | before/n10 캡처·기존 static CSS 원본 | n10/persistent-error-toast.png. 성공5초 후 DOM 해제·수동 닫기, 오류5.1초 뒤 유지·복구 버튼 보존, 알림 전후 본문/작성창 box 동일 |
| F10 설정 폭·하단 | before/n10/dark-1440-settings.png | n10/dark-1440-settings.png·dark-390-settings.png. desktop clamp360~420px/mobile min420px, 같은 폭2×2 버튼, 본문 스크롤·하단 유지 |
| F11 오른쪽 위치·경계 | before/boundary/boundary.json·boundary-*.png | n10/boundary-1023.png·boundary-1024.png. 열린 패널 왕복4회에서 modal 상태·right edge·title 초안·focus·scrollTop100 보존. 원본 왼쪽 이동은 수정 전 로컬에서도 미재현이며 원인 해결을 단정하지 않음 |

시각 범위: dark/light,320·390·768·1023·1024·1280·1440·1920·2560px, 대표390/1440/2560 캡처 직접 검토. 기존 Markdown 코드/표·외부 이미지 차단·SSE/재접속/자동 제목 PATCH·409 초안 보존·첨부 실패/재처리/취소·세션 만료/권한 분리·게스트 진입 회귀를 유지했다. 200%는720×500 CSS reflow 동등 시험, 가상 키보드는390×450 viewport 축소 모사다. modal Tab35회·Escape·호출 버튼 복귀를 확인했다. 낮은600px에서 첨부10개/15행 입력/긴 모델명 picker는 내부 스크롤로 사용 가능하며 채팅 영역 밖으로 잘리지 않는다.

### 검증 중 발견·보완 및 남은 한계

- 새 작성창과 구 CSS의 grid 좌표 충돌을 실제 모델 클릭 실패로 검출해 좌표를 정리했다. 제목/메타 분리에 맞춰 시험의 선택 locator를 변경하되 생성 중/완료 상태 검사는 별도로 유지했다. 모바일에서 접힌 목록을 다시 열고 삭제 취소하는 경로로 시험을 수정했다.
- F6 캡처에서 낮은768px 폭 화면의 picker 상단 잘림과 sidebar 접힘 시 테마 버튼 겹침을 발견했다. UI-F2 범위에서 실제 chat-main 상단을 기준으로 picker 높이를 계산하고 하단46px 공간을 확보한 뒤 최종 build/typecheck/lint·두 runner를 재검증했다.
- 사용자 시각 최종 인수·실제 휴대폰 키보드/음성·Safari/Firefox는 이번 미검증이다. 기존 N13 수동 인수를 새 UI 검증으로 전용하지 않는다. API/실DB/실유료 Provider/운영 배포 시험은 이번 범위 밖이며 추가 호출0회다.
- 설치/운영 명령 변경이 없으므로 README/DEPLOYMENT_RUNBOOK 갱신은 해당하지 않는다. 운영 반영 시 별도 데이터 보존 업데이트 계약이 필요하며 N14 일회성 전환 재실행 금지다.

## UI-F 운영 UI 피드백 검증 계획 (2026-10-02)

상태: 계획 작성, 제품 변경·새 UI 시험 미실행. 사용자 주석6개 이미지의 요구를 F01~F11로 분류했다. 검증 명령·viewport/테마/경계/접근성·완료 기준은 UI_FEEDBACK_HANDOFF.md 5절, 기대 동작은 WEB_UI_SPEC.md UI-F가 원장이다. 기존 N13/N14 인수 증거는 보존하며 새 UI 변경을 검증한 증거로 대체하지 않는다.

구현자는 F01~F11별 수정 전/후 캡처·환경·명령·exit code·기능 회귀 결과를 이 절 후속 기록에 연결한다. 사용자 수동 모바일/음성 인수와 fixture 자동 검증은 구분한다. 이번 문서 작업 검사는 주석 이미지 사본 SHA256 동일성·문서 링크·git diff --check로 한정한다. 실제 결과: 이미지6개 SHA256 원본/사본 일치, 관련8개 문서의 상대 링크와 수정 허용 코드/시험 파일 존재 확인 통과, 추적 문서 git diff --check exit0. 새 인계 문서도 후행 공백/충돌 표식 없음. 기존 LF→CRLF 경고는 오류와 구분했다. 제품 시험은 실행하지 않았다.

## 2026-10-02 N14 실제 운영 전환 완료 (최신)

- 승인/범위: 사용자 N14 승인으로 새 릴리스/빈 v2 DB 전환을 수행했다. 현재 운영 root /home/totquf4171/modelnaru-v2-20261002, project modelnaru-v2, 공개 https://chat.mihoservice.xyz, loopback32432. 이전 /home/totquf4171/modelnaru 및 DB/uploads/config/secrets·컨테이너/image는 중지 상태로 보존했다. 새 유료 Provider 호출은0회다.
- 배포물: 작업 폴더 code-only162개 파일, 기반 HEAD992662520773a5e74262b2b9b6808e02a1578e4e + 미커밋 작업. archive SHA256 0064c7d0092d97cc6c7b435986b8dc5dcd703bc88544cf1217ee41ed70864312가 PC/서버 일치. 공식 Dockerfile로 Node24 Linux config/database/admin/API/Web 전체 build 성공, 새 project 이미지 사용. buildx CPU1.5/RAM3GiB 제한. 운영 source/image 상세는 DEPLOYMENT_RUNBOOK 최신 N14 절과 tmp/n14/n14-state.json 참조.
- 준비: 공식 대화형 init CLI를 PTY로 실행하고 transcript/생성 secret은 출력하지 않았다. 임시 bootstrap 관리자로 사전 HTTP 로그인·CSRF·custom private 목적지 등록·일반 사용자 권한/API를 확인한 뒤 기존 관리자 username/hash/TOTP 항목만 서버 내부 read-only mount에서 새 config로 보존했다. 새 password/DB/Provider master key는 v2 전용이었다. 최종 admin JSON 동등성 true·old config checksum 불변·config version2/mode0600/port32432를 확인했다. 기존 관리자 비밀번호를 에이전트가 입력해 실제 로그인한 것은 아니며 임시 관리자 로그인 경로와 credential 동등성 검증으로 구분한다.
- migration/격리: 별도 modelnaru-v2 PostgreSQL의 빈 DB에0001~0020 적용, 재실행 checksum 통과. staging loopback32433에서 API/Web/Gateway/DB healthy, 실제 HTTP 로그인→job 생성→SSE snapshot 수신 후 연결 종료→계속 생성→최종 GET 본문 N14 OK→종료 snapshot의 revision/contentBytes 일치→취소204/cancelled를 확인했다. 무료 mock의 정확한 사설IP9090만 승인했고 기존 운영 생성 중 메시지0을 확인한 뒤 전환했다.
- 시행 중 smoke 스크립트 오류: Python http 함수의 module 이름 충돌, mock JS 문자열 줄바꿈, 이미 종료된 job의 SSE terminal event/취소 status 기대값을 기존 계약(terminal 상태 snapshot/204)에 맞게 수정했다. 제품 코드는 변경하지 않았다. 실패한 무료 시도도 합산해 mock chat7개(completed4/cancelled3)였다. 정상 staging과 전환 후 HTTPS smoke가 최종 통과했다.
- 전환/복구: 첫 전환은 새 서비스 healthy 후 서버→공인 WAN IP HTTPS timeout으로 자동 복구했다. 기존 DB/Valkey 먼저 시작 후 API/Web/Gateway를 복구해5개 healthy를 확인했다. PC 공인 HTTPS200 및 서버 curl --resolve 동일 도메인/SNI/CA 검증200으로 자체 WAN 재접속 경로 차이를 확인했다. 이후 인증서를 검증한 host Nginx loopback TLS로 로그인·생성 지속·GET/SSE snapshot·취소를 통과했고 두 번째 전환 성공. host Nginx/cert 파일은 수정하지 않았다. 자체 loopback TLS 검증을 외부 접속 시험으로 혼동하지 않는다.
- 외부 재검증: PC 실제 DNS/공인 HTTPS에서 Web200·API ready200/config/database ok, 현재 소스 logo SVG 일치. 실제 Edge 관리자 진입 화면1440×1000/390×844 캡처2개, 관리자 입력 폼 표시·가로 넘침false·page errors0. Edge 종료 완료. 공개 생성 자체는 서버의 CA/SNI 검증된 동일 Nginx 경로에서 수행했으며 PC 외부 경로는 Web/ready/자산·진입 브라우저를 확인했다. N13의 외부 브라우저 생성·실모델 인수는 재사용했다.
- 운영 CLI: 새 root의 bin/apichat-admin validate 및 bin/modelnaru status/health 성공, API/Web/Gateway/PostgreSQL4개 healthy·migration exit0. Compose override name:modelnaru-v2를 명시해 --env-file .runtime.env만 쓰는 운영 CLI도 기존 modelnaru project와 충돌하지 않는 것을 config/status로 확인했다. restart unless-stopped·자원 제한·log rotation은 실제 inspect/Compose 기준이다.
- 최종 정리/상태: n14 무료 mock 컨테이너·파일, bootstrap password 파일, buildx builder 제거. 새 DB users/providers/conversations/attachments 각0·migration20, 감사/usage의 합성 smoke 기록은 유지한다. 기존 운영5개는 중지 상태로 보존, 새 DB/업로드/키는 독립. 생성 중 작업 없음. 기존 ID/비밀번호/TOTP로 관리자 로그인 후 일반 사용자/Provider를 새로 등록하는 빈 설치다.
- 안전 증거: tmp/n14/n14-state.json, n14-final-audit.json, external-https-result.json, public-browser-result.json, public-login-desktop.png/public-login-mobile.png, source-files.json. 운영 비밀번호/TOTP/키/DB URL·사용자 본문은 증거에 저장하지 않았다. 제품 코드/의존성/schema 변경 없음. 새 scripts/deploy-n14.py Python 구문 확인, 문서 diff 검사. 기존 N13 전체 회귀를 중복 실행하지 않았다.
- 완료 판정: N14 완료. 실제 운영 서비스 v2 전환·관리자 보존·새 schema·health·HTTPS·로그인/생성/복구/취소·실제 rollback 증거 확보. 새로운 실유료 Provider 등록/호출은 수행하지 않았고 기존 N13 실모델 지원 범위를 유지한다. host reboot·장기24시간 부하·외부 backup·이전 사용자 데이터 이전은 지원/검증 범위 밖이다.


## 2026-10-02 N13 최종 종료·시험 환경 정리 확인 (최신)

사용자가 02:07 KST에 sudo 정리 스크립트를 실행했고 nginx -t 성공·시험 인증서 삭제·소유 Docker 자원 제거·정상 종료 로그를 제공했다. 메인은 SSH 읽기 전용 조회로 시험 containers0/networks0/images0, /tmp/modelnaru-n13-server-naRXQ0·전용 Nginx enabled/available site·시험 인증서 live/renewal·ACME 폴더 제거를 재확인했다. 운영 API/Web/Gateway/Valkey/PostgreSQL5개는 모두 healthy/Up20h이며 이번 정리에서 변경하지 않았다. 기존 trade site의 protocol options 경고는 nginx -t 성공을 막지 않았고 별도 운영 site 수정은 하지 않았다.

N13 필수 기능 인수와 시험 환경 정리까지 완료. 안전 증거 tmp/n13/server-cleanup-result.json 및 기존 image-retest-result.json/image-retest-safe-audit.json·사용자 모바일 캡처를 보존한다. 새 실제 Provider 호출/운영 전환 없음. 아래 정리 대기/유지 기록은 당시 snapshot이며 현재 시험 URL·계정·root는 종료됐다. 삭제된 시험 스크립트/URL을 재실행·재접속 대상으로 안내하지 않는다.

N14 착수 가능. 다음 작업에서 현재 운영 대상·새 release 식별·별도 데이터 초기화/기존 보존·rollback 절차를 재확인한 뒤 전환한다. N14 자체는 아직 미실행이다.


## 2026-10-02 N13 필수 인수 통과·N14 판정 (최신)

상태: N13 필수 기능 인수 통과, 전용 시험 환경 정리는 사용자 sudo 실행 대기. N14 전환 준비 착수 가능이며 실제 운영 전환은 이번 작업에서 실행하지 않았다. 아래 이전 미승인/실패/미검증 기록은 당시 snapshot을 보존한다.

- 사용자 승인: gemini-pro-latest/출력1024/입력 추정1536/새 예산 $0.02/추가1회. 기존 apps/web/test/n13-server-acceptance.mjs에 IMAGE_ONLY 분기만 추가하고 이전 결과와 분리했다. 모델 가격 GET 재확인 결과 예상 $0.01536, vision/streaming 지원 유지. 새 전용 사용자 n13imageonce의 quota1, 전역 제목 null, 고정256×256 PNG1개, 짧은 영문 지시문만 사용했다. PDF/history/색·도형 정답 힌트는 넣지 않았다.
- 실행: 작업 PC에서 MODELNARU_BROWSER_MODULE=기존 Playwright 경로, MODELNARU_N13_SERVER_IMAGE_ONLY=1, TITLE_ONLY/OCR_ONLY=0으로 node apps/web/test/n13-server-acceptance.mjs를 실행했다. 실제 공인 HTTPS Edge 로그인/이미지 file input 업로드→ready→HTTP job202→SSE terminal200→최종 GET completed. 답변에서 색(red/blue)·도형(square/circle)·위치(top/upper-left, bottom/lower-right) 검사 모두 true. 본문은 메모리에서만 비교하고 결과에는 참/거짓·contentBytes73만 저장했다. browser errors0, exit0.
- 원장 대조: 새 사용자 usage chat completed 정확히1개, title/summary0개, known input1159/output631, duration7185ms. 격리 DB의 Gemini 전체 호출은 이전2개+이번1개=3개다. 같은 승인 재실행을 막는 결과 파일 guard를 POST 이전에 기록했으며 자동 재시도 없음. 실제 수신 usage 기준 이번 비용 추정 $0.00989, 이전2회와 합산 $0.016232이며 청구서 실비 확정은 아니다.
- 안전 진단: HTTP200/text/event-stream, headers518ms·first byte3860ms·last byte7152ms, event8/frame8/chunk12, receivedBytes12487, outcome/stage completed·내부 원인/error null. 키·프롬프트·생성 본문·원본 SSE를 증거에 저장하지 않았다. 최초 max256 length 실패는 그대로 보존했다.
- 정리 확인: 대화 DELETE204, storedFileCount/queuedFileCount/storedBytes0, 별도 DB attachments count0. 시험 모델 disabled=true, 전역 제목 null 유지. Edge 종료·승인 PC 시험 password/TOTP 복사본 삭제 확인. 안전 증거 tmp/n13/image-retest-result.json 및 image-retest-safe-audit.json. 이번 추가1회 승인은 소진됐으므로 더 호출하지 않는다.
- 모바일: 아래 사용자 수동 인수 절의 전 항목 문제없음 보고·캡처5개를 재사용한다. Android Chrome 추정의 실제 사용자 확인이며 음성/재접속/첨부를 캡처만으로 자동 검증한 것으로 확대하지 않는다. 다른 OS·정확한 기기/버전/24시간 부하/host reboot/다른 Provider 실제 인증 생성은 기존 미보장 지원 범위를 유지한다. 이들 범위를 새로 검증했다고 주장하지 않는다.
- 최종 검사: 해당 mjs node --check·ESLint·Prettier 통과, cleanup-n13-server.sh bash -n 및 원격 state 이름/port/site 대조 통과. 제품 코드/schema/의존성/키 파일/운영 서비스 변경 없음. 문서 변경은 git diff --check로 확인한다. 이미 통과한 기존 회귀/설치/재시작/5분 부하를 반복하지 않았다.
- 시험 환경 정리 대기: 서버 컨테이너5개/network2개/image2개, /tmp/modelnaru-n13-server-naRXQ0 및 전용 Nginx site/cert가 아직 유지된다. 운영5개 healthy/Up20h. scripts/cleanup-n13-server.sh를 서버 root에 전송해 검토 가능한 정리 명령을 준비했으며 사용자 sudo 실행을 요청했다. sudo 요구 때문에 실제 host/site/cert/DB 삭제는 아직 하지 않았다. 기능 인수 통과와 정리 실행 완료를 구분한다.
- N14 판정: 기능 인수 선행 조건 충족. N14 준비 착수 가능. 실제 전환 전 시험 환경 정리 결과 및 운영 release·초기화 대상/기존 데이터 보존·복구 경로를 재확인한다. 사용자의 이번 범위는 N13 마무리이므로 운영 전환을 실행하지 않았다.


## 2026-10-02 N13 잔여 두 항목·N14 판정 (최신)

상태: 재시험 조건 산정/사용자 체크리스트 준비 완료, 실제 이미지 재시험 미승인·미실행, 모바일·스크린리더 네 항목은 사용자 수동 인수 통과. N14 요청은 중단되었으며 읽기 전용 운영 경로/포트/image/자원 조회만 수행했고 운영 서비스·DB·설정은 변경하지 않았다. N13 완료로 바꾸지 않는다.

### 이미지 추가 1회 제안

- 기준: 기존 max256 요청은 length/OUTPUT_TOKEN_LIMIT로 실패했다. 실패 결과를 보존하며 이번에는 같은 고정 PNG만 보내 OCR PDF·history·자동 제목을 제외한다. 모델은 기존 vision/streaming 모델 gemini-pro-latest, HTTPS endpoint https://api.llmgateway.io/v1이다.
- 2026-10-02 01:46 KST에 인증된 모델 목록 GET만 실행해 현재 가격과 vision/streaming을 다시 확인했다. 입력 $2/백만 토큰·출력 $12/백만 토큰·image/request 추가요금0이다. 생성 호출은0회다. 안전 증거 tmp/n13/image-retest-proposal.json은 키·프롬프트·생성 본문을 포함하지 않는다.
- 제안 출력 상한1024토큰, 입력 추정1536토큰(이미지 예약1024와 짧은 지시문 여유). 예상 $0.003072+$0.012288=$0.01536, 새 승인 요청 예산 $0.02·생성 정확히1회·자동 재시도0회. 입력/이미지 예약은 실측 과금 token의 강제 상한이 아니므로 금액은 추정이다. 이전2회 승인은 소진됐으며 이 제안은 새 호출 승인이 아니다.
- 승인 전 모델 활성화/설정 변경/생성 금지. 승인 후 실행 직전에 가격·모델 능력·짧은 입력·예산을 재확인하고 추정이 승인 예산을 넘거나 모델/가격이 불명확하면 호출하지 않는다. 자동 제목 null 유지, 호출 직후 시험 모델 비활성화와 첨부 삭제, usage·실패 원인·HTTP/Content-Type/수신 시간/event 수만 기록한다. Provider 키·본문·원본 SSE를 저장하지 않는다.
- 성공: 색/도형을 알려주지 않는 지시문에 대한 실제 이미지 답변이 고정 PNG의 색·도형·위치를 식별하고 job completed/SSE terminal/usage 저장이 일치한다. 실패/추론 budget 소진 시 실패 증거만 기록하고 추가 호출 없이 중단한다. 제목64/15초 정책 변경 없음.

### 2026-10-02 모바일·스크린리더 사용자 인수 완료

사용자가 TalkBack/VoiceOver 설명과 네 항목 체크리스트를 받은 뒤 “전부문제없어”라고 보고하고 화면 캡처5개를 제공했다. 따라서 모바일 네 항목은 사용자 수동 인수 통과로 기록한다. 자동 시험이나 캡처만으로 음성 출력/새로고침/첨부 동작을 독립 검증한 것으로 주장하지 않는다.

| 항목 | 결과·근거 |
| --- | --- |
| 한국어 조합·키보드 위 작성창/전송 버튼 | 사용자 통과 보고, 캡처2·3·5에서 한국어 입력과 열린 키보드 위 작성창/전송 버튼 직접 확인 |
| 첨부 처리·전송 | 사용자 통과 보고. 캡처는 첨부 버튼만 보여 실제 파일 처리 증거와 구분 |
| 생성 중 새로고침·정상 완료·누락/중복 없음 | 사용자 통과 보고, 캡처4 생성 중/중지 버튼·5 완료 상태 표시 확인. 재접속 자체는 사용자 보고 근거 |
| 스크린리더 버튼 이름·생성/완료 안내 | 설명 후 사용자 전 항목 문제없음 보고. 캡처1·2·3·5의 focus 표시 확인, 실제 음성 출력은 사용자 수동 확인 근거 |

환경은 화면 UI에서 Android Chrome으로 추정되며 정확한 기기/OS·브라우저 버전은 미제공이다. 다른 OS/브라우저·VoiceOver 양쪽 모두의 검증으로 확대하지 않는다. PC Tab 별도 추가 실행은 주장하지 않으며 기존 키보드 회귀 증거를 유지한다.

원본 증거 위치: .codex-remote-attachments/01a0ee16-6b29-7973-bd9d-3c8ad20ed737/af356063-bd0f-4b0d-8342-7bba2dda52cc/ 아래 1-1000139427.jpg, 2-1000139432.jpg, 3-1000139434.jpg, 4-1000139436.jpg, 5-1000139438.jpg. 사용자 제공 원본은 수정/외부 전송하지 않았다. 이전 “모바일 전반 정상” 및 결과 대기 기록은 당시 snapshot이며 이 확인이 대체한다. 이미지 추가 유료 호출 승인은 이 메시지에 포함되지 않았다.

### 모바일·스크린리더 짧은 체크리스트 (완료 기준 보존)

대상 https://test-chat.mihoservice.xyz, 시험 사용자 n13acceptance, 무료 n13-mobile-fixture. 시험 비밀번호는 서버 private/mobile-credentials.json을 본인만 확인한다. “모바일 잘되는거같아”는 전반 정상 의견으로 보존하며 항목별 합격으로 확대하지 않는다. 기기·브라우저와 다음 네 항목에 통과/문제/미실행을 답한다.

1. 한국어 조합 입력 중 Enter 오발송 없음, 화면 키보드가 열려도 작성창·전송 버튼 표시.
2. 첨부가 처리 완료되고 전송 가능.
3. 무료 모델 생성 중 새로고침 후 약30초 뒤 답변 완료, 누락·중복 없음.
4. TalkBack/VoiceOver에서 전송·첨부·중지 버튼 이름 및 생성/완료 상태 안내. 가능하면 PC Tab 이동/버튼 실행도 확인.

### N14 착수 판정

현재 운영 전환 착수 불가. 모바일 필수 항목/스크린리더는 사용자 수동 인수 통과했지만 이미지 성공 인수가 아직 없다. 준비 문서·읽기 전용 조회는 가능하지만 실제 전환은 하지 않는다. 두 인수가 통과하면 N13 완료 판정 후 실제 release/데이터 초기화·보존 경로/복구 범위를 재확인해 N14를 진행한다. 항목을 제외하려면 명시적 출시 범위 조정과 잔여 위험 기록이 필요하며 이번 요청은 제외 승인이 아니다.

문서 검증만 수행했다. 제품/설정/계정/DB/운영 서비스 변경·추가 생성 호출 없음. 기존 인수는 재사용하며 런타임 전체 회귀를 중복 실행하지 않는다.


## 2026-10-02 N13 공인 HTTPS 서버 인수 (최신, 부분 완료)

- 적용: 현재 작업 폴더의 API/Web을 Linux에서 다시 빌드한 격리 환경. 운영 DB·계정·저장소와 분리했으며 운영 컨테이너 5개는 healthy/Up19h였다. 제품 코드·DB schema·의존성·lockfile·공인 HTTP 목적지 정책은 변경하지 않았다. 신규 시험 파일은 scripts/prepare-n13-server.py, scripts/enable-n13-test-https.sh, scripts/n13-mobile-provider.cjs, apps/web/test/n13-server-acceptance.mjs이며 ESLint에 정확한 시험 파일을 등록했다.
- 환경: mihoservice_server /tmp/modelnaru-n13-server-naRXQ0, 전용 PostgreSQL17/modelnaru_test 및 API/Web/gateway/mobile 컨테이너, 전용 frontend/backend network·저장소·생성 계정. gateway는 127.0.0.1:32776에만 바인딩했다. API CPU0.75/RAM768MiB, Web0.5/512MiB, DB0.5/256MiB, gateway0.25/128MiB, 무료 mock0.1/128MiB. 현재 lock SHA256 312c286dfe43f49b83ac74f86985306652c810d36df898cafe0b75b366326fbe가 기존 Linux dependency 이미지와 일치함을 확인하고 code-only 소스만 전송·재빌드했다. build는 network none이었다.
- HTTPS 완료: 사용자가 sudo로 새 시험 Nginx site와 Certbot 인증서를 설치했다. https://test-chat.mihoservice.xyz 는 PC·휴대폰의 동일 반응형 Web이다. 유효한 공인 인증서(2026-12-30 만료), nginx -t/reload, Node 기본 CA 및 Edge 기본 인증서 검증, 실제 관리자 비밀번호/TOTP 로그인·Secure HttpOnly cookie를 통과했다. 모델 HTTPS는 별개로 https://api.llmgateway.io/v1을 사용했다. 기존 운영 site 파일은 수정하지 않았다. 공유 host Nginx는 사용자가 새 site 추가 후 graceful reload했다.
- 유료 호출: 사용자가 승인한 gemini-pro-latest 이미지1회·제목1회만 실행했다. 사전 모델 조회의 가격/streaming/vision 확인과 입력2560·출력320 합산 예상 $0.00896≤$0.01 후 호출했다. DB usage 원장 chat/title 각1개, 총2개. 수신 usage 기준 비용 추정 $0.006342이며 청구서 실비 확정은 아니다. 키·프롬프트·생성 본문·원본 SSE를 증거에 저장하지 않았다.
- 실제 이미지: 브라우저 PNG/PDF 업로드와 이미지 budget1024 전달 뒤 max256 생성은 failed/CHAT_OUTPUT_LIMIT였다. HTTP200/text/event-stream, duration4775ms, known usage1221/252, finish_reason=length, 내부 원인 OUTPUT_TOKEN_LIMIT·처리 단계 termination. 실패 이벤트도 안전 진단에 포함됐다. 이미지 색/도형 반영은 확인하지 못했으며 성공 인수로 처리하지 않는다. 승인된 두 호출을 소진해 추가 유료 재시도는 하지 않았다.
- 실제 제목 완료: 무료 mock의 정상 main 이후 지정 Gemini 제목1회가 고정64토큰/15초 계약에서 completed·auto, 13글자, 2629ms, known usage84/59였다. 보조 호출 DB 원장도 1개였다. 이후 전역 제목 Provider를 null로, 유료 모델을 disabled로 바꿔 휴대폰 시험에서 추가 유료 호출을 막았다. 제목 예산 계약 변경 없음.
- 전체 스캔 PDF 완료: 공인 HTTPS Edge 실제 file input → 한국어 raster PDF upload → 서버 Poppler/Tesseract kor+eng → ready/page1/OCR1 → 추출문 저장 → 첨부 ID를 포함한 HTTP job → 무료 OpenAI 호환 Provider가 실제 messages의 고정 OCR 문구를 확인 → HTTP200 SSE terminal/completed → 대화 삭제·파일 정리. API storedFileCount/queuedFileCount/storedBytes 모두0, 별도 시험 DB SELECT count(*) FROM attachments도0이었다. OCR 엔진·실제 HTTP/UI/DB는 실제 경로이며 마지막 답변은 무료 mock이다. 앞선 유료 답변 실패를 OCR/이미지 의미 인수의 성공으로 바꾸지 않는다.
- 시험 fixture 보완: 처음 GET 대화 응답을 중첩 객체로 오인한 접근, 재사용 브라우저의 이전 대화 선택, OCR 단어 사이 공백을 고려하지 않은 문자열 검사를 수정했다. 마지막 검사는 기존 OCR engine 시험과 동일한 공백 정규화이며 UTF-8 stream decoding도 보존했다. 제품 결함은 발견하지 않았다. 초기 OCR 검증 실패는 보존하며 최종 OCR_ONLY exit0, title-only exit0, 최초 통합 호출은 실패했다. allChecksPassed=false를 유지한다.
- 재현: 작업 PC에서 MODELNARU_BROWSER_MODULE을 설치된 Playwright index.mjs 경로로 지정하고 MODELNARU_N13_SERVER_OCR_ONLY=1, MODELNARU_N13_SERVER_TITLE_ONLY=0으로 node apps/web/test/n13-server-acceptance.mjs를 실행했다. OCR 모드는 제목 null을 먼저 확인하며 생성은 무료 mock만 사용한다. 기본 모드/title-only의 유료 호출을 새 승인 없이 반복하지 않는다. 안전 증거 tmp/n13/server-acceptance-result.json, server-safe-audit.json, gateway-pro-discovery.json. 최종 DB 첨부 count0을 다시 조회해 audit의 uploadFileCount와 관측 시각을 갱신했다. acceptance result의 ocrFileCleanup도 파일0을 확인한다.
- 최종 검사: 신규 Node harness/fixture node --check, 정확한 파일만의 ESLint·Prettier, 저장소 git diff --check exit0. 서버 준비 Python 구문과 HTTPS shell bash -n 및 현재 Linux API/Web 실제 build는 통과했다. lint 첫 실행의 CommonJS require 금지는 단독 cjs fixture 한 줄에 사유를 기재해 해소했으며 제품 규칙을 완화하지 않았다. 기존 전체 API/Web 회귀를 이 변경에서 다시 실행한 것으로 주장하지 않는다.
- 정리/보존: 자동 Edge 프로세스와 사용자가 승인한 PC 시험 비밀번호/TOTP 복사본은 finally에서 삭제했다. source archive의 서버 복사본·중간 build container/image를 정리했다. SSH 터널은 없다. 휴대폰 인수를 위해 전용 5개 컨테이너·2개 network·2개 image·시험 폴더·전용 Nginx site/인증서는 의도적으로 유지한다. 종료 후 정리는 DEPLOYMENT_RUNBOOK.md 최신 N13 절을 따른다. 운영 자원 삭제 금지.
- 남은 필수: 실제 이미지 내용 반영, 실제 휴대폰 IME/키보드/첨부/생성 중 새로고침·재접속, TalkBack/VoiceOver·키보드 탐색. 사용자가 모바일 전반 정상 의견을 보고했으며 개별 체크리스트·기기/브라우저 확인 범위는 대기다. 다른 실제 Provider는 fixture 지원 수준, Linux24시간 부하·host reboot는 미검증 범위다. N13 부분 완료, N14 대기.

### 2026-10-02 사용자 모바일 확인

사용자가 “모바일 잘되는거같아”라고 보고했다. 모바일 전반 사용에 특이 문제를 보고하지 않은 사용자 확인으로 기록한다. 기기/브라우저와 IME·화면 키보드·첨부·생성 중 새로고침/재접속·스크린리더의 개별 실행 여부는 아직 확인되지 않았다. 항목별 모두 통과나 N13 완료로 확대하지 않는다. 확인 범위를 추가 요청했고 시험 환경은 유지한다. 제품 변경·추가 모델 호출 없음.

### 사용자 실기기 확인 기준

https://test-chat.mihoservice.xyz 에 시험 사용자 n13acceptance로 로그인한다. 비밀번호는 서버 private/mobile-credentials.json을 본인 터미널에서 확인하고 채팅에 전송하지 않는다. 모델 n13-mobile-fixture만 사용한다(무료·약30초 응답). 기기/OS/브라우저와 각 항목의 통과/문제/미실행을 기록한다.

1. 한국어 조합 중 Enter가 오발송하지 않는가.
2. 화면 키보드가 열려도 작성창·전송 버튼이 보이고 가로 넘침이 없는가.
3. 첨부 처리 상태 확인·전송이 가능한가.
4. 생성 중 새로고침 후 계속 생성하며 약30초 뒤 답변이 누락·중복 없이 완료되는가.
5. TalkBack/VoiceOver가 버튼 이름과 생성 상태를 안내하는가. PC Tab 탐색도 결과를 기록한다.


## 2026-10-02 N13 잔여 시험 (실행 종료·일부 통과/자동 제목 실패)

- 변경 범위: 기존 apps/web/test/n13-integration.mjs의 LOCAL_REMAINING 모드와 apps/api/test/n13-ocr.mjs 한국어 합성 raster fixture. 제품 코드·schema·의존성·운영 설정·키 파일은 변경하지 않았다. Gateway 모드를 끄고 상용 호출 없이 승인된 keyless gemma4-12b만 사용했다.
- 환경/명령: fresh PostgreSQL17 전용 컨테이너 modelnaru-n13-remaining-postgres-test, 전용 network modelnaru-n13-remaining-test, 서버 loopback32775↔PC SSH tunnel45439. 기존 build의 별도 API/Web/mock와 Edge·검증된 자체 인증서 HTTPS. MODELNARU_TEST_DATABASE_URL은 실행 환경에만 제공했다. 기존 Playwright/OpenSSL 경로, MODELNARU_N13_GATEWAY_TEST=0, LOCAL_BASE=http://192.168.0.12:8080/v1, LOCAL_MODEL=gemma4-12b, LOCAL_REMAINING=1, SOAK_SECONDS=0을 지정해 node apps/web/test/n13-integration.mjs를 실행했다(변수는 모두 MODELNARU_N13_ 접두사, DB/browser/OpenSSL은 기존 harness 명칭).
- 최종 실행: 8개 PASS, 자동 제목 정상 완료 assertion 실패로 종료 코드1. 기존 TLS/로그인·실제 UI 새로고침·일반 설정 제목 보존·취소·반응형 5개와 첨부 2개·실제 요약1개가 통과했다. 마지막 실패 때문에 requests 전체 배열은 해당 실행에 저장되지 않았으므로 HTTP 총 건수는 주장하지 않는다. 이후 finally에서 실패 시에도 execution-result.json을 기록하도록 보완했고 구문/lint로 확인했다. 이 기록 보완만을 위해 실제 모델을 추가 호출하지 않았다.
- 첨부 실제 HTTP: 텍스트 upload201→metadata200/ready→pending→PATCH200→job202/완료. mock Provider가 추출문 marker를 실제 요청에서 확인했고 DB message_id 연결·pending0을 검증했다. 텍스트 PDF는 page1/OCR0, PNG16×16 ready. 손상 PDF upload422/FILE_PDF_INVALID, failed 원본의 retry도 같은422/code 보존, 다른 conversation 경로의 파일 조회404, pending 파일3개 DELETE204 및 pending0. 실제 이미지 모델 입력이나 스캔 PDF의 전체 API→OCR 경로는 이 시험으로 대체하지 않는다.
- 실제 요약: main은 mock, 요약 helper만 실제 LAN 소켓으로 호출했다. 오래된 history를 DB fixture로 넣고 실제 HTTP job이 요약을 자동 실행했다. max512, completed·usage1383/195(known), context_summaries1개·covered_message_count1·41글자, 이후 main completed. 예산 추정은 보수적 입력 제한이며 Provider 실측 token과 저장 값의 일치를 확인했다. 앞선 max128 호출은 finish_reason=length에 따른 OUTPUT_TOKEN_LIMIT/CHAT_OUTPUT_LIMIT로 실패했고 summary 미저장·failed/unknown usage를 보존했다.
- 실제 자동 제목: 고정 max64/15초 계약을 유지했다. HTTP200/text/event-stream, 3.565초/63이벤트 후 length→OUTPUT_TOKEN_LIMIT/CHAT_OUTPUT_LIMIT. task/usage failed, usage unknown(usage 이벤트 수신 전 종료), title_source=default 보존, 본 chat completed. 별도 실제 DB 확인에서 title task/usage 각각1개·해당 main quota1개를 검증했다. 성공한 자동 제목 인수로 표시하지 않는다. 현재 모델의 고정 제목 예산 호환성이 남았으며 정책/예산을 임의 완화하지 않았다.
- 시행 중 fixture 문제: 첫 실행의 summary input budget에서 newest turn조차 들어가지 못한 설정과 usage_events의 존재하지 않는 created_at 조회를 수정했다. 제품 결함이 아니며 첫 실행의 첨부/정상 생성 증거는 attempt-1에 보존했다. 두 번째 기본 생성은 max64 length 실패였고 usage unknown·quota charged·GET/SSE 정확 복원/terminal이었다(attempt-2). 이미 통과한 기본 생성은 이후 잔여 모드에서 반복하지 않는다. 실제 keyless 호출 총5회(일반 생성2·요약2·제목1), 제품의 자동 재시도 없음.
- 한국어 OCR: Windows Malgun Gothic으로 개인정보 없는 고정 raster를 기존 승인 파일에 포함했다. 서버의 기존 API runtime 이미지 sha256:c688a03b51ec2784ccf3defdbbdd714f52d5cb92cd010eaa205a6db35edc45d3에서 승인된 파일3개만 read-only mount, network none/read-only/CPU0.5/RAM512MiB/tmpfs128MiB. 실제 Poppler/Tesseract kor+eng으로 영문과 한국어 2문장·숫자12345 assertion, page limit/손상 PDF/성공·실패 임시 정리 통과·exit0. 최초 /fixture mount의 pdfjs 의존성 탐색 오류는 이미지 원래 /workspace/apps/api 경로에 파일3개를 mount해 해결했다. 임의 사용자 PDF의 OCR 품질 보장은 아니다.
- SHA256 로컬/원격 일치: n13-ocr.mjs 55e234c54b605f5178af7ac3ec90fd77b62764fc50335548af803a46f46b23a1; 나머지 두 module hash는 이전 OCR 기록과 동일. 안전 증거: tmp/n13/local-remaining/remaining-result.json, title-failure-isolation.json, provider-response-diagnostics.json, attempt-1~3; tmp/n13/korean-ocr-result.json. 프롬프트·실제 생성/요약/제목 본문·키·원본 SSE는 증거에 저장하지 않는다. chars/byte/token과 고정 내부 원인만 저장한다.
- 최종 로컬 검사: 제목·요약·응답 진단 기존 회귀 3개 파일/29개 통과, 두 harness 구문·lint·Prettier 확인. 기본 저장소 줄바꿈 설정의 git diff --check exit0. 실행 로그는 tmp/n13/remaining-regression.log. 제품 코드의 추가 변경/전체 build 재실행은 없었다.
- 최종 정리: API/Web/Edge/mock/proxy/private config/cert 종료, DB/network 제거, SSH tunnel 종료, OCR 컨테이너·승인 임시 폴더 삭제. 소유 Node/private 폴더/터널 listener0, 원격 소유 시험 컨테이너0. 운영 컨테이너5개 healthy/Up18h·미변경. 구문/lint 및 git diff --check 통과(기존 CRLF 경고와 구분).
- 남은 차단/범위: (1) gemma4-12b 자동 제목은 고정64에서 실패하므로 호환하는 제목 모델의 성공 인수 필요. (2) 서버 앱은 공인 HTTP:8080을 등록할 수 없어 같은 모델의 지원 HTTPS endpoint 또는 명시 정책 결정 필요. (3) 별도 공인 Web HTTPS와 실제 모바일/IME/스크린리더 환경·결과 없음. (4) PC에 Tesseract가 없어 전체 스캔 PDF의 실제 HTTP→OCR는 Linux 격리 API 환경이 필요하며 현재 승인된3개만의 engine 검증과 분리한다. (5) 실제 이미지 모델 입력 및 나머지 상용 Provider는 대상/자격증명/호출 한도 미확보. 기존 fixture 지원 등급을 넘겨 주장하지 않는다. 24시간 Linux 부하는 미보장 범위이며 기존5분·N12 설치/재시작 증거를 재사용한다. N13 부분 완료·N14 대기 유지.


## N13 복구 모델의 앱 경로 후속 (완료)

- 사용자 "일단 테스트 계속해"로 기존 LOCAL harness를 이어서 검증했다. 현재 컴파일 API·production Web·실제 Edge·테스트 인증서 HTTPS proxy·새 격리 PostgreSQL 17을 사용했다. 실제 custom 모델은 작업 PC에서 승인된 사설 literal http://192.168.0.12:8080/v1의 gemma4-12b이며 상용 Gateway 모드는 껐다. 테스트 키 파일을 읽지 않고 운영 설정/DB/서비스를 사용하지 않았다.
- 결과: 전체 통합 6개 검사 통과(exit 0), 브라우저 HTTP 응답 63건·오류 0개. 실제 관리자 custom 등록·수동 모델 활성화·사용자 권한 부여 뒤 생성 POST 1회/max64를 실행했다. job completed·본문 2 byte·usage72/39·usage_known=true·quota charged였다. chat usage event와 quota reservation이 각각 1개이며 GET/DB 저장값이 일치했다.
- SSE: 생성 pending snapshot을 받자마자 첫 연결을 끊었다. 취소 API는 호출하지 않았다. 재연결 GET snapshot은 streaming이었고 후속 HTTPS SSE terminal을 수신했다. GET revision 이하 event는 제외하고 이후 revision이 연속인지 확인한 뒤 snapshot+SSE 본문/revision을 최종 GET과 비교해 누락/중복 없이 일치했다. 이는 복구된 실제 모델의 생성 지속/재접속 결과이며 기본 mock UI 새로고침 회귀도 함께 통과했다.
- 안전 진단: HTTP 200/text/event-stream, header15,542ms·첫 byte16,204ms·전체17,463ms, 수신9,728 byte·37 chunk·38 data event, outcome/stage completed·원인/공개 오류 null. 원본 prompt·생성 본문·raw event는 새 결과에 저장하지 않고 contentBytes만 기록했다. 실행 절대 시각과 상세 메타데이터는 증거 JSON을 따른다.
- 증거 tmp/n13/local-restored/local-result.json, result.json, provider-response-diagnostics.json 및 화면 캡처. LOCAL 모드 결과를 별도 폴더로 분리해 이전 Gateway/부하 증거를 보존했다. 이미 통과한 대용량/5분 부하는 중복 실행하지 않았다. harness eslint/node --check와 git diff --check 통과. 이번 수정은 시험 harness뿐이며 제품 코드/API/DB schema/의존성은 변경하지 않았다.
- API/Web/browser/mock/proxy/private fixture와 전용 PostgreSQL modelnaru-n13-localapi-postgres-test·network modelnaru-n13-localapi-test·loopback tunnel45437을 정리했다. 전용 원격 container/network 없음, 로컬 private 폴더·터널 listener·N13 Node process 각0개, 운영 container 5개 healthy를 최종 확인했다.
- 범위: 작업 PC의 승인 사설 모델에 대한 실제 앱/DB/SSE 인수는 통과했다. 서버의 공인 HTTP :8080 직접 생성 증거는 이전 절과 별도다. 서버 앱에서 공인 HTTP 등록을 허용한 것은 아니므로 지원 HTTPS endpoint/목적지 정책 선택과 공인 Web HTTPS·실기기 인수는 여전히 남는다. N13 부분 완료·N14 대기를 유지한다.

## 2026-10-01 N13 로컬 모델 복구 재확인 (직접 연결 통과·앱 등록 경로 대기)

- 사용자 복구/사용 승인 뒤 PC·mihoservice_server의 제공 도메인 models GET이 정상 응답했다. 모델 5개를 확인했다. 사용자는 192.168.0.12:8080이 서버망이 아니라 작업 PC 쪽 망임을 명시했다. 서버에서 그 주소로 timeout인 것을 복구 실패로 판정하지 않는다. 서버→작업망 라우팅 변경은 수행하지 않는다.
- 새로 제공한 http://210.223.161.68:808/v1/models는 서버 5.002초·PC 5.008초 connect timeout(HTTP 000)이었다. 도메인과 같은 공인 IP의 :8080/v1/models는 서버·PC 모두 HTTP 200(약 37/44ms)이었다. 사용자가 808은 오타이고 8080이 맞다고 확정했다. 이후 대상은 :8080이다. 주소/포트는 관리자 시험 문맥의 승인 대상이며 일반 사용자 진단 응답에 노출하지 않는다.
- 서버의 일회용 컨테이너 modelnaru-n13-local-recheck에서 domain:8080 models GET HTTP 200과 gemma4-12b 실제 생성 1회를 실행했다. keyless·max_tokens=64·stream/include_usage 사용. HTTP 200/text/event-stream·finish_reason=stop·[DONE] 수신, 생성 본문 2 byte, usage 21/49, 48 data event·수신 12,270 byte, header 약 20.318초·전체 22.230초로 완료했다. 모델 목록 당시 unloaded였지만 지연 원인을 특정하지 않는다. 프롬프트·본문·raw event·models args/preset은 증거에서 제외했다.
- 증거 tmp/n13/local-model-restored-probe.json. 운영 API image는 Node runtime으로만 재사용했고 운영 env/mount/config/network는 복사하지 않았다. 컨테이너는 read-only·uid 1000·CPU 0.25·RAM 128MiB·cap-drop/no-new-privileges·--rm으로 실행했고 제거를 확인했다. 운영 5개 컨테이너 healthy, Gateway/상용 Provider 호출 0회·키 파일 접근 없음. 제품·DB/schema·의존성·라우팅·방화벽은 변경하지 않았다.
- 인수 범위: 서버 Docker의 원격 모델 TCP/HTTP/SSE/usage 직접 연결은 통과했다. 현재 SECURITY_SPEC.md N02는 공인 목적지에 HTTPS, 로컬 HTTP에는 정확한 사설 literal IP:port만 허용하므로 공인 HTTP domain/IP는 앱 custom 등록 대상이 아니다. 결과의 applicationPolicyAcceptance=false는 이 구분이다. 앱 job/DB/quota/GET 재연결의 서버 환경 인수는 이번 직접 요청으로 대체하지 않는다. 같은 모델의 공인 HTTPS endpoint 확보 또는 사용자 요청에 따른 별도 목적지 정책 변경/설계가 다음 조건이다. 해당 정책 변경은 이번 시험에서 수행하거나 승인받은 것이 아니다. 공인 Web HTTPS·실기기 인수도 남아 N13 부분 완료·N14 대기를 유지한다.

## 2026-10-01 N13 진단 적용 Gateway 재시험 (정상 생성 인수 통과)

사용자 "다음작업시작해"로 직전에 제시한 gemini-3.8-flash/256토큰/추가 1회/예상 $0.01 이내의 실제 재시험을 승인했다. 새로운 전용 PostgreSQL 17·network·loopback SSH tunnel과 현재 API 진단 빌드로 기존 Gateway harness를 실행했다. 기본 TLS/키 확인/암호화 등록/UI/API 6개 및 실제 Gateway HTTP/SSE·usage/quota 검사 1개, 총 7개 인수가 통과했다(exit 0). 브라우저 HTTP 응답 60건·오류 0개다. 이전 572초 실패의 JSON 증거는 tmp/n13/gateway-256-no-diagnostic-result.json에 보존했다. 아래 진단 보완의 "추가 실제 호출 없음"은 그 이전 로컬 보완 작업의 범위다.

- 실제 생성은 completed·errorCode=null, 본문 2 byte, input/output 56/100, usage event completed·usage_known=true·quota charged였다. 실제 HTTPS SSE terminal과 GET job·DB의 일치를 확인했다. 유료 chat POST는 이번 1회이며, 이전 64토큰/256토큰 실패를 합친 전체 실제 생성 시도는 3회다. 자동 추가 재시도는 없다. 이번 승인 범위도 소진됐다.
- 안전 진단: HTTP 200, Content-Type text/event-stream, header 346ms, 첫 byte 15,346ms, 마지막 byte 249,098ms, 전체 249,131ms. 수신 4,701 byte·20 chunk·5 frame·5 data event([DONE] 포함), outcome/stage completed, 내부 원인/공개 오류 null이었다. DB job 생성부터 종료 commit까지는 약 251초다. 첫 byte는 생성 본문 도착 시간과 같다고 단정하지 않는다. 지연 원인/운영 응답 시간 합격까지 확정하는 결과는 아니다.
- 증거: tmp/n13/gateway-256-result.json(안전 진단 포함), gateway-result.json(usage/quota), gateway-integration-result.json(7개 검사/HTTP 상태), provider-response-diagnostics.json(공통 진단). 생성 본문은 저장하지 않고 contentBytes만 기록했다. 파일을 테스트 키와 메모리 비교해 키가 없음을 확인했고 .env 원문을 출력/원격 복사하지 않았다. pricing 기반 입력 1024/출력 256 예상 상한 $0.001728은 $0.01 이내이며 실제 청구 비용 확인은 아니다.
- API/Web/browser/mock/proxy/private fixture는 harness finally에서 정리했다. 전용 컨테이너 modelnaru-n13-gatewaydiag-postgres-test·network modelnaru-n13-gatewaydiag-test·loopback tunnel 45436을 정리했다. 전용 원격 자원 없음, 로컬 private 폴더/Node/터널 listener 0개, 운영 5개 컨테이너 healthy를 확인했다. 운영 서비스/DB/config·사용자 .env·의존성·제품 코드는 변경하지 않았다. 문서 diff 검사는 통과했다.
- 판단: 선택한 LLM Gateway 모델의 정상 생성 인수와 진단 수집은 통과했다. 이전 CHAT_PROVIDER_RESPONSE_INVALID는 원본 응답/진단이 없어 원인을 소급 확정할 수 없고, 이번 성공만으로 수정된 결함이나 모든 Provider 지원을 주장하지 않는다. N13은 서버→LAN 연결 timeout 및 Web 앱 공인 HTTPS/실기기 미확보 때문에 부분 완료이며 N14는 대기다.

## 2026-10-01 N13 응답 진단 보완 (완료·추가 실제 호출 없음)

- 적용: apps/api/src/chat-streaming.ts 공통 처리기에 기본 process 로그 provider_response_diagnostic를 추가했다. HTTP 상태·allowlist Content-Type·헤더/첫 byte/마지막 byte 시각/경과·byte/chunk/frame/data event 수·실패 단계·고정 내부 원인 코드·기존 공개 오류를 기록한다. 상세 필드/보존 기준은 ADMIN_LOGGING_SPEC.md N13 절이 원장이다. 키·URL·prompt·생성 본문·임의 upstream 필드·예외 문구는 제외한다.
- 검증 전 JSON/구조/finish/UTF-8/framing 실패는 공통 catch/finally에서 진단한다. 기존 원본 onRawEvent 위치를 옮기거나 실패 원문을 저장하지 않았다. raw callback이 호출되지 않은 실패에도 진단 1건이 남는 assertion을 추가했다. 원본 trace 비활성 상태의 실제 loopback HTTP/SSE fixture에서도 HTTP 상태·수신·실패 단계와 안전 로그를 확인했다.
- 새 fixture apps/api/test/provider-response-diagnostic.test.ts 21개: malformed JSON, schema/error event, unknown finish, premature DONE, incomplete EOF/frame, empty/oversized frame, invalid UTF-8, body interruption, 성공/heartbeat/event count, 0 byte chunk, output token/byte/refusal, HTTP 502/204/Content-Type 마스킹, header/idle/total timeout, 취소/network error, callback 실패 비간섭 및 기밀 sentinel 비노출을 검사했다.
- 실행: pnpm --filter @modelnaru/api test — 43개 file·229개 통과, 실DB 조건부 6개 제외. pnpm --filter @modelnaru/api exec vitest run test/provider-response-diagnostic.test.ts test/chat-streaming.test.ts — 2개 file·57개 통과(최종 재실행 포함). 증거 tmp/n13/diagnostic-api-regression.log와 diagnostic-fixture.log. API typecheck/build, 변경 3개 코드 파일 eslint, harness node --check, git diff --check 통과.
- harness 보완: stdout에서 고정 진단 marker와 허용 필드만 수집한다. 다음 실행의 provider-response-diagnostics.json 및 gateway-256-result.json에 진단을 보존하고 생성 본문 대신 contentBytes만 기록한다. GET/SSE 결과와 진단 누락 여부를 성공 assertion 전에 보존한다. 이번에는 실DB/브라우저 전체 harness를 재실행하지 않았고 그 경로는 구문/lint/타입 기반 검증만 했다. 운영·키 파일·DB/schema·의존성 변경은 없다. 모든 네트워크 fixture는 loopback으로 종료/정리했으며 외부 Provider 호출은 0회다.

### 실제 재시험 조건 (위 1회 실행 완료·향후 추가 호출은 새 승인 필요)

1. 위 시험까지 실제 생성 3회 승인 범위는 소진됐다. 향후 추가 호출에는 선택 모델·출력 예산·생성 횟수·예상 비용 상한의 새 승인이 필요하다. 이번 gemini-3.8-flash/256토큰/1회/$0.01 이내 승인을 재사용하지 않는다. 승인 뒤 최신 모델 가격/streaming 정보로 예상 상한을 다시 확인한다. 실제 청구 비용은 별도 증거 없이는 확정하지 않는다.
2. 새 테스트 PostgreSQL·계정·network·loopback tunnel을 만들고 운영 서비스/DB/config/key를 재사용하지 않는다. API는 이 진단 보완 빌드로 실행한다. 사용자 .env.n13-test를 로컬 메모리로만 읽으며 자식 환경에서 키를 제거한다. 원격 DB에는 임시 master key로 암호화한 credential만 넣는다.
3. MODELNARU_N13_GATEWAY_TEST=1, MODELNARU_N13_GATEWAY_MAX_OUTPUT_TOKENS=256와 MAX_GENERATIONS=1을 확인한다. 실제 chat POST는 기존 fetch 경계의 1회 제한을 유지하고 보조 유료 제목/요약이 없는 짧은 질문을 사용한다. requestTraceLimit=0을 유지한다. 유료 자동 재시도/다른 모델 전환은 하지 않는다.
4. 실제 HTTPS SSE terminal·GET job·usage/quota와 안전 진단을 함께 보존한다. 완료/본문 존재/usage 일치/charged가 모두 맞아야 정상 인수다. 실패하면 stage/internalCause/httpStatus/contentType/count/timing으로 분류하며 이번 기존 실패 원인을 추측해 parser 기대값을 완화하지 않는다. JSON_INVALID 등 진단만으로 원본 payload를 복원하거나 upstream blame을 확정하지 않는다.
5. 결과와 미검증 범위를 원장에 기록하고 API/Web/browser/proxy/mock·DB/container/network/tunnel/private fixture를 정리한다. 전체 요청은 기존 30분 상한을 따른다. 정상 생성 인수가 통과해도 서버→LAN 및 공인 Web HTTPS·실기기 차단은 별도로 남는다.

## 2026-10-01 N13 LLM Gateway 실제 인수

### 256토큰 재시험 (실행 완료·정상 생성 인수 실패)

- 사용자 "시작해"로 추가 생성 1회·출력 256토큰·예상 $0.01 이내를 승인했다. 사용자 .env를 변경하지 않고 process 환경으로 출력 예산만 지정했다. 가격 메타데이터 기준 입력 1024/출력 256토큰의 예상 상한은 $0.001728이며 실제 청구 금액 증거는 아니다.
- 새 전용 PostgreSQL 17 컨테이너·network·loopback SSH tunnel에서 기존 실제 HTTP/HTTPS SSE harness를 실행했다. 키 확인·모델 조회·암호화 등록 및 기본 UI/API 검사 6개가 통과했고 유료 chat POST 1회를 확인했다. runner는 Gateway의 completed assertion에서 exit 1로 종료됐다. 전체 인수 통과로 해석하지 않는다.
- 실제 job은 약 572초 후 failed/CHAT_PROVIDER_RESPONSE_INVALID, 본문 0 byte, input/output null로 종료됐다. 실제 HTTPS SSE terminal은 수신했다. 격리 DB에서 usage event failed·usage_known=false·quota charged를 확인했다. unknown usage를 0이나 정상 성공으로 처리하지 않았다. 실제 청구 비용은 확인하지 않았다.
- 증거: tmp/n13/gateway-256-no-diagnostic-result.json(후속 시험 전에 보존한 기존 결과). 실패 assertion 전에 실제 GET 결과·SSE terminal·유료 호출 수를 저장했고, DB에서 확인한 duration/usage/quota를 추가했다. requestTraceLimit=0으로 원본 Provider 응답은 보존하지 않았으므로 비정상 응답의 구체적 형식과 Gateway/상위 Provider/API parser 중 원인은 확정할 수 없다. 이 상태는 전체 timeout(30분) 결과가 아니다. 같은 실행에서 추가 유료 재시도는 하지 않았다.
- 컨테이너 modelnaru-n13-gateway256-postgres-test, network modelnaru-n13-gateway256-test, loopback tunnel 45435, API/Web/browser/mock/proxy/private fixture를 정리했다. private 폴더·시험 Node·터널 listener 0개, 원격 전용 컨테이너/network 없음, 기존 운영 5개 컨테이너 healthy를 확인했다. .env.n13-test는 보존·Git ignore 확인했다. git diff --check 통과. 아래 64토큰 시험은 별도 승인으로 실행한 이전 결과다.

사용자가 .env.n13-test의 테스트 키와 gemini-3.8-flash를 입력하고 실행을 요청했다. 기존 n13-integration.mjs에 Gateway 모드를 추가해 실제 관리자 등록/키 검증/모델 discovery와 암호화 저장, 사용자 job·HTTPS SSE를 실행했다. 키를 로그/문서/자식 process 환경에 기록하지 않으며 원격 DB에는 임시 master key로 암호화된 credential만 저장했다. 실제 유료 chat POST는 fetch 경계에서 1회로 제한하고 나머지 outbound는 기존 mock 또는 승인된 Gateway 경로만 허용했다.

- 현재 authenticated 모델 목록 144개와 선택 모델의 streaming·가격 메타데이터를 확인했다. 입력 예산 1024와 출력 64토큰으로 추산한 비용은 설정된 $0.01 이내였다. 관리자 API의 /key 검증·모델 동기화·등록과 키 비노출/암호화 assertion은 통과했다.
- 실제 생성 1회는 failed/CHAT_OUTPUT_LIMIT였다. 본문 2 byte(부분 답변 OK), input/output usage 56/60, usage_known=true, usage event failed와 quota charged를 확인했다. 정상 종료를 완료로 처리하지 않은 것은 기존 Provider length 계약과 일치한다. 모델 출력 상한이 이 요청의 정상 종료를 보장하지 못했으므로 성공 인수로 표시하지 않는다.
- 증거 tmp/n13/gateway-64-result.json. 첫 실행은 실패 결과 assertion 이전에 파일을 쓰지 않아 실제 테스트 DB의 제한된 상태/usage 값만 다시 읽어 보존했다. 후속 runner는 성공/실패를 assertion 이전에 기록하도록 보완했다. 키 원문은 읽기 출력하지 않았다.
- 당시 지정했던 1회 한도에 도달해 같은 실행에서는 추가 호출하지 않았다. 이후 사용자의 별도 승인으로 위 256토큰 재시험 1회를 실행했다. 두 실행 합계 유료 POST는 2회이며 추가 승인 없는 재호출은 금지한다. 사용자 .env의 키/모델/설정은 임의 수정하지 않았다.
- 첫 실행의 API/Web/browser/mock/proxy/private fixture 및 Gateway 전용 DB/network/tunnel은 정리했다. 운영 서비스는 변경하지 않았다. 변경 mjs eslint는 실행 전 통과했다.

## 2026-10-01 N13 잔여 인수 재개

- 후속 LLM Gateway: .env.n13-test를 만들고 기존 Git ignore 적용을 확인했다. 실제 키는 사용자 입력 대기다. 준비 파일만 생성했으며 실제 Gateway 인증/생성은 미실행이다. 실제 시험은 현재 격리 HTTP/API/DB harness를 재사용하고 키를 원격 서버에 복사하지 않는다.

적용: 아래 첫 N13 인수 이후 사용자 요청으로 이어진 작업이다. 현재 제품 코드/DB/schema/의존성은 변경하지 않았다. 최신 판정은 이 절이 이전의 OCR 승인 대기·보조 호출 미실행 기록보다 우선한다.

### 완료한 추가 검증

- 실제 보조 호출 강제 종료: 기존 apps/api/test/chat-jobs-http-postgres.test.ts harness를 확장했다. 실제 HTTP로 제목 생성과 요약 생성을 시작하고 API child에 SIGKILL 후 새 API를 기동했다. 제목의 원래 chat job은 completed와 본문/usage 3/4를 보존했고 title task/usage/conversation title_status는 failed, 부분 usage 7/2를 보존했다. 요약은 chat job이 CHAT_SERVER_RESTARTED, summary usage는 failed·11/5, quota charged, 새 summary 저장 0건이었다. 두 경우 Provider 호출 수가 재시작 후 늘지 않았다. 이 기존 HTTP 인수 파일 1개 전체가 64.42초·종료 코드 0으로 통과했다. tmp/n13/auxiliary-restart.log 참조.
- 요약 fixture 첫 실행은 출력 기본값을 생략해 요청이 보조 호출에 도달하지 않아 실패했다. 기존 N08와 같은 maxOutputTokens=64를 명시해 인수 경로를 만들었다. 제품 정책/기대값은 완화하지 않았다. 추가 SQL 반환 타입을 명시한 뒤 변경 시험 eslint·API typecheck 통과.
- 실제 OCR: 사용자에게서 파일 3개 전송의 명시적 승인을 받은 뒤 실행했다. 기존 modelnaru-api 이미지의 poppler/tesseract runtime에 현재 pdf-ocr.js/pdf-attachments.js와 n13-ocr.mjs만 read-only mount했다. network=none/read-only/CPU0.5/RAM512MiB/tmpfs128MiB이며 운영 env/config/data mount는 없다. 1페이지 이미지 전용 PDF가 실제 kor+eng Tesseract에서 영문 문자열 MODEL NARU OCR ACCEPTANCE로 인식됐고, page limit·invalid PDF 오류와 성공/실패 임시 폴더 정리가 통과했다. 한국어 인식 품질이나 전체 새 API 이미지/첨부 HTTP 인수를 이 결과로 주장하지 않는다.
- OCR 첫 fixture는 폰트에 의존하는 text PDF→raster 경로에서 PdfOcrNoTextError로 실패했다. 해당 raster의 원인을 별도 확정하지 않고 Windows Arial로 만든 고정 raster를 script에 포함해 폰트에 의존하는 fixture 생성 단계를 제거했으며 재실행 종료 코드 0을 확인했다. 사용자 제공 PDF나 개인정보는 없다.
- 실행 파일 대조: 로컬/서버 SHA256 일치. n13-ocr.mjs b50e666483ea4d2ddaddb21f3d030a5e668532935852ff3b5f24c0587306d02b, pdf-ocr.js e3b466788ab1e00f4f00910e819116912ef3e35a8cbcd8d1a1f19ed87274f945, pdf-attachments.js f7d9d58ccdadd4edc46f1bfa0f807314e569237c5863e73455382f6fcbaa340c. OCR 컨테이너와 승인된 원격 파일 3개·임시 폴더는 제거했다.
- 실제 LAN 모델: 사용자가 제공한 mihoservice.iptime.org:8080/v1/models와 사설 192.168.0.12:8080의 목록 조회 성공. 후자는 현재 앱의 승인된 사설 IP/port 계약으로 실제 관리자 API에 keyless custom 등록·수동 모델 추가·활성화·사용자 권한 부여 후 실제 사용자 job API로 gemma4-12b를 호출했다. 정상 completed, 본문 2 byte, input/output 72/26, quota charged를 실제 DB에서 확인했다. authMode none이며 실제 키는 사용하지 않았다. OpenAI mock shim을 거치지 않는 custom pinned transport다.
- LAN 시험 첫 실행은 mock UI의 기본 모델이 실제 모델로 정렬되어 의도하지 않은 테스트 질문을 먼저 전송했다. fixture가 명시적으로 n13-model을 선택하도록 고쳤다. 첫 호출은 20초 대기 후 API 정리로 중단됐으며, 이후 실제 모델에 64토큰 상한의 짧은 질문 1회가 완료됐다. 자동 유료 재시도는 없다.

### 5분 부하·최종 결과와 정리

- 확장한 n13-integration.mjs 최종 종료 코드 0, 인수 8개 통과, 브라우저 API 응답 71건, pageerror/외부 브라우저 요청 0, mock 호출 3회. 별도 승인 LAN 모델 완료 호출 1회는 mock 수에 합산하지 않는다. 결과는 tmp/n13/result.json이다.
- MODELNARU_N13_SOAK_SECONDS=300으로 3,211,264 byte를 5분에 걸쳐 생성했다. 실제 총 313.094초, 정상 HTTPS SSE 수신자와 실제 HTTP 소켓을 pause한 수신자를 함께 연결했다. 느린 수신자는 terminal 이전 280,567 byte에서 연결 종료됐고 정상 수신자의 GET 본문/SSE 재조립은 원문과 정확히 일치했다. 모든 정상 수신 frame은 실제 직렬화 크기 64 KiB 이내였다.
- API 프로세스의 RSS를 1초마다 수집해 최대 295,436,288 byte(약 281.8 MiB)를 관측했고 설정 기준 768 MiB 이내임을 assertion으로 검증했다. tmp/n13/load-result.json에 시계열·최대값·수신자 결과가 있다. Windows API의 단일 5분 시나리오 인수이며 Linux API 컨테이너의 24시간 안정성이나 모든 동시 사용자 조합을 보장하지 않는다.
- 재현 시 기존 N13 환경에 승인된 MODELNARU_N13_LOCAL_BASE와 MODELNARU_N13_LOCAL_MODEL, MODELNARU_N13_SOAK_SECONDS=300을 추가하고 같은 script를 실행한다. 실제 모델 옵션은 둘 다 지정해야 하며 없으면 실제 Provider는 호출하지 않는다. 실제 호출 비용/대상 승인은 실행 전에 확인한다. fixture DB는 빈 public schema만 허용한다. 이번 대상은 사용자 승인 keyless gemma4-12b였다.
- 변경 시험 eslint·API typecheck·git diff --check 통과. 제품 코드 변경이 없어 이전 전체 287개 회귀/build 증거를 재사용하고, 이번에는 보조 호출 추가 HTTP 시험과 확장한 통합 인수를 실행했다. 전체 회귀를 다시 실행했다고 합산하지 않는다.
- API/Web/Edge/mock/proxy·생성 secret/config/cert는 finally로 정리했다. modelnaru-n13-followup-postgres-test(--rm)와 modelnaru-n13-followup-test network, 해당 SSH tunnel을 제거했다. OCR와 LAN probe 컨테이너·원격 OCR 폴더도 없다. 운영 5개 컨테이너는 Up 15 hours/healthy 유지. 사용자 모델 서버 설정·프로세스는 변경하지 않았다.
- 최종 판정: 실행 가능한 독립 잔여 인수는 위 범위에서 완료했다. 서버→LAN 연결과 웹 앱의 공인 HTTPS/실기기 환경 차단이 남아 N13 전체 완료 및 N14 전환 승인은 보류다.

### 최종 환경 차단

- 공개 Provider transport는 현재 secureProviderFetch로 https://api.openai.com/v1/models에 무인증 GET을 1회 실행해 예상 401을 받았다. Node 24의 실제 공개 DNS/pinned lookup/TLS 경로가 통과했고 키/생성 호출은 사용하지 않았다. 인증된 OpenAI 생성 또는 웹 앱의 외부 HTTPS 배포 인수는 아니다.

- 서버→LAN 모델: mihoservice_server 호스트 curl은 192.168.0.12:8080 connect timeout(5초), 일회용 Docker Node fetch도 connect timeout(10초)이었다. 서버 경로는 src 192.168.75.100, gateway 192.168.75.1, enp1s0이며 모델은 192.168.0.12로 서로 다른 subnet이다. 원인은 이 결과만으로 방화벽 또는 라우팅 중 하나로 확정하지 않는다. 서버에서 해당 주소 연결이 가능해진 뒤 재검증해야 한다. 네트워크 설정은 변경하지 않았다.
- 공인 HTTPS와 실기기 IME/가상 키보드/스크린리더 인수는 여전히 환경/실측이 없다. 현재 테스트 인증서·headless 화면 인수로 대체하지 않는다. 원격 상용 Provider별 키 인수는 수행하지 않았으며 fixture 지원 수준을 유지한다.

## 2026-10-01 N13 통합 인수 — 부분 완료

N13은 아직 완료가 아니며 N14 운영 전환은 대기다. 기존 미커밋 N00~N12를 보존했다. 이번 제품 코드/DB/API/의존성 변경은 없고 시험과 원장만 보완했다.

### 기존 증거와 이번 실행

- 기존 N06의 실제 HTTP/SSE disconnect·GET/revision 재접속·idempotency·terminal 경합·process restart·session/동시성, N07 custom transport, N08/N09 DB 경합 시험을 재사용했다. 전체 API 시험을 테스트 DB에 연결해 재실행했으며 같은 흐름을 새 mock 단위 시험으로 대체하지 않았다.
- N12 Docker 설치/TOTP 복구/정상·강제 종료/동일 release update 11개 인수는 이전 증거를 재사용한다. 이번에는 재실행한 것으로 계산하지 않는다.
- 전체 pnpm test: API 214개(실DB 조건부 6개 모두 포함), database 22개, Web 31개, CLI 5개, config 15개 통과. config의 Windows symlink 권한 시험 1개는 기존 OS 조건으로 제외됐으며 Linux 전체 회귀 통과로 표현하지 않는다. 총 287개 통과·1개 제외. tmp/n13/unit-tests.log 참조.
- pnpm typecheck, pnpm lint, pnpm build 통과. tmp/n13/typecheck.log, lint.log, build.log. 현재 config/database/API 컴파일 및 Web production build를 사용했다.
- 기존 N11 browser: 실제 Edge·fixture HTTP 167건·63개 캡처 통과. checkbox check() 직후 재렌더링 경합은 click→실제 PATCH 성공→checked를 기다리도록 수정했다. 기대값은 보존했다.
- 실DB 전체 첫 실행은 chat-jobs-postgres의 terminal 이벤트 1건이 실패했다. DB commit을 별도 reader가 먼저 읽을 수 있으므로 이벤트 발행까지 5초 이내 poll하도록 수정했다. 완료/본문/terminal/Provider 1회 기대값은 그대로며 재실행에서 API 214개 모두 통과했다.

### 새 실제 Web/API/DB/HTTPS 시험

apps/web/test/n13-integration.mjs: 실제 컴파일 API, production Next Web, Edge headless, 인증서가 있는 로컬 HTTPS proxy, mihoservice_server의 전용 PostgreSQL 17 컨테이너를 사용한다. DB는 운영과 다른 계정/저장소/network이고 CPU 0.5·메모리 256 MiB·서버 loopback에만 바인딩했다. 로컬 SSH tunnel로 접근한다. 운영 config/DB/Provider 키는 사용하지 않는다.

Provider만 별도 로컬 mock이다. API fetch shim은 OpenAI 호스트를 mock으로 치환하고 다른 outbound를 거부한다. TLS는 생성된 단기 인증서를 Node 클라이언트에서 CA로 직접 검증하고 브라우저는 그 인증서의 SPKI만 허용한다. OS trust 변경·전역 certificate 무시는 없고 공인 HTTPS/실제 Provider TLS 검증은 아니다.

검증 항목:

1. 실제 관리자 TOTP 로그인, Secure/HttpOnly session, 사용자 생성/권한 부여, 일반 사용자의 관리자 API 403.
2. 이미지 estimate UI 저장 2048과 이미지 활성화를 실제 API→DB에서 확인.
3. 사용자 UI 생성 중 page reload, GET+SSE 복원, Provider 1회, 완료 DB 본문 정확 일치, 중복 heading 없음, raw HTML·javascript 링크 무실행/외부 요청 없음.
4. 시스템 프롬프트만 수정했을 때 실제 DB title_source 보존, UI 취소 후 cancelled 저장.
5. 실제 데이터로 390/1440 폭의 가로 overflow 없음, 브라우저 pageerror 없음. 관리자와 모바일 캡처를 직접 확인했다. 총 3개 캡처이며 실기기 키보드·스크린리더 인수는 아니다.
6. 출력 config 8 MiB·SSE queue 64 KiB에서 3 MiB + 제어문자 64 KiB의 실제 GET/SSE 경계를 별도로 실행한다. 초기 60초 대기는 원격 DB에 누적 checkpoint를 전송하는 중 2,211,840 byte에서 초과했다. 제품 timeout/기대 결과는 유지하고 이 시험의 대기를 180초로 설정했다. 최종 결과는 아래에 기록한다.

재현: 저장소 root에서 현재 build와 새 빈 loopback *_test PostgreSQL을 준비한다. MODELNARU_TEST_DATABASE_URL은 환경에 주입하며 값은 문서/로그에 기록하지 않는다. MODELNARU_BROWSER_MODULE은 기존 Playwright index.mjs, MODELNARU_OPENSSL은 기존 openssl 실행 파일의 절대 경로로 지정하고 node apps/web/test/n13-integration.mjs를 실행한다. 새 패키지 설치는 없다. script는 기존 public table이 있으면 거부하고 자체 API/Web/browser/proxy/mock·생성된 config/key/certificate를 finally에서 정리한다. 호출자는 소유한 DB 컨테이너/network/tunnel을 별도로 정리한다.

### 최종 실행 결과·정리

- n13-integration.mjs 종료 코드 0, 인수 6개 모두 통과. 브라우저 관측 API 응답 54건, 캡처 3개, mock Provider 3회, pageerror/외부 browser 요청 0. 별도 Node 클라이언트의 TLS health와 대용량 SSE는 이 54건에 합산하지 않았다. 결과: tmp/n13/result.json 및 admin-real-api.png, chat-390.png, chat-1440.png.
- 실제 3,211,264 byte 본문(3 MiB ASCII + 제어문자 64 KiB)은 completed로 저장됐고 GET content와 SSE text 합계가 원문에 정확히 일치했다. JSON·SSE 헤더를 포함한 모든 수신 frame이 65,536 byte 이하였다. 8 MiB 설정에서 기본 2 MiB보다 큰 답변을 생성·저장·복원했고 queue 최소값과 JSON escape 경계도 검증했다. 8 MiB 전체 생성 HTTP 인수로 확대하지 않는다(8 MiB 저장은 기존 DB 시험).
- 진행 중 Windows API PeakWorkingSet64 307,523,584 byte, DB 75.05 MiB/256 MiB를 관측했다. 하나의 관측이며 Linux API 컨테이너 RSS 제한·장시간/느린 수신자 부하 합격 기준으로 사용하지 않는다. SSH DB 누적 checkpoint 전송 지연을 포함한 시험이므로 운영 처리량으로 해석하지 않는다.
- 초기 runner 실패 3건은 모델 관리 펼침 누락, SQL started_at 대신 실제 created_at 사용, 설정 저장 후 자동 닫힘을 다시 클릭한 오류였다. 시험만 보정했다. 제품 결함을 숨기는 skip이나 assertion 삭제는 없다. 이후 기본 5개 통과, 대용량 60초 대기 초과, 동일 기대값의 180초 재실행에서 최종 6개 통과 순서다.
- N13 API/Web/Edge/proxy/mock 및 private config/key/cert 임시 폴더는 runner finally로 정리했다. 서버의 modelnaru-n13-postgres-test(--rm, 전용 저장소)와 modelnaru-n13-test network를 삭제하고 해당 SSH tunnel만 종료했다. 운영 5개 컨테이너는 모두 Up 14 hours/healthy로 유지됐다. OCR 파일 전송은 승인 거절로 수행하지 않았다.
- 변경 시험 구문/eslint와 git diff --check 통과. N13 필수 미검증 때문에 단계는 부분 완료다.

### 잔여·차단 구분

- 실제 Provider/모델·테스트 키 파일·허용 호출/비용·LAN 추론 주소가 없어 요청 중이다. 운영 키로 대체하지 않는다.
- 공인 HTTPS 대상과 인증서·외부 네트워크, 실제 모바일 IME/키보드/스크린리더 인수 환경이 없다.
- 실제 OCR: apps/api/test/n13-ocr.mjs를 준비했고 구문/lint만 통과했다. 로컬 tesseract가 없어 서버 기존 런타임을 일회용 컨테이너로 재사용하려 했으나, 시험 script와 현재 PDF 모듈 2개 전송을 자동 승인 검토가 거절했다(이전의 미커밋 코드 전송 불필요 조건). 사용자에게 정확히 3개 파일의 일시 전송 허용을 요청했다. 실행하지 않은 OCR을 통과로 기재하지 않는다.
- 장시간 부하·느린 수신자의 RSS 상한, 보조 호출 도중 실제 process 강제 종료는 미실행이다. 기존 단위/DB 경계·컨테이너 memory limit만으로 이 성능 인수를 대체하지 않는다.
- N13 전체 완료/릴리스 후보 판정은 보류. AUD별 대조는 SPEC_AUDIT.md N13 표를 따른다.

## 2026-10-01 N12 관리자 복구·패키징·설치

상태: **N12 완료 — 격리 Docker 배포 인수 통과**. 운영 전환은 수행하지 않았다.

### 구현과 시험 환경

- 변경: Next standalone 실행·정적 asset 배치, Valkey 서비스/의존성/신규 폴더 제거, Docker JSON 로그 10 MiB×3, config 종료 대기+10초의 Compose stop timeout, 새 job SSE proxy, start/restart/update/health 명령과 실행 문서. API는 DB close 이전 hook에서 접수를 차단하고 upstream 취소·최종 저장·제목 작업 종료를 기다린다. 정상 종료는 CHAT_SERVER_SHUTDOWN, 강제 종료 복구는 CHAT_SERVER_RESTARTED다.
- 서버: mihoservice_server의 /tmp/modelnaru-n12-20261001, Compose project modelnaru-n12-20261001, loopback 동적 port, 별도 modelnaru_test PostgreSQL·별도 mock Provider. 운영 config/DB/자격증명과 실제 Provider는 사용하지 않았다. Docker 29.4.2·Compose 5.1.3, 빌드/실행 이미지 Node v24.14.1·pnpm 11.9.0을 직접 확인했다.
- 시험 자원: 별도 buildx 빌더 CPU 1.5·RAM 3GiB, API 0.75/768MiB, Web 0.5/512MiB, PostgreSQL 0.5/256MiB, Gateway·mock 각 0.25/128MiB. 포트·네트워크·bind data·계정/비밀값을 운영과 분리했다.
- 실행 소스 대조: 로컬/서버 allowlist 런타임 파일 160개의 경로순 SHA256 집계가 9e5ed2f8ad6edd6beb654e414a76e0b4f35808f1aa15ccef6ed825cf27c34138로 일치했다. 기존 미커밋 N00~N11을 포함한 작업 트리이며 git HEAD만으로 실행 버전을 지칭하지 않는다.
- 소스 전송: 최초 포괄 전송은 자동 승인 검토에서 거절됐다. 빌드에 필요한 경로 allowlist 160개를 검사한 뒤 승인받아 전송했다. config/환경파일/secrets/data/키 파일은 제외했고 검출된 DB 문자열 1건은 CLI의 동적 생성 템플릿이었다. 이후 수정 파일과 비밀값 없는 시험 script만 반영했다.
- 로컬: API fixture 42개 파일·208개 시험 통과, 기존 실DB 조건부 6개는 이 명령에서 제외. CLI 5개·API/CLI typecheck·변경 TypeScript eslint·git diff --check 통과. 이번 실DB 증거는 아래 Docker 배포 시험이며 조건부 시험 6개를 재실행한 것으로 합산하지 않는다.

### 재현 방법과 검증 범위

전제: Linux Docker/Compose·Python 3, 운영과 분리된 새 /tmp/modelnaru-n12-* 소스 폴더. scripts/test-n12-deployment.py는 이 경로와 config 미존재를 확인하며 생성된 TOTP/비밀번호/cookie/SQL을 로그에 기록하지 않는다. init/reset 출력은 PTY 메모리에서 폐기한다. 운영 폴더에서 실행하면 안 된다.

```bash
# 새 시험 checkout에서만 실행, 고유 이름을 사용
export COMPOSE_PROJECT_NAME="$(basename "$PWD")"
export BUILDX_BUILDER="$COMPOSE_PROJECT_NAME"
docker buildx create --name "$BUILDX_BUILDER" --driver docker-container \
  --driver-opt memory=3g,cpu-period=100000,cpu-quota=150000
chmod +x bin/apichat-admin bin/modelnaru
docker compose build admin-tool api web migrate
python3 scripts/test-n12-deployment.py
```

script는 대화형 init, v1/0600 오류, README start/status/logs/health, standalone asset, 20개 migration, 실행 컨테이너 log/자원/stop timeout, 실제 관리자 HTTP 로그인·TOTP 복구, PostgreSQL 사용자 fixture의 실제 대화/job HTTP, Gateway SSE snapshot/append/heartbeat, SIGTERM commit·SIGKILL recovery, checksum 거부, 같은 release update와 stop/start 데이터 보존을 검사한다. 실패 시 script는 근거를 남기고 중단하며 호출자는 해당 project down·전용 builder 제거·경로 확인한 임시 data/secret 정리를 수행한다.

### 최종 실행 결과·정리

- scripts/test-n12-deployment.py의 11개 인수 단계 모두 통과했다. 비대화형 TOTP reset 거부, config v1/권한 거부, 새 설정 초기화와 실제 관리자 로그인/복구를 포함한다. 복구 후 이전 session과 이전 code는 401, 새 code는 200이었다.
- 실제 Gateway HTTP에서 대화/job 생성과 SSE snapshot·append·15초 heartbeat를 받았다. 생성 중 SIGTERM 후 job/message/usage는 failed, errorCode는 CHAT_SERVER_SHUTDOWN, 본문은 부분 답변을 보존했고 input/output 3/2·quota charged가 일치했다. SIGKILL 뒤 CHAT_SERVER_RESTARTED로 복구되고 mock 호출은 두 작업의 2회 그대로였다.
- 적용 migration 20개, 의도적 checksum 불일치 거부, 복구한 checksum으로 update 재실행, job 2개 보존 및 stop/start/health를 통과했다. Web HTML·번들 static·로고 200, 실행 컨테이너 log 순환과 API 40초 stop timeout도 확인했다.
- 실행 script SHA256: 0f0b4db41e57a68e86e07164ae3c96591655ee4db22baa20df1dc8969f8e727e. 최종 API image c85e769a831c0dece5e66ae57dc172ae7e2310abc00ed8a39b52aec788a0e18e, Web image cdd1b49f915b18ed261680ec073a3352a2230806a44da902c1cc1c2c19eb8090. 로그는 로컬 tmp/n12/result.log에 보존했다.
- 정리: 전용 project의 컨테이너·네트워크·빌더 및 cache volume·project label 이미지와 확인한 /tmp 시험 폴더(data·생성 비밀값 포함)를 제거했다. SSH 터널은 만들지 않았다. 운영 5개 컨테이너는 계속 Up 13 hours/healthy였고 변경하지 않았다. 공용 Docker prune은 사용하지 않았다.

### 발견·수정한 실패

- 신규 설치 start의 migrate image 누락: --no-build 기동 전에 migrate도 명시적으로 build하도록 수정했다. 기존 이미지가 있는 서버의 healthy 상태로는 드러나지 않는 경로였다.
- 초기 proxy 수정의 /api/conversations/ prefix가 collection POST에 301을 유발했다. 새 jobs/:jobId/events와 기존 messages만 정규식으로 매칭하도록 고쳤다. 실제 대화 생성 요청을 회귀 gate로 유지했다.
- 시험 Python 함수 http와 표준 모듈 이름이 충돌했다. import alias로 고쳤다. 이 실패는 제품 로그인 오류로 집계하지 않는다.

### 제한과 후속

- 격리 HTTP·실제 Gateway/API/PostgreSQL·mock Provider 검증이다. 외부 HTTPS/인증서·방화벽, 실제 유료 Provider·LAN 모델 서버, 전체 브라우저+API 인수, OCR 실파일·실기기·장시간 부하·호스트 reboot는 N13/N14에 남는다.
- 같은 release 재적용은 미래 schema 변경의 하위 호환/rollback을 보장하지 않는다. 현재 DB를 이전 이미지에 붙이는 임의 rollback과 v1 DB의 in-place upgrade는 지원하지 않는다.
- 기존 N11 브라우저 runner checkbox의 간헐 실패는 위 독립 재확인 기록대로 남으며 N12에서 완료로 덮어쓰지 않는다.



## 2026-10-01 N10-R1/N11-R1 독립 재확인

- 코드 검토: 이미지 estimate 로드·정수/범위/null 검증·저장 실패 초안·null 해제와 capability 동시 비활성화를 확인했다. 설정 제목은 실제 onChange와 폼을 열 때의 원래 제목을 대조하며 일반 저장에는 title을 보내지 않는다. 시안 SVG 및 CSS mask도 보존돼 있다.
- 직접 실행: production Web build(TypeScript 포함), Web 31개 회귀와 git diff --check 통과. 새 build로 N10 브라우저 22개 캡처·3회 생성/1회 취소/6회 구독 통과. N11은 첫 실행에서 n11-browser.mjs:537 imageToggle.check 직후 상태 검사에 실패했고 동일 소스 재실행은 63개 캡처·167개 HTTP로 통과했다.
- 잔여 시험 안정성: 이미지 checkbox는 서버 응답 후 controlled checked가 갱신된다. runner의 check()는 클릭 직후 checked를 요구해 다음 waitForFunction에 도달하기 전에 실패할 수 있다. 재실행 통과만으로 이 간헐 실패를 없었던 것으로 처리하지 않는다. 후속 시험 보완은 click 후 PATCH 성공과 checked를 기다리되 최종 checked/저장값 검증을 유지해야 한다.
- 판정: 앞선 제품 결함 두 건은 수정 확인했고 N12 착수 가능 판단을 유지한다. N11 runner 간헐 실패는 시험 안정성 보완으로 남긴다. 이번에는 실제 API/DB·외부 Provider·OCR·실기기 인수를 수행하지 않았다. 앱 코드와 운영 서버 변경 없음.

## 2026-10-01 N10-R1/N11-R1 보완 완료

- N11-R1: 관리자 모델에 imageTokenEstimate 조회/입력/PATCH를 연결했다. 1,024~2,147,483,647 정수와 null을 구분한다. 미설정 모델의 이미지 활성화는 예약값 저장 전까지 비활성화하고, 예약값을 비우면 같은 PATCH로 supportsImageInput=false를 보낸다. 저장 실패 시 초안을 보존한다. 모델 행 grid와 내부 스크롤을 보완해 입력/체크박스 겹침을 제거했다.
- N10-R1: 설정을 열 때의 제목과 사용자 편집 여부를 별도로 기록한다. 사용자가 제목을 바꾼 경우에만 title 필드를 전송한다. 자동 제목 polling으로 input defaultValue가 변한 것은 명시 편집으로 간주하지 않는다. 일반 설정 저장·409 재시도는 pending/auto 상태를 보존하고, 명시 제목 변경·409 재시도는 manual/none으로 전환한다.
- 직접 검사: production Web build, Web 8개 파일·31개 시험, Web typecheck, 전체 Web eslint 및 diff 검사를 통과했다. 코드 수정은 provider-manager.tsx, chat-workspace.tsx, 해당 모델 행 styles.css와 기존 n10/n11-browser.mjs에 한정한다. 기존 로고/사용자 변경을 보존했다.
- N11 브라우저: 실제 Edge+loopback fixture HTTP 167건·63개 캡처 통과. 추가 검증은 null 상태의 이미지 활성화 차단, 1023/소수/상한 초과 무전송, 2048 저장 실패 후 초안·재시도, 이미지 활성화, 다시 조회한 값, null 해제와 capability 동시 비활성화, 1024 저장·390px 내부 스크롤 접근이다. 실제 apps/api/src/context-budget.ts의 contextBudget을 직접 import하여 UI 저장 전/해제 후 CHAT_IMAGE_BUDGET_UNKNOWN, 저장 후 한 장당 2048 예약·input=4096을 확인했다. 서버 코드를 복제한 성공 fixture로 이 검사를 대체하지 않았다.
- N10 브라우저: 실제 Edge+HTTP/SSE 101건·22개 캡처 통과. PATCH에 title이 있으면 manual/none으로 전환하는 실제 repository 규칙을 fixture에 반영했다. systemPrompt만 저장·409 재시도 payload에 title이 없는지 확인했다. 자동 제목 완료를 실제 목록 polling으로 열린 폼에 반영한 뒤 일반 설정 저장에서 auto/완료 상태를 보존했다. 명시 제목 변경은 충돌 시 초안을 유지하고 재시도 후 manual/none으로 전환했다. 기존 새로고침/재연결/취소/재생성도 통과했다.
- 시험 보완: viewport를 모바일로 바꿀 때 자동 목록 닫힘과 경합하던 기존 시험은 본문 표시 완료를 기다리도록 수정했다. 본문 표시와 가로 넘침 기준은 유지한다.
- 재현은 아래 N10/N11의 production build와 browser runner 명령을 그대로 따른다. N11 runner는 서버 순수 TypeScript 함수를 읽으므로 기존 Node 24 runtime을 사용한다. 증거는 tmp/n10/result.json, tmp/n11/result.json 및 각 캡처다. 최종 프로세스 조회에서 해당 Next/n10-browser/n11-browser 0개를 확인했고 DB 컨테이너/터널은 만들지 않았다.
- 범위/한계: 실제 HTTP 요청을 사용한 Web fixture와 서버 budget 함수 검증이다. 이번에는 실제 API 프로세스+PostgreSQL의 새 통합 시험이나 실제 이미지 Provider 호출을 수행하지 않았다. API/DB schema·패키지·운영 서비스·실 자격증명은 변경/사용하지 않았다. 이 범위는 기존 N13 인수로 유지한다. 두 UI 결함 보완 완료로 N10/N11 완료 및 N12 착수 가능 상태를 복원한다.

## 2026-10-01 시안 로고 SVG

N03 시안의 path를 재사용한 투명 SVG와 화면 공통 CSS mask를 적용했다. SVG XML 파싱·path 일치·git diff --check로 검증한다. 앱 기능·서버 변경은 없으며 새 브라우저 시각 검증과 설치 아이콘 교체는 수행하지 않았다. N10/N11의 앞선 기능 보완 상태는 유지한다.

## 2026-10-01 N10/N11 독립 점검 — UI/API 연결 보완 필요

- 직접 검증: Web 8개 파일·31개 시험 및 typecheck 통과. 기존 production build로 n11-browser.mjs 재실행: passed, HTTP 160건·캡처 61개, errors/external 빈 배열. 기존 N10 데스크톱 채팅과 N11 모바일 Provider 캡처도 시각 검토했다. 이번에 production build·실API/DB·실 Provider/OCR·N10 browser runner·lint는 재실행하지 않았다.
- N11-R1 (P1): provider-manager.tsx의 이미지 capability 체크박스는 supportsImageInput만 PATCH하고 model 타입·form·payload 어디에도 imageTokenEstimate 입력이 없다. 신규 모델의 DB 기본값은 null이며 N08 contextBudget은 이미지 첨부와 null estimate 조합에 CHAT_IMAGE_BUDGET_UNKNOWN을 던진다. 현재 source contextBudget을 Node로 직접 실행해 이 오류를 확인했다. UI에서 이미지를 활성화해도 필수 예약값을 설정할 수 없어 이미지 생성이 실패한다. PROVIDER_REGISTRATION_SPEC.md의 관리자 명시 estimate 계약을 UI에 연결하고 저장값 로드·검증·수정·실패 초안을 시험한다. 실제 이미지 모델을 호출한 재현은 아니다.
- N10-R1 (P2): chat-workspace.tsx saveSettings는 제목 입력을 수정하지 않아도 title을 항상 PATCH한다. 서버는 title 필드 존재만으로 title_source=manual/title_status=none으로 변경하고 pending title task를 취소한다. 따라서 새 대화에서 시스템 프롬프트/출력 설정만 저장해도 자동 제목이 비활성화되고, 자동 제목 pending 중 저장하면 결과를 버린다. UI payload와 서버 저장 경로를 대조해 확인했다. 제목을 명시적으로 편집한 경우에만 전송하도록 보완하고, 일반 설정 저장·명시 제목 수정·설정 중 자동 제목 갱신의 경합을 시험한다.
- 판정: N10/N11은 위 보완 후 재판정한다. 기존 fixture 통과를 실제 API 계약 충족으로 대체하지 않는다. 앱 코드·API/DB·운영 서비스는 이번 점검에서 수정하지 않았다.

## 2026-10-01 N11 관리자·진입 UI — 구현·브라우저 fixture 인수 완료

- 환경: Windows / Node 24.19.0 / Next.js 16.2.10 production build / 기존 번들 Playwright+headless Edge. 별도 Web 프로세스와 임의 loopback port의 HTTP fixture를 사용했다. 운영 서비스·DB·실 Provider 자격증명을 사용하지 않았으며 패키지/lockfile/API/DB schema 변경은 없다.
- 구현: 고정 관리자 5개 메뉴, 커스텀/로컬 Provider 등록·수정·수동 모델·세 단계 진단·비용 확인, 자동 제목 설정, 보고된 토큰/최근 대화·요약·제목·미보고 구분, 로그인/TOTP/조건부 게스트 진입. 기존 사용자/권한/요약/파일/로그 API를 재사용했다. 사용자·로그 dialog 접근성과 최신 로그 요청 보호, 게스트 파일 첨부 허용 및 파일 설정 미조회 표시도 보완했다.

| 검사 | 직접 실행 결과/한계 |
| --- | --- |
| Web 회귀 | 8개 파일·31개 통과. N10 GET/SSE·Markdown·model/pagination/navigation 회귀 유지 |
| 정적/빌드 | Web typecheck, production build, Web 전체 eslint 0 error, git diff --check 통과 |
| 실제 Edge HTTP | n11-browser.mjs 최종 통과. HTTP 요청 160건, 캡처 61개. pageerror/외부 요청/CSP violation 0건 |
| 진입/권한 화면 | 로그인 오류의 안전 메시지, 사용자→관리자 전환 시 비밀번호 초기화, 관리자 TOTP, 로그아웃, 게스트 비활성 시 form 비노출, 사용자/게스트 chat 분리. 일반 사용자 새로고침에서 관리자 API 호출 증가 0건. 서버 guard의 실제 권한 인수는 기존 N07/N09 기록 및 N13과 구분 |
| Provider | 로컬 승인 IP/포트·none 생성, 목록 주소 비노출, 수정과 키 입력 제거, 수동 모델, network 성공/models HTTP 422 실패/chat 성공, 비용 확인 취소 시 호출 0건·명시 실행 후 호출, 목록 조회 실패 후 재조회 |
| 설정 | 제목 HTTP 409 실패 시 초안 보존·재저장 성공, 요약 모델 저장, 보관 일수 저장, 게스트 첨부 허용 해제 저장. 요청 payload를 fixture가 확인하며 비밀 payload를 결과 artifact에 기록하지 않음 |
| dialog/탐색 | 사용자 정보 저장, 비밀번호 dialog Tab 10회 내부 순환·Escape 후 호출 버튼 복귀, 로그 상세 Escape. 메뉴별 사용자·권한·로그·서버 표/폼 렌더링 |
| 반응형/시각 | light/dark × 320/390/768/1024/1440px의 진입+5개 관리자 화면 60개, 720×500px의 200% 상당 reflow 1개. 모든 캡처에서 document 가로 넘침 0. 대표 390px 진입/Provider, 1440px 서버, 720px 로그 화면을 직접 이미지 검토. 테마 조작이 폼에 겹치던 문제와 모바일 checkbox/720px 로그 고정 열 넘침을 수정 |

재현: 저장소 root에서 아래 명령을 실행한다. 설치된 Edge와 기존 Playwright module 경로가 전제이며 의존성 설치 명령이 아니다.

~~~powershell
pnpm --filter @modelnaru/web test
pnpm --filter @modelnaru/web typecheck
pnpm --filter @modelnaru/web build
pnpm exec eslint apps/web/app apps/web/proxy.ts apps/web/test --max-warnings=0
$env:MODELNARU_BROWSER_MODULE = 'C:/Users/Jae/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs'
node apps/web/test/n11-browser.mjs
~~~

- 증거: tmp/n11/result.json, next.log, PNG 61개(ignored). runner finally에서 browser/fixture HTTP/Next를 정리했다. 최종 Win32_Process 조회에서 n11-browser 및 이 작업 폴더의 Next start 프로세스 0개를 확인했다. 이번 작업에는 DB 컨테이너·SSH 터널이 필요하지 않았다.
- 미검증 경계: 실제 API+PostgreSQL+HTTPS에 연결한 브라우저 전체 인수, 실제 Provider/TOTP 인증 검증/로컬 엔진·운영 로그 export 데이터·실기기 키보드/음성 screen reader는 N13이다. 720px reflow는 OS/브라우저 메뉴를 조작한 실제 200% 확대와 다르다. fixture 화면 시험을 서버 권한·DB 경합 증거로 대체하지 않는다. 설치/복구/업데이트와 운영 전환은 N12~N14이며 이번에 실행하지 않았다.

## 2026-10-01 N10 공통·채팅 UI — 구현·브라우저 fixture 인수 완료

- 환경/범위: Windows Node 24, Next.js 16 production build, 기존 번들 Playwright와 headless Microsoft Edge. `n10-browser.mjs`가 별도 Next 프로세스와 loopback HTTP API fixture를 임의 포트에서 시작하고 실제 브라우저 fetch/SSE를 연결한다. 운영 DB/서비스·실제 Provider·자격증명은 사용하지 않았다. 이번 단계는 실제 API+PostgreSQL을 다시 실행한 결과가 아니며 N09의 서버 검증과 N13 전체 통합 인수를 구분한다. 의존성/lockfile 변경은 없다.
- 코드: 이전 동기 생성 SSE에서 job 시작/GET/구독/취소로 전환했다. job/API/Markdown/model picker/dialog를 분리하고 매트 테마, 탐색·즐겨찾기·CAS 설정·첨부 상태·초안·오류 복구와 nonce CSP를 구현했다. 브라우저 검증 중 발견한 모바일 포커스 이탈, 이전 CSS의 작성창 하단 공백/본문 축소/목록 버튼 가림/오류 버튼 클릭 차단을 수정했다.

| 검사 | 실행 증거 |
| --- | --- |
| Web 단위/회귀 | `pnpm --filter @modelnaru/web test`: 8개 파일·31개 통과. 기존 model selection/message pagination/branch navigation/scroll/latest request/parameter 시험과 신규 GET+SSE 중복 제거·Unicode·terminal·revision 틈 복구·직렬화 overflow·세션 만료·abort·bigint revision, Markdown/XSS/unsafe URL·미완성 fence·큰 본문 포함 |
| 브라우저 작업 수명 | 실제 production UI→loopback HTTP/SSE. 새 질문 2건과 명시 재생성 1건, 구독 6회, 명시 취소 1회. 생성 중 새로고침에서 같은 job 발견, 대화 전환 취소 0회, 연결 강제 종료 후 GET/SSE 본문 중복·누락 없이 복원. 다른 대화를 보는 동안 끝난 재생성의 목록 완료 표시와 본문 복원 확인 |
| 시작 응답 불명 | fixture가 job을 만든 뒤 게이트웨이 502를 반환. UI의 같은 요청 확인으로 동일 key/body 재사용, 생성 수 증가 없음. 새로운 자동 생성 POST를 보내지 않음 |
| 탐색·입력·설정 | 제목 검색, 대화별 초안 복원, IME composing Enter·Shift+Enter 무전송, 모델 검색/즉시 저장·즐겨찾기, 고정/이름 변경 실제 조작, 미적용 설정 계속 편집, stale 409에서 서버 값·초안 보존 후 재적용, code Clipboard 복사 확인 |
| 첨부·오류 | 실제 브라우저 raw text upload, failed 첨부의 전송 비활성·명시 retry→ready, quota/주체 동시성/서버 혼잡의 구분 안내·초안 보존, 세션 만료 안내, 허용 모델 없음 입력 비활성 확인 |
| 보안 | raw script/SVG/event handler는 text로 표시, 위험 scheme link 차단, 외부 Markdown image 요청 0건, CSP 위반 0건·pageerror 0건. 문서마다 CSP nonce 변경 확인. 복사는 표시 code text만 사용 |
| 화면/접근성 | 다크·라이트 각각 320/390/768/1024/1440px에서 가로 넘침 없음과 작성창 하단 배치 측정. 각 폭의 채팅/설정, 720×500의 200% 확대에 해당하는 CSS viewport 재배치, 390×450의 키보드 축소 화면 등 PNG 22개. 모바일 Tab 35회 sheet 내부 순환, 중첩 전송 기록 닫기, Esc와 열기 버튼 focus 복귀 확인 |
| 대비 | 라이트/다크 본문 14.37/15.17:1, 보조 글자 4.89/6.46:1, 주요 버튼 6.88/7.55:1, 입력 경계 3.01/3.64:1. 토큰 조합을 실제 computed style로 읽어 텍스트 4.5·비텍스트 3 기준과 비교 |
| 정적/빌드 | Web typecheck, production build, `pnpm exec eslint apps/web/app apps/web/proxy.ts apps/web/test --max-warnings=0` 통과. 신규 JS browser runner는 해당 파일만 JS lint로 등록했으며 기존 TypeScript 규칙을 완화하지 않음 |

재현(저장소 root): 기존 의존성이 준비된 상태에서 `pnpm --filter @modelnaru/web build` 후, PowerShell의 `MODELNARU_BROWSER_MODULE` 환경 변수에 설치된 `playwright/index.mjs` 절대 경로를 지정하고 `node apps/web/test/n10-browser.mjs`를 실행한다. 저장소 패키지 설치/버전 변경은 필요 없다. 이번에는 Codex workspace runtime의 Playwright와 설치된 Edge를 사용했다. runner는 고정 운영 포트/DB/계정에 연결하지 않는다.

결과 파일은 `tmp/n10/result.json`(최종 passed, fixture 요청 97회), `tmp/n10/*-settings.png`, 테마/폭별 PNG, `zoom-200.png`, `keyboard-viewport.png`다. tmp는 Git 제외이므로 재현 가능한 runner를 시험 원본으로 보존한다. finally에서 browser/context·fixture HTTP 연결·Next 프로세스를 정리했고 잔여 Next/runner 프로세스가 없음을 확인했다.

미검증/후속: 실제 API+PostgreSQL+HTTPS proxy를 한 경로로 묶은 전체 인수, 실제 Provider/OCR·Android/iOS 가상 키보드/한국어 IME 장치·음성 screen reader는 N13에서 수행한다. 200% 항목은 CSS viewport 축소에 의한 reflow 시험이며 물리 브라우저 메뉴 확대 시험과 구분한다. 관리자/로그인 화면의 새 구조와 그 브라우저 인수는 N11이다. 위 제한을 현재 브라우저 fixture 통과로 대체하지 않는다.

## 2026-10-01 N09-R1/R2 독립 재확인

- R1: upload/retry 공통 오류 매핑과 원래 저장 오류 보존을 확인했다. service/controller 회귀에서 OCR 불가·페이지 초과·암호 PDF·OCR 실패·추출문 초과·삭제의 status/code, 연결 종료 후 오류 보존, ready 저장 중 삭제를 확인했다.
- R2: PATCH 성공 및 stale CAS snapshot이 동일 transaction으로 attachActiveJobs를 호출함을 확인했다. pending/streaming 및 terminal 후 null을 검증하는 실DB/HTTP 회귀 소스를 검토했다.
- 직접 실행: API 42개 파일·208개 통과, 실DB 조건부 6개 제외. API typecheck 및 git diff --check 통과. 이번 재확인에서는 실DB·실제 OCR·외부 Provider·lint를 재실행하지 않았다. 아래 214개 전체 실행은 구현 담당자의 이전 기록이며 이번 직접 실행과 구분한다.
- 판정: 앞선 두 결함의 수정이 확인됐고 이번 수정 범위에서 추가 차단 결함을 발견하지 않았다. N09 완료·N10 착수 가능 판단을 유지한다. 앱 코드와 운영 서버 변경 없음.

## 2026-10-01 N09-R1/R2 보완 검증 — 완료

- 변경: upload/retry의 추출 오류 매핑을 AttachmentsService의 동일 함수로 통합했다. retry controller의 disconnect signal 전달을 제거하여 연결 종료가 실제 실패 원인을 덮어쓰지 않는다. PATCH 성공과 settingsRevision 충돌 snapshot은 conversation 행 잠금이 유지되는 동일 transaction에서 activeJob을 조회한다. schema·의존성·lockfile·Web UI·운영 서비스 변경은 없다.
- R1 회귀: `attachments.service.test.ts`는 실제 service와 controller를 연결하고 extractor 실패 fixture 및 응답 close 이벤트를 주입했다. OCR 불가 503/FILE_PDF_OCR_UNAVAILABLE, PDF 페이지 초과 413/FILE_PDF_PAGE_LIMIT, 암호 PDF 422, OCR 실패 422, 추출문 크기 초과 413, 삭제 404의 code/status와 failed 저장을 확인했다. ready 저장 중 삭제 및 예상하지 못한 저장 오류도 원래 오류를 보존한다. 이 오류 시험은 실제 HTTP 소켓이나 OCR 엔진 실행 시험이 아니다. 정상 원본 retry의 실제 HTTP 200은 기존 `providers-custom-http-postgres.test.ts`에서 다시 검증했다.
- R2 실DB 회귀: `n09-postgres.test.ts`에서 pending job 중 title/pin PATCH 성공·stale CAS snapshot의 job ID/status/revision과 최신 title/pin/settingsRevision을 확인했다. terminal 후 성공·충돌 응답은 activeJob=null이다. 별도 컴파일 API 프로세스·mock Provider를 사용하는 `providers-custom-http-postgres.test.ts`는 streaming 중 pin PATCH 200 및 stale PATCH 409의 활성 job snapshot과 완료 후 PATCH의 null을 실제 HTTP로 확인했다. 기존 자동 제목 시험도 유지했다.
- 실행 환경: Windows Node 24 작업 트리, mihoservice_server의 운영과 분리된 PostgreSQL 17 `modelnaru-n04-postgres-test`, `_test` DB와 loopback SSH 터널. 시험별 schema·임시 storage/config·API/mock은 finally에서 삭제한다. 운영 DB·서비스·실제 Provider 자격증명은 사용하지 않았다.
- 실행: 관련 DB/HTTP 두 파일·2개 통과. 최종 API build 후 `pnpm exec vitest run`(apps/api, 격리 DB 환경 변수 설정) **48개 파일·214개 통과, 제외 0개**. 조건부 실DB 시험 6개와 기존 HTTP/SSE·프로세스 재시작 회귀를 포함한다. API typecheck/build와 API src/test eslint 통과. 검증 중 불필요한 인자·fixture async lint 오류는 수정했고 최종 lint에서 0건이다.
- 제한: 실제 OCR binary 실행, 외부 Provider, 새 Web UI·브라우저 상태 인수, Docker 배포 인수는 이번 보완 범위 밖이며 N10/N13에서 검증한다. 두 응답 결함은 해결됐고 N09 완료·N10 착수 가능으로 판정한다. 아래 독립 점검과 이전 완료 기록은 보완 전 이력이다.
- 최종 확인/정리: fixture의 lint 수정 후 service/controller 회귀 12개와 API typecheck를 다시 통과했고 `git diff --check`도 통과했다. 테스트 컨테이너는 exited, 이번 SSH 터널 중지 후 35432 리스너 0개·임시 API 프로세스 0개를 확인했다. 기존 전용 테스트 volume은 보존했다.

## 2026-10-01 N08/N09 독립 점검 — N09 응답 보완 필요

- 범위: 자동 제목·컨텍스트 예산, 탐색/CAS/즐겨찾기/첨부 변경 경로와 시험을 검토했다. 코드 수정·운영 서버 변경은 하지 않았다.
- 직접 실행: 전체 API 42개 파일·200개 통과, 격리 PostgreSQL 조건부 6개 제외. API typecheck 통과. 이번에는 DB·실제 OCR·외부 Provider·lint를 재실행하지 않았으며 이전 206개 실DB 포함 결과와 구분한다.
- N09-R1 (P2): attachments.service.ts retry의 catch가 TaskQueueFull/연결 abort 이외의 모든 오류를 FileTypeUnsupportedError로 바꾼다. 기존 빌드의 service에 mock repository/extractor를 주입하여 PdfOcrUnavailableError, PdfPageLimitError, AttachmentNotFoundError가 모두 FileTypeUnsupportedError로 변하는 것을 확인했다(파일/DB/네트워크 없음). OCR 불가 503, 페이지 초과 413, 처리 중 삭제 404가 415로 잘못 응답한다. 최초 upload의 안전 오류 매핑을 재사용하고 조건부 finish 실패의 원래 오류도 보존해야 한다. 명시 재처리의 정상·OCR/크기/삭제 실패에 대해 controller HTTP status/code까지 검증한다.
- N09-R2 (P2): chats.repository.ts mapConversation은 activeJob을 null로 초기화한다. list/detail은 attachActiveJobs로 채우지만 locked의 conflict snapshot과 update의 성공 반환은 채우지 않는다. 활성 job 중 허용된 title/isPinned PATCH 및 stale revision 응답이 진행 작업을 없는 것으로 반환한다. 이는 소스 경로로 확인했고 이번 실DB 재현은 하지 않았다. 현재 transaction에서 실제 job metadata를 포함하도록 보완하고 활성 job 중 PATCH 성공·409 snapshot의 job ID/status/revision과 terminal 뒤 null을 검증한다.
- 판정: N08에 새 차단 결함은 확인하지 못했으나 N09는 위 두 응답 계약 보완 후 재판정한다. 기존 통과 시험을 삭제/완화하지 않고 회귀를 추가한다. N10 착수는 N09 보완 뒤로 둔다. 아래 완료 보고는 보완 전 실행 기록이다.

## N09 탐색·설정·첨부 API (2026-10-01 완료)

- 환경: Windows Node 24 작업 트리, 수정 빌드의 별도 로컬 API 프로세스·mock Provider, mihoservice_server의 운영과 분리된 PostgreSQL 17 전용 테스트 컨테이너. loopback SSH 터널과 `_test` DB 이름 보호 조건을 유지했다. 시험별 schema·임시 config/storage/API/mock을 finally에서 정리한다. 운영 DB/서비스·실제 Provider key는 사용하지 않았다.
- 구현/계약: `API_SPEC.md` N09의 검색·고정·keyset·revision CAS·모델 권한/파라미터 제거·즐겨찾기, `FILE_PROCESSING_SPEC.md` N09의 처리 상태/재처리·삭제/TTL 보호를 구현했다. schema/의존성/lockfile/Web UI/배포 명령은 바꾸지 않았다.

| 시험 | 새 검증 증거 |
| --- | --- |
| `n09-postgres.test.ts` | user/guest/타인 대화 격리, literal `%` 검색·고정 우선·같은 시각의 UUID cursor·owner/query 변경 cursor 거부, 동일 revision 동시 PATCH 1회만 성공·최신 충돌 snapshot, 모델 변경 disabled 파라미터 제거·권한 회수 선택 거부 |
| 같은 실DB 시험의 즐겨찾기 | PUT 중복 1행, 다른 주체의 즐겨찾기 격리, 권한 회수 뒤 selectable=false/추가 거부·삭제 허용, 게스트 삭제 cascade |
| 같은 실DB 시험의 첨부/설정 경합 | 실제 job 시작 후 설정/branch busy·수동 title 허용, 사용 중 삭제 busy·TTL cleanup 제외, terminal 뒤 cleanup, failed 동시 retry 1회만 processing, processing 조회·restart 정리·삭제 뒤 늦은 결과 미저장·타인 조회 거부 |
| `providers-custom-http-postgres.test.ts` 확장 | 실제 API의 revision 누락400·동시 PATCH 200/409·충돌 snapshot, 제목 검색/다음 cursor·잘못된 날짜/조건/중복 query400, 즐겨찾기 CSRF403·멱등204·모델 검색 isFavorite·삭제204 |
| 같은 HTTP 시험의 raw 첨부 | 실제 text bytes POST→201 ready, pending/개별 metadata 조회(내부 storageKey/extractedText 미노출), ready retry409·failed 원본 재처리200 |
| `attachments.service.test.ts` 추가/보완 | 원본 저장 processing→ready·추출문 metadata, 수신 완료 후 연결 신호가 끊겨도 추출/ready 저장 지속. 과대 raw 수신 제거와 이미지 payload 회귀도 유지 |
| 기존 N06~N08 시험 | 생성/SSE 재접속·API 프로세스 재시작·session/concurrency·quota·terminal 경합·Provider 목적지·요약/제목 회귀 유지 |

- 최종 실행: apps/api에서 전용 `MODELNARU_TEST_DATABASE_URL`을 비밀 출력 없이 설정한 뒤 `pnpm exec vitest run`. **2026-10-01 15:28:02 KST, 48개 파일·206개 시험 통과, 50.21초, 제외 0개**. PostgreSQL 조건부 6개를 모두 실행했다. root에서 `pnpm --filter @modelnaru/api typecheck`, `pnpm --filter @modelnaru/api build`, `pnpm exec eslint apps/api/src apps/api/test --max-warnings=0` 통과. 변경 파일은 Prettier 검사와 `git diff --check`로 확인한다.
- 발견/수정: cursor timestamp의 드라이버 직렬화에서 마이크로초가 잘려 다음 페이지가 누락되는 결함을 text bind→DB cast로 수정했다. policy가 조용히 제거한 disabled 파라미터의 removedParameters 누락도 수정했다. 첨부 pending 정적 경로가 metadata route에 가려지지 않도록 등록 순서를 정리했다. 새 DB fixture의 storage key 형식 및 model_favorites 컬럼명 오류를 교정했다. 검증 기준값을 완화하거나 시험을 제외하지 않았다.
- 미검증: 새 UI의 실제 브라우저 상태/접근성은 N10/N11, 실제 PDF/OCR 엔진·처리 중 브라우저 연결 해제 HTTP 인수·실 Provider/Docker는 N13, 운영 배포는 N12~N14다. 수신 완료 뒤 연결 독립성은 service 시험이고 실제 HTTP 강제 연결 해제 시험으로 주장하지 않는다. processing의 restart는 실제 DB 저장소 복구이며 파일 처리 중 강제 API 종료 전용 시험은 N13에 남긴다. 기존 UI는 아직 새 PATCH/branch revision과 pagination을 사용하지 않는다.
- 정리: 전용 PostgreSQL 컨테이너 `exited`, 이번 SSH 터널 listener 0개, 해당 임시 API 프로세스 0개를 확인했다. 시험별 schema·config/storage/mock은 finally에서 정리했고 전용 volume은 후속 시험 재사용을 위해 보존했다. `git diff --check` 및 N09 변경 파일의 Prettier 검사도 통과했다.
- 판정: N09 서버 API 완료. 새 UI 연결은 다음 N10이다.

## N08 컨텍스트·요약·자동 제목 (2026-10-01 완료)

- 적용: 새 job API의 N08 계약. `AI_INTEGRATION_SPEC.md` N02/N08의 예산, `CHAT_STATE_SPEC.md` N01/N08의 quota·보조 호출·제목 수명을 구현했다. 기존 동기 SSE는 입력 budget/요약 전 quota 검사를 보완한 호환 경로이며 새 공유 슬롯·자동 제목의 인수 대상이 아니다.
- 환경: Windows Node 24의 로컬 작업 트리, 별도 API 프로세스, mock Provider, `mihoservice_server`의 운영과 분리된 PostgreSQL 17 전용 테스트 컨테이너. DB는 loopback SSH 터널과 `_test` 이름 보호 조건을 사용하고 시험별 schema를 생성·삭제했다. 운영 DB·서비스·실 Provider 자격증명을 사용하지 않았다.

| 증거 | 확인 내용 |
| --- | --- |
| `apps/api/test/context-budget.test.ts` | UTF-8/JSON escaping overhead, unknown model fallback·출력 예약·안전 여유, 이미지 비용/누락 거부 |
| `apps/api/test/summarization.service.test.ts` | 호환 prefix 재사용, 메시지 경계 분할·직전 요약 전달, 최대 4회·출력 1024 제한, 초과 단일 message 무전송, 실패 부분 usage |
| `apps/api/test/title-generation.test.ts` | 입력 각 1000자·출력 64, 제목 제어문자/한 줄/Unicode 200자 정규화, shared slot 미확보 무전송, 실패 격리 |
| `apps/api/test/n08-postgres.test.ts` | 요약+본 생성 quota 1회, 한도 소진 시 요약 0회, 요약 실패/취소의 부분 usage·quota charged, 종료 job 요약 저장 거부, 수동 제목/삭제/session 폐기 후 늦은 결과 거부, 제목 task 1회·재시작 pending 정리 무재호출 |
| `apps/api/test/providers-custom-http-postgres.test.ts` | 수정 빌드의 실제 HTTP 관리자 제목 GET/PUT·일반 사용자 403, chat 완료 뒤 별도 title usage 1회 및 대화 GET의 auto/completed, 승인 사설 IP Provider transport·SSE 회귀 |
| 기존 `chat-jobs-postgres`, `chat-jobs-http-postgres`, `providers-custom-postgres` | N06 시작/terminal/quota 경합·SSE/재접속/프로세스 재시작·session/concurrency 및 N07 저장/목적지 회귀 |

- 실행(앱 폴더 `apps/api`): `pnpm typecheck`, `pnpm build`, `pnpm exec eslint src test --max-warnings=0` 통과. root에서는 `pnpm --filter @modelnaru/api typecheck/build` 및 `pnpm exec eslint apps/api/src apps/api/test --max-warnings=0`로 같은 검사를 실행했다. N08 수정 파일은 Prettier 적용 후 검사했다.
- 최종 시험: 테스트 전용 `MODELNARU_TEST_DATABASE_URL`을 비밀 출력 없이 설정하고 `pnpm exec vitest run` 실행. **2026-10-01 04:07:18 KST, 47개 파일·203개 시험 모두 통과, 52.27초, 제외 0개**. 그중 실제 PostgreSQL 조건부 5개가 모두 실행됐다. DB 미설정 실행은 198개 통과·5개 제외이며 위 최종 실행으로 제외 범위를 채웠다. 요약 가용성 진행 중 재검사 보완을 포함한 최종 소스로 실행했다.
- 보완 과정: 전체 회귀의 titleSource 기대값과 검증된 이미지 estimate가 빠진 fixture를 새 계약에 맞게 보완했다. mock Promise lint 표현식의 구문 오류도 수정 후 타입·전체 시험·lint를 다시 통과했다. 시험 삭제/skip/기대값 완화·패키지 변경은 없었다.
- 최종 종료 경합 보완: 위 실DB 실행 뒤 `TitleGenerationService`가 shutdown 이후 새 task를 시작하지 않도록 방어하고 unit 회귀 1개를 추가했다. **04:19:22 KST 로컬 전체 199개 통과·DB 조건부 5개 제외**, API typecheck/build/lint 재통과. DB/HTTP 로직은 변경하지 않았으므로 위 5개 실DB 증거를 유지하며 마지막 실행에서 재실행했다고 주장하지 않는다. 총 고유 시험은 204개다.
- 비밀/본문 로그: 설정 감사 기록의 필드를 모델 ID·version으로 제한하고 runner의 실패 로그는 고정 안전 메시지만 사용한다. 보조 입력/출력·upstream 오류 본문은 감사/서버 로그에 추가하지 않았다(코드 대조). 관리자 본문 표시와 실제 UI의 비노출은 N11 인수에 남는다.
- 미검증: 실제 Provider 자격증명·실모델 품질/비용·공인 HTTPS·Docker→실모델은 N13, 제목 설정/상태 브라우저 UI는 N11, 운영 배포는 N12~N14다. 보조 task의 restart 정리는 실제 DB repository로 시험했고 API 프로세스 실제 재시작 시험은 기존 N06 chat job 회귀다. 보조 호출 도중 강제 프로세스 종료 전용 HTTP 시험은 추가하지 않았으며 N13에서 인수한다.
- 정리: 테스트별 schema·임시 API/mock/config는 시험의 finally에서 정리됐다. 전용 PostgreSQL 컨테이너는 `exited`로 확인했고 이번 로컬 SSH 터널을 종료했다. 전용 volume은 후속 시험 재사용을 위해 보존했다. 단계 판정은 N08 완료이며 다음은 N09다.

## 2026-10-01 N07-R1/R2 독립 재확인

- 검토 범위: 앞서 재현한 두 결함의 수정과 회귀 시험을 대조했다. lookup의 all/single 반환 분기, HEAD/204/205 null body 및 변환 예외의 Promise rejection 처리를 확인했다. 기존 목적지 검증·IP 고정·TLS·redirect 제한을 유지한다.
- 직접 재실행: 전체 API 시험 40개 파일·190개 통과, 실DB 조건부 4개 제외. 도메인 실제 소켓 연결과 HEAD/204/205·잘못된 상태 코드 회귀 시험을 포함한다. API typecheck와 git diff --check도 통과했다.
- 판정: 이전 P1 두 건은 해결됐으며 이번 수정 범위에서 추가 차단 결함을 발견하지 않았다. N07 fixture 완료·N08 착수 가능 판단을 유지한다. 이번 재확인에서 실DB·외부 HTTPS·실제 키·Docker 네트워크·lint는 재실행하지 않았으며 이전 실행 기록과 구분한다. 앱 코드·서버 변경 없음.

## 2026-10-01 N07-R1/R2 transport 보완 결과 (완료)

- R1: 고정 IP lookup callback이 Node 기본 주소군 자동 선택의 `options.all` 요청에는 `{address,family}` 배열을, 단일 주소 요청에는 기존 address/family 인자를 반환하게 수정했다. IP 고정, 공개/사설 목적지 구분, TLS 원래 hostname 검증과 redirect 금지는 유지했다. 로컬 TCP 서버에 도메인 hostname으로 실제 `http.request`를 연결하고 Node 24가 `options.all=true`로 lookup을 호출했으며 고정 IP로 응답을 수신한 회귀 시험이 통과했다. 이 lookup 함수는 커스텀 HTTPS 요청에도 공통 사용된다. 실제 공인 HTTPS Provider 통신은 N13 미검증이다.
- R2: HEAD 또는 HTTP 204/205/304는 본문 없이 `Response`를 구성하고 원래 응답을 drain한다. 응답 변환에서 예외가 나면 Promise를 reject하며 Node response callback에서 처리되지 않은 예외가 나가지 않게 했다. 사설 IP에 바인딩한 실제 HTTP 서버에서 HEAD 200, **HEAD 204**, GET 204, GET 205와 `Response` 생성이 실패하는 600 상태를 시험했다. 모든 정상 무본문 응답은 null body이고 600은 처리된 rejection이었다.
- 검증: `apps/api/test/provider-destination.test.ts` 5개 통과. 전체 API 단위 시험 40개 파일·190개 통과(격리 DB 조건부 4개는 별도), API build/typecheck·저장소 lint 통과. 수정된 컴파일 API로 격리 PostgreSQL과 사설 IP mock Provider를 사용하는 `providers-custom-postgres.test.ts`·`providers-custom-http-postgres.test.ts` 2개를 다시 실행해 통과했다. 운영 DB·서비스·실제 Provider 자격증명은 사용하지 않았다. 시험용 API·mock 서버와 고유 schema는 시험 종료 시 제거했고 SSH 터널 PID 35712와 전용 컨테이너는 중지했다.
- 판정: N07 fixture 인수의 두 차단 결함을 해결했고 N08 착수 가능하다. 공인 HTTPS 실접속, 실제 자격증명, Docker→실제 로컬 모델 통신은 기존 계획대로 N13에 남는다.

## 2026-10-01 N07 독립 점검 — 당시 완료 판정 재개방 (위 보완으로 해결)

- 범위: N07 목적지 검증·공통 HTTP transport·관리자 연결 경로를 정적 검토하고 기존 API 시험과 두 최소 재현을 실행했다. 앱 코드는 수정하지 않았고 운영/시험 DB·실제 Provider 자격증명을 사용하지 않았다.
- 회귀: pnpm --filter @modelnaru/api test — 40개 파일·188개 통과, 실DB 조건부 4개 제외. 최초 sandbox node_modules EPERM 후 허용된 동일 명령 재실행 결과다. 이번 점검에서 실DB·typecheck·lint는 재실행하지 않았다.
- N07-R1 (P1): provider-destination.ts의 lookup callback이 options.all을 무시하고 단일 address/family를 반환한다. Node v24.19.0의 기본 주소군 자동 선택에서 도메인 요청은 주소 배열을 기대하여 ERR_INVALID_IP_ADDRESS: Invalid IP address: undefined로 실패한다. 현재 TypeScript 소스를 stripTypeScriptTypes로 읽고 DNS lookup만 공인 fixture 주소 한 개로 대체한 secureProviderFetch 호출에서 재현했다. 실제 원격 통신·키 없이 요청 생성 경로를 시험했다. 등록 DNS 검사 성공과 IP literal mock 시험은 이 경로를 검증하지 않는다.
- N07-R2 (P1): 응답 callback에서 HTTP 204에 ReadableStream을 넣어 new Response를 생성하면 TypeError가 발생한다. 실제 사설 IP의 일회성 로컬 HTTP 서버가 HEAD 204를 반환하도록 하고 원본 provider-destination.ts를 직접 import해 재현했다. 오류는 Promise rejection이 아니라 uncaughtException으로 발생했다: Response constructor: Invalid response status code 204. API에는 이를 처리하는 전역 handler가 없으므로 프로세스 종료 위험이다. 재현 프로세스/서버는 종료됐다.
- 수정·인수: R1은 lookup all/single 계약을 모두 지키며 검증 IP pinning을 유지한다. R2는 HEAD 및 204/205처럼 본문이 없는 응답을 올바르게 변환하고 응답 변환 오류를 Promise reject로 전달한다. 실제 transport 회귀 시험으로 두 결함을 재현 후 수정 통과시키고 기존 API 시험을 재실행한다. 목적지 허용 규칙·redirect 거부·TLS 검증은 완화하지 않는다.
- 판정: N07 수정 필요, N08 대기. 아래 N07 fixture 통과 기록은 당시 실행 증거로 보존하되 위 결함을 해결하기 전 현재 완료 근거로 사용하지 않는다. 공인 HTTPS/실제 키/Docker→실모델 인수는 여전히 N13에 남는다.

## 2026-10-01 N07 커스텀·로컬 Provider 인수 결과 (구현·fixture 검증 완료)

- 구현: OpenAI Chat Completions 호환 custom 연결의 관리자 등록·수정·목록, 암호화된 Bearer 또는 무인증, 모델 목록 동기화·수동 ID, network/models/chat 단계별 진단, 이미지 estimate 필드를 추가했다. 사용자 job과 요약은 같은 목적지 검증 경로를 쓴다. 요청마다 URL·A/AAAA·승인 IP를 검증하고 검증 IP로 새 socket을 열며 redirect를 거부한다. 제목 생성과 이미지 budget 적용은 N08에 남는다.
- 환경: 운영 DB·서비스·실제 자격증명 없이 `mihoservice_server`의 전용 PostgreSQL 17 테스트 컨테이너를 로컬 SSH 터널로 연결했다. 테스트는 loopback의 `_test` DB에만 접속하고 매 실행 고유 schema를 삭제한다. mock Provider는 Windows의 사설 IP에 바인딩했고 별도 컴파일 API 프로세스가 실제 HTTP 요청·SSE로 접속했다.
- 실행: `pnpm --filter @modelnaru/api build`, API `typecheck`, 저장소 `pnpm lint`, 전체 API 단위 시험 40개 파일·188개 시험 통과(환경 변수 없는 실행에서 조건부 DB 4개 제외). 격리 DB 환경에서 `pnpm exec vitest run test/providers-custom-postgres.test.ts test/providers-custom-http-postgres.test.ts test/chat-jobs-postgres.test.ts test/chat-jobs-http-postgres.test.ts`로 4개 파일·4개 시험 통과했다. 새 HTTP 시험은 등록·마스킹·관리자 권한·진단·수동/조회 모델·키/무인증·실제 job 생성·동기화 실패 보존·network redirect/metadata 거부·활성 job 변경 409를 확인한다. 목적지 단위 시험은 혼합/변경 DNS, IPv6·mapped·승인 규칙을 확인했다. 목록 조회 redirect 오류가 네트워크 오류로 바뀌던 경로를 수정하고 `provider-discovery.test.ts`의 오류 분류 회귀 시험을 추가했다. 수정된 빌드로 전체 단위 및 격리 DB 4개 시험을 다시 실행해 통과했다.
- 미검증: 실제 공인 HTTPS/외부 Provider 자격증명, Docker API 컨테이너에서 실 로컬 모델 엔진 접근, 브라우저 관리자 UI·운영 배포는 수행하지 않았다. N13·N11·N12에서 각각 인수한다. 제목·이미지 budget은 N08에서 구현·검증한다. 위 결과는 mock fixture와 별도 API 프로세스의 증거이지 실제 모델 연결 성공의 증거가 아니다.
- 종료 확인: 시험용 API 프로세스·mock 서버·임시 파일·고유 schema는 시험 `finally`에서 정리했다. 로컬 SSH 터널 PID 3964와 최종 재시험 PID 35576, 분리된 `modelnaru-n04-postgres-test` 컨테이너를 중지했다. 전용 테스트 volume은 후속 시험 재사용을 위해 보존했다. 마지막 전체 API 단위 시험 40개 파일·188개 통과, TypeScript 검사와 `git diff --check` 통과를 확인했다.

## 2026-10-01 N06 실제 HTTP/SSE 통합 재검증 (완료)

- 기존 증거와 공백: `apps/api/test/chat-jobs-postgres.test.ts`는 격리 PostgreSQL에서 저장소·서비스를 직접 호출하고 mock `fetch`를 사용했다. `apps/api/test/chat-jobs.test.ts`는 controller를 직접 호출하고 응답 객체를 흉내 냈다. 두 시험은 job transaction·조건부 terminal·quota·SSE frame 로직을 검증했지만, 별도 API 프로세스의 실제 HTTP/SSE 연결·연결 해제·재시작은 실행하지 않았다. 따라서 아래 시험을 추가했다.
- 환경·격리: `mihoservice_server`의 분리된 `modelnaru-n04-postgres-test` PostgreSQL 17 컨테이너를 서버 loopback 포트 35432와 로컬 SSH 터널로만 사용했다. 시험은 `MODELNARU_TEST_DATABASE_URL`이 loopback의 이름이 `_test`로 끝나는 DB인지 확인하고 실행마다 고유 schema를 만들어 제거한다. 로컬에서 컴파일한 API를 임시 config·secret 파일과 임의 포트로 별도 프로세스에서 실행했다. 공식 OpenAI 주소로 향하는 API 프로세스의 `fetch`만 시험 전용 preload에서 로컬 mock HTTP Provider로 전달하고, 다른 외부 `fetch`는 거부했다. 실제 Provider 자격증명·운영 DB·서비스는 사용하지 않았다.
- `apps/api/test/chat-jobs-http-postgres.test.ts` 1개 통과: 동시 동일 idempotency key의 HTTP POST 두 건이 같은 job을 반환하고 Provider 호출·job·quota 예약이 각각 1개였다. SSE socket을 끊은 뒤 mock Provider의 출력이 계속 진행되어 GET checkpoint에 저장됐고, 재접속 GET 본문과 SSE snapshot/revision·terminal을 합쳐 최종 본문을 누락·중복 없이 복원했다. 다른 대화의 같은 주체는 409, 별도 주체는 전역 slot 1개 설정에서 503으로 거부됐으며 추가 Provider 호출이 없었다. 완료/취소 경합 뒤 job·message·usage 상태와 본문/token, quota 상태를 실제 DB에서 대조했다. 생성 중 API 프로세스를 강제 종료하고 새 프로세스를 띄우자 `CHAT_SERVER_RESTARTED` 실패로 정리됐고 Provider 호출 수가 늘지 않았다. 시작 session을 폐기하자 실제 GET guard가 401을 반환하고 실행 중 job이 취소됐다.
- 실행 증거: API 빌드 `pnpm --filter @modelnaru/api build` 통과. API 폴더에서 `pnpm exec vitest run test/chat-jobs-http-postgres.test.ts test/chat-jobs-postgres.test.ts test/chat-jobs.test.ts` 최종 재실행 결과 **3개 파일·7개 시험 통과**(격리 DB URL은 환경변수로만 전달). API typecheck·신규 시험 lint도 통과했다. 초기 시험 하네스의 Windows ESM 경로와 `tsx` 직접 실행 시 Nest decorator 메타데이터 문제를 수정해 컴파일 산출물로 최종 실행했다. 앱 소스 결함은 발견되지 않았다.
- 정리: 시험용 API 자식 프로세스·로컬 mock HTTP 서버·임시 config/secret 디렉터리와 고유 PostgreSQL schema는 시험의 `finally`에서 제거했다. 로컬 SSH 터널 PID 30740을 중지했고 전용 `modelnaru-n04-postgres-test` 컨테이너를 중지했다. 테스트 컨테이너와 전용 volume은 후속 격리 시험 재사용을 위해 남겼다.
- 범위: 실제 브라우저 UI와 리버스 프록시를 통한 동작, 외부 Provider 실통신, 운영 배포는 이 시험에 포함하지 않았다. 각각 N10/N13/N12~N14에서 검증한다.

## 2026-10-01 N06 지속 생성·quota 인수 결과 (완료)

- 구현: `POST /api/conversations/:id/jobs`, 재생성 job 시작, job GET/SSE/중지와 대화 `activeJob`·assistant `jobId`를 연결했다. 시작은 주체 잠금 아래 메시지·quota·job·첨부 사용 참조를 한 transaction으로 commit한다. 동일 key는 기존 job을 반환하며, 상이 입력·활성 작업·slot 부족·stale 설정·quota 초과는 부작용 없이 거부한다. 생성은 HTTP 연결과 분리했고 완료/취소는 한 terminal transaction의 조건부 갱신으로 결정한다. 재시작은 checkpoint를 `CHAT_SERVER_RESTARTED`로 정리하며 유료 요청을 재호출하지 않는다. 요약 Provider 전송 직전에 예약을 차감해, 재사용 요약만 한 경우에는 미전송 예약을 해제한다.
- 격리 DB: `mihoservice_server`의 기존 `modelnaru-n04-postgres-test` 컨테이너(`postgres:17-alpine`, 전용 volume/계정/DB, 서버 loopback 포트 35432)를 시작해 로컬 SSH 터널로 연결했다. `apps/api/test/chat-jobs-postgres.test.ts`는 `MODELNARU_TEST_DATABASE_URL`이 `localhost`의 `*_test` DB일 때만 실행하고, 각 실행에서 고유 schema를 생성·제거한다. 실제 값은 출력·문서에 기록하지 않았다. 운영 컨테이너·DB·volume에는 연결하거나 변경하지 않았다.
- 실제 DB+mock Provider 통과: 같은 key 동시 시작에서 job/메시지/quota/upstream 1회, 다른 fingerprint·주체 소유권 거부, 전역 slot 부족·stale 설정·quota 초과 무부작용, 완료/취소 선착순의 message/job/usage 일치, 미전송 quota 해제와 이미 전송한 quota 유지, 재시작 `failed` 복구, 새 session의 `activeJob`→job GET/구독·assistant `jobId`, 정상 SSE terminal, 재생성 branch 성공 시 활성화, 8 MiB checkpoint/message/GET 본문 일치, 시작 session 폐기 시 작업 취소, 7일 지난 terminal job 삭제 후 message `jobId=null`을 검증했다. 시험 파일 1개·실DB 시험 1개 통과.
- SSE·API 단위 시험: 제어문자 JSON escape를 포함한 완성 frame을 최소 64 KiB pending 설정에서 32 KiB 이하로 분할, listener 등록 후 snapshot revision 이하 중복 제거, 순차 append/terminal 전달, 느린 구독자만 buffer 상한에서 종료, job 공개 응답에서 시작 session ID 제외, quota 거부의 `429`·`scope`·`resetAt` 응답을 확인했다. `apps/api/test/chat-jobs.test.ts` 5개 통과. 전체 `pnpm test`에서 240개 통과·2개 조건부 제외(API 184개 통과·실DB 조건부 1개 제외), `pnpm typecheck`, `pnpm lint`, `git diff --check` 통과. 조건부 실DB 1개는 위 별도 실행에서 통과했다. 기존 브라우저 UI의 동기 SSE 경로는 N10 전환 전 현행 버전 호환으로 남아 있으며 새 job API 인수와 별개다.
- 시험 종료: 로컬 SSH 터널과 격리 테스트 컨테이너만 중지했다. 컨테이너·전용 volume·계정의 환경 파일은 N07 이후 재사용을 위해 보존했다.
- 범위: Provider 응답은 mock fixture이며 실제 자격증명/외부 Provider 통신은 N07/N13에서 검증한다. 새 Web UI, N09 설정 PATCH 전체 계약·탐색, N12 배포·운영 적용은 후속 단계다.

## 2026-09-30 N06 착수 기록 (당시 부분 구현, 최신 결과는 위 2026-10-01 절)

- `chat-execution.service.ts`가 Provider parser에 작업별 `maximumGeneratedTextBytes`를 전달할 수 있게 하고, Provider가 전달한 부분 `inputTokens`/`outputTokens`를 실패·취소 처리까지 유지하도록 했다. `chat-messages.repository.ts`의 실패/취소 message·usage event 갱신은 해당 token과 `usage_known`을 함께 저장한다. 아직 새 job의 config snapshot에서 이 입력을 전달하는 경로는 없다.
- `chat-messages.repository.ts`의 새 질문·재생성 시작과 `access.repository.ts`의 quota 예약을 외부 DB transaction에서 호출할 수 있게 했다. 시작 잠금 안에서 선택적 `settingsRevision`을 검사한다. 같은 transaction으로 job·quota reservation·message를 생성하는 새 서비스/API는 아직 없다.
- 검증: 로컬 API 38 file·179 test 통과, API typecheck·전체 lint·`git diff --check` 통과. 부분 usage의 실행부 전달은 mock Provider 단위 시험으로 확인했다. 외부 transaction·quota 경합·실제 DB 영속화 시험은 N06 job 시작 경로 완성 뒤 격리 PostgreSQL에서 수행해야 한다. 운영 서버·DB는 변경하지 않았다.

## 2026-09-30 N05 Provider parser 인수 결과 (fixture 완료)

- 변경: `apps/api/src/chat-streaming.ts`에서 OpenAI `stop`+`[DONE]`, Anthropic 정상 `stop_reason`+`message_stop`, Gemini `STOP`+EOF만 `done`으로 확정한다. 내부 오류·거부·길이 초과·불완전 종료·빈 답변을 분리하고 정상 종료 전 `done`을 내보내지 않는다. `normalizeProviderStreamEvent`는 text/usage만 정규화한다.
- byte/시간: UTF-8/SSE 분할 조립, 불완전 UTF-8·SSE 거부, 1 MiB event·64 MiB upstream·32 MiB serialized request·설정 가능한 생성 본문 byte 상한(기본 2 MiB, 절대 최대 8 MiB), header 30초·idle·총 30분 제한을 parser에 넣었다. 취소와 timeout을 구분하고 오류 본문은 사용자 오류 객체에 전달하지 않는다.
- 검증: `apps/api/test/chat-streaming.test.ts`의 OpenAI/Anthropic/Gemini 정상·1 byte 분할·EOF·오류·거부·길이·빈 usage fixture, 공통 HTTP/JSON/UTF-8/SSE/byte·취소/timeout 경계. 로컬 `pnpm --filter @modelnaru/api test`: 38 file·178 test 통과. `pnpm --filter @modelnaru/api typecheck`, `pnpm lint`, 변경 TypeScript Prettier와 `git diff --check` 통과.
- 당시 범위: mock Provider fixture 결과다. 실제 credential·커스텀 endpoint/로컬 모델 연결은 N07/N13에서 별도 검증한다. 이 시점에는 N06 job의 config snapshot 전달과 실패/취소 usage DB 보존, 작업 총 수명/구독이 연결되지 않았다. 이후 구현·검증 결과는 문서 상단 N06 절을 따른다.

## 2026-09-30 N04 격리 PostgreSQL 인수 결과 (완료)

- 환경: `mihoservice_server`의 운영 `modelnaru-postgres-1`과 분리된 `modelnaru-n04-postgres-test` 컨테이너. 동일한 로컬 이미지 `postgres:17-alpine`, 전용 계정·DB `n04_runner/modelnaru_test`, 전용 volume `modelnaru_n04_test_data`, 서버 `127.0.0.1:35432`에만 publish했다. CPU 1개·메모리 768 MiB·PID 128개·자동 재시작 없음으로 제한했다. 로컬 작업 폴더에서 SSH 터널 `127.0.0.1:35432`로 접속했으며 미커밋 코드를 서버에 복사하지 않았다. 비밀번호 값은 출력·문서에 기록하지 않았다.
- `MODELNARU_TEST_DATABASE_URL`을 로컬 `postgresql://...@127.0.0.1:35432/modelnaru_test`로 지정해 저장소 root에서 `pnpm --filter @modelnaru/database test`를 실행했다. 2개 test file·22개 시험 모두 통과(실DB 시험 포함). 기존 `0001`~`0019` 적용 후 내장 Provider 행을 넣고 `0020`을 적용했으며, 재실행 checksum, builtin 변환, local 승인 포트, 수동 모델 중복/이미지 추정값, 활성 job 및 같은 key의 두 연결 동시 INSERT, branch FK, quota 예약 1회 해제·중복 key, assistant/checkpoint 8 MiB byte 경계, terminal 조건부 갱신, 수동 제목 우선, 대화 삭제 cascade를 실제 DB에서 확인했다.
- 변경한 config/database를 빌드하고 실제 `packages/database/dist/migrate.js` runner를 같은 테스트 DB에 두 번 실행했다. 첫 실행은 `0001`~`0020` 적용, 두 번째는 `Database migrations are up to date.`였다. `schema_migrations`는 20건이며 임시 `n04_` schema 잔여 0개를 확인했다. 첫 5초 제한 시간 초과가 남긴 고유 시험 schema는 테스트 DB에서만 제거했고, 통합 시험 제한을 120초로 조정해 재검증했다.
- 추가 검사: config v2 경계값 15개 통과·Windows 조건부 1개 제외, 전체 `pnpm test` 206개 통과·2개 제외(실DB 연결 전 결과), 최종 `pnpm typecheck`·`pnpm lint`·변경 파일 Prettier·`git diff --check` 통과. 실제 DB 시험은 위 별도 실행 결과가 최신 근거다.
- 시험 후 SSH 터널과 테스트 컨테이너를 중지했다. 컨테이너·전용 volume·서버 계정의 `~/.modelnaru-n04-test/pg.env`(0600)는 N06 후속 시험 재사용을 위해 보존했다. 재사용 시 서버에서 `docker start modelnaru-n04-postgres-test` 후 로컬에서 `ssh -N -L 127.0.0.1:35432:127.0.0.1:35432 mihoservice_server`로 터널을 열고 테스트 URL은 로컬 환경변수에만 둔다. 운영 DB·volume·컨테이너·서비스에는 변경을 가하지 않았다. 실제 API job 동작·Provider 실통신·앱 배포 시험은 N05~N13에 남는다.

## 2026-09-30 N04 schema·config 구현 중 (실DB 시험 전 기록)

- 변경: `packages/database/migrations/0020_n04_foundation.sql`에 Provider custom/local 필드·제약, job/idempotency/활성 partial unique, quota 예약, 제목·최근 모델·즐겨찾기, 대화 revision/고정, 첨부 사용 job, usage 연결, assistant 8 MiB byte CHECK를 추가했다. 기존 `0001`~`0019`는 변경하지 않았다. `packages/config/src/schema.ts`와 `config.example.yaml`은 v2·주체당 활성 1·출력/SSE 상한으로 변경했고 CLI `init`도 v2를 생성하도록 맞췄다.
- 실행 위치: 저장소 root. `pnpm --filter @modelnaru/config test` 15 통과·Windows 조건부 1 제외. `pnpm --filter @modelnaru/database test` 21 통과·실DB 시험 1 제외. `pnpm typecheck`, `pnpm lint`, `pnpm test` 통과(`pnpm test`: 206 통과·2 제외). 처음 샌드박스 실행에서는 기존 Vitest 파일을 읽지 못해 EPERM이 났고, 승인된 동일 명령 실행에서는 통과했다. 신규 SQL 실행 성공을 뜻하지 않는다.
- 실DB 시험 파일: `packages/database/test/n04-postgres.test.ts`. 로컬 `*_test` 데이터베이스에만 연결하며 고유 schema를 생성/삭제한다. `MODELNARU_TEST_DATABASE_URL`을 지정한 뒤 저장소 root에서 `pnpm --filter @modelnaru/database test`를 실행한다. 기존 `0001`~`0019` 후 내장 Provider fixture를 넣고 `0020`을 적용하여 기존 행 변환·custom 목적지 제약·job 활성/중복 key·quota key·terminal 조건부 갱신·cascade·migration 재실행을 확인하도록 작성했다.
- 미검증: 현재 로컬에는 Docker·`psql`·PostgreSQL·WSL 배포가 없고 운영 서버 DB를 시험 대상으로 쓰지 않았다. 따라서 격리 DB migration 실행, FK/제약·경합과 재실행은 아직 검증되지 않았다. N04는 구현 중이며 N05 착수 조건을 충족하지 않았다. 실DB 시험 통과 뒤 결함을 수정하고 완료 판정한다.

## 2026-09-30 N03 종료·N04 문서 인계

- 판정: 최종 매트 방향·단일 보라 강조색 승인, 아래 8종 통합 시각 검토, 사용자 N04 후속 진행·문서 정리 요청을 근거로 N03 완료. N04는 착수 가능·미착수다(ADR-037).
- 적용 기준: WEB_UI_SPEC.md 상단과 design/n03-preview.html. 아래 글로우·리퀴드·반투명 및 검토 대기 기록은 각 시점의 이력이며 최종 디자인이나 현재 차단 조건이 아니다.
- 이번 변경: UI 명세·결정·상태·계획·인계를 정렬했다. 검증: 코드 블록의 예시를 제외한 root Markdown 로컬 링크 164개가 모두 존재하며, 현재 단계 참조를 대조했고 git diff --check를 통과했다. 앱 코드·DB·서버 변경 및 새 기능 시험은 수행하지 않았다.
- 남은 인수: N04 실제 PostgreSQL/config, N10/N11 실제 앱 접근성·모바일/키보드·네트워크·API 동작, N13 통합 시험. 정적 시안 완료가 기능 구현 완료를 뜻하지 않는다.

## 2026-09-30 매트 디자인 8종 통합

- 사용자 승인된 매트 방향과 단일 보라 강조색을 라이트·모바일·관리자·로그인·모델/첨부·오류 시안에 확장했다. 관리자/로그인 갤러리는 전체 폭, 관리자 목록은 행 구분선, 사용량은 한 묶음 지표, 라이트 답변 일정은 실제 table로 표현한다. 문자 조작 아이콘을 SVG로 교체하고 disabled 모델 버튼에 테마 글자색을 명시했다.
- 실제 브라우저에서 8종의 전체 렌더링과 390px 모바일 렌더링을 확인했다. section 8개·disabled 버튼 5개를 보존했다. 390px/320px에서 document scrollWidth는 각각 375px/305px로 가로 넘침이 없었다. viewport override는 해제했다. `git diff --check` 통과. 확장본 사용자 검토와 실제 앱의 기능·접근성·성능 인수는 별개다.

## 2026-09-30 매트 채팅 재설계 시각 검토

- 01번을 완료된 답변 예시로 다시 구성했다. 제목/본문 계층, 읽기 영역, 사이드바, inline SVG 조작 아이콘, 단일 작성창을 재설계했다. 다크 공통 표면의 반투명/리퀴드 효과는 제거했다. 02~08은 이전 기능/상태 참고 시안이다.
- 브라우저에서 01번 새 배치와 390px 전체 렌더링을 확인했다. 390px에서 문서 scrollWidth 375px, section 8개를 확인했고 임시 viewport를 해제했다. 실제 API·키보드 전 동선·화면 읽기·성능 인수는 수행하지 않았다. 새 시각 기준은 사용자 검토 중이며 이전 디자인의 승인/검증을 그대로 승계하지 않는다.

## 2026-09-30 리퀴드 변형 검토

- 사용자 요청에 따라 이전 작성창·버튼·상태 점 글로우 CSS를 제거했다. 다크 작성창과 패널에 무채색 반사 그라데이션·안쪽 가장자리 하이라이트·검은 접촉 그림자를 적용하고 브라우저 새로고침 후 시각 확인했다. 작성창 반경은 20px이며 포커스는 회색 outline이다. 실제 굴절이나 글자 왜곡은 구현하지 않았다. 사용자 검토 중인 정적 시안이며 이전 글로우 시험 기록은 과거 변형의 결과다.

## 2026-09-30 다크 글로우 변형 검토

- 정적 시안에 작성창 focus-within 보라 글로우, 작성창 활성 주요 버튼의 hover/focus 광채, 생성 상태 점의 작은 녹색 빛, 패널 상단 흰색 하이라이트를 적용했다. disabled 버튼은 광채 대상에서 제외하며 reduced-motion에서는 전환을 제거한다.
- 실제 브라우저에서 작성창을 클릭해 포커스와 보라 테두리/광채, 차콜 바탕 및 작은 상태 점을 확인했다. 앱 구현·최종 디자인 승인은 아니며 이 변경은 WEB_UI_SPEC.md의 사용자 검토 중 제안을 따른다.

## 2026-09-30 다크 무채색·반투명 변형 시안

- 사용자 요청으로 HTML 다크 토큰을 무채색 차콜·반투명 회색으로 변경했다. 기존 8종 화면 구조와 라이트 테마는 유지했다. WEB_UI_SPEC.md 상단에 승인 전 제안으로 기록했다.
- 실제 미리보기 브라우저에서 차콜 바탕·회색 선택 행·패널과 보라 주요 버튼을 시각 확인했다. 이번 검토는 정적 시안의 색상 변경 확인이며 실제 앱 접근성·성능 검증이나 최종 디자인 승인이 아니다.

## 2026-09-30 N03 후속 독립 재확인

- 서버 재시작 없이 현재 파일과 HTTP 응답을 대조했다. 모두 17,992 byte이며 바이트 단위로 일치한다. SHA-256은 `F191E5B455727D1B13F606414964839047F351EF825510FD3D052B07D95FB88D`다.
- 새로고침 후 브라우저에서 section 8개·disabled 버튼 5개, 모델/첨부 및 오류 상태 gallery를 확인했다. 390px에서 문서 scrollWidth 375px, 모바일 작성창 아래 여백 약 14.8px다. 320px/1440px에서도 scrollWidth는 각각 305px/1425px로 문서 가로 넘침이 없다. 모바일 전체 렌더링에서 관리자·로그인 한 열 배치와 상태 표현을 확인했다. 임시 viewport 설정은 해제했다.
- 판정: 이전의 파일/서버 불일치, 누락 상태 시안, 모바일 작성창 하단 배치와 문서 가로 넘침 지적은 이번 수정본에서 해결됐다. N03 정적 시안 검토 관점에서 추가 차단 사항은 발견하지 못했다. 사용자 디자인 승인과 실제 앱 N10/N11의 상호작용·접근성 인수는 별개다. 앱 코드·서버 배포는 변경하지 않았다.

## 2026-09-30 N03 시안 재복원·실제 렌더링 재검토

- 20:44:06.821에 `design/n03-preview.html`이 이전 13,138 byte·SHA-256 `244C3BBC38FB905484757DF587F621A177412BEB4751BF4DB97D415F1F32334C`로 다시 기록된 것을 확인했다. 이 작업의 하위 에이전트는 없고, 앱의 같은 작업 폴더를 사용하는 다른 채팅은 조회 시 idle이었다. 저장소 검색에서 시안 파일을 쓰는 스크립트는 찾지 못했다. 당시 파일 기록 시각과 새 미리보기 서버 시작 시각(20:49:09)이 달라 덮어쓴 주체는 확정할 수 없다.
- 8종 시안을 다시 저장했다. 현재 파일은 17,992 byte·SHA-256 `F191E5B455727D1B13F606414964839047F351EF825510FD3D052B07D95FB88D`로 이전 복원본과 바이트 단위로 일치한다. 서버를 재시작하지 않고 HTTP 응답이 8종·17,992 byte로 바뀐 것을 확인해, 현재 서버는 최신 파일을 읽고 있음을 확인했다.
- 실제 브라우저에서 8종 및 모바일 버튼 비활성을 확인했다. 390px viewport: `documentElement.scrollWidth=375px`, 화면 오른쪽 경계를 넘는 요소 0개, 모바일 specimen 하단과 작성창 하단 사이 약 15px. 320px: `scrollWidth=305px`, 넘침 요소 0개. 1024px: `scrollWidth=1009px`, section 8개. 390px 전체 화면에서 관리자·로그인 한 열 배치, 상태 카드, 다크/라이트 색상과 주요 문구를 시각 검토했다. 브라우저 viewport override는 검토 후 해제했다.
- 판정: 시안의 이번 복원본에 대한 기본 반응형·시각 검토는 통과했다. 반복된 파일 덮어쓰기 원인은 미확정이며 사용자 재확인 전까지 N03은 부분 완료, N04는 대기한다. 실제 앱의 키보드·화면 읽기·가상 키보드·200% 확대 인수는 N10/N11에서 별도 수행한다.

## 2026-09-30 N03 시안 첫 복원·반응형 수정 (이전 서버 응답 기록)

- `design/n03-preview.html`을 기본 6종과 상태 gallery 2종, 총 8개 section으로 복원했다. 모델 검색·Provider 필터·즐겨찾기·긴 이름, 첨부 처리·실패, 빈/로딩·부분 실패·권한/세션·혼잡·미적용 설정을 포함한다. 모바일 복구 화면의 모델 변경·전송 버튼은 실제 `disabled` 속성으로 비활성화했다.
- 모바일 `.main`에 최소 높이를 주고 작성창을 하단으로 밀었다. 700px 이하에서는 데스크톱 시안의 사이드바를 숨기고 설정 패널을 본문 아래로 옮기며, 관리자와 로그인 시안은 한 열을 사용한다. 목록 행과 작성창 버튼은 줄바꿈을 허용한다.
- 파일 정적 검사: 17,992 byte, SHA-256 `F191E5B455727D1B13F606414964839047F351EF825510FD3D052B07D95FB88D`, section/caption 각각 8개, `disabled` 버튼 5개, HTML 컨테이너 닫힘 오류 0개. `git diff --check` 통과. 기존 작업 중인 다른 문서 변경은 보존했다.
- 미리보기 `http://127.0.0.1:8763/`는 새로고침 및 직접 HTTP 조회에서 계속 13,138 byte·section 6개를 응답했다(`Cache-Control: no-store`). 2026-09-30 19:48 시작한 Node 서버가 이전 HTML을 메모리에 보관한 것으로 추정한다. 서버 응답과 현재 파일이 다르므로 수정된 화면의 390px overflow·하단 위치·겹침·대비는 아직 브라우저에서 검증하지 못했다. N03은 부분 완료, N04는 대기다. 미리보기 서버를 현재 파일로 다시 시작한 뒤 390px과 넓은 화면을 재검토한다.

## 2026-09-30 N03 실제 브라우저 재검토 (수정 전 6종 파일 기준)

- 당시 대상 파일: `design/n03-preview.html`, 13,138 byte, SHA-256 `244C3BBC38FB905484757DF587F621A177412BEB4751BF4DB97D415F1F32334C`. 당시 파일은 section 6개이며 상태 gallery 07/08과 `disabled` 속성이 없었다. 아래 18,455 byte·8종 검증 기록과 파일이 일치하지 않아 해당 기록을 당시 시안의 증거로 사용할 수 없었다. 이후 복원된 현재 파일은 위 절을 따른다.
- 방법: 해당 HTML 하나만 제공하는 loopback HTTP 미리보기를 열어 in-app browser에서 실제 렌더링을 확인했다. 파일 URL은 사용하지 않았다. viewport 1440×1000 및 390×844에서 확인하고 임시 viewport 설정을 해제했다.
- 결과: 다크/라이트의 매트 표면·보라 강조·목록/본문/설정 구획은 확인했다. 모바일 복구 화면에는 활성 전송 버튼과 모델 선택 표시가 남아 있다. 모바일 specimen 높이 675px에서 작성창 하단은 specimen 상단 기준 약 444px여서 아래에 큰 빈 공간이 남는다. 390px viewport의 문서 scrollWidth는 402px로 갤러리에 가로 overflow가 있다. 관리자·진입 시안을 반폭 카드에 배치해 문구가 과하게 줄바꿈되므로 실제 화면 폭별 검토용 배치 보완이 필요하다.
- 판정: N03 부분 완료 유지. 상태 gallery/비활성 표현을 포함한 최신 시안 파일을 복원·확정한 뒤 다시 시각 검토한다. 이번 결과는 정적 시안 검토이며 실제 앱의 API·키보드·화면 읽기·가상 키보드·200% 확대 인수 결과가 아니다.

## 2026-09-30 출력·SSE 크기 계약 재검토 (문서·계산 단계)

- 발견·수정: `maximumGeneratedTextBytes`의 설정 최대 8 MiB에 생성·checkpoint·assistant message·GET 복원의 동일 UTF-8 byte 상한을 적용한다. `chat_jobs`는 시작 시 설정값을 저장하고 DB는 8 MiB 절대 제약을 둔다. 기존 assistant message 2,000,000자 CHECK는 N04 migration에서 교체한다. GET JSON HTTP body 한도는 `6 × 작업 상한 + 1 MiB`로 둔다. upstream 누적 응답 상한은 JSON/SSE overhead를 고려해 64 MiB로 확정했다(ADR-036).
- SSE 시험 계산: Node.js `Buffer.byteLength`로 원문 U+0000 65,536개(UTF-8 65,536 byte)를 `id: 2`, `event: append`, JSON `data:`와 빈 줄까지 직렬화하면 393,270 byte였다. pending 설정 최솟값 65,536 byte에서 frame 상한은 32,768 byte이고 같은 예시의 5,452개 조각은 32,766 byte, 5,453개 조각은 32,772 byte다. 텍스트 길이만 검사하면 실패한다는 근거다.
- GET 최악 길이 계산: U+0000 8,388,608개(원문 8 MiB)를 `{job:{content}}` JSON으로 직렬화하면 50,331,670 byte이며 `6 × 8 MiB + 1 MiB = 51,380,224` byte 상한 아래다. 이 계산은 DB·HTTP 구현 시험이 아니다.
- 당시 N04~N06 시험 계획: config 65,536/2,097,152/8,388,608 경계에서 생성·checkpoint·message·GET 본문 byte 일치, 설정 변경·재시작 뒤 기존 job 상한 snapshot 보존, ASCII/emoji/제어문자 JSON escaping, `id/event/data`와 줄바꿈을 포함한 실제 frame byte 분할, 서버 pending 65,536 및 클라이언트 262,144 byte 경계, terminal 마지막 frame과 DB 단일 transaction, upstream 64 MiB 총량을 검증한다. N06에서 실DB+mock Provider의 8 MiB checkpoint/message/GET, 완성 frame 상한과 서버 pending 경계를 확인했다. 전체 대용량 Provider HTTP→GET 및 브라우저 클라이언트 buffer 경계는 N13 인수에 남는다.

## 2026-09-30 N01~N03 검토 보완 (문서·소스 단계)

- 당시 발견·수정: 새 session이 job ID를 찾지 못하는 계약 공백은 대화 상세/목록 `activeJob`과 assistant message `jobId`로 보완했다. terminal 직전 별도 append commit 설명을 제거하고 최종 본문·메시지/job 상태·usage의 단일 transaction 및 단일 SSE terminal event로 통일했다. GET 본문과 SSE 메타데이터 snapshot을 분리했다. 크기 수치는 위 ADR-036 재검토 절이 최신 기준이다.
- N04~N06 필수 계약 시험: 다른 유효 session의 대화 상세 `activeJob` 발견·assistant message `jobId` join·7일 정리 후 null, 최근 50개 밖 활성 메시지의 ID 발견, terminal/취소 동시 경합에서 본문·상태·usage 한 번만 commit, terminal transaction rollback과 재시작 정리, GET 본문과 SSE pending buffer 분리, GET 중 SSE revision 증가·event queue 초과·terminal 선착순을 실제 PostgreSQL+mock Provider로 검증한다.
- N03 보완: 정적 시안에 모델 검색·Provider 필터·즐겨찾기·긴 이름, 첨부 준비/실패, 빈/로딩, 부분 실패, 권한/세션, 동시성/서버 혼잡, 미적용 설정, 모바일 활성 작업의 전송/모델 변경 비활성을 추가했다. 소스에서 이름 ellipsis, 작은 화면의 카드 1열 전환, 비활성 버튼과 오류별 문구를 확인했다. 실제 렌더링의 겹침·대비·위계는 로컬 `file:` URL 브라우저 정책 때문에 확인하지 못했다. N03은 부분 완료, N04는 대기다.
- 정적 대비 계산: 시안 CSS의 text/surface 비율은 라이트 15.43:1·다크 14.30:1, muted/surface는 5.58:1·6.91:1, 기본 보라 버튼의 흰 글자는 6.88:1이었다. 이는 토큰 값의 계산이며 실제 화면의 겹침·상태·확대·모바일 렌더링 검토를 대신하지 않는다.
- 검사 결과: 정적 HTML 18,455 byte, 기본 6종+상태 2종의 section/닫힘/caption 각 8개, div 시작/끝 각 94개, 끝 공백 0개다. 필수 상태 문구 9개가 모두 존재한다. root Markdown 26개에서 참조한 로컬 문서·시안 링크의 누락 0개, `git diff --check` 종료 코드 0이다. 이는 소스 구조·링크 검사다. 신규 API·DB·UI 런타임 시험과 실제 브라우저 시각 인수는 수행하지 않았다.

## 2026-09-30 N03 정적 시안 검증 (디자인 단계)

- 대상: 당시 WEB_UI_SPEC.md N03 계약과 design/n03-preview.html의 다크·라이트 데스크톱 채팅, 모바일, 관리자 Provider·사용량, 첫 방문 진입 기본 6종. 후속 필수 상태 시안은 위 검토 보완 절을 따른다.
- 당시 검사 결과: HTML 파일 13,138 byte, 기본 시안 표제·`specimen` section·닫는 section 각 6개를 확인했다. 이후 시안 07/08을 추가했으므로 현재 파일 크기·section 수의 검증 결과는 위 검토 보완 절 이후의 검사로 갱신한다. 정적 HTML의 숫자와 상태는 예시 데이터다.
- N10/N11 필수 인수: 실제 브라우저 320/390/768/1024px, 다크/라이트와 200% 확대, 긴 한글·모델명·코드/표, 키보드·화면 읽기, 미적용 설정/충돌, 재접속·부분 실패, 관리자 비용 안내·비밀값 비노출, CSP/Markdown 경계를 시험한다.
- 미검증: 이 단계는 앱 UI 코드를 바꾸지 않았다. 로컬 `file:` 시안을 in-app browser에서 열려는 요청은 브라우저 URL 정책이 차단해 화면 렌더링을 시각적으로 확인하지 못했다. 정책 우회 없이 파일 구조만 확인했다. 실제 API·auth·키보드·screen reader·반응형 브라우저 인수는 N10/N11에서 구현·검증한다.

## 2026-09-30 N02 계약 검증 (문서 단계)

- 대상: AI_INTEGRATION_SPEC.md, PROVIDER_REGISTRATION_SPEC.md, SECURITY_SPEC.md, SERVER_CONFIG_SPEC.md, DEPLOYMENT_PROFILE.md, DEPLOYMENT_RUNBOOK.md, PROVIDER_CONTRACT_TESTS.md의 N02 절, API_SPEC.md·DATABASE_SCHEMA.md N02 입출력/저장 계약과 ADR-033. 정상 종료·오류·빈 답변·부분 usage, context 추정·상한, public/local 목적지, Markdown 신뢰 경계, TOTP CLI 복구, config v2·신규 설치·rollback의 연결을 대조했다.
- 문서 검사 결과: root Markdown 26개의 로컬 문서 링크가 모두 존재하고 `git diff --check`가 종료 코드 0이다. N02 문서의 정적 정합성 확인이며 아래 현행 코드 시험이나 신규 기능의 실행 검증을 뜻하지 않는다.
- N04~N08 필수 시험: 격리 PostgreSQL migration의 builtin row 변환과 custom 제약, config v1 거부/v2 경계값, OpenAI·Anthropic·Gemini 정상/비정상 종료·stream 내부 오류·거부·빈 답변·usage 누락 fixture, byte·timeout·slot/구독/버퍼 상한, 공개 DNS 혼합 주소·재바인딩·redirect·proxy·IPv6·승인 local 주소 접속, 키/무인증·수동 모델 진단 단계를 검증한다.
- N10/N12~N13 필수 시험: Markdown의 script/HTML/위험 URL/원격 이미지 차단, CSP, TOTP reset 후 이전 session 무효화, gateway의 job SSE 무버퍼, 종료 30초와 부분 상태, 새 volume 설치·구 config 거부·rollback·README/runbook 명령을 검증한다.
- 미검증: 이 단계는 문서 변경만 수행했다. 앱 코드·migration·Compose·서버를 변경하거나 Provider·DB·브라우저·실배포 시험을 실행하지 않았다. 아래 N00의 현행 201개 통과는 새 계약 시험 결과가 아니다.

## 2026-09-30 N01 계약 검증 (문서 단계)

- 대상: CHAT_STATE_SPEC.md·API_SPEC.md·DATABASE_SCHEMA.md·GUEST_ACCESS_SPEC.md·ADMIN_LOGGING_SPEC.md의 N01 절과 ADR-032. 시작/재생성·조회/구독/중지의 권한·입출력·오류, key 보존·충돌, snapshot/revision, terminal·quota transaction, 제목/요약·설정·첨부·탐색 계약을 대조한다.
- 문서 검사 결과: root Markdown 26개의 로컬 링크 존재, `git diff --check`, 다섯 기준 문서의 N01 절·ADR-032·N02 착수 가능 상태 참조 모두 통과했다. 아래 기존 201개 현행 테스트 통과는 새 계약 검증이 아니다.
- N04~N09 필수 자동 시험: 실제 PostgreSQL에서 동일 key 병렬 시작의 job·메시지·quota·upstream 단일성, 다른 입력 409, 대화/주체 partial unique, 예약 전 유료 요약 금지, 미전송 해제와 전송/불확실 차감, 자정 경계, checkpoint+구독 race와 terminal 선착순, 재시작 실패 정리, session/권한 회수, 제목 수동 변경/삭제 경합, 첨부 cleanup 경합, 설정 revision/검색 cursor를 검증한다. mock Provider는 정상·오류·부분 응답을 제어한다.
- 미검증: 현재는 API·DB·runtime·브라우저·실제 Provider 변경이 없으며 새 endpoint/constraint/slot/usage를 실행해 보지 않았다. N02의 Provider 종료 조건·자원 계산과 N04 이후 실제 DB 시험을 통과하기 전에는 새 버전 기능 완료로 표시하지 않는다.

## 2026-09-30 N00 기준선 재확인

- 작업 위치: `C:\Users\Jae\Documents\APIchat` (Windows PowerShell). 기준 HEAD `992662520773a5e74262b2b9b6808e02a1578e4e`, Node.js `v24.19.0`, pnpm `11.25.0` (`packageManager` 선언은 `pnpm@11.9.0`).
- 시작 상태: 추적 Markdown 22개 수정, `HANDOFF.md`와 `IMPLEMENTATION_PLAN.md` 미추적. 기능 코드·migration·lockfile·실제 설정 변경은 발견되지 않았다. 기존 문서 변경과 미추적 파일을 보존했다. `git status`의 사용자 전역 ignore 읽기 경고와 `git diff`의 LF→CRLF 경고는 기록하되 변경 파일로 취급하지 않는다.
- `git diff --check`: 종료 코드 0. root Markdown 26개의 `./*.md` 로컬 링크 존재 검사: 통과. `git diff --stat`은 미추적 두 문서를 포함하지 않으므로 위 상태 목록을 함께 본다.
- 기본 권한의 `pnpm test`: `node_modules/.pnpm/.../vitest.mjs` 읽기 EPERM으로 종료 코드 1. 같은 명령을 허용 권한에서 재실행한 결과 종료 코드 0, 201개 통과·Windows 조건부 시험 1개 제외. EPERM은 코드 결함으로 분류하지 않는다.
- 허용 권한에서 `pnpm typecheck`, `pnpm lint`: 각각 종료 코드 0. 검사는 현행 코드의 기준선이며 새 버전 API·DB·Provider·브라우저·실제 서버 인수가 아니다. production build, 실제 PostgreSQL, HTTPS E2E와 실 Provider 시험은 N00에서 실행하지 않았다.
- N01 착수 기준: 위 결과와 미커밋 상태를 유지하고, `IMPLEMENTATION_PLAN.md` N01의 허용 문서에서 작업/API/DB/보조 호출 계약을 확정한다. 과거 감사에서 재현된 stream 오류 등은 이번 기준선 통과로 해결된 것이 아니다.

## 2026-09-30 전체 문서 인계 검증

- 범위: HANDOFF.md의 전체 root Markdown 문서 지도, AGENTS/README 진입 링크, 원장 우선순위·미커밋 변경·과거/현재 검증 구분과 N00 첫 작업 계약.
- 검사: root Markdown 전체가 인계 지도에 연결되는지, 로컬 문서 링크가 존재하는지, N00~N14 참조와 신규 문서 공백·최종 줄바꿈 및 git diff 공백을 확인한다.
- 실행 결과: root Markdown 26개 전체 참조, 로컬 문서 링크, 계획에 정의된 단계 참조, 신규 문서 공백·최종 줄바꿈과 `git diff --check` 모두 통과.
- 범위 밖: N00 기준선 재실행, 앱 코드·DB·서버 변경, 다음 에이전트 생성·메시지 전송. 이번에는 전달 가능한 문서를 준비한다.

## 2026-09-30 실행 계획 문서 검증

- 범위: IMPLEMENTATION_PLAN.md N00~N14의 선행 참조·단계 순서, AUD-01~15 추적, 역할·허용/금지 범위·인계 필드와 공용 문서 작성 규칙.
- 확인 대상: AGENTS 문서 색인, 계획/진행 상태 구분, root package.json 및 workspace scripts의 명령 존재, 로컬 문서 링크와 git diff 공백 검사.
- 실행 결과: PowerShell 검사로 N00~N14의 15개 고유 ID·선행 참조 순서·진행 원장 행과 AUD-01~15의 단계 연결 확인, 로컬 Markdown 문서 링크 존재 검사·`git diff --check` 통과. 명령은 각 package.json과 대조했다.
- 구현·시험 실행 상태: 계획 문서만 작성했다. 단위·통합·build·서버 배포 검사를 이번 작업에서 실행하지 않는다.

## 2026-09-30 종합 감사 검증

- 실행: API workspace에서 설치된 tsx와 mock Response로 streamProviderRequest를 호출했다. 실제 Provider·서버·키는 사용하지 않았다.
- 재현: 완료 신호 없는 EOF는 text_delta→done, HTTP 200 본문의 error 이벤트는 done으로 종료하고 둘 다 예외가 없었다. 결함 확인 결과이며 정상 계약 시험 통과가 아니다.
- 첫 실행은 root에서 tsx 패키지를 찾지 못해 실패했고 API workspace로 위치를 수정한 실행은 종료 코드 0으로 위 동작을 확인했다.
- 정적 확인: AI 동시성 config 소비 코드 부재, 요약/일일 quota 실행 순서, 컨텍스트 계산, TOTP 복구 명세 차이. 실제 부하·DB 경합 재현은 미실행이다.
- 후속 인수 시험: SPEC_AUDIT.md AUD-01~15의 계약·동시성·오류·복구·UI 검증. 현재 문서 수정만 수행했으므로 전체 회귀·build·배포는 재실행하지 않았다.
- 문서 검증: root Markdown의 코드 블록 밖 로컬 문서 링크 존재 검사와 `git diff --check` 통과.

## 새 버전 지속 생성·탐색 인수 시험 (2026-09-30, 실행 전)

- 동일 요청으로 대화 이동·새로고침·탭 닫기·연결 단절을 수행하고 Provider 호출 1회와 부분/완료 응답 복원을 확인한다.
- 중복 시작·snapshot/이벤트 경합·역순 revision·느린 구독자에서 본문 중복·누락과 중복 quota/usage 기록이 없는지 확인한다.
- 중지·완료 경합, 대화 삭제·로그아웃·만료·권한 회수, API 프로세스 재시작 후 상태 정리와 자동 재호출 방지를 검증한다.
- 대화·주체·서버 동시성, idle/전체 실행 상한, 요약·제목 보조 호출의 공통 슬롯과 교착 방지를 검증한다.
- 모델 검색·필터·즐겨찾기의 사용자/게스트 격리·권한 변경·삭제·재로그인 복원과 대화 제목 검색·고정을 검증한다.
- 첨부 처리 상태·전송 차단·실패 항목 제거, 오류별 복구 동작, 전환 중 입력 보존, 컨텍스트 추정 표시와 Provider 단계별 진단을 브라우저에서 검증한다.
- README만 따른 신규 설치와 설치 직후 로그인→모델 선택→생성→재접속→중지 흐름을 인수 기준으로 삼는다.
- 현재 결과: 문서 계획만 추가했다. 런타임·DB·브라우저·배포 시험은 미실행이며 문서 참조와 diff 검사를 수행한다.
- 문서 검증 결과: 관련 기준 문서 존재와 ADR 참조 확인, `git diff --check` 통과.

## 새 버전 커스텀 Provider 시험 계획 (2026-09-30)

- 계약 시험 항목은 PROVIDER_CONTRACT_TESTS.md의 새 버전 절을 따른다. 원격·로컬 연결, 모델 수동 등록, 보안 목적지 검증, Docker 접근성을 포함한다.
- 이번 작업은 문서 변경이며 기능·실통신 시험은 미실행이다. 문서 참조·범위 구분과 `git diff --check`를 확인한다.

## 새 버전 설정·자동 제목 시험 계획 (2026-09-30)

- 계획: 모델 즉시 저장 실패 시 복원, 다음 요청 적용, 생성 중 snapshot 유지, 미적용 설정 확인과 주체별 기본 모델 격리.
- 계획: 제목 생성 성공·모델 미설정·오류·빈 결과·시간 초과, 수동 이름 변경과 결과 도착 경합, 삭제·게스트 만료 후 결과 폐기, 중복 작업·재생성 시 중복 호출 방지.
- 계획: 관리자만 전역 제목 모델을 변경할 수 있고 사용자·게스트의 변경 요청은 거부하며 CSRF 검증을 적용한다. 사용자별 제목 모델 선택 UI가 없는지 확인한다.
- 계획: 보조 호출 사용량 구분과 관리자 로그의 대화·제목 본문 비노출. 최종 권한·호출 한도 정책 확정 후 시험 조건을 구체화한다.
- 미실행: 기능 구현과 런타임 시험. 문서 참조·확정/제안 상태 구분 및 `git diff --check`를 점검한다.
- 문서 점검 결과: 관련 명세의 상태 구분과 참조 대상 확인, `git diff --check` 통과.

## 1. 목적

구현 단계별 검증 범위와 실제 실행 결과를 기록한다.

## 2. 기반 단계 시험 항목

| ID              | 종류  | 대상               | 인수 조건                                   | 상태 |
| --------------- | ----- | ------------------ | ------------------------------------------- | ---- |
| FND-UNIT-001    | 단위  | config 기본값·경로 | schema parse와 상대 경로 해석이 예상과 일치 | 통과 |
| FND-UNIT-002    | 단위  | config 거부 조건   | 잘못된 port·HTTP URL·TOTP·hash를 거부       | 통과 |
| FND-UNIT-003    | 단위  | 민감값 마스킹      | CLI 표시 결과에 hash·TOTP가 없음            | 통과 |
| FND-UNIT-004    | 단위  | API health         | live와 ready response 계약 일치             | 통과 |
| FND-STATIC-001  | 정적  | 전체 workspace     | format check, lint, typecheck 통과          | 통과 |
| FND-BUILD-001   | build | Web·API·CLI        | production build 통과                       | 통과 |
| FND-COMPOSE-001 | 통합  | Compose            | Ubuntu에서 모든 container가 healthy         | 통과 |
| FND-GATEWAY-001 | 통합  | gateway routing    | `/`은 Web, `/api/health/live`는 API 응답    | 통과 |
| FND-SEC-001     | 보안  | port 공개          | gateway 외 host publish 없음                | 통과 |

## 3. Database 단계 시험 항목

| ID                 | 종류 | 대상                 | 인수 조건                                          | 상태      |
| ------------------ | ---- | -------------------- | -------------------------------------------------- | --------- |
| DB-UNIT-001        | 단위 | migration plan       | 파일 정렬·checksum·중복·빈 파일 검증               | 통과      |
| DB-STATIC-001      | 정적 | 최초 SQL schema      | users·sessions 제약, FK cascade와 index 존재       | 통과      |
| DB-API-001         | 단위 | readiness            | DB 정상 응답과 비민감 503 응답 검증                | 통과      |
| DB-INTEGRATION-001 | 통합 | PostgreSQL migration | 최초 적용·재실행·schema_migrations 기록 확인       | 부분 통과 |
| DB-INTEGRATION-002 | 통합 | Compose 시작 순서    | migrate 성공 후 API healthy, DB 중단 시 ready 실패 | 부분 통과 |
| DB-STATIC-002      | 정적 | Runtime command      | API·Web·migration이 package manager 없이 실행      | 통과      |
| DB-STARTUP-001     | 단위 | DB 초기화 순서       | lifecycle hook이 DB ready 이후 설정을 조회         | 통과      |

## 4. 관리자 인증 단계 시험 항목

| ID            | 종류 | 대상                | 인수 조건                                                | 상태      |
| ------------- | ---- | ------------------- | -------------------------------------------------------- | --------- |
| AUTH-UNIT-001 | 단위 | TOTP                | RFC 6238 code와 ±1 time step 검증                        | 통과      |
| AUTH-UNIT-002 | 단위 | token·fingerprint   | 32-byte token과 credential 변경 감지                     | 통과      |
| AUTH-UNIT-003 | 단위 | 로그인 제한         | 5회 실패부터 Retry-After 차단                            | 통과      |
| AUTH-UNIT-004 | 단위 | 관리자 login        | Argon2id·TOTP 성공만 session 생성, 실패 원인 비공개      | 통과      |
| AUTH-UNIT-005 | 단위 | session·CSRF        | credential 변경 폐기와 header·cookie·DB hash 일치 검증   | 통과      |
| AUTH-UNIT-006 | 단위 | cookie              | Secure·HttpOnly·SameSite·Path와 CSRF cookie 분리         | 통과      |
| AUTH-INT-001  | 통합 | PostgreSQL session  | login row 생성·최대 3개·idle/absolute 만료·logout 폐기   | 미검증    |
| AUTH-E2E-001  | E2E  | HTTPS 관리자 로그인 | 실제 TOTP login·새로고침 session 유지·logout·cookie 확인 | 부분 통과 |

## 5. 사용자 관리 단계 시험 항목

| ID            | 종류 | 대상                   | 인수 조건                                                      | 상태      |
| ------------- | ---- | ---------------------- | -------------------------------------------------------------- | --------- |
| USER-UNIT-001 | 단위 | 입력·비밀번호          | username/display name/password 경계와 관리자 ID 충돌 거부      | 통과      |
| USER-UNIT-002 | 단위 | 사용자 mutation        | 생성·수정·비활성·비밀번호 변경·삭제 결과와 오류 mapping        | 통과      |
| USER-UNIT-003 | 단위 | session 폐기           | username·password·disabled 변경 시 활성 session 즉시 폐기      | 통과      |
| USER-UNIT-004 | 단위 | 감사 snapshot          | mutation별 before/after 기록과 password·hash·token 제외        | 통과      |
| USER-SEC-001  | 보안 | 관리자 권한·CSRF       | 비로그인·CSRF 누락·일반 사용자 접근 거부                       | 통과      |
| USER-INT-001  | 통합 | PostgreSQL transaction | 사용자 mutation·session 폐기·audit가 함께 commit 또는 rollback | 부분 통과 |
| USER-E2E-001  | E2E  | 사용자 관리 화면       | HTTPS에서 생성·편집·비활성·비밀번호 변경·삭제                  | 통과      |

## 6. 일반 사용자 인증 단계 시험 항목

| ID                 | 종류 | 대상                | 인수 조건                                                     | 상태      |
| ------------------ | ---- | ------------------- | ------------------------------------------------------------- | --------- |
| USER-AUTH-UNIT-001 | 단위 | 사용자 login        | TOTP 없이 Argon2id 비밀번호로 user session 생성               | 통과      |
| USER-AUTH-UNIT-002 | 단위 | 계정 상태           | 미존재·오류 비밀번호·비활성 계정을 같은 인증 오류로 거부      | 통과      |
| USER-AUTH-UNIT-003 | 단위 | session credential  | UUID·credential version 검증과 변경 session 폐기              | 통과      |
| USER-AUTH-SEC-001  | 보안 | 관리자 endpoint     | user session의 관리자 API 접근을 `AUTH_ADMIN_REQUIRED`로 거부 | 통과      |
| USER-AUTH-INT-001  | 통합 | PostgreSQL session  | user_id 연결·최대 3개·idle/absolute 만료·logout 폐기          | 부분 통과 |
| USER-AUTH-E2E-001  | E2E  | HTTPS 사용자 로그인 | 실제 login·새로고침 유지·관리자 화면 차단·logout              | 통과      |

## 7. Provider 등록 기반 시험 항목

| ID                  | 종류 | 대상                    | 인수 조건                                         | 상태 |
| ------------------- | ---- | ----------------------- | ------------------------------------------------- | ---- |
| PROVIDER-UNIT-001   | 단위 | 전체 카탈로그           | ID 중복·잘못된 URL 없음, 참고 서비스 이름 보존    | 통과 |
| PROVIDER-UNIT-002   | 단위 | 자격증명 암호화         | AES-256-GCM round-trip·변조·잘못된 key 거부       | 통과 |
| PROVIDER-UNIT-003   | 단위 | 모델 조회 fixture       | 네 Provider header·URL·OpenAI·Google 응답 정규화  | 통과 |
| PROVIDER-UNIT-004   | 단위 | 등록 service·controller | 평문 비저장·입력·준비 중 template 거부            | 통과 |
| PROVIDER-STATIC-001 | 정적 | 3차 migration           | ciphertext·nonce·tag·모델·사용자 권한 제약        | 통과 |
| PROVIDER-INT-001    | 통합 | PostgreSQL transaction  | 연결·모델·감사 기록 commit과 재동기화 보존        | 통과 |
| PROVIDER-E2E-001    | E2E  | LLM Gateway 실제 키     | 등록·모델 조회·암호화 재사용·모델 활성화·비활성화 | 통과 |
| PROVIDER-E2E-002    | E2E  | OpenAI 실제 키          | 등록·모델 조회·동기화·모델 활성 상태 변경         | 통과 |
| PROVIDER-UI-001     | 정적 | 모델 활성 상태 버튼     | `사용 중`은 초록 포인트, `사용 안 함`은 중립색    | 통과 |

## 8. 게스트·모델 권한 시험 항목

| ID                  | 종류 | 대상              | 인수 조건                                                                                                                   | 상태 |
| ------------------- | ---- | ----------------- | --------------------------------------------------------------------------------------------------------------------------- | ---- |
| ACCESS-UNIT-001     | 단위 | 사용자 모델 권한  | 코드 hash·timezone·quota 오류 변환과 migration 계약                                                                         | 통과 |
| ACCESS-CONCUR-001   | 통합 | 일일 호출 counter | 동시 요청에서 사용자·모델·게스트 한도를 원자적으로 초과하지 않음                                                            | 계획 |
| GUEST-AUTH-001      | 단위 | 공유 코드·session | hash 검증·생성 속도 제한·idle·absolute 만료 계산                                                                            | 통과 |
| GUEST-POLICY-001    | 통합 | 게스트 설정 저장  | 설정 저장 시 기존 게스트 session을 항상 모두 종료                                                                           | 계획 |
| UI-STATIC-001       | 정적 | 공통 UI theme     | 라이트·다크 token·역할별 7색 단색 포인트·focus·checkbox 정렬                                                                | 통과 |
| UI-THEME-001        | E2E  | 테마 전환         | 시스템 추종·수동 전환·새로고침 후 선택 복원                                                                                 | 계획 |
| UI-COMPOSER-001     | 정적 | 채팅 작성 영역    | 파일·전송 버튼 동일 크기·Enter 전송·Shift+Enter 줄바꿈·IME 보호                                                             | 통과 |
| UI-LANDING-001      | 정적 | 비로그인 메인     | 인프라·게스트 제목이 데스크톱·모바일에서 정확히 두 줄, 소개 고정 줄바꿈, 계층별 책임·역할 분리·설계 원칙과 운영 상세 비노출 | 통과 |
| GUEST-ISOLATION-001 | 보안 | 게스트 소유권     | 같은 코드를 쓴 두 guest가 상대 대화·첨부를 조회하지 못함                                                                    | 계획 |
| GUEST-CLEANUP-001   | 통합 | 임시 데이터 삭제  | logout·만료·관리자 종료 후 기한 내 연쇄 삭제                                                                                | 계획 |
| GUEST-E2E-001       | E2E  | HTTPS 게스트 체험 | 코드 참가·독립 대화·호출 제한·logout                                                                                        | 계획 |

## 8.1 관리자 Usage·메뉴 시험 항목

| ID               | 종류 | 대상                   | 인수 조건                                                              | 상태      |
| ---------------- | ---- | ---------------------- | ---------------------------------------------------------------------- | --------- |
| USAGE-STATIC-001 | 정적 | 9차 migration          | 본문 없는 원장·snapshot·상태·token·삭제 후 보존 FK와 기간 index        | 통과      |
| USAGE-UNIT-001   | 단위 | 기간 검증              | 7개 상대 기간만 허용하고 시작 시각을 요청 시각에서 정확히 계산         | 통과      |
| USAGE-API-001    | 단위 | 관리자 조회 API        | 기본 1일·no-store·잘못된 기간 400·사용자/게스트 접근 거부              | 부분 통과 |
| USAGE-INT-001    | 통합 | 요청 원장·PostgreSQL   | 생성·재생성의 완료·실패·취소와 token·처리시간이 원자적으로 기록        | 계획      |
| USAGE-UI-001     | 정적 | 관리자 Usage·메뉴 분리 | 첫 화면 Usage, 5개 메뉴, 7개 기간, 요약·사용자별·모델별·최근 요청 표시 | 통과      |
| USAGE-E2E-001    | E2E  | Ubuntu 관리자 대시보드 | 실제 호출 후 기간·사용자·모델 집계와 사용자 삭제 후 기록 보존          | 계획      |

## 9. 채팅 기반 시험 항목

| ID                  | 종류 | 대상                | 인수 조건                                                       | 상태 |
| ------------------- | ---- | ------------------- | --------------------------------------------------------------- | ---- |
| CHAT-STATIC-001     | 정적 | 5차 migration       | 소유권·cascade·root branch·상태·순서·모델 snapshot 제약         | 통과 |
| CHAT-UNIT-001       | 단위 | service·controller  | 기본값·입력 범위·관리자 거부·소유권 not-found mapping           | 통과 |
| CHAT-DEFAULTS-001   | 단위 | 10차 migration·API  | 대화별 모델·파라미터 저장, 기존 대화 backfill과 JSON 제약       | 통과 |
| CHAT-INT-001        | 통합 | PostgreSQL CRUD     | 사용자·게스트 격리와 생성 transaction·수정·삭제                 | 계획 |
| CHAT-SECURITY-001   | 보안 | session·CSRF·소유권 | 다른 주체 ID 비노출, 모든 mutation CSRF 적용                    | 계획 |
| PROVIDER-ORDER-001  | 단위 | Provider catalog    | 핵심 4개 고정 상단, LLM Gateway 포함 나머지 표시 이름 알파벳순  | 통과 |
| CHAT-STREAM-001     | 단위 | Provider adapter    | OpenAI·Anthropic·Gemini URL·header·body와 SSE chunk 정규화      | 통과 |
| CHAT-CONTEXT-001    | 단위 | 컨텍스트 한도       | 초과 시 quota 예약 전 실패 상태와 표준 오류 저장                | 통과 |
| CHAT-CANCEL-001     | 통합 | 중지·연결 종료      | upstream abort와 assistant `cancelled`·부분 본문 보존           | 계획 |
| CHAT-E2E-001        | E2E  | HTTPS 텍스트 채팅   | 실제 허용 모델로 생성·stream·저장·새로고침·모델 변경            | 계획 |
| CHAT-MODEL-001      | 단위 | 모델 선택 복원      | 저장 모델 우선·마지막 허용 모델·첫 허용 모델 순서로 fallback    | 통과 |
| CHAT-PARAMS-001     | 단위 | 설정 form 복원      | 저장된 숫자·문자열·목록 파라미터를 대화 전환 시 독립 복원       | 통과 |
| CHAT-BRANCH-001     | 단위 | 분기 경로 합성      | 부모 prefix 공유·반복 재생성·잘못된 fork 거부                   | 통과 |
| CHAT-REGEN-001      | 단위 | 재생성 service·API  | 전용 저장 경로·입력 검증·분기 전환 소유권 전달                  | 통과 |
| CHAT-REGEN-E2E-001  | E2E  | HTTPS 답변 재생성   | 원본 보존·성공 시 활성화·실패 시 유지·분기 왕복·후속 문맥       | 계획 |
| CHAT-REGEN-LAST-001 | 단위 | 재생성 대상 제한    | 마지막 assistant만 허용하고 과거·생성 중 답변 거부              | 통과 |
| CHAT-NAV-001        | 단위 | 인라인 답변 탐색    | 동일 질문의 branch 자체 답변만 후보로 구성                      | 통과 |
| CHAT-SCROLL-001     | 단위 | 최신 답변 자동 추적 | 하단 임계값 안에서는 추적하고 과거 내용 열람 시 추적 중단       | 통과 |
| CHAT-REFRESH-001    | 정적 | 응답 완료 상태 갱신 | 전체 loading 전환 없이 상세·목록 데이터만 갱신                  | 통과 |
| CHAT-TOAST-001      | 정적 | 상태 메시지         | 레이아웃 비점유·성공/오류 접근성·5초 fade 후 자동 제거          | 통과 |
| CHAT-LAYOUT-001     | 정적 | 채팅 패널 재구성    | 새 대화 포함 목록 전체 접기·설정 모달·스크롤·역할별 테두리 적용 | 통과 |
| CHAT-LAYOUT-002     | 정적 | 낮은 화면·긴 목록   | 사이드바·메시지만 독립 스크롤하고 입력창·전송 버튼은 항상 유지  | 통과 |
| CHAT-LIST-001       | 정적 | 대화 목록 행        | 68px 고정 높이·초과 시 스크롤·행별 삭제·현재 대화 전환 처리     | 통과 |
| CHAT-SETTINGS-001   | 정적 | 대화 설정 모달      | 기본 닫힘·큰 모달·Esc·바깥 클릭·미저장 확인·모바일 전체 화면    | 통과 |
| CHAT-HEADER-001     | 정적 | 채팅 상단 헤더      | 브랜드·공간·ID·로그아웃 한 줄 배치와 좁은 화면 말줄임           | 통과 |
| FILE-STATIC-001     | 정적 | 11차 migration      | 대화 cascade·message 복합 FK·UUID key·추출문·상태·만료 index    | 통과 |
| FILE-TEXT-001       | 단위 | 텍스트 추출         | 경로형 이름·확장자·MIME·UTF-8/16·NUL·글자 상한·context 합성     | 통과 |
| FILE-STORAGE-001    | 단위 | 원본 저장           | UUID 경로·0600 임시 파일·byte 상한·실패 시 partial 정리         | 통과 |
| FILE-API-001        | 단위 | 업로드·메시지 API   | octet stream header·CSRF 전제·attachment ID 전달·파일-only 입력 | 통과 |
| FILE-E2E-001        | E2E  | HTTPS 텍스트 첨부   | 원본·추출 저장, AI 활용, 후속 포함 전환, 삭제·격리              | 계획 |
| FILE-PDF-001        | 단위 | PDF 텍스트 추출     | signature·실제 텍스트·페이지 수·페이지 제한·OCR 필요·손상 구분  | 통과 |
| FILE-PDF-002        | 정적 | 12차 migration      | PDF page_count 범위·ready 추출문·인코딩 제약                    | 통과 |
| FILE-OCR-001        | 단위 | 스캔 PDF OCR 전환   | 텍스트 레이어 없음·페이지 구분·무결과 오류                      | 통과 |
| FILE-OCR-002        | 단위 | 로컬 OCR engine     | 페이지별 렌더링·kor+eng 인식·임시 파일 정리                     | 통과 |
| FILE-OCR-003        | 정적 | 16차 migration      | OCR 페이지 수 범위·PDF 전체 페이지 수 이하 제약                 | 통과 |
| FILE-POOL-001       | 단위 | bounded task pool   | active 제한·queue 포화 거부·abort 제거·종료 시 waiter 거부      | 통과 |
| FILE-POOL-002       | 단위 | 업로드 controller   | HTTP close를 upload AbortSignal로 전달                          | 통과 |

3단계 런타임 안정성 검증에서는 파일 처리 관련 API 시험 5개 파일의 16개
테스트, config 시험 10개가 통과했으며 config 시험 1개는 조건부 항목으로
건너뛰었다. API·config·관리자 CLI typecheck와 전체 lint도 통과했다.

4단계 검증에서는 전체 API 시험 38개 파일의 139개 테스트와 config 시험
10개가 통과했으며 config 시험 1개는 조건부 항목으로 건너뛰었다.
API·config·관리자 CLI typecheck도 통과했다.

### 7.1 런타임 안정성 수동 시험 묶음

`scripts/generate-runtime-test-fixtures.py`를 실행하면
`output/pdf/runtime-stability`에 아래 수동 시험 파일을 생성한다. 생성물은
대용량 fixture의 실수 커밋을 막기 위해 Git에서 제외한다.

| ID                 | 시험 파일·절차                                                                                  | 기대 결과                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| RUNTIME-MANUAL-001 | `01-text-utf8.txt`, `02-structured.md`, `03-data.json`을 각각 첨부하고 고유 표식·계산 결과 질문 | 고유 표식과 JSON 합계 46을 정확히 응답                                           |
| RUNTIME-MANUAL-002 | `04-text-layer.pdf`를 첨부하고 2페이지 표식과 계산 결과 질문                                    | `MN-PDF-PAGE2-774`, 500 응답, OCR 표시 없음                                      |
| RUNTIME-MANUAL-003 | `05-scanned-ocr.pdf`를 첨부하고 6페이지 표식·숫자 질문                                          | OCR 처리 표시, `MN-OCR-PAGE-06-64`, 822 응답                                     |
| RUNTIME-MANUAL-004 | 스캔 PDF 처리 중 새로고침·탭 종료 후 다른 파일 업로드                                           | 취소 요청이 queue를 점유하지 않고 다음 파일 정상 처리                            |
| RUNTIME-MANUAL-005 | 별도 탭에서 스캔 PDF 6개를 거의 동시에 업로드                                                   | 기본 worker 1·queue 4가 유지되며 포화 시 `FILE_PROCESSING_BUSY`, API health 유지 |
| RUNTIME-MANUAL-006 | `06-page-limit-101.pdf` 업로드                                                                  | `FILE_PDF_PAGE_LIMIT`으로 거부                                                   |
| RUNTIME-MANUAL-007 | `07-invalid-signature.pdf` 업로드                                                               | `FILE_PDF_INVALID`로 거부                                                        |
| RUNTIME-MANUAL-008 | `08-empty.txt`와 `09-over-10mb.txt`를 각각 업로드                                               | 각각 `FILE_INPUT_INVALID`, `FILE_TOO_LARGE`로 거부                               |
| RUNTIME-MANUAL-009 | `10-unsupported.docx` 업로드                                                                    | `FILE_TYPE_UNSUPPORTED`로 거부                                                   |
| RUNTIME-MANUAL-010 | 이미지 입력 허용 모델에 `11-image-vision.png` 첨부                                              | 표식 `MN-VISION-742`와 도형·색상 순서를 인식                                     |
| RUNTIME-MANUAL-011 | 이미지 입력 미허용 모델에 같은 PNG 첨부 후 전송                                                 | Provider 호출 전 `CHAT_IMAGE_MODEL_UNSUPPORTED`로 거부                           |
| RUNTIME-MANUAL-012 | `12-attachment-count`의 10개를 전송한 뒤 11개 전송 시도                                         | 10개는 허용되고 11개는 UI 또는 API에서 거부                                      |
| RUNTIME-MANUAL-013 | `13-image-request-limit`의 PNG 3개를 이미지 허용 모델에서 한 메시지로 전송                      | 개별 업로드는 성공하고 Provider 호출 전 `CHAT_IMAGE_PAYLOAD_TOO_LARGE`로 거부    |

동시 처리와 취소 시험 전후에는 `docker stats --no-stream`,
`docker compose ps`와 API log를 확인한다. API가 재시작·unhealthy 상태가 되거나
작업 종료 뒤 메모리가 지속적으로 증가하면 실패로 기록한다.
| FILE-OCR-E2E-001 | E2E | Ubuntu 스캔 PDF | 실제 한국어·영어 OCR·AI 컨텍스트·임시 파일 정리·N100 처리 시간 | 계획 |
| FILE-PDF-E2E-001 | E2E | HTTPS PDF 첨부 | 텍스트 PDF AI 활용·페이지 표시·암호·스캔·100페이지 거부 | 계획 |
| FILE-IMAGE-001 | 단위 | 이미지 본문 검증 | JPEG·PNG·WebP 확장자/MIME·signature·해상도·픽셀 상한 | 통과 |
| FILE-IMAGE-002 | 단위 | 멀티모달 변환 | OpenAI image_url·Anthropic image block·Gemini inline_data | 통과 |
| FILE-IMAGE-003 | 단위 | 모델 capability | 기본 비활성·관리자 변경·동기화 보존·미지원 모델 quota 전 차단 | 통과 |
| FILE-IMAGE-004 | 단위 | 요청 이미지 합계 | DB metadata 사전 상한·실제 byte 재검사·quota 전 거부 | 통과 |
| CHAT-REQUEST-001 | 단위 | Provider 요청 lifecycle | 요청 단일 직렬화·trace/fetch 재사용·trace image 제거 사본 | 통과 |
| FILE-IMAGE-E2E-001 | E2E | HTTPS 이미지 첨부 | 실제 모델 JPEG·PNG·WebP 인식·후속 포함·미지원 모델 차단 | 계획 |
| FILE-LIFE-001 | 단위 | 만료·삭제 queue | 만료 metadata 전환·원본 삭제 성공·실패 재시도 | 통과 |
| FILE-LIFE-002 | 정적 | 14차 migration | DB 보관 설정·expired 상태·cascade cleanup trigger | 통과 |
| FILE-LIFE-003 | 단위 | 관리자 보관 API | 1~3,650일 입력·감사 context·잘못된 범위 거부 | 통과 |
| FILE-LIFE-E2E-001 | E2E | Ubuntu 파일 수명 | 기간 변경·수동 정리·metadata 유지·대화/사용자/guest 즉시 삭제 | 계획 |
| UI-ICON-001 | 정적 | 브랜드 아이콘 | 보라 MN SVG·favicon·Apple·PWA 자산과 metadata 연결 | 통과 |
| UI-MARK-001 | 정적 | 페이지 브랜드 마크 | 보라 테두리·반투명 표면·MN mask의 다크·라이트 공용 적용 | 통과 |
| SUMMARY-STATIC-001 | 정적 | 6차 migration | 설정 singleton·버전·범위·message 경계·cascade·중복 방지 index | 통과 |
| SUMMARY-PARAM-001 | 단위 | 7차 migration·API | sampling 범위·nullable 기본값·최대 출력 범위 검증 | 통과 |
| PROVIDER-PARAM-001 | 단위 | parameter policy | 전체 catalog profile·OpenAI reasoning·Anthropic thinking 규칙 | 통과 |
| PROVIDER-PARAM-002 | 단위 | request mapping | Gemini penalty·seed·stop·thinking과 Anthropic/OpenAI 필드 변환 | 통과 |
| SUMMARY-PARAM-002 | 정적 | 8차 migration·Web | 고급 JSON·설명·기본 동작·직접 설정 checkbox·충돌 사유 표시 | 통과 |

## 9.1 관리자 통합 로그·session 전송 기록 시험

| ID                | 종류 | 범위                    | 검증 내용                                                                 | 상태      |
| ----------------- | ---- | ----------------------- | ------------------------------------------------------------------------- | --------- |
| LOG-STATIC-001    | 정적 | 15차 migration          | 운영 로그 제약·index, 보관 singleton, 대화 0~3, 게스트 허용 설정          | 통과      |
| LOG-UNIT-001      | 단위 | 관리자 로그 controller  | 필터 범위 검증, page 매핑과 조회 감사 호출                                | 통과      |
| LOG-UI-001        | 정적 | 관리자 Web              | 다섯 범주, 기간·수준·상태·검색, 상세·CSV·retention·즉시 정리              | 통과      |
| TRACE-UNIT-001    | 단위 | API process memory      | 대화별 개수 제한, session 삭제, auth header·query secret·이미지 마스킹    | 통과      |
| TRACE-SEC-001     | 보안 | session·대화 소유권     | 다른 session·사용자·게스트 기록 조회 차단과 logout·만료·삭제 시 제거      | 부분 통과 |
| TRACE-E2E-001     | E2E  | 사용자·게스트 HTTPS Web | 실제 Provider 요청·응답 표시, 0~3 설정·수동 삭제·재로그인 후 빈 목록 확인 | 계획      |
| SUMMARY-UNIT-001  | 단위 | 요약 context 구성       | Unicode 추정·호환 요약 재사용·최근 메시지 보존                            | 통과      |
| SUMMARY-FAIL-001  | 단위 | 요약 실패 처리          | 본 호출 quota 예약 전 표준 오류·failed 상태 저장                          | 통과      |
| SUMMARY-ADMIN-001 | 통합 | 관리자 요약 설정        | 관리자·CSRF·활성 모델 검증·prompt version·감사 기록                       | 계획      |
| SUMMARY-E2E-001   | E2E  | HTTPS 자동 요약         | 실제 모델 요약·원본 보존·재사용·후속 답변 품질                            | 계획      |

## 10. 실행 환경

- 개발 검증: Windows, Codex bundled Node.js 24.14.0, pnpm 11.9.0
- 목표 배포: Ubuntu 24.04.4 LTS, Docker Compose
- Ubuntu 통합 검증: Ubuntu 24.04.4 LTS, Intel N100, RAM 16GB, Docker Compose, 외부 Nginx HTTPS
- 개발 host에는 Docker CLI가 없어 DB 중단과 migration 재실행 검증은 Ubuntu server에서 수행한다.

## 11. 실행 명령

```text
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## 12. 실제 결과

2026-07-23 개발 환경에서 다음 결과를 확인했다.

- `pnpm format:check`: 통과
- `pnpm lint`: 통과, warning 0개
- `pnpm typecheck`: 5개 workspace package 통과
- `pnpm test`: 161개 통과, Windows에서 symbolic-link 시험 1개 제외
- `pnpm build`: config·database·CLI·API TypeScript build와 Next.js production build 통과
- `pnpm audit --prod`: 알려진 production dependency 취약점 0건
- `apichat-admin show`: 예제 설정을 읽고 password hash·TOTP secret 마스킹 확인
- Compose YAML에서 host port를 가진 service가 gateway 하나뿐임을 단위시험으로 확인
- Ubuntu에서 gateway·Web·API·PostgreSQL·Valkey healthy, `127.0.0.1:32432` 단일 publish, 외부 HTTPS Web과 health API 통신 확인
- 관리자 인증에서 RFC 6238 TOTP, Argon2id login, token hash, credential 변경 폐기, CSRF, cookie 속성과 login rate limit 단위시험 통과
- Ubuntu 공개 HTTPS 화면에서 실제 관리자 ID·비밀번호·TOTP login 성공 확인
- 사용자 관리 guard·입력·Argon2id·오류 mapping·session 폐기·감사 snapshot과 삭제 익명화 단위시험 통과
- 일반 사용자 Argon2id login, 비활성 계정 거부, UUID 기반 session과 관리자 권한 차단 단위시험 통과
- Ubuntu HTTPS 사용자 관리에서 생성·수정·비활성·활성·비밀번호 변경·삭제와 `0002_user_management_audit.sql` 이벤트 및 삭제 identity 제거 확인
- Ubuntu HTTPS에서 일반 사용자 login·새로고침·logout을 확인하고, 동일 계정 네 번째 login 시 가장 오래된 session이 `session_limit`으로 폐기되며 활성 session 3개만 유지되는 것을 PostgreSQL에서 확인
- Provider 전체 카탈로그, AES-256-GCM, 네 API 키 인증 header·모델 fixture, 입력·평문 비노출과 3차 migration 정적 시험 통과
- LLM Gateway 인증 endpoint 실패 시 공개 모델 목록 조회와 저장을 중단하는 시험 통과
- 게스트 코드 Argon2id 검증, 독립 주체·session 생성, 비활성 거부와 고정 시간창 생성 제한 단위시험 통과
- 관리자 10자·일반 사용자 8자·게스트 코드 6자 최소 길이 정책과 API 경계값 시험 통과
- 게스트 코드 hash 전달, IANA timezone 검증과 일일 quota 오류 변환 단위시험 통과
- 4차 migration의 게스트 소유권·일일 counter 제약 정적 시험 통과
- Provider 핵심 4개 우선·나머지 알파벳순 정렬과 5차 migration의 대화 소유권·branch·message 상태 제약 정적 시험 통과
- 대화 CRUD 기본값·입력 범위, 관리자 workspace 차단과 소유권 not-found 변환 단위시험 통과
- OpenAI 호환·Anthropic·Gemini 요청 builder, 분할 SSE parser와 컨텍스트 초과 시 quota 예약 방지 단위시험 통과
- 대화에 저장된 모델 우선 복원, 활성 분기의 마지막 허용 모델과 첫 허용 모델 fallback을 Web 단위시험으로 확인
- 10차 migration의 대화별 모델·파라미터와 기존 대화 backfill 계약, 저장된 생성 파라미터의 설정 form 복원을 단위시험으로 확인
- 11차 migration attachment FK·제약·index, 텍스트 이름·MIME·인코딩·상한·context 합성, UUID 원본 저장과 partial 정리, raw upload·메시지 attachment 전달을 단위시험으로 확인
- 부모 경로 공유형 분기 합성, 반복 재생성, 잘못된 fork 거부와 재생성 전용 실행·API 입력·분기 활성화 service 단위시험 통과
- 마지막 assistant 답변만 재생성 대상으로 허용하고 동일 질문의 실제 branch 답변만 인라인 탐색 후보로 구성하는 단위시험 통과
- 메시지 목록 하단 96px 자동 추적 경계와 사용자가 위로 스크롤한 경우의 추적 중단 단위시험 통과
- 6차 migration의 요약 설정·메시지 경계·cascade·중복 방지 제약, Unicode 기반 한도 추정, 호환 요약 재사용과 요약 실패 시 quota 예약 방지를 단위시험으로 확인
- Ubuntu HTTPS에서 Gemini·OpenAI 호환 모델 응답, 모델별 snapshot·token usage 저장, 새로고침 후 대화 복원과 assistant 취소 상태 저장을 확인했으며 대화별 모델 선택 복원은 수정 후 재배포 검증 대기
- Ubuntu에서 `0003_provider_registry.sql` 적용과 LLM Gateway·OpenAI 실제 키 등록·모델 조회·동기화·활성 변경·감사 기록을 확인
- Provider Manager 전체 catalog의 parameter profile 존재, GPT-5·o 계열 sampling 유지·reasoning 충돌 제거, Anthropic thinking의 sampling 제거, Gemini 고급 필드 변환을 단위시험으로 확인

2026-07-22 Ubuntu 최초 migration 실행은 internal backend network에서 Corepack이 `pnpm`을 내려받으려다 DNS `EAI_AGAIN`으로 실패했다. PostgreSQL은 healthy였고 migration 적용 전 실패하여 schema 손상은 없었다. Runtime command를 build된 JavaScript의 직접 `node` 실행으로 변경한 뒤 재배포하여 `0001_auth_foundation.sql` 적용, migrate exit code 0, API·Web·PostgreSQL·Valkey healthy와 readiness `database: ok`를 확인했다. Migration 재실행과 `schema_migrations` 직접 조회, DB 중단 시 readiness 503 확인은 남아 있다.

## 13. 오류·경계 조건

- 외부 provider가 필요한 시험은 fixture 기반 contract test와 실제 credential smoke test를 구분한다.
- Docker를 실행하지 않은 정적 Compose 검토는 통합 시험 통과로 기록하지 않는다.
- Windows에서 통과한 파일 권한 시험은 Linux `0600` 검증을 대체하지 않는다.

## 14. 미결정·보류 항목

- 실제 Ubuntu HTTPS 관리자 login 검증 후 Playwright E2E 자동화 범위를 확정한다.
- Anthropic·Google 실제 credential smoke test 결과를 `PROVIDER_CONTRACT_TESTS.md`에 기록한다.

## 15. 2026-07-23 Provider registry 확장 시험

- 카탈로그 40개 항목의 ID 중복, HTTPS URL, 인증 방식과 모델 공급 경로를 정적으로 검증한다.
- bearer-optional 빈 키의 Authorization 생략과 static model 정규화를 검증한다.
- Cloudflare Account ID가 고정 origin 안에서만 URL로 치환되는지 검증한다.
- Provider 등록 controller가 template configuration을 service에 전달하되 비밀값을 응답하지 않는지 검증한다.
- 일반 채팅 기본 parameter가 Temperature `1.0`으로 변환되는지 Web 단위 시험으로 검증한다.
- GPT-5·o 계열 추론 모델에서는 기본 Temperature가 upstream 요청에서 제거되는지 검증한다.
- 실제 Provider별 credential smoke test는 Ubuntu 배포에서 관리자가 해당 키를 보유한 항목만 별도로 수행한다.

## 16. 런타임 안정성 개선 시험

| ID                | 종류 | 범위                 | 검증 내용                                            | 상태 |
| ----------------- | ---- | -------------------- | ---------------------------------------------------- | ---- |
| RUNTIME-SSE-001   | 단위 | Provider SSE parser  | 미완성 이벤트가 1MiB를 넘으면 즉시 거부              | 통과 |
| RUNTIME-SSE-002   | 단위 | 채팅 controller      | 실행 계층이 예외를 던져도 SSE response `end` 호출    | 통과 |
| RUNTIME-SSE-003   | 단위 | Provider timeout     | 120초 동안 chunk가 없으면 upstream abort             | 통과 |
| RUNTIME-SSE-004   | 회귀 | 정상 Provider stream | 분할 chunk·사용량·완료 event 동작 유지               | 통과 |
| RUNTIME-WEB-001   | 빌드 | Browser SSE parser   | 1MiB client buffer 상한의 typecheck                  | 통과 |
| RUNTIME-SSE-005   | 단위 | SSE response writer  | `write=false`이면 `drain` 전까지 event producer 대기 | 통과 |
| RUNTIME-SSE-006   | 단위 | 대화별 timeout       | 1초 override 적용·전용 timeout 오류 반환             | 통과 |
| RUNTIME-TRACE-001 | 단위 | 요청 추적 저장소     | 기록 ID index로 stream 갱신·완료 항목 조회           | 통과 |
| RUNTIME-TRACE-002 | 단위 | 요청 추적 저장소     | process 64MiB 예산 초과 시 가장 오래된 기록 제거     | 통과 |
| RUNTIME-TRACE-003 | 단위 | 요청 추적 저장소     | trim·session 종료 시 index와 byte 합계 동시 정리     | 통과 |
| RUNTIME-CHAT-001  | 단위 | 대화 상세 API        | 기본 50개·최대 100개 pagination 입력 검증            | 통과 |
| RUNTIME-CHAT-002  | 단위 | Web message page     | 이전 page 병합 시 중복 제거·시간순 유지              | 통과 |
| RUNTIME-CHAT-003  | 회귀 | 분기 전환·재생성     | 활성 경로와 최신 답변 후보 탐색 유지                 | 통과 |
| RUNTIME-CHAT-004  | 통합 | PostgreSQL 활성 경로 | 다단계 재생성 경로·50개 경계·cursor 연속 조회        | 대기 |
| RUNTIME-WEB-002   | 단위 | 대화 비동기 상태     | 이전 fetch 취소·최신 요청만 화면 상태 반영           | 통과 |
| RUNTIME-MODEL-001 | 단위 | Provider 모델 조회   | stream 5MiB 초과 즉시 cancel                         | 통과 |
| RUNTIME-MODEL-002 | 단위 | Provider 모델 조회   | 최대 10,000개 원소 제한과 정상 분할 chunk 유지       | 통과 |

실행 결과:

- API 관련 3개 시험 파일, 15개 시험 통과
- API TypeScript typecheck 통과
- Web TypeScript typecheck 통과
- 변경 파일 Prettier 검사 통과

2단계 추가 실행 결과:

- API 관련 4개 시험 파일, 20개 시험 통과
- `drain` 전 producer 정지와 연결 종료 시 waiter 해제를 모두 확인
- API TypeScript typecheck와 전체 lint 통과

대화별 응답 타임아웃 확장 결과:

- `0017` 기본 120초와 `0018`의 1~1,800초 DB 제약 확인
- 대화 생성·수정 API 범위 검증과 1초 runtime override 확인
- timeout을 일반 network 오류와 구분한 `CHAT_PROVIDER_TIMEOUT` 반환 확인

5단계 요청 추적 저장소 개선 결과:

- API 전체 38개 시험 파일, 143개 시험 통과
- 전역 byte budget 초과 시 오래된 기록 제거와 session trim·종료 후 index 및
  byte 합계 정리 확인
- API TypeScript typecheck, 전체 lint와 변경 파일 Prettier 검사 통과

6단계 활성 분기·message pagination 결과:

- API 전체 38개 시험 파일, 145개 시험 통과
- Web 전체 5개 시험 파일, 14개 시험 통과
- API·Web TypeScript typecheck, 전체 lint와 production build 통과
- 실제 PostgreSQL 다단계 분기와 50개 초과 대화 검증은 Ubuntu 배포 후 수행

7단계 stale response·모델 조회 제한 결과:

- API 전체 38개 시험 파일, 148개 시험 통과
- Web 전체 6개 시험 파일, 16개 시험 통과
- 1MiB 분할 chunk 정상 결합, 여섯 번째 chunk에서 5MiB 초과 cancel,
  10,001개 모델 거부 확인
- 이전 Web 요청 abort와 요청 세대 불일치 상태 갱신 차단 확인
- 전체 lint, API·Web typecheck와 production build 통과

### 16.1 Ubuntu 5·6·7단계 통합 확인

배포 갱신 후 프로젝트 root에서 다음을 실행한다. 대화 ID를 생략하면 저장된
메시지가 가장 많은 대화를 자동 선택한다.

```bash
cd /home/totquf4171/modelnaru
chmod +x scripts/test-runtime-stages-5-7.sh
./scripts/test-runtime-stages-5-7.sh
```

특정 대화를 검사하려면 UUID를 전달한다.

```bash
./scripts/test-runtime-stages-5-7.sh \
  00000000-0000-4000-8000-000000000000
```

자동 시험의 인수 조건:

- API 대상 시험과 Web 대상 시험이 모두 종료 코드 0으로 끝난다.
- 활성 경로 진단에서 `active_path_messages`가 전체 분기 메시지보다 클 수
  없고, `initial_page_size`는 최대 50이다.
- 활성 경로가 51개 이상이면 `has_older_page`가 `t`다.
- 마지막 health 응답의 `status`가 `ready`다.

수동 시나리오:

1. **5단계 요청 추적**
   - 대화 설정의 전송 기록 보관을 3으로 저장한다.
   - 같은 대화에서 네 번 답변을 완료하고 전송 기록 창을 연다.
   - 최신 기록 세 개만 보이는지 확인한다.
   - 로그아웃 후 다시 로그인해 이전 session의 전송 기록이 사라졌는지
     확인한다.
2. **6단계 pagination·분기**
   - 활성 경로가 51개 이상인 대화를 연다.
   - 처음에는 최근 50개만 표시되고 상단에 `이전 메시지 불러오기`가
     보이는지 확인한다.
   - 버튼을 누르면 중복 없이 과거 메시지가 추가되고 읽던 위치가 갑자기
     이동하지 않는지 확인한다.
   - 마지막 답변을 두 번 재생성한 뒤 좌우 화살표로 각 답변을 왕복하고,
     선택한 답변 뒤에 새 메시지를 보내 해당 분기가 이어지는지 확인한다.
3. **7단계 stale response**
   - Chrome 개발자 도구 Network에서 `Slow 3G`를 선택한다.
   - 메시지가 많은 대화 A를 누른 직후 대화 B를 선택한다.
   - 요청 완료 후에도 제목·메시지·첨부·모델이 모두 B의 값인지 확인한다.
   - `이전 메시지 불러오기` 직후 다른 대화로 전환해 이전 대화 page가 새
     대화에 합쳐지지 않는지 확인한다.
4. **7단계 Provider 모델 조회**
   - 관리자 Provider 화면에서 기존 정상 Provider의 모델 동기화를 실행한다.
   - 모델 목록과 기존 활성 상태가 정상 표시되는지 확인한다.
   - 5MiB stream 중단과 10,000개 상한 자체는 자동 시험의 mock Provider
     검증 결과로 확인하며 실제 Provider에 과대 응답을 보내지 않는다.
# 웹 검색·현재 시각 시험 (2026-08-10)

- 자동: Migration 0019의 두 boolean 컬럼과 기본값을 확인한다.
- 자동: Anthropic `web_search_20250305`, Gemini `google_search` 요청 변환을 확인한다.
- 자동: Provider 요청 시스템 문맥에 UTC ISO 8601 현재 시각이 포함되는지 확인한다.
- 수동: 관리자가 검색 능력을 켠 모델만 대화 설정에서 검색을 선택할 수 있는지 확인한다.
- 수동: 검색이 필요한 최신 질문과 검색이 불필요한 질문을 각각 보내 Provider 동작과 요청 추적 기록을 확인한다.
- 수동: 대화의 저장된 시스템 프롬프트 원문에는 동적 시각이 누적되지 않는지 확인한다.

## 새 버전 디자인 검증 계획 (2026-09-30)

- 문서 확인: WEB_UI_SPEC.md의 새 기준과 현행 배포 기준의 적용 범위, ADR-025·026·027과 기존 ADR의 대체 상태, 구현 상태와 AGENTS.md 문서 색인을 대조한다. 문서 링크 대상 존재 여부와 diff 공백 오류를 확인한다.
- 실행 결과: 위 문서 간 참조·상태 구분과 로컬 참조 문서 존재 여부 확인, `git diff --check` 통과.
- 계획: 다크·라이트 데스크톱 채팅, 모바일 채팅, 관리자 Provider 화면의 시각 일관성을 검증한다.
- 계획: 긴 한국어·코드·표·모델명, 빈 화면·로딩·오류·첨부 처리 상태, 키보드 focus·대비·모바일 입력창을 검증한다.
- 계획: 설정 패널의 기본 닫힘·대화 병행 사용, 입력창 모델 선택, 관리자 사용량 진입, 모바일 목록·설정 왕복 시 대화·작성 내용 보존을 검증한다.
- 상태: 디자인 방향과 기본 화면 구성을 확정했으며 시안 검토·UI 구현·브라우저 시험은 미실행이다. 문서 변경이므로 런타임 시험을 재실행하지 않는다.
