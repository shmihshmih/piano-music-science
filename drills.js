'use strict';

// Each step describes a hand position. A substitution changes fingers without another attack.
const pianoDrills = {
  scale:['До мажор · параллельно','Следи за двумя разными местами смены позиции. На пути вверх правая меняет позицию после ми и си, левая — после соль и до.'],
  contrary:['До мажор · расходящееся движение','Начни на двух соседних до в разных октавах. Веди руки в разные стороны и вернись. Диапазон здесь означает суммарный путь двух рук до поворота.'],
  thirds:['Гамма терциями · между руками','Держи расстояние в три ступени. Веди верхний голос правой, затем перенеси внимание на нижний.'],
  sixths:['Гамма секстами · между руками','Левая начинает с до, правая с ля. Подготовь первый перенос правой после си. Проверь каждую пару на одновременность.'],
  black:['Си мажор · чёрные клавиши','Расположи длинные пальцы на чёрных клавишах. В правой на подъёме подложи первый палец на ми, в левой перенеси четвёртый на фа-диез.'],
  short:['Короткие арпеджио','Сначала приготовь трезвучие. Переноси кисть вслед за звуком до верхней ноты и обратно.'],
  long:['Длинные арпеджио','На подъёме подготовь переход к следующему до заранее. Поиграй только два звука вокруг перехода, затем верни весь оборот.'],
  broken:['Ломаные арпеджио','Сперва найди крайние звуки каждой позиции. Переставляй пальцы в середине, сохраняя ровное движение.'],
  octaves:['Октавы','Перед каждой парой освобождай кисть. При неудобном охвате передай нижнюю ноту левой или выбери упражнение «Маленькая рука».'],
  trill:['Трель','Чередуй две соседние клавиши малым движением. Сравни пальцы 2–3 и 1–3. На последнем звуке спокойно остановись.'],
  tremolo:['Тремоло','Поочерёдно переноси опору между крайними звуками. Оставляй предплечью свободу поворота.'],
  repeat:['Репетиции','Сменяй пальцы на одной клавише. Давай ей вернуться после каждой атаки. Сравни равномерность при двух и трёх пальцах.'],
  slide:['Глиссандо · маршрут','Проследи путь вдоль белых клавиш. На проверке пройди их по одной удобными пальцами. Номер 3 показывает путь одного пальца в скольжении. Само скольжение разбери с педагогом.'],
  switch:['Беззвучная подмена','Возьми до первым пальцем. Не отпуская клавишу и не ударяя повторно, замени его третьим. На каждом втором шаге удерживай тот же звук.'],
  jump:['Скачки левой руки','Посмотри на цель до снятия баса. Перенеси руку и коснись новой клавиши без звука. Добавь атаку только после точного попадания.'],
  small:['Маленькая рука · делим октаву','Нижний звук берёт левая, верхний — правая. Собери октаву в два движения, затем одновременно. Попробуй другую аппликатуру без растяжения.']
};
const drillSpans = ['scale','contrary','thirds','sixths','black'];
const drillSide = ['Правая','Левая'];
// A voluntary benchmark for each class. The exam can also be taken on an acoustic instrument.
const technicalChecks=[
  ['repeat',2,48],['scale',2,52],['short',2,56],['switch',2,56],
  ['contrary',4,60],['long',2,66],['scale',4,76]
];
const technicalGoal=85;
function makeDrill(id,span) {
  const frames=[];
  const key=(m,f,h=0,held=false)=>({m,f:Number(f),h,held});
  const range=n=>Array.from({length:n},(_,i)=>i);
  const white=i=>60+12*Math.floor(i/7)+[0,2,4,5,7,9,11][(i%7+7)%7];
  const thereAndBack=n=>[...range(n),n,...range(n).reverse()];
  if(drillSpans.includes(id)) {
    const out=id==='contrary', black=id==='black';
    const end=7*span/(out?2:1), start=out?0:span===4?-14:-7;
    const interval={thirds:2,sixths:5}[id] ?? 7;
    for(const i of thereAndBack(end)) {
      const r=i+interval;
      const right=black?white(start+i)+11:white(start+r);
      const left=out?white(-7-i):black?white(start+i)-1:white(start+i);
      const rf=i===end && interval===7 ? 5 : '1231234'[r%7];
      const lf=out ? (i===end?5:'1231234'[i%7]) :
        black ? (i===0?4:'1321432'[i%7]) : (i===0?5:'1432132'[i%7]);
      frames.push([key(right,rf),key(left,lf,1)]);
    }
  } else if(['long','short','broken'].includes(id)) {
    const long=id==='long';
    const positions=id==='broken'?[0,2,1,3,2,0,1,3]:thereAndBack(long?6:3);
    for(const i of positions) {
      const m=60+12*Math.floor(i/3)+[0,4,7][i%3];
      frames.push([key(m,(long?'1231235':'1235')[i]),key(m-12,(long?'5421421':'5421')[i],1)]);
    }
  } else if(['octaves','small'].includes(id)) {
    for(const i of thereAndBack(3)) frames.push([key(white(i),id==='small'?5:1,id==='small'?1:0),key(white(i)+12,5)]);
  } else if(id==='switch') {
    for(let i=0;i<4;i++) frames.push([key(white(i),1)],[key(white(i),3,0,true)]);
  } else if(id==='jump') {
    for(let i=0;i<4;i++) frames.push([key(white(i)-24,5,1)],[key(white(i)-12,1,1)]);
  } else {
    const count=id==='trill'?9:id==='repeat'?12:8;
    for(const i of range(count)) {
      if(id==='repeat') frames.push([key(64,'321'[i%3])]);
      if(id==='trill') frames.push([key(62+2*(i%2),2+i%2)]);
      if(id==='tremolo') frames.push([key(60+7*(i%2),i%2?5:1)]);
      if(id==='slide') frames.push([key(white(i),3)]);
    }
  }
  return frames;
}

