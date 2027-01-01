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
#sfvertmerke{position:fixed;left:50%;transform:translateX(-50%);bottom:64px;z-index:61;background:#2a1f08;color:#e8a13a;border:1px solid #e8a13a;border-radius:14px;padding:3px 10px;font:700 12px Georgia,serif;pointer-events:none}`;
  document.head.appendChild(st);
  const NAVN = { ov: 'MELDING', fxkast: 'TERNINGEN', fxtkort: 'TELEGRAM', fxfest: 'FEIRING', fxvis: 'FILM', fxarrest: 'ARRESTERT', fxklipp: 'FILM', fxseier: 'SLUTT', fxtrikk: 'UNDERVEIS', end: 'SLUTT', fxtbok: 'TERNINGBOKA' };
  let aktiv = null, lukketAv = {};
  const boks = () => { let o = document.getElementById('sftv'); if (!o) { o = document.createElement('div'); o.id = 'sftv'; document.body.appendChild(o); o.addEventListener('click', e => { if (e.target === o || e.target.closest('.lk')) skjul(true); }); } return o; };
  const skjul = (av) => { const o = document.getElementById('sftv'); if (!o) return; const v = o.querySelector('video'); if (v) try { v.pause(); } catch (e) {} o.classList.remove('on'); o.innerHTML = ''; if (av && aktiv) lukketAv[aktiv.k] = aktiv.t; aktiv = null; };
  const esc = s => String(s == null ? '' : s).replace(/[<&>"]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;', '"': '&quot;' }[c]));
  const trygg = u => { try { const x = new URL(u, location.href); return /^https:$|^http:$/.test(x.protocol) && (x.host === location.host || /(^|\.)aituber\.app$|(^|\.)prototypedesign\.no$/.test(x.hostname)) ? x.href : null; } catch (e) { return null; } };
  function vis(m) {
    if (m.av) { if (aktiv && aktiv.k === m.k) skjul(false); delete lukketAv[m.k]; return; }
    if (lukketAv[m.k] === m.t) return;
    if (m.k === 'fxtbok' || m.k === 'fxtrikk' && !m.film) return;   /* menyer og turer hører til TV-en */
    const o = boks(); aktiv = m;
    const f = m.film && trygg(m.film), b = m.bilde && trygg(m.bilde);
    o.innerHTML = `<div class="k ${m.farge || ''}"><p class="kilde">${NAVN[m.k] || 'TV'}</p>${f ? `<video src="${esc(f)}" autoplay playsinline controls></video>` : b ? `<img src="${esc(b)}" alt="">` : ''}${esc(m.t)}<button class="lk">Lukk</button></div>`;
    const v = o.querySelector('video'); if (v) { v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); }
    o.classList.add('on');
  }
  function monKoble(c) {
    c.on('data', m => {
      if (!m) return;
      if (m.type === 'tvvert') { vertModus = true; merke(); }
      else if (m.type === 'tvvis') { vertModus = true; merke(); vis(m); }
    });
  }
  function merke() {
    if (document.getElementById('sfvertmerke') || !document.body) return;
    const b = document.createElement('div'); b.id = 'sfvertmerke'; b.textContent = I_VERT ? '📱 Du er vert · hold skjermen på' : '📱 Uten TV · trykk «Brett» for kartet'; document.body.appendChild(b);
    setTimeout(() => { b.style.transition = 'opacity 1s'; b.style.opacity = '0'; setTimeout(() => b.remove(), 1200); }, 9000);
  }
  if (I_VERT) { const v = () => document.body ? merke() : setTimeout(v, 100); v(); }
})();
