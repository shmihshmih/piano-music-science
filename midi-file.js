'use strict';

// Standard MIDI file, single track, 480 ticks per quarter. Preserve timing between attacks.
function midiFile(take) {
  const tempo=Math.round(60000000/take.bpm);
  const tick=ms=>Math.round(ms*480000/tempo);
  const events=take.notes.flatMap(n=>[[tick(n.t),144+(n.channel??0),n.m,n.v],[tick(n.t+n.d),128+(n.channel??0),n.m,0]]);
  events.sort((a,b)=>a[0]-b[0] || a[1]-b[1]);
  const data=[0,255,81,3,tempo>>16,tempo>>8,tempo];
  let prev=0;
  for(const [at,status,note,v] of events) {
    let dt=at-prev;
    const bytes=[dt&127];
    while(dt>>=7) bytes.unshift(128|(dt&127));
    data.push(...bytes,status,note,v);
    prev=at;
  }
  let tail=Math.max(0,tick(take.duration || 0)-prev);
  const rest=[tail&127];
  while(tail>>=7) rest.unshift(128|(tail&127));
  data.push(...rest,255,47,0);
  const size=data.length;
  return new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,1,224,77,84,114,107,size>>>24,size>>>16,size>>>8,size,...data]);
}
