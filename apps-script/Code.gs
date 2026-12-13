/**
 * 제1회 제주AI국제시네마어워즈 2027 · 홈페이지 출품 접수 받기
 *
 * 홈페이지에서 제출한 출품 신청서를 이 스프레드시트의 「접수」 시트에 한 줄씩 적고,
 * 접수 알림 메일을 보냅니다. 이 코드는 접수 목록으로 쓸 Google 스프레드시트에 붙여 씁니다.
 * (스프레드시트에 붙이지 않고 따로 만든 프로젝트라면 아래 SETTINGS.sheetId 에 스프레드시트 ID를 넣습니다.)
 *
 * 처음 한 번 할 일
 *   1. 위쪽의 함수 고르는 칸에서 setup 을 고르고 [실행]을 누릅니다. 권한을 묻는 창이 뜨면 승인합니다.
 *   2. [배포] → [새 배포] → 유형 [웹 앱] → 액세스 권한이 있는 사용자 [모든 사용자] → [배포]
 *   3. 나온 웹 앱 URL을 홈페이지 설정(src/90_script.html 의 CONFIG.submitUrl)에 넣습니다.
 *
 * 이 코드를 고친 뒤에는 [배포] → [배포 관리] → 연필 → 버전 [새 버전] → [배포]를 해야 반영됩니다.
 */

var SETTINGS = {
  notify: 'jejuaicinemaawards@gmail.com',   // 접수 알림을 받을 주소. 여러 곳이면 쉼표로 나눕니다. 비우면 보내지 않습니다.
  sheetName: '접수',                         // 접수 내용을 적는 시트 이름
  sheetId: '',                               // 스프레드시트에 붙이지 않고 따로 만든 프로젝트일 때만 씁니다: 접수 목록 스프레드시트의 ID
  closesAt: '2027-01-15T15:10:00Z',          // 이 시각 뒤에는 받지 않습니다: 2027. 1. 15. 23:59 KST에 여유 10분
  maxRows: 5000                              // 이 건수를 넘으면 받지 않습니다
};

var TYPE = { hybrid: '실사 × AI 하이브리드', generated: '전면 생성형 AI' };
var GENRE = { fiction: '극영화', documentary: '다큐멘터리', experimental: '실험영화', animation: '애니메이션', other: '기타' };
var SUBS = { yes: '영어 또는 한국어 자막 있음', native: '대사가 한국어 또는 영어', none: '대사 없음' };
var AREA = { video: '영상 생성', vfx: '시각효과·합성', animation: '애니메이션', voice: '음성·대사', music: '음악·사운드', script: '각본·프리비즈', other: '기타' };
var NO_RE = /^JEJU27-[A-Z0-9]{5}$/;
var ROW_H = 21;                                 // 접수 한 건의 줄 높이(픽셀). 긴 글이 들어 있어도 이 높이로 둡니다

/* 시트의 열: [머리글, 너비, 값을 꺼내는 방법]. 순서를 바꾸면 이미 쌓인 줄과 어긋나니, 새 열은 맨 뒤에 더합니다. */
var COLS = [
  ['순번', 56, function (x) { return x.seq; }],
  ['접수 번호', 120, function (x) { return x.no; }],
  ['접수 시각 (KST)', 140, function (x) { return x.at; }],
  ['영문 제목', 200, function (x) { return x.d.titleEn; }],
  ['원제', 180, function (x) { return x.d.title; }],
  ['감독', 150, function (x) { return x.d.director; }],
  ['출품 유형', 150, function (x) { return TYPE[x.d.type] || x.d.type; }],
  ['장르', 90, function (x) { return GENRE[x.d.genre] || x.d.genre; }],
  ['러닝타임', 90, function (x) { return x.run; }],
  ['완성', 80, function (x) { return x.done; }],
  ['제작 국가', 110, function (x) { return x.d.country; }],
  ['대사 언어', 100, function (x) { return x.d.lang; }],
  ['자막', 190, function (x) { return SUBS[x.d.subs] || x.d.subs; }],
  ['제주 관련', 70, function (x) { return x.d.jeju ? '예' : ''; }],
  ['학생 작품', 70, function (x) { return x.d.student ? '예' : ''; }],
  ['스크리너 링크', 260, function (x) { return x.d.url; }],
  ['비밀번호', 100, function (x) { return x.d.pw; }],
  ['시놉시스', 320, function (x) { return x.d.synopsis; }],
  ['AI를 쓴 영역', 200, function (x) { return x.areas; }],
  ['사용한 도구와 적용 장면', 320, function (x) { return x.d.tools; }],
  ['연락 담당자', 130, function (x) { return x.d.contact; }],
  ['이메일', 220, function (x) { return x.d.email; }],
  ['전화', 140, function (x) { return x.d.phone; }],
  ['거주 국가와 도시', 160, function (x) { return x.d.residence; }],
  ['소속', 150, function (x) { return x.d.org; }],
  ['화면 언어', 70, function (x) { return x.lang; }],
  ['비고 (자동)', 170, function (x) { return x.notes; }],
  ['신청서 원문', 200, function (x) { return x.sheet; }],
  ['메모', 240, function () { return ''; }]
];
function col_(head) { for (var i = 0; i < COLS.length; i++) if (COLS[i][0] === head) return i + 1; throw new Error('열이 없습니다: ' + head); }
var COL_NO = col_('접수 번호'), COL_EMAIL = col_('이메일');
var WIDE_TEXT = [col_('시놉시스'), col_('사용한 도구와 적용 장면'), col_('신청서 원문')];   // 글이 긴 열: 줄을 넘기지 않고 잘라 보여 줍니다

