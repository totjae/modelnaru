# ModelNaru 배포 실행서

## GitHub 기본 브랜치와 기존 단일 브랜치 설치 (2026-12-01)

설치 및 업데이트 기준은 `main`이다. `legacy`는 기존 main의 마지막 v1 커밋 `9926625`를 가리킨다. v2 승격 기준은 운영 검증 기록 `4900466`이며 이후 브랜치 전환 문서는 제품 소스를 바꾸지 않는다.

예전 README의 `--single-branch`로 설치한 체크아웃은 옛 브랜치만 가져온다. 기존 체크아웃에서 `git status --short --branch`로 작업 트리가 깨끗하고 현재 로컬 브랜치가 `codex/refactor-v2`인지 확인한다. 로컬에 별도의 `main`이 없는 해당 설치에서는 아래 순서로 한 번 전환한다. 로컬 커밋이 `origin/main`의 조상이 아니면 멈추고 이력을 대조한다.

```bash
git remote set-branches origin main &&
git fetch origin &&
git merge-base --is-ancestor HEAD origin/main &&
git branch -m main &&
git branch --set-upstream-to=origin/main main
```

브랜치 전환 후 최신 커밋과 실제 배포 이미지의 대응은 운영 기록에서 확인한다. 일반 업데이트는 README의 Git 기반 설치와 운영 업데이트 절을 따른다.

## 대화 목록·생성 파라미터 Web 배포 (2026-12-01, 운영 검증 완료)

기준 커밋 `beed119`에서 Web `a5566154465678e93aea4f1c8cd63c6c82052b7b`로 반영했다. 실행 이미지 ID는 `sha256:a650b6aa3b30d6fbc6385a031c112e14bd4eb421dabca77e0e4389fdef01095f`, 직전 Web의 복귀 태그는 `modelnaru-ui-density-rollback-web:20261201`이다. 최종 교체 직전 백업은 서버의 `data/backups/backup-20261201T133531Z-cd62c963`에 있다. 백업 복구·보존 대조·시험 결과는 TEST_PLAN의 같은 날짜 운영 검증 절을 따른다.

첫 시도에서는 비공개 staging 안에 소스를 풀 때 적용된 umask 077 때문에 컨테이너의 node 사용자가 `/workspace/apps/web/public`을 읽을 수 없었다. Web 시작 검사 실패 후 이전 이미지로 자동 복귀하고 4개 서비스의 정상 상태를 확인했다. 첫 백업 `backup-20261201T133059Z-594bf54b`도 보존했다.

재시도에서는 staging 상위 디렉터리를 0700으로 유지하고, 검증한 Git archive에만 `tar --same-permissions`를 적용했다. 기존 마이그레이션 파일 바이트를 다시 대조했다. 수정 이미지를 운영 네트워크·볼륨과 분리해 기본 node 사용자로 기동하고 루트 페이지·연결된 CSS의 HTTP 200과 public 항목 읽기를 확인했다. 이후 활성 작업 확인, 새 백업, 격리 복구, 원본 대조를 다시 통과한 뒤 Web을 전환했다. 향후 같은 방식으로 빌드할 때도 교체 전에 이 격리 기동 검사를 실행한다.

서버 `tmp/ui-density-deploy-20261201`에 두 시도의 기록과 `verification-summary.json`이 있다. 일회용 계정·모의 Provider와 이번 임시 staging은 정리했다.

## UI-DFD UI 밀도·설정 개선 운영 배포 완료 (2026-12-01)

UI-LC/UI-MC/UI-DF를 Web 1bf0e8152f039396e015d674cce7991500a7c024로 배포했다. API c978f24 image/container·DB/28migration·데이터·설정·키·첨부는 유지한다. 서버는 mihoservice_server의 /home/totquf4171/modelnaru-git이며 시작 baseline은 0f42ea8이었다. 계약/검증은 IMPLEMENTATION_PLAN 및 TEST_PLAN UI-DFD다. 일반 설치·운영 명령은 바뀌지 않았다.

백업은 data/backups/backup-20261201T081122Z-08a5beeb, private 증거는 tmp/ui-df-deploy-20261201이다. 새 image는 modelnaru-ui-df-web:1bf0e8152f03, 실제 image는 sha256:fee1b726a3a5173d2bf00c88573ea4516aa4daf1a671d3a2a5f606681e36ba32, rollback은 modelnaru-ui-df-rollback-web:20261201, 실행 태그는 modelnaru-git-web이다. 백업 checksum·33테이블 격리 복구/credential/첨부 6개를 확인했다. 기존 백업을 삭제하지 않았다.

아래는 완료한 일회성 실행 기록이며 그대로 재실행하지 않는다. 소스 전용 archive/bundle 601개 항목의 해시를 확인한 후 build → deploy → smoke → verify를 각각 성공한 뒤 진행했다.

```bash
RELEASE=1bf0e8152f039396e015d674cce7991500a7c024
python3 /tmp/modelnaru-ui-deploy-df-20261201/release/scripts/deploy-ui-df.py build "$RELEASE"
python3 /tmp/modelnaru-ui-deploy-df-20261201/release/scripts/deploy-ui-df.py deploy "$RELEASE"
python3 /tmp/modelnaru-ui-deploy-df-20261201/release/scripts/deploy-ui-df.py smoke "$RELEASE"
# smoke의 private fixture 준비 후 로컬에서 scripts/ui-df-deployment-browser.mjs 실행
# 실제 UI/배포 자산/HTTP 증거를 해시 확인 후 서버 WORK에 보관
python3 /tmp/modelnaru-ui-deploy-df-20261201/release/scripts/deploy-ui-df.py verify "$RELEASE"
```

실제 UI 70상태·배포 자산/모의 API 355상태, 실제 API mock 5/유료 0, 원본 데이터/설정·API/DB container 보존과 TLS·4서비스·로그 검증을 완료했다. 기존 대비 DF-X1/DF-X2만 전후 증거와 함께 별도 기록했다. 검증 helper의 기존 결함 분류와 완료 문서는 제품 이후 기록 commit으로 동기화하며 Web image는 그대로 유지한다.

이번 /tmp staging·시험 자격증명·임시 container는 정리했다. 백업·rollback·private state/로그는 서버에 보존하며 외부로 복사하지 않는다. 복구가 필요하면 state의 이전 Web image와 rollback 태그를 대조해 modelnaru-git-web으로 태그한 뒤 서버 저장소에서 docker compose up -d --no-deps --no-build --wait web을 실행하고 health/HTTPS를 확인한다. API/DB를 재생성하거나 운영 DB를 백업으로 덮어쓰지 않는다. 새 배포에는 새 baseline/백업/전송 경로 계약을 만든다.

## UI-TBFD 안내 여백·관리자 버튼 배포 완료 (2026-12-01)

WEB_UI_SPEC UI-TB/TBF의 Web3파일을 제품 f2ad25a668fc5875bf6a13db33a3566b28a5ad4a로 배포했다. API c978f24/image/container·DB/28migration·설정/키/첨부를 유지했다. 서버는 mihoservice_server의 /home/totquf4171/modelnaru-git, 시작 baseline a7faed2였다. 코드 전용 archive/bundle415개 항목을 새 staging에 전송하고 SHA256을 확인했다. 일반 설치·업데이트 명령은 변경하지 않았다.

백업은 data/backups/backup-20261201T032838Z-5affb4e1, private 증거는 tmp/ui-buttons-deploy-20261201이다. 새 image는 modelnaru-ui-buttons-web:f2ad25a668fc, rollback은 modelnaru-ui-buttons-rollback-web:20261201, 실행 태그는 modelnaru-git-web이다. 새 image SHA256은30450658a4317bc22b68e60409ed167c04895b7fb4f81fad149d0fcfa2256cf4다. 기존 백업은 삭제하지 않았다.

아래는 완료한 one-off 기록이며 그대로 재실행하지 않는다. 서버 SSH shell의 RELEASE는 이번 제품40자리 commit이었다. baseline clean·4서비스healthy·유휴, SSH/Docker 권한과 소스/bundle 해시 일치를 확인했고 각 단계 성공 후 다음으로 진행했다.

```bash
RELEASE=f2ad25a668fc5875bf6a13db33a3566b28a5ad4a
python3 /tmp/modelnaru-ui-deploy-buttons-20261201/release/scripts/deploy-ui-buttons.py build "$RELEASE"
python3 /tmp/modelnaru-ui-deploy-buttons-20261201/release/scripts/deploy-ui-buttons.py deploy "$RELEASE"
python3 /tmp/modelnaru-ui-deploy-buttons-20261201/release/scripts/deploy-ui-buttons.py smoke "$RELEASE"
```

build는 운영을 유지한 채 새 Web만 빌드했다. deploy는 새 백업/격리복구33테이블·credential·첨부6 및 원본32테이블 전체행·보호파일6 대조 후 Web만 교체했다. smoke의 임시 사용자/local mock 준비 후 로컬 저장소 root에서 기존 MODELNARU_BROWSER_MODULE을 지정하고 node scripts/ui-buttons-deployment-browser.mjs를 실행했다. 실제 UI62상태와 배포 자산의 버튼49/안내16 fixture 상태, 공개HTTP6개 응답 증거를 해시 확인하여 서버에 보관하고 다음 최종 검증을 통과했다.

```bash
python3 /tmp/modelnaru-ui-deploy-buttons-20261201/release/scripts/deploy-ui-buttons.py verify "$RELEASE"
```

사후 중요8테이블·보호파일6/첨부6·28migration·API/DB container와 저장 기본값을 보존했다. actual API mock5/유료0, 디자인127상태 위반0·기본 스킨 후보0, HTTP/TLS·4서비스healthy·API/Web 치명/미처리 로그0이다. private 백업·state/증거·rollback image를 보존하고 이번 staging/시험 자격증명/임시container를 정리했다. 원본 데이터/비밀값은 로컬로 가져오지 않았다. 결과는 TEST_PLAN/IMPLEMENTATION_STATUS UI-TBFD다. 제품 이후 문서만 bundle/ff-only로 동기화한다.

복구가 필요하면 state의 이전 Web image와 rollback 태그를 대조해 modelnaru-git-web에 태그하고 서버 저장소에서 docker compose up -d --no-deps --no-build --wait web을 실행한 뒤 health/HTTPS를 검증한다. API/DB를 재생성하거나 실제 DB를 백업으로 덮어쓰지 않는다. staging이 정리됐으므로 위 helper를 그대로 재실행하지 않으며 후속 배포에는 새 baseline 계약을 만든다.

## UI-TD 두 신규 테마 운영 배포 완료 (2026-12-01)

운영 Web cd16a297ecfa60989f50cc2fb453d5aebb91da0d에 페이퍼/소프트·보조 버튼 개선을 반영했다. API c978f24 image/container·DB·설정/키/첨부·28migration은 유지했다. 범위/gate는 IMPLEMENTATION_PLAN UI-TD, 실제 결과/한계는 TEST_PLAN UI-TD다. 일반 설치/업데이트 명령은 변경하지 않았다.

서버 mihoservice_server /home/totquf4171/modelnaru-git. 새 백업 data/backups/backup-20261130T162026Z-c5cb8a41, private 증거 tmp/ui-themes-deploy-20261201. 새 image modelnaru-ui-themes-web:cd16a297ecfa, rollback modelnaru-ui-themes-rollback-web:20261201, 실행 태그 modelnaru-git-web. 기존 백업을 삭제하지 않았으며 새 백업의33테이블/credential/첨부6 격리복구를 통과한 후 Web을 전환했다.

아래는 완료한 one-off 기록이다. baseline0ec71dd clean·유휴·4서비스healthy, code-only archive/bundle SHA256 일치·SSH/Docker 권한이 선행 조건이었다. 각 단계 성공 후 다음 단계로 진행했으며 deploy에서 백업/격리복구·전환 전 데이터 대조를 통과해야 Web을 바꾼다. smoke는 private 임시 계정과 로컬 mock Provider를 준비하고 별도 브라우저 시험 완료를 기다린다.

```bash
python3 /tmp/modelnaru-ui-deploy-themes-20261201/release/scripts/deploy-ui-themes.py build cd16a297ecfa60989f50cc2fb453d5aebb91da0d
python3 /tmp/modelnaru-ui-deploy-themes-20261201/release/scripts/deploy-ui-themes.py deploy cd16a297ecfa60989f50cc2fb453d5aebb91da0d
python3 /tmp/modelnaru-ui-deploy-themes-20261201/release/scripts/deploy-ui-themes.py smoke cd16a297ecfa60989f50cc2fb453d5aebb91da0d
```

smoke 준비 후 로컬 저장소 루트에서 설치된 Playwright와 SSH를 사용해 node scripts/ui-themes-deployment-browser.mjs를 실행했다(MODELNARU_BROWSER_MODULE은 설치된 playwright/index.mjs 경로). 이후 MODELNARU_WEB_ORIGIN=https://chat.mihoservice.xyz로 tmp/ui-themes-deploy-20261201의 r3/comparison/n11 하네스를 실행했다. 실제UI62·신규 테마 자산305감사/공개HTTP 증거를 서버에 저장한 뒤 아래 verify를 성공시켰다. 최종 verify의 집계는 기존 dark 전용 캡처 조건 보완 후 R3 94/비교20/N11 191이다.

```bash
python3 /tmp/modelnaru-ui-deploy-themes-20261201/release/scripts/deploy-ui-themes.py verify cd16a297ecfa60989f50cc2fb453d5aebb91da0d
```

