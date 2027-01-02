/* Skyggefronten · stemning på brettet, v4 (02.01.2027). Lastes rett etter fx.js i tv.html.
   Lag nederst til øverst: kartbilde, natt/lampe (CSS), lerret med lys og vær, og så spillets egen SVG med ruter, brikker og navn.
   Ingenting tegnes over stedsnavn. Spillets regler er ikke endret.
   Grafikk: auto / full / middels / lett / tv / av. «av» er brettet slik det var før.
   «tv» er for svake TV-nettlesere: kart, natt og rød glød tegnes én gang, og bare lysene flyttes (av skjermkortet). */
(function(){
'use strict';
const FX=window.FX,EP=window.FX_EP||'ep1',BASE=window.FX_BASE||'',KART=window.FX_KART||EP;if(!FX||!FX.bakgrunn)return;
const W=1600,H=1150,$=id=>document.getElementById(id);
const les0=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}},skriv=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const hentG=()=>{try{return window.__G&&window.__G()}catch(e){return null}};
const redusert=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);

/* ---------- grafikkvalg ---------- */
const VALG=['auto','full','middels','lett','tv','av'],NR={full:3,middels:2,lett:1,tv:.5,av:0},navnPaa=n=>n>=3?'full':n>=2?'middels':n>=1?'lett':n>0?'tv':'av';
const ERTV=/Tizen|SMART-?TV|Web0S|webOS|HbbTV|BRAVIA|AFT[A-Z]/i.test(navigator.userAgent);
let valg=les0('sf-grafikk','auto');if(!VALG.includes(valg))valg='auto';
let auto=+les0('sf-grafikk-auto2',ERTV?'.5':'3');if(![.5,1,2,3].includes(auto))auto=3;
const niva=()=>valg==='auto'?auto:NR[valg];
const tekst=()=>'Grafikk: '+(valg==='auto'?'auto ('+navnPaa(auto)+')':valg);

/* ---------- brettene ---------- */
const FJORD=[[0,960],[230,870],[440,940],[560,890],[720,770],[790,800],[760,930],[740,1150],[400,1150],[300,1040],[130,1060],[0,1100]];
const SKIEN=[[0,860],[260,1000],[580,930],[690,740],[760,870],[840,800],[1080,890],[1130,1150],[880,1050],[800,930],[740,1070],[480,1050],[0,990]];
const OSLO=[[40,880,52,24,800],[1270,930,-48,26,800],[1290,90,-118,20,700]];
const B={
 ep1:{lys:OSLO,lampe:[640,520,900],regn:1,vann:FJORD},
 ep2:{lys:[[465,1040,40,28,820],[1560,300,-112,22,760],[40,640,78,24,700]],lampe:[900,640,900],regn:1,royk:[[1190,1000],[1360,945],[1500,840]],smell:1},
 ep3:{lys:[[40,930,42,24,760],[1180,1060,-40,24,700],[900,40,170,26,650]],lampe:[700,600,950],kald:1,sno:1,vann:[[920,600],[1040,500],[1200,680],[1280,900],[1280,1100],[1200,1080],[1140,860],[980,760]]},
 ep4:{lys:[[40,980,58,26,800],[1140,985,-62,24,800],[1290,90,-118,20,700]],lampe:[640,620,900],regn:1,vann:FJORD,take:[[330,1010,520],[820,1060,560],[130,860,360]],smell:1},
 ep5:{lys:OSLO,lampe:[640,520,900],regn:.4,vann:FJORD},
 g1:{lys:[[80,1040,48,24,820],[1500,900,-58,24,760],[1540,110,-115,20,700]],lampe:[800,640,950],vann:SKIEN,take:[[520,1090,520],[1000,1070,460]]},
 g2:{lys:[[1040,1010,20,26,760],[1540,880,-50,20,760],[900,80,150,24,650]],lampe:[1000,560,1050],vann:[[920,980],[960,910],[1120,840],[1380,980],[1380,1150],[1240,1100]],royk:[[1208,860],[1290,820]],brann:[1208,883]}};
B.g3=B.g4=B.g1;const b=B[EP]||B.ep1;
const K=()=>(window.SF&&SF.K)||window.KART||{nodes:{}};

/* ---------- lagene ---------- */
const css=document.createElement('style');
css.textContent=`#stlag{position:absolute;left:0;top:0;overflow:hidden;pointer-events:none;background:#121a22}
#stlag .kam,#stlag .ark{position:absolute;left:0;top:0;transform-origin:0 0}#stlag .kam{width:100%;height:100%}#stlag .ark{width:${W}px;height:${H}px;overflow:hidden}
#stlag .ark>*{position:absolute;left:0;top:0;width:100%;height:100%}
#game.stpa #map #svg{transform:var(--kam,none);transform-origin:0 0;transition:none!important;will-change:transform}
#game.stpa #map #svg>rect:first-of-type{fill:transparent}
#game.stlett .fxflyt{animation:none!important}
#stage.sttv .grain{display:none}#stage.sttv #fxtick span{animation-timing-function:steps(200)}
#stlag .bakt,#stlag .tvl{display:none}#stage.sttv #stlag .bakt,#stage.sttv #stlag .tvl{display:block}#stage.sttv #stlag .ark>img,#stage.sttv #stlag .natt,#stage.sttv #stlag .lampe,#stage.sttv #stlag .lys{display:none}#stage.sttv #stlag.smell .lys{display:block}
#stlag .ark>.tvl{width:0;height:0;overflow:visible}#stlag .tvl>*{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform,opacity;transition:transform .25s linear,opacity .25s linear}#stlag .tvl i{width:150px;height:150px;border:7px solid #fff;border-radius:50%;opacity:0}
body.stvent #end,body.stvent #fxvis,body.stvent #fxkast{visibility:hidden!important}
#stbrann{position:absolute;left:0;top:0;pointer-events:none;z-index:3}
.st3d{width:200px;height:200px;perspective:1100px;margin:22px 0 30px;position:relative}.st3d .kub{position:absolute;inset:0;transform-style:preserve-3d;will-change:transform}
.st3d .fxd{position:absolute;inset:0;width:200px!important;height:200px!important;font-size:200px;border-radius:.13em;box-shadow:inset 0 0 .16em rgba(90,60,20,.55);backface-visibility:hidden}
.st3d .sk{position:absolute;left:10%;right:10%;bottom:-26px;height:34px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.65),transparent)}`;
document.head.appendChild(css);
let bakt,tvl,baktSig='';let lag=null,ark,kam,img,natt,lampe,cv,cx,spc,cw=0,ch=0;
function byggLag(){const g=$('game'),m=$('map');if(!g||!m)return false;if(lag)return true;
 lag=document.createElement('div');lag.id='stlag';lag.innerHTML='<div class="kam"><div class="ark"><img alt=""><div class="natt"></div><div class="lampe"></div><canvas class="spor"></canvas><canvas class="lys"></canvas><canvas class="bakt"></canvas><div class="tvl"></div></div></div>';
 g.insertBefore(lag,g.firstChild);kam=lag.firstChild;ark=kam.firstChild;[img,natt,lampe,spc,cv,bakt,tvl]=ark.children;ark.insertBefore(bakt,spc);ark.insertBefore(tvl,cv);cx=cv.getContext('2d');m.style.zIndex=1;
 const [lx,ly,lr]=b.lampe,v=b.kald?'207,224,238':'255,191,102';
 lampe.style.background=`radial-gradient(circle ${lr*.62}px at ${lx}px ${ly}px,rgba(${v},.30),rgba(${v},.10) 55%,rgba(${v},0))`;
 natt.style.background=`radial-gradient(circle ${lr}px at ${lx}px ${ly}px,rgba(5,10,18,0) 25%,rgba(5,10,18,.30) 70%,rgba(3,6,11,.58))`;
 storrelse();return true}
