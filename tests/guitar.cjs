'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const data=require('../guitar-data');
test('Школа двух инструментов',async t=>{
  assert.deepEqual([data.guitarLessons.length,data.keysLessons.length,data.experiments.length,data.styles.length],[60,48,20,13]);
  const b=await chromium.launch({channel:'chrome'});
  t.after(()=>b.close());
  const p=await b.newPage({viewport:{width:375,height:820}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.stack||e.message));
  p.setDefaultTimeout(3500);
  const url=pathToFileURL(path.resolve(__dirname,'../guitar.html')).href;
  await p.goto(url);
  const go=async key=>{
    await p.evaluate(k=>location.hash=k,key);
    await p.waitForFunction(k=>document.querySelector('#tabs [aria-current]')?.id===k,key);
  };
  assert.deepEqual(errors,[]);
  for(const key of Object.keys(data.chapters)){
    await go(key);
    assert.ok(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),key);
    assert.deepEqual(errors,[]);
  }
  await go('neck');
  await p.click('#manual [data-midi="60"]');
  assert.equal(await p.locator('#wood .lit').count(),5);
  await p.selectOption('#tune','2');
  assert.equal(await p.getAttribute('#wood [data-s="5"][data-f="0"]','data-midi'),'36');
  await p.selectOption('#tune','0');
  await go('school');
  await p.click('#train');
  for(const f of [0,5,12])await p.click('#wood [data-s="5"][data-f="'+f+'"]');
  assert.match(await p.innerText('#done'),/✓/);
  await p.reload();
  assert.match(await p.innerText('#done'),/✓/);
  await p.setViewportSize({width:1280,height:800});
  for(const [key,n] of [['school',60],['technique',30],['theory2',48]]){
    await go(key);
    assert.equal(await p.locator('#choose option').count(),n);
    await p.evaluate(n=>{
      for(let i=0;i<n;i++){
        lessonPage(i);
        if(!document.querySelector('#score svg'))throw Error('Missing notation '+i);
      }
    },n);
    await p.click('#hear');
    await p.click('#halt');
  }
  await go('chords');
  await p.selectOption('#tonic','9');
  await p.selectOption('#tune','1');
  assert.equal(await p.inputValue('#tonic'),'9');
  await p.selectOption('#tonic','0');
  await p.selectOption('#tune','0');
  await p.evaluate(()=>{
    for(const k of Object.keys(formulas)){
      $('kind').selectedIndex=Object.keys(formulas).indexOf(k);$('kind').onchange();
      if(!shape)throw Error('No shape '+k);
      const notes=shape.flatMap((f,s)=>f<0?[]:[(tuning()[s]+f)%12]);
      if(!formulas[k].every(x=>notes.includes(x%12)))throw Error(k);
    }
  });
  await go('scales');
  for(let i=0;i<15;i++)await p.selectOption('#task',String(i));
  await p.click('#back');
  await go('styles');
  await p.click('#hear');
  await p.waitForTimeout(100);
  assert.equal(await p.isVisible('#sound-error'),false);
  await go('games');
  for(let i=0;i<12;i++){
    await p.selectOption('#game',String(i));
    await p.click('#new');
  }
  await go('labs');
  for(let i=0;i<20;i++)await p.selectOption('#experiment',String(i));
  await p.click('#hear');
  await go('effects');
  await p.evaluate(()=>{
    const raw=Float32Array.from({length:32000},(_,i)=>.3*Math.sin(i/23));
    pedals.forEach((_,i)=>{
      const data=processRack(raw,48000,pedals.map((_,j)=>i===j?80:0));
      if(!data.every(Number.isFinite)||!data.some((n,k)=>n!==raw[k]))throw Error('Effect '+i);
    });
  });
  await p.evaluate(()=>rack.fill(60));
  await p.click('#hear');
  await p.waitForTimeout(300);
  assert.equal(await p.isVisible('#sound-error'),false);
  assert.deepEqual(errors,[]);
});
