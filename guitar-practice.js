'use strict';
// String (1 = high E), fret and optional duration. Default is a quarter.
const guitarPractice={
  studies:[
    ['Каркасси · Этюд № 1','Первые три такта. В каждом бас и семь восьмых. Выдели верхний звук после скачка, затем пройди ступени вниз.',
      '53/e 21/e 20/e 32/e 30/e 43/e 42/e 40/e|53/e 10/e 23/e 21/e 20/e 32/e 30/e 43/e|42/e 13/e 11/e 10/e 23/e 21/e 20/e 32/e','','','4/4','carcassi-1852',3],
    ['Карулли · Вальс № 8','Первая фраза, только мелодия. Перенос из ре в до мажор. Вступи с затакта и считай на три восьмые.',
      '30/e|30/s 21/s 10/e 21/e|21/e 20/e 30/e|30/s 20/s 11/e 23/e|23/e 21/e 30/e|30/s 21/s 10/e 21/e|30/s 20/s 11/e 23/e|10/s 21/s 30/s 10/s 23/s 20/s|21/e R/e','','','3/8','carulli-1825',31],
    ['Агуадо · Урок 24','Двухголосие. В разборе ноты каждой пары звучат по очереди. Во втором проходе соедини их в один щипок, как в оригинале.',
      '32/h 21/h|42/h 21/h|31/h 23/h|42/h 20/h|32/h 21/h','','','4/4','aguado-1825',55]
  ],
  sor:[
    ['Фернандо Сор · Соч. 60 № 1','Такты 1–6. Чередуй i и m. В первых двух тактах оставляй указательный палец на первом ладу второй струны до перехода на открытую си.',
      '21/h 20 30|21/h 20 30|21 23 10 13|11 10 23 30|21/h 20 30|21 10 23 20'],
    ['Фернандо Сор · Соч. 60 № 2','Такты 1–7. Считай на три. Сохрани пульс при переходе от четвертей к паре восьмых во втором такте.',
      '30 10 21|21 20/e 21/e 23|30 11 23|23 21/e 23/e 10|30 21 10|13 11 23/e 20/e|21 30 10','','','3/4'],
    ['Фернандо Сор · Соч. 60 № 3','Такты 1–5. Веди бас большим пальцем. При переходе с пятой струны на шестую не поворачивай всю кисть.',
      '53 52 53 42|30 63 30 43|42 40 53 40|52 50 63 50/e 52/e|53 40 42 53']
  ],
  exercises:[
    ['Переменный штрих','Играй медиатором вниз и вверх по очереди. Сохрани этот порядок при смене струны.',
      '10 10 11 11|13 13 11 10|20 20 21 21|23 23 21 20'],
    ['Три пальца','Первый лад прижимай указательным, второй средним, третий безымянным. Ставь палец рядом с ладовым порожком.',
      '30 32 30 32|20 21 23 21|10 11 13 11|23 21 20 32'],
    ['Через струну','Играй третью струну большим пальцем, первую средним. Затем перенеси большой палец на четвёртую струну.',
      '30 10 32 10|30 11 32 11|40 13 42 13|43 11 42 10'],
    ['Перебор Em и Am','Возьми Em на два такта, затем Am. Большой палец играет бас, указательный — третью струну, средний — вторую, безымянный — первую.',
      '60 30 20 10|60 10 20 30|50 32 21 10|50 10 21 32','Em Em Am Am'],
    ['Бас и ответ','Чередуй бас большим пальцем и первую струну безымянным. Не глуши бас до следующей смены.',
      '60 10 50 10|40 10 50 10|53 10 52 10|50 10 60 10'],
    ['Пульс восьмыми','Считай «раз-и, два-и». На «и» веди медиатор вверх. Оставь движение кисти свободным.',
      '30/e 30/e 32/e 32/e 20/e 20/e 21/e 21/e|23/e 21/e 20/e 32/e 30/h'],
    ['Терции до мажора','Пропускай одну ступень гаммы в каждой паре. Сначала спой пару, потом сыграй.',
      '53 42 40 43|42 30 43 32|30 20 32 21|20 23 21/h'],
    ['Октавы','Сравни две ноты в каждой паре. После нижней ноты сразу перенеси внимание на верхнюю струну.',
      '60 42 50 32|40 23 30 13|53 21 42 10|43 11 30 13'],
    ['Классический перебор','Большой палец ведёт бас, указательный играет третью струну, средний — вторую. Заверши такт первой струной.',
      '53 30 21 10|50 32 21 10|40 32 23 11|63 30 20 13','C Am Dm G'],
    ['Вальс на три','Сделай бас чуть громче двух следующих нот. Считай по три и переноси руку на новый аккорд без остановки.',
      '53 30 10|50 21 10|40 32 11|63 20 13|53/dh','C Am Dm G C','','3/4'],
    ['Ля минор · пентатоника','Двигайся по две ноты на струне от шестой к первой. На обратном пути сохрани переменный штрих.',
      '65 68 55 57|45 47 35 37|25 28 15 18|18 15 28 25|37 35 47 45|57 55 68 65'],
    ['Джаз · арпеджио ii–V–I','В каждом такте сыграй основной тон, терцию, квинту и септиму. Услышь, как си тянется к до.',
      '40 43 32 21|63 52 40 43|53 42 30 20|21/w','Dm7 G7 Cmaj7 Cmaj7'],
    ['Джаз · шагающий бас','Играй без пауз по одной ноте на долю. В конце каждого такта готовь переход к следующему басу.',
      '40 53 52 50|63 50 52 40|53 42 30 42|53/h 52 50','Dm7 G7 Cmaj7 Am'],
    ['Джаз · вход после паузы','Отсчитай первую восьмую про себя и вступи на «и». Держи длинную ноту до следующей паузы.',
      'R/e 43/e 32 21/h|R/e 20/e 23 11/h|R/e 10/e 23 21/h|20 30 21/h','Dm7 G7 Cmaj7 Cmaj7']
  ],
  notes:[
    ['Открытые струны','Начни с толстой шестой струны. Назови каждую ноту вслух и сравни два ми через две октавы.',
      '60 50 40 30|20 10 20 30|40 50 60 10'],
    ['Первая струна · ми, фа, соль','Сыграй ми на открытой струне, фа на первом ладу и соль на третьем. Затем скрой табулатуру.',
      '10 11 13 11|10 13 11 10'],
    ['Вторая струна · си, до, ре','Найди до между си и ре. Во втором такте начни с третьего лада.',
      '20 21 23 21|23 20 21 20'],
    ['До мажор · октава','Пройди от до на пятой струне до до на второй. Повтори верхнее до перед спуском.',
      '53 40 42 43|30 32 20 21|21 20 32 30|43 42 40 53']
  ],
  songs:[
    ['Маяк','Начни на второй струне. Пропой каждый слог на одну долю. Меняй аккорд на первом слоге такта.',
      '21 10 13 10|23 20 30 20|32 21 10 21|23 20 21 21|11 10 21 32|10 13 10 21|23 30 20 23|10 23 21 21',
      'C G Am C F C G C','Мо-ре ды-шит|под лу-но-ю|Бе-лый па-рус|над во-до-ю|Свет ма-я-ка|за вол-на-ми|Нас про-во-дит|до при-ча-ла'],
    ['Первый снег','Играй мягко. Во второй половине чуть усили звук и вернись к тихому ля.',
      '32 21 20 32|10 20 30 20|23 11 10 23|21 20 32 32|21 10 11 10|23 20 30 20|32 23 11 23|21 20 32 32',
      'Am Em Dm Am C G Dm Am','Снег кру-жит-ся|над дво-ра-ми|Ти-хо ста-ло|в на-шем до-ме|На ла-до-ни|две сне-жин-ки|А те-перь там|две ро-син-ки'],
    ['В путь','Подчеркни первую долю каждого такта. Сыграй мелодию, затем спой её под один удар по струнам на такт.',
      '30 20 23 13|10 21 30 21|32 21 10 32|23 20 30 30|10 13 10 20|21 10 13 10|32 21 23 32|20 23 30 30',
      'G C Am G Em C Am G','Ут-ро бу-дит|сон-ный го-род|В путь зо-вёт нас|све-жий ве-тер|За хол-ма-ми|у до-ро-ги|Мы у реч-ки|встре-тим солн-це'],
    ['Маленькая звезда · Twinkle, Twinkle','Сыграй первые два такта. В конце песни они вернутся без изменений.','song-star'],
    ['У Мэри был барашек · Mary Had a Little Lamb','Начни на четвёртой струне. Дай последнему до прозвучать четыре доли.','song-mary'],
    ['Братец Жак · Frère Jacques','В каждой паре тактов повторяй фразу с такой же громкостью. Затем попробуй спеть второй голос с отставанием на два такта.','song-frere'],
    ['Лондонский мост · London Bridge','В начале такта выдержи полторы доли перед короткой нотой.','song-bridge'],
    ['Старый Макдональд · Old MacDonald','Разучи первые четыре такта и найди их повтор в конце.','song-farm'],
    ['Лодочка · Row, Row, Row Your Boat','В пятом такте сыграй две короткие ноты и одну длинную на каждой высоте.','song-row'],
    ['Ах вы, сени','Вступи с затакта. Подчеркни первое до в следующем такте.','song-seni'],
    ['Бетховен · Ода к радости','Сначала сыграй четверти ровно. В последнем такте обрати внимание на точку у ми.','arr-joy'],
    ['Вивальди · Весна','Отсчитай три доли тишины, затем начни с до. Повторяющиеся ми играй разными штрихами.','arr-spring'],
    ['Моцарт · Маленькая ночная серенада','Останавливай струну на каждой паузе, чтобы отделить короткие фразы.','arr-serenade'],
    ['Моцарт · Симфония № 40','Начни с двух восьмых на четвёртой доле. Не ускоряйся на повторениях.','arr-forty'],
    ['Бах · Ария на струне соль','Дай первому ми прозвучать целый такт. Веди мелодию плавно.','arr-air'],
    ['Чайковский · Лебединое озеро','Начни на четвёртой струне. Во втором такте выдели верхнее ми.','arr-lake'],
    ['Чайковский · Вальс цветов','Считай на три и слегка выделяй первую долю.','arr-flowers'],
    ['Григ · Утро','Группируй восьмые по три. В проигрывателе темп задан в четвертях.','arr-morning'],
    ['Оффенбах · Канкан','Сначала выучи второй такт медленно. В шестом такте этот рисунок повторяется.','arr-cancan'],
    ['Когда святые маршируют · When the Saints Go Marching In','Вступай на вторую долю. Подчёркивай хлопками вторую и четвёртую доли во время прослушивания.','song-saints'],
    ['Поздний трамвай','Авторская джазовая миниатюра. Сыграй первое предложение тихо, второе чуть громче.',
      'R/e 32/e 21 23 11|10/e 23/e 20 30/h|32 30/e 42/e 53/h|30 20 21/h|R/e 43/e 32 21 10|23 20/e 30/e 43/h|42 30 20 23|21/w','Dm7 G7 Cmaj7 Cmaj7 Dm7 G7 Cmaj7 Cmaj7'],
    ['Кофе на двоих','Авторская джазовая миниатюра. Чередуй короткие ответы с длинными нотами. Сначала послушай каждый аккорд отдельно.',
      '10 13/e 10/e 23 20|21/h 32 10|11 10/e 23/e 21 32|20/dh R|30 20/e 23/e 10 30|32/h 21 10|11/e 10/e 23 20 30|21/w','Cmaj7 Am Dm7 G7 Cmaj7 Am G7 Cmaj7']
  ]
};

