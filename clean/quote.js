'use strict';
const $=selector=>document.querySelector(selector);
const jobs={
  holiday:{title:'К празднику',price:95,blurb:'Освежим комнаты и подготовим кухню к встрече гостей.',features:['Вытрем пыль, ручки и плинтусы','Вымоем пол, зеркала и сантехнику','Очистим фасады кухни и плиту']},
  party:{title:'После гостей',price:110,blurb:'Расчистим стол и приведём в порядок квартиру после застолья.',features:['Соберём мусор и упаковку','Вымоем посуду за один приём','Очистим пол, кухню и санузел']},
  routine:{title:'Регулярная',price:70,blurb:'Поддержим чистоту между большими уборками. Расчёт за один визит.',features:['Соберём пыль на доступных поверхностях','Пропылесосим и вымоем пол','Протрём раковины, плиту и столешницы']},
};
const extras={
  oven:{title:'Духовка внутри',price:650},
  fridge:{title:'Холодильник внутри',price:750},
  linen:{title:'Смена постельного белья',price:300},
};
const defaults=Object.fromEntries(Object.entries({...jobs,...extras}).map(([k,item])=>[k,item.price]));
function estimate(rate,kind,m2,options){
  return m2*rate[kind]+options.reduce((n,k)=>n+rate[k],0);
}
const rub=n=>new Intl.NumberFormat('ru-RU',{useGrouping:'always'}).format(n)+'\u00a0₽';
const wipe=$('#wipe');
if(wipe){
  let touched=false;
  const draw=()=>{
    $('.scene').style.setProperty('--pos',wipe.value+'%');
    $('.badges span:first-child').hidden=Number(wipe.value)<25;
    $('.badges span:last-child').hidden=Number(wipe.value)>75;
    wipe.setAttribute('aria-valuetext','До уборки '+wipe.value+'%, после уборки '+(100-wipe.value)+'%');
  };
  wipe.onfocus=()=>{touched=true};
  wipe.oninput=()=>{touched=true;draw()};
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  function scroll(){
    if(touched)return;
    const rect=$('.scene').getBoundingClientRect();
    wipe.value=media.matches?44:44-Math.min(44,Math.max(0,-rect.top+50)/rect.height*68);
    draw();
  }
  scroll();media.onchange=scroll;window.addEventListener('scroll',scroll,{passive:true});
}
const calc=$('#calc');
const choices=Object.entries(jobs).map(([id,j],i)=>'<label class="type"><input type="radio" name="kind" value="'+id+'" '+(i===0?'checked':'')+'><span>'+j.title+'<b>'+rub(j.price)+'/м²</b></span></label>').join('');
const options=Object.entries(extras).map(([id,j])=>'<label class="extra"><input type="checkbox" name="extra" value="'+id+'">'+j.title+'<span>+ '+rub(j.price)+'</span></label>').join('');
const days=['Свободно','Свободно','Занято'].map((state,i)=>
  '<label class="type"><input type="radio" name="day" '+(['checked','','disabled'][i])+'><span><time></time><b>'+state+'</b></span></label>').join('');
