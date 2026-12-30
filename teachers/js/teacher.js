/* شاشات الأستاذ: دروسي، مواعيد التصوير، وعرض الدرس مع الملاحظات والاعتماد */
import { html, useEffect, useRef, useState } from './lib.js';
import { I, T, St, Book, Seg, Deck, Dialog, count } from './ui.js';
import { time, hours, room } from './words.js';
import { nb, uniq } from './model.js';
import { Draw, MOST, Pics, draw, snap } from './pic.js';
import { guard } from './guard.js';
import { Setup, useAsk } from './device.js';

const me = (X) => X.W.S.me.id;
const look = (X, k) => () => X.go({ view: k, zoom: false });
const keys = (W) => { const p = W.people[0]; return p ? W.idsOf(p).flatMap((id) => W.SUB[id].l.map((l) => p.id + '|' + l.id)) : []; };
const waiting = (W) => keys(W).filter((k) => W.seen(k)[0] === 'ready'), unsent = (W) => keys(W).filter((k) => W.draftsOf(k).length && W.parts(k).l.ready);
/* كل درس ناطر الأستاذ: يا اعتمادو، يا ملاحظات كتبها ونسي يبعتها */
export const mine = (W) => uniq(waiting(W).concat(unsent(W)));
/* الموعد بيقول إيمتا، وما بيقول أي درس: منعرض الملفات المعتمدة يلي لسا ما تصوّرت */
function Soon({ X, p, max }) {
  const { W } = X, a = W.toFilm(p), n = a.length - max, wait = waiting(W);
  if (!a.length) return html`<p>${wait.length ? 'اعتمد ' + (wait.length === 1 ? 'ملفك' : 'ملفاتك') + ' قبل الموعد لتصبح جاهزة للتصوير.' : 'لا توجد ملفات معتمدة للتصوير بعد.'}</p>`;
  return html`<p>${a.length === 1 ? 'الملف المعتمد للتصوير:' : 'الملفات المعتمدة للتصوير:'}</p><ul>${a.slice(0, max).map(({ k, l, w }) => html`<li key=${k}>${Book(nb(l.s), 'sm')}<span class="nm grow"><button type="button" class="tt" onClick=${look(X, k)}>${T(l.t)}</button></span>${w > 1 && html`<span class="tag">${w === 3 ? 'تكملة' : 'إعادة تصوير'}</span>`}</li>`)}</ul>${n > 0 && html`<p class="mut">و${count(n, 'l')} ${n === 1 ? 'آخر' : n === 2 ? 'آخران' : 'أخرى'}.</p>`}`;
}

