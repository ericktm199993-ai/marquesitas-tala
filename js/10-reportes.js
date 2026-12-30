/* ---------- Reportes ---------- */
function delPeriodo(){var now=Date.now(),f={hoy:dk(now),'7':dk(now-6*864e5),'30':dk(now-29*864e5),todo:'0'}[rng];return S.sales.filter(function(s){return dk(s.ts)>=f})}
function exportar(){
 var l=delPeriodo();if(!l.length)return toast('No hay ventas en este periodo');
 var q=function(v){var n=typeof v=='number';v=String(v);if(!n&&/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 var f=[['Ticket','Fecha','Hora','Cliente','Producto','Cantidad','Precio','Importe','Descuento del ticket','Total del ticket','Pago','Estado']];
 l.forEach(function(s){var d=new Date(s.ts);s.items.forEach(function(i,k){f.push([s.id,dk(s.ts),P(d.getHours())+':'+P(d.getMinutes()),s.cn||'',i.name,i.qty,i.price,i.price*i.qty,k?'':s.disc,k?'':s.total,s.pagos?s.pagos.map(function(p){return p.pay+' '+p.m.toFixed(2)}).join(' + '):s.pay,s.ref?'Reembolsada':'Cobrada'])})});
 var ok=bajarArchivo('ventas-tala-'+dk(Date.now())+'.csv','\ufeff'+f.map(function(x){return x.map(q).join(',')}).join('\r\n'),'text/csv');toast(ok?'Archivo enviado a Descargas':'No se pudo exportar')}
var rv='ventas';
function vRep(){
 var gan=TD.rol!='caja';if(!gan)rv='ventas';
 return '<div class="cab"><h2>Reportes</h2>'+(rv=='ventas'?'<button class="btn" onclick="exportar()">Exportar a Excel</button>':'')+'</div>'+
 (gan?'<div class="seg" role="group" aria-label="Tipo de reporte">'+[['ventas','Ventas'],['gan','Gastos y ganancia']].map(function(x){return '<button class="'+(rv==x[0]?'on':'')+'" aria-pressed="'+(rv==x[0])+'" onclick="rv=\''+x[0]+'\';render()">'+x[1]+'</button>'}).join('')+'</div>':'')+(rv=='gan'?vGan():vEst())}
function hora(h){return (h%12||12)+(h<12?' am':' pm')}
// Cuentas del periodo. Los productos se juntan por ficha, sin separar tamaño ni azúcar.
function estad(l){
 var e={tot:0,n:0,ref:0,pp:{},pm:{},pd:{},h:Array(24).fill(0),ds:Array(7).fill(0),dn:Array(7).fill(0)};
 l.forEach(function(s){
  if(s.ref){e.ref++;return}var d=new Date(s.ts),k=dk(s.ts);e.tot+=s.total;e.n++;
  metodos(s).forEach(function(m){e.pm[m]=(e.pm[m]||0)+pagoEn(s,m)});
  if(!(k in e.pd)){e.pd[k]=0;e.dn[d.getDay()]++}e.pd[k]+=s.total;e.h[d.getHours()]++;e.ds[d.getDay()]+=s.total;
  s.items.forEach(function(i){var p=prod(i.id),c=i.id||i.name,o=e.pp[c]||(e.pp[c]={n:p?p.name:i.name,q:0,m:0});o.q+=i.qty;o.m+=i.qty*i.price})});
 return e}
function columnas(l){var mx=Math.max.apply(null,l.map(function(x){return x.v}).concat([1e-9]));return '<div class="cols">'+l.map(function(x){return '<div class="'+(x.v==mx?'top':'')+'" title="'+x.t+': '+x.x+'"><small>'+(x.v==mx?x.x:'')+'</small><i style="height:'+Math.round(x.v/mx*100)+'px"></i><span>'+x.c+'</span></div>'}).join('')+'</div>'}
function vEst(){
 var e=estad(delPeriodo()),dias=Object.keys(e.pd).sort().slice(-31),mx=Math.max.apply(null,dias.map(function(d){return e.pd[d]}).concat([1]));
 var ps=Object.keys(e.pp).map(function(k){return e.pp[k]}).sort(function(a,b){return b.q-a.q||b.m-a.m}),mq=ps[0]?ps[0].q:1;
 var menos=S.products.filter(function(p){return !/INGREDIENTES/.test(p.cat)&&p.name.indexOf('1. ')!=0}).map(function(p){return{n:p.name,q:(e.pp[p.id]||{q:0}).q}}).sort(function(a,b){return a.q-b.q||(a.n<b.n?-1:1)}),cero=menos.filter(function(p){return !p.q});
 var hs=[],i;for(i=0;i<24;i++)if(e.h[i])hs.push({v:e.h[i],c:(i%12||12)+(i<12?'a':'p'),t:hora(i)+' a '+hora((i+1)%24),x:e.h[i]});
 var pico=hs.slice().sort(function(x,y){return y.v-x.v})[0],ND=['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'],DL=['los domingos','los lunes','los martes','los miércoles','los jueves','los viernes','los sábados'];
 var ds=[1,2,3,4,5,6,0].map(function(d){var v=e.dn[d]?e.ds[d]/e.dn[d]:0;return{v:v,c:ND[d],t:ND[d],x:'$'+Math.round(v),d:d}}),md=ds.slice().sort(function(x,y){return y.v-x.v})[0];
 return '<div class="chips">'+[['hoy','Hoy'],['7','7 días'],['30','30 días'],['todo','Todo']].map(function(r){return '<button class="chip '+(rng==r[0]?'on':'')+'" onclick="rng=\''+r[0]+'\';render()">'+r[1]+'</button>'}).join('')+'</div>'+(S.corte&&rng=='todo'?'<p class="mut">Este equipo guarda las ventas desde el '+fd(S.corte)+'. Las anteriores siguen en tu cuenta de Google.</p>':'')+
 '<div class="kpis"><div class="card"><b>'+M(e.tot)+'</b><span>Ventas netas</span></div><div class="card"><b>'+e.n+'</b><span>Tickets</span></div><div class="card"><b>'+M(e.n?e.tot/e.n:0)+'</b><span>Ticket promedio</span></div><div class="card"><b>'+e.ref+'</b><span>Reembolsos</span></div></div>'+
 (!e.n?'<div class="card vac" style="height:auto">Sin ventas en este periodo.</div>':
 '<div class="dos"><div class="card"><b>Horas pico</b><p class="mut">Vendes más de <b>'+pico.t+'</b>: '+Math.round(pico.v/e.n*100)+'% de los tickets.</p>'+columnas(hs)+'</div>'+
 '<div class="card"><b>Mejores días</b><p class="mut">'+(Object.keys(e.pd).length>1?'En promedio vendes más <b>'+DL[md.d]+'</b>.':'Elige un periodo más largo para comparar días.')+'</p>'+columnas(ds)+'</div>'+
 '<div class="card"><b>Lo que más se vende</b>'+ps.slice(0,8).map(function(p){return '<div class="rk"><span class="min b">'+E(p.n)+'</span><b>'+p.q+'</b><i style="width:'+Math.round(p.q/mq*100)+'%"></i></div>'}).join('')+'</div>'+
 '<div class="card"><b>Lo que menos se vende</b>'+(cero.length?'<p class="mut">'+cero.length+' producto(s) sin ninguna venta en este periodo.</p>':'')+menos.slice(0,8).map(function(p){return '<div class="ln"><span class="n"><span class="min b">'+E(p.n)+'</span></span><b class="'+(p.q?'':'low')+'">'+p.q+'</b></div>'}).join('')+(cero.length>8?'<details><summary>Ver los '+cero.length+' sin ventas</summary><p class="mut">'+E(cero.map(function(p){return p.n.toLowerCase()}).join(', '))+'</p></details>':'')+'</div></div>'+
 '<div class="card" style="margin-top:10px"><b>Ventas por día</b>'+dias.map(function(d){return '<div class="bar"><span style="width:52px">'+d.slice(8)+'/'+d.slice(5,7)+'</span><i style="width:'+Math.round(e.pd[d]/mx*55)+'%"></i><span>'+M(e.pd[d])+'</span></div>'}).join('')+'</div>'+
 '<div class="card tw" style="margin-top:10px"><b>Por método de pago</b><table>'+Object.keys(e.pm).map(function(n){return '<tr><td>'+E(n)+'</td><td class="r">'+M(e.pm[n])+'</td></tr>'}).join('')+'</table></div>'+
 '<div class="card tw" style="margin-top:10px"><details><summary><b>Todos los productos vendidos</b></summary><table><tr><th>Producto</th><th class="r">Cantidad</th><th class="r">Importe</th></tr>'+ps.map(function(p){return '<tr><td><span class="min b">'+E(p.n)+'</span></td><td class="r">'+p.q+'</td><td class="r">'+M(p.m)+'</td></tr>'}).join('')+'</table></details></div>')}
