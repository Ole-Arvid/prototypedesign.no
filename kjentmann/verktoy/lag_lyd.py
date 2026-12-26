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
  python lag_lyd.py kjentmann_tur1_blafjell.geojson --sprak en           (engelsk versjon, feltet lyd_en)

NETTAPPEN (prototypedesign.no/kjentmann):
  python lag_lyd.py kjentmann/turer/tur1.geojson --mappe ../lyd --nettsti lyd
  Last så opp kjentmann/lyd/ og den oppdaterte turer/tur1.geojson til GitHub.

STEMME: Standard er George (JBFqnCBsd6RMkjVDRZzb), en av ElevenLabs' egne stemmer som virker på gratisplanen.
Biblioteksstemmer som Helge krever betalt plan. Vil du prøve en annen:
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

API = "https://api.elevenlabs.io/v1/text-to-speech/{stemme}?output_format=mp3_44100_64"
MODELL = "eleven_multilingual_v2"
# Rolig, varm bestefar: litt lav fart og god stabilitet
INNSTILLINGER = {"stability": 0.55, "similarity_boost": 0.8, "style": 0.25,
                 "use_speaker_boost": True, "speed": 0.9}


def alle_tekster(fc, sprak="no"):
    """Gir (node, filnavn, tekst) for intro og hvert menyvalg, rekursivt.
    sprak="en" bruker feltene intro_en / tittel_en / tekst_en og legger filene i undermappa en/."""
    suf = "" if sprak == "no" else "_" + sprak
    pre = "" if sprak == "no" else sprak + "/"
    # index.json (liste over turer) gir lyd til «Om turen»; ellers et GeoJSON-lag
    om = isinstance(fc, list)
    for f in (fc if om else fc["features"]):
        p = f if om else f["properties"]
        pid = ("om-" if om else "") + p["id"]
        if om and "start" not in p:          # andre lister (f.eks. km_forklaring.json): bare introen
            pid = p["id"]
            if p.get("intro" + suf):
                yield p, f"{pre}{pid}.mp3", p["intro" + suf]
        elif om and p.get("intro" + suf):
            start = p.get("start" + suf) or p.get("start", "")
            yield p, f"{pre}{pid}.mp3", f"{p['intro' + suf]} Start: {start}."
        elif p.get("intro" + suf):
            yield p, f"{pre}{pid}.mp3", p["intro" + suf]

        def gå(meny, sti):
            for i, m in enumerate(meny or [], 1):
                nsti = sti + [str(i)]
                if m.get("tittel" + suf) and not m.get("lenke"):
                    yield m, f"{pre}{pid}_{'_'.join(nsti)}.mp3", f"{m['tittel' + suf]}. {m.get('tekst' + suf, '')}"
                yield from gå(m.get("meny"), nsti)

        yield from gå(p.get("meny"), [])


class TomForTegn(Exception):
    pass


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


def lag_mp3(tekst, stemme, nøkkel, sprak="no", modell=MODELL):
    data = json.dumps({"text": tekst, "model_id": modell,
                       "language_code": sprak, "voice_settings": INNSTILLINGER}).encode()
    req = urllib.request.Request(API.format(stemme=stemme), data=data, method="POST",
                                 headers={"xi-api-key": nøkkel, "Content-Type": "application/json",
                                          "Accept": "audio/mpeg"})
    for forsøk in range(4):
        try:
            with urllib.request.urlopen(req, timeout=480) as r:
                return r.read()
        except (TimeoutError, ConnectionError) as e:
            if forsøk < 3:
                print(f"  tidsavbrudd ({e}), prøver igjen …"); time.sleep(10); continue
            raise
        except urllib.error.HTTPError as e:
            melding = e.read().decode(errors="ignore")[:300]
            if e.code in (429, 500, 502, 503) and forsøk < 3:
                time.sleep(5 * (forsøk + 1))
                continue
            if e.code in (400, 422) and forsøk < 3:
                data2 = json.loads(req.data)
                if "language_code" in data2 and "language" in melding:  # noen modeller godtar ikke language_code
                    data2.pop("language_code", None); req.data = json.dumps(data2).encode(); continue
                if "voice_settings" in data2 and ("setting" in melding or "speed" in melding or "style" in melding):
                    data2.pop("voice_settings", None); req.data = json.dumps(data2).encode(); continue
            if e.code in (401, 402) and ("quota" in melding or "credits" in melding or "character" in melding):
                raise TomForTegn(melding)
            sys.exit(f"Feil fra ElevenLabs ({e.code}): {melding}")
        except urllib.error.URLError as e:
            if forsøk < 3:
                print(f"  nettfeil ({e}), prøver igjen …"); time.sleep(10); continue
            raise


