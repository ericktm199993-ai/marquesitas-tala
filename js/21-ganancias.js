/* ---------- Gastos y ganancia ---------- S.gastos = [{id, d:'2026-12-30', n, cat, m, fijo}] */
var CG=['Insumos','Renta','Sueldos','Luz, agua y gas','Equipo','Publicidad','Otros'],gm='';
function mesDe(n){var a=gm.split('-'),d=new Date(+a[0],+a[1]-1+n,1);return d.getFullYear()+'-'+P(d.getMonth()+1)}
function nomMes(m){var a=m.split('-');return new Date(+a[0],+a[1]-1,1).toLocaleDateString('es-MX',{month:'long',year:'numeric'})}
function delMes(m){
 var v=0,g=0,l=(S.gastos||[]).filter(function(x){return x.d.slice(0,7)==m});
 S.sales.forEach(function(s){if(!s.ref&&dk(s.ts).slice(0,7)==m)v+=s.total});l.forEach(function(x){g+=x.m});return{v:v,g:g,l:l,u:v-g}}
function faltanFijos(){var ya=delMes(gm).l.map(function(x){return x.n+'|'+x.cat});return delMes(mesDe(-1)).l.filter(function(x){return x.fijo&&ya.indexOf(x.n+'|'+x.cat)<0})}
function vGan(){
 if(!gm)gm=dk(Date.now()).slice(0,7);
 var a=delMes(gm),b=delMes(mesDe(-1)),pc={},ff=faltanFijos();a.l.forEach(function(x){pc[x.cat]=(pc[x.cat]||0)+x.m});
 var cs=Object.keys(pc).sort(function(x,y){return pc[y]-pc[x]}),mx=cs.length?pc[cs[0]]:1,dif=a.u-b.u;
 return '<div class="mes"><button class="btn" aria-label="Mes anterior" onclick="gm=mesDe(-1);render()">‹</button><b>'+nomMes(gm)+'</b><button class="btn" aria-label="Mes siguiente" onclick="gm=mesDe(1);render()"'+(gm>=dk(Date.now()).slice(0,7)?' disabled':'')+'>›</button><span class="sp"></span><button class="btn pri" onclick="mGas(0)">Agregar gasto</button></div>'+
 (S.corte&&dk(S.corte).slice(0,7)>=gm?'<p class="low">Este equipo ya no guarda todas las ventas de este mes; la ganancia puede salir más baja de lo real.</p>':'')+
 '<div class="card gan"><div><span class="mut">Ventas</span><b>'+M(a.v)+'</b></div><i>−</i><div><span class="mut">Gastos</span><b>'+M(a.g)+'</b></div><i>=</i><div><span class="mut">Ganancia real</span><b class="'+(a.u<0?'low':'')+'">'+M(a.u)+'</b></div></div>'+
 '<p class="mut">'+(a.v?'De cada $100 que vendes, te quedan '+M(a.u/a.v*100)+'. ':'')+(b.v||b.g?(dif>=0?M(dif)+' más':M(-dif)+' menos')+' que en '+nomMes(mesDe(-1))+'.':'')+'</p>'+
 (a.g?'':'<p class="mut">Agrega lo que gastaste en el mes. Mientras falten gastos, la ganancia se verá más alta de lo que es.</p>')+
 (ff.length?'<div class="card row"><span class="sp">'+ff.length+' gasto(s) que se repiten cada mes: '+E(ff.map(function(x){return x.n}).join(', '))+'</span><button class="btn" onclick="ponFijos()">Agregarlos a este mes</button></div>':'')+
 (cs.length?'<div class="card" style="margin-top:10px"><b>En qué se va el dinero</b>'+cs.map(function(c){return '<div class="bar"><span style="width:120px">'+E(c)+'</span><i style="width:'+Math.round(pc[c]/mx*45)+'%"></i><span>'+M(pc[c])+'</span></div>'}).join('')+'</div><div class="card tw" style="margin-top:10px"><b>Gastos del mes</b><table><tr><th>Fecha</th><th>Gasto</th><th>Tipo</th><th class="r">Monto</th><th></th></tr>'+a.l.slice().sort(function(x,y){return x.d<y.d?1:-1}).map(function(x){return '<tr><td>'+x.d.slice(8)+'/'+x.d.slice(5,7)+'</td><td>'+E(x.n)+(x.fijo?' <span class="tag">Cada mes</span>':'')+'</td><td class="mut">'+E(x.cat)+'</td><td class="r">'+M(x.m)+'</td><td class="r"><button class="btn" onclick="mGas('+x.id+')">Editar</button></td></tr>'}).join('')+'</table></div>':'')}
function mGas(id){
 var h=dk(Date.now()),x=id?S.gastos.find(function(g){return g.id==id}):{n:'',cat:CG[0],m:'',d:h.slice(0,7)==gm?h:gm+'-01'};if(!x)return;
 modal('<h3>'+(id?'Editar gasto':'Agregar gasto')+'</h3><label>¿En qué gastaste?</label><input id="g1" placeholder="Ej. Harina, queso, vasos" value="'+E(x.n)+'"><label>Monto</label><input id="g2" type="number" inputmode="decimal" min="0" value="'+x.m+'"><label>Tipo</label><select id="g3">'+CG.map(function(c){return '<option'+(c==x.cat?' selected':'')+'>'+c+'</option>'}).join('')+'</select><label>Fecha</label><input id="g4" type="date" value="'+x.d+'"><label class="pal"><input id="g5" type="checkbox" '+(x.fijo?'checked':'')+'>Se repite cada mes (renta, sueldos…)</label><button class="btn pri big" onclick="saveGas('+id+')">Guardar</button>'+(id?'<button class="btn txt bad big" onclick="delGas('+id+')">Eliminar gasto</button>':'')+'<button class="btn txt big" onclick="closeM()">Cancelar</button>')}
function saveGas(id){
 var o={n:$('#g1').value.trim(),m:Math.round(parseFloat($('#g2').value)*100)/100,cat:$('#g3').value,d:$('#g4').value,fijo:$('#g5').checked?1:0};
 if(!o.n)return toast('Escribe en qué gastaste');if(!(o.m>0))return toast('Escribe un monto válido');if(!/^\d{4}-\d\d-\d\d$/.test(o.d))return toast('Elige la fecha');
 var x=id&&S.gastos.find(function(g){return g.id==id});if(id&&!x)return toast('Ese gasto se eliminó en otro equipo');
 if(x)Object.assign(x,o);else(S.gastos=S.gastos||[]).push(Object.assign({id:++S.n},o));
 var ok=save();gm=o.d.slice(0,7);closeM();render();toast(ok?'Gasto guardado':'No se pudo guardar')}
function delGas(id){S.gastos=S.gastos.filter(function(g){return g.id!=id});save();closeM();render();toast('Gasto eliminado')}
function ponFijos(){var u=new Date(+gm.slice(0,4),+gm.slice(5),0).getDate();faltanFijos().forEach(function(x){S.gastos.push({id:++S.n,n:x.n,cat:x.cat,m:x.m,fijo:1,d:gm+'-'+P(Math.min(+x.d.slice(8),u))})});save();render();toast('Gastos agregados')}
