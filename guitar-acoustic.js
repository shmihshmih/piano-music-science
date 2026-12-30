'use strict';
// Each symbol takes an eighth note. B = root, A = alternate bass.
const guitarRightHand=[
  ['Первые щипки','B-3-2-1-','Веди большой палец от ладони. После каждого баса сыграй i, m, a по одной ноте на долю.','Em Am'],
  ['Восьмёрка','B3231323','Оставь указательный палец у третьей струны. Он возвращается после каждого другого пальца.','Am Em C G'],
  ['Встречный перебор','B321A123','После первого подъёма смени бас и пройди струны в обратном направлении.','C G Am Em'],
  ['Две волны','B321A321','Сохрани порядок i–m–a после каждого баса. Проверь, что мелодия на первой струне слышна.','C Am F G'],
  ['Обратный перебор','B123A123','После баса начинай с безымянного пальца. Не подталкивай кисть локтем.','Em G D Am'],
  ['Колокол','B312A312','Выделяй первую струну. Оставляй остальные звуки звучать до смены аккорда.','Cmaj7 Am Dm7 G7'],
  ['Бас и щипок','B-T-A-T-','Сыграй три верхние струны одновременно. Чередуй басы на первой и третьей долях.','G D C G'],
  ['Пинч · бас с верхним голосом','P323Q323','На первую и третью долю сыграй бас вместе с первой струной. Слушай верхнюю ноту.','C G Am F'],
  ['Трэвис · независимый бас','B3A2B3A1','Сначала сыграй только басы на все четыре доли. Затем добавь верхние струны между ними.','C Am E7 Am'],
  ['Тремоло · подготовка','B111A111','После баса трижды извлеки звук первой струны пальцами a–m–i. Начни с 45 уд/мин.','Am Dm E7 Am'],
  ['Четыре вниз','D-D-D-D-','Удар вниз на каждую долю. Сохраняй движение руки вверх между ударами.','Em C G D'],
  ['Бой шестёрка','D-DU-UDU','Считай «раз-и-два-и-три-и-четыре-и». На третьей доле проведи руку вниз мимо струн.','Am F C G'],
  ['Бой с глушением','D-XU-UXU','На вторую и четвёртую доли коснись струн ребром ладони. Добейся короткого шороха.','Em Am D G'],
  ['Кантри · бас и бой','B-DUA-DU','Чередуй основной и дополнительный бас. Удары вверх делай только по верхним струнам.','G C D7 G'],
  ['Регги · слабые доли','-U-U-U-U','Играй коротко на каждое «и». Глуши струны перед следующей сильной долей.','Am G F E7'],
  ['Босса · смещения','BT-TAT-T','Сохрани бас на первой и третьей долях. Короткие аккорды между ними сыграй тремя пальцами.','Dm7 G7 Cmaj7 Am'],
  ['Вальс · бас и два аккорда','B-T-T-','Считай на три. Бас на раз, два лёгких щипка на два и три.','Am Dm E7 Am'],
  ['Классическая шестёрка','B32123','Сыграй p–i–m–a–m–i. Стремись к ровной громкости всех шести восьмых.','C G Am Em'],
  ['Вальс с верхним голосом','P32123','Выдели верхний голос в начале такта, затем мягко вернись к басу.','Dm Am E7 Am'],
  ['Вальсовый бой','B-DUDU','На раз сыграй только бас, на два и три добавь лёгкие пары ударов.','G D7 G C']
];