/* ───── 홈페이지가 부르는 곳 ───── */

function doPost(e) {
  var out = { ok: false, error: 'server' }, req = null;
  try {
    var body = (e && e.postData && e.postData.contents) || (e && e.parameter && e.parameter.payload) || '';
    req = JSON.parse(body);
  } catch (err) {
    return json_({ ok: false, error: 'invalid' });
  }
  for (var attempt = 0; attempt < 3; attempt++) {         // 시트가 잠깐 응답하지 않을 때를 대비해 두 번까지 다시 해 봅니다
    try {
      out = accept_(req);
      break;
    } catch (err) {
      console.error('doPost ' + attempt + ': ' + (err && err.stack || err));
      out = { ok: false, error: 'server' };
      Utilities.sleep(500 * (attempt + 1));
    }
  }
  return json_(out);
}

function doGet(e) {
  var out = { ok: true, service: 'jeju-ai-awards-entries', open: Date.now() <= Date.parse(SETTINGS.closesAt) };
  try {
    var check = e && e.parameter && e.parameter.check;
    if (check) {                                  // 홈페이지가 답을 못 받았을 때: 그 번호가 접수되었는지만 알려 줍니다
      var no = String(check).toUpperCase();
      var sh = NO_RE.test(no) ? sheet_() : null;
      out = { ok: true, found: !!(sh && findNo_(sh, no)) };
    }
  } catch (err) {
    console.error('doGet: ' + (err && err.stack || err));
    out = { ok: false, error: 'server' };
  }
  return json_(out);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/* ───── 접수 한 건을 확인하고 적는다 ───── */

function accept_(req) {
  if (!req || typeof req !== 'object' || !req.d || typeof req.d !== 'object') return { ok: false, error: 'invalid' };
  if (Date.now() > Date.parse(SETTINGS.closesAt)) return { ok: false, error: 'closed' };

  var src = req.d;
  function txt(v, max) { return String(v == null ? '' : v).replace(/\u0000/g, '').replace(/\r\n?/g, '\n').trim().slice(0, max); }
  var d = {
    title: txt(src.title, 200), titleEn: txt(src.titleEn, 200), type: txt(src.type, 20), genre: txt(src.genre, 20),
    min: txt(src.min, 4), sec: txt(src.sec, 2), year: txt(src.year, 4), month: txt(src.month, 2),
    country: txt(src.country, 120), lang: txt(src.lang, 120), subs: txt(src.subs, 20),
    jeju: src.jeju === true, student: src.student === true,
    synopsis: txt(src.synopsis, 1500), url: txt(src.url, 500), pw: txt(src.pw, 120),
    ai: (Array.isArray(src.ai) ? src.ai : []).map(function (a) { return txt(a, 20); }).filter(function (a) { return AREA[a]; }),
    tools: txt(src.tools, 3000), director: txt(src.director, 200), contact: txt(src.contact, 200),
    email: txt(src.email, 200), phone: txt(src.phone, 60), residence: txt(src.residence, 200), org: txt(src.org, 200)
  };
  var no = txt(req.no, 20).toUpperCase();
  var m = d.min === '' ? 0 : Number(d.min), s = d.sec === '' ? 0 : Number(d.sec);
  var good = NO_RE.test(no) && d.title && d.titleEn && TYPE[d.type] && GENRE[d.genre] && d.country && SUBS[d.subs] &&
    d.synopsis && /^https:\/\/\S+$/i.test(d.url) && d.ai.length && d.tools && d.director && d.contact &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) && d.residence &&
    m >= 0 && s >= 0 && s <= 59 && m % 1 === 0 && s % 1 === 0 && m * 60 + s >= 1 &&
    /^20\d\d$/.test(d.year) && /^([1-9]|1[0-2])$/.test(d.month);
  if (!good) return { ok: false, error: 'invalid' };

  var notes = [];
  if (txt(req.hp, 50)) notes.push('자동 입력 의심');

  var lock = LockService.getScriptLock(), seq, sheetUrl = '';
  lock.waitLock(25000);
  try {
    var sh = sheet_();
    if (!sh) return { ok: false, error: 'setup' };
    if (findNo_(sh, no)) return { ok: true, no: no, duplicate: true };       // 같은 신청서를 다시 보낸 경우: 한 번만 적습니다
    var last = sh.getLastRow();
    if (last - 1 >= SETTINGS.maxRows) return { ok: false, error: 'full' };
    seq = last;                                                                // 머리글이 1행이므로 첫 접수가 1번
    if (last > 1) {
      var emails = sh.getRange(2, COL_EMAIL, last - 1, 1).getValues(), same = 0;
      for (var i = 0; i < emails.length; i++) if (String(emails[i][0]).toLowerCase() === d.email.toLowerCase()) same++;
      if (same) notes.push('같은 이메일로 ' + (same + 1) + '번째');
    }
    var now = new Date();
    var x = {
      seq: String(seq), no: no, at: Utilities.formatDate(now, 'Asia/Seoul', 'yyyy-MM-dd HH:mm'), d: d,
      run: m + '분 ' + s + '초', done: d.year + '-' + (d.month.length < 2 ? '0' : '') + d.month,
      areas: d.ai.map(function (a) { return AREA[a]; }).join(', '),
      lang: txt(req.lang, 12), notes: notes.join(' / '), sheet: txt(req.sheet, 9000)
    };
    var row = COLS.map(function (c) { return safe_(c[2](x)); });
    if (sh.getMaxColumns() < COLS.length) sh.insertColumnsAfter(sh.getMaxColumns(), COLS.length - sh.getMaxColumns());
    if (last + 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);     // 줄이 모자라면 늘립니다
    var range = sh.getRange(last + 1, 1, 1, COLS.length);
    range.setNumberFormat('@');                  // 적은 그대로 둡니다 (날짜나 수식으로 바뀌지 않게)
    range.setValues([row]);
    sh.getRange(last + 1, 1).setNumberFormat('0').setValue(seq);
    try {                                        // 여러 줄짜리 글 때문에 줄이 길게 늘어나지 않게 한 줄 높이로 고정합니다
      range.setVerticalAlignment('top');
      sh.setRowHeightsForced(last + 1, 1, ROW_H);
    } catch (err) {
      console.error('format: ' + (err && err.stack || err));   // 모양을 못 맞춰도 접수는 이미 적혔습니다
    }
    sheetUrl = sh.getParent().getUrl();
  } finally {
    lock.releaseLock();
  }
  notify_(seq, no, d, notes, sheetUrl);
  return { ok: true, no: no, seq: seq };
}

