# 구현 진행 현황

## UI-TBFD 안내 여백·관리자 버튼 운영 배포 완료 (2026-12-01)

Web f2ad25a668fc5875bf6a13db33a3566b28a5ad4a를 운영에 반영했다. UI-TB 안내16px 여백과 UI-TBF 기본 버튼6개 모두 운영 해결 상태다. API c978f24/image/container·DB/설정/키/첨부·28migration을 유지했다. 계획/시각 기준은 IMPLEMENTATION_PLAN UI-TBFD 및 WEB_UI_SPEC UI-TB/TBF다.

새 backup-20261201T032838Z-5affb4e1 격리복구33테이블·credential·첨부6, 전환 전32테이블/사후 중요8테이블·보호파일6/첨부6 보존 통과. 실제 API mock5/유료0, 실제 UI62+배포 자산65디자인 위반0·기본 버튼 후보0·안내 정렬/생성 잠금, 공개HTTP/TLS·4서비스healthy·API/Web 치명/미처리0을 확인했다. 검증은 TEST_PLAN UI-TBFD, 실행/복구는 DEPLOYMENT_RUNBOOK UI-TBFD다.

staging/임시container/시험 자격증명은 정리하고 백업·rollback image·서버 증거를 보존했다. 원본 데이터/비밀값 로컬 복사 없음. 제품 이후 문서만 별도 동기화하며 다시 배포하지 않는다. HA-01~03/HC-01·실기기/유료 Provider 미검증은 유지한다. 아래 로컬 미반영 표기는 이전 시점 이력이다.

## UI-TBF 관리자 기본 버튼6개 로컬 수정 완료 (2026-12-01)

사용자 후속 요청으로 UI_UX_AUDIT TB-01/02의 기본 버튼6개를 해결했다. 진단3개/페이지 이동2개는 quiet-button을 연결하고 조회는 기존 Primary 규칙과 관리자 accent 채움을 연결했다. 관련 비활성/hover·키보드 상태를 유지하며 요청/권한/페이지/비용 확인 로직은 변경하지 않았다.

Web build/타입·제품 형식/TSX lint,4테마/4폭/활성 전환49상태·53캡처의 디자인 위반/기본 스킨 후보0과 mock 진단/조회/페이지 이동을 검증했다. 상세는 TEST_PLAN UI-TBF다. 이전 UI-TB 안내 여백과 미커밋 문서·운영 데이터/설정을 보존했다. 안내 여백과6개 버튼 모두 운영 미반영이며 배포는 수행하지 않았다. HA-01~03/HC-01 보류 유지.

## UI-TB 기본 버튼 검사·안내 여백 수정 (2026-12-01)

전체 검사 완료: 운영 Web cd16a29 자산+격리 fixture로4테마/사용자·로그인·관리자·게스트·비교671상태를 확인했다. 기본 브라우저 버튼6개(Provider 연결 진단3개, 관리자 로그 조회/이전/다음)를 확인하여 UI_UX_AUDIT UI-TB에 미수정으로 기록했다. 기존 디자인 감사 위반0과 기본 스킨 누락 발견은 별개다.

추가 요청한 생성 중 설정 안내의 좌측 여백은 로컬 수정·검증 완료/운영 미반영이다. 제품 변경은 styles.css의 해당 p[role=status] 선택자 한 곳이며4테마×4폭에서0→16px 정렬·줄바꿈·생성 중 잠금 보존, Web build/타입·CSS 형식 검사를 통과했다. 계약/검증은 IMPLEMENTATION_PLAN/WEB_UI_SPEC/TEST_PLAN UI-TB를 따른다.

운영 HEAD a7faed2/Web cd16a29/API c978f24 및 데이터·설정은 유지했다. 이번 배포/실DB 변경/유료 호출 없음. 기본 버튼6개 수정과 새 배포는 후속이며 HC-02는 이전 UI-TD에서 운영 해결됐다. HA-01~03 극단 비율과 HC-01 보류는 유지한다.

## UI-TD 두 신규 테마 운영 배포 완료 (2026-12-01)

사용자 승인으로 Web cd16a297ecfa60989f50cc2fb453d5aebb91da0d를 운영 반영했다. 페이퍼 스튜디오·소프트 포커스와 UI-HB/HR의 취소·더 보기·로그아웃·모바일 복귀 버튼이 포함되며 폐기한 포커스/미드나이트는 선택 목록에 없다. API c978f24 image/container와 DB/설정/키/첨부·28migration을 유지했다. 현행 시각/동작은 DESIGN_SYSTEM 및 WEB_UI_SPEC UI-T3/T4R·HB/HR, 실행 범위는 IMPLEMENTATION_PLAN UI-TD다.

사전 백업 backup-20261130T162026Z-c5cb8a41 및33테이블/credential/첨부6 격리복구, 전환 전32테이블 전체행·사후 중요8테이블/보호파일6·첨부6 보존 통과. 실제 UI62/배포 자산305상태 감사 위반0, 임시 계정 실제 API mock5/유료0, 공개HTTPS/내부TLS6경로·4서비스healthy·미처리/치명 예외0 통과. 임시 source·fixture/자격증명·container를 정리했고 백업/rollback image와 서버 tmp/ui-themes-deploy-20261201 증거를 보존했다. 결과/한계는 TEST_PLAN UI-TD, 복구는 DEPLOYMENT_RUNBOOK UI-TD다.

실기기 모바일 키보드/Safari·보조기술과 실제 유료 Provider는 검증하지 않았고 HA-01~03/HC-01 보류를 유지한다. GitHub push 없이 운영 서버에 직접 bundle로 반영했다. 아래 로컬 미반영/이전 버전 표기는 각 시점의 이력이다.

## UI-T4R 포커스 폐기 완료 (2026-12-01, 운영 미반영)

사용자 요청으로 포커스/미드나이트 옵션과 전용 CSS·디자인 감사 예외를 제거했다. 신규 테마는 페이퍼 스튜디오·소프트 포커스2종이 구현되어 선택 가능하며 기존 시스템/라이트/다크도 유지한다. 기존 midnight 저장 원본은 변경하지 않고 기존 시스템 fallback으로 표시한다. UI-T4 이하의 포커스/글래스 구현은 폐기 이력이다.

Web51시험·build/타입·범위 lint/형식, 남은2테마의 데스크톱1440/모바일390·320·기존 라이트/다크8캡처/8감사 위반0, 전환/재시작/첫 페인트/키보드/초안 보존 통과. 기존5제품 파일 해시와 페이퍼·소프트 CSS가 동일하다. 원장은 DESIGN_SYSTEM/WEB_UI_SPEC UI-T4R, 결과는 TEST_PLAN UI-T4R다. 운영 Web92581ad/API c978f24 유지. API/DB/데이터·설정/의존성/배포 변경 없음.

## UI-T4 포커스 콘셉트 교체 완료 (2026-12-01, 운영 미반영)

사용자가 기존 글래스 방향을 폐기하고 Android AI Glasses 디자인 원칙을 참고한 새 콘셉트 하나를 요청했다. DESIGN_SYSTEM UI-T4를 원장으로 단색 어두운 바탕·밝은 본문·작은 파란 강조·둥근 버튼과880px 읽기/작성 폭을 구현했다. 테마 표시 이름은 포커스이며 저장 ID midnight는 유지한다. 이전 골드·유리·질감 자산을 제거했고 다른5테마/데이터/설정/초안은 보존했다. 기존 UI-T3F 이하의 시각 상태는 역사적 기록이다.

Web51시험/11파일·build/타입·범위 lint/형식, 브라우저181캡처/180감사 위반0, 별도 시안3폭/선택창/목록 복귀·초안 보존 통과. 기존5제품 파일 해시와 다른 테마 CSS가 동일하다. 첫 전환 하네스의 닫힌 메뉴 조회 오류를 수정한 후 최종 검증했으며 실제 제품 실패가 아니었다. 결과/제한은 TEST_PLAN UI-T4, 순서/범위는 IMPLEMENTATION_PLAN UI-T4, 상태 호환은 WEB_UI_SPEC UI-T4다.

새 의존성/API/DB/설정/운영 변경 없음. 운영 Web92581ad/API c978f24 유지, 실기기 Safari/모바일 키보드·보조기술은 미검증이다. HA-01~03 극단 비율 및 HC-01 경합 보류는 유지한다. 후속은 사용자 디자인 피드백 또는 별도 배포 요청이다.

## UI-T3F 실제 배경 투과 글래스 완료 (2026-12-01, 운영 미반영)

Apple regular/clear 및 Microsoft Acrylic 실제 예시를 조사한 뒤 midnight의 표면 그라데이션을 제거했다. 42% 검은 tint·18px backdrop blur/120% saturation·얇은 경계/그림자를 조합하고 작성창은 별도 ::before에 적용했다. 자체 검은 판재 SVG를 사용하며 나머지5테마/기능/저장·기존 작업을 보존했다. 현행 기준은 DESIGN_SYSTEM/WEB_UI_SPEC UI-T3F다.

Web build/타입·형식/lint, 182 UI 캡처/181감사 위반0·실제 배경 on/off 픽셀 흐림·모바일320/390/선택창·투명도 감소/강제 색상·미지원 규칙 모의·배경 픽셀 대비·기존7파일 해시/다른 테마 CSS 보존 검증 통과. 비교 시안3종의1080/390/320px 및 이동/입력 포커스도 통과했다. 중간 투과 결함과 최종 수치/한계는 TEST_PLAN UI-T3F에 기록했다. API/DB/의존성 변경·운영 서버 접근/배포 없음, 운영 Web92581ad/API c978f24 유지.

## UI-T3B 블랙·선택적 글래스·배경 조사 완료 (2026-12-01, 운영 미반영)

midnight의 검은 면적을 늘리고 큰 구역을 매트로 정리했다. 골드는 Primary·선택 카드/포커스·브랜드에 집중하고 글래스는 작성창/사용자 말풍선/활성 대화 카드/새 대화·첨부 버튼으로 제한했다. 별/성운을 제거하고 자체751byte SVG의 무광 미세 질감을 기본 제안으로 구현했다. 디자인 원장은 DESIGN_SYSTEM UI-T3B, 상태는 WEB_UI_SPEC UI-T3B/T3다. MOO 종이·B&O 가공 금속·Cosentino 석재를 참고한3후보 비교 시안도 제공한다. 금속/석재는 제품 옵션이 아니며 배경 취향은 후속 피드백 대상이다.

Web build/타입·CSS/감사 형식·감사 lint, UI181캡처/180감사 위반0·배경3장 전체 픽셀 대비·질감 asset200/MIME·글래스 허용/금지7곳·기존 제품6파일 해시 동일 검증 통과. 별도 비교 시안6상태·실제 이전/다음 및 입력 포커스 통과. 상세 결과/한계는 TEST_PLAN UI-T3B. 기존 데이터·설정/다른5모드·UI-HB/HR를 보존했고 운영 서버 접근/배포·API/DB/의존성 변경은 없다. 운영 Web92581ad/API c978f24 유지.

## UI-T3A 앰버·골드 팔레트 완료 (2026-11-30, 운영 미반영)

사용자가 선택한 차콜·앰버/골드로 midnight의 배경/별·성운/유리 반사·버튼·포커스를 변경했다. 본문은 따뜻한 아이보리, 보조 글자와 입력 경계는 밝은 중립색으로 대비를 확보했다. 시각 원장은 DESIGN_SYSTEM UI-T3A, 동작 계약은 WEB_UI_SPEC UI-T3A/T3다. 다른 테마·저장 ID/기존 데이터·설정·초안과 UI-HB/HR/T3G 기능은 유지한다. 이번 제품 diff는 themes.css의 색상값뿐이다.

