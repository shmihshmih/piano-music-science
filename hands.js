'use strict';

// Keyboard coordinates count white keys starting at C2. Fingers follow the moving palm.
const motions=[
  ['Пять клавиш · две руки','01234321','12345432','54321234','Проверь, как на до встречаются первый палец правой и пятый левой.'],
  ['До мажор · вверх','01234567','12312345','54321321','Правая переносит большой палец после ми. Левая переносит третий через большой после соль. Поймай два разных момента.'],
  ['До мажор · вниз','76543210','54321321','12312345','Вниз первой меняет позицию левая рука. Правая проводит третий палец над большим после фа.'],
  ['Смена позиции · арпеджио','02474202','12353212','54212454','Следуй кистью к верхней до. Сначала сыграй по одному звуку и проверь расстояние до следующей клавиши.'],
  ['Фраза А · после ми','01234543','12312321','','Готовь большой палец, пока третий играет ми. После переноса останься во второй позиции.'],
  ['Фраза Б · после ре','01234543','12123432','','Перенеси большой палец на ми раньше. Сравни, каким пальцем удобно петь верхнее ля.'],
  ['Перекладывание рук','02474742','123-3-32','---2-2--','Правая играет до, ми и соль, а левая проходит над правой к до второй октавы. Подними запястье проходящей руки и заранее посмотри на цель.']
];
options('motion',motions.map(m=>m[0]));
const chosenMotion=new URLSearchParams(location.search).get('motion');
if(chosenMotion!==null && motions[chosenMotion]) byId('motion').selectedIndex=Number(chosenMotion);
const svg=byId('hand-stage');
const whites=Array.from({length:28},(_,i)=>36+12*Math.floor(i/7)+semitones[i%7]);
let frame=0, motion, sequence, active=-1;
const colors=['#28634f','#9a5522'];
const notes=(pattern,fingers,base)=>[...pattern].map((n,i)=>fingers[i] && fingers[i]!=='-'?
  {key:base+Number(n),finger:+fingers[i]}:null);
