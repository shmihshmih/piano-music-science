'use strict';

listen('touch-play', button => togglePreview(button, 4.5, (time,out) => {
  [.045,.1,.2].forEach((volume,i) => tone(60,time+i*1.5,1.15,out,volume));
}));

// Each variant contains one bar of 4/4. Identical pitches joined by ~ stay down.
const skills = [
  ['Независимость пальцев','hanon-preparatory',
    ['Опора на до','C4+E4/q~/13 C4+F4/q~/14 C4+G4/q~/15 C4+E4/q/13','R/w','Удерживай до первым пальцем. Послушай, нет ли повторного удара до.'],
    ['Опора на соль','C4+G4/e~/15 D4+G4/e~/25 E4+G4/e~/35 F4+G4/e~/45 E4+G4/e~/35 D4+G4/e~/25 E4+G4/e~/35 C4+G4/e/15','R/w','Оставь пятый на соль. Сыграй нижнюю линию ровно и тихо, затем поменяй громкость голосов.']],
  ['Независимость рук','two-hand-articulation',
    ['Длинная линия и короткие ответы','C4/q/1 D4/q/2 E4/q/3 G4/q/5','C3/q!/5 R/q G3/q!/1 R/q','Спой верх, хлопая на первую и третью доли. На клавишах сделай низ тише и короче.'],
    ['Меняем роли','G4/e!/5 E4/e!/3 F4/e!/4 D4/e!/2 E4/e!/3 D4/e!/2 C4/q!/1','C3/q/5 D3/q/4 E3/q/3 G3/q/1','Выдели связный ход левой руки. Короткие восьмые правой оставь на втором плане.']],
  ['Беглость','czerny-five-finger',
    ['Длинная и короткая','C4/de/1 D4/s/2 E4/de/3 F4/s/4 G4/de/5 F4/s/4 E4/de/3 D4/s/2','R/w','После первого прохода поменяй длинную и короткую местами. Услышь четыре ровные опоры.'],
    ['По четыре','C4/s/1 D4/s/2 E4/s/3 F4/s/4 G4/s/5 F4/s/4 E4/s/3 D4/s/2 C4/s/1 E4/s/3 D4/s/2 F4/s/4 E4/s/3 D4/s/2 C4/e/1','R/w','Разучи каждую группу до первой ноты следующей. Постепенно убери акцент на начале группы.']],
  ['Двойные ноты','melody-balance-practice',
    ['Терции','C4+E4/q/13 D4+F4/q/24 E4+G4/q/35 D4+F4/q/24','R/w','Пропой верхний голос. Обе ноты должны начаться вместе. На спуске веди кисть влево.'],
    ['Сексты','C4+A4/q/15 D4+B4/q/15 E4+C5/q/15 D4+B4/q/15','R/w','Отделяй пары и переноси всю руку. При неудобном размахе играй голоса по очереди.']],
  ['Октавы','waltz-bass-practice',
    ['Поочерёдно','C4/q/1 C5/q/5 D4/q/1 D5/q/5','R/w','Переноси опору с первого пальца на пятый. Перед следующей парой освободи руку.'],
    ['Вместе','C4+C5/q!/15 R/q D4+D5/q!/15 R/q','R/w','Играй только при удобном охвате. Между октавами возвращай пальцы в спокойное положение. Можно разделить пару между руками.']],
  ['Аккордовая техника','melody-balance-practice',
    ['Одновременная атака','C4+E4+G4/h/135 C4+F4+A4/h/125','C3/h/5 F3/h/2','Сначала беззвучно приготовь все пальцы. Проверь, что у аккорда одно начало.'],
    ['Верхний голос','C4+E4+G4/q/135 C4+F4+A4/q/125 B3+D4+G4/q/125 C4+E4+G4/q/135','C3/q/5 F3/q/2 G3/q/1 C3/q/5','Сыграй верх соль–ля–соль–соль пятым отдельно. Добавь остальные клавиши тише.']],
  ['Арпеджио','triad-arpeggio-practice',
    ['Короткое и ломаное','C4/e/1 E4/e/2 G4/e/3 C5/e/5 C4/e/1 G4/e/3 E4/e/2 C5/e/5','C3/h/5 G3/h/1','Собери первое созвучие и разложи его снизу вверх. Во второй половине переставь средние звуки.'],
    ['Длинное','C4/e/1 E4/e/2 G4/e/3 C5/e/1 E5/e/2 G5/e/3 E5/e/2 C5/e/1','C3/h/5 G3/h/1','После соль перенеси первый палец на до следующей октавы. Сыграй переход в обе стороны без акцента.']],
  ['Репетиции','two-hand-rhythm',
    ['Два пальца','E4/q/2 E4/q/1 E4/q/2 E4/q/1','C3/w/5','После каждого звука дай клавише вернуться. Следующий палец сразу занимает место предыдущего.'],
    ['Три пальца','E4/e/3 E4/e/2 E4/e/1 E4/e/3 E4/e/2 E4/e/1 E4/q/3','C3/h/5 G3/h/1','Сохрани ровные восьмые. Проверь, не слышен ли акцент через каждые три ноты.']],
  ['Скачки','waltz-bass-practice',
    ['Место приземления','E4/h/3 F4/h/4','C3/q/5 G3/q/1 F2/q/5 C3/q/1','Заранее найди взглядом цель. Сначала перенеси руку без звука, потом добавь атаку.'],
    ['Бас и созвучие','E4/q/3 G4/q/5 F4/q/4 D4/q/2','C2/q/5 E3+G3/q/31 G2/q/5 D3+G3/q/31','Пройди маршрут левой отдельно. Начинай движение сразу после отпускания баса.']],
  ['Полиритмия','debussy-arabesque',
    ['Три против двух','C4/te/1 D4/te/2 E4/te/3 C4/te/1 D4/te/2 E4/te/3 C4/te/1 D4/te/2 E4/te/3 C4/te/1 D4/te/2 E4/te/3','C3/e/5 G3/e/1 C3/e/5 G3/e/1 C3/e/5 G3/e/1 C3/e/5 G3/e/1','Внутри доли считай шесть шагов. Правая на 1, 3, 5, левая на 1 и 4. Затем перестань дробить долю.'],
    ['Четыре против трёх','C4/s/1 D4/s/2 E4/s/3 D4/s/2 '.repeat(4),'C3/te/5 E3/te/3 G3/te/1 '.repeat(4),'На сетке из 12 шагов правая попадает на 1, 4, 7 и 10, левая на 1, 5 и 9. Начинай каждую долю вместе.']]
];
options('skill',skills.map(s => s[0]));
const selectedSkill = new URLSearchParams(location.search).get('skill');
if (Object.hasOwn(skills,selectedSkill) && Array.isArray(skills[selectedSkill])) byId('skill').value = selectedSkill;
function drill() {
  const [,link,...variants] = skills[byId('skill').value];
  const [name,up,low,tip] = variants[byId('difficulty').value];
  return { link, name, upper: up+' |', lower: low+' |', tip };
}
function setDrill() {
  stopExample();
  const {link,name,upper,lower,tip} = drill();
  byId('drill-name').textContent = name;
  byId('drill-score').replaceChildren();
  showMusic(byId('drill-score'),upper,lower,'4/4',0,upper.split(' ').length > 10 ? 850 : 500);
  byId('drill-tip').textContent = tip;
  const poly = byId('skill').value === '9';
  byId('drill-next').href = poly ? 'training.html#poly' : 'index.html#'+link;
  byId('drill-next').textContent = poly ? 'Открыть сетку полиритмии' : 'Попробовать в другом примере';
}
['skill','difficulty'].forEach(id => listen(id,setDrill,'change'));
setDrill();
listen('drill-play', button => {
  const beat = 60/numeric('speed');
  const {upper,lower} = drill();
  togglePreview(button,beat*12,(t,out) => {
    clickPulses(t,beat,byId('drill-tick').checked ? 12 : 4,4,out);
    for (const delay of [4,8]) {
      playVoice(parseVoice(upper),t+delay*beat,beat,out);
      playVoice(parseVoice(lower),t+delay*beat,beat,out,.09);
    }
  });
});
listen('drill-click',button => {
  const beat = 60/numeric('speed');
  togglePreview(button,32*beat,(t,out) => clickPulses(t,beat,32,4,out));
});