// Giuliani, Studio op. 1, Leipzig 1813, first page of arpeggios.
// For practice the groups of three are written as eighths in 6/8.
for(const [n,order] of [[4,'012123234034'],[5,'210321432430'],[6,'021132243021'],[7,'024123024123'],[8,'042132042132']]){
  const score=['53 42 30 21 10','52 40 30 23 11'].flatMap(voicing=>{
    const notes=voicing.split(' ');
    return [order.slice(0,6),order.slice(6)].map(half=>[...half].map(d=>notes[d]+'/e').join(' '));
  }).join('|');
  guitarPractice.studies.push(['Джулиани · Арпеджио № '+n,'Рисунок из первой части соч. 1. В учебной записи каждые две тройки собраны в такт 6/8. Держи форму до мажора, затем сольсептаккорда с си в басу. Конечный аккорд опущен.',score,'','','6/8','giuliani-1813',7]);
}
const guitarLengths={s:.25,e:.5,q:1,dq:1.5,h:2,dh:3,w:4};

// Read the upper voice of the local piano arrangements one octave lower.
function practiceBars(score){
  const source=studyScores[score]?.[0];
  const line=source?.tune||source?.score||score;
  return line.split('|').filter(bar=>bar.trim()).map(bar=>bar.trim().split(/\s+/).map(token=>{
    const [pitch,length='q']=token.split('/');
    if(pitch==='R')return {length};
    if(!source)return {length,s:+pitch[0]-1,f:+pitch.slice(1)};
    const midi=12*Number(pitch[1])+[0,2,4,5,7,9,11]['CDEFGAB'.indexOf(pitch[0])];
    const s=tuning().findIndex(open=>open<=midi);
    return {length,s,f:midi-tuning()[s]};
  }));
}

