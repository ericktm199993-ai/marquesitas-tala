/* Página de pedidos para clientes. El menú y los precios vienen de la caja, a través de la cuenta de Google del negocio.
   El enlace trae qué tienda es (?t=…). Los pedidos hechos y el carrito se recuerdan solo en este teléfono. */
var $=function(s){return document.querySelector(s)},E=function(s){return String(s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})};
var M=function(n){return '$'+Number(n).toFixed(2).replace(/\B(?=(\d{3})+\.)/g,',')};
var ID=(/[?&]t=([\w-]{20,200})/.exec(location.search)||[])[1]||lee('tienda'),URLG='https://script.google.com/macros/s/'+ID+'/exec';
var T=null,C=lee('carrito')||[],P=lee('pedido'),o=null,env=false,reloj=null,DIA=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
if(!Array.isArray(C))C=[];
function lee(k){try{return JSON.parse(localStorage.getItem('tala_web_'+k))}catch(e){return null}}
function pon(k,v){try{if(v==null)localStorage.removeItem('tala_web_'+k);else localStorage.setItem('tala_web_'+k,JSON.stringify(v))}catch(e){}}
function aviso(t){var a=$('#av');a.textContent=t;a.className='si';clearTimeout(aviso.t);aviso.t=setTimeout(function(){a.className=''},2600)}
function pide(d){var c=new AbortController(),t=setTimeout(function(){c.abort()},40000);return fetch(URLG,{method:'POST',signal:c.signal,body:JSON.stringify(d)}).then(function(r){return r.json()}).finally(function(){clearTimeout(t)})}

/* Movimiento. Si el teléfono pide menos movimiento, todo aparece quieto. */
var QUIETO=matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window),vistos={};
function late(e,c){if(!e||QUIETO)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c)}
// Cada producto entra una sola vez, al llegar a la pantalla.
var mira=QUIETO?null:new IntersectionObserver(function(l){var n=0;l.forEach(function(x){if(!x.isIntersecting)return;var e=x.target;mira.unobserve(e);vistos[e.dataset.v]=1;e.style.animationDelay=Math.min(n++,7)*55+'ms';e.classList.add('llega');e.classList.remove('esp')})},{rootMargin:'0px 0px -20px'});
function entran(){if(!mira||HOLA)return;mira.disconnect();document.querySelectorAll('#m [data-v]').forEach(function(e){if(!vistos[e.dataset.v]){e.classList.add('esp');mira.observe(e)}})}
// La página siempre abre desde arriba, aunque antes se haya quedado en otra parte.
try{history.scrollRestoration='manual'}catch(e){}
if(location.hash)history.replaceState(null,'',location.pathname+location.search);
window.scrollTo(0,0);
function irCat(i){var h=$('#c'+i);if(h)h.scrollIntoView({behavior:QUIETO?'auto':'smooth'});return false}
/* Bienvenida: primero solo el logo y el nombre en grande; luego suben a su lugar y el menú aparece con un desenfoque que se aclara.
   Se toca para saltarla. Quien vuelve a ver un pedido en curso entra directo. */