function storrelse(){const n=niva(),r=n>=3?.72:n>=2?.52:.38;cv.width=Math.round(W*r);cv.height=Math.round(H*r)}
/* følger spillets egen zoom (viewBox) og kinokameraet */
let boks=[0,0],sistVB='',maalT=0,s0=1,ox=0,oy=0;
function plasser(t){const m=$('map');if(t>maalT){maalT=t+700;const q=m.getBoundingClientRect(),g=$('game').getBoundingClientRect();if(Math.abs(q.width-boks[0])>.5||Math.abs(q.height-boks[1])>.5){boks=[q.width,q.height];lag.style.width=q.width+'px';lag.style.height=q.height+'px';lag.style.left=(q.left-g.left)+'px';lag.style.top=(q.top-g.top)+'px';sistVB=''}}
 const e=$('svg'),vb=e?e.getAttribute('viewBox'):'0 0 1600 1150';if(vb!==sistVB&&boks[0]){sistVB=vb;const [x,y,w,h]=vb.split(' ').map(Number);s0=Math.min(boks[0]/w,boks[1]/h);ox=(boks[0]-w*s0)/2-x*s0;oy=(boks[1]-h*s0)/2-y*s0;ark.style.transform=`translate(${ox}px,${oy}px) scale(${s0})`}}
const KA={z:1,x:0,y:0,siste:''};
function kamera(dt,maal){const [bw,bh]=boks;if(!bw)return;if(!KA.x){KA.x=bw/2;KA.y=bh/2}
 const paaFull=sistVB==='0 0 1600 1150',f=maal&&paaFull&&niva()>=2&&!redusert;const z=f?maal.z:1,tx=f?ox+maal.x*s0:bw/2,ty=f?oy+maal.y*s0:bh/2,k=1-Math.exp(-dt*(f?1.9:1.5));
 KA.z+=(z-KA.z)*k;KA.x+=(tx-KA.x)*k;KA.y+=(ty-KA.y)*k;if(Math.abs(KA.z-1)<.002&&!f){KA.z=1;KA.x=bw/2;KA.y=bh/2}
 const hx=bw/2/KA.z,hy=bh/2/KA.z,px=Math.max(hx,Math.min(bw-hx,KA.x)),py=Math.max(hy,Math.min(bh-hy,KA.y));
 const tr=KA.z===1?'none':`translate(${(bw/2-KA.z*px).toFixed(2)}px,${(bh/2-KA.z*py).toFixed(2)}px) scale(${KA.z.toFixed(4)})`;
 if(tr!==KA.siste){KA.siste=tr;kam.style.transform=tr;$('map').style.setProperty('--kam',tr)}}

/* ---------- ferdigtegnede flekker (billige å tegne) ---------- */
const flekk=(...st)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);st.forEach(([p,f])=>g.addColorStop(p,f));x.fillStyle=g;x.fillRect(0,0,128,128);return c};
const S={pool:flekk([0,'rgba(255,248,226,.85)'],[.55,'rgba(255,241,204,.4)'],[1,'rgba(255,241,204,0)']),
 rod:flekk([0,'rgba(255,74,48,.75)'],[1,'rgba(255,74,48,0)']),take:flekk([0,'rgba(203,216,224,.8)'],[.5,'rgba(188,203,213,.45)'],[1,'rgba(185,200,210,0)']),
 royk:flekk([0,'rgba(239,233,220,.85)'],[1,'rgba(141,138,132,0)']),mork:flekk([0,'rgba(60,54,50,.8)'],[1,'rgba(40,36,34,0)']),ild:flekk([0,'rgba(255,250,220,1)'],[.3,'rgba(255,196,77,.9)'],[.7,'rgba(240,90,30,.4)'],[1,'rgba(200,50,20,0)']),
 glimt:flekk([0,'rgba(235,248,255,1)'],[.25,'rgba(200,230,245,.55)'],[1,'rgba(180,215,235,0)'])};
const tegn=(s,x,y,rx,ry,a)=>{if(a<=.01)return;cx.globalAlpha=a>1?1:a;cx.drawImage(s,x-rx,y-ry,rx*2,ry*2)};
let fro=12345;const rnd=()=>(fro=(fro*16807)%2147483647)/2147483647;

