/* Biljap Soft – interactions du site (sans dépendance) */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = 'https://wa.me/243899829244';
  root.classList.add('js');

  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function make(tag, cls, html) {
    var e = d.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  }

  /* 1. Apparition progressive au défilement (type AOS) */
  function initReveal() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var sel = 'main h2, .lead, .sub3, .svc article, .cat, .pack, .work, .steps li, .facts > div, ' +
              '.rows, .item, .mission, .chips, .incl, .clist li, .rules > div, .grp > h3, .note';
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('aos-in');
        io.unobserve(el);
        setTimeout(function () {
          el.removeAttribute('data-aos');
          el.classList.remove('aos-in');
          el.style.transitionDelay = '';
        }, 1100);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$(sel).forEach(function (el) {
      if (el.getBoundingClientRect().top < vh * 0.92) return;
      var i = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      var zoom = el.classList.contains('pack') || el.classList.contains('work');
      el.setAttribute('data-aos', zoom ? 'zoom-in' : 'fade-up');
      el.style.transitionDelay = (i % 4) * 80 + 'ms';
      io.observe(el);
    });
  }

  /* 2. Barre de progression, retour en haut, bouton WhatsApp */
  function initChrome() {
    var bar = make('div', 'progress');
    bar.setAttribute('aria-hidden', 'true');
    var up = make('button', 'totop', '↑');
    up.type = 'button';
    up.setAttribute('aria-label', 'Retour en haut de la page');
    var fab = make('a', 'fab', '<img src="assets/icon-whatsapp.svg" alt="" width="30" height="30">');
    fab.href = WA + '?text=' + encodeURIComponent('Bonjour Biljap Soft, j’ai une question.');
    fab.setAttribute('aria-label', 'Écrire à Biljap Soft sur WhatsApp');
    d.body.appendChild(bar);
    d.body.appendChild(up);
    d.body.appendChild(fab);
    var ticking = false;
    function update() {
      var h = root.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, window.pageYOffset / h) : 0;
      bar.style.transform = 'scaleX(' + p + ')';
      up.classList.toggle('show', window.pageYOffset > 700);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    up.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
    update();
  }

  /* 3. Menu de navigation : section active */
  function initSpy() {
    var nav = $('.cnav');
    if (!nav || !('IntersectionObserver' in window)) return;
    var links = $$('a[href^="#"]', nav), map = {};
    links.forEach(function (a) {
      var s = $(a.getAttribute('href'));
      if (s) map[s.id] = a;
    });
    function setActive(a) {
      links.forEach(function (x) { x.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'true');
      var left = a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2;
      if (nav.scrollTo) nav.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' });
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) setActive(map[en.target.id]);
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(d.getElementById(id)); });
  }

  /* 4. Agrandissement des images du portfolio */
  function initLightbox() {
    var thumbs = $$('.work .thumb');
    if (!thumbs.length) return;
    var lb = null, last = null;
    function close() {
      if (!lb) return;
      lb.remove(); lb = null;
      d.body.classList.remove('noscroll');
      d.removeEventListener('keydown', onKey);
      if (last) last.focus();
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    function open(t) {
      var img = $('img', t), title = $('h3', t.parentElement);
      last = t;
      lb = make('div', 'lb');
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', img.alt);
      lb.innerHTML = '<button type="button" class="lb-x" aria-label="Fermer">×</button>' +
        '<figure><img src="' + img.getAttribute('src') + '" alt="' + img.alt + '"><figcaption>' +
        (title ? title.textContent : img.alt) + '</figcaption></figure>';
      d.body.appendChild(lb);
      d.body.classList.add('noscroll');
      lb.addEventListener('click', close);
      $('.lb-x', lb).focus();
      d.addEventListener('keydown', onKey);
    }
    thumbs.forEach(function (t) {
      t.tabIndex = 0;
      t.setAttribute('role', 'button');
      t.setAttribute('aria-label', 'Agrandir : ' + $('img', t).alt);
      t.addEventListener('click', function () { open(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(t); }
      });
    });
  }

  /* 5. Devis estimatif (page catalogue) */
  function initQuote() {
    if (!d.body.hasAttribute('data-quote')) return;
    var items = [];
    var bar = make('div', 'qbar');
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Mon devis estimatif');
    bar.innerHTML = '<div class="qinfo"><span class="qn" aria-live="polite"></span><b class="qt"></b></div>' +
      '<button type="button" class="qclear">Vider</button>' +
      '<a class="qsend" href="#">Envoyer sur WhatsApp</a>';
    d.body.appendChild(bar);
    var qn = $('.qn', bar), qt = $('.qt', bar), qs = $('.qsend', bar);

    function totals() {
      var one = 0, mo = 0, from = false;
      items.forEach(function (x) {
        if (x.monthly) mo += x.price; else one += x.price;
        if (x.from) from = true;
      });
      var parts = [];
      if (one) parts.push(one + ' $');
      if (mo) parts.push(mo + ' $ par mois');
      return (from ? 'dès ' : '') + parts.join(' + ');
    }
    function refresh() {
      var n = items.length;
      bar.classList.toggle('show', n > 0);
      d.body.classList.toggle('has-bar', n > 0);
      qn.textContent = n + (n > 1 ? ' éléments' : ' élément') + ' · total indicatif';
      qt.textContent = totals();
      var lines = items.map(function (x) {
        return '- ' + x.name + ' (' + (x.from ? 'dès ' : '') + x.price + ' $' + (x.monthly ? ' par mois' : '') + ')';
      });
      var text = 'Bonjour Biljap Soft, je souhaite un devis pour :\n' + lines.join('\n') +
        '\n\nTotal indicatif : ' + totals() + '\nMerci de me confirmer le prix et le délai.';
      qs.href = WA + '?text=' + encodeURIComponent(text);
    }
    $$('.rows .row, .pack').forEach(function (card) {
      var pEl = $('.pr', card) || $('.p', card);
      if (!pEl) return;
      var txt = pEl.textContent.replace(/\u00a0/g, ' ');
      var m = txt.match(/(\d[\d ]*)\s*\$/);
      if (!m || /^\s*\+/.test(txt)) return;
      var isPack = card.classList.contains('pack');
      var name = (isPack ? $('h3', card) : $('b', card)).textContent.trim();
      if (card.closest && card.closest('#abonnements')) name = 'Abonnement ' + name;
      var item = { name: name, price: parseInt(m[1].replace(/\s/g, ''), 10), from: /dès/i.test(txt), monthly: /par mois/i.test(txt) };
      var btn = make('button', 'add', '+');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', 'Ajouter au devis : ' + name);
      btn.addEventListener('click', function () {
        var i = items.indexOf(item), on = i === -1;
        if (on) items.push(item); else items.splice(i, 1);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        btn.textContent = on ? '✓' : '+';
        btn.setAttribute('aria-label', (on ? 'Retirer du devis : ' : 'Ajouter au devis : ') + name);
        card.classList.toggle('sel', on);
        refresh();
      });
      card.appendChild(btn);
    });
    $('.qclear', bar).addEventListener('click', function () {
      items = [];
      $$('.add').forEach(function (b) {
        b.setAttribute('aria-pressed', 'false'); b.textContent = '+';
      });
      $$('.sel').forEach(function (c) { c.classList.remove('sel'); });
      refresh();
    });
    refresh();
  }

  function init() {
    initReveal(); initChrome(); initSpy(); initLightbox(); initQuote();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();



/* Biljap Soft - Stories, Reels et Publications */
(() => {
  'use strict';

  const root = document.getElementById('actu');
  if (!root) return;

  const storiesList = root.querySelector('#stories-list');
  const reelsList = root.querySelector('#reels-list');
  const postsList = root.querySelector('#posts-list');
  const storyPreview = root.querySelector('#story-preview');

  const storiesMore = root.querySelector('#stories-more');
  const reelsMore = root.querySelector('#reels-more');
  const postsMore = root.querySelector('#posts-more');

  const IG = 'https://instagram.com/biljap1';
  const MAX_ITEMS = 40;

  const make = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };

  const date = x => new Date(
    (x.timestamp || '').replace(
      /([+-]\d\d)(\d\d)$/,
      '$1:$2'
    )
  );

  const dateText = x => {
    const d = date(x);
    if (isNaN(d.getTime())) return '';

    return d.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const media = (file, mini = false) => {
    if (/\.mp4(?:$|\?)/i.test(file || '')) {
      const v = make('video');
      v.src = file;
      v.playsInline = true;
      v.preload = 'metadata';
      v.muted = mini;
      if (!mini) v.controls = true;
      return v;
    }

    const img = make('img');
    img.src = file;
    img.alt = 'Contenu Biljap Soft';
    img.loading = 'lazy';
    return img;
  };

  const description = x =>
    (x.caption || '')
      .replace(/#\S+/g, '')
      .trim() || (
        x.format === 'reel'
          ? 'Reel Biljap Soft'
          : 'Actualité Biljap Soft'
      );

  const linkIG = x =>
    /^https:\/\/(www\.)?instagram\.com\//.test(x.permalink || '')
      ? x.permalink
      : (
          x.links &&
          /^https:\/\/(www\.)?instagram\.com\//.test(
            x.links.instagram || ''
          )
            ? x.links.instagram
            : IG
        );

  
function boutonPlus(button, list, batch) {
  let visible = batch;

  function update() {
    const elements = Array.from(list.children);

    elements.forEach((el, i) => {
      el.hidden = i >= visible;
    });

    // Le bouton disparaît si aucun contenu supplémentaire n'existe.
    button.hidden = elements.length <= batch;

    // Affiche Voir plus ou Voir moins.
    button.textContent =
      visible >= elements.length
        ? 'Voir moins'
        : 'Voir plus';
  }

  button.addEventListener('click', () => {
    const total = list.children.length;

    if (visible >= total) {
      // Revenir au nombre initial.
      visible = batch;
    } else {
      // Charger le groupe suivant.
      visible = Math.min(
        visible + batch,
        total,
        MAX_ITEMS
      );
    }

    update();
  });

  return update;
}


  // STORY ACTIVE : affichage en grand
  
function afficherStory(x) {
  storyPreview.hidden = false;

  const m = make('div', null, 'media');
  m.append(media(x.file));

  const title = make(
    'strong',
    description(x)
  );

  const active = make(
    'small',
    'ACTIVE',
    'story-active'
  );

  const link = make(
    'a',
    'Voir sur Instagram',
    'btn-ig'
  );

  link.href = linkIG(x);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  storyPreview.replaceChildren(
    m,
    title,
    active,
    link
  );
}


  // STORIES ARCHIVÉES : trois au départ
 
function afficherStories(items) {
  storiesList.replaceChildren();

  if (!items.length) {
    storiesList.append(
      make(
        'p',
        'Aucune autre Story archivée pour le moment.',
        'vide'
      )
    );
    return;
  }

  items.forEach(x => {
    const btn = make('button', null, 'c');
    btn.type = 'button';

    btn.setAttribute(
      'aria-label',
      'Voir la story : ' + description(x)
    );

    btn.setAttribute('aria-pressed', 'false');

    const rond = make('span', null, 'r');
    rond.append(media(x.file, true));

    btn.append(
      rond,
      make('span', dateText(x) || 'Story')
    );

    btn.addEventListener('click', () => {
      storiesList.querySelectorAll('.c').forEach(b => {
        b.setAttribute('aria-pressed', 'false');
      });

      btn.setAttribute('aria-pressed', 'true');
      afficherStory(x);
    });

    storiesList.append(btn);
  });
  }

  // REELS : deux colonnes

function afficherReels(items) {
  reelsList.replaceChildren();

  items.forEach(x => {
    const card = make('article', null, 'reel-card');

    const thumb = make('div', null, 'reel-media');

    // Véritable lecteur vidéo intégré au site.
    const video = media(x.file, false);

    video.controls = true;
    video.muted = false;
    video.playsInline = true;
    video.preload = 'metadata';

    thumb.append(video);

    const title = make(
      'strong',
      description(x)
    );

    const d = make(
      'small',
      dateText(x)
    );

    card.append(
      thumb,
      title,
      d
    );

    reelsList.append(card);
  });
}


  // PUBLICATIONS : légende au-dessus de l'image
  function afficherPosts(items) {
    postsList.replaceChildren();

    items.forEach(x => {
      const card = make('article', null, 'post-card');

      const caption = make(
        'p',
        x.caption || 'Publication Biljap Soft',
        'post-caption'
      );

      const image = make('div', null, 'post-media');
      image.append(media(x.file));

      const d = make('small', dateText(x));

      const link = make(
        'a',
        'Voir la publication sur Instagram',
        'btn-ig'
      );

      link.href = linkIG(x);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';

      card.append(caption, image, d, link);
      postsList.append(card);
    });
  }

  // CHARGEMENT DES ARCHIVES JSON
  fetch('assets/stories/stories.json', {
    cache: 'no-store'
  })
    .then(response => {
      if (!response.ok) {
        throw new Error('Chargement impossible');
      }
      return response.json();
    })
    .then(data => {
      const all = (Array.isArray(data) ? data : [])
        .filter(x => x && x.file)
        .sort((a, b) => date(b) - date(a));

      const stories = all.filter(x =>
        x.source !== 'post'
      ).slice(0, MAX_ITEMS);

      const reels = all.filter(x =>
        x.source === 'post' &&
        x.format === 'reel'
      ).slice(0, MAX_ITEMS);

      const posts = all.filter(x =>
        x.source === 'post' &&
        x.format !== 'reel'
      ).slice(0, MAX_ITEMS);

      // Story la plus récente en grand.
     
if (stories.length) {
  afficherStory(stories[0]);

  // Les Stories précédentes apparaissent sous la grande Story.
  afficherStories(stories.slice(1));
  
const updateStories = boutonPlus(
  storiesMore,
  storiesList,
  3
);

updateStories();

  

  if (stories.length > 1) {
    const updateStories = boutonPlus(
      storiesMore,
      storiesList,
      3
    );
    updateStories();
  } else {
    storiesMore.hidden = true;
  }

} else {
  storyPreview.hidden = true;

  storiesList.append(
    make('p', 'Aucune Story disponible.', 'vide')
  );

  storiesMore.hidden = true;
}


      // Reels : deux au départ.
      if (reels.length) {
        afficherReels(reels);

        const updateReels = boutonPlus(
          reelsMore,
          reelsList,
          2
        );

        updateReels();
      } else {
        reelsList.append(
          make('p', 'Aucun Reel disponible.', 'vide')
        );
        reelsMore.hidden = true;
      }

      // Publications : une au départ.
      if (posts.length) {
        afficherPosts(posts);

        const updatePosts = boutonPlus(
          postsMore,
          postsList,
          1
        );

        updatePosts();
      } else {
        postsList.append(
          make('p', 'Aucune publication disponible.', 'vide')
        );
        postsMore.hidden = true;
      }
    })
    .catch(error => {
      console.error(
        'Biljap Soft actualités :',
        error
      );

      storiesList.append(
        make('p', 'Impossible de charger les Stories.', 'vide')
      );

      reelsList.append(
        make('p', 'Impossible de charger les Reels.', 'vide')
      );

      postsList.append(
        make('p', 'Impossible de charger les publications.', 'vide')
      );

      storiesMore.hidden = true;
      reelsMore.hidden = true;
      postsMore.hidden = true;
    });

})();
