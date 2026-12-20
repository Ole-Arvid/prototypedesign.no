// Skyggefronten · Havna — felles spilldata for TV og mobil
window.SF = (function () {
  const K = window.KART;
  const ROLES = [
    { n: 'Spurven', d: 'Sykkelbud for et apotek på Majorstua', start: 'MAJ', f: 'Kan flytte ett ekstra felt uten terning, én gang.' },
    { n: 'Fiolinen', d: 'Musiker som spiller på kafeen i Gamle Logen', start: 'LOG', f: 'Får ett ekstra hint til BBC-koden fra London.' },
    { n: 'Smeden', d: 'Sveiser på verkstedet i Bjørvika', start: 'BJO', f: 'Kan fikse tennerne: første mislykkede forsøk på å feste minene teller ikke.' },
    { n: 'Bibliotekaren', d: 'Ansatt i Deichmanske bibliotek på Hammersborg', start: 'DEI', f: 'Kjenner stikkordet til Sjaueren i Pipervika.' },
    { n: 'Telegrafen', d: 'Sentralborddame i Telegrafverket', start: 'TEL', f: 'Får se tyskernes neste trekk én gang.' },
    { n: 'Lokføreren', d: 'Fyrbøter ved Østbanen', start: 'OST', f: 'Kan ta trikken uten kontrollkast én gang.' }
  ];
  const PARTS = ['Sprengstoffet', 'Tennerne', 'Havnekortet'];
  const SAFES = ['FIL', 'PIP', 'BJO', 'SJU'];
  const CALLS = [['TERNE', 'Måkene skriker over Bjørvika'], ['SKARV', 'Tante Olga har fått sild fra Bergen'], ['ÆRFUGL', 'Fyret på Dyna er slukket'], ['SEL', 'Isen ligger tykk ved Hovedøya']];
  const STIKKORD = ['Har du fyr, kamerat?', 'Fisken biter ikke i kulda', 'Tre kasser sild til Bergen', 'Er det kaffe i termosen?'];
  const AGENTS = {
    london: { id: 'agent_8701ma8ga7g2feprtbez9q1eghjk', n: 'London', who: 'Radiooperatøren på Home Station', tag: 'Svarer bare på kallesignalet.' },
    sjauer: { id: 'agent_0701ma8ga8qzebcb7zn1a0nsxy4v', n: 'Sjaueren i Pipervika', who: 'Laster og losser skipene', tag: 'Han vil høre et stikkord.' },
    skipper: { id: 'agent_3701ma8ga9r5es7vxtrjgmxkxj8z', n: 'Losbåtskipperen', who: 'Gammel, sta og modig', tag: 'Kan frakte en pakke over vannet én gang.' },
    fiskegutt: { id: 'agent_0301ma8gab85fsmapzdbawa4twz0', n: 'Fiskegutten', who: 'Har sett havnepatruljen', tag: 'Vil ha tobakk til faren.' },
    soldat: { id: 'agent_7501ma616p7pe3sa7ehvgmnnsegj', n: 'Den tyske soldaten', who: 'Kontrollposten', tag: 'Avhøret ved kontroll.' }
  };
  const CARDS = [
    { n: 'Flyalarm', t: 'Åpent', x: 'Sirenene uler, og byen mørklegges. Trikken går ikke resten av runden, og havnepatruljen står stille i tyskernes trekk.', fx: 'flyalarm' },
    { n: 'Kontroll på trikken', t: 'Åpent', x: 'Feltgendarmer går gjennom vognene. Ut neste runde kontrolleres all trikkereise på 1–3, uansett sone.', fx: 'trikkekontroll' },
    { n: 'Køen utenfor kolonialen', t: 'Åpent', x: 'En lang rasjoneringskø gir dekning. Spillere på Grünerløkka, Grønland eller Gamle Oslo slipper kontrollkast denne runden.', fx: 'ko' },
    { n: 'Havnepatruljen sett', t: 'Åpent', x: 'En svart bil med lyskaster på taket kjører sakte langs kaia. Havnepatruljen flytter 2 felt mot nærmeste bærer.', fx: 'peil2' },
    { n: 'Is i havna', t: 'Åpent', x: 'Isflak driver i Bjørvika og langs elva. Ut neste runde kan vannveiene bare brukes ett felt.', fx: 'is' },
    { n: 'Strømbrudd i øst', t: 'Åpent', x: 'Lysene går på østkanten. Havnepatruljen mister sporet og kjører tilbake til Stortinget.', fx: 'strom' },
    { n: 'BBC: «Måkene har kommet tilbake»', t: 'Åpent', x: 'London gir grønt lys. Neste forsøk på å feste minene lykkes automatisk, men alarmen stiger med 1.', fx: 'ski' },
    { n: 'Husundersøkelse', t: 'Åpent', x: 'Tyskerne går inn i gårdene. Alle spillere på stedet som terningen peker ut, må gjennom kontroll.', fx: 'hus' },
    { n: 'Ekstra patruljer', t: 'Åpent', x: 'Soldater på hvert gatehjørne. De to neste rundene kontrolleres gul sone på 1–3.', fx: 'patrulje' },
    { n: 'Angiver i oppgangen', t: 'Hemmelig', x: 'Naboen har sett deg bære en pakke. Kast: 4–6 han tror på deg, 1–3 han ringer, og alarmen stiger med 2.', fx: 'angiver' },
    { n: 'Sjaueren nikker', t: 'Hemmelig', x: '«Tung kasse i dag, hva?» Han hvisker hva som ligger i én dropboks.', fx: 'kiosk' },
    { n: 'Fiskegutten', t: 'Hemmelig', x: 'En gutt med fiskestang drar deg i ermet: «Jeg vet hvor patruljen kjører!» Snakk med ham under Kontakter – han vil ha tobakk til faren.', fx: '' },
    { n: 'Losbåtskipperen', t: 'Hemmelig', x: 'Han legger pakken under presenningen i båten. Neste gang du gir en del til en medspiller, trenger dere ikke stå på samme sted.', fx: 'konduktor' },
    { n: 'Avlyttet telefon', t: 'Hemmelig', x: 'Du hører en tysk telefonsamtale og får vite hvor havnepatruljen står akkurat nå.', fx: 'telefon' },
    { n: 'Falske papirer', t: 'Hemmelig', x: 'Stempelet er perfekt. Neste gang du havner i kontroll, slipper du videre uten avhør.', fx: 'papirer' },
    { n: 'Du blir skygget', t: 'Hemmelig', x: 'En mann i grå frakk går tjue meter bak deg. Hvis du ikke tar en vannvei eller går gjennom en bakgård neste gang, stiger alarmen med 1.', fx: 'skygget' },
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
  function path(from, to) { // gate+trikk, for havnepatruljen
    const prev = { [from]: null }, q = [from];
    while (q.length) { const c = q.shift(); if (c === to) break; for (const n of [...adj.gate[c], ...adj.trikk[c]]) if (!(n in prev)) { prev[n] = c; q.push(n); } }
    if (!(to in prev)) return [];
    const p = []; let c = to; while (c && c !== from) { p.unshift(c); c = prev[c]; } return p;
  }
  const VIA = { gate: 'Gate', trikk: 'Trikk', elv: 'Vannvei', bak: 'Bakgård' };
  const name = k => (K.nodes[k] || {}).n || k;
  return { K, ROLES, PARTS, SAFES, CALLS, STIKKORD, AGENTS, CARDS, caesar, d6, shuffle, routes, path, VIA, name, adj };
})();
