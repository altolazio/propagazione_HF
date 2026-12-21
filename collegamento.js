/* =====================================================================
   Banda consigliata tra due province – Progetto di previsione della propagazione HF
   Sezione A.R.I. Alto Lazio
   File separato: aggiunge nella barra in alto il pulsante "Banda tra due province"
   e una finestra che, dai DATI REALI PIÙ RECENTI delle ionosonde INGV, suggerisce la banda HF più adatta
   per un collegamento in SSB tra due capoluoghi di provincia, e mostra gli spot in fonia dell'ultima ora
   (DX cluster, data/cluster.json) e i percorsi WSPR. Dal 23/11/2026 anche: mappa del collegamento,
   previsione delle prossime 24 ore per la tratta (dalla previsione della pagina, window.IONO_PREV) e
   zona di silenzio e copertura dalla provincia dell'utente. Mappe disegnate qui, senza servizi esterni.
   Per toglierlo basta eliminare la riga <script src="collegamento.js"> da index.html.
   ===================================================================== */
(() => {
'use strict';

/* ---------- capoluoghi di provincia: sigla → [nome, lat, lon] (coordinate indicative del centro città) ---------- */
const PROV = {
  AG:['Agrigento',37.31,13.58], AL:['Alessandria',44.91,8.61], AN:['Ancona',43.62,13.52], AO:['Aosta',45.74,7.32],
  AP:['Ascoli Piceno',42.85,13.58], AQ:['L’Aquila',42.35,13.40], AR:['Arezzo',43.46,11.88], AT:['Asti',44.90,8.21],
  AV:['Avellino',40.91,14.79], BA:['Bari',41.12,16.87], BG:['Bergamo',45.70,9.67], BI:['Biella',45.57,8.05],
  BL:['Belluno',46.14,12.22], BN:['Benevento',41.13,14.78], BO:['Bologna',44.49,11.34], BR:['Brindisi',40.63,17.94],
  BS:['Brescia',45.54,10.22], BT:['Barletta-Andria-Trani',41.32,16.28], BZ:['Bolzano',46.50,11.35], CA:['Cagliari',39.22,9.12],
  CB:['Campobasso',41.56,14.66], CE:['Caserta',41.07,14.33], CH:['Chieti',42.35,14.17], CI:['Carbonia-Iglesias',39.17,8.52],
  CL:['Caltanissetta',37.49,14.06], CN:['Cuneo',44.38,7.54], CO:['Como',45.81,9.09], CR:['Cremona',45.13,10.03],
  CS:['Cosenza',39.30,16.25], CT:['Catania',37.50,15.09], CZ:['Catanzaro',38.91,16.59], EN:['Enna',37.57,14.28],
  FC:['Forlì-Cesena',44.22,12.04], FE:['Ferrara',44.84,11.62], FG:['Foggia',41.46,15.55], FI:['Firenze',43.77,11.26],
  FM:['Fermo',43.16,13.72], FR:['Frosinone',41.64,13.35], GE:['Genova',44.41,8.93], GO:['Gorizia',45.94,13.62],
  GR:['Grosseto',42.76,11.11], IM:['Imperia',43.89,8.03], IS:['Isernia',41.59,14.23], KR:['Crotone',39.08,17.13],
  LC:['Lecco',45.86,9.40], LE:['Lecce',40.35,18.17], LI:['Livorno',43.55,10.31], LO:['Lodi',45.31,9.50],
  LT:['Latina',41.47,12.90], LU:['Lucca',43.84,10.50], MB:['Monza e Brianza',45.58,9.27], MC:['Macerata',43.30,13.45],
  ME:['Messina',38.19,15.55], MI:['Milano',45.46,9.19], MN:['Mantova',45.16,10.79], MO:['Modena',44.65,10.93],
  MS:['Massa-Carrara',44.04,10.14], MT:['Matera',40.67,16.60], NA:['Napoli',40.85,14.27], NO:['Novara',45.45,8.62],
  NU:['Nuoro',40.32,9.33], OG:['Ogliastra',39.93,9.66], OR:['Oristano',39.90,8.59], OT:['Olbia-Tempio',40.92,9.50],
  PA:['Palermo',38.12,13.36], PC:['Piacenza',45.05,9.69], PD:['Padova',45.41,11.88], PE:['Pescara',42.46,14.21],
  PG:['Perugia',43.11,12.39], PI:['Pisa',43.72,10.40], PN:['Pordenone',45.96,12.66], PO:['Prato',43.88,11.10],
  PR:['Parma',44.80,10.33], PT:['Pistoia',43.93,10.92], PU:['Pesaro e Urbino',43.91,12.91], PV:['Pavia',45.19,9.16],
  PZ:['Potenza',40.64,15.80], RA:['Ravenna',44.42,12.20], RC:['Reggio Calabria',38.11,15.65], RE:['Reggio Emilia',44.70,10.63],
  RG:['Ragusa',36.93,14.73], RI:['Rieti',42.40,12.86], RM:['Roma',41.90,12.50], RN:['Rimini',44.06,12.57],
  RO:['Rovigo',45.07,11.79], SA:['Salerno',40.68,14.77], SI:['Siena',43.32,11.33], SO:['Sondrio',46.17,9.87],
  SP:['La Spezia',44.10,9.82], SR:['Siracusa',37.08,15.29], SS:['Sassari',40.73,8.56], SU:['Sud Sardegna',39.17,8.52],
  SV:['Savona',44.31,8.48], TA:['Taranto',40.47,17.24], TE:['Teramo',42.66,13.70], TN:['Trento',46.07,11.12],
  TO:['Torino',45.07,7.69], TP:['Trapani',38.02,12.51], TR:['Terni',42.56,12.65], TS:['Trieste',45.65,13.78],
  TV:['Treviso',45.67,12.24], UD:['Udine',46.06,13.24], VA:['Varese',45.82,8.83], VB:['Verbano-Cusio-Ossola',45.92,8.55],
  VC:['Vercelli',45.32,8.42], VE:['Venezia',45.44,12.33], VI:['Vicenza',45.55,11.55], VR:['Verona',45.44,10.99],
  VS:['Medio Campidano',39.56,8.90], VT:['Viterbo',42.42,12.11], VV:['Vibo Valentia',38.68,16.10],
};
const STAZ = {
  rm041:  { nome:'Roma (AIS)',       lat:41.80, lon:12.50, f:'dt,fof2,muf3000f2,m3000f2,aip_foe,ftes,aip_hmf2' },
  ro041:  { nome:'Roma (Digisonde)', lat:41.80, lon:12.50, f:'dt,fof2,muf3000f2,m3000f2,foe,foes' },
  sp044:  { nome:'La Spezia',        lat:44.10, lon:9.79,  f:'dt,fof2,muf3000f2,m3000f2,aip_foe,ftes,aip_hmf2' },
  gm037d: { nome:'Gibilmanna',       lat:37.90, lon:14.00, f:'dt,fof2,muf3000f2,m3000f2,foe,foes' },
};
const BANDE = [['160 m',1.85],['80 m',3.65],['60 m',5.35],['40 m',7.1],['30 m',10.12],['20 m',14.15],['17 m',18.1],['15 m',21.2],['12 m',24.94],['10 m',28.5],['6 m',50.2]];
const FOT = 0.85, H = 3600e3, RE = 6371;

/* ---------- geometria e MUF (stesse formule della pagina) ---------- */
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
function distanza(a, b) {
  const dφ = rad(b[1] - a[1]), dλ = rad(b[2] - a[2]);
  const h = Math.sin(dφ / 2) ** 2 + Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dλ / 2) ** 2;
  return 2 * RE * Math.asin(Math.min(1, Math.sqrt(h)));
}
function puntoMedio(a, b) {
  const φ1 = rad(a[1]), λ1 = rad(a[2]), φ2 = rad(b[1]), dλ = rad(b[2] - a[2]);
  const Bx = Math.cos(φ2) * Math.cos(dλ), By = Math.cos(φ2) * Math.sin(dλ);
  const φm = Math.atan2(Math.sin(φ1) + Math.sin(φ2), Math.sqrt((Math.cos(φ1) + Bx) ** 2 + By ** 2));
  return [deg(φm), deg(λ1 + Math.atan2(By, Math.cos(φ1) + Bx))];
}
function secPhi(D, h) {
  const th = D / (2 * RE), beta = Math.atan2(Math.cos(th) - RE / (RE + h), Math.sin(th));
  const s = RE * Math.cos(beta) / (RE + h); return 1 / Math.sqrt(Math.max(1e-6, 1 - s * s));
}
const hopMax = h => 2 * RE * Math.acos(RE / (RE + h)) * 0.97;
const secMulti = (D, h) => secPhi(D / Math.max(1, Math.ceil(D / hopMax(h))), h);
const hmFromM = m => m ? 1490 / m - 176 : 300;
// MUF secondo ITU-R P.1240-2 (dal 14/12/2026): MUF di base F2 della Raccomandazione moltiplicata per Rop = 1,1.
// Scelta confrontando un mese di percorsi WSPR italiani (13/11-13/12/2026): la secante usata prima era troppo prudente
// sulle distanze brevi (40 m di giorno, 80 m di notte). A 0 km la MUF di base vale foF2 + fH/2 (componente straordinaria).
const ROP = 1.1, FH = 1.1;   // rapporto MUF operativa / MUF di base; girofrequenza a 300 km sull'Italia (MHz)
function mufAt(D, s) {
  if (!s || !s.fof2) return null;
  const M = s.m || (s.muf ? s.muf / s.fof2 : null); if (!M) return null;
  const x = s.foe && s.foe > 0.3 ? Math.max(2, s.fof2 / s.foe) : 4;
  const B = M - 0.124 + (M * M - 4) * (0.0215 + 0.005 * Math.sin(7.854 / x - 1.9635));
  const dmax = Math.min(4000, 4780 + (12610 + 2140 / x ** 2 - 49720 / x ** 4 + 688900 / x ** 6) * (1 / B - 0.303));
  const C = d => { const Z = 1 - 2 * d / dmax; return 0.74 - 0.591 * Z - 0.424 * Z ** 2 - 0.090 * Z ** 3 + 0.088 * Z ** 4 + 0.181 * Z ** 5 + 0.096 * Z ** 6; };
  const n = Math.max(1, Math.ceil(D / dmax)), d = D / n;   // oltre dmax: più salti uguali
  return ROP * ((1 + C(d) / C(3000) * (B - 1)) * s.fof2 + FH / 2 * (1 - d / dmax));
}
const mufEs = (D, ftes) => ftes ? ftes * secMulti(D, 110) : null;

/* ---------- dati reali più recenti ---------- */
const num = v => (v === null || v === undefined || v === '' || isNaN(+v)) ? null : (+v > 0 ? +v : null);
const parse = r => {
  const o = { t: Date.parse(String(r.dt).replace(' ', 'T') + 'Z'), fof2: num(r.fof2), muf: num(r.muf ?? r.muf3000f2), m: num(r.m ?? r.m3000f2),
    foe: num(r.foe ?? r.aip_foe), ftes: num(r.ftes ?? r.foes), hmf2: num(r.hmf2 ?? r.aip_hmf2) };
  if (!o.muf && o.fof2 && o.m) o.muf = o.fof2 * o.m;
  return o;
};
const pad = n => String(n).padStart(2, '0');
const fmtUT = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:00`;
async function getJSON(u, ms = 30000) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms);
  try { const r = await fetch(u, { cache: 'no-store', signal: ac.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(tm); }
}
async function ultimoValore(st) {
  let recs = null;
  try { recs = (await getJSON('data/' + st + '.json?v=' + Math.floor(Date.now() / 60e3))).records; } catch (e) {}
  if (!recs) { // anteprima locale: direttamente dal servizio INGV
    const now = Date.now();
    const u = `http://ws-eswua.rm.ingv.it/swit/ais/records/ws${st}_auto?include=${STAZ[st].f}&filter=dt,ge,${encodeURIComponent(fmtUT(new Date(now - 4 * H)))}`;
    try { recs = (await getJSON(u)).records; } catch (e) { recs = []; }
  }
  const p = (recs || []).map(parse).filter(r => r.fof2 && r.t > Date.now() - 3 * H).sort((a, b) => b.t - a.t);
  return p[0] || null;
}
let cache = null, cacheT = 0;
async function datiAttuali() {
  // prima scelta: gli stessi valori che la pagina ha già caricato (tabella "Confronto delle ionosonde")
  const u = window.IONO_ULTIMI;
  if (u && Object.values(u).some(v => v && v.fof2)) {
    const out = {};
    for (const st of Object.keys(STAZ)) { const v = u[st]; out[st] = v && v.fof2 && v.t > Date.now() - 3 * H ? v : null; }
    if (Object.values(out).some(Boolean)) return out;
  }
  // in alternativa (es. pagina non ancora caricata): lettura diretta dei dati
  if (cache && Date.now() - cacheT < 5 * 60e3) return cache;
  const out = {};
  await Promise.all(Object.keys(STAZ).map(async st => { out[st] = await ultimoValore(st); }));
  cache = out; cacheT = Date.now(); return out;
}

