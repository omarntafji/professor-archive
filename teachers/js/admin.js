/* شاشات الأدمن: الأساتذة، صفحة الأستاذ، الدروس، المواعيد، الحسابات، وبطاقة الدرس وسحب الملاحظات */
import { html, useEffect, useRef, useState } from './lib.js';
import { I, T, St, Book, Bar, Seg, Dialog, copy, count } from './ui.js';
import { cnt, obl, C, time, hours, room, h12, plus, sat, letter } from './words.js';
import { nb, uniq, STN } from './model.js';
import { Pics } from './pic.js';
import { Setup, PushLine } from './device.js';
import { backup } from './backup.js';

const kindN = (X, k) => X.W.cells().filter((x) => x.g.k === k), fixes = (x) => x.g.k === 'edit' || x.g.k === 'ask';
/* شو ناطر الأدمن من الدروس: ملاحظات بدها تعديل، أو سؤال من كلود */
export const mineN = (cells) => cells.filter(fixes).length;
const person = (X, p) => () => X.go({ tab: 'people', person: p.id, card: '', pull: null, stage: null, ex: undefined });
const open = (X, k) => () => X.go({ card: k });
/* موعد تصوير جديد، من أي صفحة. o: {t} لأستاذ، أو {day} ليوم، أو {week} لأسبوع، أو ولا شي */
const addDate = (X, o) => () => X.go({ slot: o || {} });
const NOAPP = 'التطبيق غير مفعّل على هاتفه';      // ما في ولا موبايل إلو إشعاراتو شغّالة: ما بيوصلو شي
const gname = (s) => s.n + (s.sec === 'trans' ? ' (' + s.g + ')' : '');

/* سطر درس: حالتو، وشو صاير فيه ومن إيمتا، والزر المناسب */
function rowOf(X, k, o) {
  const { W, phone } = X, q = W.parts(k), g = W.where(k), off = !(q.l.ready && q.p);
  const a = g.k === 'edit' && !W.jobOf(k) ? [phone ? 'سحب' : 'سحب الملاحظات', 'btn', () => X.go({ pull: [k] })] : off ? ['', '', null] : [g.k === 'ask' ? 'الإجابة' : 'فتح', fixes({ g }) ? 'btn' : 'btn gh', open(X, k)];
  return Object.assign({ t: q.l.t, off, go: off ? undefined : open(X, k), cls: g.c, st: g.t, x: W.extra(g), xc: g.c === 'me' || W.late(g) ? 'late' : 'mut', act: a[0], ac: a[1], do: a[2], aa: a[0] + ': ' + q.l.t }, o);
}

/* مواعيد التصوير من أول صفحة: شو مدخّل لهالأسبوع وللجاي، وزر الإضافة. من يوم الخميس، إذا الأسبوع الجاي لسا فاضي، بيصير هو المطلوب من الأدمن */
function Shoot({ X }) {
  const { W } = X, blank = W.blank(), n = (w) => W.weekOf(w).filter((x) => !W.sorry(x)).length, say = (w, i) => html`${i > 0 && ' · '}<span class="nw">${W.weekName(w)}: ${n(w) ? count(n(w), 'm') : 'لا مواعيد بعد'}</span>`, go = (week) => () => X.go({ tab: 'dates', week });
  return html`<section class=${'card shoot' + (blank ? ' hot' : '')} aria-label="مواعيد التصوير">${I('dates')}<div class="nm grow1"><h2>مواعيد التصوير</h2><span>${blank ? 'لم تُدخل مواعيد ' + W.weekName(blank) + ' بعد.' : uniq([W.week, plus(sat(W.TODAY), 7)]).map(say)}</span></div>
    <div class="act">${blank ? html`<button type="button" class="btn or" onClick=${go(blank)}>إدخال مواعيد ${W.weekName(blank)}</button>` : html`<button type="button" class="btn" onClick=${addDate(X)}>${I('add')}إضافة موعد</button><button type="button" class="btn gh" onClick=${go('')}>عرض المواعيد</button>`}</div></section>`;
}

export function People(X) {
  const { W, phone } = X, ed = kindN(X, 'edit'), ak = kindN(X, 'ask'), fs = uniq(kindN(X, 'free').map((x) => x.s.id)), bl = W.toBuild(), one = (n) => n === 1, hid = W.S.people.some(W.away);
  /* 1 مادة، 2-10 مواد، 11 وفوق بترجع مفرد: 18 مادة، 18 درساً */
  const say = (n, a, few) => (one(n) ? a : n < 11 || (n % 100 > 2 && n % 100 < 11) ? few : a.replace(/^درس /, 'درساً '));
  const todo = [
    [ak.length, say(ak.length, 'درس ينتظر فيه كلود جوابك', 'دروس ينتظر فيها كلود جوابك'), Object.assign({ stage: null, free: false }, one(ak.length) && { card: ak[0].k })],      // واحد: دغري على السؤال
    [ed.length, say(ed.length, 'درس فيه ملاحظات للتعديل', 'دروس فيها ملاحظات للتعديل'), { stage: null, free: false }],
    [bl.length, say(bl.length, 'مادة يلزمها دروس جديدة', 'مواد يلزمها دروس جديدة'), { stage: 0, build: true }],
    [W.people.length ? fs.length : 0, say(fs.length, 'مادة ملفاتها جاهزة بلا أستاذ', 'مواد ملفاتها جاهزة بلا أستاذ'), { stage: 1, free: true }]
  ].filter((x) => x[0]);
  const rows = W.people.map((p) => {
    const ids = W.idsOf(p), s = W.statsOf(p, ids), d = p.subjects.filter((x) => x.due && W.SUB[x.s] && W.statsOf(p, [x.s]).left).map((x) => x.due).sort()[0] || '', u = W.due(d), c = W.sorryN(p), sorry = c ? 'اعتذر ' + cnt(c, C.x) : '';
    return { p, s, nx: W.nextSes(p), sorry, subs: ids.map((id) => gname(W.SUB[id])).join('، ') || 'بلا مواد', wait: s.wait.length ? count(s.wait.length, 'f') : '—', due: d ? W.full(d) : 'غير محدّد', dueIn: u[0], dc: u[1], off: p.phone === false, line: [s.wait.length ? 'بانتظار اعتماده: ' + count(s.wait.length, 'f') : '', sorry].filter(Boolean).join(' · ') || 'لا ملفات بانتظار اعتماده', go: person(X, p) };
  });
  const add = (r, t) => html`<button type="button" class="btn gh" onClick=${addDate(X, { t: r.p.id })} aria-label=${'إضافة موعد تصوير: ' + r.p.name}>${I('add')}${t}</button>`;
  return html`<main class="wrap">
    <${Setup} X=${X} />
    <div class="bh"><h1>الأساتذة</h1>${rows.length > 0 && html`<span class="mut">${count(rows.length, 't')}</span>`}</div>
    ${rows.length > 0 && html`<${Shoot} X=${X} />`}
    ${todo.length > 0 && html`<section class="blk" aria-label="بانتظارك"><div class="bh"><span class="dot"></span><h2>بانتظارك</h2></div>
      <div class="todo">${todo.map((x) => html`<button type="button" class="tk" onClick=${() => X.go(Object.assign({ tab: 'lessons', sub: '', whom: '', build: false }, x[2]))}><span class="n">${x[0]}</span><span>${x[1]}</span>${I('go')}</button>`)}</div></section>`}
    ${!rows.length && html`<section class="card pc"><h2>لا يوجد أساتذة بعد</h2><p>أنشئ حساباً لأول أستاذ واربطه بموادّه، وسيظهر هنا تلقائياً.</p>${hid && html`<p class="mut">الأستاذ الذي موادّه كلها مخفية حالياً (البكالوريا) لا يظهر هنا، بل في «الحسابات» فقط.</p>`}<div class="act"><button type="button" class="btn" onClick=${() => X.go({ tab: 'accounts' })}>إنشاء أول حساب</button></div></section>`}
    ${rows.length > 0 && !phone && html`<table class="t">
      <thead><tr><th scope="col" style="width:23%">الأستاذ</th><th scope="col" style="width:25%">الدروس</th><th scope="col" style="width:12%">بانتظار اعتماده</th><th scope="col" style="width:18%">موعد التصوير القادم</th><th scope="col" style="width:13%">الموعد النهائي</th><th scope="col" style="width:9%"></th></tr></thead>
      <tbody>${rows.map((r) => html`<tr key=${r.p.id}>
        <th scope="row"><span class="nm"><button type="button" class="tt big" onClick=${r.go}>${T(r.p.name)}</button><small>${r.subs}</small>${r.off && html`<small class="late">${NOAPP}</small>`}</span></th>
        <td><div class="nm gap">${Bar(r.s.c, r.s.bar)}<span class="sub">${r.s.bar}</span></div></td>
        <td><span class=${r.s.wait.length ? 'st wait' : 'mut'}>${r.wait}</span></td>
        <td><span class="nm start">${r.nx ? html`<b>${W.dname(r.nx.d)}</b><small>${hours(r.nx)}</small>` : add(r, 'إضافة موعد')}${r.sorry && html`<small>${r.sorry}</small>`}</span></td>
        <td><span class="nm"><b>${r.due}</b><small class=${r.dc}>${r.dueIn}</small></span></td>
        <td class="end"><button type="button" class="btn gh" onClick=${r.go} aria-label=${'فتح صفحة ' + r.p.name}>فتح</button></td></tr>`)}</tbody></table>`}
    ${rows.length > 0 && phone && html`<div class="col near2">${rows.map((r) => html`<article class="card pc" key=${r.p.id}>
      <div class="row sp"><span class="nm"><b class="big">${T(r.p.name)}</b><small>${r.subs}</small>${r.off && html`<small class="late">${NOAPP}</small>`}</span><button type="button" class="btn gh" onClick=${r.go} aria-label=${'فتح صفحة ' + r.p.name}>فتح</button></div>
      ${Bar(r.s.c, r.s.bar)}<p>${r.s.bar}</p><p class="mut">${r.line}${r.dueIn && html` · <span class=${r.dc + ' nw'}>${r.dueIn}</span>`}</p>
      ${r.nx ? html`<p>موعد التصوير القادم: <b class="nw">${W.dname(r.nx.d)}</b></p>` : add(r, 'إضافة موعد تصوير')}</article>`)}</div>`}
    <${PushLine} X=${X} />
  </main>`;
}

