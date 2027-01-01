/* Skyggefronten · spill uten TV (01.01.2027, CL-01.01.27-31 = B).
   Samme fil på TV-siden og mobilen. Lastes rett etter peerjs (og mobilbrett.js hvis den finnes).

   VERTSMOBIL: tv.html?vert=1 åpnet på en mobil. Spillmotoren går i bakgrunnen på denne mobilen,
   og mobilens egen spillerside ligger oppå i full skjerm. Alt som bare vises på TV-en
   (meldinger, terning, telegrammer, filmer, feiring, sluttskjerm) sendes som kort til alle mobilene.
   NETTBRETT SOM TV: tv.html åpnet på et nettbrett virker som en TV. Filen holder da skjermen våken. */
(function () {
  'use strict';
  const P0 = window.Peer; if (!P0 || window.SFVERT) return; window.SFVERT = 1;
  const TV = !!document.getElementById('stage') || /\/tv\.html$/.test(location.pathname);
  const Q = new URLSearchParams(location.search);
  const VERT = TV && (Q.get('vert') === '1');
  const I_VERT = !TV && Q.get('vert') === '1';   /* spillersiden inne i vertsmobilen */
  const kob = new Set();
  const koble = c => { if (c.__vt) return; c.__vt = 1; kob.add(c); c.on('close', () => kob.delete(c)); if (!TV) monKoble(c); };
  window.Peer = class extends P0 { constructor() { super(...arguments); this.on('connection', koble); } connect() { const c = super.connect(...arguments); if (c) koble(c); return c; } };

  /* ---------- skjermen våken (vertsmobil og nettbrett) ---------- */
  let wl = null;
  const vaak = async () => { try { if ('wakeLock' in navigator && document.visibilityState === 'visible') { wl = await navigator.wakeLock.request('screen'); } } catch (e) {} };
  if (TV || I_VERT) { document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') vaak(); }); addEventListener('pointerdown', vaak, { once: true }); setTimeout(vaak, 1500); }

  /* ================= TV-siden ================= */
  if (TV) {
    const rom = () => { const e = document.getElementById('code'); const t = e && e.textContent.trim(); return t && /^[A-Z0-9]{3,8}$/.test(t) ? t : null; };
    /* vertsmobil: legg spillersiden oppå */
    if (VERT) {
      document.documentElement.classList.add('sf-vert');
      const st = document.createElement('style');
      st.textContent = `#sfvert{position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483000;background:#0e1318}
#sfvent{position:fixed;inset:0;z-index:2147483001;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0e1318;color:#f3ead3;font:17px/1.45 Georgia,serif;text-align:center;padding:24px}
#sfvent b{font:700 44px 'Courier New',monospace;letter-spacing:.2em;color:#e8a13a}`;
      document.head.appendChild(st);
      const vent = document.createElement('div'); vent.id = 'sfvent'; vent.innerHTML = '<p>Denne mobilen er vert.</p><p>Lager rommet …</p>';
      const inn = () => { if (!document.body) return setTimeout(inn, 50); document.body.appendChild(vent); };
      inn();
      const legg = () => {
        const r = rom(); if (!r) return setTimeout(legg, 400);
        if (document.getElementById('sfvert')) return;
        const f = document.createElement('iframe'); f.id = 'sfvert'; f.allow = 'microphone; autoplay; fullscreen; screen-wake-lock';
        f.src = 'index.html?rom=' + encodeURIComponent(r) + '&vert=1';
        document.body.appendChild(f);
        vent.innerHTML = `<p>Romkode</p><b>${r}</b><p>De andre blir med på sin egen mobil: åpne spillet og skriv koden, eller skann QR-koden fra «Vis QR».</p>`;
        setTimeout(() => vent.remove(), 300);
      };
      legg();
      window.SF_VERT = true;
    }

    /* alt som bare vises på TV-en, sendes som kort til mobilene (bare uten TV) */
    if (VERT) {
      const FELT = ['ov', 'fxkast', 'fxtkort', 'fxfest', 'fxvis', 'fxarrest', 'fxklipp', 'fxseier', 'fxtrikk', 'end', 'fxtbok'];
      const paa = e => { if (!e || !e.isConnected) return false; if (e.id === 'ov') return e.classList.contains('on'); if (e.id === 'end') return !e.classList.contains('hidden') && getComputedStyle(e).display !== 'none'; if (/^fx(tkort|fest|tbok|arrest)$/.test(e.id)) return e.classList.contains('on'); const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden'; };
      const bilde = e => { try { const v = getComputedStyle(e).getPropertyValue('--bg-img'); const m = /url\("?([^")]+)"?\)/.exec(v); if (m) return m[1]; const i = e.querySelector('img'); return i && i.src ? i.src : null; } catch (x) { return null; } };
      const film = e => { const v = e.querySelector('video'); if (!v) return null; const s = v.currentSrc || v.src || (v.querySelector('source') || {}).src; return s && /^https?:|^\.\.?\//.test(s) ? new URL(s, location.href).href : null; };
      const tekst = e => (e.innerText || e.textContent || '').replace(/\s+\n/g, '\n').replace(/[ \t]+/g, ' ').split('\n').filter(l => !/^\s*(Lukk\b|Lukkes selv|Trykk (OK|hvor som helst)|OK\s*(eller|\/)|T åpner)/i.test(l)).join('\n').trim().slice(0, 700);
      let sist = {};
      const send = m => { kob.forEach(c => { try { if (c.open) c.send(m); } catch (x) {} }); };
      const sjekk = () => {
        FELT.forEach(id => {
          const e = document.getElementById(id); const p = paa(e);
          const sig = p ? id + '|' + tekst(e) + '|' + (film(e) || '') : '';
          if (sig === (sist[id] || '')) return; sist[id] = sig;
          if (!p) { send({ type: 'tvvis', k: id, av: true }); return; }
          const kl = e.className || '';
          send({ type: 'tvvis', k: id, t: tekst(e), film: film(e), bilde: bilde(e), farge: /rod/.test(kl) ? 'rod' : /gul/.test(kl) ? 'gul' : /gronn/.test(kl) ? 'gronn' : '' });
        });
      };
      setInterval(sjekk, 350);
      /* nye mobiler får det som står nå */
      setInterval(() => { kob.forEach(c => { if (c.open && !c.__vtHilst) { c.__vtHilst = 1; try { c.send({ type: 'tvvert', paa: true }); } catch (x) {} Object.keys(sist).forEach(id => { if (sist[id]) sist[id] = '§'; }); } }); }, 1000);
    }
    return;
  }

  /* ================= mobilen ================= */
  let vertModus = I_VERT;
  const st = document.createElement('style');
  st.textContent = `#sftv{position:fixed;inset:0;z-index:9800;display:none;align-items:center;justify-content:center;background:rgba(5,8,11,.88);padding:16px}
#sftv.on{display:flex}
#sftv .k{width:100%;max-width:460px;max-height:86vh;overflow:auto;background:#141c24;color:#f3ead3;border:2px solid #e8a13a;border-radius:12px;padding:16px 16px 14px;font:16px/1.45 Georgia,serif;box-shadow:0 12px 40px rgba(0,0,0,.7);white-space:pre-line}
#sftv .k.rod{background:#d8352a;color:#000;border-color:#fff}#sftv .k.gul{background:#f2c22e;color:#000;border-color:#000}#sftv .k.gronn{background:#3f9a56;color:#000;border-color:#fff}
#sftv .k.rod,#sftv .k.gronn{font-weight:700;-webkit-text-stroke:.5px #fff}
#sftv .k img{display:block;width:100%;max-height:34vh;object-fit:cover;border-radius:8px;margin:0 0 10px}
#sftv video{display:block;width:100%;max-height:60vh;border-radius:8px;background:#000;margin:0 0 10px}
#sftv .lk{display:block;margin:12px auto 0;padding:10px 22px;border-radius:10px;border:1px solid #e8a13a;background:transparent;color:inherit;font:15px Georgia,serif}
#sftv .kilde{font:700 12px 'Courier New',monospace;letter-spacing:.2em;color:#e8a13a;margin:0 0 6px;white-space:normal}
#sftv .k.papir{border:0;border-radius:2px;box-shadow:0 14px 40px rgba(0,0,0,.75);white-space:normal;position:relative}
#sftv .k.papir .lk{border-color:currentColor;border-radius:2px;font:15px 'Special Elite','Courier New',monospace}
#sftv .p-tg{background:#efe3bf;color:#2b2314;transform:rotate(-.8deg);clip-path:polygon(0 1.5%,4% 0,9% 1%,15% 0,22% 1%,30% 0,38% 1%,46% 0,55% 1%,63% 0,71% 1%,80% 0,88% 1%,95% 0,100% 1%,100% 98.5%,95% 100%,88% 99%,80% 100%,71% 99%,63% 100%,55% 99%,46% 100%,38% 99%,30% 100%,22% 99%,15% 100%,9% 99%,4% 100%,0 98.5%)}
#sftv .p-tg .th{font:700 14px Georgia,serif;letter-spacing:.28em;text-align:center;border-bottom:1.5px solid #5b4a2a;padding-bottom:5px;margin:2px 0 4px}
#sftv .p-tg .tm{display:flex;justify-content:space-between;font:12px Georgia,serif;color:#5b4a2a;margin:0 0 10px}
#sftv .p-tg .st{background:#f8f1da;border:1px solid #b9a77a;font:15px/1.45 'Special Elite','Courier New',monospace;padding:4px 8px;margin:0 0 6px;text-transform:uppercase}
#sftv .stp{display:inline-block;border:3px solid #9b2b22;color:#9b2b22;font:700 13px 'Courier New',monospace;padding:2px 9px;transform:rotate(-9deg);letter-spacing:.14em;margin:6px 0 0;opacity:.85}
#sftv .p-lp{background:#e6d6a8;color:#2a2114;transform:rotate(1deg);padding:18px 18px 14px}
#sftv .p-lp:before{content:"";position:absolute;left:0;right:0;top:47%;border-top:1px solid #c8b484}
#sftv .p-lp:after{content:"";position:absolute;top:0;bottom:0;left:53%;border-left:1px solid #cdb98a}
#sftv .p-lp .ring{position:absolute;right:16px;top:12px;width:52px;height:52px;border-radius:50%;border:6px solid #b89a63;opacity:.45}
#sftv .p-lp .hd{position:relative;z-index:1;font:19px/1.75 'Homemade Apple',cursive;margin:0 0 6px}
#sftv .p-lp .sg{position:relative;z-index:1;font:14px 'Special Elite',monospace;text-align:right;margin:8px 0 0}
#sftv .p-ms{background:#f3ecd9;color:#1d2a44;padding:16px 16px 14px 32px}
#sftv .p-ms .hl{position:absolute;left:11px;width:10px;height:10px;border-radius:50%;background:#05080b}
#sftv .p-ms .mh{display:flex;justify-content:space-between;font:13px 'Special Elite',monospace;border-bottom:1px dashed #6a7590;padding-bottom:6px;margin:0 0 10px}
#sftv .p-ms .mt{font:16px/1.55 'Special Elite','Courier New',monospace;margin:0}
#sftv .p-ms .big{position:absolute;right:12px;top:44px;border:3px solid #a52a21;color:#a52a21;font:700 17px 'Courier New',monospace;padding:2px 9px;transform:rotate(12deg);letter-spacing:.16em;opacity:.75}
#sftv .papir img,#sftv .papir video{border-radius:2px;filter:sepia(.35)}
#sfvertmerke{position:fixed;left:10px;top:calc(env(safe-area-inset-top) + 56px);z-index:61;background:#2a1f08;color:#e8a13a;border:1px solid #e8a13a;border-radius:14px;padding:3px 10px;font:700 12px Georgia,serif;pointer-events:none}`;
  document.head.appendChild(st);
  const NAVN = { ov: 'MELDING', fxkast: 'TERNINGEN', fxtkort: 'TELEGRAM', fxfest: 'FEIRING', fxvis: 'FILM', fxarrest: 'ARRESTERT', fxklipp: 'FILM', fxseier: 'SLUTT', fxtrikk: 'UNDERVEIS', end: 'SLUTT', fxtbok: 'TERNINGBOKA' };
  let aktiv = null, lukketAv = {};
  const boks = () => { let o = document.getElementById('sftv'); if (!o) { o = document.createElement('div'); o.id = 'sftv'; document.body.appendChild(o); o.addEventListener('click', e => { if (e.target === o || e.target.closest('.lk')) skjul(true); }); } return o; };
  const skjul = (av) => { const o = document.getElementById('sftv'); if (!o) return; const v = o.querySelector('video'); if (v) try { v.pause(); } catch (e) {} o.classList.remove('on'); o.innerHTML = ''; if (av && aktiv) lukketAv[aktiv.k] = aktiv.t; aktiv = null; };
  const esc = s => String(s == null ? '' : s).replace(/[<&>"]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;', '"': '&quot;' }[c]));
  const trygg = u => { try { const x = new URL(u, location.href); return /^https:$|^http:$/.test(x.protocol) && (x.host === location.host || /(^|\.)aituber\.app$|(^|\.)prototypedesign\.no$/.test(x.hostname)) ? x.href : null; } catch (e) { return null; } };
  /* ---------- gamle lapper (CL-01.01.27-37) ----------
     A telegram med limte strimler · B krøllet lapp · C maskinskrevet og stemplet.
     LAPP: 'A', 'B', 'C', 'blandet' (standard, CL-02.01.27-01 = D: A for London og BBC, C for Sipo, kontroller og tyskerne, B for resten) eller 'av'. Kan prøves med ?lapp=A osv. */
  const LAPP = (() => { try { const q = new URLSearchParams(location.search).get('lapp'); if (q) localStorage.setItem('sf-lapp', q); return q || localStorage.getItem('sf-lapp') || window.SF_LAPP || 'blandet'; } catch (e) { return window.SF_LAPP || 'blandet'; } })();
  if (LAPP !== 'av') { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Homemade+Apple&family=Special+Elite&display=swap'; document.head.appendChild(l); }
  const linjer = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
  function lappFor(m) {
    if (LAPP === 'av' || m.k === 'fxkast') return null;
    if (LAPP !== 'blandet') return { A: 'tg', B: 'lp', C: 'ms' }[LAPP] || null;
    const fra = (linjer(m.t)[0] || '').toLowerCase();
    if (/london|bbc|home station|morse/.test(fra)) return 'tg';
    if (m.k === 'fxarrest' || m.k === 'end' || m.k === 'fxseier' || /sipo|kontroll|tysk|peilebil|soldat|politi|arrest|halt|gestapo|vakt/.test(fra)) return 'ms';
    return 'lp';
  }
  let nr = 0;
  function lapp(st, m, media) {
    const L = linjer(m.t), fra = L.length > 1 ? L[0] : (NAVN[m.k] || 'TV'), kropp = L.length > 1 ? L.slice(1) : L;
    const kl = ((document.getElementById('hclk') || {}).textContent || '').trim();
    const lk = '<button class="lk">Lukk</button>';
    if (st === 'tg') {
      /* ny strimmel for hver setning, men ikke etter nr., kl. o.l. eller i datoer, og uten å kutte slutten (master 02.01.2027) */
      const del = kropp.flatMap(x => x.replace(/([.!?])\s+(?=[A-ZÆØÅ«0-9])/g, (m, p, i, s) => p === '.' && /(^|[^a-zæøå])(nr|kl|ca|dr|st)$/i.test(s.slice(0, i)) ? m : p + '\n').split('\n')).filter(Boolean);
      return `<div class="k papir p-tg"><p class="th">TELEGRAM</p><div class="tm"><span>Fra: ${esc(fra.toUpperCase())}</span><span>${esc(kl)}</span></div>${media}${del.map(x => `<div class="st">${esc(x.replace(/[.!]$/, ''))} stop</div>`).join('')}<span class="stp">MOTTATT</span>${lk}</div>`;
    }
    if (st === 'lp') return `<div class="k papir p-lp"><span class="ring"></span>${media}${kropp.map(x => `<p class="hd">${esc(x)}</p>`).join('')}<p class="sg">– ${esc(fra)}</p>${lk}</div>`;
    nr++;
    return `<div class="k papir p-ms"><span class="hl" style="top:18%"></span><span class="hl" style="top:50%"></span><span class="hl" style="top:82%"></span><div class="mh"><span>${esc(fra.toUpperCase())} · NR. ${nr}</span><span>${esc(kl)}</span></div>${media}<p class="mt">${kropp.map(esc).join('<br>')}</p><span class="big">HEMMELIG</span>${lk}</div>`;
  }
  /* uten TV: tekster som viser til TV-en, skrives om (CL-01.01.27-38) */
  const OM = [[/Les meldingen på TV-en\./g, 'Les meldingen.'], [/Les meldingen på TV-en, /g, 'Les meldingen, '], [/Venter på TV-en/g, 'Venter på verten'], [/på TV-en/g, 'på brettet']];
  function skrivOm(rot) { if (!vertModus || !rot) return; const w = document.createTreeWalker(rot, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!/TV-en/.test(n.nodeValue) || (n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName))) continue; let v = n.nodeValue; OM.forEach(([a, b]) => { v = v.replace(a, b); }); if (v !== n.nodeValue) n.nodeValue = v; } }
  const vakt = new MutationObserver(() => skrivOm(document.body));
  const startVakt = () => { if (!document.body) return setTimeout(startVakt, 100); vakt.observe(document.body, { childList: true, subtree: true, characterData: false }); skrivOm(document.body); };
  function vis(m) {
    if (m.av) { if (aktiv && aktiv.k === m.k) skjul(false); delete lukketAv[m.k]; return; }
    if (lukketAv[m.k] === m.t) return;
    if (m.k === 'fxtbok' || m.k === 'fxtrikk' && !m.film) return;   /* menyer og turer hører til TV-en */
    const o = boks(); aktiv = m;
    const f = m.film && trygg(m.film), b = m.bilde && trygg(m.bilde);
    const media = f ? `<video src="${esc(f)}" autoplay playsinline controls></video>` : b ? `<img src="${esc(b)}" alt="">` : '';
    const stil = m.farge ? null : lappFor(m);
    o.innerHTML = stil ? lapp(stil, m, media) : `<div class="k ${m.farge || ''}"><p class="kilde">${NAVN[m.k] || 'TV'}</p>${media}${esc(m.t)}<button class="lk">Lukk</button></div>`;
    const v = o.querySelector('video'); if (v) { v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); }
    o.classList.add('on');
  }
  function monKoble(c) {
    c.on('data', m => {
      if (!m) return;
      if (m.type === 'tvvert') { vertModus = true; merke(); startVakt(); }
      else if (m.type === 'tvvis') { vertModus = true; merke(); startVakt(); vis(m); }
    });
  }
  function merke() {
    if (document.getElementById('sfvertmerke') || !document.body) return;
    const b = document.createElement('div'); b.id = 'sfvertmerke'; b.textContent = I_VERT ? '📱 Du er vert · hold skjermen på' : '📱 Uten TV · trykk «Brett» for kartet'; document.body.appendChild(b);
    setTimeout(() => { b.style.transition = 'opacity 1s'; b.style.opacity = '0'; setTimeout(() => b.remove(), 1200); }, 9000);
  }
  if (I_VERT) { const v = () => document.body ? merke() : setTimeout(v, 100); v(); startVakt(); }
})();
