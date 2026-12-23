'use strict';

const inputValue=id=>byId(id).value;
const element=(tag,content,className)=>{
  const el=document.createElement(tag);
  if(content) el.textContent=content;
  if(className) el.className=className;
  return el;
};
const songTitle=id=>bookCatalog.find(([url])=>url.endsWith('#song-'+id))[1];
let scoreBars=[], lesson=null, preset=null, previousControls;
const customBars=[
  ['C','E4','G4','A4','G4'],['Am','C5','B4','A4','R'],
  ['F','A4','G4','F4','E4'],['G7','D4','F4','D4','R']
].map(([chord,...notes],i)=>{
  const div=element('div',null,'controls compose-bar');
  const label=element('label','Такт '+(i+1));
  const select=element('select');
  for(const name of 'C Dm Em F G G7 Am Bdim Cmaj7 Dm7 Em7 Fmaj7 Am7 A7 D7 E7 Bb Fm'.split(' '))
    select.add(new Option(name.replace('b','♭'),name));
  select.value=chord;
  label.append(select);
  div.append(label);
  const fields=notes.map((value,j)=>{
    const field=element('select');
    field.setAttribute('aria-label','Такт '+(i+1)+', доля '+(j+1));
    field.add(new Option('Пауза','R'));
    for(let m=60;m<=79;m++) field.add(new Option(spelled(keyboard[m%12])+(m<72?4:5),writtenNote(m)));
    field.value=value;
    div.append(field);
    return field;
  });
  byId('own-bars').append(div);
  return {select,fields};
});

function arrangeConfig() {
  const source=inputValue('source');
  return {
    source, lesson,style:preset?.id, key:+inputValue('key'),harmony:inputValue('harmony'),
    right:lesson?'melody':inputValue('right'), pattern:lesson?.pattern||inputValue('pattern'),
    level:lesson?1:byId('level').selectedIndex,feel:inputValue('feel'),bpm:numeric('tempo',86),
    click:inputValue('click'),band:byId('band').selectedIndex,late:!!lesson?.late&&byId('late').checked,
    hands:inputValue('hands'),test:inputValue('test-hand'),
    own:source==='own'?customBars.map(b=>({chord:b.select.value,notes:b.fields.map(f=>f.value)})):null
  };
}

