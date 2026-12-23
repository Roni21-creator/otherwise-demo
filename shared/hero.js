// OTHERWISE demo: the playable characters (8 people + the Warden), shared by the island and the battlefield.
// To swap a model, replace shared/models/people/<id>.glb (and its <id>.webp portrait); the list below is the only other place.
// Clothes and colours come from the model itself (see the look-test README): skin and hair are baked grey and tinted here,
// clothes are mesh parts named 'part~slot+slot'. The sports base layer is part of the body and can never be taken off.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';

// Names are placeholders until Roni names them.
export const PEOPLE=[
  {id:'lina',tall:.955,name:'Kadın 1',skin:'#f3cbb0',hair:'#6b3a20'},
  {id:'aras',tall:1,name:'Erkek 1',skin:'#d0946c',hair:'#3a2519'},
  {id:'maya',tall:.955,name:'Kadın 2',skin:'#8d5836',hair:'#17120f'},
  {id:'kaan',tall:1,name:'Erkek 2',skin:'#683e27',hair:'#17120f'},
  {id:'selin',tall:.955,name:'Kadın 3',skin:'#fbe0cf',hair:'#17120f'},
  {id:'boran',tall:1.03,name:'Erkek 3',skin:'#e6b08c',hair:'#6b3a20'},
  {id:'defne',tall:.955,name:'Kadın 4',skin:'#fbe0cf',hair:'#a5562a'},
  {id:'teo',tall:.985,name:'Erkek 4',skin:'#f3cbb0',hair:'#d9a24e'},
  {id:'warden',tall:1,name:'Warden'}];
export const SKINS=['#fbe0cf','#f3cbb0','#e6b08c','#d0946c','#b0754d','#8d5836','#683e27','#462a1d'];
export const HAIRS=['#17120f','#3a2519','#6b3a20','#a5562a','#d9a24e','#efe0bd','#c9ced8','#b8324a','#7a4be0','#2fa8b8'];
export const SLOTS=[['top','Ceket'],['legs','Pantolon'],['gloves','Eldiven'],['boots','Bot']];
export const SEASON='Sezon 1';
const KEY='otherwise-hero';
export function heroLoad(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){}
  s=s&&typeof s==='object'?s:{};if(!PEOPLE.some(p=>p.id===s.id))s.id=null;
  s.skin=s.skin&&typeof s.skin==='object'?s.skin:{};s.hair=s.hair&&typeof s.hair==='object'?s.hair:{};s.off=Array.isArray(s.off)?s.off.filter(x=>SLOTS.some(q=>q[0]===x)):[];return s;}
export function heroSave(s){try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}}
export function who(id){return PEOPLE.find(p=>p.id===id)||PEOPLE[0];}
export function portrait(id,base){return base+'people/'+id+'.webp';}

/** A soft violet/teal sky reflection for the metal, cloth and skin, made once from a tiny scene. */
export function softEnv(renderer){
  const pm=new THREE.PMREMGenerator(renderer),sc=new THREE.Scene(),geo=new THREE.SphereGeometry(10,32,16),col=[];
  const top=new THREE.Color('#8a90e8'),mid=new THREE.Color('#3a6a9a'),bot=new THREE.Color('#123236'),c=new THREE.Color();
  const p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/10;if(y>0)c.copy(mid).lerp(top,y);else c.copy(mid).lerp(bot,-y);col.push(c.r,c.g,c.b);}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));sc.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const sun=new THREE.Mesh(new THREE.SphereGeometry(1.2,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(6,4.2,3)}));sun.position.set(5,6,4);sc.add(sun);
  const t=pm.fromScene(sc,.04).texture;pm.dispose();return t;}
export function prep(o,glow,env){const m=o.material;m.emissiveIntensity=glow;m.envMap=env;m.envMapIntensity=.75;o.castShadow=o.receiveShadow=false;o.frustumCulled=false;
  for(const k of ['map','normalMap','emissiveMap','roughnessMap'])if(m[k])m[k].anisotropy=4;}
/** Bones by name, with turn(name,x,y,z): rotate a bone from its rest pose by angles in the model's own axes. */
export function rig(root,glow,env){const bones={},rest={},pos={};
  root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh)prep(o,glow,env);});
  root.updateMatrixWorld(true);
  for(const k in bones){rest[k]={q:bones[k].quaternion.clone(),pw:bones[k].parent.getWorldQuaternion(new THREE.Quaternion())};pos[k]=bones[k].position.clone();}
  const q=new THREE.Quaternion(),e=new THREE.Euler(),inv=new THREE.Quaternion();
  return {root,bones,pos,turn(n,x=0,y=0,z=0){const r=rest[n];if(!r)return;q.setFromEuler(e.set(x,y,z));inv.copy(r.pw).invert();bones[n].quaternion.copy(inv).multiply(q).multiply(r.pw).multiply(r.q);}};}