/* 수식으로 읽힐 수 있는 글은 앞에 작은따옴표를 붙여 글자로만 남깁니다 */
function safe_(v) {
  v = String(v == null ? '' : v);
  return v.charAt(0) === '=' ? "'" + v : v;
}

function findNo_(sh, no) {
  var last = sh.getLastRow();
  if (last < 2) return null;
  return sh.getRange(2, COL_NO, last - 1, 1).createTextFinder(no).matchEntireCell(true).findNext();
}

function notify_(seq, no, d, notes, sheetUrl) {
  try {
    if (!SETTINGS.notify || MailApp.getRemainingDailyQuota() < 1) return;
    var one = function (v) { return String(v).replace(/\s+/g, ' ').slice(0, 120); };
    MailApp.sendEmail({
      to: SETTINGS.notify,
      subject: '[접수 ' + seq + '] ' + one(d.titleEn) + ' / ' + one(d.director),
      body: [
        '홈페이지로 출품이 접수되었습니다.',
        '',
        '접수 번호: ' + no,
        '작품: ' + d.titleEn + ' (' + d.title + ')',
        '감독: ' + d.director,
        '유형과 장르: ' + (TYPE[d.type] || d.type) + ', ' + (GENRE[d.genre] || d.genre),
        '러닝타임: ' + (d.min || 0) + '분 ' + (d.sec || 0) + '초',
        '제작 국가: ' + d.country,
        '스크리너: ' + d.url + (d.pw ? '  (비밀번호: ' + d.pw + ')' : ''),
        '연락: ' + d.contact + ' <' + d.email + '>' + (d.phone ? ' ' + d.phone : ''),
        notes.length ? '비고: ' + notes.join(' / ') : '',
        '',
        '전체 목록: ' + sheetUrl
      ].join('\n')
    });
  } catch (err) {
    console.error('notify: ' + (err && err.stack || err));      // 알림이 실패해도 접수는 이미 적혔습니다
  }
}

