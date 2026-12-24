/* OTHERWISE demo: save backup. Shared by the hub, the island and the Gene Lab.
   Everything stays in this browser (localStorage). Nothing is sent anywhere. */
(function(){
  'use strict';
  var SAVE_KEYS=['otherwise-wallet','otherwise-island','otherwise-genelab','otherwise-settings','otherwise-arena','otherwise-battle','otherwise-hero'];
  try{localStorage.removeItem('otherwise-parent');}catch(e){} // the old time limit is gone
  var css=document.createElement('style');
  css.textContent='.owg{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(6,5,24,.86);font:15px/1.45 system-ui,sans-serif;color:#eef}'+
   '.owg>div{width:min(460px,92vw);max-height:90vh;overflow:auto;background:#16123a;border:1px solid rgba(201,162,255,.5);border-radius:18px;padding:18px 20px;box-shadow:0 10px 40px rgba(0,0,0,.5)}'+
   '.owg h2{margin:0 0 6px;font-size:20px}.owg p{margin:6px 0}.owg small{opacity:.75}.owg .r{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}'+
   '.owg button{font:700 14px system-ui,sans-serif;color:#eef;background:#2a2160;border:1px solid rgba(201,162,255,.55);border-radius:12px;min-height:40px;padding:0 14px;cursor:pointer}'+
   '.owg button.on{background:#5b2fa0}.owg button.w{width:100%;margin-top:8px}.owg input,.owg textarea{font:15px system-ui,sans-serif;width:100%;box-sizing:border-box;background:#0d0a26;color:#eef;border:1px solid rgba(201,162,255,.5);border-radius:10px;padding:8px}'+
   '.owg textarea{height:90px;font-size:12px;word-break:break-all}.owg .bar{height:10px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}.owg .bar i{display:block;height:100%;background:linear-gradient(90deg,#3ff0d0,#c9a2ff)}';
  (document.head||document.documentElement).appendChild(css);
  var box=null;
  function modal(html,bind,lock){var o=document.createElement('div');o.className='owg';o.innerHTML='<div>'+html+'</div>';document.body.appendChild(o);
    o.querySelectorAll('[data-g]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();bind&&bind(b.getAttribute('data-g'),o);});});
    ['keydown','keyup'].forEach(function(t){o.addEventListener(t,function(e){e.stopPropagation();});});
    if(!lock)o.addEventListener('click',function(e){if(e.target===o)close(o);});return o;}
  function close(o){if(o&&o.parentNode)o.parentNode.removeChild(o);if(o===box)box=null;}
  // save backup: a code (or file) with every OTHERWISE key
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
  var G=window.OWGuard={importing:false,openBackup:backup,exportCode:exportCode,importCode:importCode};
})();
