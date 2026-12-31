/* الكتابة بالصوت: الأستاذ بيحكي، وكلامو بينكتب بصندوق الملاحظة، وبيصلّحو قبل ما يبعت.
   التحويل بيعملو المتصفّح نفسو (خدمة غوغل بكروم)، ببلاش. نحنا ما منسجّل ولا منحفظ أي صوت.
   آيفون: هالخدمة بتزبط أول مرة، وبعدها بتضل ساكتة بلا أي خطأ (WebKit 321436، من iOS 27)، فمندلّ الأستاذ على ميكروفون لوحة المفاتيح. */
import { html, useEffect, useRef, useState } from './lib.js';
import { I } from './ui.js';
import { IOS, PHONE, ANDROID } from './device.js';

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
/* ما في سوري عند غوغل (chromium: kWebSpeechSupportedLocales)، واللبناني أقرب لهجة إلو. التاني احتياط. fine: الميكروفون فتح عهالجهاز، يعني اللهجة معروفة */
const LANGS = ['ar-LB', 'ar-SA']; let lang = 0, fine = false;
/* كروم أندرويد قبل 158: بالسماع المتواصل بيعيد الجملة كل ما طوّلت كأنها جملة جديدة. هنيك منسمع جملة جملة، ومنرجع نفتح لحالنا */
const OLD = ANDROID && +((/Chrome\/(\d+)/.exec(navigator.userAgent) || [])[1] || 0) < 158;
const MAX = 2000, ASK = 45000, OPEN = 6000, IDLE = 20000, LAST = 2500;      // طول الملاحظة (متل السيرفر)، وكم ننطر: جواب الإذن، وليفتح الميكروفون، وعالسكوت، وعلى آخر كلمات بعد «إيقاف»

const TIP = {
  ios: 'في لوحة المفاتيح العربية، اضغط زر الميكروفون في الأسفل، ثم تكلّم. إن لم يظهر الزر، فافتح «الإعدادات»، ثم «عام»، ثم «لوحة المفاتيح»، وفعّل «تمكين الإملاء».',
  keys: 'اضغط داخل المربع، ثم اضغط زر الميكروفون في لوحة المفاتيح، وتكلّم.',
  web: 'هذا المتصفّح لا يدعم الكتابة بالصوت. افتح الموقع في «كروم».',
  none: PHONE ? 'تعذّرت الكتابة بالصوت على هذا الهاتف. اضغط داخل المربع، ثم اضغط زر الميكروفون في لوحة المفاتيح، وتكلّم.' : 'تعذّرت الكتابة بالصوت في هذا المتصفّح. افتح الموقع في «كروم».',
  ask: 'لتكتب بصوتك، اضغط الزر من جديد، ثم اسمح باستعمال الميكروفون.',
  denied: 'الميكروفون محظور لهذا الموقع. اسمح به من إعدادات المتصفّح' + (PHONE ? '، أو استعمل زر الميكروفون في لوحة المفاتيح.' : '، ثم أعد المحاولة.'),
  mic: 'تعذّر الوصول إلى الميكروفون. تأكد من ' + (PHONE ? 'أن تطبيقاً آخر لا يستعمله' : 'أنه موصول بالجهاز') + '، ثم أعد المحاولة.',
  net: 'تحتاج الكتابة بالصوت إلى الإنترنت. تأكد من الاتصال، ثم أعد المحاولة.',
  quiet: 'لم يُسمع أي كلام. اضغط الزر، ثم تكلّم قرب الميكروفون.',
  full: 'بلغت الملاحظة أقصى طول لها.'
};
const add = (a, b) => (!b ? a : !a || /\s$/.test(a) ? a + b : a + ' ' + b);
/* كل يلي انسمع بهالجولة، من أول وجديد مع كل خبر: فما بينكتب شي مرتين. وإذا جملة رجعت أطول، بتاخد محل القصيرة */
const heard = (list) => { const out = []; for (let i = 0; i < list.length; i++) { const t = list[i][0].transcript.trim(); if (!t) continue; if (out.length && t.startsWith(out[out.length - 1])) out.pop(); out.push(t); } return out.join(' '); };
const allowed = async () => { try { return (await navigator.permissions.query({ name: 'microphone' })).state; } catch (e) { return ''; } };

/* جلسة سماع وحدة. put: النص كامل كل ما تغيّر. state: wait عم يفتح الميكروفون، on عم يسمع، end عم يكمّل آخر كلمات، '' خلصت (ومعها ليش، إذا مو بكبسة الأستاذ).
   المتصفّح بيسكّر لحالو بعد كل سكتة: منرجع نفتح، لحد ما الأستاذ يوقّف أو يسكت كتير */
