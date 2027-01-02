/* Skyggefronten · tittelfilmen før oppdraget starter (02.01.2027). Lastes av pung.js på TV-sidene, sist av alle.
   «Start oppdraget» på TV-en eller mobilen viser film/tittel/<episode>.mp4 (15 s). Spillet starter når filmen er slutt,
   når noen hopper over, eller hvis filmen ikke kommer i gang. Klokka og første ordre går derfor ikke mens filmen vises.
   Uten TV (?vert=1) får mobilene filmen som kort, slik de får de andre filmene. */
(function () {
  'use strict';
  const P0 = window.Peer, EP = window.FX_EP; if (!P0 || !EP || window.SFTITTEL || /\/lystest\//.test(location.pathname)) return; window.SFTITTEL = 1;
  const FIL = '/skyggefronten/film/tittel/' + EP + '.mp4', VERT = /[?&]vert=1/.test(location.search);
  const G = () => { try { return window.__G && window.__G(); } catch (e) { return null; } };
  const klar = () => { const g = G(); return !!g && !g.started && Object.keys(g.players || {}).length > 0; };
  let boks = null, video = null, slipp = false, t0 = 0;

  const st = document.createElement('style');
  st.textContent = '.sftittel{position:fixed!important;inset:0;z-index:2147482000!important;background:#000;display:flex;align-items:center;justify-content:center;cursor:pointer}.sftittel video{width:100%;height:100%;object-fit:contain;max-width:none!important;max-height:none!important}.sftittel button{position:absolute;right:2vw;bottom:3vh;font:1.5vw "Special Elite",Georgia,serif;padding:.5em 1.1em;color:#efe4c8;background:rgba(10,15,20,.55);border:1px solid rgba(239,228,200,.45);border-radius:.3em;cursor:pointer;opacity:.8}.sftittel button:focus{outline:.2vw solid #e8a13a;opacity:1}';
  document.head.appendChild(st);

  /* hent filmen mens laget samles */
  function lagVideo() { if (video) return video; video = document.createElement('video'); video.playsInline = true; video.preload = 'auto'; video.src = FIL; return video; }
  const ti = setInterval(() => { if (klar()) { clearInterval(ti); lagVideo(); } }, 1000);

  function ferdig() {
    if (!boks) return; removeEventListener('keydown', tast, true); clearInterval(boks.vakt);
    try { video.pause(); } catch (e) {} video.remove(); video = null; boks.remove(); boks = null;
    slipp = true; try { const b = document.getElementById('bstart'); if (b) b.click(); } finally { slipp = false; }
  }
  const hopp = () => { if (boks && performance.now() - t0 > 500) ferdig(); };
  function tast(e) { if (!boks) return; if (/^(Audio|Volume)/.test(e.key || '')) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) hopp(); }

  function vis() {
    if (boks) return; const v = lagVideo(); t0 = performance.now();
    boks = document.createElement('div'); boks.className = 'sftittel'; boks.id = VERT ? 'fxvis' : 'sftittel';
    const k = document.createElement('button'); k.textContent = 'Hopp over'; boks.append(v); if (!VERT) boks.append(k); document.body.appendChild(boks);
    boks.onclick = hopp; addEventListener('keydown', tast, true); try { k.focus({ preventScroll: true }); } catch (e) {}
    v.onended = ferdig; v.onerror = ferdig; try { v.currentTime = 0; } catch (e) {}
    v.muted = VERT || !(!window.FX || !FX.lydPaa || FX.lydPaa());
    const p = v.play(); if (p && p.catch) p.catch(() => { if (!boks) return; v.muted = true; const q = v.play(); if (q && q.catch) q.catch(ferdig); });
    /* står filmen stille i fem sekunder, starter spillet uten den */
    let sist = -1, rolig = performance.now();
    boks.vakt = setInterval(() => { const n = performance.now(); if (v.currentTime !== sist) { sist = v.currentTime; rolig = n; } else if (n - rolig > 5000) ferdig(); }, 500);
  }

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#bstart'); if (!b || slipp || !klar()) return;
    e.preventDefault(); e.stopImmediatePropagation(); vis();
  }, true);
  const lytt = c => { if (c.__sft) return; c.__sft = 1; c.on('data', m => { if (!m || m.type !== 'start' || !klar()) return; m.type = 'tittelfilm'; if (boks) hopp(); else vis(); }); };
  window.Peer = class extends P0 { constructor() { super(...arguments); this.on('connection', lytt); } };
  window.SFTITTEL = { vis, hopp, paa: () => !!boks };
})();
