/* Skyggefronten · felles effekter for TV-sidene: kartlag, mørklegging, kontrollstempler, rutespor, BBC-ticker og lyd */
(function(){
const EP=window.FX_EP||'ep1', BASE=window.FX_BASE||'', KART=window.FX_KART||EP;
const LAG=[
 {k:'de',n:'Tysk 1944',kilde:'Kart: Umgebungskarte von Oslo 1:25 000 (Generalstab des Heeres, 1940–44), UC Berkeley Library'+(EP==='ep3'?' · østover: Kartverket, historisk amtskart':'')},
 {k:'no',n:'Norsk',kilde:EP==='ep3'?'Kart: Kartverket (Norwegian Mapping Authority), historisk amtskart':'Kart: Kartverket (Norwegian Mapping Authority), Kristiania amt nr 106: Kart over Oslo, Sigurd Bjerkelund, 1938 (CC BY 4.0)'},
 {k:'lidar',n:'LiDAR',kilde:'Terreng: Kartverket, Nasjonal detaljert høydemodell (dagens terreng og bygninger), CC BY 4.0'},
 {k:'skjema',n:'Brett',kilde:''}];
/* Grenland: norsk historisk kart + LiDAR (tysk kart over Skien er ikke funnet digitalt ennå) */
if(/^g\d/.test(EP)){LAG.splice(0,LAG.length,
 {k:'no',n:'Norsk',kilde:KART==='g1'?'Kart: Kartverket (Norwegian Mapping Authority), Bratsberg amt nr 29: Kart over Skien, 1900, 1:10 000. Bykjernen er forstørret':'Kart: Kartverket (Norwegian Mapping Authority), historiske kart WMS (georefererte gradteigskart, 1800-tallet), dreid · innfelt: Bratsberg amt nr 29, Kart over Skien 1900, og nr 22, Kart over Porsgrund 1887 (N. S. Krum)'},
 {k:'lidar',n:'LiDAR',kilde:'Terreng: Kartverket, Nasjonal detaljert høydemodell (dagens terreng og bygninger), CC BY 4.0'},
 {k:'skjema',n:'Brett',kilde:''})}
/* G1 og G3 (Skien): også kart over Skien 1905 (forsikringskart, to blad) */
if(KART==='g1'){LAG[0].n='Skien 1900';LAG.splice(1,0,{k:'1905',n:'Skien 1905',kilde:'Kart: Kartverket (Norwegian Mapping Authority), Bratsberg amt nr 32 nord og sør: Kart over Skien, 1905 (Krums Opmaalingskontor). Bykjernen er forstørret'})}
let li=/^g\d/.test(EP)?Math.max(0,LAG.findIndex(l=>l.k==='lidar')):0;/* Grenland: LiDAR er standard (lettest å lese på TV) */try{const s=localStorage.getItem('sf-lag');const i=LAG.findIndex(l=>l.k===s);if(i>=0)li=i}catch(e){}
LAG.forEach(l=>{if(l.k!=='skjema'){const im=new Image();im.src=BASE+'kart/'+KART+'_'+l.k+'.jpg'}});
const FX={};
FX.lag=()=>LAG[li].k;
FX.lagNavn=()=>LAG[li].n;
FX.nesteLag=()=>{li=(li+1)%LAG.length;try{localStorage.setItem('sf-lag',LAG[li].k)}catch(e){}};
FX.kart=()=>LAG[li].k==='skjema';
/* bakgrunn: returnerer svg-bit for valgt kartlag */
FX.bakgrunn=()=>{const l=LAG[li];if(l.k==='skjema')return'';
 return`<image href="${BASE}kart/${KART}_${l.k}.jpg" x="0" y="0" width="1600" height="1150" preserveAspectRatio="none"/><rect width="1600" height="1150" fill="#0e1318" opacity="${l.k==='lidar'?'.05':'.08'}"/>`};
/* linjer: mørk kant under når det ligger kart bak */
FX.halo=(x1,y1,x2,y2,st)=>{if(LAG[li].k==='skjema')return'';const m=/stroke-width="([\d.]+)"/.exec(st||'');const w=m?+m[1]:3;
 return`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#0a0f14" stroke-width="${w+5}" opacity=".55" stroke-linecap="round"/>`};
/* rutespor */
let spor={};try{spor=JSON.parse(localStorage.getItem('sf-spor-'+EP)||'{}')}catch(e){}
FX.nullstill=()=>{spor={};try{localStorage.removeItem('sf-spor-'+EP)}catch(e){}};
function oppdaterSpor(G){let end=false;Object.entries(G.players||{}).forEach(([id,p])=>{if(!p.pos)return;const a=spor[id]||(spor[id]=[]);if(a[a.length-1]!==p.pos){a.push(p.pos);end=true}});
 if(end)try{localStorage.setItem('sf-spor-'+EP,JSON.stringify(spor))}catch(e){}}
FX.under=(G,K)=>{if(!G.started)return'';oppdaterSpor(G);const n=K.nodes;let s='';const farger=['#e8a13a','#efe4c8','#4f97b5','#d9622b','#8fbf7a','#c98ad6'];
 Object.keys(spor).forEach((id,i)=>{const a=(spor[id]||[]).filter(k=>n[k]);if(a.length<2)return;const o=(i%3-1)*6;
  s+=`<polyline points="${a.map(k=>(n[k].x+o)+','+(n[k].y+o)).join(' ')}" fill="none" stroke="${farger[i%farger.length]}" stroke-width="4" stroke-dasharray="2 10" stroke-linecap="round" stroke-linejoin="round" opacity="${G.over?'.95':'.6'}"/>`});
 return s};
/* over: kontrollstempler, mørklegging og lyskastere */
FX.over=(G,K)=>{if(!G.started)return'';const n=K.nodes;let s='';const a=G.alarm||0;
 Object.entries(n).forEach(([k,v],i)=>{if(v.z!=='r')return;const rot=((i*37)%24)-12;
  s+=`<g transform="translate(${v.x+40} ${v.y+40}) rotate(${rot})" opacity="${Math.min(.9,.45+a*.05)}"><rect x="-62" y="-17" width="124" height="34" fill="none" stroke="#b3322a" stroke-width="4"/><text x="0" y="8" text-anchor="middle" font-family="Courier New" font-weight="bold" font-size="21" fill="#b3322a" letter-spacing="2">KONTROLLE</text></g>`});
 const r=G.round||1;const mork=Math.min(.32,.03+r*.03+(a>=5?.05:0));
 s+=`<rect width="1600" height="1150" fill="#05080b" opacity="${mork.toFixed(2)}" pointer-events="none"/>`;
 if(r>=3||a>=3){const fart=a>=5?5:9;[[300,1150],[1300,1150]].forEach(([x,y],j)=>{
  s+=`<g pointer-events="none" opacity=".1"><path d="M${x} ${y} L${x-160} 0 L${x+160} 0 Z" fill="#efe4c8"><animateTransform attributeName="transform" type="rotate" values="${j?-35:35} ${x} ${y};${j?25:-25} ${x} ${y};${j?-35:35} ${x} ${y}" dur="${fart}s" repeatCount="indefinite"/></path></g>`})}
 return s};
/* attribusjon nederst på kartet */
FX.kilde=()=>{const k=LAG[li].kilde;return k?`<text x="1590" y="1140" text-anchor="end" font-family="Georgia" font-size="15" fill="#efe4c8" opacity=".75" stroke="#0e1318" stroke-width="4" paint-order="stroke">${k.replace(/&/g,'&amp;')}</text>`:''};

/* BBC-ticker */
const MELD={ep1:['Tante Ragna har fått brev fra Bergen.','Det blir regn i morgen også.','Snømannen har mistet hatten.','Kongen er frisk og hilser hjemme.','Gutta på skauen får besøk til jul.'],
 ep2:['Toget fra Trondheim er forsinket.','Bestemor strikker grønne votter.','Lokomotivet har fått ny fyrbøter.','Det lukter kull i Lodalen.','Onkel Olav kommer ikke til middag.'],
 ep5:['Syrinene blomstrer snart.','Onkel Per har funnet flagget.','Bakeren har fått hvetemel.','Våren kommer tidlig i år.','Kirkeklokkene skal ringe i morgen.'],
 ep4:['Måkene sover på Hovedøya.','Onkel Karl har kjøpt ny garnrull.','Fyrlykten blinker tre ganger.','Det er glatt på brygga i kveld.','Sjøen er stille som speil.'],
 g2:['Fabrikken har stengt for i dag.','Fergen går ikke i natt.','Bestemor har fått nye briller.','Det blir regn over fjorden.','BBC: Amerikanske fly har angrepet Herøya.'],
 g3:['Sauene er sluppet på beite.','Onkel har kjøpt ny sag.','Bestefar går tidlig til skogs.','Det blir tørt i morgen.','BBC: De allierte har tatt Cassino.'],
 g4:['Syrinene blomstrer snart.','Onkel har funnet flagget.','Kirkeklokkene skal ringe i morgen.','Bakeren har fått hvetemel.','BBC: Krigen i Europa er over.'],
 g1:['Kirkeklokkene i Skien ringer i morgen.','Tante Ingrid har strikket ferdig.','Elva går stri etter regnet.','Bakeren har fått rugmel igjen.','Kongen hilser alle hjemme i Norge.'],
 ep3:['Liten fugl flyr over vannet.','Snøen ligger dyp på fjellet.','Losen har sko med lange snører.','Båten ligger klar ved bryggen.','Det er stille i skogen i natt.']}[EP]||[];
let tick=null;
function lagTicker(){if(tick)return;tick=document.createElement('div');tick.id='fxtick';
 tick.innerHTML='<b>BBC LONDON · SÆRMELDINGER</b><div class="fxrull"><span></span></div>';
 const css=document.createElement('style');css.textContent=`#game .ctl{flex-wrap:wrap}#fxtick{position:absolute;left:0;right:36%;bottom:0;height:2em;display:flex;align-items:center;gap:1em;background:rgba(5,8,11,.86);border-top:2px solid #8a7350;font-family:"Special Elite","Courier New",monospace;font-size:.85em;color:#efe4c8;z-index:5;padding-left:.8em;overflow:hidden;pointer-events:none}
#fxtick b{color:#e8a13a;font-weight:400;white-space:nowrap}#fxtick .fxrull{flex:1;overflow:hidden;white-space:nowrap}#fxtick span{display:inline-block;padding-left:100%;animation:fxr 55s linear infinite}@keyframes fxr{to{transform:translateX(-100%)}}
#ov .box{background:#e9dcc0!important;color:#1a1208;border:none!important;border-radius:.15em!important;box-shadow:0 0 0 .5em rgba(233,220,192,.15),0 0 3em rgba(0,0,0,.7)!important;font-family:"Special Elite","Courier New",monospace;position:relative}
#ov .box::before{content:"TELEGRAM";position:absolute;top:.5em;left:.8em;font-size:.7em;letter-spacing:.3em;color:#8a2a20;opacity:.8}
#ov .box::after{content:"";position:absolute;right:1em;bottom:.8em;width:4.5em;height:4.5em;border:3px solid rgba(179,50,42,.55);border-radius:50%;transform:rotate(-14deg)}
#ov .who{color:#8a2a20!important}#ov h2{color:#1a1208!important}#ov p{color:#2a2016}#ov .die{color:#8a2a20!important;text-shadow:none!important}`;
 document.head.appendChild(css);(document.getElementById('stage')||document.body).appendChild(tick)}
let sistMeld='';
function oppdaterTicker(G){lagTicker();tick.style.display=G.started&&!G.over?'flex':'none';
 const l=MELD.slice();if(G.cipher&&G.round>=(window.bbcRound?bbcRound():0)&&!G.solved)l.unshift('Melding til Skyggefronten: '+G.cipher);
 const t=l.join('   ·   ');if(t!==sistMeld){sistMeld=t;tick.querySelector('span').textContent=t}}

/* lyd: alt laget i nettleseren, ingen filer */
let ac=null,lyd=true;try{lyd=localStorage.getItem('sf-lyd')!=='av'}catch(e){}
FX.lydPaa=()=>lyd;FX.byttLyd=()=>{lyd=!lyd;try{localStorage.setItem('sf-lyd',lyd?'på':'av')}catch(e){}};
function ctx(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state==='suspended')ac.resume();return ac}
document.addEventListener('click',()=>ctx(),{once:false});
function sirene(){const c=ctx();if(!c||!lyd)return;const o=c.createOscillator(),g=c.createGain();o.type='sawtooth';o.connect(g);g.connect(c.destination);const t=c.currentTime;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.4);g.gain.linearRampToValueAtTime(0,t+5);
 o.frequency.setValueAtTime(300,t);for(let i=0;i<5;i++){o.frequency.linearRampToValueAtTime(650,t+i+.5);o.frequency.linearRampToValueAtTime(300,t+i+1)}o.start(t);o.stop(t+5.1)}
function klokke(){const c=ctx();if(!c||!lyd)return;const t=c.currentTime;[0,.28].forEach(d=>{const o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.value=1250;o.connect(g);g.connect(c.destination);
 g.gain.setValueAtTime(.12,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+.6);o.start(t+d);o.stop(t+d+.65)})}
function knitring(){const c=ctx();if(!c||!lyd)return;const len=c.sampleRate*1.2,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(Math.random()<.02?.6:.08);
 const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=.25;s.connect(g);g.connect(c.destination);s.start()}
/* bakgrunnslyd (lages i nettleseren): ep1 regn og by, ep2 regn og jernbane, ep3 vind og snø */
let amb=null;
function stoy(c,sek){const len=c.sampleRate*sek,b=c.createBuffer(2,len,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let br=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;br=(br+.02*w)/1.02;d[i]=k?br*3.5:w}}return b}
function sloyfe(c,buf,kanal){const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=Math.random();const sp=c.createChannelSplitter(2),g=c.createGain();s.connect(sp);sp.connect(g,kanal);s.start();return g}
function lagAmb(){const c=ctx();if(!c)return null;const A={master:c.createGain()};A.master.gain.value=0;A.master.connect(c.destination);
 const buf=stoy(c,6);
 // regn: hvit støy, båndpass
 const regn=sloyfe(c,buf,0),rf=c.createBiquadFilter();rf.type='bandpass';rf.frequency.value=2600;rf.Q.value=.6;const rh=c.createBiquadFilter();rh.type='highpass';rh.frequency.value=900;
 A.regn=c.createGain();regn.connect(rf);rf.connect(rh);rh.connect(A.regn);A.regn.connect(A.master);
 // vind: brun støy, lavpass som puster
 const vind=sloyfe(c,buf,1),vf=c.createBiquadFilter();vf.type='lowpass';vf.frequency.value=420;vf.Q.value=4;A.vind=c.createGain();vind.connect(vf);vf.connect(A.vind);A.vind.connect(A.master);
 const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.07;lg.gain.value=260;lfo.connect(lg);lg.connect(vf.frequency);lfo.start();
 const lfo2=c.createOscillator(),lg2=c.createGain();lfo2.frequency.value=.045;lg2.gain.value=.35;lfo2.connect(lg2);const vg=c.createGain();vg.gain.value=.65;lg2.connect(vg.gain);A.vind.disconnect();A.vind.connect(vg);vg.connect(A.master);
 // uro: lav dronetone når alarmen er høy
 A.uro=c.createGain();A.uro.gain.value=0;[55,55.7].forEach(f=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f;o.connect(A.uro);o.start()});A.uro.connect(A.master);
 A.c=c;return A}
function rumling(c,dest,sek,f0){const o=c.createBufferSource();o.buffer=stoy(c,sek);const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=f0;const g=c.createGain();o.connect(f);f.connect(g);g.connect(dest);const t=c.currentTime;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+sek*.4);g.gain.linearRampToValueAtTime(0,t+sek);o.start(t);o.stop(t+sek)}
function pip(c,dest,f,t0,dur,v){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(dest);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.05);g.gain.setValueAtTime(v,t0+dur-.1);g.gain.linearRampToValueAtTime(0,t0+dur);o.start(t0);o.stop(t0+dur+.05)}
function hendelse(A){const c=A.c,t=c.currentTime,r=Math.random();
 if(EP==='ep1'){ if(r<.5){rumling(c,A.master,7,160);pip(c,A.master,2350,t+2.5,1.2,.006)} /* trikk langt borte, hjul som hviner */
   else{for(let i=0;i<3;i++)pip(c,A.master,380-i*15,t+i*.9,.5,.012)} } /* kirkeklokke langt borte */
 else if(EP==='ep2'){ if(r<.45){[[440,0],[554,0]].forEach(([f])=>pip(c,A.master,f,t,2.4,.012));pip(c,A.master,440,t+2.8,1.2,.01);pip(c,A.master,554,t+2.8,1.2,.01)} /* damplok fløyter */
   else if(r<.8){const o=c.createBufferSource();o.buffer=stoy(c,2.5);const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=3000;const g=c.createGain();o.connect(f);f.connect(g);g.connect(A.master);g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+2.4);o.start()} /* damp */
   else{for(let i=0;i<4;i++)rumling(c,A.master,.35,900)} } /* vogner som støter */
 else if(EP==='g2'){ if(r<.35){pip(c,A.master,98,t,3,.025)} /* båthorn på fjorden */
   else if(r<.7){for(let i=0;i<5;i++)pip(c,A.master,1900+Math.random()*700,t+i*.45,.18,.006)} /* måker */
   else{rumling(c,A.master,8,140)} } /* brannmannskaper og lastebiler mot Herøya */
 else if(EP==='g1'||EP==='g3'||EP==='g4'){ if(r<.4){rumling(c,A.master,10,90)} /* Damfoss: fossen durer under byen */
   else if(r<.75){for(let i=0;i<4;i++)pip(c,A.master,330-i*12,t+i*1.1,.7,.012)} /* Skien kirke slår timen */
   else{rumling(c,A.master,5,220)} } /* rutebil på brosteinen langt borte */
 else if(EP==='ep4'){ if(r<.4){pip(c,A.master,98,t,3.4,.03);pip(c,A.master,147,t,3.4,.015)} /* skipsfløyte langt ute */
   else if(r<.75){for(let i=0;i<5;i++)pip(c,A.master,1900+Math.random()*700,t+i*.45,.18,.006)} /* måker */
   else{for(let i=0;i<3;i++)rumling(c,A.master,.6,500)} } /* kjetting og vinsj på kaia */
 else { if(r<.55){for(let i=0;i<6;i++){const o=c.createBufferSource();o.buffer=stoy(c,.25);const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=700+Math.random()*300;const g=c.createGain();o.connect(f);f.connect(g);g.connect(A.master);g.gain.setValueAtTime(.25,t+i*.62);g.gain.exponentialRampToValueAtTime(.001,t+i*.62+.22);o.start(t+i*.62)}} /* skritt i snøen */
   else rumling(c,A.master,9,120) } } /* vindkast / bølger på Øyeren */
let nesteH=0;
function oppdaterAmb(G){const paa=lyd&&G.started&&!G.over;if(!amb){if(!paa||!ac||ac.state!=='running')return;amb=lagAmb();if(!amb)return}
 if(!amb.oppLastet){amb.oppLastet=1;const c0=amb.c;fetch(BASE+'lyd/amb_'+EP+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>c0.decodeAudioData(b)).then(buf=>{const g=c0.createGain();g.gain.value=0;g.connect(amb.master);const src=c0.createBufferSource();src.buffer=buf;src.loop=true;src.connect(g);src.start();amb.opp=g}).catch(()=>{})}
 const c=amb.c,t=c.currentTime,a=G.alarm||0,r=G.round||1;const ov=document.getElementById('ov');const dukk=ov&&ov.classList.contains('on')?.45:1;
 const maal=paa?.55*dukk:0;amb.master.gain.setTargetAtTime(maal,t,.8);
 const regnNiva=EP==='ep3'?0:.10+a*.012, vindNiva=EP==='ep3'?.55+a*.04+(r>=4?.1:0):.25+a*.03;
 const syn=amb.opp?.35:1;if(amb.opp)amb.opp.gain.setTargetAtTime(1.1+a*.05,t,2);
 amb.regn.gain.setTargetAtTime(regnNiva*syn,t,2);amb.vind.gain.setTargetAtTime(vindNiva*syn,t,2);amb.uro.gain.setTargetAtTime(a>=5?.025+(a-5)*.006:0,t,3);
 if(paa&&Date.now()>nesteH){if(nesteH)hendelse(amb);nesteH=Date.now()+(25+Math.random()*45)*1000}}
setInterval(()=>{try{if(window.__G)oppdaterAmb(window.__G())}catch(e){}},1500);

let forrige=null;
function visOppdrag(G){const side=document.getElementById('side'),log=document.getElementById('log');if(!side||!log)return;let d=document.getElementById('fxopp');
 if(!G.started){if(d)d.remove();return}
 if(!d){d=document.createElement('div');d.id='fxopp';const anker=log.closest('.fxlogw')||log;side.insertBefore(d,anker);const c=document.createElement('style');c.textContent='#fxopp{border:2px solid #e8a13a;border-radius:.4em;padding:.35em .6em;font-size:.82em;background:rgba(232,161,58,.07);flex-shrink:0}#fxopp h4{margin:0 0 .2em;font:400 1em "Special Elite",monospace;color:#e8a13a;letter-spacing:.06em}#fxopp .o{line-height:1.35}#fxopp .o.ok{color:#8f9aa3;text-decoration:line-through}#fxopp .o.neste{color:#efe4c8;font-weight:600}#fxopp .ps{margin-top:.3em;color:#8f9aa3;border-top:1px solid #2c3a46;padding-top:.2em}#fxopp .ps b{color:#efe4c8;font-weight:400}';document.head.appendChild(c)}
 const L=(window.__opp?window.__opp():[]);let nesteSatt=false;
 const rad=L.map(o=>{let k='o';if(o.ok)k+=' ok';else if(!nesteSatt){k+=' neste';nesteSatt=true}return `<div class="${k}">${o.ok?'☑':k.includes('neste')?'➤':'☐'} ${o.t.replace(/</g,'&lt;')}</div>`}).join('');
 const fase=['London-fasen: les meldingen, så «Til agentfasen».','Agentfasen: hver agent flytter og gjør én handling.','Tyskernes trekk …'][G.phase]||'';
 const ps=G.phase===1?Object.values(G.players).filter(p=>p.role).map(p=>`<b>${String(p.role).replace(/</g,'&lt;')}</b> ${p.arrested?'⛓':(p.moved?'✓':'·')+'flytt '+(p.acted?'✓':'·')+'handling'}`).join(' &nbsp; '):'';
 d.innerHTML=`<h4>OPPDRAGET</h4>${rad}<div class="ps">${fase}${ps?'<br>'+ps:''}</div>`}
FX.nyAgent=()=>{let d=document.getElementById('fxny');if(d){d.remove();return}const q=document.getElementById('qr'),c=document.getElementById('code'),u=document.getElementById('joinurl');
 d=document.createElement('div');d.id='fxny';d.style.cssText='position:absolute;inset:0;z-index:60;background:rgba(5,8,11,.88);display:flex;align-items:center;justify-content:center';
 d.innerHTML=`<div style="background:#141c24;border:2px solid #e8a13a;border-radius:.5em;padding:1.4em 2em;text-align:center;max-width:70%"><h2 style="font-family:'Special Elite',monospace;color:#e8a13a;margin:0 0 .4em">NY AGENT</h2><p style="margin:.2em 0 .8em">Skann koden med mobilen. Den nye agenten får en ledig rolle og starter på sitt startsted.</p><div style="background:#efe4c8;padding:.8em;border-radius:.4em;width:13em;height:13em;margin:0 auto">${q?q.innerHTML:''}</div><div style="font-family:'Special Elite',monospace;font-size:2.2em;letter-spacing:.2em;color:#e8a13a;margin-top:.4em">${c?c.textContent:''}</div><div style="color:#8f9aa3">${u?u.textContent:''}</div><button style="margin-top:1em" onclick="FX.nyAgent()">Lukk ✕</button></div>`;
 d.onclick=e=>{if(e.target===d)d.remove()};(document.getElementById('stage')||document.body).appendChild(d)};
function loggKnapper(){const l=document.getElementById('log');if(!l||document.getElementById('fxlogk'))return;
 const c=document.createElement('style');c.textContent='.fxlogw{flex:1 1 0;min-height:0;position:relative;display:flex;flex-direction:column}.fxlogw #log{flex:1 1 0;overflow-y:auto!important;scrollbar-width:thin;scrollbar-color:#2c3a46 transparent;padding-right:3.2em}#fxlogk{position:absolute;right:0;top:0;display:flex;flex-direction:column;gap:.25em;z-index:2}#fxlogk button{font-size:.7em;padding:.15em .45em;background:rgba(14,19,24,.9)}#fxopp{font-size:.74em!important;padding:.25em .5em!important}.ctl button{font-size:.72em!important;padding:.2em .5em!important}';document.head.appendChild(c);
 const w=document.createElement('div');w.className='fxlogw';l.parentElement.insertBefore(w,l);w.appendChild(l);
 const d=document.createElement('div');d.id='fxlogk';d.innerHTML='<button title="Eldre hendelser">▲</button><button title="Nyeste">▼</button>';
 const [u,n]=d.querySelectorAll('button');u.onclick=()=>l.scrollBy({top:-l.clientHeight*.8,behavior:'smooth'});n.onclick=()=>l.scrollBy({top:l.clientHeight*.8,behavior:'smooth'});
 w.appendChild(d)}
