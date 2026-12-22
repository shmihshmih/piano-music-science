'use strict';

// PCM, 16-bit mono. Render exactly the number of bars for seamless sampler loops.
function waveFile(samples,rate) {
  const bytes = 2*samples.length;
  const data = new DataView(new ArrayBuffer(44+bytes));
  const tag = (pos,s)=>[...s].forEach((ch,i)=>data.setUint8(pos+i,ch.charCodeAt(0)));
  const word = (pos,n)=>data.setUint32(pos,n,true);
  tag(0,'RIFF'); word(4,36+bytes); tag(8,'WAVEfmt '); word(16,16);
  data.setUint16(20,1,true); data.setUint16(22,1,true);
  word(24,rate); word(28,rate*2); data.setUint16(32,2,true); data.setUint16(34,16,true);
  tag(36,'data'); word(40,bytes);
  samples.forEach((s,i)=>data.setInt16(44+2*i,Math.round(32767*Math.min(1,Math.max(-1,s))),true));
  return new Blob([data.buffer],{type:'audio/wav'});
}
