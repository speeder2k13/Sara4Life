/* Lista de print ca PDF (A4 în picioare), făcută pe telefon, din tabelul pregătit pentru print (#pr), deci cu același conținut.
   E pentru aplicația de pe ecranul iPhone-ului și iPad-ului: acolo window.print() nu face nimic, dar meniul de partajare știe să printeze un PDF. */
const L = 1654, H = 2339, PT = L / 595.28, M = 60, JOS = H - M - 34, FONT = '"Open Sans",Arial,sans-serif';
const PX = 9, PY = 6; // marginile celulei

export async function pdf(pr) {
  await Promise.all([400, 700].map(g => document.fonts?.load(`${g} 20px "Open Sans"`, 'aăîșț'))).catch(() => {});
  const cv = document.createElement('canvas'); cv.width = L; cv.height = H;
  const g = cv.getContext('2d'); g.textBaseline = 'middle';
  const font = (gros, m = T) => { g.font = `${gros ? 700 : 400} ${m}px ${FONT}`; };
  const lat = s => g.measureText(s).width;

  const latime = L - 2 * M, suma = a => a.reduce((n, x) => n + x, 0);
  let T, RAND, w, kap, sus, pagini; // T: mărimea scrisului, RAND: înălțimea unui rând de text, w: lățimea coloanelor

  /* celulele din tabel; coloanele: 0 nr., 1 nume, 2 total, 3 câini, 4 pisici, 5 localitate, 6 telefon, 7 programat de, 8 comentarii */
  const celula = (td, j, cap) => {
    const inc = td.querySelector('.inc');
    return { text:td.textContent.replace(/\s+/g, ' ').trim().replace(/ (?=\u25C6$)/, '\u00A0'), gros:cap || td.matches('.n') || !!td.querySelector('b'), m:T * (cap ? 9 / 11 : td.querySelector('b') ? 12.5 / 11 : j === 8 ? 10 / 11 : 1),
      mijloc:cap || td.matches('.m'), inc:inc ? inc.textContent.trim() : '' };
  };

  /* textul lung trece pe rândul următor (semnul ◆ rămâne lipit de ce are lângă); un cuvânt mai lat decât coloana se taie în bucăți */
  const rupe = (c, max) => {
    font(c.gros, c.m); const out = []; let a = '';
    for (let q of c.text.split(' ')) {
      if (a && lat(a + ' ' + q) <= max) { a += ' ' + q; continue; }
      if (a) out.push(a);
      while (lat(q) > max && q.length > 1) { let n = q.length - 1; while (n > 1 && lat(q.slice(0, n)) > max) n--; out.push(q.slice(0, n)); q = q.slice(n); }
      a = q;
    }
    out.push(a);
    return out;
  };
  const aseaza = r => { const c = r.map((c, j) => ({ ...c, linii:rupe(c, w[j] - 2 * PX - (c.inc ? 12 : 0)) })); return { c, h:Math.max(...c.map(x => x.linii.length)) * RAND + 2 * PY }; };
  const deseneaza = ({ c, h }, y) => {
    let x = M; g.lineWidth = 2; g.strokeStyle = '#777'; g.fillStyle = '#000';
    c.forEach((k, j) => {
      g.strokeRect(x, y, w[j], h); font(k.gros, k.m);
      const y0 = y + (h - k.linii.length * RAND) / 2; let ramas = k.inc.length;
      k.linii.forEach((l, i) => {
        const cy = y0 + (i + .5) * RAND, tx = k.mijloc ? x + (w[j] - lat(l)) / 2 : x + PX + (k.inc ? 6 : 0);
        g.fillText(l, tx, cy);
        if (ramas > 0) { // chenarul din jurul numelui, fără semnul de după el
          const n = l.slice(0, ramas); ramas -= n.length + 1; g.lineWidth = 4; g.strokeStyle = '#000'; g.strokeRect(tx - 5, cy - RAND / 2 + 3, lat(n.trimEnd()) + 10, RAND - 6); g.lineWidth = 2; g.strokeStyle = '#777';
        }
      });
      x += w[j];
    });
    return y + h;
  };

  /* lățimea coloanelor: întâi cât le trebuie; dacă nu încap, se strâng cele cu text lung. Apoi împărțirea pe pagini, cu capul tabelului pe fiecare. */
  const imparte = () => {
    const cap = [...pr.querySelectorAll('thead th')].map((c, j) => celula(c, j, true)), rand = [...pr.querySelectorAll('tbody tr')].map(r => [...r.cells].map((c, j) => celula(c, j)));
    const masoara = (c, bucati) => { font(c.gros, c.m); return Math.max(...bucati.map(lat)) + 2 * PX + (c.inc ? 12 : 0); };
    w = cap.map((c, j) => Math.max(masoara(c, c.text.split(' ')), ...rand.map(r => masoara(r[j], [r[j].text]))) + 2);
    for (const [col, minim] of [[[8], 400], [[7], 190], [[1, 5], 230], [[8], 260]]) {
      const prea = suma(w) - latime, loc = col.map(j => Math.max(0, w[j] - minim)), tot = suma(loc); if (prea <= 0 || !tot) continue;
      col.forEach((j, i) => { w[j] -= loc[i] * Math.min(1, prea / tot); });
    }
    if (suma(w) > latime) { const k = latime / suma(w); w = w.map(x => x * k); } else w[8] += latime - suma(w);
    kap = aseaza(cap); sus = M + 34 * PT + 24; pagini = [[]]; let y = sus + kap.h;
    for (const r of rand.map(aseaza)) { if (y + r.h > JOS && pagini.at(-1).length) { pagini.push([]); y = M + kap.h; } pagini.at(-1).push(r); y += r.h; }
  };
  /* scrisul e de 11 puncte; doar dacă lista trece de 3 pagini se micșorează, cel mult până la 10 */
  for (const p of [11, 10.5, 10]) { T = p * PT; RAND = T * 1.3; imparte(); if (pagini.length <= 3) break; }

  const titlu = pr.querySelector('h1').textContent, total = pr.querySelector('p').textContent.trim(), poze = [];
  const incape = (s, gros, m) => { font(gros, m); const k = latime / lat(s); if (k < 1) font(gros, m * k); g.fillText(s, M, 0); };
  for (const [i, p] of pagini.entries()) {
    g.fillStyle = '#fff'; g.fillRect(0, 0, L, H); g.fillStyle = '#000'; let y = M;
    if (!i) {
      g.save(); g.translate(0, M + 10 * PT); incape(titlu, true, 18 * PT); g.translate(0, 19 * PT); incape(total, true, T); g.restore(); y = sus;
    }
    y = deseneaza(kap, y); for (const r of p) y = deseneaza(r, y);
    if (pagini.length > 1) { font(false, 9 * PT); const s = `Pagina ${i + 1} din ${pagini.length}`; g.fillText(s, L - M - lat(s), H - M); }
    const b = await new Promise((da, nu) => cv.toBlob(b => b ? da(b) : nu(new Error('pagina')), 'image/jpeg', .9));
    poze.push(new Uint8Array(await b.arrayBuffer()));
  }
  cv.width = cv.height = 0;
  return leaga(poze);
}

