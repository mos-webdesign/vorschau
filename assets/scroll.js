// Weiches Scrollen mit dem Mausrad und das Rad bei „So läuft es ab“. Nur am Computer.
(() => {
  const ruhig = matchMedia('(prefers-reduced-motion: no-preference)');

  // Weiches Scrollen: Mausrad setzt ein Ziel, die Seite gleitet hinterher. Sprünge und Tastatur bleiben normal.
  const maus = matchMedia('(min-width: 861px) and (pointer: fine)');
  let ziel = 0, ort = 0, laeuft = false, zuletzt = 0;
  const schritt = t => {
    if (!laeuft) return;
    if (Math.abs(scrollY - ort) > 3) { laeuft = false; return; } // jemand anders scrollt gerade (Link, Balken, Taste)
    const dt = Math.min(0.05, (t - zuletzt) / 1000); zuletzt = t;
    ort += (ziel - ort) * (1 - Math.exp(-6.5 * dt));
    if (Math.abs(ziel - ort) < 0.5) { ort = ziel; laeuft = false; }
    scrollTo({ top: ort, behavior: 'instant' });
    if (laeuft) requestAnimationFrame(schritt);
  };
  addEventListener('wheel', e => {
    if (!maus.matches || !ruhig.matches || e.ctrlKey || e.shiftKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    const d = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    if (!laeuft) { ort = ziel = scrollY; }
    ziel = Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, ziel + d));
    if (!laeuft) { laeuft = true; zuletzt = performance.now(); requestAnimationFrame(schritt); }
  }, { passive: false });

  // Rad: --p läuft von 0 bis 3, bei jedem Schritt bleibt es kurz stehen.
  const teil = document.getElementById('ablauf'), rad = teil?.querySelector('.rad');
  if (!rad) return; // Über mich hat kein Rad
  const texte = [...teil.querySelectorAll('.steps li')];
  const kreise = texte.map((_, n) => { const i = document.createElement('i'); i.textContent = n + 1; i.style.setProperty('--n', n); return i; });
  rad.append(...kreise);
  const passt = matchMedia('(min-width: 861px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)');
  let wartet = false;
  const male = () => {
    wartet = false;
    if (!passt.matches) return;
    const r = teil.getBoundingClientRect();
    const roh = Math.max(0, Math.min(1, (73 - r.top) / (r.height - (innerHeight - 137)))) * texte.length;
    const i = Math.min(texte.length - 1, Math.floor(roh)), f = i === texte.length - 1 ? 0 : Math.max(0, (roh - i - 0.4) / 0.6);
    const p = i + f * f * (3 - 2 * f);
    rad.style.setProperty('--p', p.toFixed(4));
    texte.forEach((li, n) => {
      const ab = p - n, sicht = Math.max(0, Math.min(1, (0.45 - Math.abs(ab)) / 0.3));
      li.style.opacity = sicht; li.style.translate = `0 ${(-ab * 3).toFixed(2)}rem`; li.style.visibility = sicht > 0.01 ? 'visible' : 'hidden';
      kreise[n].classList.toggle('aktiv', Math.abs(ab) < 0.5);
    });
  };
  const melde = () => { if (!wartet) { wartet = true; requestAnimationFrame(male); } };
  const stelle = () => { teil.classList.toggle('rad-an', passt.matches); if (!passt.matches) texte.forEach(li => li.removeAttribute('style')); melde(); };
  passt.addEventListener('change', stelle);
  addEventListener('scroll', melde, { passive: true });
  addEventListener('resize', melde);
  stelle();
})();
