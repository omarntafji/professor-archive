/* نسخة التجربة: نفس الموقع ببيانات أمثلة، بلا سيرفر وبلا حسابات. ولا شي بينحفظ، وتحديث الصفحة بيرجّع كل شي.
   الدروس والملفات من الأرشيف نفسو. الأساتذة والمواعيد والملاحظات أمثلة، ومحسوبة نسبة لليوم فبتضل طازة. */
import { today } from './words.js';

const BASE = Date.UTC(2026, 11, 26), at = (n) => new Date(Date.UTC(...today().split('-').map((x, i) => (i === 1 ? x - 1 : +x))) + n * 864e5).toISOString().slice(0, 10);
const D = (s) => at(Math.round((Date.parse(s + 'T00:00:00Z') - BASE) / 864e5));      // تاريخ من يوم 26/12/2026، بينزاح لليوم

function seed() {
  const names = { L: ['أستاذ الرياضيات', 'math.a', ['12s-math-al', '12s-math']], O: ['أستاذ الجبر', 'math.b', ['12s-math-al']], K: ['أستاذ الفيزياء', 'phys.a', ['12s-phys', '12s-phys-e']], R: ['أستاذة الميكانيك', 'phys.b', ['12s-phys']], S: ['أستاذ الكيمياء', 'chem', ['12s-chem']], H: ['أستاذة الأحياء', 'bio', ['12s-bio']], M: ['أستاذ الجغرافيا', 'geo', ['12l-geo']], N: ['أستاذة الفلسفة', 'phil', ['12l-phil']], Q: ['أستاذ الثامن', 'math.8', ['08-math', '08-math-geo']], DN: ['أستاذة الديانة', 'rel.8', ['08-rel']], W: ['أستاذ الحادي عشر', 'phys.11', ['11s-phys']], RM: ['أستاذة الإنكليزية', 'en.11', ['11s-en']] };
  const due = { 'L|12s-math-al': '2027-02-15', 'L|12s-math': '2027-01-31', 'O|12s-math-al': '2027-03-01', 'K|12s-phys': '2027-01-10', 'K|12s-phys-e': '2027-01-20', 'R|12s-phys': '2027-02-01', 'H|12s-bio': '2027-04-30', 'M|12l-geo': '2027-03-31', 'Q|08-math': '2027-02-28', 'Q|08-math-geo': '2027-03-15', 'DN|08-rel': '2027-01-25', 'W|11s-phys': '2026-12-23' };
  const used = {}, people = Object.entries(names).map(([id, x]) => ({ id, name: x[0], username: x[1], on: true, subjects: x[2].map((s) => { used[s] = (used[s] || 0) + 1; return { s, slot: used[s], due: due[id + '|' + s] ? D(due[id + '|' + s]) : null, since: D('2026-12-10') }; }) }));
  const work = {}, W = (t, sub, idx, o) => idx.forEach((i) => { const l = sub + '-' + (i + 1), k = t + '|' + l; work[k] = Object.assign(work[k] || { t, l, ready: null, ok: null, film: 0, filmed: null }, o); });
  [['12s-math-al', 'L', [0, 1], '2026-12-19'], ['12s-math-al', 'L', [4], '2026-12-24'], ['12s-math', 'L', [0, 1], '2026-12-17'], ['12s-math', 'L', [2], '2026-12-23'], ['12s-math-al', 'O', [0], '2026-12-15'], ['12s-phys', 'K', [0, 1, 2], '2026-12-13'], ['12s-phys', 'K', [3, 4], '2026-12-22'], ['12s-phys-e', 'K', [0], '2026-12-17'], ['12s-phys', 'R', [0], '2026-12-14'], ['12s-chem', 'S', [0], '2026-12-18'], ['08-math', 'Q', [0], '2026-12-23'], ['08-math', 'Q', [1], '2026-12-25'], ['08-rel', 'DN', [0, 1, 2, 3, 4], '2026-12-19'], ['08-rel', 'DN', [5, 6, 7], '2026-12-24'], ['11s-phys', 'W', [0], '2026-12-20']].forEach((r) => W(r[1], r[0], r[2], { ok: D(r[3]) }));
  [['12s-math-al', 'L', [1], 1], ['12s-phys-e', 'K', [0], 1], ['12s-math-al', 'L', [0], 2], ['12s-math', 'L', [0, 1], 2], ['12s-math-al', 'O', [0], 2], ['12s-phys', 'K', [0, 1, 2], 2], ['12s-phys', 'R', [0], 2], ['12s-chem', 'S', [0], 2], ['08-math', 'Q', [0], 2], ['08-rel', 'DN', [0, 1, 2, 3, 4], 2], ['11s-phys', 'W', [0], 2]].forEach((r) => W(r[1], r[0], r[2], { film: r[3] }));
  [['12l-phil', 'N', '2026-12-14'], ['12s-bio', 'H', '2026-12-17'], ['12l-geo', 'M', '2026-12-21']].forEach((r) => W(r[1], r[0], [0], { ready: D(r[2]) })); W('S', '12s-chem', [1], { ready: D('2026-12-20') });
  const reviews = [['12s-math-al', 'L', [0], 1], ['12s-math', 'L', [0], 1], ['12s-phys', 'K', [0, 1], 1], ['12s-phys', 'R', [0], 1], ['08-rel', 'DN', [0, 1, 2], 1], ['12s-chem', 'S', [0], 2, 'الصوت متقطّع في آخر 5 دقائق.'], ['11s-phys', 'W', [0], 2, 'الإضاءة تنعكس على الشاشة.']].flatMap((r) => r[2].map((i) => ({ t: r[1], l: r[0] + '-' + (i + 1), r: r[3], why: r[4] || '' })));
  const notes = [['12s-math-al-3', 'L', 0, 'كبّر خط المعادلات قليلاً في كل الشرائح.', 0, '2026-12-25'], ['12s-math-al-3', 'L', 5, 'احذف سطر «ودورة بالاتجاه المعاكس»، فهو يشوّش الطالب.', 0, '2026-12-25', 'زوايا كثيرة للعدد نفسه', 'turns'], ['12s-math-al-3', 'L', 7, 'الخيار (د) قريب جداً من الجواب الصحيح، بدّله.', 0, '2026-12-25', 'تحقّق من فهمك', 'q1'], ['12s-math-al-3', 'L', 8, 'أضف عدداً جاهزاً رابعاً يقع في الربع الثالث.', 0, '2026-12-25', 'من الجبري إلى المثلّثي', 'alg'], ['12s-math-al-4', 'L', 3, 'كبّر خط القانون.', 0, '2026-12-25', 'اضرب عددين', 'mul'], ['12s-math-al-5', 'L', 6, 'اكتب شرط الزاوية بجانب القانون.', 1, '2026-12-22', 'رمز لعدد طويلته واحد', 'def'], ['12s-phys-2', 'R', 12, 'اكتب واحدة ثابت الفتل بجانب الرمز.', 0, '2026-12-23', 'اختر الإجابة الصحيحة', 'qW'], ['11s-phys-2', 'W', 0, 'اجعل الأرقام كلها بالحجم نفسه.', 0, '2026-12-24'], ['11s-phys-2', 'W', 9, 'السهم الأحمر يغطي الرقم، أنزله قليلاً.', 0, '2026-12-24', 'معادلتا الحركة على ox', 'ox']].map((x, i) => ({ id: i + 1, l: x[0], t: x[1], n: x[2], x: x[3], fixed: x[4] ? D('2026-12-23') : null, at: D(x[5]), sent: true, h: x[6] || '', lab: x[7] || '', v: '', pulled: x[0] === '11s-phys-2' }));
  const ses = [['K', '2026-12-15', '10:00', '13:00', [['12s-phys|0', 2, 2], ['12s-phys|1', 2, 2]]], ['R', '2026-12-16', '10:00', '12:00', [['12s-phys|0', 3, 2]]], ['L', '2026-12-17', '10:00', '12:00', null], ['O', '2026-12-17', '12:30', '14:00', [['12s-math-al|0', 2, 2]]], ['L', '2026-12-20', '10:00', '12:00', [['12s-math|0', 1, 2], ['12s-math|1', 2, 2]]], ['K', '2026-12-20', '12:30', '14:30', [['12s-phys|2', 2, 2], ['12s-phys-e|0', 1, 1]]], ['S', '2026-12-21', '10:00', '11:30', [['12s-chem|0', 2, 2]]], ['DN', '2026-12-21', '12:00', '14:00', [['08-rel|0', 1, 2], ['08-rel|1', 1, 2], ['08-rel|2', 1, 2]]], ['L', '2026-12-22', '10:00', '12:00', [['12s-math-al|0', 2, 2], ['12s-math-al|1', 1, 1]]], ['W', '2026-12-22', '12:30', '14:00', [['11s-phys|0', 3, 2]]], ['S', '2026-12-23', '10:00', '11:30', null], ['DN', '2026-12-23', '12:00', '13:30', [['08-rel|3', 1, 2], ['08-rel|4', 1, 2]]], ['L', '2026-12-24', '10:00', '12:00', null], ['Q', '2026-12-24', '12:30', '14:00', [['08-math|0', 2, 2]]],
    ['DN', '2026-12-27', '10:00', '12:00', [['08-rel|5'], ['08-rel|6']]], ['L', '2026-12-28', '10:00', '12:00', [['12s-math-al|4'], ['12s-math|2']], 'يُرجى الحضور قبل الموعد بربع ساعة لتجهيز الشاشة والميكروفون.'], ['K', '2026-12-29', '10:00', '13:00', [['12s-phys|3'], ['12s-phys-e|0']]], ['Q', '2026-12-30', '10:00', '11:30', [['08-math|1']]], ['S', '2026-12-30', '12:00', '13:00', [['12s-chem|0']]], ['L', '2026-12-31', '11:00', '13:00', [['12s-math-al|1'], ['12s-math-al|2']]]
  ].map((x, i) => ({ id: i + 1, t: x[0], d: D(x[1]), a: x[2], b: x[3], r: x[0] === 'O' || x[0] === 'DN' ? 2 : 1, came: x[4] ? null : false, note: x[5] || '', ls: (x[4] || []).filter((l) => l.length > 1) }));
  /* سجل التصوير: عدد الفيديوهات لكل درس بكل يوم. ويلي إلو قرار بالأمثلة، قرارو كان بعد كل فيديوهاتو */
  const films = ses.flatMap((s) => { let n = 0; return s.ls.map((l) => ({ t: s.t, l: l[0].replace(/\|(\d+)$/, (m, i) => '-' + (+i + 1)), d: s.d, v: l[1], n: (n += l[1]), x: false })); }); ses.forEach((s) => delete s.ls);
  films.push({ t: 'W', l: null, d: D('2026-12-22'), v: 1, n: 4, x: true });
  Object.values(work).forEach((w) => { const v = films.filter((x) => x.t === w.t && x.l === w.l).reduce((a, x) => a + x.v, 0), r = reviews.some((x) => x.t === w.t && x.l === w.l); if (v && w.film === 2 && !r) w.film = 0; w.vids = w.film ? v : 0; });
  const heard = [{ k: 'n1', w: 'أستاذ التاريخ', t: null, d: D('2026-12-30') }, { k: 'n2', w: 'أستاذة الفرنسية', t: null, d: D('2026-12-28') }, { k: 'n3', w: 'أستاذ العربية', t: null, d: null }];
  return { people, work: Object.values(work), reviews, notes, sessions: ses, films, names: heard };
}