function practiceSymbol(m,length){
  const dotted=length.startsWith('d');
  const kind=length.at(-1);
  if(m==null){
    const rests={q:'<path d="M20 38l6 8-5 5 5 5q-10-4-4 7l-6-6 4-5-4-6 6-1z"/>',
      e:'<circle cx="19" cy="45" r="3"/><path d="M19 48l7-4-6 14" fill="none" stroke-width="2"/>',
      h:'<rect x="16" y="46" width="12" height="4"/>',w:'<rect x="16" y="40" width="12" height="4"/>'};
    return rests[kind]+(dotted?'<circle cx="33" cy="45" r="1.6"/>':'');
  }
  const y=70-5*((Math.floor(m/12)-4)*7+[0,0,1,1,2,3,3,4,4,5,5,6][m%12]-2);
  let svg='';
  for(let l=80;l<=y;l+=10)svg+='<path d="M12 '+l+'h20"/>';
  for(let l=20;l>=y;l-=10)svg+='<path d="M12 '+l+'h20"/>';
  const down=y<=50,x=down?16:28,end=y+(down?27:-27);
  svg+='<ellipse cx="22" cy="'+y+'" rx="'+(kind==='w'?8:6)+'" ry="4" stroke-width="2" '+('hw'.includes(kind)?'fill="var(--white)"':'')+'/>';
  if(kind!=='w')svg+='<path d="M'+x+' '+y+'V'+end+'"/>';
  if(kind==='e'||kind==='s')svg+='<path transform="translate('+x+' '+end+') scale(1 '+(down?-1:1)+')" d="M0 0Q12 10 5 17Q9 9 0 5Z'+(kind==='s'?' M0 6Q12 16 5 23Q9 15 0 11Z':'')+'"/>';
  if(isBlack(m))svg+='<text x="4" y="'+(y+5)+'" stroke="none">♯</text>';
  if(dotted)svg+='<circle cx="33" cy="'+(y%10?y:y-5)+'" r="1.5"/>';
  return svg;
}

