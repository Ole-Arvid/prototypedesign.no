/* Skyggefronten · pung.js
   Felles for alle episoder (TV og mobil):
   - Egen pung per spiller (rasjoneringsmerker + kroner), ulik startkasse per rolle
   - Gi til hverandre, Gestapo/soldater raner ved avhør og arrestasjon
   - Fru Halvorsen (kioskdama) som fast figur og «portal» i alle episoder
   - Radiotid: tak på AI-stemmetid per spillkveld + sikkerhetsgrense for tekst, påfyll med kode (Ko-fi)
*/
(function () {
  'use strict';
  const HALV_ID = 'agent_4701maa2v246ef8bfv7c3v5sepp8';
  const KOFI = 'https://ko-fi.com/prototypedesign'; // felles Ko-fi-side for PrototypeDesign (kaffe)
  const KOFI_RADIO = 'https://ko-fi.com/s/416ac873f6'; // varen «Radiokode til Skyggefronten (+15 min)» i Ko-fi-butikken
  const kofiTell = n => `try{goatcounter.count({path:'kofi/skyggefronten-${n}',title:'Ko-fi – Skyggefronten (${n})',event:true})}catch(e){}`; // teller klikk i GoatCounter
  const RADIO_SEK = 30 * 60;     // stemmetid per spillkveld
  const TEKST_MAKS = 200;        // sikkerhetsgrense for tekstmeldinger per kveld
  const PAAFYLL_SEK = 15 * 60;   // en radiokode gir 15 min
  const TIPS_PRIS = 5;
  const IMG = {
    lapp: 'https://cdn.aituber.app/3b3935ab-9cd5-454e-9c73-13050929effd/image-fal-1797784381661-4.jpg',
    kaffe: 'https://cdn.aituber.app/3b3935ab-9cd5-454e-9c73-13050929effd/image-fal-1797784377989-2.jpg',
    flatt: 'https://cdn.aituber.app/c48d69a2-31a4-466c-b3db-d8c2585701d0/image-fal-1797785176895-2.jpg',
    batteri: 'https://cdn.aituber.app/c48d69a2-31a4-466c-b3db-d8c2585701d0/image-fal-1797785173188-3.jpg'
  };
  const vis = (c, o, ms) => { try { c.flash(o, ms); } catch (e) {} };           // kroner for et tips hos Fru Halvorsen (episoder uten stikkord)

  const m = location.pathname.match(/\/ep(\d)\//), mg = location.pathname.match(/\/g(\d)\//);
  const EP = mg ? 'G' + mg[1] : (m ? +m[1] : 1);
  const EPI = {
    1: { key: 'kiosk', sted: 'kiosken i Torggata', modus: 'stikkord' },
    2: { key: 'kafe', sted: 'kafeen ved Østbanen, som hun har overtatt', modus: 'stikkord' },
    3: { key: 'kiosk', sted: 'kiosken før avreise – senere på telefon via sentralen', modus: 'salg' },
    4: { key: 'kiosk', sted: 'kiosken på Vippetangen', modus: 'salg' },
    5: { key: 'kiosk', sted: 'kiosken, frigjøringsmorgen 7. mai 1945', modus: 'salg' },
    G1: { key: 'kiosk', sted: 'kiosken på Torget i Skien, september 1941', modus: 'stikkord' },
    G3: { key: 'kiosk', sted: 'kiosken på Torget i Skien, natt til mandag 22. mai 1944, natta før de unge skal registrere seg på arbeidskontoret. Du har sett unge gutter med ryggsekk gå ut av byen i kveld, men sier det bare til folk du stoler på', modus: 'stikkord' },
    G4: { key: 'kiosk', sted: 'kiosken på Torget i Skien, natt til tirsdag 8. mai 1945. Meldingen om at Tyskland har kapitulert kom i ettermiddag, og folk brenner blendingsgardiner på bål utenfor. Du er glad, men du minner folk om at tyskerne fortsatt er bevæpnet til freden trer i kraft, og at ingen må ta seg til rette', modus: 'stikkord' },
    G2: { key: 'kiosk', sted: 'kiosken på Torget i Skien, natt til søndag 25. juli 1943, dagen etter at Herøya ble bombet. Hvis noen spør om du er i slekt med NS-ordføreren i Porsgrunn, som også heter Halvorsen, svarer du: «Halvorsen, ja. Ingen slekt, gudskjelov.»', modus: 'stikkord' }
  }[EP] || { key: 'kiosk', sted: 'kiosken', modus: 'salg' };
  const START = [{ m: 4, kr: 10 }, { m: 3, kr: 20 }, { m: 5, kr: 5 }, { m: 2, kr: 30 }, { m: 4, kr: 15 }, { m: 3, kr: 12 }];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const kodeOk = k => { const d = String(k || '').toUpperCase().replace(/[^0-9]/g, ''); if (!/^RT/i.test(String(k).trim()) || d.length !== 4) return false; const n = d.split('').map(Number); return (n[0] * 3 + n[1] * 7 + n[2] + n[3] * 9) % 11 === 5; };

  /* ---------- Fru Halvorsen i figurlista ---------- */
  try {
    const A = window.SF && SF.AGENTS;
    if (A) {
      const f = { id: HALV_ID, n: 'Fru Halvorsen', who: EP === 2 ? 'Kafeen ved Østbanen' : 'Kiosken – aviser, tobakk og kaffe', tag: EPI.modus === 'stikkord' ? 'Hun vil høre et stikkord. En kopp koster ett merke.' : 'Tips koster fem kroner. En kopp koster ett merke.' };
      if (A[EPI.key]) Object.assign(A[EPI.key], f); else A[EPI.key] = f;
      if (A.london) A.london.tag = 'Svarer med telegram. Mikrofonen gir radiosamband (bruker radiotid). Bruk kallesignalet.';
    }
  } catch (e) {}

  const P = {};
  window.PUNG = P;
  P.key = EPI.key;

  /* ================= TV ================= */
  function logg(G, t) { try { G.log.push(t); if (G.log.length > 60) G.log.shift(); } catch (e) {} }
  function radio(G) {
    if (!G.radio) G.radio = { grense: RADIO_SEK, brukt: 0, tekst: 0, koder: [] };
    return G.radio;
  }
  function tips(G) {
    try {
      const K = SF.K, nm = k => (K.nodes[k] && K.nodes[k].n) || k;
      if (G.drops) { const k = Object.keys(G.drops).find(k => { const d = G.drops[k]; return d && !d.s && d.c && !/^(Tom|Felle)$/i.test(d.c); }); if (k) return `Det ligger noe verdifullt gjemt ved ${nm(k)}.`; }
      if (G.peil && K.nodes[G.peil]) return `En grå bil med antenne sto ved ${nm(G.peil)} for en time siden.`;
    } catch (e) {}
    return 'Patruljene bytter vakt på hel time. Da er det et øyeblikk uten øyne.';
  }
  function oppdater(G, id, p) {
    if (!p || !p.role) return null;
    const r = (G.round || 1);
    if (!p.pung) { const s = START[hash(p.role) % START.length]; p.pung = { m: s.m, kr: s.kr, np: (p.parts || p.items || []).length, r, ranet: !!p.arrested, avh: false, tips: null }; }
    const u = p.pung;
    const n = (p.parts || p.items || []).length;
    if (n > u.np) { u.m += 2 * (n - u.np); logg(G, `${p.role} fikk 2 rasjoneringsmerker i dropboksen.`); }
    u.np = n;
    while (u.r < r) { u.r++; if (u.r % 3 === 0 && !p.arrested) { u.m += 1; } }
    if (p.avhor && !u.avh) { u.avh = true; const t = Math.floor(u.kr / 2); if (t > 0) { u.kr -= t; logg(G, `Soldaten tømte lommene til ${p.role}: ${t} kr borte.`); } }
    if (!p.avhor) u.avh = false;
    if (p.arrested && !u.ranet) { u.ranet = true; if (u.m || u.kr) logg(G, `Gestapo ranet ${p.role} for ${u.m} merker og ${u.kr} kr.`); u.m = 0; u.kr = 0; }
    if (!p.arrested) u.ranet = false;
    return u;
  }
  P.tvPub = G => {
    if (!G.started) { Object.values(G.players || {}).forEach(p => { delete p.pung; }); delete G.radio; return null; }
    try { fengselSjekk(G); } catch (e) {}
    const R = radio(G);
    const liste = Object.entries(G.players || {}).map(([id, p]) => { const u = oppdater(G, id, p); return u ? { id, role: p.role, m: u.m, kr: u.kr, legende: !!p.legende } : null; }).filter(Boolean);
    return { liste, nr24: G.nr24fri ? { av: G.nr24fri.av, arvet: !!G.nr24fri.arvet } : null, radio: { igjen: Math.max(0, R.grense - R.brukt), grense: R.grense, tekst: R.tekst, tekstMaks: TEKST_MAKS }, kofi: KOFI_RADIO };
  };
  P.tvMine = (G, id) => {
    if (!G.started) return null;
    const p = G.players[id]; const u = oppdater(G, id, p); if (!u) return null;
    return { m: u.m, kr: u.kr, tips: u.tips, ep: EP, fengsel: fengselPub(G, p), kolja: koljaPub(G, p), legende: !!p.legende, nr24: G.nr24fri ? { av: G.nr24fri.av, mål: G.nr24fri.k && !G.nr24fri.ok ? nodeNavn(G.nr24fri.k) : null } : null };
  };
  P.tvMsg = (G, id, msg, c) => {
    const p = G.players[id]; if (!p) return; const u = oppdater(G, id, p); const R = radio(G);
    const svar = (h, t) => c.send(id, { type: 'msg', h, p: t });
    const ferdig = () => { try { c.save(); } catch (e) {} c.pushAll(); };
    switch (msg.op) {
      case 'gi': {
        const q = G.players[msg.to]; if (!q || !u) return svar('Pungen', 'Fant ikke mottakeren.');
        const uq = oppdater(G, msg.to, q);
        const mm = Math.max(0, Math.min(u.m, parseInt(msg.m) || 0)), kk = Math.max(0, Math.min(u.kr, parseInt(msg.kr) || 0));
        if (!mm && !kk) return svar('Pungen', 'Du har ikke nok å gi.');
        u.m -= mm; u.kr -= kk; uq.m += mm; uq.kr += kk;
        logg(G, `${p.role} ga ${q.role} ${mm ? mm + ' merker' : ''}${mm && kk ? ' og ' : ''}${kk ? kk + ' kr' : ''}.`);
        c.send(msg.to, { type: 'msg', h: 'Du fikk noe i pungen', p: `Fra ${p.role}: ${mm} merker, ${kk} kr.` });
        return ferdig();
      }
      case 'kaffe': if (u && u.m > 0) { u.m--; vis(c, { who: 'Fru Halvorsen', h: 'En kopp kaffeerstatning', p: `${p.role} tar seg en kopp. Ett merke på disken.`, img: IMG.kaffe }, 4000); } return ferdig();
      case 'kjoptips': {
        if (!u) return;
        if (u.tips) return svar('Fru Halvorsen', u.tips);
        if (u.kr < TIPS_PRIS) return svar('Fru Halvorsen', `«Fem kroner på disken først, vennen.» Du har ${u.kr} kr.`);
        u.kr -= TIPS_PRIS; u.tips = tips(G); logg(G, `${p.role} kjøpte et tips hos Fru Halvorsen.`);
        svar('Fru Halvorsen hvisker', u.tips); vis(c, { who: 'Fru Halvorsen', h: 'En lapp under disken', p: `${p.role} har kjøpt et tips.`, img: IMG.lapp }, 5000); return ferdig();
      }
      case 'radio': R.brukt += Math.max(0, Math.min(3600, +msg.sek || 0));
        if (R.brukt >= R.grense && !R.tomVarslet) { R.tomVarslet = true; logg(G, 'Radiobatteriet er flatt.'); vis(c, { who: 'London', h: 'Batteriet er flatt', p: 'Radiotiden er brukt opp i kveld. Figurene svarer skriftlig. Støtt spillet på Ko-fi for en radiokode.', img: IMG.flatt }, 9000); }
        return ferdig();
      case 'celle': fengselOp(G, id, p, u, msg, c); return ferdig();
      case 'kolja': koljaOp(G, id, p, u, c); return ferdig();
      case 'tekst': R.tekst++; return ferdig();
      case 'morse': {
        const m = (G.morse || []).find(x => x.i === +msg.i); if (!m) return svar('Morse', 'Meldingen er borte.');
        if (m.løst) return svar('Morse', `Allerede knekt av ${m.av}: ${m.navn}.`);
        const norm = x => String(x || '').toUpperCase().replace(/[^A-ZÆØÅ]/g, '');
        const gj = norm(msg.svar);
        if (gj && (gj === norm(m.svar) || norm(m.navn).includes(gj) && gj.length >= 4)) {
          m.løst = true; m.av = p.role; if (u) u.m += 1; if (m.k && m.skjul) m.skjul.forEach(l => { G[l] = G[l] || []; if (!G[l].includes(m.k)) G[l].push(m.k); });
          logg(G, `${p.role} knakk morsen fra London: «${m.kode}» = ${m.navn} (+1 merke).`);
          vis(c, { who: 'London', morse: 1, h: 'Morsen er knekt', p: `${p.role} leste «${m.kode}»: ${m.navn}.${m.skjul && m.skjul.length ? ' Stedet er nå merket på kartet.' : ''}` }, 6000);
          svar('Morse knekt!', `«${m.kode}» = ${m.navn}. +1 merke.`);
        } else svar('Morse', `«${msg.svar}» stemmer ikke. Prøv en annen lampe på Enigma.`);
        return ferdig();
      }
      case 'kode': {
        const k = String(msg.kode || '').toUpperCase().trim();
        if (!kodeOk(k)) return svar('Radiokode', 'Koden er ikke gyldig.');
        if (R.koder.includes(k)) return svar('Radiokode', 'Koden er allerede brukt i kveld.');
        R.koder.push(k); R.grense += PAAFYLL_SEK; R.tekst = Math.max(0, R.tekst - 50);
        logg(G, `Radiobatteriet ladet: +${PAAFYLL_SEK / 60} min radiotid.`);
        R.tomVarslet = false; vis(c, { who: 'London', h: 'Nytt batteri levert', p: `Takk for støtten! ${PAAFYLL_SEK / 60} minutter ekstra radiotid.`, img: IMG.batteri }, 7000);
        return ferdig();
      }
    }
  };
  let qrUrl = '';
  P.tvRender = G => {
    let d = document.getElementById('pungpanel');
    if (!G.started) { if (d) d.remove(); return; }
    if (!d) {
      d = document.createElement('div'); d.id = 'pungpanel';
      d.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:40;background:rgba(20,16,10,.86);color:#f2e6c9;border:1px solid #b8862f;border-radius:10px;padding:8px 11px;font:13px/1.35 Georgia,serif;max-width:250px;pointer-events:none';
      document.body.appendChild(d);
      window.addEventListener('keydown', e => { if (e.key === 'p' || e.key === 'P') d.classList.toggle('skjult'); });
      const st = document.createElement('style'); st.textContent = '#pungpanel.skjult{display:none}#pungpanel .bar{height:7px;background:#3a2f1e;border-radius:4px;overflow:hidden;margin:3px 0 6px}#pungpanel .bar i{display:block;height:100%;background:#d9a441}#pungpanel .tom i{background:#c0392b}#pungpanel img{width:110px;height:110px;background:#fff;padding:4px;border-radius:6px;display:block;margin-top:6px}';
      document.head.appendChild(st);
    }
    const S = P.tvPub(G); if (!S) return;
    const R = S.radio, min = Math.floor(R.igjen / 60), andel = R.igjen / R.grense;
    const lav = andel < 0.2;
    let qr = '';
    if (lav) { try { if (!qrUrl && window.qrcode) { const q = qrcode(0, 'M'); q.addData(S.kofi); q.make(); qrUrl = q.createDataURL(3, 2); } } catch (e) {} qr = `<div style="margin-top:4px">${R.igjen ? 'Lite strøm på radioen.' : 'Radiobatteriet er flatt – figurene svarer skriftlig.'} Støtt spillet og få radiokode:</div>${qrUrl ? `<img src="${qrUrl}" alt="Ko-fi">` : `<div>${esc(S.kofi)}</div>`}`; }
    d.innerHTML = `<div>📻 Radiotid: <b>${min} min</b> igjen</div><div class="bar${lav ? ' tom' : ''}"><i style="width:${Math.round(andel * 100)}%"></i></div>` +
      (S.nr24 ? `<div style="color:#f2c14e">👑 Nr. 24 er med dere${S.nr24.av ? ` · befridd av ${esc(S.nr24.av)}` : ''}</div>` : '') + S.liste.map(x => `<div>${x.legende ? '👑 ' : ''}${esc(x.role)}: <b>${x.m}</b> merker · <b>${x.kr}</b> kr</div>`).join('') + qr;
  };

  /* ================= MOBIL ================= */
  let S0 = null, ME0 = null, TX = null;
  const LKEY = 'sf-halvorsen-minne';
  const minne = () => { try { return JSON.parse(localStorage.getItem(LKEY) || '[]'); } catch (e) { return []; } };
  P.fone = (S, ME, tx) => { S0 = S; ME0 = ME; TX = tx; try { nr24Kontakt(); koljaKontakt(); } catch (e) {} tegnKnapp(); };
  P.kanTale = () => !(S0 && S0.pung && S0.pung.radio.igjen <= 0);
  P.kanSkrive = () => !(S0 && S0.pung && S0.pung.radio.igjen <= 0 && S0.pung.radio.tekst >= S0.pung.radio.tekstMaks);
  P.standard = k => k === EPI.key ? 'Fru Halvorsen rekker deg en lapp over disken: «Linja er død i kveld. Følg kortene og dropboksene.»' : '… radioen er stille. London sender bare standardtelegram: «FORTSETT ETTER PLANEN STOPP SJEKK DROPBOKSENE STOPP»';
  P.tomTekst = () => `<p>Kveldens radiotid er brukt opp. Figurene svarer fortsatt skriftlig.</p><p>Vil dere snakke mer, kan dere støtte spillet på <a href="${KOFI_RADIO}" target="_blank" rel="noopener" onclick="${kofiTell('radiokode-tom')}">Ko-fi</a> og få en radiokode (+${PAAFYLL_SEK / 60} min). Koden skrives inn under 💰 Pung.</p>`;
  P.vars = (k, v) => {
    if (k === 'london') { const L = ((S0 && S0.morse) || []).filter(m => !m.løst); const m = L[L.length - 1]; const sv = m ? (((window.KART || {}).nodes || {})) : null; v = Object.assign({}, v, { morse: m ? m.kode : 'ingen', morse_svar: m ? (m.svar || 'ukjent') : 'ingen' }); }
    if (k === 'kolja') { const q = ME0 && ME0.pung && ME0.pung.kolja; return Object.assign({ spiller: 'ukjent', klokke: '23.00', alarm: '0' }, v, { episode: String(EP), sted: q ? q.sted : 'et skur', mat: String(q ? q.mat : 0), leir: String(EP).startsWith('G') ? 'anlegget til Nordisk Lettmetall på Herøya i Porsgrunn' : 'fangeleiren på Etterstad i Oslo' }); }
    if (k === 'nr24') { const f = ME0 && ME0.pung && ME0.pung.fengsel; return Object.assign({ spiller: 'ukjent', klokke: '23.00', alarm: '0' }, v, { episode: String(EP), tillit: String(f ? f.tillit : 0), fengsel: FENGSEL, sted: FENGSEL, tidligere: nr24Minne().filter(x => x.ep !== EP).slice(-3).map(x => `Episode ${x.ep}: ${x.t}`).join(' ') || 'ingenting', merker: String(ME0 && ME0.pung ? ME0.pung.m : 0), kroner: String(ME0 && ME0.pung ? ME0.pung.kr : 0) }); }
    if (k !== EPI.key) return v;
    const u = ME0 && ME0.pung;
    const o = Object.assign({ spiller: 'ukjent', klokke: '23.00', alarm: '0', hint: 'noen' }, v, {
      episode: String(EP), sted: EPI.sted, merker: String(u ? u.m : 0), kroner: String(u ? u.kr : 0),
      tidligere: minne().filter(x => x.ep !== EP).slice(-3).map(x => `Episode ${x.ep}: ${x.t}`).join(' ') || 'ingenting',
      status: v.status || 'i gang'
    });
    if (EPI.modus === 'stikkord') { o.kiosk_tips = v.kiosk_tips || v.kafe_tips || 'ukjent'; o.stikkord = v.stikkord || 'ukjent'; o.betalt_tips = 'nei'; }
    else { o.kiosk_tips = u && u.tips ? u.tips : 'ukjent'; o.stikkord = '-'; o.betalt_tips = u && u.tips ? 'ja' : 'nei'; }
    return o;
  };
  P.start = (k, tale) => {
    const t0 = Date.now(); let ferdig = false;
    if (k === 'nr24') { try { const f = ME0 && ME0.pung && ME0.pung.fengsel; const l = nr24Minne().filter(x => x.ep !== EP); l.push({ ep: EP, t: `satt sammen med ${ME0 && ME0.role ? ME0.role : 'en agent'} i ${FENGSEL}, tillit ${f ? f.tillit : 0} av 5.` }); localStorage.setItem('sf-nr24-minne', JSON.stringify(l.slice(-6))); } catch (e) {} }
    if (k === EPI.key && TX) {
      TX({ type: 'pung', op: 'kaffe' });
      try { const l = minne().filter(x => x.ep !== EP); l.push({ ep: EP, t: `kom innom som ${ME0 && ME0.role ? ME0.role : 'ukjent'}.` }); localStorage.setItem(LKEY, JSON.stringify(l.slice(-5))); } catch (e) {}
    }
    return () => { if (ferdig) return; ferdig = true; if (tale && TX) TX({ type: 'pung', op: 'radio', sek: Math.round((Date.now() - t0) / 1000) }); };
  };
  P.tekst = () => { if (TX) TX({ type: 'pung', op: 'tekst' }); };

  /* ---------- London som telegram (tekst) – stemme er fortsatt mulig ---------- */
  const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', Æ: '.-.-', Ø: '---.', Å: '.--.-' };
  let ac = null;
  function morse(ord) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const e = 0.06; let tid = ac.currentTime + 0.05;
      for (const ch of String(ord).toUpperCase().slice(0, 10)) {
        const k = MORSE[ch]; if (!k) { tid += e * 7; continue; }
        for (const s of k) {
          const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 680; g.gain.value = 0.08;
          o.connect(g); g.connect(ac.destination); const d = s === '.' ? e : e * 3; o.start(tid); o.stop(tid + d); tid += d + e;
        }
        tid += e * 2;
      }
    } catch (x) {}
  }
  P.mottatt = (k, t, r, tale) => {
    if (k !== 'london' || r !== 'a' || tale) return t;
    const tg = t.replace(/[«»"]/g, '').replace(/\s*[.!?]+(\s+|$)/g, ' STOPP ').replace(/\s+/g, ' ').trim().toUpperCase();
    morse((tg.match(/[A-ZÆØÅ]+/) || ['QRV'])[0]);
    return '📟 TELEGRAM: ' + tg;
  };

  function tegnKnapp() {
    if (!document.body) return;
    let b = document.getElementById('pungknapp');
    const u = ME0 && ME0.pung;
    if (!S0 || !S0.started || !u) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('button'); b.id = 'pungknapp';
      b.style.cssText = 'position:fixed;right:10px;bottom:74px;z-index:60;background:#2a2116;color:#f2e6c9;border:1px solid #d9a441;border-radius:20px;padding:7px 12px;font:14px Georgia,serif;box-shadow:0 2px 8px rgba(0,0,0,.5)';
      b.onclick = aapne; document.body.appendChild(b);
    }
    plasser(b);
    try { tegnCelle(b); } catch (e) {}
    const R = S0.pung && S0.pung.radio;
    b.textContent = `💰 ${u.m} · ${u.kr} kr${R ? ` · 📻 ${Math.floor(R.igjen / 60)}m` : ''}`;
    const v = document.getElementById('pungvindu'); if (v && !v.contains(document.activeElement)) fyll(v);
  }
  function plasser(b) {
    const t = document.getElementById('tabs');
    let h = 0;
    if (t && !t.classList.contains('hidden') && getComputedStyle(t).display !== 'none') {
      const vis = [...t.children].filter(c => getComputedStyle(c).display !== 'none');
      const n = vis.length || 4;
      if (t.dataset.pungCols !== String(n)) { t.style.gridTemplateColumns = 'repeat(' + n + ',minmax(0,1fr))'; t.dataset.pungCols = String(n); if (n > 4) vis.forEach(c => { c.style.fontSize = '0.92em'; c.style.paddingLeft = c.style.paddingRight = '2px'; }); }
      h = t.getBoundingClientRect().height;
    }
    const bunn = Math.round(h + 10);
    if (b) b.style.bottom = bunn + 'px';
    const v = document.getElementById('pungvindu'); if (v) v.style.bottom = (bunn + 46) + 'px';
    const pad = bunn + 48; if (document.body && document.body.dataset.pungPad !== String(pad)) { document.body.style.paddingBottom = pad + 'px'; document.body.dataset.pungPad = String(pad); }
  }
  addEventListener('resize', () => plasser(document.getElementById('pungknapp')));
  setInterval(() => { const b = document.getElementById('pungknapp'); if (b) plasser(b); }, 800);
  function aapne() {
    let v = document.getElementById('pungvindu');
    if (v) { v.remove(); return; }
    v = document.createElement('div'); v.id = 'pungvindu';
    v.style.cssText = 'position:fixed;left:8px;right:8px;bottom:118px;z-index:61;background:#1d1710;color:#f2e6c9;border:1px solid #d9a441;border-radius:12px;padding:12px;font:15px/1.4 Georgia,serif;max-height:70vh;overflow:auto';
    document.body.appendChild(v); fyll(v); plasser(document.getElementById('pungknapp'));
  }
  function fyll(v) {
    const u = ME0 && ME0.pung; if (!u) return;
    const R = S0.pung && S0.pung.radio;
    const andre = (S0.players || []).filter(p => p.id !== ME0.id && p.role);
    v.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b>💰 Pungen din</b><button id="pglukk" style="background:none;border:0;color:#f2e6c9;font-size:20px">✕</button></div>
      <p style="margin:6px 0"><b>${u.m}</b> rasjoneringsmerker · <b>${u.kr}</b> kroner</p>
      <p style="margin:4px 0;font-size:13px;opacity:.8">Du får merker i dropbokser og ved rasjonering hver 3. time. En kopp hos Fru Halvorsen koster 1 merke. Ved avhør tømmer soldaten halve lommene – blir du arrestert, tar Gestapo alt.</p>
      ${andre.length ? `<div style="margin-top:8px"><b>Gi til en i cellen</b><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px"><select id="pgtil">${andre.map(p => `<option value="${esc(p.id)}">${esc(p.role)}</option>`).join('')}</select><input id="pgm" type="number" min="0" placeholder="merker" style="width:70px"><input id="pgkr" type="number" min="0" placeholder="kr" style="width:60px"><button id="pggi">Gi</button></div></div>` : ''}
      ${EPI.modus === 'salg' ? `<div style="margin-top:10px"><b>Fru Halvorsen</b><br>${u.tips ? `Tipset ditt: <i>${esc(u.tips)}</i>` : `<button id="pgtips">Legg ${TIPS_PRIS} kr på disken for et tips</button>`}</div>` : ''}
      ${u.kolja ? `<div style="margin-top:10px"><b>Kolja</b> <span style="opacity:.8">– rømt russisk krigsfange ved ${esc(u.kolja.sted)} (fått mat ${u.kolja.mat} ganger)</span><br>${u.kolja.her ? (u.kolja.kan ? '<button id="pgkolja">Gi Kolja brød (2 merker)</button>' : '<i>Du har vært hos ham denne runden.</i>') : `<i>Gå til ${esc(u.kolja.sted)} for å gi ham mat.</i>`}</div>` : ''}
      ${R ? `<div style="margin-top:10px"><b>📻 Radiotid i kveld:</b> ${Math.floor(R.igjen / 60)} min igjen</div>` : ''}
      <div style="margin-top:6px;display:flex;gap:6px"><input id="pgkode" placeholder="Radiokode (RT-1234)" style="flex:1"><button id="pgkodeb">Bruk</button></div>
      <p style="font-size:13px;margin:6px 0 0">Mangler dere kode? <a href="${KOFI_RADIO}" target="_blank" rel="noopener" style="color:#d9a441" onclick="${kofiTell('radiokode')}">Få en radiokode på Ko-fi</a> (+${PAAFYLL_SEK / 60} min radiotid).</p>
      <p style="font-size:13px;margin:8px 0 0">Liker dere spillet? <a href="${KOFI}" target="_blank" rel="noopener" style="color:#d9a441" onclick="${kofiTell('kaffe')}">Spander en ekte kaffe på Ko-fi</a> – da holder vi radioen i gang.</p>`;
    const $ = id => v.querySelector('#' + id);
    $('pglukk').onclick = () => v.remove();
    if ($('pggi')) $('pggi').onclick = () => { TX({ type: 'pung', op: 'gi', to: $('pgtil').value, m: +$('pgm').value || 0, kr: +$('pgkr').value || 0 }); $('pgm').value = ''; $('pgkr').value = ''; };
    if ($('pgtips')) $('pgtips').onclick = () => TX({ type: 'pung', op: 'kjoptips' });
    if ($('pgkolja')) $('pgkolja').onclick = () => TX({ type: 'pung', op: 'kolja' });
    $('pgkodeb').onclick = () => { const k = $('pgkode').value.trim(); if (k) TX({ type: 'pung', op: 'kode', kode: k }); $('pgkode').value = ''; };
  }

  /* ================= FENGSELET (felles for alle episoder) =================
     Arrestert spiller får ett lite oppdrag per runde, avgjort med terning.
     Fange nr. 24 går igjen i hele serien; tilliten huskes mellom spillkvelder. */
  const FENGSEL = String(EP).startsWith('G') ? 'Politikammeret i Skien' : 'Møllergata 19';
  const T24 = 'sf-nr24-tillit';
  const t24Les = () => { try { return Math.min(5, +localStorage.getItem(T24) || 0); } catch (e) { return 0; } };
  const t24Skriv = n => { try { if (n > t24Les()) localStorage.setItem(T24, String(n)); } catch (e) {} };
  /* bruker spillets terning (SF.d6) så kastene i cella også kastes på mobilen og ruller på TV-en (CL-23.12.26-97) */
  const d6 = () => (window.SF && typeof SF.d6 === 'function' ? SF.d6() : 1 + Math.floor(Math.random() * 6));
  const nodeNavn = k => { try { return ((window.KART||{}).nodes && KART.nodes[k] && KART.nodes[k].n) || k; } catch (e) { return k; } };
  function fengselData(G, p) {
    if (!p.fengsel) p.fengsel = { nr: 14 + Object.values(G.players || {}).filter(q => q.fengsel).length, sist: 0, tillit: Math.min(2, t24Les()), bonus: 0, straff: 0, siste: null, logg: [] };
    return p.fengsel;
  }
  function fengselPub(G, p) {
    if (!p || !p.arrested) return null;
    const f = fengselData(G, p), r = G.round || 1;
    return { sted: FENGSEL, nr: f.nr, kan: f.sist !== r && f.straff !== r, straff: f.straff === r, tillit: f.tillit, bonus: f.bonus, siste: f.siste, mål: G.nr24 && !G.nr24.ok ? nodeNavn(G.nr24.k) : null, merker: (p.pung && p.pung.m) || 0, befri: !G.nr24fri && f.tillit >= 3, fri24: !!G.nr24fri, pakke: !!(G.nr24 && G.nr24.ok), london: !G.nr24fri ? (G.nr24LondonT || null) : null, legende: !!p.legende };
  }
  function vaktTipsInne(G) {
    try {
      const n = window.KART.nodes; G.vaktTips = G.vaktTips || [];
      const inne = new Set(Object.values(G.players || {}).filter(q => q.arrested).map(q => q.pos)); const ks = Object.keys(n).filter(k => (n[k].z === 'r' || n[k].z === 'y') && !G.vaktTips.includes(k) && !inne.has(k) && !/fengsel|møllergata|politikammer|arrest/i.test(n[k].n + ' ' + (n[k].m || '')));
      if (!ks.length) return null; const k = ks[Math.floor(Math.random() * ks.length)]; G.vaktTips.push(k); return n[k].n;
    } catch (e) { return null; }
  }
  function fengselOp(G, id, p, u, msg, c) {
    if (!p || !p.arrested) return;
    const f = fengselData(G, p), r = G.round || 1;
    const svar = (h, t) => { f.siste = { h, t }; c.send(id, { type: 'msg', h, p: t }); };
    if (f.sist === r) return svar('Cella', 'Du har allerede gjort noe denne runden. Vent til neste.');
    if (f.straff === r) return svar('Cella', 'Vaktene holder øye med deg. Denne runden må du sitte stille.');
    f.sist = r; const t = d6();
    if (msg.a === 'lytt') {
      if (t >= 4) { const nm = vaktTipsInne(G); const tx = nm ? `Du hører vaktene snakke om posten ved ${nm}.` : 'Du hører vaktene banne over kulda – ingenting nytt.';
        logg(G, `Fra fengselet: ${p.role} hørte vaktskiftet${nm ? ` – vakter ved ${nm}` : ''}.`); svar(`Terning ${t} · Lytt ved døra`, tx + ' Tipset er sendt ut til cellen.');
        vis(c, { who: FENGSEL, h: 'Tips fra innsiden', die: t, p: nm ? `${p.role} hørte vaktskiftet: vakter ved ${nm}.` : `${p.role} hørte ingenting nyttig.` }, 5000); }
      else if (t === 1) { f.straff = r + 1; svar(`Terning ${t} · Oppdaget`, '«Weg von der Tür!» Vakten slår i døra. Neste runde får du ikke gjøre noe.'); }
      else svar(`Terning ${t} · Lytt ved døra`, 'Bare skritt i korridoren. Prøv igjen neste runde.');
    } else if (msg.a === 'nr24') {
      if (t >= 3) {
        f.tillit = Math.min(5, f.tillit + 1); t24Skriv(f.tillit);
        const L = f.tillit; let tx = '';
        if (L === 1) tx = 'Han ser på deg lenge. «Hva sitter du for, da?» Han lyver om sitt eget.';
        else if (L === 2) { const nm = G.peil ? nodeNavn(G.peil) : null; tx = nm ? `Han hvisker: «Den grå bilen med antenna? Den sto ved ${nm} i kveld.»` : '«Vaktene bytter på hel time. Da er gangen tom i to minutter.»'; if (nm) logg(G, `Fange nr. 24: peilebilen sto ved ${nm}.`); }
        else if (L === 3) { const her = new Set(Object.values(G.players || {}).map(q => q.pos)); const ks = Object.keys(G.drops || {}).filter(k => !her.has(k)); const k = ks.length ? ks[Math.floor(Math.random() * ks.length)] : null;
          if (k) { G.nr24 = { k, ok: false }; tx = `«Gjør meg en tjeneste. Gjengen din kan hente pakken min ved ${nodeNavn(k)}. Det skal lønne seg.»`; logg(G, `Fange nr. 24 har et oppdrag ute: hent pakken hans ved ${nodeNavn(k)}.`);
            vis(c, { who: 'Fange nr. 24', h: 'Ekstra oppdrag på utsiden', p: `Hent pakken hans ved ${nodeNavn(k)}. Det skal lønne seg.` }, 7000); } else tx = '«Ikke nå. Kom tilbake senere.»'; }
        else if (L === 4) { f.bonus = Math.max(f.bonus, 2); tx = 'Han trekker en gammel nøkkel fram fra sokken. «Neste gang du prøver å komme deg ut – vent på meg.» (+2 på neste rømningskast)'; }
        else { f.bonus = Math.max(f.bonus, 3); tx = 'Han lener seg mot gitteret. «Jeg er ingen småtyv. Jeg er motstandsmann, som deg. Jeg lar meg ta for bagateller så jeg kan passe på våre folk her inne.»'; logg(G, 'Fange nr. 24 avslørte hvem han egentlig er.');
          vis(c, { who: 'Fange nr. 24', h: '«Jeg er en av dere»', p: `${p.role} har fått full tillit hos Fange nr. 24.` }, 7000); }
        svar(`Terning ${t} · Fange nr. 24 · tillit ${L}/5`, tx);
      } else if (t === 1) { f.tillit = Math.max(0, f.tillit - 1); svar(`Terning ${t} · Fange nr. 24`, '«Halt kjeft, eller jeg roper på vakta.» Han snur seg bort. Tilliten synker.'); }
      else svar(`Terning ${t} · Fange nr. 24`, 'Han tygger på fyrstikken og sier ingenting.');
    } else if (msg.a === 'befri') {
      if (G.nr24fri) return svar('Cella', 'Nr. 24 er allerede ute.');
      if (f.tillit < 3) return svar('Cella', '«Hvorfor skulle jeg stole på deg?» Han trenger mer tillit (3 stjerner).');
      const pk = G.nr24 && G.nr24.ok ? 1 : 0, v = Math.min(6, t + pk);
      if (v >= 5) {
        const begge = v === 6;
        G.nr24fri = { av: p.role, r, k: null, ok: false, sist: r };
        p.legende = true; nr24Lagre(G);
        if (begge) { p.arrested = false; f.bonus = 0; delete p.fengsel; }
        logg(G, begge ? `${p.role} og Fange nr. 24 rømte sammen fra ${FENGSEL}! ${p.role} er nå LEGENDE.` : `${p.role} fikk Fange nr. 24 ut av ${FENGSEL}! ${p.role} sitter igjen – men er nå LEGENDE.`);
        c.send(id, { type: 'msg', h: `Terning ${t}${pk ? ' +1' : ''} · ${begge ? 'Dere er ute – begge to!' : 'Nr. 24 er ute!'}`, p: begge ? 'Nøkkelen fra sokken passer. Dere går ut gjennom vaktskiftet. Du er LEGENDE – kronen er din resten av spillet.' : 'Du lager bråk i gangen mens han smetter ut. Du blir igjen i cella – men du er LEGENDE nå.' });
        try { if (window.FX && FX.feiring && !(window.FXK && FXK.torr)) FX.feiring({ tittel: begge ? 'FLUKTEN LYKTES!' : 'NR. 24 ER FRI!', tekst: `${p.role} ${begge ? 'og Fange nr. 24 rømte sammen' : 'befridde Fange nr. 24'}`, liten: 'Dere har frigjort bonusspiller: nr. 24 følger dere gjennom spillet!', krone: p.role }); } catch (e) {}
      } else if (v >= 3) svar(`Terning ${t}${pk ? ' +1' : ''} · Ikke nå`, '«For mange vakter i gangen. Neste vaktskifte.» Dere trenger 5 eller 6.');
      else if (t === 2) { f.straff = r + 1; svar(`Terning ${t} · Vakta stusser`, '«Was ist hier los?» Vakten blir stående. Neste runde må du sitte stille.'); }
      else { f.tillit = Math.max(0, f.tillit - 1); f.straff = r + 1; svar(`Terning ${t} · Avslørt`, '«Verdammt!» Planen blir oppdaget. Isolat neste runde, og nr. 24 stoler mindre på deg.'); }
    } else if (msg.a === 'ut') {
      const bestikk = Math.min(3, Math.floor(((u && u.m) || 0) / 2)); if (u && bestikk) u.m -= bestikk * 2;
      const trengs = Math.max(2, 6 - f.bonus - bestikk);
      if (t >= trengs) {
        p.arrested = false; f.bonus = 0; delete p.fengsel; logg(G, `${p.role} kom seg ut av ${FENGSEL} (terning ${t}).`);
        c.send(id, { type: 'msg', h: `Terning ${t} · Du er ute!`, p: bestikk ? 'Vakten teller merkene og ser en annen vei. Porten går opp.' : 'Avhøret ga dem ingenting. «Raus!» Du er sluppet – men vaktene kjenner deg nå.' });
        vis(c, { who: FENGSEL, h: `${p.role} er ute igjen!`, die: t, p: bestikk ? 'Bestukket seg ut av fengselet.' : 'Sluppet for mangel på bevis.' }, 7000);
      } else {
        if (t === 1) { f.straff = r + 1; svar(`Terning ${t} · Tatt på fersk gjerning`, '«Verdammt!» Du blir kastet i isolat. Neste runde får du ikke gjøre noe.'); }
        else svar(`Terning ${t} · Ikke nå`, `Du trengte ${trengs} eller mer${bestikk ? ` (bestikkelse ${bestikk * 2} merker brukt)` : ''}. Porten forblir stengt.`);
      }
    }
  }
  const NR24FRI = 'sf-nr24-fri';
  function nr24Lagre(G) {
    if (window.FXK && FXK.torr) return;
    try { const leg = Object.values(G.players || {}).filter(q => q.legende).map(q => q.name); localStorage.setItem(NR24FRI, JSON.stringify({ t: Date.now(), ep: EP, av: G.nr24fri.av, leg })); } catch (e) {}
  }
  function nr24Bonus(G) {
    if (!G.nr24arv) { G.nr24arv = 1;
      try { const a = JSON.parse(localStorage.getItem(NR24FRI) || 'null');
        if (a && a.ep !== EP && Date.now() - a.t < 4 * 3600e3 && !G.nr24fri) {
          G.nr24fri = { av: a.av, arvet: true, r: G.round || 1, k: null, ok: false, sist: G.round || 1 };
          Object.values(G.players || {}).forEach(q => { if ((a.leg || []).includes(q.name)) q.legende = true; });
          logg(G, `Fange nr. 24 er med dere videre fra forrige brett! ${(a.leg || []).length ? 'Legendene bærer fortsatt kronen.' : ''}`);
          try { if (window.FX && FX.feiring) FX.feiring({ tittel: 'NR. 24 ER MED VIDERE', tekst: 'Han kom rett fra forrige oppdrag', liten: 'Bonusspiller: nr. 24 følger dere gjennom spillet!', kort: true }); } catch (e) {}
          nr24Lagre(G);
        } } catch (e) {} }
    /* London minner om nr. 24 til han er ute */
    if (!G.nr24fri) { const r0 = G.round || 1;
      if (G.nr24London !== r0 && (r0 === 2 || (r0 > 2 && r0 % 3 === 2))) { G.nr24London = r0;
        const T = [`Fange nr. 24 sitter i ${FENGSEL}. Han vet hvor tyskerne gjemmer ting. Få ham ut.`,
          `Prioritert oppdrag: nr. 24 i ${FENGSEL} må reddes. Den som havner i cella, vinn tilliten hans – tre stjerner, så kan dere bryte ut.`,
          `Nr. 24 er fortsatt inne. Et offer kan lønne seg: én av dere i cella kan få ham ut. Han er verdt det.`];
        const t = T[(G.nr24LondonN = (G.nr24LondonN || 0) + 1) % T.length];
        logg(G, 'London: ' + t); G.nr24LondonT = t;
        try { if (typeof window.flash === 'function') setTimeout(() => window.flash({ who: 'London', morse: 1, h: 'Redd nr. 24', p: t }), 2500); } catch (e) {} } }
    const o = G.nr24fri; if (!o) return;
    const n = (window.KART || {}).nodes || {};
    /* hemmelig oppdrag som bare nr. 24 kjenner */
    if (!o.k) { const her = new Set(Object.values(G.players || {}).map(q => q.pos)); const ks = Object.keys(n).filter(k => n[k].z !== 'r' && !her.has(k) && !/fengsel|møllergata|politikammer|start/i.test(n[k].n + ' ' + (n[k].m || '')));
      if (ks.length) { o.k = ks[Math.floor(Math.random() * ks.length)]; logg(G, `Nr. 24 hvisker om et skjult våpenlager ved ${nodeNavn(o.k)}. Hent det!`); } }
    if (o.k && !o.ok) { const fri = Object.values(G.players || {}).filter(q => q.role && !q.arrested);
      if (fri.some(q => q.pos === o.k)) { o.ok = true; fri.forEach(q => { if (q.pung) q.pung.m += 3; }); G.alarm = Math.max(0, (G.alarm || 0) - 1);
        logg(G, `Våpenlageret til nr. 24 ved ${nodeNavn(o.k)} er hentet: +3 merker til alle ute og alarmen synker 1.`); } }
    /* hver ny runde speider han for dere, og hjelper dem som sitter inne */
    const r = G.round || 1;
    if (o.sist !== r) { o.sist = r; const nm = vaktTipsInne(G); if (nm) logg(G, `Nr. 24 speider: vakter ved ${nm}.`);
      Object.values(G.players || {}).forEach(q => { if (q.arrested && q.fengsel) q.fengsel.bonus = Math.max(q.fengsel.bonus, 2); }); }
  }
  function fengselSjekk(G) {
    try { nr24Bonus(G); } catch (e) {}
    const o = G.nr24; if (!o || o.ok) return;
    const fri = Object.values(G.players || {}).filter(p => p.role && !p.arrested);
    if (fri.some(p => p.pos === o.k)) {
      o.ok = true; fri.forEach(p => { if (p.pung) p.pung.m += 2; });
      Object.values(G.players || {}).forEach(p => { if (p.arrested && p.fengsel) p.fengsel.bonus = Math.max(p.fengsel.bonus, 2); });
      logg(G, `Pakken til Fange nr. 24 er hentet ved ${nodeNavn(o.k)}: +2 merker til alle ute, og han hjelper de som sitter inne (+2 på rømning).`);
    }
  }
  /* ================= KOLJA – rømt sovjetisk krigsfange (ikke i G1, høsten 1941) ================= */
  const KOLJA_ID = 'agent_8901maf27jv5ea3v1ytvjpg82scf';
  const KOLJA_PAA = EP !== 'G1';
  function koljaSted(G) {
    if (!KOLJA_PAA) return null;
    if (G.kolja && G.kolja.k) return G.kolja;
    try {
      const n = window.KART.nodes; const start = new Set(Object.values(G.players || {}).map(q => q.pos));
      let ks = Object.keys(n).filter(k => n[k].z !== 'r' && !start.has(k) && !/start|fengsel|møllergata|politikammer/i.test(n[k].n + ' ' + (n[k].m || '')));
      if (!ks.length) ks = Object.keys(n);
      const k = ks[Math.floor(Math.random() * ks.length)];
      G.kolja = { k, mat: 0, runde: {} };
      logg(G, `Rykte: en rømt russisk krigsfange gjemmer seg ved ${nodeNavn(k)}.`);
      return G.kolja;
    } catch (e) { return null; }
  }
  function koljaPub(G, p) {
    const K = koljaSted(G); if (!K || !p) return null;
    return { k: K.k, sted: nodeNavn(K.k), mat: K.mat, her: p.pos === K.k && !p.arrested, kan: K.runde[p.role] !== (G.round || 1) };
  }
  function koljaOp(G, id, p, u, c) {
    const K = koljaSted(G); if (!K || !p || !u) return;
    const svar = (h, t) => c.send(id, { type: 'msg', h, p: t });
    if (p.arrested) return;
    if (p.pos !== K.k) return svar('Kolja', `Du må stå ved ${nodeNavn(K.k)} for å gi ham mat.`);
    if (K.runde[p.role] === (G.round || 1)) return svar('Kolja', 'Du har allerede vært hos ham denne runden.');
    if (u.m < 2) return svar('Kolja', 'Du har ikke rasjoneringsmerker nok til brød (2 merker).');
    u.m -= 2; K.mat++; K.runde[p.role] = G.round || 1; const t = d6();
    if (t >= 3) {
      const nm = vaktTipsInne(G);
      const tx = nm ? `«Spasibo, drug. Nemtsy … mange ved ${nm}. Jeg se.»` : '«Spasibo, drug. Peilebilen … den kjører sakte i natt. Pass på.»';
      logg(G, `${p.role} ga Kolja brød${nm ? ` – han så vakter ved ${nm}` : ''}.`);
      svar(`Terning ${t} · Kolja`, tx);
      vis(c, { who: 'Kolja', h: 'Brød mot et tips', die: t, p: nm ? `Den rømte krigsfangen har sett vakter ved ${nm}.` : 'Kolja er takknemlig.' }, 5500);
    } else if (t === 1) {
      G.alarm = Math.min(10, (G.alarm || 0) + 1);
      logg(G, `En nabo så ${p.role} med den russiske fangen. Alarm ${G.alarm}.`);
      svar(`Terning ${t} · Sett!`, 'En gardin rører seg i vinduet over. Noen så dere. Alarmen stiger.');
      vis(c, { who: 'Kolja', h: 'Noen så dere', die: t, p: `En nabo så ${p.role} gi mat til en russisk fange. Alarm +1.` }, 5500);
    } else svar(`Terning ${t} · Kolja`, '«Spasibo … spasibo.» Han spiser i stillhet. Ingen tips denne gangen.');
    if (K.mat === 3) logg(G, 'Kolja spør om gjengen kan hjelpe ham over grensen til Sverige.');
  }
  function koljaKontakt() {
    const A = window.SF && SF.AGENTS; if (!A) return;
    const k = ME0 && ME0.pung && ME0.pung.kolja;
    const vis = !!(KOLJA_PAA && k && !(ME0 && ME0.arrested));
    if (vis) A.kolja = { id: KOLJA_ID, n: 'Kolja', who: 'Rømt russisk krigsfange · gjemmer seg ved ' + k.sted, tag: 'Sulten og redd. Kan lite norsk. Gi ham brød, så får du tips.' };
    else if (A.kolja) delete A.kolja;
  }
  const NR24_ID = 'agent_4301maf1d3pwe3ba9xf9qd94tr55';
  const nr24Minne = () => { try { return JSON.parse(localStorage.getItem('sf-nr24-minne') || '[]'); } catch (e) { return []; } };
  function nr24Kontakt() {
    const A = window.SF && SF.AGENTS; if (!A) return;
    const inne = !!(ME0 && ME0.arrested && ME0.pung && ME0.pung.fengsel);
    if (inne && !A.nr24) A.nr24 = { id: NR24_ID, n: 'Fange nr. 24', who: 'I cella ved siden av – ' + FENGSEL, tag: 'Lun og hes. Stoler ikke på noen. Bruker radiotid.' };
    if (!inne && A.nr24) { delete A.nr24; try { if (bot === 'nr24') bot = null; } catch (e) {} }
  }
  function snakkNr24() {
    const v = document.getElementById('cellevindu'); if (v) v.remove();
    try { nr24Kontakt(); const t = document.querySelector('#tabs [data-t="kontakter"]'); if (t) t.click();
      setTimeout(() => { const b = document.querySelector('[data-b="nr24"]'); if (b) b.click(); }, 120); } catch (e) {}
  }
  function tegnLegende() {
    const leg = !!(ME0 && ME0.pung && ME0.pung.legende), n24 = ME0 && ME0.pung && ME0.pung.nr24;
    let b = document.getElementById('legendemerke');
    if (!leg && !n24) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'legendemerke'; document.body.appendChild(b); }
    b.style.cssText = 'position:fixed;right:10px;top:54px;z-index:61;background:#2a1f08;color:#f2c14e;border:1px solid #f2c14e;border-radius:16px;padding:5px 10px;font:700 13px Georgia,serif;box-shadow:0 0 12px rgba(242,193,78,.45);pointer-events:none';
    b.textContent = (leg ? '👑 LEGENDE' : '') + (n24 ? `${leg ? ' · ' : '👑 '}nr. 24 med${n24.mål ? ` · lager: ${n24.mål}` : ''}` : '');
  }
  /* --- mobil: morse fra London --- */
  const AB29 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ';
  const MZ = { A:'·−',B:'−···',C:'−·−·',D:'−··',E:'·',F:'··−·',G:'−−·',H:'····',I:'··',J:'·−−−',K:'−·−',L:'·−··',M:'−−',N:'−·',O:'−−−',P:'·−−·',Q:'−−·−',R:'·−·',S:'···',T:'−',U:'··−',V:'···−',W:'·−−',X:'−··−',Y:'−·−−',Z:'−−··',Æ:'·−·−',Ø:'−−−·',Å:'·−−·−' };
  function morseLyd(w) { try { const A = new (window.AudioContext || window.webkitAudioContext)(); let t = A.currentTime + .1; const e = .075;
    String(w).split('').forEach(ch => { (MZ[ch] || '').split('').forEach(x => { const d = x === '·' ? e : e * 3; const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 680; g.gain.setValueAtTime(.18, t); g.gain.setValueAtTime(0, t + d); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + d + .01); t += d + e; }); t += e * 2; });
    setTimeout(() => A.close(), (t - A.currentTime) * 1000 + 500); } catch (e) {} }
  let morseSett = 0;
  function tegnMorse() {
    const L = (S0 && S0.morse) || []; const åpne = L.filter(m => !m.løst);
    let b = document.getElementById('morseknapp');
    if (!L.length) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'morseknapp'; b.onclick = aapneMorse; document.body.appendChild(b); }
    const pb = document.getElementById('pungknapp');
    b.style.cssText = `position:fixed;left:10px;bottom:${pb ? (parseInt(pb.style.bottom) + 46) + 'px' : '120px'};z-index:60;background:#0e1a24;color:#cfe6ff;border:1px solid #6fa8dc;border-radius:20px;padding:7px 12px;font:14px Georgia,serif${åpne.length ? ';box-shadow:0 0 0 3px rgba(111,168,220,.35)' : ''}`;
    b.textContent = `📡 Morse${åpne.length ? ` (${åpne.length})` : ''}`;
    const sist = åpne.length ? åpne[åpne.length - 1].i : 0;
    if (sist && sist !== morseSett) { morseSett = sist; morseLyd(åpne[åpne.length - 1].kode); }
    const v = document.getElementById('morsevindu'); if (v) fyllMorse(v);
  }
  function aapneMorse() {
    let v = document.getElementById('morsevindu'); if (v) { v.remove(); return; }
    v = document.createElement('div'); v.id = 'morsevindu';
    v.style.cssText = 'position:fixed;left:8px;right:8px;bottom:120px;z-index:63;background:#0b131b;color:#e6eef6;border:1px solid #6fa8dc;border-radius:12px;padding:14px;font:15px/1.45 Georgia,serif;max-height:74vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.7)';
    document.body.appendChild(v); fyllMorse(v);
  }
  function fyllMorse(v) {
    const L = ((S0 && S0.morse) || []).slice().reverse();
    const fokus = document.activeElement && document.activeElement.closest && document.activeElement.closest('#morsevindu') ? document.activeElement.id : null;
    if (fokus && v.dataset.n === String(L.map(m => m.i + (m.løst ? 'x' : '')).join())) return;
    v.dataset.n = L.map(m => m.i + (m.løst ? 'x' : '')).join();
    v.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-family:'Courier New',monospace;letter-spacing:.15em;color:#9fc4ff">MORSE FRA LONDON</b><button id="mlukk" style="background:none;border:0;color:#e6eef6;font-size:20px">✕</button></div>
      <p style="margin:6px 0 10px;opacity:.85">Stedsnavnet er kryptert med Enigma: hver bokstav er flyttet 1–6 plasser fram. Trykk en bokstav i koden (eller skriv den i rotoren) – lampene viser de seks mulighetene. Trykk en lampe for å skrive den i svaret.</p>
      <div class="enig" style="margin:0 0 10px"><div class="enig-kropp"><label class="enig-rotor"><input id="mrotor" maxlength="2" autocomplete="off" placeholder="A"></label><div id="mlamper" class="enig-lamper"></div></div></div>` +
      L.map(m => `<div style="border:1px solid ${m.løst ? '#3f9a56' : '#6fa8dc'};border-radius:10px;padding:9px 10px;margin:0 0 8px">
        <div style="font:700 22px 'Courier New',monospace;letter-spacing:.12em">${m.kode.split('').map(ch => `<span data-c="${esc(ch)}" style="display:inline-block;padding:0 3px;border-bottom:2px dotted #6fa8dc;margin-right:2px">${esc(ch)}</span>`).join('')} <button data-l="${esc(m.kode)}" style="font-size:13px;padding:2px 8px;border-radius:8px;border:1px solid #6fa8dc;background:transparent;color:#cfe6ff">▶</button></div>
        <div style="font:16px 'Courier New',monospace;color:#9fc4ff;margin:2px 0 6px">${esc(m.morse)}</div>
        ${m.løst ? `<div style="color:#7fd39a">✔ ${esc(m.navn)} – knekt av ${esc(m.av)}</div>` : `<form data-i="${m.i}" style="display:flex;gap:6px"><input id="ms${m.i}" placeholder="Hva står det?" style="flex:1;padding:8px;border-radius:8px;border:1px solid #6fa8dc;background:#101c27;color:#e6eef6;font:15px Georgia,serif"><button style="padding:8px 12px;border-radius:8px;border:0;background:#6fa8dc;color:#0b131b;font:700 15px Georgia,serif">Send</button></form>`}</div>`).join('');
    v.querySelector('#mlukk').onclick = () => v.remove();
    v.querySelectorAll('button[data-l]').forEach(x => x.onclick = () => morseLyd(x.dataset.l));
    v.querySelectorAll('form[data-i]').forEach(f => f.onsubmit = e => { e.preventDefault(); const inp = f.querySelector('input'); if (TX && inp.value.trim()) TX({ type: 'pung', op: 'morse', i: +f.dataset.i, svar: inp.value.trim() }); });
    const r = v.querySelector('#mrotor'), lp = v.querySelector('#mlamper');
    const tegnL = () => { const ch = (r.value.slice(-1) || '').toUpperCase(); r.value = ch; const i = AB29.indexOf(ch); lp.innerHTML = [1, 4, 2, 5, 3, 6].map(k => `<div class="enig-l"><small>${k}</small><b class="${i < 0 ? '' : 'pa'}">${i < 0 ? '·' : AB29[(i - k + 29) % 29]}</b></div>`).join(''); };
    r.oninput = tegnL; r.onfocus = () => r.select(); tegnL();
    v.querySelectorAll('span[data-c]').forEach(x => x.onclick = () => { r.value = x.dataset.c; tegnL(); });
    lp.onclick = e => { const b = e.target.closest('b.pa'); const f = v.querySelector('form[data-i] input'); if (b && f) f.value += b.textContent; };
  }
  /* --- mobil: knapp og vindu for cella --- */
  function tegnCelle(pb) {
    try { tegnLegende(); } catch (e) {}
    try { tegnMorse(); } catch (e) {}
    const f = ME0 && ME0.pung && ME0.pung.fengsel;
    let b = document.getElementById('celleknapp');
    if (!f || !ME0.arrested) { if (b) b.remove(); const v = document.getElementById('cellevindu'); if (v) v.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'celleknapp'; b.onclick = aapneCelle; document.body.appendChild(b);
      const st = document.createElement('style'); st.textContent = '@keyframes cellep{50%{box-shadow:0 0 0 6px rgba(200,50,42,.35)}}#celleknapp.ny{animation:cellep 1.4s infinite}'; document.head.appendChild(st); }
    b.style.cssText = `position:fixed;left:10px;bottom:${pb ? pb.style.bottom : '74px'};z-index:60;background:#3a0f0c;color:#f2e6c9;border:1px solid #c8322a;border-radius:20px;padding:7px 12px;font:14px Georgia,serif`;
    b.className = f.kan ? 'ny' : '';
    b.textContent = `⛓ Celle ${f.nr}${f.kan ? ' · ny runde' : ''}`;
    const v = document.getElementById('cellevindu'); if (v) fyllCelle(v);
    if (f.kan && !b.dataset.vist) { b.dataset.vist = '1'; aapneCelle(); } if (!f.kan) delete b.dataset.vist;
  }
  function aapneCelle() {
    let v = document.getElementById('cellevindu'); if (v) { v.remove(); return; }
    v = document.createElement('div'); v.id = 'cellevindu';
    const pb = document.getElementById('pungknapp');
    v.style.cssText = `position:fixed;left:8px;right:8px;bottom:${pb ? (parseInt(pb.style.bottom) + 46) + 'px' : '118px'};z-index:62;background:#160d0b;color:#f2e6c9;border:1px solid #c8322a;border-radius:12px;padding:14px;font:15px/1.45 Georgia,serif;max-height:72vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.7)`;
    document.body.appendChild(v); fyllCelle(v);
  }
  /* oppdragskort øverst i cella: målet er å få ut nr. 24 (CL-23.12.26-13) */
  function oppdragKort(f) {
    if (f.fri24) return f.legende ? `<div style="border:1px solid #f2c14e;background:#2a1f08;border-radius:10px;padding:10px 12px;margin:0 0 10px;color:#f2c14e"><b style="font-family:'Courier New',monospace;letter-spacing:.12em">OPPDRAG FULLFØRT</b><br>👑 Du er LEGENDE. Nr. 24 er ute og følger gjengen.</div>` : '';
    const t = Math.min(3, f.tillit || 0), klar = t >= 3;
    const stj = `<span style="font-size:22px;letter-spacing:4px;color:#f2c14e">${'★'.repeat(t)}<span style="color:#6b5a3a">${'☆'.repeat(3 - t)}</span></span>`;
    return `<div style="border:2px solid #f2c14e;background:linear-gradient(#2a1f08,#1a1208);border-radius:12px;padding:10px 12px;margin:0 0 12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-family:'Courier New',monospace;letter-spacing:.12em;color:#f2c14e">OPPDRAG: FÅ UT NR. 24</b>${stj}</div>
      ${f.london ? `<p style="margin:6px 0;font-style:italic;color:#e8d9b0">📻 London: «${esc(f.london)}»</p>` : ''}
      <p style="margin:6px 0 4px;font-size:14px">${klar ? '<b style="color:#f2c14e">Han stoler på deg nå. Prøv å befri ham!</b>' : `Vinn tilliten hans – ${3 - t} stjerne${3 - t === 1 ? '' : 'r'} igjen:`}</p>
      ${klar ? '' : `<p style="margin:0;font-size:13px;line-height:1.5">🚬 Snakk med ham (3+ gir en stjerne)<br>💬 Hvisk med ham – vis at du er på deres side<br>📦 Gjengen henter pakken hans: +1 på befri-kastet</p>`}
      <p style="margin:8px 0 0;font-size:13px;color:#f2c14e">Lykkes du: 👑 Legende resten av spillet + nr. 24 blir bonusspiller.</p></div>`;
  }
  function fyllCelle(v) {
    const f = ME0 && ME0.pung && ME0.pung.fengsel; if (!f) return;
    const st = '★'.repeat(f.tillit) + '☆'.repeat(5 - f.tillit);
    const ut = Math.max(2, 6 - f.bonus - Math.min(3, Math.floor((f.merker || 0) / 2)));
    v.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-family:'Courier New',monospace;letter-spacing:.1em;color:#e05a4e">${esc(f.sted).toUpperCase()} · CELLE ${f.nr}</b><button id="clukk" style="background:none;border:0;color:#f2e6c9;font-size:20px">✕</button></div>
      <p style="margin:6px 0 10px;opacity:.85">Du er arrestert. Gjengen fortsetter ute. Hver runde kan du gjøre én ting her inne – terningen avgjør.</p>
      ${oppdragKort(f)}
      ${f.siste ? `<div style="background:#2a1a14;border:1px solid #6b2a20;border-radius:10px;padding:8px 10px;margin-bottom:10px"><b>${esc(f.siste.h)}</b><br>${esc(f.siste.t)}</div>` : ''}
      ${f.straff ? '<p style="color:#e05a4e"><b>Isolat:</b> vaktene holder øye med deg denne runden.</p>' : f.kan ? `
      <button data-a="lytt" style="display:block;width:100%;margin:0 0 8px;padding:10px;border-radius:10px;border:1px solid #d9a441;background:#d9a441;color:#1a1208;font:15px Georgia,serif;text-align:left"><b>👂 Lytt ved døra</b> – 4+ gir vakttips ute · 1 = oppdaget</button>
      <button data-a="nr24" style="display:block;width:100%;margin:0 0 8px;padding:10px;border-radius:10px;border:1px solid #d9a441;background:transparent;color:#f2e6c9;font:15px Georgia,serif;text-align:left"><b>🚬 Snakk med Fange nr. 24</b> – 3+ gir tillit (${st})</button>
      ${f.befri ? `<button data-a="befri" style="display:block;width:100%;margin:0 0 8px;padding:10px;border-radius:10px;border:1px solid #f2c14e;background:#3a2a08;color:#f2e6c9;font:15px Georgia,serif;text-align:left"><b>👑 Befri Fange nr. 24</b> – 6: dere rømmer begge · 5: han rømmer, du blir igjen${f.pakke ? ' · +1 for pakken' : ''}</button>` : !f.fri24 ? `<button disabled style="display:block;width:100%;margin:0 0 8px;padding:10px;border-radius:10px;border:1px dashed #6b5a3a;background:transparent;color:#8d8270;font:15px Georgia,serif;text-align:left"><b>🔒 Befri Fange nr. 24</b> – låst til du har ★★★ tillit (nå ${'★'.repeat(Math.min(3, f.tillit))}${'☆'.repeat(Math.max(0, 3 - f.tillit))})</button>` : ''}
      <button data-a="ut" style="display:block;width:100%;margin:0 0 8px;padding:10px;border-radius:10px;border:1px solid #d9a441;background:transparent;color:#f2e6c9;font:15px Georgia,serif;text-align:left"><b>🗝 Prøv å komme ut</b> – trenger ${ut}+${f.merker >= 2 ? ' (bruker merker som bestikkelse)' : ''}</button>` : '<p style="opacity:.8">Du har gjort ditt denne runden. Vent på neste.</p>'}
      <button id="cprat" style="display:block;width:100%;margin:4px 0 8px;padding:10px;border-radius:10px;border:1px dashed #d9a441;background:transparent;color:#f2e6c9;font:15px Georgia,serif;text-align:left"><b>💬 Hvisk med Fange nr. 24</b> – prat med ham, skriv eller snakk</button>
      ${f.mål ? `<p style="margin:8px 0 0;font-size:14px">Fange nr. 24 venter på pakken sin ved <b>${esc(f.mål)}</b> – be gjengen hente den.</p>` : ''}
      ${f.fri24 ? '<p style="margin:8px 0 0;color:#f2c14e">👑 Nr. 24 er ute og hjelper dere (+2 på rømning).</p>' : ''}<p style="margin:8px 0 0;font-size:13px;opacity:.75">Tillit hos Fange nr. 24: ${st}. Gjengen kan gi deg merker via pungen – 2 merker = +1 på rømningskastet.</p>`;
    v.querySelector('#clukk').onclick = () => v.remove();
    const cp = v.querySelector('#cprat'); if (cp) cp.onclick = snakkNr24;
    v.querySelectorAll('button[data-a]').forEach(x => x.onclick = () => { if (TX) TX({ type: 'pung', op: 'celle', a: x.dataset.a }); v.querySelectorAll('button[data-a]').forEach(y => y.disabled = true); });
  }
})();

/* ===== Terningkast: spilleren kaster selv på mobilen (CL-22.12.26-96 d) ===== */
(function () {
  /* TV-en: alle kast går via FXK, så kast som tilhører en spiller kan vente på mobilen */
  if (window.SF && typeof SF.d6 === 'function' && !SF.__d6) { SF.__d6 = SF.d6; SF.d6 = () => (window.FXK ? FXK.d6(SF.__d6) : SF.__d6()); }
  /* mobilen: vis «Kast terningen» når TV-en venter på deg */
  if (!window.PUNG || typeof PUNG.fone !== 'function') return;
  const PIP = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const flate = n => Array.from({ length: 9 }, (_, i) => `<i style="width:16px;height:16px;border-radius:50%;place-self:center;background:${PIP[n].includes(i) ? '#2a1f10' : 'transparent'}"></i>`).join('');
  const st = document.createElement('style');
  st.textContent = `#pkast{position:fixed;inset:0;z-index:9500;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:rgba(8,10,14,.97);color:#f3ead3;font:700 22px Georgia,serif;text-align:center;padding:20px;overflow:auto}
#pkast.on{display:flex}#pkast button{width:150px;height:150px;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);padding:22px;background:#f3ead3;border:3px solid #5a4a2a;border-radius:28px;box-shadow:0 8px 24px rgba(0,0,0,.6);animation:pkv 1.2s ease-in-out infinite}
#pkast button:active{transform:scale(.92)}#pkast small{font:400 15px Georgia,serif;color:#c9b79a}
#pkast .hv{font-size:26px}#pkast .ov{font:700 14px 'Courier New',monospace;letter-spacing:.3em;color:#e8a13a}
.put{width:100%;max-width:420px;font:600 16px Georgia,serif;text-align:left}.put div{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:8px;margin:5px 0;color:#111}
.put .rod{background:#d8352a;color:#fff}.put .gul{background:#f2c22e}.put .gronn{background:#3f9a56;color:#fff}.put b{font-family:'Courier New',monospace;letter-spacing:.05em}
.pp{display:inline-grid;grid-template:repeat(3,1fr)/repeat(3,1fr);width:26px;height:26px;padding:3px;background:#f3ead3;border:2px solid #5a4a2a;border-radius:6px;margin-right:2px;flex:none}.pp i{width:5px;height:5px;border-radius:50%;place-self:center}.pp i.p{background:#2a1f10}
#pkort{position:fixed;inset:0;z-index:9600;display:none;align-items:center;justify-content:center;background:rgba(8,10,14,.8);padding:18px}#pkort.on{display:flex}
#pkort .k{width:100%;max-width:440px;padding:22px 22px 20px;border-radius:6px;transform:rotate(-2deg);box-shadow:0 14px 40px rgba(0,0,0,.7);font-family:'Courier New',monospace;color:#000;animation:pkk .4s cubic-bezier(.2,.8,.3,1.2)}
@keyframes pkk{from{transform:rotate(-8deg) scale(.6);opacity:0}}
#pkort .rod{background:#d8352a}#pkort .gul{background:#f2c22e}#pkort .gronn{background:#3f9a56}
#pkort .hd{font:700 15px 'Courier New',monospace;letter-spacing:.25em;display:flex;justify-content:space-between;align-items:center}
#pkort .tx{margin:16px 0;font:900 28px/1.15 'Courier New',monospace;text-transform:uppercase}
#pkort .sp{display:inline-block;border:3px solid #000;padding:3px 10px;font:900 17px 'Courier New',monospace;letter-spacing:.2em;transform:rotate(-3deg)}
#pkort .rod .tx,#pkort .gronn .tx,#pkort .rod .hd,#pkort .gronn .hd,#pkort .rod .sp,#pkort .gronn .sp{-webkit-text-stroke:.16em #fff;paint-order:stroke fill}
#pkort small{display:block;margin-top:14px;font:400 13px Georgia,serif;color:inherit;opacity:.8}
@keyframes pkv{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg) scale(1.05)}}`;
  document.head.appendChild(st);
  let sendt = false, flt = 5, blink = null, RADER = null, HVA = '', sistKort = 0;
  const escp = x => String(x == null ? '' : x).replace(/[<&>]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;' }[c]));
  const lite = n => `<span class="pp">${Array.from({ length: 9 }, (_, i) => `<i class="${PIP[n].includes(i) ? 'p' : ''}"></i>`).join('')}</span>`;
  const m6 = rr => { const ut = []; (rr || []).forEach(r => { if (r.v.includes(6) && r.farge !== 'rod') { const a = r.v.filter(x => x !== 6); if (a.length) ut.push(Object.assign({}, r, { v: a })); ut.push(Object.assign({}, r, { v: [6], farge: 'gronn', h: r.h + ' + uventet hjelp fra Milorg', stempel: r.stempel + ' + MILORG' })); } else ut.push(r); }); return ut; };
  const tabellHtml = () => RADER && RADER.length ? `<div class="put">${m6(RADER).map(r => `<div class="${r.farge}"><span style="display:flex">${r.v.map(lite).join('')}</span><span>${escp(r.h)} · <b>${escp(r.stempel)}</b></span></div>`).join('')}</div>` : '';
  const ORD = { rod: 'TAP', gul: 'FARE', gronn: 'FLAKS' };
  const visKort = k => {
    if (!k || !k.t || k.t === sistKort) return; sistKort = k.t;
    let o = document.getElementById('pkort'); if (!o) { o = document.createElement('div'); o.id = 'pkort'; document.body.appendChild(o); }
    o.innerHTML = `<div class="k ${escp(k.farge)}"><div class="hd"><span>TELEGRAM · ${ORD[k.farge] || ''}</span>${k.n ? lite(k.n) : ''}</div><div class="tx">${escp(k.tekst)}</div><span class="sp">${escp(k.stempel)}</span><small>Trykk for å lukke</small></div>`;
    o.classList.add('on'); clearTimeout(o._t); o.onclick = () => o.classList.remove('on'); o._t = setTimeout(() => o.classList.remove('on'), 7000);
  };
  const vis = (paa, tx) => {
    let o = document.getElementById('pkast');
    if (!paa) { if (o) o.classList.remove('on'); sendt = false; clearInterval(blink); return; }
    if (!o) { o = document.createElement('div'); o.id = 'pkast'; document.body.appendChild(o); }
    if (o.classList.contains('on')) return;
    o.innerHTML = `<div class="ov">DIN TUR Å KASTE</div>${HVA ? `<div class="hv">${escp(HVA)}</div>` : ''}<button type="button" aria-label="Kast terningen">${flate(flt)}</button><small>Trykk på terningen. Den ruller på TV-en.</small>${tabellHtml()}`;
    o.classList.add('on');
    const b = o.querySelector('button');
    clearInterval(blink); const t = blink = setInterval(() => { flt = 1 + Math.floor(Math.random() * 6); b.innerHTML = flate(flt); }, 220);
    b.onclick = () => { if (sendt) return; sendt = true; clearInterval(t); b.style.animation = 'none'; tx({ type: 'kast' }); o.querySelector('small').textContent = 'Se på TV-en …'; setTimeout(() => o.classList.remove('on'), 900); };
  };
  const of = PUNG.fone;
  PUNG.fone = function (S, ME, tx) {
    try { RADER = S && S.kastUtfall && ME ? S.kastUtfall[ME.id] || null : null; HVA = S && S.kastHva && ME ? S.kastHva[ME.id] || '' : ''; } catch (e) {}
    try { vis(!!(S && ME && Array.isArray(S.kast) && S.kast.includes(ME.id)), tx); } catch (e) {}
    try { if (S && S.kort && ME) visKort(S.kort[ME.id]); } catch (e) {}
    return of.apply(this, arguments);
  };
})();

/* ===== Tilbakemelding til utvikleren: frivillig felt på mobilen når episoden er slutt (alle episoder) ===== */
(function(){
  if(!window.PUNG||typeof PUNG.fone!=='function')return;
  const MOTTAK='https://formsubmit.co/ajax/post@prototypedesign.no';
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const ep=()=>{const m=location.pathname.match(/skyggefronten\/(ep\d|g\d)\//);return m?m[1].toUpperCase():'EP1'};
  let vistFor='';
  const st=document.createElement('style');
  st.textContent=`#ptilbake{position:fixed;left:0;right:0;bottom:0;z-index:9400;background:#14110c;border-top:3px solid #e8a13a;color:#f3ead3;font:16px Georgia,serif;padding:14px 16px 18px;box-shadow:0 -8px 30px rgba(0,0,0,.6);max-height:80vh;overflow:auto}
#ptilbake h3{margin:0 0 4px;font:700 17px Georgia,serif;color:#e8c27a}#ptilbake p{margin:0 0 10px;font-size:14px;color:#c9b79a}
#ptilbake textarea,#ptilbake input{width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px;border-radius:8px;border:1px solid #5a4a2a;background:#0c0b09;color:#f3ead3;font:15px Georgia,serif}
#ptilbake textarea{min-height:90px;resize:vertical}#ptilbake .rad{display:flex;gap:10px}#ptilbake button{flex:1;padding:12px;border-radius:10px;border:0;font:700 16px Georgia,serif;cursor:pointer}
#ptilbake .send{background:#e8a13a;color:#1a1208}#ptilbake .lukk{background:#2a251c;color:#f3ead3}#ptilbake .ok{color:#9fd39a;font-weight:700}#ptilbake .feil{color:#f19a8a}
#ptilbakeknapp{position:fixed;right:12px;bottom:12px;z-index:9300;padding:10px 14px;border-radius:20px;border:1px solid #e8a13a;background:#14110c;color:#e8c27a;font:700 14px Georgia,serif;display:none}`;
  document.head.appendChild(st);
  const knapp=document.createElement('button');knapp.id='ptilbakeknapp';knapp.type='button';knapp.textContent='✉ Skriv til utvikleren';knapp.onclick=()=>aapne();document.body.appendChild(knapp);
  let ME_=null;
  function aapne(){
    let o=document.getElementById('ptilbake');if(o){o.style.display='block';knapp.style.display='none';return}
    o=document.createElement('div');o.id='ptilbake';
    o.innerHTML=`<h3>✉ En beskjed til utvikleren?</h3><p>Helt frivillig. Fant du en feil, eller har du en god idé til Skyggefronten? Skriv det her, så havner det hos utvikleren.</p>
<textarea id="ptb_tekst" maxlength="3000" placeholder="Feil, ideer eller ros …"></textarea>
<input id="ptb_navn" maxlength="80" placeholder="Navn (frivillig)">
<input id="ptb_epost" type="email" maxlength="120" placeholder="E-post hvis du vil ha svar (frivillig)">
<input id="ptb_honning" name="_honey" style="display:none" tabindex="-1" autocomplete="off">
<div class="rad"><button type="button" class="lukk">Lukk</button><button type="button" class="send">Send</button></div><p id="ptb_status" style="margin:8px 0 0"></p>`;
    document.body.appendChild(o);knapp.style.display='none';
    o.querySelector('.lukk').onclick=()=>{o.style.display='none';knapp.style.display='block'};
    o.querySelector('.send').onclick=async()=>{
      const tekst=o.querySelector('#ptb_tekst').value.trim(),status=o.querySelector('#ptb_status'),sb=o.querySelector('.send');
      if(!tekst){status.className='feil';status.textContent='Skriv noe først.';return}
      if(o.querySelector('#ptb_honning').value)return;
      sb.disabled=true;status.className='';status.textContent='Sender …';
      const navn=o.querySelector('#ptb_navn').value.trim(),epost=o.querySelector('#ptb_epost').value.trim();
      const data={_subject:'Skyggefronten '+ep()+' – tilbakemelding',_template:'table',_captcha:'false',episode:ep(),rolle:(ME_&&ME_.role)||'',navn:navn||'(ikke oppgitt)',melding:tekst,tid:new Date().toLocaleString('nb-NO')};
      if(epost){data.email=epost;data._replyto=epost}
      try{const ac=new AbortController();setTimeout(()=>ac.abort(),15000);const r=await fetch(MOTTAK,{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)});const j=await r.json().catch(()=>({}));
        if(r.ok&&String(j.success)!=='false'){status.className='ok';status.textContent='Takk! Beskjeden er sendt.';o.querySelector('#ptb_tekst').value='';setTimeout(()=>{o.style.display='none';knapp.style.display='block'},2500)}
        else throw new Error(j.message||r.status)}
      catch(e){status.className='feil';status.innerHTML='Kunne ikke sende nå. Du kan skrive til <a style="color:#e8c27a" href="mailto:post@prototypedesign.no?subject='+encodeURIComponent('Skyggefronten '+ep())+'&body='+encodeURIComponent(tekst)+'">post@prototypedesign.no</a>.';sb.disabled=false}
    };
  }
  const of=PUNG.fone;
  PUNG.fone=function(S,ME){
    try{ME_=ME;if(S&&S.over&&ME){const k=(S.over.h||'')+'|'+(S.over.p||'').slice(0,40);if(vistFor!==k){vistFor=k;setTimeout(aapne,4000)}}
      else if(!S||!S.over){knapp.style.display='none';const o=document.getElementById('ptilbake');if(o)o.style.display='none';vistFor=''}}catch(e){}
    return of.apply(this,arguments)};
})();

/* ===== Avisutklipp fra krigsårene (avis.js) lastes inn på TV og mobil ===== */
(function () { try { const c = document.currentScript; if (!c || !c.src) return; const s = document.createElement('script'); s.src = c.src.replace(/pung\.js(\?.*)?$/, 'avis.js'); document.head.appendChild(s); } catch (e) {} })();

/* ===== Brettet på mobilen (mobilbrett.js), spill uten TV (vert.js), arkivet (lag.js) og lys og stemning på TV-brettet (stemning.js), 01.01.2027 =====
   Må lastes før siden lager forbindelsen, derfor document.write mens siden leses inn. */
(function () { try { const c = document.currentScript; if (!c || !c.src || !window.Peer || document.readyState !== 'loading') return; const b = c.src.replace(/pung\.js(\?.*)?$/, ''); if (!window.MBRETT) document.write('<script src="' + b + 'mobilbrett.js?v=1"><\/script>'); if (!window.SFVERT) document.write('<script src="' + b + 'vert.js?v=1"><\/script>'); if (!window.SFLAG) document.write('<script src="' + b + 'lag.js?v=1"><\/script>'); if (window.FX && window.FX_EP && !window.FX.stemning && document.getElementById('stage') && !/[?&]vert=1/.test(location.search)) document.write('<script src="' + b + 'stemning.js?v=4"><\/script>'); if (window.FX && window.FX_EP && !window.SFTITTEL && document.getElementById('bstart')) document.write('<script src="' + b + 'tittelfilm.js?v=1"><\/script>'); } catch (e) {} })();
