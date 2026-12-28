/* كلام وأرقام وتواريخ، باللهجة وبأسماء الشهور السورية */
export const cnt = (n, a) => (n === 1 ? a[0] : n === 2 ? a[1] : n + ' ' + (n > 2 && n < 11 ? a[2] : a[3]));
export const C = {
  l: ['درس واحد', 'درسين', 'دروس', 'درس'], f: ['ملف واحد', 'ملفين', 'ملفات', 'ملف'], n: ['ملاحظة وحدة', 'ملاحظتين', 'ملاحظات', 'ملاحظة'],
  v: ['فيديو واحد', 'فيديوهين', 'فيديوهات', 'فيديو'], s: ['مادة وحدة', 'مادتين', 'مواد', 'مادة'], x: ['مرة وحدة', 'مرتين', 'مرات', 'مرة'],
  d: ['يوم', 'يومين', 'أيام', 'يوم'], t: ['أستاذ واحد', 'أستاذين', 'أساتذة', 'أستاذ']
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
  const inDays = (n) => (n === 0 ? 'اليوم' : n === 1 ? 'بكرا' : 'بعد ' + cnt(n, C.d));
  const ago = (x) => { const n = -day(x).left; return n <= 0 ? 'من اليوم' : n === 1 ? 'من مبارح' : 'من ' + cnt(n, C.d); };
  const due = (x) => { if (!x) return ['', '']; const n = day(x).left; return n < 0 ? ['خلصت المهلة', 'late'] : [n === 0 ? 'آخر يوم اليوم' : 'باقي ' + cnt(n, C.d), n <= 15 ? 'late' : '']; };
  return { TODAY, day, full, dname, inDays, ago, due };
}
/* 10:00 ← الساعة متل ما هي. إذا ما في وقت نهاية، بيبيّن وقت البداية بس */
export const time = (x) => (x.a ? (x.b ? 'من ' + x.a + ' لـ ' + x.b : 'الساعة ' + x.a) : '');