// Original songs for voice and six-string guitar. Each digit is one sung
// syllable on a quarter beat, from C4 (1) through C5 (8).
const guitarSongbook=[
  ['Окна во двор',0,'Em Am Em Am C Am Em Em','3357 6533 3575 6533 5358 6536 5753 5233',
    'Ста-рый двор наш|ти-хо дрем-лет|Кот на кры-ше|ло-вит звёз-ды|Я от-кро-ю|ок-на на-стежь|Ты сыг-ра-ешь|я спо-ю вновь'],
  ['У костра',1,'Am Em Am Em C G E7 Am','6136 7533 6365 3235 5358 7255 7373 6166',
    'До-го-ра-ют|уг-ли в пе-пле|Над ре-ко-ю|сты-нет ве-чер|Ты под-бро-сишь|вет-ку в пла-мя|И све-тле-ют|на-ши ли-ца'],
  ['Дорога к морю',11,'G D Em C G D C G','5572 2626 3575 3135 7257 6262 3585 2755',
    'Мы свер-ну-ли|на рас-све-те|К ста-рой бух-те|за хол-ма-ми|Там на пир-се|мо-крый ве-тер|Ло-вит солн-це|па-ру-са-ми'],
  ['Дождь на даче',2,'C G Am Em F C G C','1353 2575 6136 7533 4646 5353 2752 1311',
    'Сно-ва ка-пли|по же-ле-зу|Ба-ра-ба-нят|до рас-све-та|Я под э-тот|шум ве-сё-лый|На-и-гра-ю|пес-ню ле-та'],
  ['Кот и нитка',6,'C G C G F C G C','3355 7722 1355 2755 4466 5533 2257 3311',
    'Ры-жий кот наш|за клу-боч-ком|Мчит-ся бо-ком|по ков-ри-ку|Нить пет-ля-ет|под ди-ва-ном|Кот за-ти-хнет|ря-дом с на-ми'],
  ['Велосипед',13,'G C D7 G Em C D7 G','5275 3585 2622 5755 3573 3135 6262 5755',
    'По до-ро-ге|меж лу-га-ми|Я ле-чу на|двух ко-лё-сах|Ве-тер сви-щет|за пле-ча-ми|Сох-нут ка-пли|на бе-рё-зах'],
  ['Тёплый свет',7,'C Am F G C Am G C','3585 6361 4641 2755 5358 6631 2572 3131',
    'В до-ме ста-ром|лам-па све-тит|На сто-ле чай|с мя-той сты-нет|До рас-све-та|мы с то-бо-ю|Пес-ни дет-ства|пе-ре-по-ём'],
  ['Последний автобус',12,'Em C G D Em C D Em','7535 8353 5275 2622 3577 8535 6226 7533',
    'Мчит ав-то-бус|ми-мо пар-ка|Мо-крый го-род|в жёл-тых пят-нах|Мы про-е-дем|до ко-неч-ной|А об-рат-но|шаг за ша-гом'],
  ['Кафе у моста',15,'Dm7 G7 Cmaj7 Am Dm7 G7 Cmaj7 Cmaj7','2468 7542 3575 6361 4264 7524 3753 2311',
    'За о-кош-ком|сты-нет го-род|Ко-фе пах-нет|шо-ко-ла-дом|Дождь ри-су-ет|на вит-ри-не|Две фи-гу-ры|ря-дом, ря-дом'],
  ['Маленький вальс',16,'Am Dm E7 Am Dm Am E7 Am','636 642 373 616 246 631 737 366',
    'Ста-рый сад|весь в цве-ту|Слы-шу я|за вер-сту|Вальс плы-вёт|над ре-кой|Ты тан-цуй|здесь со мной'],
  ['Бумажный кораблик',17,'C G Am Em F C G C','135 752 613 753 461 535 725 311',
    'По ру-чью|в даль-ний путь|Я плы-ву|не свер-нуть|За уг-лом|вдруг най-ду|О-ке-ан|я в пру-ду'],
  ['Станция Сосны',19,'G D7 G C Am D7 G G','527 652 575 358 631 262 725 755',
    'За ок-ном|лес гус-той|По-езд мой|ты по-стой|Вон мой дом|у ре-ки|Мне до-мой|час ид-ти']
];

const acousticForms={C:'×32010',G:'320003',Am:'×02210',Em:'022000',Dm:'××0231',F:'××3211',
  C7:'×32310',D7:'××0212',Dm7:'××0211',G7:'320001',Cmaj7:'×32000',D:'××0232',E7:'020100',
  A:'×02220',E:'022100',A7:'×02020',B7:'×21202',Bm:'×24432',Fmaj7:'××3210',Am7:'×02010'};