function barName(b) {return b.number?'Такт '+b.number:'Затакт';}
function drawArrangement(keepRange=false) {
  const cfg=arrangeConfig();
  const bars=arrangeBars(cfg);
  keepRange=keepRange && bars.length===scoreBars.length;
  if(!keepRange || playback?.checking) stopExample();
  scoreBars=bars;
  byId('editor').hidden=!!lesson;
  byId('lesson-guide').hidden=!lesson;
  byId('delay-field').hidden=!lesson?.late;
  byId('own-editor').hidden=cfg.source!=='own';
  const pattern=patterns.find(p=>p.id===cfg.pattern);
  const song=Object.hasOwn(songKeys,cfg.source);
  const title=lesson?lesson.name:byId('source').selectedOptions[0].textContent+' · '+(preset?.name||pattern.name);
  byId('piece-name').textContent=title+' · '+spelled(arrangeKeys[cfg.key])+' · '+pattern.meter+'/4';
  byId('tip').textContent=pattern.tip;
  byId('style-note').textContent=preset?.tip||'Выбери готовый стиль или настрой руки по отдельности. Стиль меняет темп, гармонию, рисунок, ритм и состав.';
  for(const btn of byId('presets').children) btn.setAttribute('aria-pressed',String(btn.dataset.id===preset?.id));
  const sourceNote=byId('source-note');
  sourceNote.replaceChildren();
  if(!lesson && song) {
    const link=element('a','Вернуться к песне в сборнике');
    link.href=chapterLink('song-'+cfg.source);
    sourceNote.append(link,' · Учебная аранжировка с новым басом по основным тонам аккордов. ');
    if(studyScores['song-'+cfg.source][0].meter==='2/4') sourceNote.append('Длительности увеличены вдвое. ');
  }
  if(pattern.meter===3) sourceNote.append('Для вальса последние две доли исходного такта сжаты до одной.');
  byId('result').textContent='';
  byId('saved').textContent='';
  if(!keepRange) {
    const choices=bars.map((bar,i)=>[i,bar.number||'Затакт']);
    options('from',choices);options('to',choices);
    byId('to').selectedIndex=bars.length-1;
  }
  const sheet=byId('sheet');
  const scroll=keepRange?sheet.scrollTop:0;
  sheet.replaceChildren(...bars.map((bar,i)=>{
    const cell=element('div');
    const label=[bar.part,barName(bar),bar.chords.map(c=>c.symbol).join('   ·   ')].filter(Boolean).join('   /   ');
    const choose=element('button',label);
    choose.setAttribute('aria-label',label+'. Выбрать только этот такт');
    const canvas=element('canvas');
    const density=Math.max(bar.left.length,bar.right.length);
    canvas.width=Math.max(410,136+Math.abs(arrangeSigns[cfg.key])*12+density*34);
    canvas.height=225;
    canvas.dataset.keySigns=arrangeSigns[cfg.key];
    canvas.dataset.song='1';
    if(i<bars.length-1) canvas.dataset.continues='';
    const describe=part=>part.filter(n=>!n.bar).map(n=>(n.pitch?noteHeads(n).map(h=>
      spelled(h.pitch)+h.octave+(h.finger?' ('+h.finger+')':'')).join('+'):'пауза')+' '+(durationNames[n.value]||n.value)).join(', ');
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label','Правая · '+describe(bar.right)+'. Левая · '+describe(bar.left));
    drawScore(canvas,bar.right,bar.meter+'/4',bar.left);
    cell.append(choose,canvas);
    cell.onclick=()=>{
      stopExample();
      byId('from').selectedIndex=byId('to').selectedIndex=i;
      showRange();
    };
    return cell;
  }));
  sheet.scrollTop=scroll;
  showRange();
  if(!playback) resetPlaying();
}
function showRange() {
  const from=+inputValue('from'),to=+inputValue('to');
  [...byId('sheet').children].forEach((el,i)=>{
    const active=i>=from&&i<=to;
    el.classList.toggle('outside',!active);
    el.firstChild.setAttribute('aria-pressed',String(active));
  });
  byId('position').textContent=from===to?barName(scoreBars[from]):'Выбрано тактов · '+
    scoreBars.slice(from,to+1).filter(b=>b.number).length+(scoreBars[from].number?'':' и затакт');
}
function setPattern(id) {
  preset=null;
  byId('pattern').value=id;
  byId('feel').value=patterns.find(p=>p.id===id).feel;
  drawArrangement(true);
}
function setStyle(style) {
  preset=style;
  byId('harmony').value=style.harmony;
  byId('pattern').value=style.pattern;
  byId('feel').value=patterns.find(p=>p.id===style.pattern).feel;
  byId('tempo').value=style.bpm;
  byId('band').selectedIndex=style.band;
  drawArrangement(true);
}
const savedFields=['key','tempo','band','feel','click','hands','test-hand','loops'];
function leaveLesson() {
  if(!lesson)return;
  lesson=null;
  savedFields.forEach((id,i)=>byId(id).value=previousControls[i]);
  drawArrangement();
}
function openLesson(item) {
  if(!lesson) previousControls=savedFields.map(inputValue);
  lesson=item;
  const number=arrangementLessons.indexOf(item);
  byId('previous').disabled=number===0;
  byId('next').disabled=number===arrangementLessons.length-1;
  byId('lesson-heading').textContent=(number+1)+' · '+item.name;
  byId('lesson-explain').textContent=item.explain;
  byId('lesson-task').textContent=item.task;
  byId('feel').value=item.feel||'swing';
  byId('tempo').value=84;
  byId('key').value=0;
  byId('click').value=item.click||'off';
  byId('late').checked=!!item.late;
  byId('band').selectedIndex=item.band||0;
  byId('hands').value='both';
  byId('test-hand').value=item.upper?'right':'left';
  byId('loops').value='1';
  drawArrangement();
  byId('arranger').scrollIntoView();
}
function buildLibrary() {
  options('source',[['example','Учебная фраза'],...Object.keys(songKeys).map(id=>[id,songTitle(id)]),['own','Своя мелодия · 4 такта']]);
  options('key',arrangeKeys.map(spelled));
  function launch(title,action) {
    const button=element('button',title,'button');
    button.onclick=()=>{
      leaveLesson();
      action();
      byId('arranger').scrollIntoView();
    };
    return button;
  }
  for(const style of arrangements) {
    const pill=element('button',style.name,'button');
    pill.dataset.id=style.id;
    pill.onclick=()=>setStyle(style);
    byId('presets').append(pill);
    const card=element('article');
    card.id='style-'+style.id;
    card.append(element('h3',style.name),element('p',style.tip),launch('Сыграть · '+style.bpm+' BPM',()=>{
      stopExample();
      byId('source').value='fir-tree';
      byId('key').value=0;
      byId('right').value='melody';
      byId('hands').value='both';
      byId('level').selectedIndex=1;
      byId('click').value='off';
      setStyle(style);
      selectAllBars();
    }));
    byId('versions-list').append(card);
  }
  for(const [group,rows] of accompaniment) {
    const optionsGroup=element('optgroup');
    optionsGroup.label=group;
    const container=element('div',null,'columns');
    for(const [id,name,,tip] of rows) {
      optionsGroup.append(new Option(name,id));
      const card=element('article');
      card.id='pattern-'+id;
      card.append(launch(name,()=>setPattern(id)),element('p',tip));
      container.append(card);
    }
    byId('pattern').append(optionsGroup);
    byId('pattern-list').append(element('h3',group),container);
  }
  for(const [id,group] of jazzCourse) {
    const link=element('a',group);
    link.href='#'+id;
    byId('lesson-nav').append(link);
    const heading=element('h3',group);
    heading.id=id;
    byId('course-list').append(heading);
    for(const item of arrangementLessons.filter(l=>l.group===group)) {
      const row=element('details');
      row.id='lesson-'+item.id;
      const button=element('button','Открыть ноты и сыграть','button');
      button.onclick=()=>openLesson(item);
      row.append(element('summary',item.name),element('p',item.explain),element('p',item.task,'exercise'),button);
      byId('course-list').append(row);
    }
  }
}

