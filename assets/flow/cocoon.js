(()=>{
// 常世 006「繭」(tokoyo/works.js) と公式トップの点群。
const {sin,cos}=Math, PI=Math.PI, TAU=2*PI;
const mayu = { slug: '006_mayu', name: '繭', grid: true, ink: 0.22, trail: 0.84, n: 40000, loop: 2,
    f: (i, t,
        j = i % 64, p = (i / 64 | 0) / 625,
        a = p * TAU, c = (j * .618034 % 1) * PI, h = j * 2.39996 + t * .5,
        R = 132 + 7 * sin(t * 2 + j),
        x = cos(a), y = sin(a) * cos(c), z = sin(a) * sin(c),
        Q = [200 + R * (x * cos(h) + z * sin(h)),
               200 + R * y * .98 + R * (z * cos(h) - x * sin(h)) * .12],
        Dx = 200 + 73 * sin(t + 0.92) + 22 * sin(t * 2 + 1.56),
        Dy = 200 + 42 * cos(t + 1.2) + 16 * sin(t * 3 + 0.92)
       ) => [Dx + (Q[0] - 200) * .68, Dy + (Q[1] - 200) * .68] };

const root = document.documentElement;
const $ = (s, c = document) => c.querySelector(s);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
let reduced = reduceQuery.matches;
const still = () => reduced || document.body.classList.contains('motion-off');

function initField(shared = { dotX: -1, dotY: -1 }) {
  const cv = $('#official-fluid');
  const hero = $('#fluid-hero');
  if (!cv || !hero || !cv.getContext || !hero.classList.contains('kurage-hero')) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  let W = 0, H = 0, D = 1, n = 0, small = false, heroTop = 0, heroLeft = 0;
  let x0, y0, ox, oy, vx, vy, sv, order, bStart, mv, ci;
  const BUCKETS = 6;
  const ptr = { x: -9999, y: -9999, on: false };
  let raf = 0, visible = true, clock = 0, last = 0, born = 0;
  // Project the 64 original circles analytically. Keep an unchanging backing
  // store between resizes, and blend their strokes at fractional coordinates.
  const artHost=document.createElement('div'),silk=document.createElement('canvas');
  artHost.style.cssText='position:absolute;pointer-events:none;overflow:hidden;mix-blend-mode:screen';
  artHost.appendChild(silk);cv.parentElement.appendChild(artHost);
  const ink=silk.getContext('2d',{alpha:false});
  if (!ink) { artHost.remove(); return; }
  let sx,sy,cx,cy,scale,driftX,driftY,dd,offsetX=0,offsetY=0,prevTime=null;
  const phase=t=>2.72+(t-9)*TAU/15; // one full cycle every 30 s
  const touch = document.createElement('button');
  touch.type = 'button';
  touch.className = 'silk-touch';
  touch.setAttribute('aria-label', root.lang === 'en'
    ? 'Tap the cocoon for ripples. Drag or use the arrow keys to rotate.'
    : '繭をタップすると波紋が広がります。ドラッグか矢印キーで回せます。');
  hero.insertBefore(touch, hero.querySelector('.hero-bottom'));
  const N=192, cosine=Float64Array.from({length:N},(_,i)=>cos(i*TAU/N)),sine=Float64Array.from(cosine,(_,i)=>sin(i*TAU/N));
  let down = null, ring = null, centerU = 0, centerV = 0;
  let yaw = 0, pitch = 0, wy = 0, wp = 0;

  // Pause ambient motion and inertia, but allow a single user-controlled frame.
  function manualFrame() {
    if (!still()) return;
    prevTime = null;
    paint(clock + 9);
  }
  function ripple(x=0, y=0) {
    const d = Math.max(1, Math.hypot(x,y)/84);
    ring = {x:x/d, y:y/d, age:still() ? .48 : 0};
    manualFrame();
  }
  function cancel() {
    down = null;
    wy = wp = 0;
  }
  touch.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0 || down) return;
    touch.setPointerCapture(e.pointerId);
    wy = wp = 0;
    down = {id:e.pointerId, x:e.clientX, y:e.clientY, time:e.timeStamp,
      yaw, pitch, drag:false, finger:e.pointerType === 'touch'};
  });
  function track(e) {
    if (!down || down.id !== e.pointerId) return;
    const dx = e.clientX-down.x, dy = e.clientY-down.y;
    if (!down.drag) {
      if (Math.hypot(dx,dy) < (down.finger ? 8 : 4)) return;
      // Let the browser handle vertical swipes and zoom.
      if (down.finger && Math.abs(dy) > Math.abs(dx)) return cancel();
      down.drag = true;
      if (still()) ring = null;
    }
    const y = down.yaw + dx/(scale*64), p = down.pitch - dy/(scale*77);
    const dt = Math.max(.016,(e.timeStamp-down.time)/1000);
    if (!still() && Math.hypot(y-yaw,p-pitch)*scale*64 > 0.1) {
      wy = clamp((y-yaw)/dt, -3.5, 3.5);
      wp = clamp((p-pitch)/dt, -2.6, 2.6);
      down.time = e.timeStamp;
    }
    yaw = y;
    pitch = p;
    manualFrame();
  }
  touch.addEventListener('pointermove', track);
  touch.addEventListener('pointerup', e => {
    track(e);
    if (!down || down.id !== e.pointerId) return;
    const end = down;
    down = null;
    if (end.drag) {
      const loss = Math.exp(-Math.max(0,e.timeStamp-end.time-70)/55);
      wy *= loss;
      wp *= loss;
      return;
    }
    const rect = hero.getBoundingClientRect();
    ripple((e.clientX-rect.left-centerU)/scale, (e.clientY-rect.top-centerV)/scale);
  });
  for (const name of ['pointercancel','lostpointercapture']) {
    touch.addEventListener(name, e => { if (down?.id === e.pointerId) cancel(); });
  }
  addEventListener('blur', cancel);
  addEventListener('scroll', () => { if (down) cancel(); }, {passive:true});
  touch.addEventListener('click', e => { if (e.detail === 0 && !e.pointerType) ripple(); });
  touch.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const dir = ['ArrowLeft','ArrowDown'].includes(e.key) ? -1 : 1;
    const horizontal = ['ArrowLeft','ArrowRight'].includes(e.key);
    if (still()) {
      ring = null;
      if (horizontal) yaw += dir*.55;
      else pitch += dir*.55;
      manualFrame();
    } else if (horizontal) wy = dir*2.4;
    else wp = dir*2.4;
  });
  function animate(dt) {
    if (!dt || still()) return;
    if (ring && (ring.age += dt) >= 2.32) ring = null;
    if (down) return;
    const loss = Math.exp(-dt/1.05);
    yaw += wy*1.05*(1-loss);
    pitch += wp*1.05*(1-loss);
    wy *= loss;
    wp *= loss;
  }
  function rotation(j,time,x1,y1,x2,y2){
    const tilt=(j*.618034%1)*PI,h=j*2.39996+time*.5;
    const radius=(132+7*sin(time*2+j))*.68;
    const z1=-sin(h)*radius,z2=sin(tilt)*cos(h)*radius;
    const spin=(x,y,z)=>{
      const a=x*cos(yaw)+z*sin(yaw),b=z*cos(yaw)-x*sin(yaw),v=(y-.12*z)/.98;
      return [a,.98*(v*cos(pitch)-b*sin(pitch))+.12*(v*sin(pitch)+b*cos(pitch))];
    };
    return [...spin(x1,y1,z1),...spin(x2,y2,z2)];
  }
  function drawLine(j,time,x1,y1,x2,y2,px,py,factor){
    if(Math.abs(yaw)+Math.abs(pitch)>.0001)[x1,y1,x2,y2]=rotation(j,time,x1,y1,x2,y2);
    ink.beginPath();
    if(!ring){
      ink.setTransform(x1*factor,y1*factor,x2*factor,y2*factor,px,py);
      ink.arc(0,0,1,0,TAU);ink.closePath();ink.resetTransform();ink.stroke();return;
    }
    const hx=ring.x,hy=ring.y;
    const age=ring.age,waveR=age*106,amp=Math.min(1,age/.16)*Math.min(1,(2.32-age)/.7);
    ink.setTransform(factor,0,0,factor,px,py);
    for(let i=0;i<N;i++){
      let x=x1*cosine[i]+x2*sine[i],y=y1*cosine[i]+y2*sine[i];
      const dx=x-hx,dy=y-hy,d=Math.sqrt(dx*dx+dy*dy+.01);
      const v=(d-waveR)/14;
      if(v>-4&&v<4){
        const f=amp*Math.exp(-v*v*.47)*Math.cos(v*1.55)*10.5/(d+6);
        x+=dx*f;y+=dy*f;
      }
      const l=x*x+y*y;
      if(l>97*97){const s=(97+3*Math.tanh((Math.sqrt(l)-97)/3))/Math.sqrt(l);x*=s;y*=s;}
      if(i===0)ink.moveTo(x,y);else ink.lineTo(x,y);
    }
    ink.closePath();ink.resetTransform();ink.stroke();
  }

  // A wave is visible only within the silk and fades as it reaches the rim.
  function glint(px,py,unit,opacity){
    if(!ring)return;
    const r=ring.age*106;
    ink.save();ink.translate(px,py);ink.scale(unit,unit);
    ink.beginPath();ink.arc(0,0,92,0,TAU);ink.clip();
    for(const delta of [0,19,36]){
      const v=r-delta;if(v<1)continue;
      const a=Math.min(1,v/14)*clamp((200-v)/106,0,1)*Math.pow(opacity,.46)*(delta===0 ? .82 : delta===19 ? .52 : .29);
      const fill=ink.createRadialGradient(ring.x,ring.y,0,ring.x,ring.y,93);
      for(const [stop,alpha] of [[0,a],[.7,a],[1,0]])fill.addColorStop(stop,'rgba(190,221,255,'+alpha+')');
      ink.strokeStyle=fill;
      ink.beginPath();ink.arc(ring.x,ring.y,v,0,TAU);
      ink.lineWidth=1.55;ink.stroke();
      ink.globalAlpha=.22;ink.lineWidth=5;ink.stroke();ink.globalAlpha=1;
    }
    ink.restore();
  }

  function place(){
    const r=hero.getBoundingClientRect(),mobile=W<=760;
    const top=mobile?hero.querySelector('.actions').getBoundingClientRect().bottom-r.top:0,low=hero.querySelector('.hero-bottom').getBoundingClientRect().top-r.top;
    const size=Math.max(1,Math.min(mobile?W*.68:W*.319,(low-top)/1.24,535));
    cx=mobile?W*.5:W*.5+Math.min(W,1500)*.269;
    cy=(low+top)/2;scale=size/190;
    driftX=size*.00165;driftY=size*.0013;
    sx=Math.max(0,Math.floor(cx-.715*size));sy=Math.max(0,Math.floor(cy-.618*size));
    const w=Math.min(Math.ceil(1.43*size+1),Math.floor(W-sx)),h=Math.ceil(size*1.236+1);
    Object.assign(artHost.style,{left:sx+'px',top:sy+'px',width:w+'px',height:h+'px'});
    Object.assign(touch.style,{left:(cx-size*.665)+'px',top:(cy-size*.605)+'px',width:size*1.33+'px',height:size*1.21+'px'});
    dd=2;
    silk.width=w*dd;silk.height=h*dd;
    prevTime=null;offsetX=offsetY=0;
  }
  function paint(t){
    const dt=prevTime==null?0:Math.min(.08,Math.max(0,t-prevTime));
    if(dt===0&&prevTime!=null)return;
    const first=prevTime==null;
    prevTime=t;
    const time=phase(t);
    const mx=cx+(73*Math.sin(time+.92)+22*Math.sin(2*time+1.56))*driftX;
    const my=cy+(42*Math.cos(time+1.2)+16*Math.sin(3*time+.92))*driftY;
    animate(dt);
    const dx=ptr.x-mx,dy=ptr.y-my;
    const pull=!down&&ptr.on&&!still()?Math.max(0,1-Math.hypot(dx,dy)/(scale*150)):0;
    const k=1-Math.exp(-dt/.145);
    offsetX+=(-dx*.16*pull-offsetX)*k;offsetY+=(-dy*.16*pull-offsetY)*k;
    centerU=mx+offsetX;centerV=my+offsetY;
    ink.resetTransform();
    const opacity=first?1:1-Math.exp(-dt/.128);
    ink.globalCompositeOperation='source-over';
    ink.fillStyle='rgba(0,0,0,'+opacity+')';ink.fillRect(0,0,silk.width,silk.height);
    ink.globalCompositeOperation='lighter';
    ink.strokeStyle='rgba(237,241,252,'+((W<=760 ? .64 : .59)*opacity)+')';
    ink.lineWidth=dd*Math.max(.59,Math.min(1.03,scale*.52));
    const factor=dd*scale,px=(mx+offsetX-sx)*dd,py=(my+offsetY-sy)*dd;
    for(let j=0;j<64;j++){
      const a=mayu.f(j,time,j,0),b=mayu.f(j,time,j,.25),c=mayu.f(j,time,j,.5);
      const ox=(a[0]+c[0])*.5,oy=(a[1]+c[1])*.5;
      drawLine(j,time,a[0]-ox,a[1]-oy,b[0]-ox,b[1]-oy,px,py,factor);
    }
    glint(px,py,factor,opacity);
    ink.globalCompositeOperation='source-over';
  }
  const build = () => {
    const r = cv.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height); heroTop = r.top + scrollY; heroLeft = r.left;
    small = W < 700; place();
    D = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    ctx.setTransform(D,0,0,D,0,0);
    const mobile=W<=760;
    const h=mobile?scale*260:H;
    let seed=631;
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<W*H/570;i++){
      const x=rnd()*W,y=rnd()*H,r=.2+Math.pow(rnd(),6)*.95;
      ctx.fillStyle='rgba(231,237,250,'+((mobile?y/H:x/W)*rnd()*.5)+')';
      ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()
    }
    ctx.translate(0,cy);
    const light=ctx.createLinearGradient(0,0,W,0);
    light.addColorStop(0,'#a0a6b6');light.addColorStop(.3,'#6c7380');light.addColorStop(.54,'#cbd1de');light.addColorStop(.8,'#8992a4');light.addColorStop(1,'#d6dae2');
    const p=mobile?.42:.58;
    function strand(k){
      ctx.beginPath();
      ctx.moveTo(-.03*W,h*(.24+.28*k));
      ctx.bezierCurveTo(W*.20,h*(.19+.53*k),W*(p-.13),h*(.72-.56*k),W*p,h*(.23-.05*k));
      ctx.bezierCurveTo(W*(p+.13),h*(-.26+.46*k),W*.86,h*(.26-.2*k),1.03*W,h*(-.33+.35*k));
      ctx.stroke();
    }
    ctx.strokeStyle=light;
    for(let j=0;j<88;j++){
      ctx.lineWidth=j%13===0?.86:.52;
      ctx.globalAlpha=.035+.095*(.5+.5*cos(j/9));strand(j/88)
    }
    ctx.strokeStyle='#fa3041';ctx.globalAlpha=.8;ctx.lineWidth=.95;
    ctx.beginPath();ctx.moveTo(-.1*W,(mobile?.33:.43)*h);
    ctx.bezierCurveTo(.20*W,(mobile?.22:.29)*h,(p-.16)*W,.58*h,p*W,.165*h);
    ctx.bezierCurveTo((p+.16)*W,-.31*h,.88*W,.28*h,1.05*W,-.29*h);ctx.stroke();
    ctx.globalAlpha=1;
    ctx.fillStyle='#ff3849';ctx.beginPath();ctx.arc(p*W,h*.165,mobile?2.1:2.9,0,TAU);ctx.fill();
  };
  const draw = t => paint(t);
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(now - (last || now), 60) / 1000;
    last = now; clock += dt;
    draw(clock + 9);
  };
  const sync = () => {
    cancelAnimationFrame(raf);
    last = 0;
    if (!visible || document.hidden || still()) {
      cancel();
      ptr.on = false;
      if (still()) {
        ring = null;
        prevTime = null;
        draw(clock + 9);
      }
      return;
    }
    raf = requestAnimationFrame(tick);
  };
  function resize() {
    cancel();
    build();
    draw(clock + 9);
    sync();
  }
  born = performance.now();
  resize();
  hero.classList.add('mayu-ready');
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);
  const observer = new ResizeObserver(() => {
    if (W !== cv.clientWidth || H !== cv.clientHeight) resize();
  });
  observer.observe(hero);
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    ptr.x = e.clientX - heroLeft;
    ptr.y = e.clientY - (heroTop - scrollY);
    ptr.on = ptr.y > -40 && ptr.y < H + 40;
  }, {passive:true});
  document.addEventListener('pointerout', e => { if (!e.relatedTarget) ptr.on = false; });
  document.addEventListener('visibilitychange', sync);
  const motionChanged = () => {
    ring = null;
    reduced = reduceQuery.matches;
    sync();
  };
  document.addEventListener('chiero:motionchange', motionChanged);
  reduceQuery.addEventListener('change', motionChanged);
}

initField();})();
