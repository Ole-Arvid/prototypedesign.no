// Skyggefronten · Serie 2 «Ordet er et våpen» · Grenland 3 «Parolen» — felles spilldata for TV og mobil
window.SF = (function () {
  const K = window.KART;
  const ROLES = [
    { n: 'Lytteren', d: 'Bryggeriarbeider på Lundetangen med radioen fortsatt murt inn i veggen', start: 'LUN', f: 'Får ett ekstra hint til BBC-koden fra London.' },
    { n: 'Redaktøren', d: 'Skriver Dagsnytt i hemmelighet, og har kontakt med Hjemmefrontens folk i byen', start: 'HOY', f: 'Kan sjekke ett rykte fra hvor som helst, én gang.' },
    { n: 'Trykkeren', d: 'Kontorassistent på Klosterøya som har tilgang til en stensilmaskin', start: 'KLO', f: 'Første mislykkede trykkforsøk teller ikke.' },
    { n: 'Kureren', d: 'Avisbud som kjenner alle smett i byen og stiene opp mot Gjerpen', start: 'STA', f: 'Kan flytte ett ekstra felt langs gata, én gang.' },
    { n: 'Kontaktmannen', d: 'Selger på Torget som hører alt som blir sagt', start: 'TOR', f: 'Kjenner stikkordet til Fru Halvorsen, og kan ta rutebilen uten kontroll én gang.' },
    { n: 'Telefondamen', d: 'Sentralborddame på Telegrafen', start: 'TEL', f: 'Kan høre hvor peilebilen er, én gang.' }
  ];
  const PARTS = ['Parolen', 'Papiret', 'Blekket'];  // Parolen = stensilen med Hjemmefrontens parole
  const SAFES = ['BRE', 'SOL', 'SNI', 'KAP'];
  const RADIO = ['LUN', 'DAM', 'SNI'];        // radioen står ett av disse stedene
  const SENDETID = [21, 23, 1, 3];            // BBC sender bare disse timene
  const CALLS = [['RUGDE', 'Sauene er sluppet på beite'], ['JERPE', 'Onkel har kjøpt ny sag'], ['SNIPE', 'Bestefar går tidlig til skogs'], ['TIUR', 'Det blir tørt i morgen']];
  const STIKKORD = ['Har De noen gamle aviser til tenning?', 'Er det sant at det blir tørt i morgen?', 'Jeg skal hente pakken til tante', 'Har De sett min fetter fra Gjerpen?'];
  const AGENTS = {
    london: { id: 'agent_7801maajha2afggb1qavz6kjqtrg', n: 'London', who: 'Home Station, gjennom radioen', tag: 'Svarer bare på kallesignalet.' },
    g21: { id: 'agent_5201madd5knnf1m85q7s22xngvaa', n: 'Bryggerigutten', who: 'Lundetangen · født 1921', tag: 'Forsørger. Redd for familien.' },
    g22: { id: 'agent_7301madd5mdsfbf9ashg0hq346h6', n: 'Fabrikkgutten', who: 'Klosterøya · født 1922', tag: 'Vil til skogs i natt.' },
    g23: { id: 'agent_4001madd5n4wfpprv8kznce3m2zv', n: 'Gårdsgutten', who: 'Gjerpen · født 1923', tag: 'Tror det er ufarlig å møte. Kjenner stiene.' },
    soldat: { id: 'agent_7501ma616p7pe3sa7ehvgmnnsegj', n: 'Den tyske soldaten', who: 'Kontrollposten', tag: 'Avhøret ved kontroll.' }
  };
  /* De tre unge mennene er oppdiktet. Det de sier om parolen og registreringen bygger på kildene i k. */
  const VITNER = {
    g21: { n: 'Bryggerigutten', t: 'Mor er redd for hva som skjer hvis jeg ikke møter. Men jeg har hørt at parolen sier: ikke møt.', k: 'Oppdiktet figur · parolen: Store norske leksikon, «gutta på skauen»' },
    g22: { n: 'Fabrikkgutten', t: 'Kameratene sier vi samles ved hytta på Ryggen og går over Skyer til Luksefjell. Folk på bygda kommer med mat.', k: 'Oppdiktet figur · «Vi er fri! Skien i krigsårene» (1995), s. 133' },
    g23: { n: 'Gårdsgutten', t: 'Far sier det bare er noen uker med spadearbeid. Men hvorfor sier Hjemmefronten nei, da?', k: 'Oppdiktet figur · Lokalhistoriewiki, «Arbeidstjenesten» (4–8 uker)' }
  };
  /* Folkemunne natt til mandag 22. mai 1944, natta før registreringen i Skien. s = sant eller ikke. */
  const RYKTER = [
    { t: 'Alle som registrerer seg, blir sendt rett til østfronten!', s: false, f: 'Ikke bekreftet. Hjemmefronten fryktet at registreringen var første steg mot å mobilisere 75 000 unge til tysk krigstjeneste. Avisa bør skrive det som en frykt, ikke som et faktum. NS benektet det: Quisling sa 5. juni at det ikke var en «kamuflert militær mobilisering».', k: 'Store norske leksikon, «gutta på skauen» · Fylkesavisen 6.6.1944' },
    { t: 'Det gjelder alle gutter født i 1921, 1922 og 1923.', s: true, f: 'Stemmer: innkallingen gjaldt årsklassene 1921, 1922 og 1923.', k: 'Store norske leksikon, «gutta på skauen»' },
    { t: 'De skal møte på arbeidskontoret og registrere seg.', s: true, f: 'Stemmer: arbeidskontoret for Skien, Gjerpen og Solum tar imot fra mandag 22. til lørdag 27. mai, kl. 9–15. Å la være å møte er straffbart.', k: 'Porsgrunns Dagblad 20.5.1944, s. 2 (annonse)' },
    { t: 'Er du A til D, må du møte alt i morgen tidlig.', s: true, f: 'Stemmer: etternavn på A–D møter mandag 22. mai, E–H tirsdag, og så videre til T–Å lørdag 27. mai.', k: 'Porsgrunns Dagblad 20.5.1944, s. 2 (annonse)' },
    { t: 'De som blir tatt ut, sendes bort i et halvt år.', s: true, f: 'Stemmer: de kan bli overført til jordbruk, skogbruk, bygg og anlegg eller viktige bedrifter i 6 måneder.', k: 'Porsgrunns Dagblad 19. og 20.5.1944' },
    { t: 'Folk på bygda skaffer mat til gutta i skogen.', s: true, f: 'Stemmer: lokale grupper skaffet telt, hytter, avsidesliggende gårder og mat.', k: 'Store norske leksikon, «gutta på skauen»' },
    { t: 'Arbeidstjenesten varer i flere år.', s: false, f: 'Arbeidstjenesten (AT) varte vanligvis fire til åtte uker.', k: 'Lokalhistoriewiki, «Arbeidstjenesten»' },
    { t: 'I AT må alle hilse «Heil og sæl».', s: true, f: 'Stemmer: NS-hilsenen «Heil og sæl» var påbudt i Arbeidstjenesten.', k: 'Lokalhistoriewiki, «Arbeidstjenesten»' },
    { t: 'Hjemmefronten sier at det er best å møte opp.', s: false, f: 'Motsatt: Hjemmefrontens parole var å boikotte innkallingen.', k: 'Store norske leksikon, «gutta på skauen»' },
    { t: 'Milorg har brent AT-arkivet i Skien.', s: true, f: 'Stemmer: natt til 5. mai 1944 brøt Milorg seg inn på AT-kontoret i P. A. Munchs gate og ødela arkivet. Rullene over alle AT-registrerte i fylket ble uskadeliggjort.', k: 'Jon Birkenes, «Milorg i D 17» (1982), s. 173 · «Vi er fri! Skien i krigsårene» (1995), s. 131–132' },
    { t: 'Gutta samles ved en hytte på Ryggen og går til Luksefjell.', s: true, f: 'Stemmer: guttene ble samlet på avholdsforeningens hytte på Ryggen 22. mai og gikk over Skyer til Lille-Økter i Luksefjell.', k: '«Vi er fri! Skien i krigsårene» (1995), s. 133' },
    { t: 'Loven om arbeidsinnsats kom alt i fjor vinter.', s: true, f: 'Stemmer: loven om nasjonal arbeidsinnsats ble kunngjort 22. februar 1943.', k: 'Store norske leksikon' }
  ];
  const CARDS = [
    { n: 'Flyalarm', t: 'Åpent', x: 'Flyalarm over Grenland. Rutebilen går ikke resten av runden, og peilebilen står stille i tyskernes trekk.', fx: 'flyalarm' },
    { n: 'Kontroll på rutebilen', t: 'Åpent', x: 'Statspolitiet leter etter unge menn på bussen. Ut neste runde kontrolleres alle reiser med rutebil på 1–3, uansett sone.', fx: 'trikkekontroll' },
    { n: 'Kø på Torget', t: 'Åpent', x: 'Lang kø for rasjoneringsvarer. Mengden gir dekning: spillere på Torget slipper kontrollkast denne runden.', fx: 'ko' },
    { n: 'Peilebilen sett', t: 'Åpent', x: 'En svart bil med ramme på taket kjører sakte gjennom byen. Peilebilen flytter 2 felt mot nærmeste bærer.', fx: 'peil2' },
    { n: 'Vakt ved slusene', t: 'Åpent', x: 'Tyskerne vokter Damfoss sluse. Ut neste runde kan elva bare brukes ett felt.', fx: 'is' },
    { n: 'Strømbrudd', t: 'Åpent', x: 'Hele byen blir mørk. Peilebilen mister sporet og kjører tilbake til Politikammeret.', fx: 'strom' },
    { n: 'BBC: «Bestefar går tidlig til skogs»', t: 'Åpent', x: 'London gir grønt lys. Neste trykkforsøk lykkes automatisk, men alarmen stiger med 1.', fx: 'ski' },
    { n: 'Husundersøkelse', t: 'Åpent', x: 'Politiet leter etter løpesedler med parolen. Alle spillere på stedet som terningen peker ut, må gjennom kontroll.', fx: 'hus' },
    { n: 'NS: «Møt opp – det er din plikt»', t: 'Åpent', x: 'NS-avisene og plakatene sier at alle unge menn skal møte. Har ingen sjekket ryktet som går nå, synker folkestemningen med 1.', fx: 'propaganda' },
    { n: 'Hirden på vakt', t: 'Åpent', x: 'Hirden vokter veiene ut av byen. De to neste rundene kontrolleres gul sone på 1–3.', fx: 'patrulje' },
    { n: 'Angiver i oppgangen', t: 'Hemmelig', x: 'Naboen lurer på hvorfor du er ute så sent. Kast: 4–6 han tror på deg, 1–3 han ringer, og alarmen stiger med 2.', fx: 'angiver' },
    { n: 'Fru Halvorsen blunker', t: 'Hemmelig', x: '«Det blir godt vær for skogsturer i morgen.» Hun hvisker hva som ligger i én dropboks.', fx: 'kiosk' },
    { n: 'Avlyttet telefon', t: 'Hemmelig', x: 'Du hører en samtale fra politikammeret og får vite hvor peilebilen er akkurat nå.', fx: 'telefon' },
    { n: 'Arbeidsbok med stempel', t: 'Hemmelig', x: 'Arbeidsboka viser at du har fast arbeid. Neste gang du havner i kontroll, slipper du videre uten avhør.', fx: 'papirer' },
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
