'use strict';

function velocityChart(notes,label,columns=notes.length) {
  const box=document.createElement('div');
  box.className='velocity-chart';
  box.tabIndex=0;
  const width=Math.max(360,columns*13+50);
  box.style.setProperty('--plot-width',width+'px');
  const dx=(width-40)/columns;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 '+width+' 155');
  svg.setAttribute('role','img');
  svg.setAttribute('aria-label',label+'. Значения атак по порядку '+notes.map(n=>n.v).join(', '));
  let marks='';
  for(const v of [0,64,127]) marks+='<path stroke="#b8cdbb" d="M32 '+(140-v)+'H'+width+'"/><text x="3" y="'+(144-v)+'" font-size="12" fill="#285b47">'+v+'</text>';
  notes.forEach((n,i)=>{
    const x=35+i*dx;
    const v=Math.max(1,Math.min(127,Number(n.v)||1));
    const fill=n.extra?'#b34027':n.hand==='left'?'#935314':'#24604b';
    marks+='<rect x="'+x+'" y="'+(140-v)+'" width="'+(dx-3)+'" height="'+v+'" rx="2" fill="'+fill+'"><title>№ '+(i+1)+' · '+writtenNote(+n.m)+' · '+v+'</title></rect>';
  });
  svg.innerHTML=marks;
  box.append(svg);
  return box;
}

function compareDynamics(a,b) {
  const plots=byId('take-graphs');
  plots.replaceChildren();
  if(a===b) return;
  const columns=Math.max(a.notes.length,b.notes.length);
  for(const [t,name] of [[a,'A'],[b,'Б']]) {
    const label='Запись '+name+' · атаки по порядку нажатий';
    plots.append(label,velocityChart(t.notes,label,columns));
  }
  const [first,second]=plots.children;
  for(const [a,b] of [[first,second],[second,first]]) a.onscroll=()=>{b.scrollLeft=a.scrollLeft;};
}

// Multiple simultaneous notes count as a single onset when measuring the pulse.
function intervalReport(targets,beatMs) {
  const groups=new Map();
  for(const n of targets) {
    if(!groups.has(n.beat)) groups.set(n.beat,[]);
    if(Number.isFinite(n.actual)) groups.get(n.beat).push(n.actual);
  }
  const times=[...groups].map(([beat,values])=>({beat,at:values.length?values.reduce((a,b)=>a+b)/values.length:null}));
  return times.slice(1).flatMap(({beat,at},i)=>{
    const prev=times[i];
    if(at===null || prev.at===null) return [];
    const expected=(beat-prev.beat)*beatMs;
    const delta=at-prev.at-expected;
    return [{beat,delta:Math.round(delta),even:Math.abs(delta)<=.15*expected}];
  });
}

function balanceReport(panel,targets) {
  const shared=new Map();
  for(const n of targets) {
    if(!shared.has(n.beat)) shared.set(n.beat,{right:[],left:[]});
    if(n.actual!==undefined) shared.get(n.beat)[n.hand].push(n.velocity);
  }
  const pairs=[...shared.values()].filter(g=>g.left.length && g.right.length);
  if(!pairs.length) return;
  const label=document.createElement('label'), select=document.createElement('select');
  select.add(new Option('Правая партия','right'));
  select.add(new Option('Левая партия','left'));
  label.append('На первом плане ',select);
  const controls=document.createElement('div'), result=document.createElement('output');
  controls.className='controls';
  controls.append(label,result);
  panel.append(controls);
  function evaluate() {
    const lead=select.value, other=lead==='right'?'left':'right';
    const clear=pairs.filter(g=>Math.max(...g[lead])-Math.max(...g[other])>=15).length;
    result.textContent='Баланс · '+Math.round(100*clear/pairs.length)+'% ('+clear+' из '+pairs.length+')';
  }
  select.onchange=evaluate;
  evaluate();
  const note=document.createElement('p');
  note.className='caption';
  note.textContent='В общих вступлениях сравниваем самые яркие сыгранные звуки двух партий. Учебная цель — выделить ведущий звук минимум на 15 единиц MIDI. Если мелодия переходит из руки в руку, проверь фразы по отдельности.';
  panel.append(note);
}

