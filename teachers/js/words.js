/* كلام وأرقام وتواريخ، بالفصحى وبأسماء الشهور السورية.
   العدد مع معدودو: 1، 2، 3-10، 11-99، وغيرهن (0 و100) متل «100 درس» */
export const cnt = (n, a) => { const r = n % 100; return n === 1 ? a[0] : n === 2 ? a[1] : n + ' ' + (r > 2 && r < 11 ? a[2] : r > 10 ? a[3] : a[0].split(' ')[0]); };
/* المثنّى بعد حرف جر أو فعل: «يومان» بيصير «يومين» */
export const obl = (s) => s.replace(/ان$/, 'ين');
export const C = {
  l: ['درس واحد', 'درسان', 'دروس', 'درساً'], f: ['ملف واحد', 'ملفان', 'ملفات', 'ملفاً'], n: ['ملاحظة واحدة', 'ملاحظتان', 'ملاحظات', 'ملاحظة'],
  v: ['فيديو واحد', 'فيديوهان', 'فيديوهات', 'فيديو'], s: ['مادة واحدة', 'مادتان', 'مواد', 'مادة'], x: ['مرة واحدة', 'مرتين', 'مرات', 'مرة'],
  r: ['درس جاهز واحد', 'درسان جاهزان', 'دروس جاهزة', 'درساً جاهزاً'], d: ['يوم واحد', 'يومان', 'أيام', 'يوماً'], t: ['أستاذ واحد', 'أستاذان', 'أساتذة', 'أستاذاً'], p: ['شريحة واحدة', 'شريحتان', 'شرائح', 'شريحة']
};
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const utc = (x) => { const p = x.slice(0, 10).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };

/* اليوم بتوقيت سوريا، مهما كان توقيت الجهاز */
export const dayOf = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Damascus', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t);
export const today = () => dayOf(new Date());

export function words(TODAY) {
  const day = (x) => { const p = x.slice(0, 10).split('-').map(Number); return { w: DAYS[new Date(utc(x)).getUTCDay()], d: p[2], m: MONTHS[p[1] - 1], y: p[0], left: Math.round((utc(x) - utc(TODAY)) / 864e5) }; };
  const full = (x) => { const g = day(x); return g.d + ' ' + g.m + (g.y === +TODAY.slice(0, 4) ? '' : ' ' + g.y); };
  const dname = (x) => { const g = day(x); return g.w + ' ' + g.d + ' ' + g.m; };
  const inDays = (n) => (n === 0 ? 'اليوم' : n === 1 ? 'غداً' : 'بعد ' + obl(cnt(n, C.d)));
  const ago = (x) => { const n = -day(x).left; return n <= 0 ? 'منذ اليوم' : n === 1 ? 'منذ أمس' : 'منذ ' + obl(cnt(n, C.d)); };
  const due = (x) => { if (!x) return ['', '']; const n = day(x).left; return n < 0 ? ['انتهت المهلة', 'late'] : [n === 0 ? 'اليوم آخر يوم' : 'المتبقي: ' + cnt(n, C.d), n <= 15 ? 'late' : '']; };
  return { TODAY, day, full, dname, inDays, ago, due };
}
/* الساعة متل ما مكتوبة بجدول المصوّرين: 14:00 بتطلع 2:00. إذا ما في وقت نهاية، بيبيّن وقت البداية بس */
const h12 = (s) => ((+s.slice(0, 2) + 11) % 12) + 1 + s.slice(2);
export const hours = (x) => (x.a ? (x.b ? 'من ' + h12(x.a) + ' إلى ' + h12(x.b) : 'الساعة ' + h12(x.a)) : ''), room = (x) => (x.r ? 'استديو ' + x.r : '');
export const time = (x) => [hours(x), room(x)].filter(Boolean).join(' · ');
