/* الموبايل: التركيب عالشاشة الرئيسية، والإشعارات */
import { html, useEffect, useRef, useState } from './lib.js';
import { I, Dialog, copy } from './ui.js';

const UA = navigator.userAgent;
export const IOS = /iP(hone|ad|od)/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), ANDROID = /Android/.test(UA), PHONE = IOS || ANDROID;
export const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
/* الرابط مفتوح جوّا تطبيق تاني (تلغرام، فيسبوك…): متصفّحو ما بيركّب تطبيق وما بيستقبل إشعارات */
const INSIDE = !installed() && (/FBAN|FBAV|FB_IAB|Instagram|Telegram|\bLine\//.test(UA) || (ANDROID ? /; wv\)/.test(UA) : IOS && !/Safari\//.test(UA)));
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* التخزين ممنوع */ } return null; };
/* APP: التطبيق مركّب على هالموبايل. بأندرويد التطبيق والمتصفّح تخزينهم واحد، فالصفحة المفتوحة بالمتصفّح بتعرف. وعرض التركيب ما بيجي إلا إذا مو مركّب */
let offer = null; const APP = 'pt-app', wake = new Set(), tell = () => wake.forEach((f) => f({}));
if (installed()) LS(APP, '1');
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; LS(APP, null); tell(); });
addEventListener('appinstalled', () => { offer = null; LS(APP, '1'); tell(); });

const HIDE = 'pt-hide-', hidden = (k) => +(LS(HIDE + k) || 0) > Date.now(), hide = (k, days) => { LS(HIDE + k, String(Date.now() + days * 864e5)); tell(); };
const bytes = (s) => Uint8Array.from(atob((s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const same = (buf, key) => { if (!buf) return false; const a = new Uint8Array(buf), b = bytes(key); return a.length === b.length && a.every((x, i) => x === b[i]); };
const OFF = 'pt-push-off', SENT = 'pt-push', AT = 'pt-push-at';
const ready = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(no, 10000))]);

/* كل فتحة: إذا الإذن موجود، منتأكد إن اشتراك هالجهاز واصل للسيرفر (المتصفّح بيغيّرو لحالو أحياناً).
   أول مرة على هالجهاز بيوصلو إشعار تجربة. بيرجّع false إذا ما في إشعارات، وfail إذا إشعار التجربة ما انبعت.
   lost: السيرفر بيقول ما في موبايل لهالأستاذ، ونحنا مسجّلينو من زمان (الاشتراك مات عندو): منسجّلو من جديد، مرة بالساعة عالأكتر */
