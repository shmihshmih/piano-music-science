'use strict';

const pitchPool = ['R','C4','D4','E4','F4','G4','A4','B4','C5','D5','E5','F5','G5'];
const presetBars = [['E4','G4','A4','G4'],['F4','E4','D4','R'],['D4','G4','A4','G4'],['E4','D4','C4','R']];
const simpleChords = [buildChord('C',0),buildChord('D',1),buildChord('E',1),buildChord('F',0),buildChord('G',0),buildChord('G',8),buildChord('A',1)];
const chordId = c=>[c.root,c.kind,c.index].join(':');
function unpackChord(id) {
  const [r,k,i] = id.split(':');
  if (!roots.includes(r) || !chordTypes[k]?.[3]?.hasOwnProperty(i)) throw Error('chord');
  return buildChord(r,+k,+i);
}
function chooseHarmony(select,chord) {
  const id = chordId(chord);
  if (![...select.options].some(o=>o.value===id)) select.add(new Option(chord.symbol,id));
  select.value=id;
}
const bars = presetBars.map((notes,i)=>{
  const div = document.createElement('div');
  div.className = 'controls compose-bar';
  const label = document.createElement('label');
  label.textContent = 'Такт '+(i+1);
  const harmony = document.createElement('select');
  for(const c of simpleChords) harmony.add(new Option(c.symbol,chordId(c)));
  chooseHarmony(harmony,chain[i]);
  label.append(harmony);
  div.append(label);
  const fields = notes.map((value,j)=>{
    const input = document.createElement('select');
    input.setAttribute('aria-label','Такт '+(i+1)+', доля '+(j+1));
    for(const n of pitchPool) input.add(new Option(n==='R' ? 'Пауза' : pitchName(n[0])+(n[1]==='4' ? '¹' : '²'),n));
    input.value = value;
    div.append(input);
    return input;
  });
  byId('bars').append(div);
  return {harmony,fields};
});
function composition() {
  const pattern = byId('backing').selectedIndex;
  const lines = bars.map(({harmony,fields})=>{
    const c = unpackChord(harmony.value);
    const bass = c.lower;
    // Place the two moving notes above the bass without stretching the hand.
    const above = c.keys.slice(1).map(m=>c.keys[0]+(m-c.keys[0])%12).sort((a,b)=>a-b);
    const [a,b] = above.slice(0,2).map(m=>{
      const note = c.upper[c.keys.slice(1).findIndex(k=>k%12===m%12)];
      const p = note.slice(0,-1);
      return p+((m-midiOf(p,0))/12);
    });
    const low = [bass+'/w',[bass,a,b,a].map(n=>n+'/q').join(' '),
      bass+'/q '+a+'+'+b+'/q '+bass+'/q '+a+'+'+b+'/q'][pattern];
    return {melody:fields.map(el=>el.value),low,bass};
  });
  const result = [];
  if (byId('intro').checked) result.push(['R/w',lines[0].low]);
  lines.forEach(({melody,low})=>result.push([melody.map(n=>n+'/q').join(' '),low]));
  if (byId('variation').checked) {
    for(const {melody,low} of lines) {
      const phrase = melody.map((n,i)=>n==='R'||i===3 ? n+'/q' :
        n+'/e '+pitchPool[pitchPool.indexOf(n)+(n==='G5' ? -1 : 1)]+'/e');
      result.push([phrase.join(' '),low]);
    }
  }
  if (byId('ending').checked) result.push([unpackChord(bars[0].harmony.value).root+'4/w',lines[0].bass+'/w']);
  return result;
}
const joinBars = (rows,part)=>rows.map(pair=>pair[part]).join(' | ')+' |';
function refreshSong() {
  stopExample();
  const music = byId('song-music');
  music.replaceChildren();
  const rows = composition();
  for(let i=0;i<rows.length;i+=2) {
    const pair = rows.slice(i,i+2);
    showMusic(music,joinBars(pair,0),joinBars(pair,1),'4/4',0,pair.length===2 ? 675 : 440);
  }
  byId('open-beat').href = 'beats.html?lofi='+numeric('song-tempo',74);
  byId('song-status').textContent = 'Тактов в записи · '+rows.length;
}
byId('compose').addEventListener('change',refreshSong);
listen('to-piece',()=>{
  bars.forEach(({harmony},i)=>chooseHarmony(harmony,chain[i%chain.length]));
  byId('song-tempo').value = numeric('bpm',74);
  refreshSong();
  byId('compose').scrollIntoView();
});
refreshSong();
function renderNotes(rows,time,beat,out) {
  [0,1].forEach(part=>playVoice(parseVoice(joinBars(rows,part)),time,beat,out,part ? .085 : .15));
}
listen('song-play',button=>{
  const rows = composition();
  const beat = 60/numeric('song-tempo',74);
  togglePreview(button,rows.length*4*beat,(t,out)=>renderNotes(rows,t,beat,out));
});
const draftKey = 'klavir-miniature-v1';
const switches = ['intro','variation','ending'];
listen('save-song',()=>{
  try {
    localStorage.setItem(draftKey,JSON.stringify({
      bars:bars.map(({harmony,fields})=>[harmony.value,...fields.map(f=>f.value)]),
      tempo:numeric('song-tempo',74), pattern:byId('backing').selectedIndex,
      switches:switches.map(id=>byId(id).checked)
    }));
    byId('song-status').textContent = 'Черновик сохранён в этом браузере.';
  } catch { byId('song-status').textContent = 'Хранилище недоступно. Скачай WAV, чтобы сохранить звучание.'; }
});
listen('load-song',()=>{
  try {
    const saved = JSON.parse(localStorage.getItem(draftKey));
    if (!saved) {byId('song-status').textContent = 'Здесь ещё нет черновика.'; return;}
    if (saved.bars.length!==4 || !saved.bars.every(row=>row.length===5 && row.slice(1).every(n=>pitchPool.includes(n))) ||
      ![0,1,2].includes(saved.pattern) || saved.switches.length!==3) throw Error('draft');
    const chords = saved.bars.map(row=>unpackChord(row[0]));
    bars.forEach(({harmony,fields},i)=>{
      chooseHarmony(harmony,chords[i]);
      fields.forEach((f,j)=>f.value=saved.bars[i][j+1]);
    });
    byId('song-tempo').value = saved.tempo;
    byId('backing').selectedIndex = saved.pattern;
    switches.forEach((id,i)=>byId(id).checked = saved.switches[i]);
    refreshSong();
    byId('song-status').textContent = 'Черновик открыт.';
  } catch {byId('song-status').textContent = 'Не удалось прочитать черновик.';}
});

listen('wav',async button=>{
  button.disabled = true;
  try {
    const rows = composition();
    const bpm = numeric('song-tempo',74);
    const rate = 48000;
    const ctx = new OfflineAudioContext(1,Math.round(rate*rows.length*240/bpm),rate);
    renderNotes(rows,0,60/bpm,ctx.destination);
    const buffer = await ctx.startRendering();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(waveFile(buffer.getChannelData(0),rate));
    a.download = 'klavir-'+bpm+'bpm.wav';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    byId('song-status').textContent = 'WAV готов · '+rows.length+' такт. · '+bpm+' BPM';
  } catch { byId('song-status').textContent = 'Браузер не смог собрать WAV. Попробуй Chrome или Edge.'; }
  finally {button.disabled=false;}
});