원본32테이블 전체행 전환 전 보존·사후 중요8테이블/보호파일6/첨부6·API/DB container 및28migration 동일, 실제 API mock5/유료0·HTTP/TLS·4서비스healthy·치명/미처리 로그0을 확인했다. 소스/fixture와 임시container를 정리했으므로 위 명령을 그대로 재실행하지 않는다. 제품 이후 문서/검증 집계만 bundle/ff-only로 동기화하며 GitHub push는 하지 않는다.

복구가 필요하면 private state.json의 이전 Web image와 modelnaru-ui-themes-rollback-web:20261201을 대조해 modelnaru-git-web에 태그하고 서버 저장소에서 docker compose up -d --no-deps --no-build --wait web을 실행한 뒤 health/HTTPS를 확인한다. API/DB를 재생성하거나 실제 DB를 백업으로 덮어쓰지 않는다. 새 배포는 새로운 baseline/백업/검증 계약으로 시작한다.

## UI-HD Web 운영 배포 완료 (2026-11-30)

Web 제품92581ad76f0b205cc5ad331cc1868b6b25a408ea 반영, API c978f24 image/container 유지. 범위/순서는 IMPLEMENTATION_PLAN UI-HD, 증거/한계는 TEST_PLAN UI-HD를 따른다. 기존 데이터/계정/설정/키/첨부·28migration을 보존했으며 일반 설치·운영 명령 변경은 없다.

서버 mihoservice_server의 /home/totquf4171/modelnaru-git. 백업 data/backups/backup-20261129T152420Z-6ae9d69c, private 증거 tmp/ui-h-deploy-20261130, 새 image modelnaru-ui-h-web:92581ad76f0b, rollback modelnaru-ui-h-rollback-web:20261130, 실행 태그 modelnaru-git-web. 백업·rollback·검증 기록은 보존했고 전송 /tmp/modelnaru-ui-deploy-h-20261130 및 시험 자격증명/임시 container는 정리했다.

아래는 완료한 one-off 실행 기록이다. baseline6cbf2c7 clean/유휴·4서비스healthy, SSH/Docker 권한, tracked source/bundle hash 일치가 선행 조건이었다. 서버 저장소에서 build→deploy→smoke를 각각 성공 조건에 따라 실행했다. deploy는 새 백업·격리복구/전환 전32테이블·보호파일/첨부 보존을 통과한 뒤 Web만 교체한다.

```bash
python3 /tmp/modelnaru-ui-deploy-h-20261130/release/scripts/deploy-ui-h.py build 92581ad76f0b205cc5ad331cc1868b6b25a408ea
python3 /tmp/modelnaru-ui-deploy-h-20261130/release/scripts/deploy-ui-h.py deploy 92581ad76f0b205cc5ad331cc1868b6b25a408ea
python3 /tmp/modelnaru-ui-deploy-h-20261130/release/scripts/deploy-ui-h.py smoke 92581ad76f0b205cc5ad331cc1868b6b25a408ea
```

smoke가 준비한 private 임시 계정으로 로컬 저장소에서 실제 UI를 확인했다. 설치된 Node/Playwright Edge·SSH가 필요하며 실제 자격증명은 프로세스 메모리에만 읽고 출력하지 않는다. smoke 성공 뒤 배포 Web 자산과 모의API의 회귀를 실행했다.

```powershell
$env:MODELNARU_BROWSER_MODULE='C:/Users/Jae/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs'
node scripts/ui-h-deployment-browser.mjs
$env:MODELNARU_WEB_ORIGIN='https://chat.mihoservice.xyz'
node apps/web/test/r3-browser.mjs
node apps/web/test/comparison-browser.mjs
pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs
```

실제 UI32/배포 자산303상태 및 공개HTTPS 결과를 서버 증거 폴더에 저장한 뒤 아래 최종 검사를 실행했다. 중요8테이블·보호파일/첨부·API/DB container·28migration·image·4서비스·내부TLS 대조 통과. API/Web 로그에도 미처리·치명·framework 예외0이다.

```bash
python3 /tmp/modelnaru-ui-deploy-h-20261130/release/scripts/deploy-ui-h.py verify 92581ad76f0b205cc5ad331cc1868b6b25a408ea
```

제품 이후 기록만 직접 bundle/ff-only로 동기화한다. GitHub push 없음. source/fixture가 정리됐으므로 위 helper를 그대로 재실행하지 않는다. 새 배포에는 새 baseline·백업/보존/검증 계약을 만든다. 복구가 필요하면 private state의 이전 Web image와 rollback 태그를 대조해 Web만 no-deps로 되돌리고 health/HTTPS를 검증한다. API/DB는 그대로 유지하며 운영 DB를 백업으로 덮어쓰지 않는다.

## UI-C4D Web 운영 배포 완료 (2026-11-29)

Web `8cf035dc4215044fb3c72c45704b598a8a2cbc2e` 반영, API c978f24 image/container 유지. 범위·gate는 IMPLEMENTATION_PLAN UI-C4D, 결과/한계는 TEST_PLAN UI-C4D를 따른다. 기존 데이터/계정/세션/설정/키/첨부/28migration을 보존했다. 일반 설치/운영 명령은 변경하지 않았다.

서버 /home/totquf4171/modelnaru-git, 백업 data/backups/backup-20261128T165101Z-90b87ff5, private 증거 tmp/ui-c4-deploy-20261129. 새 Web image modelnaru-ui-c4-web:8cf035dc4215, rollback modelnaru-ui-c4-rollback-web:20261129, 실행 태그 modelnaru-git-web. 백업/rollback/증거를 보존하고 전송 /tmp/modelnaru-ui-deploy-c4-20261129와 시험 임시 자원은 정리했다.

다음은 완료한 one-off 기록이며 그대로 재실행하지 않는다. baseline82e9837 clean/유휴/healthy·SSH/Docker 권한·tracked source/bundle SHA256 일치를 확인했다. 서버 저장소에서 다음 명령을 각각 성공한 뒤 순서대로 실행했다. deploy는 새 백업/격리복구·전환 전32테이블 보존 검증을 통과해야 Web을 교체한다.

```bash
python3 /tmp/modelnaru-ui-deploy-c4-20261129/release/scripts/deploy-ui-c4.py build 8cf035dc4215044fb3c72c45704b598a8a2cbc2e
python3 /tmp/modelnaru-ui-deploy-c4-20261129/release/scripts/deploy-ui-c4.py deploy 8cf035dc4215044fb3c72c45704b598a8a2cbc2e
python3 /tmp/modelnaru-ui-deploy-c4-20261129/release/scripts/deploy-ui-c4.py smoke 8cf035dc4215044fb3c72c45704b598a8a2cbc2e
```

smoke는 기존 UI-C3 API helper를 임시 계정·mock 전용으로 재사용한다. private fixture 준비 후 로컬 저장소의 설치된 Node/Playwright Edge·SSH로 다음 브라우저를 실행했다. 실제 smoke 성공 뒤 배포 자산 회귀를 수행했다.

```powershell
$env:MODELNARU_BROWSER_MODULE='C:/Users/Jae/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs'
node scripts/ui-c4-deployment-browser.mjs
$env:MODELNARU_WEB_ORIGIN='https://chat.mihoservice.xyz'
node apps/web/test/r3-browser.mjs
node apps/web/test/comparison-browser.mjs
```

공개HTTPS/브라우저 결과·audit JSON을 private 증거 폴더에 전송한 뒤 서버에서 아래 최종 verify를 실행했다. 중요8테이블/파일/API·DB container·migration·실행 image/4서비스·HTTP/TLS 대조 통과.

```bash
python3 /tmp/modelnaru-ui-deploy-c4-20261129/release/scripts/deploy-ui-c4.py verify 8cf035dc4215044fb3c72c45704b598a8a2cbc2e
```

제품 이후 문서 기록만 승인된 서버에 직접 Git bundle/ff-only 동기화, GitHub push 없음. 새 배포에는 새 baseline/백업/검증 계약이 필요하다. 복구 필요 시 private state의 기존Web image와 rollback 태그를 확인해 Web만 no-deps로 되돌리고 health/HTTPS를 재검증한다. API/DB는 그대로 두며 운영 DB를 백업으로 덮어쓰지 않는다.

## UI-C3D API/Web 운영 배포 완료 (2026-11-29)

승인 범위/순차 gate는 IMPLEMENTATION_PLAN UI-C3D, 보존·검증·실패 경과/한계는 TEST_PLAN UI-C3D를 따른다. API/Web 제품 `c978f249d1c471b0c07122e5c3b9b94812ebffcd` 동시 배포 완료. 기존28migration/DB container/계정/설정/키/첨부 유지. 일반 설치/운영 명령은 변경하지 않았다.

서버 저장소 `/home/totquf4171/modelnaru-git`, 백업 `data/backups/backup-20261128T160040Z-665d5e59`, private 증거 `tmp/ui-c3-deploy-20261129`. 새 이미지 `modelnaru-ui-c3-{api,web}:c978f249d1c4`, 이전 이미지 `modelnaru-ui-c3-rollback-{api,web}:20261129`, 실행 태그 `modelnaru-git-{api,web}`다. 백업·rollback 이미지·증거는 보존하고 전송 `/tmp/modelnaru-ui-deploy-c3-20261129` 및 시험 자격증명·임시 container는 제거했다.

다음은 완료한 one-off 기록으로 재실행 지침이 아니다. 사전 조건은 baseline98a4fd2 clean/4서비스healthy·SSH/Docker 권한·tracked source/bundle SHA256 일치였다. 서버 저장소에서 아래 build→deploy→smoke→verify를 순서대로 실행했다. deploy는 유휴/lock→앱 정지→백업/격리 복구→32테이블/파일 대조→Git ff-only→API/Web no-deps 교체→기존 Gateway 재개다. DB migration/복원은 운영 DB에 실행하지 않았다.

```bash
python3 /tmp/modelnaru-ui-deploy-c3-20261129/release/scripts/deploy-ui-c3.py build c978f249d1c471b0c07122e5c3b9b94812ebffcd
python3 /tmp/modelnaru-ui-deploy-c3-20261129/release/scripts/deploy-ui-c3.py deploy c978f249d1c471b0c07122e5c3b9b94812ebffcd
python3 /tmp/modelnaru-ui-deploy-c3-20261129/release/scripts/deploy-ui-c3.py smoke c978f249d1c471b0c07122e5c3b9b94812ebffcd
```

smoke의 private fixture 준비 후 로컬 저장소에서 설치된 Playwright/Edge·Node/pnpm 및 SSH로 실제 UI를 검사했다. 최초 자동화 접힘 처리 보완/fixture 정리 후 같은 기준으로 재실행했다. 실제 smoke 성공 후 배포 자산 회귀를 수행했다.

```powershell
$env:MODELNARU_BROWSER_MODULE='C:/Users/Jae/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs'
node scripts/ui-c3-deployment-browser.mjs
$env:MODELNARU_WEB_ORIGIN='https://chat.mihoservice.xyz'
node apps/web/test/r3-browser.mjs
node apps/web/test/comparison-browser.mjs
```

공개HTTPS/브라우저 결과·디자인 audit JSON을 private 증거 폴더에 전송한 뒤 서버에서 verify를 실행했다. 중요8테이블/파일/28migration/실행 이미지·HTTP/TLS·4서비스 검증이 통과했고 API/Web 로그도 미처리/치명/framework 예외0이다.

```bash
python3 /tmp/modelnaru-ui-deploy-c3-20261129/release/scripts/deploy-ui-c3.py verify c978f249d1c471b0c07122e5c3b9b94812ebffcd
```

제품 이후 기록 commit은 helper/문서만 포함하며 승인된 서버에 Git bundle/ff-only로 직접 동기화한다. GitHub push는 하지 않았다. 재배포 시 새 baseline·범위·백업 계약을 만들고 이 도구를 그대로 재사용하지 않는다. 복구가 필요하면 private state의 이전API/Web 이미지와 위 rollback 태그를 확인해 두 서비스만 no-deps로 함께 되돌린 뒤 health/HTTPS를 검증한다. 현재 DB를 과거 백업으로 덮어쓰지 않는다.

## UI-C2D 운영 배포 완료 (2026-11-29)

사용자 승인 범위·순차 gate·보존/중단 계약은 IMPLEMENTATION_PLAN UI-C2D, 검증/운영 활동 대조·한계는 TEST_PLAN UI-C2D가 원장이다. Web 제품9713b45eb876890888224f3f649778d973cb19f4 배포 완료. API850263c·DB28migration·계정·설정·키·첨부를 유지했다. 일반 설치/운영 명령 변경은 없다.

사전 백업은 `data/backups/backup-20261128T145654Z-04f4936c`, private 기록은 `tmp/ui-c2-deploy-20261128`, 이전 Web은 `modelnaru-ui-c2-rollback-web:20261128`, 새 Web은 `modelnaru-ui-c2-web:9713b45eb876`이다. 실행 태그는 `modelnaru-git-web`. 백업·증거는 서버에 보관하며 실제 값/전체 private state를 외부에 출력하지 않는다.

아래는 완료한 one-off 실행 기록이며 재실행용 일반 명령이 아니다. baseline1a97c35 clean·4서비스healthy/여유공간과 기존 로컬 검증을 먼저 확인했다. tracked source/archive와 baseline 이후 Git bundle만 승인된 서버 `/tmp/modelnaru-ui-deploy-c2-20261128/`에 전송했고 sha256 일치 후 release 하위로 풀었다. 실제 설정/키는 전송하지 않았다. GitHub는 기존 권한 제한에 따라 전송하지 않았다.