var HOLA=!(P&&P.num&&P.est<3);
(function(){
 var B=document.body,b=$('#brand'),fg=$('#brand .fig'),nm=$('#marca'),v=$('#velo'),t0,fin=false;
 function quita(){B.classList.remove('hola','arma');fg.style.transform=nm.style.transform='';v.remove();removeEventListener('resize',centra)}
 function centra(){
  // El nombre mide media pantalla y la T casi lo mismo, con aire entre los dos. El dibujo ocupa del 21 al 93 % de su recuadro.
  fg.style.transform=nm.style.transform='none';
  var f=fg.getBoundingClientRect(),n=nm.getBoundingClientRect(),W=document.documentElement.clientWidth,H=innerHeight,
   an=Math.min(W*.48,H*.27,250),fw=an*1.12,ah=an*n.height/n.width,aire=an*.17,y=H*.48-(fw*.72+aire+ah)/2,
   pon=function(e,r,k,cy){e.style.transform='translate('+(W/2-r.left-r.width/2)+'px,'+(cy-r.top-r.height/2)+'px) scale('+k+')'};
  pon(fg,f,fw/f.width,y-fw*.21+fw/2);pon(nm,n,an/n.width,y+fw*.72+aire+ah/2)}
 // Cada paso espera a que termine el anterior, también en un teléfono lento. A los 4 segundos sigue de todos modos.
 function luego(a,f){var t=setTimeout(g,4000),y=false;function g(){if(y)return;y=true;clearTimeout(t);f()}a.onfinish=g}
 function sale(){
  if(fin)return;fin=true;clearTimeout(t0);HOLA=false;window.scrollTo(0,0);
  if(QUIETO)return quita();
  var sube=function(e){var de=e.style.transform;e.style.transform='';return e.animate([{transform:de},{transform:'none'}],{duration:1000,easing:'cubic-bezier(.65,0,.2,1)'})};
  B.classList.add('pasa');sube(fg);
  luego(sube(nm),function(){
   // El menú se enfoca de arriba hacia abajo. Solo se anima lo que se ve, para que no se trabe en teléfonos sencillos.
   var a=null;Array.from(document.querySelectorAll('#cd>*,#m>*')).forEach(function(e){
    var y=e.getBoundingClientRect().top;if(y>innerHeight)return;if(e.dataset.v)vistos[e.dataset.v]=1;
    a=e.animate([{opacity:0,filter:'blur(16px)',transform:'translateY(-22px)'},{opacity:1,filter:'blur(0px)',transform:'none'}],{duration:1000,delay:Math.max(0,y-b.getBoundingClientRect().bottom)*.75,easing:'cubic-bezier(.25,.6,.3,1)',fill:'backwards'})});
   v.style.display='none';entran();
   var f=function(){quita();B.classList.remove('pasa')};if(a)luego(a,f);else f()})}
 if(!HOLA)return quita();
 centra();addEventListener('resize',centra);v.onclick=b.onclick=sale;
 // Espera la letra del nombre, sin detenerse si el internet es lento.
 var ya=false,arma=function(){if(ya||fin)return;ya=true;centra();B.classList.add('arma');t0=setTimeout(sale,QUIETO?2000:7000)};
 $('#marca').addEventListener('animationend',function(e){if(e.target==this&&!fin){clearTimeout(t0);t0=setTimeout(sale,900)}});
 setTimeout(arma,1200);if(document.fonts&&document.fonts.load)document.fonts.load('100px Marcellus').then(arma,arma);else arma()})();
// Marca en la barra la categoría que se está viendo.
var espia=0;
function marcaCat(){espia=0;var a=null;document.querySelectorAll('#m h2[id]').forEach(function(h){if(!a||h.getBoundingClientRect().top<130)a=h});
 document.querySelectorAll('.cats a').forEach(function(l){var si=!!a&&l.getAttribute('href')=='#'+a.id;if(si&&!l.classList.contains('on')){var n=l.parentNode;n.scrollTo({left:l.offsetLeft-n.clientWidth/2+l.offsetWidth/2,behavior:QUIETO?'auto':'smooth'})}l.classList.toggle('on',si)})}
addEventListener('scroll',function(){if(!espia)espia=requestAnimationFrame(marcaCat)},{passive:true});
// Una marquesita vuela del botón al pedido.
function vuela(d){
 var b=$('#barra').getBoundingClientRect();if(QUIETO||!d||!b.width)return;
 var f=document.createElement('div');f.className='vuela';f.innerHTML='<svg viewBox="0 0 200 200">'+$('.fig').innerHTML+'</svg>';document.body.append(f);
 var x=d.left+d.width/2-28,y=d.top-14,X=b.left+46,Y=b.top;
 var a=f.animate([{transform:'translate('+x+'px,'+y+'px) scale(.6)',opacity:0},{transform:'translate('+(x+X)/2+'px,'+(Math.min(y,Y)-120)+'px) rotate(-160deg)',opacity:1,offset:.45},{transform:'translate('+X+'px,'+Y+'px) scale(.3) rotate(-360deg)',opacity:.7}],{duration:620,easing:'ease-in-out'});
 a.onfinish=a.oncancel=function(){f.remove();late($('#barra'),'brinca')}}