/* ───── 시트 찾기와 준비 ───── */

function book_() {
  var ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (err) { ss = null; }
  if (ss) return ss;
  var id = SETTINGS.sheetId || PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : null;
}

function sheet_() {
  var ss = book_();
  if (!ss) return null;
  var sh = ss.getSheetByName(SETTINGS.sheetName);
  if (!sh || sh.getLastRow() < 1) sh = prepare_(ss);
  return sh;
}

function prepare_(ss) {
  var sh = ss.getSheetByName(SETTINGS.sheetName);
  if (!sh) {
    var first = ss.getSheets()[0];
    if (ss.getSheets().length === 1 && first.getLastRow() === 0) { first.setName(SETTINGS.sheetName); sh = first; }   // 새 스프레드시트의 빈 시트를 씁니다
    else sh = ss.insertSheet(SETTINGS.sheetName, 0);
  }
  if (sh.getMaxColumns() < COLS.length) sh.insertColumnsAfter(sh.getMaxColumns(), COLS.length - sh.getMaxColumns());   // 새 시트는 26열뿐입니다
  if (sh.getLastRow() < 1) {
    var heads = COLS.map(function (c) { return c[0]; });
    sh.getRange(1, 1, 1, heads.length).setValues([heads]).setFontWeight('bold').setBackground('#0B1535').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
    sh.setFrozenColumns(4);
    for (var i = 0; i < COLS.length; i++) sh.setColumnWidth(i + 1, COLS[i][1]);
    for (var j = 0; j < WIDE_TEXT.length; j++) sh.getRange(1, WIDE_TEXT[j], sh.getMaxRows(), 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  }
  return sh;
}

/** 처음 한 번 실행합니다: 이 스프레드시트를 접수 목록으로 정하고 머리글을 만듭니다. */
function setup() {
  var ss = book_();
  if (!ss) throw new Error('접수 목록으로 쓸 스프레드시트를 찾지 못했습니다. 스프레드시트의 [확장 프로그램] → [Apps Script]로 연 화면에서 실행하거나, SETTINGS.sheetId 에 스프레드시트 ID를 넣어 주세요.');
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());
  ss.setSpreadsheetTimeZone('Asia/Seoul');
  prepare_(ss);
  console.log('준비가 끝났습니다. 접수 목록: ' + ss.getUrl());
}

/** 줄 높이를 한 줄로 되돌립니다. 긴 글이 든 줄이 길게 늘어났을 때 실행합니다. */
function tidy() {
  var sh = sheet_();
  if (!sh) throw new Error('접수 시트를 찾지 못했습니다. 먼저 setup 을 실행해 주세요.');
  var last = sh.getLastRow();
  if (last > 1) {
    sh.getRange(2, 1, last - 1, COLS.length).setVerticalAlignment('top');
    sh.setRowHeightsForced(2, last - 1, ROW_H);
  }
  console.log('줄 높이를 맞췄습니다: ' + Math.max(0, last - 1) + '줄');
}

/** 시험 삼아 한 건을 넣어 봅니다. 시트에 줄이 생기고 알림 메일이 오면 정상입니다. 확인한 뒤 그 줄은 지워도 됩니다. */
function testEntry() {
  var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', no = 'JEJU27-';
  for (var i = 0; i < 5; i++) no += a.charAt(Math.floor(Math.random() * a.length));
  var r = accept_({
    v: 1, no: no, lang: 'ko', hp: '', sheet: '[시험] 관리자가 넣은 시험 접수입니다.',
    d: { title: '[시험] 시험 접수', titleEn: '[TEST] Test entry', type: 'hybrid', genre: 'fiction', min: '1', sec: '0', year: '2026', month: '12',
         country: 'Korea', lang: '', subs: 'none', jeju: false, student: false, synopsis: '시험 접수입니다. 지워도 됩니다.',
         url: 'https://example.com/test', pw: '', ai: ['video'], tools: '시험', director: '시험', contact: '시험',
         email: 'test@example.com', phone: '', residence: 'Jeju, Korea', org: '' }
  });
  console.log(JSON.stringify(r));
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('접수 도구')
    .addItem('시트 준비', 'setup')
    .addItem('시험 접수 한 건 넣기', 'testEntry')
    .addItem('줄 높이 맞추기', 'tidy')
    .addToUi();
}