async function link(X, fresh) {
  if (X.demo || !canPush() || Notification.permission !== 'granted' || LS(OFF) || !X.W.S.push) return false;
  const reg = await ready(); let sub = await reg.pushManager.getSubscription();
  if (sub && !same(sub.options && sub.options.applicationServerKey, X.W.S.push)) { await sub.unsubscribe(); sub = null; }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(X.W.S.push) });
  const j = sub.toJSON(), mark = (PHONE ? 'p|' : 'c|') + X.W.S.me.id + '|' + j.endpoint, lost = off(X) && PHONE && Date.now() - LS(AT) > 36e5;
  if (!fresh && !lost && LS(SENT) === mark) return true;
  const hello = fresh || lost || !LS(SENT); LS(AT, String(Date.now()));
  const r = await X.call(hello ? 'device_hello' : 'device_on', { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, phone: PHONE }), dead = r.push === 'dead';
  LS(SENT, dead ? null : mark); if (dead) await sub.unsubscribe();     // اشتراك ميّت: المرة الجاية منعمل واحد جديد
  if (off(X)) X.fresh(); return hello && r.push !== 'ok' ? 'fail' : true;
}
let line = Promise.resolve();
export const sync = (X, fresh) => (line = line.catch(() => {}).then(() => link(X, fresh)));     // وحدة ورا التانية، ليوصل إشعار تجربة واحد
async function enable(X) {
  LS(OFF, null); const p = await Notification.requestPermission();
  if (p !== 'granted') { tell(); X.say('لم يُمنح إذن الإشعارات. يمكنك تفعيلها من ' + (installed() ? 'إعدادات الهاتف.' : 'إعدادات المتصفّح.')); return; }
  if (X.demo) { (await ready()).showNotification('بروفيسور', { body: 'هكذا يصل الإشعار: «درس جديد بانتظار اعتمادك».', icon: 'icons/192.png', badge: 'icons/badge.png', dir: 'rtl', lang: 'ar' }); await X.call('device_on', { phone: PHONE }); X.fresh(); tell(); return; }
  const r = await sync(X, true).catch(() => false); if (!r) LS(OFF, '1'); tell();
  X.say(r === true ? 'فُعّلت الإشعارات. سيصلك الآن إشعار تجريبي.' : r ? 'الإشعارات مفعّلة، لكن تعذّر إرسال الإشعار التجريبي. أوقفها ثم فعّلها من جديد.' : 'تعذّر تفعيل الإشعارات. أعد المحاولة بعد قليل.');
}
export async function disable(X, quiet) {
  LS(SENT, null); if (!quiet) LS(OFF, '1');
  try { const reg = await navigator.serviceWorker.getRegistration(), sub = reg && await reg.pushManager.getSubscription(); if (sub) { if (!X.demo) await X.call('device_off', { endpoint: sub.endpoint }); await sub.unsubscribe(); } } catch (e) { /* ما في اشتراك أو ما في نت */ }
  if (!quiet) X.say('أُوقفت الإشعارات على هذا الجهاز.'); tell();
}
const useWake = () => { const [, f] = useState({}); useEffect(() => { wake.add(f); return () => wake.delete(f); }, []); };

/* ---------- التطبيق على موبايل الأستاذ ----------
   بلاه ما بيعرف بدرس جديد ولا بموعد، فمنضل نطلبو لحد ما السيرفر يقول إن في موبايل إشعاراتو شغّالة: بطاقة بأول «دروسي» ما بتنشال،
   وعالموبايل نافذة كمان. وكل مرة خطوة وحدة بس. off: ما في ولا موبايل. need: الخطوة الجاية على هالجهاز، أو '' إذا كل شي تمام */
const off = (X) => { const p = X.W.S.me.role === 'teacher' && X.W.S.people[0]; return !!p && p.phone === false; };
const here = () => PHONE && canPush() && Notification.permission === 'granted' && !LS(OFF);
const need = (X) => (!off(X) || here() ? '' : !PHONE ? 'qr' : !installed() ? (INSIDE ? 'inside' : IOS ? 'ios' : LS(APP) ? 'open' : 'app') : !canPush() ? 'old' : Notification.permission === 'denied' ? 'denied' : 'push');
const WHY = 'من دونه لا يصلك إشعار بالدروس الجديدة، ولا بتعديل ملفاتك، ولا بمواعيد تصويرك.';

