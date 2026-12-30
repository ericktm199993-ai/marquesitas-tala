/* Pantalla de cocina. S.coc = [{id, n: título, ts, items:[{n,o,q}], est, sid: venta, tid: ticket abierto}]
   est: 0 por preparar, 2 terminado, 9 cancelado. Una cantidad negativa pide quitar algo ya enviado. */
var LLAVE=function(c){return c.id+'|'+(c.opt||'')};
function lleva(l){var m={};l.forEach(function(c){m[LLAVE(c)]=(m[LLAVE(c)]||0)+c.qty});return m}
// Manda solo la diferencia entre lo que lleva el ticket y lo que cocina ya recibió.
function aCocina(titulo,l,ya,ref){
 if(TD.rol!='caja')return false;
 var m=lleva(l),nm={},items=[];
 l.forEach(function(c){nm[LLAVE(c)]=1});
 Object.keys(Object.assign({},ya,m)).forEach(function(k){
  var q=(m[k]||0)-((ya[k]&&ya[k].q)||0);if(!q)return;
  var i=k.indexOf('|'),p=prod(+k.slice(0,i));items.push({n:p?p.name:(ya[k]||{}).n||'Producto',o:k.slice(i+1),q:q})});
 if(!items.length)return false;
 var id=Date.now();S.coc=(S.coc||[]).filter(function(o){return o.id>id-2*864e5});
 while(S.coc.some(function(o){return o.id==id}))id++;
 S.coc.push(Object.assign({id:id,n:titulo,ts:Date.now(),items:items,est:0},ref));return true}
function enviado(l){var m=lleva(l),r={};Object.keys(m).forEach(function(k){var p=prod(+k.split('|')[0]);r[k]={q:m[k],n:p?p.name:''}});return r}

function vCoc(){
 var l=(S.coc||[]).filter(function(o){return o.est!=2&&!o.vis}).sort(function(a,b){return a.ts-b.ts}),now=Date.now();
 return '<div class="cab"><h2>Cocina'+(l.length?' <span class="mut">'+l.length+'</span>':'')+'</h2><button class="btn txt" onclick="mListos()">Terminados</button><button class="btn txt" onclick="sonar()">'+(son?'Sonido activado':'Activar sonido')+'</button>'+(dePedidos()?'<button class="btn txt" onclick="conPin(mTD)">Conexión</button>':'')+'</div>'+
 (sErr?'<div class="card low" style="margin-bottom:14px">Sin conexión. Los pedidos nuevos no están llegando a esta pantalla.</div>':'')+
 (l.length?'<div class="coc">'+l.map(function(o){var mi=Math.max(0,Math.floor((now-o.ts)/6e4)),c=o.est==9;
  return '<div class="card ped '+(c?'can':'')+'"><div class="ren"><b class="pn">'+E(o.n)+'</b><span class="'+(mi>=10?'low':'mut')+'">'+(mi?mi+' min':'Ahora')+'</span></div>'+(c?'<p class="low">Pedido cancelado</p>':'')+(o.nota?'<p style="margin:6px 0"><b>Nota:</b> '+E(o.nota)+'</p>':'')+
  o.items.map(function(i){return '<div class="pi '+(i.q<0?'low':'')+'"><b>'+Math.abs(i.q)+'</b><span>'+(i.q<0?'Quitar: ':'')+'<span class="min b">'+E(i.n)+'</span>'+(i.o&&i.o!='REGALO'?'<small>'+E(i.o)+'</small>':'')+'</span></div>'}).join('')+
  '<button class="btn '+(c?'':'pri')+' big" onclick="listo('+o.id+')">'+(c?'Entendido':'Listo')+'</button></div>'}).join('')+'</div>':'<p class="vac" style="min-height:50vh">No hay pedidos por preparar.</p>')}
function listo(id){var o=S.coc.find(function(x){return x.id==id});if(o){if(o.est==9)o.vis=1;else{o.est=2;o.fin=Date.now()}save();webAlDia()}render()}
function mListos(){var l=(S.coc||[]).filter(function(o){return o.est==2}).sort(function(a,b){return b.fin-a.fin}).slice(0,15);
 modal('<h3>Pedidos terminados</h3>'+(l.map(function(o){return '<div class="ln"><span class="n"><b>'+E(o.n)+'</b><br><small class="mut">'+fd(o.fin)+' · '+o.items.map(function(i){return i.q+' × '+E(i.n.toLowerCase())}).join(', ')+'</small></span><button class="btn" onclick="regresa('+o.id+')">Regresar</button></div>'}).join('')||'<p class="mut">Todavía no hay pedidos terminados.</p>')+'<button class="btn txt big" onclick="closeM()">Cerrar</button>')}
function regresa(id){var o=S.coc.find(function(x){return x.id==id});if(o){o.est=0;save()}closeM();render()}

/* Avisos. El navegador solo permite sonido después de tocar la pantalla. */
var son=null,luz=null;
function sonar(){sonar.no=!!son;if(son){son.close();son=null}else{var A=window.AudioContext||window.webkitAudioContext;if(!A)return toast('Este equipo no permite sonido');son=new A();tono()}render()}
function tono(){if(!son)return;son.resume();[0,.22].forEach(function(t,i){var o=son.createOscillator(),g=son.createGain(),x=son.currentTime+t;o.frequency.value=i?988:784;g.gain.setValueAtTime(.35,x);g.gain.exponentialRampToValueAtTime(.001,x+.4);o.connect(g);g.connect(son.destination);o.start(x);o.stop(x+.42)})}
function avisos(a){if(a.nuevo&&tab=='coc')tono();if(a.listo&&TD.rol=='caja')toast('Pedido '+a.listo.n+' listo');if(a.ped&&TD.rol=='caja'){tono();toast('Pedido por internet P-'+a.ped.id+' de '+a.ped.n)}}
// En cocina, y en la caja mientras recibe pedidos por internet, la pantalla se mantiene encendida.
function despierta(){if(!(dePedidos()||(TD.rol=='caja'&&S.shift&&cfg('web').on))||luz||!navigator.wakeLock||document.hidden)return;navigator.wakeLock.request('screen').then(function(l){luz=l;l.addEventListener('release',function(){luz=null})},function(){})}
document.addEventListener('visibilitychange',despierta);document.addEventListener('click',despierta);
setInterval(function(){despierta();if(tab=='coc'&&!ocupado())render()},30000);
