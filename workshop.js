'use strict';

function createWorkshop(ui) {
  const {panel,example,task,result,range,mark,sound,score,reset,demo,question,repeat,
    el,row,para,button,select,speed,spellHarmony,setPlay,setNote}=ui;
  const link=(parent,title,id)=>el('a',parent,title).href='#'+id;
  const lessonTitle=i=>(49+i)+'. '+workshopLessons[i][0];
  const unitTitle=i=>(i+9)+'. '+workshopUnits[i][0];
  const named=(parent,id)=>link(parent,workshopSections[id],id);
  const single=notes=>notes.map(n=>[n]);
  const pc=n=>(n%12+12)%12;
  const pitch=n=>keyboard[pc(n)];
  const freq=n=>440*2**((n-69)/12);
  const hidePlayer=()=>{byId('transport').hidden=byId('instrument').hidden=true;};
  function study(text,config={}) {
    const spelling=text.split(' ').map(group=>group.split('+'));
    const events=spelling.map(group=>group.map(p=>midiNumber(readScorePitch(p))));
    if(config.lengths){
      const line=row(example);
      events.forEach((notes,i)=>el('span',line,spelling[i].join(' + ')+' · '+config.labels[i],'beat'));
      setPlay(()=>sound(events,{...config,step:i=>highlight(line,i)}));
    } else demo(events,{spelling,...config});
    repeat(events);
  }
  function highlight(line,index){
    [...line.children].forEach((item,i)=>item.classList.toggle('active',i===index));
  }
  function workshop(i){
    const unit=Math.floor(i/6), number=i+49;
    const controls=row(panel);
    select(controls,'Ступень',workshopUnits.map((_,j)=>unitTitle(j)),j=>location.hash='lesson-'+(49+j*6),unit);
    select(controls,'Урок',range(6).map(j=>lessonTitle(unit*6+j)),j=>location.hash='lesson-'+(49+unit*6+j),i%6);
    const [title,text,notes,prompt,...choices]=workshopLessons[i];
    el('h3',panel,number+'. '+title);
    if(number>=79&&number<=83)prediction(number,notes,text);
    else para(panel,text);
    const links=row(panel);
    workshopUnits[unit].slice(1).forEach(id=>named(links,id));
    if(number===84||number===87)experiment(number);
    if(number===96)project();
    const config={
      61:{unit:'e',factor:.5},62:{lengths:[2,1,1,2],labels:['2/6','1/6','1/6','2/6'],factor:.5},
      63:{factor:.5,unit:'e'},64:{factor:.5,unit:'e'},
      65:{lengths:[1,1,2/3,2/3,2/3],labels:['1','1','⅔','⅔','⅔']}
    }[number];
    if(config?.lengths)para(example,number===62?'Длительности указаны в долях цикла.':'Длительности указаны в исходных четвертях.');
    study(notes,config);
    const quiz=el('div',task);
    question(prompt,choices,'',quiz,el('output',task));
    const nav=row(task);
    link(nav,'← Урок '+(number-1),'lesson-'+(number-1));
    if(number<96)link(nav,'Урок '+(number+1)+' →','lesson-'+(number+1));
    else named(nav,'knowledge');
  }
  function prediction(number,notes,text){
    const [prompt,cut,choices]=[
      ['Какой верхний звук ожидаешь после фа?',1,['Ми','Соль','Фа']],
      ['Какие два звука продолжат рисунок?',4,['Ми–фа','Ми–ре','Ре–до']],
      ['Куда пойдёт бас в третьем ответе?',5,['Ля','До','Соль']],
      ['Предскажи следующую пару из двух голосов.',6,['Фа и ре','Ми и до','Фа и соль']],
      ['Как изменится впечатление, если понизить терцию?',4,['Станет мягче','Станет напряжённее','Почти не изменится']]
    ][number-79];
    const events=notes.split(' ').map(group=>group.split('+').map(p=>midiNumber(readScorePitch(p))));
    const box=el('div',panel,null,'hint');
    para(box,prompt);
    const controls=row(box);
    button(controls,'Слушать начало',()=>sound(events.slice(0,cut),{hidden:true}));
    const offset=pick([0,1,2]);
    const answer=select(controls,'Мой прогноз',[...choices.slice(offset),...choices.slice(0,offset)],()=>{});
    const report=el('output',box);
    const explanation=para(panel,text);
    const hidden=[explanation,example,task,byId('transport'),byId('instrument')];
    hidden.forEach(node=>node.hidden=true);
    button(controls,'Открыть и послушать целиком',()=>{
      report.textContent=number===83?'Сравни с первым впечатлением. Здесь нет единственного ответа.':
        (answer.selectedOptions[0].text===choices[0]?'Прогноз совпал. ':'В этом примере звучит другой вариант. ')+choices[0]+'.';
      hidden.forEach(node=>node.hidden=false);
      sound(events);
    });
  }
  function experiment(number){
    const line=row(panel);
    const playHz=(name,frequencies)=>button(line,name,()=>withSound((t,out)=>{
      for(const hz of frequencies){
        const osc=audio.createOscillator(), gain=audio.createGain();
        osc.frequency.value=hz;
        gain.gain.setValueAtTime(0,t).linearRampToValueAtTime(.12/frequencies.length,t+.03)
          .setValueAtTime(.12/frequencies.length,t+1.9).linearRampToValueAtTime(0,t+2);
        osc.connect(gain).connect(out);
        osc.start(t);osc.stop(t+2);
      }
    }));
    if(number===84){
      playHz('Смесь трёх частот',[440,660,880]);
      playHz('Проверить · 220 Гц',[220]);
    }else{
      const upper=220*(3/2)**12/128;
      playHz('Семь октав',[220]);
      playHz('Цепь квинт',[upper]);
      playHz('Сравнить вместе',[220,upper]);
    }
  }
  function project(){
    el('a',panel,'Открыть нотный редактор в новой вкладке').href='editor.html';
    panel.lastChild.target='_blank';
    const fields=['Название, тональность и размер','Мотив и его развитие','Форма и номера тактов','Гармония и кадансы','Фактура и кульминация'];
    const inputs=fields.map(label=>el('textarea',el('label',panel,label)));
    const status=el('output',panel);
    const key='klavir.analysis96';
    try{
      const saved=JSON.parse(localStorage.getItem(key)||'[]');
      inputs.forEach((input,i)=>input.value=saved[i]||'');
    }catch{status.textContent='Не удалось прочитать черновик.';}
    inputs.forEach(input=>input.oninput=()=>{
      try{
        localStorage.setItem(key,JSON.stringify(inputs.map(field=>field.value)));
        status.textContent='Черновик сохранён в этом браузере.';
      }catch{status.textContent='Хранилище недоступно. Скачай разбор.';}
    });
    button(row(panel),'Скачать разбор',()=>{
      const text=fields.map((label,i)=>label+'\n'+inputs[i].value).join('\n\n');
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
      a.download='Клавир — разбор.txt';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    });
  }
  function authors(i){
    select(panel,'Композитор',authorStudies.map(a=>a[0]),j=>location.hash='author-'+j,i);
    const [name,title,piece,listenFor,analysis,notes,compose,id]=authorStudies[i];
    el('h3',panel,name+' · '+title);
    para(panel,'Для знакомства с приёмом — '+piece+'. Ниже самостоятельное учебное упражнение.');
    if(id)el('a',panel,'К нотам из библиотеки').href='training.html?study='+id+'#trainer';
    para(panel,'Послушай и проследи по нотам. '+listenFor,'hint');
    study(notes);
    const details=el('details',example);
    el('summary',details,'Разобрать пример');para(details,analysis);
    para(task,'Сочини свой вариант. '+compose);
    const links=row(task);
    named(links,'contour');
    el('a',links,'Записать в редакторе').href='editor.html';
    link(links,'Дальше · '+authorStudies[(i+1)%10][0],'author-'+(i+1)%10);
  }

  const triad=(root,minor=false)=>[root,root+(minor?3:4),root+7];
  const chordName=(root,minor)=>pitch(root)+(minor?'m':'');
  const keyNames='C Db D Eb E F F# G Ab A Bb B Cm C#m Dm Ebm Em Fm F#m Gm G#m Am Bbm Bm'.split(' ');
  const spellChord=(notes,name)=>notes.map(n=>spellHarmony(n,notes[0],name[0],name.endsWith('°7')?'°7':''));
  function navigator(){
    const line=row(panel);
    const tonic=select(line,'Тоника',keyboard,render);
    const mode=select(line,'Лад',['Мажор','Гармонический минор'],render);
    const degree=select(line,'Аккорд',range(7),render);
    function render(){
      reset();
      const minor=+mode.value;
      const scale=minor?[0,2,3,5,7,8,11]:[0,2,4,5,7,9,11];
      const labels=minor?['i','ii°','III+','iv','V','VI','vii°']:['I','ii','iii','IV','V','vi','vii°'];
      const root=48+ +tonic.value;
      const at=i=>root+scale[i%7]+12*Math.floor(i/7);
      const chords=range(7).map(i=>[at(i),at(i+2),at(i+4)]);
      const label=i=>labels[i]+' · '+chords[i].map(pitch).join(' ');
      labels.forEach((_,i)=>degree.options[i].text=label(i));
      const from=+degree.value;
      const paths=[[3,1,5],[4,6],[5,3],[4,0,1],[0,5],[1,3],[0,2]][from];
      para(example,'Выбери продолжение. На клавишах показаны звуки первого аккорда.');
      mark(chords[from]);
      const reasons=['Возвращение к тонике','Подготовка доминанты','Общий вводный тон','Переход к субдоминанте','Доминанта усиливает тяготение к тонике','Переход к VI ступени','Вводный тон ведёт к тонике'];
      const output=el('div',example);
      function preview(to){
        output.replaceChildren();
        const pair=[chords[from],chords[to]];
        const common=pair[0].filter(n=>pair[1].some(m=>pc(m)===pc(n)));
        para(output,label(from)+' → '+label(to)+'. '+(from===4&&to===5?'Прерванный оборот':reasons[to])+'. Общие звуки — '+(common.map(pitch).join(', ')||'нет')+'.','hint');
        example.querySelectorAll('.score').forEach(node=>node.remove());
        demo(pair);
      }
      for(const to of paths)button(row(example),label(to)+' · '+reasons[to],()=>{preview(to);sound([chords[from],chords[to]]);});
      preview(paths[0]);
    }
    render();
  }
  function microscope(){
    const line=row(panel);
    const root=select(line,'Основа',keyboard,render,7);
    const kind=select(line,'Аккорд',['Мажор','Минор','Доминантсептаккорд','Уменьшённый септаккорд'],render,2);
    function render(){
      reset();
      const k=+kind.value;
      const offsets=[[0,4,7],[0,3,7],[0,4,7,10],[0,3,6,9]][k];
      const notes=offsets.map(n=>55+pc(+root.value-7)+n);
      const moves=[[0,0,0],[0,0,0],[-7,1,2,-1],[1,1,-2,-1]][k];
      const targets=notes.map((n,i)=>n+moves[i]);
      para(example,k<2?'Тоническая опора. Сравни функции звуков в покое.':'Один из вариантов разрешения в '+chordName(targets[0],k===3)+'. Выбери голос.');
      demo(k<2?[notes]:[notes,[...new Set(targets)]]);
      notes.forEach((n,i)=>{
        const label=['Основной тон','Терция','Квинта','Септима'][i];
        button(row(task),label+' · '+writtenNote(n)+' · '+freq(n).toFixed(2)+' Гц → '+writtenNote(targets[i]),()=>sound(single([n,targets[i]])));
      });
      mark(notes);
    }
    render();
  }
  function routes(){
    const line=row(panel);
    const from=select(line,'Из',keyNames,render);
    const to=select(line,'В',keyNames,render,7);
    const method=select(line,'Путь',['Через доминанту','Через II и V','Цепь доминант'],render);
    function render(){
      reset();
      const a=+from.value,b=+to.value,t=48+pc(b),v=t+7;
      const seventh=r=>[r,r+4,r+7,r+10];
      const degree=n=>spellHarmony(n,t,keyNames[b][0],'').slice(0,-1);
      const steps=[[keyNames[a],triad(48+pc(a),a>=12)]];
      if(+method.value===1)steps.push([degree(t+2)+(b>=12?'ø7':'m7'),[t+2,t+5,t+(b>=12?8:9),t+12]]);
      if(+method.value===2)steps.push([degree(t+2)+'7',seventh(t+2)]);
      steps.push([degree(v)+'7',seventh(v)],[keyNames[b],[...triad(t,b>=12),t+12]]);
      para(example,steps.map(s=>s[0]).join(' → '),'hint');
      para(example,(a===b?'Каданс в исходной тональности. ':'Закрепи новую тонику повторением заключительного оборота. ')+
        'В последней доминанте '+degree(v+4)+' ведёт на полтона вверх в '+degree(t)+'. На клавишах используются диезы.');
      demo(steps.map(s=>s[1]),{spelling:steps.map(([name,notes])=>spellChord(notes,name))});
      repeat(steps.map(s=>s[1]));
    }
    render();
  }


  function inner(){
    const next=()=>{
      reset();
      const start=pick([60,62,64,65,67]);
      const distance=pick([-5,-3,2,4,5,7]);
      const target=start+distance;
      const intervals={2:'большая секунда',3:'малая терция',4:'большая терция',5:'чистая кварта',7:'чистая квинта'};
      para(example,'Начни с '+writtenNote(start)+'. Представь интервал — '+intervals[Math.abs(distance)]+(distance>0?' вверх.':' вниз.')+' Спой второй звук и найди его на клавиатуре. «Слушать» даёт только первый тон.');
      setPlay(()=>sound([[start]]));
      setNote(n=>{
        result.textContent=n===target?'Верно! '+writtenNote(target):'Попробуй '+(n>target?'ниже.':'выше.');
        if(n===target)sound(single([start,target]));
      });
      button(row(task),'Проверить на слух',()=>sound(single([start,target])));
    };
    button(panel,'Новое задание',next);next();
  }
  function mood(){
    const line=row(panel);
    const mode=select(line,'Лад',['Мажор','Минор'],render);
    const register=select(line,'Регистр',['Низкий','Средний','Высокий'],render,1);
    const bass=select(line,'Сопровождение',['Без баса','Тоника','I–IV–V–I'],render,2);
    let memory;
    const controls=row(panel);
    const compare=button(controls,'Слушать сохранённую версию',()=>sound(memory.events,{factor:memory.beat/speed()}));
    compare.disabled=true;
    let events;
    button(controls,'Запомнить текущую',()=>{memory={events,beat:speed()};compare.disabled=false;});
    function render(){
      reset();
      const m=+mode.value;
      const melody=[0,4-m,7,9-m,7,2,4-m,0];
      const roots=[0,0,5,5,7,7,0,0];
      events=melody.map((n,i)=>{
        const high=48+12*+register.value+n;
        return +bass.value?[36+(+bass.value===1?0:roots[i]),high]:[high];
      });
      para(example,'Запомни версию, измени один параметр или темп и сравни впечатления. Опиши движение, вес и окраску.');
      demo(events);
    }
    render();
  }
  const phrases={A:[60,64,62,67],B:[69,65,62,67],C:[64,71,69,67],'A′':[60,64,62,60],'B′':[62,59,55,60]};
  function structure(){
    let plan=['A','B','A′'];
    const line=row(panel);
    select(line,'Образец',['Три части','Рондо','Рондо-соната'],i=>{
      plan=[['A','B','A′'],['A','B','A','C','A'],['A','B','A','C','A','B′','A']][i];
      render();
    });
    const add=row(panel);
    Object.keys(phrases).forEach(name=>button(add,'+ '+name,()=>{if(plan.length<12){plan.push(name);render();}}));
    button(add,'Убрать последний',()=>{if(plan.length>1){plan.pop();render();}});
    function render(){
      reset();
      para(example,'До 12 разделов. Выбери блок для отдельного прослушивания. Кнопка «Слушать» проводит по всей карте. Цвет обозначает родство тем.');
      const map=row(example);
      plan.forEach((name,i)=>{
        const b=button(map,(i+1)+' · '+name,()=>sound(single(phrases[name]),{factor:.5,step:j=>highlight(map,j<0?-1:i)}));
        b.classList.add('part','theme-'+name[0]);
      });
      const events=single(plan.flatMap(name=>phrases[name]));
      plan.forEach((name,i)=>{
        const box=el('div',example,null,'score');
        el('b',box,(i+1)+' · '+name);
        showMusic(box,phrases[name].map(n=>writtenNote(n)+'/q').join(' ')+' |',null,'4/4',0,420);
      });
      setPlay(()=>sound(events,{factor:.5,step:i=>{
        highlight(map,Math.floor(i/4));
        example.querySelectorAll('.score').forEach((box,j)=>box.classList.toggle('current',j===Math.floor(i/4)));
      }}));
    }
    render();
  }
  function knowledge(){
    hidePlayer();
    para(panel,'Выбери тему. Слева в цепочке — опора из предыдущих уроков, справа — применение.');
    const foundations=[
      [8,9,13,14,15,19,20,34,35,36,37,38,39,40,41,42],
      [7,10,21,25,26,28,29,30,32,33],
      [4,5,6,16,27],
      [2,3,18,23,43],
      [22,24,48],
      [11,12,17,46],
      [1,31,44,45,47],
      [22,23,27,32,42,48]
    ];
    const lessons=new Map(bookCatalog.filter(([url])=>/^(course|advanced)\.html#lesson-\d+$/.test(url))
      .map(([url,title])=>[Number(url.split('-').at(-1)),[url,title]]));
    const applications=[4,7,3,7,7,1,0,5];
    const unit=select(panel,'Ступень',workshopUnits.map((_,i)=>unitTitle(i)),render);
    function render(){
      example.replaceChildren();
      const i=+unit.value;
      const line=row(example);
      const base=el('details',example);
      base.open=true;
      el('summary',base,'Что повторить');
      const prerequisites=el('ul',base);
      for(const number of foundations[i]){
        const [url,title]=lessons.get(number);
        el('a',el('li',prerequisites),title).href=url;
      }
      button(line,'Основы',()=>{base.open=true;base.scrollIntoView();});
      el('b',line,'→ '+workshopUnits[i][0]+' →');
      button(line,workshopUnits[applications[i]][0],()=>{unit.selectedIndex=applications[i];render();});
      el('h3',example,workshopUnits[i][0]);
      const list=el('ul',example);
      range(6).forEach(j=>link(el('li',list),lessonTitle(i*6+j),'lesson-'+(49+i*6+j)));
      const tools=row(example);
      workshopUnits[i].slice(1).forEach(id=>named(tools,id));
    }
    render();
  }
  function detective(){
    const type=select(panel,'Что проверить',['Гармония','Ритм','Голосоведение'],render);
    button(panel,'Новый пример',render);
    function render(){
      reset();
      const k=+type.value;
      const model=[[[48,64,67],[53,65,69],[55,62,71],[48,64,72]],single([60,62,64,67]),[[48,67],[50,65],[52,64],[53,62]]][k];
      const altered=model.map(group=>group.slice());
      const lengths=[1,1,1,1],error=pick([0,1,2,3]);
      if(k===1)lengths[error]=.5;
      else if(k===0)altered[error][1]++;
      else altered[error][1]=[62,69,69,67][error];
      para(example,['В обороте I–IV–V–I изменён один звук.','Одна из четырёх четвертей укорочена. Слушай расстояние до контрольного пятого удара.','Бас идёт вверх, верхний голос должен спускаться соль–фа–ми–ре. Найди подмену.'][k]);
      const play=wrong=>sound(k===1?[...model,[72]]:wrong?altered:model,{hidden:true,lengths:wrong?lengths:[]});
      button(example,'Слушать образец',()=>play(false));
      setPlay(()=>play(true));
      para(task,'Нажми «Слушать». На каком шаге ошибка?');
      const line=row(task);
      range(4).forEach(i=>button(line,String(i+1),()=>{
        result.textContent=i===error?'Верно! '+(k===1?'Восьмая вместо четверти.':'Было '+altered[i].map(writtenNote).join(' + ')+', нужно '+model[i].map(writtenNote).join(' + ')+'.'):'Сравни ещё раз.';
        if(i===error)play(false);
      }));
    }
    render();
  }

  function contour(){
    let notes=[60,62,65,67,69,65,62,60];
    para(panel,'Проведи по полю слева направо или выбери позицию и сыграй ноту. Высота ограничена диапазоном C3–C6.');
    const line=row(panel);
    const position=select(line,'Звук',range(8).map(i=>i+1),()=>{});
    const length=select(line,'Длительность',['Уменьшение','Исходная','Увеличение'],render,1);
    button(line,'Ракоход',()=>{notes.reverse();render();});
    button(line,'Обращение',()=>{
      const reflected=notes.map(n=>2*notes[0]-n);
      if(reflected.some(n=>n<48||n>84)){result.textContent='Выбери первую ноту ближе к центру диапазона.';return;}
      notes=reflected;render();
    });
    const canvas=el('canvas',panel,null,'contour');
    canvas.width=800;canvas.height=300;
    canvas.setAttribute('aria-label','Высота восьми звуков от до малой до до третьей октавы');
    const ctx=canvas.getContext('2d');
    function edit(event){
      const box=canvas.getBoundingClientRect();
      const i=Math.max(0,Math.min(7,Math.floor((event.clientX-box.left)*8/box.width)));
      notes[i]=Math.max(48,Math.min(84,84-Math.round(((event.clientY-box.top)/box.height*300-15)/7.5)));
      position.selectedIndex=i;render();
    }
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);edit(e);};
    canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))edit(e);};
    function render(){
      reset();
      ctx.clearRect(0,0,800,300);
      ctx.strokeStyle='#78a698';ctx.lineWidth=1;
      for(let y=15;y<300;y+=90){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(800,y);ctx.stroke();}
      const points=notes.map((n,i)=>[50+100*i,15+(84-n)*7.5]);
      ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.strokeStyle='#d5f799';ctx.lineWidth=4;ctx.stroke();
      ctx.fillStyle='#ffcb80';
      points.forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fill();});
      para(example,notes.map(writtenNote).join('  ·  '));
      const d=+length.value;
      showMusic(el('div',example,null,'score'),notes.map((n,i)=>writtenNote(n)+'/'+['e','q','h'][d]+((i+1)%(8>>d)?'':' |')).join(' '),null,'4/4',0,800);
      setPlay(()=>sound(single(notes),{factor:[.5,1,2][d]}));
      setNote(n=>{
        if(n<48){result.textContent='Возьми ноту от C3.';return;}
        notes[+position.value]=n;position.selectedIndex=(+position.value+1)%8;render();
      });
    }
    render();
  }


  function pulses(){
    const line=row(panel);
    const ratio=select(line,'Соотношение',['3 против 2','4 против 3','5 против 4'],render);
    const hands=select(line,'Партии',['Вместе','Правая','Левая'],render);
    function render(){
      reset();
      const a=3+ +ratio.value,b=a-1,count=a*b;
      para(example,'Оборот длится четыре четверти. Правая играет соль, левая — до. Общий удар отмечен сверху. Повтори четыре оборота.');
      const graph=el('div',example,null,'graphs');
      const rings=[a,b].map((n,h)=>{
        const canvas=el('canvas',graph);
        canvas.width=canvas.height=300;
        canvas.setAttribute('aria-label',(h?'Левая':'Правая')+' рука, '+n+' ударов');
        const ctx=canvas.getContext('2d');
        return step=>{
          ctx.clearRect(0,0,300,300);
          const angle=i=>2*Math.PI*i/count-Math.PI/2;
          for(let i=0;i<count;i++){
            const hit=i%(count/n)===0;
            ctx.fillStyle=i===step?'#fff':i===0?'#d5f799':hit?(h?'#90d3eb':'#f6cb80'):'#68857a';
            ctx.beginPath();ctx.arc(150+110*Math.cos(angle(i)),150+110*Math.sin(angle(i)),hit?12:4,0,Math.PI*2);ctx.fill();
          }
          if(step>=0){
            ctx.beginPath();ctx.moveTo(150,150);ctx.lineTo(150+95*Math.cos(angle(step)),150+95*Math.sin(angle(step)));ctx.strokeStyle='#fff';ctx.stroke();
          }
          ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 18px sans-serif';
          ctx.fillText((h?'Левая · ':'Правая · ')+n,150,155);
        };
      });
      const events=range(count*4).map(i=>[...(i%b===0&&+hands.value!==2?[67]:[]),...(i%a===0&&+hands.value!==1?[48]:[])]);
      const step=i=>rings.forEach(draw=>draw(i%count));
      step(-1);
      setPlay(()=>sound(events,{factor:4/count,step,left:events.map(group=>group.filter(n=>n===48))}));
    }
    render();
  }
  function settings(){
    const names=['Мелодия','С басом','Октавы','Терции','Аккорды','Бас Альберти','Остинато','Арпеджио','Встречное движение','Полное изложение'];
    para(panel,'Выбирай фактуру во время игры. Смена слышна со следующего удара. Мелодия проходит четыре раза.');
    const line=row(panel);
    const melody=[72,74,76,79,81,79,76,72],bass=[48,48,48,48,53,53,48,48];
    const third=[69,71,72,76,77,76,72,69];
    let choice=0;
    function frame(i){
      const m=melody[i],b=bass[i],t=third[i];
      return [[],[b],[m-12],[t],[b,b+4,b+7],[b+[0,7,4,7][i%4]],[48+7*(i%2)],
        [b+[0,4,7,12][i%4]],[[55,53,52,48,45,48,52,55][i]],[b,b+12,t,m-12]][choice].concat(m);
    }
    names.forEach((name,j)=>button(line,name,()=>{
      choice=j;
      [...line.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',j===i));
      example.replaceChildren();
      score(range(8).map(i=>[...new Set(frame(i))]));
    }));
    line.firstChild.click();
    // Schedule just ahead of the audio clock so changing texture keeps the pulse.
    setPlay(()=>withSound((start,out)=>{
      const beat=speed()*.65;
      let next=0;
      const queue=()=>{
        while(next<32&&start+next*beat<audio.currentTime+.09){
          const notes=[...new Set(frame(next%8))],time=start+next*beat;
          notes.forEach(n=>tone(n,time,beat*.9,out,n===melody[next%8] ? .16 : .085));
          mark(notes,notes.filter(n=>n<60));
          next++;
        }
        if(audio.currentTime>=start+32*beat)stopExample();
      };
      const timer=setInterval(queue,20);
      document.addEventListener('previewend',()=>{clearInterval(timer);mark();},{once:true});
      queue();
    }));
  }
  function lattice(){
    para(panel,'Вправо — чистая квинта вверх, вниз влево — малая терция вниз, вниз вправо — большая терция вверх. Выбери три вершины треугольника или сыграй их на клавиатуре.');
    const grid=el('div',panel,null,'tonnetz');
    let chosen=[0,4,7];
    function toggle(n){
      const p=pc(n);
      chosen=chosen.includes(p)?chosen.filter(x=>x!==p):[...chosen.slice(-2),p];
      draw();
    }
    for(let y=0;y<5;y++){
      const line=el('div',grid);
      for(let x=0;x<6;x++){
        const p=pc((x-2)*7+(y-2)*4-Math.floor(y/2)*7+7);
        const b=button(line,pitch(p),()=>toggle(p));
        b.dataset.pitch=p;
      }
    }
    button(row(panel),'Очистить',()=>{chosen=[];draw();});
    function draw(){
      reset();
      for(const b of grid.querySelectorAll('button'))b.setAttribute('aria-pressed',chosen.includes(+b.dataset.pitch));
      const notes=chosen.map(n=>60+n).sort((a,b)=>a-b);
      let label='Выбрано — '+notes.length+' из 3';
      if(notes.length===3){
        label='Другое созвучие';
        for(const n of notes)for(const minor of [false,true])
          if(triad(n,minor).every(m=>chosen.includes(pc(m))))label=chordName(n,minor)+' · '+(minor?'минор':'мажор');
      }
      para(example,label,'hint');
      if(notes.length){demo([notes]);mark(notes);}else setPlay(()=>result.textContent='Выбери звуки на сетке.');
      setNote(toggle);
    }
    draw();
  }
  return {workshop,navigator,microscope,routes,inner,mood,structure,knowledge,detective,authors,contour,pulses,settings,lattice};
}

