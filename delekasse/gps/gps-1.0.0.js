// Delekassen · GPS 1.0.0 · 2027-01-02
// Felles GPS-del for spill og apper på prototypedesign.no. Bruk og regler: LES-MEG.md
// Fila endres aldri etter publisering. Ny versjon = ny fil (gps-1.0.1.js), så spill uten nett ikke blander versjoner.
export const VERSJON = '1.0.0';
export const DEG = Math.PI / 180;

/* ---------- Retning og avstand ---------- */
// Vinkelforskjell mellom -180 og 180 grader
export const norm = d => ((d + 540) % 360) - 180;
// Avstand i meter (d) og retning i grader fra sann nord (br) fra a til b
export function distBearing(a, b) {
  const R = 6371000, f1 = a.lat * DEG, f2 = b.lat * DEG, df = (b.lat - a.lat) * DEG, dl = (b.lon - a.lon) * DEG;
  const h = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
  const d = 2 * R * Math.asin(Math.sqrt(h));
  const br = (Math.atan2(Math.sin(dl) * Math.cos(f2), Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl)) / DEG + 360) % 360;
  return { d, br };
}

/* ---------- Område og farer ---------- */
// Lokale koordinater i meter rundt et origo (a.lat0/a.lon0)
export const toXY = (a, p) => [(p.lon - a.lon0) * Math.cos(a.lat0 * DEG) * 111320, (p.lat - a.lat0) * 110540];
export const fromXY = (a, x, y) => ({ lat: a.lat0 + y / 110540, lon: a.lon0 + x / (Math.cos(a.lat0 * DEG) * 111320) });
export const llXY = (a, [lat, lon]) => toXY(a, { lat, lon });
export function inPoly(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; }
export function segDist(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; const t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); }
export function lineDist(p, pts, closed) {
  if (pts.length === 1) return Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]);
  let d = Infinity; for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, segDist(p, pts[i], pts[i + 1]));
  if (closed && pts.length > 2) d = Math.min(d, segDist(p, pts[pts.length - 1], pts[0])); return d;
}
// Spillområde: tegnet på kartet, ellers en rute rundt gjemmestedene + der den voksne startet, med 15 m margin
export function makeArea(pts, poly) {
  const all = poly?.length > 2 ? poly.map(([lat, lon]) => ({ lat, lon })) : pts;
  const a = { lat0: all.reduce((s, p) => s + p.lat, 0) / all.length, lon0: all.reduce((s, p) => s + p.lon, 0) / all.length };
  if (poly?.length > 2) { a.poly = poly; a.drawn = true; return a; }
  const xy = pts.map(p => toXY(a, p)), M = 15;
  const x0 = Math.min(...xy.map(q => q[0])) - M, x1 = Math.max(...xy.map(q => q[0])) + M, y0 = Math.min(...xy.map(q => q[1])) - M, y1 = Math.max(...xy.map(q => q[1])) + M;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hw = Math.max(15, (x1 - x0) / 2), hh = Math.max(15, (y1 - y0) / 2);
  a.poly = [[cx - hw, cy - hh], [cx + hw, cy - hh], [cx + hw, cy + hh], [cx - hw, cy + hh]].map(([x, y]) => { const p = fromXY(a, x, y); return [p.lat, p.lon]; });
  return a;
}
export function upgradeArea(a) { // eldre lagrede jakter hadde bare en rute i meter
  if (a && !a.poly && a.x0 !== undefined) a.poly = [[a.x0, a.y0], [a.x1, a.y0], [a.x1, a.y1], [a.x0, a.y1]].map(([x, y]) => { const p = fromXY(a, x, y); return [p.lat, p.lon]; });
  return a;
}
export const areaXY = a => a.poly.map(q => llXY(a, q));
export function areaCenter(a) { const xy = areaXY(a); return fromXY(a, xy.reduce((s, q) => s + q[0], 0) / xy.length, xy.reduce((s, q) => s + q[1], 0) / xy.length); }
// Meter fra punktet p (i toXY-koordinater) til en fare. 0 = inne i faren
export function dangerDist(a, p, dz) {
  const xy = dz.pts.map(q => llXY(a, q));
  if (dz.kind === 'circle') return Math.hypot(p[0] - xy[0][0], p[1] - xy[0][1]) - (dz.r || 12);
  if (dz.kind === 'poly') return inPoly(p, xy) ? 0 : lineDist(p, xy, true);
  return Math.max(0, lineDist(p, xy, false) - (dz.type === 'vei' ? 3 : 1));
}

