/* صور الملاحظات: الأستاذ بيرسم على الشريحة نفسها، أو على صورة من جهازو (لقطة شاشة، صفحة من الكتاب…)، وبتنلزق بملاحظتو.
   الرسم بيصير جزء من الصورة، فالأدمن وكلود بيشوفو صورة وحدة جاهزة. الصور بالسيرفر، ورابطها بينفتح بلا حساب (server/office/index.ts). */
import { html, useEffect, useRef, useState } from './lib.js';
import { I, Dialog } from './ui.js';

const BIG = 1600, SMALL = 1000, LIMIT = 420000;      // الضلع الكبير: ما بيزيد عن BIG ولا بينقص عن SMALL (ليطلع الخط ناعم على قصاصة صغيرة). LIMIT: حجم الملف، والسيرفر بيرفض فوق 600 ألف
export const MOST = 4;                 // كم صورة مع الملاحظة الوحدة. نفس الرقم بالسيرفر (pic_put)
let source = null;                     // يلي عم ينرسم عليه: ملف أو canvas. مو بـ nav، لأنو nav بينحفظ بتاريخ المتصفّح
export const draw = (X, from) => { source = from; X.go({ draw: 1 }); };

const APPLE = /AppleWebKit/.test(navigator.userAgent) && !/Chrome\//.test(navigator.userAgent), later = (ms) => new Promise((ok) => setTimeout(ok, ms));      // سفاري، وكل متصفّحات الآيفون
const blank = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
const paper = (img, w, h) => { const c = blank(w, h), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); return c; };
const read = (from) => new Promise((ok, no) => {
  if (from instanceof HTMLCanvasElement) { ok(from); return; } const u = URL.createObjectURL(from), i = new Image(), end = (f, x) => { f(x); URL.revokeObjectURL(u); };
  i.onload = () => { const w = i.naturalWidth, h = i.naturalHeight, m = Math.max(w, h), k = m > BIG ? BIG / m : m < SMALL ? SMALL / m : 1; if (w && h) end(ok, paper(i, w * k, h * k)); else end(no); }; i.onerror = () => end(no); i.src = u;
});

/* صورة الشريحة المفتوحة، من ملف الدرس نفسو: منحطها مع تنسيقاتها جوّا SVG والمتصفّح بيرسمها. القطع يلي برّا الشريحة (الشعار والرقم) ما بتطلع.
   w نافذة الدرس. الرسوم ثلاثية الأبعاد (canvas) بتنتسخ متل ما هي هلأ، وشوف lasting بـ guard.js */
