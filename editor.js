'use strict';

const draftKey='klavir-editor-v1';
const emptyScore=()=>({title:'Моя пьеса',bpm:80,meter:'4/4',bars:[[[],[]]]});
const editStatus=text=>byId('edit-status').textContent=text;
let score=emptyScore(), index=0, selected=-1, targets=[], learning=false;
const undo=[];
const hand=()=>+byId('side').value;
const lineAt=()=>score.bars[index][hand()];
const caption=n=>(n.p||'Пауза')+' · '+lengths[n.v]+(n.tie?' ⌒':'');
const token=n=>(n.p||'R')+'/'+n.v+(n.tie?'~':'');
const musicLine=(bar,h)=>padded(bar[h],score.meter).map(token).join(' ')+' |';
try {
  const saved=localStorage.getItem(draftKey);
  if(saved) score=checkedScore(JSON.parse(saved));
} catch { byId('file-status').textContent='Черновик недоступен. Сохрани свою работу в файл.'; }
options('length',Object.entries(lengths));
byId('length').value='q';
const keyboardKeys=keyboardView('editor-keys',21,108,m=>{
  withSound((t,out)=>tone(m,t,.32,out),false);
  press(m);
});
setupMidi(press,()=>{});
function centerKeys() {
  const el=byId('editor-keys').parentElement;
  el.scrollLeft=keyboardKeys.get(hand()?48:64).offsetLeft-el.clientWidth/2;
}
centerKeys();

