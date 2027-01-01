/* Sincronización de los equipos. Cada equipo trabaja con su propia copia y funciona sin internet.
   save() anota qué cambió; los cambios se mandan a un registro en la cuenta de Google del negocio
   y de ahí los toman los demás equipos, en el mismo orden para todos.

   S._z = {dev: este equipo, rev: último lote recibido, b: último lote propio, env: último lote enviado, out: lotes por confirmar}
   Va dentro de S para que los datos y lo pendiente se guarden juntos o no se guarde ninguno.
   TD.rol: 'caja' (cobra), 'cocina' (solo pedidos) o 'consulta' (todo menos cobrar). Sin rol, la app trabaja sola. */
var prev={},sT=null,sYa=false,sErr='',sFalla=0,rePend=false,TOPE=3200000,SEP=1e6;
function esCaja(){return !TD.rol||TD.rol=='caja'}
function dePedidos(){return TD.rol=='cocina'}
var LISTAS={p:['products',function(p){return p.id}],v:['sales',function(s){return s.id+'-'+s.ts}],c:['cli',function(c){return c.id}],h:['shifts',function(h){return h.ts}],o:['open',function(o){return o.id}],k:['coc',function(k){return k.id}],g:['gastos',function(g){return g.id}],w:['web',function(w){return w.id}]};
function plano(){
 var m={};
 Object.keys(LISTAS).forEach(function(t){(S[LISTAS[t][0]]||[]).forEach(function(o){m[t+':'+LISTAS[t][1](o)]=o})});
 m['x:shift']={d:S.shift||null};m['x:cats']={d:S.cats||[]};m['x:borr']={d:S.borr||[]};m['x:cfg']={d:S.cfg||{}};m['x:logo']={d:S.logo||''};
 return m}
// "sy" es de cada equipo: dice si ya mandó ese cliente a las tarjetas digitales.
function foto(o){return JSON.stringify(o,function(k,v){return k=='sy'?undefined:v})}
function fotos(){var m=plano(),f={};Object.keys(m).forEach(function(k){f[k]=foto(m[k])});return f}

/* La llama save() antes de guardar. Anota los cambios y devuelve cómo confirmarlos o deshacerlos. */
function anotar(){
 var z=S._z;if(!z)return null;
 var act=fotos(),ops=[];
 Object.keys(act).forEach(function(k){
  if(act[k]===prev[k])return;
  var n=JSON.parse(act[k]);if(!prev[k])return ops.push({k:k,n:1,s:n});
  var a=JSON.parse(prev[k]),op={k:k},s={},hay=0;
  Object.keys(Object.assign({},a,n)).forEach(function(c){
   if(JSON.stringify(a[c])===JSON.stringify(n[c]))return;
   // Las existencias viajan como suma o resta: así una venta y un ajuste hechos a la vez cuentan los dos.
   if(k[0]=='p'&&c=='stock')op.i=(n.stock||0)-(a.stock||0);
   else{s[c]=n[c]===undefined?null:n[c];hay=1}});
  if(hay)op.s=s;if(hay||op.i)ops.push(op)});
 Object.keys(prev).forEach(function(k){if(!act[k])ops.push({k:k,x:1})});
 var antes=JSON.stringify([z.b,z.out]);
 ops.forEach(function(op){
  var l=z.out[z.out.length-1],n=JSON.stringify(op).length;
  if(!l||l.b<=z.env||l.n+n>30000){l={b:++z.b,n:0,ops:[]};z.out.push(l)}
  l.ops.push(op);l.n+=n+1});
 return{ok:function(){prev=act;if(ops.length)pronto(250);pintaEst()},no:function(){var a=JSON.parse(antes);z.b=a[0];z.out=a[1]}}}

function crudo(){try{localStorage.setItem(K,JSON.stringify(S));saveErr=false}catch(e){saveErr=true}return !saveErr}
function pendientes(){var p={};S._z.out.forEach(function(l){l.ops.forEach(function(op){Object.keys(op.s||{}).forEach(function(c){p[op.k+'|'+c]=1})})});return p}

