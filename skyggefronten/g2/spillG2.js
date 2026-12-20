// Skyggefronten · Serie 2 «Ordet er et våpen» · Grenland 2 «Herøya» — felles spilldata for TV og mobil
window.SF = (function () {
  const K = window.KART;
  const ROLES = [
    { n: 'Lytteren', d: 'Kaiarbeider på Menstad med en radio under gulvet i bua', start: 'MEN', f: 'Får ett ekstra hint til BBC-koden fra London.' },
    { n: 'Redaktøren', d: 'Skriver Dagsnytt i hemmelighet ved siden av jobben på kontoret i Borgestad', start: 'BOR', f: 'Kan sjekke ett rykte fra hvor som helst, én gang.' },
    { n: 'Trykkeren', d: 'Kontorassistent på Klosterøya som har tilgang til en stensilmaskin', start: 'KLO', f: 'Første mislykkede trykkforsøk teller ikke.' },
    { n: 'Kureren', d: 'Avisbud i Porsgrunn som kjenner alle smett', start: 'POR', f: 'Kan flytte ett ekstra felt langs gata, én gang.' },
    { n: 'Kontaktmannen', d: 'Selger på Torget i Skien som hører alt som blir sagt', start: 'TOR', f: 'Kjenner stikkordet til Fru Halvorsen, og kan ta rutebilen uten kontroll én gang.' },
    { n: 'Telefondamen', d: 'Sentralborddame som satte over samtalene fra Herøya i dag', start: 'TEL', f: 'Kan høre hvor peilebilen er, én gang.' }
  ];
  const PARTS = ['Stensilene', 'Papiret', 'Blekket'];
  const SAFES = ['SOL', 'BOL', 'OSE', 'EID'];
  const RADIO = ['MEN', 'BOL', 'SOL'];        // radioen står ett av disse stedene
  const SENDETID = [21, 23, 1, 3];            // BBC sender bare disse timene
  const CALLS = [['HEGRE', 'Fabrikken har stengt for i dag'], ['ORRE', 'Fergen går ikke i natt'], ['SVANE', 'Bestemor har fått nye briller'], ['MÅKE', 'Det blir regn over fjorden']];
  const STIKKORD = ['Har De noen gamle aviser til tenning?', 'Er det sant at fergen står i natt?', 'Jeg skal hente pakken til tante', 'Røyken ses helt hit, gjør den ikke?'];
  const AGENTS = {
    london: { id: 'agent_7801maajha2afggb1qavz6kjqtrg', n: 'London', who: 'Home Station, gjennom radioen', tag: 'Svarer bare på kallesignalet.' },
    hydro: { id: 'agent_8201maavg8rkf42adzkswkv7zra1', n: 'Hydro-arbeideren', who: 'Menighetshuset på Herøya', tag: 'Øyenvitne. I sjokk, og husker ikke alt riktig.' },
    syk: { id: 'agent_3901maavg9ydfnwa6xq22bvstazx', n: 'Sykepleiersken', who: 'Sykehuset', tag: 'Kjenner de virkelige tallene, men tør knapt si dem.' },
    ferge: { id: 'agent_3501maavgaxrfzt85x6gw2rta0f3', n: 'Fergemannen', who: 'Fergestedet i Porsgrunn', tag: 'Så flyene og luftvernet fra elva.' },
    soldat: { id: 'agent_7501ma616p7pe3sa7ehvgmnnsegj', n: 'Den tyske soldaten', who: 'Kontrollposten', tag: 'Avhøret ved kontroll.' }
  };
  /* Vitneutsagn: det vitnet sier når cellen oppsøker det. Kildene står i k. Navn på ofre brukes aldri. */
  const VITNER = {
    syk: { n: 'Sykepleiersken', t: 'Til nå er 42 funnet døde, og nesten hundre er såret. Det er ikke hundrevis, slik folk sier.', k: 'Norsk Tidend 7.8.1943, s. 5 (tall til søndag morgen)' },
    hydro: { n: 'Hydro-arbeideren', t: 'Alle tilfluktsrommene holdt, unntatt ett. Der døde femten mann. Alarmen gikk lenge før flyene kom.', k: 'Norsk Tidend 7.8.1943, s. 5 · Lokalhistoriewiki' },
    ferge: { n: 'Fergemannen', t: 'Første bølge slo ut luftvernet ved Roligheten og på Herresiden. Det var fabrikken de siktet på.', k: 'Norsk Tidend 7.8.1943, s. 5 · Porsgrunn kommune, historisk rapport' }
  };
  /* Folkemunne natt til 25. juli 1943. s = sant eller ikke. */
  const RYKTER = [
    { t: 'Over to hundre er drept på Herøya!', s: false, f: 'Til søndag morgen var 42 funnet døde og nesten 100 såret (Norsk Tidend 7.8.1943). Senere kom tallet opp i rundt 55.', k: 'Norsk Tidend 7.8.1943 · Lokalhistoriewiki' },
    { t: 'Ett tilfluktsrom fikk fullt treff.', s: true, f: 'Stemmer: alle tilfluktsrom holdt unntatt ett, der 15 mann ble drept (Norsk Tidend 7.8.1943).', k: 'Norsk Tidend 7.8.1943' },
    { t: 'Amerikanerne siktet på arbeiderboligene med vilje.', s: false, f: 'Målet var lettmetallfabrikken som skulle lage metall til tyske fly. Dette er NS-versjonen.', k: 'Lokalhistoriewiki' },
    { t: 'Det var over hundre og seksti fly.', s: true, f: 'Stemmer: 167 amerikanske B-17-fly kom i flere bølger.', k: 'Lokalhistoriewiki' },
    { t: 'Luftvernet skjøt ned tjue fly over fjorden.', s: false, f: 'Ingen kilde forteller om det. Luftvernet ved Roligheten og Herresiden ble slått ut i første bølge (Norsk Tidend 7.8.1943).', k: 'Norsk Tidend 7.8.1943' },
    { t: 'Lettmetallfabrikken er helt ødelagt.', s: true, f: 'Stemmer: fabrikken ble helt ødelagt.', k: 'Lokalhistoriewiki' },
    { t: 'Alarmen gikk ikke før bombene falt.', s: false, f: 'Alarmen gikk kl. 12.44. Flyene ble hørt rundt kl. 13.15.', k: 'Lokalhistoriewiki · Dagbladet 2018' },
    { t: 'Franske tvangsarbeidere var blant de døde.', s: true, f: 'Stemmer: blant de døde var to franskmenn, og også dansker og tyskere (Norsk Tidend 7.8.1943).', k: 'Norsk Tidend 7.8.1943' },
    { t: 'Flere tusen mann var på jobb da bombene falt.', s: false, f: 'Det var lørdag. Rundt 1100 var på jobb (Lokalhistoriewiki). Norsk Tidend skrev mellom 1000 og 2000.', k: 'Lokalhistoriewiki · Norsk Tidend 7.8.1943' }
  ];
  const CARDS = [
    { n: 'Mørklegging', t: 'Åpent', x: 'Ny flyalarm over Grenland. Rutebilen går ikke resten av runden, og peilebilen står stille i tyskernes trekk.', fx: 'flyalarm' },
    { n: 'Kontroll på rutebilen', t: 'Åpent', x: 'Statspolitiet går gjennom bussen mellom Skien og Porsgrunn. Ut neste runde kontrolleres alle reiser med rutebil på 1–3, uansett sone.', fx: 'trikkekontroll' },
    { n: 'Folk samles på Torget', t: 'Åpent', x: 'Alle vil vite hva som skjedde. Mengden gir dekning: spillere på Torget i Skien, Porsgrunn torg eller Borgestad slipper kontrollkast denne runden.', fx: 'ko' },
    { n: 'Peilebilen sett', t: 'Åpent', x: 'En svart bil med ramme på taket kjører sakte mot Porsgrunn. Peilebilen flytter 2 felt mot nærmeste bærer.', fx: 'peil2' },
    { n: 'Sperring ved fergen', t: 'Åpent', x: 'Tyskerne stenger elva mot Herøya. Ut neste runde kan elva bare brukes ett felt.', fx: 'is' },
    { n: 'Strømbrudd', t: 'Åpent', x: 'Bombene tok en ledning. Peilebilen mister sporet og kjører tilbake til Politikammeret.', fx: 'strom' },
    { n: 'BBC: «Fabrikken har stengt»', t: 'Åpent', x: 'London gir grønt lys. Neste trykkforsøk lykkes automatisk, men alarmen stiger med 1.', fx: 'ski' },
    { n: 'Husundersøkelse', t: 'Åpent', x: 'Politiet leter etter folk som sprer «falske rykter». Alle spillere på stedet som terningen peker ut, må gjennom kontroll.', fx: 'hus' },
    { n: 'NS-radioen: «Terrorangrep»', t: 'Åpent', x: 'NS sier at amerikanerne bombet norske arbeidere med vilje. Har ingen sjekket ryktet som går nå, synker folkestemningen med 1.', fx: 'propaganda' },
    { n: 'Hirden på vakt', t: 'Åpent', x: 'Hirden vokter veiene mot Herøya. De to neste rundene kontrolleres gul sone på 1–3.', fx: 'patrulje' },
    { n: 'Angiver i oppgangen', t: 'Hemmelig', x: 'Naboen lurer på hvorfor du er ute så sent. Kast: 4–6 han tror på deg, 1–3 han ringer, og alarmen stiger med 2.', fx: 'angiver' },
    { n: 'Fru Halvorsen blunker', t: 'Hemmelig', x: '«Avisene i morgen blir ikke verdt å tenne med.» Hun hvisker hva som ligger i én dropboks.', fx: 'kiosk' },
    { n: 'Avlyttet telefon', t: 'Hemmelig', x: 'Du hører en samtale fra politikammeret og får vite hvor peilebilen er akkurat nå.', fx: 'telefon' },
    { n: 'Hydro-bevis', t: 'Hemmelig', x: 'Arbeidsbeviset fra Hydro åpner alle sperringer i kveld. Neste gang du havner i kontroll, slipper du videre uten avhør.', fx: 'papirer' },
    { n: 'Du blir skygget', t: 'Hemmelig', x: 'En mann i lang frakk går tjue meter bak deg. Hvis du ikke går langs elva eller gjennom en bakgård neste gang, stiger alarmen med 1.', fx: 'skygget' },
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
  const VIA = { gate: 'Gate', trikk: 'Rutebil', elv: 'Elva', bak: 'Snarvei' };
  const name = k => (K.nodes[k] || {}).n || k;
  return { K, VITNER, ROLES, PARTS, SAFES, RADIO, SENDETID, CALLS, STIKKORD, AGENTS, RYKTER, CARDS, caesar, d6, shuffle, routes, path, VIA, name, adj };
})();