function abre(h){clearTimeout(cierra.t);$('#hoja').classList.remove('sale');$('#hoja').inert=false;$('#hb').innerHTML=h;$('#hoja').hidden=false;$('#hb').scrollTop=0;document.body.style.overflow='hidden'}
function cierra(){
 var h=$('#hoja');document.body.style.overflow='';if(h.hidden)return;
 if(QUIETO)return void(h.hidden=true);
 h.inert=true;h.classList.add('sale');clearTimeout(cierra.t);cierra.t=setTimeout(function(){h.hidden=true;h.classList.remove('sale');h.inert=false},200)}
$('#hoja').addEventListener('click',function(e){if(e.target.id=='hoja'&&!env)cierra()});
document.addEventListener('keydown',function(e){if(e.key=='Escape'&&!env)cierra()});

function h12(t){var a=t.split(':'),h=+a[0];return (h%12||12)+(a[1]!='00'?':'+a[1]:'')+(h<12?' am':' pm')}
var MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
// Fecha y hora del local, no las del teléfono.
function ahora(){return new Date(new Date().toLocaleString('en-US',{timeZone:'America/Mexico_City'}))}
function claveD(f){return f.getFullYear()+'-'+('0'+(f.getMonth()+1)).slice(-2)+'-'+('0'+f.getDate()).slice(-2)}
// Horario de una fecha: manda el día especial más reciente (T.esp=[{d,u,h,m}]) y si no hay, el de la semana.
function horDe(f){var k=claveD(f),e=(T.esp||[]).filter(function(x){return x.d<=k&&k<=x.u}).pop();return e?e.h:(T.hor||{})[f.getDay()]}
function proxima(){
 var f=ahora(),ya=('0'+f.getHours()).slice(-2)+':'+('0'+f.getMinutes()).slice(-2),x=horDe(f);
 if(x&&ya>=x[0]&&(ya<x[1]||x[1]<x[0]))return '';
 for(var i=0;i<90;i++){x=horDe(f);if(x&&(i||ya<x[0]))return 'Abrimos '+(i==0?'hoy':i==1?'mañana':'el '+DIA[f.getDay()].toLowerCase()+(i>6?' '+f.getDate()+' de '+MES[f.getMonth()]:''))+' a las '+h12(x[0]);f.setDate(f.getDate()+1)}
 return ''}
// Semana resumida: junta los días seguidos con el mismo horario.
function semana(){
 var g=[];[1,2,3,4,5,6,0].forEach(function(d){var x=(T.hor||{})[d],t=x?h12(x[0])+' a '+h12(x[1]):'Cerrado',u=g[g.length-1];if(u&&u.t==t)u.b=d;else g.push({a:d,b:d,t:t})});
 if(!Object.keys(T.hor||{}).length)return '';
 return g.map(function(x){return '<div><span>'+(g.length==1?'Todos los días':x.a==x.b?DIA[x.a]:DIA[x.a]+((x.b||7)-x.a==1?' y ':' a ')+DIA[x.b].toLowerCase())+'</span><span>'+x.t+'</span></div>'}).join('')}
// Días especiales de las próximas tres semanas.
function especiales(){
 var f=ahora(),hoy=claveD(f),m,t;f.setDate(f.getDate()+1);m=claveD(f);f.setDate(f.getDate()+20);t=claveD(f);
 var n=function(k){var x=new Date(k+'T12:00');return k==hoy?'hoy':k==m?'mañana':DIA[x.getDay()].toLowerCase()+' '+x.getDate()+' de '+MES[x.getMonth()]};
 return (T.esp||[]).filter(function(x){return x.u>=hoy&&x.d<=t}).sort(function(a,b){return a.d<b.d?-1:1}).map(function(x){
  var q=x.d==x.u||x.u==hoy?n(x.u):x.d<=hoy?('hasta el '+n(x.u)).replace('el mañana','mañana'):('del '+n(x.d)).replace('del mañana','de mañana')+' al '+n(x.u);
  return '<p class="esp-d"><b>'+E(q.charAt(0).toUpperCase()+q.slice(1))+':</b> '+(x.h?h12(x.h[0])+' a '+h12(x.h[1]):'cerrado')+(x.m?' · '+E(x.m):'')+'</p>'}).join('')}
