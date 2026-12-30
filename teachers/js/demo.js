/* نسخة التجربة: نفس الموقع ببيانات أمثلة، بلا سيرفر وبلا حسابات. ولا شي بينحفظ، وتحديث الصفحة بيرجّع كل شي.
   الدروس والملفات من الأرشيف نفسو. الأساتذة والمواعيد والملاحظات أمثلة، ومحسوبة نسبة لليوم فبتضل طازة. */
import { today, plus, sat } from './words.js';

const BASE = Date.UTC(2026, 11, 26), at = (n) => new Date(Date.UTC(...today().split('-').map((x, i) => (i === 1 ? x - 1 : +x))) + n * 864e5).toISOString().slice(0, 10);
const D = (s) => at(Math.round((Date.parse(s + 'T00:00:00Z') - BASE) / 864e5));      // تاريخ من يوم 26/12/2026، بينزاح لليوم
const on = (s) => { const d = D(s); return plus(sat(d), 6) !== d ? d : plus(d, d < today() ? -1 : 1); };      // يوم تصوير: ما في تصوير الجمعة

/* صورة مثال: شريحة وعليها دائرة */
const PICS = { p0: 'data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450'><path fill='#FBF8F2' d='M0 0h800v450H0z'/><path fill='#182050' d='M0 0h480v450H0z'/><circle cx='240' cy='225' r='130' fill='none' stroke='#7FD3E6' stroke-width='6'/><path d='M240 225h130M240 225l65-113' stroke='#FFD35C' stroke-width='7'/><path d='M540 70h220M540 130h220M540 165h180M540 200h220M540 300h200' stroke='#8A8FA8' stroke-width='14' stroke-linecap='round'/><path d='M530 268c60-22 200-24 236 14 26 40-60 56-140 52-80-4-126-30-96-62 10-12 30-18 60-20' fill='none' stroke='#E3182D' stroke-width='8' stroke-linecap='round'/></svg>") };

function seed() {
  const names = { L: ['أستاذ الفيزياء', 'phys.a', ['11s-phys', '08-phys']], O: ['أستاذة الفيزياء', 'phys.b', ['11s-phys']], DN: ['أستاذة الديانة', 'rel.8', ['08-rel']], Q: ['أستاذ الرياضيات', 'math.8', ['08-math', '08-math-geo']], RM: ['أستاذة الإنكليزية', 'en.11', ['11s-en']], K: ['أستاذ الفرنسية', 'fr.11', ['11-fr']], S: ['أستاذة العلوم', 'sci.11', ['11s-sci']], H: ['أستاذ التاريخ', 'hist.11', ['11l-hist']] };
  const due = { 'L|11s-phys': '2027-02-15', 'L|08-phys': '2027-04-30', 'O|11s-phys': '2027-03-01', 'DN|08-rel': '2027-01-25', 'Q|08-math': '2027-02-28', 'Q|08-math-geo': '2027-03-15', 'RM|11s-en': '2026-12-23', 'K|11-fr': '2027-01-20', 'S|11s-sci': '2027-03-31' };
  const used = {}, people = Object.entries(names).map(([id, x]) => ({ id, name: x[0], username: x[1], on: true, phone: !'LQSH'.includes(id), subjects: x[2].map((s) => { used[s] = (used[s] || 0) + 1; return { s, slot: used[s], due: due[id + '|' + s] ? D(due[id + '|' + s]) : null, since: D('2026-12-10') }; }) }));
  const work = {}, W = (t, sub, nums, o) => nums.forEach((n) => { const l = sub + '-' + n, k = t + '|' + l; work[k] = Object.assign(work[k] || { t, l, ready: null, ok: null, film: 0, filmed: null }, o); });
  [['11s-phys', 'L', [1, 2], '2026-12-14'], ['11s-phys', 'L', [4], '2026-12-24'], ['11s-phys', 'O', [1], '2026-12-14'], ['08-rel', 'DN', [1, 2, 3, 4, 5], '2026-12-16'], ['08-rel', 'DN', [6, 7, 8], '2026-12-24'], ['08-math', 'Q', [1], '2026-12-22'], ['08-math', 'Q', [2], '2026-12-25'], ['11s-en', 'RM', [1], '2026-12-18'], ['11s-en', 'RM', [3], '2026-12-22'], ['11-fr', 'K', [1], '2026-12-20'], ['11s-sci', 'S', [2], '2026-12-16']].forEach((r) => W(r[1], r[0], r[2], { ok: D(r[3]) }));
  [['11s-phys', 'L', [2], 1], ['11s-phys', 'L', [1], 2], ['11s-phys', 'O', [1], 2], ['08-rel', 'DN', [1, 2, 3, 4, 5], 2], ['08-math', 'Q', [1], 2], ['11s-en', 'RM', [1], 2], ['11-fr', 'K', [1], 2], ['11s-sci', 'S', [2], 2]].forEach((r) => W(r[1], r[0], r[2], { film: r[3] }));
  [['11s-sci', 'S', [3], '2026-12-14'], ['11-fr', 'K', [2, 3], '2026-12-21'], ['08-math-geo', 'Q', [1], '2026-12-17']].forEach((r) => W(r[1], r[0], r[2], { ready: D(r[3]) }));
  const reviews = [['11s-phys', 'L', [1], 1], ['11s-phys', 'O', [1], 1], ['08-rel', 'DN', [1, 2, 3], 1], ['11-fr', 'K', [1], 1], ['11s-en', 'RM', [1], 2, 'الصوت متقطّع في آخر 5 دقائق.']].flatMap((r) => r[2].map((n) => ({ t: r[1], l: r[0] + '-' + n, r: r[3], why: r[4] || '' })));
  const notes = [['11s-phys-3', 'L', 0, 'كبّر خط المعادلات قليلاً في كل الشرائح.', 0, '2026-12-25'], ['11s-phys-3', 'L', 6, 'احذف السطر الأخير، فهو يكرّر ما قبله.', 0, '2026-12-25', 'قوس وزاوية', 'arcB'], ['11s-phys-3', 'L', 8, 'الخيار (د) قريب جداً من الجواب الصحيح، بدّله.', 0, '2026-12-25', 'تحقّق من فهمك', 'q1'], ['11s-phys-3', 'L', 12, 'أضف سهماً يوضّح جهة الدوران.', 0, '2026-12-25', 'شعاع السرعة الزاوية', 'omvec'], ['11s-phys-4', 'L', 6, 'اكتب وحدة العزم بجانب القانون.', 1, '2026-12-22', 'شدّة عزم القوة', 'mom'], ['11s-phys-2', 'O', 12, 'اكتب وحدة السرعة بجانب الرقم.', 0, '2026-12-23', 'تحقّق من فهمك', 'q2'], ['11s-en-2', 'RM', 0, 'اجعل الأمثلة كلها بالحجم نفسه.', 0, '2026-12-24'], ['11s-en-2', 'RM', 4, 'السهم الأحمر يغطي الكلمة، أنزله قليلاً.', 0, '2026-12-24', 'look at / for', 'look']].map((x, i) => ({ id: i + 1, l: x[0], t: x[1], n: x[2], x: x[3], fixed: x[4] ? D('2026-12-23') : null, at: D(x[5]), sent: true, h: x[6] || '', lab: x[7] || '', v: '', pulled: x[0] === '11s-en-2', p: i === 1 ? ['p0'] : null }));
  const ses = [['L', '2026-12-15', '10:00', '13:00', [['11s-phys|1', 3, 2]]], ['O', '2026-12-16', '10:00', '12:00', [['11s-phys|1', 3, 2]]], ['S', '2026-12-17', '10:00', '12:00', [['11s-sci|2', 2, 2]]], ['DN', '2026-12-17', '12:30', '14:00', [['08-rel|1', 1, 2], ['08-rel|2', 1, 2]]], ['RM', '2026-12-19', '10:00', '11:30', [['11s-en|1', 2, 2]]], ['DN', '2026-12-20', '12:00', '14:00', [['08-rel|3', 1, 2]]], ['K', '2026-12-21', '10:00', '12:00', [['11-fr|1', 2, 2]]], ['L', '2026-12-22', '10:00', '12:00', [['11s-phys|2', 1, 1]]], ['RM', '2026-12-22', '12:30', '14:00', null], ['DN', '2026-12-23', '12:00', '13:30', [['08-rel|4', 1, 2], ['08-rel|5', 1, 2]]], ['L', '2026-12-24', '10:00', '12:00', null], ['Q', '2026-12-24', '12:30', '14:00', [['08-math|1', 2, 2]]],
    ['DN', '2026-12-27', '10:00', '12:00', []], ['L', '2026-12-28', '10:00', '12:00', [], 'يُرجى الحضور قبل الموعد بربع ساعة لتجهيز الشاشة والميكروفون.'], ['RM', '2026-12-29', '10:00', '13:00', []], ['Q', '2026-12-30', '10:00', '11:30', []], ['S', '2026-12-30', '12:00', '13:00', []], ['L', '2026-12-31', '11:00', '13:00', []]
  ].map((x, i) => ({ id: i + 1, t: x[0], d: on(x[1]), a: x[2], b: x[3], r: x[0] === 'O' || x[0] === 'DN' ? 2 : 1, came: x[4] ? null : false, note: x[5] || '', ls: x[4] || [] }));
  /* سجل التصوير: عدد الفيديوهات لكل درس بكل يوم. ويلي إلو قرار بالأمثلة، قرارو كان بعد كل فيديوهاتو */
  const films = ses.flatMap((s) => { let n = 0; return s.ls.map((l) => ({ t: s.t, l: l[0].replace('|', '-'), d: s.d, v: l[1], n: (n += l[1]), x: false })); }); ses.forEach((s) => delete s.ls);
  films.push({ t: 'L', l: null, d: on('2026-12-22'), v: 1, n: 4, x: true });
  Object.values(work).forEach((w) => { const v = films.filter((x) => x.t === w.t && x.l === w.l).reduce((a, x) => a + x.v, 0), r = reviews.some((x) => x.t === w.t && x.l === w.l); if (v && w.film === 2 && !r) w.film = 0; w.vids = w.film ? v : 0; });
  const heard = [{ k: 'n1', w: 'أستاذة الكيمياء', t: null }, { k: 'n2', w: 'أستاذ العربية', t: null }];
  const jobs = [{ t: 'RM', l: '11s-en-2', s: 'ask', say: 'أي حجم تريد للأمثلة: الأكبر أم الأصغر؟', url: 'https://claude.ai/code' }];      // التعديل التلقائي: درس كلود ناطر فيه جواب
  return { people, work: Object.values(work), reviews, jobs, auto: true, notes, sessions: ses, films, names: heard };
}

const DB = seed(); let who = null; const ab = (i) => 'bdfhkmnrst'[i % 10], PW = {}; DB.people.forEach((p, i) => { PW[p.id] = `${ab(i)}a${ab(i + 3)}${2 + (i % 8)}-${ab(i + 5)}o${ab(i + 7)}-${234 + i * 37}`; });     // كلمات سر أمثلة
const J = (x) => JSON.parse(JSON.stringify(x));
const row = (t, l) => { let w = DB.work.find((x) => x.t === t && x.l === l); if (!w) DB.work.push(w = { t, l, ready: null, ok: null, film: 0, filmed: null, vids: 0 }); return w; };
const vids = (t, l) => DB.films.filter((x) => x.t === t && x.l === l).reduce((a, x) => a + x.v, 0);
const AT = ['شرح الفكرة الأساسية', 'أمثلة محلولة', 'تمارين الكتاب', 'التقويم النهائي'];
function state() {
  if (!who) throw { code: 'auth' };
  if (who === 'admin') return J(Object.assign({ me: { id: 'admin', role: 'admin', name: 'الإدارة', username: 'admin' }, hide: '12 +12s-math', bad: '' }, DB, { notes: DB.notes.filter((n) => n.sent) }));
  const p = DB.people.find((x) => x.id === who), my = (a) => a.filter((x) => x.t === who);
  return J({ me: { id: p.id, role: 'teacher', name: p.name, username: p.username }, people: [Object.assign({}, p, { subjects: p.subjects.map((s) => ({ s: s.s, slot: s.slot, since: s.since, shared: DB.people.filter((o) => o.on && o.subjects.some((z) => z.s === s.s)).length > 1 })) })], work: my(DB.work).map((w) => Object.assign({}, w, { filmed: null, again: DB.reviews.some((r) => r.t === who && r.l === w.l && r.r === 2) && DB.sessions.some((x) => x.t === who && x.d >= today() && x.came !== false) })), notes: my(DB.notes), sessions: my(DB.sessions), films: my(DB.films), hide: '12' });
}
const box = (lesson, x) => {
  const n = +x.n, t = (x.x || '').trim(), old = DB.notes.find((o) => o.t === who && o.l === lesson && o.n === n && !o.sent);
  if (!x.pic && !(old && old.p) && (!t || DB.notes.some((o) => o.t === who && o.l === lesson && o.n === n && o.x === t && o.sent && !o.fixed))) DB.notes = DB.notes.filter((o) => o !== old);
  else if (old) old.x = t; else DB.notes.push({ id: Math.max(0, ...DB.notes.map((o) => o.id)) + 1, t: who, l: lesson, n, x: t, at: today(), fixed: null, sent: false, h: x.h || '', lab: x.lab || '', v: x.v || '' });
};
/* نفس أسماء توابع السيرفر ونفس قواعدها (server/schema.sql) */
const DO = {
  my_state: () => {},
  approve: ({ lesson }) => { if (DB.notes.some((n) => n.t === who && n.l === lesson && !n.fixed)) throw { code: DB.notes.some((n) => n.t === who && n.l === lesson && !n.sent) ? 'unsent' : 'open-notes' }; row(who, lesson).ok = today(); },
  note_put: ({ lesson, note }) => box(lesson, note),
  notes_send: ({ lesson, list }) => { (list || []).forEach((x) => box(lesson, x)); const a = DB.notes.filter((n) => n.t === who && n.l === lesson && !n.sent); if (!a.length) return; const auto = DB.auto && DB.people.filter((o) => o.on && o.subjects.some((z) => z.s === lesson.replace(/-\d+$/, ''))).length === 1; a.forEach((n) => { n.sent = true; n.at = today(); n.pulled = auto; }); if (auto && !DB.jobs.some((j) => j.t === who && j.l === lesson)) DB.jobs.push({ t: who, l: lesson, s: 'run', say: '', url: '' }); const w = row(who, lesson); if (w.film < 2) w.ok = null; },
  pic_put: ({ lesson, note, data }) => { const mine = () => DB.notes.find((o) => o.t === who && o.l === lesson && o.n === +note.n && !o.sent); if (((mine() || {}).p || []).length > 3) throw { code: 'pics' }; box(lesson, Object.assign({ pic: true }, note)); const n = mine(), id = 'p' + Object.keys(PICS).length; PICS[id] = 'data:image/jpeg;base64,' + data; n.p = (n.p || []).concat(id); },
  pic_delete: ({ pic }) => { const n = DB.notes.find((o) => o.t === who && !o.sent && o.p && o.p.includes(pic)); if (!n) throw { code: 'gone' }; n.p = n.p.filter((x) => x !== pic); if (!n.p.length) n.p = null; if (!n.p && !n.x) DB.notes = DB.notes.filter((o) => o !== n); },
  note_delete: ({ note }) => { DB.notes = DB.notes.filter((n) => !(n.id === note && n.t === who && !n.fixed)); },
  notes_pulled: ({ list }) => { DB.notes.forEach((n) => { if (n.sent && !n.fixed && list.some((x) => x.ids.includes(n.id))) n.pulled = true; }); },
  auto_set: ({ value }) => { DB.auto = value; if (!value) DB.jobs = DB.jobs.filter((j) => j.s !== 'wait'); },
  auto_again: ({ teacher, lesson }) => { DB.jobs.forEach((j) => { if (j.t === teacher && j.l === lesson) Object.assign(j, { s: 'run', say: '' }); }); },
  notes_fixed: ({ ids }) => { DB.notes.forEach((n) => { if (ids.includes(n.id) && !n.fixed) { n.fixed = today(); row(n.t, n.l).ready = today(); } }); },
  film_set: ({ teacher, lesson, value }) => { const w = row(teacher, lesson); w.film = value; w.vids = value ? vids(teacher, lesson) : 0; w.filmed = value === 2 ? today() : null; if (value) w.ok = w.ok || today(); DB.reviews = DB.reviews.filter((r) => !(r.t === teacher && r.l === lesson)); },
  review_set: ({ teacher, lesson, result, why }) => { if (result) { const w = row(teacher, lesson); w.film = 2; w.vids = vids(teacher, lesson); w.ok = w.ok || today(); w.filmed = w.filmed || today(); } DB.reviews = DB.reviews.filter((r) => !(r.t === teacher && r.l === lesson)); if (result) DB.reviews.push({ t: teacher, l: lesson, r: result, why: why || '' }); },
  due_set: ({ teacher, subject, due }) => { DB.people.find((p) => p.id === teacher).subjects.find((s) => s.s === subject).due = due || null; },
  subjects_set: ({ teacher, subjects }) => { const p = DB.people.find((x) => x.id === teacher), old = p.subjects; p.subjects = subjects.map((s) => old.find((o) => o.s === s) || { s, slot: Math.max(0, ...DB.people.flatMap((x) => x.subjects.filter((z) => z.s === s).map((z) => z.slot))) + 1, due: null, since: today() }); },
  device_on: ({ phone }) => { const p = DB.people.find((x) => x.id === who); if (p && phone) p.phone = true; },
  person_on: ({ teacher, value }) => { DB.people.find((p) => p.id === teacher).on = value; },
  person_new: ({ name, username, password, subjects }) => { if (DB.people.some((p) => p.username === username)) throw { code: 'taken' }; const id = 'n' + DB.people.length; DB.people.push({ id, name, username, on: true, phone: false, subjects: [] }); DO.subjects_set({ teacher: id, subjects }); PW[id] = password; return { id }; },
  person_password: ({ id, password }) => { PW[id] = password; },
  session_put: ({ id, teacher, day, start_at, end_at, room, came }) => { const x = { t: teacher, d: day, a: start_at, b: end_at, r: room, came }, old = DB.sessions.find((s) => s.id === id); if (id && !old) throw { code: 'gone' }; if (old) Object.assign(old, x); else DB.sessions.push(Object.assign({ id: Math.max(0, ...DB.sessions.map((s) => s.id)) + 1, note: '' }, x)); },
  session_delete: ({ id }) => { DB.sessions = DB.sessions.filter((s) => s.id !== id); },
  week_copy: ({ day }) => { DB.sessions.filter((s) => s.d >= plus(day, -7) && s.d < day && plus(s.d, 7) >= today() && !DB.sessions.some((o) => o.t === s.t && o.d === plus(s.d, 7))).forEach((s) => DO.session_put({ teacher: s.t, day: plus(s.d, 7), start_at: s.a, end_at: s.b, room: s.r, came: null })); },
  name_set: ({ name, teacher }) => { DB.names.find((n) => n.k === name).t = teacher; },
  title_set: ({ teacher, title, lesson }) => { const [d, l] = title.split('|'); DB.films.filter((x) => x.t === teacher && x.d === d && (x.l || '') === l).forEach((x) => { x.l = lesson; x.x = false; }); }
};
const videos = ({ teacher, lesson }) => DB.films.filter((x) => x.t === teacher && (lesson ? x.l === lesson : x.x)).flatMap((x) => Array.from({ length: x.v }, (_, i) => ({ d: x.d, x: AT[(x.n - x.v + i) % 4], les: '', sub: 'فيزياء · حادي عشر علمي', u: x.d < at(-4) ? 'https://www.youtube.com/' : '', k: x.d + '|' + (x.l || '') })));
export const demo = {
  kind: 'demo', pic: (id) => PICS[id], has: () => !!who, login: async (u) => { who = u === 'admin' ? 'admin' : (DB.people.find((p) => p.username === u) || DB.people[0]).id; }, logout: async () => { who = null; }, enter: (x) => { who = x; },
  call: async (name, args) => { if (name === 'passwords') return J(PW); if (name === 'videos') return J(videos(args)); const more = DO[name](args || {}); return Object.assign(state(), more || {}); }
};
