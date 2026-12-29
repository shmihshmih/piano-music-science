'use strict';

(() => {
  const panel = byId('panel'), example = byId('example'), task = byId('task'), result = byId('result');
  const range = n => Array.from({length:n}, (_,i)=>i);
  const names = notes => notes.map(writtenNote).join(' + ');
  const chord = n => [n,n+4,n+7];
  const frames = numbers => numbers.map(n=>[n].flat());
  const keys = keyboardView('manual',36,84,press);
  const scroll=byId('manual').parentElement;
  function centerKeys(notes) {
    const visible=notes.map(n=>keys.get(n)).filter(Boolean);
    if(!visible.length)return;
    const offsets=visible.map(key=>key.offsetLeft);
    scroll.scrollLeft=(Math.min(...offsets)+Math.max(...offsets)+keys.get(60).offsetWidth-scroll.clientWidth)/2;
  }
  let onNote, play, sequence, reveal, cleanup, section;
  const speed = () => 60 / +byId('tempo').value;
  listen('tempo', el=>byId('speed').value=el.value,'input');
  listen('stop', stopExample);
  listen('hear', ()=>play());
  function press(n) {
    withSound((t,out)=>tone(n,t,.52,out),false);
    byId('playing').textContent=midiLabel(n);
    onNote?.(n);
  }
  function mark(notes=[], left=[]) {
    keys.forEach((key,n)=>{
      key.classList.toggle('left-hand',left.includes(n));
      key.classList.toggle('right-hand',notes.includes(n)&&!left.includes(n));
    });
    if(notes.length) {
      byId('playing').textContent=names(notes);
      if(notes.some(n=>keys.has(n)&&(keys.get(n).offsetLeft<scroll.scrollLeft ||
        keys.get(n).offsetLeft+keys.get(n).offsetWidth>scroll.scrollLeft+scroll.clientWidth))) centerKeys(notes);
    }
  }
  function sound(events, {hidden=false, left=[], factor=1, lengths=[], volume=.13, sustain=.87, step}={}) {
    const beat=speed()*factor;
    const starts=[];
    let total=0;
    events.forEach((_,i)=>{ starts.push(total); total+=beat*(lengths[i]??1); });
    withSound((start,out)=>{
      events.forEach((notes,i)=>notes.forEach(n=>tone(n,start+starts[i],beat*(lengths[i]??1)*sustain,out,volume)));
      let prev=-1;
      followSound(start,total+.05,elapsed=>{
        if(elapsed>=total) { stopExample(); return; }
        const i=starts.findLastIndex(time=>time<=elapsed);
        if(i===prev) return;
        prev=i;
        if(!hidden) mark(events[i],left[i]);
        step?.(i);
      },()=>{ mark(); step?.(-1); });
    });
  }
  function el(tag,parent,text,cls) {
    const node=document.createElement(tag);
    if(text!=null) node.textContent=text;
    if(cls) node.className=cls;
    parent.append(node);
    return node;
  }
  const row = parent=>el('div',parent,null,'row');
  const para = (parent,text,cls)=>el('p',parent,text,cls);
  function button(parent,name,action) {
    const b=el('button',parent,name,'button');
    b.onclick=action;
    return b;
  }
  function select(parent,label,items,change,index=0) {
    const s=el('select',el('label',parent,label));
    items.forEach((name,i)=>s.add(new Option(name,i)));
    s.selectedIndex=index;
    s.onchange=()=>{stopExample(); change(+s.value);};
    return s;
  }
  function score(events, spelledEvents, bass, unit='q', meter) {
    const box=el('div',example,null,'score');
    const parts=events.map((notes,i)=>{
      const low=bass?.[i]??notes.filter(n=>n<60);
      const pitches=spelledEvents?.[i]??notes.map(writtenNote);
      return [false,true].map(isLow=>(pitches.filter((_,j)=>low.includes(notes[j])===isLow).join('+')||'R')+'/'+unit);
    });
    for(let i=0;i<parts.length;i+=8) {
      const group=parts.slice(i,i+8);
      const line=k=>group.map(pair=>pair[k]).join(' ')+' |';
      showMusic(box,line(0),group.some(pair=>pair[1][0]!=='R')?line(1):null,
        meter||group.length+'/'+(unit==='e'?8:4),0,Math.max(390,140+group.length*83));
    }
    return box;
  }
  function reset() {
    stopExample();
    mark();
    onNote=null;
    play=null;
    sequence=[];
    reveal=true;
    for(const node of [example,task,result]) {
      node.replaceChildren();
      node.hidden=false;
    }
    byId('transport').hidden=false;
    byId('instrument').hidden=false;
    centerKeys([60,72]);
    byId('playing').textContent='Выбирай клавиши мышью или стрелками и нажимай Enter.';
  }
  function demo(events,config={}) {
    sequence=events;
    play=()=>sound(events,config);
    if(!config.hidden) {
      score(events,config.spelling,config.left,config.unit,config.meter);
      centerKeys(events.flat());
    }
  }
  function question(prompt,answers,why='',parent=task,report=result) {
    para(parent,prompt);
    const line=row(parent);
    const order=[...answers];
    for(let i=order.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [order[i],order[j]]=[order[j],order[i]];
    }
    for(const answer of order) button(line,answer,()=>{
      report.textContent=answer===answers[0]?'Верно! '+why:'Попробуй ещё раз. '+why;
    });
  }
  function repeat(events, prompt='Повтори пример по порядку. Звуки одного аккорда можно нажать по очереди.') {
    para(task,prompt);
    const progress=el('output',task);
    let i,remaining;
    function start() {
      i=0;
      remaining=new Set(events[0]);
      progress.textContent='0 из '+events.length;
      result.textContent='';
    }
    start();
    button(row(task),'Сначала',start);
    onNote=n=>{
      if(i===events.length) return;
      if(!remaining.delete(n)) {
        result.textContent='Проверь шаг '+(i+1)+(reveal?' · осталось '+names([...remaining]):' и попробуй ещё раз.');
        return;
      }
      result.textContent='';
      if(!remaining.size) {
        i++;
        progress.textContent=i+' из '+events.length;
        if(i===events.length) result.textContent='Верно! Все звуки сыграны.';
        else remaining=new Set(events[i]);
      }
    };
  }
  function lessons(index) {
    select(panel,'Урок',advancedLessons.map(([name],i)=>(i+25)+'. '+name),i=>location.hash='lesson-'+(i+25),index);
    const [title,text,notes,prompt,...choices]=advancedLessons[index];
    el('h3',panel,(index+25)+'. '+title);
    para(panel,text);
    const spelling=notes.split(' ').map(group=>group.split('+'));
    demo(spelling.map(group=>group.map(p=>midiNumber(readScorePitch(p)))),{spelling});
    repeat(sequence);
    const quiz=el('div',task);
    const feedback=el('output',task);
    question(prompt,choices,'',quiz,feedback);
    const links=row(task);
    if(index) el('a',links,'← Предыдущий урок').href='#lesson-'+(index+24);
    if(index===23) el('a',links,'К композиции').href='#compose';
    el('a',links,'Следующий урок →').href='#lesson-'+(index+26);
  }

  const triads=[[0,4,7],[2,5,9],[4,7,11],[5,9,12],[7,11,14],[9,12,16],[11,14,17]];
  const numerals=['I','ii','iii','IV','V','vi','vii°'];
  // Use diatonic letter names even when two spellings share a piano key.
  function spellHarmony(midi,tonic,rootLetter,quality) {
    const distance=(midi-tonic+12)%12;
    let degree=[0,1,1,2,2,3,4,4,4,5,6,6][distance];
    if(distance===9&&quality==='°7')degree=6;
    const letter=letters[(letters.indexOf(rootLetter)+degree)%7];
    const octave=Math.round((midi-semitones[letters.indexOf(letter)])/12)-1;
    const delta=midi-midiOf(letter,octave);
    if(Math.abs(delta)>2)return writtenNote(midi);
    return letter+['bb','b','','#','##'][delta+2]+octave;
  }
  function rotate(notes,k) {
    const a=notes.slice();
    while(k--) a.push(a.shift()+12);
    return a;
  }
  function nearest(notes,prev) {
    const cost=a=>a.reduce((s,n,i)=>s+Math.abs(n-prev[i]),0);
    return notes.flatMap((_,i)=>[-12,0,12].map(offset=>rotate(notes,i).map(n=>n+offset)))
      .filter(a=>a[0]>=36&&a.at(-1)<=84).sort((a,b)=>cost(a)-cost(b))[0];
  }
  function parallels(a,b) {
    const flags=[];
    a.forEach((n,i)=>a.forEach((m,j)=>{
      const gap=(m-n)%12;
      if(i<j && [0,7].includes(gap) && (b[j]-b[i])%12===gap && (b[i]-n)*(b[j]-m)>0)
        flags.push((gap?'квинты':'октавы')+' в голосах '+(i+1)+' и '+(j+1));
    }));
    return flags;
  }
  function harmony() {
    const wheel=el('div',panel,null,'wheel');
    const center=el('strong',wheel);
    const circle=['C','G','D','A','E','B','F♯','D♭','A♭','E♭','B♭','F'];
    let root=0, progression=[0,3,4,0];
    const points=[[4,1],[6,1],[7,2],[7,4],[7,6],[6,7],[4,7],[2,7],[1,6],[1,4],[1,2],[2,1]];
    const choices=circle.map((name,i)=>{
      const b=button(wheel,name,()=>{root=i*7%12; update();});
      b.style.gridColumn=points[i][0];
      b.style.gridRow=points[i][1];
      return b;
    });
    para(panel,'Выбери мажорную тональность на квинтовом круге. Соседи отличаются одним ключевым знаком, кроме перехода между диезной и бемольной записью.');
    const kinds={'Мажор':[0,4,7],'Минор':[0,3,7],'Уменьшённое':[0,3,6],'Увеличенное':[0,4,8],sus4:[0,5,7],maj7:[0,4,7,11],m7:[0,3,7,10],'7':[0,4,7,10],'ø7':[0,3,6,10],'°7':[0,3,6,9],add9:[0,4,7,14],'9':[0,4,7,10,14],'11':[0,4,7,10,14,17],'13':[0,4,7,10,14,17,21]};
    const controls=row(panel);
    const mode=select(controls,'Задача',['Цепочка ступеней','Построить аккорд','Разрешить V7','Гармонизовать мелодию'],update);
    const type=select(controls,'Вид',[...Object.keys(kinds),'Свой набор'],()=>{inv.selectedIndex=0;update();},Object.keys(kinds).indexOf('Мажор'));
    const custom=new Set([0,4,7]);
    const inv=select(controls,'Обращение',[],update);
    const smooth=select(controls,'Голоса',['Ближайшее расположение','Основной вид'],update);
    const variant=select(controls,'Вариант',['Основные функции','Альтернатива 1','Альтернатива 2'],update);
    const melody=el('div',panel,null,'row');
    const degrees=[2,3,4,2].map((degree,i)=>select(melody,'Нота '+(i+1),range(7).map(d=>(d+1)+' ст.'),update,degree));
    const editor=el('div',panel);
    function update() {
      reset();
      const m=mode.selectedIndex, base=48+root;
      center.textContent=circle[root*7%12];
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',i*7%12===root));
      type.parentElement.hidden=inv.parentElement.hidden=m!==1;
      smooth.parentElement.hidden=m!==0;
      editor.hidden=m!==0&&m!==1;
      variant.parentElement.hidden=melody.hidden=m!==3;
      editor.replaceChildren();
      let events;
      if(m===1) {
        let offsets=Object.values(kinds)[type.selectedIndex];
        if(!offsets) {
          para(editor,'Выбери расстояния от основного тона в полутонах. Ноль — постоянная опора.');
          const line=row(editor);
          for(let n=1;n<=23;n++) {
            const b=button(line,'+'+n,()=>{
              if(custom.has(n))custom.delete(n);
              else custom.add(n);
              inv.selectedIndex=0;
              update();
            });
            b.setAttribute('aria-pressed',custom.has(n));
          }
          offsets=[...custom].sort((a,b)=>a-b);
        }
        const k=Math.max(0,inv.selectedIndex);
        inv.replaceChildren(...offsets.map((_,i)=>new Option(i?i+'-е':'Основной вид',i)));
        inv.selectedIndex=k;
        const notes=offsets.map(n=>n+base);
        for(let i=0;i<k;i++) {
          let n=notes.shift();
          while(n<=notes.at(-1)) n+=12;
          notes.push(n);
        }
        while(notes.at(-1)>84) notes.forEach((n,i)=>notes[i]=n-12);
        events=[notes];
        para(example,'Бас · '+writtenNote(notes[0])+' · '+names(notes));
      } else if(m===2) {
        events=[[base-5,base+7,base+11,base+17],[base,base+7,base+12,base+16]];
        para(example,'V7 → I · VII ↑ I, IV ↓ III. Слушай, как вводный тон поднимается, а септима спускается.');
        para(example,writtenNote(base+11)+' → '+writtenNote(base+12)+' · '+writtenNote(base+17)+' → '+writtenNote(base+16),'hint');
      } else {
        const plan=m===3?degrees.map(field=>{
          const degree=field.selectedIndex;
          const matches=[0,3,4,5,1,2,6].filter(i=>triads[i].some(n=>n%12===semitones[degree]));
          return matches[variant.selectedIndex];
        }):progression;
        if(m===0) {
          const line=row(editor);
          numerals.forEach((s,i)=>button(line,'+ '+s,()=>{if(progression.length<8) {progression.push(i);update();}else result.textContent='До восьми аккордов. Удали последний, чтобы заменить его.';}));
          button(line,'Убрать последний',()=>{if(progression.length>1)progression.pop();update();});
          button(line,'Сбросить',()=>{progression=[0,3,4,0];update();});
        }
        events=[];
        plan.forEach((d,i)=>{
          const a=triads[d].map(n=>base+n);
          if(m===3) events.push([...a.map(n=>n-12),base+12+semitones[degrees[i].selectedIndex]]);
          else events.push(i&&!smooth.selectedIndex?nearest(a,events[i-1]):a);
        });
        if(m===3)para(example,'Выбери четыре ступени мелодии. Каждый вариант подбирает трезвучия по вхождению ноты в аккорд. Проверь голосоведение и послушай, как меняется смысл фразы.');
        para(example,plan.map(i=>numerals[i]+' · '+['T','S','T / D','S','D','T / S','D'][i]).join(' → '),'hint');
        para(example,'T — тоника, S — субдоминанта, D — доминанта. Функция зависит от контекста. На клавишах чёрные ноты подписаны диезами.');
        events.slice(1).forEach((a,i)=>{
          const prev=events[i],common=prev.filter(n=>a.some(x=>(x-n)%12===0));
          para(example,(i+1)+' → '+(i+2)+' · Общие тоны по классу высоты: '+(common.map(n=>keyboard[n%12]).join(', ')||'нет')+'. Параллельные квинты и октавы: '+(parallels(prev,a).join(', ')||'нет')+'.');
        });
      }
      const quality=m===1?type.selectedOptions[0].textContent:'';
      const spelling=events.map(notes=>notes.map(n=>quality==='Свой набор'?writtenNote(n):
        spellHarmony(n,base,center.textContent[0],quality)));
      if(events.length>1)para(example,'Во время звучания зелёная точка отмечает общий тон с предыдущим аккордом, даже при смене октавы.');
      demo(events,{spelling,step:i=>{
        keys.forEach((key,n)=>key.classList.toggle('common',i>0&&events[i].includes(n)&&
          events[i-1].some(prev=>(n-prev)%12===0)));
      }});
      mark(events[0]);
      repeat(events);
    }
    update();
  }

  function handDiagram(parent) {
    const hands=row(parent);
    const diagrams=['Левая','Правая'].map((title,i)=>{
      const box=el('div',hands,null,'hand-diagram');
      const fingers=range(5).map(j=>{
        const f=i?j+1:5-j;
        const x=18+26*j,y=[55,25,15,21,34][f-1];
        return '<g data-f="'+f+'"><path d="M'+x+' 78 V'+y+'"/><text x="'+x+'" y="'+(y+5)+'">'+f+'</text></g>';
      });
      box.innerHTML='<svg viewBox="0 0 140 114" aria-hidden="true"><rect x="10" y="65" width="120" height="48" rx="22"/>'+fingers.join('')+'</svg>';
      el('span',box,title);
      return box;
    });
    return (left,right)=>diagrams.forEach((box,i)=>{
      const pattern=i?right:left;
      box.querySelectorAll('g').forEach(g=>g.classList.toggle('down',pattern.includes(g.dataset.f)));
    });
  }
  function texture(index) {
    const controls=row(panel);
    const kind=select(controls,'Фактура',textures.map(t=>t[0]),i=>location.hash='texture-'+i,index);
    const hands=select(controls,'Играть',['Вместе','Левая','Правая'],update);
    function update() {
      reset();
      const [name,info,pattern]=textures[kind.selectedIndex];
      const low=frames(pattern).map(a=>a.map(n=>48+n));
      const high=frames(pattern.map((_,i)=>kind.selectedIndex===5?[76,74,72,71,69,71,72,74][i]:[72,76,79,76,74,72,71,72][i]));
      const notes=low.map((a,i)=>hands.selectedIndex===1?a:hands.selectedIndex===2?high[i]:a.concat(high[i]));
      para(example,name+'. '+info);
      para(example,'Синий — левая рука, золотой — правая. Выбери одну партию и повтори её в своём темпе.');
      const eighth=pattern.length===8;
      const fingerings=[
        ['5','1','3','1'],['5','31','31'],['5','3','2','1','2','1','2','3'],
        ['531'],['51'],['5','4','3','2','1','2','3','4'],['5','2','1','2'],
        ['5','531','5','531'],['52','52','51','51','52','52','51','51'],
        ['5','2','1','2','5','2','1','2'],['5','2','1','4','3','2','1','2']
      ][kind.selectedIndex];
      const treble=kind.selectedIndex===5?'54321234':'13532121';
      const activeLeft=hands.selectedIndex===2?[]:low;
      const step=i=>highlight(i<0||hands.selectedIndex===2?'':fingerings[i%fingerings.length],
        i<0||hands.selectedIndex===1?'':treble[i]);
      demo(notes,{left:activeLeft,unit:eighth?'e':'q',meter:eighth?'4/4':pattern.length+'/4',factor:eighth ? .5 : 1,step});
      const highlight=handDiagram(example);
      para(example,'Пример аппликатуры · 1 — большой палец, 5 — мизинец. При воспроизведении следи за подсветкой пальцев.');
      button(example,'По шагам',()=>{
        stopExample();
        const j=next++%notes.length;
        step(j);mark(notes[j],activeLeft[j]);
        withSound((t,out)=>notes[j].forEach(n=>tone(n,t,.5,out)),false);
      });
      let next=0;
      repeat(notes);
    }
    update();
  }

  function hearing() {
    const controls=row(panel);
    const mode=select(controls,'Задание',['Тональность','Ступень','Обращение септаккорда','Ошибка в мелодии','Число звуков','Пропущенный аккорд','Модуляция','Ритмический диктант','Гармонический диктант','Память','Внутренний слух'],generate);
    const level=select(controls,'Длина для памяти',range(7).map(i=>(i+3)+' нот'),generate);
    button(controls,'Новое задание',generate);
    function generate() {
      reset();
      const m=mode.selectedIndex;
      level.parentElement.hidden=m!==9;
      let events,answers,text,config={hidden:true};
      const scale=[60,62,64,65,67,69,71];
      const options=['C','F','G'];
      const idx=pick([0,1,2]), tonic=[48,53,55][idx];
      const ordered=(list,i)=>[list[i],...list.filter((_,k)=>k!==i)];
      switch(m) {
        case 0:
          text='Определи мажорную тональность оборота I–V–I. Перед ним звучит эталон ля первой октавы.';
          events=[[69],chord(tonic),chord(tonic+7),chord(tonic)];
          answers=ordered(options,idx); break;
        case 1: {
          const i=pick(range(7));
          events=[chord(60),[scale[i]]];
          text='После до мажора звучит одна ступень. Какая?';
          answers=ordered(['I','II','III','IV','V','VI','VII'],i); break;
        }
        case 2: {
          const i=pick(range(4));
          events=[rotate([55,59,62,65],i)];
          text='Определи положение G7 по басу.';
          answers=ordered(['Основной вид','Квинтсекстаккорд','Терцквартаккорд','Секундаккорд'],i); break;
        }
        case 3: {
          const i=pick(range(4)), ns=[60,64,67,72];
          ns[i]+=pick([-1,1]);
          events=frames(ns); text='Ожидается до–ми–соль–до. Какой звук изменён?';
          answers=ordered(['Первый','Второй','Третий','Четвёртый'],i); break;
        }
        case 4:
          events=[[60,64,67,71].slice(0,idx+2)];
          answers=ordered(['2','3','4'],idx); text='Сколько разных звуков взято одновременно?'; break;
        case 5:
          events=[chord(48),chord(tonic),chord(55),chord(48)];
          text='Заполни пробел в C – ? – G – C.'; answers=ordered(options,idx); break;
        case 6:
          events=[chord(48),chord(55),chord(48),chord(tonic+7),chord(tonic),chord(tonic)];
          text='Начало в до мажоре. Где закончилась фраза?';
          answers=ordered(['Остались в C','В F','В G'],idx); break;
        case 7: {
          const lengths=pick([[1,1,2],[.5,.5,1,2],[2,1,.5,.5],[1,.5,.5,1,1]]);
          events=frames(lengths.map(()=>65)); config.lengths=lengths;
          text='Запиши один такт 4/4. Единица — четверть. Нажимай длительности в порядке звучания.';
          inputRow(['½','1','2'],lengths.map(x=>x===.5?'½':String(x))); break;
        }
        case 8: {
          const plan=[0,pick([0,1,2]),pick([1,2]),0];
          events=plan.map(i=>chord([48,53,55][i]));
          text='Запиши четыре аккорда. Начало и конец в до мажоре.';
          inputRow(options,plan.map(i=>options[i])); break;
        }
        case 9:
          events=frames(range(3+level.selectedIndex).map(()=>pick(scale)));
          text='Запомни последовательность в первой октаве. После точного повтора увеличь длину.';
          reveal=false; repeat(events,'Сыграй услышанное от C4 до B4.'); break;
        case 10:
          events=frames([60,...range(4).map(()=>pick(scale))]);
          text='Спой по нотам мысленно. Сыграй без подсказки, затем сравни с образцом.';
          score(events); repeat(events); break;
      }
      para(example,text,'hint');
      demo(events,config);
      if(answers) question('Твой ответ',answers);
      const solution=el('details',task);
      el('summary',solution,'Показать разбор');
      para(solution,(answers?'Ответ · '+answers[0]+'. ':'')+events.map(names).join(' → ')+(config.lengths?' · Доли '+config.lengths.join(' + '):''));
      button(solution,'Послушать с подсветкой',()=>sound(events,{...config,hidden:false}));
    }
    function inputRow(labels,target) {
      let entered=[];
      const line=row(task),out=el('output',task);
      labels.forEach(label=>button(line,label,()=>{
        if(entered.length<target.length) entered.push(label);
        out.textContent=entered.join(' · ');
        if(entered.length===target.length) result.textContent=entered.every((x,i)=>x===target[i])?'Верно!':'Проверь позицию '+(entered.findIndex((x,i)=>x!==target[i])+1);
      }));
      button(line,'Стереть',()=>{entered=[];out.textContent=result.textContent='';});
    }
    generate();
  }

  function physics() {
    const controls=row(panel);
    const key=select(controls,'Клавиша',range(88).map(i=>(i+1)+' · '+midiLabel(i+21)),update,48);
    const tuning=select(controls,'Интервал',['Прима','Чистая октава','Чистая квинта','Темперированная квинта','Чистая терция','Темперированная терция','Пифагорова комма'],update);
    const color=select(controls,'Тембр',['Синус','Три гармоники','Модель педального резонанса'],update);
    const label=el('label',controls,'Расстройка второго тона, Гц');
    const detune=el('input',label);
    Object.assign(detune,{type:'range',min:-8,max:8,step:.25,value:2});
    detune.oninput=update;
    para(panel,'Выбери приму и меняй расстройку от 0 до 5 Гц. Услышь пульсацию громкости. Для сравнения строев обнули расстройку и включи гармоники.');
    button(controls,'Обнулить расстройку',()=>{detune.value=0;update();});
    function update() {
      reset();
      const n=key.selectedIndex+21, f=440*2**((n-69)/12);
      const ratio=[1,2,1.5,2**(7/12),1.25,2**(4/12),(3/2)**12/2**7][tuning.selectedIndex];
      const g=f*ratio+Number(detune.value);
      para(example,'f = 440 × 2^((MIDI − 69) / 12) · '+writtenNote(n)+' = '+f.toFixed(2)+' Гц. Второй тон '+g.toFixed(2)+' Гц ('+detune.value+' Гц к строю).','hint');
      para(example,'Октава 2:1 удваивает частоту. В квинте 3:2 третья гармоника нижнего звука совпадает со второй гармоникой верхнего. Двенадцать чистых квинт превышают семь октав на '+(1200*Math.log2((3/2)**12/2**7)).toFixed(2)+' цента. Это пифагорова комма.');
      const [a,b]=[[1,1],[2,1],[3,2],[3,2],[5,4],[5,4],[1,1]][tuning.selectedIndex];
      para(example,'Разница частот компонентов '+a+' × f₁ и '+b+' × f₂ равна '+Math.abs(a*f-b*g).toFixed(2)+' Гц. Биения слышны при наличии обоих близких компонентов. У чистого синуса есть только основной тон.');
      const partials=color.selectedIndex?[1,.28,.11]:[1];
      const components=[f,g].flatMap(hz=>partials.map((amp,i)=>[hz*(i+1),amp]));
      if(color.selectedIndex===2) components.push([f*2.002,.12],[g*1.999,.12]);
      para(example,'При нажатой правой педали свободные струны откликаются на близкие частоты. Модель добавляет два тихих призвука с долгим затуханием. Графики показывают расчётный сигнал без затухания.');
      const graphs=el('div',example,null,'graphs');
      for(const spectrum of [false,true]) {
        const box=el('div',graphs);
        const max=Math.max(...components.map(c=>c[0]))*1.08;
        const caption=spectrum?'Спектр · 0–'+Math.round(max)+' Гц':'Осциллограмма · '+(4000/f).toFixed(2)+' мс';
        para(box,caption);
        const canvas=el('canvas',box);
        canvas.width=600;canvas.height=200;
        canvas.setAttribute('aria-label',caption);
        const ctx=canvas.getContext('2d');
        ctx.fillStyle='#a4deb8';ctx.strokeStyle='#ddeeac';ctx.lineWidth=2;
        if(spectrum) {
          components.forEach(([hz,amp])=>ctx.fillRect(600*hz/max,190-amp*160,4,amp*160));
          para(box,components.map(([hz])=>hz.toFixed(1)).join(' · ')+' Гц');
        } else {
          for(let x=0;x<600;x++) ctx.lineTo(x,100-29*components.reduce((s,[hz,amp])=>s+amp*Math.sin(2*Math.PI*hz*x*4/(600*f)),0));
          ctx.stroke();
        }
      }
      play=()=>withSound((t,out)=>components.forEach(([hz,amp],i)=>{
        if(hz<out.context.sampleRate/2) tone(69+12*Math.log2(hz/440),t,i>=partials.length*2?6:4,out,.13*amp,[1]);
      }));
      onNote=m=>{key.selectedIndex=m-21;update();};
      question('Какая расстройка двух синусоид даёт три биения в секунду?',['3 Гц','6 Гц','12 Гц']);
    }
    update();
  }

  function layers() {
    const controls=row(panel);
    const toggles=['Мелодия','Бас','Средний голос','Украшения'].map(name=>{
      const label=el('label',controls,name),box=el('input',label);
      box.type='checkbox';box.checked=true;box.onchange=update;
      return box;
    });
    function set(...indices) { toggles.forEach((b,i)=>b.checked=indices.includes(i));update(); }
    const presets=row(panel);
    button(presets,'Только каркас',()=>set(0,1));
    button(presets,'Полная фактура',()=>set(0,1,2,3));
    const guide=[
      'Найди опорный бас в начале и конце. Белые клавиши и завершение G–C указывают на до мажор.',
      'Оставь мелодию. Первые три звука поднимаются от ми через соль к ля. Найди возвращение к соль.',
      'Первые два такта — вопрос с остановкой на доминанте. В следующих двух звучит ответ.',
      'Оставь бас и верх. Подпиши гармонии по полутактам: C–F | Dm–G | C–F | G–C.',
      'Проверь, есть ли устойчивый новый центр. Здесь остановка на соль не закреплена модуляцией.',
      'Добавь средний голос. Заметь, что он движется меньшими шагами, чем бас.',
      'Найди верхнюю точку третьего такта. Начни тише, чтобы оставить запас для кульминации.',
      'Отключи украшения. Сыграй каркас. Затем замени повторные четверти одной половинной.',
      'Верни украшения. Сыграй короткие звуки легче опорных.',
      'Запиши свой вариант в редакторе. Измени темп и придумай другой ответ, сохранив финальный бас.'
    ];
    const step=select(panel,'Разбор',['Тональность','Тема','Фразы','Гармония','Смена центра','Голоса','Кульминация','Упрощение','Восстановление','Интерпретация'],i=>{
      const mask=[[0,1],[0],[0,1],[0,1],[0,1,2],[0,1,2],[0],[0,1],[0,1,2,3],[0,1,2,3]];
      set(...mask[i]);
    });
    function update() {
      reset();
      const [top,bottom,middle,orn]=toggles.map(b=>b.checked);
      toggles[3].disabled=!top;
      para(example,guide[step.selectedIndex],'hint');
      if(!top&&!bottom&&!middle) {
        para(example,'Выбери хотя бы один голос.');
        byId('transport').hidden=true;return;
      }
      const low=[48,53,50,43,48,53,43,48],inner=[55,57,57,59,55,57,59,55];
      const melody=[64,69,65,67,72,77,74,72],extra=[67,67,69,71,76,76,71,72];
      const events=[],left=[];
      for(let i=0;i<16;i++) {
        const j=i>>1;
        const bass=[...(bottom?[low[j]]:[]),...(middle?[inner[j]]:[])];
        left.push(bass);
        events.push([...bass,...(top?[orn&&i%2?extra[j]:melody[j]]:[])]);
      }
      const bars=row(example);
      const labels=['C · F','Dm · G','C · F','G · C'].map((s,i)=>el('span',bars,(i+1)+' · '+s,'beat'));
      for(let i=0;i<16;i+=4)score(events.slice(i,i+4),null,left.slice(i,i+4));
      play=()=>sound(events,{left,step:i=>labels.forEach((b,j)=>b.classList.toggle('active',i>=0&&j===(i>>2)))});
      repeat(events);
      el('a',task,'Открыть редактор').href='editor.html';
    }
    update();
  }

  function compose() {
    const steps=[
      ['Мотив','Нажми три белые клавиши от C4 до C5. Новый мотив заменит предыдущий. Попробуй скачок и шаг обратно.'],
      ['Развитие','Сравни мотив с его повтором на ступень выше. Узнай его по направлению движения.'],
      ['Вопрос и ответ','Останови вопрос на соль, а вторую фразу заверши на до. Сравни степень завершённости.'],
      ['Бас','Добавь опоры до и соль. Измени рисунок баса переключателем фактуры.'],
      ['Контраст','Поверни порядок звуков во второй фразе. Сравни с исходным движением.'],
      ['Напряжение','Слушай си перед последним до. Спой разрешение до того, как его сыграешь.'],
      ['Вступление и кода','Предваряй мотив двумя опорами. После ответа повтори заключительный оборот.'],
      ['Вариация','Вместо точного повтора начни на ступень выше и вернись к исходной тонике.'],
      ['Стили','Сравни три аккомпанемента. Выбери темп и послушай, как меняется характер одной темы.'],
      ['Миниатюра','Исполни обе партии по очереди, затем вместе. Сохрани текст нот и попробуй изменить последнюю фразу.']
    ];
    const step=select(panel,'Этап',steps.map(([s],i)=>(i+1)+'. '+s),update);
    const style=select(panel,'Фактура',['Опорный бас','Ломаные аккорды','Бас и двузвучия'],update);
    const scale=[60,62,64,65,67,69,71,72,74];
    let motif=[60,64,62],draft=[];
    const status=para(panel,'');
    button(panel,'Ввести заново',()=>{draft=[];status.textContent='Выбери три ноты.';});
    function update() {
      reset();
      const i=step.selectedIndex;
      style.parentElement.hidden=i<3;
      para(example,steps[i][1],'hint');
      para(example,'Мотив · '+motif.map(writtenNote).join(' → ')+'. На любом этапе можно сыграть новый мотив в первой октаве.');
      const raised=motif.map(n=>scale[scale.indexOf(n)+1]);
      const answer=i===1||i>=7?raised:i>=4?[...motif].reverse():motif;
      const tune=i===0?motif:[...motif,67,...answer.slice(0,2),i>=5?71:answer[2],72];
      if(i>=6) tune.splice(0,0,60,67,64,67);
      if(i>=6) tune.push(74,71,72,72);
      const left=tune.map((_,j)=>{
        if(i<3)return [];
        const position=i>=6?j-4:j;
        const base=(position===3||position===6||position===12||position===13)?43:48;
        return [[base],[base+[0,4,7,0][j%4]],j%2?[base+4,base+7]:[base]][style.selectedIndex];
      });
      const events=tune.map((n,j)=>[...left[j],n]);
      for(let j=0;j<tune.length;j+=4)score(events.slice(j,j+4),null,left.slice(j,j+4));
      play=()=>sound(events,{left});
      const line=row(task);
      button(line,'Мелодия',()=>sound(frames(tune)));
      if(i>=3)button(line,'Аккомпанемент',()=>sound(left,{left}));
      if(i<9)button(line,'Следующий этап',()=>{step.selectedIndex++;update();});
      button(line,'Скачать ноты TXT',()=>{
        const content=['Темп '+byId('speed').value+' уд/мин. Каждый шаг — четверть.',...events.map((a,j)=>(j+1)+'. '+names(left[j])+' | '+writtenNote(tune[j]))].join('\n');
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
        a.download='klavir-motif.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
      });
      onNote=n=>{
        if(!scale.slice(0,8).includes(n)) {result.textContent='Выбери белую клавишу от C4 до C5.';return;}
        draft.push(n);
        status.textContent=draft.map(writtenNote).join(' → ');
        if(draft.length===3) {motif=draft;draft=[];update();}
      };
    }
    update();
  }

  function glossary() {
    const input=el('input',el('label',panel,'Найти термин '));
    input.type='search';input.placeholder='Например, legato';
    para(panel,'Произношение зависит от голосов браузера. Для буквенных обозначений смотри также словарь нотных знаков.');
    el('a',panel,'Словарь знаков и примеры записи').href='notation.html';
    const list=el('div',panel);
    byId('transport').hidden=byId('instrument').hidden=true;
    function render() {
      list.replaceChildren();
      for(const [group,entries] of Object.entries(musicTerms)) {
        const matches=entries.filter(a=>(group+' '+a.join(' ')).toLowerCase().includes(input.value.toLowerCase().trim()));
        if(!matches.length) continue;
        el('h3',list,group);
        for(const [word,description,kind] of matches) {
          const box=el('div',list,null,'term');
          el('b',box,word+' · ');el('span',box,description+' ');
          if(kind) button(box,'Слушать',()=>{
            const [notes,factor=1,sustain=.87,volume=.13]=termExamples[kind];
            sound(frames(notes),{factor,sustain,volume,hidden:true});
          });
          if('speechSynthesis' in window) button(box,'Произнести',()=>{
            stopExample();
            speechSynthesis.cancel();
            const u=new SpeechSynthesisUtterance(word.split(' · ')[0]);
            u.lang=group==='Названия нот'?'ru-RU':'it-IT';
            u.onerror=()=>result.textContent='Голос недоступен. Проверь языки синтеза речи в браузере.';
            speechSynthesis.speak(u);
          });
        }
      }
      if(!list.children.length) para(list,'Совпадений нет. Попробуй часть слова.');
    }
    input.oninput=render;
    cleanup=()=>window.speechSynthesis?.cancel();
    render();
  }

  function drills() {
    const controls=row(panel);
    const mode=select(controls,'Навык',['Найди ошибку','Собери аккорд','Закончи фразу','Гармонизатор','Конструктор мотивов','Транспонирование','Чтение наперёд','Независимость рук','Музыкальный детектив','Экзамен'],generate);
    button(controls,'Заново',generate);
    function generate() {
      reset();
      const m=mode.selectedIndex;
      const root=pick([60,62,65,67]);
      const tune=[60,64,62,67,65,62,59,60];
      if(m===0) {
        const error=pick(range(4));
        const notes=[60,62,64,65];notes[error]++;
        demo(frames(notes));
        question('В начале до мажорной гаммы один звук записан выше на полутон. Найди его.',[error+1,...range(4).filter(n=>n!==error).map(n=>n+1)],'Сравни с C4 D4 E4 F4.');
      } else if(m===1) {
        const notes=chord(root);
        demo([notes],{hidden:true});
        repeat([notes],'Построй мажорное трезвучие вверх от '+writtenNote(root)+'.');
      } else if(m===2) {
        demo(frames(tune.slice(0,-1)));
        repeat([[60]],'Закончи фразу устойчивой тоникой до мажора в первой октаве.');
      } else if(m===3) {
        demo(frames([64,65,71,72]));
        para(task,'Подбери к каждой ноте трезвучие, в котором она встречается. Заверши на тонике.');
        const line=row(task);
        let i=0;
        ['C','F','G'].forEach((name,j)=>button(line,name,()=>{
          if(i===4)return;
          const a=chord([48,53,55][j]);
          sound([[...a,64+[0,1,7,8][i]]]);
          if(j===[0,1,2,0][i]) result.textContent=++i===4?'Верно! I–IV–V–I.':'Верно. Теперь нота '+(i+1);
          else result.textContent='Попробуй другое трезвучие. Проверь его состав.';
        }));
      } else if(m===4) {
        const motifs=[[60,64,67,64],[65,69,67,65],[62,65,67,71],[72,67,64,60]];
        const chosen=[];
        para(task,'Собери четыре такта. Начни с темы и закончи ответом.');
        const line=row(task);
        ['Тема','Развитие','Вопрос','Ответ'].forEach((label,i)=>button(line,label,()=>{
          if(chosen.length===4)return;
          chosen.push(i);
          score(frames(motifs[i]));
          play=()=>sound(frames(chosen.flatMap(k=>motifs[k])));
          byId('transport').hidden=false;
          if(chosen.length===4) result.textContent=chosen[0]===0&&i===3?'Форма собрана. Послушай переходы.':'Проверь первый и последний такты.';
        }));
        byId('transport').hidden=true;
      } else if(m===5) {
        demo(frames(tune));
        const offset=pick([2,5,7]);
        repeat(frames(tune.map(n=>n+offset)),'Перенеси мелодию вверх на '+offset+' полутонов. Начни с '+writtenNote(60+offset)+'.');
      } else if(m===6) {
        const events=frames(range(8).map(()=>pick([60,62,64,65,67,69])));
        const cards=el('div',example,null,'read');
        events.forEach(([n])=>{
          const box=el('div',cards);
          showMusic(box,writtenNote(n)+'/q |',null,'1/4',0,175);
        });
        para(task,'Запомни следующую ноту заранее. Нажми «Слушать» — ноты исчезнут по одной под метроном. Повтори по памяти.');
        play=()=>sound(frames(events.map(()=>83)),{hidden:true,sustain:.09,step:i=>{
          [...cards.children].forEach((el,j)=>el.style.visibility=i<0||j<=i?'hidden':'visible');
        }});
        button(task,'Показать ноты',()=>{stopExample();[...cards.children].forEach(el=>el.style.visibility='');});
        repeat(events);
      } else if(m===7) {
        const events=[[48,64],[67],[50,65],[69],[52,67],[71],[48,64],[60]];
        const left=events.map(a=>a.filter(n=>n<60));
        demo(events,{left,factor:.5,unit:'e',meter:'4/4'});
        repeat(events,'Левая отмечает каждую долю, правая играет восьмые. Проверяется порядок звуков, ритм сверяй с образцом.');
      } else if(m===8) {
        const minor=pick([true,false]);
        const phrase=[60,minor?63:64,67,65,62,60];
        const events=frames([...phrase,...phrase]);
        play=()=>sound(events,{hidden:true,volume:.14,step:i=>{if(i>=0&&i%3===0)withSound((t,out)=>click(t,true,out),false);}});
        question('Слушай акценты. Какой лад, метр и форма у двух фраз?',[(minor?'Минор':'Мажор')+' · 3/4 · AA',(minor?'Мажор':'Минор')+' · 3/4 · AA','Минор · 2/4 · AB','Мажор · 4/4 · AB'],'Терция определяет лад. Считай от акцента до акцента.');
        question('Какое трезвучие очерчивают первые три ноты?',minor?['Cm','C','F']:['C','Cm','G']);
      } else {
        byId('transport').hidden=byId('instrument').hidden=true;
        const pool=[...advancedLessons];
        let count=0,correct=0;
        function next() {
          task.replaceChildren();
          if(count===5) {para(task,'Экзамен завершён. Верных ответов '+correct+' из 5.');return;}
          const lesson=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
          const [name,why,,prompt,...answers]=lesson;
          para(task,(count+1)+' / 5 · '+prompt);
          const line=row(task);
          const order=[...answers];
          while(order.length) {
            const answer=order.splice(Math.floor(Math.random()*order.length),1)[0];
            button(line,answer,()=>{
              line.replaceChildren();
              count++;
              if(answer===answers[0])correct++;
              para(task,(answer===answers[0]?'Верно! ':'Ответ — '+answers[0]+'. ')+why,'hint');
              el('a',task,name).href='#lesson-'+(advancedLessons.indexOf(lesson)+25);
              button(row(task),count===5?'Итог':'Дальше',next);
            });
          }
        }
        next();
      }
    }
    generate();
  }

  const extra=createWorkshop({panel,example,task,result,range,mark,sound,score,reset,demo,question,repeat,
    el,row,para,button,select,speed,spellHarmony,setPlay:fn=>play=fn,setNote:fn=>onNote=fn});
  const modules={lessons,harmony,texture,hearing,physics,layers,compose,glossary,drills,...extra};
  const titles={...advancedSections,...workshopSections};
  const nav=byId('sections');
  for(const [id,title] of Object.entries(titles)) {
    const a=el('a',nav,title);
    a.id=id;
    a.href='#'+id;
  }
  for(const [prefix,list,start] of [['lesson',advancedLessons,25],['texture',textures,0],['lesson',workshopLessons,49],['author',authorStudies,0]]) {
    list.forEach((_,i)=>{
      const anchor=document.createElement('span');
      anchor.id=prefix+'-'+(start+i);
      byId('heading').before(anchor);
    });
  }
  function route() {
    cleanup?.();cleanup=null;
    reset();
    panel.replaceChildren();
    const id=location.hash.slice(1);
    const match=/^(lesson|texture|author)-(\d+)$/.exec(id);
    const number=Number(match?.[2]);
    section=Object.hasOwn(modules,id)?id:match?.[1]==='texture'?'texture':
      match?.[1]==='author'?'authors':number>=49?'workshop':'lessons';
    const [list,start]=({lessons:[advancedLessons,25],workshop:[workshopLessons,49],
      authors:[authorStudies,0],texture:[textures,0]})[section]||[[],0];
    const index=number-start;
    for(const a of nav.children) {
      if(a.id===section)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
    byId('heading').textContent=titles[section];
    document.title=titles[section]+' · Клавир';
    modules[section](index>=0&&index<list.length?index:0);
    if(id&&id!=='top'&&id!=='content') byId('advanced-work').scrollIntoView();
  }
  window.addEventListener('hashchange',()=>{if(!['#top','#content'].includes(location.hash))route();});
  route();
})();