function pickingStep(symbol,form,pattern,j){
  const root=form.findLastIndex(Number.isFinite);
  const alt=root===4?3:4;
  // D and F shapes use a fifth below the root for the alternating bass.
  const frets=form.slice();
  if(root===3)frets[4]=form[3]===0?0:3;
  const triad=[2,1,0],down=form.map((_,i)=>i).filter(i=>Number.isFinite(form[i])).reverse();
  const strings=({B:[root],A:[alt],P:[root,0],Q:[alt,0],T:triad,D:down,U:[0,1,2],R:down,H:[],X:[], '-':[]})[symbol]||[Number(symbol)-1];
  const mark=({B:'p',A:'p',P:'p+a',Q:'p+a',T:'ima',D:'↓',U:'↑',R:'веер',H:'удар',X:'×','-':'·',3:'i',2:'m',1:'a'})[symbol];
  return {symbol,strings,form:symbol==='A'||symbol==='Q'?frets:form,
    mark:pattern==='B111A111'&&symbol==='1'?'ami'[j%4-1]:mark};
}

// Fingerstyle: give the tune its own string. Choose a close bass position
// and insert a chord tone between the two lines on the offbeat.
function soloBeat(c,pitch,j){
  const open=tuning(),chord=Array.from(acousticForms[c],Number).reverse();
  const top=open.findIndex(n=>n<=pitch),f=pitch-open[top];
  const bass=keyboard.indexOf(c[0]),notes=chord.map((n,s)=>(open[s]+n)%12);
  const form=Array(6).fill(NaN);
  form[top]=f;
  const near=n=>n===0||!f||Math.abs(n-f)<=3;
  const available=[3,4,5].map(s=>[s,(bass+60-open[s])%12]).filter(([,n])=>near(n));
  const [low,b]=available.sort((a,b)=>a[1]-b[1])[0];
  form[low]=b;
  const middle=[];
  for(let s=top+1;s<low;s++)for(let n=0;n<=9;n++){
    const m=open[s]+n,held=[n,b,f].filter(x=>x>0);
    if(notes.includes(m%12)&&m<pitch&&m>open[low]+b&&Math.max(...held)-Math.min(...held)<=3)
      middle.push([s,n,m%12===bass?2:0]);
  }
  const mid=middle.sort((a,b)=>a[2]-b[2]||a[1]-b[1])[0];
  if(mid)form[mid[0]]=mid[1];
  const attack=j%2===0;
  const strings=attack?(j%4===0?[low,top]:[top]):mid?[mid[0]]:[];
  return {form,strings,symbol:'S',mark:strings.map(s=>'amippp'[s]).join('+')||'·'};
}

