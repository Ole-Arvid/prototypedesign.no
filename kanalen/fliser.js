/* Mysteriet på kanalen – episodefliser på forsiden (samme oppsett som Skyggefronten).
   Bruk: <div id="kanal-eps" data-base="kanalen/"></div> + kanal-las.js + denne fila.
   Ny episode: legg til én linje i EPS. */
(function () {
  const EPS = [
    { n: 1, t: 'Døden ved Vrangfoss', s: 'Juli 1912', url: 'index.html', bilde: 'velg-ep1.jpg',
      d: 'Antikvar Edvard Lind blir funnet drept om bord på D/S «Henrik Ibsen» mens båten ligger i slusene.' },
    { n: 2, t: 'Slusevokterens hemmelighet', s: 'Oktober 1953', url: 'nr2/index.html', bilde: 'velg-ep2.jpg',
      d: '41 år senere vil slusevokteren endelig fortelle hva han så. Natten før blir han funnet i bunnen av kammer 3.' },
    { n: 3, t: 'Søster Agnes', s: 'Oktober 2026', url: 'nr3/index.html', bilde: 'velg-ep3.jpg',
      d: 'Arkeologen som fant klosterets brønn på Klosterøya, blir funnet død. Brevet er endelig helt, og noen graver allerede.' }
  ];
  const el = document.getElementById('kanal-eps');
  if (!el) return;
  const base = el.dataset.base || '';
  const K = window.KANAL || { lost: () => false, apen: () => true };

  const css = document.createElement('style');
  css.textContent = `
#kanal-eps{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:14px 0 4px}
.kf{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;
 padding:10px 10px 14px;border-radius:16px;background:rgba(255,255,255,.04);border:2px solid rgba(255,255,255,.12);color:inherit;
 transition:transform .15s,border-color .15s,background .15s}
.kf img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;margin:0 0 4px!important;box-shadow:none!important}
.kf b{font-size:1rem;line-height:1.2}
.kf small{opacity:.7;font-size:.82rem}
.kf .ks{font-size:.8rem;color:#9fd37a}.kf .kl{font-size:.8rem;opacity:.75}
.kf.laast img{filter:grayscale(.8) brightness(.6)}
.kf:hover,.kf:focus-visible{border-color:#c9a227;background:rgba(201,162,39,.1);transform:translateY(-2px);outline:3px solid #c9a227;outline-offset:2px}
#kanal-dlg{position:fixed;inset:0;margin:auto;height:fit-content;max-height:90vh;overflow:auto;border:2px solid #c9a227;border-radius:18px;background:#13231f;color:#f6e7bf;padding:22px;max-width:min(92vw,460px)}
#kanal-dlg::backdrop{background:rgba(0,0,0,.7)}
#kanal-dlg h3{margin:0 0 4px;font-size:1.35rem}
#kanal-dlg .ks2{opacity:.7;margin:0 0 12px}
#kanal-dlg .kk{display:flex;flex-direction:column;gap:10px;margin-top:16px}
#kanal-dlg a,#kanal-dlg button{font:inherit;font-weight:600;text-align:center;text-decoration:none;border-radius:999px;padding:.85rem 1.2rem;cursor:pointer}
#kanal-dlg .k1{background:#c9a227;color:#13180f;border:0}
#kanal-dlg .k2{background:transparent;color:#f6e7bf;border:1px solid rgba(255,255,255,.3)}
#kanal-dlg .k3{background:transparent;color:#f6e7bf;border:0;opacity:.75}
#kanal-dlg a:focus-visible,#kanal-dlg button:focus-visible{outline:3px solid #fff;outline-offset:2px}`;
  document.head.appendChild(css);

  el.setAttribute('role', 'list');
  el.innerHTML = EPS.map(e => {
    const apen = K.apen(e.n), lost = K.lost(e.n);
    return `<button class="kf${apen ? '' : ' laast'}" role="listitem" data-n="${e.n}" aria-label="Episode ${e.n}: ${e.t}, ${e.s}${apen ? '' : ', låst'}">
      <img src="${base}${e.bilde}" alt="" loading="lazy"><b>${e.n} · ${e.t}</b><small>${e.s}</small>
      ${lost ? '<span class="ks">✔ Løst</span>' : apen ? '' : '<span class="kl">🔒 Låst</span>'}</button>`;
  }).join('');

  const dlg = document.createElement('dialog');
  dlg.id = 'kanal-dlg';
  document.body.appendChild(dlg);
  function aapne(n) {
    const e = EPS.find(x => x.n === n), apen = K.apen(n);
    dlg.dataset.n = n;
    dlg.innerHTML = `<h3>${e.n} · ${e.t}</h3><p class="ks2">${e.s}</p><p>${e.d}</p>
      ${apen ? '' : `<p>🔒 Låst til episode ${n - 1} er løst. Har dere løsningskoden, kan dere låse opp på episodesiden.</p>`}
      <div class="kk">${apen ? `<a class="k1" href="${base}${e.url}">▶ Spill episode ${n}</a>` : ''}
      <a class="${apen ? 'k2' : 'k1'}" href="${base}velg.html">${apen ? 'Alle episoder' : 'Lås opp med kode'}</a>
      <button class="k3" type="button">Lukk</button></div>`;
    dlg.querySelector('.k3').onclick = () => dlg.close();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(() => dlg.querySelector('a').focus(), 30);
  }
  dlg.addEventListener('close', () => { const b = el.querySelector('.kf[data-n="' + (dlg.dataset.n || 1) + '"]'); b && b.focus(); });
  el.addEventListener('click', ev => { const b = ev.target.closest('.kf'); if (b) aapne(+b.dataset.n); });

  /* fjernkontroll: piltaster mellom flisene, opp/ned i vinduet, Tilbake lukker */
  document.addEventListener('keydown', ev => {
    const k = ev.key;
    if (dlg.open) {
      const f = [...dlg.querySelectorAll('a,button')]; const i = f.indexOf(document.activeElement);
      if (k === 'ArrowDown' || k === 'ArrowRight') { f[(i + 1) % f.length].focus(); ev.preventDefault(); }
      else if (k === 'ArrowUp' || k === 'ArrowLeft') { f[(i - 1 + f.length) % f.length].focus(); ev.preventDefault(); }
      else if (k === 'Backspace' || k === 'XF86Back' || ev.keyCode === 10009) { dlg.close(); ev.preventDefault(); }
      return;
    }
    const t = [...el.querySelectorAll('.kf')]; const i = t.indexOf(document.activeElement);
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
