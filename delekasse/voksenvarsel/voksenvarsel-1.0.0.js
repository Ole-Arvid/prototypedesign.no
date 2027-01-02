// Delekassen · Voksenvarsel 1.0.0 · 2027-01-02
// Felles varsel til voksen-mobil for utespill på prototypedesign.no. Bruk, krav og test: LES-MEG.md
// Gjelder sikkerheten til barn. Rett bare her, aldri inne i et spill, og kjør hele testen etterpå.
// Fila endres aldri etter publisering. Ny versjon = ny fil (voksenvarsel-1.0.1.js).
//
// Mens jakten går, sender barnets mobil et livstegn hvert 20. sekund til en tjeneste hos Cloudflare (satt opp for
// prototypedesign.no). Livstegnet sier bare om barnet er utenfor området eller nær en fare, aldri hvor barnet er.
// Tjenesten sender varsel til voksen-mobilene som er koblet til, også når livstegnene uteblir. Voksensiden er /varsel/.
export const VERSJON = '1.0.0';
const VARSEL = 'https://varsel.prototypedesign.workers.dev', VSIDE = 'https://prototypedesign.no/varsel/';
const $ = id => document.getElementById(id);
const IDER = ['alertOn', 'vGammel', 'alertBox', 'vAnt', 'alertQr', 'vKode', 'vUt', 'alertStatus', 'bAlertTest', 'bVFjern', 'vDlg', 'vDlgTxt', 'vDlgKn', 'vpill'];

