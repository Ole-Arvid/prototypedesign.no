/* Skyggefronten · arkivet og simulerte agenter (01.01.2027, CL-01.01.27-32/33 = C).
   Samme fil på TV-siden og mobilen. Lastes av pung.js rett etter peerjs.

   ARKIVET: før start kan laget fylles med agenter fra arkivet (legitimasjonskort). Spillet flytter dem selv.
   De leter i dropbokser, tar sjanser i kontroller og bringer det de finner til deg.
   ALENE: én spiller og ingen valgt → London sender en makker. Med to eller færre på laget får spilleren
   to trekk per runde og én time ekstra. */
(function () {
  'use strict';
  const P0 = window.Peer; if (!P0 || window.SFLAG) return; window.SFLAG = 1;
  const TV = !!document.getElementById('stage') || /\/tv\.html$/.test(location.pathname);
  const BASE = (() => { try { return document.currentScript.src.replace(/lag\.js(\?.*)?$/, ''); } catch (e) { return ''; } })();

  const ARKIV = [
    { k: 'maken', person: 'Du er Kari Lunde, født 1917, sjauerdatter fra havna. Rask i replikken, modig og litt frekk.', stemme: 'V', dn: 'Måken', nv: 'Kari Lunde', f: '1917', yrke: 'Sjauerdatter', evne: 'rask', et: 'Rask: går to steg hver runde', sier: 'Måken her. Jeg tar havnesida.' },
    { k: 'bakeren', person: 'Du er Olav Brekke, født 1902, baker. Lun og rolig, snakker om deig og ovner, og hører alt som sies i bakeributikken.', stemme: 'A', dn: 'Bakeren', nv: 'Olav Brekke', f: '1902', yrke: 'Baker', evne: 'lokal', et: 'Lokalkjent: vet hva én dropboks skjuler', sier: 'Bakeren her. Jeg hørte noe i bakeriet i natt.' },
    { k: 'taka', person: 'Du er Ingrid Moe, født 1921, sykepleierelev. Stille, omtenksom og nøyaktig, og går umerket forbi vaktene.', stemme: 'V', dn: 'Tåka', nv: 'Ingrid Moe', f: '1921', yrke: 'Sykepleierelev', evne: 'rolig', et: 'Rolig: slipper lettere gjennom kontroller', sier: 'Tåka her. Ingen legger merke til en sykepleier.' },
    { k: 'reven', person: 'Du er Nils Dahl, født 1924, sykkelbud. Ivrig, kjekk i kjeften og alltid på farten.', stemme: 'R', dn: 'Reven', nv: 'Nils Dahl', f: '1924', yrke: 'Sykkelbud', evne: 'rask', et: 'Rask: går to steg hver runde', sier: 'Reven her! Sykkelen er smurt.' },
    { k: 'fiolinen', person: 'Du er Sigrid Aas, født 1911, musikklærer. Elegant, tørrvittig og iskald i en kontroll.', stemme: 'V', dn: 'Fiolinen', nv: 'Sigrid Aas', f: '1911', yrke: 'Musikklærer', evne: 'rolig', et: 'Rolig: slipper lettere gjennom kontroller', sier: 'Fiolinen her. Jeg har notene klare.' },
    { k: 'stasjon', person: 'Du er Per Holm, født 1898, stasjonsbetjent. Pliktoppfyllende, grundig og glad i ruter og klokkeslett.', stemme: 'A', dn: 'Stasjonsmesteren', nv: 'Per Holm', f: '1898', yrke: 'Stasjonsbetjent', evne: 'lokal', et: 'Lokalkjent: vet hva én dropboks skjuler', sier: 'Stasjonsmesteren her. Jeg vet hvem som kommer og går.' },
    { k: 'lua', person: 'Du er Aslaug Berg, født 1908, strikkerske. Munter, overtroisk og med flaksen på sin side.', stemme: 'V', dn: 'Lua', nv: 'Aslaug Berg', f: '1908', yrke: 'Strikkerske', evne: 'heldig', et: 'Heldig: går ofte fri fra feller', sier: 'Lua her. Jeg har flaks med meg i kveld.' },
    { k: 'skyggen', person: 'Du er Einar Vik, født 1915, typograf. Fåmælt, mistenksom, og sier bare det som trengs.', stemme: 'R', dn: 'Skyggen', nv: 'Einar Vik', f: '1915', yrke: 'Typograf', evne: 'skygge', et: 'Skygge: peilebilen ser ham ikke', sier: 'Skyggen her. De ser meg ikke.' }
  ];
  const A = k => ARKIV.find(a => a.k === k);
  const MAKS = 3;
  const ARK_ID = 'agent_8101mb9mtnxyf2698j7jdbrbh9t8';   /* én felles AI-figur hos ElevenLabs, låst til prototypedesign.no */
  const STEMME = { V: 'SUVXSJC7hh41K4FtAVuH', A: 'X6lMep3MH36hSteAavNu', R: 'P3xBpN6XMFIq8y2YfW7P' };   /* Vilde, Andreas, Arild */
  const bilde = k => BASE + 'arkiv-' + k + '.jpg';
  window.SFARKIV = ARKIV;

  let tvData = () => {}, monData = () => {};
  const kob = new Set();
  const koble = c => { if (c.__lg) return; c.__lg = 1; kob.add(c); c.on('close', () => kob.delete(c)); if (TV) c.on('data', m => tvData(c, m)); else c.on('data', m => monData(m)); };
  window.Peer = class extends P0 { constructor() { super(...arguments); this.on('connection', koble); } connect() { const c = super.connect(...arguments); if (c) koble(c); return c; } };

  /* ---------- kortet (felles for TV og mobil) ---------- */
  const CSS = `.sfark{margin:12px 0;padding:12px;border:1px solid #6b5a3a;border-radius:10px;background:#15110b;color:#efe4cb;text-align:left}
.sfark h3{margin:0 0 4px;font:700 15px Georgia,serif;letter-spacing:.12em;color:#e8a13a}.sfark .inn{font:13px/1.4 Georgia,serif;color:#b9ab8f;margin:0 0 10px}
.sfark .rad{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.legk{position:relative;background:#e9dfc4;color:#2a2115;border:1px solid #8c7a55;border-radius:6px;padding:7px 8px 8px;font:11px/1.3 Georgia,serif;box-shadow:0 2px 6px rgba(0,0,0,.5);cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}
.legk .hd{font:700 9px 'Courier New',monospace;letter-spacing:.14em;text-align:center;border-bottom:1px solid #8c7a55;padding-bottom:3px;margin-bottom:5px}
.legk .bd{display:flex;gap:7px}.legk .ft{width:54px;height:70px;flex:none;border:1px solid #6b5a3a;background:#b9ab8f center/cover no-repeat;filter:sepia(.35)}
.legk .dn{font:700 13px Georgia,serif;margin:0}.legk .nv{margin:1px 0}.legk .ev{margin-top:5px;font-size:10.5px;color:#4a3b24}
.legk .st{position:absolute;right:6px;top:22px;transform:rotate(-14deg);border:2px solid #9b2b22;color:#9b2b22;font:700 10px 'Courier New',monospace;padding:1px 4px;border-radius:3px;opacity:0;letter-spacing:.1em}
.legk.valgt{outline:3px solid #e8a13a}.legk.valgt .st{opacity:.85}.legk.av{opacity:.45}
.sfark .sm{font:12px Georgia,serif;color:#b9ab8f;margin:8px 0 0}`;
  const stil = () => { if (document.getElementById('sfarkcss')) return; const s = document.createElement('style'); s.id = 'sfarkcss'; s.textContent = CSS; document.head.appendChild(s); };
  const silh = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 54 70"><rect width="54" height="70" fill="#a8997b"/><circle cx="27" cy="26" r="11" fill="#5d5240"/><path d="M6 70c2-16 11-24 21-24s19 8 21 24z" fill="#5d5240"/></svg>');
  const kort = (a, valgt, fullt) => `<div class="legk${valgt ? ' valgt' : ''}${!valgt && fullt ? ' av' : ''}" data-ark="${a.k}"><div class="hd">LEGITIMASJONSKORT</div><div class="bd"><div class="ft" style="background-image:url('${bilde(a.k)}'),url('${silh}')"></div><div><p class="dn">«${a.dn}»</p><p class="nv">${a.nv}</p><p class="nv">Født ${a.f}</p><p class="nv">${a.yrke}</p></div></div><div class="ev">${a.et}</div><div class="st">MED</div></div>`;
  const panel = (valgte, tekst) => `<h3>ARKIVET</h3><p class="inn">${tekst}</p><div class="rad">${ARKIV.map(a => kort(a, valgte.includes(a.k), valgte.length >= MAKS)).join('')}</div><p class="sm">${valgte.length ? `Valgt: ${valgte.map(k => '«' + A(k).dn + '»').join(', ')}. Trykk på et kort igjen for å ta det ut.` : 'Velger du ingen og er alene, sender London én makker.'}</p>`;

  /* ================= TV-siden ================= */
  if (TV) {
    const G = () => window.__G && window.__G();
    const SFx = () => window.SF || {};
    const d6 = () => 1 + Math.floor(Math.random() * 6);
    const sims = () => { const g = G(); return g ? Object.keys(g.players).filter(id => g.players[id].sim) : []; };
    const folk = () => { const g = G(); return g ? Object.keys(g.players).filter(id => !g.players[id].sim) : []; };
    const valgte = () => sims().map(id => G().players[id].sim);
    const lagre = () => { try { save(); } catch (e) {} try { pushAll(); } catch (e) {} };
    function leggTil(k) { const g = G(); const a = A(k); if (!g || g.started || !a) return; const id = 'sim-' + k; if (g.players[id]) return; if (sims().length >= MAKS) return; g.players[id] = { id, name: `«${a.dn}» (${a.nv})`, sim: k }; }
    function taUt(k) { const g = G(); if (!g || g.started) return; delete g.players['sim-' + k]; }
    function bytt(k) { const g = G(); if (!g || g.started) return; if (g.players['sim-' + k]) taUt(k); else leggTil(k); lagre(); sendListe(); tegnTv(); }
    function sendListe() { const g = G(); const nv = k => { try { return SFx().name(k); } catch (e) { return k; } }; const st = {}; if (g) sims().forEach(id => { const p = g.players[id]; const b = [].concat(p.parts || [], p.items || []); st[p.sim] = p.arrested ? 'arrestert, sitter i cella' : `ved ${nv(p.pos)}, bærer ${b.length ? b.join(' og ').toLowerCase() : 'ingenting'}${p.ligger > 0 ? ', ligger lavt denne runden' : ''}`; });
      const m = { type: 'lagliste', valgt: valgte(), startet: !!(g && g.started), status: st }; kob.forEach(c => { try { if (c.open) c.send(m); } catch (e) {} }); }
    tvData = function (c, m) { if (!m) return; if (m.type === 'lag' && m.k) bytt(m.k); if (m.type === 'lagliste?') setTimeout(sendListe, 50); };
    setInterval(() => { if (kob.size) sendListe(); }, 2500);

    /* arkivet i TV-lobbyen */
    function tegnTv() {
      const g = G(); const pl = document.getElementById('plist'); let p = document.getElementById('sfarktv');
      if (!g || g.started || !pl) { if (p) p.remove(); return; }
      stil(); if (!p) { p = document.createElement('div'); p.id = 'sfarktv'; p.className = 'sfark'; pl.after(p); p.addEventListener('click', e => { const k = e.target.closest('[data-ark]'); if (k) bytt(k.dataset.ark); }); }
      const v = valgte(), sig = v.join(','); if (p.dataset.sig === sig) return; p.dataset.sig = sig;
      p.innerHTML = panel(v, 'Mangler dere folk? Velg opptil tre agenter. Spillet flytter dem, og dere kan snakke med dem under «Kontakter».');
    }
    setInterval(tegnTv, 1000);

    /* ---------- koble på motoren ----------
       Motoren ligger i en blokk i tv.html, så funksjonene kan ikke byttes ut. window.move osv. er likevel
       de samme funksjonene og kan kalles. Meldinger fra mobilen leses her før spillet leser dem, og en
       melding som ikke skal videre, får ny type. Rundene følges med en klokke. */
    const F = n => window[n];
    const markerSims = ferdig => { const g = G(); sims().forEach(id => { const p = g.players[id]; if (p.arrested) return; p.moved = ferdig; p.acted = ferdig; p.drew = true; }); };
    function forStart() {
      const g = G();
      if (g && !g.started && folk().length === 1 && sims().length === 0) { const a = ARKIV[Math.floor(Math.random() * ARKIV.length)]; leggTil(a.k); g.__makker = a.k; }
    }
    document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#bstart,#bnext'); if (!t) return; if (t.id === 'bstart') forStart(); else if (stoppNeste()) { e.stopPropagation(); e.preventDefault(); } }, true);
    const tvData0 = tvData;
    tvData = function (c, m) {
      tvData0(c, m); if (!m) return;
      if (m.type === 'start') forStart();
      if (m.type === 'next' && stoppNeste()) m.type = 'lag-venter';
    };
    /* andre trekk for den som er alene: første «Ferdig» i agentfasen gir et trekk til */
    function stoppNeste() {
      const g = G(); if (!g || !g.started || g.over || g.phase !== 1 || !g.solo || g.andreTrekk === g.round) return false;
      if (Object.values(g.players).some(p => p.avhor)) return false;
      g.andreTrekk = g.round;
      folk().forEach(id => { const p = g.players[id]; if (!p.arrested) { p.moved = false; p.acted = false; p.drew = false; } });
      try { F('flash')({ who: 'London', h: 'Andre trekk', p: 'Du får ett trekk til denne runden. Flytt, gjør én handling og trykk «Ferdig».' }, 4000); } catch (e) {}
      lagre(); return true;
    }
    let sett = { st: false, r: 0, ph: -1 };
    function klokke() {
      const g = G(); if (!g) return;
      if (g.started && !sett.st) {
        sett.st = true;
        if (!g.soloSatt) {
          g.soloSatt = true;
          const n = folk().length + sims().length;
          if (folk().length === 1 && n <= 2) { g.solo = true; g.rounds += 1; if (typeof g.startHour === 'number') g.startHour = (g.startHour + 23) % 24; }
          sims().forEach(id => { const p = g.players[id]; p.sim = p.sim || id.slice(4); p.kjent = null; const a = A(p.sim);
            if (a && a.evne === 'lokal' && g.drops) { const l = Object.keys(g.drops).filter(k => g.drops[k].c !== 'Tom' && g.drops[k].c !== 'Felle'); p.kjent = l[Math.floor(Math.random() * l.length)] || null; } });
          const navn = sims().map(id => '«' + A(g.players[id].sim).dn + '»');
          if (navn.length) setTimeout(() => { try { F('flash')({ who: 'London', h: g.__makker ? 'Du får en makker' : 'Laget er samlet', p: (g.__makker ? `Du er alene i kveld, så London sender ${navn[0]}. ` : `Med dere i kveld: ${navn.join(', ')}. `) + (g.solo ? 'Du får to trekk hver runde og én time ekstra. ' : '') + 'Agentene flytter selv i starten av agentfasen. Snakk med dem under «Kontakter».' }, 9000); } catch (e) {} }, 9500);
          lagre(); sendListe();
        }
      }
      if (!g.started) { sett.st = false; return; }
      if (g.over) return;
      if (g.round !== sett.r || g.phase !== sett.ph) {
        const ny1 = g.phase === 1 && (sett.ph !== 1 || g.round !== sett.r);
        sett.r = g.round; sett.ph = g.phase;
        if (g.phase !== 1) markerSims(true);
        if (ny1 && g.simRunde !== g.round) {
          g.simRunde = g.round;
          const rapport = kjorSims();
          markerSims(!g.solo);
          lagre();
          if (rapport.length) try { F('flash')({ who: 'Agentene melder', h: `Runde ${g.round}`, p: rapport.join('\n') }, 7000); } catch (e) {}
        }
      }
    }
    setInterval(klokke, 250);
    /* en agent som blir stanset utenfor sin egen tur (peilebilen), svarer selv etter et øyeblikk */
    setInterval(() => { const g = G(); if (!g || !g.started || g.over) return; sims().forEach(id => { const p = g.players[id]; if (!p || !p.avhor) return;
      p.__avT = p.__avT || Date.now(); if (Date.now() - p.__avT < 1800) return; p.__avT = 0; const a = A(p.sim) || {};
      if (a.evne === 'skygge') { F('avhorRes')(id, true, false); } else lostAvhor(id, a); lagre(); }); }, 400);

    /* ---------- agentene i arbeid ---------- */
    function veiTil(fra, mal) {
      const R = SFx().routes, N = (SFx().K || window.KART || {}).nodes || {}; if (!R || fra === mal) return null;
      const let1 = unnga => { const prev = { [fra]: null }, q = [fra];
        while (q.length) { const c = q.shift(); if (c === mal) break; for (const r of R(c, {})) { if (r.to in prev) continue; if (unnga && r.to !== mal && N[r.to] && N[r.to].z === 'r') continue; prev[r.to] = { fra: c, via: r.via }; q.push(r.to); } }
        if (!(mal in prev)) return null; let c = mal; while (prev[c] && prev[c].fra !== fra) c = prev[c].fra; return { to: c, via: prev[c].via }; };
      return let1(true) || let1(false);
    }
    function naermest(fra, mal) {
      const R = SFx().routes; if (!R) return null; const dist = { [fra]: 0 }, q = [fra];
      while (q.length) { const c = q.shift(); if (mal.includes(c) && c !== fra) return c; for (const r of R(c, {})) if (!(r.to in dist)) { dist[r.to] = dist[c] + 1; q.push(r.to); } }
      return mal.includes(fra) ? fra : null;
    }
    const navn = k => { try { return SFx().name(k); } catch (e) { return k; } };

    function stille(fn) {
      const tt = window.FX && FX.trikkTur;
      if (window.FX) FX.trikkTur = null;
      try { fn(); } catch (e) { console.warn('lag.js', e); }
      if (window.FX) FX.trikkTur = tt;
    }
    function lostAvhor(id, a) {
      const p = G().players[id]; if (!p || !p.avhor || !F('avhorRes')) return;
      const ok = d6() >= (a.evne === 'rolig' ? 2 : 4); F('avhorRes')(id, ok, false);
    }

    function kjorSims() {
      const g = G(); const ut = [];
      const meg = folk().map(id => g.players[id]).filter(p => !p.arrested);
      sims().forEach(id => {
        const p = g.players[id], a = A(p.sim); if (!a) return;
        const tag = `«${a.dn}»`;
        if (p.arrested) return;
        if (p.ligger > 0) { p.ligger--; ut.push(`${tag} ligger lavt.`); return; }
        p.moved = false; p.acted = false; p.drew = true; p.avhor = false;
        const baerer = [].concat(p.parts || [], p.items || []);
        const apne = g.drops ? Object.keys(g.drops).filter(k => !g.drops[k].s && !(p.kjent === k && g.drops[k].c === 'Felle')) : [];
        let mal = null;
        if (baerer.length && meg.length) mal = meg[0].pos;
        else if (p.kjent && g.drops[p.kjent] && !g.drops[p.kjent].s && g.drops[p.kjent].c !== 'Felle') mal = p.kjent;
        else mal = naermest(p.pos, apne) || (meg[0] && meg[0].pos);
        const steg = a.evne === 'rask' ? 2 : 1; let gikk = false;
        for (let i = 0; i < steg && mal && p.pos !== mal && !p.arrested; i++) {
          const s = veiTil(p.pos, mal); if (!s) break;
          p.moved = false;
          const fra = p.pos, al = g.alarm; let stanset = false;
          stille(() => { F('move')(id, s.to, s.via); if (p.avhor) { stanset = true; lostAvhor(id, a); } });
          if (p.pos === fra) break;
          gikk = true;
          if (p.arrested) { ut.push(`${tag} ble tatt i en kontroll og er arrestert.`); break; }
          if (stanset) ut.push(g.alarm > al ? `${tag} ble stanset, men rev seg løs. Alarmen stiger.` : `${tag} ble stanset, men bløffet seg forbi.`);
        }
        if (p.arrested) return;
        if (gikk && !ut.some(x => x.startsWith(tag) && /ved /.test(x))) ut.push(`${tag} er ved ${navn(p.pos)}.`);
        /* let i dropboksen */
        if (g.drops && g.drops[p.pos] && !g.drops[p.pos].s) {
          const d = g.drops[p.pos];
          if (d.c === 'Felle' && a.evne === 'heldig' && d6() >= 3) { d.s = true; ut.push(`${tag} så fella i tide ved ${navn(p.pos)} og gikk videre.`); }
          else {
            p.acted = false;
            const sted = navn(p.pos), inn = d.c;
            stille(() => { F('act')(id, 'search'); if (p.avhor) lostAvhor(id, a); });
            if (p.arrested) ut.push(`${tag} gikk i en felle ved ${sted} og er arrestert!`);
            else if (inn === 'Felle') { p.ligger = 1; ut.push(`${tag} gikk i en felle ved ${sted}! Alarmen stiger.`); }
            else if (inn === 'Tom') ut.push(`${tag}: dropboksen ved ${sted} var tom.`);
            else if (d.s) ut.push(`${tag} fant ${String(inn).toLowerCase()} ved ${sted}!`);
          }
        }
        /* lever til spilleren på samme sted */
        const her = meg.find(m => m.pos === p.pos);
        if (her) ['parts', 'items'].forEach(f => { if (Array.isArray(p[f]) && p[f].length && Array.isArray(her[f])) { ut.push(`${tag} ga deg ${p[f].join(' og ').toLowerCase()}.`); her[f].push(...p[f]); p[f] = []; } });
        p.moved = true; p.acted = true; p.drew = true;
      });
      return ut;
    }

    /* agentenes brikker på kartet: de ligger i G.players og tegnes av spillet selv */
    return;
  }

  /* ================= mobilen ================= */
  let liste = [], startet = false, conn = null, status = {};
  monData = function (m) { if (m && m.type === 'lagliste') { liste = m.valgt || []; startet = !!m.startet; status = m.status || {}; tegnMob(); kontakter(); } };
  const koble2 = () => { kob.forEach(c => { if (c.open && !c.__lgSp) { c.__lgSp = 1; conn = c; try { c.send({ type: 'lagliste?' }); } catch (e) {} } }); };
  setInterval(koble2, 800);
  function tegnMob() {
    const bst = document.getElementById('bst'); let p = document.getElementById('sfarkmob');
    if (startet || !bst) { if (p) p.remove(); return; }
    stil(); const kortet = bst.closest('.card') || bst.parentNode;
    if (!p || !kortet.contains(p)) { if (p) p.remove(); p = document.createElement('div'); p.id = 'sfarkmob'; p.className = 'sfark'; kortet.appendChild(p);
      p.addEventListener('click', e => { const k = e.target.closest('[data-ark]'); if (!k || !conn || !conn.open) return; try { conn.send({ type: 'lag', k: k.dataset.ark }); } catch (x) {} }); }
    const sig = liste.join(','); if (p.dataset.sig === sig) return; p.dataset.sig = sig;
    p.innerHTML = panel(liste, 'Fyll laget med agenter fra arkivet. Spillet flytter dem for deg.');
  }
  setInterval(tegnMob, 700);
  const BY = /\/g\d\//.test(location.pathname) ? 'Grenland' : 'Oslo';
  function kontakter() {
    const AG = window.SF && SF.AGENTS; if (!AG) return;
    Object.keys(AG).forEach(k => { if (/^ark_/.test(k) && !(startet && liste.includes(k.slice(4)))) delete AG[k]; });
    if (!startet) return;
    liste.forEach(k => { const a = A(k); if (!a || AG['ark_' + k]) return; AG['ark_' + k] = { id: ARK_ID, n: '«' + a.dn + '»', who: a.nv + ', ' + a.yrke.toLowerCase() + ' · fra arkivet', tag: a.et }; });
  }
  /* egne opplysninger til hver agent i samtalen */
  (function kobleVars() {
    const PU = window.PUNG; if (!PU || typeof PU.vars !== 'function') return setTimeout(kobleVars, 300);
    if (PU.vars.__lg) return; const o = PU.vars;
    PU.vars = function (k, v) { const r = o.apply(this, arguments) || v || {};
      if (/^ark_/.test(k)) { const a = A(k.slice(4)); if (a) Object.assign(r, { agent_navn: a.dn, agent_person: a.person, agent_evne: a.et, agent_status: status[a.k] || 'ukjent', agent_hilsen: a.sier, by: BY });
        ['spiller', 'klokke', 'alarm', 'deler', 'trygt_hus'].forEach(n => { if (r[n] == null || r[n] === '') r[n] = 'ukjent'; }); }
      return r; };
    PU.vars.__lg = 1;
  })();
  /* egen stemme per agent */
  (function kobleStemme() {
    const E = window.ElevenLabsClient; if (!E || !E.Conversation) return setTimeout(kobleStemme, 500);
    const C = E.Conversation; if (C.__lg) return; const o = C.startSession;
    C.startSession = function (opt) { try { if (opt && opt.agentId === ARK_ID) { const a = ARKIV.find(x => x.dn === (opt.dynamicVariables || {}).agent_navn);
      if (a && !opt.textOnly) opt.overrides = Object.assign({}, opt.overrides, { tts: Object.assign({}, (opt.overrides || {}).tts, { voiceId: STEMME[a.stemme] }) }); } } catch (e) {}
      return o.apply(this, arguments); };
    C.__lg = 1;
  })();
})();