function nyKnapp(){const c=document.querySelector('.ctl');if(c&&!document.getElementById('fxnyb')){const b=document.createElement('button');b.id='fxnyb';b.textContent='+ Ny agent';b.onclick=FX.nyAgent;c.appendChild(b)}}
/* Felles ikoner for brikker på kartet (familie, los, hund, tog …) – brukes likt i alle episoder.
   FX.ikon(type,x,y,{bg,fg,tekst,skala}) gir en SVG-gruppe. */
FX.IKON={
 familie:'<circle cx="-9" cy="-11" r="5"/><path d="M-16 13V1q0-5 7-5t7 5v12z"/><circle cx="9" cy="-11" r="5"/><path d="M2 13V1q0-5 7-5t7 5v12z"/><circle cx="0" cy="-1" r="3.8" stroke="BG" stroke-width="1.6"/><path d="M-5 13V7q0-3.5 5-3.5T5 7v6z" stroke="BG" stroke-width="1.6"/>',
 los:'<circle cx="-4" cy="-11" r="5"/><path d="M-11 13V1q0-5 7-5t7 5v12z"/><path d="M3 -2l7 4" stroke="FG" stroke-width="2.5" fill="none"/><rect x="8" y="1" width="7" height="10" rx="1.5" fill="#f3d36b" stroke="FG" stroke-width="1.5"/><path d="M-9 -16h10" stroke="FG" stroke-width="2.5"/>',
 hund:'<ellipse cx="-4" cy="3" rx="12" ry="5.5"/><path d="M5 1L10 -9L15 -10L23 -6L23 -2L15 -2L11 4Z"/><path d="M11 -9L12 -16L15 -10Z"/><circle cx="16" cy="-6.5" r="1.2" fill="BG"/><path d="M-12 7v8M-7 7v8M2 7v8M6 6v9" stroke="FG" stroke-width="2.6"/><path d="M-15 1q-7 2 -8 -7" stroke="FG" stroke-width="2.6" fill="none"/>',
 tog:'<rect x="-17" y="-6" width="22" height="12" rx="1.5"/><rect x="5" y="-13" width="12" height="19" rx="1.5"/><rect x="-13" y="-13" width="5" height="7"/><path d="M-21 6h-2v-4h2"/><circle cx="-10" cy="10" r="4"/><circle cx="1" cy="10" r="4"/><circle cx="12" cy="10" r="4"/><rect x="8" y="-10" width="6" height="5" fill="BG"/>'
};
FX.ikon=(type,x,y,o={})=>{const bg=o.bg||'#e8a13a',fg=o.fg||'#0e1318',k=o.skala||1;const p=(FX.IKON[type]||'').replace(/BG/g,bg).replace(/FG/g,fg);
 return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-24" y="-24" width="48" height="48" rx="10" fill="${bg}" stroke="${o.kant||'#0a0f14'}" stroke-width="3"/><g fill="${fg}">${p}</g>${o.tekst?`<text x="0" y="40" text-anchor="middle" font-family="Courier New" font-weight="bold" font-size="15" fill="#efe4c8" stroke="#121a22" stroke-width="5" paint-order="stroke">${String(o.tekst).replace(/</g,'&lt;')}</text>`:''}</g>`};
/* A: sjeldne knapper samles i «☰ Meny» – likt i alle episoder */
function menyKnapp(){const c=document.querySelector('.ctl');if(!c||document.getElementById('fxmenyb'))return;
 const st=document.createElement('style');st.textContent='#fxmeny{position:absolute;inset:0;z-index:70;background:rgba(5,8,11,.86);display:none;align-items:center;justify-content:center}#fxmeny.on{display:flex}#fxmeny .mb{background:#141c24;border:2px solid #e8a13a;border-radius:.5em;padding:1em 1.4em;display:flex;flex-direction:column;gap:.45em;min-width:30%}#fxmeny h3{font-family:"Special Elite",monospace;color:#e8a13a;margin:0 0 .3em;text-align:center}#fxmeny button{font-size:1.05em;padding:.5em 1em;text-align:left}#fxmeny button:focus{outline:3px solid #e8a13a;outline-offset:2px}.ctl{flex-wrap:nowrap!important}#side{display:flex!important;flex-direction:column!important;overflow:hidden}#side>*{flex-shrink:0}#side>#fxopp{flex:0 1 auto;min-height:3.2em;overflow-y:auto}#side>.fxlogw{flex:1 1 0;min-height:2.5em}#side>.ctl{margin-top:auto}#bbc{font-size:.9em}';document.head.appendChild(st);
 const m=document.createElement('div');m.id='fxmeny';m.innerHTML='<div class="mb"><h3>MENY</h3><div id="fxmenyl" style="display:flex;flex-direction:column;gap:.45em"></div><button id="fxmenyx">✕ Lukk</button></div>';
 (document.getElementById('stage')||document.body).appendChild(m);
 const L=m.querySelector('#fxmenyl');const behold=['bnext','bpause','bmap'];
 [...c.children].forEach(b=>{if(!behold.includes(b.id))L.appendChild(b)});
 const lukk=()=>{m.classList.remove('on');const k=document.getElementById('fxmenyb');k&&k.focus()};
 L.addEventListener('click',e=>{if(e.target.closest('button'))setTimeout(lukk,60)});
 m.querySelector('#fxmenyx').onclick=lukk;m.onclick=e=>{if(e.target===m)lukk()};
 m.addEventListener('keydown',e=>{const f=[...m.querySelectorAll('button')].filter(b=>b.offsetParent);const i=f.indexOf(document.activeElement);
  if(e.key==='ArrowDown'||e.key==='ArrowRight'){f[(i+1)%f.length].focus();e.preventDefault();e.stopPropagation()}
  else if(e.key==='ArrowUp'||e.key==='ArrowLeft'){f[(i-1+f.length)%f.length].focus();e.preventDefault();e.stopPropagation()}
  else if(e.key==='Escape'||e.key==='Backspace'||e.key==='XF86Back'||e.keyCode===10009){lukk();e.preventDefault();e.stopPropagation()}});
 const b=document.createElement('button');b.id='fxmenyb';b.textContent='☰ Meny';b.onclick=()=>{m.classList.add('on');setTimeout(()=>{const f=m.querySelector('#fxmenyl button');f&&f.focus()},30)};c.appendChild(b)}
/* panelet krymper skrifta litt hvis innholdet ikke får plass, så knappene alltid synes */
function sideOver(s){const c=s.querySelector('.ctl');if(c&&c.getBoundingClientRect().bottom>s.getBoundingClientRect().bottom+1)return true;
 /* oppdragsboksen skal vises helt, og loggen skal ha plass til minst tre linjer */
 const o=document.getElementById('fxopp');if(o&&o.scrollHeight>o.clientHeight+2)return true;const l=s.querySelector('.fxlogw');if(l&&l.clientHeight<parseFloat(getComputedStyle(l).fontSize)*3.6)return true;return false}
function tilpassSide(){const s=document.getElementById('side');if(!s)return;let f=parseFloat(s.dataset.fs||'100');
 for(let i=0;i<10&&(s.scrollHeight>s.clientHeight+1||sideOver(s))&&f>58;i++){f-=3;s.style.fontSize=f+'%'}
 for(let i=0;i<14&&f<100;i++){f+=3;s.style.fontSize=f+'%';if(s.scrollHeight>s.clientHeight+1||sideOver(s)){f-=3;s.style.fontSize=f+'%';break}}
 s.dataset.fs=f}
setInterval(()=>{try{tilpassSide()}catch(e){}},400);
/* B: neste mål som egen linje rett under klokka */
function nesteMaal(G){const side=document.getElementById('side');if(!side)return;let d=document.getElementById('fxneste');
 if(!G.started){if(d)d.remove();return}
 if(!d){d=document.createElement('div');d.id='fxneste';d.style.cssText='font-weight:700;color:#e8a13a;font-size:.95em;line-height:1.25;padding:.2em .1em;border-bottom:1px solid rgba(232,161,58,.4)';const top=side.querySelector('.top');top?top.after(d):side.prepend(d)}
 const L=window.__opp?window.__opp():[];const n=L.find(o=>!o.ok);const t=n?'➤ Neste: '+n.t:(L.length?'✔ Alle mål nådd':'');if(d.textContent!==t)d.textContent=t}
/* C: knekt BBC-melding krymper til én linje */
function bbcKort(G){const b=document.getElementById('bbc');if(!b)return;
 const bruk=()=>{const g=window.__G?window.__G():G;const knekt=!!(g&&g.solved);b.style.fontSize=knekt?'.85em':'';
  if(!knekt){delete b.dataset.kort;return}if(b.dataset.kort&&b.textContent===b.dataset.kort)return;
  const t=[...b.childNodes].map(n=>n.textContent.trim()).filter(Boolean).join(' · ');const ny='📻 '+t+' ✓';b.dataset.kort=ny;b.textContent=ny};
 if(!b.dataset.obs){b.dataset.obs='1';new MutationObserver(bruk).observe(b,{childList:true})}bruk()}

FX.tick=(G)=>{try{visOppdrag(G);FX.tegnMerker(G);FX.legende();nyKnapp();loggKnapper();menyKnapp();nesteMaal(G);bbcKort(G);tilpassSide()}catch(e){}oppdaterTicker(G);try{oppdaterAmb(G)}catch(e){}if(!G.started){forrige=null;return}
 const L=G.log||[];const n={alarm:G.alarm||0,siste:L[L.length-1]||'',cipher:!!(G.cipher&&G.round>=(window.bbcRound?bbcRound():99))};
 if(forrige){if(n.alarm>=3&&forrige.alarm<3)sirene();else if(n.alarm>forrige.alarm&&n.alarm>=5)sirene();
  if(n.siste!==forrige.siste){const i=L.lastIndexOf(forrige.siste);const ny=L.slice(i+1);if(ny.some(t=>/trikk/i.test(t)))klokke();if(ny.some(t=>/BBC|London/i.test(t)))knitring()}
  if(n.cipher&&!forrige.cipher)knitring()}
 forrige=n};
window.FX=FX;
})();
/* «Hvordan spiller vi?» – regler på TV-en */
(function(){const css=document.createElement('style');css.textContent=`#fxhelp{position:absolute;inset:0;z-index:50;background:rgba(5,8,11,.88);display:flex;align-items:center;justify-content:center}
#fxhelp .ark{width:min(78%,60em);max-height:86%;overflow:auto;background:#e9dcc0;color:#1a1208;padding:1.6em 2.2em;border-radius:.2em;box-shadow:0 0 3em rgba(0,0,0,.7);font-family:"Source Serif 4",Georgia,serif;font-size:.95em;line-height:1.35}
#fxhelp h2{font-family:"Special Elite","Courier New",monospace;color:#8a2a20;margin:0 0 .4em;font-weight:400;letter-spacing:.06em}#fxhelp h3{font-family:"Special Elite","Courier New",monospace;font-weight:400;margin:1em 0 .3em;color:#1a1208}#fxhelp p{margin:.35em 0}
#fxhelp button{float:right;background:#1a1208;color:#e9dcc0;border-color:#1a1208}`;document.head.appendChild(css)})();
FX.hjelp=()=>{let d=document.getElementById('fxhelp');if(d){d.remove();return}d=document.createElement('div');d.id='fxhelp';
 d.innerHTML=`<div class="ark"><button onclick="FX.hjelp()">Lukk ✕</button><h2>HVORDAN SPILLER VI?</h2><button class="fxfilm" onclick="FX.hjelpFilm&&FX.hjelpFilm()" style="float:none;margin:0 0 1em">▶ Se filmen (1 min)</button>${window.FX_REGLER||''}<p><b>Kort:</b> Trykk «🃏 Trekk kort» på mobilen i agentfasen (bruker handlingen din, maks ett kort per runde). Du får også kort når terningen viser 1 eller 6. <b>Ferdig med runden?</b> Trykk «✓ Alle ferdige – tyskernes trekk» på mobilen, så slipper dere å bruke fjernkontrollen.</p><p><b>Få spillere?</b> Spillet justerer seg selv. Alene får du 2 flyttinger og 2 handlinger per runde, og i episode 1 kjører peilebilen saktere. Er dere to, får hver 2 flyttinger per runde. Fra 3 spillere gjelder vanlige regler.</p></div>`;d.onclick=e=>{if(e.target===d)FX.hjelp()};
 (document.getElementById('stage')||document.body).appendChild(d)};
document.addEventListener('keydown',e=>{if(e.key==='h'||e.key==='H'||e.key==='?')FX.hjelp();if(e.key==='Escape'){const d=document.getElementById('fxhelp');if(d)d.remove()}});
/* fullskjerm */
FX.fullskjerm=()=>{const d=document,e=d.documentElement;try{if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}else{(e.requestFullscreen||e.webkitRequestFullscreen).call(e)}}catch(x){}};
function fsTekst(){const p=!!(document.fullscreenElement||document.webkitFullscreenElement);document.querySelectorAll('.fxfs').forEach(b=>b.textContent=p?'Avslutt fullskjerm':'Fullskjerm')}
document.addEventListener('fullscreenchange',fsTekst);document.addEventListener('webkitfullscreenchange',fsTekst);
document.addEventListener('keydown',e=>{if((e.key==='f'||e.key==='F')&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))FX.fullskjerm()});
/* zoom og panorering på kartet (knapper, musehjul, dra, tastene + - 0) */
function vbHent(){try{return window.__vb.get().split(' ').map(Number)}catch(e){return [0,0,1600,1150]}}
function vbSett(v){const W=1600,H=1150;let [x,y,w,h]=v;w=Math.max(200,Math.min(W,w));h=w*H/W;x=Math.max(-w*.2,Math.min(W-w*.8,x));y=Math.max(-h*.2,Math.min(H-h*.8,y));
 try{window.__vb.set([x,y,w,h].map(n=>Math.round(n)).join(' '))}catch(e){}}