/* تاريخ التسليم: بينحفظ لحالو بعد ما تخلص كتابتو */
function Due({ X, p, id, value }) {
  const [v, setV] = useState(value || ''), tm = useRef(0);
  useEffect(() => { setV(value || ''); }, [value]);
  const put = (e) => { const x = e.target.value; setV(x); clearTimeout(tm.current); if (x && x < '2024') return; tm.current = setTimeout(() => { if (x !== (value || '')) X.act('due_set', { teacher: p.id, subject: id, due: x || null }, x ? 'حُفظ التاريخ.' : 'أُزيل التاريخ.'); }, 700); };
  return html`<input id=${'due-' + id} class="in dt1" type="date" value=${v} onInput=${put} />`;
}
const LessonLines = (X, p, sid) => X.W.SUB[sid].l.map((l, i) => { const y = rowOf(X, p.id + '|' + l.id); return html`<button type="button" class="lr" key=${l.id} disabled=${y.off} onClick=${y.go}><span class="no">${i + 1}</span><span class="ti">${T(l.t)}</span>${St(y.cls, y.st)}</button>`; });

export function Person(X) {
  const { W, phone, nav } = X, p = W.people.find((x) => x.id === nav.person); if (!p) return People(X);
  const ids = W.idsOf(p), s = W.statsOf(p, ids), all = W.sesOf(p), next = all.filter((x) => !W.past(x)), old = all.filter(W.past).reverse(), c = W.sorryN(p), ex = nav.ex === undefined ? ids[0] : nav.ex, [more, setMore] = useState(false);
  const facts = [['ملفات معتمدة', s.c[2]], ['بانتظار اعتماده', s.wait.length], ['اعتذارات', c, c ? 'late' : '']];
  const When = (x) => { const tag = W.sorry(x) ? ['اعتذر', ' or'] : W.came(x) ? ['حضر', ' gr'] : W.past(x) ? null : [W.inDays(W.day(x.d).left), '']; return html`<div class="lr" key=${x.id}><span class="nm grow"><b>${W.dname(x.d)}</b><small>${time(x)}</small></span>${tag && html`<span class=${'tag' + tag[1]}>${tag[0]}</span>`}<button type="button" class="ic flat" aria-label=${'تعديل موعد ' + W.dname(x.d)} onClick=${() => X.go({ slot: { id: x.id } })}>${I('edit')}</button></div>`; };
  return html`<main class="wrap">
    <div><button type="button" class="lnk" onClick=${() => X.back({ person: '' })}>${I('back')}كل الأساتذة</button></div>
    <div class="bh wide"><div class="nm"><h1>${T(p.name)}</h1>${p.phone === false && html`<span class="late">${NOAPP}</span>`}</div>
      <dl class="facts">${facts.map((x) => html`<div><dt>${x[0]}</dt><dd class=${x[2] || ''}>${x[1]}</dd></div>`)}</dl></div>
    <section class="blk" aria-label="مواعيد التصوير"><div class="bh"><h2>مواعيد التصوير</h2><button type="button" class="btn" onClick=${addDate(X, { t: p.id })}>${I('add')}إضافة موعد</button></div>
      <div class="card ul">${next.length ? next.map(When) : html`<p class="lr mut">لا يوجد موعد قادم.</p>`}</div>
      ${old.length > 0 && html`<div><button type="button" class="lnk" onClick=${() => setMore(!more)} aria-expanded=${more ? 'true' : 'false'}>${more ? 'إخفاء المواعيد السابقة' : 'المواعيد السابقة (' + old.length + ')'}</button></div>`}
      ${more && old.length > 0 && html`<div class="card ul">${old.map(When)}</div>`}
    </section>
    ${!ids.length && html`<p class="card pc">لا توجد مواد لهذا الأستاذ. أضفها من صفحة «الحسابات».</p>`}
    <div class="cols">${ids.map((id) => {
      const q = W.SUB[id], z = W.statsOf(p, [id]), d = W.link(p, id).due || '', u = W.due(d), on = ex === id;
      return html`<section class="card subj" key=${id}><div class="pad">
        <div class="row">${Book(nb(q), 'big')}<div class="nm"><h2>${q.n}</h2><small>${q.g}</small></div></div>${Bar(z.c, z.bar)}<p>${z.bar}</p>
        <div class="row wrapy"><label for=${'due-' + id}><b>الموعد النهائي</b></label><${Due} X=${X} p=${p} id=${id} value=${d} /><span class=${u[1] || 'mut'}>${z.left ? u[0] : ''}</span></div>
        <div><button type="button" class="lnk" onClick=${() => X.go({ ex: on ? '' : id }, 'same')} aria-expanded=${on ? 'true' : 'false'}>${on ? 'إخفاء الدروس' : 'عرض الدروس'}</button></div></div>
        ${on && phone && html`<div class="lines">${LessonLines(X, p, id)}</div>`}</section>`;
    })}</div>
    ${!phone && W.SUB[ex] && html`<section class="blk"><h2>دروس ${W.SUB[ex].n}</h2><div class="card ul col2">${LessonLines(X, p, ex)}</div></section>`}
  </main>`;
}

/* شو لازم يتجهّز هلأ: مواد قرب يخلص الجاهز فيها، والدروس الجاية بترتيب الكتاب */
function Build({ X, list, go }) {
  const { W, nav } = X, [big, setBig] = useState(!!nav.build), lim = 4, show = big ? list : list.slice(0, lim);
  return html`<section class="blk" aria-label="دروس يلزم تجهيزها"><div class="bh"><span class="dot"></span><h2>دروس يلزم تجهيزها</h2><span class="mut">ليبقى لدى كل أستاذ خمسة دروس جاهزة للتصوير</span></div>
    <div class="cols bld">${show.map(({ s, who, next }) => html`<section class="card pc" key=${s.id}>
      ${!nav.sub && html`<div class="row">${Book(nb(s))}<div class="nm"><button type="button" class="tt big" onClick=${go(s.id)}>${s.n}</button><small>${s.g}</small></div></div>`}
      ${who.map((x) => html`<p class="nm"><span>${T(x.p.name)}: <b class=${x.n < 3 ? 'late' : ''}>${(x.n ? 'بقي لديه ' + cnt(x.n, C.r) : 'لم يبقَ لديه أي درس جاهز') + ' للتصوير'}</b></span>${x.d && html`<small>موعده القادم: ${W.dname(x.d)}</small>`}</p>`)}
      ${next.length > 0 ? html`<div class="nx"><span class="mut">التالي في الكتاب:</span><ol>${next.map((l) => html`<li><span class="no">${l.n}</span><span>${T(l.t)}</span></li>`)}</ol></div>` : !nav.sub && html`<p class="mut">فهرس هذا الكتاب غير مكتمل في الأرشيف، لذلك لا يُعرف الدرس التالي.</p>`}</section>`)}</div>
    ${list.length > lim && html`<div><button type="button" class="lnk" onClick=${() => setBig(!big)}>${big ? 'عرض أقل' : 'عرض الكل (' + list.length + ')'}</button></div>`}</section>`;
}

