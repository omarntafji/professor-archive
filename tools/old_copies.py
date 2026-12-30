#!/usr/bin/env python3
"""درس اعتمدو الأستاذ: نسخو القديمة بتنحذف من الأرشيف، وبيبقى الملف المعتمد (القرار d-approved-only، 30/12/2026).
بتشتغل لحالها كل ليلة من GitHub (.github/workflows/old-copies.yml). وبالإيد:
  old_copies.py --dry                  أي درس انعتمد، وشو كان رح ينحذف، بلا ما يتغيّر شي
  old_copies.py                        بيحذف وبيرفع
  old_copies.py --approved 08-math-1   بلا سؤال موقع الأساتذة: بس إذا المستخدم قال إن الأستاذ اعتمد الدرس (ومع --dry: شو بينحذف منو)
بينحذف المكتوب لهالدرس بـ old-copies.json وبس: هي اللستة اللي شافها المستخدم. ملفات المحتوى والنوط والعروض بتضل.
المحذوف بيضل بتاريخ المستودع: git log --diff-filter=D -- f/<الاسم>، ورابطو القديم بيفتح الملف المعتمد (404.html)."""
import hashlib, json, os, re, subprocess, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
SITE = 'https://omarntafji.github.io/professor-archive/curriculum/'; BRANCH = os.environ.get('BRANCH') or 'main'
LESSONS, NEW, REFS = 'data/lessons.json', 'curriculum/data/lessons.json', {'data/refs.json': '', 'curriculum/data/refs.json': 'curriculum/'}      # ملف السجلات، والمجلد اللي روابطو منو


def die(t): sys.exit('✗ ' + t)
def rows(p): return json.load(open(p, encoding='utf-8'))
def group(r): return '+'.join([r['id']] + r.get('also', []))                                # عربي العلمي والأدبي: درسين بنفس الملف


def save(p, R):
    with open(p, 'w', encoding='utf-8') as f: f.write('[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in R) + '\n]\n')      # كل سجل بسطر


def git(*a, ok=False, raw=False):
    r = subprocess.run(['git', '-c', 'core.quotepath=off', *a], capture_output=True)
    if r.returncode and not ok: die(f'git {" ".join(a)[:200]}: {r.stderr.decode()[-300:]}')
    return None if r.returncode else r.stdout if raw else r.stdout.decode().strip()


def approved(L):
    """موقع الأساتذة: أي درس من هدول اعتمدوه كل أساتذتو، من مبارح وقبل. الجواب معرّفات دروس وبس."""
    t = open('teachers/js/config.js', encoding='utf-8').read(); api, key = (re.search(rf"const {k} = '([^']+)'", t)[1] for k in ('API', 'KEY')); why = ''
    for k in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(api + '/rest/v1/rpc/approved', json.dumps({'lessons': [group(r) for r in L]}).encode(), {'apikey': key, 'Content-Type': 'application/json'}), timeout=30) as r: a = json.load(r)
            assert isinstance(a, list); return [r for r in L if group(r) in a]
        except Exception as e: why = str(e); time.sleep(5 * k)
    die(f'موقع الأساتذة ما جاوب ({why}). ما انحذف شي، وبكرا بتنعاد.')


def sound(r):
    """الملف المعتمد موجود، وهو نفسو المكتوب بسجل الدرس، وفيه كل شرائحو. غير هيك القديم ما بينلمس."""
    b = git('show', 'HEAD:curriculum/' + r['f'], ok=True, raw=True) if r and re.fullmatch(r'f/[\w.-]+\.html', r.get('f', '')) else None
    return bool(b) and hashlib.sha1(b).hexdigest()[:6] == r.get('v') and 0 < b.count(b'<section class="sl') == r.get('slides')


