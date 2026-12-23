#!/usr/bin/env python3
"""فحص الأرشيف قبل كل رفع: python3 tools/check.py

Checks that every data file parses, ids are unique, every link points to a file
that exists in f/, statuses are valid, nothing in f/ is orphaned, and the site
stays under GitHub Pages limits. Exit code 1 means: fix before you push.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COLS = ["subjects", "lessons", "refs", "decisions", "open"]
STATUSES = {"", "w", "s", "d", "a"}
SAFE_U = re.compile(r"^(https://\S+|f/[A-Za-z0-9._-]+)$")
CONTACT = re.compile(r"(t\.me/|wa\.me/|\+963\s?\d|\b09\d{8}\b)")
errors, warns = [], []

def files_of(rec):
    out = list(rec.get("files") or [])
    for x in (rec.get("p") or {}).values():
        if isinstance(x, dict):
            out += list(x.get("files") or [])
            if x.get("s", "") not in STATUSES:
                errors.append(f"{rec['id']}: unknown status {x.get('s')!r}")
    return out

data = {}
for c in COLS:
    p = os.path.join(ROOT, "data", c + ".json")
    try:
        rows = json.load(open(p, encoding="utf-8"))
    except Exception as e:
        errors.append(f"data/{c}.json does not parse: {e}")
        continue
    if not isinstance(rows, list):
        errors.append(f"data/{c}.json must be a JSON array")
        continue
    ids = [r.get("id") for r in rows]
    if any(not isinstance(i, str) or not i for i in ids):
        errors.append(f"data/{c}.json: every record needs a non-empty string id")
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        errors.append(f"data/{c}.json: duplicate ids {sorted(dup)}")
    data[c] = rows

subjects = {s["id"] for s in data.get("subjects", [])}
for l in data.get("lessons", []):
    if l.get("subject") not in subjects:
        errors.append(f"lesson {l['id']}: subject {l.get('subject')!r} not in subjects.json")

linked = set()
for c in ("lessons", "refs"):
    for rec in data.get(c, []):
        for f in files_of(rec):
            if not isinstance(f, dict):
                errors.append(f"{rec['id']}: file entry is not an object")
                continue
            u = f.get("u")
            if u is None:
                if not (f.get("lp") or f.get("held") or f.get("missing")):
                    warns.append(f"{rec['id']}: file entry with no u, lp, held or missing")
                continue
            if not SAFE_U.match(u):
                errors.append(f"{rec['id']}: link {u!r} must be https://… or f/<ascii-name>")
                continue
            if u.startswith("f/"):
                linked.add(u)
                if not os.path.isfile(os.path.join(ROOT, u)):
                    errors.append(f"{rec['id']}: {u} is linked but missing from the repo")

total = 0
for name in sorted(os.listdir(os.path.join(ROOT, "f"))):
    if name.startswith("."):
        continue
    path = os.path.join(ROOT, "f", name)
    size = os.path.getsize(path)
    total += size
    if "f/" + name not in linked:
        warns.append(f"f/{name} is not linked from any record")
    if size > 95 * 1024 * 1024:
        errors.append(f"f/{name} is {size/1048576:.0f} MB: GitHub refuses files over 100 MB")
    elif size > 50 * 1024 * 1024:
        warns.append(f"f/{name} is {size/1048576:.0f} MB: GitHub warns over 50 MB")
    if name.endswith((".html", ".md")):
        t = open(path, encoding="utf-8", errors="ignore").read()
        t = re.sub(r"data:[a-z/+.-]+;base64,[A-Za-z0-9+/=]+", "", t)
        m = CONTACT.search(t)
        if m:
            warns.append(f"f/{name}: looks like a phone number or contact link ({m.group(0)!r}); teachers' contacts never go in a product")

mb = total / 1048576
print(f"files in f/: {len(os.listdir(os.path.join(ROOT, 'f')))}, {mb:.0f} MB of the ~1000 MB a GitHub Pages site may hold")
if mb > 900:
    errors.append("the site is over 900 MB: move old versions or large PDFs out before adding more")
elif mb > 700:
    warns.append("the site is over 700 MB: plan where large files go next")
for w in warns:
    print("WARN ", w)
for e in errors:
    print("ERROR", e)
print("OK" if not errors else f"{len(errors)} error(s): fix before pushing")
sys.exit(1 if errors else 0)
