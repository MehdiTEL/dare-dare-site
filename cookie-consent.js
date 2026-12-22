/* COOKIE CONSENT · Agence Dare-Dare
   Rien de tiers n'est chargé avant le choix du visiteur : Google Tag Manager, Microsoft Clarity, Google Ads (gtag.js) et le
   lecteur Pinterest ne s'ajoutent à la page qu'après accord, finalité par finalité (mesure d'audience, publicité, Pinterest).
   « Refuser » est aussi simple qu'« Accepter ». Le choix est gardé 13 mois s'il contient un accord, 6 mois s'il est
   un refus (recommandations CNIL), puis le bandeau revient. « Gérer les cookies » (pied de page) rouvre le choix.
   Stockage : localStorage 'dd-cookie-consent' = {"v":3,"t":horodatage,"a":audience,"ads":publicité,"pin":Pinterest}.
   v3 (22/12/2026) : Microsoft Clarity rejoint la mesure d'audience ; un accord donné avant est redemandé. */
(function () {
  var KEY = 'dd-cookie-consent';
  var GTM = 'GTM-T9L5BNM4', AW = 'AW-18516847281', CLARITY = 'zx8r8th0st';
  var DAY = 864e5, KEEP_YES = 395 * DAY, KEEP_NO = 182 * DAY;

  var en = document.documentElement.lang === 'en';
  var policy = en ? '/en/cookie-policy.html' : '/politique-cookies.html';
  var t = en ? {
    txt: 'A cookie? We dare to ask. With your yes: audience and usage measurement, Google ads, Pinterest images. Nothing without your choice.',
    more: 'Cookie policy', yes: 'Accept', no: 'Refuse', custom: 'Customise', save: 'Save my choices', label: 'Cookie consent',
    a: 'Audience measurement (Google Analytics) and page usage: clicks, scrolling, visit replays (Microsoft Clarity)',
    ads: 'Advertising measurement and remarketing (Google Ads)',
    pin: 'Pinterest images (Pinterest player, may set Pinterest cookies)',
    manage: 'Manage cookies', pinPh: 'Image hosted on Pinterest', pinBtn: 'Show Pinterest images', pinOne: 'Show the image'
  } : {
    txt: 'Un cookie\u00a0? On ose demander. Avec votre accord\u00a0: mesure d\'audience et d\'usage, publicité Google, images Pinterest. Rien sans votre choix.',
    more: 'Politique cookies', yes: 'Accepter', no: 'Refuser', custom: 'Personnaliser', save: 'Enregistrer mes choix', label: 'Consentement aux cookies',
    a: 'Mesure d\'audience (Google Analytics) et usage des pages : clics, défilement, relecture des visites (Microsoft Clarity)',
    ads: 'Mesure des publicités et remarketing (Google Ads)',
    pin: 'Images Pinterest (lecteur Pinterest, peut déposer des cookies Pinterest)',
    manage: 'Gérer les cookies', pinPh: 'Image hébergée sur Pinterest', pinBtn: 'Afficher les images Pinterest', pinOne: "Afficher l'image"
  };

  function read() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { return null; }
    if (!raw) return null;
    // Anciens choix (avant le 27/10/2026) : convertis une fois, avec la date du jour
    if (raw === 'all') return null;
    if (raw === 'refused') return write({ a: false, ads: false, pin: false });
    var c;
    try { c = JSON.parse(raw); } catch (e) { return null; }
    if (!c || (c.v !== 2 && c.v !== 3) || typeof c.t !== 'number') return null;
    // Accord donné avant Microsoft Clarity : on redemande. Un refus de la mesure d'audience reste valable.
    if (c.v === 2 && c.a) return null;
    var keep = (c.a || c.ads || c.pin) ? KEEP_YES : KEEP_NO;
    if (Date.now() - c.t > keep) return null;
    return c;
  }

  function write(c) {
    c = { v: 3, t: Date.now(), a: !!c.a, ads: !!c.ads, pin: !!c.pin };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    return c;
  }

  function addScript(src) {
    var s = document.createElement('script');
    s.async = true; s.src = src;
    document.head.appendChild(s);
  }

  var loaded = {};
  function apply(c) {
    if (!c) return;
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: c.a ? 'granted' : 'denied',
        ad_storage: c.ads ? 'granted' : 'denied',
        ad_user_data: c.ads ? 'granted' : 'denied',
        ad_personalization: c.ads ? 'granted' : 'denied'
      });
    }
    // Avant Tag Manager, dont le conteneur porte aussi une balise Clarity : une seule instance par page, et aucune sans accord
    if (!loaded.clarity) {
      if (c.a) loadClarity();
      else if (!window.clarity) { window.clarity = function () {}; window.clarity.v = 'off'; }
    }
    if ((c.a || c.ads) && !loaded.gtm) {
      loaded.gtm = true;
      (window.dataLayer = window.dataLayer || []).push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      addScript('https://www.googletagmanager.com/gtm.js?id=' + GTM);
      window.dataLayer.push({ event: 'dd_consent_granted' });
    }
    if (c.ads && !loaded.aw) {
      loaded.aw = true;
      addScript('https://www.googletagmanager.com/gtag/js?id=' + AW);
    }
    if (c.pin) loadPinterest();
  }

  // Microsoft Clarity : zones chaudes, défilement et relecture des visites. Formulaires masqués, usage publicitaire refusé.
  function loadClarity() {
    loaded.clarity = true;
    var forms = document.querySelectorAll('form');
    for (var i = 0; i < forms.length; i++) forms[i].setAttribute('data-clarity-mask', 'true');
    if (window.clarity && window.clarity.v === 'off') window.clarity = null;
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    addScript('https://www.clarity.ms/tag/' + CLARITY);
  }

  function loadPinterest() {
    if (loaded.pin) return;
    loaded.pin = true;
    var ph = document.querySelectorAll('.dd-pin-ph');
    for (var i = 0; i < ph.length; i++) ph[i].parentNode.removeChild(ph[i]);
    if (document.querySelector('a[data-pin-do]')) addScript('https://assets.pinterest.com/js/pinit.js');
  }

  var css = ''
    + '.dd-cookie{position:fixed;left:16px;right:16px;bottom:16px;z-index:99999;max-width:720px;margin:0 auto;'
    + 'background:#0A0A0A;color:#fff;padding:16px 18px;display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;'
    + "font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;"
    + 'transform:translateY(160%);opacity:0;transition:transform .55s cubic-bezier(.16,1,.3,1),opacity .4s ease;}'
    + '.dd-cookie.dd-show{transform:translateY(0);opacity:1;}'
    + '@media(min-width:1000px){.dd-cookie{left:auto;right:24px;margin:0;width:560px;}}'
    + '.dd-cookie__txt{font-size:13px;line-height:1.55;flex:1 1 300px;color:#E6E6E6;margin:0;}'
    + '.dd-cookie__txt a{color:#fff;text-decoration:underline;text-underline-offset:2px;}'
    + '.dd-cookie__btns{display:flex;gap:8px;flex:0 0 auto;flex-wrap:wrap;}'
    + '.dd-cookie__btn{background:#fff;color:#0A0A0A;border:1px solid #fff;font-family:inherit;font-weight:700;font-size:12px;'
    + 'letter-spacing:.08em;text-transform:uppercase;padding:12px 18px;border-radius:0;cursor:pointer;}'
    + '.dd-cookie__btn--link{background:transparent;color:#fff;}'
    + '.dd-cookie__btn:focus-visible,.dd-cookie input:focus-visible{outline:2px solid #fff;outline-offset:3px;}'
    + '.dd-cookie__opts{flex:1 1 100%;display:none;margin:0;padding:0;border:0;}'
    + '.dd-cookie.dd-custom .dd-cookie__opts{display:block;}'
    + '.dd-cookie__opts label{display:flex;gap:10px;align-items:flex-start;font-size:13px;line-height:1.5;color:#E6E6E6;padding:6px 0;cursor:pointer;}'
    + '.dd-cookie__opts input{margin-top:3px;width:16px;height:16px;accent-color:#fff;flex:0 0 auto;}'
    + '@media(max-width:520px){.dd-cookie{flex-direction:column;align-items:stretch;left:10px;right:10px;bottom:10px;padding:12px 14px;gap:10px;}'
    + '.dd-cookie__txt{flex:0 0 auto;font-size:12.5px;}.dd-cookie__btns{width:100%;}.dd-cookie__btns{flex-wrap:nowrap;gap:6px;}.dd-cookie__btn{flex:1 1 auto;min-height:44px;padding:0 6px;font-size:11px;letter-spacing:.03em;white-space:nowrap;}}'
    + '.dd-pin-ph{display:flex;flex-direction:column;align-items:flex-start;box-sizing:border-box;width:100%;border:1px solid currentColor;padding:16px;margin:0;font-size:14px;line-height:1.45;text-align:left;}.dd-pin-ph small{font-size:12px;opacity:.7;margin-top:6px;}'
    + '.dd-pin-ph button{margin-top:8px;background:#0A0A0A;color:#fff;border:1px solid #fff;font:inherit;font-weight:700;'
    + 'font-size:12px;letter-spacing:.06em;text-transform:uppercase;padding:10px 14px;min-height:44px;cursor:pointer;}'
    + '.dd-pin-ph button:focus-visible{outline:2px solid #0A0A0A;outline-offset:3px;}'
    + '.dd-cookie-manage{background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer;}';

  var bar = null;
  function open() {
    if (bar) return;
    var c = read() || { a: false, ads: false, pin: false };
    bar = document.createElement('div');
    bar.className = 'dd-cookie';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-label', t.label);
    bar.innerHTML =
      '<p class="dd-cookie__txt">' + t.txt + ' <a href="' + policy + '">' + t.more + '</a></p>'
      + '<fieldset class="dd-cookie__opts"><legend class="dd-cookie__txt" style="padding:0 0 4px">' + t.custom + '</legend>'
      + '<label><input type="checkbox" name="a"' + (c.a ? ' checked' : '') + '> ' + t.a + '</label>'
      + '<label><input type="checkbox" name="ads"' + (c.ads ? ' checked' : '') + '> ' + t.ads + '</label>'
      + '<label><input type="checkbox" name="pin"' + (c.pin ? ' checked' : '') + '> ' + t.pin + '</label></fieldset>'
      + '<div class="dd-cookie__btns">'
      + '<button class="dd-cookie__btn" type="button" data-choice="refused">' + t.no + '</button>'
      + '<button class="dd-cookie__btn dd-cookie__btn--link" type="button" data-choice="custom" aria-expanded="false">' + t.custom + '</button>'
      + '<button class="dd-cookie__btn" type="button" data-choice="all">' + t.yes + '</button>'
      + '</div>';
    document.body.appendChild(bar);
    // Double rAF pour l'animation, et un minuteur de secours si l'onglet ne dessine pas encore
    var b0 = bar, show = function () { b0.classList.add('dd-show'); };
    requestAnimationFrame(function () { requestAnimationFrame(show); });
    setTimeout(show, 120);

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-choice]');
      if (!btn) return;
      var k = btn.getAttribute('data-choice');
      if (k === 'custom') {
        bar.classList.add('dd-custom');
        btn.setAttribute('aria-expanded', 'true');
        btn.setAttribute('data-choice', 'save');
        btn.textContent = t.save;
        var first = bar.querySelector('.dd-cookie__opts input');
        if (first) first.focus();
        return;
      }
      var box = function (n) { return bar.querySelector('input[name="' + n + '"]').checked; };
      var choice = k === 'all' ? { a: true, ads: true, pin: true }
        : k === 'refused' ? { a: false, ads: false, pin: false }
        : { a: box('a'), ads: box('ads'), pin: box('pin') };
      var before = read();
      var saved = write(choice);
      close();
      // Un accord retiré ne se défait pas sur la page déjà chargée : on recharge pour repartir sans les scripts
      if (before && ((before.a && !saved.a) || (before.ads && !saved.ads) || (before.pin && !saved.pin))) {
        location.reload();
        return;
      }
      apply(saved);
    });
  }

  function close() {
    if (!bar) return;
    var b = bar; bar = null;
    b.classList.remove('dd-show');
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 550);
  }

  function pinPlaceholders() {
    var pins = document.querySelectorAll('a[data-pin-do]');
    for (var i = 0; i < pins.length; i++) {
      var p = pins[i];
      var ph = document.createElement('span');
      ph.className = 'dd-pin-ph';
      // Article : une seule invitation par page, les autres images restent masquées jusqu'à l'accord
      if (i && document.querySelector('.article')) {
        var fig = p.closest('.article__pin') || p.parentNode, cap = fig.nextElementSibling;
        fig.style.display = 'none'; fig.setAttribute('data-dd-pin-off', '1');
        if (cap && cap.classList.contains('article__img-caption')) { cap.style.display = 'none'; cap.setAttribute('data-dd-pin-off', '1'); }
        continue;
      }
      // Un encadré par image : sa description, puis le bouton. Le lien d'origine revient à l'accord, pour que Pinterest le remplace
      ph.innerHTML = '<span></span><small>' + t.pinPh + '</small><button type="button">' + (i ? t.pinOne : t.pinBtn) + '</button>';
      ph.firstChild.textContent = p.textContent.trim();
      p.style.display = 'none'; p.setAttribute('data-dd-pin-off', '1');
      p.parentNode.insertBefore(ph, p.nextSibling);
    }
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.dd-pin-ph button')) return;
      var c = read() || { a: false, ads: false, pin: false };
      c.pin = true;
      document.querySelectorAll('[data-dd-pin-off]').forEach(function (f) { f.style.display = ''; });
      apply(write(c));
    });
  }

  function manageLink() {
    // Pied de page des pages services, puis du blog, puis des pages légales
    var host = document.querySelector('.footer__legal span:last-child');
    if (!host) { var copy = document.querySelectorAll('.blog-footer__copy'); host = copy[copy.length - 1]; }
    if (!host) host = document.querySelector('footer p:nth-of-type(2)') || document.querySelector('footer');
    if (!host) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'dd-cookie-manage'; b.textContent = t.manage;
    b.addEventListener('click', open);
    if (host.tagName !== 'FOOTER') host.appendChild(document.createTextNode(' · '));
    host.appendChild(b);
  }

  window.ddCookies = { open: open };

  function init() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    var c = read();
    if (!c || !c.pin) pinPlaceholders();
    manageLink();
    if (c) apply(c); else open();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
