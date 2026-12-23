'use strict';

// Each row supplies six days with a reading, a technical task and a musical goal.
const months = [
  ['Первые ноты','Нужен только инструмент или экранная клавиатура.'],
  ['Две руки','Опоры до и соль, счёт четвертями и паузы.'],
  ['Гаммы и бас','Два такта без остановок с басом на первую долю.'],
  ['Игра по слуху','Узнаёшь мажор и минор, находишь I, IV и V.'],
  ['Голоса и краски','Удерживаешь пульс при смене позиции и слышишь бас.'],
  ['Свой концерт','Можешь сыграть и изменить короткую фразу обеими руками.']
];
const units = [
  ['Первая мелодия',1,'school.html#seat','Найди до у пары чёрных, затем ми и соль.','arr-joy','Сыграй ми–ми–фа–соль правой рукой пальцами 3–3–4–5.'],
  ['Ориентиры в двух ключах',2,'piano.html#clef-map','Найди C4, G4 и F3 без подсказки.','arr-joy','Прочитай второй такт и соедини его с первым.'],
  ['Шаг и скачок',3,'hands.html','Сравни две аппликатуры фразы.','arr-morning','Найди первый скачок и спой его до игры.'],
  ['Ровный пульс',4,'training.html#pulse','Чередуй половинные и четверти под счёт.','arr-joy','Удержи бас первого такта на четыре доли.'],
  ['Размер и пауза',5,'practice.html#rhythm-title','Простучи две группы по три и три по две.','arr-joy','Прохлопай четвёртый такт, сыграй четыре такта правой.'],
  ['Один бас на такт',6,'training.html#both','Сыграй четыре четверти поверх целой.','arr-joy','Держи до и соль левой по такту под мелодией.'],
  ['Чёрные клавиши',7,'piano.html','Сыграй фа–фа♯–соль в трёх октавах.','song-birch','Отметь ключевой знак и назови затронутую клавишу.'],
  ['Свет и тень',8,'practice.html#scale-title','Сравни до–ми–соль и до–ми♭–соль.','arr-lake','Спой первые три разные ноты и найди их интервалы.'],
  ['Тоника',9,'course.html#find-key','Построй тоники соль мажора и ми минора.','petzold-minuet','Сыграй первую долю каждого из четырёх тактов.'],
  ['Трезвучие',13,'studio.html#chords','Собери C, F и G правой рукой от основного тона.','song-garden','Замени бас первого такта подходящим трезвучием.'],
  ['Перенос большого пальца',8,'hands.html','Пройди до мажор до октавы и назад.','petzold-minuet','Разбери переход со второго такта на третий.'],
  ['Обращения',14,'studio.html#chords','Найди три положения C и назови бас.','bach-prelude','Собери первые пять звуков в созвучие по рукам.'],
  ['Арпеджио',15,'hands.html?motion=3#fingers','Сыграй до–ми–соль–до и обратно каждой рукой.','bach-prelude','Сравни первый и второй такты, оставь общие звуки.'],
  ['Педаль',17,'training.html#pedal','Сними педаль при смене C на F, затем нажми вновь.','gymnopedie','Сравни первые две гармонии с педалью и без неё.'],
  ['Первые аккомпанементы',18,'arrange.html#patterns','Чередуй бас и трезвучие в 3/4.','griboyedov-waltz','Удержи лёгкие вторую и третью доли в басу.'],
  ['Мелодия на слух',10,'ear.html#by-ear','Пропой два соседних звука, затем скачок на терцию.','song-seni','Подбери затакт до просмотра нот.'],
  ['Тяготения',11,'listening.html#voice','Спой си–до, затем фа–ми на одном дыхании.','arr-joy','Подбери на слух ответ, закончи на до.'],
  ['Диктант',12,'ear.html#dictation-lab','Запиши два такта в два приёма — ритм и высота.','arr-spring','Запиши первый мотив и сравни с нотами.'],
  ['Бас и гармония',15,'listening.html','Спой бас до–фа–соль–до перед игрой.','song-birch','Подбери бас первых двух тактов и сравни с обработкой.'],
  ['Транспонирование',20,'ear.html#by-ear','Перенеси до–ре–ми–соль от фа.','arr-joy','Сыграй начало от ля в фа мажоре с си-бемолем.'],
  ['Два против трёх',16,'training.html#poly','Раздели шесть импульсов на двойки и тройки.','debussy-arabesque','Разбери одну долю по рукам и соедини.'],
  ['Канон',23,'theory.html#counterpoint','Спой второй голос через такт после первого.','bach-invention','Выдели каждое вступление темы.'],
  ['Ведение голосов',19,'theory.html#voice-leading','Разреши си в до, а фа в ми в обороте G7–C.','chopin-prelude','Спой линию, которая движется внутри аккордов.'],
  ['Краски лада',21,'writing.html#emotion','Сравни ступени VI в натуральном и дорийском миноре.','satie-gnossienne','Сыграй мелодию с двумя вариантами динамики.'],
  ['Дыхание фразы',22,'school.html#expression','Выдели вершину четырёхзвучного мотива.','tchaikovsky-old-french-song','Обозначь границу фразы и сними руки вместе.'],
  ['Вариация',22,'writing.html#composition','Повтори мотив с другим ритмом.','arr-joy','Придумай вариант первых двух тактов.'],
  ['Импровизация',21,'ensemble.html#band','Сыграй вопрос на до–ре–ми–соль–ля.','arr-canon','Оставь линию баса и сочини ответ правой.'],
  ['Собственная пьеса',23,'editor.html','Запиши два такта для каждой руки.','petzold-minuet','Заимствуй размер и придумай свою мелодию в 3/4.'],
  ['Генеральная репетиция',24,'analysis.html#memory','Начни три знакомые фразы с середины.','song-birch','Подготовь песню и свою миниатюру, проверь переход.'],
  ['Домашний концерт',24,'training.html#takes','Проверь первый аккорд и представь пульс в тишине.','arr-joy','Сыграй тему, любимую пьесу и своё сочинение подряд.']
];
const tracks = [
  ['Пианист',['Спой верхнюю линию.','Подпиши пальцы над скачками.','Сравни связную и отрывистую игру.','Перенеси мелодию в другую руку.','Выдели вершину фразы.','Запиши лучший вариант.']],
  ['Аккомпаниатор',['Найди первую ноту баса.','Пропой её под мелодию.','Сыграй бас на сильной доле.','Подбери созвучие к басу.','Чередуй бас и аккорд.','Спой под своё сопровождение.']],
  ['Композитор',['Выбери три звука темы.','Измени их порядок.','Сделай паузу в мотиве.','Перенеси мотив выше.','Придумай второе окончание.','Запиши свой ответ в редактор.']],
  ['Битмейкер',['Отстучи пульс ногой.','Добавь хлопок на слабую долю.','Раздели доли на восьмые.','Убери один удар перед концом.','Повтори ритм поверх бита.','Сохрани свой ритм в записи.']]
];
// Each route carries one project through the five cycles of a month.
const projects=[
  [
    ['school.html#touch','Сыграй первую мелодию в двух оттенках громкости.'],
    ['training.html#both','Соедини руки в четырёх тактах.'],
    ['school.html#piece','Разучи фразу менуэта с украшением.'],
    ['analysis.html#memory','Начни менуэт с любого из четырёх тактов.'],
    ['theory.html#counterpoint','Покажи два вступления одной темы в инвенции.'],
    ['training.html#takes','Запиши свою концертную программу.']
  ],[
    ['piano.html','Найди один опорный бас под пение.'],
    ['studio.html#chords','Подбери три трезвучия для знакомой песни.'],
    ['arrange.html#patterns','Сравни вальс и разложенные аккорды.'],
    ['ear.html#by-ear','Восстанови сопровождение на слух.'],
    ['arrange.html#versions','Сыграй одну песню в двух стилях.'],
    ['ensemble.html#band','Сыграй под группу и оставь место солисту.']
  ],[
    ['writing.html#composition','Придумай мотив на трёх клавишах.'],
    ['editor.html','Запиши четыре такта с басом.'],
    ['studio.html#compose','Придумай вступление и коду.'],
    ['writing.html#thinking','Сочини вторую мелодию под знакомый верх.'],
    ['writing.html#emotion','Напиши две версии одной сцены.'],
    ['writing.html#composition','Собери законченную пьесу из своих набросков.']
  ],[
    ['beats.html','Составь двухтактовый ритм.'],
    ['training.html#echo','Научись повторять ритм клавишами.'],
    ['beats.html?lofi=74','Сыграй бас под Lo-fi.'],
    ['sound.html#effects','Выдели атаку бочки и освободи место для баса.'],
    ['studio.html#sample','Нарежь свою запись на четыре фразы.'],
    ['writing.html#composition','Собери короткий трек и проверь стыки.']
  ]
];
const phases = [
  ['Знакомство','Послушай образец и спой начало.','Назови первые звуки и покажи их без подсказки.'],
  ['Разбор','Раздели пример на короткие движения.','Повтори каждый фрагмент дважды одинаковыми пальцами.'],
  ['Пульс','Сначала простучи только ритм.','Сыграй в удобном темпе, считая вслух без пауз между нотами.'],
  ['Соединение','Начни с места, где трудно продолжить.','Трижды соедини трудное движение с соседними нотами.'],
  ['Без подсказок','Закрой ноты на первую попытку.','Сравни запись с образцом и укажи одно различие.'],
  ['Мини-концерт','Представь темп до первого звука.','Сыграй целиком без остановок и дослушай последний звук.']
];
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

