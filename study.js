'use strict';

// The study copy strips ornaments. Each bar keeps its original voices for drawing,
// while a single list of attacks drives playback, grading and the practice loop.
const repertoire = bookCatalog.flatMap(([url,name,section])=>{
  const id = url.split('#')[1];
  return Object.hasOwn(studyScores,id) ? [{id,name,section,url}] : [];
});
const studyQuery = new URLSearchParams(location.search);
const field = id=>byId(id).value;
const studying = ()=>mode()==='study';
const rhythmOnly = ()=>studying() && field('view')==='clap';
let piecePlan;

function loadPiece(id,part=0) {
  const source = studyScores[id][part];
  const signs = Number(source.keySigns || 0);
  let lines, bars;
  if (source.chart) {
    const parts = songScores[id.slice(5)]?.parts;
    const plan = parts ? makeSongPlan({...source,tune:parts.map(p=>p[2]).join(' ')},parts.map(p=>p[1]).join(' | '))
      : makeSongPlan(source,source.chart);
    lines = [plan.tune,plan.bass];
    bars = plan.bars;
  } else {
    lines = [source.score,source.bass,source.scoreInner,source.bassInner].map(s=>s && parseVoice(s));
    const meter = source.meter || '4/4';
    const pulse = practicePulse(meter);
    let at = 0, number = 0;
    bars = lines[0].filter(n=>n.bar).map(n=>{
      const length = n.beat-at;
      const pickup = !at && length<pulse.count*pulse.quarters;
      const bar = {beat:at,length,meter,pickup,number:pickup ? 0 : ++number};
      at = n.beat;
      return bar;
    });
  }
  bars = bars.map((bar,i)=>({...bar,index:i,label:bar.pickup ? 'Затакт '+(i+1) : 'Такт '+bar.number}));
  return {source,lines,bars,signs};
}

function movePitch(head,shift) {
  if (!shift) return head;
  const step = head.octave*7+letters.indexOf(head.pitch[0])+Math.sign(shift)*3;
  const letter = letters[step%7], octave = Math.floor(step/7);
  const delta = midiNumber(head)+shift-midiOf(letter,octave);
  return {pitch:letter+['bb','b','','#','##'][delta+2],octave};
}

function studyTask(shift=+field('shift')) {
  const {source,lines,signs} = piecePlan;
  const bars = piecePlan.bars.slice(+field('from-bar'),+field('to-bar')+1);
  const offset = bars[0].beat;
  const beats = bars.at(-1).beat+bars.at(-1).length-offset;
  const notes = lines.map(line=>line?.filter(n=>n.bar ? n.beat>offset && n.beat<=offset+beats :
    n.beat>=offset && n.beat<offset+beats).map(n=>{
    const item = {...n,beat:n.beat-offset};
    delete item.ornament;
    if (n.pitch && shift) {
      Object.assign(item,movePitch(n,shift));
      delete item.finger;
      if (n.chord) item.chord = n.chord.map(h=>movePitch(h,shift));
    }
    return item;
  }));
  const measures = bars.map(bar=>({...bar,beat:bar.beat-offset}));
  const attacks = [];
  notes.forEach((line,i)=>{
    const voice = line?.filter(n=>!n.bar);
    voice?.forEach((n,j)=>{
      if (!n.pitch) return;
      const matches = head=>h=>midiNumber(h)===midiNumber(head);
      for (const head of noteHeads(n)) {
        if (tiedHeads(voice[j-1],n).some(matches(head))) continue;
        let end = j;
        while (tiedHeads(voice[end],voice[end+1]).some(matches(head))) end++;
        const last = voice[end];
        const length = last.beat-n.beat+duration[last.value]*(last.staccato ? .5 : 1);
        attacks.push({beat:n.beat,beats:length,midi:midiNumber(head),hand:i%2 ? 'left' : 'right'});
      }
    });
  });
  attacks.sort((a,b)=>a.beat-b.beat);
  const hand = field('hands');
  const selected = attacks.filter(n=>hand==='both' || hand===n.hand);
  const distinct=new Map();
  for (const n of selected) {
    const key=rhythmOnly() ? n.beat : n.beat+':'+n.midi;
    if(!distinct.has(key) || distinct.get(key).beats<n.beats) distinct.set(key,n);
  }
  const events=[...distinct.values()];
  const work = repertoire.find(r=>r.id===field('work-select'));
  const partName = studyScores[work.id].length>1 ? ' · '+byId('player').selectedOptions[0].textContent : '';
  return {events,attacks,notes,measures,beats,source,signs:signs-Math.sign(shift),
    work:work.name+partName,range:bars[0].label+(bars.length>1 ? ' — '+bars.at(-1).label.toLowerCase() : '')};
}