서버 실행 위치 `/home/totquf4171/modelnaru-git`, Docker/설정 파일 사용 권한 및 전송 파일 hash 검증이 사전 조건이었다. 각 단계 성공을 확인한 뒤 다음 단계로 진행했다. deploy는 유휴 확인/maintenance lock→앱 정지→백업 checksum/격리복구→전체행/파일 보존→Git ff-only/Web만 no-deps 교체→원래 API/Gateway 재개를 수행했다.

```bash
python3 /tmp/modelnaru-ui-deploy-c2-20261128/release/scripts/deploy-ui-c2.py build 9713b45eb876890888224f3f649778d973cb19f4
python3 /tmp/modelnaru-ui-deploy-c2-20261128/release/scripts/deploy-ui-c2.py deploy 9713b45eb876890888224f3f649778d973cb19f4
python3 /tmp/modelnaru-ui-deploy-c2-20261128/release/scripts/deploy-ui-c2.py smoke 9713b45eb876890888224f3f649778d973cb19f4
```

smoke가 private fixture를 준비하고 브라우저 결과를 기다릴 때 로컬 저장소 루트에서 다음을 실행했다. 설치된 Playwright/Edge·Node/pnpm·SSH 접속이 사전 조건이다. R3/비교는 배포 자산+모의API이며 실제 운영 데이터 쓰기가 없다.

```powershell
$env:MODELNARU_BROWSER_MODULE='C:/Users/Jae/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs'
node scripts/ui-c2-deployment-browser.mjs
$env:MODELNARU_WEB_ORIGIN='https://chat.mihoservice.xyz'
node apps/web/test/r3-browser.mjs
node apps/web/test/comparison-browser.mjs
```

서비스 재개 후 실제 사용자의 대화 활동으로 전체 hash가 달라져 추가 격리 복구/원래 행의 열별 hash 진단을 수행했다. 상세 판정은 TEST_PLAN UI-C2D를 따른다. 특정 한 대화의 메타데이터3열 및 백업 후 추가행만 구분하고 원래 메시지/설정과 다른 보호 대상은 그대로 검사했다. 사용자 활동은 되돌리지 않았다. 임시 fixture로 실제 기능/UI를 재검사했으며 성공 결과·private 진단 증거·외부HTTPS6조건·R3/비교 JSON을 보관한 뒤 서버에서 `python3 /tmp/modelnaru-ui-deploy-c2-20261128/release/scripts/deploy-ui-c2.py verify 9713b45eb876890888224f3f649778d973cb19f4`를 통과했다.

검증 후 위 /tmp 전송 폴더와 builder/복구/진단/smoke container·임시 자격증명을 정리했다. 보존 검증 helper/문서의 기록 commit은 별도 bundle로 서버에 ff-only 연결하고 Web 이미지는 유지한다. private state/백업/rollback은 보존한다. 다음 작업은 사용자 운영 피드백이며 새 배포에는 새 baseline/상태/전송 경로 계약이 필요하다.

백업 재검증은 서버 저장소 루트에서 `./bin/modelnaru backup-verify backup-20261128T145654Z-04f4936c` 또는 `./bin/modelnaru restore-check backup-20261128T145654Z-04f4936c`를 사용한다. 후자는 별도 DB이며 운영을 덮어쓰지 않는다. Web 복귀가 필요하면 현재 데이터/설정을 유지하고 보관된 이전 Web만 교체하는 별도 작업으로 처리한다. 운영 사용자가 새로 만든 대화를 사전 백업으로 자동 되돌리지 않는다.

## UI-CD 운영 배포 완료 (2026-11-28)

Web 제품b516bea38f9220675abb980eb995617e99127215를 배포·검증했다. 작업 범위와 중단/보존 계약은 IMPLEMENTATION_PLAN UI-CD, 시험 결과와 한계는 TEST_PLAN UI-CD를 따른다. 기존 API850263c·DB28migration·데이터·설정·키·첨부를 유지했으며 일반 설치/운영 명령 변경은 없다.

사전 백업은 `data/backups/backup-20261128T140012Z-136efcf2`다. checksum·33테이블 격리복구/credential·첨부6 검증을 통과했다. private 증거는 `tmp/ui-c-deploy-20261128/`, 이전 Web은 `modelnaru-ui-c-rollback-web:20261128`, 새 Web은 `modelnaru-ui-c-web:b516bea38f92` 태그로 보존한다. 현재 실행 태그는 `modelnaru-git-web`이다. 백업·증거에 실제 비밀값이 포함될 수 있으므로 서버 밖으로 복사하거나 전체 내용을 출력하지 않는다.

아래는 **완료한 one-off 실행 기록**이며 그대로 재실행하는 명령이 아니다. 서버 baseline72cbc2b clean/4서비스healthy·전송 파일 hash·로컬 검사 통과를 먼저 확인했다. GitHub push는 자동 승인 검토에서 비공개 소스의 GitHub 전송에 대한 명시적 권한 부족으로 거절되어 재시도하지 않았다. tracked source tar와 해당 baseline 이후 Git bundle만 승인된 서버 `/tmp/modelnaru-ui-deploy-c-20261128/`에 직접 전송하고, release 하위에 압축을 풀었다. 실제 설정/키/데이터는 전송하지 않았다.

서버에서 다음 각 명령의 성공을 확인한 뒤 다음 gate로 진행했다. `deploy`는 작업 유휴 확인→maintenance lock/앱 중지→사전 백업·격리복구/전체행 검증→Git ff-only→Web만 no-deps 교체→원래 API/Gateway 재개를 수행한다. `smoke`는 실제 브라우저 결과를 최대600초 기다리므로 실행 중 로컬에서 아래 브라우저 명령을 실행해야 한다.

```bash
cd /home/totquf4171/modelnaru-git
python3 /tmp/modelnaru-ui-deploy-c-20261128/release/scripts/deploy-ui-c.py build b516bea38f9220675abb980eb995617e99127215
python3 /tmp/modelnaru-ui-deploy-c-20261128/release/scripts/deploy-ui-c.py deploy b516bea38f9220675abb980eb995617e99127215
python3 /tmp/modelnaru-ui-deploy-c-20261128/release/scripts/deploy-ui-c.py smoke b516bea38f9220675abb980eb995617e99127215
```

로컬 실행 위치는 저장소 루트 `C:\Users\Jae\Documents\APIchat`. Node/pnpm 및 설치된 Playwright/Edge, SSH alias 접속이 사전 조건이다. `MODELNARU_BROWSER_MODULE`은 이미 설치된 Playwright index.mjs의 절대경로다. 실제 사용자 UI는 smoke의 private fixture 준비 후, 모의 API 회귀는 배포 gate 완료 후 실행했다.

```powershell
$env:MODELNARU_BROWSER_MODULE='C:/Users/Jae/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs'
node scripts/ui-c-deployment-browser.mjs
$env:MODELNARU_WEB_ORIGIN='https://chat.mihoservice.xyz'
pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs
node apps/web/test/r3-browser.mjs
node apps/web/test/comparison-browser.mjs
```

비밀값 없는 result/design-audit JSON 및 공개 HTTPS6조건 결과를 private 증거 폴더에 전송한 다음 서버에서 `python3 /tmp/modelnaru-ui-deploy-c-20261128/release/scripts/deploy-ui-c.py verify b516bea38f9220675abb980eb995617e99127215`를 실행해 통과했다. 실제16캡처와 fixture260캡처, 총275디자인 상태 위반0. 실제 임시 fixture 정리 후 중요8테이블/파일·컨테이너·migration 재대조 및4서비스health를 확인했다. R3의 SSE 프록시 보완과 증거 파일명은 TEST_PLAN UI-CD에 기록했다.

검증 후 위 `/tmp` 전송 폴더를 절대경로 확인 후 제거했고 builder/복구/smoke container 및 임시 자격증명도 정리했다. 제품 이후 시험 도구/문서의 기록 commit은 별도 bundle로 서버에 ff-only 연결하며 실행 Web 이미지는 변경하지 않는다. GitHub 원격 브랜치는 미동기화다. 다음 배포에는 새 baseline/전송 경로/상태 파일로 계약을 다시 작성하며 이번 도구를 재실행하지 않는다.

이 백업의 사후 재검증은 기존 명령으로 가능하다. 서버 저장소 루트에서 서비스 설정을 읽을 권한과 Docker 사용 권한으로 `./bin/modelnaru backup-verify backup-20261128T140012Z-136efcf2` 또는 `./bin/modelnaru restore-check backup-20261128T140012Z-136efcf2`를 실행한다. restore-check는 별도 DB를 사용하며 운영 DB를 덮어쓰지 않는다. 이번 배포에서 데이터 복원은 필요하지 않았다. 이후 Web 복귀가 필요하면 현재 데이터와 설정을 보존한 상태로 이전 Web tag를 실행 태그에 연결하여 Web만 교체하는 새 작업으로 처리하고, DB를 사전 백업으로 자동 되돌리지 않는다.

## UI-L3D 운영 반영·검증 완료 (2026-11-27)

Web 제품b78c7bfa91d1966da4910f3b1157d735d240dd26 배포 완료. 사전 backup-20261127T005949Z-38f93d37 및33테이블 격리 복구/credential·첨부6 검증 통과. 기존32테이블·보호파일/첨부 hash·API/DB container·28migration 보존,4서비스healthy. 실제 운영Web을 대상으로 light/dark·8폭·게스트 링크 유무·오류 상태64조건에서 양쪽 top/bottom/height 차이1px 이내와 모바일 세로배치·가로 넘침 없음/pageerror0 확인. 이 브라우저 검사는 모의 인증API이며 운영API 요청0; 별도 공개HTTPS4조건과 내부TLS 검증 통과. API 기능 변경이 없어 실제계정 로그인/유료 호출은 재실행하지 않았다.

서버 tmp/ui-l3-deploy-20261127/state.json 및 결과JSON·백업·modelnaru-ui-l3-rollback-web:20261127 보존. 배포 도구는 scripts/deploy-ui-l3.py, baseline ce96a8d 전용이므로 재사용 전 새 계약 필요. build→deploy→verify 각 성공 후 진행했다. 검증 후 /tmp/modelnaru-ui-deploy-l3-20261127 전송폴더 정리, builder/복원 컨테이너 자동 제거. 이전 미배포 문구는 과거 기록. 다음 작업은 사용자 운영 피드백이다.


## UI-L2D 운영 배포 완료 (2026-11-27)

제품850263c9da1ef1366cbb78b42cb7821ad413b473을 기존 mihoservice_server /home/totquf4171/modelnaru-git에 API/Web 함께 배포했다. 메인은 사용자 로그인만, 관리자 주소는 https://chat.mihoservice.xyz/admin/login 이며 ID·비밀번호→TOTP 순서다. 기존 계정/DB28migration/발급 세션/config/키/첨부를 유지했다. 사전 backup-20261127T004424Z-7f9258c1 checksum·33테이블 격리복구/credential 복호화/첨부6 검증 통과. 전환 전 기존32테이블 전체 hash와 보호파일6·첨부6 byte/hash 동일, PostgreSQL container 동일. 최종4서비스healthy·공개HTTPS10조건·내부TLS·무료 실제API/사용자UI16캡처·배포Web188캡처/187디자인 상태 위반0을 확인했다.

최초 실제 브라우저 검사에서 모바일 viewport 변경 직후 상태 전환과 검사 사이 경합으로 멈췄다. 도구에 두 animation frame 대기를 추가한 후 동일 검사를 통과했다. 운영 앱 변경은 없었다. 사후 provider_models hash 차이는 격리 백업과 열별 비교로 기존 모델 한 개의 updated_at만 변경됨을 확인했다. 감사 로그의 관리자 enabled→disabled(00:46:13 UTC)와 일치하며 모든 모델 실제 값·행 집합은 동일했다. 이를 private state의 acceptedModelTimestampDrift에 원본/현재 hash와 근거로 제한해 기록하고 나머지 보존 검사를 유지했다. 운영 중 관리자 활동을 되돌리지 않았다.

무료 smoke는 임시 사용자·모의 Provider로 로그인/생성/비교/수정·삭제/검색·내보내기/출처/추론 override와 디폴트 보존을 검사했고 mock4회·유료0회, 생성 fixture와 자격증명을 정리했다. 배포 Web의 관리자 단계/만료/재입력/역할 이동 검사는 모의 API를 사용하며 운영 API 호출0이다. 실제 운영 API는 인증 전 접근401·잘못된 입력400·challenge 없는 TOTP401·취소204·session 미발급을 확인했다. 실제 관리자 자격증명으로 성공 로그인을 자동 수행하지 않았으므로 해당 사용자 인수는 별도다. 기존 로컬 API283/Web40 등은 TEST_PLAN UI-L2 기록을 참조하며 배포 중 불필요하게 재실행하지 않았다.

서버 tmp/ui-l2-deploy-20261127/state.json·검증 JSON과 backup·modelnaru-ui-l2-rollback-{api,web,migrate,admin-tool}:20261127을 보존한다. 제품 이후 배포 도구/문서 보완은 별도 기록 커밋으로 동기화한다. /tmp/modelnaru-ui-deploy-l2-20261127은 검증 완료 후 정리하며 builder/복원·smoke 컨테이너는 각 finally에서 제거했다. 다음 작업은 사용자 운영 피드백 처리이고 자동 reset/유료시험/재배포는 하지 않는다. 아래 미배포 표현은 이전 시점 기록이다.


