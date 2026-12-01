# ModelNaru 새 버전 구현 인계

## 테마 리팩토링 시작 기준 (2026-12-01)

다음 테마 작업은 GitHub `main`에서 분기한다. 운영 검증을 마친 기준은 `4900466`(Web 제품 `a556615`)이며 `legacy`에는 v2 직전 버전 `9926625`를 보존한다. UI 기준은 DESIGN_SYSTEM.md와 UI_DARK_REFERENCE.md를 따른다. 운영 체크아웃 전환 및 일반 업데이트 절차는 DEPLOYMENT_RUNBOOK.md와 README.md에 있다.

## 운영 기준 갱신 (2026-12-01)

최신 Web은 `a556615`다. 아래 로컬 밀도 조정이 운영 검증까지 끝났다. 현재 치수는 DESIGN_SYSTEM의 대화 목록·생성 설정 기준을, 운영 계정/모의 API 검증 범위는 TEST_PLAN을 따른다. 첫 교체 자동 복귀와 재배포, 백업·롤백 태그·검증 자료 위치는 DEPLOYMENT_RUNBOOK의 대화 목록·생성 파라미터 배포 절에 기록했다.

## 대화 목록·생성 설정 밀도 조정 (2026-12-01, 로컬 완료)

운영 UI-DFD 이후 로컬에서 긴 제목과 우측 하단 고정·삭제, 생성 파라미터 단일 행을 구현했다. 최신 시각 기준은 DESIGN_SYSTEM의 ‘대화 목록과 생성 설정의 밀도’, 동작은 WEB_UI_SPEC, 검증 결과는 TEST_PLAN의 같은 날짜 절을 따른다. 이전 배포 기록의 62px 목록 카드와 122px 파라미터 카드는 배포 당시 치수다. 새 로컬 실측은 각각 67.5px와 54px이며 운영 반영은 별도다.

## 최신 UI-DFD 운영 배포 완료 (2026-12-01)

사용자가 서버 반영·검증을 승인하여 UI-LC/UI-MC/UI-DF를 Web 1bf0e8152f039396e015d674cce7991500a7c024로 배포했다. API c978f24 image/container와 DB/28migration·기존 데이터·설정·키·첨부는 유지한다. 첫 기준은 IMPLEMENTATION_STATUS UI-DFD(상태), IMPLEMENTATION_PLAN UI-DFD(파일/순서/중단 계약), TEST_PLAN UI-DFD(결과·한계), DEPLOYMENT_RUNBOOK UI-DFD(백업·실행·복구), UI_UX_AUDIT UI-DFD(기존 대비 후속)다.

backup-20261201T081122Z-08a5beeb의 33테이블 격리 복구·credential·첨부 6개, 전환 전 32테이블 전체 행 및 사후 중요 8테이블·보호파일 6개/첨부 6개·API/DB container 보존을 확인했다. 실제 UI 70상태 + 배포 자산/모의 API 355상태, 실제 API mock 5/유료 0·TLS·4서비스 healthy·API/Web 치명/미처리 오류 0이다. DF-X1(라이트 비활성 배지 3.91:1)과 DF-X2(소프트 파일 추가 호버 4.48:1)는 기존 CSS 대조를 통해 별도 후속으로 기록했다. 검사를 완화하지 않았고 제품 회귀와 구분한다.

임시 계정·fixture·container 및 /tmp/modelnaru-ui-deploy-df-20261201을 정리했다. 백업·modelnaru-ui-df-rollback-web:20261201·private state/검증 증거는 서버에 보존한다. 원본 데이터/비밀값은 로컬로 가져오지 않았고 UI-DR 178개 자료의 로컬/Git/서버 해시를 보존했다. 증거는 tmp/ui-df-deploy-20261201 및 tmp/ui-df-deployment-browser다. 제품 이후 문서와 verify 분류만 bundle/ff-only로 동기화하며 Web 재빌드는 하지 않는다.

다음은 사용자 피드백 또는 대비 2종의 별도 수정 요청이다. HA-01~03/HC-01 및 실기기/유료 Provider 미검증 한계를 유지한다. 이전 one-off helper는 정리된 staging과 baseline을 전제로 하므로 재실행하지 않는다. 자동 추가 배포·원본 조사 자료 덮어쓰기를 하지 않는다. 수동 브라우저 인계 대기는 없다. 아래 로컬 미반영/이전 버전 표현은 당시 기록이다.

## 최신 UI-DF 6개 순차 개선 완료 (2026-12-01, 운영 미반영)

사용자는 조사에서 확인한 5개 항목과 BA-03 대화 설정 정리를 승인하고, 각 항목의 구현·검증을 마친 후 다음 항목으로 진행하도록 요청했다. BA-01 → DV-01 → DV-02 → DV-03 → BA-02 → BA-03 순서로 모두 로컬 구현·검증을 완료했다. 기준은 WEB_UI_SPEC/DESIGN_SYSTEM UI-DF(동작·시각), IMPLEMENTATION_PLAN UI-DF(파일·순서 계약), IMPLEMENTATION_STATUS/TEST_PLAN UI-DF(완료·검증), UI_UX_AUDIT UI-DF/DF-X1(해결·후속 관찰)이다.

이번 제품·정식 시험 변경은 styles.css, chat-template-manager.tsx, custom-provider-form.tsx, custom-model-form.tsx, provider-parameter-fields.tsx, chat-workspace.tsx, chat-workspace-menu.tsx, r3-browser.mjs의 8개 파일이다. 기존 UI-LC/UI-MC 및 n10 미커밋 결과를 보존했다. 5단계에서는 다운로드 실패 시 버튼 blur로 상위 메뉴가 닫혀 오류 안내를 숨기는 문제도 수정했다. 6단계의 compact 속성은 기본 false이며 대화 설정 한 곳만 true다. 명시된 설정값·직접 설정 해제 의미·API 변환·DB는 유지한다.

집중 검증 147개 측정 기록/145개 성공 캡처, Web build·타입·형식·lint, 단위 시험 51개, 최종 R3 92상태/비교 20상태를 통과했다. 요약 관리 8상태는 집중 검증 집계에 포함한다. 최종 통합 상태에서 1단계 잠금·안내 검증 16상태도 다시 통과했다. 증거는 tmp/ui-dark-fixes-20261201이며 final-verification.json에 변경 범위와 원본 보존 검사를 기록한다. 이미지 요약은 승인된 시각화 폴더의 dark-ui-fixes-20261201/index.html 및 implemented-changes.png다. UI-DR dated 178개 아티팩트는 원본을 유지한다.

DF-X1(기존 라이트 템플릿 비활성 배지 대비 3.91:1)은 이번 6개 대상 밖의 후속 관찰이다. 운영 Web f2ad25a/API c978f24에 접근하거나 배포하지 않았고 실제 데이터·설정·Provider 호출은 사용하지 않았다. 다음은 사용자 피드백 또는 별도 배포 요청이다. 배포 시 전체 미커밋 범위를 확인하고 기존 데이터·설정 백업 후 해당 배포의 검증을 수행한다. 원본 조사 자료를 새 상태로 덮어쓰지 않는다. HA-01~03/HC-01 보류 및 실기기 미검증 한계를 유지한다. 수동 브라우저 인계 대기는 없다.

## 최신 UI-DV 다크 조사 후보 재검증 완료 (2026-12-01, 미수정)

사용자는 UI-DR의 어색한 부분이 실제 문제인지 재검증해 결과만 보고하도록 요청했다. 첫 기준은 UI_UX_AUDIT UI-DV(판정/우선순위·출처), IMPLEMENTATION_PLAN/STATUS/TEST_PLAN UI-DV(계약/완료/검증)다. 신규 DV-01 관리자 알림 기본 스타일 누락·DV-02 데스크톱 모델 저장/취소 대각선·DV-03 Provider 저장 버튼 stretch,기존 BA-01/02 재현으로5항목을 보고했다. 로그인50px/일반44px·모바일1열/내부 아이콘 크기 등 역할 차이는 결함과 구분했다.

dark1440×900/390×844의2개 로컬 모의 하네스18측정/20성공 캡처·임시 DOM 원인 분리 검증이며 제품/정식 시험273파일과 UI-DR dated178아티팩트를 보존한다. 증거는 tmp/ui-dark-validation-20261201,주석PNG/HTML은 승인된 시각화 폴더 dark-ui-validation-20261201이다. 실제 UI·운영/실데이터·Provider 호출/배포는 변경 없음. UI-LC/UI-MC는 여전히 로컬 미커밋/미배포,운영 버전은 아래 UI-DR 기록과 동일하다.

다음은 사용자가 고칠 항목을 선택했을 때 정확한 변경 파일/보존·인수 계약을 작성하고 구현하는 것이다. 자동 수정/배포하지 않는다. 원본 UI_DARK_REFERENCE 및 dated snapshot을 새 값으로 덮어쓰지 않는다. BA-03/HA-01~03/HC-01 보류와 다른 테마/실기기 한계를 유지한다. 수동 브라우저 인계 대기 없음.

## 최신 UI-DR 다크 전체 UI 기준 자료 완료 (2026-12-01, 제품 변경 없음)

사용자는 실제 테마 개선 구현 전에 전체 UI 요소를 다크만 조사해 향후 자료로 남기도록 요청했다. 첫 기준은 UI_DARK_REFERENCE.md(자료 원장/범위·열람·6개 소스 전용 클래스), IMPLEMENTATION_PLAN/STATUS/TEST_PLAN UI-DR(계약/완료/검증), UI_UX_AUDIT UI-DR 및 UI-BA(관찰/기존 개선 후보)다. AGENTS에 새 문서를 등록했다. DESIGN_SYSTEM의 현행 다크 기준을 사용하며 폐기된 midnight 기록을 다시 적용하지 않는다.

docs/ui-dark-reference/2026-12-01/index.html은 서버 없이 검색 가능한6탭 기준 자료다.163실제 캡처·14,804관찰/1,130스타일·상태 패턴·14계열·47CSS변수,40TSX/1,382JSX/144button/17아이콘 소스 색인·JSON/CSV/gzip·대표PNG를 함께 저장했다. metadata의 source hash와 버전으로 적용 시점을 확인한다. sourceHints/클래스 대조는 후보이며 모든 조건부 분기 실행 증명이 아니다. 원본·화면 링크와6개 미관찰/숨김/미사용 클래스를 보존하고 관찰값을 새 설계 계약으로 오인하지 않는다.

제품/정식 시험·기존 미커밋 변경을 보존했다. 로컬 fixture9하네스·열람 자료 검증/실측·육안 검사 완료, 운영 접근/실API/실데이터·키·Provider 호출/배포/의존성 변경 없음. 현재 UI-LC/UI-MC는 로컬 미커밋/운영 미반영이며 운영 Web f2ad25a/API c978f24·서버 문서0f42ea8 그대로다. 이번 docs 폴더는 추후 작업 자료로 보관하며 임의 삭제/스냅샷 덮어쓰기를 하지 않는다.

다음은 사용자가 선택할 테마 개선의 범위 확정이다. 원장 자료와 DESIGN_SYSTEM/WEB_UI_SPEC를 대조해 정확한 수정 대상·보존·인수 계약을 만든 후 구현하며 자동 수정/배포하지 않는다. BA-01~03·HA-01~03/HC-01 보류와 실기기/다른 테마 한계를 유지한다. 수동 브라우저 인계 대기는 없다.

## 최신 UI-BA 박스 비율 실측·이미지 제공 (2026-12-01, 조사 완료)

사용자가 다른 박스 비율을 조사해 이미지로 보여달라고 요청했다. 기존 UI-LC/UI-MC 로컬 수정본만 조사했으며 추가 제품 변경/배포하지 않았다. 첫 기준은 UI_UX_AUDIT UI-BA(측정 조건·BA-01~03/제안·보류), IMPLEMENTATION_PLAN/STATUS/TEST_PLAN UI-BA(범위·완료·검증)다. dark1440×900/390×844 loopback fixture26상태·정상 캡처31개(기본28+보충3)와 주석 PNG2장을 만들었다. 증거는 ignored tmp/ui-box-audit-20261201이며 최종 이미지는 승인된 시각화 폴더의 box-proportions-20261201이다.

확인된 결함 BA-01: 웹 검색 안내의 flex-shrink1로 행44/내용58/상하7px 넘침. 임시 shrink0에서84px/넘침0을 확인했지만 제품 미수정. BA-02 내보내기 직계 제목/문단/라벨 margin 중복 제거 시440×436.2→440×347(임시 시안)이다. BA-03 설정 항목의 설명 접기/직접 설정 시 입력 노출은 아직 방향 제안이다. 모델/추론/템플릿400px·모바일12px 및 두 줄 입력창 유지 권장. 자동 구현하지 말고 다음 사용자 요청으로 정확한 수정 파일/보존·인수 계약을 세운다.

제품/테스트4파일 해시 보존·JS/외부 요청0·생성/설정 적용0. 현재 UI-LC/UI-MC 미커밋/운영 미반영을 보존한다. 운영 Web f2ad25a/API c978f24·문서0f42ea8 유지, 서버/실데이터 접근 없음. HA-01~03/HC-01·다크2뷰포트/가짜 데이터에 한정된 조사 한계를 유지하며 수동 브라우저 인계 대기는 없다.

## 최신 UI-MC 더보기 메뉴 축소 완료 (2026-12-01, 운영 미반영)

사용자 첨부의 대화 더보기 메뉴 최대 폭을280→240px로 줄였다. 좁은 계정 메뉴의 기존 테마 줄 가로 넘침도 같은 메뉴에 flex-wrap:wrap을 추가해 해결했다. 제품 추가 변경은 styles.css 두 속성이며 계정 메뉴 외곽 폭100%·44px 컨트롤/여백·테마/동작은 유지한다. 이전 UI-LC 목록62px 및 모든 미커밋 결과를 보존한다.

첫 기준은 DESIGN_SYSTEM/WEB_UI_SPEC UI-MC(시각/보존), IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN UI-MC(범위/결과)다. Web build/타입·CSS 형식,4테마×4폭×상단/계정32상태의 디자인/JS/외부 요청/오류 토스트0·폭/잘림/테마·초안·내보내기 열기/닫기·포커스 검증 완료. 증거 tmp/ui-menu-compact-20261201/results의 최종 JSON/PNG이며 failure 파일은 중간 시험 기록이다.

UI-LC/UI-MC 모두 로컬 미커밋/운영 미반영. 운영 Web f2ad25a/API c978f24·서버 문서0f42ea8 유지, 이번 서버 접근/배포·실데이터/설정·유료 호출 없음. 다음은 사용자 피드백/별도 배포 요청이며 HA-01~03/HC-01과 실기기 한계는 유지한다. 수동 브라우저 인계 대기 없음.

## 최신 UI-LC 대화 목록 카드 축소 완료 (2026-12-01, 운영 미반영)

사용자가 첨부한 왼쪽 대화 목록의 과도한 높이를 축소했다. 첫 작업 기준은 DESIGN_SYSTEM/WEB_UI_SPEC UI-LC(62px·44px 클릭영역/이름·메타 보존), IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN UI-LC(범위/결과)다. chat-workspace.tsx에서 메타를 제목 선택 button 안으로 옮기고 제목 aria-label을 유지했다. styles.css는 한 행 grid/세로 중심/2px 정보 간격으로 수정했다. 데이터/상태/핸들러·API/DB/테마 색은 그대로다.

기존 N10 카드 높이 인수만60~68px로 갱신했다. Web build/타입·형식/lint,4테마 N10 회귀98상태·집중20상태에서 실제62px/세 버튼44px·비겹침·긴 제목/접근성·선택/고정/삭제 취소·초안·모바일 복귀를 확인했다. 증거 tmp/ui-list-compact-20261201, 디자인 위반/JS/외부 요청0. 변경은 로컬 미커밋 상태이며 운영 Web f2ad25a/API c978f24·서버 문서0f42ea8 유지. 이번 서버 접근/배포·실DB/유료 호출 없음. 후속 배포는 사용자 요청 시 진행하고 HA-01~03/HC-01은 보류한다. 수동 브라우저 인계 대기 없음.

## 최신 UI-TBFD 안내 여백·관리자 버튼 운영 배포 완료 (2026-12-01)

사용자 승인으로 UI-TB 안내 여백과 UI-TBF 기본 버튼6개를 Web f2ad25a668fc5875bf6a13db33a3566b28a5ad4a에 배포했다. API c978f24/image/container 유지. 첫 작업 기준은 IMPLEMENTATION_STATUS UI-TBFD(진행 원장), IMPLEMENTATION_PLAN UI-TBFD(범위/순서), WEB_UI_SPEC UI-TB/TBF 및 UI_UX_AUDIT UI-TBFD(계약/해결), TEST_PLAN UI-TBFD(검증/한계), DEPLOYMENT_RUNBOOK UI-TBFD(실행/복구)다.

새 backup-20261201T032838Z-5affb4e1 격리복구33테이블·credential·첨부6, 원본32테이블 전환 전 전체행/사후 중요8테이블·보호파일6/첨부6·API/DB container/28migration 보존 통과. 실제 API mock5/유료0·실제 UI62+배포 자산65감사 위반0·기본 버튼 후보0/안내16px·HTTP/TLS/4서비스healthy·치명/미처리0을 확인했다. 서버 tmp/ui-buttons-deploy-20261201과 로컬 ignored 증거를 보존한다.

staging/시험 자격증명/임시container를 정리했다. 백업·modelnaru-ui-buttons-rollback-web:20261201·private state/증거는 보존하며 원본 데이터/비밀값은 로컬로 가져오지 않았다. 제품 이후 문서만 직접 bundle/ff-only로 동기화한다. 이전 one-off helper는 baseline a7faed2와 정리된 staging을 전제로 하므로 다시 실행하지 않는다. 다음은 사용자 피드백이며 HA-01~03/HC-01 보류·실기기/유료 Provider 한계는 유지한다. 수동 브라우저 인계 대기 없음. 아래 미반영/미수정 표현은 이전 이력이다.

## 최신 UI-TBF 관리자 기본 버튼6개 로컬 수정 완료 (2026-12-01)

사용자의 ‘수정해’ 후속 요청으로 UI-TB의 기본 버튼6개를 수정했다. 첫 기준은 WEB_UI_SPEC UI-TBF(시각/보존), UI_UX_AUDIT UI-TBF(TB-01/02 로컬 해결), IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN UI-TBF(범위/결과)다. provider-diagnostics.tsx의 진단 반복 button과 admin-log-viewer.tsx의 이전/다음에 quiet-button을 추가했고 styles.css의 기존 Primary/보조 상태 규칙을 연결했다. 기존 UI-TB 안내 여백과 모든 미커밋 문서를 보존했다.

Web build/타입·형식/TSX lint,4테마/4폭49상태·53PNG의 디자인/기본 스킨 후보0·hover/focus/disabled·mock 진단3단계/비용 확인/로그 조회·페이지 이동을 통과했다. 증거 tmp/ui-buttons-fix-20261201/results. 이번에는 서버 접근/배포/실데이터·설정·유료 호출/의존성 변경 없음. 안내 여백과6개 버튼은 모두 로컬 미커밋/운영 미반영이다. 후속 배포는 사용자 요청 시 진행하고 HA-01~03/HC-01은 계속 보류한다. 수동 브라우저 인계 대기 없음. 아래6개 미수정 표기는 이전 시점 기록이다.

## 최신 UI-TB 기본 버튼 검사·안내 여백 수정 (2026-12-01)

사용자가 전체 기본 버튼 검사를 요청했고 도중에 생성 중 설정 안내의 좌측 여백 누락 수정을 추가했다. 첫 작업 기준은 UI_UX_AUDIT UI-TB(확인된6개 기본 버튼/원인·미수정), WEB_UI_SPEC UI-TB(안내 여백 계약), IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN UI-TB(범위·상태·결과)다. 메인이 운영 자산+격리 fixture로4테마671상태를 검사했다. Provider 연결 진단3개와 관리자 로그 조회/이전/다음은 아직 기본 스킨이며 이번에 수정하지 않았다.

제품 변경은 apps/web/app/styles.css의 .chat-settings form > p[role='status'] 규칙 하나다. 본문과 같은 좌우16px/상단12px·margin0/flex-shrink0이며 생성 중 잠금/role/status·데이터·설정은 그대로다. 운영16상태에서 여백0을 재현하고 로컬 build/타입·CSS 형식·동일16상태의16px 정렬/잘림/비활성화를 검증했다. 증거는 ignored tmp/ui-buttons-audit-20261201이며 전체 검사 PNG670/측정671, 집중28PNG, 안내 전후 각16상태다. 기존 감사의 위반0만으로 기본 스킨 부재를 판단하지 않는다.

운영 HEAD a7faed2/Web cd16a29/API c978f24를 유지했고 이번에는 배포/실데이터 변경/유료 호출을 하지 않았다. 변경은 로컬 미커밋 상태다. 다음 사용자 지시 전 자동 배포하거나 발견된6개를 추가 수정하지 않는다. HC-02는 UI-TD에서 운영 해결, HA-01~03/HC-01은 보류다. 수동 브라우저 인계 대기 없음. 아래 미배포 표현은 각 작업 당시 이력이다.