export function Lessons(X) {
  const { W, phone, narrow, nav } = X, all = W.cells(), s = W.SUB[nav.sub], sec = (W.secs.find((x) => x[0] === (nav.sec || (s && s.sec))) || W.secs[0] || [''])[0], stage = nav.stage === undefined ? null : nav.stage, [more, setMore] = useState({});
  const tt = s ? W.teachersOf(s.id) : [], who = s ? tt.find((p) => p.id === nav.whom) || tt[0] || null : null;
  const scope = s ? all.filter((x) => x.s === s && x.p === who) : all, at = (i) => scope.filter((x) => x.g.s === i), n = [0, 1, 2].map((i) => at(i).length);
  const go = (id) => () => X.go({ sub: id, stage: null, side: false, whom: '', free: false, build: false }), link = (q) => () => X.go({ tab: 'accounts', picks: [q.id], asec: q.sec, side: false });
  const ed = scope.filter(fixes).length, fr = scope.filter((x) => x.g.k === 'free').length, under = ['بلا ملف حتى الآن', ed ? ed + ' للتعديل' : fr && fr === n[1] ? 'بلا أستاذ' : 'بانتظار الاعتماد', 'النسخة النهائية'];
  const blocks = [], put = (key, t, rows, o) => { if (!rows.length) return; const lim = stage !== null ? 99 : key === 'me' ? 6 : 3, big = more[key]; blocks.push(Object.assign({ key, t, h: 'الدرس', n: count(rows.length, 'l'), rows: big || s ? rows : rows.slice(0, lim), more: !s && rows.length > lim ? (big ? 'عرض أقل' : 'عرض الكل (' + rows.length + ')') : '', all: () => setMore(Object.assign({}, more, { [key]: !big })) }, o)); };
  const deco = (x) => rowOf(X, x.k, { nb: nb(x.s), sub: x.s.n + (x.p ? ' · ' + x.p.name : '') }), old = (a, b) => ((a.g.since || '9') < (b.g.since || '9') ? -1 : 1), show = (i) => stage === null || stage === i;
  if (s) s.units.forEach((u) => put(u.t, u.t, u.ls.map((l) => (who ? who.id : '') + '|' + l.id).filter((k) => show(W.where(k).s)).map((k) => rowOf(X, k, { no: W.parts(k).l.q })), { nh: blocks.length > 0 }));
  else {
    const waits = () => {
      const by = W.people.map((p) => ({ p, l: scope.filter((x) => x.p === p && x.g.c === 'wait').sort(old) })).filter((x) => x.l.length).sort((x, y) => old(x.l[0], y.l[0]));
      put('wait', 'بانتظار اعتماد الأساتذة', by.map((x) => Object.assign(rowOf(X, x.l[0].k), { t: x.p.name, sub: uniq(x.l.map((q) => q.s.n)).join('، '), nb: nb(x.l[0].s), go: person(X, x.p), do: person(X, x.p), st: count(x.l.length, 'f'), x: W.ago(x.l[0].g.since), act: phone ? 'فتح' : 'فتح صفحته', aa: 'فتح صفحة ' + x.p.name })), { h: 'الأستاذ', n: count(by.reduce((q, x) => q + x.l.length, 0), 'f') });
    };
    const free = () => { const f = at(1).filter((x) => x.g.k === 'free'), fs = uniq(f.map((x) => x.s)); put('free', 'ملفات جاهزة بلا أستاذ', fs.map((q) => { const m = f.filter((x) => x.s === q); return Object.assign(rowOf(X, m[0].k), { t: q.n, sub: q.g, nb: nb(q), off: false, st: count(m.length, 'f'), x: '', go: go(q.id), do: link(q), act: 'ربط أستاذ', ac: 'btn gh', aa: 'ربط أستاذ بمادة ' + q.n }); }), { h: 'المادة', n: count(fs.length, 's') }); };
    if (show(1)) {
      put('me', 'بانتظارك', scope.filter(fixes).sort(old).map(deco), { me: true }); if (nav.free) free();
      put('out', 'قيد التعديل', scope.filter((x) => x.g.k === 'out').sort(old).map(deco)); waits();
    }
    if (show(2)) put('ok', 'ملفات معتمدة', at(2).sort((a, b) => (W.okOf(a.k) > W.okOf(b.k) ? -1 : 1)).map(deco));
    if (show(1) && !nav.free) free();
  }
  const build = show(0) ? W.toBuild().filter((x) => !s || x.s === s) : [];
  const pulls = scope.filter((x) => x.p && !W.jobOf(x.k) && W.openOf(x.k).some((n) => !n.pulled)).map((x) => x.k), pullN = pulls.length && show(1) ? pulls.reduce((a, k) => a + W.openOf(k).length, 0) : 0, none = scope.filter((x) => x.g.c === 'none').length, shown = W.all.filter((x) => x.sec === sec), mine = mineN(all);
  const bdg = (b) => b > 0 && html`<span class="bdg" title="بانتظارك">${b}</span>`;
  const side = html`<aside class=${narrow ? 'drawer side' : 'card side'} aria-label="المواد" onKeyDown=${(e) => { if (narrow && e.key === 'Escape') X.back({ side: false }); }}>
    ${narrow && html`<div class="row sp"><h2>اختر المادة</h2><button type="button" class="ic" aria-label="إغلاق" onClick=${() => X.back({ side: false })}>${I('x')}</button></div>`}
    <button type="button" class="sb" aria-current=${s ? undefined : 'true'} onClick=${go('')}>${I('lessons')}<b>كل المواد</b>${bdg(mine)}</button>
    ${W.secs.length > 1 && Seg(W.secs.map((x) => ({ t: x[1], on: sec === x[0], go: () => X.go({ sec: x[0] }, 'same') })), 'القسم')}
    ${uniq(shown.map((x) => x.g)).map((g) => html`<div><h3>${g}</h3>${shown.filter((x) => x.g === g).map((x) => { const rd = x.l.filter((l) => l.ready).length; return html`<button type="button" class="sb" key=${x.id} aria-current=${x === s ? 'true' : undefined} onClick=${go(x.id)}>${Book(nb(x))}<b>${x.n}</b>${bdg(mineN(all.filter((q) => q.s === x)))}<span class="mut">${x.ix ? rd + ' من ' + x.l.length : rd ? count(rd, 'f') : 'بلا فهرس'}</span></button>`; })}</div>`)}
  </aside>`;
  const Name = (r) => html`<div class="row">${r.no && html`<span class="no">${r.no}</span>`}${r.nb && Book(r.nb)}<span class="nm"><button type="button" class="tt" disabled=${r.off} onClick=${r.go}>${T(r.t)}</button>${r.sub && html`<small>${r.sub}</small>`}</span></div>`;
  const todo = build.length > 0 && html`<${Build} X=${X} list=${build} go=${go} key=${'build' + (s ? s.id : '')} />`, draw = (b) => html`<section class="blk" key=${b.key}>
      <div class="bh">${b.me && html`<span class="dot"></span>`}<h2>${T(b.t)}</h2><span class="mut">${b.n}</span></div>
      ${!phone ? html`<table class=${'t' + (b.nh ? ' nh' : '')}><thead><tr><th scope="col" style="width:46%">${b.h}</th><th scope="col" style="width:32%">الحالة</th><th scope="col" style="width:22%"></th></tr></thead>
        <tbody>${b.rows.map((r) => html`<tr><th scope="row">${Name(r)}</th><td><span class="nm start">${St(r.cls, r.st)}${r.x && html`<small class=${r.xc}>${r.x}</small>`}</span></td><td class="end">${r.act && html`<button type="button" class=${r.ac} onClick=${r.do} aria-label=${r.aa}>${r.act}</button>`}</td></tr>`)}</tbody></table>`
        : html`<div class="card ul">${b.rows.map((r) => html`<div class="lr two2">${Name(r)}<div class="row sp"><span class="row wrapy tight2">${St(r.cls, r.st)}${r.x && html`<small class=${r.xc}>${r.x}</small>`}</span>${r.act && html`<button type="button" class=${r.ac} onClick=${r.do} aria-label=${r.aa}>${r.act}</button>`}</div></div>`)}</div>`}
      ${b.more && html`<div><button type="button" class="lnk" onClick=${b.all}>${b.more}</button></div>`}</section>`;
  return html`<main class="wrap"><div class=${narrow ? '' : 'two'}>
    ${narrow ? nav.side && html`<div class="scrim" onPointerDown=${(e) => { if (e.target === e.currentTarget) X.back({ side: false }); }}>${side}</div>` : side}
    <div class="col">
      ${narrow && html`<button type="button" class="btn gh wide pick" onClick=${() => X.go({ side: true })}><span class="row">${I('list')}${s ? s.n + ' · ' + s.g : 'كل المواد'}</span>${I('down')}</button>`}
      <div class="bh">${s && Book(nb(s), 'big')}<div class="nm grow1"><h1>${s ? s.n : 'أين وصلت الدروس؟'}</h1><span class="mut">${s ? s.g + (tt.length === 1 ? ' · ' + who.name : '') : 'لكل درس ثلاث حالات. اضغط على أي حالة لعرض دروسها.'}</span></div>
        ${pullN > 0 && html`<button type="button" class="btn or" onClick=${() => X.go({ pull: pulls })}>${I('copy')}<span>سحب كل الملاحظات (${pullN})</span></button>`}</div>
      ${tt.length > 1 && html`<div class="chips" role="group" aria-label="الأستاذ">${tt.map((p) => html`<button type="button" class="chip" aria-pressed=${p === who ? 'true' : 'false'} onClick=${() => X.go({ whom: p.id, stage: null }, 'same')}>${p.name}${bdg(mineN(all.filter((x) => x.s === s && x.p === p)))}</button>`)}</div>`}
      ${s && !tt.length && html`<div class="src wrapy hot"><span class="dot"></span><b class="grow1">لا يوجد أستاذ لهذه المادة بعد.</b><button type="button" class="btn" onClick=${link(s)}>ربطها بأستاذ</button></div>`}
      ${scope.length > 0 && html`<section class="card route" aria-label="حالات الدروس. اضغط على حالة لعرض دروسها">${STN.map((t, i) => html`<button type="button" class=${'stn s' + i + (n[i] ? '' : ' zero')} aria-pressed=${stage === i ? 'true' : 'false'} onClick=${() => X.go({ stage: stage === i ? null : i, free: false, build: false }, 'same')}><span class="cir">${n[i]}</span><b>${t}</b><small class=${i === 1 && ed ? 'late' : ''}>${under[i]}</small></button>`)}</section>`}
      ${stage !== null && html`<div class="row wrapy"><b>المعروض الآن: «${STN[stage]}» فقط.</b><button type="button" class="lnk" onClick=${() => X.go({ stage: null, build: false }, 'same')}>عرض الكل</button></div>`}
      ${s && !s.ix && html`<p class="src">فهرس هذا الكتاب غير مكتمل في الأرشيف، لذلك لا يُعرف عدد الدروس المتبقية.</p>`}
      ${!s && show(0) && (W.S.bad || '').includes('films') && html`<div class="src hot"><span class="xl">${I('sheet')}</span><span><b>تعذّرت قراءة سجل المصوّرين منذ أكثر من ساعتين.</b> <span class="mut">منه يُحسب عدد الدروس الباقية للتصوير لدى كل أستاذ، والعدد هنا بحسب آخر قراءة. تحقّق من أن الملف ما زال مفتوحاً لكل من لديه الرابط.</span></span></div>`}
      ${scope.length > 0 && !blocks.length && !build.length && html`<p class="card pc mut">لا توجد دروس هنا حالياً.</p>`}
      ${nav.build && todo}${blocks.filter((b) => b.me).map(draw)}${!nav.build && todo}${blocks.filter((b) => !b.me).map(draw)}
      ${!s && show(0) && none > 0 && html`<p class="src mut">${'دروس لم تُجهّز ملفاتها بعد: ' + none + '. افتح أي مادة لعرضها.'}</p>`}
    </div>
  </div></main>`;
}

