# 다크 테마 UI 스냅샷 · 2026-12-01

목적과 상태는 [UI_DARK_REFERENCE.md](../../../UI_DARK_REFERENCE.md)가 원장이다. UI-LC/UI-MC 로컬 수정본의 조사 자료이며 운영 배포본과 다르다. 구현/배포하지 않았다.

- `index.html`을 브라우저로 열면 별도 서버·외부 네트워크 없이6탭의 검색/필터/화면 원본을 볼 수 있다.
- `overview.png`는 실제 컨트롤을 발췌한 대표 이미지다. 원본 SVG path 외의 컨트롤은 실제 캡처다.
- `catalog.csv`는 UTF-8 BOM, `catalog.json`은 요소 패턴, `screens.json`은 화면 목록이다.
- `observations.json.gz`를 gzip 해제하면 전체 측정 JSON이다. viewport 좌표와 전체 페이지 PNG의 문서 좌표가 다를 수 있으므로 임의 크롭 시 스크롤 위치를 따로 확인한다.
- `source-inventory.json`과 `coverage.json`은 소스 위치/클래스 대조이며 모든 분기 실행 증명이 아니다.
- `metadata.json`에 범위·버전·원본 UI 소스/CSS SHA256을 기록했다. 수정 입력값은 기록하지 않았다.

기존 화면 하네스는 `apps/web/test/{n10,n11,r3,comparison}-browser.mjs`다. 수집 당시의 확장 하네스와 중간 실패 기록은 ignored `tmp/ui-dark-reference-20261201`에 있다. 이 폴더의 최종 자료는 그 임시 폴더 없이 독립적으로 열람할 수 있다.

화면에 쓰인 계정/모델/본문은 모두 loopback fixture 예시다. 실제 비밀값·사용자 데이터·운영 상태를 가져오지 않았다. 다른 테마, OS 선택창/파일창, 실기기 IME/낭독기 및6개 미관찰 클래스는 별도 후속 검증 대상이다. 상세 한계는 기준 문서를 읽는다.