## UI-L2D 승인 운영 배포 계약 (2026-11-27, 진행 중)

사용자가 운영 배포와 검증을 승인했다. 메인이 기존 baseline3f50732/28migration을 확인하고 scripts/deploy-ui-l2.py 및 scripts/ui-l2-deployment-browser.mjs만 추가하여 기존 검증 도구를 재사용한다. 제품/시험/UI-L2 문서 변경 전부 보존. 기존 서버의 config/secret/DB/첨부/계정/세션을 초기화하지 않는다. 별도 Linux build → 유휴 확인/중지 → 사전 백업·검증·격리 복구 → 전체 기존 행/파일 hash 대조 → ff-only/API·Web 교체 → health/TLS/무료 fixture·배포 Web 브라우저 검증 → 임시 fixture/전송 폴더 정리 순서다. 작업 경로는 /tmp/modelnaru-ui-deploy-l2-20261127/release, private 상태는 기존 설치 tmp/ui-l2-deploy-20261127/state.json, rollback은 modelnaru-ui-l2-rollback-{api,web,migrate,admin-tool}:20261127. 소스만 전송하고 실제 설정/키는 서버에 유지한다. 백업 실패/보존 불일치/health 실패 시 다음 단계 중단, 기존 복구 절차를 적용한다. 관리자 실제 비밀번호/TOTP를 요청하거나 변경하지 않으며 실제 관리자 인증 성공은 별도 사용자 인수 범위이고 배포 UI의 단계별 동작은 모의 API, 실제 운영 API의 인증 경계는 비인증 HTTP로 검증한다. 운영 timer·유료 호출·의존성/배포 환경 변경 금지. 결과는 TEST_PLAN/IMPLEMENTATION_STATUS/HANDOFF 및 본 문서에 기록한다.

## UI-L/L2 로그인 주소·순차 인증 인계 (2026-11-27, 운영 미반영)

UI-L2는 관리자 ID/비밀번호→TOTP를 별도 API 요청으로 처리하므로 **API와 Web을 함께 배포**한다. 기존28migration·계정·세션 저장·config/키/인증 앱 설정은 유지하고 migration 추가/초기화는 없다. 첫 단계에서는 challenge cookie만 발급, 두 번째 단계 성공 후 기존 session/CSRF cookie를 발급한다. 기존 두 요소 동시 API는 호환 유지한다. 자세한 endpoint/cookie/제한은 API_SPEC/SECURITY_SPEC UI-L2를 따른다. 현재 단일 API 프로세스용이며 배포/재시작으로 대기 challenge가 소멸하면 사용자는 계정 입력부터 다시 시작한다. 이미 발급된 DB session은 유지한다. 다중 API 인스턴스에 그대로 확장하지 않는다.

UI-L Web 배포 후 메인 `/`는 사용자 로그인만 제공하고 관리자는 `/admin/login`을 직접 입력해 기존 ID/비밀번호/TOTP로 로그인한다. 관리 화면은 `/admin`, 관리자 로그아웃 목적지는 `/admin/login`이다. 사용자/게스트 세션의 관리자 주소 접근은 기존 세션을 유지하며 `/`로 돌아간다. 세부 이동/보안 계약은 WEB_UI_SPEC UI-L 및 SECURITY_SPEC을 따른다. 기존 API·cookie·DB·28migration·설정/키와 포트/Nginx 변경은 없다. 배포 요청 시 기존 데이터/설정 백업·Web 업데이트·직접 URL 접속/새로고침·역할별 로그인/로그아웃을 점검하고 운영 반영 상태를 별도 기록한다. 과거 UI-FD 일회용 도구의 baseline은 이번 변경에 그대로 적용하지 않는다.

## UI-FD Web 버튼 배포 절차 (2026-11-27)

완료 기록: Web 제품40036a0, backup-20261127T000646Z-c65eef13/33테이블 격리복원·기존 데이터/설정/API·DB container 보존,4서비스healthy·외부HTTPS/내부TLS·실제배포UI176캡처를 확인했다. 임시 전송 폴더는 제거했고 아래는 해당 baseline 일회용 실행 이력이다. 다음 배포에는 기준 상태/새 폴더를 다시 검토한다. 복구용 modelnaru-ui-f-rollback-web:20261127과 private tmp/ui-f-deploy-20261127/state.json을 보존한다. Web 복구가 필요하면 현재 DB/설정/첨부를 그대로 두고 이 이미지로 Web만 교체하며 gateway의 Web 주소 갱신 및 health를 확인한다.

이번 사용자 승인 배포는 UI-F의3개 Web UI 파일만 운영에 적용한다. 기준 HEAD7cd76e9, root /home/totquf4171/modelnaru-git, SSH mihoservice_server, Compose modelnaru-git·기존 .env/.runtime.env 유지. 진행/완료 상태는 IMPLEMENTATION_STATUS, 검증 결과는 TEST_PLAN UI-FD가 원장이다. API/DB 컨테이너와28migration·기존 데이터/설정/키/첨부를 보존하고 새 migration은 실행하지 않는다.

전용 scripts/deploy-ui-f.py는 기존 deploy-ui.py의 보존 검사 및 backup.py를 재사용하는 해당 baseline 일회용 도구다. 검증된 tracked release archive와 base 이후 Git bundle만 /tmp/modelnaru-ui-deploy-f-20261127/release 및 상위 release.bundle에 준비한다. 설정/데이터/키는 전송하지 않는다. 서버 기존 root에서 `python3 /tmp/modelnaru-ui-deploy-f-20261127/release/scripts/deploy-ui-f.py build <40자리 release>` 실행 후 성공을 확인한다. 전용 CPU1.5/RAM3GiB builder로 Web 이미지만 생성하고 builder를 제거한다.

그다음 같은 위치/도구로 `deploy <release>`를 실행한다. 유휴 확인·maintenance lock→기존 앱 중지→백업/checksum·격리복구→원래 행/설정/첨부 대조→Git ff-only→Web만 no-deps 교체→기존 API/gateway 재개·health 순서다. 기존 API/DB container ID가 유지되며 기존 백업을 삭제하지 않는다. 실패 시 원래 Web image로 회복하며 DB를 이전 시점으로 자동 복원하지 않는다.

배포 후 로컬 root에서 기존 Playwright 경로를 MODELNARU_BROWSER_MODULE로, MODELNARU_WEB_ORIGIN을 https://chat.mihoservice.xyz로 지정한 뒤 `pnpm --filter @modelnaru/api exec node --import tsx ../web/test/n11-browser.mjs`를 실행한다. HTML/JS/CSS는 실제 운영 HTTPS에서 읽고 모든 /api는 로컬 fixture로 가로채며 운영에는 GET/HEAD만 보낸다. 따라서 실제 배포 UI의 상태/반응형 검증이며 운영 관리자 인증/저장 API 시험은 아니다. 실운영 자격증명·Provider 호출·시험 데이터 생성은 없다.

통과한 로컬 tmp/ui-feedback/n11-deployed/result.json을 서버 tmp/ui-f-deploy-20261127/browser-result.json으로, design-audit.json을 같은 폴더에0600으로 복사한다. 외부 클라이언트에서 실제 HTTPS의 /·/api/health/live·/api/health/ready가200, /api/admin/provider-connections가401임을 확인하고 같은 폴더에 public-http.json을0600으로 저장한다. 형식은 origin=https://chat.mihoservice.xyz, passed=true, results=[{path,status}]이며 위4경로/상태 순서다. 서버에서 전용 도구 `verify <release>`로 두 결과와 원본8핵심테이블/설정/첨부/migration/API/DB container 보존을 검증한다. 서버 내부 TLS는 공인 주소 재진입 timeout을 피하도록 curl --resolve chat.mihoservice.xyz:443:127.0.0.1로 별도 확인하며 인증서 검증은 유지한다. 완료 후 정확한 /tmp/modelnaru-ui-deploy-f-20261127 전송 폴더만 정리한다. 서버 private state/log/검증 결과·data/backups 세트·modelnaru-ui-f-rollback-web:20261127은 보존한다. 다른 운영 명령은 아래 일반 절차를 따른다.

## UI-D 개선 배포 절차 (2026-11-27)

완료 기록: 제품d1d7dd1, backup-20261126T230444Z-da1a3bc2, 격리33테이블 복구/원본 보존/4서비스healthy/실제HTTPS·무료기능·UI16캡처 검증을 완료했다. 임시 전송 폴더는 제거했고 아래 도구는 해당 baseline의 일회용 실행 이력이다. 재배포는 새 기준 상태와 release를 검토한 뒤 수행한다.

UI-R/UI-A는 API/Web을 함께 교체하되 기존28 migration·설정·키·데이터를 유지한다. 사용자 배포 승인 후 적용하며 DB/init/reset 및 실키 Provider 호출은 없다. 정확한 진행/완료 상태는 IMPLEMENTATION_STATUS와 TEST_PLAN UI-D를 따른다.

실행 위치/조건: SSH mihoservice_server의 기존 /home/totquf4171/modelnaru-git, Docker/Git/Python3 권한, tracked clean·기준abc97b8, 서비스healthy 및 유휴. 검증한 릴리스의 tracked archive와 baseline 이후 bundle만 새 /tmp/modelnaru-ui-deploy-20261127/release 및 상위 release.bundle에 전송한다. 기존 데이터/설정/키를 전송물에 넣지 않는다. release는 검증한40자리 commit hash다.

서버에서 `python3 /tmp/modelnaru-ui-deploy-20261127/release/scripts/deploy-ui.py build <release>` → `deploy <release>` → `smoke <release>` 순서로 실행한다. 각 단계 성공 후 다음 단계에 착수한다. build는 CPU1.5/RAM3GiB 전용 builder로 새 이미지와 기존 migration 바이트를 검증한다. deploy는 기존 backup.py의 생성/checksum/격리restore와 전체 원래 행·첨부·설정 대조 후 Git ff-only·동일 migration 검증·API/Web no-deps 교체/health를 수행한다. PostgreSQL container와 기존 host gateway 설정은 보존한다.

smoke는 임시 사용자와 로컬 mock Provider만 만들며 실제 TLS/API에서 추론 override·기존 기본값 보존·생성/비교/검색/export/수정삭제를 검증한다. /home/totquf4171/modelnaru-git/tmp/ui-deploy-20261127/browser-fixture.json 생성 후, 로컬 저장소 root에서 기존 Playwright index.mjs 경로를 MODELNARU_BROWSER_MODULE에 지정하고 `node scripts/ui-deployment-browser.mjs`를 실행한다. 실제 배포 사이트에 임시 계정으로 로그인해 UI/키보드/반응형을 검증하고 결과 파일로 smoke를 재개한다. 자격증명은 서버0600 파일과 프로세스 메모리에서만 다루며 출력하지 않는다. 브라우저는10분 내 완료해야 하고 실패해도 smoke가 fixture UUID와 임시 자격증명을 정리한다. 로컬 캡처는 tmp/ui-deployment-browser에 보존한다.

별도 보존 상태: 서버 tmp/ui-deploy-20261127/state.json(0700/0600), modelnaru-ui-rollback-{api,web,migrate,admin-tool}:20261127, 검증된 data/backups 세트. baseline/설정/기존 SQL/백업복구/보존 대조 실패 시 배포를 진행하지 않는다. 새 앱 전환 후 실패 시 gateway를 안전하게 중지하고 원인을 확인한다. 이번 릴리스는 schema 변경이 없지만 과거 DB로 자동 복원하지 않는다. 이전 앱으로 복구가 필요하면 기존 DB/첨부를 그대로 두고 보존 image와 source를 기준으로 API/Web만 교체하고 health를 확인한다. 완료 후 임시 code 전송 폴더·builder/시험 컨테이너를 정확한 이름으로 정리하고 백업/rollback 상태는 보존한다.

## R4 승인 운영 배포 (2026-11-27)

적용 대상은 기존 `/home/totquf4171/modelnaru-git`/Compose `modelnaru-git`, baseline674dfaf/migration21이다. user 승인 범위는 기존 데이터·설정 유지, 배포 전 backup/verify/restore-check, 배포 후 정상 동작 검증이다. 새 설치·reset·실키 유료호출·timer 활성화는 포함하지 않는다.

전용 도구는 tracked release archive를 `/tmp/modelnaru-r4-deploy-20261127/release`로 추출하고 baseline 이후 commit만 든 `release.bundle`을 그 상위에 둔 상태에서 사용한다. SSH 사용자에게 기존 Docker/Git/root 접근 권한과 여유 공간이 있어야 한다. release40자리 hash를 확인한 뒤 `python3 /tmp/modelnaru-r4-deploy-20261127/release/scripts/deploy-r4.py build <release>` → `deploy <release>` → `smoke <release>` 순서로 실행한다. 앞 명령의 성공 검증이 끝나기 전 다음 명령을 실행하지 않는다. secret/실제설정은 전송하지 않는다.

build는 제한된 별도 builder로 Linux API/Web/admin을 만들며 운영을 유지한다. deploy는 유휴 확인 후 gateway/API/Web만 잠시 중지하고 기존 backup.py로 비공개 백업 및 격리 복원을 검증한다. 기존 테이블의 원래 열별 전체 행 hash, 첨부파일 hash, config/secrets/.env/.runtime.env 바이트를 저장하고 Git ff-only 및 추가 migration 이후 대조한다. PostgreSQL 컨테이너는 유지하고 API/Web만 no-deps로 교체한다. smoke는 실제 TLS/Nginx를 거쳐 임시 사용자/모의 Provider로 무료 동작 검증 후 생성 UUID만 정리한다. 원래 DB 데이터·설정은 수정하지 않는다.

