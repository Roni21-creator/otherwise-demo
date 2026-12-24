// run: node --test tests/balance.test.cjs
const test=require('node:test'),assert=require('node:assert/strict');
const B=require('../shared/balance.js');
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
function dice(seed){let s=seed>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;};}

test('moving the numbers changed nothing: v0.13 formulas give the same results',()=>{
  const CH=[100,100,100,90,80,70,60,50,40],cry=[1,1,2,2,3,3,4,5,6],alloy=[1,2,2,3,3,4,5,6,7];
  for(let n=0;n<9;n++){assert.deepEqual(B.forgeCost(n),{oz:60+n*45,cry:cry[n],alloy:alloy[n]});
    for(let f=0;f<7;f++)assert.equal(B.forgeChance(n,f),Math.min(100,CH[n]+f*10));
    const c=B.forgeCost(n);assert.deepEqual(B.forgeRefund(c),{alloy:Math.floor(c.alloy/2),cry:Math.floor(c.cry/2)});}
  for(let lv=1;lv<=100;lv++)for(let n=0;n<=9;n++)near(B.weaponBase(lv,n),(10+lv*1.8)*(1+.06*n));
  for(let d=0;d<=45;d++)near(B.bowFall(d),d<=12?1:d<=30?1-.5*(d-12)/18:Math.max(.35,.5-.15*(d-30)/10));
});
test('the forge always reaches 100% and has a price for every level',()=>{
  assert.equal(B.forge.chance.length,B.forge.max);assert.equal(B.forge.cry.length,B.forge.max);assert.equal(B.forge.alloy.length,B.forge.max);
  for(let n=0;n<B.forge.max;n++)assert.equal(B.forgeChance(n,6),100);
});
test('Efsun slots open at +3, +5, +7 and +9',()=>assert.deepEqual([0,2,3,4,5,6,7,8,9].map(B.efsunOpen),[0,0,1,1,2,2,3,3,4]));
test('quality chances add up to 100 and come out as shown on screen',()=>{
  assert.equal(B.efsun.quality.reduce((s,q)=>s+q.p,0),100);
  const r=dice(7),n=200000,c=[0,0,0,0];for(let i=0;i<n;i++)c[B.efsunQuality(r())]++;
  B.efsun.quality.forEach((q,i)=>assert.ok(Math.abs(c[i]/n*100-q.p)<.5,`${q.n}: ${c[i]/n*100}`));
  assert.equal(B.efsunQuality(0),0);assert.equal(B.efsunQuality(.9999999),3);
});
test('a try always offers three different, valid bonuses, and every bonus shows up',()=>{
  const r=dice(3),seen=new Set();
  for(let i=0;i<5000;i++){const o=B.efsunRoll(r);assert.equal(o.length,3);assert.equal(new Set(o.map(e=>e.k)).size,3);o.forEach(e=>{seen.add(e.k);assert.deepEqual(B.efsunClean(e),e);});}
  assert.equal(seen.size,Object.keys(B.efsun.stats).length);
});
test('totals: closed slots do not count and caps hold',()=>{
  const full=k=>({s:Array(4).fill({k,q:3}),a:Array(4).fill({k,q:3})});
  for(const k in B.efsun.stats)assert.equal(B.efsunTotals(full(k),{s:9,a:9})[k],B.efsun.stats[k].cap);
  assert.equal(B.efsunTotals(full('guc'),{s:3,a:0}).guc,16);
  assert.equal(B.efsunTotals({s:[null,null,null,null],a:[null,null,null,null]},{s:9,a:9}).guc,0);
});
test('broken saved bonuses are dropped',()=>{
  for(const e of [null,undefined,5,{},{k:'guc'},{k:'toString',q:0},{k:'guc',q:4},{k:'guc',q:-1},{k:'guc',q:1.5},{k:'guc',q:'1'}])assert.equal(B.efsunClean(e),null);
});
test('hard mode is tougher and only pays more of the same',()=>{
  const n=B.diff('normal'),h=B.diff('zor');assert.ok(h.hp>n.hp&&h.dmg>n.dmg&&h.pay>n.pay);
  assert.equal(B.diff('toString'),n);assert.equal(B.diff(undefined),n);
  const r={oz:200,cry:1,alloy:3};assert.deepEqual(B.payout(r,'normal'),r);assert.deepEqual(B.payout(r,'zor'),{oz:300,cry:2,alloy:5});
});
test('one boss slam never kills a Warden with full health, even enraged on hard',()=>{
  const s=B.boss.slam.dmg*B.boss.rageDmg;
  assert.ok(B.hitDmg(s,'zor',0)<B.warden.hp);assert.ok(B.hitDmg(s,'zor',9)<B.hitDmg(s,'zor',0));assert.ok(B.hitDmg(.1,'normal',9)>=1);
});
test('there is time to walk out of the slam ring',()=>assert.ok(B.boss.slam.wind*5.6>=B.boss.slam.r));
test('rage and militia losses have limits',()=>{
  assert.equal(B.bossRage(41,100),false);assert.equal(B.bossRage(40,100),true);assert.equal(B.bossRage(0,100),false);
  assert.equal(B.fallen(0),0);assert.equal(B.fallen(B.militia.perKill*2+1),2);assert.equal(B.fallen(1e9),B.militia.max);
});