/* PDF cu câte o imagine pe pagină: obiectele 1 și 2 sunt cuprinsul, apoi câte trei de pagină */
function leaga(poze) {
  const e = new TextEncoder(), buc = [], loc = []; let n = 0;
  const pune = x => { const b = typeof x === 'string' ? e.encode(x) : x; buc.push(b); n += b.length; }, ob = (i, ...x) => { loc[i] = n; pune(`${i} 0 obj\n`); x.forEach(pune); pune('\nendobj\n'); };
  const desen = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
  pune('%PDF-1.4\n');
  ob(1, '<</Type/Catalog/Pages 2 0 R>>'); ob(2, `<</Type/Pages/Kids[${poze.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]/Count ${poze.length}>>`);
  poze.forEach((p, i) => {
    const k = 3 + i * 3;
    ob(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${k + 2} 0 R>>>>/Contents ${k + 1} 0 R>>`);
    ob(k + 1, `<</Length ${desen.length}>>stream\n${desen}\nendstream`);
    ob(k + 2, `<</Type/XObject/Subtype/Image/Width ${L}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.length}>>stream\n`, p, '\nendstream');
  });
  const x = n; pune(`xref\n0 ${loc.length}\n0000000000 65535 f \n${loc.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${loc.length}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(buc, { type:'application/pdf' });
}
