// Skyggefronten · Serie 2 «Ordet er et våpen» · Grenland 4 «Siste illegale nummer» — felles spilldata for TV og mobil
window.SF = (function () {
  const K = window.KART;
  const ROLES = [
    { n: 'Lytteren', d: 'Bryggeriarbeider på Lundetangen som har lyttet til London hele krigen', start: 'LUN', f: 'Får ett ekstra hint til BBC-koden fra London.' },
    { n: 'Redaktøren', d: 'Har skrevet Dagsnytt i fire år, og skal skrive det siste nummeret', start: 'HOY', f: 'Kan sjekke ett rykte fra hvor som helst, én gang.' },
    { n: 'Trykkeren', d: 'Kontorassistent på Klosterøya som har tilgang til en stensilmaskin', start: 'KLO', f: 'Første mislykkede trykkforsøk teller ikke.' },
    { n: 'Kureren', d: 'Avisbud som kjenner alle smett i byen og stiene opp mot Gjerpen', start: 'STA', f: 'Kan flytte ett ekstra felt langs gata, én gang.' },
    { n: 'Kontaktmannen', d: 'Selger på Torget som hører alt som blir sagt', start: 'TOR', f: 'Kjenner stikkordet til Fru Halvorsen, og kan ta rutebilen uten kontroll én gang.' },
    { n: 'Telefondamen', d: 'Sentralborddame på Telegrafen', start: 'TEL', f: 'Kan høre hvor peilebilen er, én gang.' }
  ];
  const PARTS = ['Stensilen', 'Papiret', 'Blekket'];  // det siste nummeret av Dagsnytt
  const SAFES = ['BRE', 'SOL', 'SNI', 'KAP'];
  const RADIO = ['LUN', 'DAM', 'SNI'];        // radioen står ett av disse stedene
  const SENDETID = [21, 23, 1, 3];            // BBC sender bare disse timene
  const CALLS = [['SYRIN', 'Syrinene blomstrer snart'], ['FLAGG', 'Onkel har funnet flagget'], ['KLOKKE', 'Kirkeklokkene skal ringe i morgen'], ['MAIDAG', 'Bakeren har fått hvetemel']];
  const STIKKORD = ['Har De noen gamle aviser til bålet?', 'Blomstrer syrinene snart?', 'Jeg skal hente flagget til tante', 'Har De sett min fetter fra Gjerpen?'];
  const AGENTS = {
    london: { id: 'agent_7801maajha2afggb1qavz6kjqtrg', n: 'London', who: 'Home Station, gjennom radioen', tag: 'Svarer bare på kallesignalet.' },
    milorg: { id: 'agent_8701madm3dk8fc9sn5fmcs6qwnrg', n: 'Milorg-gutten', who: 'Gjerpen · ligger klar i skogen', tag: 'Har ordre om å holde seg i ro.' },
    nskona: { id: 'agent_8101madm3e8qf59se8aq0exv7f55', n: 'Kona til NS-naboen', who: 'Vestsiden · Solum', tag: 'Redd. Mannen er ikke hjemme.' },
    fangen: { id: 'agent_0101madm3fgfe8bbqhh8k9t9k2ga', n: 'Den sovjetiske fangen', who: 'Klosterøya', tag: 'Vaktene er borte. Snakker lite norsk.' },
    soldat: { id: 'agent_7501ma616p7pe3sa7ehvgmnnsegj', n: 'Den tyske soldaten', who: 'Kontrollposten', tag: 'Avhøret ved kontroll.' }
  };
  /* De tre vitnene er oppdiktet. Det de sier, bygger på kildene i k. */
  const VITNER = {
    milorg: { n: 'Milorg-gutten', who: 'Gjerpen', t: 'Vi har ordre om å ligge i ro til tyskerne går. Ingen skal skyte, og ingen skal ta seg til rette.', k: 'Oppdiktet figur · «Vi er fri! Skien i krigsårene» (1995), s. 13 og 269' },
    nskona: { n: 'Kona til NS-naboen', who: 'Vestsiden', t: 'Mannen min var NS. Men skal folk kaste stein på barna våre nå? La loven ta ham, ikke gata.', k: 'Oppdiktet figur · Lokalhistoriewiki, «Frigjøringen 1945» (selvtekt og utfrysing)' },
    fangen: { n: 'Den sovjetiske fangen', who: 'Klosterøya', t: 'Vaktene gikk i kveld. Vi har ikke spist siden i går. Hvor skal vi gå nå?', k: 'Oppdiktet figur · Store norske leksikon, «sovjetiske krigsfanger i Norge 1941–1945»' }
  };
  /* Folkemunne natt til tirsdag 8. mai 1945. s = sant eller ikke. Bare det som var kjent før morgenen 8. mai. */
  const RYKTER = [
    { t: 'Tyskland har kapitulert på alle fronter!', s: true, f: 'Stemmer: ettermiddagen 7. mai kom meldingen til Skien. Varden ga ut et flygeblad: den tyske hæren har etter ordre fra admiral Dönitz erklært betingelsesløs overgivelse. BBC sa: «Krigen er over.»', k: '«Vi er fri! Skien i krigsårene» (1995), s. 13 og 266' },
    { t: 'Freden gjelder alt fra midnatt i natt.', s: false, f: 'Ikke helt: kapitulasjonen trer i kraft 8. mai kl. 24.00, og freden regnes fra 9. mai kl. 00.01. Fram til da er tyskerne i Norge fortsatt bevæpnet.', k: 'Store norske leksikon, «frigjøringen»' },
    { t: 'Tyskerne i Norge vil kjempe videre fra «Festung Norwegen».', s: false, f: 'Det var en frykt helt til det siste, men den tyske ledelsen i Norge godtok kapitulasjonen. I Skien overga ortskommandanten seg til Milorg på Høyers hotell 8. mai.', k: '«Vi er fri!» (1995), s. 263 og 270 · Store norske leksikon, «frigjøringen»' },
    { t: 'Milorg samles i skogene rundt byen i natt.', s: true, f: 'Stemmer: Milorg i D 17 fikk ordre 7. mai om å mobilisere. Gruppene møtte opp i løpet av kvelden og natten og holdt seg i dekning.', k: '«Vi er fri!» (1995), s. 13 og 269' },
    { t: 'SS skjøt ned gutta på Mofjellstulen.', s: false, f: 'Nei. Lørdag 5. mai gikk SS-soldater mot Milorg-hytta på Mofjellstulen i Gjerpen, men de snudde før det ble kamp.', k: '«Vi er fri!» (1995), s. 263' },
    { t: 'Kongen kommer hjem i morgen.', s: false, f: 'Nei. Kong Haakon kom hjem til Oslo 7. juni 1945, fem år etter at han dro.', k: 'Store norske leksikon, «Haakon 7.»' },
    { t: 'Hjemmefronten sier at vi kan ta NS-folka selv nå.', s: false, f: 'Motsatt: parolen var ro og disiplin. Ingen må ta seg til rette, og landssvikerne skal dømmes etter loven.', k: '«Vi er fri!» (1995), s. 268' },
    { t: 'Turnhallen skal bli fengsel for landssvikere.', s: true, f: 'Stemmer: Milorg tok Turnhallen, der tyskerne hadde hatt soldater og lastebiler, og den skulle brukes til å internere landssvikere.', k: '«Vi er fri!» (1995), s. 13' },
    { t: 'Blendingen er slutt – vi kan brenne gardinene.', s: true, f: 'Stemmer: folk brente blendingsgardiner på bål, og Varden meldte 8. mai at blendingen var opphevet.', k: '«Vi er fri!» (1995), s. 12 og 267' },
    { t: 'De politiske fangene i Skien slippes ut.', s: true, f: 'Stemmer: Varden meldte 8. mai at de politiske fangene i Skien var løslatt.', k: '«Vi er fri!» (1995), s. 267' },
    { t: 'De russiske fangene har brutt ut og plyndrer.', s: false, f: 'Ingen kilde for det. Rundt 100 000 sovjetiske krigsfanger var sendt til Norge som tvangsarbeidere. I Skien gikk russiske krigsfanger med i barnetoget på Gimsøy 8. mai.', k: 'Store norske leksikon, «sovjetiske krigsfanger i Norge 1941–1945» · «Vi er fri!» (1995), s. 268' },
    { t: 'Svenskene vil gi Norge en frihetsgave.', s: true, f: 'Stemmer: Varden meldte 8. mai at Sverige ville gi Norge en frihetsgave.', k: '«Vi er fri!» (1995), s. 267' }
  ];
  const CARDS = [
    { n: 'Tyske lastebiler på vei ut', t: 'Åpent', x: 'Tyske lastebiler fyller veiene ut av byen. Rutebilen går ikke resten av runden, og peilebilen står stille.', fx: 'flyalarm' },
    { n: 'Kontroll på rutebilen', t: 'Åpent', x: 'Statspolitiet kontrollerer fortsatt bussen. Ut neste runde kontrolleres alle reiser med rutebil på 1–3, uansett sone.', fx: 'trikkekontroll' },
    { n: 'Bål på Torget', t: 'Åpent', x: 'Folk brenner blendingsgardiner og synger. Mengden gir dekning: spillere på Torget slipper kontrollkast denne runden.', fx: 'ko' },
    { n: 'Peilebilen sett', t: 'Åpent', x: 'Statspolitiet har ikke gitt opp. Den svarte bilen med ramme på taket flytter 2 felt mot nærmeste bærer.', fx: 'peil2' },
    { n: 'Vakt ved slusene', t: 'Åpent', x: 'Tyskerne vokter fortsatt Damfoss sluse. Ut neste runde kan elva bare brukes ett felt.', fx: 'is' },
    { n: 'Strømbrudd', t: 'Åpent', x: 'Hele byen blir mørk. Peilebilen mister sporet og kjører tilbake til Politikammeret.', fx: 'strom' },
    { n: 'BBC: «Kirkeklokkene skal ringe i morgen»', t: 'Åpent', x: 'London gir grønt lys. Neste trykkforsøk lykkes automatisk, men alarmen stiger med 1.', fx: 'ski' },
    { n: 'Husundersøkelse', t: 'Åpent', x: 'Statspolitiet leter etter våpen og illegale aviser en siste gang. Alle spillere på stedet som terningen peker ut, må gjennom kontroll.', fx: 'hus' },
    { n: 'NS: «Vent på myndighetene»', t: 'Åpent', x: 'NS-folk sier at ingenting er avgjort før myndighetene har talt. Har ingen sjekket ryktet som går nå, synker folkestemningen med 1.', fx: 'propaganda' },
    { n: 'Hirden er nervøs', t: 'Åpent', x: 'Hirden vokter Festiviteten og veiene ut av byen. De to neste rundene kontrolleres gul sone på 1–3.', fx: 'patrulje' },
    { n: 'Naboen i oppgangen', t: 'Hemmelig', x: 'Naboen har vært NS hele krigen og er redd. Kast: 4–6 han lar deg gå, 1–3 han ringer politikammeret, og alarmen stiger med 2.', fx: 'angiver' },
    { n: 'Fru Halvorsen blunker', t: 'Hemmelig', x: '«Syrinene blomstrer snart.» Hun hvisker hva som ligger i én dropboks.', fx: 'kiosk' },
    { n: 'Avlyttet telefon', t: 'Hemmelig', x: 'Du hører en samtale fra politikammeret og får vite hvor peilebilen er akkurat nå.', fx: 'telefon' },
    { n: 'Hjemmestyrkenes armbind', t: 'Hemmelig', x: 'Du får et armbind fra Milorg. Neste gang du havner i kontroll, slipper du videre uten avhør.', fx: 'papirer' },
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