let loader=null;
export function glb(url){loader=loader||new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);return new Promise((ok,no)=>loader.load(url,ok,undefined,no));}

function tint(mat,u){mat.emissive.set(0);mat.emissiveIntensity=0;
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.fragmentShader=('uniform vec3 uSkin, uHair;\n'+s.fragmentShader).replace('#include <map_fragment>',`#include <map_fragment>
      vec2 mk = smoothstep(0., .85, pow(texture2D(emissiveMap, vEmissiveMapUv).rg, vec2(.4545)));
      diffuseColor.rgb *= mix(vec3(1.), uSkin, mk.r); diffuseColor.rgb *= mix(vec3(1.), uHair, mk.g);`);};
  mat.customProgramCacheKey=()=>'person-tint';}
function dressable(scene,w){
  const u={uSkin:{value:new THREE.Color()},uHair:{value:new THREE.Color()}},worn={top:true,legs:true,gloves:true,boots:true},parts=[];
  scene.traverse(o=>{if(!o.isMesh)return;const [mesh,rule='']=o.material.name.split('~');
    if(mesh==='body'||mesh==='head')tint(o.material,u);
    if(mesh==='hair'){o.material.color=u.uHair.value;o.material.side=THREE.DoubleSide;}
    parts.push({o,own:worn[mesh]===undefined?null:mesh,under:rule==='always'||!rule?[]:rule.split('+')});});
  const show=()=>{for(const p of parts)p.o.visible=(!p.own||worn[p.own])&&!p.under.some(s=>worn[s]);};
  const api={worn,wear(slot,on){worn[slot]=on;show();},skin(c){api.skinColor=c;u.uSkin.value.set(c);},hair(c){api.hairColor=c;u.uHair.value.set(c);}};
  api.skin(w.skin);api.hair(w.hair);show();return api;}

/** Loads one character. Returns {id,name,rig,group,look,tall}: group holds the model at its true size (about 1.8 units tall). */
export async function makeHero(id,base,env){
  const w=who(id),s=heroLoad(),group=new THREE.Group();let H,look=null;
  if(w.id==='warden'){const [b,h]=await Promise.all([glb(base+'warden.glb'),glb(base+'head.glb')]);
    H=rig(b.scene,1.3,env);group.add(H.root);h.scene.traverse(o=>{if(o.isMesh)prep(o,1,env);});group.add(h.scene);group.updateMatrixWorld(true);H.bones.head.attach(h.scene);}
  else{const g=await glb(base+'people/'+w.id+'.glb');H=rig(g.scene,1.3,env);look=dressable(g.scene,w);group.add(H.root);
    if(s.skin[w.id])look.skin(s.skin[w.id]);if(s.hair[w.id])look.hair(s.hair[w.id]);for(const [sl] of SLOTS)look.wear(sl,!s.off.includes(sl));
    H.root.scale.setScalar(w.tall);}
  let mat=null;if(!look)H.root.traverse(o=>{if(o.isMesh&&!mat)mat=o.material;});
  const pack=backpack(group,H);
  return {id:w.id,name:w.name,rig:H,group,look,tall:w.tall,mat,pack};}

/** A travel pack on the back. It is measured on the model (chest height, how far the back sticks out) and then hung
 *  on the chest bone, so it follows the body and still fits when a model is swapped. Own design, about 30×38×14 cm. */