let acousticCategory='';
function acousticPage(index){
  const song=tab==='acoustic';
  const list=song?guitarSongbook:guitarRightHand;
  if(!list[index])index=0;
  panel.innerHTML=controlRow(select('piece',song?'Авторская песня':'Практикум',list.map((row,i)=>song?songStyles[i]+' · '+row[0]:row[0]),index));
  if(song){
    const styles=[...new Set(songStyles)];
    $('piece').parentNode.insertAdjacentHTML('beforebegin',select('category','Жанр',['Все жанры',...styles]));
    if(acousticCategory!==songStyles[index])acousticCategory='';
    $('category').value=styles.indexOf(acousticCategory)+1;
    function filterSongs(){
      for(const o of $('piece').options)o.hidden=!!acousticCategory&&songStyles[o.index]!==acousticCategory;
    }
    filterSongs();
    $('category').onchange=()=>{
      acousticCategory=styles[val('category')-1]||'';
      filterSongs();
      if($('piece').selectedOptions[0].hidden){
        $('piece').value=songStyles.indexOf(acousticCategory);
        $('piece').onchange();
      }
    };
  }
  $('piece').onchange=()=>location.hash=tab+'-'+(val('piece')+1);
  if(idx('tune')!==0){
    panel.insertAdjacentHTML('beforeend','<p>Для этих аппликатур нужен стандартный строй.</p>'+btn('standard','Выбрать E Standard'));
    $('standard').onclick=()=>{$('tune').selectedIndex=0;$('tune').onchange()};
    return;
  }
  const [,preset,progression,melody,lyrics]=list[index];
  const initial=song?preset:index;
  const size=guitarRightHand[initial][1].length;
  const choices=guitarRightHand.map((row,i)=>[row,i]).filter(([row])=>row[1].length===size);
  const chords=(song?progression:melody).split(' ');
  const lines=song?lyrics.split('|'):[];
  const guide=song?melody.split(' ').map(bar=>[...bar].map(n=>[0,60,62,64,65,67,69,71,72][n])):[];
  const formOf=c=>Array.from(acousticForms[c],Number).reverse();
  panel.insertAdjacentHTML('beforeend',
    controlRow(select('capo','Каподастр',['Без капо',...Array.from({length:9},(_,i)=>(i+1)+' лад')])+
      (song?select('difficulty','Уровень',['1 · Простые аккорды','2 · Перебор или бой','3 · Соло с басом'],1):''))+
    (song?controlRow(select('pattern','Правая рука',choices.map(([row])=>row[0]),choices.findIndex(([,i])=>i===initial))+
      '<label><input id="guideVoice" type="checkbox" checked> Мелодия для пения</label>'):
      controlRow(select('holdChord','Левая рука',['Смена аккордов',...Object.keys(acousticForms)])))+
    '<p class="tip" id="pickingHint"></p>'+handView()+
    (song?'<details><summary>Минусовка и состав группы</summary>'+bandControls(false)+'</details>':'')+
    controlRow(btn('playAcoustic','▶ Играть',true)+select('startBar','Фрагмент',['Все такты',...chords.map((_,i)=>'Такт '+(i+1))])+
      select('times','Повторы',['Один раз','Два раза','Четыре раза']))+
    '<small>Размер '+size/2+'/4 · p — большой, i — указательный, m — средний, a — безымянный. Вместе написанные пальцы играют одновременно. ↓ и ↑ — бой, × — глушение, · — пропусти удар.</small>'+
    '<div class="line" id="grips"></div><small>Аккорды от шестой струны к первой. × — пропусти струну. В табулатуре первая струна сверху. Нажми такт для прослушивания.</small>'+
    (song?'<p>Буквы под табулатурой — ноты для голоса. Спой по одному слогу на долю.</p>':'')+
    '<div class="picking-grid"></div>');
  const grid=panel.querySelector('.picking-grid');
  function draw(){
    stop();
    const capo=val('capo'),level=song?val('difficulty'):1;
    const actual=c=>pc(keyboard.indexOf(c[0])+capo)+c.slice(1);
    if(song)$('pattern').disabled=level!==1;
    const [name,pattern,hint]=level===0?['Аккорды',size===8?'D---D---':'D-----','Начни с редких ударов вниз. Меняй аккорд перед первой долей.']:
      level===2?['Соло','S'.repeat(size),'Играй мелодию на каждую долю, бас на первую и третью. Между ними добавляй средний голос.']:
      guitarRightHand[song?choices[val('pattern')][1]:index];
    $('pickingHint').textContent=name+' · '+hint+(capo?' Лады в табулатуре отсчитываются от каподастра. После стрелки — звучащий аккорд.':'')+(/[AQ]/.test(pattern)?
      ' У аккордов D, Dm, Dm7 и D7 второй бас — открытая пятая струна, у F — третий лад пятой струны.':'');
    const bars=chords.map((chord,i)=>{
      const c=!song&&val('holdChord')?$('holdChord').selectedOptions[0].textContent:chord;
      const form=formOf(c);
      const steps=[...pattern].map((symbol,j)=>level===2?soloBeat(c,guide[i][Math.floor(j/2)],j):pickingStep(symbol,form,pattern,j));
      return {c,form,steps,i};
    });
    function light(relative,strings=[],mark='',c=''){
      showFingers(relative,strings,mark,c,capo);
      const form=relative.map(f=>f+capo);
      setNotes(form.map((f,s)=>tuning()[s]+f).filter(Number.isFinite),false,form);
      for(const s of strings){
        const el=$('wood').querySelector('[data-s="'+s+'"][data-f="'+form[s]+'"]');
        el.classList.add('playing','now');
        piano.get(+el.dataset.midi)?.classList.add('now');
      }
    }
    const grips=$('grips');
    grips.replaceChildren();
    for(const c of new Set(bars.map(b=>b.c))){
      const button=document.createElement('button');
      button.textContent=c+' '+acousticForms[c]+(capo?' → '+actual(c):'');
      button.onclick=()=>{
        stop();
        const form=formOf(c);
        light(form,[],'',c);
        withSound((t,out)=>form.forEach((f,s)=>{
          if(Number.isFinite(f))pluck(tuning()[s]+f+capo,t+(5-s)*.025,1.3,out);
        }));
      };
      grips.append(button);
    }
    grid.replaceChildren();
    for(const {c,form,steps,i} of bars){
      const card=document.createElement('button');
      card.className='picking-bar';
      card.innerHTML='<strong>'+(i+1)+' · '+c+'</strong> '+(lines[i]||'')+
        '<span class="picking-steps">'+steps.map(({strings,mark,symbol,form},j)=>
          '<span class="pluck-step"><small>'+(j%2?'и':j/2+1)+'</small><b>'+mark+'</b>'+
          form.map((f,s)=>'<span>'+(strings.includes(s)?f:symbol==='X'&&Number.isFinite(f)?'×':'')+'</span>').join('')+
          (song?'<small>'+(j%2?'':pc(guide[i][j/2]+capo))+'</small>':'')+'</span>').join('')+'</span>';
      card.onclick=()=>play([bars[i]]);
      grid.append(card);
    }
    function play(fragment){
      stop();
      if(song&&!panel.querySelector('details input:checked')&&!$('guideVoice').checked){
        tell('Включи мелодию или выбери партию в составе группы.');return;
      }
      tell('');
      const unit=tempo()/2,repeats=[1,2,4][val('times')];
      const sing=song&&$('guideVoice').checked;
      withSound((t,out)=>{
        const mute=percussion(out.context);
        let cursor=0;
        for(let r=0;r<repeats;r++)for(const {c,steps,i} of fragment){
          if(song)backingBar(t+cursor*unit,out,mute,chordInfo(c,capo),unit*2,size/2);
          const cols=grid.children[i].querySelectorAll('.pluck-step');
          steps.forEach(({symbol,strings,form,mark},j)=>{
            const delay=cursor++*unit,time=t+delay;
            const guitar=!song||$('trackGuitar').checked;
            if(guitar&&symbol==='X')mute(time,'hat',out);
            if(guitar&&symbol==='H')mute(time,'kick',out);
            if(sing&&j%2===0)tone(guide[i][j/2]+capo,time,unit*1.85,out,.095);
            if(guitar)strings.forEach((s,k)=>{
              const m=tuning()[s]+form[s]+capo,stroke=symbol==='D'||symbol==='U';
              if(symbol==='R'){
                for(let r=0;r<3;r++)pluck(m,time+(r+k/7)*unit/3,unit*.7,out,m,false,.034);
                return;
              }
              const until=steps.slice(j+1).findIndex(next=>next.symbol==='X'||next.strings.includes(s));
              const hold=until<0?size-j:until+1;
              const spread=stroke?k*.012:0;
              const duration=pattern==='-U-U-U-U'?unit*.6:Math.min(1.6,unit*(level===2?Math.min(hold,2):hold)-spread);
              pluck(m,time+spread,duration,out,m,false,.15/Math.sqrt(strings.length));
            });
            later(()=>{
              grid.querySelector('.now')?.classList.remove('now');
              cols[j].classList.add('now');
              light(form,strings,mark,c);
            },delay);
          });
        }
        later(()=>{grid.querySelector('.now')?.classList.remove('now');highlight([])},cursor*unit);
      });
    }
    $('playAcoustic').onclick=()=>play(val('startBar')?[bars[val('startBar')-1]]:bars);
    $('startBar').onchange=()=>{
      stop();
      const bar=bars[Math.max(0,val('startBar')-1)];
      light(bar.steps[0].form,[],'',bar.c);
    };
    $('startBar').onchange();
  }
  $(song?'pattern':'holdChord').onchange=draw;
  $('capo').onchange=draw;
  if(song){
    $('difficulty').onchange=()=>{$('guideVoice').checked=val('difficulty')!==2;draw()};
    $('guideVoice').onchange=stop;
  }
  draw();
}