function aplicar(op,m,pend,av){
 var k=op.k,t=k[0],id=k.slice(2);
 if(dePedidos()&&t!='k'&&k!='x:cfg')return; // cocina necesita el PIN
 if(t=='x'){if(!pend[k+'|d']&&op.s){S[id]=op.s.d;m[k]={d:op.s.d}}return}
 if(!LISTAS[t])return;
 var n=LISTAS[t][0],o=m[k];
 if(op.x){if(o){S[n].splice(S[n].indexOf(o),1);delete m[k]}return}
 if(!o){if(!op.n)return;o={};(S[n]=S[n]||[]).push(o);m[k]=o;if(t=='k'&&!op.s.est)av.nuevo=op.s}
 else if(t=='k'&&op.s&&op.s.est==2&&o.est!=2)av.listo=o;
 if(t=='w'&&op.n)av.ped=op.s;
 Object.keys(op.s||{}).forEach(function(c){if(pend[k+'|'+c])return;if(op.s[c]===null)delete o[c];else o[c]=op.s[c]});
 if(op.i)o.stock=(o.stock||0)+op.i}

function recibir(r){
 var z=S._z,m=plano(),pend=pendientes(),av={},toca={},hubo=0;
 r.filas.forEach(function(f){
  if(f[0]!=z.rev+1)return;
  if(f[1]==z.dev){z.out=z.out.filter(function(l){return l.b!=f[2]});pend=pendientes()}
  else f[3].forEach(function(op){aplicar(op,m,pend,av);toca[op.k]=1;hubo=1});
  z.rev=f[0]});
 Object.keys(toca).forEach(function(k){if(m[k])prev[k]=foto(m[k]);else delete prev[k]});
 if(hubo){
  S.sales.sort(function(a,b){return a.ts-b.ts});S.shifts.sort(function(a,b){return a.ts-b.ts});ajustaN();
  cart=cart.filter(function(c){return prod(c.id)});if(cc&&!CL(cc))cc=null;if(tkId&&!(S.open||[]).some(function(o){return o.id==tkId}))tkId=null;
  recortar()}
 crudo();if(hubo)webAlDia();
 if(hubo){if(typeof copiaPronto=='function'&&!dePedidos())copiaPronto();repinta();avisos(av)}
 return hubo}
// La caja lleva la numeración de los tickets; los demás equipos usan números muy altos para no repetir.
function ajustaN(){
 if(TD.rol!='caja')return;
 var x=S.n<SEP?S.n:100;['products','sales','cli','open','gastos'].forEach(function(l){(S[l]||[]).forEach(function(o){if(o.id<SEP&&o.id>x)x=o.id})});S.n=x}
// El navegador tiene un espacio limitado: si se llena, este equipo olvida las ventas más antiguas, que siguen en Google.
function recortar(){
 if(S._z.out.length)return;var n=JSON.stringify(S).length;if(n<TOPE)return;
 var q=0;while(n>TOPE*.8&&q<S.sales.length-200){n-=JSON.stringify(S.sales[q]).length+1;q++}
 S.sales.splice(0,q).forEach(function(s){delete prev['v:'+s.id+'-'+s.ts]});if(S.sales[0])S.corte=S.sales[0].ts}
function ocupado(){var a=document.activeElement;return $('#modal').style.display=='flex'||(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)&&$('#main').contains(a))}
function repinta(){if(ocupado()){rePend=true;if(tab=='venta'&&$('#tls'))$('#tls').innerHTML=tiles();if(tab=='venta'&&$('#pc'))$('#pc').innerHTML=porCobrar()}else render()}

function pedir(d,url,clave){
 var c=new AbortController(),t=setTimeout(function(){c.abort()},45000);
 return fetch(url||TD.url,{method:'POST',signal:c.signal,body:JSON.stringify(Object.assign({accion:'datos',clave:clave||TD.clave},d))}).then(function(r){return r.json()}).then(function(r){
  clearTimeout(t);
  if(r.ok&&typeof r.rev!='number')r={error:'viejo'};
  if(!r.ok){var e=new Error({clave:'La clave de conexión no es correcta.',viejo:'Falta poner el código nuevo en Google (tarjetas/GUIA.md).',configurar:'Falta ejecutar "configurar" en Google (tarjetas/GUIA.md).',registro:'La hoja de datos de Google no coincide con este equipo. No la edites a mano.'}[r.error]||'Google tuvo un problema. Se reintenta solo.');e.mio=1;throw e}
  return r},function(e){clearTimeout(t);throw e})}