기존 DB의 SQL checksum은 바이트 기준이다. 이번 운영의0001~0021은 CRLF이고 Git archive는 LF였으므로 최초 checksum 보호가 적용을 거부했다(DB 변경0). 원본21개 SQL과 신규코드의 줄바꿈 제외 내용 일치를 확인하고 기존 SQL 바이트를 API 이미지에 보존했다. DB checksum 값을 수정하지 않는다. 전용 build 도구에도 동일 사전검사를 반영했다. 일반 기존checkout 업데이트에서는 원본 migration 파일을 보존하고, 새 checkout으로 교체할 때는 현재 DB checksum과 이미지 내 SQL 바이트를 반드시 먼저 대조한다.

앱 재개는 기존 컨테이너 ID에 `docker start`를 사용한다. Compose start는 depends_on의 migrate를 재실행할 수 있다. 이번 배포에서는 새 이미지로 migrate 컨테이너도 교체하여 정상 exit0를 확인했으며 backup.py는 원래 앱 ID만 재개한다. 실패한 migrate 의존성이 있는 별도 fixture로 회귀 검증한다.

중단: baseline/설정 변경, 진행중 작업, 백업·복구·보존 불일치 또는 health 실패. migration 전 실패는 보존한 이미지로 서비스 재개하며 source가 변경됐다면 state와 Git을 확인한다. migration 후 실패는 gateway를 중지해 진단한다. 자동 구버전 실행/DB 초기화는 하지 않는다. private `tmp/r4-deploy-20261127/state.json`과 `modelnaru-r4-rollback-<service>:20261127` 이미지·검증된 backup을 보존하고, 필요한 복구는 이 문서의 기존 복구 절차를 따른다. 소스 전송 폴더와 builder/시험 컨테이너는 완료 후 정리한다. 완료 여부와 정확한 release/backup/검증 한계는 TEST_PLAN이 원장이다.

## R4 최종 업데이트·복구 인계 (2026-11-27, 로컬 구현·검증 완료)

R4 소스에는 추가형 migration0022~0028과 API/Web/백업 스크립트가 함께 필요하다. 기존 데이터·설정/암호키·이전migration checksum을 유지하며 새 설치 init/reset을 실행하지 않는다. 현재 checkout 업데이트의 명령은 아래 Git 기반 운영 절의 `./bin/modelnaru update`다. 이 작업에서는 운영 checkout/서비스/DB를 갱신하지 않았다.

실제 반영을 요청받으면 기존 설치 root에서 현재 config/secrets와 검증된 release를 보존하고, 모든 생성·비교대기(queued)·제목/첨부처리가 종료된 뒤 README 순서의 backup→backup-verify→restore-check로 복구 가능성을 확인한다. 새 코드의 추가 migration 적용 후 기존 계정/Provider/대화/설정과 기본생성·비교/수정·내보내기를 확인한다. schema를 삭제하거나 migration checksum을 바꾸는 복구는 금지한다. 새 데이터를 생성한 후에는 과거 backup 복원이 그 이후 데이터를 잃게 하므로, 장애 대응 시 먼저 현행 DB/파일 사본을 보존하고 구체적인 복구 지점을 결정한다. 자동 downgrade migration은 제공하지 않는다.

백업의 ACTIVE_SQL은 queued/pending/streaming·pending title·processing attachment를 모두 검사한다. 비교 대기만 남아도 백업을 거부하고 실행 중 서비스 집합을 유지한다. 검증은 TEST_PLAN R4-09, 운영 예약 활성화/배포와 실제 유료 Provider 인수는 별도 범위다.

## R4-BACKUP 로컬 백업·격리 복구 계약 (2026-11-26, 로컬 구현·검증 완료)

범위는 표준 Docker Compose 설치와 config v2다. Python3 표준 라이브러리와 기존 Docker/Compose를 사용한다. 외부 DB, root 밖/절대 config 경로, 추가 app bind mount, symlink는 지원하지 않으며 중지 전 거부한다. 관리자/운영자는 실행 중 config/secret/소스 변경이나 수동 Docker 쓰기를 하지 않는다. backup 및 start/stop/restart/update는 동일 host flock으로 상호 배제한다. 활성 생성/비교 대기/제목/첨부 처리 발견 시 중지 전에 실패한다. gateway→api→web을 중지하고 다시 작업 상태를 확인하여 경합 시 백업을 실패시킨다. stop은 Compose의 grace period를 사용한다.

복구 세트는 PostgreSQL custom dump, config.yaml·secrets·runtime/env/Compose/deploy 설정, data(물리 postgres·backup 제외)의 원본 파일과 SHA256 manifest다. manifest에는 release/실행 image ID/적용 migration/테이블 행 수·생성 시각을 기록하고 원문 비밀값은 출력하지 않는다. config/secret 변경은 복사 전후 hash를 비교해 거부한다. 공간은 DB 크기+파일 크기의2배와64MiB 여유를 요구한다. 임시 세트 검증→원래 실행 app만 재개/health→완료 세트 rename 순서이며 실패 세트는 완료로 표시하지 않는다. app 재개 실패는 exit nonzero로 알려 수동 복구가 필요하다. 중단 잔재 `.partial-*`는 자동 삭제하지 않는다.

backup root는 data/backups(0700), 파일0600. 정상 검증된 최근7세트만 유지하며 손상/불완전/임의 파일은 자동 삭제하지 않는다. checksum은 손상 검출이며 백업의 출처 인증 또는 암호화가 아니다. 세트에 인증/복호화 비밀값이 포함되므로 접근 제한과 별도 보호가 필요하다. 같은 디스크의 사본은 호스트/디스크 손실 보호가 아니며 외부 보관은 보류한다.

명령 계약(배포 root, 기존 컨테이너/설정과 Python3/Docker 필요): `./bin/modelnaru backup` 생성, `./bin/modelnaru backup-status` 완료/손상/불완전 상태, `./bin/modelnaru backup-verify <세트명>` checksum, `./bin/modelnaru restore-check <세트명>` 격리 복구. 세트명은 root 밖 경로를 받지 않는다. restore-check는 실행 중 서비스와 DB를 변경하지 않는다. 동일 PostgreSQL image로 임시 network-none 컨테이너를 만들고 pg_restore→migration/행 수→Provider credential 복호화→ready 첨부 파일 존재/크기를 검증한 뒤 컨테이너·volume·임시 파일을 제거한다. API/worker를 실행하지 않으므로 세션·대기 job을 재실행하지 않는다. 실제 로그인은 시험 fixture의 비밀번호 hash 검증으로 확인하고 운영 비밀번호를 요구하지 않는다. 운영 덮어쓰기 복원 명령은 제공하지 않는다.

자동화는 제공하는 systemd service/timer 템플릿을 운영 경로와 사용자에 맞게 설치할 때만 활성화된다. 기본 매일03:00 host 시간·정상7세트, 시간은 운영자가 변경한다. 이 작업에서 운영 timer를 설치/활성화하지 않는다. 검증 완료/제한의 원장은 TEST_PLAN R4-01이다.

## 템플릿 헤더 순서 운영 적용 (2026-11-05)

제품3677af6을 clean ff-only 후 제한 builder(CPU1.5/RAM3GiB)로 빌드하고 Web만 no-deps 교체했다. 새 템플릿 왼쪽/새로고침 오른쪽 정정이며 API/DB container·설정 hash 보존, migration 없음. nginx 검사/reload·health와 외부 HTTPS 검증 통과. 복구 태그 modelnaru-r3-header-rollback-web, 서버 보존 state는 tmp/r3-header-3677af6/state.json이다. 복구는 이전 Web 태그를 modelnaru-git-web으로 복원→Web만 no-deps 교체→gateway reload/health의 기존 절차를 따른다. 상세 검증은 TEST_PLAN 최신 절을 따른다. 운영 명령/설치 절차 변경은 없다.

## 템플릿 카드·대화 버튼 운영 적용 (2026-11-05)

제품594a013은 기존 Git root의 clean ff-only 후 제한 builder(CPU1.5/RAM3GiB)로 Web만 빌드해 no-deps 교체했다. API/DB container 및 config/secrets/.runtime.env hash 보존. migration 없음. 복구 태그 modelnaru-r3-actions-rollback-web, 보존/배포 state는 서버 tmp/r3-actions-594a013/state.json이다. 복구는 이전 Web 태그 복원→Web만 no-deps 교체→gateway reload/health 절차를 따른다. 실제 결과는 TEST_PLAN 최신 절.

## R3 UI 후속 배포 기록 (2026-11-05)

Web 제품 ccb10da 운영 반영 완료. 이번 변경은 Web-only이므로 API/DB/migration을 재실행하지 않았다. 기존 운영 Git root에서 clean ff-only→제한 Web build→active job 확인→Web up --no-deps --no-build --force-recreate --wait→gateway nginx -t/reload→health/공인 HTTPS를 수행했다. 설정/비밀값·API/DB container 보존 확인.

복구 Web image는 modelnaru-r3-ui-rollback-web이며 같은 프로젝트의 modelnaru-git-web 태그로 복구 후 Web만 같은 no-deps 절차로 교체하고 gateway reload/health를 확인한다. 데이터나 schema를 되돌리는 단계는 없다. 실제 image/source와 검증/남은 체크리스트는 TEST_PLAN 최신 R3 UI 후속 절을 따른다. 아래 R3 초기 전체 배포 계약은 이전 API/DB 변경을 포함한 배포의 기록이다.

## R3 파일 권한 사전 검사 (2026-11-05)

배포 백업은0700 디렉터리/0600 파일로 서버 내부에 보관한다. 이 제한 umask를 Git checkout 소스에 적용하지 않는다. Git 관리 일반 파일은0644, 실행 파일은0755를 유지하여 이미지의 비관리자 node 사용자가 migration을 읽을 수 있어야 한다. config/secrets는 별도 기존0600/0700 정책을 유지한다.

운영 중지 전에 새 migrate 이미지의 런타임 사용자로 migrations 디렉터리의 모든 SQL 읽기를 확인한다. 첫 R3 시도는 새 SQL0600으로 EACCES가 발생하여 이전 앱 image로 복구했으며 DB migration은 미적용이었다. Git 관리 소스 권한만 정상화한 뒤 재빌드/읽기 검사를 수행한다. 최종 배포 결과는 TEST_PLAN 최신 절을 따른다.

## R3 배포 인계 (2026-11-05, 운영 반영 완료)

제품 a087c3f 반영 완료. 실제 실행은 DB container 보존을 위해 build/validate/render-env 후 app stop→migrate run --rm --no-deps→API/Web up --no-deps --no-build --wait→gateway 시작/검증 순서로 분리했다. 복구 태그/backup/검증은 TEST_PLAN 최신 R3 운영 절을 따른다. 아래는 이후 업데이트의 기본 절차다.

API·Web 변경과 추가형 migration0021_chat_templates.sql이 함께 필요하다. 이전 Web-only 업데이트를 재사용하지 않는다. 사용자 배포 요청 이후 기존 Git 업데이트 절차에 따라 검증된 소스를 반영하고, 서버 프로젝트 root에서 기존 ./bin/modelnaru update를 실행한다. 사전 조건은 기존 Docker/설정 환경, 데이터 backup 및 활성 job/재시작 영향 확인이다. 이 명령은 현재 checkout을 build/validate/migrate/health하며 소스를 내려받지는 않는다.

기존 DB·관리자/Provider 설정·키·대화·첨부를 초기화하지 않는다. migration은 템플릿 테이블만 추가하며 적용값은 기존 conversation 설정에 저장한다. 복구 시 이전 API/Web image와 schema 호환성을 확인하고 추가 테이블을 임의 삭제하지 않는다. 적용했던 대화 설정은 템플릿 삭제/코드 복구로 자동 되돌아가지 않는다.

health/migration 완료 후 README R3 사용법대로 관리자 템플릿 관리, 사용자·게스트 목록/모델 예외/현재 설정 적용 및 직접 출력 설정을 확인한다. 실제 Provider 생성 시험은 별도 승인/비용 정책을 따른다. 이번 로컬 검증은 Windows build·fixture/격리 PostgreSQL·Edge 기준이며 Linux Docker/운영 검증을 대신하지 않는다.

## Git 전환·기존 데이터 삭제 (2026-10-02)

사용자가 운영 데이터·이전 백업과 관리자 인증까지 모두 초기화하도록 명시 요청했다. 이전 N14 보존 정책은 이번 정리 대상에 한해 대체한다. 새 root `/home/totquf4171/modelnaru-git`, project `modelnaru-git`, branch `codex/refactor-v2`다. 설치/업데이트 명령은 README.md Git 절과 같고 실제 완료 여부는 TEST_PLAN/IMPLEMENTATION_STATUS가 원장이다.

