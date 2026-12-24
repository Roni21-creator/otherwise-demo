/* OTHERWISE · balance numbers and the pure rules that use them, in one place.
   The island and the battlefield load this file; tests/balance.test.cjs checks it. No drawing, no saving here. */
(function(root){
  var B={
    // Warden: weapon damage grows with weapon level and the forge's +N, armour takes a share off every hit
    warden:{base:10,perLevel:1.8,perPlus:.06,armourPerPlus:.04,buff:1.2,hp:100,critMul:1.8},
    crit:{melee:.15,bow:.12,air:.06},
    moves:{
      mizrak:[
        {name:'Dürtme',dur:.40,a:.30,b:.50,reach:[3.8,5.4],arc:.55,mul:1,push:[1.2,2.2]},
        {name:'Savuruş',dur:.48,a:.35,b:.58,reach:[3.5,4.9],arc:-.3,mul:1.25,push:[1.6,2.8]},
        {name:'Çarpma',dur:.70,a:.45,b:.62,reach:[3.9,5.8],arc:-2,mul:1.9,push:[2.6,4]}],
      // sword: about 7% more damage per second than the spear, but 1.2 m less reach; the third cut hits all around
      kilic:[
        {name:'Kesik',dur:.30,a:.28,b:.52,reach:[2.6,4.0],arc:.3,mul:.85,push:[.8,1.5]},
        {name:'Ters Kesik',dur:.32,a:.28,b:.55,reach:[2.6,4.0],arc:.2,mul:.95,push:[.9,1.6]},
        {name:'Dönen Kesik',dur:.55,a:.40,b:.65,reach:[3.0,4.4],arc:-1.01,mul:1.5,push:[1.8,3]}]},
    // bow: full damage up to 12 m, half at 30 m, about a third at 40 m (the arrow's limit)
    bow:{speed:42,grav:12,max:40,cd:.6,mul:.7,full:12,half:30,airMul:.8},
    // Lumora Stones: `daily` big rewards a day, after that a small one (no pressure to grind)
    stone:{daily:6,cracks:[.75,.5,.25],kids:3,hp:700,hpPerLevel:14,full:{oz:120,cry:2,alloy:2},small:{oz:40},dust:3,xp:220,xpSmall:20},
    // forge +1..+9: a failed try never lowers the item, gives half the materials back and adds `pity` to the next chance
    forge:{max:9,chance:[100,100,100,90,80,70,60,50,40],pity:10,cry:[1,1,2,2,3,3,4,5,6],alloy:[1,2,2,3,3,4,5,6,7],oz:60,ozPer:45,refund:.5},
    // Efsun: a slot opens at each of these +N; one try offers three bonuses, the player takes one or keeps the old one
    efsun:{slots:[3,5,7,9],offers:3,cost:{dust:3,oz:80},
      quality:[{n:'Sade',p:45},{n:'Parlak',p:30},{n:'Nadir',p:18},{n:'Kusursuz',p:7}],
      // v = value per quality; cap = the most all slots together can give
      stats:{
        guc:{n:"Çürüme'ye karşı güç",v:[5,8,12,16],cap:50,u:'%'},
        kritik:{n:'Kritik şansı',v:[3,5,7,10],cap:25,u:'%'},
        can:{n:'Can çalma',v:[1,2,3,4],cap:8,u:'%'},
        hiz:{n:'Saldırı hızı',v:[3,5,7,10],cap:20,u:'%'},
        yasam:{n:'En yüksek can',v:[5,10,15,20],cap:60,u:''}},
      leechPerSec:5}, // life steal never heals more than this per second, however many enemies one swing hits
    // difficulty: hard mode pays more of the same materials, never anything that only exists there
    difficulty:{normal:{n:'Normal',hp:1,dmg:1,pay:1},zor:{n:'Zor',hp:1.5,dmg:1.6,pay:1.5}},
    // bosses: enraged below `rageAt` health; the slam is announced by a red ring for `wind` seconds, leaving the ring avoids it
    boss:{hp:1.2,dmg:1.3,rageAt:.4,rageSpd:1.3,rageDmg:1.25,slam:{every:8,rageEvery:5.5,wind:1.25,r:6.5,dmg:34}},
    // invasions: Blight at the wall kill militia; `perKill` is enemy-seconds at the wall per fallen guard
    militia:{perKill:120,max:6,mood:3}
  };
  var F=B.forge,E=B.efsun;
  B.weaponBase=function(lv,plus){return (B.warden.base+lv*B.warden.perLevel)*(1+B.warden.perPlus*plus);};
  B.bowFall=function(d){var b=B.bow;if(d<=b.full)return 1;if(d<=b.half)return 1-.5*(d-b.full)/(b.half-b.full);return Math.max(.35,.5-.15*(d-b.half)/(b.max-b.half));};
  B.forgeChance=function(plus,fails){return Math.min(100,F.chance[plus]+fails*F.pity);};
  B.forgeCost=function(plus){return {oz:F.oz+plus*F.ozPer,cry:F.cry[plus],alloy:F.alloy[plus]};};
  B.forgeRefund=function(c){return {alloy:Math.floor(c.alloy*F.refund),cry:Math.floor(c.cry*F.refund)};};
  B.diff=function(k){return Object.prototype.hasOwnProperty.call(B.difficulty,k)?B.difficulty[k]:B.difficulty.normal;};
  B.bossRage=function(hp,max){return hp>0&&hp/max<=B.boss.rageAt;};
  // damage of one enemy hit or slam after armour, whole numbers
  B.hitDmg=function(raw,diff,armPlus){return Math.max(1,Math.round(raw*B.diff(diff).dmg*(1-B.warden.armourPerPlus*armPlus)));};
  B.fallen=function(siege){return Math.min(B.militia.max,Math.floor(siege/B.militia.perKill));};
  B.payout=function(r,diff){var k=B.diff(diff).pay,o={};Object.keys(r).forEach(function(x){o[x]=Math.round(r[x]*k);});return o;};
  B.efsunOpen=function(plus){return E.slots.filter(function(s){return plus>=s;}).length;};
  B.efsunQuality=function(r){var x=r*100;for(var i=0;i<E.quality.length;i++){x-=E.quality[i].p;if(x<0)return i;}return E.quality.length-1;};
  // three different bonuses, each with its own quality; rnd is passed in so a server (or a test) can own the dice
  B.efsunRoll=function(rnd){var ks=Object.keys(E.stats),out=[];while(out.length<E.offers){var k=ks.splice(Math.floor(rnd()*ks.length),1)[0];out.push({k:k,q:B.efsunQuality(rnd())});}return out;};
  B.efsunValue=function(e){return E.stats[e.k].v[e.q];};
  // totals over every open slot of weapon and armour, cut at the caps
  B.efsunTotals=function(ef,ref){var t={};Object.keys(E.stats).forEach(function(k){t[k]=0;});
    ['s','a'].forEach(function(i){var n=B.efsunOpen(ref[i]);for(var j=0;j<n;j++){var e=ef[i][j];if(e)t[e.k]+=B.efsunValue(e);}});
    Object.keys(t).forEach(function(k){t[k]=Math.min(E.stats[k].cap,t[k]);});return t;};
  // a saved bonus or offer is used only if it is one the game could have made
  B.efsunClean=function(e){return e&&Object.prototype.hasOwnProperty.call(E.stats,e.k)&&Number.isInteger(e.q)&&e.q>=0&&e.q<E.quality.length?{k:e.k,q:e.q}:null;};
  if(typeof module==='object'&&module.exports)module.exports=B;else root.OWBal=B;
})(typeof window==='object'?window:this);
