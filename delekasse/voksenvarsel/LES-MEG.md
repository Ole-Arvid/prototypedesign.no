# Voksenvarsel 1.0.0

Varsler en voksen-mobil når barnet går ut av spillområdet, kommer nær en fare, eller når spillet ikke lenger passer på. Brukes av Finn Vera og Sjørøverskatten.

**Koden gjelder sikkerheten til barn.** Rett bare her, aldri i et spill. Kjør hele testen for begge spillene før publisering.

## Ta den i bruk

```js
import { lagVoksenvarsel } from '../delekasse/voksenvarsel/voksenvarsel-1.0.0.js';

const varsel = lagVoksenvarsel({
  spill: 'Finn Vera',            // vises på voksen-mobilen
  nokkel: 'fv-varsel',           // navn i nettleserens lager, eget for hvert spill
  gammel: 'fv-alert',            // bare for spill som hadde det gamle varselet
  store,                         // { get(navn, ellers), set(navn, verdi) }
  oppsettAapent: () => true,     // er «Gjem …» framme?
  iJakt: () => true,             // er barnet ute og leter?
  tilstand: () => ({ ute: false, fare: null }),   // fare: 'vei', 'vann' …
  startJakt: fraLagret => { }    // starter spillet
});
```

| Kall | Når |
|---|---|
| `varsel.vis()` | «Gjem …» åpnes |
| `varsel.start(fraLagret)` | «Start jakten» trykkes. Varselet kontrolleres før `startJakt` |
| `varsel.meld()` | `tilstand()` er endret |
| `varsel.pille()` | merket øverst skal oppdateres |
| `varsel.slutt('ferdig')` | alle er funnet. Ellers `'avsluttet'` |
| `varsel.paa` | er varselet på i denne jakten? |

Spillet regner selv ut om barnet er ute eller nær en fare. Delen sender bare svaret, aldri posisjonen.

## Krav

- Siden må ha elementene i lista `IDER` i fila. Mangler ett, stopper delen med en feilmelding. Kopier HTML-en fra `finn-vera/index.html`.
- Legg fila i `CORE` i `sw.js`, og bytt `VERSION`.
- Mottakeren hos Cloudflare tar bare imot kall fra https://prototypedesign.no.

## Test

Testene ligger på PC-en: `Claude-arbeidsminne\voksenvarsel\kilde\test\`. Kjør `t3_helt.py` med delene a–e for hvert spill, og b og c med ekte frister (`0 0 0`).

`barn\bytt-modul.py` og `barn\lapp.py` i kildemappa gjelder den gamle utgaven, da koden lå inne i spillene. Bruk dem ikke.
