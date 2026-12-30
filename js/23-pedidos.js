/* ---------- Pedidos por internet ----------
   S.web = [{id: número, ts, n, tel, items:[{id,qty,opt,ex}], tot, pago, nota, est, tid: ticket abierto, mot}]
   est: 0 por confirmar, 1 en preparación, 2 listo, 3 entregado, 9 cancelado.
   cfg('web') = {on, pausa, wa, msg, hor:{0..6:[abre,cierra]}, ef, tj, tr} */
var PAGINA='https://ericktm199993-ai.github.io/marquesitas-tala/',DIA=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
function W(id){return (S.web||[]).find(function(w){return w.id==id})}
function porConf(){return (S.web||[]).filter(function(w){return !w.est}).length}
function urlPedir(){var m=/\/s\/([\w-]+)\/exec/.exec(TD.url);return m?(location.protocol=='https:'?new URL('.',location.href).href:PAGINA)+'pedir/?t='+m[1]:''}

/* Lo que ve la página: se manda a Google cuando cambia. */
var tUlt='',tYa=false,tErr='';
function esExtra(p){return p.name.indexOf('1. ')==0||p.cat=='INGREDIENTES'}
function pagosWeb(){var c=cfg('web'),l=[];if(c.ef!==0)l.push('Efectivo');if(c.tj!==0)l.push('Tarjeta');if(c.tr!==0&&cfg('banco').c)l.push('Transferencia');return l}
// Categorías que no salen en la página. De inicio, las embotelladas.
function ocultas(){return cfg('web').ocul||{EMBOTELLADAS:1}}
function verCat(c,si){var o=Object.assign({},ocultas());if(si)delete o[c];else o[c]=1;ponCfg('web','ocul',o)}
// En la página todas las bebidas van en una sola categoría.
function catWeb(c){return /^BEBIDAS/.test(c)?'Bebidas':bonito(c)}
function tiendaDe(){
 var c=cfg('web'),b=cfg('banco'),n=cfg('neg'),oc=ocultas(),nom=bonito,hay=function(p){return !p.nw&&!noHay(p)},ex=function(f){return S.products.filter(function(p){return hay(p)&&f(p)}).map(function(p){return{i:p.id,n:nom(p.name),p:p.price}})};
 var bx=ex(function(p){return p.name.indexOf('1. ')==0&&!/JELLY/.test(p.name)&&/BEBIDA/.test(p.cat)}),sab=sabores().filter(function(p){return !p.nw}).map(function(p){return{i:p.id,n:nom(p.name),p:0}});
 var frio={};S.products.forEach(function(p){if(p.cat=='BEBIDAS PREPARADAS')frio[p.name]=1});
 return{on:c.on&&c.wa&&pagosWeb().length?1:0,abierta:S.shift&&!c.pausa?1:0,neg:{n:n.n||'Marquesitas TALA',dir:n.dir||'',maps:(S.cfg||{}).maps||''},wa:c.wa||'',msg:c.msg||'',hor:c.hor||{},esp:diasEsp(),pagos:pagosWeb(),jel:jels().map(function(j){return hayJel(j)?[j[0],j[1]]:null}),
  prods:S.products.filter(function(p){return !esExtra(p)&&!p.nw&&!oc[p.cat]&&(!p.mez||sab.length>1)}).map(function(p){var o={i:p.id,n:nom(p.name),c:catWeb(p.cat),p:p.price};if(p.cat=='BEBIDAS CALIENTES'&&frio[p.name])o.n+=' caliente';
   if(p.name.toUpperCase()=='MARQUESITA')o.a='Arma tu propia marquesita';if(p.mez)o.m=1;if(p.pg>0)o.g=p.pg;if(p.dul)o.d=1;if(p.pic)o.k=1;if(p.des)o.t=p.des;if(noHay(p))o.s=1;if(/MARQUESITA/.test(p.cat.toUpperCase()))o.x='m';else if(p.mez)o.x='z';else if(p.dul)o.x='b';return o}),
  // La mezcla usa los sabores como extras sin costo, seguidos de los extras normales.
  sab:sab.map(function(x){return x.i}),
  ex:{m:ex(function(p){return p.cat=='INGREDIENTES'&&p.name.indexOf('1. ')!=0}),b:bx,z:sab.concat(bx)},
  banco:b.c?{b:b.b||'',t:b.t||'',c:b.c}:null}}
