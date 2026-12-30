/* ---------- Reportes ---------- */
function delPeriodo(){var now=Date.now(),f={hoy:dk(now),'7':dk(now-6*864e5),'30':dk(now-29*864e5),todo:'0'}[rng];return S.sales.filter(function(s){return dk(s.ts)>=f})}
function exportar(){
 var l=delPeriodo();if(!l.length)return toast('No hay ventas en este periodo');
 var q=function(v){var n=typeof v=='number';v=String(v);if(!n&&/^[=+\-@]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 var f=[['Ticket','Fecha','Hora','Cliente','Producto','Cantidad','Precio','Importe','Descuento del ticket','Total del ticket','Pago','Estado']];
 l.forEach(function(s){var d=new Date(s.ts);s.items.forEach(function(i,k){f.push([s.id,dk(s.ts),P(d.getHours())+':'+P(d.getMinutes()),s.cn||'',i.name,i.qty,i.price,i.price*i.qty,k?'':s.disc,k?'':s.total,s.pay,s.ref?'Reembolsada':'Cobrada'])})});
 var ok=bajarArchivo('ventas-tala-'+dk(Date.now())+'.csv','\ufeff'+f.map(function(x){return x.map(q).join(',')}).join('\r\n'),'text/csv');toast(ok?'Archivo enviado a Descargas':'No se pudo exportar')}
function vRep(){
 var l=delPeriodo();
 var ok=l.filter(function(s){return !s.ref}),rf=l.filter(function(s){return s.ref});
 var tot=ok.reduce(function(a,s){return a+s.total},0),pp={},pm={},pd={};
 ok.forEach(function(s){pm[s.pay]=(pm[s.pay]||0)+s.total;pd[dk(s.ts)]=(pd[dk(s.ts)]||0)+s.total;s.items.forEach(function(i){var o=pp[i.name]||(pp[i.name]={q:0,m:0});o.q+=i.qty;o.m+=i.qty*i.price})});
 var days=Object.keys(pd).sort(),mx=Math.max.apply(null,days.map(function(d){return pd[d]}).concat([1]));
 return '<div class="cab"><h2>Reportes</h2>'+'<button class="btn" onclick="exportar()">Exportar a Excel</button></div><div class="chips">'+[['hoy','Hoy'],['7','7 días'],['30','30 días'],['todo','Todo']].map(function(r){return '<button class="chip '+(rng==r[0]?'on':'')+'" onclick="rng=\''+r[0]+'\';render()">'+r[1]+'</button>'}).join('')+'</div>'+(S.corte&&rng=='todo'?'<p class="mut">Este equipo guarda las ventas desde el '+fd(S.corte)+'. Las anteriores siguen en tu cuenta de Google.</p>':'')+
 '<div class="kpis"><div class="card"><b>'+M(tot)+'</b><span>Ventas netas</span></div><div class="card"><b>'+ok.length+'</b><span>Tickets</span></div><div class="card"><b>'+M(ok.length?tot/ok.length:0)+'</b><span>Ticket promedio</span></div><div class="card"><b>'+rf.length+'</b><span>Reembolsos</span></div></div>'+
 '<div class="card"><b>Ventas por día</b>'+(days.length?days.map(function(d){return '<div class="bar"><span style="width:80px">'+d.slice(5)+'</span><i style="width:'+Math.round(pd[d]/mx*55)+'%"></i><span>'+M(pd[d])+'</span></div>'}).join(''):'<p class="mut">Sin ventas en este periodo.</p>')+'</div>'+
 '<div class="card tw" style="margin-top:8px"><b>Por producto</b><table><tr><th>Producto</th><th class="r">Cantidad</th><th class="r">Importe</th></tr>'+Object.keys(pp).sort(function(a,b){return pp[b].m-pp[a].m}).map(function(n){return '<tr><td>'+E(n)+'</td><td class="r">'+pp[n].q+'</td><td class="r">'+M(pp[n].m)+'</td></tr>'}).join('')+'</table></div>'+
 '<div class="card tw" style="margin-top:8px"><b>Por método de pago</b><table>'+Object.keys(pm).map(function(n){return '<tr><td>'+n+'</td><td class="r">'+M(pm[n])+'</td></tr>'}).join('')+'</table></div>';
}

