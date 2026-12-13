const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
function toggleMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(!links.classList.contains('open'));
links.onclick = () => toggleMenu(false);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const fields = ['.firm h3','#staff','.firm .ring','.reason b','.reason p','.details']
  .map(selector => document.querySelector(selector));
const profiles = [
  fields.map(field => field.textContent),
  ['ООО «МосДорСтрой»','Строительство дорог · 41 сотрудник','78','Дорожные работы','Компания платит налоги. Узнайте, планирует ли подрядчик обновить парк техники к сезону.','+7 (495) 222-33-44 · mosdorstroy.ru'],
  ['ООО «ПромСтройМонтаж»','Строительство зданий · 7 сотрудников','58','Небольшая команда','Уточните, работает ли компания на собственной технике или привлекает подрядчиков.','+7 (495) 101-20-30 · info@promstroymontazh.ru'],
  ['ООО «ДорСтройИмпульс»','Строительство дорог · 2 сотрудника','22','Банкротство','В реестре есть сведения о банкротстве. Проверьте статус компании перед переговорами.','ИНН 7700000022']
];
const buttons = document.querySelectorAll('.filters button');
function selectProfile(index) {
  buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(index === i)));
  fields.forEach((field,i) => field.textContent = profiles[index][i]);
  fields[2].style.setProperty('--progress', profiles[index][2] + '%');
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelector("#profile").animate([{opacity:0.35,transform:"translateY(4px)"},{opacity:1,transform:"none"}],{duration:200,easing:"ease-out"});
  }
}
buttons.forEach((button,i) => button.onclick = () => selectProfile(i));
const examples = [
  ['Строительные фирмы','Дорожные службы','Карьеры','Прокат техники'],
  ['Кофейни','Отели','Операторы вендинга','Рестораны'],
  ['Пекарни','Фабрики готовой еды','Интернет-магазины','Службы доставки']
];
const products = document.querySelectorAll('.products button');
const flow = document.querySelector('.flow');
const buyers = document.querySelectorAll('.buyers li');
const insights = [
  ['Предложите экскаватор для подготовки котлованов. Уточните, какие объекты подрядчик начинает в этом сезоне.',
   'Спросите, какую технику планируют обновить перед ремонтом дорог.',
   'Для погрузки породы важны объём ковша и производительность за смену. Начните с этих параметров.',
   'Предложите пополнить парк моделями, на которые у проката чаще всего не хватает свободных машин.'],
  ['Кофейни регулярно закупают зерно для эспрессо. Предложите пробную партию и обсудите график обжарки.',
   'Уточните, сколько чашек подают на завтраках. Это поможет рассчитать месячный объём поставки.',
   'Предложите проверить зерно на автоматах оператора и сравнить себестоимость одной чашки.',
   'Предложите дегустацию для команды ресторана и подберите смесь к десертному меню.'],
  ['Предложите бумажные пакеты под размеры хлеба и коробки для выпечки.',
   'Уточните формат фасовочной линии и предложите подходящие лотки для готовых блюд.',
   'Запросите размеры самых частых отправлений. Подберите коробки, которые сократят расход наполнителя.',
   'Предложите испытать упаковку на реальном маршруте и проверить, как она выдерживает перевозку.']
];
const graphButtons = [...buyers].map(li => {
  const button = document.createElement('button');
  li.replaceChildren(button);
  return button;
});
let current = 1;
function chooseBuyer(i) {
  graphButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  document.querySelector('.insight strong').textContent=examples[current][i];
  document.querySelector('.insight p').textContent=insights[current][i];
  flow.querySelectorAll('g').forEach((group,j)=>group.classList.toggle('selected',i===j));
}
function pickProduct(active) {
  current=active;
  products.forEach((button,i) => button.setAttribute('aria-pressed',String(i===active)));
  const source=(active+.5)*340/3;
  const paths=[];
  graphButtons.forEach((label,i)=>{
    label.textContent=examples[active][i];
    const end=(i+.5)*85;
    paths.push('<g>');
    for(let n=0;n<40;n++){
      const t=n/39;
      const arch=(i<2?-1:1)*(95*t-30);
      const bend=200+160*t;
      paths.push('<path d="M0 '+source+' C '+bend+' '+(source+arch)+' '+(550-300*t)+' '+(end-arch*1.6)+' 700 '+end+'"/>');
    }
    paths.push('</g>');
  });
  const doc=new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">'+paths.join('')+'</svg>','image/svg+xml');
  if(!flow.children.length) flow.replaceChildren(...doc.documentElement.children);
  else {
    const next=doc.querySelectorAll('path');
    flow.querySelectorAll('path').forEach((path,i)=>path.setAttribute('d',next[i].getAttribute('d')));
  }
  chooseBuyer(0);
}
graphButtons.forEach((b,i)=>{
  b.onclick=()=>chooseBuyer(i);
  b.onpointerenter=()=>flow.children[i].classList.add('lit');
  b.onpointerleave=()=>flow.children[i].classList.remove('lit');
});
products.forEach((button,i)=>button.onclick=()=>pickProduct(i));
pickProduct(1);

// One dot per company, on the same scale for all three reports.
document.querySelectorAll('.matrix').forEach(matrix => {
  for (let n=0; n<50; n++) {
    const dot = document.createElement('i');
    if (n < Number(matrix.dataset.count)) dot.className='filled';
    matrix.append(dot);
  }
});

function drawLine(host, d) {
  const path = document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d', d);
  host.append(path);
}
const [suppliers, rivals, market] = document.querySelectorAll('.directions svg');
const closing = document.querySelector('.finish svg');
for (let i=0; i<=32; i++) {
  const t=i/32;
  const y=18+82*t;
  drawLine(suppliers, 'M180 '+y+' l112 41 -112 41 -112 -41 Z');
  const angle=t*Math.PI;
  const x=180+45*Math.cos(angle);
  const w=30+64*Math.sin(angle);
  drawLine(rivals, 'M'+x+' 16 a'+w+' 84 0 1 1 -0.01 0Z');
  const ridge=[];
  for (let j=0;j<=120;j++) {
    const k=j/120;
    const z=110*Math.exp(-Math.pow((k-.35-.33*t)*6,2))+48*Math.exp(-Math.pow((k-.72+.49*t)*8,2));
    ridge.push((j?'L':'M')+(30+k*257+43*t)+' '+(132+t*58-z*(.8+.2*Math.sin(Math.PI*t))));
  }
  drawLine(market,ridge.join(' '));
  drawLine(closing,'M-40 '+(20+380*t)+' C250 '+(510-530*t)+' 245 '+(40+260*t)+' 460 422 M1480 '+(355-380*t)+' C1190 '+(-130+530*t)+' 1195 '+(340-260*t)+' 980 -42');
}
