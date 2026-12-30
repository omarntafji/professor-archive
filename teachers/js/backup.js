/* نسخة من كل شي بملف إكسل: صفحات بتنقرا بالعين، وصفحة أخيرة خام لنرجّع منها كل شي إذا صار شي.
   الإكسل ملف مضغوط جواتو XML: منكتبو هون مباشرة بلا أي مكتبة. */
import { STN } from './model.js';
import { API } from './config.js';

const enc = new TextEncoder(), CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
export function zip(files) {
  const out = [], dir = []; let at = 0; const num = (v, n) => { const b = new Uint8Array(n); for (let i = 0; i < n; i++) b[i] = (v >>> (8 * i)) & 255; return b; }, push = (a, ...x) => x.forEach((b) => { a.push(b); if (a === out) at += b.length; });
  for (const [name, text] of files) {
    const n = enc.encode(name), d = enc.encode(text), c = crc(d), meta = [num(20, 2), num(0x800, 2), num(0, 2), num(0, 2), num(0x5921, 2), num(c, 4), num(d.length, 4), num(d.length, 4), num(n.length, 2), num(0, 2)], pos = at;
    push(out, num(0x04034b50, 4), ...meta, n, d);
    push(dir, num(0x02014b50, 4), num(20, 2), ...meta, num(0, 2), num(0, 2), num(0, 2), num(0, 4), num(pos, 4), n);
  }
  const size = dir.reduce((a, b) => a + b.length, 0), start = at;
  return new Blob([...out, ...dir, num(0x06054b50, 4), num(0, 2), num(0, 2), num(files.length, 2), num(files.length, 2), num(size, 4), num(start, 4), num(0, 2)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const X = (s) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const col = (i) => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + (i % 26));
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
function sheet([, wide, rows]) {
  const cell = (v, r, c) => (typeof v === 'number' ? `<c r="${col(c)}${r}"><v>${v}</v></c>` : v === '' || v == null ? '' : `<c r="${col(c)}${r}" t="inlineStr"${r === 1 ? ' s="1"' : ''}><is><t xml:space="preserve">${X(v)}</t></is></c>`);
  return `${HEAD}<worksheet ${NS}><sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${wide.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r, i) => `<row r="${i + 1}">${r.map((v, c) => cell(v, i + 1, c)).join('')}</row>`).join('')}</sheetData></worksheet>`;
}
export function xlsx(sheets) {
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/';
  return zip([
    ['[Content_Types].xml', `${HEAD}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${HEAD}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${HEAD}<workbook ${NS} xmlns:r="${R}"><sheets>${sheets.map((s, i) => `<sheet name="${X(s[0])}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${HEAD}<Relationships xmlns="${P}relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${HEAD}<styleSheet ${NS}><fonts count="2"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><name val="Arial"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0" fillId="0" borderId="0" xfId="0"/><xf fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>`],
    ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheet(s)])
  ]);
}
export function sheetsOf(W) {
  const S = W.S, name = (t) => (W.P[t] ? W.P[t].name : ''), L = (id) => W.LES[id] || { t: id, s: { n: '', g: '' } }, D = (d) => (d ? d.slice(0, 10) : ''), raw = JSON.stringify({ at: W.TODAY, state: S }), cut = []; for (let i = 0; i < raw.length; i += 30000) cut.push([raw.slice(i, i + 30000)]);
  const rows = []; S.people.forEach((p) => W.idsOf(p).forEach((id) => W.SUB[id].l.forEach((l) => { const k = p.id + '|' + l.id, w = S.work.find((x) => x.t === p.id && x.l === l.id); if (w || W.notesOf(k).length) { const g = W.where(k); rows.push([p.name, l.s.n, l.s.g, l.t, l.id, g.s === 4 ? STN[4] : STN[g.s] + ': ' + g.t, D(W.okOf(k)), ['لم يُصوَّر', 'جزء منه', 'كاملاً'][W.filmOf(k)], ['', 'مدقّق', 'إعادة تصوير'][W.revOf(k)], W.whyOf(k)]); } })));
  return [
    ['الحسابات', [26, 22, 12, 26, 20, 18, 16], [['الأستاذ', 'اسم المستخدم', 'الحساب', 'المادة', 'الصف', 'الموعد النهائي', 'معرّف المادة'], ...S.people.flatMap((p) => (p.subjects.length ? p.subjects : [{}]).map((s) => [p.name, p.username, p.on === false ? 'موقوف' : 'مفعّل', (W.SUB[s.s] || {}).n || '', (W.SUB[s.s] || {}).g || '', D(s.due), s.s || '']))]],
    ['الدروس', [26, 24, 18, 46, 18, 34, 16, 14, 18, 40], [['الأستاذ', 'المادة', 'الصف', 'الدرس', 'معرّف الدرس', 'المرحلة', 'تاريخ الاعتماد', 'التصوير', 'التدقيق', 'سبب الإعادة'], ...rows]],
    ['الملاحظات', [26, 24, 46, 18, 12, 70, 14, 14, 40], [['الأستاذ', 'المادة', 'الدرس', 'معرّف الدرس', 'الشريحة', 'الملاحظة', 'تاريخها', 'تاريخ التعديل', 'روابط الصور'], ...S.notes.map((n) => [name(n.t), L(n.l).s.n, L(n.l).t, n.l, n.n || 'العرض كاملاً', n.x, D(n.at), D(n.fixed), (n.p || []).map((id) => API + '/functions/v1/office?pic=' + id).join('\n')])]],
    ['المواعيد', [14, 9, 9, 26, 12, 14], [['اليوم', 'من', 'إلى', 'الأستاذ', 'الاستديو', 'الحضور'], ...W.ses.map((x) => [x.d, x.a || '', x.b || '', name(x.t), x.r || '', x.came === false ? 'اعتذر' : ''])]],
    ['التصوير', [14, 26, 24, 18, 46, 18, 16], [['اليوم', 'الأستاذ', 'المادة', 'الصف', 'الدرس', 'معرّف الدرس', 'عدد الفيديوهات'], ...(S.films || []).map((x) => [x.d, name(x.t), x.l ? L(x.l).s.n : '', x.l ? L(x.l).s.g : '', x.l ? L(x.l).t : x.x ? 'لم يُعرف درسه' : 'من خارج دروس الموقع', x.l || '', x.v])]],
    ['للاسترجاع', [60], [['هذه الصفحة لكلود، ومنها تُستعاد البيانات كما كانت. لا تعدّلها.'], ...cut]]
  ];
}
export function backup(X) {
  const W = X.everything();      // المخفي كمان بينزل بالنسخة
  const a = document.createElement('a'), u = URL.createObjectURL(xlsx(sheetsOf(W))); a.href = u; a.download = 'نسخة احتياطية لموقع التصوير ' + W.TODAY + '.xlsx'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
