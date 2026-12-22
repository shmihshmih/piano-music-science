'use strict';

const plans = [
  [
    ['Разминка','school.html#touch','Три атаки на до. Проверь посадку.'],
    ['Пять клавиш','index.html#fingering','До–ре–ми–фа–соль отдельно каждой рукой.'],
    ['Техника','school.html#technique','Удерживай до и меняй верхние звуки.'],
    ['Чтение с листа','training.html#reading','Сыграй незнакомую строку в своём темпе.'],
    ['Ода к радости','index.html#arr-joy','Сыграй первые два такта, затем добавь бас.'],
    ['Слух','training.html#memory','Подбери по памяти четыре ноты.']
  ],[
    ['Разминка','school.html#touch','Найди опорные клавиши на ощупь.'],
    ['Гамма','index.html#scale-title','Соль мажор вверх и вниз, отдельно каждой рукой.'],
    ['Техника','school.html?skill=1#technique','Легато в правой и стаккато в левой.'],
    ['Чтение с листа','training.html#both','Две руки с длинными нотами в басу.'],
    ['Менуэт Петцольда','school.html#piece','Соедини такты 2 и 3. Закрепи первую фразу.'],
    ['Импровизация','index.html#workshop-improv','Сыграй мотив и придумай ответ.']
  ],[
    ['Разминка','school.html?skill=5#technique','Одновременная атака и выделение верхнего звука.'],
    ['Арпеджио','school.html?skill=6#technique','Сыграй длинное арпеджио и перенеси в соль мажор.'],
    ['Техника','training.html#poly','Три против двух. Сохрани пульс после отключения одного голоса.'],
    ['Чтение с листа','training.html#reading','На третьем уровне пройди два такта с метрономом.'],
    ['Арабеска Дебюсси','index.html#debussy-arabesque','Соедини руки на одной доле, добавь соседние.'],
    ['Сочинение','studio.html#compose','Придумай вариацию из четырёх тактов.']
  ]
];
const today = new Date().toLocaleDateString('ru-RU');
const sessionKey = 'klavir-day-v1';
const logKey = 'klavir-diary-v1';
const stateNames = [...byId('state').options].map(option=>option.textContent);
const notice = text=>byId('save-status').textContent=text;
function getData(key) {
  try {return JSON.parse(localStorage.getItem(key));}
  catch {notice('Браузер не открыл локальные записи. Проверь доступ к хранилищу.'); return null;}
}
function saveData(key,value) {
  try {localStorage.setItem(key,JSON.stringify(value)); return true;}
  catch {notice('Не удалось сохранить данные в браузере. Скачай дневник до закрытия страницы.'); return false;}
}
const last = getData(sessionKey);
if (last && ['15','30','45','60'].includes(last.minutes) && plans[last.level]) {
  byId('minutes').value = last.minutes;
  byId('experience').selectedIndex = last.level;
}
let checked = last?.date===today && Array.isArray(last.checked) ? last.checked : [];
function updatePlan(save=true) {
  const minutes = byId('minutes').value;
  const level = byId('experience').selectedIndex;
  const durations = {15:[2,2,2,3,4,2],30:[3,5,5,5,8,4],45:[4,7,8,7,13,6],60:[5,10,10,10,17,8]}[minutes];
  function progress() {
    const total = durations.reduce((sum,n,i)=>sum+(checked[i]?n:0),0);
    byId('completed').textContent = 'Выполнено по плану · '+total+' из '+minutes+' мин';
    if (save) saveData(sessionKey,{minutes,level,date:today,checked});
  }
  byId('tasks').replaceChildren(...plans[level].map(([title,url,tip],i)=>{
    const row = document.createElement('div');
    row.className='plan-row';
    const box=document.createElement('input');
    box.type='checkbox';
    box.setAttribute('aria-label','Выполнено · '+title);
    box.checked=Boolean(checked[i]);
    box.onchange=()=>{checked[i]=box.checked;progress();};
    const link=document.createElement('a');
    link.href=url; link.target='_blank'; link.rel='noopener'; link.textContent=title+' ↗';
    const description=document.createElement('div');
    description.append(link,document.createElement('br'),tip);
    row.append(box,durations[i]+' мин',description);
    return row;
  }));
  byId('spent').value=minutes;
  progress();
  save=true;
}
function resetPlan(){checked=[]; updatePlan();}
listen('restart',resetPlan);
['minutes','experience'].forEach(id=>listen(id,resetPlan,'change'));
updatePlan(false);

// A practice result only pre-fills the form. Saving is always explicit.
const result = new URLSearchParams(location.search);
const skillNames={
  notes:['Точность нот','reading'],timing:['Ритм','pulse'],length:['Длительности','rhythm'],
  sync:['Две руки','both'],touch:['Динамика','balance'],pedal:['Педаль','pedal'],
  ear:['Слух','ear'],pattern:['Рисунок','echo']
};
const validSkills=s=>s && typeof s==='object' && Object.keys(s).length &&
  Object.entries(s).every(([key,v])=>Object.hasOwn(skillNames,key) && Number.isInteger(v) && v>=0 && v<=100);