function cabeza(){
 var px=T.abierta?'':proxima(),x=horDe(ahora()),s=semana();
 // El nombre en dos líneas es dibujo; si el negocio cambia de nombre, se escribe normal.
 if(!/^marquesitas tala$/i.test(T.neg.n.trim()))$('#marca').textContent=T.neg.n;
 // Mientras llega la respuesta (T.rev) no se afirma ni abierto ni cerrado.
 $('#cd').innerHTML='<p>'+(T.rev?'&nbsp;':'<span class="es '+(T.abierta?'si':'')+'">'+(T.abierta?'Abierto':'Cerrado')+'</span>'+(T.abierta?(x?' · Hasta las '+h12(x[1]):''):px?' · '+px:''))+'</p>'+(T.neg.dir?'<p>'+E(T.neg.dir)+'</p>':'')+(s?'<div class="hs">'+s+'</div>':'')+especiales();
 return T.msg?'<div class="av avi">'+E(T.msg)+'</div>':''}
function pinta(){
 var cs=[];T.prods.forEach(function(p){if(cs.indexOf(p.c)<0)cs.push(p.c)});
 var ar=function(c){return T.prods.find(function(p){return p.c==c&&p.a})},de=function(c){return T.prods.filter(function(p){return p.c==c}).sort(function(a,b){return (b.m||0)-(a.m||0)})},va=function(c){return ar(c)?2:/marquesita/i.test(c)?1:0};
 cs.sort(function(a,b){return va(b)-va(a)});
 $('#m').innerHTML=cabeza()+(P&&P.num&&P.est<3?'<button class="b" onclick="verPed()">Ver mi pedido P-'+P.num+'</button>':'')+
 '<nav class="cats" aria-label="Categorías">'+cs.map(function(c,i){return '<a href="#c'+i+'" onclick="return irCat('+i+')">'+E(ar(c)?ar(c).a:c)+'</a>'}).join('')+'</nav>'+
 cs.map(function(c,i){return '<h2 id="c'+i+'" data-v="'+E(c)+'">'+E(ar(c)?ar(c).a:c)+'</h2>'+de(c).map(function(p){return '<button class="p'+(p.a?' dest':'')+'" data-v="'+p.i+'" '+(p.s?'disabled':'')+' onclick="elige('+p.i+')"><span><b>'+E(p.a?'Elige tus ingredientes':p.n)+'</b><small>'+(p.s?'Agotado':p.t?E(p.t):p.a?'Marquesita recién hecha, a tu gusto':p.m?'Al mismo precio que una de un solo sabor':p.x=='m'&&T.ex.m.length?'Agrega tus ingredientes':'')+'</small></span><em>'+M(p.p)+(p.g?' – '+M(p.g):'')+'</em></button>'}).join('')}).join('')+
 (T.ex.m.length?'<h2>Ingredientes para tu marquesita</h2><div class="ing">'+T.ex.m.map(function(x){return E(x.n)+' <small style="color:var(--mut)">+'+M(x.p)+'</small>'}).join(' · ')+'</div>':'');
 entran();marcaCat();barra()}
function barra(){var n=C.reduce(function(a,x){return a+x.q},0),b=$('#barra');b.hidden=!n||!T;if(n&&T)b.innerHTML='<span>Ver mi pedido ('+n+')</span><span>'+M(total())+'</span>'}

