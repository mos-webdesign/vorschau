const karte = document.querySelector('.karte');
const faelle = [...document.querySelectorAll('.fall details')];
const zeige = () => { karte.dataset.teil = faelle.find(f => f.open)?.dataset.teil ?? 'alles'; };

for (const f of faelle) {
  f.addEventListener('toggle', () => {
    // Ältere Browser schließen die anderen nicht von selbst.
    if (f.open) for (const g of faelle) if (g !== f) g.open = false;
    zeige();
    // Am Handy bleibt der geöffnete Punkt unter dem Auto sichtbar.
    if (f.open && innerWidth <= 760) {
      const fehlt = f.getBoundingClientRect().top - karte.getBoundingClientRect().bottom;
      if (fehlt < 0) scrollBy({ top: fehlt });
    }
  });
}
karte.addEventListener('click', e => {
  const ziel = e.target.closest('[data-ziel]');
  if (ziel) document.getElementById('f-' + ziel.dataset.ziel).open = true;
});

const strasse = document.querySelector('.strasse');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let wartet = false;
  const fahre = () => {
    wartet = false;
    const r = strasse.getBoundingClientRect();
    const p = (innerHeight - r.top) / (innerHeight * 0.6 + r.height * 0.4);
    strasse.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(3));
  };
  const plane = () => { if (!wartet) { wartet = true; requestAnimationFrame(fahre); } };
  addEventListener('scroll', plane, { passive: true });
  addEventListener('resize', plane);
  fahre();
}
