#!/usr/bin/env python3
"""Lager A5-skilt med QR-kode for Kjentmann-turer, i samme stil som de eksisterende skiltene.
Tekstene hentes fra turer/index.json (navn, kort, kilder).

Bruk:  python3 verktoy/lag_skilt.py tur12            (ett skilt)
       python3 verktoy/lag_skilt.py tur3 tur12       (flere)
       python3 verktoy/lag_skilt.py --merknad tur12 "Tekst nederst"
Skiltet lagres som skilt/Kjentmann-skilt-<tur>.pdf. Krever reportlab og qrcode.
"""
import json, sys, pathlib
import qrcode
from reportlab.lib.pagesizes import A5
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit

ROT = pathlib.Path(__file__).resolve().parent.parent
FONT = "/usr/share/fonts/truetype/dejavu/"
pdfmetrics.registerFont(TTFont("DV", FONT + "DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("DVB", FONT + "DejaVuSans-Bold.ttf"))
GRONN = (0.0863, 0.1882, 0.1686)
PAPIR = (0.9647, 0.9569, 0.9333)
GULL = (0.9098, 0.6392, 0.2392)
MORK = (0x1d / 255, 0x26 / 255, 0x23 / 255)
GRA = (0x4b / 255, 0x53 / 255, 0x4e / 255)
URL = "https://prototypedesign.no/kjentmann/?tur="


def tekst(c, txt, x, y, font, size, farge, bredde):
    c.setFillColorRGB(*farge); c.setFont(font, size)
    for linje in simpleSplit(txt, font, size, bredde):
        c.drawString(x, y, linje); y -= size * 1.15
    return y


def lag(tur, merknad=""):
    W, H = A5
    ut = ROT / "skilt" / f"Kjentmann-skilt-{tur['id']}.pdf"
    c = canvas.Canvas(str(ut), pagesize=A5)
    c.setTitle(f"Kjentmann – {tur['navn']}")
    c.setFillColorRGB(*PAPIR); c.rect(0, 0, W, H, stroke=0, fill=1)
    c.setFillColorRGB(*GRONN); c.rect(0, H - 96.75, W, 96.75, stroke=0, fill=1)
    c.setFillColorRGB(1, 1, 1); c.setFont("DVB", 30); c.drawString(28.3, H - 55, "Kjentmann")
    c.setFont("DV", 12); c.drawString(28.3, H - 76, "Lokalhistorie langs stien – fortalt av en gammel kjentmann")
    y = tekst(c, tur["navn"], 28.3, H - 135, "DVB", 19, MORK, W - 56)
    tekst(c, tur["kort"], 28.3, y - 4, "DV", 10.5, GRA, W - 56)
    # QR i hvit ramme med gullkant
    bx, by, bs = 111.4, H - 376.9, 196.5
    c.setFillColorRGB(1, 1, 1); c.setStrokeColorRGB(*GULL); c.setLineWidth(2)
    c.roundRect(bx, by, bs, bs, 10, stroke=1, fill=1)
    q = qrcode.QRCode(border=0, error_correction=qrcode.constants.ERROR_CORRECT_M)
    q.add_data(URL + tur["id"]); q.make(fit=True)
    m = q.get_matrix(); n = len(m); s = 142.4 / n; qx, qy = bx + (bs - 142.4) / 2, by + (bs - 142.4) / 2
    c.setFillColorRGB(0, 0, 0)
    for r, rad in enumerate(m):
        for k, v in enumerate(rad):
            if v: c.rect(qx + k * s, qy + (n - 1 - r) * s, s + .05, s + .05, stroke=0, fill=1)
    c.setFillColorRGB(*MORK); c.setFont("DVB", 12); c.drawCentredString(W / 2, H - 396, "Skann med kameraet på mobilen")
    c.setFillColorRGB(0x16 / 255, 0x30 / 255, 0x2b / 255); c.setFont("DVB", 11); c.drawCentredString(W / 2, H - 412, "prototypedesign.no/kjentmann")
    y = H - 440
    for linje in ["1. Trykk «Last ned turen» (ca. 10–20 MB). Dårlig dekning? Last ned hjemme.",
                  "2. Trykk «Følg meg». Mobilen vibrerer når du nærmer deg et sted.",
                  "3. Trykk på prikken, lytt, og velg selv hva du vil høre mer om."]:
        y = tekst(c, linje, 37, y, "DV", 11, MORK, W - 74) - 3
    fot = "Kart © Kartverket. Kilder: " + tur.get("kilder", "") + (" " + merknad if merknad else "")
    linjer = simpleSplit(fot, "DV", 8, W - 56)
    yy = 24 + 9.75 * (len(linjer) - 1)
    tekst(c, fot, 28.3, yy, "DV", 8, GRA, W - 56)
    c.showPage(); c.save()
    return ut


if __name__ == "__main__":
    args = sys.argv[1:]; merk = {}
    if args and args[0] == "--merknad":
        merk[args[1]] = args[2]; args = args[3:] or [args[1]]
    turer = {t["id"]: t for t in json.loads((ROT / "turer" / "index.json").read_text())}
    for a in args:
        print("Laget", lag(turer[a], merk.get(a, "")))
