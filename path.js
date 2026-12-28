'use strict';

if (location.hash==='#today' || location.hash==='#roadmap') location.replace('session.html#lessons');

const exams = [
  [['Где до?', 'Слева от пары чёрных', 'Справа от тройки', 'Между двумя чёрными'],['Вторую линию скрипичного ключа занимает…','Соль первой октавы','Фа малой октавы','До первой октавы'],'Найди C4 и F3. Прочитай пять новых нот без подсказки.','Запиши до первой октавы в двух ключах и по две соседние ноты.'],
  [['Сколько восьмых в четверти с точкой?','3','2','4'],['Сколько четвертей в полном такте 3/4?','3','4','6'],'Прохлопай два такта 3/4 с паузой, сохраняя счёт.','Запиши два такта 3/4 с четвертной паузой и нотой с точкой.'],
  [['Какой знак в фа мажоре?','Си♭','Фа♯','Ре♯'],['Что повышается в гармоническом миноре относительно натурального?','VII','VI','IV'],'Сыграй фа мажор и ми гармонический минор вверх и вниз без остановки.','Выпиши обе гаммы, обведи полутоны и отметь повышенную ступень.'],
  [['Интервал от до вверх до ми♭','Малая терция','Большая терция','Кварта'],['Обращение чистой квинты','Чистая кварта','Малая секста','Чистая октава'],'Узнай на слух четыре из пяти интервалов и пропой их.','Запиши три интервала с обращениями. Ниже запиши двухтактовый диктант.'],
  [['Бас в C/E','Ми','Соль','До'],['Доминанта в соль мажоре','D','C','F'],'Соедини I–IV–V–I в фа мажоре, удерживая общие ноты там, где они есть.','Запиши оборот и подпиши бас и все обращения.'],
  [['Сколько крупных долей обычно в 6/8?','2','3','6'],['Что делает связующая лига?','Складывает длительности','Усиливает атаку','Разделяет фразы'],'Сыграй два такта 6/8 обеими руками без потери крупных долей.','Напиши мелодию в 6/8 поверх баса по две ноты на такт.'],
  [['Какая нота отличает D7 от Dm7?','Фа♯ вместо фа','До♯ вместо до','Си вместо ля'],['Что отличает до лидийский от до мажора?','Фа♯','Си♭','Ми♭'],'Сыграй C–D7–G–C и перенеси в фа мажор без подсказки.','Выпиши оба оборота. Стрелками покажи разрешения хроматических звуков.'],
  [['Какая форма содержит возвращение раздела A после B?','ABA','AB','ABC'],['Какой приём повторяет мотив на другой высоте в цепочке?','Секвенция','Затакт','Синкопа'],'Сыграй восемь тактов с контрастом двух фраз и придумай продолжение.','Запиши вопрос и ответ. Подпиши гармонии и обозначь кульминацию.']
];

const saved=getLessonProgress();
const passed=new Set(Array.isArray(saved.passed)?saved.passed.filter(n=>Number.isInteger(n) && exams[n]):[]);
const stages=bookCatalog.filter(([url])=>url.startsWith('course.html#step-'));
options('exam',stages.map(([,title],i)=>(i+1)+' · '+title));
const requested=Number(new URLSearchParams(location.search).get('exam'))-1;
function drawExam(i) {
  const [a,b,task]=exams[i];
  byId('questions').replaceChildren(...[a,b].map(([q,...answers],j)=>{
    const label=document.createElement('label');
    label.className='choose';
    label.textContent=q;
    const select=document.createElement('select');
    select.name='q'+j;
    select.required=true;
    const first=Math.floor(Math.random()*3);
    select.add(new Option('Выбери ответ',''));
    for(let k=0;k<3;k++) select.add(new Option(answers[(first+k)%3],(first+k)%3));
    label.append(select);
    return label;
  }));
  byId('performance').textContent=task+' Получилось.';
  byId('performed').checked=false;
  byId('revise').href=stages[i][0];
  byId('practical').href=['training.html#reading','practice.html#rhythm-dictation-title','practice.html#scale-title',
    'practice.html#ear-title','studio.html#chords','training.html?study=arr-morning&to=1#trainer',
    'course.html#lesson-20','course.html#lesson-22'][i];
  byId('verdict').textContent='';
  byId('passed').textContent='Зачтено · '+passed.size+' из 8'+(passed.has(i)?' · Эта ступень сдана':'');
  sheets([i]);
}
function sheets(indexes) {
  byId('sheets').replaceChildren(...indexes.map(i=>{
    const sheet=document.createElement('div');
    sheet.className='sheet';
    const staves='<svg viewBox="0 0 740 130" aria-label="Два пустых нотных стана">'+[0,70].flatMap(y=>[0,1,2,3,4].map(k=>'<path stroke="black" d="M0 '+(y+10+k*10)+'h740"/>')).join('')+'</svg>';
    sheet.innerHTML='<p class="kicker">Клавир · Рабочая тетрадь</p><h3>Лист '+(i+1)+' · '+stages[i][1]+'</h3>'+
      '<p>Дата ___________ Темп _______</p><p>'+exams[i][3]+'</p>'+staves.repeat(4)+
      '<p><b>За инструментом.</b> '+exams[i][2]+'</p><p>Завтра повторю ____________________________________</p>';
    return sheet;
  }));
}
byId('exam-form').onsubmit=e=>{
  e.preventDefault();
  const i=+byId('exam').value;
  const errors=Array.from(byId('questions').querySelectorAll('select')).flatMap((s,j)=>s.value==='0'?[]:['Вопрос '+(j+1)+' — '+exams[i][j][1]+'.']);
  if(!byId('performed').checked) errors.push('Осталась практическая часть.');
  if(!errors.length) {
    passed.add(i);
    saveLessonProgress({passed:[...passed]},byId('exam-status'));
    byId('passed').textContent='Зачтено · '+passed.size+' из 8';
  }
  byId('verdict').textContent=errors.join(' ') || 'Зачёт! Перейди к следующей ступени.';
};
byId('exam-form').onchange=()=>byId('verdict').textContent='';
listen('exam',el=>drawExam(+el.value),'change');
function printSheets(all) {
  if(all) sheets(exams.map((_,i)=>i));
  byId('workbook').classList.add('paper');
  byId('sheets').classList.add('print-area');
  document.body.classList.add('print-focus');
  window.print();
}
window.addEventListener('afterprint',()=>{
  document.body.classList.remove('print-focus');
  sheets([+byId('exam').value]);
});
listen('worksheet',()=>printSheets(false));
listen('all-sheets',()=>printSheets(true));
byId('exam').selectedIndex=exams[requested]?requested:0;
drawExam(+byId('exam').value);