1. Git checkout의 `.env`에 COMPOSE_FILE=compose.yaml:deploy/compose.production.yaml, COMPOSE_PROJECT_NAME=modelnaru-git를 지정한다. frontend network를 먼저 생성하고 실제 subnet만 신뢰한다. fresh init으로 DB/Provider key/admin을 새로 만든다. source commit/image·migration checksum·권한·빈 DB·32433 staging 로그인/health를 검증한다. 기존 인증값은 복사하지 않는다.
2. 새 배포 준비 후 이전 modelnaru-v2 gateway/api/web를 중지하고 새 config의 server.port32432로 validate/render-env/up한다. host Nginx/site/cert는 유지한다. 공인 HTTPS·새 관리자 로그인·DB 상태를 검증한 뒤 deployment-state.json에 cutoverVerified=true를 기록한다. 실패하면 기존 데이터 삭제를 실행하지 않는다.
3. `scripts/cleanup-legacy-modelnaru.py`는 새 서비스 health/HTTPS와 old 경로 realpath/host mount/다른 container 사용 여부를 검사한다. 아래 첫 명령은 dry-run, 두 번째는 사용자 sudo로 실제 삭제한다.

```bash
cd /home/totquf4171/modelnaru-git
python3 scripts/cleanup-legacy-modelnaru.py
sudo python3 scripts/cleanup-legacy-modelnaru.py --execute
```

삭제 범위: `/home/totquf4171/modelnaru`, `/home/totquf4171/modelnaru-v2-20261002`, `/home/totquf4171/.modelnaru-n04-test`, 스크립트에 고정된 old 두 project container/network/image와 modelnaru_n04_test_data volume. 공유 base image·다른 서비스/volume/network·SSH·공인 HTTPS 인증서는 보존한다. 전역 Docker prune은 금지한다. 정리 후 과거 N14의 old root rollback 명령은 사용할 수 없다.

old 자원0·새4서비스 healthy를 재확인해 결과를 기록한다. 삭제한 과거 데이터는 복구할 수 없다. 이후 Git 업데이트 실패는 config/schema 호환성을 확인한 commit/image로만 복구하며 Git만 되돌려 DB까지 복구됐다고 주장하지 않는다. 이번 초기화 승인은 미래의 새 운영 데이터 삭제에 재사용하지 않는다.

## 이전 운영 기록: N14 v2 archive (Git 전환 전)

- 주소: https://chat.mihoservice.xyz . 서버 mihoservice_server의 /home/totquf4171/modelnaru-v2-20261002가 현재 배포 폴더다. Compose project는 modelnaru-v2이며 전용 compose.override.yaml의 name에도 고정했다. Host Nginx·기존 인증서·127.0.0.1:32432 연결을 유지했다.
- 관리자 ID·비밀번호·TOTP는 기존과 같다. 관리자 항목만 서버 내부에서 보존하고 새 DB/암호화 키/파일 경로를 생성했다. 일반 사용자·대화·Provider 연결은 빈 상태로 시작하므로 관리자 화면에서 사용자와 Provider를 새로 등록한다. 시험 계정/mock/키를 운영 설정으로 남기지 않았다.
- 기존 /home/totquf4171/modelnaru와 그 config/data/secrets 및 modelnaru project의 컨테이너는 중지 상태로 보존했다. 이 폴더에서 운영 start/update를 실행하면 포트가 충돌한다. 현재 운영 명령은 반드시 새 배포 폴더에서 실행한다.

서버의 Docker 실행 권한이 있는 기존 SSH 계정으로:

```bash
cd /home/totquf4171/modelnaru-v2-20261002
./bin/modelnaru status
./bin/modelnaru health
./bin/modelnaru logs
```

시작/중지/재시작/현재 소스 반영은 필요할 때 해당 명령 하나를 실행한다: ./bin/modelnaru start, ./bin/modelnaru stop, ./bin/modelnaru restart, ./bin/modelnaru update. start/restart/update는 build·validate·migration·health를 포함하며 update는 소스를 내려받는 명령이 아니다. 현재 배포물은 검토한 작업 폴더의 code-only archive이며 서버 Git checkout이 아니다. 다음 업데이트는 검토된 소스와 schema 호환성 확인 후 수행한다. 비밀번호 변경/TOTP 복구는 같은 폴더의 ./bin/apichat-admin 명령과 아래 기존 절차를 따른다.

API CPU1.5/RAM1024MiB, Web0.5/512MiB, PostgreSQL0.75/512MiB, Gateway0.25/128MiB로 제한하며 restart unless-stopped·Docker log10MiB×3을 사용한다. 새 기본 구성에는 Valkey가 없다. 설치 당시 builder CPU1.5/RAM3GiB를 사용했고 작업 종료 후 제거했다.

릴리스 식별·실행 근거는 TEST_PLAN.md 최신 N14 절, 복구 절차는 DEPLOYMENT_RUNBOOK.md 최신 N14 절을 따른다. 아래 N13 시험 환경 주소/계정/경로는 종료된 시험의 이력이다.

### N14 릴리스 식별 및 복구

소스 기준 HEAD 992662520773a5e74262b2b9b6808e02a1578e4e에 미커밋 작업을 포함한162개 code-only 파일 archive SHA256 0064c7d0092d97cc6c7b435986b8dc5dcd703bc88544cf1217ee41ed70864312로 식별한다. 이 HEAD만으로 현재 배포 소스를 재현한다고 주장하지 않는다. 소스 파일별 hash는 작업 PC tmp/n14/source-files.json, 전송 archive는 서버 source.tar.gz/PC tmp/n14/release.tar.gz에 보존했다.

새 API image sha256:02cc41cea9c16c5c788e6e8470c601ad8d2cf0b349ecaf16d9718ad9ef84eb0a, Web image sha256:c2fb62a3ba34ec9104f10326a69b0b4d8f1d6a039865c5a05e3fc33fa209ff45. 전체 실행 image 식별은 배포 root/n14-state.json 및 PC tmp/n14/n14-state.json에 있다. config v2/0600, migration0001~0020 및 재실행 checksum 확인, 새 DB/업로드/Provider master key를 사용한다. 기존 관리자 hash/TOTP만 보존했고 값은 출력/문서/PC에 전송하지 않았다.

복구는 새 v2 데이터를 v1에 합치지 않으며 전환 후 새 대화/사용자는 v2 경로에만 보존된다. 현재 old project 컨테이너와 DB가 그대로 존재하는 경우에만 아래를 사용한다. 먼저 현재 v2 활성 작업과 복구 시점의 사용자 영향을 확인한다.

```bash
# 서버에서 현재 v2 앱을 중지해 32432를 비운다. 새 데이터는 삭제하지 않는다.
cd /home/totquf4171/modelnaru-v2-20261002
docker compose --env-file .runtime.env stop gateway api web postgres
# 기존 DB/Valkey를 먼저 시작한다.
docker start modelnaru-postgres-1 modelnaru-valkey-1
# 아래 조회가 healthy인지 확인한 뒤 앱을 시작한다.
docker inspect --format '{{.State.Health.Status}}' modelnaru-postgres-1 modelnaru-valkey-1
docker start modelnaru-api-1 modelnaru-web-1 modelnaru-gateway-1
curl --fail https://chat.mihoservice.xyz/api/health/ready
```

자동 전환 첫 시도에서 서버의 공인 IP 자체 재접속 timeout으로 이 복구 원칙을 실제 수행해 기존5개 healthy를 확인했다. 원인을 확인한 후 두 번째 전환은 정상 완료했다. 기존 API/Web image는 modelnaru-rollback-20261002-api/-web 태그로도 보존했다. old config checksum 불변 확인. 기존 DB에 v2 migration을 적용하거나 old 디렉터리를 삭제하지 않는다.

scripts/deploy-n14.py는 이번 단일 경로의 일회성 prepare/verify/cutover 기록이며 이미 cutover=true이므로 재실행하지 않는다. 통상 운영은 bin/modelnaru를 사용한다. 이 서버는 자신의 WAN IP로 접근할 때 timeout이 발생하므로 자체 HTTPS 진단은 curl --resolve chat.mihoservice.xyz:443:127.0.0.1 https://chat.mihoservice.xyz/api/health/ready처럼 SNI/CA 검증을 유지한 경로를 사용한다. 외부 접근은 별도 PC의 실제 DNS/공인 HTTPS로 확인한다.


## N13 전용 서버 시험 환경 (2026-10-02, 운영 전환 아님)

현재 시험 URL은 https://test-chat.mihoservice.xyz 이며 PC·휴대폰의 같은 반응형 Web이다. 모델 주소 https://api.llmgateway.io/v1과 구분한다. 실제 실행 결과·남은 이미지/실기기 인수는 TEST_PLAN.md 최상단, 상태는 IMPLEMENTATION_STATUS.md가 기준이다.

- 준비 스크립트 scripts/prepare-n13-server.py는 mihoservice_server에서 code-only 소스를 이미 풀어둔 새로운 /tmp/modelnaru-n13-server-* 디렉터리에서만 실행한다. 기존 state/private/data가 있으면 거부한다. 기존 Linux API dependency 이미지와 현재 pnpm-lock.yaml 해시가 일치해야 하며 Docker·Node24 runtime·Poppler/Tesseract kor+eng·기존 Web base image가 필요하다. 일반 신규 서버 설치를 대신하는 명령이 아니다. 소스 준비에 .env/키/사용자 파일/.git/node_modules를 포함하지 않는다.
- 실제 실행 위치 /tmp/modelnaru-n13-server-naRXQ0에서 python3 scripts/prepare-n13-server.py를 사용했다. 현재 환경에 재실행하지 않는다. 전용 state.json에는 컨테이너/network/image·loopbackPort·시험 root가 있고 private는0700/파일0600이다.
- HTTPS는 같은 root의 enable-https.sh 복사본을 검토 후 사용자가 서버 터미널에서 sudo bash /tmp/modelnaru-n13-server-naRXQ0/enable-https.sh /tmp/modelnaru-n13-server-naRXQ0로 실행했다. DNS가 이 서버를 가리키고 host Nginx·Certbot·기존 ACME 계정/80·443 접근이 필요하다. 새 site/cert가 이미 있으면 거부한다. 기존 운영 site를 덮어쓰지 않는다. 인증서 만료2026-12-30, 단기 인수 환경이며 지속 운영 전환/갱신 후 reload 운영 구성 인수가 아니다.
- 상태: 서버 docker ps 및 해당 API/Web/PostgreSQL의 health 상태, 브라우저 URL 로그인, 시험 state.json을 확인한다. 로그는 docker logs modelnaru-n13-server-narxq0-api 등 정확한 시험 컨테이너만 읽고 원문/비밀값을 공유하지 않는다.
- 휴대폰 시험 계정 n13acceptance의 비밀번호는 서버에서 cat /tmp/modelnaru-n13-server-naRXQ0/private/mobile-credentials.json으로 본인만 확인한다. 무료 n13-mobile-fixture를 선택한다. 실제 Gemini 모델 disabled·전역 제목 null을 유지한다. 유료2회 승인은 소진됐으므로 기본 server-acceptance/title-only 모드를 새 승인 없이 반복하지 않는다.
- 실기기 결과 수집을 위해 현재 전용 환경을 유지한다. 시험 종료 후 아래 정리 절차를 따른다. 운영 컨테이너/site/volume 삭제 금지.

### N13 종료 후 정리 (아직 미실행)

선행: 실기기 결과 확보 또는 사용자의 시험 종료 지시. 서버 state.json의 root/소유 자원을 대조한다. 다음은 현재 자원의 정확한 이름이며 별도 환경에 복사해 실행하지 않는다.

1. 사용자 서버 터미널에서 sudo unlink /etc/nginx/sites-enabled/modelnaru-n13-test, sudo rm /etc/nginx/sites-available/modelnaru-n13-test 후 sudo nginx -t가 통과할 때만 sudo systemctl reload nginx를 실행한다. 이 계정은 sudo 비밀번호가 필요해 에이전트가 대신 실행할 수 없다.
2. 사용자 sudo certbot delete --cert-name test-chat.mihoservice.xyz로 시험 인증서/renewal만 제거한다. /var/www/modelnaru-n13-acme가 이 시험 전용임을 다시 확인한 뒤 제거한다.
3. 시험 Docker gateway/web/api/mobile/postgres 순으로 docker rm -f modelnaru-n13-server-narxq0-gateway modelnaru-n13-server-narxq0-web modelnaru-n13-server-narxq0-api modelnaru-n13-server-narxq0-mobile modelnaru-n13-server-narxq0-postgres를 실행한다. frontend/backend network 2개와 api/web image 2개도 같은 정확한 접두사 이름으로 docker network rm 및 docker image rm을 실행한다. 공유 base/운영 image는 제거하지 않는다.
4. /tmp/modelnaru-n13-server-naRXQ0의 realpath가 정확한 단일 시험 root임을 확인하고 필요한 안전 결과만 보존한 뒤 root의 생성 계정/private·DB·파일을 제거한다. 다른 /tmp 경로나 /srv/modelnaru를 대상으로 삼지 않는다. postgres 소유 파일 제거에 sudo가 필요할 수 있다. PC 시험 계정 복사본은 자동 harness finally에서 이미 삭제됐다.
5. 시험 자원0·운영 healthy·Web test route 종료를 확인하고 TEST_PLAN/HANDOFF/STATUS에 실제 정리 결과를 기록한다. 정리 전 완료했다고 주장하지 않는다.


## N02 새 버전 release·전환·복구 계약 (2026-09-30 확정, N12 구현)

새 버전은 `config.yaml version: 2`, migration `0001~0020`, job SSE proxy, 단일 API 프로세스를 요구한다. 아래 설치·운영 명령은 N12 작업 트리 기준이다. 격리 Docker 인수를 완료했으며 증거와 제한은 TEST_PLAN.md N12를 따른다. N13/N14 이전에는 운영 전환 완료로 해석하지 않는다.