const arrangeKeyboard=keyboardView('arrange-keys',31,93,m=>{
  pressArrangeKey(m);
  withSound((t,out)=>tone(m,t,.32,out),false);
  setTimeout(()=>releaseArrangeKey(m),260);
});
function pressArrangeKey(m) {
  arrangeKeyboard.get(m)?.classList.add('pressed');
  if(!playback) byId('key-label').textContent=midiLabel(m);
  assessNote(m);
}
function releaseArrangeKey(m) {arrangeKeyboard.get(m)?.classList.remove('pressed');}
setupMidi(pressArrangeKey,releaseArrangeKey);
let currentMeasure,litKeys=[],lastDisplay;
function centerKeys(hits) {
  const rail=byId('arrange-keys').parentElement;
  if(rail.scrollWidth<=rail.clientWidth)return;
  const keys=hits.map(n=>arrangeKeyboard.get(n.m)).filter(Boolean);
  if(!keys.length)return;
  const low=Math.min(...keys.map(k=>k.offsetLeft));
  const high=Math.max(...keys.map(k=>k.offsetLeft+k.offsetWidth));
  rail.scrollLeft=(low+high-rail.clientWidth)/2;
}
function resetLights() {
  for(const key of litKeys) {
    key.classList.remove('bass','lit');
    delete key.dataset.finger;
  }
  litKeys=[];
}
function resetPlaying() {
  resetLights();
  currentMeasure=null;
  lastDisplay=null;
  byId('sheet').querySelector('.now')?.classList.remove('now');
  byId('key-label').textContent='Левая рука выделена золотым, правая зелёным.';
  showRange();
}
function showPlaying(measure,elapsed) {
  const {visible,index,bar,settings,round}=measure;
  const sheet=byId('sheet');
  const cell=sheet.children[index];
  if(currentMeasure!==cell) {
    currentMeasure?.classList.remove('now');
    currentMeasure=cell;
    cell.classList.add('now');
    centerKeys(visible);
    if(cell.offsetTop<sheet.scrollTop || cell.offsetTop+cell.offsetHeight>sheet.scrollTop+sheet.clientHeight)
      sheet.scrollTop=cell.offsetTop-8;
  }
  const beat=Math.floor(elapsed*settings.bpm/60);
  const hits=visible.filter(n=>n.start<=elapsed && elapsed<n.end);
  if(lastDisplay?.measure===measure && lastDisplay.beat===beat && lastDisplay.hits.length===hits.length &&
    hits.every((n,i)=>n===lastDisplay.hits[i]))return;
  lastDisplay={measure,beat,hits};
  byId('position').textContent=[round>1?'Круг '+round:'',barName(bar),bar.chords[beat>=2?bar.chords.length-1:0]?.symbol,'Доля '+(beat+1)].filter(Boolean).join(' · ');
  resetLights();
  for(const n of hits) {
    const key=arrangeKeyboard.get(n.m);
    if(!key) continue;
    key.classList.add(n.hand==='left'?'bass':'lit');
    if(n.finger) key.dataset.finger=n.finger;
    litKeys.push(key);
  }
  byId('key-label').textContent=['left','right'].map(hand=>{
    const names=hits.filter(n=>n.hand===hand).map(n=>spelled(keyboard[n.m%12])+(Math.floor(n.m/12)-1));
    return (hand==='left'?'Левая · ':'Правая · ')+(names.join(' ')||'—');
  }).join('     /     ');
}