function mensaje(e){return e.mio?e.message:'Sin conexión. Los cambios se mandan al volver el internet.'}

function pronto(ms){clearTimeout(sT);sT=setTimeout(datosSinc,ms)}
// Un equipo que venía de una versión sin gastos, ajustes o pedidos los recupera del registro, una sola vez.
function ponerAlDia(){
 var z=S._z,ops=[],que=z.esq?/^w:/:/^(g:|w:|x:cfg|x:logo)/;sYa=true;
 var lee=function(r){return pedir({dev:z.dev,rev:r,lotes:[]}).then(function(x){
  x.filas.forEach(function(f){if(f[0]<=z.rev&&f[1]!=z.dev)f[3].forEach(function(op){if(que.test(op.k))ops.push(op)})});
  var u=x.filas.length?x.filas[x.filas.length-1][0]:z.rev;return u<z.rev&&x.filas.length?lee(u):0})};
 return lee(0).then(function(){
  sYa=false;if(!S._z||S._z.dev!=z.dev)return false;
  var m=plano(),p=pendientes();ops.forEach(function(op){aplicar(op,m,p,{});if(m[op.k])prev[op.k]=foto(m[op.k]);else delete prev[op.k]});
  S._z.esq=3;crudo();if(ops.length)repinta();return datosSinc()
 }).catch(function(e){sYa=false;sErr=mensaje(e);sFalla++;pintaEst();pronto(Math.min(60000,5000*sFalla));return false})}
function datosSinc(){
 if(!S._z||sYa)return Promise.resolve(false);
 if(!(S._z.esq>=3)){clearTimeout(sT);return ponerAlDia()}
 clearTimeout(sT);
 var z=S._z,l=z.out.slice(0,6);
 if(l.length){z.env=Math.max(z.env,l[l.length-1].b);if(!crudo()){pronto(15000);return Promise.resolve(false)}}
 sYa=true;
 return pedir({dev:z.dev,rev:z.rev,lotes:l.map(function(x){return{b:x.b,ops:x.ops}})}).then(function(r){
  sYa=false;if(!S._z||S._z.dev!=z.dev)return false;
  sErr='';sFalla=0;TD.ult=Date.now();
  if(TD.rol=='caja'&&r.caja&&r.caja!=z.dev){TD.rol='consulta';tab='rep';saveTD();modal('<h3>Este equipo ya no es la caja</h3><p>Otro equipo quedó como caja. Aquí puedes consultar todo, pero no cobrar.</p><button class="btn pri big" onclick="closeM();render()">Entendido</button>')}
  recibir(r);
  z=S._z;var sigue=r.mas||z.out.length;z.lista=!r.mas;pintaEst();
  if(!r.mas&&TD.rol=='caja'){if(!z.out.length){catalogo2();catalogo3();horario1()}sincPronto();pubTienda()}
  pronto(sigue?100:cada());return true;
 }).catch(function(e){sYa=false;sErr=mensaje(e);sFalla++;pintaEst();pronto(Math.min(60000,5000*sFalla));return false})}
// Cada cuánto se preguntan novedades. Lo propio se manda al momento.
function cada(){return document.hidden?60000:TD.rol=='cocina'?4000:TD.rol=='caja'?10000:15000}
window.addEventListener('online',function(){pronto(300)});
document.addEventListener('visibilitychange',function(){if(!document.hidden&&S._z)pronto(300)});
// Si la app está abierta en dos pestañas, la otra toma lo que esta guardó.
window.addEventListener('storage',function(e){
 if(e.key==KW&&e.newValue){try{TD=Object.assign(TD,JSON.parse(e.newValue))}catch(x){}}
 if(e.key!=K||!e.newValue)return;try{S=JSON.parse(e.newValue)}catch(x){return}
 prev=S._z?fotos():{};cart=cart.filter(function(c){return prod(c.id)});if(cc&&!CL(cc))cc=null;repinta()});

/* Estado a la vista, en el menú */
function est(){return !S._z?['no','Sin conectar']:sErr?['mal','Sin conexión']:S._z&&S._z.out.length?['va','Enviando']:['bien','Al día']}
function pintaEst(){var e=$('#est');if(e){var x=est();e.className='est '+x[0];e.lastChild.textContent=x[1]}}

