/* ---------- Venta ---------- */
var busca='',verTk=false,verDesc=false,tkId=null; // tkId: ticket abierto que está en pantalla
function T(){var s=0;cart.forEach(function(c){s+=(prod(c.id).price+(c.ex||0))*c.qty});var d=dt=='%'?s*disc/100:disc;d=Math.min(d,s);return{sub:s,d:d,total:s-d}}
function nCart(){return cart.reduce(function(a,c){return a+c.qty},0)}
function llano(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
// Con texto en el buscador se busca en todas las categorías.
function tiles(){
 var q=llano(busca).trim(),ps=S.products.filter(function(p){return q?llano(p.name).indexOf(q)>=0:(cat=='Todas'||p.cat==cat)});
 return ps.map(function(p){var out=noHay(p);return '<button class="tile '+(out?'out':'')+'" onclick="tap('+p.id+')"><b class="min">'+E(p.name)+'</b><span>'+M(p.price)+(p.pg>0?' – '+M(p.pg):'')+(p.na?'<small>Hoy no hay</small>':p.track&&p.stock<=p.min?'<small>'+(out?'Agotado':'Quedan '+p.stock)+'</small>':'')+'</span></button>'}).join('')||'<p class="mut">No hay productos que mostrar.</p>'}
function vVenta(){
 var cats=['Todas'].concat(Array.from(new Set(S.products.map(function(p){return p.cat}))));
 if(cats.indexOf(cat)<0)cat='Todas';
 var t=T(),n=nCart(),ab=(S.open||[]).length;
 return (S.shift?'':'<div class="card row" style="margin:0 0 18px"><span class="sp">Abre un turno para empezar a cobrar.</span><button class="btn" onclick="go(\'caja\')">Abrir turno</button></div>')+
 '<div class="pos"><div><div id="pc">'+porCobrar()+'</div><input id="bus" type="search" placeholder="Buscar producto" aria-label="Buscar producto" value="'+E(busca)+'" oninput="busca=this.value;$(\'#tls\').innerHTML=tiles()">'+
 '<div class="chips">'+cats.map(function(c){return '<button class="chip min '+(c==cat?'on':'')+'" onclick="cat=\''+J(c)+'\';busca=\'\';render()">'+E(c)+'</button>'}).join('')+'</div>'+
 '<div class="grid" id="tls">'+tiles()+'</div></div>'+
 '<div class="card tk '+(verTk?'abierto':'')+'"><div class="tkh"><b class="sp">Ticket</b>'+(ab?'<button class="btn txt" onclick="mAb()">Abiertos ('+ab+')</button>':'')+(n?'<button class="btn txt" onclick="mGuardar()">Guardar</button><button class="btn txt" onclick="vaciar()">Vaciar</button>':'')+'<button class="btn txt solo-cel" onclick="verTk=false;render()">Cerrar</button></div>'+
 '<div class="lns">'+(n?cart.map(function(c,i){var p=prod(c.id),u=p.price+(c.ex||0);return '<div class="ln"><span class="n"><span class="min b">'+E(p.name)+'</span><br><small class="mut">'+(c.opt?E(c.opt)+'<br>':'')+M(u*c.qty)+'</small></span><span class="q"><button aria-label="Quitar uno" onclick="qty('+i+',-1)">−</button><b>'+c.qty+'</b><button aria-label="Agregar uno" onclick="qty('+i+',1)">+</button></span></div>'}).join(''):'<div class="vac">Toca un producto para agregarlo.</div>')+'</div>'+
 '<div class="pie">'+cliRow()+
 (disc||verDesc?'<div class="ren"><span class="mut">Descuento</span><span style="display:flex;gap:6px"><input id="dsc" type="number" inputmode="decimal" min="0" aria-label="Descuento" value="'+(disc||'')+'" oninput="disc=Math.max(0,+this.value||0);upd()" style="width:84px"><select aria-label="Tipo de descuento" onchange="dt=this.value;upd()" style="width:64px"><option value="%"'+(dt=='%'?' selected':'')+'>%</option><option value="$"'+(dt=='$'?' selected':'')+'>$</option></select></span></div><div class="ren mut"><span>Subtotal</span><span id="tsub">'+M(t.sub)+'</span></div>':(n?'<button class="btn txt" onclick="verDesc=true;render();$(\'#dsc\').focus()">Agregar descuento</button>':''))+
 '<div class="ren"><span>Total</span><span class="tot" id="ttot">'+M(t.total)+'</span></div>'+
 '<button class="btn pri big" onclick="cobrar()">Cobrar</button>'+(n&&TD.rol=='caja'?'<button class="btn big" onclick="mEnviar()">'+(tkId&&!faltaEnviar(cart,abTk())?'Cobrar después':'Enviar a cocina')+'</button>':'')+'</div></div></div>'+
 (n||ab?'<button id="verTk" class="btn pri big" onclick="verTk=true;render()"><span>Ver ticket ('+n+')</span><span>'+M(t.total)+'</span></button>':'');
}
function upd(){var t=T();if($('#tsub'))$('#tsub').textContent=M(t.sub);$('#ttot').textContent=M(t.total)}
function limpiar(){dv=null;cart=[];disc=0;dt='%';cc=null;verDesc=false;verTk=false;tkId=null}
function vaciar(){limpiar();render()}

/* Tickets abiertos: se guardan para cobrarlos después. Siguen en la lista hasta que se cobran o se eliminan. */
function mGuardar(){var c=cc?CL(cc):null,a=(S.open||[]).find(function(x){return x.id==tkId});modal('<h3>Guardar ticket</h3><p class="mut">Queda pendiente y puedes atender a otra persona.</p><label>Nombre o mesa</label><input id="tn" value="'+E(a?a.n:c?c.name:'')+'"><button class="btn pri big" onclick="guardarTk()">Guardar</button>'+(TD.rol=='caja'?'<button class="btn big" onclick="guardarTk(1)">Guardar y enviar a cocina</button>':'')+'<button class="btn txt big" onclick="closeM()">Cancelar</button>');$('#tn').focus()}
// Manda el pedido a cocina sin cobrarlo. Un ticket que ya tiene nombre se envía sin preguntar.
function abTk(){return (S.open||[]).find(function(x){return x.id==tkId})}
function mEnviar(){
 if(pagado().length)return mPartes();
 if(!cart.length)return toast('El ticket está vacío');
 if(abTk())return guardarTk(1,abTk().n);
 var c=cc?CL(cc):null;
 modal('<h3>Enviar a cocina</h3><p class="mut">Se prepara ahora y lo cobras después. Queda en "Por cobrar".</p><label>Nombre o mesa (opcional)</label><input id="tn" value="'+E(c?c.name:'')+'" onkeydown="if(event.key==\'Enter\')guardarTk(1)"><button class="btn pri big" onclick="guardarTk(1)">Enviar a cocina</button><button class="btn txt big" onclick="closeM()">Cancelar</button>');$('#tn').focus()}
function faltaEnviar(l,o){var m=lleva(l),e=o&&o.env||{};return Object.keys(Object.assign({},m,e)).some(function(k){return (m[k]||0)!=(e[k]?e[k].q:0)})}
// Cómo va en cocina un ticket abierto: [estilo, texto]
function vaCoc(o){
 var k=(S.coc||[]).filter(function(x){return x.tid==o.id&&x.est!=9});
 return !o.env?['','Sin enviar']:faltaEnviar(o.cart,o)?['mal','Falta enviar']:k.some(function(x){return !x.est})?['','En cocina']:k.length?['bien','Listo']:['','Enviado']}
function porCobrar(){
 var l=(S.open||[]).filter(function(o){return o.id!=tkId}).map(function(o){return{o:o,e:vaCoc(o)}}).sort(function(a,b){return (b.e[0]=='bien')-(a.e[0]=='bien')||a.o.ts-b.o.ts});
 return l.length?'<b>Por cobrar <span class="mut">'+l.length+'</span></b><div class="pcs">'+l.map(function(x){return '<button class="pc '+x.e[0]+'" onclick="abrirTk('+x.o.id+')"><b>'+E(x.o.n)+'</b><span><i>'+x.e[1]+'</i>'+M(x.o.tot)+'</span></button>'}).join('')+'</div>':''}
function guardarTk(coc,nom){
 var c=cc?CL(cc):null,id=tkId||++S.n,prevO=S.open||[],prevC=S.coc,a=prevO.find(function(x){return x.id==id}),o={id:id,n:nom||$('#tn').value.trim()||'Ticket '+id,ts:Date.now(),cart:cart,disc:disc,dt:dt,cc:cc,x:c?nr(c).x:0,tot:T().total};
 if(a&&a.env)o.env=a.env;
 var va=coc&&aCocina(o.n,cart,o.env||{},{tid:id});if(coc)o.env=enviado(cart);
 S.open=prevO.filter(function(x){return x.id!=id}).concat([o]);
 if(!save()){S.open=prevO;S.coc=prevC;closeM();render();return toast('No se pudo guardar el ticket')}
 limpiar();closeM();render();toast(va?'Enviado a cocina. Falta cobrarlo':'Guardado en Por cobrar')}
function mAb(){modal('<h3>Tickets abiertos</h3>'+S.open.map(function(o){return '<div class="ln"><span class="n">'+E(o.n)+'<br><small class="mut">'+fd(o.ts)+' · '+M(o.tot)+'</small></span><button class="btn txt bad" onclick="mBorrarTk('+o.id+')">Eliminar</button><button class="btn" onclick="abrirTk('+o.id+')">Abrir</button></div>'}).join('')+'<button class="btn txt big" onclick="closeM()">Cerrar</button>')}
function mBorrarTk(id){var o=S.open.find(function(x){return x.id==id});modal('<h3>¿Eliminar "'+E(o.n)+'"?</h3><p class="mut">Este ticket de '+M(o.tot)+' no se ha cobrado.</p><button class="btn bad big" onclick="borrarTk('+id+')">Sí, eliminar</button><button class="btn txt big" onclick="mAb()">Cancelar</button>')}
function borrarTk(id){webDe(id,9,'Cancelado en el local');var a=S.open.find(function(x){return x.id==id});if(a&&a.env)aCocina(a.n,[],a.env,{tid:id});S.open=S.open.filter(function(x){return x.id!=id});if(tkId==id)tkId=null;save();closeM();render()}
function abrirTk(id){
 if(cart.length){closeM();return toast('Guarda o cobra primero el ticket actual')}
 var o=S.open.find(function(x){return x.id==id}),n=o.cart.length;
 cart=o.cart.filter(function(c){return prod(c.id)}).map(function(c){return Object.assign({},c)});disc=o.disc;dt=o.dt;cc=o.cc&&CL(o.cc)?o.cc:null;
 // Si el cliente avanzó de visita desde que se guardó, el premio se vuelve a calcular.
 var x=cc?nr(CL(cc)).x:0;
 if(x!=o.x){cart=cart.filter(function(c){return c.opt!='REGALO'});if(o.x==3)disc=0;if(x==3){dt='%';disc=10}}
 tkId=id;verTk=true;closeM();render();
 if(cart.length<n)toast('Se quitaron productos o regalos que ya no aplican')}

// Mezcla: se eligen dos sabores y sigue igual que cualquier bebida (tamaño, azúcar, jelly).
function mezc(id,a){
 var l=sabores();if(l.length<2)return toast('Faltan sabores para mezclar');
 modal('<h3>Mezcla de dos sabores</h3><p class="mut">'+(a?bonito(prod(a).name)+' con…':'Primer sabor')+'</p><div class="grid">'+l.filter(function(p){return p.id!=a}).map(function(p){return '<button class="tile" style="min-height:64px" onclick="'+(a?'sz('+id+',mezN('+a+','+p.id+'))':'mezc('+id+','+p.id+')')+'"><b>'+E(bonito(p.name))+'</b></button>'}).join('')+'</div>'+(a?'<button class="btn txt big" onclick="mezc('+id+')">Cambiar el primero</button>':'')+'<button class="btn txt big" onclick="closeM()">Cancelar</button>')}
function mezN(a,b){return bonito(prod(a).name)+' + '+bonito(prod(b).name)}
function tap(id){var p=prod(id);if(p.na)return toast('Hoy no hay '+bonito(p.name)+'. Se cambia en Inventario');if(p.mez)return mezc(id);if(p.pg>0)return sz(id,'');if(p.dul)return sug(id,'',0);if(!p.pic)return add(id,'');modal('<h3 class="min">'+E(p.name)+'</h3><p class="mut">¿Cómo la quiere el cliente?</p><button class="btn big" onclick="closeM();add('+id+',\'Con picante\')">Con picante</button><button class="btn big" onclick="closeM();add('+id+',\'Sin picante\')">Sin picante</button><button class="btn txt big" onclick="closeM()">Cancelar</button>')}
function inCart(id){return cart.filter(function(x){return x.id==id}).reduce(function(a,x){return a+x.qty},0)}

// Orden de las preguntas: tamaño, nivel de azúcar, jelly.
function sz(id,n){var p=prod(id),v=n?n+' · ':'',b=J(v);modal('<h3 class="min">'+E(p.name)+'</h3><p class="mut">'+E(v)+'Tamaño</p><button class="btn big" onclick="nxt('+id+',\''+b+'Chico\',0)">Chico '+M(p.price)+'</button><button class="btn big" onclick="nxt('+id+',\''+b+'Grande\','+(p.pg-p.price)+')">Grande '+M(p.pg)+'</button><button class="btn txt big" onclick="closeM()">Cancelar</button>')}
function sug(id,o,x){modal('<h3 class="min">'+E(prod(id).name)+'</h3><p class="mut">'+(o?E(o)+' · ':'')+'Nivel de azúcar</p>'+[1,2,3].map(function(n){return '<button class="btn big" onclick="jel('+id+',\''+(o?J(o)+' · ':'')+'Nivel '+n+'\','+x+')">Nivel '+n+'</button>'}).join('')+'<button class="btn txt big" onclick="closeM()">Cancelar</button>')}
function nxt(id,o,x){if(prod(id).dul)sug(id,o,x);else{closeM();add(id,o,x)}}
function jel(id,v,x){var n=J(v);modal('<h3 class="min">'+E(prod(id).name)+'</h3><p class="mut">'+E(v)+' · ¿Quiere jelly?</p><button class="btn big" onclick="closeM();add('+id+',\''+n+'\','+x+')">Sin jelly</button>'+jels().filter(hayJel).map(function(j){return '<button class="btn big" onclick="closeM();add('+id+',\''+n+' + '+J(j[0])+'\','+(x+j[1])+')">'+E(j[0])+' (+'+M(j[1])+')</button>'}).join('')+'<button class="btn txt big" onclick="closeM()">Cancelar</button>')}
function add(id,o,ex){var p=prod(id),c=cart.find(function(x){return x.id==id&&x.opt==o});if(p.track&&inCart(id)+1>p.stock)return toast('Sin existencias de '+p.name);if(c)c.qty++;else cart.push({id:id,qty:1,opt:o,ex:ex||0});busca='';render();if(!c&&$('.lns'))$('.lns').scrollTop=1e6}
function qty(i,d){var c=cart[i],p=prod(c.id);if(d>0&&p.track&&inCart(c.id)+1>p.stock)return toast('Sin más existencias');c.qty+=d;if(c.qty<=0)cart.splice(i,1);render()}
function cobrar(){
 if(pagado().length)return mPartes();
 if(!cart.length)return toast('El ticket está vacío');if(!S.shift)return toast('Abre un turno en Caja para cobrar');
 var f=cart.map(function(c){return prod(c.id)}).find(function(p){return p.track&&inCart(p.id)>p.stock});
 if(f)return toast('Solo quedan '+f.stock+' de '+f.name);
 dv=null;pay='Efectivo';rec='';mPay()}
function mPay(){
 var t=T().total;
 modal('<p class="mut" style="margin:0">Total a cobrar</p><p class="tot" style="margin:0 0 12px;font-size:36px">'+M(t)+'</p><div class="mets" style="margin-top:0">'+['Efectivo','Tarjeta','Transferencia','Otro'].map(function(x){return '<button class="btn '+(pay==x?'pri':'')+'" onclick="pay=\''+x+'\';mPay()">'+x+'</button>'}).join('')+'</div>'+
 (pay=='Efectivo'?'<label>Efectivo recibido</label><input id="rec" type="number" inputmode="decimal" placeholder="Exacto" value="'+rec+'" oninput="rec=this.value;chg()"><div class="row">'+[50,100,200,500,1000].filter(function(v){return v>t}).slice(0,4).map(function(v){return '<button class="btn" onclick="rec=\''+v+'\';mPay()">$'+v+'</button>'}).join('')+'</div><p id="chg" style="font-size:20px;min-height:29px;margin:12px 0 0"></p>':pay=='Transferencia'?bancoHtml():'')+
 '<button class="btn pri big" onclick="finish()">Confirmar cobro</button>'+(t>0?'<button class="btn big" onclick="mDiv()">Dividir cuenta</button>':'')+'<button class="btn txt big" onclick="closeM()">Cancelar</button>');chg()}
function chg(){var e=$('#chg');if(!e)return;var c=(+rec||0)-T().total;e.innerHTML=rec===''?'':(c>=0?'Cambio: '+M(c):'<span class="low">Faltan '+M(-c)+'</span>')}
function lineas(){return cart.map(function(c){var p=prod(c.id);return{id:p.id,name:p.name+(c.opt?' ('+c.opt+')':''),price:p.price+(c.ex||0),qty:c.qty}})}
function finish(){
 var t=T(),r=+rec||0;
 if(pay=='Efectivo'&&rec===''){r=t.total}
 if(pay=='Efectivo'&&r<t.total)return toast('El efectivo recibido no alcanza');
 cerrarVenta(t,lineas(),{pay:pay,rec:pay=='Efectivo'?r:t.total,chg:pay=='Efectivo'?r-t.total:0})}
// pg = {pay, rec, chg, pagos: solo si se dividió la cuenta}
function cerrarVenta(t,items,pg){
 var antes=JSON.stringify(S),s=Object.assign({id:++S.n,ts:Date.now(),items:items,sub:t.sub,disc:t.d,total:t.total,ref:0},pg);
 s.items.forEach(function(i){var p=prod(i.id);if(p&&p.track)p.stock-=i.qty});
 var cl=cc?CL(cc):null;if(cl){s.cid=cl.id;s.cn=cl.name;cl.v.push(s.ts)}S.sales.push(s);
 var ab=tkId&&(S.open||[]).find(function(x){return x.id==tkId});
 aCocina('#'+s.id+(ab?' · '+ab.n:cl?' · '+cl.name:''),cart,ab&&ab.env||{},{sid:s.id});
 if(ab)(S.coc||[]).forEach(function(o){if(o.tid==tkId)o.sid=s.id});
 if(tkId)webDe(tkId,3);
 if(tkId)S.open=(S.open||[]).filter(function(x){return x.id!=tkId});
 // Si no se pudo guardar, la venta se deshace y el ticket se conserva.
 if(!save()){S=JSON.parse(antes);render();modal('<h3>La venta no se guardó</h3><p>El navegador no pudo guardar los datos. El ticket sigue abierto y la venta <b>no</b> quedó registrada.</p><p class="mut">Copia un respaldo en Ajustes y libera espacio en el dispositivo antes de volver a cobrar.</p><button class="btn pri big" onclick="closeM()">Entendido</button>');return false}
 limpiar();render();
 modal('<svg class="ya" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l8 8 15-17"/></svg><h3>Venta cobrada</h3><p class="mut" style="margin:0">Ticket #'+s.id+' · '+s.pay+'</p><p class="tot" style="margin:8px 0">'+(s.chg?'Cambio '+M(s.chg):M(s.total))+'</p>'+(cl?cardHtml(cl)+wa(cl):'')+'<button class="btn pri big" onclick="closeM()">Nueva venta</button><button class="btn txt big" onclick="imprimir('+s.id+')">Imprimir ticket</button>'+((S.cfg||{}).maps?'<button class="btn txt big" onclick="mCalif()">Mostrar código para calificarnos</button>':''));
 if(IMP.auto)setTimeout(function(){imprimir(s.id)},600);
 return true;
}