function practicePage(index,lesson){
  const list=lesson?classicalLessons:guitarPractice[tab];
  if(!list[index])index=0;
  const [,hint,score,harmony='',lyrics='',meter='4/4']=lesson?['',lesson.hint,lesson.score,'','',lesson.meter]:list[index];
  panel.innerHTML=lesson?.controls||controlRow(select('piece','Выбери материал',list.map(row=>row[0]),index));
  if(tab==='songs'){
    const labels=['Авторские песни','Детские и народные','Классика · фрагменты','Джаз'];
    const buckets=labels.map(label=>Object.assign(document.createElement('optgroup'),{label}));
    Array.from($('piece').options).forEach((option,i)=>{
      const key=list[i][2];
      const category=key.startsWith('arr-')?2:key==='song-saints'?3:key.startsWith('song-')?1:list[i][4]?0:3;
      buckets[category].append(option);
    });
    $('piece').append(...buckets);
    $('piece').value=index;
  }
  $('piece').onchange=()=>location.hash=tab+'-'+(val('piece')+1);
  if(idx('tune')!==0){
    panel.insertAdjacentHTML('beforeend','<p>Для этих аппликатур нужен стандартный строй E A D G B E.</p>'+btn('standard','Выбрать E Standard'));
    $('standard').onclick=()=>{$('tune').selectedIndex=0;$('tune').onchange()};
    return;
  }
  const source=studyScores[score]?.[0],bars=practiceBars(score),words=lyrics.split('|');
  const chords=source?.chart?source.chart.split('|').map(s=>s.trim()):harmony.split(' ');
  const shapes=[...new Set(chords.flatMap(c=>c.split(' ')))].filter(c=>acousticForms[c]);
  const events=bars.flat(),starts=[0];
  bars.forEach(bar=>starts.push(starts.at(-1)+bar.length));
  const link=source?' <a href="'+(source.tune?(score==='song-seni'?'russian-songs':'kids-songs'):'arrangements')+'.html#'+score+'">Сравнить с фортепиано</a>':'';
  const [book,page]=tab==='sor'?['sor-1837',index===2?3:2]:list[index].slice(6,8);
  const edition=book?'<p>Учебный фрагмент · аппликатура адаптирована. <a target="_blank" rel="noopener" href="assets/guitar/'+book+'.pdf#page='+page+'">Оригинал в PDF</a> · <a href="#library">Библиотека</a></p>':'';
  panel.insertAdjacentHTML('beforeend',edition+'<p>'+hint+link+'</p>'+handView()+
    controlRow(btn('playPiece','▶ Слушать мелодию',true)+select('bar','Фрагмент',['Все такты',...bars.map((_,i)=>'Такт '+(i+1))])+
    '<label><input id="showTab" type="checkbox" checked> Табулатура</label>')+
    controlRow(btn('playCheck','Проверить на грифе')+btn('micCheck','Проверить через микрофон')+
      select('melodyRepeat','Повторы',['1','2','4']))+
    '<small>Проверка по одной ноте без ритма. Перед повтором той же ноты приглуши струну.'+
    (lesson?.exam?' Для зачёта сыграй все такты по порядку.':'')+'</small><p id="practiceStatus" role="status"></p>'+
    '<small>Размер '+(source?.meter||meter)+' · Темп в четвертях. Нажми ноту, чтобы услышать её. Первая струна сверху, цифра означает лад, 0 — открытая струна. Запись на октаву выше звучания.'+
    (tab==='notes'?'':' Под табулатурой указаны пальцы левой и правой рук через косую черту.')+'</small>'+
    '<div class="guitar-bars"></div>'+
    (shapes.length?'<p>Аккорды от шестой струны к первой · × — пропусти струну</p>'+controlRow(shapes.map(c=>btn('hear'+c,c+' '+acousticForms[c])).join('')):''));
  const container=panel.querySelector('.guitar-bars');
  const fingers=events.map(({s,f},i)=>{
    const tremolo=tab==='classical'&&index===10;
    if(book==='giuliani-1813')return i%3===0?'p':s>=2?'i':s===1?'m':'a';
    return s==null?'':tremolo?'pami'[i%4]:s>=3?'p':tab==='classical'&&[2,8,9,11,12,13,14,15,20].includes(index)?'ami'[s]:'im'[i%2];
  });
  bars.forEach((notes,i)=>{
    const bar=document.createElement('div');
    bar.className='practice-bar';
    bar.innerHTML='<small>Такт '+(i+1)+'</small> <strong>'+(chords[i]||'')+'</strong>'+
      '<div class="staff" style="grid-template-columns:30px repeat('+notes.length+',minmax(0,1fr))"><span aria-hidden="true">𝄞</span>'+notes.map(({s,f,length},j)=>{
        const m=s==null?null:tuning()[s]+f;
        const label=(m==null?'Пауза':midiLabel(m)+', струна '+(s+1)+', лад '+f)+' · ♩ × '+guitarLengths[length];
        return '<button class="attack" title="'+label+'" aria-label="'+label+'"><svg aria-hidden="true" height="110" stroke="currentColor" fill="currentColor"><svg x="50%" overflow="visible"><g transform="translate(-22 0)">'+practiceSymbol(m,length)+
          '</g></svg></svg><span class="tab-lines">'+(m==null?'':'<b style="top:'+s*14+'px">'+f+'</b>')+'</span>'+
          '<small class="note-name">'+(tab==='notes'?pitchName(pc(m)):m==null?'·':(f?1+(f-1)%4:'0')+' / '+fingers[starts[i]+j])+'</small></button>';
      }).join('')+'</div><div class="verse">'+(words[i]||'')+'</div>';
    container.append(bar);
  });
  $('showTab').onchange=()=>container.classList.toggle('no-tab',!$('showTab').checked);
  function showStep(i){
    const {s,f}=events[i],form=Array(6).fill(NaN);
    if(s!=null)form[s]=f;
    showFingers(form,s==null?[]:[s],fingers[i],'',0,f?1+(f-1)%4:0);
  }
  showStep(0);
  function listen(start,end,repeats=1){
    const part=Array.from({length:repeats},()=>events.slice(start,end)).flat();
    const notes=part.map(({s,f})=>s==null?[]:[tuning()[s]+f]);
    const places=part.map(({s,f})=>s==null?null:[s,f]);
    setNotes(notes.flat(),false,null,(s,f)=>part.some(e=>e.s===s&&e.f===f));
    sequence(notes,tempo(),true,-1,places,start,part.map(e=>guitarLengths[e.length]),end-start,showStep);
  }
  container.querySelectorAll('button').forEach((el,i)=>el.onclick=()=>listen(i,i+1));
  $('playPiece').onclick=()=>{
    const n=val('bar');
    listen(n?starts[n-1]:0,n?starts[n]:events.length,[1,2,4][val('melodyRepeat')]);
  };
  const feedback=$('practiceStatus');
  function check(mic){
    if(mic&&$('micCheck').getAttribute('aria-pressed')==='true'){stop();return}
    stop();
    const n=val('bar'),start=n?starts[n-1]:0,end=n?starts[n]:events.length;
    const done=()=>{if(!n)lesson?.pass()};
    if(mic){checkMelody($('micCheck'),events,start,end,done,showStep);return}
    const steps=events.map((e,i)=>({...e,i})).slice(start,end).filter(e=>e.s!=null);
    const buttons=container.querySelectorAll('.attack');
    let at=0;
    function prompt(){
      const step=steps[at];
      buttons[step.i].classList.add('now');showStep(step.i);
      feedback.textContent=at+' / '+steps.length+' · '+nameOf(tuning()[step.s]+step.f)+' · струна '+(step.s+1)+', лад '+step.f;
      tell(feedback.textContent);
    }
    if(!steps.length){tell('В этом такте только паузы.');return}
    prompt();
    releaseGuitar=()=>{answer=null;feedback.textContent='';tell('')};
    answer=(m,from,pos)=>{
      const step=steps[at];
      if(from!=='wood'||pos[0]!==step.s||pos[1]!==step.f){tell('Попробуй ещё раз · '+feedback.textContent);return}
      buttons[step.i].classList.remove('now');
      if(++at<steps.length)prompt();
      else {stop();done();tell('✓ Все позиции сыграны верно.');feedback.textContent='✓ '+steps.length+' из '+steps.length}
    };
  }
  $('playCheck').onclick=()=>check(false);
  $('micCheck').onclick=()=>check(true);
  $('bar').onchange=()=>{
    stop();
    showStep(starts[Math.max(0,val('bar')-1)]);
    Array.from(container.children).forEach((el,i)=>el.classList.toggle('selected',val('bar')===i+1));
  };
  for(const chord of shapes)$('hear'+chord).onclick=()=>{
    stop();
    const form=Array.from(acousticForms[chord],Number).reverse();
    const notes=form.map((f,s)=>tuning()[s]+f).filter(Number.isFinite).reverse();
    setNotes(notes,false,form);
    withSound((t,out)=>notes.forEach((m,i)=>pluck(m,t+i*.035,1.8,out)));
  };
}
if(typeof module!=='undefined')module.exports=guitarPractice;
