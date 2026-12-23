/* OTHERWISE demo: parent time limit + save backup. Shared by the hub, the island and the Gene Lab.
   Everything stays in this browser (localStorage). Nothing is sent anywhere. */
(function(){
  'use strict';
  var PK='otherwise-parent',SAVE_KEYS=['otherwise-wallet','otherwise-island','otherwise-genelab','otherwise-settings','otherwise-arena','otherwise-battle','otherwise-hero'];
  var LIMITS=[0,30,45,60,90,120],TICK=5;
  function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
  function load(){var p={limit:0,day:today(),sec:0,extra:0,pin:''};try{var s=JSON.parse(localStorage.getItem(PK)||'null');if(s)for(var k in p)if(typeof s[k]===typeof p[k])p[k]=s[k];}catch(e){}
    if(p.day!==today()){p.day=today();p.sec=0;p.extra=0;}return p;}
  function store(p){try{localStorage.setItem(PK,JSON.stringify(p));}catch(e){}}
  var css=document.createElement('style');
  css.textContent='.owg{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(6,5,24,.86);font:15px/1.45 system-ui,sans-serif;color:#eef}'+
   '.owg>div{width:min(460px,92vw);max-height:90vh;overflow:auto;background:#16123a;border:1px solid rgba(201,162,255,.5);border-radius:18px;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.5)}'+
   '.owg h2{margin:0 0 6px;font-size:20px}.owg p{margin:6px 0}.owg small{opacity:.75}.owg .r{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}'+
   '.owg button{font:700 14px system-ui,sans-serif;color:#eef;background:#2a2160;border:1px solid rgba(201,162,255,.55);border-radius:12px;min-height:40px;padding:0 14px;cursor:pointer}'+
   '.owg button.on{background:#5b2fa0}.owg button.w{width:100%;margin-top:8px}.owg input,.owg textarea{font:15px system-ui,sans-serif;width:100%;box-sizing:border-box;background:#0d0a26;color:#eef;border:1px solid rgba(201,162,255,.5);border-radius:10px;padding:8px}'+
   '.owg textarea{height:90px;font-size:12px;word-break:break-all}.owg .bar{height:10px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}.owg .bar i{display:block;height:100%;background:linear-gradient(90deg,#3ff0d0,#c9a2ff)}'+
   '#owgwarn{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:9998;background:#5b2fa0;color:#fff;font:700 14px system-ui,sans-serif;padding:8px 14px;border-radius:12px;display:none}';
  (document.head||document.documentElement).appendChild(css);
  var box=null,lockBox=null,warned=false;
  function modal(html,bind,lock){var o=document.createElement('div');o.className='owg';o.innerHTML='<div>'+html+'</div>';document.body.appendChild(o);
    o.querySelectorAll('[data-g]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();bind&&bind(b.getAttribute('data-g'),o);});});
    ['keydown','keyup'].forEach(function(t){o.addEventListener(t,function(e){e.stopPropagation();});});
    if(!lock)o.addEventListener('click',function(e){if(e.target===o)close(o);});return o;}
  function close(o){if(o&&o.parentNode)o.parentNode.removeChild(o);if(o===box)box=null;}
  function mins(s){return Math.floor(s/60);}
  // parent check: a 4-digit PIN if the parent set one, otherwise a multiplication only an adult does quickly
  function gate(then,why){var p=load(),a=12+Math.floor(Math.random()*20),b=3+Math.floor(Math.random()*6);
    var o=modal('<h2>Ebeveyn onayı</h2><p>'+(why||'Bu ayarı bir yetişkin değiştirir.')+'</p><p>'+(p.pin?'4 haneli ebeveyn şifresini yaz:':'Soruyu cevapla: <b>'+a+' × '+b+' = ?</b>')+'</p>'+
      '<input id="owgin" inputmode="numeric" autocomplete="off"><p id="owgerr" style="color:#ff7aa0;display:none">Olmadı, tekrar dene.</p><div class="r"><button data-g="ok">Onayla</button><button data-g="no">Vazgeç</button></div>',function(k,o){
      if(k==='no'){close(o);return;}var v=(o.querySelector('#owgin').value||'').trim();
      if(p.pin?v===p.pin:+v===a*b){close(o);then();}else{o.querySelector('#owgerr').style.display='block';}},true);
    setTimeout(function(){var i=o.querySelector('#owgin');i&&i.focus();},50);}
  function settings(){close(box);var p=load(),used=mins(p.sec),cap=p.limit?p.limit+p.extra:0;
    box=modal('<h2>Ebeveyn ayarı</h2><p>Bugün oynanan süre: <b>'+used+' dk</b>'+(cap?' / '+cap+' dk':'')+'</p>'+(cap?'<div class="bar"><i style="width:'+Math.min(100,used/cap*100)+'%"></i></div>':'')+
      '<p>Günlük süre sınırı (ada, Gen Laboratuvarı ve arena birlikte sayılır):</p><div class="r">'+LIMITS.map(function(l){return '<button data-g="l'+l+'" class="'+(p.limit===l?'on':'')+'">'+(l?l+' dk':'Kapalı')+'</button>';}).join('')+'</div>'+
      '<p><small>Süre dolunca oyun kendini kaydedip durur, ertesi gün yeniden açılır. 5 dakika kala uyarı çıkar. Bir gün oynamamak hiçbir şey kaybettirmez.</small></p>'+
      '<button class="w" data-g="pin">'+(p.pin?'Ebeveyn şifresini kaldır':'4 haneli ebeveyn şifresi koy (isteğe bağlı)')+'</button>'+
      (cap&&p.sec>=cap*60?'<button class="w" data-g="more">Bugün için 15 dakika ekle</button>':'')+
      '<button class="w" data-g="x">Kapat</button>',function(k){
        if(k==='x'){close(box);return;}
        if(k[0]==='l'){var l=+k.slice(1);gate(function(){var q=load();q.limit=l;q.extra=0;store(q);check();settings();});}
        else if(k==='pin'){gate(function(){var q=load();if(q.pin){q.pin='';store(q);settings();return;}
          var o=modal('<h2>Ebeveyn şifresi</h2><p>4 rakam yaz. Bu şifre yalnızca bu tarayıcıda saklanır.</p><input id="owgpin" inputmode="numeric" maxlength="4"><div class="r"><button data-g="s">Kaydet</button><button data-g="c">Vazgeç</button></div>',function(k2,o2){
            if(k2==='c'){close(o2);return;}var v=o2.querySelector('#owgpin').value.trim();if(!/^\d{4}$/.test(v))return;var r=load();r.pin=v;store(r);close(o2);settings();},true);},'Şifre ayarını bir yetişkin değiştirir.');}
        else if(k==='more')gate(function(){var q=load();q.extra+=15;store(q);unlock();settings();});});}
  function unlock(){if(lockBox){close(lockBox);lockBox=null;G.locked=false;warned=false;try{dispatchEvent(new Event('owguard-unlock'));}catch(e){}}}
  function lockNow(){if(lockBox)return;close(box);G.locked=true;try{dispatchEvent(new Event('owguard-lock'));}catch(e){}
    lockBox=modal('<h2>Bugünlük oyun süresi doldu</h2><p>Ebeveyninin koyduğu günlük süre bitti. İlerlemen kaydedildi, ada ve türlerin seni bekliyor.</p><p>Yarın yeniden oynayabilirsin. Bir gün ara vermek hiçbir şey kaybettirmez.</p>'+
      '<button class="w" data-g="more">Ebeveyn: bugün için 15 dakika ekle</button>',function(k){if(k==='more')gate(function(){var q=load();q.extra+=15;store(q);unlock();});},true);}
  function check(){var p=load();var cap=p.limit?(p.limit+p.extra)*60:0;
    if(!cap){unlock();return;}
    if(p.sec>=cap){lockNow();return;}unlock();
    var w=document.getElementById('owgwarn');
    if(cap-p.sec<=300&&!warned){warned=true;if(!w){w=document.createElement('div');w.id='owgwarn';document.body.appendChild(w);}w.textContent='Bugünkü oyun süresinin bitmesine 5 dakika kaldı.';w.style.display='block';setTimeout(function(){w.style.display='none';},8000);}}
  // a page that is open counts its time; hidden tabs do not
  setInterval(function(){if(document.hidden||G.locked||!G.counting)return;var p=load();p.sec+=TICK;store(p);check();},TICK*1000);
  // save backup: a code (or file) with every OTHERWISE key except the parent settings
  function b64e(s){return btoa(unescape(encodeURIComponent(s)));}function b64d(s){return decodeURIComponent(escape(atob(s)));}
  function exportCode(){var o={v:1,t:Date.now()};SAVE_KEYS.forEach(function(k){var v=localStorage.getItem(k);if(v!=null)o[k]=v;});return 'OW1:'+b64e(JSON.stringify(o));}
  function importCode(code){code=(code||'').trim();if(code[0]==='{'){try{var j=JSON.parse(code);if(j.code)code=j.code;}catch(e){}}
    if(code.indexOf('OW1:')!==0)throw new Error('kod');var o=JSON.parse(b64d(code.slice(4)));if(!o||o.v!==1)throw new Error('kod');
    SAVE_KEYS.forEach(function(k){if(typeof o[k]==='string'){JSON.parse(o[k]);}});
    SAVE_KEYS.forEach(function(k){if(typeof o[k]==='string')localStorage.setItem(k,o[k]);});return o.t;}
  function backup(beforeExport){close(box);if(beforeExport)try{beforeExport();}catch(e){}var code=exportCode();
    box=modal('<h2>Kayıt yedeği</h2><p>İlerlemen yalnızca bu tarayıcıda duruyor. Tarayıcı verisi silinirse kaybolur. Bu kodu ya da dosyayı sakla, başka bir cihazda ya da tarayıcıda <b>İçe aktar</b> ile geri yükle.</p>'+
      '<textarea id="owgcode" readonly>'+code+'</textarea><div class="r"><button data-g="copy">Kodu kopyala</button><button data-g="file">Dosya olarak indir</button></div>'+
      '<p style="margin-top:12px"><b>İçe aktar</b>: kodu yapıştır ya da yedek dosyasını seç.</p><textarea id="owgin2" placeholder="OW1:..."></textarea><div class="r"><button data-g="imp">Kodu yükle</button><button data-g="pick">Dosya seç</button></div>'+
      '<input type="file" id="owgfile" accept=".json,.txt,application/json,text/plain" style="display:none"><p id="owgmsg"></p><button class="w" data-g="x">Kapat</button>',function(k,o){
        var msg=o.querySelector('#owgmsg');
        if(k==='x'){close(box);return;}
        if(k==='copy'){var t=o.querySelector('#owgcode');t.select();var ok=false;try{if(navigator.clipboard){navigator.clipboard.writeText(code);ok=true;}else ok=document.execCommand('copy');}catch(e){}msg.textContent=ok?'Kopyalandı. Notlarına ya da bir mesaja yapıştırıp sakla.':'Kodu seçip elle kopyala.';}
        if(k==='file'){var d=new Date(),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({game:'OTHERWISE demo',code:code})],{type:'application/json'}));
          a.download='otherwise-kayit-'+d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()+'.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);msg.textContent='Dosya indirildi.';}
        if(k==='pick')o.querySelector('#owgfile').click();
        if(k==='imp')doImp(o.querySelector('#owgin2').value,msg);});
    box.querySelector('#owgfile').addEventListener('change',function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){doImp(String(r.result),box.querySelector('#owgmsg'));};r.readAsText(f);});}
  function doImp(code,msg){var keep;try{keep=SAVE_KEYS.map(function(k){return [k,localStorage.getItem(k)];});var t=importCode(code);G.importing=true;msg.textContent='Kayıt yüklendi ('+new Date(t).toLocaleString('tr-TR')+'). Sayfa yenileniyor…';setTimeout(function(){location.reload();},900);}
    catch(e){if(keep)keep.forEach(function(x){if(x[1]!=null)localStorage.setItem(x[0],x[1]);});msg.textContent='Bu kod okunamadı. Kodun tamamını yapıştırdığından emin ol.';}}
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}
  var G=window.OWGuard={locked:false,counting:true,importing:false,openSettings:settings,openBackup:backup,check:check,exportCode:exportCode,importCode:importCode,state:load};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',check);else check();
})();
