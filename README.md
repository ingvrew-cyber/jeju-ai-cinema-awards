# 제1회 제주AI국제시네마어워즈 2027 공식 홈페이지

The 1st Jeju AI International Cinema Awards (2027): source of the official website.
A static, single-file site (`index.html`) in 15 languages. No server and no build step are needed to host it.

생성형 AI로 만든 영화를 공모하고 시상하는 제1회 제주AI국제시네마어워즈의 공식 홈페이지 소스입니다.
완성본은 `index.html` 파일 하나이고, 밖에서 불러오는 것은 Google Fonts 글꼴이고, 트레일러는 재생 단추를 눌렀을 때만 유튜브에서 불러옵니다.

## 바로 올리기

`index.html` 하나만 웹 서버에 올리면 됩니다.

GitHub Pages로 여는 경우:

1. 이 폴더의 파일을 공개(Public) 저장소에 올립니다.
2. 저장소의 Settings → Pages에서 배포 원본을 `main` 브랜치의 `/ (root)`로 고릅니다. (메뉴 이름은 GitHub 화면에 따라 조금 다를 수 있습니다.)
3. 잠시 뒤 `https://<계정 이름>.github.io/<저장소 이름>/` 주소로 열립니다.
4. 자기 도메인을 쓰려면 저장소 맨 위의 `CNAME` 파일에 주소를 한 줄로 적고, 도메인의 DNS에서 `www`를 `<계정 이름>.github.io`로 연결합니다. 이 저장소의 공식 주소는 `https://www.jejuaicinemaawards.kr/` 입니다.

## 들어 있는 것

| 경로 | 내용 |
| --- | --- |
| `index.html` | 완성본. 이 파일만 있으면 홈페이지가 열립니다 |
| `og.png` | 링크를 공유할 때 미리보기에 나오는 그림 (1200×630). `index.html`과 같은 자리에 둡니다 |
| `trailer.jpg` | 트레일러 자리에 먼저 보이는 정지 화면. `index.html`과 같은 자리에 둡니다 |
| `404.html` | 없는 주소로 들어온 사람을 첫 화면으로 보내는 페이지 |
| `sitemap.xml` | 검색 엔진에 등록할 때 내는 주소 목록 |
| `src/` | 완성본을 이루는 조각. 번호 순서대로 이어 붙입니다 |
| `gen/` | 시상·일정 구역과 번역 묶음을 만드는 스크립트, 트로피와 해 그림(SVG) |
| `i18n/` | 번역. 언어마다 "번호, 세로줄, 문장"을 한 줄씩 적고, 번호는 `keys.txt`의 영어 문장을 가리킵니다 |
| `tools/` | 영어 문장이 바뀌었을 때 번역 번호표를 다시 뽑는 도구 |
| `apps-script/` | 홈페이지에서 제출한 출품을 Google 스프레드시트에 받아 적는 프로그램 (Google Apps Script) |
| `build.sh` | `src/`의 조각을 이어 `index.html`을 만듭니다 |

## 고치는 방법

Python 3만 있으면 됩니다. 추가로 설치할 것은 없습니다.

| 고칠 것 | 고칠 파일 | 실행 |
| --- | --- | --- |
| 문구, 디자인 | `src/`의 해당 조각 | `./build.sh` |
| 시상 목록, 일정표 | `gen/build20.py`, `gen/tpl20.html` | `python3 gen/build20.py && ./build.sh` |
| 번역 | `i18n/<언어>.txt` | `python3 gen/build_i18n.py && ./build.sh` |
| 접수 기간, 접수처 | `src/90_script.html`의 `CONFIG` | `./build.sh` |
| 트레일러 주소 | `src/05_trailer.html`과 `src/00_head.html`의 유튜브 주소 | `./build.sh` |
| 위원장 명단 | `src/12_committee.html` | `./build.sh` |
| 문의 이메일, 전화 | `src/40_submit_faq_footer.html`의 문의 칸 | `./build.sh` |

`src/20_awards_call.html`과 `src/85_i18n.html`은 스크립트가 만드는 파일이니 직접 고치지 않습니다.

영어 문장(`<span class="en">…</span>`)을 바꾸거나 더하면 번역 번호표가 달라집니다.
그때는 `python3 tools/extract_keys.py`로 `i18n/keys.json`과 `keys.txt`를 다시 뽑고, 바뀐 번호에 맞춰 번역을 고칩니다.
이 도구에는 Playwright와 Chromium이 필요합니다. 번호표와 맞지 않는 문장은 영어로 보입니다.

## 접수처 설정

`src/90_script.html`의 `CONFIG`에 넣습니다. 네 칸이 모두 비어 있으면 홈페이지에 "접수처 준비 중" 안내가 나옵니다.

```js
var CONFIG = {
  opensAt: '2026-12-10T00:00:00+09:00',   // 접수 시작
  deadline: '2027-01-15T23:59:00+09:00',  // 접수 마감
  submitUrl: '',        // 홈페이지에서 바로 접수받는 주소 (아래 "홈페이지에서 바로 접수받기")
  email: 'jejuaicinemaawards@gmail.com',   // 신청서를 받을 이메일
  formUrl: '',          // 온라인 접수 양식 주소
  filmfreewayUrl: ''    // FilmFreeway 페이지 주소
};
```

