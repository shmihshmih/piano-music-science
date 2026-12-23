'use strict';

function percussion(ctx) {
  const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.18),ctx.sampleRate);
  const channel=noise.getChannelData(0);
  for(let i=0;i<channel.length;i++) channel[i]=Math.random()*2-1;
  return (time,kind,out)=>{
    const kick=kind==='kick',hat=kind==='hat';
    const voice=kick?ctx.createOscillator():ctx.createBufferSource();
    const env=ctx.createGain();
    if(kick) {
      voice.frequency.setValueAtTime(130,time);
      voice.frequency.exponentialRampToValueAtTime(43,time+.095);
      voice.connect(env);
    } else {
      voice.buffer=noise;
      const filter=ctx.createBiquadFilter();
      filter.type='highpass';
      filter.frequency.value=hat?7200:1150;
      voice.connect(filter).connect(env);
    }
    env.gain.setValueAtTime(kick?.21:hat?.039:.093,time);
    env.gain.exponentialRampToValueAtTime(.0001,time+(hat?.055:.175));
    env.connect(out);
    voice.start(time);
    voice.stop(time+.18);
  };
}
