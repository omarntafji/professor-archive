/* منطق الموقع: من بيانات الأرشيف وقاعدة البيانات لـ «وين واقف كل درس». بلا أي رسم، فبينفحص لحالو (test/model.test.mjs) */
import { words, cnt, C } from './words.js';

export const COL = { teal: ['#1398AA', '#0E6E7C', '#E3F5F8'], green: ['#2E9E53', '#1F7340', '#E7F5EB'], berry: ['#C2407B', '#93295C', '#FBECF2'], blue: ['#3B72D6', '#2A53A3', '#E8EFFC'], violet: ['#8A5CCB', '#643C9E', '#F2ECFB'], brick: ['#C84C3E', '#9E352A', '#FCEDEA'], olive: ['#7F7624', '#625A1A', '#F5F3DF'], bronze: ['#975C20', '#74450F', '#F8EEE2'] };
export const STN = ['التجهيز', 'الأستاذ', 'التصوير', 'التدقيق', 'خلص'];
export const SECS = [['bac', 'البكالوريا'], ['trans', 'الانتقالي']];
export const uniq = (a) => Array.from(new Set(a));
export const nb = (s) => '--m:' + s.c[0] + ';--d:' + s.c[1];
const GR = { '08': 'الثامن', '11': 'الحادي عشر' }, TR = { 'ع': 'علمي', 'أ': 'أدبي', 'م': 'علمي وأدبي' }, B12 = { 'ع': 'بكالوريا علمي', 'أ': 'بكالوريا أدبي', 'م': 'بكالوريا' };
const letter = (slot) => 'abcdefghijklmnopqrstuvwxyz'[(slot || 1) - 1];

/* الأرشيف: المواد والدروس. نسخة الأستاذ (المعرّف-a) مو درس جديد، بتنلزق بدرسها */
export function library(subjects, lessons) {
  const ready = {}, copies = {}, SUB = {}, LES = {};
  lessons.forEach((l) => { const m = /^(.+-\d+)-([a-z])$/.exec(l.id); if (m) (copies[m[1]] = copies[m[1]] || {})[m[2]] = l; else ready[l.id] = l; });
  const all = subjects.slice().sort((a, b) => a.order - b.order).map((s) => {
    const g = s.grade === '12' ? B12[s.track] || 'بكالوريا' : (GR[s.grade] || s.grade) + (TR[s.track] ? ' ' + TR[s.track] : '');
    const u = { id: s.id, n: s.name, g, sec: s.sec, c: COL[s.c] || COL.blue, ix: !!(s.units && s.units.length), units: [], l: [] };
    const make = (n, t, q) => {
      const id = s.id + '-' + n, r = ready[id], L = { id, s: u, n, q, t: r ? r.t || t : t, ready: !!r, copies: {} };
      if (r) Object.assign(L, { slides: r.slides || 0, f: r.f, v: r.v || '', at: r.at, dl: (r.dl || r.t || id).replace(/\.html$/, '') });
      Object.entries(copies[id] || {}).forEach(([k, x]) => { L.copies[k] = { slides: x.slides || L.slides, f: x.f, v: x.v || '', at: x.at }; });
      LES[id] = L; u.l.push(L); return L;
    };
    let n = 0;
    (s.units || []).forEach((x) => u.units.push({ t: (/^\d/.test(x.n) ? 'الوحدة ' : '') + x.n + ': ' + x.t, ls: x.ls.map((t, q) => make(++n, t, q + 1)) }));
    const rest = lessons.filter((l) => l.subject === s.id && ready[l.id] && !LES[l.id]).sort((a, b) => a.n - b.n);
    if (rest.length) u.units.push({ t: 'الدروس الجاهزة', ls: rest.map((l, q) => make(l.n, l.t, q + 1)) });
    SUB[u.id] = u; return u;
  });
  return { SUB, LES, all };
}