/* Elegir producto y opciones. Mismos nombres que usa la caja. */
function pr(i){return T.prods.find(function(p){return p.i==i})}
function unidad(x){var p=pr(x.i),u=p.p;if(p.g&&x.t=='Grande')u=p.g;if(x.j!=null)u+=T.jel[x.j][1];(x.e||[]).forEach(function(i){u+=T.ex[p.x].find(function(y){return y.i==i}).p});return u}
function total(){return Math.round(C.reduce(function(a,x){return a+unidad(x)*x.q},0)*100)/100}
function texto(x){var p=pr(x.i),l=[];if(x.t)l.push(x.t);if(x.a)l.push('Azúcar nivel '+x.a);if(p.k)l.push(x.k?'Con picante':'Sin picante');if(x.j!=null)l.push(T.jel[x.j][0]);(x.e||[]).forEach(function(i){l.push(T.ex[p.x].find(function(y){return y.i==i}).n)});return l.join(' · ')}
function vale(x){var p=pr(x&&x.i);if(!p||p.s)return false;if(!!p.g!=!!x.t||!!p.d!=!!x.a||!!p.k!=(x.k===0||x.k===1))return false;if(x.j!=null&&(!p.d||!T.jel[x.j]))return false;return (x.e||[]).every(function(i){return (T.ex[p.x]||[]).some(function(y){return y.i==i})})&&(!p.m||sabs(x).length==2)}
function esSab(i){return (T.sab||[]).indexOf(i)>=0}
function sabs(x){return x.e.filter(esSab)}
function elige(i){var p=pr(i);o={i:i,q:1,e:[]};if(p.g)o.t='Chico';if(p.d){o.a=2;o.j=null}if(p.k)o.k=0;ficha()}
function ops(t,l,s){return '<div class="g">'+t+'</div><div class="op">'+l.map(function(x){return '<button class="'+(s(x[0])?'on':'')+'" aria-pressed="'+!!s(x[0])+'" onclick="'+x[2]+';ficha(1)">'+E(x[1])+'</button>'}).join('')+'</div>'}
function ficha(q){
 var p=pr(o.i),y=$('#hb').scrollTop,ex=(T.ex[p.x]||[]).filter(function(x){return !p.m||!esSab(x.i)}),falta=p.m?2-sabs(o).length:0;
 var h='<h3>'+E(p.a||p.n)+'</h3>'+(p.t?'<p style="color:var(--mut);margin:6px 0 0">'+E(p.t)+'</p>':'')+
 (p.m?ops('Elige dos sabores <small>llevas '+(2-falta)+' de 2</small>',T.ex.z.filter(function(x){return esSab(x.i)}).map(function(x){return[x.i,x.n,'sabor('+x.i+')']}),function(v){return o.e.indexOf(v)>=0}):'')+
 (p.g?ops('Tamaño',[['Chico','Chico '+M(p.p),"o.t='Chico'"],['Grande','Grande '+M(p.g),"o.t='Grande'"]],function(v){return o.t==v}):'')+
 (p.d?ops('Nivel de azúcar <small>1 es menos dulce</small>',[1,2,3].map(function(n){return[n,'Nivel '+n,'o.a='+n]}),function(v){return o.a==v})+ops('Jelly',[[null,'Sin jelly','o.j=null']].concat(T.jel.map(function(j,k){return j&&[k,j[0]+' +'+M(j[1]),'o.j='+k]}).filter(Boolean)),function(v){return o.j===v}):'')+
 (p.k?ops('Picante',[[0,'Sin picante','o.k=0'],[1,'Con picante','o.k=1']],function(v){return o.k==v}):'')+
 (ex.length?ops((p.x=='m'?'Ingredientes':'Extras')+' <small>hasta 8</small>',ex.map(function(x){return[x.i,x.n+' +'+M(x.p),'extra('+x.i+')']}),function(v){return o.e.indexOf(v)>=0}):'')+
 '<div class="l" style="border:0;margin-top:12px"><span>Cantidad</span><div class="q"><button aria-label="Uno menos" onclick="o.q=Math.max(1,o.q-1);ficha(1)">−</button><b>'+o.q+'</b><button aria-label="Uno más" onclick="o.q=Math.min(10,o.q+1);ficha(1)">+</button></div></div>'+
 '<button class="b pri" onclick="agrega()" '+(T.abierta&&!falta?'':'disabled')+'>'+(T.abierta&&falta?'Elige '+(falta==2?'dos sabores':'otro sabor'):T.abierta?'Agregar · '+M(unidad(o)*o.q):T.rev?'Un momento…':'Cerrado por ahora')+'</button><button class="b txt" onclick="cierra()">Volver al menú</button>';
 if(!q)return abre(h);
 // Solo brinca lo que se acaba de tocar.
 var an=Array.from(document.querySelectorAll('#hb .op .on')).map(function(b){return b.textContent}),pa=$('#hb .pri').textContent;
 $('#hb').innerHTML=h;$('#hb').scrollTop=y;
 document.querySelectorAll('#hb .op .on').forEach(function(b){if(an.indexOf(b.textContent)<0)late(b,'brinca')});if($('#hb .pri').textContent!=pa)late($('#hb .pri'),'pulso')}
