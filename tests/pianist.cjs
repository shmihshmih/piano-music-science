'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

test('Практикум пианиста · занятия, генератор и проверка игры',async t=>{
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:375,height:760}});
  page.setDefaultTimeout(5000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(__dirname,'../pianist.html')).href);
  const panels=await page.locator('#topics a').evaluateAll(nodes=>nodes.map(a=>a.id));
  assert.equal(panels.length,12);
  for(const id of panels){
    await page.click('#'+id);
    await page.waitForSelector('#'+id+'[aria-current]');
    const count=await page.evaluate(()=>{
      const item=byId('item');
      for(let i=0;i<(item?.length||0);i++){
        item.selectedIndex=i;item.onchange();
        if(!document.querySelector('#sheets-lab canvas'))throw Error(item.value);
        if(document.body.scrollWidth>innerWidth)throw Error('width '+item.value);
      }
      return item?.length;
    });
    if(id==='classics')assert.equal(count,20);
    await page.click('#play');
    await page.waitForFunction(()=>byId('play').textContent==='Остановить');
    await page.click('#play');
  }
  const eb=await page.evaluate(()=>pianoBook.atlas(0,3,1,0,1)[0]);
  assert.equal(eb.keySigns,-3);
  assert.match(eb.score,/Eb4.*Ab4.*Bb4/);
  const bad=await page.evaluate(()=>{
    const B=pianoBook,S=pianoStudies,errors=[];
    function check(rows,name){
      for(const row of rows){
        const beats=row.meter==='6/8'?3:Number(row.meter[0]);
        for(const voice of [row.score,row.bass].filter(Boolean)){
          const events=parseVoice(voice+' |');
          if(Math.abs(events.at(-1).beat-beats)>.001||events.filter(n=>n.pitch).flatMap(noteHeads).some(h=>!(midiNumber(h)>=21&&midiNumber(h)<=108)))errors.push([name,voice]);
        }
      }
    }
    B.techniques.forEach((_,i)=>[0,1,2].forEach(l=>check(B.technique(i,l),'technique '+i)));
    B.coordination.forEach((_,i)=>check(B.together(i),'coordination '+i));
    S.devices.forEach((_,i)=>check(S.device(i,true),'device '+i));
    S.improv.forEach((_,i)=>check(S.improvisation(i),'improv '+i));
    S.styles.forEach((_,i)=>check(S.modern(i),'style '+i));
    for(let i=0;i<B.scales.length;i++)for(let k=0;k<12;k++)for(const oct of [1,2,4])for(let dir=0;dir<(i===21?1:B.scales[i][1].length===7?5:i<13?2:1);dir++)
      check(B.atlas(i,k,oct,dir,k%3),'scale '+[i,k,oct,dir]);
    for(const meter of ['2/4','3/4','4/4','6/8'])for(let i=0;i<12;i++)
      check(newReading(i,meter,8,i%3,8,true,true),'reading '+i);
    return errors.slice(0,5);
  });
  assert.deepEqual(bad,[]);
  const report=await page.evaluate(()=>analysePianoTake({
    sec:.8,bars:[{j:0,start:0,length:4}],
    notes:[{bar:0,midi:48,at:0,hand:'left',d:1},{bar:0,midi:60,at:0,hand:'right',d:1},{bar:0,midi:62,at:1,hand:'right',d:1}],
    played:[{real:true,midi:48,at:0,velocity:100,d:.9},{real:true,midi:60,at:.2,velocity:60,d:.2},{midi:63,at:1}]}));
  assert.equal(report.matched,2);
  assert.equal(report.bars[0].balance,1);
  assert.equal(report.bars[0].short.length,1);
  assert.equal(report.bars[0].late.length,1);
  assert.equal(report.extras.length,1);
  await page.click('#transcribe');
  await page.setInputFiles('#file',path.resolve(__dirname,'../assets/repertoire/bach-invention/full.mp3'));
  await page.waitForFunction(()=>Number.isFinite(byId('clip').duration));
  await page.selectOption('#speed','0.5');
  await page.fill('#a','1');
  await page.fill('#b','1.4');
  await page.click('#loop-file');
  await page.waitForFunction(()=>byId('clip').currentTime>1.1);
  assert.equal(await page.inputValue('#b'),'1.4');
  assert.equal(await page.evaluate(()=>byId('clip').playbackRate),.5);
  await page.click('#loop-file');
  await page.click('#sight');
  await page.selectOption('#fade',{index:1});
  await page.fill('#bpm','160');
  await page.click('#play');
  await page.waitForSelector('figure.past');
  await page.click('#play');
  await page.click('#touch-lab');
  await page.fill('#bpm','160');
  await page.click('#attempt');
  await page.waitForFunction(()=>byId('status').textContent.includes('♩'));
  await page.locator('#practice-keys [data-midi="60"]').click();
  await page.click('#attempt');
  await page.waitForSelector('#result button');
  await page.click('#result button:first-of-type');
  assert.equal(await page.inputValue('#bpm'),'128');
  assert.deepEqual(errors,[]);
});
