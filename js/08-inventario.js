/* ---------- Qué hay hoy ----------
   p.na = hoy no hay. S.cfg.jel = [[nombre, precio, estado]]; estado 1 hay, 0 hoy no hay, -1 quitado de la lista.
   Los jellys nunca se borran ni cambian de lugar: la página los pide por su posición. */
function noHay(p){return !!p.na||(p.track&&p.stock<=0)}
function jels(){return (S.cfg||{}).jel||[['Jelly de lichi',10,1],['Jelly de maracuyá',10,1],['Jelly de manzana verde',10,1],['Jelly de fresa',10,0]]}
function hayJel(j){return j[2]==1}
function ponJel(i,v){var l=jels().map(function(j){return j.slice()});l[i][2]=v;ponCfg('jel','',l);render()}
function nuevoJel(){modal('<h3>Nuevo sabor de jelly</h3><label>Sabor</label><input id="jn" placeholder="Ej. Mango"><label>Precio</label><input id="jp" type="number" inputmode="decimal" min="0" value="10"><button class="btn pri big" onclick="okJel()">Agregar</button><button class="btn txt big" onclick="closeM()">Cancelar</button>');$('#jn').focus()}
function okJel(){
 var n=$('#jn').value.trim().replace(/^jelly( de)? /i,'').toLowerCase().slice(0,30),p=parseFloat($('#jp').value);if(!n||!(p>=0))return toast('Escribe el sabor y el precio');
 n='Jelly de '+n;var l=jels().map(function(j){return j.slice()}),k=l.findIndex(function(j){return llano(j[0])==llano(n)});
 // Si ya existía con otro precio se agrega aparte, para no cambiar pedidos en camino.
 if(k>=0&&l[k][1]==p)l[k][2]=1;else{if(k>=0)l[k][2]=-1;l.push([n,p,1])}
 ponCfg('jel','',l);closeM();render();toast('Sabor agregado')}
function mQuitaJel(){modal('<h3>Quitar un sabor</h3><p class="mut">Si solo se acabó por hoy, mejor apágalo en la lista.</p>'+jels().map(function(j,i){return j[2]<0?'':'<div class="ln"><span class="n">'+E(j[0])+'</span><button class="btn bad" onclick="ponJel('+i+',-1);mQuitaJel()">Quitar</button></div>'}).join('')+'<button class="btn txt big" onclick="closeM()">Listo</button>')}
function ponHay(id){var p=prod(id);if(!p)return;p.na=p.na?0:1;save();render()}
function hoyHtml(){
 var bt=function(si,t,f){return '<button class="'+(si?'on':'')+'" aria-pressed="'+!!si+'" onclick="'+f+'">'+E(t)+'</button>'},g=function(t,f){var l=S.products.filter(f).sort(function(a,b){return a.name<b.name?-1:1});return l.length?{t:t,n:l.filter(function(p){return p.na}).length,h:'<div class="quien">'+l.map(function(p){return bt(!p.na,bonito(p.name),'ponHay('+p.id+')')}).join('')+'</div>'}:null},be=function(p){return /^BEBIDAS/.test(p.cat)};
 var top=g('Toppings para bebidas',function(p){return be(p)&&p.name.indexOf('1. ')==0&&!/JELLY/.test(p.name)}),mas=[g('Ingredientes',function(p){return p.cat=='INGREDIENTES'&&p.name.indexOf('1. ')!=0}),g('Bebidas y sabores',function(p){return be(p)&&p.name.indexOf('1. ')!=0}),g('Marquesitas',function(p){return /MARQUESITA/.test(p.cat)})].filter(Boolean);
 return '<section class="card hoy"><h3>Qué hay hoy</h3><p class="mut">Toca para prender o apagar. Lo apagado no se puede pedir en la caja ni en la página.</p><b>Jelly</b><div class="quien">'+jels().map(function(j,i){return j[2]<0?'':bt(hayJel(j),bonito(j[0].replace('Jelly de ','')),'ponJel('+i+','+(hayJel(j)?0:1)+')')}).join('')+'</div><div><button class="btn txt" onclick="nuevoJel()">Agregar sabor</button><button class="btn txt" onclick="mQuitaJel()">Quitar sabor</button></div>'+
 (top?'<b>'+top.t+'</b>'+top.h:'')+mas.map(function(x){return '<details '+(hoyAb[x.t]?'open':'')+' ontoggle="hoyAb[\''+x.t+'\']=this.open"><summary>'+x.t+(x.n?' <span class="low">'+x.n+' apagado(s)</span>':'')+'</summary>'+x.h+'</details>'}).join('')+'</section>'}
var hoyAb={};

/* ---------- Inventario ---------- */
function vInv(){
 var low=S.products.filter(function(p){return p.track&&p.stock<=p.min}).length;
 return '<div class="cab"><h2>Inventario</h2></div>'+hoyHtml()+'<h3 class="sub">Existencias</h3>'+(low?'<p class="low">'+low+' producto(s) con existencias bajas</p>':'<p class="mut">Todo con existencias suficientes.</p>')+chips()+'<div class="card tw"><table><tr><th>Producto</th><th class="r">Existencias</th><th class="r">Mínimo</th><th></th></tr>'+
 lst().filter(function(p){return p.track}).map(function(p){var l=p.stock<=p.min;return '<tr><td><span class="min b">'+E(p.name)+'</span></td><td class="r '+(l?'low':'')+'">'+p.stock+'</td><td class="r">'+p.min+'</td><td class="r"><button class="btn" onclick="mAdj('+p.id+')">Ajustar</button></td></tr>'}).join('')+'</table></div>';
}
function mAdj(id){var p=prod(id);modal('<h3>Ajustar '+E(p.name)+'</h3><p>Existencias actuales: <b>'+p.stock+'</b></p><label>Cantidad a sumar (o restar con signo −)</label><input id="adj" type="number" inputmode="numeric" placeholder="Ej. 20 o -3"><button class="btn pri big" onclick="doAdj('+id+')">Guardar ajuste</button><button class="btn txt big" onclick="closeM()">Cancelar</button>')}
function doAdj(id){var v=parseFloat($('#adj').value);if(isNaN(v))return toast('Escribe una cantidad');var p=prod(id);p.stock=Math.max(0,p.stock+v);save();closeM();render()}