FX.zoom=(f,fx=.5,fy=.5)=>{const [x,y,w,h]=vbHent();const nw=w/f,nh=h/f;vbSett([x+(w-nw)*fx,y+(h-nh)*fy,nw,nh])};
FX.zoomUt=()=>vbSett([0,0,1600,1150]);
FX.pan=(dx,dy)=>{const [x,y,w,h]=vbHent();vbSett([x+dx*w*.25,y+dy*h*.25,w,h])};
(()=>{const c=document.createElement('style');c.textContent='#game{grid-template-rows:100%;height:100%}#side{min-height:0;overflow:hidden}#log{flex:1 1 0}.ctl{flex-wrap:wrap;flex-shrink:0;gap:.3em}.ctl button{font-size:.8em;padding:.25em .6em}';document.head.appendChild(c)})();
function lagZoomKnapper(){const m=document.getElementById('map');if(!m||document.getElementById('fxzoom'))return;
 const d=document.createElement('div');d.id='fxzoom';d.innerHTML='<button title="Zoom inn (+)">+</button><button title="Zoom ut (−)">−</button><button title="Hele kartet (0)">⟲</button><div class="pad"><span></span><button data-p="0,-1" title="Opp (pil opp)">▲</button><span></span><button data-p="-1,0" title="Venstre (pil venstre)">◀</button><span></span><button data-p="1,0" title="Høyre (pil høyre)">▶</button><span></span><button data-p="0,1" title="Ned (pil ned)">▼</button><span></span></div>';
 const css=document.createElement('style');css.textContent='#fxzoom{position:absolute;right:.6em;top:.6em;z-index:4;display:flex;flex-direction:row;gap:.3em}#fxzoom button{width:2.2em;height:2.2em;padding:0;font-size:1.2em;background:rgba(14,19,24,.85)}#fxzoom .pad{display:flex;gap:.3em;margin-left:.6em}#fxzoom .pad span{display:none}#fxzoom .pad [data-p="-1,0"]{order:1}#fxzoom .pad [data-p="0,-1"]{order:2}#fxzoom .pad [data-p="0,1"]{order:3}#fxzoom .pad [data-p="1,0"]{order:4}#fxzoom .pad button{width:2.2em;height:2.2em;font-size:.9em}#map{cursor:grab}#map.drar{cursor:grabbing}';document.head.appendChild(css);
 const [a,b,c]=d.querySelectorAll('button');a.onclick=()=>FX.zoom(1.4);b.onclick=()=>FX.zoom(1/1.4);c.onclick=FX.zoomUt;d.querySelectorAll('[data-p]').forEach(k=>{const [px,py]=k.dataset.p.split(',').map(Number);k.onclick=()=>FX.pan(px,py)});
 m.parentElement.style.position=m.parentElement.style.position||'relative';m.style.position='relative';m.appendChild(d);
 const mo=new MutationObserver(()=>{if(!m.contains(d))m.appendChild(d)});mo.observe(m,{childList:true});
 m.addEventListener('wheel',e=>{e.preventDefault();const r=m.getBoundingClientRect();FX.zoom(e.deltaY<0?1.2:1/1.2,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},{passive:false});
 let dr=null;m.addEventListener('pointerdown',e=>{if(e.target.closest('#fxzoom'))return;dr={x:e.clientX,y:e.clientY,v:vbHent()};m.classList.add('drar')});
 window.addEventListener('pointermove',e=>{if(!dr)return;const r=m.getBoundingClientRect();const [x,y,w,h]=dr.v;const sx=w/r.width,sy=h/r.height,s=Math.max(sx,sy);vbSett([x-(e.clientX-dr.x)*s,y-(e.clientY-dr.y)*s,w,h])});
 window.addEventListener('pointerup',()=>{dr=null;m.classList.remove('drar')})}
setInterval(lagZoomKnapper,1000);
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))return;if(e.key==='+'||e.key==='=')FX.zoom(1.4);else if(e.key==='-')FX.zoom(1/1.4);else if(e.key==='0')FX.zoomUt();else if(document.getElementById('game')&&!document.getElementById('game').classList.contains('hidden')&&!document.getElementById('fxark')&&!document.getElementById('fxhelp')){const p={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(p){e.preventDefault();FX.pan(p[0],p[1])}}});
/* figurportretter, møter på TV og arkiv (filmer, bilder, møter) */
var EP=window.FX_EP||"ep1";
const PORT={vaktmester:"https://cdn.aituber.app/76b2d6cc-629f-4498-9469-8757ac5f2de5/image-fal-1797764320257-4.jpg",drosje:"https://cdn.aituber.app/76b2d6cc-629f-4498-9469-8757ac5f2de5/image-fal-1797764346905-5.jpg",avisgutt:"https://cdn.aituber.app/76b2d6cc-629f-4498-9469-8757ac5f2de5/image-fal-1797764321043-6.jpg",sjauer:"https://cdn.aituber.app/e807ff43-9dac-4a76-baaa-6d579b0a93ba/image-fal-1797729863943-1.jpg",skipper:"https://cdn.aituber.app/e807ff43-9dac-4a76-baaa-6d579b0a93ba/image-fal-1797729818365-3.jpg",fiskegutt:"https://cdn.aituber.app/e807ff43-9dac-4a76-baaa-6d579b0a93ba/image-fal-1797729809612-6.jpg",london:"https://cdn.aituber.app/222c65e5-b92b-4bf6-ab16-5507b106f992/image-fal-1797708011910-0.jpg",kiosk:"https://cdn.aituber.app/3b3935ab-9cd5-454e-9c73-13050929effd/image-fal-1797784375985-0.jpg",konduktor:"https://cdn.aituber.app/222c65e5-b92b-4bf6-ab16-5507b106f992/image-fal-1797708011666-3.jpg",gutten:"https://cdn.aituber.app/222c65e5-b92b-4bf6-ab16-5507b106f992/image-fal-1797708008873-4.jpg",soldat:"https://cdn.aituber.app/222c65e5-b92b-4bf6-ab16-5507b106f992/image-fal-1797708011840-5.jpg",lok:"https://cdn.aituber.app/222c65e5-b92b-4bf6-ab16-5507b106f992/image-fal-1797708005951-6.jpg",spor:"https://cdn.aituber.app/222c65e5-b92b-4bf6-ab16-5507b106f992/image-fal-1797708011809-8.jpg",kafe:"https://cdn.aituber.app/3b3935ab-9cd5-454e-9c73-13050929effd/image-fal-1797784375985-0.jpg",vakt:"https://cdn.aituber.app/fe2516be-f87a-47f5-985e-5de827c11129/image-fal-1797708020533-2.jpg",losen:"https://cdn.aituber.app/fe2516be-f87a-47f5-985e-5de827c11129/image-fal-1797708020473-3.jpg",margit:"https://cdn.aituber.app/fe2516be-f87a-47f5-985e-5de827c11129/image-fal-1797708020127-6.jpg",bonde:"https://cdn.aituber.app/fe2516be-f87a-47f5-985e-5de827c11129/image-fal-1797708020447-8.jpg",grense:"https://cdn.aituber.app/fe2516be-f87a-47f5-985e-5de827c11129/image-fal-1797708020103-9.jpg"};
/* serie 2: portretter av vitnene */PORT.hydro='/skyggefronten/bilder/vitner/vitne_hydro.jpg';PORT.syk='/skyggefronten/bilder/vitner/vitne_syk.jpg';PORT.ferge='/skyggefronten/bilder/vitner/vitne_ferge.jpg';PORT.g21='/skyggefronten/bilder/vitner/vitne_g21.jpg';PORT.g22='/skyggefronten/bilder/vitner/vitne_g22.jpg';PORT.g23='/skyggefronten/bilder/vitner/vitne_g23.jpg';PORT.milorg='/skyggefronten/bilder/vitner/vitne_milorg.jpg';PORT.nskona='/skyggefronten/bilder/vitner/vitne_nskona.jpg';PORT.fangen='/skyggefronten/bilder/vitner/vitne_fangen.jpg';PORT.presten='/skyggefronten/bilder/g1/presten.jpg';PORT.frisoren='/skyggefronten/bilder/g1/frisor.jpg';PORT.radioG1='/skyggefronten/bilder/g1/radio.jpg';FX.PORT=PORT;Object.values(PORT).forEach(u=>{const i=new Image();i.src=u});
const HJELPFILM='https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/3ce9688a-04f1-4adc-8718-a0476fb22042.mp4';
const FILMER={ep1:[{id:'intro',n:'Første ordre',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/6c6316ea-cf59-419a-a65d-602abb43b2ef.mp4',naar:'start'},{id:'daggry',n:'Daggry',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/8f04c549-b0bc-49ff-99f4-93c8863a3b86.mp4',naar:'seier'},{id:'peilebil',n:'Peilebilen',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/d4baf65f-d9c5-4e4d-a73d-2c8b97fc5c4f.mp4',naar:'peilebil',hint:'kom nær peilebilen'},{id:'kontroll',n:'Kontrollposten',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/53111211-beef-4b10-98f4-1268149ee2c6.mp4',naar:'kontroll',hint:'bli stanset i kontroll'},{id:'tap',n:'Møllergata 19',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/943e61f5-9625-474b-931d-69ea26c32ba1.mp4',naar:'tap',hint:'tap oppdraget'}],
 ep2:[{id:'intro',n:'Lokomotivet',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/a9995b97-8c2a-4063-84d0-9e44a8790b54.mp4',naar:'start'},{id:'seier',n:'Toget stopper',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/f59a29ad-9e85-42e4-8915-afdf2e1a78af.mp4',naar:'seier'},{id:'tap',n:'Toget går',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/8451ece7-8532-4337-ab9f-f9c0a8de56ff.mp4',naar:'tap',hint:'tap oppdraget'}],
 ep5:[{id:'intro',n:'Arkivet',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/2a44bfb1-2c00-439d-bb56-af3b27397cc0.mp4',naar:'start'},{id:'seier',n:'Frigjøringsmorgenen',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/f1244216-7f1e-4145-a1e2-1bd713d75d32.mp4',naar:'seier'},{id:'tap',n:'Bålet',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/91eeb386-b037-404b-9404-7bc2aedad280.mp4',naar:'tap'}],
 ep4:[{id:'intro',n:'Havna',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/e0603125-8aef-4384-8beb-af0426879db5.mp4',naar:'start'},{id:'seier',n:'Skipet går aldri ut',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/dfa0b143-f929-4055-be47-3e170d6cc9aa.mp4',naar:'seier'},{id:'tap',n:'Skipet seiler',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/934a2370-b3a1-4e30-850a-199795a02fe3.mp4',naar:'tap'}],
 g2:[{id:'intro',n:'Hva skjedde på Herøya?',u:'/skyggefronten/film/g2/heroya.mp4',b:'/skyggefronten/bilder/g2_forside.jpg',naar:'start'},{id:'peilebil',n:'Peilebilen',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/d4baf65f-d9c5-4e4d-a73d-2c8b97fc5c4f.mp4',naar:'peilebil',hint:'kom nær peilebilen'},{id:'kontroll',n:'Kontrollposten',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/53111211-beef-4b10-98f4-1268149ee2c6.mp4',naar:'kontroll',hint:'bli stanset i kontroll'}],
 g3:[{id:'peilebil',n:'Peilebilen',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/d4baf65f-d9c5-4e4d-a73d-2c8b97fc5c4f.mp4',naar:'peilebil',hint:'kom nær peilebilen'},{id:'kontroll',n:'Kontrollposten',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/53111211-beef-4b10-98f4-1268149ee2c6.mp4',naar:'kontroll',hint:'bli stanset i kontroll'}],
 g4:[{id:'peilebil',n:'Peilebilen',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/d4baf65f-d9c5-4e4d-a73d-2c8b97fc5c4f.mp4',naar:'peilebil',hint:'kom nær peilebilen'},{id:'kontroll',n:'Kontrollposten',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/53111211-beef-4b10-98f4-1268149ee2c6.mp4',naar:'kontroll',hint:'bli stanset i kontroll'}],
 g1:[{id:'intro',n:'Radioen i veggen',u:'/skyggefronten/film/g1/intro.mp4',naar:'start'},{id:'seier',n:'Avisa går ut',u:'/skyggefronten/film/g1/seier.mp4',naar:'seier'},{id:'peilebil',n:'Peilebilen',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/d4baf65f-d9c5-4e4d-a73d-2c8b97fc5c4f.mp4',naar:'peilebil',hint:'kom nær peilebilen'},{id:'kontroll',n:'Kontrollposten',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/53111211-beef-4b10-98f4-1268149ee2c6.mp4',naar:'kontroll',hint:'bli stanset i kontroll'}],
 ep3:[{id:'intro',n:'Over grensen',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/3b0be2e3-f278-4341-9ebc-743327227879.mp4',naar:'start'},{id:'hund',n:'Hundepatruljen',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/8f1975c4-4d44-4b04-8b8e-b6950251f6d2.mp4',naar:'hund',hint:'hundepatruljen får ferten'},{id:'seier',n:'Over grensen ved daggry',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/dc7a167f-1bc7-483d-b1b3-43613c2581be.mp4',naar:'seier'},{id:'tap',n:'Den tomme kjelleren',u:'https://cdn.aituber.app/exports/org_3NCFPtDF5AIiIviMpp2mNNn9k7v/2aa51c5a-96f5-48db-a5ed-bfc1be38d0fb.mp4',naar:'tap',hint:'tap oppdraget'}]}[EP]||[];
FILMER.unshift({id:'hjelp',n:'Slik spiller dere',u:HJELPFILM,naar:'start'});FILMER.splice(1,0,{id:'tittel',n:'Tittelfilm',u:'/skyggefronten/film/tittel/'+EP+'.mp4',b:'/skyggefronten/film/tittel/'+EP+'.jpg',naar:'start'});FX.seierFilm=()=>{const f=FILMER.find(x=>x.naar==='seier'&&x.u);return f?f.u:null};
const AK='sf-arkiv-'+EP;let ark={filmer:{},bilder:[],moter:[]};try{ark=Object.assign(ark,JSON.parse(localStorage.getItem(AK)||'{}'))}catch(e){}
function lagreArk(){try{localStorage.setItem(AK,JSON.stringify(ark))}catch(e){}}
/* felles arkiv for begge seriene (vises fra episodelista) */
function felles(o){try{const a=JSON.parse(localStorage.getItem('sf-arkiv-alle')||'[]');o.ep=EP;if(a.some(x=>x.ep===o.ep&&x.t===o.t&&x.u===o.u))return;a.push(o);if(a.length>200)a.shift();localStorage.setItem('sf-arkiv-alle',JSON.stringify(a))}catch(e){}}
function laasOpp(type,v,navn){if(type==='film'){const f=FILMER.find(x=>x.id===v);if(f&&f.u&&v!=='hjelp')felles({t:'film',n:navn,u:f.u,img:PORT[{ep1:'london',ep2:'lok',ep3:'losen',ep4:'skipper',ep5:'vaktmester',g1:'radioG1',g2:'radioG1',g3:'radioG1',g4:'radioG1'}[EP]]||''});if(!ark.filmer[v]){ark.filmer[v]=1;lagreArk();FX.toast('Låst opp i arkivet: film «'+navn+'»')}}else if(type==='bilde'){if(v){felles({t:'bilde',u:v});if(!ark.bilder.includes(v)){ark.bilder.push(v);lagreArk()}}}}
(function(){const css=document.createElement('style');css.textContent=`
#fxmote{position:absolute;left:1em;bottom:2.6em;z-index:6;width:24em;background:#0e1318;border:2px solid #8a7350;border-radius:.3em;overflow:hidden;box-shadow:0 0 2em rgba(0,0,0,.7);opacity:0;transform:translateY(1em);transition:opacity .5s,transform .5s;pointer-events:none}
#fxmote.on{opacity:1;transform:none}#fxmote img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;filter:contrast(1.05)}
#fxmote .tx{padding:.5em .8em .7em}#fxmote .nv{font-family:"Special Elite","Courier New",monospace;color:#e8a13a;font-size:1.05em}#fxmote .rp{font-size:.92em;color:#efe4c8;margin-top:.25em;line-height:1.3}#fxmote .rp i{color:#8f9aa3;font-style:normal}
#fxtoast{position:absolute;left:50%;top:1em;transform:translateX(-50%);z-index:60;background:#e9dcc0;color:#1a1208;font-family:"Special Elite","Courier New",monospace;padding:.5em 1em;border-radius:.2em;box-shadow:0 0 2em rgba(0,0,0,.6);opacity:0;transition:opacity .5s;pointer-events:none}#fxtoast.on{opacity:1}
#fxark{position:absolute;inset:0;z-index:55;background:#070a0d;overflow:auto;padding:1.5em 2.5em;color:#efe4c8}
#fxark h2{font-family:"Special Elite","Courier New",monospace;color:#e8a13a;font-weight:400;margin:0 0 .3em}#fxark h3{font-family:"Special Elite","Courier New",monospace;font-weight:400;margin:1.2em 0 .5em;color:#c9a46a}
#fxark .rad{display:grid;grid-template-columns:repeat(auto-fill,minmax(11em,1fr));gap:.8em}
#fxark .k{background:#141c24;border:2px solid #2c3a46;border-radius:.3em;overflow:hidden;cursor:pointer;position:relative}#fxark .k img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}#fxark .k .t{padding:.35em .6em;font-size:.9em}
#fxark .k.laast{cursor:default;opacity:.45}#fxark .k.laast .l{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:"Special Elite",monospace;font-size:1.1em;color:#e8a13a;background:rgba(0,0,0,.55)}
#fxark .lukk{float:right}#fxark .mt{font-size:.85em;color:#8f9aa3}
#fxvis{position:absolute;inset:0;z-index:70;background:#000;display:flex;align-items:center;justify-content:center}#fxvis video,#fxvis img{max-width:100%;max-height:100%}#fxvis .boks{max-width:60%;background:#e9dcc0;color:#1a1208;padding:1.4em 1.8em;border-radius:.2em;max-height:85%;overflow:auto}#fxvis .boks img{width:100%;margin-bottom:.6em}#fxvis .x{position:absolute;top:.6em;right:.6em;z-index:2}`;document.head.appendChild(css)})();
function el(id,html){let d=document.getElementById(id);if(!d){d=document.createElement('div');d.id=id;(document.getElementById('stage')||document.body).appendChild(d)}if(html!=null)d.innerHTML=html;return d}
let toastT=null;FX.toast=t=>{const d=el('fxtoast',escH(t));d.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>d.classList.remove('on'),4500)};
function escH(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function agentNavn(k){try{return (SF.AGENTS[k]||{}).n||k}catch(e){return k}}
let moteT=null;
FX.mote=(m,spiller,klokke)=>{const k=String(m.k||'');if(!PORT[k])return;const n=agentNavn(k);let t=String(m.t||'').replace(/\b(BESTÅTT|AVSLØRT)\b\.?/gi,'').trim();if(!t)return;
 const fra=m.r==='u'?(spiller||'Agent'):n;
 const sist=ark.moter[ark.moter.length-1];const naa=Date.now();
 if(sist&&sist.k===k&&naa-sist.ts<4*60000){sist.ts=naa;sist.l.push({w:fra,u:m.r==='u',t:t.slice(0,240)});if(sist.l.length>16)sist.l.shift()}
 else{felles({t:'figur',n,u:PORT[k]});ark.moter.push({k,n,ts:naa,kl:klokke||'',l:[{w:fra,u:m.r==='u',t:t.slice(0,240)}]});if(ark.moter.length>40)ark.moter.shift()}
 lagreArk();
 const d=el('fxmote',`<img src="${PORT[k]}" alt=""><div class="tx"><div class="nv">${escH(n)}</div><div class="rp">${m.r==='u'?`<i>${escH(fra)}:</i> `:''}«${escH(t.length>200?t.slice(0,200)+' …':t)}»</div></div>`);
 d.classList.add('on');clearTimeout(moteT);moteT=setTimeout(()=>d.classList.remove('on'),m.r==='u'?6000:11000)};
/* bilder som vises på TV-en låses opp */
setInterval(()=>{const ov=document.getElementById('ov');if(ov&&ov.classList.contains('on')&&ov.classList.contains('bilde')){const m=/url\("?([^")]+)"?\)/.exec(ov.style.getPropertyValue('--bg-img')||'');if(m)laasOpp('bilde',m[1])}
 try{const G=window.__G&&window.__G();if(G&&G.started)FILMER.forEach(f=>{if(f.naar==='start')laasOpp('film',f.id,f.n)});
  if(G&&G.over){const tapt=/mislyktes|tatt|sprengt|Tapt|taus/i.test(G.over.h+' '+G.over.p);FILMER.forEach(f=>{if(f.naar===(tapt?'tap':'seier'))laasOpp('film',f.id,f.n)});if(!tapt){try{localStorage.setItem('sf-spilt-'+EP,'1')}catch(e){}}
   const nk=G.over.h+'|'+G.over.p;if(window.__sfSlutt!==nk){window.__sfSlutt=nk;const f=FILMER.find(x=>x.naar===(tapt?'tap':'seier')&&x.u);if(f)setTimeout(()=>{if(document.getElementById('fxvis'))return;vis(`<video src="${f.u}" autoplay playsinline></video>`);const v=document.querySelector('#fxvis video');if(v){v.onended=()=>{const d=document.getElementById('fxvis');if(d)d.remove()};v.play().catch(()=>{v.controls=true})}},2500)}}
  else if(G)window.__sfSlutt=null;
  if(G&&G.started){const L=(G.log||[]).join('\n');const hit={kontroll:/kontrollkast \d – kontroll!/.test(L),hund:/Hundepatruljen: terning \d, følger sporet/.test(L),
   peilebil:!!G.peil&&Object.values(G.players||{}).some(p=>!p.arrested&&p.pos&&(p.pos===G.peil||(typeof path==='function'&&path(G.peil,p.pos).length<=2)))};
   FILMER.forEach(f=>{if(hit[f.naar])laasOpp('film',f.id,f.n)})}}catch(e){}},1200);
FX.arkiv=()=>{let d=document.getElementById('fxark');if(d){d.remove();return}
 const filmer=FILMER.map(f=>{const ok=ark.filmer[f.id]&&f.u;if(!f.u&&!ark.filmer[f.id])return '';return `<div class="k${ok?'':' laast'}" ${ok?`data-film="${escH(f.u)}"`:''}><img src="${f.b?f.b:f.id==='daggry'?PORT.london:(PORT[{ep1:'london',ep2:'lok',ep3:'losen',ep4:'skipper',ep5:'drosje',g1:'radioG1',g2:'radioG1',g3:'radioG1'}[EP]]||'')}" alt=""><div class="t">🎬 ${escH(f.n)}</div>${ok?'':`<div class="l">Låst · ${f.hint||(f.naar==='seier'?'vinn oppdraget':'start et spill')}</div>`}</div>`}).join('');
 const bilder=ark.bilder.map(u=>`<div class="k" data-bilde="${escH(u)}"><img src="${escH(u)}" alt=""></div>`).join('')||'<p class="mt">Ingen ennå. Bilder låses opp når de vises på TV-en under spillet.</p>';
 const moter=ark.moter.slice().reverse().map((m,i)=>`<div class="k" data-mote="${ark.moter.length-1-i}"><img src="${PORT[m.k]||''}" alt=""><div class="t"><b>${escH(m.n)}</b><div class="mt">${escH(m.kl)} · ${m.l.length} replikker · «${escH((m.l.find(x=>!x.u)||m.l[0]).t.slice(0,60))} …»</div></div></div>`).join('')||'<p class="mt">Ingen møter ennå. Snakk med figurene i Kontakter på mobilen.</p>';
 const kjente=Object.keys(SF&&SF.AGENTS||{}).filter(k=>PORT[k]&&ark.moter.some(m=>m.k===k));
 const figurer=Object.keys(SF&&SF.AGENTS||{}).filter(k=>PORT[k]).map(k=>{const ok=kjente.includes(k);return `<div class="k${ok?'':' laast'}" ${ok?`data-bilde="${PORT[k]}"`:''}><img src="${PORT[k]}" alt=""><div class="t">${escH(agentNavn(k))}</div>${ok?'':'<div class="l">Ikke møtt ennå</div>'}</div>`}).join('');
 d=el('fxark',`<button class="lukk" onclick="FX.arkiv()">Lukk ✕</button><h2>ARKIV</h2><p class="mt">Filmer, bilder og møter dere har låst opp i denne episoden.</p><h3>Filmer</h3><div class="rad">${filmer}</div><h3>Figurer</h3><div class="rad">${figurer}</div><h3>Møter</h3><div class="rad">${moter}</div><h3>Bilder</h3><div class="rad">${bilder}</div>`);
 d.onclick=e=>{const k=e.target.closest('.k');if(!k)return;if(k.dataset.film)vis(`<video src="${k.dataset.film}" controls autoplay playsinline></video>`);else if(k.dataset.bilde)vis(`<img src="${k.dataset.bilde}" alt="">`);else if(k.dataset.mote){const m=ark.moter[+k.dataset.mote];vis(`<div class="boks"><img src="${PORT[m.k]}" alt=""><h3 style="font-family:'Special Elite',monospace;font-weight:400;margin:.2em 0">${escH(m.n)} <span style="font-size:.7em;color:#6b5a3a">${escH(m.kl)}</span></h3>${m.l.map(x=>`<p style="margin:.35em 0"><b>${escH(x.w)}:</b> ${escH(x.t)}</p>`).join('')}</div>`)}}};
FX.hjelpFilm=()=>{vis(`<video src="${HJELPFILM}" controls autoplay playsinline></video>`)};
function vis(html){const v=el('fxvis',`<button class="x">Lukk ✕</button>${html}`);v.querySelector('.x').onclick=()=>v.remove();v.onclick=e=>{if(e.target===v)v.remove()}}
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA/.test((e.target||{}).tagName||''))return;if(e.key==='a'||e.key==='A')FX.arkiv();if(e.key==='Escape'){['fxvis','fxark'].forEach(i=>{const d=document.getElementById(i);if(d)d.remove()})}});

/* Vaktposter: vises bare på kontrollpunkter dere har fått tips om. Antall vakter = styrken (1–3). */
FX.vaktStyrke=(G,v)=>{if(!v||(v.z!=='r'&&v.z!=='y'))return 0;let L=1;try{L=lim(v.z)}catch(e){L=v.z==='r'?3:2}return Math.max(1,Math.min(3,L||1))};
FX.vaktTips=(G)=>{try{if(!G||!G.opts||G.opts.hint==='ingen')return '';if(G.opts.hint==='noen'&&!(G.round%2))return '';
 const n=(window.KART||{}).nodes||{};G.vaktTips=G.vaktTips||[];const igjen=Object.keys(n).filter(k=>FX.vaktStyrke(G,n[k])&&!G.vaktTips.includes(k));if(!igjen.length)return '';
 const k=igjen[Math.floor(Math.random()*igjen.length)];G.vaktTips.push(k);const s=FX.vaktStyrke(G,n[k]);
 const t=`Kilde melder: ${s===3?'sterk vaktpost':s===2?'to vakter':'én vakt'} ved ${n[k].n}.`;try{log('London: '+t)}catch(e){}return t}catch(e){return ''}};

/* ===== Visuell logg: hendelser i loggen med et sted blir små merker på kartet (felles for alle episoder) =====
   Ny regel = én linje i FX.LOGGMERKER. Merkene legges alltid der de ikke dekker stedsnavn, steder eller brikker. */
FX.LOGGMERKER=[
 {re:/Felle ved (.+?)[!.]?$/,type:'felle',varig:true},
 {re:/(?:Husundersøkelse|Razzia) på (.+?)(?: \(|[!.]|$)/,type:'razzia',varig:false},
];
FX.VAKT='<g stroke="KANT" stroke-width="1.4" stroke-linejoin="round"><rect x="-7" y="16" width="5.5" height="8" rx="1" fill="#2b2b28"/><rect x="1.5" y="16" width="5.5" height="8" rx="1" fill="#2b2b28"/><path d="M-9 -8 L9 -8 L11.5 17 L-11.5 17 Z" fill="#74776f"/><path d="M-9 -7 L-12.5 9 L-9.5 10 L-7 -2" fill="#686b63"/><path d="M9 -7 L12 7 L9.5 8 L7 -2" fill="#686b63"/><path d="M-4 -14 L4 -14 L4 -8 L-4 -8 Z" fill="#c9b79a"/><path d="M-9.5 -11 L-6.5 -13 Q-7 -22 0 -22.5 Q7 -22 6.5 -13 L9.5 -11 L6.5 -11.5 L-6.5 -11.5 Z" fill="#5a5d56"/></g><rect x="-9.5" y="2" width="19" height="2.6" fill="#24241f"/><rect x="-7.5" y="2.6" width="3.6" height="3.4" fill="#3a3a33"/><rect x="3.9" y="2.6" width="3.6" height="3.4" fill="#3a3a33"/><line x1="0" y1="-7" x2="0" y2="16" stroke="#55584f" stroke-width="1"/><line x1="10.5" y1="-27" x2="13.5" y2="13" stroke="#3b2a1a" stroke-width="2.4" stroke-linecap="round"/><line x1="10.3" y1="-30" x2="10.6" y2="-25" stroke="#cfcfcf" stroke-width="1.2"/>';
FX.VAKTFARGE={3:'#e0392c',2:'#f0b83a',1:'#62b85a'};
FX.MERKE={
 felle:'<circle r="15" fill="#2a0d0b" stroke="#b3322a" stroke-width="3"/><path d="M-9 2 Q0 -12 9 2" fill="none" stroke="#efe4c8" stroke-width="2.6"/><path d="M-9 2 L-6 -3 L-3 2 L0 -4 L3 2 L6 -3 L9 2" fill="none" stroke="#efe4c8" stroke-width="2"/><line x1="-11" y1="6" x2="11" y2="6" stroke="#efe4c8" stroke-width="2.4"/>',
 razzia:'<circle r="15" fill="#2a0d0b" stroke="#e8a13a" stroke-width="3"/><path d="M-10 -4 L-2 -4 L8 -11 L8 9 L-2 2 L-10 2 Z" fill="#efe4c8"/><path d="M-2 -4 L-2 2" stroke="#2a0d0b" stroke-width="1.5"/>'
};
let fxMerkLogg={},fxMerkSpill=null;
function fxNodeFraNavn(t){const n=(window.KART||{}).nodes||{};t=(t||'').trim();let best=null,bl=0;for(const k in n){const nm=n[k].n||'';if(nm&&t.startsWith(nm)&&nm.length>bl){best=k;bl=nm.length}}return best}
function fxSamleMerker(G){
 const id=(G.started?'1':'0')+(G.startTime||'');if(fxMerkSpill!==id||!G.started){fxMerkLogg={};fxMerkSpill=id}
 const n=(window.KART||{}).nodes||{},naa=(window.hh&&G.round)?hh(G.round):null;
 (G.log||[]).forEach(l=>{const m=l.match(/^(\d\d\.\d\d) · (.*)$/);const tid=m?m[1]:null,tekst=m?m[2]:l;
  FX.LOGGMERKER.forEach(r=>{const x=tekst.match(r.re);if(!x)return;const k=fxNodeFraNavn(x[1]);if(!k)return;fxMerkLogg[r.type+k+(r.varig?'':tid)]={type:r.type,k,tid,varig:r.varig}})});
 const ut=[];
 (G.vaktTips||[]).forEach(k=>{const a=FX.vaktStyrke(G,n[k]);if(a)ut.push({type:'vakt',k,a})});
 Object.values(fxMerkLogg).forEach(m=>{if(m.varig||m.tid===naa)ut.push(m)});
 return ut}
function fxOverlapp(a,b){return Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y))}
FX.tegnMerker=(G)=>{try{const svg=document.getElementById('svg');if(!svg||!G)return;const merker=fxSamleMerker(G);
 const sig=JSON.stringify(merker);let g=svg.querySelector('#fxmerk');if(g&&g.dataset.sig===sig)return;if(g)g.remove();if(!merker.length)return;
 const hind=[];const M=svg.getScreenCTM();const inv=M&&M.inverse();
 const tilSvg=el=>{const r=el.getBoundingClientRect();if(!r.width||!inv)return null;const p1=new DOMPoint(r.left,r.top).matrixTransform(inv),p2=new DOMPoint(r.right,r.bottom).matrixTransform(inv);return {x:Math.min(p1.x,p2.x),y:Math.min(p1.y,p2.y),w:Math.abs(p2.x-p1.x),h:Math.abs(p2.y-p1.y)}};
 svg.querySelectorAll('text,circle,rect,g[transform],image,use').forEach(el=>{if(el.closest('#fxmerk'))return;const b=tilSvg(el);const t=el.tagName==='text';if(!b||b.w>(t?700:220)||b.h>220)return;hind.push({x:b.x-(t?6:2),y:b.y-(t?4:2),w:b.w+(t?12:4),h:b.h+(t?8:4),vekt:t?8:(el.tagName==='circle'?3:1)})});
 const n=(window.KART||{}).nodes||{};let s='';
 const perNode={};merker.forEach(m=>{(perNode[m.k]=perNode[m.k]||[]).push(m)});
 for(const k in perNode){const v=n[k];if(!v)continue;
  perNode[k].sort((a,b)=>a.type==='vakt'?-1:1).forEach(m=>{
   const w=m.type==='vakt'?46:38,h=m.type==='vakt'?72:38;
   const C=[];[36,62,92,124].forEach(r=>[90,0,180,45,135,315,225,270,22,158,338,202].forEach(g=>{const t=g*Math.PI/180;C.push([Math.cos(t)*(r+w/2),Math.sin(t)*(r+h/2)])}));
   let best=null,bo=1e9;for(const [dx,dy] of C){const b={x:v.x+dx-w/2,y:v.y+dy-h/2,w,h};let o=Math.hypot(dx,dy)*.5;hind.forEach(q=>o+=fxOverlapp(b,q)*(q.vekt||1));if(o<bo){bo=o;best=b}}
   hind.push(Object.assign({vekt:30},best));const cx=best.x+w/2,cy=best.y+h/2;const avst=Math.hypot(cx-v.x,cy-v.y);if(avst>60){const ux=(cx-v.x)/avst,uy=(cy-v.y)/avst;s+=`<line x1="${v.x+ux*30}" y1="${v.y+uy*30}" x2="${cx-ux*Math.min(w,h)/2}" y2="${cy-uy*Math.min(w,h)/2}" stroke="#0a0f14" stroke-width="6" opacity=".7"/><line x1="${v.x+ux*30}" y1="${v.y+uy*30}" x2="${cx-ux*Math.min(w,h)/2}" y2="${cy-uy*Math.min(w,h)/2}" stroke="#efe4c8" stroke-width="2.5" stroke-dasharray="6 4"/>`}
   if(m.type==='vakt'){const kf=FX.VAKTFARGE[m.a]||'#efe4c8';s+=`<g><rect x="${best.x}" y="${best.y}" width="${w}" height="${h}" rx="9" fill="rgba(10,15,20,.8)" stroke="${kf}" stroke-width="2.5"/>`;s+=`<g transform="translate(${best.x+w/2-1} ${best.y+h/2+3}) scale(1.25)">${FX.VAKT.replace('KANT',kf)}</g>`;s+='</g>'}
   else s+=`<g transform="translate(${cx} ${cy}) scale(1.15)">${FX.MERKE[m.type]||''}</g>`;
  })}
 g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='fxmerk';g.dataset.sig=sig;g.setAttribute('pointer-events','none');g.innerHTML=s;svg.appendChild(g)}catch(e){}};
FX.vakter=()=>'';
(function(){const start=()=>{const m=document.getElementById('map');if(!m)return setTimeout(start,500);
 new MutationObserver(()=>{if(window.__G)FX.tegnMerker(__G())}).observe(m,{childList:true,subtree:true})};start()})();

/* Rutetegnforklaring nederst til venstre på kartet (felles; viser bare rutetyper episoden har) */
FX.RUTER=[['gate','Gate','<line x1="2" y1="8" x2="38" y2="8" stroke="#8a7350" stroke-width="3"/>'],
 ['bak','Bakgård – ingen kontroll','<line x1="2" y1="8" x2="38" y2="8" stroke="#0a0f14" stroke-width="9" opacity=".6" stroke-linecap="round"/><line x1="4" y1="8" x2="38" y2="8" stroke="#8fc27f" stroke-width="6" stroke-dasharray="1 12" stroke-linecap="round"/>'],
 ['elv','Elva – skjult for peilebilen','<line x1="3" y1="8" x2="37" y2="8" stroke="#1f5873" stroke-width="15" stroke-linecap="round"/><line x1="3" y1="8" x2="37" y2="8" stroke="#4f97b5" stroke-width="9" stroke-linecap="round"/><line class="fxflyt" x1="3" y1="8" x2="37" y2="8" stroke="#c9ecf7" stroke-width="2.5" stroke-dasharray="14 16"/>'],
 ['trikk','Trikk','<line x1="2" y1="8" x2="38" y2="8" stroke="#d9622b" stroke-width="9"/><line x1="2" y1="8" x2="38" y2="8" stroke="#121a22" stroke-width="2" stroke-dasharray="10 10"/>'],
 ['spor','Jernbane','<line x1="2" y1="8" x2="38" y2="8" stroke="#9aa3a8" stroke-width="10"/><line x1="2" y1="8" x2="38" y2="8" stroke="#121a22" stroke-width="4"/>'],
 ['vei','Landevei','<line x1="2" y1="8" x2="38" y2="8" stroke="#c9b48a" stroke-width="7"/><line x1="2" y1="8" x2="38" y2="8" stroke="#121a22" stroke-width="2"/>'],
 ['sti','Skogssti','<line x1="2" y1="8" x2="38" y2="8" stroke="#efe4c8" stroke-width="3" stroke-dasharray="10 7"/>'],
 ['baat','Båt','<line x1="2" y1="8" x2="38" y2="8" stroke="#4f97b5" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/>']];
FX.RUTENAVN={ep4:{elv:'Vannvei – skjult for havnepatruljen'},g2:{trikk:'Rutebil Skien–Porsgrunn – kontroll',elv:'Elva – skjult for peilebilen',bak:'Snarvei – kan høres (terning 1)'},g1:{trikk:'Rutebil – kontroll',elv:'Skienselva – skjult for peilebilen',bak:'Bakgård – en hund kan gjø (terning 1)'},g3:{trikk:'Rutebil – kontroll',elv:'Skienselva – skjult for peilebilen',bak:'Bakgård – en hund kan gjø (terning 1)'},g4:{trikk:'Rutebil – kontroll',elv:'Skienselva – skjult for peilebilen',bak:'Bakgård – en hund kan gjø (terning 1)'}};
FX.legende=()=>{try{const K=window.KART;const map=document.getElementById('map');if(!K||!map)return;let d=document.getElementById('fxleg');
 if(!d){d=document.createElement('div');d.id='fxleg';const p=map.parentElement;if(getComputedStyle(p).position==='static')p.style.position='relative';p.appendChild(d)}
 const r=FX.RUTER.filter(x=>Array.isArray(K[x[0]])&&K[x[0]].length);const nv=(FX.RUTENAVN[window.FX_EP]||{});const h=r.map(x=>`<span><svg width="2.6em" height="1.05em" viewBox="0 0 40 16" preserveAspectRatio="none">${x[2]}</svg>${nv[x[0]]||x[1]}</span>`).join('');if(d.dataset.h!==h){d.innerHTML=h;d.dataset.h=h};try{const p=d.parentElement.getBoundingClientRect(),m=map.getBoundingClientRect(),pp=document.getElementById('pungpanel');let v=m.left-p.left+14;if(pp){const r=pp.getBoundingClientRect();if(r.width&&r.top<m.bottom)v=Math.max(v,r.right-p.left+16)}d.style.left=v+'px';d.style.maxWidth=Math.max(220,m.right-p.left-v-14)+'px';
 /* skaler tegnforklaringen etter kartets størrelse, og hold den over BBC-tickeren */
 const tk=document.getElementById('fxtick');let bunn=14;if(tk&&tk.offsetHeight){const t=tk.getBoundingClientRect();if(t.top<m.bottom)bunn=Math.max(bunn,p.bottom-t.top+8)}d.style.bottom=bunn+'px';
 let f=Math.max(10,Math.min(20,m.width/62));d.style.fontSize=f+'px';
 for(let i=0;i<12&&d.offsetHeight>m.height*.16&&f>9;i++){f-=.5;d.style.fontSize=f+'px'}}catch(e){}
 try{FX.plasserPung()}catch(e){}}catch(e){}};
/* Radiotid-boksen (pung.js) skal ikke dekke BBC-tickeren, og skal skalere med skjermen */
FX.plasserPung=()=>{const pp=document.getElementById('pungpanel');if(!pp)return;const tk=document.getElementById('fxtick');
 let bunn=10;if(tk&&tk.offsetHeight){const t=tk.getBoundingClientRect();bunn=Math.max(10,window.innerHeight-t.top+8)}pp.style.bottom=bunn+'px';
 const f=Math.max(10,Math.min(18,window.innerWidth/110));pp.style.fontSize=f+'px';pp.style.maxWidth=Math.round(f*19)+'px'};
(function(){const st=document.createElement('style');st.textContent='.fxflyt{animation:fxflyt 2.4s linear infinite}@keyframes fxflyt{to{stroke-dashoffset:-60}}#fxleg{position:absolute;left:14px;bottom:62px;z-index:4;display:flex;flex-wrap:wrap;gap:.3em 1.4em;max-width:60%;padding:.4em .8em;border-radius:.6em;background:rgba(10,15,20,.72);font:15px/1.25 Georgia,serif;color:#efe4c8;pointer-events:none}#fxleg span{display:flex;align-items:center;gap:.5em;white-space:nowrap}#ov{z-index:30}';document.head.appendChild(st)})();

/* ===== Trikketur: kort film med bilder, trikkelyd og konduktøren som roper stoppet (felles for alle episoder) ===== */
FX.TRIKKBILDER=['https://cdn.aituber.app/e3fd4fbe-f467-46d9-aec6-8d59b6831215/image-fal-1797780888283-0.jpg','https://cdn.aituber.app/e3fd4fbe-f467-46d9-aec6-8d59b6831215/image-fal-1797780907912-1.jpg','https://cdn.aituber.app/e3fd4fbe-f467-46d9-aec6-8d59b6831215/image-fal-1797780907150-6.jpg','https://cdn.aituber.app/e3fd4fbe-f467-46d9-aec6-8d59b6831215/image-fal-1797780894768-4.jpg','https://cdn.aituber.app/e3fd4fbe-f467-46d9-aec6-8d59b6831215/image-fal-1797780904847-5.jpg','https://cdn.aituber.app/e3fd4fbe-f467-46d9-aec6-8d59b6831215/image-fal-1797780889014-3.jpg','https://cdn.aituber.app/e3fd4fbe-f467-46d9-aec6-8d59b6831215/image-fal-1797780894778-8.jpg','https://cdn.aituber.app/e3fd4fbe-f467-46d9-aec6-8d59b6831215/image-fal-1797780887386-10.jpg'];
FX.TRIKKFILMER=['https://cdn.aituber.app/98505e35-df59-4aa6-9621-adc7a9285bef/video-fal-h3-max-turbo-1797943064039-0.mp4','https://cdn.aituber.app/98505e35-df59-4aa6-9621-adc7a9285bef/video-fal-h3-max-turbo-1797943066251-1.mp4','https://cdn.aituber.app/98505e35-df59-4aa6-9621-adc7a9285bef/video-fal-h3-max-turbo-1797943062957-2.mp4'];
FX.TRIKKSTEMNING=['Konduktøren klipper billetten uten å se opp.','En tysk soldat står på bakre plattform og røyker.','Vinduene er dekket med blendingspapir. Bare en smal stripe lys slipper ut.','En kvinne med handlenett later som hun sover.','Strømavtakeren gnistrer i kontaktledningen over gata.','Noen har risset et lite V i treverket på benken.','Det er iskaldt i vognen. Pusten står som røyk.','Mannen foran deg har et Hird-merke på jakkeslaget.','På setet ligger Fritt Folk. Ingen rører den.','Trikken krenger i svingen, og skinnene hviner.','En gutt i for stor lue nikker nesten umerkelig til deg.','Konduktøren roper at det er siste avgang før portforbudet.'];
FX.slug=t=>(t||'').split('/')[0].trim().toLowerCase().replace(/ø/g,'o').replace(/å/g,'a').replace(/æ/g,'ae').replace(/ü/g,'u').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function fxTrikkVei(fra,til,kant){const K=window.KART||{};const e=K[kant||'trikk']||[];const nb={};e.forEach(([a,b])=>{(nb[a]=nb[a]||[]).push(b);(nb[b]=nb[b]||[]).push(a)});const prev={[fra]:null},q=[fra];while(q.length){const c=q.shift();if(c===til)break;(nb[c]||[]).forEach(n=>{if(!(n in prev)){prev[n]=c;q.push(n)}})}if(!(til in prev))return [til];const p=[];let c=til;while(c&&c!==fra){p.unshift(c);c=prev[c]}return p}
let fxTrikkAktiv=false,fxKo=[];
(function(){const st=document.createElement('style');st.textContent=`#fxtrikk{position:fixed;inset:0;z-index:60;background:#05080b;opacity:0;transition:opacity .6s;overflow:hidden;font-family:Georgia,serif;color:#efe4c8}#fxtrikk.on{opacity:1}
#fxtrikk .b{position:absolute;inset:-6%;background-size:cover;background-position:center;opacity:0;transition:opacity 1.2s;filter:sepia(.25) contrast(1.08) brightness(.82)}#fxtrikk .b.vis{opacity:1;animation:fxkb 7s ease-out forwards}@keyframes fxkb{from{transform:scale(1) translate(0,0)}to{transform:scale(1.12) translate(-2%,-1.5%)}}
#fxtrikk .sl{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,.75) 100%)}#fxtrikk .bar{position:absolute;left:0;right:0;height:9vh;background:#000}#fxtrikk .bar.t{top:0}#fxtrikk .bar.u{bottom:0}
#fxtrikk .topp{position:absolute;top:11vh;left:6vw;font:600 2.2vw "Special Elite","Courier New",monospace;letter-spacing:.2em;color:#e8a13a;text-shadow:0 2px 8px #000}
#fxtrikk .stopp{position:absolute;left:6vw;bottom:14vh;max-width:80vw;text-shadow:0 3px 14px #000}#fxtrikk .stopp small{display:block;font-size:1.6vw;letter-spacing:.15em;color:#c9b79a;text-transform:uppercase}#fxtrikk .stopp b{display:block;font-size:5.2vw;font-weight:400;line-height:1.05}
#fxtrikk .stem{position:absolute;right:6vw;top:11vh;max-width:34vw;text-align:right;font-style:italic;font-size:1.6vw;color:#e9dcc0;text-shadow:0 2px 8px #000;opacity:0;transition:opacity 1s}#fxtrikk .stem.vis{opacity:1}
#fxtrikk video.tv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1s;filter:sepia(.2) contrast(1.05) brightness(.9)}#fxtrikk video.tv.vis{opacity:1}#fxtrikk .hopp{position:absolute;right:6vw;bottom:11vh;font-size:1.1vw;color:#8a8070}`;document.head.appendChild(st)})();
const fxFlashOrig=()=>window.__fxFlash||window.flash;
FX.trikkTur=(fra,til,C)=>{try{C=C||{};const K=window.KART||{},n=K.nodes||{};if(!n[til])return;const vei=fxTrikkVei(fra,til,C.kant);
 if(typeof window.flash==='function'&&!window.__fxFlash){window.__fxFlash=window.flash;window.flash=function(o,ms){if(fxTrikkAktiv){fxKo.push([o,ms]);return}return window.__fxFlash(o,ms)}}
 fxTrikkAktiv=true;let d=document.getElementById('fxtrikk');if(d)d.remove();d=document.createElement('div');d.id='fxtrikk';
 const bilder=(C.bilder||FX.TRIKKBILDER).slice();const stem=(C.stem||FX.TRIKKSTEMNING).slice().sort(()=>Math.random()-.5).slice(0,2);
 d.innerHTML=bilder.map(u=>`<div class="b" style="background-image:url('${u}')"></div>`).join('')+(C.filmer||FX.TRIKKFILMER||[]).map((f,i)=>`<video class="tv" data-i="${i}" src="${f}" muted playsinline preload="auto"></video>`).join('')+`<div class="sl"></div><div class="bar t"></div><div class="bar u"></div><div class="topp">${C.tittel||'TRIKKEN'} · fra ${(n[fra]||{}).n||''}</div><div class="stem"></div><div class="stopp"><small>Neste stopp</small><b></b></div><div class="hopp">Klikk eller Enter = hopp over</div>`;
 document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));
 const vids=[...d.querySelectorAll('video.tv')];const film=vids.length>0;const vid={pause(){vids.forEach(v=>{try{v.pause()}catch(e){}})}};const visV=i=>{const v=vids[i];if(!v)return;try{v.currentTime=0;const p=v.play();p&&p.catch(()=>{})}catch(e){}v.classList.add('vis');vids.forEach((x,j)=>{if(j<i)setTimeout(()=>x.classList.remove('vis'),900)})};vids.forEach(v=>v.addEventListener('error',()=>v.remove()));const B=[...d.querySelectorAll('.b')];let bi=0;const visB=()=>{B.forEach((x,i)=>x.classList.toggle('vis',i===bi%B.length));bi++};visB();const bT=setInterval(visB,2200);
 const lyd=FX.lydPaa?FX.lydPaa():true;let sfx=null;if(lyd&&C.lyd!==null){sfx=FX.spillFil(C.lyd||FXB+'lyd/trikk/trikk.mp3',.8)}
 const st=d.querySelector('.stopp'),sm=st.querySelector('small'),sb=st.querySelector('b'),se=d.querySelector('.stem');
 const T=[];let t=900;if(film){visV(0);T.push(setTimeout(()=>visV(1),4200),setTimeout(()=>visV(2),6600))}
 vei.forEach((k,i)=>{const siste=i===vei.length-1;if(film)t=siste?7300:900+i*Math.min(2600,5800/Math.max(1,vei.length-1));T.push(setTimeout(()=>{sm.textContent=siste?'Stopp':'Neste stopp';sb.textContent=n[k].n;
   if(siste&&lyd&&!C.ingenRop){FX.spillFil(FXB+'lyd/'+(C.rop||'trikk')+'/'+FX.slug(n[k].n)+'.mp3',1.1)}},t));t+=siste?0:2600});
 T.push(setTimeout(()=>{se.textContent=stem[0];se.classList.add('vis')},1600));if(vei.length>1)T.push(setTimeout(()=>{se.classList.remove('vis');setTimeout(()=>{se.textContent=stem[1];se.classList.add('vis')},900)},5200));
 let ferdig=false;const slutt=()=>{if(ferdig)return;ferdig=true;fxTrikkAktiv=false;T.forEach(clearTimeout);clearInterval(bT);removeEventListener('keydown',tast,true);d.classList.remove('on');
  if(sfx)sfx.stopp(900);if(vid){try{vid.pause()}catch(e){}}
  setTimeout(()=>d.remove(),700);const ko=fxKo.splice(0);let tt=300;ko.forEach(([o,ms])=>{setTimeout(()=>window.__fxFlash(o,ms),tt);tt+=Math.min(ms||4000,4500)})};
 const tast=e=>{if(['Enter','Escape','Backspace',' '].includes(e.key)||e.keyCode===10009){e.preventDefault();e.stopPropagation();slutt()}};addEventListener('keydown',tast,true);d.addEventListener('click',slutt);
 T.push(setTimeout(slutt,film?10800:t+3800));
}catch(e){fxTrikkAktiv=false}};

/* ===== Båttur på elva i Grenland (G-episodene): kanalbåtene var Grenlands trikkeskinner.
   Klipp fra «Mysteriet på kanalen» (nr 1 og 2), uten tekst, flagg og ansikter, i mørk sepia. ===== */
FX.BAATFILMER=[1,2,3,4,5,6,7,8].map(i=>'/skyggefronten/film/baat/b'+i+'.mp4');
FX.BAATBILDER=[1,4,6,7].map(i=>'/skyggefronten/film/baat/b'+i+'.jpg');
FX.BAATSTEMNING=['Du sitter mellom vedsekkene på dekk, med lua godt ned.','Maskinisten fyrer med ved. Kullet går til tyskerne.','Lanternene er skrudd ned. Elva er svart.','En tysk soldat står ved rekka og røyker.','Skipperen nikker, men sier ingenting.','Det lukter tjære og våt ull.','Båten glir forbi tømmerlensene ved Klosterøya.','Ved slusa står en vakt med lommelykt.','Noen har gjemt en bunke aviser under en presenning.','Damptrompeten tuter én gang, kort.'];
FX.baatTur=(fra,til)=>{const f=FX.BAATFILMER.slice().sort(()=>Math.random()-.5).slice(0,3);
 return FX.trikkTur(fra,til,{kant:'elv',tittel:'BÅTEN',filmer:f,bilder:FX.BAATBILDER,stem:FX.BAATSTEMNING,lyd:null,ingenRop:true})};

/* ===== Rutebilen i Grenland (G-episodene): Grenland hadde ikke trikk; rutebilen kjørte på gengass (ved).
   Seks stillbilder i mørk sepia, folk sett bakfra. Sjåføren roper ut stoppestedet. ===== */
FX.RUTEBILBILDER=[1,2,3,4,5,6].map(i=>'/skyggefronten/film/rutebil/rb'+i+'.jpg');
FX.RUTEBILSTEMNING=['Gengassaggregatet bak på bilen ryker. Sjåføren fyrer med bjørkekubber.','Bilen hoster seg opp bakken i første gir.','Frontlyktene er blendet, bare en smal stripe lys.','Ved holdeplassen står en tysk soldat og ser på papirene.','Du sitter bakerst, med vesken på fanget.','Det lukter vedrøyk og våt ull.','En kone med melkespann ser ut av vinduet og sier ingenting.','Sjåføren hilser på alle, men ser ikke på noen.','Billetten koster 25 øre. Du betaler med mynt.','Elva glimter mellom tømmerlensene.'];
FX.rutebilTur=(fra,til)=>FX.trikkTur(fra,til,{kant:'trikk',tittel:'RUTEBILEN',filmer:[],bilder:FX.RUTEBILBILDER.slice().sort(()=>Math.random()-.5),stem:FX.RUTEBILSTEMNING,lyd:FXB+'lyd/rutebil/motor.mp3',rop:'rutebil'});

/* ===== Lyd via WebAudio (låses opp ved første klikk eller tastetrykk på fjernkontrollen) ===== */
const FXB=window.FX_BASE||'';
let fxAc=null;const fxBuf={};
function fxCtx(){if(!fxAc){try{fxAc=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(fxAc&&fxAc.state==='suspended'){try{fxAc.resume()}catch(e){}}return fxAc}
['click','keydown','touchstart'].forEach(ev=>addEventListener(ev,()=>fxCtx(),{capture:true,passive:true}));
FX.spillFil=(url,vol)=>{const h={g:null,s:null,stoppet:false,stopp(ms){h.stoppet=true;try{if(h.g&&fxAc){const t=fxAc.currentTime;h.g.gain.cancelScheduledValues(t);h.g.gain.setValueAtTime(h.g.gain.value,t);h.g.gain.linearRampToValueAtTime(0,t+(ms||600)/1000);setTimeout(()=>{try{h.s.stop()}catch(e){}},(ms||600)+50)}}catch(e){}}};
 const c=fxCtx();if(!c)return h;const spill=b=>{if(h.stoppet)return;try{const s=c.createBufferSource(),g=c.createGain();g.gain.value=vol==null?1:vol;s.buffer=b;s.connect(g);g.connect(c.destination);s.start();h.s=s;h.g=g}catch(e){}};
 if(fxBuf[url]){spill(fxBuf[url]);return h}
 fetch(url).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,nei)=>c.decodeAudioData(a,ok,nei))).then(b=>{fxBuf[url]=b;spill(b)}).catch(()=>{});return h};
/* forhåndslast trikkelyd og trikkefilm så de starter med en gang */
setTimeout(()=>{try{if(((window.KART||{}).trikk||[]).length)(FX.TRIKKFILMER||[]).forEach(u=>{const v=document.createElement('video');v.preload='auto';v.muted=true;v.src=u;v.style.display='none';document.body.appendChild(v)})}catch(e){}},6000);
setTimeout(()=>{try{if((window.KART||{}).trikk&&(window.KART.trikk||[]).length)fetch(FXB+'lyd/trikk/trikk.mp3').then(r=>r.arrayBuffer()).then(a=>{const c=fxCtx();if(c)c.decodeAudioData(a,b=>{fxBuf[FXB+'lyd/trikk/trikk.mp3']=b},()=>{})}).catch(()=>{})}catch(e){}},4000);

/* ===== Seierssekvens: stempel, rapport fra London, utmerkelse og neste oppdrag (felles for serie 1) ===== */
FX.EPINFO={
 ep1:{t:'Første dropp',s:'Oslo · januar 1944',b:'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769193202-0.jpg',
  rapport:'Radiodelene er i trygge hender. For første gang på måneder hører London Oslo igjen. Peilebilen fant ingenting.',neste:'ep2'},
 ep2:{t:'Lokomotivet',s:'Oslo øst · november 1944',b:'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769193179-1.jpg',
  rapport:'Toget sto stille i Lodalen. Lasten kom aldri fram til fronten, og ingen sivile ble skadet.',neste:'ep3'},
 ep3:{t:'Over grensen',s:'Østmarka · desember 1944',b:'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769193206-4.jpg',
  rapport:'Familien Strand krysset grensen ved daggry. Liv sover nå i en varm seng i Sverige.',neste:'ep4'},
 ep4:{t:'Havna',s:'Oslo havn · februar 1945',b:'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769189696-6.jpg',
  rapport:'Minene satt. Forsyningsskipet gikk aldri ut av Oslofjorden.',neste:'ep5'},
 ep5:{t:'Arkivet',s:'Oslo · 7. mai 1945',b:'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769189860-8.jpg',
  rapport:'Arkivet er reddet. Navnene på alle som hjalp, er trygge – og bålet i bakgården brenner uten dem.',neste:'g1'},
 g1:{t:'Radioen i veggen',s:'Skien · september 1941',b:'/skyggefronten/bilder/g1/radio.jpg',ny:'Ny serie · Grenland'}};
FX.TEASER={
 ep2:'Radioen virker. London sender en ny ordre: et tysk tog med ammunisjon går fra Lodalen i natt. Det må stoppes – men det er sivile om bord.',
 ep3:'Lokfører Strand er avslørt. Familien hans må ut av landet før daggry. Hundepatruljen er allerede ute i Østmarka.',
 ep4:'Familien er trygg. Men i Oslo havn laster et tysk forsyningsskip i ly av mørket. Det får aldri gå ut.',
 ep5:'Krigen nærmer seg slutten. Tyskerne har begynt å brenne arkivene sine – og navnene på alle dere har hjulpet ligger der.',
 g1:'Freden er kommet. Men historien om nyhetene som holdt folket oppe, er ikke fortalt. Skien, høsten 1941: en radio er gjemt i veggen.'};
(function(){const st=document.createElement('style');st.textContent=`#fxseier{position:fixed;inset:0;z-index:90;background:#05080b;color:#efe4c8;font-family:Georgia,serif;overflow:hidden;opacity:0;transition:opacity .8s}#fxseier.on{opacity:1}
#fxseier .bg{position:absolute;inset:-5%;background-size:cover;background-position:center;filter:sepia(.35) brightness(.45);animation:fxkb2 30s ease-out forwards}@keyframes fxkb2{from{transform:scale(1)}to{transform:scale(1.12)}}
#fxseier .vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,0,0,.1) 30%,rgba(0,0,0,.85) 100%)}
#fxseier .stempel{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%) rotate(-8deg) scale(4);opacity:0;font:700 6.4vw "Special Elite","Courier New",monospace;letter-spacing:.06em;color:#c8322a;border:.5vw solid #c8322a;padding:.6vw 2vw;border-radius:.6vw;text-shadow:0 0 1px #c8322a;mix-blend-mode:screen;transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .2s}
#fxseier .stempel.ned{transform:translate(-50%,-50%) rotate(-8deg) scale(1);opacity:.92}#fxseier .stempel.opp{top:16%;transform:translate(-50%,-50%) rotate(-8deg) scale(.45);transition:all .9s ease}
#fxseier .tlg{position:absolute;left:8vw;top:30vh;width:44vw;background:#e9dcc0;color:#1a1208;padding:2vw 2.4vw;box-shadow:0 1vw 3vw rgba(0,0,0,.7);transform:rotate(-1.2deg);opacity:0;transition:opacity .8s}#fxseier .tlg.vis{opacity:1}
#fxseier .tlg h3{margin:0 0 .6vw;font:700 1.3vw "Courier New",monospace;letter-spacing:.3em;color:#7a1d15}#fxseier .tlg p{font:1.45vw/1.5 "Courier New",monospace;margin:0;min-height:8vw;white-space:pre-wrap}
#fxseier .stat{position:absolute;right:8vw;top:30vh;width:32vw;opacity:0;transition:opacity .8s}#fxseier .stat.vis{opacity:1}#fxseier .stat div{display:flex;justify-content:space-between;font-size:1.6vw;padding:.5vw 0;border-bottom:1px solid rgba(239,228,200,.25)}#fxseier .stat b{color:#e8a13a;font-weight:400}
#fxseier .stjerner{font-size:4.2vw;letter-spacing:.3em;margin-top:1.4vw;text-align:center;color:#e8a13a;text-shadow:0 0 1.5vw rgba(232,161,58,.6)}#fxseier .stjerner i{font-style:normal;color:#3a3226;text-shadow:none}#fxseier .grad{text-align:center;font-size:1.5vw;color:#c9b79a;margin-top:.3vw}
#fxseier .neste{position:absolute;inset:0;opacity:0;pointer-events:none;transition:opacity 1.2s}#fxseier .neste.vis{opacity:1;pointer-events:auto}
#fxseier .neste .nb{position:absolute;inset:-5%;background-size:cover;background-position:center;filter:sepia(.25) brightness(.6);animation:fxkb2 25s ease-out forwards}
#fxseier .neste .tx{position:absolute;left:7vw;bottom:13vh;max-width:62vw;text-shadow:0 .3vw 1.4vw #000}#fxseier .neste small{display:block;font:1.5vw "Special Elite","Courier New",monospace;letter-spacing:.35em;color:#e8a13a}
#fxseier .neste h2{font-size:5.6vw;font-weight:400;margin:.3vw 0}#fxseier .neste .sted{font-size:1.7vw;color:#c9b79a;letter-spacing:.1em}#fxseier .neste p{font-size:1.9vw;line-height:1.45;margin:1.2vw 0 1.6vw}
#fxseier .laas{position:absolute;right:7vw;top:12vh;font:700 2.4vw "Special Elite","Courier New",monospace;color:#7fc27a;border:.3vw solid #7fc27a;padding:.4vw 1.2vw;transform:rotate(6deg) scale(3);opacity:0;transition:all .4s cubic-bezier(.2,1.6,.4,1)}#fxseier .laas.ned{transform:rotate(6deg) scale(1);opacity:.95}
#fxseier .knapper{display:flex;gap:1vw;flex-wrap:wrap}#fxseier .knapper button{font:1.6vw Georgia,serif;padding:.8vw 1.8vw;border-radius:.4vw;border:2px solid #e8a13a;background:rgba(10,15,20,.75);color:#efe4c8;cursor:pointer}#fxseier .knapper button.hoved{background:#e8a13a;color:#1a1208}#fxseier .knapper button:focus{outline:.25vw solid #fff;outline-offset:.2vw}
#fxseier .hopp{position:absolute;right:2vw;bottom:2vh;font-size:1vw;color:#8a8070}`;document.head.appendChild(st)})();
function fxTone(c,f,t0,d,v,type){const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.value=f;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.015);g.gain.setValueAtTime(v,t0+d-.03);g.gain.linearRampToValueAtTime(0,t0+d);o.start(t0);o.stop(t0+d+.05)}
function fxStempelLyd(){const c=fxCtx();if(!c||!(FX.lydPaa?FX.lydPaa():true))return;const t=c.currentTime,b=c.createBuffer(1,c.sampleRate*.25,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,6);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.frequency.value=600;g.gain.value=1.2;s.buffer=b;s.connect(f);f.connect(g);g.connect(c.destination);s.start(t);fxTone(c,70,t,.25,.5,'sine')}
function fxMorseV(start){const c=fxCtx();if(!c||!(FX.lydPaa?FX.lydPaa():true))return;let t=c.currentTime+(start||0);const u=.11;[1,1,1,3].forEach(l=>{fxTone(c,620,t,u*l,.16,'sine');t+=u*l+u})}/* · · · – = V */
function fxSkrivUt(el,txt,ms,ferdig){let i=0;const c=fxCtx();const tt=setInterval(()=>{el.textContent=txt.slice(0,++i);if(c&&i%2===0&&(FX.lydPaa?FX.lydPaa():true)&&txt[i-1]!==' '){fxTone(c,1800+Math.random()*400,c.currentTime,.012,.05,'square')}if(i>=txt.length){clearInterval(tt);ferdig&&ferdig()}},ms);return tt}
FX.seierSekvens=(G)=>{try{const EPN=window.FX_EP||'ep1';const info=FX.EPINFO[EPN]||{t:document.title,b:''};const nk=info.neste,ni=FX.EPINFO[nk];
 if(document.getElementById('fxseier'))return;
 const ps=Object.values((G&&G.players)||{}).filter(p=>p.role||p.name);const tatt=ps.filter(p=>p.arrested).length;const alarm=(G&&G.alarm)||0;const runde=(G&&G.round)||0;const maks=(G&&G.maxRound)||(G&&G.opts&&G.opts.rounds)||0;
 let st=3;if(alarm>=4)st--;if(alarm>=7)st--;if(tatt>0)st--;if(maks&&runde>=maks)st--;st=Math.max(1,Math.min(3,st));
 const grad=['','Oppdraget lyktes – med nød og neppe','Godt utført, agenter','Mesterlig – London er imponert'][st];
 try{const k='sf-stjerner-'+EPN;const f=+localStorage.getItem(k)||0;if(st>f)localStorage.setItem(k,String(st));localStorage.setItem('sf-spilt-'+EPN,'1')}catch(e){}
 const klokke=(window.hh&&runde)?hh(runde):'';
 const d=document.createElement('div');d.id='fxseier';
 d.innerHTML=`<div class="bg" style="background-image:url('${info.b}')"></div><div class="vig"></div><div class="stempel">OPPDRAG FULLFØRT</div>
 <div class="tlg"><h3>TELEGRAM FRA LONDON</h3><p></p></div>
 <div class="stat"><div><span>Oppdrag</span><b>${info.t||''}</b></div>${klokke?`<div><span>Klokka</span><b>${klokke}</b></div>`:''}${runde?`<div><span>Runder brukt</span><b>${runde}${maks?' av '+maks:''}</b></div>`:''}<div><span>Alarmnivå</span><b>${alarm} av 10</b></div><div><span>Agenter tatt</span><b>${tatt}</b></div>
  <div class="stjerner">${'★'.repeat(st)}<i>${'★'.repeat(3-st)}</i></div><div class="grad">${grad}</div></div>
 ${ni?`<div class="neste"><div class="nb" style="background-image:url('${ni.b}')"></div><div class="vig"></div><div class="laas">LÅST OPP</div><div class="tx"><small>${ni.ny?ni.ny.toUpperCase()+' · ':''}NESTE OPPDRAG</small><h2>${ni.t}</h2><div class="sted">${ni.s}</div><p>${FX.TEASER[nk]||''}</p>
  <div class="knapper"><button class="hoved" data-g="start">Start neste oppdrag</button><button data-g="igjen">Se seiersfilmen igjen</button><button data-g="lukk">Tilbake til brettet</button></div></div></div>`:`<div class="neste"><div class="tx"><div class="knapper"><button class="hoved" data-g="lukk">Tilbake til brettet</button></div></div></div>`}
 <div class="hopp">OK = videre</div>`;
 document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));
 const T=[];let steg=0;const stp=d.querySelector('.stempel'),tlg=d.querySelector('.tlg'),sta=d.querySelector('.stat'),nes=d.querySelector('.neste');let skriv=null;
 const rapport=`STOPP. ${(info.rapport||'Oppdraget lyktes.').toUpperCase()} STOPP. VEL GJORT. STOPP. LONDON`;
 const vis=n=>{steg=n;if(n===1){stp.classList.add('ned');fxStempelLyd()}
  if(n===2){stp.classList.add('opp');tlg.classList.add('vis');fxMorseV(.2);skriv=fxSkrivUt(tlg.querySelector('p'),rapport,38)}
  if(n===3){if(skriv){clearInterval(skriv);tlg.querySelector('p').textContent=rapport}sta.classList.add('vis');fxMorseV(0)}
  if(n===4){[stp,tlg,sta].forEach(x=>{x.style.transition='opacity .8s';x.style.opacity='0'});nes.classList.add('vis');d.querySelector('.hopp').style.display='none';setTimeout(()=>{const l=d.querySelector('.laas');if(l){l.classList.add('ned');fxStempelLyd()}},900);setTimeout(()=>{const b=d.querySelector('.knapper button');b&&b.focus()},1200)}};
 T.push(setTimeout(()=>vis(1),700),setTimeout(()=>vis(2),2200),setTimeout(()=>vis(3),2200+rapport.length*38+900),setTimeout(()=>vis(4),2200+rapport.length*38+7500));
 const lukk=()=>{T.forEach(clearTimeout);removeEventListener('keydown',tast,true);d.classList.remove('on');setTimeout(()=>d.remove(),800)};
 d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(steg<4){T.forEach(clearTimeout);for(let i=steg+1;i<=4;i++)vis(i)}return}const g=b.dataset.g;
  if(g==='start'){location.href=nk==='g1'?FXB+'g1/tv.html':FXB+(nk==='ep1'?'tv.html':nk+'/tv.html')}
  if(g==='igjen'){const f=FX.seierFilm&&FX.seierFilm();lukk();if(f){const v=document.createElement('div');v.id='fxvis2';v.style.cssText='position:fixed;inset:0;z-index:95;background:#000;display:flex;align-items:center;justify-content:center';v.innerHTML=`<video src="${f}" autoplay playsinline style="max-width:100%;max-height:100%"></video>`;document.body.appendChild(v);const vd=v.querySelector('video');const ut=()=>{v.remove();removeEventListener('keydown',kt,true)};const kt=e=>{e.preventDefault();e.stopPropagation();ut()};vd.onended=ut;v.onclick=ut;addEventListener('keydown',kt,true);vd.play().catch(()=>{vd.controls=true})}}
  if(g==='lukk')lukk()});
 const tast=e=>{const k=e.key;if(steg<4&&(k==='Enter'||k===' ')){e.preventDefault();e.stopPropagation();T.forEach(clearTimeout);for(let i=steg+1;i<=4;i++)vis(i);return}
  if(steg>=4){const bs=[...d.querySelectorAll('.knapper button')];const i=bs.indexOf(document.activeElement);
   if(k==='ArrowRight'||k==='ArrowDown'){e.preventDefault();e.stopPropagation();(bs[i+1]||bs[0]).focus()}
   if(k==='ArrowLeft'||k==='ArrowUp'){e.preventDefault();e.stopPropagation();(bs[i-1]||bs[bs.length-1]).focus()}
   if(k==='Enter'){e.preventDefault();e.stopPropagation();(document.activeElement&&bs.includes(document.activeElement)?document.activeElement:bs[0]).click()}
   if(k==='Escape'||k==='Backspace'||e.keyCode===10009){e.preventDefault();e.stopPropagation();lukk()}}};
 addEventListener('keydown',tast,true);
}catch(e){console.log('seier',e)}};
/* Start sekvensen når seiersfilmen er ferdig (eller lukket) */
setInterval(()=>{try{const G=window.__G&&window.__G();if(!G||!G.over){window.__fxSeierVist=null;return}
 const tapt=/mislyktes|tatt|sprengt|Tapt|taus/i.test(G.over.h+' '+G.over.p);if(tapt)return;const nk=G.over.h+'|'+G.over.p;if(window.__fxSeierVist===nk)return;
 if(!window.__fxSeierT0||window.__fxSeierT0.k!==nk)window.__fxSeierT0={k:nk,t:Date.now()};
 const film=document.getElementById('fxvis');const vent=Date.now()-window.__fxSeierT0.t;
 if(film){window.__fxSeierT0.sett=1;return}
 if((window.__fxSeierT0.sett&&vent>800)||vent>9000){window.__fxSeierVist=nk;FX.seierSekvens(G)}}catch(e){}},700);

