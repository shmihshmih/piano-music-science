'use strict';

function setupEffects() {
  const faders=[
    ['Частота, Гц',80,8000,800,10],['Подъём, дБ',-12,12,5,1],
    ['Порог компрессора, дБ',-48,0,-18,1],['Панорама, слева направо',-1,1,0,.1],
    ['Задержка, %',0,60,22,1],['Реверберация, %',0,60,15,1],['Сатурация, %',0,100,0,1]
  ];
  const sliders=faders.map(([name,min,max,value,step])=>{
    const label=document.createElement('label');
    const slider=document.createElement('input');
    const number=document.createElement('b');
    Object.assign(slider,{type:'range',min,max,step,value});
    slider.style.width='100%';
    label.append(name+' · ',number,slider);
    byId('mix-faders').append(label);
    return slider;
  });
  let live;
  function update() {
    const [freq,boost,threshold,pan,delay,space,drive]=sliders.map(slider=>{
      slider.previousElementSibling.textContent=slider.value;
      return Number(slider.value);
    });
    const canvas=byId('eq-curve'), ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle='#8ba89c';
    ctx.beginPath();ctx.moveTo(20,59);ctx.lineTo(820,59);ctx.stroke();
    ctx.fillStyle='#fcfdf9';ctx.font='16px system-ui';
    ['80 Гц','800 Гц','8 кГц'].forEach((label,i)=>ctx.fillText(label,20+375*i,126));
    ctx.beginPath();
    for(let i=0;i<=800;i++) {
      const ratio=80*100**(i/800)/freq;
      const x=(ratio-1/ratio)**2;
      const a=10**(boost/20);
      const gain=10*Math.log10((x+a)/(x+1/a));
      ctx.lineTo(20+i,59-4*gain);
    }
    ctx.strokeStyle='#ddeeac';ctx.lineWidth=3;ctx.stroke();
    if(!live) return;
    live.filter.frequency.value=freq;
    live.filter.gain.value=boost;
    live.compressor.threshold.value=threshold;
    live.pan.pan.value=pan;
    live.echo.gain.value=delay/100;
    live.room.gain.value=space/100;
    live.saturation.curve=Float32Array.from({length:1025},(_,i)=>{
      const x=i/512-1;
      return drive ? Math.tanh((1+drive/16)*x)/(1+drive/45) : x;
    });
  }
  byId('mix-faders').addEventListener('input',update);
  listen('flat',()=>{sliders.forEach((s,i)=>s.value=[800,0,0,0,0,0,0][i]);update();});
  update();
  for(const id of ['dry','wet']) listen(id,button=>togglePreview(button,5.3,(t,out)=>{
    const ctx=out.context;
    let input=out;
    if(id==='wet') {
      const filter=ctx.createBiquadFilter(), compressor=ctx.createDynamicsCompressor();
      const pan=ctx.createStereoPanner(), delay=ctx.createDelay(), reverb=ctx.createConvolver();
      const echo=ctx.createGain(),room=ctx.createGain(),saturation=ctx.createWaveShaper();
      filter.type='peaking'; filter.Q.value=1;
      compressor.ratio.value=5;compressor.knee.value=0;
      delay.delayTime.value=.375;
      const impulse=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const channel=impulse.getChannelData(0);
      for(let i=0;i<channel.length;i++) channel[i]=(2*Math.random()-1)*(1-i/channel.length)**3;
      reverb.buffer=impulse;
      filter.connect(saturation).connect(compressor).connect(pan).connect(out);
      compressor.connect(delay).connect(echo).connect(pan);
      compressor.connect(reverb).connect(room).connect(pan);
      live={filter,compressor,pan,echo,room,saturation};
      update();
      input=filter;
      function show(value) {
        byId('reduction').value=value;
        byId('db').textContent=value.toFixed(1)+' дБ';
      }
      followSound(t,5.3,()=>show(-compressor.reduction),()=>{live=null;show(0);});
    }
    [60,64,67,72,71,67,64,60].forEach((m,i)=>tone(m,t+i*.5,.43,input,i%3?.06:.19));
  }));
  const freqs=[125,500,2000,6000];
  let hidden=pick(freqs);
  for(const hz of freqs) {
    const button=document.createElement('button');
    button.className='button';
    button.textContent=hz+' Гц';
    button.onclick=()=>byId('noise-answer').textContent=hz===hidden?'Верно! Усилена область '+hz+' Гц.':hz>hidden?'Послушай ниже.':'Послушай выше.';
    byId('frequencies').append(button);
  }
  listen('next-noise',()=>{stopExample();hidden=pick(freqs.filter(f=>f!==hidden));byId('noise-answer').textContent='';});
  for(const id of ['base-noise','quiz-noise']) listen(id,b=>togglePreview(b,1.7,(t,out)=>{
    const ctx=out.context,source=ctx.createBufferSource(), gain=ctx.createGain();
    const noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*1.6),ctx.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=(Math.random()*2-1)*.025;
    source.buffer=noise;
    const eq=ctx.createBiquadFilter();
    eq.type='peaking';eq.frequency.value=hidden;eq.gain.value=id==='base-noise'?0:14;
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(1,t+.05);
    gain.gain.setValueAtTime(1,t+1.5);
    gain.gain.linearRampToValueAtTime(0,t+1.6);
    source.connect(eq).connect(gain).connect(out);
    source.start(t);
  }));
}
setupEffects();

