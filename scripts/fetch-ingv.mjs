// Scarica i dati delle ionosonde INGV italiane e gli ionogrammi, e li salva in ./data
// Eseguito da GitHub Actions ogni 15 minuti (vedi .github/workflows/aggiorna.yml).
// Node 18+ (fetch integrato), nessuna dipendenza.
//
// Dati: INGV eSWua, licenza CC BY 4.0 – doi:10.13127/ESWUA/HF
// Per rispetto dei server INGV si scaricano solo le ultime ore; lo storico (4 giorni)
// viene riletto dalla versione già pubblicata del sito.
import { mkdir, writeFile, readFile } from 'node:fs/promises';

const OUT = process.env.OUT_DIR || 'data';
const WS = 'http://ws-eswua.rm.ingv.it/swit/ais/records/';
const AIS = 'dt,fof2,muf3000f2,m3000f2,aip_foe,ftes,h_es,aip_hmf2,fof2_med_27_days';
const DPS = 'dt,fof2,muf3000f2,m3000f2,foe,foes,h_es,fof2_med_27_days';
const STATIONS = {
  rm041:  { fields: AIS, vert: 'http://ionos.ingv.it/Roma/LATEST.GIF' },
  sp044:  { fields: AIS, vert: 'http://ionos.ingv.it/Spezia/LATEST.GIF' },
  ro041:  { fields: DPS },
  gm037d: { fields: DPS },
};
const OBLIQUE = ['Rocca', 'Aquila', 'Duronia', 'CTesino', 'Lampedusa'];
const DAYS = 4, H = 3600e3;
const UA = { 'User-Agent': 'PropagazioneHF-Italia/1.0 (pagina per radioamatori, GitHub Actions)' };
const pad = n => String(n).padStart(2, '0');
const fmt = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:00`;

async function get(url, ms = 45000, tries = 3) {
  for (let i = 1; ; i++) {
    try { return await fetch(url, { headers: UA, signal: AbortSignal.timeout(ms) }); }
    catch (e) { if (i >= tries) throw e; await new Promise(r => setTimeout(r, 3000 * i)); }
  }
}

// formato comune, indipendente dal tipo di ionosonda (AIS-INGV/Autoscala o Digisonde/ARTIST)
const n = v => (v === null || v === undefined || v === '' || isNaN(+v)) ? null : +v;
const norm = r => ({
  dt: r.dt, fof2: n(r.fof2), muf: n(r.muf3000f2), m: n(r.m3000f2),
  foe: n(r.aip_foe ?? r.foe), ftes: n(r.ftes ?? r.foes), hes: n(r.h_es),
  hmf2: n(r.aip_hmf2), // le Digisonde danno solo h'F2 (altezza virtuale): la pagina stima hmF2 da M(3000)
  med: n(r.fof2_med_27_days),
});

async function range(st, fields, from, to) {
  const url = `${WS}ws${st}_auto?include=${fields}&filter=dt,ge,${encodeURIComponent(fmt(from))}&filter=dt,lt,${encodeURIComponent(fmt(to))}`;
  const r = await get(url);
  if (!r.ok) throw new Error(`${st}: HTTP ${r.status}`);
  return ((await r.json()).records || []).map(norm);
}

async function station(st, cfg) {
  const now = Date.now();
  let old = [];
  try { old = JSON.parse(await readFile(`${OUT}/${st}.json`, 'utf8')).records || []; } catch {}
  const lastOld = old.length ? Date.parse(old.at(-1).dt.replace(' ', 'T') + 'Z') : 0;
  const fresh = [];
  if (now - lastOld < 12 * H) {
    fresh.push(...await range(st, cfg.fields, new Date(lastOld - 2 * H), new Date(now + H)));   // solo le ultime ore
  } else {
    let falliti = 0;                                                                              // primo avvio: 4 giorni a blocchi di 12 h
    for (let k = 0; k < DAYS * 2; k++) {                                                          // (un blocco fallito non blocca gli altri)
      try { fresh.push(...await range(st, cfg.fields, new Date(now - (k + 1) * 12 * H), new Date(now - k * 12 * H + (k ? 0 : H)))); }
      catch (e) { falliti++; console.error('blocco', k, st, e.message); }
    }
    if (!fresh.length) throw new Error(`${st}: nessun dato nei 4 giorni (${falliti} blocchi falliti)`);
  }
  const byDt = new Map(old.map(x => [x.dt, x]));
  for (const x of fresh) byDt.set(x.dt, x);
  const cut = fmt(new Date(now - DAYS * 86400e3));
  let recs = [...byDt.values()].filter(x => x.dt >= cut).sort((a, b) => a.dt < b.dt ? -1 : 1);
  // stazioni a 5 minuti: si tiene un valore ogni 15 minuti (più l'ultimo), per file leggeri e confronti omogenei
  const last = recs.at(-1);
  recs = recs.filter(x => +x.dt.slice(14, 16) % 15 === 0 || x === last);
  return { station: st, updated: new Date().toISOString(), newRecords: fresh.length,
           source: 'INGV eSWua – doi:10.13127/ESWUA/HF – CC BY 4.0', records: recs, grezzi: fresh };
}

async function saveImage(url, file) {
  const r = await get(url, 30000, 2);
  if (!r.ok || !/^image\//.test(r.headers.get('content-type') || '')) return false;
  await writeFile(`${OUT}/img/${file}`, Buffer.from(await r.arrayBuffer()));
  return true;
}

await mkdir(`${OUT}/img`, { recursive: true });
let ok = 0;
for (const [st, cfg] of Object.entries(STATIONS)) {
  try {
    const { grezzi, ...d } = await station(st, cfg);
    await writeFile(`${OUT}/${st}.json`, JSON.stringify(d));
    await writeFile(`${OUT}/grezzi-${st}.json`, JSON.stringify(grezzi));   // misure scaricate in questo giro, a piena risoluzione (per l'archivio storico)
    console.log(st, d.records.length, 'record (nuovi:', d.newRecords + '), ultimo', d.records.at(-1)?.dt);
    ok++;
  } catch (e) { console.error('ERRORE', st, e.message); }
}

let meta = {};
try { meta = JSON.parse(await readFile(`${OUT}/img/meta.json`, 'utf8')); } catch {}
for (const [st, cfg] of Object.entries(STATIONS)) if (cfg.vert) {
  try { if (await saveImage(cfg.vert, `vert-${st}.gif`)) meta[`vert-${st}`] = new Date().toISOString(); } catch (e) { console.error('img', st, e.message); }
}
const base = Math.floor((Date.now() - 5 * 60e3) / 300e3) * 300e3;
for (const rx of OBLIQUE) {
  let saved = false;
  for (let k = 0; k < 12 && !saved; k++) {
    const t = base - k * 300e3, d = new Date(t);
    const p = `${d.getUTCFullYear()}/${pad(d.getUTCMonth() + 1)}/${pad(d.getUTCDate())}/${pad(d.getUTCHours())}`;
    const f = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}.${pad(d.getUTCMinutes())}.00Z.png`;
    try { if (await saveImage(`http://iononet.ingv.it/images/ionodati/Ionogrammi/${rx}/Montelibretti/${p}/${f}`, `obl-${rx}.png`)) { meta[`obl-${rx}`] = new Date(t).toISOString(); saved = true; } } catch {}
  }
  console.log('obliquo', rx, saved ? meta[`obl-${rx}`] : 'non disponibile');
}
// immagini del Sole (NASA/SDO, 512 px): copiate sul nostro sito, che le serve più in fretta (dal 15/12/2026)
for (const f of ['HMIIC', '0193']) {
  const url = `https://sdo.gsfc.nasa.gov/assets/img/latest/latest_512_${f}.jpg`;
  try {
    const r = await get(url, 30000, 2), tipo = r.headers.get('content-type') || '';
    if (r.ok && /^image\//.test(tipo)) { await writeFile(`${OUT}/img/sole-${f}.jpg`, Buffer.from(await r.arrayBuffer())); meta[`sole-${f}`] = new Date().toISOString(); }
    else console.log(`::warning title=Immagine del Sole non copiata::${f}: HTTP ${r.status}, ${tipo}`);
  } catch (e) { console.log(`::warning title=Immagine del Sole non copiata::${f}: ${e.message}${e.cause ? ' (' + e.cause.code + ')' : ''}`); }
}
await writeFile(`${OUT}/img/meta.json`, JSON.stringify(meta));
// INGV che non risponde (es. HTTP 502): si pubblicano gli ultimi dati recuperati dal sito e il giro prosegue
// (WSPR, cluster, ionogrammi obliqui, archivio). Errore, e quindi mail di GitHub, solo se mancano del tutto i dati
// oppure se l'ultimo dato INGV ha più di 3 ore, e in quel caso una sola volta all'ora (giro delle :50).
if (!ok) {
  let ultimo = 0;
  for (const st of Object.keys(STATIONS)) {
    try { const r = JSON.parse(await readFile(`${OUT}/${st}.json`, 'utf8')).records || []; const t = r.length ? Date.parse(r.at(-1).dt.replace(' ', 'T') + 'Z') : 0; if (t > ultimo) ultimo = t; } catch {}
  }
  const ore = ultimo ? (Date.now() - ultimo) / H : Infinity;
  const quando = ultimo ? `${new Date(ultimo).toISOString().slice(0, 16)}Z, ${ore.toFixed(1)} h fa` : 'nessun dato pubblicato';
  if (!ultimo || (ore > 3 && new Date().getUTCMinutes() >= 45)) {
    console.error(`Nessuna stazione aggiornata: ultimo dato INGV ${quando}`); process.exit(1);
  }
  console.log(`::warning title=INGV non risponde::Nessuna stazione aggiornata in questo giro; restano gli ultimi dati (${quando}).`);
}
