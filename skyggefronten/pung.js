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
  const KOFI = 'https://ko-fi.com/kjentmann'; // bytt til egen Skyggefronten-side når den finnes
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
    const R = radio(G);
    const liste = Object.entries(G.players || {}).map(([id, p]) => { const u = oppdater(G, id, p); return u ? { id, role: p.role, m: u.m, kr: u.kr } : null; }).filter(Boolean);
    return { liste, radio: { igjen: Math.max(0, R.grense - R.brukt), grense: R.grense, tekst: R.tekst, tekstMaks: TEKST_MAKS }, kofi: KOFI };
  };
  P.tvMine = (G, id) => {
    if (!G.started) return null;
    const p = G.players[id]; const u = oppdater(G, id, p); if (!u) return null;
    return { m: u.m, kr: u.kr, tips: u.tips, ep: EP };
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
      case 'tekst': R.tekst++; return ferdig();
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
      S.liste.map(x => `<div>${esc(x.role)}: <b>${x.m}</b> merker · <b>${x.kr}</b> kr</div>`).join('') + qr;
  };

  /* ================= MOBIL ================= */
  let S0 = null, ME0 = null, TX = null;
  const LKEY = 'sf-halvorsen-minne';
  const minne = () => { try { return JSON.parse(localStorage.getItem(LKEY) || '[]'); } catch (e) { return []; } };
  P.fone = (S, ME, tx) => { S0 = S; ME0 = ME; TX = tx; tegnKnapp(); };
  P.kanTale = () => !(S0 && S0.pung && S0.pung.radio.igjen <= 0);
  P.kanSkrive = () => !(S0 && S0.pung && S0.pung.radio.igjen <= 0 && S0.pung.radio.tekst >= S0.pung.radio.tekstMaks);
  P.standard = k => k === EPI.key ? 'Fru Halvorsen rekker deg en lapp over disken: «Linja er død i kveld. Følg kortene og dropboksene.»' : '… radioen er stille. London sender bare standardtelegram: «FORTSETT ETTER PLANEN STOPP SJEKK DROPBOKSENE STOPP»';
  P.tomTekst = () => `<p>Kveldens radiotid er brukt opp. Figurene svarer fortsatt skriftlig.</p><p>Vil dere snakke mer, kan dere støtte spillet på <a href="${KOFI}" target="_blank" rel="noopener">Ko-fi</a> og få en radiokode (+${PAAFYLL_SEK / 60} min). Koden skrives inn under 💰 Pung.</p>`;
  P.vars = (k, v) => {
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
      ${R ? `<div style="margin-top:10px"><b>📻 Radiotid i kveld:</b> ${Math.floor(R.igjen / 60)} min igjen</div>` : ''}
      <div style="margin-top:6px;display:flex;gap:6px"><input id="pgkode" placeholder="Radiokode (RT-1234)" style="flex:1"><button id="pgkodeb">Bruk</button></div>
      <p style="font-size:13px;margin:8px 0 0">Liker dere spillet? <a href="${KOFI}" target="_blank" rel="noopener" style="color:#d9a441">Spander en ekte kaffe på Ko-fi</a> – da holder vi radioen i gang.</p>`;
    const $ = id => v.querySelector('#' + id);
    $('pglukk').onclick = () => v.remove();
    if ($('pggi')) $('pggi').onclick = () => { TX({ type: 'pung', op: 'gi', to: $('pgtil').value, m: +$('pgm').value || 0, kr: +$('pgkr').value || 0 }); $('pgm').value = ''; $('pgkr').value = ''; };
    if ($('pgtips')) $('pgtips').onclick = () => TX({ type: 'pung', op: 'kjoptips' });
    $('pgkodeb').onclick = () => { const k = $('pgkode').value.trim(); if (k) TX({ type: 'pung', op: 'kode', kode: k }); $('pgkode').value = ''; };
  }
})();