function extra(i){var k=o.e.indexOf(i);if(k>=0)o.e.splice(k,1);else if(o.e.length<8)o.e.push(i);else aviso('Puedes elegir hasta 8')}
// Al tocar un tercer sabor, reemplaza al último.
function sabor(i){var k=o.e.indexOf(i),s=sabs(o);if(k>=0)return o.e.splice(k,1);if(s.length==2)o.e.splice(o.e.indexOf(s[1]),1);o.e.push(i)}
function agrega(){
 o.e.sort(function(a,b){return (esSab(b)-esSab(a))||a-b});var f=function(x){return JSON.stringify([x.i,x.t,x.a,x.k,x.j,x.e])},y=C.find(function(x){return f(x)==f(o)});
 if(C.length>=20&&!y)return aviso('Tu pedido ya es muy grande. Llámanos para ayudarte');
 if(y)y.q=Math.min(10,y.q+o.q);else C.push(o);pon('carrito',C);var d=$('#hb .pri').getBoundingClientRect();cierra();barra();vuela(d);aviso('Agregado a tu pedido')}

/* Cuenta y envío */
function guarda(){var d=lee('datos')||{};['n','tel','nota'].forEach(function(k){var i=$('#f_'+k);if(i)d[k]=i.value});pon('datos',d);return d}
function pone(k,d){guarda();C[k].q+=d;if(C[k].q>10)C[k].q=10;if(C[k].q<1)C.splice(k,1);pon('carrito',C);barra();if(C.length)verCuenta(1);else cierra()}
var pago='';
function verCuenta(q){
 var d=lee('datos')||{};if(T.pagos.indexOf(pago)<0)pago=T.pagos[0];var y=$('#hb').scrollTop;
 abre('<h3>Tu pedido</h3>'+C.map(function(x,k){return '<div class="l"><span><b>'+E(pr(x.i).n)+'</b><small>'+E(texto(x))+'</small>'+M(unidad(x)*x.q)+'</span><div class="q"><button aria-label="Quitar uno" onclick="pone('+k+',-1)">−</button><b>'+x.q+'</b><button aria-label="Agregar uno" onclick="pone('+k+',1)">+</button></div></div>'}).join('')+
 '<div class="tot"><span>Total</span><span>'+M(total())+'</span></div>'+
 '<label for="f_n">Tu nombre</label><input id="f_n" autocomplete="name" maxlength="40" value="'+E(d.n||'')+'"><label for="f_tel">Tu WhatsApp (10 dígitos)</label><input id="f_tel" type="tel" inputmode="numeric" autocomplete="tel-national" value="'+E(d.tel||'')+'">'+
 '<div class="g">¿Cómo vas a pagar?</div><div class="op">'+T.pagos.map(function(p){return '<button class="'+(p==pago?'on':'')+'" aria-pressed="'+(p==pago)+'" onclick="guarda();pago=\''+p+'\';verCuenta(1)">'+p+(p=='Transferencia'?'':' al recoger')+'</button>'}).join('')+'</div>'+(pago=='Transferencia'?'<p style="color:var(--mut);margin:8px 0 0">Te damos la cuenta cuando aceptemos tu pedido.</p>':'')+
 '<label for="f_nota">Nota (opcional)</label><textarea id="f_nota" rows="2" maxlength="160" placeholder="Ej. Sin nuez">'+E(d.nota||'')+'</textarea><input id="f_x" class="no" tabindex="-1" autocomplete="off" aria-hidden="true">'+
 '<p class="er" id="er" role="alert"></p><button class="b pri" id="env" onclick="envia()">Hacer pedido</button><p style="color:var(--mut);font-size:14.5px">Después lo confirmas por WhatsApp. Usamos tu nombre y teléfono solo para este pedido.</p><button class="b txt" onclick="guarda();cierra()">Seguir viendo el menú</button>');
 if(q)$('#hb').scrollTop=y}
