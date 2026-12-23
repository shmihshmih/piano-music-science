'use strict';

// Convert the written eighths to performance time without moving the bar lines.
function performanceBeat(beat,feel) {
  const ratio={straight:.5,swing:.6,shuffle:2/3}[feel];
  const f=beat%1;
  return Math.floor(beat)+(f<.5 ? f*2*ratio : ratio+(f-.5)*2*(1-ratio));
}
function pianoAttacks(bar,cfg) {
  const beat=60/cfg.bpm;
  const seconds=at=>beat*performanceBeat(at,cfg.feel);
  const hits=[];
  for(const hand of ['left','right']) {
    const notes=bar[hand];
    const delay=hand==='right' && cfg.late ? .04 : 0;
    notes.forEach((note,i)=>{
      if(!note.pitch)return;
      for(const head of noteHeads(note)) {
        const same=h=>midiNumber(h)===midiNumber(head);
        if(tiedHeads(notes[i-1],note).some(same)) continue;
        let j=i;
        while(tiedHeads(notes[j],notes[j+1]).some(same)) j++;
        const last=notes[j];
        const gate=last.staccato ? .42 : .9;
        const start=seconds(note.beat)+delay;
        const end=seconds(last.beat+duration[last.value]*gate)+delay;
        hits.push({hand,m:midiNumber(head),start,end,finger:head.finger,
          volume:(hand==='left' ? .091 : .137)/Math.sqrt(noteHeads(note).length)});
      }
    });
  }
  return hits.sort((a,b)=>a.start-b.start);
}

function inMix(hand,selection) {
  return selection==='both'||selection===hand||selection==='backing'&&hand==='left';
}
function playRhythmSection(bar,cfg,time,out,drum,band) {
  if(!band || !bar.number)return;
  const beat=60/cfg.bpm;
  const at=b=>time+performanceBeat(b,cfg.feel)*beat;
  const stop=cfg.pattern==='stop';
  let kicks=[0,2],snares=[1,3],hats=[0,.5,1,1.5,2,2.5,3,3.5];
  if(bar.meter===3) {kicks=[0];snares=[1,2];hats=hats.slice(0,6);}
  else if(stop) {kicks=[0];snares=[0];hats=[];}
  else if(cfg.pattern==='bossa') {kicks=[0,1.5,2,3.5];snares=bar.number%2?[1,2.5]:[.5,2,3.5];}
  else if(cfg.pattern==='funk') {kicks=[0,.75,2,2.75];hats=[0,.5,.75,1,1.5,2,2.5,3,3.25,3.5];}
  else if(cfg.pattern==='lofi') kicks=[0,2.5];
  else if(cfg.feel==='swing') hats=[0,1,1.5,2,3,3.5];
  for(const [instrument,steps] of [['kick',kicks],['snare',snares],['hat',hats]])
    for(const b of steps)drum(at(b),instrument,out);
  if(band!==2)return;
  for(const b of stop?[0]:[0,2]) {
    const c=bar.chords[b===2?bar.chords.length-1:0];
    const bass=24+mod12(c.bass)+(b===2&&bar.chords.length===1?c.steps[2]:0);
    tone(bass,at(b),beat*(stop ? .35 : Math.min(1.7,bar.length-b)),out,.095,[1,2]);
  }
}
function renderArrangeBar(bar,cfg,time,out,drum,checking=false,exporting=false) {
  const visible=[];
  for(const n of pianoAttacks(bar,cfg)) {
    if(checking ? inMix(n.hand,cfg.test) : !inMix(n.hand,cfg.hands))continue;
    tone(n.m,time+n.start,n.end-n.start,out,n.volume);
    visible.push(n);
  }
  if(!exporting)for(let b=0;b<bar.length;b++) {
    if(cfg.click==='all'||cfg.click==='back'&&b%2===1)click(time+b*60/cfg.bpm,b===0,out);
  }
  if(checking||['both','backing'].includes(cfg.hands))playRhythmSection(bar,cfg,time,out,drum,cfg.band);
  return visible;
}

let playback;
function assessNote(m) {
  const s=playback;
  if(!s?.checking||audio.currentTime<s.start-s.tolerance||audio.currentTime>s.end+s.tolerance)return;
  const now=audio.currentTime;
  const near=s.targets.filter(n=>!n.hit && n.m===m && Math.abs(n.at-now)<=s.tolerance);
  near.sort((a,b)=>Math.abs(a.at-now)-Math.abs(b.at-now));
  if(near.length) {near[0].hit=true;s.correct++;}
  else s.extra++;
  byId('result').textContent='Верно · '+s.correct+' из '+s.targets.length+'   Лишних · '+s.extra;
}
function finishCheck(s) {
  const missed=s.targets.filter(n=>!n.hit);
  byId('result').textContent='Верно · '+s.correct+' из '+s.targets.length+'. Лишних · '+s.extra+'. '+
    (missed.length?'Повтори '+(missed[0].number?'такт '+missed[0].number:'затакт')+'. Пропущены '+
      missed.filter(n=>n.number===missed[0].number).slice(0,6).map(n=>midiLabel(n.m)).join(', ')+'.':
      s.extra?'Все ноты найдены. Проверь лишние нажатия.':'Все ноты сыграны вовремя.');
}

