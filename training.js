'use strict';

const mode = () => byId('mode').value;
const level = () => byId('level').selectedIndex;
const taps = () => ['pulse','rhythm','echo'].includes(mode()) || rhythmOnly();
const hiddenTask = () => ['memory','ear','speed','echo'].includes(mode());
const pacedModes=['study','course','reading','both','ear','drill'];
const timed = () => taps() || mode()==='pedal' || (pacedModes.includes(mode()) && byId('pace').selectedIndex===1);
const pitchSet = [60,62,64,65,67,69,71,72];
const dynamics = ['p','mf','f'];
const guides = {
  study:'Начни в своём темпе. Под метроном вступай после четырёх щелчков.',
  balance:'Возьми одновременно по одной ноте каждой рукой. Выдели указанный голос. Разница атак должна быть не меньше 15 единиц MIDI. На экране меняй ползунок между нотами. На третьем уровне ведущая рука меняется.',
  pedal:'После отсчёта играй аккорды. Нажми педаль сразу после первого аккорда, на смене подними и снова нажми, в конце отпусти. Допуск — половина четверти после смены. Используй MIDI CC64 или кнопку «Педаль». Оценивается движение педали, звук остаётся без продления.',
  echo:'После четырёх щелчков послушай два такта. В следующих двух повтори ритм любой клавишей. Считай паузы про себя.',
  course:'Материал из «Сыграй по нотам». После четырёх щелчков сыграй выбранный фрагмент, выдерживая длительности и паузы. Можно вернуться к свободному темпу.',
  reading:'Определи первую ноту, проверь ритм обеих строк. Прочитай с одного раза. Новое задание каждый раз меняет мелодию.',
  both:'Играй по двум станам. Если один голос держит длинную ноту, не нажимай её повторно. В свободном темпе можно разобрать созвучия по одной клавише.',
  rhythm:'Выстучи ритм одной любой клавишей после четырёх щелчков. Выдерживай длинные звуки. Паузы оставь пустыми.',
  speed:'Собери аккорд от указанного основного тона в первой октаве вверх. Засекается время до последнего верного звука. Взять все ноты вместе удобнее на MIDI.',
  memory:'Послушай цепочку и повтори звуки по порядку в своём темпе. Каждый уровень добавляет две ноты. Попробуй с одной попытки.',
  velocity:'Повторяй до первой октавы в указанной динамике. На MIDI меняй скорость нажатия. На экране перед каждой нотой двигай ползунок атаки.',
  ear:'Послушай два такта, найди начало и подбери мелодию. Начальная нота — до первой октавы. Для проверки ритма выбери режим под метроном.',
  pulse:'После четырёх вступительных щелчков сыграй 16 ровных четвертей на одной клавише. На втором такте щелчки исчезнут. Продолжай и проверь, совпал ли ты с их возвращением.'
};
let exercise;
let attempt;
let request = 0;
const message = text => byId('message').textContent = text;

function selectedMaterial() {
  const query = new URLSearchParams(location.search);
  const piece = query.get('piece');
  if (Object.hasOwn(practicePieces,piece)) {
    const titles = {answer:'Вопрос и ответ',joy:'К радости',blues:'Блюзовый этюд'};
    return {name:titles[piece],rows:practicePieces[piece],signs:0};
  }
  const scale = query.get('scale');
  const root = query.get('root');
  const degree = Number(query.get('degree'));
  if (!Object.hasOwn(scales,scale) || !keysInMode(scale).includes(root) ||
      !Number.isInteger(degree) || degree<0 || degree>=scales[scale].intervals.length) return;
  const {ascending,descending,keySigns} = buildScale(root,scale,degree);
  const written = [...ascending,...descending.slice(descentStart(ascending,descending))].map(n=>n.pitch+n.octave+'/q');
  while (written.length%4) written.push('R/q');
  const rows = [];
  for (let i=0;i<written.length;i+=8) {
    rows.push(written.slice(i,i+8).map((token,j)=>token+(j%4===3 ? ' |' : '')).join(' '));
  }
  return {name:spelled(root)+' · '+scales[scale].name+' · '+romanDegrees[degree],rows,signs:keySigns};
}
const material = selectedMaterial();
const drillMaterial=studyQuery.has('drill')?readDrill(studyQuery):null;
if(drillMaterial) {
  const {id}=drillMaterial;
  guides.drill=pianoDrills[id][1]+' Одна четверть на шаг. Номера пальцев служат подсказкой.';
  byId('mode').add(new Option(techniqueTask(drillMaterial).work,'drill'));
  byId('mode').value='drill';
  if(+studyQuery.get('tempo')>=40 && +studyQuery.get('tempo')<=140) byId('tempo').value=+studyQuery.get('tempo');
  byId('pace').value=studyQuery.get('pace')==='timed'?'timed':'free';
}
if (material) {
  byId('mode').add(new Option(material.name,'course'));
  byId('mode').value = 'course';
  byId('pace').selectedIndex=1;
  options('lines',['Целиком',...material.rows.map((row,i)=>'Такты '+(i*2+1)+'–'+(i*2+row.split('|').length-1))]);
}

