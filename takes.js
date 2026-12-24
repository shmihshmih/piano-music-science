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
  if(worst) {
    const issue=worst[1][0][1];
    const drills=[
      [/педал/,'Сыграй два аккорда. Удерживая второй пальцами, отпусти педаль и нажми снова. Сравни чистоту басов.','school.html#pedals'],
      [/выдели/,'Сыграй мелодию отдельно. Добавь вторую руку почти беззвучно, затем доведи её до тихого сопровождения.','training.html#balance'],
      [/одновременно/,'Оставь только места встречи рук. Трижды возьми эти пары на первую долю, затем верни промежуточные ноты.','training.html#both'],
      [/раньше времени|отпусти клавишу/,'Считай восьмые вслух. Отдельно назови момент снятия звука, затем сыграй ноту до этого момента.','course.html#lesson-4'],
      [/запаздывает|рано|удар/,'Простучи ритм на одной клавише. Повтори его без метронома, затем проверь возвращение на первую долю.','training.html#pulse'],
      [/./,'Остановись за одну ноту до ошибки. Назови следующую клавишу и палец. Сыграй переход трижды, добавь ноту после него.','hands.html']
    ];
    const [,tip,url]=drills.find(([re])=>re.test(issue));
    const drill=document.createElement('p'), link=document.createElement('a');
    link.href=url;
    link.textContent='Упражнение →';
    drill.append(tip+' ',link);
    coach.append(drill);
  }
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
  byId('performance').replaceChildren();
  ringing.clear();
  byId('take-actions').hidden=true;
  byId('take-status').textContent='';
}
function completeTake(a,name,metrics) {
  if(!a.record.length) return;
  const start=a.record[0].at;
  const notes=a.record.map(n=>({m:n.midi,v:n.velocity,t:Math.round(n.at-start),
    d:Math.max(50,Math.round(n.length ?? Math.max(180,performance.now()-a.origin-n.at)))}));
  if(!a.isTimed) for (const [source,n] of a.held) {
    ringing.set(source,{note:notes[a.record.indexOf(n)],start:a.origin+n.at});
  }
  latest={name:name+(exercise.range?' · '+exercise.range+' · '+byId('hands').selectedOptions[0].textContent:''),notes,
    date:new Date().toLocaleString('ru-RU'),bpm:Math.round(60000/a.beatMs),metrics,timed:a.isTimed};
  byId('take-actions').hidden=false;
  byId('save-take').disabled=false;
}
function replay(button,take) {
  const seconds=take.notes.reduce((end,n)=>Math.max(end,(n.t+n.d)/1000),0);
  togglePreview(button,seconds+.15,(time,out)=>{
    for(const n of take.notes) tone(n.m,time+n.t/1000,n.d/1000,out,.02+.12*n.v/127);
  });
}

function downloadTake(take) {
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([midiFile(take)],{type:'audio/midi'}));
  link.download='klavir.mid';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
const archiveKey='klavir-pinned-v1';
let archive=[], versions=[];
try {
  const saved=JSON.parse(localStorage.getItem(archiveKey));
  if(Array.isArray(saved)) archive=saved.filter(t=>t && Array.isArray(t.notes) && t.notes.length);
} catch {}
const selectedTake=id=>versions[byId(id).selectedIndex];
function compareTakes() {
  const a=selectedTake('take-a'), b=selectedTake('take-b');
  if(!a||!b) return;
  const stats=t=>{
    const seconds=Math.max(...t.notes.map(n=>n.t+n.d))/1000;
    const average=Math.round(t.notes.reduce((s,n)=>s+n.v,0)/t.notes.length);
    return [t.notes.length+' нот',seconds.toFixed(1)+' с','средняя атака '+average,
      t.timed && t.bpm+' BPM', t.metrics?.notes!=null && 'ноты '+t.metrics.notes+'%',
      t.metrics?.timing!=null && 'вовремя '+t.metrics.timing+'%'].filter(Boolean).join(' · ');
  };
  byId('difference').textContent='A — '+stats(a)+'. Б — '+stats(b)+'. '+
    (a===b?'Выбери другую запись для сравнения.':a.name!==b.name?'Проверь, что сопоставляешь одну и ту же фразу и партию.':'Послушай переходы между фразами в обоих вариантах.');
  compareDynamics(a,b);
}
for(const suffix of ['a','b']) {
  listen('take-'+suffix,()=>{stopExample();compareTakes();},'change');
  listen('hear-'+suffix,b=>replay(b,selectedTake('take-'+suffix)));
}
function pinTake(t) {
  const next=archive.includes(t)?archive.filter(item=>item!==t):[t,...archive];
  try {localStorage.setItem(archiveKey,JSON.stringify(next));}
  catch {byId('take-status').textContent='Не удалось изменить архив. Скачай MIDI.';return;}
  archive=next;
  displayTakes();
}
function displayTakes() {
  const list=byId('take-list');
  list.replaceChildren();
  const pinned=new Set(archive.map(t=>JSON.stringify(t)));
  versions=[...archive,...takes.filter(t=>!pinned.has(JSON.stringify(t)))];
  byId('compare-takes').hidden=versions.length<2;
  if(versions.length>1) {
    for(const id of ['take-a','take-b']) options(id,versions.map(t=>t.date+' · '+t.name));
    byId('take-b').selectedIndex=1;
    compareTakes();
  }
  if (!versions.length) list.textContent='После попытки нажми «Сохранить исполнение».';
  for(const t of versions) {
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
    const pin=document.createElement('button');
    pin.className='button';
    pin.textContent=archive.includes(t)?'Открепить':'Закрепить';
    pin.onclick=()=>pinTake(t);
    row.append(title,play,download,pin);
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
