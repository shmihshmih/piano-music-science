'use strict';

// Every microphone session belongs to one page and one action. A late
// permission response after Stop must release the stream immediately.
async function guitarInput(button,onReady){
  if(button.getAttribute('aria-pressed')==='true'){stop();return}
  stop();
  if(!navigator.mediaDevices?.getUserMedia){
    tell('Микрофон недоступен. Открой учебник на localhost или по HTTPS и разреши запись звука.');
    return;
  }
  const label=button.textContent;
  let closed=false,stream,cleanup;
  button.textContent='Отменить запрос';
  button.setAttribute('aria-pressed','true');
  tell('Ожидаю разрешения на микрофон…');
  releaseGuitar=()=>{
    closed=true;
    cleanup?.();
    stream?.getTracks().forEach(track=>track.stop());
    button.textContent=label;
    button.setAttribute('aria-pressed','false');
    if($('practiceStatus'))$('practiceStatus').textContent='';
    tell('Микрофон выключен.');
  };
  try{
    if(!await withSound(()=>{},false))throw Error('audio');
    if(closed)return;
    stream=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,noiseSuppression:false,echoCancellation:false}});
    if(closed){stream.getTracks().forEach(track=>track.stop());return}
    button.textContent='■ Отключить микрофон';
    tell('Микрофон включён. Звук обрабатывается в этом окне.');
    stream.getAudioTracks()[0].onended=()=>{if(!closed)stop()};
    cleanup=onReady(stream);
  }catch(error){
    if(closed)return;
    stop();
    tell(error.name==='NotAllowedError'?'Нет доступа к микрофону. Разреши его в настройках браузера.':'Не удалось включить запись. Проверь подключение микрофона и поддержку звука браузером.');
  }
}
function followPitch(button,read){
  guitarInput(button,stream=>{
    const mic=audio.createMediaStreamSource(stream),analyser=audio.createAnalyser();
    analyser.fftSize=4096;
    mic.connect(analyser);
    const buffer=new Float32Array(analyser.fftSize);
    const timer=setInterval(()=>{
      analyser.getFloatTimeDomainData(buffer);
      read(pitchHz(buffer,audio.sampleRate,55,1420));
    },65);
    return ()=>{clearInterval(timer);mic.disconnect()};
  });
}
function nearestMidi(hertz){return 69+12*Math.log2(hertz/440)}
function tunerPage(){
  panel.innerHTML='<p>Выбери строй и щипни одну открытую струну. Заглуши остальные. Можно настроиться и на слух по образцу.</p>'+
    controlRow(select('tunerPreset','Строй',Object.keys(tunings),idx('tune'))+
      select('stringTarget','Струна',['Авто',...tuning().map((m,s)=>(s+1)+' · '+nameOf(m))]))+
    '<div class="tuner-face"><strong id="tunerPitch">—</strong><meter id="detune" min="-50" max="50" value="0" aria-label="Отклонение в центах"></meter>'+
    '<small>−50　 ·　 −25　 ·　 0　 ·　 +25　 ·　 +50</small><output id="tunerInfo">Строй по ля 440 Гц</output></div>'+
    controlRow(btn('tunerMic','Включить микрофон',true))+'<h3>Открытые струны · послушать</h3><div class="line" id="references"></div>';
  $('tunerPreset').onchange=()=>{$('tune').selectedIndex=idx('tunerPreset');$('tune').onchange()};
  const info=$('tunerInfo');
  function show(freq){
    if(!freq){$('tunerPitch').textContent='—';$('detune').value=0;info.textContent='Щипни струну и дай ей прозвучать.';return}
    const n=nearestMidi(freq);
    const target=val('stringTarget')-1;
    const s=target>=0?target:tuning().reduce((best,m,i)=>Math.abs(n-m)<Math.abs(n-tuning()[best])?i:best,0);
    const m=tuning()[s],cents=Math.round(100*(n-m));
    $('tunerPitch').textContent=nameOf(Math.round(n))+' · '+freq.toFixed(1)+' Гц';
    $('detune').value=cents;
    info.textContent='Струна '+(s+1)+' · '+nameOf(m)+' · '+(cents>0?'+':'')+cents+' ц · '+
      (Math.abs(cents)<=5?'В строю':cents<0?'Повысь звук':'Понизь звук');
    setNotes([m],false,null,(string,f)=>string===s&&!f);
  }
  $('stringTarget').onchange=()=>show();
  $('tunerMic').onclick=()=>followPitch($('tunerMic'),show);
  tuning().forEach((m,s)=>{
    const b=document.createElement('button');
    b.textContent=(s+1)+' · '+nameOf(m);
    b.onclick=()=>{stop();$('stringTarget').selectedIndex=s+1;show(hz(m));info.textContent='Образец · '+b.textContent;withSound((t,o)=>pluck(m,t,2,o))};
    $('references').append(b);
  });
}

