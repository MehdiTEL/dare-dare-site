/* SUIVI DE LECTURE · Agence Dare-Dare
   Pousse des événements dans le dataLayer (Google Tag Manager) : défilement, sections vues, clics sur les boutons,
   formulaire commencé ou abandonné, temps de page visible, questions ouvertes, réalisations ouvertes, liens internes.
   N'écrit aucun cookie, ne lit pas le consentement et ne charge rien : tant que le visiteur n'a pas choisi,
   rien n'est envoyé à Google (le dataLayer reste local). Les événements de devis.js (dd_contact, dd_devis) et de defi.js (dd_defi) ne changent pas. */
(function () {
  if (window.__ddTrack) return; window.__ddTrack = 1;
  var page = location.pathname;
  function push(o) { try { o.page = page; (window.dataLayer = window.dataLayer || []).push(o); } catch (e) {} }

  /* Défilement : 25, 50, 75, 90 % */
  var marks = [25, 50, 75, 90], seen = {}, tick = false;
  function onScroll() {
    if (tick) return; tick = true;
    requestAnimationFrame(function () {
      tick = false;
      var d = document.documentElement, h = Math.max(d.scrollHeight, document.body.scrollHeight) - innerHeight;
      if (h < 200) return;
      var p = Math.round(((window.scrollY || d.scrollTop) / h) * 100);
      marks.forEach(function (m) { if (p >= m && !seen[m]) { seen[m] = 1; push({ event: 'dd_scroll', percent: m }); } });
    });
  }
  addEventListener('scroll', onScroll, { passive: true });

  /* Sections vues (à moitié à l'écran) */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        push({ event: 'dd_section_vue', section: e.target.id || e.target.getAttribute('data-sec') || e.target.className.toString().split(' ')[0] });
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('main section[id], .lp-inline, .band, .cta-band').forEach(function (s) { io.observe(s); });
  }

  /* Clics sur les boutons : emplacement + libellé */
  function where(a) {
    if (a.closest('.nav, header')) return 'menu';
    if (a.closest('.dd-sticky-devis') || a.classList.contains('dd-sticky-devis')) return 'collant';
    if (a.closest('.hero, .pghero, .svc-hero')) return 'hero';
    if (a.closest('.lp-inline, .band, .cta-band')) return 'milieu';
    if (a.closest('#contact, .contact')) return 'formulaire';
    if (a.closest('footer')) return 'pied';
    return 'corps';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a) {
      var btn = a.matches('.btn, .hero__cta-primary, .hero__cta-secondary, .dd-sticky-devis, .contact__opt');
      if (btn) push({ event: 'dd_cta_clic', emplacement: where(a), libelle: (a.textContent || '').trim().slice(0, 40) });
      var h = a.getAttribute('href') || '';
      if (h && h.charAt(0) !== '#' && !/^(mailto:|tel:|https?:\/\/(?!www\.agence-dare-dare\.fr))/.test(h)) {
        try { var u = new URL(a.href, location.href); if (u.pathname !== page) push({ event: 'dd_sortie_lien', vers: u.pathname }); } catch (x) {}
      }
    }
    var c = e.target.closest && e.target.closest('.card[data-i]');
    if (c) push({ event: 'dd_realisation_ouverture', projet: (c.querySelector('img') || {}).alt || c.getAttribute('data-i') });
  });

  /* Formulaire : début et abandon */
  var form = document.getElementById('devis-form'), started = false, sent = false, last = '';
  if (form) {
    form.addEventListener('focusin', function (e) {
      last = (e.target && e.target.name) || last;
      if (started) return; started = true;
      var t = form.elements.type; push({ event: 'dd_form_debut', type: t ? t.value : '' });
    });
    form.addEventListener('submit', function () { sent = true; });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden' && started && !sent) { sent = true; push({ event: 'dd_form_abandon', dernier_champ: last }); }
    });
  }

  /* Temps de page visible : 15, 30, 60, 120 s */
  var secs = 0, tm = [15, 30, 60, 120];
  setInterval(function () {
    if (document.visibilityState !== 'visible') return;
    secs++;
    if (tm.indexOf(secs) !== -1) push({ event: 'dd_temps', secondes: secs });
  }, 1000);

  /* Questions ouvertes */
  document.addEventListener('toggle', function (e) {
    var d = e.target;
    if (d && d.tagName === 'DETAILS' && d.open && d.closest('.faq, #faq')) {
      var s = d.querySelector('summary');
      push({ event: 'dd_faq_ouverture', question: s ? s.textContent.replace(/[+−-]\s*$/, '').trim().slice(0, 80) : '' });
    }
  }, true);
})();