/* ---------- Misvisning (fra Kjentmann) ---------- */
// Grader øst, World Magnetic Model 2025 for 2027.0. Gjelder 57–72°N og 4–32°Ø.
// Sann kurs = kompasskurs + misvisning(lat, lon)
const DEKL={la0:57,lo0:4,dlo:2,v:[[2.4,3.1,3.9,4.6,5.3,5.9,6.6,7.2,7.9,8.5,9.1,9.7,10.3,10.9,11.4],[2.4,3.2,3.9,4.6,5.4,6.1,6.8,7.5,8.1,8.8,9.4,10.1,10.7,11.3,11.9],[2.4,3.2,4.0,4.7,5.5,6.2,7.0,7.7,8.4,9.1,9.8,10.4,11.1,11.7,12.3],[2.3,3.2,4.0,4.8,5.6,6.4,7.2,7.9,8.7,9.4,10.1,10.8,11.5,12.2,12.8],[2.3,3.2,4.1,4.9,5.7,6.6,7.4,8.2,9.0,9.7,10.5,11.2,11.9,12.6,13.3],[2.3,3.2,4.1,5.0,5.9,6.7,7.6,8.4,9.2,10.1,10.8,11.6,12.4,13.1,13.9],[2.3,3.3,4.2,5.1,6.0,6.9,7.8,8.7,9.6,10.4,11.2,12.0,12.8,13.6,14.4],[2.3,3.3,4.3,5.3,6.2,7.1,8.1,9.0,9.9,10.8,11.6,12.5,13.3,14.1,14.9],[2.4,3.4,4.4,5.4,6.4,7.3,8.3,9.3,10.2,11.1,12.0,12.9,13.8,14.7,15.5],[2.4,3.5,4.5,5.5,6.6,7.6,8.6,9.6,10.5,11.5,12.5,13.4,14.3,15.2,16.1],[2.4,3.5,4.6,5.7,6.8,7.8,8.9,9.9,10.9,11.9,12.9,13.9,14.8,15.8,16.7],[2.5,3.6,4.8,5.9,7.0,8.1,9.1,10.2,11.3,12.3,13.3,14.4,15.4,16.3,17.3],[2.6,3.8,4.9,6.1,7.2,8.3,9.4,10.6,11.7,12.7,13.8,14.9,15.9,16.9,17.9],[2.7,3.9,5.1,6.3,7.4,8.6,9.8,10.9,12.1,13.2,14.3,15.4,16.4,17.5,18.5],[2.8,4.0,5.3,6.5,7.7,8.9,10.1,11.3,12.5,13.6,14.8,15.9,17.0,18.1,19.2],[3.0,4.2,5.5,6.7,8.0,9.2,10.5,11.7,12.9,14.1,15.3,16.4,17.6,18.7,19.8]]};
export function misvisning(la,lo){ const D=DEKL, y=Math.min(Math.max(la-D.la0,0),D.v.length-1.001), x=Math.min(Math.max((lo-D.lo0)/D.dlo,0),D.v[0].length-1.001);
  const i=Math.floor(y), j=Math.floor(x), fy=y-i, fx=x-j, v=D.v;
  return v[i][j]*(1-fx)*(1-fy)+v[i][j+1]*fx*(1-fy)+v[i+1][j]*(1-fx)*fy+v[i+1][j+1]*fx*fy; }

/* ---------- Posisjon ---------- */
// lagGps({ onFix, onError, valg }) gir { start, stop, aktiv }.
// onFix får { lat, lon, acc, t }. onError får feilen fra nettleseren (code 1 = tillatelse nektet).
export function lagGps({ onFix, onError = () => {}, valg = {} }) {
  let vakt = null;
  return {
    start() {
      if (vakt != null || !navigator.geolocation) return false;
      vakt = navigator.geolocation.watchPosition(
        p => onFix({ lat: p.coords.latitude, lon: p.coords.longitude, acc: p.coords.accuracy, t: Date.now() }),
        onError, { enableHighAccuracy: true, maximumAge: 0, timeout: 20000, ...valg });
      return true;
    },
    stop() { if (vakt != null) navigator.geolocation.clearWatch(vakt); vakt = null; },
    get aktiv() { return vakt != null; }
  };
}
