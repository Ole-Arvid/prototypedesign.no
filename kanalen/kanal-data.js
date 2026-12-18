// Felles data for TV-skjerm og Game Master-kontroller · Mysteriet på kanalen nr. 1
window.KANAL = {
  title: 'Mysteriet på kanalen',
  episode: 'Nr. 1 · Døden ved Vrangfoss',
  // Slusejournalen (samme tall som rekvisittene)
  journal: [
    { k: 1, inn: 14 * 60 + 16, ut: 14 * 60 + 27 },
    { k: 2, inn: 14 * 60 + 28, ut: 14 * 60 + 47 },
    { k: 3, inn: 14 * 60 + 48, ut: 14 * 60 + 59 },
    { k: 4, inn: 15 * 60 + 0, ut: 15 * 60 + 11 },
    { k: 5, inn: 15 * 60 + 12, ut: 15 * 60 + 25 }
  ],
  // Hendelser Game Master kan vise på kartet (fasit-notat vises bare på mobilen)
  pins: [
    { id: 'p1', t: 14 * 60 + 15, k: 1, txt: 'Passasjerene går i land', note: 'Alle unntatt Lind og konsulen.' },
    { id: 'p2', t: 14 * 60 + 30, k: 2, txt: 'Sigrid tegner kammer 2', note: 'Clara står alene på skissen – Fredrik er borte.' },
    { id: 'p3', t: 14 * 60 + 45, k: 2, txt: 'Mann med våte buksebein', note: 'Stuerten ser Fredrik gå i land fra akterdekket.' },
    { id: 'p4', t: 14 * 60 + 50, k: 3, txt: 'Clara besvimer', note: 'Spilt besvimelse – alle husker at Fredrik var på land.' },
    { id: 'p5', t: 15 * 60 + 5, k: 4, txt: 'Pastoren går om bord', note: 'Henter hatten, finner liket og stjeler brevet.' },
    { id: 'p6', t: 15 * 60 + 30, k: 5, txt: 'Lind funnet død i lugar 3', note: 'Stuert Kåsa finner ham.' }
  ],
  people: [
    { n: 'Clara Lind', r: 'Niesen', qa: [
      ['Hvor var du ved Vrangfoss?', 'På land med Fredrik hele tiden. Han var aldri borte fra meg.', 'LØGN – Fredrik var borte 14.30–14.45.'],
      ['Hvorfor besvimte du?', 'Varmen … og sjokket. Jeg har alltid vært skjør.', 'Spilt. Sigrid så henne frisk to minutter etter.'],
      ['Visste du om testamentet?', 'Onkel snakket aldri om penger med meg.', 'LØGN – hun hadde sett utkastet.']] },
    { n: 'Fredrik Dahl', r: 'Ingeniør', qa: [
      ['Hvor var du mellom 14.20 og 15.00?', 'På land, sammen med Clara. Spør hvem som helst.', 'LØGN – om bord 14.30–14.45.'],
      ['Hadde du med kamera?', 'Ja, jeg ville fotografere slusene.', 'Filmen er ubrukt (kapteinens notat).'],
      ['Har du økonomiske problemer?', 'Det angår ikke denne saken.', 'Telegrammet: lån på 12 000 forfaller.']] },
    { n: 'Pastor Brekke', r: 'På vei til nytt kall', qa: [
      ['Var du om bord under slusingen?', 'Nei, jeg ba en stille bønn ved slusekanten.', 'LØGN – hentet hatten 15.07 (garderobelista).'],
      ['Kjente du Lind?', 'Bare fra frokosten. En hyggelig herre.', 'Sant.'],
      ['(Med hattebrikken) Hva gjorde du om bord?', 'Jeg gikk om bord for å hente hatten. Lind lå der, allerede kald. Jeg tok brevet. Men jeg drepte ham ikke!', 'Tilståelse – tyv, ikke morder.']] },
    { n: 'Frøken Vold', r: 'Lærerinne', qa: [
      ['Hvorfor kranglet du med Lind?', 'Brevet hører hjemme i Skien, ikke i en privat samling!', 'Sant – villspor.'],
      ['Hva gjorde du ved Vrangfoss?', 'Jeg tegnet slusene. Jeg skriver alltid klokkeslett på tegningene.', 'Nøkkelbevis: tegneboka.']] },
    { n: 'Konsul Rasch', r: 'Samler', qa: [
      ['Hva bød du for brevet?', 'Et sjenerøst bud. Han takket nei.', '5 000 kr (stuertens notatbok).'],
      ['Hvor var du under slusingen?', 'I styrhuset med kapteinen. Vi spilte kort.', 'Sant – alibi.']] },
    { n: 'Kaptein Bø', r: 'Fører av båten', qa: [
      ['Hvem var om bord under slusingen?', 'Lind, konsulen og jeg. Resten gikk i land.', 'Sant – men noen kom tilbake.'],
      ['Fører du journal?', 'Selvsagt. Slusejournalen viser hvert kammer, på minuttet.', 'Pek spillerne mot slusejournalen.']] },
    { n: 'Stuert Kåsa', r: 'Salong og lugarer', qa: [
      ['Hva så du?', 'Ingenting. Jeg hadde mye å gjøre i salongen.', 'LØGN – han var på akterdekket med brennevin.'],
      ['(Med telegrammet) Hvem så du på akterdekket?', 'Greit … jeg var på akterdekket rundt 14.45. Jeg så en herre gå i land derfra. Buksebeina hans var våte.', 'Nøkkelvitne mot Fredrik.']] }
  ],
  scenes: [
    { id: 'tittel', t: 'Tittel' }, { id: 'kart', t: 'Slusekart' }, { id: 'avhor', t: 'Avhørsrom' },
    { id: 'kort', t: 'Tekstkort' }, { id: 'svart', t: 'Svart skjerm' }, { id: 'qr', t: 'QR for spillere' }, { id: 'tavle', t: 'Resultattavle' }
  ],
  // Videoklipp (YouTube, «Ikke oppført»). start/slutt i sekunder.
  clips: [
    { id: 'intro', t: 'Reklamefilm (intro)', src: 'film-v7q3k/pro.mp4' },
    { id: 'etappe1', t: 'Etappe 1: Om bord', src: ['film-v7q3k/n1-e1-1.mp4', 'film-v7q3k/n1-e1-2.mp4'] },
    { id: 'etappe2', t: 'Etappe 2: Vrangfoss', src: ['film-v7q3k/n1-e2-1.mp4', 'film-v7q3k/n1-e2-2.mp4'] },
    { id: 'etappe3', t: 'Etappe 3: Mot Dalen', src: ['film-v7q3k/n1-e3-1.mp4', 'film-v7q3k/n1-e3-2.mp4'] },
    { id: 'losning', t: 'Løsningsfilm med stemme (finale)', src: ['film-v7q3k/n1-lo-1.mp4', 'film-v7q3k/n1-lo-2.mp4'], locked: 'sol' },
    { id: 'losning-en', t: 'Solution film, English (finale)', src: 'film-v7q3k/lo-en.mp4', locked: 'sol' },
    { id: 'stumfilm', t: 'Løsning som stumfilm', yt: '-3rtVB6LN5Y', start: 0, locked: 'sol' }
  ],
  // Koder (hashet, samme som appen). Svar står i 99 KODER OG GÅTER.
  salt: 'kanal1912:',
  codes: [
    { key: 'k1', t: 'Kode 1 → etappe 2', h: '88c2b2955a21bd387017e2ff', card: ['Etappe 2 er låst opp', 'Åpne konvolutt 2 · Vrangfoss'] },
    { key: 'k2', t: 'Kode 2 → etappe 3', h: '26f4261723b99426a0d0e2c1', card: ['Etappe 3 er låst opp', 'Åpne konvolutt 3 · Mot Dalen'] },
    { key: 'k3', t: 'Kode 3 → anklagen', h: '5dc046c4011215fdc907bd9e', card: ['Anklagen kan leveres', 'Fyll ut anklageskjemaet'] },
    { key: 'sol', t: 'Løsningskode → finalen', h: 'cdd8ef047c91f9295463fd1b', card: ['Saken er løst', 'Lensmannen i Dalen takker detektivene'] }
  ],
  // Bevis som kan vises på TV-en (bilder av rekvisittsidene)
  evidence: [
    { id: 'bevis-03', g: 'På bordet', t: 'Passasjerliste' },
    { id: 'bevis-04', g: 'På bordet', t: 'Billetter' },
    { id: 'bevis-05', g: 'På bordet', t: 'Frokostmeny og visittkort' },
    { id: 'bevis-06', g: 'Konvolutt 1', t: 'Stuertens notatbok + chifferlapp' },
    { id: 'bevis-07', g: 'Konvolutt 2', t: 'Stuertens melding + skisse av lugar 3' },
    { id: 'bevis-08', g: 'Konvolutt 2', t: 'Slusejournalen' },
    { id: 'bevis-09', g: 'Konvolutt 2', t: 'Sigrids tegnebok' },
    { id: 'bevis-10', g: 'Konvolutt 3', t: 'Telegram + kapteinens notat' },
    { id: 'bevis-11', g: 'Konvolutt 3', t: 'Papirkurven (revet testament)' },
    { id: 'bevis-12', g: 'Konvolutt 3', t: 'Garderobeliste + hattebrikke' },
    { id: 'lsn-7f3k9q2', g: 'LØSNING', t: 'Lensmannens rapport', locked: 'sol' }
  ],
  sounds: [ { id: 'fløyte', t: 'Dampfløyte' }, { id: 'vann', t: 'Slusevann' }, { id: 'akkord', t: 'Dramatisk akkord' }, { id: 'tikk', t: 'Klokke tikker' } ],
  cards: [
    ['Skien, tirsdag 16. juli 1912', 'D/S «Henrik Ibsen» legger fra kai.'],
    ['Vrangfoss, kl. 15.30', 'Antikvar Edvard Lind er funnet død i lugar 3.'],
    ['Brevet er borte', 'Abbedissens brev er stjålet fra liket.'],
    ['Ankomst Dalen Hotel', 'Lensmannen venter. Hvem er morderen?']
  ]
};
