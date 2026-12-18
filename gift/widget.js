import {one,many,money,deferPhotos,cardView,escape as esc,icon,textTo,coverImage,handleBrokenPhotos,attachIcons,lockScroll} from './shared.js';
import {saveGift} from './postcard.js';
import {catalog} from './offers.js';
export function mountOrder(root){
 const live=one('[data-live]');
 let selected=catalog.products.find(x=>x.key==='pair')||catalog.products[0];
 const names=['Маше','Для двоих','Для тебя'];
 const notes=['Пусть этот день останется в кадре!','За все наши смешные фотографии. И за те, что ещё впереди.','С днём рождения!'];
 const data={to:names[0],note:notes[0]};
 function paintChoice(){
    many('label.option',root).forEach(l=>l.classList.toggle('chosen',one('input',l).checked));
    textTo('[data-about]',selected.data.about,root);
    textTo('[data-cost]',money(selected.data.price),root);
    live.innerHTML=cardView(catalog,selected);
 }
 textTo('[data-terms]',catalog.settings.terms);
 textTo('[data-min]','от '+money(Math.min(...catalog.products.map(r=>r.data.price))));
 const items=catalog.products.map(row=>{
   const d=row.data;
   return `<label class="option"><input type="radio" name="offer" value="${row.key}" ${row===selected?'checked':''}>
   <span class="option-image">${coverImage(catalog.profile,d.cover,false,true)}</span>
   <span class="option-name"><b>${esc(d.name)}</b><small>${esc(d.detail)}</small></span>
   <span class="option-price">${money(d.price)}</span>
   <span class="selector-dot">${icon('check')}</span></label>`;
 }).join('');
 root.innerHTML=`<p class="kicker"><span></span>Подарочный сертификат</p><h2 class="choose-title">Выберите <em>съёмку</em></h2>
 <fieldset class="choices"><legend class="sr">Формат съёмки</legend>${items}</fieldset>
 <p class="about-option" data-about aria-live="polite"></p>
 <div class="buy-line"><button type="button" class="primary" data-action="open">Подписать открытку ${icon('arrow')}</button><span data-cost></span></div>
 <p class="owner-terms">${esc(catalog.settings.terms)}</p>
 <p class="demo-hint">Демо · Без оплаты и отправки данных</p>`;
 paintChoice();
 deferPhotos(one('.choices',root),'a[href="#gift"]',32);
 root.addEventListener('change',e=>{
   const next=catalog.products.find(x=>x.key===e.target.value);
   if(next){selected=next;paintChoice()}
 });
 const dialog=document.createElement('dialog');
 dialog.className='order-dialog';dialog.setAttribute('aria-labelledby','step');
 document.body.append(dialog);
 const open=one('[data-action="open"]',root);
 dialog.addEventListener('close',()=>{lockScroll(false);open.focus({preventScroll:true})});
 const chips=(key,title,values)=>`<fieldset class="letters"><legend>${title}</legend>${values.map((v,i)=>`<label><input type="radio" name="${key}" value="${i}" ${data[key]===v?'checked':''}><span>${esc(v)}</span></label>`).join('')}</fieldset>`;
 function show(final=false){
   dialog.innerHTML=`<div class="dialog-top"><button class="dialog-x" aria-label="Закрыть" type="button">${icon('close')}</button></div>
   <div class="dialog-layout"><div class="dialog-preview" aria-live="polite">${cardView(catalog,selected,data)}</div>
   <div class="dialog-info"><p class="kicker"><span></span>Демо · ${final?'2 из 2':'1 из 2'}</p><h2 id="step" tabindex="-1">${final?'Открытка готова':'Пара слов от вас'}</h2>
   ${final?`<p class="price-line">${esc(selected.data.name)} · ${esc(selected.data.detail)} · ${money(selected.data.price)}</p><p class="explain">Можно скачать образец открытки. Вы ничего не оплатили, заявка не отправлена. Эта открытка не даёт права на съёмку.</p>
   <button class="primary" data-save>Скачать открытку PNG ${icon('arrow')}</button>
   <p role="status" class="download-status"></p><button class="text-btn" data-edit>Изменить подпись</button>`:`
   ${chips('to','Кому',names)}${chips('note','Пожелание',notes)}
   <button class="primary" data-finish>Создать открытку ${icon('arrow')}</button>
   <p class="demo-hint">В демо можно выбрать готовые подписи.</p>`}
   </div></div>`;
   if(!dialog.open){lockScroll(true);dialog.showModal()}
   one('.dialog-x',dialog).onclick=()=>dialog.close();
   if(final){
     one('[data-edit]',dialog).onclick=()=>show();
     one('[data-save]',dialog).onclick=async e=>{
       const btn=e.currentTarget,msg=one('.download-status',dialog);
       btn.disabled=true;
       try{await saveGift('studio',selected.data,{...data});msg.textContent='Открытка подготовлена для скачивания.'}
       catch{msg.textContent='Не удалось создать файл. Попробуйте ещё раз.'}
       finally{btn.disabled=false}
     };
   } else one('[data-finish]',dialog).onclick=()=>show(true);
   one('#step',dialog).focus({preventScroll:true});dialog.scrollTop=0;
 }
 dialog.addEventListener('change',e=>{
   const key=e.target.name;
   if(key==='note'||key==='to'){data[key]=(key==='note'?notes:names)[+e.target.value];one('.dialog-preview',dialog).innerHTML=cardView(catalog,selected,data)}
 });
 open.onclick=()=>show();
 return {started:Promise.resolve()};
}

export function preparePage(){
  attachIcons();handleBrokenPhotos();
  const menu=one('.nav-button'),panel=one('#navsmall');
  if(menu&&panel){
    const close=()=>{menu.setAttribute('aria-expanded','false');panel.hidden=true;};
    menu.onclick=()=>{panel.hidden=!panel.hidden;menu.setAttribute('aria-expanded',String(!panel.hidden));};
    document.addEventListener('click',e=>{if(!menu.contains(e.target))close();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();menu.focus();}});
    document.addEventListener('focusin',e=>{if(!panel.contains(e.target)&&!menu.contains(e.target))close()});
  }
}