function generateExercise() {
  const skill = mode();
  if (studying()) return studyTask();
  if (skill==='drill') return techniqueTask(drillMaterial);
  const difficulty = level();
  const randomNote = () => writtenNote(pick(pitchSet.slice(0,5+difficulty*1.5)));
  const rhythm = () => pick([['q q q q','h q q'],['q e e h','e e q q q'],['dq e q e e','e e q e e e e']][difficulty]);
  let up,low,labels=[],title;
  if (skill==='course') {
    const line = byId('lines').selectedIndex;
    up = line ? material.rows[line-1] : material.rows.join(' ');
  } else if (skill==='pedal') {
    up='C4+E4+G4/h C4+F4+A4/h | B3+D4+G4/h C4+E4+G4/h |';
  } else if (skill==='balance') {
    up='E4/q F4/q G4/q E4/q |';
    low='C3/q D3/q E3/q C3/q |';
    labels=difficulty===2 ? ['П','Л','П','Л'] : Array(4).fill(difficulty ? 'Л':'П');
  } else if (skill==='speed') {
    const chord = buildChord(pick([['C','F','G'],['D','E','A','B'],['Db','Eb','F#','Ab','Bb']][difficulty]),pick(difficulty===2 ? [0,1,8,9,10] : [0,1]));
    title = chord.symbol;
    const root = midiOf(chord.root,4);
    up = chord.pitches.map((p,i)=>p+((root+chord.steps[i]-midiOf(p,0))/12)).join('+')+'/w |';
  } else if (skill==='velocity') {
    labels = ['p','mf','f','mf'];
    if (difficulty) labels = Array.from({length:4+4*difficulty},()=>pick(dynamics));
    up = 'C4/q C4/q C4/q C4/q | '.repeat(labels.length/4);
  } else if (skill==='memory') {
    const count = 4+2*difficulty;
    up = Array.from({length:count},(_,i)=>randomNote()+'/q'+((i+1)%4===0 || i===count-1 ? ' |' : '')).join(' ');
    labels = Array.from({length:count},(_,i)=>String(i+1));
  } else if (skill==='pulse') {
    up = 'C4/q C4/q C4/q C4/q | '.repeat(4);
  } else {
    up = [0,1].map(bar=>rhythm().split(' ').map((d,i)=>{
      const note = ['rhythm','echo'].includes(skill) ? (difficulty && i===1 ? 'R' : 'C4') :
        skill==='ear' && bar===0 && i===0 ? 'C4' : randomNote();
      return note+'/'+d;
    }).join(' ')+' |').join(' ');
    if (skill==='both' || (skill==='reading' && difficulty===2)) {
      low = [0,1].map(()=>pick([
        ['C3/w','G3/w'],['C3/h G3/h','F3/h G3/h'],
        ['C3+G3/h D3+F3/h','C3/q E3/q G3/h','F3/h G3/q C3/q']
      ][difficulty])+' |').join(' ');
    }
  }
  const events = [];
  for (const voice of [up,low].filter(Boolean)) for (const n of parseVoice(voice)) {
    if (n.pitch) noteHeads(n).forEach(h=>events.push({beat:n.beat,beats:duration[n.value],midi:midiNumber(h),hand:voice===up?'right':'left'}));
  }
  events.sort((a,b)=>a.beat-b.beat);
  const beats = parseVoice(up).at(-1).beat;
  const first=skill==='course' ? Math.max(0,byId('lines').selectedIndex-1)*2 : 0;
  const measures=parseVoice(up).filter(n=>n.bar).map((n,i)=>({beat:i*4,length:4,index:first+i,label:'Такт '+(first+i+1)}));
  return {up,low,events,beats,labels,title,measures};
}