const phases = [
  [0,0,0,'Клавиша свободна. Демпфер касается струны.'],
  [-3,6,6,'Клавиша поворачивается. Толкатель поднимает молоточек.'],
  [-4,10,9,'Молоточек долетает до струны и ударяет её.'],
  [-4,2,9,'Молоточек отскочил. Струна звучит.']
];
function phase(index) {
  byId('motion-steps').querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  const [key,angle,lift,text] = phases[index];
  byId('lever').setAttribute('transform','rotate('+key+' 199 172)');
  byId('hammer').setAttribute('transform','rotate('+angle+' 488 118)');
  byId('push').setAttribute('transform','translate('+(index>1 ? 24 : 0)+' '+(-lift)+')');
  byId('damper').setAttribute('transform','translate(0 '+(-lift)+')');
  byId('phase').textContent = text;
}
byId('motion-steps').querySelectorAll('button').forEach((button,index)=>{
  button.onclick=()=>{stopExample();phase(index);};
});
function instrumentType() {
  const [title,detail,task]=[
    ['Горизонтальные струны','Молоточек ударяет снизу и возвращается под действием тяжести. Репетиционный рычаг помогает подготовить повторный удар ещё до полного возврата клавиши.','Медленно повтори одну ноту. Сравни полный возврат клавиши и частичный. Где повтор ещё получается тихим?'],
    ['Вертикальные струны','Молоточек движется к струне почти горизонтально. Возврату помогает пружина. Для нового удара клавиша обычно должна подняться выше, чем на рояле.','Найди точку, где механизм снова готов к удару. Сравни повтор одним пальцем и смену пальцев.'],
    ['Молоточки и датчики','У цифрового фортепиано с молоточковой клавиатурой груз создаёт сопротивление при движении. Электроника по сигналам датчиков определяет атаку и управляет воспроизведением записанного или моделируемого звука.','Открой проверку динамики. При одной громкости динамиков сравни три скорости нажатия. Затем измени чувствительность инструмента и повтори.']
  ][byId('piano-type').selectedIndex];
  byId('type-title').textContent=title;
  byId('type-detail').textContent=detail;
  byId('type-test').textContent=task;
  if(byId('piano-type').selectedIndex===2) {
    const link=document.createElement('a');
    link.href='training.html#velocity';
    link.textContent='Проверить динамику →';
    byId('type-test').append(' ',link);
  }
}
listen('piano-type',instrumentType,'change');
instrumentType();
listen('action-play',button => togglePreview(button,5,(t,out) => {
  tone(60,t+2,2.9,out);
  let current = -1;
  followSound(t,5,s => {
    const next = s<1 ? 0 : s<2 ? 1 : s<2.35 ? 2 : 3;
    if (current!==next) phase(current=next);
  },()=>phase(0));
}));

