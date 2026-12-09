/* Biljap Soft – mode application.
   - Le site reste une page web normale pour qui arrive par le code QR : aucune demande d'installation.
   - À partir de la 2e visite (client habitué), une petite astuce propose d'ajouter le menu à l'écran d'accueil.
   - Une fois ajouté, le menu s'ouvre en plein écran, sans barre d'adresse (réglé dans manifest.webmanifest). */
(function () {
  'use strict';
  var DELAI_AFFICHAGE = 6000;                       // l'astuce attend 6 secondes
  var DUREE_MASQUE = 30 * 24 * 3600 * 1000;         // après « Plus tard », elle revient dans 30 jours
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
             set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  if (standalone) {                                 // déjà installé : on ne propose rien
    document.documentElement.classList.add('app-mode');
    var s = document.createElement('style');
    s.textContent = 'html.app-mode body{padding-bottom:env(safe-area-inset-bottom)}';
    document.head.appendChild(s);
    return;
  }

  /* Compte une visite par session : l'astuce ne s'adresse qu'aux habitués */
  var visites = parseInt(ls.get('bc_visites') || '0', 10);
  try { if (!sessionStorage.getItem('bc_vue')) { sessionStorage.setItem('bc_vue', '1'); visites += 1; ls.set('bc_visites', String(visites)); } } catch (e) {}
  var masque = parseInt(ls.get('bc_astuce_masquee') || '0', 10);
  if (visites < 2 || (masque && Date.now() - masque < DUREE_MASQUE)) return;

  var evenement = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); evenement = e; });

  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  setTimeout(function () {
    if (!evenement && !ios) return;                 // navigateur qui ne permet pas l'installation : rien à proposer
    var css = document.createElement('style');
    css.textContent =
      '.bc-astuce{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:9999;max-width:520px;margin:0 auto;display:flex;gap:12px;align-items:center;padding:14px 14px 14px 16px;background:#0b0b0b;color:#fff;border:2px solid #f2b705;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.45);font:600 15px/1.4 system-ui,sans-serif}' +
      '.bc-astuce p{margin:0;flex:1}.bc-astuce b{color:#f2b705}' +
      '.bc-astuce button{min-height:44px;border:0;border-radius:12px;font:800 15px system-ui,sans-serif;cursor:pointer}' +
      '.bc-astuce .oui{padding:0 16px;background:#f2b705;color:#0b0b0b}.bc-astuce .non{min-width:44px;background:transparent;color:#fff;font-size:22px}';
    document.head.appendChild(css);
    var boite = document.createElement('div');
    boite.className = 'bc-astuce';
    boite.setAttribute('role', 'dialog');
    boite.setAttribute('aria-label', 'Ajouter le menu à l’écran d’accueil');
    boite.innerHTML = ios
      ? '<p><b>Retrouvez le site plus vite.</b> Touchez <b>Partager</b>, puis <b>Sur l’écran d’accueil</b>.</p><button type="button" class="non" aria-label="Fermer">×</button>'
      : '<p><b>Retrouvez le site plus vite</b> en l’ajoutant à votre écran d’accueil.</p><button type="button" class="oui">Ajouter</button><button type="button" class="non" aria-label="Plus tard">×</button>';
    document.body.appendChild(boite);
    function fermer() { ls.set('bc_astuce_masquee', String(Date.now())); boite.remove(); }
    boite.querySelector('.non').addEventListener('click', fermer);
    var oui = boite.querySelector('.oui');
    if (oui) oui.addEventListener('click', function () {
      if (!evenement) return fermer();
      evenement.prompt();
      evenement.userChoice.then(function () { evenement = null; boite.remove(); });
    });
  }, DELAI_AFFICHAGE);
})();