function drawTask(reveal=false) {
  const {up,low,title,labels=[]} = exercise;
  const score = byId('example');
  score.replaceChildren();
  score.hidden = (hiddenTask() && !reveal) || mode()==='pulse';
  byId('answer').hidden = !hiddenTask() || reveal;
  if (!score.hidden) {
    score.classList.toggle('practice-bars',studying() || mode()==='drill');
    if (studying()) drawStudy(score,reveal);
    else if(mode()==='drill') drawDrillScore(score,exercise.frames);
    else if (mode()==='course' && !byId('lines').selectedIndex) {
      material.rows.forEach((row,i)=>showMusic(score,row,null,'4/4',material.signs,670,false,i*8));
    } else {
      showMusic(score,up,low,'4/4',mode()==='course' ? material.signs : 0,mode()==='speed' ? 350 : 670,false,0);
    }
  }
  byId('targets').replaceChildren(...(title ? [title] : labels).map(label=>{
    const span = document.createElement('span');
    span.textContent = label;
    return span;
  }));
}
function controlsRunning(running) {
  for (const control of document.querySelectorAll('#study-panel :is(input,button,select), #take-list button,#take-actions button,#compare-takes :is(button,select)')) control.disabled=running;
  for (const id of ['mode','level','lines','pace','tempo','new','listen','start','answer','ratio','left','right','poly-tempo']) byId(id).disabled = running;
  byId('poly-play').disabled = running || (!byId('right').checked && !byId('left').checked);
  byId('finish').disabled = !running;
}
function newTask() {
  stopExample();
  resetTake();
  byId('study-panel').hidden=!studying();
  byId('start').disabled=false;
  exercise = generateExercise();
  byId('guide').textContent = guides[mode()];
  byId('pace-label').hidden = !pacedModes.includes(mode()) || rhythmOnly();
  byId('level').parentElement.hidden = ['pulse','course','study','pedal','drill'].includes(mode());
  byId('drill-back').href=mode()==='drill'?'hands.html?'+drillQuery(drillMaterial,numeric('tempo'))+'#drills':'hands.html#drills';
  byId('bars-label').hidden = mode()!=='course';
  byId('new').hidden = ['course','pulse','study','pedal','balance','drill'].includes(mode());
  byId('force-label').hidden = !['velocity','balance'].includes(mode());
  byId('pedal-key').hidden=mode()!=='pedal';
  byId('tap').hidden = !taps();
  byId('tempo').parentElement.hidden = mode()==='speed';
  drawTask();
  const pitches = exercise.events.map(n=>n.midi);
  const scroll = byId('trainer-keys').parentElement;
  const lo=keyMap.get(Math.min(...pitches)) || keyMap.get(60);
  const hi=keyMap.get(Math.max(...pitches)) || keyMap.get(72);
  const center=(lo.offsetLeft+hi.offsetLeft+hi.offsetWidth)/2;
  const first=keyMap.get(pitches[0]) || lo;
  scroll.scrollLeft=(hi.offsetLeft-lo.offsetLeft>scroll.clientWidth-30 ? first.offsetLeft : center)-scroll.clientWidth/2;
  byId('review').replaceChildren();
  byId('coach').replaceChildren();
  byId('summary').textContent = 'Здесь появятся твои результаты.';
  byId('diary-link').href = 'session.html#diary';
  byId('diary-link').hidden=false;
  message(timed() ? 'После старта прозвучат четыре щелчка.' : 'Для проверки нажми «Начать».');
}
for (const id of ['mode','level','lines']) listen(id,newTask,'change');
listen('pace',()=>studying() || mode()==='drill' ? newTask() : message(timed() ? 'После старта прозвучат четыре щелчка.' : 'Для проверки нажми «Начать».'),'change');
listen('new',newTask);
listen('answer',()=>drawTask(true));
listen('listen',button=>{
  if (studying()) return playStudy(button,false);
  if (mode()==='drill') return playStudy(button,true);
  const beat = 60/numeric('tempo');
  togglePreview(button,beat*exercise.beats,(time,out)=>{
    if (mode()==='pulse') {
      clickPulses(time,beat,16,4,out);
    } else if (mode()==='balance') {
      exercise.events.forEach(n=>tone(n.midi,time+beat*n.beat,beat*.8,out,
        (exercise.labels[n.beat]==='П')===(n.hand==='right') ? .15 : .045));
    } else if (mode()==='velocity') {
      exercise.labels.forEach((v,i)=>tone(60,time+beat*i,beat*.8,out,[.04,.1,.18][dynamics.indexOf(v)]));
    } else {
      playVoice(parseVoice(exercise.up),time,beat,out);
      if (exercise.low) playVoice(parseVoice(exercise.low),time,beat,out,.09);
    }
  });
});