/* أسبوع التصوير، من السبت للخميس (والجمعة بس إذا فيها شي). الأدمن بيدخّل مواعيدو من هون، كل خميس للأسبوع الجاي. ويلي مرق بيبيّن مين حضر ومين اعتذر */
export function Dates(X) {
  const { W, nav } = X, now = sat(W.TODAY), w = nav.week ? sat(nav.week) : W.week, name = W.weekName(w), here = W.weekOf(w), first = {};
  W.people.forEach((p) => { first[p.id] = (W.nextSes(p) || {}).id; });
  const prev = W.weekOf(plus(w, -7)).filter((x) => plus(x.d, 7) >= W.TODAY).length, live = plus(w, 6) >= W.TODAY && W.people.length > 0, to = (week) => () => X.go({ week }, 'same');
  const days = Array.from({ length: 7 }, (_, i) => { const d = plus(w, i); return { d, g: W.day(d), add: live && d >= W.TODAY && i < 6, ses: here.filter((x) => x.d === d) }; }).filter((x) => x.add || x.ses.length);
  /* الموعد بيقول مين وإيمتا. وبأقرب موعد لكل أستاذ: شو معو ملفات معتمدة للتصوير */
  const One = (x) => { const p = W.P[x.t], no = W.sorry(x), a = first[x.t] === x.id ? W.toFilm(p) : null, wait = a && !a.length ? W.statsOf(p, W.idsOf(p)).wait.length : 0; return html`<article class="card se" key=${x.id}>
    <div><button type="button" class="tt big" onClick=${person(X, p)}>${T(p.name)}</button>${x.r && !no && html`<span class="mut nw"> · ${room(x)}</span>`}<div class="row whn"><span class="num">${hours(x)}</span>${no ? html`<span class="tag or">اعتذر</span>` : W.came(x) && html`<span class="tag gr">حضر</span>`}<button type="button" class="ic flat" aria-label=${'تعديل موعد ' + p.name + '، ' + W.dname(x.d)} onClick=${() => X.go({ slot: { id: x.id } })}>${I('edit')}</button></div></div>
    ${x.note && html`<p class="mut">${x.note}</p>`}
    ${a && a.length > 0 && html`<p class="mut">${a.length === 1 ? 'الملف المعتمد للتصوير:' : 'الملفات المعتمدة للتصوير:'}</p><ul>${a.slice(0, 3).map(({ k, l }) => html`<li key=${k}>${Book(nb(l.s), 'sm')}<span class="nm grow start"><button type="button" class="tt" onClick=${open(X, k)}>${T(l.t)}</button><small>${l.s.n} · ${l.s.g}</small></span></li>`)}</ul>${a.length > 3 && html`<p class="mut">و${count(a.length - 3, 'f')} ${a.length === 4 ? 'آخر' : a.length === 5 ? 'آخران' : 'أخرى'}.</p>`}`}
    ${a && !a.length && html`<p class="late">لا ملف معتمد لديه لهذا الموعد.${wait ? ' بانتظار اعتماده: ' + count(wait, 'f') + '.' : ''}</p>`}</article>`; };
  return html`<main class="wrap">
    <div class="bh plus"><h1>مواعيد التصوير</h1>${W.people.length > 0 && html`<button type="button" class="btn" onClick=${addDate(X, { week: live ? w : '' })}>${I('add')}إضافة موعد</button>`}</div>
    <div class="wk"><button type="button" class="ic" aria-label="الأسبوع السابق" onClick=${to(plus(w, -7))}>${I('back')}</button>${Seg([[now, 'هذا الأسبوع'], [plus(now, 7), 'الأسبوع القادم']].map(([d, t]) => ({ t, on: d === w, go: to(d) })), 'الأسبوع')}<button type="button" class="ic" aria-label="الأسبوع التالي" onClick=${to(plus(w, 7))}>${I('go')}</button><b role="status">${W.span(w, plus(w, 5))}</b></div>
    ${!W.people.length && html`<section class="card pc"><p>أنشئ حسابات الأساتذة أولاً، ثم أدخل مواعيدهم هنا.</p><div class="act"><button type="button" class="btn" onClick=${() => X.go({ tab: 'accounts', week: '' })}>الحسابات</button></div></section>`}
    ${live && (here.length ? html`<p class="mut">يصل إلى كل أستاذ إشعار واحد بمواعيده، بعد 20 دقيقة من آخر تعديل عليها.</p>` : html`<div class="src wrapy hot"><span class="dot"></span><span class="grow1"><b>لم تُدخل مواعيد ${name || 'هذا الأسبوع'} بعد.</b> <span class="mut">${prev ? 'انسخ مواعيد الأسبوع الذي قبله ثم عدّل ما تغيّر، أو أضفها واحداً واحداً.' : 'اضغط «إضافة موعد» عند اليوم المطلوب.'}</span></span>${prev > 0 && html`<button type="button" class="btn" onClick=${() => X.act('week_copy', { day: w }, 'نُسخت المواعيد. عدّل ما تغيّر منها.')}>${I('copy')}نسخ الأسبوع السابق (${prev})</button>`}</div>`)}
    ${!live && !days.length && W.people.length > 0 && html`<p class="card pc mut">لا توجد مواعيد تصوير في هذا الأسبوع.</p>`}
    <div class="days">${days.map(({ d, g, add, ses }) => html`<section class="day" key=${d} aria-label=${W.dname(d)}><div class=${'dt' + (g.left ? '' : ' tod')}><span>${g.w}</span><b>${g.d}</b><span>${g.m}</span></div>
      <div class="ses">${ses.map(One)}${add && html`<button type="button" class="addb" aria-label=${'إضافة موعد يوم ' + W.dname(d)} onClick=${addDate(X, { day: d })}>${I('add')}إضافة موعد</button>`}</div></section>`)}</div>
  </main>`;
}

