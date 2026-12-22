'use strict';

const keys = keyboardView('chord-keys',41,72,midi => withSound((t,out)=>tone(midi,t,.9,out),false));
options('root',roots.map(r=>[r,spelled(r)+' · '+pitchName(r)]));
options('kind',chordTypes.map(([s,name])=>s ? s+' · '+name : name));
const chain = ['C','F','G','C'].map((r,i)=>buildChord(r,i===2 ? 8 : 0));
let current, nextChord;

function destination(chord) {
  const suffix = chordTypes[chord.kind][0];
  const delta = suffix.includes('dim') || suffix==='m7♭5' ? 1 :
    suffix.startsWith('sus') ? 0 : 5;
  const target = 'C Db D Eb E F F# G Ab A Bb B'.split(' ')[(midiOf(chord.root,4)+delta)%12];
  return buildChord(delta ? target : chord.root,0);
}
function displayChord(keepBass=false) {
  stopExample();
  const root = byId('root').value;
  const kind = +byId('kind').value;
  if (!keepBass) {
    options('inversion',buildChord(root,kind).pitches.map((p,i)=>
      (i ? i+'-е обращение' : 'Основной вид')+' · '+spelled(p)));
  }
  current = buildChord(root,kind,+byId('inversion').value);
  nextChord = destination(current);
  const c = current;
  byId('symbol').textContent = c.symbol+' · '+c.pitches.map(pitchName).join(' – ');
  byId('notes').textContent = 'От основного тона в полутонах · '+c.steps.join(' · ');
  byId('formula').replaceChildren(...c.formula.map((degree,i)=>{
    const chip = document.createElement('span');
    chip.textContent = degree+' · '+spelled(c.pitches[i]);
    return chip;
  }));
  byId('fingers').textContent = 'Один вариант аппликатуры снизу вверх. Левая — 5, правая — '+c.fingers.split('').join('–')+'.';
  byId('chord-score').replaceChildren();
  showMusic(byId('chord-score'),c.upper.join('+')+'/w/'+c.fingers+' |',c.lower+'/w/5 |','4/4',0,320);
  keys.forEach((key,m)=>{
    key.classList.toggle('bass',m===c.keys[0]);
    key.classList.toggle('lit',c.keys.slice(1).includes(m));
  });
  const special = [2,4,5,8,11,14].includes(kind);
  byId('resolution').textContent = (special ? 'Вариант разрешения' : 'Возможное продолжение')+' · '+c.symbol+' → '+nextChord.symbol+
    '. Сначала сыграй бас, затем добавь верхние ноты. Выбор зависит от тональности.';
  byId('added').textContent = '';
}
function strike(chord,t,out,length,broken=false) {
  chord.keys.forEach((m,i)=>{
    const offset = broken ? i*.34 : 0;
    tone(m,t+offset,length-offset,out,.105/Math.sqrt(chord.keys.length));
  });
}
for (const id of ['root','kind','inversion']) listen(id,()=>displayChord(id==='inversion'),'change');
displayChord();
for (const id of ['chord-play','broken','resolve']) listen(id,button => {
  const resolve = id==='resolve';
  togglePreview(button,resolve ? 3.2 : 2.5,(t,out)=>{
    strike(current,t,out,resolve ? 1.5 : 2.35,id==='broken');
    if (resolve) strike(nextChord,t+1.55,out,1.55);
  });
});

function updateChain() {
  stopExample();
  byId('sequence').replaceChildren(...chain.map((c,i)=>{
    const button = document.createElement('button');
    button.className = 'button';
    button.textContent = (i+1)+' · '+c.symbol;
    button.onclick = ()=>{
      byId('root').value = c.root;
      byId('kind').value = c.kind;
      displayChord();
      byId('inversion').value = c.index;
      displayChord(true);
      byId('chords').scrollIntoView();
    };
    return button;
  }));
  if (!chain.length) byId('sequence').textContent = 'Пока пусто. Добавь первый аккорд выше.';
  ['chain-play','empty','undo','to-piece'].forEach(id=>byId(id).disabled = !chain.length);
  byId('added').textContent = '';
}
listen('add-chord',()=>{
  if (chain.length===8) {
    byId('added').textContent = 'Все восемь тактов заняты. Убери последний или начни заново.';
    return;
  }
  chain.push(current);
  updateChain();
  byId('added').textContent = 'Добавлен '+current.symbol+' · такт '+chain.length;
});
listen('undo',()=>{chain.pop();updateChain();});
listen('empty',()=>{chain.length=0;updateChain();});
listen('chain-play',button=>{
  const beat = 60/numeric('bpm');
  const mode = byId('pattern').selectedIndex;
  togglePreview(button,4*chain.length*beat,(time,out)=>{
    chain.forEach((c,i)=>{
      const start = time+4*i*beat;
      if (!mode) return strike(c,start,out,beat*3.8);
      if (mode===2) {
        for(let j=0;j<8;j++) tone(c.keys[j%c.keys.length],start+j*beat/2,beat*.68,out,.075);
        return;
      }
      for(const b of [0,2]) tone(c.keys[0],start+b*beat,beat*1.6,out,.09);
      for(const b of (mode===1 ? [0,1,2,3] : [0,1.5,2.5,3.5])) {
        c.keys.slice(1).forEach(m=>tone(m,start+b*beat,beat*(mode===1?.7:.37),out,.048));
      }
    });
    const children = [...byId('sequence').children];
    followSound(time,chain.length*4*beat,s=>children.forEach((el,i)=>
      el.setAttribute('aria-pressed',String(Math.floor(s/beat/4)===i))),()=>children.forEach(el=>el.removeAttribute('aria-pressed')));
  });
});
updateChain();