function highlight(index) {
  [...byId('targets').children].forEach((el,i)=>el.classList.toggle('current',i===index));
}
function makeAttempt(beatMs,origin) {
  return {beatMs,origin,targets:exercise.events.map(e=>({...e})),errors:0,held:new Map(),isTimed:timed(),extras:[],record:[],pedal:[]};
}
let rounds=[];
async function startAttempt(repeat=false) {
  if (!repeat) rounds=[];
  stopExample();
  const token = ++request;
  const step = 60/numeric('tempo');
  resetTake();
  byId('review').replaceChildren();
  byId('coach').replaceChildren();
  byId('diary-link').hidden=true;
  byId('summary').textContent = 'Попытка идёт.';
  drawTask();
  controlsRunning(true);
  if(studying() || mode()==='drill') byId('example').scrollIntoView({block:'start'});
  if (!timed()) {
    attempt = makeAttempt(step*1000,performance.now());
    markBar(exercise.events[0].beat);
    highlight(0);
    message('Играй в своём темпе.');
    return;
  }
  const success = await withSound((time,out)=>{
    if (token!==request) return;
    const echo=mode()==='echo';
    const start = time+(4+(echo ? exercise.beats : 0))*step;
    const origin = performance.now()+(start-audio.currentTime)*1000;
    attempt = makeAttempt(step*1000,origin);
    markBar(-1);
    clickPulses(time,step,4,4,out);
    if (echo) {
      playVoice(parseVoice(exercise.up),time+4*step,step,out);
      clickPulses(time+4*step,step,exercise.beats,4,out);
    }
    if (studying()) {
      if (field('hands')!=='both' && byId('partner').checked && !rhythmOnly()) {
        studyAudio(exercise.attacks.filter(n=>n.hand!==field('hands')),start,step,out);
      }
      for (const bar of exercise.measures) {
        const unit=practicePulse(bar.meter).quarters;
        for(let i=0;i<bar.length;i+=unit) click(start+(bar.beat+i)*step,i===0 && !bar.pickup,out);
      }
      followSound(start,step*exercise.beats,s=>markBar(s/step),()=>markBar(-1));
    } else {
      if(mode()==='drill') followSound(start,step*exercise.beats,s=>markBar(s/step),()=>markBar(-1));
      for(let i=0;i<exercise.beats;i++) {
        if (mode()!=='pulse' || i<4 || i>=12) click(start+i*step,i%4===0,out);
      }
    }
    const prefix=studying() && byId('loop').checked ? 'Проход '+(rounds.length+1)+' из 3. ' : '';
    message(prefix+(echo?'Слушай ритм…':'Слушай отсчёт…'));
    attempt.go = setTimeout(()=>message(prefix+(taps()?'Повторяй ритм.':'Играй.')),origin-performance.now());
    attempt.timer = setTimeout(()=>finishAttempt(true),origin-performance.now()+exercise.beats*step*1000+(mode()==='pedal'?step*500:280));
  });
  if (!success && token===request) {controlsRunning(false); message('Звук недоступен. Повтори попытку.');}
}
listen('start',()=>startAttempt());
listen('finish',()=>finishAttempt());

