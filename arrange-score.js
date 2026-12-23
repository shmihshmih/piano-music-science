'use strict';

const arrangeKeys = 'C Db D Eb E F Gb G Ab A Bb B'.split(' ');
const arrangeSigns = [0,-5,2,-3,4,-1,-6,1,-4,3,-2,5];
const songKeys = { 'fir-tree':5, 'little-tree':2, star:0, mary:0, frere:0, bridge:0, saints:0, deck:5, jingle:8 };
const arrangementLessons = jazzCourse.flatMap(([,group,rows])=>rows.map(
  ([id,name,pattern,chart,explain,task,settings])=>({id,group,name,pattern,chart,explain,task,...settings})
));
const exampleCharts = {
  classic:'C F G7 C', pop:'C Am F G', jazz:cadence, blues:'C7 F7 G7 C7'
};
const firCharts = {
  classic:'C,G7 C C,G7 C F,Dm E7,Am C,G7 C',
  pop:'C,G Am C,G C F,Dm Am,F C,G C',
  jazz:'Cmaj7,G9 Am7 Em7,Dm9 Cmaj7 Dm9,Fmaj7 E7,Am7 Dm9,G7 C6',
  blues:'C7,G7 C7 C7,G7 C7 F7 G7,F7 C7,G7 C7'
};
const mod12 = n=>(n%12+12)%12;
const nearestShift = n=>mod12(n+5)-5;
const barParts = line=>line.split('|').map(s=>s.trim()).filter(Boolean);
const durationAt = beats=>Object.keys(duration).find(key=>duration[key]===beats);
const noteAt = (m,pitch)=>({pitch,octave:(m-midiOf(pitch,0))/12});

