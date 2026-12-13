# 제1회 제주AI국제시네마어워즈 2027 공식 홈페이지

The 1st Jeju AI International Cinema Awards (2027): source of the official website.
A static, single-file site (`index.html`) in 15 languages. No server and no build step are needed to host it.

생성형 AI로 만든 영화를 공모하고 시상하는 제1회 제주AI국제시네마어워즈의 공식 홈페이지 소스입니다.
완성본은 `index.html` 파일 하나이고, 밖에서 불러오는 것은 Google Fonts 글꼴뿐입니다.

## 바로 올리기

`index.html` 하나만 웹 서버에 올리면 됩니다.

GitHub Pages로 여는 경우:

1. 이 폴더의 파일을 공개(Public) 저장소에 올립니다.
2. 저장소의 Settings → Pages에서 배포 원본을 `main` 브랜치의 `/ (root)`로 고릅니다. (메뉴 이름은 GitHub 화면에 따라 조금 다를 수 있습니다.)
3. 잠시 뒤 `https://<계정 이름>.github.io/<저장소 이름>/` 주소로 열립니다.

## 들어 있는 것

| 경로 | 내용 |
| --- | --- |
| `index.html` | 완성본. 이 파일만 있으면 홈페이지가 열립니다 |
| `src/` | 완성본을 이루는 조각. 번호 순서대로 이어 붙입니다 |
| `gen/` | 시상·일정 구역과 번역 묶음을 만드는 스크립트, 트로피와 해 그림(SVG) |
| `i18n/` | 번역. 언어마다 "번호, 세로줄, 문장"을 한 줄씩 적고, 번호는 `keys.txt`의 영어 문장을 가리킵니다 |
| `tools/` | 영어 문장이 바뀌었을 때 번역 번호표를 다시 뽑는 도구 |
| `build.sh` | `src/`의 조각을 이어 `index.html`을 만듭니다 |

## 고치는 방법

Python 3만 있으면 됩니다. 추가로 설치할 것은 없습니다.

| 고칠 것 | 고칠 파일 | 실행 |
| --- | --- | --- |
| 문구, 디자인 | `src/`의 해당 조각 | `./build.sh` |
| 시상 목록, 일정표 | `gen/build20.py`, `gen/tpl20.html` | `python3 gen/build20.py && ./build.sh` |
| 번역 | `i18n/<언어>.txt` | `python3 gen/build_i18n.py && ./build.sh` |
| 접수 기간, 접수처 | `src/90_script.html`의 `CONFIG` | `./build.sh` |
| 문의 이메일, 전화 | `src/40_submit_faq_footer.html`의 문의 칸 | `./build.sh` |

`src/20_awards_call.html`과 `src/85_i18n.html`은 스크립트가 만드는 파일이니 직접 고치지 않습니다.

영어 문장(`<span class="en">…</span>`)을 바꾸거나 더하면 번역 번호표가 달라집니다.
그때는 `python3 tools/extract_keys.py`로 `i18n/keys.json`과 `keys.txt`를 다시 뽑고, 바뀐 번호에 맞춰 번역을 고칩니다.
이 도구에는 Playwright와 Chromium이 필요합니다. 번호표와 맞지 않는 문장은 영어로 보입니다.

## 접수처 설정

`src/90_script.html`의 `CONFIG`에 넣습니다. 지금은 이메일 접수이고, 세 칸이 모두 비어 있으면 홈페이지에 "접수처 준비 중" 안내가 나옵니다.

```js
var CONFIG = {
  opensAt: '2026-12-10T00:00:00+09:00',   // 접수 시작
  deadline: '2027-01-15T23:59:00+09:00',  // 접수 마감
  email: 'jejuaicinemaawards@gmail.com',   // 신청서를 받을 이메일
  formUrl: '',          // 온라인 접수 양식 주소
  filmfreewayUrl: ''    // FilmFreeway 페이지 주소
};
```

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

- 출품 신청서 양식은 서버로 아무것도 보내지 않습니다. 입력한 내용으로 신청서 글을 만들어 복사하게 하고, 실제 접수는 `CONFIG`의 접수처에서 받습니다.
- 입력 중인 내용과 고른 언어는 방문자의 브라우저에만 저장됩니다.
- 라이선스 파일은 아직 없습니다. 저장소를 공개해도 라이선스가 없으면 다른 사람이 가져다 쓸 권리는 생기지 않습니다. 재사용을 허락하려면 조직위원회가 라이선스를 정해 `LICENSE` 파일을 더해야 합니다.

## 주최

2027 제주AI국제시네마어워즈 조직위원회
Jeju AI International Cinema Awards Organizing Committee
