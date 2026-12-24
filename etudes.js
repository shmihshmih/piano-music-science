'use strict';

(() => {
  // The number is the index in the collection, independent of the page layout of an edition.
  const editions=[
    ['Шитте','25 лёгких этюдов · Op. 160',25,1,'Координация','small',
      'Выбери два такта. Вслух назови первые звуки обеих рук, затем сыграй только места их встречи. Верни остальные ноты и проверь, остался ли ровным счёт.',
      '25_Leichte_Etüden,_Op.160_(Schytte,_Ludvig)'],
    ['Черни','Первые уроки · Op. 599',100,1,'Координация','scale',
      'Подготовь каждую позицию без звука. Отдельно проверь, на сколько долей остаётся лежать левая рука. В № 11 и 12 читай обе строки в скрипичном ключе.',
      'Erster_Wiener_Lehrmeister_im_Pianoforte-Spiel,_Op.599_(Czerny,_Carl)'],
    ['Ганон','Пианист-виртуоз',60,2,'Беглость','scale',
      'Найди повторяющееся движение. Остановись на первом звуке следующей группы. Сравни соединение в обе стороны. Работай короткими отрезками, сохраняя комфортный охват.',
      'The_Virtuoso_Pianist_(Hanon,_Charles-Louis)'],
    ['Бургмюллер','25 этюдов · Op. 100',25,2,'Выразительность','short',
      'Прочитай название этюда. Спой линию, которую слушатель должен запомнить. Сравни два варианта окончания фразы и выбери более точный по характеру.',
      '25_Études_faciles_et_progressives,_Op.100_(Burgmüller,_Friedrich)'],
    ['Черни','30 этюдов · Op. 849',30,3,'Беглость','repeat',
      'Определи наименьшую повторяющуюся группу. Играй по одной группе с остановкой на начале следующей. Убери остановки и послушай, не появился ли лишний акцент.',
      '30_Études_de_mécanisme,_Op.849_(Czerny,_Carl)'],
    ['Бах','Инвенции · BWV 772–786',15,3,'Полифония','switch',
      'Отметь вступления темы. Сыграй ответ отдельно, напевая исходный мотив. При соединении не обрывай окончание предыдущего голоса.',
      'Inventions_and_Sinfonias,_BWV_772-801_(Bach,_Johann_Sebastian)'],
    ['Бах','Синфонии · BWV 787–801',15,4,'Полифония','switch',
      'Разбери средний голос отдельно и подпиши руку в местах передачи. Соедини его по очереди с каждым крайним голосом, затем сведи все три линии.',
      'Inventions_and_Sinfonias,_BWV_772-801_(Bach,_Johann_Sebastian)'],
    ['Черни','Школа беглости · Op. 299',40,4,'Беглость','long',
      'Выбери технический поворот. Сравни по записи четыре ноты до и после него. Повышай темп после двух ровных проходов, проверяя лёгкость движения.',
      'Die_Schule_der_Geläufigkeit,_Op.299_(Czerny,_Carl)'],
    ['Крамер','84 этюда · Op. 30 и 40',84,4,'Независимость пальцев','thirds',
      'Разметь долгие и подвижные звуки. Простучи подвижную линию на крышке, затем на клавиатуре сохрани остальные звуки на полную длительность. Используй сквозную нумерацию двух тетрадей.',
      'Studio_per_il_pianoforte,_Op.50_(Cramer,_Johann_Baptist)'],
    ['Шопен','Этюды · Op. 10',12,5,'Концертная техника','long',
      'Найди опорные звуки фактуры. Сыграй только их, мысленно слыша остальное. Возвращай промежуточные звуки небольшими группами. Не фиксируй широкий охват.',
      'Études,_Op.10_(Chopin,_Frédéric)'],
    ['Шопен','Этюды · Op. 25',12,5,'Концертная техника','sixths',
      'Отметь мелодию и трудный переход. Сначала сыграй мелодию отдельно в задуманной динамике. Верни фактуру в медленном темпе и проверь, слышна ли та же линия.',
      'Études,_Op.25_(Chopin,_Frédéric)']
  ];
  const offline={
    '1-11':['czerny-five-finger','czerny-practice-11'],'1-12':['czerny-five-finger','czerny-practice-12'],
    '2-1':['hanon-preparatory','hanon-practice-1'],'2-2':['hanon-preparatory','hanon-practice-2'],'2-3':['hanon-preparatory','hanon-practice-3'],
    '3-1':['burgmuller-candeur','burgmuller-candeur-exercise'],'3-2':['burgmuller-arabesque'],
    '3-3':['burgmuller-pastorale','burgmuller-pastorale-exercise'],'5-1':['bach-invention']
  };
  const names=['Первые шаги','Начальный','Средний','Старший','Продвинутый'];
  options('etude-level',[['','Все уровни'],...names.map((n,i)=>[i+1,(i+1)+' · '+n])]);
  options('etude-skill',[['','Все навыки'],...[...new Set(editions.map(e=>e[4]))].sort().map(v=>[v,v])]);
  const number=byId('etude-number'), status=byId('etude-status');
  const log=progressBook.etudes??={};
  let active=Number.isInteger(log.current)&&editions[log.current]?log.current:2;
  const itemName=(i,n)=>{
    const extra=i===5?' · BWV '+(771+n):i===6?' · BWV '+(786+n):'';
    return '№ '+n+extra;
  };
  function chooseItem() {
    const n=Number(number.value), [author,title,,, ,drill,tip,url]=editions[active];
    log.current=active;
    log['number'+active]=n;
    status.selectedIndex=log[active+'-'+n]||0;
    byId('collection-title').textContent=author+' · '+title;
    byId('study-tip').textContent=tip;
    byId('etude-drill').href=movementUrl(drill);
    byId('etude-log').href=diaryUrl(author+' · '+title+' · '+itemName(active,n),tip);
    byId('edition-link').href='https://imslp.org/wiki/'+encodeURI(url);
    const local=offline[active+'-'+n];
    const box=byId('local-score');
    box.replaceChildren();
    if(local) {
      const [piece,anchor]=local;
      box.append(linkTo('Разбор в пособии',chapterLink(anchor||piece)),linkTo('Ноты офлайн','scores.html?piece='+piece));
      box.append(linkTo('С проверкой',practiceUrl(anchor||piece)));
    }
    saveProgress();
  }
  function showEdition(i) {
    active=i;
    const count=editions[i][2];
    options('etude-number',Array.from({length:count},(_,k)=>{
      const key=i+'-'+(k+1);
      return [k+1,itemName(i,k+1)+(offline[key]?' · офлайн':'')+(['',' · разбираю',' ✓'][log[key]||0])];
    }));
    number.value=log['number'+i] || (i===1?11:1);
    byId('shelves').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.value===i)));
    chooseItem();
  }
  function populate() {
    const level=byId('etude-level').value, skill=byId('etude-skill').value;
    const column=[3,0,4][byId('etude-sort').selectedIndex];
    const visible=editions.map((e,i)=>i).filter(i=>(!level||editions[i][3]===+level)&&(!skill||editions[i][4]===skill));
    visible.sort((i,j)=>String(editions[i][column]).localeCompare(String(editions[j][column]),'ru'));
    byId('shelves').replaceChildren(...visible.map(i=>{
      const [author,title,count,difficulty,focus]=editions[i];
      const b=document.createElement('button'), caption=document.createElement('small');
      b.className='button';
      b.value=i;
      caption.textContent=names[difficulty-1]+' · '+focus+' · '+count;
      b.append(author+' · '+title,caption);
      b.onclick=()=>showEdition(i);
      return b;
    }));
    byId('edition').hidden=!visible.length;
    byId('library-count').textContent=visible.length?'Подборок · '+visible.length+'   /   Номеров · '+visible.reduce((sum,i)=>sum+editions[i][2],0):'Нет совпадений. Смени уровень или навык.';
    if(visible.length) showEdition(visible.includes(active)?active:visible[0]);
  }
  number.onchange=chooseItem;
  status.onchange=()=>{log[active+'-'+number.value]=status.selectedIndex;showEdition(active);};
  for(const id of ['etude-level','etude-skill','etude-sort']) listen(id,populate,'change');
  listen('all-etudes',()=>{
    for(const id of ['etude-level','etude-skill','etude-sort']) byId(id).selectedIndex=0;
    populate();
  });
  populate();
})();
