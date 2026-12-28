'use strict';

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
// Each group of five topics shares a creative task for each role.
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

// Keep the old one-based day numbers as stable IDs for saved selections and marks.
const saved = getLessonProgress();
const validId = n => Number.isInteger(n) && n>=1 && n<=units.length*phases.length;
const selected = validId(saved.day) ? saved.day-1 : 0;
const done = new Set(Array.isArray(saved.done) ? saved.done.filter(validId) : []);
options('topic',units.map(([name])=>name));
options('phase',phases.map(([name])=>name));
options('track',tracks.map(([name])=>name));
byId('topic').selectedIndex = Math.floor(selected/phases.length);
byId('phase').selectedIndex = selected%phases.length;
if (Number.isInteger(saved.track) && tracks[saved.track]) byId('track').selectedIndex=saved.track;

function showLesson(changed) {
  const unit=byId('topic').selectedIndex, phase=byId('phase').selectedIndex, track=byId('track').selectedIndex;
  const first=unit*phases.length+1;
  const id=first+phase;
  if (changed) {
    const selection={day:id,track};
    if (changed===byId('finish')) {
      if (changed.checked) done.add(id);
      else done.delete(id);
      selection.done=[...done];
    }
    saveLessonProgress(selection,byId('lesson-status'));
  }
  phases.forEach(([title],i)=>{
    byId('phase').options[i].textContent=(done.has(first+i)?'✓ ':'')+title;
  });
  byId('finish').checked=done.has(id);

  const [topic,lesson,practice,tip,piece,task]=units[unit];
  const [route,project]=projects[track][Math.floor(unit/5)];
  const [role,prompts]=tracks[track];
  const [label,step,goal]=phases[phase];
  const name=bookCatalog.find(([url])=>url.endsWith('#'+piece))[1];
  const journal='session.html?work='+encodeURIComponent(topic+' · '+label)+'#diary';
  const warm=['Расслабь плечи и найди первую клавишу.','Повтори начало пьесы на октаву выше.','Отбей пульс при ♩ = 60.','Сыграй начало медленно и тихо.','Спой первые три звука пьесы.','Без звука поставь пальцы на исходные клавиши.'];
  const lessonName=bookCatalog.find(([url])=>url==='course.html#lesson-'+lesson)[1];
  const settings=['&hands=right&from=0&to=0','&hands=right&from=0&to=1','&hands=right','&hands=left&from=0&to=0','&hands=right'];
  const passage=settings[unit] || (unit===10?'&from=1&to=2':unit===19?'&shift=5':'');
  const agenda=[
    ['Разминка · 3 мин','school.html#touch',warm[phase]],
    ['Теория · 5 мин','course.html#lesson-'+lesson,lessonName+'. '+['Прочитай и найди пример.','Перескажи правило своими словами.','Покажи пример на клавишах.','Найди тот же приём в музыке.','Придумай свой пример.','Объясни его воображаемому ученику.'][phase]],
    ['Техника · 5 мин',practice,tip],
    ['Пьеса · 10 мин','training.html?study='+piece+passage+(phase===2?'&view=clap':phase===4?'&view=blind':'')+'#trainer',name+'. '+step+' '+task],
    [role+' · 5 мин',route,project+' '+prompts[phase]],
    ['Дневник · 2 мин',journal,'Запиши темп и трудное место. '+(id===units.length*phases.length?'Сохрани концерт и выбери следующую цель.':'До следующего занятия мысленно повтори это движение.')]
  ];
  byId('agenda').replaceChildren(...agenda.map(([title,url,text])=>{
    const row=document.createElement('div');
    const link=document.createElement('a'), copy=document.createElement('span');
    link.href=url; link.textContent=title+' ↗'; link.target='_blank'; link.rel='noopener';
    copy.textContent=text;
    row.append(link,copy);
    return row;
  }));
  byId('lesson-goal').textContent='Самопроверка. '+goal;
}
for (const field of ['topic','phase','track','finish']) listen(field,showLesson,'change');
showLesson();
