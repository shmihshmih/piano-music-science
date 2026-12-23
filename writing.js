'use strict';
const presets=[
  ['Радость',0,0,1,1,1,2,118],
  ['Грусть',1,0,1,0,0,0,58],
  ['Тревога',1,3,2,2,3,3,133],
  ['Таинственность',2,2,2,0,0,2,62],
  ['Ностальгия',0,1,1,2,0,2,73],
  ['Торжественность',0,0,1,1,2,1,86],
  ['Спокойствие',0,2,1,0,0,0,64],
  ['Напряжение',1,1,0,2,3,3,108]
];
const parameters=['mode','harmony','register','rhythm','volume','texture'];
options('mood',presets.map(row=>row[0]));
let versionA;
const readSettings=()=>[byId('mood').selectedIndex,...parameters.map(id=>byId(id).selectedIndex),numeric('bpm',100)];
function setSettings([i,...values]) {
  byId('mood').selectedIndex=i;
  parameters.forEach((id,j)=>byId(id).selectedIndex=values[j]);
  byId('bpm').value=values.at(-1);
  renderMood();
}
function theme([,mode,harmony,register,rhythm,volume,texture,bpm]) {
  const scale=[['C','D','E','F','G','A','B'],['C','D','Eb','F','G','Ab','Bb'],['C','D','Eb','F','G','A','Bb']][mode];
  const chart=[[0,3,4,0],[0,5,3,4],[0,0,0,0],[0,1,5,4]][harmony];
  const melody=[[0,2,1,4],[3,5,4,2],[1,3,2,1],[0,2,1,0]];
  const rhythmValues=[['q','q','q','q'],['dq','e','dq','e'],['e','q','e','h']][rhythm];
  const pitch=(n,oct)=>scale[n%7]+(oct+Math.floor(n/7));
  const rows=chart.map((root,i)=>{
    const upper=melody[i].map((n,j)=>pitch(n,3+register)+'/'+rhythmValues[j]).join(' ')+' |';
    const triad=[0,2,4].map(n=>pitch(root+n,root<3?3:2));
    const lower=[triad[0]+'/w',triad.join('+')+'/w',[0,1,2,1,0,1,2,1].map(n=>triad[n]+'/e').join(' '),
      Array(4).fill(triad.join('+')+'/q').join(' ')][texture]+' |';
    return {upper,lower,gain:[.065,.11,.17,.055+i*.04][volume]};
  });
  return {rows,beat:60/bpm};
}
function renderMood() {
  stopExample();
  const box=byId('mood-music');
  box.replaceChildren();
  const {rows}=theme(readSettings());
  for(const start of [0,2]) {
    const pair=rows.slice(start,start+2);
    showMusic(box,pair.map(r=>r.upper).join(' '),pair.map(r=>r.lower).join(' '),'4/4',0,800,start===0);
  }
  if(versionA) {
    const labels=['лад','гармония','регистр','ритм','динамика','фактура','темп'];
    const settings=readSettings();
    const changes=labels.filter((_,i)=>versionA[i+1]!==settings[i+1]);
    byId('comparison').textContent=changes.length?'Отличия от A · '+changes.join(', '):'Сейчас звучит вариант A.';
  }
}
function perform({rows,beat},t,out) {
  rows.forEach(({upper,lower,gain},i)=>{
    playVoice(parseVoice(upper),t+i*4*beat,beat,out,gain);
    playVoice(parseVoice(lower),t+i*4*beat,beat,out,gain*.52);
  });
}
function preview(button,settings) {
  const music=theme(settings);
  togglePreview(button,music.beat*16,(t,out)=>perform(music,t,out));
}
listen('mood',el=>setSettings([el.selectedIndex,...presets[el.selectedIndex].slice(1)]),'change');
for(const id of [...parameters,'bpm']) listen(id,renderMood,'change');
listen('now',button=>preview(button,readSettings()));
listen('keep',()=>{
  versionA=readSettings();
  byId('again').disabled=byId('restore').disabled=false;
  renderMood();
});
listen('restore',()=>setSettings(versionA));
listen('again',button=>preview(button,versionA));
listen('wave',async button=>{
  button.disabled=true;
  try {
    const music=theme(readSettings());
    const rate=48000;
    const context=new OfflineAudioContext(1,Math.round(16*music.beat*rate),rate);
    perform(music,0,context.destination);
    const samples=(await context.startRendering()).getChannelData(0);
    const file=document.createElement('a');
    file.href=URL.createObjectURL(waveFile(samples,rate));
    file.download='klavir-theme.wav';
    file.click();
    setTimeout(()=>URL.revokeObjectURL(file.href),30000);
  } catch {byId('comparison').textContent='Браузер не смог собрать WAV.';}
  finally {button.disabled=false;}
});
byId('mood').dispatchEvent(new Event('change'));

