/* ================================================================
   SPATIAL LAYER, dependency-free 3D. Every effect maps to:
   GLOBAL · DESTINATION · JOURNEY · INTELLIGENCE · EVIDENCE · TRUST
   ================================================================ */
(function(){
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MOBILE=innerWidth<820;

/* ---------- 1+2+3+11: the living world (canvas 3D dot globe) ---------- */
const cv=document.getElementById('globeCanvas');
if(cv&&cv.getContext){
  const ctx=cv.getContext('2d');
  const DPR=Math.min(devicePixelRatio||1,2);
  let W,H,R,cx,cy;
  function size(){const r=cv.parentElement.getBoundingClientRect();
    W=cv.width=r.width*DPR;H=cv.height=r.height*DPR;
    cv.style.width=r.width+'px';cv.style.height=r.height+'px';
    R=Math.min(W,H)*.365;cx=W/2;cy=H*.55;}
  addEventListener('resize',size);size();

  /* stylized landmass, 10° grid, 80N→70S */
  const MASK=['000000000000111100000000000000000000','000000111111111110001111111111111111',
    '011111111111000010011111111111111110','000001111111000000111111111111111111',
    '000000111111000001111111111111100000','000000111110000001111111111111110000',
    '000000011100000111111111111111000000','000000001100000111111110011111000000',
    '000000000111000011111100001111100000','000000001111000011111000001111100000',
    '000000001111000001111000000111110000','000000001110000001110000000111110000',
    '000000001100000001100000000011100010','000000001100000000000000000000000010',
    '000000001000000000000000000000000000','000000000000000000000000000000000000'];
  const ll=(la,lo)=>{la*=Math.PI/180;lo*=Math.PI/180;
    return{x:Math.cos(la)*Math.cos(lo),y:Math.sin(la),z:Math.cos(la)*Math.sin(lo)};};
  const dots=[];
  MASK.forEach((row,ri)=>{const lat=80-ri*10;
    for(let ci=0;ci<36;ci++){if(row[ci]!=='1')continue;const lon=-180+ci*10;
      for(let k=0;k<(MOBILE?2:3);k++)dots.push(ll(lat+(Math.random()-.5)*9,lon+(Math.random()-.5)*9));}});
  const CITY=[['United Kingdom',51.5,-.12],['France',48.86,2.35],['United States',40.71,-74],
    ['Canada',43.65,-79.38],['Australia',-33.87,151.2],['Japan',35.68,139.69],['Singapore',1.35,103.82],
    ['Türkiye',41,28.98],['Germany',52.52,13.4],['Italy',41.9,12.5],['UAE',25.2,55.27],['New Zealand',-36.85,174.76]];
  const cities=CITY.map(([name,la,lo])=>({name,la,lo,idx:DESTS.findIndex(d=>d.c===name),v:ll(la,lo)}));
  const arcs=['United Kingdom','France','Japan','United States','Singapore']
    .map(n=>cities.find(c=>c.name===n)).filter(Boolean);
  const dubai=cities.find(c=>c.name==='UAE');

  let ry=-1.15,rx=.42,zoom=1,tZoom=1,tRy=null,tRx=null,dragging=false,lx=0,ly=0,hover=null,running=true,t0=performance.now();
  const rot=p=>{const c1=Math.cos(ry),s1=Math.sin(ry);
    const x=p.x*c1+p.z*s1,z=-p.x*s1+p.z*c1;
    const c2=Math.cos(rx),s2=Math.sin(rx);
    return{x,y:p.y*c2-z*s2,z:p.y*s2+z*c2};};
  const proj=p=>{const q=rot(p);return{X:cx+q.x*R*zoom,Y:cy-q.y*R*zoom,z:q.z};};
  const slerpArc=(a,b,t)=>{const lift=1+.22*Math.sin(Math.PI*t);
    const p={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t};
    const m=Math.hypot(p.x,p.y,p.z)||1;return{x:p.x/m*lift,y:p.y/m*lift,z:p.z/m*lift};};

  const gcard=document.getElementById('gcard');
  function draw(now){
    if(!running)return;
    const dt=now-t0;t0=now;
    if(!dragging&&!RM&&tRy===null)ry-=.00028*dt;
    if(tRy!==null){ry+=(tRy-ry)*.08;rx+=(tRx-rx)*.08;}
    zoom+=(tZoom-zoom)*.07;
    ctx.clearRect(0,0,W,H);
    /* atmosphere */
    let g=ctx.createRadialGradient(cx,cy,R*zoom*.6,cx,cy,R*zoom*1.45);
    g.addColorStop(0,'rgba(99,91,255,.14)');g.addColorStop(.72,'rgba(43,179,236,.09)');g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R*zoom*1.45,0,7);ctx.fill();
    /* sphere body */
    g=ctx.createRadialGradient(cx-R*zoom*.35,cy-R*zoom*.4,R*zoom*.1,cx,cy,R*zoom);
    g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(222,229,252,.95)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R*zoom,0,7);ctx.fill();
    /* rim */
    ctx.strokeStyle='rgba(91,83,245,.32)';ctx.lineWidth=1.2*DPR;
    ctx.beginPath();ctx.arc(cx,cy,R*zoom,0,7);ctx.stroke();
    /* land dots */
    for(const d of dots){const q=rot(d);if(q.z<-.12)continue;
      const a=.16+.5*Math.max(0,q.z);
      ctx.fillStyle='rgba(70,80,160,'+a.toFixed(2)+')';
      ctx.beginPath();ctx.arc(cx+q.x*R*zoom,cy-q.y*R*zoom,(q.z>.4?1.5:1.1)*DPR,0,7);ctx.fill();}
    /* arcs + comets (journeys) */
    for(let i=0;i<arcs.length;i++){const c=arcs[i];
      ctx.beginPath();let started=false;
      for(let s=0;s<=32;s++){const p=proj(slerpArc(dubai.v,c.v,s/32));
        if(p.z<-.05){started=false;continue;}
        started?ctx.lineTo(p.X,p.Y):(ctx.moveTo(p.X,p.Y),started=true);}
      ctx.strokeStyle='rgba(0,163,141,.35)';ctx.lineWidth=1*DPR;ctx.stroke();
      if(!RM){const tt=((now/2600)+i*.2)%1;const p=proj(slerpArc(dubai.v,c.v,tt));
        if(p.z>-.05){ctx.fillStyle='#00A38D';ctx.beginPath();ctx.arc(p.X,p.Y,2.2*DPR,0,7);ctx.fill();}}}
    /* destination nodes */
    for(const c of cities){const p=proj(c.v);if(p.z<.02)continue;
      const hot=hover===c;
      const pulse=RM?0:(Math.sin(now/500+c.lo)+1)*.5;
      ctx.fillStyle=hot?'#E8920C':(c===dubai?'#0E93D6':'#F04E7C');
      ctx.beginPath();ctx.arc(p.X,p.Y,(hot?4.4:3)*DPR,0,7);ctx.fill();
      ctx.strokeStyle=hot?'rgba(232,146,12,.5)':'rgba(240,78,124,'+(0.16+pulse*.2)+')';
      ctx.lineWidth=1*DPR;ctx.beginPath();ctx.arc(p.X,p.Y,(6+pulse*4)*DPR,0,7);ctx.stroke();}
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  /* pause when unseen, performance is a feature */
  new IntersectionObserver(e=>{const on=e[0].isIntersecting&&!document.hidden;
    if(on&&!running){running=true;t0=performance.now();requestAnimationFrame(draw);}else running=on;},
    {threshold:.05}).observe(cv);
  document.addEventListener('visibilitychange',()=>{const on=!document.hidden;
    if(on&&!running){running=true;t0=performance.now();requestAnimationFrame(draw);}else if(!on)running=false;});

  /* interaction: drag to rotate, hover to reveal, click to travel */
  const pos=e=>{const r=cv.getBoundingClientRect();
    return{x:(e.clientX-r.left)*DPR,y:(e.clientY-r.top)*DPR};};
  cv.addEventListener('pointerdown',e=>{dragging=true;tRy=null;lx=e.clientX;ly=e.clientY;});
  addEventListener('pointerup',()=>dragging=false);
  cv.addEventListener('pointermove',e=>{
    if(dragging){ry+=(e.clientX-lx)*.005;rx=Math.max(-1.2,Math.min(1.2,rx+(e.clientY-ly)*.004));
      lx=e.clientX;ly=e.clientY;return;}
    const m=pos(e);let best=null,bd=18*DPR;
    for(const c of cities){const p=proj(c.v);if(p.z<.05)continue;
      const d=Math.hypot(p.X-m.x,p.Y-m.y);if(d<bd){bd=d;best=c;}}
    hover=best;cv.style.cursor=best?'pointer':'grab';
    if(best&&best.idx>=0){const p=proj(best.v);const d=DESTS[best.idx];
      gcard.innerHTML='<b>'+d.f+' '+d.c+'</b><div class="gc-t"><span>'+d.visa.replace(' required','')+'</span><span>Business</span><span>Student</span><span>Work</span></div><div class="gc-go">Explore →</div>';
      const left=Math.min(cv.parentElement.clientWidth-246,Math.max(8,p.X/DPR+18));
      gcard.style.left=left+'px';gcard.style.top=Math.max(8,p.Y/DPR-30)+'px';
      gcard.classList.add('on');
    } else gcard.classList.remove('on');
  });
  cv.addEventListener('pointerleave',()=>{hover=null;gcard.classList.remove('on');});
  cv.addEventListener('click',()=>{
    if(!hover||hover.idx<0)return;
    const c=hover,veil=document.getElementById('zoomveil');
    /* cinematic: world → destination (center the city, breathe in, then arrive) */
    tRy=c.lo*Math.PI/180-Math.PI/2;tRx=c.la*Math.PI/180*.85;tZoom=RM?1:1.75;
    gcard.classList.remove('on');
    setTimeout(()=>veil.classList.add('on'),RM?0:450);
    setTimeout(()=>{openDest(c.idx);
      setTimeout(()=>{veil.classList.remove('on');tZoom=1;tRy=null;tRx=null;},700);},RM?60:950);
  });
}

/* ---------- 9: tactile country cards (tilt + scene parallax) ---------- */
if(!RM&&matchMedia('(hover:hover)').matches){
  const grid=document.getElementById('destGrid');
  grid?.addEventListener('pointermove',e=>{
    const card=e.target.closest('.dcard');if(!card)return;
    const r=card.getBoundingClientRect();
    const px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
    card.style.transform='perspective(700px) rotateY('+(px*7)+'deg) rotateX('+(-py*6)+'deg) translateY(-4px)';
    const sc=card.querySelector('.dscene');if(sc)sc.style.transform='translate('+(px*-8)+'px,'+(py*-6)+'px) scale(1.06)';
  });
  grid?.addEventListener('pointerout',e=>{
    const card=e.target.closest('.dcard');if(!card)return;
    card.style.transform='';const sc=card.querySelector('.dscene');if(sc)sc.style.transform='';
  });
}

/* ---------- 5: the evidence universe (hover = show why) ---------- */
(function(){
  const eg=document.getElementById('egraph');
  if(!eg||!window.__EG)return;
  let info=document.getElementById('einfo');
  if(!info){info=document.createElement('div');info.id='einfo';info.className='einfo';eg.appendChild(info);}
  const {N,E}=window.__EG;
  const svg=eg.querySelector('svg');
  const nodes=[...eg.querySelectorAll('.enode')],edges=[...eg.querySelectorAll('.eedge')];
  function focus(i){
    nodes.forEach(n=>{const on=+n.dataset.i===i||E.some(([a,b])=>(a===i&&+n.dataset.i===b)||(b===i&&+n.dataset.i===a));
      n.style.opacity=on?'1':'.25';n.style.filter=+n.dataset.i===i?'drop-shadow(0 0 8px rgba(0,194,168,.9))':'';});
    edges.forEach(ed=>{const on=+ed.dataset.a===i||+ed.dataset.b===i;
      ed.style.opacity=on?'1':'.12';ed.setAttribute('stroke-width',on?'2.4':'1.4');});
    info.innerHTML='<span style="color:var(--teal)">●</span> '+N[i][0]+', traced to its official source · tap the story node to reset';
    info.classList.add('on');
  }
  function clear(){nodes.forEach(n=>{n.style.opacity='';n.style.filter='';});
    edges.forEach(ed=>{ed.style.opacity='';ed.setAttribute('stroke-width','1.4');});info.classList.remove('on');}
  nodes.forEach(n=>{n.addEventListener('pointerenter',()=>focus(+n.dataset.i));
    n.addEventListener('click',e=>{e.stopPropagation();+n.dataset.i===11?clear():focus(+n.dataset.i);});});
  eg.addEventListener('pointerleave',clear);
  if(!RM&&matchMedia('(hover:hover)').matches){
    eg.addEventListener('pointermove',e=>{const r=eg.getBoundingClientRect();
      const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
      eg.style.transform='perspective(1100px) rotateY('+(px*3.4)+'deg) rotateX('+(-py*2.6)+'deg)';});
    eg.addEventListener('pointerleave',()=>eg.style.transform='');
  }
})();

/* ---------- 6: Journiq, a calm intelligence, not a robot ---------- */
(function(){
  const c=document.getElementById('orbCanvas');if(!c)return;
  const x=c.getContext('2d');const S=64*Math.min(devicePixelRatio||1,2);
  c.width=S;c.height=S;
  const P=Array.from({length:26},(_,i)=>({a:Math.random()*7,r:.55+Math.random()*.45,s:.0006+Math.random()*.0012,o:.4+Math.random()*.6}));
  window.orbState='idle';let run=true;
  function frame(t){
    if(!run)return;
    x.clearRect(0,0,S,S);
    const st=window.orbState;
    const base=S*.30, breathe=RM?0:Math.sin(t/1200)*S*.03;
    const R2=st==='think'?base*.55:st==='answer'?base*1.15:base+breathe;
    const g=x.createRadialGradient(S/2,S/2,1,S/2,S/2,S*.5);
    g.addColorStop(0,'rgba(126,242,212,.5)');g.addColorStop(1,'rgba(99,91,255,0)');
    x.fillStyle=g;x.beginPath();x.arc(S/2,S/2,S*.5,0,7);x.fill();
    for(const p of P){p.a+=RM?0:p.s*16;
      const rr=R2*p.r;
      const px=S/2+Math.cos(p.a)*rr,py=S/2+Math.sin(p.a*1.3)*rr*.8;
      x.fillStyle='rgba(158,232,255,'+p.o+')';
      x.beginPath();x.arc(px,py,S*.02,0,7);x.fill();
      if(st==='answer'){x.strokeStyle='rgba(0,194,168,.14)';x.lineWidth=1;
        x.beginPath();x.moveTo(S/2,S/2);x.lineTo(px,py);x.stroke();}}
    x.fillStyle='#7EF2D4';x.beginPath();x.arc(S/2,S/2,S*.045,0,7);x.fill();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  new IntersectionObserver(e=>{const on=e[0].isIntersecting;
    if(on&&!run){run=true;requestAnimationFrame(frame);}else run=on;},{threshold:.1}).observe(c);
})();

/* ---------- 4: the journey becomes spatial as you travel it ---------- */
(function(){
  const sec=document.getElementById('how');if(!sec||RM)return;
  const steps=[...sec.querySelectorAll('.jstep')];
  let ticking=false;
  function upd(){ticking=false;
    const r=sec.getBoundingClientRect();
    const p=Math.min(1,Math.max(0,(innerHeight*.72-r.top)/(r.height+innerHeight*.25)));
    const active=Math.min(steps.length-1,Math.floor(p*steps.length));
    steps.forEach((st,i)=>{st.classList.toggle('jnow',i===active);
      st.classList.toggle('jfar',Math.abs(i-active)>1);});}
  addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(upd);}},{passive:true});
  upd();
})();