## 최신 UI-TD 운영 배포·검증 완료 (2026-12-01)

사용자가 남은2테마를 포함한 운영 배포를 승인했고 Web cd16a297ecfa60989f50cc2fb453d5aebb91da0d를 배포했다. 페이퍼/소프트·UI-HB/HR 버튼을 포함하고 포커스/미드나이트는 폐기 상태다. API c978f24 image/container 유지. 상태 원장은 IMPLEMENTATION_STATUS UI-TD, 범위/순서는 IMPLEMENTATION_PLAN UI-TD, 결과/한계는 TEST_PLAN UI-TD, 실행/복구는 DEPLOYMENT_RUNBOOK UI-TD다.

새 backup-20261130T162026Z-c5cb8a41 격리복구33테이블·credential·첨부6, 전환 전32테이블 전체행·사후 중요8테이블·보호파일6/첨부6/API·DB container/28migration 보존 통과. 실제 API mock5/유료0·실제 UI62+배포자산305감사 위반0·HTTP/TLS/4서비스healthy·치명/미처리 오류0 확인. 시험 source·fixture/자격증명·임시container 정리, 백업/rollback modelnaru-ui-themes-rollback-web:20261201·서버 tmp/ui-themes-deploy-20261201 증거 보존. 원본 데이터나 비밀값을 로컬로 가져오지 않았다.

제품 이후 문서와 verify 집계만 직접 bundle/ff-only로 동기화한다. 새 배포를 자동 시작하지 않으며 이전 one-off helper는 baseline0ec71dd와 정리된 /tmp 소스를 전제로 하므로 재실행하지 않는다. 다음은 사용자 피드백이다. HA-01~03/HC-01 보류·실기기/유료 Provider 미검증과 GitHub 전송 제한은 유지한다. 수동 브라우저 인계 대기 없음. 아래의 미배포/이전버전 표현은 당시 이력이다.

## 최신 UI-T4R 포커스 폐기 완료 (2026-12-01, 운영 미반영)

사용자가 새 콘셉트도 폐기하도록 요청했다. 포커스 옵션/midnight CSS·감사 예외를 제거했으며, 신규 페이퍼 스튜디오·소프트 포커스는 기존 구현 그대로 유지한다. 현행 목록은 시스템/라이트/다크/페이퍼/소프트다. 저장된 midnight 원본은 강제 변경하지 않고 기존 시스템 fallback으로 표시한다. 아래 UI-T4/T3G/A/B/F의 글래스·포커스 시안/지침은 폐기 이력이며 다시 적용하지 않는다.

계약은 DESIGN_SYSTEM/WEB_UI_SPEC UI-T4R, 순서/상태/결과는 IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN UI-T4R. Web51시험·build/타입·lint/형식·8화면/8감사 위반0·전환/저장/초안/폐기값 처리·5제품 파일/잔여 CSS 보존 통과. 증거 tmp/ui-t4-retire-20261201. 새 시안이나 대체 테마는 만들지 않았다. 운영 Web92581ad/API c978f24 유지, 다음은 사용자 지시이며 자동 배포하지 않는다. API/DB/설정·기존 HA/HC 보류·기타 미커밋 변경을 보존한다.

## 최신 UI-T4 포커스 교체 완료 (2026-12-01, 운영 미반영)

사용자가 기존 글래스 콘셉트 전체를 폐기하고 Android AI Glasses 원칙으로 새 콘셉트를 요청했다. 현행 시각 원장은 DESIGN_SYSTEM UI-T4, 선택/저장 계약은 WEB_UI_SPEC UI-T4, 순서/범위와 상태/검증은 IMPLEMENTATION_PLAN/IMPLEMENTATION_STATUS/TEST_PLAN UI-T4다. 아래 UI-T3F/G/A/B와 이전 배경 선택은 역사적 기록이며 다시 적용하지 않는다. 포커스는 단색 어두운 바탕·밝은 본문·절제된 파랑·둥근 버튼·880px 읽기/작성 폭이며 실제 Glimmer SDK 구현은 아니다.

표시 이름만 포커스로 바꾸고 ID midnight를 호환 유지했다. 변경은 midnight CSS·theme.ts 표시명·디자인 감사 및 문서이고, 기존2개 자체 질감 SVG를 백업 후 제거했다. 다른5테마/데이터·설정·초안·TSX/기존 미커밋 작업을 보존한다. Web51시험·build/타입·lint/형식·UI181캡처/180감사 위반0·5제품 파일/다른 테마 CSS 보존·시안3폭 검증 통과. 증거는 ignored tmp/ui-t4-focus-20261201의 최종 result/design-audit/verification-summary/preview-result이며 failure 파일은 중간 하네스 오류다.

승인된 시각화 폴더 naru-focus.html에 한 가지 새 콘셉트를 제공한다. 시각화 수정 전 visualize SKILL.md 전체를 다시 읽는다. 다음은 사용자 시각 피드백 또는 별도 배포 요청이다. 운영 Web92581ad/API c978f24 유지, 이번 운영 접근/배포·API/DB/의존성 변경 없음. 2줄 입력/400px·12px/44px와 HA-01~03·HC-01 보류를 유지한다. 참고 브라우저 활동은 종료했으며 수동 인계/로그인 대기 없음.

## 최신 UI-T3F 실제 투과 글래스 완료 (2026-12-01, 운영 미반영)

사용자가 그라데이션처럼 보이는 표현을 지적하여 Apple regular/clear와 Microsoft Acrylic 공식 시각 예제/제작 층을 조사했다. 현행 시각 원장은 DESIGN_SYSTEM UI-T3F, 상태/보존은 WEB_UI_SPEC UI-T3F/T3, 작업/결과는 IMPLEMENTATION_PLAN/STATUS/TEST_PLAN UI-T3F다. 제품 변경은 midnight CSS·자체 black-relief.svg·디자인 감사다. 표면 gradient 없음,42% tint/18px blur/120% saturation을 사용한다. 작성창 본체는 투명/isolation만, 필터는 ::before에 적용한다. :is 명시도로 본체가 불투명해지지 않도록 분리한 구조와 fixed 패널 보존 검사를 유지한다.

Web build/타입·형식/lint·182 UI 캡처/181감사 위반0·실제 on/off 픽셀 흐림·fallback 모의·배경 대비·기존7파일/다른 테마 CSS 보존·비교 시안9뷰 통과. 증거는 ignored tmp/ui-t3-realglass-20261201의 최종 result/design-audit/verification-summary다. failure 파일은 중간 시도다. 승인된 시각화 폴더 glass-materials.html은 스모크/검은 판재(제품 방향), 프로스트/직조, 클리어/리브드 메탈 시안이며 후자2개는 제품 옵션이 아니다. 후속 배경 취향을 사용자 확정으로 추측하지 않는다. 시각화 수정 전 visualize SKILL.md 전체를 다시 읽으며 버전 경로가 바뀔 수 있다.

운영 Web92581ad/API c978f24 유지. 운영 접근/배포·API/DB/의존성 변경 없음. 기존 모든 미커밋 변경과7제품 파일을 보존한다. 다음은 사용자 피드백 또는 별도 배포 요청이다. 기존 HA/HC 보류와400px/12px·44px를 유지한다. 원격 참고 브라우저는 종료했고 수동 인계/로그인 대기 없음.

## 최신 UI-T3B 검은 면적·선택적 글래스 완료 (2026-12-01, 운영 미반영)

사용자가 더 검은 바탕/골드 분리·일부 요소에만 글래스·우주 대신 배경 조사를 요청했다. 현행 시각 원장은 DESIGN_SYSTEM UI-T3B이며 이전 UI-T3A/G의 전면 반투명/우주 효과를 대체한다. 상태/보존은 WEB_UI_SPEC UI-T3B/T3, 계획/결과는 IMPLEMENTATION_PLAN/STATUS/TEST_PLAN UI-T3B다. 제품은 midnight CSS·자체751byte black-grain.svg·감사 허용 범위 축소다. 다른 테마와 모든 기존 미커밋 작업을 보존한다.

무광 미세 질감을 기본 제안으로 구현했고, 승인된 시각화 폴더 black-gold-backgrounds.html에 무광 흑연/헤어라인 메탈/절제한 석재 후보를 제공했다. 금속/석재는 시안일 뿐 제품 옵션이 아니다. 시각화 갱신 전 visualize SKILL.md 전체를 다시 읽는다. 사용자의 후속 배경 선택이 있으면 반영하며 임의로 확정했다고 기록하지 않는다.

Web build/타입·형식/lint·UI181캡처/180감사 위반0·배경3장 픽셀 대비·asset200/MIME·효과7곳·기존6제품 파일 보존·비교 시안6상태 검증 통과. 증거는 ignored tmp/ui-t3-black-20261201이다. 운영 Web92581ad/API c978f24 유지, 서버 접근/배포·실DB·유료 호출 없음. 작성창 본체 filter 금지·400px/12px와 기존 HA/HC 보류를 유지한다. 수동 브라우저 대기 없음.

## 최신 UI-T3A 앰버·골드 완료 (2026-11-30, 운영 미반영)

사용자가 midnight의 색상을 앰버·골드로 선택해 차콜 바탕/금빛 우주·유리 반사/강조색으로 변경했다. 현행 색상 원장은 DESIGN_SYSTEM UI-T3A, 표면·배치는 UI-T3G, 동작은 WEB_UI_SPEC UI-T3A/T3, 범위/진행/검증은 IMPLEMENTATION_PLAN/STATUS/TEST_PLAN UI-T3A를 읽는다. 테마 이름·ID·저장값을 유지하며 제품 변경은 themes.css의 색상 리터럴뿐이다. 기존 미커밋 작업/데이터·설정·초안을 보존한다.

Web build/타입·형식·170캡처/169감사 위반0·배경3장 모든 픽셀 대비 통과. 최종 대표 화면의 최소 muted4.66/컨트롤3.30이다. 기존 제품/감사7파일 해시 및 CSS 색상 외 구조 동일, 증거는 ignored tmp/ui-t3-amber-20261130이다. 운영 Web92581ad/API c978f24 유지, 서버 접근/배포·실DB·유료 호출·외부 자산 없음. 다음은 사용자 피드백/별도 배포 요청이며 기존 HA/HC 보류 범위를 임의로 확대하지 않는다. 수동 브라우저 대기 없음.

## 최신 UI-T3G 우주 배경 글래스 완료 (2026-11-30, 운영 미반영)

사용자가 midnight의 유리 느낌 보강과 universe 배경을 요청했다. themes.css의 midnight에 CSS 별/성운·반투명 유리 반사·18px blur를 적용했으며 실제 시각 원장은 DESIGN_SYSTEM UI-T3G, 상태 원장은 IMPLEMENTATION_STATUS UI-T3G, 작업/검증은 IMPLEMENTATION_PLAN/TEST_PLAN UI-T3G를 따른다. 기존 UI-T3 선택·저장/초안과 다른 테마는 그대로다. 작성창 본체에 filter/transform을 넣지 않는다. chat-main은 midnight에서 투명해야 우주 배경이 보인다.

Web build/타입·lint/형식·181캡처/180감사 위반0, 배경3장 전체 픽셀 대비 통과. 초기 별빛이 밝아 보조 글자 대비가 낮아진 것을 수정했고 현재 대표 크기 최소 muted5.13:1이다. 증거는 ignored tmp/ui-t3-glass-20261130, 기존 제품6파일 사전 해시 동일. 이전 모든 미커밋 변경을 보존한다. 운영 Web92581ad/API c978f24 유지, 서버 접근·배포/실DB/유료 호출/외부 자산 없음. 다음은 사용자 피드백 또는 별도 배포 요청이며 HA-01~03·HC-01은 범위를 확대하지 않는다. 브라우저 수동 제어 대기 없음.

## 최신 UI-T3 테마 3종 완료 (2026-11-30, 운영 미반영)

사용자가 제안한 세 방향 모두 구현하도록 요청해 페이퍼 스튜디오·미드나이트 글래스·소프트 포커스를 추가했다. 첫 작업 기준은 DESIGN_SYSTEM UI-T3(시각 원장), WEB_UI_SPEC UI-T3(선택/보존), IMPLEMENTATION_PLAN UI-T3(허용 파일/완료), IMPLEMENTATION_STATUS/TEST_PLAN UI-T3(결과/한계)다. theme.ts의 공통 ID/초기 스크립트와 themes.css의 data-theme 범위 스타일을 사용한다. 기존 시스템·라이트·다크, 데이터·설정·초안·UI-HB/HR와 이전 미커밋 변경을 보존했다.

Web51시험·타입/build·범위 lint/형식·브라우저501캡처/500감사 위반0, 실제 선택/복원/첫 화면/모바일/대비·기존 테마 회귀 통과. 소프트 보조색과 미드나이트 fixed 패널 기준점 결함을 수정했다. 작성창에는 backdrop-filter를 다시 넣지 않는다. ignored tmp/ui-t3-themes-20261130에 하네스·증거가 있고 기본 N10 결과는 tmp/ui-feedback/n10이다. 운영 Web92581ad/API c978f24는 그대로이며 이번 작업에서 서버 접근·배포·실DB 변경·유료 호출·GitHub push 없음. 다음은 사용자 피드백 또는 별도 배포 요청이다. HA-01~03 극단 비율 및 HC-01 경합은 임의로 수정하지 않는다. 브라우저 수동 제어 대기 없음.

## 최신 UI-HR 모바일 복귀 버튼 완료 (2026-11-30, 운영 미반영)

사용자는 HC-02만 해결하고 극단적인 화면 비율은 대응하지 않도록 지정했다. chat-workspace.tsx의 mobile-list-close에 기존 quiet-button을 연결한 한 줄만 제품에 추가했다. Web build/타입·범위 lint/형식·일반 모바일 두 테마6상태/키보드·복귀·초안/데스크톱 숨김 검증 완료. 기준은 WEB_UI_SPEC UI-HR, 결과는 TEST_PLAN/IMPLEMENTATION_STATUS UI-HR, 작업 계약은 IMPLEMENTATION_PLAN UI-HR.

기존 UI-HA/HB/HC 미커밋 변경과 이번 결과를 보존한다. HC-02는 로컬 해결이며 운영 Web92581ad/API c978f24에는 미반영이다. HA-01~03의 극단 비율 대응은 요청에 따라 보류하고 HC-01 경합도 이번 범위 밖이므로 임의로 추가 구현하지 않는다. 다음은 사용자 피드백 또는 별도 배포 요청이다. 로컬 증거 tmp/ui-hr-return-20261130/results, 운영 서버/실데이터·설정 접근·배포 없음, 수동 브라우저 대기 없음.

## 최신 UI-HC 전체 UI 검사 완료 (2026-11-30)

UI-HB 이후 최신 로컬 production build로 전체 회귀와 추가 경계를 검사했다. 첫 작업 기준은 UI_UX_AUDIT UI-HC(미해결5건·우선순위·재현·원인·인수), TEST_PLAN UI-HC(397캡처/396감사·범위/한계), IMPLEMENTATION_PLAN/STATUS UI-HC다. 운영 Web92581ad/API c978f24는 그대로이며 UI-HB는 아직 미배포다.

기존 HA-01 전송 잘림/HA-02 낮은 비교/HA-03 목록 축소가 그대로다. UI-HB에서 관찰한 초기 더 보기 경합은 HC-01로3/3재현 확정했고, 모바일 ‘대화로 돌아가기’의 네이티브 스타일을 HC-02로 기록했다. 최신 버튼3개는 정상이며 이번 감사에서 제품을 추가 수정하지 않았다. baseline0ec71dd 이후 기존 미커밋10파일과 감사 기록을 보존한다.

새 증거는 ignored tmp/ui-hc-audit-20261130의 r3/n10/n11/comparison JSON 복사본·focused/attachments/controls 및 제품 해시다. 전체 하네스 캡처는 TEST_PLAN의 원래 출력 경로에 있고 대표 이미지 일부는 evidence에 복사했다. 실제 운영API/DB/키/첨부에 접근하지 않았으며 모의 지연/오류·키보드 viewport 결과와 실기기 검증을 구분한다. 다음 구현 요청 시5건 중 승인 범위를 확인하고 정확한 파일/보존·순차 검증 계약을 먼저 작성한다. 자동 배포/실DB 변경/유료 재현/GitHub push 없음, 브라우저 수동 제어 대기 없음.

## 최신 UI-HB 보조 버튼 개선 완료 (2026-11-30, 운영 미반영)

사용자가 첨부 이미지의 대화 설정 취소와 대화 더 보기/로그아웃 디자인 개선을 요청했다. 파일 첨부 삭제 버튼은 대상이 아니다. 제품3파일(chat-workspace.tsx/chat-workspace-menu.tsx/styles.css)의 quiet-button 연결과 범위 CSS만 수정했다. 기준은 WEB_UI_SPEC UI-HB, 범위는 IMPLEMENTATION_PLAN UI-HB, 검증/한계는 TEST_PLAN UI-HB, 현황은 IMPLEMENTATION_STATUS UI-HB다.

baseline0ec71dd 이후 기존 UI-HA 감사6파일과 이번 제품/문서 변경을 보존한다. Web build(타입 포함)·범위 lint/형식·로컬30캡처/42버튼 측정·취소/더보기/로그아웃 동작 통과. `tmp/ui-hb-buttons-20261130/results`의 최종result/design-audit는 light15/dark15이며 failure 파일은 중간 시험 이력이다. 초기250ms 목록 갱신과 매우 이른 더 보기 요청의 기존 경합은 미해결 관찰로 TEST_PLAN에 남겼다. UI-HA 높이3건도 미해결이다.

운영 Web92581ad/API c978f24는 그대로이며 이번 요청으로 서버를 배포하거나 실제 데이터/설정을 변경하지 않았다. 다음은 사용자 인수/별도 배포 요청이다. 배포 요청 시 미커밋 변경 전체를 검토하고 새 백업/보존/검증 계약을 작성하며 이전 one-off 배포 helper를 무조건 재실행하지 않는다. 현재 브라우저 수동 제어 대기 없음.

## 최신 UI-HA 운영 UI/UX 감사 완료 (2026-11-30)

사용자는 시안 반영과 모바일 잘림 검사를 요청했다. 메인이 운영 Web92581ad/API c978f24를 검사했으며 기본 배치는 시안대로다. 낮은 높이에서 개선3건을 확정했지만 **제품 수정·배포는 하지 않았다**. 첫 작업 기준은 UI_UX_AUDIT UI-HA(시안 판정/HA-01~03 재현·원인·개선안·인수), TEST_PLAN UI-HA(실행/한계), IMPLEMENTATION_PLAN/STATUS UI-HA(범위/상태)다.

baseline0ec71dd 이후 로컬 미커밋은 N10 배포 자산 연결 시험과 위 감사/인계 문서다. 이 변경을 보존한다. 신규208캡처: 실제HTTPS127/운영자산+모의API81, 토큰 위반0이나 별도 기하 검사에서 결함이 발견됐다. 이전 동일 버전 R3/비교/N11 증거와 구분한다. 실제API mock5/유료0·중요8테이블/보호파일6/첨부6 보존 및 임시 fixture/자격증명/container 정리 통과. 서버 private `tmp/ui-ha-audit-20261130/result.json`, 로컬 ignored 같은 경로의 real/attachments/focused/public 증거 및 `tmp/ui-feedback/n10-deployed`를 보존했다.

권장 후속 순서는 HA-01(긴 입력/첨부/visual viewport 높이 배분)→HA-02(낮은 비교 작성 요약)→HA-03(낮은 사이드바 목록 접근)이다. 구현 요청이 오면 허용 파일·상태 보존·각 단계 검증 계약을 먼저 작성하고 순차 진행한다. 기본 두 줄 입력창을 한 줄로 되돌리지 않는다. 비교 모델B는 내부 스크롤로 접근 가능하므로 접근 불가라고 확대하지 않는다. 실제 모바일 키보드/Safari/Android·보조기술은 미검증이며 visualViewport getter 모의 결과와 구분한다. N10 fixture 비교latest404를 운영 Provider 장애로 해석하지 않는다. 새 배포·유료 재현·GitHub push는 이 검사에 포함되지 않았다. 브라우저 수동 제어 대기 없음.

## 최신 UI-HD 운영 배포·검증 완료 (2026-11-30)

사용자 승인으로 UI-H를 Web92581ad76f0b205cc5ad331cc1868b6b25a408ea에 운영 반영했다. API c978f24 image/container 유지. 새 상단/계정 메뉴·기존 두 줄 입력창·빈 상태줄/실패 안내 계약은 WEB_UI_SPEC UI-H, 현재 원장은 IMPLEMENTATION_STATUS UI-HD, 순서/범위는 IMPLEMENTATION_PLAN UI-HD, 결과/한계는 TEST_PLAN UI-HD, 실행/복구는 DEPLOYMENT_RUNBOOK UI-HD를 읽는다.

