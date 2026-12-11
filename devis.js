/* DEVIS & SUIVI · Agence Dare-Dare
   1. Formulaire de devis (#devis-form) : enregistre la demande (Web3Forms, puis /api/devis et FormSubmit en secours),
      puis redirige vers la page Merci. Si l'envoi échoue : repli WhatsApp / mail avec le message prérempli.
      Origine de la demande (page, porte, Défi, gclid, utm_*) gardée en sessionStorage et envoyée en champs cachés.
   2. Suivi des demandes : chaque clic WhatsApp, mail, téléphone ou envoi du formulaire
      pousse un événement dans le dataLayer de Google Tag Manager (dd_contact). */
(function () {
  var WA = '33681969362';
  var MAIL = 'contact@agence-dare-dare.fr';
  var DEST = 'https://formsubmit.co/ajax/' + MAIL;
  /* Clé publique Web3Forms (liée à contact@agence-dare-dare.fr, elle peut être visible) */
  var W3F = 'https://api.web3forms.com/submit', W3F_KEY = '425991be-b475-4525-b5a8-7765b5575eae';

  function track(channel, origin) {
    (window.dataLayer = window.dataLayer || []).push({
      event: 'dd_contact', contact_channel: channel, contact_origin: origin || location.pathname
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h.indexOf('wa.me') !== -1) track('whatsapp');
    else if (h.indexOf('mailto:') === 0) track('email');
    else if (h.indexOf('tel:') === 0) track('telephone');
    else if (h.indexOf('calendly.com') !== -1) track('calendly');
  });

  /* ---------- Origine de la demande (gardée le temps de la visite) ---------- */
  var KEYS = ['gclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term'];
  function sget(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function sdel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }

  function porteDe(path) {
    if (/lancement-produit|product-launch|influence|voyage-de-presse|press-trip/.test(path)) return 'marques';
    if (/soiree-entreprise|corporate-party|seminaire|corporate-retreat/.test(path)) return 'equipes';
    return '';
  }

  /* L'origine de la visite (clic Google, campagne, page d'arrivée) n'est gardée qu'avec l'accord cookies du visiteur */
  function consentOk() {
    try { var c = JSON.parse(localStorage.getItem('dd-cookie-consent') || 'null'); return !!(c && (c.a || c.ads)); }
    catch (e) { try { return localStorage.getItem('dd-cookie-consent') === 'all'; } catch (e2) { return false; } }
  }

  function capture() {
    if (!consentOk()) return;
    try {
      var p = new URLSearchParams(location.search);
      KEYS.forEach(function (k) { var v = (p.get(k) || '').slice(0, 200); if (v) sset('dd_' + k, v); });
    } catch (e) {}
    if (!sget('dd_arrivee')) {
      sset('dd_arrivee', location.pathname);
      try { sset('dd_referrer', document.referrer ? new URL(document.referrer).hostname : ''); } catch (e) {}
    }
    var po = porteDe(location.pathname);
    if (po) sset('dd_porte', po);
  }
  capture();

  /* Champs cachés + e-mail + anti-spam, ajoutés au formulaire (aucune modif de HTML nécessaire) */
  function prepare(form, en) {
    if (form.getAttribute('data-dd-ready')) return;
    form.setAttribute('data-dd-ready', '1');
    function hidden(name, value) {
      var i = document.createElement('input');
      i.type = 'hidden'; i.name = name; i.value = value || ''; i.setAttribute('data-dd-hidden', '1');
      form.appendChild(i);
    }
    hidden('page_origine', location.origin + location.pathname);
    hidden('page_arrivee', sget('dd_arrivee'));
    hidden('referrer', sget('dd_referrer'));
    hidden('porte', porteDe(location.pathname) || sget('dd_porte'));
    hidden('defi', sget('dd_defi'));
    KEYS.forEach(function (k) { hidden(k, sget('dd_' + k)); });
    hidden('langue', en ? 'en' : 'fr');

    var hp = document.createElement('input');
    hp.type = 'text'; hp.name = '_honey'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true');
    hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
    form.appendChild(hp);

    /* E-mail (nécessaire à l'accusé de réception) ; le téléphone reste obligatoire */
    if (!form.elements.email) {
      var tel = form.elements.tel, telLabel = tel && tel.closest('label');
      var lab = document.createElement('label');
      lab.className = 'devis__field';
      lab.innerHTML = '<span></span><input name="email" id="devis-email" type="email" autocomplete="email" inputmode="email" required>';
      lab.firstChild.textContent = en ? 'Email' : 'E-mail';
      if (telLabel) {
        telLabel.parentNode.insertBefore(lab, telLabel);
        tel.required = true;
      } else {
        var g = form.querySelector('.devis__grid'); if (g) g.appendChild(lab);
      }
    }

    /* Information RGPD au moment de la collecte (art. 13) */
    /* Moins de champs visibles : type, date et source passent dans le repli « Dites-nous tout »
       (facultatifs). Le type d'événement est prérempli d'après la page. */
    (function () {
      var more = form.querySelector('.devis__more .devis__grid');
      if (!more) return;
      ['type', 'date', 'source'].forEach(function (n) {
        var el = form.elements[n], lb = el && el.closest && el.closest('label');
        if (lb && !more.contains(lb)) more.appendChild(lb);
      });
      var t = form.elements.type;
      if (t && !t.value) {
        var P = location.pathname, i = 0;
        if (/soiree-entreprise|corporate-party/.test(P)) i = 1;
        else if (/influence|influencer/.test(P)) i = 2;
        else if (/voyage-de-presse|press-trip/.test(P)) i = 3;
        else if (/lancement-produit|product-launch/.test(P)) i = 4;
        else if (/seminaire|corporate-retreat/.test(P)) i = 5;
        else if (/mariage|wedding/.test(P)) i = 6;
        if (i && t.options[i]) t.selectedIndex = i;
      }
    })();

    var info = document.createElement('p');
    info.className = 'devis__info';
    info.style.cssText = 'font-size:12px;line-height:1.5;margin:14px 0 0;max-width:640px';
    var pol = en ? '/en/privacy-policy.html' : '/politique-confidentialite.html';
    info.innerHTML = en
      ? 'Your details are only used to answer your request and prepare a proposal. They are kept for 3 years after our last contact and never sold. You can access, correct or delete them at contact@agence-dare-dare.fr. <a href="' + pol + '" style="color:inherit;text-decoration:underline">Privacy policy</a>.'
      : 'Vos informations servent uniquement à répondre à votre demande et à préparer une proposition. Elles sont conservées 3 ans après notre dernier échange et ne sont jamais vendues. Vous pouvez y accéder, les corriger ou les faire effacer : contact@agence-dare-dare.fr. <a href="' + pol + '" style="color:inherit;text-decoration:underline">Politique de confidentialité</a>.';

    /* Consentement RGPD : case à cocher obligatoire avant l'envoi */
    var rgpd = document.createElement('label');
    rgpd.className = 'devis__rgpd';
    rgpd.innerHTML = '<input type="checkbox" name="consentement" id="devis-rgpd" required><span></span>';
    rgpd.lastChild.innerHTML = en
      ? 'I agree that Agence Dare-Dare may use my details to answer my request (<a href="' + pol + '">privacy policy</a>).'
      : 'J’accepte qu’Agence Dare-Dare utilise mes informations pour répondre à ma demande (<a href="' + pol + '">politique de confidentialité</a>).';
    var actions0 = form.querySelector('.devis__actions');
    if (actions0 && actions0.parentNode) actions0.parentNode.insertBefore(rgpd, actions0); else form.appendChild(rgpd);

    var err = document.createElement('p');
    err.className = 'devis__err'; err.setAttribute('role', 'alert'); err.hidden = true;
    var actions = form.querySelector('.devis__actions');
    if (actions && actions.parentNode) actions.parentNode.insertBefore(err, actions.nextSibling); else form.appendChild(err);
    if (actions && actions.parentNode) actions.parentNode.insertBefore(info, err.nextSibling); else form.appendChild(info);
  }

  /* Envoi : Web3Forms, puis notre boîte (/api/devis), puis FormSubmit en dernier secours */
  function send(payload) {
    var w = { access_key: W3F_KEY, subject: payload._subject, from_name: 'Site Agence Dare-Dare', replyto: payload.email, botcheck: '' };
    Object.keys(payload).forEach(function (k) { if (k.charAt(0) !== '_' && payload[k]) w[k] = payload[k]; });
    return post(W3F, w)
      .catch(function () { return post('/api/devis', payload); })
      .catch(function () { return post(DEST, payload); });
  }
  function post(url, payload) {
    var ctl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 10000);
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      clearTimeout(timer);
      return r.json().then(function (j) {
        if (!r.ok || !(j && (j.success === true || j.success === 'true'))) throw new Error('formsubmit');
        return j;
      });
    }, function (e) { clearTimeout(timer); throw e; });
  }

  function initForm() {
    var form = document.getElementById('devis-form');
    if (!form) return;
    var en = document.documentElement.lang === 'en';
    prepare(form, en);
    var busy = false;
    var T = en ? {
      subj: 'Quote request', ok: 'Request received, redirecting…',
      auto: 'We have received your request. We\'ll get back to you dare-dare: a reply within 24 hours. Agence Dare-Dare',
      fail: 'Our form is not responding right now. Your request is ready, send it in one click:',
      wa: 'Send on WhatsApp', mail: 'Send by email', sending: 'Sending…'
    } : {
      subj: 'Demande de devis', ok: 'Demande bien reçue, nous vous redirigeons…',
      auto: 'Nous avons bien reçu votre demande. On revient vers vous dare-dare : réponse sous 24 h. Agence Dare-Dare',
      fail: 'Notre formulaire ne répond pas pour le moment. Votre demande est prête, envoyez-la en un clic :',
      wa: 'Envoyer par WhatsApp', mail: 'Envoyer par mail', sending: 'Envoi en cours…'
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var hp = form.elements._honey;
      if (hp && hp.value) return;
      if (!form.reportValidity()) return;
      var via = (e.submitter && e.submitter.value) || 'formulaire';
      var v = function (n) { var el = form.elements[n]; return el ? el.value.trim() : ''; };
      var lines = en ? [
        'Hello Dare-Dare, here is my project:',
        'Event: ' + v('type'), 'Date: ' + (v('date') || 'to be defined'),
        'Guests: ' + v('invites'), 'Budget: ' + v('budget'), 'City: ' + v('ville'),
        v('message') ? 'Details: ' + v('message') : '', v('source') ? 'Found you via: ' + v('source') : '',
        '', v('nom') + (v('societe') ? ' (' + v('societe') + ')' : ''), v('email'), v('tel')
      ] : [
        'Bonjour Dare-Dare, voici mon projet :',
        'Événement : ' + v('type'), 'Date : ' + (v('date') || 'à définir'),
        'Invités : ' + v('invites'), 'Budget : ' + v('budget'), 'Ville : ' + v('ville'),
        v('message') ? 'Précisions : ' + v('message') : '', v('source') ? 'Connu via : ' + v('source') : '',
        '', v('nom') + (v('societe') ? ' (' + v('societe') + ')' : ''), v('email'), v('tel')
      ];
      var body = lines.filter(function (l, i) { return l !== '' || lines[i - 1] !== ''; }).join('\n');
      var mailUrl = 'mailto:' + MAIL + '?subject=' + encodeURIComponent([en ? 'Quote request' : 'Demande de devis', v('type')].filter(Boolean).join(' · ')) + '&body=' + encodeURIComponent(body);
      var waUrl = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(body);

      /* Phrase du Défi : début du message si elle vient du bloc « Je vous mets au défi de… » */
      var m = v('message'), dm = m.match(/^(?:Je vous mets au défi de|I dare you to)\s+([^\n]+)/i);
      if (dm && form.elements.defi) form.elements.defi.value = dm[1].trim();
      else if (form.elements.defi) form.elements.defi.value = '';

      var payload = {
        _subject: [T.subj, v('type'), v('nom') + (v('societe') ? ' (' + v('societe') + ')' : '')].filter(Boolean).join(' · '),
        _template: 'table', _captcha: 'false', _autoresponse: T.auto,
        type: v('type'), date: v('date'), invites: v('invites'), budget: v('budget'), ville: v('ville'),
        nom: v('nom'), societe: v('societe'), email: v('email'), tel: v('tel'), message: m, source: v('source'),
        canal_choisi: via, consentement_rgpd: 'oui (' + new Date().toISOString().slice(0, 10) + ')'
      };
      form.querySelectorAll('input[data-dd-hidden]').forEach(function (h) { if (h.value) payload[h.name] = h.value; });

      /* Ancien bouton WhatsApp (pages pas encore mises à jour) : la fenêtre s'ouvre tout de suite */
      if (via === 'whatsapp') window.open(waUrl, '_blank', 'noopener');

      var err = form.querySelector('.devis__err'), ok = form.querySelector('.devis__ok');
      if (err) err.hidden = true;
      busy = true; form.setAttribute('aria-busy', 'true');
      form.querySelectorAll('button[type=submit]').forEach(function (b) { b.disabled = true; b.setAttribute('data-label', b.textContent); b.textContent = T.sending; });

      send(payload).then(function () {
        (window.dataLayer = window.dataLayer || []).push({
          event: 'dd_devis', contact_channel: via, event_type: v('type'), budget: v('budget'), source: v('source'),
          porte: payload.porte || '', defi: payload.defi ? 'oui' : 'non'
        });
        sset('dd_merci', '1');
        if (ok) { ok.textContent = T.ok; ok.hidden = false; }
        var base = en ? '/en/thank-you.html' : '/merci.html';
        setTimeout(function () { location.href = base + '?from=' + encodeURIComponent(location.pathname); }, 300);
      }).catch(function () {
        (window.dataLayer = window.dataLayer || []).push({ event: 'dd_devis_erreur', contact_channel: via });
        busy = false; form.removeAttribute('aria-busy');
        form.querySelectorAll('button[type=submit]').forEach(function (b) { b.disabled = false; b.textContent = b.getAttribute('data-label') || b.textContent; });
        /* Repli : deux vrais boutons avec le message prérempli, la demande n'est jamais perdue */
        if (err) {
          err.textContent = '';
          var t = document.createElement('span'); t.textContent = T.fail;
          var box = document.createElement('span'); box.className = 'devis__err-btns';
          var a1 = document.createElement('a'), a2 = document.createElement('a');
          a1.href = waUrl; a1.target = '_blank'; a1.rel = 'noopener'; a1.textContent = T.wa; a1.className = 'hero__cta-primary';
          a2.href = mailUrl; a2.textContent = T.mail; a2.className = 'hero__cta-secondary';
          box.appendChild(a1); box.appendChild(a2);
          err.appendChild(t); err.appendChild(box);
          err.hidden = false;
          err.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      });
    });
  }

  /* Bouton « Devis » toujours visible sur mobile (bas d'écran, à gauche du bouton WhatsApp) */
  function initSticky() {
    if (document.querySelector('.dd-sticky-devis')) return;
    var path = location.pathname, en = document.documentElement.lang === 'en';
    var href = document.getElementById('contact') ? '#contact'
      : (path.indexOf('/blog/en/') !== -1 ? '../../en/#contact' : (path.indexOf('/blog/') !== -1 ? '../#contact' : (en ? './#contact' : './#contact')));
    var a = document.createElement('a');
    a.className = 'dd-sticky-devis'; a.href = href;
    a.textContent = en ? 'Get a quote' : 'Demander un devis';
    var st = document.createElement('style');
    st.textContent = '.dd-sticky-devis{display:none}@media(max-width:768px){.dd-sticky-devis{display:flex;align-items:center;justify-content:center;position:fixed;left:16px;right:84px;bottom:calc(16px + env(safe-area-inset-bottom,0px));height:52px;z-index:900;background:#0A0A0A;color:#fff;border:1px solid #fff;font:700 12px/1 Inter,Helvetica,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.25)}.dd-sticky-devis.dd-hide{opacity:0;pointer-events:none}}';
    // Repère propre au bouton (nom distinct de celui des boutons flottants) pour les lecteurs d'écran
    var box = document.createElement('div');
    box.setAttribute('role', 'complementary'); box.setAttribute('aria-label', en ? 'Quote request' : 'Demande de devis');
    box.appendChild(a);
    document.head.appendChild(st); document.body.appendChild(box);
    var wa = document.querySelector('.whatsapp-float');
    function place() {
      if (!wa || innerWidth > 768) return;
      var r = wa.getBoundingClientRect();
      if (r.width) { a.style.right = (innerWidth - r.left + 12) + 'px'; a.style.bottom = (innerHeight - r.bottom) + 'px'; a.style.height = r.height + 'px'; }
    }
    place(); addEventListener('resize', place); setTimeout(place, 800);
    a.addEventListener('click', function () { track('sticky_devis'); });
    var c = document.getElementById('contact');
    if (c && 'IntersectionObserver' in window) new IntersectionObserver(function (e) { a.classList.toggle('dd-hide', e[0].isIntersecting); }).observe(c);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSticky);
  else initSticky();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initForm);
  else initForm();
})();