// spill: navnet som vises på voksen-mobilen. nokkel og gammel: navn i nettleserens lager, egne for hvert spill.
// store: { get(navn, ellers), set(navn, verdi) }
// oppsettAapent(): er skjermen «Gjem …» framme?   iJakt(): er barnet ute og leter?
// tilstand(): { ute, fare } akkurat nå. fare er typen ('vei', 'vann' …) eller null.   startJakt(fraLagret): starter spillet.
export function lagVoksenvarsel({ spill: VSPILL, nokkel: VKEY, gammel: VGAMMEL, store, oppsettAapent, iJakt, tilstand, startJakt }) {
  const mangler = IDER.filter(id => !$(id));
  if (mangler.length) throw new Error('Voksenvarsel: siden mangler ' + mangler.join(', '));
  const vCfg = store.get(VKEY, { on: false });
  let vJakt = null, vAnt = null, vFeil = false, vKodeNaa = null, vOppT = null, vOppI = false, vPulsT = null, vWake = null, vStarter = false, qrLoaded = null;
  const vId = n => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(n)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const vPause = ms => new Promise(r => setTimeout(r, ms));
  const vMob = n => `${n} voksen-mobil${n === 1 ? '' : 'er'}`;
  const loadQr = () => qrLoaded ??= new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; sc.onload = res; sc.onerror = () => { qrLoaded = null; sc.remove(); rej(); }; document.head.appendChild(sc); });
  async function vKall(op, x = {}, ms = 8000, hold = false) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try {
      const r = await fetch(`${VARSEL}/k/${vCfg.g}/${op}`, { method: 'POST', body: JSON.stringify({ b: vCfg.b, ...x }), signal: c.signal, keepalive: hold });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(j.feil || 'http'), { s: r.status });
      return j;
    } finally { clearTimeout(t); }
  }
  // Lager koblingen hos tjenesten første gang: tre tilfeldige nøkler (koblingen, voksen-mobilene og denne mobilen)
  async function vKoble() {
    if (!vCfg.g) Object.assign(vCfg, { g: vId(12), a: vId(16), b: vId(16), ok: false });
    if (!vCfg.ok) {
      try { await vKall('ny', { a: vCfg.a }); } catch (e) { if (e.s === 403) delete vCfg.g; throw e; }
      vCfg.ok = true; store.set(VKEY, vCfg);
    }
  }
  const vGlemt = e => { if (e && e.s === 404) { vCfg.ok = false; vKodeNaa = null; store.set(VKEY, vCfg); } };   // tjenesten kjenner ikke koblingen lenger: lag den på nytt
  // Venter på at en voksen-mobil kvitterer for at varselet er vist
  async function vVent(m, ms) {
    let sm = null;
    for (const slutt = Date.now() + ms; m && Date.now() < slutt;) {
      await vPause(700);
      try { sm = (await vKall('barn', { h: 'spor', m }, 4000)).sm || sm; } catch (e) {}
      if (sm && sm.til > 0 && sm.kv >= sm.til) break;
    }
    return sm;
  }
  // Enkel dialog over hele skjermen. Uten knapper er den bare en beskjed mens vi venter.
  function vDlg(tekst, knapper = []) {
    return new Promise(res => {
      $('vDlgTxt').textContent = tekst; $('vDlgKn').innerHTML = '';
      for (const [navn, verdi, kl] of knapper) { const b = document.createElement('button'); b.textContent = navn; b.className = kl || ''; b.onclick = () => { $('vDlg').style.display = 'none'; res(verdi); }; $('vDlgKn').appendChild(b); }
      $('vDlg').style.display = 'flex'; if (!knapper.length) res();
    });
  }

  /* Oppsettet under «Gjem …»: kode og QR til voksen-mobilen, og hvor mange som er koblet til */
  function vVis() {
    $('vAnt').textContent = vFeil ? '❌ Får ikke kontakt med varseltjenesten. Sjekk at mobilen har nett.' : vAnt == null ? 'Kobler til varseltjenesten …' : vAnt ? `✅ ${vMob(vAnt)} er koblet til.` : 'Ingen voksen-mobil er koblet til ennå.';
    const k = vKodeNaa && Date.now() < vKodeNaa.ut ? vKodeNaa : null;
    $('vKode').textContent = k ? k.kode.slice(0, 4) + ' ' + k.kode.slice(4) : '';
    $('vUt').textContent = k ? `Koden gjelder til kl. ${new Date(k.ut).toLocaleTimeString('nb-NO', { hour: '2-digit', minute: '2-digit' })}.` : '';
    if (!k) $('alertQr').innerHTML = '';
    $('bVFjern').style.display = vAnt ? 'inline-block' : 'none';
  }
  async function vOppsett() {
    clearTimeout(vOppT);
    const apen = () => vCfg.on && oppsettAapent();
    if (!apen() || vOppI) return;
    vOppI = true;
    if (!document.hidden) try {
      await vKoble();
      if (!vKodeNaa || Date.now() > vKodeNaa.ut) {
        const r = await vKall('kode', { a: vCfg.a, spill: VSPILL }), kode = r.kode;
        vKodeNaa = { kode, ut: Date.now() + 29 * 60000 }; vAnt = r.n;
        loadQr().then(() => { if (vKodeNaa && vKodeNaa.kode === kode) { $('alertQr').innerHTML = ''; new QRCode($('alertQr'), { text: VSIDE + '#' + kode, width: 150, height: 150 }); } })
          .catch(() => { $('alertQr').textContent = 'QR-koden kunne ikke lastes. Skriv koden på voksen-mobilen i stedet.'; });
      } else vAnt = (await vKall('barn', { h: 'spor' })).n;
      vFeil = false;
    } catch (e) { vFeil = true; vGlemt(e); }
    vOppI = false;
    if (apen()) { vVis(); vOppT = setTimeout(vOppsett, 5000); }
  }
  function renderAlertUI() {
    $('alertOn').checked = !!vCfg.on; $('alertBox').style.display = vCfg.on ? 'block' : 'none';
    $('vGammel').style.display = !vCfg.on && store.get(VGAMMEL, {}).on ? 'block' : 'none';   // hadde det gamle varselet (appen ntfy) slått på
    $('alertStatus').textContent = '';
    if (vCfg.on) { vVis(); vOppsett(); }
  }
  $('alertOn').onchange = () => { vCfg.on = $('alertOn').checked; store.set(VKEY, vCfg); if (vCfg.on) store.set(VGAMMEL, null); renderAlertUI(); };
  $('bAlertTest').onclick = async () => {
    const si = t => { $('alertStatus').textContent = t; };
    si('Sender …'); $('bAlertTest').disabled = true;
    try {
      await vKoble();
      const r = await vKall('barn', { h: 'test', spill: VSPILL }); vAnt = r.n; vVis();
      if (!r.n) si('Ingen voksen-mobil er koblet til ennå. Koble til en voksen-mobil med koden først.');
      else {
        const sm = await vVent(r.sm.m, 12000) || r.sm;
        si(sm.kv ? `✅ Varselet kom fram på ${sm.kv} av ${vMob(sm.til)}.` : sm.avvist.length ? `❌ Varselet ble avvist (kode ${sm.avvist[0]}). Åpne Voksenvarsel på voksen-mobilen og trykk «Slå på varsel» på nytt.`
          : '⚠️ Sendt, men voksen-mobilen har ikke bekreftet. Sjekk at den har nett, og at varsler er tillatt.');
      }
    } catch (e) { vGlemt(e); si(e.s === 429 ? 'For mange testvarsler. Vent noen minutter.' : '❌ Fikk ikke sendt. Sjekk at mobilen har nett.'); }
    $('bAlertTest').disabled = false;
  };
  $('bVFjern').onclick = async () => {
    if (!await vDlg('Koble fra alle voksen-mobiler? De må kobles til på nytt etterpå.', [['Koble fra alle', 1], ['Avbryt', 0, 'alt']])) return;
    try { await vKall('slett'); } catch (e) { if (e.s !== 404) { $('alertStatus').textContent = '❌ Fikk ikke koblet fra. Sjekk at mobilen har nett.'; return; } }
    delete vCfg.g; vCfg.ok = false; store.set(VKEY, vCfg); vKodeNaa = null; vAnt = null; $('alertStatus').textContent = 'Alle er koblet fra.'; vVis(); vOppsett();
  };

  /* Under jakten */
  function vPill() {
    const e = $('vpill'), k = vJakt, vis = iJakt() && vCfg.on;
    e.style.display = vis ? 'inline-block' : 'none'; if (!vis) return;
    const s = !k || !k.ok || !k.n ? 'sat-bad' : k.kv ? 'sat-ok' : 'sat-mid';
    e.textContent = s === 'sat-bad' ? '🔕' : s === 'sat-ok' ? '🔔' : '🔔 ?';
    e.title = !k ? 'Varsel til voksen-mobil er ikke på i denne jakten' : !k.ok ? 'Ingen kontakt med varseltjenesten akkurat nå' : !k.n ? 'Ingen voksen-mobil er koblet til' : k.kv ? 'Varsel til voksen-mobil virker' : 'Voksen-mobilen har ikke bekreftet siste varsel';
    e.setAttribute('aria-label', e.title);
    for (const c of ['sat-ok', 'sat-mid', 'sat-bad']) e.classList.toggle(c, c === s);
  }
  // Holder skjermen våken mens varselet er på. Slukker skjermen, er ikke spillet framme, og da kan det ikke passe på.
  async function vLaas(pa) {
    try {
      if (!pa) { const w = vWake; vWake = null; if (w) await w.release(); return; }
      if (vWake || !navigator.wakeLock || document.hidden) return;
      const w = await navigator.wakeLock.request('screen');
      if (!vJakt || vWake) return w.release();
      vWake = w; w.addEventListener('release', () => { if (vWake === w) vWake = null; });
    } catch (e) {}
  }
  const naa = () => { const t = tilstand(); return { ute: !!t.ute, fare: t.fare || null }; };
  const endret = k => { const t = naa(); return t.ute !== k.u || t.fare !== k.f; };
  // Livstegn med tilstanden akkurat nå. Sendes hvert 20. sekund, og med en gang noe endrer seg.
  async function vPuls() {
    const k = vJakt; clearTimeout(vPulsT);
    if (!k || k.travel || document.hidden) return;
    k.travel = true;
    const { ute: u, fare: f } = naa(); let venter = false;
    try {
      const r = await vKall('barn', { h: 'puls', j: k.j, z: ++k.z, u, f, spill: VSPILL });
      k.ok = true; k.u = u; k.f = f; k.n = r.n;
      if (r.sm) { if (r.sm.m !== k.m) { k.m = r.sm.m; k.spurt = 0; } k.kv = r.sm.kv; venter = r.sm.til > 0 && !r.sm.kv && ++k.spurt <= 3; }
    } catch (e) { k.ok = false; }
    k.travel = false;
    if (vJakt !== k) return;
    vPill();
    // Uten svar: prøv igjen om 5 s. Har noe endret seg mens vi ventet: send med en gang. Venter vi på kvittering: spør om 3 s.
    vPulsT = setTimeout(vPuls, !k.ok ? 5000 : endret(k) ? 0 : venter ? 3000 : 20000);
  }
  // Noe har endret seg: send om et øyeblikk, så alt som endret seg i samme bilde går i én melding
  function vMeld() { if (vJakt && !vJakt.travel) { clearTimeout(vPulsT); vPulsT = setTimeout(vPuls, 60); } }
  // Sender uten å vente på svar. Brukes når spillet skjules eller lukkes.
  function vSend(h) {
    const k = vJakt; if (!k) return;
    const url = `${VARSEL}/k/${vCfg.g}/barn`, d = JSON.stringify({ b: vCfg.b, h, j: k.j, z: ++k.z });
    try { if (navigator.sendBeacon && navigator.sendBeacon(url, d)) return; } catch (e) {}
    try { fetch(url, { method: 'POST', body: d, keepalive: true }).catch(() => {}); } catch (e) {}
  }
  function vSlutt(grunn) {
    const k = vJakt; if (!k) return;
    vJakt = null; clearTimeout(vPulsT); vLaas(false);
    const x = { h: 'slutt', j: k.j, z: ++k.z, grunn };
    (async () => { for (let i = 0; i < 5; i++) { try { await vKall('barn', x, 8000, true); return; } catch (e) { if (e.s && e.s < 500 && e.s !== 429) return; await vPause(4000); } } })();
  }
  document.addEventListener('visibilitychange', () => { if (!vJakt) return; if (document.hidden) vSend('skjult'); else { vLaas(true); vPuls(); } });
  addEventListener('pagehide', () => { if (vJakt && !document.hidden) vSend('skjult'); });
  // «Start jakten» med varsel på: sjekker først at varselet virkelig kommer fram til en voksen-mobil
  async function vStart(fromSaved) {
    if (!vCfg.on || vJakt) return startJakt(fromSaved);
    if (vStarter) return;                      // et dobbelttrykk skal ikke starte to kontroller
    vStarter = true;
    try { await vStartMed(fromSaved); } finally { vStarter = false; }
  }
  async function vStartMed(fromSaved) {
    for (;;) {
      vDlg('🔔 Sjekker varselet til voksen-mobilen …');
      const k = { j: vId(9), z: 0, u: false, f: null, ok: true, n: 0, kv: 0, m: null, spurt: 0 };
      let r = null, valg;
      try {
        await vKoble(); r = await vKall('barn', { h: 'spor' });
        if (r.n) r = await vKall('barn', { h: 'start', j: k.j, z: ++k.z, u: false, f: null, spill: VSPILL });
      } catch (e) { vGlemt(e); r = null; }
      if (!r) valg = await vDlg('Får ikke kontakt med varseltjenesten. Sjekk at mobilen har nett.', [['Prøv igjen', 'igjen', 'green'], ['Start uten varsel', 'uten', 'alt'], ['Tilbake', 'nei', 'alt']]);
      else if (!r.n) valg = await vDlg('Ingen voksen-mobil er koblet til. Da får ingen varsel.', [['Start uten varsel', 'uten', 'green'], ['Tilbake', 'nei', 'alt']]);
      else {
        const sm = await vVent(r.sm && r.sm.m, 8000) || r.sm || {};
        k.n = r.n; k.kv = sm.kv || 0; k.m = sm.m || null;
        valg = k.kv ? 'med' : await vDlg('Voksen-mobilen har ikke bekreftet varselet. Sjekk at den har nett, og at varsler er tillatt.', [['Prøv igjen', 'igjen', 'green'], ['Start likevel', 'med', 'alt'], ['Tilbake', 'nei', 'alt']]);
        if (valg !== 'med') vKall('barn', { h: 'slutt', j: k.j, z: ++k.z, grunn: 'avbrutt' }).catch(() => {});
      }
      $('vDlg').style.display = 'none';
      if (valg === 'igjen') continue;
      if (valg === 'nei') return;
      if (valg === 'med') vJakt = k;
      startJakt(fromSaved); vPill();
      if (vJakt) { vLaas(true); vPulsT = setTimeout(vPuls, 20000); }
      return;
    }
  }

  return {
    vis: renderAlertUI,     // oppdater oppsettet når «Gjem …» åpnes
    start: vStart,          // bruk i stedet for å starte jakten direkte. Kontrollerer varselet først
    meld: vMeld,            // noe i tilstand() er endret
    pille: vPill,           // oppdater merket øverst i spillet
    slutt: vSlutt,          // 'ferdig' eller 'avsluttet'
    get paa() { return !!vJakt; }   // varselet er på i jakten som går nå
  };
}