새 backup-20261129T152420Z-6ae9d69c/격리복구33테이블·credential·첨부6, 전환 전32테이블 전체행 및 사후 중요8테이블·보호파일6/첨부6/API·DB container/28migration 보존 통과. 실제API mock5/유료0·실제UI32+배포자산303상태·HTTP/TLS/4서비스healthy 통과. 임시 source·fixture/자격증명·container 정리, 백업·rollback modelnaru-ui-h-rollback-web:20261130·서버 tmp/ui-h-deploy-20261130 증거 보존. 제품 이후 문서만 직접 bundle/ff-only로 동기화한다.

다음은 사용자 운영 피드백이며 자동 재배포/실DB 복원/유료 Provider 재현은 하지 않는다. deploy-ui-h.py는 baseline6cbf2c7와 정리된 source를 전제로 한 one-off 기록이므로 재실행하지 않는다. GitHub 전송 제한과 외부 Gateway 하위 원인 미확정은 유지한다. 브라우저 수동 제어 대기 없음. 아래 ‘최신’/미커밋/미반영 문구는 당시 이력이다.

## 최신 UI-H 로컬 구현·검증 완료 (2026-11-29)

사용자가 대화 높이를 확보하는 수정 시안을 승인했으며 한 줄 입력창은 제외했다. 기존 두 줄 입력창을 유지한 채 상단 통합→빈 상태줄 제거→실패 안내 정리를 단계별 검증 후 완료했다. 첫 작업 계약은 IMPLEMENTATION_PLAN UI-H, 화면 계약은 WEB_UI_SPEC UI-H, 현황 원장은 IMPLEMENTATION_STATUS UI-H, 증거/한계는 TEST_PLAN UI-H를 읽는다. 기존 COMPOSER_UX_SPEC C4 계약은 유지한다.

baseline6cbf2c7 clean부터 생긴 로컬 미커밋 변경을 보존한다. 기존 제품 entry-workspace/chat-workspace/chat-icons/styles4개와 새 chat-workspace-menu.tsx, 기존 R3/N10/N11 시험 및 관련 문서가 대상이다. Web42·타입/build/lint/형식·브라우저360캡처/디자인359상태 위반0 통과. 실기기 Safari/Android 키보드·보조기술과 운영 배포는 미검증이다. 새 패키지/API/DB/설정 변경 없음.

다음은 사용자 인수 또는 별도 배포 요청이다. 이번에 서버/운영데이터를 변경하지 않았고 Web8cf035d/API c978f24가 운영 상태다. 배포 요청을 받으면 새 baseline·백업/보존/사후 검증 계약을 작성하며 UI-C4D의 일회용 helper를 그대로 실행하지 않는다. GitHub 전송 제한과 Provider 하위 원인 미확정은 유지한다. 브라우저 수동 제어 반환 대기 없음. 아래 기록의 ‘최신’/미반영 표현은 각 시점 이력이다.

## 최신 UI-C4D 운영 배포 완료 (2026-11-29)

사용자 요청한400px 통일/템플릿 제목·개요/기본접힘·고정버튼을 Web8cf035dc4215044fb3c72c45704b598a8a2cbc2e로 운영 반영했다. API c978f24 이미지·container 유지. 현재 원장은 IMPLEMENTATION_STATUS UI-C4D, 검증은 TEST_PLAN UI-C4D, 실행/복구는 DEPLOYMENT_RUNBOOK UI-C4D다. 다음은 사용자 피드백이며 추가 자동 재배포/실DB복원/유료Provider 재현은 하지 않는다.

새 backup-20261128T165101Z-90b87ff5/격리복구33테이블·credential·첨부6 및 기존32테이블 전환 전 보존, 사후중요8테이블/보호파일6/첨부6/API·DB container/28migration 일치.4서비스healthy, 실제API mock5/유료0·실제UI24+배포자산93상태 위반0·HTTP/TLS 통과. source·시험자원은 정리했으며 서버 tmp/ui-c4-deploy-20261129/state.json 및 증거/백업/rollback 보존. deploy-ui-c4.py는 baseline82e9837·정리한 source를 전제로 하는 일회용 기록이므로 그대로 재실행하지 않는다. 제품 이후 문서만 bundle/ff-only 동기화했다.

GitHub 전송 제한과 DevPass 오류 상세 증거 부재는 유지한다. Provider 원래2건의 SSE 오류/동일 설정 재생성 성공은 확인했지만 하위 원인은 미확정(PROVIDER_CONTRACT_TESTS UI-C3E). 외부 브라우저 제어 반환 대기는 이미 종료됐으며 로그인 재요청하지 않는다. 아래 미커밋/미배포/로그인 대기 표현은 당시 이력이다.

## 최신 UI-C4 완료·Provider 세부원인 미확정 (2026-11-29)

사용자의 세 선택창400px/모바일12px 여백·템플릿 제목/개요+기본 접힘/버튼 접근 요청을 로컬 구현·검증했다. 기준은 COMPOSER_UX_SPEC C4, 범위/순서는 IMPLEMENTATION_PLAN UI-C4, 결과는 IMPLEMENTATION_STATUS/TEST_PLAN UI-C4다. 제품은 composer-tools.tsx/chat-template-picker.tsx/styles.css3개, 검증은 기존R3 harness만 수정. 원래 UI-C3E 조사 문서 변경을 보존했다. 아직 미커밋이며 운영API/Web c978f24·DB/설정/키/첨부는 그대로다.

Web42·타입/build/lint/형식·R3 73/비교20캡처/디자인 위반0·외부/운영API요청0 통과. 템플릿 전문을100줄로 검사했으며 모든 시험 폭에서 본문 끝까지 스크롤/버튼 좌표 동일을 확인했다. 단위검사만으로 완료 처리하지 않았다. 새 배포 요청 시 Web 변경만 검토하고 새 baseline/백업/보존/검증 계약을 만든다. 과거 배포 helper의308/360px 기준은 당시 release 전용이므로 새 배포에 그대로 사용하지 않는다.

Provider 추가조사의 현시점 결과·즉시 우회/지원팀 확인/재발 진단 제안은 PROVIDER_CONTRACT_TESTS UI-C3E. 사용자는 DevPass 화면에서 오류 상세가 없다고 알려 외부 로그인 대기를 종료했다. 브라우저 제어 대기 중이 아니며 추가 세부 원인 증거가 없으므로 동일 조건 재생성 성공과 upstream SSE 오류를 넘어 원인을 단정하지 않는다. 상세 원문 저장·새 로그 정책·유료 재현·지원팀 메시지 전송은 하지 않았다. 다음은 사용자 인수 또는 별도 운영 배포 요청이다.

## 최신 UI-C4 구현 진행·Provider 상세 조사 보류 (2026-11-29)

새 사용자 요청으로 세 선택창400px/모바일12px 여백·템플릿 제목/개요와 접힌 상세·버튼 접근을 구현한다. IMPLEMENTATION_PLAN UI-C4의 정확한 범위와 COMPOSER_UX_SPEC C4를 먼저 읽는다. 기존 UI-C3E 문서 변경은 보존하고 운영c978f24는 변경하지 않는다.

사용자가 DevPass 화면에서 오류 확인 기능을 찾을 수 없다고 알려 외부 로그인 대기는 종료했다. CUA 수동 제어 대기 상태를 더 이상 이어받지 않는다. 원래2건의 앱측 SSE 오류/동일 설정 재생성 성공만 확정됐으며 하위Gateway 이유는 미확정이다. DevPass 전체에 로그 기능이 없다는 공식 사실로 확대하지 않는다. 새로운 로그가 없으면 지원팀에서 해당UTC 시각·모델의 오류/라우팅을 받아야 확정 가능하다. 유료 재현·자동 지원 문의 전송·로그 정책 변경은 하지 않는다.

## 최신 UI-C3E 추가 오류 조사·로그인 대기 (2026-11-29)

원래2건의 정확한 하위 원인·해결 방법 조사 중이다. TEST_PLAN UI-C3E와 IMPLEMENTATION_PLAN UI-C3E의 읽기 전용 계약을 먼저 읽는다. 서버 DB에서 같은 설정의 재생성 성공까지 확인했으나 외부Gateway 상세 오류는 미확정이다. 사용자는 LLMGateway 브라우저 로그인을 선택했고 수동 제어를 전달했다. **제어 반환 전 CUA 호출/브라우저 완료 표시는 하지 않는다.** ‘끝날 때 창 너비 알려줘’와 ‘400px 통일할까/서버 접속 확인’은 추가 요청이며 로그인 완료 통지가 아니다.

ModelNaru는 서버 SSH로 조사했고 외부LLMGateway Activity 조회와 구분해 설명했다. 모델선택440px/추론360px/템플릿308px, 반응형은 TEST_PLAN UI-C3E;400px는 권장만 했고 미구현. 운영제품c978f24·기록82e9837을 유지하며 이 조사 문서의 로컬 변경을 보존한다. 반환 후 LLMGateway의 UTC2026-11-28 14:57:30/14:59:56 gemini-4-neon 요청에서 오류 코드/메시지/실제Provider/라우팅·request ID를 확인하고 원인·해결책을 확정한다. 유료 재현·데이터/설정 변경·GitHub 전송·재배포는 요청 범위 밖이다.

## 최신 UI-C3D API/Web 운영 배포 완료 (2026-11-29)

현재 운영 API/Web 제품은 `c978f249d1c471b0c07122e5c3b9b94812ebffcd`다. 사용자 승인대로 사전 백업·격리 복구 후 함께 교체하고 실제 API/UI·배포 자산 회귀·보존 검증을 마쳤다. 현재 원장은 IMPLEMENTATION_STATUS UI-C3D, 증거/한계는 TEST_PLAN UI-C3D, 실행·복구는 DEPLOYMENT_RUNBOOK UI-C3D, 작업 범위는 IMPLEMENTATION_PLAN UI-C3D다. 다음은 사용자 피드백이며 자동 재배포/DB 복원/유료 호출을 하지 않는다.

서버 `tmp/ui-c3-deploy-20261129/state.json`·검증 JSON, `backup-20261128T160040Z-665d5e59`, `modelnaru-ui-c3-rollback-{api,web}:20261129` 보존. 기존32테이블 전환 전 보존·사후 중요8테이블/보호파일6/첨부6/DB container/28migration 동일,4서비스healthy. 실제UI24+배포자산85상태 위반0. 최초 브라우저 자동화는 override 삭제 시 접힘 상태를 처리하지 못해 중단했고 해당 helper만 보완·재시험했다. 비교 wire 검사도 요청 도착 순서 대신 모델 ID로 대조한다. 최종 제품 코드는 빌드 이후 변경하지 않았다.

전송 `/tmp/modelnaru-ui-deploy-c3-20261129`와 시험 fixture/자격증명/임시 container는 정리됐다. 일회용 deploy-ui-c3.py는 baseline98a4fd2와 정리된 source를 전제로 하므로 재실행하지 않는다. 제품 이후 기록은 helper/문서만 동기화하며 GitHub 원격674dfaf에 대한 기존 전송 제한은 그대로다. Provider 자체의 앞선 SSE 오류 원인은 TEST_PLAN UI-C3 조사 기록을 따른다. 이번 모의 Provider 검증으로 외부 Gateway 장애가 해결됐다고 판단하지 않는다. 아래 미커밋/미반영 표현은 당시 이력이다.

## 최신 UI-C3 후속 구현 완료 (2026-11-29, 운영 미반영)

먼저 AI_INTEGRATION_SPEC UI-C3, COMPOSER_UX_SPEC C3, IMPLEMENTATION_PLAN/STATUS 및 TEST_PLAN UI-C3를 읽는다. 사용자의 최종 버튼 정정은 **순서를 바꾸지 않고 취소→재생성 묶음을 오른쪽 정렬**이다. 템플릿308px 우측·새로고침 상단, effortOverride 직접 문자열, 출력 한도 필드를 추론에서 최대 출력 설정으로 분리했다. 기존 공통 ProviderParameterFields를 사용하는 관리자 요약의 allowlist도 함께 맞췄다.

작업 기준98a4fd2 clean 이후 제품/시험/문서 미커밋 변경을 보존한다. API288/Web42·타입/build/lint/형식·R3 65/비교20캡처 위반0 통과, 실DB17skip. 운영 Web9713b45/API850263c·28migration·데이터/설정/키/첨부는 유지했다. 새 API 입력이 있으므로 배포 요청 시 API/Web 함께 교체하고 새 baseline/백업/보존/사후검증 계약을 만든다. 과거 Web-only 배포 helper를 그대로 사용하지 않는다. 자동 재배포/GitHub push/유료 호출은 하지 않는다.

Provider 조사 결론은 TEST_PLAN ‘UI-C3 운영 Provider 진단’에 있다. LLMGateway 첫 SSE 오류 이벤트2건(HTTP200·각658bytes)과 후속4건을 확인했다. 오류 원문은 저장 전 거부되어 하위 원인 확정에는 Gateway의 해당 시각 요청 로그가 필요하다. 원인을 추론 설정/배포/과부하로 단정하거나 UI 변경으로 해결됐다고 보고하지 않는다. 다음 작업은 사용자 피드백 또는 명시 배포 요청이다.

## 최신 UI-C2D 운영 배포 완료 (2026-11-29)

현재 운영 Web9713b45eb876890888224f3f649778d973cb19f4/API850263c. 작은 추론/템플릿 및 비교 상세 패널을 기존 데이터·설정 유지 조건으로 배포·검증했다. IMPLEMENTATION_STATUS UI-C2D와 TEST_PLAN UI-C2D를 먼저 읽고 실행/복구는 DEPLOYMENT_RUNBOOK UI-C2D를 따른다. 다음 작업은 사용자 운영 피드백이며 새 재배포/데이터 복원/유료 호출을 자동 실행하지 않는다.

사후 검증 중 운영 사용자 활동으로 대화 관련3테이블 hash가 변했다. private preservation-diagnosis.json의 복구 백업 열별 hash를 기준으로 원래 행·설정 보존을 입증했고, scripts/deploy-ui-c2.py는 특정 대화의 updated_at/active_branch_id/settings_revision 및 백업 이후 추가행만 구분한다. 원래 행 삭제/본문·설정 변경은 계속 실패한다. 실제 기능 smoke는 새 fixture로 재시험하고 최종 verify를 통과했다. 이 범위/증거를 일반적인 hash 무시 예외로 확대하지 않는다.

서버 tmp/ui-c2-deploy-20261128/state.json 및 진단/검증 JSON, backup-20261128T145654Z-04f4936c, modelnaru-ui-c2-rollback-web:20261128을 보존한다. /tmp/modelnaru-ui-deploy-c2-20261128·시험 자격증명·임시 container는 정리됐다. 일회용 helper는 baseline1a97c35와 정리된 source 경로를 전제로 하므로 재실행하지 않는다. 제품 이후 기록 commit은 검증 helper/문서만 포함한다. GitHub 원격은674dfaf로 이전 전송 제한이 유지되며 승인된 서버에는 bundle/ff-only로 직접 동기화했다. 아래 로컬 미배포 기록은 이전 시점이다.

## 최신 UI-C2 작은 설정 패널 완료 (2026-11-28, 운영 미반영)

사용자 첨부의 작고 간결한 설정 방향으로 추론/템플릿을 작은 패널로, 비교 상세를 요약 위 독립 패널로 수정했다. 상세 계약은 COMPOSER_UX_SPEC C2, 실행 범위는 IMPLEMENTATION_PLAN UI-C2, 증거는 TEST_PLAN UI-C2를 읽는다. API/DB/설정/초안 수명은 보존하며 운영 Web b516bea는 그대로다.

baseline1a97c35 clean에서 시작한 현재 미커밋 변경을 보존한다. 제품 파일은 composer-tools.tsx, chat-reasoning-control.tsx, chat-template-picker.tsx, chat-comparison.tsx, chat-model-picker.tsx, styles.css이며 시험 R3/비교 harness와 관련 문서를 함께 변경했다. Web41·타입/build·범위 lint/형식·R3 59/비교19/N10 56캡처, 디자인134상태 위반0 통과. 모델 메뉴 동시 열림을 재현해 외부 클릭 닫기로 수정했고, 비교 좌표 검사의 viewport 이벤트 경합도 기준 완화 없이 보완했다.

다음은 사용자 운영 피드백/인수 또는 명시 배포 요청이다. 실기기 Safari/Android 키보드·보조기술 및 다수의 실제 템플릿/장문 프롬프트 인수는 별도로 확인한다. 배포 요청 시 기존 데이터/설정 보존·새 사전 백업·사후 검증 계약을 작성하고 과거 one-off 배포 도구를 그대로 재실행하지 않는다. GitHub 전송 권한 제한은 아래 UI-CD 기록 그대로이며 무단 push하지 않는다.

## 최신 UI-CD 운영 배포·검증 완료 (2026-11-28)

운영 Web은 UI-C/A2 제품b516bea38f9220675abb980eb995617e99127215, API는 기존850263c다. 사용자 요청대로 사전 백업·격리 복구→Web만 교체→실제 API/UI 및 배포 Web 회귀→데이터/설정 재대조→임시 자원 정리를 순차 완료했다. 새 제품 변경은 없다. 현재 상태는 IMPLEMENTATION_STATUS UI-CD, 근거/한계는 TEST_PLAN UI-CD, 실행·복구 기록은 DEPLOYMENT_RUNBOOK UI-CD, 작업 범위는 IMPLEMENTATION_PLAN UI-CD를 읽는다.

서버 tmp/ui-c-deploy-20261128/state.json·검증 JSON, backup-20261128T140012Z-136efcf2, modelnaru-ui-c-rollback-web:20261128을 보존한다. /tmp/modelnaru-ui-deploy-c-20261128 전송 폴더·builder/restore/smoke 및 시험 계정/Provider/대화·임시 자격증명은 정리했다. scripts/deploy-ui-c.py는 baseline72cbc2b 전용 one-off이며 정리된 source 경로와 state를 전제로 하므로 재실행하지 않는다.

GitHub push는 자동 승인 검토에서 비공개 소스의 GitHub 전송에 대한 명시적 권한 부족으로 거절됐다. 로컬 origin/codex/refactor-v2는674dfaf에 머물고 서버는 승인된 직접 bundle/ff-only로 업데이트했다. 제품 이후 기록 commit은 R3 시험 프록시 보완과 문서만 포함하며 운영 Web 이미지는b516bea로 유지한다. 원격이 뒤처졌다고 로컬/서버 이력을 reset하거나 무단 push하지 않는다. 다음 작업은 사용자 운영 피드백 처리이며 GitHub 동기화는 별도 명시 승인 시에만 수행한다. 아래 미커밋/미배포 문구는 이전 기록이다.

## 최신 UI-C/A2 구현·로컬 검증 완료 (2026-11-28)

사용자 승인한 세 작성창 개선과 관리자 개선5건을 C1~C5→A1~A5 순차 gate로 모두 완료했다. 먼저 COMPOSER_UX_SPEC 현행 계약, WEB_UI_SPEC UI-A2, IMPLEMENTATION_STATUS/TEST_PLAN 최신 절을 읽는다. 비교는 작성 모드, 추론/템플릿은 인라인이다. 관리자 미저장 보호·오류 의미·로그인필드 연결·공통확인·모델필터초기화도 구현했다.

최종 Web41·typecheck/build·범위lint/형식·브라우저316캡처/디자인315상태 위반0 통과. 테스트는 모의 API이며 실제 Provider·운영 계정/DB·실기기 보조기술 검증이 아니다. 새 코드 composer-tools.tsx/admin-form-state.tsx/confirm-action.tsx 및 composer-tools.test.ts, 이전 미커밋 COMPOSER_UX_SPEC/UI_UX_AUDIT 문서가 포함된다. 변경 트리를 초기화하지 않는다.

시작 HEAD72cbc2b이며 미커밋 상태. 이번 작업은 소스/문서의 로컬 변경만 했고 운영 Web b78c7bf/API850263c·DB28migration·설정·키·첨부는 그대로다. 다음은 사용자 인수 또는 별도 배포 요청이다. 배포 승인 시 먼저 최종 diff/저장소 상태를 확인하고 새 배포 계약으로 백업/보존/사후검증을 진행하며 과거 one-off 배포 스크립트를 그대로 재사용하지 않는다. 추가 구현/배포를 임의 시작하지 않는다. 아래 계획/미수정 표현은 당시 이력이다.


## UI-A2 전체 UI/UX 검사 완료 (2026-11-28, 제품 변경 없음)

현행72cbc2b/UI-L3D를 기준으로 Web build·40단위시험·N11/N10/R3/비교311캡처/디자인310상태 위반0을 확인했다. 추가 모의 실패 재현에서 관리자 메뉴 전환의 미저장 Provider 초안 소실, 관리자 오류 알림 의미 불일치, 로그인 오류-입력 연결 누락3건을 확정했다. 선택 제안2건과 상세 우선순위·코드/재현/인수·미검증 한계는 [UI_UX_AUDIT.md](UI_UX_AUDIT.md)가 검사 결과 원장이다. 원장 시각정책은 DESIGN_SYSTEM을 유지한다. 제품 소스·DB/API/설정·운영 서버는 변경하지 않았고 발견 사항은 아직 미수정. 다음 작업은 결과 검토와 개선 범위 확정이다.


