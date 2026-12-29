/* شاشات الأدمن: الأساتذة، صفحة الأستاذ، الدروس، المواعيد، الحسابات، وبطاقة الدرس وسحب الملاحظات */
import { html, useEffect, useRef, useState } from './lib.js';
import { I, T, St, Book, Bar, Seg, Track, Dialog, copy, count } from './ui.js';
import { cnt, obl, C, time } from './words.js';
import { nb, uniq, STN, SECS } from './model.js';
import { Setup, PushLine } from './device.js';
import { backup } from './backup.js';

const kindN = (X, k) => X.W.cells().filter((x) => x.g.k === k);
export const mineN = (cells) => cells.filter((x) => x.g.k === 'edit' || x.g.k === 'review').length;
const person = (X, p) => () => X.go({ tab: 'people', person: p.id, card: '', pull: null, stage: null, ex: undefined });
const open = (X, k) => () => X.go({ card: k });
const gname = (s) => s.n + (s.sec === 'trans' ? ' (' + s.g + ')' : '');

/* سطر درس: وين واقف، ومن إيمتا، والزر المناسب */
function rowOf(X, k, o) {
  const { W, phone } = X, q = W.parts(k), g = W.where(k), off = !(q.l.ready && q.p);
  const a = g.k === 'edit' ? [phone ? 'سحب' : 'سحب الملاحظات', 'btn', () => X.go({ pull: [k] })] : g.k === 'review' ? [phone ? 'تدقيق' : 'تدقيق الفيديو', 'btn', open(X, k)] : !off ? ['فتح', 'btn gh', open(X, k)] : ['', '', null];
  return Object.assign({ k: W.track(g), t: q.l.t, off, go: off ? undefined : open(X, k), ta: 'المرحلة الحالية: ' + STN[g.s], cls: g.c, st: g.t, x: W.extra(g), xc: W.late(g) || g.bad ? 'late' : 'mut', act: a[0], ac: a[1], do: a[2], aa: a[0] + ': ' + q.l.t }, o);
}

