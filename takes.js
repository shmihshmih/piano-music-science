'use strict';

const ignoreLength=()=>['pulse','echo'].includes(mode()) || rhythmOnly();
const barAt=beat=>exercise.measures.findLast(m=>m.beat<=beat) || exercise.measures[0];
function notePosition(beat) {
  const bar=barAt(beat);
  return bar.label+' · четверть '+Number((1+beat-bar.beat).toFixed(2));
}

function coachAttempt(a,played,result) {
  const coach=byId('coach');
  const metrics={};
  const problems=[];
  const tolerance=Math.min(120,a.beatMs*.15);
  const mark=(key,count,total)=>{if(total) metrics[key]=Math.round(100*count/total);};
  if (!taps()) mark('notes',played.length,a.targets.length+a.errors);
  else mark('pattern',played.length,a.targets.length+a.errors);
  if (mode()==='ear' || mode()==='memory') mark('ear',played.length,a.targets.length+a.errors);
  if (mode()==='velocity') mark('touch',played.length,a.targets.length+a.errors);
  const together=[];
  let timely=0, sustained=0;
  for (const n of a.targets) {
    if (n.actual===undefined) {
      problems.push([n.beat,taps() ? 'пропущен удар' : 'пропущена нота '+midiLabel(n.midi)]);
      continue;
    }
    if (!a.isTimed) continue;
    if (Math.abs(n.error)<=tolerance) timely++;
    else problems.push([n.beat,n.error>0?'вступление запаздывает':'вступление слишком рано']);
    if (!ignoreLength()) {
      if (n.length!=null && Math.abs(n.length/(n.beats*a.beatMs)-1)<=.3) sustained++;
      else problems.push([n.beat,n.length<n.beats*a.beatMs?'звук обрывается раньше времени':'отпусти клавишу вовремя']);
    }
  }
  for(const extra of a.extras) problems.push([Math.max(0,extra.beat),'лишнее нажатие '+midiLabel(extra.midi)]);
  if(a.isTimed) {
    mark('timing',timely,a.targets.length);
    if (!ignoreLength()) mark('length',sustained,a.targets.length);
    for(const beat of new Set(a.targets.map(n=>n.beat))) {
      const group=a.targets.filter(n=>n.beat===beat);
      if (taps() || new Set(group.map(n=>n.hand)).size<2) continue;
      const times=group.map(n=>n.actual);
      const synced=Math.max(...times)-Math.min(...times)<=80;
      together.push(synced);
      if (!synced && times.every(Number.isFinite)) problems.push([beat,'попробуй взять обе партии одновременно']);
    }
    mark('sync',together.filter(Boolean).length,together.length);
  }
  if(mode()==='balance') {
    let count=0;
    exercise.labels.forEach((side,i)=>{
      const [right,left]=a.targets.filter(n=>n.beat===i);
      if ((right.velocity-left.velocity)*(side==='П'?1:-1)>=15) count++;
      else problems.push([i,side==='П'?'выдели правую руку':'выдели левую руку']);
    });
    mark('touch',count,exercise.labels.length);
  }
  if(mode()==='pedal') {
    const expected=[[0,true],[2,false],[2,true],[4,false],[4,true],[6,false],[6,true],[8,false]];
    let count=0;
    const pending=a.pedal.slice();
    for(const [beat,pressed] of expected) {
      const i=pending.findIndex(e=>e.pressed===pressed && e.at>=beat && e.at<=beat+.5);
      if (i<0) problems.push([beat,pressed?'нажми педаль сразу после аккорда':'отпусти педаль при смене гармонии или в конце']);
      else {pending.splice(i,1);count++;}
    }
    mark('pedal',count,expected.length+pending.length);
    for(const e of pending) problems.push([e.at,'лишняя смена педали']);
  }
  const grid=document.createElement('div');
  grid.className='metric-row';
  const names={notes:'Ноты',timing:'Вовремя',length:'Длительности',sync:'Руки вместе',touch:'Динамика',pedal:'Педаль',ear:'Слух',pattern:'Рисунок'};
  for(const [key,value] of Object.entries(metrics)) {
    const el=document.createElement('div');
    el.innerHTML='<strong>'+value+'%</strong>'+names[key];
    grid.append(el);
  }
  const counts=new Map();
  problems.sort((x,y)=>x[0]-y[0]).forEach(([beat,issue])=>{
    const bar=barAt(beat);
    if(!counts.has(bar)) counts.set(bar,[]);
    counts.get(bar).push([beat,issue]);
  });
  const worst=[...counts].sort((a,b)=>b[1].length-a[1].length)[0];
  const advice=document.createElement('p');
  advice.className='exercise';
  let text='Получилось. Попробуй без подсказок или перейди к следующей фразе.';
  const nextTempo=Math.max(40,Math.min(140,Math.round(60000/a.beatMs)+(worst?-6:4)));
  if(worst) {
    const [beat,issue]=worst[1][0];
    text=notePosition(beat)+' — '+issue+'. '+(a.isTimed?'Попробуй ещё раз при ♩ = '+nextTempo+'.':'Повтори медленно и проверь позицию рук.');
  }
  if(mode()==='pedal') text+=' Смены в четвертях от начала — '+(a.pedal.map(e=>(e.pressed?'↓':'↑')+e.at.toFixed(2)).join(' ') || 'нет')+'.';
  advice.textContent=text;
  coach.replaceChildren(grid,advice);
  const section=studying() ? [exercise.range,byId('hands').selectedOptions[0].textContent,byId('view').selectedOptions[0].textContent,
    byId('shift').selectedOptions[0].textContent].join(' · ')+'. ' : '';
  result.set('notes',section+result.get('notes')+' '+text);
  result.set('skills',JSON.stringify(metrics));
  result.set('task',mode());
  if (studying()) {
    let first=worst ? worst[0].index : +field('from-bar');
    let end=worst ? first : +field('to-bar');
    // Include a neighbouring entry if the only mistake was playing over a rest.
    if(worst && !a.targets.some(n=>barAt(n.beat)===worst[0])) {
      const nearest=a.targets.map(n=>barAt(n.beat).index).sort((a,b)=>Math.abs(a-first)-Math.abs(b-first))[0];
      end=Math.max(first,nearest);
      first=Math.min(first,nearest);
    }
    result.set('resume',studyLink(first,end,nextTempo));
    const retry=document.createElement('button');
    retry.className='button primary';
    retry.textContent=worst ? 'Отработать · '+worst[0].label+(first!==end?' с соседними нотами':'') : 'Повторить фразу';
    retry.onclick=()=>{
      byId('tempo').value=nextTempo;
      if (a.isTimed) byId('loop').checked=true;
      setRange(first,end);
      byId('study-panel').scrollIntoView();
    };
    coach.append(retry);
  }
}

