/* Journal : filtres par thème et bouton « Voir plus ». Sans JavaScript, toute la liste reste affichée. */
(function () {
  var liste = document.querySelector('.blog-list'), tri = document.querySelector('.journal-tri');
  if (!liste || !tri) return;
  var EN = document.documentElement.lang === 'en', PAS = 18;
  /* Le thème se lit dans l'adresse de l'article : un nouveau guide se range tout seul. */
  var THEMES = {
    marques: /lancement|marque|boutique|pop-up|joaillerie|jewellery|showroom|fashion|scenographi|exposition|exhibition|brand|launch|store|top-client|meilleurs-clients|instagrammable|tendances|trends/,
    presse: /press|photograph|influen|retombees|journalis/,
    seminaires: /team-building|seminaire|seminar|retreat|offsite|incentive|kick-off|comite|convention|conference-paris/,
    soirees: /soiree|diner|dinner|dining|voeux|new-year|party|anniversaire-entreprise|anniversary|remise-de-prix|awards|familles|family|inauguration|opening|table|seating|rsvp|traiteur|caterer|mipim|bourget|air-show|salon|side-event|rooftop|noel|christmas|cocktail/,
    maroc: /maroc|morocco|marrakech|casablanca|taghazout|riad/,
    cannes: /cannes|cote-azur|riviera|mipim/,
    outils: /budget|calcul|checklist|retroplanning|timeline|modele|template|kit|guide-seminaire-maroc|morocco-seminar-guide|calendrier|calendar|devis|quote|autorisations|permits|hire-paris/,
    prives: /mariage|wedding|anniversaire-40|milestone|villa/
  };
  var cartes = [].slice.call(liste.querySelectorAll('.blog-card')).map(function (el) {
    var a = el.matches('a') ? el : el.querySelector('a[href$=".html"]');
    var h = a ? a.getAttribute('href') : '', t = [];
    if (el.classList.contains('blog-card--pin')) t.push('idees');
    else Object.keys(THEMES).forEach(function (k) { if (THEMES[k].test(h)) t.push(k); });
    return { el: el, lien: a, themes: t };
  });
  var boutons = [].slice.call(tri.querySelectorAll('button')), info = tri.querySelector('.journal-tri__info');
  var plus = document.createElement('p'), b = document.createElement('button');
  plus.className = 'journal-plus'; b.type = 'button'; plus.appendChild(b);
  cartes[cartes.length - 1].el.after(plus);

  var st = history.state || {}, theme = new URLSearchParams(location.search).get('theme') || '', n = st.journal || PAS;
  if (!boutons.some(function (x) { return x.dataset.theme === theme; })) theme = '';

  function montrer(annonce) {
    var ok = cartes.filter(function (c) { return !theme || c.themes.indexOf(theme) > -1; });
    cartes.forEach(function (c) { c.el.hidden = true; });
    ok.slice(0, n).forEach(function (c) { c.el.hidden = false; });
    var reste = ok.length - n;
    plus.hidden = reste <= 0;
    b.textContent = EN ? 'Show more (' + reste + ' left)' : 'Voir plus (encore ' + reste + ')';
    boutons.forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.theme === theme); });
    if (annonce) info.textContent = ok.length + (EN ? ' articles' : '\u00a0articles');
    var u = new URL(location.href);
    if (theme) u.searchParams.set('theme', theme); else u.searchParams.delete('theme');
    history.replaceState({ journal: n }, '', u);
    return ok;
  }
  tri.addEventListener('click', function (e) {
    var x = e.target.closest('button'); if (!x) return;
    theme = x.dataset.theme; n = PAS; montrer(true);
  });
  b.addEventListener('click', function () {
    var avant = n; n += PAS;
    var c = montrer(true)[avant];
    if (c && c.lien) c.lien.focus({ preventScroll: true });
  });
  montrer(!!theme);
})();
