'use strict';

const keysByPitch='C Db D Eb E F F# G Ab A Bb B'.split(' ');
options('key',keysByPitch.map(spelled));
const forms=[
  [[0,0],[7,0],[9,1],[5,0]],
  [[0,0],[5,0],[7,8],[0,0]],
  [[2,10],[7,8],[0,9],[0,9]],
  [0,0,0,0,5,5,0,0,7,5,0,7].map(n=>[n,8]),
  [[0,1],[8,0],[5,1],[7,8]],
  [[0,10],[5,8],[0,10],[5,8]]
];
const cues=[
  'Начни с трёх звуков. При повторе сохрани ритм, но закончи на звуке нового аккорда.',
  'Подбери по слуху бас. Убери басиста и сыграй его партию сам.',
  'Слушай переходы терций и септим. Выключи электропиано и отвечай короткими аккордами на слабых долях.',
  'Держи в уме три строки по четыре такта. В первой задай вопрос, во второй повтори, в третьей ответь и оставь место перед новым кругом.',
  'На последнем аккорде найди вводный тон. При возврате подними его на полутон к тонике.',
  'Сравни минорную терцию и большую сексту дорийского лада. Задержись на сексте, когда вступит IV ступень.'
];
const tracks=['Ударные','Бас','Гитара','Электропиано','Струнные','Моё соло'];
const switches=tracks.map((name,i)=>{
  const label=document.createElement('label');
  label.className='check';
  const box=document.createElement('input');
  box.type='checkbox';
  box.checked=![2,4].includes(i);
  box.onchange=stopExample;
  label.append(box,name);
  byId('players').append(label);
  return box;
});
options('stem',['Микс отмеченных партий',...tracks]);
const idx=id=>byId(id).selectedIndex;
let changes,session,solo=[];
function updateBand() {
  stopExample();
  changes=forms[idx('form')].map(([n,k])=>buildChord(keysByPitch[(idx('key')+n)%12],k));
  byId('direction').textContent=cues[idx('form')];
  byId('beat-link').href='beats.html?lofi='+numeric('speed');
  byId('road').replaceChildren(...changes.map((c,i)=>{
    const button=document.createElement('button');
    button.className='button';
    button.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small>'+c.symbol;
    button.onclick=()=>togglePreview(button,1.3,(t,out)=>{
      byId('playing').textContent=c.symbol+' · '+c.pitches.map(pitchName).join(' – ');
      c.keys.forEach(m=>tone(m,t,1.2,out,.09));
    });
    return button;
  }));
}
for(const id of ['form','key','speed','feel','cycles','capture']) listen(id,updateBand,'change');
updateBand();