/* ===== Arrestasjonsscene på TV (felles for alle episoder) ===== */
FX.ARRESTFILMER=['https://cdn.aituber.app/5c93fef8-00a7-4d9c-95e9-d37e6be33fb6/video-fal-h3-max-turbo-1797944429638-0.mp4','https://cdn.aituber.app/5c93fef8-00a7-4d9c-95e9-d37e6be33fb6/video-fal-h3-max-turbo-1797944430208-1.mp4'];
FX.AVHORFILM='https://cdn.aituber.app/5c93fef8-00a7-4d9c-95e9-d37e6be33fb6/video-fal-h3-max-turbo-1797944431664-2.mp4';
FX.F24FILMER={g4:'https://cdn.aituber.app/5c93fef8-00a7-4d9c-95e9-d37e6be33fb6/video-fal-h3-max-turbo-1797944432941-3.mp4',g1:'https://cdn.aituber.app/5c93fef8-00a7-4d9c-95e9-d37e6be33fb6/video-fal-h3-max-turbo-1797944432941-3.mp4',g2:'https://cdn.aituber.app/5c93fef8-00a7-4d9c-95e9-d37e6be33fb6/video-fal-h3-max-turbo-1797944432941-3.mp4',g3:'https://cdn.aituber.app/5c93fef8-00a7-4d9c-95e9-d37e6be33fb6/video-fal-h3-max-turbo-1797944432941-3.mp4',ep1:'https://cdn.aituber.app/5c93fef8-00a7-4d9c-95e9-d37e6be33fb6/video-fal-h3-max-turbo-1797944435600-4.mp4',ep2:'https://cdn.aituber.app/49ed1b31-2073-4631-a1ba-6841392ed565/video-fal-h3-max-turbo-1797944643697-4.mp4',ep3:'https://cdn.aituber.app/49ed1b31-2073-4631-a1ba-6841392ed565/video-fal-h3-max-turbo-1797944643477-5.mp4',ep4:'https://cdn.aituber.app/49ed1b31-2073-4631-a1ba-6841392ed565/video-fal-h3-max-turbo-1797944643996-8.mp4',ep5:'https://cdn.aituber.app/49ed1b31-2073-4631-a1ba-6841392ed565/video-fal-h3-max-turbo-1797944645303-9.mp4'};
FX.MORSEFILM='https://cdn.aituber.app/49ed1b31-2073-4631-a1ba-6841392ed565/video-fal-h3-max-turbo-1797944651243-0.mp4';
FX.UTEFILM='https://cdn.aituber.app/49ed1b31-2073-4631-a1ba-6841392ed565/video-fal-h3-max-turbo-1797944649378-3.mp4';
(function(){const st=document.createElement('style');st.textContent=`#fxarrest{position:fixed;inset:0;z-index:88;background:#05080b;opacity:0;transition:opacity .5s;overflow:hidden;font-family:Georgia,serif;color:#efe4c8}#fxarrest.on{opacity:1}
#fxarrest video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .8s;filter:sepia(.2) contrast(1.08) brightness(.85)}#fxarrest video.vis{opacity:1}
#fxarrest .vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 35%,rgba(0,0,0,.85) 100%)}
#fxarrest .st{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) rotate(-7deg) scale(4);opacity:0;font:700 8vw "Special Elite","Courier New",monospace;color:#d8362c;border:.6vw solid #d8362c;padding:.4vw 2.2vw;border-radius:.6vw;transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .2s}
#fxarrest .st.ned{transform:translate(-50%,-50%) rotate(-7deg) scale(1);opacity:.95}
#fxarrest .tx{position:absolute;left:0;right:0;bottom:12vh;text-align:center;opacity:0;transition:opacity .8s;text-shadow:0 .3vw 1.2vw #000}#fxarrest .tx.vis{opacity:1}#fxarrest .tx b{display:block;font-size:4vw;font-weight:400}#fxarrest .tx small{font-size:1.8vw;color:#c9b79a;letter-spacing:.1em}`;document.head.appendChild(st)})();
function fxBrak(){const c=fxCtx();if(!c||!(FX.lydPaa?FX.lydPaa():true))return;const t=c.currentTime;for(let k=0;k<2;k++){const b=c.createBuffer(1,c.sampleRate*.35,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,4);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();f.type='lowpass';f.frequency.value=900;g.gain.value=1.4;s.buffer=b;s.connect(f);f.connect(g);g.connect(c.destination);s.start(t+k*.42)}fxTone(c,55,t,.6,.5,'sawtooth')}
FX.arrestScene=(p)=>{try{if(document.getElementById('fxarrest'))return;if(document.getElementById('fxtrikk')){setTimeout(()=>FX.arrestScene(p),2500);return}
 if(typeof window.flash==='function'&&!window.__fxFlash){window.__fxFlash=window.flash;window.flash=function(o,ms){if(fxTrikkAktiv){fxKo.push([o,ms]);return}return window.__fxFlash(o,ms)}}
 fxTrikkAktiv=true;const EPN=window.FX_EP||'ep1';const sted=String(EPN).startsWith('g')?'Politikammeret i Skien':'Møllergata 19';
 const d=document.createElement('div');d.id='fxarrest';d.innerHTML=(FX.ARRESTFILMER||[]).map(u=>`<video src="${u}" muted playsinline preload="auto"></video>`).join('')+`<div class="vig"></div><div class="st">ARRESTERT</div><div class="tx"><b>${(p.role||p.name||'Agenten')}</b><small>FØRT TIL ${sted.toUpperCase()}</small></div>`;
 document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));const vs=[...d.querySelectorAll('video')];
 const spill=i=>{const v=vs[i];if(!v)return;try{v.currentTime=0;const q=v.play();q&&q.catch(()=>{})}catch(e){}v.classList.add('vis');vs.forEach((x,j)=>{if(j!==i)setTimeout(()=>x.classList.remove('vis'),800)})};
 const T=[];const film=vs.length>0;if(film){spill(0);if(vs[1])T.push(setTimeout(()=>spill(1),5200))}
 T.push(setTimeout(()=>{d.querySelector('.st').classList.add('ned');fxBrak()},film?2600:600),setTimeout(()=>d.querySelector('.tx').classList.add('vis'),film?3600:1500));
 const slutt=()=>{T.forEach(clearTimeout);removeEventListener('keydown',tast,true);d.classList.remove('on');setTimeout(()=>d.remove(),600);fxTrikkAktiv=false;const ko=fxKo.splice(0);let tt=300;ko.forEach(([o,ms])=>{setTimeout(()=>window.__fxFlash(o,ms),tt);tt+=Math.min(ms||4000,4500)})};
 const tast=e=>{if(['Enter','Escape','Backspace',' '].includes(e.key)||e.keyCode===10009){e.preventDefault();e.stopPropagation();slutt()}};addEventListener('keydown',tast,true);
 T.push(setTimeout(slutt,film?10500:5500));
}catch(e){fxTrikkAktiv=false}};
(function(){let kjent=null;setInterval(()=>{try{const G=window.__G&&window.__G();if(!G||!G.started){kjent=null;return}
 const tatt=Object.entries(G.players||{}).filter(([id,p])=>p.arrested).map(([id])=>id);
 if(kjent===null){kjent=new Set(tatt);return}
 const nye=tatt.filter(id=>!kjent.has(id));kjent=new Set(tatt);
 if(nye.length&&!document.getElementById('fxtrikk'))FX.arrestScene(G.players[nye[0]])}catch(e){}},600)})();

