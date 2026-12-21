# Regler for Claude i dette repoet

Gjelder både Claude Code på PC-en (CC) og Claude i chat (CL).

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
