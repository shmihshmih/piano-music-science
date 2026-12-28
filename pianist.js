'use strict';

(()=>{
  const $=byId, value=id=>$(id).value, index=id=>$(id).selectedIndex;
  const B=pianoBook,S=pianoStudies;
  const topics=[...document.querySelectorAll('#topics a')];
  const tonics=B.range(12).map(k=>spelled(B.notation(0,k).root));
  let page,rows=[],take,previous,clipUrl,looping=false;
  const clip=$('clip');
  const say=text=>$('status').textContent=text;
  const instruction=text=>$('instruction').textContent=text;
  const button=(label,fn,parent='actions')=>{
    const b=document.createElement('button');
    b.className='button'; b.textContent=label;b.onclick=fn;
    $(parent).append(b);return b;
  };
  function choice(id,label,items,onChange=update){
    const wrapper=document.createElement('label');
    const select=document.createElement('select');
    select.id=id;wrapper.append(label,select);$('settings').append(wrapper);
    options(id,items);
    select.onchange=onChange;
    return select;
  }
  const pickList=(items,label='Упражнение')=>choice('item',label,items.map((r,i)=>(i+1)+' · '+(Array.isArray(r)?r[0]:r)));
  function link(url,label){
    const a=document.createElement('a');a.href=url;a.textContent=label;$('actions').append(a);
  }
  const pitchNameFor=m=>writtenNote(m).replace('#','♯');
  function open(){
    stopExample();clip.pause();
    const found=topics.findIndex(a=>a.hash===location.hash);
    page=Math.max(0,found);
    topics.forEach((a,i)=>i===page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
    $('chapter').textContent='Раздел '+(page+1)+' из 12';
    $('heading').textContent=topics[page].lastChild.textContent;
    $('settings').replaceChildren();$('actions').replaceChildren();
    $('recording').hidden=page!==5;
    $('side').value='both';
    if(page===0){
      pickList(B.techniques);
      $('side').value='right';
      choice('difficulty','Уровень',['Разбор по четыре','Восьмыми','Туда и обратно']);
    }
    if(page===1){
      pickList(B.scales,'Вид');
      choice('tonic','От ноты',tonics);
      choice('span','Октав',['1','2','4']);
      choice('motion','Движение',['Параллельное','В разные стороны','В терцию','В сексту','В дециму']);
      choice('rhythm','Ритм',['Четверти','Восьмые','Пунктир']);
    }
    if(page===2)pickList(B.coordination,'Ступень');
    if(page===3)pickList(S.expressions,'Исполнение');
    if(page===4)pickList(S.improv,'Ступень');
    if(page===5)pickList(['Первая нота','Тоника','Лад','Мелодия','Бас','Аккорды','Ритм','Обращения','Украшения','Переложение'],'Шаг');
    if(page===6)pickList(S.devices,'Приём');
    if(page===7)choice('item','Сложность и пьеса',pianoShelf.map(s=>s[1]));
    if(page===8)pickList(S.styles,'Стиль');
    if(page===9)pickList(S.thinking,'Задача');
    if(page===10){
      choice('tonic','Мажор',tonics);
      choice('meter','Размер',['4/4','3/4','2/4','6/8']);
      choice('count','Тактов',['4','8','12','16']);
      choice('difficulty','Ритм',['Четверти','С половинными и восьмыми','С пунктиром и шестнадцатыми']);
      choice('span','Диапазон каждой руки',['Пять ступеней','Октава']);
      choice('alter','Случайные знаки',['Нет','Возможны']);
      choice('chords','Созвучия',['Нет','Возможны']);
      choice('fade','Ноты',['Оставлять','Скрывать пройденные'],()=>{stopExample();draw();});
    }
    if(page===11)choice('item','Материал',['Последнее упражнение','Техника · перенос большого пальца','Координация · восьмые','Баланс · мелодия и аккорды']);
    update();
    if(found>=0)requestAnimationFrame(()=>$('desk').scrollIntoView({block:'start'}));
  }
  function update(restore){
    stopExample();
    $('actions').replaceChildren();$('result').replaceChildren();$('extra').textContent='';
    const i=$('item')?index('item'):0;
    rows=B.basic();
    switch(page){
      case 0:
        rows=B.technique(i,index('difficulty'));
        instruction(B.techniques[i][3]+' Начни медленно. Цифры у нот обозначают пальцы от большого к мизинцу.');
        link('hands.html#drills','Ещё упражнения на две руки');
        break;
      case 1:{
        [...$('tonic').options].forEach((o,k)=>o.text=spelled(B.notation(i,k).root));
        const n=[1,2,4][index('span')];
        const intervals=B.scales[i][1].length===7 && i!==21;
        [...$('motion').options].forEach((o,j)=>o.disabled=j>=2&&!intervals || j===1&&i>=13);
        if($('motion').selectedOptions[0].disabled)$('motion').selectedIndex=0;
        rows=B.atlas(i,index('tonic'),n,index('motion'),index('rhythm'));
        instruction('Ступени в полутонах от основной ноты · '+B.scales[i][1].join(' · ')+'. '+
          (i===3?'Вниз играй натуральный минор. ':'')+
          (index('motion')===1?'Здесь октавы делятся между руками, неполная ступень округляется вверх. ':'')+
          'На развороте сохрани пульс. Цифровые названия на клавишах показывают октаву. На клавиатуре показаны энгармонические названия через диезы.');
        link('hands.html#drills','Разобрать аппликатуру базовых гамм');
        break;
      }
      case 2:
        rows=B.together(i);instruction(B.coordination[i]+' Разучи каждую партию отдельно, затем выбери обе руки.');
        link('training.html#poly','Тренажёр полиритмии');break;
      case 3:
        if(i===8||i===9)rows.forEach((r,j)=>r.score=B.line(B.melody[j].map(n=>[n-7,n-4,n])));
        instruction(S.expressions[i][1]+' Сравни выбранный вариант с ровной игрой.');
        button('Ровный образец',e=>perform(e.currentTarget,false,true));break;
      case 4:
        rows=S.improvisation(i);
        instruction(S.improv[i][1]+' Послушай один вариант, затем сыграй свой под сопровождение.');
        button('Бас на четыре круга',e=>perform(e.currentTarget,false,false,4,'left'));
        link('studio.html#compose','Записать идею');break;
      case 5:
        instruction(S.ear[i]+' Загрузи файл или послушай встроенный учебный пример.');
        link('editor.html','Нотный редактор');break;
      case 6:
        rows=S.device(i,true);instruction(S.devices[i][1]);
        button('До приёма',e=>perform(e.currentTarget,false,false,1,null,S.device(i,false)));
        break;
      case 7:{
        const [id,title,...tips]=pianoShelf[i];
        const src=studyScores[id][0];
        rows=tips.map((tip,k)=>{
          const r={...src,meter:src.meter||'4/4',tip};
          for(const field of ['score','bass','scoreInner','bassInner'])r[field]=src[field]?.split('|')[k]?.trim();
          return r;
        });
        instruction('Учебный фрагмент · '+tips.length+' части. Выбери один такт для повтора. В проверке играй основные ноты без украшений.');
        const url=bookCatalog.find(([url])=>url.endsWith('#'+id))?.[0];
        if(url)link(url,'К нотам и источнику');
        link('training.html?study='+id+'#trainer','Подробная проверка пьесы');break;
      }
      case 8:
        rows=S.modern(i);
        instruction(S.styles[i][4]+' Бас по тактам · '+S.styles[i][1].map(n=>pitchNameFor(48+n)).join(' — ')+'.');
        link('beats.html#keys-beat','Попробовать с битом');break;
      case 9:{
        const [,question,correct,...wrong]=S.thinking[i];
        instruction(question);
        const choices=[...wrong];choices.splice(Math.floor(Math.random()*3),0,correct);
        for(const a of choices)button(a,()=>say(a===correct?'Верно. Теперь сыграй ответ без подсказки.':'Попробуй ещё раз. Пропой движение и проверь на клавишах.'));
        if(i===0)rows=[B.bar(B.event([64,67,72],'w'))];
        if(i===6)rows=[B.bar(B.line([60,64,67,72]))];
        if(i===5)rows=[B.bar(B.line([66,68,70,null]))];
        break;
      }
      case 10:
        rows=restore?.reading||newReading(index('tonic'),$('meter').selectedOptions[0].text,[4,8,12,16][index('count')],index('difficulty'),index('span')?8:5,index('alter'),index('chords'));
        instruction('Прочитай первый такт про себя. В режиме «Моя попытка» держи пульс и переводи взгляд на следующий такт заранее.');
        button('Новый пример',update);break;
      case 11:
        rows=[previous?.rows||B.basic(),B.technique(2,1),B.together(2),B.basic()][i];
        instruction((!i?(previous?.title||'Первый пример · мелодия с аккордами')+'. ':'')+'Нажми «Моя попытка». После четырёх щелчков сыграй по нотам. Для анализа другой пьесы открой её раздел и начни попытку прямо там.');
        link('training.html#report','Полный отчёт по репертуару');break;
    }
    if(page!==11)previous={rows,title:$('item')?.selectedOptions[0].text||$('heading').textContent};
    $('side').options[2].disabled=!rows.some(r=>r.bass);
    if($('side').selectedOptions[0].disabled)$('side').value='both';
    options('fragment',[['all','Целиком'],...rows.map((r,j)=>[String(j),barLabel(j)])]);
    draw();
  }
  function barLabel(j){
    const pickup=page===7 && parseVoice(rows[0].score+' |').at(-1).beat<practicePulse(rows[0].meter).count*practicePulse(rows[0].meter).quarters;
    return pickup&&!j?'Затакт':'Такт '+(j+(pickup?0:1));
  }
  const selected=(source=rows)=>source.map((r,j)=>({...r,j})).filter(r=>value('fragment')==='all'||r.j===+value('fragment'));
  function draw(){
    stopExample();say('');$('result').replaceChildren();$('sheets-lab').replaceChildren();
    for(const r of selected()){
      const figure=document.createElement('figure'),caption=document.createElement('figcaption');
      caption.textContent=barLabel(r.j)+(r.tip?' · '+r.tip:'');
      const c=document.createElement('canvas');
      const up=parseVoice(r.score+' |'),low=r.bass?parseVoice(r.bass+' |'):null;
      const pitches=up.filter(n=>n.pitch).flatMap(noteHeads).map(midiNumber);
      const bassPitches=low?.filter(n=>n.pitch).flatMap(noteHeads).map(midiNumber)||[];
      const gap=Math.max(0,60-Math.min(60,...pitches))*3+Math.max(0,Math.max(60,...bassPitches)-60)*3;
      c.width=Math.max(390,115+Math.abs(r.keySigns||0)*12+Math.max(up.length,low?.length||0)*35);
      c.height=(low?214:135)+gap+Math.max(0,36-Math.min(36,...bassPitches))*3+(r.bassInner||r.scoreInner?40:0)+Math.max(0,Math.max(...pitches,79)-79)*3;
      c.dataset.keySigns=r.keySigns||0;c.dataset.extraGap=gap;
      for(const field of ['bassInner','scoreInner','bassClef'])if(r[field])c.dataset[field]=r[field];
      c.setAttribute('role','img');c.setAttribute('aria-label',[caption.textContent,r.score,r.bass].filter(Boolean).join(' · '));
      figure.dataset.bar=r.j;figure.append(caption,c);$('sheets-lab').append(figure);
      drawScore(c,up,r.meter,low,r.clef);
    }
    $('sheets-lab').scrollTop=0;
    const first=plan().notes[0];
    if(first)center(first.midi);
  }
  function plan(source=rows,side=value('side')){
    const notes=[],bars=[];
    let beats=0;
    const pending=new Map();
    for(const r of selected(source)){
      const length=parseVoice(r.score+' |').at(-1).beat;
      bars.push({j:r.j,start:beats,length});
      for(const [k,voice] of [r.score,r.bass,r.scoreInner,r.bassInner].entries()){
        const hand=k%2?'left':'right';
        if(!voice||side!=='both'&&hand!==side)continue;
        for(const n of parseVoice(voice)){
          if(!n.pitch)continue;
          const heads=noteHeads(n);
          heads.forEach((h,index)=>{
            const midi=midiNumber(h),id=k+'-'+midi;
            const prev=pending.get(id);
            const note={midi,hand,at:beats+n.beat,d:duration[n.value],short:n.staccato,bar:r.j,finger:h.finger,index,count:heads.length};
            if(prev && Math.abs(prev.at+prev.d-note.at)<.001)prev.d+=note.d;
            else notes.push(note);
            if(n.tie)pending.set(id,prev||note);else pending.delete(id);
          });
        }
      }
      beats+=length;
    }
    notes.sort((a,b)=>a.at-b.at);
    return {notes,bars,beats};
  }

  const keys=keyboardView('practice-keys',21,108,m=>{
    withSound((t,out)=>tone(m,t,.38,out),false);
    down(m,80,false);
    setTimeout(()=>release(m),250);
  });
  const held=new Map();
  function center(m){
    const scroller=$('practice-keys').parentElement,key=keys.get(m);
    if(key)scroller.scrollLeft=key.offsetLeft-scroller.clientWidth/2;
  }
  function down(m,velocity,midi=true){
    keys.get(m)?.classList.add('lit');
    $('played-key').textContent=midiLabel(m)+' · '+velocity;
    if(page===5)$('picked').value+=($('picked').value?' ':'')+pitchNameFor(m);
    if(!take)return;
    const at=(audio.currentTime-take.start)/take.sec;
    if(at<-.35)return;
    const e={midi:m,at,velocity,real:midi};
    take.played.push(e);held.set(m,e);
  }
  function release(m){
    keys.get(m)?.classList.remove('lit');
    const e=held.get(m);
    if(take && e?.real)e.d=(audio.currentTime-take.start)/take.sec-e.at;
    held.delete(m);
  }
  setupMidi(down,release);
  function paint(data,beat,checking){
    const bar=data.bars.find(b=>b.start<=beat&&beat<b.start+b.length);
    if(!bar)return;
    const active=$('sheets-lab').querySelector('[data-bar="'+bar.j+'"]');
    if(active && !active.classList.contains('now')){
      const container=$('sheets-lab');
      if(active.offsetTop<container.scrollTop || active.offsetTop+active.offsetHeight>container.scrollTop+container.clientHeight)container.scrollTop=active.offsetTop;
    }
    for(const figure of $('sheets-lab').children){
      const j=Number(figure.dataset.bar);
      figure.classList.toggle('now',j===bar.j);
      figure.classList.toggle('past',page===10 && index('fade')===1 && j<bar.j);
    }
    const label=barLabel(bar.j)+' · ♩ '+(1+Math.floor(beat-bar.start));
    if(checking){say(label);return;}
    const live=data.notes.filter(n=>n.at<=beat&&beat<n.at+n.d*(n.short?.45:.92));
    for(const [m,key] of keys)key.classList.toggle('lit',live.some(n=>n.midi===m));
    if(live.length){
      const key=keys.get(live[0].midi),scroll=$('practice-keys').parentElement;
      if(key && (key.offsetLeft<scroll.scrollLeft+20||key.offsetLeft>scroll.scrollLeft+scroll.clientWidth-30))center(live[0].midi);
    }
    say(label+' · '+live.map(n=>(n.hand==='left'?'Л ':'П ')+pitchNameFor(n.midi)+(n.finger?' ('+n.finger+')':'')).join(' · '));
  }
  function sound(data,start,sec,out,plain){
    const style=page===3&&!plain?index('item'):-1;
    const coord=page===2?index('item'):-1;
    const warp=b=>style===7?b+.12*Math.sin(b*Math.PI/2):b;
    for(const n of data.notes){
      const left=n.hand==='left';
      let v=left?.09:.14;
      let d=n.d*(n.short?.43:.88);
      if(plain||style===0)v=.115;
      if(style===1)v*=.6+.6*Math.sin(Math.PI*n.at/data.beats);
      if(style===2)v=left?.24:.055;
      if(style===3||coord===4)v=left?.045:.17;
      if(style===3&&!left)d=n.d*1.03;
      if(style===4)d=Math.min(6,data.beats-n.at);
      if(style===5)d=4-n.at%4;
      if(style===6)d=Math.min(n.d*1.4,4-n.at%4);
      if(style===8||style===9)v=!left&&n.index===(style===8?2:1)?.24:.05;
      if(style===10&&n.at%4===3)d=.4;
      if(coord===5)v=(left===!(n.at%2))?.18:.06;
      tone(n.midi,start+warp(n.at)*sec,(warp(n.at+d)-warp(n.at))*sec,out,v/Math.sqrt(n.count));
    }
  }
  function perform(button,checking=false,plain=false,loops=1,side=null,source=rows){
    if(take && checking){finish();stopExample();return;}
    const data=plan(source,side||value('side'));
    if(!data.notes.length){say('В этой партии пауза. Выбери другой такт или руку.');return;}
    clip.pause();
    const sec=60/numeric('bpm'), lead=checking?4:0;
    togglePreview(button,(lead+data.beats*loops)*sec+(checking?.3:0),(t,out)=>{
      const start=t+lead*sec;
      if(checking){
        take={...data,start,sec,played:[]};
        $('result').replaceChildren();say('Отсчёт · четыре щелчка');
        clickPulses(t,sec,4,4,out);
        for(const bar of data.bars)for(let k=0;k<bar.length;k++)click(start+(bar.start+k)*sec,k===0,out);
      }else for(let i=0;i<loops;i++)sound(data,start+data.beats*sec*i,sec,out,plain);
      let last=-1;
      followSound(start,sec*data.beats*loops,elapsed=>{
        const beat=elapsed/sec%data.beats;
        const frame=Math.floor(beat*24);
        if(frame!==last){paint(data,beat,checking);last=frame;}
      },()=>{
        for(const key of keys.values())key.classList.remove('lit');
        for(const f of $('sheets-lab').children)f.classList.remove('now','past');
        if(take && audio.currentTime>=take.start+take.beats*take.sec)finish();
        else if(take){take=null;say('Попытка прервана.');}
        held.clear();
      });
    });
  }
  function finish(){
    const a=take;take=null;
    const box=$('result');box.replaceChildren();
    const paragraph=text=>{const p=document.createElement('p');p.textContent=text;box.append(p);};
    if(!a.played.length){say('Нет нажатий. Проверь подключение или сыграй на экранных клавишах.');return;}
    const report=analysePianoTake(a);
    say('Сыграно '+report.matched+' из '+a.notes.length+' · лишних нот '+report.extras.length);
    const list=notes=>notes.slice(0,8).map(n=>pitchNameFor(n.midi)).join(', ')+(notes.length>8?'…':'');
    if(report.extras.length)paragraph('Лишние звуки · '+list(report.extras));
    for(const r of report.bars){
      const parts=[barLabel(r.j)];
      if(r.missing.length)parts.push('пропуски '+list(r.missing));
      if(r.late.length)parts.push('позже '+list(r.late));
      if(r.early.length)parts.push('раньше '+list(r.early));
      if(r.short.length)parts.push('коротко '+list(r.short));
      if(r.long.length)parts.push('передержаны '+list(r.long));
      if(r.balance)parts.push('бас громче мелодии в '+r.balance+' атаках');
      if(r.spread!==null)parts.push('разброс по времени '+r.spread+' мс');
      if(parts.length>1)paragraph(parts.join(' · '));
    }
    paragraph('Ритм отмечается при отклонении больше 15% доли. Оценка длительности и сравнение силы одновременных атак доступны по MIDI. Баланс рассчитан для ведущей правой руки.');
    const worst=report.bars.sort((a,b)=>b.weight-a.weight)[0];
    if(!worst.weight){paragraph('Ровный проход. Попробуй добавить 4 удара в минуту.');return;}
    const pitches=a.notes.filter(n=>n.bar===worst.j);
    const hand=worst.focus;
    const fingers=pitches.filter(n=>n.hand===hand&&n.finger).map(n=>n.finger);
    const task=worst.balance?'Сыграй левую тише и сохрани звук правой.':worst.short.length||worst.long.length?'Считай вслух до снятия каждой клавиши.':'Пропой звуки, затем повтори под пульс.';
    paragraph('Повтори · '+barLabel(worst.j)+' · '+(hand==='left'?'левая рука':hand==='right'?'правая рука':'обе руки')+'. '+task+
      (fingers.length?' Аппликатура из нот · '+fingers.join('–')+'. MIDI не определяет пальцы.':''));
    const practice=()=>{
      $('fragment').value=worst.j;$('side').value=hand;
      $('bpm').value=Math.max(36,Math.round(60/a.sec*.8));draw();
    };
    button('Повторить медленнее',()=>{
      practice();perform($('play'));
    },'result');
    if(pitches.length){
      const problematic=[...worst.missing,...worst.early,...worst.late,...worst.short,...worst.long][0]||pitches[0];
      const targets=pitches.filter(n=>hand==='both'||n.hand===hand);
      const attacks=[...new Set(targets.map(n=>n.at))];
      const start=Math.max(0,attacks.indexOf(problematic.at)-1);
      const slice=attacks.slice(start,start+3);
      const pattern=slice.map(at=>targets.filter(n=>n.at===at).map(n=>n.midi));
      button('Упражнение на переход',()=>{
        const original={reading:rows,side:value('side'),bpm:value('bpm')};
        $('side').value=hand;
        const phrase=B.line([...pattern,null]);
        const meter=(pattern.length+1)+'/4';
        const empty=B.line(Array(pattern.length+1).fill(null));
        const lesson=hand==='left'?B.bar(empty,phrase,meter):B.bar(phrase,'',meter);
        if(hand==='both'){
          const part=side=>B.line([...slice.map(at=>targets.filter(n=>n.at===at&&n.hand===side).map(n=>n.midi)).map(notes=>notes.length?notes:null),null]);
          lesson.score=part('right');lesson.bass=part('left');
        }
        rows=[lesson,lesson,lesson];
        options('fragment',[['all','Три повтора'],['0','Первый'],['1','Второй'],['2','Третий']]);
        $('bpm').value=Math.max(36,Math.round(60/a.sec*.75));
        $('side').options[2].disabled=!lesson.bass;
        instruction('Сыграй переход четвертями трижды. На паузе подготовь следующую позицию. Вернись к исходному ритму кнопкой ниже.');
        $('actions').replaceChildren();button('Исходное задание',()=>{
          $('side').value=original.side;$('bpm').value=original.bpm;update(original);
        });
        draw();
      },'result');
    }
  }
  $('play').onclick=()=>perform($('play'));
  $('attempt').onclick=()=>perform($('attempt'),true);
  $('fragment').onchange=$('side').onchange=draw;
  $('bpm').onchange=stopExample;
  $('file').onchange=()=>{
    if(!$('file').files[0])return;
    if(clipUrl)URL.revokeObjectURL(clipUrl);
    clip.src=clipUrl=URL.createObjectURL($('file').files[0]);
    looping=false;$('loop-file').textContent='Повторять отрезок';
  };
  clip.onloadedmetadata=()=>{
    $('a').value=0;$('b').value=Math.min(5,clip.duration);
    $('a').max=$('b').max=clip.duration;
    clip.playbackRate=Number($('speed').value);
  };
  clip.onerror=()=>say('Не удалось прочитать запись. Попробуй WAV или MP3.');
  let loopFrame;
  function checkRegion(){
    if(!looping||clip.paused)return;
    const start=Number(value('a')),end=Number(value('b'));
    if(end<=start||start>=clip.duration){clip.pause();return;}
    if(clip.currentTime>=end)clip.currentTime=start;
    loopFrame=requestAnimationFrame(checkRegion);
  }
  clip.onplay=()=>{
    stopExample();
    cancelAnimationFrame(loopFrame);
    checkRegion();
  };
  clip.onpause=()=>{
    cancelAnimationFrame(loopFrame);
    if(!clip.ended){looping=false;$('loop-file').textContent='Повторять отрезок';}
  };
  $('speed').onchange=()=>clip.playbackRate=Number($('speed').value);
  $('loop-file').onclick=async()=>{
    if(!clipUrl||!(Number(value('b'))>Number(value('a'))&&Number(value('a'))<clip.duration)){
      say('Загрузи запись и укажи конец позже начала.');return;
    }
    looping=!looping;
    $('loop-file').textContent=looping?'Остановить повтор':'Повторять отрезок';
    if(looping){
      say('');
      clip.currentTime=Number(value('a'));
      try{await clip.play();cancelAnimationFrame(loopFrame);checkRegion();}catch{looping=false;$('loop-file').textContent='Повторять отрезок';say('Не удалось воспроизвести файл.');}
    }else clip.pause();
  };
  clip.ontimeupdate=()=>{if(looping && clip.currentTime>=Number(value('b')) && Number(value('a'))<Number(value('b')))clip.currentTime=Number(value('a'));};
  clip.onended=()=>{if(looping){clip.currentTime=Number(value('a'));clip.play();}};
  $('clear-picked').onclick=()=>$('picked').value='';
  window.addEventListener('hashchange',open);
  topics.forEach(a=>a.addEventListener('click',()=>{if(a.hash===location.hash)$('desk').scrollIntoView();}));
  open();
})();

function analysePianoTake(a){
  const remaining=new Set(a.played);
  const bars=a.bars.map(({j})=>{
    const notes=a.notes.filter(n=>n.bar===j);
    const r={j,missing:[],early:[],late:[],long:[],short:[],balance:0,spread:null};
    const errors=[],pairs=new Map();
    for(const n of notes){
      const candidates=[...remaining].filter(e=>e.midi===n.midi&&Math.abs(e.at-n.at)<=.46);
      const e=candidates.sort((x,y)=>Math.abs(x.at-n.at)-Math.abs(y.at-n.at))[0];
      if(!e){r.missing.push(n);continue;}
      remaining.delete(e);
      const diff=e.at-n.at;
      errors.push(diff);
      if(diff>.15)r.late.push(n);
      if(diff<-.15)r.early.push(n);
      if(!e.real)continue;
      if(e.d!=null){
        const d=n.d*(n.short?.43:1);
        if(e.d<d*.55)r.short.push(n);
        if(e.d>d*1.4)r.long.push(n);
      }
      const pair=pairs.get(n.at)||{};
      pair[n.hand]=Math.max(pair[n.hand]||0,e.velocity);
      pairs.set(n.at,pair);
    }
    for(const {left,right} of pairs.values())if(left>right+5)r.balance++;
    if(errors.length>1)r.spread=Math.round((Math.max(...errors)-Math.min(...errors))*1000*a.sec);
    const issues=[...r.missing,...r.late,...r.early,...r.long,...r.short];
    r.weight=issues.length+r.balance;
    r.focus=r.balance?'both':issues[0]?.hand||'both';
    return r;
  });
  for(const extra of remaining){
    const r=bars.find((_,i)=>extra.at<a.bars[i].start+a.bars[i].length)||bars.at(-1);
    r.weight++;
  }
  return {bars,extras:[...remaining],matched:a.played.length-remaining.size};
}
