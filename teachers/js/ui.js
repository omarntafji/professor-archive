/* قطع مشتركة: الأيقونات، الحالة، الشرايط، النوافذ، وعرض الدرس */
import { html, useEffect, useLayoutEffect, useRef, useState } from './lib.js';
import { cnt, C } from './words.js';
import { seal, veil, unveil } from './guard.js';

const P = {
  back: 'M9 5l7 7-7 7', go: 'M15 5l-7 7 7 7', x: 'M6 6l12 12M18 6L6 18', ok: 'M5 12.5l4.5 4.5L19 7.5', down: 'M6 9l6 6 6-6', list: 'M4 6h16M4 12h16M4 18h16',
  copy: 'M9 9h9.500v11H9zM15 9V4H5.500v11H9', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', expand: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5', sheet: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  edit: 'M4.500 19.500l1-4.500L16 4.500l3.500 3.500L9 18.500zM13.500 7l3.500 3.500', add: 'M12 5.500v13M5.500 12h13', route: 'M6 20a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM18 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM8.5 17.5H15a3 3 0 003-3V9', bell: 'M6 16.500V11a6 6 0 1112 0v5.500l1.500 2h-15zM10 21h4', phone: 'M8 3h8a2 2 0 012 2v14a2 2 0 01-2 2H8a2 2 0 01-2-2V5a2 2 0 012-2zM10.500 18h3',
  undo: 'M8.500 5.500L4 10l4.500 4.500M4.500 10H15a4.750 4.750 0 010 9.500h-4', turn: 'M19.500 12.500a7.500 7.500 0 11-2.300-5.400L19.500 9.500M19.500 4v5.500H14', pic: 'M6 5h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2zM4.500 17l4.500-4.500 3.500 3.500 2.500-2.500 4.500 4M14.500 10.500a1.250 1.250 0 100-2.500 1.250 1.250 0 000 2.500z',
  share: 'M12 15V4M8 7.500L12 3.500l4 4M7 11H6v9h12v-9h-1', plus: 'M5 4h14v16H5zM12 8.500v7M8.500 12h7', out: 'M14 5h5v5M19 5l-8 8M10 6H5v13h13v-5', save: 'M12 4v11M8 11.500l4 4 4-4M5 20h14', eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  mic: 'M12 3.500a3 3 0 013 3v5a3 3 0 01-6 0v-5a3 3 0 013-3zM5.500 11.500a6.500 6.500 0 0013 0M12 18v3M8.500 21h7',
  people: 'M9 11.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 19.500c.5-3.400 3-5.300 6.500-5.300s6 1.900 6.500 5.300M16 4.900a3.300 3.300 0 010 6.300M18 14.600c2 .8 3.200 2.500 3.500 4.900', lessons: 'M6 20a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM18 9a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM8.5 17.5H15a3 3 0 003-3V9',
  dates: 'M6.5 5.5h11A2.5 2.5 0 0120 8v9.5a2.5 2.5 0 01-2.5 2.5h-11A2.5 2.5 0 014 17.5V8a2.5 2.5 0 012.5-2.5zM4 10.5h16M8.5 3.5v4M15.5 3.5v4', accounts: 'M8.5 14.5a4 4 0 100-8 4 4 0 000 8zM12.300 10.5H21M17.5 10.5v3.500M21 10.5v2.5', home: 'M5 4.5h9.500A2.5 2.5 0 0117 7v13H7.500A2.500 2.500 0 015 17.5zM5 17.500A2.500 2.500 0 017.500 15H17M19.500 8v12'
};
const SZ = { ok: 17, sheet: 30, route: 26, people: 25, lessons: 25, dates: 25, accounts: 25, home: 25 };
export const I = (n) => { const z = SZ[n] || 22; return html`<svg width=${z} height=${z} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=${n === 'ok' ? 3.2 : /^(back|go|x|down)$/.test(n) ? 2.4 : 2.1} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${P[n]} /></svg>`; };

/* العناوين ممكن تكون فرنسي أو إنكليزي: كل واحد باتجاهو */
export const T = (t) => html`<bdi>${t}</bdi>`;
export const St = (cls, t) => html`<span class=${'st ' + cls}><i></i>${t}</span>`;
export const Book = (style, size) => html`<span class=${'nb' + (size ? ' ' + size : '')} style=${style} aria-hidden="true"></span>`;
/* شريط الحالات التلاتة: الأخضر معتمد، والأزرق جاهز، والباقي لم يُجهّز. c: كم درس بكل حالة، بترتيب STN */
export const HUE = ['', 'rdy', 'grn'];
export const Bar = (c, label) => html`<div class="bar" role="img" aria-label=${label}>${[2, 1, 0].filter((i) => c[i]).map((i) => html`<span class=${HUE[i]} style=${'flex:' + c[i] + ' 1 0px'}></span>`)}</div>`;
export const Seg = (list, label, full = true) => html`<div class=${'seg' + (full ? ' full' : '')} role="group" aria-label=${label}>${list.map((s) => html`<button type="button" class=${s.c || ''} aria-pressed=${s.on ? 'true' : 'false'} disabled=${s.off} onClick=${s.go}>${s.t}</button>`)}</div>`;