/* ===== Korte fengselsklipp: Fange nr. 24 og cella ===== */
FX.klipp=(url,tittel,under,ms)=>{try{if(!url||document.getElementById('fxklipp')||document.getElementById('fxarrest'))return;if(document.getElementById('fxtrikk')||document.getElementById('fxseier')){setTimeout(()=>FX.klipp(url,tittel,under,ms),2500);return}
 if(typeof window.flash==='function'&&!window.__fxFlash){window.__fxFlash=window.flash;window.flash=function(o,m){if(fxTrikkAktiv){fxKo.push([o,m]);return}return window.__fxFlash(o,m)}}
 fxTrikkAktiv=true;const d=document.createElement('div');d.id='fxarrest';d.dataset.klipp='1';
 d.innerHTML=`<video src="${url}" muted playsinline preload="auto" class="vis"></video><div class="vig"></div><div class="tx vis"><b>${tittel||''}</b><small>${under||''}</small></div>`;
 document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));const v=d.querySelector('video');try{const q=v.play();q&&q.catch(()=>{})}catch(e){}
 const slutt=()=>{clearTimeout(T);removeEventListener('keydown',tast,true);d.classList.remove('on');setTimeout(()=>d.remove(),600);fxTrikkAktiv=false;const ko=fxKo.splice(0);let tt=300;ko.forEach(([o,m])=>{setTimeout(()=>window.__fxFlash(o,m),tt);tt+=Math.min(m||4000,4500)})};
 const tast=e=>{if(['Enter','Escape','Backspace',' '].includes(e.key)||e.keyCode===10009){e.preventDefault();e.stopPropagation();slutt()}};addEventListener('keydown',tast,true);
 const T=setTimeout(slutt,ms||7500);
}catch(e){fxTrikkAktiv=false}};
(function(){let n=-1,vist={};setInterval(()=>{try{const G=window.__G&&window.__G();if(!G||!G.started||!G.log||!G.log.length){n=-1;return}
 const L=G.log,sist=L[L.length-1];if(n<0){n=sist;return}if(sist===n)return;const i=L.lastIndexOf(n);const ny=i>=0?L.slice(i+1):L.slice(-1);n=sist;
 for(const t of ny.slice(-3)){const s=String(t);const ep=String(window.FX_EP||'ep1').toLowerCase();
  if(/Fange nr\. 24/.test(s)&&!vist.f24){vist.f24=1;FX.klipp(FX.F24FILMER[ep]||FX.F24FILMER.ep1,'Fange nr. 24','HAN SITTER FOR BAGATELLER – SIER HAN')}
  else if(/kom seg ut av/.test(s)&&FX.UTEFILM){FX.klipp(FX.UTEFILM,'Ute igjen','PORTEN GÅR OPP',6500)}
  else if(/røpet seg|hørte vaktskiftet/.test(s)&&FX.MORSEFILM&&!vist.m){vist.m=1;FX.klipp(FX.MORSEFILM,'Bank i veggen','TIPS FRA INNSIDEN',6000)}}
}catch(e){}},900)})();

/* ===== Fengsler og fangeleirer på brettet + «Symboler»-meny (felles for alle episoder) =====
   Kilder: lokalhistoriewiki «Fengsler og fangeleire under andre verdenskrig» (Etterstad, Grini, Akershus, Møllergata 19),
   Porsgrunn bibliotek «Den utenlandske arbeidskraft på Nordisk Lettmetall» (Lager Franken, Hovenga), norvegica.com (krigsfangeleir på Herøya). */
FX.MERKE.fengsel='<circle r="17" fill="#1b1f24" stroke="#c9b79a" stroke-width="3"/><rect x="-9" y="-9" width="18" height="18" fill="#3a2f22" stroke="#c9b79a" stroke-width="1.5"/><path d="M-4.5 -9V9M0 -9V9M4.5 -9V9" stroke="#efe4c8" stroke-width="2"/>';
FX.MERKE.krigsfanger='<circle r="17" fill="#1b1f24" stroke="#b3322a" stroke-width="3"/><path d="M-11 9V-2M11 9V-2M-11 1H11M-11 6H11" stroke="#c9b79a" stroke-width="1.6"/><path d="M-9 1l2 -2M-4 1l2 -2M1 1l2 -2M6 1l2 -2M-9 6l2 -2M-4 6l2 -2M1 6l2 -2M6 6l2 -2" stroke="#efe4c8" stroke-width="1.2"/><path d="M-3 -2V-11H3V-2" fill="#5a4a36" stroke="#efe4c8" stroke-width="1.3"/><path d="M-5 -11H5L0 -15Z" fill="#efe4c8"/>';