const DB = seed(); let who = null; const ab = (i) => 'bdfhkmnrst'[i % 10], PW = {}; DB.people.forEach((p, i) => { PW[p.id] = `${ab(i)}a${ab(i + 3)}${2 + (i % 8)}-${ab(i + 5)}o${ab(i + 7)}-${234 + i * 37}`; });     // كلمات سر أمثلة
const J = (x) => JSON.parse(JSON.stringify(x));
const row = (t, l) => { let w = DB.work.find((x) => x.t === t && x.l === l); if (!w) DB.work.push(w = { t, l, ready: null, ok: null, film: 0, filmed: null, vids: 0 }); return w; };
const vids = (t, l) => DB.films.filter((x) => x.t === t && x.l === l).reduce((a, x) => a + x.v, 0);
const AT = ['شرح الفكرة الأساسية', 'أمثلة محلولة', 'تمارين الكتاب', 'التقويم النهائي'];
function state() {
  if (!who) throw { code: 'auth' };
  if (who === 'admin') return J(Object.assign({ me: { id: 'admin', role: 'admin', name: 'الإدارة', username: 'admin' }, excel: true, bad: '' }, DB, { notes: DB.notes.filter((n) => n.sent) }));
  const p = DB.people.find((x) => x.id === who), my = (a) => a.filter((x) => x.t === who);
  return J({ me: { id: p.id, role: 'teacher', name: p.name, username: p.username }, people: [Object.assign({}, p, { subjects: p.subjects.map((s) => ({ s: s.s, slot: s.slot, since: s.since, shared: DB.people.filter((o) => o.on && o.subjects.some((z) => z.s === s.s)).length > 1 })) })], work: my(DB.work).map((w) => Object.assign({}, w, { filmed: null, again: DB.reviews.some((r) => r.t === who && r.l === w.l && r.r === 2) && DB.sessions.some((x) => x.t === who && x.d >= today() && x.came !== false) })), notes: my(DB.notes), sessions: my(DB.sessions), films: my(DB.films), excel: true });
}
const box = (lesson, x) => {
  const n = +x.n, t = (x.x || '').trim(), old = DB.notes.find((o) => o.t === who && o.l === lesson && o.n === n && !o.sent);
  if (!t || DB.notes.some((o) => o.t === who && o.l === lesson && o.n === n && o.x === t && o.sent && !o.fixed)) DB.notes = DB.notes.filter((o) => o !== old);
  else if (old) old.x = t; else DB.notes.push({ id: Math.max(0, ...DB.notes.map((o) => o.id)) + 1, t: who, l: lesson, n, x: t, at: today(), fixed: null, sent: false, h: x.h || '', lab: x.lab || '', v: x.v || '' });
};
/* نفس أسماء توابع السيرفر ونفس قواعدها (server/schema.sql) */
const DO = {
  my_state: () => {},
  approve: ({ lesson }) => { if (DB.notes.some((n) => n.t === who && n.l === lesson && !n.fixed)) throw { code: DB.notes.some((n) => n.t === who && n.l === lesson && !n.sent) ? 'unsent' : 'open-notes' }; row(who, lesson).ok = today(); },
  note_put: ({ lesson, note }) => box(lesson, note),
  notes_send: ({ lesson, list }) => { (list || []).forEach((x) => box(lesson, x)); const a = DB.notes.filter((n) => n.t === who && n.l === lesson && !n.sent); if (!a.length) return; a.forEach((n) => { n.sent = true; n.at = today(); }); const w = row(who, lesson); if (w.film < 2) w.ok = null; },
  note_delete: ({ note }) => { DB.notes = DB.notes.filter((n) => !(n.id === note && n.t === who && !n.fixed)); },
  notes_pulled: ({ list }) => { DB.notes.forEach((n) => { if (n.sent && !n.fixed && list.some((x) => x.ids.includes(n.id))) n.pulled = true; }); },
  notes_fixed: ({ ids }) => { DB.notes.forEach((n) => { if (ids.includes(n.id) && !n.fixed) { n.fixed = today(); row(n.t, n.l).ready = today(); } }); },
  film_set: ({ teacher, lesson, value }) => { const w = row(teacher, lesson); w.film = value; w.vids = value ? vids(teacher, lesson) : 0; w.filmed = value === 2 ? today() : null; if (value) w.ok = w.ok || today(); DB.reviews = DB.reviews.filter((r) => !(r.t === teacher && r.l === lesson)); },
  review_set: ({ teacher, lesson, result, why }) => { if (result) { const w = row(teacher, lesson); w.film = 2; w.vids = vids(teacher, lesson); w.ok = w.ok || today(); w.filmed = w.filmed || today(); } DB.reviews = DB.reviews.filter((r) => !(r.t === teacher && r.l === lesson)); if (result) DB.reviews.push({ t: teacher, l: lesson, r: result, why: why || '' }); },
  due_set: ({ teacher, subject, due }) => { DB.people.find((p) => p.id === teacher).subjects.find((s) => s.s === subject).due = due || null; },
  subjects_set: ({ teacher, subjects }) => { const p = DB.people.find((x) => x.id === teacher), old = p.subjects; p.subjects = subjects.map((s) => old.find((o) => o.s === s) || { s, slot: Math.max(0, ...DB.people.flatMap((x) => x.subjects.filter((z) => z.s === s).map((z) => z.slot))) + 1, due: null, since: today() }); },
  person_on: ({ teacher, value }) => { DB.people.find((p) => p.id === teacher).on = value; },
  person_new: ({ name, username, password, subjects }) => { if (DB.people.some((p) => p.username === username)) throw { code: 'taken' }; const id = 'n' + DB.people.length; DB.people.push({ id, name, username, on: true, subjects: [] }); DO.subjects_set({ teacher: id, subjects }); PW[id] = password; return { id }; },
  person_password: ({ id, password }) => { PW[id] = password; },
  name_set: ({ name, teacher }) => { DB.names.find((n) => n.k === name).t = teacher; },
  title_set: ({ teacher, title, lesson }) => { const [d, l] = title.split('|'); DB.films.filter((x) => x.t === teacher && x.d === d && (x.l || '') === l).forEach((x) => { x.l = lesson; x.x = false; }); }
};
const videos = ({ teacher, lesson }) => DB.films.filter((x) => x.t === teacher && (lesson ? x.l === lesson : x.x)).flatMap((x) => Array.from({ length: x.v }, (_, i) => ({ d: x.d, x: AT[(x.n - x.v + i) % 4], les: '', sub: 'فيزياء · حادي عشر علمي', u: x.d < at(-4) ? 'https://www.youtube.com/' : '', k: x.d + '|' + (x.l || '') })));
export const demo = {
  kind: 'demo', has: () => !!who, login: async (u) => { who = u === 'admin' ? 'admin' : (DB.people.find((p) => p.username === u) || DB.people[0]).id; }, logout: async () => { who = null; }, enter: (x) => { who = x; },
  call: async (name, args) => { if (name === 'passwords') return J(PW); if (name === 'videos') return J(videos(args)); const more = DO[name](args || {}); return Object.assign(state(), more || {}); }
};
