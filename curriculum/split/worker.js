/* التقسيم نفسو، على جهاز المستخدم بس: qpdf (رخصة Apache 2.0) محوّل للمتصفّح، من @neslinesli93/qpdf-wasm 0.3.1 (رخصة ISC).
   الملف بينحط بالذاكرة مرة وحدة وكل الأوامر بتقرا منو. وفوق 900 MB بينقرا من القرص مباشرة (أبطأ). وما في ولا طلب للإنترنت. */
let out = [], err = [], mem = null;
console.log = (t) => out.push(String(t)); console.error = (t) => err.push(String(t));      // البرنامج بيكتب عالكونسول بس، فمنلقط كلامو من هون
importScripts('qpdf.js');
const start = () => Module({ locateFile: () => 'qpdf.wasm' });
async function run(file, args, name) {                       // كل أمر بنسخة جديدة من البرنامج: الذاكرة بتفضى بعد كل قطعة
  out = []; err = []; const q = await start(); q.FS.mkdir('/in'); if (mem) q.FS.writeFile('/in/a.pdf', mem, { canOwn: true }); else q.FS.mount(q.WORKERFS, { blobs: [{ name: 'a.pdf', data: file }] }, '/in');
  let code; try { code = q.callMain(args); } catch (e) { code = e && e.status != null ? e.status : 2; if (code === 2 && !err.length) err.push(String(e)); }
  if (code !== 0 && code !== 3) throw new Error(err.join('\n') || 'qpdf ' + code);                                            // 3: تحذيرات بس، والملف طلع
  return name ? q.FS.readFile(name) : out.join('\n');
}
const cut = (file, a, b) => run(file, ['/in/a.pdf', '--pages', '.', `${a}-${b}`, '--', '/out.pdf'], '/out.pdf');
onmessage = async ({ data: { file, max } }) => {
  try {
    if (file.size < 9e8) mem = new Uint8Array(await file.arrayBuffer());
    const n = parseInt((await run(file, ['--show-npages', '/in/a.pdf'])).trim(), 10); if (!(n > 0)) throw new Error('npages');
    postMessage({ t: 'pages', n }); if (file.size <= max) { postMessage({ t: 'small' }); return; }
    let a = 1, per = file.size / n;                          // متوسّط حجم الصفحة، وبيتصحّح مع كل قطعة
    while (a <= n) {
      let k = Math.max(1, Math.min(n - a + 1, Math.floor(max * .96 / per))), best = null;
      for (let i = 0; i < 6; i++) {
        const u = await cut(file, a, a + k - 1), s = u.length; per = s / k;
        if (s <= max) { if (!best || k > best.k) best = { u, k }; if (a + k - 1 >= n || s > max * .82) break; const m = Math.min(n - a + 1, Math.max(k + 1, Math.floor(max * .96 / per))); if (m <= k) break; k = m; } else { if (best) break; if (k === 1) { best = { u, k, big: true }; break; } k = Math.max(1, Math.min(k - 1, Math.floor(max * .94 / per))); }
      }
      const buf = best.u.buffer.slice(best.u.byteOffset, best.u.byteOffset + best.u.length), from = a; a += best.k; per = best.u.length / best.k; best.u = null;
      postMessage({ t: 'piece', from, to: a - 1, n, buf, big: !!best.big }, [buf]);
    }
    postMessage({ t: 'done' });
  } catch (e) { postMessage({ t: 'error', m: String((e && e.message) || e) }); }
};