FX.MERKE.flak='<circle r="17" fill="#1b1f24" stroke="#b3322a" stroke-width="3"/><path d="M-10 9 H10 M-7 9 L-3 3 H3 L7 9" stroke="#c9b79a" stroke-width="2" fill="none"/><path d="M-1 3 L9 -12" stroke="#efe4c8" stroke-width="3.2" stroke-linecap="round"/><circle cx="0" cy="3" r="3" fill="#c9b79a"/><path d="M-11 -6 l3 -3 M-8 -12 l1 -4 M-14 -11 l-1 -3" stroke="#e8a13a" stroke-width="1.5"/>';
FX.MERKE.leir='<circle r="17" fill="#1b1f24" stroke="#8a8f7a" stroke-width="3"/><path d="M-11 9 V-1 L0 -9 L11 -1 V9 Z" fill="#4a4f42" stroke="#efe4c8" stroke-width="1.5"/><rect x="-3" y="2" width="6" height="7" fill="#1b1f24"/><path d="M-8 -1 H8" stroke="#c9b79a" stroke-width="1"/>';
FX.MERKE.skip='<circle r="17" fill="#1b1f24" stroke="#6b7f99" stroke-width="3"/><path d="M-13 3 H13 L9 9 H-9 Z" fill="#5d6670" stroke="#efe4c8" stroke-width="1.4"/><rect x="-6" y="-4" width="10" height="7" fill="#5d6670" stroke="#efe4c8" stroke-width="1.2"/><path d="M1 -4 V-11 M-3 -8 H5" stroke="#efe4c8" stroke-width="1.4"/><path d="M-12 12 q3 -2 6 0 t6 0 t6 0 t6 0" stroke="#6b9fcf" stroke-width="1.4" fill="none"/>';
FX.MERKE.vaktpost='<circle r="17" fill="#1b1f24" stroke="#b3322a" stroke-width="3"/><path d="M-9 10 V-4 L-4 -11 H4 L9 -4 V10" fill="none" stroke="#c9b79a" stroke-width="1.6"/><circle cx="0" cy="-3" r="3.2" fill="#8a8f7a"/><path d="M-3.5 -4.5 h7" stroke="#2a2d2a" stroke-width="2"/><path d="M-4 9 V2 Q0 -1 4 2 V9" fill="#6b7259"/>';
FX.MERKE.milorg='<circle r="17" fill="#1b2a1d" stroke="#55765a" stroke-width="3"/><g transform="translate(-9 -7) scale(.8)"><rect width="22" height="16" fill="#ba0c2f"/><rect x="6" width="4" height="16" fill="#fff"/><rect y="6" width="22" height="4" fill="#fff"/><rect x="7" width="2" height="16" fill="#00205b"/><rect y="7" width="22" height="2" fill="#00205b"/></g><path d="M-9 13 L9 6 M-9 6 L9 13" stroke="#efe4c8" stroke-width="1.6"/>';
FX.FANGER={
 ep1:{noder:[['MOL','fengsel'],['AKH','fengsel'],['VIC','vaktpost'],['STO','vaktpost'],['AKH','vaktpost'],['MOL','vaktpost']],kant:[
  {t:'krigsfanger',n:'Etterstad',u:'tysk forsyningsleir og krigsfangeleir 1942–45',km:3,x:1555,y:735,a:0},
  {t:'fengsel',n:'Grini',u:'fangeleir for nordmenn',km:10,x:45,y:470,a:180},
  {t:'leir',n:'Frognerleiren',u:'SS-leir',km:1.5,x:60,y:50,a:200},
  {t:'flak',n:'Ekebergsletta',u:'batteri «Anton»: 18 tunge luftvernkanoner',inne:1,x:1280,y:985},
  {t:'flak',n:'Korsvolltoppen',u:'6 tunge luftvernkanoner',km:3,x:1300,y:45,a:270},
  {t:'flak',n:'Bygdøy / Lysodden',u:'luftvernbatteri',km:3,x:45,y:930,a:180},
  {t:'skip',n:'Amerikalinjens kai',u:'«Donau» gikk herfra med 529 jøder 26.11.1942',inne:1,x:760,y:965},
  {t:'milorg',n:'Nordmarka',u:'Milorg-slipp: Snøkollen, Langpiperen',km:10,x:530,y:45,a:270}]},
 ep4:{noder:[['MOL','fengsel'],['AKH','fengsel'],['HOV','leir'],['EKE','flak'],['KON','flak'],['VIC','vaktpost'],['STO','vaktpost'],['AKH','vaktpost'],['MOL','vaktpost'],['VIP','vaktpost'],['SJU','vaktpost']],kant:[
  {t:'krigsfanger',n:'Etterstad',u:'tysk forsyningsleir og krigsfangeleir 1942–45',km:3,x:1555,y:700,a:0},
  {t:'fengsel',n:'Grini',u:'fangeleir for nordmenn',km:10,x:45,y:470,a:180},
  {t:'leir',n:'Frognerleiren',u:'SS-leir',km:1.5,x:60,y:50,a:200},
  {t:'flak',n:'Korsvolltoppen',u:'6 tunge luftvernkanoner',km:3,x:1300,y:45,a:270},
  {t:'flak',n:'Bygdøy / Lysodden',u:'luftvernbatteri',km:3,x:45,y:880,a:180},
  {t:'skip',n:'«Donau» · «Rolandseck»',u:'minelagt av Oslogjengen jan. 1945',inne:1,x:560,y:960},
  {t:'milorg',n:'Nordmarka',u:'Milorg-slipp: Langpiperen, Båhusseter',km:10,x:530,y:45,a:270}]},
 ep5:{noder:[['MOL','fengsel'],['AKH','fengsel'],['VIC','vaktpost'],['STO','vaktpost'],['AKH','vaktpost'],['MOL','vaktpost']],kant:[
  {t:'krigsfanger',n:'Etterstad',u:'tysk forsyningsleir og krigsfangeleir 1942–45',km:3,x:1555,y:735,a:0},
  {t:'fengsel',n:'Grini',u:'fangeleir for nordmenn',km:10,x:45,y:470,a:180},
  {t:'leir',n:'Frognerleiren',u:'SS-leir',km:1.5,x:60,y:50,a:200},
  {t:'flak',n:'Ekebergsletta',u:'batteri «Anton»: 18 tunge luftvernkanoner',inne:1,x:1280,y:985},
  {t:'flak',n:'Korsvolltoppen',u:'6 tunge luftvernkanoner',km:3,x:1300,y:45,a:270},
  {t:'flak',n:'Bygdøy / Lysodden',u:'luftvernbatteri',km:3,x:45,y:930,a:180},
  {t:'skip',n:'Amerikalinjens kai',u:'«Donau»: 529 jøder ut herfra 1942 · senket av Oslogjengen 1945',inne:1,x:760,y:965},
  {t:'milorg',n:'Nordmarka',u:'Milorg-slipp: Langpiperen, Båhusseter',km:10,x:530,y:45,a:270},
  {t:'milorg',n:'Kåterudmåsan (Østmarka)',u:'Milorg-slipp 23.–24. april 1945',km:15,x:1555,y:560,a:10}]},
 ep2:{noder:[['ETT','krigsfanger'],['ETT','leir'],['PRT','vaktpost'],['LOD','vaktpost'],['S1','vaktpost'],['S2','vaktpost'],['S3','vaktpost']],kant:[
  {t:'fengsel',n:'Møllergata 19',u:'politiets fengsel',km:1,x:45,y:60,a:180},
  {t:'fengsel',n:'Grini',u:'fangeleir for nordmenn',km:11,x:45,y:780,a:180},
  {t:'flak',n:'Ekebergsletta',u:'batteri «Anton»: 18 tunge luftvernkanoner',km:1,x:470,y:1105,a:90},
  {t:'leir',n:'Nyland leir',u:'tyskernes viktigste forsyningsleir',km:4,x:1555,y:250,a:0},
  {t:'milorg',n:'Nordmarka',u:'Milorg-slipp: Snøkollen, Langpiperen',km:10,x:400,y:45,a:270}]},
 ep3:{noder:[['ETT','krigsfanger'],['ETT','leir'],['BRY','vaktpost']],kant:[
  {t:'fengsel',n:'Grini',u:'fangeleir for nordmenn',km:14,x:45,y:1000,a:180},
  {t:'flak',n:'Ekebergsletta',u:'batteri «Anton»: 18 tunge luftvernkanoner',km:4,x:45,y:820,a:180},
  {t:'leir',n:'Nyland leir',u:'tyskernes viktigste forsyningsleir',km:2,x:560,y:45,a:270}]},
 /* Grenland. Kilder: Telemark museum «Unntaksår …» (Høyers hotell som hovedkvarter), TA «Synlige rester etter nazistisk befestning»
    (Lager Thüringen ved Odd stadion, ca. 5000 tyskere i Skien), TA «Krigsbarn født i tyskerleiren» (Schwarzenborn der Herkules ligger),
    Porsgrunn bibliotek/Lunde «Brakkebygging» (leirene kom 1941–42; Lager Franken på Hovenga, lager ved Osebakken, brakker ved Kasinoet og
    mot Rolighetssundet), lokalhistoriewiki «Tangen fort» (HKB Langesund fra mars 1941, vises på G2-brettet), Porsgrunn kommune UXO-rapport (luftvern på Herøya),
    elg-johansen.com/Birkenes «Milorg i D 17» (slipp i Luksefjell: Gromstul og Sakseren; Vallerdalen-cellen fra sept. 1944).
    Leirene står ikke i G1 (høsten 1941): det er usikkert om de var bygget da. */
 g1:{noder:[['POL','fengsel'],['POL','vaktpost'],['RAD','vaktpost'],['FES','vaktpost'],['HOY','vaktpost']],kant:[]},
 g2:{noder:[['POL','fengsel'],['HER','krigsfanger'],['MHH','krigsfanger'],['ROL','leir'],['OSE','leir'],['POL','vaktpost'],['ROL','vaktpost'],['HER','vaktpost']],kant:[
  {t:'flak',n:'Tangen fort (Langesund)',u:'tysk kystbatteri',km:18,x:760,y:1000,a:110,ned:1}]},
 g3:{noder:[['POL','fengsel'],['FAL','leir'],['BRG','leir'],['POL','vaktpost'],['RAD','vaktpost'],['FES','vaktpost'],['HOY','vaktpost']],kant:[
  {t:'krigsfanger',n:'Herøya og Lager Franken',u:'krigsfanger, tvangsarbeid og luftvern',km:9,x:1290,y:985,a:95,ned:1},]},
 g4:{noder:[['POL','fengsel'],['FAL','leir'],['BRG','leir'],['POL','vaktpost'],['RAD','vaktpost'],['FES','vaktpost'],['HOY','vaktpost']],kant:[
  {t:'krigsfanger',n:'Herøya og Lager Franken',u:'krigsfanger, tvangsarbeid og luftvern',km:9,x:1290,y:985,a:95,ned:1},
    {t:'milorg',n:'Luksefjell',u:'Milorg-slipp: Gromstul og Sakseren',km:15,x:400,y:45,a:270},
  {t:'milorg',n:'Vallerdalen (Gjerpen)',u:'Milorg-celle fra sept. 1944',km:8,x:1420,y:45,a:290}]}
};
FX.FANGENAVN={ROL:'Brakkeleir ved Rolighetssundet',MHH:'Lager Franken (Hovenga)',HER:'Krigsfangeleir på Herøya',ETT:'Etterstad krigsfangeleir',FAL:'Lager Thüringen (Stevneplassen ved Odd stadion)',BRG:'Lager Schwarzenborn (Klosterjordet)',OSE:'Tysk forsyningslager ved Osebakken',HOY:'Høyers hotell – tysk kommandantur'};
(function(){
 const eld=fxSamleMerker;
 fxSamleMerker=function(G){const ut=eld(G);try{const f=FX.FANGER[window.FX_EP||'ep1'];const n=(window.KART||{}).nodes||{};if(f&&G.started)f.noder.forEach(([k,t])=>{if(n[k])ut.push({type:t,k,varig:true})})}catch(e){}return ut};
 const over=FX.over;
 FX.over=(G,K)=>{let s=over(G,K);try{const f=FX.FANGER[window.FX_EP||'ep1'];if(!f||!G.started)return s;
  f.kant.forEach(l=>{const rad=l.a*Math.PI/180,ax=Math.cos(rad),ay=Math.sin(rad);const opp=ay>.5&&!l.ned,y1=opp?l.y-72:l.y+66,y2=opp?l.y-48:l.y+96;
   s+=`<g transform="translate(${l.x} ${l.y})">${l.inne?'':`<path d="M${(ax*40).toFixed(0)} ${(ay*40).toFixed(0)} l${(ax*-14-ay*8).toFixed(0)} ${(ay*-14+ax*8).toFixed(0)} m${(ay*16).toFixed(0)} ${(-ax*16).toFixed(0)} l${(ax*14-ay*8).toFixed(0)} ${(ay*14+ax*8).toFixed(0)}" stroke="#e8dcc0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>`}<g transform="scale(2)">${FX.MERKE[l.t]}</g></g>`+
    `<text x="${Math.min(1520,Math.max(80,l.x))}" y="${y1}" text-anchor="${l.x<200?'start':l.x>1400?'end':'middle'}" font-family="Georgia" font-size="27" font-weight="700" fill="#f3ead2" stroke="#121a22" stroke-width="7" paint-order="stroke">${l.n}</text>`+
    `<text x="${Math.min(1520,Math.max(80,l.x))}" y="${y2}" text-anchor="${l.x<200?'start':l.x>1400?'end':'middle'}" font-family="Georgia" font-size="20" fill="#e8dcc0" stroke="#121a22" stroke-width="4" paint-order="stroke">${l.u}${l.km?` · ca. ${String(l.km).replace('.',',')} km`:''}</text>`});
 }catch(e){}return s};
})();

/* «Symboler»-meny: forklarer alle ikoner og symboler på brettet */
FX.symboler=()=>{const K=window.KART||{},ep=String(window.FX_EP||'ep1'),G=(window.__G&&__G())||{};const ikon=(inn,vb='-26 -26 52 52')=>`<svg viewBox="${vb}" width="2.4em" height="2.4em">${inn}</svg>`;
 const rader=[];const grp=t=>rader.push(`<h4>${t}</h4>`);const rad=(i,t,f)=>rader.push(`<div class="sr">${i}<div><b>${t}</b>${f?`<br><span>${f}</span>`:''}</div></div>`);
 const gr=ep.startsWith('g');
 grp('Steder på kartet');
 rad(ikon('<circle r="20" fill="#b3322a" stroke="#0a0f14" stroke-width="3"/>'),'Rød sone','Tysk kontroll. Du stoppes på terning 1–3 og må gjennom avhør.');
 rad(ikon('<circle r="20" fill="#e8a13a" stroke="#0a0f14" stroke-width="3"/>'),'Gul sone','Kontroll på 1–2 (på 1–3 når alarmen er 3 eller mer).');
 rad(ikon('<circle r="20" fill="#55765a" stroke="#0a0f14" stroke-width="3"/>'),'Grønn sone','Rolig område. Kontroll bare på 1.');
 rad(ikon('<g transform="rotate(-8)"><rect x="-24" y="-9" width="48" height="18" fill="none" stroke="#b3322a" stroke-width="3"/><text x="0" y="5" text-anchor="middle" font-family="Courier New" font-weight="bold" font-size="10" fill="#b3322a">KONTROLLE</text></g>'),'KONTROLLE-stempel','Står ved alle røde soner. Blir tydeligere jo høyere alarmen er.');
 rad(ikon('<rect x="-17" y="-17" width="34" height="34" fill="rgba(232,161,58,.18)" stroke="#e8a13a" stroke-width="3" stroke-dasharray="7 4" transform="rotate(45)"/><rect x="-9" y="-6" width="18" height="12" rx="1.5" fill="#e8a13a" stroke="#0a0f14" stroke-width="2"/>'),'Dropboks','Her ligger en del, rasjoneringsmerker eller en beskjed. Stiplet grå når den er tømt.');
 grp('Brikker');
 rad(ikon('<circle r="17" fill="#efe4c8" stroke="#0a0f14" stroke-width="4"/><text y="7" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="18" fill="#0e1318">S</text>'),'Agent (spiller)','Forbokstaven i rollen.');
 rad(ikon('<circle r="17" fill="#efe4c8" stroke="#e8a13a" stroke-width="4"/><text y="7" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="18" fill="#0e1318">S</text>'),'Oransje kant','Agenten bærer en del av oppdraget.');
 rad(ikon('<circle r="17" fill="#555" stroke="#0a0f14" stroke-width="4"/><text y="7" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="18" fill="#0e1318">S</text>'),'Grå brikke','Agenten er arrestert og sitter i cella.');
 rad(ikon('<g transform="scale(.62)"><ellipse cx="0" cy="-6" rx="42" ry="30" fill="#b3322a" opacity=".45"/><circle cx="-8" cy="-31" r="7" fill="none" stroke="#efe4c8" stroke-width="2.6"/><path d="M-32 8 L-32 -12 Q-32 -16 -28 -16 L10 -16 Q14 -16 16 -12 L22 -4 L30 -2 Q33 -1 33 3 L33 8 Z" fill="#111" stroke="#efe4c8" stroke-width="1.6"/><circle cx="-19" cy="9" r="7.5" fill="#111" stroke="#efe4c8" stroke-width="1.6"/><circle cx="20" cy="9" r="7.5" fill="#111" stroke="#efe4c8" stroke-width="1.6"/></g>'),'Peilebilen','Leter etter radiosendere. Unngå å sende når den er nær.');
 grp('Tips og hendelser');
 [[3,'Vakthold – sterkt','Rødt omriss: mange vakter.'],[2,'Vakthold – middels','Gult omriss.'],[1,'Vakthold – svakt','Grønt omriss. Vises bare når dere har fått tips.']].forEach(([a,t,f])=>rad(ikon(`<rect x="-16" y="-24" width="32" height="48" rx="7" fill="rgba(10,15,20,.8)" stroke="${FX.VAKTFARGE[a]}" stroke-width="2.5"/><g transform="translate(0 2) scale(.9)">${FX.VAKT.replace('KANT',FX.VAKTFARGE[a])}</g>`),t,f));
 rad(ikon(FX.MERKE.felle),'Felle','Noen har gått i en felle her denne runden.');
 rad(ikon(FX.MERKE.razzia),'Razzia','Tyskerne gjennomsøker stedet denne runden.');
 const ruter=FX.RUTER.filter(x=>Array.isArray(K[x[0]])&&K[x[0]].length);const nv=FX.RUTENAVN[ep]||{};
 if(ruter.length){grp('Veier og ruter');ruter.forEach(x=>rad(`<svg viewBox="0 0 40 16" width="2.4em" height="1em" preserveAspectRatio="none">${x[2]}</svg>`,nv[x[0]]||x[1],''))}
 rad(`<svg viewBox="0 0 40 16" width="2.4em" height="1em"><polyline points="2,12 14,4 26,10 38,3" fill="none" stroke="#e8a13a" stroke-width="3"/></svg>`,'Farget strek','Sporet hver agent har gått i kveld.');
 grp('Fengsler og fangeleirer');
 const FF=FX.FANGER[ep]||{noder:[],kant:[]};const har=t=>FF.noder.some(x=>x[1]===t)||FF.kant.some(x=>x.t===t);
 if(har('fengsel'))rad(ikon(FX.MERKE.fengsel),'Fengsel',gr?'Politikammeret i Skien. Hit føres arresterte agenter.':'Møllergata 19, Akershus festning og Grini. Hit føres arresterte nordmenn.');
 if(har('krigsfanger'))rad(ikon(FX.MERKE.krigsfanger),'Krigsfangeleir / tvangsarbeid',gr?'Herøya og Lager Franken på Hovenga i Porsgrunn: sovjetiske krigsfanger og utenlandske tvangsarbeidere for Nordisk Lettmetall.':'Etterstad: leir for sovjetiske krigsfanger 1942–45.');
 const navn=t=>[...FF.noder.filter(x=>x[1]===t).map(x=>FX.FANGENAVN[x[0]]||((K.nodes||{})[x[0]]||{}).n||x[0]),...FF.kant.filter(x=>x.t===t).map(x=>x.n)].filter((v,i,a)=>a.indexOf(v)===i).join(', ');
 if(['vaktpost','leir','flak','skip'].some(har)){grp(gr?'Tyskerne i Grenland':'Tyskerne i Oslo');
  if(har('vaktpost'))rad(ikon(FX.MERKE.vaktpost),'Fast vaktpost',gr?'Tyske vakter står alltid her. Høyers hotell var tyskernes kommandantur.':'Tyske vakter står alltid her. Gjelder alle røde soner.');
  if(har('leir'))rad(ikon(FX.MERKE.leir),'Tysk militærleir',gr?navn('leir')+'. Rundt 5000 tyske soldater var i Skien.':'Frognerleiren (SS), Etterstad (forsyning), Nyland (forsyning), brakke på Hovedøya.');
  if(har('flak'))rad(ikon(FX.MERKE.flak),gr?'Kystbatteri':'Luftvernbatteri',gr?navn('flak')+'.':'Ekebergsletta («Anton», 18 kanoner), Korsvolltoppen (6), Bygdøy/Lysodden, Åsberget ved Sjømannsskolen.');
  if(har('skip'))rad(ikon(FX.MERKE.skip),'Tysk skip','«Donau» og «Rolandseck» i havna. Donau fraktet 529 jøder i 1942 og ble senket av Oslogjengen i januar 1945.');}
 if(har('milorg')){grp('Motstanden');rad(ikon(FX.MERKE.milorg),'Milorg-sted',gr?navn('milorg')+'.':'Slippsteder for våpen fra England i Nordmarka og Østmarka.')}
 if(FF.kant.length||(Array.isArray(K.leirer)&&K.leirer.length))rad(ikon('<path d="M-6 -10 L8 0 L-6 10" stroke="#e8dcc0" stroke-width="3" fill="none" stroke-linecap="round"/>'),'Pil ved kanten','Stedet ligger utenfor kartet. Pila viser retning, og avstanden står under.');
 if(Array.isArray(K.leirer)&&K.leirer.length)rad(ikon('<path d="M-18 12 L0 -12 L18 12 Z" fill="#6b7a4a" stroke="#1d2414" stroke-width="2"/><g transform="translate(0 -20) scale(.7)"><rect width="22" height="16" fill="#ba0c2f"/><rect x="6" width="4" height="16" fill="#fff"/><rect y="6" width="22" height="4" fill="#fff"/><rect x="7" width="2" height="16" fill="#00205b"/><rect y="7" width="22" height="2" fill="#00205b"/></g>'),'Skogsleir','Gutta på skauen, mai–juli 1944. Stiplet ring: usikkert sted.');
 if(Array.isArray(K.luftvern)&&K.luftvern.length)rad(ikon(FX.MERKE.flak),'Luftvern','Tysk luftvernstilling. Grå med kryss: slått ut.');
 grp('Folk og ting i oppdraget');
 if(gr)rad(ikon('<rect x="-20" y="-14" width="40" height="28" rx="5" fill="#3b2414" stroke="#e8a13a" stroke-width="2.5"/><circle cx="-8" cy="0" r="7" fill="#1a120a" stroke="#c9a46a" stroke-width="2"/><path d="M4 -6H14M4 0H14M4 6H14M10 -14L20 -30" stroke="#c9a46a" stroke-width="2"/>','-26 -34 52 56'),'Radioen i veggen','Her fanges BBC. Blinker når London sender.');
 if(K.vitner&&Object.keys(K.vitner).length)rad(ikon('<circle r="15" fill="#efe4c8" stroke="#0a0f14" stroke-width="3"/><text y="6" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="18" fill="#0e1318">?</text>'),'Vitne','Noen som så det som skjedde. «Hør vitnet» der. Blir grønt med ✓ når dere har hørt det.');
 const BRUK={familie:['ep3'],los:['ep3'],hund:['ep3'],tog:['ep2']};
 [['familie','Familie','Flyktninger dere skal hjelpe.'],['los','Los / kontakt','Viser vei over grensen eller sjøen.'],['hund','Sporhund','Tyskernes hunder. Elv og bekk skjuler sporet.'],['tog','Tog','Godstoget i oppdraget.']].filter(([k])=>BRUK[k].includes(ep)).forEach(([k,t,f])=>rad(`<svg viewBox="-28 -28 56 56" width="2.4em" height="2.4em">${FX.ikon(k,0,0)}</svg>`,t,f));
 if(ep!=='g1')rad(ikon('<circle r="18" fill="#3a0f0c" stroke="#d9a441" stroke-width="2.5"/><text y="6" text-anchor="middle" font-family="Georgia" font-weight="bold" font-size="17" fill="#f2e6c9">K</text>'),'Kolja','Rømt russisk krigsfange. Gjemmestedet står i loggen og i pungen på mobilen.');
 return rader.join('')};
(function(){
 const st=document.createElement('style');st.textContent=`#fxsymb{position:absolute;top:12px;left:14px;z-index:42;background:rgba(10,15,20,.86);color:#efe4c8;border:2px solid #e8a13a;border-radius:.5em;padding:.35em .8em;font:bold 16px Georgia,serif;cursor:pointer}
#fxsymb:focus{outline:3px solid #efe4c8}#fxsymp{position:absolute;top:56px;left:14px;z-index:43;width:min(560px,46%);max-height:76%;overflow:auto;background:rgba(14,20,26,.97);border:2px solid #e8a13a;border-radius:.6em;padding:.6em 1em 1em;color:#efe4c8;font:16px/1.3 Georgia,serif;display:none;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#fxsymp.on{display:block}#fxsymp h4{font-family:"Special Elite","Courier New",monospace;color:#e8a13a;letter-spacing:.08em;margin:.9em 0 .3em;font-size:1em;text-transform:uppercase}#fxsymp .sr{display:flex;align-items:center;gap:.8em;padding:.25em 0;border-bottom:1px solid rgba(232,161,58,.15)}#fxsymp .sr>svg{flex:0 0 auto}#fxsymp .sr span{color:#c9b79a;font-size:.9em}#fxsymp .hint{font-size:.8em;color:#c9b79a;margin:0 0 .3em}`;document.head.appendChild(st);
 const lag=()=>{const map=document.getElementById('map');if(!map)return setTimeout(lag,600);const p=map.parentElement;if(getComputedStyle(p).position==='static')p.style.position='relative';
  if(document.getElementById('fxsymb'))return;
  const b=document.createElement('button');b.id='fxsymb';b.textContent='ⓘ Symboler ▾';p.appendChild(b);
  const d=document.createElement('div');d.id='fxsymp';p.appendChild(d);
  const pp=v=>{const e=document.getElementById('pungpanel');if(e)e.style.visibility=v?'':'hidden'};const apne=()=>{pp(0);d.innerHTML='<p class="hint">Pil opp/ned eller hjulet blar · klikk på «Symboler» eller Enter lukker · tast I</p>'+FX.symboler();d.classList.add('on');b.textContent='ⓘ Symboler ▴';d.scrollTop=0};
  const lukk=()=>{pp(1);d.classList.remove('on');b.textContent='ⓘ Symboler ▾'};
  const plasser=()=>{try{const m=map.getBoundingClientRect(),q=p.getBoundingClientRect();if(!m.width)return;b.style.left=Math.round(m.left-q.left+14)+'px';b.style.top=Math.round(m.top-q.top+12)+'px';d.style.left=b.style.left;d.style.top=Math.round(m.top-q.top+12+b.offsetHeight+6)+'px';d.style.width=Math.round(Math.min(600,m.width*.62))+'px';d.style.maxHeight=Math.round(m.height-b.offsetHeight-40)+'px';const f=Math.max(13,Math.min(18,m.width/62));d.style.fontSize=f+'px';b.style.fontSize=f+'px'}catch(e){}};
  plasser();setInterval(plasser,1000);addEventListener('resize',plasser);
  FX.symbolerVis=()=>d.classList.contains('on')?lukk():apne();
  b.onclick=e=>{e.stopPropagation();FX.symbolerVis()};
  addEventListener('keydown',e=>{const ae=document.activeElement;if(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName))return;
   if(d.classList.contains('on')){if(e.key==='ArrowDown'){d.scrollBy({top:d.clientHeight*.6,behavior:'smooth'})}else if(e.key==='ArrowUp'){d.scrollBy({top:-d.clientHeight*.6,behavior:'smooth'})}else if(['Escape','Backspace','Enter','i','I'].includes(e.key)||e.keyCode===10009){lukk()}else return;e.preventDefault();e.stopPropagation();return}
   if(e.key==='i'||e.key==='I'){apne();e.preventDefault()}},true);
  /* også i ☰ Meny, så fjernkontrollen når den */
  const iMeny=()=>{const L=document.getElementById('fxmenyl');if(!L)return setTimeout(iMeny,800);if(document.getElementById('fxsymm'))return;const m=document.createElement('button');m.id='fxsymm';m.textContent='ⓘ Symboler og ikoner';m.onclick=()=>setTimeout(apne,80);L.insertBefore(m,L.firstChild)};iMeny();
 };lag()})();