function readDrill(query) {
  const name=query.get('drill');
  const id=Object.hasOwn(pianoDrills,name)?name:'scale';
  const span=query.get('span')==='4'?4:2;
  const frames=makeDrill(id,span);
  const edit=query.get('edit') || '';
  if(/^(?:[01][1-5])+$/.test(edit) && edit.length===frames.flat().length*2) {
    frames.flat().forEach((n,i)=>{
      n.h=+edit[i*2];
      n.f=+edit[i*2+1];
    });
  }
  return {id,span,frames};
}
function drillQuery({id,span,frames},tempo) {
  const params=new URLSearchParams({drill:id,span,tempo});
  const encode=steps=>steps.flat().map(n=>''+n.h+n.f).join('');
  if(encode(frames)!==encode(makeDrill(id,span))) params.set('edit',encode(frames));
  return params;
}

function techniqueTask({id,span,frames}) {
  const events=[];
  frames.forEach((frame,beat)=>frame.forEach(({m,h,held})=>{
    if(!held) events.push({beat,beats:frames[beat+1]?.some(n=>n.held && n.m===m)?2:1,midi:m,hand:h?'left':'right'});
  }));
  const measures=[];
  for(let i=0;i<frames.length;i+=4) measures.push({beat:i,length:Math.min(4,frames.length-i),index:i/4,label:'Шаги '+(i+1)+'–'+Math.min(i+4,frames.length)});
  const work=pianoDrills[id][0]+(drillSpans.includes(id)?' · '+span+' окт.':'');
  return {events,measures,beats:frames.length,work,frames};
}

// Pick a clef for each short group so the entire range stays readable.
function drawDrillScore(container,frames,start=0,selected=-1) {
  container.replaceChildren();
  for(let i=start;i<frames.length;i+=4) {
    if(selected>=0 && i!==start) break;
    const group=frames.slice(i,i+4);
    const lines=drillSide.map((_,hand)=>group.map((frame,j)=>{
      const heads=frame.filter(n=>n.h===hand).sort((a,b)=>a.m-b.m).map(n=>({
        ...readScorePitch(writtenNote(n.m)),finger:n.f
      }));
      const note={beat:j,value:'q',...heads[0]};
      if(heads.length>1) note.chord=heads.slice(1);
      if(frames[i+j+1]?.some(n=>n.held)) note.tie=true;
      return note;
    }));
    const clefs=lines.map((line,h)=>{
      const keys=line.filter(n=>n.pitch).flatMap(noteHeads).map(midiNumber);
      return keys.length ? (Math.min(...keys)+Math.max(...keys)>=120?'treble':'bass') : h?'bass':'treble';
    });
    const canvas=document.createElement('canvas');
    canvas.width=390;
    const bassSteps=lines[1].filter(n=>n.pitch).flatMap(noteHeads).map(n=>locationOnStaff(n,0,clefs[1]).step);
    const topSteps=lines[0].filter(n=>n.pitch).flatMap(noteHeads).map(n=>locationOnStaff(n,0,clefs[0]).step);
    canvas.height=238+5*Math.max(0,Math.max(0,...topSteps)-10)+5*Math.max(0,-6-Math.min(0,...bassSteps));
    canvas.dataset.extraGap=24;
    canvas.dataset.bassClef=clefs[1];
    canvas.dataset.beatOffset=i;
    canvas.dataset.unbarred='';
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',group.map((fr,j)=>'Шаг '+(i+j+1)+' · '+fr.map(n=>drillSide[n.h]+' '+midiLabel(n.m)+' '+n.f).join(', ')).join('. '));
    lines.forEach(line=>line.push({bar:true,beat:group.length}));
    const at=drawScore(canvas,lines[0],null,lines[1],clefs[0]);
    if(selected>=0) {
      const pen=canvas.getContext('2d');
      pen.fillStyle='#57964027';
      pen.fillRect(at(selected-i)-25,0,50,canvas.height);
    }
    const block=document.createElement('div'), label=document.createElement('strong');
    label.textContent='Шаги '+(i+1)+'–'+(i+group.length);
    block.append(label,canvas);
    container.append(block);
  }
}