function down(midi,velocity,source) {
  const now = performance.now();
  keyMap.get(midi)?.classList.add('lit');
  byId('last-key').textContent = midiLabel(midi)+' · атака '+velocity;
  const a = attempt;
  if (!a) return;
  const remaining = a.targets.filter(n=>n.actual===undefined);
  if (!remaining.length && !a.isTimed) return;
  let candidates = remaining.filter(n=>taps() || n.midi===midi);
  if (a.isTimed) {
    if (now<a.origin-a.beatMs*.4) return;
    const distance = n=>Math.abs(now-a.origin-n.beat*a.beatMs);
    candidates = candidates.filter(n=>distance(n)<=a.beatMs*.46).sort((x,y)=>distance(x)-distance(y));
  } else {
    candidates = candidates.filter(n=>n.beat===remaining[0].beat);
  }
  const played={midi,velocity,at:now-a.origin,fromMidi:source?.note===midi};
  a.record.push(played);
  a.held.set(source,played);
  const n = candidates[0];
  const target = exercise.labels?.[a.targets.indexOf(n)];
  const actual = velocity<=45 ? 'p' : velocity<=85 ? 'mf' : 'f';
  if (!n || (mode()==='velocity' && actual!==target)) {
    a.errors++;
    a.extras.push({midi,beat:a.isTimed ? (now-a.origin)/a.beatMs : remaining[0].beat});
    if (!a.isTimed) message(n ? 'Получилось '+actual+'. Попробуй '+target+'.' : 'Сейчас другая нота. Попробуй ещё раз.');
    return;
  }
  n.actual = now;
  n.velocity=velocity;
  n.error = Math.round(now-a.origin-n.beat*a.beatMs);
  played.target=n;
  if (a.isTimed) return;
  if (remaining.length===1) {finishAttempt(); return;}
  const next=remaining.find(t=>t!==n);
  markBar(next.beat);
  if((studying() && field('view')==='score') || mode()==='drill') {
    const key=keyMap.get(next.midi);
    const scroll=byId('trainer-keys').parentElement;
    if(key && (key.offsetLeft<scroll.scrollLeft || key.offsetLeft+key.offsetWidth>scroll.scrollLeft+scroll.clientWidth))
      scroll.scrollLeft=key.offsetLeft-scroll.clientWidth/2;
  }
  highlight(mode()==='balance' ? next.beat : a.targets.length-remaining.length+1);
  message('Верно · '+(a.targets.length-remaining.length+1)+' из '+a.targets.length);
}
function up(midi,source) {
  keyMap.get(midi)?.classList.remove('lit');
  finishRecordedNote(source);
  const held = attempt?.held;
  const n = held?.get(source);
  if (n) {
    n.length = performance.now()-attempt.origin-n.at;
    if(n.target) n.target.length=n.length;
    held.delete(source);
  }
}

