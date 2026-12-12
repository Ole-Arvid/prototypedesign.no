#!/usr/bin/env python3
"""
lag_lyd.py – Kjentmann: lager MP3 med KI-bestefarstemme for alle tekster i et kartlag.

For hvert punkt lages én lydfil for introen og én for hvert menyvalg (alle nivåer).
Filene legges i mappa  lyd/  og feltet "lyd" fylles inn i GeoJSON-filen, så appen
spiller ekte stemme i stedet for telefonens opplesning.

Bruker ElevenLabs (modell eleven_multilingual_v2, som snakker norsk).

FORBEREDELSE (én gang):
  1. Lag konto på elevenlabs.io (gratisnivået holder til å teste noen punkter).
  2. Lag en API-nøkkel: Profil → API Keys (gi den tilgang til Text to Speech og Voices).

KJØR:
  Windows (PowerShell):  $env:ELEVENLABS_API_KEY="din_nøkkel"
  Mac/Linux:             export ELEVENLABS_API_KEY="din_nøkkel"

  python lag_lyd.py kjentmann_tur1_blafjell.geojson --sjekk              (bare teller tegn, koster ingenting)
  python lag_lyd.py kjentmann_tur1_blafjell.geojson --test t1-03         (lager lyd bare for ett punkt – lytt først!)
  python lag_lyd.py kjentmann_tur1_blafjell.geojson                      (lager lyd for hele laget)

NETTAPPEN (prototypedesign.no/kjentmann):
  python lag_lyd.py kjentmann/turer/tur1.geojson --mappe ../lyd --nettsti lyd
  Last så opp kjentmann/lyd/ og den oppdaterte turer/tur1.geojson til GitHub.

STEMME: Standard er «Helge – Natural, Deep and Calm» (norsk, Oslo) fra ElevenLabs sitt stemmebibliotek.
Skriptet finner den selv og legger den til i kontoen din. Vil du prøve en annen:
  --stemme "Oyvind"      eller  --stemme "Magnar"     (navn søkes i biblioteket)
  --stemme VOICE_ID                                    (en ID du har kopiert selv)

Filer som allerede er laget med samme tekst og stemme, hoppes over (sparer tegn/penger).
Endrer du en tekst, lages bare den lydfilen på nytt.
"""
import argparse
import hashlib
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://api.elevenlabs.io/v1/text-to-speech/{stemme}?output_format=mp3_44100_128"
MODELL = "eleven_multilingual_v2"
# Rolig, varm bestefar: litt lav fart og god stabilitet
INNSTILLINGER = {"stability": 0.55, "similarity_boost": 0.8, "style": 0.25,
                 "use_speaker_boost": True, "speed": 0.9}


def alle_tekster(fc):
    """Gir (node, filnavn, tekst) for intro og hvert menyvalg, rekursivt."""
    for f in fc["features"]:
        p = f["properties"]
        pid = p["id"]
        yield p, f"{pid}.mp3", p.get("intro", "")

        def gå(meny, sti):
            for i, m in enumerate(meny or [], 1):
                nsti = sti + [str(i)]
                yield m, f"{pid}_{'_'.join(nsti)}.mp3", f"{m.get('tittel','')}. {m.get('tekst','')}"
                yield from gå(m.get("meny"), nsti)

        yield from gå(p.get("meny"), [])