const minuet = [
  ['D5/q/5 G4/e/1 A4/e/2 B4/e/3 C5/e/4','D5/q/5 G4/q/1 G4/q/1','E5/q/4 C5/e/2/mordent:B4 D5/e/1 E5/e/2 F#5/e/3','G5/q/4 G4/q/1 G4/q/1'],
  ['G3+B3+D4/h/531 A3/q/4','B3/dh/3','C4/dh/2','B3/dh/3']
];
showMusic(byId('minuet'),...minuet.map(row => row.join(' | ')+' |'),'3/4',1,760);
for (const id of ['first','last']) {
  options(id,['1','2','3','4']);
  listen(id,() => {
    if (+byId('first').value > +byId('last').value) byId(id==='first'?'last':'first').value = byId(id).value;
  },'change');
}
byId('last').value = 3;
listen('piece-play',button => {
  const beat = 60/numeric('piece-speed');
  const passes = Math.round(numeric('passes',2));
  const parts = minuet.map(row => parseVoice(row.slice(+byId('first').value,+byId('last').value+1).join(' | ')+' |'));
  const span = parts[0].at(-1).beat;
  const hand = byId('part').selectedIndex;
  togglePreview(button,(3+passes*span)*beat,(t,out) => {
    clickPulses(t,beat,3,3,out);
    for (let i=0;i<passes;i++) parts.forEach((notes,index) => {
      if (!hand || hand===index+1) playVoice(notes,t+(3+span*i)*beat,beat,out,index ? .09 : .14);
    });
  });
});