// Keep diatonic spellings in the destination key, including C-flat in G-flat.
function scaleNames(key) {
  const names = (arrangeSigns[key]>0 ? keyboard : arrangeKeys).slice();
  const base = letters.indexOf(arrangeKeys[key][0]);
  semitones.forEach((s,i)=>{
    const letter=(base+i)%7;
    const pc=mod12(s+key);
    const diff=nearestShift(pc-semitones[letter]);
    names[pc]=letters[letter]+(diff<0?'b':diff>0?'#':'');
  });
  return names;
}
function shiftHead(head,shift,names) {
  if (!shift) return {...head};
  const m=midiNumber(head)+shift;
  return {...head,...noteAt(m,names[mod12(m)])};
}
function chordFor(symbol,shift,names,flavour) {
  const [,pitch,suffix] = symbol.replaceAll('♯','#').replaceAll('♭','b').split('/')[0].match(/^([A-G][b#]?)(.*)$/);
  const pc=mod12(midiOf(pitch,4)+shift);
  const root=shift ? names[pc] : pitch;
  const kind=({jazz:{'':'maj7',m:'m7','7':'9'},pop:{'':'add9',m:'m7'},blues:{'':'7',m:'m7'}})[flavour]?.[suffix] ?? suffix;
  const steps=chordTypes.find(c=>c[0]===kind)?.[3] ?? ({m11:[0,3,7,10,14,17],13:[0,4,7,10,14,21],'7b9':[0,4,7,10,13]})[kind];
  if (!steps) throw Error('Неизвестный аккорд '+symbol);
  const bass=pc+36;
  const spelling=names.slice();
  // Keep the third of E7 as G-sharp even when the surrounding key uses flats.
  const lettersFromRoot=[0,2,4,kind==='add9'?8:kind==='6'||kind==='m6'?5:6,8,kind==='m11'?10:12];
  steps.forEach((s,i)=>{
    const index=(letters.indexOf(root[0])+lettersFromRoot[i])%7;
    const diff=nearestShift(pc+s-semitones[index]);
    if(Math.abs(diff)<=2)spelling[mod12(pc+s)]=letters[index]+['bb','b','','#','##'][diff+2];
  });
  return {root,bass,steps,kind,spelling,symbol:spelled(root)+kind.replace('b','♭')};
}
function arrangementSource(cfg) {
  if(cfg.lesson) return {chart:cfg.lesson.chart, melody:cfg.lesson.upper, low:cfg.lesson.lower, key:0};
  if(cfg.source==='own') return {key:0, chart:cfg.own.map(b=>b.chord).join(' '),
    melody:cfg.own.map(b=>b.notes.map(n=>n+'/q').join(' ')).join(' | ')};
  if(cfg.source==='example') return {key:0,chart:exampleCharts[cfg.harmony],
    melody:'E4/q/1 A4/e/4 G4/e/3 F4/q/2 E4/q/1 | D4/e/1 E4/e/2 F4/q/3 A4/q/5 G4/q/4 | E4/q/3 G4/q/5 D4/q/2 C4/q/1 | C4/h/1 E4/q/3 C4/q/1'};
  const data=studyScores['song-'+cfg.source][0];
  const fir=cfg.source==='fir-tree';
  // Here the 2/4 songbook editions are read in augmentation, one bar to one bar.
  return {melody:data.tune, key:songKeys[cfg.source], factor:data.meter==='2/4'?2:1, pickup:fir,
    chart:fir?firCharts[cfg.harmony]:data.chart.split(' | ').map(s=>s.replaceAll(' ', ',')).join(' '),
    chordKey:fir?0:songKeys[cfg.source],flavour:fir?'classic':cfg.harmony};
}
function partInKey(line,shift,names,factor,meter) {
  const voice=parseVoice(line+' |');
  const fit=t=>meter===3 && t>2 ? 2+(t-2)/2 : t;
  const notes=[];
  for(const n of voice) {
    const beat=fit(n.beat*factor);
    if(n.bar) {notes.push({beat,bar:true});continue;}
    const length=fit((n.beat+duration[n.value])*factor)-beat;
    const value=durationAt(length);
    const event={...(n.pitch?shiftHead(n,shift,names):n),beat,value};
    if(n.chord) event.chord=n.chord.map(h=>shiftHead(h,shift,names));
    // A dotted half compressed to 2½ beats needs two tied values.
    if(length===2.5) {
      notes.push({...event,value:'h',tie:!!event.pitch},{...event,beat:beat+2,value:'e'});
    } else notes.push(event);
  }
  return notes;
}

// The hands use the same event format as music.js, including separate fingers for each chord head.
function arrangeNote(keys,beat,length,names,left,staccato=false) {
  const value=durationAt(length);
  if(!value) throw Error('Длительность '+length);
  if(!keys.length) return {beat,value};
  const fingering=chordFingers(keys,left);
  const heads=keys.map((m,i)=>({...noteAt(m,names[mod12(m)]),finger:+fingering[i]}));
  return {beat,value,staccato,...heads[0],...(heads.length>1?{chord:heads.slice(1)}:{})};
}
function chordFingers(keys,left) {
  const span=keys.at(-1)-keys[0];
  if(keys.length===1)return left?'5':'1';
  if(keys.length===2)return left?(span<=4?'31':span<7?'41':'51'):(span<=4?'13':span<7?'14':'15');
  if(keys.length===3)return left?'531':'135';
  return left?'5321':'1235';
}
function fingerStudy(voice,left) {
  // Keep the written fingering when supplied. For small groups, suggest a
  // position by ranking the pitches within the local phrase.
  const line=voice.filter(n=>n.pitch);
  for(let i=0;i<line.length;i++) {
    const n=line[i];
    if(n.finger)continue;
    if(n.chord) {
      const heads=noteHeads(n);
      const fingers=chordFingers(heads.map(midiNumber),left);
      heads.forEach((head,j)=>head.finger=+fingers[j]);
    } else {
      const window=line.slice(Math.max(0,i-2),i+3).map(midiNumber);
      const lo=Math.min(...window),hi=Math.max(...window);
      const finger=lo===hi?3:1+Math.round(4*(midiNumber(n)-lo)/(hi-lo));
      n.finger=left?6-finger:finger;
    }
  }
}
function upperKeys(chord,level) {
  const [root,third,fifth,seventh,ninth,sixth]=chord.steps;
  const pitches=level===0?[third,seventh??fifth]:seventh==null?[root,third,fifth]:
    [third,seventh,sixth??ninth??fifth,...(level===2?[sixth?ninth:root]:[])];
  return [...new Set(pitches.map(p=>60+mod12(chord.bass+p)))].sort((a,b)=>a-b);
}
function blockKeys(c,level) {
  const intervals=level===0?[0]:level===2 && c.kind==='add9'?[0,2,4,7]:c.steps.slice(0,level===2?4:3);
  return intervals.map(s=>c.bass+s);
}
function leftPart(pattern,barIndex,chords,next,cfg,names) {
  const grid=pattern.grids[barIndex%pattern.grids.length];
  const unit=pattern.meter/grid.length;
  const simple=cfg.level===0, full=cfg.level===2;
  const notes=[];
  const pedal=36+cfg.key;
  const walking=pattern.id==='walk';
  const staccato=['march','stride','rag','reggae','stop','funk','disco','comp','waltz','air'].includes(pattern.id);
  for(let i=0;i<grid.length;) {
    const beat=i*unit;
    const second=chords.length>1 && beat>=2;
    const chord=chords[second?1:0];
    const {bass:r,steps}=chord;
    const [,third,fifth]=steps;
    const seventh=steps[3]<12?steps[3]:undefined;
    const ninth=chord.kind==='add9'?14:steps[4];
    const top=seventh??fifth;
    const guide=c=>[c.bass+c.steps[1],c.bass+(c.steps[3]<12?c.steps[3]:c.steps[2])];
    const higher=keys=>keys.map(m=>48+mod12(m)).sort((a,b)=>a-b);
    const above=higher([r,r+third,r+(seventh??fifth)]);
    const x=[r+third,r+fifth];
    const j=guide(chord);
    const pitches={
      1:[r],3:[r+third],5:[r+fifth],6:[r+9],7:[r+(seventh??10)],8:[r+12],
      b:[r+10],D:[r+12+third],A:[next.bass-1],B:[next.bass+13],
      P:[pedal],T:[pedal+7],U:[pedal+12],
      Q:[r,r+fifth],S:[r,r+9],V:[r,r+10],
      X:full?[r+third,r+fifth,r+12]:x,Y:[r+third,r+9],
      K:blockKeys(chord,cfg.level),
      J:full?higher([r+third,r+top,r+(ninth??12)]):j,H:above,N:guide(next),'.':[]
    };
    let code=grid[i];
    if(second && beat===2 && code==='5' && ['two','walk','walk-down','stride','rag','march','bossa','funk'].includes(pattern.id)) code='1';
    let end=i+1;
    while(end<grid.length && (grid[end]==='-' || (code==='.' && grid[end]==='.'))) end++;
    if(code==='.' && (end-i)*unit===3.5) end=i+1;
    // Split long held notes at a harmonic change. The pedal remains fixed.
    if(chords.length===2 && beat<2 && end*unit>2 && (code==='1'||code==='K')) {
      notes.push(arrangeNote(pitches[code],beat,2-beat,chord.spelling,true));
      const c=chords[1];
      notes.push(arrangeNote(code==='1'?[c.bass]:blockKeys(c,cfg.level),2,end*unit-2,c.spelling,true));
      i=end;
      continue;
    }
    let keys=pitches[code];
    // On a descending bass change approach by step instead of jumping from
    // the fifth down more than an octave to the chromatic neighbour.
    if(walking && chords.length===1 && next.bass<=r) {
      if(code==='3')keys=[r+(seventh??10)-12];
      if(code==='5')keys=[r-5];
    }
    if(simple && keys.length>1) keys=[['Q','S','V','Y'].includes(code)?keys.at(-1):keys[0]];
    if(simple && ['D','8','U'].includes(code)) keys=[keys[0]-(code==='D'?12:5)];
    const spelling=code==='N'?next.spelling:'ABPTU'.includes(code)?names:chord.spelling;
    const note=arrangeNote(keys,beat,(end-i)*unit,spelling,true,staccato);
    if(code==='A' && next.root.length===1)Object.assign(note,noteAt(keys[0],keyboard[mod12(keys[0])]));
    if(keys.length===1) {
      note.finger=({1:5,3:3,5:pattern.id==='alberti'?1:2,6:2,7:2,8:1,D:2,b:1,P:5,T:2,U:1,A:4,B:4})[code]??2;
      if(walking||pattern.id==='walk-down')delete note.finger;
    }
    notes.push(note);
    i=end;
  }
  notes.push({beat:pattern.meter,bar:true});
  return notes;
}
function rightPart(chords,meter,level) {
  const notes=[];
  chords.forEach((c,i)=>{
    const start=i*2, length=(i===chords.length-1?meter:2)-start;
    const keys=upperKeys(c,level);
    notes.push(arrangeNote(keys,start,length,c.spelling,false));
  });
  return [...notes,{beat:meter,bar:true}];
}
function adaptMelody(notes,chords,cfg,names) {
  if(cfg.style==='ragtime' && notes[0].pitch && notes[1].pitch && notes[0].value==='q' && notes[1].value==='q') {
    notes[0].value='e';
    notes[1].beat=.5;
    notes.splice(2,0,{...notes[1],beat:1.5,value:'e'});
  }
  if(cfg.level===2) for(const n of notes) {
    if(!n.pitch||n.chord||n.beat%2||n.tie) continue;
    const chord=chords[n.beat>=2?chords.length-1:0];
    const m=midiNumber(n);
    const interval=[3,4,5,7].find(d=>m-d>=60 && chord.steps.some(s=>mod12(m-d)===mod12(chord.bass+s)));
    if(interval) {
      const pair=arrangeNote([m-interval,m],n.beat,duration[n.value],names,false);
      Object.assign(n,pair);
    }
  }
}
function arrangeBars(cfg) {
  const source=arrangementSource(cfg);
  const pattern=patterns.find(p=>p.id===cfg.pattern);
  const meter=pattern.meter;
  const names=scaleNames(cfg.key);
  const harmonyShift=cfg.key-(source.chordKey??source.key);
  const chart=source.chart.split(' ').map(row=>row.split(',').map(s=>chordFor(s,harmonyShift,names,source.flavour)));
  for(const chord of chart.flat()) {
    if(pattern.id==='nocturne' && chord.bass>=44) chord.bass-=12;
    if(pattern.id==='walk' && chord.bass<38) chord.bass+=12;
    if(pattern.id==='walk-down' && chord.bass===47) chord.bass-=12;
  }
  const melody=source.melody?barParts(source.melody):[];
  const low=source.low?barParts(source.low):[];
  let shift=nearestShift(cfg.key-source.key);
  if(!cfg.lesson && melody.length) {
    const lowest=Math.min(...parseVoice(source.melody).filter(n=>n.pitch).map(midiNumber));
    if(lowest+shift<60) shift+=12;
  }
  const pickup=source.pickup?melody.shift():null;
  const bars=chart.map((chords,i)=>{
    const next=chart[(i+1)%chart.length][0];
    const left=low.length?partInKey(low[i],shift,names,1,meter):leftPart(pattern,i,chords,next,cfg,names);
    let right;
    if(cfg.right==='free') right=[{beat:0,value:meter===3?'dh':'w'},{beat:meter,bar:true}];
    else if(cfg.right==='chords'||!melody.length) right=rightPart(chords,meter,cfg.level);
    else {
      right=partInKey(melody[i],shift,names,source.factor||1,meter);
      if(right.at(-1).beat<meter) {
        const beat=right.pop().beat;
        right.push({beat,value:durationAt(meter-beat)},{beat:meter,bar:true});
      }
      if(!cfg.lesson) adaptMelody(right,chords,cfg,names);
    }
    fingerStudy(left,true);
    fingerStudy(right,false);
    const section=cfg.lesson?.section;
    const part=section===8?['A₁','A₂','B','A₃'][Math.floor(i/8)]:
      section===4?(i<4?'Вопрос':'Твой ответ'):chart.length===12&&cfg.lesson?'Строка '+(1+Math.floor(i/4)):'';
    return {right,left,chords,meter,number:i+1,length:meter,part};
  });
  if(pickup && cfg.right==='melody') {
    const right=partInKey(pickup,shift,names,2,meter);
    bars.unshift({right,left:[{beat:0,value:'q'},{beat:1,bar:true}],chords:[],meter,number:0,length:1,part:''});
  }
  return bars;
}