function percussion(ctx) {
  const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.18),ctx.sampleRate);
  const channel=noise.getChannelData(0);
  for(let i=0;i<channel.length;i++) channel[i]=Math.random()*2-1;
  return (time,kind,out)=>{
    const kick=kind==='kick',hat=kind==='hat';
    const voice=kick?ctx.createOscillator():ctx.createBufferSource();
    const env=ctx.createGain();
    if(kick) {
      voice.frequency.setValueAtTime(130,time);
      voice.frequency.exponentialRampToValueAtTime(43,time+.095);
      voice.connect(env);
    } else {
      voice.buffer=noise;
      const filter=ctx.createBiquadFilter();
      filter.type='highpass';
      filter.frequency.value=hat?7200:1150;
      voice.connect(filter).connect(env);
    }
    env.gain.setValueAtTime(kick?.21:hat?.039:.093,time);
    env.gain.exponentialRampToValueAtTime(.0001,time+(hat?.055:.175));
    env.connect(out);
    voice.start(time);
    voice.stop(time+.18);
  };
}
function renderGroup(t,out,beat,loops,stem=0,record=false) {
  const active=i=>stem?stem===i+1:switches[i].checked;
  const drum=percussion(out.context);
  const feel=idx('feel');
  const late=[.5,2/3,.5,.57][feel];
  const span=changes.length*4;
  for(let loop=0;loop<loops;loop++) {
    const start=t+beat*span*loop;
    if(active(5) && !record) for(const n of solo) {
      if(n.at<span) tone(n.m,start+n.at*beat,Math.min(n.length,span-n.at)*beat,out,n.v*.0013);
    }
    changes.forEach((c,i)=>{
      const time=start+4*i*beat;
      const bass=36+(c.keys[0]%12);
      const chord=c.pitches.map(p=>60+midiOf(p,4)%12).sort((a,b)=>a-b);
      if(active(0)) {
        for(const b of [[0,2],[0,2],[0,1.5,2,3.5],[0,2+late]][feel]) drum(time+b*beat,'kick',out);
        for(const b of (feel===2?[1,2.5]:[1,3])) drum(time+b*beat,'snare',out);
        for(let b=0;b<4;b++) for(const d of [0,late]) drum(time+(b+d)*beat,'hat',out);
      }
      if(active(1)) {
        const next=36+changes[(i+1)%changes.length].keys[0]%12;
        const line=feel===1?[bass,bass+c.steps[1],bass+7,next-1]:[bass,bass+7];
        line.forEach((m,j)=>tone(m,time+beat*4*j/line.length,beat*(feel===1?.93:1.55),out,.107,[1,2]));
      }
      if(active(2)) for(const b of [late,1+late,2+late,3+late]) {
        chord.forEach((m,j)=>tone(m+12,time+b*beat+.009*j,beat*.22,out,.026));
      }
      if(active(3)) for(const b of [[0,2],[0,1+late,3],[0,1.5,2.5,3.5],[0,2+late]][feel]) {
        chord.forEach(m=>tone(m,time+b*beat,beat*(feel===0?1.5:.39),out,.048,[1,2]));
      }
      if(active(4)) chord.forEach(m=>{
        const {gain,stop}=makeVoice(m+12,time,out,[1,2]);
        gain.linearRampToValueAtTime(.024,time+.6*beat);
        gain.linearRampToValueAtTime(.0001,time+4*beat);
        stop(time+4*beat+.01);
      });
    });
  }
}
function bandDown(m,v,entry) {
  bandKeys.get(m)?.classList.add('lit');
  if(!session) return;
  const at=(audio.currentTime-session.start)/session.beat;
  if(at>=0 && at<session.span) {
    entry.capture={m,v,at,length:.45};
    solo.push(entry.capture);
  }
}
function bandUp(m,entry) {
  bandKeys.get(m)?.classList.remove('lit');
  if(session && entry.capture) entry.capture.length=Math.max(.07,(audio.currentTime-session.start)/session.beat-entry.capture.at);
}
const bandKeys=keyboardView('band-keys',48,84,m=>{
  bandDown(m,80,{});
  withSound((t,out)=>tone(m,t,.38,out),false);
  setTimeout(()=>bandKeys.get(m).classList.remove('lit'),250);
});
setupMidi(bandDown,bandUp);
listen('band-play',button=>{
  const beat=60/numeric('speed'), loops=Number(byId('cycles').value), span=changes.length*4;
  const record=byId('capture').checked;
  togglePreview(button,(4+loops*span)*beat,(time,out)=>{
    clickPulses(time,beat,4,4,out);
    const start=time+beat*4;
    renderGroup(start,out,beat,loops,0,record);
    if(record) {solo=[];session={start,beat,span};}
    byId('playing').textContent='Отсчёт · четыре доли';
    let previous=-1;
    followSound(start,span*loops*beat,elapsed=>{
      const i=Math.floor(elapsed/beat/4);
      if(i===previous)return;
      previous=i;
      const pos=i%changes.length;
      [...byId('road').children].forEach((el,j)=>el.setAttribute('aria-pressed',String(j===pos)));
      byId('playing').textContent='Круг '+(1+Math.floor(i/changes.length))+' · '+changes[pos].symbol+
        ' · '+changes[pos].pitches.map(pitchName).join(' – ')+(record && i<changes.length?' · Запись':'');
    },()=>{
      session=null;
      for(const el of byId('road').children) el.removeAttribute('aria-pressed');
      byId('playing').textContent='В соло сохранено нот · '+solo.length;
      if(record) byId('capture').checked=false;
    });
  });
});
listen('export-band',async button=>{
  const state=byId('export-state');
  const stem=idx('stem'), bpm=numeric('speed'), rate=48000;
  if((stem===6 && !solo.length) || (!stem && !switches.some((s,i)=>s.checked && (i<5 || solo.length)))) {
    state.textContent='Выбери звучащую дорожку или сначала запиши соло.';
    return;
  }
  button.disabled=true;
  try {
    const ctx=new OfflineAudioContext(1,Math.round(rate*changes.length*240/bpm),rate);
    renderGroup(0,ctx.destination,60/bpm,1,stem);
    const buffer=await ctx.startRendering();
    const link=document.createElement('a');
    link.href=URL.createObjectURL(waveFile(buffer.getChannelData(0),rate));
    link.download='klavir-'+['mix','drums','bass','guitar','piano','strings','solo'][stem]+'-'+bpm+'.wav';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    state.textContent='Дорожка готова · '+buffer.duration.toFixed(2)+' с';
  } catch {state.textContent='Не удалось собрать WAV в этом браузере.';}
  finally {button.disabled=false;}
});

