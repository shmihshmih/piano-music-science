'use strict';

// Compare phrasing on the same local score. Only timing, release and level change.
(() => {
  const examples=[
    ['Фразировка · Моцарт','mozart-sonata-facile',
      'Слышишь ли ты небольшое дыхание между двумя тактами? В каком варианте левая рука меньше мешает мелодии?',
      'На последнем соль первого такта правая чуть раньше снимает звук. Бас Альберти остаётся ровным и тихим. Пропой мелодию и покажи момент вдоха свободной рукой.'],
    ['Кантилена · Шопен','chopin-nocturne',
      'Откуда начинается движение к длинному соль? Спой затакт и первую вершину на один слог.',
      'В варианте Б затакт мягче вершины. Между соседними звуками почти нет просветов. Передавай опору следующему пальцу в момент отпускания предыдущего. Лига на соль означает одну атаку.'],
    ['Верхний голос аккорда · Дебюсси','clair-de-lune',
      'Пропой верхний голос каждой пары в «Лунном свете». Сохраняет ли он направление при смене регистра?',
      'В двойных нотах верх звучит ярче нижнего. Сыграй верх отдельно, добавь нижний тихо и проверь общую атаку. Затем попробуй тот же приём на трезвучии, выделив средний звук.'],
    ['Два голоса в одной руке · Чайковский','tchaikovsky-old-french-song',
      'В «Старинной французской песенке» найди движение над удержанным соль левой руки. Какой голос стал яснее?',
      'На первый план выведен подвижный средний голос. Оставь пятый палец на басу, пропой средний голос и сыграй его свободными пальцами. Верни верхнюю строку тише.'],
    ['Передача мотива · Бах','bach-invention',
      'В какой половине первого такта ответ переходит в левую руку? Проследи за атакой первых семи шестнадцатых.',
      'В начале ярче правая. Во второй половине такта на первый план выходит левая с тем же мотивом. Сыграй сначала одни вступления, затем добавь окончания и не обрывай второй голос.'],
    ['Агогика и рубато · Шопен','chopin-waltz-a-minor',
      'Простучи первые доли вальса. Успевает ли мелодия вернуться к басу после небольшой задержки?',
      'Бас сохраняет опоры. Правая чуть задерживает приход на вторую долю и возвращает время к началу следующего такта. Сравни с ровным исполнением, затем выбери собственную точку замедления.'],
    ['Кульминация · Петцольд','petzold-minuet',
      'Сравни две вершины менуэта. В каком месте четырёхтакта накапливается больше всего движения?',
      'В варианте Б линия идёт к высокому соль в начале четвёртого такта и стихает. Сыграй только первые доли, спланируй нарастание, затем верни остальные ноты.']
  ];
  options('interpretation',examples.map(row=>row[0]));
  const selection=()=>byId('interpretation').selectedIndex;
  function show() {
    stopExample();
    const [,id,task,answer]=examples[selection()];
    const d=studyScores[id][0], canvas=byId('interpret-score');
    canvas.width=820;
    canvas.height=d.bassInner?270:d.bass?222:145;
    canvas.dataset.keySigns=d.keySigns||0;
    canvas.dataset.bassClef=d.bassClef||'bass';
    canvas.dataset.bassInner=d.bassInner||'';
    canvas.setAttribute('aria-label',localTitle(id)+' · '+[d.score,d.bass,d.bassInner].filter(Boolean).join(' · '));
    drawScore(canvas,parseVoice(d.score),d.meter,d.bass&&parseVoice(d.bass));
    byId('phrase-task').textContent=task;
    byId('phrase-answer').textContent=answer;
    byId('phrase-details').open=false;
    byId('phrase-source').href=chapterLink(id);
    byId('phrase-study').href=practiceUrl(id,{tempo:Math.round(numeric('phrase-bpm'))});
  }
  function play(button,expressive) {
    const index=selection(), d=studyScores[examples[index][1]][0];
    const parts=[d.score,d.bass,d.bassInner].filter(Boolean).map(parseVoice);
    const step=60/numeric('phrase-bpm'), beats=parts[0].at(-1).beat;
    togglePreview(button,beats*step+.12,(time,out)=>{
      parts.forEach((line,voice)=>{
        for(const n of line.filter(n=>n.pitch)) {
          n.gate=expressive?.96:.81;
          if(!expressive) continue;
          const heads=noteHeads(n);
          heads.forEach((head,j)=>{
            let emphasis=voice?.57:1.12;
            if(index===0 && (voice||n.beat===3)) n.gate=voice?.7:.65;
            if(index===1) {n.gate=1;emphasis=n.beat===0?.68:1.38-.09*n.beat;}
            if(index===2) emphasis=j===heads.length-1?1.38:.48;
            if(index===3) emphasis=[.75,.48,1.42][voice];
            if(index===4) emphasis=(n.beat%4<2)===!voice?1.27:.59;
            if(index===6 && !voice) emphasis=.72+.72*Math.min(n.beat/9,(12-n.beat)/3);
            head.emphasis=emphasis;
          });
        }
        const seconds=beat=>{
          if(!expressive || index!==5 || voice || beat<1) return beat*step;
          const local=(beat-1)%3;
          return (beat+.13*(local<1?local:(3-local)/2))*step;
        };
        playVoice(line,time,seconds,out,.105);
      });
    });
  }
  listen('interpretation',show,'change');
  listen('phrase-bpm',show,'change');
  listen('plain',b=>play(b,false));
  listen('expressive',b=>play(b,true));
  show();
})();