Web production build/타입·Prettier, 브라우저170캡처/169감사 위반0 및 별도 배경3장 픽셀 대비 통과. 기존 제품/감사7파일 해시와 CSS 비색상 구조 동일. 실기기·모의 API 한계는 TEST_PLAN UI-T3A. 운영 서버에 접근하거나 배포하지 않았으며 Web92581ad/API c978f24 유지, API/DB/의존성 변경 없음.

## UI-T3G 우주 배경 글래스 완료 (2026-11-30, 운영 미반영)

사용자 참고 이미지와 추가 universe 요청을 반영해 midnight에 CSS 별빛/푸른·보라 성운, 68% 반투명 패널과 유리 반사/경계 하이라이트, 허용 표면18px blur를 적용했다. 가독성을 위해 본문 바탕은 짙게 유지하고 밝은 별의 불투명도를 낮췄다. 작성창 본체의 filter 금지·모바일 패널 좌표와 기존 데이터/설정·테마·UI-HB/HR를 보존한다. 시각 원장은 DESIGN_SYSTEM UI-T3G, 동작은 WEB_UI_SPEC UI-T3G/T3다.

Web build/타입·범위 lint/형식, UI181캡처/180감사 위반0 및 배경3장의 전체 픽셀 대비 검증 통과. 저장/초안/OS/첫 화면/모바일·모델/추론/템플릿/비교·로그인/게스트/관리자 회귀를 확인했다. 상세 수치/한계는 TEST_PLAN UI-T3G. 운영 서버 접근·배포 없이 기존 Web92581ad/API c978f24를 유지한다. 새 의존성·외부 이미지·API/DB 변경은 없다.

## UI-T3 선택형 테마 3종 완료 (2026-11-30, 운영 미반영)

페이퍼 스튜디오(paper), 미드나이트 글래스(midnight), 소프트 포커스(soft)를 실제 테마 선택에 추가했다. 색상뿐 아니라 버튼·카드·선택 패널 모서리, 그림자, 제목 서체와 일부 표면 표현이 달라진다. 기준은 DESIGN_SYSTEM/WEB_UI_SPEC UI-T3다. 기존 시스템/라이트/다크와 modelnaru-theme 저장값, 작성 초안·대화 설정 및 UI-HB/HR 변경을 보존한다. 공통 정의 theme.ts와 새 테마에만 적용되는 themes.css를 사용하며 의존성/API/DB 변경은 없다.

Web51시험·타입/production build·범위 lint/형식, 브라우저501캡처/500디자인 감사 위반0 통과. 실제 메뉴 전환·새로고침 복원·초안·OS 명암 변화·잘못된 저장값 fallback·hydration 전 선택 적용·키보드 및 일반 모바일을 확인했다. 임시 모의 데이터만 사용했으며 운영 서버에 접근하거나 배포하지 않았다. 운영 Web92581ad/API c978f24 유지. 실기기/키보드 한계와 기존 보류 결함은 TEST_PLAN UI-T3를 따른다.

## UI-HR 모바일 복귀 버튼 완료 (2026-11-30, 운영 미반영)

HC-02 ‘대화로 돌아가기’에 기존 quiet-button을 연결했다. 이번 제품 변경은 chat-workspace.tsx의 클래스 한 곳뿐이며 CSS/핸들러/상태/API/DB/설정은 추가 변경하지 않았다. 두 테마320×568/390×844/767×900 총6캡처,1px solid/8px/44px/hover·키보드·복귀·초안 보존 및768/1024/1440 숨김 검증, Web build/타입·범위 lint/형식 통과. 계약/증거는 WEB_UI_SPEC/TEST_PLAN UI-HR. 극단적 비율 최적화는 사용자 요청으로 보류하고 다른 감사 항목을 확대 구현하지 않았다. 기존 UI-HB 등 미커밋 변경은 보존했으며 운영 Web92581ad/API c978f24는 그대로다.

## UI-HC 전체 UI 감사 완료 (2026-11-30, 미해결 5건)

UI-HB를 포함한 최신 로컬 build에 R3/N10/N11/비교 전체 회귀를 새로 실행해 통과했다. 추가 경계/버튼/요청 순서까지397캡처·396페이지 감사/지정 토큰 위반0/pageerror0/외부0. 기본 시안과 최근 취소/더보기/로그아웃 개선은 유지됐다. 단, 전체 정상 판정은 아니며 **기존 HA-01~03과 HC-01 초기 추가 목록 요청 취소, HC-02 모바일 복귀 버튼 스타일 불일치까지5건 미해결**이다. 결함 원장은 UI_UX_AUDIT UI-HC, 근거/한계는 TEST_PLAN UI-HC.

검사 중 제품3파일 해시 동일, 기존 미커밋10파일 보존. 운영 Web92581ad/API c978f24에 접근·배포하지 않았고 API/DB/설정 변경 없음. UI-HB는 로컬 완료·운영 미반영을 유지한다. 다음은 사용자 피드백/개선 요청이며 이번 감사 결과만으로 자동 수정·배포하지 않는다.

## UI-HB 보조 버튼 개선 완료 (2026-11-30, 운영 미반영)

첨부 이미지의 대화 설정 ‘취소’를 중립 배경/1px 테두리/본문색으로 명확히 표시하고, 목록 ‘대화 더 보기’와 계정/상단 메뉴 ‘로그아웃’에 기존 quiet-button을 연결했다. 두 테마의 hover·disabled·키보드 포커스/44px 클릭영역과 설정 저장·삭제 위계를 유지한다. 계약은 WEB_UI_SPEC UI-HB, 작업 범위는 IMPLEMENTATION_PLAN UI-HB다.

제품3파일 외 신규 기능·의존성·API·DB·저장 설정 변경 없음. Web build/타입·범위 lint/형식·로컬 두 테마×320/390/1440px 총30캡처/42버튼 측정 통과, 디자인 위반/pageerror/외부 요청0. 취소 미저장 확인·저장값 보존, 추가 목록 조회 및 로그아웃 이동 확인. TEST_PLAN UI-HB에 재현 코드와 초기 로딩 경계/실기기 한계를 기록했다. UI-HA 감사 변경과 미해결3건은 보존하며 이번 제품 변경은 미커밋·미배포다. 운영 Web92581ad/API c978f24는 그대로다.

## UI-HA 운영 UI/UX 감사 완료 (2026-11-30, 개선 3건 미구현)

운영 Web92581ad/API c978f24를 기준으로 시안 일치와 모바일 경계를 검사했다. 단일56px 상단·기존 두 줄 입력창·계정/더보기·선택창400px/템플릿 접힘은 반영됐다. 일반 데스크톱과 검사한 기본 모바일 세로 화면은 정상이나, **HA-01 P1 긴 입력/첨부·낮은 높이의 전송 버튼 잘림, HA-02 P2 낮은 비교 작성 영역, HA-03 P2 사이드바 목록0~4px 축소**를 재현했다. 상세 재현/원인/개선 제안과 인수 기준은 UI_UX_AUDIT UI-HA 한 곳에서 관리한다.

새208캡처(실제HTTPS127·운영자산+모의API81), 디자인 토큰 위반0/pageerror0. 토큰 검사와 기하 검사 결과를 구분하며 전체 정상 판정은 아니다. 동일 운영 버전의 이전 R3/비교/N11 회귀 증거도 대조했다. 실제API mock5/유료0·중요8테이블/보호파일6/첨부6 보존과 임시 fixture/자격증명/container 정리 통과. 근거·fixture 한계·실기기 미검증 항목은 TEST_PLAN UI-HA.

제품/운영 설정·DB schema/배포 변경 없이 N10의 배포 자산 연결 시험과 감사 문서만 로컬 수정했다. 다음 개선은 HA-01→02→03을 권장하며 아직 구현하지 않았다. 이 감사 완료를 제품 결함 해결/재배포 완료로 해석하지 않는다.

## UI-HD 운영 배포·검증 완료 (2026-11-30)

Web 제품92581ad76f0b205cc5ad331cc1868b6b25a408ea를 운영 반영했다. 단일56px 도구줄·계정/더보기 메뉴·빈 상태줄0px·실패 안내 정리와 기존 두 줄 입력창 보존을 배포 화면에서 확인했다. API c978f24 image/container 및 DB28migration은 유지했다. UI 계약은 WEB_UI_SPEC UI-H, 작업은 IMPLEMENTATION_PLAN UI-HD, 실행/복구는 DEPLOYMENT_RUNBOOK UI-HD를 따른다.

사전 backup-20261129T152420Z-6ae9d69c checksum·네트워크 없는 격리복구33테이블/credential 복호화/ready 첨부6 통과. 전환 전32테이블 전체행·사후 중요8테이블·보호파일6/첨부6 hash/API·DB container/28migration 일치. 실제 API mock5/유료0, 실제UI32+배포Web 모의API303=335디자인 상태 위반0/pageerror0·외부 요청0. 공개HTTPS6/내부TLS6·4서비스healthy, API116/Web4로그에 미처리·치명·framework 예외0. 임시 사용자/Provider·자격증명·source·시험 container 정리 및 백업/rollback/증거 보존을 완료했다.

제품 이후 문서는 직접 bundle/ff-only로 서버에 기록하며 추가 image 교체는 없다. GitHub 전송 제한은 유지한다. 상세 증거/실기기·실제 TOTP/외부 Provider 한계는 TEST_PLAN UI-HD. 아래 UI-H 로컬 미반영 표현은 배포 전 이력이다.

## UI-H 대화 중심 화면 완료 (2026-11-29, 로컬 검증·운영 미반영)

승인된 수정 시안대로 사용자/게스트 중복 헤더를 제거하고56px 대화 도구줄로 통합했다. 브랜드/계정 메뉴는 사이드바, 내보내기/계정 기능은 상단 더보기에서 접근한다. 기존 두 줄 입력창·모델/추론/템플릿400px/모바일12px·비교 설정 및 저장/초안은 유지했다. 빈 상태줄은0px, 실제 진행 안내는 유지하며 실패/중지 안내를 재생성과 묶고 부분본문·실제 출처·분기를 보존했다. 원장은 WEB_UI_SPEC UI-H, 수행 계약은 IMPLEMENTATION_PLAN UI-H다.

메인이 baseline6cbf2c7 clean부터 단계별 검증 후 다음 구현을 진행했다. 기존 제품4개(entry-workspace/chat-workspace/chat-icons/styles)와 신규 chat-workspace-menu1개, 기존 브라우저 시험3개 및 관련 문서만 변경했다. Web42시험/타입/build/범위 lint/형식, R3 92/N10 56/N11 192/비교20캡처 통과. 총360캡처 중 전체 페이지359상태 디자인 위반0, pageerror/외부·운영API요청0. 1440×900 실제 본문694px·작성창134px/textarea56px. 자세한 증거·시각 검토·실기기 한계는 TEST_PLAN UI-H에 있다.

미커밋 로컬 변경이며 운영 Web8cf035dc4215044fb3c72c45704b598a8a2cbc2e/API c978f24는 변경하지 않았다. API/DB/migration/의존성/인증 정책/운영 설정 변경과 실제 Provider 호출 없음. 다음은 사용자 확인 또는 별도 배포 요청이며 운영 배포 검증 완료로 해석하지 않는다.

## UI-C4D 운영 배포·검증 완료 (2026-11-29)

