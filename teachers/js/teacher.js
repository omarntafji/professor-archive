/* شاشات الأستاذ: دروسي، مواعيد التصوير، وعرض الدرس مع الملاحظات والاعتماد */
import { html, useEffect, useRef, useState } from './lib.js';
import { I, T, St, Book, Seg, Deck, count } from './ui.js';
import { time } from './words.js';
import { nb, uniq } from './model.js';
import { Setup } from './device.js';

const me = (X) => X.W.S.me.id;
const look = (X, k) => () => X.go({ view: k, zoom: false });
export function waiting(W) { const p = W.people[0]; return p ? W.idsOf(p).flatMap((id) => W.SUB[id].l.map((l) => p.id + '|' + l.id)).filter((k) => W.seen(k)[0] === 'ready') : []; }
const seven = (X, x) => x.ls.filter((l) => X.W.LES[l.l]).map((l) => {
  const { W } = X, k = me(X) + '|' + l.l, L = W.LES[l.l], z = W.seen(k)[0], f = W.filmOf(k);
  return { t: L.t, sub: L.s.n + (z === 'fix' ? ' · عم نعدّل ملاحظاتك' : ''), nb: nb(L.s), go: L.ready ? look(X, k) : undefined, tag: f === 1 ? 'تكملة' : f === 2 ? 'إعادة تصوير' : '', warn: z === 'ready', p: l.p };
});

export function Home(X) {
  const { W, nav } = X, p = W.people[0], ids = p ? W.idsOf(p) : [];
  if (!ids.length) return html`<main class="wrap"><${Setup} X=${X} /><h1>دروسي</h1><p class="card pc">حسابك جاهز، بس لسا ما انربط بولا مادة. خبّر الإدارة لتربطو.</p></main>`;
  const s = W.SUB[ids.includes(nav.sub) ? nav.sub : ids[0]], nx = W.nextSes(p), c = { filmed: 0, part: 0, ok: 0, ready: 0, none: 0 }, wait = waiting(W);
  const units = s.units.map((u) => html`<section class="blk"><h3>${T(u.t)}</h3><div class="card ul">${u.ls.map((l) => {
    const k = p.id + '|' + l.id, z = W.seen(k); c[z[0] === 'fix' ? 'ready' : z[0]]++;
    return html`<button type="button" class=${'lr' + (l.ready ? '' : ' dim')} disabled=${!l.ready} onClick=${look(X, k)}><span class="no">${l.q}</span><span class="ti">${T(l.t)}</span><span class="nm end">${St(z[1], z[2])}${z[3] && html`<small>${z[3]}</small>`}</span></button>`;
  })}</div></section>`);
  const segs = [['filmed', 'grn', 'مصوّر'], ['part', 'prt', 'جزء منو'], ['ok', 'full', 'الملف معتمد'], ['ready', 'fix', 'الملف جاهز'], ['none', '', 'ما تجهّز']].filter((x) => c[x[0]]);
  const g = nx && W.day(nx.d);
  return html`<main class="wrap"><div class=${X.narrow ? 'stack' : 'mine'}>
    <div class="col">
      <${Setup} X=${X} />
      ${nx && html`<section class="hero" aria-label="موعدك الجاي"><div class="dt"><span>${g.w}</span><b>${g.d}</b><span>${g.m}</span></div>
        <div class="col tight"><h2>موعدك الجاي ${W.inDays(g.left)}</h2><p>${time(nx)}</p><ul>${seven(X, nx).map((q) => html`<li>${T(q.t)}</li>`)}</ul></div></section>`}
      ${wait.length > 0 && html`<section class="blk"><div class="bh"><span class="dot"></span><h2>ناطرين اعتمادك</h2><span class="mut">${count(wait.length, 'f')}</span></div>
        <div class="card ul hot">${wait.map((k) => { const l = W.parts(k).l; return html`<button type="button" class="lr" onClick=${look(X, k)}>${Book(nb(l.s))}<span class="ti nm">${T(l.t)}<small>${l.s.n} · ${W.fileOf(k).slides} شريحة</small></span>${I('go')}</button>`; })}</div></section>`}
    </div>
    <div class="col">
      <h1>دروسي</h1>
      ${ids.length > 1 && html`<div class="chips" role="group" aria-label="المادة">${ids.map((id) => html`<button type="button" class="chip" aria-pressed=${W.SUB[id] === s ? 'true' : 'false'} onClick=${() => X.go({ sub: id }, 'same')}>${Book(nb(W.SUB[id]), 'sm')}${W.SUB[id].n}</button>`)}</div>`}
      <section class="card sum"><div class="row">${Book(nb(s), 'big')}<div class="nm"><h2>${s.n}</h2><small>${s.g} · صوّرت ${c.filmed} من ${s.l.length}</small></div></div>
        <div class="bar" role="img" aria-label=${segs.map((x) => x[2] + ' ' + c[x[0]]).join('، ')}>${segs.map((x) => html`<span class=${x[1]} style=${'flex:' + c[x[0]] + ' 1 0px'}></span>`)}</div>
        <div class="lgs">${segs.map((x) => html`<span class="lg"><span class="bar"><span class=${x[1]}></span></span>${x[2]} <b>${c[x[0]]}</b></span>`)}</div></section>
      ${units.length ? units : html`<p class="card pc mut">دروس هالمادة بتطلع هون أول ما يجهز فهرس الكتاب أو أول ملف.</p>`}
    </div>
  </div></main>`;
}

