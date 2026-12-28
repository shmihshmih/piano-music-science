'use strict';

function createProducer() {
  const $ = byId;
  const number = id => Number($(id).value);
  const names = 'C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ');
  const noteName = n => names[n%12]+(Math.floor(n/12)-1);
  const qualities = {
    'Нота':[0], 'Мажор':[0,4,7], m:[0,3,7], maj7:[0,4,7,11], m7:[0,3,7,10],
    '7':[0,4,7,10], add9:[0,4,7,14], sus2:[0,2,7], sus4:[0,5,7],
    '9':[0,4,7,10,14], '11':[0,7,10,14,17], '13':[0,4,10,14,21]
  };
  const options = (id,values) => $(id).replaceChildren(...values.map(v=>new Option(v,v)));
  options('quality',['Нота','Мажор','m','maj7','m7','7','add9','sus2','sus4','9','11','13']);
  options('tonic',names);
  const blank = () => Array(16).fill(null);
  const empty = () => Array.from({length:4},blank);
  const pattern = bars => ({bars,notes:bars.map(empty),velocity:bars.map(()=>tracks.map(blank))});
  const current = () => draft.banks[draft.active];
  const storageKey = () => 'klavir.beats.1.'+genre.name;
  let undo, sample, recording=false, root=48, preview;
  const part = () => $('part').selectedIndex;
  const measure = () => number('measure');
  const message = text => $('saved').textContent=text;
  function save() {
    try {
      localStorage.setItem(storageKey(),JSON.stringify(draft));
      message('Сохранено в этом браузере · '+genre.name+' · '+draft.active);
    } catch { message('Память браузера недоступна. Правки останутся до закрытия страницы.'); }
  }
  function open() {
    if (!drafts.has(genre)) {
      let project;
      try { project=JSON.parse(localStorage.getItem(storageKey())); } catch {}
      if (!project?.banks?.[project.active]?.bars?.length) {
        project={active:'A',order:'AABA',chain:false,bpm:genre.bpm,swing:genre.swing,
          banks:Object.fromEntries([...'ABCD'].map(id=>[id,pattern(originalBars(genre))])),
          mix:Array.from({length:9},()=>({mute:false,solo:false,volume:85}))};
      }
      Object.defineProperty(project,'bars',{get(){return this.banks[this.active].bars;}});
      drafts.set(genre,project);
    }
    draft=drafts.get(genre);
    undo=null;
    $('order').value=draft.order;
    $('chain').checked=draft.chain;
    controls(0);
    mixer();
  }
  function controls(bar) {
    $('bank').value=draft.active;
    $('length').value=draft.bars.length;
    options('measure',draft.bars.map((_,i)=>i+1));
    $('measure').value=Math.min(bar+1,draft.bars.length);
    barButtons[1].hidden=barButtons[2].hidden=draft.bars.length===1;
    barButtons[2].textContent=draft.bars.length>2?'Все такты':'Оба такта';
    $('undo-bar').disabled=!undo;
    $('duplicate').disabled=measure()===16;
  }
  function refresh(bar=0) {
    stopPlayback();
    controls(bar);
    selectBar(String(measure()-1));
    renderSheet();
  }
  function snapshot() {
    undo=structuredClone(current());
    $('undo-bar').disabled=false;
  }
  $('undo-bar').onclick=()=>{
    if(!undo)return;
    draft.banks[draft.active]=undo;
    undo=null;
    refresh(measure()-1);
  };
  function resize(size) {
    for(const rows of Object.values(current())) {
      const n=rows.length;
      while(rows.length<size)rows.push(structuredClone(rows[rows.length%n]));
      rows.length=size;
    }
  }
  $('length').onchange=()=>{snapshot();resize(number('length'));refresh();};
  $('measure').onchange=()=>selectBar(String(measure()-1));
  $('bank').onchange=()=>{
    draft.active=$('bank').value;
    undo=null;
    refresh();
  };
  $('clone').onclick=()=>{
    const dest=$('target').value;
    if(dest===draft.active)return message('Выбери другую часть.');
    const copy=structuredClone(current());
    draft.active=dest;
    snapshot();
    draft.banks[dest]=copy;
    refresh();
  };
  $('order').onchange=()=>{
    draft.order=$('order').value=$('order').value.toUpperCase().replace(/[^ABCD]/g,'')||draft.active;
    stopPlayback();save();
  };
  $('chain').onchange=()=>{draft.chain=$('chain').checked; stopPlayback();save();};
  const sequence=()=>[...(draft.chain?draft.order:draft.active)].flatMap(bank=>
    draft.banks[bank].bars.map((_,bar)=>({bank,bar})));
  $('duplicate').onclick=()=>{
    const i=measure()-1;
    snapshot();
    if(i===draft.bars.length-1)resize(draft.bars.length*2);
    for(const rows of Object.values(current()))rows[i+1]=structuredClone(rows[i]);
    refresh(i+1);
  };
  $('vary').onclick=()=>{
    snapshot();
    const i=measure()-1;
    const step=2*Math.floor(Math.random()*8)+1;
    draft.bars[i][2][step]=draft.bars[i][2][step]?0:1;
    current().velocity[i][2][step]=null;
    renderGrid();renderSheet();
  };
  $('clear-drums').onclick=()=>{
    snapshot();
    draft.bars.forEach(rows=>rows.forEach(row=>row.fill(0)));
    renderGrid();renderSheet();
  };
  function resetDrums() {
    snapshot();
    const p=pattern(originalBars(genre));
    Object.assign(current(),{bars:p.bars,velocity:p.velocity});
    resize(current().notes.length);
  }
  function hit(bar,lane,step,shift) {
    snapshot();
    const row=draft.bars[bar][lane];
    row[step]=shift?2:(row[step]+2)%3;
    current().velocity[bar][lane][step]=row[step]===2?number('force'):null;
  }
  function mixer() {
    $('mix').replaceChildren(...draft.mix.map((state,i)=>{
      const row=document.createElement('div');
      row.className='line';
      const name=i<5?trackName(i)[0]:$('part').options[i-5].text;
      row.textContent=name;
      const slider=document.createElement('input');
      slider.type='range';slider.value=state.volume;
      slider.setAttribute('aria-label','Громкость '+name);
      slider.oninput=()=>{state.volume=+slider.value;save();};
      row.append(slider);
      for(const key of ['mute','solo']){
        const button=document.createElement('button');
        button.textContent=key==='mute'?'Выкл.':'Соло';
        button.setAttribute('aria-pressed',state[key]);
        button.onclick=()=>{state[key]=!state[key];button.setAttribute('aria-pressed',state[key]);save();};
        row.append(button);
      }
      return row;
    }));
  }

  function chord(n,type,inv=0) {
    const notes=qualities[type].map(x=>n+x);
    for(let i=0;i<inv;i++){
      let next=notes.shift()+12;
      while(notes.includes(next))next+=12;
      notes.push(next);notes.sort((a,b)=>a-b);
    }
    return notes;
  }
  function event(notes,d=4,v=90){return {notes,d,v};}
  function selected(){
    if(part()===3)return {notes:[],cut:number('cut'),end:number('end-cut'),v:number('force')};
    return event(chord(root,$('quality').value,number('inv')),number('duration'),number('force'));
  }
  function showKeys() {
    const notes=selected().notes;
    $('voicing').textContent=notes.length?notes.map(noteName).join(' · '):'Сэмпл · выбери границы ниже';
    const base=12*(number('oct')+1);
    $('keyboard').replaceChildren(...Array.from({length:Math.max(24,(notes.at(-1)||0)-base+1)},(_,i)=>{
      const n=base+i;
      const key=document.createElement('button');
      key.textContent=noteName(n);
      key.className=[1,3,6,8,10].includes(n%12)?'black':'';
      key.setAttribute('aria-pressed',notes.includes(n));
      key.disabled=i>=24;
      key.onclick=()=>{
        root=n;showKeys();
        const e=selected();
        audition(e,part());
        const pos=playback?.current;
        if(recording && pos && pos.bank===draft.active)put(pos.bar,part(),pos.step,e);
      };
      return key;
    }));
  }
  function quality(){
    options('inv',qualities[$('quality').value].map((_,i)=>i));
    showKeys();
  }
  $('inv').onchange=showKeys;
  $('quality').onchange=quality;
  $('oct').onchange=()=>{root=12*(number('oct')+1);showKeys();};
  $('part').onchange=()=>{
    $('oct').value=[2,3,4,3][part()];
    root=12*(number('oct')+1);
    $('quality').value=part()===1?'maj7':'Нота';
    quality();
  };
  $('part').onchange();
  $('play-keys').onclick=()=>play.click();
  $('previous-bar').onclick=()=>selectBar(String(measure()-2));
  $('next-bar').onclick=()=>selectBar(String(measure()));
  function cursor(pos){
    $('keys-position').textContent=pos?pos.bank+' · такт '+(pos.bar+1)+' · шаг '+(pos.step+1):'';
    const grid=document.querySelector('.note-grid');
    if(!grid)return;
    grid.querySelectorAll('.playing').forEach(e=>e.classList.remove('playing'));
    if(pos && pos.bank===draft.active && pos.bar===measure()-1){
      for(let i=0;i<5;i++)grid.children[17*i+1+pos.step].classList.add('playing');
    }
  }
  function disarm(){
    recording=false;
    $('record').setAttribute('aria-pressed',false);
  }
  $('record').onclick=()=>{
    recording=!recording;
    $('record').setAttribute('aria-pressed',recording);
    if(recording){
      draft.chain=$('chain').checked=false;
      stopPlayback();recording=true;
      $('record').setAttribute('aria-pressed',true);startPlayback();
    }else stopPlayback();
  };
  function put(bar,lane,step,e){
    snapshot();
    current().notes[bar][lane][step]=e;
    layers();save();
  }
  function layers(){
    if(displayBar!=='both')$('measure').value=Number(displayBar)+1;
    const bar=measure()-1;
    $('duplicate').disabled=bar===15;
    $('previous-bar').disabled=bar===0;
    $('next-bar').disabled=bar===draft.bars.length-1;
    const grid=document.createElement('div');
    grid.className='note-grid';
    const header=document.createElement('strong');
    header.textContent='Такт '+(bar+1);
    grid.append(header);
    for(let i=1;i<=16;i++){
      const label=document.createElement('span');
      label.textContent=i;grid.append(label);
    }
    current().notes[bar].forEach((row,lane)=>{
      const name=$('part').options[lane].text;
      const title=document.createElement('span');title.textContent=name;grid.append(title);
      row.forEach((e,i)=>{
        const b=document.createElement('button');
        b.textContent=e?(e.notes.map(noteName).join(' ')||'WAV'):'·';
        b.setAttribute('aria-pressed',!!e);
        b.setAttribute('aria-label',name+' · шаг '+(i+1)+' · '+b.textContent);
        b.onclick=()=>{
          if(part()!==lane){$('part').selectedIndex=lane;$('part').onchange();}
          if(!e && lane===3 && !sample)return $('sample').click();
          put(bar,lane,i,e?null:selected());
        };
        grid.append(b);
      });
    });
    document.querySelector('.layers').replaceChildren(grid);
  }

  // Five bass contours crossed with six attack patterns.
  const contours=[
    ['Основной тон',[0]],['Квинта',[0,7]],['Октава',[0,12]],
    ['Вверх и вниз',[0,7,12,7]],['Ломаная октава',[0,12,7,12]]
  ];
  const rhythms=[
    ['половинные',[0,8]],['четверти',[0,4,8,12]],['восьмые',[0,2,4,6,8,10,12,14]],
    ['синкопа',[0,6,10,14]],['3 + 3 + 2',[0,6,12]],['с затактом к следующему такту',[0,8,14,15]]
  ];
  options('left-style',contours.flatMap(([label])=>rhythms.map(([rhythm])=>label+' · '+rhythm)));
  function leftHand(row,n){
    const id=$('left-style').selectedIndex;
    const offsets=contours[Math.floor(id/rhythms.length)][1];
    const starts=rhythms[id%rhythms.length][1];
    starts.forEach((start,j)=>{
      row[start]=event([n-12+offsets[j%offsets.length]],(starts[j+1]??16)-start,j===0?90:72);
    });
  }
  function decorate(row,pitches){
    const top=pitches.at(-1);
    const notes=[[],[top,top+2,top],pitches.slice(0,3),pitches.slice(-3).reverse()][$('ornament').selectedIndex];
    if(!notes.length)return;
    for(let i=0;i<13;i++)if(row[i])row[i].d=Math.min(row[i].d,13-i);
    notes.forEach((n,j)=>row[13+j]=event([n],1,78));
  }
  const moods=[
    ['Тепло','maj7 m7 m7 9',[0,9,2,7],'Сравни септимы первого и второго аккордов. Попробуй удержать общие звуки.'],
    ['Ностальгия','m7 maj7 maj7 7',[0,8,3,7],'Задержись на последнем аккорде и вернись к минорной тонике.'],
    ['Простор','add9 sus2 sus4 Мажор',[0,5,7,7],'Послушай разрешение кварты в терцию в последней паре.'],
    ['Джаз','m7 13 maj7 9',[2,7,0,9],'Пройди II–V–I и заметь, как последний аккорд ведёт обратно ко второй ступени.'],
    ['Напряжение','m 11 sus4 7',[0,5,7,7],'Повтори верхний звук перед возвращением баса в тонику.']
  ];
  options('mood',moods.map(m=>m[0]));
  function changes(){
    const [,types,offsets,help]=moods[$('mood').selectedIndex];
    $('chord-help').textContent=help;
    return types.split(' ').map((type,i)=>({n:48+($('tonic').selectedIndex+offsets[i])%12,type}));
  }
  function progression(){
    $('changes').replaceChildren(...changes().map(({n,type})=>{
      const b=document.createElement('button');
      b.textContent=names[n%12]+(type==='Мажор'?'':type);
      b.onclick=()=>{
        $('part').selectedIndex=1;$('oct').value=3;
        $('quality').value=type;root=n;quality();audition(selected(),1);
      };
      return b;
    }));
  }
  $('tonic').onchange=$('mood').onchange=progression;
  progression();
  $('apply-chords').onclick=()=>{
    snapshot();
    if(draft.bars.length<4)resize(4);
    changes().forEach(({n,type},i)=>{
      const rows=current().notes[i];
      rows[0]=blank();rows[1]=blank();
      leftHand(rows[0],n);
      const pitches=chord(n,type);
      const mode=$('touch').selectedIndex;
      if(!mode)rows[1][0]=event(pitches,14);
      else for(let j=mode===1?2:0;j<16;j+=mode===1?4:2)
        rows[1][j]=event(mode===1?pitches:[pitches[(j/2)%pitches.length]],2);
      decorate(rows[1],pitches);
    });
    refresh();
    $('production').scrollIntoView();
  };

  // Playback, offline rendering and MIDI all use the same swung step boundaries.
  const at=(step,p)=>30/p.bpm*(Math.floor(step/2)+(step%2)*p.swing/100);
  function events(bank,bar,step,p=draft) {
    const data=p.banks[bank];
    const solo=p.mix.some(m=>m.solo);
    const result=[];
    p.mix.forEach(({mute,volume,solo:only},lane)=>{
      if(mute||!volume||solo&&!only)return;
      const hit=lane<5?data.bars[bar][lane][step]:0;
      const e=lane<5?(hit && event([],1,data.velocity[bar][lane][step]||(hit===1?38:110)))
        :data.notes[bar][lane-5][step];
      if(e)result.push({...e,lane,level:e.v/127*volume/100,seconds:at(step+(e.d||1),p)-at(step,p)});
    });
    return result;
  }
  function voice(ctx,buffers,out,e,t){
    const {lane,level,seconds}=e;
    if(lane<5||lane===8){
      if(lane===8 && (!sample||e.cut<0||e.end<=e.cut||e.cut>=sample.duration))return;
      const source=ctx.createBufferSource();
      source.buffer=lane===8?sample:buffers[trackSound(lane)];
      const gain=ctx.createGain();
      gain.gain.value=level;
      source.connect(gain).connect(out);
      if(lane===8)source.start(t,e.cut,e.end-e.cut);
      else source.start(t);
      return;
    }
    for(const n of e.notes){
      const hz=440*2**((n-69)/12);
      const osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type=lane===5?'sine':'triangle';
      osc.frequency.setValueAtTime(hz*(lane===5?1.6:1),t);
      osc.frequency.exponentialRampToValueAtTime(hz,t+.035);
      const peak=level*(lane===5?.55:.31)/Math.sqrt(e.notes.length);
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(peak,t+.006);
      gain.gain.exponentialRampToValueAtTime(peak*.38,t+seconds*.85);
      gain.gain.linearRampToValueAtTime(0,t+seconds);
      osc.connect(gain).connect(out);
      osc.start(t);osc.stop(t+seconds);
    }
  }
  function soundStep(ctx,buffers,out,bank,bar,step,time,p=draft) {
    for(const e of events(bank,bar,step,p))voice(ctx,buffers,out,e,time);
  }
  async function ready(){
    audio??=new AudioContext();
    await audio.resume();
    kit??=makeKit(audio);
  }
  async function audition(e,lane){
    await ready();
    voice(audio,kit,audio.destination,{...e,lane:lane+5,level:e.v/180,seconds:.7},audio.currentTime);
  }
  $('sample').onchange=async()=>{
    const file=$('sample').files[0];
    if(!file)return;
    try{
      await ready();
      sample=await audio.decodeAudioData(await file.arrayBuffer());
      $('sample-info').textContent=file.name+' · '+sample.duration.toFixed(2)+' с. После перезагрузки выбери файл снова.';
      $('cut').value=0;$('end-cut').value=sample.duration;
      $('part').selectedIndex=3;$('part').onchange();
    }catch{$('sample-info').textContent='Не удалось прочитать файл. Выбери WAV PCM.';}
  };
  $('listen-cut').onclick=()=>audition({...selected(),cut:number('cut'),end:number('end-cut')},3);
  function download(blob,ext){
    const link=document.createElement('a');
    link.download=genre.name+'-'+(draft.chain?draft.order:draft.active)+'.'+ext;
    link.href=URL.createObjectURL(blob);
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  $('mid').onclick=()=>{
    const notes=[],seq=sequence();
    const duration=at(seq.length*16,draft)*1000;
    seq.forEach(({bank,bar},i)=>{
      for(let j=0;j<16;j++){
        const t=1000*at(i*16+j,draft);
        for(const e of events(bank,bar,j)){
          const drum=e.lane<5;
          const pitches=drum?[[36,38,42,46,39][e.lane]]:e.notes;
          for(const m of pitches)notes.push({m,t,d:Math.min(duration-t,1000*e.seconds),
            v:Math.max(1,Math.round(e.level*127)),channel:drum?9:e.lane-5});
        }
      }
    });
    download(new Blob([midiFile({bpm:draft.bpm,duration,notes})],{type:'audio/midi'}),'mid');
  };
  $('wav').onclick=async()=>{
    const seq=sequence();
    const rate=48000;
    const length=Math.round(at(seq.length*16,draft)*rate);
    if(length>rate*300)return message('Для WAV сократи форму до пяти минут.');
    $('wav').disabled=true;
    try{
      const ctx=new OfflineAudioContext(1,length,rate);
      const buffers=makeKit(ctx),out=ctx.createGain();
      out.gain.value=.62;out.connect(ctx.destination);
      seq.forEach(({bank,bar},i)=>{
        for(let j=0;j<16;j++)soundStep(ctx,buffers,out,bank,bar,j,at(i*16+j,draft));
      });
      const rendered=await ctx.startRendering();
      download(waveFile(rendered.getChannelData(0),rate),'wav');
    }catch{message('Не удалось создать WAV. Попробуй более короткую форму.');}
    finally{$('wav').disabled=false;}
  };
  function install(p,bpm,swing){
    snapshot();
    draft.banks[draft.active]=structuredClone(p);
    draft.bpm=tempo.value=bpm;
    draft.swing=$('swing').value=swing;
    draft.chain=$('chain').checked=false;
    refresh();
    play.scrollIntoView({block:'center'});
  }
  async function demo(p,bpm,swing){
    stopPlayback();
    await ready();
    preview?.disconnect();
    preview=audio.createGain();preview.gain.value=.6;preview.connect(audio.destination);
    const model={banks:{A:p},bpm,swing,mix:draft.mix.map(()=>({volume:85}))};
    const t=audio.currentTime+.04;
    for(let i=0;i<p.bars.length*16;i++)
      soundStep(audio,kit,preview,'A',Math.floor(i/16),i%16,t+at(i,model),model);
  }
  function stopPreview(){preview?.disconnect();preview=null;}
  return {cursor,disarm,save,open,hit,resetDrums,layers,sequence,soundStep,pattern,event,chord,options,
    current,install,demo,stopPreview};
}
