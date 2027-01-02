// Kjør: node test.mjs
import * as M from './gps-1.0.0.js';
let feil = 0; const ok = (c, m) => { console.log(c ? 'OK  ' : 'FEIL', m); if (!c) feil++; };
const naer = (a, b, t) => Math.abs(a - b) < t;
const n = M.distBearing({ lat: 59, lon: 9 }, { lat: 60, lon: 9 });
ok(naer(n.d, 111195, 1) && n.br === 0, 'én breddegrad = 111,2 km rett nord');
ok(naer(M.distBearing({ lat: 59, lon: 9 }, { lat: 59, lon: 9.001 }).br, 90, .01), 'rett øst = 90 grader');
ok(M.norm(350) === -10, 'norm(350) = -10');
const a = M.makeArea([{ lat: 59.2, lon: 9.6 }]), xy = M.areaXY(a);
ok(M.inPoly([0, 0], xy) && !M.inPoly([20, 0], xy), 'område på 15 m rundt ett punkt');
ok(naer(M.dangerDist(a, [0, 0], { kind: 'circle', r: 5, pts: [Object.values(M.fromXY(a, 20, 0))] }), 15, .01), 'fare 20 m unna med radius 5 = 15 m');
ok(naer(M.misvisning(59.2, 9.6), 4.6, .2), 'misvisning i Skien ca. 4,6 grader');
console.log(feil ? feil + ' feil' : 'Alt i orden'); process.exitCode = feil ? 1 : 0;