## UI-L3D 운영 반영·검증 완료 (2026-11-27)

Web 제품b78c7bfa91d1966da4910f3b1157d735d240dd26 배포 완료. 사전 backup-20261127T005949Z-38f93d37 및33테이블 격리 복구/credential·첨부6 검증 통과. 기존32테이블·보호파일/첨부 hash·API/DB container·28migration 보존,4서비스healthy. 실제 운영Web을 대상으로 light/dark·8폭·게스트 링크 유무·오류 상태64조건에서 양쪽 top/bottom/height 차이1px 이내와 모바일 세로배치·가로 넘침 없음/pageerror0 확인. 이 브라우저 검사는 모의 인증API이며 운영API 요청0; 별도 공개HTTPS4조건과 내부TLS 검증 통과. API 기능 변경이 없어 실제계정 로그인/유료 호출은 재실행하지 않았다.

서버 tmp/ui-l3-deploy-20261127/state.json 및 결과JSON·백업·modelnaru-ui-l3-rollback-web:20261127 보존. 배포 도구는 scripts/deploy-ui-l3.py, baseline ce96a8d 전용이므로 재사용 전 새 계약 필요. build→deploy→verify 각 성공 후 진행했다. 검증 후 /tmp/modelnaru-ui-deploy-l3-20261127 전송폴더 정리, builder/복원 컨테이너 자동 제거. 이전 미배포 문구는 과거 기록. 다음 작업은 사용자 운영 피드백이다.


## 최신 UI-L3 메인 높이 정렬 (2026-11-27, 로컬 완료·운영 미반영)

사용자 요청대로 데스크톱 안내와 로그인 영역 높이/시작/끝을 통일했다. apps/web/app/styles.css와 관련 원장 문서만 변경. WEB_UI_SPEC UI-L3가 기준, IMPLEMENTATION_PLAN UI-L3가 범위, TEST_PLAN UI-L3가 build/64상태 브라우저 결과다. 운영850263c/기록ce96a8d 이후의 미커밋 변경이며 실제 서버 미반영. 다음 작업은 사용자 피드백 또는 배포 요청 처리. DB/API/설정·모바일 단일열·관리자 로그인 흐름 보존.


## UI-L2D 운영 배포 완료 (2026-11-27)

제품850263c9da1ef1366cbb78b42cb7821ad413b473을 기존 mihoservice_server /home/totquf4171/modelnaru-git에 API/Web 함께 배포했다. 메인은 사용자 로그인만, 관리자 주소는 https://chat.mihoservice.xyz/admin/login 이며 ID·비밀번호→TOTP 순서다. 기존 계정/DB28migration/발급 세션/config/키/첨부를 유지했다. 사전 backup-20261127T004424Z-7f9258c1 checksum·33테이블 격리복구/credential 복호화/첨부6 검증 통과. 전환 전 기존32테이블 전체 hash와 보호파일6·첨부6 byte/hash 동일, PostgreSQL container 동일. 최종4서비스healthy·공개HTTPS10조건·내부TLS·무료 실제API/사용자UI16캡처·배포Web188캡처/187디자인 상태 위반0을 확인했다.

최초 실제 브라우저 검사에서 모바일 viewport 변경 직후 상태 전환과 검사 사이 경합으로 멈췄다. 도구에 두 animation frame 대기를 추가한 후 동일 검사를 통과했다. 운영 앱 변경은 없었다. 사후 provider_models hash 차이는 격리 백업과 열별 비교로 기존 모델 한 개의 updated_at만 변경됨을 확인했다. 감사 로그의 관리자 enabled→disabled(00:46:13 UTC)와 일치하며 모든 모델 실제 값·행 집합은 동일했다. 이를 private state의 acceptedModelTimestampDrift에 원본/현재 hash와 근거로 제한해 기록하고 나머지 보존 검사를 유지했다. 운영 중 관리자 활동을 되돌리지 않았다.

무료 smoke는 임시 사용자·모의 Provider로 로그인/생성/비교/수정·삭제/검색·내보내기/출처/추론 override와 디폴트 보존을 검사했고 mock4회·유료0회, 생성 fixture와 자격증명을 정리했다. 배포 Web의 관리자 단계/만료/재입력/역할 이동 검사는 모의 API를 사용하며 운영 API 호출0이다. 실제 운영 API는 인증 전 접근401·잘못된 입력400·challenge 없는 TOTP401·취소204·session 미발급을 확인했다. 실제 관리자 자격증명으로 성공 로그인을 자동 수행하지 않았으므로 해당 사용자 인수는 별도다. 기존 로컬 API283/Web40 등은 TEST_PLAN UI-L2 기록을 참조하며 배포 중 불필요하게 재실행하지 않았다.

서버 tmp/ui-l2-deploy-20261127/state.json·검증 JSON과 backup·modelnaru-ui-l2-rollback-{api,web,migrate,admin-tool}:20261127을 보존한다. 제품 이후 배포 도구/문서 보완은 별도 기록 커밋으로 동기화한다. /tmp/modelnaru-ui-deploy-l2-20261127은 검증 완료 후 정리하며 builder/복원·smoke 컨테이너는 각 finally에서 제거했다. 다음 작업은 사용자 운영 피드백 처리이고 자동 reset/유료시험/재배포는 하지 않는다. 아래 미배포 표현은 이전 시점 기록이다.


## 최신: UI-L2 관리자 순차 인증 완료 (2026-11-27, 운영 미반영)

사용자의 후속 요청으로 `/admin/login`은 ID/비밀번호 서버 확인→TOTP→관리 화면 순서다. 미완료 challenge는 session이 아니며5분 일회용/HttpOnly·Strict cookie·client IP/UA binding·공유 실패 제한/생성 상한을 적용한다. 원장은 API_SPEC/SECURITY_SPEC/WEB_UI_SPEC UI-L2, 단일 API 메모리 선택은 DECISIONS UI-L2-01이다. 이전 UI-L 경로 분리·계정/설정/DB/기존 session/사용자·게스트·legacy 로그인 계약을 보존했다.

인증45 포함 API283통과/실DB17skip·Web40·타입/build·범위 lint/형식, 실제 Nest HTTP(메모리 저장소) 및 N11 188캡처/187디자인 상태 위반0 통과. 상세 결과/실DB·실기기·운영 미검증은 TEST_PLAN UI-L2를 읽는다. tmp/ui-l2-checks는 임시 HTTP 시험 helper/비밀값 없는 결과이며 실제 자격증명이 아니다. 서버/브라우저는 종료했다.

UI-L부터 이어진 미커밋 소스/문서를 보존한다. 운영은 UI-FD Web40036a0/API d1d7dd1이며 UI-L/L2는 미배포. 다음 작업은 사용자 피드백 또는 명시 배포 요청이다. **이번에는 API/Web 모두 갱신**해야 하며 DB migration·설정 초기화는 없다. 새 baseline/백업/보존·순차 로그인 검증 계약을 만들고 이전 Web-only one-off 배포 helper를 그대로 재사용하지 않는다. API 재시작 시 미완료 challenge만 유실되어 처음부터 인증하고, 이미 발급된 DB session은 유지된다.

## 최신: UI-L 로그인 경로 분리 완료 (2026-11-27, 운영 미반영)

사용자가 승인한 `/` 사용자 로그인·`/admin/login` 관리자 로그인·`/admin` 관리 화면을 로컬 구현·검증했다. 메인 관리자 탭/링크 제거, 관리자 중앙 카드/noindex, 세션 확인 중 숨김·역할별 이동·관리자 로그인/로그아웃/뒤로가기 처리를 포함한다. 기존 소개/게스트 체험·계정/데이터/설정/API·TOTP/권한은 보존했다. 세부 동작 WEB_UI_SPEC UI-L, 작업 범위 IMPLEMENTATION_PLAN UI-L, 검증 TEST_PLAN UI-L을 읽는다.

시작 HEAD3f50732 이후 제품5파일(새 route2개)·시험3파일·관련 문서의 미커밋 변경을 보존한다. Web40시험/typecheck/build·범위 lint/형식·N11 178캡처/177디자인 검사 위반0·역할 경계/기존 Provider 회귀 통과. 실DB/운영 로그인·실기기 인수는 재실행하지 않았다. 운영은 UI-FD Web40036a0/API d1d7dd1이며 새 관리자 URL은 아직 운영에 반영되지 않았다. 다음 작업은 사용자 피드백 또는 명시 배포 요청이다. 배포 시 새 baseline/도구 범위와 백업·보존·새 URL/역할별 검증을 적용하고 과거 one-off 스크립트를 그대로 실행하지 않는다.

## 최신: UI-FD Provider 버튼 운영 배포 완료 (2026-11-27)

사용자 요청으로 Web 제품40036a0a00ad50b95ffc64d1926b2dceff4f070d을 기존 운영에 배포했다. 취소 공통 스타일·모델 상태 동일 폭 적용, API/DB container·28migration·기존 데이터/설정/키/첨부 유지. 사전 backup-20261127T000646Z-c65eef13/33테이블 격리복구 및4서비스healthy·실제HTTPS/내부TLS·배포UI176캡처 검증 완료. 기록/한계는 TEST_PLAN UI-FD, 명령은 DEPLOYMENT_RUNBOOK UI-FD를 읽는다.

서버 tmp/ui-f-deploy-20261127의 private state·검증 결과와 data/backups 세트·modelnaru-ui-f-rollback-web:20261127은 보존한다. /tmp/modelnaru-ui-deploy-f-20261127·builder/격리복원 컨테이너는 정리했다. Web 이미지 제품release는40036a0이며 서버/로컬 문서와 verify의 내부TLS 보완은 별도 기록 커밋으로 동기화한다. 다음 작업은 사용자 후속 피드백 처리다. 일회용 배포 helper는 baseline/폴더를 검토 없이 재실행하지 않는다. 아래 UI-F 미반영 표현은 이전 단계 기록이다.

## 최신: UI-F Provider 버튼 후속 보완 완료 (2026-11-27)

사용자 피드백2건을 로컬 수정·검증했다. 내장/커스텀 Provider 취소 quiet-button 적용, 모델 상태 버튼 최소 폭96px 통일이다. 저장/API/DB/설정/의존성 변경 없음. Web typecheck/build·범위 lint/형식·N11 브라우저176캡처/175디자인 검사 위반0 및 상태 전환/취소 검증 완료. 정확한 계약은 IMPLEMENTATION_PLAN UI-F, 결과는 TEST_PLAN UI-F, 동작은 WEB_UI_SPEC UI-F를 따른다.

시작 HEAD7cd76e9 이후 이번 제품3파일·N11 harness·문서5개의 미커밋 변경을 보존한다. 운영은 이전 UI-D 제품d1d7dd1이며 이번 UI-F는 미배포다. 다음 작업은 사용자 피드백 또는 명시 배포 요청 처리다. 이전 배포용 one-off scripts/deploy-ui.py의 baseline/임시 경로를 그대로 재사용하지 않는다. 새 배포 요청에는 기존 데이터/설정 보존·사전 백업·사후 검증을 적용한다.

## 최신: UI-D 개선 운영 배포 완료 (2026-11-27)

사용자 승인으로 UI-R/UI-A 제품d1d7dd1을 mihoservice_server의 /home/totquf4171/modelnaru-git·project modelnaru-git·https://chat.mihoservice.xyz에 배포했다. 기존28migration·DB container·원래 데이터/설정/키/첨부를 유지했고, 사전 backup-20261126T230444Z-da1a3bc2/격리복원과 사후4서비스healthy·HTTPS200·무료API·실제UI16캡처 검증을 통과했다. 임시 fixture·자격증명·builder/복원 컨테이너/코드 전송 폴더는 정리했다.

첫 다음 작업은 사용자 운영 피드백 처리다. 현재 원장은 TEST_PLAN UI-D(근거/한계), DEPLOYMENT_RUNBOOK UI-D(명령/복구/중단), IMPLEMENTATION_STATUS다. 서버 tmp/ui-deploy-20261127/state.json과 modelnaru-ui-rollback-{api,web,migrate,admin-tool}:20261127 및 백업 세트는 보존한다. 새 DB migration·설정 초기화·유료 실키 시험은 자동 수행하지 않는다. 아래 미커밋/미배포 문구는 과거 상태이며 제품 코드는d1d7dd1로 고정했고 배포 완료 문서는 별도 기록 커밋으로 동기화한다.

## 최신: UI-A 전체 디자인 시스템 점검 완료 (2026-11-27)

현행 시각 기준은 DESIGN_SYSTEM.md, 화면 동작은 WEB_UI_SPEC UI-A, 수정 범위는 IMPLEMENTATION_PLAN UI-A, 검증 근거/한계는 TEST_PLAN UI-A를 읽는다. 로그인·게스트·대화·비교·관리자의 글자/제목·44px 영역·경계/대비·모서리·label·공통 아이콘·매트 표면을 정리했다. 좁은 모델 메뉴와 양쪽 패널/긴 제목의 조작 겹침, reduced-motion도 수정했다. 요청/저장 로직·API/DB·운영 설정은 이전 UI-R 상태 그대로다.

Web40시험·typecheck/build·전체 lint, 브라우저283캡처/282자동 디자인 검사 상태의 불일치0건을 확인했다. 자세한 재현 명령과 excluded/실기기 한계는 TEST_PLAN UI-A를 따른다. 시작 snapshot은 ignored tmp/design-system-audit/before이며 이전 미커밋 UI-R 변경을 보존했다. 이번 작업도 커밋·운영 배포하지 않았다. 첫 다음 작업은 사용자 피드백 처리 또는 명시 배포 요청이다. 배포 시 기존 데이터/설정 백업·업데이트·사후검증 절차를 적용하며 새 migration/키 초기화/유료 호출을 자동 실행하지 않는다.

## 최신: UI/UX 디자인 시스템·추론 조절 개선 완료 (2026-11-27)

현행 UI 기준은 DESIGN_SYSTEM.md, 구현 계약은 IMPLEMENTATION_PLAN UI-R, 요청·보존 정책은 AI_INTEGRATION_SPEC UI-R, 검증 결과는 TEST_PLAN UI-R이다. 비교 아이콘/짧은 사용자 말풍선/모델 오른쪽 추론 게이지/관리자 허용 폼 제거를 완료했다. 커스텀은 대화·모델별 작업공간 메모리, 디폴트 변경은 기존 revision PATCH, 비교 설정은 해당 요청에만 적용한다. 기존 reasoning_config/API/DB·migration·dependency·운영 설정은 유지했다.

작업 시작 HEADabc97b8 이후 소스/문서 변경은 아직 커밋·운영 배포하지 않았다. API279/Web40시험과 실제 브라우저200캡처, 타입/빌드/lint가 통과했고 전용 DB/볼륨/SSH tunnel/임시 접속정보를 제거했다. 첫 다음 작업은 사용자 UI 피드백 처리 또는 명시 배포 요청이다. 기존 운영 R4는4서비스healthy로 유지되며 현재 변경에 새 migration은 없다. 배포 요청이 오면 기존 백업·업데이트·정상 동작 검증 절차를 따른다. 실키 유료 호출/새 초기화는 자동 실행하지 않는다.

## 최신: R4 운영 배포 완료 (2026-11-27)

사용자 요청에 따라 기존 modelnaru-git 운영에 제품da34e33/migration28 배포·백업/복원·보존 대조·4서비스health·공개HTTPS/무료핵심기능검증을 완료했다. TEST_PLAN 최신 절이 배포 중 checksum/Compose 의존성 보완·backup/rollback/검증 한계의 원장이다. 원래 데이터/설정/DB 컨테이너를 유지했고 정상 새 사용자 활동도 보존했다. 첫 다음 작업은 사용자 운영 피드백 처리다. 재배포/초기화/실키 유료호출/예약활성화를 자동 실행하지 않는다. 아래 미반영/미승인 문구는 이전 이력이다.

## 최신 인계: R4 구현·순차 검증 종료 (2026-11-27)

R4-00~09(02M/03I 포함) 전체 구현·필수 검증·문서 인계·임시자원 정리를 완료했다. 종합349자동시험, Linux backup6단위·28migration/33테이블 실제복구·queued대기중백업거부, Linux config symlink 보호, 비교/대화/관리자196브라우저캡처가 통과했다. 기존 migration21개·의존성/config예제와 운영 데이터·설정 보존. 정확한 결과/환경한계는 TEST_PLAN R4-08/09, 현황은 IMPLEMENTATION_STATUS가 원장이다.

첫 다음 작업: 사용자 후속 피드백 또는 명시 배포 요청의 범위를 확인한다. 현재 작업 트리에 구현/문서 변경이 있으며 커밋/운영 반영은 하지 않았다. 배포 요청 시 새 설치·reset을 사용하지 말고 README와 DEPLOYMENT_RUNBOOK의 R4 최종 업데이트·복구 인계를 따른다. 운영 timer/실키 유료 호출은 승인되지 않았다. 별도 시험 DB/컨테이너/볼륨/네트워크/SSH tunnel·서버임시root는 남아 있지 않다.

사용자는 전체 R4 순차 구현을 승인했다. 각 단계 검증 종료 후 다음 단계에 착수하며 기존 작업 트리·데이터·설정을 보존한다. 운영 배포·초기화·실키 유료 호출은 범위 밖이다. mihoservice_server의 별도 임시 자원 검증 승인은 유지되며 실제 설정/키를 전송하지 않는다. DB 시험은 별도 PostgreSQL+loopback SSH tunnel을 사용한다. HTTP harness는 dist/main.js를 실행하므로 API build 종료 후 시험을 시작한다. 현재 계약은 IMPLEMENTATION_PLAN 상단, 진행 상태는 IMPLEMENTATION_STATUS R4, 결과는 TEST_PLAN이 원장이다. 아래 계획만 허용 기록은 이전 시점의 이력이다.

## 이전 인계: R4 계획 정리 (2026-11-26)

사용자는 우선순위 개선 **1~4·6·9**와 관리자 Provider 이름/API 키 수정·삭제, OpenAI 호환/커스텀 등을 포함한 모델 추론량 설정, 사용자 메시지 복사 버튼을 **박스 밖 하단 우측**으로 이동하는 요구를 선택했다. 후속 답변은 **계획 정리부터**이므로 구현을 시작하지 않는다.

- 먼저 [REFACTOR_V4.md](./REFACTOR_V4.md)를 읽는다. 현재 코드 조사·요구 13개 추적·제안·미결정·검증 기준과 사용자 이미지 링크가 있다.
- 실행 순서는 IMPLEMENTATION_PLAN의 R4, 상태는 IMPLEMENTATION_STATUS의 R4가 원장이다. 현재는 R4-P 문서화만 완료했고 기능 구현/검증/배포는 미착수다.
- 기준 HEAD `674dfafdadab890dacc2f1a1a1e867a57ffc97bc`, 시작 시 clean. 이번 문서·원본 이미지 변경을 보존한다. 실제 서버는 재접속하지 않았고 아래 운영 상태는 11-05 기록이다.
- 발견: 현재 Provider DELETE는 비활성화, 내장 apiKey PATCH는 커스텀 경로로 분기, 추론 정책은 모델명/profile 의존. UI만 붙이거나 모든 호환 서버에 동일 추론 옵션을 보내는 방식으로 해결하지 않는다.
- 첫 다음 작업: 사용자 계획 피드백 반영. 구현 요청이 오면 R4-00부터 기준선/현재 문서를 정리하고 각 D 단계에서 API/DB·정확한 수정/생성 파일·검증 계약을 확정한 뒤 I/V로 진행한다. 코드 후보 목록은 현재 편집 허가가 아니다.
- CRUD 후속 요구 반영: REFACTOR_V4는 13개 요구로 확대됐다. 커스텀 Provider **전체 모델(자동 조회 포함)** CRUD와 내장/커스텀 모델 목록 부분 문자열 필터, 대화별 공통 이미지 토큰 해석/모델 토큰 UI 제거·checkbox 직접 설정, 사용자 메시지 수정·삭제·복사 하단 아이콘을 포함한다. source=manual로 범위를 줄이지 않는다. R4-02M/03I/04 계약을 읽는다.
- 파일 관리 확장은 추후 RAG로 보류, 분기 이름/삭제 관리·사용자 계정 관리 확장은 제외한다. 기존 두 모델 비교는 유지한다. 메시지 수정·삭제의 후속 문맥/공유 첨부/요약 처리와 이미지 공통값의 이행은 아직 기술 계약 확정 전이다.
- 기존 사용자·대화·키·관리자 설정 보존. 과거 초기화/유료 호출 승인을 재사용하지 않으며 이번에는 비밀값 열람·외부 호출·운영 변경이 없다. 복사 위치 요구는 이미 확정됐으므로 다시 위치 선택을 묻지 않는다.

