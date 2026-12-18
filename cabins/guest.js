(()=>{
'use strict';
// Проект демонстрирует один зимний сезон. День хранится в формате YYYY-MM-DD.
const first='2026-12-18', last='2027-03-01';
const months=['2026-12','2027-01','2027-02','2027-03'];
const monthNames=['Декабрь 2026','Январь 2027','Февраль 2027','Март 2027'];
const fmt=new Intl.DateTimeFormat('ru-RU',{day:'numeric', month:'short',timeZone:'UTC'});
const short=d=>fmt.format(new Date(d)).replace('.','');
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const step=(d,i=1)=>new Date(Date.parse(d)+86400000*i).toISOString().slice(0,10);
const weekend=d=>[5,6].includes(new Date(d).getUTCDay());
function range(a,b){const list=[];for(let d=a;d<b;d=step(d))list.push(d);return list}
const nights=range(first,last);
function inflect(n,a,b,c){return n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?b:c}
const countNights=n=>n+' '+inflect(n,'ночь','ночи','ночей');
const countGuests=n=>n+' '+inflect(n,'гость','гостя','гостей');
function quote(a,b,cal){
 if(!nights.includes(a)||(!nights.includes(b)&&b!==last)||a>=b)return null;
 const dates=range(a,b);
 if(dates.some(d=>cal.busy.includes(d)))return null;
 const rest=dates.filter(weekend).length, work=dates.length-rest;
 return {work,rest,total:work*cal.weekday+rest*cal.weekend,length:dates.length};
}
function monthGrid(idx){
 const d=months[idx]+'-01',start=(new Date(d).getUTCDay()+6)%7;
 const end=step(d,new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7),0)).getUTCDate());
 return {dates:range(d,end),start};
}
const one=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>[...root.querySelectorAll(s)];
const logo=`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 36 13 22l12 14H1Zm6 0 6-7 6 7m5-11 10-11 10 11m-18-9 8-11 8 11M34 6v35M23 35l11-12 12 12"/></svg>Тише`;
const arrow=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>`;
all('.brand').forEach(el=>el.innerHTML=logo);
all('[data-arrow]').forEach(el=>el.innerHTML=arrow);
function calendar(root,config){
 const {cal,idx,arrive,leave,onPick,onMonth}=config;
 const choosingEnd=arrive&&!leave;
 const {start,dates}=monthGrid(idx);
 const cells=dates.map((d,i)=>{
  const busy=cal.busy.includes(d);
  const end=choosingEnd&&d>arrive&&!!quote(arrive,d,cal);
  const available=end||(nights.includes(d)&&!busy&&(!choosingEnd||d<=arrive));
  const active=d===arrive||d===leave;
  const between=arrive&&leave&&d>arrive&&d<leave;
  const text=d===leave?'день выезда':d===arrive?'день заезда':!available?'недоступно':end?(busy||d===last?'только выезд':'выезд'):busy?'недоступно':'заезд';
  const classes=['day',ii(i===0,'s'+start),ii(weekend(d),'weekend'),ii(busy,'busy'),ii(end&&(busy||d===last),'exitonly'),ii(between,'inside'),ii(active,'chosen')].filter(Boolean).join(' ');
  return `<button type="button" class="${classes}" data-day="${d}" ${available?'':'disabled'} aria-pressed="${active}" aria-label="${short(d)}, ${text}">${+d.slice(8)}</button>`;
 }).join('');
 const controls=`<div class="month"><button type="button" class="smallctrl prev" data-mo="-1" aria-label="Предыдущий месяц" ${idx===0?'disabled':''}>${arrow}</button><strong aria-live="polite">${monthNames[idx]}</strong><button class="smallctrl" type="button" data-mo="1" aria-label="Следующий месяц" ${idx===3?'disabled':''}>${arrow}</button></div>`;
 root.innerHTML=controls+`<div class="days">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>'<span>'+d+'</span>').join('')}${cells}</div>`;
 root.onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled)return;
  if(btn.dataset.mo){
   onMonth(idx+Number(btn.dataset.mo));
   const replacement=one('[data-mo="'+btn.dataset.mo+'"]',root);
   (replacement?.disabled?one('[data-mo]:enabled',root):replacement)?.focus({preventScroll:true});
  }
  if(btn.dataset.day){
   onPick(btn.dataset.day);
   const picked=one('[data-day="'+btn.dataset.day+'"]',root);
   const target=picked?.disabled?one('#review'):picked||one('[data-day]:enabled',root);
   target?.focus({preventScroll:true});
  }
 };
}
const ii=(c,s)=>c?s:'';

const cal={weekday:8900,weekend:11900,busy:['2026-12-25','2026-12-26','2026-12-31','2027-01-01','2027-01-02','2027-01-07','2027-01-08','2027-01-16','2027-02-13']};
const dialog=one('#picker');
let arrive='',leave='',guests=2,idx=1,stage='';
function price(){return cal&&quote(arrive,leave,cal)}
function update(){
 const q=price();
 one('#heads').textContent=countGuests(guests);
 one('#heads').dataset.number=guests;
 one('#chosen').textContent=arrive?short(arrive)+' → '+(leave?short(leave):'…'):'Выберите даты';
 one('#costtext').textContent=q?'Итого за '+countNights(q.length):'Весь дом';
 one('#cost').textContent=q?money(q.total):cal?'от '+money(Math.min(cal.weekday,cal.weekend))+' / ночь':'Нет данных';
 one('#go').innerHTML=(q?'К расчёту':'Проверить даты')+' '+arrow;
 all('[data-step]').forEach(btn=>{btn.disabled=(guests===1&&btn.dataset.step==='-1')||(guests===4&&btn.dataset.step==='1')});
 if(cal)one('#rules').textContent='За весь дом для 1–4 гостей. Ночь с пятницы или субботы стоит '+money(cal.weekend)+', в остальные дни '+money(cal.weekday)+'. Доплат за гостей нет.';
}
function draw(title,body,wide=false){
 dialog.innerHTML=`<div class="${wide?'panel':'stage'}"><button class="smallctrl close" aria-label="Закрыть" type="button" data-close>×</button><p class="caps">Демо · Тише</p><h2 tabindex="-1" id="modal-heading">${title}</h2>${body}</div>`;
 if(!dialog.open)dialog.showModal();
 one('#modal-heading').focus({preventScroll:true});dialog.scrollTop=0;
}
function bill(q){
 return `<dl class="calc">${q.work?`<div><dt>${q.work} × ${money(cal.weekday)}</dt><dd>${money(q.work*cal.weekday)}</dd></div>`:''}${q.rest?`<div><dt>${q.rest} × ${money(cal.weekend)}</dt><dd>${money(q.rest*cal.weekend)}</dd></div>`:''}<div><dt>${countNights(q.length)}</dt><dd><strong>${money(q.total)}</strong></dd></div></dl>`;
}
function clear(){arrive='';leave=''}
function onPick(d){
 if(arrive&&!leave&&d>arrive&&quote(arrive,d,cal)){leave=d}
 else{arrive=d;leave='';if(step(d)===last)idx=3}
 redraw();
 if(leave&&innerWidth<=720)one('.side').scrollIntoView({block:'nearest'});
}
function redraw(){
 const q=price();
 calendar(one('#calendar'),{idx,cal,arrive,leave,onPick,onMonth:i=>{idx=i;redraw()}});
 one('#prompt').textContent=arrive?(leave?'Период выбран':'Выберите день выезда'):'Выберите день заезда';
 one('#clear').disabled=!arrive;
 one('#dates').innerHTML=`<b>${arrive?short(arrive):'Заезд'}</b><span>→</span><b>${leave?short(leave):'Выезд'}</b>`;
 one('#rate').innerHTML=q?bill(q):`<p>Пн–чт, вс · ${money(cal.weekday)} за ночь<br>Пт и сб · ${money(cal.weekend)} за ночь</p>`;
 one('#guests').textContent=countGuests(guests);
 one('#review').disabled=!q;
 one('#hint').textContent=leave?'День выезда не входит в стоимость.':idx===3?'1 марта доступно только для выезда.':arrive&&!leave?'Выезд возможен до первой занятой ночи включительно.':'Выберите подряд свободные ночи.';
 update();
}
function pick(){
 stage='dates';
 draw('Даты отдыха',`
 <div class="columns"><div>
 <div class="picker-actions"><strong id="prompt" aria-live="polite"></strong><button id="clear" type="button">Сбросить</button></div>
 <div id="calendar"></div>
 <div class="legend muted"><span>Пт и сб</span><span>Занято</span></div>
 <p class="closed-note muted" id="hint"></p></div>
 <div class="side"><p class="caps">Дом среди сосен</p><div id="dates" class="selected-date" aria-live="polite"></div>
 <div class="picker-actions"><span id="guests"></span><div class="stepper"><button class="smallctrl" data-step="-1" aria-label="Убрать гостя">−</button><button class="smallctrl" data-step="1" aria-label="Добавить гостя">+</button></div></div>
 <div id="rate" aria-live="polite"></div><small>Заезд с 15:00 · Выезд до 12:00<br>Цена указана за весь дом.</small>
 <button class="act" id="review">К расчёту ${arrow}</button></div></div>`,true);
 one('#clear').onclick=()=>{clear();idx=1;redraw();one('[data-day]:enabled',dialog)?.focus()};
 one('#review').onclick=review;
 redraw();
}

function review(){
 const q=price();
 if(!q)return pick();
 stage='review';
 draw('Ваша поездка',`<p>Весь дом · ${countGuests(guests)}</p>
 <p>${short(arrive)} с 15:00 → ${short(leave)} до 12:00</p>${bill(q)}
 <p class="muted">Условный гость · Саша<br>Это пример расчёта. Вводить контакты не нужно.</p>
 <button class="act" id="finish" type="button">Показать итог ${arrow}</button>
 <button class="ghost" type="button" id="back">Изменить даты</button>`);
 one('#back').onclick=pick;
 one('#finish').onclick=()=>{
  stage='done';
  draw('Итог поездки',`<p>${short(arrive)} → ${short(leave)} · ${countGuests(guests)}</p>
   <dl class="calc"><div><dt>${countNights(q.length)}</dt><dd id="total"><strong>${money(q.total)}</strong></dd></div></dl>
   <p id="receipt"><strong>Ничего не отправлено.</strong> Даты не забронированы, оплаты нет.</p>
   <button class="act" type="button" data-close>Готово</button>
   <button class="ghost" type="button" id="reset">Новый расчёт</button>`);
  one('#reset').onclick=()=>{clear();guests=2;idx=1;pick()};
 };
}
dialog.addEventListener('keydown',e=>{
 const day=e.target.dataset.day;
 const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
 if(!day||!delta)return;
 e.preventDefault();
 const next=step(day,delta);
 if(next<first||next>last)return;
 const valid=arrive&&!leave&&next>arrive?!!quote(arrive,next,cal):nights.includes(next)&&!cal.busy.includes(next);
 if(!valid)return;
 if(next.slice(0,7)!==months[idx]){idx=months.indexOf(next.slice(0,7));redraw()}
 one('[data-day="'+next+'"]',dialog)?.focus();
});
document.addEventListener('click',e=>{
 const button=e.target.closest('button');
 if(!button||button.disabled)return;
 if(button.matches('[data-step]')){guests=Math.max(1,Math.min(4,guests+Number(button.dataset.step)));if(stage==='dates'&&dialog.open)redraw();else update()}
 if(button.matches('[data-book]')){if(price()&&button.id==='go')review();else pick()}
 if(button.matches('[data-close]'))dialog.close();
});

dialog.onclose=()=>{stage='';update()};
const gallery=[['interior','Гостиная','Дровяной камин у панорамного окна'],['detail','Утро у окна','Кружка и книга на столе'],['exterior','Дом снаружи','Заснеженные сосны у дома']];
let image=0;
function cycle(offset){
 image=(image+offset+gallery.length)%gallery.length;
 const [src,title,alt]=gallery[image];one('#photo').src='./'+src+'.webp';one('#photo').alt=alt;
 one('#picname').textContent='0'+(image+1)+' / 03 · '+title;
}
one('#previous').onclick=()=>cycle(-1);one('#next').onclick=()=>cycle(1);
update();

})();