function build() {
  stopExample();
  motion=byId('motion').selectedIndex;
  const [,pattern,r,l,tip]=motions[motion];
  sequence=[notes(pattern,r,14),notes(pattern,l,motion===6?14:7)];
  byId('advice').textContent=tip;
  const voice=events=>events.map((n,i)=>(n?writtenNote(whites[n.key])+'/q/'+n.finger:'R/q')+(i%4===3?' |':'')).join(' ');
  const box=byId('hand-score');
  box.replaceChildren();
  showMusic(box,voice(sequence[0]),l?voice(sequence[1]):null,'4/4',0,780);
  if(motion===6) {
    for(const canvas of box.querySelectorAll('canvas')) {
      canvas.dataset.bassClef='treble';
      const bars=voice(sequence[0]).split('|'), bass=voice(sequence[1]).split('|');
      const i=[...box.querySelectorAll('.short-lines canvas')].indexOf(canvas);
      drawScore(canvas,parseVoice(i<0?voice(sequence[0]):bars[i]+' |'),'4/4',parseVoice(i<0?voice(sequence[1]):bass[i]+' |'));
    }
  }
  active=-1;
  paint(0);
}
function handShape(h,i,transition) {
  const events=sequence[h], dir=h?-1:1;
  if(!events.some(Boolean)) return '';
  const pose=j=>events[j] || events.slice(j).find(Boolean) || events.findLast(Boolean);
  const a=pose(i), b=pose((i+1)%events.length);
  const x=k=>15+k*30;
  const anchor=n=>x(n.key)-(n.finger-3)*dir*27;
  const crossing=motion===6 && h;
  const position=j=>crossing && j<2?x(10+j*3):anchor(pose(j));
  const cx=position(i)+(position((i+1)%events.length)-position(i))*transition;
  const lift=events[i]?0:22;
  const stroke=h?'#864b1d':'#21513f';
  const skin=h?'#f0c699':'#f9dbb9';
  const palm=195+lift;
  let fingers='';
  for(let f=1;f<=5;f++){
    const pressed=events[i]?.finger===f;
    const next=events[(i+1)%events.length];
    const fingerX=cx+(f-3)*dir*24;
    const y=[0,147,118,110,117,131][f]+lift+(pressed?-6:0);
    const start=pressed?x(a.key):position(i)+(f-3)*dir*27;
    const end=next?.finger===f?x(b.key):position((i+1)%events.length)+(f-3)*dir*27;
    const tip=start+(end-start)*transition;
    const root=palm+(f===1?38:f===5?9:0);
    const curve='M'+fingerX+' '+root+' Q'+(fingerX+(f-3)*dir*4)+' '+(y+28)+' '+tip+' '+y;
    fingers+='<path d="'+curve+'" stroke="'+stroke+'" stroke-width="23"/><path d="'+curve+'" stroke="'+(pressed?colors[h]:skin)+'" stroke-width="19"/>'+
      '<text font-size="16" text-anchor="middle" fill="'+(pressed?'white':stroke)+'" x="'+tip+'" y="'+(y+6)+'">'+f+'</text>';
  }
  return '<g stroke-linecap="round" fill="none"><path fill="'+skin+'" stroke="'+stroke+'" stroke-width="2" d="M'+(cx-31)+' 343 L'+(cx-37)+' '+(palm+82)+' Q'+(cx-85)+' '+(palm-20)+' '+cx+' '+(palm-17)+' Q'+(cx+85)+' '+(palm-20)+' '+(cx+37)+' '+(palm+82)+' L'+(cx+31)+' 343"/>'+fingers+'</g>';
}
function paint(i,transition=0) {
  frame=i;
  let black='';
  const keys=whites.map((m,k)=>{
    const h=sequence.findIndex(part=>part[i]?.key===k);
    if(isBlack(m+1)) black+='<rect x="'+(k*30+21)+'" width="18" height="89" rx="3" fill="#192d27"/>';
    return '<rect width="29" height="169" rx="3" x="'+k*30+'" fill="'+(colors[h]||'white')+'"/>'+
      (m%12===0?'<text x="'+(k*30+3)+'" y="24" font-size="13" fill="'+(h<0?'#285b47':'white')+'">'+writtenNote(m)+'</text>':'');
  }).join('');
  const order=sequence[1][i]?[0,1]:[1,0];
  svg.innerHTML='<rect width="840" height="348" fill="#17382e" rx="9"/>'+keys+black+order.map(h=>handShape(h,i,transition)).join('');
  if(i===active) return;
  active=i;
  byId('current').textContent='Шаг '+(i+1)+' / 8 · '+sequence.map((part,h)=>part[i]?
    (h?'Левая':'Правая')+' — '+midiLabel(whites[part[i].key])+', палец '+part[i].finger:'').filter(Boolean).join(' · ');
}
function playFrame(i,t,out,beat) {
  for(const part of sequence) if(part[i]) tone(whites[part[i].key],t,beat*.83,out,.11);
}
function step(n) {
  stopExample();
  const i=(frame+n+8)%8;
  paint(i);
  withSound((t,out)=>playFrame(i,t,out,.6),false);
}
listen('motion',build,'change');
listen('forward',()=>step(1));
listen('previous',()=>step(-1));
listen('beginning',()=>step(-frame));
for(const [id,i] of [['version-a',4],['version-b',5]]) listen(id,()=>{
  byId('motion').selectedIndex=i;
  build();
  byId('fingers').scrollIntoView();
});
listen('run',button=>{
  const beat=60/numeric('speed'), start=frame===7?0:frame;
  const count=(byId('repeat').checked?32:8)-start;
  togglePreview(button,count*beat,(t,out)=>{
    for(let n=0;n<count;n++) playFrame((start+n)%8,t+n*beat,out,beat);
    followSound(t,count*beat,elapsed=>{
      const pos=elapsed/beat, n=Math.floor(pos), ratio=Math.max(0,(pos-n-.55)/.45);
      paint((start+n)%8,n===count-1?0:ratio*ratio*(3-2*ratio));
    },()=>paint(frame));
  });
});
build();
