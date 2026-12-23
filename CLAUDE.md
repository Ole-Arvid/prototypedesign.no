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
- Fullstendige regler: `Nettside/Master-chat – regler for prototypedesign.no.md` i prosjektet «Spill».

Reglene under om publisering gjelder fortsatt – nå for master-chatten, og for CC når master har bedt om en push.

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