// Schedule a bar at a time so long forms and unlimited loops stay bounded.
// The controls are sampled at the next bar, never in the middle of an attack.
function startArrangement(button,checking) {
  if(playback?.button===button) {stopExample();return;}
  stopExample();
  const first=+byId('from').value, last=+byId('to').value;
  const cfg=arrangeConfig();
  const count=checking?1:byId('loops').value==='loop'?Infinity:+byId('loops').value;
  const selected=scoreBars.slice(first,last+1);
  const playable=selected.some(bar=>pianoAttacks(bar,cfg).some(n=>inMix(n.hand,checking?cfg.test:cfg.hands)));
  if(!playable && (checking||!cfg.band||!['both','backing'].includes(cfg.hands))) {
    byId('result').textContent='Здесь у выбранной партии пауза. Выбери другую руку или другие такты.';
    return;
  }
  withSound((t,out)=>{
    const drum=percussion(out.context);
    const beat=60/cfg.bpm;
    const intro=checking?selected[0].meter:0;
    const start=t+intro*beat;
    const s=playback={button,checking,start,correct:0,extra:0,tolerance:Math.min(.18,beat*.31),targets:[],end:Infinity};
    const label=button.textContent;
    button.textContent='Остановить';
    byId('result').textContent=checking?'После отсчёта сыграй выбранную партию. Допуск ±'+Math.round(s.tolerance*1000)+' мс.':'';
    if(checking) {
      clickPulses(t,beat,intro,intro,out);
      byId('position').textContent='Отсчёт';
      let at=start;
      for(const bar of selected) {
        for(const n of pianoAttacks(bar,cfg)) if(cfg.test==='both'||cfg.test===n.hand)
          s.targets.push({...n,at:at+n.start,number:bar.number});
        at+=bar.length*beat;
      }
    }
    let next=start,index=first,round=1,frame;
    const queue=[];
    function schedule() {
      while(round<=count && next<audio.currentTime+.12) {
        const settings=checking?cfg:arrangeConfig();
        const bar=scoreBars[index];
        const length=bar.length*60/settings.bpm;
        const visible=renderArrangeBar(bar,settings,next,out,drum,checking);
        queue.push({start:next,length,visible,index,bar,round,settings});
        next+=length;
        if(++index>last) {index=first;round++;}
        if(round>count) s.end=next;
      }
      if(audio.currentTime>=s.end+(checking?s.tolerance:0)) {
        if(checking) finishCheck(s);
        stopExample();
      }
    }
    function paint() {
      const now=audio.currentTime;
      while(queue.length && queue[0].start+queue[0].length<=now) queue.shift();
      if(queue.length && queue[0].start<=now) showPlaying(queue[0],now-queue[0].start);
      frame=requestAnimationFrame(paint);
    }
    const timer=setInterval(schedule,35);
    document.addEventListener('previewend',()=>{
      clearInterval(timer);
      cancelAnimationFrame(frame);
      button.textContent=label;
      if(checking && audio.currentTime<s.end) byId('result').textContent='Проверка остановлена.';
      playback=null;
      resetPlaying();
    },{once:true});
    schedule();
    paint();
  });
}

async function exportArrangement(button) {
  const cfg=arrangeConfig(), rate=48000;
  const bars=scoreBars.slice(+byId('from').value,+byId('to').value+1);
  const status=byId('saved');
  button.disabled=true;
  status.textContent='Готовлю WAV…';
  try {
    const frames=Math.round(rate*bars.reduce((sum,b)=>sum+b.length,0)*60/cfg.bpm);
    const ctx=new OfflineAudioContext(1,frames,rate);
    const drum=percussion(ctx);
    let at=0;
    for(const bar of bars) {
      renderArrangeBar(bar,cfg,at,ctx.destination,drum,false,true);
      at+=bar.length*60/cfg.bpm;
    }
    const buffer=await ctx.startRendering();
    const data=buffer.getChannelData(0);
    if(!data.some(v=>v!==0)) {status.textContent='В выбранной партии только паузы.';return;}
    const link=document.createElement('a');
    link.href=URL.createObjectURL(waveFile(data,rate));
    link.download='klavir-'+(cfg.lesson?.id||cfg.style||cfg.pattern)+'-'+cfg.bpm+'bpm.wav';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    status.textContent='WAV готов · '+buffer.duration.toFixed(2)+' с · '+cfg.bpm+' BPM';
  } catch {status.textContent='Не удалось сохранить WAV. Попробуй выбрать меньше тактов.';}
  finally {button.disabled=false;}
}