- `submitUrl`이 비어 있으면 이메일 접수입니다. 출품자가 신청서를 만들어 복사한 뒤 `email` 주소로 보냅니다.
- `submitUrl`이 있으면 홈페이지 접수입니다. 신청서 화면에 **제출하기** 단추가 생기고, 누르면 그 주소로 바로 접수됩니다. 전송이 안 될 때만 이메일로 보내는 방법을 안내합니다.

## 홈페이지에서 바로 접수받기

접수 내용은 Google 스프레드시트에 한 줄씩 쌓이고, 접수될 때마다 알림 메일이 갑니다. 받는 프로그램은 `apps-script/Code.gs`입니다.

1. 접수 목록으로 쓸 Google 스프레드시트를 새로 만듭니다.
2. 스프레드시트의 **확장 프로그램 → Apps Script**를 열고, 들어 있는 내용을 지운 뒤 `apps-script/Code.gs`를 붙여 넣고 저장합니다.
3. 위쪽의 함수 고르는 칸에서 `setup`을 고르고 **실행**을 누릅니다. 권한을 묻는 창이 뜨면 승인합니다. 스프레드시트에 `접수` 시트와 머리글이 생깁니다.
4. **배포 → 새 배포**에서 유형을 **웹 앱**, 액세스 권한이 있는 사용자를 **모든 사용자**로 고르고 배포합니다.
5. 나온 웹 앱 URL(`https://script.google.com/macros/s/…/exec`)을 `CONFIG.submitUrl`에 넣고 `./build.sh`를 실행합니다.

스프레드시트에서 Apps Script 화면이 열리지 않으면(브라우저에 Google 계정이 여러 개 로그인되어 있을 때 그럴 수 있습니다), [script.google.com](https://script.google.com)에서 새 프로젝트를 만들어 `Code.gs`를 붙여 넣고, 맨 위 `SETTINGS`의 `sheetId`에 스프레드시트 주소의 `/d/`와 `/edit` 사이에 있는 ID를 넣은 다음 3번부터 그대로 합니다.

알림을 받을 주소, 접수 마감 시각은 `Code.gs` 맨 위의 `SETTINGS`에서 바꿉니다. `Code.gs`를 고친 뒤에는 **배포 → 배포 관리**에서 새 버전으로 다시 배포해야 반영됩니다.
접수 한 건은 한 줄 높이로 적힙니다. 시놉시스나 신청서 원문처럼 긴 글은 칸을 누르면 전부 보입니다. 줄이 길게 늘어났으면 함수 `tidy`를 실행해 되돌립니다.
Apps Script 화면에서 함수 `testEntry`를 실행하면(스프레드시트에 붙인 경우에는 메뉴의 **접수 도구 → 시험 접수 한 건 넣기**) 시트와 알림 메일이 제대로 되는지 볼 수 있습니다.

## 묶음으로 반영하기

저장소의 Actions에서 `Update website` 워크플로를 고르고 **Run workflow**를 눌러 묶음 주소를 넣으면, `.github/workflows/update-site.yml`이 그 묶음을 내려받아 풀고 저장소에 커밋합니다.
파일을 직접 고쳐 올려도 됩니다.

## 언어

한국어, 영어, 중국어 간체, 중국어 번체, 일본어, 스페인어, 프랑스어, 독일어, 포르투갈어, 러시아어, 아랍어, 힌디어, 인도네시아어, 베트남어, 태국어.

- 방문자의 브라우저 언어로 열리고, 상단 메뉴에서 바꿀 수 있습니다.
- 주소 끝에 `#lang-ja`처럼 붙이면 그 언어로 열립니다. 코드는 `ko` `en` `zh-Hans` `zh-Hant` `ja` `es` `fr` `de` `pt` `ru` `ar` `hi` `id` `vi` `th`입니다.
- 출품 규정 전문은 국문과 영문만 있습니다. 다른 언어에서는 영문 규정이 보이고, 해석이 다르면 국문을 따릅니다.
- 한국어와 영어 밖의 번역은 원어민 검수를 거치지 않았습니다.

## 알아 둘 점

- 이메일 접수일 때 출품 신청서 양식은 서버로 아무것도 보내지 않습니다. 입력한 내용으로 신청서 글을 만들어 복사하게 하고, 실제 접수는 `CONFIG`의 이메일에서 받습니다.
- 홈페이지 접수일 때는 **제출하기**를 누른 순간에만 신청서 내용이 `CONFIG.submitUrl`로 전송되어 Google 스프레드시트에 저장됩니다.
- 입력 중인 내용과 고른 언어는 방문자의 브라우저에만 저장됩니다.
- 라이선스 파일은 아직 없습니다. 저장소를 공개해도 라이선스가 없으면 다른 사람이 가져다 쓸 권리는 생기지 않습니다. 재사용을 허락하려면 조직위원회가 라이선스를 정해 `LICENSE` 파일을 더해야 합니다.

## 주최

2027 제주AI국제시네마어워즈 조직위원회
Jeju AI International Cinema Awards Organizing Committee