/* ---------- ionosfera stimata nel punto medio: media pesata con l'inverso del quadrato della distanza ---------- */
// Le due ionosonde di Roma (AIS-INGV e Digisonde) sono nello stesso punto: prima si fa la media dei loro valori,
// poi Roma entra nella media pesata una volta sola, come La Spezia e Gibilmanna (dal 4/12/2026).
function stimaNelPunto(mid, dati) {
  const siti = {};
  for (const [st, v] of Object.entries(dati)) {
    if (!v) continue;
    const id = st.startsWith('r') ? 'Roma' : st;
    (siti[id] = siti[id] || { S: STAZ[st], v: [] }).v.push(v);
  }
  const usate = [];
  let wsum = 0; const acc = { fof2: 0, muf: 0, m: 0, hmf2: 0, foe: 0, ftes: 0 }, wk = { ...acc };
  for (const [id, g] of Object.entries(siti)) {
    const d = Math.max(50, distanza([null, mid[0], mid[1]], [null, g.S.lat, g.S.lon]));
    const w = 1 / (d * d); wsum += w;
    usate.push({ nome: id === 'Roma' ? 'Roma' : g.S.nome, d, w, t: Math.min(...g.v.map(v => v.t)) });
    for (const k of Object.keys(acc)) {
      const val = g.v.map(v => v[k]).filter(x => x);
      if (val.length) { acc[k] += w * val.reduce((a, b) => a + b, 0) / val.length; wk[k] += w; }
    }
  }
  if (!wsum) return null;
  const s = {}; for (const k of Object.keys(acc)) s[k] = wk[k] ? acc[k] / wk[k] : null;
  // peso percentuale di ogni sito
  const pesi = {};
  usate.forEach(u => { pesi[u.nome] = (pesi[u.nome] || 0) + u.w / wsum; });
  s.pesi = Object.entries(pesi).sort((a, b) => b[1] - a[1]);
  s.t = Math.min(...usate.map(u => u.t));
  return s;
}

/* ---------- suggerimento ---------- */
function stato(f, D, s, muf, es) {
  const day = s.foe != null && s.foe >= 1.8;
  if (day && ((f <= 4 && D >= 500) || f <= 2.0)) return 'abs';
  if (f <= FOT * muf) return 'open';
  if (f <= muf) return 'marg';
  if (es && D >= 400 && f <= es) return 'es';
  return 'closed';
}
const TXT = { open: 'aperta', marg: 'marginale', closed: 'chiusa', abs: 'assorbita', es: 'via E sporadico' };
function suggerisci(pa, pb, dati) {
  // pa, pb = [sigla, nome, lat, lon] → coordinate nel formato [_, lat, lon]
  const a = [null, pa[2], pa[3]], b = [null, pb[2], pb[3]];
  const D0 = distanza(a, b), D = Math.max(D0, 30), mid = puntoMedio(a, b);
  const s = stimaNelPunto(mid, dati); if (!s || !s.fof2) return { err: 'Nessun dato recente disponibile dalle ionosonde INGV (ultime 3 ore). Attendere il caricamento della pagina o riprovare più tardi.' };
  const muf = mufAt(D, s), es = mufEs(D, s.ftes);
  const righe = BANDE.map(([n, f]) => ({ n, f, st: stato(f, D, s, muf, es) }));
  const hf = righe.filter(r => r.f < 30);
  const noSSB = r => r.n === '30 m';   // 30 m: banda WARC solo CW e digitali, niente fonia → mai consigliata per SSB
  const aperte = hf.filter(r => r.st === 'open' && !noSSB(r));
  const best = aperte[aperte.length - 1] || null;
  const alt = best ? aperte[aperte.length - 2] || null : null;
  const marg = hf.filter(r => r.st === 'marg' && !noSSB(r));
  const esBands = righe.filter(r => r.st === 'es');
  return { D0, D, mid, s, muf, fot: FOT * muf, es, righe, best, alt, marg, esBands, day: s.foe != null && s.foe >= 1.8 };
}

/* ---------- call area italiana di ogni provincia (per gli spot del DX cluster) ---------- */
const AREE = {
  '0': ['Lazio, Umbria', 'RM LT FR VT RI PG TR'],
  'S': ['Sardegna', 'CA SS NU OR SU CI VS OG OT'],
  '1': ['Piemonte, Valle d’Aosta, Liguria', 'TO VC NO CN AT AL BI VB AO GE IM SP SV'],
  '2': ['Lombardia', 'MI BG BS CO CR LC LO MN PV SO VA MB'],
  '3': ['Veneto, Trentino-A.A., Friuli-V.G.', 'VE VR VI PD TV BL RO TN BZ TS UD PN GO'],
  '4': ['Emilia-Romagna', 'BO FE FC MO PR PC RA RE RN'],
  '5': ['Toscana', 'FI AR GR LI LU MS PI PT PO SI'],
  '6': ['Marche, Abruzzo', 'AN AP FM MC PU AQ CH PE TE'],
  '7': ['Puglia, Basilicata', 'BA BT BR FG LE TA MT PZ'],
  '8': ['Campania, Calabria, Molise', 'NA AV BN CE SA CZ CS KR RC VV CB IS'],
  '9': ['Sicilia', 'PA AG CL CT EN ME RG SR TP'],
};
const AREA_DI = {}; for (const [a, [, l]] of Object.entries(AREE)) for (const s of l.split(' ')) AREA_DI[s] = a;
const nomeArea = a => a === 'S' ? 'IS0/IM0 (Sardegna)' : `call area ${a} (${AREE[a][0]})`;