def main():
    ap = argparse.ArgumentParser(description="Lag bestefar-lyd for Kjentmann-kartlag")
    ap.add_argument("geojson")
    ap.add_argument("--stemme", default="JBFqnCBsd6RMkjVDRZzb",
                    help="Voice ID eller stemmenavn (standard: George, en av ElevenLabs' egne stemmer – virker på gratisplanen)")
    ap.add_argument("--modell", default=MODELL, help="ElevenLabs-modell (standard eleven_multilingual_v2; eleven_v4 er bedre på norsk)")
    ap.add_argument("--sprak", default="no", choices=["no", "en"], help="no = norsk (feltet lyd), en = engelsk (feltet lyd_en)")
    ap.add_argument("--test", help="lag lyd bare for dette punktet (id, f.eks. t1-03)")
    ap.add_argument("--mappe", default="lyd", help="mappe for MP3, relativt til GeoJSON-fila")
    ap.add_argument("--nettsti", help="sti appen bruker til lydfilene (standard = --mappe). For nettappen: --mappe ../lyd --nettsti lyd")
    ap.add_argument("--sjekk", action="store_true", help="bare tell tegn, lag ingen lyd")
    a = ap.parse_args()
    stemmenavn = a.stemme + ("" if a.modell == MODELL else "|" + a.modell)  # brukes i hash, så samme navn gir samme filer neste gang

    kilde = Path(a.geojson)
    fc = json.loads(kilde.read_text(encoding="utf-8"))
    mappe = kilde.parent / a.mappe
    mappe.mkdir(exist_ok=True)
    hfil = mappe / ".hasher.json"
    hasher = json.loads(hfil.read_text()) if hfil.exists() else {}

    jobber = list(alle_tekster(fc, a.sprak))
    (mappe / "en").mkdir(exist_ok=True)
    if a.test:
        jobber = [j for j in jobber if j[1].startswith(a.test + ".") or j[1].startswith(a.test + "_")]
        if not jobber:
            sys.exit(f"Fant ikke punktet {a.test}.")
    nye = [(n, fn, t) for n, fn, t in jobber
           if hasher.get(fn) != hashlib.sha1((stemmenavn + t).encode()).hexdigest()
           or not (mappe / fn).exists()]
    # Gjenbruk: finnes det alt et klipp med nøyaktig samme stemme + tekst (f.eks. en kort
    # variant av en tur som deler poster med den lange), kopieres fila i stedet for å betale på nytt.
    fra_hash = {h: f for f, h in hasher.items() if (mappe / f).exists()}
    rest, kopier = [], []
    for n, fn, t in nye:
        h = hashlib.sha1((stemmenavn + t).encode()).hexdigest()
        if not a.sjekk and h in fra_hash and fra_hash[h] != fn:
            kopier.append((fn, fra_hash[h], h))
        else:
            rest.append((n, fn, t))
    # Les alle kildene før noe skrives. Når et menyvalg settes inn eller flyttes, er kilden til én kopi
    # selv målet for en annen. Før ble kilden lest etter at den var skrevet over, og flere menyvalg
    # fikk samme klipp (funnet av master 26.12.2026 i tur 2, 6 og 13).
    innhold = {k: (mappe / k).read_bytes() for _, k, _ in kopier}
    for fn, k, h in kopier:
        (mappe / fn).parent.mkdir(parents=True, exist_ok=True)
        (mappe / fn).write_bytes(innhold[k])
        hasher[fn] = h
        print(f"Gjenbrukt {k} → {fn}")
    if kopier:
        hfil.write_text(json.dumps(hasher, indent=1))
    nye = rest
    tegn = sum(len(t) for _, _, t in nye)
    print(f"{len(jobber)} lydklipp i laget, {len(nye)} må lages ({tegn} tegn).")
    if a.sjekk:
        return

    nøkkel = os.environ.get("ELEVENLABS_API_KEY")
    if not nøkkel:
        sys.exit("Sett miljøvariabelen ELEVENLABS_API_KEY først (se toppen av skriptet).")
    a.stemme = finn_stemme(a.stemme, nøkkel)

    tom = False
    for i, (node, fn, tekst) in enumerate(nye, 1):
        print(f"[{i}/{len(nye)}] {fn}: {tekst[:60]}…")
        try:
            lyd = lag_mp3(tekst, a.stemme, nøkkel, a.sprak, a.modell)
        except TomForTegn as e:
            print(f"\nElevenLabs-kvoten er brukt opp ({e}).\n"
                  f"{i - 1} av {len(nye)} klipp ble laget. Kjør igjen når kvoten er fornyet – ferdige klipp hoppes over.")
            tom = True
            break
        (mappe / fn).write_bytes(lyd)
        hasher[fn] = hashlib.sha1((stemmenavn + tekst).encode()).hexdigest()
        hfil.write_text(json.dumps(hasher, indent=1))

    if a.test:
        print(f"Testfilene ligger i {mappe}. Lytt på dem før du lager resten.")
        return
    felt = "lyd" if a.sprak == "no" else "lyd_" + a.sprak
    klar = 0
    for node, fn, _ in jobber:
        if (mappe / fn).exists():   # bare klipp som finnes – resten leses av telefonens stemme
            node[felt] = f"{a.nettsti or a.mappe}/{fn}"
            klar += 1
    kilde.write_text(json.dumps(fc, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{'Delvis ferdig' if tom else 'Ferdig'}: {klar} av {len(jobber)} klipp ({a.sprak}) er koblet til {kilde.name}.")
    print("I appen: ☰ → «Lydfiler» → velg alle MP3-filene, og importer den oppdaterte GeoJSON-fila.")


if __name__ == "__main__":
    main()
