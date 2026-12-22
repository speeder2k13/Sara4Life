// Scrie un fișier Excel simplu (o foaie), fără biblioteci externe.
const enc = new TextEncoder(), H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const T = Array.from({ length:256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const x = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const col = i => String.fromCharCode(65 + i);
function zip(files) {
  const out = [], dir = []; let at = 0;
  for (const [name, text] of files) {
    const n = enc.encode(name), d = enc.encode(text), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), k = crc(d);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(12, 33, true); h.setUint32(14, k, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(14, 33, true); c.setUint32(16, k, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, at, true);
    out.push(h, n, d); dir.push(c, n); at += 30 + n.length + d.length;
  }
  const size = dir.reduce((s, p) => s + p.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return new Blob([...out, ...dir, e], { type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
// stil(rând, coloană) dă unul dintre numele de mai jos
const STIL = { '':0, titlu:1, cap:2, cNegru:3, sNegru:4, cRosu:5, sRosu:6, cTaiat:7, sTaiat:8, sIncadrat:9 };
export function xlsx(rows, stil) {
  const w = [6, 26, 9, 8, 8, 20, 17, 16, 40, 13, 9, 12], ult = rows.length;
  const sheet = `${H}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((v, i) => `<col min="${i + 1}" max="${i + 1}" width="${v}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r, i) => `<row r="${i + 1}">${r.map((v, j) => { const s = STIL[stil(i, j)] || 0; return typeof v === 'number' ? `<c r="${col(j)}${i + 1}" s="${s}"><v>${v}</v></c>` : `<c r="${col(j)}${i + 1}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`; }).join('')}</row>`).join('')}</sheetData><printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.4" bottom="0.5" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/><headerFooter><oddFooter>&amp;CPagina &amp;P din &amp;N</oddFooter></headerFooter></worksheet>`;
  const f = (e, c) => `<font>${e}<sz val="11"/><color rgb="FF${c}"/><name val="Calibri"/></font>`, b = ['left', 'right', 'top', 'bottom'], gros = b.map(s => `<${s} style="medium"><color rgb="FF000000"/></${s}>`).join(''), subtire = b.map(s => `<${s} style="thin"><color rgb="FF999999"/></${s}>`).join('');
  const xf = (font, h, bord = 1) => `<xf numFmtId="0" fontId="${font}" fillId="0" borderId="${bord}" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="${h}" vertical="center" wrapText="1"/></xf>`;
  const styles = `${H}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="4">${f('', '000000')}${f('<b/>', '000000')}${f('<b/>', 'C00000')}${f('<strike/>', '777777')}</fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border>${subtire}<diagonal/></border><border>${gros}<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>${xf(1, 'center')}${xf(0, 'center')}${xf(0, 'left')}${xf(2, 'center')}${xf(2, 'left')}${xf(3, 'center')}${xf(3, 'left')}${xf(1, 'left', 2)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const O = 'http://schemas.openxmlformats.org/officeDocument/2006', P = 'http://schemas.openxmlformats.org/package/2006', M = 'application/vnd.openxmlformats-officedocument.spreadsheetml';
  return zip([
    ['[Content_Types].xml', `${H}<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${M}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${M}.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${M}.styles+xml"/></Types>`],
    ['_rels/.rels', `${H}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${O}/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${H}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${O}/relationships"><sheets><sheet name="Inscrieri" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm.Print_Area" localSheetId="0">Inscrieri!$A$1:$I$${ult}</definedName><definedName name="_xlnm.Print_Titles" localSheetId="0">Inscrieri!$4:$4</definedName></definedNames></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${H}<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${O}/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${O}/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/worksheets/sheet1.xml', sheet], ['xl/styles.xml', styles]]);
}
