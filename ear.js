'use strict';

const songs=[
  ['E4 G4 A4 G4 F4 A4 G4 F4 D4 F4 E4 D4 E4 D4 C4 C4','C F G C','До','мажор','Сравни первую и третью ступени — до и ми.'],
  ['A4 C5 B4 A4 F4 A4 G4 F4 E4 G#4 B4 G#4 A4 C5 B4 A4','Am Dm E Am','Ля','минор',''],
  ['B4 D5 C5 B4 G4 B4 A4 G4 F#4 A4 G4 F#4 G4 A4 B4 G4','G C D G','Соль','мажор','']
];
const triads={C:'C3 E3 G3',F:'F3 A3 C4',G:'G3 B3 D4',Am:'A2 C3 E3',Dm:'D3 F3 A3',E:'E3 G#3 B3',D:'D3 F#3 A3'};
const taskSteps=[
  ['Найди тонику','Пропой звук, на котором мелодию удобно закончить. Попробуй его под последний такт.'],
  ['Определи лад','Подбери к тонике малую и большую терции. Какая из них совпадает с краской последнего аккорда?'],
  ['Сними мелодию','Спой по четыре четверти, затем повтори на клавишах. Начни с направления движения.'],
  ['Услышь бас','Играй только первую долю каждого такта. Вслушайся в самый низкий звук.'],
  ['Восстанови аккорды','От баса построй трезвучия. Сравни на слух обе терции и проверь сильные доли мелодии.'],
  ['Подбери сопровождение','Сравни длинный бас, четыре аккорда и разложенное трезвучие. Оставь место для дыхания мелодии.'],
  ['Сочини рамку','Сыграй короткое вступление в темпе песни. Удержи финальный аккорд, пока он не затихнет.'],
  ['Запиши аранжировку','Соедини вступление, две версии темы и окончание. На повторе измени только один элемент.']
];
function renderSteps() {
  stopExample();
  const i=byId('tune').selectedIndex;
  byId('layer').selectedIndex=0;
  byId('layer').disabled=i===2;
  const [melody,chart,root,mode,hint]=songs[i];
  const chords=chart.split(' ');
  const answers=[root,mode,melody,chords.map(c=>triads[c].split(' ')[0]).join(' · '),chart,
    'Для '+chords[0]+' сыграй восьмыми '+triads[chords[0]]+' и обратно, повторяя вершину. Заполни оставшуюся долю басом.',
    'Вступление — последние два аккорда '+chords.slice(2).join(' → ')+'. В конце удлини '+root.toLowerCase()+'.',
    'Сначала один бас на такт, затем арпеджио. Убедись, что мелодию слышно в обоих случаях.'];
  byId('steps').replaceChildren(...taskSteps.map(([title,text],j)=>{
    const row=document.createElement('div');
    row.innerHTML='<h3>'+(j+1)+'. '+title+'</h3><p>'+text+'</p><details><summary>Сверить решение</summary><p>'+answers[j]+'</p></details>';
    if(j===2) {
      const box=document.createElement('div');
      box.className='score';
      const notes=melody.split(' ').map((n,k)=>n+'/q'+(k%4===3?' |':'')).join(' ');
      showMusic(box,notes,null,'4/4',0,850);
      row.querySelector('details').append(box);
    }
    return row;
  }));
  if(!i) byId('steps').firstChild.querySelector('p').append(' Подсказка. '+hint);
}
keyboardView('find-keys',45,84,m=>{
  byId('found').textContent=midiLabel(m);
  withSound((t,out)=>tone(m,t,.6,out),false);
});
const finder=byId('find-keys').parentElement;
finder.scrollLeft=byId('find-keys').querySelector('[data-midi="60"]').offsetLeft-finder.clientWidth/3;
listen('tune',renderSteps,'change');
listen('layer',stopExample,'change');
listen('theme',button=>{
  const [melody,chart]=songs[byId('tune').selectedIndex];
  const part=byId('layer').selectedIndex;
  togglePreview(button,12,(t,out)=>{
    if(part<2) melody.split(' ').forEach((p,i)=>tone(midiNumber(readScorePitch(p)),t+i*.75,.65,out,.14));
    if(part!==1) chart.split(' ').forEach((c,i)=>triads[c].split(' ').forEach((p,k)=>{
      if(part!==2||k===0) tone(midiNumber(readScorePitch(p)),t+3*i,2.9,out,k ? .045 : .08);
    }));
  });
});
renderSteps();

