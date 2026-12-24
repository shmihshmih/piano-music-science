'use strict';

const masterKey='klavir-master-v1';
let progressBook={};
try {
  const saved=JSON.parse(localStorage.getItem(masterKey));
  if(saved && typeof saved==='object' && !Array.isArray(saved)) progressBook=saved;
} catch {byId('master-storage').hidden=false;}
function saveProgress() {
  try {localStorage.setItem(masterKey,JSON.stringify(progressBook));}
  catch {byId('master-storage').hidden=false;}
}
const localWorks=bookCatalog.filter(([url])=>/^(repertoire|arrangements)\.html#/.test(url) && Object.hasOwn(studyScores,url.split('#')[1]))
  .map(([url,name])=>[url.split('#')[1],name]);
const localTitle=id=>localWorks.find(([key])=>key===id)[1];
const practiceUrl=(id,config={})=>'training.html?'+new URLSearchParams({study:id,...config})+'#trainer';
const diaryUrl=(work,notes)=>'session.html?'+new URLSearchParams({work,notes})+'#diary';
const movementUrl=drill=>'hands.html?drill='+drill+'#drills';
const linkTo=(label,href)=>Object.assign(document.createElement('a'),{href,textContent:label});

const grades=[
  ['Первые шаги',['arr-joy','arr-morning'],[
    ['Посадка','school.html#seat','Сядь у середины клавиатуры. Проверь опору ног и свободу локтей.'],
    ['Ориентиры','piano.html#clef-map','Найди три до подряд и покажи до первой октавы в обоих ключах.'],
    ['Пять пальцев','hands.html?motion=0#fingers','Сыграй каждой рукой по очереди, затем совмести движения.']
  ],'Удержи ровный пульс хотя бы два такта в каждой пьесе. Сыграй правую руку, добавь первый бас.',
  'Где до на клавиатуре?',['Справа от пары чёрных','Слева от пары чёрных','Справа от тройки чёрных'],1],
  ['Гамма и координация',['petzold-minuet','arr-canon'],[
    ['До мажор',movementUrl('scale'),'Подготовь большой палец. Пройди две октавы двумя руками в свободном темпе.'],
    ['Аккорды','studio.html#chords','Собери до-мажорное трезвучие в трёх положениях. Назови нижний звук каждого.'],
    ['Независимость','school.html?skill=1#technique','Соедини длинную линию правой с короткими ответами левой.']
  ],'Соедини руки и сохрани разные длительности. Начни со второго такта по просьбе слушателя.',
  'Какой звук внизу первого обращения до-мажорного трезвучия?',['Ми','Соль','До'],0],
  ['Этюд и классическая форма',['burgmuller-arabesque','mozart-sonata-facile'],[
    ['Арпеджио',movementUrl('short'),'Пройди каждую позицию без остановки на верхней ноте.'],
    ['Этюд','repertoire.html#burgmuller-arabesque','Сохрани короткий конец мотива и выдержи паузу в первой фразе.'],
    ['Сонатина','arrange.html#style-sonatina','Открой версию в стиле сонатины. Сравни движение баса с началом сонаты Моцарта.']
  ],'Исполни два контрастных фрагмента. Дай услышать окончание фразы у Моцарта или в выбранной классической пьесе.',
  'Что происходит во время паузы?',['Останавливается счёт','Следующую ноту берут раньше','Пульс продолжается'],2],
  ['Независимые голоса',['bach-prelude','tchaikovsky-old-french-song'],[
    ['Подмена',movementUrl('switch'),'Смени палец, сохраняя один звук. Проверь, что клавиша не поднимается.'],
    ['Полифония','analysis.html#layers','Найди вступление второго голоса и спой его поверх первого.'],
    ['Кантилена','#phrasing','Сравни две трактовки. Проведи мелодию через смену позиции одним дыханием.']
  ],'Сыграй голос отдельно и верни его в фактуру. Во второй пьесе поменяй ведущую руку в одном фрагменте.',
  'Что означает беззвучная подмена?',['Повторить звук тише','Сменить палец на удержанной клавише','Передвинуть палец на соседнюю клавишу'],1],
  ['Инвенция и подвижная фактура',['bach-invention','schumann-wild-horseman'],[
    ['Расходящееся движение',movementUrl('contrary'),'Проверь одновременность каждой пары и ровность поворота.'],
    ['Бах','repertoire.html#bach-invention','Выучи места перехода мотива от одной руки к другой. Начни с ответа.'],
    ['Точные скачки',movementUrl('jump'),'Перенеси руку к новому басу и попади без пробного звука пять раз подряд.']
  ],'Покажи два вступления мотива в полифонии. В подвижной пьесе сохрани пульс после скачка.',
  'Как проверить самостоятельность голосов?',['Сыграть один и спеть другой','Ускорить оба','Удвоить бас'],0],
  ['Соната и романтическая миниатюра',['beethoven-pathetique','chopin-waltz-a-minor'],[
    ['Длинное арпеджио',movementUrl('long'),'Пройди две октавы и отдельно сравни атаки по обе стороны переноса.'],
    ['Разбор формы','course.html#step-8','В полных нотах обозначь первую тему, контраст и возвращение.'],
    ['Рубато','#phrasing','Запиши два варианта и проверь, вернулся ли пульс после вершины.']
  ],'Сопоставь ясную артикуляцию и певучую линию. Объясни, зачем меняешь темп в выбранной фразе.',
  'Как проверить свободу темпа в рубато?',['Усилить бас','Удлинить каждую ноту','Сравнить опорные точки с ровным исполнением'],2],
  ['Выпускная программа',['debussy-arabesque','chopin-fantaisie-impromptu'],[
    ['Четыре октавы','hands.html?drill=scale&span=4#drills','Сравни ровность начала и конца гаммы по отчёту тренажёра.'],
    ['Полиритмия','training.html#poly','Освой три против двух. Затем поменяй ведущую руку и найди общие вступления.'],
    ['Репетиция','#stage','В каждой пьесе выбери три точки, откуда можешь продолжить после остановки.']
  ],'Исполни программу целиком. Сохрани концертные записи и сравни их с первой репетицией. Отметь, как звучат кульминации.',
  'Сколько равных частей достаточно для сетки «три против двух»?',['Четыре','Шесть','Пять'],1]
];

(() => {
  let index=Number.isInteger(progressBook.grade) && grades[progressBook.grade]?progressBook.grade:0;
  const state=i=>progressBook['grade'+i]??={};
  const receipt=new URLSearchParams(location.search);
  if(/^[1-7]$/.test(receipt.get('grade')) && /^(?:100|\d{1,2})$/.test(receipt.get('points'))) {
    index=Number(receipt.get('grade'))-1;
    const record=state(index);
    record.last=Number(receipt.get('points'));
    record.best=Math.max(record.best||0,record.last);
    // Keep an old result from being resubmitted when the page is reloaded.
    try {history.replaceState(null,'',location.pathname+location.hash);} catch {}
  }
  const passed=i=>!!state(i).exam && grades[i][2].every((_,j)=>state(i)[j]);
  const buttons=grades.map((_,i)=>{
    const b=document.createElement('button');
    b.className='button';
    b.onclick=()=>openClass(i);
    byId('grade-buttons').append(b);
    return b;
  });
  function count() {
    let total=0;
    grades.forEach((g,i)=>{
      total+=g[2].filter((_,j)=>state(i)[j]).length+Number(passed(i));
      buttons[i].textContent=(i+1)+' класс'+(passed(i)?' ✓':'');
      buttons[i].setAttribute('aria-pressed',String(index===i));
    });
    byId('class-progress').value=total;
    byId('class-count').textContent=total+' из 28 · сдано классов '+grades.filter((_,i)=>passed(i)).length+' из 7';
    byId('next-grade').hidden=!passed(index)||index===grades.length-1;
  }
  function updateExam() {
    const s=state(index);
    byId('exam-result').textContent=passed(index)?'Зачёт получен. Класс пройден.':'';
    byId('lesson-diary').href=diaryUrl((index+1)+' класс · '+grades[index][0],
      s.pieces.map(localTitle).join(' / ')+(passed(index)?'. Зачёт получен.':''));
    count();
    saveProgress();
  }
  function invalidate() {
    state(index).exam=false;
    byId('performed').checked=false;
    updateExam();
  }
  function openClass(i) {
    index=progressBook.grade=i;
    const [title,defaults,tasks,goal,question,answers,correct]=grades[i], s=state(i);
    if(!Array.isArray(s.pieces)||s.pieces.length!==2||s.pieces.some(id=>!localWorks.some(([k])=>k===id))) s.pieces=[...defaults];
    byId('grade-title').textContent=(i+1)+' класс · '+title;
    const [drill,span,tempo]=technicalChecks[i];
    const test=techniqueTask({id:drill,span,frames:makeDrill(drill,span)});
    byId('tech-description').textContent=test.work+' · '+tempo+' шагов в минуту. Учебная цель — от '+technicalGoal+'%.';
    const query=new URLSearchParams({drill,span,tempo,pace:'timed',grade:i+1});
    byId('tech-test').href='training.html?'+query+'#trainer';
    byId('tech-result').textContent=s.best==null?'Пока нет попыток.':
      'Последний результат · '+s.last+'%. Лучший · '+s.best+'%.'+(s.best>=technicalGoal?' Зачёт получен.':' Попробуй ещё раз.');
    byId('grade-tasks').replaceChildren(...tasks.map(([name,url,tip],j)=>{
      const row=document.createElement('div'), box=document.createElement('input');
      row.className='plan-row';
      box.type='checkbox';
      box.checked=!!s[j];
      box.setAttribute('aria-label','Выполнено · '+name);
      box.onchange=()=>{s[j]=box.checked;if(!box.checked) invalidate();else updateExam();};
      row.append(box,linkTo(name,url),Object.assign(document.createElement('span'),{textContent:tip}));
      return row;
    }));
    byId('my-pieces').replaceChildren(...s.pieces.map((id,j)=>{
      const label=document.createElement('label'), select=document.createElement('select');
      label.className='choose';
      label.append('Пьеса '+(j+1),select);
      for(const [key,name] of localWorks) select.add(new Option(name,key));
      select.value=id;
      const link=linkTo('Разучить',practiceUrl(id));
      const source=linkTo('Разбор',chapterLink(id));
      select.onchange=()=>{
        s.pieces[j]=select.value;
        link.href=practiceUrl(select.value);
        source.href=chapterLink(select.value);
        invalidate();
      };
      const box=document.createElement('div');
      box.append(label,link,' · ',source);
      return box;
    }));
    byId('question').textContent=question;
    options('response',[['','Выбери ответ'],...answers.map((answer,j)=>[j,answer])]);
    if(passed(i)) byId('response').value=correct;
    byId('performed').checked=passed(i);
    byId('performance-goal').textContent=goal;
    updateExam();
  }
  listen('performed',box=>{if(!box.checked) invalidate();},'change');
  listen('response',()=>{if(passed(index)) invalidate();},'change');
  byId('grade-exam').onsubmit=e=>{
    e.preventDefault();
    const s=state(index), g=grades[index];
    const message=g[2].some((_,j)=>!s[j])?'Сначала выполни и отметь три задания.':
      s.pieces[0]===s.pieces[1]?'Выбери две разные пьесы.':
      +byId('response').value!==g[6]?'Попробуй ещё раз. Вернись к соответствующему заданию класса.':
      !byId('performed').checked?'Ответ верный. Сыграй программу и подтверди выполнение.':'';
    if(message) byId('exam-result').textContent=message;
    else {s.exam=true;updateExam();}
  };
  listen('next-grade',()=>{openClass(index+1);byId('grades').scrollIntoView();});
  openClass(index);
})();