1. 전환 직전 실행 중 image digest/commit, config version과 민감값을 제외한 checksum, 적용 migration checksum, Compose 서비스/volume 경로, host Nginx upstream, ModelNaru 데이터와 인접 서비스 경계를 기록한다. 기존 ModelNaru 디렉터리·config·DB/업로드 volume은 rollback을 위해 그대로 보존한다. 실제 비밀값은 문서/로그에 기록하지 않는다.
2. v2는 별도 release 디렉터리와 새 ModelNaru 전용 데이터 경로에서 `init`으로 v2 config를 생성한다. migration은 기존 `0001`~`0019`와 새 번호를 새 빈 DB에 순서대로 적용하며, 적용된 SQL은 수정하지 않는다. 기존 v1 DB를 v2에 직접 붙이는 in-place upgrade와 기존 데이터 이전은 이번 전환의 지원 경로가 아니다. 이는 사용자 승인을 받은 이번 ModelNaru 전환에만 적용하며 다른 서비스·추후 업데이트의 삭제 허용으로 해석하지 않는다.
3. 전환 전 `validate`, Compose config/build, 빈 DB migration과 재실행 checksum, API live/ready, Web/Gateway health, 새 job 구독 경로의 buffering off/15초 heartbeat, 실제 로그인·생성·재접속·중지·Provider/로컬 진단을 격리 환경에서 검증한다. 실제 외부 HTTPS는 이전 서비스를 중지한 짧은 전환 창에 확인한다. 새 release가 실패하면 새 디렉터리/volume만 중지하고, 보존한 이전 image+config+이전 volume으로 돌아간다. v2에서 새로 생성한 데이터는 이 rollback으로 이전 설치에 합쳐지지 않는다.
4. v2 이후 업데이트는 release 식별·config v2와 migration 호환성 검사를 선행한다. schema가 이전 image와 호환된다는 시험 증거 없이는 이전 image에 현재 DB를 붙이지 않는다. 파괴적 migration은 별도 복구 계획과 명시적 대상 확인을 요구한다. 외부 backup은 현재 범위가 아니며 같은 disk의 local dump는 host/SSD 손상 복구를 보장하지 않는다.
5. 종료는 새 job 접수를 멈추고 최대 `shutdownGraceSeconds=30` 동안 활성 upstream을 중단·최종 checkpoint/`CHAT_SERVER_SHUTDOWN` 실패 상태를 commit한다. 강제 종료로 남은 job은 다음 시작에서 `CHAT_SERVER_RESTARTED` 실패로 정리하고 자동 유료 재호출하지 않는다. proxy는 15초 heartbeat가 지나도록 SSE를 buffering하지 않는다. API/Web/Gateway/PostgreSQL에는 Docker JSON log 10 MiB×3개 rotation을 적용하며 DB 운영 로그 보존은 ADMIN_LOGGING_SPEC.md를 따른다.
6. 현행 Compose의 Valkey는 `compose.yaml` 의존성과 CLI 디렉터리 생성 외에 앱 사용처가 없다. 새 버전 단일 프로세스에는 필요하지 않으므로 N12에서 서비스·depends_on·신규 Valkey 폴더 생성을 제거했다. 기존 Valkey 데이터 경로는 v1 보존본과 함께 유지하며 이 문서 결정만으로 삭제하지 않는다. 다중 API worker/broker는 후속 범위다.

관리자 MFA 복구는 기존 대화형 `./bin/apichat-admin reset-totp`와 `validate`·restart·새 code 로그인으로 수행한다. Web 일회용 복구 코드는 제공하지 않는다(SECURITY_SPEC.md N02). 정확한 실행 위치와 사전 조건은 N12에서 README와 동시에 검증한다. 로컬 모델은 API container가 직접 닿는 사설 IP·port만 연결하고, Docker localhost를 호스트/다른 PC로 해석하지 않는다. 호스트 접근 mapping과 방화벽은 실제 시험한 배포 형태만 N12에서 명령으로 안내한다.

## 새 버전 로컬 Provider 연결 안내 (N12 Docker mock 검증, 실제 모델 N13)

- 관리자 API는 `POST /api/admin/provider-connections/custom`에 이름, `baseUrl`(예: `http://<API 서버에서 도달 가능한 사설 IP>:<port>/v1`), `authMode: none|bearer`, `destinationKind: local`, URL과 정확히 일치하는 `approvedLocalIp`·`approvedLocalPort`를 받는다. Bearer일 때만 `apiKey`를 입력하며 서버가 암호화한다. 등록은 생성 요청을 실행하지 않는다. 저장 후 관리자 세션·CSRF로 `POST /api/admin/provider-connections/:id/models/sync`를 실행하거나 `POST .../:id/models/manual`에 `modelId`를 등록하고, `POST .../:id/test`의 `network`, `models`, `chat`을 각각 명시적으로 실행한다. `chat`은 실제 요청이므로 비용이 발생할 수 있다. 공개 연결은 `destinationKind: public`과 공인 HTTPS 기본 URL을 사용하며 로컬 승인 IP/port를 넣지 않는다. 필드와 오류는 API_SPEC.md N02를 따른다.
- Docker의 localhost는 해당 컨테이너 자신이다. 모델 서버가 호스트·다른 컨테이너·LAN PC 중 어디에 있는지에 따라 접근 주소와 필요한 호스트 매핑·네트워크 설정을 구분한다.
- Linux에서 특정 호스트 별칭이 자동 제공된다고 가정하지 않고 실제 Compose 구성을 검증한 명령만 안내한다. 로컬 서버 HTTP 연결의 목적지 승인 정책도 함께 설명한다.
- N12는 별도 Compose 네트워크에서 API가 명시 승인된 사설 IP/port의 무인증 mock Provider로 실제 스트리밍 요청을 보내는 경로를 검증했다. 실제 LAN 모델 서버·호스트 별칭 mapping·방화벽 변경과 실모델 호환성은 N13이며 운영 연결 성공으로 간주하지 않는다.

## 1. 목적

Ubuntu 24.04.4 LTS 서버에서 ModelNaru 기반 서비스를 설치·실행·점검하는 표준 절차를 제공한다.

## 2. 전제 조건

- Docker Engine과 Docker Compose plugin
- Git
- 기존 v1 배포 root는 보존하며 새 설치·시험은 별도 폴더와 Compose project 사용
- 기존 host Nginx와 HTTPS 인증서
- 외부에서는 80·443만 접근 가능하고 `32432`는 loopback에만 bind

## 3. 최초 설치

Docker Engine·up --wait를 지원하는 Compose, Git, Docker 실행 권한과 대화형 SSH 터미널이 필요하다. 작업 위치는 기존 설치와 다른 빈 새 배포 폴더다. 호스트 Node/pnpm은 필요 없다. 이미지 빌드는 Node 24.14 계열·pnpm 11.9.0이며 API·Web·CLI가 같은 기본 이미지를 사용한다. 저장소 URL과 검토한 release commit을 실제 값으로 지정한다.

```bash
git clone <repository-url> modelnaru-v2
cd modelnaru-v2
git checkout --detach <reviewed-release-commit>
chmod +x bin/apichat-admin bin/modelnaru
docker compose build admin-tool
./bin/apichat-admin init
./bin/apichat-admin validate
./bin/modelnaru start
./bin/modelnaru status
./bin/modelnaru health
```

`init`은 ID·공개 HTTPS 주소·숨김 비밀번호를 받고 `config.yaml`, `secrets/`, `data/`를 만든다. 생성된 TOTP는 인증 앱과 안전한 offline 보관소에 등록하고 터미널 녹화·로그·문서에 남기지 않는다. config와 secret은 0600이며 기존 config가 있으면 init을 거부한다. 기본 bind는 127.0.0.1:32432다. 같은 서버의 별도 설치는 폴더·config port·COMPOSE_PROJECT_NAME을 모두 분리한다. 새 설정은 미사용 Valkey 디렉터리를 만들지 않는다. 기존 v1 data/valkey는 보존한다.

start/restart/update는 build와 validate 성공 후 앱을 중지하고 migration·컨테이너를 재생성해 health를 기다린다. migrate exit 0, gateway/web/api/postgres healthy가 정상이다. .runtime.env는 render-env가 생성하며 직접 편집하지 않는다. 기본 API stop timeout은 40초로 앱 종료 대기 30초보다 길다. 설정 관계는 SERVER_CONFIG_SPEC.md N12를 따른다.

## 4. 설정 변경

