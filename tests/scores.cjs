'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const http=require('node:http');
const root=path.resolve(__dirname,'..');
const prefix='/piano-music-science/';

// Mirror the Pages subdirectory and MIME headers using the repository assets.
// No connection to the deployed site or to another music library is needed.
function serve(t){
  const state={failure:'',requests:[]};
  const files=new Set(['scores.html','scores.js','theme.js','book.js','book.css','catalog.js']);
  const server=http.createServer((req,res)=>{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const rel=pathname.slice(prefix.length);
    if(!pathname.startsWith(prefix)||!(files.has(rel)||/^assets\/repertoire\/[a-z0-9-]+\/(full\.mp3|page-\d+\.webp)$/.test(rel))){
      res.writeHead(404).end();return;
    }
    const file=path.join(root,rel);
    if(!fs.existsSync(file)){res.writeHead(404).end();return}
    const ext=path.extname(file);
    const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.mp3':'audio/mp3','.webp':'image/webp'}[ext];
    const range=req.headers.range;
    if(ext==='.mp3'){
      state.requests.push({rel,range});
      if(state.failure==='missing'||(state.failure==='range'&&range)){
        res.writeHead(state.failure==='missing'?404:416).end();return;
      }
      if(state.failure==='broken'){
        res.writeHead(200,{'Content-Type':mime}).end('broken mp3');return;
      }
    }
    const size=fs.statSync(file).size;
    const parts=range?.match(/^bytes=(\d+)-(\d*)$/);
    const start=parts?Number(parts[1]):0;
    const end=parts?.[2]?Math.min(size-1,Number(parts[2])):size-1;
    if(start>end){res.writeHead(416).end();return}
    const headers={'Content-Type':mime,'Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'no-store'};
    if(parts)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
    res.writeHead(parts?206:200,headers);
    const stream=fs.createReadStream(file,{start,end});
    res.on('close',()=>stream.destroy());
    stream.pipe(res);
  });
  t.after(()=>{server.closeAllConnections();server.close()});
  return new Promise(resolve=>server.listen(0,'127.0.0.1',()=>resolve({
    state,base:'http://127.0.0.1:'+server.address().port+prefix+'scores.html?piece='
  })));
}

test('Полные ноты и записи · локальные файлы и HTTP',async t=>{
  const {state,base}=await serve(t);
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const errors=[];
  const minuet='petzold-minuet';
  // Isolate simulated outages from Chrome's in-memory cache of playable media.
  async function newPage(){
    const page=await browser.newPage({viewport:{width:375,height:812}});
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(7500);
    return page;
  }
  async function checkPlayback(page){
    await page.waitForFunction(()=>document.querySelector('audio').readyState>=1);
    const result=await page.evaluate(async()=>{
      const a=document.querySelector('audio');
      await a.play();
      return {duration:a.duration,start:a.currentTime};
    });
    assert.ok(result.duration>1&&Number.isFinite(result.duration));
    await page.waitForFunction(start=>document.querySelector('audio').currentTime>start+.04,result.start);
    assert.ok(await page.isHidden('#audio-error'));
    return result.duration;
  }
  await t.test('Каждая партитура открывается, каждая запись играет и перематывается',async()=>{
    const page=await newPage();
    await page.goto(pathToFileURL(path.join(root,'scores.html')).href+'?piece='+minuet);
    assert.ok(await checkPlayback(page)>80);
    const catalog=await page.evaluate(()=>Object.entries(works).map(([id,w])=>({id,audio:w.hasAudio!==false,pages:w.pages})));
    for(const {id,pages,audio} of catalog){
      await page.goto(base+id);
      assert.equal(await page.locator('#pages img').count(),pages,id);
      assert.ok(await page.evaluate(()=>Array.from(document.images).every(img=>img.complete&&img.naturalWidth)),id);
      assert.equal(await page.isVisible('#player'),audio,id);
      assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),id);
      if(!audio){
        assert.ok(await page.isVisible('#excerpt-link'),id);
        const excerpt=new URL(await page.getAttribute('#excerpt-link','href'),page.url());
        assert.equal(excerpt.hash,'#'+id);
        assert.ok(['repertoire.html','piano-exercises.html'].includes(path.basename(excerpt.pathname)),id);
        assert.equal(await page.getAttribute('#audio','src'),null,id);
        continue;
      }
      const duration=await checkPlayback(page);
      const source=new URL('assets/repertoire/'+id+'/full.mp3',base).href;
      assert.equal(await page.evaluate(()=>document.querySelector('audio').currentSrc),source,id);
      assert.equal(await page.getAttribute('#open-audio','href'),source,id);
      await page.evaluate(d=>{document.querySelector('audio').currentTime=d-.35},duration);
      await page.waitForFunction(()=>document.querySelector('audio').ended);
      assert.ok(await page.isHidden('#audio-error'),id);
    }
    assert.equal(new Set(state.requests.map(r=>r.rel)).size,catalog.filter(row=>row.audio).length);
  });
  await t.test('Сбой Range · воспроизведение целого MP3 и переход к части',async()=>{
    const page=await newPage();
    state.requests=[];
    state.failure='range';
    await page.goto(base+minuet+'??');
    assert.ok(await checkPlayback(page)>80);
    assert.ok(await page.evaluate(()=>document.querySelector('audio').currentSrc.startsWith('blob:')));
    assert.ok(state.requests.some(r=>r.range)&&state.requests.some(r=>!r.range));
    await page.goto(base+'moonlight');
    await page.waitForFunction(()=>document.querySelector('audio').readyState>=1);
    await page.locator('#movements button').nth(1).click();
    await page.waitForFunction(()=>document.querySelector('audio').currentTime>277.55);
    assert.equal(await page.inputValue('#page-choice'),'6');
  });
  await t.test('404 и повреждённая запись · повторная попытка без перезагрузки',async()=>{
    for(const failure of ['missing','broken']){
      const page=await newPage();
      state.failure=failure;
      await page.goto(base+minuet);
      await page.waitForSelector('#audio-retry:visible');
      assert.match(await page.innerText('#audio-error'),failure==='missing'?/HTTP 404/:/воспроизвести/);
      assert.ok(await page.isVisible('#pages img'));
      state.failure='';
      await page.click('#audio-retry');
      await checkPlayback(page);
      assert.ok(await page.isHidden('#audio-retry'));
    }
  });
  assert.deepEqual(errors,[]);
});

