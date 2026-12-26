# Regler for Claude i dette repoet

Gjelder både Claude Code på PC-en (CC) og Claude i chat (CL).

## Master-chatten: én portal for alle endringer

Bestemt av Ole-Arvid 23.12.2026.

- **Alle endringer på prototypedesign.no går gjennom én chat: master-chatten** («MASTER – prototypedesign.no» i Claude-prosjektet «Spill»).
- **Ingen annen chat laster opp, endrer eller sletter filer i dette repoet** – verken forsiden eller spillmappene. Andre chatter kan fritt lese repoet og nettsiden.
- **Gjelder også Claude Code på PC-en (CC)** (bestemt 23.12.2026): CC pusher ikke selv. CC kan committe lokalt, men leverer som en spillchat – filer i `Til-publisering`-mappa og en forespørsel i lista.
- **Unntak for store filer:** Er filene for store til at master-chatten får hentet dem fra PC-en (film, lyd), ber master CC om å gjøre den ene, navngitte pushen. Master fører den i forespørselslista.
- En spillchat bygger og tester ferdig lokalt, legger filene i
  `C:\Users\Olear\Claude\Claude-arbeidsminne\Til-publisering\<spill>\<dato-kort-navn>\`
  (samme mappestruktur som på nettstedet) og skriver en forespørsel i prosjektdokumentet `Nettside/Forespørsler til master-chat.md`.
- Master-chatten henter alltid nyeste versjon fra repoet før en fil endres, kontrollerer filene, publiserer, og sjekker på nettsiden at endringen er ute.
- Master eier forside, meny, felles design, felles filer, Ko-fi-knapper, låsing/koder og denne fila.
- **Unntak:** Haster det (noe er ødelagt for spillere akkurat nå) og master-chatten ikke er åpen, kan Ole-Arvid gi en chat lov til én bestemt opplasting. Den skrives inn i forespørselslista i etterkant.
- **«Last opp selv»** (sagt av Ole-Arvid i Kjentmann-chatten 26.12.2026): Skriver Ole-Arvid «last opp selv» til en chat, kan den chatten publisere den ene leveransen selv. Det gjør han når han vet at ingen andre bruker nettstedet. Uten de ordene går alt gjennom master.
  - Beskjeden gjelder bare den ene leveransen. Forsiden og andre felles filer endres bare når han har sagt det om akkurat den opplastingen.
  - Chatten følger reglene under om publisering, og fører opplastingen i forespørselslista etterpå: hva som ble endret, commit, og størrelsen GitHub målte.
  - Master kontrollerer opplastingen ved neste «sjekk forespørsler».
- Fullstendige regler: `Nettside/Master-chat – regler for prototypedesign.no.md` i prosjektet «Spill».

Reglene under om publisering gjelder fortsatt – for master-chatten, for CC når master har bedt om en push, og for en chat som har fått «last opp selv».

## Publisering til nettsiden (GitHub Pages)

Nettsiden er stor, og byggingen («pages build and deployment») tar flere minutter. Hver ny push til `main` avbryter byggingen som er i gang. Hvis det pushes ofte, blir ingenting publisert.

- **Commit lokalt så ofte du vil, men push samlet.**
- **Push høyst én gang hvert 15. minutt.** Sjekk den siste byggingen før du pusher:
  `gh run list --workflow "pages build and deployment" -L 1`
  Hvis en bygging pågår og det er under 15 minutter siden forrige push, vent til den er ferdig. Samle så det nye i én push.
- **Ingen tidsur eller løkker («dvale»).** Ikke lag planlagte oppgaver, cron, timere eller polling som sjekker hvert 15. minutt hele døgnet. Push skjer bare når det faktisk ligger nye commits og venter. Når det ikke er noe å publisere, gjør du ingenting.
- **Når arbeidsøkten er ferdig:** Push det som venter (én gang), så ingenting blir liggende upublisert.
- **Når Ole-Arvid ber om å publisere nå:** Push med en gang.
- Hent alltid siste versjon (`git pull --rebase`) før push, siden både CC og CL jobber i repoet.
- **Kjentmann-robotene pusher selv.** «Kjentmann – hent kartbiter» starter av seg selv når noe i `kjentmann/turer/` endres, og pusher 2–5 minutter senere hvis kulturminnelaget er endret. Da avbrytes byggingen som pågår, og den neste tar med begge. «Kjentmann – lag lyd» startes for hånd og pusher når den er ferdig (5–10 minutter). Vent til robotene og den siste byggingen er ferdige før du sjekker på nettsiden, og før neste push.

## Tellelinjer, kartbiter og lyd

Bestemt av Ole-Arvid 24.12.2026 (CL-24.12.26-03 og CL-24.12.26-06).

- **Tellelinjene skal stå på alle sider.** Hver HTML-side har disse to linjene rett etter hverandre i `<head>` (`404.html` har bare den siste):
  `<script>window.goatcounter={path:function(){return location.pathname.replace(/index\.html$/,'')}}</script>`
  `<script data-goatcounter="https://prototypedesign.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>`
  Ta dem med i egne kildefiler, så de ikke forsvinner ved neste levering. Master teller linjene før hver publisering.
- **Ko-fi-lenker teller klikk** med `data-goatcounter-click="kofi/<sted>"` (i `skyggefronten/pung.js` med `kofiTell`). Master eier dem. Hent siden fra `main` før du endrer den, så de ikke blir borte.
- **Ingen kartbiter i repoet.** Kjentmann henter kartbitene rett fra Kartverket, også ved nedlasting. `kjentmann/fliser/` skal bare inneholde `LES-MEG.txt`. Nye turer får `"fliser": "kartverket"` i `kjentmann/turer/index.json`. `hent_fliser.py` kjøres ikke med `--hent`.
- **Lyd til Kjentmann er MP3, mono, 64 kbit/s.** `lag_lyd.py` bestiller `mp3_44100_64`. Lyd i annen kvalitet kodes om av master før publisering.
- **GitHub tillater 1 GB for det publiserte nettstedet.** Master måler størrelsen før hver publisering som legger til lyd, film eller bilder. Tallet som gjelder, er det GitHub skriver i byggeloggen: `gh run view <id> --log | grep "Final size"`. Det var 878 MB 26.12.2026.
- **To tekster skal aldri ha samme lydfil.** `lag_lyd.py` kopierer et klipp når samme tekst finnes fra før. Master kontrollerer ved hver gjennomgang at ingen klipp med ulik tekst er like filer.

## Q: versjonsnummer

Bestilt av Ole-Arvid 25.12.2026 kl. 12:21: Q skal ha versjonsnummer på nettsiden, og det skal holdes oppdatert. Løsningen under er masters.

- **Versjonen står ett sted: `q/versjon.json`** (versjon, versjonskode, dato og størrelse).
- Tallet vises på Q-siden (under knappen øverst og ved kjøpsknappen) og på Q-kortet på forsiden. Elementene er merket `data-q-versjon`, `data-q-dato` og `data-q-storrelse`. Ta med merkene i egne kildefiler, så de ikke forsvinner ved neste levering.
- **Master bytter tallet**, i fila og i alle merkene samtidig, når en ny versjon er levert og appfila på Ko-fi er byttet. Nettsiden viser versjonen som ligger på Ko-fi, ikke den nyeste i Q-chatten.
- **En leveranse av ny versjon** har appfila i `til-ko-fi\`, og forespørselen oppgir versjon, versjonskode og hva som skal endres i teksten på siden. Master kontrollerer tallene mot appfila før publisering.