export async function snap(w) {
  const d = w.document, live = w.__deck.slides[w.__deck.cur], way = new Set(), W = w.innerWidth, H = w.innerHeight; for (let e = live; e; e = e.parentElement) way.add(e);
  const slide = () => {
    const c = live.cloneNode(true), was = live.querySelectorAll('canvas,input'); c.querySelectorAll('canvas,input').forEach((e, i) => {
      if (e.tagName === 'INPUT') { e.setAttribute('value', was[i].value); return; }
      const m = d.createElement('img'), s = w.getComputedStyle(was[i]); Array.from(e.attributes).forEach((a) => m.setAttribute(a.name, a.value)); m.style.width = s.width; m.style.height = s.height; m.src = was[i].toDataURL(); e.replaceWith(m);
    });
    return c;
  };
  const styles = (e) => { const c = e.cloneNode(false); e.querySelectorAll('style').forEach((x) => c.append(x.cloneNode(true))); return c; };
  const path = (e) => { const c = e.cloneNode(false); Array.from(e.children).forEach((k) => { if (k === live) c.append(slide()); else if (way.has(k)) c.append(path(k)); else if (k.tagName === 'HEAD') c.append(styles(k)); else if (k.tagName === 'STYLE' || (k.tagName === 'svg' && k.querySelector('defs'))) c.append(k.cloneNode(true)); }); return c; };
  const root = path(d.documentElement), still = d.createElement('style'); still.textContent = 'html::before{display:none!important}*,*::before,*::after{animation:none!important;transition:none!important}'; root.querySelector('head').append(still); root.querySelectorAll('script').forEach((x) => x.remove());
  const x = new XMLSerializer().serializeToString(root).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, ''), i = new Image();
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject width="100%" height="100%">${x}</foreignObject></svg>`); await i.decode();
  const r = live.getBoundingClientRect(), c = blank(BIG, BIG * r.height / r.width), g = c.getContext('2d'), put = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, r.x + .5, r.y + .5, r.width - 1, r.height - 1, 0, 0, c.width, c.height); }; put();
  if (APPLE) for (const ms of [120, 250]) { await later(ms); put(); }      // هناك أول رسمة ممكن تطلع بلا الخطوط والصور، لأنها بتنفتح بعدها بلحظة
  g.getImageData(0, 0, 1, 1); return c;      // إذا المتصفّح ما بيسمح ناخد الصورة، منعرف من هون
}

/* لوح الرسم: إصبع أو فأرة بيرسمو، وإصبعين بيكبّرو. كل النقط بإحداثيات الصورة، فالتكبير والتدوير ما بيغيّرو مكان الخط */
const RED = '#E3182D';
const ink = (x, l) => [[l.w * 2, 'rgba(255,255,255,.92)'], [l.w, RED]].forEach(([w, c]) => {      // حفّة بيضا: بيبيّن الخط على أي لون
  const p = l.p, z = p[p.length - 1]; Object.assign(x, { lineWidth: w, strokeStyle: c, lineCap: 'round', lineJoin: 'round' }); x.beginPath(); x.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); x.lineTo(z[0] + .1, z[1]); x.stroke();
});
class Board {
  constructor(stage, view, pic, changed) {
    Object.assign(this, { stage, view, pic, changed, lines: [], now: null, on: new Map(), grip: null, raf: 0 }); this.redo();
    this.off = Object.entries({ pointerdown: this.down, pointermove: this.move, pointerup: this.up, pointercancel: this.up }).map(([n, f]) => { const g = f.bind(this); stage.addEventListener(n, g); return () => stage.removeEventListener(n, g); });
    this.eye = new ResizeObserver(() => this.fit()); this.eye.observe(stage);
  }
  end() { this.off.forEach((f) => f()); this.eye.disconnect(); cancelAnimationFrame(this.raf); }
  /* done: الصورة مع الخطوط الخالصة. view: يلي عالشاشة، ومعها الخط يلي عم ينرسم */
  redo() { const c = this.done = blank(this.pic.width, this.pic.height), x = c.getContext('2d'); x.drawImage(this.pic, 0, 0); this.lines.forEach((l) => ink(x, l)); this.view.width = c.width; this.view.height = c.height; this.fit(); this.paint(); this.changed(this.lines.length); }
  paint() { if (!this.raf) this.raf = requestAnimationFrame(() => { this.raf = 0; const x = this.view.getContext('2d'); x.drawImage(this.done, 0, 0); if (this.now) ink(x, this.now); }); }
  fit() { const a = this.stage.clientWidth, b = this.stage.clientHeight, k = Math.min(a / this.pic.width, b / this.pic.height), w = this.pic.width * k, h = this.pic.height * k; this.size = [w, h]; Object.assign(this.view.style, { width: w + 'px', height: h + 'px' }); this.put(1, 0, 0); }
  put(s, x, y) { const hold = (v, size, room) => (size <= room ? (room - size) / 2 : Math.min(0, Math.max(room - size, v))), [w, h] = this.size; this.at = { s, x: hold(x, w * s, this.stage.clientWidth), y: hold(y, h * s, this.stage.clientHeight) }; this.view.style.transform = `translate(${this.at.x}px,${this.at.y}px) scale(${s})`; }
  spot(e) { const r = this.view.getBoundingClientRect(), k = this.pic.width / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }
  two() { const r = this.stage.getBoundingClientRect(), [a, b] = Array.from(this.on.values()); return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2 - r.left, y: (a[1] + b[1]) / 2 - r.top }; }
  down(e) {
    if (e.button || this.on.size > 1) return; e.preventDefault(); this.stage.setPointerCapture(e.pointerId); this.on.set(e.pointerId, [e.clientX, e.clientY]);
    if (this.on.size === 2) { this.now = null; this.grip = Object.assign(this.two(), { at: this.at }); this.paint(); return; }
    const k = this.pic.width / this.view.getBoundingClientRect().width, big = Math.max(this.pic.width, this.pic.height); this.now = { w: Math.min(big * .012, Math.max(big * .0035, 3.2 * k)), p: [this.spot(e)] }; this.paint();
  }
  move(e) {
    if (!this.on.has(e.pointerId)) return; this.on.set(e.pointerId, [e.clientX, e.clientY]);
    if (this.grip) { if (this.on.size < 2) return; const g = this.grip, t = this.two(), s = Math.min(6, Math.max(1, g.at.s * t.d / g.d)), k = s / g.at.s; this.put(s, t.x - (g.x - g.at.x) * k, t.y - (g.y - g.at.y) * k); return; }
    if (this.now) { const more = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (more.length ? more : [e]).forEach((z) => this.now.p.push(this.spot(z))); this.paint(); }
  }
  up(e) { if (!this.on.delete(e.pointerId)) return; const l = this.now; this.now = null; if (l && e.type === 'pointerup') { this.lines.push(l); ink(this.done.getContext('2d'), l); this.changed(this.lines.length); } if (!this.on.size) this.grip = null; this.paint(); }
  back() { this.lines.pop(); this.redo(); }
  wipe() { this.lines = []; this.redo(); }
  turn() { const o = this.pic, h = o.height, c = blank(h, o.width), x = c.getContext('2d'); x.translate(h, 0); x.rotate(Math.PI / 2); x.drawImage(o, 0, 0); this.lines.forEach((l) => { l.p = l.p.map(([a, b]) => [h - b, a]); }); this.pic = c; this.redo(); }
  /* JPEG بـ base64. إذا طلع كبير، منخفّف الجودة وبعدها القياس */
  async file() {
    for (const [q, k] of [[.86, 1], [.72, 1], [.58, 1], [.6, .7], [.5, .5]]) {
      const c = k === 1 ? this.done : paper(this.done, this.done.width * k, this.done.height * k), b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', q));
      if (b && b.size <= LIMIT) return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(b); });
    }
    throw new Error('big');
  }
}

/* نافذة الرسم. save: بيرفع الصورة، وبيرجّع شي إذا انحفظت. وإذا لأ، الرسم بيضل ليجرّب مرة تانية */
export function Draw({ X, save }) {
  const stage = useRef(null), view = useRef(null), b = useRef(null), here = useRef(true), [n, setN] = useState(-1), [busy, setBusy] = useState(false), [slide] = useState(() => source instanceof HTMLCanvasElement), title = slide ? 'الرسم على الشريحة' : 'الرسم على الصورة', close = () => X.back({ draw: 0 });
  useEffect(() => {
    if (!source) { close(); return; }
    read(source).then((pic) => { if (here.current) b.current = new Board(stage.current, view.current, pic, setN); }, () => { if (here.current) { X.say('تعذّر فتح هذه الصورة. اختر صورة أخرى.'); close(); } });
    return () => { here.current = false; source = null; if (b.current) b.current.end(); };
  }, []);
  const send = async () => { setBusy(true); let ok = null; try { ok = await save(await b.current.file()); } catch (e) { X.say('تعذّر تجهيز هذه الصورة. اختر صورة أخرى.'); } if (!here.current) return; setBusy(false); if (ok) close(); };
  const Tool = (icon, t, off, go) => html`<button type="button" class="lnk" disabled=${off || busy} onClick=${go}>${I(icon)}${t}</button>`;
  return html`<${Dialog} cls="modal draw" label=${title} onClose=${close} firm>
    <div class="row sp"><h2>${title}</h2><button type="button" class="ic" aria-label="إغلاق" onClick=${close}>${I('x')}</button></div>
    <p>${X.phone ? 'ضع بإصبعك دائرة حول ما تريد تعديله. للتكبير استعمل إصبعين.' : 'ضع بالفأرة دائرة حول ما تريد تعديله.'}</p>
    <div class="stage" ref=${stage}><canvas ref=${view} hidden=${n < 0}></canvas>${n < 0 && html`<span class="spin"></span>`}</div>
    <div class="row tools">${Tool('undo', 'تراجع', n < 1, () => b.current.back())}${Tool('trash', 'مسح الرسم', n < 1, () => b.current.wipe())}${!slide && Tool('turn', 'تدوير', n < 0, () => b.current.turn())}</div>
    <button type="button" class="btn or wide" disabled=${n < 0 || busy} onClick=${send}>${busy ? 'جارٍ رفع الصورة…' : 'إضافة الصورة إلى الملاحظة'}</button><//>`;
}