let measured;
try {
  const skills=JSON.parse(result.get('skills'));
  if(result.get('work') && validSkills(skills)) {
    measured={skills,task:result.get('task')};
    const url=result.get('resume');
    if(/^training\.html\?study=[\w-]+(?:&\w+=[\w-]+)*#trainer$/.test(url)) measured.resume=url;
    byId('measurement').hidden=false;
    byId('measurement').textContent='На карту навыков · '+Object.entries(skills).map(([k,v])=>skillNames[k][0]+' '+v+'%').join(' · ');
  }
} catch {}
function clearMeasurement() {
  measured=null;
  byId('measurement').hidden=true;
}
listen('work',clearMeasurement,'input');
if (result.has('work')) {
  byId('work').value = result.get('work').slice(0,120);
  byId('notes').value = (result.get('notes') || '').slice(0,1500);
  const tempo = Number(result.get('bpm'));
  if (tempo>=40 && tempo<=140) byId('achieved').value = tempo;
  byId('spent').value = '';
  byId('spent').placeholder = 'Минуты';
}
function readRecords() {
  const stored=getData(logKey);
  return Array.isArray(stored) ? stored.filter(r=>r && typeof r.work==='string' && stateNames[r.state]) : [];
}
let records=readRecords();
function refreshDiary() {
  const current=readRecords();
  if(current.length>records.length) {
    records=current;
    displayRecords();
  }
}
window.addEventListener('storage',e=>{if(e.key===logKey) refreshDiary();});
window.addEventListener('pageshow',refreshDiary);
const workId = name=>name.trim().toLowerCase().replaceAll('ё','е');
const buttonFor = record=>{
  const button = document.createElement('button');
  button.className='button';
  button.textContent='Продолжить';
  button.onclick=()=>{
    clearMeasurement();
    byId('work').value=record.work;
    byId('achieved').value=record.tempo || '';
    byId('state').selectedIndex=record.state;
    byId('work').focus();
  };
  return button;
};
const describeRecord = r=>[r.date,r.work,r.spent+' мин',r.tempo && r.tempo+' BPM',stateNames[r.state],r.notes,
  validSkills(r.skills) && Object.entries(r.skills).map(([k,v])=>skillNames[k][0]+' '+v+'%').join(' · ')].filter(Boolean).join(' · ');
function displayRecords() {
  byId('export').disabled=!records.length;
  const history=byId('history');
  const library=byId('collection');
  history.replaceChildren();
  library.replaceChildren();
  if (!records.length) library.textContent='Добавь первую запись в дневник.';
  const unique = new Map();
  for (const r of records) {
    const p = document.createElement('p');
    p.className='exercise';
    p.textContent=describeRecord(r);
    history.append(p);
    const id = workId(r.work);
    const previous = unique.get(id);
    unique.set(id,{...r,tempo:r.tempo || previous?.tempo});
  }
  const names = bookCatalog.filter(([url, ,section])=>['Классика','Песни','Детские песни','Новогодние песни','Переложения'].includes(section)
    && !['repertoire','arrangements','songs','kids-songs','new-year-songs'].includes(url.split('#')[1])).map(([,name])=>name);
  byId('works').replaceChildren(...[...new Set([...unique.values()].map(r=>r.work).concat(names))].map(name=>new Option(name,name)));
  for(const r of unique.values()) {
    const item=document.createElement('div');
    item.className='controls';
    const title=document.createElement('strong');
    title.textContent=r.work;
    item.append(title,stateNames[r.state]+(r.tempo?' · '+r.tempo+' BPM':''),buttonFor(r));
    library.append(item);
  }
  history.style.display='flex';
  history.style.flexDirection='column-reverse';
  progressMap();
}
byId('entry').onsubmit=e=>{
  e.preventDefault();
  const work=byId('work').value.trim();
  if (!work) {notice('Укажи название пьесы или упражнения.');return;}
  refreshDiary();
  records.push({date:new Date().toLocaleDateString('ru-RU'),work,spent:+byId('spent').value,
    tempo:byId('achieved').value,state:byId('state').selectedIndex,notes:byId('notes').value.trim(),...measured});
  clearMeasurement();
  if (saveData(logKey,records)) notice('Запись сохранена.');
  byId('notes').value='';
  displayRecords();
};
listen('export',()=>{
  const text = records.map(describeRecord).join('\r\n\r\n');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));
  link.download='klavir-diary.txt';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
});
const month=today.slice(3);
const goalKey='klavir-goal-'+month;
let goal=getData(goalKey);
if(goal) {
  byId('aim').value=goal.aim;
  byId('target').value=goal.minutes;
}
function showGoal() {
  const total=records.filter(r=>r.date?.slice(3)===month).reduce((s,r)=>s+Number(r.spent),0);
  byId('goal-progress').textContent=month+' · '+total+(goal ? ' из '+goal.minutes : '')+' мин'+(goal && total>=goal.minutes ? ' · Цель достигнута!':'');
}
byId('goal-form').onsubmit=e=>{
  e.preventDefault();
  goal={aim:byId('aim').value,minutes:+byId('target').value};
  if(saveData(goalKey,goal)) showGoal();
};
function progressMap() {
  showGoal();
  const works=new Map(records.filter(r=>r.tempo).map(r=>[workId(r.work),r.work]));
  byId('tempo-history').hidden=!works.size;
  options('trace-work',[...works].reverse());
  drawTrace();
  const map=byId('skill-map');
  const suggestion=byId('suggestion');
  map.replaceChildren();
  suggestion.replaceChildren();
  const measured=records.filter(r=>validSkills(r.skills));
  const averages=[];
  for(const [key,[name,task]] of Object.entries(skillNames)) {
    const values=measured.filter(r=>key in r.skills).slice(-5).map(r=>r.skills[key]);
    const avg=values.length ? Math.round(values.reduce((a,b)=>a+b,0)/values.length) : null;
    if(avg!==null) averages.push({avg,name,task});
    const row=document.createElement('div');
    row.className='skill-result';
    const link=document.createElement('a');
    link.href='training.html#'+task;
    link.textContent=name;
    const meter=document.createElement('progress');
    meter.max=100;
    meter.value=avg||0;
    meter.setAttribute('aria-label',name);
    const trail=document.createElement('small');
    trail.textContent=values.length ? values.join(' → ') : 'Нет попыток';
    const label=document.createElement('div');
    label.append(link,trail);
    row.append(label,meter,avg===null?'—':avg+'%');
    map.append(row);
  }
  const weakest=averages.sort((a,b)=>a.avg-b.avg)[0];
  const checkups=['reading','both','ear','rhythm'].map(task=>measured.findLast(r=>r.task===task &&
    (task!=='both' && task!=='reading' || r.skills.timing!=null)));
  const count=checkups.filter(Boolean).length;
  const check=byId('check-result');
  check.textContent='Выполнено проверок · '+count+' из 4.';
  byId('use-level').hidden=count!==4;
  if(count===4) {
    const overall=Math.round(checkups.reduce((sum,r)=>sum+Math.min(...Object.values(r.skills)),0)/4);
    const suggested=overall>=90?2:overall>=65?1:0;
    check.textContent+=' Средний результат по самым трудным навыкам каждой попытки — '+overall+'%. Попробуй план «'+byId('experience').options[suggested].textContent+'».';
    byId('use-level').onclick=()=>{
      if(byId('experience').selectedIndex!==suggested) {
        byId('experience').selectedIndex=suggested;
        resetPlan();
      }
      byId('plan').scrollIntoView();
    };
  }
  if (weakest) {
    const link=document.createElement('a');
    link.href='training.html#'+weakest.task;
    link.textContent=weakest.name+' · '+weakest.avg+'%';
    suggestion.className='exercise';
    suggestion.append('Сегодня в блоке техники удели две минуты навыку с самым низким средним результатом. ',link);
  }
  const queue=new Map();
  for (const r of measured) {
    if(!/^training\.html\?study=[\w-]+(?:&\w+=[\w-]+)*#trainer$/.test(r.resume)) continue;
    const id=workId(r.work);
    const prev=queue.get(id);
    const [day,mo,year]=r.date.split('.').map(Number);
    const at=new Date(year,mo-1,day);
    let step=prev?.step || 0;
    if (Math.min(...Object.values(r.skills))<85) step=0;
    else if (prev && at>=prev.due) step=Math.min(4,step+1);
    else if (prev) {prev.r=r;continue;}
    at.setDate(at.getDate()+[1,3,7,14,30][step]);
    queue.set(id,{r,due:at,step});
  }
  const revisions=byId('revisions');
  revisions.replaceChildren();
  if(!queue.size) revisions.innerHTML='<a href="training.html#study">Разучи первую фразу и сохрани результат в дневник</a>';
  for (const {r,due} of [...queue.values()].sort((a,b)=>a.due-b.due)) {
    const p=document.createElement('p');
    const link=document.createElement('a');
    link.href=r.resume;
    link.textContent=r.work;
    p.append(due<=new Date()?'Сегодня · ':due.toLocaleDateString('ru-RU')+' · ',link);
    revisions.append(p);
  }
}
function drawTrace() {
  const rows=records.filter(r=>r.tempo && workId(r.work)===byId('trace-work').value).slice(-8);
  const peak=Math.max(1,...rows.map(r=>+r.tempo));
  byId('tempo-trace').replaceChildren(...rows.map(r=>{
    const row=document.createElement('div');
    row.className='skill-result';
    const bar=document.createElement('progress');
    bar.max=peak;
    bar.value=r.tempo;
    bar.setAttribute('aria-label',r.tempo+' BPM');
    const pct=r.skills?.notes ?? r.skills?.pattern;
    row.append(r.date+' · '+r.tempo+' BPM',bar,pct==null?'—':pct+'%');
    return row;
  }));
}
listen('trace-work',drawTrace,'change');
displayRecords();