/* ---------- vann som glitrer ---------- */
const inni=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,d]=p[i],[e,f]=p[j];if((d>y)!==(f>y)&&x<(e-a)*(y-d)/(f-d)+a)c=!c}return c};
let glimt=null;function lagGlimt(){glimt=[];const k=K(),n=k.nodes;if(b.vann){let f=0;while(glimt.length<110&&f++<6000){const x=rnd()*W,y=rnd()*H;if(inni(b.vann,x,y))glimt.push([x,y,rnd()*6.28,.5+rnd()*1.1,7+rnd()*12])}}
 (k.elv||[]).forEach(([p,q])=>{const A=n[p],C=n[q];if(!A||!C)return;const dx=C.x-A.x,dy=C.y-A.y,d=Math.hypot(dx,dy)||1;for(let i=0;i<d/28;i++){const t=rnd(),o=(rnd()<.5?-1:1)*(11+rnd()*10);glimt.push([A.x+dx*t-dy/d*o,A.y+dy*t+dx/d*o,rnd()*6.28,.7+rnd()*1.3,6+rnd()*8])}});
 for(let i=glimt.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[glimt[i],glimt[j]]=[glimt[j],glimt[i]]}}
function vann(t,n){if(!glimt)lagGlimt();const m=Math.min(glimt.length,n>=3?180:80);for(let i=0;i<m;i++){const g=glimt[i],s=Math.sin(t*g[3]+g[2]);if(s<.45)continue;const a=(s-.45)/.55;tegn(S.glimt,g[0]+Math.sin(t*.4+g[2])*5,g[1],g[4]*(1+a),g[4]*.34,a*a*.9)}}

/* ---------- regn og snø ---------- */
const dr=Array.from({length:150},()=>[rnd()*1900-150,rnd()*H,.75+rnd()*.5]),fn=Array.from({length:150},()=>[rnd()*W,rnd()*H,1.6+rnd()*2.6,rnd()*6.28]);
function regn(t,dt,n,a){const m=Math.round((n>=3?140:65)*b.regn*(.7+a*.05));cx.globalAlpha=.34;cx.strokeStyle='#cfdde8';cx.lineWidth=1.7;cx.beginPath();
 for(let i=0;i<m;i++){const d=dr[i];d[1]+=1150*d[2]*dt;d[0]-=230*d[2]*dt;if(d[1]>H){d[1]=-50;d[0]=rnd()*1900}cx.moveTo(d[0],d[1]);cx.lineTo(d[0]-8*d[2],d[1]+40*d[2])}cx.stroke();
 if(n>=3){cx.globalAlpha=.3;cx.beginPath();for(let i=0;i<m/5;i++){const p=(t*1.7+i*.37)%1,x=(i*397+Math.floor(t*1.7+i*.37)*613)%W,y=(i*271+Math.floor(t*1.7+i*.37)*389)%H;cx.moveTo(x+4+p*13,y);cx.ellipse(x,y,4+p*13,2+p*6,0,0,6.29)}cx.stroke()}}
function sno(t,dt,n){const m=n>=3?150:70;cx.globalAlpha=.8;cx.fillStyle='#f4f9fc';cx.beginPath();for(let i=0;i<m;i++){const f=fn[i];f[1]+=(26+f[2]*12)*dt;f[0]+=Math.sin(t*.7+f[3])*14*dt-9*dt;if(f[1]>H)f[1]=-6;if(f[0]<0)f[0]+=W;cx.moveTo(f[0]+f[2],f[1]);cx.arc(f[0],f[1],f[2],0,6.29)}cx.fill()}

/* ---------- spor i snøen (samme veier som spillets rutespor) ---------- */
let sporSig='',sporNy=0;
function fotspor(t){if(!b.sno)return;let d={};try{d=JSON.parse(localStorage.getItem('sf-spor-'+EP)||'{}')}catch(e){}
 const sig=JSON.stringify(d);if(sig!==sporSig){if(sporSig)sporNy=t;sporSig=sig}else if(t-sporNy>4&&spc.dataset.ok===sig)return;
 const f=Math.min(1,(t-sporNy)/3.5);if(spc.width!==960){spc.width=960;spc.height=690}const c=spc.getContext('2d');c.setTransform(.6,0,0,.6,0,0);c.clearRect(0,0,W,H);const n=K().nodes;
 Object.keys(d).forEach((id,pi)=>{const a=(d[id]||[]).filter(k=>n[k]).slice(-6),o=(pi%3-1)*14;for(let i=1;i<a.length;i++){const A=n[a[i-1]],C=n[a[i]],sist=i===a.length-1,dx=C.x-A.x,dy=C.y-A.y,L=Math.hypot(dx,dy);if(L<60)continue;const ux=dx/L,uy=dy/L,al=.9-(a.length-1-i)*.16;
  for(let q=34,s=1;q<L-34;q+=17,s=-s){if(sist&&q/L>f)break;const x=A.x+ux*q-uy*(o+19+s*6),y=A.y+uy*q+ux*(o+19+s*6);c.save();c.translate(x,y);c.rotate(Math.atan2(uy,ux));c.globalAlpha=al*.9;c.fillStyle='#eef5fa';c.beginPath();c.ellipse(-1,-1,7.5,4.6,0,0,6.29);c.fill();c.fillStyle='#1b2733';c.globalAlpha=al;c.beginPath();c.ellipse(0,0,5.6,2.9,0,0,6.29);c.fill();c.restore()}}});
 if(f>=1)spc.dataset.ok=sig}

/* ---------- gnister og røyk ---------- */
let P=[];
function smell(x,y){P.push({s:S.ild,x,y,vx:0,vy:0,r:60,v:420,t:0,l:.55,a:1});for(let i=0;i<60;i++){const g=Math.random()*6.28,f=120+Math.random()*420;P.push({g:1,x,y,vx:Math.cos(g)*f,vy:Math.sin(g)*f*.8,t:0,l:.6+Math.random()*1.3,a:1})}
 for(let i=0;i<16;i++){const g=Math.random()*6.28,f=20+Math.random()*60;P.push({s:i%3?S.mork:S.royk,x:x+Math.cos(g)*20,y:y+Math.sin(g)*20,vx:Math.cos(g)*f-18,vy:Math.sin(g)*f-45,r:34,v:38+Math.random()*30,t:-Math.random()*.5,l:3+Math.random()*1.6,a:.8})}}