/* الصور الصغيرة تحت الملاحظة. كبسة بتفتح الصورة */
export const Pics = (X, list) => list && list.length > 0 && html`<div class="pics">${list.map((id, i) => html`<button type="button" key=${id} class="pc" aria-label=${'عرض الصورة ' + (i + 1)} onClick=${() => X.go({ pic: id })}><img src=${X.pic(id)} alt="" /></button>`)}</div>`;
export function Look({ X, id }) {
  const n = X.W.S.notes.find((x) => x.p && x.p.includes(id)), [sure, setSure] = useState(false), close = () => X.back({ pic: '' });
  useEffect(() => { if (!n) close(); }, [!n]); if (!n) return null;
  return html`<${Dialog} cls="modal look" label="صورة الملاحظة" onClose=${close} top>
    <div class="row sp"><h2>${X.W.slot(n)}</h2><button type="button" class="ic" aria-label="إغلاق" onClick=${close}>${I('x')}</button></div>
    <img src=${X.pic(id)} alt=${'صورة مع ملاحظة: ' + (n.x || X.W.slot(n))} />
    ${n.x && html`<p class="body" dir="auto">${n.x}</p>`}
    ${!X.admin && n.sent === false && html`<div><button type="button" class="lnk late" onClick=${() => (sure ? X.act('pic_delete', { pic: id }, 'حُذفت الصورة.') : setSure(true))}>${I('trash')}${sure ? 'تأكيد حذف الصورة' : 'حذف الصورة'}</button></div>`}<//>`;
}