function pubTienda(){
 if(TD.rol!='caja'||tYa||!S._z||(!cfg('web').on&&!TD.tienda))return;
 var t=tiendaDe(),j=JSON.stringify(t);if(j==tUlt)return;tYa=true;
 var antes=tErr;
 fetch(TD.url,{method:'POST',body:JSON.stringify({accion:'tienda',clave:TD.clave,dev:S._z.dev,t:t})}).then(function(r){return r.json()}).then(function(r){
  tYa=false;tErr=r.ok&&!r.tienda?'Falta poner el código nuevo en Google para recibir pedidos.':r.ok?'':r.error=='grande'?'El menú es demasiado grande para la página.':'La página no se pudo actualizar. Se reintenta solo.';
  if(r.ok)tUlt=j;if(r.tienda){TD.tienda=t.on;saveTD()}if(tErr!=antes&&tab=='ped'&&!ocupado())render()
 }).catch(function(){tYa=false})}

/* Avisos y días especiales. web.esp=[{d:desde,u:hasta,h:null (cerrado)|[abre,cierra],m:motivo}]; si dos coinciden manda el último. */
function diasEsp(){var h=dk(Date.now());return (cfg('web').esp||[]).filter(function(x){return x.u>=h})}
function diaT(k){return new Date(k+'T12:00').toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'})}
function mAvisos(){
 var l=diasEsp().map(function(x,i){return{x:x,i:i}}).sort(function(a,b){return a.x.d<b.x.d?-1:1});
 modal('<h3>Avisos y días especiales</h3><label for="av_m">Aviso para los clientes</label><textarea id="av_m" rows="2" maxlength="160" placeholder="Ej. Hoy tardamos unos 20 minutos">'+E(cfg('web').msg||'')+'</textarea><button class="btn big" onclick="okAviso()">Guardar aviso</button>'+
 '<label>Días especiales</label>'+(l.length?l.map(function(o){var x=o.x;return '<div class="ln"><span class="n">'+E(diaT(x.d)+(x.u!=x.d?' a '+diaT(x.u):''))+'<br><small class="mut">'+(x.h?x.h[0]+' a '+x.h[1]:'Cerrado')+(x.m?' · '+E(x.m):'')+'</small></span><button class="btn bad" onclick="quitaDia('+o.i+')">Quitar</button></div>'}).join(''):'<p class="mut">No hay ninguno. Los demás días usan tu horario normal.</p>')+
 '<button class="btn pri big" onclick="mDia()">Agregar día especial</button><button class="btn txt big" onclick="closeM()">Cerrar</button>')}
function okAviso(){var v=$('#av_m').value.trim();ponCfg('web','msg',v);mAvisos();toast(v?'Aviso guardado':'Aviso quitado')}
function quitaDia(i){var l=diasEsp();l.splice(i,1);ponCfg('web','esp',l);mAvisos()}
function mDia(){
 var h=dk(Date.now());
 modal('<h3>Día especial</h3><label for="di_d">Fecha</label><input id="di_d" type="date" min="'+h+'" value="'+h+'"><label for="di_u">Hasta (solo si son varios días)</label><input id="di_u" type="date" min="'+h+'">'+
 '<label for="di_t">Ese día</label><select id="di_t" onchange="$(\'#di_h\').hidden=this.value!=\'h\'"><option value="c">No abrimos</option><option value="h">Abrimos en otro horario</option></select>'+
 '<div id="di_h" hidden><label for="di_a">Abre</label><input id="di_a" type="time" value="17:00"><label for="di_b">Cierra</label><input id="di_b" type="time" value="22:00"></div>'+
 '<label for="di_m">Motivo (opcional, lo ven los clientes)</label><input id="di_m" maxlength="60" placeholder="Ej. Vacaciones"><button class="btn pri big" onclick="okDia()">Guardar</button><button class="btn txt big" onclick="mAvisos()">Volver</button>')}
function okDia(){
 var h=dk(Date.now()),d=$('#di_d').value,u=$('#di_u').value||d,x=$('#di_t').value=='h'?[$('#di_a').value,$('#di_b').value]:null;
 if(!d||d<h)return toast('Elige una fecha de hoy en adelante');if(u<d)return toast('La fecha final va después de la primera');
 if(x&&(!x[0]||!x[1]||x[0]==x[1]))return toast('Escribe a qué hora abre y cierra');
 var l=diasEsp().filter(function(e){return e.d!=d||e.u!=u});if(l.length>=40)return toast('Ya hay muchos días. Quita alguno');
 l.push({d:d,u:u,h:x,m:$('#di_m').value.trim()});ponCfg('web','esp',l);mAvisos();
 toast(!x&&S.shift&&d<=h?'Guardado. El turno sigue abierto: ciérralo para dejar de recibir pedidos':'Día guardado')}

/* Pantalla */
function telB(t){return t.replace(/^(\d\d)(\d{4})(\d{4})$/,'$1 $2 $3')}
function vPed(){
 var l=(S.web||[]).slice().sort(function(a,b){return a.ts-b.ts}),c=cfg('web'),caja=TD.rol=='caja',g=function(f){return l.filter(f)},hoy=dk(Date.now());
 var gr=[['Por confirmar',g(function(w){return !w.est})],['En preparación',g(function(w){return w.est==1})],['Listos para entregar',g(function(w){return w.est==2})]],fin=g(function(w){return w.est>2&&dk(w.ts)==hoy}).reverse();
 return '<div class="cab"><h2>Pedidos</h2>'+(caja?'<button class="btn txt" onclick="sonar()">'+(son?'Sonido activado':'Activar sonido')+'</button>':'')+'<button class="btn" onclick="ponCfg(\'web\',\'pausa\','+(c.pausa?0:1)+');render()">'+(c.pausa?'Volver a recibir':'Pausar pedidos')+'</button><button class="btn" onclick="go(\'inv\')">Qué hay hoy</button><button class="btn" onclick="mAvisos()">Avisos y días especiales</button></div>'+
 '<p class="'+(tErr?'low':'mut')+'">'+(tErr||(!S.shift?'La página está cerrada: se abre al abrir el turno en la caja.':c.pausa?'Pausaste los pedidos. La página se ve cerrada.':'La página está abierta y recibe pedidos.'))+'</p>'+
 (gr.some(function(x){return x[1].length})?gr.map(function(x){return x[1].length?'<h3 class="sub">'+x[0]+' <span class="mut">'+x[1].length+'</span></h3><div class="coc">'+x[1].map(tarjPed).join('')+'</div>':''}).join(''):'<p class="vac" style="height:auto;min-height:34vh">No hay pedidos por atender.</p>')+
 (fin.length?'<div class="card tw" style="margin-top:18px"><b>Terminados hoy</b><table>'+fin.map(function(w){return '<tr><td>P-'+w.id+'</td><td>'+E(w.n)+'</td><td class="mut">'+(w.est==3?'Entregado':'Cancelado'+(w.mot?': '+E(w.mot):''))+'</td><td class="r">'+M(w.tot)+'</td></tr>'}).join('')+'</table></div>':'')}
function tarjPed(w){
 var mi=Math.max(0,Math.floor((Date.now()-w.ts)/6e4)),caja=TD.rol=='caja';
 return '<div class="card ped"><div class="ren"><b class="pn">P-'+w.id+' · '+E(w.n)+'</b><span class="mut">'+(mi?mi+' min':'Ahora')+'</span></div>'+
 '<a href="https://wa.me/52'+w.tel.replace(/\D/g,'')+'" target="_blank" rel="noopener">'+E(telB(w.tel))+'</a>'+
 w.items.map(function(i){var p=prod(i.id);return '<div class="pi"><b>'+i.qty+'</b><span><span class="min b">'+E(p?p.name:'Producto eliminado')+'</span>'+(i.opt?'<small>'+E(i.opt)+'</small>':'')+'</span></div>'}).join('')+(w.nota?'<p><b>Nota:</b> '+E(w.nota)+'</p>':'')+
 '<div class="ren" style="border-top:1px solid var(--ln);padding-top:8px"><span>'+E(w.pago)+'</span><b style="font-size:19px">'+M(w.tot)+'</b></div>'+
 (!w.est?'<p class="mut" style="margin:8px 0 0">Acéptalo cuando te llegue su WhatsApp con el número P-'+w.id+' desde ese teléfono.</p>':w.pago=='Transferencia'&&w.est<3?'<p class="mut" style="margin:8px 0 0">Revisa en tu banco que llegó la transferencia.</p>':'')+
 (!caja?'':!w.est?'<button class="btn pri big" onclick="acepta('+w.id+')">Aceptar y enviar a cocina</button><button class="btn txt bad big" onclick="mRech('+w.id+')">Rechazar</button>':(w.est==1?'<button class="btn big" onclick="yaListo('+w.id+')">Marcar listo</button>':'')+'<button class="btn '+(w.est==2?'pri ':'')+'big" onclick="cobraPed('+w.id+')">Entregar y cobrar</button><button class="btn txt bad big" onclick="mRech('+w.id+')">Cancelar pedido</button>')+'</div>'}
function acepta(id){
 var w=W(id);if(!w||w.est)return render();
 if(!S.shift)return toast('Abre un turno en Caja primero');
 var l=w.items.filter(function(i){return prod(i.id)}).map(function(i){return{id:i.id,qty:i.qty,opt:i.opt,ex:i.ex}});
 if(l.length<w.items.length)return toast('Un producto de este pedido ya no existe. Recházalo y avisa al cliente');
 var antes=JSON.stringify(S),cl=S.cli.find(function(c){return c.ph&&c.ph==w.tel}),tid=++S.n,n='P-'+w.id+' · '+w.n;
 aCocina(n,l,{},{tid:tid,nota:w.nota||undefined});
 (S.open=S.open||[]).push({id:tid,n:n,ts:Date.now(),cart:l,disc:0,dt:'%',cc:cl?cl.id:null,x:0,tot:w.tot,env:enviado(l)});
 w.tid=tid;w.est=1;
 if(!save()){S=JSON.parse(antes);render();return toast('No se pudo guardar. Vuelve a intentarlo')}
 render();toast('Pedido enviado a cocina')}
function mRech(id){var w=W(id);modal('<h3>'+(w.est?'Cancelar':'Rechazar')+' P-'+id+'</h3><p class="mut">El cliente verá el motivo en su página.</p>'+['No llegó la confirmación por WhatsApp','Se agotó un producto','Ya no alcanzamos a prepararlo','Lo pidió el cliente'].map(function(m){return '<button class="btn big" onclick="rechaza('+id+',\''+m+'\')">'+m+'</button>'}).join('')+'<button class="btn txt big" onclick="closeM()">Volver</button>')}
function rechaza(id,m){
 var w=W(id);if(!w||w.est>2)return closeM();
 if(w.tid&&(S.open||[]).some(function(o){return o.id==w.tid})){borrarTk(w.tid)} // también lo cancela en cocina
 w.est=9;w.mot=m;save();closeM();render();toast('Pedido cancelado')}
function yaListo(id){var w=W(id);if(w&&w.est==1){w.est=2;save()}render()}
function cobraPed(id){
 var w=W(id);if(!w)return;if(cart.length)return toast('Guarda o cobra primero el ticket actual');
 if(!(S.open||[]).some(function(o){return o.id==w.tid}))return toast('El ticket de este pedido ya no está abierto');
 tab='venta';abrirTk(w.tid);cobrar();if($('#modal').style.display=='flex'){pay=w.pago;mPay()}}
// Desde el ticket: al cobrarlo o borrarlo cambia su pedido. El que llama guarda.
function webDe(tid,est,mot){var w=(S.web||[]).find(function(x){return x.tid==tid&&x.est<3});if(w){w.est=est;if(mot)w.mot=mot}}
// Cuando cocina termina todo lo de un pedido, queda listo. También olvida los de hace días (siguen en Google).
function webAlDia(){
 if(TD.rol!='caja'||!(S.web||[]).length)return;var hay=0;
 S.web.forEach(function(w){if(w.est!=1)return;var k=(S.coc||[]).filter(function(o){return o.tid==w.tid});if(k.length&&k.every(function(o){return o.est==2||o.est==9})&&k.some(function(o){return o.est==2})){w.est=2;hay=1}});
 var n=S.web.length;S.web=S.web.filter(function(w){return w.est==1||w.est==2||w.ts>Date.now()-3*864e5});
 if(hay||S.web.length<n)save()}
// La caja insiste con sonido mientras haya pedidos sin contestar. El navegador pide un toque antes del primer sonido.
document.addEventListener('click',function(){if(!son&&TD.rol=='caja'&&cfg('web').on&&!sonar.no){var A=window.AudioContext||window.webkitAudioContext;if(A)son=new A()}});
setInterval(function(){if(TD.rol=='caja'&&porConf())tono();if(tab=='ped'&&!ocupado())render()},20000);

/* Ajustes */
function ajWeb(){
 var c=cfg('web'),u=urlPedir(),h=c.hor||{};
 return '<section class="card"><h3>Pedidos por internet</h3>'+(!S._z?'<p class="mut">Primero conecta este equipo en <b>Conexión</b>.</p></section>':'<p class="mut">Para recoger en el local. La página se abre y se cierra con tu turno.</p>'+
 '<label class="pal"><input type="checkbox" '+(c.on?'checked':'')+' onchange="onWeb(this)">Recibir pedidos por internet</label>'+
 '<label>WhatsApp que recibe las confirmaciones (10 dígitos)<input style="margin-top:5px" type="tel" inputmode="numeric" value="'+E(c.wa||'')+'" onchange="ponWa(this)"></label>'+
 '<label>Horario que ven los clientes</label>'+[1,2,3,4,5,6,0].map(function(d){var x=h[d];return '<div class="hor"><label class="pal"><input type="checkbox" '+(x?'checked':'')+' onchange="ponHor('+d+',this.checked?[\'17:00\',\'22:00\']:null);render()">'+DIA[d]+'</label>'+(x?'<input type="time" aria-label="Abre" value="'+x[0]+'" onchange="ponHor('+d+',[this.value,cfg(\'web\').hor['+d+'][1]])"><input type="time" aria-label="Cierra" value="'+x[1]+'" onchange="ponHor('+d+',[cfg(\'web\').hor['+d+'][0],this.value])">':'<span class="mut">Cerrado</span>')+'</div>'}).join('')+
 '<label>Categorías que se ven en la página</label>'+Array.from(new Set(S.products.filter(function(p){return !esExtra(p)}).map(function(p){return p.cat}))).sort().map(function(k){return '<label class="pal"><input type="checkbox" '+(ocultas()[k]?'':'checked')+' onchange="verCat(\''+J(k)+'\',this.checked)">'+E(bonito(k))+'</label>'}).join('')+
 '<label>Formas de pago</label>'+pal('web','ef','Efectivo al recoger',1)+pal('web','tj','Tarjeta al recoger',1)+pal('web','tr','Transferencia'+(cfg('banco').c?'':' (falta tu CLABE, más abajo)'),1)+'<button class="btn big" onclick="mAvisos()">Avisos y días especiales</button>'+
 (u?'<button class="btn big" onclick="mPag()">Enlace y código de la página</button>':'')+'</section>')}
function onWeb(i){if(i.checked&&!cfg('web').wa){i.checked=false;return toast('Escribe primero el WhatsApp')}ponCfg('web','on',i.checked?1:0);render()}
function ponWa(i){var v=i.value.replace(/\D/g,'');if(v.length==12&&v.indexOf('52')==0)v=v.slice(2);if(v&&v.length!=10)return toast('Escribe los 10 dígitos');i.value=v;ponCfg('web','wa',v);toast(v?'WhatsApp guardado':'WhatsApp quitado')}
function ponHor(d,v){var h=Object.assign({},cfg('web').hor);if(v&&v[0]&&v[1])h[d]=v;else delete h[d];ponCfg('web','hor',h)}
function mPag(){var u=urlPedir();modal('<h3>Página de pedidos</h3><p class="mut">Compártela en tus redes y en Google Maps, o deja que escaneen el código.</p><div class="qr">'+qrSvg(u)+'</div><button class="btn pri big" onclick="copia(\''+J(u)+'\',\'Enlace copiado\')">Copiar enlace</button><a class="btn big" style="display:block;text-align:center;text-decoration:none" target="_blank" rel="noopener" href="'+E(u)+'">Abrir página</a><button class="btn txt big" onclick="closeM()">Cerrar</button>')}
