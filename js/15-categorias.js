var pcat='Todas';
function allCats(){return Array.from(new Set(S.products.map(function(p){return p.cat}).concat(S.cats||[]))).sort()}
function mCat(){modal('<h3>Nueva categoría</h3><label>Nombre</label><input id="cn1" placeholder="Ej. POSTRES"><button class="btn pri big" onclick="doCat()">Crear categoría</button><button class="btn txt big" onclick="closeM()">Cancelar</button>')}
function doCat(){var n=$('#cn1').value.trim().toLocaleUpperCase('es-MX');if(!n)return toast('Escribe un nombre');if(allCats().indexOf(n)>=0)return toast('Esa categoría ya existe');(S.cats=S.cats||[]).push(n);pcat=n;save();closeM();render();toast('Categoría creada')}
function lst(){return S.products.filter(function(p){return pcat=='Todas'||p.cat==pcat}).sort(function(a,b){return a.cat==b.cat?(a.name<b.name?-1:1):(a.cat<b.cat?-1:1)})}
function chips(){var cs=['Todas'].concat(allCats());if(cs.indexOf(pcat)<0)pcat='Todas';return '<div class="chips">'+cs.map(function(c){return '<button class="chip min '+(c==pcat?'on':'')+'" onclick="pcat=\''+J(c)+'\';render()">'+E(c)+'</button>'}).join('')+'</div>'}