const theme = 'E5/q G5/q A5/q G5/q | F5/q E5/q D5/q C5/q |';
const styles = [
  ['Барокко',84,theme,'C3/q E3/q F3/q G3/q | A3/q G3/q F3/e G3/e C3/q |','Проследи, как нижний голос поднимается, а в конце отвечает верхнему. Спой его отдельно.'],
  ['Классицизм',94,theme,'C3/e G3/e E3/e G3/e C3/e G3/e E3/e G3/e | G2/e D3/e B2/e D3/e C3/e G3/e E3/e G3/e |','Альбертиев бас раскладывает трезвучие в порядке низ–верх–середина–верх. Оставь повторяющийся верх лёгким.'],
  ['Романтизм',66,theme,'C3/e G3/e C4/e E4/e F2/e C3/e A3/e C4/e | G2/e D3/e G3/e B3/e C3/e G3/e E3/e C3/e |','Веди мелодию поверх широких арпеджио. Подхвати бас педалью, обновляй её дважды в такте.'],
  ['Импрессионизм',60,'A4+E5/q C5+G5/q D5+A5/q C5+G5/q | Bb4+F5/q A4+E5/q G4+D5/q F4+C5/q |','C3+G3/w | F2+C3/w |','Параллельные квинты окрашивают каждую ноту. Послушай, как меняется цвет над неподвижным басом.'],
  ['Блюз',78,'Eb5/e E5/e G5/q A5/q G5/q | F5/q E5/q D5/q C5/q |','C3+G3/q C3+A3/q C3+Bb3/q C3+A3/q | F2+C3/q F2+D3/q C3+G3/h |','Скользни от ми-бемоля к ми. В левой чередуй квинту и сексту. Разверни в 12 тактов по схеме C7 × 4, F7 × 2, C7 × 2, G7, F7, C7, G7.'],
  ['Регтайм',88,'R/e E5/q G5/e A5/q G5/q | R/e F5/q E5/e D5/q C5/q |','C2/q! E3+G3/q! G2/q! E3+G3/q! | G2/q! D3+F3/q! C2/q! E3+G3/q! |','Левая чередует бас и аккорд. Войди правой между ударами. Сохрани прямые восьмые.'],
  ['Буги-вуги',110,theme,'C3/e E3/e G3/e A3/e Bb3/e A3/e G3/e E3/e | C3/e E3/e G3/e A3/e Bb3/e A3/e G3/e E3/e |','Повторяй ход баса, пока не получится напевать тему поверх него. Перенеси тот же рисунок от фа.'],
  ['Джаз',98,'E5/e G5/e A5/q G5/h | F5/e E5/e D5/q C5/h |','D3+F3+C4/h G2+B2+F3/h | C3+E3+B3/w |','Сыграй ii–V–I. В примере восьмые записаны ровно, а звучат со свингом. Первая занимает две трети доли.'],
  ['Босанова',92,theme,'C3/q E3+G3/e E3+G3/e~ E3+G3/e G2/e E3+G3/q | G2/q B2+F3/e B2+F3/e~ B2+F3/e C3/e E3+G3/q |','Передержи созвучие через третью долю. Сравни с прямым пульсом поп-стиля.'],
  ['Поп',96,theme,'C3+G3/q C3+G3/q A2+E3/q A2+E3/q | F2+C3/q F2+C3/q G2+D3/q C3+G3/q |','Удерживай четыре ровные опоры. Раскрой созвучия в трезвучия C, Am, F, G и C.'],
  ['Neo-soul',70,theme,'C3+E3+B3/h B2+E3+A3/h | A2+C3+G3/h G2+B2+F3/q C3+E3+B3/q |','Проследи за басом до–си–ля–соль и общими звуками вверху. Мягко сыграй септимы.'],
  ['Lo-fi',74,'E5/q G5/q A5/e G5/q R/e | F5/q E5/e D5/q C5/q R/e |','C3+G3+B3/h R/q C3+G3+B3/q | F2+C3+E3/h R/q G2+D3+F3/q |','Повтори два такта петлёй. Оставь место для ударных на последних восьмых. Попробуй под бит при 74 BPM.']
];
options('style',styles.map(s=>s[0]));
function updateStyle() {
  stopExample();
  const [,bpm,up,low,tip] = styles[byId('style').value];
  byId('style-tempo').value = bpm;
  byId('style-tip').textContent = tip;
  byId('style-score').replaceChildren();
  showMusic(byId('style-score'),up,low,'4/4',0,680);
}
listen('style',updateStyle,'change');
updateStyle();
listen('style-play',button=>{
  const [name,,up,low] = styles[byId('style').value];
  const beat = 60/numeric('style-tempo');
  const hand = byId('voices').selectedIndex;
  togglePreview(button,beat*8,(t,out)=>{
    if (hand!==2) playVoice(parseVoice(name==='Джаз' ? up.replace(/(\w5)\/e (\w5)\/e/g,'$1/te~ $1/te $2/te') : up),t,beat,out);
    if (hand!==1) playVoice(parseVoice(low),t,beat,out,.08);
  });
});
