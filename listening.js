'use strict';

const white=[60,62,64,65,67,69,71,72];
function playNotes(button,notes,step=.56) {
  togglePreview(button,step*notes.length,(t,out)=>notes.forEach((m,i)=>tone(m,t+i*step,step*.86,out)));
}
function pairOfBars(notes) {
  return notes.map((n,i)=>writtenNote(n)+'/q'+(i%4===3?' |':'')).join(' ');
}
let melody, changed, mistake, solved, attempts=0, correct=0, tried;
function nextMistake() {
  stopExample();
  const level=byId('distance').selectedIndex;
  melody=Array.from({length:8},()=>pick(white.slice(1,7)));
  mistake=Math.floor(Math.random()*8);
  const index=white.indexOf(melody[mistake]);
  const gap=level===0 ? 2 : 1;
  changed=melody.slice();
  changed[mistake]=level===2 ? melody[mistake]+pick([-1,1]) :
    pick([white[index-gap],white[index+gap]].filter(Boolean));
  byId('written').replaceChildren();
  showMusic(byId('written'),pairOfBars(melody));
  byId('finding').textContent='Какой звук отличается от написанного?';
  solved=tried=false;
  byId('choices').replaceChildren(...melody.map((n,i)=>{
    const button=document.createElement('button');
    button.className='button';
    button.textContent=i+1+' · '+pitchName(keyboard[n%12]);
    button.onclick=()=>{
      if(solved) return;
      if (!tried) {attempts++; if(i===mistake) correct++; tried=true;}
      if(i!==mistake) {
        button.disabled=true;
        byId('finding').textContent='Здесь высота совпадает. Сравни ещё раз.';
        return;
      }
      solved=true;
      button.setAttribute('aria-pressed','true');
      const report='Верно! В нотах '+midiLabel(n)+', прозвучало '+midiLabel(changed[i])+'. С первой попытки '+correct+' из '+attempts+'.';
      byId('finding').textContent=report;
      const link=byId('save-ear');
      link.hidden=false;
      link.href='session.html?'+new URLSearchParams({work:'Найди ошибку',notes:report,skills:JSON.stringify({ear:Math.round(100*correct/attempts)})})+'#diary';
    };
    return button;
  }));
}
listen('wrong',b=>playNotes(b,changed));
listen('right',b=>playNotes(b,melody));
listen('another',nextMistake);
listen('distance',nextMistake,'change');
nextMistake();

let progression;
function newChords() {
  stopExample();
  const pool=['C','F','G','Am','Dm','G7','Cmaj7','Dm7'].slice(0,[3,5,8][byId('palette').selectedIndex]);
  progression=['C'];
  for(let i=1;i<4;i++) progression.push(pick(pool.filter(n=>n!==progression.at(-1))));
  byId('harmonies').replaceChildren(...progression.map((chord,i)=>{
    const label=document.createElement('label');
    label.textContent='Такт '+(i+1);
    const select=document.createElement('select');
    for(const name of pool) select.add(new Option(name,name));
    label.append(select);
    return label;
  }));
  byId('match').textContent='';
}
function playChords(button,names,bass=false) {
  togglePreview(button,6,(t,out)=>names.forEach((name,i)=>{
    songVoicings[name].split(' ').forEach((note,j)=>{
      if(!bass || j===0) tone(midiNumber(readScorePitch(note)),t+1.5*i,1.35,out,j?.065:.105);
    });
  }));
}
const guesses=()=>[...byId('harmonies').querySelectorAll('select')].map(s=>s.value);
listen('palette',newChords,'change');
listen('new-chain',newChords);
listen('original',b=>playChords(b,progression));
listen('only-bass',b=>playChords(b,progression,true));
listen('mine',b=>playChords(b,guesses()));
listen('compare',()=>{
  const answers=guesses();
  byId('match').textContent=progression.map((chord,i)=>'Такт '+(i+1)+(chord===answers[i]?' ✓':' · прислушайся ещё')).join(' / ');
});
newChords();