function partikler(dt){if(!P.length)return;cx.lineWidth=3;P=P.filter(p=>{p.t+=dt;if(p.t<0)return true;const k=p.t/p.l;if(k>=1)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.g){p.vx*=1-1.6*dt;p.vy=p.vy*(1-1.6*dt)+110*dt;cx.globalAlpha=1-k;cx.strokeStyle=k<.4?'#fff0b8':'#ff9a3c';cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);cx.stroke()}
  else tegn(p.s,p.x,p.y,p.r+p.v*p.t,p.r+p.v*p.t,p.a*(1-k)*Math.min(1,p.t*5));return true})}
function royk(t){(b.royk||[]).forEach(([x,y],j)=>{for(let i=0;i<4;i++){const k=((t/9+i/4+j*.145)%1);tegn(S.royk,x-90*k,y-210*k,26+89*k,26+69*k,k<.3?k/.3:1-(k-.3)/.7)}})}

/* ---------- LiDAR-relieff: lyset treffer husene og terrenget fra lyskasterens side ----------
   Lages av selve LiDAR-bildet (et skyggekart), ikke av ekte høydetall. */
const R={st:0,d:null,ret:[]};const RW=800,RH=575;
function relieff(){if(R.st===2||R.st===9)return;if(R.st===0){if(!img.complete||!img.naturalWidth)return;try{const c=document.createElement('canvas');c.width=RW;c.height=RH;const x=c.getContext('2d');x.drawImage(img,0,0,RW,RH);const d=x.getImageData(0,0,RW,RH).data;R.h=new Float32Array(RW*RH);for(let i=0;i<RW*RH;i++)R.h[i]=d[i*4]*.5+d[i*4+1]*.5;R.st=1}catch(e){R.st=9}return}
 const nr=R.ret.length,v=nr*Math.PI/4,dx=Math.cos(v),dy=Math.sin(v),c=document.createElement('canvas');c.width=RW;c.height=RH;const x=c.getContext('2d'),I=x.createImageData(RW,RH),o=I.data,h=R.h;
 const ix=Math.round(dx*2),iy=Math.round(dy*2);
 for(let y=3;y<RH-3;y++)for(let q=3;q<RW-3;q++){const i=y*RW+q,f=(h[i+iy*RW+ix]-h[i-iy*RW-ix])*1.7,p=i*4;if(f>0){o[p]=255;o[p+1]=240;o[p+2]=205;o[p+3]=f>215?215:f}else{o[p]=6;o[p+1]=8;o[p+2]=14;o[p+3]=f<-225?225:-f}}
 x.putImageData(I,0,0);R.ret.push(c);if(R.ret.length===8){R.st=2;R.h=null}}
const tmp=document.createElement('canvas');tmp.width=tmp.height=256;const tx0=tmp.getContext('2d');const maske=flekk([0,'rgba(0,0,0,1)'],[.6,'rgba(0,0,0,.95)'],[1,'rgba(0,0,0,0)']);
function relieffLys(l,a){const r=185,v=Math.atan2(l.py-l.y,l.px-l.x),q=((v/(Math.PI/4))%8+8)%8,i=Math.floor(q),f=q-i,x=tx0;x.globalCompositeOperation='source-over';x.clearRect(0,0,256,256);const k=RW/W;
 const sx=(l.px-r)*k,sy=(l.py-r)*k,sw=r*2*k;x.globalAlpha=1-f;x.drawImage(R.ret[i],sx,sy,sw,sw,0,0,256,256);x.globalAlpha=f;x.drawImage(R.ret[(i+1)%8],sx,sy,sw,sw,0,0,256,256);x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.drawImage(maske,0,0,256,256);cx.globalAlpha=a;cx.drawImage(tmp,l.px-r,l.py-r,r*2,r*2)}

/* ---------- lyskastere som følger spillet ----------
   Ro: sveiper. Hendelse: går med jevn fart til stedet, stopper, holder, og sveiper videre.
   Leser bare det som alt er synlig på TV-en. Hemmelige tips på mobilen røpes aldri. */
const FART=400,SVEIP=110,BR=98;
const pkt=(l,g)=>{const v=g*Math.PI/180;return[l.x+Math.sin(v)*l.L,l.y-Math.cos(v)*l.L]};
const L=b.lys.map(([x,y,m,u,len])=>{const l={x,y,m,u,L:len,side:1,mal:null,slukk:0,styrke:1,ring:0};[l.px,l.py]=pkt(l,m);return l});
let ko=[],forrige=null,nestePoll=0,strom=0,ute=false;
const antall=a=>Math.min(L.length,a>=7?3:2);
const FARGE={kontroll:'#ff5a3c',funn:'#ffc44d',tips:'#fff1cc'};
const sted=t=>{let f=null;const n=K().nodes;for(const k in n)if(t.includes(n[k].n)&&(!f||n[k].n.length>f.n.length))f=n[k];return f};
const avst=(l,v)=>Math.hypot(l.px-v.x,l.py-v.y);
const vik=(v,d)=>({x:Math.max(60,Math.min(1540,v.x+(v.x>800?-d:d))),y:Math.max(60,Math.min(1090,v.y+(v.y>560?-d*.6:d*.6)))});
const bil=G=>G.peil||G.pat||null;
function gi(l,h){l.mal={vei:(h.vei||[]).concat({x:h.v.x,y:h.v.y}),slag:h.slag,hold:h.hold,fart:h.fart||FART,slukk:h.slukk||0,z:h.z||0,frem:false,id:h.id,vent:0};l.ring=0}
const alle=(G,h)=>{ko=[];L.slice(0,antall(G.alarm||0)).forEach(l=>{l.slukk=0;gi(l,h)})};
function fordel(n){const lys=L.slice(0,n).filter(l=>!(l.slukk>0));
 while(ko.length){const h=ko[0],ledig=lys.filter(l=>!l.mal);
  if(h.alle){/* låst opp går foran vanlig følging, men aldri foran en kontroll */if(!lys.length||lys.some(l=>l.mal&&/kontroll|funn/.test(l.mal.slag)))return;lys.forEach(l=>gi(l,h))}
  else{if(!ledig.length)return;const p0=(h.vei&&h.vei[0])||h.v;gi(ledig.sort((p,q)=>avst(p,p0)-avst(q,p0))[0],h)}
  ko.shift()}}