Web 제품 `8cf035dc4215044fb3c72c45704b598a8a2cbc2e` 운영 반영 완료. 모델/추론/템플릿 최대400px·모바일 양옆 최소12px, 템플릿 제목/개요+기본 접힘 및 본문 스크롤/버튼 고정을 배포 화면에서 확인했다. API는 기존c978f24 이미지·container를 유지했다. 원장은 COMPOSER_UX_SPEC C4, 실행·복구는 DEPLOYMENT_RUNBOOK UI-C4D다.

사전 `backup-20261128T165101Z-90b87ff5` checksum·격리복구33테이블/credential 복호화/첨부6 검증 통과. 전환 전32테이블 전체행, 사후 중요8테이블, 보호파일6·첨부6 hash/API·PostgreSQL container/28migration 동일.4서비스healthy, 외부HTTPS6/내부TLS6, API/Web 미처리·치명·framework 예외0. 실제 API mock5/유료0, 임시 계정/Provider·자격증명 제거. 실제UI24+배포자산R3 73/비교20=117상태 디자인 위반0/pageerror0, fixture 운영API요청0. 기존 로컬 Web42·타입/build/lint 결과도 유지했다.

전송 source·builder/restore/smoke 임시 자원은 정리하고 백업/rollback/증거는 서버에 보존했다. 제품 이후 문서 기록만 직접 bundle/ff-only 동기화한다. Provider 과거 오류의 하위 원인은 이번 UI 배포와 별개로 미확정이며 PROVIDER_CONTRACT_TESTS UI-C3E의 근거/해결 방법을 따른다. 아래 로컬 미반영 문구는 이전 시점 기록이다.

## UI-C4 선택창400px·템플릿 요약 완료 (2026-11-29, 로컬 검증·운영 미반영)

모델/일반 추론/템플릿 선택을 최대400px·모바일 양옆 최소12px로 통일했다. 템플릿은 제목/최대2줄 개요만 기본 표시하고 전체 설명·모델 선택·시스템 프롬프트·설정은 네이티브 details에 접었다. 헤더/취소·적용은 유지하고 본문만 스크롤해 장문이 버튼을 밀어내지 않는다. 원문/저장/previewToken·revision·미지원 동의·취소/초안 계약은 유지했다. 원장은 COMPOSER_UX_SPEC C4.

Web42시험·타입·범위lint/Prettier/build·R3 73/비교20캡처/디자인93상태 위반0·pageerror0·외부/운영API요청0. 320~1440px와320×420에서 폭·여백·장문 접기/펼침·끝까지 스크롤 시 버튼 고정·적용/취소/경합/오류 복구를 확인했다. 제품3파일과R3 harness만 변경, API/DB/설정/의존성·배포 변경 없음. 기존 UI-C3E 조사 문서 변경을 보존한 미커밋 상태이며 운영API/Web c978f24는 유지한다.

Provider 조사: 사용자에 따르면 DevPass 화면에 오류 확인 항목이 없어 외부 로그인 대기를 종료했다. 확정 가능한 원인 위치/데이터와 해결 방안·하위 원인 미확정은 PROVIDER_CONTRACT_TESTS UI-C3E에 정리했다. 공급자 지원팀 회신이나 안전한 오류 분류 증거가 오기 전 상세 원인을 단정하지 않는다.

## UI-C3E Provider 추가 조사 (2026-11-29, 부분 확인·외부 로그 대기)

서버 SSH에서 원래 오류2건과 직후 성공 재생성의 같은 모델/부모 입력/전체 생성 설정을 대조했다. 실패는 앱에서 Provider SSE 오류를 공통 코드로 바꾼 경우이며 상세 원인은 기존 앱 저장 계약상 복구할 수 없다. 코드/DB/로그 보존 근거와 정확한 시각은 TEST_PLAN UI-C3E다. 사용자가 외부 LLMGateway 브라우저 로그인을 선택했고 수동 제어 반환을 기다린다. 실제 Gateway 오류 code/message/라우팅을 받기 전에는 원인을 과부하·추론값·토큰 한도 등으로 단정하지 않는다. 운영/API/Web/데이터/설정 변경 없음. 선택창400px 통일은 제안 상태다.

## UI-C3D API/Web 운영 배포·검증 완료 (2026-11-29)

API/Web 제품 `c978f249d1c471b0c07122e5c3b9b94812ebffcd`를 함께 운영 반영했다. 사전 `backup-20261128T160040Z-665d5e59` checksum·격리 복구33테이블/credential/첨부6 검증 통과. 전환 전32테이블 전체행과 보호파일6·첨부6 hash 동일, 사후 중요8테이블·같은 파일·PostgreSQL container·28migration 동일. API/Web만 새 이미지로 교체했고4서비스healthy·외부HTTPS6/내부TLS6·API/Web 미처리/치명/framework 예외0을 확인했다.

실제 API smoke(임시 사용자·로컬 모의 Provider)에서 로그인/생성/재생성/비교/수정·삭제/검색·내보내기/출처·직접 effort 및 출력 한도 필드의 실제 wire·저장·잘못된 입력400·기본값 보존 통과. 최종 mock5회·유료0회, 시험 fixture 제거. 실제 사용자UI24캡처와 배포 Web R3 65/비교20상태(모의API·운영API요청0), 디자인109상태 위반0/pageerror0. 첫 UI 자동화의 접힘 상태 처리 보완 후 동일 기준으로 재검증했다. 실패 경과/검증 한계는 TEST_PLAN UI-C3D를 참조한다.

임시 전송 source·builder/복원/smoke container·시험 자격증명 제거. 서버 `tmp/ui-c3-deploy-20261129`의 private 증거와 백업·API/Web rollback 이미지 보존. 제품 이후 기록 commit은 검증 helper/문서만 포함하며 제품 이미지는c978f24를 유지한다. GitHub 전송 없이 승인된 서버에 bundle/ff-only 동기화. 아래 로컬 미반영 상태는 이전 시점 기록이다.

## UI-C3 후속 개선 (2026-11-29, 로컬 구현·검증 완료)

재생성 확인창 취소→재생성 순서/우측 묶음, 템플릿 우측 위308px·새로고침 검색 위 우측, 커스텀 추론 문자열 우선 입력, 출력 한도 전송 방식을 최대 출력 토큰 다음 설정으로 이동했다. AI_INTEGRATION_SPEC UI-C3/COMPOSER_UX_SPEC C3가 계약 원장이다. 새 출력 필드는 기존 JSON 설정을 사용하고 구형/미설정 동작을 보존한다. DB/의존성/운영 데이터 변경 없음.

API288통과/기존 실DB17skip, Web42·API/Web 타입/build·변경 lint/형식, R3 65+비교20캡처/디자인 위반0 통과. 상세 경과/한계는 TEST_PLAN UI-C3. 운영 오류2건은 LLMGateway HTTP200 스트림의 첫 upstream error event로 확인했으며 하위 원문 원인은 보관되지 않아 미확정이다. 후속4건도 같은 이벤트 오류였고 이번 UI 변경으로 해결됐다고 보지 않는다.

98a4fd2 이후 미커밋 로컬 변경이며 운영은 Web9713b45/API850263c 그대로다. 다음 운영 반영은 API/Web 동시 배포·새 백업/검증이 필요하다. GitHub 전송 제한 유지.

## UI-C2D 운영 배포·검증 완료 (2026-11-29)

사용자 요청으로 Web9713b45eb876890888224f3f649778d973cb19f4를 운영에 배포했다. API850263c·원래 API/PostgreSQL container·28migration·계정/설정/키/첨부 유지. 사전 backup-20261128T145654Z-04f4936c checksum/33테이블 격리복구·credential/첨부6 확인, 전환 시 기존32테이블 전체행 및 보호파일6·첨부6 hash 보존, 최종4서비스healthy.

실제 API 무료 fixture와 사용자UI20상태, 배포 Web R3 59/비교19상태, 총98캡처/디자인98상태 위반0 및 외부HTTPS/내부TLS6조건 통과. 사후 hash 차이는 운영 재개 후 기존 한 대화의 사용자 요청·재생성·분기 선택으로 확인했다. 백업 복구 DB와 열별 비교로 원래209메시지/57분기 및44대화의 실제 설정을 보존했고, 특정 대화의 상태 메타데이터3열과 백업 이후 추가행만 구분하여 최종 verify를 통과했다. 원래 데이터/사용자 활동을 삭제하거나 되돌리지 않았다. 상세 근거와 Provider 관찰/검증 한계는 TEST_PLAN UI-C2D가 원장이다.

임시 사용자/Provider/대화·자격증명·builder/복원·진단·smoke container·전송 폴더 정리 완료. 백업/rollback Web 및 tmp/ui-c2-deploy-20261128 private 증거 보존. 제품 이후 커밋은 보존 검사 도구·기록 문서만 포함해 서버에 ff-only로 연결하며 Web 이미지는9713b45 그대로다. GitHub는 이전 전송 권한 제한으로 미동기화. 아래 운영 미반영 문구는 과거 이력이다.

## UI-C2 작은 설정 패널 완료 (2026-11-28, 로컬 검증·운영 미반영)

추론 최대360px·템플릿 최대440px·비교 상세 최대480px의 비모달 패널을 구현했다. 필수 조작 우선/고급 정보 접기, 작성창 크기 유지, visualViewport 경계 보정, 외부 클릭 초안 보존을 적용했다. 비교 작성 모드는 유지하며 큰 화면의 A/B 상세는 요약 위에 열린다. 모델 메뉴와 새 패널이 동시에 남는 문제도 실제 재현 후 수정했다. 배치 계약은 COMPOSER_UX_SPEC C2, 시각 토큰은 DESIGN_SYSTEM이 원장이다.

추론→템플릿→비교 순차 gate 후 Web41·typecheck/build·변경 범위 lint/형식 통과. R3 59/비교19/N10 56, 총134캡처/디자인134상태 위반0·브라우저 오류/외부요청0. 실제 대표 화면 확인 및 작은420px 높이·A/B 격리·초안/오류/미리보기 충돌 회귀를 포함한다. 자세한 검사 보완과 실제 기기 미검증은 TEST_PLAN UI-C2를 따른다.

baseline1a97c35 이후 로컬 미커밋 변경이다. 제품6파일·시험2파일·관련 문서만 수정했고 API/DB/패키지/운영 설정·기존 데이터는 변경하지 않았다. 새 배포나 GitHub 업로드는 수행하지 않았다. 운영 Web b516bea/API850263c는 아래 UI-CD 상태 그대로다. 다음 작업은 사용자 UI 인수 또는 별도 배포 요청이다.

## UI-CD 운영 배포·검증 완료 (2026-11-28)

UI-C/A2 Web 제품b516bea38f9220675abb980eb995617e99127215를 운영에 반영했다. API850263c와 기존 DB28migration·계정·설정·키·첨부 유지. 사전 backup-20261128T140012Z-136efcf2 checksum 및 격리 복구를 통과했고, 전환 중 기존32테이블 전체행 hash·보호파일6·첨부6 동일성을 확인했다. API/PostgreSQL 원래 container 유지, 최종4서비스 healthy.

실제 HTTPS/인증 경계, 임시 사용자 실제 API와 UI16캡처, 배포 Web 모의 API260캡처/259디자인 상태 통과. 합계276캡처/275디자인 상태 위반0, 유료호출0, 시험 데이터 정리 완료. 상세 근거·검사 도구 최초 실패와 보완·미검증 범위는 TEST_PLAN UI-CD, 실행/복구 기록은 DEPLOYMENT_RUNBOOK UI-CD가 원장이다. 실제 관리자 자격증명/TOTP 성공 로그인·실기기 보조기술·유료 Provider는 이번에 검사하지 않았다.

