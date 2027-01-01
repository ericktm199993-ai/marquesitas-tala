/* Cambia VERSION en cada actualización publicada: así los equipos saben que hay una nueva. */
var VERSION='2027-01-01.1',APP='tala-app-'+VERSION,LETRAS='tala-letras';
var ARCHIVOS=['./','index.html','manifest.webmanifest','css/estilos.css','iconos/icono-192.png','iconos/icono-512.png',
'js/01-logo.js','js/02-datos.js','js/03-utilidades.js','js/04-navegacion.js','js/05-venta.js','js/06-productos.js','js/07-ajustes.js','js/08-inventario.js','js/09-historial.js','js/10-reportes.js','js/11-caja.js','js/12-migraciones.js','js/13-clientes.js','js/14-respaldo.js','js/15-categorias.js','js/16-tarjeta-digital.js','js/17-sincronizacion.js','js/18-cocina.js','js/19-app.js','js/20-qr.js','js/21-ganancias.js','js/22-dividir.js','js/23-pedidos.js','js/24-impresora.js','js/25-inicio.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(APP).then(function(c){return c.addAll(ARCHIVOS.map(function(a){return new Request(a,{cache:'reload'})}))}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(l){return Promise.all(l.filter(function(k){return k.indexOf('tala-app-')==0&&k!=APP}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('message',function(e){if(e.data=='usar')self.skipWaiting()});
self.addEventListener('fetch',function(e){
 var u=new URL(e.request.url);if(e.request.method!='GET')return;
 if(u.origin==self.location.origin)return e.respondWith(caches.open(APP).then(function(c){return c.match(e.request,{ignoreSearch:true})}).then(function(r){return r||fetch(e.request)}));
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open(LETRAS).then(function(c){return c.match(e.request).then(function(r){return r||fetch(e.request).then(function(n){c.put(e.request,n.clone());return n})})}));
});
