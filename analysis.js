'use strict';

// Each region names the staff and the interval in quarter notes within the excerpt.
const studies=[
  ['bach-invention','Бах · Переход мотива','Услышь семь шестнадцатых. В какой момент левая подхватывает их? С какого звука они начинаются в следующем такте?',
    'Верхний голос вступает после шестнадцатой паузы. Через две доли тот же мотив появляется на октаву ниже. Во втором такте обе руки проводят его от соль. Спой мотив, пока играет только другой голос.',
    [[0,.25,2],[1,2.25,4],[0,4.25,6],[1,6.25,8]]],
  ['mozart-sonata-facile','Моцарт · Альбертиев бас','Сравни движение восьмых с длинной первой нотой мелодии. Сколько раз левая повторяет рисунок в первом такте?',
    'Дважды слышно до–соль–ми–соль. На второй строке нот тоже скрипичный ключ. В следующем такте ре–соль–фа–соль поддерживает си мелодии, вместе они образуют G7. К третьей доле возвращается C.',
    [[1,0,2],[1,2,4],[1,4,6]]],
  ['arr-fifth','Бетховен · Ритмическое зерно','Сначала включи «Только ритм». В чём совпадают оба жеста и что меняется при возвращении высот?',
    'В учебном переложении после паузы звучат три коротких импульса и длинный ответ. Соль переходит в ми-бемоль, фа — в ре. Обрати внимание на бас под длинными звуками.',
    [[0,.5,4],[0,4.5,8]]],
  ['chopin-prelude','Шопен · Гармония под повтором','После затакта спой си–до два раза. Какая рука меняет окраску второго проведения?',
    'В нижних созвучиях соль–си–ми сменяются фа♯–ля–ми. Затем ми опускается в ре♯. Сыграй только спускающиеся звуки, затем верни остальные.',
    [[1,1,5],[1,5,7],[1,7,9]]],
  ['debussy-arabesque','Дебюсси · Три против двух','Найди первый момент, где три звука правой совпадают по общей длине с двумя звуками левой.',
    'На второй четверти первого такта вверху ми–фа♯–до♯, внизу ми–соль♯. Начала долей совпадают. На шести равных шагах верх вступает на 1, 3, 5, бас на 1 и 4.',
    [[0,1,2],[1,1,2]]],
  ['rachmaninoff-italian-polka','Рахманинов · Ансамбль и затакт','В партии Primo найди три звука до первого полного такта. Прослушай вступление отдельно от второй строки.',
    'Затакт си♭–ми♭–соль♭ очерчивает ми-бемоль минор. Первое трезвучие следующего такта опирается на си♭ в левой. Оба стана в скрипичном ключе. В разборе послушай партию Secondo.',
    [[0,0,.75],[1,.75,1.25]]],
  ['gymnopedie','Сати · Три слоя','Оставь один бас. Затем добавь средний голос. Что связывает две гармонии?',
    'На первой доле меняется бас соль–ре. На вторую долю вступают трезвучия си–ре–фа♯ и ля–до♯–фа♯. Общий фа♯ соединяет Gmaj7 и Dmaj7. Верни верхний голос и найди его вершину ля.',
    [[1,0,1],[1,3,4],[0,2,3]]],
  ['joplin-the-entertainer','Джоплин · Лига через долю','Проследи, где высота ля тянется через начало второй доли. Сравни регистры двух тактов.',
    'Последняя шестнадцатая первой доли соединена с первой шестнадцатой следующей. Новый удар на границе долей не нужен. Рисунок повторяется на октаву ниже в обеих руках.',
    [[0,.75,1.25],[1,.75,1.25],[0,2.75,3.25],[1,2.75,3.25]]]
];
options('piece',studies.map(([,name])=>name));
let voices,atX;
const enabled=i=>byId(['upper','lower','inside'][i]).checked;
function paintStudy() {
  stopExample();
  const [id,name,tip,answer,regions]=studies[byId('piece').value];
  const d=studyScores[id][0];
  const canvas=byId('layer-score');
  canvas.setAttribute('aria-label',name+' · '+d.score+' · '+d.bass);
  canvas.dataset.keySigns=d.keySigns || 0;
  canvas.dataset.bassClef=d.bassClef || 'bass';
  canvas.dataset.bassInner=d.bassInner || '';
  voices=[d.score,d.bass,d.bassInner].filter(Boolean).map(parseVoice);
  byId('inside').parentElement.hidden=!d.bassInner;
  byId('play').disabled=!voices.some((voice,i)=>enabled(i));
  atX=drawScore(canvas,voices[0],d.meter,voices[1]);
  if(byId('paint').checked) {
    const ctx=canvas.getContext('2d');
    for(const [staff,from,to] of regions) {
      ctx.fillStyle=staff?'#e7ac3545':'#63b48e40';
      ctx.fillRect(atX(from)-9,staff?112:5,atX(to)-atX(from),staff?122:102);
    }
  }
  byId('listen-for').textContent=tip;
  byId('answer').textContent=answer;
  byId('open-study').href='training.html?study='+id+'#trainer';
  byId('original').href='index.html#'+id;
}
byId('layers').addEventListener('change',paintStudy);
listen('piece',()=>{byId('explain').open=false;},'change');
paintStudy();
listen('play',button=>{
  const beat=60/numeric('speed');
  const end=voices[0].at(-1).beat;
  togglePreview(button,end*beat,(time,out)=>{
    voices.forEach((v,i)=>{
      if(!enabled(i)) return;
      if(!byId('rhythm').checked) playVoice(v,time,beat,out,i?.08:.14);
      else {
        const events=v.filter(n=>!n.bar);
        events.forEach((n,j)=>{
          if(n.pitch && tiedHeads(events[j-1],n).length<noteHeads(n).length)
            tone([78,60,67][i],time+n.beat*beat,.075,out,.11);
        });
      }
    });
    const cursor=byId('cursor');
    cursor.hidden=false;
    const points=[...new Set(voices.flatMap(line=>line.map(n=>n.beat)))].sort((a,b)=>a-b);
    followSound(time,end*beat,seconds=>{
      const x=atX(points.findLast(n=>n<=seconds/beat));
      cursor.style.left=x+'px';
      const box=byId('excerpt');
      if(x<box.scrollLeft || x>box.scrollLeft+box.clientWidth-55) box.scrollLeft=x-115;
    },()=>cursor.hidden=true);
  });
});