export function People(X) {
  const { W, phone } = X, ed = kindN(X, 'edit'), rv = kindN(X, 'review'), fs = uniq(kindN(X, 'free').map((x) => x.s.id)), one = (n) => n === 1;
  const todo = [
    [ed.length, one(ed.length) ? 'درس فيه ملاحظات للتعديل' : 'دروس فيها ملاحظات للتعديل', { stage: ed.every((x) => x.g.s === 0) ? 0 : null, free: false }],
    [rv.length, one(rv.length) ? 'درس مصوّر بانتظار تدقيقك' : 'دروس مصوّرة بانتظار تدقيقك', { stage: 3, free: false }],
    [W.people.length ? fs.length : 0, one(fs.length) ? 'مادة ملفاتها جاهزة بلا أستاذ' : 'مواد ملفاتها جاهزة بلا أستاذ', { stage: 1, free: true }]
  ].filter((x) => x[0]);
  const rows = W.people.map((p) => {
    const ids = W.idsOf(p), s = W.statsOf(p, ids), d = p.subjects.filter((x) => x.due && W.SUB[x.s] && W.statsOf(p, [x.s]).left).map((x) => x.due).sort()[0] || '', u = W.due(d), c = W.sorryN(p);
    return { p, s, subs: ids.map((id) => gname(W.SUB[id])).join('، ') || 'بلا مواد', wait: s.wait.length ? count(s.wait.length, 'f') : '—', due: d ? W.full(d) : 'غير محدّد', dueIn: u[0], dc: u[1], sorry: c || '—', line: [s.wait.length ? 'بانتظار اعتماده: ' + count(s.wait.length, 'f') : '', c ? 'اعتذر ' + cnt(c, C.x) : ''].filter(Boolean).join(' · ') || 'لا ملفات بانتظار اعتماده', go: person(X, p) };
  });
  return html`<main class="wrap">
    <${Setup} X=${X} />
    <div class="bh"><h1>الأساتذة</h1>${rows.length > 0 && html`<span class="mut">${count(rows.length, 't')}</span>`}</div>
    ${todo.length > 0 && html`<section class="blk" aria-label="بانتظارك"><div class="bh"><span class="dot"></span><h2>بانتظارك</h2></div>
      <div class="todo">${todo.map((x) => html`<button type="button" class="tk" onClick=${() => X.go(Object.assign({ tab: 'lessons', sub: '', whom: '' }, x[2]))}><span class="n">${x[0]}</span><span>${x[1]}</span>${I('go')}</button>`)}</div></section>`}
    ${!rows.length && html`<section class="card pc"><h2>لا يوجد أساتذة بعد</h2><p>أنشئ حساباً لأول أستاذ واربطه بموادّه، وسيظهر هنا تلقائياً.</p><div class="act"><button type="button" class="btn" onClick=${() => X.go({ tab: 'accounts' })}>إنشاء أول حساب</button></div></section>`}
    ${rows.length > 0 && !phone && html`<table class="t">
      <thead><tr><th scope="col" style="width:25%">الأستاذ</th><th scope="col" style="width:26%">التقدّم</th><th scope="col" style="width:13%">بانتظار اعتماده</th><th scope="col" style="width:17%">الموعد النهائي</th><th scope="col" style="width:9%">الاعتذارات</th><th scope="col" style="width:10%"></th></tr></thead>
      <tbody>${rows.map((r) => html`<tr key=${r.p.id}>
        <th scope="row"><span class="nm"><button type="button" class="tt big" onClick=${r.go}>${T(r.p.name)}</button><small>${r.subs}</small></span></th>
        <td><div class="nm gap">${Bar(r.s)}<span class="sub">${r.s.bar}</span></div></td>
        <td><span class=${r.s.wait.length ? 'st wait' : 'mut'}>${r.wait}</span></td>
        <td><span class="nm"><b>${r.due}</b><small class=${r.dc}>${r.dueIn}</small></span></td><td>${r.sorry}</td>
        <td class="end"><button type="button" class="btn gh" onClick=${r.go} aria-label=${'فتح صفحة ' + r.p.name}>فتح</button></td></tr>`)}</tbody></table>`}
    ${rows.length > 0 && phone && html`<div class="col near2">${rows.map((r) => html`<article class="card pc" key=${r.p.id}>
      <div class="row sp"><span class="nm"><b class="big">${T(r.p.name)}</b><small>${r.subs}</small></span><button type="button" class="btn gh" onClick=${r.go} aria-label=${'فتح صفحة ' + r.p.name}>فتح</button></div>
      ${Bar(r.s)}<p>${r.s.bar}</p><p class="mut">${r.line}${r.dueIn && html` · <span class=${r.dc + ' nw'}>${r.dueIn}</span>`}</p></article>`)}</div>`}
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
  const ids = W.idsOf(p), s = W.statsOf(p, ids), log = W.sesOf(p).filter(W.past).reverse(), nx = W.nextSes(p), c = W.sorryN(p), ex = nav.ex === undefined ? ids[0] : nav.ex, vids = (x) => x.ls.reduce((q, l) => q + (l.v || 0), 0);
  const came = (x) => (x.came === false ? ['اعتذر', 'tag or'] : x.came ? ['حضر', 'tag gr'] : ['لم يُسجَّل', 'tag no']);
  const names = (x) => x.ls.filter((l) => W.LES[l.l]).map((l) => html`<span>${T(W.LES[l.l].t)}${l.v > 1 ? ' (' + cnt(l.v, C.v) + ')' : ''} ${l.p === 1 && html`<span class="tag">جزء منه</span>`}</span>`);
  const facts = [[phone ? 'المصوّرة' : 'الدروس المصوّرة', s.f], ['المتبقية', s.left], ['الفيديوهات', log.reduce((q, x) => q + vids(x), 0)], ['الاعتذارات', c, c ? 'late' : '']];
  return html`<main class="wrap">
    <div><button type="button" class="lnk" onClick=${() => X.back({ person: '' })}>${I('back')}كل الأساتذة</button></div>
    <div class="bh wide"><div class="nm"><h1>${T(p.name)}</h1><span class="mut">${nx ? 'الموعد القادم: ' + W.dname(nx.d) + '، ' + time(nx) : 'لا يوجد موعد قادم'}</span></div>
      <dl class="facts">${facts.map((x) => html`<div><dt>${x[0]}</dt><dd class=${x[2] || ''}>${x[1]}</dd></div>`)}</dl></div>
    ${!ids.length && html`<p class="card pc">لا توجد مواد لهذا الأستاذ. أضفها من صفحة «الحسابات».</p>`}
    <div class="cols">${ids.map((id) => {
      const q = W.SUB[id], z = W.statsOf(p, [id]), d = W.link(p, id).due || '', u = W.due(d), on = ex === id;
      return html`<section class="card subj" key=${id}><div class="pad">
        <div class="row">${Book(nb(q), 'big')}<div class="nm"><h2>${q.n}</h2><small>${q.g}</small></div></div>${Bar(z)}<p>${z.bar}</p>
        <div class="row wrapy"><label for=${'due-' + id}><b>الموعد النهائي</b></label><${Due} X=${X} p=${p} id=${id} value=${d} /><span class=${u[1] || 'mut'}>${z.left ? u[0] : ''}</span></div>
        <div><button type="button" class="lnk" onClick=${() => X.go({ ex: on ? '' : id }, 'same')} aria-expanded=${on ? 'true' : 'false'}>${on ? 'إخفاء الدروس' : 'عرض الدروس'}</button></div></div>
        ${on && phone && html`<div class="lines">${LessonLines(X, p, id)}</div>`}</section>`;
    })}</div>
    ${!phone && W.SUB[ex] && html`<section class="blk"><h2>دروس ${W.SUB[ex].n}</h2><div class="card ul col2">${LessonLines(X, p, ex)}</div></section>`}
    <section class="blk"><h2>جلسات التصوير</h2>
      ${!log.length && html`<p class="card pc mut">لا توجد جلسات سابقة بعد.</p>`}
      ${log.length > 0 && !phone && html`<table class="t"><thead><tr><th scope="col" style="width:23%">اليوم</th><th scope="col" style="width:14%">الحضور</th><th scope="col" style="width:14%">عدد الفيديوهات</th><th scope="col" style="width:49%">عناوين الفيديوهات</th></tr></thead>
        <tbody>${log.map((x) => html`<tr key=${x.id}><th scope="row">${W.dname(x.d)}</th><td><span class=${came(x)[1]}>${came(x)[0]}</span></td><td>${x.came ? vids(x) : '—'}</td><td><div class="nm">${x.came === false ? '' : names(x)}</div></td></tr>`)}</tbody></table>`}
      ${log.length > 0 && phone && html`<div class="card ul">${log.map((x) => html`<div class="lr up" key=${x.id}><span class="row wrapy"><b>${W.dname(x.d)}</b><span class=${came(x)[1]}>${came(x)[0]}</span><span class="mut">${x.came ? cnt(vids(x), C.v) : ''}</span></span>${x.came === false ? '' : names(x)}</div>`)}</div>`}
    </section>
  </main>`;
}

export function Lessons(X) {
  const { W, phone, narrow, nav } = X, all = W.cells(), s = W.SUB[nav.sub], sec = nav.sec || (s ? s.sec : 'bac'), stage = nav.stage === undefined ? null : nav.stage, [more, setMore] = useState({});
  const tt = s ? W.teachersOf(s.id) : [], who = s ? tt.find((p) => p.id === nav.whom) || tt[0] || null : null;
  const scope = s ? all.filter((x) => x.s === s && x.p === who) : all, at = (i) => scope.filter((x) => x.g.s === i), n = [0, 1, 2, 3, 4].map((i) => at(i).length);
  const go = (id) => () => X.go({ sub: id, stage: null, side: false, whom: '', free: false }), link = (q) => () => X.go({ tab: 'accounts', picks: [q.id], asec: q.sec, side: false });
  const ed = at(0).filter((x) => x.g.k === 'edit').length, ou = at(0).filter((x) => x.g.k === 'out').length, fr = scope.filter((x) => x.g.k === 'free').length, bk = at(2).filter((x) => W.nextOf(x.k)).length;
  const under = [ed ? ed + ' للتعديل' : ou ? ou + ' قيد التعديل' : 'لم تُجهّز بعد', fr ? (s ? 'بلا أستاذ' : fr + ' بلا أستاذ') : 'بانتظار الاعتماد', bk + ' لها موعد', 'بانتظار تدقيقك', 'صُوّرت ودُقّقت'];
  const blocks = [], put = (key, t, rows, o) => { if (!rows.length) return; const lim = stage !== null ? 99 : key === 'me' ? 6 : 3, big = more[key]; blocks.push(Object.assign({ key, t, h: 'الدرس', n: count(rows.length, 'l'), rows: big || s ? rows : rows.slice(0, lim), more: !s && rows.length > lim ? (big ? 'عرض أقل' : 'عرض الكل (' + rows.length + ')') : '', all: () => setMore(Object.assign({}, more, { [key]: !big })) }, o)); };
  const deco = (x) => rowOf(X, x.k, { nb: nb(x.s), sub: x.s.n + (x.p ? ' · ' + x.p.name : '') }), old = (a, b) => ((a.g.since || '9') < (b.g.since || '9') ? -1 : 1), day0 = (x) => (W.nextOf(x.k) ? W.nextOf(x.k).d : '0');
  if (s) s.units.forEach((u) => put(u.t, u.t, u.ls.map((l) => (who ? who.id : '') + '|' + l.id).filter((k) => stage === null || W.where(k).s === stage).map((k) => rowOf(X, k, { no: W.parts(k).l.q })), { nh: blocks.length > 0 }));
  else {
    const show = (i) => stage === null || stage === i;
    const waits = () => {
      const by = W.people.map((p) => ({ p, l: scope.filter((x) => x.p === p && x.g.c === 'wait').sort(old) })).filter((x) => x.l.length).sort((x, y) => old(x.l[0], y.l[0]));
      put('wait', 'لدى الأساتذة', by.map((x) => Object.assign(rowOf(X, x.l[0].k), { t: x.p.name, sub: uniq(x.l.map((q) => q.s.n)).join('، '), nb: nb(x.l[0].s), go: person(X, x.p), do: person(X, x.p), st: 'بانتظار اعتماده', x: count(x.l.length, 'f') + ' · ' + W.ago(x.l[0].g.since), act: phone ? 'فتح' : 'فتح صفحته', aa: 'فتح صفحة ' + x.p.name })), { h: 'الأستاذ', n: count(by.reduce((q, x) => q + x.l.length, 0), 'f') });
    };
    if (stage === null) put('me', 'بانتظارك', scope.filter((x) => x.g.k === 'edit' || x.g.k === 'review').sort(old).map(deco), { me: true });
    if (stage === 0) put('edit', 'تحتاج إلى تعديل', at(0).filter((x) => x.g.k === 'edit').sort(old).map(deco), { me: true });
    if (show(0)) put('out', 'قيد التعديل', scope.filter((x) => x.g.k === 'out').sort(old).map(deco));
    if (show(1) && !(stage === 1 && nav.free)) waits();
    if (show(2)) put('film', 'في مرحلة التصوير', at(2).sort((a, b) => (day0(a) < day0(b) ? -1 : 1)).map(deco));
    if (show(1)) {
      const fs = uniq(at(1).filter((x) => x.g.k === 'free').map((x) => x.s));
      put('free', 'ملفات جاهزة بلا أستاذ', fs.map((q) => { const m = at(1).filter((x) => x.s === q); return Object.assign(rowOf(X, m[0].k), { t: q.n, sub: q.g, nb: nb(q), off: false, st: 'بلا أستاذ', x: count(m.length, 'f'), go: go(q.id), do: link(q), act: 'ربط أستاذ', ac: 'btn gh', aa: 'ربط أستاذ بمادة ' + q.n }); }), { h: 'المادة', n: count(fs.length, 's') });
      if (stage === 1 && nav.free) waits();
    }
    if (stage === 3) put('rev', 'بانتظار تدقيقك', at(3).sort(old).map(deco), { me: true });
    if (stage === 4) put('done', 'الدروس المكتملة', at(4).map(deco));
  }
  const pulls = scope.filter((x) => x.p && W.openOf(x.k).some((n) => !n.pulled)).map((x) => x.k), pullN = pulls.length && (stage === null || stage === 0) ? pulls.reduce((a, k) => a + W.openOf(k).length, 0) : 0, none = scope.filter((x) => x.g.c === 'none').length, shown = W.all.filter((x) => x.sec === sec), mine = mineN(all);
  const bdg = (b) => b > 0 && html`<span class="bdg" title="بانتظارك">${b}</span>`;
  const side = html`<aside class=${narrow ? 'drawer side' : 'card side'} aria-label="المواد" onKeyDown=${(e) => { if (narrow && e.key === 'Escape') X.back({ side: false }); }}>
    ${narrow && html`<div class="row sp"><h2>اختر المادة</h2><button type="button" class="ic" aria-label="إغلاق" onClick=${() => X.back({ side: false })}>${I('x')}</button></div>`}
    <button type="button" class="sb" aria-current=${s ? undefined : 'true'} onClick=${go('')}>${I('route')}<b>كل المواد</b>${bdg(mine)}</button>
    ${Seg(SECS.map((x) => ({ t: x[1], on: sec === x[0], go: () => X.go({ sec: x[0] }, 'same') })), 'القسم')}
    ${uniq(shown.map((x) => x.g)).map((g) => html`<div><h3>${g}</h3>${shown.filter((x) => x.g === g).map((x) => { const rd = x.l.filter((l) => l.ready).length; return html`<button type="button" class="sb" key=${x.id} aria-current=${x === s ? 'true' : undefined} onClick=${go(x.id)}>${Book(nb(x))}<b>${x.n}</b>${bdg(mineN(all.filter((q) => q.s === x)))}<span class="mut">${x.ix ? rd + ' من ' + x.l.length : rd ? count(rd, 'f') : 'بلا فهرس'}</span></button>`; })}</div>`)}
  </aside>`;
  const Name = (r) => html`<div class="row">${r.no && html`<span class="no">${r.no}</span>`}${r.nb && Book(r.nb)}<span class="nm"><button type="button" class="tt" disabled=${r.off} onClick=${r.go}>${T(r.t)}</button>${r.sub && html`<small>${r.sub}</small>`}</span></div>`;
  return html`<main class="wrap"><div class=${narrow ? '' : 'two'}>
    ${narrow ? nav.side && html`<div class="scrim" onPointerDown=${(e) => { if (e.target === e.currentTarget) X.back({ side: false }); }}>${side}</div>` : side}
    <div class="col">
      ${narrow && html`<button type="button" class="btn gh wide pick" onClick=${() => X.go({ side: true })}><span class="row">${I('list')}${s ? s.n + ' · ' + s.g : 'كل المواد'}</span>${I('down')}</button>`}
      <div class="bh">${s && Book(nb(s), 'big')}<div class="nm grow1"><h1>${s ? s.n : 'أين وصلت الدروس؟'}</h1><span class="mut">${s ? s.g + (tt.length === 1 ? ' · ' + who.name : '') : 'يمر كل درس بخمس مراحل. اضغط على أي مرحلة لعرض دروسها.'}</span></div>
        ${pullN > 0 && html`<button type="button" class="btn or" onClick=${() => X.go({ pull: pulls })}>${I('copy')}<span>سحب كل الملاحظات (${pullN})</span></button>`}</div>
      ${tt.length > 1 && html`<div class="chips" role="group" aria-label="الأستاذ">${tt.map((p) => html`<button type="button" class="chip" aria-pressed=${p === who ? 'true' : 'false'} onClick=${() => X.go({ whom: p.id, stage: null }, 'same')}>${p.name}${bdg(mineN(all.filter((x) => x.s === s && x.p === p)))}</button>`)}</div>`}
      ${s && !tt.length && html`<div class="src wrapy hot"><span class="dot"></span><b class="grow1">لا يوجد أستاذ لهذه المادة بعد.</b><button type="button" class="btn" onClick=${link(s)}>ربطها بأستاذ</button></div>`}
      ${scope.length > 0 && html`<section class="card route" aria-label="مراحل الدروس. اضغط على مرحلة لعرض دروسها">${STN.map((t, i) => html`<button type="button" class=${'stn s' + i + (n[i] ? '' : ' zero')} aria-pressed=${stage === i ? 'true' : 'false'} onClick=${() => X.go({ stage: stage === i ? null : i, free: false }, 'same')}><span class="cir">${n[i]}</span><b>${t}</b><small class=${(i === 0 && ed) || (i === 3 && n[3]) ? 'late' : ''}>${under[i]}</small></button>`)}</section>`}
      ${stage !== null && html`<div class="row wrapy"><b>المعروض الآن: «${STN[stage]}» فقط.</b><button type="button" class="lnk" onClick=${() => X.go({ stage: null }, 'same')}>عرض الكل</button></div>`}
      ${s && !s.ix && html`<p class="src">فهرس هذا الكتاب غير مكتمل في الأرشيف، لذلك لا يُعرف عدد الدروس المتبقية.</p>`}
      ${scope.length > 0 && !blocks.length && html`<p class="card pc mut">لا توجد دروس هنا حالياً.</p>`}
      ${blocks.map((b) => html`<section class="blk" key=${b.key}>
        <div class="bh">${b.me && html`<span class="dot"></span>`}<h2>${T(b.t)}</h2><span class="mut">${b.n}</span></div>
        ${!phone ? html`<table class=${'t' + (b.nh ? ' nh' : '')}><thead><tr><th scope="col" style="width:37%">${b.h}</th><th scope="col" style="width:17%">المسار</th><th scope="col" style="width:24%">الحالة</th><th scope="col" style="width:22%"></th></tr></thead>
          <tbody>${b.rows.map((r) => html`<tr><th scope="row">${Name(r)}</th><td>${Track(r.ta, r.k)}</td><td><span class="nm start">${St(r.cls, r.st)}${r.x && html`<small class=${r.xc}>${r.x}</small>`}</span></td><td class="end">${r.act && html`<button type="button" class=${r.ac} onClick=${r.do} aria-label=${r.aa}>${r.act}</button>`}</td></tr>`)}</tbody></table>`
          : html`<div class="card ul">${b.rows.map((r) => html`<div class="lr two2">${Name(r)}<div class="row sp"><span class="row wrapy tight2">${St(r.cls, r.st)}${r.x && html`<small class=${r.xc}>${r.x}</small>`}</span>${r.act && html`<button type="button" class=${r.ac} onClick=${r.do} aria-label=${r.aa}>${r.act}</button>`}</div></div>`)}</div>`}
        ${b.more && html`<div><button type="button" class="lnk" onClick=${b.all}>${b.more}</button></div>`}</section>`)}
      ${!s && (stage === null || stage === 0) && none > 0 && html`<p class="src mut">${'دروس لم تُجهّز ملفاتها بعد: ' + none + '. افتح أي مادة لعرضها.'}</p>`}
    </div>
  </div></main>`;
}

export function Dates(X) {
  const { W, nav } = X, old = nav.when === 'past', next = W.ses.filter((x) => !W.past(x)), gone = W.ses.filter(W.past), list = old ? gone : next, days = uniq(list.map((x) => x.d)); if (old) days.reverse();
  return html`<main class="wrap">
    <div class="bh"><h1>المواعيد</h1>${Seg([['next', 'القادمة (' + next.length + ')'], ['past', 'السابقة (' + gone.length + ')']].map((t) => ({ t: t[1], on: (old ? 'past' : 'next') === t[0], go: () => X.go({ when: t[0] }, 'same') })), 'عرض المواعيد', false)}</div>
    <div class="src"><span class="xl">${I('sheet')}</span><span><b>تأتي المواعيد تلقائياً من جدول المصوّرين.</b> <span class="mut">${X.demo ? 'المواعيد المعروضة هنا للتجربة فقط.' : W.S.excel ? '' : 'لم يُربط الجدول بعد. ستظهر المواعيد هنا بعد ربطه.'}</span></span></div>
    ${!days.length && W.S.excel && html`<p class="card pc mut">لا توجد مواعيد هنا حالياً.</p>`}
    <div class="days">${days.map((d) => { const g = W.day(d); return html`<section class="day" key=${d} aria-label=${W.dname(d)}><div class="dt"><span>${g.w}</span><b>${g.d}</b><span>${g.m}</span></div>
      <div class="ses">${list.filter((x) => x.d === d && W.P[x.t]).map((x) => html`<article class="card se" key=${x.id}>
        <div class="row sp wrapy"><button type="button" class="tt big" onClick=${person(X, W.P[x.t])}>${T(W.P[x.t].name)}</button><span class=${W.sorry(x) ? 'tag or' : 'num'}>${W.sorry(x) ? 'اعتذر' : time(x)}</span></div>
        ${x.note && html`<p class="mut">${x.note}</p>`}
        <ul>${x.ls.filter((l) => W.LES[l.l]).map((l) => { const L = W.LES[l.l], k = x.t + '|' + l.l, f = W.filmOf(k), r = W.revOf(k), tag = old ? (l.p === 1 ? 'جزء منه' : l.p === 2 ? 'كامل' : '') : f === 1 ? 'تكملة' : r === 2 ? 'إعادة تصوير' : ''; return html`<li>${Book(nb(L.s), 'sm')}<span class="nm grow start"><button type="button" class="tt" disabled=${!L.ready} onClick=${open(X, k)}>${T(L.t)}</button><small>${L.s.n} · ${L.s.g}</small></span>${tag && html`<span class=${'tag' + (old ? (l.p === 1 ? '' : ' gr') : r === 2 ? ' rd' : '')}>${tag}</span>`}${!old && W.where(k).s < 2 && html`<span class="tag or">الملف غير معتمد</span>`}</li>`; })}</ul>
      </article>`)}</div></section>`; })}</div>
  </main>`;
}

const pass = () => { const r = (s, n) => Array.from(crypto.getRandomValues(new Uint32Array(n)), (x) => s[x % s.length]).join(''); return r('bdfhkmnrst', 1) + r('aeou', 1) + r('bdfhkmnrst', 1) + r('23456789', 1) + '-' + r('bdfhkmnrst', 1) + r('aeou', 1) + r('bdfhkmnrst', 1) + '-' + r('23456789', 3); };
export function Accounts(X) {
  const { W, nav } = X, [f, setF] = useState({ n: '', u: '', p: pass() }), [msg, setMsg] = useState(''), [pw, setPw] = useState(null), [made, setMade] = useState(null), [sure, setSure] = useState('');
  /* كلمات سر الأساتذة: بتنطلب لحالها وبتضل بهالصفحة بس، وما بتنحفظ على الجهاز مع باقي الحالة. null لسا ما وصلت، false ما قدرنا نجيبها */
  const load = () => X.call('passwords').then(setPw, () => setPw((o) => o || false)); useEffect(() => { load(); }, [W]);
  const ed = nav.edit ? W.S.people.find((p) => p.id === nav.edit) : null, picks = nav.picks || [], sec = nav.asec || 'bac', shown = W.all.filter((x) => x.sec === sec), set = (o) => { setMsg(''); setMade(null); setF(Object.assign({}, f, o)); };
  const byG = (ids) => uniq(ids.filter((k) => W.SUB[k]).map((k) => W.SUB[k].g)).map((g) => ids.filter((k) => W.SUB[k] && W.SUB[k].g === g).map((k) => W.SUB[k].n).join('، ') + ' · ' + g).join('، ') || 'بلا مواد';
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
  const send = async (p) => { X.say(await copy('هذا حسابك على موقع متابعة تصوير المنهاج التفاعلي:\n' + X.home + '\nاسم المستخدم: ' + p.username + '\nكلمة المرور: ' + pw[p.id]) ? 'نُسخت بيانات الدخول. أرسلها إلى الأستاذ.' : 'تعذّر النسخ. انسخها يدوياً.'); };
  const stop = async (p, value) => { if (!value && sure !== p.id) { setSure(p.id); return; } setSure(''); if (await X.act('person_on', { teacher: p.id, value }, value ? 'أُعيد تفعيل الحساب.' : 'أُوقف الحساب، وبياناته كلها محفوظة.')) X.go({ edit: '', picks: [] }, 'same'); };
  const secret = (p) => (pw === null ? html`<span class="cred mut">كلمة المرور: …</span>` : pw === false ? html`<span class="cred mut">تعذّر تحميل كلمة المرور. <button type="button" class="lnk" onClick=${load}>إعادة المحاولة</button></span>`
    : html`<span class="cred">${pw[p.id] ? html`كلمة المرور <span class="tag ltr">${pw[p.id]}</span>` : html`<span class="mut">كلمة المرور غير محفوظة.</span>`}<button type="button" class="lnk" aria-label=${(sure === 'pw' + p.id ? 'تأكيد التغيير' : pw[p.id] ? 'تغيير' : 'إنشاء كلمة جديدة') + ': كلمة مرور ' + p.name} onClick=${() => reset(p)}>${sure === 'pw' + p.id ? 'تأكيد التغيير' : pw[p.id] ? 'تغيير' : 'إنشاء كلمة جديدة'}</button></span>`);
  return html`<main class="wrap"><h1>الحسابات</h1><div class="cols acc">
    <section class="card form" id="acc"><h2>${ed ? 'مواد ' + ed.name : 'حساب جديد لأستاذ'}</h2>
      ${!ed && html`<div class="f"><label for="an">الاسم</label><input id="an" class="in" type="text" autocomplete="off" placeholder="أ. ..." maxlength="60" value=${f.n} onInput=${(e) => set({ n: e.target.value })} /></div>
      <div class="f"><label for="au">اسم المستخدم</label><input id="au" class="in ltr" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="name.lastname" value=${f.u} onInput=${(e) => set({ u: e.target.value })} /></div>
      <div class="f"><label for="ap">كلمة المرور</label><div class="row"><input id="ap" class="in ltr" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" value=${f.p} onInput=${(e) => set({ p: e.target.value })} /><button type="button" class="btn gh" onClick=${() => set({ p: pass() })}>توليد أخرى</button></div></div>`}
      <div class="f" role="group" aria-label="المواد"><b>المواد</b>${Seg(SECS.map((x) => ({ t: x[1], on: sec === x[0], go: () => X.go({ asec: x[0] }, 'same') })), 'القسم')}
        ${uniq(shown.map((x) => x.g)).map((g) => html`<div class="picks"><span class="mut">${g}</span><div class="chips">${shown.filter((x) => x.g === g).map((x) => { const on = picks.includes(x.id); return html`<button type="button" class="chip small" key=${x.id} aria-pressed=${on ? 'true' : 'false'} onClick=${() => { setMsg(''); setMade(null); X.go({ picks: on ? picks.filter((y) => y !== x.id) : picks.concat([x.id]) }, 'same'); }}>${Book(nb(x), 'sm')}${x.n}</button>`; })}</div></div>`)}</div>
      <div class="act"><button type="button" class="btn grow2" onClick=${save}>${ed ? 'حفظ المواد' : 'إنشاء الحساب'}</button>${ed && html`<button type="button" class="btn gh" onClick=${() => X.go({ edit: '', picks: [] }, 'same')}>إلغاء</button>`}</div>
      <p role="status" class="mut">${msg || (picks.length ? 'المواد المختارة: ' + byG(picks) + '.' + (ed ? '' : ' إذا كان للأستاذ حساب، فاضغط «المواد» بجانب اسمه.') : 'لا يرى الأستاذ إلا دروس موادّه.')}</p>
      ${made && html`<div class="act"><button type="button" class="btn" onClick=${() => send(made)}>${I('copy')}نسخ بيانات الدخول</button></div>`}
      ${ed && html`<div class="danger"><button type="button" class=${'lnk' + (sure === ed.id ? ' late' : '')} onClick=${() => stop(ed, false)}>${sure === ed.id ? 'تأكيد إيقاف حساب ' + ed.name : 'إيقاف هذا الحساب'}</button></div>`}
    </section>
    <section class="blk"><div><h2>كل الحسابات</h2>${W.S.people.length > 0 && html`<p class="mut">تظهر كلمات المرور لك وحدك.</p>`}</div>
      ${!W.S.people.length && html`<p class="card pc mut">لا توجد حسابات بعد.</p>`}
      ${W.S.people.length > 0 && html`<div class="card ul">${W.S.people.slice().sort((a, b) => (made && (b.id === made.id) - (a.id === made.id)) || (b.on !== false) - (a.on !== false)).map((p) => html`<div class="lr wrapy" key=${p.id}><span class="nm acn"><b class="big">${T(p.name)} <span class="mut ltr un">${p.username}</span></b>${p.on !== false && secret(p)}<small>${byG(p.subjects.map((s) => s.s))}</small></span>
        ${p.on === false ? html`<span class="tag no">موقوف</span><button type="button" class="btn gh" onClick=${() => stop(p, true)}>إعادة التفعيل</button>` : html`${pw && pw[p.id] && html`<button type="button" class="btn gh" aria-label=${'نسخ بيانات الدخول: ' + p.name} onClick=${() => send(p)}>${I('copy')}نسخ بيانات الدخول</button>`}<button type="button" class="btn gh" aria-label=${'تعديل مواد ' + p.name} onClick=${() => { setMsg(''); setMade(null); X.go({ edit: p.id, picks: p.subjects.map((s) => s.s), asec: (W.SUB[(p.subjects[0] || {}).s] || {}).sec || 'bac' }, 'same'); setTimeout(top, 30); }}>المواد</button>`}</div>`)}</div>`}
      <div class="src wrapy"><span class="grow1"><b>نسخة احتياطية</b><br /><span class="mut">ملف إكسل يضم كل الحسابات والاعتمادات والملاحظات والمواعيد. نزّله من حين إلى آخر.</span></span><button type="button" class="btn gh" onClick=${() => backup(W)}>${I('save')}تنزيل نسخة</button></div>
    </section>
  </div></main>`;
}

/* بطاقة الدرس عند الأدمن: الخمس محطات، والتدقيق */
export function Card({ X, k }) {
  const { W } = X, q = W.parts(k), done = W.notesOf(k).filter((n) => n.fixed), nt = W.openOf(k).slice().sort(W.byslide), f = W.filmOf(k), r = W.revOf(k), [why, setWhy] = useState(W.whyOf(k)), [before, setBefore] = useState(false), close = () => X.back({ card: '' });
  if (!q.l || !q.p) return null;
  const g = W.where(k), nx = W.nextOf(k), ok = W.okOf(k), url = X.fileUrl(W.fileOf(k)), v = (i) => 'vs ' + (i < g.s ? 'p' : i === g.s ? 'c ' + g.c : ''), ids = nt.map((n) => n.id), out = nt.length > 0 && nt.every((n) => n.pulled);
  const who = { teacher: q.p.id, lesson: q.l.id }, film = (n) => () => n !== f && X.act('film_set', Object.assign({ value: n }, who)), rev = (n) => () => X.act('review_set', Object.assign({ result: r === n ? 0 : n, why: n === 2 ? why : '' }, who));
  const saveWhy = () => { if (r === 2 && why.trim() !== W.whyOf(k)) X.act('review_set', Object.assign({ result: 2, why: why.trim() }, who), 'حُفظ السبب.'); };
  const ses = W.pastOf(k).map((x) => { const l = x.ls.find((y) => y.l === q.l.id); return { d: W.dname(x.d), t: (l.p === 1 ? 'صُوّر جزء منه' : l.p === 2 ? 'صُوّر كاملاً' : 'لم يُسجَّل ما صُوّر') + (l.v ? '، ' + cnt(l.v, C.v) : ''), c: 'mut' }; }).concat(nx ? [{ d: W.dname(nx.d), t: r === 2 ? 'موعد الإعادة' : f === 1 ? 'موعد التكملة' : 'الموعد القادم', c: 'tag' }] : []);
  const Note = (n) => html`<div class=${'nt' + (n.fixed ? ' ok' : '')} key=${n.id}><b>${n.n ? html`<a href=${url + '#' + n.n} target="_blank" rel="noopener">${W.slot(n)}</a>` : W.slot(n)}${n.fixed ? ' · عُدّلت' : ''}</b>${n.h && html`<small class="mut">${T(n.h)}</small>`}<span class="body" dir="auto">${n.x}</span></div>`;
  return html`<${Dialog} cls="drawer" label=${'بطاقة درس ' + q.l.t} onClose=${close}>
    <div class="dh"><div><h2>${T(q.l.t)}</h2><span class="row mut gap8">${Book(nb(q.l.s), 'sm')}${q.l.s.n} · ${q.p.name}</span></div><button type="button" class="ic" aria-label="إغلاق" onClick=${close}>${I('x')}</button></div>
    <div class=${'now ' + g.c}>${g.s !== 4 && html`<span>المرحلة الحالية: ${STN[g.s]}</span>`}<b>${g.s === 4 ? 'اكتمل هذا الدرس' : g.t}</b>${W.extra(g) && html`<span>${W.extra(g)}</span>`}</div>
    <ol class="vr">
      <li class=${v(0)}><i>${I('ok')}</i><h3>التجهيز</h3><p>الملف جاهز في الأرشيف (${count(W.fileOf(k).slides, 'p')}). <a class="lnk in1" href=${url} target="_blank" rel="noopener">فتح الملف</a></p>
        ${W.copyId(k) && html`<p class="mut">لهذا الأستاذ نسخة خاصة، فلا تغيّر ملاحظاته ملف الأستاذ الآخر.</p>`}
        ${nt.concat(done.sort(W.byslide)).map(Note)}
        ${out ? html`<p class="mut">سُحبت الملاحظات. عند رفع النسخة الجديدة يصل إشعار إلى الأستاذ تلقائياً.</p>` : nt.some((n) => n.v && n.v !== W.fileOf(k).v) && html`<p class="late">نُشرت نسخة جديدة من الملف بعد هذه الملاحظات. إذا عُدّل الملف وفقها، فاضغط «تأكيد التعديل» ليصل الخبر إلى الأستاذ.</p>`}
        ${nt.length > 0 && html`<div class="act"><button type="button" class=${out ? 'btn gh' : 'btn or'} onClick=${() => X.go({ pull: [k] })}>${I('copy')}${out ? 'سحبها من جديد' : 'سحب الملاحظات'}</button><button type="button" class="btn gh" onClick=${() => X.act('notes_fixed', { ids }, 'أصبح الملف بانتظار اعتماد الأستاذ.')}>تأكيد التعديل</button></div>`}</li>
      <li class=${v(1)}><i>${I('ok')}</i><h3>الأستاذ</h3><p>${ok && !(nt.length && f < 2) ? 'اعتُمد الملف يوم ' + W.dname(ok) + '.' : nt.length ? 'أرسل ' + obl(count(nt.length, 'n')) + '، ويعتمد الملف بعد التعديل.' : 'لم يُعتمد الملف بعد.'}</p></li>
      <li class=${v(2)}><i>${I('ok')}</i><h3>التصوير</h3>
        ${ses.map((x) => html`<p class="row wrapy tight2"><b>${x.d}</b><span class=${x.c}>${x.t}</span></p>`)}
        ${!ses.length && html`<p class="mut">${ok ? 'لا موعد له في جدول المصوّرين بعد.' : 'يبدأ بعد أن يعتمد الأستاذ الملف.'}</p>`}
        ${ok || f || before ? Seg([[0, 'لم يُصوَّر'], [1, 'جزء منه'], [2, 'كاملاً']].map((x) => ({ t: x[1], on: f === x[0], go: film(x[0]) })), 'ما الذي صُوّر من الدرس؟') : html`<div><button type="button" class="lnk" onClick=${() => setBefore(true)}>تسجيل تصوير سابق</button></div>`}</li>
      <li class=${v(3)}><i>${I('ok')}</i><h3>التدقيق <span class="mut soft">يظهر لك وحدك</span></h3>
        ${f === 2 ? Seg([[1, 'مدقّق', 'a-gr'], [2, 'إعادة تصوير', 'a-or']].map((x) => ({ t: x[1], c: x[2], on: r === x[0], go: rev(x[0]) })), 'نتيجة التدقيق') : html`<p class="mut">يبدأ بعد تصوير الدرس كاملاً.</p>`}
        ${f === 2 && r === 2 && html`<div class="f"><label for="why">سبب الإعادة</label><textarea id="why" class="in" rows="2" maxlength="1000" placeholder="مثال: الصوت متقطّع في آخر الدرس" value=${why} onInput=${(e) => setWhy(e.target.value)} onBlur=${saveWhy}></textarea>${why.trim() !== W.whyOf(k) && html`<div><button type="button" class="btn gh" onClick=${saveWhy}>حفظ السبب</button></div>`}</div>`}</li>
      <li class=${v(4)}><i>${I('ok')}</i><h3>مكتمل</h3></li>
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
