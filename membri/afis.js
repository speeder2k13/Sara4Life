/* Afișul campaniei, desenat direct în pagină (canvas), ca să iasă la fel pe orice telefon și calculator.
   Șablonul e cel ales de Ionuț: /mnt/project-files/afise-modele/sursa/ (modelul „sablon”). Aici sunt aceleași măsuri, pe 1080 × 1528. */
const L = 1080, H = 1528, NEGRU = '#1a1a1a';
const url = f => new URL(`./afis/${f}`, import.meta.url).href;

/* contur: de unde încep animalele, din 20 în 20 de puncte (făcut de contur.py); pata albă le ocolește capetele */
export const POZE = [
  { id:'catei-pisoi', nume:'Doi căței și un pisoi', culoare:'turcoaz', contur:[1498,1167,1141,1122,1101,1069,1051,1044,1043,1037,1031,1027,1021,1019,1008,1004,1002,1007,1020,1042,1051,1065,1102,1113,1128,1138,1129,1124,1119,1117,1088,1053,1047,1054,1103,1082,1073,1066,1058,1040,1028,1028,1028,1034,1036,1044,1049,1055,1062,1069,1083,1096,1134,1158,1188] },
  { id:'caine-batran-pisica-neagra', nume:'Un câine bătrân și o pisică neagră', culoare:'galben', contur:[1511,1464,1447,1194,1162,1128,1106,1085,1054,1028,1014,1007,998,995,987,981,978,971,967,961,952,947,943,944,951,961,968,976,981,986,994,1012,1069,1084,1105,1126,1127,1124,1121,1115,1109,1075,1042,1021,1014,1016,1049,1174,1197,1231,1405,1443,1481,1515,1528] },
  { id:'caini-pisica-tigrata', nume:'Doi câini și o pisică tigrată', culoare:'albastru deschis', contur:[1164,1139,1115,1103,1090,1070,1060,1058,1052,1044,1039,1031,1025,1014,1008,1007,1011,1022,1028,1028,1031,1052,1104,1107,1119,1136,1145,1140,1135,1129,1089,1069,1069,1095,1169,1106,1093,1082,1075,1064,1049,1042,1040,1042,1043,1046,1054,1057,1065,1072,1085,1112,1138,1159,1190] },
  { id:'trei-pisici-aproape', nume:'Trei pisici, de aproape', culoare:'vișiniu', contur:[1428,1019,1017,1019,1028,1042,1056,1066,1061,1056,1049,1041,1021,979,952,946,949,1006,998,997,1001,1013,1031,1047,1050,1044,1038,1035,1021,978,950,944,946,985,1071,1107,1005,966,965,969,990,1024,1052,1057,1059,1064,1067,1069,1057,1040,1023,1011,1008,1009,1035] },
  { id:'trei-pisici', nume:'Trei pisici', culoare:'mov', contur:[1499,1448,1416,1394,1069,1064,1066,1075,1090,1105,1103,1103,1096,1086,1054,1010,1005,1007,1036,1106,1049,1039,1040,1051,1070,1088,1094,1092,1089,1084,1074,1033,1006,1004,1010,1064,1143,1141,1116,1026,986,984,991,1023,1064,1074,1081,1087,1086,1073,1060,1052,1050,1054,1502] }
];
/* text: negru pe culorile deschise, alb pe cele închise */
export const CULORI = [
  { id:'turcoaz', fond:'#0e8580', text:'#fff' }, { id:'galben', fond:'#f9b81f', text:NEGRU }, { id:'albastru deschis', fond:'#86cdf0', text:NEGRU }, { id:'vișiniu', fond:'#9c2350', text:'#fff' },
  { id:'mov', fond:'#6a3fa6', text:'#fff' }, { id:'portocaliu', fond:'#f08a00', text:NEGRU }, { id:'albastru', fond:'#2f3fe0', text:'#fff' }, { id:'verde', fond:'#2f6b3a', text:'#fff' }
];
/* stemele știute de aplicație, pentru toată echipa; cheia e numele localității, ca în cheie() */
const STEME = { slatina:url('stema-slatina.webp') };
/* „Primăria Municipiului Slatina”, „primaria slatina” și „Slatina” sunt aceeași primărie */
const DE_PRISOS = /^(primari[ae]i?|municipi(ul|ului|u)|mun|oras(ul|ului)?|comun[ae]i?|com|judet(ul|ului)?|jud|olt)$/;
export const cheie = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z]+/).filter(w => w && !DE_PRISOS.test(w)).join(' ');
export const stemaStiuta = s => STEME[cheie(s)] || '';

