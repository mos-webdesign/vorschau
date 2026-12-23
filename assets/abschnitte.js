// Hintergrund wechselt je nach Abschnitt, Inhalt blendet ein, Punkte rechts zeigen die Stelle.
(() => {
  const teile = [...document.querySelectorAll('main > section')];
  const nachId = { leistungen: 'Leistungen', warum: 'Warum ich', ablauf: 'Ablauf', fragen: 'Fragen', anfrage: 'Anfrage' };
  const nachKlasse = { start: 'Start', google: 'Google', satz: 'Kontakt' };
  const name = s => s.dataset.name || nachId[s.id] || nachKlasse[Object.keys(nachKlasse).find(k => s.classList.contains(k))] || '';
  const ton = (s, i) => s.dataset.ton || (s.classList.contains('satz') ? 'schwarz' : i % 2 ? 'weiss' : 'grau');

  const box = document.createElement('nav');
  box.className = 'anzeige';
  box.setAttribute('aria-label', 'Abschnitte dieser Seite');
  const links = teile.map((s, i) => {
    s.id ||= 'abschnitt-' + (i + 1);
    const a = document.createElement('a');
    a.href = '#' + s.id;
    a.innerHTML = `<span>${name(s)}</span><i></i>`;
    return a;
  });
  box.append(...links);
  document.body.append(box);

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const zeige = new IntersectionObserver(e => e.forEach(x => x.target.classList.toggle('weg', !x.isIntersecting)), { threshold: 0.15 });
    teile.slice(1).forEach(s => { s.classList.add('weg'); zeige.observe(s); });
  }

  const handy = matchMedia('(max-width: 860px)');
  handy.addEventListener('change', () => { aktiv = -1; rechne(); });
  let aktiv = -1, wartet = false;
  const rechne = () => {
    wartet = false;
    let i = 0;
    teile.forEach((s, n) => { if (s.getBoundingClientRect().top < innerHeight * 0.45) i = n; });
    if (i === aktiv) return;
    aktiv = i;
    document.body.dataset.ton = handy.matches ? 'weiss' : ton(teile[i], i); // am Handy hat jeder Abschnitt seine eigene Fläche
    links.forEach((a, n) => n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  const melde = () => { if (!wartet) { wartet = true; requestAnimationFrame(rechne); } };
  addEventListener('scroll', melde, { passive: true });
  addEventListener('resize', melde);
  rechne();
})();

// „Was darf’s sein?“: Auswahl, Live-Nachricht und Versand. Es wird nichts gespeichert, nur eine Nachricht vorbereitet.
(() => {
  const form = document.getElementById('anfrageform');
  if (!form) return; // Über mich hat kein Formular
  const wunsch = { demo: 'eine Gratis-Demo', check: 'einen Website-Check', rueckruf: 'einen Rückruf', gespraech: 'ein Erstgespräch' };
  const radios = [...form.querySelectorAll('[name=art]')];
  const gruppen = [...form.querySelectorAll('.wechsel > div')];
  const blase = form.querySelector('.blase');
  const seite = form.elements.seite, telefon = form.elements.telefon;

  const daten = () => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
  const angaben = d => [['Name und Betrieb', d.name], ['Jetzige Website', d.seite], ['Telefon', d.telefon], ['Wann es passt', d.zeit]];

  const schreibe = neu => {
    if (!blase) return;
    const d = daten();
    const p1 = document.createElement('p'); p1.textContent = `Hallo Mohamed, ich hätte gern ${wunsch[d.art].replace(/ (?=\S+$)/, '\u00a0')}.`;
    const p2 = document.createElement('p');
    angaben(d).filter(([k, v]) => v || k === 'Name und Betrieb').forEach(([k, v], i) => {
      if (i) p2.append(document.createElement('br'));
      p2.append(k + ': ');
      const w = document.createElement('span'); w.textContent = v || '…'; if (!v) w.className = 'leer';
      p2.append(w);
    });
    blase.replaceChildren(p1, p2);
    if (neu) { blase.classList.remove('neu'); void blase.offsetWidth; blase.classList.add('neu'); }
  };

  const zeige = () => {
    const art = form.elements.art.value;
    gruppen.forEach(g => {
      const an = g.dataset.fuer.split(' ').includes(art);
      g.classList.toggle('aus', !an);
      g.querySelectorAll('input').forEach(f => { f.disabled = !an; });
    });
    seite.required = art === 'check';
    seite.placeholder = art === 'check' ? 'z. B. friseur-mueller.de' : 'Falls du schon eine hast';
    telefon.required = !telefon.disabled;
    form.style.setProperty('--pos', radios.findIndex(r => r.checked));
    schreibe(true);
  };
  form.addEventListener('change', e => { if (e.target.name === 'art') zeige(); });
  form.addEventListener('input', e => { if (e.target.name !== 'art') schreibe(false); });

  form.querySelectorAll('.wahlfeld label').forEach(k => ['pointermove', 'pointerdown'].forEach(typ => k.addEventListener(typ, e => {
    const r = k.getBoundingClientRect();
    k.style.setProperty('--x', e.clientX - r.left + 'px');
    k.style.setProperty('--y', e.clientY - r.top + 'px');
  })));

  // Buttons wie „Website-Check anfordern“ weiter oben wählen die passende Option vor.
  document.querySelectorAll('[data-wahl]').forEach(a => a.addEventListener('click', () => {
    const r = radios.find(x => x.value === a.dataset.wahl);
    if (r) { r.checked = true; zeige(); }
  }));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = daten();
    const text = encodeURIComponent([`Hallo Mohamed, ich hätte gern ${wunsch[d.art]}.`, '', ...angaben(d).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`)].join('\n'));
    if (e.submitter?.value === 'mail') location.href = `mailto:raoufmohamed0605@gmail.com?subject=${encodeURIComponent('Anfrage: ' + wunsch[d.art])}&body=${text}`;
    else window.open(`https://wa.me/4917642971944?text=${text}`, '_blank', 'noopener');
  });
  zeige();
})();