var ERR={cerrado:'Acabamos de cerrar los pedidos. Inténtalo más tarde.',nombre:'Escribe tu nombre.',telefono:'Revisa tu teléfono: son 10 dígitos.',pago:'Elige otra forma de pago.',muchos:'Recibimos muchos pedidos seguidos. Espera unos minutos.',grande:'Es un pedido muy grande. Escríbenos por WhatsApp.',menu:'El menú cambió. Revisa tu pedido.',precio:'Cambió un precio. Revisa tu pedido.'};
function envia(){
 if(env)return;var d=guarda(),tel=(d.tel||'').replace(/\D/g,''),er=function(t){var e=$('#er');if(e){e.textContent=t;e.scrollIntoView({block:'nearest'})}};
 if(tel.length==12&&tel.indexOf('52')==0)tel=tel.slice(2);
 if((d.n||'').trim().length<2)return er(ERR.nombre);if(!/^[1-9]\d{9}$/.test(tel))return er(ERR.telefono);
 // El mismo intento conserva su código: si falla la señal y repite, no se duplica.
 var it=C.map(function(x){return{i:x.i,q:x.q,t:x.t,a:x.a,k:x.k,j:x.j,e:x.e}}),fir=JSON.stringify([it,d.n,tel,pago,d.nota]),u=lee('intento');
 if(!u||u.f!=fir){u={f:fir,c:Array.from(crypto.getRandomValues(new Uint8Array(16))).map(function(b){return ('0'+b.toString(16)).slice(-2)}).join('')};pon('intento',u)}
 env=true;$('#env').disabled=true;$('#env').textContent='Enviando…';er('');
 var fin=function(){env=false;var b=$('#env');if(b){b.disabled=false;b.textContent='Hacer pedido'}};
 pide({accion:'pedido',cod:u.c,n:d.n.trim(),tel:tel,pago:pago,nota:(d.nota||'').trim(),items:it,total:total(),x:$('#f_x').value}).then(function(r){
  fin();if(r.ok){P={cod:u.c,num:r.num,total:r.total,est:0,n:d.n.trim(),pago:pago,l:C.map(function(x){return x.q+' × '+pr(x.i).n+(texto(x)?' ('+texto(x)+')':'')})};pon('pedido',P);C=[];pon('carrito',C);pon('intento',null);d.nota='';pon('datos',d);cierra();barra();return verPed(1)}
  er(ERR[r.error]||'No se pudo enviar. Inténtalo otra vez.');if(/menu|precio|cerrado/.test(r.error))carga(true)
 }).catch(function(){fin();er('No hay conexión. Vuelve a intentarlo; no se duplica.')})}

/* Seguimiento */
function urlWa(){return 'https://wa.me/52'+T.wa+'?text='+encodeURIComponent('Hola, soy '+P.n+'. Confirmo mi pedido P-'+P.num+' para recoger:\n'+P.l.map(function(x){return '• '+x}).join('\n')+'\nTotal: '+M(P.total)+'\nPago: '+P.pago)}
function verPed(nv){
 $('#barra').hidden=true;var e=P.est,no=e==9,fig=function(c){return '<svg class="fig '+c+'" viewBox="0 0 200 200" aria-hidden="true">'+$('#cab .fig').innerHTML+'</svg>'},pa=[['Confirma por WhatsApp',0],['En preparación',1],['Listo para recoger',2],['Entregado',3]];
 $('#m').innerHTML='<div class="av'+(nv?' llega':'')+'" style="margin-top:18px;padding:22px 20px">'+(e==1?fig('hace'):e==2?fig('salta'):e==3?fig(''):'')+'<span style="color:var(--mut)">Tu pedido</span><div class="num">P-'+P.num+'</div>'+
 (no?'<h3>No pudimos tomar tu pedido</h3><p>'+E(P.mot||'')+'</p>':e==0?'<h3>Falta un paso: confírmalo</h3><p>Envíanos el mensaje que ya está escrito. Empezamos a prepararlo cuando lo recibimos.</p><a class="b wa" target="_blank" rel="noopener" href="'+E(urlWa())+'">Confirmar por WhatsApp</a>':'<h3>'+['','Ya lo estamos preparando','¡Está listo! Pasa por él','¡Gracias por tu compra!'][e]+'</h3>')+
 (no?'':'<ol class="pas">'+pa.map(function(x){return '<li class="'+(e>x[1]||e==3?'ya':e==x[1]?'va':'')+'">'+(x[1]==0&&e>0?'Confirmado':x[0])+'</li>'}).join('')+'</ol>')+
 (P.banco&&e>0&&e<3?'<div class="g">Transfiere '+M(P.total)+' a esta cuenta</div><div class="l"><span><small>'+E([P.banco.b,P.banco.t].filter(Boolean).join(' · '))+'</small><b style="font-size:19px">'+E(P.banco.c.replace(/^(\d{3})(\d{3})(\d{11})(\d)$/,'$1 $2 $3 $4'))+'</b></span><button class="b" style="width:auto;margin:0;padding:10px 14px" onclick="copia()">Copiar</button></div><p style="color:var(--mut)">Pon P-'+P.num+' en el concepto y manda tu comprobante por WhatsApp.</p>':'')+
 '<div class="g">'+M(P.total)+' <small>· '+E(P.pago)+(P.pago=='Transferencia'?'':' al recoger')+'</small></div>'+P.l.map(function(x){return '<div>'+E(x)+'</div>'}).join('')+
 (e==3&&T.neg.maps?'<a class="b pri" target="_blank" rel="noopener" href="'+E(T.neg.maps)+'">Calificarnos en Google</a>':'')+(T.wa&&e>0?'<a class="b" target="_blank" rel="noopener" href="https://wa.me/52'+T.wa+'">Escribir al local</a>':'')+'<button class="b txt" onclick="otra()">'+(e>2?'Hacer otro pedido':'Volver al menú')+'</button></div>';
 window.scrollTo(0,0);sigue()}