상세 사용자 절차는 [README 관리자 계정 관리](./README.md#관리자-계정-관리)를 따른다. 아래는 같은 명령의 운영 적용 기준이다. 현재 실행 위치는 `/home/totquf4171/modelnaru-git`, 실행 계정은 Docker 권한이 있는 서버 SSH 사용자이며 대화형 터미널이 필요하다. 일반 사용자 계정 변경은 관리자 Web 화면에서 수행한다.

```bash
cd /home/totquf4171/modelnaru-git
# 아래 세 변경 명령 중 필요한 것만 실행
./bin/apichat-admin set-username
./bin/apichat-admin set-password
./bin/apichat-admin reset-totp
# 선택한 변경을 모두 마친 뒤 한 번 검증·적용
./bin/apichat-admin validate
./bin/modelnaru restart
./bin/modelnaru status
./bin/modelnaru health
```

- set-username: 영문/숫자/점/밑줄/하이픈3~64자. 비밀번호와 TOTP secret은 보존한다. 인증 앱 표시 이름 변경은 별도이며 재등록은 불필요하다.
- set-password: 새 비밀번호10자 이상을 두 번 입력하며 기존 비밀번호는 요구하지 않는다. hash만 저장하고 ID/TOTP는 보존한다.
- reset-totp: 새로운 secret을 저장하고 QR/Secret을 출력한다. 기존 secret 표시 명령이 아니다. 인증 앱에서 QR 스캔 또는 키 수동 입력(시간 기반/SHA-1/6자리/30초)으로 등록한다. init 직후 표시된 secret 또는 변경하지 않은 자동 설치 초기 secret으로 정상 등록할 수 있다면 reset은 필요하지 않다.
- 시작 설정은 hot reload하지 않으며 atomic rename된 config도 컨테이너 재생성 후 반영된다. validate 실패 시 재시작 전에 해결한다. restart는 build/검증/migration/컨테이너 재생성/health를 포함하므로 활성 생성에 미치는 영향을 확인한다. 변경 후 기존 관리자 session은 거부될 수 있으며 TOTP 교체 후 이전 코드는 거부된다.
- 적용 후 공인 Web 관리자 탭에서 현재 ID/비밀번호/현재6자리 코드로 로그인한다. 문제가 있으면 휴대폰 자동 시간·서버 timedatectl status·이전 인증 앱 항목 사용 여부를 확인한다. 비밀번호/TOTP 원문을 공유하지 않는다. shell과 secret을 모두 잃으면 Web 복구 코드로 우회할 수 없다.

이번 Git 자동 설치의 `secrets/bootstrap-admin.json`은 생성 당시의 ID/password/totpSecret/등록 URI 사본이며 설정 변경에 맞춰 갱신되지 않는다. 사용자만 서버에서 확인하고, 새 로그인·인증 앱 등록·복구용 secret 보관을 확인한 뒤 아래 파일만 삭제한다. 일반 init은 이 JSON 파일을 만들지 않으므로 없다는 이유로 다시 init하지 않는다.

```bash
rm -- /home/totquf4171/modelnaru-git/secrets/bootstrap-admin.json
```

위 사본 삭제는 config.yaml의 관리자 설정을 변경하지 않는다. config.yaml0600/secrets 디렉터리0700·secret 파일0600을 유지하고 전체 secrets/data 삭제나 권한 완화로 복구하지 않는다.

## 5. Nginx 연결

공개 DNS·인증서를 준비한 host Nginx에서 upstream을 config의 loopback 주소·port로 지정한다(기본 127.0.0.1:32432). `/api/conversations/:id/jobs/:jobId/events`를 포함한 대화 경로는 buffering/cache를 끄고 read/send timeout을 600초로 둔다. 15초 heartbeat가 즉시 전달되어야 한다. 파일 body 상한은 protocol overhead를 포함해 12m 이상이다. 내부 gateway와 외부 proxy 예시는 SERVER_CONFIG_SPEC.md 6절을 따른다. 외부 HTTPS·인증서·방화벽 변경은 N13/N14에서 별도 검증한다.

## 6. 점검

```bash
curl --fail http://127.0.0.1:32432/api/health/live
curl --fail http://127.0.0.1:32432/api/health/ready
./bin/modelnaru status
./bin/modelnaru health
./bin/modelnaru logs
```

정상 상태에서는 live가 `status: ok`, ready가 `status: ready`와 `database: ok`를 반환한다. `migrate` service는 migration 적용 후 exit code 0으로 종료되는 것이 정상이다.

Migration을 별도로 재검증할 때는 다음 명령을 사용한다. 이미 적용된 migration은 checksum만 확인하고 다시 실행하지 않는다.

```bash
docker compose run --rm migrate
```

Production container는 build 결과물을 `node`로 직접 실행하며 시작 시 `pnpm`, Corepack 또는 외부 package registry에 접근하지 않는다. 따라서 backend internal network에서도 migration과 API가 시작되어야 한다.

PDF OCR 도구는 API image에 포함된다. 재빌드 후 다음 명령에서 Poppler와 한국어·영어 Tesseract 데이터가 확인돼야 한다.

```bash
docker compose exec api pdftoppm -v
docker compose exec api tesseract --list-langs
```

언어 목록에는 `eng`, `kor`가 모두 있어야 한다. OCR은 host package를 사용하지 않으므로 Ubuntu host에 Tesseract를 별도로 설치하지 않는다.

### 6.1 관리자 로그인 점검

배포 후 `https://chat.mihoservice.xyz`에서 서버 설정의 관리자 ID·비밀번호와 인증 앱의 현재 6자리 TOTP code로 로그인한다. 새로고침 후 session 유지와 로그아웃을 확인한다. 브라우저 개발자 도구에서는 `modelnaru_session` cookie가 Secure·HttpOnly·SameSite이고 `modelnaru_csrf`가 Secure·SameSite인지 확인한다. 실제 cookie 원문은 log나 지원 요청에 첨부하지 않는다.

Session row는 다음과 같이 원문 token 없이 확인한다.

```bash
docker compose exec postgres \
  psql -U modelnaru -d modelnaru \
  -c "SELECT principal_type, account_key, created_at, last_seen_at, revoked_at, revoked_reason FROM sessions ORDER BY created_at DESC LIMIT 5;"
```

### 6.2 사용자 관리 점검

관리자 로그인 후 사용자 관리 화면에서 시험 계정을 생성하고 표시 이름 편집, 비활성화·활성화와 비밀번호 변경을 확인한다. 삭제는 해당 사용자의 session과 향후 연결 데이터까지 제거하는 작업이므로 시험 계정에만 수행한다.

두 번째 migration과 감사 기록은 다음처럼 확인한다.

```bash
docker compose exec postgres \
  psql -U modelnaru -d modelnaru \
  -c "SELECT version, applied_at FROM schema_migrations ORDER BY version;"

docker compose exec postgres \
  psql -U modelnaru -d modelnaru \
  -c "SELECT action, target_type, target_id, occurred_at FROM audit_logs ORDER BY occurred_at DESC LIMIT 10;"
```

`0002_user_management_audit.sql`이 기록되고 사용자 작업별 `user.created`, `user.updated`·`user.enabled`·`user.disabled`, `user.password_changed`, `user.deleted` 이벤트가 나타나야 한다. 감사 JSON이나 지원 자료에 실제 password·cookie를 포함하지 않는다.

### 6.3 일반 사용자 로그인 점검

관리자 화면에서 활성 시험 계정을 만든 뒤 로그아웃하고 기본 사용자 탭에서 해당 ID·비밀번호로 로그인한다. TOTP 입력은 사용자 탭에 표시되지 않아야 한다. 로그인 후 개인 작업공간이 보이고 새로고침해도 session이 유지되며 관리자 사용자 관리 화면은 노출되지 않아야 한다.

서로 다른 browser profile 또는 시크릿 창을 이용해 같은 계정으로 네 번 로그인하면 가장 오래 사용하지 않은 session이 폐기돼야 한다. 비밀번호 변경과 계정 비활성화 뒤에는 기존 사용자 session이 다음 요청에서 거부돼 로그인 화면으로 돌아가야 한다. 시험이 끝나면 로그아웃하고 시험 계정을 삭제한다.

```bash
docker compose exec postgres \
  psql -U modelnaru -d modelnaru \
  -c "SELECT principal_type, user_id, account_key, created_at, last_seen_at, revoked_at, revoked_reason FROM sessions WHERE principal_type = 'user' ORDER BY created_at DESC LIMIT 10;"
```

일반 사용자 row는 `principal_type = 'user'`, `user_id`가 설정돼야 한다. 지원 자료에는 cookie나 token 원문을 포함하지 않는다.

### 6.4 Provider 등록 점검

관리자 화면에서 LLM Gateway를 선택하고 연결 이름과 실제 API 키를 입력한다. 등록 성공 시 모델 목록이 나타나고 API 키는 다시 표시되지 않아야 한다. 시험 모델 하나를 활성화하고 모델 동기화, 연결 비활성화·활성화를 확인한다.

```bash
docker compose exec postgres \
  psql -U modelnaru -d modelnaru \
  -c "SELECT template_id, name, credential_hint, is_enabled, status, last_model_sync_at FROM provider_connections ORDER BY created_at DESC;"

docker compose exec postgres \
  psql -U modelnaru -d modelnaru \
  -c "SELECT model_id, is_enabled, is_available FROM provider_models ORDER BY model_id LIMIT 30;"

docker compose exec postgres \
  psql -U modelnaru -d modelnaru \
  -c "SELECT action, target_type, occurred_at FROM audit_logs WHERE action LIKE 'provider.%' ORDER BY occurred_at DESC LIMIT 20;"
```

DB와 API log 출력에 API 키 원문이 없어야 한다. 지원 요청에는 `credential_ciphertext`, nonce, tag와 master key도 첨부하지 않는다. 실제 LLM Gateway 결과는 `PROVIDER_CONTRACT_TESTS.md`에 성공 여부만 기록한다.

### 6.5 첨부파일 보관·정리 점검

관리자 `서버` 메뉴에서 보관 일수를 확인하고 `지금 정리`를 실행한다. 보관 기간을 바꾸면 기존 attachment의 `expires_at`도 생성 시각 기준으로 갱신되며 `file.retention_updated`, 수동 실행 시 `file.cleanup_requested` 감사 이벤트가 남아야 한다.

```bash
docker compose exec postgres \
  psql -U modelnaru -d modelnaru \
  -c "SELECT retention_days, last_cleanup_at, last_cleanup_expired_count, last_cleanup_deleted_count, last_cleanup_failed_count, last_cleanup_guest_count FROM attachment_settings;"

docker compose exec postgres \
  psql -U modelnaru -d modelnaru \
  -c "SELECT status, count(*) FROM attachments GROUP BY status ORDER BY status;"

docker compose exec postgres \
  psql -U modelnaru -d modelnaru \
  -c "SELECT reason, attempt_count, last_attempt_at, last_error FROM attachment_cleanup_queue ORDER BY queued_at LIMIT 20;"
```

대화·사용자 또는 게스트 session을 삭제한 뒤 cleanup queue가 비워지고 해당 UUID 원본이 `data/uploads`에서 제거되는지 확인한다. 만료 시험은 시험 attachment의 `expires_at`만 과거로 변경한 뒤 관리자 `지금 정리`를 실행하고, attachment 행은 `expired`로 남되 `extracted_text`가 `NULL`이며 Web에 `원본 만료`가 표시되는지 확인한다.

## 7. Update와 rollback

v2 업데이트 전 검토한 release의 config v2·기존 schema 호환성을 확인하고 현재 commit/이미지 ID·적용 migration checksum을 기록한다. config·DB·업로드 복구 사본은 비밀 파일과 함께 접근 제한된 위치에 보존한다. 같은 디스크 사본은 디스크 고장 복구를 보장하지 않는다. dirty checkout은 변경을 먼저 보존한다. v1→v2의 in-place upgrade는 지원하지 않는다.

파일 처리 동시성 설정에는 `maximumPdfQueueSize`와
`maximumOcrQueueSize`가 포함된다. 기존 `config.yaml`에 두 항목이 없으면 각각
기본값 `4`가 적용되므로 기존 설치는 그대로 업데이트할 수 있다. 값을 명시적으로
조정한 경우에는 애플리케이션을 다시 시작해야 반영된다.

이미지 요청 합계 설정 `maximumImageBytesPerRequest`가 없는 기존 설정에는
기본값 `20971520`(20MiB)이 적용된다. 이 값은 파일 하나의 업로드 상한과 별개이며
후속 포함 이미지를 합친 Provider 요청 전체에 적용된다.

```bash
# 설치한 v2 배포 폴더에서
git status --short
git rev-parse HEAD
git fetch origin
git checkout --detach <reviewed-compatible-release-commit>
./bin/modelnaru update
./bin/modelnaru health
./bin/modelnaru status
```

update는 빌드·설정 검증 뒤 앱을 중지한다. migration checksum 불일치·누락·SQL 실패면 새 API 시작을 차단하며 자동 rollback하지 않는다. checksum 검사는 적용 SQL 무결성을 확인하며 모든 schema의 하위 호환을 보증하지 않는다. 이전 image에 현재 DB를 붙이는 rollback은 호환 시험 증거가 있을 때만 허용한다. 그 외에는 보존한 이전 설치의 image+config+DB+업로드 전체로 복구한다. 새 데이터는 이전 DB에 자동 병합되지 않는다. N12의 같은 release 업데이트 시험을 임의의 미래 migration 호환 증거로 사용하지 않는다.

stop은 해당 Compose project의 컨테이너/네트워크만 제거하며 bind mount data/와 secrets를 보존한다. 배포 폴더에서 `./bin/modelnaru stop` 후 `./bin/modelnaru start`로 다시 시작한다. 서비스별 JSON 로그는 10 MiB×3 순환이다. 정상 API 종료는 upstream 중단과 최종 DB commit을 기다리고, 강제 종료는 다음 부팅에서 실패로 정리하며 Provider를 자동 재호출하지 않는다.

## 8. 장애 대응

- gateway `502`: `web`과 `api` health 및 log 확인
- API 시작 반복: `admin-tool validate` 실행 후 config와 secret 파일 권한 확인
- migrate 실패: `docker compose logs migrate postgres`에서 checksum·SQL·연결 오류 확인. 적용된 migration 파일은 수정하지 않음
- API log에 `Database client is not initialized`가 나타남: lifecycle을 포함한 startup hook이 `DatabaseService.ready()`를 기다리는 현재 image인지 확인하고 rebuild
- migrate log에 Corepack 또는 registry download가 나타남: runtime command가 build 결과물을 `node`로 직접 실행하는 현재 image인지 확인하고 `./bin/modelnaru start`로 rebuild
- host에서 접속 불가: `.runtime.env`, gateway port binding과 host Nginx upstream 확인
- TOTP login 실패: server 시간 동기화 상태와 인증 앱의 현재 code 확인. ID·비밀번호·TOTP 원문은 log에 남기지 않음
- disk 부족: 신규 upload를 중지하고 `data/uploads`, log, Docker image 사용량 확인
- `FILE_PROCESSING_BUSY` 반복: PDF·OCR worker와 queue 설정, CPU 및 메모리 사용량을 함께 확인. 기본값은 처리 worker 각각 `1`, 대기 queue 각각 `4`이며 자원 상태를 확인하지 않고 queue 크기만 늘리지 않음

## N08 자동 제목 운영 확인 (2026-10-01, 작업 트리만 검증)

사전 조건은 N08 API 실행·migration 0020 적용·관리자 session이다. `README.md`의 자동 제목 설정 절에 따라 GET/PUT `/api/admin/title-generation`을 사용한다. 모델 지정 후 새 job API의 첫 성공 대화에서 titleSource/titleStatus와 별도 `operation_type=title` 사용량을 확인한다. `providerModelId:null`은 이후 시도를 끄며 기존 pending task의 모델 snapshot을 바꾸지 않는다. 수동 제목은 자동 결과보다 우선한다. 실패 시 임시 제목을 유지하고 자동 재시도하지 않으므로 모델·연결 가용성을 먼저 확인한다.

이 절을 위해 운영 서비스나 DB를 변경하지 않았다. 격리 API·PostgreSQL·mock Provider 시험 결과는 `TEST_PLAN.md` N08이다. 실제 Provider 비용/호환성·운영 Docker 인수는 N13, 운영 반영은 N14다. 설치·시작·업데이트 명령은 이번 작업에서 변경하지 않았다.

## 9. 검증·인수 조건

- gateway 외 서비스 port가 host에 공개되지 않는다.
- restart 뒤 healthcheck가 복구된다.
- server reboot 뒤 서비스 자동 시작 여부를 production 설치에서 확인한다.

## 10. 미결정·보류 항목

- systemd wrapper와 image registry 사용 여부는 최초 실제 배포에서 결정한다.
- 외부 backup은 현재 구성하지 않는다.

### N13 완료 후 시험 환경 정리 명령 (2026-10-02, 실행 대기)

안전 결과는 PC tmp/n13/image-retest-result.json 및 image-retest-safe-audit.json에 보존했다. scripts/cleanup-n13-server.sh는 현재 단일 root/state와 정확한 시험 site/loopbackPort를 확인한 뒤 시험 site 비활성화→nginx -t/reload→시험 Certbot 인증서/ACME→자체5개 container/2개 network/2개 image→정확한 시험 root만 제거한다. 운영 project/base image/site/data는 대상이 아니다. 구문과 현재 이름/포트를 대조했으며 실제 삭제는 아직 미실행이다.

사용자 서버 터미널 실행: sudo bash /tmp/modelnaru-n13-server-naRXQ0/cleanup-n13-server.sh /tmp/modelnaru-n13-server-naRXQ0

현재 계정은 sudo 비밀번호를 요구하므로 사용자 실행 결과가 필요하다. 비밀번호는 채팅에 보내지 않는다. 성공 뒤 시험 자원0·운영 healthy를 확인하고 원장에 정리 완료를 기록한다. N14 운영 전환은 별도 작업이다.

### N13 시험 환경 종료 확인 (2026-10-02)

사용자 sudo 실행 및 SSH 재확인으로 시험 containers/networks/images0·시험 root/site/cert/renewal/ACME 제거 완료. 운영5개 healthy 유지. 위 시험 URL·계정·현재 root용 sudo 명령은 종료된 환경의 실행 이력이며 다시 실행하지 않는다. 안전 결과는 TEST_PLAN.md 최신 절 및 tmp/n13/server-cleanup-result.json 참조. N14 실제 운영 전환은 별도 작업이며 아직 실행하지 않았다.