/* نافذة: بتاخد التركيز وقت بتفتح، وEscape بتسكّرها. top: فوق نافذة تانية، فـ Escape إلها أول. firm: الكبسة برّاتها ما بتسكّرها */
export function Dialog({ cls, label, onClose, top, firm, children }) {
  const ref = useRef(null), was = useRef(null), end = useRef(onClose); end.current = onClose;
  // عالصفحة كلها مو عالنافذة: إذا انحذف الزر يلي عليه التركيز، Escape بيضل يشتغل
  useEffect(() => { const k = (e) => { if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); end.current(); } }; document.addEventListener('keydown', k, !!top); return () => document.removeEventListener('keydown', k, !!top); }, []);
  useEffect(() => { was.current = document.activeElement; if (ref.current && !ref.current.contains(document.activeElement)) ref.current.focus({ preventScroll: true }); return () => { try { if (was.current && was.current.isConnected) was.current.focus({ preventScroll: true }); } catch (e) { /* راح الزر */ } }; }, []);
  return html`<div class="scrim" onPointerDown=${(e) => { if (!firm && e.target === e.currentTarget) onClose(); }}><div class=${cls} role="dialog" aria-modal="true" aria-label=${label} tabindex="-1" ref=${ref}>${children}</div></div>`;
}

/* نسخ نص. إذا المتصفّح ما سمح، منحدّدو لينتسخ بالإيد */
export async function copy(text, el) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* جرّب الطريقة القديمة */ }
  const a = el || Object.assign(document.body.appendChild(document.createElement('textarea')), { value: text, readOnly: true });
  a.focus(); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  if (!el) a.remove(); return ok;
}

/* ---------- عرض الدرس ----------
   ملف الدرس نفسو من الأرشيف، مكتوب بإطار فاضي (viewer.html) من نفس العنوان، فما إلو رابط ينفتح أو ينحفظ (js/guard.js).
   منتحكّم فيه من محرّكو (window.__deck): كل شريحة بتطلع كاملة بكل قطعها، وأزرارو بتختفي لأن أزرارنا برّا.
   نفس الإطار بيضل وقت التكبير، فما بينفتح الملف مرتين. own: الدرس متل وقت التصوير، بأزرارو هو وقطعة قطعة. */
