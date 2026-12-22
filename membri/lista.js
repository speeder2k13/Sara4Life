/* Lista de print ca PDF (A4 în picioare), făcută pe telefon, din tabelul pregătit pentru print (#pr), deci cu același conținut.
   E pentru aplicația de pe ecranul iPhone-ului și iPad-ului: acolo window.print() nu face nimic, dar meniul de partajare știe să printeze un PDF. */
const L = 1654, H = 2339, PT = L / 595.28, M = 60, JOS = H - M - 34, FONT = '"Open Sans",Arial,sans-serif';
const T = 10 * PT, RAND = 13.5 * PT, PX = 9, PY = 8; // mărimea textului, înălțimea unui rând, marginile celulei

export async function pdf(pr) {
  await Promise.all([400, 700].map(g => document.fonts?.load(`${g} 20px "Open Sans"`, 'aăîșț'))).catch(() => {});
  const cv = document.createElement('canvas'); cv.width = L; cv.height = H;
  const g = cv.getContext('2d'); g.textBaseline = 'middle';
  const font = (gros, m = T) => { g.font = `${gros ? 700 : 400} ${m}px ${FONT}`; };
  const lat = s => g.measureText(s).width;

  /* celulele din tabel */
  const celula = (td, cap) => {
    const tip = [...td.querySelectorAll('.tipuri span')].map(s => s.textContent.trim()), inc = td.querySelector('.inc');
    return { linii:tip.length ? tip : [td.textContent.replace(/\s+/g, ' ').trim().replace(/ (?=\u25C6$)|(?<=\bora) (?=\d)/g, '\u00A0')], gros:cap || td.matches('.n') || !!td.querySelector('b'), m:cap ? 9 * PT : td.querySelector('b') ? 12 * PT : T,
      mijloc:cap || td.matches('.m'), inc:inc ? inc.textContent.trim() : '' };
  };
  const cap = [...pr.querySelectorAll('thead th')].map(c => celula(c, true));
  const rand = [...pr.querySelectorAll('tbody tr')].map(r => [...r.cells].map(c => celula(c)));

  /* lățimea coloanelor: întâi cât le trebuie; dacă nu încap, se strâng doar cele cu text lung */
  const masoara = (c, bucati) => { font(c.gros, c.m); return Math.max(0, ...bucati.map(lat)) + 2 * PX + (c.inc ? 12 : 0); };
  const vrea = cap.map((_, j) => Math.max(masoara(cap[j], cap[j].linii[0].split(' ')), ...rand.map(r => masoara(r[j], r[j].linii))) + 2);
  const latime = L - 2 * M, suma = a => a.reduce((n, x) => n + x, 0), w = [...vrea];
  /* întâi comentariile, apoi numele, localitatea și „programat de”, apoi iar comentariile */
  for (const [col, minim] of [[[7], 380], [[6], 170], [[1, 4], 230], [[7], 260]]) {
    const prea = suma(w) - latime, loc = col.map(j => Math.max(0, w[j] - minim)), tot = suma(loc); if (prea <= 0 || !tot) continue;
    col.forEach((j, i) => { w[j] -= loc[i] * Math.min(1, prea / tot); });
  }
  if (suma(w) > latime) { const k = latime / suma(w); w.forEach((_, j) => { w[j] *= k; }); }

  /* textul lung trece pe rândul următor (ora și semnul ◆ rămân lipite de ce au lângă); un cuvânt mai lat decât coloana se taie în bucăți */
  const rupe = (c, max) => {
    font(c.gros, c.m); const out = [];
    for (const l of c.linii) {
      let a = '';
      for (let q of l.split(' ')) {
        if (a && lat(a + ' ' + q) <= max) { a += ' ' + q; continue; }
        if (a) out.push(a);
        while (lat(q) > max && q.length > 1) { let n = q.length - 1; while (n > 1 && lat(q.slice(0, n)) > max) n--; out.push(q.slice(0, n)); q = q.slice(n); }
        a = q;
      }
      out.push(a);
    }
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

  /* împărțirea pe pagini; capul tabelului se repetă pe fiecare */
  const kap = aseaza(cap), sus = M + 34 * PT + 24, pagini = [[]]; let y = sus + kap.h;
  for (const r of rand.map(aseaza)) { if (y + r.h > JOS && pagini.at(-1).length) { pagini.push([]); y = M + kap.h; } pagini.at(-1).push(r); y += r.h; }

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
