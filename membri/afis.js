/* Afișul campaniei, desenat direct în pagină (canvas), ca să iasă la fel pe orice telefon și calculator.
   Șablonul e cel ales de Ionuț: /mnt/project-files/afise-modele/sursa/ (modelul „sablon”). Aici sunt aceleași măsuri, pe 1080 × 1528. */
import { POZE, CULORI } from './afis/modele.js?v=3';
export { POZE, CULORI };

const L = 1080, H = 1528, NEGRU = '#1a1a1a';
const url = f => new URL(`./afis/${f}`, import.meta.url).href;

/* stemele știute de aplicație, pentru toată echipa; cheia e numele localității, ca în cheie() */
const STEME = { slatina:url('stema-slatina.webp') };
/* orașele și comunele din Olt care au stema în afis/steme/ (fundal transparent, cel mult 260 de puncte); o stemă nouă = imaginea acolo și numele aici */
for (const n of 'bals|balteni|barasti|barza|bobicesti|brastavatu|bucinisu|carlogani|cezieni|colonesti|corbu|crampoia|curtisoara|deveselu|dobrosloveni|dobroteasa|dobrun|draghiceni|fagetelu|falcoiu|farcasele|ganeasa|ghimpeteni|gostavatu|grojdibodu|ianca|izbiceni|oboga|oporelu|piatra|plesoiu|potcoava|scornicesti|slatioara|teslui|valeni|verguleasa|visina|visina-noua|vitomiresti'.split('|')) STEME[n.replace(/-/g, ' ')] = url(`steme/${n}.webp`);
/* primăriile care folosesc pe site-ul lor stema județului Olt, ca Oporelu */
for (const n of 'brancoveni|brebeni|coteana|cungrea|ipotesti|parscoveni|perieti|poboru|priseaca|schitu|soparlita|strejesti|tatulesti|valea mare|vulturesti'.split('|')) STEME[n] = STEME.oporelu;
/* lista de la câmpul „Primăria”: întâi cele două evidențiate, apoi cele aflate la cel mult 20 km de Slatina sau de Oporelu (plus Balș și Potcoava, 23 km), apoi restul județului */
const primarii = (comune, orase) => [...comune.split('|').map(n => [n, 'Comunei ']), ...orase.split('|').map(n => [n, n === 'Caracal' ? 'Municipiului ' : 'Orașului '])].sort((a, b) => a[0].localeCompare(b[0], 'ro')).map(([n, fel]) => `Primăria ${fel}${n}`);
export const PRIMARII = {
  sus:['Primăria Municipiului Slatina', 'Primăria Comunei Oporelu'],
  aproape:primarii('Bălteni|Bobicești|Brâncoveni|Brebeni|Cârlogani|Coteana|Cungrea|Curtișoara|Găneasa|Grădinari|Ipotești|Milcov|Pârșcoveni|Perieți|Pleșoiu|Poboru|Priseaca|Schitu|Slătioara|Strejești|Șopârlița|Tătulești|Teslui|Valea Mare|Verguleasa|Vulturești', 'Balș|Piatra-Olt|Potcoava|Scornicești'),
  rest:primarii('Baldovinești|Băbiciu|Bărăști|Bârza|Brastavățu|Bucinișu|Călui|Cezieni|Cilieni|Colonești|Corbu|Crâmpoia|Dăneasa|Deveselu|Dobrețu|Dobrosloveni|Dobroteasa|Dobrun|Drăghiceni|Făgețelu|Fălcoiu|Fărcașele|Găvănești|Gârcov|Ghimpețeni|Giuvărăști|Gostavățu|Grădinile|Grojdibodu|Gura Padinii|Ianca|Iancu Jianu|Icoana|Izbiceni|Izvoarele|Leleasca|Mărunței|Mihăești|Morunglav|Movileni|Nicolae Titulescu|Obârșia|Oboga|Optași-Măgura|Orlea|Osica de Jos|Osica de Sus|Radomirești|Redea|Rotunda|Rusănești|Sâmburești|Sârbii-Măgura|Scărișoara|Seaca|Spineni|Sprâncenata|Stoenești|Stoicănești|Studina|Șerbănești|Ștefan cel Mare|Tia Mare|Topana|Traian|Tufeni|Urzica|Vădastra|Vădăstrița|Văleni|Vâlcele|Vișina|Vișina Nouă|Vitomirești|Vlădila|Voineasa|Vulpeni', 'Caracal|Corabia|Drăgănești-Olt')
};
/* „Primăria Municipiului Slatina”, „primaria slatina” și „Slatina” sunt aceeași primărie */
const DE_PRISOS = /^(primari[ae]i?|municipi(ul|ului|u)|mun|oras(ul|ului)?|comun[ae]i?|com|judet(ul|ului)?|jud|olt)$/;
export const cheie = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z]+/).filter(w => w && !DE_PRISOS.test(w)).join(' ');
export const stemaStiuta = s => STEME[cheie(s)] || '';