/* ---------- attività SSB dal DX cluster (file data/cluster.json, preparato ogni 15 min dal workflow) ---------- */
const UN_ORA = 60 * 60e3;
let clusterCache = null, clusterT = 0;
async function leggiCluster() {
  if (clusterCache && Date.now() - clusterT < 5 * 60e3) return clusterCache;
  try {
    const r = await fetch('data/cluster.json?v=' + Math.floor(Date.now() / 300e3), { cache: 'no-store' });
    if (!r.ok) return null;
    clusterCache = await r.json(); clusterT = Date.now(); return clusterCache;
  } catch { return null; }
}
function boxCluster(c, banda, A, B) {
  const nota = `<p class="cg-small" style="margin:6px 0 0">Solo <b>fonia</b>${c && c.agg ? `, ultimo aggiornamento del cluster <b>${hhmm(c.agg)} ${oraZona()}</b>` : ''}; call area dedotta dal nominativo. Uno spot non è un QSO: indicativo.</p>`;
  const tit = '<b>Attività SSB dal DX cluster – ultima ora</b>';
  if (!c || !Array.isArray(c.spot)) return `<div class="cg-cl">${tit}<p class="cg-small" style="margin:4px 0">Dati del cluster non disponibili in questo momento.</p>${nota}</div>`;
  const ora = Date.now(), sp = c.spot.filter(s => s.t >= ora - UN_ORA && s.t <= ora + 5 * 60e3);
  const righe = [];
  if (banda) {
    const tra = sp.filter(s => s.b === banda && ((s.ade === A && s.adx === B) || (s.ade === B && s.adx === A)));
    const zone = A === B ? `dentro la ${nomeArea(A)}` : `tra ${nomeArea(A)} e ${nomeArea(B)}`;
    const es = tra.slice(0, 3).map(s => `${esc(s.de)} ha spottato ${esc(s.dx)} su ${f1(s.f)} kHz alle ${hhmm(s.t)} ${oraZona()}`).join('; ');
    righe.push(`<li>Spot SSB ${zone} su <b>${banda}</b>: <b>${tra.length}</b>${es ? ' – ' + es : ''}.</li>`);
    const suB = sp.filter(s => s.b === banda);
    const cnt = {}; for (const s of suB) for (const a of new Set([s.ade, s.adx].filter(Boolean))) cnt[a] = (cnt[a] || 0) + 1;
    const det = Object.entries(cnt).sort((x, y) => y[1] - x[1]).map(([a, n]) => `${a === 'S' ? 'IS0' : 'Z' + a}=${n}`).join(', ');
    righe.push(`<li>Spot SSB con stazioni italiane su <b>${banda}</b>: <b>${suB.length}</b>${det ? ` (per call area: ${det})` : ''}.</li>`);
  }
  const perB = {}; for (const s of sp) if (s.b !== banda) perB[s.b] = (perB[s.b] || 0) + 1;
  const altre = BANDE.map(b => b[0]).filter(n => perB[n]).map(n => `${n} (${perB[n]})`).join(', ');
  righe.push(`<li>${banda ? 'Altre bande' : 'Bande'} con spot SSB italiani: ${altre || 'nessuna'}.</li>`);
  const vecchio = ora - c.agg > 45 * 60e3 ? `<p class="cg-small cg-err" style="margin:4px 0">Dati del cluster non recenti.</p>` : '';
  return `<div class="cg-cl">${tit}<ul>${righe.join('')}</ul>${vecchio}${nota}</div>`;
}

/* ---------- percorsi WSPR dell'ultima ora (data/wspr.json): dato digitale, solo indicativo ---------- */
const locLL = l => [(l.charCodeAt(1) - 65) * 10 + +l[3] + .5 - 90, (l.charCodeAt(0) - 65) * 20 + +l[2] * 2 + 1 - 180];
let wsprC = null, wsprCT = 0;
async function leggiWspr() {
  if (wsprC && Date.now() - wsprCT < 5 * 60e3) return wsprC;
  try { const r = await fetch('data/wspr.json?v=' + Math.floor(Date.now() / 300e3), { cache: 'no-store' }); wsprC = r.ok ? await r.json() : null; } catch { wsprC = null; }
  if (!wsprC) try {   // anteprima sul PC (nessun file data/): chiede direttamente a wspr.live
    const NB = { 1: '160 m', 3: '80 m', 7: '40 m', 14: '20 m', 18: '17 m', 21: '15 m', 24: '12 m', 28: '10 m' }, I = "'^I[A-Z]?[0-9]'";
    const q = `SELECT toUnixTimestamp(time), band, substring(tx_loc,1,4), substring(rx_loc,1,4), distance, snr+50-power FROM wspr.rx WHERE time > now() - INTERVAL 75 MINUTE AND match(tx_sign,${I}) AND match(rx_sign,${I}) AND distance BETWEEN 100 AND 1500 AND band IN (${Object.keys(NB)}) LIMIT 500 FORMAT JSONCompact`;
    const j = await (await fetch('https://db1.wspr.live/?query=' + encodeURIComponent(q))).json();
    wsprC = { ult: j.data.map(([t, b, tl, rl, km, x]) => [t * 1000, NB[b], tl, rl, +km, +x]) };
  } catch { wsprC = null; }
  wsprCT = Date.now(); return wsprC;
}
function boxWspr(w, banda, mid, D0) {
  const tit = '<b>Percorsi WSPR italiani – ultima ora</b>';
  if (!banda) return '';
  if (!w || !Array.isArray(w.ult)) return `<div class="cg-cl">${tit}<p class="cg-small" style="margin:4px 0">Dati WSPR non disponibili in questo momento.</p></div>`;
  const L = w.ult.filter(x => x[1] === banda && x[0] >= Date.now() - UN_ORA), ok = L.filter(x => x[5] >= 10).length;
  let simile = '';
  if (L.length) {   // il percorso più simile al vostro: distanza e punto medio vicini
    const sc = x => Math.abs(x[4] - D0) + distanza([0, ...puntoMedio([0, ...locLL(x[2])], [0, ...locLL(x[3])])], [0, ...mid]);
    const m = L.reduce((u, v) => sc(v) < sc(u) ? v : u);
    simile = ` – il più simile al vostro: ${esc(m[2])} → ${esc(m[3])}, ${m[4]} km, ${m[5] > 0 ? '+' : ''}${m[5]} dB alle ${hhmm(m[0])} ${oraZona()}`;
  }
  return `<div class="cg-cl">${tit}<ul><li>Su <b>${banda}</b>: <b>${L.length}</b> spot, di cui <b>${ok}</b> con segnale sufficiente per SSB${simile}.</li></ul>` +
    '<p class="cg-small" style="margin:4px 0 0">Stazioni automatiche a bassa potenza (wspr.live), segnale riportato a 100 W: da +10 dB su 2,5 kHz la fonia è normalmente possibile. Indicativo.</p></div>';
}

/* ---------- mappe (disegnate qui, senza servizi esterni) ---------- */
// contorno semplificato dell'Italia [lon, lat]
const IT = [[7.53,43.78],[8.2,43.9],[8.9,44.4],[9.8,44.07],[10.25,43.55],[10.5,42.95],[11.1,42.4],[11.8,42.05],[12.25,41.73],[12.62,41.45],[13.05,41.23],[13.6,41.2],[14.0,40.9],[14.25,40.8],[14.4,40.6],[14.98,40.25],[15.0,40.05],[15.6,40.0],[15.8,39.6],[16.05,39.1],[15.65,38.25],[15.64,38.0],[16.05,37.93],[16.55,38.4],[17.15,38.9],[17.1,39.25],[16.6,39.6],[16.5,40.1],[17.2,40.45],[17.98,40.05],[18.37,39.8],[18.5,40.15],[17.95,40.65],[16.87,41.12],[16.0,41.45],[15.9,41.65],[16.2,41.9],[15.9,41.95],[14.98,42.0],[14.2,42.47],[13.9,42.9],[13.6,43.55],[12.6,44.0],[12.25,44.4],[12.3,45.2],[12.6,45.5],[13.1,45.65],[13.75,45.65],[13.7,46.5],[12.4,46.7],[11.0,46.8],[10.45,46.5],[9.3,46.5],[8.4,46.4],[7.0,45.9],[6.8,45.1],[7.0,44.2]];
const SIC = [[12.4,37.8],[12.7,38.15],[13.35,38.2],[14.0,38.03],[15.1,38.15],[15.65,38.27],[15.09,37.5],[15.29,37.07],[15.1,36.65],[14.25,37.06],[13.58,37.3],[12.6,37.6]];
const SAR = [[9.2,41.25],[9.6,41.0],[9.7,40.3],[9.6,39.5],[9.55,39.15],[9.11,39.21],[8.6,38.9],[8.4,39.0],[8.5,39.9],[8.4,40.4],[8.3,40.56],[8.22,40.95],[8.4,40.84]];
const COR = [[9.4,43.0],[9.55,42.6],[9.4,41.9],[9.25,41.4],[8.8,41.6],[8.6,42.1],[8.65,42.5],[9.0,42.75]];
const MW = 300, MK = MW / ((19.2 - 6.2) * Math.cos(rad(42))), MH = Math.round((47.3 - 36.3) * MK);
const P = (lat, lon) => [((lon - 6.2) * MK * Math.cos(rad(42))).toFixed(1), ((47.3 - lat) * MK).toFixed(1)];
const poly = (pts, attr) => `<polygon points="${pts.map(([lo, la]) => P(la, lo).join(',')).join(' ')}" ${attr}/>`;
const terra = () => poly(COR, 'fill="var(--closed,#c9ced6)" opacity=".35"') +
  [IT, SIC, SAR].map(p => poly(p, 'fill="var(--closed,#c9ced6)" opacity=".55" stroke="var(--mute,#5f6b78)" stroke-width=".6"')).join('');