export function MyDates(X) {
  const { W } = X, p = W.people[0], list = p ? W.sesOf(p).filter((x) => !W.sorry(x)) : [], next = list.filter((x) => !W.past(x)), old = list.filter(W.past).reverse();
  return html`<main class="wrap thin">
    <h1>مواعيد التصوير</h1>
    ${!next.length && html`<p class="src mut">ما في مواعيد جاية هلأ.</p>`}
    ${next.map((x, i) => { const g = W.day(x.d); return html`<section class="day" aria-label=${W.dname(x.d)}><div class=${'dt' + (i ? '' : ' hot')}><span>${g.w}</span><b>${g.d}</b><span>${g.m}</span></div>
      <article class="card se"><div class="row sp"><h2>${time(x)}</h2><span class="tag">${W.inDays(g.left)}</span></div>
        ${x.note && html`<p>${x.note}</p>`}
        <ul>${seven(X, x).map((q) => html`<li>${Book(q.nb)}<span class="nm grow">${q.go ? html`<button type="button" class="tt" onClick=${q.go}>${T(q.t)}</button>` : html`<b>${T(q.t)}</b>`}<small>${q.sub}</small></span>${q.tag && html`<span class="tag">${q.tag}</span>`}${q.warn && html`<button type="button" class="btn or" onClick=${q.go}>راجعو واعتمدو</button>`}</li>`)}</ul>
      </article></section>`; })}
    ${old.length > 0 && html`<section class="blk"><h2>مواعيد خلصت</h2><div class="card ul">${old.map((x) => html`<div class="lr wrapy"><b class="when">${W.dname(x.d)}</b><span class="grow">${seven(X, x).map((q, i) => html`${i ? '، ' : ''}${T(q.t)}${q.p === 1 ? ' (جزء منو)' : ''}`)}</span></div>`)}</div></section>`}
  </main>`;
}

/* المسودة بتضل محفوظة عالجهاز لحد ما تنحفظ الملاحظة، فما بتضيع إذا انقطع النت أو تسكّر الموقع */
const DK = (k) => 'pt-draft:' + k;
const draftOf = (k) => { try { return localStorage.getItem(DK(k)) || ''; } catch (e) { return ''; } };
const keep = (k, t) => { try { if (t) localStorage.setItem(DK(k), t); else localStorage.removeItem(DK(k)); } catch (e) { /* التخزين ممنوع */ } };