/* موعد جديد: بأستاذ معروف (slot.t)، أو بيوم معروف (slot.day)، أو بأسبوع معروف (slot.week). أو تعديل واحد موجود (slot.id).
   أغلب المواعيد بتتكرّر، فالساعة والاستديو بيتعبّوا لحالهن من آخر موعد للأستاذ */
const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3, 5), clock = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), CLOCK = Array.from({ length: 31 }, (_, i) => clock(420 + i * 30)), oclock = (t) => h12(t) + (t < '12:00' ? ' ص' : ' م');
export function Slot({ X, slot }) {
  const { W } = X, old = W.ses.find((x) => x.id === slot.id), last = (t) => { const z = W.ses.filter((x) => x.t === t && x.a && x.b).pop(); return z && { a: z.a, b: z.b, r: z.r || 1 }; };
  const [f, setF] = useState(old ? { t: old.t, d: old.d, a: old.a || '10:00', b: old.b || '12:00', r: old.r || 0 } : Object.assign({ t: slot.t || '', d: slot.day || '', a: '10:00', b: '12:00', r: 1 }, last(slot.t))), [hand, setHand] = useState(!!old), [msg, setMsg] = useState(''), [sure, setSure] = useState(false), close = () => X.back({ slot: null });
  const set = (o) => { setMsg(''); setSure(false); setF(Object.assign({}, f, o)); }, list = uniq(W.people.concat(old && W.P[old.t] ? [W.P[old.t]] : [])).sort((a, b) => a.name.localeCompare(b.name, 'ar')), days = Array.from({ length: 14 }, (_, i) => plus(sat(old ? old.d : slot.day || slot.week || W.TODAY), i)).filter((d) => d >= W.TODAY || (old && d === old.d));
  const who = (t) => set(Object.assign({ t }, !hand && last(t))), times = (from, v) => uniq(CLOCK.filter((x) => x > from).concat(v)).sort();
  const from = (a) => { setHand(true); set({ a, b: clock(Math.min(mins(a) + mins(f.b) - mins(f.a), 23 * 60)) }); }, same = W.ses.filter((x) => x.d === f.d && x.id !== slot.id && !W.sorry(x) && x.a && x.b && x.a < f.b && x.b > f.a), twice = same.find((x) => x.t === f.t), busy = same.find((x) => f.r && x.r === f.r && x.t !== f.t);
  const warn = twice ? 'لهذا الأستاذ موعد آخر في هذا الوقت، ' + time(twice) + '.' : busy ? 'استديو ' + f.r + ' محجوز في هذا الوقت: ' + (W.P[busy.t] || { name: '' }).name + '، ' + time({ a: busy.a, b: busy.b }) + '.' : '';
  const send = async (v, came, say) => { if (await X.act('session_put', { id: old ? old.id : null, teacher: v.t, day: v.d, start_at: v.a, end_at: v.b, room: v.r || null, came }, say)) close(); };
  const save = () => { if (!f.t || !f.d) { setMsg(f.t ? 'اختر اليوم أولاً.' : 'اختر الأستاذ أولاً.'); return; } send(f, old && W.sorry(old) ? false : null, old ? 'حُفظ التعديل.' : 'أُضيف الموعد.'); }, del = async () => { if (!sure) { setSure(true); return; } if (await X.act('session_delete', { id: old.id }, 'حُذف الموعد.')) close(); };
  const opt = (v) => ([x, n]) => html`<option key=${x} value=${x} selected=${x === v}>${n}</option>`, Choose = (id, t, all, go) => html`<div class="f"><label for=${id}>${t}</label><select id=${id} class="in" onChange=${(e) => go(e.target.value)}>${all}</select></div>`;
  /* الأيام مقسومة على أسبوعين، باسم كل أسبوع */
  const Days = [!f.d && opt('')(['', 'اختر اليوم'])].concat(uniq(days.map(sat)).map((w) => html`<optgroup key=${w} label=${W.weekName(w) || W.span(w, plus(w, 5))}>${days.filter((d) => sat(d) === w).map((d) => opt(f.d)([d, W.dname(d)]))}</optgroup>`));
  return html`<${Dialog} cls="modal slot" label=${old ? 'تعديل الموعد' : 'موعد تصوير جديد'} onClose=${close}>
    <div class="row sp"><h2>${old ? 'تعديل الموعد' : 'موعد تصوير جديد'}</h2><button type="button" class="ic" aria-label="إغلاق" onClick=${close}>${I('x')}</button></div>
    ${Choose('sl-t', 'الأستاذ', (f.t ? [] : [['', 'اختر الأستاذ']]).concat(list.map((p) => [p.id, p.name])).map(opt(f.t)), who)}
    ${Choose('sl-d', 'اليوم', Days, (d) => set({ d }))}
    <div class="pair">${Choose('sl-a', 'من', times('', f.a).filter((x) => x < '22:00').map((x) => opt(f.a)([x, oclock(x)])), from)}${Choose('sl-b', 'إلى', times(f.a, f.b).map((x) => opt(f.b)([x, oclock(x)])), (b) => { setHand(true); set({ b }); })}</div>
    <div class="f"><b>الاستديو</b>${Seg([1, 2].map((r) => ({ t: 'استديو ' + r, on: f.r === r, go: () => { setHand(true); set({ r }); } })), 'الاستديو')}</div>
    ${warn && html`<p class="late" role="status">${warn}</p>`}
    <div class="act"><button type="button" class="btn grow2" onClick=${save}>${old ? 'حفظ التعديل' : 'حفظ الموعد'}</button></div>
    <p role="alert" class="late">${msg}</p>
    ${old && html`<div class="danger row sp wrapy"><button type="button" class="lnk blu" onClick=${() => send({ t: old.t, d: old.d, a: old.a, b: old.b, r: old.r }, W.sorry(old) ? null : false, W.sorry(old) ? 'أُلغي الاعتذار.' : 'سُجّل الاعتذار.')}>${W.sorry(old) ? 'إلغاء الاعتذار' : 'تسجيل اعتذار الأستاذ'}</button><button type="button" class="lnk" onClick=${del}>${sure ? 'تأكيد حذف الموعد' : 'حذف الموعد'}</button></div>`}
  <//>`;
}

