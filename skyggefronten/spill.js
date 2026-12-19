// Skyggefronten · Første dropp — felles spilldata for TV og mobil
window.SF = (function () {
  const K = window.KART;
  const ROLES = [
    { n: 'Spurven', d: 'Bud for en blomsterbutikk på Majorstua', start: 'MAJ', f: 'Kan flytte ett ekstra felt uten terning, én gang.' },
    { n: 'Fiolinen', d: 'Musikkstudent som øver i Gamle Logen', start: 'LOG', f: 'Får ett ekstra hint til BBC-koden fra London.' },
    { n: 'Smeden', d: 'Mekaniker på et verksted på Grønland', start: 'GRO', f: 'Kan reparere senderen: første mislykkede sending teller ikke.' },
    { n: 'Bibliotekaren', d: 'Ansatt i Deichmanske bibliotek på Hammersborg', start: 'DEI', f: 'Kjenner stikkordet til Kioskdama i Torggata.' },
    { n: 'Telegrafen', d: 'Sentralborddame i Telegrafverket', start: 'TEL', f: 'Får se tyskernes neste trekk én gang.' },
    { n: 'Lokføreren', d: 'Fyrbøter ved Østbanen', start: 'OST', f: 'Kan ta trikken uten kontrollkast én gang.' }
  ];
  const PARTS = ['Krystallet', 'Batteriet', 'Kodeboka'];
  const SAFES = ['SAG', 'STH', 'GOS'];
  const CALLS = [['SVALE', 'Snøen ligger tung over Nordmarka'], ['MÅKE', 'Bestemor har strikket blå votter'], ['ORRHANE', 'Isen bærer ikke på Sognsvann'], ['REV', 'Melkebilen kommer klokka seks']];
  const STIKKORD = ['Dagbladet fra i går', 'En eske fyrstikker til Bestefar', 'Har De Aftenposten med blått bånd?', 'Tre Teddy, takk'];
  const AGENTS = {
    london: { id: 'agent_5801ma6152tyf1eacjpwprsfzk0r', n: 'London', who: 'Radiooperatøren på Home Station', tag: 'Svarer bare på kallesignalet.' },
    kiosk: { id: 'agent_7701ma616h4he81827vk7ghppv7z', n: 'Kioskdama i Torggata', who: 'Aviser, tobakk og hemmeligheter', tag: 'Hun vil høre et stikkord.' },
    konduktor: { id: 'agent_5701ma616zvwena86jrwk6bqtayc', n: 'Konduktøren', who: 'Redd, men hjelpsom', tag: 'Kan smugle en pakke én gang.' },
    gutten: { id: 'agent_8401ma616kp3f0tst8331c9fgc5y', n: 'Den nervøse gutten', who: 'Har sett peilebilen', tag: 'Vil ha sjokolade.' },
    soldat: { id: 'agent_7501ma616p7pe3sa7ehvgmnnsegj', n: 'Den tyske soldaten', who: 'Kontrollposten', tag: 'Avhøret ved kontroll.' }
  };
  const CARDS = [
    { n: 'Flyalarm', t: 'Åpent', x: 'Sirenene uler, og byen mørklegges. Trikken går ikke resten av runden, og peilebilen står stille i tyskernes trekk.', fx: 'flyalarm' },
    { n: 'Kontroll på trikken', t: 'Åpent', x: 'Feltgendarmer går gjennom vognene. Ut neste runde kontrolleres all trikkereise på 1–3, uansett sone.', fx: 'trikkekontroll' },
    { n: 'Køen utenfor kolonialen', t: 'Åpent', x: 'En lang rasjoneringskø gir dekning. Spillere på Grünerløkka, Grønland eller Gamle Oslo slipper kontrollkast denne runden.', fx: 'ko' },
    { n: 'Peilebilen sett', t: 'Åpent', x: 'En grå varebil med antenne på taket kjører sakte forbi. Peilebilen flytter 2 felt mot nærmeste bærer.', fx: 'peil2' },
    { n: 'Is på elva', t: 'Åpent', x: 'Stien langs Akerselva er speilblank. Ut neste runde kan elva bare brukes ett felt.', fx: 'is' },
    { n: 'Strømbrudd i øst', t: 'Åpent', x: 'Lysene går på østkanten. Peilebilen mister sporet og kjører tilbake til Stortinget.', fx: 'strom' },
    { n: 'BBC: «Bestefar har fått nye ski»', t: 'Åpent', x: 'London vil vite om cellen lever. Neste sendingsforsøk fra trygt hus lykkes automatisk, men alarmen stiger med 1.', fx: 'ski' },
    { n: 'Husundersøkelse', t: 'Åpent', x: 'Tyskerne går inn i gårdene. Alle spillere på stedet som terningen peker ut, må gjennom kontroll.', fx: 'hus' },
    { n: 'Ekstra patruljer', t: 'Åpent', x: 'Soldater på hvert gatehjørne. De to neste rundene kontrolleres gul sone på 1–3.', fx: 'patrulje' },
    { n: 'Angiver i oppgangen', t: 'Hemmelig', x: 'Naboen har sett deg bære en pakke. Kast: 4–6 han tror på deg, 1–3 han ringer, og alarmen stiger med 2.', fx: 'angiver' },
    { n: 'Kioskdama nikker', t: 'Hemmelig', x: '«De har det samme som i går, ser jeg.» Hun hvisker hva som ligger i én dropboks.', fx: 'kiosk' },
    { n: 'Den nervøse gutten', t: 'Hemmelig', x: 'Gutten drar deg i ermet: «Jeg vet hvor bilen er!» Snakk med ham under Kontakter – han vil ha sjokolade.', fx: '' },
    { n: 'Konduktøren', t: 'Hemmelig', x: 'Han tar pakken under frakken. Neste gang du gir en del til en medspiller, trenger dere ikke stå på samme sted.', fx: 'konduktor' },
    { n: 'Avlyttet telefon', t: 'Hemmelig', x: 'Du hører en tysk telefonsamtale og får vite hvor peilebilen står akkurat nå.', fx: 'telefon' },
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
  function path(from, to) { // gate+trikk, for peilebilen
    const prev = { [from]: null }, q = [from];
    while (q.length) { const c = q.shift(); if (c === to) break; for (const n of [...adj.gate[c], ...adj.trikk[c]]) if (!(n in prev)) { prev[n] = c; q.push(n); } }
    if (!(to in prev)) return [];
    const p = []; let c = to; while (c && c !== from) { p.unshift(c); c = prev[c]; } return p;
  }
  const VIA = { gate: 'Gate', trikk: 'Trikk', elv: 'Akerselva', bak: 'Bakgård' };
  const name = k => (K.nodes[k] || {}).n || k;
  return { K, ROLES, PARTS, SAFES, CALLS, STIKKORD, AGENTS, CARDS, caesar, d6, shuffle, routes, path, VIA, name, adj };
})();
