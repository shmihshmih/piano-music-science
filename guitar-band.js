'use strict';
const jazzGuitar=[
  ['Каркас септаккорда','Оставь приму, терцию и септиму. Проведи большим пальцем по басу и ответь двумя верхними голосами. Сравни звучание с полным аккордом.',0,0],
  ['Связка ii–V–I','Выбери тональность. На каждом аккорде сыграй по одному щипку на первую долю. Услышь движение септимы в терцию следующего аккорда. Пройди все 12 тональностей.',0,0],
  ['Четыре голоса · Drop 2','В тесном расположении опусти второй голос сверху на октаву. Сыграй каждую форму сначала одновременно, затем по струнам снизу вверх.',1,0],
  ['Широкое расположение · Drop 3','Опусти третий голос сверху на октаву. Пропусти струну между басом и тремя верхними голосами. Играй пальцами.',2,0],
  ['Свинг и акценты','Включи свинг. Отметь ногой четверти, играй короткие аккорды на вторую и четвёртую. Смести второй акцент на последнюю восьмую.',0,0],
  ['Шагающий бас','Выдели партию баса. Повтори за ней четыре ноты каждого такта, затем добавь два верхних голоса на вторую долю.',0,0],
  ['Аккордовая мелодия','Послушай отдельно верхние ноты. Вступай всем аккордом и сохраняй верхний голос, когда остальные струны уже молчат. Попробуй другое обращение.',1,1],
  ['Блюз · 12 тактов','Проследи за сменой I7, IV7 и V7. Отключи ритм-гитару и сыграй с ансамблем два круга. Второй начни тише первого.',0,2],
  ['Импровизация · вопрос и ответ','Оставь барабаны и бас. В первом такте задай вопрос тремя звуками аккорда, второй посвяти паузе, в третьем ответь на тонике.',1,0],
  ['Этюд · четыре остановки','Сыграй сначала нижний голос, затем верхний и соедини их. Сравни свою фразу с примером. Повтори на полтона выше.',2,1]
];
if(typeof module!=='undefined')module.exports={jazz:jazzGuitar};

const progressions=[
  ['ii–V–I','Dm7 G7 Cmaj7 Cmaj7'],
  ['Круг I–vi–ii–V','Cmaj7 Am7 Dm7 G7'],
  ['Блюз · 12 тактов','C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7'],
  ['Поп · четыре аккорда','C G Am F'],
  ['Рок · минор','Am F C G'],
  ['Вальс','C Am Dm G7']
];
function bandControls(full){
  return controlRow(select('groove','Стиль',['Поп','Рок','Свинг','Босса','Фанк'],full?2:0)+
    [['Drums','Ударные'],['Bass','Бас'],['Keys','Пианино'],['Guitar','Гитара']].map(([id,title])=>
      '<label><input type="checkbox" id="track'+id+'" '+(full||id==='Guitar'?'checked':'')+'> '+title+'</label>').join(''))+
    '<small>Сними галочку с партии, которую хочешь сыграть. После изменения состава запусти воспроизведение заново.</small>';
}
function chordInfo(name,transpose){
  const suffix=name.slice(1),key=(keyboard.indexOf(name[0])+transpose)%12;
  const intervals=formulas[suffix||'Мажор'];
  return {key,name:pc(key)+suffix,intervals};
}
function bassLine(info){
  const [a,b,c,d]=info.intervals;
  const bass=info.key+36;
  return [a,b,c,d??b].map(n=>n+bass);
}
function backingBar(time,out,drum,info,beat,count){
  const style=val('groove'),walk=bassLine(info);
  const keys=info.intervals.map(n=>n+info.key+48);
  for(let i=0;i<count;i++){
    const t=time+i*beat;
    if($('trackDrums').checked){
      drum(t,'hat',out);
      drum(t+beat*(style===2?2/3:.5),'hat',out);
      if(i===0||count===4&&i===2)drum(t,'kick',out);
      else if(i%2||count===3)drum(t,'snare',out);
      if(style===1&&i===2||style===4&&i===0)drum(t+beat*.5,'kick',out);
    }
    if($('trackBass').checked){
      const m=style===2?walk[i]:walk[i%2===0?0:2];
      if(style!==3||i%2===0)tone(m,t,beat*(style===3?1.7:.76),out,.103);
    }
    if($('trackKeys').checked){
      const pos=[[0,2],[0],[1,3],[0,1.5,2.5],[.5,1.5,3]][style].find(n=>Math.floor(n)===i);
      if(pos!=null)for(const m of keys)tone(m,time+pos*beat,beat*(style<2?1.4:.38),out,.034);
    }
  }
}

