'use strict';
const get = selector => document.querySelector(selector);
const products = [
  ['Имбирное печенье','8 штук','Пряное песочное тесто, корица, имбирь и тонкие линии сахарной глазури.',1250,'cookie','Коробка пряного печенья'],
  ['Малина и ваниль','6 тарталеток','Хрустящая песочная основа, крем с ванилью и свежая малина.',2150,'tarts','Тарталетки с малиной'],
  ['Трюфели','12 конфет','Ганаш из тёмного шоколада и сливок, обсыпанный какао.',1680,'chocolate','Трюфели с тёмным шоколадом']
];
const days = [...document.querySelectorAll('[data-day]')];
const wishes = [...document.querySelectorAll('.wishes button')];
const options = products.map(([name,size,about,price,photo], i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<img alt="" width="58" height="58" src="./assets/'+photo+'.webp"><span>'+name+'<small>'+size+'</small></span><b>'+money(price)+'</b><i aria-hidden="true">✓</i>';
  button.onclick = () => { selected = i; render(); };
  get('#products').append(button);
  return button;
});
let selected = 1, day = 0, wish = 0, step = 0;
function money(n){return n.toLocaleString('ru-RU',{useGrouping:'always'})+' ₽';}
function mark(buttons, active){
  buttons.forEach((b,i) => b.setAttribute('aria-pressed', String(i===active)));
}
function render(){
  const [name,size,about,price,photo,alt] = products[selected];
  const date = days[day].dataset.day+' декабря';
  const phrase = wishes[wish].textContent;
  mark(days,day); mark(options,selected); mark(wishes,wish);
  get('#photo').src = './assets/'+photo+'.webp';
  get('#photo').alt = alt;
  get('[data-selection]').textContent = name;
  get('[data-size]').textContent = size;
  get('#details').textContent = about;
  get('#current').textContent = 'Самовывоз '+date;
  get('#price').textContent = money(price);
  get('#item').textContent = name+' · '+size;
  get('#date').textContent = date+', с 14 до 18';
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
  step = next;
  render();
  get(target).focus({preventScroll:true});
  get(target).scrollIntoView({block:'start'});
}
days.forEach((button,i) => button.onclick = () => { day=i; show(0); });
wishes.forEach((button,i) => button.onclick = () => { wish=i; render(); });
get('#next').onclick = () => show(1);
get('#back').onclick = () => show(0);
get('#finish').onclick = () => show(2);
function reset(target) {
  selected=1;day=0;wish=0;
  show(0,target);
}
get('#reset').onclick = () => reset('#pickup');
get('#start').onclick = () => { if(step===2) reset('#gift'); else show(0); };
get('.city').onclick = () => { if(step===2) reset('#pickup'); };
render();
