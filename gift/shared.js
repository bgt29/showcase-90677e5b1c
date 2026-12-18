export const one=(query,root=document)=>root.querySelector(query);
export const many=(query,root=document)=>[...root.querySelectorAll(query)];
export function escape(value){
  return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
}
export const money=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')+'\u00a0₽';
export const dt=stamp=>new Intl.DateTimeFormat('ru-RU',{timeZone:'Europe/Moscow',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(stamp);
export const currentTenant=()=>document.body.dataset.tenant||(location.pathname.includes('/bakery/')?'bakery':'studio');

const icons={
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18M8 16h3"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  ne:'<path d="m5 19 14-14M6 5h13v13"/>',
  back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  down:'<path d="M12 3v18m-7-7 7 7 7-7"/>',
  close:'<path d="M5 5l14 14m0-14L5 19"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  check:'<path d="M4.5 12.5 10 18l10-12"/>',
  edit:'<path d="m14 5 5 5m-3-7 5 5L8 21H3v-5z"/>',
  history:'<path d="M3 5v5h5M4 9a9 9 0 1 1 0 7m8-9v5l3 2"/>',
  box:'<path d="M3 9h18v12H3zM2 5h20v4H2zm10 0v16M7 5C3 1 11-2 12 5c1-7 9-4 5 0"/>',
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  refresh:'<path d="M20 10a8 8 0 1 0 0 6M20 4v6h-6"/>',
  orders:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8m-8 4h8m-8 4h4"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  contact:'<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>',
  exit:'<path d="M10 4H4v16h6M9 12h12m-5-5 5 5-5 5"/>',
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  camera:'<rect x="2" y="6" width="20" height="15" rx="3"/><path d="m7 6 2-3h6l2 3"/><circle cx="12" cy="13" r="4"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  door:'<path d="M4 21h16M6 21V4h12v17m-4-9v1"/>'
};
export function icon(name){
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">${icons[name]||''}</svg>`;
}
export function attachIcons(root=document){
  many('[data-icon]',root).forEach(n=>{n.innerHTML=icon(n.dataset.icon)});
}
export function deferPhotos(target,link,margin){
  const photos=many('img[data-src]',target);
  const jumps=many(link);
  let observer,active=true;
  function dispose(){
    active=false;
    observer?.disconnect();
    target.removeEventListener('focusin',show);
    for(const a of jumps)a.removeEventListener('click',show);
  }
  function show(){
    if(!active)return;
    dispose();
    for(const img of photos){
      img.src=img.dataset.src;
      delete img.dataset.src;
      img.hidden=false;
    }
  }
  if(!photos.length)return dispose;
  if(typeof IntersectionObserver==='undefined'||target.contains(document.activeElement))show();
  else{
    observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting))show();
    },{rootMargin:margin+'px 0px'});
    observer.observe(target);
    target.addEventListener('focusin',show);
    for(const a of jumps)a.addEventListener('click',show);
  }
  return dispose;
}
export function coverImage(profile,cover,alt=true,defer=false){
  if(!cover||!Object.hasOwn(profile.images,cover))return `<span class="empty-art" aria-hidden="true">${icon(profile.type==='portrait'?'camera':'box')}</span>`;
  return `<img data-photo ${defer?'hidden data-src':'src'}="./assets/${escape(cover)}.webp" alt="${alt?escape(profile.images[cover]):''}" decoding="async">`;
}
export function cardView(catalog,row,{to='',note='',slot=''}={}){
  const p=catalog.profile, portrait=p.type==='portrait', d=row.data;
  return `<div class="paper-card ${portrait?'gift-card':'bake-card'}">
    <div class="card-photo">${coverImage(p,d.cover)}</div>
    <div class="paper-body">
      <div class="paper-brand"><b>${escape(p.name)}</b><span>${portrait?'Сертификат':'Предзаказ'}</span></div>
      <div class="paper-main">
        <p data-recipient class="${to.length>13?'long':''}">${escape(to|| (portrait?'Для тебя':'С теплом'))}</p>
        <span data-note>${escape(note)}</span>
      </div>
      <div class="paper-bottom"><strong>${escape(d.name)}</strong><span data-format>${escape(d.detail)}${slot?' · '+escape(slot):''}</span></div>
    </div>
  </div>`;
}
export function lockScroll(locked){
  const root=document.documentElement;
  if(locked){
    root.style.setProperty('--bar',Math.max(0,innerWidth-root.clientWidth)+'px');
    root.classList.add('in-dialog');
  }else{
    root.classList.remove('in-dialog');
    root.style.removeProperty('--bar');
  }
}
export function handleBrokenPhotos(root=document){
  const show=el=>{
    if(!el.matches?.('img[data-photo]')||el.hidden)return;
    el.hidden=true;
    const fallback=document.createElement('span');
    fallback.className='empty-art';
    fallback.innerHTML=icon(currentTenant()==='studio'?'camera':'box');
    el.after(fallback);
  };
  root.addEventListener('error',e=>show(e.target),true);
  many('img[data-photo]',root).filter(img=>img.complete&&!img.naturalWidth).forEach(show);
}
export function textTo(sel,text,root=document){
  many(sel,root).forEach(el=>{el.textContent=text;});
}
