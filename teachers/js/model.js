/* منطق الموقع: من بيانات الأرشيف وقاعدة البيانات لـ «وين واقف كل درس». بلا أي رسم، فبينفحص لحالو (test/model.test.mjs) */
import { words, cnt, obl, C, plus } from './words.js';
import { PUBLIC, API } from './config.js';

export const COL = { teal: ['#1398AA', '#0E6E7C', '#E3F5F8'], green: ['#2E9E53', '#1F7340', '#E7F5EB'], berry: ['#C2407B', '#93295C', '#FBECF2'], blue: ['#3B72D6', '#2A53A3', '#E8EFFC'], violet: ['#8A5CCB', '#643C9E', '#F2ECFB'], brick: ['#C84C3E', '#9E352A', '#FCEDEA'], olive: ['#7F7624', '#625A1A', '#F5F3DF'], bronze: ['#975C20', '#74450F', '#F8EEE2'] };
/* الدرس إلو تلت حالات بس، نفسها عند الأدمن وعند الأستاذ (طلب 30/12/2026). شو تصوّر منو ما بيبيّن بأي مكان: بينحسب من ورا، من سجل المصوّرين، لنعرف كم درس بقي للتصوير.
   الشكل يلي قبلو، مع التصوير والتدقيق: نسخة 5bb99ca من مستودع الأرشيف. وكل المسجّل باقي بالقاعدة (films وreviews وwork.film) */