function cerchio(c, km) {   // cerchio di raggio km attorno a c=[lat,lon], come poligono [lon,lat]
  const out = [], d = km / RE, la = rad(c[0]), lo = rad(c[1]);
  for (let i = 0; i <= 360; i += 6) {
    const b = rad(i), la2 = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(b));
    out.push([deg(lo + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(la2))), deg(la2)]);
  }
  return out;
}
const IONO_PT = [['Roma', 41.80, 12.50], ['La Spezia', 44.10, 9.79], ['Gibilmanna', 37.90, 14.00]];
function mappaCollegamento(a, b, mid, vicina) {
  const [x1, y1] = P(a[2], a[3]), [x2, y2] = P(b[2], b[3]), [xm, ym] = P(mid[0], mid[1]);
  let s = `<svg class="cg-map" viewBox="0 0 ${MW} ${MH}" role="img" aria-label="Mappa del collegamento">${terra()}`;
  const iv = IONO_PT.find(i => i[0] === vicina);
  if (iv) { const [xi, yi] = P(iv[1], iv[2]); s += `<line x1="${xm}" y1="${ym}" x2="${xi}" y2="${yi}" stroke="var(--marg,#d9a400)" stroke-width="1.4" stroke-dasharray="4 3"/>`; }
  s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--foF2,#2f6fdc)" stroke-width="2.6"/>`;
  for (const [n, la, lo] of IONO_PT) { const [x, y] = P(la, lo), on = n === vicina;
    s += `<rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" fill="${on ? 'var(--marg,#d9a400)' : 'var(--med,#8a96a3)'}" transform="rotate(45 ${x} ${y})"/><text x="${+x + 8}" y="${+y + 4}" font-size="10" fill="${on ? 'var(--marg,#d9a400)' : 'var(--mute,#5f6b78)'}">${n}</text>`; }
  for (const [p, x, y] of [[a, x1, y1], [b, x2, y2]]) s += `<circle cx="${x}" cy="${y}" r="5" fill="var(--foF2,#2f6fdc)" stroke="#fff" stroke-width="1.5"/><text x="${+x + 8}" y="${+y - 6}" font-size="11" font-weight="700" fill="var(--ink,#1b1f24)">${esc(p[1])} (${p[0]})</text>`;
  return s + `<circle cx="${xm}" cy="${ym}" r="4.5" fill="#fff" stroke="var(--foF2,#2f6fdc)" stroke-width="2"/></svg>`;
}
function mappaZona(a, b, z) {
  let s = `<svg class="cg-map" viewBox="0 0 ${MW} ${MH}" role="img" aria-label="Zona di silenzio e copertura"><defs><pattern id="cg-hz" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--mute,#5f6b78)" stroke-width="1.3"/></pattern><clipPath id="cg-cl"><rect width="${MW}" height="${MH}"/></clipPath></defs><g clip-path="url(#cg-cl)">`;
  const c = [a[2], a[3]];
  if (z.chiusa) s += terra();
  else {
    s += poly(cerchio(c, z.fuori), 'fill="var(--open,#1f9d55)" fill-opacity=".22" stroke="var(--open,#1f9d55)" stroke-width="1.4"') + terra();
    if (z.salto > 0) s += poly(cerchio(c, z.salto), 'fill="url(#cg-hz)" stroke="var(--mute,#5f6b78)" stroke-width="1.4" stroke-dasharray="5 3"');
  }
  const [xa, ya] = P(a[2], a[3]), [xb, yb] = P(b[2], b[3]);
  s += `</g><circle cx="${xa}" cy="${ya}" r="5" fill="var(--foF2,#2f6fdc)" stroke="#fff" stroke-width="1.5"/><text x="${+xa + 7}" y="${+ya + 15}" font-size="11" font-weight="700" fill="var(--ink,#1b1f24)">${a[0]}</text>`;
  if (b[0] !== a[0]) s += `<circle cx="${xb}" cy="${yb}" r="4.5" fill="var(--marg,#d9a400)" stroke="#fff" stroke-width="1.2"/><text x="${+xb + 7}" y="${+yb - 5}" font-size="10" font-weight="700" fill="var(--ink,#1b1f24)">${b[0]}</text>`;
  return s + '</svg>';
}