## 템플릿 헤더 버튼 순서 정정 (2026-11-05)

사용자 정정에 따라 새 템플릿을 왼쪽, 새로고침을 오른쪽에 배치했다. 이전 반대 순서 기록보다 이 결정이 우선한다. 제품3677af6 운영 Web 반영 완료. 동작·비활성 조건·카드 버튼과 API/DB/설정은 보존했다. Linux build/타입 검사·health·외부 HTTPS 및 배포 번들 버튼 순서 검증 통과. 다음 작업은 사용자 실제 계정 테스트 피드백 처리이며, 아래 미반영 표기는 당시 기록이다. 상세 결과는 TEST_PLAN 최신 절을 따른다.

## 템플릿 카드·대화 버튼 운영 적용 (2026-11-05)

운영 Web 제품594a013에 관리자 템플릿 카드/상태 toggle과 대화 버튼 시안 배치를 함께 적용했다. API/DB 및 설정 보존,4서비스 healthy, 외부 HTTPS smoke 통과. 다음 작업은 사용자의 실제 계정 테스트 피드백 처리다. 아래 로컬 미반영 기록은 역사다. 상세 image/복구/검증은 TEST_PLAN 최신 절 참조.

## 대화 버튼 배치 로컬 완료 (2026-11-05)

사용자가 시안을 승인하여 대화 버튼 배치를 실제 제품에 로컬 적용했다. 사용자 복사는 첨부/상태 뒤 박스 우측 하단, AI 복사는 오른쪽·탐색/순번/재생성은 아래 줄 오른쪽 그룹. 이전 관리자 템플릿 카드 변경도 보존했다. 두 작업 모두 로컬 검증 완료/운영 미반영이며 운영 Web은 ccb10da다. 다음 작업은 피드백 또는 명시 배포 요청 처리이고 시안 재확인은 필요 없다.

## 대화 버튼 배치 시안 (2026-11-05, 제품 미적용)

현재 두 범위를 구분한다. 관리자 템플릿 목록 카드/활성 toggle은 로컬 구현·검증 완료이며 운영 미반영. 사용자·AI 복사/탐색 버튼 위치는 사용자가 적용 전 시안을 요구하여 design/refactor-v3/message-actions-preview.html과 다크/라이트 PNG만 만들었다. 제품 메시지 CSS는 이번 버튼 요청으로 변경하지 않았다. 다음 첫 작업은 시안에 대한 사용자 결정 후 구현이며 추측 적용하지 않는다.

## 템플릿 목록 카드 관리 보완 (2026-11-05)

템플릿 목록을 사용자 관리와 같은 카드형으로 맞춘 로컬 변경이 있다. user-row/account-status/row-actions/danger-button 재사용, 활성 초록색·비활성화/활성화 toggle·우측 버튼·빨간 삭제 적용. 상단 새로고침 왼쪽/새 템플릿 오른쪽 유지. 기존 PUT version 계약 재사용, 토글 중 편집 초안 보존. 운영은 Web ccb10da 그대로이며 이번 변경은 미배포다. 다음 작업은 사용자 피드백 또는 명시 배포 요청 처리다.

## 최신: R3 UI 후속 운영 배포 완료 (2026-11-05)

운영 Web 제품 ccb10da(A안·템플릿 문구/관리자 버튼/아이콘/직접 적용·미리보기 토글)를 적용했다. API는 a087c3f 그대로, DB/migration 변경 없음.4서비스 healthy, API/DB container 및 config/secrets/.runtime.env hash 보존. 외부 HTTPS 로그인/새 CSS·문구 번들/비인증 API401 통과. 실제 계정·휴대폰의 후속 인수는 TEST_PLAN R3 UI 후속 운영 체크리스트를 따른다. 아래 로컬 미반영·배포 대기 표기는 당시 기록이다. 복구 Web 태그와 실행 근거는 TEST_PLAN 최신 절 참조.

## 템플릿 적용·미리보기 보완 (2026-11-05)

템플릿 선택 UI의 적용 버튼을 하단 닫기와 같은 줄 오른쪽으로 이동하고 적용으로 변경했다. 미리보기는 선택적으로 펼치기/접기 가능하다. 직접 적용 시 내부 preview token을 취득하며 미지원 제외 확인은 유지한다. A안과 앞선 템플릿 UI 변경을 포함한 로컬 작업 트리를 보존한다. 운영은 a087c3f 유지. 다음 작업은 후속 피드백 또는 명시 배포 요청 처리다.

## R3 A안 적용 (2026-11-05)

사용자가 A안을 선택하여 실제 메시지 CSS에 적용했다. AI는 가용 폭100%/무배경·무테두리, 사용자만 약한 배경을 적용했다. 앞선 템플릿 문구/버튼/아이콘 수정도 작업 트리에 유지했다. 운영은 a087c3f 유지, 이번 후속 변경은 로컬이다. 다음 작업은 사용자 후속 피드백 또는 명시 배포 요청 처리이며 디자인 선택을 다시 묻지 않는다. 검증은 TEST_PLAN 최신 절을 따른다.

## 최신: 템플릿 UI 후속 완료·대화 디자인 선택 대기 (2026-11-05)

운영 제품 a087c3f는 유지한다. 로컬 미커밋 변경은 문구/설명·관리자 버튼 위치와 스타일·채팅 템플릿 아이콘 및 검증 문서/시안이다. TEST_PLAN UI 후속 절 참조. 다음 첫 작업은 사용자가 선택한 A/B/C 디자인을 WEB_UI_SPEC에 확정한 뒤 실제 대화 메시지 CSS에 적용/검증하는 것이다. 이번에는 메시지 폭·좌우 배치를 제품에 바꾸지 않았으며 사용자가 시안을 먼저 정하자고 요청했다. HTML 비교 도구와 PNG는 design/refactor-v3에 있다. 사용자의 미선택을 임의 선택으로 처리하지 않는다.

## 최신: R3 운영 반영 완료 (2026-11-05)

제품 a087c3f의 API/Web과 migration0021을 운영에 적용했다. 설정·비밀값 hash 및 DB container 보존,4서비스 healthy. 실행 근거/복구 image/최초 권한 오류와 해결은 TEST_PLAN 최신 운영 절을 따른다. 다음 첫 작업은 실제 계정/모델·모바일의 R3 운영 사용자 인수 체크리스트 수행 또는 사용자 후속 피드백 처리다. 유료 Provider 호출은 미실행이다. 기존 데이터 초기화/비밀값 출력은 하지 않는다. 아래 로컬 배포 대기는 역사다.


## 최신: R3 로컬 구현·검증 완료 (2026-11-05)

사용자가 계획 이후 순차 구현을 요청하여 R3-A~G를 수행했다. 요구 추적은 REFACTOR_V3, 순서는 IMPLEMENTATION_PLAN, 상태는 IMPLEMENTATION_STATUS, 실제 시험은 TEST_PLAN 최상단을 따른다. Q1~Q4 재질문 불필요. 명시 출력값 적용, 관리자 템플릿/사용자·게스트 적용, 복사 아이콘, 동일 질문 답변 한 박스, 사용자 오른쪽/AI 왼쪽을 구현했다.

기준 HEAD b0d6b75 위의 미커밋 코드·문서·이미지를 보존한다. 다음 첫 작업은 사용자 후속 피드백 처리 또는 명시 요청 시 commit/배포다. 운영 반영은 아직 안 했으며 API+Web 및 추가형 migration0021이 필요하다. 과거 Web-only 배포/초기화/유료 호출 승인을 재사용하지 않는다. 실제 Provider 인증 호출, Linux Docker 배포, 실기기 터치는 미검증이다. 이전 OUTPUT-8192 공통 상한 기록은 역사이며 새 정책은 AI_INTEGRATION_SPEC R3-OUTPUT가 우선한다. 보존 대상은 기존 사용자·관리자 설정·Provider 키·대화·branch·첨부다.

## 최신: OUTPUT-8192 운영 적용 완료 (2026-11-04)

제품28a869e 운영 API 반영 완료. 기본 출력/공통 상한8192, 기존 명시4096 등 작은 개별·모델 한도는 유지한다. 실제 컨테이너 계산4건 및 공인 HTTPS health 검증 완료. DB/config/사용자 설정/Web 보존, 유료 호출 없음. TEST_PLAN OUTPUT-8192 운영 검증 절에 image와 rollback 기록. 아래 배포 대기는 과거 기록이며 실패 trace 진단 보완은 여전히 미구현이다.


## 최신: OUTPUT-8192 로컬 완료 (2026-11-04)

기본 출력4096→8192 및 공통 상한 변경, 검증 근거 TEST_PLAN 최신 절. 운영은 이번에 변경하지 않았다. 배포 시 API 변경이므로 과거 Web-only 업데이트를 그대로 쓰지 말고 활성 job과 API 재시작 영향을 확인한다. DB/config/사용자 설정 보존, 유료 시험 미승인. 실패 로그 진단 보완은 미구현이다.


## 최신: UI-J 운영 적용 완료 (2026-10-02)

운영 Web 제품8159953. 공인 HTTPS 로그인 소개/카드 좌표 고정 검증 완료. 아래 UI-J 배포 대기는 당시 기록이다. 배포 image·rollback 태그·검증 범위는 TEST_PLAN 최신 절. 다음 사용자 피드백에 따라 기존 데이터와 관리자 설정 보존.


## 최신: UI-J 로컬 완료·배포 대기 (2026-10-02)

운영 UI-I 제품200a171 유지. UI-J는 styles.css와 n11-browser.mjs 및 관련 문서만 수정, 로그인 소개/카드 상단을 고정한다. WEB_UI_SPEC/IMPLEMENTATION_PLAN UI-J 계약과 TEST_PLAN 최신 검증 참조. 운영 반영 시 기존 데이터/관리자/API/DB 보존 Web-only 절차 적용.


## 최신: UI-I 운영 적용 완료 (2026-10-02)

운영 Web 제품200a171, 공인 HTTPS·배포 CSS 검증 완료. 아래 UI-I 미반영은 당시 기록이다. 실제 모바일 후속 피드백에 대응하며 기존 사용자 데이터와 관리자 설정 보존. image·복구 태그·시험 범위는 TEST_PLAN 최신 절.


## 최신: UI-I 로컬 완료·운영 미반영 (2026-10-02)

운영은 UI-H 제품2b544e5다. UI-I 사용자 모바일 피드백을 반영했으며 범위 WEB_UI_SPEC/IMPLEMENTATION_PLAN UI-I, 증거 TEST_PLAN 최신 절. 테마 변경은 대화 목록 내부, 모델 별이 개인 즐겨찾기 toggle, 입력 전체 면으로 focus 표시. 로컬 검증 완료, 실제 Android 키보드 및 운영 검증은 별도. 다음 요청에 따라 기존 데이터/관리자/API/DB 보존 업데이트한다.


## 최신: UI-H 운영 적용 완료 (2026-10-02)

운영 Web 제품2b544e5, 배포/공인 HTTPS 검증 완료. 아래 UI-H 배포 대기는 당시 기록이다. TEST_PLAN 최신 절에 image·시험 범위·복구 태그 기록. 다음 작업은 사용자 피드백이며 기존 데이터와 관리자 설정을 보존한다.


## 최신: UI-H 로컬 완료·배포 대기 (2026-10-02)

운영은 이전 UI-G 제품99d0940이다. UI-H 변경은 로컬 미커밋 상태이며 WEB_UI_SPEC UI-H/IMPLEMENTATION_PLAN UI-H가 범위, TEST_PLAN 최상단이 검증 근거다. 보내기/중지 아이콘·사용자 로그인 높이·/guest 포트폴리오5절을 구현했다. 정적 가상 화면으로 설명하며 실제 관리자 데이터나 기능은 공개하지 않는다. 사용자 시각 확인 뒤 운영 요청이 있으면 기존 Git Web-only 업데이트 절차로 데이터/관리자/API/DB를 보존한다. 과거 초기화·유료 호출 승인을 재사용하지 않는다.


## 최신: UI-G 운영 반영 완료 (2026-10-02)

99d0940의 Web을 운영에 적용했다. 아래 UI-G 로컬 미반영은 당시 기록이다. TEST_PLAN 최신 절이 image·검증·보존 근거다. 사용자 화면 확인 후 필요하면 후속 수정한다. 운영 데이터/관리자 설정은 보존하며 과거 초기화 승인을 재사용하지 않는다.


## UI-G 로컬 완료·운영 미반영 (2026-10-02 최신)

최신 로컬 변경은 WEB_UI_SPEC UI-G, 작업 범위는 IMPLEMENTATION_PLAN UI-G, 검증은 TEST_PLAN 최신 절이다. 재생성은 아이콘만 유지하며44px 버튼/20px SVG, 버튼 역할별 색상, 독립 /guest, 현재 모노그램 탭/홈 화면 아이콘을 적용했다. 이전 관리자 사용법 README/실행서 수정도 미커밋 상태로 보존했다. 새 의존성/API/DB 변경 없음. 코드·문서 로컬 완료, commit/push/운영 반영은 이번 작업에서 수행하지 않았다.

다음 작업은 사용자 시각 인수 또는 요청된 업데이트다. 배포 시 기존 운영 데이터·관리자 설정을 보존하고 과거 초기화 승인을 재사용하지 않는다. 관리자 ID는 사용자가 이후 변경했으므로 아래 초기 admin 안내를 현재 ID로 단정하지 않는다. 이전 설치 삭제 여부는 이번에 재확인하지 않았다.


## Git 운영 전환 완료·최종 old 삭제 대기 (2026-10-02 최신)

현재 운영 root /home/totquf4171/modelnaru-git, project modelnaru-git, branch codex/refactor-v2. GitHub push/서버 clone·Linux build·새 DB와 관리자 비밀번호/TOTP·공인 HTTPS/login/무료 생성·SSE·취소 인수 완료. 제품 build commit5bfe5db, 결과 문서 후속 commit은 별도다. 실제 상태/증거는 TEST_PLAN 최신 절과 서버 deployment-state.json을 따른다. 이전 archive 설치는 현재 운영이 아니다.

관리자 ID admin이며 새 password/TOTP는 서버 secrets/bootstrap-admin.json0600에서 사용자 본인이 확인한다. 기존 관리자 정보는 더 이상 새 설치에 적용되지 않는다. 기존 사용자/Provider/대화/첨부는 이전하지 않았고 새 설치의 시험 데이터도 제거했다. 승인된 외부 유료 호출은0이며 이후에도 과거 승인 재사용 금지.

마지막 작업은 서버 터미널의 sudo python3 /home/totquf4171/modelnaru-git/scripts/cleanup-legacy-modelnaru.py --execute. dry-run/구문/새 healthy/경로 검사는 완료했지만 사용자 sudo 비밀번호가 필요해 old 실제 삭제는 대기다. 이 명령은 old2개 설치·N04 데이터/자원만 지우며 새 root와 host HTTPS/SSH/다른 서비스는 보존한다. 사용자 실행 결과 뒤 읽기 전용으로 old0/new healthy를 재확인하고 GIT-RESET을 완료로 기록한다. 이미 삭제했다고 주장하지 않는다. 최신 사용자 요청이 과거 N14/UI-F의 보존-only 조건을 이번 한정 범위에서 대체한다.


## Git 재설치 진행 중 (2026-10-02 최신)

사용자가 기존 운영 데이터·이전 ModelNaru 백업·관리자 자격증명까지 모두 초기화하고 Git 브랜치로 새 설치를 요청했다. IMPLEMENTATION_PLAN.md GIT-RESET이 이번 계약이며 과거 보존-only 제약을 해당 ModelNaru 범위에서 대체한다. 브랜치 codex/refactor-v2, 새 root /home/totquf4171/modelnaru-git, project modelnaru-git. 아직 완료 아님. 기존 root2곳과 N04 전용 DB는 새 배포 검증 후 제거 대상, host HTTPS/SSH/다른 서비스는 보존한다.


## UI-F 로컬 개선 완료·다음 작업 (2026-10-02 최신)

UI-F0~F6를 메인이 순차 구현·검증했다. F01~F11 동작 원장은 WEB_UI_SPEC.md UI-F, 실행 증거는 TEST_PLAN.md의 최신 UI-F 완료 절이다. 기존 사용자 변경 위에 Web7개 제품 파일·기존 browser2개만 수정했으며 API/DB/인증 정책·의존성·배포 파일은 변경하지 않았다. Web31개·typecheck/build·tmp 제외 소스 lint와 Edge 채팅56/관리자124개 캡처 검증 통과. 전체 pnpm lint는 기존 tmp/n13/gateway-pro-discovery.mjs의 typed-lint 파서 오류로 실패했으며 설정을 완화하지 않았다.

사용자 검토용 `tmp/ui-feedback/review.html`, 대표 `n10/dark-1440-settings.png`, `n11/dark-1440-Provider.png`를 준비했다. F11 원본 왼쪽 이동은 수정 전 로컬 Edge에서 미재현; 명시 modal 위치와 경계 회귀를 보완했으며 제보 환경의 해결을 단정하지 않는다. 실제 모바일 가상 키보드/음성·Safari/Firefox 재검증과 사용자 최종 디자인 인수는 별도다.

다음 메인은 사용자 시각 피드백을 받고 필요한 UI만 기존 UI-F 파일 계약 안에서 수정한다. 운영 반영 요청을 받으면 최신 운영 데이터·Provider·관리자 설정을 보존하는 별도 업데이트 계약을 먼저 수립한다. N14 빈 DB 전환 스크립트 재실행·데이터 초기화·소진된 유료 호출 승인 재사용 금지. 이번에는 운영 접속/변경/유료 호출0회다.

## UI-F 착수 전 인계 (2026-10-02 당시 기록)

사용자 이미지6장을 모두 읽고 작업 계약을 작성했다. 다음 메인은 [UI_FEEDBACK_HANDOFF.md](./UI_FEEDBACK_HANDOFF.md) 전체와 WEB_UI_SPEC.md UI-F를 읽고 IMPLEMENTATION_PLAN.md UI-F0부터 순차 진행한다. 요구 원본은 design/ui-feedback/1.jpg~6.jpg. UI-F 문서화만 완료, 코드 구현/브라우저 검증/운영 반영은 미실행이다. 실행 상태는 IMPLEMENTATION_STATUS.md를 따른다.

N14는 아래 기록대로 이미 완료됐다. 이번은 새 운영 UI 보완이며 서버 전환을 다시 하는 작업이 아니다. 제품/운영 데이터·인증/TOTP·API/DB·Provider 예산을 보존한다. 특히 설정1024px 경계 전환, 자동 제목 PATCH 보존, 이미지 예산 null 처리의 기존 검증을 유지한다. 첫 실행은 UI-F0의 로컬 기준선/화면 재현이며 운영 배포·유료 호출·데이터 초기화는 포함하지 않는다.

## N14 운영 전환 완료·현재 운영 계약 (2026-10-02 최신)

N00~N14 완료. 실제 운영은 https://chat.mihoservice.xyz, root /home/totquf4171/modelnaru-v2-20261002, Compose project modelnaru-v2, loopback32432, config2·migration20·API/Web/Gateway/PostgreSQL4개 healthy다. 기존 /home/totquf4171/modelnaru와5개 컨테이너/DB/uploads/config/secrets/image는 rollback용으로 중지·보존했다. 전환 중 자체 WAN 재접속 timeout으로 실제 rollback을 검증한 후 재전환 성공했다. 상세 증거는 TEST_PLAN 최상단, 운영/복구 명령은 README/DEPLOYMENT_RUNBOOK 최신 N14 절을 따른다. 아래 N14 미실행/대기 기록은 당시 snapshot이다.

관리자 ID/hash/TOTP는 서버 내부에서 그대로 보존했으며 노출하지 않았다. 새 일반 사용자/Provider/대화/첨부는0개인 빈 설치이고 기존 사용자/키/대화를 이전하지 않았다. 관리자가 새 Provider/사용자를 등록한다. N14 smoke는 생성한 임시 계정/정확한 private IP의 무료 mock7개만 사용했고 모두 제거했다. 새 유료 호출0, 기존 N13 승인 모두 소진. 실제 Provider 추가 호출은 별도 승인 없이 하지 않는다.

다음 작업은 사용자 운영 피드백 또는 요청된 후속 변경이다. 운영 명령은 반드시 새 root에서 실행한다. 현재 서버 소스는162개 파일 archive이며 Git checkout이 아니다. 기준 HEAD9926625 + 미커밋 작업을 archive SHA256 0064c7d0092d97cc6c7b435986b8dc5dcd703bc88544cf1217ee41ed70864312로 식별하며 PC tmp/n14에 파일별hash/전환원장/이미지 식별·외부검증 증거가 있다. Compose override의 name:modelnaru-v2와 외부 frontend network·자원 제한을 보존한다. scripts/deploy-n14.py는 이미 실행된 일회성 전환 기록으로 재실행하지 않는다. 사용자 데이터가 생긴 이후 이번 빈 DB 전환 승인을 데이터 초기화 승인으로 재사용하지 않는다.


