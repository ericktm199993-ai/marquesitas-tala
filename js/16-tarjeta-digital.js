/* Tarjeta digital: envía los clientes y sus visitas al sistema de tarjetas (tarjetas/Codigo.gs)
   y trae a quienes se registran desde su celular. Sin conectar, la caja funciona igual.
   La dirección y la clave se guardan aparte para que no viajen en los respaldos. */
var KW='tala_pos_tarjeta',TD={url:'',clave:'',ult:0,err:'',todos:0},tdT=null,tdYa=false;
try{TD=Object.assign(TD,JSON.parse(localStorage.getItem(KW)))}catch(e){}
function saveTD(){try{localStorage.setItem(KW,JSON.stringify(TD));return true}catch(e){return false}}
function firmaCli(c){return JSON.stringify([c.name,c.ph||'',c.v.length])}
function porEnviar(){return S.cli.filter(function(c){return c.sy!==firmaCli(c)})}
function uidNuevo(){return Array.from(crypto.getRandomValues(new Uint8Array(16))).map(function(b){return b.toString(16).padStart(2,'0')}).join('')}
// La llama save(): solo sale a internet si hay algo pendiente.
// Con varios equipos, solo la caja habla con las tarjetas, y ya con los datos completos.
function tocaTarjetas(){return !!TD.url&&(!TD.rol||(TD.rol=='caja'&&S._z&&S._z.lista))}
function sincPronto(){if(!tocaTarjetas())return;clearTimeout(tdT);tdT=setTimeout(function(){if(porEnviar().length||(S.borr||[]).length)sincronizar()},1500)}
function sincronizar(){
 if(!tocaTarjetas()||!TD.clave||tdYa)return Promise.resolve(false);
 tdYa=true;
 var l=porEnviar().slice(0,100),bo=(S.borr||[]).slice(0,100),todos=TD.todos;
 l.forEach(function(c){if(!c.uid)c.uid=uidNuevo()});
 var env=l.map(function(c){return{uid:c.uid,f:firmaCli(c)}});
 return fetch(TD.url,{method:'POST',body:JSON.stringify({clave:TD.clave,todos:todos?1:0,borrar:bo,clientes:l.map(function(c){return{uid:c.uid,n:c.name,ph:c.ph||'',v:c.v.length}})})})
 .then(function(r){return r.json()}).then(function(r){
  if(!r.ok)throw new Error(r.error=='clave'?'La clave de conexión no es correcta.':'El sistema de tarjetas tuvo un problema.');
  var cambio=bo.length>0,n=0;
  S.borr=(S.borr||[]).filter(function(u){return bo.indexOf(u)<0});
  env.forEach(function(e){var c=S.cli.find(function(x){return x.uid==e.uid}),a=r.res[e.uid];if(!c||!a)return;c.uid=a.uid;c.tk=a.enlace;c.sy=e.f;cambio=true});
  (r.nuevos||[]).forEach(function(w){
   if((S.borr||[]).indexOf(w.uid)>=0)return;
   var c=S.cli.find(function(x){return x.uid==w.uid})||(w.ph&&S.cli.find(function(x){return x.ph==w.ph}));
   if(c){if(c.uid!=w.uid||c.tk!=w.enlace){c.uid=w.uid;c.tk=w.enlace;cambio=true}if(!todos)c.sy='';return}
   S.cli.push({id:++S.n,name:w.n,ph:w.ph,v:zeros(w.v),uid:w.uid,tk:w.enlace});n++;cambio=true});
  TD.ult=Date.now();TD.todos=0;TD.err=r.pendientes?'Hay '+r.pendientes+' tarjeta(s) de Google Wallet por actualizar. Se reintenta solo.':'';
  tdYa=false;saveTD();
  if(cambio||porEnviar().length)save();
  if(n){if(tab=='cli'&&$('#modal').style.display!='flex')render();toast(n+(n==1?' cliente nuevo':' clientes nuevos')+' con tarjeta digital')}
  return true;
 }).catch(function(e){tdYa=false;TD.err=e instanceof TypeError||e instanceof SyntaxError?'No se pudo conectar. Se reintenta solo.':e.message;saveTD();return false});
}
window.addEventListener('online',function(){sincronizar()});
setInterval(function(){sincronizar()},120000);
setTimeout(function(){sincronizar()},1500);

function copiaReg(){navigator.clipboard.writeText(TD.url).then(function(){toast('Enlace copiado')},function(){toast('Copia la dirección del recuadro')})}
function enlaceCli(c){return TD.url&&c.tk?TD.url+'?t='+encodeURIComponent(c.tk):''}