export const STN = ['لم يُجهّز بعد', 'الملف جاهز', 'الملف معتمد'];
export const SECS = [['trans', 'الانتقالي'], ['bac', 'البكالوريا']];
export const AHEAD = 5;      // كم درس لازم يضل جاهز قدّام التصوير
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
  const W = words(TODAY), { day, ago } = W;
  /* صفوف مخفية هلأ (hide، متل «12» للبكالوريا، ومع + مادة بتضل مبيّنة منها): موادها ودروسها وأساتذتها بيختفو من كل مكان إلا «الحسابات». ما بينحذف شي، وبيرجعو لما تنشال من settings */
  const hid = (S.hide || '').split(' ').filter(Boolean), shown = (id) => !hid.includes(id.slice(0, 2)) || hid.includes('+' + id.replace(/-\d+$/, '')), pick = (o) => (hid.length ? Object.fromEntries(Object.entries(o).filter(([id]) => shown(id))) : o);
  const all = lib.all.filter((s) => shown(s.id)), SUB = pick(lib.SUB), LES = pick(lib.LES), secs = SECS.filter((x) => all.some((s) => s.sec === x[0])), away = (p) => p.subjects.length > 0 && !p.subjects.some((s) => shown(s.s));
  const people = S.people.filter((p) => p.on !== false && !away(p)), P = {}; S.people.forEach((p) => { P[p.id] = p; });
  const work = {}, notes = {}, drafts = {}, shot = {}, films = S.films || [], filmed = new Set(films.map((x) => x.t + '|' + x.d)), sub = (l) => l.replace(/-\d+$/, '');
  S.work.forEach((x) => { work[x.t + '|' + x.l] = x; });
  // المسودات (sent: false) بتوصل للأستاذ صاحبها بس
  S.notes.forEach((x) => { const k = x.t + '|' + x.l, to = x.sent === false ? drafts : notes; (to[k] = to[k] || []).push(x); });
  const ses = S.sessions.slice().sort((a, b) => (a.d + (a.a || '') < b.d + (b.a || '') ? -1 : 1));
  /* المواعيد بتقول مين جاي وإيمتا. ومن سجل المصوّرين (films، مرتّبة بالوقت) منعرف مين حضر بيوم موعدو، وكم درس بقي للتصوير */
  films.forEach((x) => { const k = x.t + '|' + x.l; if (x.l) (shot[k] = shot[k] || []).push(x); });
  const sorry = (x) => x.came === false, came = (x) => filmed.has(x.t + '|' + x.d), gone = (x) => x.d < TODAY || came(x), past = (x) => sorry(x) || gone(x);
  const T = {}; people.forEach((p) => p.subjects.forEach((s) => { if (SUB[s.s]) (T[s.s] = T[s.s] || []).push(p); }));
  const link = (p, sid) => (p ? p.subjects.find((s) => s.s === sid) : null) || null;
  Object.keys(T).forEach((id) => T[id].sort((x, y) => link(x, id).slot - link(y, id).slot));
  const teachersOf = (sid) => T[sid] || [];
  const parts = (k) => { const i = k.indexOf('|'); return { t: k.slice(0, i), p: P[k.slice(0, i)], l: LES[k.slice(i + 1)] }; };
  const openOf = (k) => (notes[k] || []).filter((n) => !n.fixed);
  /* التعديل التلقائي (للأدمن بس): وين صار طلب كلود لهالدرس. s: wait ناطر دورو، run عم يعدّل، ask ناطر جواب، stop ما كمل. وإذا في واحد شغّال ووراه واحد ناطر، منحكي عن الشغّال */
  const jobs = {}; (S.jobs || []).forEach((j) => { const k = j.t + '|' + j.l; if (!jobs[k] || jobs[k].s === 'stop') jobs[k] = j; });
  const jobOf = (k) => (openOf(k).length ? jobs[k] : null) || null, busy = (k) => { const j = jobOf(k); return !!j && (j.s === 'run' || j.s === 'wait'); };
  /* شو تصوّر من الدرس: 0 ولا شي، 1 بلّش، 2 خلص (الأستاذ بلّش بعدو بدرس تاني من نفس المادة) */
  const moved = (k) => { const z = shot[k][shot[k].length - 1], l = k.slice(k.indexOf('|') + 1); return films.some((x) => x.t === z.t && x.l && x.l !== l && sub(x.l) === sub(l) && (x.d === z.d ? x.n > z.n : x.d > z.d)); };
  const filmOf = (k) => Math.max((work[k] && work[k].film) || 0, shot[k] ? (moved(k) ? 2 : 1) : 0), okOf = (k) => (work[k] ? work[k].ok : null) || null, howOf = (k) => (work[k] && work[k].how) || '';      // howOf: آخر ملاحظات تسكّرت كلها بلا تعديل (kept)، أو بعضها (some)
  const sesOf = (p) => ses.filter((x) => x.t === p.id), nextSes = (p) => sesOf(p).filter((x) => !past(x))[0], sorryN = (p) => sesOf(p).filter(sorry).length;
  /* من إيمتا الملف ناطر اعتمادو */
  const waitFrom = (k) => { const q = parts(k), l = link(q.p, q.l.s.id), w = work[k]; return (w && w.ready) || [q.l.at, l && l.since].filter(Boolean).sort().pop() || TODAY; };

  /* ملف هالأستاذ: نسختو إذا موجودة، وإلا الأصل */
  const shared = (k) => { const q = parts(k), l = link(q.p, q.l.s.id); return !!l && (l.shared || teachersOf(q.l.s.id).length > 1); };
  const copyId = (k) => { const q = parts(k), l = link(q.p, q.l.s.id), c = letter(l && l.slot); return l && (q.l.copies[c] || shared(k)) ? q.l.id + '-' + c : ''; };
  const fileOf = (k) => { const q = parts(k), l = link(q.p, q.l.s.id); return (l && q.l.copies[letter(l.slot)]) || q.l; };

  /* وين واقف الدرس؟ s رقم الحالة (STN)، x شو صاير بالملف هلأ، k شو المطلوب من الأدمن، since من إيمتا */
  const where = (k) => {
    const q = parts(k), nt = openOf(k), job = jobOf(k), g = (s, c, o) => Object.assign({ s, c, t: STN[s] }, o);
    if (!q.l.ready) return g(0, 'none');
    if (!q.p) return g(1, 'me', { k: 'free', x: 'بلا أستاذ' });
    if (!nt.length) return okOf(k) ? g(2, 'done', { x: ago(okOf(k)) }) : g(1, 'wait', { x: 'بانتظار اعتماده', since: waitFrom(k) });
    // out: الملاحظات عند كلود، ومنضل ناطرين نسختو الجديدة. لما تنزل بتتسكّر لحالها. وبالتعديل التلقائي كلود بياخدها لحالو، والأدمن ما عليه شي إلا إذا كلود سأل أو ما كمل
    const since = nt.map((n) => n.at).sort()[0], out = (x) => g(1, 'out', { k: 'out', x, since }), me = (what, x) => g(1, 'me', { k: what, x, since });
    if (job) return job.s === 'run' ? out('يعدّله كلود الآن') : job.s === 'wait' ? out(job.say ? 'بانتظار كلود' : 'يبدأ كلود تعديله خلال دقائق') : job.s === 'ask' ? me('ask', 'كلود بانتظار جوابك') : me('edit', 'لم يكتمل التعديل');
    return nt.every((n) => n.pulled) ? out('قيد التعديل') : me('edit', cnt(nt.length, C.n) + ' للتعديل');
  };
  /* نفسها عند الأستاذ: الحالة، ومعها شو باقي عليه */
  const seen = (k) => {
    const d = (drafts[k] || []).length, more = d ? 'ملاحظات لم تُرسل: ' + d : '';
    return !parts(k).l.ready ? ['none', 'none', STN[0]] : openOf(k).length ? ['fix', 'wait', STN[1], more || 'ملاحظاتك قيد التعديل'] : okOf(k) ? ['ok', 'done', STN[2], more] : ['ready', 'me', STN[1], more];
  };
  const late = (g) => !!g.since && -day(g.since).left >= 7;
  const extra = (g) => [g.x, g.since ? ago(g.since) : ''].filter(Boolean).join(' · ');

  /* كل (أستاذ، درس). المادة يلي ما إلها أستاذ بتطلع مرة وحدة بلا أستاذ */
  let cellsMemo = null;
  const cells = () => {
    if (cellsMemo) return cellsMemo; cellsMemo = [];
    all.forEach((s) => (teachersOf(s.id).length ? teachersOf(s.id) : [null]).forEach((p) => s.l.forEach((l) => { const k = (p ? p.id : '') + '|' + l.id; cellsMemo.push({ k, s, p, l, g: where(k) }); })));
    return cellsMemo;
  };
  /* c: كم درس بكل حالة، بترتيب STN. left: كم درس لسا ما خلص تصويرو */
  const statsOf = (p, ids) => {
    const ks = ids.flatMap((id) => (SUB[id] ? SUB[id].l.map((l) => p.id + '|' + l.id) : [])), g = ks.map(where), c = [0, 1, 2].map((i) => g.filter((x) => x.s === i).length);
    return { c, wait: ks.filter((k, i) => g[i].c === 'wait'), left: ks.filter((k) => filmOf(k) < 2).length, bar: ks.length ? 'معتمد: ' + c[2] + ' · جاهز: ' + c[1] + ' · لم يُجهّز: ' + c[0] : 'لا توجد دروس بعد' };
  };
  const idsOf = (p) => p.subjects.map((s) => s.s).filter((id) => SUB[id]);
  /* الملفات المعتمدة يلي لسا ما تصوّرت، ليجهّز حالو لموعدو: يلي بلّش فيه أول، وبعدو بترتيب الكتاب */
  const toFilm = (p) => idsOf(p).flatMap((id) => SUB[id].l).map((l) => ({ k: p.id + '|' + l.id, l })).filter(({ k, l }) => l.ready && okOf(k) && !openOf(k).length && filmOf(k) < 2).sort((a, b) => filmOf(b.k) - filmOf(a.k));
  /* عمر بدو يضل سابق التصوير بخمس دروس. لكل مادة: مين من أساتذتها بقي معو أقل من هيك (ملف جاهز وما بلّش تصويرو)، وشو الدروس الجاية بترتيب الكتاب.
     سطر واحد للمادة، لأنو الدرس يلي بيتجهّز بيخدم كل أساتذتها. وأول شي يلي موعد أستاذها أقرب. نفس الحسبة بالقاعدة (app.match) لتبعت الإشعار */
  const leftOf = (p, s) => s.l.filter((l) => l.ready && !filmOf(p.id + '|' + l.id)).length;
  const toBuild = () => all.map((s) => {
    const who = teachersOf(s.id).map((p) => ({ p, n: leftOf(p, s), d: (nextSes(p) || {}).d || '' })).filter((x) => x.n < AHEAD).sort((a, b) => a.n - b.n), next = s.l.filter((l) => !l.ready);
    return { s, who, d: who.map((x) => x.d).filter(Boolean).sort()[0] || '9', next: who.length ? next.slice(0, AHEAD - who[0].n) : [] };
  }).filter((x) => x.who.length && (x.next.length || !x.s.ix)).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : a.who[0].n - b.who[0].n));
  /* مواعيد أسبوع بيبلّش السبت w، لأساتذة الموقع */
  const weekOf = (w) => ses.filter((x) => x.d >= w && x.d < plus(w, 7) && people.includes(P[x.t]));
  /* الأسبوع يلي لازم تتدخّل مواعيدو هلأ ولسا فاضي. ما في: '' */
  const blank = () => (W.ask && people.length && !weekOf(W.ask).length ? W.ask : '');

  /* شو انسحب من الدرس، وعلى أي نسخة من الملف. فاضي: نسخة الأستاذ لسا ما انعملت */
  const pulled = (k) => ({ ids: openOf(k).map((n) => n.id), v: copyId(k) && fileOf(k) === parts(k).l ? '' : fileOf(k).v });
  const slot = (n) => (n.n ? 'الشريحة ' + n.n : 'العرض كاملاً');
  const byslide = (a, b) => a.n - b.n || a.id - b.id;
  /* نص التعديل لكلود، وفيه كل شي لازمو ليعدّل لحالو: وين الدروس، وشو القواعد، وكل ملاحظة متل ما انكتبت مع رقم الشريحة واسمها بكود الدرس. بلا اسم الأستاذ */
  const pullText = (ks) => {
    const many = ks.length > 1, pics = ks.some((k) => openOf(k).some((n) => n.p));
    return [(many ? 'عدّل الدروس التالية' : 'عدّل الدرس التالي') + ' من «المنهاج التفاعلي» (بروفيسور) حسب ملاحظات الأستاذ، ثم ارفع النسخة الجديدة' + (many ? ' من كل درس.' : '.'),
      'طريقة العمل:\n' + ['كود الدروس في المستودع الخاص omarntafji/professor-sources. إن لم يكن مضافاً عندك فأضفه (add_repo بصلاحية push)، ثم اقرأ ملف CLAUDE.md فيه والتزم به.',
        'نفّذ كل ملاحظة كما كُتبت، ولا تغيّر أي شيء لم يُذكر هنا.',
        'الاسم بين القوسين بعد رقم الشريحة هو اسمها في كود الدرس (data-lab). إن اختلف عن الرقم فاعتمد الاسم.',
        'لترى الشريحة كما يراها الأستاذ، افتح رابط الدرس وفي آخره رقمها، مثل #7.',
        pics && 'مع بعض الملاحظات صورة رسم عليها الأستاذ بالأحمر حول ما يقصده. نزّل كل صورة من رابطها (يفتح بلا تسجيل دخول) وانظر إليها قبل أن تعدّل شريحتها.',
        'قد يملي الأستاذ ملاحظته بصوته، فتُكتب كلمة بدل أخرى قريبة منها في اللفظ. افهم المقصود من الشريحة نفسها.',
        'إن كانت ملاحظة غير واضحة أو تخالف الكتاب فلا تخمّن: اسألني عنها قبل الرفع.',
        'ارفع النسخة الجديدة مرة واحدة بعد تنفيذ كل الملاحظات، لأن إشعاراً يصل إلى الأستاذ فور رفعها.',
        'بعد الرفع اكتب لي سطراً لكل ملاحظة: ماذا عدّلت فيها.'].filter(Boolean).map((x) => '- ' + x).join('\n')]
      .concat(ks.map((k, i) => {
        // نسخة الأستاذ إذا موجودة إلها رابطها، وإلا الرابط للأصل ومنو بتنعمل
        const q = parts(k), c = copyId(k), f = fileOf(k), v = f.v, own = f !== q.l, list = openOf(k).slice().sort(byslide);
        return [(many ? 'الدرس ' + (i + 1) + ' من ' + ks.length : 'الدرس') + ': «' + q.l.dl + '»', 'الرابط: ' + PUBLIC + f.f, 'المعرّف: ' + (own ? c : q.l.id) + (v ? '، النسخة الحالية: ' + v : ''),
          c && (own ? 'هذه نسخة خاصة بهذا الأستاذ. عدّلها وحدها، ولا تلمس الأصل (' + q.l.id + ').'
            : 'الأصل مشترك بين أكثر من أستاذ، فلا تعدّله. أنشئ منه نسخة لهذا الأستاذ بالمعرّف ' + c + ' (إن لم تكن موجودة) وعدّلها وحدها، ولا تُظهرها في قائمة الأرشيف.'),
          'الملاحظات (' + list.length + '):'].filter(Boolean).join('\n') + '\n\n'
          + list.map((n, j) => (j + 1) + ') ' + slot(n) + (n.lab ? ' (' + n.lab + ')' : '') + (n.h ? '، عنوانها «' + n.h + '»' : '') + (n.v && v && n.v !== v ? '، كُتبت على نسخة أقدم من الملف (' + n.v + ')' : '') + ':\n' + (n.x || '(بلا نص: المطلوب مرسوم على الصورة. إن لم يكن واضحاً فاسألني.)') + (n.p || []).map((id) => '\nالصورة: ' + API + '/functions/v1/office?pic=' + id).join('')).join('\n\n');
      })).join('\n\n');
  };

  return Object.assign(W, { jobOf, busy, S, SUB, LES, all, secs, away, people, P, ses, weekOf, blank, everything: () => (hid.length ? world(lib, Object.assign({}, S, { hide: '' }), TODAY) : W), came, past, sorry, teachersOf, parts, link, notesOf: (k) => notes[k] || [], draftsOf: (k) => drafts[k] || [], openOf, filmOf, okOf, howOf, toFilm, toBuild, copyId, fileOf, where, seen, late, extra, cells, statsOf, idsOf, sesOf, nextSes, sorryN, slot, byslide, pullText, pulled });
}
