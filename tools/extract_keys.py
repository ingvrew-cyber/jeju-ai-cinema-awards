# 번역할 영어 문장을 브라우저가 직렬화한 그대로 뽑아 번호를 매깁니다.
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
DYN = ['Days until entries open', 'Days until the deadline', 'Entries are closed.',
 'The entry desk is being set up and will appear here shortly.', 'Email your entry sheet to this address.', 'Subject: [ENTRY] English title / Director',
 'Write the email', 'Open the online entry form', 'Enter on FilmFreeway',
 'This field is required.', 'Choose one option.', 'Enter the runtime in minutes and seconds.', 'Choose the year and month of completion.',
 'That month is in the future. Choose the month the film was completed.', 'Enter a link that starts with https://.', 'Check the email address, for example name@example.com.',
 'Select at least one area where AI was used.', 'Tick all three boxes to continue.', 'Fields to fix: {n}. Check the marked items.',
 'Copied. Now send it to the entry desk.', 'Automatic copy is blocked. The text is selected: copy it manually.',
 'Entries are taken on this page.', 'If submitting does not work, email your entry sheet to this address.', 'Sending…',
 'We could not send your entry. Try again in a moment. If it keeps failing, email your entry sheet using the details below.', 'Copied.']
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1280, 'height': 900}, locale='en-US', reduced_motion='reduce')
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    # 접수 시작 전 날짜로 열어, 접수 전에만 보이는 안내 문장도 함께 뽑는다
    pg.add_init_script("(() => { const T = new Date('2026-12-01T09:00:00+09:00').getTime(), RD = Date; class D extends RD { constructor(...a){ if (a.length) super(...a); else super(T); } static now(){ return T; } } window.Date = D; })();")
    pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    pg.goto('file://' + ROOT + '/index.html'); pg.wait_for_timeout(600)
    keys = pg.evaluate('''() => {
      const out = [], seen = new Set(), norm = x => String(x).replace(/\\s+/g, ' ').trim();
      const add = x => { x = norm(x); if (x && !seen.has(x)) { seen.add(x); out.push(x); } };
      document.querySelectorAll('.en:not([data-keep])').forEach(n => { if (n.closest('.arts') || n.querySelector('.en')) return; add(n.innerHTML); });
      document.querySelectorAll('.loc[data-en]').forEach(n => add(n.getAttribute('data-en')));
      document.querySelectorAll('option[data-en]').forEach(n => add(n.getAttribute('data-en')));
      return out; }''')
    print('errors:', errs, '| lang:', pg.evaluate('document.documentElement.lang'), '| select options:', pg.evaluate('document.getElementById("langSel").options.length'))
    b.close()
for d in DYN:
    if d not in keys: keys.append(d)
json.dump(keys, open(ROOT + '/i18n/keys.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
words = sum(len(re.sub(r'<[^>]+>', ' ', k).split()) for k in keys)
print(len(keys), 'keys,', words, 'words,', sum(len(k) for k in keys), 'chars')
with open(ROOT + '/i18n/keys.txt', 'w', encoding='utf-8') as f:
    for i, k in enumerate(keys): f.write('%d|%s\n' % (i, k))