export function backpack(group,H){
  const chest=H.bones.chest||H.bones.spine;if(!chest)return null;
  group.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(group.matrixWorld).invert(),m=new THREE.Matrix4(),v=new THREE.Vector3();
  const cp=chest.getWorldPosition(new THREE.Vector3()).applyMatrix4(inv),y0=cp.y-.04;let back=cp.z-.08;
  group.traverse(o=>{if(!o.isMesh||!o.visible||o.userData.pack)return;m.multiplyMatrices(inv,o.matrixWorld);const p=o.geometry.attributes.position;
    for(let i=0;i<p.count;i+=2){v.fromBufferAttribute(p,i).applyMatrix4(m);if(Math.abs(v.y-y0)<.12&&Math.abs(v.x-cp.x)<.13&&v.z<back)back=v.z;}});
  const leather=new THREE.MeshStandardMaterial({color:'#7a4e2f',roughness:.7,metalness:.05}),cloth=new THREE.MeshStandardMaterial({color:'#4a3022',roughness:.85}),
    trim=new THREE.MeshStandardMaterial({color:'#1b1f30',roughness:.6,metalness:.3}),glow=new THREE.MeshStandardMaterial({color:'#3ff0d0',emissive:'#3ff0d0',emissiveIntensity:1.4});
  const g=new THREE.Group();g.name='pack';const W=.30,Hh=.38,D=.14;
  const box=(w,h,d,mt,x,y,z,rx=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);b.position.set(x,y,z);b.rotation.x=rx;b.castShadow=true;b.userData.pack=1;g.add(b);return b;};
  box(W,Hh,D,cloth,0,0,-D/2);box(.035,Hh*.8,D*.9,leather,-W*.52,-Hh*.05,-D/2);box(.035,Hh*.8,D*.9,leather,W*.52,-Hh*.05,-D/2);                           // body
  box(W*1.04,Hh*.32,D*1.08,leather,0,Hh*.36,-D/2-.004,-.06); // top flap
  box(W*.7,Hh*.36,D*.42,new THREE.MeshStandardMaterial({color:'#2d3550',roughness:.9}),0,-Hh*.18,-D-.02);       // front pocket
  box(W*.72,.012,.012,glow,0,-Hh*.01,-D-.042);           // glowing seam
  for(const sx of [-1,1]){box(.045,Hh*.9,.02,trim,sx*W*.32,Hh*.02,.004);box(.045,.03,.14,trim,sx*W*.32,Hh*.47,.06);} // straps over the shoulders
  box(.05,.06,.03,trim,0,Hh*.3,-D-.012);                 // buckle
  g.position.set(cp.x,y0,back+.005);group.add(g);group.updateMatrixWorld(true);chest.attach(g);return g;}

/** Walking / standing pose (v 0..1 speed, ph walk phase). The spear arm is left to the caller. */
export function walkPose(H,t,v,ph){const T=H.turn,S=Math.sin(ph),C=Math.cos(ph),b=Math.sin(t*1.7),idle=1-v;
  H.bones.hips.position.copy(H.pos.hips);H.bones.hips.position.y+=-.018+v*(.035*Math.abs(C)-.045)+.004*b;
  T('hips',.10*v,.10*S*v-.12*idle,.03*idle);T('spine',.05*v+.012*b,0,-.02*idle);T('chest',.03*v+.014*b,-.18*S*v+.10*idle,-.015*idle);
  T('head',-.08*v,.10*S*v+.16*idle*Math.sin(t*.43),0);
  T('thighL',-.62*S*v-.07*idle,0,.02*idle-.07*v);T('thighR',.62*S*v+.05*idle,0,-.01*idle+.07*v);
  T('shinL',v*.85*Math.max(0,C)+.10*idle+.12*v,0,0);T('shinR',v*.85*Math.max(0,-C)+.05*idle+.12*v,0,0);
  T('footL',v*(.25*S-.1)-.03*idle,0,0);T('footR',v*(-.25*S-.1)-.08*idle,0,0);
  T('armL',.55*S*v+.06*idle,0,-.10*idle-.26*v-.012*b);T('foreL',-.55*v-.28*idle,0,-.06);T('handL',0,0,0);}
/** Riding pose on the panther (v 0..1 gallop speed, sway -1..1). */
export function ridePose(H,t,v,sway){const T=H.turn,b=Math.sin(t*1.7);H.bones.hips.position.copy(H.pos.hips);
  T('hips',.10+.16*v+.07*sway,0,0);T('spine',.04+.12*v-.05*sway,0,0);T('chest',.02+.10*v+.012*b,0,0);T('head',-.10-.20*v,0,0);
  for(const [a,k] of [['L',1],['R',-1]]){T('thigh'+a,-1.12-.12*v,0,.44*k);T('shin'+a,.98+.30*v,0,0);T('foot'+a,-.22,0,0);}
  T('armL',-.62-.22*v+.05*sway,0,-.30);T('foreL',-.62,0,-.30);T('handL',.1,0,0);}
/** Spear arm: ax is the swing of the old arm (-1 = held forward), ext pushes the spear out on a thrust. */
export function spearArm(H,ax,ext){const T=H.turn;T('armR',ax*.85,0,.18);T('foreR',-.35+Math.min(0,ext)*.5,0,0);T('handR',0,0,0);}
