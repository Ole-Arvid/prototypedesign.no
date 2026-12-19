// Skyggefronten · Episode 3 «Over grensen» — felles spilldata for TV og mobil
window.SF = (function () {
  const K = window.KART;
  const ROLES = [
    { n: 'Spurven', d: 'Bud for en blomsterbutikk, leverer juletrær og kranser i Oslo øst', start: 'ETT', f: 'Kan flytte ett ekstra felt på gate, én gang.' },
    { n: 'Fiolinen', d: 'Musikkstudent som øver i en kirke på Helsfyr', start: 'HLF', f: 'Får ett ekstra hint til BBC-koden fra London.' },
    { n: 'Smeden', d: 'Mekaniker som reparerer båtmotorer om vinteren', start: 'BOL', f: 'Første mislykkede båtkast over Øyeren teller ikke.' },
    { n: 'Bibliotekaren', d: 'Bibliotekar som går mye på tur i Østmarka', start: 'OPP', f: 'Kan viske ut sporene der du står uten å bruke handlingen, én gang.' },
    { n: 'Telegrafen', d: 'Sentralborddame i Telegrafverket', start: 'VAL', f: 'Får vite hvor hundepatruljen og patruljebilen er, én gang.' },
    { n: 'Lokføreren', d: 'Fyrbøter ved Østbanen og kollega av Strand', start: 'VAL', f: 'Kan ta trikken uten kontroll én gang, også med familien.' }
  ];
  const ITEMS = ['Halv fyrstikkeske', 'Reisepapirer'];
  const MARKA = K.marka;
  const CALLS = [['SVALE', 'x'], ['MÅKE', 'x'], ['ORRHANE', 'x'], ['REV', 'x']];
  const SVAR = ['TYTTEBÆRENE ER FROSSET', 'GRANA BÆRER MYE SNØ I ÅR', 'ELGEN GÅR ØSTOVER I NATT', 'ØKSA ER SLIPT FOR VINTEREN'];
  const AGENTS = {
    london: { id: 'agent_3001ma79py6mec5rbqgpkw6qvvgz', n: 'London', who: 'Home Station, over cellens egen sender', tag: 'Svarer bare på kallesignalet.' },
    losen: { id: 'agent_7501ma79pza7f0t9m2z6nbmas3pf', n: 'Grenselosen', who: 'Venter ved Skullerud', tag: 'Snakker bare etter kjennetegnet.' },
    margit: { id: 'agent_8001ma79q0k8fmsr6sb0vbt273hm', n: 'Margit Strand', who: 'Kona til lokføreren', tag: 'Vet hvordan Liv har det.' },
    bonde: { id: 'agent_2901ma79q2eteg3vp1f1wqdbgt2e', n: 'Bonden på Vangen', who: 'Gammel og gretten', tag: 'Kan gi husly én gang.' },
    grense: { id: 'agent_2001ma79q6bdeecbvbw63mng4tdz', n: 'Grensepatruljen', who: 'Tysk patrulje med hund', tag: 'Avhøret i skogen.' },
    soldat: { id: 'agent_7501ma616p7pe3sa7ehvgmnnsegj', n: 'Den tyske soldaten', who: 'Kontrollposten', tag: 'Avhøret ved kontroll.' }
  };
  const CARDS = [
    { n: 'Snøvær', t: 'Åpent', x: 'Tung snø faller over Østmarka. Alle spor i snøen forsvinner.', fx: 'sno' },
    { n: 'Måneskinn', t: 'Åpent', x: 'Fullmånen lyser opp snøen. Ingen kan gjemme seg denne runden.', fx: 'mane' },
    { n: 'Kulda biter', t: 'Åpent', x: 'Liv fryser og gråter stille. Familien må hvile før neste flytting.', fx: 'kulde' },
    { n: 'Hunden hyler', t: 'Åpent', x: 'Langt borte hyler en hund. Hundepatruljen flytter ett ekstra felt i tyskernes trekk.', fx: 'hyl' },
    { n: 'Bekken', t: 'Hemmelig', x: 'Du finner en bekk som ikke har frosset. Neste gang du går på sti, legger du ingen spor.', fx: 'bekk' },
    { n: 'Lastebil med ved', t: 'Hemmelig', x: 'En sjåfør nikker mot planet. Neste gang du flytter med familien, blir det ingen kontroll.', fx: 'lastebil' },
    { n: 'Halv fyrstikkeske', t: 'Hemmelig', x: 'En kurer stikker en halv fyrstikkeske i hånda di. Det er kjennetegnet til losen.', fx: 'fyrstikk' },
    { n: 'Ski i uthuset', t: 'Hemmelig', x: 'Et par gamle ski står i et uthus. Du kan flytte én gang til denne runden.', fx: 'ski' },
    { n: 'Nabokjerringa', t: 'Hemmelig', x: 'En nabo har sett familien fra vinduet. Kast: 4–6 hun tier, 1–3 hun ringer, og alarmen stiger med 2.', fx: 'nabo' },
    { n: 'Varm melk', t: 'Hemmelig', x: 'Noen har gitt deg en flaske varm melk. Liv orker én flytting til før hun må hvile.', fx: 'melk' },
    { n: 'Losen er forsinket', t: 'Åpent', x: 'En lastebil har kjørt seg fast. Losen kommer en runde senere til Skullerud.', fx: 'losen' },
    { n: 'Grensa er stengt', t: 'Åpent', x: 'Tyskerne har satt inn ekstra patruljer. Det siste feltet før Sverige kontrolleres på 1–3.', fx: 'grense' }
  ];
  const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ';
  const caesar = (s, k) => s.split('').map(c => { const i = AB.indexOf(c); return i < 0 ? c : AB[(i + k) % AB.length]; }).join('');
  const d6 = () => 1 + Math.floor(Math.random() * 6);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const TYPES = ['gate', 'trikk', 'bak', 'vei', 'sti', 'baat'];
  const adj = {};
  for (const t of TYPES) { adj[t] = {}; for (const k in K.nodes) adj[t][k] = []; for (const [a, b] of K[t]) { adj[t][a].push(b); adj[t][b].push(a); } }
  function within(type, from, max) { const seen = { [from]: 0 }, q = [from]; while (q.length) { const c = q.shift(); if (seen[c] >= max) continue; for (const n of adj[type][c]) if (!(n in seen)) { seen[n] = seen[c] + 1; q.push(n); } } delete seen[from]; return Object.keys(seen); }
  function routes(from) {
    const r = [];
    for (const t of ['gate', 'bak', 'vei', 'sti', 'baat']) for (const n of adj[t][from]) r.push({ to: n, via: t });
    for (const n of within('trikk', from, 3)) r.push({ to: n, via: 'trikk' });
    return r;
  }
  function bfs(from, to, types) {
    const prev = { [from]: null }, q = [from];
    while (q.length) { const c = q.shift(); if (c === to) break; for (const t of types) for (const n of adj[t][c]) if (!(n in prev)) { prev[n] = c; q.push(n); } }
    if (!(to in prev)) return [];
    const p = []; let c = to; while (c && c !== from) { p.unshift(c); c = prev[c]; } return p;
  }
  const path = (a, b) => bfs(a, b, ['gate', 'trikk']);
  const hundPath = (a, b) => bfs(a, b, ['sti', 'vei', 'gate']);
  const VIA = { gate: 'Gate', trikk: 'Trikk', bak: 'Bakgård', vei: 'Skogsvei', sti: 'Sti i snøen', baat: 'Båten over Øyeren' };
  const name = k => (K.nodes[k] || {}).n || k;
  return { K, ROLES, ITEMS, MARKA, CALLS, SVAR, AGENTS, CARDS, caesar, d6, shuffle, routes, path, hundPath, VIA, name, adj };
})();
