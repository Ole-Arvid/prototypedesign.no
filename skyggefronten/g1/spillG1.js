// Skyggefronten · Serie 2 «Ordet er et våpen» · Grenland 1 «Radioen i veggen» — felles spilldata for TV og mobil
window.SF = (function () {
  const K = window.KART;
  const ROLES = [
    { n: 'Lytteren', d: 'Bryggeriarbeider på Lundetangen som har murt en radio inn i veggen', start: 'LUN', f: 'Får ett ekstra hint til BBC-koden fra London.' },
    { n: 'Redaktøren', d: 'Ung journalist uten jobb etter at avisa fikk NS-redaktør', start: 'HOY', f: 'Kan sjekke ett rykte fra hvor som helst, én gang.' },
    { n: 'Trykkeren', d: 'Kontorassistent på Klosterøya som har tilgang til en hektograf', start: 'KLO', f: 'Første mislykkede trykkforsøk teller ikke.' },
    { n: 'Kureren', d: 'Avisbud som kjenner alle smett i byen', start: 'STA', f: 'Kan flytte ett ekstra felt langs gata, én gang.' },
    { n: 'Kontaktmannen', d: 'Selger på Torget som hører alt som blir sagt', start: 'TOR', f: 'Kjenner stikkordet til Fru Halvorsen, og kan ta rutebilen uten kontroll én gang.' },
    { n: 'Telefondamen', d: 'Sentralborddame på Telegrafen', start: 'TEL', f: 'Kan høre hvor peilebilen er, én gang.' }
  ];
  const PARTS = ['Hektografmassen', 'Papiret', 'Blekket'];
  const SAFES = ['BRE', 'SOL', 'SNI', 'KAP'];
  const RADIO = ['LUN', 'GJE', 'DAM'];        // radioen i veggen står ett av disse stedene
  const SENDETID = [21, 23, 1, 3];            // BBC sender bare disse timene
  const CALLS = [['LERKE', 'Kirkeklokkene i Skien ringer i morgen'], ['TROST', 'Tante Ingrid har strikket ferdig'], ['SPURV', 'Elva går stri etter regnet'], ['GAUK', 'Bakeren har fått rugmel igjen']];
  const STIKKORD = ['Har De noen gamle aviser til tenning?', 'Kaffen er vel bare erstatning i kveld?', 'Jeg skal hente pakken til tante', 'Er det sant at det blir kaldt i natt?'];
  const AGENTS = {
    london: { id: 'agent_7801maajha2afggb1qavz6kjqtrg', n: 'London', who: 'Home Station, gjennom radioen i veggen', tag: 'Svarer bare på kallesignalet.' },
    presten: { id: 'agent_8601maajhb6tfkn9n7xafs4gz3rt', n: 'Presten', who: 'Skien kirke', tag: 'Vet ofte om et rykte er sant. Spør høflig.' },
    frisoren: { id: 'agent_8901maajhc8bfayt62krbexqjvdw', n: 'Frisøren', who: 'Salongen på Torget', tag: 'Folkemunne. Hører alt, pynter på alt.' },
    soldat: { id: 'agent_7501ma616p7pe3sa7ehvgmnnsegj', n: 'Den tyske soldaten', who: 'Kontrollposten', tag: 'Avhøret ved kontroll.' }
  };
  /* Folkemunne: rykter som går i byen. s = sant eller ikke. Kilde: k. Noen bygger på Porsgrunns Dagblad, september 1941. */
  const RYKTER = [
    { t: 'Lageret med radioene fra Eidanger brant i natt – alt er ødelagt.', s: false, f: 'Lageret i Porsgrunn brant, men ingen radioer ble ødelagt (Porsgrunns Dagblad 23.9.1941).', k: 'Porsgrunns Dagblad 23.9.1941' },
    { t: 'Over 2000 radioer ble levert inn bare i Porsgrunn.', s: true, f: 'Stemmer: vel 2000 apparater ble levert inn i Porsgrunn (Porsgrunns Dagblad 15.9.1941).', k: 'Porsgrunns Dagblad 15.9.1941' },
    { t: 'Kongen skal tale fra London i kveld.', s: true, f: 'Stemmer: Kong Haakon talte fra London 24. september 1941.', k: 'Kongens tale 24.9.1941' },
    { t: 'Alle som leverte radioen, får den igjen til jul.', s: false, f: 'Ingen lovnad om det finnes. Ryktet kommer fra NS-hold for å roe folk.', k: 'Oppdiktet rykte' },
    { t: 'Tyskerne har et apparat som hører skjulte radioer gjennom veggene.', s: false, f: 'Peilebiler kan finne sendere, men ikke en radio som bare tar imot.', k: 'Oppdiktet rykte' },
    { t: 'Nå må også jaktgeværene leveres inn.', s: true, f: 'Stemmer: politimesteren i Telemark krevde at våpen og jaktgevær ble levert inn (Porsgrunns Dagblad 16.9.1941).', k: 'Porsgrunns Dagblad 16.9.1941' },
    { t: 'En mann i Sandar leverte inn 13 radioer.', s: true, f: 'Stemmer, ifølge avisa «Vestfold», sitert i Porsgrunns Dagblad 16.9.1941.', k: 'Porsgrunns Dagblad 16.9.1941' },
    { t: 'Frisøren har sett ordføreren kjøre bort med en radio i bilen.', s: false, f: 'Ingen har sett noe slikt. Frisøren pynter på en historie hun har hørt.', k: 'Oppdiktet rykte' }
  ];
  const CARDS = [
    { n: 'Mørklegging', t: 'Åpent', x: 'Alle vinduer skal blendes. Rutebilen går ikke resten av runden, og peilebilen står stille i tyskernes trekk.', fx: 'flyalarm' },
    { n: 'Kontroll på rutebilen', t: 'Åpent', x: 'Statspolitiet går gjennom bussen. Ut neste runde kontrolleres alle reiser med rutebil på 1–3, uansett sone.', fx: 'trikkekontroll' },
    { n: 'Kø på Torget', t: 'Åpent', x: 'Rasjoneringskøen gir dekning. Spillere på Torget, Lundetangen eller Vestsiden slipper kontrollkast denne runden.', fx: 'ko' },
    { n: 'Peilebilen sett', t: 'Åpent', x: 'En svart bil med ramme på taket kjører sakte opp Kongens gate. Peilebilen flytter 2 felt mot nærmeste bærer.', fx: 'peil2' },
    { n: 'Høstflom i elva', t: 'Åpent', x: 'Skienselva går stri. Ut neste runde kan elva bare brukes ett felt.', fx: 'is' },
    { n: 'Strømbrudd', t: 'Åpent', x: 'Lysene går i hele sentrum. Peilebilen mister sporet og kjører tilbake til Politikammeret.', fx: 'strom' },
    { n: 'BBC: «Kirkeklokkene ringer»', t: 'Åpent', x: 'London gir grønt lys. Neste trykkforsøk lykkes automatisk, men alarmen stiger med 1.', fx: 'ski' },
    { n: 'Husundersøkelse', t: 'Åpent', x: 'Politiet leter etter radioer som ikke er levert. Alle spillere på stedet som terningen peker ut, må gjennom kontroll.', fx: 'hus' },
    { n: 'Hirden marsjerer', t: 'Åpent', x: 'Hirden går fra Festiviteten. De to neste rundene kontrolleres gul sone på 1–3.', fx: 'patrulje' },
    { n: 'Angiver i oppgangen', t: 'Hemmelig', x: 'Naboen har hørt musikk fra veggen. Kast: 4–6 han tror på deg, 1–3 han ringer, og alarmen stiger med 2.', fx: 'angiver' },
    { n: 'Fru Halvorsen blunker', t: 'Hemmelig', x: '«Avisene i dag er ikke verdt å tenne med.» Hun hvisker hva som ligger i én dropboks.', fx: 'kiosk' },
    { n: 'Avlyttet telefon', t: 'Hemmelig', x: 'Du hører en samtale fra politikammeret og får vite hvor peilebilen er akkurat nå.', fx: 'telefon' },
    { n: 'Falske papirer', t: 'Hemmelig', x: 'Arbeidsbeviset er perfekt. Neste gang du havner i kontroll, slipper du videre uten avhør.', fx: 'papirer' },
    { n: 'Du blir skygget', t: 'Hemmelig', x: 'En mann i lang frakk går tjue meter bak deg. Hvis du ikke går langs elva eller gjennom en bakgård neste gang, stiger alarmen med 1.', fx: 'skygget' },
    { n: 'Skolekamerat i hirden', t: 'Hemmelig', x: 'En gammel skolekamerat i hirduniform roper navnet ditt over gata. Du må gjennom kontroll med en gang.', fx: 'skolekamerat' },
    { n: 'Rutebilsjåføren', t: 'Hemmelig', x: 'Han legger pakken under setet. Neste gang du gir noe til en medspiller, trenger dere ikke stå på samme sted.', fx: 'konduktor' }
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
  function path(from, to) {
    const prev = { [from]: null }, q = [from];
    while (q.length) { const c = q.shift(); if (c === to) break; for (const n of [...adj.gate[c], ...adj.trikk[c]]) if (!(n in prev)) { prev[n] = c; q.push(n); } }
    if (!(to in prev)) return [];
    const p = []; let c = to; while (c && c !== from) { p.unshift(c); c = prev[c]; } return p;
  }
  const VIA = { gate: 'Gate', trikk: 'Rutebil', elv: 'Skienselva', bak: 'Bakgård' };
  const name = k => (K.nodes[k] || {}).n || k;
  return { K, ROLES, PARTS, SAFES, RADIO, SENDETID, CALLS, STIKKORD, AGENTS, RYKTER, CARDS, caesar, d6, shuffle, routes, path, VIA, name, adj };
})();