function drawEvents() {
  const line=lineAt();
  const labels=[...line.map(caption),'+ В конец'];
  byId('events').replaceChildren(...labels.map((text,i)=>{
    const button=document.createElement('button');
    button.className='button';
    button.setAttribute('aria-pressed',i===(selected<0?line.length:selected));
    button.textContent=text;
    button.onclick=()=>{
      selected=i===line.length?-1:i;
      if(selected>=0) byId('length').value=line[i].v;
      drawEvents();
      byId('events').children[i].focus();
    };
    return button;
  }));
  byId('erase').disabled=selected<0;
  byId('tie').disabled=!line[selected]?.p;
  byId('undo').disabled=!undo.length;
  byId('drop-bar').disabled=score.bars.length===1;
  byId('add-bar').disabled=score.bars.length>=64;
  editStatus('Такт '+(index+1)+' · осталось четвертей — '+(meterLength[score.meter]-used(line))+
    (selected<0?'':' · замена знака '+(selected+1)));
}
function drawEditor() {
  stopExample();
  learning=false;
  targets=[];
  byId('learn').textContent='Разучить на клавиатуре';
  byId('title').value=score.title;
  byId('meter').value=score.meter;
  byId('bpm').value=score.bpm;
  options('bar',score.bars.map((_,i)=>String(i+1)));
  byId('bar').selectedIndex=index;
  byId('score-title').textContent=score.title+' · ♩ = '+score.bpm;
  byId('lines').replaceChildren(...score.bars.map((bar,i)=>{
    const block=document.createElement('figure');
    block.className='score score-wide'+(i===index?' chosen':'');
    const canvas=document.createElement('canvas');
    const parts=bar.map((_,h)=>{
      const part=parseVoice(musicLine(bar,h));
      const prev=score.bars[i-1]?.[h].at(-1);
      if(prev?.tie) part[0].tieIn=true;
      if(part.at(-2).tie) part.at(-2).tieOut=true;
      return part;
    });
    canvas.width=Math.max(360,120+Math.max(...parts.map(p=>p.length))*38);
    const steps=(part,clef)=>part.filter(n=>n.pitch).flatMap(noteHeads).map(n=>locationOnStaff(n,0,clef).step);
    const up=steps(parts[0],'treble'), low=steps(parts[1],'bass');
    const gap=Math.max(0,(-Math.min(-2,...up)+Math.max(10,...low)-12)*5);
    canvas.dataset.extraGap=gap;
    canvas.height=220+gap+Math.max(0,Math.max(0,...up)-10)*5+Math.max(0,-Math.min(0,...low))*5;
    canvas.dataset.keySigns='0';
    canvas.dataset.song='';
    if(i<score.bars.length-1) canvas.dataset.continues='';
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',musicLine(bar,0)+' / '+musicLine(bar,1));
    drawScore(canvas,parts[0],score.meter,parts[1]);
    const caption=document.createElement('figcaption');
    caption.textContent='Такт '+(i+1);
    block.append(caption,canvas);
    block.onclick=()=>{index=i;selected=-1;drawEditor();byId('notation-desk').scrollIntoView();};
    return block;
  }));
  drawEvents();
}
function save() {
  try {localStorage.setItem(draftKey,JSON.stringify(score));}
  catch {byId('file-status').textContent='Автосохранение недоступно. Скачай черновик.';}
}
function change(mutator,bar=index) {
  const next=structuredClone(score);
  mutator(next);
  try { checkedScore(next); }
  catch(e) {drawEditor();editStatus(e.message);return false;}
  undo.push({score,index});
  if(undo.length>80) undo.shift();
  score=next;
  index=bar;
  selected=-1;
  drawEditor();
  save();
  return true;
}
function insert(p) {
  const note={p,v:byId('length').value};
  if(p && byId('stack').checked && lineAt().length) {
    const at=selected<0?lineAt().length-1:selected;
    if(!lineAt()[at].p) return editStatus('Выбери ноту для аккорда.');
    if(!change(s=>s.bars[index][hand()][at].p+='+'+p)) return;
    selected=at;
    drawEvents();
    return;
  }
  const full=used(lineAt())===meterLength[score.meter] && selected<0;
  const next=full?index+1:index;
  if(full && (score.bars[next]?.[hand()].length || next>=64)) {
    editStatus('Такт заполнен. Выбери другой такт или ноту для замены.');
    return;
  }
  change(s=>{
    if(!s.bars[next]) s.bars.push([[],[]]);
    const line=s.bars[next][hand()];
    if(selected<0) line.push(note);
    else line[selected]=note;
  },next);
}
function press(m) {
  if(!keyboardKeys.has(m)) return editStatus('Доступен диапазон A0–C8.');
  const key=keyboardKeys.get(m);
  key.classList.add('lit');
  setTimeout(()=>key.classList.remove('lit'),250);
  if(learning) {
    if(!targets.length) return;
    if(!targets[0].delete(m)) return editStatus('Попробуй ещё раз. '+hint());
    if(!targets[0].size) targets.shift();
    editStatus(targets.length?hint():'Готово! Все ноты сыграны. Для редактирования нажми «Вернуться к вводу».');
    return;
  }
  const flat=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
  insert(byId('alter').selectedIndex?flat[m%12]+(Math.floor(m/12)-1):writtenNote(m));
}
listen('rest',()=>insert(null));
listen('stack',el=>{
  if(!el.checked) {selected=-1;drawEvents();}
},'change');
listen('erase',()=>change(s=>s.bars[index][hand()].splice(selected,1)));
listen('tie',()=>{
  const note=lineAt()[selected], h=hand();
  const next=lineAt()[selected+1] || (used(lineAt())===meterLength[score.meter] && score.bars[index+1]?.[h][0]);
  if(note.p!==next?.p) return editStatus('Сначала введи две одинаковые ноты подряд и выбери первую.');
  change(s=>s.bars[index][h][selected].tie=!note.tie);
});
listen('bar',el=>{index=el.selectedIndex;selected=-1;drawEditor();},'change');
listen('side',()=>{selected=-1;drawEditor();centerKeys();},'change');
listen('undo',()=>{
  ({score,index}=undo.pop());
  selected=-1;
  drawEditor();
  save();
});
listen('add-bar',()=>change(s=>s.bars.splice(index+1,0,[[],[]]),index+1));
listen('drop-bar',()=>change(s=>s.bars.splice(index,1),Math.max(0,index-1)));
listen('blank',()=>change(s=>Object.assign(s,emptyScore()),0));
listen('sample',()=>change(s=>Object.assign(s,emptyScore(),{title:'Первые шаги',bars:[
  [[{p:'C4',v:'q'},{p:'D4',v:'q'},{p:'E4',v:'h',tie:true}],[{p:'C3',v:'w'}]],
  [[{p:'E4',v:'q'},{p:'D4',v:'q'},{p:'C4',v:'h'}],[{p:'G3',v:'h'},{p:'C3',v:'h'}]]
]}),0));
for(const id of ['meter','bpm','title']) listen(id,el=>change(s=>s[id]=id==='bpm'?numeric(id,80):el.value),'change');
for(const id of ['parts','one']) listen(id,drawEditor,'change');

