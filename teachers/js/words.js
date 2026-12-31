/* كلام وأرقام وتواريخ، بالفصحى وبأسماء الشهور السورية.
   العدد مع معدودو: 1، 2، 3-10، 11-99، وغيرهن (0 و100) متل «100 درس» */
export const cnt = (n, a) => { const r = n % 100; return n === 1 ? a[0] : n === 2 ? a[1] : n + ' ' + (r > 2 && r < 11 ? a[2] : r > 10 ? a[3] : a[0].split(' ')[0]); };
/* المثنّى بعد حرف جر أو فعل: «يومان» بيصير «يومين» */
export const obl = (s) => s.replace(/ان$/, 'ين');
export const C = {
  a: ['اعتماد واحد', 'اعتمادان', 'اعتمادات', 'اعتماداً'], l: ['درس واحد', 'درسان', 'دروس', 'درساً'], f: ['ملف واحد', 'ملفان', 'ملفات', 'ملفاً'], n: ['ملاحظة واحدة', 'ملاحظتان', 'ملاحظات', 'ملاحظة'],
  m: ['موعد واحد', 'موعدان', 'مواعيد', 'موعداً'], s: ['مادة واحدة', 'مادتان', 'مواد', 'مادة'], x: ['مرة واحدة', 'مرتين', 'مرات', 'مرة'],
  r: ['درس جاهز واحد', 'درسان جاهزان', 'دروس جاهزة', 'درساً جاهزاً'], d: ['يوم واحد', 'يومان', 'أيام', 'يوماً'], t: ['أستاذ واحد', 'أستاذان', 'أساتذة', 'أستاذاً'], p: ['شريحة واحدة', 'شريحتان', 'شرائح', 'شريحة']
};
const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const utc = (x) => { const p = x.slice(0, 10).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };
export const plus = (d, n) => new Date(utc(d) + n * 864e5).toISOString().slice(0, 10);
/* أسبوع التصوير بيبلّش السبت. sat: سبت الأسبوع يلي فيه هاليوم */
const dow = (d) => (new Date(utc(d)).getUTCDay() + 1) % 7;      // السبت 0، الخميس 5، الجمعة 6
export const sat = (d) => plus(d, -dow(d));

/* اليوم بتوقيت سوريا، مهما كان توقيت الجهاز */
export const dayOf = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Damascus', year: 'numeric', month: '2-digit', day: '2-digit' }).format(t);
export const today = () => dayOf(new Date());

export function words(TODAY) {
  const day = (x) => { const p = x.slice(0, 10).split('-').map(Number); return { w: DAYS[new Date(utc(x)).getUTCDay()], d: p[2], m: MONTHS[p[1] - 1], y: p[0], left: Math.round((utc(x) - utc(TODAY)) / 864e5) }; };
  const full = (x) => { const g = day(x); return g.d + ' ' + g.m + (g.y === +TODAY.slice(0, 4) ? '' : ' ' + g.y); };
  const dname = (x) => { const g = day(x); return g.w + ' ' + g.d + ' ' + g.m; };
  /* «من السبت 2 إلى الخميس 7 كانون الثاني» */
  const span = (a, b) => { const g = day(a); return 'من ' + (g.m === day(b).m ? g.w + ' ' + g.d : dname(a)) + ' إلى ' + dname(b); };
  /* الأسبوع يلي بيفتح عليه جدول المواعيد: هالأسبوع، والجمعة الأسبوع الجاي لأنو التصوير خلص. وask: أسبوع لازم تكون مواعيدو تدخّلت (من الخميس، موعد التذكير، لحد السبت) */
  const n = dow(TODAY), week = plus(sat(TODAY), n === 6 ? 7 : 0), ask = n > 4 || !n ? plus(sat(TODAY), n ? 7 : 0) : '';
  const weekName = (w) => ({ '-7': 'الأسبوع السابق', 0: 'هذا الأسبوع', 7: 'الأسبوع القادم' })[Math.round((utc(w) - utc(sat(TODAY))) / 864e5)] || '';
  const inDays = (n) => (n === 0 ? 'اليوم' : n === 1 ? 'غداً' : 'بعد ' + obl(cnt(n, C.d)));
  const ago = (x) => { const n = -day(x).left; return n <= 0 ? 'منذ اليوم' : n === 1 ? 'منذ أمس' : 'منذ ' + obl(cnt(n, C.d)); };
  const due = (x) => { if (!x) return ['', '']; const n = day(x).left; return n < 0 ? ['انتهت المهلة', 'late'] : [n === 0 ? 'اليوم آخر يوم' : 'المتبقي: ' + cnt(n, C.d), n <= 15 ? 'late' : '']; };
  return { TODAY, day, full, dname, span, week, ask, weekName, inDays, ago, due };
}
/* الساعة متل ما بيحكوها: 14:00 بتطلع 2:00. إذا ما في وقت نهاية، بيبيّن وقت البداية بس */
export const h12 = (s) => ((+s.slice(0, 2) + 11) % 12) + 1 + s.slice(2);
export const hours = (x) => (x.a ? (x.b ? 'من ' + h12(x.a) + ' إلى ' + h12(x.b) : 'الساعة ' + h12(x.a)) : ''), room = (x) => (x.r ? 'استديو ' + x.r : '');
export const time = (x) => [hours(x), room(x)].filter(Boolean).join(' · ');

/* رسالة بيانات الدخول للأستاذ. أسهل شي عالموبايل ينتسخ كل الرسالة، فإذا لزقها الأستاذ كلها بخانة، fromLetter بتاخد منها الاسم وكلمة السر.
   الخانة بتشيل السطور لحالها، فكلمة السر بتوقف عند أول فراغ أو حرف عربي */
export const letter = (home, u, p) => 'هذا حسابك على موقع متابعة تصوير المنهاج التفاعلي:\n' + home + '\nاسم المستخدم: ' + u + '\nكلمة المرور: ' + p + '\n\nافتح الرابط من هاتفك وسجّل الدخول، ثم ثبّت التطبيق وفعّل الإشعارات كما يظهر لك. من دون ذلك لا يصلك إشعار بالدروس الجديدة ولا بمواعيد التصوير.\nعند مراجعة أي درس، اكتب ملاحظاتك على كل الشرائح أولاً، أو قلها بصوتك لتُكتب، ثم أرسلها كلها بضغطة واحدة.';
export const fromLetter = (t) => { const m = /اسم المستخدم:\s*([\w.-]+)\s*كلمة المرور:\s*([^\s\u0600-\u06ff]+)/.exec(t); return m && { u: m[1], p: m[2] }; };