export function Home(X) {
  const { W, nav } = X, p = W.people[0], ids = p ? W.idsOf(p) : [], sub = (x) => x.n + (ids.some((id) => id !== x.id && W.SUB[id].n === x.n) ? ' · ' + x.g : '');      // نفس المادة بصفين: الصف معها
  useAsk(X); if (!ids.length) return html`<main class="wrap"><${Setup} X=${X} /><h1>دروسي</h1><p class="card pc">حسابك جاهز، لكن لا مواد معروضة فيه حالياً. تواصل مع الإدارة.</p></main>`;
  const s = W.SUB[ids.includes(nav.sub) ? nav.sub : ids[0]], nx = W.nextSes(p), c = { filmed: 0, part: 0, ok: 0, ready: 0, none: 0 }, un = unsent(W), wait = waiting(W).filter((k) => !un.includes(k));
  const units = s.units.map((u) => html`<section class="blk"><h3>${T(u.t)}</h3><div class="card ul">${u.ls.map((l) => {
    const k = p.id + '|' + l.id, z = W.seen(k); c[z[0] === 'fix' ? 'ready' : z[0]]++;
    return html`<button type="button" class=${'lr' + (l.ready ? '' : ' dim')} disabled=${!l.ready} onClick=${look(X, k)}><span class="no">${l.q}</span><span class="ti">${T(l.t)}</span><span class="nm end">${St(z[1], z[2])}${z[3] && html`<small>${z[3]}</small>`}</span></button>`;
  })}</div></section>`);
  const segs = [['filmed', 'grn', 'مصوّر'], ['part', 'prt', 'صُوّر جزء منه'], ['ok', 'full', 'الملف معتمد'], ['ready', 'fix', 'الملف جاهز'], ['none', '', 'لم يُجهّز بعد']].filter((x) => c[x[0]]);
  const g = nx && W.day(nx.d);
  return html`<main class="wrap"><div class=${X.narrow ? 'stack' : 'mine'}>
    <div class="col">
      <${Setup} X=${X} />
      ${nx && html`<section class="hero" aria-label="موعدك القادم"><div class="dt"><span>${g.w}</span><b>${g.d}</b><span>${g.m}</span></div>
        <div class="col tight"><h2>موعدك القادم ${W.inDays(g.left)}</h2><p>${time(nx)}</p><div><button type="button" class="btn" onClick=${() => X.go({ tab: 'dates' })}>عرض المواعيد</button></div></div></section>`}
      ${un.length > 0 && html`<section class="blk"><div class="bh"><span class="dot"></span><h2>ملاحظات لم تُرسل بعد</h2></div>
        <div class="card ul hot">${un.map((k) => { const l = W.parts(k).l; return html`<button type="button" class="lr" key=${k} onClick=${look(X, k)}>${Book(nb(l.s))}<span class="ti nm">${T(l.t)}<small>${sub(l.s)}</small><small class="late">الملاحظات المحفوظة: ${W.draftsOf(k).length}. أكملها، ثم أرسلها معاً.</small></span>${I('go')}</button>`; })}</div></section>`}
      ${wait.length > 0 && html`<section class="blk"><div class="bh"><span class="dot"></span><h2>بانتظار اعتمادك</h2><span class="mut">${count(wait.length, 'f')}</span></div>
        <div class="card ul hot">${wait.map((k) => { const l = W.parts(k).l; return html`<button type="button" class="lr" onClick=${look(X, k)}>${Book(nb(l.s))}<span class="ti nm">${T(l.t)}<small>${sub(l.s)} · ${count(W.fileOf(k).slides, 'p')}</small></span>${I('go')}</button>`; })}</div></section>`}
    </div>
    <div class="col">
      <h1>دروسي</h1>
      ${ids.length > 1 && html`<div class="chips" role="group" aria-label="المادة">${ids.map((id) => html`<button type="button" class="chip" aria-pressed=${W.SUB[id] === s ? 'true' : 'false'} onClick=${() => X.go({ sub: id }, 'same')}>${Book(nb(W.SUB[id]), 'sm')}${sub(W.SUB[id])}</button>`)}</div>`}
      <section class="card sum"><div class="row">${Book(nb(s), 'big')}<div class="nm"><h2>${s.n}</h2><small>${s.g} · صُوّر ${c.filmed} من ${s.l.length}</small></div></div>
        <div class="bar" role="img" aria-label=${segs.map((x) => x[2] + ' ' + c[x[0]]).join('، ')}>${segs.map((x) => html`<span class=${x[1]} style=${'flex:' + c[x[0]] + ' 1 0px'}></span>`)}</div>
        <div class="lgs">${segs.map((x) => html`<span class="lg"><span class="bar"><span class=${x[1]}></span></span>${x[2]} <b>${c[x[0]]}</b></span>`)}</div></section>
      ${units.length ? units : html`<p class="card pc mut">ستظهر دروس هذه المادة هنا عند تجهيز فهرس الكتاب أو أول ملف.</p>`}
    </div>
  </div></main>`;
}