/* ---------- 10: the world converges into one journey (caption injection removed) ---------- */
(function(){
  const fin=document.querySelector('.final');if(!fin)return;
  const c=document.createElement('canvas');
  c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.8';
  fin.prepend(c);
  const x=c.getContext('2d');let W2,H2,pts,t0=null,run=false,done=false;
  function size(){const r=fin.getBoundingClientRect();W2=c.width=r.width;H2=c.height=r.height;
    pts=Array.from({length:MOBILE?40:80},()=>({x:Math.random()*W2,y:Math.random()*H2*.8,
      dx:0,dy:0,d:Math.random()}));}
  addEventListener('resize',size);size();
  function frame(now){
    if(!run)return;
    if(!t0)t0=now;
    const p=RM?1:Math.min(1,(now-t0)/2400);
    const ease=1-Math.pow(1-p,3);
    x.clearRect(0,0,W2,H2);
    const tx=W2/2,ty=H2*.42;
    for(const q of pts){
      const qx=q.x+(tx-q.x)*ease*(0.7+q.d*.3), qy=q.y+(ty-q.y)*ease*(0.7+q.d*.3);
      x.fillStyle='rgba(126,200,255,'+(0.25+q.d*.4)+')';
      x.beginPath();x.arc(qx,qy,1.4+q.d,0,7);x.fill();}
    if(p>=1){
      if(!done){done=true;x.fillStyle='#7EF2D4';x.beginPath();x.arc(tx,ty,5,0,7);x.fill();}
      return;   /* animation complete, no caption is injected (that was the ghost-text bug) */
    }
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(e=>{if(e[0].isIntersecting&&!run){run=true;requestAnimationFrame(frame);}},
    {threshold:.3}).observe(fin);
})();
})();

/* ============ top nav dropdowns (Product / Solutions) ============ */
(function(){
  const groups=[...document.querySelectorAll('.topnav-group')];
  groups.forEach(g=>{
    const btn=g.querySelector('.topnav-parent');
    btn.addEventListener('click',e=>{
      e.stopPropagation();
      const wasOpen=g.classList.contains('open');
      groups.forEach(o=>o.classList.remove('open'));
      if(!wasOpen)g.classList.add('open');
    });
  });
  document.addEventListener('click',e=>{
    if(!e.target.closest('.topnav-group')) groups.forEach(g=>g.classList.remove('open'));
  });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') groups.forEach(g=>g.classList.remove('open')); });
})();