def finn_stemme(navn, nøkkel):
    """Gir voice_id. Tar imot en ID direkte, eller søker i ElevenLabs' delte stemmebibliotek etter navn."""
    if len(navn) >= 18 and " " not in navn:
        return navn
    def hent(url, metode="GET", data=None):
        req = urllib.request.Request(url, method=metode, data=data,
                                     headers={"xi-api-key": nøkkel, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read() or b"{}")
        except urllib.error.HTTPError as e:
            melding = e.read().decode(errors="ignore")[:400]
            sys.exit(f"ElevenLabs avviste kallet {url.split('/v1')[1].split('?')[0]} ({e.code}): {melding}\n"
                     "Sjekk at nøkkelen er riktig kopiert og har tilgang til «Voices» (lese) og «Text to Speech».")
    # 1) finnes den allerede i kontoen?
    for v in hent("https://api.elevenlabs.io/v1/voices").get("voices", []):
        if v.get("name", "").lower().startswith(navn.lower()):
            print(f"Bruker stemmen «{v['name']}» fra kontoen din.")
            return v["voice_id"]
    # 2) søk i biblioteket (norsk, mann)
    q = urllib.parse.urlencode({"search": navn, "language": "no", "gender": "male", "page_size": 20})
    treff = hent("https://api.elevenlabs.io/v1/shared-voices?" + q).get("voices", [])
    treff = [v for v in treff if v.get("name", "").lower().startswith(navn.lower())] or treff
    if not treff:
        sys.exit(f"Fant ingen norsk mannsstemme som heter «{navn}». Prøv --stemme Oyvind, eller lim inn en Voice ID.")
    v = treff[0]
    print(f"Fant «{v['name']}» i biblioteket. Legger den til i kontoen din …")
    ny = hent(f"https://api.elevenlabs.io/v1/voices/add/{v['public_owner_id']}/{v['voice_id']}", "POST",
              json.dumps({"new_name": v["name"]}).encode())
    return ny.get("voice_id", v["voice_id"])


def lag_mp3(tekst, stemme, nøkkel):
    data = json.dumps({"text": tekst, "model_id": MODELL,
                       "language_code": "no", "voice_settings": INNSTILLINGER}).encode()
    req = urllib.request.Request(API.format(stemme=stemme), data=data, method="POST",
                                 headers={"xi-api-key": nøkkel, "Content-Type": "application/json",
                                          "Accept": "audio/mpeg"})
    for forsøk in range(4):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            melding = e.read().decode(errors="ignore")[:300]
            if e.code in (429, 500, 502, 503) and forsøk < 3:
                time.sleep(5 * (forsøk + 1))
                continue
            if "language_code" in melding:  # eldre modeller godtar ikke language_code
                data2 = json.loads(data)
                data2.pop("language_code", None)
                req.data = json.dumps(data2).encode()
                continue
            sys.exit(f"Feil fra ElevenLabs ({e.code}): {melding}")


def main():
    ap = argparse.ArgumentParser(description="Lag bestefar-lyd for Kjentmann-kartlag")
    ap.add_argument("geojson")
    ap.add_argument("--stemme", default="Helge", help="Stemmenavn i ElevenLabs-biblioteket eller en Voice ID (standard: Helge)")
    ap.add_argument("--test", help="lag lyd bare for dette punktet (id, f.eks. t1-03)")
    ap.add_argument("--mappe", default="lyd", help="mappe for MP3, relativt til GeoJSON-fila")
    ap.add_argument("--nettsti", help="sti appen bruker til lydfilene (standard = --mappe). For nettappen: --mappe ../lyd --nettsti lyd")
    ap.add_argument("--sjekk", action="store_true", help="bare tell tegn, lag ingen lyd")
    a = ap.parse_args()
    stemmenavn = a.stemme  # brukes i hash, så samme navn gir samme filer neste gang

    kilde = Path(a.geojson)
    fc = json.loads(kilde.read_text(encoding="utf-8"))
    mappe = kilde.parent / a.mappe
    mappe.mkdir(exist_ok=True)
    hfil = mappe / ".hasher.json"
    hasher = json.loads(hfil.read_text()) if hfil.exists() else {}

    jobber = list(alle_tekster(fc))
    if a.test:
        jobber = [j for j in jobber if j[1].startswith(a.test + ".") or j[1].startswith(a.test + "_")]
        if not jobber:
            sys.exit(f"Fant ikke punktet {a.test}.")
    nye = [(n, fn, t) for n, fn, t in jobber
           if hasher.get(fn) != hashlib.sha1((stemmenavn + t).encode()).hexdigest()
           or not (mappe / fn).exists()]
    tegn = sum(len(t) for _, _, t in nye)
    print(f"{len(jobber)} lydklipp i laget, {len(nye)} må lages ({tegn} tegn).")
    if a.sjekk:
        return

    nøkkel = os.environ.get("ELEVENLABS_API_KEY")
    if not nøkkel:
        sys.exit("Sett miljøvariabelen ELEVENLABS_API_KEY først (se toppen av skriptet).")
    a.stemme = finn_stemme(a.stemme, nøkkel)

    for i, (node, fn, tekst) in enumerate(nye, 1):
        print(f"[{i}/{len(nye)}] {fn}: {tekst[:60]}…")
        (mappe / fn).write_bytes(lag_mp3(tekst, a.stemme, nøkkel))
        hasher[fn] = hashlib.sha1((stemmenavn + tekst).encode()).hexdigest()
        hfil.write_text(json.dumps(hasher, indent=1))

    if a.test:
        print(f"Testfilene ligger i {mappe}. Lytt på dem før du lager resten.")
        return
    for node, fn, _ in jobber:
        node["lyd"] = f"{a.nettsti or a.mappe}/{fn}"
    kilde.write_text(json.dumps(fc, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Ferdig. Lydfilene ligger i {mappe}, og {kilde.name} peker nå på dem.")
    print("I appen: ☰ → «Lydfiler» → velg alle MP3-filene, og importer den oppdaterte GeoJSON-fila.")


if __name__ == "__main__":
    main()