const inn=h=>{if(ko.length<5)ko.push(h)};
function les(G){const sp={};Object.entries(G.players||{}).forEach(([id,p])=>sp[id]={pos:p.pos,avhor:!!p.avhor,hidden:!!p.hidden,arr:!!p.arrested});
 const log=G.log||[],h2=document.querySelector('#ov.on #ovbox h2'),vist=h2?h2.textContent.trim():'',n={sp,logg:new Set(log),vist,peil:bil(G)};
 if(strom&&strom!==G.round)strom=0;
 ute=!!(G.flags&&G.flags.flyalarm===G.round);
 if(forrige){const nn=K().nodes,nye=log.filter(t=>!forrige.logg.has(t));
  if(nye.some(t=>/Strømbrudd/.test(t))){strom=G.round;ko=[];L.forEach(l=>l.mal=null)}
  const stille=strom||ute;
  Object.entries(sp).forEach(([id,p])=>{const f=forrige.sp[id],v=nn[p.pos];if(!f||!v)return;const fv=nn[f.pos]||v;
   if(p.arr&&!f.arr){ko=[];const l=L.slice(0,antall(G.alarm||0)).sort((a,c)=>avst(a,fv)-avst(c,fv))[0];if(!strom)gi(l,{v,vei:[fv],slag:'kontroll',hold:1.5,fart:230,slukk:4,z:1.35});return}
   if(p.avhor&&!f.avhor){if(!strom)alle(G,{v,vei:[vik(v,150)],slag:'kontroll',hold:1.5,id,z:1.75});return}
   if(stille)return;
   if(p.hidden&&!f.hidden){const a=f.pos!==p.pos?fv:vik(v,190);inn({v:vik(a,120),vei:[a,{x:a.x-110,y:a.y-70},{x:a.x+90,y:a.y-90}],slag:'leter',hold:.6,fart:260});return}
   if(f.pos!==p.pos&&!p.hidden&&!p.arr)inn({v,vei:[fv],slag:'agent',hold:2.5})});
  if(!stille){const c=bil(G);if(c&&c!==forrige.peil&&nn[c])inn({v:nn[c],vei:nn[forrige.peil]?[nn[forrige.peil]]:[],slag:'bil',hold:2,fart:260});
   /* London-tips er morse: lyset går dit først når morsen er knekt */
   nye.forEach(t=>{if(t.includes('→'))return;const v=sted(t);if(!v)return;
    if(/ fant | hentet |knekt|knakk/.test(t))inn({v,slag:'funn',hold:3.5,alle:true});
    else if(/Tom dropboks|Felle/.test(t))inn({v,slag:'agent',hold:2})})}
  if(vist&&vist!==forrige.vist){const v=sted(vist);
   if(v&&/^Razzia/.test(vist)){if(!strom)alle(G,{v,slag:'kontroll',hold:5,z:1.5})}
   else if(v&&v.n===vist&&!stille)inn({v,slag:'tips',hold:4})}}
 forrige=n}
/* ligger det noe over kartet (telegram, terning, avis, film)? Da venter lyset */
let dk0=false,dkT=0;
function skjult(t,slutt){if(t<dkT)return dk0;dkT=t+200;const m=$('map');if(!m)return dk0=false;const q=m.getBoundingClientRect(),e=document.elementFromPoint(q.left+q.width*.5,q.top+q.height*.5);
 return dk0=!!(e&&!m.contains(e)&&!e.contains(m)&&!(slutt&&e.closest('#end')&&e.tagName!=='VIDEO'))}
function flytt(G,dt,n,dekket){let kmaal=null;
 L.slice(0,n).forEach((l,i)=>{let tx,ty,f;if(l.slukk>0)l.slukk-=dt;
  const ms=strom||l.slukk>0?0:1;l.styrke=ms>l.styrke?Math.min(1,l.styrke+dt*1.2):Math.max(ms,l.styrke-dt*(strom?6:2));
  const m=l.mal;
  if(m){tx=m.vei[0].x;ty=m.vei[0].y;f=m.fart}
  else if(ute){tx=l.side>0?1480-i*160:120+i*160;ty=30+i*30;f=SVEIP*2.4}
  else{[tx,ty]=pkt(l,l.m+(redusert?0:l.side*l.u));f=SVEIP*((G.alarm||0)>=5?1.5:1)}
  const dx=tx-l.px,dy=ty-l.py,d=Math.hypot(dx,dy),s=redusert?d:f*dt;
  if(m&&dekket&&!m.frem);
  else if(m&&m.vent>0)m.vent-=dt;
  else if(d<=s||d<1){l.px=tx;l.py=ty;if(!m)l.side*=-1;else if(m.vei.length>1){m.vei.shift();m.vent=m.slag==='kontroll'&&!redusert?.45:0}else m.frem=true}
  else{l.px+=dx/d*s;l.py+=dy/d*s}
  if(m&&m.z&&!dekket){const sl=m.vei[m.vei.length-1];kmaal={x:m.fart===FART?sl.x:l.px,y:m.fart===FART?sl.y:l.py,z:m.z}}
  if(m&&m.frem){l.ring+=dt;const p=m.slag==='kontroll'&&m.id&&G.players[m.id];if(!(p&&p.avhor)&&!dekket)m.hold-=dt;if(m.hold<=0){l.slukk=m.slukk;l.mal=null}}});
 return kmaal}
function lysTegn(n,a,nv){L.slice(0,n).forEach(l=>{const al=(l.mal?.95:Math.min(.8,.42+a*.04))*l.styrke;if(al<.02)return;const dx=l.px-l.x,dy=l.py-l.y,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,w=BR*.82;
  if(nv>=3&&FX.lag()==='lidar'&&R.st===2)relieffLys(l,Math.min(1,al*1.15));
  const g=cx.createLinearGradient(l.x,l.y,l.px,l.py);g.addColorStop(0,'rgba(255,246,218,.75)');g.addColorStop(.5,'rgba(255,241,204,.36)');g.addColorStop(1,'rgba(255,241,204,.12)');
  cx.globalAlpha=al;cx.fillStyle=g;cx.beginPath();cx.moveTo(l.x+nx*7,l.y+ny*7);cx.lineTo(l.px+nx*w,l.py+ny*w);cx.lineTo(l.px-nx*w,l.py-ny*w);cx.lineTo(l.x-nx*7,l.y-ny*7);cx.fill();
  tegn(S.pool,l.px,l.py,BR,BR,al*(FX.lag()==='lidar'&&nv>=3?.62:1));tegn(S.pool,l.x,l.y,26,26,al);
  const m=l.mal,c=m&&m.frem&&FARGE[m.slag];if(c){const f=(l.ring%1.4)/1.4;cx.globalAlpha=(1-f)*.95;cx.strokeStyle=c;cx.lineWidth=6;cx.beginPath();cx.arc(l.px,l.py,42+f*85,0,6.29);cx.stroke()}})}