// Short cells grouped by technique. B/A = bass, P/Q = bass + first,
// T = treble chord, H = body tap, R = three outward rasgueado strokes.
const patternFamilies=[
  ['Пальцевый стиль','C G Am Em',[
    ['Бас и мелодия','B-1-A-1-','Прислушайся к чередованию самого низкого и самого высокого звука.'],
    ['Перекличка','B2-3A1-3','После второй и первой струн оставь по пустой восьмой.'],
    ['Двойной бас','B-A-3212','Сыграй два баса за половину такта и ответь четырьмя ровными щипками.'],
    ['Верхняя педаль','B131A121','В каждом промежутке между долями звучит первая струна.'],
    ['Крест','B231A132','Не перекрещивай пальцы. Каждую струну играет свой палец.'],
    ['Малый круг','B232A323','Средний и указательный по очереди начинают тройки.'],
    ['Обратная волна','B123A321','Сыграй навстречу басу и вернись назад после смены баса.'],
    ['Два щипка','B-TTA-TT','Не напрягай кисть между двумя короткими аккордами.']]],
  ['Фолк и кантри','G C D7 G',[
    ['Походный','B-D-A-DU','Добавь удар вверх только в конце такта.'],
    ['Костровой','D-DU-UD-','Останови руку над струнами после последнего удара.'],
    ['Четвёрка','D-DUD---','Три удара вниз и один вверх. В конце выдержи паузу в движении.'],
    ['Кантри с подхватом','BUDUAUDU','После каждого баса легко задень верхние струны вверх.'],
    ['Галоп медиатором','D-UDD-UD','Сгруппируй по три удара, первый вдвое длиннее остальных.'],
    ['Чередование большого пальца','B2A3B1A2','На каждую долю извлекай бас большим пальцем.'],
    ['Два голоса','P2A3B2Q3','Подчеркни первый и последний басы верхним голосом.'],
    ['Ответ на бас','B-A2B-A1','Добавляй короткий ответ только после второго и четвёртого басов.']]],
  ['Романс и вальс','Am Dm E7 Am',[
    ['Романс на три','B31213','Во второй доле веди верхний голос безымянным пальцем.'],
    ['Зеркальный вальс','B12321','Начни с верхней струны и вернись на неё в конце такта.'],
    ['Три щипка','P-T-T-','Начинай такт одновременным басом и мелодией.'],
    ['Мазурка','B-DU-T','Акцентируй вторую долю, на последней восьмой сыграй щипок.'],
    ['Вальс с басовым ходом','B32A12','Второй бас смести на вторую половину второй доли.'],
    ['Арпеджио с ответом','B321T-','После четырёх одиночных звуков сыграй три верхние струны вместе.'],
    ['Романс с задержкой','B-3121','Выдержи бас целую долю. Сделай две верхние ноты выразительными.'],
    ['Романс с отзвуком','P231Q231','Услышь, как верхний голос возвращается на каждую сильную долю.']]],
  ['Испанские приёмы','Am G F E',[
    ['Веер расгеадо','R---D-U-','По очереди разогни a, m и i от шестой к первой струне. Начни медленно.'],
    ['Веер с ответом','R-U-D-DU','Ответь движением указательного пальца вверх через долю после веера.'],
    ['Фламенко · акцент','D-XUR-UD','На вторую долю заглуши струны, на третью раскрой веер.'],
    ['Гольпе','D-HUD-HU','Мягко коснись защитной накладки на вторую и четвёртую доли.'],
    ['Испанский вальс','R-DUD-','Раскрой веер на первую долю, затем сыграй пару ударов.'],
    ['Бас и веер','B-R-A-R-','Оставь время на подготовку пальцев после каждого баса.']]],
  ['Блюз и джаз','Dm7 G7 Cmaj7 Am7',[
    ['Джаз · на два и четыре','--T---T-','Заполняй только вторую и четвёртую доли. Остальные считай про себя.'],
    ['Бас по четвертям','B-A-B-A-','Добейся ровной линии баса до добавления аккордов.'],
    ['Смещение щипка','B-TA-T-A','Смести второй бас на слабую восьмую второй доли.'],
    ['Босса · ответ','P-TA-TQ-','После двойной атаки оставь место верхним голосам.'],
    ['Самба · бас','B-TTA-T-','Выдели второй бас и сыграй три верхних струны короче.'],
    ['Блюз · перекличка','B3T-A2T-','После баса сыграй одну струну и короткий аккорд.']]],
  ['Перкуссия и ритм','Em C G D',[
    ['Хлопок','B-H-A-H-','Чередуй басы с мягким касанием корпуса подушечками пальцев.'],
    ['Фанк · отсечка','DX-UDX-U','Останови струны сразу после каждого удара вниз.'],
    ['Тихий куплет','B3X2A3X1','Приглушай все струны на вторую и четвёртую доли.'],
    ['Припев','DUDU-UDU','Не меняй траекторию руки, когда пропускаешь удар вниз.'],
    ['Восемь ударов','DUDUDUDU','Выдели первую и третью доли, остальные удары сделай тише.'],
    ['Два акцента','P-HUQ-HU','Одновременно извлеки бас и первую струну, затем сыграй по корпусу.'],
    ['Обратная доля','-UXU-UXU','После первой пустой восьмой сыграй вверх и приглуши.'],
    ['Перкуссионный вальс','B-HUT-','На вторую долю дай короткий хлопок, на третью собери аккорд.']]]
];
for(const [family,chords,patterns] of patternFamilies)
  for(const [name,pattern,hint] of patterns)guitarRightHand.push([family+' · '+name,pattern,hint,chords]);

