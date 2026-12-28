/* الموبايل: التركيب عالشاشة الرئيسية، والإشعارات */
import { html, useEffect, useState } from './lib.js';
import { I } from './ui.js';

const UA = navigator.userAgent;
export const IOS = /iP(hone|ad|od)/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), ANDROID = /Android/.test(UA);
export const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

let offer = null; const wake = new Set(), tell = () => wake.forEach((f) => f({}));
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; tell(); });
addEventListener('appinstalled', () => { offer = null; tell(); });

const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* التخزين ممنوع */ } return null; };
const HIDE = 'pt-hide-', hidden = (k) => +(LS(HIDE + k) || 0) > Date.now(), hide = (k, days) => { LS(HIDE + k, String(Date.now() + days * 864e5)); tell(); };
const bytes = (s) => Uint8Array.from(atob((s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const same = (buf, key) => { if (!buf) return false; const a = new Uint8Array(buf), b = bytes(key); return a.length === b.length && a.every((x, i) => x === b[i]); };
const OFF = 'pt-push-off', SENT = 'pt-push';
const ready = () => Promise.race([navigator.serviceWorker.ready, new Promise((_, no) => setTimeout(no, 10000))]);

/* كل فتحة: إذا الإذن موجود، منتأكد إن اشتراك هالجهاز واصل للسيرفر (المتصفّح بيغيّرو لحالو أحياناً).
   أول مرة على هالجهاز بيوصلو إشعار تجربة. بيرجّع false إذا ما في إشعارات، وfail إذا إشعار التجربة ما انبعت */
async function link(X, fresh) {
  if (X.demo || !canPush() || Notification.permission !== 'granted' || LS(OFF) || !X.W.S.push) return false;
  const reg = await ready(); let sub = await reg.pushManager.getSubscription();
  if (sub && !same(sub.options && sub.options.applicationServerKey, X.W.S.push)) { await sub.unsubscribe(); sub = null; }
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(X.W.S.push) });
  const j = sub.toJSON(), mark = X.W.S.me.id + '|' + j.endpoint;
  if (!fresh && LS(SENT) === mark) return true;
  const hello = fresh || !LS(SENT), r = await X.call(hello ? 'device_hello' : 'device_on', { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }), dead = r.push === 'dead';
  LS(SENT, dead ? null : mark); if (dead) await sub.unsubscribe();     // اشتراك ميّت: المرة الجاية منعمل واحد جديد
  return hello && r.push !== 'ok' ? 'fail' : true;
}
let line = Promise.resolve();
export const sync = (X, fresh) => (line = line.catch(() => {}).then(() => link(X, fresh)));     // وحدة ورا التانية، ليوصل إشعار تجربة واحد
async function enable(X) {
  LS(OFF, null); const p = await Notification.requestPermission(); tell();
  if (p !== 'granted') { X.say('ما انعطى إذن الإشعارات. فيك تشغّلها من إعدادات المتصفّح.'); return; }
  if (X.demo) { (await ready()).showNotification('بروفيسور', { body: 'هيك بيوصل الإشعار: «ملف جديد ناطر اعتمادك».', icon: 'icons/192.png', badge: 'icons/badge.png', dir: 'rtl', lang: 'ar' }); return; }
  const r = await sync(X, true).catch(() => false); if (!r) LS(OFF, '1'); tell();
  X.say(r === true ? 'اشتغلت الإشعارات. هلأ بيوصلك إشعار تجربة.' : r ? 'الإشعارات مفعّلة، بس إشعار التجربة ما راح. وقّفها وشغّلها من جديد.' : 'ما قدرنا نشغّل الإشعارات. جرّب بعد شوي.');
}
export async function disable(X, quiet) {
  LS(SENT, null); if (!quiet) LS(OFF, '1');
  try { const reg = await navigator.serviceWorker.getRegistration(), sub = reg && await reg.pushManager.getSubscription(); if (sub) { if (!X.demo) await X.call('device_off', { endpoint: sub.endpoint }); await sub.unsubscribe(); } } catch (e) { /* ما في اشتراك أو ما في نت */ }
  if (!quiet) X.say('وقفت الإشعارات على هالجهاز.'); tell();
}
const useWake = () => { const [, f] = useState({}); useEffect(() => { wake.add(f); return () => wake.delete(f); }, []); };

/* بطاقة وحدة بس، وللخطوة الجاية: التركيب أول، وبعدو الإشعارات */
export function Setup({ X }) {
  useWake(); const admin = X.W.S.me.role === 'admin';
  const card = (icon, title, text, act, key) => html`<section class="card setup">${I(icon)}<div class="nm grow"><h3>${title}</h3>${text}</div><div class="act">${act}<button type="button" class="lnk" onClick=${() => hide(key, 14)}>مو هلأ</button></div></section>`;
  if (IOS && !installed()) return hidden('ios') ? null : card('phone', 'ركّبو عالموبايل ليصير متل التطبيق', html`<ol class="steps"><li>اكبس زر المشاركة ${I('share')} بالمتصفّح.</li><li>اختار «إضافة إلى الشاشة الرئيسية» ${I('plus')}</li><li>افتحو من الأيقونة الجديدة وادخل بحسابك، ليوصلك إشعار بس يجهز ملف.</li></ol>`, null, 'ios');
  if (offer && !installed() && ANDROID && !hidden('app')) return card('phone', 'ركّبو عالموبايل ليصير متل التطبيق', html`<p>بيصير إلو أيقونة، وبيفتح بكبسة.</p>`, html`<button type="button" class="btn" onClick=${async () => { const o = offer; offer = null; o.prompt(); await o.userChoice; tell(); }}>ركّبو</button>`, 'app');
  if (canPush() && Notification.permission === 'default' && !hidden('push')) return card('bell', 'بدك نخبّرك لحالنا؟', html`<p>${admin ? 'منبعتلك إشعار لما أستاذ يكتب ملاحظات' + (X.W.S.excel ? '، أو يتصوّر درس وينطر تدقيقك.' : '.') : 'منبعتلك إشعار لما يجهز ملف أو تتعدّل ملاحظاتك' + (X.W.S.excel ? '، أو يتحدّد موعد تصويرك أو يتغيّر.' : '.')}</p>`, html`<button type="button" class="btn" onClick=${() => enable(X)}>شغّل الإشعارات</button>`, 'push');
  return null;
}
/* سطر صغير بآخر الصفحة: حالة الإشعارات على هالجهاز */
export function PushLine({ X }) {
  useWake(); if (X.demo || !canPush()) return null;
  const p = Notification.permission, on = p === 'granted' && !LS(OFF);
  return html`<p class="foot">${I('bell')}${p === 'denied' ? 'الإشعارات مسكّرة من إعدادات المتصفّح.' : on ? html`الإشعارات شغّالة على هالجهاز. <button type="button" class="lnk" onClick=${() => disable(X)}>وقّفها</button>` : html`الإشعارات واقفة على هالجهاز. <button type="button" class="lnk" onClick=${() => enable(X)}>شغّلها</button>`}</p>`;
}
export const badge = (n) => { try { if (navigator.setAppBadge) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch (e) { /* مو مدعوم */ } };