/* ===== Terningkast (CL-22.12.26-96 d): spilleren kaster selv på mobilen, terningen ruller på TV-en.
   Tyskernes og andre automatiske kast vises som rullende terning i meldingsboksen. Felles for alle episoder. ===== */
(function(){
 if(window.FXK)return;
 const K=window.FXK={auto:0,probe:null,seed:[],need:false,pend:{},sist:null,NEED:{fxkNeed:1}};
 K.d6=o=>{if(K.auto||!K.probe)return o();if(K.seed.length)return K.seed.shift();K.need=true;throw K.NEED};
 const PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
 const flate=n=>Array.from({length:9},(_,i)=>`<i class="${(PIP[n]||[]).includes(i)?'p':''}"></i>`).join('');
 K.flate=flate;
 const st=document.createElement('style');st.textContent=`
.fxd{display:inline-grid;grid-template:repeat(3,1fr)/repeat(3,1fr);width:1em;height:1em;padding:.13em;box-sizing:border-box;background:#f3ead3;border:.04em solid #5a4a2a;border-radius:.2em;box-shadow:0 .06em .18em rgba(0,0,0,.5),inset 0 -.05em 0 rgba(0,0,0,.18);vertical-align:middle}
.fxd i{width:.17em;height:.17em;border-radius:50%;place-self:center}.fxd i.p{background:#2a1f10}
.fxd.rull{animation:fxrull 1.1s cubic-bezier(.2,.7,.3,1)}
@keyframes fxrull{0%{transform:translate(-2.2em,-1.2em) rotate(-720deg) scale(.5)}55%{transform:translate(.15em,.08em) rotate(25deg) scale(1.1)}75%{transform:translate(-.05em,0) rotate(-8deg)}100%{transform:none}}
#fxkast{position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;flex-direction:column;gap:.35em;background:rgba(8,10,14,.72);font:700 34px Georgia,serif;color:#f3ead3;text-align:center}
#fxkast.on{display:flex}#fxkast .fxd{font-size:200px}#fxkast .fxres{font-size:1.1em;color:#e8a13a;min-height:1.3em}
#ov .die .fxd{font-size:90px}#ov .die{font-size:inherit!important}
@media (prefers-reduced-motion:reduce){.fxd.rull{animation:none}}`;
 document.head.appendChild(st);
 const lagDie=(n,rull)=>{const d=document.createElement('span');d.className='fxd'+(rull?' rull':'');d.innerHTML=flate(n);return d};
 const flimmer=(d,n,ms,cb)=>{let k=0;const t=setInterval(()=>{d.innerHTML=flate(1+Math.floor(Math.random()*6));if((k+=90)>=ms){clearInterval(t);d.innerHTML=flate(n);cb&&cb()}},90)};
 /* stor terning midt på TV-en: spillerens eget kast */
 K.vis=(r,navn,cb,rader)=>{let o=document.getElementById('fxkast');if(!o){o=document.createElement('div');o.id='fxkast';document.body.appendChild(o)}
  o.innerHTML=`<div>${String(navn).replace(/[<&>]/g,'')} kaster terningen</div>`;const d=lagDie(1,true);o.appendChild(d);const res=document.createElement('div');res.className='fxres';o.appendChild(res);o.classList.add('on');
  let tb=null;if(rader&&rader.length&&window.FX&&FX.utfallTabell){tb=document.createElement('div');tb.className='fxut';tb.innerHTML=FX.utfallTabell(rader);o.appendChild(tb)}
  flimmer(d,r,950,()=>{res.textContent=r;if(tb){const tr=tb.querySelector(`tr[data-v~="${r}"]`);if(tr)tr.classList.add('hit')}setTimeout(()=>{o.classList.remove('on');cb&&cb()},tb?2200:1100)})};
 /* terning i meldingsboksen (tyskernes trekk, kontroll, razzia …) ruller fram */
 const ovObs=()=>{const box=document.getElementById('ovbox');if(!box)return setTimeout(ovObs,800);
  new MutationObserver(()=>{const e=box.querySelector('.die');if(!e||e.dataset.fx)return;const n=parseInt(e.textContent,10);if(!(n>=1&&n<=6))return;e.dataset.fx=1;
   const nylig=K.sist&&K.sist.r===n&&Date.now()-K.sist.t<5000;e.textContent='';const d=lagDie(n,!nylig);e.appendChild(d);if(!nylig)flimmer(d,n,950)}).observe(box,{childList:true,subtree:true})};
 document.addEventListener('DOMContentLoaded',ovObs);
 /* motoren: kast som tilhører en spiller venter på at spilleren trykker «Kast» på mobilen.
    Hver tv.html kaller FXK.koble(api) inne i spillblokka, slik at vi kan bytte ut funksjonene der. */
 K.koble=api=>{
  if(!window.SF||!SF.__d6||K.koblet)return;K.koblet=true;
  ['startGame','cardFx','setAlarm','german','newRound'].forEach(n=>{const f=api.hent(n);if(typeof f!=='function')return;api.sett(n,function(){K.auto++;try{return f.apply(this,arguments)}finally{K.auto--}})});
  const BUF=['send','flash','pushAll','render','save'],orig={};let buf=null;
  BUF.forEach(n=>{const f=api.hent(n);if(typeof f!=='function')return;orig[n]=f;api.sett(n,function(){if(buf){buf.push([n,arguments]);return}return f.apply(this,arguments)})});
  const op=api.hent('pub');if(typeof op==='function')api.sett('pub',function(){const s=op.apply(this,arguments);try{s.kast=Object.keys(K.pend);s.kastUtfall={};s.kastHva={};Object.keys(K.pend).forEach(i=>{s.kastUtfall[i]=K.pend[i].utfall||null;s.kastHva[i]=K.pend[i].hva||''});s.kort=K.kort||{}}catch(e){}return s});
  const om=api.hent('onMsg');
  const kjor=(id,m,seed)=>{const G=api.G();const snap=JSON.stringify(G);K.probe=id;K.seed=seed.slice();K.need=false;buf=[];let err=null;
   try{om(id,m)}catch(e){if(e!==K.NEED)err=e}
   const b=buf;buf=null;K.probe=null;
   if(K.need){const g=JSON.parse(snap);Object.keys(G).forEach(k=>delete G[k]);Object.assign(G,g);return false}
   K.sisteB=b;b.forEach(([n,a])=>{try{orig[n].apply(null,a)}catch(e){}});if(err)throw err;return true};
  const bilde=(G,id)=>{const p=G.players[id]||{};const u=(p.pung||{});return {arr:!!p.arrested,avh:!!p.avhor,deler:(p.parts||[]).length,m:u.m||0,kr:u.kr||0,alarm:G.alarm||0,vt:(G.vaktTips||[]).length,over:!!G.over,n24:!!G.nr24fri,role:p.role||p.name||'Agenten'}};
  const tolk=(f,e,b,id)=>{const fl=b.filter(x=>x[0]==='flash').map(x=>x[1][0]||{}),sn=b.filter(x=>x[0]==='send'&&x[1][0]===id).map(x=>x[1][1]||{});
   const h=((fl.filter(o=>o.h&&o.die).pop()||sn.filter(o=>o.h&&o.type==='roll').pop()||sn.filter(o=>o.h&&o.type!=='msg').pop()||fl.filter(o=>o.h&&!/→/.test(o.h)).pop()||sn.filter(o=>o.h).pop()||{}).h||'').replace(/<[^>]+>/g,'').replace(/^Terning \d[^·]*·\s*/,'');
   let farge='gronn',stempel='FRI PASSASJE',art='fri';
   if(e.n24&&!f.n24){stempel=e.arr?'NR. 24 FRI':'FLUKT · NR. 24 FRI';art='befri'}
   else if((e.arr&&!f.arr)||(e.over&&!f.over&&e.arr)){farge='rod';stempel='ARRESTERT';art='arr'}
   else if(e.deler<f.deler){farge='rod';stempel='DELER TAPT';art='tap'}
   else if(e.avh||sn.some(o=>o.type==='avhor')){farge='gul';stempel=(e.kr<f.kr||e.m<f.m)?'AVHØR · RANET':'AVHØR';art='avh'}
   else if(e.kr<f.kr||e.m<f.m){farge='rod';stempel='RANET';art='ran'}
   else if(e.alarm>f.alarm){farge='gul';stempel='ALARM +'+(e.alarm-f.alarm);art='alarm'}
   else if(e.deler>f.deler){stempel='DEL FUNNET';art='del'}
   else if(e.vt>f.vt){stempel='+'+(e.vt-f.vt)+' VAKTTIPS';art='tips'}
   else if(e.m>f.m){stempel='+'+(e.m-f.m)+' MERKER';art='merker'}
   else if(/avslørt|oppdaget|fersk gjerning|sett!|noen så/i.test(h)){farge='rod';stempel=/avslørt/i.test(h)?'AVSLØRT':'OPPDAGET';art='avh'}
   else if(/stusser|isolat|sitte stille/i.test(h)){farge='gul';stempel='ISOLAT';art='avh'}
   else if(/ikke nå|ingenting|stillhet|ingen tips|bare skritt|tygger/i.test(h)){farge='gul';stempel='INGENTING';art='annet'}
   else if(h&&!/fri passasje|stille|sluppet|slipper/i.test(h)){stempel='OK';art='annet'}
   return {farge,stempel,art,h:h||stempel}};
  K.tolk=tolk;K.bilde=bilde;
  const torr=(id,m,v)=>{const G=api.G();const snap=JSON.stringify(G);const f=bilde(G,id);
   const st0=window.setTimeout,si0=window.setInterval,raf=window.requestAnimationFrame,tt=window.FX&&FX.trikkTur,cf=api.hent('cardFx');
   const svg=document.getElementById('svg'),vb=svg&&svg.getAttribute('viewBox');
   window.setTimeout=function(fn,ms){try{if(String(fn).indexOf('fullMap')>=0)return st0(fn,ms)}catch(e){}return 0};window.setInterval=()=>0;window.requestAnimationFrame=()=>0;
   if(window.FX)FX.trikkTur=()=>{};if(cf)api.sett('cardFx',()=>{});
   K.torr=true;K.probe=id;K.seed=[v];K.need=false;buf=[];let res=null;
   try{om(id,m)}catch(x){}
   const b=buf;buf=null;K.probe=null;K.torr=false;const igjen=K.need;K.need=false;K.seed=[];
   try{res=tolk(f,bilde(G,id),b,id);if(igjen){res.h=res.h+' – så nytt kast';if(res.art==='fri'){res.stempel='NYTT KAST';res.farge='gul';res.art='nytt'}}}catch(x){res={farge:'gul',stempel:'?',art:'?',h:'Ukjent'}}
   const g=JSON.parse(snap);Object.keys(G).forEach(k=>delete G[k]);Object.assign(G,g);
   window.setTimeout=st0;window.setInterval=si0;window.requestAnimationFrame=raf;if(window.FX&&tt)FX.trikkTur=tt;if(cf)api.sett('cardFx',cf);
   if(svg&&vb)svg.setAttribute('viewBox',vb);
   return res};
  const tabell=(id,m)=>{try{const rader=[];for(let v=1;v<=6;v++){const r=torr(id,m,v);const sist=rader[rader.length-1];
    if(sist&&sist.farge===r.farge&&sist.stempel===r.stempel&&sist.h===r.h)sist.v.push(v);else rader.push(Object.assign({v:[v]},r))}return rader}catch(e){return null}};
  const hva=m=>{try{let N=(window.KART&&KART.nodes)||{};try{if(!N[m.to])N=((0,eval)('typeof K!=="undefined"&&K.nodes?K.nodes:null'))||N}catch(e){}if(m.type==='move')return 'Du går til '+((N[m.to]||{}).n||m.to);
   if(m.type==='act')return ({search:'Du åpner dropboksen',hide:'Du prøver å gjemme deg',send:'Du sender til London',ability:'Du bruker evnen din',kort:'Du trekker et kort'})[m.what]||'Terningen avgjør';
   if(m.type==='avhorRes')return 'Soldaten griper armen din';return 'Terningen avgjør'}catch(e){return 'Terningen avgjør'}};
  const gjor=(id,m,seed)=>{if(kjor(id,m,seed)){if(K.etter)K.etter(id);return}
   const G=api.G();
   K.pend[id]={m,seed,t:setTimeout(()=>ny(id,{type:'kast',id}),25000),f:(K.ferdig&&K.ferdig.id===id&&K.ferdig.f)||bilde(G,id),hva:hva(m),utfall:seed.length?null:tabell(id,m)};
   orig.pushAll&&orig.pushAll()};
  const ny=function(id,m){
   const G=api.G();
   if(!m||!G||!G.started||m.type==='join'||m.type==='meet')return om(id,m);
   if(m.type==='kast'){const p=K.pend[id];if(!p)return;delete K.pend[id];clearTimeout(p.t);const r=SF.__d6();const nm=(G.players[id]||{}).name||'Agent';
    orig.pushAll&&orig.pushAll();K.vis(r,nm,()=>{p.seed.push(r);K.sist={r,t:Date.now()};K.ferdig={id,r,f:p.f};gjor(id,p.m,p.seed)},p.utfall);return}
   if(K.pend[id]){orig.send&&orig.send(id,{type:'msg',h:'Kast terningen først',p:'Trykk på terningen på skjermen din.'});return}
   gjor(id,m,[])};
  K.etter=id=>{const d=K.ferdig;if(!d||d.id!==id)return;K.ferdig=null;try{const G=api.G();const res=tolk(d.f,bilde(G,id),K.sisteB||[],id);   if(d.r===6&&!bilde(G,id).arr){const pl=G.players[id];if((G.alarm||0)>0){G.alarm--;res.milorg='ALARMEN SYNKER 1'}else{if(pl&&pl.pung)pl.pung.m+=2;res.milorg='+2 MERKER'}    G.log.push(`Uventet hjelp fra Milorg til ${(pl||{}).role||'agenten'}: ${res.milorg.toLowerCase()}.`);if(res.farge==='gul'&&res.art==='alarm'){}else if(res.farge!=='rod')res.farge='gronn'}const k=FX.terningKort(res,bilde(G,id).role,d.r);K.kort=K.kort||{};K.kort[id]=Object.assign({t:Date.now(),n:d.r},k);orig.pushAll&&orig.pushAll()}catch(e){}};
  api.sett('onMsg',ny);window.__onMsg=ny;
 };

})();

/* ===== Vaktbikkje: ingen filmoverlegg får henge (trikk, arrestasjon, klipp) ===== */
(function(){const sett={};setInterval(()=>{['fxtrikk','fxarrest','fxvis2'].forEach(id=>{const e=document.getElementById(id);if(!e){delete sett[id];return}sett[id]=sett[id]||Date.now();
 if(Date.now()-sett[id]>(id==='fxtrikk'?22000:16000)){try{e.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(x){}})}catch(x){}e.remove();delete sett[id];fxTrikkAktiv=false;
  try{const ko=fxKo.splice(0);let tt=300;ko.forEach(([o,ms])=>{setTimeout(()=>window.__fxFlash&&window.__fxFlash(o,ms),tt);tt+=Math.min(ms||4000,4500)})}catch(x){}}})},2000)})();

/* ===== Lesetid for beskjeder på TV-en =====
   Korte beskjeder står minst 4,5 s og lenger jo flere ord (ca. 180 ord i minuttet + 3 s).
   Lange beskjeder (over 20 ord) står i lesetiden (minst 10 s) og lukker seg selv. Knappen «Lukk ✕» på skjermen lukker med en gang; Enter eller et klikk hvor som helst lukker når 10 s er gått.
   Beskjeder som kommer mens en lang står, venter i kø. */
(function(){
 const ord=o=>String((o&&o.h||'')+' '+(o&&o.p||'')).trim().split(/\s+/).filter(Boolean).length;
 let aktiv=null,ko=[];
 const st=document.createElement('style');st.textContent=`#fxles{position:absolute;left:50%;transform:translateX(-50%);bottom:9%;width:min(520px,60%);background:rgba(10,15,20,.85);padding:.5em .9em;border-radius:.5em;font:15px Georgia,serif;color:#c9b79a;display:flex;align-items:center;gap:.7em;pointer-events:auto}#fxles button{pointer-events:auto;cursor:pointer;font:700 16px Georgia,serif;padding:.35em 1.1em;border-radius:.4em;border:2px solid #e8a13a;background:#e8a13a;color:#1b1308}#fxles button:hover{background:#f2b75a}#fxles i{flex:1;height:4px;background:rgba(232,161,58,.25);border-radius:2px;overflow:hidden}#fxles i b{display:block;height:100%;width:0;background:#e8a13a;transition:width linear}`;document.head.appendChild(st);
 const lukk=()=>{if(!aktiv)return;const a=aktiv;aktiv=null;clearTimeout(a.t);const fl=document.getElementById('fxles');if(fl)fl.remove();const ov=document.getElementById('ov');if(ov)ov.classList.remove('on');
  if(ko.length){const [o,ms]=ko.shift();setTimeout(()=>window.flash(o,ms),450)}};
 const prov=()=>{if(aktiv&&aktiv.ferdig&&Date.now()-aktiv.start>=10000)lukk()};
 const vis=(org,o,ms)=>{const n=ord(o),les=3000+n*330;
  if(n>20){org(o,1e9);aktiv={start:Date.now(),ferdig:false,t:null};
   const gml=document.getElementById('fxles');if(gml)gml.remove();const box=document.getElementById('ov');if(box){const d=document.createElement('div');d.id='fxles';const tot=Math.max(10000,les);d.innerHTML='<i><b></b></i><span>Lukkes selv om '+Math.round(tot/1000)+' s</span><button type="button" id="fxlukk">Lukk ✕</button>';box.appendChild(d);d.querySelector('button').onclick=e=>{e.stopPropagation();lukk()};requestAnimationFrame(()=>{const b=d.querySelector('b');b.style.transitionDuration=tot+'ms';b.style.width='100%'})}
   const a=aktiv;a.t=setTimeout(()=>{if(aktiv===a){a.ti=true;const s=document.querySelector('#fxles span');if(s)s.textContent='Lukk-knappen, Enter eller et klikk lukker';prov()}},10000);
   /* lukker seg selv når lesetiden er ute (minst 10 s) – ingen beskjed skal henge */
   setTimeout(()=>{if(aktiv===a)lukk()},Math.max(10000,les));
  }else{org(o,Math.max(ms||4500,les,4500))}};
 const lag=org=>{if(org&&org.__les)return org;const ny=function(o,ms){if(aktiv){ko.push([o,ms]);return}return vis(org,o,ms)};ny.__les=true;return ny};
 /* kobles inn før terning-broen (FXK), så også beskjeder fra spillernes trekk får lesetid */
 if(window.FXK&&FXK.koble&&!FXK.koble.__les){const kk=FXK.koble;FXK.koble=function(api){try{const f=api.hent('flash');if(typeof f==='function')api.sett('flash',lag(f))}catch(e){}return kk.apply(this,arguments)};FXK.koble.__les=true}
 const inst=()=>{if(typeof window.flash!=='function')return setTimeout(inst,500);if(window.flash.__les)return;window.flash=lag(window.flash)};inst();
 addEventListener('keydown',e=>{if(!aktiv)return;if(['Enter','Escape','Backspace',' '].includes(e.key)||e.keyCode===10009){aktiv.ferdig=true;if(Date.now()-aktiv.start<10000){const s=document.querySelector('#fxles span');if(s)s.textContent='Lukkes når 10 s er gått …'}prov();if(Date.now()-aktiv.start<10000){const a=aktiv;setTimeout(()=>{if(aktiv===a)lukk()},10000-(Date.now()-a.start))}}},true);
 addEventListener('click',e=>{if(!aktiv)return;/* #ov tar ikke imot trykk (pointer-events:none), så et trykk hvor som helst teller */aktiv.ferdig=true;const a=aktiv;const rest=10000-(Date.now()-a.start);if(rest<=0)lukk();else setTimeout(()=>{if(aktiv===a)lukk()},rest)},true);
})();