GitHub push는 자동 승인 검토에서 해당 외부 전송의 명시적 권한 부족으로 거절되어 Git bundle을 승인된 운영 서버에 직접 반영했다. 로컬/서버의 배포 이력은 보존하며 GitHub 원격 브랜치는 미동기화다. 제품 이후 기록 commit은 시험 도구/문서만 포함한다. 아래 로컬 완료·미배포 문구는 이전 시점 이력이며 현재 상태는 이 절을 따른다.

## UI-C/A2 전체 구현·로컬 검증 완료 (2026-11-28)

사용자 승인한 추론 펼침→템플릿 목록·미리보기→비교 작성 모드와 관리자 개선 A1~A5를 모두 구현했다. C1/C2/C3/C4/C5/A1/A2/A3/A4/A5 순서로 각 검증 gate를 통과한 뒤 다음 단계에 착수했다. 단계 기록은 아래에 보존하며 이 절이 최신 상태다.

최종 검증: Web41시험·typecheck·Next build·변경 범위eslint/prettier 통과. N10 56/R3 51/비교17/N11 192, 총316캡처·디자인315상태 위반0, pageerror/외부요청0. 템플릿409→최신대화·미리보기 재조회, 적용성공 후 GET실패→조회만 재시도, A/B설정 격리·Enter·동일키 재확인, 낮은360×600 작성창, 관리자 초안 보호·알림·로그인필드·공통확인·필터초기화 검증을 포함한다. 전체 캡처를 육안 판정했다고 주장하지 않으며 자동 검사와 대표 화면 직접 확인을 병행했다.

시작 HEAD72cbc2b의 기존 UI-C 계획/UI-A2 검사 문서 변경을 보존했다. 소스 변경은 Web UI/로컬 브라우저 검사와 관련 문서이며 API/DB/migration/패키지/배포환경 변경0. 운영 Web b78c7bf/API850263c는 그대로다. 커밋·push·배포는 이번 요청에서 수행하지 않았다. 실제 Provider 유료 호출·운영 계정·DB·실기기 키보드/스크린리더 검증은 범위 밖이다. 추가 구현 미결정 없음; 다음은 사용자 인수 또는 별도 배포 요청이다.

## UI-A2 A5 모델 필터 초기화 완료 (2026-11-28)

검색어/Provider/즐겨찾기/이미지/웹검색 필터를 한 번에 초기화하고 검색 입력으로 포커스를 돌린다. 선택모델/저장된즐겨찾기/API 변경0. Next build·범위lint·N10 56캡처/디자인위반0, 다섯필터 빈결과→초기화/선택과즐겨찾기보존/추가HTTP0 검증. 모든 요청 단계 gate 종료, 최종 명세·diff 점검 중.

## UI-A2 A4 공통 확인창 완료 (2026-11-28)

대화/메시지/전송기록/Provider/커스텀모델/사용자/템플릿 삭제의 native confirm을 공통 ChatDialog로 교체했고 같은 경로의 재생성 사용량 확인도 통일했다. 취소 우선·Escape·포커스복귀·중복확인차단·해제시취소, 기존 영향문구/API 보존. typecheck/build·범위lint·N10 56/R3 51/N11 192캡처/디자인위반0 통과. A5 착수 가능.

## UI-A2 A3 로그인 오류 접근성 완료 (2026-11-28)

사용자/관리자 자격증명·TOTP·게스트 코드 오류에 안정적인 오류ID/aria-invalid/aria-describedby/필드포커스를 연결했다. 새 입력 때 이전 오류를 해제하고 서버/제한/만료 오류는 입력 오류와 구분한다. 인증API/계정/단계동작 보존. 범위lint·Next build·N11 188캡처/디자인187위반0 통과. A4 착수 가능.

## UI-A2 A2 관리자 알림 통일 완료 (2026-11-28)

Provider·사용자·권한·서버·요약·제목·템플릿·사용량·로그 오류를 alert/assertive, 성공을 status/polite로 통일. 오류/성공 문자열 공유 컴포넌트는 결과 종류를 별도 상태로 보존한다. 범위lint·Next build·N11 188캡처/디자인187위반0/HTTP542·pageerror0, Provider/사용량 실패 및 제목 실패→성공 role전환 검증. A3 착수 가능.

## UI-A2 A1 미저장 입력 보호 완료 (2026-11-28)

관리자 메뉴 이동 시 공통 확인창으로 계속 편집/버리고 이동을 제공한다. 입력값 복사 없이 form 식별자만 메모리 추적하고 실제 저장성공/reset/명시폐기/닫힌 편집폼에 한해 보호 해제. 처리중 요청은 메뉴 이동을 대기한다. Web41·typecheck/build·범위lint·N11 188캡처/디자인187위반0. 미저장 보존·폐기·실패후보호·Escape·취소기본포커스·기존저장회귀 통과. A2 착수 가능.

## UI-C C5 통합 검증 완료 (2026-11-28)

N10 56/N11 188/R3 51/비교16 총311캡처·디자인310상태 위반0, 모의API pageerror/외부요청0. 템플릿 적용후조회실패→조회만재시도·비교 슬롯변경의 다른슬롯보존·접힌미적용비교전송차단을 추가검증했다. 적용 중 공통잠금/스크롤 높이변화의 하단따르기/초안revision 확인을 보완했다. A1 착수 가능. 운영 미반영.

## UI-C C4 비교 작성 모드 검증 완료

모달 대신 대화별 A/B 작성 초안·인라인 슬롯 설정·일반 작성 복귀·두 모델로 전송을 구현했다. 빈 작성 상태 진입/동일 모델 선택 금지/실패초안보존/응답불명 동일 요청확인/접수성공 일반복귀를 확인. Web41·타입포함build·범위lint·비교16캡처/디자인위반0 통과. 발견한 전송버튼 폭·모바일 최소글꼴 크기를 수정 후 재검증했다. C5 통합 검증 착수 가능.

## UI-C C3 템플릿 목록·미리보기 검증 완료

인라인 검색 목록/자동 미리보기/접기 초안 보존을 구현했다. 최신 선택만 반영하고 미지원 제외 확인·version/revision/previewToken 계약을 유지한다. 적용 후 조회 실패와 응답 불명을 구분해 재적용 대신 조회를 제공한다. Web41·typecheck/build·범위eslint 및 R3 51캡처/디자인위반0 통과. 지연된 첫 미리보기와 두 번째 선택 경합/검색빈결과/접기재열기추가요청0 확인. C4 착수 가능. 운영/API/DB 변경0.

## UI-C C2 추론 펼침 검증 완료 (2026-11-28)

일반 추론을 작성창 위 region으로 전환하고 대화/모델별 초안·접기/취소·revision 확인·미적용 전송 차단을 연결했다. Web41시험·타입/build·범위lint/형식 및 R3 51캡처/디자인위반0 통과. 새 region 이름 중복/JSX 닫힘 오류를 수정 후 재검증했다. 브라우저는 접기/재열기값 유지·API추가0·미적용전송차단·저장실패초안/디폴트PATCH/커스텀재시작복귀를 확인. 비교 내부는 C4까지 기존 대화창이며 C3 착수 가능. 운영/API/DB 변경0.

## UI-C C1 검증 완료 (2026-11-28)

공통 ComposerPanel/메모리 초안 helper·CSS 기반을 추가했다. 아직 실제 도구는 기존 UI이며 C2부터 통합한다. Web41시험·typecheck 포함 build·범위eslint/prettier·N10 56캡처/디자인위반0 통과. API/DB/의존성 변경0. C2 착수 가능.

## UI-C 작성창 개선 계획 작성 완료 (2026-11-28, 구현 미착수)

추론 펼침·템플릿 목록/미리보기·비교 작성 모드 방향을 사용자 승인으로 설계했다. COMPOSER_UX_SPEC가 예정 화면·상태 계약, IMPLEMENTATION_PLAN UI-C가 C0~C5 순서/정확한 파일범위·중단/검증 gate, TEST_PLAN UI-C가 미실행 시험 계획이다. 현재 완료는 문서 작성/정합성 확인뿐이며 C1~C5 구현·검증·배포는 시작하지 않았다. UI-A2 미커밋 검사 결과를 보존했고 이번 범위와 별도로 유지한다. 기존 API/DB·설정·제품 소스·운영 서비스 변경 없음.


## UI-A2 전체 UI/UX 검사 완료 (2026-11-28, 제품 변경 없음)

현행72cbc2b/UI-L3D를 기준으로 Web build·40단위시험·N11/N10/R3/비교311캡처/디자인310상태 위반0을 확인했다. 추가 모의 실패 재현에서 관리자 메뉴 전환의 미저장 Provider 초안 소실, 관리자 오류 알림 의미 불일치, 로그인 오류-입력 연결 누락3건을 확정했다. 선택 제안2건과 상세 우선순위·코드/재현/인수·미검증 한계는 [UI_UX_AUDIT.md](UI_UX_AUDIT.md)가 검사 결과 원장이다. 원장 시각정책은 DESIGN_SYSTEM을 유지한다. 제품 소스·DB/API/설정·운영 서버는 변경하지 않았고 발견 사항은 아직 미수정. 다음 작업은 결과 검토와 개선 범위 확정이다.


## UI-L3D 운영 반영·검증 완료 (2026-11-27)

Web 제품b78c7bfa91d1966da4910f3b1157d735d240dd26 배포 완료. 사전 backup-20261127T005949Z-38f93d37 및33테이블 격리 복구/credential·첨부6 검증 통과. 기존32테이블·보호파일/첨부 hash·API/DB container·28migration 보존,4서비스healthy. 실제 운영Web을 대상으로 light/dark·8폭·게스트 링크 유무·오류 상태64조건에서 양쪽 top/bottom/height 차이1px 이내와 모바일 세로배치·가로 넘침 없음/pageerror0 확인. 이 브라우저 검사는 모의 인증API이며 운영API 요청0; 별도 공개HTTPS4조건과 내부TLS 검증 통과. API 기능 변경이 없어 실제계정 로그인/유료 호출은 재실행하지 않았다.

서버 tmp/ui-l3-deploy-20261127/state.json 및 결과JSON·백업·modelnaru-ui-l3-rollback-web:20261127 보존. 배포 도구는 scripts/deploy-ui-l3.py, baseline ce96a8d 전용이므로 재사용 전 새 계약 필요. build→deploy→verify 각 성공 후 진행했다. 검증 후 /tmp/modelnaru-ui-deploy-l3-20261127 전송폴더 정리, builder/복원 컨테이너 자동 제거. 이전 미배포 문구는 과거 기록. 다음 작업은 사용자 운영 피드백이다.


## UI-L3 메인 높이 정렬 완료 (2026-11-27, 운영 미반영)

메인 데스크톱의 안내/로그인 시작·끝·높이를 stretch로 통일하고 왼쪽 상단48px 여백을 제거했다. 작은 화면/관리자·게스트/인증·데이터·설정 보존. 기준 WEB_UI_SPEC UI-L3, Web build/64개 브라우저 조건·형식 검증은 TEST_PLAN UI-L3. 로컬 미커밋이며 운영 제품850263c는 그대로다.


## UI-L2D 운영 배포 완료 (2026-11-27)

제품850263c9da1ef1366cbb78b42cb7821ad413b473을 기존 mihoservice_server /home/totquf4171/modelnaru-git에 API/Web 함께 배포했다. 메인은 사용자 로그인만, 관리자 주소는 https://chat.mihoservice.xyz/admin/login 이며 ID·비밀번호→TOTP 순서다. 기존 계정/DB28migration/발급 세션/config/키/첨부를 유지했다. 사전 backup-20261127T004424Z-7f9258c1 checksum·33테이블 격리복구/credential 복호화/첨부6 검증 통과. 전환 전 기존32테이블 전체 hash와 보호파일6·첨부6 byte/hash 동일, PostgreSQL container 동일. 최종4서비스healthy·공개HTTPS10조건·내부TLS·무료 실제API/사용자UI16캡처·배포Web188캡처/187디자인 상태 위반0을 확인했다.