/* الخطوة: عنوانها وشرحها وزرها. بتطلع بالبطاقة وبالنافذة بنفس الكلام */
function useStep(X, s) {
  const [hand, setHand] = useState(false), [wait, setWait] = useState(false), p = (t) => html`<p>${t}</p>`, or = (t, f, dis) => html`<button type="button" class="btn or" disabled=${dis} onClick=${f}>${t}</button>`;
  /* زر التركيب. المتصفّح أحياناً بيتأخّر لحد ما يسمح فيه: منستنى شوي، وإذا ما إجى منشرح الطريقة من قائمتو */
  const install = async () => {
    setWait(true); for (let i = 0; i < 8 && !offer; i++) await new Promise((ok) => setTimeout(ok, 250)); setWait(false);
    const o = offer; if (!o) { setHand(true); return; } offer = null; o.prompt(); const r = await o.userChoice; if (r && r.outcome === 'accepted') LS(APP, '1'); tell();
  };
  const direct = canPush() && Notification.permission !== 'denied' && html`<button type="button" class="lnk" onClick=${() => enable(X)}>تفعيل الإشعارات في هذا المتصفّح</button>`;
  const link = or('نسخ الرابط', async () => X.say(await copy(X.home) ? 'نُسخ الرابط.' : 'تعذّر النسخ. انسخه من شريط العنوان.'));
  return {
    inside: { t: 'افتح الموقع في متصفّح هاتفك', b: p('هذه الصفحة مفتوحة داخل تطبيق آخر، ولا يمكن تثبيت تطبيقنا منها. انسخ الرابط، وافتحه في ' + (IOS ? '«سفاري».' : '«كروم».')), a: link },
    ios: { t: 'ثبّت التطبيق على هاتفك', b: html`${p(WHY)}<ol class="steps"><li>في «سفاري»، اضغط زر المشاركة ${I('share')} وإن لم يظهر، فاضغط النقاط الثلاث أولاً.</li><li>اختر «إضافة إلى الشاشة الرئيسية» ${I('plus')} ثم «إضافة».</li><li>افتح التطبيق من أيقونته، وسجّل الدخول، ثم فعّل الإشعارات.</li></ol>` },
    app: hand ? { t: 'ثبّت التطبيق على هاتفك', b: html`<ol class="steps"><li>افتح قائمة المتصفّح (النقاط الثلاث في أعلى الشاشة).</li><li>اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</li><li>افتح التطبيق من أيقونته، ثم فعّل الإشعارات.</li></ol>`, a: direct } : { t: 'ثبّت التطبيق على هاتفك', b: p(WHY), a: or(wait ? 'لحظة من فضلك…' : 'تثبيت التطبيق', install, wait) },
    open: { t: 'افتح التطبيق من أيقونته', b: p('بعد اكتمال التثبيت، تجد أيقونة «بروفيسور» بين تطبيقات هاتفك. افتحه منها، ثم فعّل الإشعارات من داخله.'), a: direct },
    old: { t: 'حدّث هاتفك لتصلك الإشعارات', b: p(IOS ? 'تحتاج الإشعارات إلى نظام iOS 16.4 أو أحدث. افتح «الإعدادات»، ثم «عام»، ثم «تحديث البرامج».' : 'المتصفّح الحالي لا يدعم الإشعارات. حدّث «كروم»، ثم ثبّت التطبيق منه.') },
    denied: { t: 'الإشعارات محظورة على هاتفك', b: p((IOS ? 'افتح «الإعدادات»، ثم «الإشعارات»، ثم «بروفيسور»، واسمح بها. ' : 'اضغط مطوّلاً على أيقونة التطبيق، ثم «معلومات التطبيق»، ثم «الإشعارات»، واسمح بها. ') + WHY.replace('من دونه', 'من دونها')) },
    push: { t: 'فعّل الإشعارات', b: p(WHY.replace('من دونه', 'من دونها')), a: or('تفعيل الإشعارات', () => enable(X)) },
    qr: { t: 'ثبّت التطبيق على هاتفك', b: html`${p(WHY)}<p>وجّه كاميرا هاتفك إلى هذا الرمز، وسجّل الدخول، ثم اتبع الخطوات.</p><img class="qr" src="icons/qr.svg" alt="رمز رابط الموقع" width="148" height="148" />` }
  }[s];
}
const Open = (X) => html`<button type="button" class="btn or" onClick=${() => X.go({ ask: true })}>عرض الخطوات</button>`;
/* عالموبايل: النافذة بتطلع لحالها بأول الدخول، مرة كل 12 ساعة لكل خطوة. ولما تخلص الخطوات بتتسكّر لحالها */
export function useAsk(X) {
  useWake(); const s = PHONE ? need(X) : '';
  useEffect(() => { if (!s || X.nav.ask || hidden('ask-' + s)) return; const t = setTimeout(() => X.go({ ask: true }), 900); return () => clearTimeout(t); }, [s]);
}
export function Ask({ X }) {
  useWake(); const s = need(X), last = useRef(''), g = useStep(X, s), close = () => X.back({ ask: false }); if (s) last.current = s;
  useEffect(() => { if (!s) close(); }, [s]); useEffect(() => () => { if (last.current) hide('ask-' + last.current, .5); }, []); if (!g) return null;
  return html`<${Dialog} cls="modal ask" label=${g.t} onClose=${close} firm><img src="icons/192.png" alt="" width="92" height="92" /><h2>${g.t}</h2>${g.b}<div class="act">${g.a}<button type="button" class="lnk" onClick=${close}>لاحقاً</button></div><//>`;
}

