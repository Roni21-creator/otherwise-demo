// OTHERWISE opening: Lumora is caught in a black hole's orbit and breaks into floating islands.
// Plain 2D canvas, no files, no network. OWIntro.play(onDone) shows it; "Geç" skips.
(function(){
const CAP=[
  [0,'Lumora. Elflerin ve Muhafızların ışıl ışıl parlayan gezegeni.'],
  [4.5,'Bir gün yolunu şaşırmış bir karadelik yıldız sistemimize girdi.'],
  [9,'Lumora onun yörüngesine yakalandı. Çekim gücü gezegeni çatırdattı.'],
  [13.5,'Ve Lumora binlerce yüzen adaya bölündü.'],
  [17.5,'Adalar güneşin etrafında savruldu. Karadeliğin karanlığı ise Çürüme olarak onlara sızdı.'],
  [22,'Bu parça senin, Muhafız. Onu koru, büyüt ve bir gün Lumora\'yı yeniden birleştir.']];
const END=27;
function play(onDone){
  if(document.getElementById('owintro'))return;
  const wrap=document.createElement('div');wrap.id='owintro';
  wrap.style.cssText='position:fixed;inset:0;z-index:9999;background:#02010a;font:600 18px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#eef6ff;touch-action:none';
  const cv=document.createElement('canvas');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';
  const cap=document.createElement('div');cap.style.cssText='position:absolute;left:50%;bottom:calc(7% + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(88%,760px);text-align:center;font-size:clamp(16px,2.6vw,24px);text-shadow:0 2px 12px #000,0 0 3px #000;transition:opacity .5s';
  const btn=document.createElement('button');btn.textContent='Geç ›';
  btn.style.cssText='position:absolute;top:calc(14px + env(safe-area-inset-top));right:calc(16px + env(safe-area-inset-right));min-height:44px;padding:0 20px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(10,8,30,.6);color:#fff;font:700 16px system-ui,sans-serif;cursor:pointer';
  wrap.append(cv,cap,btn);document.body.appendChild(wrap);
  const x=cv.getContext('2d');let W=0,H=0,S=1,raf=0,done=false;
  function size(){const d=Math.min(2,devicePixelRatio||1);W=cv.width=innerWidth*d;H=cv.height=innerHeight*d;S=Math.min(W,H)/600;}
  size();addEventListener('resize',size);
  // fixed random tables so every frame agrees
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const stars=Array.from({length:260},()=>({x:rnd(),y:rnd(),r:rnd()*1.4+.3,t:rnd()*6}));
  const lights=Array.from({length:70},()=>({a:rnd()*6.283,d:Math.sqrt(rnd())*.92,c:rnd()<.5?'#5ffff0':'#ffd27a'}));
  const pieces=Array.from({length:34},(_,i)=>({a:rnd()*6.283,d:.25+rnd()*.7,sp:.6+rnd()*1.2,sz:.07+rnd()*.13,rot:rnd()*6,vr:(rnd()-.5)*2,orb:.9+rnd()*1.6,oa:rnd()*6.283,mine:i===0}));
  const cracks=Array.from({length:9},()=>{const pts=[[0,0]];let a=rnd()*6.283,r=0;while(r<1){r+=.12+rnd()*.12;a+=(rnd()-.5)*.8;pts.push([Math.cos(a)*r,Math.sin(a)*r]);}return pts;});
  const t0=performance.now();let last=-1;
  const ease=v=>v<0?0:v>1?1:v*v*(3-2*v);
  function hole(cx,cy,R,a,t){ // black hole with a glowing disc
    x.save();x.globalAlpha=a;x.translate(cx,cy);x.rotate(-.3);
    let g=x.createRadialGradient(0,0,R,0,0,R*4.2);g.addColorStop(0,'rgba(255,150,70,.5)');g.addColorStop(.4,'rgba(140,60,220,.2)');g.addColorStop(1,'rgba(30,0,60,0)');
    x.fillStyle=g;x.beginPath();x.arc(0,0,R*4.2,0,7);x.fill();
    const disk=(f,to)=>{for(let i=0;i<22;i++){const k=i/21,rx=R*(1.4+k*1.4),ry=rx*.2;const s=x.createLinearGradient(-rx,0,rx,0);
      s.addColorStop(0,`rgba(255,${235-k*90|0},${180-k*120|0},${.95-k*.65})`);s.addColorStop(.5,`rgba(255,${150-k*60|0},60,${.6-k*.4})`);s.addColorStop(1,`rgba(190,90,255,${.5-k*.4})`);
      x.strokeStyle=s;x.lineWidth=R*.07;x.beginPath();x.ellipse(0,0,rx,ry,0,f+t*.0,to);x.stroke();}};
    disk(Math.PI,Math.PI*2);
    for(let i=0;i<10;i++){const k=i/9;x.strokeStyle=`rgba(255,${210-k*70|0},${150-k*80|0},${.75-k*.6})`;x.lineWidth=R*.06;x.beginPath();x.ellipse(0,-R*.15,R*(1.12+k*.5),R*(1.05+k*.45),0,Math.PI*1.03,Math.PI*1.97);x.stroke();}
    x.fillStyle='#000';x.beginPath();x.arc(0,0,R,0,7);x.fill();
    x.strokeStyle='rgba(255,236,200,.95)';x.lineWidth=R*.05;x.beginPath();x.arc(0,0,R*1.04,0,7);x.stroke();
    disk(0,Math.PI);x.restore();}
  function planet(cx,cy,R,stretch,crack,rot){
    x.save();x.translate(cx,cy);x.rotate(rot);x.scale(1+stretch,1-stretch*.45);
    const g=x.createRadialGradient(-R*.35,-R*.35,R*.1,0,0,R);g.addColorStop(0,'#5fd0c0');g.addColorStop(.55,'#2a6aa0');g.addColorStop(1,'#1a1250');
    x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,7);x.fill();
    x.globalAlpha=.55;x.fillStyle='#7bd07a';for(let i=0;i<5;i++){x.beginPath();x.ellipse(Math.cos(i*1.7)*R*.45,Math.sin(i*2.3)*R*.4,R*.28,R*.16,i,0,7);x.fill();}
    x.globalAlpha=1;for(const l of lights){x.fillStyle=l.c;x.beginPath();x.arc(Math.cos(l.a)*l.d*R,Math.sin(l.a)*l.d*R,R*.018,0,7);x.fill();}
    x.strokeStyle='rgba(120,230,255,.7)';x.lineWidth=R*.04;x.beginPath();x.arc(0,0,R*1.02,0,7);x.stroke();
    if(crack>0){x.strokeStyle=`rgba(255,200,120,${Math.min(1,crack*1.5)})`;x.lineWidth=R*.025+crack*R*.03;x.shadowColor='#ffb547';x.shadowBlur=R*.2;
      for(const c of cracks){x.beginPath();const n=Math.max(2,Math.ceil(c.length*Math.min(1,crack)));for(let i=0;i<n;i++){const [px,py]=c[i];i?x.lineTo(px*R,py*R):x.moveTo(px*R,py*R);}x.stroke();}}
    x.restore();}
  function shard(px,py,sz,rot,mine,glow){
    x.save();x.translate(px,py);x.rotate(rot);
    if(mine&&glow>0){x.strokeStyle=`rgba(63,240,208,${glow})`;x.lineWidth=3*S;x.beginPath();x.arc(0,0,sz*2.1+Math.sin(performance.now()/300)*sz*.2,0,7);x.stroke();}
    x.fillStyle='#4a3a7a';x.beginPath();x.moveTo(-sz,0);x.lineTo(sz,0);x.lineTo(sz*.2,sz*1.3);x.closePath();x.fill();
    x.fillStyle=mine?'#3ff0d0':'#2fb79f';x.beginPath();x.ellipse(0,0,sz,sz*.28,0,0,7);x.fill();
    x.fillStyle='#ffd27a';for(let i=-1;i<=1;i++){x.beginPath();x.arc(i*sz*.4,-sz*.08,sz*.07,0,7);x.fill();}
    x.restore();}
  function frame(){
    const t=(performance.now()-t0)/1000;if(t>=END){finish();return;}
    x.fillStyle='#02010a';x.fillRect(0,0,W,H);
    for(const s of stars){x.globalAlpha=.4+.4*Math.sin(t*1.5+s.t);x.fillStyle='#dfe8ff';x.fillRect(s.x*W,s.y*H,s.r*S,s.r*S);}x.globalAlpha=1;
    const pr=95*S,cx=W*.6,cy=H*.46;
    const hIn=ease((t-4.5)/3),hx=W*(-.15+.33*hIn),hy=H*.4,hR=(30+18*ease((t-8)/5))*S;
    // sun appears on the right when the islands scatter
    const sunA=ease((t-16.5)/2);
    if(sunA>0){const sx=W*.86,sy=H*.3,g=x.createRadialGradient(sx,sy,0,sx,sy,150*S);g.addColorStop(0,`rgba(255,250,230,${sunA})`);g.addColorStop(.2,`rgba(255,220,150,${.8*sunA})`);g.addColorStop(1,'rgba(255,180,80,0)');x.fillStyle=g;x.beginPath();x.arc(sx,sy,150*S,0,7);x.fill();}
    if(hIn>0)hole(hx,hy,hR,hIn,t);
    if(t<13.5){
      const pull=ease((t-9)/4.5),px=cx-(cx-hx)*pull*.18,py=cy+(hy-cy)*pull*.15;
      planet(px+(t>11?(Math.random()-.5)*6*S*pull:0),py,pr*(1-.08*ease(t/4)),pull*.35,ease((t-9.5)/3.5),Math.atan2(hy-py,hx-px)*pull);
    }else{
      const k=t-13.5;
      if(k<.6){x.fillStyle=`rgba(255,240,210,${1-k/.6})`;x.fillRect(0,0,W,H);}
      const spread=ease(k/3.5),settle=ease((t-17)/4);
      const ox=cx-(cx-hx)*.18,oy=cy;
      for(const p of pieces){
        const fx=ox+Math.cos(p.a)*(p.d*pr+spread*p.sp*170*S),fy=oy+Math.sin(p.a)*(p.d*pr+spread*p.sp*120*S);
        const oa=p.oa+t*.12/p.orb,tx=W*.86+Math.cos(oa)*p.orb*150*S,ty=H*.3+Math.sin(oa)*p.orb*60*S+40*S; // orbit around the sun
        const qx=fx+(tx-fx)*settle,qy=fy+(ty-fy)*settle;
        if(p.mine){const zoom=ease((t-22)/2.5);const mx=qx+(W*.5-qx)*zoom,my=qy+(H*.45-qy)*zoom;shard(mx,my,p.sz*pr*(1+zoom*3.5),p.rot*(1-zoom),true,ease((t-21.5)/1));}
        else shard(qx,qy,p.sz*pr,p.rot+t*p.vr*.3,false,0);
      }
      // the Blight seeping out of the black hole
      const bl=ease((t-18)/2)*(1-ease((t-23)/2));
      if(bl>0){for(let i=0;i<40;i++){const a=i*2.4+t*.3,r=(i*7%60)/60;x.fillStyle=`rgba(120,40,160,${.35*bl})`;x.beginPath();x.arc(hx+Math.cos(a)*(hR*1.5+r*W*.35),hy+Math.sin(a)*(hR*.6+r*H*.2),(6+r*14)*S,0,7);x.fill();}}
    }
    // caption
    let ci=0;for(let i=0;i<CAP.length;i++)if(t>=CAP[i][0])ci=i;
    if(ci!==last){last=ci;cap.style.opacity=0;setTimeout(()=>{if(!done){cap.textContent=CAP[ci][1];cap.style.opacity=1;}},250);}
    if(t>24.5)btn.textContent='Başla ›';
    raf=requestAnimationFrame(frame);}
  function finish(){if(done)return;done=true;cancelAnimationFrame(raf);removeEventListener('resize',size);wrap.style.transition='opacity .6s';wrap.style.opacity=0;setTimeout(()=>{wrap.remove();onDone&&onDone();},600);}
  btn.addEventListener('click',finish);
  addEventListener('keydown',function k(e){if(e.key==='Escape'||e.key===' '||e.key==='Enter'){removeEventListener('keydown',k);finish();}});
  raf=requestAnimationFrame(frame);
}
window.OWIntro={play};
})();
