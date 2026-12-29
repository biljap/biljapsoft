// Section « Du nouveau chez Biljap » : stories, reels et posts Instagram
(()=>{
const PROFIL='https://www.instagram.com/biljap1/';
const root=document.getElementById('actu'),cats=root.querySelector('.cats'),carte=root.querySelector('.carte'),rangs=root.querySelector('.rangs');
const el=(n,t,c)=>{const e=document.createElement(n);if(t)e.textContent=t;if(c)e.className=c;return e};
const iso=t=>new Date((t||'').replace(/([+-]\d\d)(\d\d)$/,'$1:$2'));
const jour=d=>{if(isNaN(d))return'';const n=new Date(),h=new Date(n-864e5);
 return d.toDateString()===n.toDateString()?'Aujourd’hui':d.toDateString()===h.toDateString()?'Hier':d.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})};
const depuis=d=>{if(isNaN(d))return'';const ms=Math.max(0,Date.now()-d),hr=Math.floor(ms/36e5),j=Math.floor(ms/864e5);
 const p=(n,u)=>'Il y a '+n+' '+u+(n>1&&u!=='mois'?'s':'');
 if(j<1)return hr<1?'Il y a moins d’1 heure':p(hr,'heure');
 if(j<7)return p(j,'jour');
 if(j<30)return p(Math.floor(j/7),'semaine');
 if(j<365)return p(Math.max(1,Math.floor(j/30.44)),'mois');
 return p(Math.floor(j/365),'an')};
const media=(f,mini)=>{if(/\.mp4$/i.test(f)){const v=el('video');v.src=f+(mini?'#t=0.1':'');v.playsInline=true;v.preload='metadata';
 if(mini){v.muted=true}else{v.controls=true}return v}
 const i=el('img');i.src=f;i.alt=mini?'':'Story Instagram de Biljap Soft';i.loading='lazy';return i};
