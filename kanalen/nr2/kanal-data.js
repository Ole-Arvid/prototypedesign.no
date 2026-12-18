// Felles data for TV-skjerm og Game Master-kontroller · Mysteriet på kanalen nr. 2
window.KANAL = {
  title: 'Mysteriet på kanalen',
  episode: 'Nr. 2 · Slusevokterens hemmelighet',
  journal: [],
  pins: [],
  people: [
    { n: 'Sverre Dahl', r: 'Kjøpmann i Ulefoss', qa: [
      ['Hvor var du i går kveld?', 'Hjemme. Jeg satt med regnskapet hele kvelden.', 'LØGN – bensin 21.40, dekkspor ved slusa, Astrid sier «en times tid».'],
      ['Kjente du Halvor Moen?', 'Bare av navn. Slusevokteren, var det ikke?', 'Halvveis løgn – han leste notisen i Varden.'],
      ['(Med blikkboksen) Hvorfor lå boksen i bilen din?', 'Mor hadde en sånn boks. Jeg vet ikke hvordan den havnet der.', 'LØGN – tatt fra verkstedboden. C.L. = Clara Lind.']] },
    { n: 'Ingrid Brekke', r: 'Lærer, skrev notisen', qa: [
      ['Var du ved Vrangfoss i går?', 'Nei. Jeg var hjemme og rettet stiler.', 'LØGN – kalenderen: «Vrangfoss 20.30».'],
      ['Hvorfor skrev du notisen?', 'Halvor ba meg om det. Han ville at folk skulle vite at sannheten endelig kom.', 'Sant.'],
      ['(Med kalenderen) Hva ville du Halvor?', 'Jeg ville kjøpe det han hadde. Bestefar tok den ene halvdelen i 1912. Jeg har den. Jeg ville samle brevet og gi det til museet.', 'Sant – rød sild. Hun dro kl. 21.00.']] },
    { n: 'Olav Kåsa', r: 'Maskinist på «Victoria»', qa: [
      ['Var du om bord hele natta?', 'Ja. I maskinrommet med den nye motoren.', 'LØGN – borte 22.10–22.45.'],
      ['(Med kapteinens notat) Hva så du da du var i land?', 'Jeg hørte to menn krangle ved kammer tre, rundt tjue over ti. Den ene snakket fint, som en fra byen. Litt etter så jeg frontlys forsvinne mot Ulefoss.', 'Sant – viktig vitne.']] },
    { n: 'Margit Moen', r: 'Halvors datter', qa: [
      ['Når så du far din sist?', 'Søndag. Vi kranglet. Han ville ikke selge de gamle papirene, selv om vi trenger pengene.', 'Sant.'],
      ['Hvor var du i natt?', 'Hjemme i Lunde med mannen min og ungene. Jeg kom hit klokka seks.', 'Sant – alibi.']] },
    { n: 'Ivar Rasch', r: 'Samler fra Oslo', qa: [
      ['Når kom du til Vrangfoss?', 'Rundt ni. Huset var mørkt, så jeg dro igjen.', 'LØGN – kom 23.15. Huset var mørkt fordi Halvor var død.'],
      ['Hvorfor ville du kjøpe papirene?', 'Bestefar snakket om klostersølvet til den dagen han døde. Jeg betaler godt for historie.', 'Sant.']] },
    { n: 'Kaptein Ragnar Bø', r: 'M/S «Victoria»', qa: [
      ['Var maskinisten om bord hele kvelden?', 'Jeg sa det i morges, men det stemmer ikke. Han var borte fra ti over ti til kvart på elleve.', 'Sant – står også i notatet.']] }
  ],
  scenes: [
    { id: 'tittel', t: 'Tittel' }, { id: 'avhor', t: 'Avhørsrom' }, { id: 'kort', t: 'Tekstkort' },
    { id: 'svart', t: 'Svart skjerm' }, { id: 'qr', t: 'QR for spillere' }, { id: 'tavle', t: 'Resultattavle' }
  ],
  clips: [
    { id: 'etappe1', t: 'Etappe 1: Slusevokterboligen', src: 'film-v7q3k/e1.mp4' },
    { id: 'etappe2', t: 'Etappe 2: Ved slusa', src: 'film-v7q3k/e2.mp4' },
    { id: 'etappe3', t: 'Etappe 3: Ulefoss', src: 'film-v7q3k/e3.mp4' },
    { id: 'losning', t: 'Løsningsfilm (finale)', src: ['film-v7q3k/lo-1.mp4', 'film-v7q3k/lo-2.mp4'], locked: 'sol' }
  ],
  salt: 'kanal1953:',
  codes: [
    { key: 'k1', t: 'Kode 1 → etappe 2', h: '02b3d7c59b47ceab68f45132', card: ['Etappe 2 er låst opp', 'Åpne konvolutt 2 · Ved slusa'] },
    { key: 'k2', t: 'Kode 2 → etappe 3', h: 'ad1b471b000ee0e53533a1ad', card: ['Etappe 3 er låst opp', 'Åpne konvolutt 3 · Ulefoss'] },
    { key: 'k3', t: 'Kode 3 → anklagen', h: 'ea96e4b59f68006ce7850956', card: ['Anklagen kan leveres', 'Fyll ut anklageskjemaet'] },
    { key: 'sol', t: 'Løsningskode → finalen', h: '574f1dcdc819abbc6814fe90', card: ['Saken er løst', 'Halvors hemmelighet er funnet'] }
  ],
  evidence: [
    { id: 'bevis-03', g: 'På bordet', t: 'Avisnotis i Varden' },
    { id: 'bevis-04', g: 'På bordet', t: 'Lensmannens rapport' },
    { id: 'bevis-05', g: 'På bordet', t: 'Kart over Vrangfoss' },
    { id: 'bevis-06', g: 'På bordet', t: 'Hva skjedde i 1912?' },
    { id: 'bevis-07', g: 'Konvolutt 1', t: 'Halvors brev til museet' },
    { id: 'bevis-08', g: 'Konvolutt 1', t: 'Slusejournalen + lapper' },
    { id: 'bevis-09', g: 'Konvolutt 2', t: 'Dekkspor + Ingrids kalender' },
    { id: 'bevis-10', g: 'Konvolutt 2', t: 'Maskindagboka + kapteinens notat' },
    { id: 'bevis-11', g: 'Konvolutt 3', t: 'Kvittering, regning, valgliste' },
    { id: 'bevis-12', g: 'Konvolutt 3', t: 'Astrid Dahl + blikkboksen' },
    { id: 'lsn-q8m2x5t', g: 'LØSNING', t: 'Lensmannens sluttrapport', locked: 'sol' }
  ],
  sounds: [ { id: 'fløyte', t: 'Båtfløyte' }, { id: 'vann', t: 'Slusevann' }, { id: 'akkord', t: 'Dramatisk akkord' }, { id: 'tikk', t: 'Klokke tikker' } ],
  cards: [
    ['Vrangfoss, natt til 15. oktober 1953', 'Slusevokteren Halvor Moen er funnet død i kammer 3.'],
    ['41 år etter', 'Halvor ville fortelle hva han så i 1912.'],
    ['M/S «Victoria» venter', 'Prøveturen er utsatt. Ingen drar før saken er løst.'],
    ['Lensmannen i Ulefoss', 'Hvem dyttet Halvor Moen?']
  ]
};
