// Skyggefronten · Episode 2 «Lokomotivet» — felles spilldata for TV og mobil
window.SF = (function () {
  const K = window.KART;
  const ROLES = [
    { n: 'Spurven', d: 'Bud for en blomsterbutikk, leverer kranser til begravelser på Gamlebyen', start: 'VAT', f: 'Kan flytte ett ekstra felt uten terning, én gang.' },
    { n: 'Fiolinen', d: 'Musikkstudent som spiller på kafeer ved Østbanen', start: 'GAM', f: 'Får ett ekstra hint til BBC-koden fra London.' },
    { n: 'Smeden', d: 'Mekaniker på et verksted på Grønland', start: 'GRO', f: 'Første mislykkede forsøk på å stoppe toget teller ikke.' },
    { n: 'Bibliotekaren', d: 'Ansatt i Deichmanske filial på Tøyen', start: 'TOY', f: 'Kjenner stikkordet til kafédama ved Østbanen.' },
    { n: 'Telegrafen', d: 'Sentralborddame i Telegrafverket', start: 'OST', f: 'Får se hvor patruljebilen er og hvem den jakter på, én gang.' },
    { n: 'Lokføreren', d: 'Fyrbøter ved Østbanen', start: 'OST', f: 'Kan ta trikken uten kontrollkast én gang.' },
    { n: 'Smøreren', d: 'Smører på verkstedet i Lodalen', start: 'GAL', f: 'Slipper ett kontrollkast inne på Lodalen.' },
    { n: 'Bremseren', d: 'Bremsemann på godstogene', start: 'LOE', f: 'Kan se hvilket spor ett tog står på, én gang.' }
  ];
  const ITEMS = ['Pakken fra London', 'Lastelisten', 'Tobakk'];
  const LODALEN = ['PRT', 'LOD', 'S1', 'S2', 'S3'];
  const SPOR = ['S1', 'S2', 'S3'];
  const TOG = ['A', 'B', 'C'];
  const INNHOLD = ['Ammunisjon', 'Sivil vogn', 'Vanlig gods'];
  const CALLS = [['SVALE', 'x'], ['MÅKE', 'x'], ['ORRHANE', 'x'], ['REV', 'x']];
  const PASSORD = ['KULLET ER VÅTT I NATT', 'DAMPEN STIGER OVER LOENGA', 'FYRBØTEREN HAR KALDE HENDER', 'SKINNENE SYNGER I FROSTEN'];
  const STIKKORD = ['En kopp med to sukkerbiter', 'Er dagens bolle bakt med kardemomme?', 'Kaffe til en som venter på Gjøviktoget'];
  const AGENTS = {
    london: { id: 'agent_2001ma77hjfye4n9b27npkrrb9x6', n: 'London', who: 'Home Station, over cellens egen sender', tag: 'Svarer bare på kallesignalet.' },
    lok: { id: 'agent_5501ma77hm03fj3vedfsss3c1czq', n: 'Lokfører Strand', who: 'Kafeen ved Østbanen', tag: 'Snakker bare etter passordet.' },
    spor: { id: 'agent_3501ma77hn76fme9k3jbdn06m7ea', n: 'Sporskifteren', who: 'Bua ved Loenga', tag: 'Vet hvor togene står.' },
    kafe: { id: 'agent_7501ma77hpc0e5s9ezr13hre3gd8', n: 'Kafédama ved Østbanen', who: 'Ser alle som kommer og går', tag: 'Vil høre et stikkord.' },
    vakt: { id: 'agent_4401ma77hqfmeb7sfh9sfy4pphp1', n: 'Vaktmannen ved porten', who: 'Lodalen port', tag: 'Avhøret ved porten.' },
    soldat: { id: 'agent_7501ma616p7pe3sa7ehvgmnnsegj', n: 'Den tyske soldaten', who: 'Kontrollposten', tag: 'Avhøret ved kontroll.' }
  };
  const CARDS = [
    { n: 'Lyskasteren sveiper', t: 'Åpent', x: 'Lodalen lyses opp. Alle langs sporet eller på Lodalen kaster kontroll på 1. Ingen kan gå inn porten denne runden.', fx: 'lys' },
    { n: 'Damp og røyk', t: 'Åpent', x: 'Et lokomotiv fyres opp. Neste kontroll på Lodalen er bare på 1.', fx: 'damp' },
    { n: 'Rutetabellen endres', t: 'Åpent', x: 'Godstogene går en time tidligere. Spillet slutter én runde før.', fx: 'tidlig' },
    { n: 'Nattskiftet går hjem', t: 'Åpent', x: 'Folk i arbeidsklær overalt. Gul sone kontrolleres bare på 1 denne runden.', fx: 'skift' },
    { n: 'Sivile om bord', t: 'Åpent', x: 'London bekrefter at ett av togene har en vogn med norske sivile. Hvilket vet de ikke. Tenk dere om før dere slår til.', fx: '' },
    { n: 'Hund i gjerdet', t: 'Åpent', x: 'Hullene i gjerdet koster lydkast på 1–2 resten av natten.', fx: 'hund' },
    { n: 'Rasjoneringskø', t: 'Åpent', x: 'En lang kø gir dekning. Ingen kontroll på Kampen og Vålerenga denne runden.', fx: 'ko' },
    { n: 'Overhørt på kafeen', t: 'Hemmelig', x: 'To jernbanemenn snakker lavt ved nabobordet. Du hører hvilket tog som bare har vanlig gods.', fx: 'gods' },
    { n: 'Lokførerens kone', t: 'Hemmelig', x: 'Hun ber deg la mannen hennes være. Snakker noen i cellen med lokføreren etter dette, stiger alarmen med 1.', fx: 'kone' },
    { n: 'Tobakk', t: 'Hemmelig', x: 'En pakke ekte tobakk. Vaktmannen ved porten slipper deg inn én gang.', fx: 'tobakk' },
    { n: 'Feil passord', t: 'Hemmelig', x: 'Lokføreren har fått et nytt passord. Spør London over senderen før noen snakker med ham.', fx: 'nyttpw' },
    { n: 'Sporskifteren nikker', t: 'Hemmelig', x: 'Han bytter to tog i natt. Bare du vet hvilke.', fx: 'bytt' },
    { n: 'Skygget fra Østbanen', t: 'Hemmelig', x: 'En mann følger etter deg. Neste flytting må gå via bakgård eller langs sporet, ellers stiger alarmen med 1.', fx: 'skygget' },
    { n: 'Arbeidskortet', t: 'Hemmelig', x: 'Du har gyldig arbeidskort for Lodalen. Én kontroll eller port der går automatisk bra.', fx: 'arbeid' },
    { n: 'Represalier', t: 'Åpent', x: 'Tyskerne truer med straff mot sivile hvis aksjonen lykkes. London ber dere sørge for at ingen sivile kommer til skade.', fx: '' }
  ];
  const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ';
  const caesar = (s, k) => s.split('').map(c => { const i = AB.indexOf(c); return i < 0 ? c : AB[(i + k) % AB.length]; }).join('');
  const d6 = () => 1 + Math.floor(Math.random() * 6);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const adj = {};
  for (const t of ['gate', 'trikk', 'spor', 'bak']) { adj[t] = {}; for (const k in K.nodes) adj[t][k] = []; for (const [a, b] of K[t]) { adj[t][a].push(b); adj[t][b].push(a); } }
  function within(type, from, max) { const seen = { [from]: 0 }, q = [from]; while (q.length) { const c = q.shift(); if (seen[c] >= max) continue; for (const n of adj[type][c]) if (!(n in seen)) { seen[n] = seen[c] + 1; q.push(n); } } delete seen[from]; return Object.keys(seen); }
  function routes(from) {
    const r = [];
    for (const n of adj.gate[from]) r.push({ to: n, via: 'gate' });
    for (const n of within('trikk', from, 3)) r.push({ to: n, via: 'trikk' });
    for (const n of within('spor', from, 2)) r.push({ to: n, via: 'spor' });
    for (const n of adj.bak[from]) r.push({ to: n, via: 'bak' });
    return r;
  }
  function path(from, to) {
    const prev = { [from]: null }, q = [from];
    while (q.length) { const c = q.shift(); if (c === to) break; for (const n of [...adj.gate[c], ...adj.trikk[c]]) if (!(n in prev)) { prev[n] = c; q.push(n); } }
    if (!(to in prev)) return [];
    const p = []; let c = to; while (c && c !== from) { p.unshift(c); c = prev[c]; } return p;
  }
  const VIA = { gate: 'Gate', trikk: 'Trikk', spor: 'Langs sporet', bak: 'Bakgård / gjerde' };
  const name = k => (K.nodes[k] || {}).n || k;
  return { K, ROLES, ITEMS, LODALEN, SPOR, TOG, INNHOLD, CALLS, PASSORD, STIKKORD, AGENTS, CARDS, caesar, d6, shuffle, routes, path, VIA, name, adj };
})();
