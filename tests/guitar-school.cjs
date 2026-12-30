'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

test('Гитара · настройка, запись, занятия и аккомпанемент',async t=>{
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:375,height:812}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  // A local oscillator connected to a MediaStream, never a hardware input.
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'mediaDevices',{value:{
      async getUserMedia(){
        const sink=audio.createMediaStreamDestination();
        window.sine=audio.createOscillator();
        sine.frequency.value=110;
        sine.connect(sink);sine.start();
        window.fakeStream=sink.stream;
        return fakeStream;
      }
    }});
  });
  const url=pathToFileURL(path.resolve(__dirname,'../guitar.html')).href;
  const go=async id=>{
    await page.goto(url+'#'+id);
    await page.waitForFunction(id=>tab===id.split('-')[0]&&route()===id,id);
  };
  const select=(id,value)=>page.selectOption('#'+id,String(value));
  const stop=()=>page.click('#halt');
  await go('tuner');
  await page.click('#tunerMic');
  await page.waitForFunction(()=>$('tunerInfo').textContent.includes('В строю'));
  assert.match(await page.innerText('#tunerInfo'),/Струна 5 · A2/);
  await page.evaluate(()=>sine.frequency.value=112);
  await page.waitForFunction(()=>$('tunerInfo').textContent.includes('Понизь'));
  await go('tools');
  assert.equal(await page.evaluate(()=>fakeStream.getTracks()[0].readyState),'ended');
  await page.click('#pulsePlay');
  await page.waitForSelector('#pulses .now');
  await stop();
  await page.click('#startSwitch');
  await page.click('#addSwitch');
  assert.match(await page.innerText('#switchInfo'),/смен 1/);
  await stop();
  await page.click('#loopMic');
  await page.waitForFunction(()=>$('loopStatus').textContent.startsWith('Запись'));
  await page.waitForTimeout(600);
  await page.click('#loopMic');
  await page.waitForSelector('#loopSave:visible');
  assert.ok(await page.evaluate(()=>guitarLoop.buffer.duration>.4&&fakeStream.getTracks()[0].readyState==='ended'));
  await page.click('#loopPlay');
  await stop();
  await page.click('#loopDelete');
  assert.ok(await page.isDisabled('#loopPlay'));

  await go('classical-4');
  await page.click('#micCheck');
  await page.waitForFunction(()=>$('result').textContent.includes('Слышу'));
  for(const midi of [40,50,55,59,45,55,59,64,50,59,55,45,40]){
    await page.evaluate(n=>sine.frequency.value=hz(n),midi);
    await page.waitForTimeout(235);
  }
  await page.waitForSelector('#classResult:text("Зачёт сдан")');
  assert.equal(await page.evaluate(()=>fakeStream.active),false);
  await page.reload();
  assert.match(await page.innerText('#classResult'),/Пройдено/);
  await go('classical-1');
  await page.click('#playCheck');
  for(const s of [5,4,3,2,1,0,1,2,3,4,5])await page.click('#wood [data-s="'+s+'"][data-f="0"]');
  assert.equal(await page.innerText('#practiceStatus'),'✓ 11 из 11');
  await go('library');
  await select('volume-giuliani-1813',119);
  assert.match(await page.locator('a[href*="giuliani-1813.pdf"]').getAttribute('href'),/#page=14$/);
  await go('acoustic');
  await select('difficulty',2);
  await select('capo',3);
  assert.match(await page.innerText('#grips'),/Gm/);
  await page.click('#playAcoustic');
  await page.waitForSelector('.pluck-step.now');
  assert.ok(await page.isHidden('#sound-error'));
  await stop();
  const problems=await page.evaluate(()=>{
    const issues=[];
    for(const [title,pre,changes,line,lyrics] of guitarSongbook){
      const size=guitarRightHand[pre][1].length;
      changes.split(' ').forEach((chord,i)=>{
        const melody=line.split(' ')[i];
        if(melody.length*2!==size||lyrics.split('|')[i].match(/[аеёиоуыэюя]/ig)?.length!==melody.length)issues.push([title,i]);
        for(let j=0;j<size;j++){
          const m=[0,60,62,64,65,67,69,71,72][melody[Math.floor(j/2)]];
          const {strings,form}=soloBeat(chord,m,j);
          if(!strings.every(s=>Number.isFinite(form[s]))||j%2===0&&Math.max(...strings.map(s=>tuning()[s]+form[s]))!==m)issues.push([title,i,j]);
        }
      });
    }
    for(let i=0;i<12;i++)for(let mode=0;mode<3;mode++)for(const c of ['Dm7','G7','Cmaj7','Am7']){
      const info=chordInfo(c,i),all=bandShapes(info,mode);
      if(!all.length||all.some(({notes})=>notes.some(n=>!info.intervals.includes((n-info.key)%12))))issues.push([c,i,mode]);
    }
    return issues;
  });
  assert.deepEqual(problems,[]);
  for(const key of ['band','jazz']){
    await go(key);
    await select('keyBand',6);
    await select('drop',2);
    await page.uncheck('#trackGuitar');
    await page.click('#playBand');
    await page.waitForSelector('#changeCards .now');
    assert.ok(await page.isHidden('#sound-error'));
    await stop();
  }
  assert.deepEqual(errors,[]);
});