최초 실제 브라우저 검사에서 모바일 viewport 변경 직후 상태 전환과 검사 사이 경합으로 멈췄다. 도구에 두 animation frame 대기를 추가한 후 동일 검사를 통과했다. 운영 앱 변경은 없었다. 사후 provider_models hash 차이는 격리 백업과 열별 비교로 기존 모델 한 개의 updated_at만 변경됨을 확인했다. 감사 로그의 관리자 enabled→disabled(00:46:13 UTC)와 일치하며 모든 모델 실제 값·행 집합은 동일했다. 이를 private state의 acceptedModelTimestampDrift에 원본/현재 hash와 근거로 제한해 기록하고 나머지 보존 검사를 유지했다. 운영 중 관리자 활동을 되돌리지 않았다.

무료 smoke는 임시 사용자·모의 Provider로 로그인/생성/비교/수정·삭제/검색·내보내기/출처/추론 override와 디폴트 보존을 검사했고 mock4회·유료0회, 생성 fixture와 자격증명을 정리했다. 배포 Web의 관리자 단계/만료/재입력/역할 이동 검사는 모의 API를 사용하며 운영 API 호출0이다. 실제 운영 API는 인증 전 접근401·잘못된 입력400·challenge 없는 TOTP401·취소204·session 미발급을 확인했다. 실제 관리자 자격증명으로 성공 로그인을 자동 수행하지 않았으므로 해당 사용자 인수는 별도다. 기존 로컬 API283/Web40 등은 TEST_PLAN UI-L2 기록을 참조하며 배포 중 불필요하게 재실행하지 않았다.

서버 tmp/ui-l2-deploy-20261127/state.json·검증 JSON과 backup·modelnaru-ui-l2-rollback-{api,web,migrate,admin-tool}:20261127을 보존한다. 제품 이후 배포 도구/문서 보완은 별도 기록 커밋으로 동기화한다. /tmp/modelnaru-ui-deploy-l2-20261127은 검증 완료 후 정리하며 builder/복원·smoke 컨테이너는 각 finally에서 제거했다. 다음 작업은 사용자 운영 피드백 처리이고 자동 reset/유료시험/재배포는 하지 않는다. 아래 미배포 표현은 이전 시점 기록이다.


## UI-L2 관리자 로그인→TOTP 완료 (2026-11-27, 로컬 검증·운영 미반영)

관리자 ID/비밀번호 서버 확인 후 TOTP 화면을 제공하고, 코드 성공 시에만 기존 session을 발급한다. 만료/재사용·client binding·취소·실패 제한과 비밀번호 DOM 제거/재입력·새로고침 동작을 포함한다. 신규 endpoint/cookie는 API_SPEC UI-L2, 보안/단일 API 프로세스·재시작 조건은 SECURITY_SPEC UI-L2, 화면은 WEB_UI_SPEC UI-L2가 원장이다. 기존 계정/DB28migration·config/키/발급된 session·사용자/게스트·legacy 두 요소 동시 API는 보존했다.

인증45시험 포함 API283통과·실DB 조건17skip, Web40·타입/build·범위 lint/형식·실제 Nest HTTP(메모리 repository) 및 N11 188캡처/187디자인 감사 위반0을 확인했다. TEST_PLAN UI-L2가 결과/한계 원장이다. UI-L을 포함한 미커밋 변경은 보존했고 운영은 Web40036a0/API d1d7dd1 그대로다. UI-L2 배포는 API/Web을 함께 갱신해야 한다.

## UI-L 로그인 경로 분리 완료 (2026-11-27, 로컬 검증·운영 미반영)

`/`에서 관리자 탭/링크/TOTP를 제거하고 사용자 로그인만 표시한다. `/admin/login` 전용 카드와 `/admin` 관리 화면·역할별 replace·관리자 로그아웃/새로고침/뒤로가기 처리를 구현했다. 기존 소개/게스트 기능과 인증 API·TOTP·CSRF·세션/계정/데이터/설정은 유지한다. 동작 계약은 WEB_UI_SPEC UI-L이다.

Web40시험·typecheck/build·범위 lint/형식, N11 실제 Next/Edge178캡처/177디자인 검사(위반0), 역할별 경계5묶음과 이전 Provider12조건 회귀를 통과했다. N13 helper2개는 진입 URL과 구문만 갱신했고 실DB/운영 로그인은 이번에 시험하지 않았다. 근거/한계는 TEST_PLAN UI-L. 시작 HEAD3f50732 이후 변경은 미커밋·미배포이며 운영 Web40036a0/API d1d7dd1을 유지한다.

## UI-FD Provider 버튼 운영 배포 완료 (2026-11-27)

UI-F Web 제품40036a0을 운영에 반영했다. API/DB·28migration·원래 데이터/설정/키/첨부를 유지했고 백업 및33테이블 격리복구,4서비스healthy·외부HTTPS/내부TLS, 실제 배포 UI176캡처/175감사 상태 위반0·버튼12조건을 검증했다. UI 시험의 API는 loopback fixture이며 운영 관리자 인증/저장 API나 유료 호출을 재시험하지 않았다. 결과 원장 TEST_PLAN UI-FD, 명령/복구 원장 DEPLOYMENT_RUNBOOK UI-FD. 임시 전송 폴더/시험 컨테이너는 정리하고 backup-20261127T000646Z-c65eef13·롤백 Web image·private state는 보존했다. 아래 UI-F 미커밋/미배포 표기는 이 배포 전 기록이다.

## UI-F Provider 버튼 후속 보완 완료 (2026-11-27, 로컬 검증·운영 미반영)

내장/커스텀 Provider 수정 취소의 공통 보조 스타일 적용, 모델 사용 중/사용 안 함 버튼의 최소 폭96px 통일을 완료했다. 기존 데이터/설정·요청/저장 동작 유지. Web typecheck/build·범위 lint/형식·N11 브라우저176캡처/175디자인 검사 상태(위반0),4조건 상태 전환 배치 동일·8조건 취소 스타일/저장 없음 검증을 통과했다. 근거와 실제 기기 검증 한계는 TEST_PLAN UI-F가 원장이다. 미커밋 변경을 보존하며 운영은 UI-D 제품d1d7dd1 그대로다.

## UI-D 운영 배포 완료 (2026-11-27)

UI-R/UI-A 개선 제품d1d7dd1을 기존 운영에 배포했다. 사전 backup-20261126T230444Z-da1a3bc2 및33테이블 격리복구, 기존28migration·전체 원래 행/설정/첨부·DB container 보존 대조를 통과했다.4서비스healthy·외부HTTPS200, 무료 실제API/추론·실브라우저16캡처 검증과 임시자원 정리를 완료했다. 정확한 수치/근거/한계는 TEST_PLAN UI-D, 복구 정보는 DEPLOYMENT_RUNBOOK UI-D를 따른다. 아래 로컬 미반영 기록은 이번 배포 이전 이력이다.

## UI-A 전체 UI 점검·개선 완료 (2026-11-27, 로컬 검증 완료·운영 미반영)

DESIGN_SYSTEM 기준으로 로그인·게스트·대화·비교·관리자/모달을 대조해 글자·제목·44px 조작영역·모서리·경계/대비·label·아이콘·매트 표면을 정리했다. 모바일 모델 메뉴, 양쪽 패널에서 가려지던 모델 선택, 긴 제목의 상단 버튼 겹침, reduced-motion까지 보완했다. 공통 자동 검사와 실제 캡처 검토를 병행했으며 기존 데이터·저장 설정·API/DB·의존성·운영 환경은 이번 단계에서 변경하지 않았다.

Web40단위시험·typecheck·프로덕션 build·전체 lint·변경 파일 포맷을 통과했다. 네 브라우저 흐름283캡처/282자동 디자인 검사 상태에서 불일치0건, pageerror/외부요청0. N10 첨부/스트리밍/IME·N11 인증/관리자·R3 메시지/추론·비교 회귀가 완료됐다. 상세 범위/오류 원인/기준선/실기기 미검증 한계는 TEST_PLAN UI-A, 작업 계약은 IMPLEMENTATION_PLAN UI-A가 원장이다. UI-R 및 UI-A 소스는 로컬 미커밋 상태이며 운영 재배포는 수행하지 않았다.

## UI/UX 개선 완료 (2026-11-27, 로컬 검증 완료·운영 미반영)

DESIGN_SYSTEM.md의13개 분야를 작성·등록하고 비교 아이콘, 사용자 말풍선 최소140px, 공통 컨트롤 경계/포커스/클릭 피드백을 적용했다. 모델 선택 오른쪽의 디폴트/커스텀 추론 게이지와 비교 모델별 설정, 관리자 추론 허용 폼 제거를 완료했다. 기존 모델 설정/API/DB는 보존하며 저장 범위의 원장은 AI_INTEGRATION_SPEC UI-R이다.

API279시험은 전체278통과 후 기존400 오류 계약에 맞춘 해당1시험 재검증으로 모두 통과했다. Web40시험, 타입/빌드/lint/포맷·문서 링크와 대화40/비교16/관리자144캡처가 통과했다. 실제 HTTP/SSE는 격리DB+모의 Provider만 사용했으며 시험 컨테이너/볼륨/터널/임시 접속정보 정리를 완료했다. 상세 근거·실 Provider/실기기 미검증 범위는 TEST_PLAN UI-R을 따른다. 기존 운영4서비스는 healthy이며 이번 UI-R 소스는 운영 미반영이다.

## R4 운영 배포 완료 (2026-11-27)

기존 데이터·설정 보존 조건으로 승인된 운영 배포를 완료했다. 제품da34e33/migration28, 사전 backup-20261126T163101Z-73a461fc 및 격리복원, 원본 행/첨부/설정 대조,4서비스healthy,외부HTTPS·로그인/생성/비교/수정삭제/검색export 무료검증이 통과했다. backup.resume 의존성 보완도 Linux 단위7·실제Docker회귀를 통과했다. TEST_PLAN 최신 절이 상세근거/제한, DEPLOYMENT_RUNBOOK이 운영/복구 절차 원장이다. 아래 미배포 기록은 당시 상태다.

## R4 현재 작업 원장 (2026-11-27)

최신 사용자 지시는 **전체 계획 순차 구현·각 단계 검증 종료 후 다음 단계 착수·기존 데이터와 설정 유지**다. 요구는 [REFACTOR_V4.md](./REFACTOR_V4.md), 순서는 [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)의 R4를 따른다. 운영 배포는 포함하지 않는다. 아래 2026-11-05 배포 결과는 당시 기록이다.

