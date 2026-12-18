// Felles data for TV-skjerm og Game Master-kontroller · Mysteriet på kanalen nr. 3
window.KANAL = {
  title: 'Mysteriet på kanalen',
  episode: 'Nr. 3 · Søster Agnes',
  journal: [],
  pins: [],
  people: [
    { n: 'Jonas Rasch', r: 'Samler, «Rasch Antikk»', qa: [
      ['Hvor var du i natt?', 'Jeg spiste middag med Henrik Dahl, og så gikk jeg rett tilbake til hotellet. Jeg sov før midnatt.', 'LØGN – hotellet: inn igjen 01.20. Bilen hans er på Tones Snapchat 00.24.'],
      ['Hvorfor er du i Skien?', 'Jeg kjøper og selger historie. Skien er full av den. Jeg har ingen hemmeligheter.', 'Halvveis løgn – annonse: «Kjøper middelaldersølv fra Telemark».'],
      ['Det er bilen din ved porten kl. 00.24.', 'Det er mange hvite biler i Skien.', 'LØGN – logoen «Rasch Antikk» står på døra.'],
      ['(Med støvelsporet) Hvorfor har du plaster på hendene?', 'Jeg skar meg på en gammel ramme. Det skjer i mitt yrke.', 'LØGN – gnagsår av spaden. Støvelspor str. 45.']] },
    { n: 'Henrik Dahl', r: 'Daglig leder, Øya Eiendom AS', qa: [
      ['Hvor var du i natt?', 'Hjemme i Porsgrunn fra elleve. Spør kona mi.', 'Sant – Vipps 22.48, kona bekrefter.'],
      ['Nøkkelkortet ditt ble brukt på porten 00.31. Hvordan forklarer du det?', 'Umulig. Kortet ligger i jakka mi … Det er borte.', 'Sant – stjålet på restauranten.'],
      ['Hva hadde du med Siri å gjøre?', 'Vi hadde et godt samarbeid. Hun gjorde jobben sin.', 'LØGN – han ville betale henne for å si at brønnen var uten verdi. Ikke morderen.']] },
    { n: 'Tone Moen', r: 'Oldebarn av Halvor Moen', qa: [
      ['Var du på Klosterøya i natt?', 'Nei. Hvorfor skulle jeg det?', 'LØGN – ved porten 00.20–00.30, Snapchat 00.24.'],
      ['Hvorfor kranglet du med Siri på onsdag?', 'Fordi det var oldefar som reddet brevet. Uten ham hadde ingen funnet noe. Vi har krav på finnerlønn.', 'Sant.'],
      ['(Med Snapchat-bildet) Hva så du der ute?', 'Jeg ville bare se på brønnen. Det sto en hvit bil der med et skilt på døra. Jeg trodde det var noen fra byggefirmaet, så jeg kjørte hjem.', 'Sant – viktig vitne.']] },
    { n: 'Kristin Brekke', r: 'Leder på museet i Brekkeparken', qa: [
      ['Hvor var du i går kveld?', 'På kontoret til sent. Vi har mye å gjøre med utstillingen.', 'Sant – alarmloggen: gikk 23.40.'],
      ['Hvem har sett brevet i utstillingen?', 'Hundrevis. Men én mann kom tre dager på rad og tok bilder av hver centimeter. Han heter Rasch.', 'Sant.'],
      ['Hvorfor ville museet grave selv?', 'Fordi brevet er vårt ansvar. Bestemor kjempet hele livet for å samle det.', 'Sant – rød sild.']] },
    { n: 'Ali Haugen', r: 'Nattevakt på byggeplassen', qa: [
      ['Hvorfor var kameraene av?', 'Systemet falt ut. Det skjer av og til.', 'LØGN – skrudde dem av selv 00.15, på igjen 03.02.'],
      ['(Med kameraloggen) Hva hørte du i natt?', 'Ok, jeg sov. Unnskyld. Men jeg våknet av en bil som kjørte fort ut, rundt ti på ett. Den var hvit, tror jeg.', 'Sant – viktig vitne.']] }
  ],
  scenes: [
    { id: 'tittel', t: 'Tittel' }, { id: 'avhor', t: 'Avhørsrom' }, { id: 'kort', t: 'Tekstkort' },
    { id: 'svart', t: 'Svart skjerm' }, { id: 'qr', t: 'QR for spillere' }, { id: 'tavle', t: 'Resultattavle' }
  ],
  clips: [
    { id: 'etappe1', t: 'Etappe 1: Byggeplassen', src: 'film-v7q3k/e1.mp4' },
    { id: 'etappe2', t: 'Etappe 2: Skien', src: 'film-v7q3k/e2.mp4' },
    { id: 'etappe3', t: 'Etappe 3: Rasch Antikk', src: 'film-v7q3k/e3.mp4' },
    { id: 'losning', t: 'Løsningsfilm (finale)', src: ['film-v7q3k/lo-1.mp4', 'film-v7q3k/lo-2.mp4'], locked: 'sol' }
  ],
  salt: 'kanal2026:',
  codes: [
    { key: 'k1', t: 'Kode 1 → etappe 2', h: 'aa41b225a05fb03d4c1f896c', card: ['Etappe 2 er låst opp', 'Åpne konvolutt 2 · Skien'] },
    { key: 'k2', t: 'Kode 2 → etappe 3', h: '785c03a4686917a3acc00ee3', card: ['Etappe 3 er låst opp', 'Åpne konvolutt 3 · Rasch Antikk'] },
    { key: 'k3', t: 'Kode 3 → anklagen', h: '822e07edec6740ad4991fe76', card: ['Anklagen kan leveres', 'Fyll ut anklageskjemaet'] },
    { key: 'sol', t: 'Løsningskode → finalen', h: '7dd83dc14fc8d7fb8e30207e', card: ['Saken er løst', 'Klostersølvet er funnet'] }
  ],
  evidence: [
    { id: 'bevis-03', g: 'På bordet', t: 'Nettsak i Varden' },
    { id: 'bevis-04', g: 'På bordet', t: 'Politiets første rapport' },
    { id: 'bevis-05', g: 'På bordet', t: 'Kart over Klosterøya' },
    { id: 'bevis-06', g: 'På bordet', t: 'Abbedissebrevet + hva har skjedd før' },
    { id: 'bevis-07', g: 'Konvolutt 1', t: 'Siris feltdagbok + Instagram' },
    { id: 'bevis-08', g: 'Konvolutt 1', t: 'Portlogg, kameralogg og Siris melding' },
    { id: 'bevis-09', g: 'Konvolutt 2', t: 'Restaurant- og Vipps-kvittering' },
    { id: 'bevis-10', g: 'Konvolutt 2', t: 'Tones Snapchat + alarmlogg' },
    { id: 'bevis-11', g: 'Konvolutt 3', t: 'Rasch Antikk + støvelspor' },
    { id: 'bevis-12', g: 'Konvolutt 3', t: 'Mobilbilder + hotellkvittering' },
    { id: 'lsn-q8m2x5t', g: 'LØSNING', t: 'Politiets sluttrapport', locked: 'sol' }
  ],
  sounds: [ { id: 'fløyte', t: 'Båtfløyte' }, { id: 'vann', t: 'Slusevann' }, { id: 'akkord', t: 'Dramatisk akkord' }, { id: 'tikk', t: 'Klokke tikker' } ],
  cards: [
    ['Klosterøya, natt til 16. oktober 2026', 'Arkeolog Siri Lund er funnet død ved klosterbrønnen.'],
    ['480 år etter brannen', 'Abbedissebrevet er endelig helt.'],
    ['Byggeplassen er stengt', 'Ingen graver mer før saken er løst.'],
    ['Roffen, lensmannen i Skien', 'Hvem drepte Siri Lund?']
  ]
};
