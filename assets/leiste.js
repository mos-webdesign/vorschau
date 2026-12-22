// Feste Leiste: nach dem ersten Abschnitt zeigen, beim letzten (Formular oder Kontakt) wieder ausblenden.
(() => {
  const leiste = document.querySelector('.fixleiste'), start = document.querySelector('main > section'), ende = document.querySelector('main > section:last-of-type');
  const pruefe = () => {
    const an = start.getBoundingClientRect().bottom < innerHeight * 0.5 && ende.getBoundingClientRect().top > innerHeight * 0.6;
    leiste.classList.toggle('an', an);
    leiste.inert = !an;
  };
  addEventListener('scroll', pruefe, { passive: true });
  addEventListener('resize', pruefe);
  pruefe();
})();

// Handy: die zwei Buttons unten verschwinden, sobald das Formular (oder der Kontakt am Ende) zu sehen ist.
const unten = document.querySelector('.handyleiste');
const letzter = document.querySelector('#anfrage, .zwischen-gross');
if (unten && letzter) {
  new IntersectionObserver(([e]) => {
    unten.classList.toggle('weg-damit', e.isIntersecting || e.boundingClientRect.top < 0);
  }, { rootMargin: '0px 0px -35% 0px' }).observe(letzter);
}