| ID | 작업 | 상태 | 근거/다음 조건 |
| --- | --- | --- | --- |
| R4-P | 선택 요구·CRUD 후속·설계 제안·작업 계획 | 문서화 완료 | REFACTOR_V4 요구 13개·PLAN R4, 사용자 이미지 보존. 문서 검증은 TEST_PLAN R4-P 및 후속 절 |
| R4-00 | 기준선 검증·현재 문서/이력 정리 | 완료·검증 종료 | TEST_PLAN R4-00. 단위시험 313 통과/9 skip, 타입·빌드·lint·브라우저 통과. 실제 DB는 R4-01 격리 환경에서 검증 |
| R4-01 | 자동 백업·격리 복구 | 완료·검증 종료 | TEST_PLAN R4-01: Linux6단위·실제 PostgreSQL29테이블 복구·내용 일치/실패 재개·최종 CLI·systemd 구문 통과, 임시 자원 정리. 운영 예약 미활성 |
| R4-02 | Provider 이름/키 편집·삭제 | 완료·검증 종료 | TEST_PLAN R4-02. API248/52파일(실DB 포함)·타입/빌드/lint·N11 브라우저132캡처 통과, 시험 DB/터널 정리. migration0022는 운영 미적용 |
| R4-02M | 커스텀 전체 모델 CRUD·목록 필터 | 완료·검증 종료 | R4-MODEL/migration0023. API251/Web34·추가 HTTP 권한1·브라우저140캡처 통과. 데이터/동기화/삭제 보존 검증, 시험 자원 정리. TEST_PLAN R4-02M |
| R4-03 | 모델 추론량 | 완료·검증 종료 | R4-REASONING/migration0024. API256/Web35·관리자144캡처/대화12캡처·타입/build/lint 통과, 시험 자원 정리. TEST_PLAN R4-03 |
| R4-03I | 대화별 공통 이미지 토큰·모델 checkbox | 완료·검증 종료 | R4-IMAGE/migration0025. API258/Web35·관리자144/대화16캡처 통과, 기존 row/수정 시각·모델값 보존과 snapshot 검증, 시험 자원 정리. TEST_PLAN R4-03I |
| R4-04 | 사용자 메시지 수정·삭제·복사 아이콘 | 완료·검증 종료 | R4-MESSAGE/migration0026. API259/Web35·타입/build/lint·브라우저24캡처109요청 통과, 중첩경로/원문/사용량/첨부와 HTTP 권한·중복 검증, 시험 자원 정리. TEST_PLAN R4-04 |
| R4-05 | 본문 검색 | 완료·검증 종료 | R4-SEARCH. API262/Web35·타입/build/lint·28캡처118요청 통과.10002메시지 중앙155ms/최대182ms, literal/소유권/현재 경로/삭제·keyset 검증. 시험 자원 정리. TEST_PLAN R4-05 |
| R4-06 | Markdown/JSON 내보내기 | 완료·검증 종료 | R4-EXPORT. API265/Web35·타입/build/lint·32캡처120요청·한글 실제 다운로드 통과. 현재 경로 전체/상한/권한·원본 보존, 시험 자원 정리. TEST_PLAN R4-06 |
| R4-07 | 검색 출처 표시/저장 | 완료·검증 종료 | R4-CITATIONS/migration0027. API268+추가stream1/Web36·타입/build/lint·36캡처133요청 통과. 공개DTO 보완 후HTTP/controller12 재검증 통과.3protocol·보존/revision/재시작/분기/export/안전링크 검증, 시험 자원 정리. TEST_PLAN R4-07 |
| R4-08 | 두 모델 답변 비교 | 완료·검증 종료 | R4-COMPARE/migration0028. API271/Web36·타입/build/lint·비교16/기존36캡처 통과. 추가 guest/첨부/혼합protocol HTTP 검증·임시 DB/볼륨/터널 정리. TEST_PLAN R4-08 |
| R4-09 | 종합 회귀·운영 인계 | 완료·검증 종료 | 종합349시험·Linux backup6/33테이블복구/queued거부·Linux config symlink·28migration재실행·관리자144캡처 통과, 보존/문서/자원정리 종료. TEST_PLAN R4-09. 운영 미반영 |

R4-00은 제품 코드·DB/migration·설정·의존성·운영 서비스를 변경하지 않았다. 시험 harness 정렬 검사를 실제 좌표 검증으로 보완했다. 운영 계정/모바일 인수·실제 Provider 호출은 미실행이다.

CRUD 후속 제외: 파일 관리 확장은 RAG 단계 보류, 답변 분기 관리와 사용자 계정 관리 확장은 제외. 기존 두 모델 비교 요구는 유지한다. 메시지 변경에 필요한 내부 분기/첨부 참조 정합성 보호는 제외하지 않는다.

## 템플릿 헤더 버튼 순서 정정 (2026-11-05)

새 템플릿 왼쪽/새로고침 오른쪽 정정을 제품3677af6으로 운영 반영했다. 이전 반대 순서 기록보다 이 결정이 우선한다. Web-only 배포·Linux build/타입·4서비스 healthy·외부 HTTPS/배포 번들 순서 확인 통과. API/DB container 및 설정 보존. 실계정 관리자 화면 조작은 사용자 확인 대기이며 상세 결과는 TEST_PLAN 최신 절을 따른다.

## 템플릿 카드·대화 버튼 운영 적용 (2026-11-05)

템플릿 관리 카드·초록 활성 배지·상태 전환·우측 버튼·빨간 삭제와 사용자/AI 복사 우측·AI 탐색/재생성 아래 줄 배치를 제품594a013으로 운영 반영했다. Web-only, API/DB/migration 변경 없음. health/외부 HTTPS·새 CSS/번들 정상. 실제 사용자 기능 테스트는 사용자 진행 예정이다.

## 대화 버튼 배치 로컬 완료 (2026-11-05)

시안 승인에 따라 대화 복사 우측/AI 탐색·재생성 아래 줄 그룹을 로컬 구현했다. 기존 활성 branch·재생성 허용 조건·복사 피드백은 유지한다. Web build(타입 포함)/변경 lint/R3 browser 통과. 앞선 관리자 템플릿 카드 작업과 함께 운영 미반영.

## 대화 버튼 배치 시안 (2026-11-05, 제품 미적용)

관리자 템플릿 카드 작업은 Web build/타입/lint·최종 R3 browser 통과로 로컬 완료했다. 추가 대화 버튼 요청은 적용 전 시안3파일만 생성했으며 제품 미적용이다. 사용자 복사 박스 우측 하단, AI 복사 우측/그 아래 탐색·재생성 그룹. WEB_UI_SPEC 시안 링크를 따른다. 운영 Web ccb10da 유지.

## 템플릿 목록 카드 관리 보완 (2026-11-05)

관리자 템플릿 카드/초록 활성 배지/우측 버튼/활성화·비활성화/빨간 삭제 로컬 구현. 작은 화면에서도 줄바꿈 후 우측 정렬. API/DB 변경 없이 기존 version CAS 사용, 편집 초안 보존. Web build(타입 포함)·변경 lint·브라우저 검사 결과는 TEST_PLAN 최신 절 참조. 운영 미반영.

## R3 UI 후속 운영 반영 완료 (2026-11-05)

제품 ccb10da commit/push·서버 ff-only·제한 Linux build 후 Web만 교체했다. A안·템플릿 설정 문구/설명·관리자 버튼·채팅 템플릿 아이콘·하단 적용/닫기·미리보기 접기가 운영에 반영됐다. health4서비스/공인 HTTPS·새 CSS/번들·비인증 template API401 통과. API/DB container·설정 보존, migration/유료 호출 없음. 실제 계정·모바일 인수는 TEST_PLAN 체크리스트에 별도 대기로 기록했다.

## 템플릿 적용·미리보기 보완 (2026-11-05)

적용 버튼을 미리보기 외부 하단 오른쪽으로 이동, 미리보기 닫기 토글, 접힌 상태에서 직접 적용 구현 완료. 미지원 제외 목록은 미리보기 밖에서 확인을 받아 기존 정책 보존. Web 타입/build/변경 lint/R3 브라우저 통과. API/DB/운영 변경 없음.

## R3 A안 적용 (2026-11-05)

A안 실제 제품 CSS 로컬 적용 완료. AI 답변 전체 폭/무테두리·투명 배경, 사용자 fit-content/최대94%/은은한 배경으로 구분한다. 재생성·복사·설정 기능은 유지한다. Web build(타입 포함)·변경 lint·R3 브라우저9캡처/라이트·다크4개 폭 검사 통과. 운영 미반영이며 이전 시안 선택 대기는 해소됐다.

## R3 UI 후속 (2026-11-05, 로컬 완료·시안 선택 대기)

템플릿의 기존 값 유지/기본값으로 되돌릴 항목 문구·설명·상태 표시, 관리자 제목 우측 새로고침/새 템플릿 quiet-button 통일, 채팅44px 템플릿 아이콘 구현. 기본 복원 선택 뒤 직접 값을 지정하면 복원 체크를 해제하여 충돌을 방지한다. 기존 API/DB 의미는 유지한다. Web34개/typecheck/build/변경 lint 및 R3 browser 통과. 대화창은3개 비교 HTML/light·dark PNG를 만들고 선택을 기다린다(WEB_UI_SPEC 링크). 실제 대화 박스 CSS·운영은 이번에 변경하지 않았다.

## R3 운영 반영 (2026-11-05)

제품 a087c3f commit/push·운영 ff-only·Linux build·API/Web 교체·migration0021 완료.4서비스 healthy, DB container/config/secrets 보존, 배포 컨테이너 출력 정책5개 검사 및 migration 재실행 통과. 외부 HTTPS 로그인/반응형·R3 자산·비인증 template API401 검사 통과. 실제 계정/모델·휴대폰 기능 인수는 TEST_PLAN의 R3 운영 사용자 체크리스트를 따른다. 유료 호출 없음. 첫 migration 파일 권한 오류는 이전 image 복구 후 소스 권한을 정상화해 재빌드/사전 읽기 검사로 해결했다. 이전 로컬 미배포 기록은 당시 상태다.


## R3 현황 (2026-11-05, 로컬 완료·운영 미반영)

- A~G 순차 구현 및 로컬 검증 완료. 요구는 REFACTOR_V3, 순서/허용 파일은 IMPLEMENTATION_PLAN R3, 시험 증거·미검증 범위는 TEST_PLAN R3 최상단.
- 설정 전수 경로 감사 후 명시 출력의 고정8192 clamp 제거, 미지원 protocol 설정 표시/거부 및 thinking 의존값 처리를 정렬했다. 미설정 기본값과 제목/요약의 별도 예산은 보존했다.
- migration0021·관리자 템플릿 CRUD·사용자/게스트 미리보기/원자적 적용·모델 권한 예외 구현. 현재 대화에 값 복사 후 자유 수정, 관리자 변경 비소급.
- 복사 아이콘/피드백, 동일 질문의 재생성 한 박스와 실패/중지 버전 보존, 사용자 오른쪽/AI 왼쪽 구현.
- API245개(격리 PostgreSQL 포함), Web34개, API/Web 타입·빌드, 변경 코드 lint, R3/N10/N11 브라우저 인수 통과. 실제 Provider·운영·실기기 미검증. commit/push/배포는 수행하지 않았다.

## OUTPUT-8192 운영 적용 완료 (2026-11-04)

제품28a869e commit/push·운영 API 반영 완료. 실행 컨테이너 기본8192와 개별/모델 작은 한도 유지 검사4개 통과, 공인 HTTPS ready 및4서비스 healthy. 기존 데이터·설정 보존, Provider 호출 없음. 상세 근거 TEST_PLAN OUTPUT-8192 운영 검증 절 참조.


## OUTPUT-8192 로컬 완료 (2026-11-04)

일반 채팅 기본 출력 및 공통 상한8192 구현·API230개 통과/6개 제외·typecheck/build/lint 통과. AI_INTEGRATION_SPEC 원장과 README 갱신. 운영 미반영. 기존 사용자 명시4096/모델 작은 상한·제목/요약 개별 제한 유지.


## UI-J 운영 적용 완료 (2026-10-02)

제품8159953 반영. 실제 공인 HTTPS 사용자/관리자 전환에서 로고·제목·게스트 링크·카드 top/left 변화0px 확인. 관리자 카드 높이만 증가, 기존 API/DB/관리자 설정 보존. TEST_PLAN 최신 절 참조.


