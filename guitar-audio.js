'use strict';
// Process the same short plucked phrase for repeatable A/B comparisons.
const pedals=rows(`
Noise Gate|Порог|Тихие участки ниже порога затихают.
Compressor|Сжатие|Уменьшает разницу громких и тихих атак.
Overdrive|Усиление|Мягко ограничивает пики.
Distortion|Усиление|Срезает вершины волны.
Fuzz|Насыщение|Приближает форму к прямоугольной.
Amplifier|Гейн|Усиливает и окрашивает сигнал перед кабинетом.
Cabinet|Срез верхов|Имитирует спад высоких частот динамика.
Equalizer|Яркость|Изменяет баланс низа и верха.
Wah-Wah|Размах|Двигает резонансный фильтр.
Chorus|Глубина|Добавляет слегка расстроенную копию.
Phaser|Глубина|Смешивает сигнал с копией со сдвигом фазы.
Flanger|Глубина|Очень короткая плавающая задержка создаёт гребенчатый спектр.
Delay|Повторы|Возвращает копии через 310 мс.
Reverb|Пространство|Смешивает множество затухающих отражений.
`);
const rack=pedals.map(()=>0);
const hz=m=>440*2**((m-69)/12);
const wave=x=>Math.sin(2*Math.PI*x);
function processRack(source,rate,knobs){
  const data=source.slice();
  knobs.forEach((v,id)=>{
    if(!v)return;
    const a=v/100, dry=data.slice(), state=[0,0,0,0];
    let low=0,band=0,peak=0;
    for(let i=0;i<data.length;i++){
      const x=dry[i], t=i/rate, lfo=.5+.5*wave(.84*t);
      const back=sec=>dry[i-Math.round(rate*sec)]||0;
      let y=x;
      switch(id){
        case 0: peak=Math.max(Math.abs(x),peak*.999); y=x*Math.min(1,peak/(.2*a))**4; break;
        case 1: peak=Math.max(Math.abs(x),peak*.999); y=x*(1+3*a)/(1+16*a*peak); break;
        case 2: y=.48*Math.tanh(x*(2+16*a));break;
        case 3: y=Math.max(-.42,Math.min(.42,x*(1+18*a)));break;
        case 4: y=.33*Math.tanh(x*(5+190*a));break;
        case 5: low+=.35*(x-low);y=.55*Math.tanh((x+.4*low)*(1+7*a));break;
        case 6: low+=(.53-.49*a)*(x-low);y=low;break;
        case 7: low+=.1*(x-low);y=low*(1-.8*a)+(x-low)*(1+4*a);break;
        case 8:{
          const f=2*Math.sin(Math.PI*(320+2100*a*lfo)/rate);
          low+=f*band;band+=f*(x-low-.23*band);y=.6*band;break;
        }
        case 9:y=(x+a*back(.018+.006*lfo))/(1+.5*a);break;
        case 10:{
          const k=.95-.8*lfo;
          let z=x;
          for(let j=0;j<4;j++){
            const tmp=-k*z+state[j];state[j]=z+k*tmp;z=tmp;
          }
          y=(x+a*z)/(1+a);break;
        }
        case 11:y=(x+a*back(.0004+.004*lfo))/(1+a);break;
        case 12:y=x+.76*a*(data[i-Math.round(.31*rate)]||0);break;
        case 13:
          for(const d of [.037,.0437,.0591,.0713,.0837])y+=a*.19*(data[i-Math.round(d*rate)]||0);
      }
      data[i]=y;
    }
  });
  return data;
}
function plot(id,data,bars=false){
  const canvas=byId(id);
  if(!canvas)return;
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.clearRect(0,0,w,h);c.lineWidth=2;c.strokeStyle='#ddeeac';c.fillStyle='#ffcf74';c.beginPath();
  const max=data.reduce((m,x)=>Math.max(m,Math.abs(x)),.001);
  data.forEach((x,i)=>{
    if(bars)c.fillRect(i*w/data.length+3,h,w/data.length-6,-x*h*.88/max);
    else c.lineTo(i*w/data.length,h/2-x*h*.43/max);
  });
  c.stroke();
}
function renderBuffer(out,time,seconds,generate,knobs=[],chart=''){
  const ctx=out.context, rate=ctx.sampleRate;
  const buf=ctx.createBuffer(1,Math.ceil(rate*seconds),rate);
  const raw=Float32Array.from({length:buf.length},(_,i)=>generate(i/rate)*Math.min(1,i/120,(buf.length-i)/500));
  const data=processRack(raw,rate,knobs);
  if(chart)plot(chart,data.slice(500,1800));
  const src=ctx.createBufferSource(), gain=ctx.createGain();
  buf.copyToChannel(data,0);src.buffer=buf;gain.gain.value=.29;
  src.connect(gain).connect(out);src.start(time);
}
function demoFX(knobs){
  withSound((time,out)=>renderBuffer(out,time,3.8,t=>{
    const i=Math.floor(t/.45),s=t% .45;
    if(i>3)return 0;
    const p=s*hz([45,52,55,48][i]);
    return (.38*wave(p)+.13*wave(2*p)+.09*wave(3*p)+.06*wave(5*p))*Math.exp(-5*s)*(i===1?.26:1);
  },knobs,'scope'));
}
function pluck(m,t,len,out,end=m,vibrato=false,volume=.12){
  const ctx=out.context,o=ctx.createOscillator(),g=ctx.createGain();
  o.type='triangle';o.frequency.setValueAtTime(hz(m),t);
  if(vibrato)for(let i=1;i<=Math.floor(len*20);i++)o.detune.linearRampToValueAtTime(30*wave(i/4),t+i/20);
  o.frequency.exponentialRampToValueAtTime(hz(end),t+len*.76);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.005);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g).connect(out);o.start(t);o.stop(t+len+.01);
}