/* ---- fonturi și imagini ---- */
const FONTURI = [['AfisB', 'barlow', '600'], ['AfisB', 'barlow', '800'], ['AfisS', 'league-spartan', '100 900']];
let fonturi;
const incarcaFonturi = () => fonturi ||= Promise.all(FONTURI.flatMap(([fam, f, g]) => ['latin-ext', 'latin'].map(s => {
  const face = new FontFace(fam, `url(${url(`${f}-${s}-${g === '100 900' ? 'wght' : g}-normal.woff2`)})`, { weight:g, unicodeRange:s === 'latin' ? 'U+0-FF, U+2013-201E' : 'U+100-2AF, U+1E00-1EFF' });
  return face.load().then(x => document.fonts.add(x));
}))).catch(e => { fonturi = null; throw e; });
const imagini = new Map();
export function imagine(src) {
  if (!imagini.has(src)) {
    const p = new Promise((da, nu) => { const i = new Image(); i.onload = () => da(i); i.onerror = () => nu(new Error('imagine')); i.src = src; });
    p.catch(() => imagini.delete(src)); imagini.set(src, p);
  }
  return imagini.get(src);
}

/* ---- text ---- */
const font = (c, g, z, fam = 'AfisB') => { c.font = `${g} ${z}px ${fam}`; };
const lat = (c, t) => c.measureText(t).width;
/* rânduri de cel mult w; „egal” le face cam la fel de lungi, „cratima” lasă „Ana-Maria” să se rupă după liniuță */
function randuri(c, t, w, egal, cratima) {
  const cuv = (cratima ? t.replace(/-/g, '- ') : t).trim().split(/\s+/), rupe = m => { const r = []; let a = ''; for (const x of cuv) { const b = !a ? x : cratima && a.endsWith('-') ? a + x : a + ' ' + x; if (a && lat(c, b) > m) { r.push(a); a = x; } else a = b; } r.push(a); return r; };
  let r = rupe(w); if (!egal || r.length < 2) return r;
  let jos = w / r.length / 2, sus = w; while (sus - jos > 2) { const m = (jos + sus) / 2, q = rupe(m); if (q.length > r.length || q.some(x => lat(c, x) > m)) jos = m; else sus = m; }
  return rupe(sus);
}
/* cea mai mare literă, de la max în jos, cu care textul încape în w; cu h, are voie pe mai multe rânduri */
function incape(c, t, max, w, h = 0, inalt = 1, cratima = false) {
  for (let z = max; ; z -= 2) {
    font(c, 800, z); const r = h ? randuri(c, t, w, true, cratima) : [t];
    if (z <= 12 || r.every(x => lat(c, x) <= w + 1) && (!h || r.length * z * inalt <= h)) return { z, r, h:r.length * z * inalt, inalt };
  }
}
/* scrie rândurile începând de la marginea de sus y, ca într-o pagină web */
function scrie(c, r, x, y, z, inalt, { g = 800, al = 'left' } = {}) {
  font(c, g, z); c.textAlign = al; c.textBaseline = 'alphabetic';
  const m = c.measureText('A'), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent, l = z * inalt;
  r.forEach((t, i) => c.fillText(t, x, y + i * l + (l - a - d) / 2 + a));
  return y + r.length * l;
}
const cerc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 7); };
function dreptunghi(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function inCutie(c, i, x, y, w, h) { const a = i.naturalWidth || 1, b = i.naturalHeight || 1, k = Math.min(w / a, h / b); c.drawImage(i, x + (w - a * k) / 2, y + (h - b * k) / 2, a * k, b * k); }

/* ---- petele albe ---- */
const lin = P => P.slice(0, -1).map((p, i) => { const a = P[i - 1] || p, b = P[i + 1], n = P[i + 2] || b, k = .17, f = v => v.toFixed(1);
  return `C${f(p[0] + (b[0] - a[0]) * k)} ${f(p[1] + (b[1] - a[1]) * k)} ${f(b[0] - (n[0] - p[0]) * k)} ${f(b[1] - (n[1] - p[1]) * k)} ${f(b[0])} ${f(b[1])}`; }).join('');
const PATA_SUS = 'M508 0C606 2 660 34 680 104 692 146 686 190 700 230 726 312 806 366 898 365 974 364 1016 324 1080 308V0Z';
function pataJos(C) {
  const aer = x => { let m = 1e9; for (let q = x - 70; q <= x + 70; q += 20) m = Math.min(m, C[Math.max(0, Math.min(54, Math.round(q / 20)))]); return m; };
  const neted = x => { let s = 0, g = 0; for (let q = -120; q <= 120; q += 20) { const w = Math.exp(-q * q / 6500); s += w * aer(x + q); g += w; } return s / g; };
  const jos = x => Math.max(912, Math.min(1000, neted(x) - 26));
  const P = [[-40, 528], [60, 500], [200, 498], [340, 488], [470, 490], [575, 538], [640, 632], [654, 742], [634, 840]];
  const colt = Math.min(jos(540) - 14, jos(430) - 22, 945);
  for (const x of [540, 430, 320, 210, 100, 0, -40]) P.push([x, x === 540 ? colt : jos(Math.max(0, x))]);
  return `M${P[0].join(' ')}${lin(P)}Z`;
}

const REGULI = ['Nu hrăniți animalul cu 12 ore înainte de sterilizare', 'Aduceți-l în siguranță: cutie, cușcă, lesă sau ham', 'Femele peste 6 luni, care nu alăptează', 'Masculi de cel puțin 12 luni', 'Rasă comună: sterilizarea e obligatorie prin Legea 258/2013'];

/* d: { loc, data, orar, tel:[{ nr, nume }], primarie, stema (adresa imaginii sau gol), poza, culoare } */
/* cv: pânza pe care se desenează; previzualizarea folosește mereu aceeași pânză, fiindcă iPhone-ul are memorie puțină pentru ele */
export async function deseneaza(d, scara = 2, cv = document.createElement('canvas')) {
  const P = POZE.find(p => p.id === d.poza) || POZE[0], K = CULORI.find(k => k.id === d.culoare) || CULORI[0], stema = d.primarie && d.stema;
  const [, logo, smeura, sara, poza, st] = await Promise.all([incarcaFonturi(), imagine(url('logo.webp')), imagine(url('smeura.webp')), imagine(url('sara.webp')), imagine(url(P.id + '.webp')), stema ? imagine(stema) : null]);
  cv.width = L * scara; cv.height = H * scara;
  const c = cv.getContext('2d', { alpha:false }); c.scale(scara, scara); c.imageSmoothingQuality = 'high';
  c.fillStyle = K.fond; c.fillRect(0, 0, L, H);
  c.fillStyle = '#fff'; c.fill(new Path2D(PATA_SUS)); c.fill(new Path2D(pataJos(P.contur)));
  c.drawImage(logo, 738, 4, 316, 316);

  /* stânga sus: primăria, stema lângă Smeura, textul dedesubt; fără stemă, Smeura rămâne singură, pe mijloc */
  c.fillStyle = K.text; let y = 34;
  if (d.primarie) { const f = incape(c, d.primarie, 34, 432, 76, 1.1); y = scrie(c, f.r, 252, y, f.z, 1.1, { al:'center' }) + 12; }
  const s = !d.primarie ? 196 : st ? 132 : 156, xs = st ? 252 + 10 : 252 - s / 2;
  if (st) { c.fillStyle = '#fff'; dreptunghi(c, 252 - 10 - s, y, s, s, 16); c.fill(); inCutie(c, st, 252 - 10 - s + 6, y + 6, s - 12, s - 12); }
  c.fillStyle = '#fff'; cerc(c, xs + s / 2, y + s / 2, s / 2); c.fill(); c.drawImage(smeura, xs, y, s, s);
  c.fillStyle = K.text; scrie(c, ['Smeura – Sterilizări gratuite'], 252, y + s + 12, 31, 1.14, { al:'center' });

  /* titlul, literă cu literă: spațierea strânsă din canvas nu merge pe toate iPhone-urile */
  const T = 'STERILIZĂRI GRATUITE'; font(c, 800, 102, 'AfisS'); c.textAlign = 'left';
  { const m = c.measureText('A'), a = m.fontBoundingBoxAscent, b = m.fontBoundingBoxDescent; [...T].forEach((l, i) => c.fillText(l, 56 + lat(c, T.slice(0, i + 1)) - lat(c, l) - 4.5 * i, 388 + (102 - a - b) / 2 + a)); }

  /* datele campaniei, pe pata albă */
  c.fillStyle = NEGRU; const minim = d.orar ? 64 : 72, X = 184;
  y = scrie(c, ['Câini și pisici, cu sau fără stăpân'], 56, d.orar ? 528 : 560, 33, 1) + 12;
  const rand = (et, h, fa) => { const r = Math.max(minim, h); scrie(c, [et], 56, y + (r - 32) / 2, 32, 1); fa(y + (r - h) / 2); y += r; };
  const loc = incape(c, d.loc, 96, 420, 100, .95); rand('Unde', loc.h, t => scrie(c, loc.r, X, t, loc.z, .95));
  const cand = incape(c, d.data, 96, 420); rand('Când', cand.h, t => scrie(c, cand.r, X, t, cand.z, 1));
  if (d.orar) { const f = incape(c, 'Programări: ' + d.orar, 32, 540); y = scrie(c, f.r, 56, y + 4, f.z, 1) + 5; }
  const tel = d.tel, n = tel.length;
  if (n === 1) {
    const a = incape(c, tel[0].nr, 90, 400), b = tel[0].nume ? incape(c, tel[0].nume, 38, 400, 60, 1.02, true) : null;
    rand('Telefon', a.h + (b ? b.h + 4 : 0), t => { t = scrie(c, a.r, X, t, a.z, 1); if (b) scrie(c, b.r, X, t + 4, b.z, 1.02); });
  } else if (n) {
    const m = n > 2 ? 44 : 59, zn = Math.min(...tel.map(t => incape(c, t.nr, m, 248).z)), nume = tel.map(t => t.nume ? incape(c, t.nume, Math.round(m * .68), 138, m * 1.02, .96, true) : null), zm = Math.min(...nume.filter(Boolean).map(f => f.z));
    const linii = tel.map((t, i) => { font(c, 800, zm); const r = nume[i] ? randuri(c, t.nume, 138, true, true) : []; font(c, 800, zn); return { nr:t.nr, w:lat(c, t.nr), r, h:Math.max(zn, r.length * zm * .96) }; });
    rand('Telefon', linii.reduce((s, l) => s + l.h, 0), t => linii.forEach(l => { scrie(c, [l.nr], X, t + (l.h - zn) / 2, zn, 1); scrie(c, l.r, X + l.w + 14, t + (l.h - l.r.length * zm * .96) / 2, zm, .96); t += l.h; }));
  }

  /* regulile, în dreapta */
  c.fillStyle = K.text; y = 494;
  for (const r of REGULI) { y += 9; cerc(c, 674, y + 18, 6); c.fill(); font(c, 600, 29); y = scrie(c, randuri(c, r, 358), 694, y, 29, 1.14, { g:600 }); }

  /* animalele, apoi Sara */
  const k = Math.min(L / poza.naturalWidth, 630 / poza.naturalHeight), pw = poza.naturalWidth * k, ph = poza.naturalHeight * k; c.drawImage(poza, (L - pw) / 2, H - ph, pw, ph);
  c.fillStyle = '#fff'; cerc(c, 956, 1411, 70); c.fill(); c.save(); cerc(c, 956, 1411, 64); c.clip(); c.drawImage(sara, 892, 1347, 128, 128); c.restore();
  c.fillStyle = '#fff'; dreptunghi(c, 848, 1469, 216, 41, 20); c.fill(); c.fillStyle = NEGRU; scrie(c, ['În memoria Sarei'], 956, 1477, 24, 1, { al:'center' });
  return cv;
}

export const jpg = cv => new Promise((da, nu) => cv.toBlob(b => b ? da(b) : nu(new Error('jpg')), 'image/jpeg', .92));
/* PDF cu o singură pagină A4, umplută de afiș */
export async function pdf(cv) {
  const img = new Uint8Array(await (await jpg(cv)).arrayBuffer()), e = new TextEncoder(), buc = [], loc = []; let n = 0;
  const pune = x => { const b = typeof x === 'string' ? e.encode(x) : x; buc.push(b); n += b.length; }, ob = (i, ...x) => { loc[i] = n; pune(`${i} 0 obj\n`); x.forEach(pune); pune('\nendobj\n'); };
  const desen = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
  pune('%PDF-1.4\n');
  ob(1, '<</Type/Catalog/Pages 2 0 R>>'); ob(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>');
  ob(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>');
  ob(4, `<</Length ${desen.length}>>stream\n${desen}\nendstream`);
  ob(5, `<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>stream\n`, img, '\nendstream');
  const x = n; pune(`xref\n0 6\n0000000000 65535 f \n${loc.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(buc, { type:'application/pdf' });
}
/* o poză aleasă de pe telefon, micșorată cât să poată fi ținută minte */
export async function stemaDinFisier(f) {
  const u = URL.createObjectURL(f);
  try {
    const i = await new Promise((da, nu) => { const i = new Image(); i.onload = () => da(i); i.onerror = () => nu(new Error('imagine')); i.src = u; });
    const a = i.naturalWidth || 400, b = i.naturalHeight || 400, k = 400 / Math.max(a, b), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(a * k)); cv.height = Math.max(1, Math.round(b * k));
    const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(i, 0, 0, cv.width, cv.height); return cv.toDataURL('image/png');
  } finally { URL.revokeObjectURL(u); }
}