const pass = () => { const r = (s, n) => Array.from(crypto.getRandomValues(new Uint32Array(n)), (x) => s[x % s.length]).join(''); return r('bdfhkmnrst', 1) + r('aeou', 1) + r('bdfhkmnrst', 1) + r('23456789', 1) + '-' + r('bdfhkmnrst', 1) + r('aeou', 1) + r('bdfhkmnrst', 1) + '-' + r('23456789', 3); };
/* بتروح مع بيانات الدخول: التطبيق أول، وكيف بيبعت ملاحظاتو */
/* أسماء مكتوبة بسجل المصوّرين وما إلها حساب بنفس الاسم. الموقع بيعرف منو مين حضر، وكم درس بقي لكل أستاذ */
function Names({ X }) {
  const { W } = X, all = W.S.names || [], free = all.filter((n) => !n.t).length; if (!all.length) return null;
  return html`<details class="card pc dtl"><summary>أسماء في سجل المصوّرين بلا حساب (${free})</summary>
    <p class="mut">يقرأ الموقع سجل المصوّرين ليعرف كم درساً جاهزاً بقي لدى كل أستاذ، ويربط الاسم بالحساب تلقائياً. إذا كُتب اسم أحد أساتذتك هناك بشكل مختلف، فاختر حسابه مرة واحدة.</p>
    <div class="ul">${all.slice().sort((a, b) => !!b.t - !!a.t).map((n) => html`<div class="lr wrapy" key=${n.k}><span class="nm grow1"><b>${T(n.w)}</b></span>
      <select class="in pk" aria-label=${'حساب ' + n.w} onChange=${(e) => X.act('name_set', { name: n.k, teacher: e.target.value || null }, e.target.value ? 'رُبط الاسم بالحساب.' : 'أُلغي الربط.')}><option value="" selected=${!n.t}>بلا حساب</option>${W.people.map((p) => html`<option value=${p.id} selected=${n.t === p.id}>${p.name}</option>`)}</select></div>`)}</div></details>`;
}
export function Accounts(X) {
  const { W, nav } = X, free = (W.S.names || []).filter((n) => !n.t), [f, setF] = useState({ n: '', u: '', p: pass() }), [msg, setMsg] = useState(''), [pw, setPw] = useState(null), [made, setMade] = useState(null), [sure, setSure] = useState('');
  /* كلمات سر الأساتذة: بتنطلب لحالها وبتضل بهالصفحة بس، وما بتنحفظ على الجهاز مع باقي الحالة. null لسا ما وصلت، false ما قدرنا نجيبها */
  const load = () => X.call('passwords').then(setPw, () => setPw((o) => o || false)); useEffect(() => { load(); }, [W]);
  /* «تأكيد …» بيرجع لحالو إذا ما انكبس. والموقوفين بآخر القائمة، بس يلي انوقف هلأ بيضل مكانو لحد ما تنفتح الصفحة من جديد */
  useEffect(() => { if (!sure) return; const t = setTimeout(() => setSure(''), 8000); return () => clearTimeout(t); }, [sure]); const low = useRef(null); if (!low.current) low.current = new Set(W.S.people.filter((p) => p.on === false).map((p) => p.id));
  const ed = nav.edit ? W.S.people.find((p) => p.id === nav.edit) : null, picks = nav.picks || [], sec = (W.secs.find((x) => x[0] === nav.asec) || W.secs[0] || [''])[0], shown = W.all.filter((x) => x.sec === sec), set = (o) => { setMsg(''); setMade(null); setF(Object.assign({}, f, o)); };
  const byG = (ids) => uniq(ids.filter((k) => W.SUB[k]).map((k) => W.SUB[k].g)).map((g) => ids.filter((k) => W.SUB[k] && W.SUB[k].g === g).map((k) => W.SUB[k].n).join('، ') + ' · ' + g).join('، ') || (ids.length ? 'مواد مخفية حالياً (البكالوريا)' : 'بلا مواد');
  const top = () => { const e = document.getElementById('acc'); if (e && e.getBoundingClientRect().top < 0) e.scrollIntoView({ behavior: 'smooth' }); };
  const save = async () => {
    if (ed) { if (!picks.length) { setMsg('اختر مادة واحدة على الأقل.'); return; } if (await X.act('subjects_set', { teacher: ed.id, subjects: picks }, 'حُفظت مواد ' + ed.name + '.')) X.go({ edit: '', picks: [] }, 'same'); return; }
    const n = f.n.trim(), u = f.u.trim().toLowerCase(), p = f.p.trim();
    if (!n || !u || !p || !picks.length) { setMsg('أدخل الاسم واسم المستخدم وكلمة المرور، واختر مادة واحدة على الأقل.'); return; }
    if (!/^[a-z0-9][a-z0-9._-]{2,30}$/.test(u)) { setMsg('يُكتب اسم المستخدم بالإنكليزية من دون فراغات، ولا يقل عن 3 أحرف.'); return; }
    if (p.length < 8) { setMsg('يجب ألا تقل كلمة المرور عن 8 أحرف.'); return; }
    if (W.S.people.some((x) => x.username === u)) { setMsg('اسم المستخدم مستعمل. اختر اسماً آخر.'); return; }
    const S = await X.act('person_new', { name: n, username: u, password: p, subjects: picks }); if (!S) return;
    setPw((o) => Object.assign({}, o, { [S.id]: p })); setF({ n: '', u: '', p: pass() }); setMade({ id: S.id, username: u }); setMsg('أُنشئ حساب ' + n + '. أرسل إليه الرابط وكلمة المرور:'); X.go({ picks: [] }, 'same');
  };
  const reset = async (p) => { if (sure !== 'pw' + p.id) { setSure('pw' + p.id); return; } setSure(''); const x = pass(); if (await X.act('person_password', { id: p.id, password: x }, 'أُنشئت كلمة مرور جديدة. أرسلها إلى الأستاذ.')) setPw((o) => Object.assign({}, o, { [p.id]: x })); };
  const send = async (p) => { X.say(await copy(letter(X.home, p.username, pw[p.id])) ? 'نُسخت بيانات الدخول. أرسلها إلى الأستاذ.' : 'تعذّر النسخ. انسخها يدوياً.'); };
  /* كلمة السر لحالها، بلا ولا حرف معها: صعب عالأستاذ ينسخها من جوّا الرسالة (طلب الأدمن 31/12/2026) */
  const only = async (p) => { X.say(await copy(pw[p.id]) ? 'نُسخت كلمة المرور وحدها. أرسلها في رسالة منفصلة.' : 'تعذّر النسخ. انسخها يدوياً.'); };
  const stop = async (p, value) => { if (!value && sure !== p.id) { setSure(p.id); return; } setSure(''); if (await X.act('person_on', { teacher: p.id, value }, value ? 'أُعيد تفعيل الحساب.' : 'أُوقف الحساب، وبياناته كلها محفوظة.') && nav.edit === p.id) X.go({ edit: '', picks: [] }, 'same'); };
  const secret = (p) => (pw === null ? html`<span class="cred mut">كلمة المرور: …</span>` : pw === false ? html`<span class="cred mut">تعذّر تحميل كلمة المرور. <button type="button" class="lnk" onClick=${load}>إعادة المحاولة</button></span>`
    : html`<span class="cred">${pw[p.id] ? html`كلمة المرور <span class="tag ltr">${pw[p.id]}</span>${sure !== 'pw' + p.id && html`<button type="button" class="lnk" aria-label=${'نسخ كلمة المرور: ' + p.name} onClick=${() => only(p)}>${I('copy')}نسخ</button>`}` : html`<span class="mut">كلمة المرور غير محفوظة.</span>`}<button type="button" class="lnk" aria-label=${(sure === 'pw' + p.id ? 'تأكيد التغيير' : pw[p.id] ? 'تغيير' : 'إنشاء كلمة جديدة') + ': كلمة مرور ' + p.name} onClick=${() => reset(p)}>${sure === 'pw' + p.id ? 'تأكيد التغيير' : pw[p.id] ? 'تغيير' : 'إنشاء كلمة جديدة'}</button></span>`);
  const Row = (p) => { const on = p.on !== false, s = sure === p.id; return html`<div class="lr two2 ac" key=${p.id}>
    <div class="row sp"><b class="big">${T(p.name)} <span class="mut ltr un">${p.username}</span></b>${on ? html`<button type="button" class=${'lnk nw' + (s ? ' red' : '')} aria-label=${(s ? 'تأكيد الإيقاف: ' : 'إيقاف الحساب: ') + p.name} onClick=${() => stop(p, false)}>${s ? 'تأكيد الإيقاف' : 'إيقاف الحساب'}</button>` : html`<span class="tag gy">موقوف</span>`}</div>
    <div class="row wrapy sp"><span class="nm acn">${on && secret(p)}<small>${byG(p.subjects.map((x) => x.s))}</small>${!on ? html`<small>لا يستطيع الدخول الآن، وبياناته كلها محفوظة.</small>` : typeof p.phone === 'boolean' && html`<small class=${p.phone ? '' : 'late'}>${p.phone ? 'التطبيق مفعّل على هاتفه' : NOAPP}</small>`}</span>
      <div class="act">${on ? html`${pw && pw[p.id] && html`<button type="button" class="btn gh" aria-label=${'نسخ بيانات الدخول: ' + p.name} onClick=${() => send(p)}>${I('copy')}نسخ بيانات الدخول</button>`}<button type="button" class="btn gh" aria-label=${'تعديل مواد ' + p.name} onClick=${() => { setMsg(''); setMade(null); X.go({ edit: p.id, picks: p.subjects.map((x) => x.s), asec: (p.subjects.map((x) => W.SUB[x.s]).find(Boolean) || {}).sec }, 'same'); setTimeout(top, 30); }}>المواد</button>`
        : html`<button type="button" class="btn gh" aria-label=${'إعادة التفعيل: ' + p.name} onClick=${() => stop(p, true)}>إعادة التفعيل</button><button type="button" class="btn gh red" aria-label=${'حذف الحساب: ' + p.name} onClick=${() => X.go({ gone: p.id })}>حذف الحساب</button>`}</div></div></div>`; };
  return html`<main class="wrap"><h1>الحسابات</h1><div class="cols acc">
    <section class="card form" id="acc"><h2>${ed ? 'مواد ' + ed.name : 'حساب جديد لأستاذ'}</h2>
      ${!ed && html`<div class="f"><label for="an">الاسم</label><input id="an" class="in" type="text" autocomplete="off" placeholder="أ. ..." maxlength="60" list=${free.length ? 'wh' : undefined} value=${f.n} onInput=${(e) => set({ n: e.target.value })} />${free.length > 0 && html`<datalist id="wh">${free.map((n) => html`<option value=${n.w}></option>`)}</datalist><small class="mut">اكتبه كما يُكتب في سجل المصوّرين، ليعرف الموقع كم درساً جاهزاً بقي لديه.</small>`}</div>
      <div class="f"><label for="au">اسم المستخدم</label><input id="au" class="in ltr" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="name.lastname" value=${f.u} onInput=${(e) => set({ u: e.target.value })} /></div>
      <div class="f"><label for="ap">كلمة المرور</label><div class="row"><input id="ap" class="in ltr" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" value=${f.p} onInput=${(e) => set({ p: e.target.value })} /><button type="button" class="btn gh" onClick=${() => set({ p: pass() })}>توليد أخرى</button></div></div>`}
      <div class="f" role="group" aria-label="المواد"><b>المواد</b>${W.secs.length > 1 && Seg(W.secs.map((x) => ({ t: x[1], on: sec === x[0], go: () => X.go({ asec: x[0] }, 'same') })), 'القسم')}
        ${uniq(shown.map((x) => x.g)).map((g) => html`<div class="picks"><span class="mut">${g}</span><div class="chips">${shown.filter((x) => x.g === g).map((x) => { const on = picks.includes(x.id); return html`<button type="button" class="chip small" key=${x.id} aria-pressed=${on ? 'true' : 'false'} onClick=${() => { setMsg(''); setMade(null); X.go({ picks: on ? picks.filter((y) => y !== x.id) : picks.concat([x.id]) }, 'same'); }}>${Book(nb(x), 'sm')}${x.n}</button>`; })}</div></div>`)}</div>
      <div class="act"><button type="button" class="btn grow2" onClick=${save}>${ed ? 'حفظ المواد' : 'إنشاء الحساب'}</button>${ed && html`<button type="button" class="btn gh" onClick=${() => X.go({ edit: '', picks: [] }, 'same')}>إلغاء</button>`}</div>
      <p role="status" class="mut">${msg || (picks.length ? 'المواد المختارة: ' + byG(picks) + '.' + (ed ? '' : ' إذا كان للأستاذ حساب، فاضغط «المواد» بجانب اسمه.') : 'لا يرى الأستاذ إلا دروس موادّه.')}</p>
      ${made && html`<div class="act"><button type="button" class="btn" onClick=${() => send(made)}>${I('copy')}نسخ بيانات الدخول</button><button type="button" class="btn gh" onClick=${() => only(made)}>${I('copy')}نسخ كلمة المرور</button></div>`}
    </section>
    <section class="blk"><div><h2>كل الحسابات</h2>${W.S.people.length > 0 && html`<p class="mut">تظهر كلمات المرور لك وحدك.</p>`}</div>
      ${!W.S.people.length && html`<p class="card pc mut">لا توجد حسابات بعد.</p>`}
      ${W.S.people.length > 0 && html`<div class="card ul">${W.S.people.slice().sort((a, b) => (made && (b.id === made.id) - (a.id === made.id)) || low.current.has(a.id) - low.current.has(b.id)).map(Row)}</div>`}
      <div class="src wrapy"><span class="grow1"><b>التعديل التلقائي: ${W.S.auto ? 'يعمل' : 'متوقف'}</b><br /><span class="mut">${W.S.auto ? 'يعدّل كلود الدروس وفق ملاحظات الأساتذة فور إرسالها، ويسألك هنا عن أي ملاحظة تحتاج إلى تأكيدك.' : 'تنتظر ملاحظات الأساتذة حتى تسحبها وتعطيها لكلود.'}</span></span><button type="button" class="btn gh" onClick=${() => X.act('auto_set', { value: !W.S.auto }, W.S.auto ? 'أُوقف التعديل التلقائي.' : 'بدأ التعديل التلقائي.')}>${W.S.auto ? 'إيقاف' : 'تشغيل'}</button></div>
      <div class="src wrapy"><span class="grow1"><b>نسخة احتياطية</b><br /><span class="mut">ملف إكسل يضم كل الحسابات والاعتمادات والملاحظات والمواعيد. نزّله من حين إلى آخر.</span></span><button type="button" class="btn gh" onClick=${() => backup(W)}>${I('save')}تنزيل نسخة</button></div>
      <${Names} X=${X} />
    </section>
  </div></main>`;
}

/* حذف حساب موقوف: شو بيروح معو بالأرقام، وبعدها كبسة وحدة. ما في رجعة، لهيك السؤال بنافذة لحالو */
export function Gone({ X, id }) {
  const { S } = X.W, p = S.people.find((x) => x.id === id), close = () => X.back({ gone: '' }), n = (a, c) => { const k = a.filter((x) => x.t === id).length; return k ? [count(k, c)] : []; };
  const has = [...n(S.work.filter((x) => x.ok), 'a'), ...n(S.notes, 'n'), ...n(S.sessions, 'm')];
  return html`<${Dialog} cls="modal gone" label=${'حذف حساب ' + p.name} onClose=${close}>
    <h2>حذف حساب ${T(p.name)}؟</h2>
    <p>${has.length ? html`يُحذف الحساب وكل ما يخصه: ${has.map((x, i) => html`${i > 0 && ' '}<span class="nw">${i > 0 && 'و'}${x}</span>`)}.` : 'يُحذف الحساب نهائياً. ليس فيه اعتمادات ولا ملاحظات ولا مواعيد.'}</p>
    <p><b>لا يمكن التراجع عن الحذف.</b> أما ملفات الدروس في الأرشيف فلا تتأثر.</p>
    <div class="act"><button type="button" class="btn red" onClick=${async () => { if (await X.act('person_delete', { teacher: id }, 'حُذف حساب ' + p.name + '.')) close(); }}>حذف الحساب نهائياً</button><button type="button" class="btn gh" onClick=${close}>إلغاء</button></div>
  <//>`;
}

