#!/usr/bin/env python3
"""Sjekker alle turer mot Kjentmann-malen og skriver en tabell (markdown) med ✅/❌ per krav.
Malen står i dokumentet «Kjentmann – turmal og sjekkliste» og i MAL under. Når malen utvides,
legg til et nytt krav her også, så blir alle turer kontrollert mot det.

Bruk: python3 verktoy/sjekk_turer.py            (tabell)
      python3 verktoy/sjekk_turer.py --mangler  (bare det som mangler, per tur)
"""
import json, math, sys, pathlib

ROT = pathlib.Path(__file__).resolve().parent.parent

# (kode, kort navn, forklaring) – rekkefølgen er rekkefølgen i tabellen
MAL = [
 ("meta", "Turkort", "index.json har navn, kort, start, intro, sted, fylke, startpunkt og kilder – på norsk og engelsk"),
 ("linje", "Rutelinje", "Turfila har ruta som linje (ikke bare punkter)"),
 ("hvordan", "Hvordan går turen?", "Første post har menyvalget «Hvordan går turen?» (lengde, tid, høydemeter, parkering, én vei/rundtur)"),
 ("poster", "Poster ≥ 5", "Minst fem poster med intro og meny"),
 ("kilde", "Kilder", "Hver post har kildefelt"),
 ("sagn", "Sagn", "Minst ett sagn/eventyr (kategori sagn eller menyvalg med «Sagn»)"),
 ("skurk", "Skurk/røver", "Minst én skurk- eller røverhistorie (eller forklaring på hvorfor ingen finnes)"),
 ("krig", "Krigen 1940–45", "Minst én historie fra krigen 1940–45 (gutta på skauen, motstand, okkupasjon) – menyvalg med «krig» eller «gutta på skauen» i tittelen"),
 ("borg", "Bygdeborg", "Nærmeste bygdeborg med historie (egen post, kategori borg – Ekstra-post hvis den ligger langt unna)"),
 ("fangst", "Fangst/dyretråkk", "Nærmeste fangstgrop, bogastelle eller kjent dyretråkk med historie (kategori fangst)"),
 ("geologi", "Geologi", "Minst ett geologisk fenomen (flyttblokk, jettegryte, isskuring, raet, lava, malmårer …) med menyvalg «Geologi: …»"),
 ("gruver", "Gruver/industri/gull", "Gamle gruver og skjerp, gammel industri og registrerte gullforekomster i nærheten (NGU) – menyvalg «Gruver …»"),
 ("forlis", "Forlis", "Kjente forlis og skipsvrak der det passer (kategori forlis, ⚓) – valgfritt, telles bare"),
 ("rover", "Røverhistorier", "Fast regel: røver- og skurkehistorier som egne punkter (kategori rover, 🦹), i tillegg til menyvalget"),
 ("severdighet", "Severdigheter", "Severdigheter med vegvesenets severdighetsskilt langs ruta (kategori severdighet, ⌘) – valgfritt, telles bare"),
 ("ferdsel", "Gamle veier", "Gamle veier, ferdselsårer eller kongeveier (kategori ferdsel, menyvalg «Gamle veier: …»)"),
 ("utsikt", "Utsikt", "Utsiktspunkter med sjekket siktlinje (👁), der terrenget gir utsikt"),
 ("km", "Kulturminner", "Kulturminnelaget har lokaliteter langs ruta (hentes av verktoy/hent_kulturminner.py), eller index.json har km_ingen med begrunnelse når Riksantikvaren ikke har noe der"),
 ("en", "Engelsk", "All tekst finnes på engelsk"),
 ("lyd", "Lyd norsk", "Lydklipp (Haldor) på alle poster og menyvalg"),
 ("lyd_en", "Lyd engelsk", "Engelske lydklipp på alle poster og menyvalg"),
 ("om", "Om turen-lyd", "«Om turen» har lyd på begge språk"),
 ("tidsmaskin", "Tidsmaskin", "Turens mest spennende historie som scene på stedet (kategori tidsmaskin, ⏳) – rosina i pølsa"),
 ("skilt", "QR-skilt", "A5-skilt med QR-kode i kjentmann/skilt/Kjentmann-skilt-<tur>.pdf"),
]


def meny(ms):
    for m in ms:
        yield m
        yield from meny(m.get("meny", []))


def km_punkter():
    f = ROT / "lag" / "kulturminner.geojson"
    if not f.exists():
        return []
    return [x["geometry"]["coordinates"] for x in json.loads(f.read_text())["features"]]


