/* ---------- Impresora térmica ----------
   IMP.modo: 'sis' (ventana de impresión), 'bt' (Bluetooth directo) o 'rawbt' (app RawBT de Android).
   En los modos directos el ticket se manda como imagen, así salen bien acentos, logo y códigos. */
var IMPS=[['sis','Ventana de impresión'],['bt','Bluetooth directo'],['rawbt','App RawBT']],
 BLE=['000018f0-0000-1000-8000-00805f9b34fb','0000ff00-0000-1000-8000-00805f9b34fb','0000ffe0-0000-1000-8000-00805f9b34fb','0000ae30-0000-1000-8000-00805f9b34fb','0000fee7-0000-1000-8000-00805f9b34fb','49535343-fe7d-4ae5-8fa9-9fafd205e455','e7810a71-73ae-499d-8c15-faa9aef0c3f2'],
 impCan=null,impNom='',impYa=false;
function haySerie(){return 'serial' in navigator}
function ajImp(){
 var m=IMP.modo||'sis',t={sis:'Usa las impresoras instaladas en este equipo. Sirve en la computadora.',bt:'Primero vincula la impresora en los ajustes de Bluetooth y después tócala aquí. Funciona con Chrome; según el modelo, puede que la tablet no la encuentre.',rawbt:'Para tablets Android. Instala RawBT desde Play Store, elige ahí tu impresora y vuelve aquí.'}[m];
 return '<div class="roles">'+IMPS.map(function(x){return '<button class="btn '+(m==x[0]?'pri':'')+'" onclick="ponImp(\'modo\',\''+x[0]+'\')">'+x[1]+'</button>'}).join('')+'</div><p class="mut">'+t+'</p>'+
 (m=='bt'?'<p>'+(impCan?'Conectada: <b>'+E(impNom)+'</b>':'Sin conectar.')+'</p><div class="row">'+(navigator.bluetooth?'<button class="btn" onclick="conBle()">Buscar impresora</button>':'')+(haySerie()?'<button class="btn" onclick="conSerie()">Elegir una ya vinculada</button>':'')+(navigator.bluetooth||haySerie()?'':'<span class="low">Este navegador no puede. Usa Chrome en la tablet o la opción RawBT.</span>')+'</div>':'')+(m!='sis'?'<label class="pal"><input type="checkbox" '+(IMP.corte?'checked':'')+' onchange="ponImp(\'corte\',this.checked?1:0)">Mi impresora corta el papel sola</label>':'')}
function impErr(e){if(e&&e.name=='NotFoundError')return;impCan=null;modal('<h3>No se pudo usar la impresora</h3><p>'+E(e&&e.mio?e.message:'Revisa que esté encendida, con papel y cerca, y que ningún otro equipo la esté usando.')+'</p><p class="mut">Si no aparece o no imprime, prueba con la opción <b>App RawBT</b> en Ajustes.</p><button class="btn pri big" onclick="closeM()">Entendido</button>');if(tab=='aj')render()}
function conectada(n){impNom=n||'Impresora';if(tab=='aj')render();toast('Impresora conectada')}
function pausa(ms){return new Promise(function(r){setTimeout(r,ms)})}
// Bluetooth de bajo consumo
function conBle(){
 return navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:BLE}).then(function(d){
  return d.gatt.connect().then(function(g){return g.getPrimaryServices()}).then(function(l){return Promise.all(l.map(function(s){return s.getCharacteristics().catch(function(){return[]})}))}).then(function(l){
   var c=[].concat.apply([],l).filter(function(x){return x.properties.write||x.properties.writeWithoutResponse}),b=c.find(function(x){return /^0000(2af1|ff02|ffe1|ae01)/.test(x.uuid)})||c[0];
   if(!b)throw Object.assign(new Error('Ese aparato no aceptó la conexión para imprimir.'),{mio:1});
   var sin=b.properties.writeWithoutResponse&&b.writeValueWithoutResponse;
   impCan=function(u){var i=0;return (function va(){if(i>=u.length)return Promise.resolve();var p=u.slice(i,i+100);i+=100;return (sin?b.writeValueWithoutResponse(p).then(function(){return pausa(12)}):b.writeValue(p)).then(va)})()};
   d.addEventListener('gattserverdisconnected',function(){impCan=null;if(tab=='aj'&&!ocupado())render()});conectada(d.name)})}).catch(impErr)}
// Bluetooth clásico: donde Chrome lo permite, recuerda la impresora entre usos
function conSerie(){return navigator.serial.requestPort({}).then(abreSerie).then(function(){conectada('Impresora vinculada')}).catch(impErr)}
function abreSerie(p){
 return (p.writable?Promise.resolve():p.open({baudRate:9600})).then(function(){impNom='Impresora vinculada';
  impCan=function(u){var w=p.writable.getWriter(),i=0;return (function va(){if(i>=u.length)return Promise.resolve();var b=u.slice(i,i+512);i+=512;return w.write(b).then(va)})().finally(function(){w.releaseLock()})};
  p.addEventListener('disconnect',function(){impCan=null})})}
function reconecta(){return impCan||!haySerie()?Promise.resolve():navigator.serial.getPorts().then(function(l){if(l.length==1)return abreSerie(l[0])}).catch(function(){})}

