/* ---------- Historial ---------- */
function vHist(){
 var l=S.sales.slice().reverse().slice(0,200);
 return '<div class="cab"><h2>Historial de ventas</h2></div>'+(l.length?'<div class="card tw"><table><tr><th>Ticket</th><th>Fecha</th><th>Pago</th><th class="r">Total</th><th></th></tr>'+l.map(function(s){return '<tr><td>#'+s.id+(s.ref?' <span class="tag bad">Reembolsada</span>':'')+'</td><td>'+fd(s.ts)+'</td><td>'+s.pay+'</td><td class="r">'+M(s.total)+'</td><td class="r"><button class="btn" onclick="mSale('+s.id+')">Ver</button></td></tr>'}).join('')+'</table></div>':'<p class="mut">Todavía no hay ventas. Cobra la primera desde la pestaña Venta.</p>');
}
function mSale(id){var s=S.sales.find(function(x){return x.id==id});
 modal('<h3>Ticket #'+s.id+'</h3><p class="mut">'+fd(s.ts)+' · '+E(s.pay)+(s.cn?' · '+E(s.cn):'')+'</p>'+s.items.map(function(i){return '<div class="ln"><span class="n">'+i.qty+' × '+E(i.name)+'</span><b>'+M(i.price*i.qty)+'</b></div>'}).join('')+(s.disc?'<div class="ln"><span class="n">Descuento</span><b>−'+M(s.disc)+'</b></div>':'')+'<div class="ln"><span class="n"><b>Total</b></span><b>'+M(s.total)+'</b></div>'+(s.ref?'<p class="low">Reembolsada el '+fd(s.ref)+'</p>':'')+'<button class="btn big" onclick="imprimir('+id+')">Imprimir ticket</button>'+(s.ref||!esCaja()?'':'<button class="btn bad big" onclick="refund('+id+')">Reembolsar venta</button>')+'<button class="btn txt big" onclick="closeM()">Cerrar</button>')}
function refund(id){var s=S.sales.find(function(x){return x.id==id});s.ref=Date.now();var c0=s.cid&&CL(s.cid);if(c0)c0.v=c0.v.filter(function(t){return t!=s.ts});s.items.forEach(function(i){var p=prod(i.id);if(p&&p.track)p.stock+=i.qty});(S.coc||[]).forEach(function(o){if(o.sid==id&&!o.est)o.est=9});save();closeM();render();toast('Venta reembolsada')}

function imprimir(id){var s=S.sales.find(function(x){return x.id==id});
 $('#imp').innerHTML='<h1>Marquesitas TALA</h1><p class="c">Ticket #'+s.id+' · '+fd(s.ts)+'</p>'+s.items.map(function(i){return '<div><span>'+i.qty+' × '+E(i.name)+'</span><span>'+M(i.price*i.qty)+'</span></div>'}).join('')+(s.disc?'<div><span>Descuento</span><span>−'+M(s.disc)+'</span></div>':'')+'<div class="t"><span>Total</span><span>'+M(s.total)+'</span></div><div><span>'+E(s.pay)+'</span><span>'+M(s.rec)+'</span></div>'+(s.chg?'<div><span>Cambio</span><span>'+M(s.chg)+'</span></div>':'')+(s.ref?'<p class="c"><b>REEMBOLSADA</b></p>':'')+'<p class="c">¡Gracias por tu visita!</p>';
 window.print()}

