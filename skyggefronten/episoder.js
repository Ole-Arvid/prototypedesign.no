/* Skyggefronten – felles episodevelger (forsiden og velg.html).
   Bruk: <div id="sf-eps" data-base="skyggefronten/"></div><script src=".../episoder.js"></script>
   Ny episode: legg til én linje i EPS under. */
(function () {
  const EPS = [
    { n: 1, t: 'Første dropp', s: 'Oslo · januar 1944', tv: 'tv.html', mob: 'index.html', ik: 'fallskjerm', b: 'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769193202-0.jpg',
      d: 'En ny motstandscelle skal hente en radiosender i deler, knekke en BBC-melding og sende til London før daggry, mens en tysk peilebil leter i byen.' },
    { n: 2, t: 'Lokomotivet', s: 'Oslo øst · november 1944', tv: 'ep2/tv.html', mob: 'ep2/index.html', ik: 'tog', b: 'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769193179-1.jpg',
      d: 'Tre tog står klare i Lodalen. Cellen må finne og stoppe ammunisjonstoget uten å ramme toget med norske sivile.' },
    { n: 3, t: 'Over grensen', s: 'Østmarka · desember 1944', tv: 'ep3/tv.html', mob: 'ep3/index.html', ik: 'snø', b: 'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769193206-4.jpg',
      d: 'Lokføreren, kona og den sju år gamle datteren skal over grensa til Sverige, mens en hundepatrulje følger sporene i snøen.' },
    { n: 4, t: 'Havna', s: 'Oslo havn · februar 1945', tv: 'ep4/tv.html', mob: 'ep4/index.html', ik: 'anker', b: 'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769189696-6.jpg',
      d: 'Et tysk forsyningsskip går ved daggry. Cellen må hente sprengstoff, tennere og havnekort, finne kaia og feste minene på skroget – med havnepatruljen i hælene.' },
    { n: 5, t: 'Arkivet', s: 'Oslo · 7. mai 1945', tv: 'ep5/tv.html', mob: 'ep5/index.html', ik: 'arkiv', b: 'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769189860-8.jpg',
      d: 'Natta før freden. Sipo brenner papirene sine ved daggry. Cellen må hente nøkkel, uniform og passerseddel, finne ut hvor arkivet er flyttet og redde kassene før bålet tennes.' }
  ];
  const IK = {
    fallskjerm: '<path d="M4 11a8 8 0 0 1 16 0"/><path d="M4 11c1.3-1.2 2.7-1.2 4 0 1.3-1.2 2.7-1.2 4 0 1.3-1.2 2.7-1.2 4 0 1.3-1.2 2.7-1.2 4 0"/><path d="M4 11l8 8 8-8M12 11v8"/><rect x="10.5" y="18.5" width="3" height="3" rx=".6"/>',
    tog: '<rect x="4" y="5" width="11" height="10" rx="1.5"/><path d="M15 9h3l2 3v3h-5M4 9h11"/><circle cx="7.5" cy="18" r="2"/><circle cx="13" cy="18" r="2"/><path d="M7 5V2.5h3V5"/>',
    snø: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17"/><path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2"/>',
    arkiv: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/><path d="M10 13h4"/><path d="M12 2c1 1 1 1.6 0 2"/>',
    anker: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 10h8"/><path d="M4 13a8 8 0 0 0 16 0"/><path d="m4 13-1.5 2M20 13l1.5 2"/>'
  };
  const el = document.getElementById('sf-eps');
  if (!el) return;
  const base = el.dataset.base || '';
  const spilt = n => { try { return localStorage.getItem('sf-spilt-ep' + n) === '1'; } catch (e) { return false; } };

  const css = document.createElement('style');
  css.textContent = `
#sf-eps{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:14px 0 4px}
.sf-flis{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;
 padding:10px 10px 14px;border-radius:16px;background:rgba(255,255,255,.04);border:2px solid rgba(255,255,255,.12);color:inherit;
 transition:transform .15s,border-color .15s,background .15s}
.sf-flis img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;margin:0 0 4px!important;box-shadow:none!important}
.sf-flis svg{width:46px;height:46px;stroke:#e8a13a;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.sf-flis b{font-size:1.02rem;line-height:1.2}
.sf-flis small{opacity:.7;font-size:.82rem;line-height:1.25}
.sf-flis .sf-ok{font-size:.8rem;color:#9fd37a}
.sf-flis:hover,.sf-flis:focus-visible{border-color:#e8a13a;background:rgba(232,161,58,.1);transform:translateY(-2px);outline:3px solid #e8a13a;outline-offset:2px}
#sf-dlg{position:fixed;inset:0;margin:auto;height:fit-content;max-height:90vh;overflow:auto;border:2px solid #e8a13a;border-radius:18px;background:#141a20;color:#efe4c8;padding:22px;max-width:min(92vw,460px)}
#sf-dlg::backdrop{background:rgba(0,0,0,.7)}
#sf-dlg h3{margin:0 0 4px;font-size:1.35rem}
#sf-dlg .sf-s{opacity:.7;margin:0 0 12px}
#sf-dlg .sf-k{display:flex;flex-direction:column;gap:10px;margin-top:16px}
#sf-dlg a,#sf-dlg button{font:inherit;font-weight:600;text-align:center;text-decoration:none;border-radius:999px;padding:.85rem 1.2rem;cursor:pointer}
#sf-dlg .sf-tv{background:#e8a13a;color:#141008;border:0}
#sf-dlg .sf-mob{background:transparent;color:#efe4c8;border:1px solid rgba(255,255,255,.3)}
#sf-dlg .sf-lukk{background:transparent;color:#efe4c8;border:0;opacity:.75}
#sf-dlg a:focus-visible,#sf-dlg button:focus-visible{outline:3px solid #fff;outline-offset:2px}`;
  document.head.appendChild(css);

  el.setAttribute('role', 'list');
  el.innerHTML = EPS.map(e => `<button class="sf-flis" role="listitem" data-n="${e.n}" aria-label="Episode ${e.n}: ${e.t}, ${e.s}">
    ${e.b ? `<img src="${e.b}" alt="" loading="lazy">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[e.ik]}</svg>`}<b>${e.n} · ${e.t}</b><small>${e.s}</small>${spilt(e.n) ? '<span class="sf-ok">✓ Spilt</span>' : ''}</button>`).join('');

  const dlg = document.createElement('dialog');
  dlg.id = 'sf-dlg';
  document.body.appendChild(dlg);
  function aapne(n) {
    const e = EPS.find(x => x.n === n);
    dlg.innerHTML = `<h3>${e.n} · ${e.t}</h3><p class="sf-s">${e.s}</p><p>${e.d}</p>
      <div class="sf-k"><a class="sf-tv" href="${base}${e.tv}">📺 Start på TV-en</a><a class="sf-mob" href="${base}${e.mob}">📱 Bli med fra mobilen</a><button class="sf-lukk" type="button">Lukk</button></div>`;
    dlg.querySelector('.sf-lukk').onclick = () => dlg.close();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(() => dlg.querySelector('.sf-tv').focus(), 30);
  }
  dlg.addEventListener('close', () => { const b = el.querySelector('.sf-flis[data-n="' + (dlg.dataset.n || 1) + '"]'); b && b.focus(); });
  el.addEventListener('click', ev => { const b = ev.target.closest('.sf-flis'); if (b) { dlg.dataset.n = b.dataset.n; aapne(+b.dataset.n); } });

  /* fjernkontroll: piltaster flytter mellom flisene, og opp/ned i vinduet */
  document.addEventListener('keydown', ev => {
    const k = ev.key;
    if (dlg.open) {
      const f = [...dlg.querySelectorAll('a,button')]; const i = f.indexOf(document.activeElement);
      if (k === 'ArrowDown' || k === 'ArrowRight') { f[(i + 1) % f.length].focus(); ev.preventDefault(); }
      else if (k === 'ArrowUp' || k === 'ArrowLeft') { f[(i - 1 + f.length) % f.length].focus(); ev.preventDefault(); }
      else if (k === 'Backspace' || k === 'XF86Back' || ev.keyCode === 10009) { dlg.close(); ev.preventDefault(); }
      return;
    }
    const t = [...el.querySelectorAll('.sf-flis')]; const i = t.indexOf(document.activeElement);
    if (i < 0) return;
    const kol = Math.max(1, Math.round(el.clientWidth / t[0].offsetWidth));
    let j = i;
    if (k === 'ArrowRight') j = Math.min(t.length - 1, i + 1);
    else if (k === 'ArrowLeft') j = Math.max(0, i - 1);
    else if (k === 'ArrowDown') j = i + kol < t.length ? i + kol : i;
    else if (k === 'ArrowUp') j = i - kol >= 0 ? i - kol : i;
    else return;
    if (j !== i) { t[j].focus(); ev.preventDefault(); }
  });
})();