(() => {
  const styles=[
    ['Классицизм','Трезвучия и обращения. Слышен переход от доминанты к тонике.','Разложи созвучие альбертиевым басом. Выравняй внутренние восьмые.','Спой фразу с лёгким снятием. Сравни связное и раздельное окончание.','alberti','Соната Моцарта','repertoire.html#mozart-sonata-facile'],
    ['Романтизм','Широкая фактура и певучая мелодия. Задержания смягчают смену гармонии.','Подготовь бас и верхнюю точку арпеджио, затем добавь середину.','Выдели кульминацию и дослушай спад. Повтори при более тихом басе.','nocturne','Ноктюрн Шопена','repertoire.html#chopin-nocturne'],
    ['Импрессионизм','Общие тоны и параллельные созвучия меняют окраску. Сравни плотный и прозрачный регистры.','Отдели бас от среднего слоя, сохрани мягкие атаки.','Слушай верх двойных нот. Сравни равные голоса и выделенную верхнюю линию.','inside','Дебюсси · Лунный свет','repertoire.html#clair-de-lune'],
    ['Блюз','В блюзовой форме сравни созвучия I7, IV7 и V7. Слышишь малую септиму?','Удержи шаффл и отмечай смены баса. Проверь, что пульс не ускорился.','Оставь паузу после короткого ответа. Сравни прямые восьмые и шаффл.','shuffle','Медленный блюз','arrange.html#style-slow-blues'],
    ['Буги-вуги','Повторяющийся бас очерчивает гармонию. Следи за сменой ступени под тем же рисунком.','Запомни рисунок до смены аккорда. Сыграй весь круг без правой.','Добавь короткие акценты. Смести их между долями и сравни устойчивость баса.','boogie','Блюзовые двойные ноты','arrange.html#pattern-blues'],
    ['Регтайм','Чередование низкого баса и созвучий в середине поддерживает синкопы.','Отработай маршрут баса и аккорда без акцента на скачке.','Прохлопай синкопы над шагом левой. Сравни вариант с лигой и без неё.','rag','Джоплин · Артист','repertoire.html#joplin-the-entertainer'],
    ['Госпел','Полные аккорды и движение внутренних голосов. Найди общие звуки соседних созвучий.','Дай басу отдельное начало, затем добавь отклик аккорда.','Спой верх аккорда. Сыграй с акцентом на верхнем, затем на среднем голосе.','gospel','Пример госпела','arrange.html#style-church'],
    ['Барное пианино','Вариант со страйдом. Чередуй бас и аккорд с септимой. Старайся вести терцию и септиму плавно.','Сначала наметь скачок молча. Затем присоедини аккорд между басами.','Держи тему на первом плане. Сравни длинные фразы с короткими ответами.','stride','Джазовый стандарт','arrange.html#style-standard'],
    ['Неоклассика','Повторяющееся арпеджио и медленные смены гармонии. Найди звук, который можно оставить на месте.','Веди рисунок волной. Не акцентируй каждое возвращение большого пальца.','Проведи длинную линию. Повтори над чуть более тихой волной.','wave','Фактура и настроение','writing.html#emotion'],
    ['Киномузыка','Сравни открытые квинты и трезвучия. Прислушайся к тому, как смена баса влияет на ощущение опоры.','Выдержи низкий звук на всю фразу, затем пройди её со сменой баса.','Удержи одинаковую динамику темы и сравни два регистра. Опиши смену характера.','fifth','Музыкальная мастерская','music-workshop.html'],
    ['Минимализм','Постоянный рисунок помогает услышать небольшую перемену одного голоса или акцента.','Повтори остинато без непроизвольных ускорений.','Перенеси акцент на соседнюю ноту. Сравни с исходным вариантом при том же темпе.','ostinato','Внутренний пульс','training.html#pulse'],
    ['Современная эстрада','Аккордовый цикл и ясная линия вокала. Сравни основной вид и обращение аккорда.','Сыграй опоры баса, затем верни перебор. Сохрани место для мелодии.','Спой верхний голос и добавь аккорды тише. Повтори с более редким сопровождением.','pop','Игра в группе','ensemble.html#band']
  ];
  const done=progressBook.styles??={};
  options('style-choice',styles.map(s=>s[0]));
  const index=()=>byId('style-choice').selectedIndex;
  function display() {
    const [,sound,left,right,pattern,title,url]=styles[index()];
    byId('style-lesson').replaceChildren(...[sound,left,right].map((text,j)=>{
      const part=document.createElement('div'), label=document.createElement('b');
      label.textContent=['Фактура и гармония','Левая рука','Правая рука'][j];
      part.append(label,text);
      return part;
    }));
    byId('style-demo').href='arrange.html#pattern-'+pattern;
    byId('style-next').href=url;
    byId('style-next').textContent=title+' →';
    byId('style-done').checked=!!done[index()];
    byId('style-count').textContent='Пройдено стилей · '+styles.filter((_,i)=>done[i]).length+' из '+styles.length;
  }
  listen('style-done',box=>{done[index()]=box.checked;saveProgress();display();},'change');
  listen('style-choice',display,'change');
  display();
})();