def wipe(ok, dry):
    """الحذف على آخر نسخة من المستودع، برفعة وحدة. بيرجّع الملفات اللي انحذفت."""
    have = set(git('ls-files').splitlines()); N = {r['id']: r for r in rows(NEW)}; to, gone, names = {}, [], []
    for x in ok:
        h = [u for u in x['old'] if u in have]; r = N.get(x['id'])
        if not h: continue
        if not sound(r): print(f'{x["id"]}: ملفو الجديد مو موجود، أو مو نفسو المكتوب بسجلّو. ما انحذف منو شي.'); continue
        gone += h; to.update({u: SITE + r['f'] for u in x['old']}); names.append(re.sub(r'\.html$', '', r['dl'])); print(f'{x["id"]} «{r["t"]}»: ' + '، '.join(h))
    if dry or not gone: return gone
    R = rows(LESSONS)                                                                      # رابط الدرس بالأرشيف القديم بيصير للملف المعتمد، واسم القديم بيضل بـ was: go.py بيرجّعو من التاريخ إذا لزم
    for r in R:
        x = (r.get('p') or {}).get('slides') or {}; F = x.get('files') or []
        for k, z in enumerate(F):
            if z.get('u') in to: F[k] = dict(t=z.get('t', 'تفاعلي'), u=to[z['u']], was=z['u']); x['v'] = ''
    save(LESSONS, R)
    for p, pre in REFS.items():                                                            # سجلات «نسخة قديمة»: بينشال منها المحذوف، واللي ما بقي إلو ولا ملف بينشال كلو
        A = rows(p); B = []
        for r in A:
            F = r.get('files') or []; G = [z for z in F if pre + (z.get('u') or '-') not in to]
            if len(G) == len(F): B.append(r)
            elif any(z.get('u') for z in G): B.append(dict(r, files=G))
        if A != B: save(p, B)
    git('rm', '-q', '--sparse', '--', *gone); git('add', '--', LESSONS, *REFS)
    A = [z.split('\t') for z in git('diff', '--cached', '--name-status', '--no-renames').splitlines()]; have -= set(gone); bad = []
    if {p for s, p in A if s == 'D'} != set(gone) or not {p for s, p in A if s != 'D'} <= {LESSONS, *REFS}: bad.append('التغيير مو بس المكتوب باللستة')
    bad += [u for p, pre in {LESSONS: '', **REFS}.items() for u in re.findall(r'"u": "(f/[^"]+)"', json.dumps(rows(p))) if pre + u not in have]
    if bad: git('reset', '-q', '--hard'); die('وقف قبل الرفع، وما تغيّر شي: ' + '، '.join(bad[:9]))
    git('commit', '-q', '-m', f'انعتمد: {"، ".join(names)} · انحذفت النسخ القديمة ({len(gone)})'); return gone


def main(a):
    dry, hand = '--dry' in a, '--approved' in a; ids = {z for z in a if not z.startswith('--')}; L = rows('tools/old-copies.json')
    if hand != bool(ids) or set(a) - ids - {'--dry', '--approved'}: sys.exit(__doc__)
    if ids - {i for r in L for i in group(r).split('+')}: die('ما إلهن نسخ قديمة باللستة: ' + '، '.join(ids - {i for r in L for i in group(r).split('+')}))
    if git('status', '--porcelain'): die('في تعديلات ما انرفعت بهالنسخة: ارفعها أول.')
    ok = [r for r in L if ids & set(group(r).split('+'))] if hand else approved(L)
    for k in range(8):                                                                     # حدا رفع بنفس اللحظة: منرجع عن رفعتنا، منسحب، ومنعيد على نسختو. ولا مرة --force
        git('pull', '-q', '--rebase', 'origin', BRANCH); gone = wipe(ok, dry)
        if not gone: print('ما في شي ينحذف.'); return
        if dry: print(f'بلا حذف (--dry): {len(gone)} ملف.'); return
        if git('push', '-q', 'origin', 'HEAD:' + BRANCH, ok=True) is not None: print(f'انحذف {len(gone)} ملف، وانرفع.'); return publish()
        git('reset', '-q', '--hard', 'HEAD~1'); time.sleep(2 + 2 * k)
    die('الرفع ما زبط، وما تغيّر شي. بكرا بتنعاد.')


def publish():
    """رفعة من GitHub نفسو ما بتنشر الموقع لحالها: منطلب النشر. ما زبط: بينتشر مع أول رفعة بعدها."""
    if os.environ.get('GITHUB_ACTIONS'): r = subprocess.run(['gh', 'api', '-X', 'POST', f'repos/{os.environ["GITHUB_REPOSITORY"]}/pages/builds'], capture_output=True, text=True); print('طلب النشر:', (r.stdout or r.stderr).strip()[:200])


if __name__ == '__main__': main(sys.argv[1:])