/* ملاحظة ممكن يكون فيها مشكلة: كلود بيسأل قبل ما يعدّل، والأدمن بيأكّد من الموقع نفسو (ومن الموبايل، بلا حساب كلود). بيختار جواب أو بيكتب غيرو، وجوابو بيشغّل كلود من جديد.
   asks: [{n الشريحة، q السؤال، o الخيارات، nt ملاحظة الأستاذ عليها}] */
function Reply({ X, who, asks, url, note, chat }) {
  const [a, setA] = useState({}), jump = useRef(false), at = (i) => a[i] || {}, set = (i, p) => setA(Object.assign({}, a, { [i]: Object.assign({}, a[i], p) }));
  const val = (q, i) => ((q.o.length && at(i).o !== -1 ? q.o[at(i).o] : at(i).x) || '').trim(), many = asks.length > 1;
  const opt = (i, j, t) => html`<label class=${'opt' + (at(i).o === j ? ' on' : '')}><input type="radio" name=${'qa' + i} checked=${at(i).o === j} onChange=${() => { jump.current = j < 0; set(i, { o: j }); }} /><span dir="auto">${t}</span></label>`;
  return html`<section class="qa" aria-label="سؤال من كلود">
    <h3>${many ? 'أسئلة من كلود قبل التعديل' : 'سؤال من كلود قبل التعديل'}</h3>
    ${asks.map((q, i) => html`<div class="q1" key=${i}>
      ${q.nt.length ? html`<span class="mut">ملاحظة الأستاذ:</span>${q.nt.map(note)}` : q.n > 0 && html`<a class="lnk" href=${url + '#' + q.n} target="_blank" rel="noopener">${X.W.slot(q)}</a>`}
      <p id=${'qa' + i} dir="auto"><b>${q.q}</b></p>
      ${q.o.length > 0 && html`<div class="opts" role="radiogroup" aria-labelledby=${'qa' + i}>${q.o.map((t, j) => opt(i, j, t))}${opt(i, -1, 'جواب آخر')}</div>`}
      ${(!q.o.length || at(i).o === -1) && html`<textarea class="in" rows="2" maxlength="1000" aria-label="جوابك" placeholder="اكتب جوابك" value=${at(i).x || ''} onInput=${(e) => set(i, { x: e.target.value })} ref=${(e) => { if (e && jump.current) { jump.current = false; e.focus(); } }}></textarea>`}</div>`)}
    <button type="button" class="btn or" disabled=${!asks.every(val)} onClick=${() => X.act('auto_answer', Object.assign({ answers: asks.map((q, i) => ({ q: q.q, a: val(q, i) })) }, who), 'وصل جوابك إلى كلود.')}>${many ? 'تأكيد الأجوبة' : 'تأكيد الجواب'}</button>
    <p class="mut">يعدّل كلود الملف وفق جوابك، ولا يصل إلى الأستاذ إشعار قبل نشر التعديل.</p>${chat}</section>`;
}
/* تسكير الملاحظات بلا تعديل (شكر مثلاً، أو طلب ما رح ينعمل): الأستاذ بيوصلو إنو الملف بقي متل ما هو، مو إنو تعدّل */
function Keep({ X, ids }) {
  const [sure, setSure] = useState(false); if (!sure) return html`<button type="button" class="lnk" onClick=${() => setSure(true)}>إغلاق بلا تعديل</button>`;
  return html`<div class="keep"><p>يبقى الملف كما هو، ويصل ذلك إلى الأستاذ.</p><div class="act"><button type="button" class="btn gh" onClick=${() => X.act('notes_kept', { ids }, 'أصبح الملف بانتظار اعتماد الأستاذ.')}>تأكيد الإغلاق</button><button type="button" class="lnk" onClick=${() => setSure(false)}>إلغاء</button></div></div>`;
}