function listen(text, put, state) {
  let rec = null, tm = 0, base = text, cur = '', err = '', quiet = 0, again = 0, end = false, dead = false;
  const after = (ms, f) => { clearTimeout(tm); tm = setTimeout(f, ms); };
  const drop = () => { const r = rec; rec = null; if (!r) return; r.onstart = r.onaudiostart = r.onresult = r.onerror = r.onend = null; try { r.abort(); } catch (e) { /* كانت خالصة */ } };
  const quit = (why) => { if (dead) return; dead = true; clearTimeout(tm); drop(); state('', why || ''); };
  const stop = () => { if (dead || end) return; end = true; state('end'); after(LAST, () => quit()); try { rec.stop(); } catch (e) { quit(); } };
  const hush = () => { if (add(base, cur) === text) quit('quiet'); else stop(); };
  const next = () => { drop(); if (++lang < LANGS.length) go(); else { lang = 0; quit('none'); } };
  /* الميكروفون ما فتح: جهاز بلا خدمة غوغل، أو ما بيعرف اللهجة. كروم لحد 159 بيضل ساكت هون، بلا خطأ وبلا نهاية */
  const stuck = () => { if (!fine) next(); else if (again++) quit('none'); else { drop(); go(); } };
  function go() {
    err = ''; let r; try { r = rec = new SR(); } catch (e) { quit('none'); return; } r.lang = LANGS[lang]; r.continuous = !OLD; r.interimResults = true;
    r.onstart = () => { if (!end) after(OPEN, stuck); };
    r.onaudiostart = () => { fine = true; if (end) return; state('on'); after(IDLE, hush); };
    r.onresult = (e) => { const x = heard(e.results); if (!x) return; cur = x; quiet = again = 0; const t = add(base, cur); put(t.slice(0, MAX)); if (t.length > MAX) quit('full'); else if (!end) after(IDLE, hush); };
    r.onerror = (e) => { err = e.error; };
    r.onend = () => {
      clearTimeout(tm); quiet = cur ? 0 : quiet + 1; base = add(base, cur); cur = '';
      if (end || err === 'aborted' || document.hidden) quit(); else if (err === 'network') quit('net'); else if (err === 'language-not-supported') next();
      else if (err === 'audio-capture') { if (again++) quit('mic'); else after(700, go); }
      /* كروم بيقول «ممنوع» كمان إذا الخدمة مشغولة، أو إذا اللابتوب بلا ميكروفون. فمنسأل عن الإذن نفسو */
      else if (/not-allowed$/.test(err)) allowed().then((p) => { if (dead) return; if (p === 'denied') quit('denied'); else if (p === 'prompt') quit('ask'); else if (again++) quit(PHONE ? 'none' : 'mic'); else after(700, go); });
      else if (quiet > 1) quit(base === text ? 'quiet' : ''); else go();
    };
    after(ASK, () => quit('ask')); try { r.start(); } catch (e) { quit('none'); }      // أول مرة بيطلع سؤال الإذن، فمننطر جوابو
  }
  state('wait'); go(); return { stop, quit };
}

/* الصوت لصندوق الملاحظة المفتوح (box). D: مسودّات الأستاذ (useDrafts). off: شي انفتح فوق الصندوق.
   إذا انتقل لشريحة تانية وهو عم يحكي، آخر كلمات بتلحق صندوقها هي */
export function useTalk(D, box, off) {
  const [now, setNow] = useState({}), live = useRef(null), last = useRef(D), here = now.n === box ? now : {}; last.current = D;
  const stop = () => { if (live.current) live.current.stop(); }, quit = () => { if (live.current) live.current.quit(); };
  useEffect(() => stop, [box, off]); useEffect(() => { const f = () => { if (document.hidden) stop(); }; document.addEventListener('visibilitychange', f); return () => { document.removeEventListener('visibilitychange', f); quit(); }; }, []);
  useEffect(() => { const e = here.on && document.getElementById('note'); if (e) e.scrollTop = e.scrollHeight; });
  useEffect(() => { if (!D.list.length) setNow((o) => (o.any ? Object.assign({}, o, { any: false }) : o)); }, [!D.list.length]);      // انبعتت كلها: التنبيه لكل مرة بمرتها
  return {
    on: here.on || '', tip: TIP[here.tip] || '', said: !!here.said, any: !!now.any, quit,
    typed: () => { if (now.tip || now.said) setNow({ any: now.any }); },
    press() {
      if (here.on) { stop(); return; } quit(); const n = box, any = now.any;
      if (!SR || IOS) { setNow({ n, any, tip: IOS ? 'ios' : PHONE ? 'keys' : 'web' }); if (PHONE) document.getElementById('note').focus(); return; }
      let said = false; live.current = listen(D.text(n), (t) => { said = true; last.current.write(n, t); }, (on, tip) => setNow({ n, on, tip, said: said && !on, any: any || said }));
    }
  };
}
export const Mic = (M) => html`<button type="button" class=${'btn mic ' + (M.on ? 'rec' : 'gh')} disabled=${M.on === 'end'} onClick=${M.press}>${M.on ? html`<i></i>` : I('mic')}${{ wait: 'جارٍ تشغيل الميكروفون…', on: 'إيقاف', end: 'جارٍ إكمال النص…' }[M.on] || 'الكتابة بالصوت'}</button>`;