/* بطاقة وحدة بس، وللخطوة الجاية: التركيب أول، وبعدو الإشعارات */
export function Setup({ X }) {
  useWake(); const admin = X.W.S.me.role === 'admin', s = need(X), g = useStep(X, s);
  if (g) return html`<section class="card setup must">${I(s === 'push' || s === 'denied' ? 'bell' : 'phone')}<div class="nm grow"><h3>${g.t}</h3>${s === 'ios' ? html`<p>${WHY}</p>` : g.b}</div>${(g.a || s === 'ios') && html`<div class="act">${s === 'ios' ? Open(X) : g.a}</div>`}</section>`;
  if (off(X)) return null;      // الإشعارات اشتغلت على هالموبايل هلأ، والسيرفر لسا ما عرف
  const card = (icon, title, text, act, key) => html`<section class="card setup">${I(icon)}<div class="nm grow"><h3>${title}</h3>${text}</div><div class="act">${act}<button type="button" class="lnk" onClick=${() => hide(key, 14)}>ليس الآن</button></div></section>`;
  if (IOS && !installed()) return hidden('ios') || (!admin && X.W.S.people[0] && X.W.S.people[0].phone) ? null : card('phone', 'ثبّت الموقع على هاتفك ليعمل كتطبيق', html`<ol class="steps"><li>اضغط زر المشاركة ${I('share')} في المتصفّح.</li><li>اختر «إضافة إلى الشاشة الرئيسية» ${I('plus')}</li><li>افتحه من الأيقونة الجديدة وسجّل الدخول، لتصلك الإشعارات.</li></ol>`, null, 'ios');
  if (offer && !installed() && ANDROID && !hidden('app')) return card('phone', 'ثبّت الموقع على هاتفك ليعمل كتطبيق', html`<p>ستظهر له أيقونة على الشاشة، ويُفتح بضغطة واحدة.</p>`, html`<button type="button" class="btn" onClick=${async () => { const o = offer; offer = null; o.prompt(); await o.userChoice; tell(); }}>تثبيت</button>`, 'app');
  if (canPush() && Notification.permission === 'default' && !hidden('push')) return card('bell', 'هل تريد تلقّي الإشعارات؟', html`<p>${admin ? 'يصلك إشعار عندما يرسل أستاذ ملاحظاته' + (X.W.S.excel ? '، أو عندما يُصوّر درس وينتظر تدقيقك.' : '.') : 'يصلك إشعار عند تجهيز درس جديد أو تعديل ملف وفق ملاحظاتك، وعند تحديد موعد تصوير أو تغييره.'}</p>`, html`<button type="button" class="btn" onClick=${() => enable(X)}>تفعيل الإشعارات</button>`, 'push');
  return null;
}
/* سطر صغير بآخر الصفحة: حالة الإشعارات على هالجهاز */
export function PushLine({ X }) {
  useWake(); if (X.demo || !canPush()) return null;
  const p = Notification.permission, on = p === 'granted' && !LS(OFF);
  return html`<p class="foot">${I('bell')}${p === 'denied' ? 'الإشعارات محظورة في إعدادات المتصفّح.' : on ? html`الإشعارات مفعّلة على هذا الجهاز. <button type="button" class="lnk" onClick=${() => disable(X)}>إيقافها</button>` : html`الإشعارات متوقفة على هذا الجهاز. <button type="button" class="lnk" onClick=${() => enable(X)}>تفعيلها</button>`}</p>`;
}
export const badge = (n) => { try { if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch (e) { /* مو مدعوم */ } };
