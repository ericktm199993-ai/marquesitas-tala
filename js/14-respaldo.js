var TAS='width:100%;min-height:160px;font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--ln);border-radius:12px;padding:10px';

/* Copias automáticas: una por día en IndexedDB (aparte de los datos de uso diario),
   más una copia antes de cada acción que reemplaza datos. */
var DIAS=14,ANTES=5,copT=null,copErr=false,copBD=null;
function abrirBD(){
 if(!copBD)copBD=new Promise(function(ok,no){
  var r=indexedDB.open('tala_respaldos',1);
  r.onupgradeneeded=function(){r.result.createObjectStore('copias',{keyPath:'k'})};
  r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)};
 }).catch(function(e){copBD=null;throw e});
 return copBD;
}
function guardarCopia(antes){
 var now=Date.now(),c={k:antes?'antes-'+now:'dia-'+dk(now),ts:now,nota:antes||'',txt:JSON.stringify(S),np:S.products.length,nv:S.sales.length,nc:(S.cli||[]).length};
 return abrirBD().then(function(bd){return new Promise(function(ok,no){
  var t=bd.transaction('copias','readwrite'),a=t.objectStore('copias');
  a.put(c);
  a.getAllKeys().onsuccess=function(e){
   [['dia-',DIAS],['antes-',ANTES]].forEach(function(x){
    e.target.result.filter(function(k){return k.indexOf(x[0])==0}).sort().slice(0,-x[1]).forEach(function(k){a.delete(k)})});
  };
  t.oncomplete=ok;t.onerror=t.onabort=function(){no(t.error)};
 })}).then(function(){copErr=false},function(){copErr=true});
}
function leerCopias(){return abrirBD().then(function(bd){return new Promise(function(ok,no){var r=bd.transaction('copias').objectStore('copias').getAll();r.onsuccess=function(){ok(r.result.sort(function(a,b){return b.ts-a.ts}))};r.onerror=function(){no(r.error)}})})}
// La llama save(): junta varios cambios seguidos en una sola copia.
function copiaPronto(){clearTimeout(copT);copT=setTimeout(function(){copT=null;guardarCopia()},500)}
window.addEventListener('pagehide',function(){if(copT){clearTimeout(copT);copT=null;guardarCopia()}});

/* Archivo de respaldo en Descargas */
var KR='tala_pos_respaldo',RC={ts:0,auto:1};
try{RC=Object.assign(RC,JSON.parse(localStorage.getItem(KR)))}catch(e){}
function saveRC(){try{localStorage.setItem(KR,JSON.stringify(RC))}catch(e){}}
function bajarArchivo(nombre,texto,tipo){
 try{
  var a=document.createElement('a'),u=URL.createObjectURL(new Blob([texto],{type:tipo}));
  a.href=u;a.download=nombre;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},60000);return true;
 }catch(e){return false}
}
function descargar(){
 var d=new Date(),ok=bajarArchivo('respaldo-tala-'+dk(d)+'-'+P(d.getHours())+P(d.getMinutes())+'.json',JSON.stringify(S),'application/json');
 if(ok){RC.ts=Date.now();saveRC()}return ok}
function bajar(){var ok=descargar();render();toast(ok?'Respaldo enviado a Descargas':'No se pudo descargar el respaldo')}

function bk(){
 var viejo=!RC.ts||Date.now()-RC.ts>3*864e5;
 return '<section class="card"><h3>Respaldo de datos</h3><p class="mut" style="margin:6px 0">Hay una copia diaria en este navegador. El archivo es el que sirve si cambias de equipo o se borra el navegador.</p>'+
 '<p class="'+(viejo?'low':'mut')+'" style="margin:6px 0">'+(RC.ts?'Último archivo descargado: '+fd(RC.ts):'Todavía no has descargado ningún archivo.')+'</p>'+
 (copErr?'<p class="low" style="margin:6px 0">No se pudo guardar la última copia automática. Descarga un respaldo.</p>':'')+
 '<label><input type="checkbox" '+(RC.auto?'checked':'')+' onchange="RC.auto=this.checked?1:0;saveRC()"> Descargar un archivo al cerrar turno</label>'+
 '<div class="row"><button class="btn" onclick="bajar()">Descargar respaldo</button><button class="btn txt" onclick="mBk()">Copiar respaldo</button>'+(esCaja()?'<button class="btn txt" onclick="mCop()">Copias automáticas</button><button class="btn txt" onclick="mRs()">Restaurar respaldo</button>':'')+'</div></section>'}
