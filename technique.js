'use strict';

(() => {
  const params=new URLSearchParams(location.search);
  let lesson=readDrill(params);
  let current=0, preview=false, animation;
  const colors=['#25624d','#99531b'];
  const original=()=>makeDrill(lesson.id,lesson.span);
  const frames=()=>preview?original():lesson.frames;
  options('drill',Object.entries(pianoDrills).map(([id,[name]])=>[id,name]));
  byId('drill').value=lesson.id;
  byId('span').value=lesson.span;
  if(+params.get('tempo')>=40 && +params.get('tempo')<=140) byId('drill-bpm').value=+params.get('tempo');

  function stopMotion() {
    cancelAnimationFrame(animation);
    animation=null;
    byId('animate').textContent='Показать движение';
  }
  function showStep() {
    const steps=frames(), frame=steps[current];
    byId('drill-position').value=current+1;
    byId('step-name').textContent='Шаг '+(current+1)+' из '+steps.length+' · '+frame.map(n=>
      drillSide[n.h]+' · '+midiLabel(n.m)+' · палец '+n.f+(n.held?' · держи':'')).join(' / ');
    byId('back-step').disabled=!current;
    byId('next-step').disabled=current===steps.length-1;
    byId('original').textContent=preview?'Вернуть мой вариант':'Показать исходный вариант';
    byId('original').setAttribute('aria-pressed',String(preview));
    byId('undo-step').disabled=preview;
    const edits=byId('assignment');
    edits.replaceChildren();
    frame.forEach((note,i)=>{
      for(const [key,labels] of [['h',drillSide],['f',['1','2','3','4','5']]]) {
        const label=document.createElement('label'), select=document.createElement('select');
        const offset=key==='f'?1:0;
        labels.forEach((name,j)=>select.add(new Option(name,j+offset)));
        select.value=note[key];
        select.disabled=preview;
        select.onchange=()=>{
          stopMotion();
          lesson.frames[current][i][key]=+select.value;
          showStep();
          edits.querySelectorAll('select')[2*i+offset].focus();
        };
        label.append(writtenNote(note.m)+(offset?' · Палец':' · Рука'),select);
        edits.append(label);
      }
    });
    const conflict=steps.findIndex(row=>new Set(row.map(n=>n.h+'-'+n.f)).size<row.length);
    const check=byId('check-drill');
    if(conflict>=0) check.removeAttribute('href');
    else check.href='training.html?'+drillQuery({...lesson,frames:steps},numeric('drill-bpm'))+'#trainer';
    byId('drill-message').textContent=conflict>=0?'Шаг '+(conflict+1)+'. Один палец назначен на две клавиши. Выбери другой палец или руку.':
      preview?'Сейчас видна исходная аппликатура. Твои пометки сохранены до смены упражнения.':'';
    drawDrillScore(byId('drill-score'),steps,current-current%4,current);
    paintPosition(steps,0);
  }

  // Distances are measured in white keys. Black keys sit halfway between their neighbours.
  function paintPosition(steps,t) {
    const svg=byId('positions');
    const split=steps.some(row=>row.length===2 && row[0].h!==row[1].h && Math.abs(row[0].m-row[1].m)<10);
    svg.setAttribute('viewBox','0 0 840 '+(split?554:274));
    svg.innerHTML=split?[0,1].map(h=>'<svg y="'+h*280+'" width="840" height="274">'+keyboardScene(steps,t,h)+'</svg>').join(''):keyboardScene(steps,t);
  }
  function keyboardScene(steps,t,onlyHand) {
    const x=m=>Math.floor(m/12)*7+[0,.5,1,1.5,2,3,3.5,4,4.5,5,5.5,6][m%12];
    const keys=steps.flat().map(n=>x(n.m));
    const view=frame=>frame.filter(n=>onlyHand==null||n.h===onlyHand);
    const row=view(steps[current]), next=view(steps[current+1]||steps[current]);
    const focus=frame=>frame.map(n=>x(n.m));
    const windowCenter=frame=>(Math.min(...focus(frame))+Math.max(...focus(frame)))/2;
    const moving=Math.max(...keys)-Math.min(...keys)>19 && lesson.id!=='contrary';
    const middle=moving?windowCenter(steps[current])*(1-t)+windowCenter(steps[current+1]||steps[current])*t:(Math.max(...keys)+Math.min(...keys))/2;
    const size=moving?39:Math.min(46,810/(Math.max(...keys)-Math.min(...keys)+7));
    const cx=m=>420+(x(m)-middle)*size;
    let art='<rect width="840" height="274" rx="12" fill="#132f27"/>';
    for(const black of [false,true]) for(let m=21;m<=108;m++) {
      if(cx(m)<-size || cx(m)>840+size || isBlack(m)!==black) continue;
      const active=row.find(n=>n.m===m);
      const width=size*(black?.62:1)-1;
      const ink=active?colors[active.h]:black?'#10251f':'#fcfdf9';
      art+='<rect x="'+(cx(m)-width/2)+'" y="6" width="'+width+'" height="'+(black?85:150)+'" rx="3" fill="'+ink+'"/>';
      if(m%12===0) art+='<text x="'+cx(m)+'" y="24" font-size="12" text-anchor="middle" fill="'+(active?'white':'#315448')+'">'+writtenNote(m)+'</text>';
    }
    const hands=drillSide.map((_,h)=>{
      const dir=h?-1:1;
      const pose=notes=>{
        const active=notes.filter(n=>n.h===h);
        if(!active.length) return null;
        const center=active.reduce((a,n)=>a+cx(n.m)-(n.f-3)*dir*size*.8,0)/active.length;
        const spread=active.length===2?Math.max(.78,Math.abs(cx(active[1].m)-cx(active[0].m))/size/4):.78;
        return {center,active,spread};
      };
      const a=pose(row), b=pose(next);
      if(!a) return '';
      const interpolate=(from,to)=>from+(to-from)*t;
      const center=interpolate(a.center,b?.center??a.center);
      const palm=194+h*16;
      const skin=h?'#eed0a6':'#f8dfc7';
      const radius=Math.min(13,size*.38);
      let shape='<g stroke-linecap="round" stroke-linejoin="round"><path fill="'+skin+'" stroke="'+colors[h]+'" stroke-width="2" d="M'+(center-size)+' 284 L'+(center-1.6*size)+' '+palm+' Q'+center+' '+(palm-43)+' '+(center+size*1.6)+' '+palm+' L'+(center+size)+' 284"/>';
      for(let f=1;f<=5;f++){
        const tip=p=>{
          const n=p.active.find(k=>k.f===f);
          return [n?cx(n.m):p.center+(f-3)*dir*size*p.spread,n?(isBlack(n.m)?66:125):[0,163,144,135,143,156][f]];
        };
        const from=tip(a), to=tip(b||a);
        const tx=interpolate(from[0],to[0]), ty=interpolate(from[1],to[1]);
        const path='M'+(center+(f-3)*dir*size*.59)+' '+palm+' Q'+tx+' '+(palm-40)+' '+tx+' '+ty;
        shape+='<path d="'+path+'" stroke="'+colors[h]+'" stroke-width="'+(2*radius+2)+'" fill="none"/><path d="'+path+'" stroke="'+skin+'" stroke-width="'+(2*radius)+'" fill="none"/>';
      }
      return shape+'</g>';
    });
    art+=hands.join('');
    for(const n of row) {
      const cy=isBlack(n.m)?65:116;
      art+='<circle cx="'+cx(n.m)+'" cy="'+cy+'" r="13" fill="'+colors[n.h]+'" stroke="white" stroke-width="2"/><text x="'+cx(n.m)+'" y="'+(cy+6)+'" font-size="18" font-weight="bold" text-anchor="middle" fill="white">'+n.f+'</text>';
    }
    if(onlyHand!=null) art+='<text x="20" y="215" font-size="21" fill="white">'+drillSide[onlyHand]+'</text>';
    return art;
  }
  function reset() {
    stopMotion();
    current=0;
    preview=false;
    const {id,frames}=lesson;
    byId('span').parentElement.hidden=!drillSpans.includes(id);
    byId('drill-position').max=frames.length;
    byId('drill-tip').textContent=pianoDrills[id][1];
    showStep();
  }
  for(const id of ['drill','span']) listen(id,()=>{
    lesson=readDrill(new URLSearchParams({drill:byId('drill').value,span:byId('span').value}));
    reset();
  },'change');
  function jump(i) {stopMotion();current=i;showStep();}
  listen('drill-position',slider=>jump(+slider.value-1),'input');
  listen('drill-bpm',()=>jump(current),'change');
  listen('back-step',()=>jump(current-1));
  listen('next-step',()=>jump(current+1));
  listen('original',()=>{preview=!preview;jump(current);});
  listen('undo-step',()=>{lesson.frames[current]=original()[current];jump(current);});
  listen('animate',button=>{
    if(animation) {jump(current);return;}
    stopExample();
    const steps=frames();
    if(current===steps.length-1) jump(0);
    const start=current, time=performance.now(), stepMs=60000/numeric('drill-bpm');
    button.textContent='Пауза';
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(now) {
      const pos=start+Math.max(0,now-time)/stepMs, i=Math.floor(pos);
      if(i>=steps.length) {jump(steps.length-1);return;}
      if(current!==i) {current=i;showStep();}
      if(!reduced && pos-i>.65) paintPosition(steps,(pos-i-.65)/.35);
      animation=requestAnimationFrame(tick);
    }
    animation=requestAnimationFrame(tick);
  });
  listen('run',stopMotion);
  window.addEventListener('pagehide',stopMotion);
  reset();
})();