/* Conectar un equipo */
var ROLES=[['caja','Caja','Toma pedidos y cobra. Solo puede haber una.'],['cocina','Cocina','Muestra los pedidos por preparar.'],['consulta','Consulta','Reportes, productos y clientes. No cobra.']],rolE='caja';
function codigo(){return btoa(TD.url.replace(/^https:\/\/script\.google\.com\//,'')+'|'+TD.clave).replace(/=+$/,'')}
function deCodigo(t){try{var a=atob(t.trim().replace(/^.*#c=/,'')).split('|');if(a.length==2&&/^\S+\/exec$/.test(a[0])&&a[1])return{url:'https://script.google.com/'+a[0],clave:a[1]}}catch(e){}return null}
function mTD(){rolE=TD.rol||'caja';pTD(TD.url,TD.clave)}
function pTD(u,c){
 var z=S._z,p=z?z.out.reduce(function(a,l){return a+l.ops.length},0):0;
 modal('<h3>Conexión</h3><p class="mut">'+(z?(TD.ult?'Última conexión: '+fd(TD.ult)+'. ':'')+(p?p+' cambio(s) por enviar.':'Todo al día.'):'Conecta este equipo para que todos vean lo mismo.')+'</p>'+
 (sErr||TD.err?'<p class="low">'+E(sErr||TD.err)+'</p>':'')+
 '<label>Código de conexión o dirección del sistema</label><input id="tdu" autocomplete="off" value="'+E(u)+'" oninput="var d=deCodigo(this.value);if(d){this.value=d.url;$(\'#tdc\').value=d.clave}"><label>Clave de conexión</label><input id="tdc" type="password" autocomplete="off" value="'+E(c)+'">'+
 '<label>Este equipo es</label><div class="roles">'+ROLES.map(function(r){return '<button class="btn '+(rolE==r[0]?'pri':'')+'" aria-pressed="'+(rolE==r[0])+'" onclick="rolE=\''+r[0]+'\';pTD($(\'#tdu\').value,$(\'#tdc\').value)">'+r[1]+'</button>'}).join('')+'</div><small class="mut">'+ROLES.find(function(r){return r[0]==rolE})[2]+'</small>'+
 '<button class="btn pri big" onclick="doTD()">'+(z?'Guardar y sincronizar':'Conectar')+'</button>'+
 (z&&!dePedidos()?'<button class="btn big" onclick="mOtro()">Conectar otro equipo</button>':'')+
 (z?'<button class="btn txt bad big" onclick="mQuita()">Desconectar</button>':'')+'<button class="btn txt big" onclick="closeM()">Cerrar</button>')}
function mOtro(){
 modal('<h3>Conectar otro equipo</h3><p>En el otro equipo abre la app, toca <b>Conexión</b> en el menú y pega este código.</p><textarea id="cod" readonly style="'+TAS+';min-height:96px">'+E(codigo())+'</textarea><p class="mut">Con este código se pueden ver y cambiar tus datos. Mándatelo solo a ti y bórralo después.</p><button class="btn pri big" onclick="copiaCod()">Copiar código</button><button class="btn txt big" onclick="mTD()">Volver</button>')}
function copiaCod(){var t=$('#cod');t.select();navigator.clipboard.writeText(t.value).then(function(){toast('Código copiado')},function(){toast(document.execCommand('copy')?'Código copiado':'Selecciona el texto y cópialo')})}

var cx=null; // conexión que espera confirmación
function doTD(){
 var d=deCodigo($('#tdu').value)||{url:$('#tdu').value.trim(),clave:$('#tdc').value.trim()};
 if(!/^https:\/\/script\.google\.com\/\S+\/exec$/.test(d.url))return toast('Pega el código de conexión o la dirección que termina en /exec');
 if(!d.clave)return toast('Escribe la clave de conexión');
 var z=S._z,mismo=z&&d.url==TD.url;cx={url:d.url,clave:d.clave,rol:rolE,mismo:mismo&&(rolE=='cocina')==dePedidos()};
 toast('Conectando…');
 return pedir({dev:z?z.dev:uidNuevo(),rev:0,solo:1},d.url,d.clave).then(function(r){
  cx.sube=!r.rev;
  if(cx.sube&&rolE=='cocina')throw Object.assign(new Error('Conecta primero el equipo que tiene tus productos y ventas.'),{mio:1});
  var av=[];
  if(!cx.mismo){
   if(z&&z.out.length)throw Object.assign(new Error('Este equipo tiene cambios por enviar. Espera a que diga "Al día" y vuelve a intentarlo.'),{mio:1});
   if(cx.sube)av.push('Se subirán los datos de este equipo: <b>'+resumen(S.products.length,S.sales.length,S.cli.length)+'</b>. Hazlo solo desde el equipo que tiene tus datos verdaderos.');
   else if(!z&&S.sales.length)av.push('Este equipo tiene '+S.sales.length+' venta(s) propias. Se reemplazan por los datos sincronizados. Antes se guarda una copia aquí.')}
  if(rolE=='caja'&&r.caja&&!(z&&r.caja==z.dev))av.push('Ya hay otra caja conectada. Si sigues, este equipo será la caja y el otro dejará de cobrar.');
  if(!av.length)return unir();
  modal('<h3>Antes de conectar</h3>'+av.map(function(t){return '<p>'+t+'</p>'}).join('')+'<button class="btn pri big" onclick="unir()">Continuar</button><button class="btn txt big" onclick="mTD()">Cancelar</button>');
 }).catch(function(e){modal('<h3>No se pudo conectar</h3><p>'+E(e.mio?e.message:'Revisa el internet y que el código esté completo.')+'</p><button class="btn pri big" onclick="mTD()">Volver</button>')})}
function unir(){
 var c=cx,antes=S,antesTD=TD;cx=null;
 var sigue=function(){
  TD=Object.assign({},TD,{url:c.url,clave:c.clave,rol:c.rol,err:'',todos:0});
  if(!c.mismo){
   if(!c.sube)S={n:100,shift:null,shifts:[],sales:[],products:[],cli:[]};
   else S=JSON.parse(JSON.stringify(S));
   S._z={dev:uidNuevo(),rev:0,b:0,env:0,out:[],esq:3};prev={};
   if(!c.sube)prev=fotos();
   S.cli.forEach(function(x){delete x.sy});limpiar()}
  if(c.rol!='caja'&&S.n<SEP)S.n=SEP*(1+Math.floor(Math.random()*9e6));
  ajustaN();
  if(!saveTD()||!save()){S=antes;TD=antesTD;saveTD();prev=S._z?fotos():{};return modal('<h3>No se pudo conectar</h3><p>Este navegador no tiene espacio para guardar los datos.</p><button class="btn pri big" onclick="closeM()">Entendido</button>')}
  try{navigator.storage.persist()}catch(e){}
  tab={caja:'venta',cocina:'coc',consulta:'rep'}[c.rol];closeM();render();
  var fin=function(){toast(sErr||'Equipo conectado')};
  if(c.rol!='caja')return datosSinc().then(fin);
  return pedir({dev:S._z.dev,rev:0,solo:1,tomar:1}).then(datosSinc,function(e){sErr=mensaje(e);TD.rol='consulta';saveTD();tab='rep';render()}).then(fin)};
 return c.mismo?sigue():guardarCopia('Antes de conectar').then(sigue)}
function mQuita(){modal('<h3>¿Desconectar este equipo?</h3><p>Los datos se quedan aquí, pero dejará de mandar y recibir cambios.</p>'+(S._z&&S._z.out.length?'<p class="low">Hay cambios que todavía no llegan a los demás equipos.</p>':'')+'<button class="btn bad big" onclick="quitaTD()">Sí, desconectar</button><button class="btn txt big" onclick="mTD()">Cancelar</button>')}
function quitaTD(){var c=dePedidos();TD={url:'',clave:'',ult:0,err:'',todos:0};saveTD();delete S._z;prev={};sErr='';if(c){localStorage.removeItem(K);return location.reload()}if(S.n>=SEP){TD.rol='caja';ajustaN();delete TD.rol}save();tab='venta';closeM();render();toast('Equipo desconectado')}

if(TD.rol=='consulta')tab='rep';
if(S._z){prev=fotos();ajustaN();pronto(400)}