const CATS={projet:'Projets',offre:'Offres',conseil:'Conseils'};
const lignesDe=x=>(x.caption||'').replace(/#\S+/g,'').split('\n').map(s=>s.trim()).filter(Boolean);
const texte=x=>lignesDe(x)[0]||(x.source==='post'?(x.type==='VIDEO'?'Reel Biljap':'Publication Biljap'):'Story du jour');
const genre=x=>x.source!=='post'?'Story':x.type==='VIDEO'?'Reel':'Post';
const cat=x=>{
 const t=((x.caption||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/#\w+/g)||[]).map(h=>h.slice(1));
 for(const k in CATS)if(t.some(h=>h.startsWith(k)))return CATS[k];return''};
const DEFAUT=['assets/default-story.png','assets/defualt-story.png','assets/apercu-biljap.png'];
const imgDefaut=(alt,fin)=>{const i=el('img');let k=0;i.alt=alt;i.src=DEFAUT[0];
 i.onerror=()=>{k++;if(k<DEFAUT.length)i.src=DEFAUT[k];else{i.onerror=null;if(fin)fin()}};return i};
const banniere=()=>{const m=el('div',null,'banniere');m.append(imgDefaut('Biljap Soft, agence de création visuelle et numérique',()=>m.remove()));
 const a=el('a','Demander un devis','btn-ig');a.href='https://wa.me/243899829244?text=Bonjour%20Biljap%2C%20je%20souhaite%20un%20devis.';a.target='_blank';a.rel='noopener';
 const b=el('a','Voir nos services','btn-ig sec');b.href='#services';
 return [m,el('strong','Des visuels qui font remarquer votre marque'),el('small','Logos, visuels, vidéos et sites web à Lubumbashi.'),a,b]};
const vide=()=>{cats.remove();rangs.remove();carte.replaceChildren(...banniere())};

function carteDe(x){
 const d=iso(x.timestamp),m=el('div',null,'media');m.append(media(x.file,false));
 const k=el('a','Voir sur Instagram','btn-ig');k.href=(x.source==='post'&&/^https:\/\//.test(x.permalink||''))?x.permalink:PROFIL;k.target='_blank';k.rel='noopener';
 const reste=lignesDe(x).slice(1).join('\n');
 carte.replaceChildren(m,el('strong',texte(x).slice(0,90)),...(isNaN(d)?[]:[el('small',depuis(d))]),...(reste?[el('p',reste,'legende')]:[]),k)}
function rangees(tout){
 const groupes=[['Stories récentes',tout.filter(x=>x.source!=='post')],['Reels',tout.filter(x=>x.source==='post'&&x.type==='VIDEO')],['Posts',tout.filter(x=>x.source==='post'&&x.type!=='VIDEO')]];
 const tuile=(x,nom)=>{const b=el('button',null,'v');b.type='button';
  const t=el('span',null,'t');t.append(media(x.file,true));if(x.type==='VIDEO')t.append(el('i','▶'));
  b.append(t,el('span',depuis(iso(x.timestamp))||nom));
  b.setAttribute('aria-label',nom+' : '+(depuis(iso(x.timestamp))||''));
  b.onclick=()=>{cats.querySelectorAll('.c').forEach(c=>c.setAttribute('aria-pressed','false'));carteDe(x);carte.scrollIntoView({behavior:'smooth',block:'nearest'})};
  return b};
 rangs.replaceChildren(...groupes.map(([nom,l])=>{
  if(!l.length&&nom==='Stories récentes')return '';
  const s=el('div',null,'rang');s.append(el('h3',nom));
  if(!l.length){s.append(el('p','Nos '+nom+' arrivent ici bientôt.','vide'));return s}
  if(nom==='Stories récentes'){
   const pr=el('div',null,'prec'),btn=el('button','Voir plus','btn-ig sec plus');btn.type='button';let n=0;
   const ligne=x=>{const b=el('button',null,'p');b.type='button';
    const t=el('span',null,'t');t.append(media(x.file,true));
    const z=el('span',null,'x');z.append(el('strong',texte(x).slice(0,60)),el('small',[depuis(iso(x.timestamp)),genre(x)].filter(Boolean).join(' · ')));
    b.append(t,z);b.onclick=()=>{cats.querySelectorAll('.c').forEach(c=>c.setAttribute('aria-pressed','false'));carteDe(x);carte.scrollIntoView({behavior:'smooth',block:'nearest'})};return b};
   const plus=()=>{const pas=n?10:5;l.slice(n,n+pas).forEach(x=>pr.append(ligne(x)));n+=pas;btn.hidden=n>=l.length};
   btn.onclick=plus;plus();s.append(pr,btn);return s}
  const n0=nom==='Reels'?2:1,g=el('div',null,nom==='Posts'?'gr un':'gr');
  l.slice(0,12).forEach((x,i)=>{const b=tuile(x,nom);if(i>=n0)b.hidden=true;g.append(b)});
  s.append(g);
  if(l.length>n0){const p=el('button','Voir plus','btn-ig sec plus');p.type='button';p.setAttribute('aria-expanded','false');
   p.onclick=()=>{const ouvert=p.getAttribute('aria-expanded')==='true';
    g.querySelectorAll('.v').forEach((b,i)=>{if(i>=n0)b.hidden=ouvert});
    g.classList.toggle('un',ouvert&&nom==='Posts');
    p.setAttribute('aria-expanded',String(!ouvert));p.textContent=ouvert?'Voir plus':'Voir moins'};
   s.append(p)}
  return s}).filter(Boolean))}

const charge=(u,src)=>fetch(u,{cache:'no-store'}).then(r=>r.ok?r.json():[]).catch(()=>[]).then(l=>(Array.isArray(l)?l:[]).filter(x=>x.file).map(x=>({...x,source:src})));
Promise.all([charge('assets/stories/stories.json','story'),charge('assets/reels/reels.json','post'),charge('assets/posts/posts.json','post')]).then(([st,re,po])=>{
 const tout=[...st,...re,...po].sort((x,y)=>(y.timestamp||'').localeCompare(x.timestamp||''));
 if(!tout.length)return vide();
 const hist=tout.filter(x=>x.source!=='post');
 const act=x=>{const age=Date.now()-iso(x.timestamp);if(isNaN(age))return false;
  return x.active===true?age<90e6:x.active===false?false:age<864e5};
 const actifs=hist.filter(act),recent=actifs.length>0;
 const noms=['Aujourd’hui',...Object.values(CATS)];
 function choisir(n){
  cats.querySelectorAll('.c').forEach(b=>b.setAttribute('aria-pressed',b.dataset.n===n));
  if(n===noms[0]&&!recent){carte.replaceChildren(...banniere());return}
  const l=n===noms[0]?actifs:tout.filter(x=>cat(x)===n);
  if(!l.length){carte.replaceChildren(el('p','Pas encore de story dans cette catégorie.','vide'));return}
  carteDe(l[0])}
 noms.forEach(n=>{const b=el('button',null,'c');b.type='button';b.dataset.n=n;
  const p=n===noms[0]?(recent?actifs[0]:null):tout.find(x=>cat(x)===n);
  const r=el('span',null,'r');
  if(p)r.append(media(p.file,true));
  else if(n===noms[0]){r.append(imgDefaut('',()=>{r.replaceChildren();r.textContent=n[0]}))}
  else r.textContent=n[0];
  b.append(r,el('span',n));b.onclick=()=>choisir(n);cats.append(b)});
 rangees(tout);
 choisir(noms[0])}).catch(vide);
})();