// After a detected note, wait for a new pitch or a quiet gap so that
// one sustained sound cannot complete a row of repeated notes.
function checkMelody(button,events,start,end,done,showStep){
  const wanted=events.map(({s,f},i)=>({m:s==null?null:tuning()[s]+f,i})).slice(start,end).filter(e=>e.m!=null);
  if(!wanted.length){tell('В выбранном такте только паузы.');return}
  const cards=panel.querySelectorAll('.attack');
  let at=0,previous,stable=0,accepted,quiet=0;
  followPitch(button,freq=>{
    const next=wanted[at];
    if(!next)return;
    if(!cards[next.i].classList.contains('now')){
      cards[next.i].classList.add('now');
      showStep(next.i);
    }
    const status=at+' / '+wanted.length+' · Сыграй '+nameOf(next.m);
    if(!freq){
      previous=undefined;stable=0;
      if(++quiet>=2)accepted=undefined;
      tell(status);return;
    }
    quiet=0;
    const pitch=nearestMidi(freq),note=Math.round(pitch);
    stable=note===previous?stable+1:1;
    previous=note;
    if(stable<2)return;
    if(note===accepted){tell(status+(note===next.m?' · Приглуши струну перед повтором.':''));return}
    accepted=undefined;
    if(Math.abs(pitch-next.m)>.4){tell(status+' · Слышу '+nameOf(note));return}
    accepted=note;
    cards[next.i].classList.remove('now');
    if(++at===wanted.length){
      stop();tell('✓ Сыграны все ноты · '+at+' из '+at+'. Проверялась высота без ритма.');
      $('practiceStatus').textContent=$('result').textContent;
      done?.();
    }
  });
}