function finishAttempt(natural=false) {
  request++;
  stopExample();
  controlsRunning(false);
  const a = attempt;
  attempt = null;
  markBar(-1);
  if (!a) {byId('summary').textContent = 'Попытка отменена.'; return;}
  clearTimeout(a.go);
  clearTimeout(a.timer);
  highlight(-1);
  byId('diary-link').hidden=false;
  if (studying() && natural && byId('loop').checked) {
    rounds.push(a.targets.filter(n=>n.actual!==undefined).length);
    if(rounds.length<3) {startAttempt(true);return;}
  }
  const played = a.targets.filter(n=>n.actual!==undefined);
  const rows = ['Сыграно '+played.length+' из '+a.targets.length,'лишних или ошибочных нажатий '+a.errors];
  if(rounds.length) rows.unshift('Найдено по проходам '+rounds.join(' → ')+'. Последний проход');
  const review = byId('review');
  if (a.isTimed) {
    const tolerance = Math.min(120,a.beatMs*.15);
    const onTime = n=>Math.abs(n.error)<=tolerance;
    const held = n=>ignoreLength() || (n.length!=null && Math.abs(n.length/(n.beats*a.beatMs)-1)<=.3);
    rows.push('вовремя '+played.filter(onTime).length);
    if (!ignoreLength()) rows.push('по длительности '+played.filter(held).length);
    if (played.length) rows.push('среднее отклонение '+Math.round(played.reduce((s,n)=>s+Math.abs(n.error),0)/played.length)+' мс');
    const list = document.createElement('ol');
    for (const n of a.targets) {
      const row = document.createElement('li');
      let text = notePosition(n.beat)+(taps()?'':' · '+writtenNote(n.midi));
      if (n.actual===undefined) text+=' — пропуск';
      else {
        text+=' — '+(n.error>0?'+' : '')+n.error+' мс'+(onTime(n) ? ' ✓' : n.error>0 ? ' позже' : ' раньше');
        if (!ignoreLength()) text+=' · '+(n.length==null ? 'клавиша не отпущена' :
          Math.round(n.length)+' из '+Math.round(n.beats*a.beatMs)+' мс'+(held(n) ? ' ✓' : ''));
      }
      row.textContent = text;
      list.append(row);
    }
    const detail = document.createElement('details');
    detail.innerHTML = '<summary>Разбор по долям</summary>';
    detail.append(list);
    if (a.extras.length) {
      const extra = document.createElement('p');
      extra.textContent = 'Лишние нажатия · '+a.extras.map(({midi,beat}) =>
        writtenNote(midi)+' ('+(beat<0 ? 'до начала' : notePosition(beat))+')').join(', ');
      detail.append(extra);
    }
    review.append(detail);
  } else if (mode()==='speed' && played.length===a.targets.length) {
    rows.push('время '+((performance.now()-a.origin)/1000).toFixed(2)+' с');
    rows.push('разброс атак '+Math.round(Math.max(...played.map(n=>n.actual))-Math.min(...played.map(n=>n.actual)))+' мс');
  }
  byId('summary').textContent = rows.join(' · ')+'.';
  const result = new URLSearchParams({
    work:exercise.work || byId('mode').selectedOptions[0].textContent+(exercise.title ? ' · '+exercise.title : ''),
    notes:byId('summary').textContent
  });
  if (a.isTimed) result.set('bpm',Math.round(60000/a.beatMs));
  coachAttempt(a,played,result);
  if(mode()==='drill') result.set('resume','training.html?'+drillQuery(drillMaterial,numeric('tempo'))+'&pace='+field('pace')+'#trainer');
  const metrics=JSON.parse(result.get('skills'));
  completeTake(a,result.get('work'),metrics);
  byId('diary-link').href = 'session.html?'+result+'#diary';
  if (hiddenTask() || transposeTest()) drawTask(true);
  if(mode()!=='pedal') showPerformance(a,metrics);
  message(played.length===a.targets.length && !a.errors ? 'Все ноты найдены. Проверь результат ниже.' : 'Попытка завершена. Повтори или выбери новое задание.');
}