export function MyDates(X) {
  const { W } = X, p = W.people[0], next = p ? W.sesOf(p).filter((x) => !W.past(x)) : [], old = p ? W.logOf(p).filter((x) => x.v) : [], wait = waiting(W);
  return html`<main class="wrap thin">
    <h1>مواعيد التصوير</h1>
    ${!next.length && html`<p class="src mut">لا توجد مواعيد قادمة حالياً.</p>`}
    ${next.map((x, i) => { const g = W.day(x.d); return html`<section class="day" key=${x.id} aria-label=${W.dname(x.d)}><div class=${'dt' + (i ? '' : ' hot')}><span>${g.w}</span><b>${g.d}</b><span>${g.m}</span></div>
      <article class="card se"><div class="row sp"><span class="nm"><h2>${hours(x)}</h2>${x.r && html`<small>${room(x)}</small>`}</span><span class="tag">${W.inDays(g.left)}</span></div>
        ${x.note && html`<p>${x.note}</p>`}
        ${!i && html`<${Soon} X=${X} p=${p} max=${4} />`}
        ${!i && wait.length > 0 && html`<div class="act"><button type="button" class="btn or" onClick=${look(X, wait[0])}>المراجعة والاعتماد (${wait.length})</button></div>`}
      </article></section>`; })}
    ${old.length > 0 && html`<section class="blk"><h2>ما صُوّر</h2><div class="card ul">${old.map((x) => html`<div class="lr wrapy" key=${x.d}><b class="when">${W.dname(x.d)}</b><span class="grow">${x.ls.map((l, i) => html`${i ? '، ' : ''}${T(W.LES[l.l].t)} (${count(l.v, 'v')})`)}${x.rest > 0 ? (x.ls.length ? '، و' : '') + count(x.rest, 'v') + (x.ls.length ? (x.rest === 1 ? ' آخر' : ' أخرى') : '') : ''}</span></div>`)}</div></section>`}
  </main>`;
}

/* ملاحظات الأستاذ قبل ما يبعتها: لكل شريحة صندوق (0 العرض كاملاً). كل حرف بينحفظ عالجهاز فوراً، وعالسيرفر بعد لحظة، فما بتضيع وبتطلع على أي جهاز بيفتحو.
   وما بتوصل للإدارة إلا بكبسة «إرسال كل الملاحظات». s: انحفظت عالسيرفر */
const DK = (k) => 'pt-draft:' + k;
const local = (k) => { try { const s = localStorage.getItem(DK(k)), o = !s ? {} : s[0] === '{' ? JSON.parse(s) : { 0: { x: s } }; Object.keys(o).forEach((n) => { if (o[n].s) delete o[n]; }); return o; } catch (e) { return {}; } };
const keep = (k, o) => { try { if (Object.keys(o).length) localStorage.setItem(DK(k), JSON.stringify(o)); else localStorage.removeItem(DK(k)); } catch (e) { /* التخزين ممنوع */ } };
function useDrafts(X, k, about) {
  const lesson = k.split('|')[1], [box, setBox] = useState(() => local(k)), now = useRef(box), tm = useRef(0), out = useRef(false), last = useRef(null), [bad, setBad] = useState(''), saved = X.W.draftsOf(k);
  const put = (o) => { now.current = o; keep(k, o); setBox(o); }, item = (n) => { const { x, h, lab, v } = now.current[n]; return { n: +n, x, h, lab, v }; };
  const flush = async () => {
    clearTimeout(tm.current);
    for (const n of Object.keys(now.current)) {
      const it = now.current[n]; if (!it || it.s) continue;
      const e = await X.save('note_put', { lesson, note: item(n) }); setBad(e);
      if (e) { if ((e === 'net' || e === 'server') && !out.current) { clearTimeout(tm.current); tm.current = setTimeout(() => last.current(), 15000); } return; }
      if (now.current[n] === it) put(Object.assign({}, now.current, { [n]: Object.assign({}, it, { s: 1 }) }));
    }
  };
  last.current = flush;
  useEffect(() => { const f = () => last.current(); f(); document.addEventListener('visibilitychange', f); addEventListener('online', f); return () => { out.current = true; document.removeEventListener('visibilitychange', f); removeEventListener('online', f); f(); }; }, []);
  const all = new Map(saved.map((x) => [x.n, x])); Object.keys(box).forEach((n) => all.set(+n, Object.assign({}, all.get(+n), { n: +n, x: box[n].x, h: box[n].h })));
  return {
    bad, list: Array.from(all.values()).filter((x) => x.x.trim() || x.p).sort((a, b) => a.n - b.n), text: (n) => (all.get(n) || { x: '' }).x, pics: (n) => (all.get(n) || {}).p || [],
    write: (n, x) => { put(Object.assign({}, now.current, { [n]: Object.assign({ x }, about(n)) })); clearTimeout(tm.current); tm.current = setTimeout(() => last.current(), 900); },
    /* صورة لصندوق n: بتنرفع ومعها نص الصندوق متل ما هو هلأ */
    async pic(n, data) {
      clearTimeout(tm.current); const had = now.current[n] || Object.assign({ x: (all.get(n) || { x: '' }).x }, about(n)), S = await X.act('pic_put', { lesson, note: { n, x: had.x, h: had.h, lab: had.lab, v: had.v }, data }, 'أُضيفت الصورة إلى ملاحظتك.');
      if (S && now.current[n] === had) put(Object.assign({}, now.current, { [n]: Object.assign({}, had, { s: 1 }) })); last.current(); return S;
    },
    /* مسح الصندوق كلو. يلي فيه صور بينمسح من السيرفر دغري، لأن مسح النص لحالو ما بيشيلها */
    async drop(n) {
      const it = all.get(n); if (!it || !it.p) { this.write(n, ''); return; } clearTimeout(tm.current); const had = now.current[n];
      if (await X.act('note_delete', { note: it.id }, 'حُذفت الملاحظة.') && now.current[n] === had) { const o = Object.assign({}, now.current); delete o[n]; put(o); } last.current();
    },
    async send() {
      clearTimeout(tm.current); const had = now.current, list = Object.keys(had).filter((n) => !had[n].s).map(item);
      if (!await X.act('notes_send', { lesson, list }, (X.W.S.people[0] || {}).phone ? 'أُرسلت ملاحظاتك كلها. سيصلك إشعار عند تعديل الملف.' : 'أُرسلت ملاحظاتك كلها إلى الإدارة.')) return; const o = Object.assign({}, now.current); Object.keys(had).forEach((n) => { if (o[n] && o[n].x === had[n].x) delete o[n]; }); put(o); setBad('');
    }
  };
}

