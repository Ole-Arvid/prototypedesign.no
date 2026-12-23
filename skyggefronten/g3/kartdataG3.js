/* Skyggefronten · Grenland 3 «Parolen» · Skien og Gjerpen, mai 1944. Samme brett som Grenland 1.
   Stedene står på sine virkelige plasser på «Kart over Skien» 1900 (Kartverket, Bratsberg amt nr 29).
   Bykjernen er forstørret (kartet er strukket mot sentrum) så navnene får plass. Gjerpen og Skien stasjon ligger nord for bykjernen. */
window.KART={"nodes":{
"KLO":{"n":"Klosterøya","x":856,"y":1065,"z":"y","m":"Start: Trykkeren · Fabrikkgutten (1922)"},
"DAM":{"n":"Damfoss sluse","x":834,"y":986,"z":"g","m":"Kanalen"},
"LUN":{"n":"Lundetangen","x":479,"y":852,"z":"g","m":"Start: Lytteren · Bryggerigutten (1921)"},
"SOL":{"n":"Vestsiden (Solum)","x":260,"y":898,"z":"g","m":"Mulig trygt hus"},
"BRE":{"n":"Brekkeparken","x":1324,"y":684,"z":"g","m":"Mulig trygt hus"},
"KIR":{"n":"Skien kirke","x":751,"y":439,"z":"g","m":"Presten"},
"HOY":{"n":"Høyers Hotel","x":1120,"y":781,"lx":34,"z":"y","m":"Start: Redaktøren"},
"TOR":{"n":"Torget","x":804,"y":681,"z":"y","m":"Start: Kontaktmannen · Fru Halvorsens kiosk"},
"RAD":{"n":"Rådhuset","x":1060,"y":704,"z":"r","m":"NS-ordføreren"},
"POL":{"n":"Politikammeret","x":951,"y":620,"z":"r","m":"Radioene lagres her · peilebilen starter"},
"FES":{"n":"Festiviteten","x":810,"y":516,"z":"r","m":"Hirden"},
"TEL":{"n":"Telegrafen","x":1104,"y":562,"z":"y","m":"Start: Telefondamen"},
"KAP":{"n":"Kapitelberget","x":1505,"y":1032,"z":"g","m":"Mulig trygt hus"},
"GJE":{"n":"Gjerpen","x":1095,"y":85,"z":"g","m":"Gårdsgutten (1923)"},
"STA":{"n":"Skien stasjon","x":845,"y":178,"z":"y","m":"Start: Kureren"},
"SNI":{"n":"Snipetorp","x":1402,"y":851,"z":"g","m":"Mulig trygt hus"},
"BRG":{"n":"Bryggevannet","x":1048,"y":957,"z":"g","m":""},
"FAL":{"n":"Falkum","x":95,"y":602,"z":"g","m":""}},
"leirer":[{"n": "Luksefjell", "km": 17, "x": 985, "y": 200, "a": -69, "s": "Lille-Økter og Henningsdalen"}, {"n": "Siljan", "km": 11, "x": 1515, "y": 379, "a": -23}, {"n": "Skifjell", "km": 6, "x": 1515, "y": 690, "a": 6}, {"n": "Melum", "km": 11, "x": 78, "y": 380, "a": -173}, {"n": "Kilebygda", "km": 14, "x": 78, "y": 990, "a": 166}, {"n": "Bamble", "km": 22, "x": 470, "y": 990, "a": 128, "u": true}],
"vitner":{"LUN":"g21","KLO":"g22","GJE":"g23"},
"drops":["KLO","BRE","KAP","LUN","SOL","SNI","FAL"],
"gate":[["KIR","FES"],["KIR","STA"],["KIR","FAL"],["FES","TOR"],["FES","POL"],["TOR","POL"],["TOR","RAD"],["POL","TEL"],["POL","RAD"],["RAD","HOY"],["TEL","HOY"],["TEL","BRE"],["HOY","SNI"],["BRE","SNI"],["STA","GJE"],["SNI","KAP"],["HOY","BRG"],["BRG","KAP"],["TOR","LUN"],["LUN","SOL"],["LUN","FAL"],["DAM","KLO"],["SOL","FAL"],["STA","TEL"]],
"trikk":[["GJE","BRE"],["BRE","TEL"],["TEL","POL"],["POL","TOR"],["TOR","LUN"],["LUN","SOL"]],
"elv":[["DAM","KLO"],["DAM","LUN"],["DAM","BRG"],["KLO","SOL"],["KLO","KAP"]],
"bak":[["KIR","POL"],["TEL","RAD"],["HOY","BRE"],["SNI","BRG"],["FES","LUN"],["TOR","HOY"]]};