function copia(){navigator.clipboard.writeText(P.banco.c).then(function(){aviso('CLABE copiada')},function(){aviso('No se pudo copiar')})}
function otra(){clearTimeout(reloj);if(P.est>2){P=null;pon('pedido',null)}pinta();carga(true);if(P)sigue()}
function sigue(){clearTimeout(reloj);if(!P||P.est>2)return;reloj=setTimeout(consulta,document.hidden?60000:15000)}
function consulta(){
 if(!P)return;var c=P.cod;pide({accion:'estado',cod:c}).then(function(r){
  if(!P||P.cod!=c)return;if(!r.ok)return sigue();
  var cambio=r.est!=P.est||!!r.banco!=!!P.banco;P.est=r.est;P.mot=r.mot;P.banco=r.banco;pon('pedido',P);
  if(cambio&&$('.num'))verPed(1);else{if(cambio)aviso('Tu pedido P-'+P.num+' cambió');sigue()}
  if(cambio&&r.est==2&&navigator.vibrate)try{navigator.vibrate([200,100,200])}catch(e){}
 }).catch(sigue)}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&P&&P.est<3)consulta()});

function carga(calla){
 return pide({accion:'menu'}).then(function(r){
  if(!r.ok||!r.prods){if(!calla||r.error=='cerrado'){T=null;barra();$('#cd').innerHTML='';$('#m').innerHTML='<p class="cen">Por ahora no estamos recibiendo pedidos por internet.</p>'}return}
  T=r;pon('tienda',ID);pon('menu',{t:ID,m:r});var n=C.length;C=C.filter(vale);pon('carrito',C);if(C.length<n)aviso('Quitamos de tu pedido algo que ya no hay');
  if($('.num'))cabeza();else pinta();
  // Si está eligiendo un producto, se actualiza sin perder lo elegido.
  if(!$('#hoja').hidden&&!$('#env')&&o&&$('#hb .pri')&&!$('#hoja').inert){var p=pr(o.i);if(!p||p.s){cierra();aviso('Ese producto se agotó')}else{o.e=o.e.filter(function(i){return (T.ex[p.x]||[]).some(function(y){return y.i==i})});if(o.j!=null&&!T.jel[o.j])o.j=null;ficha(1)}}
  if(!$('#hoja').hidden&&$('#env')){guarda();if(C.length){var e=$('#er').textContent;verCuenta(1);$('#er').textContent=e}else cierra()}
 }).catch(function(){if(T&&T.rev){T.rev=0;if($('.num'))cabeza();else pinta()}if(!T)$('#m').innerHTML='<p class="cen">No pudimos cargar el menú. Revisa tu internet.<br><br><button class="b" onclick="location.reload()">Reintentar</button></p>'})}
(function(){
 if(!ID){$('#m').innerHTML='<p class="cen">Este enlace está incompleto. Pide el enlace en el local.</p>';return}
 var g=lee('menu');if(g&&g.t==ID&&g.m){T=g.m;T.abierta=false;T.rev=1;pinta()}
 else if(!QUIETO)$('#m').innerHTML='<p class="cen" style="padding:30px 0 20px">Cargando el menú…</p>'+'<div class="p hueso"></div>'.repeat(5);
 carga().then(function(){if(P&&P.num&&P.est<3&&T){verPed(1);consulta()}});
 setInterval(function(){if(!document.hidden&&T&&$('#hoja').hidden)carga(true)},120000)})();
