/* ---------- Inventario ---------- */
function vInv(){
 var low=S.products.filter(function(p){return p.track&&p.stock<=p.min}).length;
 return '<div class="cab"><h2>Inventario</h2></div>'+(low?'<p class="low">'+low+' producto(s) con existencias bajas</p>':'<p class="mut">Todo con existencias suficientes.</p>')+chips()+'<div class="card tw"><table><tr><th>Producto</th><th class="r">Existencias</th><th class="r">Mínimo</th><th></th></tr>'+
 lst().filter(function(p){return p.track}).map(function(p){var l=p.stock<=p.min;return '<tr><td><span class="min b">'+E(p.name)+'</span></td><td class="r '+(l?'low':'')+'">'+p.stock+'</td><td class="r">'+p.min+'</td><td class="r"><button class="btn" onclick="mAdj('+p.id+')">Ajustar</button></td></tr>'}).join('')+'</table></div>';
}
function mAdj(id){var p=prod(id);modal('<h3>Ajustar '+E(p.name)+'</h3><p>Existencias actuales: <b>'+p.stock+'</b></p><label>Cantidad a sumar (o restar con signo −)</label><input id="adj" type="number" inputmode="numeric" placeholder="Ej. 20 o -3"><button class="btn pri big" onclick="doAdj('+id+')">Guardar ajuste</button><button class="btn txt big" onclick="closeM()">Cancelar</button>')}
function doAdj(id){var v=parseFloat($('#adj').value);if(isNaN(v))return toast('Escribe una cantidad');var p=prod(id);p.stock=Math.max(0,p.stock+v);save();closeM();render()}