const melody = 'C4/q D4/q E4/q G4/q | E4/h D4/h | E4/q G4/q A4/q G4/q | E4/q D4/q C4/h |';
const bass = 'C3/w | G2/w | F2/w | C3/w |';
showMusic(byId('phrase'),melody,bass,'4/4',0,740);
const versions = [
  ['Ровно','Сравни расстояния между атаками. Что произойдёт, если связать ноты попарно?'],
  ['Фразировка','Слушай просвет после второго такта. Сними кисть вместе с воображаемым вдохом певца.'],
  ['Динамика','Поведи звук к ля в третьем такте и постепенно ослабь. Бас оставь на втором плане.'],
  ['Педаль','Прислушайся к следу мелодии над басом. Гармония очищается в начале каждого такта.'],
  ['Рубато','Подход к ля чуть ускоряется, сама вершина длится дольше. Четвёртый такт начинается вовремя.']
];
versions.forEach(([label,hint],i) => {
  const button = document.createElement('button');
  button.className = 'button';
  button.textContent = label;
  byId('interpretations').append(button);
  button.onclick = () => {
    byId('phrase-hint').textContent = hint;
    const offsets = [0,1,2,3,4,5,6,7,8,8.9,9.8,11.1,12,13,14,15,16];
    const volumes = [.082,.1,.12,.14,.11,0,.08,0,.1,.14,.18,.13,.11,.08,.063];
    const at = beat => (i===4 ? offsets[beat] : beat)*.62;
    togglePreview(button,at(16)+.1,(start,out) => {
      for (const note of parseVoice(melody).filter(n=>n.pitch)) {
        const b = note.beat;
        const end = b+duration[note.value];
        const gate = !i ? .68 : end===8 ? .75 : 1;
        const release = i>=3 ? Math.max(at(end),at(b-b%4+4)-.07) : at(b)+(at(end)-at(b))*gate;
        tone(midiNumber(note),start+at(b),release-at(b),out,i>=2 ? volumes[b] : .11);
      }
      playVoice(parseVoice(bass),start,.62,out,i>=2 ? .06 : .085);
    });
  };
});