const challenges=[
  ['Продолжи цепочку','После C–Am–Dm выбери доминанту, чтобы вернуться к до мажору.',['C','F','G7','Am']],
  ['Найди ошибку','В каком аккорде последовательности C–F–D–G появился звук за пределами до мажора? Замени аккорд диатоническим трезвучием на той же ступени.',['1','2','3','4']],
  ['Закончи фразу','Мелодия ми–фа–соль–ре останавливается на доминанте. Какая финальная нота даст наиболее устойчивое окончание на I ступени?',['Соль','Ре','До','Си']],
  ['Аккорд и настроение','К длинной ноте ми подбери аккорд для воспоминания о летнем утре. Прослушай варианты и опиши разницу.',['C','Am','Cmaj7','Em']],
  ['Сочини второй голос','Под верх ми–фа–соль–до поставь четыре звука малой октавы. Для первого опыта выбери терции, сексты или их составные варианты, закончи на октаве.']
];
options('challenge',challenges.map(c=>c[0]));
const chords={C:[48,52,55],Am:[45,48,52],Dm:[50,53,57],D:[50,54,57],G:[43,47,50],G7:[43,47,50,53],F:[41,45,48],Cmaj7:[48,52,55,59],Em:[40,43,47]};
function showChallenge() {
  stopExample();
  const i=byId('challenge').selectedIndex;
  const [,prompt,choices]=challenges[i];
  byId('prompt').textContent=prompt;
  byId('thought').textContent='';
  byId('choices').replaceChildren(...Array.from({length:i===4?4:1},(_,j)=>{
    const label=document.createElement('label');
    label.textContent=i===4?'Нота '+(j+1):'Мой ответ';
    const select=document.createElement('select');
    for(const text of choices||syllables) select.add(new Option(text));
    label.append(select);
    return label;
  }));
}
function tryChallenge(button,answer) {
  const kind=byId('challenge').selectedIndex;
  const fields=[...byId('choices').querySelectorAll('select')];
  const first=fields[0];
  const last=[67,62,60,59][first.selectedIndex];
  const events=[
    [chords.C,chords.Am,chords.Dm,...(answer?[chords[first.value],chords.C]:[])],
    ['C','F','D','G'].map((c,i)=>answer&&i===first.selectedIndex?[chords[c][0],chords[c][1]-1,chords[c][2]]:chords[c]),
    [[64],[65],[67],[62,43,47],...(answer?[[last,48,52]]:[])],
    [[64,...(answer?chords[first.value]||[]:[])]],
    [64,65,67,60].map((n,i)=>[n,...(answer?[48+semitones[fields[i]?.selectedIndex]]:[])])
  ][kind];
  const span=kind===3?2:.82;
  togglePreview(button,span*events.length,(t,out)=>events.forEach((group,i)=>{
    for(const n of group) tone(n,t+i*span,span*.94,out,.09);
  }));
}
listen('question',b=>tryChallenge(b,false));
listen('try',b=>tryChallenge(b,true));
listen('check',()=>{
  const i=byId('challenge').selectedIndex;
  const answers=Array.from(byId('choices').querySelectorAll('select'),s=>s.selectedIndex);
  const intervals=answers.map((a,j)=>[64,65,67,60][j]-48-semitones[a]);
  const fit=intervals.slice(0,3).every(n=>[3,4,8,9].includes(n%12)) && intervals[3]===12;
  const explanation=['Соль–си–ре–фа ведёт в C. Спой си–до.',
    'В третьем аккорде замени фа♯ на фа. Получится Dm.',
    'До — тоника. Соль входит в аккорд, но оставляет другую степень устойчивости.',
    ['В C звук ми — большая терция.','В Am ми — квинта.','В Cmaj7 прислушайся к соседству си и до в разных октавах.','В Em мелодия совпадает с основным тоном по названию.'][answers[0]],
    'Интервалы в полутонах · '+intervals.join(', ')+'. Сравни с басом до–ре–ми–до. Пропой свой бас отдельно.'][i];
  const correct=i===4?fit:answers[0]===2;
  byId('thought').textContent=(i===3?'':correct?'Получилось. ':'Попробуй ещё раз. ')+explanation;
});
listen('challenge',showChallenge,'change');
listen('choices',()=>byId('thought').textContent='','change');
showChallenge();