function studyLink(from=+field('from-bar'),to=+field('to-bar'),tempo=numeric('tempo')) {
  const params = new URLSearchParams({study:field('work-select'),part:field('player'),from,to,
    hands:field('hands'),shift:field('shift'),view:field('view'),pace:field('pace'),tempo,
    transpose:Number(byId('transpose-test').checked),partner:Number(byId('partner').checked)});
  return 'training.html?'+params+'#trainer';
}

function selectWork() {
  const parts = studyScores[field('work-select')];
  options('player',parts.length>1 ? ['Primo','Secondo'] : ['Основная']);
  byId('player').parentElement.hidden = parts.length===1;
  byId('lesson-back').href = repertoire.find(item=>item.id===field('work-select')).url;
  selectPart();
}
function selectPart() {
  piecePlan = loadPiece(field('work-select'),+field('player'));
  for (const id of ['from-bar','to-bar']) options(id,piecePlan.bars.map(b=>b.label));
  byId('to-bar').value=Math.min(3,piecePlan.bars.length-1);
  const solo = !piecePlan.lines[1];
  byId('hands').value = solo ? 'right' : 'both';
  byId('hands').parentElement.hidden = solo;
  byId('hands').querySelectorAll('option').forEach(o=>o.disabled=solo && o.value!=='right');
  byId('shift').value='0';
  byId('transpose-test').checked=false;
}
const collections=new Map();
function difficultyOf(lines,beats,bpm=60) {
  const starts=[new Set(),new Set()];
  let leaps=0,count=0,short=4,chords=0;
  lines.forEach((line,i)=>{
    let previous;
    for (const note of line || []) {
      if(!note.pitch) continue;
      const midi=midiNumber(note);
      if(previous!=null && Math.abs(midi-previous)>=10) leaps++;
      previous=midi;
      short=Math.min(short,duration[note.value]);
      const size=noteHeads(note).length;
      if(size>1) chords++;
      count+=size;
      starts[i%2].add(note.beat);
    }
  });
  const dual=starts.every(s=>s.size);
  const independent=dual && starts.some((s,i)=>[...s].some(at=>!starts[1-i].has(at)));
  const density=count*bpm/(60*beats);
  const points=Number(dual)+Number(independent)+Math.min(2,leaps)+Number(chords>0)+
    Number(short<1)+Number(short<.5)+Number(density>=2)+Number(density>=4);
  const grade=Math.min(5,1+Math.floor(points/2));
  return {grade,text:'Сложность '+grade+'/5 · скачков '+leaps+' · '+(independent?'разный ритм рук':dual?'руки вместе':'одна партия')+
    ' · созвучий '+chords+' · '+density.toFixed(1)+' звука/с при ♩ = '+bpm};
}
function showDifficulty() {
  if(!studying()) return;
  const hand=field('hands');
  const lines=exercise.notes.filter((line,i)=>hand==='both'||(i%2?'left':'right')===hand);
  byId('difficulty-report').textContent=rhythmOnly()?'В режиме хлопков оценивается только ритм.':
    difficultyOf(lines,exercise.beats,numeric('tempo')).text;
}
listen('tempo',showDifficulty,'change');
function selectShelf() {
  options('work-select',collections.get(field('shelf')).map(r=>[r.id,r.name]));
  selectWork();
}
function initStudy() {
  byId('study-panel').open=!matchMedia('(max-width:580px)').matches;
  const first = repertoire.find(r=>r.id===studyQuery.get('study')) || repertoire.find(r=>r.id==='arr-joy');
  for (const r of repertoire) {
    const plans=studyScores[r.id].map((_,i)=>loadPiece(r.id,i));
    const notes=plans.flatMap(p=>p.lines.filter(Boolean).flat()).filter(n=>n.pitch);
    const smallest=Math.min(...notes.map(n=>duration[n.value]));
    const tags=[r.section,smallest>=1?'Ритм · от четвертей':smallest>=.5?'Ритм · до восьмых':'Ритм · мелкие длительности'];
    const grade=Math.max(...plans.map(p=>difficultyOf(p.lines,p.lines[0].at(-1).beat).grade));
    tags.push('Сложность '+grade+'/5');
    if(notes.some(n=>n.tie)) tags.push('Лиги');
    if(notes.some(n=>n.chord)) tags.push('Созвучия');
    if(notes.some(n=>n.value==='te')) tags.push('Триоли');
    if(plans[0].bars.some(b=>b.pickup)) tags.push('С затактом');
    if(plans.length>1) tags.push('В четыре руки');
    for (const tag of tags) {
      if(!collections.has(tag)) collections.set(tag,[]);
      collections.get(tag).push(r);
    }
  }
  const sections=new Set(repertoire.map(r=>r.section));
  options('shelf',[...collections].sort(([a],[b])=>Number(sections.has(b))-Number(sections.has(a)))
    .map(([s,items])=>[s,s+' · '+items.length]));
  byId('shelf').value=first.section;
  selectShelf();
  byId('work-select').value=first.id;
  selectWork();
  if (first.id===studyQuery.get('study')) {
    for (const [id,key] of [['player','part'],['from-bar','from'],['to-bar','to'],['hands','hands'],['view','view'],['shift','shift'],['pace','pace']]) {
      const value=studyQuery.get(key);
      if ([...byId(id).options].some(o=>!o.disabled && o.value===value)) byId(id).value=value;
      if (id==='player') selectPart();
    }
    if (+field('from-bar')>+field('to-bar')) byId('to-bar').value=field('from-bar');
    byId('transpose-test').checked=studyQuery.get('transpose')==='1';
    byId('partner').checked=studyQuery.get('partner')!=='0';
    const bpm = Number(studyQuery.get('tempo'));
    if (bpm>=40 && bpm<=140) byId('tempo').value=bpm;
    byId('mode').value='study';
  }
  for(const id of ['work-select','player','shelf','from-bar','to-bar','hands','view','shift','transpose-test']) {
    listen(id,()=>{
      if(id==='shelf') selectShelf();
      if(id==='work-select') selectWork();
      if(id==='player') selectPart();
      if (+field('from-bar')>+field('to-bar')) byId(id==='from-bar'?'to-bar':'from-bar').value=field(id);
      newTask();
    },'change');
  }
  listen('whole',()=>setRange(0,piecePlan.bars.length-1));
  listen('random-bar',()=>{
    const chosen=pick(piecePlan.bars.filter(bar=>!bar.pickup));
    setRange(chosen.index,chosen.index);
  });
  listen('isolate',button=>playStudy(button,true));
}
function setRange(first,last) {
  byId('from-bar').value=first;
  byId('to-bar').value=last;
  newTask();
}