const takeKey='klavir-performances-v1';
let takes=[];
let latest;
const ringing=new Map();
function finishRecordedNote(source) {
  const n=ringing.get(source);
  if(!n) return;
  n.note.d=Math.max(50,Math.round(performance.now()-n.start));
  ringing.delete(source);
}
try {
  const stored=JSON.parse(localStorage.getItem(takeKey));
  if(Array.isArray(stored)) takes=stored.filter(t=>t && Array.isArray(t.notes) && t.notes.length).slice(0,20);
} catch {}
function resetTake() {
  latest=null;
  ringing.clear();
  byId('take-actions').hidden=true;
  byId('take-status').textContent='';
}
function completeTake(a,name) {
  if(!a.record.length) return;
  const start=a.record[0].at;
  const notes=a.record.map(n=>({m:n.midi,v:n.velocity,t:Math.round(n.at-start),
    d:Math.max(50,Math.round(n.length ?? Math.max(180,performance.now()-a.origin-n.at)))}));
  if(!a.isTimed) for (const [source,n] of a.held) {
    ringing.set(source,{note:notes[a.record.indexOf(n)],start:a.origin+n.at});
  }
  latest={name:name+(exercise.range?' · '+exercise.range:''),notes,date:new Date().toLocaleString('ru-RU'),bpm:Math.round(60000/a.beatMs)};
  byId('take-actions').hidden=false;
  byId('save-take').disabled=false;
}
function replay(button,take) {
  const seconds=take.notes.reduce((end,n)=>Math.max(end,(n.t+n.d)/1000),0);
  togglePreview(button,seconds+.15,(time,out)=>{
    for(const n of take.notes) tone(n.m,time+n.t/1000,n.d/1000,out,.02+.12*n.v/127);
  });
}

// Standard MIDI file, single track, 480 ticks per quarter. Preserve timing between attacks.
function midiFile(take) {
  const tempo=Math.round(60000000/take.bpm);
  const tick=ms=>Math.round(ms*480000/tempo);
  const events=take.notes.flatMap(n=>[[tick(n.t),144,n.m,n.v],[tick(n.t+n.d),128,n.m,0]]);
  events.sort((a,b)=>a[0]-b[0] || a[1]-b[1]);
  const data=[0,255,81,3,tempo>>16,tempo>>8,tempo];
  let prev=0;
  for(const [at,status,note,v] of events) {
    let dt=at-prev;
    const bytes=[dt&127];
    while(dt>>=7) bytes.unshift(128|(dt&127));
    data.push(...bytes,status,note,v);
    prev=at;
  }
  data.push(0,255,47,0);
  const size=data.length;
  return new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,size>>>24,size>>>16,size>>>8,size,...data]);
}
function downloadTake(take) {
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([midiFile(take)],{type:'audio/midi'}));
  link.download='klavir.mid';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function displayTakes() {
  const list=byId('take-list');
  list.replaceChildren();
  if (!takes.length) list.textContent='После попытки нажми «Сохранить исполнение».';
  for(const t of takes) {
    const row=document.createElement('div');
    row.className='controls take-row';
    const title=document.createElement('span');
    title.textContent=t.name+' · '+t.date+' · '+t.notes.length+' нот';
    const play=document.createElement('button'), download=document.createElement('button');
    play.className=download.className='button';
    play.textContent='Слушать';
    download.textContent='MIDI';
    play.onclick=()=>replay(play,t);
    download.onclick=()=>downloadTake(t);
    row.append(title,play,download);
    list.append(row);
  }
}
listen('replay',button=>replay(button,latest));
listen('download-take',()=>downloadTake(latest));
listen('save-take',button=>{
  const updated=[latest,...takes].slice(0,20);
  try {localStorage.setItem(takeKey,JSON.stringify(updated));}
  catch {byId('take-status').textContent='Хранилище недоступно. Скачай MIDI на устройство.';return;}
  takes=updated;
  button.disabled=true;
  byId('take-status').textContent='Исполнение добавлено в «Мои записи».';
  displayTakes();
});
displayTakes();
