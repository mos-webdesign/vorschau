// Öffnungszeiten stehen nur in der Liste #woche (data-tag 0 = Sonntag, data-a/data-b in Stunden, nach Mitternacht über 24).
(() => {
  const tage = Object.fromEntries([...document.querySelectorAll('[data-tag]')].map(li => [li.dataset.tag, li]));
  const status = document.querySelector('[data-status]');
  const namen = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  function zeigen() {
    const teile = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(t => [t.type, t.value]));
    const heute = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(teile.weekday);
    const uhr = +teile.hour + teile.minute / 60;
    const gestern = (heute + 6) % 7;
    const nachts = uhr + 24 < +tage[gestern].dataset.b;
    const tag = nachts ? gestern : heute;
    const { a, b } = tage[tag].dataset;
    const jetzt = nachts ? uhr + 24 : uhr;
    const offen = jetzt >= +a && jetzt < +b;
    Object.values(tage).forEach(li => li.classList.toggle('heute', li === tage[tag]));
    status.classList.toggle('offen', offen);
    const morgen = (heute + 1) % 7;
    status.textContent = offen ? `Jetzt geöffnet, bis ${b % 24} Uhr`
      : jetzt < +a ? `Gerade zu, heute ab ${a} Uhr`
      : `Gerade zu, ${namen[morgen]} ab ${tage[morgen].dataset.a} Uhr`;
  }
  zeigen();
  setInterval(zeigen, 60000);
})();
