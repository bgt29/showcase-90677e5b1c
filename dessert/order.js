'use strict';
const get = selector => document.querySelector(selector);
const products = [
  ['Имбирное печенье','8 штук','Пряное песочное тесто, корица, имбирь и тонкие линии сахарной глазури.',1250,'cookie','Коробка пряного печенья'],
  ['Малина и ваниль','6 тарталеток','Хрустящая песочная основа, крем с ванилью и свежая малина.',2150,'tarts','Тарталетки с малиной'],
  ['Трюфели','12 конфет','Ганаш из тёмного шоколада и сливок, обсыпанный какао.',1680,'chocolate','Трюфели с тёмным шоколадом']
];
const days = [...document.querySelectorAll('.pickup-strip button')];
const wishes = [...document.querySelectorAll('.wishes button')];
const options = products.map(([name,size,about,price,photo], i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<img alt="" width="58" height="58" src="./assets/'+photo+'.webp"><span>'+name+'<small>'+size+'</small></span><b>'+money(price)+'</b><i aria-hidden="true">✓</i>';
  button.onclick = () => { selected = i; render(); };
  get('#products').append(button);
  return button;
});
let selected = 1, wish = 0, step = 0, wishPicked = false;
let today = '', pickup = '', slots = [], timer;
const months = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const shortMonths = ['янв.','февр.','мар.','апр.','мая','июня','июля','авг.','сент.','окт.','нояб.','дек.'];
function key(date){
  const pair = n => String(n).padStart(2,'0');
  return date.getFullYear()+'-'+pair(date.getMonth()+1)+'-'+pair(date.getDate());
}
function drawBadge(){
  const badge = get('.bake-picture figcaption');
  const open = slots.slice(0,3);
  const numbers = group => group.map(s => s.number).join(' · ');
  const first = open.filter(s => s.month===open[0].month);
  const rest = open.slice(first.length);
  const line = group => numbers(group)+' '+shortMonths[group[0].month];
  badge.querySelector('strong').textContent = rest.length ? line(first) : numbers(open);
  badge.lastElementChild.textContent = rest.length ? line(rest) : months[first[0].month];
  badge.setAttribute('aria-label','Самовывоз: '+open.map(s => s.full).join(', '));
}
function refreshDates(){
  const now = new Date();
  const stamp = key(now);
  clearTimeout(timer);
  const midnight = new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  timer = setTimeout(syncDates,midnight-now+50);
  if(stamp===today) return false;
  slots = days.map((button,i) => {
    // Календарные дни по местному времени, в том числе при переводе часов.
    const d = new Date(now.getFullYear(),now.getMonth(),now.getDate()+1+i,12);
    const number = d.getDate(), month = d.getMonth(), label = number+' '+months[month];
    const full = label+' '+d.getFullYear();
    button.dataset.day = key(d);
    button.querySelector('b').textContent = number;
    button.querySelector('small').textContent = months[month];
    button.setAttribute('aria-label',full+', '+button.querySelector('span').textContent);
    return {id:key(d),number,month,label,full};
  });
  drawBadge();
  if(!today) pickup = slots[0].id;
  else if(!slots.some((slot,i)=>!days[i].disabled && slot.id===pickup)){
    pickup = '';
    step = 0;
  }
  today = stamp;
  return true;
}
function syncDates(){
  if(refreshDates()) render();
}
window.addEventListener('pageshow',syncDates);
window.addEventListener('focus',syncDates);
document.addEventListener('visibilitychange',syncDates);
function money(n){return n.toLocaleString('ru-RU',{useGrouping:'always'})+' ₽';}
function mark(buttons, active){
  buttons.forEach((b,i) => b.setAttribute('aria-pressed', String(i===active)));
}
function render(){
  const [name,size,about,price,photo,alt] = products[selected];
  refreshDates();
  const day = slots.findIndex(slot=>slot.id===pickup);
  const slot = slots[day];
  const date = slot ? slot.label : '';
  if(!wishPicked && slot){
    const festive = (slot.month===11 && slot.number>=15) || (slot.month===0 && slot.number<=8);
    wishes[0].textContent = festive ? 'С Новым годом!' : 'С праздником!';
  }
  const phrase = wishes[wish].textContent;
  mark(days,day); mark(options,selected); mark(wishes,wish);
  get('#photo').src = './assets/'+photo+'.webp';
  get('#photo').alt = alt;
  get('[data-selection]').textContent = name;
  get('[data-size]').textContent = size;
  get('#details').textContent = about;
  get('#expired').hidden = !!slot;
  get('#current').textContent = slot ? 'Самовывоз '+date : 'Прежняя дата недоступна.';
  get('#next-label').textContent = slot ? 'К оформлению' : 'Выбрать дату';
  get('#price').hidden = !slot;
  get('#price').textContent = money(price);
  get('#item').textContent = name+' · '+size;
  get('#date').textContent = slot ? date+', с 14 до 18' : '';
  get('#message').textContent = phrase;
  get('#total').textContent = money(price);
  get('#card').textContent = wish===2 ? 'Коробка с лентой, без открытки' : phrase;
  get('#card').classList.toggle('plain',wish===2);
  get('#catalog').hidden = step!==0;
  get('#review').hidden = step!==1;
  get('#done').hidden = step!==2;
  get('#summary').hidden = step===0;
  get('#actions').hidden = step!==1;
  get('#reset').hidden = step!==2;

}
function show(next,target='#gift'){
  refreshDates();
  if(next && !pickup){ next=0; target='#pickup'; }
  step = next;
  render();
  get(target).focus({preventScroll:true});
  get(target).scrollIntoView({block:'start'});
}
days.forEach(button => button.onclick = () => {
  const requested = button.dataset.day;
  refreshDates();
  if(!days.some(b => !b.disabled && b.dataset.day===requested)){
    pickup = '';
    show(0,'#pickup');
    return;
  }
  pickup = requested;
  show(0);
});
wishes.forEach((button,i) => button.onclick = () => { wish=i; wishPicked=i===0; render(); });
get('#next').onclick = () => show(1);
get('#back').onclick = () => show(0);
get('#finish').onclick = () => show(2);
function reset(target) {
  refreshDates();
  selected=1;pickup=slots[0].id;wish=0;wishPicked=false;
  show(0,target);
}
get('#reset').onclick = () => reset('#pickup');
get('#start').onclick = () => { if(step===2) reset('#gift'); else show(0); };
get('.city').onclick = () => { if(step===2) reset('#pickup'); };
render();
