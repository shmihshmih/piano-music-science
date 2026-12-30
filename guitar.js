'use strict';
const $=byId;
const tunings={'E Standard':[64,59,55,50,45,40],'Drop D':[64,59,55,50,45,38],'Drop C':[62,57,53,48,43,36],'D Standard':[62,57,53,48,43,38],'Open G':[62,59,55,50,43,38]};
const formulas={'Мажор':[0,4,7],m:[0,3,7],5:[0,7],7:[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],dim:[0,3,6],dim7:[0,3,6,9],aug:[0,4,8],sus2:[0,2,7],sus4:[0,5,7],add9:[0,4,7,14],9:[0,4,7,10,14],m9:[0,3,7,10,14],11:[0,7,10,14,17],13:[0,4,10,14,21],'Двузвучие · терция':[0,4]};
const scales={
 'Минорная пентатоника':[0,3,5,7,10],'Мажорная пентатоника':[0,2,4,7,9],'Блюзовая':[0,3,5,6,7,10],
 'Натуральный минор · эолийский':[0,2,3,5,7,8,10],'Гармонический минор':[0,2,3,5,7,8,11],'Мелодический минор ↑':[0,2,3,5,7,9,11],
 'Мажор · ионийский':[0,2,4,5,7,9,11],'Дорийский':[0,2,3,5,7,9,10],'Фригийский':[0,1,3,5,7,8,10],'Лидийский':[0,2,4,6,7,9,11],'Миксолидийский':[0,2,4,5,7,9,10],'Локрийский':[0,1,3,5,6,8,10,],
 'Арпеджио m7':[0,3,7,10],'Арпеджио maj7':[0,4,7,11],'Арпеджио 7':[0,4,7,10]};