/* وقفة لرسوم الدرس وقت سحب الشريط: بترجع تكمّل من مكانها. بلاها الرسوم التقيلة (3D) بتعلّق السحب عالأجهزة الضعيفة */
function pausable(w) {
  const raf = w.requestAnimationFrame.bind(w), caf = w.cancelAnimationFrame.bind(w), wait = new Map(), real = new Map(); let on = false, k = 0;
  w.requestAnimationFrame = (f) => { if (!on) return raf(f); wait.set(--k, f); return k; };
  w.cancelAnimationFrame = (id) => { if (!wait.delete(id)) caf(real.has(id) ? real.get(id) : id); };
  return (x) => { on = x; if (!x) { wait.forEach((f, id) => real.set(id, raf(f))); wait.clear(); } };
}
/* الشريحة: عنوانها كنص (والمعادلة متل ما انكتبت بالكود)، واسمها بكود الدرس. بينحفظو مع الملاحظة */
const about = (s) => {
  const t = s.querySelector('h1,h2'), c = t && t.cloneNode(true); if (!c) return { h: '', lab: s.dataset.lab || '' };
  c.querySelectorAll('br').forEach((e) => e.replaceWith(' ')); c.querySelectorAll('.katex').forEach((e) => { const a = e.querySelector('annotation'); if (a) e.replaceWith(a.textContent); });
  return { h: c.textContent.replace(/\s+/g, ' ').trim().slice(0, 160), lab: (s.dataset.lab || '').slice(0, 60) };
};
export function Deck({ src, n, live, own, hold, cam, title, say, onSlide, onReady, onTap, onSwipe, onEsc }) {
  const fr = useRef(null), seen = useRef(n), at = useRef(-1), last = useRef(0), esc = useRef(onEsc), x0 = useRef(null), pause = useRef(null), mine = useRef(false), [st, setSt] = useState('wait'), [slow, setSlow] = useState(false), [turn, setTurn] = useState(0);
  const win = () => { try { return fr.current.contentWindow; } catch (e) { return null; } }, deck = () => { try { return win().__deck || null; } catch (e) { return null; } };
  seen.current = n; esc.current = onEsc; if (cam) cam.current = st === 'ok' ? win : null;      // نافذة الدرس، لصورة الشريحة (pic.js)
  // Layout: قبل ما يفتح الإطار أكيد. لو تأخّرت (متل ما بيصير بسفاري)، بترجّع «عم يفتح» فوق درس فتح وخلص
  useLayoutEffect(() => { setSt('wait'); setSlow(false); const t = setTimeout(() => setSlow(true), 6000); return () => clearTimeout(t); }, [src, turn]);
  /* الإطار الفاضي فتح: منجيب الدرس ومنكتبو جوّاتو. التحميل يلي بعدو هو الدرس نفسو، وبيوصلنا من loaded. pt: انكتب الدرس بهالإطار، وبتروح إذا المتصفّح رجع فتحو من أول */
  const shell = async () => {
    const me = fr.current, w = win(); if (!me || !w || w.pt) return; w.pt = 1; setSt('wait');
    try { const r = await fetch(src); if (!r.ok) throw r; const h = await r.text(); if (fr.current === me) w.put(veil(h), () => { seal(w, say); w.addEventListener('load', loaded); }); } catch (e) { if (fr.current === me) setSt('bad'); }
  };
  const loaded = () => {
    const d = deck(); if (!d) { setSt('bad'); return; }
    const w = win(), doc = w.document; doc.documentElement.classList.add('pt-calm');
    pause.current = pausable(w); open(d, seen.current - 1); onReady(Array.from(d.slides, about), doc.documentElement.dir); unveil(doc); setSt('ok');
    doc.addEventListener('keydown', (e) => { if (e.key === 'Escape') esc.current(); });
    // إذا الشريحة تغيّرت من جوّا (الأسهم مثلاً)، رقمنا بيلحقها. at: آخر شريحة منعرف إنها مفتوحة، فما منخلط بين تغيير من جوّا وتغيير منّا لسا ما وصل
    new w.MutationObserver(() => { if (d.cur !== at.current) { at.current = d.cur; onSlide(d.cur + 1); } }).observe(doc.getElementById('deck'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  };
  /* فتح الشريحة أتقل شي بالصفحة (رسوم وحركات): إذا الكبسات ورا بعض، منفتح الأخيرة بس */
  const open = (d, i) => { at.current = i; d.show(i, 99); last.current = Date.now(); };
  useEffect(() => { if (st !== 'ok') return; const t = setTimeout(() => { const d = deck(); if (d && !mine.current && d.cur !== n - 1) open(d, n - 1); }, Date.now() - last.current < 350 ? 120 : 0); return () => clearTimeout(t); }, [n, st]);
  useEffect(() => { if (pause.current) pause.current(!!hold); }, [hold]);
  /* متل وقت التصوير: أزرار الدرس بترجع، والشريحة من أول قطعة، والقيادة من جوّا. وبعدها كل شي بيرجع متل ما كان */
  useEffect(() => {
    if (st !== 'ok' || !own) return; const w = win(), d = deck(), c = w.document.documentElement.classList; mine.current = true;
    c.remove('pt-calm'); d.show(d.cur, 0); fr.current.focus({ preventScroll: true }); w.focus();
    return () => {
      mine.current = false; if (!fr.current || deck() !== d) return; for (let i = 0; i < 2; i++) w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape' }));      // الفهرس المفتوح، وبعدو القلم
      c.add('pt-calm'); fr.current.blur(); open(d, d.cur); onSlide(d.cur + 1);
    };
  }, [own, st]);
  return html`<div class="deck" onContextMenu=${(e) => e.preventDefault()}>
    <iframe key=${src + turn} ref=${fr} src="viewer.html" title=${title} onLoad=${shell} class=${st === 'ok' ? '' : 'off'} tabindex=${live ? 0 : -1}></iframe>
    ${st === 'wait' && html`<div class="ph"><span class="spin"></span><b>${T(title)}</b><span>${slow ? 'الملف كبير، لحظات من فضلك…' : 'جارٍ فتح الدرس…'}</span></div>`}
    ${st === 'bad' && html`<div class="ph"><b>تعذّر فتح الملف</b><span>تأكد من اتصالك بالإنترنت، ثم أعد المحاولة.</span><button type="button" class="btn" onClick=${() => setTurn(turn + 1)}>إعادة المحاولة</button></div>`}
    ${st === 'ok' && !live && html`<button type="button" class="tap" aria-label="تكبير الشريحة" onClick=${() => { if (x0.current !== 'swiped') onTap(); x0.current = null; }} onTouchStart=${(e) => { x0.current = e.touches[0].clientX; }} onTouchEnd=${(e) => { const dx = typeof x0.current === 'number' ? e.changedTouches[0].clientX - x0.current : 0; if (Math.abs(dx) > 45) { x0.current = 'swiped'; e.preventDefault(); onSwipe(dx > 0 ? 1 : -1); } }}></button>`}
  </div>`;
}
export const count = (n, k) => cnt(n, C[k]);
