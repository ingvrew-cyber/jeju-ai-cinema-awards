# i18n/<언어>.txt (번호|번역) → src/85_i18n.html. 빠진 번호, 태그·자리표시 불일치를 검사합니다.
import json, re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORDER = ['zh-Hans', 'zh-Hant', 'ja', 'es', 'fr', 'de', 'pt', 'ru', 'ar', 'hi', 'id', 'vi', 'th']
keys = json.load(open(ROOT + '/i18n/keys.json', encoding='utf-8'))
# 숨겨 둔 '안' 표시와 전화번호는 옮기지 않는다 (문장이 늘거나 줄어도 번호가 어긋나지 않게 내용으로 고른다)
SKIP_TEXT = ('Award names, line-up and descriptions are proposals.', 'TBC', 'TBC · pending confirmation', '+82 10-8504-8895')
SKIP = {i for i, k in enumerate(keys) if k in SKIP_TEXT or k.startswith('Dates and terms marked <b>TBC</b>')}
tags = lambda x: sorted(re.findall(r'<[^>]+>', x))
out, bad = {}, 0
for lg in ORDER:
    p = ROOT + '/i18n/' + lg + '.txt'
    if not os.path.exists(p): continue
    arr = [''] * len(keys); seen = set()
    for ln, line in enumerate(open(p, encoding='utf-8').read().split('\n'), 1):
        if not line.strip(): continue
        m = re.match(r'^(\d+)\|(.*)$', line)
        if not m: print(lg, 'line', ln, 'not id|text:', line[:60]); bad += 1; continue
        i, t = int(m.group(1)), m.group(2).strip()
        if lg == 'fr':      # 프랑스어 문장부호 앞과 시각 표기에는 줄이 갈리지 않는 빈칸
            t = re.sub(r' (?=[?:;!])', '\u00a0', t); t = re.sub(r'(?<=\d) h\b', '\u00a0h', t); t = re.sub(r'\bh (?=\d)', 'h\u00a0', t)
        if i >= len(keys) or i in seen: print(lg, 'bad or repeated id', i); bad += 1; continue
        seen.add(i)
        if tags(keys[i]) != tags(t): print(lg, i, 'tags differ:', tags(keys[i]), '≠', tags(t)); bad += 1
        if ('{n}' in keys[i]) != ('{n}' in t): print(lg, i, '{n} missing'); bad += 1
        if not t: print(lg, i, 'empty'); bad += 1
        arr[i] = t
    miss = [i for i in range(len(keys)) if i not in seen and i not in SKIP]
    if miss: print(lg, 'missing ids:', miss); bad += 1
    out[lg] = arr
if bad: sys.exit('i18n: %d problem(s)' % bad)
js = json.dumps({'keys': keys, 'tr': out}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
open(ROOT + '/src/85_i18n.html', 'w', encoding='utf-8').write('<script>window.__I18N=' + js + ';</script>\n')
print('i18n:', len(keys), 'keys ·', ', '.join('%s %d' % (k, sum(1 for x in v if x)) for k, v in out.items()), '·', len(js), 'bytes')