function markPerformance(a) {
  const mapping=new Map();
  const tolerance=Math.min(120,a.beatMs*.15);
  const key=(m,b)=>m+'-'+Math.round(b*12);
  for(const n of a.targets) {
    const color=n.actual===undefined?'#b52730':a.isTimed && Math.abs(n.error)>tolerance?'#bc6007':'#08734a';
    mapping.set(key(n.midi,n.beat),color);
  }
  for(const canvas of byId('example').querySelectorAll('canvas')) {
    const start=Number(canvas.dataset.beatOffset);
    const pen=canvas.getContext('2d');
    pen.save();
    pen.lineWidth=2.4;
    for(const n of canvas.notePositions || []) {
      const color=mapping.get(key(n.midi,n.beat+start));
      if(!color) continue;
      pen.strokeStyle=color;
      pen.beginPath();
      pen.ellipse(n.x,n.y,8.5,6.1,-.27,0,Math.PI*2);
      pen.stroke();
    }
    pen.restore();
  }
}

function technicalResult(a,metrics,panel) {
  const grade=Number(studyQuery.get('grade')), check=technicalChecks[grade-1];
  if(!check || check[0]!==drillMaterial.id || check[1]!==drillMaterial.span) return;
  const note=document.createElement('p');
  note.className='exercise';
  if(!a.isTimed || Math.round(60000/a.beatMs)!==check[2]) {
    note.textContent='Для технического зачёта выбери «Под метроном» и темп '+check[2]+'.';
  } else {
    const points=Math.min(...Object.values(metrics));
    const link=document.createElement('a');
    link.href='master.html?grade='+grade+'&points='+points+'#grades';
    link.className='button';
    link.textContent='Перенести результат в '+grade+' класс →';
    note.append('Технический зачёт · '+points+'%. '+(points>=technicalGoal?'Цель достигнута. ':'Для зачёта нужно '+technicalGoal+'%. '),link);
  }
  panel.append(note);
}

function showPerformance(a,metrics) {
  const panel=byId('performance');
  panel.replaceChildren();
  if(mode()==='drill') technicalResult(a,metrics,panel);
  const write=(tag,content)=>{
    const element=document.createElement(tag);
    element.textContent=content;
    panel.append(element);
    return element;
  };
  if(!taps()) {
    markPerformance(a);
    write('h3','Карта исполнения');
    const link=write('a','Вернуться к нотам ↑');
    link.href='#example';
    write('p','Зелёный контур — верно, красный — пропуск.'+(a.isTimed?' Оранжевый — вне допуска по времени.':' В свободном темпе отмечена только высота.'));
    if(a.extras.length) write('p','Лишние нажатия · '+a.extras.map(n=>writtenNote(n.midi)+' ('+(n.beat<0?'до начала':notePosition(n.beat))+')').join(', '));
  }
  if(a.isTimed) {
    const intervals=intervalReport(a.targets,a.beatMs);
    if(intervals.length) {
      const percent=Math.round(intervals.filter(d=>d.even).length*100/intervals.length);
      write('h3','Ровность пульса · '+percent+'%');
      write('p','Доля промежутков между соседними вступлениями с отклонением до 15% от их длительности. Для созвучия берётся среднее время сыгранных нот. Полностью пропущенные вступления разрывают сравнение.').className='caption';
      const changes=intervals.filter(d=>!d.even);
      if(changes.length) {
        const list=write('ol','');
        list.className='timeline';
        for(const {beat,delta} of changes) {
          const item=document.createElement('li');
          item.textContent=notePosition(beat)+(delta<0?' · ускорение на ':' · замедление на ')+Math.abs(delta)+' мс';
          list.append(item);
        }
      }
    }
  }
  if(!a.record.length) return;
  const notes=a.record.map(n=>({m:n.midi,v:n.velocity,hand:n.target?.hand,extra:!n.target}));
  write('h3','Атаки по порядку нажатий');
  write('p','Высота столбца — скорость атаки MIDI от 1 до 127. Зелёный — правая партия, охра — левая, красный — лишнее нажатие. На экране и компьютере значения задаёт тренажёр.').className='caption';
  panel.append(velocityChart(notes,'Атаки'));
  if(!taps()) {
    const averages=['right','left'].map(hand=>{
      const part=notes.filter(n=>n.hand===hand);
      return part.length?Math.round(part.reduce((s,n)=>s+n.v,0)/part.length):null;
    });
    if(!averages.includes(null)) write('p','Средняя атака правой партии — '+averages[0]+', левой — '+averages[1]+'. Сверь со слухом, какой голос ведёт фразу.');
    if(mode()!=='balance' && !averages.includes(null) && a.record.every(n=>n.fromMidi)) balanceReport(panel,a.targets);
  }
}