$('#min').textContent='от '+rub(Math.min(...Object.values(jobs).map(o=>o.price))*20);
calc.innerHTML=`
<div id="plan"><div class="params">
<fieldset><legend>Вид уборки</legend><div class="types">${choices}</div><div id="details"></div></fieldset>
<fieldset><legend>Площадь квартиры</legend>
<div class="scale"><input type="range" id="slider" aria-label="Площадь квартиры в квадратных метрах" min="20" max="200" value="50"><div class="precise"><button id="minus" type="button" aria-label="Уменьшить на 1 м²">−</button><output id="area" for="slider">50 м²</output><button type="button" id="plus" aria-label="Увеличить на 1 м²">+</button></div></div><p class="hint">От 20 до 200 м²</p></fieldset>
<fieldset><legend>Дополнительно</legend>${options}</fieldset></div>
<div class="summary"><h3>Ваша уборка</h3><div id="total" aria-live="polite"></div>
<fieldset><legend>Желаемый день</legend><div class="days">${days}</div><p class="hint" id="dayNote" role="status" hidden></p></fieldset>
<p class="hint">Демо без записи и оплаты. Цены и даты приведены для примера.</p>
<button type="button" class="primary" id="finish">Посмотреть смету <span aria-hidden="true">↗</span></button></div></div>
<section class="summary accepted" hidden tabindex="-1" aria-labelledby="heading">
<h3 id="heading">Смета · Демо</h3>
<p id="selection" class="chosen"></p>
<div id="receipt"></div>
<p class="hint">Ничего не отправлено. Заявка не создана, выезд не назначен.</p>
<div class="btns"><button type="button" id="back" class="primary">Изменить расчёт</button><button type="button" id="again" class="pill">Новый расчёт</button></div>
</section>`;
const dayInputs=[...calc.querySelectorAll('[name=day]')];
const dayKey=date=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
let calendarDay='',midnightTimer;
function refreshDays(){
  const now=new Date(), today=dayKey(now);
  const localDay=(offset,hour)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset,hour);
  clearTimeout(midnightTimer);
  midnightTimer=setTimeout(refreshDays,localDay(1,0)-now+50);
  if(today===calendarDay)return;
  const previous=$('[name=day]:checked')?.value;
  const firstRender=!calendarDay;
  calendarDay=today;
  dayInputs.forEach((input,i)=>{
    const date=localDay(i+1,12), key=dayKey(date);
    const label=input.parentElement.querySelector('time');
    input.value=label.dateTime=key;
    label.textContent=date.toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
    input.dataset.date=date.toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
    input.setAttribute('aria-label',input.dataset.date+(input.disabled?', занято':', свободно'));
    input.checked=!input.disabled&&(firstRender?i===0:key===previous);
  });
  update();
  if($('#plan').hidden&&$('#finish').disabled){
    showReceipt(false);
    dayInputs[0].focus();
  }
}
function update(){
  const m2=Number($('#slider').value);
  $('#minus').disabled=m2<=20; $('#plus').disabled=m2>=200; const kind=$('[name=kind]:checked').value;
  const job=jobs[kind], parts=[...document.querySelectorAll('[name=extra]:checked')].map(e=>e.value);
  const date=$('[name=day]:checked:not(:disabled)')?.dataset.date;
  $('#finish').disabled=!date;
  const note=$('#dayNote');
  if(note.hidden!==Boolean(date)){
    note.hidden=Boolean(date);
    note.textContent=date?'':'Выбранный день уже недоступен. Выберите другую дату.';
  }
  $('#area').textContent=m2+' м²';
  $('#slider').setAttribute('aria-valuetext',m2+' м²');
  $('#details').innerHTML='<p>'+job.blurb+'</p><ul>'+job.features.map(f=>'<li>'+f+'</li>').join('')+'</ul>';
  const breakdown=`<div class="line"><span>${m2} м² × ${rub(job.price)}</span><b>${rub(m2*job.price)}</b></div>`+
    parts.map(k=>'<div class="line"><span>'+extras[k].title+'</span><b>'+rub(extras[k].price)+'</b></div>').join('')+
    '<div class="line sum">Итого <strong>'+rub(estimate(defaults,kind,m2,parts))+'</strong></div>';
  $('#total').innerHTML='<p>'+job.title+'</p>'+breakdown;
  $('#selection').textContent=date?job.title+' · '+date:'';
  $('#receipt').innerHTML=breakdown;
}
$('#plan').oninput=()=>{refreshDays();update();}; $('#minus').onclick=()=>{$('#slider').stepDown();update();}; $('#plus').onclick=()=>{$('#slider').stepUp();update();};
function showReceipt(final){
  $('#plan').hidden=final;
  $('.accepted').hidden=!final;
  const target=final?$('.accepted'):$('#price');
  target.focus({preventScroll:true});
  target.scrollIntoView({block:final?'center':'start',behavior:'instant'});
}
$('#finish').onclick=()=>{
  refreshDays();
  if(!$('#finish').disabled)showReceipt(true);
  else dayInputs[0].focus();
};
$('#back').onclick=()=>{refreshDays();showReceipt(false);};
$('#again').onclick=()=>{
  refreshDays();
  $('#slider').value='50';
  document.querySelectorAll('#plan input:not([type=range])').forEach(el=>{el.checked=el.defaultChecked;});
  update();showReceipt(false);
};
document.querySelectorAll('a[href="#price"]').forEach(a=>a.onclick=()=>{refreshDays();if($('#plan').hidden)showReceipt(false)});
window.addEventListener('pageshow',refreshDays);
window.addEventListener('focus',refreshDays);
document.addEventListener('visibilitychange',refreshDays);
refreshDays();