function selectAllBars() {
  stopExample();
  byId('from').selectedIndex=0;
  byId('to').selectedIndex=scoreBars.length-1;
  showRange();
}
buildLibrary();
listen('source',()=>drawArrangement(),'change');
listen('pattern',field=>setPattern(field.value),'change');
for(const id of ['harmony','right','own-bars','level','key'])listen(id,()=>{
  if(id==='harmony')preset=null;
  drawArrangement(id!=='right');
},'change');
for(const id of ['tempo','feel','click','band','hands','test-hand','late'])listen(id,()=>{
  if(playback?.checking)stopExample();
},'change');
for(const id of ['from','to','loops'])listen(id,()=>{
  stopExample();
  if(+inputValue('from')>+inputValue('to'))byId(id==='from'?'to':'from').value=inputValue(id);
  showRange();
},'change');
listen('all-bars',selectAllBars);
listen('listen-now',()=>{
  if(!playback)startArrangement(byId('play'),false);
  byId('music-desk').scrollIntoView();
});
listen('play',button=>startArrangement(button,false));
listen('test-play',button=>startArrangement(button,true));
listen('save-wav',exportArrangement);
listen('previous',()=>openLesson(arrangementLessons[arrangementLessons.indexOf(lesson)-1]));
listen('next',()=>openLesson(arrangementLessons[arrangementLessons.indexOf(lesson)+1]));
listen('return',leaveLesson);
byId('pattern').value='walk';
const query=new URLSearchParams(location.search);
if(Object.hasOwn(songKeys,query.get('song'))) {
  byId('source').value=query.get('song');
  byId('key').value=songKeys[query.get('song')];
}
drawArrangement();
function revealTopic() {
  const target=byId(location.hash.slice(1));
  if(!target)return;
  if(target.tagName==='DETAILS')target.open=true;
  target.scrollIntoView();
}
window.addEventListener('hashchange',revealTopic);
if(location.hash) revealTopic();