/* ---------- slutten: lysene slukner (seier), sabotasjen smeller, eller kartet brenner (tap) ----------
   Sluttskjerm og sluttfilm holdes igjen noen sekunder så det blir sett. */
const SL={k:null,t:0,tap:false,ferdig:false,smelt:false};let bc=null,bs=null;
function brann(f){const m=$('map');if(!bc){bc=document.createElement('canvas');bc.id='stbrann';$('game').appendChild(bc);bs=document.createElement('canvas');bs.width=200;bs.height=144;
  const g=[];for(let i=0;i<26*19;i++)g.push(Math.random());const N=new Float32Array(200*144);for(let y=0;y<144;y++)for(let x=0;x<200;x++){let v=0,am=.6;for(const q of[22,9]){const gx=x/q,gy=y/q,ix=Math.floor(gx),iy=Math.floor(gy),fx=gx-ix,fy=gy-iy,p=(a,c)=>g[((iy+c)%19)*26+(ix+a)%26];v+=am*((p(0,0)*(1-fx)+p(1,0)*fx)*(1-fy)+(p(0,1)*(1-fx)+p(1,1)*fx)*fy);am*=.66}
   const e=Math.min(x,199-x,(y)*1.2,(143-y)*1.2)/86;N[y*200+x]=e*.95+v*.42}bs.N=N;bs.I=bs.getContext('2d').createImageData(200,144)}
 const q=m.getBoundingClientRect();if(bc.style.width!==q.width+'px'){bc.style.width=q.width+'px';bc.style.height=q.height+'px';bc.width=800;bc.height=576}
 const o=bs.I.data,N=bs.N,T=f*1.5;for(let i=0;i<N.length;i++){const d=T-N[i],p=i*4;if(d<=-.05){o[p+3]=0}else if(d<0){const k=(d+.05)/.05;o[p]=70;o[p+1]=38;o[p+2]=14;o[p+3]=k*190}else if(d<.035){const u=Math.random()*40;o[p]=255;o[p+1]=150+u;o[p+2]=40;o[p+3]=245}else if(d<.07){o[p]=190;o[p+1]=50;o[p+2]=14;o[p+3]=245}else{o[p]=8;o[p+1]=7;o[p+2]=8;o[p+3]=250}}
 bs.getContext('2d').putImageData(bs.I,0,0);const c=bc.getContext('2d');c.clearRect(0,0,800,576);c.imageSmoothingEnabled=true;c.drawImage(bs,0,0,800,576)}
function slipp(){if(!SL.ferdig){SL.ferdig=true;document.body.classList.remove('stvent');const v=document.querySelector('#fxvis video');if(v){try{v.currentTime=0;const p=v.play();p&&p.catch&&p.catch(()=>{v.controls=true})}catch(e){}}}}
function slutt(G,t,dt,n){const k=G.over.h+'|'+G.over.p;if(SL.k!==k){SL.k=k;SL.t=0;SL.v=0;SL.ferdig=SL.smelt=false;SL.tap=/mislyktes|tatt|sprengt|Tapt|taus/i.test(k)||!/seier|fri/i.test(G.over.h);ko=[];L.forEach(l=>l.mal=null);document.body.classList.add('stvent')}
 if(SL.ferdig&&!SL.tap){L.forEach(l=>l.styrke=0);return}
 if(!SL.ferdig){const v=document.querySelector('#fxvis video');if(v&&!v.paused)try{v.pause()}catch(e){}}
 SL.v+=dt;if(!skjult(t,true)||SL.v>12)SL.t+=dt;
 if(SL.tap){const f=Math.min(1,SL.t/4.6);if(!SL.ferdig&&niva()>0)brann(f);if(f>=1)slipp();return}
 let st=.8;if(b.smell){if(!SL.smelt&&SL.t>.5){SL.smelt=true;const p=K().nodes[G.safe]||K().nodes[(Object.values(G.players||{}).find(x=>!x.arrested)||{}).pos]||{x:800,y:575};SL.p=p;smell(p.x,p.y);setTimeout(()=>smell(p.x+50,p.y-20),650)}st=2.6}
 L.slice(0,n).forEach((l,i)=>{if(SL.t>st+i*1.1)l.styrke=Math.max(0,l.styrke-dt*1.8)});if(SL.t>st+n*1.1+.9)slipp()}

/* ---------- terning i 3D ---------- */
if(window.FXK||true){const koble=()=>{const F=window.FXK;if(!F||!F.vis||F.vis.st)return;const g0=F.vis;const SI=[[0,0],[0,-90],[-90,0],[90,0],[0,90],[0,180]];/* 1 foran,2 høyre,3 topp,4 bunn,5 venstre,6 bak: dreining som viser siden */
 const FL=['rotateY(0deg)','rotateY(90deg)','rotateX(90deg)','rotateX(-90deg)','rotateY(-90deg)','rotateY(180deg)'];
 F.vis=function(r,navn,cb,rader){if(niva()<2||redusert||!Element.prototype.animate||!F.flate)return g0.apply(this,arguments);
  let o=$('fxkast');if(!o){o=document.createElement('div');o.id='fxkast';document.body.appendChild(o)}
  o.innerHTML=`<div>${String(navn).replace(/[<&>]/g,'')} kaster terningen</div><div class="st3d"><div class="sk"></div><div class="kub">${FL.map((f,i)=>`<span class="fxd" style="transform:${f} translateZ(100px)">${F.flate(i+1)}</span>`).join('')}</div></div><div class="fxres"></div>`;
  let tb=null;if(rader&&rader.length&&FX.utfallTabell){tb=document.createElement('div');tb.className='fxut';tb.innerHTML=FX.utfallTabell(rader);o.appendChild(tb)}o.classList.add('on');
  const [rx,ry]=SI[r-1],kub=o.querySelector('.kub'),tr=(x,y,z,a,c,q)=>`translate3d(${x}px,${y}px,${z}px) rotateX(${-20+q}deg) rotateY(${24+q}deg) rotateX(${rx+a}deg) rotateY(${ry+c}deg)`;
  /* SI regnes i kubens eget system: først Y, så X */
  const slutt=`translate3d(0,0,0) rotateX(-16deg) rotateY(20deg) rotateX(${rx}deg) rotateY(${ry}deg)`;
  kub.style.transform=slutt;kub.animate([{transform:tr(-900,-260,300,-720,-540,0),easing:'cubic-bezier(.3,.1,.6,1)'},{transform:tr(-260,70,60,-360,-250,0),offset:.38,easing:'cubic-bezier(.2,.6,.6,1)'},{transform:tr(-90,-90,160,-170,-110,0),offset:.58,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:tr(20,12,0,-14,8,0),offset:.84,easing:'ease-out'},{transform:slutt}],{duration:1350,fill:'none'});
  setTimeout(()=>{o.querySelector('.fxres').textContent=r;if(tb){const q=tb.querySelector(`tr[data-v~="${r}"]`);if(q)q.classList.add('hit')}setTimeout(()=>{o.classList.remove('on');cb&&cb()},tb?2200:1100)},1400)};F.vis.st=true};
 koble();document.addEventListener('DOMContentLoaded',koble)}