// Work with actual sounding pitches. Drop the selected voice before
// mapping bass to treble onto adjacent strings (one gap for Drop 3).
function bandShapes(info,kind){
  const candidates=[],offsets=info.intervals;
  const shell=kind===0||offsets.length<4;
  const strings=shell?[[5,3,2],[4,3,2],[4,2,1],[3,2,1]]:
    kind===1?[[5,4,3,2],[4,3,2,1],[3,2,1,0]]:[[5,3,2,1],[4,2,1,0]];
  for(let oct=36;oct<=60;oct+=12)for(let inversion=0;inversion<(shell?2:4);inversion++){
    let notes=offsets.map(n=>n+info.key+oct);
    if(shell){
      notes=[notes[0],notes[1],notes.at(-1)];
      if(inversion)notes=[notes[0],notes[2],notes[1]+12];
    }else{
      for(let i=0;i<inversion;i++)notes.push(notes.shift()+12);
      notes.unshift(notes.splice(kind===1?2:1,1)[0]-12);
    }
    for(const group of strings){
      const frets=group.map((s,i)=>notes[i]-tuning()[s]);
      const held=frets.filter(f=>f>0);
      if(frets.some(f=>f<0||f>fretCount())||Math.max(...held)-Math.min(...held)>4)continue;
      const form=Array(6).fill(NaN);
      group.forEach((s,i)=>form[s]=frets[i]);
      candidates.push({form,notes,strings:group,position:Math.max(...frets)});
    }
  }
  return candidates.sort((a,b)=>a.position-b.position);
}