/* آخر خطوة قبل الإرسال: كل الملاحظات بنافذة وحدة، ليتأكد الأستاذ إنو كتبهن كلهن. الإرسال بيبلّش التعديل دغري، فإذا انبعتو وحدة وحدة بيتعدّل الملف كذا مرة */
function Send({ X, D, pick }) {
  const n = D.list.length, close = () => X.back({ send: false }); useEffect(() => { if (!n) close(); }, [n]); if (!n) return null;
  return html`<${Dialog} cls="modal send" label="إرسال كل الملاحظات" onClose=${close}>
    <div class="row sp"><h2>هل أنهيت كل ملاحظاتك؟</h2><button type="button" class="ic" aria-label="إغلاق" onClick=${close}>${I('x')}</button></div>
    <p>تُرسل كلها الآن معاً، ويُعدّل الملف وفقها مرة واحدة. إن بقي لديك غيرها، فأضفها قبل الإرسال.</p>
    <div class="card ul all">${D.list.map((x) => html`<button type="button" class="lr up" key=${x.n} onClick=${() => pick(x.n)}><b>${X.W.slot(x)}</b>${x.x.trim() && html`<span class="body" dir="auto">${x.x}</span>`}${x.p && html`<span class="pics">${x.p.map((id) => html`<img key=${id} src=${X.pic(id)} alt="صورة مرفقة" />`)}</span>`}</button>`)}</div>
    <div class="act"><button type="button" class="btn or" onClick=${D.send}>إرسال كل الملاحظات (${n})</button><button type="button" class="btn gh" onClick=${close}>متابعة الكتابة</button></div>
  <//>`;
}

