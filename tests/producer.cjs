'use strict';
const {chromium}=require('playwright');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

test('Пианино и биты',async t=>{
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  const click=id=>page.click('#'+id);
  const select=(id,index)=>page.selectOption('#'+id,{index});
  await page.goto(pathToFileURL(path.resolve(__dirname,'../beats.html')).href+'#beat-course');
  assert.equal(await page.locator('#lesson option').count(),15);
  for(let i=0;i<15;i++){
    await select('lesson',i);
    await click('example');
    await click('check-beat');
  }
  for(let i=0;i<17;i++){
    await select('style',i);
    await click('demo-style');
    await click('load-style');
    assert.equal(await page.evaluate(()=>producer.current().notes.every(rows=>rows[0].some(Boolean)&&rows[1].some(Boolean))),true);
  }
  await select('tonic',11);
  await select('mood',3);
  await page.click('#changes button');
  await select('inv',1);
  await click('apply-chords');
  assert.equal(await page.inputValue('#length'),'4');
  await click('duplicate');
  await page.click('#production summary');
  await click('clone');
  await click('vary');
  await page.reload();
  assert.equal(await page.inputValue('#bank'),'B');
  assert.equal(await page.inputValue('#length'),'4');
  assert.ok(await page.isDisabled('#undo-bar'));
  await select('length',0);
  await click('record');
  await page.waitForFunction(()=>playback?.current);
  await page.click('#keyboard button');
  await click('record');
  await page.click('#production summary');
  const download=async id=>{
    const [file]=await Promise.all([page.waitForEvent('download'),click(id)]);
    return readFile(await file.path());
  };
  const wav=await download('wav');
  assert.equal(wav.toString('ascii',0,4),'RIFF');
  assert.equal(wav.length,44+2*Math.round(48000*240/174));
  assert.ok(wav.subarray(44).some(Boolean));
  await page.click('#keys-beat summary');
  await page.setInputFiles('#sample',{name:'sample.wav',mimeType:'audio/wav',buffer:wav});
  await page.waitForFunction(()=>document.querySelector('#sample-info').textContent.includes('sample.wav'));
  await page.click('.note-grid button:nth-last-child(16)');
  await click('listen-cut');
  await click('chain');
  const midi=await download('mid');
  assert.equal(midi.toString('ascii',0,4),'MThd');
  assert.ok(midi.includes(153));
  for(const width of [320,375,768,1280]){
    await page.setViewportSize({width,height:800});
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),'width '+width);
  }
  assert.deepEqual(errors,[]);
});