function mBk(){modal('<h3>Respaldo</h3><p class="mut">Copia todo este texto y guárdalo en un lugar seguro (por ejemplo, mándatelo por WhatsApp).</p><textarea id="bkt" readonly style="'+TAS+'">'+E(JSON.stringify(S))+'</textarea><button class="btn pri big" onclick="cpBk()">Copiar</button><button class="btn txt big" onclick="closeM()">Cerrar</button>')}
function cpBk(){var t=$('#bkt');t.select();try{navigator.clipboard.writeText(t.value).then(function(){toast('Respaldo copiado')},function(){document.execCommand('copy');toast('Respaldo copiado')})}catch(e){try{document.execCommand('copy');toast('Respaldo copiado')}catch(x){toast('Selecciona el texto y cópialo')}}}

/* Restaurar */
function leerRespaldo(t){var d=JSON.parse(t);if(!d||!Array.isArray(d.products)||!Array.isArray(d.sales))throw 0;if(!Array.isArray(d.shifts))d.shifts=[];if(!d.cli)d.cli=[];return d}
function restaurar(t){
 var d,antes=S;
 try{d=leerRespaldo(t)}catch(e){return toast('El texto del respaldo no es válido')}
 guardarCopia('Antes de restaurar');
 d.cli.forEach(function(c){delete c.sy});
 // La conexión es de este equipo, no del respaldo.
 delete d._z;if(antes._z){d._z=JSON.parse(JSON.stringify(antes._z));d.n=Math.max(d.n<SEP?d.n:0,antes.n)}
 // Un respaldo de antes de que existieran los ajustes o los gastos no los borra.
 ['cfg','logo','gastos','web'].forEach(function(k){if(d[k]===undefined&&antes[k]!==undefined)d[k]=antes[k]});
 S=d;TD.todos=1;saveTD();var ok=save();if(!ok)S=antes;
 closeM();cart=[];disc=0;cc=null;render();toast(ok?'Respaldo restaurado':'No se pudo guardar el respaldo');
}
function mRs(){modal('<h3>Restaurar respaldo</h3><p class="mut">Elige el archivo del respaldo o pega aquí su texto. Reemplaza los datos de este dispositivo'+(S._z?' y de todos los equipos conectados':'')+'.</p><input id="rsf" type="file" accept=".json,application/json" onchange="leerArchivo(this)"><p id="rsi" class="mut" style="margin:8px 0"></p><textarea id="rst" style="'+TAS+'"></textarea><button class="btn pri big" onclick="doRs()">Restaurar</button><button class="btn txt big" onclick="closeM()">Cancelar</button>')}
function leerArchivo(i){
 var f=i.files[0];if(!f)return;
 f.text().then(function(t){if(!$('#rst'))return;$('#rst').value='';
  try{var d=leerRespaldo(t);$('#rst').value=t;$('#rsi').textContent=resumen(d.products.length,d.sales.length,d.cli.length)}
  catch(e){$('#rsi').textContent='Ese archivo no es un respaldo de la app.'}},function(){toast('No se pudo leer el archivo')});
}
function doRs(){restaurar($('#rst').value)}
function resumen(p,v,c){return p+' productos · '+v+' ventas · '+c+' clientes'}
function mCop(){
 leerCopias().then(function(l){
  modal('<h3>Copias automáticas</h3><p class="mut">Se guardan los últimos '+DIAS+' días con cambios. Viven en este navegador: si se borra, se pierden con él.</p>'+
  (l.length?l.map(function(c){return '<div class="ln"><span class="n">'+(c.nota?E(c.nota)+' · ':'')+fd(c.ts)+'<br><small class="mut">'+resumen(+c.np,+c.nv,+c.nc)+'</small></span><button class="btn" onclick="mCopR(\''+J(c.k)+'\')">Restaurar</button></div>'}).join(''):'<p class="mut">Todavía no hay copias. La primera se guarda con tu próximo cambio.</p>')+
  '<button class="btn txt big" onclick="closeM()">Cerrar</button>');
 },function(){toast('Este navegador no permite copias automáticas')});
}
function buscarCopia(k){return leerCopias().then(function(l){return l.find(function(c){return c.k==k})})}
function mCopR(k){buscarCopia(k).then(function(c){if(!c)return toast('Esa copia ya no existe');modal('<h3>¿Restaurar esta copia?</h3><p>'+fd(c.ts)+'<br>'+resumen(+c.np,+c.nv,+c.nc)+'</p><p class="mut">Reemplaza los datos actuales'+(S._z?' en todos los equipos conectados':'')+'. Antes se guarda una copia de lo que tienes ahora.</p><button class="btn pri big" onclick="doCopR(\''+J(k)+'\')">Sí, restaurar</button><button class="btn txt big" onclick="mCop()">Cancelar</button>')})}
function doCopR(k){buscarCopia(k).then(function(c){if(c)restaurar(c.txt);else toast('Esa copia ya no existe')})}
