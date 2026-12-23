// Section « Du nouveau chez Biljap » : stories Instagram synchronisées
(()=>{
const services=document.getElementById('services');
if(!services||document.getElementById('actu'))return;
const PROFIL='https://www.instagram.com/biljap1/';
services.insertAdjacentHTML('beforebegin',`<section id="actu" aria-labelledby="actu-titre">
<style>
#actu{background:#051C24;color:#fff;padding:56px 20px}
#actu .in{max-width:520px;margin:auto}
#actu h2{color:#fff;font-size:clamp(26px,7vw,34px);margin:0 0 22px}
#actu .filtres{display:flex;gap:8px;overflow-x:auto;margin-bottom:14px;scrollbar-width:none}
#actu .filtres button{flex:none;font:inherit;font-size:14px;color:#fff;background:none;border:1px solid #007198;border-radius:99px;padding:9px 16px;cursor:pointer}
#actu .filtres button[aria-pressed=true]{background:#04BBFF;border-color:#04BBFF;color:#051C24;font-weight:700}
#actu .bulles{display:flex;gap:14px;overflow-x:auto;padding:4px 2px 12px;margin-bottom:18px;scrollbar-width:none}
#actu .bulles::-webkit-scrollbar{display:none}
#actu .b{flex:none;width:72px;background:none;border:0;color:#fff;font:inherit;font-size:12px;display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer;padding:0}
#actu .b .r{width:68px;height:68px;border-radius:50%;border:3px solid #007198;box-sizing:border-box;overflow:hidden;background:#0E3644;display:block}
#actu .b[aria-pressed=true] .r{border-color:#04BBFF}
#actu .b .r>*{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
#actu .carte{background:#0B2A35;border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:12px}
#actu .media{border-radius:12px;overflow:hidden;background:#14495C;aspect-ratio:4/5;display:flex}
#actu .media>*{width:100%;height:100%;object-fit:cover}
#actu .carte strong{font-size:17px;padding:0 4px}
#actu .carte small{color:#A9C3CC;padding:0 4px;margin-top:-6px}
#actu .btn-ig{background:#04BBFF;color:#051C24;border-radius:10px;min-height:46px;display:flex;align-items:center;justify-content:center;font-weight:700;text-decoration:none}
#actu .vide{color:#A9C3CC}
</style>
<div class="in">
<h2 id="actu-titre">Du nouveau chez Biljap</h2>
<div class="filtres" role="group" aria-label="Catégories"></div>
<div class="bulles" role="group" aria-label="Stories récentes"></div>
<div class="carte" aria-live="polite"><p class="vide">Chargement…</p></div>
</div></section>`);
const menu=document.querySelector('#menu a[href="#services"]');
if(menu)menu.insertAdjacentHTML('beforebegin','<a href="#actu">Actus</a>');

const root=document.getElementById('actu'),bulles=root.querySelector('.bulles'),filtres=root.querySelector('.filtres'),carte=root.querySelector('.carte');
const el=(n,t,c)=>{const e=document.createElement(n);if(t)e.textContent=t;if(c)e.className=c;return e};
const iso=t=>new Date((t||'').replace(/([+-]\d\d)(\d\d)$/,'$1:$2'));
const jour=d=>{if(isNaN(d))return'';const n=new Date(),h=new Date(n-864e5);
 return d.toDateString()===n.toDateString()?'Aujourd’hui':d.toDateString()===h.toDateString()?'Hier':d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})};
const media=(f,mini)=>{if(/\.mp4$/i.test(f)){const v=el('video');v.src=f;v.playsInline=true;v.preload='metadata';
 if(mini){v.muted=true}else{v.controls=true}return v}
 const i=el('img');i.src=f;i.alt=mini?'':'Story Instagram de Biljap Soft';i.loading='lazy';return i};
const texte=x=>(x.caption||'').replace(/#\S+/g,'').trim()||'Notre story';
const CATS={projet:'Projets',offre:'Offres',conseil:'Conseils'};
const cat=x=>{const t=((x.caption||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/#\w+/g)||[]).map(h=>h.slice(1));
 for(const k in CATS)if(t.some(h=>h.startsWith(k)))return CATS[k];return''};
const vide=()=>{filtres.remove();bulles.remove();carte.replaceChildren(el('p','Les nouveautés arrivent bientôt.','vide'))};

function montrer(x,b){
 bulles.querySelectorAll('.b').forEach(o=>o.setAttribute('aria-pressed',o===b));
 const d=iso(x.timestamp),m=el('div',null,'media');m.append(media(x.file,false));
 const k=el('a','Voir sur Instagram','btn-ig');k.href=PROFIL;k.target='_blank';k.rel='noopener';
 carte.replaceChildren(m,el('strong',texte(x).slice(0,90)),...(isNaN(d)?[]:[el('small',jour(d))]),k)}

fetch('assets/stories/stories.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
 const tout=(Array.isArray(d)?d:[]).filter(x=>x.file);
 if(!tout.length)return vide();
 tout.forEach(x=>x.cat=cat(x));
 function liste(c){
  const l=tout.filter(x=>!c||x.cat===c).slice(0,10);
  filtres.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===(c||'Tout')));
  bulles.replaceChildren();
  l.forEach(x=>{const b=el('button',null,'b');b.type='button';
   const r=el('span',null,'r');r.append(media(x.file,true));
   const j=jour(iso(x.timestamp))||'Story';b.append(r,el('span',j));
   b.setAttribute('aria-label','Voir la story : '+j);
   b.onclick=()=>montrer(x,b);bulles.append(b)});
  montrer(l[0],bulles.firstChild)}
 const noms=Object.values(CATS).filter(c=>tout.some(x=>x.cat===c));
 if(noms.length){['Tout',...noms].forEach(n=>{const b=el('button',n);b.type='button';b.onclick=()=>liste(n==='Tout'?'':n);filtres.append(b)})}
 else filtres.remove();
 liste('')}).catch(vide);
})();