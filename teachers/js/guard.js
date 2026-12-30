/* ملف الدرس للعرض بس، مو للحفظ (قرار المستخدم 29/12/2026).
   - اختصارات الحفظ والطباعة وعرض الكود بتوقف، والكبسة اليمين عالدرس كمان.
   - قائمة المتصفّح ما منقدر نوقّفها، بس النسخة يلي بتحفظها بتطلع مغطّاية وما بيبيّن منها شي.
   يلي ما إلو حل من موقع: تصوير الشاشة، وحدا خبير بأدوات المتصفّح، والأرشيف نفسو لأنو مفتوح. */
const key = (e, x) => e.code === 'Key' + x || String(e.key || '').toUpperCase() === x;
function banned(e) {
  if (e.key === 'F12') return true;
  if (!(e.ctrlKey || e.metaKey) || (e.getModifierState && e.getModifierState('AltGraph'))) return false;      // AltGr: عم يكتب حرف
  return ['S', 'P', 'U'].some((x) => key(e, x)) || ((e.shiftKey || e.altKey) && ['I', 'J', 'C', 'K'].some((x) => key(e, x)));
}
const no = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };

/* على نافذة وحدة (الصفحة أو إطار الدرس). بيرجّع تابع بيشيلها */
export function guard(w, say) { const f = (e) => { if (banned(e)) { no(e); say(); } }; w.addEventListener('keydown', f, true); return () => w.removeEventListener('keydown', f, true); }
/* إطار الدرس: قبل كود الدرس نفسو، فمنسبقو */
export function seal(w, say) {
  guard(w, say); ['contextmenu', 'dragstart'].forEach((t) => w.addEventListener(t, no, true));
  w.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('a[download]')) { no(e); say(); } }, true);      // بكم درس في زر بينزّل نسخة منو
  lasting(w);
}

/* الرسوم ثلاثية الأبعاد بتنمحي من الذاكرة بعد ما تطلع عالشاشة، فبتطلع فاضية بصورة الشريحة. هيك بتضل (snap بـ pic.js) */
function lasting(w) { const P = w.HTMLCanvasElement.prototype, get = P.getContext; P.getContext = function (t, o) { return get.call(this, t, /^webgl/.test(t) ? Object.assign({}, o, { preserveDrawingBuffer: true }) : o); }; }

/* الغطا: مكتوب بالدرس من أولو، وبيروح بحركة (Web Animations) مو بتغيير بالصفحة. الحركة ما بتنحفظ مع «حفظ الصفحة»، فالنسخة المحفوظة بتضل مغطّاية.
   pt-calm: أزرار الدرس وقلمو مخفيين، لأن أزرارنا برّا */
const VEIL = `<style>
html::before{content:"هذا الملف للعرض على موقع الأساتذة فقط.";position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px;background:#FBF8F2;color:#182050;font:700 24px/1.8 sans-serif;text-align:center;direction:rtl;pointer-events:none}
html{-webkit-touch-callout:none}
html.pt-calm :is(#nav,#pent,#pen,#mo-notice,#clk),#fs-launch,#fs-toggle,#fs-notice,#vedit [data-do=copy]{display:none!important}
@media print{html{display:none!important}}
</style>`;
export const veil = (h) => { const i = Math.max(0, h.indexOf('</head>')); return h.slice(0, i) + VEIL + h.slice(i); };
export function unveil(doc) {
  const r = doc.documentElement;
  try { r.animate({ visibility: ['hidden', 'hidden'] }, { duration: 1, fill: 'both', pseudoElement: '::before' }); } catch (e) { /* متصفّح قديم */ }
  if (doc.defaultView.getComputedStyle(r, '::before').visibility !== 'hidden') doc.head.appendChild(doc.createElement('style')).textContent = 'html::before{display:none!important}';      // الدرس لازم يبيّن مهما صار
}
