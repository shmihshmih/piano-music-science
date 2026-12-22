'use strict';

// Diatonic degrees preserve letter names in altered and extended chords.
const roots = 'C C# Db D D# Eb E F F# Gb G G# Ab A A# Bb B'.split(' ');
const chordTypes = [
  ['', 'Мажор', [1,3,5], [0,4,7]],
  ['m', 'Минор', [1,3,5], [0,3,7]],
  ['dim', 'Уменьшённое', [1,3,5], [0,3,6]],
  ['aug', 'Увеличенное', [1,3,5], [0,4,8]],
  ['sus2', 'С секундой', [1,2,5], [0,2,7]],
  ['sus4', 'С квартой', [1,4,5], [0,5,7]],
  ['6', 'С секстой', [1,3,5,6], [0,4,7,9]],
  ['m6', 'Минор с секстой', [1,3,5,6], [0,3,7,9]],
  ['7', 'Доминантсептаккорд', [1,3,5,7], [0,4,7,10]],
  ['maj7', 'Большой мажорный', [1,3,5,7], [0,4,7,11]],
  ['m7', 'Малый минорный', [1,3,5,7], [0,3,7,10]],
  ['dim7', 'Уменьшённый септаккорд', [1,3,5,7], [0,3,6,9]],
  ['m7♭5', 'Полууменьшённый', [1,3,5,7], [0,3,6,10]],
  ['add9', 'С добавленной ноной', [1,3,5,9], [0,4,7,14]],
  ['9', 'Нонаккорд', [1,3,5,7,9], [0,4,7,10,14]],
  ['maj9', 'Большой мажорный с ноной', [1,3,5,7,9], [0,4,7,11,14]],
  ['m9', 'Малый минорный с ноной', [1,3,5,7,9], [0,3,7,10,14]]
];

function buildChord(root,kind,index=0) {
  const [suffix,name,degrees,steps] = chordTypes[kind];
  const base = letters.indexOf(root[0]);
  const pitches = degrees.map((degree,i)=>{
    const letter = base+degree-1;
    const diff = midiOf(root,4)+steps[i]-midiOf(letters[letter%7],4+Math.floor(letter/7));
    return letters[letter%7]+['bb','b','','#','##'][diff+2];
  });
  const symbol = spelled(root)+suffix+(index ? '/'+spelled(pitches[index]) : '');
  const notes = pitches.map(p=>midiOf(p,4));
  // Distribute the chosen bass and the remaining tones across two hands.
  const bass = 43+(notes[index]-43)%12;
  const hand = pitches.map((pitch,i)=>({pitch,m:59+(notes[i]-59+12)%12})).filter((_,i)=>i!==index);
  hand.sort((a,b)=>a.m-b.m);
  const write = (p,m)=>p+((m-midiOf(p,0))/12);
  const lower = write(pitches[index],bass);
  const upper = hand.map(h=>write(h.pitch,h.m));
  const fingers = hand.length===2 ? (hand[1].m-hand[0].m<=4 ? '13' : '15') :
    hand.length===3 ? (hand[1].m-hand[0].m<=3 ? '125' : '135') : '1235';
  const formula = degrees.map((d,i)=>{
    const delta = steps[i]-[0,2,4,5,7,9,11,12,14][d-1];
    return ['♭♭','♭','','♯'][delta+2]+d;
  });
  return {root,kind,index,symbol,name,pitches,steps,formula,lower,upper,fingers,keys:[bass,...hand.map(h=>h.m)]};
}