function studyAudio(notes,time,beat,out) {
  for (const n of notes) tone(n.midi,time+n.beat*beat,n.beats*beat*.9,out,n.hand==='right'?.09:.062);
}
function playStudy(button,solo) {
  const beat=60/numeric('tempo');
  togglePreview(button,beat*exercise.beats,(time,out)=>{
    studyAudio(solo ? exercise.events : exercise.attacks,time,beat,out);
    followSound(time,exercise.beats*beat,s=>markBar(s/beat),()=>markBar(-1));
  });
}

function markBar(beat) {
  if (!studying() && mode()!=='drill') return;
  const current=exercise.measures.findLastIndex(b=>b.beat<=beat);
  const children=byId('example').children;
  for (let i=0;i<children.length;i++) {
    const bar=children[i];
    bar.classList.toggle('now',current===i);
    bar.classList.toggle('covered',studying() && !!attempt && (field('view')==='blind' || (field('view')==='fade' && i<=current)));
  }
  if (current>=0 && children[current]) {
    const box=byId('example'), bar=children[current];
    if (bar.offsetTop<box.scrollTop || bar.offsetTop+bar.offsetHeight>box.scrollTop+box.clientHeight)
      box.scrollTop=bar.offsetTop;
  }
}
function transposeTest() {
  return studying() && +field('shift')!==0 && byId('transpose-test').checked && !rhythmOnly();
}
function drawStudy(container,reveal=false) {
  showDifficulty();
  const {source,notes,measures,signs}=transposeTest() && !reveal ? studyTask(0) : exercise;
  const hand=field('hands');
  byId('transpose-test').parentElement.hidden=!+field('shift') || rhythmOnly();
  byId('study-title').textContent=[exercise.work,exercise.range,byId('hands').selectedOptions[0].textContent,
    +field('shift') && byId('shift').selectedOptions[0].textContent,'Настройки'].filter(Boolean).join(' · ');
  const playing=exercise.events.length>0;
  byId('start').disabled=!playing;
  byId('isolate').disabled=!playing;
  byId('partner').parentElement.hidden=hand==='both' || !piecePlan.lines[1] || !timed() || rhythmOnly();
  byId('loop').parentElement.hidden=!timed();
  byId('study-detail').textContent=playing ? 'Показаны все голоса примера. Проверка — '+byId('hands').selectedOptions[0].textContent.toLowerCase()+
    '. '+exercise.range+'. Украшения опущены. '+(field('shift')!=='0' ? 'При переносе подбери пальцы заново. ' : '')+
    (field('view')==='fade' ? 'Запомни такт заранее. При вступлении его ноты исчезнут.' :
      field('view')==='blind' ? 'Запомни фразу. После старта ноты скроются.' :
      rhythmOnly() ? 'Выстучи начала звуков одной клавишей. Аккорд — один удар.' : 'Сначала спой мелодию и прохлопай ритм.') :
      'В выбранной партии здесь пауза. Добавь соседний такт или смени руку.';
  if(transposeTest()) byId('guide').textContent=reveal?'Теперь показаны перенесённые ноты. При следующем старте вернётся оригинал.':
    'На стане оригинал. Играй '+byId('shift').selectedOptions[0].textContent.toLowerCase()+'. Слушать пример можно в новой тональности.';
  for (const bar of measures) {
    const block=document.createElement('div');
    const label=document.createElement('strong');
    label.textContent=bar.label+(bar.names && !+field('shift') ? ' · '+bar.names.join(' → ') : '');
    const canvas=document.createElement('canvas');
    const lines=notes.map(line=>line?.filter(n=>n.bar ? n.beat===bar.beat+bar.length :
      n.beat>=bar.beat && n.beat<bar.beat+bar.length).map(n=>({...n,beat:n.beat-bar.beat})));
    lines.forEach((line,i)=>{
      if(!line) return;
      const previous=notes[i].findLast(n=>!n.bar && n.beat<bar.beat);
      if(tiedHeads(previous,line[0]).length) line[0].tieIn=true;
      if(line.at(-2)?.tie && bar!==measures.at(-1)) line.at(-2).tieOut=true;
    });
    const write=line=>line?.map(n=>n.bar ? '|' : (n.pitch ? noteHeads(n).map(h=>h.pitch+h.octave).join('+') : 'R')+'/'+n.value+(n.tie?'~':n.staccato?'!':'')).join(' ');
    canvas.width=Math.max(370,135+12*Math.abs(signs)+Math.max(...lines.map(l=>l?.length||0))*32);
    canvas.height=lines[2]||lines[3] ? 255 : lines[1] ? 222 : 130;
    if(bar!==measures.at(-1)) canvas.dataset.continues='';
    canvas.dataset.keySigns=signs;
    canvas.dataset.song='1';
    canvas.dataset.beatOffset=bar.beat;
    if (source.bassClef) canvas.dataset.bassClef=source.bassClef;
    if (lines[2]) canvas.dataset.scoreInner=write(lines[2]);
    if (lines[3]) canvas.dataset.bassInner=write(lines[3]);
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',bar.meter+' · '+lines.filter(Boolean).map(write).join(' · '));
    drawScore(canvas,lines[0],bar.meter,lines[1],source.clef);
    block.append(label,canvas);
    container.append(block);
  }
  container.scrollTop=0;
}