export function View({ X, k }) {
  const l = X.W.LES[k.split('|')[1]];
  return l && l.ready ? html`<${Lesson} X=${X} k=${k} l=${l} />` : html`<main class="wrap"><button type="button" class="lnk" onClick=${() => X.back({ view: '' })}>${I('back')}رجوع</button><p class="card pc">لا يوجد ملف لهذا الدرس الآن.</p></main>`;
}
function Lesson({ X, k, l }) {
  const { W, nav } = X, file = W.fileOf(k), info = useRef([]), [n, setN] = useState(1), [total, setTotal] = useState(file.slides || 1), [gen, setGen] = useState(false), [sure, setSure] = useState(''), [ltr, setLtr] = useState(false);
  const box = gen ? 0 : n, D = useDrafts(X, k, (i) => Object.assign({ v: file.v || '' }, info.current[i - 1])), others = D.list.filter((x) => x.n !== box);
  const z = W.seen(k), notes = W.notesOf(k), open = W.openOf(k), next = waiting(W).filter((x) => x !== k), src = X.fileUrl(file);
  /* الشريط: وقت السحب بيتغيّر الرقم بس، والشريحة بتنفتح لما توقف أو تترك. فتح كل شريحة عالطريق بيعلّق الصفحة */
  const [drag, setDrag] = useState(0), tm = useRef(0), at = drag || n, slide = (i, ms) => { setDrag(i); clearTimeout(tm.current); tm.current = setTimeout(() => { setDrag(0); setN(i); }, ms); };
  useEffect(() => () => clearTimeout(tm.current), []);
  const to = (i) => { clearTimeout(tm.current); setDrag(0); setN(Math.max(1, Math.min(total, i))); };
  const jump = (i) => { setGen(!i); if (i) to(i); const e = document.getElementById(i ? 'slide' : 'note'); if (X.phone && e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  /* نافذة الإرسال بتتسكّر أول، وبعدها منروح عالشريحة: الرجوع بيرجّع الصفحة لمكانها القديم */
  const want = useRef(null); useEffect(() => { if (!nav.send && want.current !== null) { const i = want.current; want.current = null; jump(i); } }, [nav.send]);
  const onward = () => { jump(n + 1); if (!X.phone) setTimeout(() => { const e = document.getElementById('note'); if (e) e.focus(); }, 30); };
  const hint = D.list.length ? 'أكمل كل ملاحظاتك، ثم أرسلها معاً.' : z[0] === 'ready' ? (notes.some((x) => x.fixed) ? 'عُدّل الملف وفق ملاحظاتك. راجعه ثم اعتمده.' : 'إذا كان الملف مناسباً فاعتمده.') : z[0] === 'fix' ? 'ملاحظاتك قيد التعديل. بعد تعديلها يمكنك اعتماد الملف.' : z[0] === 'ok' ? 'اعتمدت هذا الملف. إرسال ملاحظة جديدة يعيده إلى التعديل.' : z[0] === 'part' ? 'صُوّر جزء من الدرس، وبقيت التكملة.' : 'صُوّر هذا الدرس.';
  const del = async (id, f) => { if (sure !== id) { setSure(id); return; } setSure(''); await f(); };
  /* own: الدرس متل وقت التصوير، بكل الشاشة وبأزرارو هو */
  const zoom = !!nav.zoom, own = nav.zoom === 'own', small = () => X.back({ zoom: false }), view = useRef(null);
  useEffect(() => { if (zoom && !own && view.current) view.current.focus({ preventScroll: true }); }, [zoom]);
  const key = (e) => { if (!zoom) return; const f = { Escape: small, ArrowLeft: own ? null : () => to(n + 1), ArrowRight: own ? null : () => to(n - 1) }[e.key]; if (f) { e.preventDefault(); e.stopPropagation(); f(); } };
  const say = () => X.say('لا يمكن حفظ الملف، فهو للعرض فقط.');
  useEffect(() => guard(window, say), []);
  useEffect(() => {
    const D = document, R = D.documentElement; if (!own || !R.requestFullscreen) return; let gone = false; const out = () => { if (!D.fullscreenElement) small(); }, quit = () => { if (D.fullscreenElement) D.exitFullscreen().catch(() => {}); };
    R.requestFullscreen({ navigationUI: 'hide' }).then(() => { if (gone) quit(); else D.addEventListener('fullscreenchange', out); }, () => { /* بلاها: الدرس بيضل بكل الصفحة */ });
    return () => { gone = true; D.removeEventListener('fullscreenchange', out); quit(); };
  }, [own]);
  const Note = (x, id, cls, tag, f) => html`<div key=${id} class=${'nt white ' + cls}><div class="row sp"><span class="row gap8"><button type="button" class="lnk start" onClick=${() => jump(x.n)}>${W.slot(x)}</button>${tag}</span>${f && (sure === id ? html`<button type="button" class="lnk late" onClick=${() => del(id, f)}>تأكيد الحذف</button>` : html`<button type="button" class="ic flat" aria-label=${'حذف ملاحظة ' + W.slot(x)} onClick=${() => del(id, f)}>${I('trash')}</button>`)}</div>${x.x && html`<span class="body" dir="auto">${x.x}</span>`}${Pics(X, x.p)}</div>`;
  /* صورة الشريحة نفسها للرسم عليها. إذا المتصفّح ما قدر، بيضل إرفاق صورة */
  const cam = useRef(null), inp = useRef(null), [shot, setShot] = useState(false), mine = D.pics(box), full = !!D.text(box).trim() || mine.length > 0, shoot = async () => { setShot(true); try { draw(X, await snap(cam.current())); } catch (e) { X.say('تعذّر أخذ صورة الشريحة على هذا الجهاز. التقط صورة للشاشة، ثم أرفقها.'); } setShot(false); };
  return html`<main class="wrap vwrap">
    <div class="bh vh"><button type="button" class="lnk" onClick=${() => X.back({ view: '', zoom: false })}>${I('back')}رجوع</button><h1>${T(l.t)}</h1>${St(z[1], z[2])}</div>
    <div class="vw">
      <section aria-label="عرض الدرس" class="col near">
        ${/* نفس العناصر بالوضعين، والفرق بالشكل بس: إذا انتقل الإطار من مكانو، بيرجع ينفتح الملف من الأول */ ''}
        <div class=${own ? 'zoom own' + (ltr ? ' end-r' : '') : zoom ? 'zoom' : 'inl'} role=${zoom ? 'dialog' : undefined} aria-modal=${zoom ? 'true' : undefined} aria-label=${own ? 'تجربة الدرس كما في التصوير' : zoom ? 'الشريحة مكبّرة' : undefined} tabindex=${zoom ? -1 : undefined} ref=${view} onKeyDown=${key}><div class="rot">
          <div class="side1" hidden=${!zoom || own}><button type="button" class="ic" aria-label="الشريحة السابقة" disabled=${n <= 1} onClick=${() => to(n - 1)}>${I('back')}</button></div>
          <div class="sl" id="slide"><${Deck} src=${src} n=${n} live=${zoom} own=${own} hold=${drag > 0} cam=${cam} title=${l.t} say=${say} onReady=${(a, dir) => { info.current = a; setTotal(a.length); setLtr(dir === 'ltr'); }} onSlide=${setN} onTap=${() => X.go({ zoom: true })} onEsc=${() => zoom && small()} onSwipe=${(d) => to(n + d)} />${drag > 0 && drag !== n && html`<div class="hop" aria-hidden="true"><b>${drag}</b></div>`}</div>
          <div class="side1" hidden=${!zoom || own}><button type="button" class="ic" aria-label="تصغير" onClick=${small}>${I('x')}</button><span>${n}<br />من ${total}</span><button type="button" class="ic" aria-label="الشريحة التالية" disabled=${n >= total} onClick=${() => to(n + 1)}>${I('go')}</button></div>
          ${own && html`<button type="button" class="ic end" aria-label="إنهاء التجربة" title="إنهاء التجربة" onClick=${small}>${I('x')}</button>`}
        </div></div>
        <div class="ctl"><button type="button" class="ic" aria-label="الشريحة السابقة" disabled=${n <= 1} onClick=${() => to(n - 1)}>${I('back')}</button>
          <div class="rg">${uniq(open.concat(D.list).filter((x) => x.n).map((x) => x.n)).map((x) => html`<em style=${'inset-inline-start:calc(13px + (100% - 26px)*' + ((x - 1) / Math.max(1, total - 1)).toFixed(4) + ')'}></em>`)}<input type="range" min="1" max=${total} value=${at} onInput=${(e) => slide(+e.target.value, 300)} onChange=${(e) => slide(+e.target.value, 40)} aria-label="رقم الشريحة" /></div>
          <button type="button" class="ic" aria-label="الشريحة التالية" disabled=${n >= total} onClick=${() => to(n + 1)}>${I('go')}</button></div>
        <div class="row sp"><b>الشريحة ${at} من ${total}</b><button type="button" class="btn gh" onClick=${() => X.go({ zoom: true })}>${I('expand')}تكبير الشريحة</button></div>
      </section>
      <aside aria-label="الملاحظات" class="col near2">
        <div class=${'okbar' + (D.list.length ? ' un' : '')}><span class="grow" role="status">${hint}</span>${D.list.length > 0 ? html`<button type="button" class="btn or" onClick=${() => X.go({ send: true })}>إرسال كل الملاحظات (${D.list.length})</button>` : z[0] === 'ready' ? html`<button type="button" class="btn or" onClick=${() => X.act('approve', { lesson: l.id }, 'تم اعتماد الملف.')}>اعتماد الملف</button>` : next.length > 0 && html`<button type="button" class="btn" onClick=${() => X.go({ view: next[0] }, 'same')}>الملف التالي</button>`}</div>
        <div class="card nbox"><label for="note">اكتب ملاحظاتك</label>
          <ol class="steps"><li>اكتب ملاحظاتك على كل الشرائح.</li><li>ثم أرسلها كلها معاً بضغطة واحدة.</li></ol>
          ${Seg([{ t: 'الشريحة ' + n, on: !gen, go: () => setGen(false) }, { t: 'العرض كاملاً', on: gen, go: () => setGen(true) }], 'على ماذا الملاحظة؟')}
          <textarea key=${box} id="note" class="in" rows="3" maxlength="2000" placeholder=${mine.length ? 'ما التعديل المطلوب في هذه الصورة؟' : gen ? 'ملاحظة عامة على العرض كله' : 'ما التعديل المطلوب في هذه الشريحة؟'} value=${D.text(box)} onInput=${(e) => D.write(box, e.target.value)} onPaste=${(e) => { const f = Array.from(e.clipboardData ? e.clipboardData.files : []).find((x) => /^image\//.test(x.type)); if (f && mine.length < MOST) { e.preventDefault(); draw(X, f); } }}></textarea>
          ${Pics(X, mine)}
          ${mine.length < MOST && html`<div class="act add">${!gen && html`<button type="button" class="btn gh" disabled=${shot} onClick=${shoot}>${I('edit')}${shot ? 'جارٍ التحضير…' : 'الرسم على الشريحة'}</button>`}<button type="button" class="btn gh" onClick=${() => inp.current.click()}>${I('pic')}إرفاق صورة</button><input type="file" accept="image/*" hidden aria-label="إرفاق صورة" ref=${inp} onChange=${(e) => { const f = e.target.files[0]; e.target.value = ''; if (f) draw(X, f); }} /></div>`}
          <small class=${D.bad ? 'late' : 'mut'} role="status">${D.bad ? (D.bad === 'net' || D.bad === 'server' ? 'لا يوجد اتصال الآن. ملاحظتك محفوظة على هذا الجهاز.' : X.err(D.bad)) : full ? 'ملاحظتك محفوظة، ولم تُرسل بعد.' : ''}</small>
          ${full && !gen && n < total && html`<button type="button" class="btn" onClick=${onward}>الشريحة التالية${I('go')}</button>`}</div>
        ${others.length > 0 && html`<h2 class="nh">ملاحظات أخرى لم تُرسل</h2>`}
        ${others.map((x) => Note(x, 'd' + x.n, 'dr', '', () => D.drop(x.n)))}
        ${notes.length > 0 && html`<h2 class="nh">ملاحظات أرسلتها</h2>`}
        ${notes.slice().sort((a, b) => !!a.fixed - !!b.fixed || W.byslide(a, b)).map((x) => Note(x, x.id, x.fixed ? 'ok' : '', x.fixed ? html`<span class="tag gr">عُدّلت</span>` : html`<span class="tag">قيد التعديل</span>`, x.fixed ? null : () => X.act('note_delete', { note: x.id }, 'حُذفت الملاحظة.')))}
        <button type="button" class="lnk start" onClick=${() => X.go({ zoom: 'own' })}>${I('expand')}تجربة الدرس كما في التصوير</button>
      </aside>
    </div>
    ${nav.draw && html`<${Draw} X=${X} save=${(data) => D.pic(box, data)} />`}
    ${nav.send && html`<${Send} X=${X} D=${D} pick=${(i) => { want.current = i; X.back({ send: false }); }} />`}
  </main>`;
}
