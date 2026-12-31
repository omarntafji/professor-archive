#!/usr/bin/env python3
"""فحص الموقع قبل كل رفع (go.py بيناديه لحالو): python3 curriculum/tools/check.py ← OK"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO = os.path.dirname(ROOT); bad = []
CONTACT = re.compile(r'(t\.me/|wa\.me/|\+963\s?\d|(?<![\d.])09\d{8}(?!\d)|[\w.]+@[\w-]+\.(?:com|net|org)\b)')


def load(n):
    try: R = json.load(open(os.path.join(ROOT, 'data', n + '.json'), encoding='utf-8'))
    except Exception as e: bad.append(f'data/{n}.json: {e}'); return []
    I = [r.get('id') for r in R]
    for i in {i for i in I if I.count(i) > 1}: bad.append(f'data/{n}.json: المعرّف {i} مكرّر')
    return R


S = {s['id']: s for s in load('subjects')}; used = set()
for s in S.values():
    for k in ('name', 'grade', 'c', 'order', 'sec'):
        if k not in s: bad.append(f"المادة {s['id']}: ناقص {k}")
X = load('files') if os.path.exists(os.path.join(ROOT, 'data', 'files.json')) else []                          # ملفات بلا مادة: بتبيّن بـ «آخر الدروس» بس
for l in X:
    if l.get('sec') not in ('bac', 'trans') or not l.get('c') or 'subject' in l: bad.append(f"الملف {l['id']}: بدّو sec وc، وبلا subject")
for l in load('lessons') + X:
    if l not in X and l.get('subject') not in S: bad.append(f"الدرس {l['id']}: المادة {l.get('subject')} مو موجودة")
    F = [l['f']] if l.get('f') else [x['u'] for x in (((l.get('p') or {}).get('slides') or {}).get('files') or []) if x.get('u')]                     # السجل القديم (قبل 23/12 المسا) إلو p
    if not F: bad.append(f"الدرس {l['id']}: بلا ملف")
    for f in F:
        used.add(os.path.basename(f))
        if not re.fullmatch(r'f/[A-Za-z0-9._-]+\.html', f) or not os.path.exists(os.path.join(ROOT, f)): bad.append(f"الدرس {l['id']}: الملف {f} مو موجود")
for r in load('refs') if os.path.exists(os.path.join(ROOT, 'data', 'refs.json')) else []:                       # نسخ قديمة من قبل السيستم الجديد: موجودة، وما بتبيّن بالموقع
    used |= {os.path.basename(x['u']) for x in r.get('files') or [] if x.get('u')}
for f in os.listdir(os.path.join(ROOT, 'f')):
    if f.endswith('.html') and os.path.getsize(os.path.join(ROOT, 'f', f)) < 1500: continue                      # تحويلة من اسم قديم للاسم الثابت
    if f not in used and f != '.gitkeep': bad.append(f'f/{f}: ما في درس إلو')
for d, _, fs in os.walk(ROOT):                                                     # ولا ملف مصدر عالموقع العام
    for f in fs:
        p = os.path.join(d, f); r = os.path.relpath(p, ROOT)
        if re.search(r'\.(pdf|zip|docx?|pptx?|xlsx?)$', f, re.I): bad.append(f'{r}: ملف مصدر، مكانو بالمستودع الخاص')
        if os.path.getsize(p) > 95e6: bad.append(f'{r}: أكبر من 95 MB')
        if f.endswith(('.json', '.md')) and CONTACT.search(open(p, encoding='utf-8').read()): bad.append(f'{r}: فيه رقم أو رابط تواصل')
T = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(REPO) if '.git' not in d.split(os.sep) for f in fs) / 1e6 + (0 if os.path.isdir(os.path.join(REPO, 'f')) else 292)                       # نسخة خفيفة بلا ملفات الأرشيف القديم
if T > 950: bad.append(f'حجم الموقع مع الأرشيف {T:.0f} MB، والحد 1000')
print('\n'.join('✗ ' + b for b in bad) if bad else f'OK ({len(S)} مادة، الحجم {T:.0f} MB)'); sys.exit(1 if bad else 0)