/* ---------- previsione delle prossime 24 ore per la tratta (dalla previsione della pagina) ---------- */
function elevSole(lat, lon, t) {   // altezza del Sole in gradi (formula semplificata)
  const d = new Date(t), g = (t - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5;
  const decl = -23.44 * Math.cos(rad(360 / 365 * (g + 10)));
  const ha = rad((d.getUTCHours() + d.getUTCMinutes() / 60 + lon / 15 - 12) * 15);
  return deg(Math.asin(Math.sin(rad(lat)) * Math.sin(rad(decl)) + Math.cos(rad(lat)) * Math.cos(rad(decl)) * Math.cos(ha)));
}
const SSB_BANDE = BANDE.filter(([n, f]) => f < 30 && n !== '30 m');   // bande HF con fonia, 160 m compresi (30 m: niente fonia)
let prevCache = null, prevT = 0;
function prevStazioni() {
  if (typeof window.IONO_PREV !== 'function') return null;
  if (!prevCache || Date.now() - prevT > 10 * 60e3) { try { prevCache = window.IONO_PREV(); prevT = Date.now(); } catch (e) { prevCache = null; } }
  return prevCache;
}
function ionoAlle(T, pos, dati, prev) {   // ionosfera stimata nel punto pos all'istante T
  let d = dati;
  if (T > Date.now() + 20 * 60e3) {
    if (!prev) return null;
    d = {};
    for (const st of Object.keys(STAZ)) {
      const pts = prev[st] || []; let best = null;
      for (const p of pts) if (!best || Math.abs(p.t - T) < Math.abs(best.t - T)) best = p;
      d[st] = best && Math.abs(best.t - T) < 45 * 60e3 && best.fof2 ? { t: best.t, fof2: best.fof2, muf: best.muf, m: best.m, hmf2: best.hmf2 } : null;
    }
  }
  const s = stimaNelPunto(pos, d); if (!s || !s.fof2) return null;
  if (T > Date.now() + 20 * 60e3) s.foe = elevSole(pos[0], pos[1], T) > 10 ? 2.5 : null;   // giorno/notte per l'assorbimento
  return s;
}
function prossime24(r, dati) {
  const prev = prevStazioni(), t0 = Math.floor(Date.now() / H) * H, ore = [];
  for (let k = 0; k < 24; k++) {
    const T = k ? t0 + k * H + H / 2 : Date.now(), s = ionoAlle(T, r.mid, dati, prev);
    if (!s) { ore.push({ T, st: null }); continue; }
    const muf = mufAt(r.D, s);
    ore.push({ T, st: Object.fromEntries(SSB_BANDE.map(([n, f]) => [n, stato(f, r.D, s, muf, null)])) });
  }
  return ore;
}
const ORDINE = SSB_BANDE.map(b => b[0]);   // dalla più bassa alla più alta
function striscia(ore) {
  const cw = 19, rh = 16, lx = 46, bande = [...ORDINE].reverse(), W = lx + 24 * cw, Hh = 22 + rh * bande.length + 16;
  const COL = { open: 'var(--open,#1f9d55)', marg: 'var(--marg,#d9a400)', abs: 'var(--abs,#e07b39)', closed: 'var(--closed,#c9ced6)', es: 'var(--es,#8a4fd8)' };
  let s = `<svg class="cg-strip" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Bande nelle prossime 24 ore"><text x="0" y="14" font-size="9" fill="var(--mute,#5f6b78)">migliore</text>`;
  ore.forEach((o, k) => {
    const x = lx + k * cw;
    if (o.st) {
      const ap = ORDINE.filter(n => o.st[n] === 'open'), mg = ORDINE.filter(n => o.st[n] === 'marg');
      const m = ap.length ? ap[ap.length - 1] : mg.length ? mg[mg.length - 1] : '–';
      s += `<text x="${x + cw / 2 - .5}" y="14" font-size="9" font-weight="700" text-anchor="middle" fill="${ap.length ? 'var(--ink,#1b1f24)' : 'var(--mute,#5f6b78)'}">${m.replace(' m', '')}</text>`;
    }
    bande.forEach((n, i) => { const st = o.st ? o.st[n] : null;
      s += `<rect x="${x + 1}" y="${20 + i * rh + 1}" width="${cw - 2}" height="${rh - 2}" rx="2" fill="${st ? COL[st] : 'none'}" stroke="${st ? 'none' : 'var(--line,#dde2e8)'}"><title>${hhmm(o.T)} – ${n}: ${st ? TXT[st] : 'nessun dato'}</title></rect>`; });
    const h = +new Date(o.T).toLocaleString('it-IT', { hour: '2-digit', hour12: false, timeZone: oraTZ() });
    if (k === 0 || h % 3 === 0) s += `<text x="${x + 1}" y="${20 + bande.length * rh + 12}" font-size="9" fill="var(--mute,#5f6b78)">${k === 0 ? 'ora' : String(h).padStart(2, '0')}</text>`;
  });
  bande.forEach((n, i) => s += `<text x="0" y="${20 + i * rh + 11}" font-size="10" fill="var(--mute,#5f6b78)">${n}</text>`);
  return s + `<rect x="${lx}" y="18" width="${cw}" height="${bande.length * rh + 4}" fill="none" stroke="var(--ink,#1b1f24)" stroke-width="1.6" rx="3"/></svg>`;
}
function sintesi(ore) {   // es. "40 m dalle 7 alle 18; 80 m dalle 19 alle 6"
  const migl = ore.map(o => { if (!o.st) return null; const ap = ORDINE.filter(n => o.st[n] === 'open'); return ap.length ? ap[ap.length - 1] : null; });
  const out = []; let i = 0;
  while (i < migl.length) { let j = i; while (j + 1 < migl.length && migl[j + 1] === migl[i]) j++;
    const ora = k => +new Date(ore[k].T).toLocaleString('it-IT', { hour: '2-digit', hour12: false, timeZone: oraTZ() });
    if (migl[i]) out.push(`<b>${migl[i]}</b> ${i === 0 ? 'da adesso' : 'dalle ' + ora(i)} ${j === migl.length - 1 ? 'in poi' : 'alle ' + ((ora(j) + 1) % 24)}`);
    i = j + 1; }
  return out.length ? out.join('; ') + ` (ore ${oraZona()}).` : 'nessuna banda pienamente aperta nelle prossime 24 ore.';
}

/* ---------- zona di silenzio e copertura dalla provincia dell'utente ---------- */
function zona(f, s) {
  const hv = Math.max((s.hmf2 || hmFromM(s.m)) + 40, 240), fuori = hopMax(hv) * 0.97, day = s.foe != null && s.foe >= 1.8;
  if (day && f <= 2.0) return { chiusa: true, assorbita: true };
  let salto = null;
  for (let D = 0; D <= fuori; D += 10) if (f <= mufAt(Math.max(D, 30), s)) { salto = D; break; }
  if (salto == null) return { chiusa: true };
  const lim = day && f <= 4 ? Math.min(fuori, 500) : fuori;
  if (salto >= lim) return { chiusa: true, assorbita: day && f <= 4 };
  return { salto, fuori: lim, assorbita: day && f <= 4 };
}


/* ---------- PREVISIONE MODALITÀ CONTEST (dal 26/11/2026) ----------
   Dalla provincia dell'utente: quali capoluoghi raggiunge e su quale banda, adesso e nelle prossime 24 ore.
   Tutto calcolato nel browser con gli stessi dati e formule del calcolatore (nessun carico sul motore).
   Bande dei contest (niente WARC né 60 m). Dal 14/12/2026 contano come raggiungibili anche le bande "marginali"
   (tra FOT e MUF): in SSB sono disegnate in colore più chiaro ("al limite"), in CW valgono come aperte. */
const CB = [['160 m', 1.85, '#8a4fd8'], ['80 m', 3.65, '#e07b39'], ['40 m', 7.1, '#1f9d55'], ['20 m', 14.15, '#2f6fdc'], ['15 m', 21.2, '#d23d5b'], ['10 m', 28.5, '#d9a400']];
const CBC = Object.fromEntries(CB.map(b => [b[0], b[2]]));
function contestCalcola(me, dati) {
  const prev = prevStazioni(), t0 = Math.floor(Date.now() / H) * H, altre = Object.entries(PROV).filter(([k]) => k !== me[0]);
  const geo = altre.map(([k, v]) => { const a = [0, me[2], me[3]], b = [0, v[1], v[2]], D0 = distanza(a, b); return { k, nome: v[0], lat: v[1], lon: v[2], D0, D: Math.max(D0, 30), mid: puntoMedio(a, b) }; });
  const ore = [];
  for (let h = 0; h < 24; h++) {
    const T = h ? t0 + h * H + H / 2 : Date.now(), st = {};
    for (const g of geo) {
      const s = ionoAlle(T, g.mid, dati, prev); if (!s) { st[g.k] = null; continue; }
      const muf = mufAt(g.D, s); st[g.k] = CB.map(([, f]) => stato(f, g.D, s, muf, null));
    }
    ore.push({ T, st });
  }
  return { geo, ore, n: altre.length };
}
const apertaIn = (x, cw) => x === 'open' || x === 'marg';     // raggiungibile (aperta o al limite)
const limite = (x, cw) => x === 'marg' && !cw;                 // in SSB: al limite, colore più chiaro
const chiaro = c => `color-mix(in srgb, ${c} 45%, #ffffff)`;     // tinta schiarita (leggibile su fondo chiaro e scuro)
function contestLimite(C, h, cw) {   // province raggiungibili solo "al limite" per banda (solo SSB)
  return CB.map((b, i) => cw ? 0 : C.geo.filter(g => { const s = C.ore[h].st[g.k]; return s && s[i] === 'marg'; }).length);
}
function contestConti(C, h, cw) {   // province aperte per banda all'ora h
  return CB.map((b, i) => C.geo.filter(g => { const s = C.ore[h].st[g.k]; return s && apertaIn(s[i], cw); }).length);
}
function contestMappa(me, C, h, cw, banda) {
  let s = `<svg class="cg-map" viewBox="0 0 ${MW} ${MH}" role="img" aria-label="Province raggiungibili">${terra()}`;
  for (const g of C.geo) {
    const st = C.ore[h].st[g.k], [x, y] = P(g.lat, g.lon); let el;
    if (banda) {
      const i = CB.findIndex(b => b[0] === banda), v = st ? st[i] : null;
      const col = apertaIn(v, cw) ? 'var(--open,#1f9d55)' : v === 'abs' ? 'var(--abs,#e07b39)' : 'var(--closed,#c9ced6)';
      el = `<circle cx="${x}" cy="${y}" r="${apertaIn(v, cw) ? 4.2 : 3.2}" fill="${limite(v, cw) ? chiaro('#1f9d55') : col}" stroke="var(--card,#fff)" stroke-width=".7"/>`;
      g.tip = `${banda}: ${v ? (limite(v, cw) ? 'al limite' : apertaIn(v, cw) ? 'aperta' : TXT[v]) : 'nessun dato'}`;
    } else {
      const ap = st ? CB.filter((b, i) => apertaIn(st[i], cw)).map(b => b[0]) : [];
      const m = ap[ap.length - 1], lm = m && limite(st[CB.findIndex(b => b[0] === m)], cw);
      el = m ? `<circle cx="${x}" cy="${y}" r="4.2" fill="${lm ? chiaro(CBC[m]) : CBC[m]}" stroke="var(--card,#fff)" stroke-width=".7"/>`
        : `<circle cx="${x}" cy="${y}" r="3" fill="var(--closed,#c9ced6)"/>`;
      g.tip = m ? `banda migliore: ${m}${lm ? ' (al limite)' : ''}${ap.length > 1 ? ' – raggiungibile su: ' + ap.join(', ') : ''}` : 'non raggiungibile';
    }
    s += `<g class="cg-pv" data-k="${g.k}" style="cursor:pointer">${el}<circle cx="${x}" cy="${y}" r="7" fill="transparent"/><title>${esc(g.nome)} (${g.k}), ${Math.round(g.D0)} km – ${g.tip}. Clic: apri nel Calcolatore QSO</title></g>`;
  }
  const [xa, ya] = P(me[2], me[3]);
  return s + `<circle cx="${xa}" cy="${ya}" r="6.5" fill="#fff" stroke="var(--foF2,#2f6fdc)" stroke-width="2.5"/><text x="${+xa + 9}" y="${+ya + 4}" font-size="11" font-weight="700" fill="var(--ink,#1b1f24)">${me[0]} (tu)</text></svg>`;
}
function contestGriglia(C, cw) {
  const cw_ = 19, rh = 17, lx = 42, W = lx + 24 * cw_, Hh = 24 + rh * CB.length + 16;
  let s = `<svg class="cg-strip" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Province raggiungibili nelle prossime 24 ore"><text x="0" y="14" font-size="9" fill="var(--mute,#5f6b78)">migliore</text>`;
  C.ore.forEach((o, h) => {
    const n = contestConti(C, h, cw), x = lx + h * cw_, i = n.indexOf(Math.max(...n)), m = n[i] ? CB[i][0] : null;
    s += `<text x="${x + cw_ / 2}" y="14" text-anchor="middle" font-size="8.5" font-weight="700" fill="${m ? CBC[m] : 'var(--mute,#5f6b78)'}">${m ? m.replace(' m', '') : '–'}</text>`;
    CB.forEach(([b, , col], j) => {
      const y = 22 + j * rh;
      s += `<rect x="${x + 1}" y="${y + 1}" width="${cw_ - 2}" height="${rh - 2}" rx="2" fill="${col}" fill-opacity="${(0.08 + 0.85 * n[j] / C.n).toFixed(2)}"><title>${hhmm(h ? o.T - H / 2 : o.T)} – ${b}: ${n[j]} province</title></rect>`;
      if (n[j]) s += `<text x="${x + cw_ / 2}" y="${y + 12}" text-anchor="middle" font-size="7.5" fill="#fff" pointer-events="none">${n[j]}</text>`;
    });
    const hh = +new Date(o.T).toLocaleString('it-IT', { hour: '2-digit', hour12: false, timeZone: oraTZ() });
    if (h === 0 || hh % 3 === 0) s += `<text x="${x + 1}" y="${22 + CB.length * rh + 12}" font-size="9" fill="var(--mute,#5f6b78)">${h ? String(hh).padStart(2, '0') : 'ora'}</text>`;
  });
  CB.forEach(([b], j) => s += `<text x="0" y="${22 + j * rh + 12}" font-size="10" fill="var(--mute,#5f6b78)">${b}</text>`);
  return s + `<rect x="${lx}" y="20" width="${cw_}" height="${CB.length * rh + 4}" fill="none" stroke="var(--ink,#1b1f24)" stroke-width="1.6" rx="3"/></svg>`;
}
function contestSintesi(C, cw) {
  const best = C.ore.map((o, h) => { const n = contestConti(C, h, cw), i = n.indexOf(Math.max(...n)); return n[i] ? CB[i][0] : null; });
  const ora = h => +new Date(C.ore[h].T).toLocaleString('it-IT', { hour: '2-digit', hour12: false, timeZone: oraTZ() });
  const out = []; let i = 0;
  while (i < 24) { let j = i; while (j + 1 < 24 && best[j + 1] === best[i]) j++;
    if (best[i]) out.push(`<b>${best[i]}</b> ${i === 0 ? 'da adesso' : 'dalle ' + ora(i)} ${j === 23 ? 'in poi' : 'alle ' + (ora(j) + 1) % 24}`);
    i = j + 1; }
  return out.length ? out.join('; ') + ` (ore ${oraZona()}).` : 'nessuna banda aperta verso le altre province nelle prossime 24 ore.';
}
function mountContest(btnCalc, apriCalc) {
  const bar = document.querySelector('.bar');
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cg-btn cg-btn2';
  btn.innerHTML = 'Previsione<br>modalità contest'; btn.title = 'Quali province puoi collegare e su quale banda, adesso e nelle prossime 24 ore'; btn.setAttribute('aria-haspopup', 'dialog');
  btnCalc.after(btn);
  const opts = '<option value="">Scegli…</option>' + Object.entries(PROV).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => `<option value="${k}">${k} – ${esc(v[0])}</option>`).join('');
  const back = document.createElement('div'); back.className = 'cg-back';
  const pop = document.createElement('div'); pop.className = 'cg-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-labelledby', 'ct-tit');
  pop.innerHTML = `
    <button type="button" class="cg-x" aria-label="Chiudi">✕</button>
    <h2 id="ct-tit">Previsione modalità contest</h2>
    <p class="cg-small" style="margin:0">Quali province puoi collegare, e su quale banda, adesso e nelle prossime 24 ore. Previsione calcolata dalle misure delle ionosonde INGV, tra capoluoghi di provincia, per le bande dei contest (160, 80, 40, 20, 15 e 10 m). Scegli la tua provincia e il modo di emissione.</p>
    <form class="cg-row">
      <label>La tua provincia<select id="ct-a" required>${opts}</select></label>
      <label>Modo<span class="ct-modo"><button type="button" data-m="ssb" class="on">SSB</button><button type="button" data-m="cw">CW</button></span></label>
      <button type="submit" class="cg-btn" style="padding:8px 14px">Calcola</button>
    </form>
    <div class="cg-res" aria-live="polite"></div>
    <div style="display:flex;justify-content:flex-end;margin-top:10px"><button type="button" class="cg-close">Chiudi</button></div>`;
  document.body.appendChild(back); document.body.appendChild(pop);
  const res = pop.querySelector('.cg-res'), ia = pop.querySelector('#ct-a'), modo = pop.querySelector('.ct-modo');
  let cw = false, C = null, me = null, h = 0, banda = null;
  const open = () => { const r = btn.getBoundingClientRect(); pop.style.top = (r.bottom + window.scrollY + 10) + 'px'; back.classList.add('on'); pop.classList.add('on'); ia.focus(); };
  const close = () => { back.classList.remove('on'); pop.classList.remove('on'); };
  btn.addEventListener('click', open);
  back.addEventListener('click', () => { close(); btn.focus(); });
  pop.querySelector('.cg-x').addEventListener('click', () => { close(); btn.focus(); });
  pop.querySelector('.cg-close').addEventListener('click', () => { close(); btn.focus(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop.classList.contains('on')) { close(); btn.focus(); } });
  modo.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; cw = b.dataset.m === 'cw'; modo.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); if (C) disegna(); });

  const disegna = () => {
    const n = contestConti(C, h, cw), n0 = contestConti(C, 0, cw), nCw = contestConti(C, 0, true), max = C.n;
    const quando = h ? 'alle ' + hhmm(C.ore[h].T - H / 2) + ' ' + oraZona() : 'adesso', top = n.indexOf(Math.max(...n));
    const lim0 = contestLimite(C, 0, cw);
    const barre = CB.map(([b, , col], i) => `<div class="ct-br"><span class="ct-bl">${b}</span><span class="ct-bb" style="width:${Math.max(2, (n0[i] - lim0[i]) / max * 150)}px;background:${col}"></span>${lim0[i] ? `<span class="ct-bb" style="width:${lim0[i] / max * 150}px;background:${chiaro(col)};margin-left:-8px"></span>` : ''}<b>${n0[i]}</b>${lim0[i] ? `<span class="cg-small">(${lim0[i]} al limite)</span>` : ''}</div>`).join('');
    const ord = CB.map((b, i) => [b[0], n0[i]]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    const testo1 = ord.length ? `Su <b>${ord[0][0]}</b> raggiungi <b>${ord[0][1]}</b> capoluoghi su ${max}${ord[1] ? `, su <b>${ord[1][0]}</b> ${ord[1][1]}` : ''}.` : 'Adesso nessuna banda raggiunge le altre province.';
    const piuCw = !cw && CB.map((b, i) => [b[0], nCw[i] - n0[i]]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])[0];
    const leg = CB.map(([b, , c]) => `<span><i style="background:${c}"></i>${b}</span>`).join('') + (cw ? '' : `<span><i style="background:${chiaro('#8a96a3')}"></i>colore chiaro = al limite</span>`) + '<span><i style="background:var(--closed,#c9ced6)"></i>non raggiungibile</span>';
    const leg1 = '<span><i style="background:var(--open,#1f9d55)"></i>aperta</span>' + (cw ? '' : `<span><i style="background:${chiaro('#1f9d55')}"></i>al limite</span>`) + '<span><i style="background:var(--abs,#e07b39)"></i>assorbita</span><span><i style="background:var(--closed,#c9ced6)"></i>chiusa</span>';
    res.innerHTML = `
      <div class="cg-sec"><h3>1. Adesso: province raggiungibili per banda (${cw ? 'CW' : 'SSB'})</h3>
        <div class="cg-two"><div style="flex:1;min-width:220px">${barre}</div><div class="cg-col cg-small" style="max-width:260px">${testo1}${piuCw ? `<br><br>In <b>CW</b> i ${piuCw[0]} salgono di ${piuCw[1]} province: in telegrafia passano anche i segnali al limite.` : ''}</div></div></div>
      <div class="cg-sec"><h3>2. Mappa: dove arrivi e con che banda</h3>
        <div class="cg-zb ct-vista"><button type="button" data-b="" class="${banda ? '' : 'on'}">Banda migliore</button>${CB.map(([b], i) => `<button type="button" data-b="${b}" class="${banda === b ? 'on' : ''}${i === top && n[i] ? ' top' : ''}"${i === top && n[i] ? ` title="Banda con più province ${quando}: ${n[i]}"` : ''}>${b}</button>`).join('')}${n[top] ? `<span class="cg-small ct-top">in verde la banda con più province ${quando} (${n[top]})</span>` : ''}</div>
        <div class="cg-sl">ora<button type="button" class="cg-fr" data-d="-1" aria-label="Ora precedente">◀</button><input type="range" min="0" max="23" value="${h}" aria-label="Ora"><button type="button" class="cg-fr" data-d="1" aria-label="Ora successiva">▶</button><span class="cg-slh">${quando}</span></div>
        <div class="cg-two"><div class="cg-mapbox">${contestMappa(me, C, h, cw, banda)}</div>
        <div class="cg-col">${banda ? `Sui <b>${banda}</b> ${quando}: in verde le province raggiungibili (<b>${n[CB.findIndex(b => b[0] === banda)]}</b>${cw ? '' : ', in verde chiaro quelle al limite'}), in grigio quelle non raggiungibili (zona di silenzio o banda chiusa).` : `Ogni pallino è un capoluogo, colorato con la <b>banda più alta su cui lo raggiungi</b> (${quando}).`}<br><br>Passando sopra un pallino compaiono provincia, distanza e stato; <b>cliccandolo</b> si apre il Calcolatore QSO per quel collegamento.
        <div class="cg-leg">${banda ? leg1 : leg}</div></div></div></div>
      <div class="cg-sec"><h3>3. Il tuo contest: previsione delle prossime 24 h</h3>
        <div style="overflow-x:auto">${contestGriglia(C, cw)}</div>
        <p class="cg-small" style="margin:6px 0 0">Numero di capoluoghi raggiungibili per ogni ora e banda (colore più intenso = più province); in alto la banda con più province. In sintesi (${cw ? 'CW' : 'SSB'}): ${contestSintesi(C, cw)}</p></div>
      <ul class="cg-small ct-note">
        <li><b>Previsione</b> calcolata solo dalle misure delle ionosonde INGV (foF2, M(3000)F2, foE) e dalla previsione a 24 ore della pagina; non tiene conto di potenza, antenna, rumore e affollamento della banda.</li>
        <li><b>Tra capoluoghi</b>: lontano dalle ionosonde di Roma, La Spezia e Gibilmanna (Sardegna, estremo Nord-Est e Sud) la stima è meno precisa.</li>
        <li><b>Bande WARC</b> (30, 17, 12 m) escluse: nei contest non si usano; esclusi anche i 60 m.</li>
        <li><b>Al limite</b>: la frequenza è tra la FOT e la MUF. Conta come raggiungibile perché, dai percorsi WSPR italiani, la fonia passa in circa 6 casi su 10; in SSB è disegnata in colore più chiaro. In <b>CW</b>, che passa con segnali 20–25 dB più deboli, vale come aperta.</li>
        <li><b>Oltre 24 ore</b> non c’è previsione: per un contest di 48 ore riaprire la finestra il secondo giorno.</li>
        <li>Durante una <b>tempesta geomagnetica</b> (avviso in cima alla pagina) le ore future sono meno affidabili.</li></ul>`;
    res.querySelector('.ct-vista').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { banda = b.dataset.b || null; disegna(); } });
    res.querySelector('.cg-sl input').addEventListener('input', e => { h = +e.target.value; disegna(); res.querySelector('.cg-sl input').focus(); });
    res.querySelectorAll('.cg-sl .cg-fr').forEach(b => b.addEventListener('click', () => { h = Math.min(23, Math.max(0, h + +b.dataset.d)); disegna(); res.querySelector(`.cg-sl .cg-fr[data-d="${b.dataset.d}"]`).focus(); }));
    res.querySelectorAll('.cg-pv').forEach(g => g.addEventListener('click', () => { close(); apriCalc(me[0], g.dataset.k, () => open()); }));
  };
  window.addEventListener('phf-orario', () => { try { if (pop.classList.contains('on') && C) disegna(); } catch (e) {} });   // interruttore UTC / ora italiana
  pop.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    const a = trova(ia.value);
    if (!a) { res.innerHTML = '<p class="cg-err">Scegliere la propria provincia.</p>'; return; }
    res.innerHTML = '<p class="cg-small">Calcolo per tutti i capoluoghi…</p>';
    const dati = await datiAttuali();
    if (!Object.values(dati).some(Boolean)) { res.innerHTML = '<p class="cg-err">Nessun dato recente disponibile dalle ionosonde INGV (ultime 3 ore). Riprovare più tardi.</p>'; return; }
    me = a; h = 0; C = contestCalcola(a, dati); disegna();
  });
}

