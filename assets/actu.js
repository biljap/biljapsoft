// Section « Actualités » de Biljap Soft
(()=>{
const services=document.getElementById('services');
if(!services)return;
services.insertAdjacentHTML('beforebegin',`<section id="actu" aria-labelledby="actu-titre">
<style>
#actu{background:#051C24;color:#fff;padding:64px 20px}
#actu .in{max-width:1080px;margin:auto}
#actu .sur{color:#04BBFF;font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;margin:0 0 8px}
#actu h2{color:#fff;font-size:clamp(26px,5vw,38px);margin:0 0 24px}
#actu .filtres{display:flex;gap:8px;overflow-x:auto;margin-bottom:24px}
#actu .filtres button{font:inherit;color:#fff;background:none;border:1px solid #007198;border-radius:99px;padding:10px 18px;white-space:nowrap;cursor:pointer}
#actu .filtres button[aria-pressed=true]{background:#04BBFF;border-color:#04BBFF;color:#051C24;font-weight:700}
#actu .grille{display:grid;gap:20px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}
#actu article{background:#0B2A35;border:1px solid #14495C;border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
#actu img{width:100%;aspect-ratio:4/5;object-fit:cover}
#actu .txt{padding:18px;display:flex;flex-direction:column;gap:8px}
#actu small{color:#A9C3CC}
#actu h3{color:#fff;font-size:18px;margin:0}
#actu a{color:#04BBFF;font-weight:700;text-decoration:none;padding:8px 0}
</style>
<div class="in">
  <p class="sur">Actualités</p>
  <h2 id="actu-titre">Du nouveau chez Biljap</h2>
  <div class="filtres"></div>
  <div class="grille" aria-live="polite"><p>Chargement…</p></div>
</div>
</section>`);
const menu=document.querySelector('#menu a[href="#services"]');
if(menu)menu.insertAdjacentHTML('beforebegin','<a href="#actu">Actus</a>');
})();
(()=>{
const root=document.getElementById('actu'),grille=root.querySelector('.grille'),barre=root.querySelector('.filtres');
function lire(t){const r=[];let l=[],c="",q=false;
for(let i=0;i<t.length;i++){const x=t[i];
if(q){if(x=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=x}
else if(x=='"')q=true;else if(x==','){l.push(c);c=""}
else if(x=='\n'){l.push(c);r.push(l);l=[];c=""}else if(x!='\r')c+=x}
if(c||l.length){l.push(c);r.push(l)}return r}
const el=(n,t)=>{const e=document.createElement(n);if(t)e.textContent=t;return e};
function afficher(items){grille.replaceChildren(...items.slice(0,6).map(([date,titre,cat,img,lien])=>{
const a=el('article'),b=el('div');b.className='txt';
if(img){const v=img.endsWith('.mp4'),i=el(v?'video':'img');i.src=img;if(v){i.controls=true;i.playsInline=true;i.preload='metadata';i.style.width='100%'}else{i.alt=titre;i.loading='lazy'}a.append(i)}
b.append(el('small',date+' · '+cat),el('h3',titre));
if(/^https:\/\//.test(lien||'')){const k=el('a','Voir sur Instagram →');k.href=lien;k.target='_blank';k.rel='noopener';b.append(k)}
a.append(b);return a}))}
const vide=()=>grille.replaceChildren(el('p','Les nouveautés arrivent bientôt.'));
fetch('assets/stories/stories.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
if(!Array.isArray(d)||!d.length)return vide();
const iso=t=>new Date((t||'').replace(/([+-]\d\d)(\d\d)$/,'$1:$2'));
afficher(d.filter(x=>x.file).map(x=>{const j=iso(x.timestamp);
return [isNaN(j)?'':j.toLocaleDateString('fr-FR'),(x.caption||'Notre story').slice(0,70),'Instagram',x.file,'https://www.instagram.com/biljap1/']}))}).catch(vide)
})();