export function View({ X, k }) {
  const { W, nav } = X, l = W.LES[k.split('|')[1]], file = l && W.fileOf(k), [n, setN] = useState(1), [total, setTotal] = useState((file && file.slides) || 1), [gen, setGen] = useState(false), [draft, setDraft] = useState(draftOf(k)), [sure, setSure] = useState(0), write = (t) => { setDraft(t); keep(k, t); };
  if (!l || !l.ready) return html`<main class="wrap"><button type="button" class="lnk" onClick=${() => X.back({ view: '' })}>${I('back')}رجوع</button><p class="card pc">هالدرس ما إلو ملف هلأ.</p></main>`;
  const z = W.seen(k), notes = W.notesOf(k), open = W.openOf(k), rest = waiting(W).filter((x) => x !== k), src = X.fileUrl(file);
  /* الشريط: وقت السحب بيتغيّر الرقم بس، والشريحة بتنفتح لما توقف أو تترك. فتح كل شريحة عالطريق بيعلّق الصفحة */
  const [drag, setDrag] = useState(0), tm = useRef(0), at = drag || n, slide = (i, ms) => { setDrag(i); clearTimeout(tm.current); tm.current = setTimeout(() => { setDrag(0); setN(i); }, ms); };
  useEffect(() => () => clearTimeout(tm.current), []);
  const to = (i) => { clearTimeout(tm.current); setDrag(0); setN(Math.max(1, Math.min(total, i))); }, jump = (i) => { setN(Math.min(total, i)); const e = document.getElementById('slide'); if (X.phone && e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  const hint = z[0] === 'ready' ? (notes.some((x) => x.fixed) ? 'تعدّلت ملاحظاتك. شوف الملف واعتمدو.' : 'إذا الملف تمام، اعتمدو.') : z[0] === 'fix' ? 'عم نعدّل ملاحظاتك، وبعدها بتقدر تعتمد الملف.' : z[0] === 'ok' ? 'اعتمدت الملف. أي ملاحظة جديدة بترجّعو للتعديل.' : z[0] === 'part' ? 'تصوّر جزء من الدرس، وباقي التكملة.' : 'هالدرس تصوّر.';
  const add = async () => { const t = draft.trim(); if (t && await X.act('note_add', { lesson: l.id, slide: gen ? 0 : n, body: t }, 'انحفظت الملاحظة.')) write(''); };
  const del = async (x) => { if (sure !== x.id) { setSure(x.id); return; } setSure(0); await X.act('note_delete', { note: x.id }, 'انحذفت الملاحظة.'); };
  const approve = () => (draft.trim() ? X.say('في ملاحظة مكتوبة وما انحفظت. احفظها أو امسحها أول.') : X.act('approve', { lesson: l.id }, 'اعتمدت الملف.'));
  const zoom = !!nav.zoom, small = () => X.back({ zoom: false }), box = useRef(null);
  useEffect(() => { if (zoom && box.current) box.current.focus({ preventScroll: true }); }, [zoom]);
  const key = (e) => { if (!zoom) return; const f = { Escape: small, ArrowLeft: () => to(n + 1), ArrowRight: () => to(n - 1) }[e.key]; if (f) { e.preventDefault(); e.stopPropagation(); f(); } };
  return html`<main class="wrap vwrap">
    <div class="bh vh"><button type="button" class="lnk" onClick=${() => X.back({ view: '', zoom: false })}>${I('back')}رجوع</button><h1>${T(l.t)}</h1>${St(z[1], z[2])}</div>
    <div class="vw">
      <section aria-label="عرض الدرس" class="col near">
        ${/* نفس العناصر بالوضعين، والفرق بالشكل بس: إذا انتقل الإطار من مكانو، بيرجع ينفتح الملف من الأول */ ''}
        <div class=${zoom ? 'zoom' : 'inl'} role=${zoom ? 'dialog' : undefined} aria-modal=${zoom ? 'true' : undefined} aria-label=${zoom ? 'الشريحة مكبّرة' : undefined} tabindex=${zoom ? -1 : undefined} ref=${box} onKeyDown=${key}><div class="rot">
          <div class="side1" hidden=${!zoom}><button type="button" class="ic" aria-label="الشريحة السابقة" disabled=${n <= 1} onClick=${() => to(n - 1)}>${I('back')}</button></div>
          <div class="sl" id="slide"><${Deck} src=${src} n=${n} live=${zoom} hold=${drag > 0} title=${l.t} onTotal=${setTotal} onSlide=${setN} onTap=${() => X.go({ zoom: true })} onEsc=${() => zoom && small()} onSwipe=${(d) => to(n + d)} />${drag > 0 && drag !== n && html`<div class="hop" aria-hidden="true"><b>${drag}</b></div>`}</div>
          <div class="side1" hidden=${!zoom}><button type="button" class="ic" aria-label="تصغير" onClick=${small}>${I('x')}</button><span>${n}<br />من ${total}</span><button type="button" class="ic" aria-label="الشريحة التالية" disabled=${n >= total} onClick=${() => to(n + 1)}>${I('go')}</button></div>
        </div></div>
        <div class="ctl"><button type="button" class="ic" aria-label="الشريحة السابقة" disabled=${n <= 1} onClick=${() => to(n - 1)}>${I('back')}</button>
          <div class="rg">${uniq(open.filter((x) => x.n).map((x) => x.n)).map((x) => html`<em style=${'inset-inline-start:calc(13px + (100% - 26px)*' + ((x - 1) / Math.max(1, total - 1)).toFixed(4) + ')'}></em>`)}<input type="range" min="1" max=${total} value=${at} onInput=${(e) => slide(+e.target.value, 300)} onChange=${(e) => slide(+e.target.value, 40)} aria-label="رقم الشريحة" /></div>
          <button type="button" class="ic" aria-label="الشريحة التالية" disabled=${n >= total} onClick=${() => to(n + 1)}>${I('go')}</button></div>
        <div class="row sp"><b>الشريحة ${at} من ${total}</b><button type="button" class="btn gh" onClick=${() => X.go({ zoom: true })}>${I('expand')}كبّر الشريحة</button></div>
      </section>
      <aside aria-label="الملاحظات" class="col near2">
        <div class="okbar"><span class="grow">${hint}</span>${z[0] === 'ready' && html`<button type="button" class="btn or" onClick=${approve}>اعتماد الملف</button>`}${z[0] !== 'ready' && rest.length > 0 && html`<button type="button" class="btn" onClick=${() => X.go({ view: rest[0] }, 'same')}>الملف الجاي</button>`}</div>
        <div class="card nbox"><label for="note">اكتب ملاحظتك</label>
          ${Seg([{ t: 'الشريحة ' + n, on: !gen, go: () => setGen(false) }, { t: 'كل العرض', on: gen, go: () => setGen(true) }], 'الملاحظة على شو؟')}
          <textarea id="note" class="in" rows="3" maxlength="2000" placeholder=${gen ? 'ملاحظة عامة على كل العرض' : 'شو بدك يتعدّل بهالشريحة؟'} value=${draft} onInput=${(e) => write(e.target.value)}></textarea>
          <button type="button" class="btn" disabled=${!draft.trim()} onClick=${add}>حفظ الملاحظة</button></div>
        ${notes.slice().sort((a, b) => !!a.fixed - !!b.fixed || W.byslide(a, b)).map((x) => html`<div key=${x.id} class=${'nt white' + (x.fixed ? ' ok' : '')}><div class="row sp">${x.n ? html`<button type="button" class="lnk" onClick=${() => jump(x.n)}>${W.slot(x)}</button>` : html`<b class="gen">${W.slot(x)}</b>`}${x.fixed ? html`<span class="tag gr">تعدّلت</span>` : sure === x.id ? html`<button type="button" class="lnk late" onClick=${() => del(x)}>أكيد احذفها</button>` : html`<button type="button" class="ic flat" aria-label=${'احذف ملاحظة ' + W.slot(x)} onClick=${() => del(x)}>${I('trash')}</button>`}</div><span class="body" dir="auto">${x.x}</span></div>`)}
        <a class="lnk" href=${src} target="_blank" rel="noopener">${I('out')}جرّب الدرس متل وقت التصوير</a>
      </aside>
    </div>
  </main>`;
}