/* ---------- måling og automatisk kvalitet ---------- */
const M={ms:0,sum:0,n:0,t:0,treg:0,eget:0};
function maal(t,d){if(document.hidden||d>600){M.sum=M.n=0;M.t=t;return}M.sum+=d;M.n++;if(t-M.t<2000)return;const ms=M.sum/M.n;M.ms=ms;M.sum=M.n=0;M.t=t;
 if(valg!=='auto')return;if(ms>36){if(++M.treg>=2&&auto>.5){auto=auto>1?auto-1:.5;M.treg=0;skriv('sf-grafikk-auto2',auto);nyttNiva()}}else M.treg=0}
FX.stemMaal=()=>({ms:+M.ms.toFixed(1),bps:M.ms?Math.round(1000/M.ms):0,eget:+M.eget.toFixed(1),niva:navnPaa(niva()),valg,tekst:tekst()});
FX.lysStatus=()=>L.map(l=>[Math.round(l.px),Math.round(l.py),l.styrke<.05?'AV':l.mal?l.mal.slag+(l.mal.frem?'*':''):ute?'himmel':'sveip'].join(','));
FX.kameraZoom=()=>KA.z;

/* ---------- TV-nivået: alt som står stille tegnes én gang, lysene er små bilder som flyttes ---------- */
let kjegle=null;
function bak(G,ns){const a=G.alarm||0,sig=bildeK+'|'+ns+'|'+a+'|'+(img.complete&&img.naturalWidth?1:0);if(sig===baktSig||!img.naturalWidth||!img.complete)return;baktSig=sig;
 const w=Math.min(W,Math.max(800,Math.round(boks[0]||1200)));bakt.width=w;bakt.height=Math.round(w*H/W);const x=bakt.getContext('2d',{alpha:false}),k=w/W;x.drawImage(img,0,0,bakt.width,bakt.height);x.setTransform(k,0,0,k,0,0);
 x.fillStyle=`rgba(7,18,34,${ns})`;x.fillRect(0,0,W,H);const [lx,ly,lr]=b.lampe,v=b.kald?'207,224,238':'255,191,102';
 let g=x.createRadialGradient(lx,ly,0,lx,ly,lr);g.addColorStop(.25,'rgba(5,10,18,0)');g.addColorStop(.7,'rgba(5,10,18,.30)');g.addColorStop(1,'rgba(3,6,11,.58)');x.fillStyle=g;x.fillRect(0,0,W,H);
 g=x.createRadialGradient(lx,ly,0,lx,ly,lr*.62);g.addColorStop(0,`rgba(${v},.30)`);g.addColorStop(.55,`rgba(${v},.10)`);g.addColorStop(1,`rgba(${v},0)`);x.fillStyle=g;x.fillRect(0,0,W,H);
 if(a>=3){const N=K().nodes,q=62+a*5;x.globalAlpha=Math.min(.85,.25+a*.06);for(const n in N)if(N[n].z==='r')x.drawImage(S.rod,N[n].x-q,N[n].y-q,q*2,q*2);x.globalAlpha=1}
 if(b.brann)x.drawImage(S.rod,b.brann[0]-150,b.brann[1]-150,300,300);(b.take||[]).forEach(([p,y,t])=>x.drawImage(S.take,p-t,y-t*.24,t*2,t*.48))}
function tvLys(n,a){if(!kjegle){kjegle=document.createElement('canvas');kjegle.width=100;kjegle.height=200;const x=kjegle.getContext('2d'),g=x.createLinearGradient(0,0,0,200);g.addColorStop(0,'rgba(255,246,218,.75)');g.addColorStop(.5,'rgba(255,241,204,.36)');g.addColorStop(1,'rgba(255,241,204,.12)');x.fillStyle=g;x.beginPath();x.moveTo(46,0);x.lineTo(54,0);x.lineTo(100,200);x.lineTo(0,200);x.fill();
  const url=kjegle.toDataURL(),pu=S.pool.toDataURL();L.forEach(()=>{const e=document.createElement('img'),p=document.createElement('img'),i=document.createElement('i');e.src=url;p.src=pu;e.style.cssText='width:100px;height:200px';p.style.cssText='width:196px;height:196px';tvl.append(e,p,i)})}
 L.forEach((l,i)=>{const e=tvl.children[i*3],p=tvl.children[i*3+1],o=tvl.children[i*3+2],al=i<n?(l.mal?.95:Math.min(.8,.42+a*.04))*l.styrke:0,dx=l.px-l.x,dy=l.py-l.y,d=Math.hypot(dx,dy)||1;
  let v=Math.atan2(dy,dx)-Math.PI/2;if(l.tv!=null){while(v-l.tv>Math.PI)v-=2*Math.PI;while(v-l.tv<-Math.PI)v+=2*Math.PI}l.tv=v;
  e.style.opacity=p.style.opacity=al.toFixed(2);e.style.transform=`translate(${l.x}px,${l.y}px) rotate(${v.toFixed(4)}rad) scale(${(BR*.0164).toFixed(3)},${(d/200).toFixed(4)}) translate(-50px,0px)`;p.style.transform=`translate(${(l.px-98).toFixed(1)}px,${(l.py-98).toFixed(1)}px)`;
  const m=l.mal,c=m&&m.frem&&FARGE[m.slag];if(c)o.style.borderColor=c;o.style.transform=`translate(${(l.px-75).toFixed(1)}px,${(l.py-75).toFixed(1)}px)`;o.style.opacity=c&&al?'.9':'0'})}