// B, 3, 5 and 8 are the bass, third, fifth and octave. X is the upper dyad.
const models=[
  ['Длинный бас','B/w'],['Половинные','B/h 5/h'],['Пульс','B/q B/q B/q B/q'],
  ['Бас и ответ','B/h X/h'],['На два и четыре','B/q X/q 5/q X/q'],['Альбертиев бас','B535B535'],
  ['Восходящее арпеджио','B358B358'],['Нисходящее арпеджио','853B853B'],['Волна','B358853B'],
  ['Квинта и октава','B585B585'],['Внутренний голос','B353B353'],['Разбитая октава','B8B8B8B8'],
  ['Буги','B35a85a5'],['Перед долей','B/e R/q X/e B/e R/q X/e'],
  ['Редкий акцент','B/q R/q X/q R/q'],['Синкопа','B/dq X/e~ X/q 5/q'],
  ['Вальс','B/q X/q X/q',3],['Вальс с паузой','B/q R/q X/q',3],
  ['Вальсовая волна','B35853',3],['Вальс восьмыми','B53535',3]
];
options('pattern',models.map(m=>m[0]));
function modelNotes() {
  const [,pattern,size=4]=models[idx('pattern')];
  const root=[48,41,43,45][idx('harmony')];
  const third=root+(idx('harmony')===3?3:4);
  const notes={B:root,3:third,5:root+7,8:root+12,a:root+(idx('harmony')===3?8:9)};
  const tokens=pattern.includes('/')?pattern.split(' '):[...pattern].map(c=>c+'/e');
  const low=tokens.map(token=>{
    const n=token[0];
    const written=n==='X'?writtenNote(third)+'+'+writtenNote(root+7):n==='R'?'R':writtenNote(notes[n]);
    return written+token.slice(1);
  }).join(' ')+' |';
  const octave=root===48?12:24;
  const top=[third+octave,root+octave+7,third+octave,root+octave].slice(0,size).map(m=>writtenNote(m)+'/q').join(' ')+' |';
  return {top,low,size};
}
function drawModel() {
  stopExample();
  const {top,low,size}=modelNotes();
  byId('model-score').replaceChildren();
  showMusic(byId('model-score'),top,low,size+'/4',0,510);
  byId('model-tip').textContent=(size===3?'Считай «раз, два, три». Оставь вторую и третью доли лёгкими. ':
    'Следи за первой долей, затем отметь совпадения рук. ')+'Сыграй четыре повтора. На последнем замени бас квинтой и сравни.';
}
listen('pattern',drawModel,'change');
listen('harmony',drawModel,'change');
listen('parts',drawModel,'change');
drawModel();
listen('model',button=>{
  const {top,low,size}=modelNotes(), beat=60/numeric('speed');
  togglePreview(button,beat*size*4,(t,out)=>{
    for(let i=0;i<4;i++) {
      if(idx('parts')!==1) playVoice(parseVoice(top),t+i*size*beat,beat,out);
      if(idx('parts')!==2) playVoice(parseVoice(low),t+i*size*beat,beat,out,.09);
    }
  });
});