def sjekk(t, KM):
    d = json.loads((ROT / t["fil"]).read_text())
    linjer = [f for f in d["features"] if f["geometry"]["type"] in ("LineString", "MultiLineString")]
    P = [f for f in d["features"] if f["geometry"]["type"] == "Point"]
    poster = [f for f in P if not f["properties"].get("utsikt")]
    ut = [f for f in P if f["properties"].get("utsikt")]
    me = [m for f in P for m in meny(f["properties"].get("meny", [])) if not m.get("lenke")]
    titler = " ".join(m.get("tittel", "").lower() for m in me)
    rute = [c for f in linjer for c in (f["geometry"]["coordinates"] if f["geometry"]["type"] == "LineString"
                                        else [c for l in f["geometry"]["coordinates"] for c in l])] \
        or [f["geometry"]["coordinates"] for f in poster]
    def nar(p):
        k = math.cos(math.radians(p[1])) * 111320
        return any(math.hypot((p[0] - x) * k, (p[1] - y) * 111320) < 600 for x, y in rute[::3] or rute)
    nkm = sum(1 for p in KM if nar(p))
    lydtot = len(P) + len(me)
    r = {
     "meta": not [k for k in ("navn", "navn_en", "kort", "kort_en", "start", "start_en", "intro", "intro_en",
                              "sted", "fylke", "startpunkt", "kilder", "kilder_en") if not t.get(k)],
     "linje": bool(linjer),
     "hvordan": bool(poster) and any("hvordan går turen" in m.get("tittel", "").lower()
                                     for m in poster[0]["properties"].get("meny", [])),
     "poster": len(poster) >= 5,
     "kilde": all(f["properties"].get("kilde") for f in P),
     "sagn": any(f["properties"].get("kategori") == "sagn" for f in poster) or "sagn" in titler or "eventyr" in titler,
     "skurk": "skurk" in titler or "røver" in titler,
     "krig": any(o in titler for o in ("krig", "gutta på skauen", "okkupasjon", "motstand")),
     "borg": any(f["properties"].get("kategori") == "borg" for f in poster),
     "fangst": any(f["properties"].get("kategori") == "fangst" for f in poster),
     "tidsmaskin": any(f["properties"].get("kategori") == "tidsmaskin" for f in P),
     "geologi": "geologi" in titler or any(f["properties"].get("kategori") == "geologi" for f in poster),
     "gruver": any(o in titler for o in ("gruve", "gull", "industri")),
     "forlis": True,
     "severdighet": True,
     "rover": any(f["properties"].get("kategori") == "rover" for f in P),
     "ferdsel": "gamle veier" in titler or any(f["properties"].get("kategori") == "ferdsel" for f in poster),
     "utsikt": bool(ut),
     "km": nkm > 0 or bool(t.get("km_ingen")),
     "en": all(f["properties"].get("intro_en") for f in P) and all(m.get("tekst_en") for m in me),
     "lyd": sum(1 for f in P if f["properties"].get("lyd")) + sum(1 for m in me if m.get("lyd")) == lydtot,
     "lyd_en": sum(1 for f in P if f["properties"].get("lyd_en")) + sum(1 for m in me if m.get("lyd_en")) == lydtot,
     "om": bool(t.get("lyd")) and bool(t.get("lyd_en")),
     "skilt": (ROT / "skilt" / f"Kjentmann-skilt-{t['id']}.pdf").exists(),
    }
    tall = {"forlis": sum(1 for f in P if f["properties"].get("kategori") == "forlis"), "severdighet": sum(1 for f in P if f["properties"].get("kategori") == "severdighet"), "rover": sum(1 for f in P if f["properties"].get("kategori") == "rover"), "poster": len(poster), "utsikt": len(ut), "km": nkm, "lyd": lydtot}
    return r, tall


def main():
    idx = json.loads((ROT / "turer" / "index.json").read_text())
    KM = km_punkter()
    rader = [(t, *sjekk(t, KM)) for t in idx]
    if "--mangler" in sys.argv:
        for t, r, _ in rader:
            mangler = [navn for k, navn, _ in MAL if not r[k]]
            print(f"{t['id']} {t['navn']}: " + (", ".join(mangler) if mangler else "alt på plass"))
        return
    print("| Tur | " + " | ".join(n for _, n, _ in MAL) + " |")
    print("|" + "---|" * (len(MAL) + 1))
    for t, r, tall in rader:
        celler = []
        for k, _, _ in MAL:
            v = "✅" if r[k] else "❌"
            if k in tall:
                v += f" {tall[k]}"
            celler.append(v)
        print(f"| {t['id']} {t['navn']} | " + " | ".join(celler) + " |")


if __name__ == "__main__":
    main()
