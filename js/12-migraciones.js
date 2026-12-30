function mig(){var by={};S.products.forEach(function(p){var m=/^(.+) (GRANDE|PEQUEÑO|CHICO)$/.exec(p.name);if(p.cat=='BEBIDAS PREPARADAS'&&m)(by[m[1]]=by[m[1]]||[]).push(p)});var ch=false;Object.keys(by).forEach(function(b){var l=by[b],f=l[0];S.products=S.products.filter(function(p){return l.indexOf(p)<0});S.products.push({id:++S.n,name:b,cat:'BEBIDAS PREPARADAS',price:50,pg:60,track:0,stock:0,min:0,pic:0,dul:f.dul?1:0});ch=true});if(ch){S.products.sort(function(a,b){return a.name<b.name?-1:1});save()}}
mig();
/* Catálogo de enero 2027: una sola ficha por bebida (chico y grande), sin avellana y con la mezcla de dos sabores.
   Corre una vez, solo en la caja y ya sincronizada, para que el cambio llegue igual a todos los equipos.
   Si un ticket o pedido sin cobrar usa una ficha que desaparece, espera a que se cobre. */
function catalogo2(){
 if(cart.length||(S.cfg||{}).cat2||TD.cat2||$('#modal').style.display=='flex')return false;
 var by={},quita=[],pares=[],be=S.products.filter(function(p){return /^BEBIDAS/.test(p.cat)});
 be.forEach(function(p){
  if(/^AVELLANA( |$)/i.test(p.name))return quita.push(p.id);
  var m=/^(.+?) (GRANDE|PEQUEÑO|PEQUEÑA|CHICO|CHICA)$/i.exec(p.name);if(!m||p.track||p.pg>0)return;
  var k=p.cat+'|'+m[1].toUpperCase(),o=by[k]=by[k]||{n:m[1]};o[/^G/i.test(m[2])?'g':'c']=p});
 Object.keys(by).forEach(function(k){var o=by[k];if(o.c&&o.g&&o.g.price>=o.c.price){pares.push(o);quita.push(o.g.id)}});
 var usa=function(l){return l.some(function(i){return quita.indexOf(i.id)>=0})};
 if((S.open||[]).some(function(o){return usa(o.cart)})||(S.web||[]).some(function(w){return w.est<3&&usa(w.items)}))return false;
 var antes=JSON.stringify(S);
 guardarCopia('Antes de juntar los tamaños de las bebidas');
 pares.forEach(function(o){o.c.name=o.n;o.c.pg=o.g.price>o.c.price?o.g.price:0});
 S.products=S.products.filter(function(p){return quita.indexOf(p.id)<0});
 if(sabores().length>1&&!S.products.some(function(p){return p.mez}))S.products.push({id:++S.n,name:'MEZCLA DE DOS SABORES',cat:'BEBIDAS PREPARADAS',price:50,pg:60,track:0,stock:0,min:0,pic:0,dul:1,mez:1});
 S.products.sort(function(a,b){return a.name<b.name?-1:1});
 S.cfg=Object.assign({},S.cfg,{cat2:1});
 if(!save()){S=JSON.parse(antes);return false}
 TD.cat2=1;saveTD();render();return true}
// Las perlas de mora azul quedan apagadas hasta nuevo aviso. Una sola vez: después se manejan en "Qué hay hoy".
function catalogo3(){
 if((S.cfg||{}).cat3||TD.cat3||cart.length)return;
 S.products.forEach(function(p){if(/^1\. PERLAS DE MORA AZUL$/i.test(p.name))p.na=1});
 S.cfg=Object.assign({},S.cfg,{cat3:1});if(save()){TD.cat3=1;saveTD()}}
// Horario del negocio, una sola vez: lunes a jueves de 6 a 10:30 pm, viernes y sábado de 6 a 11 pm. El domingo se respeta como esté.
// Después se cambia en Ajustes.
function horario1(){
 if((S.cfg||{}).hor1||TD.hor1)return;
 var w=Object.assign({},(S.cfg||{}).web),h=Object.assign({},w.hor);
 [1,2,3,4,5,6].forEach(function(d){h[d]=['18:00',d<5?'22:30':'23:00']});w.hor=h;
 S.cfg=Object.assign({},S.cfg,{web:w,hor1:1});if(save()){TD.hor1=1;saveTD()}}
// Sabores que se pueden mezclar: las bebidas preparadas con tamaño chico y grande.
function sabores(){return S.products.filter(function(p){return p.cat=='BEBIDAS PREPARADAS'&&!p.mez&&p.name.indexOf('1. ')!=0&&!noHay(p)}).sort(function(a,b){return a.name<b.name?-1:1})}
function bonito(s){s=s.replace(/^1\. /,'').toLowerCase();return s.charAt(0).toUpperCase()+s.slice(1)}
if(!S.cli)S.cli=[];