const degree=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const pc=m=>keyboard[m%12],nameOf=m=>pc(m)+(Math.floor(m/12)-1);
const numbers=s=>s.split(' ').map(Number);
const panel=$('lesson'),val=id=>+$(id).value,idx=id=>$(id).selectedIndex;
const options=(items,n=0)=>items.map((x,i)=>'<option value="'+i+'" '+(n===i?'selected':'')+'>'+x+'</option>').join('');
const select=(id,label,list,n)=>'<label>'+label+' <select id="'+id+'">'+options(list,n)+'</select></label>';
const btn=(id,label,primary=false)=>'<button id="'+id+'" '+(primary?'class="play"':'')+'>'+label+'</button>';
const slider=(id,title,min,max,n,step=1)=>'<label>'+title+' <input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+n+'"><output>'+n+'</output></label>';
const controlRow=s=>'<div class="line">'+s+'</div>';
function tell(text){
  $('result').textContent=text;
  const status=$('practiceStatus');
  if(status&&$('micCheck')?.getAttribute('aria-pressed')==='true')status.textContent=text;
}
const tempo=()=>60/Math.min(200,Math.max(35,val('tempo')));
const tuning=()=>Object.values(tunings)[idx('tune')];
const fretCount=()=>val('frets');
const route=()=>location.hash.slice(1)||'neck';
let tab,root=0,active=[],allOctaves=false,shape=null,region=null,answer=null,lights=[],jobs=[],last=60;
let saved={done:{},notes:[]};
try{saved=JSON.parse(localStorage.getItem('klavir-duo'))||saved}catch{}
function save(){
  try{localStorage.setItem('klavir-duo',JSON.stringify(saved))}catch{tell('Записи доступны до закрытия страницы.')}
  progress();
}
function progress(){
  const scope={theory2:keysLessons,school:guitarLessons,classical:classicalLessons,jazz:jazzGuitar}[tab];
  $('progress2').hidden=!scope;
  if(!scope)return;
  const count=Object.keys(saved.done).filter(x=>x.startsWith(tab+'-')).length;
  $('progress2').textContent='Пройдено '+count+' из '+scope.length+(tab==='theory2'?' в этой части':'');
}
function later(fn,seconds){jobs.push(setTimeout(fn,seconds*1000))}
let releaseGuitar,guitarPage=new AbortController();
function stop(){
  const release=releaseGuitar;
  releaseGuitar=null;
  release?.();
  clearTimeout(press.timer);
  jobs.forEach(clearTimeout);jobs=[];stopExample();highlight([]);
  document.querySelectorAll('#lesson .now').forEach(el=>el.classList.remove('now'));
}
$('halt').onclick=stop;
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
const piano=makeKeyboard($('manual'),36,107,42,m=>press(m,'keys'));
function buildNeck(){
  const wood=$('wood'),count=fretCount()+1;
  wood.style.gridTemplateColumns='repeat('+count+',minmax(42px,1fr))';
  wood.dir=$('lefty').checked?'rtl':'ltr';
  wood.innerHTML=Array.from({length:count},(_,i)=>'<b>'+i+([3,5,7,9].includes(i%12)?' •':i&&i%12===0?' ••':'')+'</b>').join('');
  tuning().forEach((m,s)=>{
    for(let f=0;f<count;f++){
      const b=document.createElement('button');
      b.dataset.f=f;b.dataset.s=s;b.dataset.midi=m+f;
      b.setAttribute('aria-label','Струна '+(s+1)+', лад '+f+', '+nameOf(m+f));
      b.innerHTML='<span></span>';b.onclick=()=>press(m+f,'wood',[s,f]);wood.append(b);
    }
  });
  wood.parentNode.scrollLeft=$('lefty').checked?wood.scrollWidth:0;
}
function highlight(now=lights){
  lights=now;
  for(const el of document.querySelectorAll('#board [data-midi]')){
    const m=+el.dataset.midi,s=+el.dataset.s,f=+el.dataset.f,onNeck=!isNaN(s),d=(m-root+120)%12;
    let lit=allOctaves?active.some(n=>n%12===m%12):active.includes(m);
    if(onNeck){
      if(shape)lit=shape[s]===f;
      if(region)lit=lit&&region(s,f);
      el.firstChild.textContent=[pc(m),degree[d],shape&&lit?finger(shape,f):'·','·'][idx('labels')];
    }
    el.classList.toggle('lit',lit);
    el.classList.toggle('root',lit&&!d);
    el.classList.toggle('now',now.includes(m));
    el.classList.remove('playing');
  }
}
function setNotes(notes,octaves=false,form=null,filter=null){
  active=notes;allOctaves=octaves;shape=form;region=filter;highlight([]);
}
function press(m,from,pos){
  last=m;
  $('pitch').textContent=midiLabel(m)+' · '+hz(m).toFixed(2)+' Гц';
  withSound((t,o)=>from==='wood'?pluck(m,t,1.3,o):tone(m,t,.65,o),false);
  if(tab==='neck')mapNote(m);
  if(answer)answer(m,from,pos);
  if(tab==='scales'&&lights.length>1){
    const touched=from==='keys'?piano.get(m):$('wood').querySelector('[data-s="'+pos[0]+'"][data-f="'+pos[1]+'"]');
    touched.classList.add('playing');
    setTimeout(()=>touched.classList.remove('playing'),350);
  }else{
    highlight([m]);clearTimeout(press.timer);press.timer=setTimeout(()=>highlight([]),420);
  }
  if(tab==='neck')notation([[m]],pos?[pos]:null);
  const target=from==='wood'?piano.get(m):document.querySelector('#wood [data-midi="'+m+'"]');
  if(target)centerOn(target);
}
function centerOn(target){
  const scroller=target.closest('.scroll');
  scroller.scrollLeft+=target.getBoundingClientRect().left-scroller.getBoundingClientRect().left-scroller.clientWidth/2;
}
// Each column is one sounding event. Guitar notation is written an octave up.
function notation(groups,positions=null){
  const showTab=positions||tab!=='theory2';
  const w=Math.max(210,groups.length*49+55);
  const y=m=>{
    const n=Math.floor(m)+(showTab?12:0);
    return 80-5*((Math.floor(n/12)-5)*7+[0,0,1,1,2,3,3,4,4,5,5,6][n%12]-2);
  };
  let svg='',lines=tuning().map((m,s)=>(s+1)+' '+pc(m).padEnd(2)+'│');
  for(let i=0;i<5;i++)svg+='<path d="M0 '+(40+10*i)+'h'+w+'" stroke="currentColor"/>';
  svg+='<text x="3" y="78" font-size="54">𝄞</text>';
  groups.forEach((g,i)=>{
    const x=52+i*49;
    g.forEach(m=>{
      const h=y(m);
      for(let j=90;j<=h;j+=10)svg+='<path d="M'+(x-10)+' '+j+'h20" stroke="currentColor"/>';
      for(let j=30;j>=h;j-=10)svg+='<path d="M'+(x-10)+' '+j+'h20" stroke="currentColor"/>';
      svg+='<ellipse cx="'+x+'" cy="'+h+'" rx="6" ry="4"/>';
      if(isBlack(Math.floor(m)))svg+='<text x="'+(x-17)+'" y="'+(h+5)+'">♯</text>';
    });
    let pos=positions?.[i];
    if(!pos){
      const s=tuning().findIndex(n=>g[0]>=n&&g[0]<=n+fretCount());
      pos=[s,g[0]-tuning()[s]];
    }
    lines=lines.map((l,s)=>l+(pos[0]===s?String(pos[1]):'').padStart(3,'─')+'──');
  });
  const ys=groups.flat().map(y),top=Math.min(0,...ys)-10;
  $('score').innerHTML='<div class="scroll"><svg width="'+w+'" height="'+(Math.max(105,...ys)+14-top)+'" viewBox="0 '+top+' '+w+' '+(Math.max(105,...ys)+14-top)+'" fill="currentColor" role="img" aria-label="Звуковысотная схема">'+svg+'</svg>'+(showTab?'<pre>'+lines.join('\n')+'</pre>':'')+'</div><small>'+(showTab?'Гитарная запись на октаву выше звучания. ':'')+'Высоты без ритма · '+groups.map(g=>g.map(m=>nameOf(Math.floor(m))+(m%1?' +'+Math.round(m%1*100)+' ц':'')).join('+')).join(' → ')+'</small>';
}
function sequence(groups,step=tempo()/2,guitar=false,tech=-1,positions=null,offset=0,durations=null,period=groups.length,showStep){
  stop();
  const starts=[0];
  groups.forEach((_,i)=>starts.push(starts[i]+step*(durations?.[i]??1)));
  withSound((t,out)=>groups.forEach((g,i)=>{
    const time=t+starts[i];
    const pair=[5,6].includes(tech);
    g.forEach(m=>{
      if(durations)pluck(m,time,step*durations[i],out);
      else if(!guitar)tone(m,time,step*.94,out,.13/Math.sqrt(g.length));
      else if(tech===13)pluck(m,time,step*2,out);
      else if([3,4,8].includes(tech))pluck(m,time,step*1.6,out,m,false,i%2?.08:.14);
      else if(pair&&i%2===0&&groups[i+1])pluck(m,time,step*2,out,groups[i+1][0]);
      else if(!pair||i%2===0)pluck(m+(tech===12?24:0),time,step*(tech===2?.35:1.55),out,m+(tech===12?24:0),tech===7);
    });
    later(()=>{
      highlight(g);
      if(positions?.[i]){
        const [s,f]=positions[i];
        const target=$('wood').querySelector('[data-s="'+s+'"][data-f="'+f+'"]');
        if(target){
          target.classList.add('playing');
          const r=target.getBoundingClientRect(),box=$('wood').parentNode.getBoundingClientRect();
          if(r.left<box.left||r.right>box.right)centerOn(target);
        }
      }
      const cursor=offset+i%period;
      showStep?.(cursor);
      document.querySelectorAll('.attack').forEach((el,j)=>el.classList.toggle('now',cursor===j));
    },starts[i]);
  }));
  later(()=>{highlight([]);document.querySelectorAll('.attack').forEach(el=>el.classList.remove('now'))},starts.at(-1)+.04);
}
function mapNote(m){
  root=m%12;
  const interval=idx('view')===2?idx('interval'):0;
  setNotes(interval?[m,m+interval]:[m],idx('view')===1);
}
function neck(){
  panel.innerHTML='<p>Выбери звук на грифе или клавишах. Найди тот же звук на другой струне и сравни тембр. На XII ладу открытая струна звучит октавой выше.</p>'+controlRow(select('view','Показать',['Точная высота','Все октавы','Интервал'])+select('interval','Ступень',degree,7)+btn('hear','▶ Послушать',true))+'<details><summary>Как переносить музыку между инструментами</summary><p>Одна клавиша может соответствовать нескольким местам на грифе. Один лад равен полутону. Сравни терцию на одной струне и поперёк струн. Возьми на клавишах аккорд, затем разложи его по струнам. Вместо педали контролируй длину звука снятием пальца и глушением, вместо скорости нажатия меняй атаку медиатора. Быстрые арпеджио попробуй свипом. В табулатуре первая струна сверху, числа обозначают лады.</p></details>';
  $('view').onchange=()=>mapNote(last);
  $('interval').onchange=()=>{$('view').selectedIndex=2;mapNote(last)};
  $('hear').onclick=()=>sequence(active.map(n=>[n]));
  mapNote(last);notation([[last]]);
}

