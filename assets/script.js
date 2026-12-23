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
  
/* La partie storie sur le site à partir Instagram */
(()=>{
const PROFIL_IG='https://instagram.com';
const PROFIL_FB='https://facebook.com';
const root = document.getElementById('actu');
if (!root) return;
const cats = root.querySelector('.cats'), carte = root.querySelector('.carte'), rangs = root.querySelector('.rangs');
const el=(n,t,c)=>{const e=document.createElement(n);if(t)e.textContent=t;if(c)e.className=c;return e};
const iso=t=>new Date((t||'').replace(/([+-]\d\d)(\d\d)$/,'$1:$2'));

const jour=d=>{
  if(isNaN(d))return'';
  const n=new Date(),h=new Date(n-864e5);
  const diffJours=Math.floor((n-d)/864e5);
  if(d.toDateString()===n.toDateString())return'Aujourd’hui';
  if(d.toDateString()===h.toDateString())return'Hier';
  if(diffJours>1&&diffJours<=6)return`Il y a ${diffJours} jours`;
  return d.toLocaleDateString('fr-FR',{day:'numeric',month:'long'});
};

const media=(f,mini)=>{
  if(/\.mp4$/i.test(f)){
    const v=el('video');v.src=f;v.playsInline=true;v.preload='metadata';
    if(mini){v.muted=true}else{v.controls=true}
    return v;
  }
  const i=el('img');i.src=f;i.alt=mini?'':'Publication Biljap Soft';i.loading='lazy';return i;
};

const CATS={projet:'Projets',offre:'Offres',conseil:'Conseils'};
const CAT_SINGULIER={Projets:'Projet',Offres:'Offre',Conseils:'Conseil'};

const texte=x=>(x.caption||'').replace(/#\S+/g,'').trim()||(x.format==='reel'?'Reel Biljap Soft':(x.source==='post'?'Publication Biljap Soft':'Story du jour'));

const cat=x=>{
  const t=((x.caption||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/#\w+/g)||[]).map(h=>h.slice(1));
  for(const k in CATS)if(t.some(h=>h.startsWith(k)))return CATS[k];
  return'';
};

const banniere=()=>{
  const m=el('div',null,'banniere'),i=el('img');i.src='assets/banniere-biljap.svg';i.alt='Biljap Soft';i.onerror=()=>m.remove();m.append(i);
  const a=el('a','Demander un devis','btn-ig');a.href='https://wa.me';
  const b=el('a','Voir nos services','btn-ig sec');b.href='#services';
  return [m,el('strong','Des visuels qui font remarquer votre marque'),el('small','Logos, visuels, vidéos et sites web à Lubumbashi.'),a,b];
};

const vide=()=>{cats.remove();rangs.remove();carte.replaceChildren(...banniere())};

function carteDe(x){
  const d=iso(x.timestamp),m=el('div',null,'media');m.append(media(x.file,false));
  const k=el('a','Voir sur Instagram','btn-ig');
  k.href=(x.source==='post'&&/^https:\/\//.test(x.permalink||''))?x.permalink:PROFIL_IG;
  k.target='_blank';k.rel='noopener';
  const btns=[k];
  if(x.source==='post'){
    const fb=el('a','Voir sur Facebook','btn-ig sec');
    fb.href=(x.links&&x.links.facebook)?x.links.facebook:PROFIL_FB;
    fb.target='_blank';fb.rel='noopener';
    btns.push(fb);
  }
  carte.replaceChildren(m,el('strong',texte(x).slice(0,90)),...(isNaN(d)?[]:[el('small',jour(d))]),...btns);
}

// Liste "Publications précédentes" fidèle à votre maquette
function afficherPrecedentes(tout){
  if(tout.length<=1){rangs.replaceChildren();return;}
  const s=el('div');
  s.append(el('h3','Publications précédentes'));
  const liste=el('div',null,'prec');
  const precedents=tout.slice(1,15); // Exclut le premier élément déjà affiché en grand

  precedents.forEach((x,idx)=>{
    const btn=el('button',null,'p');btn.type='button';
    if(idx>=4)btn.hidden=true; // Affiche les 4 premiers par défaut

    const thumb=el('span',null,'t');
    thumb.append(media(x.file,true));
    if(x.type==='VIDEO'||x.format==='reel')thumb.append(el('i','▶'));

    const infos=el('span',null,'x');
    const titre=el('strong',texte(x).slice(0,65));
    const dateStr=jour(iso(x.timestamp));
    const catNom=cat(x);
    const typeLabel=catNom?CAT_SINGULIER[catNom]:(x.format==='reel'?'Reel':(x.source==='post'?'Publication':'Story'));
    const meta=[dateStr,typeLabel].filter(Boolean).join(' · ');

    infos.append(titre,el('small',meta));
    btn.append(thumb,infos);

    btn.onclick=()=>{
      cats.querySelectorAll('.c').forEach(c=>c.setAttribute('aria-pressed','false'));
      carteDe(x);
      carte.scrollIntoView({behavior:'smooth',block:'nearest'});
    };
    liste.append(btn);
  });

  s.append(liste);

  if(precedents.length>4){
    const plus=el('button','Voir plus','btn-ig sec plus');
    plus.type='button';
    plus.setAttribute('aria-expanded','false');
    plus.onclick=()=>{
      const ouvert=plus.getAttribute('aria-expanded')==='true';
      liste.querySelectorAll('.p').forEach((b,i)=>{if(i>=4)b.hidden=ouvert});
      plus.setAttribute('aria-expanded',String(!ouvert));
      plus.textContent=ouvert?'Voir plus':'Voir moins';
    };
    s.append(plus);
  }
  rangs.replaceChildren(s);
}

fetch('assets/stories/stories.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
  const tout=(Array.isArray(d)?d:[]).filter(x=>x.file);
  if(!tout.length)return vide();

  const hist=tout.filter(x=>x.source!=='post');
  const dernier=iso(hist[0]?hist[0].timestamp:'');
  const recent=!isNaN(dernier)&&(Date.now()-dernier)<864e5;
  const noms=['Aujourd’hui',...Object.values(CATS)];

  // Récupère l'élément représentatif de chaque cercle pour afficher sa miniature
  const itemPourCercle=n=>{
    if(n===noms[0])return recent?hist[0]:(tout[0]||null);
    const l=tout.filter(x=>cat(x)===n);
    return l.length?l[0]:null;
  };

  function choisir(n){
    cats.querySelectorAll('.c').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===n));
    if(n===noms[0]){
      if(recent)return carteDe(hist[0]);
      if(tout.length)return carteDe(tout[0]);
      return carte.replaceChildren(...banniere());
    }
    const l=tout.filter(x=>cat(x)===n);
    if(!l.length){
      carte.replaceChildren(el('p','Pas encore de publication dans cette catégorie.','vide'));
      return;
    }
    carteDe(l[0]);
  }

  // Création des cercles avec l'image de la story/publication à l'intérieur
  noms.forEach(n=>{
    const b=el('button',null,'c');b.type='button';b.dataset.n=n;
    const rond=el('span',null,'r');
    const apercu=itemPourCercle(n);
    if(apercu){
      rond.append(media(apercu.file,true));
    }else{
      rond.textContent=n[0]; // Lettre initiale uniquement si la catégorie est vide
    }
    b.append(rond,el('span',n));
    b.onclick=()=>choisir(n);
    cats.append(b);
  });

  afficherPrecedentes(tout);
  choisir(noms[0]);
}).catch(vide);
})();

  
  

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
