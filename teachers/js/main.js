/* التشغيل: البيانات، التنقّل (وزر الرجوع بالموبايل)، والراس والقائمة */
import { html, render, Component, h } from './lib.js';
import { I, count } from './ui.js';
import { today, fromLetter } from './words.js';
import { library, world, COL } from './model.js';
import { ARCHIVE, API } from './config.js';
import { live } from './api.js';
import { demo } from './demo.js';
import { sync, disable, badge, Ask } from './device.js';
import { Home, MyDates, View, mine } from './teacher.js';
import { Look } from './pic.js';
import { People, Person, Lessons, Dates, Slot, Accounts, Gone, Card, Pull, mineN } from './admin.js';

const Q = new URLSearchParams(location.search), DEMO = Q.has('demo') || !API, api = DEMO ? demo : live, SETUP = /^#setup=([\w-]{16,})$/.exec(location.hash), KEEP = 'pt-last';
const ERR = { net: 'تعذّر الاتصال بالخادم. تأكد من الإنترنت، ثم أعد المحاولة.', server: 'لم يستجب الخادم. أعد المحاولة بعد قليل.', auth: 'انتهت جلستك. سجّل الدخول من جديد.', off: 'هذا الحساب موقوف. تواصل مع الإدارة.', wrong: 'اسم المستخدم أو كلمة المرور غير صحيحة.', slow: 'محاولات كثيرة. أعد المحاولة بعد بضع دقائق.', taken: 'اسم المستخدم مستعمل. اختر اسماً آخر.', 'still-on': 'أوقف الحساب أولاً، ثم احذفه.', 'open-notes': 'توجد ملاحظات لم تُعدَّل بعد.', unsent: 'لديك ملاحظات لم تُرسل. أرسلها أو امسحها أولاً.', used: 'استُعمل هذا الرابط من قبل. سجّل الدخول بحسابك.', gone: 'تغيّرت هذه البيانات، وقد حُدّثت الصفحة.', weak: 'كلمة المرور ضعيفة. اختر كلمة أطول.', bad: 'البيانات المدخلة غير صحيحة. راجعها، ثم أعد المحاولة.', full: 'ملاحظات كثيرة بانتظار التعديل. تابع بعد تعديلها.', pics: 'يمكن إرفاق أربع صور كحد أقصى مع الملاحظة الواحدة.', space: 'امتلأت مساحة الصور. اكتب ملاحظتك من دون صورة، وأخبر الإدارة.', 'same-file': 'لم تُنشر نسخة جديدة من الملف بعد هذه الملاحظات.', 'auto-off': 'التعديل التلقائي متوقف. شغّله من «الحسابات»، ثم أرسل جوابك.', denied: 'هذا الإجراء متاح للإدارة فقط.' };
const tagOf = (x) => (x || '').replace(/^W\//, '');      // بصمة ملف الدروس (ETag)
const say = (e) => ERR[e && e.code] || 'حدث خطأ، ولم يُحفظ أي شيء. أعد المحاولة.';
const LS = { get: () => { try { return JSON.parse(localStorage.getItem(KEEP)); } catch (e) { return null; } }, set: (x) => { try { if (x) localStorage.setItem(KEEP, JSON.stringify(x)); else localStorage.removeItem(KEEP); } catch (e) { /* التخزين ممنوع أو مليان */ } } };

/* مكان الصفحة بالعنوان، ليفتح الإشعار الدرس المطلوب مباشرة: #view/<درس> و#card/<أستاذ>|<درس> و#dates/<يوم من الأسبوع> … */
const toNav = (hash, admin) => {
  const [a, b] = decodeURIComponent(hash.replace(/^#/, '')).split('/');
  if (admin) return a === 'card' && b ? { tab: 'lessons', card: b } : a === 'lessons' ? (b === 'build' ? { tab: 'lessons', sub: '', stage: 0, build: true } : { tab: 'lessons', sub: b === 'edit' || b === 'review' ? '' : b || '' }) : a === 'dates' ? { tab: a, week: /^20\d\d-\d\d-\d\d$/.test(b) ? b : '' } : a === 'accounts' ? { tab: a } : a === 'people' && b ? { tab: 'people', person: b } : { tab: 'people' };
  return a === 'view' && b ? { tab: 'home', view: b } : a === 'dates' ? { tab: 'dates' } : { tab: 'home' };
};
const toHash = (n) => '#' + (n.card ? 'card/' + n.card : n.view ? 'view/' + n.view.split('|').pop() : n.person ? 'people/' + n.person : n.tab === 'lessons' && (n.sub || n.build) ? 'lessons/' + (n.sub || 'build') : n.tab === 'dates' && n.week ? 'dates/' + n.week : n.tab || '');

class App extends Component {
  constructor() {
    super(); const last = !DEMO && api.has() ? LS.get() : null;
    this.state = { S: last, lib: null, nav: null, w: innerWidth, busy: '', toast: '', off: false, bad: '', msg: '', first: api.has() };
    this.X = {}; this.tm = 0; this.at = 0; this.acts = 0; this.line = Promise.resolve();
  }
  componentDidMount() {
    history.scrollRestoration = 'manual';
    addEventListener('resize', () => { if (innerWidth !== this.state.w) this.setState({ w: innerWidth }); });
    addEventListener('popstate', (e) => { const s = e.state; this.setState({ nav: s && s.nav ? s.nav : this.start(location.hash) }, () => scrollTo(0, (s && s.y) || 0)); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) this.fresh(15); });
    addEventListener('online', () => this.fresh(0)); addEventListener('focus', () => this.fresh(30)); setInterval(() => { if (!document.hidden) this.fresh(75); }, 20000);
    if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.go) { this.fresh(0); this.jump(e.data.go); } else if (e.data === 'push') this.fresh(0); });
    this.archive(); if (api.has()) this.fresh(0);
  }
  /* بعد ما تطلع الشاشة بحالة جديدة: منتأكد من إشعارات هالجهاز */
  componentDidUpdate() { const { S } = this.state, W = this.X.W; if (S && W && W.S === S && this.synced !== S) { this.synced = S; sync(this.X).catch(() => {}); } }
  /* المواد والدروس من الأرشيف نفسو، حيّة */
  async archive() {
    try { const [a, b] = await Promise.all(['subjects', 'lessons'].map((f) => fetch(ARCHIVE + 'data/' + f + '.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw r; if (f === 'lessons') this.arch = tagOf(r.headers.get('etag')); return r.json(); }))); this.libAt = Date.now(); this.setState({ lib: library(a, b), bad: '' }); }
    catch (e) { if (!this.state.lib) this.setState({ bad: 'net' }); }
  }
  /* السيرفر بيرد برقم النسخة بس إذا ما تغيّر شي */
  put(S) { const x = Object.assign({}, S.me ? S : this.state.S); delete x.id; if (!DEMO) LS.set(x); this.at = Date.now(); this.setState({ S: x, off: false, bad: '' });
    // السيرفر شاف نسخة جديدة بالأرشيف غير يلي عنا (درس تعدّل): منجيبها هلأ. مرة وحدة لكل نسخة
    const t = tagOf(x.arch); if (!DEMO && t && this.arch !== undefined && t !== this.arch && t !== this.want) { this.want = t; this.archive(); } }
  async fresh(sec) {
    if (!api.has() || this.state.busy || this.loading || Date.now() - this.at < sec * 1000) return; this.loading = true;
    if (this.libAt && Date.now() - this.libAt > 3e5) this.archive();
    const n = this.acts; try { const S = await api.call('my_state', { have: (this.state.S || {}).rev || null }); if (n === this.acts) this.put(S); } catch (e) { this.fail(e, true); } finally { this.loading = false; this.setState({ first: false }); }
  }
  fail(e, quiet) {
    if (e.code === 'auth' || e.code === 'off') { api.logout(); LS.set(null); this.setState({ S: null, nav: null, msg: say(e), first: false }); return; }
    if (quiet) this.setState(this.state.S ? { off: true } : { bad: e.code || 'server' }); else this.toast(say(e));
  }
  toast(t) { clearTimeout(this.tm); this.setState({ toast: t }); this.tm = setTimeout(() => this.setState({ toast: '' }), 4200); }
  /* كل كبسة بتغيّر شي: بتروح للسيرفر، وما منقول «انحفظ» قبل ما يرد */
  async act(name, args, msg) {
    if (this.state.busy) return null; this.acts++; this.setState({ busy: name }); await this.line;
    try { const S = await api.call(name, args); this.put(S); if (msg) this.toast(msg); return S; }
    catch (e) { this.fail(e); if (e.code === 'gone') { this.at = 0; } return null; } finally { this.setState({ busy: '' }, () => { if (!this.at) this.fresh(0); }); }
  }
  /* حفظ بالخلفية (الملاحظة وهي عم تنكتب): بلا انتظار وبلا رسالة، وواحد ورا واحد فما بيسبق القديم الجديد. بيرجّع كلمة الخطأ، أو ولا شي إذا انحفظ */
  save(name, args) { return (this.line = this.line.then(async () => { this.acts++; try { const S = await api.call(name, args); this.acts++; this.put(S); return ''; } catch (e) { if (e.code === 'auth' || e.code === 'off') this.fail(e); return e.code || 'server'; } })); }
  start(hash) { const S = this.state.S; if (!S) return null; const n = toNav(hash || '', S.me.role === 'admin'); if (n.view) n.view = S.me.id + '|' + n.view; return n; }
  jump(hash) { const n = this.start(hash); if (n) this.go(Object.assign({ person: '', view: '', card: '', pull: null, side: false, zoom: false, stage: null, build: false, week: '', slot: null, pic: '', draw: 0, send: false, ask: false, gone: '' }, n)); }
  /* same: تغيير بنفس الصفحة (فلتر أو مادة)، ما بينحسب خطوة لزر الرجوع */
  go(patch, same) {
    const old = this.state.nav, nav = Object.assign({}, old, patch), st = history.state || {}, place = (n) => [n.tab, n.person, n.view, n.tab === 'lessons' ? n.sub : ''].join('|');
    if (same) history.replaceState(Object.assign({}, st, { nav }), '', toHash(nav)); else { history.replaceState(Object.assign({}, st, { nav: old, y: scrollY }), ''); history.pushState({ nav, i: (st.i || 0) + 1 }, '', toHash(nav)); }
    this.setState({ nav }, () => { if (place(old) !== place(nav)) scrollTo(0, 0); });
  }
  back(patch) { const st = history.state || {}; if (st.i > 0) history.back(); else this.go(patch, 'same'); }
  enter() { const nav = this.start(location.hash); history.replaceState({ nav, i: 0 }, '', toHash(nav)); this.setState({ nav, msg: '' }); }
  async login(u, p) { this.setState({ busy: 'login', msg: '' }); try { await api.login(u, p); this.put(await api.call('my_state')); this.setState({ busy: '' }, () => this.enter()); } catch (e) { if (e.code !== 'wrong' && e.code !== 'slow') api.logout(); this.setState({ busy: '', msg: say(e) }); } }
  async out() { if (!DEMO) await disable(this.X, true); await api.logout(); LS.set(null); badge(0); history.replaceState(null, '', location.pathname + location.search); this.setState({ S: null, nav: null, msg: '' }); scrollTo(0, 0); }

  render(_, s) {
    const { S, lib, w } = s;
    if (!S && !s.first) return SETUP && !this.did && !DEMO ? html`<${First} app=${this} code=${SETUP[1]} />` : html`<${Login} app=${this} msg=${s.msg} busy=${s.busy} />`;
    if (!S || !lib) return html`<div class="app"><div class="boot">${s.bad ? html`<b>${ERR[s.bad] || ERR.server}</b><button type="button" class="btn" onClick=${() => { this.setState({ bad: '' }); this.at = 0; this.archive(); this.fresh(0); }}>إعادة المحاولة</button>${!DEMO && html`<button type="button" class="lnk" onClick=${() => this.out()}>خروج</button>`}` : html`<img src="icons/logo.png" alt="بروفيسور" width="150" /><span class="spin"></span>`}</div></div>`;
    if (!s.nav) { queueMicrotask(() => { const st = history.state; if (st && st.nav) this.setState({ nav: st.nav }); else this.enter(); }); return null; }
    const day = today(); if (this.memo !== S || this.memoL !== lib || this.memoD !== day) { this.W = world(lib, S, day); this.memo = S; this.memoL = lib; this.memoD = day; }
    const W = this.W, nav = s.nav, admin = S.me.role === 'admin', phone = w < 900, narrow = w < 1080;
    const X = this.X = Object.assign({ W, nav, phone, pic: (id) => (DEMO ? demo.pic(id) : API + '/functions/v1/office?pic=' + id), narrow, admin, busy: !!s.busy, demo: DEMO, go: (p, o) => this.go(p, o), back: (p) => this.back(p), act: (a, b, c) => this.act(a, b, c), save: (a, b) => this.save(a, b), err: (code) => say({ code }), call: (a, b) => api.call(a, b), fresh: () => { this.at = 0; return this.fresh(0); }, say: (t) => this.toast(t), fileUrl: (f) => ARCHIVE + f.f + (f.v ? '?v=' + encodeURIComponent(f.v) : ''), home: location.origin + location.pathname });
    const n = admin ? mineN(W.cells()) : mine(W).length; badge(n);
    const tab = admin ? nav.tab : nav.tab === 'dates' ? 'dates' : 'home', clean = { person: '', view: '', card: '', pull: null, zoom: false, stage: null, side: false, sub: '', whom: '', edit: '', picks: [], free: false, build: false, week: '', slot: null, pic: '', draw: 0, send: false, ask: false, gone: '' };
    const menu = (admin ? [['people', 'الأساتذة'], ['lessons', 'الدروس', n], ['dates', phone ? 'المواعيد' : 'مواعيد التصوير'], ['accounts', 'الحسابات']] : [['home', 'دروسي', n], ['dates', phone ? 'المواعيد' : 'مواعيد التصوير']]).map(([id, t, b]) => ({ id, t, b, cur: tab === id ? 'page' : undefined, go: () => { if (tab === id && !nav.person && !nav.view && !nav.sub && nav.stage == null && !nav.week) scrollTo({ top: 0, behavior: 'smooth' }); else this.go(Object.assign({ tab: id }, clean)); } }));
    const screen = admin ? { people: nav.person ? Person : People, lessons: Lessons, dates: Dates, accounts: Accounts }[tab] || People : tab === 'dates' ? MyDates : Home, view = !admin && nav.view;
    /* بطاقة درس أو موعد انحذف أو انخفى: ما في شي ينفتح */
    const q = admin && nav.card ? W.parts(nav.card) : {}, card = q.l && q.p ? nav.card : '', slot = admin && nav.slot && (!nav.slot.id || W.ses.some((x) => x.id === nav.slot.id)) ? nav.slot : null, gone = admin && S.people.some((x) => x.id === nav.gone && x.on === false) ? nav.gone : '', over = card || gone || (admin && (nav.pull || (narrow && nav.side))) || slot || nav.pic || (!admin && nav.ask) || (view && (nav.zoom || nav.draw || nav.send));
    document.documentElement.classList.toggle('lock', !!over);
    const bdg = (b) => b > 0 && html`<span class="bdg" title="بانتظارك">${b}</span>`;
    return html`<div class=${'app' + (phone ? ' is-ph' : '') + (view ? ' in-view' : '') + (s.busy ? ' is-busy' : '')}>
      ${/* هدول بيطلعو وبيختفو، فمحطوطين لحالهم: إذا كانو جنب الصفحة، بتنتقل من مكانها وملف الدرس المفتوح بيرجع ينفتح من الأول */ ''}
      <div>${s.busy && html`<div class="load" role="progressbar" aria-label="جارٍ الحفظ"></div>`}
      ${DEMO && html`<p class="strip">نسخة تجريبية، ولا يُحفظ فيها أي تغيير.</p>`}
      ${s.off && html`<p class="strip bad" role="status">لا يوجد اتصال الآن. المعروض آخر نسخة محفوظة. <button type="button" class="lnk" onClick=${() => { this.at = 0; this.fresh(0); }}>إعادة المحاولة</button></p>`}</div>
      <header class="top"><div><img src="icons/logo.png" alt="بروفيسور" />
        ${!phone && html`<nav class="nav" aria-label="القائمة">${menu.map((v) => html`<button type="button" aria-current=${v.cur} onClick=${v.go}>${v.t}${bdg(v.b)}</button>`)}</nav>`}
        <div class="usr"><span>${S.me.name}</span><button type="button" class="lnk" onClick=${() => this.out()}>خروج</button></div></div></header>
      ${view ? html`<${View} key=${nav.view} X=${X} k=${nav.view} />` : h(screen, X)}
      ${card && !nav.pull && html`<${Card} key=${card} X=${X} k=${card} />`}
      ${slot && html`<${Slot} key=${slot.id || slot.day || slot.t || 'new'} X=${X} slot=${slot} />`}
      ${gone && html`<${Gone} key=${gone} X=${X} id=${gone} />`}
      ${admin && nav.pull && html`<${Pull} key=${nav.pull.join()} X=${X} ks=${nav.pull} />`}
      ${nav.pic && html`<${Look} key=${nav.pic} X=${X} id=${nav.pic} />`}
      ${!admin && nav.ask && html`<${Ask} X=${X} />`}
      ${phone && !view && !over && html`<nav class="tabs" aria-label="القائمة">${menu.map((v) => html`<button type="button" aria-current=${v.cur} onClick=${v.go}>${I(v.id)}${v.t}${bdg(v.b)}</button>`)}</nav>`}
      <div class=${'toast' + (s.toast ? ' on' : '')} role="status">${s.toast}</div>
    </div>`;
  }
}

const Shelf = () => html`<div class="shelf" aria-hidden="true">${['blue', 'teal', 'violet', 'green', 'brick', 'berry', 'bronze', 'olive'].map((c, i) => html`<span class="nb" style=${'--m:' + COL[c][0] + ';--d:' + COL[c][1] + ';height:' + [52, 46, 56, 49, 53, 45, 55, 48][i] + 'px'}></span>`)}</div>`;
class Login extends Component {
  constructor() { super(); this.state = { u: '', p: '', eye: false }; }
  render({ app, msg, busy }, { u, p, eye }) {
    const go = (e) => { e.preventDefault(); if (!DEMO && (!u.trim() || !p.trim())) { app.setState({ msg: 'أدخل اسم المستخدم وكلمة المرور.' }); return; } app.login(u || 'phys.a', p); };
    const put = (k) => (e) => this.setState(fromLetter(e.target.value) || { [k]: e.target.value });      // لزق رسالة بيانات الدخول كلها: الخانتين بينعبّو سوا
    const as = (x) => async () => { demo.enter(x); app.put(await demo.call('my_state')); app.setState({}, () => app.enter()); };
    return html`<div class="app"><main class="login">${Shelf()}<form class="card lc" onSubmit=${go}>
      <img src="icons/face.png" alt="بروفيسور" height="104" />
      <h1>متابعة تصوير المنهاج التفاعلي</h1>
      <div class="f"><label for="u">اسم المستخدم</label><input id="u" name="username" class="in ltr" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" value=${u} onInput=${put('u')} /></div>
      <div class="f"><label for="p">كلمة المرور</label><div class="pw"><input id="p" name="password" class="in ltr" type=${eye ? 'text' : 'password'} autocomplete="current-password" autocapitalize="none" spellcheck="false" value=${p} onInput=${put('p')} /><button type="button" class="ic flat" aria-label=${eye ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} aria-pressed=${eye ? 'true' : 'false'} onClick=${() => this.setState({ eye: !eye })}>${I('eye')}</button></div></div>
      <button type="submit" class="btn wide" disabled=${!!busy}>${busy ? 'جارٍ الدخول…' : 'دخول'}</button>
      <p role="alert" class="late">${msg}</p>
      ${DEMO && html`<div class="try"><span class="mut">للتجربة:</span><button type="button" class="lnk" onClick=${as('L')}>الدخول بحساب أستاذ</button><button type="button" class="lnk" onClick=${as('admin')}>الدخول بحساب الإدارة</button></div>`}
    </form></main></div>`;
  }
}
/* أول مرة: الأدمن بيختار اسمو وكلمة سرو من رابط بيشتغل مرة وحدة */
class First extends Component {
  constructor() { super(); this.state = { n: '', u: '', p: '', msg: '', busy: false }; }
  render({ app, code }, { n, u, p, msg, busy }) {
    const go = async (e) => {
      e.preventDefault(); const uu = u.trim().toLowerCase(), pp = p.trim();
      if (!n.trim() || !/^[a-z0-9][a-z0-9._-]{2,30}$/.test(uu)) { this.setState({ msg: 'اكتب اسمك، واسم مستخدم بالإنكليزية من دون فراغات.' }); return; } if (pp.length < 10) { this.setState({ msg: 'يجب ألا تقل كلمة المرور عن 10 أحرف، فهذا الحساب يصل إلى كل شيء.' }); return; }
      this.setState({ busy: true, msg: '' }); try { await live.setup({ code, name: n.trim(), username: uu, password: pp }); app.did = true; history.replaceState(null, '', location.pathname); await app.login(uu, pp); } catch (x) { this.setState({ busy: false, msg: say(x) }); }
    };
    return html`<div class="app"><main class="login">${Shelf()}<form class="card lc" onSubmit=${go}><img src="icons/face.png" alt="بروفيسور" height="104" /><h1>حساب الإدارة</h1><p class="mut">يعمل هذا الرابط مرة واحدة. اختر اسم مستخدم وكلمة مرور، واحفظهما.</p>
      <div class="f"><label for="n">اسمك</label><input id="n" class="in" type="text" autocomplete="name" value=${n} onInput=${(e) => this.setState({ n: e.target.value })} /></div>
      <div class="f"><label for="u">اسم المستخدم (بالإنكليزية)</label><input id="u" name="username" class="in ltr" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" value=${u} onInput=${(e) => this.setState({ u: e.target.value })} /></div>
      <div class="f"><label for="p">كلمة المرور</label><input id="p" name="password" class="in ltr" type="text" autocomplete="new-password" autocapitalize="none" spellcheck="false" value=${p} onInput=${(e) => this.setState({ p: e.target.value })} /></div>
      <button type="submit" class="btn wide" disabled=${busy}>${busy ? 'جارٍ إنشاء الحساب…' : 'إنشاء الحساب والدخول'}</button><p role="alert" class="late">${msg}</p></form></main></div>`;
  }
}

render(html`<${App} />`, document.getElementById('root'));
/* النسخة الجديدة من الموقع بتنزل بالخلفية، وبتشتغل لحالها أول ما ترجع عالموقع أو تفتحو */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').then((r) => setInterval(() => r.update().catch(() => {}), 36e5)).catch(() => {});
  let had = !!navigator.serviceWorker.controller, due = false; const swap = () => { if (due && !document.querySelector('textarea:focus,input:focus,.zoom')) location.reload(); };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) { had = true; return; } due = true; if (document.hidden) swap(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) swap(); });
}
