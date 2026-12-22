'use strict';

function describeStaffStep(step) {
  if (step === -1) return 'Под 1-й линией';
  if (step === 9) return 'Над 5-й линией';
  if (step >= 0 && step <= 8) {
    const n = Math.floor(step / 2) + 1;
    return step % 2 ? 'Между ' + n + '-й и ' + (n + 1) + '-й линиями' : n + '-я линия';
  }
  const distance = step < 0 ? -step : step - 8;
  const n = Math.floor(distance / 2);
  const position = distance % 2 ? (step < 0 ? 'Под ' : 'Над ') + n + '-й добавочной' : n + '-я добавочная';
  return position + (step < 0 ? ' снизу' : ' сверху');
}

function setupClefMap() {
  const panel = byId('clef-map');
  const scroll = byId('map-scroll');
  const canvas = byId('map-staves');
  const ctx = canvas.getContext('2d');
  const clefs = byId('map-clefs').getContext('2d');
  const octaveNames = ['Субконтроктава','Контроктава','Большая','Малая','Первая','Вторая','Третья','Четвёртая','Пятая'];
  const flats = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
  const staves = [['treble',105],['bass',323]];
  const octaves = byId('map-octave');
  const keys = makeKeyboard(byId('map-keys'),21,108,52,midi=>choose(midi,true));
  const width = canvas.width / 2;
  const height = canvas.height / 2;
  const unit = width / 52;
  const positions = new Map();
  let selected = 60;
  const zoom = byId('map-zoom');
  function setOverview(enabled) {
    panel.classList.toggle('map-overview',enabled);
    zoom.textContent = enabled ? 'Крупнее' : 'Обзор · 88 клавиш';
  }
  setOverview(matchMedia('(min-width:1120px)').matches);

  // Half a white key separates a black key from the neighbouring white centres.
  // Both staves and the piano use this same horizontal coordinate system.
  let whites = 0;
  for (const [midi,key] of keys) {
    const black = key.classList.contains('black-key');
    const x = (whites + (black ? 0 : .5)) * unit;
    positions.set(midi,{x,black,octave:Math.floor(midi / 12) - 1});
    if (!black) whites++;
  }
  octaveNames.forEach((name,i)=>{
    const start = i === 0 ? 21 : (i+1)*12;
    octaves.add(new Option(name+' · '+(i===0 ? 'A0' : 'C'+i),start));
  });
  ctx.scale(2,2);
  clefs.scale(2,2);
  clefs.strokeStyle = clefs.fillStyle = '#182820';
  for (const [clef,top] of staves) drawStaff(clefs,77,top,clef);

  function draw() {
    ctx.clearRect(0,0,width,height);
    const names = byId('map-sign').value === 'sharp' ? keyboard : flats;
    for (const [midi,note] of positions) {
      note.pitch = names[midi%12];
      note.name = spelled(note.pitch)+note.octave;
      if (note.pitch === 'C') {
        ctx.fillStyle = '#e9efe5';
        ctx.fillRect(note.x-unit/2,0,unit,height);
      }
      const upper = locationOnStaff(note,staves[0][1],'treble');
      ctx.setLineDash([3,5]);
      ctx.strokeStyle = note.black ? '#e5dace' : '#cdd9ce';
      line(ctx,note.x,upper.y,note.x,height,1.35);
      ctx.setLineDash([]);
    }
    for (const [clef,top] of staves) {
      ctx.strokeStyle = '#43554b';
      for (let i=0;i<5;i++) line(ctx,0,top+i*10,width,top+i*10,1.15);
      for (const note of positions.values()) {
        const {step,y} = locationOnStaff(note,top,clef);
        ctx.strokeStyle = '#76867a';
        for (let s=-2;s>=step;s-=2) line(ctx,note.x-10,top+40-s*5,note.x+10,top+40-s*5);
        for (let s=10;s<=step;s+=2) line(ctx,note.x-10,top+40-s*5,note.x+10,top+40-s*5);
        ctx.fillStyle = note.black ? '#97511e' : '#182820';
        if (note.black) drawAccidental(ctx,note.pitch.slice(1),note.x-14,y);
        drawHead(ctx,note.x,y,false);
      }
    }
    for (const [midi,key] of keys) {
      const note = positions.get(midi);
      const label = pitchName(note.pitch);
      const name = document.createElement('span');
      name.textContent = label;
      key.replaceChildren(name,note.name);
      key.classList.toggle('map-c',note.pitch==='C');
      key.title = label+' · '+note.name;
      key.setAttribute('aria-label',key.title);
    }
  }

  function reveal(center) {
    const x = positions.get(selected).x / width * canvas.clientWidth;
    const edge = unit / width * canvas.clientWidth / 2;
    if (center || x-edge < scroll.scrollLeft || x+edge > scroll.scrollLeft+scroll.clientWidth)
      scroll.scrollLeft = x - scroll.clientWidth / 2;
  }
  function choose(midi,sound=false,center=false) {
    const note = positions.get(midi);
    if (!note) return;
    selected = midi;
    const key = keys.get(midi);
    for (const [n,button] of keys) {
      button.setAttribute('aria-pressed',String(midi===n));
      button.tabIndex = midi===n ? 0 : -1;
    }
    panel.style.setProperty('--map-x',100*note.x/width+'%');
    for (const [clef,top] of staves) {
      const {step,y} = locationOnStaff(note,top,clef);
      panel.style.setProperty('--map-'+clef,100*y/height+'%');
      byId('map-'+clef).textContent = describeStaffStep(step);
    }
    byId('map-note').textContent = key.title;
    const octave = octaveNames[note.octave]+(note.octave>1 ? ' октава' : '');
    byId('map-name').textContent = octave+' · клавиша '+(midi-20);
    byId('map-prev').disabled = midi===21;
    byId('map-next').disabled = midi===108;
    octaves.selectedIndex = note.octave;
    reveal(center);
    if (sound) withSound((t,out)=>tone(midi,t,.85,out),false);
  }

  canvas.addEventListener('click',event=>{
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX-rect.left)*width/rect.width;
    let nearest = 21;
    for (const [midi,note] of positions) {
      if (Math.abs(note.x-x)<Math.abs(positions.get(nearest).x-x)) nearest=midi;
    }
    choose(nearest,true);
  });
  scroll.addEventListener('focusin',event=>{
    const midi = Number(event.target.dataset.midi);
    if (positions.has(midi) && selected!==midi) choose(midi);
  });
  scroll.addEventListener('keydown',event=>{
    if(event.target!==scroll) return;
    const destination = {ArrowLeft:selected-1, ArrowRight:selected+1, Home:21, End:108, Enter:selected, ' ':selected};
    if (!Object.hasOwn(destination,event.key)) return;
    event.preventDefault();
    choose(destination[event.key],true);
  });
  byId('map-prev').onclick = ()=>choose(selected-1,true);
  byId('map-next').onclick = ()=>choose(selected+1,true);
  byId('map-c4').onclick = ()=>choose(60,true,true);
  octaves.onchange = ()=>choose(Number(octaves.value),true,true);
  byId('map-sign').onchange = ()=>{draw();choose(selected);};
  zoom.onclick = ()=>{
    setOverview(!panel.classList.contains('map-overview'));
    reveal(true);
  };
  byId('map-print').onclick = ()=>{
    document.body.classList.add('print-map');
    window.print();
  };
  window.addEventListener('afterprint',()=>{
    document.body.classList.remove('print-map');
    reveal(true);
  });
  new ResizeObserver(()=>reveal(true)).observe(scroll);
  draw();
  choose(selected);
  return midi=>choose(midi);
}