/* ---------- hovedløkka ---------- */
let sist=0,aktiv=false,sistTegn=0,nattSig='',bildeK='';
const paa=G=>niva()>0&&!!G&&!!G.started&&!FX.kart();
function ramme(t){requestAnimationFrame(ramme);const d0=t-sist;sist=t;const G=hentG();maal(t,d0);
 const p=paa(G)&&byggLag();if(p!==aktiv){aktiv=p;const g=$('game');if(g)g.classList.toggle('stpa',p);if(lag)lag.style.display=p?'':'none';if(!p){const st=$('stage');st&&st.classList.remove('sttv');document.body.classList.remove('stvent');const m=$('map');m&&m.style.removeProperty('--kam');KA.siste=''}}
 if(!p){if(!G||!G.started){forrige=null;ko=[];strom=0;SL.k=null;P=[];L.forEach(l=>{l.mal=null;l.slukk=0;l.styrke=1})}return}
 const nv=niva(),tv=nv<1;if(tv?t-sistTegn<(G.over||P.length?90:240):nv===1&&t-sistTegn<48)return;const dt=Math.min(tv?.3:.1,(t-sistTegn)/1000);sistTegn=t;const c0=performance.now(),s=t/1000,a=G.alarm||0,r=G.round||1,n=antall(a);
 plasser(t);const bk=BASE+'kart/'+KART+'_'+FX.lag()+'.jpg';if(bk!==bildeK){bildeK=bk;img.src=bk}
 const g=$('game');if(g.classList.contains('stlett')!==(nv<3))g.classList.toggle('stlett',nv<3);
 const st=$('stage');if(st&&st.classList.contains('sttv')!==tv){st.classList.toggle('sttv',tv);baktSig=''}
 if(tv){const e=$('svg');if(e&&e.pauseAnimations&&!e.stStille){e.stStille=1;e.pauseAnimations()}}
 const ns=Math.min(.26,.08+r*.018).toFixed(2);if(ns!==nattSig){nattSig=ns;natt.style.backgroundColor=`rgba(7,18,34,${ns})`}
 let km=null;
 if(G.over)slutt(G,t,dt,n);else{if(SL.k){SL.k=null;document.body.classList.remove('stvent')}if(t>nestePoll){nestePoll=t+150;try{les(G)}catch(e){}if(!strom)fordel(n)}km=flytt(G,dt,n,skjult(t))}
 if(G.over&&SL.p&&!SL.tap&&!SL.ferdig&&SL.t<3)km={x:SL.p.x,y:SL.p.y,z:1.3};kamera(dt,km);
 if(tv){bak(G,ns);tvLys(n,a);fotspor(s);const pa=P.length>0;lag.classList.toggle('smell',pa);if(pa){cx.setTransform(cv.width/W,0,0,cv.height/H,0,0);cx.globalAlpha=1;cx.clearRect(0,0,W,H);partikler(dt)}M.eget+=(performance.now()-c0-M.eget)*.05;return}
 if(!redusert){const lo=ute?.45+.55*Math.abs(Math.sin(s*5)*Math.sin(s*3.1)):.95+.05*Math.sin(s*.9);lampe.style.opacity=lo.toFixed(2)}
 cx.setTransform(cv.width/W,0,0,cv.height/H,0,0);cx.globalAlpha=1;cx.clearRect(0,0,W,H);
 if(a>=3){const q=redusert?.5:.5+.5*Math.sin(s*(a>=7?3.9:2.1)),al=.2+a*.05+q*(.1+a*.02),N=K().nodes;for(const k in N)if(N[k].z==='r')tegn(S.rod,N[k].x,N[k].y,62+a*5,62+a*5,Math.min(.9,al))}
 if(b.brann)tegn(S.rod,b.brann[0],b.brann[1],150,150,.8+.2*Math.sin(s*7)*Math.sin(s*2.3));
 if(nv>=2){vann(s,nv);(b.take||[]).forEach(([x,y,w],i)=>tegn(S.take,x+Math.sin(s*.18+i*2)*80,y,w,w*.24,1));royk(s)}
 lysTegn(n,a,nv);fotspor(s);partikler(dt);
 if(!redusert){if(b.regn&&nv>=2)regn(s,dt,nv,a);if(b.sno)sno(s,dt,nv)}
 if(nv>=3&&FX.lag()==='lidar'&&R.st<2)relieff();
 M.eget+=(performance.now()-c0-M.eget)*.05}
function nyttNiva(){const k=$('bstem');if(k)k.textContent=tekst();if(cv)storrelse();
 const l=$('blag');if(l&&l.onclick){const k0=FX.lag();let i=0;do{l.onclick()}while(FX.lag()!==k0&&++i<6)}}
FX.stemning=v=>{valg=VALG.includes(v)?v:VALG[(VALG.indexOf(valg)+1)%VALG.length];if(valg==='auto'){auto=ERTV?.5:3;M.treg=0;skriv('sf-grafikk-auto2',auto)}skriv('sf-grafikk',valg);nyttNiva();return valg};
/* kartet og de gamle lyskjeglene tas ut av SVG-en når lagene under er på */
const bak0=FX.bakgrunn,over0=FX.over;
FX.bakgrunn=()=>paa(hentG())?'':bak0();
FX.over=(G,k)=>{const s=over0(G,k);return paa(G)?s.replace(/<g pointer-events="none" opacity="\.1"><path[\s\S]*?<\/path><\/g>/g,''):s};
const c=document.querySelector('.ctl');if(c){const k=document.createElement('button');k.id='bstem';k.textContent=tekst();k.onclick=()=>FX.stemning();c.appendChild(k)}
requestAnimationFrame(ramme);
})();