// Pointer capture allows the finger to leave a key before release.
const pressed = new Map();
function press(midi,id) {
  if (pressed.has(id)) return;
  const v = ['velocity','balance'].includes(mode()) ? +byId('force').value : 72;
  const entry = {note:midi};
  pressed.set(id,entry);
  down(midi,v,id);
  playHeldKey(entry,v,()=>pressed.get(id)===entry);
}
function release(id) {
  if (!pressed.has(id)) return;
  const entry = pressed.get(id);
  entry.stop?.();
  up(entry.note,id);
  pressed.delete(id);
}
const keyMap = keyboardView('trainer-keys',21,108,()=>{});
function bindKey(key,midi) {
  key.addEventListener('pointerdown',e=>{
    if (e.button!==0) return;
    key.setPointerCapture(e.pointerId);
    press(midi,e.pointerId);
  });
  for (const type of ['lostpointercapture','pointerup','pointercancel']) key.addEventListener(type,e=>release(e.pointerId));
  key.addEventListener('click',e=>{
    if (!e.detail) { press(midi,key); release(key); }
  });
}
keyMap.forEach(bindKey);
bindKey(byId('tap'),60);
const codes = 'ZXCVBNMASDFGHJK';
document.addEventListener('keydown',e=>{
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector('dialog[open]') ||
    e.target.matches('input,textarea,select')) return;
  const index = codes.indexOf(e.code.slice(3));
  if (!e.code.startsWith('Key') || index<0) return;
  press(index<7 ? pitchSet[index]-12 : pitchSet[index-7],e.code);
});
document.addEventListener('keyup',e=>release(e.code));
window.addEventListener('blur',()=>[...pressed.keys()].forEach(release));
window.addEventListener('pagehide',()=>{if(attempt) finishAttempt();});
function pedalEvent(pressed) {
  byId('pedal-key').setAttribute('aria-pressed',String(pressed));
  if(attempt && mode()==='pedal') {
    const at=(performance.now()-attempt.origin)/attempt.beatMs;
    if(at>=0 && pressed!==(attempt.pedal.at(-1)?.pressed || false)) attempt.pedal.push({at,pressed});
  }
}
listen('pedal-key',button=>pedalEvent(button.getAttribute('aria-pressed')!=='true'));
setupMidi(down,up,()=>{},pedalEvent);

function chooseMode() {
  const value = location.hash.slice(1);
  const found = [...byId('mode').options].some(o=>o.value===value);
  if (exercise && !found) return;
  if (attempt) finishAttempt();
  if (found) byId('mode').value=value;
  newTask();
  if(found) byId('trainer').scrollIntoView();
}
initStudy();
chooseMode();
window.addEventListener('hashchange',chooseMode);

function ratio() {return [[3,2],[2,3],[4,3],[3,4]][byId('ratio').selectedIndex];}
function polyGrid() {
  stopPreview(byId('poly-play'));
  byId('poly-play').disabled = !!attempt || (!byId('right').checked && !byId('left').checked);
  const [a,b] = ratio();
  const grid = byId('poly-grid');
  grid.style.setProperty('--steps',a*b);
  grid.replaceChildren();
  const indices = count=>Array.from({length:count},(_,i)=>1+i*a*b/count).join(', ');
  const info = 'Правая на шагах '+indices(a)+'. Левая на шагах '+indices(b)+'.';
  grid.setAttribute('aria-label',info);
  byId('poly-hint').textContent=info;
  for (const n of [0,a,b]) {
    const label = document.createElement('b');
    label.textContent = n===0 ? 'Шаг' : n===a ? 'Пр.' : 'Лев.';
    grid.append(label);
    for(let i=0;i<a*b;i++) {
      const cell = document.createElement('span');
      cell.dataset.step=i;
      cell.textContent = n ? (i%(a*b/n) ? '·':'●') : i+1;
      grid.append(cell);
    }
  }
}
['ratio','right','left','poly-tempo'].forEach(id=>listen(id,polyGrid,'change'));
polyGrid();
listen('poly-play',button=>{
  const [a,b] = ratio();
  const step = 60/numeric('poly-tempo',36);
  const cells = byId('poly-grid').querySelectorAll('span');
  togglePreview(button,step*8,(t,out)=>{
    for (const [id,n,m] of [['right',a,72],['left',b,48]]) {
      if (!byId(id).checked) continue;
      for(let i=0;i<8*n;i++) tone(m,t+i*step/n,.12,out,.115);
    }
    const paint = i=>cells.forEach(cell=>cell.classList.toggle('now',+cell.dataset.step===i));
    followSound(t,step*8,s=>paint(Math.floor(s*a*b/step)%(a*b)),()=>paint(-1));
  });
});