/* ---------- interfaccia ---------- */
const CSS = `
.cg-btn{font:inherit;padding:5px 11px;border-radius:7px;border:1px solid var(--foF2,#2f6fdc);background:var(--foF2,#2f6fdc);color:#fff;cursor:pointer;font-weight:600}
.cg-btn:hover{filter:brightness(1.1)}
.cg-back{position:fixed;inset:0;background:rgba(0,10,30,.45);z-index:900;display:none}
.cg-back.on{display:block}
.cg-pop{position:absolute;z-index:901;left:50%;transform:translateX(-50%);width:min(680px,calc(100% - 24px));max-height:none;background:var(--card,#fff);color:var(--ink,#1b1f24);border:1px solid var(--line,#dde2e8);border-radius:14px;box-shadow:0 18px 50px rgba(0,20,60,.35);padding:16px 18px 14px;display:none;box-sizing:border-box}
.cg-pop.on{display:block}
.cg-pop h2{margin:0 36px 4px 0;font-size:18px}
.cg-pop .cg-x{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:17px;border:1px solid var(--line,#dde2e8);background:var(--card,#fff);color:var(--ink,#1b1f24);font-size:18px;cursor:pointer}
.cg-row{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin:10px 0}
.cg-row label{display:flex;flex-direction:column;gap:3px;font-size:13px;color:var(--mute,#5f6b78)}
.cg-row select{font:inherit;font-size:15px;width:190px;max-width:100%;padding:7px 9px;border-radius:8px;border:1px solid var(--line,#dde2e8);background:var(--bg,#f6f7f9);color:var(--ink,#1b1f24)}
.cg-res{margin-top:6px;font-size:14px}
.cg-big{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:var(--bg,#f6f7f9);border:1px solid var(--line,#dde2e8);border-radius:12px;padding:10px 14px;margin:8px 0}
.cg-big .cg-band{font-size:34px;font-weight:800;color:var(--open,#1f9d55);line-height:1}
.cg-big .cg-band.none{color:var(--muf,#d23d5b);font-size:22px}
.cg-chips{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0}
.cg-chip{font-size:12px;font-weight:600;padding:3px 7px;border-radius:6px;color:#fff}
.cg-chip.open{background:var(--open,#1f9d55)}.cg-chip.marg{background:var(--marg,#d9a400);color:#222}.cg-chip.closed{background:var(--closed,#c9ced6);color:var(--mute,#5f6b78)}
.cg-chip.abs{background:var(--abs,#e07b39)}.cg-chip.es{background:var(--es,#8a4fd8)}
.cg-close{font:inherit;font-weight:600;padding:8px 18px;border-radius:8px;border:1px solid var(--line,#dde2e8);background:var(--bg,#f6f7f9);color:var(--ink,#1b1f24);cursor:pointer}
.cg-close:hover{border-color:var(--mute,#5f6b78)}
.cg-err{color:var(--muf,#d23d5b);font-weight:600}
.cg-small{font-size:12px;color:var(--mute,#5f6b78)}
.cg-cl{background:var(--bg,#f6f7f9);border:1px dashed var(--line,#dde2e8);border-radius:12px;padding:8px 12px;margin:8px 0;font-size:13px}
.cg-cl ul{margin:4px 0;padding-left:18px}.cg-cl li{margin:2px 0}
.cg-ssb{display:inline-block;font-size:12px;font-weight:700;padding:2px 7px;border-radius:6px;background:var(--foF2,#2f6fdc);color:#fff;margin-left:6px;vertical-align:middle}

.cg-verdi{display:flex;flex-direction:column;gap:4px;margin-left:auto;align-items:flex-end}
.cg-verdi .cg-chip{white-space:nowrap}
.cg-sec{border-top:1px solid var(--line,#dde2e8);margin-top:12px;padding-top:8px}
.cg-sec h3{margin:0 0 6px;font-size:15px}
.cg-two{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}
.cg-mapbox{flex:0 0 280px;max-width:100%}
.cg-map{width:100%;height:auto;display:block;background:var(--bg,#f6f7f9);border-radius:10px}
.cg-col{flex:1;min-width:240px;font-size:13px}
.cg-col .cg-cl{margin:6px 0}
.cg-strip{display:block;min-width:500px;width:100%;height:auto}
.cg-leg{display:flex;gap:10px;flex-wrap:wrap;font-size:11px;color:var(--mute,#5f6b78);margin-top:4px}
.cg-leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}
.cg-zb{display:flex;flex-wrap:wrap;gap:5px;margin:4px 0}
.cg-zb button{font:inherit;font-size:12px;font-weight:700;padding:3px 9px;border-radius:6px;border:1px solid var(--line,#dde2e8);background:var(--bg,#f6f7f9);color:var(--mute,#5f6b78);cursor:pointer}
.cg-zb button.on{background:var(--foF2,#2f6fdc);border-color:var(--foF2,#2f6fdc);color:#fff}
.cg-sl{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--mute,#5f6b78);margin:6px 0 8px}
.cg-sl input{flex:1}
.cg-fr{font:inherit;font-size:13px;line-height:1;padding:4px 9px;border-radius:6px;border:1px solid var(--line,#dde2e8);background:var(--bg,#f6f7f9);color:var(--ink,#1b1f24);cursor:pointer}
.cg-fr:hover{border-color:var(--foF2,#2f6fdc)}
.cg-slh{min-width:84px;text-align:right}
.cg-ok{color:var(--open,#1f9d55);font-weight:700}
.cg-btn2{background:#c2570c;border-color:#c2570c;line-height:1.1;font-size:13px;padding:3px 10px;text-align:center}
.ct-modo{display:inline-flex;border:1px solid var(--line,#dde2e8);border-radius:8px;overflow:hidden}
.ct-modo button{font:inherit;font-weight:700;font-size:14px;padding:6px 14px;border:0;background:var(--bg,#f6f7f9);color:var(--mute,#5f6b78);cursor:pointer}
.ct-modo button.on{background:var(--foF2,#2f6fdc);color:#fff}
.ct-br{display:flex;align-items:center;gap:8px;font-size:13px;margin:3px 0}
.ct-bl{width:44px;color:var(--mute,#5f6b78)}
.ct-bb{height:12px;border-radius:3px;display:inline-block}
.ct-note{margin:10px 0 0;padding-left:18px}.ct-note li{margin:2px 0}
.cg-zb button.top{background:var(--open,#1f9d55);border-color:var(--open,#1f9d55);color:#fff}
.cg-zb button.top.on{background:var(--foF2,#2f6fdc);border-color:var(--open,#1f9d55);box-shadow:0 0 0 2px var(--open,#1f9d55)}
.ct-top{align-self:center;margin-left:4px}
`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const f1 = v => v == null ? '–' : v.toFixed(1).replace('.', ',');
// orari: UTC (predefinito) oppure ora italiana, secondo l'interruttore in testata della pagina (dal 21/12/2026)
const oraUTC = () => { try { return !window.PHF_ORARIO || window.PHF_ORARIO.utc !== false; } catch (e) { return true; } };
const oraTZ = () => oraUTC() ? 'UTC' : 'Europe/Rome', oraZona = () => oraUTC() ? 'UTC' : 'ora it.';
const hhmm = t => new Date(t).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: oraTZ() });
function trova(txt) {
  const q = String(txt || '').trim().toUpperCase(); if (!q) return null;
  const sig = q.slice(0, 2);
  if (PROV[sig] && (q.length === 2 || q[2] === ' ' || q[2] === '–' || q[2] === '-')) return [sig, ...PROV[sig]];
  const norm = s => s.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z]/g, '');
  const nq = norm(q);
  for (const [k, v] of Object.entries(PROV)) if (norm(v[0]) === nq || norm(v[0]).startsWith(nq) && nq.length >= 4) return [k, ...v];
  return null;
}

