/* Portfolio en perspective : les fiches restent dans le HTML, ce script les place en relief.
   Flèches, clavier, glisser, clic. Sans script : une rangée qui défile. */
(function () {
  'use strict';
  var calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.pf').forEach(function (pf) {
    var s = pf.querySelector('.pf__s'), cs = [].slice.call(s.querySelectorAll('.card')), n = cs.length, duo = !!pf.querySelector('.duo');
    if (!n) return;
    var L = pf.querySelector('.pf__l'), nom = L.querySelector('.pf__n'), det = L.querySelector('.pf__d'), q = L.querySelector('.pf__q'), v = L.querySelector('.pf__v'),
      b = L.querySelectorAll('.pf__b button'), c = L.querySelector('.pf__b span'), act = 0, pos = 0, cible = 0, id = 0, pas = 300, tire = null, bouge = false;
    function txt(k, x) { var e = k.querySelector(x); return e ? e.textContent.trim() : ''; }
    function taille() { pas = cs[act].offsetWidth * .74; pf.style.setProperty('--m', (s.offsetTop + s.offsetHeight / 2) + 'px'); poser(); }
    /* la galerie tourne en boucle : distance la plus courte */
    function ecart(d) { d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; }
    function poser() {
      /* fiches hors champ retirées de l'affichage : leur photo n'est pas téléchargée (seulement masquée, elle l'était) */
      var bord = duo ? 1.45 : innerWidth < 769 ? 2.4 : 4.4;
      cs.forEach(function (el, i) {
        var d = ecart(i - pos), a = Math.min(Math.abs(d), 4), loin = Math.abs(d) > bord && i !== act;
        el.style.display = loin ? 'none' : '';
        if (loin) return;
        el.style.transform = 'translate3d(' + (d * pas).toFixed(1) + 'px,0,' + (-a * 120).toFixed(1) + 'px) rotateY(' + (Math.max(-1, Math.min(1, -d)) * Math.min(a, 1.3) * 36).toFixed(2) + 'deg)';
        el.style.setProperty('--o', Math.min(a / 4, .88).toFixed(3));
        el.style.zIndex = 100 - Math.round(a * 10);
      });
    }
    function boucle() { id = 0; pos += (cible - pos) * (calme ? 1 : .13); if (Math.abs(cible - pos) < .002) pos = cible; poser(); if (pos !== cible) id = requestAnimationFrame(boucle); }
    function va() { if (!id) id = requestAnimationFrame(boucle); }
    function choisir(i) {
      act = ((i % n) + n) % n; cible = Math.round(pos + ecart(act - pos));
      cs[act].style.display = ''; /* avant le focus au clavier */
      cs.forEach(function (el, k) { el.setAttribute('aria-current', k === act); el.tabIndex = k === act ? 0 : -1; var im = el.querySelector('img'); if (Math.abs(ecart(k - act)) < (innerWidth < 769 ? 3 : 5)) im.loading = 'eager'; });
      var k = cs[act]; nom.textContent = txt(k, 'h3,.pf__t'); det.textContent = [txt(k, '.card__meta span'), txt(k, '.card__type')].filter(Boolean).join(' · '); q.textContent = txt(k, '.card__q2');
      c.textContent = (act + 1) + ' / ' + n; va();
    }
    pf.classList.add('on'); taille(); choisir(0);
    b[0].addEventListener('click', function () { choisir(act - 1); }); b[1].addEventListener('click', function () { choisir(act + 1); });
    v.addEventListener('click', function () { (cs[act].querySelector('.card__lien') || cs[act]).click(); });
    /* clic sur une fiche de côté : elle vient au centre ; sur la fiche du centre : elle s'ouvre */
    s.addEventListener('click', function (e) {
      var k = e.target.closest('.card'); if (!k) return;
      if (bouge) { e.stopPropagation(); e.preventDefault(); bouge = false; return; }
      var i = cs.indexOf(k); if (i !== act) { e.stopPropagation(); e.preventDefault(); choisir(i); }
    }, true);
    pf.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      e.preventDefault(); var f = document.activeElement; choisir(act + d); if (cs.indexOf(f) > -1) cs[act].focus({ preventScroll: true });
    });
    s.addEventListener('dragstart', function (e) { e.preventDefault(); });
    s.addEventListener('pointerdown', function (e) { if (e.button) return; tire = { x: e.clientX, p: pos }; bouge = false; });
    addEventListener('pointermove', function (e) {
      if (!tire) return; var d = e.clientX - tire.x; if (Math.abs(d) > 8 && !bouge) { bouge = true; s.classList.add('tire'); }
      if (bouge) { cible = tire.p - d / pas; va(); }
    });
    function lache() { if (!tire) return; tire = null; s.classList.remove('tire'); if (bouge) { choisir(Math.round(cible)); setTimeout(function () { bouge = false; }, 60); } }
    addEventListener('pointerup', lache); addEventListener('pointercancel', lache);
    var larg = innerWidth; addEventListener('resize', function () { if (innerWidth !== larg) { larg = innerWidth; taille(); } });
  });
})();