const songStyles=['Акустика','Походные','Фолк','Акустика','Детские','Кантри','Романс','Рок','Джаз','Вальс','Детские','Походные'];
for(const [style,name,pattern,chords,melody,lyrics] of [
  ['Испанские','Дворик у моря',44,'Am G F E Am G E Am','6365 5752 4614 3733 6365 5725 3737 6366',
    'Солн-це се-ло|за ог-ра-дой|Пах-нет мо-рем|ви-но-гра-дом|На сту-пе-нях|у фон-та-на|Пля-шет ве-чер|под ги-та-ру'],
  ['Блюз','Блюз у платформы',55,'A7 D7 A7 E7 D7 A7 E7 A7','6363 2626 6365 7373 6262 3636 7373 6366',
    'На пер-ро-не|дождь и ве-тер|Все у-шли в путь|на рас-све-те|Я ос-тал-ся|ждать до но-чи|Стук ко-лёс всё|ти-ше, ти-ше'],
  ['Латино','Полдень',53,'Dm7 G7 Cmaj7 Am7 Dm7 G7 Cmaj7 Cmaj7','2464 5724 3578 6536 6421 2575 3573 2311',
    'Тень кач-ну-лась|на бал-ко-не|Та-ет льдин-ка|на ла-до-ни|Ты ри-су-ешь|на пес-ке мне|Путь к за-ли-ву|ми-мо со-сен'],
  ['Романс','Письмо из мая',36,'Am Dm E7 Am F Dm E7 Am','636 642 373 616 464 642 737 366',
    'Вновь цве-тёт|бе-лый сад|Мне вес-на|шлёт при-вет|В тех кра-ях|где за-кат|Зо-ло-тит|си-ний снег'],
  ['Детские','Два ежа',20,'C G C C F C G C','1353 5255 3135 3131 4641 5353 2572 3111',
    'Два е-жа шли|по тро-пин-ке|И нес-ли на|спин-ках листь-я|Под сос-но-ю|воз-ле коч-ки|Стро-ят дом для|сы-на с доч-кой'],
  ['Походные','За перевалом',28,'Em C G D Em Am B7 Em','3575 5358 7575 6262 3537 6361 7272 3533',
    'Вы-ше е-лей|вы-ше ска-лы|Толь-ко звёз-ды|да ту-ма-ны|Нас за греб-нем|ждёт у-ста-лый|Свет сто-ян-ки|дол-го-ждан-ный'],
  ['Фолк','За околицей',37,'G C G D7 Em C D7 G','575 358 757 262 357 535 262 755',
    'У ре-ки|ив-ня-ки|За ре-кой|о-гонь-ки|Я ве-сло|по-вер-ну|За со-бой|зов возь-му'],
  ['Рок','Громче города',59,'Em C D G Em C D Em','3357 8535 6226 7575 7353 5358 6262 3533',
    'Свет фа-на-рей|ре-жет стёк-ла|Ночь на кры-ше|звук в про-во-дах|Ста-рый ком-бик|два ак-кор-да|На-ша пес-ня|гром-че гро-ма']
]){
  songStyles.push(style);
  guitarSongbook.push([name,pattern,chords,melody,lyrics]);
}
if(typeof module!=='undefined')module.exports={acoustic:guitarSongbook,picking:guitarRightHand};