function directo(s){
 if(impYa)return toast('Espera, se está imprimiendo');impYa=true;
 return dibuja(s).then(aPuntos).then(function(u){
  if(IMP.modo=='rawbt'){var b='';for(var i=0;i<u.length;i+=8192)b+=String.fromCharCode.apply(null,u.subarray(i,i+8192));abreApp('intent:base64,'+btoa(b)+'#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;');return}
  return reconecta().then(function(){if(!impCan)throw Object.assign(new Error('La impresora no está conectada. Conéctala en Ajustes → Impresora.'),{mio:1});return impCan(u)}).then(function(){toast('Ticket enviado a la impresora')})
 }).catch(impErr).then(function(){impYa=false})}
function abreApp(u){location.href=u}

/* Dibuja el mismo ticket de la vista previa en una imagen del ancho exacto del papel */
function dibuja(s){
 var an=IMP.ancho==58?384:576,k=an/(IMP.ancho==58?174:272),d=document.createElement('div');d.className='tkp w'+IMP.ancho;d.style.cssText='position:fixed;left:-9999px;top:0';d.innerHTML=ticketHtml(s);document.body.appendChild(d);
 var im=d.querySelector('img'),L=document.fonts&&document.fonts.load?document.fonts.load('20px Marcellus').catch(function(){}):0;
 return Promise.all([im&&im.decode?im.decode().catch(function(){}):0,Promise.race([L,pausa(800)])]).then(function(){
  var o=d.getBoundingClientRect(),c=document.createElement('canvas');k=an/o.width;c.width=an;c.height=Math.ceil(o.height*k)+8;
  var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#000';x.textBaseline='alphabetic';
  var X=function(v){return (v-o.left)*k},Y=function(v){return (v-o.top)*k};
  d.querySelectorAll('.lin,.t').forEach(function(e){var r=e.getBoundingClientRect();if(e.className.indexOf('lin')>=0)for(var i=0;i<an;i+=12)x.fillRect(i,Y(r.top),7,2);else x.fillRect(0,Y(r.top),an,2)});
  if(im&&im.naturalWidth){var r=im.getBoundingClientRect(),q=Math.max(1,Math.round(r.width*k)),h=Math.max(1,Math.round(r.height*k));x.imageSmoothingQuality='high';x.drawImage(im,X(r.left),Y(r.top),q,h);trama(x,Math.round(X(r.left)),Math.round(Y(r.top)),q,h)}
  var sv=d.querySelector('svg');if(sv){var b=sv.getBoundingClientRect(),n=+sv.getAttribute('viewBox').split(' ')[2],m=Math.floor(b.width*k/n),x0=Math.round(X(b.left)+(b.width*k-m*n)/2),y0=Math.round(Y(b.top)+(b.width*k-m*n)/2);sv.lastChild.getAttribute('d').replace(/M(\d+) (\d+)/g,function(_,a,e){x.fillRect(x0+a*m,y0+e*m,m,m)})}
  // Texto: cada renglón, donde lo acomodó el navegador
  var w=document.createTreeWalker(d,NodeFilter.SHOW_TEXT),t,rg=document.createRange();
  while(t=w.nextNode()){
   var cs=getComputedStyle(t.parentElement);x.font=cs.fontWeight+' '+parseFloat(cs.fontSize)*k+'px '+cs.fontFamily;
   var ren=[],ul=null;for(var i=0;i<t.length;i++){rg.setStart(t,i);rg.setEnd(t,i+1);var rr=rg.getClientRects()[0];if(!rr||!rr.width)continue;if(!ul||Math.abs(rr.top-ul.y)>3){ul={y:rr.top,h:rr.height,x:rr.left,s:''};ren.push(ul)}ul.s+=t.data[i]}
   ren.forEach(function(l){x.fillText(l.s,X(l.x),Y(l.y+l.h*.78))})}
  d.remove();return c},function(e){d.remove();throw e})}
// Convierte los grises del logo en puntos (Floyd-Steinberg)
function trama(x,l,t,w,h){
 var d=x.getImageData(l,t,w,h),p=d.data,g=new Float32Array(w*h);for(var i=0;i<g.length;i++)g[i]=p[i*4]*.3+p[i*4+1]*.59+p[i*4+2]*.11;
 for(var y=0;y<h;y++)for(var a=0;a<w;a++){i=y*w+a;var v=g[i]<128?0:255,e=(g[i]-v)/16;g[i]=v;if(a+1<w)g[i+1]+=e*7;if(y+1<h){if(a)g[i+w-1]+=e*3;g[i+w]+=e*5;if(a+1<w)g[i+w+1]+=e}p[i*4]=p[i*4+1]=p[i*4+2]=v;p[i*4+3]=255}
 x.putImageData(d,l,t)}
// Imagen a órdenes ESC/POS (GS v 0), en franjas para no llenar la memoria de la impresora
function aPuntos(c){
 var w=c.width/8,p=c.getContext('2d').getImageData(0,0,c.width,c.height).data,o=[27,64];
 for(var y=0;y<c.height;y+=120){var h=Math.min(120,c.height-y);o.push(29,118,48,0,w&255,w>>8,h&255,h>>8);for(var f=y;f<y+h;f++)for(var b=0;b<w;b++){var v=0;for(var i=0;i<8;i++)v=v<<1|(p[(f*c.width+b*8+i)*4]<140?1:0);o.push(v)}}
 o.push(27,100,4);if(IMP.corte)o.push(29,86,66,0);return new Uint8Array(o)}
