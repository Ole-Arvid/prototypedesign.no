/* Skyggefronten · brettet på mobilen (01.01.2027). Samme fil på TV og mobil. Lastes rett etter peerjs.
   TV-en sender tegningen av brettet til mobiler som har «Brett» åpent. Bare det som alt synes på TV-en sendes. */
(function(){
'use strict';
const P0=window.Peer;if(!P0)return;const TV=!!document.getElementById('stage');
const koble=c=>{if(c.__br)return;c.__br=1;TV?tvKoble(c):monKoble(c)};
window.Peer=class extends P0{constructor(){super(...arguments);this.on('connection',koble)}connect(){const c=super.connect(...arguments);if(c)koble(c);return c}};

/* ---------- TV ---------- */
const folk=new Map();
function tvKoble(c){c.on('data',m=>{if(!m||m.type!=='brett')return;if(m.paa){folk.set(c,{id:m.id,sist:''});sendTil(c)}else folk.delete(c)});c.on('close',()=>folk.delete(c))}
function tegning(){const G=window.__G&&window.__G(),e=document.getElementById('svg'),FX=window.FX;if(!G||!G.started||!e||!FX)return null;
 const svg=e.outerHTML.replace(/<image[^>]*kart\/[^>]*?(\/>|><\/image>)/g,'').replace(/viewBox="[^"]*"/,'viewBox="0 0 1600 1150"').replace(/style="[^"]*"/,'');
 return{type:'brett',svg,kart:FX.lag()==='skjema'?'':(window.FX_BASE||'')+'kart/'+(window.FX_KART||window.FX_EP)+'_'+FX.lag()+'.jpg',alarm:G.alarm||0,runde:G.round||1}}
function sendTil(c,t){const f=folk.get(c);if(!f||!c.open)return;t=t||tegning();if(!t)return;const G=window.__G(),K=(window.SF&&SF.K)||window.KART,p=(G.players||{})[f.id],v=p&&K.nodes[p.pos];
 const sig=t.svg.length+'|'+t.kart+'|'+(v?v.x+','+v.y:'')+'|'+t.alarm+t.svg.slice(-6000);if(sig===f.sist)return;f.sist=sig;try{c.send(Object.assign({meg:v?[v.x,v.y]:null},t))}catch(e){}}
if(TV)setInterval(()=>{if(!folk.size)return;const t=tegning();if(t)folk.forEach((f,c)=>sendTil(c,t))},900);

/* ---------- mobil ---------- */
let kob=null,vis=null,siste=null,id=null;
function monKoble(c){kob=c;const s0=c.send;c.send=function(m){if(m&&m.id&&!id){id=m.id;if(vis)setTimeout(()=>be(true),300)}return s0.apply(this,arguments)};c.on('data',m=>{if(m&&m.type==='brett'){siste=m;if(vis)tegn()}});c.on('open',()=>{if(vis)be(true)})}
const be=paa=>{try{kob&&kob.open&&id&&kob.send({type:'brett',paa,id})}catch(e){}};
/* tar bare inn ren tegning: ingen skript, hendelser eller fremmede adresser */
function rens(t){const d=new DOMParser().parseFromString(t,'image/svg+xml');const r=d.documentElement;if(!r||r.nodeName!=='svg')return null;
 r.querySelectorAll('script,foreignObject,iframe,a,style').forEach(e=>e.remove());[r,...r.querySelectorAll('*')].forEach(e=>{[...e.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/href$/i.test(a.name)&&!/^(#|(\.\.\/)?(kart|bilder|film)\/)/.test(a.value)))e.removeAttribute(a.name)})});return document.importNode(r,true)}
let z=1,px=0,py=0,min=1;
function apne(){if(vis)return;vis=document.createElement('div');vis.id='mbrett';vis.innerHTML='<div class="flate"><div class="ark"><img alt=""><div class="natt"></div><div class="tegn"></div><div class="ring"></div></div></div><div class="top"><b>BRETTET</b><button data-v="meg">◎ Meg</button><button data-v="alt">Hele</button><button data-v="lukk">✕ Lukk</button></div><div class="vent">Henter brettet fra TV-en …</div>';
 document.body.appendChild(vis);vis.addEventListener('click',e=>{const k=e.target.closest('button');if(!k)return;const v=k.dataset.v;if(v==='lukk')lukk();if(v==='alt')hele();if(v==='meg')meg()});gester(vis.querySelector('.flate'));if(siste)tegn(true);be(true);
 setTimeout(()=>{if(vis&&!siste){vis.querySelector('.vent').textContent='Får ikke tak i brettet. Sjekk at spillet er startet på TV-en.'}},6000)}
function lukk(){if(!vis)return;be(false);vis.remove();vis=null}
let forste=true;
function tegn(){const a=vis.querySelector('.ark'),s=rens(siste.svg);if(!s)return;s.removeAttribute('class');const T=a.querySelector('.tegn');T.textContent='';T.appendChild(s);const r=s.querySelector(':scope>rect');if(r&&siste.kart)r.setAttribute('fill','none');
 const im=a.querySelector('img');if(siste.kart&&/^(\.\.\/)?kart\/[\w-]+\.jpg$/.test(siste.kart)){if(im.getAttribute('src')!==siste.kart)im.src=siste.kart;im.style.display=''}else im.style.display='none';
 const q=a.querySelector('.ring');if(siste.meg){q.style.display='';q.style.left=siste.meg[0]+'px';q.style.top=siste.meg[1]+'px'}else q.style.display='none';
 vis.querySelector('.vent').style.display='none';if(forste||!vis.dataset.ok){forste=false;vis.dataset.ok=1;siste.meg?meg():hele()}}
const boks=()=>vis.querySelector('.flate').getBoundingClientRect();
function sett(){const b=boks();min=Math.min(b.width/1600,b.height/1150);z=Math.max(min,Math.min(2.2,z));const w=1600*z,h=1150*z;px=w<=b.width?(b.width-w)/2:Math.min(0,Math.max(b.width-w,px));py=h<=b.height?(b.height-h)/2:Math.min(0,Math.max(b.height-h,py));vis.querySelector('.ark').style.transform=`translate(${px}px,${py}px) scale(${z})`}
function hele(){z=0;sett()}
function meg(){const b=boks(),m=siste&&siste.meg;if(!m)return hele();z=Math.max(.62,b.height/1150);px=b.width/2-m[0]*z;py=b.height/2-m[1]*z;sett()}
function gester(f){const p=new Map();let d0=0,tap=0;const midt=()=>{const a=[...p.values()];return a.length>1?[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])]:[a[0][0],a[0][1],0]};let m0=null;
 const zoom=(f2,x,y)=>{const b=boks(),z1=Math.max(min,Math.min(2.2,z*f2)),k=z1/z;px=x-b.left-(x-b.left-px)*k;py=y-b.top-(y-b.top-py)*k;z=z1};
 f.addEventListener('pointerdown',e=>{f.setPointerCapture&&f.setPointerCapture(e.pointerId);p.set(e.pointerId,[e.clientX,e.clientY]);m0=midt();if(p.size===1){const n=Date.now();if(n-tap<300){zoom(z>min*1.9?min/z:2.4,e.clientX,e.clientY);sett();tap=0}else tap=n}});
 f.addEventListener('pointermove',e=>{if(!p.has(e.pointerId))return;p.set(e.pointerId,[e.clientX,e.clientY]);const m=midt();if(m[2]&&m0[2])zoom(m[2]/m0[2],m[0],m[1]);px+=m[0]-m0[0];py+=m[1]-m0[1];m0=m;if(Math.hypot(e.movementX||0,e.movementY||0)>4)tap=0;sett()});
 const opp=e=>{p.delete(e.pointerId);m0=p.size?midt():null};f.addEventListener('pointerup',opp);f.addEventListener('pointercancel',opp);f.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15,e.clientX,e.clientY);sett()},{passive:false})}
if(!TV){const s=document.createElement('style');s.textContent=`#mbrett{position:fixed;inset:0;z-index:9000;background:#0a0f14;color:#efe4c8;font-family:Georgia,serif}#mbrett .flate{position:absolute;left:0;right:0;top:0;bottom:0;overflow:hidden;touch-action:none}
#mbrett .ark{position:absolute;left:0;top:0;width:1600px;height:1150px;transform-origin:0 0}#mbrett .ark img,#mbrett .natt,#mbrett .tegn,#mbrett .tegn svg{position:absolute;left:0;top:0;width:1600px;height:1150px}
#mbrett .natt{background:radial-gradient(circle 950px at 760px 560px,rgba(5,10,18,.05) 25%,rgba(5,10,18,.34) 70%,rgba(3,6,11,.6))}#mbrett .ring{position:absolute;width:110px;height:110px;margin:-55px 0 0 -55px;border:6px solid #e8a13a;border-radius:50%;animation:mbr 1.6s ease-out infinite}@keyframes mbr{from{transform:scale(.55);opacity:1}to{transform:scale(1.25);opacity:0}}
#mbrett .top{position:absolute;left:0;right:0;bottom:0;display:flex;gap:8px;align-items:center;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:rgba(10,15,20,.88);border-top:2px solid #8a7350}#mbrett .top b{flex:1;font:400 16px "Special Elite","Courier New",monospace;color:#e8a13a;letter-spacing:.08em}#mbrett button{min-height:46px;padding:0 14px;font-size:16px;background:#141c24;color:#efe4c8;border:1px solid #8a7350;border-radius:8px}
#mbrett .vent{position:absolute;left:10%;right:10%;top:42%;text-align:center;font-size:18px}`;document.head.appendChild(s);
 const knapp=()=>{const n=document.getElementById('tabs');if(!n)return setTimeout(knapp,500);if(document.getElementById('bbrett'))return;const k=document.createElement('button');k.id='bbrett';k.textContent='Brett';k.onclick=e=>{e.stopPropagation();apne()};n.appendChild(k);n.style.gridTemplateColumns=`repeat(${n.children.length},1fr)`};
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',knapp):knapp();window.addEventListener('resize',()=>{if(vis)sett()})}
window.MBRETT={apne,lukk,abonnenter:()=>folk.size};
})();
