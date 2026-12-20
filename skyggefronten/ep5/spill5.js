// Skyggefronten · Arkivet — felles spilldata for TV og mobil
window.SF = (function () {
  const K = window.KART;
  const ROLES = [
    { n: 'Spurven', d: 'Bud for en blomsterbutikk på Majorstua', start: 'MAJ', f: 'Kan flytte ett ekstra felt uten terning, én gang.' },
    { n: 'Fiolinen', d: 'Musikkstudent som øver i Gamle Logen', start: 'LOG', f: 'Får ett ekstra hint til BBC-koden fra London.' },
    { n: 'Smeden', d: 'Mekaniker på et verksted på Grønland', start: 'GRO', f: 'Kan dirke opp låser: første mislykkede forsøk på å redde arkivet teller ikke.' },
    { n: 'Bibliotekaren', d: 'Ansatt i Deichmanske bibliotek på Hammersborg', start: 'DEI', f: 'Kjenner stikkordet til Vaktmesteren på Victoria Terrasse.' },
    { n: 'Telegrafen', d: 'Sentralborddame i Telegrafverket', start: 'TEL', f: 'Får se tyskernes neste trekk én gang.' },
    { n: 'Lokføreren', d: 'Fyrbøter ved Østbanen', start: 'OST', f: 'Kan ta trikken uten kontrollkast én gang.' }
  ];
  const PARTS = ['Nøkkelen', 'Uniformen', 'Passersedelen'];
  const SAFES = ['TEL', 'LOG', 'DEI', 'OST'];
  const CALLS = [['LERKE', 'Syrinene blomstrer snart i Slottsparken'], ['TROST', 'Onkel Per har funnet flagget på loftet'], ['SPURV', 'Våren kommer tidlig i år'], ['GAUK', 'Bakeren har fått hvetemel igjen']];
  const STIKKORD = ['Er kjelen fyrt opp i natt?', 'Jeg skal hente kosten min', 'Det lukter røyk i trappa', 'Har De en ekstra nøkkel til kjelleren?'];
  const AGENTS = {
    london: { id: 'agent_9601ma9hdhrnea587knk93qqeqmc', n: 'London', who: 'Radiooperatøren på Home Station', tag: 'Svarer bare på kallesignalet.' },
    vaktmester: { id: 'agent_2901ma9hdk4dferbdd5bw6d4tnq8', n: 'Vaktmesteren på Victoria Terrasse', who: 'Fyrer i kjelleren for tyskerne', tag: 'Han vil høre et stikkord.' },
    drosje: { id: 'agent_6301ma9hdm6jerp8af5zemjdra4w', n: 'Drosjesjåføren', who: 'Kjører gengassdrosje om natta', tag: 'Kan frakte en pakke én gang.' },
    avisgutt: { id: 'agent_8901ma9hdp11e6kr6we91mtab4xj', n: 'Avisgutten', who: 'Har sett Sipo-bilen', tag: 'Vil ha sukkertøy.' },
    soldat: { id: 'agent_7501ma616p7pe3sa7ehvgmnnsegj', n: 'Den tyske soldaten', who: 'Kontrollposten', tag: 'Avhøret ved kontroll.' }
  };
  const CARDS = [
    { n: 'Flyalarm', t: 'Åpent', x: 'Sirenene uler, og byen mørklegges. Trikken går ikke resten av runden, og Sipo-bilen står stille i tyskernes trekk.', fx: 'flyalarm' },
    { n: 'Kontroll på trikken', t: 'Åpent', x: 'Feltgendarmer går gjennom vognene. Ut neste runde kontrolleres all trikkereise på 1–3, uansett sone.', fx: 'trikkekontroll' },
    { n: 'Køen utenfor kolonialen', t: 'Åpent', x: 'En lang rasjoneringskø gir dekning. Spillere på Grünerløkka, Grønland eller Gamle Oslo slipper kontrollkast denne runden.', fx: 'ko' },
    { n: 'Sipo-bilen sett', t: 'Åpent', x: 'En svart bil med lyskaster på taket kjører sakte forbi. Sipo-bilen flytter 2 felt mot nærmeste bærer.', fx: 'peil2' },
    { n: 'Is på elva', t: 'Åpent', x: 'Stien langs Akerselva er speilblank. Ut neste runde kan elva bare brukes ett felt.', fx: 'is' },
    { n: 'Strømbrudd i øst', t: 'Åpent', x: 'Lysene går på østkanten. Sipo-bilen mister sporet og kjører tilbake til Stortinget.', fx: 'strom' },
    { n: 'BBC: «Flagget kan snart heises»', t: 'Åpent', x: 'London gir grønt lys. Neste forsøk på å redde arkivet lykkes automatisk, men alarmen stiger med 1.', fx: 'ski' },
    { n: 'Husundersøkelse', t: 'Åpent', x: 'Tyskerne går inn i gårdene. Alle spillere på stedet som terningen peker ut, må gjennom kontroll.', fx: 'hus' },
    { n: 'Ekstra patruljer', t: 'Åpent', x: 'Soldater på hvert gatehjørne. De to neste rundene kontrolleres gul sone på 1–3.', fx: 'patrulje' },
    { n: 'Angiver i oppgangen', t: 'Hemmelig', x: 'Naboen har sett deg bære en pakke. Kast: 4–6 han tror på deg, 1–3 han ringer, og alarmen stiger med 2.', fx: 'angiver' },
    { n: 'Vaktmesteren nikker', t: 'Hemmelig', x: '«Kjelen er kald i natt, ser jeg.» Han hvisker hva som ligger i én dropboks.', fx: 'kiosk' },
    { n: 'Avisgutten', t: 'Hemmelig', x: 'En avisgutt drar deg i ermet: «Jeg vet hvor Sipo-bilen er!» Snakk med ham under Kontakter – han vil ha sukkertøy.', fx: '' },
    { n: 'Drosjesjåføren', t: 'Hemmelig', x: 'Han legger pakken under baksetet. Neste gang du gir en del til en medspiller, trenger dere ikke stå på samme sted.', fx: 'konduktor' },
    { n: 'Avlyttet telefon', t: 'Hemmelig', x: 'Du hører en tysk telefonsamtale og får vite hvor Sipo-bilen står akkurat nå.', fx: 'telefon' },
    { n: 'Falske papirer', t: 'Hemmelig', x: 'Stempelet er perfekt. Neste gang du havner i kontroll, slipper du videre uten avhør.', fx: 'papirer' },
    { n: 'Du blir skygget', t: 'Hemmelig', x: 'En mann i grå frakk går tjue meter bak deg. Hvis du ikke går langs elva eller gjennom en bakgård neste gang, stiger alarmen med 1.', fx: 'skygget' },
    { n: 'Gammel skolekamerat', t: 'Hemmelig', x: 'Han kjenner deg igjen og roper ditt ekte navn over gata. Du må gjennom kontroll med en gang.', fx: 'skolekamerat' }
  ];
  const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ';
  const caesar = (s, k) => s.split('').map(c => { const i = AB.indexOf(c); return i < 0 ? c : AB[(i + k) % AB.length]; }).join('');
  const d6 = () => 1 + Math.floor(Math.random() * 6);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const adj = {};
  for (const t of ['gate', 'trikk', 'elv', 'bak']) { adj[t] = {}; for (const k in K.nodes) adj[t][k] = []; for (const [a, b] of K[t]) { adj[t][a].push(b); adj[t][b].push(a); } }
  function within(type, from, max) { const seen = { [from]: 0 }, q = [from]; while (q.length) { const c = q.shift(); if (seen[c] >= max) continue; for (const n of adj[type][c]) if (!(n in seen)) { seen[n] = seen[c] + 1; q.push(n); } } delete seen[from]; return Object.keys(seen); }
  function routes(from, opt) {
    opt = opt || {};
    const r = [];
    for (const n of adj.gate[from]) r.push({ to: n, via: 'gate' });
    if (!opt.notrikk) for (const n of within('trikk', from, 3)) r.push({ to: n, via: 'trikk' });
    for (const n of within('elv', from, opt.is ? 1 : 2)) r.push({ to: n, via: 'elv' });
    for (const n of adj.bak[from]) r.push({ to: n, via: 'bak' });
    return r;
  }
  function path(from, to) { // gate+trikk, for Sipo-bilen
    const prev = { [from]: null }, q = [from];
    while (q.length) { const c = q.shift(); if (c === to) break; for (const n of [...adj.gate[c], ...adj.trikk[c]]) if (!(n in prev)) { prev[n] = c; q.push(n); } }
    if (!(to in prev)) return [];
    const p = []; let c = to; while (c && c !== from) { p.unshift(c); c = prev[c]; } return p;
  }
  const VIA = { gate: 'Gate', trikk: 'Trikk', elv: 'Akerselva', bak: 'Bakgård' };
  const name = k => (K.nodes[k] || {}).n || k;
  return { K, ROLES, PARTS, SAFES, CALLS, STIKKORD, AGENTS, CARDS, caesar, d6, shuffle, routes, path, VIA, name, adj };
})();