const key = 'klavir-path-v1';
let saved;
try { saved=JSON.parse(localStorage.getItem(key)); } catch {}
let day=Number.isInteger(saved?.day) && saved.day>=1 && saved.day<=180 ? saved.day : 1;
const done=new Set(Array.isArray(saved?.done)?saved.done.filter(n=>Number.isInteger(n)&&n>=1&&n<=180):[]);
const passed=new Set(Array.isArray(saved?.passed)?saved.passed.filter(n=>exams[n]):[]);
options('month',months.map(([name],i)=>(i+1)+' · '+name));
options('track',tracks.map(t=>t[0]));
if(tracks[saved?.track]) byId('track').selectedIndex=saved.track;
const stages=bookCatalog.filter(([url])=>url.startsWith('course.html#step-'));
options('exam',stages.map(([,title],i)=>(i+1)+' · '+title));
const requested=Number(new URLSearchParams(location.search).get('exam'))-1;
function persist() {
  try { localStorage.setItem(key,JSON.stringify({day,track:byId('track').selectedIndex,done:[...done],passed:[...passed]})); }
  catch { byId('path-status').textContent='Хранилище недоступно. Запиши номер занятия перед выходом.'; }
}
function drawMap() {
  byId('cycles').replaceChildren(...months.map(([name,need],i)=>{
    const card=document.createElement('div');
    card.innerHTML='<h3>'+(i+1)+' · '+name+'</h3><p>Перед началом. '+need+'</p>';
    units.slice(i*5,i*5+5).forEach(([topic],j)=>{
      const start=i*30+j*6+1;
      const link=document.createElement('a');
      link.href='#today';
      link.innerHTML='<span>'+start+'–'+(start+5)+' · '+topic+'</span><small>'+[...done].filter(n=>n>=start&&n<start+6).length+' / 6</small>';
      link.onclick=()=>openDay(start);
      card.append(link);
    });
    return card;
  }));
}
function openDay(n) {
  day=n;
  const month=Math.floor((n-1)/30), phase=(n-1)%6;
  const [topic,lesson,practice,tip,piece,task]=units[Math.floor((n-1)/6)];
  const track=byId('track').selectedIndex;
  const [route,monthly]=projects[track][month];
  const [role,project]=tracks[track];
  const [label,step,goal]=phases[phase];
  const name=bookCatalog.find(([url])=>url.endsWith('#'+piece))[1];
  byId('month').selectedIndex=month;
  options('day',Array.from({length:30},(_,i)=>[month*30+i+1,'День '+(month*30+i+1)]));
  byId('day').value=n;
  byId('focus').textContent='День '+n+' · '+topic+' · '+label;
  byId('count').textContent=done.size+' из 180 занятий';
  byId('journey').value=done.size;
  byId('back').disabled=n===1;
  byId('next').disabled=n===180;
  byId('finish').textContent=done.has(n)?'Снять отметку за день '+n:'Завершить занятие';
  const warm=['Расслабь плечи и найди первую клавишу.','Повтори вчерашние звуки на октаву выше.','Отбей пульс при ♩ = 60.','Сыграй начало медленно и тихо.','Спой первые три звука вчерашнего примера.','Без звука поставь пальцы на исходные клавиши.'];
  const lessonName=bookCatalog.find(([url])=>url==='course.html#lesson-'+lesson)[1];
  const settings=['&hands=right&from=0&to=0','&hands=right&from=0&to=1','&hands=right','&hands=left&from=0&to=0','&hands=right'];
  const unit=Math.floor((n-1)/6);
  const passage=settings[unit] || (unit===10?'&from=1&to=2':unit===19?'&shift=5':'');
  const agenda=[
    ['Разминка · 3 мин','school.html#touch',warm[phase]],
    ['Теория · 5 мин','course.html#lesson-'+lesson,lessonName+'. '+['Прочитай и найди пример.','Перескажи правило своими словами.','Покажи пример на клавишах.','Найди тот же приём в музыке.','Придумай свой пример.','Объясни его воображаемому ученику.'][phase]],
    ['Техника · 5 мин',practice,tip],
    ['Пьеса · 10 мин','training.html?study='+piece+passage+(phase===2?'&view=clap':phase===4?'&view=blind':'')+'#trainer',name+'. '+step+' '+task],
    [role+' · 5 мин',route,monthly+' '+project[phase]],
    ['Домой · 2 мин','session.html#diary','Запиши темп и трудное место. '+(n===180?'Сохрани концерт и выбери следующую цель.':'До следующего занятия мысленно повтори это движение.')]
  ];
  byId('agenda').replaceChildren(...agenda.map(([title,url,text])=>{
    const row=document.createElement('div');
    const link=document.createElement('a'), copy=document.createElement('span');
    link.href=url; link.textContent=title+' ↗'; link.target='_blank'; link.rel='noopener';
    copy.textContent=text;
    row.append(link,copy);
    return row;
  }));
  byId('goal').textContent='Самопроверка. '+goal;
  byId('journal').href='session.html?work='+encodeURIComponent('День '+n+' · '+topic)+'#diary';
  drawMap();
  persist();
}
listen('back',()=>openDay(day-1));
listen('next',()=>openDay(day+1));
listen('day',el=>openDay(+el.value),'change');
listen('month',el=>openDay(+el.value*30+1),'change');
listen('track',()=>openDay(day),'change');
listen('finish',()=>{
  const marked=!done.delete(day);
  if(marked) done.add(day);
  byId('path-status').textContent=done.size===180?'Все занятия пройдены!':marked?'День '+day+' завершён.':'Отметка снята.';
  openDay(marked && day<180 ? day+1 : day);
});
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
    persist();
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
openDay(day);
byId('exam').selectedIndex=exams[requested]?requested:0;
drawExam(+byId('exam').value);
