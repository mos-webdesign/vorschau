// Vitrine: zwölf Uhren auf einem Zifferblatt, der Zeiger wählt aus.
const D = JSON.parse(document.getElementById('daten').textContent), z = document.querySelector('.ziffer'), arm = z.querySelector('.arm'), mitte = z.querySelector('.mitte'), info = document.querySelector('.daten'), kn = [...z.querySelectorAll('button')];
let nr = 0, winkel = 0, wechsel;
function waehle(i) {
  if (i === nr && kn[i].ariaPressed === 'true') return;
  const d = D[i]; let s = i - nr; if (s > 6) s -= 12; if (s < -6) s += 12; winkel += s * 30; nr = i;
  arm.style.setProperty('--w', winkel + 'deg'); kn.forEach((b, k) => { b.ariaPressed = k === i; });
  z.classList.add('weg'); info.classList.add('weg'); clearTimeout(wechsel);
  const neu = new Image(); neu.src = `assets/blatt-${d.b}.webp`;
  wechsel = setTimeout(async () => {
    await Promise.race([neu.decode().catch(() => {}), new Promise(r => setTimeout(r, 350))]); if (nr !== i) return;
    mitte.src = neu.src; mitte.alt = `Zifferblatt: ${d.m} ${d.n}`;
    info.querySelector('.hersteller').textContent = d.m; info.querySelector('h3').textContent = d.n; info.querySelector('.preis').textContent = d.p + ' €';
    info.querySelector('dl').replaceChildren(...zeilen(d).map(([a, b]) => { const r = document.createElement('div'), t = document.createElement('dt'), w = document.createElement('dd'); t.textContent = a; w.textContent = b; r.append(t, w); return r; }));
    z.classList.remove('weg'); info.classList.remove('weg');
  }, 180);
}
// Immer dieselben vier Zeilen und Platz für den längsten Text: beim Auswählen verschiebt sich nichts.
function zeilen(d) { return ['Baujahr', 'Referenz', 'Durchmesser', 'Werk'].map(a => d.z.find(x => x[0] === a) || [a, '–']); }
function platz() {
  const k = info.cloneNode(true), h = k.querySelector('h3'), dl = k.querySelector('dl'); let mh = 0, md = 0;
  k.removeAttribute('aria-live'); k.style.cssText = `position:absolute;visibility:hidden;min-height:0;width:${info.clientWidth}px`; h.style.minHeight = dl.style.minHeight = 0; info.after(k);
  for (const d of D) { h.textContent = d.n; dl.replaceChildren(...zeilen(d).map(([a, b]) => { const r = document.createElement('div'); r.append(Object.assign(document.createElement('dt'), { textContent: a }), Object.assign(document.createElement('dd'), { textContent: b })); return r; })); mh = Math.max(mh, h.getBoundingClientRect().height); md = Math.max(md, dl.getBoundingClientRect().height); }
  k.remove(); info.querySelector('h3').style.minHeight = mh + 'px'; info.querySelector('dl').style.minHeight = md + 'px';
}
platz(); document.fonts.ready.then(platz); let breit = innerWidth; addEventListener('resize', () => { if (innerWidth !== breit) { breit = innerWidth; platz(); } });
kn.forEach((b, i) => { b.ariaPressed = i === 0; b.addEventListener('click', () => waehle(i)); });
z.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (s) { e.preventDefault(); const i = (nr + s + 12) % 12; waehle(i); kn[i].focus(); } });
// Zeiger ziehen: in der Mitte anfassen und drehen
let zieht = false; const zeige = e => { const r = z.getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)); waehle((Math.round(a / Math.PI * 6) + 12) % 12); };
mitte.draggable = false; mitte.addEventListener('pointerdown', e => { zieht = true; mitte.setPointerCapture(e.pointerId); }); mitte.addEventListener('pointermove', e => { if (!zieht) return; const r = z.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) > r.width * 0.12) zeige(e); });
for (const n of ['pointerup', 'pointercancel']) mitte.addEventListener(n, () => { zieht = false; });