function lessonPage(i){
  const keys=tab==='theory2',tech=tab==='technique',start=keys?97:1;
  const list=keys?keysLessons:tech?[...strokes,...strokes.filter((_,j)=>j!==13&&j!==8)]:guitarLessons;
  if(!list[i])i=0;
  const [title,tip,pattern]=list[i],id=tab+'-'+(i+start);
  const move=n=>{location.hash=tab+'-'+(n+start)};
  let groups,pos,method=tech?strokes.indexOf(list[i]):!keys&&i>=20&&i<30?i-20:-1;
  if(keys)groups=pattern.split(' ').map(g=>g.split(',').map(n=>60+Number(n)));
  else {
    let frets=numbers(pattern),s=tech?method===13?0:2:frets.shift()-1;
    if(tech&&i>=16)frets=frets.map(n=>n+2);
    pos=frets.map((f,j)=>[method===9?2-j:method===10&&j===3?1:[11,14].includes(method)&&j%2?0:s,f]);
    groups=pos.map(([s,f])=>[tuning()[s]+(method===13?({12:12,7:19,5:24})[f]:f)]);
  }
  panel.innerHTML=controlRow(btn('prev','←')+select('choose','',list.map(([n],j)=>(saved.done[tab+'-'+(j+start)]?'✓ ':'')+(j+start)+'. '+n+(tech&&j>=16?' · выше':'')),i)+btn('next','→'))+
    '<p class="kicker">'+(keys?'Фортепиано':tech?'Техника · '+(i>=16?'перенос на тон выше':'базовый рисунок'):guitarUnits[Math.floor(i/10)])+'</p><h3>'+(start+i)+'. '+title+'</h3><p>'+tip+'</p>'+
    (!keys?'<small>Номера струн и ладов даны для E Standard. В другом строе меняются звучащие ноты.</small>':'')+
    controlRow(groups.map((g,j)=>'<span class="attack pad">'+(keys?g.map(m=>nameOf(Math.floor(m))+(m%1?'↑':'')).join('+'):pos[j].join(' / '))+'</span>').join(''))+
    '<small>'+(keys?'Стрелка обозначает добавочные центы. Точные значения под нотами.':'Струна / лад · Подсветка показывает порядок движений.')+'</small>'+
    controlRow(btn('hear','▶ Пример',true)+btn('train','Проверить ноты')+btn('done',saved.done[id]?'✓ Пройдено':'Отметить пройденным')+(tech?btn('faster','+ 5 уд/мин'):'')+'<a href="editor.html">Записать в редакторе</a>');
  $('prev').disabled=!i;$('next').disabled=i===list.length-1;
  if(!keys&&pos.some(([,f])=>f>fretCount())){
    panel.insertAdjacentHTML('beforeend','<small>Для последнего звука выбери гриф на 24 лада или нажми соответствующую клавишу.</small>');
  }
  $('prev').onclick=()=>move(i-1);$('next').onclick=()=>move(i+1);$('choose').onchange=()=>move(idx('choose'));
  $('done').onclick=()=>{if(saved.done[id])delete saved.done[id];else saved.done[id]=true;save();render()};
  if(tech)$('faster').onclick=()=>$('tempo').value=Math.min(200,val('tempo')+5);
  $('hear').onclick=()=>sequence(groups,tempo()*(keys?(i===25||i===26?1/3:1):method===15?.25:.5),!keys,method,pos);
  $('train').onclick=()=>{
    stop();let j=0,pending=[];
    const next=()=>{pending=groups[j].map(Math.round);tell('Шаг '+(j+1)+' из '+groups.length+'. Сыграй '+pending.map(nameOf).join(' + ')+'. Аккорд можно набрать по одной ноте. Проверяются высоты до ближайшего полутона.')};
    next();answer=m=>{
      if(!pending.includes(m))return tell('Прозвучало '+nameOf(m)+'. Осталось '+pending.map(nameOf).join(' + '));
      pending.splice(pending.indexOf(m),1);
      if(!pending.length){
        if(++j<groups.length)next();
        else{answer=null;saved.done[id]=true;save();$('done').textContent='✓ Пройдено';tell('Все звуки верны. Урок отмечен в дневнике.')}
      }else tell('Осталось '+pending.map(nameOf).join(' + '));
    };
  };
  root=Math.floor(groups[0][0])%12;setNotes(groups.flat().map(Math.round));notation(groups,pos);
}
function finger(form,f){return f?1+f-Math.min(...form.filter(x=>x>0)):0}
// Search contiguous strings inside a four-fret hand span, including open strings.
function shapes(notes,bass){
  const results=new Map(),open=tuning();
  for(let base=1;base<=fretCount()-3;base++){
    function visit(s,a,seen){
      if(seen.size===notes.length){
        const form=Array(s+1).fill(-1).concat(a.slice().reverse());
        while(form.length<6)form.push(-1);results.set(form.join(),form);
      }
      if(s<0||notes.length-seen.size>s+1)return;
      for(const f of [0,base,base+1,base+2,base+3]){
        const pitch=(open[s]+f)%12;
        if(!notes.includes(pitch)||(!a.length&&pitch!==bass))continue;
        if(a.length&&open[s]+f<=open[s+1]+a.at(-1))continue;
        visit(s-1,[...a,f],new Set([...seen,pitch]));
      }
    }
    for(let s=5;s>=notes.length-1;s--)visit(s,[],new Set());
  }
  return [...results.values()].sort((a,b)=>Math.max(...a)-Math.max(...b)||b.filter(x=>x>=0).length-a.filter(x=>x>=0).length);
}
function chords(){
  const titles=Object.keys(formulas);
  panel.innerHTML=controlRow(select('tonic','Основа',keyboard)+select('kind','Аккорд',titles,titles.indexOf('Мажор')))+'<div id="bass"></div><div id="voicing"></div>';
  function update(){
    stop();root=idx('tonic');
    const k=titles[idx('kind')],steps=formulas[k],notes=steps.map(d=>(root+d)%12);
    const previous=$('bottom')?idx('bottom'):0;
    $('bass').innerHTML=controlRow(select('bottom','В басу',notes.map(pc)))+'<p>'+pc(root)+(k==='Мажор'?'':k)+' · '+notes.map(pc).join(' – ')+' · полутоны '+steps.join(' – ')+'</p><p>Попробуй переход к '+pc(root+5)+' или '+pc(root+7)+'. Сохрани общие звуки. В 11 и 13 показаны сокращённые составы.</p>';
    $('bottom').selectedIndex=previous<notes.length?previous:0;
    $('bottom').onchange=generate;
    function generate(){
      const forms=shapes(notes,notes[idx('bottom')]);
      $('voicing').innerHTML=select('form','Форма от 6-й к 1-й',forms.map(f=>f.slice().reverse().map(x=>x<0?'×':x).join(' · ')))+'<div id="details"></div>';
      function show(){
        stop();
        const f=forms[idx('form')];
        if(!f){setNotes(notes,true);$('details').textContent='В этом строе нет компактной формы. Смените бас.';return}
        const pos=f.map((x,s)=>[s,x]).filter(p=>p[1]>=0).reverse(),g=pos.map(([s,x])=>[tuning()[s]+x]);
        setNotes(g.flat(),false,f);notation(g,pos);
        centerOn(document.querySelector('#wood .lit'));
        centerOn(piano.get(g[0][0]));
        $('details').innerHTML='<p>Пальцы по ладам · '+f.slice().reverse().map(x=>x<0?'×':finger(f,x)).join(' — ')+' · 0 открытая, × пропусти. Одинаковые номера предполагают баррэ или отдельные пальцы на одном ладу.</p>'+controlRow(btn('strum','▶ Перебор',true)+btn('hear','Вместе на клавишах'));
        $('strum').onclick=()=>sequence(g,tempo()/3,true,-1,pos);
        $('hear').onclick=()=>sequence([g.flat()],tempo()*2);
      }
      $('form').onchange=show;show();
    }
    generate();
  }
  $('tonic').onchange=$('kind').onchange=update;update();
}

