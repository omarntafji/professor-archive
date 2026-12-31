/* الحكي مع السيرفر: الدخول، تجديد الجلسة، ونداء التوابع. كل تابع بيرجّع حالة الموقع الجديدة، فكل كبسة طلب واحد */
import { API, KEY, DOMAIN } from './config.js';

const LS = 'pt-session'; let mem = null;
const read = () => { try { return JSON.parse(localStorage.getItem(LS)) || null; } catch (e) { return mem; } };
const save = (s) => { mem = s; try { if (s) localStorage.setItem(LS, JSON.stringify(s)); else localStorage.removeItem(LS); } catch (e) { /* التخزين ممنوع: الجلسة بتضل لحد ما تتسكّر الصفحة */ } };
const err = (code, more) => Object.assign(new Error(code), { code }, more);

async function ask(path, { body, token, ms = 25000 } = {}) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), ms); let r;
  try { r = await fetch(API + path, { method: 'POST', headers: Object.assign({ apikey: KEY, 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: JSON.stringify(body || {}), signal: stop.signal, cache: 'no-store' }); }
  catch (e) { throw err('net'); } finally { clearTimeout(t); }
  let j = null; try { j = await r.json(); } catch (e) { /* جواب فاضي */ }
  if (r.ok) return j; throw err(r.status >= 500 ? 'server' : 'refused', { status: r.status, body: j || {} });
}
const keepSession = (j) => { const s = { a: j.access_token, r: j.refresh_token, x: Date.now() + (j.expires_in || 3600) * 1000 }; save(s); return s; };

/* تجديد الجلسة: مرة وحدة بس، حتى لو الموقع مفتوح بأكتر من نافذة */
let going = null;
const locked = (f) => (navigator.locks ? navigator.locks.request('pt-session', f) : f());
function renew(old) {
  return going || (going = locked(async () => {
    const s = read(); if (!s) throw err('auth'); if (s.a !== old && s.x - Date.now() > 30000) return s;
    try { return keepSession(await ask('/auth/v1/token?grant_type=refresh_token', { body: { refresh_token: s.r } })); }
    catch (e) { if (e.code === 'refused') { save(null); throw err('auth'); } throw e; }
  }).finally(() => { going = null; }));
}
async function withToken(f) {
  let s = read(); if (!s) throw err('auth'); if (s.x - Date.now() < 60000) s = await renew(s.a);
  try { return await f(s.a); } catch (e) { if (e.status !== 401) throw e; s = await renew(s.a); return f(s.a); }
}
/* أخطاء السيرفر: التابع بيرمي كلمة وحدة (off, open-notes, taken…) والموقع بيترجمها */
const word = (e) => { const m = e.body && (e.body.message || e.body.error || e.body.msg); return e.code === 'refused' && /^[a-z-]{2,20}$/.test(m || '') ? err(m) : e; };

/* النسخ من واتساب أحياناً بيجيب معو علامات اتجاه ما بتبيّن: بتنشال من الطرفين متل الفراغ */
const bare = (s) => s.replace(/^[\s\u200b-\u200f\u202a-\u202e\u2060-\u2069]+|[\s\u200b-\u200f\u202a-\u202e\u2060-\u2069]+$/g, '');
const VIA = { person_new: 1, person_password: 1, setup: 1, device_hello: 1 };
export const live = {
  kind: 'live', has: () => !!read(),
  async login(u, p) {
    try { keepSession(await ask('/auth/v1/token?grant_type=password', { body: { email: bare(u).toLowerCase() + '@' + DOMAIN, password: bare(p) } })); }
    catch (e) { throw e.code === 'refused' ? err(e.status === 429 ? 'slow' : 'wrong') : e; }
  },
  async logout() { const s = read(); save(null); if (s) try { await ask('/auth/v1/logout?scope=local', { token: s.a, ms: 6000 }); } catch (e) { /* خرج من هالجهاز، وهاد المهم */ } },
  async call(name, args) {
    try { return await withToken((t) => (VIA[name] ? ask('/functions/v1/office', { body: Object.assign({ op: name }, args), token: t, ms: 40000 }) : ask('/rest/v1/rpc/' + name, { body: args, token: t, ms: name === 'pic_put' ? 90000 : 25000 }))); }
    catch (e) { throw word(e); }
  },
  async setup(args) { try { return await ask('/functions/v1/office', { body: Object.assign({ op: 'setup' }, args), ms: 40000 }); } catch (e) { throw word(e); } }
};