const format = f => f.toLocaleString('ru',{maximumFractionDigits:2});
function compareStrings() {
  const hz=+byId('resonator').value;
  const harmonic=Math.round(hz/220), partial=220*harmonic;
  byId('partial-line').setAttribute('d','M120 29h'+(480*partial/900));
  byId('string-line').setAttribute('d','M120 73h'+(480*hz/900));
  byId('resonance-readout').textContent=harmonic+'-я гармоника · '+partial+' Гц. Вторая струна · '+format(hz)+' Гц. Разница · '+format(Math.abs(partial-hz))+' Гц.';
}
listen('resonator',compareStrings,'change');
compareStrings();
const frequency = () => +byId('freq').value;
options('freq', [45,57,60,69,72,81].map(midi => {
  const f = 440*2**((midi-69)/12);
  return [f,midiLabel(midi)+' · '+format(f)+' Гц'];
}));
byId('freq').value = '440';
const preset = [100,46,22,14,9,6];
const sliders = preset.map((value,i) => {
  const label = document.createElement('label');
  label.className = 'check';
  label.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;margin:.55rem 0;font-size:.92rem';
  label.innerHTML = '<span></span><input style="width:100%" type="range" min="0" max="100">';
  byId('mix').append(label);
  const input = label.lastElementChild;
  input.value = value;
  input.oninput = updateMix;
  return input;
});
function plot(id,fn,fill=false) {
  const canvas = byId(id);
  const {width:w,height:h} = canvas;
  const g = canvas.getContext('2d');
  g.clearRect(0,0,w,h);
  g.strokeStyle = '#527567';
  for(let i=0;i<=10;i++) line(g,w*i/10,0,w*i/10,h);
  line(g,0,h/2,w,h/2);
  g.beginPath();
  for(let x=0;x<=w;x++) g.lineTo(x,h/2-fn(x/w)*h*.46);
  g.fillStyle = g.strokeStyle = '#ddeeac';
  g.lineWidth = 3;
  if (fill) {
    for(let x=w;x>=0;x--) g.lineTo(x,h/2+fn(x/w)*h*.46);
    g.fill();
  } else g.stroke();
}
let live;
function amplitudes() { return sliders.map(input => +input.value/100); }
function updateMix() {
  const values = amplitudes();
  const sum = Math.max(1,values.reduce((a,b)=>a+b,0));
  sliders.forEach((s,i) => {
    const f = frequency()*(i+1);
    s.previousElementSibling.textContent = format(f)+' Гц · '+s.value+'%';
    if (live) {
      live[i].osc.frequency.setTargetAtTime(f,audio.currentTime,.01);
      live[i].gain.gain.setTargetAtTime(values[i]*.05,audio.currentTime,.01);
    }
  });
  plot('scope',x => values.reduce((y,v,i)=>y+v*Math.sin(2*Math.PI*frequency()*(i+1)*x*.01),0)/sum);
}
listen('freq',updateMix,'change');
for (const id of ['sine','rich']) listen(id,()=>{
  sliders.forEach((s,i)=>s.value = id==='sine' && i ? 0 : preset[i]);
  updateMix();
});
updateMix();

function sineTone(f,volume,start,seconds,destination) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const fade = audio.createGain();
  osc.frequency.value = f;
  gain.gain.value = volume;
  fade.gain.setValueAtTime(0,start);
  fade.gain.linearRampToValueAtTime(1,start+.018);
  fade.gain.setValueAtTime(1,start+seconds-.04);
  fade.gain.linearRampToValueAtTime(0,start+seconds);
  osc.connect(gain).connect(fade).connect(destination);
  osc.start(start);
  osc.stop(start+seconds);
  const cancel = end => osc.stop(end);
  exampleVoices.add(cancel);
  osc.onended = () => {exampleVoices.delete(cancel); fade.disconnect();};
  return {osc,gain};
}
listen('wave-play',button => togglePreview(button,5,(start,out) => {
  const analyser = audio.createAnalyser();
  analyser.fftSize = 4096;
  analyser.smoothingTimeConstant = .4;
  analyser.maxDecibels = -20;
  analyser.connect(out);
  const bins = new Uint8Array(analyser.frequencyBinCount);
  live = amplitudes().map((a,i)=>sineTone(frequency()*(i+1),a*.05,start,5,analyser));
  const graph = byId('spectrum').getContext('2d');
  const {width,height} = graph.canvas;
  graph.clearRect(0,0,width,height);
  let x=0;
  followSound(start,5,s => {
    analyser.getByteFrequencyData(bins);
    const end = Math.ceil(s*width/5);
    for(let y=0;y<height;y++) {
      const bin = Math.round(y*6000/height*analyser.fftSize/audio.sampleRate);
      graph.fillStyle = 'rgba(221,238,172,'+bins[bin]/255+')';
      graph.fillRect(x,height-1-y,end-x,1);
    }
    x=end;
  },()=>{live=null; analyser.disconnect();});
}));
function beatsGraph() {
  const d = +byId('delta').value;
  byId('beat-info').textContent = '440 и '+format(440+d)+' Гц · '+format(d)+' биений/с';
  plot('envelope',x => Math.abs(Math.cos(Math.PI*d*x*2)),true);
}
listen('delta',()=>{stopExample(); beatsGraph();},'input');
beatsGraph();
listen('beat-play',button => togglePreview(button,4,(start,out) => {
  [440,440+Number(byId('delta').value)].forEach(f=>sineTone(f,.075,start,4,out));
}));

function tuning() {
  const [n,a,b] = [[4,5,4],[3,6,5],[7,3,2],[12,2,1]][byId('interval').selectedIndex];
  const natural = 220*a/b;
  const tempered = 220*2**(n/12);
  byId('ratios').textContent = 'Нижняя нота 220 Гц. При отношении '+a+' к '+b+' верхняя звучит на '+format(natural)+' Гц. В темперации — '+format(tempered)+' Гц. Разница составляет '+format(Math.abs(1200*Math.log2(tempered/natural)))+' центов. В полутоне 100 центов.';
  return {just:natural,equal:tempered};
}
listen('interval',()=>{stopExample(); tuning();},'change');
tuning();
for (const id of ['just','equal']) listen(id,button => togglePreview(button,4,(time,out) => {
  [220,tuning()[id]].forEach(f => preset.forEach((_,i)=>sineTone(f*(i+1),.064/(1+i*.7),time,4,out)));
}));