/* بطاقة الدرس عند الأدمن: الملف وملاحظاتو، والاعتماد. «تعدّل» ما بتنقال للأستاذ إلا إذا نزلت نسخة جديدة بعد ملاحظاتو (nv)، والسيرفر بيرفضها غير هيك */
export function Card({ X, k }) {
  const { W } = X, q = W.parts(k), close = () => X.back({ card: '' }); if (!q.l || !q.p) return null;
  const g = W.where(k), nt = W.openOf(k).slice().sort(W.byslide), done = W.notesOf(k).filter((n) => n.fixed).sort(W.byslide), ok = W.okOf(k), url = X.fileUrl(W.fileOf(k)), v = (i) => 'vs ' + (i < g.s ? 'p' : i === g.s ? 'c ' + g.c : ''), ids = nt.map((n) => n.id), who = { teacher: q.p.id, lesson: q.l.id };
  const out = nt.every((n) => n.pulled), job = W.jobOf(k), s = job ? job.s : '', busy = W.busy(k), nv = busy ? [] : nt.filter((n) => n.nv).map((n) => n.id), asks = ((s === 'ask' && job.asks) || []).map((q, i, all) => Object.assign({ nt: all.findIndex((x) => x.n === q.n) === i ? nt.filter((n) => n.n === q.n) : [] }, q));
  const Note = (n) => html`<div class=${'nt' + (n.kept ? ' ok kept' : n.fixed ? ' ok' : '')} key=${n.id}><b>${n.n ? html`<a href=${url + '#' + n.n} target="_blank" rel="noopener">${W.slot(n)}</a>` : W.slot(n)}${n.kept ? ' · بلا تعديل' : n.fixed ? ' · عُدّلت' : ''}</b>${n.h && html`<small class="mut">${T(n.h)}</small>`}${n.x ? html`<span class="body" dir="auto">${n.x}</span>` : html`<span class="mut">ملاحظة بلا نص، والمطلوب مرسوم على الصورة.</span>`}${Pics(X, n.p)}</div>`;
  /* بالموبايل بلا رابط المحادثة: ما في حساب كلود عليه */
  const chat = job && job.url && !X.phone && html`<a class="lnk" href=${job.url} target="_blank" rel="noopener">محادثة كلود</a>`;
  const line = s === 'run' ? 'يعدّل كلود الملف الآن. عند رفع النسخة الجديدة يصل إشعار إلى الأستاذ تلقائياً.' : s === 'wait' ? job.say || 'يبدأ كلود بالتعديل خلال دقائق.' : nv.length ? 'نُشرت نسخة جديدة من الملف بعد هذه الملاحظات. هل عُدّل الملف وفقها؟' : job ? (s === 'ask' ? 'سؤال من كلود: ' : 'لم يكتمل التعديل: ') + job.say : out ? 'سُحبت الملاحظات. عند رفع النسخة الجديدة يصل إشعار إلى الأستاذ تلقائياً.' : '';
  const steps = nt.length > 0 && !asks.length && html`${line && html`<p class=${busy || (!job && out && !nv.length) ? 'mut' : 'late'} role="status">${line}</p>`}<div class="act">
    ${nv.length > 0 && html`<button type="button" class="btn or" onClick=${() => X.act('notes_fixed', { ids: nv }, 'أصبح الملف بانتظار اعتماد الأستاذ.')}>نعم، عُدّل الملف</button>`}
    ${s === 'stop' && html`<button type="button" class=${nv.length ? 'btn gh' : 'btn or'} onClick=${() => X.act('auto_again', who, 'أُعيد إرسال الملاحظات إلى كلود.')}>إعادة المحاولة</button>`}
    ${!job && html`<button type="button" class=${out || nv.length ? 'btn gh' : 'btn or'} onClick=${() => X.go({ pull: [k] })}>${I('copy')}${out ? 'سحبها من جديد' : 'سحب الملاحظات'}</button>`}
    ${chat}${!busy && html`<${Keep} X=${X} ids=${ids} />`}</div>`;
  return html`<${Dialog} cls="drawer" label=${'بطاقة درس ' + q.l.t} onClose=${close}>
    <div class="dh"><div><h2>${T(q.l.t)}</h2><span class="row mut gap8">${Book(nb(q.l.s), 'sm')}${q.l.s.n} · ${q.p.name}</span></div><button type="button" class="ic" aria-label="إغلاق" onClick=${close}>${I('x')}</button></div>
    <div class=${'now ' + g.c}><b>${g.t}</b>${W.extra(g) && html`<span>${W.extra(g)}</span>`}</div>
    ${asks.length > 0 && html`<${Reply} key=${asks.map((x) => x.q).join('|')} X=${X} who=${who} asks=${asks} url=${url} note=${Note} chat=${chat} />`}
    <ol class="vr">
      <li class=${v(1)}><i>${I('ok')}</i><h3>${STN[1]}</h3><p>الملف في الأرشيف (${count(W.fileOf(k).slides, 'p')}). <a class="lnk in1" href=${url} target="_blank" rel="noopener">فتح الملف</a></p>
        ${W.copyId(k) && html`<p class="mut">لهذا الأستاذ نسخة خاصة، فلا تغيّر ملاحظاته ملف الأستاذ الآخر.</p>`}
        ${job && steps}${nt.filter((n) => !asks.some((x) => x.n === n.n)).concat(done).map(Note)}${!job && steps}</li>
      <li class=${v(2)}><i>${I('ok')}</i><h3>${STN[2]}</h3><p>${nt.length ? 'أرسل الأستاذ ' + obl(count(nt.length, 'n')) + '، ويعتمد الملف بعد التعديل.' : ok ? 'اعتمده الأستاذ يوم ' + W.dname(ok) + '.' : 'لم يعتمده الأستاذ بعد.'}</p></li>
    </ol><//>`;
}

/* نص الملاحظات لكلود */
export function Pull({ X, ks }) {
  const { W } = X, live = ks.filter((k) => W.parts(k).l && W.openOf(k).length), box = useRef(null), [st, setSt] = useState(0), [text] = useState(() => (live.length ? W.pullText(live) : ''));
  const close = () => X.back({ pull: null }), doCopy = async () => setSt(await copy(text, box.current) ? 1 : 2);
  /* من هون الموقع بيصير ناطر النسخة الجديدة، وبيخبّر الأستاذ لحالو أول ما تنزل */
  useEffect(() => { if (!text) { close(); return; } doCopy(); X.save('notes_pulled', { list: live.map(W.pulled) }); }, []);
  return html`<${Dialog} cls="modal" label="الملاحظات جاهزة لكلود" onClose=${close}>
    <div class="row sp"><h2>الملاحظات جاهزة لكلود</h2><button type="button" class="ic" aria-label="إغلاق" onClick=${close}>${I('x')}</button></div>
    <p role="status">${st === 2 ? 'النص محدّد. انسخه من لوحة المفاتيح.' : st === 1 ? 'نُسخ النص. الصقه في محادثة كلود.' : 'انسخ النص والصقه في محادثة كلود.'} عند رفع النسخة الجديدة يصل إشعار إلى ${live.length === 1 ? 'الأستاذ' : 'الأساتذة'} تلقائياً.</p>
    <textarea class="in ro" aria-label="نص الملاحظات" readonly rows=${Math.min(X.phone ? 16 : 15, text.split('\n').length + 3)} value=${text} ref=${box}></textarea>
    <div class="act"><button type="button" class="btn" onClick=${doCopy}>${I('copy')}نسخ النص</button></div><//>`;
}