const scaleTasks=['Вверх','Вниз','Вверх и вниз','Через ступень','Тройки','Четвёрки','Бокс 1','Бокс 2','Бокс 3','Бокс 4','Бокс 5','Три ноты на струне','CAGED · корни','Связать позиции','Тоника после каждой'];
function scalePage(){
  panel.innerHTML=controlRow(select('tonic','Тоника',keyboard,9)+select('scale','Гамма',Object.keys(scales))+select('task','Упражнение',scaleTasks))+
  '<p id="degrees"></p>'+controlRow(btn('hear','▶ Пример',true)+btn('repeat','Повторить на экране')+select('groove','Стиль',styles.map(r=>r[0]))+btn('back','▶ Соло под аккомпанемент'))+
  '<p id="target"></p><small>Во время аккомпанемента играй зелёные звуки. Коралловые отмечают опоры аккорда на разных струнах. Жанр задаёт ритм, гармония строится по выбранной гамме.</small>';
  function draw(){
    stop();answer=null;tell('');root=idx('tonic');
    const task=idx('task');
    if(task>=6&&task<=10)$('scale').selectedIndex=0;
    if(task===11&&Object.values(scales)[idx('scale')].length!==7)$('scale').selectedIndex=6;
    if(task===12)$('scale').selectedIndex=6;
    const steps=Object.values(scales)[idx('scale')],base=48+root;
    const at=i=>base+steps[i%steps.length]+12*Math.floor(i/steps.length);
    const list=steps.map((_,i)=>at(i)),up=list.concat(base+12);
    let seq=up,pos=null,filter=null,info='';
    if(task===1)seq=up.slice().reverse();
    if(task===2)seq=up.concat(list.slice().reverse());
    if(task>=3&&task<=5)seq=list.flatMap((m,i)=>task===3?[m,at(i+2)]:Array.from({length:task-1},(_,j)=>at(i+j)));
    if(task>=6&&task<=13){
      const offset=(root-tuning()[5]+60)%12;
      const start=offset+(task<11?steps[task-6]:0);
      const first=start>16?start-12:start;
      const allowed=m=>steps.includes((m-root+60)%12);
      pos=[];
      let previous=tuning()[5]+first-1;
      for(let s=5;s>=0;s--){
        const candidates=Array.from({length:fretCount()+1},(_,f)=>f).filter(f=>allowed(tuning()[s]+f));
        let frets=candidates.filter(f=>f>=first-1&&f<=first+3);
        if(task===11)frets=candidates.filter(f=>tuning()[s]+f>previous).slice(0,3);
        if(task===12)frets=candidates.filter(f=>(tuning()[s]+f)%12===root&&f<=12);
        if(task===13)frets=candidates.filter(f=>f>=first+5-s&&f<=first+8-s);
        if(task<=10){
          const inString=candidates.filter(f=>f>=first-1);
          frets=inString.slice(0,2);
        }
        frets.forEach(f=>{pos.push([s,f]);previous=tuning()[s]+f});
      }
      filter=(s,f)=>pos.some(p=>p[0]===s&&p[1]===f);
      seq=pos.map(([s,f])=>tuning()[s]+f);
      info=task===12?'В E Standard отыщи тоники форм C и A на пятой, G и E на шестой, D на четвёртой. От каждой построй мажорное трезвучие.':'Сыграй отмеченные позиции от шестой струны к первой.';
      if(task===12&&idx('tune')===0){
        const frames=[[0,-1,3,2,0,1,0],[9,-1,0,2,2,2,0],[7,3,2,0,0,0,3],[4,0,2,2,1,0,0],[2,-1,-1,0,2,3,2]];
        info+=' Формы от шестой струны к первой · '+frames.map(([start,...frets],j)=>
          'CAGED'[j]+' ('+frets.map(f=>f<0?'×':f+(root-start+12)%12).join(' ')+')').join(' · ');
      }
    }
    if(task===14)seq=up.slice(1).flatMap(m=>[m,base]);
    $('degrees').textContent=list.map((m,i)=>pc(m)+' ('+degree[steps[i]]+')').join(' · ')+' '+info;
    setNotes(list,true,null,filter);notation(seq.map(m=>[m]),pos);
    centerOn(document.querySelector('#wood .lit'));
    $('hear').onclick=()=>sequence(seq.map(m=>[m]),tempo()/2,true,-1,pos);
    $('repeat').onclick=()=>{
      let i=0;tell('Начни с '+nameOf(seq[i]));
      answer=m=>{
        if(m!==seq[i])return tell('Ищи '+nameOf(seq[i]));
        if(++i===seq.length){answer=null;tell('Верно! Сыграй ещё раз без подписей.')}
        else tell(i+' / '+seq.length+' · далее '+nameOf(seq[i]));
      };
    };
    $('back').onclick=()=>{
      const chords=[0,Math.floor(steps.length/2),steps.length-1,0].map(i=>[at(i),at(i+2),at(i+4)]);
      playBeat(styles[idx('groove')][2],Array.from({length:8},(_,i)=>chords[i%4]),true);
    };
  }
  for(const id of ['tonic','scale','task'])$(id).onchange=draw;
  draw();
}
function playBeat(pattern,chords,solo=false,sub=pattern.length===7?2:pattern.length/4){
  stop();
  const unit=tempo()/sub;
  withSound((t,out)=>{
    const drum=percussion(out.context);
    chords.forEach((g,b)=>{
      const start=t+b*unit*pattern.length;
      later(()=>{
        $('target').textContent='Такт '+(b+1)+' · '+g.map(pc).join(' – ');
        if(solo)highlight([...piano.keys()].filter(m=>g.some(n=>pc(n)===pc(m))));
      },start-t);
      tone(g[0]-12,start,unit*pattern.length*.87,out,.12);
      g.slice(1).forEach(m=>tone(m,start,unit*pattern.length*.84,out,.055));
      [...pattern].forEach((v,j)=>{
        const time=start+unit*j;
        if(j%sub===0)drum(time,j/sub%2?'snare':'kick',out);
        if(j%sub===0||j%sub===Math.ceil(sub/2))drum(time,'hat',out);
        if(v==='1'){
          pluck(g[0],time,unit*1.6,out);
          const high=g[1]||g[0]+7;
          pluck(high,time,unit*1.4,out,high,false,.06);
        }
        if(!solo)later(()=>document.querySelectorAll('.step').forEach((el,k)=>el.classList.toggle('now',j===k)),time-t);
      });
    });
    later(()=>{$('target').textContent='Готово';stop()},unit*pattern.length*chords.length);
  });
}
function rhythm(){
  const presets=styles.concat(rows(`
Галоп|Один длинный и два коротких удара на долю.|1011101110111011|0 0
Обратный галоп|Сдвинь длинный удар в конец доли.|1110111011101110|0 0
Триоли|Три удара на каждую четверть.|111111111111|0 0
Синкопа|Сыграй перед долей и пропусти её начало.|10010100|0 5
`));
  panel.innerHTML=controlRow(select('genre','Рисунок',presets.map(r=>r[0]),tab==='riffs'?13:0)+select('tonic','Основа',keyboard,4))+'<p id="guide"></p><div class="line" id="pattern"></div><small>Нажми шаг, чтобы добавить атаку или паузу.</small>'+controlRow(btn('hear','▶ Играть',true)+btn('reset','Исходный рисунок')+'<a href="beats.html#beat-course">Школа битов</a><a href="#effects">Подобрать звук</a>')+'<p id="target"></p>';
  function change(){
    stop();root=idx('tonic');
    const [,tip,pattern,bass]=presets[idx('genre')];
    const chords=numbers(bass).map(d=>{
      const n=48+root+d;
      const style=idx('genre');
      if(style===0)return [n,n+4,n+10];
      if(style===7)return [n,n+(d===2?3:4),n+(d?10:11)];
      if(style===8||style===12)return [n,n+([2,9].includes(d)?3:4),n+(d?10:11),n+14];
      if(style===3)return [n,n+(d===0?3:4),n+7];
      return [n,n+7,n+12];
    });
    $('guide').textContent=tip+' Опорный бас · '+chords.map(g=>pc(g[0])).join(' – ')+'. В такте '+pattern.length+' шагов.';
    $('pattern').innerHTML=[...pattern].map((x,i)=>'<button class="step" aria-pressed="'+(x==='1')+'">'+(i+1)+'</button>').join('');
    const buttons=[...document.querySelectorAll('.step')];
    buttons.forEach(el=>el.onclick=()=>{stop();el.ariaPressed=String(el.ariaPressed!=='true')});
    $('hear').onclick=()=>playBeat(buttons.map(b=>+('true'===b.ariaPressed)).join(''),chords);
    setNotes(chords.flat(),true);
  }
  $('reset').onclick=$('genre').onchange=$('tonic').onchange=change;change();
}
function effects(){
  panel.innerHTML='<p>Сигнал идёт от первой педали к последней. Ноль отключает блок. Сравни одну и ту же фразу на слух и по форме волны.</p>'+controlRow(btn('hear','▶ С обработкой',true)+btn('dry','▶ Чистый звук')+btn('clear','Сбросить'))+'<canvas id="scope" width="900" height="160" aria-label="Начало сигнала"></canvas><div class="grid">'+pedals.map(([n,p,d],i)=>'<div class="tile"><b>'+(i+1)+' · '+n+'</b>'+slider('fx'+i,p,0,100,rack[i])+'<small>'+d+'</small></div>').join('')+'</div>';
  $('hear').onclick=()=>demoFX(rack);$('dry').onclick=()=>demoFX([]);
  $('clear').onclick=()=>{stop();rack.fill(0);effects()};
  pedals.forEach((_,i)=>$('fx'+i).oninput=()=>rack[i]=val('fx'+i));
}