/* العالم: الأرشيف مع يلي بقاعدة البيانات، بيوم معيّن. S متل ما بترجع من السيرفر (my_state) */
export function world(lib, S, TODAY) {
  const W = words(TODAY), { SUB, LES, all } = lib, { day, ago } = W;
  const people = S.people.filter((p) => p.on !== false), P = {}; S.people.forEach((p) => { P[p.id] = p; });
  const work = {}, rev = {}, notes = {}, bySes = {};
  S.work.forEach((x) => { work[x.t + '|' + x.l] = x; });
  (S.reviews || []).forEach((x) => { rev[x.t + '|' + x.l] = x; });
  S.notes.forEach((x) => { const k = x.t + '|' + x.l; (notes[k] = notes[k] || []).push(x); });
  const ses = S.sessions.slice().sort((a, b) => (a.d + (a.a || '') < b.d + (b.a || '') ? -1 : 1));
  const past = (x) => x.came !== null || x.d < TODAY, sorry = (x) => x.came === false;
  ses.forEach((x) => { if (!sorry(x)) x.ls.forEach((l) => { const k = x.t + '|' + l.l; (bySes[k] = bySes[k] || []).push(x); }); });
  const T = {}; people.forEach((p) => p.subjects.forEach((s) => { if (SUB[s.s]) (T[s.s] = T[s.s] || []).push(p); }));
  const link = (p, sid) => (p ? p.subjects.find((s) => s.s === sid) : null) || null;
  Object.keys(T).forEach((id) => T[id].sort((x, y) => link(x, id).slot - link(y, id).slot));
  const teachersOf = (sid) => T[sid] || [];
  const parts = (k) => { const i = k.indexOf('|'); return { t: k.slice(0, i), p: P[k.slice(0, i)], l: LES[k.slice(i + 1)] }; };
  const openOf = (k) => (notes[k] || []).filter((n) => !n.fixed);
  const filmOf = (k) => (work[k] ? work[k].film || 0 : 0), okOf = (k) => (work[k] ? work[k].ok : null) || null, revOf = (k) => (rev[k] ? rev[k].r : 0);
  const nextOf = (k) => (bySes[k] || []).filter((x) => !past(x))[0];
  const pastOf = (k) => (bySes[k] || []).filter(past);
  /* من إيمتا الملف ناطر اعتمادو */
  const waitFrom = (k) => { const q = parts(k), l = link(q.p, q.l.s.id), w = work[k]; return (w && w.ready) || [q.l.at, l && l.since].filter(Boolean).sort().pop() || TODAY; };

  /* ملف هالأستاذ: نسختو إذا موجودة، وإلا الأصل */
  const shared = (k) => { const q = parts(k), l = link(q.p, q.l.s.id); return !!l && (l.shared || teachersOf(q.l.s.id).length > 1); };
  const copyId = (k) => { const q = parts(k), l = link(q.p, q.l.s.id), c = letter(l && l.slot); return l && (q.l.copies[c] || shared(k)) ? q.l.id + '-' + c : ''; };
  const fileOf = (k) => { const q = parts(k), l = link(q.p, q.l.s.id); return (l && q.l.copies[letter(l.slot)]) || q.l; };

  /* وين واقف الدرس؟ s رقم المحطة، k شو المطلوب من الأدمن، since من إيمتا */
  const where = (k) => {
    const q = parts(k), nx = nextOf(k), nt = openOf(k), f = filmOf(k), r = revOf(k), last = pastOf(k).slice(-1)[0];
    const on = nx ? day(nx.d) : null, at = on ? on.w + ' ' + on.d + (on.left > 13 ? ' ' + on.m : '') : '';
    if (!q.l.ready) return { s: 0, c: 'none', t: 'ما تجهّز' };
    if (!q.p) return { s: 1, c: 'me', k: 'free', t: 'ما إلو أستاذ' };
    const first = nt.map((n) => n.at).sort()[0], after = nt.length ? 'فيه ' + cnt(nt.length, C.n) + ' بعد التصوير' : '';
    if (nt.length && f < 2) return { s: 0, c: 'me', k: 'edit', t: 'بدو تعديل', x: cnt(nt.length, C.n), since: first };
    if (!okOf(k)) return { s: 1, c: 'wait', t: 'ناطر اعتمادو', since: waitFrom(k) };
    // تصوّر كامل: الملاحظة الجديدة ما بترجّعو لورا، بس بتنطر الأدمن
    if (f === 2 && !r) return { s: 3, c: 'me', k: 'review', t: 'ناطر تدقيقك', x: after, since: (work[k] && work[k].filmed) || (last ? last.d : TODAY) };
    if (f === 2 && r === 2) { const re = nx ? 'الإعادة ' + at : 'ما إلها موعد لسا'; return { s: 2, c: 'redo', k: after ? 'edit' : undefined, t: 'بدو إعادة تصوير', x: after || re, bad: !nx, since: first }; }
    if (f === 2) return { s: 4, c: 'done', k: after ? 'edit' : undefined, t: 'خلص', x: after, since: first };
    if (f === 1) return { s: 2, c: 'part', t: 'تصوّر جزء منو', x: nx ? 'التكملة ' + at : 'ما إلها موعد لسا', bad: !nx };
    return nx ? { s: 2, c: 'book', t: 'إلو موعد', x: at } : { s: 2, c: 'book', t: 'معتمد', x: 'ما إلو موعد لسا', bad: true };
  };
  /* يلي بيشوفو الأستاذ: ملفو وتصويرو بس. نتيجة التدقيق ما بتوصلو */
  const seen = (k) => {
    const q = parts(k), f = filmOf(k), n = openOf(k).length;
    return !q.l.ready ? ['none', 'none', 'ما تجهّز'] : f === 2 ? ['filmed', 'done', 'مصوّر'] : f === 1 ? ['part', 'part', 'مصوّر جزء منو'] : n ? ['fix', 'wait', 'الملف جاهز', 'عم نعدّل ملاحظاتك'] : okOf(k) ? ['ok', 'book', 'الملف معتمد'] : ['ready', 'me', 'الملف جاهز'];
  };
  const late = (g) => !!g.since && -day(g.since).left >= 7;
  const track = (g) => { const cl = (i) => (i < g.s ? 'p' : i === g.s ? 'c ' + g.c : ''), ln = (i) => (i < g.s ? 'p' : ''); return { a: cl(0), ab: ln(0), b: cl(1), bc: ln(1), c: cl(2), cd: ln(2), d: cl(3), de: ln(3), e: cl(4) }; };
  const extra = (g) => [g.x, g.since ? ago(g.since) : ''].filter(Boolean).join(' · ');

  /* كل (أستاذ، درس). المادة يلي ما إلها أستاذ بتطلع مرة وحدة بلا أستاذ */
  let cellsMemo = null;
  const cells = () => {
    if (cellsMemo) return cellsMemo; cellsMemo = [];
    all.forEach((s) => (teachersOf(s.id).length ? teachersOf(s.id) : [null]).forEach((p) => s.l.forEach((l) => { const k = (p ? p.id : '') + '|' + l.id; cellsMemo.push({ k, s, p, l, g: where(k) }); })));
    return cellsMemo;
  };
  const statsOf = (p, ids) => {
    const ks = []; ids.forEach((id) => SUB[id] && SUB[id].l.forEach((l) => ks.push(p.id + '|' + l.id)));
    const f = ks.filter((k) => filmOf(k) === 2).length, h = ks.filter((k) => filmOf(k) === 1).length, n = ks.length, wait = ks.filter((k) => where(k).c === 'wait');
    return { n, f, p: h, left: n - f, wait, wf: 'width:' + (100 * f / (n || 1)).toFixed(1) + '%', wp: 'width:' + (100 * h / (n || 1)).toFixed(1) + '%', bar: 'صوّر ' + f + ' وبقيان ' + (n - f) + (h ? ' (' + (h === 1 ? 'واحد تصوّر جزء منو' : h + ' تصوّر جزء منهن') + ')' : '') };
  };
  const idsOf = (p) => p.subjects.map((s) => s.s).filter((id) => SUB[id]);
  const sesOf = (p) => ses.filter((x) => x.t === p.id);
  const nextSes = (p) => sesOf(p).filter((x) => !past(x))[0];
  const sorryN = (p) => sesOf(p).filter(sorry).length;

  /* نص الملاحظات لكلود: اسم الدرس ومعرّفو بالأرشيف، بلا اسم الأستاذ */
  const slot = (n) => (n.n ? 'الشريحة ' + n.n : 'كل العرض');
  const byslide = (a, b) => a.n - b.n || a.id - b.id;
  const pullText = (ks) => 'عدّل الدروس التالية حسب ملاحظات الأستاذ. عدّل بس المكتوب هون، والباقي بيضل متل ما هو.\n\n' + ks.map((k) => {
    const q = parts(k), c = copyId(k);
    return '«' + q.l.dl + '»\nالمعرّف: ' + q.l.id + (c ? '\nالنسخة: ' + c + ' (إذا مو موجودة، اعملها من الأصل. الأصل ما بينلمس، والنسخة ما بتبيّن بقائمة الأرشيف.)' : '') + '\n' + openOf(k).slice().sort(byslide).map((n) => (n.n ? '- الشريحة ' + n.n : '- ملاحظة عامة على كل العرض') + ': ' + n.x.replace(/\s*\n\s*/g, ' ')).join('\n');
  }).join('\n\n');

  return Object.assign(W, { S, SUB, LES, all, people, P, ses, past, sorry, teachersOf, parts, link, notesOf: (k) => notes[k] || [], openOf, filmOf, okOf, revOf, whyOf: (k) => (rev[k] ? rev[k].why || '' : ''), nextOf, pastOf, copyId, fileOf, where, seen, late, track, extra, cells, statsOf, idsOf, sesOf, nextSes, sorryN, slot, byslide, pullText });
}