/* ---- culori: textul trebuie să se citească pe orice degrade, și pe cele alese de om ---- */
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const spre = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const lumina = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lumina(a), y = lumina(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
/* cel mai slab contrast al textului de-a lungul degradeului */
export const celMaiSlab = (sus, jos, text) => { const a = rgb(sus), b = rgb(jos), t = rgb(text); let m = 99; for (let i = 0; i <= 20; i++) m = Math.min(m, contrast(spre(a, b, i / 20), t)); return m; };
const CITET = 4.5, ALB = [255, 255, 255];
/* întâi fiecare capăt, atât cât are nevoie; apoi amândouă, dacă mijlocul degradeului tot nu ajunge */
function potriveste(a, b, text, catre) {
  const t = rgb(text), nevoie = c => { let k = 0; while (k < 1 && contrast(spre(c, catre, k).map(Math.round), t) < CITET + .05) k += .02; return Math.min(k, 1); };
  let x = nevoie(a), y = nevoie(b); const fa = () => [hex(spre(a, catre, x)), hex(spre(b, catre, y))];
  while (celMaiSlab(...fa(), text) < CITET && (x < 1 || y < 1)) { x = Math.min(1, x + .02); y = Math.min(1, y + .02); }
  const [sus, jos] = fa(); return { sus, jos, text, cost:x + y };
}
export const PROPRIU = /^(#[0-9a-f]{6})-(#[0-9a-f]{6})$/i;
/* id: o culoare din listă sau „#aabbcc-#ddeeff”, alese de om. Culorile se închid ori se deschid doar cât să se citească textul (schimbat). */
export function culori(id) {
  const m = PROPRIU.exec(id || ''), k = m ? { id, nume:'Culorile tale', sus:m[1].toLowerCase(), jos:m[2].toLowerCase() } : CULORI.find(k => k.id === id) || CULORI[0];
  if (k.text) return k;
  const a = rgb(k.sus), b = rgb(k.jos), inchis = potriveste(a, b, '#ffffff', [0, 0, 0]), deschis = potriveste(a, b, NEGRU, ALB), p = inchis.cost <= deschis.cost ? inchis : deschis;
  /* data și simbolurile de pe pata albă: capătul mai colorat, închis cât să se vadă bine pe alb */
  const viu = c => Math.max(...c) - Math.min(...c); let ac = viu(a) > viu(b) + 40 ? a : b; while (contrast(ac, ALB) < 5) ac = spre(ac, [0, 0, 0], .04);
  return { id:k.id, nume:k.nume, sus:p.sus, jos:p.jos, text:p.text, accent:k.accent || hex(ac), schimbat:p.cost > 0 && p.text };
}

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
/* se continuă cu o fâșie subțire până în stânga, ca umbra să treacă pe deasupra primăriei */
const PATA_SUS = 'M-60-60V9C120 9 300 3 440 5 590 7 648 34 666 98 678 144 670 184 684 224 710 302 790 350 876 348 952 346 1008 308 1080 292V-60Z';
function pataJos(C, sus = 0) {
  const aer = x => { let m = 1e9; for (let q = x - 70; q <= x + 70; q += 20) m = Math.min(m, C[Math.max(0, Math.min(54, Math.round(q / 20)))]); return m; };
  const neted = x => { let s = 0, g = 0; for (let q = -120; q <= 120; q += 20) { const w = Math.exp(-q * q / 6500); s += w * aer(x + q); g += w; } return s / g; };
  const jos = x => Math.max(950, Math.min(1010, neted(x) - 26)), colt = Math.min(jos(530) - 10, jos(420) - 12, 956);
  const P = [[-40, 556 - sus], [60, 534 - sus], [200, 528 - sus * 1.3], [340, 522 - sus], [474, 525 - sus * .4], [580, 560], [642, 640], [656, 752], [640, 864]];
  for (const x of [556, 430, 310, 200, 100, 0, -40]) P.push([x, x === 556 ? colt : jos(Math.max(0, x))]);
  return `M${P[0].join(' ')}${lin(P)}Z`;
}

/* umbră moale din contururi transparente, fără filtre, ca să iasă la fel pe orice telefon */
function umbra(c, p, dy = 12, k = 1) { c.save(); c.translate(0, dy); c.strokeStyle = 'rgba(0,0,0,.026)'; c.lineJoin = 'round'; for (const w of [4, 9, 14, 20, 26, 33, 40, 48]) { c.lineWidth = w * k; c.stroke(p); } c.restore(); }
function labuta(c, x, y, s, r) {
  c.save(); c.translate(x, y); c.rotate(r * Math.PI / 180); c.scale(s, s); c.fill(new Path2D('M0-4C10-4 22 10 22 20 22 30 12 30 0 27-12 30-22 30-22 20-22 10-10-4 0-4Z'));
  for (const [a, b, rx, ry, g] of [[-25, -4, 7.5, 10.5, -28], [-10, -20, 8, 11.5, -9], [10, -20, 8, 11.5, 9], [25, -4, 7.5, 10.5, 28]]) { c.beginPath(); c.ellipse(a, b, rx, ry, g * Math.PI / 180, 0, 7); c.fill(); }
  c.restore();
}
/* lăbuțele: 0 = așezarea din șablon; alt număr = o așezare la întâmplare, mereu aceeași pentru același număr, deci la fel pe orice telefon și în JPG sau PDF.
   Cad doar unde e loc liber: nu peste text, sigle, pete albe sau animale. */
const LABE = [[730, 978, .62, 48], [792, 950, .62, 62], [858, 972, .62, 52], [536, 214, .7, -16], [588, 286, .7, -32]];
export function labute(nr, { contur, dreapta }, primarie, stema, pete) {
  if (!nr) return LABE;
  let s = nr >>> 0; const sansa = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const j = stema ? 134 : primarie ? 73 : 90; // jumătate din lățimea siglelor din stânga sus
  const ocupat = [[260 - j, 50, 260 + j, 250], [72, 225, 448, 305], [50, 355, 1030, 458], dreapta ? [420, 455, 1030, 508] : [50, 455, 660, 508], [684, 552, 1040, 920], ...(primarie ? [[56, 20, 464, 112]] : [])];
  const c = document.createElement('canvas').getContext('2d'), pusa = [], cate = 5 + Math.floor(sansa() * 5);
  for (let i = 0; i < 900 && pusa.length < cate; i++) {
    const m = .5 + sansa() * .35, r = 36 * m, x = r + 8 + sansa() * (L - 2 * r - 16), y = r + 40 + sansa() * 1050, unghi = Math.round(sansa() * 140 - 70);
    if (ocupat.some(([a, b, d, e]) => x + r + 8 > a && x - r - 8 < d && y + r + 8 > b && y - r - 8 < e)) continue;
    if (pusa.some(p => Math.hypot(p[0] - x, p[1] - y) < r + 36 * p[2] + 16)) continue;
    if (contur.some((v, k) => Math.abs(k * 20 - x) < r + 14 && v < y + r + 8)) continue;
    if (pete.some(p => Array.from({ length:17 }, (_, k) => k ? [x + (r + 8) * Math.cos(k * Math.PI / 8), y + (r + 8) * Math.sin(k * Math.PI / 8)] : [x, y]).some(q => c.isPointInPath(p, ...q)))) continue;
    pusa.push([x, y, m, unghi]);
  }
  return pusa;
}
/* simboluri de 24 × 24: [contur, grosimea liniei]; fără grosime, conturul e umplut */
const SIMBOL = {
  loc:[['M12 2a7.5 7.5 0 0 0-7.5 7.5C4.5 15 12 22 12 22s7.5-7 7.5-12.5A7.5 7.5 0 0 0 12 2Zm0 10.3a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6Z']],
  data:[['M7 2v3M17 2v3', 2.4], ['M5.5 4h13A2.5 2.5 0 0 1 21 6.5V9H3V6.5A2.5 2.5 0 0 1 5.5 4ZM3 10.8h18v7.7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5Z']],
  tel:[['M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1Z']],
  hrana:[['M2.5 13h19l-1.7 5.6a2.2 2.2 0 0 1-2.1 1.5H6.3a2.2 2.2 0 0 1-2.1-1.5Z'], ['M8.5 3.5l7 7M15.5 3.5l-7 7', 2.5]],
  cusca:[['M9 6V4.5A1.5 1.5 0 0 1 10.500 3h3A1.5 1.5 0 0 1 15 4.5V6', 2, 'butt'], ['M5.5 7h13A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-8A2.5 2.5 0 0 1 5.5 7Z', 2.2], ['M8 10.5v6M12 10.5v6M16 10.5v6', 2]],
  f:[['M12 3a5.5 5.5 0 1 0 0 11 5.5 5.5 0 1 0 0-11Z', 2.4], ['M12 14v8M8.5 18.5h7', 2.4]],
  m:[['M10 8.2a5.8 5.8 0 1 0 0 11.6 5.8 5.8 0 1 0 0-11.6Z', 2.4], ['M14.2 9.8 20.5 3.5M15 3.5h5.5V9', 2.4]],
  laba:[['M12 11c3 0 6 3.6 6 6.3 0 2.7-3 2.7-6 2.1-3 .6-6 .6-6-2.1C6 14.6 9 11 12 11Z'], ['M5 8.3a2 2.7 0 1 0 0 5.4 2 2.7 0 1 0 0-5.4ZM9.3 3.4a2.1 3 0 1 0 0 6 2.1 3 0 1 0 0-6ZM14.7 3.4a2.1 3 0 1 0 0 6 2.1 3 0 1 0 0-6ZM19 8.3a2 2.7 0 1 0 0 5.4 2 2.7 0 1 0 0-5.4Z']]
};
function simbol(c, n, x, y, m) { c.save(); c.translate(x, y); c.scale(m / 24, m / 24); c.lineJoin = 'round'; for (const [d, w, cap] of SIMBOL[n]) { const p = new Path2D(d); if (w) { c.lineWidth = w; c.lineCap = cap || 'round'; c.strokeStyle = c.fillStyle; c.stroke(p); } else c.fill(p); } c.restore(); }
const CONDITII = [['hrana', 'Nemâncat de 12 ore'], ['cusca', 'Adus în cușcă, cutie, lesă sau ham'], ['f', 'Femele peste 6 luni, care nu alăptează'], ['m', 'Masculi de cel puțin 12 luni'], ['laba', 'Rasă comună']];

/* data de la care se poate suna stă la începutul programului: „din 4 ianuarie, luni–vineri, 09:00–16:00”; pe afiș are rândul ei, colorat */
export const DIN = /^din (\d{1,2} [a-zăâîșț]+)(?:, (.+))?$/;
/* d: { loc, data, orar, tel:[{ nr, nume }], primarie, stema (adresa imaginii sau gol), poza, culoare, labe (0 sau numărul așezării lăbuțelor) } */
/* cv: pânza pe care se desenează; previzualizarea folosește mereu aceeași pânză, fiindcă iPhone-ul are memorie puțină pentru ele */
export async function deseneaza(d, scara = 2, cv = document.createElement('canvas')) {
  const P = POZE.find(p => p.id === d.poza) || POZE[0], K = culori(d.culoare), stema = d.primarie && d.stema;
  const [, logo, smeura, sara, poza, st] = await Promise.all([incarcaFonturi(), imagine(url('logo.webp')), imagine(url('smeura.webp')), imagine(url('sara.webp')), imagine(url(P.id + '.webp')), stema ? imagine(stema) : null]);
  cv.width = L * scara; cv.height = H * scara;
  const c = cv.getContext('2d', { alpha:false }); c.scale(scara, scara); c.imageSmoothingQuality = 'high';
  c.save(); c.scale(L, H); const g = c.createLinearGradient(0, 0, .55, 1); g.addColorStop(0, K.sus); g.addColorStop(1, K.jos); c.fillStyle = g; c.fillRect(0, 0, 1, 1); c.restore();
  const pete = [new Path2D(PATA_SUS), new Path2D(pataJos(P.contur, P.dreapta ? 24 : 0))];
  c.save(); c.globalAlpha = .1; c.fillStyle = K.text; labute(d.labe, P, !!d.primarie, !!st, pete).forEach(l => labuta(c, ...l)); c.restore();
  for (const p of pete) { umbra(c, p); c.fillStyle = '#fff'; c.fill(p); }
  c.drawImage(logo, 700, -9, 350, 350); // imaginea are margini goale: se vede un desen de 236 × 281

  /* stânga sus: primăria, stema lângă Smeura, textul dedesubt; fără stemă, Smeura rămâne singură, pe mijloc */
  const M = 260, s = !d.primarie ? 180 : st ? 124 : 146, pri = d.primarie ? incape(c, d.primarie, 30, 400, 72, 1.1) : null;
  let y = 30 + (276 - (pri ? pri.h + 12 : 0) - s - 12 - 33) / 2; c.fillStyle = K.text;
  if (pri) y = scrie(c, pri.r, M, y, pri.z, 1.1, { al:'center' }) + 12;
  const xs = st ? M + 10 : M - s / 2;
  if (st) { c.fillStyle = '#fff'; dreptunghi(c, M - 10 - s, y, s, s, 16); c.fill(); inCutie(c, st, M - 10 - s + 6, y + 6, s - 12, s - 12); }
  c.fillStyle = '#fff'; cerc(c, xs + s / 2, y + s / 2, s / 2); c.fill(); c.drawImage(smeura, xs, y, s, s);
  c.fillStyle = K.text; scrie(c, ['Smeura – Sterilizări gratuite'], M, y + s + 12, 29, 1.14, { al:'center' });

  /* titlul, literă cu literă: spațierea strânsă din canvas nu merge pe toate iPhone-urile */
  const T = 'STERILIZĂRI GRATUITE'; font(c, 800, 97.56, 'AfisS'); c.textAlign = 'left';
  { const m = c.measureText('A'), a = m.fontBoundingBoxAscent, b = m.fontBoundingBoxDescent; [...T].forEach((l, i) => c.fillText(l, 60 + lat(c, T.slice(0, i + 1)) - lat(c, l) - 2 * i, 362 + (97.56 - a - b) / 2 + a)); }
  scrie(c, ['Câini și pisici, cu sau fără stăpân'], P.dreapta ? 1020 : 60, 462, 40, 1, { al:P.dreapta ? 'right' : 'left' });

  /* locul, ziua și telefoanele, pe pata albă, între y = 560 și y = 912 */
  const X = 132, W = 458, tel = d.tel, n = tel.length, cu = DIN.exec(d.orar), rest = cu ? cu[2] || '' : d.orar && 'Programări ' + d.orar, din = cu && incape(c, 'Programări din ' + cu[1], 34, W - 28);
  /* f = cât se micșorează textul, ca să încapă tot și cu rândul „Programări din…” */
  const asaza = f => {
    const loc = incape(c, d.loc, 84 * f, W, 104 * f, .95), cand = incape(c, d.data, 56 * f, W), orar = rest ? incape(c, rest, 27 * Math.max(f, .9), W) : null;
    let telH = 0, scrieTel = () => {};
    if (n === 1) {
      const a = incape(c, tel[0].nr, 72 * f, W), b = tel[0].nume ? incape(c, tel[0].nume, 30, W, 60, 1.02, true) : null; telH = a.h + (b ? b.h + 4 : 0);
      scrieTel = t => { t = scrie(c, a.r, X, t, a.z, 1); if (b) scrie(c, b.r, X, t + 4, b.z, 1.02); };
    } else if (n) {
      const m = (n > 2 ? 44 : 59) * f, wn = 160, zn = Math.min(...tel.map(t => incape(c, t.nr, m, 284).z)), zm = Math.min(...tel.filter(t => t.nume).map(t => incape(c, t.nume, Math.round(m * .62), wn, m * 1.02, .96, true).z));
      const linii = tel.map(t => { font(c, 800, zm); const r = t.nume ? randuri(c, t.nume, wn, true, true) : [], hn = r.length ? r.length * zm * .96 : 0; font(c, 800, zn); return { nr:t.nr, w:lat(c, t.nr), r, hn, h:Math.max(zn, hn) }; });
      telH = linii.reduce((s, l) => s + l.h, 0);
      scrieTel = t => linii.forEach(l => { scrie(c, [l.nr], X, t + (l.h - zn) / 2, zn, 1); if (l.r.length) scrie(c, l.r, X + l.w + 14, t + (l.h - l.hn) / 2, zm, .96); t += l.h; });
    }
    const dinH = din ? din.h + 28 : 0, orH = dinH + (orar ? orar.h + 8 : 0);
    const R = [['loc', loc.h, t => scrie(c, loc.r, X, t, loc.z, .95)], ['data', cand.h, t => { c.fillStyle = K.accent; scrie(c, cand.r, X, t, cand.z, 1); c.fillStyle = NEGRU; }], ['tel', orH + telH, t => {
      if (din) { font(c, 800, din.z); const w = Math.max(...din.r.map(r => lat(c, r))) + 28; c.fillStyle = K.accent; dreptunghi(c, X - 2, t, w, din.h + 18, 14); c.fill(); c.fillStyle = '#fff'; scrie(c, din.r, X + 12, t + 9, din.z, 1); c.fillStyle = NEGRU; }
      if (orar) scrie(c, orar.r, X, t + dinH, orar.z, 1); scrieTel(t + orH);
    }]];
    return { R, liber:((din ? 374 : 352) - R.reduce((s, r) => s + Math.max(54, r[1]), 0)) / 2 };
  };
  let f = 1, as = asaza(f); while (din && as.liber < 14 && f > .6) as = asaza(f -= .04);
  const { R, liber } = as; y = din ? 554 : 560;
  for (const [semn, h, fa] of R) { const r = Math.max(54, h); c.fillStyle = K.accent; cerc(c, 87, y + r / 2, 27); c.fill(); c.fillStyle = '#fff'; simbol(c, semn, 71, y + r / 2 - 16, 32); c.fillStyle = NEGRU; fa(y + (r - h) / 2); y += r + liber; }

  /* condițiile, în dreapta, la același nivel */
  c.fillStyle = K.text; font(c, 600, 30);
  const co = CONDITII.map(([semn, t]) => { const r = randuri(c, t, 270); return { semn, r, h:Math.max(40, r.length * 34.2) }; }), gol = (352 - co.reduce((s, k) => s + k.h, 0)) / 4; y = 560;
  for (const k of co) { simbol(c, k.semn, 692, y + (k.h - 40) / 2, 40); scrie(c, k.r, 750, y + (k.h - k.r.length * 34.2) / 2, 30, 1.14, { g:600 }); y += k.h + gol; }

  /* animalele, apoi Sara */
  const k = Math.min(L / poza.naturalWidth, 630 / poza.naturalHeight), pw = poza.naturalWidth * k, ph = poza.naturalHeight * k; c.drawImage(poza, (L - pw) / 2, H - ph, pw, ph);
  umbra(c, new Path2D('M932 1339a64 64 0 1 0 .1 0ZM845 1455h174a20 20 0 0 1 0 41h-174a20 20 0 0 1 0-41Z'), 5, .45);
  c.fillStyle = '#fff'; cerc(c, 932, 1403, 64); c.fill(); c.save(); cerc(c, 932, 1403, 58); c.clip(); c.drawImage(sara, 874, 1345, 116, 116); c.restore();
  c.fillStyle = '#fff'; dreptunghi(c, 824, 1455, 216, 41, 20); c.fill(); c.fillStyle = NEGRU; scrie(c, ['În memoria Sarei'], 932, 1463, 24, 1, { al:'center' });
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
/* o poză aleasă de pe telefon, micșorată cât să se poată salva */
export async function stemaDinFisier(f) {
  const u = URL.createObjectURL(f);
  try {
    const i = await new Promise((da, nu) => { const i = new Image(); i.onload = () => da(i); i.onerror = () => nu(new Error('imagine')); i.src = u; });
    const a = i.naturalWidth || 400, b = i.naturalHeight || 400, cv = document.createElement('canvas');
    for (let m = 400; ; m -= 60) { // o stemă încape într-un document Firestore; regulile primesc cel mult 400.000 de caractere
      const k = m / Math.max(a, b); cv.width = Math.max(1, Math.round(a * k)); cv.height = Math.max(1, Math.round(b * k));
      const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(i, 0, 0, cv.width, cv.height); const s = cv.toDataURL('image/png'); if (s.length <= 4e5 || m < 100) return s;
    }
  } finally { URL.revokeObjectURL(u); }
}