const kinds=['Мелодический диктант','Ритмический диктант','Двухголосный диктант','Услышь бас','Определи размер','Определи тональность','Обращение трезвучия','Пропущенная нота'];
options('kind',kinds);
let exercise;
const noteNames=['до','ре','ми','фа','соль','ля','си'];
const names=['C','D','E','F','G','A','B'];
const rhythmicCells=[
  ['q q q q','h q q','q h q','q q h','h h'],
  ['e e q h','q e e q q','q q e e q','h q e e','q e e h'],
  ['dq e q q','e q e h','e e dq e q','q e q e q','dq e e e q']
];
const rhythmNames={q:'четверть',e:'восьмая',h:'половинная',dq:'четверть с точкой'};
function createExercise(kind,level) {
  const scale=names.slice(0,5+level);
  const fields=[];
  const ask=(label,choices,correct)=>fields.push({label,choices,correct});
  const bars=[0,1].map(()=>pick(rhythmicCells[level]).split(' '));
  let upper='',lower='',meter='4/4',guide='',missing=-1;
  if(kind===4) {
    meter=pick(['2/4','3/4','4/4','6/8'].slice(0,level+2));
    const count=+meter[0], compound=meter==='6/8';
    const bar=Array.from({length:count},()=>compound?'G4/e':level===2?'G4/e G4/e':'G4/q').join(' ')+' | ';
    upper=bar.repeat(3);
    guide='Три такта без отсчёта. Считай от одного сильного акцента до другого. В 6/8 у второй тройки есть более слабая опора.';
    ask('Размер',['2/4','3/4','4/4','6/8'],meter);
  } else if(kind===5) {
    const keys=[
      ['До мажор','C4 E4 G4 E4','G3 B3 D4'],['Ля минор','A4 C5 E5 C5','E4 G#4 B4'],
      ['Соль мажор','G4 B4 D5 B4','D4 F#4 A4'],['Ми минор','E4 G4 B4 G4','B3 D#4 F#4'],
      ['Фа мажор','F4 A4 C5 A4','C4 E4 G4'],['Ре минор','D4 F4 A4 F4','A3 C#4 E4']
    ].slice(0,2+level*2);
    const [key,tonic,dom]=pick(keys);
    const root=tonic.split(' ')[0];
    upper=tonic.split(' ').map(p=>p+'/q').join(' ')+' | '+dom.replaceAll(' ','+')+'/h '+root+'/h |';
    guide='Сравни последнюю ноту с опорным до. Определи тонику и качество терции в начале.';
    ask('Тональность',keys.map(k=>k[0]),key);
  } else if(kind===6 || kind===3) {
    const root=pick([0,1,3,4,5,6,2].slice(0,3+level*2));
    const intervals=[0,level && Math.random()<.5?3:4,7];
    const chord=intervals.map((interval,i)=>{
      const step=root+2*i;
      const delta=semitones[root]+interval-semitones[step%7]-12*Math.floor(step/7);
      return {pitch:names[step%7]+['b','','#'][delta+1],octave:3+Math.floor(step/7)};
    });
    const inversion=pick([0,1,2]);
    for(let i=0;i<inversion;i++) {
      const bottom=chord.shift();
      bottom.octave++;
      chord.push(bottom);
    }
    const higher=n=>n.pitch+(n.octave+1);
    if(kind===3) {
      const bass=chord[0];
      lower=bass.pitch+bass.octave+'/w |';
      upper=chord.slice(1).map(higher).join('+')+'/w |';
      guide='Спой самый низкий звук и сравни с опорным до. Выбери название без октавы.';
      const labels=['C','C♯ / D♭','D','D♯ / E♭','E','F','F♯ / G♭','G','G♯ / A♭','A','A♯ / B♭','B'];
      ask('Бас',labels,labels[midiNumber(bass)%12]);
    } else {
      const pitches=chord.map(higher);
      upper=pitches.join('+')+'/w |';
      if(level===0) upper=pitches.map(n=>n+'/q').join(' ')+' R/q | '+upper;
      guide='В основном виде снизу вверх идут две терции. В секстаккорде кварта сверху, в квартсекстаккорде снизу. Ориентируйся на звук.';
      const labels=['Основной вид','Секстаккорд','Квартсекстаккорд'];
      ask('Положение',labels,labels[inversion]);
    }
  } else {
    let k=0;
    for(const [b,values] of bars.entries()) {
      if(kind===1) {
        const describe=cell=>cell.split(' ').map(v=>rhythmNames[v]).join(' · ');
        ask('Такт '+(b+1),rhythmicCells[level].map(describe),describe(values.join(' ')));
      }
      for(const v of values) {
        const p=kind===1?'G':pick(scale);
        upper+=p+'4/'+v+' ';
        if(kind!==1 && kind!==7) ask('Верх '+(++k),noteNames,noteNames[names.indexOf(p)]);
      }
      upper+='| ';
    }
    if(kind===2) for(let j=0;j<4;j++) {
      const p=pick(['C','F','G','D','E'].slice(0,3+level));
      lower+=p+'3/h '+(j%2?'| ':'');
      ask('Бас '+(j+1),noteNames,noteNames[names.indexOf(p)]);
    }
    guide='Два такта 4/4. После четырёх щелчков '+['запиши мелодию.','прохлопай ритм и выбери рисунок каждого такта.','запиши верх, затем четыре половинные в басу.'][kind];
    if(kind===7) {
      const notes=parseVoice(upper).filter(n=>n.pitch);
      missing=1+Math.floor(Math.random()*(notes.length-2));
      guide='Сначала звучит вся фраза, затем она повторяется с паузой. Восстанови звук № '+(missing+1)+'.';
      ask('Пропущенный звук',noteNames,pitchName(notes[missing].pitch));
    }
  }
  return {kind,upper,lower,meter,guide,fields,missing};
}
function generate() {
  stopExample();
  exercise=createExercise(byId('kind').selectedIndex,byId('difficulty').selectedIndex);
  byId('result').textContent='';
  byId('solution').hidden=true;
  byId('instruction').textContent=exercise.guide;
  byId('up-only').hidden=byId('low-only').hidden=exercise.kind!==2;
  byId('response').replaceChildren(...exercise.fields.map(({label,choices})=>{
    const row=document.createElement('label');
    row.textContent=label;
    const field=document.createElement('select');
    field.add(new Option('—',''));
    choices.forEach(c=>field.add(new Option(c,c)));
    row.append(field);
    return row;
  }));
}
function solution() {
  const {upper,lower,meter,fields}=exercise;
  const box=byId('solution');
  box.hidden=false;
  box.className='score';
  box.textContent=fields.map(f=>f.correct).join(' · ');
  showMusic(box,upper,lower||null,meter,0,810);
}
function playTask(button,part) {
  const {upper,lower,kind,missing,meter}=exercise;
  const beat=60/numeric('tempo',72);
  const notes=parseVoice(upper);
  const count=kind<3?4:0, length=notes.at(-1).beat;
  togglePreview(button,(length*(kind===7?2:1)+count)*beat,(time,out)=>{
    for(let i=0;i<count;i++) click(time+i*beat,!i,out);
    const start=time+beat*count;
    if(kind===4) {
      const span=meter==='6/8'?3:+meter[0];
      for(const n of notes) if(n.pitch) {
        const pos=n.beat%span;
        const volume=!pos ? .22 : meter==='6/8' && pos===1.5 ? .105 : .045;
        tone(67,start+n.beat*beat,.15,out,volume);
      }
    } else if(part!==2) playVoice(notes,start,beat,out);
    if(lower && part!==1) playVoice(parseVoice(lower),start,beat,out,.105);
    if(kind===7) {
      delete notes.filter(n=>n.pitch)[missing].pitch;
      playVoice(notes,start+length*beat,beat,out);
    }
  });
}
listen('verify',()=>{
  let correct=0;
  byId('response').querySelectorAll('select').forEach((el,i)=>{
    const field=exercise.fields[i];
    const ok=el.value===field.correct;
    if(ok) correct++;
    el.parentElement.firstChild.textContent=field.label+(ok?' ✓':' ×');
  });
  byId('result').textContent='Верно '+correct+' из '+exercise.fields.length+'.';
  if(correct===exercise.fields.length) solution();
});
listen('reference',b=>togglePreview(b,1,(t,out)=>tone(60,t,.95,out)));
['play-task','up-only','low-only'].forEach((id,i)=>listen(id,b=>playTask(b,i)));
listen('kind',generate,'change');
listen('difficulty',generate,'change');
listen('generate',generate);
listen('reveal',solution);
generate();
