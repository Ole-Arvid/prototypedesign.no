/* Skyggefronten · lystest: fartsmåler, automatisk visning og måletest. Brukes bare på testsidene. */
(function(){
const q=new URLSearchParams(location.search),modus=q.get('modus')||'spill';const FX=window.FX;
const d=document.createElement('div');d.id='lt';d.innerHTML='<div class="tall"><b>–</b><span>bilder/s</span></div><div class="info"></div><div class="kn"><button data-a="grafikk">Grafikk</button><button data-a="neste">Neste effekt</button><button data-a="ut">Avslutt test</button></div>';
const s=document.createElement('style');s.textContent=`#lt{position:fixed;right:0;top:0;width:36%;z-index:9700;background:#0a0f14;border-left:2px solid #2c3a46;border-bottom:2px solid #8a7350;color:#efe4c8;font:400 min(1.5vw,2.7vh)/1.35 Georgia,serif;padding:.9em 1em;display:flex;flex-direction:column;gap:.5em}
#lt.smal{width:auto;min-width:0;padding:.35em .7em;border:1px solid #8a7350;right:.5em;top:.5em;font-size:min(1.1vw,2vh)}#lt.smal .kn,#lt.smal .info{display:none}#lt.hel{height:100%;border-bottom:0}
#lt .tall b{font:400 3.4em/1 "Special Elite","Courier New",monospace;color:#8fbf7a}#lt.smal .tall b{font-size:1.5em}#lt .tall span{margin-left:.5em;color:#8f9aa3}#lt .tall.gul b{color:#e8a13a}#lt .tall.rod b{color:#ff6a4c}
#lt h2{font:400 1.5em/1.2 "Special Elite","Courier New",monospace;color:#e8a13a;margin:.1em 0 .3em}#lt table{border-collapse:collapse;width:100%}#lt td{border-bottom:1px solid #2c3a46;padding:.3em .2em}#lt td+td{text-align:right}
#lt .kn{display:flex;gap:.5em;flex-wrap:wrap;margin-top:auto}#lt button{font:inherit;padding:.5em .8em;background:#141c24;color:#efe4c8;border:2px solid #8a7350;border-radius:.4em}#lt button:focus{background:#e8a13a;color:#0e1318;outline:0}`;
document.head.appendChild(s);document.body.appendChild(d);
const info=d.querySelector('.info'),tall=d.querySelector('.tall'),G=()=>window.__G&&window.__G();
d.className=modus==='spill'?'smal':'hel';
/* egen måler, så tallet er likt for alle grafikkvalg, også «av» */
let n=0,t0=0,bps=0,samle=null;const tell=t=>{requestAnimationFrame(tell);n++;if(samle)samle.push(t);if(t-t0>1000){bps=Math.round(n*1000/(t-t0));n=0;t0=t;tall.firstChild.textContent=bps;tall.className='tall'+(bps<20?' rod':bps<30?' gul':'')}};requestAnimationFrame(tell);
d.addEventListener('click',e=>{const a=(e.target.dataset||{}).a;if(a==='grafikk')FX.stemning();if(a==='neste')hopp=true;if(a==='ut')location.href='index.html';linje()});
let navn='',hopp=false;const linje=()=>{const m=FX.stemMaal();d.querySelector('[data-a=grafikk]').textContent=m.tekst;if(modus==='vis')info.innerHTML='<h2>'+navn+'</h2><div>'+m.tekst+'</div>'};setInterval(linje,700);
if(modus==='spill')return;
const vent=ms=>new Promise(r=>{const a=Date.now(),i=setInterval(()=>{rydd();if(hopp||Date.now()-a>=ms){clearInterval(i);hopp=false;r()}},120)});
/* i visningen skjuler vi telegram og film, så brettet synes hele tiden */
const css=document.createElement('style');css.textContent='#ov,#fxvis,#end,#fxkast:not(.ltok),#avisutklipp{display:none!important}#side{visibility:hidden}';document.head.appendChild(css);
const rydd=()=>{const m=document.getElementById('map');if(!m)return;const r=m.getBoundingClientRect();for(let i=0;i<4;i++){const e=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);if(!e||m.contains(e)||e.contains(m)||e.closest('#lt')||e.closest('.ltok'))return;let p=e;while(p.parentElement&&p.parentElement!==document.body&&p.parentElement.id!=='stage')p=p.parentElement;if(p.contains(m))return;p.style.setProperty('display','none','important')}};
const tegnOm=()=>{const g=G(),o=g.over;g.over=null;const l=document.getElementById('blag'),k=FX.lag();let i=0;do{l.onclick()}while(FX.lag()!==k&&++i<6);g.over=o};
async function start(){while(!G()||!document.getElementById('bstart'))await vent(200);const g=G();if(g.started){const k=Object.keys(localStorage).filter(x=>/lystest/.test(x)||/^sf-spor-/.test(x));k.forEach(x=>localStorage.removeItem(x));location.reload();return null}
 g.players={a:{id:'a',name:'Kari'},b:{id:'b',name:'Per'}};document.getElementById('bstart').click();await vent(1200);
 const N=(window.SF&&SF.K||window.KART).nodes,k=Object.keys(N),r=k.filter(x=>N[x].z==='r'),o=k.filter(x=>N[x].z!=='r'&&N[x].x>150&&N[x].x<1450);g.phase=1;g.running=false;g.alarm=4;g.players.a.pos=o[0];g.players.b.pos=o[1];tegnOm();return{N,r,o}}
async function visning(){const x=await start();if(!x)return;const {N,r,o}=x,g=G(),P=g.players;const st=async(t,ms,f)=>{navn=t;linje();if(f){f();tegnOm()}await vent(ms)};
 for(;;){await st('Ro: lysene sveiper',6000);
  await st('Lyset følger spilleren',7000,()=>{P.a.pos=o[3]||o[0]});
  await st('Noe er funnet: begge lys',7500,()=>{g.log.push('Smeden fant noe ved '+N[P.a.pos].n+'! '+Date.now()%1000)});
  await st('Morsen er knekt',8000,()=>{g.log.push('Morsen er knekt: '+N[o[5]||o[1]].n+'. '+Date.now()%1000)});
  await st('Kontroll: kameraet går nær',10000,()=>{P.b.pos=r[0];P.b.avhor=true});
  await st('Avhøret er over',5000,()=>{P.b.avhor=false});
  await st('Gjemt: lyset leter, men finner deg ikke',7500,()=>{P.a.pos=o[4]||o[1];P.a.hidden=true});
  await st('Lyset følger bilen',7500,()=>{P.a.hidden=false;g[g.pat?'pat':'peil']=r[1]||o[2]});
  await st('Alarm 7: tredje lys',6000,()=>{g.alarm=7});
  if(window.FXK&&FXK.vis){navn='Terning i 3D';linje();await new Promise(z=>{FXK.vis(1+Math.floor(Math.random()*6),'Kari',z);const k=document.getElementById('fxkast');k&&k.classList.add('ltok')})}
  await st('Strømbrudd',5000,()=>{g.log.push('Kort: Strømbrudd. '+Date.now()%1000)});
  await st('Flyalarm: lysene leter mot himmelen',8000,()=>{g.round++;g.flags.flyalarm=g.round});
  await st('Arrestasjon',10500,()=>{g.round++;P.b.arrested=true;P.b.pos=r[1]||r[0]});
  await st('Seier',9500,()=>{g.over={h:'Full seier',p:''+Date.now()}});
  await st('Ny runde',1500,()=>{g.over=null;P.b.arrested=false;P.b.pos=o[1]});
  await st('Tap: kartet brenner',8500,()=>{g.over={h:'Cellen er sprengt',p:''+Date.now()}});
  const br=document.getElementById('stbrann');if(br){br.getContext('2d').clearRect(0,0,br.width,br.height)}
  g.over=null;g.round=3;g.alarm=4;g.flags.flyalarm=0;P.a.pos=o[0];P.b.pos=o[1];tegnOm()}}
async function maaling(){const for0=FX.stemMaal().valg;const x=await start();if(!x)return;const {N,r,o}=x,g=G(),P=g.players,res=[];g.alarm=7;const NV=['tom skjerm','av','tv','lett','middels','full'];
 const vis=(pg)=>{info.innerHTML='<h2>'+(pg||'Ferdig')+'</h2><table>'+res.map(z=>`<tr><td>${z[0]}</td><td><b>${z[1]}</b> bilder/s</td></tr>`).join('')+'</table>'};
 const scene=document.getElementById('stage');for(const v of NV){scene.style.visibility=v==='tom skjerm'?'hidden':'';scene.style.display=v==='tom skjerm'?'none':'';if(v!=='tom skjerm')FX.stemning(v);if(v!=='tom skjerm')tegnOm();vis('Måler: '+v+' …');await vent(3000);samle=[];for(let i=0;i<3;i++){P.a.pos=o[(i*2+1)%o.length];P.b.pos=r[i%r.length];P.b.avhor=i===1;tegnOm();await vent(3000)}P.b.avhor=false;const a=samle;samle=null;res.push([v,a.length>1?Math.round((a.length-1)*1000/(a[a.length-1]-a[0])):0])}
 const ok=res.slice(2).filter(z=>z[1]>=28).pop(),nett=(/(Tizen|Web0S|Chrome|Firefox)[\/ ][\d.]+/g[Symbol.match](navigator.userAgent)||[]).join(' · ');FX.stemning(for0);vis();
 info.innerHTML+=`<p>${ok?'Denne skjermen klarer <b>'+ok[0]+'</b> fint.':'Ingen av nivåene når 28 bilder/s. Bruk «tv» her.'}</p><p>Send meg disse tallene:<br><b style="font-size:1.3em;color:#e8a13a">${res.map(z=>z[0]+' '+z[1]).join(' · ')}</b><br><small>${innerWidth}×${innerHeight} ×${devicePixelRatio} · ${nett}</small></p>`;d.querySelector('[data-a=ut]').focus()}
setTimeout(()=>{(modus==='maal'?maaling():visning()).catch(e=>{info.textContent='Feil i testen: '+e.message})},900);
if(modus==='maal')d.querySelector('[data-a=neste]').style.display=d.querySelector('[data-a=grafikk]').style.display='none';
})();