// Use the same timeline for sound, pitch checking and MIDI, including ties across bars.
function sequence(all=false) {
  const notes=[];
  const bars=!all && byId('one').checked?[score.bars[index]]:score.bars;
  for(const h of [0,1]) {
    const part=byId('parts').value;
    if(!all && part!=='both' && +part!==h) continue;
    let beat=0, held=null;
    for(const bar of bars) for(const n of padded(bar[h],score.meter)) {
      if(n.p) {
        if(held) held.forEach(note=>note.length+=duration[n.v]);
        else {
          held=n.p.split('+').map(p=>({beat,m:pitchNumber(p),length:duration[n.v],v:h?60:82}));
          notes.push(...held);
        }
      }
      if(!n.tie) held=null;
      beat+=duration[n.v];
    }
  }
  return notes.sort((a,b)=>a.beat-b.beat);
}
listen('hear',button=>{
  const notes=sequence(), beat=60/score.bpm;
  if(!notes.length) return byId('file-status').textContent='В выбранной партии нет нот.';
  togglePreview(button,beat*meterLength[score.meter]*(byId('one').checked?1:score.bars.length),(t,out)=>{
    for(const n of notes) tone(n.m,t+n.beat*beat,n.length*beat*.94,out,n.v/600);
    const blocks=byId('lines').children;
    followSound(t,beat*meterLength[score.meter]*score.bars.length,elapsed=>{
      const active=byId('one').checked?index:Math.floor(elapsed/beat/meterLength[score.meter]);
      for(let i=0;i<blocks.length;i++) blocks[i].classList.toggle('playing',active===i);
    },()=>{for(const block of blocks) block.classList.remove('playing');});
  });
});
function hint() {
  return 'Играй '+[...targets[0]].map(midiLabel).join(' + ')+'. Осталось групп — '+targets.length;
}
listen('learn',button=>{
  if(learning) return drawEditor();
  stopExample();
  const groups=new Map();
  for(const n of sequence()) {
    if(!groups.has(n.beat)) groups.set(n.beat,new Set());
    groups.get(n.beat).add(n.m);
  }
  targets=[...groups.values()];
  learning=!!targets.length;
  if(learning) button.textContent='Вернуться к вводу';
  editStatus(targets.length?hint():'Добавь ноты в выбранную партию.');
  byId('editor-keys').scrollIntoView({block:'center'});
});
function download(data,type,ext) {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type}));
  a.download='klavir.'+ext;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
listen('midi',()=>{
  const beat=60000/score.bpm;
  const notes=sequence(true).map(n=>({m:n.m,t:n.beat*beat,d:n.length*beat,v:n.v}));
  if(!notes.length) return byId('file-status').textContent='В пьесе пока нет нот.';
  download(midiFile({notes,bpm:score.bpm}),'audio/midi','mid');
});
listen('xml',()=>download(musicXml(score),'application/vnd.recordare.musicxml+xml','musicxml'));
listen('json',()=>download(JSON.stringify(score),'application/json','json'));
listen('import',async input=>{
  const file=input.files[0];
  if(!file) return;
  try {
    if(file.size>2000000) throw Error('Выбери файл до 2 МБ.');
    const text=await file.text();
    const data=file.name.toLowerCase().endsWith('.json')?checkedScore(JSON.parse(text)):readMusicXml(text);
    change(s=>Object.assign(s,data),0);
    byId('file-status').textContent='Открыто · '+score.title;
  } catch(e) {byId('file-status').textContent='Не удалось открыть. '+e.message;}
  input.value='';
},'change');
byId('sheet').classList.add('paper');
listen('print',()=>window.print());
window.addEventListener('beforeprint',()=>document.body.classList.add('print-focus'));
window.addEventListener('afterprint',()=>document.body.classList.remove('print-focus'));
drawEditor();