## UI-J 로컬 완료 (2026-10-02)

로그인 탭 전환 시 소개/카드 상단 고정, 사용자 빈 TOTP 공간 없는 상태 유지. build·harness lint·N11 132캡처/280HTTP 통과. TEST_PLAN UI-J 참조. 운영 미반영.


## UI-I 운영 적용 완료 (2026-10-02)

제품200a171 Web 반영 및 공인 HTTPS/배포 자산 검증 완료. 기존 API/DB/관리자 설정·데이터 보존,4서비스 healthy. 실제 모바일 최종 인수는 사용자 확인 대기. TEST_PLAN 최신 절 참조.


## UI-I — 로컬 완료 (2026-10-02)

사용자 지정 즐겨찾기 별/빈 안내·테마 대화 목록 이동·모바일 입력 하단 예약 제거·composer 전체 focus 면 변화 구현. Web31개·빌드/lint·Edge56/132캡처 통과(TEST_PLAN 최신 절). 운영 반영·실기기 인수 대기. API/DB/인증/의존성 변경 없음.


## UI-H 운영 적용 완료 (2026-10-02)

제품2b544e5 Web 반영 및 공인 HTTPS 로그인·게스트 포트폴리오 검증 완료. API/DB/관리자 설정·기존 데이터 보존,4서비스 healthy. 실제 시험 범위는 TEST_PLAN 최상단. 사용자 시각 인수 대기.


## UI-H — 로컬 구현·검증 완료 (2026-10-02)

아이콘 보내기/중지·빈 입력 중립색, 사용자 로그인 TOTP 여백 제거, 게스트 포트폴리오5절 구현. WEB_UI_SPEC UI-H 기준이며 TEST_PLAN 최신 절에 Web31개·build/typecheck/lint·Edge56/132개 캡처 증거가 있다. 운영 미반영, 사용자 시각 인수 대기. API/DB/인증정책/의존성 변경 없음.


## UI-G 운영 적용 완료 (2026-10-02)

제품99d0940 Web 배포·공인 HTTPS 진입/guest/아이콘 검증 완료. API/DB container 유지·4서비스 healthy. 자세한 실행 증거/미검증 범위는 TEST_PLAN 최신 절. 사용자 최종 시각 인수만 남는다.


## UI-G 추가 UI 개선 — 로컬 완료 (2026-10-02)

WEB_UI_SPEC UI-G 기준 버튼 위계·무채색 새 대화·약한 선택색·답변44px/아이콘20px·아이콘만 재생성·/guest 분리·최신 모노그램 favicon/PNG/manifest 구현. Web31개·typecheck/build/lint·Edge 채팅56/진입·관리자128개 캡처 통과(TEST_PLAN 최신 절). 운영 배포·사용자 시각 인수 대기. 기존 미커밋 관리자 운영 문서 보존, API/DB/의존성 변경 없음.


## 관리자 운영 사용법 보완 (2026-10-02)

문서화 완료: README 관리자 계정 관리·DEPLOYMENT_RUNBOOK 4절에 ID/비밀번호/TOTP 등록·복구·초기 파일 정리를 상세화했다. CLI 구현과 정적으로 대조했고 실제 설정 변경/재시작은 수행하지 않았다. GIT-RESET의 old 삭제 대기 상태를 완료로 바꾸는 작업이 아니다.


## 2026-10-01 시안 로고

시안 모노그램 SVG를 생성하고 로그인·관리자·채팅 mark에 테마 색상으로 적용했다. WEB_UI_SPEC.md 상단 기준 및 TEST_PLAN.md 로고 검증 참조. N10-R1/N11-R1 보완 상태와 별개다.

최신 디자인: 사용자 승인된 무채색 매트·단일 보라 강조색을 N10 공통·채팅 앱에 적용했다. N11 관리자·로그인/게스트 UI에도 적용했다. WEB_UI_SPEC.md N10/N11과 TEST_PLAN.md 최신 결과를 따른다.

## 새 버전 작업 원장 (2026-09-30)

순서와 작업 계약은 [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)가 기준이며 실행 상태는 이 표에서만 관리한다. 문서 작성 완료와 기능 구현 완료를 구분한다.

| ID | 작업 | 상태 | 다음 조건/증거 |
| --- | --- | --- | --- |
| PLAN | 순서·인계 문서화 | 완료 | 실행 계획·AGENTS·개발 절차 갱신, 문서 검사 |
| HANDOFF | 전체 참고 문서 인계 | 완료 | HANDOFF.md 문서 지도·첫 작업 계약 작성, 문서 검사. N00 실행과 별개 |
| N00 | 기준선·적용 범위 | 완료 | HEAD·미커밋 문서·환경·201개 시험/typecheck/lint·문서 링크 확인. `TEST_PLAN.md`의 N00 결과 참조 |
| N01 | 실행·API·DB 계약 | 완료 | CHAT_STATE/API/DATABASE/GUEST/ADMIN_LOGGING N01 절과 ADR-032/036. 작업 발견·원자 종료·출력 상한 보완 확정, 구현·실DB 검증은 N04~N09 |
| N02 | Provider·보안·운영 계약 | 완료 | 관련 기준 문서 N02 절과 ADR-033/036. 실제 직렬화 frame byte·upstream/GET 상한 보완, 구현·실연동 검증은 N04~N12 |
| N03 | UI 시안·컴포넌트 계약 | 완료 | 매트 방향·단일 강조색 승인, 8종 렌더링 검토와 사용자 후속 진행 요청. TEST_PLAN.md N03 종료 기록·ADR-037 참조 |
| N04 | schema·config·시험 기반 | 완료 | `0020_n04_foundation.sql`, config v2·CLI init. mihoservice_server의 분리된 PostgreSQL 17 테스트 DB에서 신규 설치·재실행·제약/경합 시험 22개 통과, 전체 typecheck·lint 통과 (`TEST_PLAN.md` 최신 절). 운영 미적용 |
| N05 | parser·공통 호출 | 완료 | 세 protocol terminal·오류/EOF·1 byte 분할·usage/byte·취소/timeout fixture. API 38 file·178 test/typecheck/lint 통과, `TEST_PLAN.md` N05 결과. 실제 Provider 연결은 별도 |
| N06 | 지속 생성·quota | 완료 | 독립 job API·DB 시작/종료 transaction·재접속·SSE revision/버퍼·quota/slot·세션 폐기·재시작 복구 구현. 격리 PostgreSQL+로컬 mock Provider·별도 컴파일 API 프로세스에서 실제 HTTP/SSE·프로세스 재시작을 검증했고 N06 관련 3개 파일·7개 시험이 통과했다(`TEST_PLAN.md` 최신 N06 절). 운영 미적용, UI는 N10 |
| N07 | 커스텀 Provider | 완료 (fixture 인수) | N07-R1/R2 도메인 lookup·HEAD/204/205 변환을 수정하고 실제 소켓 시험, API 190개, 수정 빌드의 격리 DB·HTTP 시험 2개를 통과했다(`TEST_PLAN.md` 최신 보완 절). 실제 공인 HTTPS/자격증명·Docker→로컬 추론 엔진은 N13 인수 |
| N08 | 컨텍스트·요약·제목 | 완료 | 입력/출력·이미지 budget, 제한된 요약과 호출별 usage, 관리자 제목 API·공유 슬롯·조건부 저장 구현. API 203개(격리 PostgreSQL/실제 HTTP 5개 포함) 및 종료 회귀 추가 후 로컬 199개, typecheck/build/lint 통과. 상세 실행 구분은 TEST_PLAN.md N08. UI·실 Provider·운영 배포는 후속 단계 |
| N09 | 탐색·설정·첨부 API | 완료 | N09-R1/R2 수정: 재처리 오류 code/status 보존, 같은 transaction의 PATCH/충돌 activeJob 조회. API 48개 파일·214개 통과(실DB 6개 포함), 실제 HTTP streaming PATCH/충돌·terminal 회귀, typecheck/build/lint 통과. TEST_PLAN.md 최신 보완 절. 실제 OCR·UI·배포 인수는 후속 단계 |
| N10 | 공통·채팅 UI | 완료 (보완 검증) | N10-R1 명시 제목 편집만 PATCH, 일반 설정·409·자동 제목 polling 보존. Web 31개/typecheck/build/lint, 실제 HTTP/SSE 브라우저·22개 캡처 통과. TEST_PLAN.md 최신 보완 참조 |
| N11 | 관리자·진입 UI | 완료 (보완 검증) | N11-R1 imageTokenEstimate 입력·저장/실패 초안·로드·null 해제, 실제 서버 contextBudget 함수 검증. Edge HTTP 167건·63개 캡처 통과. 실API/DB/Provider 전체 인수 N13 |
| N12 | 복구·패키징·설치 | 완료 (격리 배포 검증) | CLI 복구·standalone·job SSE·정상 종료 저장·Valkey 제거·log rotation·update/health 구현. 별도 Docker/API/PostgreSQL/mock의 설치·복구·SIGTERM/SIGKILL·업데이트·stop/start 11개 인수 통과. 임시 환경 정리, 운영 미변경. TEST_PLAN.md N12 참조 |
| N13 | 통합 인수 | 완료 | 필수 HTTPS/OCR/제목/모바일·스크린리더/이미지 실제 인수 통과. 사용자 sudo 정리 후 SSH 재확인: 시험 컨테이너0/network0/image0·root/site/cert 제거, 운영5개 healthy 유지. TEST_PLAN.md 최상단·tmp/n13/server-cleanup-result.json 참조 |
| N14 | 서버 전환 | 완료 | 2026-10-02 https://chat.mihoservice.xyz → 별도 modelnaru-v2 새 DB/config2/migration20 전환. 기존 관리자 보존·실제 HTTP/SSE/취소/HTTPS·CLI health·외부 Edge 통과, 실제 rollback 후 재전환 성공. 새4개 healthy·기존5개 중지/보존, 사용자/Provider 빈 설치. TEST_PLAN.md 최상단 참조 |
| UI-F | 운영 UI 피드백 F01~F11 | 완료 (로컬 구현·검증) | 메인 UI-F0~F6 순차 완료. Web31개·typecheck/build·tmp 제외 소스 lint 통과. Edge 채팅56/관리자124개 캡처,9개 폭·2테마·경계/초안 회귀 통과. 전체 pnpm lint는 기존 tmp/n13 파서 오류로 실패. TEST_PLAN 최신 UI-F 결과 참조. 사용자 시각 확인·실기기 재검증·운영 반영 별도 |
| GIT-RESET | Git 기반 전체 재설치 | 부분 완료·old sudo 삭제 대기 | codex/refactor-v2 원격 push/서버 clone·Linux build·새 관리자/DB/키·HTTPS 생성/SSE/취소·4개 healthy 통과. old 전용 삭제 script dry-run 완료, 사용자 sudo 실행 후 old0 재확인 필요 |

완료 증거는 TEST_PLAN.md 또는 해당 계약 시험 문서에 기록하고 이 표에서 참조한다. 구현을 시작하면 담당자·수정 파일·차단 사유·다음 인계 내용을 추가한다. 아래 날짜별 기록은 배경과 결정 이력이며 이 원장의 실행 상태를 덮어쓰지 않는다.

## 2026-09-30 종합 감사 결과

