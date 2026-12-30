'use strict';
// A six-string view in tablature order. Coordinates are CSS pixels on a
// 720×230 drawing surface. Only the active diagram owns an animation frame.
const chordFingers={
  C:'×32010',G:'320004',Am:'×02310',Em:'023000',Dm:'××0231',F:'××3211',
  C7:'×32410',D7:'××0213',Dm7:'××0211',G7:'320001',Cmaj7:'×32000',
  D:'××0132',E7:'020100',E:'023100',A:'×01230',A7:'×02030',B7:'×21304',
  Bm:'×13421',Fmaj7:'××3210',Am7:'×02010'
};
function leftDigits(form,chord){
  const fingers=chordFingers[chord];
  if(fingers&&form.every((f,s)=>!Number.isFinite(f)||String(f)===acousticForms[chord][5-s]))
    return Array.from(fingers,Number).reverse();
  const frets=form.filter(n=>n>0);
  const base=Math.min(...frets);
  return form.map(f=>f>0?Math.min(4,f-base+1):0);
}
function handView(){
  return '<figure class="hand-view"><canvas id="players" width="1440" height="460" aria-label="Аппликатура на грифе и движение правой руки"></canvas>'+
    '<figcaption><output id="handState"></output><small>1–4 · пальцы от указательного к мизинцу. p · большой, i · указательный, m · средний, a · безымянный.</small></figcaption></figure>';
}
function showFingers(form,strings,mark='',chord='',capo=0,soloFinger=0){
  const canvas=$('players');
  if(!canvas)return;
  const ctx=canvas.getContext('2d'),left=leftDigits(form,chord);
  if(soloFinger)left[strings[0]]=soloFinger;
  const first=Math.max(1,Math.min(16,Math.max(0,...form.filter(Number.isFinite))-4));
  const targets=Array.from({length:4},(_,i)=>{
    const ss=left.flatMap((f,s)=>f===i+1?[s]:[]);
    if(!ss.length)return [72+i*51,172+(i===3?9:0),0];
    const same=[...new Set(left.filter((n,s)=>n&&form[s]===form[ss[0]]))].sort();
    const offset=(same.indexOf(i+1)-(same.length-1)/2)*17;
    return [73+(form[ss[0]]-first)*67+offset,48+21*ss[0],21*(ss.at(-1)-ss[0])];
  });
  const strum=['↓','↑','веер'].includes(mark);
  const state=strings.map(s=>(s+1)+'/'+form[s]).join(' · ');
  $('handState').textContent=[chord,mark,state?'Струна / лад  '+state:''].filter(Boolean).join('   ·   ');
  const before=canvas.points||targets,start=performance.now();
  cancelAnimationFrame(canvas.frame);
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dot=(x,y,r,fill)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()};
  const line=(x,y,X,Y,w,color)=>{
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
  };
  const text=(v,x,y,color,size=15)=>{
    ctx.fillStyle=color;ctx.font='600 '+size+'px system-ui';ctx.textAlign='center';ctx.fillText(v,x,y);
  };
  function digit(x,y,X,Y,bend,width){
    // Two phalanges and a curved fingertip. A dark rim separates adjacent fingers.
    const midX=(x+X)/2+bend,midY=(y+Y)/2;
    for(const [w,color,dx] of [[width+3,'#562e24',0],[width,'#d18b65',0],[width*.66,'#edb68d',-1]]){
      ctx.beginPath();ctx.moveTo(x+dx,y);
      ctx.bezierCurveTo(midX+dx,y,midX+dx,Y,X+dx,Y);
      ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
    }
  }
  function frame(now){
    const t=reduced?1:Math.min(1,(now-start)/180),mix=1-(1-t)**3;
    ctx.setTransform(2,0,0,2,0,0);ctx.lineCap='round';
    ctx.fillStyle='#132e27';ctx.fillRect(0,0,720,230);
    ctx.fillStyle='#583e32';ctx.fillRect(28,36,339,128);
    for(let i=0;i<6;i++){
      const x=30+i*67;
      line(x,36,x,164,i===0&&first===1?6:2,'#d1bf94');
      if(i<5)text(i+first,x+34,24,'#f3edda',16);
    }
    text(capo?'Капо '+capo:'Гриф',31,212,'#c7e2c5',13);
    dot(590,103,158,'#af7647');dot(590,103,109,'#6b3924');dot(590,103,104,'#dfbb7d');
    dot(590,103,98,'#3b2118');dot(590,103,90,'#161b18');
    for(let s=0;s<6;s++){
      const y=48+s*21,on=strings.includes(s),color=on?'#fbdf76':'#c6b59d';
      line(30,y,365,y,on?3:1+s*.33,color);
      line(445,y,720,y,on?3:1+s*.33,color);
      text(s+1,13,y+5,'#fff');
      if(form[s]===0)dot(31,y,6,on?'#fbdf76':'#91dbb2');
      if(!Number.isFinite(form[s]))text('×',43,y+5,'#ece8d9');
    }
    const slide=strum?(mark==='↑'?1-t:t)*116-60:0;
    ctx.save();ctx.translate(0,slide);
    line(744,48,670,77,105,'#cf8a60');dot(665,79,56,'#e1a47d');
    ctx.restore();
    const points=targets.map((point,i)=>point.map((v,j)=>before[i][j]+(v-before[i][j])*mix));
    canvas.points=points;
    const palm=points.reduce((sum,p)=>sum+p[0],0)/4;
    line(palm,252,palm,226,108,'#d89972');
    line(palm-55,222,palm+54,222,60,'#e3a980');
    points.forEach(([x,y,bar],i)=>{
      digit(palm-53+i*35,214,x,y+bar,6-i*4,20);
    });
    points.forEach(([x,y,bar],i)=>{
      const s=left.indexOf(i+1);
      if(s<0)return;
      line(x,y,x,y+bar,18,'#f4cba3');
      dot(x,y,10,strings.includes(s)?'#ff955f':'#a2e8b3');
      text(i+1,x,y+5,'#152c22',14);
    });
    const kick=Math.sin(Math.PI*t);
    const tips=[];
    for(let i=0;i<4;i++){
      const id='pima'[i];
      const s=strings.find(n=>i===0?n>=3:n===3-i);
      const on=!strum&&(mark.includes(id)||(!mark&&s!=null));
      const row=on&&strings.length===1?strings[0]:s??[4,2,1,0][i];
      const x=[517,554,571,590][i]+(on?kick*7:0);
      const y=(strum?89+(3-i)*10:48+row*21)+(on?kick*(i?-12:12):0)+slide;
      digit(646,[111,90,68,46][i]+slide,x,y,-13,i===0?24:19);
      tips.push([x,y,id,on]);
    }
    tips.forEach(([x,y,id,on])=>{
      dot(x,y,10,on?'#ff986e':'#f8e1c4');text(id,x,y+5,'#3d2520');
    });
    if(strum)text(mark,466,114,'#fff',mark==='веер'?18:34);
    if(mark==='×'||mark==='удар')text(mark,519,197,'#fff',22);
    if(t<1)canvas.frame=requestAnimationFrame(frame);
  }
  frame(start);
}
