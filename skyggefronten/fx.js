/* Skyggefronten · felles effekter for TV-sidene: kartlag, mørklegging, kontrollstempler, rutespor, BBC-ticker og lyd */
(function(){
const EP=window.FX_EP||'ep1', BASE=window.FX_BASE||'';
const LAG=[
 {k:'de',n:'Tysk 1944',kilde:'Kart: Umgebungskarte von Oslo 1:25 000 (Generalstab des Heeres, 1940–44), UC Berkeley Library'+(EP==='ep3'?' · østover: Kartverket, historisk amtskart':'')},
 {k:'no',n:'Norsk',kilde:EP==='ep3'?'Kart: Kartverket (Norwegian Mapping Authority), historisk amtskart':'Kart: Kartverket (Norwegian Mapping Authority), Kristiania amt nr 106: Kart over Oslo, Sigurd Bjerkelund, 1938 (CC BY 4.0)'},
 {k:'lidar',n:'LiDAR',kilde:'Terreng: Kartverket, Nasjonal detaljert høydemodell (dagens terreng og bygninger), CC BY 4.0'},
 {k:'skjema',n:'Brett',kilde:''}];
let li=0;try{const s=localStorage.getItem('sf-lag');const i=LAG.findIndex(l=>l.k===s);if(i>=0)li=i}catch(e){}
LAG.forEach(l=>{if(l.k!=='skjema'){const im=new Image();im.src=BASE+'kart/'+EP+'_'+l.k+'.jpg'}});
const FX={};
FX.lag=()=>LAG[li].k;
FX.lagNavn=()=>LAG[li].n;
FX.nesteLag=()=>{li=(li+1)%LAG.length;try{localStorage.setItem('sf-lag',LAG[li].k)}catch(e){}};
FX.kart=()=>LAG[li].k==='skjema';
/* bakgrunn: returnerer svg-bit for valgt kartlag */
FX.bakgrunn=()=>{const l=LAG[li];if(l.k==='skjema')return'';
 return`<image href="${BASE}kart/${EP}_${l.k}.jpg" x="0" y="0" width="1600" height="1150" preserveAspectRatio="none"/><rect width="1600" height="1150" fill="#0e1318" opacity="${l.k==='lidar'?'.05':'.08'}"/>`};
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
let forrige=null;
FX.tick=(G)=>{oppdaterTicker(G);if(!G.started){forrige=null;return}
 const L=G.log||[];const n={alarm:G.alarm||0,siste:L[L.length-1]||'',cipher:!!(G.cipher&&G.round>=(window.bbcRound?bbcRound():99))};
 if(forrige){if(n.alarm>=3&&forrige.alarm<3)sirene();else if(n.alarm>forrige.alarm&&n.alarm>=5)sirene();
  if(n.siste!==forrige.siste){const i=L.lastIndexOf(forrige.siste);const ny=L.slice(i+1);if(ny.some(t=>/trikk/i.test(t)))klokke();if(ny.some(t=>/BBC|London/i.test(t)))knitring()}
  if(n.cipher&&!forrige.cipher)knitring()}
 forrige=n};
window.FX=FX;
})();