/* ===== Terningforklaring: utfallstabell, telegramkort og Terningboka (CL-23.12.26-01/02) ===== */
(function(){
 const FX=window.FX=window.FX||{};
 const esc=s=>String(s==null?'':s).replace(/[<&>"]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;','"':'&quot;'}[c]));
 const PIP={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
 const lite=n=>`<span class="fxp">${Array.from({length:9},(_,i)=>`<i class="${PIP[n].includes(i)?'p':''}"></i>`).join('')}</span>`;
 FX.liteTerning=lite;
 const st=document.createElement('style');
 st.textContent=`.fxp{display:inline-grid;grid-template:repeat(3,1fr)/repeat(3,1fr);width:1.15em;height:1.15em;padding:.12em;background:#f3ead3;border:2px solid #5a4a2a;border-radius:.22em;vertical-align:middle;margin-right:.12em}
.fxp i{width:.2em;height:.2em;border-radius:50%;place-self:center}.fxp i.p{background:#2a1f10}
.fxut{margin-top:.4em;font:600 24px Georgia,serif;min-width:760px}.fxut table{border-collapse:separate;border-spacing:0 6px;width:100%}
.fxut td{padding:.35em .6em;text-align:left;color:#111}.fxut td:first-child{white-space:nowrap;width:1%;border-radius:8px 0 0 8px}.fxut td:last-child{border-radius:0 8px 8px 0}
.fxut tr.rod td{background:#d8352a;color:#fff}.fxut tr.gul td{background:#f2c22e}.fxut tr.gronn td{background:#3f9a56;color:#fff}
.fxut tr{opacity:.88;transition:opacity .3s,transform .3s}.fxut tr.hit{opacity:1;transform:scale(1.04);outline:4px solid #fff;outline-offset:2px}
.fxut tr.hit td{box-shadow:0 0 22px rgba(255,255,255,.55)}.fxut b{letter-spacing:.06em;font-family:'Courier New',monospace}
#fxtkort{position:fixed;left:50%;top:50%;z-index:9300;width:min(860px,80vw);transform:translate(-50%,-50%) rotate(-2deg);padding:34px 40px 30px;border-radius:6px;box-shadow:0 18px 60px rgba(0,0,0,.75);display:none;font-family:'Courier New',Courier,monospace;color:#000}
#fxtkort.on{display:block;animation:fxtk .45s cubic-bezier(.2,.8,.3,1.2)}@keyframes fxtk{from{transform:translate(-50%,-50%) rotate(-8deg) scale(.6);opacity:0}}
#fxtkort.rod{background:#d8352a}#fxtkort.gul{background:#f2c22e}#fxtkort.gronn{background:#3f9a56}
#fxtkort .hd{display:flex;justify-content:space-between;align-items:center;font:700 24px 'Courier New',monospace;letter-spacing:.3em}
#fxtkort .tx{margin:26px 0 22px;font:900 50px/1.15 'Courier New',monospace;text-transform:uppercase}
#fxtkort.rod .tx,#fxtkort.gronn .tx,#fxtkort.rod .hd,#fxtkort.gronn .hd,#fxtkort.rod .sp,#fxtkort.gronn .sp{-webkit-text-stroke:.16em #fff;paint-order:stroke fill}
#fxtkort .sp{display:inline-block;border:4px solid #000;padding:4px 14px;font:900 26px 'Courier New',monospace;letter-spacing:.25em;transform:rotate(-3deg)}
#fxtkort .hd .fxp{font-size:70px}
#fxtbok{position:fixed;inset:0;z-index:9400;display:none;background:rgba(8,10,14,.94);color:#f3ead3;font:400 24px/1.4 Georgia,serif;overflow:auto;padding:40px 8vw}
#fxtbok.on{display:block}#fxtbok h2{font-size:42px;margin:0 0 .3em;color:#e8a13a}#fxtbok h3{margin:1.1em 0 .3em;font-size:28px;color:#e8a13a}
#fxtbok .r{display:flex;gap:.6em;align-items:center;padding:.25em .5em;border-radius:8px;margin:.2em 0;color:#111}.fxtbr{background:#d8352a;color:#fff!important}.fxtbg{background:#f2c22e}.fxtbn{background:#3f9a56;color:#fff!important}
#fxtbok small{color:#c9b79a}`;
 document.head.appendChild(st);
 FX.utfallTabell=rader=>'<table>'+FX.medMilorg(rader).map(r=>`<tr class="${r.farge}" data-v="${r.v.join(' ')}"><td>${r.v.map(lite).join('')}</td><td>${esc(r.h)} · <b>${esc(r.stempel)}</b></td></tr>`).join('')+'</table>';
 FX.medMilorg=rader=>{const ut=[];(rader||[]).forEach(r=>{if(r.v.includes(6)&&r.farge!=='rod'){const a=r.v.filter(x=>x!==6);if(a.length)ut.push(Object.assign({},r,{v:a}));ut.push(Object.assign({},r,{v:[6],farge:'gronn',h:r.h+' + uventet hjelp fra Milorg',stempel:r.stempel+' + MILORG'}))}else ut.push(r)});return ut};
 const gren=()=>/\/g\d/.test(location.pathname);
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 FX.telegram=(res,rolle)=>{const R=String(rolle||'AGENTEN').toUpperCase();const G=gren();
  const fengsel=G?'POLITIKAMMERET I SKIEN':'MØLLERGATA 19',avh=G?'POLITIKAMMERET':'VICTORIA TERRASSE';
  const V={arr:[`${R} ARRESTERT STOPP SENDT TIL ${fengsel} STOPP`,`${R} TATT AV GESTAPO STOPP UTVIDET AVHØR PÅ ${avh} STOPP`],
   tap:[`${R} MISTET DELENE STOPP OPPDRAGET I FARE STOPP`],
   ran:[`${R} RANET AV SOLDATEN STOPP KASSA TØMT STOPP`],
   avh:/RANET/.test(res.stempel||'')?[`${R} STANSET STOPP SOLDATEN TØMTE LOMMENE STOPP AVHØR VENTER STOPP`]:[`${R} STANSET VED KONTROLLEN STOPP AVHØR PÅ STEDET STOPP`,`${R} KALT INN TIL AVHØR STOPP HOLD MUNN STOPP`],
   alarm:[`TYSKERNE PÅ VAKT STOPP ALARMEN STIGER STOPP`,`${R} SETT AV PATRULJE STOPP ETTERLYST STOPP`],
   befri:/FLUKT/.test(res.stempel||'')?[`${R} OG NR. 24 RØMT FRA ${fengsel} STOPP LEGENDE STOPP`]:[`NR. 24 UTE AV ${fengsel} STOPP ${R} SITTER IGJEN SOM LEGENDE STOPP`],
   nytt:[`${R} PÅ KANTEN STOPP NYTT KAST AVGJØR STOPP`],
   del:[`${R} FANT EN DEL STOPP GOD JOBB STOPP`],tips:[`${R} FIKK NYTT VAKTTIPS STOPP KARTET OPPDATERT STOPP`],
   merker:[`${R} SKAFFET RASJONERINGSMERKER STOPP`],
   fri:[`${R} GLED FORBI I MØRKET STOPP`,`${R} SLAPP GJENNOM KONTROLLEN STOPP`],annet:[`${R} MELDER: ${String(res.h||'').toUpperCase()} STOPP`]};
  return pick(V[res.art]||V.annet)};
 const ORD={rod:'TAP',gul:'FARE',gronn:'FLAKS'};
 FX.terningKort=(res,rolle,n,tekst0)=>{const fe=document.getElementById('fxfest');if(fe&&fe.classList.contains('on')){const tk=tekst0||(FX.telegram(res,rolle)+(res.milorg?` UVENTET HJELP FRA MILORG STOPP ${res.milorg} STOPP`:''));setTimeout(()=>FX.terningKort(res,rolle,n,tk),800);return {farge:res.farge,tekst:tk,stempel:res.stempel}}
  let o=document.getElementById('fxtkort');if(!o){o=document.createElement('div');o.id='fxtkort';document.body.appendChild(o)}
  let tekst=tekst0||FX.telegram(res,rolle);if(!tekst0&&res.milorg)tekst+=` UVENTET HJELP FRA MILORG STOPP ${res.milorg} STOPP`;
  o.className=res.farge;o.innerHTML=`<div class="hd"><span>TELEGRAM · ${ORD[res.farge]}</span>${n?lite(n):''}</div><div class="tx">${esc(tekst)}</div><span class="sp">${esc(res.stempel)}</span>${res.milorg?' <span class="sp">MILORG</span>':''}`;
  void o.offsetWidth;o.classList.add('on');
  const ms=Math.min(6500,3800+tekst.split(/\s+/).length*180);clearTimeout(o._t);
  const lukk=()=>{o.classList.remove('on');document.removeEventListener('keydown',kd,true)};
  const kd=e=>{if(e.key==='Enter'||e.key==='Escape'||e.key==='Backspace'){e.preventDefault();e.stopPropagation();lukk()}};
  document.addEventListener('keydown',kd,true);o.onclick=lukk;o._t=setTimeout(lukk,ms);
  if(!tekst0)try{const G=window.__G&&__G();if(G&&Array.isArray(G.log))G.log.push(`Telegram (${ORD[res.farge].toLowerCase()}): ${tekst}`)}catch(e){}
  return {farge:res.farge,tekst,stempel:res.stempel}};
 const rad=(k,d,t)=>`<div class="r ${k}">${d}<span>${t}</span></div>`;
 const ds=(...a)=>a.map(lite).join('');
 FX.terningbok=()=>{const G=gren();const fe=G?'Politikammeret i Skien':'Møllergata 19';
  return `<h2>🎲 Terningboka</h2><small>Hva hvert kast betyr. Tabellen på mobilen viser alltid det eksakte utfallet for ditt kast.</small>
<h3>Kontroll i sonene</h3><small>Du stoppes hvis kastet er lik eller under grensen.</small>
${rad('fxtbr',ds(1,2,3),'Rød sone: stanset på 1–3 · avhør')}${rad('fxtbg',ds(1,2),'Gul sone: stanset på 1–2 (1–3 når alarmen er 3 eller mer)')}${rad('fxtbn',ds(1),'Grønn sone: stanset bare på 1')}
<h3>Avhør</h3>${rad('fxtbg',ds(4,5,6),'4–6: du slipper unna, men alarmen stiger 1')}${rad('fxtbr',ds(1,2,3),`1–3: arrestert og sendt til ${fe}`)}<small>Tilstår du for soldaten, blir du arrestert uten kast. Ved avhør tømmer soldaten lommene dine for halvparten av kronene.</small>
<h3>Bakgårder</h3>${rad('fxtbg',ds(1),'1: alarmen stiger 1 og du trekker et kort')}${rad('fxtbn',ds(2,3,4,5,6),'2–6: ingen kontroll')}
<h3>Tyskernes trekk</h3>${rad('fxtbn',ds(1,2),'1–2: patruljen står stille')}${rad('fxtbg',ds(3,4),'3–4: ett steg')}${rad('fxtbr',ds(5,6),'5–6: to steg')}<small>Alene: 1–3 / 4–5 / 6. Ved alarm 5 eller mer: +1. Alarm 7 gir razzia.</small>
<h3>Arrestert</h3>${rad('fxtbn',ds(6),'6: du smugler ut en melding')}<small>I cella kan du lytte, snakke med fange nr. 24 eller prøve å komme ut.</small>
${G&&/\/g1/.test(location.pathname)?'':`<h3>Kolja (brød koster 2 merker)</h3>${rad('fxtbn',ds(3,4,5,6),'3–6: han gir deg et tips')}${rad('fxtbg',ds(2),'2: han spiser i stillhet, ingen tips')}${rad('fxtbr',ds(1),'1: en nabo så dere, alarmen stiger 1')}`}
<h3>Sekseren</h3>${rad('fxtbn',ds(6),'Kaster du 6 selv og ikke blir tatt: uventet hjelp fra Milorg – alarmen synker 1 (eller +2 merker)')}
<h3>Befri Fange nr. 24</h3><small>Med 3 stjerner tillit i cella. Gjengen kan ofre en bonde for å få en dronning.</small>${rad('fxtbn',ds(6),'6: dere rømmer begge – du blir LEGENDE 👑')}${rad('fxtbn',ds(5),'5: nr. 24 rømmer, du blir igjen – men er LEGENDE 👑')}${rad('fxtbg',ds(3,4),'3–4: ikke nå')}${rad('fxtbr',ds(1,2),'2: isolat · 1: avslørt, tillit −1')}<small>Ute følger nr. 24 gjengen: vakttips hver runde, +2 på rømning for dem inne, og et skjult våpenlager (+3 merker til alle, alarm −1). Spiller dere neste brett rett etter, er han med videre.</small>
<h3>Kortfargene</h3>${rad('fxtbr','','Rødt telegram: tap (arrestert, delene tapt, ranet)')}${rad('fxtbg','','Gult telegram: fare (avhør, alarm, nytt kast)')}${rad('fxtbn','','Grønt telegram: flaks (fri passasje, del funnet, tips)')}
<p><small>OK eller Tilbake lukker · T åpner og lukker</small></p>`};
 const bok=()=>{let o=document.getElementById('fxtbok');if(!o){o=document.createElement('div');o.id='fxtbok';o.tabIndex=-1;document.body.appendChild(o)}
  if(o.classList.contains('on')){o.classList.remove('on');return}o.innerHTML=FX.terningbok();o.classList.add('on');o.scrollTop=0;o.focus()};
 FX.terningboka=bok;
 document.addEventListener('keydown',e=>{const o=document.getElementById('fxtbok');const paa=o&&o.classList.contains('on');
  if(paa){if(e.key==='ArrowDown'){o.scrollTop+=120;e.preventDefault();e.stopPropagation()}else if(e.key==='ArrowUp'){o.scrollTop-=120;e.preventDefault();e.stopPropagation()}
   else if(e.key==='Enter'||e.key==='Escape'||e.key==='Backspace'||e.key==='t'||e.key==='T'){o.classList.remove('on');e.preventDefault();e.stopPropagation()}return}
  if((e.key==='t'||e.key==='T')&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')){bok();e.preventDefault()}},true);
 const iMeny=()=>{const L=document.getElementById('fxmenyl');if(!L)return setTimeout(iMeny,800);if(document.getElementById('fxtbm'))return;
  const b=document.createElement('button');b.id='fxtbm';b.textContent='🎲 Terningboka';b.onclick=()=>{const m=document.getElementById('fxmeny');m&&m.classList.remove('on');setTimeout(bok,80)};
  const s=document.getElementById('fxsymm');L.insertBefore(b,s?s.nextSibling:L.firstChild)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iMeny);else iMeny();
})();

/* ===== Legender og nr. 24: feiring med fanfare og knallbommer, kroner på brettet (CL-23.12.26-03) ===== */
(function(){
 const FX=window.FX=window.FX||{};
 const esc=s=>String(s==null?'':s).replace(/[<&>"]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;','"':'&quot;'}[c]));
 const st=document.createElement('style');
 st.textContent=`#fxfest{position:fixed;inset:0;z-index:9700;display:none;background:radial-gradient(ellipse at 50% 120%,rgba(60,30,8,.55),rgba(4,6,12,.93) 70%);color:#f3ead3;text-align:center}
#fxfest.on{display:block}#fxfest canvas{position:absolute;inset:0;width:100%;height:100%}
#fxfest .ff{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);font-family:Georgia,serif}
#fxfest .kr{font-size:140px;line-height:1;filter:drop-shadow(0 0 30px rgba(242,193,78,.9));animation:fxkr 1.6s ease-in-out infinite}
@keyframes fxkr{50%{transform:scale(1.12) rotate(4deg)}}
#fxfest h1{margin:.15em 0 .1em;font:900 84px 'Courier New',monospace;letter-spacing:.08em;color:#f2c14e;text-shadow:0 0 24px rgba(242,193,78,.8),0 4px 0 #000;animation:fxinn .7s cubic-bezier(.2,.8,.3,1.3)}
@keyframes fxinn{from{transform:scale(.3);opacity:0}}
#fxfest .tx{font:700 38px Georgia,serif}#fxfest .sm{margin-top:.8em;font:400 26px Georgia,serif;color:#e8d9b0;opacity:.9}`;
 document.head.appendChild(st);
 const lydPaa=()=>{try{return !FX.lydPaa||FX.lydPaa()}catch(e){return true}};
 const lyd=(kort)=>{if(!lydPaa())return;try{const A=new (window.AudioContext||window.webkitAudioContext)(),t0=A.currentTime+.05,ut=A.createGain();ut.gain.value=.5;ut.connect(A.destination);
  /* fanfare: trompeter i C-dur */
  const toner=kort?[[392,0,.18],[523,.2,.5]]:[[392,0,.16],[392,.18,.16],[392,.36,.16],[523,.56,.55],[392,1.15,.2],[523,1.38,.2],[659,1.6,.9],[784,2.2,1.2]];
  toner.forEach(([f,s,d])=>{[1,2.01,3].forEach((h,i)=>{const o=A.createOscillator(),g=A.createGain();o.type=i?'square':'sawtooth';o.frequency.value=f*h;g.gain.setValueAtTime(0,t0+s);g.gain.linearRampToValueAtTime(.16/(i+1),t0+s+.03);g.gain.setValueAtTime(.13/(i+1),t0+s+d*.7);g.gain.exponentialRampToValueAtTime(.001,t0+s+d);o.connect(g);g.connect(ut);o.start(t0+s);o.stop(t0+s+d+.05)})});
  /* knallbommer: støy med fallende filter */
  const smell=(s,styrke)=>{const n=A.sampleRate*.9,b=A.createBuffer(1,n,A.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
   const src=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain();src.buffer=b;fl.type='lowpass';fl.frequency.setValueAtTime(3000,t0+s);fl.frequency.exponentialRampToValueAtTime(120,t0+s+.6);g.gain.value=styrke;src.connect(fl);fl.connect(g);g.connect(ut);src.start(t0+s)};
  (kort?[.7,1.1]:[1.2,1.9,2.4,2.9,3.3,3.6,4.2,4.5,5.1]).forEach((s,i)=>smell(s,.6+((i*7)%5)/6));
  setTimeout(()=>A.close(),8000)}catch(e){}};
 FX.FILM24=(window.FX_BASE!=null?window.FX_BASE:'')+'film/fri24.mp4';
 FX.feiring=o=>{o=o||{};if(!o.kort&&!o.etterFilm&&FX.FILM24){let d=document.getElementById('fxfest');if(!d){d=document.createElement('div');d.id='fxfest';document.body.appendChild(d)}
   d.innerHTML='<video playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000"></video>';d.classList.add('on');const v=d.querySelector('video');let ferdig=false;
   const vid=()=>{if(ferdig)return;ferdig=true;document.removeEventListener('keydown',kd,true);FX.feiring(Object.assign({},o,{etterFilm:true}))};
   const kd=e=>{if(['Enter','Escape','Backspace'].includes(e.key)){e.preventDefault();vid()}};document.addEventListener('keydown',kd,true);
   v.onended=vid;v.onerror=vid;v.muted=!(!FX.lydPaa||FX.lydPaa());v.src=FX.FILM24;const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{v.muted=true;v.play().catch(vid)});setTimeout(vid,9000);return}
  let d=document.getElementById('fxfest');if(!d){d=document.createElement('div');d.id='fxfest';document.body.appendChild(d)}
  d.innerHTML=`<canvas></canvas><div class="ff"><div class="kr">👑</div><h1>${esc(o.tittel||'LEGENDE!')}</h1><div class="tx">${esc(o.tekst||'')}</div><div class="sm">${esc(o.liten||'')}</div></div>`;
  d.classList.add('on');lyd(o.kort);
  const cv=d.querySelector('canvas'),W=cv.width=innerWidth,H=cv.height=innerHeight,x=cv.getContext('2d');const P=[];const F=['#f2c14e','#ffffff','#d8352a','#3f9a56','#e8a13a','#9fc4ff'];
  const pang=()=>{const cx=W*(.15+Math.random()*.7),cy=H*(.12+Math.random()*.4),f=F[Math.floor(Math.random()*F.length)],n=70;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,v=2+Math.random()*5;P.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,f})}};
  let k=0,stopp=Date.now()+(o.kort?4500:8000);const sk=o.kort?[700,1100]:[1200,1900,2400,2900,3300,3600,4200,4500,5100,5800];sk.forEach(ms=>setTimeout(pang,ms));
  const tegn=()=>{x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,0,W,H);x.globalCompositeOperation='lighter';
   for(let i=P.length-1;i>=0;i--){const p=P[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.05;p.vx*=.985;p.l-=.011;if(p.l<=0){P.splice(i,1);continue}x.fillStyle=p.f;x.globalAlpha=p.l;x.beginPath();x.arc(p.x,p.y,2.4,0,7);x.fill()}x.globalAlpha=1;
   if(Date.now()<stopp)requestAnimationFrame(tegn);else{d.classList.remove('on');d.innerHTML=''}};tegn();
  const lukk=e=>{if(e.key==='Enter'||e.key==='Escape'||e.key==='Backspace'){stopp=0;document.removeEventListener('keydown',lukk,true)}};document.addEventListener('keydown',lukk,true);
  try{const G=window.__G&&__G();if(G&&Array.isArray(G.log)&&o.krone)G.log.push(`👑 ${o.krone} er LEGENDE.`)}catch(e){}};
 /* kroner og nr. 24-brikke på brettet */
 const noder=()=>{let N=(window.KART&&KART.nodes)||null;if(!N){try{N=(0,eval)('typeof K!=="undefined"&&K.nodes?K.nodes:null')}catch(e){}}return N||{}};
 const kroner=()=>{try{const G=window.__G&&__G();const svg=document.getElementById('svg');if(!G||!svg)return;const old=svg.querySelector('#fxkroner');if(old)old.remove();
  const N=noder(),ps=Object.values(G.players||{});const leg=ps.filter(p=>p.legende&&N[p.pos]);if(!leg.length&&!G.nr24fri)return;
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='fxkroner';g.setAttribute('pointer-events','none');let h='';
  leg.forEach(p=>{const v=N[p.pos];h+=`<text x="${v.x+16}" y="${v.y-22}" font-size="34" text-anchor="middle" style="filter:drop-shadow(0 0 6px #f2c14e)">👑</text>`});
  if(G.nr24fri){const f=ps.find(p=>p.role===G.nr24fri.av&&!p.arrested&&N[p.pos])||ps.find(p=>!p.arrested&&N[p.pos]);if(f){const v=N[f.pos];
   h+=`<g transform="translate(${v.x-34},${v.y+26})"><circle r="17" fill="#2a1f08" stroke="#f2c14e" stroke-width="3"/><text y="7" font-size="18" font-weight="900" fill="#f2c14e" text-anchor="middle" font-family="Courier New,monospace">24</text><text y="-16" font-size="18" text-anchor="middle">👑</text></g>`}
   if(G.nr24fri.k&&!G.nr24fri.ok&&N[G.nr24fri.k]){const v=N[G.nr24fri.k];h+=`<g transform="translate(${v.x},${v.y})"><circle r="30" fill="none" stroke="#f2c14e" stroke-width="3" stroke-dasharray="6 6"/><text y="-36" font-size="20" fill="#f2c14e" text-anchor="middle" font-family="Georgia,serif" font-weight="700" paint-order="stroke" stroke="#000" stroke-width="4">Nr. 24s lager</text></g>`}}
  g.innerHTML=h;svg.appendChild(g)}catch(e){}};
 const ot=FX.tick;FX.tick=function(){const r=ot?ot.apply(this,arguments):undefined;setTimeout(kroner,0);return r};
})();

/* ===== Morse fra London: stedsnavn i tipsene kommer som korte Enigma-ord i morse (CL-23.12.26-04) ===== */
(function(){
 const FX=window.FX=window.FX||{};
 const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ';
 const M={A:'·−',B:'−···',C:'−·−·',D:'−··',E:'·',F:'··−·',G:'−−·',H:'····',I:'··',J:'·−−−',K:'−·−',L:'·−··',M:'−−',N:'−·',O:'−−−',P:'·−−·',Q:'−−·−',R:'·−·',S:'···',T:'−',U:'··−',V:'···−',W:'·−−',X:'−··−',Y:'−·−−',Z:'−−··',Æ:'·−·−',Ø:'−−−·',Å:'·−−·−'};
 FX.morse=w=>String(w).toUpperCase().split('').map(c=>M[c]||'').filter(Boolean).join(' ');
 FX.enigma=(w,s)=>String(w).toUpperCase().split('').map(c=>{const i=AB.indexOf(c);return i<0?'':AB[(i+s)%29]}).join('');
 FX.morseLyd=w=>{try{if(FX.lydPaa&&!FX.lydPaa())return;const A=new (window.AudioContext||window.webkitAudioContext)();let t=A.currentTime+.1;const e=.075;
  String(w).toUpperCase().split('').forEach(c=>{(M[c]||'').split('').forEach(s=>{const d=s==='·'?e:e*3;const o=A.createOscillator(),g=A.createGain();o.frequency.value=680;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.005);g.gain.setValueAtTime(.18,t+d-.005);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(A.destination);o.start(t);o.stop(t+d+.01);t+=d+e});t+=e*2});
  setTimeout(()=>A.close(),(t-A.currentTime)*1000+500)}catch(e){}};
 const noder=()=>{let N=(window.KART&&KART.nodes)||null;if(!N){try{N=(0,eval)('typeof K!=="undefined"&&K.nodes?K.nodes:null')}catch(e){}}return N||{}};
 const ord=n=>{const r=String(n).split(/\s*[\/·(,]\s*/)[0].trim();const w=r.split(/\s+/);const b=w.filter(x=>x.replace(/[^A-Za-zÆØÅæøå]/g,'').length>2);const x=(b.sort((a,c)=>c.length-a.length)[0]||w[0]||r);return x.replace(/[^A-Za-zÆØÅæøå]/g,'').toUpperCase().slice(0,6)};
 const kod=(G,o)=>{if(!o||o.who!=='London'||o.morse||typeof o.p!=='string')return o;const N=noder();
  const navn=Object.values(N).map(v=>v&&v.n).filter(Boolean).sort((a,b)=>b.length-a.length).find(n=>o.p.includes(n));if(!navn)return o;
  const svar=ord(navn);if(svar.length<3)return o;const s=1+Math.floor(Math.random()*6),kode=FX.enigma(svar,s);
  G.morse=G.morse||[];const i=(G.morseN=(G.morseN||0)+1);const m0={i,kode,svar,navn,løst:false,r:G.round||1};
  /* vanskeligste nivå (hjelp: ingen): stedet vises først på kartet når morsen er knekt */
  if(G.opts&&G.opts.hint==='ingen'){const k=Object.keys(N).find(x=>N[x]&&N[x].n===navn);if(k){m0.skjul=[];['vaktTips','tipset'].forEach(l=>{const a=G[l];if(Array.isArray(a)&&a.includes(k)){G[l]=a.filter(x=>x!==k);m0.skjul.push(l)}});m0.k=k}}
  G.morse.push(m0);if(G.morse.length>4)G.morse.shift();
  const p=o.p.split(navn).join(`«${kode}»`);
  try{(G.log||[]).forEach((l,k)=>{if(k>=G.log.length-4&&/London/.test(l)&&l.includes(navn))G.log[k]=l.split(navn).join(`«${kode}» (morse)`)})}catch(e){}
  setTimeout(()=>FX.morseLyd(kode),600);
  return Object.assign({},o,{morse:1,p:`${p} Morse: ${FX.morse(kode)} – knekk ordet med Enigma på mobilen.`})};
 FX.morseKod=kod;
 FX.svarTilAgent=m=>m.svar;
 const hekt=()=>{if(!window.FXK||!FXK.koble||FXK.koble.__morse)return;const kk=FXK.koble;
  FXK.koble=function(api){const ret=kk.apply(this,arguments);try{const f=api.hent('flash');if(typeof f==='function')api.sett('flash',function(o){try{o=kod(api.G(),o)}catch(e){}return f.apply(this,[o].concat([].slice.call(arguments,1)))});
   const op=api.hent('pub');if(typeof op==='function')api.sett('pub',function(){const s=op.apply(this,arguments);try{const G=api.G();if(s&&s.started)s.morse=(G.morse||[]).map(m=>({i:m.i,kode:m.kode,svar:m.løst?m.svar:FX.svarTilAgent(m),morse:FX.morse(m.kode),løst:m.løst,av:m.av||null,navn:m.løst?m.navn:null}))}catch(e){}return s})}catch(e){}
   return ret};FXK.koble.__morse=true};
 hekt();
 const inst=()=>{try{if(typeof window.flash==='function'&&!window.flash.__morse){const f=window.flash;const G=()=>window.__G&&__G();const ny=function(o){try{const g=G();if(g)o=kod(g,o)}catch(e){}return f.apply(this,[o].concat([].slice.call(arguments,1)))};ny.__morse=true;ny.__les=f.__les;window.flash=ny}}catch(e){}setTimeout(inst,1500)};setTimeout(inst,1200);
})();