// Ankauf: Auswahl tauscht Foto, Text und Betreff der E-Mail.
const TEXT = { uhr: ['Uhr', 'Rolex, Breitling, Omega, IWC und andere Marken. Auch defekt.'], schmuck: ['Schmuck', 'Ringe, Ketten und antike Stücke, auch mit Brillanten. Auch beschädigt.'], muenzen: ['Münzen', 'Münzen, Goldbarren, Platin und Silber.'], altgold: ['Altgold', 'Altgold, Zahngold und Legierungen. Auch defekt.'] };
const ank = document.querySelector('.ankauf');
ank.querySelectorAll('.wahlen button').forEach(b => b.addEventListener('click', () => {
  const w = b.dataset.was; ank.querySelectorAll('.wahlen button').forEach(x => { x.ariaPressed = x === b; }); ank.querySelectorAll('.foto img').forEach(i => { i.loading = 'eager'; i.classList.toggle('an', i.dataset.was === w); });
  ank.querySelector('.was').textContent = TEXT[w][1]; ank.querySelector('.post').href = 'mailto:kontakt@exclusiv-uhren-ingolstadt.de?subject=' + encodeURIComponent('Ankauf: ' + TEXT[w][0]);
}));

// Offen oder zu, nach der Uhr in Ingolstadt. Minuten seit Mitternacht je Wochentag, Feiertage in Bayern gelten als geschlossen.
const ZEIT = { 2: [600, 1080], 3: [600, 1080], 4: [600, 1080], 5: [600, 1080], 6: [630, 840] }, TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const ostern = y => { const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b / 4 | 0) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c / 4 | 0) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return Date.UTC(y, (n / 31 | 0) - 1, n % 31 + 1); };
const frei = d => ['1-1', '6-1', '1-5', '15-8', '3-10', '1-11', '25-12', '26-12'].includes(d.getUTCDate() + '-' + (d.getUTCMonth() + 1)) || [-2, 1, 39, 50, 60].includes(Math.round((d - ostern(d.getUTCFullYear())) / 864e5));
const uhrzeit = m => (m / 60 | 0) + (m % 60 ? ':' + m % 60 : '') + ' Uhr';
function stand(jetzt = new Date()) {
  const t = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(jetzt).map(x => [x.type, +x.value]));
  const min = t.hour % 24 * 60 + t.minute, tag = n => new Date(Date.UTC(t.year, t.month - 1, t.day + n)), offen = d => !frei(d) && ZEIT[d.getUTCDay()], h = offen(tag(0));
  if (h && min >= h[0] && min < h[1]) return 'Jetzt geöffnet bis ' + uhrzeit(h[1]);
  if (h && min < h[0]) return 'Öffnet heute um ' + uhrzeit(h[0]);
  for (let n = 1; n < 12; n++) { const z = offen(tag(n)); if (z) return 'Öffnet ' + (n === 1 ? 'morgen' : TAGE[tag(n).getUTCDay()]) + ' um ' + uhrzeit(z[0]); }
}
const zeigStand = () => { document.querySelector('.stand').textContent = stand(); const w = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Berlin', weekday: 'short' }).format(new Date()), i = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(w); document.querySelectorAll('.zeiten tr').forEach(r => r.classList.toggle('heute', r.dataset.tage.includes(i))); };
zeigStand(); setInterval(zeigStand, 60000);

// Einblenden beim Runterscrollen: einmal je Element, was zusammen ins Bild kommt, erscheint nacheinander.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const start = (e, v) => { e.style.animationDelay = v + 'ms'; e.classList.replace('warte', 'da'); e.addEventListener('animationend', x => { if (x.target === e) { e.classList.remove('da', 'auf', 'tief'); e.style.animationDelay = ''; } }); };
  const ring = [mitte, ...z.querySelectorAll('li'), arm];
  const seher = new IntersectionObserver(l => { let n = 0; l.filter(x => x.isIntersecting).forEach(x => { seher.unobserve(x.target); if (x.target === z) D.forEach(d => { new Image().src = `assets/blatt-${d.b}.webp`; }); if (x.target === z) ring.forEach((e, i) => start(e, i * 65)); else start(x.target, n++ * 90); }); }, { rootMargin: '999999px 0px -9% 0px' });
  document.querySelectorAll('#uhren h2, .daten, .ankauf h2, .ankauf .foto, .wahlen, .was, .ablauf li, .ankauf .reihe, .werk picture, .werk h2, .werk .gross, .werk dl div, .hand > *, .kontakt h2, address, .ort .reihe, .zeiten tr, .sterne').forEach(e => { e.classList.add('warte'); if (e.matches('.foto, .hand img')) e.classList.add('auf'); if (e.matches('picture')) e.classList.add('tief'); seher.observe(e); });
  ring.forEach(e => e.classList.add('warte', 'tief')); seher.observe(z);
}