// Estimate a single steady fundamental using normalized autocorrelation.
// Choose the first strong local peak to avoid reporting a subharmonic.
function pitchHz(buffer,rate) {
  const size=buffer.length>>1;
  let energy=0;
  for(let i=0;i<size;i++) energy+=buffer[i]*buffer[i];
  if(energy/size<.00006) return;
  const max=Math.min(size-1,Math.floor(rate/75));
  const curve=new Float32Array(max+1);
  let best=0;
  const first=Math.floor(rate/1050);
  for(let k=first-1;k<=max;k++) {
    let cross=0,other=0;
    for(let i=0;i<size;i++) {
      cross+=buffer[i]*buffer[i+k];
      other+=buffer[i+k]**2;
    }
    curve[k]=cross/Math.sqrt(energy*other || 1);
    if(k>=first) best=Math.max(best,curve[k]);
  }
  if(best<.77) return;
  for(let k=first;k<max;k++) {
    const a=curve[k-1],b=curve[k],c=curve[k+1];
    if(b>=best*.94 && b>a && b>=c) return rate/(k+.5*(a-c)/(a-2*b+c));
  }
}
options('vocal-root',Array.from({length:25},(_,i)=>[48+i,midiLabel(48+i)]));
byId('vocal-root').value='60';
let phrase,stream,interval,source,request=0;
function closeMic() {
  request++;
  clearInterval(interval);
  source?.disconnect();
  stream?.getTracks().forEach(track=>track.stop());
  stream=source=null;
  byId('mic').textContent='Включить микрофон';
  byId('cents').value=0;
}
function resetVoice() {
  stopExample();
  closeMic();
  phrase=[[0],[0,4],[0,7],[0,2,4,2,0],[0,3,7]][byId('vocal-pattern').selectedIndex].map(step=>step+Number(byId('vocal-root').value));
  byId('sing-notes').replaceChildren(...phrase.map(m=>{
    const span=document.createElement('span');
    span.textContent=midiLabel(m);
    return span;
  }));
  byId('voice-state').textContent='Спой в удобном регистре.';
}
for(const id of ['vocal-root','vocal-pattern']) listen(id,resetVoice,'change');
listen('reference',button=>{closeMic();playNotes(button,phrase,.85);});
listen('mic',async button=>{
  const label=byId('voice-state');
  if(stream || button.textContent==='Отменить') {closeMic();label.textContent='Микрофон выключен.';return;}
  resetVoice();
  const token=++request;
  button.textContent='Отменить';
  label.textContent='Ожидаю разрешения на микрофон…';
  try {
    if (!await withSound(()=>{},false)) throw Error('audio');
    if(token!==request) return;
    const input=await navigator.mediaDevices.getUserMedia({audio:true});
    if(token!==request) {input.getTracks().forEach(track=>track.stop());return;}
    stream=input;
    source=audio.createMediaStreamSource(stream);
    const analyser=audio.createAnalyser();
    analyser.fftSize=4096;
    source.connect(analyser);
    const samples=new Float32Array(analyser.fftSize);
    button.textContent='Выключить микрофон';
    let index=0,stable=0;
    const chips=byId('sing-notes').children;
    chips[0].className='current';
    interval=setInterval(()=>{
      analyser.getFloatTimeDomainData(samples);
      const hz=pitchHz(samples,audio.sampleRate);
      if(!hz) {label.textContent='Спой один ровный звук.';stable=0;return;}
      const delta=Math.round(100*(69+12*Math.log2(hz/440)-phrase[index]));
      byId('cents').value=delta;
      label.textContent=Math.round(hz)+' Гц · '+(delta>0?'+':'')+delta+' центов · '+(Math.abs(delta)<=25?'держи звук':delta>0?'спой ниже':'спой выше');
      stable=Math.abs(delta)<=25 ? stable+1 : 0;
      if(stable>=6) {
        chips[index].className='';
        chips[index].textContent+=' ✓';
        stable=0;
        if(++index===phrase.length) {closeMic();label.textContent='Все звуки спеты. Микрофон выключен.';}
        else chips[index].className='current';
      }
    },80);
  } catch {
    if(token!==request) return;
    closeMic();
    label.textContent='Нет доступа к микрофону. Проверь разрешения браузера или спой под образец.';
  }
});
window.addEventListener('pagehide',closeMic);
document.addEventListener('visibilitychange',()=>{if(document.hidden) resetVoice();});
document.addEventListener('click',e=>{if(!e.target.closest('#voice') && byId('mic').textContent!=='Включить микрофон') resetVoice();},true);
resetVoice();

let question,answer=[];
function drawReply() {
  byId('reply-notes').replaceChildren(...Array.from({length:7},(_,i)=>{
    const chip=document.createElement('span');
    chip.textContent=answer[i]?midiLabel(answer[i]):String(i+1);
    if(i===answer.length) chip.className='current';
    return chip;
  }));
  byId('reply-play').disabled=answer.length!==7;
  byId('reply-tip').textContent=answer.length<7?'Осталось звуков · '+(7-answer.length):
    [60,64,67,72].includes(answer[6])?'Последняя нота входит в тонику. Попробуй спеть всю фразу.':'Конец оставляет напряжение. Попробуй закончить на до и сравни.';
}
function newQuestion() {
  stopExample();
  question=pick([[60,62,64,67,69,67,64,62],[64,67,69,67,65,64,62,67],[67,64,62,60,62,65,64,62]]);
  answer=[];
  byId('question-score').replaceChildren();
  showMusic(byId('question-score'),pairOfBars(question),'C3/w | G2/w |');
  drawReply();
}
keyboardView('reply-keys',60,72,m=>{
  if(answer.length<7) answer.push(m);
  withSound((t,out)=>tone(m,t,.45,out),false);
  drawReply();
});
listen('erase',()=>{answer.pop();drawReply();});
listen('demo',()=>{answer=[67,65,64,62,64,62,60];drawReply();});
listen('new-question',newQuestion);
listen('question-play',button=>playNotes(button,question));
listen('reply-play',button=>togglePreview(button,8,(t,out)=>{
  [...question,...answer].forEach((n,i)=>tone(n,t+i*.5,i===14?.96:.44,out));
  [48,43,43,48].forEach((n,i)=>tone(n,t+2*i,1.93,out,.08));
}));
newQuestion();
