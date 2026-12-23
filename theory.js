'use strict';
const voices=[
  [67,69,67,67],
  [64,65,62,64],
  [60,60,59,60],
  [48,53,55,48]
];
const demos={
  jump:[[60,64,67],[65,69,72],[67,71,74],[60,64,67]],
  close:[[60,64,67],[60,65,69],[59,62,67],[60,64,67]],
  duo:[[60],[59],[55],[59],[60]],
  four:voices[0].map((_,i)=>voices.map(v=>v[i])),
  borrow:[[48,60,64,67],[53,60,65,69],[53,60,65,68],[48,60,64,67]],
  altered:[[43,59,62,65,68],[48,60,64,67]],
  modulate:[[48,60,64,67],[45,60,64,69],[47,59,63,66,69],[40,59,64,68],[45,61,64,69],[47,59,63,66,69],[40,59,64,68]]
};
const bassLine=[48,50,52,50,48];
for(const name of ['jump','close','duo']) demos[name].forEach((chord,i)=>chord.push((name==='duo'?bassLine:voices[3])[i]));
document.querySelectorAll('[data-notation]').forEach(box=>{
  const name=box.dataset.notation;
  const line=upper=>demos[name].map((chord,i)=>{
    const row=name==='four'?chord.slice(upper?0:2,upper?2:4).reverse():upper?chord.slice(0,-1):chord.slice(-1);
    return row.map(writtenNote).join('+')+(i===4?'/w':'/q')+(i>=3?' |':'');
  }).join(' ');
  showMusic(box,line(true),line(false),'4/4',0,600);
});
function soundDemo(button,events) {
  const sustained=button.dataset.demo==='duo';
  togglePreview(button,(events.length+(sustained?3:0))*1.1,(start,out)=>events.forEach((chord,i)=>{
    chord.forEach(n=>tone(n,start+i*1.1,sustained && i===4?4.3:1,out,.16/Math.sqrt(chord.length)));
  }));
}
document.querySelectorAll('[data-demo]').forEach(button=>button.onclick=()=>{
  const rows=demos[button.dataset.demo];
  soundDemo(button,button.dataset.single?rows.map(c=>[c.at(-1)]):rows);
});
listen('chorale',button=>{
  const part=byId('satb').selectedIndex;
  soundDemo(button,demos.four.map(row=>part===0?row:part===5?[row[0],row[3]]:[row[part-1]]));
});
const instruments=[
  ['Флейта','C4–D7',60,'Внизу звук мягче, вверху ярче. Проверь, слышна ли низкая мелодия поверх аккордов.'],
  ['Гобой','B♭3–A6',60,'Двойная трость придаёт звуку характерный носовой оттенок. Представь сольную певучую линию.'],
  ['Скрипка','G3–A7',55,'Сравни протяжный смычок и короткое пиццикато.'],
  ['Виолончель','C2–C6',36,'Попробуй плотный низкий бас, затем перенеси его в певучий средний регистр.'],
  ['Фагот','B♭1–E♭5',36,'Сравни густую басовую опору и подвижный ответ в середине.']
];
options('instrument',instruments.map(x=>x[0]));
function describe() {
  stopExample();
  const [name,range,,tip]=instruments[byId('instrument').selectedIndex];
  byId('instrument-info').textContent=name+' · '+range+'. '+tip;
}
listen('instrument',describe,'change');
listen('listen-register',button=>togglePreview(button,5,(t,out)=>{
  const root=instruments[byId('instrument').selectedIndex][2];
  for(const k of [0,1]) [0,4,7,2,0].forEach((n,i)=>tone(root+12*k+n,t+k*2.5+i*.4,.37,out,.105));
}));
describe();