- 완료: 새 버전 명세와 현행 코드 정적 대조, stream EOF·오류 이벤트 mock 재현 2건, 현재/초기 명세 적용 범위 구분.
- 발견: AI 동시성 설정 미연결, quota 확인 전 요약 호출, 불완전/오류 stream의 성공 처리, 컨텍스트 budget 부족. 현재 코드 수정은 이번 감사 범위에서 수행하지 않았다.
- 명세 보완 대기: SPEC_AUDIT.md AUD-01~15. P0 계약을 구체화한 뒤 핵심 실행부를 구현하고 P1 항목은 출시 전 검증한다.
- 코드·DB·서버 변경 없음. 감사 완료와 새 버전 구현 완료를 구분한다.

## 2026-09-30 지속 생성·사용성 개선 범위 확정

- 사용자 확정: 화면 전환·새로고침 후 계속 생성, 모델 즐겨찾기.
- 위임에 따른 설계 결정: 서버 작업·재구독 분리, checkpoint·revision·시작 중복 방지, 명시적 종료·재시작 복구, 주체별 즐겨찾기·모델 검색, 제목 검색·고정, 오류·첨부·컨텍스트 안내와 Provider 진단.
- 기본 자원 정책: 대화·주체당 생성 1개, 전체 Provider 호출 3개, 작업 총 실행 기본 30분. 시험 후 조정 시 기준 문서를 함께 갱신한다.
- 구현 순서: 작업 수명·API/DB 계약 → Provider 공통 실행·진단 → 새 채팅 UI·탐색 → 첨부·오류·컨텍스트 안내 → 통합·설치 검증.
- 상태: 설계 확정·미구현. 구체적 schema·API와 체크포인트 주기 등은 구현 직전 설계하며 서버·DB는 변경하지 않았다.

## 2026-09-30 커스텀 Provider 계획

- 기능 포함 확정: 관리자 직접 주소·API 키 등록과 로컬 모델 서버 연결.
- 설계안: OpenAI 호환 우선, 키/무인증, 자동 모델 조회 또는 수동 ID, 명시적 로컬 목적지 승인. 상세 기준은 PROVIDER_REGISTRATION_SPEC.md와 SECURITY_SPEC.md에 기록했다.
- 미구현·미검증: Adapter·등록 UI·API·DB·Docker 연결 변경과 실제 로컬 모델 계약 시험.

## 2026-09-30 설정 동작·자동 제목 계획 추가

- 확정: 대화별 모델 즉시 저장·다음 요청 적용, 생성 중 변경 비활성화, 고급 설정 적용 버튼·미적용 변경 확인, 새 대화 Provider 기본값.
- 기능 포함 확정: 지정 모델을 통한 대화 제목 자동 생성과 수동 제목 수정.
- 추가 확정: 제목 생성 모델은 관리자 전역 설정으로 지정하며 사용자·게스트별 모델 설정은 제공하지 않는다.
- 세부 설계 제안: 첫 정상 답변 후 1회, 실패 시 임시 제목 유지, 수동 제목 우선, 보조 호출 사용량 분리. 아직 사용자 확정 전이다.
- 미구현: UI·API·DB·Provider 호출 변경. 검증은 문서 간 기준·상태와 diff 검사만 수행한다.

## 2026-09-30 새 버전 계획

- 디자인 방향 확정: 사용자·관리자 UI 전면 개편, Linear·Raycast·Craft 참고, 매트 표면과 아이리스 보라색 강조. 기준은 WEB_UI_SPEC.md와 ADR-025에 기록했다.
- 전환 조건 확정: 기존 운영 데이터 보존·이전은 필수가 아니며 새 설치를 허용한다(ADR-026). 실제 초기화는 수행하지 않았다.
- 기본 화면 구성 확정: 채팅의 왼쪽 목록·중앙 본문과 입력창·기본 닫힘 오른쪽 설정 패널, 입력창 모델 선택, 관리자 사이드 메뉴와 사용량 첫 화면, 간결한 첫 방문 화면, 모바일 목록·설정 별도 화면(ADR-027).
- 계획: 세부 조작·전체 기능 범위·구체적 디자인 토큰과 시안. 구현과 브라우저 검증은 미착수다.
- 아래 기능별 현황은 현재 배포 버전의 기록이며 새 버전 완료 상태를 의미하지 않는다.

## 상태 정의

- `계획`: 명세만 존재
- `명세 완료`: 상위 요구와 정책 문서가 확정되었으나 코드는 아직 없음
- `구현 중`: 코드 작성과 검증 진행 중
- `문서화 필요`: 코드는 있으나 상세 문서가 최신이 아님
- `구현 완료`: 코드와 문서가 일치하고 기본 시험 통과
- `검증 완료`: 인수·통합·보안 시험까지 통과
- `보류`: 후속 단계로 연기

## 현재 상태

| 영역                 | 상태      | 비고                                                                                                                                                                                                                                                    |
| -------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 상위 요구사항        | 명세 완료 | 전체 요구·provider·log·기술·배포·config 문서 존재                                                                                                                                                                                                       |
| 개발 문서 관리 지침  | 명세 완료 | root `AGENTS.md`, 문서 색인·갱신 기준·신규 문서 등록 형식                                                                                                                                                                                               |
| 프로젝트 골격        | 구현 완료 | pnpm monorepo, Next.js Web, NestJS API, 단일 gateway 구성                                                                                                                                                                                               |
| 시작 config loader   | 구현 완료 | YAML schema·경로·secret·권한 검증과 단위시험 완료                                                                                                                                                                                                       |
| `apichat-admin` 도구 | 구현 완료 | init·Argon2id·TOTP·validate·show·render-env 구현                                                                                                                                                                                                        |
| 데이터베이스         | 구현 중   | 1~~3차 Ubuntu 확인, 4~~18차 권한·게스트·채팅·요약·사용량·attachment·로그·OCR·대화 timeout migration 로컬 검증, startup hook DB readiness 대기 적용                                                                                                      |
| 인증·session         | 구현 완료 | 관리자 TOTP·일반 사용자 login·공통 session·CSRF, Ubuntu 사용자 최대 3 session 확인                                                                                                                                                                      |
| 사용자 관리          | 검증 완료 | 관리자 CRUD·비밀번호·session 폐기·감사 기록·Web UI Ubuntu 검증 완료                                                                                                                                                                                     |
| provider registry    | 구현 완료 | 전체 catalog parameter profile, 핵심 4개 등록·암호화·동기화 UI와 실제 key 확인                                                                                                                                                                          |
| Web UI 기반          | 구현 중   | 실제 port·하드웨어를 제외한 계층·설계 원칙·사용자와 관리자 역할 분리 중심 포트폴리오, 관리자 탭·Usage·서버 보관 설정, Provider 활성 모델 초록 상태 버튼, 보라 MN·슬림 헤더·고정 높이 대화 목록·행별 삭제·설정 모달·낮은 화면 입력창 보존, 시각 E2E 대기 |
| 모델 권한·호출 제한  | 구현 완료 | 사용자·게스트 allowlist·일일 제한 관리자 UI와 DB 원자적 예약 구현, AI 호출 연결 대기                                                                                                                                                                    |
| 게스트 체험          | 구현 중   | 공유 코드·독립 session·권한·할당량·대화 소유권과 logout·설정 저장 시 원본 cleanup queue 처리 구현, HTTPS E2E 대기                                                                                                                                       |
| AI streaming         | 구현 중   | Provider별 동적 parameter policy·3종 SSE·upstream 취소 구현, 전체 adapter는 후속                                                                                                                                                                        |
| 대화·branch·요약     | 구현 중   | CRUD·분기·자동 요약·대화방별 모델·동적 Provider 파라미터 저장 구현, Ubuntu 재검증 대기                                                                                                                                                                  |
| 파일 처리            | 구현 중   | 텍스트·PDF·JPEG·PNG·WebP 저장·추출·멀티모달, 로컬 Poppler·Tesseract 한국어·영어 스캔 PDF OCR, DB 보관 설정·1시간 cleanup worker·cascade queue·고아 정리·만료 metadata UI 구현. 악성 검사 후속                                                           |
| 관리자 log           | 구현 완료 | Usage·audit·보안·파일·시스템 통합 조회, 필터·상세·CSV·범주별 retention과 cleanup 구현. Ubuntu migration·화면 E2E 대기                                                                                                                                   |
| session 전송 기록    | 구현 완료 | 사용자·게스트 대화별 0~3개, session 최대 30개·2MB 메모리 기록, secret·이미지 마스킹, 종료·삭제 연동과 Web 상세 모달 구현. Ubuntu E2E 대기                                                                                                               |
| Ubuntu 배포          | 검증 완료 | Ubuntu Compose·외부 Nginx·HTTPS·gateway·health 실통신 확인                                                                                                                                                                                              |
| 외부 backup          | 보류      | 초기에는 구성하지 않음                                                                                                                                                                                                                                  |

이 문서는 [DEVELOPMENT_WORKFLOW.md](./DEVELOPMENT_WORKFLOW.md)의 절차에 따라 각 개발 작업에서 갱신한다.

## 2026-07-23 Provider registry 확장

- Provider Manager 원격 registry 32개 template: 구현 완료
- bearer·bearer-optional 인증, 동적 모델 조회, static model 병합: 구현 완료
- Cloudflare Account ID 고정 URL 치환과 검증: 구현 완료
- 일반 채팅 Temperature 1.0 초기값: 구현 완료
- Vertex AI·AWS Bedrock·GitHub Copilot 전용 인증 adapter: 보류
- Gemini Express·NovelAI 실제 계약 adapter: 보류

## 2026-07-27 런타임 안정성 감사 후속

- 1단계 SSE 버퍼 상한·Provider idle timeout·오류 종료 보장: 구현 완료, 단위 시험·API/Web typecheck 통과
- 2단계 SSE response backpressure: 구현 완료, drain·연결 종료 단위 시험과 typecheck·lint 통과
- 3단계 파일 처리 bounded semaphore와 취소: 구현 완료, queue 상한·대기 취소·종료 정리 단위 시험과 typecheck·lint 통과
- 4단계 이미지 총용량·JSON 중복 생성 제거: 구현 완료, 20MiB 기본 요청 상한·순차 base64 변환·Provider 요청 단일 직렬화·binary 제거 trace 사본 적용 및 단위 시험·typecheck 통과
- 대화별 응답 타임아웃: 구현 완료, 일반 대화 설정에서 기본 120초·1~1,800초 저장, 첫 응답·stream chunk idle timer와 전용 오류 적용, Ubuntu 검증 대기
- 5단계 요청 추적 전역 byte budget·O(1) 조회: 구현 완료, process 64MiB 상한·오래된 기록 제거·ID index·정리 경로 일원화 및 API 전체 143개 시험 통과
- 6단계 활성 분기 중심 대화 조회·pagination: 구현 완료, Provider 컨텍스트·상세 조회 활성 경로화와 최근 50개·최대 100개 cursor page 및 Web 이전 메시지 병합 구현, Ubuntu PostgreSQL 검증 대기
- 7단계 Web stale response·Provider 모델 조회 streaming 제한: 구현 완료, workspace·대화·이전 page 요청 취소 및 최신 세대 검증, 모델 목록 streaming 5MiB·10,000개 상한 적용과 전체 회귀시험·build 통과
# 2026-08-10 구현 현황

- 완료: 모델별 웹 검색 능력 관리, 대화별 웹 검색 설정, Anthropic·Gemini·LLM Gateway 요청 변환.
- 완료: 모든 Provider 호출의 시스템 문맥에 서버 기준 UTC ISO 8601 현재 시각 동적 주입.
- 검증 중: 실제 자격증명을 사용한 Provider별 검색 응답 및 인용 표현 확인.
- 보류: OpenAI Responses API 웹 검색 어댑터와 검색 인용의 별도 구조화·영구 저장.