## N13 최종 종료·N14 첫 작업 (2026-10-02 최신)

N13 인수 및 자원 정리 완료. 사용자 sudo 실행 로그를 받고 SSH 읽기 전용으로 소유 containers/networks/images0·시험 root/site/cert/renewal/ACME 제거 및 운영5개 healthy를 재확인했다. 안전 결과 tmp/n13/server-cleanup-result.json을 보존했다. 아래 유지/정리 대기 문구는 당시 snapshot이며 시험 URL/계정/root는 종료됐다. 삭제된 root의 스크립트 실행/계정 재복사/모델 추가 호출을 시도하지 않는다. 두 차례 승인 유료 범위 모두 소진, 추가 호출 새 승인 필요.

다음 메인은 N14를 착수할 수 있다. IMPLEMENTATION_PLAN N14 및 DEPLOYMENT_RUNBOOK을 읽고 실제 운영 /home/totquf4171/modelnaru·project modelnaru·loopback32432, 새 release/image·별도 v2 데이터 경로·기존 config/data/secrets 보존·실패 시 rollback 범위를 먼저 재확인한다. 기존 DB 직접 v2 연결이나 시험 계정/Provider 키의 운영 승격 금지. 실제 운영 전환은 현재까지 수행하지 않았다. 기능/지원 제한은 TEST_PLAN/PROVIDER_CONTRACT_TESTS의 기존 검증 등급을 유지한다.


## N13 종료 인계·N14 준비 조건 (2026-10-02 최신)

N13 필수 기능 인수 통과. 승인된 이미지 추가1회가 색/도형/위치·completed/SSE terminal·known usage1159/631·DB 원장 chat1개/보조0개로 통과했다. 이번 비용 추정 $0.00989, 승인 소진. 기존 모바일/스크린리더 사용자 전 항목 수동 인수와 HTTPS/OCR/제목·회귀 증거를 함께 판정했다. 상세 원장은 TEST_PLAN.md 최상단이다. 이전 미승인/미검증은 당시 기록이다. 추가 실제 호출 금지, 전역 제목 null·유료 모델 disabled 유지.

PC 승인 password/TOTP 복사본·Edge는 정리 완료. 서버 전용 root /tmp/modelnaru-n13-server-naRXQ0 및 소유5 containers/2 networks/2 images·test-chat site/cert는 사용자 sudo 정리 대기다. 검토/구문/state 대조를 마친 scripts/cleanup-n13-server.sh의 서버 복사본에 대해 sudo bash /tmp/modelnaru-n13-server-naRXQ0/cleanup-n13-server.sh /tmp/modelnaru-n13-server-naRXQ0 실행을 요청했다. 안전 증거는 PC tmp/n13/image-retest-result.json/image-retest-safe-audit.json에 보존했으므로 사용자 실행 뒤 정확한 자원0·운영 healthy를 확인하고 문서에 실제 정리 결과를 기록한다. 이미 삭제했다고 주장하지 않는다.

N14 준비 착수 가능, 실제 전환 미실행. 다음 메인은 사용자 정리 결과 반영 후 실제 release 식별과 운영 /home/totquf4171/modelnaru·project modelnaru·loopback32432 및 기존 config/data/secrets 보존 범위를 재확인한다. /srv/modelnaru는 확인 당시 없었다. 운영 전환 명령/초기화·rollback 계획을 구체화한 뒤 N14를 실행한다. N13 시험 계정/DB/키를 운영에 승격하거나 운영 DB를 v2에 직접 붙이지 않는다. 운영 인접서비스/SSH/인증서 보존. 현재 사용자 범위는 N13 두 잔여 항목 마무리이며 N14 실행을 새로 요청한 것은 아니다.


## N13 잔여 두 항목 첫 작업 계약 (2026-10-02 최신)

담당 메인. TEST_PLAN.md 최상단이 이미지 조건·사용자 체크리스트·N14 판정의 최신 근거다. 모델 가격 GET만 재확인했고 추가 생성0회. 이미지 추가1회는 gemini-pro-latest/출력1024/입력 추정1536/예상 $0.01536·새 승인 예산 $0.02로 제안했으며 명시적 새 승인 전 실행/설정 변경 금지다. 승인 후 실제 경로 회귀 범위를 IMPLEMENTATION_PLAN에 먼저 기록하고 정확히1회만 수행·자동 제목 null/자동 재시도 없음·usage/안전 진단·시험 파일 삭제를 검증한다. 모바일·스크린리더 네 항목은 사용자가 설명 후 전부 문제없음 보고와 캡처5개를 제출해 수동 인수 통과했다. 직접 보이는 UI와 음성/첨부/재접속 사용자 보고를 구분한 증거는 TEST_PLAN.md 최신 절을 따른다. 정확한 기기/버전과 양쪽 OS 검증은 주장하지 않는다. 모바일 추가 확인을 반복 요청하지 않는다.

이미지 성공 인수 전 N13 부분 완료·N14 운영 전환 착수 불가. 사용자 모바일 확인은 이미지 유료 재시험 승인이 아니므로 추가 호출0회 유지. N14 요청은 중단됐고 운영 경로/포트/image/자원만 조회해 서비스/DB/설정 변경 없음. 읽기 전용 준비 가능. 결과 반영 허용 문서는 TEST_PLAN.md, IMPLEMENTATION_STATUS.md, HANDOFF.md, IMPLEMENTATION_PLAN.md 및 SPEC_AUDIT.md/PROVIDER_CONTRACT_TESTS.md다. 비밀값/본문 저장·운영 변경·명세 예산 완화 금지. 실제 이미지 실패 또는 사용자 미실행은 미통과/미검증으로 기록하고 추가 호출 금지다. 기존 전용 환경은 이미지 승인/재시험 또는 사용자 종료 지시까지 유지한다.


## 최신 N13 인계 (2026-10-02 서버 HTTPS 후속)

TEST_PLAN.md 최상단이 최신 근거다. 서버 공인 CA HTTPS·실제 로그인, 스캔 PDF 브라우저→Linux OCR→추출문 저장→무료 mock 요청 문맥→SSE 완료→파일 삭제, 실제 gemini-pro-latest 자동 제목64토큰/15초 인수가 통과했다. 이미지1회는 max256 length/CHAT_OUTPUT_LIMIT로 실패했다. 승인된 이미지1+제목1 유료 호출은 소진됐으며 usage 기반 비용 추정 $0.006342≤$0.01(청구서 아님). 추가 유료 호출은 새 모델/예산·횟수 승인 전 금지다. 제품 코드/정책/운영 DB는 미변경이다.

유지 자원: /tmp/modelnaru-n13-server-naRXQ0, Docker 접두사 modelnaru-n13-server-narxq0의 postgres/api/web/gateway/mobile 5개, frontend/backend 2개 network, api/web 2개 image. https://test-chat.mihoservice.xyz는 동일 반응형 Web이며 전용 Nginx site modelnaru-n13-test와 공인 인증서가 연결됐다. 사용자 n13acceptance와 무료 n13-mobile-fixture로 시험 중이며 사용자가 모바일 전반 정상 의견을 보고했다. 기기/브라우저·개별 항목·스크린리더 실행 범위는 추가 확인 대기다. 시험 비밀번호는 서버 private/mobile-credentials.json만 본인이 읽는다. PC 승인 계정 복사본 삭제 완료. 전역 제목 null·유료 모델 disabled를 보존한다. 운영 container/site/volume/키를 사용하지 않는다.

다음 메인: 사용자 실기기 결과 반영·필요 UI 수정, 이미지 실패의 출력/모델 적합성 검토 후 구체적인 추가 호출 조건 승인을 받는다. 기존 gemma 제목 실패·일반 생성/요약/경합/재시작/5분 부하 증거는 재사용한다. 전체 서버 harness 기본 모드나 title-only 재실행 금지(유료 예산 소진); 무료 OCR_ONLY만 추가 검증 가능하다. 자원 정리는 DEPLOYMENT_RUNBOOK.md 최신 N13 절이며 host Nginx/cert 제거는 사용자 sudo가 필요하다. N13 부분 완료·N14 대기다.

## 1. 목적·적용 범위·현재 위치

- 작성일: 2026-09-30. 다음 메인 에이전트와 제한된 하위 작업 담당자가 대화 이력 없이 이어받기 위한 문서다.
- 현재 상태: N00~N12 완료. N12는 격리 Docker/API/PostgreSQL/mock에서 11개 설치·복구·SSE·종료·업데이트 인수를 통과했고 임시 자원을 정리했다. 운영은 미변경이다. 독립 점검 N10-R1/N11-R1은 보완·재검증 완료했다. N09 서버 보완은 API 214개(실DB 6개 포함), N10 공통·채팅 UI는 Web 31개·typecheck/build/lint와 실제 Edge+loopback HTTP fixture·22개 화면 캡처로 검증했다. N11 관리자·진입 UI도 Web 31개·typecheck/build/lint, 실제 Edge HTTP 160건·캡처 61개로 검증했다. 최신 증거는 TEST_PLAN.md N10-R1/N11-R1 보완 완료 절이다. N11 최신 재실행은 HTTP 167건·63개 캡처다. 실제 API+DB+HTTPS 전체 인수, 실제 Provider/OCR·실기기는 N13이며 운영 전환은 수행하지 않았다.
- 다음 작업: N13 부분 완료에서 이어간다. TEST_PLAN.md N13의 실제 Web/API/DB/테스트 HTTPS 결과와 차단·미실행 구분, SPEC_AUDIT.md N13 표, 아래 7H를 읽는다. N14는 대기다.
- 역할: 다음 에이전트는 메인 역할을 이어받는다. code_light는 메인이 구체화한 작은 작업만 수행하며 전체 리팩토링이나 단계 전체를 맡기지 않는다.
- 이 문서는 읽기 경로와 인계 시점의 요약이다. 정책·실행 상태의 별도 원장이 아니다. 최신 상태는 [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md), 작업 계약은 IMPLEMENTATION_PLAN.md, 기능 정책은 아래 원장 문서에서 확인한다.

### N09 재점검 후속 계약

상태: 완료(2026-10-01). 아래는 보완 작업의 범위/보존 조건 기록이다. 오류별 service/controller fixture, 실DB PATCH/충돌·terminal 및 실제 HTTP streaming PATCH/409를 검증했다. 최신 실행 증거·미검증 범위는 TEST_PLAN.md를 따른다.

- 담당: 메인. 기준은 TEST_PLAN.md N09-R1/R2, FILE_PROCESSING_SPEC.md N09, API_SPEC.md N09 및 activeJob 계약이다.
- 수정 허용: apps/api/src/attachments.service.ts, apps/api/src/attachments.controller.ts, apps/api/src/chats.repository.ts, apps/api/test/attachments.service.test.ts, apps/api/test/n09-postgres.test.ts, apps/api/test/providers-custom-http-postgres.test.ts. controller 변경은 연결 독립적인 retry의 불필요한 disconnect signal 전달 제거에 한정한다. 오류 HTTP 매핑 검증에 추가 test 파일이 필요하면 정확한 경로를 계획에 먼저 등록한다.
- 문서: TEST_PLAN.md, IMPLEMENTATION_STATUS.md, IMPLEMENTATION_PLAN.md, HANDOFF.md의 결과·상태·후속 계약을 갱신한다.
- 보존/금지: 원본 처리의 연결 독립성, 소유권/CAS/활성 job 제한을 보존한다. DB schema·의존성·lockfile·Web UI·운영 서버는 변경하지 않는다.
- 완료: 재처리 오류의 안전 code/status 보존, 활성 job 중 title/pin PATCH 성공 및 409 snapshot에 실제 activeJob 포함, terminal 뒤 null을 검증한다. 전체 API 회귀와 영향받는 typecheck/lint를 통과하고 실DB 미실행을 완료로 대체하지 않는다.
- 중단: 환경/계약 충돌은 구체적인 차단 사유로 기록하고 기존 통과 시험을 완화하지 않는다.

### 완료된 UI/API 연결 보완 계약 (2026-10-01 독립 점검 후속)

- 결과: 두 결함 수정 및 Web 31개/typecheck/build/lint, N10/N11 실제 브라우저 fixture 재검증 통과. 이미지 예산은 실제 서버 순수 함수를 UI 저장값으로 검증했다. TEST_PLAN.md 최신 보완 완료 절 참조.

- 담당: 메인. 선행: 현재 N10/N11 구현. 읽기: TEST_PLAN.md 최신 독립 점검, PROVIDER_REGISTRATION_SPEC.md estimate 계약, API_SPEC.md 제목/모델 PATCH, WEB_UI_SPEC.md.
- 코드 수정 허용: apps/web/app/provider-manager.tsx, apps/web/app/chat-workspace.tsx, apps/web/test/n10-browser.mjs, apps/web/test/n11-browser.mjs. 분리된 순수 함수/시험을 생성하려면 정확한 경로를 IMPLEMENTATION_PLAN.md에 먼저 기록한다.
- 목표: 관리자 이미지 토큰 예약값 입력·저장·로드와 실제 서버 한도 일치, 명시 제목 변경에만 title PATCH. 제목을 바꾸지 않은 일반 설정 저장은 자동 제목 상태를 보존한다.
- 보존/금지: 확정 매트 시안·접근성·초안/충돌·Provider 보안 경계 보존. API/DB schema·의존성·lockfile·운영 서버 변경 및 실제 유료 호출 금지.
- 완료: Web 회귀/typecheck/lint와 두 흐름의 payload 검증을 통과한다. fixture는 실제 API의 이미지 null-estimate 실패와 title 필드의 수동 전환 규칙을 반영해야 한다. 실패 저장 시 초안 및 자동 제목 진행 중 일반 설정 저장도 확인한다.
- 문서: TEST_PLAN.md, IMPLEMENTATION_STATUS.md, IMPLEMENTATION_PLAN.md, HANDOFF.md 및 변경에 필요한 WEB_UI_SPEC.md를 함께 갱신한다. 환경/계약 충돌은 차단 근거로 기록하고 기존 시험을 완화하지 않는다.

## 2. 가장 먼저 읽을 순서

1. [AGENTS.md](./AGENTS.md) 전체: 문서 규칙·메인/워커 제한·기존 변경 보존.
2. [DEVELOPMENT_WORKFLOW.md](./DEVELOPMENT_WORKFLOW.md)의 새 버전 문서·작업 인계 기준 및 완료 정의.
3. [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md)의 새 버전 작업 원장: 이 인계 시점에는 N00~N12 완료·N13 부분 완료다. 이어받는 시점에 다시 확인한다.
4. [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) 전체: N00~N14 순서, 단계별 계약, 하위 작업 인계 형식.
5. [SPEC_STATUS.md](./SPEC_STATUS.md)의 2026-09-30 새 버전 현재 판단과 [SPEC_AUDIT.md](./SPEC_AUDIT.md)의 같은 날짜 종합 재점검.
6. [DECISIONS.md](./DECISIONS.md)의 ADR-025~037 및 각 ADR이 대체한 이전 결정을 읽는다.
7. 배정 단계에 해당하는 아래 상세 문서와 실제 코드를 읽는다. 하위 워커에게는 전체 문서 묶음 대신 해당 절·정확한 파일·완료 조건을 전달한다.

### 적용 우선순위와 오래된 내용 주의

- 사용자의 최신 명시적 지시 → 해당 기능의 확정된 새 버전 기준·ADR → 현행 구현 기록 → 초기 계획 순으로 해석한다.
- 같은 날짜의 새 문서라도 확정/제안/미구현/미검증을 구분한다. 문서 상단의 새 버전 계획을 현재 구현 기능으로 오해하지 않는다.
- SPEC_AUDIT.md와 SPEC_STATUS.md의 이전 번호 절에는 초기 MVP 전제가 남아 있다. 현재 판단은 날짜가 표시된 새 버전 절이다.
- WEB_UI_SPEC.md의 기존 7색·검정/흰색 토큰·중앙 설정 모달은 현행 기록이다. 새 버전은 매트 테마·아이리스 보라색·기본 닫힘 오른쪽 설정 패널이다.
- 현행 브라우저 disconnect 취소·Temperature 1.0 기본값은 새 버전의 계속 생성·Provider 기본 파라미터로 바뀐다. 정확한 대체 범위는 CHAT_STATE_SPEC.md와 ADR을 따른다.
- AI 동시성은 현행 config의 사용자당 2개와 새 계약의 주체당 1개가 다르다. 새 job API는 N06에서 주체당 1개·서버 전역 슬롯을 적용했고 N08에서 요약·제목을 연결했다. 배포된 v1/기존 동기 SSE와 구분한다.
- 제목과 지속 생성은 ADR-032/036·CHAT_STATE_SPEC.md N01, Provider 자원·종료·보안·운영은 ADR-033/036과 해당 기준 문서 N02 절, UI 구조·상태는 ADR-034, 최종 시각 기준은 ADR-037·WEB_UI_SPEC.md 상단과 N03을 따른다. ADR-035는 ADR-036으로 대체됐다. 서버 API는 N06~N08 구현·검증했고 새 앱 UI/운영 전환은 후속 단계다.
- 문서 충돌을 발견하면 메인이 원장·ADR을 정렬한다. 워커가 오래된 조항을 골라 계약을 새로 만들지 않는다.

## 3. 전체 문서 지도

이 표는 저장소 root의 구현 참고 Markdown 전체를 다룬다. 실제 정책을 반복 복사하지 않고 문서의 역할·읽을 시점·주의점을 안내한다.

| 문서 | 기준으로 삼을 내용 | 주로 읽는 단계·주의 |
| --- | --- | --- |
| [AGENTS.md](./AGENTS.md) | 문서 색인·갱신 의무·워커 계약·권한 범위 | 모든 작업 시작 전. 기존 사용자 변경 보존 |
| [HANDOFF.md](./HANDOFF.md) | 문서 읽기 순서·인계 snapshot·첫 작업 | 처음 인계받을 때. 실행 상태 원장 아님 |
| [DEVELOPMENT_WORKFLOW.md](./DEVELOPMENT_WORKFLOW.md) | 작성·검증·문서/코드 정렬 절차 | 모든 단계. 최초 MVP 개발 순서와 새 계획 구분 |
| [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) | N00~N14 의존관계·범위·산출물·인계 양식 | 작업 순서의 원장 |
| [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) | 현재 단계·담당·차단·검증 상태 | 실행 상태의 유일 원장. 날짜별 과거 기록과 구분 |
| [SPEC_STATUS.md](./SPEC_STATUS.md) | 확정/미결정과 착수 조건 | N00~N03. 최신 날짜 절 우선 |
| [SPEC_AUDIT.md](./SPEC_AUDIT.md) | AUD-01~15 근거·우선순위·인수 기준 | N00~N02, N13. 결함 발견은 수정 완료가 아님 |
| [DECISIONS.md](./DECISIONS.md) | 결정 이유·대안·대체 관계 | 설계·계약 변경 때. ADR-025~037부터 확인 |
| [README.md](./README.md) | 현행 제품 소개·설치·사용법·문서 진입 | N00, N12~N14. 새 버전 설치 명령은 구현·검증 후 갱신 |
| [REQUIREMENTS.md](./REQUIREMENTS.md) | 역할·제품 범위·새 기능 요구 | N01~N03, N13. 계획을 구현 사실로 읽지 않음 |
| [TECH_STACK_OPTIONS.md](./TECH_STACK_OPTIONS.md) | 기술 선택 근거·대체안 | N02, N04, N12. 대체안 목록이 교체 지시는 아님 |
| [CHAT_STATE_SPEC.md](./CHAT_STATE_SPEC.md) | 작업 수명·소유권·취소·분기·제목·설정 | N01, N06, N08~N10. 새 버전 절이 핵심 동작 원장 |
| [API_SPEC.md](./API_SPEC.md) | 인증·요청/응답·오류·SSE·pagination | N01~N02, N04~N11. N01/N02 job/Provider/제목 API 구현, N09 탐색/설정·첨부 구현/검증 |
| [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) | table·제약·transaction·삭제·migration | N01, N04, N06~N09. 현재 schema와 예정 구조 구분 |
| [AI_INTEGRATION_SPEC.md](./AI_INTEGRATION_SPEC.md) | protocol·event·usage·context·보조 호출 | N01~N02, N05~N08. N05 종료·오류 및 N08 예산/보조 호출 구현 |
| [PROVIDER_REGISTRATION_SPEC.md](./PROVIDER_REGISTRATION_SPEC.md) | 내장·커스텀/로컬 등록·모델·자격증명 | N02, N07, N11. 새 커스텀 범위가 현 고정 URL 정책의 예외 |
| [PROVIDER_CONTRACT_TESTS.md](./PROVIDER_CONTRACT_TESTS.md) | protocol fixture·실통신 증거·지원 수준 | N02, N05, N07, N13. fixture/실제 키·로컬 시험 구분 |
| [SECURITY_SPEC.md](./SECURITY_SPEC.md) | session·CSRF·secret·SSRF·렌더링·복구 | N01~N02 및 영향받는 모든 구현. TOTP 복구 등 미구현 주의 |
| [GUEST_ACCESS_SPEC.md](./GUEST_ACCESS_SPEC.md) | 임시 주체·모델 권한·quota·만료 | N01, N06, N09, N11. 계속 생성도 session 만료 정책 적용 |
| [FILE_PROCESSING_SPEC.md](./FILE_PROCESSING_SPEC.md) | 파일 제한·추출·OCR·상태·TTL·삭제 | N01, N04, N09~N10. 실행 중 첨부와 cleanup 경합 보완 |
| [ADMIN_LOGGING_SPEC.md](./ADMIN_LOGGING_SPEC.md) | 감사·사용량·마스킹·보관·내보내기 | N01, N08, N11~N13. 보조 호출 실패·취소 usage 계약 보완 |
| [WEB_UI_SPEC.md](./WEB_UI_SPEC.md) | 시각 기준·화면 구성·조작·반응형 | N03 시안, N10 공통·채팅 구현/브라우저 검증 완료, N11 관리자·진입 UI 구현/브라우저 fixture 검증 완료 |
| [COMPOSER_UX_SPEC.md](./COMPOSER_UX_SPEC.md) | UI-C 추론 펼침·템플릿 목록/미리보기·비교 모드 예정 계약 | 계획·미구현; IMPLEMENTATION_PLAN UI-C 순차 gate와 함께 읽음 |
| [design/n03-preview.html](./design/n03-preview.html) | N03 기본 6종+필수 상태 2종 정적 화면 시안 | 최종 매트 기준의 8종 시각 검토 완료. 실제 동작·접근성 인수 자료는 아님 |
| [SERVER_CONFIG_SPEC.md](./SERVER_CONFIG_SPEC.md) | config schema·시작 검증·관리자 CLI | N02, N04, N12. 예제/실제 적용/복구 약속 정렬 필요 |
| [DEPLOYMENT_PROFILE.md](./DEPLOYMENT_PROFILE.md) | 운영 자원·네트워크·단일 서버 전제 | N00, N02, N12~N14. 용량 등 수치는 시점별 관측값 |
| [DEPLOYMENT_RUNBOOK.md](./DEPLOYMENT_RUNBOOK.md) | 설치·실행·Nginx·update·복구 | N02, N12~N14. 현행 명령이 새 release에 유효한지 재검증 |
| [TEST_PLAN.md](./TEST_PLAN.md) | 실행 명령·환경·결과·미검증·인수 | 모든 단계. 과거 통과 수를 새 작업 결과로 쓰지 않음 |