function labs(){
  panel.innerHTML=select('experiment','Опыт',experiments.map(([n],i)=>(i+1)+'. '+n))+'<p id="guide"></p>'+
    '<div class="grid">'+slider('base','Клавиша MIDI',36,84,57)+slider('gap','Интервал, полутонов',0,12,0)+select('system','Строй',['Равномерный','Чистый','Пифагорейский'])+
    slider('delta','Сдвиг, Гц',-8,8,0,.25)+slider('count','Частичные тоны',1,12,6)+slider('stiff','Жёсткость B × 10⁴',0,20,0)+slider('density','Плотность, г/м',.3,6,1,.1)+slider('pickup','От бриджа, %',1,50,12)+slider('decay','Спад, с',.2,4,2,.1)+
    select('omit','Спектр',['Все','Без основного','Чётные'])+select('hum','Фон',['Нет','Single Coil','Humbucker'])+select('drive','Обработка',['Без обработки','Насыщение'])+'</div>'+
    controlRow(btn('hear','▶ Вместе',true)+btn('one','▶ Первый тон'))+'<div id="measure"></div><div class="grid"><div>Форма волны<canvas id="waveform" width="600" height="160"></canvas></div><div>Частичные тоны первой струны<canvas id="bars" width="600" height="160"></canvas></div></div><p id="partials"></p>';
  function calculate(){
    const m=val('base'),gap=val('gap'),f=hz(m),ratio=[2**(gap/12),[1,16/15,9/8,6/5,5/4,4/3,45/32,3/2,8/5,5/3,9/5,15/8,2][gap],[1,256/243,9/8,32/27,81/64,4/3,729/512,3/2,128/81,27/16,16/9,243/128,2][gap]][idx('system')];
    const g=f*ratio+val('delta'),b=val('stiff')*.0001;
    const partials=Array.from({length:val('count')},(_,i)=>{
      const n=i+1,r=n*Math.sqrt((1+b*n*n)/(1+b));
      const amp=(idx('omit')===1&&n===1||idx('omit')===2&&n%2)?0:wave(n*val('pickup')/200)/n;
      return [r,amp];
    });
    const length=.648,force=x=>(2*length*x)**2*val('density')/1000;
    $('measure').textContent=nameOf(m)+' · '+f.toFixed(2)+' → '+g.toFixed(2)+' Гц · отношение '+(g/f).toFixed(5)+' · разность '+Math.abs(g-f).toFixed(2)+' Гц. При мензуре 648 мм лад '+gap+' оставляет '+(648*2**(-gap/12)).toFixed(1)+' мм. Расчётное натяжение при неизменной длине 648 мм · '+force(f).toFixed(1)+' → '+force(g).toFixed(1)+' Н.';
    const sound=(t,both=true)=>{
      let sum=0;
      for(const [r,a] of partials)sum+=a*(wave(f*r*t)+(both?wave(g*r*t):0));
      return .23*sum*Math.exp(-t/valDecay)+(hum?.06*wave(50*t):0);
    };
    const valDecay=val('decay'),hum=idx('hum')===1;
    plot('waveform',Array.from({length:800},(_,i)=>sound(i/(200*f))));
    plot('bars',partials.map(p=>Math.abs(p[1])),true);
    $('partials').textContent=partials.filter(p=>Math.abs(p[1])>.0001).map(p=>(p[0]*f).toFixed(1)).join(' · ')+' Гц';
    const play=both=>withSound((t,o)=>renderBuffer(o,t,4,s=>sound(s,both),idx('drive')?[0,0,75]:[],'waveform'));
    $('hear').onclick=()=>play(true);$('one').onclick=()=>play(false);
  }
  function preset(){
    stop();const i=idx('experiment');$('guide').textContent=experiments[i][1];
    $('gap').value=experiments[i][2];$('delta').value=i===6?3:0;$('system').selectedIndex=i===3?2:i===4?1:0;
    $('stiff').value=i===9?6:0;$('omit').selectedIndex=i===11?1:i===15?2:0;$('hum').selectedIndex=i===17?1:0;
    $('drive').selectedIndex=i===19?1:0;
    panel.querySelectorAll('input').forEach(el=>el.nextElementSibling.value=el.value);
    calculate();
  }
  panel.oninput=e=>e.target.id==='experiment'?preset():calculate();
  preset();
}
const challenges=['Найди ноту','Запомни гриф','Охотник за интервалами','Собери аккорд','Узнай эффект','Точный бенд','Ритмический снайпер','Музыкальный переводчик','Слуховой диктант','Мастер импровизации','Аккордовая память','Разбери рифф'];
function games(){
  panel.innerHTML=controlRow(select('game','Игра',challenges)+btn('new','Новое задание',true))+'<div id="challenge"></div>';
  $('new').onclick=$('game').onchange=round;
  round();
  function round(){
    stop();answer=null;setNotes([]);tell('');$('score').innerHTML='';$('pitch').textContent='';
    const id=idx('game'),zone=$('challenge'),base=pick([60,62,64,65,67]),third=pick([3,4]);
    const win=()=>{
      if(win.done)return;
      win.done=true;answer=null;saved.wins=(saved.wins||0)+1;save();tell('Верно! Решено заданий · '+saved.wins);
    };
    if(id===4){
      const ids=[2,9,12,8],secret=pick(ids);
      zone.innerHTML=controlRow(btn('listen','▶ Загадка')+ids.map(i=>btn('guess'+i,pedals[i][0])).join(''));
      $('listen').onclick=()=>demoFX(pedals.map((_,i)=>i===secret?85:0));
      ids.forEach(i=>$('guess'+i).onclick=()=>i===secret?win():tell('Послушай ещё раз.'));
      return;
    }
    if(id===5){
      const goal=pick([50,100,150,200]);
      zone.innerHTML='<p>Подтяни звук ползунком до образца на слух.</p>'+slider('bend','Подтяжка',0,220,0)+controlRow(btn('sample','▶ Цель')+btn('try','▶ Мой бенд')+btn('check','Сравнить'));
      $('sample').onclick=()=>sequence([[60+goal/100]],1,true);
      $('try').onclick=()=>withSound((t,o)=>pluck(60,t,1.8,o,60+val('bend')/100));
      $('check').onclick=()=>Math.abs(goal-val('bend'))<=5?win():tell('Отклонение '+(val('bend')-goal)+' центов');
      return;
    }
    if(id===6){
      zone.innerHTML='<p>После четырёх щелчков нажми «Удар» четыре раза в пульсе.</p>'+controlRow(btn('go','▶ Отсчёт')+btn('tap','Удар'));
      let start,beat,n;
      $('go').onclick=()=>{stop();beat=tempo();n=0;withSound((t,o)=>{
        start=t;for(let i=0;i<8;i++)click(t+i*beat,i%4===0,o);
      })};
      $('tap').onclick=()=>{
        if(!start)return;
        const ms=Math.round(1000*(audio.currentTime-start-(4+n)*beat));
        if(Math.abs(ms)>150){tell(ms+' мс · начни отсчёт заново');start=0}
        else if(++n===4){start=0;win()}else tell(n+' / 4 · '+ms+' мс');
      };
      return;
    }
    const triad=[base,base+third,base+7];
    const seq=[[base],Array.from({length:3},()=>pick([57,59,60,62,64])),[base+third],triad,[],[],[],[base],
      Array.from({length:4},()=>pick([60,62,64,67])),[],triad.concat(triad.map(n=>n+2)),Array.from({length:5},()=>pick([52,55,57,59]))][id];
    const instructions=['За 10 секунд найди на грифе '+nameOf(base),'Запомни три высоты и повтори на грифе после подсветки.','Сыграй '+(third===3?'малую':'большую')+' терцию вверх от '+nameOf(base),'Построй '+(third===3?'минорное':'мажорное')+' трезвучие вверх от '+nameOf(base)+' снизу вверх.','','','','Найди на грифе подсвеченную клавишу.','Повтори четыре ноты на слух на любом инструменте.','Сыграй шесть звуков из A C D E G. Заверши на A.','Запомни два созвучия и повтори их снизу вверх.','Восстанови пять высот риффа на грифе.'];
    zone.innerHTML='<p>'+instructions[id]+'</p>'+([1,8,10,11].includes(id)?btn('listen','▶ Послушать'):'');
    if(id===7){setNotes([base],false,null,()=>false);centerOn(piano.get(base))}
    if(id===0)later(()=>{if(!win.done){answer=null;tell('Время вышло. Попробуй новое задание.')}},10);
    let j=0;
    if($('listen'))$('listen').onclick=()=>{
      j=0;stop();tell('');
      if(id===1)sequence(seq.map(n=>[n]));
      else withSound((t,o)=>seq.forEach((m,i)=>pluck(m,t+(id===10?Math.floor(i/3)*1.1:i*.46),id===10?1.5:.7,o)));
    };
    answer=(m,from)=>{
      if([0,1,7,11].includes(id)&&from!=='wood')return tell('Сыграй на грифе.');
      if(id===9){
        if(![9,0,2,4,7].includes(m%12)||j===5&&m%12!==9)return tell('Проверь звук. '+(j===5?'Заверши на A.':''));
        if(++j===6)return win();
      }else{
        if(seq[j]!==m)return tell('Попробуй другой звук на шаге '+(j+1));
        if(++j===seq.length)return win();
      }
      tell('Верно · '+j);
    };
  }
}
function journal(){
  panel.innerHTML='<p>Решено игровых заданий · '+(saved.wins||0)+'</p><textarea id="memo" rows="3" placeholder="Что получилось, в каком темпе, что повторить"></textarea>'+controlRow(btn('save','Сохранить',true)+'<a href="session.html">План занятий</a>')+'<div id="entries"></div>';
  $('save').onclick=()=>{if($('memo').value.trim()){saved.notes.unshift(new Date().toLocaleDateString('ru')+' · '+$('memo').value);save();journal()}};
  for(const note of saved.notes){const p=document.createElement('p');p.textContent=note;$('entries').append(p)}
  for(const key of Object.keys(saved.done)){
    const [page,n]=key.split('-'),a=document.createElement('a');a.href='#'+key;
    a.textContent='✓ '+chapters[page]+' · '+n;$('entries').append(a,document.createElement('br'));
  }
}
function render(){
  guitarPage.abort();
  guitarPage=new AbortController();
  stop();answer=null;panel.oninput=null;root=0;setNotes([]);tell('');$('score').innerHTML='';$('pitch').textContent='';
  const [page,n]=route().split('-');
  tab=Object.hasOwn(chapters,page)?page:'neck';
  const keys=tab==='theory2';
  $('instrument-title').textContent=keys?'Теория за клавишами · уроки 97–144':'Школа гитары';
  document.title=$('instrument-title').textContent+' · Клавир';
  $('course-parts').hidden=!keys;
  $('board').classList.toggle('piano-only',keys);
  progress();
  $('heading').textContent=chapters[tab];
  $('board').hidden=['effects','journal','labs','tools','library'].includes(tab);
  for(const a of $('tabs').querySelectorAll('a')){
    a.hidden=(a.id==='theory2')!==keys;
    if(a.hash==='#'+tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  for(const group of $('tabs').children){
    group.hidden=!group.querySelector('a:not([hidden])');
    group.open=!!group.querySelector('[aria-current]')||(!keys&&innerWidth>850);
  }
  if(['school','technique','theory2'].includes(tab))lessonPage(Number(n)-(tab==='theory2'?97:1));
  else if(Object.hasOwn(guitarPractice,tab))practicePage(Number(n)-1);
  else if(tab==='acoustic'||tab==='picking')acousticPage(Number(n)-1);
  else if(tab==='classical')classicalPage(Number(n)-1);
  else if(tab==='jazz'||tab==='band')bandPage(Number(n)-1);
  else ({neck,chords,scales:scalePage,styles:rhythm,riffs:rhythm,effects,labs,games,journal,tuner:tunerPage,tools:toolsPage,library:libraryPage})[tab]();
}
const tabSections=[
  ['Школы','classical school jazz library studies sor'],
  ['Практика','tuner tools neck exercises notes chords scales technique games journal'],
  ['Репертуар и звук','acoustic picking songs band riffs styles effects labs'],
  ['Курс теории','theory2']
];
$('tabs').innerHTML=tabSections.map(([title,ids])=>'<details><summary>'+title+'</summary><div>'+
  ids.split(' ').map(k=>'<a id="'+k+'" href="#'+k+'">'+chapters[k]+'</a>').join('')+'</div></details>').join('');
const guitarCollections={...guitarPractice,acoustic:guitarSongbook,picking:guitarRightHand,classical:classicalLessons,jazz:jazzGuitar};
for(const [prefix,list,start] of [['school',guitarLessons,1],['theory2',keysLessons,97],...Object.entries(guitarCollections).map(([id,list])=>[id,list,1])]){
  list.forEach((_,i)=>{
    const marker=document.createElement('span');
    marker.id=prefix+'-'+(start+i);marker.hidden=true;$('content').before(marker);
  });
}
$('tune').innerHTML=options(Object.keys(tunings));
for(const id of ['lefty','tune','frets'])$(id).onchange=()=>{
  buildNeck();
  if(tab==='chords'||tab==='scales')$('tonic').onchange();
  else if(tab==='neck')mapNote(last);
  else render();
};
$('labels').onchange=()=>highlight();
panel.addEventListener('input',e=>{if(e.target.type==='range')e.target.nextElementSibling.value=e.target.value});
window.addEventListener('hashchange',()=>{render();$('content').scrollIntoView()});
buildNeck();render();

