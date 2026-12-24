#!/usr/bin/env python3
"""
Kjentmann: IKKE I BRUK fra 24.12.2026 (bestemt av Ole-Arvid, CL-24.12.26-06).
Appen henter nå kartbitene rett fra Kartverket, også når en tur lastes ned. Kopiene i kjentmann/fliser/ er slettet,
fordi nettstedet var 3,9 GB og GitHub tillater 1 GB. Turlista har "fliser": "kartverket".

Arbeidsflyten .github/workflows/kjentmann-fliser.yml kjører fortsatt dette skriptet, men det gjør ingenting
uten --hent. Med --hent gjør det som før: henter kartbiter (Kartverket topo, CC BY 4.0) langs hver tur til
kjentmann/fliser/ og setter "fliser": "lokal" i turer/index.json.
"""
import json, math, sys, time, urllib.request
from pathlib import Path

ROT = Path(__file__).resolve().parent.parent
URL = "https://cache.kartverket.no/v1/wmts/1.0.0/topo/default/webmercator/{z}/{y}/{x}.png"

def fliser(fc):
    pts = []
    for f in fc["features"]:
        c = f["geometry"]["coordinates"]
        if f["geometry"]["type"] == "Point":
            if not f["properties"].get("utsikt"):
                pts.append(c)
        else:
            pts += [p for i, p in enumerate(c) if i % 4 == 0 or i == len(c) - 1]
    ut = set()
    for z in range(12, 18):
        n, rad = 2 ** z, (350 if z >= 16 else 700)
        tx = lambda x: math.floor((x + 180) / 360 * n)
        ty = lambda y: math.floor((1 - math.log(math.tan(math.radians(y)) + 1 / math.cos(math.radians(y))) / math.pi) / 2 * n)
        for lon, lat in pts:
            dlat = rad / 111320
            dlon = rad / (111320 * math.cos(math.radians(lat)))
            for x in range(tx(lon - dlon), tx(lon + dlon) + 1):
                for y in range(ty(lat + dlat), ty(lat - dlat) + 1):
                    ut.add((z, y, x))
    return ut

def main():
    if "--hent" not in sys.argv:
        print("Kartbiter hentes ikke lenger (se toppen av fila). Appen bruker Kartverket direkte.")
        return
    idx_fil = ROT / "turer" / "index.json"
    turer = json.loads(idx_fil.read_text(encoding="utf-8"))
    for t in turer:
        fc = json.loads((ROT / t["fil"]).read_text(encoding="utf-8"))
        nye = 0
        for z, y, x in sorted(fliser(fc)):
            mål = ROT / "fliser" / str(z) / str(y) / f"{x}.png"
            if mål.exists():
                continue
            mål.parent.mkdir(parents=True, exist_ok=True)
            req = urllib.request.Request(URL.format(z=z, y=y, x=x), headers={"User-Agent": "Kjentmann/1.0 (prototypedesign.no)"})
            for forsøk in range(3):
                try:
                    with urllib.request.urlopen(req, timeout=30) as r:
                        mål.write_bytes(r.read())
                    nye += 1
                    break
                except Exception as e:
                    time.sleep(2 * (forsøk + 1))
            time.sleep(0.05)
        t["fliser"] = "lokal"
        print(f"{t['id']}: {nye} nye kartbiter")
    idx_fil.write_text(json.dumps(turer, ensure_ascii=False, indent=1), encoding="utf-8")

if __name__ == "__main__":
    main()
