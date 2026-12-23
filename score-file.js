'use strict';

// A bar contains two independent lists of {p, v, tie}. A null pitch is a rest.
const lengths={w:'целая',dh:'половинная с точкой',h:'половинная',dq:'четверть с точкой',q:'четверть',e:'восьмая',s:'шестнадцатая'};
const meterLength={'4/4':4,'3/4':3,'2/4':2,'6/8':3};
const used=line=>line.reduce((sum,n)=>sum+duration[n.v],0);
const pitchNumber=p=>midiNumber(readScorePitch(p));
function validChord(p) {
  if(typeof p!=='string') return false;
  const heads=p.split('+');
  if(heads.length>5 || !heads.every(h=>/^[A-G][#b]?[0-8]$/.test(h) && pitchNumber(h)>=21 && pitchNumber(h)<=108)) return false;
  return new Set(heads.map(pitchNumber)).size===heads.length;
}
const sortedChord=chord=>chord.split('+').sort((a,b)=>pitchNumber(a)-pitchNumber(b)).join('+');
function padded(line,meter) {
  const full=line.slice();
  let left=meterLength[meter]-used(line);
  for(const v of ['w','h','q','e','s']) while(left>=duration[v]) {
    full.push({p:null,v});
    left-=duration[v];
  }
  return full;
}
function checkedScore(score) {
  function check(condition,message) {
    if(!condition) throw Error(message);
  }
  check(typeof score?.title==='string' && score.title.length<=80 && typeof score.meter==='string' && Object.hasOwn(meterLength,score.meter)
    && Number.isInteger(score.bpm) && score.bpm>=35 && score.bpm<=200,'Проверь название, размер и темп (35–200).');
  check(Array.isArray(score.bars) && score.bars.length && score.bars.length<=64,'Выбери от 1 до 64 тактов.');
  for(const [i,bar] of score.bars.entries()) {
    check(Array.isArray(bar)&&bar.length===2,'Нужны две партии.');
    for(const line of bar) {
      check(Array.isArray(line) && line.every(n=>n && typeof n.v==='string' && Object.hasOwn(lengths,n.v) &&
        (n.p===null || validChord(n.p))),'Проверь высоты и длительности в такте '+(i+1)+'. В аккорде допустимо до пяти разных звуков.');
      for(const n of line) if(n.p) n.p=sortedChord(n.p);
      check(used(line)<=meterLength[score.meter],'В такте '+(i+1)+' не хватает места. Выбери меньшую длительность или добавь такт.');
    }
  }
  for(const hand of [0,1]) {
    const notes=score.bars.flatMap(bar=>padded(bar[hand],score.meter));
    notes.forEach((n,i)=>{
      if(n.tie && (!n.p || notes[i+1]?.p!==n.p)) n.tie=false;
    });
  }
  return score;
}
function musicXml(score) {
  const [beats,unit]=score.meter.split('/');
  const title=score.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const attributes='<attributes><divisions>4</divisions><time><beats>'+beats+'</beats><beat-type>'+unit+
    '</beat-type></time><staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef>'+
    '<clef number="2"><sign>F</sign><line>4</line></clef></attributes><sound tempo="'+score.bpm+'"/>';
  const ties=[false,false];
  const rows=score.bars.map((bar,i)=>{
    const parts=bar.map((line,h)=>padded(line,score.meter).map(({p,v,tie})=>{
      const type={w:'whole',h:'half',dh:'half',dq:'quarter',q:'quarter',e:'eighth',s:'16th'}[v];
      const links=tag=>(ties[h]?'<'+tag+' type="stop"/>':'')+(tie?'<'+tag+' type="start"/>':'');
      const common='<duration>'+duration[v]*4+'</duration>'+links('tie')+'<voice>'+(h+1)+'</voice>'+
        '<type>'+type+'</type>'+(v.startsWith('d')?'<dot/>':'')+'<staff>'+(h+1)+'</staff>'+
        (tie||ties[h]?'<notations>'+links('tied')+'</notations>':'')+'</note>';
      ties[h]=tie;
      if(!p) return '<note><rest/>'+common;
      return p.split('+').map((head,j)=>'<note>'+(j?'<chord/>':'')+'<pitch><step>'+head[0]+'</step>'+
        (head.length===3?'<alter>'+alteration[head[1]]+'</alter>':'')+'<octave>'+head.at(-1)+'</octave></pitch>'+common).join('');
    }).join(''));
    return '<measure number="'+(i+1)+'">'+(i?'':attributes)+parts.join('<backup><duration>'+meterLength[score.meter]*4+'</duration></backup>')+'</measure>';
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n<score-partwise version="4.0"><work><work-title>'+title+
    '</work-title></work><part-list><score-part id="P1"><part-name>Фортепиано</part-name></score-part></part-list><part id="P1">'+
    rows.join('\n')+'</part></score-partwise>';
}
function readMusicXml(text) {
  const doc=new DOMParser().parseFromString(text,'application/xml');
  const value=(el,tag)=>el.querySelector(tag)?.textContent.trim();
  if(doc.documentElement.localName!=='score-partwise'||doc.querySelectorAll('part').length!==1 ||
     doc.querySelector('parsererror,grace,forward,transpose,time-modification,unpitched'))
    throw Error('Нужна одна партия MusicXML без форшлагов, триолей и дополнительных голосов.');
  const meter=(value(doc,'time beats')||4)+'/'+(value(doc,'time beat-type')||4);
  const title=(value(doc,'work-title')||value(doc,'movement-title')||'Моя пьеса').slice(0,80);
  const bpm=Math.round(+doc.querySelector('sound[tempo]')?.getAttribute('tempo')||80);
  let divisions;
  const bars=Array.from(doc.querySelectorAll('part > measure'),measure=>{
    const bar=[[],[]];
    let cursor=0;
    for(const item of measure.children) {
      if(item.localName==='attributes') {
        divisions=+(value(item,'divisions')||divisions);
        if(item.querySelector('time') && value(item,'beats')+'/'+value(item,'beat-type')!==meter)
          throw Error('Смена размера пока не поддерживается.');
      }
      if(item.localName==='backup') cursor-=+value(item,'duration')/divisions;
      if(item.localName!=='note') continue;
      const line=bar[+(value(item,'staff')||1)-1];
      if(!line||cursor!==used(line)) throw Error('Проверь расположение голосов. Нужен один голос на стан.');
      const len=+value(item,'duration')/divisions;
      const v=Object.keys(lengths).find(k=>duration[k]===len);
      if(!v) throw Error('В файле есть неподдерживаемые длительности.');
      const sign=['b','','#'][+(value(item,'alter')||0)+1];
      const p=item.querySelector('rest')?null:value(item,'step')+sign+value(item,'octave');
      const tie=!!item.querySelector('tie[type="start"],tied[type="start"]');
      if(item.querySelector('chord')) {
        const base=line.at(-1);
        if(!p || !base?.p || base.v!==v || base.tie!==tie) throw Error('В аккорде нужны одинаковые длительности и лиги для всех нот.');
        base.p+='+'+p;
        continue;
      }
      line.push({p,v,tie});
      cursor+=len;
    }
    return bar;
  });
  return checkedScore({title,meter,bpm,bars});
}