(() => {
  const modes=[
    ['Зрительная память','Запомни положение первой ноты на стане и рисунок интервалов. Закрой карточку, ответь и сверь с оригиналом.','blind'],
    ['Слуховая память','Скрой ноты и послушай такт. Пропой первую ноту, назови её и только потом проверь на клавиатуре.','blind'],
    ['Двигательная память','Назови первый палец. Без звука приготовь позицию и мысленно перейди к следующей. Повтори после паузы.','fade'],
    ['Игра с закрытыми глазами','Найди клавиши на ощупь. На знакомом месте без скачков закрой глаза и сыграй правую руку. Затем проверь октаву.','blind'],
    ['Мысленная репетиция','Прочитай такт в тишине, убери ноты и мысленно услышь обе руки до конца. Проверь себя прослушиванием.','blind'],
    ['Гармонические опоры','Назови бас и интервал от него до первой ноты мелодии. Вспомни бас следующего такта. Сыграй только опоры и верни мелодию.','fade'],
    ['Старт с любого такта','Выбери случайный такт. Восстанови первые ноты, затем доиграй без подсказки до конца. Смени точку старта.','blind'],
    ['Восстановление после ошибки','Начни с первого такта под метроном. Пропусти одну долю, считая про себя. Вступи на следующую. Тренажёр отметит пропуск, проверь точность возвращения.','score'],
    ['Генеральная репетиция','Услышь темп заранее. С первой ноты играй до конца без перезапуска. Сохрани попытку перед второй пьесой.','blind']
  ];
  const pieces=['petzold-minuet','arr-joy','arr-morning','arr-lake','arr-canon','mozart-sonata-facile'];
  options('memory-piece',pieces.map(id=>[id,localTitle(id)]));
  options('memory-mode',modes.map(m=>m[0]));
  const card=byId('cue-card'), bars=byId('memory-bar');
  let parts, first;
  function cover(hidden) {
    card.classList.toggle('covered',hidden);
    card.setAttribute('aria-hidden',String(hidden));
    byId('cover').textContent=hidden?'Показать ноты':'Скрыть ноты';
  }
  function update() {
    stopExample();
    const id=byId('memory-piece').value, d=studyScores[id][0], i=bars.selectedIndex;
    const mode=byId('memory-mode').selectedIndex;
    const [,text,view]=modes[mode];
    byId('memory-tip').textContent=text;
    const lines=[d.score,d.bass].map(v=>v.split('|')[i]+' |');
    parts=lines.map(parseVoice);
    first=midiNumber(parts[0].find(n=>n.pitch));
    card.replaceChildren();
    showMusic(card,...lines,d.meter,Number(d.keySigns||0),460);
    if(d.bassClef) {
      const canvas=card.querySelector('canvas');
      canvas.dataset.bassClef=d.bassClef;
      drawScore(canvas,parts[0],d.meter,parts[1]);
    }
    const choices=[-2,2,-1,1,-3].map(offset=>first+offset);
    const pool=[...new Set(parseVoice(d.score).filter(n=>n.pitch).map(midiNumber))];
    for(const n of choices) if(pool.length<5 && !pool.includes(n)) pool.push(n);
    options('first-pitch',[['','Выбери ноту'],...pool.sort((a,b)=>a-b).map(n=>[n,midiLabel(n)])]);
    byId('recall-result').textContent='';
    byId('stage-practice').href=practiceUrl(id,{from:i,to:bars.options.length-1,view,pace:mode>=7?'timed':'free',hands:mode===3?'right':'both'});
    cover(mode===1 || mode===6);
  }
  function choose() {
    options('memory-bar',studyScores[byId('memory-piece').value][0].score.split('|').filter(s=>s.trim()).map((_,i)=>String(i+1)));
    update();
  }
  listen('memory-piece',choose,'change');
  listen('memory-mode',()=>{bars.selectedIndex=0;update();},'change');
  listen('memory-bar',update,'change');
  listen('lot',()=>{
    bars.selectedIndex=(bars.selectedIndex+1+Math.floor(Math.random()*(bars.length-1)))%bars.length;
    update();
  });
  listen('cover',()=>cover(!card.classList.contains('covered')));
  listen('recall',button=>togglePreview(button,parts[0].at(-1).beat*.8,(t,out)=>{
    parts.forEach((line,j)=>playVoice(line,t,.8,out,j?.065:.12));
  }));
  listen('recall-test',()=>{
    const chosen=byId('first-pitch').value;
    byId('recall-result').textContent=!chosen?'Сначала выбери звук.':+chosen===first?'Верно · '+midiLabel(first)+'. Теперь начни отсюда.':'Сверь первую ноту и октаву · '+midiLabel(first)+'.';
    if(chosen) cover(false);
  });
  choose();
})();