### 작업별 최소 참고 묶음

공통 필수 문서(위 2절)를 읽은 뒤 해당 묶음을 사용한다.

- 지속 생성·중복 방지: CHAT_STATE_SPEC → API_SPEC → DATABASE_SCHEMA → GUEST_ACCESS_SPEC·SECURITY_SPEC → TEST_PLAN.
- Provider·로컬 모델: PROVIDER_REGISTRATION_SPEC → AI_INTEGRATION_SPEC → SECURITY_SPEC → API_SPEC·DATABASE_SCHEMA → PROVIDER_CONTRACT_TESTS.
- 제목·요약·컨텍스트: CHAT_STATE_SPEC → AI_INTEGRATION_SPEC → ADMIN_LOGGING_SPEC → API_SPEC·DATABASE_SCHEMA → TEST_PLAN.
- 즐겨찾기·대화 탐색·설정: WEB_UI_SPEC·CHAT_STATE_SPEC → API_SPEC·DATABASE_SCHEMA → GUEST_ACCESS_SPEC → TEST_PLAN.
- 첨부: FILE_PROCESSING_SPEC → CHAT_STATE_SPEC·SECURITY_SPEC → API_SPEC·DATABASE_SCHEMA → TEST_PLAN.
- UI: WEB_UI_SPEC → 해당 기능의 API/상태 명세 → SECURITY_SPEC → TEST_PLAN. UI에서 미정인 서버 규칙을 만들지 않는다.
- 설치·복구: SERVER_CONFIG_SPEC → SECURITY_SPEC·DEPLOYMENT_PROFILE → DEPLOYMENT_RUNBOOK → README → TEST_PLAN.

## 4. 사용자 결정 요약과 위임 범위

아래는 인계용 요약이며 수치와 상세 동작은 원장 문서에서 확인한다.

- 현재 기능 기반으로 내부 구조와 사용자·관리자 UI를 전면 개편한다.
- 디자인: 매트·깔끔하지만 밋밋하지 않게. Linear의 계층, Raycast의 도구 구성, Craft의 본문 가독성 참고. 다크/라이트의 불투명 무채색 매트 표면과 단일 보라색 강조, 상태 의미색을 사용한다. 글로우·리퀴드·반투명 탐색안은 폐기했다(ADR-037).
- 채팅: 왼쪽 대화 목록·중앙 본문/입력창·기본 닫힘 오른쪽 설정. 모델은 즉시 저장/다음 요청 적용, 고급 설정은 적용 버튼.
- 대화 전환·새로고침·탭 닫기 후에도 생성 지속, 재접속 상태 복원. 명시적 중지·권한/session 종료는 별개다. 서버 재시작 후 자동 유료 재호출은 하지 않는 설계다.
- 모델 즐겨찾기 포함. 검색·필터·제목 검색·고정·오류·첨부·운영 개선 세부 판단은 메인에게 위임됐다.
- 자동 제목 생성용 모델은 관리자 공통 지정. 사용자·게스트별 제목 모델 선택은 제공하지 않는다.
- 관리자가 직접 주소·API 키를 넣는 커스텀 Provider 및 무인증 로컬 모델 연결 포함. 화면 표시 이름은 Provider 이름으로 이해한다.
- 기존 운영 데이터는 새 버전 전환 시 초기화해도 된다. 지금 삭제하라는 지시가 아니며 다른 서비스 데이터와 향후 모든 업데이트에 대한 삭제 허용이 아니다.
- 서버 설치·설정·실행·업데이트·상태/로그 확인 사용법을 README에 정리하고 실제 구현과 함께 갱신한다.
- 이후 문서는 하위 에이전트 작업 기반으로 작성한다. 구체적인 경로·계약·오류·검증·미결정을 남기고 사용자에게 이미 맡겨진 기술 판단을 반복해서 질문하지 않는다.

## 5. 인계 시점의 저장소·환경

### 로컬 snapshot

- 작업 폴더: C:\Users\Jae\Documents\APIchat
- OS/shell: Windows / PowerShell.
- 확인한 HEAD: 992662520773a5e74262b2b9b6808e02a1578e4e (feat: add per-model web search controls).
- 이 인계까지 앱 코드·package·lockfile·migration·운영 설정은 변경하지 않았다. 여러 root Markdown에 합의·계획·감사를 반영한 미커밋 변경이 있다.
- AGENTS.md에는 이번 대화 이전 사용자 변경이 포함돼 있었다. 전체 복원·초기화·덮어쓰기를 금지하고 최신 git diff로 구분한다.
- IMPLEMENTATION_PLAN.md와 이 HANDOFF.md, design/n03-preview.html은 신규 파일이며 인계 시점에는 미추적 파일이다. 다음 에이전트는 commit만 checkout한 다른 폴더에서 이 문서들을 얻을 수 없다. 같은 작업 폴더를 사용하거나 변경·신규 문서를 모두 보존해 옮겨야 한다. 이 작업에서 commit/push는 하지 않았다.
- node_modules는 존재했다. 로컬 Node.js v24.19.0, pnpm 11.25.0을 확인했으며 packageManager 선언은 pnpm@11.9.0이다. 다음 작업에서 실제 실행 버전을 다시 확인한다.
- sandbox 안에서는 node_modules 읽기가 EPERM으로 실패했고 허용된 재실행에서 검사가 가능했다. EPERM을 코드 결함으로 기록하거나 패키지 재설치로 우회하지 않는다. 현재 권한·실패 근거를 먼저 확인한다.

### 실제 서버에서 이전에 확인한 사실

- SSH 별칭: mihoservice_server. 설치 root: /home/totquf4171/modelnaru.
- 확인 당시 소스 HEAD는 로컬과 같고, API/Web/Gateway/PostgreSQL/Valkey는 healthy, 내부 웹 200·API live/ready 정상, migration 0019까지 19개 적용이었다.
- Ubuntu 24.04.4 LTS, API Node.js v24.14.1. 서버 스크립트 변경은 두 bin 파일의 실행 권한 추가, 미추적 [migrate] 파일은 0 bytes였다.
- 실제 운영 데이터가 있으나 본 작업에서 삭제하지 않았다. 서버의 비밀 설정·API 키는 문서에 기록하거나 워커에게 전달하지 않는다.
- 위 내용은 앞선 읽기 점검 결과다. 현재 가동 상태, 이미지와 소스 일치, 외부 HTTPS, 모든 Provider·로컬 모델 호환을 보장하지 않는다. 배포 시 다시 확인한다.

## 6. 확인된 결함과 검증 증거

| 내용 | 증거 수준 | 기준 문서 |
| --- | --- | --- |
| EOF·stream 내 error가 성공 done으로 종료 | 외부 통신 없는 mock 2건으로 재현 | SPEC_AUDIT AUD-04, TEST_PLAN 종합 감사 |
| AI 동시성 설정이 API 실행 코드에서 소비되지 않음 | 소스 검색·정적 대조, 부하 재현 아님 | AUD-02 |
| 요약 실행 후 일일 quota 예약 | 실제 코드 호출 순서 확인 | AUD-03 |
| 문자 기반 context와 출력/이미지/요약 입력 budget 부족 | 소스 정적 대조 | AUD-06 |
| 지속 생성·checkpoint·재구독은 아직 없음 | 현재 controller/execution/repository 확인 | AUD-01 |
| 관리자 복구·문서 상태의 불일치 | 요구·보안·CLI 문서/코드 대조 | AUD-12, AUD-15 |

- 앞선 기준선 실행: 테스트 201개 통과, Windows 조건부 시험 1개 제외, typecheck·lint 통과. 당시 실행에 대한 사실이며 새 작업이나 새 버전 통과를 뜻하지 않는다.
- 이번 인계 작성: 문서·링크·범위·단계 참조 검사만 수행한다. production build·실제 DB/E2E·실 Provider 시험은 이번에 실행하지 않는다.
- 추가 개선 항목과 종료 조건은 SPEC_AUDIT AUD-01~15 전체와 IMPLEMENTATION_PLAN의 감사 매핑표를 따른다. 위 표만 보고 감사를 축소하지 않는다.

## 7. 완료된 N04 작업 계약 (기록)

### 역할·선행 조건·읽기

- 역할: 다음 에이전트가 메인으로 조사·DB/config 구현·검증을 담당한다. N04 전체를 경량 워커에 배정하지 않는다.
- 선행: N00~N03 완료. 기존 미커밋 변경과 현재 HEAD·도구 버전을 재확인하고 보존한다. 앞선 시험 통과를 새 구현의 검증으로 사용하지 않는다.
- 기준: IMPLEMENTATION_PLAN.md N04, DATABASE_SCHEMA.md N01, SERVER_CONFIG_SPEC.md N02, CHAT_STATE_SPEC.md N01, API_SPEC.md N01, SECURITY_SPEC.md N02, ADR-032/033/036. 최종 UI 기준은 WEB_UI_SPEC.md와 ADR-037이며 이 단계의 UI 수정 근거가 아니다.
- 먼저 읽을 코드: packages/database/src/index.ts, migrate.ts, migration-plan.ts와 기존 migrations 전체, packages/database/test/migration-plan.test.ts, packages/config/src/schema.ts·index.ts, packages/config/test/config.test.ts, config.example.yaml 및 root/해당 패키지 package.json. 현행 구조를 읽고 새 계약의 정확한 변경 파일을 기록한 뒤 구현한다.

### 허용 범위와 보존 조건

- 목표: 확정 DB·config 계약을 실제 schema/설정에 반영하고 격리 PostgreSQL 시험 기반을 만든다. 상세 필드·기본값·오류 조건을 이 인계에서 재정의하지 않는다.
- 기존 수정 허용 파일: packages/database/src/index.ts, packages/database/src/migrate.ts, packages/database/src/migration-plan.ts, packages/database/test/migration-plan.test.ts, packages/config/src/schema.ts, packages/config/src/index.ts, packages/config/test/config.test.ts, config.example.yaml. v2 `init` 유지에 필요한 `tools/admin-cli/src/cli.ts` 최소 변경은 메인이 직접 수행했다. 필요한 파일만 변경한다.
- 생성 파일: `packages/database/migrations/0020_n04_foundation.sql`, `packages/database/test/n04-postgres.test.ts`. N04에서 이미 작성했으며 실DB 검증과 결함 수정 대상이다. 디렉터리 전체를 하위 워커 수정 범위로 넘기지 않는다.
- 문서 수정 허용: DATABASE_SCHEMA.md, SERVER_CONFIG_SPEC.md, TEST_PLAN.md, IMPLEMENTATION_STATUS.md, IMPLEMENTATION_PLAN.md, HANDOFF.md, SPEC_STATUS.md. 중요 결정이 바뀌면 DECISIONS.md와 관련 계약 원장도 이유·범위를 먼저 명시하고 함께 갱신한다. 설치/실행 명령 변경이 필요할 때 README.md·DEPLOYMENT_RUNBOOK.md를 함께 갱신한다.
- 보존: 기존 migration 이력은 N02의 신규 설치 전략에 따라 취급한다. 기존 사용자 변경을 덮어쓰지 않는다. 실제 config.yaml·secret·운영 DB로 테스트하지 않는다.
- 금지: N05 이후 parser/실행 job/API/UI 기능 선행 구현, 운영 서버 재시작·배포·초기화. 의존성·lockfile·패키지 명령·배포 설정은 기본 범위에 포함하지 않는다. 시험 기반에 추가 변경이 꼭 필요하면 메인이 근거와 정확한 파일을 계약에 기록하고 직접 처리한다.

### 완료·중단·인계

- 격리된 실제 PostgreSQL에서 신규 설치, 중복 key, FK/cascade, 조건부 갱신, migration 재실행을 검증한다. ADR-036의 assistant 본문 byte CHECK 교체와 config 경계값도 포함한다. 구체적 입력·기대 결과는 원장 계약을 따른다.
- config 단위 시험과 영향받는 typecheck/lint를 실행한다. 새 시험 명령은 실제로 만든 후 실행 위치·사전 조건·결과를 TEST_PLAN.md에 등록한다.
- Docker/시험 DB를 확보할 수 없으면 DB 검증을 차단으로 기록한다. SQL 문자열 검사나 mock 통과로 대체해 N04 완료를 선언하지 않는다. 독립적인 config 작업은 진행할 수 있다.
- 원장 계약 충돌·예상 밖 사용자 변경을 발견하면 해당 변경을 멈추고 메인이 정리한다. 미결정 세부사항을 하위 워커가 추측하지 않는다.
- 완료 시 변경 파일·실행 검사·남은 한계와 N05 착수 조건을 기록하고 상태 원장을 갱신한다. 실제 앱 UI·실 Provider·배포 검증은 이 단계 완료에 포함되지 않는다.

## 7A. 다음 첫 작업 계약 — N05 Provider parser·공통 호출

이 절은 N05 완료 전 계약을 보존한 기록이다. 실행 결과는 `TEST_PLAN.md` N05 절과 `PROVIDER_CONTRACT_TESTS.md` N05 절을 따른다.

- 선행·역할: N04 완료. 메인이 세 protocol 종료/오류 판정과 공통 실행 경로를 직접 조사·구현·검증한다. `IMPLEMENTATION_PLAN.md` N05 및 AI_INTEGRATION_SPEC.md N02, PROVIDER_CONTRACT_TESTS.md, SECURITY_SPEC.md N02, TEST_PLAN.md를 읽는다.
- 먼저 읽을 코드: `apps/api/src/chat-streaming.ts`, `apps/api/src/provider-parameter-policy.ts`와 이들의 호출자·기존 test. 실제 수정 파일과 생성할 protocol fixture 파일은 호출 경로를 조사한 뒤 계획 문서에 정확히 기록한다. parser/stream과 무관한 API job·Web·DB·배포 파일은 N05에서 수정하지 않는다.
- 수행·완료: 정상 terminal과 비정상 EOF/stream 내부 오류·거부·빈 답변, 누적 UTF-8 byte·idle/전체 시간·취소와 usage unknown 처리를 OpenAI·Anthropic·Gemini fixture로 확인한다. 실제 Provider 자격증명 시험은 별도 증거로 구분한다. N04 테스트 DB는 `mihoservice_server`의 중지된 `modelnaru-n04-postgres-test` 컨테이너와 전용 volume에 보존돼 있다. 운영 DB는 N05 시험 대상으로 사용하지 않는다.
- 중단·인계: API 계약이나 보안 목적지 정책의 충돌은 메인이 원장 문서를 정렬한다. N06의 지속 생성·quota를 선행 구현하지 않는다. 시험 실패·실연동 미검증을 완료로 표시하지 않고 TEST_PLAN.md·PROVIDER_CONTRACT_TESTS.md와 상태 원장에 남긴다.

## 7B. 완료된 작업 계약 — N06 지속 생성·quota

2026-10-01 완료 현황: `IMPLEMENTATION_PLAN.md` N06 범위의 job 시작·실행·조회·구독·종료와 격리 PostgreSQL 경합 검증을 완료했다. 아래 문단은 당시 작업 계약의 기록이며 현재 결과는 `TEST_PLAN.md` 최신 N06 절과 `IMPLEMENTATION_STATUS.md`를 따른다.

- 선행·역할: N04·N05 완료. 메인이 job 수명·중복 시작·quota/slot·저장/구독 경합의 설계와 구현을 직접 맡는다. 기준은 `IMPLEMENTATION_PLAN.md` N06, `CHAT_STATE_SPEC.md`·`API_SPEC.md`·`DATABASE_SCHEMA.md` N01, `AI_INTEGRATION_SPEC.md` N02, `GUEST_ACCESS_SPEC.md`, `SECURITY_SPEC.md`, `TEST_PLAN.md`다.
- 첫 작업: 현 `chat-execution.service.ts`, `chats.controller.ts`, `chat-messages.repository.ts`, access/auth 및 N04 migration의 job/quota 테이블을 읽고 호출·소유권 경로를 그린다. 실제 수정·생성 파일을 이 계획에 정확히 기록한 다음 구현한다. `streamProviderRequest`의 `maximumGeneratedTextBytes`에 job의 config snapshot 값을 전달하고 실패·취소 시 parser가 내보낸 부분 usage를 DB에 보존한다.
- 완료: `IMPLEMENTATION_PLAN.md` N06의 DB+mock Provider 중복 방지, 재접속, terminal 경합, quota/slot, session 종료·재시작 검증을 모두 통과한다. 웹 UI·실 Provider 연결·운영 배포는 수행 범위가 아니다.
- 중단: 정책·API·DB 계약 충돌은 원장에 먼저 정리한다. 운영 DB를 테스트 대상으로 사용하지 않는다. 기존 주체·대화 소유권과 session trace 제한을 유지한다.

## 7C. N07 transport 결함 수정 기록 (2026-10-01 완료)

- 역할·목표: 메인이 TEST_PLAN.md N07 독립 점검의 R1/R2를 수정한다. 선행은 현재 N07 구현이며 N08 선행 구현은 범위 밖이다.
- 읽기: provider-destination.ts, provider-discovery.ts, providers.service.ts의 testCustom, SECURITY_SPEC.md N02, PROVIDER_CONTRACT_TESTS.md, TEST_PLAN.md 최신 점검.
- 코드 수정 허용: apps/api/src/provider-destination.ts, apps/api/test/provider-destination.test.ts. 새 fixture 파일이 필요하면 정확한 경로를 계획에 먼저 기록한다. 문서는 TEST_PLAN.md, PROVIDER_CONTRACT_TESTS.md, IMPLEMENTATION_STATUS.md, IMPLEMENTATION_PLAN.md, HANDOFF.md를 갱신한다.
- 보존·금지: DNS 검증 IP 고정, TLS 인증서 검증과 목적지/redirect 제한을 보존한다. DB·운영 서버·의존성·lockfile·UI 변경과 실제 유료 호출은 금지한다.
- 완료 결과: Node 기본 주소군 자동 선택의 도메인 소켓 경로, HEAD/204/205 응답, 응답 변환 오류 rejection을 실제 transport로 시험했다. 전체 API 190개, build/typecheck/lint, 수정 빌드의 격리 DB·별도 HTTP 시험 2개가 통과했다. `TEST_PLAN.md` 최신 절에 미실행 공인 HTTPS·실모델 범위와 정리 결과를 기록했고 N07 fixture 인수를 완료로 재판정했다.
- 중단: 시험 환경 또는 계약 충돌로 재현/검증할 수 없으면 원인과 미검증을 기록한다. 기존 188개 시험 통과만으로 결함 해결을 선언하지 않는다.