let guitarLoop;
function toolsPage(){
  panel.innerHTML='<div class="grid tools-grid"><section class="tile"><h3>Метроном</h3>'+
    controlRow(select('meterChoice','Размер',['2/4','3/4','4/4','5/4','6/8','7/8'],2)+
      select('increase','Каждые 4 такта',['Постоянный темп','+2 уд/мин','+5 уд/мин']))+
    '<p>Темп задан в четвертях. В 6/8 акцент на 1 и 4, в 7/8 группировка 2 + 2 + 3.</p><div id="pulses" class="line"></div>'+
    controlRow(btn('pulsePlay','▶ Пуск',true)+btn('pulseEnd','Стоп'))+'<output id="pulseStatus"></output></section>'+
    '<section class="tile"><h3>Переходы за минуту</h3><p>Поставь первый аккорд. После каждой чистой смены нажми «Готово» или пробел. Количество отмечаешь сам.</p>'+
    controlRow(select('switchA','Из',Object.keys(acousticForms),2)+select('switchB','В',Object.keys(acousticForms),3))+
    controlRow(btn('startSwitch','Начать',true)+btn('addSwitch','Готово'))+'<output id="switchInfo"></output></section>'+
    '<section class="tile"><h3>Лупер</h3><p>Запиши гитару через микрофон, затем включи повтор и сыграй поверх. До 60 секунд. Запись хранится в памяти вкладки.</p>'+
    controlRow(btn('loopMic','● Записать',true)+btn('loopPlay','▶ По кругу')+btn('loopDelete','Удалить дубль'))+
    '<output id="loopStatus"></output><p><a id="loopSave" hidden>Скачать запись</a></p></section></div>';
  $('pulsePlay').onclick=()=>{
    stop();
    const [count,unit]=$('meterChoice').selectedOptions[0].textContent.split('/').map(Number);
    const gain=[0,2,5][val('increase')];
    $('pulses').innerHTML=Array.from({length:count},(_,i)=>'<b class="pad">'+(i+1)+'</b>').join('');
    withSound((t,out)=>{
      let bpm=60/tempo(),i=0,next=t,visual;
      function pump(){
        if(next>audio.currentTime+.09)return;
        if(i&&i%(4*count)===0)bpm=Math.min(200,bpm+gain);
        const j=i%count,bar=Math.floor(i/count)+1;
        click(next,j===0||(count===6&&j===3)||(count===7&&(j===2||j===4)),out);
        visual=setTimeout(()=>{
          Array.from($('pulses').children).forEach((el,k)=>el.classList.toggle('now',j===k));
          $('pulseStatus').textContent='Такт '+bar+' · '+Math.round(bpm)+' уд/мин';
        },Math.max(0,next-audio.currentTime)*1000);
        next+=60/bpm*4/unit;i++;
      }
      pump();
      const timer=setInterval(pump,25);
      releaseGuitar=()=>{clearInterval(timer);clearTimeout(visual)};
    });
  };
  $('pulseEnd').onclick=stop;
  for(const id of ['meterChoice','increase','tempo'])$(id).addEventListener('change',stop,{signal:guitarPage.signal});
  const names=Object.keys(acousticForms);
  function pair(){return [names[val('switchA')],names[val('switchB')]]}
  function showBest(){
    stop();
    $('addSwitch').disabled=true;
    $('switchInfo').textContent='Рекорд · '+(saved.swaps?.[pair().join('-')]||0);
  }
  $('switchA').onchange=$('switchB').onchange=showBest;
  showBest();
  $('startSwitch').onclick=()=>{
    stop();
    const chords=pair(),key=chords.join('-');
    if(chords[0]===chords[1]){tell('Выбери два разных аккорда.');return}
    const start=performance.now();
    let count=0;
    $('addSwitch').disabled=false;
    function tick(){
      const left=Math.ceil(60-(performance.now()-start)/1000);
      if(left<=0){
        stop();
        saved.swaps??={};
        saved.swaps[key]=Math.max(saved.swaps[key]||0,count);save();
        $('switchInfo').textContent='Смен · '+count+' · рекорд '+saved.swaps[key];
        return;
      }
      const c=chords[count%2];
      $('switchInfo').textContent=left+' с · '+c+' '+acousticForms[c]+' → '+chords[(count+1)%2]+' · смен '+count;
    }
    const timer=setInterval(tick,250);
    $('addSwitch').onclick=()=>{count++;tick()};
    $('addSwitch').focus();
    releaseGuitar=()=>{clearInterval(timer);$('addSwitch').disabled=true};
    tick();
  };
  function updateLoop(){
    $('loopPlay').disabled=$('loopDelete').disabled=!guitarLoop;
    $('loopStatus').textContent=guitarLoop?'Дубль · '+guitarLoop.buffer.duration.toFixed(1)+' с':'Пока нет записи';
    $('loopSave').hidden=!guitarLoop;
    if(guitarLoop){
      $('loopSave').href=guitarLoop.url;
      $('loopSave').download='guitar-loop.'+guitarLoop.ext;
    }else $('loopSave').removeAttribute('href');
  }
  updateLoop();
  $('loopMic').onclick=()=>guitarInput($('loopMic'),stream=>{
    const recorder=new MediaRecorder(stream),chunks=[];
    const status=$('loopStatus'),start=performance.now();
    const timer=setInterval(()=>status.textContent='Запись · '+Math.round((performance.now()-start)/1000)+' с',250);
    const limit=setTimeout(stop,60000);
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    recorder.onstop=async()=>{
      try{
        const blob=new Blob(chunks,{type:recorder.mimeType});
        const buffer=await audio.decodeAudioData(await blob.arrayBuffer());
        if(guitarLoop)URL.revokeObjectURL(guitarLoop.url);
        guitarLoop={buffer,url:URL.createObjectURL(blob),ext:blob.type.includes('mp4')?'m4a':blob.type.includes('ogg')?'ogg':'webm'};
        if($('loopStatus'))updateLoop();
      }catch{status.textContent='Дубль слишком короткий или формат недоступен.'}
    };
    recorder.start();
    $('loopMic').textContent='■ Сохранить дубль';
    $('loopDelete').disabled=$('loopPlay').disabled=true;
    return ()=>{
      clearInterval(timer);clearTimeout(limit);
      if(recorder.state!=='inactive')recorder.stop();
    };
  });
  $('loopPlay').onclick=()=>{
    stop();
    withSound((time,out)=>{
      const sample=out.context.createBufferSource();
      sample.buffer=guitarLoop.buffer;sample.loop=true;sample.connect(out);sample.start(time);
      releaseGuitar=()=>sample.stop();
    });
  };
  $('loopDelete').onclick=()=>{
    stop();URL.revokeObjectURL(guitarLoop.url);guitarLoop=null;updateLoop();
  };
}
