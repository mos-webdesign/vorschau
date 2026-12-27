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
// Ist gerade offen? Zeit in Ingolstadt, nicht die des Besuchers. Feiertage kennt die Seite nicht.
{
  const jetzt = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' }));
  const tag = jetzt.getDay(), min = jetzt.getHours() * 60 + jetzt.getMinutes(), zu = tag === 5 ? 930 : 1020;
  for (const z of document.querySelectorAll('[data-tage]')) z.classList.toggle('heute', z.dataset.tage.includes(tag));
  if (tag > 0 && tag < 6 && min >= 450 && min < zu) document.getElementById('offen').textContent = `Heute bis ${tag === 5 ? '15:30' : '17:00'} Uhr`;
}
