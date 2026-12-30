/* ---------- Dividir la cuenta ----------
   Es una sola venta con varios pagos. Al empezar se congelan productos y total, para que un cambio
   de precio hecho en otro equipo no mueva una cuenta a medio cobrar. */
var dv=null;
function cen(x){return Math.round(x*100)/100}
function pagado(){return dv&&dv.partes?dv.partes.filter(function(p){return p.pay}):[]}
function mDiv(modo){
 if(modo==undefined)dv={n:2,modo:'igual',asig:{},items:lineas(),t:T(),partes:null};else dv.modo=modo;
 var u=unidades(),pr=reparte();
 modal('<h3>Dividir cuenta</h3><p class="mut" style="margin:0 0 10px">Total '+M(dv.t.total)+'</p><div class="roles">'+[['igual','Partes iguales'],['prod','Por producto'],['monto','Por monto']].map(function(x){return '<button class="btn '+(dv.modo==x[0]?'pri':'')+'" onclick="mDiv(\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div>'+
 (dv.modo=='monto'?'<p class="mut">Cobras una cantidad a cada persona hasta completar el total.</p>':'<div class="ren" style="margin:12px 0"><span>Personas</span><span class="q"><button aria-label="Una menos" onclick="dvN(-1)">−</button><b>'+dv.n+'</b><button aria-label="Una más" onclick="dvN(1)">+</button></span></div>')+
 (dv.modo=='prod'?'<p class="mut" style="margin:0">Toca quién paga cada cosa. Lo que quede en "Todos" se reparte.</p>'+u.map(function(x,i){return '<div class="ln" style="display:block"><div class="ren"><span class="n min b">'+E(x.name)+'</span><b>'+M(x.price)+'</b></div><div class="quien">'+[0].concat(Array.from({length:dv.n},function(_,k){return k+1})).map(function(k){return '<button class="'+((dv.asig[i]||0)==k?'on':'')+'" onclick="dv.asig['+i+']='+k+';dvY()">'+(k||'Todos')+'</button>'}).join('')+'</div></div>'}).join(''):'')+
 (dv.modo=='monto'?'':'<div class="card" style="margin-top:12px;padding:10px 16px">'+pr.map(function(p){return '<div class="ren"><span>'+p.q+'</span><b>'+M(p.m)+'</b></div>'}).join('')+'</div>')+
 '<button class="btn pri big" onclick="dv.partes=reparte();mPartes()">Continuar</button><button class="btn txt big" onclick="dv=null;mPay()">Volver</button>')}
function dvY(){var y=$('#mb').scrollTop;mDiv(dv.modo);$('#mb').scrollTop=y}
function dvN(d){dv.n=Math.min(12,Math.max(2,dv.n+d));Object.keys(dv.asig).forEach(function(k){if(dv.asig[k]>dv.n)dv.asig[k]=0});dvY()}
function unidades(){var l=[];dv.items.forEach(function(i){for(var k=0;k<i.qty;k++)l.push(i)});return l}
// Los centavos que sobran al redondear se van a la última persona.
function reparte(){
 if(dv.modo=='monto')return[{q:'Primer pago',m:cen(dv.t.total)}];
 var c=Array(dv.n).fill(0),tot=Math.round(dv.t.total*100);
 if(dv.modo=='igual')c=c.map(function(){return tot/dv.n});
 else{var u=unidades(),f=dv.t.sub?dv.t.total/dv.t.sub*100:0;u.forEach(function(x,i){var q=dv.asig[i]||0;if(q)c[q-1]+=x.price*f;else c=c.map(function(v){return v+x.price*f/dv.n})})}
 var l=c.map(function(v,i){return{q:'Persona '+(i+1),m:Math.floor(v+1e-6)}}).filter(function(p){return p.m>0}),s=l.reduce(function(a,p){return a+p.m},0);
 if(l.length)l[l.length-1].m+=tot-s;l.forEach(function(p){p.m/=100});return l}
function mPartes(){
 var pg=pagado(),falta=cen(dv.t.total-pg.reduce(function(a,p){return a+p.m},0));
 if(!falta)return cierraDiv();
 modal('<p class="mut" style="margin:0">Falta por cobrar</p><p class="tot" style="margin:0 0 10px;font-size:34px">'+M(falta)+'</p>'+dv.partes.map(function(p,i){return '<div class="ln"><span class="n"><b>'+p.q+'</b><br><small class="mut">'+(p.pay?p.pay+(p.chg?' · cambio '+M(p.chg):''):'Pendiente')+'</small></span><b>'+M(p.m)+'</b>'+(p.pay?'<span class="tag">Pagado</span>':'<button class="btn pri" onclick="mParte('+i+')">Cobrar</button>')+'</div>'}).join('')+
 (pg.length?'<button class="btn txt bad big" onclick="mCancDiv()">Cancelar y devolver lo cobrado</button>':'<button class="btn txt big" onclick="mDiv(dv.modo)">Volver</button>'))}
function mParte(i){dv.i=i;dv.m=String(dv.partes[i].m);dv.pay='Efectivo';dv.rec='';pParte()}
function pParte(){
 var p=dv.partes[dv.i];
 modal('<h3>'+p.q+'</h3><label>Cantidad a cobrar</label><input id="dm" type="number" inputmode="decimal" min="0" value="'+dv.m+'" oninput="dv.m=this.value;dCam()"><small class="mut">Si pone menos, el resto queda pendiente.</small><div class="mets">'+['Efectivo','Tarjeta','Transferencia','Otro'].map(function(x){return '<button class="btn '+(dv.pay==x?'pri':'')+'" onclick="dv.pay=\''+x+'\';pParte()">'+x+'</button>'}).join('')+'</div>'+
 (dv.pay=='Efectivo'?'<label>Efectivo recibido</label><input id="dr" type="number" inputmode="decimal" placeholder="Exacto" value="'+dv.rec+'" oninput="dv.rec=this.value;dCam()"><p id="dc" style="font-size:20px;min-height:29px;margin:12px 0 0"></p>':dv.pay=='Transferencia'?bancoHtml():'')+
 '<button class="btn pri big" onclick="okParte()">Confirmar pago</button><button class="btn txt big" onclick="mPartes()">Volver</button>');dCam()}
function dCam(){var e=$('#dc');if(!e)return;var c=(+dv.rec||0)-(+dv.m||0);e.innerHTML=dv.rec===''?'':c>=0?'Cambio: '+M(c):'<span class="low">Faltan '+M(-c)+'</span>'}
function okParte(){
 var p=dv.partes[dv.i],m=cen(+dv.m||0),r=dv.pay=='Efectivo'&&dv.rec!==''?+dv.rec:m,resto=cen(p.m-m);
 if(!(m>0))return toast('Escribe cuánto va a pagar');if(resto<0)return toast('Lo máximo es '+M(p.m));if(r<m)return toast('El efectivo recibido no alcanza');
 p.m=m;p.pay=dv.pay;p.rec=r;p.chg=cen(r-m);if(resto>0)dv.partes.splice(dv.i+1,0,{q:dv.modo=='monto'?'Pago '+(dv.partes.length+1):p.q+' (resto)',m:resto});
 mPartes()}
function mCancDiv(){var e=0,o=0;pagado().forEach(function(p){if(p.pay=='Efectivo')e+=p.m;else o+=p.m});modal('<h3>¿Cancelar la cuenta dividida?</h3>'+(e?'<p>Devuelve <b>'+M(e)+'</b> en efectivo.</p>':'')+(o?'<p>Devuelve <b>'+M(o)+'</b> cobrados con tarjeta, transferencia u otro.</p>':'')+'<p class="mut">El ticket se queda abierto, sin cobrar.</p><button class="btn bad big" onclick="dv=null;closeM();render()">Ya lo devolví, cancelar</button><button class="btn txt big" onclick="mPartes()">Volver</button>')}
function cierraDiv(){
 var l=pagado(),d=dv,su=function(k){return cen(l.reduce(function(a,p){return a+p[k]},0))},ms=Array.from(new Set(l.map(function(p){return p.pay})));
 dv=null;if(!cerrarVenta(d.t,d.items,{pay:ms.length>1?'Dividido':ms[0],rec:su('rec'),chg:su('chg'),pagos:l.map(function(p){return{q:p.q,m:p.m,pay:p.pay,rec:p.rec,chg:p.chg}})}))dv=d}
// Cuánto de una venta se pagó con cierto método
function pagoEn(s,x){return s.pagos?s.pagos.reduce(function(a,p){return a+(p.pay==x?p.m:0)},0):s.pay==x?s.total:0}
function metodos(s){return s.pagos?Array.from(new Set(s.pagos.map(function(p){return p.pay}))):[s.pay]}
