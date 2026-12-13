#!/usr/bin/env python3
"""Lager lag/km_forklaring.json: korte forklaringer (norsk/engelsk) for hver kulturminnetype og vernestatus.
Lydfiler lages av lag_lyd.py (feltene lyd / lyd_en fylles inn der)."""
import json, re, sys
from pathlib import Path

ART = {
 "Funnsted": ("Et funnsted er et sted der noen har funnet en gjenstand fra gammel tid, for eksempel en steinøks, en pilspiss eller en bit flint. Ofte dukket den opp under pløying eller grøfting, og ble levert til museet.",
              "A find spot is where someone found an object from long ago, such as a stone axe, an arrowhead or a piece of flint. Often it turned up while ploughing or digging a ditch, and was handed in to the museum."),
 "Gravfelt": ("Et gravfelt er et sted med flere graver samlet, ofte gravhauger eller steinrøyser. Folk i bronsealder og jernalder la gjerne gravene på høyder og langs gamle veier, godt synlige fra gårdene.",
              "A burial ground is a place with several graves together, often mounds or cairns. People in the Bronze and Iron Ages liked to place their graves on high ground and along old roads, easy to see from the farms."),
 "Bosetning/aktivitetsområde": ("Her har folk bodd eller arbeidet for lenge siden. Arkeologene har funnet spor i bakken, som stolpehull, ildsteder, kokegroper eller avfall fra steinredskaper.",
              "People lived or worked here long ago. Archaeologists have found traces in the ground, such as post holes, hearths, cooking pits or waste from making stone tools."),
 "Gravminne": ("Et gravminne er én enkelt grav, som oftest en gravhaug eller en steinrøys. Under ligger det gjerne en grav fra jernalderen eller bronsealderen.",
              "This is a single grave, most often a mound or a cairn. Underneath there is usually a burial from the Iron Age or the Bronze Age."),
 "Kokegroplokalitet": ("En kokegrop er en grop der folk varmet steiner i bålet og kokte eller stekte mat med dem. I dag ses kokegropene mest som svart jord og skjørbrent stein, og mange er fra bronsealderen.",
              "A cooking pit is a hole where people heated stones in the fire and used them to boil or roast food. Today they show up mostly as black soil and fire-cracked stone, and many are from the Bronze Age."),
 "Bergkunst": ("Bergkunst er helleristninger, figurer som er hugget inn i berget. I Sør-Norge er det ofte skålgroper og skip fra bronsealderen. Ikke gå på dem, og ikke mal dem opp.",
              "Rock art means carvings cut into the bedrock. In southern Norway they are often cup marks and ships from the Bronze Age. Please do not walk on them or paint them."),
 "Gårdstun": ("Et gårdstun er husene på en gård, samlet rundt tunet: våningshus, låve, stabbur og andre uthus. Gamle tun viser hvordan folk bodde og arbeidet før i tida.",
              "A farmyard is the group of buildings on a farm, gathered round the yard: the farmhouse, barn, storehouse and other outbuildings. Old farmyards show how people lived and worked in times gone by."),
 "Boligeiendom": ("Dette er et gammelt bolighus som er registrert fordi det har verdi som kulturminne.",
              "This is an old dwelling house, registered because it has value as part of our heritage."),
 "Prestegård": ("Prestegården var gården der sognepresten bodde og drev gårdsbruk. Mange prestegårder har hørt til kirka helt fra middelalderen.",
              "The vicarage was the farm where the parish priest lived and farmed. Many vicarages have belonged to the church since the Middle Ages."),
 "Herregård/lystgård": ("En herregård eller lystgård var et fint landsted for rike byfolk, embetsmenn eller storbønder, gjerne med store hus og en flott hage.",
              "A manor or country house was a fine estate for wealthy townsfolk, officials or big farmers, often with large houses and a handsome garden."),
 "Kullfremstillingsanlegg": ("Her har det vært en kullmile eller ei kullgrop. Folk brente ved til trekull, som gikk til jernverk, gruver og smeltehytter. I dag ses stedet som en rund, flat plass eller ei grop med svart jord.",
              "There was a charcoal kiln or charcoal pit here. People burned wood into charcoal, which went to ironworks, mines and smelting works. Today the spot shows as a round, flat place or a pit with black soil."),
 "Bergverk/gruveanlegg": ("Her har det vært gruvedrift. Folk har brutt malm eller stein ut av fjellet, og det kan finnes skjerp, gruveganger eller tipphauger i nærheten.",
              "There was mining here. People broke ore or stone out of the rock, and there may be prospecting pits, mine shafts or spoil heaps nearby."),
 "Steinbrudd": ("Et steinbrudd er et sted der folk har brutt løs stein fra fjellet, til bygging, til kvernsteiner eller for å lete etter malm.",
              "A quarry is a place where people broke stone out of the rock, for building, for millstones or in search of ore."),
 "Jernbaneanlegg": ("Dette er et jernbaneanlegg, for eksempel en stasjon eller en del av en gammel jernbanelinje, som er registrert som kulturminne.",
              "This is a railway site, such as a station or part of an old railway line, registered as part of our heritage."),
 "Veganlegg": ("Dette er en gammel vei. Før bilene kom, gikk ferdselen på smale kløvveier og kjerreveier mellom gårdene og over åsene.",
              "This is an old road. Before cars came, people travelled on narrow pack-horse tracks and cart roads between the farms and over the ridges."),
 "Haug/groplokalitet - ubestemt": ("Her er det hauger eller groper laget av folk, men arkeologene vet ikke sikkert hva de er. Det kan være graver, men også rydningsrøyser eller noe helt annet.",
              "There are man-made mounds or pits here, but the archaeologists are not sure what they are. They may be graves, but also clearance cairns or something else entirely."),
 "Kirkested": ("Et kirkested er stedet der det står eller har stått en kirke. Gamle kirkesteder og kirkegårder er fredet.",
              "A church site is a place where a church stands or once stood. Old church sites and churchyards are protected by law."),
 "Røysfelt": ("Et røysfelt er et område med mange steinrøyser. Noen er graver, andre er stein som er ryddet bort fra åkrene.",
              "A cairn field is an area with many stone heaps. Some are graves, others are stones cleared from the fields."),
 "Dyrkingsspor": ("Her finnes spor etter gammelt åkerbruk, som åkerreiner, rydningsrøyser eller pløyespor i bakken.",
              "Here are traces of old farming, such as field banks, clearance cairns or plough marks in the ground."),
 "Forsvarsanlegg": ("Dette er en bygdeborg, et forsvarsanlegg på en bratt kolle. Folk bygde steinmurer der kollen var lettest å komme opp. Bygdeborgene er gjerne fra jernalderen, og var tilfluktssteder i urolige tider.",
              "This is a hillfort, a defence on a steep knoll. People built stone walls where the knoll was easiest to climb. Hillforts are usually from the Iron Age, and served as refuges in troubled times."),
 "Grøntområder": ("Dette er en gammel hage eller et grøntanlegg som er registrert som kulturminne.",
              "This is an old garden or green space, registered as part of our heritage."),
 "Rydningsrøyslokalitet": ("Her ligger rydningsrøyser, steinhauger som bøndene bygde når de ryddet steinen bort fra jorda for å dyrke den.",
              "Here are clearance cairns, heaps of stone the farmers built when they cleared the land to grow crops."),
 "Annen bygningslokalitet": ("Dette er en bygning eller et anlegg som er registrert som kulturminne.",
              "This is a building or site registered as part of our heritage."),
 "Tradisjonslokalitet": ("Et tradisjonssted er et sted der det finnes en muntlig tradisjon, et sagn eller en fortelling som folk har ført videre.",
              "A tradition site is a place linked to an oral tradition, a legend or a story that people have passed on."),
 "Annen arkeologisk lokalitet": ("Her er det funnet spor etter folk i gammel tid, men de passer ikke inn i noen av de vanlige gruppene.",
              "Traces of people from long ago have been found here, but they do not fit any of the usual groups."),
 "Undervisningsanlegg": ("Dette er en gammel skole eller et annet sted der det har vært undervisning.",
              "This is an old school or another place where teaching took place."),
 "Historisk arkeologisk lokalitet": ("Dette er et arkeologisk kulturminne fra nyere tid, etter middelalderen, for eksempel et gammelt anlegg som bare er synlig i terrenget.",
              "This is an archaeological site from more recent times, after the Middle Ages, for example an old structure that can only be seen in the terrain."),
 "Byanlegg": ("Dette er en del av et eldre bymiljø som er registrert som kulturminne.",
              "This is part of an older town environment, registered as part of our heritage."),
 "Kulturinstitusjoner/forsamlingshus": ("Dette er et gammelt forsamlingshus eller et annet sted der folk har samlet seg.",
              "This is an old meeting hall or another place where people gathered."),
 "Jernvinneanlegg": ("Her har folk laget jern av myrmalm. Malmen ble smeltet i små ovner, og det som er igjen i dag, er slagg og trekull i bakken.",
              "People made iron from bog ore here. The ore was smelted in small furnaces, and what is left today is slag and charcoal in the ground."),
 "Innskrift/ristning": ("Her er det merker eller figurer i berget. Noen ristninger er laget av mennesker, mens andre er naturens egne former som folk har trodd var hugget med vilje.",
              "There are marks or figures in the rock here. Some carvings are made by people, while others are nature's own shapes that folk believed were carved on purpose."),
 "Militæreanlegg": ("Dette er et militært anlegg, for eksempel en skanse eller en stilling.",
              "This is a military site, for example an earthwork or a defensive position."),

 # Lagt til 14.12.2026 da kulturminnelaget ble utvidet til alle turer (fjell, kyst, nye bygder)
 "Seter/støl": ("En seter, eller støl, var gårdens sommerbeite i utmarka. Hit flyttet budeia med kyr og geiter om sommeren, og laget smør og ost. I dag ser du ofte bare grønne voller og tufter etter buene.",
              "A summer farm, seter or støl, was the farm's summer pasture out in the hills. The dairymaid moved here with cows and goats in summer and made butter and cheese. Today you often see only green meadows and the foundations of the huts."),
 "Setervoll": ("En setervoll er den grønne, gjødslede sletta rundt ei seter. Den holder seg grønn i hundrevis av år etter at dyra er borte.",
              "A summer-farm meadow is the green, manured clearing around a summer farm. It stays green for hundreds of years after the animals have gone."),
 "Fangstlokalitet": ("Her har folk fanget dyr. Det kan være dyregraver for elg og rein, ledegjerder eller skjul for jegere med pil og bue. Mange er fra jernalder og middelalder.",
              "People caught animals here. It may be pitfall traps for elk and reindeer, guiding fences or hides for hunters with bow and arrow. Many date from the Iron Age and the Middle Ages."),
 "Husmannsplass": ("En husmannsplass var et lite bruk under en gård. Husmannen fikk bo der mot å arbeide for bonden. Ofte står bare grunnmurer, rydningsrøyser og noen gamle frukttrær igjen.",
              "A crofter's holding was a small plot under a farm. The crofter could live there in return for working for the farmer. Often only foundations, clearance cairns and a few old fruit trees remain."),
 "Gårdstufter": ("Her har det stått hus på en gård for lenge siden. Tuftene ses som lave voller og steinrekker der veggene sto.",
              "Houses stood here on a farm long ago. The foundations show as low banks and lines of stones where the walls stood."),
 "Bygningsruin": ("En bygningsruin er restene av et hus, gjerne murer eller grunnmur som står igjen etter at resten er borte.",
              "A building ruin is what remains of a house, usually walls or a foundation left standing after the rest is gone."),
 "Kvernhus/mølle": ("Her lå et kvernhus eller ei mølle, der bekken drev kvernsteinene som malte korn til mel.",
              "A mill house stood here, where the stream turned the millstones that ground grain into flour."),
 "Mølle/kvernhus": ("Her lå et kvernhus eller ei mølle, der bekken drev kvernsteinene som malte korn til mel.",
              "A mill house stood here, where the stream turned the millstones that ground grain into flour."),
 "Tjærebrenningsanlegg": ("Her har folk brent tjære. Fet furuved ble lagt i ei grop og brent langsomt, så tjæra rant ut i bunnen. Tjæra ble brukt på båter, takspon og ski.",
              "People burned tar here. Resinous pine wood was packed in a pit and burned slowly, so the tar ran out at the bottom. The tar was used on boats, roof shingles and skis."),
 "Hellegropslokalitet": ("Ei hellegrop er ei grop foret med steinheller, ofte brukt til å tørke korn eller malt.",
              "A slab pit is a pit lined with flat stones, often used for drying grain or malt."),
 "Utmarkskulturminner": ("Dette er spor etter hvordan folk brukte utmarka, for eksempel slått, beite, kullbrenning eller jakt.",
              "These are traces of how people used the outlying land, such as haymaking, grazing, charcoal burning or hunting."),
 "Minnesmerke": ("Dette er et minnesmerke, satt opp for å minnes en person eller noe som skjedde her.",
              "This is a memorial, put up to remember a person or something that happened here."),
 "Kraftverk": ("Dette er et kraftverk eller en del av et, registrert fordi det forteller om hvordan vannkraften bygde landet.",
              "This is a power station or part of one, registered because it tells how hydropower built the country."),
 "Sagbruk": ("Her lå et sagbruk, der vannkraft drev sagblad som skar tømmer til plank og bord.",
              "A sawmill stood here, where water power drove the blades that cut logs into planks and boards."),
 "Dam/demningsanlegg": ("Her er det bygd en dam for å holde på vannet, til fløting, kvern, sag eller kraftverk.",
              "A dam was built here to hold back the water, for timber floating, a mill, a sawmill or a power station."),
 "Vandrerute": ("Dette er en gammel ferdselsvei til fots, der folk har gått i generasjoner.",
              "This is an old footpath, where people have walked for generations."),
 "Gjerde/innhegning": ("Her er det rester av et gjerde eller en innhegning, gjerne steingarder som holdt dyra inne eller ute.",
              "Here are the remains of a fence or enclosure, often stone walls that kept animals in or out."),
 "Brønn/kilde/vannpost": ("Her var det en brønn eller ei kilde der folk hentet vann.",
              "There was a well or a spring here where people fetched water."),
 "Bautasteinslokalitet": ("En bautastein er en høy, reist stein, ofte satt opp ved graver i jernalderen.",
              "A standing stone is a tall stone set upright, often raised by graves in the Iron Age."),
 "Haug": ("Dette er en haug som kan være menneskeskapt, kanskje en gravhaug.",
              "This is a mound that may be man-made, perhaps a burial mound."),
 "Krigsminnelokalitet": ("Dette stedet er knyttet til krig, for eksempel andre verdenskrig. Det er registrert for å minne oss om det som skjedde.",
              "This place is linked to war, for example the Second World War. It is registered to remind us of what happened."),
 "Husmannsplass": ("En husmannsplass var et lite bruk under en gård. Husmannen fikk bo der mot å arbeide for bonden. Ofte står bare grunnmurer, rydningsrøyser og noen gamle frukttrær igjen.",
              "A crofter's holding was a small plot under a farm. The crofter could live there in return for working for the farmer. Often only foundations, clearance cairns and a few old fruit trees remain."),
}
VERN = {
 "Automatisk fredet": ("Automatisk fredet betyr at kulturminnet er beskyttet av loven fordi det er så gammelt. Alt fra før 1537 er fredet, og ingen får grave i det, flytte det eller skade det.",
              "Automatically protected means the site is protected by law because it is so old. Everything from before 1537 is protected, and no one may dig in it, move it or damage it."),
 "Vedtaksfredet": ("Vedtaksfredet betyr at staten har gjort et eget vedtak om å frede kulturminnet, fordi det er særlig verdifullt.",
              "Protected by decision means the state has made a special decision to protect this site, because it is especially valuable."),
 "Forskriftsfredet": ("Forskriftsfredet betyr at kulturminnet er fredet gjennom en egen forskrift, ofte fordi det har vært eid av staten.",
              "Protected by regulation means the site is protected through a special regulation, often because it has been owned by the state."),
 "Uavklart vernestatus": ("Uavklart vernestatus betyr at det ikke er avgjort om kulturminnet er fredet. For løse funn er det gjerne bare stedet der gjenstanden ble funnet.",
              "Unclear protection status means it has not been decided whether the site is protected. For loose finds, it is often just the spot where the object was found."),
 "Uten vern": ("Uten vern betyr at kulturminnet er registrert, men ikke fredet. Det har likevel verdi og fortjener respekt.",
              "Not protected means the site is registered but not protected by law. It still has value and deserves respect."),
 "Fjernet (automatisk fredet)": ("Fjernet betyr at kulturminnet var fredet, men er gravd ut av arkeologer, ofte før det ble bygd vei eller hus. Det som ble funnet, er tatt vare på.",
              "Removed means the site was protected, but archaeologists have excavated it, often before a road or houses were built. What they found has been kept."),
 "Statlig listeført": ("Statlig listeført betyr at bygningen står på statens liste over verneverdige eiendommer.",
              "State listed means the building is on the state's list of properties worth preserving."),
 "Fredning opphevet": ("Fredning opphevet betyr at kulturminnet ikke lenger er fredet.",
              "Protection lifted means the site is no longer protected."),
 "Listeført kirke": ("Listeført kirke betyr at kirka står på Riksantikvarens liste over verneverdige kirker.",
              "Listed church means the church is on the national list of churches worth preserving."),
}

def slug(s):
    s = s.lower().replace("å", "a").replace("ø", "o").replace("æ", "ae")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

def main(ut):
    ut = Path(ut)
    gammel = {e["id"]: e for e in json.loads(ut.read_text(encoding="utf-8"))} if ut.exists() else {}
    liste = []
    for typ, tabell in (("art", ART), ("vern", VERN)):
        for navn, (no, en) in tabell.items():
            eid = f"km-{typ}-{slug(navn)}"
            e = {"id": eid, "type": typ, "navn": navn, "intro": no, "intro_en": en}
            g = gammel.get(eid, {})
            for k in ("lyd", "lyd_en"):   # behold lydkoblinger fra forrige kjøring
                if k in g: e[k] = g[k]
            liste.append(e)
    ut.write_text(json.dumps(liste, ensure_ascii=False, indent=1), encoding="utf-8")
    print(len(liste), "forklaringer →", ut)

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "kjentmann/lag/km_forklaring.json")
