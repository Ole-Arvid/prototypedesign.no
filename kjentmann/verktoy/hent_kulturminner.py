#!/usr/bin/env python3
"""Henter Riksantikvarens kulturminner (WFS wfs.kulturminner, app:Lokalitet) rundt ALLE turer i turer/index.json
og fletter dem inn i lag/kulturminner.geojson. Samme lag for alle turer – del av turmalen.

Bruk:  python3 verktoy/hent_kulturminner.py            (alle turer)
       python3 verktoy/hent_kulturminner.py tur7 tur8  (bare disse)
Buffer rundt ruta: 0,6 km. Eksisterende lokaliteter beholdes; samme id overskrives med ny versjon.
"""
import json, math, sys, time, urllib.request, urllib.parse, pathlib
from xml.etree import ElementTree as ET

ROT = pathlib.Path(__file__).resolve().parent.parent
LAG = ROT / "lag" / "kulturminner.geojson"
WFS = "https://wfs.geonorge.no/skwms1/wfs.kulturminner"
KODE_ART = "https://register.geonorge.no/api/sosi-kodelister/kulturminner/kulturminnelokalitetart.json"
KODE_VERN = "https://register.geonorge.no/api/sosi-kodelister/kulturminner/vernetype.json"
BUFFER_M = 600


def hent(url, forsok=5):
    for i in range(forsok):
        try:
            with urllib.request.urlopen(url, timeout=180) as r:
                return r.read()
        except Exception as e:
            print(f"  feil ({e}), prøver igjen om {20 * (i + 1)} s")
            time.sleep(20 * (i + 1))
    raise SystemExit("Fikk ikke svar fra " + url.split("?")[0])


def kodeliste(url):
    d = json.loads(hent(url))
    return {x["codevalue"]: x["label"] for x in d["containeditems"]}


METALL = ("metallsøk", "metallsøker", "mynt", "spenne", "sølv", "kobber", "bronse", "pfenning", "penning", "beslag")


def gruppe(vern, art, kategori, info=""):
    if art == "Funnsted" and any(o in (info or "").lower() for o in METALL):
        return "metall"
    if vern == "Fjernet (automatisk fredet)":
        return "fjernet"
    if vern in ("Automatisk fredet", "Vedtaksfredet", "Forskriftsfredet", "Midlertidig fredet"):
        return "fredet"
    if art == "Funnsted":
        return "funn"
    if kategori and kategori.startswith("L-ARK"):
        return "ark"
    return "bygning"


def lokaliteter(bbox, ART, VERN):
    s, w, n, e = bbox
    q = urllib.parse.urlencode({"service": "WFS", "version": "2.0.0", "request": "GetFeature",
                                "typeNames": "app:Lokalitet", "srsName": "urn:ogc:def:crs:EPSG::4326",
                                "bbox": f"{s},{w},{n},{e},urn:ogc:def:crs:EPSG::4326", "count": 2000})
    rot = ET.fromstring(hent(WFS + "?" + q))
    ut = []
    for m in rot.iter():
        if not m.tag.endswith("}Lokalitet"):
            continue
        d = {}
        for c in m.iter():
            t = c.tag.split("}")[1]
            if c.text and c.text.strip() and t not in d:
                d[t] = c.text.strip()
        tall = None
        for c in m.iter():
            if c.tag.endswith("}pos") or c.tag.endswith("}posList"):
                tall = [float(x) for x in c.text.split()]
                break
        if not tall:
            continue
        la = sum(tall[0::2]) / (len(tall) // 2)
        lo = sum(tall[1::2]) / (len(tall) // 2)
        art = ART.get(d.get("lokalitetsart", ""), d.get("lokalitetsart", "Kulturminne"))
        vern = VERN.get(d.get("vernetype", ""), d.get("vernetype", ""))
        kid = d.get("kulturminneId", d.get("lokalId", ""))
        info = d.get("informasjon", "")
        if len(info) > 400:
            info = info[:400].rsplit(" ", 1)[0] + " …"
        p = {"id": kid, "navn": d.get("navn") or art, "art": art, "vern": vern,
             "gruppe": gruppe(vern, art, d.get("lokalitetskategori"), info), "info": info,
             "lenke": d.get("linkKulturminnesøk") or f"https://kulturminnesok.no/ra/lokalitet/{kid.split('-')[0]}"}
        try:
            if float(d.get("nøyaktighet", 0)) > 20:
                p["usikker"] = True
        except ValueError:
            pass
        ut.append({"type": "Feature", "geometry": {"type": "Point", "coordinates": [round(lo, 6), round(la, 6)]},
                   "properties": p})
    return ut


def rutepunkter(fc):
    pk = []
    for f in fc["features"]:
        g = f["geometry"]
        if g["type"] == "LineString":
            pk += g["coordinates"]
        elif g["type"] == "MultiLineString":
            pk += [c for l in g["coordinates"] for c in l]
        elif g["type"] == "Point" and not f["properties"].get("utsikt"):
            pk.append(g["coordinates"])
    return pk


def nar_ruta(pt, rute):
    lo, la = pt
    k = math.cos(math.radians(la)) * 111320
    return any(math.hypot((lo - x) * k, (la - y) * 111320) < BUFFER_M for x, y in rute[::2] or rute)


def main(valgt):
    ART, VERN = kodeliste(KODE_ART), kodeliste(KODE_VERN)
    lag = json.loads(LAG.read_text()) if LAG.exists() else {"type": "FeatureCollection", "features": []}
    alle = {f["properties"]["id"]: f for f in lag["features"]}
    for t in json.loads((ROT / "turer" / "index.json").read_text()):
        if valgt and t["id"] not in valgt:
            continue
        rute = rutepunkter(json.loads((ROT / t["fil"]).read_text()))
        xs = [c[0] for c in rute]; ys = [c[1] for c in rute]
        mla = sum(ys) / len(ys); dla = BUFFER_M / 111320; dlo = BUFFER_M / (111320 * math.cos(math.radians(mla)))
        bbox = (min(ys) - dla, min(xs) - dlo, max(ys) + dla, max(xs) + dlo)
        print(f"{t['id']}: henter {bbox}")
        nye = [f for f in lokaliteter(bbox, ART, VERN) if nar_ruta(f["geometry"]["coordinates"], rute)]
        for f in nye:
            alle[f["properties"]["id"]] = f
        print(f"  {len(nye)} lokaliteter innen {BUFFER_M} m av ruta")
    lag["features"] = list(alle.values())
    lag["kilde"] = ("Riksantikvaren, Kulturminnesøk (WFS wfs.kulturminner, Geonorge), NLOD. "
                    "Hentet med verktoy/hent_kulturminner.py, sist " + time.strftime("%d.%m.%Y") + ".")
    LAG.write_text(json.dumps(lag, ensure_ascii=False, separators=(",", ":")))
    print(f"Laget har nå {len(lag['features'])} lokaliteter.")


if __name__ == "__main__":
    main(set(sys.argv[1:]))
