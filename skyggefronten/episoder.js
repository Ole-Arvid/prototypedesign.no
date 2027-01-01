/* Skyggefronten – felles episodevelger (forsiden og velg.html).
   Bruk: <div id="sf-eps" data-base="skyggefronten/"></div><script src=".../episoder.js"></script>
   Ny episode: legg til én linje i EPS under. */
(function () {
  const BILDE_G1 = '/skyggefronten/bilder/g1/radio.jpg';
  const EPS = [
    { id: 'ep1', se: 1, n: 1, dato: '1944-01', t: 'Første dropp', s: 'Oslo · januar 1944', tv: 'tv.html', mob: 'index.html', ik: 'fallskjerm', b: 'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769193202-0.jpg',
      d: 'En ny motstandscelle skal hente en radiosender i deler, knekke en BBC-melding og sende til London før daggry, mens en tysk peilebil leter i byen.' },
    { id: 'ep2', se: 1, n: 2, dato: '1944-11', t: 'Lokomotivet', s: 'Oslo øst · november 1944', tv: 'ep2/tv.html', mob: 'ep2/index.html', ik: 'tog', b: 'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769193179-1.jpg',
      d: 'Tre tog står klare i Lodalen. Cellen må finne og stoppe ammunisjonstoget uten å ramme toget med norske sivile.' },
    { id: 'ep3', se: 1, n: 3, dato: '1944-12', t: 'Over grensen', s: 'Østmarka · desember 1944', tv: 'ep3/tv.html', mob: 'ep3/index.html', ik: 'snø', b: 'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769193206-4.jpg',
      d: 'Lokføreren, kona og den sju år gamle datteren skal over grensa til Sverige, mens en hundepatrulje følger sporene i snøen.' },
    { id: 'ep4', se: 1, n: 4, dato: '1945-02', t: 'Havna', s: 'Oslo havn · februar 1945', tv: 'ep4/tv.html', mob: 'ep4/index.html', ik: 'anker', b: 'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769189696-6.jpg',
      d: 'Et tysk forsyningsskip går ved daggry. Cellen må hente sprengstoff, tennere og havnekort, finne kaia og feste minene på skroget – med havnepatruljen i hælene.' },
    { id: 'ep5', se: 1, n: 5, dato: '1945-05', t: 'Arkivet', s: 'Oslo · 7. mai 1945', tv: 'ep5/tv.html', mob: 'ep5/index.html', ik: 'arkiv', b: 'https://cdn.aituber.app/0b9a0949-db71-419c-b573-88c1e3050121/image-fal-1797769189860-8.jpg',
      d: 'Natta før freden. Sipo brenner papirene sine ved daggry. Cellen må hente nøkkel, uniform og passerseddel, finne ut hvor arkivet er flyttet og redde kassene før bålet tennes.' },
    { id: 'g1', se: 2, n: 1, dato: '1941-09', t: 'Radioen i veggen', s: 'Skien · september 1941', tv: 'g1/tv.html', mob: 'g1/index.html', ik: 'radio', b: BILDE_G1,
      d: 'Radioene er levert inn, men én står murt inn i veggen. Fang BBC når London sender, sjekk ryktene som går i byen, og trykk det første nummeret av den illegale avisa før morgenen.' },
    { id: 'g2', se: 2, n: 2, dato: '1943-07', t: 'Herøya', s: 'Skien og Porsgrunn · juli 1943', tv: 'g2/tv.html', mob: 'g2/index.html', ik: 'fly', b: '/skyggefronten/bilder/g2_forside.jpg',
      d: 'Natta etter at amerikanske fly bombet fabrikken på Herøya. BBC, NS og ryktene forteller hver sin historie. Hør vitnene, sjekk ryktene og få ut en ekstrautgave av Dagsnytt før kirkeklokkene ringer – og velg hva som skal stå på forsiden.' },
    { id: 'g3', se: 2, n: 3, dato: '1944-05', t: 'Parolen', s: 'Skien og Gjerpen · mai 1944', tv: 'g3/tv.html', mob: 'g3/index.html', ik: 'avis', b: '/skyggefronten/bilder/g1/hektograf.jpg',
      d: 'NS kaller unge menn født i 1921, 1922 og 1923 inn til registrering. Hjemmefronten sier: ikke møt. Snakk med de unge, sjekk ryktene og få parolen ut på løpesedler før arbeidskontoret åpner.' },
    { id: 'g4', se: 2, n: 4, dato: '1945-05', t: 'Siste illegale nummer', s: 'Skien · 7.–8. mai 1945', tv: 'g4/tv.html', mob: 'g4/index.html', ik: 'avis', b: '/skyggefronten/bilder/g4_forside.jpg',
      d: 'Tyskland har kapitulert, men freden gjelder først fra natt til 9. mai, og tyskerne er fortsatt bevæpnet. Hør vitnene, sjekk ryktene og få ut det siste illegale nummeret av Dagsnytt før Milorg rykker inn i Skien ved femtiden.' }
  ];
  const SERIER = { 1: { t: 'Serie 1 · Sabotasje', s: 'Oslo 1944–45' }, 2: { t: 'Serie 2 · Ordet er et våpen', s: 'Grenland 1941–45' } };
  const kode = e => 'S' + e.se + '·E' + e.n;
  const IK = {
    fallskjerm: '<path d="M4 11a8 8 0 0 1 16 0"/><path d="M4 11c1.3-1.2 2.7-1.2 4 0 1.3-1.2 2.7-1.2 4 0 1.3-1.2 2.7-1.2 4 0 1.3-1.2 2.7-1.2 4 0"/><path d="M4 11l8 8 8-8M12 11v8"/><rect x="10.5" y="18.5" width="3" height="3" rx=".6"/>',
    tog: '<rect x="4" y="5" width="11" height="10" rx="1.5"/><path d="M15 9h3l2 3v3h-5M4 9h11"/><circle cx="7.5" cy="18" r="2"/><circle cx="13" cy="18" r="2"/><path d="M7 5V2.5h3V5"/>',
    snø: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17"/><path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2"/>',
    arkiv: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/><path d="M10 13h4"/><path d="M12 2c1 1 1 1.6 0 2"/>',
    radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><circle cx="8.5" cy="14" r="3"/><path d="M14 12h4M14 15h4M14 18h4M7 8l9-5"/>',
    fly: '<path d="M2 13l20-6-6 13-3-6-11-1z"/>',
    avis: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 8h10M7 12h4M7 16h4M14 12h3v4h-3z"/>',
    anker: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 10h8"/><path d="M4 13a8 8 0 0 0 16 0"/><path d="m4 13-1.5 2M20 13l1.5 2"/>'
  };
  const el = document.getElementById('sf-eps');
  if (!el) return;
  const base = el.dataset.base || '';
  const spilt = id => { try { return localStorage.getItem('sf-spilt-' + id) === '1'; } catch (e) { return false; } };
  let visning = 'serier'; try { visning = localStorage.getItem('sf-visning') || 'serier'; } catch (e) {}

  const css = document.createElement('style');
  css.textContent = `
.sf-flis{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;
 padding:10px 10px 14px;border-radius:16px;background:rgba(255,255,255,.04);border:2px solid rgba(255,255,255,.12);color:inherit;
 transition:transform .15s,border-color .15s,background .15s}
.sf-flis img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;margin:0 0 4px!important;box-shadow:none!important}
.sf-flis svg{width:46px;height:46px;stroke:#e8a13a;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.sf-flis b{font-size:1.02rem;line-height:1.2}
.sf-flis small{opacity:.7;font-size:.82rem;line-height:1.25}
.sf-flis .sf-ok{font-size:.8rem;color:#9fd37a}
.sf-flis:hover,.sf-flis:focus-visible{border-color:#e8a13a;background:rgba(232,161,58,.1);transform:translateY(-2px);outline:3px solid #e8a13a;outline-offset:2px}
#sf-eps{display:block}
.sf-bar{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 4px}
.sf-bar button{all:unset;cursor:pointer;padding:.45rem .9rem;border-radius:999px;border:1px solid rgba(255,255,255,.25);font-size:.9rem}
.sf-bar button[aria-pressed="true"]{background:#e8a13a;color:#141008;border-color:#e8a13a}
.sf-bar button:focus-visible{outline:3px solid #e8a13a;outline-offset:2px}
.sf-hylle{margin:18px 0 6px}.sf-hylle h4{margin:0;font-size:1.05rem}.sf-hylle p{margin:2px 0 0;opacity:.7;font-size:.88rem}
.sf-ar{margin:16px 0 2px;font-weight:700;color:#e8a13a;letter-spacing:.08em}
.sf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;margin:10px 0 4px}
.sf-flis .sf-se{font-size:.72rem;letter-spacing:.06em;padding:1px 8px;border-radius:999px;background:rgba(232,161,58,.15);color:#e8a13a}
.sf-flis .sf-se.s2{background:rgba(143,194,127,.15);color:#9fd37a}
.sf-flis.sf-kommer{opacity:.45;cursor:default}
#sf-dlg .sf-ark{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px;margin-top:10px}
#sf-dlg .sf-ark div{font-size:.8rem;text-align:center;cursor:pointer}#sf-dlg .sf-ark img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px}
#sf-dlg video,#sf-dlg .sf-stor{width:100%;border-radius:10px}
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

  const flis = e => `<button class="sf-flis${e.kommer ? ' sf-kommer' : ''}" role="listitem" data-id="${e.id}" ${e.kommer ? 'aria-disabled="true"' : ''} aria-label="${kode(e)}: ${e.t}, ${e.s}${e.kommer ? ', kommer' : ''}">
    ${e.b ? `<img src="${e.b}" alt="" loading="lazy">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[e.ik]}</svg>`}<span class="sf-se s${e.se}">${kode(e)}</span><b>${e.t}</b><small>${e.s}</small>${e.kommer ? '<span class="sf-ok" style="color:inherit">Kommer</span>' : spilt(e.id) ? '<span class="sf-ok">✓ Spilt</span>' : ''}</button>`;
  const etterDato = l => l.slice().sort((a, b) => a.dato.localeCompare(b.dato));
  function tegn() {
    let h = `<div class="sf-bar" role="group" aria-label="Visning"><button data-v="serier" aria-pressed="${visning === 'serier'}">Seriene</button><button data-v="tid" aria-pressed="${visning === 'tid'}">Tidslinje</button><button data-v="arkiv" aria-pressed="false">🗄 Arkivet</button></div>`;
    if (visning === 'tid') {
      let ar = '';
      etterDato(EPS).forEach(e => { const a = e.dato.slice(0, 4); if (a !== ar) { if (ar) h += '</div>'; ar = a; h += `<div class="sf-ar">${a}</div><div class="sf-grid" role="list">`; } h += flis(e); });
      h += '</div>';
    } else {
      Object.keys(SERIER).forEach(k => { const l = etterDato(EPS.filter(e => e.se === +k)); h += `<div class="sf-hylle"><h4>${SERIER[k].t}</h4><p>${SERIER[k].s}</p></div><div class="sf-grid" role="list">${l.map(flis).join('')}</div>`; });
    }
    el.innerHTML = h;
  }
  tegn();
  el.addEventListener('click', ev => { const b = ev.target.closest('.sf-bar button'); if (!b) return; if (b.dataset.v === 'arkiv') return arkiv(); visning = b.dataset.v; try { localStorage.setItem('sf-visning', visning); } catch (e) {} tegn(); });

  const dlg = document.createElement('dialog');
  dlg.id = 'sf-dlg';
  document.body.appendChild(dlg);
  const escH = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function arkiv() {
    let alle = []; try { alle = JSON.parse(localStorage.getItem('sf-arkiv-alle') || '[]'); } catch (e) {}
    const dt = id => (EPS.find(x => x.id === id) || { dato: '9' }).dato; alle.sort((a, b) => dt(a.ep).localeCompare(dt(b.ep)));
    const navn = id => { const e = EPS.find(x => x.id === id); return e ? kode(e) + ' ' + e.t : id; };
    const del = t => alle.filter(x => x.t === t);
    const kort = l => l.length ? `<div class="sf-ark">${l.map((x, i) => `<div data-u="${escH(x.u)}" data-t="${x.t}"><img src="${escH(x.t === 'film' ? (x.img || '') : x.u)}" alt="" onerror="this.style.visibility='hidden'">${escH(x.n || '')}<br><small>${escH(navn(x.ep))}</small></div>`).join('')}</div>` : '<p class="sf-s">Ingen ennå.</p>';
    dlg.dataset.id = '';
    dlg.innerHTML = `<h3>🗄 Arkivet</h3><p class="sf-s">Alt dere har låst opp i begge seriene, i tidsrekkefølge etter episodene.</p>
      <h4>Filmer</h4>${kort(del('film'))}<h4>Figurer dere har møtt</h4>${kort(del('figur'))}<h4>Bilder</h4>${kort(del('bilde'))}
      <div class="sf-k"><button class="sf-lukk" type="button">Lukk</button></div>`;
    dlg.querySelector('.sf-lukk').onclick = () => dlg.close();
    dlg.querySelectorAll('.sf-ark div').forEach(d => d.onclick = () => { const v = d.dataset.t === 'film' ? `<video src="${d.dataset.u}" controls autoplay playsinline></video>` : `<img class="sf-stor" src="${d.dataset.u}" alt="">`; dlg.innerHTML = v + '<div class="sf-k"><button class="sf-lukk" type="button">Tilbake</button></div>'; dlg.querySelector('.sf-lukk').onclick = arkiv; });
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  }
  function aapne(id) {
    const e = EPS.find(x => x.id === id);
    dlg.innerHTML = `<h3>${kode(e)} · ${e.t}</h3><p class="sf-s">${e.s}</p><p>${e.d}</p>
      <div class="sf-k"><a class="sf-tv" href="${base}${e.tv}">📺 Start på TV-en</a><a class="sf-mob" href="${base}${e.mob}">📱 Bli med fra mobilen</a><a class="sf-mob sf-vert" href="${base}${e.tv}?vert=1" title="Ingen TV? Denne mobilen kjører spillet, og de andre blir med på sine mobiler. Et nettbrett kan også brukes som TV.">📲 Spill uten TV (denne mobilen er vert)</a><button class="sf-lukk" type="button">Lukk</button></div>`;
    dlg.querySelector('.sf-lukk').onclick = () => dlg.close();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    setTimeout(() => dlg.querySelector('.sf-tv').focus(), 30);
  }
  dlg.addEventListener('close', () => { const b = el.querySelector('.sf-flis[data-id="' + (dlg.dataset.id || 'ep1') + '"]'); b && b.focus(); });
  el.addEventListener('click', ev => { const b = ev.target.closest('.sf-flis'); if (b && !b.classList.contains('sf-kommer')) { dlg.dataset.id = b.dataset.id; aapne(b.dataset.id); } });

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
    const kol = Math.max(1, Math.round(t[i].parentElement.clientWidth / t[0].offsetWidth));
    let j = i;
    if (k === 'ArrowRight') j = Math.min(t.length - 1, i + 1);
    else if (k === 'ArrowLeft') j = Math.max(0, i - 1);
    else if (k === 'ArrowDown') j = i + kol < t.length ? i + kol : i;
    else if (k === 'ArrowUp') j = i - kol >= 0 ? i - kol : i;
    else return;
    if (j !== i) { t[j].focus(); ev.preventDefault(); }
  });
})();
