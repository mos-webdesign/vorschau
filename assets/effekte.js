// Menü am Handy: auf und zu, schließt nach einem Klick auf einen Link und mit Escape.
const knopf = document.querySelector('.menue');
if (knopf) {
  const menue = document.getElementById('menue');
  const setze = auf => {
    menue.classList.toggle('offen', auf);
    knopf.setAttribute('aria-expanded', auf);
    knopf.textContent = auf ? 'Zu' : 'Menü';
  };
  knopf.addEventListener('click', () => setze(!menue.classList.contains('offen')));
  menue.addEventListener('click', e => { if (e.target.closest('a')) setze(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menue.classList.contains('offen')) { setze(false); knopf.focus(); }
  });
}

// Setzt --p (0 bis 1) auf jeden Abschnitt mit [data-scroll], während man ihn durchscrollt.
const teile = document.querySelectorAll('[data-scroll]');
if (teile.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let wartet = false;
  const rechne = () => {
    wartet = false;
    for (const t of teile) {
      const r = t.getBoundingClientRect();
      const p = (-r.top / (r.height - innerHeight) - 0.08) / 0.77;
      t.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4));
    }
  };
  const melde = () => { if (!wartet) { wartet = true; requestAnimationFrame(rechne); } };
  teile.forEach(t => t.classList.add('live'));
  addEventListener('scroll', melde, { passive: true });
  addEventListener('resize', melde);
  rechne();
}

// Am Handy gibt es keine Maus: Die Vorschau läuft, sobald sie gut zu sehen ist.
if (matchMedia('(hover: none)').matches) {
  const schau = new IntersectionObserver(e => e.forEach(x => x.target.classList.toggle('an', x.isIntersecting)), { threshold: 0.6 });
  document.querySelectorAll('.geraete, .paar').forEach(v => schau.observe(v));
}

// Anfrage: Felder je nach Wahl zeigen und die Nachricht für WhatsApp oder E-Mail bauen.
const form = document.getElementById('formular');
if (form) {
  const titel = { demo: 'eine kostenlose Demo', check: 'einen kostenlosen Website-Check', rueckruf: 'einen Rückruf', gespraech: 'ein Erstgespräch' };
  const zeige = () => {
    const art = form.art.value;
    form.querySelectorAll('[data-fuer]').forEach(f => {
      const an = f.dataset.fuer.split(' ').includes(art);
      f.hidden = !an;
      f.querySelector('input').required = an && f.querySelector('input').name !== 'zeit';
    });
  };
  form.addEventListener('change', zeige);
  zeige();

  // Buttons wie „Gratis Website-Check“ wählen die passende Option vor.
  document.querySelectorAll('[data-wahl]').forEach(a => a.addEventListener('click', () => {
    const r = form.querySelector(`input[name="art"][value="${a.dataset.wahl}"]`);
    if (r) { r.checked = true; zeige(); }
  }));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const zeilen = [`Hallo Mohamed, ich hätte gern ${titel[d.art]}.`, '', `Name und Betrieb: ${d.name}`];
    if (d.seite && d.art === 'check') zeilen.push(`Jetzige Website: ${d.seite}`);
    if (d.telefon && (d.art === 'rueckruf' || d.art === 'gespraech')) zeilen.push(`Telefon: ${d.telefon}`);
    if (d.zeit && (d.art === 'rueckruf' || d.art === 'gespraech')) zeilen.push(`Wann es passt: ${d.zeit}`);
    const text = encodeURIComponent(zeilen.join('\n'));
    if (e.submitter && e.submitter.value === 'mail') {
      location.href = `mailto:raoufmohamed0605@gmail.com?subject=${encodeURIComponent('Anfrage: ' + titel[d.art])}&body=${text}`;
    } else {
      window.open(`https://wa.me/4917642971944?text=${text}`, '_blank', 'noopener');
    }
  });
}

// Kein einzelnes Wort allein in der letzten Zeile: die letzten zwei Wörter jedes Absatzes bleiben zusammen.
document.querySelectorAll('main p, main li, main dd, main dt, main small, main summary, main h2, main h3, footer span').forEach(el => {
  const knoten = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
  const t = knoten.pop();
  if (!t) return;
  const s = t.textContent, ende = s.trimEnd(), i = ende.lastIndexOf(' ');
  if (i > 0 && ende.slice(i + 1).length < 22) t.textContent = s.slice(0, i) + '\u00a0' + s.slice(i + 1);
});

// Sanftes Einblenden: jeder Abschnitt gleitet beim Reinscrollen kurz von unten ein (nur ohne „Bewegung reduzieren“).
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const teile = [...document.querySelectorAll('main > section')].slice(1);
  const zeige = new IntersectionObserver(eintraege => eintraege.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('da'); zeige.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  teile.forEach(t => {
    // Was beim Laden schon zu sehen ist, bleibt einfach stehen.
    if (t.getBoundingClientRect().top < innerHeight * 0.9) return;
    t.classList.add('rein');
    zeige.observe(t);
  });
}