## 7D. N08 완료·당시 N09 첫 작업 계약 (2026-10-01 기록)

- 완료 결과: `TEST_PLAN.md` N08의 203개 전체 API 시험, 격리 PostgreSQL 5개·별도 HTTP 제목 설정/저장과 N06/N07 회귀, API build/typecheck/lint가 통과했다. N04 schema를 재사용했고 migration·패키지·운영 서비스·Web UI는 변경하지 않았다. 제목/요약 사용량의 실패·취소·재시작 정리와 수동/삭제/session 저장 경합을 검증했다. 실제 Provider와 UI는 후속 인수다.
- 선행·역할: N06·N08 완료. 메인이 N09의 탐색·설정·첨부 경합을 조사하고 구현한다. 읽기는 IMPLEMENTATION_PLAN.md N09, API_SPEC.md N01, CHAT_STATE_SPEC.md N01, DATABASE_SCHEMA.md N01, FILE_PROCESSING_SPEC.md, SECURITY_SPEC.md, TEST_PLAN.md다.
- 첫 작업: chats/access/models/attachments의 현 코드와 기존 시험을 읽고 즐겨찾기·검색·고정 cursor·설정 revision·첨부 처리/TTL 보호의 호출/소유권 경로를 정리한다. 기존 schema/명세와 충돌을 먼저 해소하고 정확한 수정/생성 파일을 IMPLEMENTATION_PLAN에 기록한 뒤 구현한다. 디렉터리 전체나 미정 계약을 워커에게 넘기지 않는다.
- 보존·금지: 현재 미커밋 사용자 변경과 N08 결과를 보존한다. 운영 DB/서비스·실 Provider key·Web UI·의존성·migration 수정은 기본 범위 밖이다. 테스트 DB의 전용 컨테이너/volume은 재사용하되 운영 DB와 분리하며 시험 종료 후 임시 API/mock/tunnel을 정리한다.
- 완료·중단: N09의 주체별 격리·권한 회수·안정 cursor·stale 설정 충돌·첨부 처리/삭제/만료 경합을 격리 DB로 확인하고 상태/시험 문서를 갱신한다. 실행 환경이나 명세 충돌로 진행할 수 없다면 완료 대신 원인과 미검증 범위를 기록한다.

## 7E. 완료된 N10 첫 작업 계약 (2026-10-01 기록)

상태: 완료. 실제 수정 범위는 IMPLEMENTATION_PLAN.md N10, 증거는 TEST_PLAN.md N10이다. 아래 최초 계약은 작업 이력이다.

- 선행·역할: N03·N07·N08·N09 완료. 메인이 API/소유권·job 상태·복원·컴포넌트 구조를 조사하고 구현한다. 전체 단계와 async 상태/보안 판단을 경량 워커에게 넘기지 않는다.
- 읽기: IMPLEMENTATION_PLAN.md N10, WEB_UI_SPEC.md의 최종 ADR-037/8종 시안, API_SPEC.md N01/N09, CHAT_STATE_SPEC.md, FILE_PROCESSING_SPEC.md N09, SECURITY_SPEC.md 렌더링/XSS, TEST_PLAN.md 최신 N09. 코드 시작점은 apps/web/app/chat-workspace.tsx, styles.css, client-auth.ts, provider-parameter-fields.tsx와 실제 API 호출자/기존 Web test다.
- 첫 작업: 현재 단일 화면의 데이터·draft·job·model/attachment/settings 상태를 그려 재사용할 요소를 정하고 정확한 수정/생성 파일과 props/event 계약을 IMPLEMENTATION_PLAN에 먼저 기록한다. 새 revision 필수 PATCH/branch와 nextCursor·favorite/status API를 연결한다. 기존 소스/미커밋 변경을 보존하고 전체 파일을 무차별적으로 덮어쓰지 않는다.
- 금지/보존: 운영 DB/서비스·실 Provider·의존성/lockfile·배포 변경은 기본 범위 밖이다. API 계약 수정이 필요하면 먼저 원장 충돌을 정리하고 정확한 파일을 추가한다. Markdown 렌더링 보안·권한·계속 생성/GET+SSE revision·IME/draft 복원을 유지한다.
- 완료/중단: 실제 브라우저에서 다크/라이트·좁은 화면·keyboard/IME·대화 전환·구독 재접속·미완성 Markdown/XSS·모델/첨부/설정 오류 상태를 검증하고 원장을 갱신한다. 브라우저/실행 환경 차단을 source 확인이나 CSS 변경만으로 완료 처리하지 않는다.

## 7F. 완료된 N11 작업 계약 (2026-10-01)

- 결과: 구현·Web 31개·typecheck/build/lint 및 실제 Edge HTTP 160건·61개 화면 캡처 통과. TEST_PLAN.md N11 참조. 다음 단계는 7G이다.

- 선행/담당: N03·N07·N08·N09·N10 완료. 메인이 인증/권한·관리자 데이터·비밀값 마스킹·UI와 검증을 담당한다.
- 기준: IMPLEMENTATION_PLAN.md N11, WEB_UI_SPEC.md N03/N10, API_SPEC.md N07/N08/N09, PROVIDER_REGISTRATION_SPEC.md, ADMIN_LOGGING_SPEC.md, SECURITY_SPEC.md, TEST_PLAN.md N10. N10의 common CSS는 기존 관리자 구조에도 적용되므로 실제 화면을 다시 확인한다.
- 우선 읽기/수정 후보: apps/web/app/page.tsx, admin-workspace.tsx, provider-manager.tsx, access-manager.tsx, user-manager.tsx, summarization-manager.tsx, server-settings.tsx, usage-dashboard.tsx, admin-log-viewer.tsx, workspace-models.tsx, styles.css. 구현 전 호출 경로를 읽고 이 후보 중 정확한 수정 파일·신규 component/test 경로를 계획에 등록한다. wildcard 배정은 하지 않는다.
- 수행: 사용량→Provider→접근·모델→로그→서버 설정의 고정 탐색, 커스텀 Provider/단계별 진단·수동 모델·제목/요약 설정·사용량 구분, 사용자/관리자 로그인·게스트 진입을 실제 API에 연결한다. 공통 job·Markdown 경로를 관리자 개편 때문에 되돌리지 않는다.
- 보존/금지: 기존 미커밋 코드·문서, 인증/CSRF/일반·게스트 관리자 차단, nonce CSP와 안전 렌더링을 보존한다. 의존성/lockfile/DB schema·운영 DB/서비스·실 Provider 자격증명은 기본 범위 밖이다. 정책 변경이 필요하면 먼저 원장과 정확한 범위를 기록한다.
- 완료: Web 타입/시험/build/lint와 실제 브라우저의 역할별 접근·비밀값 비노출·좁은 폼/표·오류/대기 상태를 검증한다. 화면 fixture와 실제 API/DB 인수를 구분하고 실행 환경 차단은 구체적인 사유로 남긴다. N12 배포/복구 작업을 완료한 것으로 취급하지 않는다.

## 7G. 완료된 N12 작업 계약 (2026-10-01)

결과: TEST_PLAN.md N12의 격리 배포 11개 인수·API 208개/CLI 5개·타입/lint 통과. Docker source와 로컬 runtime 파일 hash 일치. 운영 미변경, 전용 컨테이너·이미지·빌더·시험 data/secret 정리 완료. 아래 최초 계약은 이력이다.

- 역할/선행: 메인이 담당. N02·N11 완료. N10/N11의 브라우저 fixture 검증을 실제 서버·배포 인수로 오해하지 않는다.
- 첫 작업은 읽기/조사: IMPLEMENTATION_PLAN.md N12, SERVER_CONFIG_SPEC.md, SECURITY_SPEC.md의 복구/session 폐기, DEPLOYMENT_PROFILE.md, DEPLOYMENT_RUNBOOK.md, README.md, TEST_PLAN.md를 확인한다. tools/admin-cli/src/cli.ts, config.example.yaml, Dockerfile, compose.yaml, deploy/gateway.conf, bin/modelnaru, bin/apichat-admin과 관련 package/config·시험을 조사한다.
- 정확한 수정/신규 시험 파일은 조사 후 N12 계획에 먼저 등록한다. 복구 정책·인증·배포 환경 변경을 경량 워커에게 넘기지 않는다. 사용자 미커밋 작업과 N04~N11 신규 파일을 보존한다.
- 수행/완료: 관리자 복구·session 폐기, 새 job SSE proxy/heartbeat·종료, runtime/config/schema 호환, 신규 설치·시작·중지·상태/log/health·업데이트를 격리 환경에서 검증하고 README/runbook을 실제 명령과 함께 갱신한다. 구체적인 조건은 N12 원장 계약을 따른다.
- 금지/중단: 운영 서비스/DB/실 Provider 자격증명 사용 및 초기화는 이 인계로 승인되지 않는다. 격리 Docker/호환 환경을 확보하지 못하면 해당 배포 인수는 완료로 표시하지 말고 실패 명령과 차단 사유를 기록한다. N13/N14를 N12 완료로 대신하지 않는다.

## 7H. 다음 N13 첫 작업 계약 (2026-10-01)

- 최신 PC 앱 후속 완료: 사용자 "일단 테스트 계속해"로 복구 모델 gemma4-12b를 승인 사설192.168.0.12:8080의 실제 custom API에 등록하고 max64 생성1회로 pending SSE 끊기 뒤 생성 지속·streaming GET+SSE 정확 복원·terminal·usage72/39·charged/원장 각1개·안전 진단을 검증했다. 통합6개·HTTP63건·브라우저 오류0, 증거 tmp/n13/local-restored/에 분리했다. 큰 본문 부하/Gateway를 중복 호출하지 않았고 전용 DB/network/tunnel/private fixture를 정리했다. 현재 서버 앱의 공인HTTP 등록 경로 선택·공인 Web HTTPS·실기기가 다음 조건이며 제품/보안 정책/운영은 변경하지 않았다.

- 최신 모델 주소 정정/복구: 사용자 설명상 192.168.0.12:8080은 작업 PC 망이다. 서버에서 그 주소의 timeout을 복구 실패나 필수 라우팅 변경 사유로 삼지 않는다. 제공한 공인 IP:808은 PC/서버 timeout이고 :8080/도메인은 HTTP 200이다. 사용자가 808은 오타·8080이 맞다고 확정했다. 서버 격리 Docker의 keyless gemma4-12b 생성 1회 max64는 22.230초·usage21/49·stop/DONE으로 통과했고 컨테이너를 정리했다. 증거 tmp/n13/local-model-restored-probe.json. 공인 HTTP 직접 진단이라 앱 custom 등록/job/quota/SSE 복원의 서버 인수를 대체하지 않는다. 지원 HTTPS endpoint 또는 별도 목적지 정책 선택이 다음 조건이며 임의로 HTTP 공인 목적지/SSRF를 허용하지 않는다. TEST_PLAN.md 최상단 참조.

- 응답 진단 후속 완료: ADMIN_LOGGING_SPEC.md N13 절의 안전 메타데이터를 공통 streamProviderRequest의 실패/종료 경계에서 기록한다. raw trace 이전 실패도 포착한다. 새 fixture 21개와 공통 parser 합계 57개, 전체 API 로컬 229개·실DB 6개 제외, typecheck/build/lint 통과. 보완 작업 자체는 로컬 검증만 했고, 이후 아래 별도 승인 실제 시험에서 harness의 안전 로그 수집·본문 대신 byte 수 보존을 확인했다. 기존 유료 실패 원인은 미확정이며 추가 실제 호출은 TEST_PLAN.md 최상단의 새 승인/격리/1회 상한 조건을 따른다.

- 최신 Gateway: 응답 진단 보완 뒤 사용자 "다음작업시작해"로 승인한 gemini-3.8-flash/256토큰/추가 1회/$0.01 이내 시험은 정상 완료했다. HTTP 200/text/event-stream·약 249초·data event 5개, 본문 2 byte·usage56/100·charged·HTTPS SSE terminal·GET/DB 일치. 통합 7개·브라우저 HTTP 60건·오류 0이며 안전 진단의 실제 수집도 확인했다. 증거는 tmp/n13/gateway-256-result.json, gateway-result.json, gateway-integration-result.json, provider-response-diagnostics.json이다. 기존 64토큰 CHAT_OUTPUT_LIMIT와 256토큰 CHAT_PROVIDER_RESPONSE_INVALID는 별도 실패 이력이며 후자는 gateway-256-no-diagnostic-result.json에 보존했다. 이전 원인은 미확정이다. 총 실제 생성 3회·모든 승인 범위 소진, 추가 호출은 새 승인 필요. 키/생성 본문을 새 증거에서 제외했고 모든 Gateway 임시 자원을 정리했다. 다음은 서버→LAN 및 공인 Web HTTPS·실기기 환경 차단 해소이며 N14는 대기다.

- 재개 후 추가 완료: TEST_PLAN.md 최상단 N13 잔여 인수 재개 절을 우선한다. 제목/요약 실제 HTTP SIGKILL·재시작(부분 usage 보존·자동 재호출 없음), 사용자 승인 파일 3개로 실제 영문 스캔 OCR/오류/정리, 작업 PC의 실제 custom LAN gemma4-12b job(usage 72/26·charged), 공개 OpenAI TLS 무인증 401을 확인했다. 아래 OCR 승인 대기는 이전 기록이다.
- 최종 부하 인수: 5분 지정·실제 313.094초, 정상 GET/SSE 정확 복원, paused 수신자만 terminal 이전 종료, API RSS 최대 281.8 MiB. 통합 8개·브라우저 HTTP 71건 통과. tmp/n13/result.json와 load-result.json, TEST_PLAN 최신 절 참조. 임시 DB/network/tunnel/컨테이너/private fixture·원격 OCR 파일은 정리했다. 다음은 서버→LAN 네트워크와 웹 앱 공인 HTTPS·실기기 환경 차단 해소이며 N14는 대기다.
- 현재 등록 경로 대기: 복구된 공인 HTTP domain:8080은 서버 Docker에서 직접 생성까지 통과했다. 기존 앱 정책은 공인 HTTPS 또는 승인 사설 literal IP:port만 지원하므로 지원 endpoint 확보나 명시적 정책 선택이 필요하다. 192.168.0.12는 서버망이 아니라 작업 PC 망이다. 라우팅/방화벽·SSRF 계약은 변경하지 않는다.

- 최신 결과: 전체 287개 통과·config Windows 조건 1개 제외, typecheck/lint/build 통과. n13-integration.mjs는 실제 관리자/사용자 인증, 이미지 estimate, reload 복원, 일반 설정 title_source 보존, 취소, 안전 Markdown/반응형을 실제 API/DB/테스트 인증서 HTTPS로 검증한다. 큰 본문 결과·환경 정리는 TEST_PLAN.md N13 최종 기록을 확인한다. N11 checkbox와 N06 terminal 알림의 비동기 시험 경합은 보정 후 통과했다.
- 사용자 승인: OCR 파일 3개 임시 전송은 명시적 동의를 받고 실행·정리했다. LAN 주소와 로컬 모델 시험도 승인받았다. 상용 Provider별 인증 검증은 키/비용 범위가 제공되지 않았으므로 fixture 지원 수준을 유지한다. 운영 env/config/mount를 재사용하지 않는다.
- 잔여: 5분/느린 SSE 수신자 부하의 최신 실행 결과는 TEST_PLAN.md를 확인한다. 보조 호출 중 process 강제 종료 HTTP 인수는 완료했다. 웹 앱의 공인 HTTPS·실기기 IME/키보드/스크린리더는 환경 확보가 필요하다. 기존 N12 Docker 11개 인수·N06/N07/N08/N09 실제 API/DB 회귀를 중복 구현하지 않는다.

- 메인 담당, N05~N12 완료 선행. TEST_PLAN.md 최신 N12·N11 독립 재확인, PROVIDER_CONTRACT_TESTS.md, SPEC_AUDIT.md, IMPLEMENTATION_PLAN.md N13 및 각 기준 명세를 읽는다. AUD-01~15별 기존 증거와 빠진 실제 연동/브라우저/HTTPS/OCR/실기기 인수를 구분한다.
- N12 script는 격리 Docker·실제 API/DB/HTTP/SSE의 배포 검증이며 외부 HTTPS·실제 Provider 인수를 대신하지 않는다. 이전 전용 /tmp 폴더·이미지·DB는 정리했으므로 재사용 가능하다고 가정하지 않는다. 재현 절차는 TEST_PLAN.md N12를 따른다.
- 조사 후 정확한 수정/생성 파일과 실행 대상을 계획에 등록한다. 기존 미커밋 작업과 로고를 보존한다. N11 checkbox 보정은 완료했으며 기대값 완화·skip으로 실패를 숨기지 않는다.
- 실제 자격증명과 대상/비용은 현재 사용자 승인 범위에서만 사용한다. 운영 서비스·DB 초기화나 N14 전환은 이 계약으로 승인되지 않는다. 환경/키 부재는 구체적인 미검증·차단으로 기록하며 source/fixture 통과로 대체하지 않는다.

## 8. 하위 에이전트에 넘길 때

- IMPLEMENTATION_PLAN 7절 인계 양식을 사용한다. 역할, 목표 하나, 최소 문맥, 정확한 읽기/수정/생성 파일, 금지·보존·완료/중단 조건, 실행 검사와 결과 형식을 채운다.
- code_light에 공개 API·DB·인증/보안·의존성·배포·복잡한 async 상태 결정을 맡기지 않는다. 사용 가능한 도구 schema를 확인하고 없는 task/scope 필드를 만들지 않는다.
- 기본 순차 호출, 동일 파일·공용 문서의 단일 작성자 원칙을 지킨다. 워커의 완료 선언 뒤 메인이 실제 diff와 검사를 확인한다.
- 도구가 없으면 메인이 처리한다. 새 chat 생성·다른 chat 메시지 전송·서버 handoff는 이 문서 작성만으로 수행된 것이 아니다.

## 9. 오류·미결정·인수 조건

- 미검증 항목: N07 transport 결함 2건과 N09 응답 결함 2건은 해결했다. N10은 production Web+loopback fixture의 실제 브라우저 인수를 완료했으며 전체 실제 API/DB/HTTPS 연결·실기기 IME/가상 키보드·음성 screen reader는 N13이다. 실제 자격증명·공인 HTTPS·Docker→실제 LAN 모델 통신 및 보조 호출 도중 강제 종료 HTTP 인수도 N13에 남는다. N11 관리자/진입 UI의 브라우저 fixture 인수는 완료했다. N12 배포 명령·업데이트 호환성은 다음 단계에서 수행한다.
- 인계 유효 조건: 모든 root 참고 문서가 3절에 연결되고 로컬 링크가 존재하며 AGENTS 색인에서 이 문서를 찾을 수 있다. 실행 상태와 이 snapshot이 다르면 실행 원장을 따른다.
- 새로 이어받은 에이전트가 수치·정책 충돌을 발견하면 관련 원장·ADR을 함께 갱신한다. 이미 위임된 기술 판단은 메인이 처리하되 제품 범위를 크게 바꾸는 결정은 사용자와 논의한다.
- 인계 문서 작성 완료와 N00 기준선 확인 완료는 별개의 결과다. 기능 구현·배포는 완료로 표시하지 않는다.

## 10. 다음 에이전트에게 전달할 메시지

```text
ModelNaru 새 버전 작업을 이어받아 주세요. 같은 작업 폴더의 HANDOFF.md와
AGENTS.md를 먼저 읽고 IMPLEMENTATION_PLAN.md 순서를 따르세요.
현재 N10-R1/N11-R1 보완은 완료했습니다. TEST_PLAN.md 최신 보완 결과와 이 문서 7G를 읽고 N12로 진행하세요. N09 보완의 API 214개·실DB/HTTP 검증과 N10 Web 31개·실제 Edge+loopback HTTP fixture·22개 캡처 결과는 TEST_PLAN.md에 있습니다. N10의 매트 UI·job 복원·설정/첨부·안전 Markdown·nonce CSP를 보존하세요. 실제 API/DB/HTTPS 전체 인수와 Provider·Docker·실기기는 N13입니다.
미커밋 문서와 신규 IMPLEMENTATION_PLAN.md/HANDOFF.md/design/n03-preview.html, 기존 사용자 변경을
보존하세요. commit만으로는 최신 계획을 가져올 수 없습니다.
TEST_PLAN.md의 N11 결과/미검증과 ADR-032~037을 확인하고 HANDOFF.md 7G 및 IMPLEMENTATION_PLAN.md N12에 정확한 수정/생성 파일·격리 운영 인수 범위를 기록한 뒤 구현하세요. fixture와 N13 실제 통합 인수를 구분하세요.
메인은 설계·핵심 구현·검증을 담당하고 code_light에는 구체화된 작은 작업만
배정하세요. 기술 세부 판단은 위임돼 있지만 확정/제안/미검증을 구분해야 합니다.
운영 서버는 mihoservice_server이며 새 버전 인수 전에는 변경·초기화하지 마세요.
```