function mount() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const bar = document.querySelector('.bar'); if (!bar) return;
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cg-btn';
  btn.textContent = 'Calcolatore QSO'; btn.title = 'Calcolatore per QSO in tempo reale (previsione): banda consigliata tra due province'; btn.setAttribute('aria-haspopup', 'dialog');
  const reload = document.getElementById('reload');
  reload && reload.nextSibling ? bar.insertBefore(btn, reload.nextSibling) : bar.appendChild(btn);

  const opts = '<option value="">Scegli…</option>' + Object.entries(PROV).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => `<option value="${k}">${k} – ${esc(v[0])}</option>`).join('');
  const back = document.createElement('div'); back.className = 'cg-back';
  const pop = document.createElement('div'); pop.className = 'cg-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-labelledby', 'cg-tit');
  pop.innerHTML = `
    <button type="button" class="cg-x" aria-label="Chiudi">✕</button>
    <h2 id="cg-tit">Calcolatore per QSO in tempo reale (previsione) <span class="cg-ssb">SSB</span></h2>
    <p class="cg-small" style="margin:0">Banda consigliata per un collegamento tra due province, in base agli <b>ultimi dati reali</b> delle ionosonde INGV; le prossime 24 ore e la zona di silenzio sono una previsione calcolata dagli stessi dati. <b>Il risultato è rivolto al collegamento in SSB (fonia).</b> Scegliere le due province dai menu (con il menu aperto si può digitare la sigla per trovarla subito).</p>
    <form class="cg-row">
      <label>La tua provincia<select id="cg-a" required>${opts}</select></label>
      <label>Provincia del corrispondente<select id="cg-b" required>${opts}</select></label>
      <button type="submit" class="cg-btn" style="padding:8px 14px">Calcola</button>
      <div class="cg-verdi" aria-label="Bande aperte adesso"></div>
    </form>
    <div class="cg-res" aria-live="polite"></div>
    <div style="display:flex;justify-content:flex-end;margin-top:10px"><button type="button" class="cg-close">Chiudi</button></div>`;
  document.body.appendChild(back); document.body.appendChild(pop);
  const res = pop.querySelector('.cg-res'), ia = pop.querySelector('#cg-a'), ib = pop.querySelector('#cg-b'), verdi = pop.querySelector('.cg-verdi');

  const open = () => {
    // posizione vicino al pulsante: funziona anche quando la pagina è dentro un riquadro alto e fisso (sito della sezione)
    const r = btn.getBoundingClientRect();
    pop.style.top = (r.bottom + window.scrollY + 10) + 'px';
    back.classList.add('on'); pop.classList.add('on'); ia.focus();
  };
  let dopo = null;   // se aperto dalla finestra contest: alla chiusura si torna lì
  const close = () => { back.classList.remove('on'); pop.classList.remove('on'); if (dopo) { const f = dopo; dopo = null; f(); } else btn.focus(); };
  btn.addEventListener('click', open);
  back.addEventListener('click', close);
  pop.querySelector('.cg-x').addEventListener('click', close);
  pop.querySelector('.cg-close').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop.classList.contains('on')) close(); });

  pop.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    const a = trova(ia.value), b = trova(ib.value);
    if (!a || !b) { res.innerHTML = `<p class="cg-err">Provincia non riconosciuta: ${esc(!a ? ia.value : ib.value) || '(vuota)'}. Usare la sigla di due lettere, es. RM, MI, NA.</p>`; return; }
    res.innerHTML = '<p class="cg-small">Lettura degli ultimi dati INGV…</p>';
    const dati = await datiAttuali();
    const r = suggerisci(a, b, dati);
    if (r.err) { res.innerHTML = `<p class="cg-err">${esc(r.err)}</p>`; return; }
    const pesi = r.s.pesi.filter(p => p[1] >= 0.05).map(p => `${esc(p[0])} ${Math.round(p[1] * 100)}%`).join(', ');
    const tipo = r.D0 < 30 ? 'stessa zona: in HF si lavora in NVIS (antenne basse, onda quasi verticale); a questa distanza vanno bene anche le VHF/UHF'
      : r.D0 <= 300 ? 'collegamento NVIS (antenne basse che irradiano verso l’alto)' : 'collegamento a un salto sullo strato F2';
    let big;
    if (r.best) {
      big = `<div><div class="cg-small">Banda consigliata per SSB</div><div class="cg-band">${r.best.n}</div></div>
             <div class="cg-small" style="flex:1;min-width:200px">${r.alt ? `Alternativa più sicura: <b>${r.alt.n}</b>. ` : ''}${r.marg.length ? `Al limite (tra FOT e MUF): ${r.marg.map(x => x.n).join(', ')}. ` : ''}${r.esBands.length ? `Possibile via E sporadico: ${r.esBands.map(x => x.n).join(', ')}.` : ''}</div>`;
    } else if (r.marg.length) {
      big = `<div><div class="cg-small">Nessuna banda pienamente aperta</div><div class="cg-band none">Prova ${r.marg[r.marg.length - 1].n} (al limite)</div></div>`;
    } else {
      big = `<div><div class="cg-small">Risultato</div><div class="cg-band none">Nessuna banda HF utile adesso</div></div>`;
    }
    const vicina = r.s.pesi[0] ? r.s.pesi[0][0] : null;
    const dIono = vicina ? Math.min(...IONO_PT.filter(i => i[0] === vicina).map(i => distanza([0, ...r.mid], [0, i[1], i[2]]))) : null;
    const aff = dIono == null ? '' : dIono <= 300 ? '<span class="cg-ok">stima affidabile</span>' : dIono <= 600 ? '<b>stima indicativa</b>' : '<span class="cg-err">stima incerta</span>';
    const vicinoA = Object.entries(PROV).reduce((m, [k, v]) => { const d = distanza([0, ...r.mid], [0, v[1], v[2]]); return !m || d < m[1] ? [v[0], d] : m; }, null);
    verdi.innerHTML = r.righe.filter(x => x.st === 'open' && x.f < 30 && x.n !== '30 m').map(x => `<span class="cg-chip open" title="${x.f} MHz">${x.n} aperta</span>`).join('');
    const ore = prossime24(r, dati), conPrev = ore.slice(1).some(o => o.st);
    res.innerHTML = `
      <p style="margin:6px 0"><b>${esc(a[1])} (${a[0]}) ↔ ${esc(b[1])} (${b[0]})</b>: circa <b>${Math.round(r.D0)} km</b> – ${tipo}.</p>
      <div class="cg-big">${big}</div>
      <div class="cg-sec"><h3>1. Il collegamento</h3>
        <div class="cg-two"><div class="cg-mapbox">${mappaCollegamento(a, b, r.mid, vicina)}</div>
        <div class="cg-col"><p style="margin:0 0 6px">Distanza <b>${Math.round(r.D0)} km</b> · punto medio vicino a <b>${esc(vicinoA[0])}</b>${vicina ? ` · ionosonda <b>${esc(vicina)}</b> a <b>${Math.round(dIono)} km</b> → ${aff}` : ''}</p>
        <div class="cg-spot"><p class="cg-small">Lettura degli spot del DX cluster…</p></div></div></div>
        <p class="cg-small" style="margin:8px 0 0">MUF stimata per ${Math.round(r.D)} km: <b>${f1(r.muf)} MHz</b> · FOT (85%): <b>${f1(r.fot)} MHz</b> · foF2 al punto medio: ${f1(r.s.fof2)} MHz${r.s.ftes ? ` · ftEs: ${f1(r.s.ftes)} MHz` : ''}${r.day ? ' · di giorno: 160 m e, oltre 500 km, 80 m penalizzati dallo strato D' : ''}.<br>
        Ionosfera stimata nel punto a metà strada pesando le ionosonde: ${pesi}. Dati delle ${hhmm(r.s.t)} ${oraZona()}. Oltre 300 km dalla ionosonda la stima è “indicativa”, oltre 600 km “incerta”. Calcolo tra i capoluoghi di provincia: è un’indicazione, la verifica vera resta l’ascolto in banda.</p></div>
      <div class="cg-sec"><h3>2. Le prossime 24 ore per ${esc(a[1])}–${esc(b[1])}</h3>
        <div style="overflow-x:auto">${striscia(ore)}</div>
        <div class="cg-leg"><span><i style="background:var(--open,#1f9d55)"></i>aperta</span><span><i style="background:var(--marg,#d9a400)"></i>marginale</span><span><i style="background:var(--abs,#e07b39)"></i>assorbita</span><span><i style="background:var(--closed,#c9ced6)"></i>chiusa</span><span>· riquadro = adesso · in alto la banda migliore per ogni ora (ora italiana)</span></div>
        <p class="cg-small" style="margin:6px 0 0">${conPrev ? 'In sintesi: ' + sintesi(ore) + ' I 30 m non compaiono: lì la fonia non è ammessa.' : 'Previsione delle prossime ore non disponibile (la pagina non ha ancora caricato i dati delle ionosonde): è mostrata solo la colonna di adesso.'}</p></div>
      <div class="cg-sec"><h3>3. Zona di silenzio e copertura da ${esc(a[1])}</h3>
        <div class="cg-zb">${ORDINE.map(n => `<button type="button" data-b="${n}">${n}</button>`).join('')}</div>
        <div class="cg-sl">ora<button type="button" class="cg-fr" data-d="-1" aria-label="Ora precedente">◀</button><input type="range" min="0" max="${conPrev ? 23 : 0}" value="0" aria-label="Ora"><button type="button" class="cg-fr" data-d="1" aria-label="Ora successiva">▶</button><span class="cg-slh"></span></div>
        <div class="cg-two"><div class="cg-mapbox cg-zmap"></div><div class="cg-col cg-ztxt"></div></div></div>
      <p class="cg-small" style="margin:10px 0 0">Previsione calcolata solo dalle misure delle ionosonde INGV (foF2, M(3000)F2, foE); non tiene conto di potenza, antenna e rumore. Gli spot del cluster e WSPR sono il controllo reale.</p>`;
    // zona di silenzio: banda e ora scelte dall'utente
    const zb = res.querySelector('.cg-zb'), sl = res.querySelector('.cg-sl input'), slh = res.querySelector('.cg-slh');
    let zBanda = r.best ? r.best.n : '40 m';
    if (!ORDINE.includes(zBanda)) zBanda = '40 m';
    const disegna = () => {
      const k = +sl.value, o = ore[k], f = BANDE.find(x => x[0] === zBanda)[1];
      zb.querySelectorAll('button').forEach(x => x.classList.toggle('on', x.dataset.b === zBanda));
      slh.textContent = k ? hhmm(o.T - H / 2) + ' ' + oraZona() : 'adesso';
      const s = ionoAlle(o.T, [a[2], a[3]], dati, prevStazioni());
      const zbox = res.querySelector('.cg-zmap'), ztxt = res.querySelector('.cg-ztxt');
      if (!s) { zbox.innerHTML = mappaZona(a, b, { chiusa: true }); ztxt.innerHTML = '<p class="cg-small">Dati non disponibili per quest’ora.</p>'; return; }
      const z = zona(f, s), stB = o.st ? o.st[zBanda] : null;
      zbox.innerHTML = mappaZona(a, b, z);
      const quando = `Sui <b>${zBanda}</b> ${k ? 'alle <b>' + hhmm(o.T - H / 2) + ' ' + oraZona() + '</b>' : '<b>adesso</b>'}:`;
      const corr = b[0] === a[0] ? '' : `<p style="margin:8px 0 0">${esc(b[1])} (${Math.round(r.D0)} km): ${stB ? `banda <b>${TXT[stB]}</b>` : 'nessun dato'}${stB === 'closed' && !z.chiusa && r.D0 < z.salto ? ' – è dentro la zona di silenzio' : ''}.</p>`;
      ztxt.innerHTML = z.chiusa
        ? `<p style="margin:0">${quando}</p><p style="margin:8px 0 0">${z.assorbita ? 'la banda è <b>assorbita</b> dallo strato D (di giorno).' : 'la banda è <b>chiusa</b> a tutte le distanze: la frequenza supera la MUF anche per i collegamenti lunghi.'}</p>${corr}`
        : `<p style="margin:0">${quando}</p><p style="margin:8px 0 0">${z.salto > 0 ? `<b>Zona di silenzio</b> (tratteggio) fino a circa <b>${Math.round(z.salto / 10) * 10} km</b>: dentro l’anello non si arriva via ionosfera.` : '<b>Nessuna zona di silenzio</b>: si arriva anche vicino (NVIS).'}</p><p style="margin:8px 0 0"><b>Coperto con un salto</b> (verde) ${z.salto > 0 ? 'da ' + Math.round(z.salto / 10) * 10 + ' ' : ''}fino a circa <b>${Math.round(z.fuori / 100) * 100} km</b>${z.assorbita ? ' (di giorno l’assorbimento limita la portata)' : ''}.</p>${corr}<p class="cg-small" style="margin:8px 0 0">Spostando il cursore dell’ora l’anello si allarga o si stringe. Stima con la ionosfera sopra ${esc(a[1])}.</p>`;
    };
    zb.addEventListener('click', e => { const t = e.target.closest('button'); if (t) { zBanda = t.dataset.b; disegna(); } });
    sl.addEventListener('input', disegna);
    res.querySelectorAll('.cg-sl .cg-fr').forEach(b => b.addEventListener('click', () => { sl.value = Math.min(+sl.max, Math.max(0, +sl.value + +b.dataset.d)); disegna(); }));
    disegna();
    const bandaCl = r.best ? r.best.n : r.marg.length ? r.marg[r.marg.length - 1].n : null;
    const spot = res.querySelector('.cg-spot');
    const cl = boxCluster(await leggiCluster(), bandaCl, AREA_DI[a[0]], AREA_DI[b[0]]);
    spot.innerHTML = cl + boxWspr(await leggiWspr(), bandaCl, r.mid, r.D0);
  });
  window.addEventListener('phf-orario', () => { if (pop.classList.contains('on') && res.querySelector('.cg-big')) pop.querySelector('form').requestSubmit(); });   // interruttore UTC / ora italiana
  mountContest(btn, (sa, sb, poi) => { open(); ia.value = sa; ib.value = sb; dopo = poi || null; pop.querySelector('form').requestSubmit(); });
}
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', mount) : mount();
})();
