/* Rétroplanning daté (FR et EN). Tout se calcule dans le navigateur : rien n'est envoyé.
   Étapes : ressources/retroplanning-evenement.pdf (38 étapes), adaptées par type d'après nos pages publiées
   (lancement de produit, inauguration, voyage de presse). */
(function () {
  'use strict';
  var root = document.getElementById('outil');
  if (!root) return;
  var lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'fr';
  var KEY = 'dd-retroplanning-v1';

  /* ---------- Textes ---------- */
  var T = {
    fr: {
      days: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
      months: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
      types: { lancement: 'Lancement de produit', soiree: 'Soirée d’entreprise', seminaire: 'Séminaire avec nuits', inauguration: 'Inauguration', presse: 'Voyage de presse' },
      phases: ['Cadrer', 'Construire', 'Affiner', 'Verrouiller', 'Clôturer'],
      now: 'À faire tout de suite',
      nowNote: 'La date prévue pour ces étapes est passée. Cochez ce qui est fait, puis avancez dans l’ordre.',
      past: 'Cette date est déjà passée. Choisissez une date à venir.',
      far: 'Choisissez une date dans les cinq prochaines années.',
      ret: 'Retour',
      steps: function (n) { return n + ' étapes datées'; },
      summary: function (n, type, date) { return n + ' étapes datées : ' + type.toLowerCase() + ', ' + date + '.'; },
      close: function (d, n) {
        var when = d === 0 ? 'C’est aujourd’hui.' : d === 1 ? 'C’est demain.' : 'C’est dans ' + d + ' jours.';
        return when + ' ' + (n === 1 ? 'Une étape est à faire' : n + ' étapes sont à faire') + ' tout de suite : elles sont en tête de liste. Commencez par la date, le lieu et les prestataires clés.';
      },
      abroad: 'À l’étranger, partez plutôt de J-120 à J-180 : commencez ces étapes plus tôt.',
      done: function (a, b) { return a + (a > 1 ? ' étapes cochées sur ' : ' étape cochée sur ') + b; },
      noStore: 'Votre navigateur bloque l’enregistrement : les cases seront effacées si vous fermez la page.',
      icsName: 'retroplanning-',
      icsNow: 'À faire tout de suite : ',
      who: 'Qui : ',
      planned: 'Repère : ',
      title: function (type, date) { return 'Rétroplanning · ' + type + ' · ' + date; }
    },
    en: {
      days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      types: { lancement: 'Product launch', soiree: 'Company party', seminaire: 'Offsite with overnight stay', inauguration: 'Opening event', presse: 'Press trip' },
      phases: ['Frame it', 'Build it', 'Refine it', 'Lock it', 'Wrap it up'],
      now: 'To do right away',
      nowNote: 'The planned date for these steps has passed. Tick what is done, then work down the list.',
      past: 'That date has already passed. Choose a date still to come.',
      far: 'Choose a date within the next five years.',
      ret: 'Return',
      steps: function (n) { return n + ' dated steps'; },
      summary: function (n, type, date) { return n + ' dated steps: ' + type.toLowerCase() + ', ' + date + '.'; },
      close: function (d, n) {
        var when = d === 0 ? 'It is today.' : d === 1 ? 'It is tomorrow.' : 'It is ' + d + ' days away.';
        return when + ' ' + (n === 1 ? 'One step is' : n + ' steps are') + ' to do right away: they are at the top of the list. Start with the date, the venue and the key suppliers.';
      },
      abroad: 'Abroad, start earlier, from D-120 to D-180: begin these steps sooner.',
      done: function (a, b) { return a + ' of ' + b + ' steps ticked'; },
      noStore: 'Your browser is blocking storage: your ticks will be lost if you close the page.',
      icsName: 'event-timeline-',
      icsNow: 'Do right away: ',
      who: 'Who: ',
      planned: 'Marker: ',
      title: function (type, date) { return 'Event timeline · ' + type + ' · ' + date; }
    }
  }[lang];
  var D = lang === 'en' ? 'D' : 'J';

  var WHO = {
    od: ['Organisateur, décideur', 'Organiser, decision-maker'],
    df: ['Décideur, finance', 'Decision-maker, finance'],
    oa: ['Organisateur, agence', 'Organiser, agency'],
    d: ['Décideur', 'Decision-maker'],
    o: ['Organisateur', 'Organiser'],
    c: ['Communication', 'Communications'],
    ol: ['Organisateur, lieu', 'Organiser, venue'],
    cp: ['Communication, prestataires', 'Communications, suppliers'],
    fo: ['Finance, organisateur', 'Finance, organiser'],
    ot: ['Organisateur, traiteur', 'Organiser, caterer'],
    p: ['Prestataires', 'Suppliers'],
    pl: ['Prestataires, lieu', 'Suppliers, venue'],
    dc: ['Décideur, communication', 'Decision-maker, communications'],
    pr: ['Prestataires, régie', 'Suppliers, site manager'],
    r: ['Responsable sur place', 'On-site lead'],
    of: ['Organisateur, finance', 'Organiser, finance']
  };

  /* Les 38 étapes du PDF : [id, temps, jours avant ou après, qui, français, anglais] */
  var BASE = [
    ['objectif', 0, -90, 'od', 'Écrire l’objectif, le message et le public de l’événement', 'Write the goal, the message and the audience of the event'],
    ['date', 0, -90, 'od', 'Fixer la date, une date de repli et le nombre d’invités visé', 'Set the date, a fallback date and the target guest numbers'],
    ['budget', 0, -85, 'df', 'Valider le budget total et sa répartition poste par poste', 'Approve the overall budget and how it is split across items'],
    ['fil', 0, -80, 'oa', 'Définir le fil rouge de l’événement : une idée, de l’annonce au lendemain', 'Define the event’s main idea, from the announcement to the day after'],
    ['visites', 0, -75, 'oa', 'Visiter les lieux présélectionnés et demander les dossiers de sécurité', 'Visit the shortlisted venues and ask for their safety files'],
    ['lieu', 0, -70, 'd', 'Choisir et réserver le lieu (option puis confirmation écrite)', 'Choose and book the venue (put it on hold, then confirm in writing)'],
    ['autorisations', 0, -65, 'ol', 'Déposer les demandes d’autorisation (mairie, préfecture) si la soirée touche l’espace public. À Paris : au moins deux mois avant', 'Apply for permits (town hall, police authority) if the event uses public space. In Paris: at least two months ahead'],
    ['devis', 0, -65, 'oa', 'Demander les devis : traiteur, technique, son et lumière, animation', 'Request quotes: catering, equipment, sound and lighting, entertainment'],
    ['bloquer', 0, -60, 'o', 'Bloquer les dates auprès des prestataires clés', 'Hold the dates with key suppliers'],
    ['std', 1, -60, 'c', 'Annoncer la date aux invités (save the date)', 'Announce the date to guests (save the date)'],
    ['signer', 1, -55, 'd', 'Valider les prestataires et signer les devis', 'Confirm suppliers and sign the quotes'],
    ['deroule', 1, -50, 'oa', 'Écrire le déroulé : accueil, temps forts, discours, clôture', 'Write the running order: welcome, highlights, speeches, close'],
    ['supports', 1, -45, 'cp', 'Commander la création des supports : signalétique, invitation, livret, décor', 'Commission the materials: signage, invitation, booklet, décor'],
    ['assurance', 1, -45, 'fo', 'Vérifier les assurances (la vôtre, celles des prestataires) et qui demande l’autorisation à la Sacem pour la musique', 'Check insurance (yours and the suppliers’) and who applies for the music licence from Sacem, the French rights body'],
    ['invitation', 1, -40, 'c', 'Envoyer l’invitation complète avec l’ouverture des inscriptions', 'Send the full invitation and open registration'],
    ['regimes', 1, -40, 'o', 'Demander à l’inscription les régimes, les allergies, les besoins d’accessibilité et l’accord pour les photos', 'Ask for dietary needs, allergies, access needs and photo consent at registration'],
    ['menu', 1, -35, 'ot', 'Choisir le menu et la carte sans alcool avec le traiteur', 'Choose the food and the alcohol-free drinks menu with the caterer'],
    ['textes', 1, -30, 'd', 'Faire valider tous les textes et visuels par le décideur', 'Have all copy and visuals approved by the decision-maker'],
    ['production', 2, -28, 'p', 'Envoyer les supports en production (impression, fabrication)', 'Send materials to print and production'],
    ['relance', 2, -25, 'o', 'Faire un premier point sur les inscriptions et relancer ceux qui n’ont pas répondu', 'Check registrations and chase non-responders'],
    ['plan', 2, -21, 'ol', 'Valider le plan de salle, le plan de circulation et le parcours accessible', 'Approve the seating plan, guest flow and the step-free route'],
    ['technique', 2, -21, 'pl', 'Valider la technique : plan de la salle équipée, liste du matériel, horaires d’installation', 'Approve sound and lighting: floor plan, equipment list, set-up times'],
    ['discours', 2, -18, 'dc', 'Préparer les discours, les vidéos et les présentations', 'Prepare speeches, videos and presentations'],
    ['cloture', 2, -14, 'o', 'Fermer les inscriptions et fixer le nombre définitif d’invités', 'Close registration and lock the final guest numbers'],
    ['couverts', 2, -14, 'o', 'Transmettre au traiteur le nombre de couverts, les régimes et les allergies', 'Give the caterer the final number of meals, dietary needs and allergies'],
    ['planb', 2, -10, 'oa', 'Envoyer le plan B écrit : météo, retard, prestataire absent', 'Circulate the written plan B: weather, delay, absent supplier'],
    ['rappel', 2, -7, 'c', 'Envoyer le rappel pratique aux invités : accès, horaires, tenue, retours', 'Send guests a reminder: access, times, dress code, getting home'],
    ['feuille', 3, -7, 'oa', 'Diffuser la feuille de route minute par minute à tous', 'Share the minute-by-minute run sheet with everyone'],
    ['horaires', 3, -3, 'o', 'Confirmer les horaires d’arrivée de chaque prestataire', 'Confirm each supplier’s arrival time'],
    ['brief', 3, -2, 'o', 'Briefer l’équipe d’accueil et les équipes sur place', 'Brief the welcome team and the on-site teams'],
    ['montage', 3, -1, 'pr', 'Réaliser l’installation et la répétition technique', 'Carry out the set-up and the technical rehearsal'],
    ['point', 3, 0, 'r', 'Faire le point avec les prestataires à l’arrivée, puis à mi-soirée', 'Check in with suppliers on arrival, then again mid-evening'],
    ['photos', 3, 0, 'r', 'Photographier l’événement et noter les imprévus pour le bilan', 'Photograph the event and note any hiccups for the debrief'],
    ['restituer', 4, 1, 'ol', 'Rendre le lieu et signer l’état des lieux', 'Hand the venue back and sign the condition report'],
    ['merci', 4, 1, 'dc', 'Remercier les invités et les équipes', 'Thank the guests and the teams'],
    ['partager', 4, 3, 'c', 'Partager les photos, avec l’accord des personnes qu’on y reconnaît', 'Share the photos, with consent from anyone who can be recognised'],
    ['questionnaire', 4, 5, 'o', 'Envoyer un court questionnaire de retour aux invités', 'Send guests a short feedback questionnaire'],
    ['bilan', 4, 7, 'of', 'Réunir les factures, régler les prestataires et faire le bilan', 'Gather the invoices, pay suppliers and run the debrief']
  ];

  /* Ce qui change selon le type : 0 = étape retirée ; sinon {o: jours, t: temps, w: qui, f, e} */
  var TYPES = {
    soiree: {},
    lancement: {
      objectif: { f: 'Écrire le brief : le produit, la cible, le message, la date de mise en vente et l’embargo', e: 'Write the brief: the product, the audience, the message, the on-sale date and the embargo' },
      date: { f: 'Fixer la date du lancement et le nombre d’invités visé', e: 'Set the launch date and the target guest numbers' },
      devis: { f: 'Demander les devis : traiteur, technique, scénographie, photo et vidéo', e: 'Request quotes: catering, technical, set design, photo and video' },
      std: { o: -49, f: 'Envoyer le save the date aux journalistes et aux invités, sans dévoiler le produit', e: 'Send the save the date to journalists and guests, without revealing the product' },
      deroule: { f: 'Écrire le déroulé et les étapes du reveal', e: 'Write the running order and the steps of the reveal' },
      supports: { f: 'Commander les supports : signalétique, décor, kit presse, cadeaux', e: 'Commission the materials: signage, décor, press kit, gifts' },
      invitation: { o: -45, f: 'Envoyer les invitations, à 20 à 30 % de personnes en plus du nombre visé', e: 'Send the invitations, to 20 to 30% more people than your target numbers' },
      regimes: { o: -45 },
      technique: { o: -30, t: 1, f: 'Faire la visite technique sur place : plan d’implantation, fiche technique, planning d’installation', e: 'Hold the technical site visit: layout plan, technical sheet, set-up schedule' },
      discours: { f: 'Préparer les prises de parole, les vidéos et les présentations', e: 'Prepare and rehearse speeches, videos and presentations' },
      cloture: { o: -7, f: 'Clôturer les inscriptions et arrêter la liste finale', e: 'Close registration and settle the final list' },
      couverts: { o: -7, f: 'Transmettre au traiteur les chiffres définitifs, les régimes et les allergies', e: 'Give the caterer the final numbers, dietary needs and allergies' },
      planb: { f: 'Envoyer le plan B écrit : météo, technique, prestataire absent', e: 'Circulate the written plan B: weather, technical fault, absent supplier' },
      montage: { f: 'Réaliser l’installation, le test son et lumière et la répétition du reveal', e: 'Set up, test sound and lighting and rehearse the reveal' },
      point: { f: 'Faire le point avec les prestataires à l’arrivée, puis avant le reveal', e: 'Check in with suppliers on arrival, then again before the reveal' },
      partager: { f: 'Partager les photos et envoyer le kit presse aux absents', e: 'Share the photos and send the press kit to those who could not come' }
    },
    seminaire: {
      visites: { f: 'Repérer les lieux avec hébergement et demander les dossiers de sécurité', e: 'Shortlist venues with bedrooms and ask for their safety files' },
      lieu: { f: 'Choisir et réserver le lieu et les chambres (option puis confirmation écrite)', e: 'Choose and book the venue and rooms (option, then written confirmation)' },
      devis: { f: 'Demander les devis : transport, restauration, technique, activités', e: 'Request quotes: travel, catering, technical, activities' },
      std: { f: 'Annoncer les dates aux participants (save the date)', e: 'Announce the dates to participants (save the date)' },
      deroule: { f: 'Écrire le programme jour par jour : travail, repas, temps libre', e: 'Write the day-by-day programme: work, meals, free time' },
      autorisations: { o: -50, t: 1, f: 'Vérifier les passeports et les autorisations nécessaires', e: 'Check passports and any permits needed' },
      supports: { f: 'Commander les supports : signalétique, invitation, livret du séjour', e: 'Commission the materials: signage, invitation, trip booklet' },
      invitation: { f: 'Envoyer l’invitation avec le programme et l’ouverture des inscriptions', e: 'Send the invitation with the programme and open registration' },
      plan: { f: 'Valider le plan des chambres, les salles et le parcours accessible', e: 'Approve the rooming plan, the meeting rooms and the accessible route' },
      cloture: { f: 'Clôturer les inscriptions et figer la liste des chambres', e: 'Close registration and lock the rooming list' },
      couverts: { f: 'Transmettre au lieu la liste des chambres, les couverts, les régimes et les allergies', e: 'Give the venue the rooming list, cover count, dietary needs and allergies' },
      planb: { f: 'Envoyer le plan B écrit : météo, transport retardé, prestataire absent', e: 'Circulate the written plan B: weather, delayed transport, absent supplier' },
      rappel: { f: 'Envoyer le rappel pratique : rendez-vous, horaires, tenue, papiers à emporter', e: 'Send the practical reminder: meeting point, times, dress code, documents to bring' },
      horaires: { f: 'Confirmer les horaires de chaque prestataire et des transports', e: 'Confirm the times of every supplier and transfer' },
      point: { f: 'Faire le point avec le lieu et les prestataires à l’arrivée, puis chaque soir', e: 'Check in with the venue and suppliers on arrival, then every evening' }
    },
    inauguration: {
      visites: { f: 'Faire le tour du lieu et demander son effectif maximal', e: 'Walk through the premises and ask for their maximum capacity' },
      lieu: { w: 'ol', f: 'Obtenir l’accord écrit du propriétaire et vérifier les règles de l’immeuble', e: 'Get the landlord’s written agreement and check the building rules' },
      autorisations: { o: -70, t: 0, f: 'Si la soirée touche l’espace public, déposer la demande à la Ville (à Paris, au moins deux mois avant)', e: 'If the event spills onto public space, apply to the city (in Paris, at least two months ahead)' },
      supports: { f: 'Commander les supports : signalétique, invitation, décor', e: 'Commission the materials: signage, invitation, décor' },
      invitation: { o: -30, f: 'Envoyer les invitations, avec un créneau pour chaque groupe d’invités', e: 'Send the invitations, with a time slot for each guest group' },
      regimes: { o: -30 },
      textes: { f: 'Valider le décor, la signalétique, les textes et l’autorisation de diffuser de la musique', e: 'Sign off décor, signage, copy and the licence to play music' },
      relance: { o: -15, f: 'Relancer les invités et prévenir l’immeuble et les commerçants de la rue', e: 'Chase replies and warn the building and neighbouring shops' },
      plan: { f: 'Valider le plan de circulation et le parcours accessible', e: 'Approve the circulation plan and the accessible route' },
      discours: { o: -15, f: 'Préparer le mot de la direction et le dossier de presse', e: 'Prepare the leadership’s speech and the press pack' },
      cloture: { o: -7, f: 'Compter les réponses par créneau', e: 'Count the replies for each time slot' },
      couverts: { o: -7, f: 'Donner les quantités, les régimes et les allergies au traiteur', e: 'Give the caterer quantities, dietary needs and allergies' },
      restituer: { f: 'Remettre le lieu en ordre pour la réouverture et noter les dégâts éventuels', e: 'Put the premises back in order for reopening and note any damage' },
      partager: { o: 1, f: 'Envoyer les photos à la presse et aux absents', e: 'Send the photos to the press and to those who could not come' },
      bilan: { f: 'Remercier, compter les visites et les publications, régler les factures et faire le bilan', e: 'Say thank you, count visits and posts, settle invoices and run the debrief' }
    },
    presse: {
      objectif: { f: 'Écrire l’angle en une phrase, les messages et les rubriques visées', e: 'Write the angle in one sentence, the key messages and the press beats you want' },
      date: { f: 'Fixer les dates, une date de repli et le nombre de journalistes', e: 'Set the dates, a fallback date and the number of journalists' },
      visites: { f: 'Repérer les hôtels et les lieux de visite', e: 'Shortlist hotels and places to visit' },
      lieu: { f: 'Choisir la destination et réserver les hébergements (option puis confirmation écrite)', e: 'Choose the destination and book the rooms (option, then written confirmation)' },
      devis: { f: 'Demander les devis : agence de voyages immatriculée, transferts, repas, visites', e: 'Request quotes: licensed travel agency, transfers, meals, visits' },
      std: 0,
      invitation: { o: -63, f: 'Envoyer l’invitation personnelle à chaque journaliste', e: 'Send each journalist a personal invitation' },
      deroule: { f: 'Écrire le programme jour par jour, avec du temps libre', e: 'Write the day-by-day programme, with free time' },
      autorisations: { o: -50, t: 1, f: 'Demander les autorisations de prise de vue et vérifier les passeports', e: 'Apply for filming permits and check passports' },
      supports: { f: 'Préparer le kit média : textes, photos, logos, vidéos, contacts', e: 'Prepare the media kit: copy, photos, logos, videos, contacts' },
      regimes: { o: -45, f: 'Confirmer les présences : noms exacts pour les billets, régimes et allergies', e: 'Confirm who is coming: exact names for tickets, dietary needs and allergies' },
      relance: { o: -49, t: 1, f: 'Relancer les journalistes sans réponse', e: 'Follow up with journalists who have not replied' },
      plan: { f: 'Envoyer le programme et arrêter la liste des chambres', e: 'Send the programme and settle the rooming list' },
      technique: 0,
      discours: { f: 'Préparer les entretiens et la fiche de faits vérifiés', e: 'Prepare the interviews and a checked fact sheet' },
      cloture: { f: 'Arrêter la liste définitive des journalistes et les billets', e: 'Lock the final list of journalists and tickets' },
      couverts: { f: 'Transmettre aux hôtels et restaurants les couverts, les régimes et les allergies', e: 'Give hotels and restaurants the cover count, dietary needs and allergies' },
      planb: { f: 'Envoyer le plan B écrit : météo, vol annulé, prestataire absent', e: 'Circulate the written plan B: weather, cancelled flight, absent supplier' },
      rappel: { f: 'Envoyer le rappel pratique aux journalistes : rendez-vous, horaires, passeport, tenue', e: 'Send journalists the practical reminder: meeting point, times, passport, dress code' },
      horaires: { f: 'Confirmer les horaires de chaque prestataire et des transferts', e: 'Confirm the times of every supplier and transfer' },
      montage: { w: 'o', f: 'Vérifier les chambres, les transferts et le kit média', e: 'Check the rooms, the transfers and the media kit' },
      point: { f: 'Accueillir les journalistes et faire le point avec les prestataires chaque jour', e: 'Welcome the journalists and check in with suppliers every day' },
      photos: { f: 'Photographier le voyage et noter les demandes en attente', e: 'Photograph the trip and note any open requests' },
      merci: { f: 'Envoyer à chacun un mot court, les images et les réponses en attente', e: 'Send everyone a short note, the images and any outstanding answers' },
      restituer: 0,
      partager: 0,
      questionnaire: { f: 'Envoyer un court questionnaire de retour aux participants', e: 'Send participants a short feedback questionnaire' },
      bilan: { f: 'Régler les prestataires, faire le bilan et suivre les parutions (jusqu’à 3 mois)', e: 'Pay suppliers, run the debrief and track coverage (for up to 3 months)' }
    }
  };
  var NIGHTS = { seminaire: true, presse: true };

  /* ---------- Dates locales (toujours à midi : ni fuseau ni heure d'été) ---------- */
  function mk(y, m, d) { var x = new Date(2000, 0, 1, 12, 0, 0, 0); x.setFullYear(y, m, d); return x; }
  function add(d, n) { return mk(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!m) return null;
    var d = mk(+m[1], +m[2] - 1, +m[3]);
    return iso(d) === v ? d : null;
  }
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
      f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7,
      m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return mk(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  }
  var cache = {};
  function holidays(y) {
    if (cache[y]) return cache[y];
    var p = easter(y), s = {};
    [mk(y, 0, 1), add(p, 1), mk(y, 4, 1), mk(y, 4, 8), add(p, 39), add(p, 50), mk(y, 6, 14), mk(y, 7, 15), mk(y, 10, 1), mk(y, 10, 11), mk(y, 11, 25)]
      .forEach(function (d) { s[ymd(d)] = 1; });
    return (cache[y] = s);
  }
  function off(d) { var w = d.getDay(); return w === 0 || w === 6 || !!holidays(d.getFullYear())[ymd(d)]; }
  function workday(d, dir) { while (off(d)) d = add(d, dir); return d; }
  function long(d, year) {
    var n = d.getDate(), num = lang === 'fr' && n === 1 ? '1er' : String(n);
    return T.days[d.getDay()] + ' ' + num + ' ' + T.months[d.getMonth()] + (year ? ' ' + d.getFullYear() : '');
  }
  function today() { var n = new Date(); return mk(n.getFullYear(), n.getMonth(), n.getDate()); }

  function build(type, date, nights) {
    var changes = TYPES[type], back = add(date, NIGHTS[type] ? nights : 0), now = today(), out = [];
    BASE.forEach(function (b, i) {
      var c = changes[b[0]];
      if (c === 0) return;
      c = c || {};
      var o = c.o !== undefined ? c.o : b[2], t = c.t !== undefined ? c.t : b[1], d;
      /* Le jour J et le montage de la veille ne bougent pas. Avant : jour ouvré précédent. Après : jour ouvré suivant. */
      if (o === 0) d = date;
      else if (o === -1) d = add(date, -1);
      else if (o < 0) d = workday(add(date, o), -1);
      else d = workday(add(back, o), 1);
      var tag = o === 0 ? D : o < 0 ? D + '-' + (-o) : (NIGHTS[type] ? T.ret + ' +' : D + '+') + o;
      out.push({
        id: b[0], n: i, t: t, o: o, date: d, tag: tag, late: o <= 0 && d < now,
        task: lang === 'en' ? (c.e || b[5]) : (c.f || b[4]),
        who: WHO[c.w || b[3]][lang === 'en' ? 1 : 0]
      });
    });
    return out.sort(function (a, b) { return a.t - b.t || a.o - b.o || a.n - b.n; });
  }

  /* ---------- Mémoire du navigateur, avec repli ---------- */
  var state = { date: '', type: 'soiree', nights: 1, done: {} }, stored = true;
  try {
    localStorage.setItem(KEY + '-t', '1');
    localStorage.removeItem(KEY + '-t');
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') {
      if (parse(saved.date)) state.date = saved.date;
      if (TYPES.hasOwnProperty(saved.type)) state.type = saved.type;
      if (saved.nights >= 1 && saved.nights <= 5) state.nights = +saved.nights;
      if (saved.done && typeof saved.done === 'object') state.done = saved.done;
    }
  } catch (e) { stored = false; }
  function save() { if (!stored) return; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { stored = false; } }
  function ticks() { return state.done[state.type] || (state.done[state.type] = {}); }

  /* ---------- Fichier agenda (.ics) ---------- */
  function esc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function fold(line) {
    var out = '', len = 0;
    Array.from(line).forEach(function (ch) {
      var cp = ch.codePointAt(0), size = cp < 128 ? 1 : cp < 2048 ? 2 : cp < 65536 ? 3 : 4;
      if (len + size > 75) { out += '\r\n '; len = 1; }
      out += ch; len += size;
    });
    return out;
  }
  function ics(steps) {
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Agence Dare-Dare//Retroplanning//' + lang.toUpperCase(), 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    var now = today(), todo = steps.filter(function (s) { return !ticks()[s.id]; });
    (todo.length ? todo : steps).forEach(function (s) {
      var d = s.late ? now : s.date;
      L.push('BEGIN:VEVENT',
        'UID:' + state.type + '-' + state.date + '-' + s.id + '-' + lang + '@agence-dare-dare.fr',
        'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + ymd(d),
        'DTEND;VALUE=DATE:' + ymd(add(d, 1)),
        'SUMMARY:' + esc((s.late ? T.icsNow : '') + s.task),
        'DESCRIPTION:' + esc(T.who + s.who + '\n' + T.planned + s.tag + ' · ' + T.types[state.type]),
        'TRANSP:TRANSPARENT',
        'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }

  /* ---------- Affichage ---------- */
  function $(s) { return root.querySelector(s); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = nb(text); return e; }
  /* Espaces insécables françaises à l'écran */
  function nb(t) { return lang === 'fr' ? String(t).replace(/ ([:?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : t; }
  var inDate = $('#rp-date'), inType = $('#rp-type'), inNights = $('#rp-nights'), nightsBox = $('.rp__nights'),
    status = $('.rp__status'), note = $('.rp__note'), result = $('.rp__result'), list = $('.rp__list'),
    count = $('.rp__count'), head = $('.rp__title'), current = [];

  function progress() {
    var t = ticks();
    count.textContent = T.done(current.filter(function (s) { return t[s.id]; }).length, current.length);
  }
  function group(title, range, steps, event) {
    var sec = el('section', 'rp__group'), h = el('h3', 'rp__phase', title);
    if (range) { h.appendChild(document.createTextNode(' ')); h.appendChild(el('span', 'rp__range', range)); }
    sec.appendChild(h);
    var ul = el('ul', 'rp__steps');
    steps.forEach(function (s) {
      var li = el('li', 'rp__step'), lab = el('label'), box = el('input'), txt = el('span', 'rp__txt');
      box.type = 'checkbox';
      box.checked = !!ticks()[s.id];
      box.setAttribute('data-id', s.id);
      var time = el('time', 'rp__when', long(s.date, s.date.getFullYear() !== event.getFullYear()));
      time.setAttribute('datetime', iso(s.date));
      txt.appendChild(time);
      txt.appendChild(el('span', 'rp__task', s.task));
      txt.appendChild(el('span', 'rp__meta', s.tag + ' · ' + s.who));
      lab.appendChild(box);
      lab.appendChild(txt);
      li.appendChild(lab);
      ul.appendChild(li);
    });
    sec.appendChild(ul);
    return sec;
  }
  function say(msg) { msg = nb(msg);
    if (status.textContent !== msg) status.textContent = msg; }
  function clear(msg) {
    current = [];
    list.textContent = '';
    result.hidden = true;
    document.body.classList.remove('rp-ready');
    say(msg || '');
  }
  function render() {
    state.type = TYPES.hasOwnProperty(inType.value) ? inType.value : 'soiree';
    state.nights = +inNights.value || 1;
    nightsBox.hidden = !NIGHTS[state.type];
    var date = parse(inDate.value), now = today();
    state.date = date ? inDate.value : '';
    save();
    if (!date || date.getFullYear() < 2000) return clear('');
    if (date < now) return clear(T.past);
    if (date > mk(now.getFullYear() + 5, now.getMonth(), now.getDate())) return clear(T.far);
    current = build(state.type, date, state.nights);
    list.textContent = '';
    var late = current.filter(function (s) { return s.late; });
    var days = Math.round((date - now) / 864e5);
    var msgs = [];
    if (late.length) msgs.push(T.close(days, late.length));
    if (NIGHTS[state.type]) msgs.push(T.abroad);
    if (!stored) msgs.push(T.noStore);
    note.textContent = nb(msgs.join(' '));
    note.hidden = !msgs.length;
    if (late.length) {
      var g = group(T.now, '', late, date);
      g.classList.add('rp__group--now');
      g.insertBefore(el('p', 'rp__hint', T.nowNote), g.lastChild);
      list.appendChild(g);
    }
    T.phases.forEach(function (name, i) {
      var steps = current.filter(function (s) { return s.t === i && !s.late; });
      if (!steps.length) return;
      var ds = steps.map(function (s) { return s.date; }).sort(function (a, b) { return a - b; });
      var a = ds[0], b = ds[ds.length - 1];
      var range = +a === +b ? long(a, true) : (lang === 'fr' ? 'du ' : 'from ') + long(a, a.getFullYear() !== b.getFullYear()) + (lang === 'fr' ? ' au ' : ' to ') + long(b, true);
      list.appendChild(group(name, range, steps, date));
    });
    head.textContent = nb(T.title(T.types[state.type], long(date, true)));
    result.hidden = false;
    document.body.classList.add('rp-ready');
    progress();
    say(T.summary(current.length, T.types[state.type], long(date, true)));
  }

  list.addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-id');
    if (!id) return;
    if (e.target.checked) ticks()[id] = 1; else delete ticks()[id];
    save();
    progress();
    if (!stored) { note.textContent = T.noStore; note.hidden = false; }
  });
  $('.rp__ics').addEventListener('click', function () {
    if (!current.length) return;
    var url = URL.createObjectURL(new Blob([ics(current)], { type: 'text/calendar;charset=utf-8' }));
    var a = el('a');
    a.href = url;
    a.download = T.icsName + state.date + '.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  });
  $('.rp__print').addEventListener('click', function () { window.print(); });

  var now0 = today();
  inDate.min = iso(now0);
  inDate.max = iso(mk(now0.getFullYear() + 5, now0.getMonth(), now0.getDate()));
  inDate.value = state.date;
  inType.value = state.type;
  inNights.value = String(state.nights);
  inDate.addEventListener('input', render);
  inDate.addEventListener('change', render);
  inType.addEventListener('change', render);
  inNights.addEventListener('change', render);
  Array.prototype.forEach.call(document.querySelectorAll('.rp-js'), function (x) { x.hidden = false; });
  var pdf = document.querySelector('.article__answer .kit-hero-cta:not(.rp-js)');
  if (pdf) pdf.classList.add('rp-second');
  root.hidden = false;
  render();
  if (location.hash === '#outil') root.scrollIntoView();
})();
