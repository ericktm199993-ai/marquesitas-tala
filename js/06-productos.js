/* ---------- Productos ---------- */
function vProd(){
 return '<div class="cab"><h2>Productos</h2><button class="btn txt" onclick="mCat()">Nueva categoría</button><button class="btn pri" onclick="mProd(0)">Agregar producto</button></div>'+chips()+'<div class="card tw"><table><tr><th>Nombre</th><th>Categoría</th><th class="r">Precio</th><th class="r">Existencias</th><th></th></tr>'+
 lst().map(function(p){return '<tr><td><span class="min b">'+E(p.name)+'</span></td><td class="mut"><span class="min b">'+E(p.cat)+'</span></td><td class="r">'+M(p.price)+'</td><td class="r">'+(p.track?p.stock:'—')+'</td><td class="r"><button class="btn" onclick="mProd('+p.id+')">Editar</button></td></tr>'}).join('')+'</table></div>';
}
var stAb=0; // existencias al abrir la ficha
function mProd(id){
 var p=id?prod(id):{name:'',cat:(pcat=='Todas'?'':pcat),price:'',stock:0,track:1,min:5};stAb=p.stock;
 modal('<h3>'+(id?'Editar producto':'Nuevo producto')+'</h3><label>Nombre</label><input id="f1" value="'+E(p.name)+'"><label>Categoría</label><select id="f2"><option value="">Elige una categoría</option>'+allCats().map(function(c){return '<option value="'+E(c)+'"'+(c==p.cat?' selected':'')+'>'+E(c)+'</option>'}).join('')+'</select><label>Precio</label><input id="f3" type="number" inputmode="decimal" value="'+p.price+'"><label>Precio grande (opcional, si tiene tamaños)</label><input id="f9" type="number" inputmode="decimal" value="'+(p.pg||'')+'">'+
 '<label><input id="f4" type="checkbox" '+(p.track?'checked':'')+'> Controlar existencias</label><label><input id="f7" type="checkbox" '+(p.pic?'checked':'')+'> Preguntar si lleva picante (marquesitas saladas)</label><label><input id="f8" type="checkbox" '+(p.dul?'checked':'')+'> Preguntar nivel de azúcar (bebidas)</label><label>Qué lleva (se ve en la página de pedidos)</label><input id="f10" maxlength="140" placeholder="Ej. Jamón, piña y queso manchego" value="'+E(p.des||'')+'"><label class="pal"><input id="f11" type="checkbox" '+(p.nw?'':'checked')+'>Mostrar en la página de pedidos</label><label>Existencias</label><input id="f5" type="number" value="'+p.stock+'"><label>Avisar cuando queden</label><input id="f6" type="number" value="'+p.min+'">'+
 '<button class="btn pri big" onclick="saveP('+id+')">Guardar</button>'+(id?'<button class="btn txt bad big" onclick="delP('+id+')">Eliminar producto</button>':'')+'<button class="btn txt big" onclick="closeM()">Cancelar</button>');
}
function saveP(id){
 var n=$('#f1').value.trim(),pr=parseFloat($('#f3').value);
 if(!n||isNaN(pr)||pr<0)return toast('Escribe un nombre y un precio válido');
 var o={name:n,cat:$('#f2').value.trim()||'Sin categoría',price:pr,track:$('#f4').checked?1:0,pic:$('#f7').checked?1:0,pg:parseFloat($('#f9').value)||0,dul:$('#f8').checked?1:0,des:$('#f10').value.trim(),nw:$('#f11').checked?0:1,stock:+$('#f5').value||0,min:+$('#f6').value||0};
 if(id&&!prod(id))return toast('Ese producto se eliminó en otro equipo');
 if(id)o.stock=prod(id).stock+(o.stock-stAb); // lo vendido mientras la ficha estaba abierta también cuenta
 if(id)Object.assign(prod(id),o);else{o.id=++S.n;S.products.push(o)}
 save();closeM();render();toast('Producto guardado');
}
function delP(id){modal('<h3>¿Eliminar este producto?</h3><p class="mut">Las ventas anteriores se conservan.</p><button class="btn bad big" onclick="doDel('+id+')">Sí, eliminar</button><button class="btn txt big" onclick="closeM()">Cancelar</button>')}
function doDel(id){S.products=S.products.filter(function(p){return p.id!=id});cart=cart.filter(function(c){return c.id!=id});save();closeM();render()}

