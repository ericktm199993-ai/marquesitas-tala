/* App instalable. sw.js guarda la app en el equipo para abrirla sin internet y avisa si hay versión nueva. */
var swN=null;
function hayNueva(w){
 swN=w;if(dePedidos()&&!ocupado())return actualizar();
 var d=$('#nuevaV')||document.createElement('div');d.id='nuevaV';d.className='card nuevaV';d.innerHTML='<span>Hay una versión nueva</span><button class="btn pri" onclick="actualizar()">Actualizar</button>';document.body.appendChild(d)}
function actualizar(){
 if(cart.length||pagado().length)return toast('Primero cobra o guarda el ticket actual');
 if(!swN)return;navigator.serviceWorker.addEventListener('controllerchange',function(){location.reload()},{once:true});swN.postMessage('usar')}
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(g){
  if(g.waiting&&navigator.serviceWorker.controller)hayNueva(g.waiting);
  g.addEventListener('updatefound',function(){var w=g.installing;if(w)w.addEventListener('statechange',function(){if(w.state=='installed'&&navigator.serviceWorker.controller)hayNueva(w)})});
  var ver=function(){if(!document.hidden&&navigator.onLine)g.update().catch(function(){})};
  setInterval(ver,30*6e4);document.addEventListener('visibilitychange',ver);
 }).catch(function(){})}
// Un enlace de conexión abierto en el navegador (…#c=código) llena la ventana de conexión.
(function(){var d=/^#c=/.test(location.hash)&&deCodigo(location.hash);if(!d)return;history.replaceState(null,'',location.pathname);setTimeout(function(){rolE='caja';pTD(d.url,d.clave)},0)})();