const lessons=[
  ['Блюз во всех тональностях',3,'Сыграй в до короткий ход до–ми♭–фа–соль♭–соль. Ответь соль–фа–ми♭–до. В каждой новой тональности переноси звуки на 0, 3, 5, 6, 7 и 10 полутонов от тоники.'],
  ['Направляющие голоса',2,'Над басом ре–соль–до возьми фа–до, фа–си, ми–си. Каждая смена двигает один голос на полутон. Попробуй синкопу перед третьей долей.'],
  ['Без основного тона',2,'Бас играет группа. Для Dm9, G13 и Cmaj9 попробуй фа–ля–до–ми, фа–ля–си–ми и ми–соль–си–ре. Слушай, как меняется роль общей ноты ми.'],
  ['Шагающий бас',2,'Послушай бас в свинге. Последняя четверть ведёт к следующей опоре снизу. Выключи басиста и сыграй ре–фа–ля–фа♯, соль–си–ре–си, до.'],
  ['Тритоновая замена',2,'Оставь только ударные. Вместо G7 сыграй D♭7. Бас ре–ре♭–до спускается по полутонам, а фа и до♭ звучат как фа и си исходной доминанты.'],
  ['Побочная доминанта',1,'Оставь ударные. Перед G7 сыграй D7. Его фа♯ ведёт в соль. Сравни обороты C–Dm–G7–C и C–D7–G7–C.'],
  ['Дорийская импровизация',5,'Над Cm7 и F7 ответь на до–ми♭–соль ходом ля–соль–фа–ми♭. Сравни ля с ля♭. На следующем круге оставь больше пауз.'],
  ['Лексика и неосоул',2,'На Dm7 сыграй фа–ля–до–ми. На G7 ответь ре–си–ля–фа, на Cmaj7 остановись на ми. Повтори поверх Lo-fi, добавь нону к каждому аккорду.']
];
for(const [name,form,tip] of lessons) {
  const row=document.createElement('details');
  const summary=document.createElement('summary');
  summary.textContent=name;
  const p=document.createElement('p');
  p.textContent=tip;
  const button=document.createElement('button');
  button.className='button';
  button.textContent='Подготовить группу';
  button.onclick=()=>{
    byId('form').selectedIndex=form;
    byId('key').selectedIndex=0;
    byId('feel').selectedIndex=1;
    byId('cycles').selectedIndex=1;
    switches.forEach((box,i)=>box.checked=i===0 || (i===1 && form!==1 && !name.startsWith('Тритон')));
    updateBand();
    byId('direction').textContent=tip;
    byId('band').scrollIntoView();
  };
  row.append(summary,p,button);
  byId('jazz-lessons').append(row);
}

const colors=[['C','F','G7','C'],['C','G','Am','F'],['Cmaj7','Dm7','G7','Cmaj7'],['C','F','Fm','C'],['Cm','Fm','G7','Cm']];
const chordMenus=colors[0].map((c,i)=>{
  const label=document.createElement('label');
  label.textContent='Такт '+(i+1);
  const select=document.createElement('select');
  for(const name of new Set(colors.flat())) select.add(new Option(name,name));
  label.append(select);
  byId('substitutions').append(label);
  return select;
});
function colorVersion() {
  const minor=idx('colors')===4;
  const pitches=minor?'Eb G Ab G F Eb D G D F G B Eb D C C':'E G A G F E D G D F G B E D C C';
  const names=chordMenus.map(el=>el.value);
  const parts=names.map(name=>songVoicings[name].split(' '));
  const top=pitches.split(' ').map((n,i)=>n+(3+idx('register'))+'/q'+(idx('gate')?'!':'')+(i%4===3?' |':'')).join(' ');
  return {names,parts,top,bpm:numeric('color-tempo'),volume:[.065,.12,.19][idx('nuance')]};
}
function drawColor() {
  stopExample();
  const {parts,top}=colorVersion();
  const score=byId('color-score');
  score.replaceChildren();
  showMusic(score,top,parts.map(notes=>notes[0]+'/w |').join(' '),'4/4',0,930);
  const common=parts.slice(1).map((notes,i)=>{
    const prior=parts[i].map(n=>n.slice(0,-1));
    const shared=[...new Set(notes.map(n=>n.slice(0,-1)).filter(n=>prior.includes(n)))];
    return (i+1)+' → '+(i+2)+' · '+(shared.map(pitchName).join(', ') || 'нет');
  });
  byId('shared').textContent='Общие звуки соседних аккордов. '+common.join(' / ')+'. В нотах показаны мелодия и бас.';
}
function preset() {
  chordMenus.forEach((menu,i)=>menu.value=colors[idx('colors')][i]);
  drawColor();
}
listen('colors',preset,'change');
byId('color').addEventListener('change',drawColor);
function playVersion(button,version) {
  const beat=60/version.bpm;
  togglePreview(button,16*beat,(t,out)=>{
    playVoice(parseVoice(version.top),t,beat,out,version.volume);
    version.parts.forEach((notes,i)=>notes.forEach((n,j)=>tone(midiNumber(readScorePitch(n)),t+i*beat*4,3.9*beat,out,j?.036:.07)));
  });
}
let saved;
function remember() {
  stopExample();
  saved=colorVersion();
  byId('saved-color').textContent='A · '+saved.names.join(' – ')+' · '+saved.bpm+' BPM';
}
listen('remember',remember);
listen('hear-color',b=>playVersion(b,colorVersion()));
listen('compare-color',b=>playVersion(b,saved));
preset();
remember();
