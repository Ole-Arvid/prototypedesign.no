# GPS-del 1.0.0

Nettkode (JavaScript-modul). Kan ikke brukes direkte i Android-apper skrevet i Kotlin.

## Ta den i bruk

```js
import { lagGps, distBearing, norm } from '../delekasse/gps/gps-1.0.0.js';

const gps = lagGps({
  onFix: p => console.log(p.lat, p.lon, p.acc),   // acc = usikkerhet i meter
  onError: e => console.log(e.code === 1 ? 'Posisjon er ikke tillatt' : 'Ingen GPS akkurat nå')
});
gps.start();   // gps.stop() når du er ferdig

const { d, br } = distBearing({ lat: 59.20, lon: 9.60 }, { lat: 59.21, lon: 9.61 });
// d = meter, br = grader fra sann nord
```

Virker appen uten nett, må fila også inn i `CORE` i `sw.js`, og `VERSION` må byttes.

## Innhold

| Navn | Gjør |
|---|---|
| `lagGps` | starter og stopper posisjon |
| `distBearing(a, b)` | avstand og retning |
| `norm(grader)` | vinkelforskjell mellom -180 og 180 |
| `makeArea`, `upgradeArea`, `areaXY`, `areaCenter` | spillområde |
| `inPoly`, `segDist`, `lineDist` | inne i område, avstand til linje |
| `dangerDist` | avstand til vei, vann, stup og lignende |
| `toXY`, `fromXY`, `llXY` | bredde/lengde til meter og tilbake |
| `misvisning(lat, lon)` | kompassavvik i grader øst, Norge, 2027 |

## Godt å vite

- Kompasslesing er ikke med. Spillene regner retning fra 3D-kameraet, Kjentmann fra kompasset.
- `misvisning` kommer fra Kjentmann. Finn Vera og Sjørøverskatten bruker den på kompasset ute.

## Test

`node test.mjs` i denne mappa.