function bandPage(index){
  const jazz=tab==='jazz';
  if(!jazzGuitar[index])index=0;
  const [,tip,kind,cycle]=jazzGuitar[index];
  panel.innerHTML=(jazz?controlRow(select('jazzLesson','Урок',jazzGuitar.map(([title],i)=>(i+1)+'. '+title),index))+'<p>'+tip+'</p>':'')+
    controlRow(select('cycle','Гармония',progressions.map(row=>row[0]),jazz?cycle:3)+
      select('keyBand','Центр мажора',keyboard)+select('drop','Расположение',['Каркас','Drop 2','Drop 3'],jazz?kind:0))+
    bandControls(true)+controlRow(btn('playBand','▶ Играть с группой',true)+select('rounds','Круги',['1','2','4'])+
      select('isolate','Практика',['Вся группа','Только верхний голос','Только бас','Два голоса']))+
    '<p class="tip" id="bandStatus"></p>'+handView()+'<div class="grid" id="changeCards"></div>'+
    '<small>Лады слева направо от шестой струны до первой. × — пропусти. Для трезвучия показываем три звука. Размер 4/4, у вальса 3/4.</small>';
  if(jazz)$('jazzLesson').onchange=()=>location.hash='jazz-'+(val('jazzLesson')+1);
  if(jazz){
    const key='jazz-'+(index+1);
    panel.insertAdjacentHTML('beforeend',controlRow(btn('jazzDone',saved.done[key]?'✓ Пройдено':'Отметить пройденным')+
      (index+1<jazzGuitar.length?'<a href="#jazz-'+(index+2)+'">Следующий урок →</a>':'<a href="#band">Перейти к группе</a>')));
    $('jazzDone').onclick=()=>{
      if(saved.done[key])delete saved.done[key];else saved.done[key]=true;
      save();$('jazzDone').textContent=saved.done[key]?'✓ Пройдено':'Отметить пройденным';
    };
    if(index===5)$('isolate').value='2';
    if(index===6)$('isolate').value='1';
    if(index===9)$('isolate').value='3';
  }
  if(!jazz)$('groove').value='0';
  if(jazz&&index===7)$('trackGuitar').checked=false;
  function draw(){
    stop();
    const count=val('cycle')===5?3:4;
    const changes=progressions[val('cycle')][1].split(' ').map(chord=>{
      const info=chordInfo(chord,val('keyBand'));
      return {info,options:bandShapes(info,val('drop')),choice:0};
    });
    const grid=$('changeCards');
    grid.replaceChildren();
    $('bandStatus').textContent='Нажми аккорд для образца. Кнопка ↻ меняет аппликатуру.';
    if(changes.some(c=>!c.options.length)){
      $('bandStatus').textContent='Нет удобного расположения в этом строе. Смените строй или расположение.';
      $('playBand').disabled=true;return;
    }
    $('playBand').disabled=false;
    const selected=c=>c.options[c.choice];
    function display(c){
      const {form,notes,strings}=selected(c);
      setNotes(notes,false,form);
      showFingers(form,strings,'',c.info.name);
    }
    changes.forEach((c,i)=>{
      const card=document.createElement('div');
      card.className='tile';
      card.innerHTML='<button class="hear-grip">'+(i+1)+' · '+c.info.name+'</button> <button aria-label="Сменить аппликатуру такта '+(i+1)+'">↻</button><div></div><small></small>';
      grid.append(card);
      function label(){
        const {form,notes}=selected(c);
        card.querySelector('div').textContent=[...form].reverse().map(f=>Number.isFinite(f)?f:'×').join('  ');
        card.querySelector('small').textContent=notes.map(nameOf).join(' · ')+
          (index===5&&jazz?' · Бас '+bassLine(c.info).map(nameOf).join(' → '):'');
      }
      card.children[1].onclick=()=>{stop();c.choice=(c.choice+1)%c.options.length;label();display(c)};
      card.children[0].onclick=()=>{
        stop();display(c);
        withSound((t,o)=>selected(c).notes.forEach((m,k)=>pluck(m,t+k*.05,1.5,o)));
      };
      label();
    });
    display(changes[0]);
    $('playBand').onclick=()=>{
      stop();
      const beat=tempo(),rounds=[1,2,4][val('rounds')],mode=val('isolate');
      if(!mode&&!panel.querySelector('input:checked')){tell('Выбери хотя бы одну партию.');return}
      withSound((time,out)=>{
        const drum=percussion(out.context);
        const length=rounds*changes.length;
        for(let i=0;i<length;i++){
          const bar=i%changes.length,c=changes[bar],delay=i*count*beat;
          const {notes,form,strings}=selected(c);
          const t=time+delay;
          if(!mode)backingBar(t,out,drum,c.info,beat,count);
          if(mode===2||mode===3)bassLine(c.info).slice(0,count).forEach((m,j)=>tone(m,t+j*beat,beat*.9,out,.13));
          if(mode===1||mode===3)pluck(notes.at(-1),t,beat*count,out);
          if(!mode&&$('trackGuitar').checked){
            const rhythm=[[0,1.5,2,3.5],[0,.5,1,2,2.5,3],[1,3],[0,1.5,3],[.5,1.5,2.5,3.5]][val('groove')];
            for(const step of rhythm.filter(n=>n<count))
              notes.forEach((m,j)=>pluck(m,t+step*beat+j*.012,beat*.6,out,m,false,.064));
          }
          later(()=>{
            grid.querySelector('.now')?.classList.remove('now');
            grid.children[bar].classList.add('now');
            $('bandStatus').textContent='Круг '+(1+Math.floor(i/changes.length))+' · такт '+(bar+1)+' · '+c.info.name;
            setNotes(notes,false,form);
            showFingers(form,strings,'',c.info.name);
          },delay);
        }
        later(()=>{grid.querySelector('.now')?.classList.remove('now');$('bandStatus').textContent='Готово'},count*length*beat);
      });
    };
  }
  for(const id of ['cycle','keyBand','drop'])$(id).onchange=draw;
  draw();
}
