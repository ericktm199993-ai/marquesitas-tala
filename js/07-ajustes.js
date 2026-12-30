/* ---------- Ajustes ----------
   S.cfg se comparte entre los equipos: {neg:{n,tel,dir,red}, tk:{…}, banco:{b,t,c}, maps, caja:{dias,rep,prod}, pin}
   S.logo es el logo del ticket (aparte porque pesa). IMP es de este equipo: su impresora. */
function cfg(g){return (S.cfg||{})[g]||{}}
function ponCfg(g,k,v){
 var c=Object.assign({},S.cfg);if(k)c[g]=Object.assign({},c[g],{});if(k)c[g][k]=v;else c[g]=v;
 var antes=S.cfg;S.cfg=c;if(!save()){S.cfg=antes;return toast('No se pudo guardar')}
 var p=$('#prev');if(p)p.innerHTML=ticketHtml(ventaEj())}
var KI='tala_pos_impresora',IMP={ancho:80,auto:0};
try{IMP=Object.assign(IMP,JSON.parse(localStorage.getItem(KI)))}catch(e){}
function ponImp(k,v){IMP[k]=v;try{localStorage.setItem(KI,JSON.stringify(IMP))}catch(e){}render()}

/* Lo que ve la caja. En los demás equipos no hay límite. */
function diasCaja(){return TD.rol=='caja'?(cfg('caja').dias===undefined?3:cfg('caja').dias):0}
function aLaVista(ts){var d=diasCaja();return !d||dk(ts)>=dk(Date.now()-(d-1)*864e5)}
function puede(t){if(t=='ped')return !!(cfg('web').on&&S._z);return TD.rol!='caja'||(t=='rep'?!!cfg('caja').rep:t=='prod'?cfg('caja').prod!==0:true)}

/* PIN: en caja y cocina protege Ajustes y Conexión. */
var pinOk=0;
function conPin(f){
 if(!TD.rol||TD.rol=='consulta'||!(S.cfg||{}).pin||Date.now()<pinOk)return f();
 conPin.f=f;modal('<h3>PIN del negocio</h3><p class="mut">Esta parte solo la abre quien administra.</p><input id="pin" type="password" inputmode="numeric" autocomplete="off" aria-label="PIN" onkeydown="if(event.key==\'Enter\')okPin()"><button class="btn pri big" onclick="okPin()">Entrar</button><button class="btn txt big" onclick="closeM()">Cancelar</button>');$('#pin').focus()}
function okPin(){if($('#pin').value!==S.cfg.pin){$('#pin').value='';return toast('Ese PIN no es correcto')}pinOk=Date.now()+18e4;closeM();conPin.f()}
function guardaPin(){var v=$('#npin').value.trim();if(v&&!/^\d{4,8}$/.test(v))return toast('Usa de 4 a 8 números');ponCfg('pin','',v);render();toast(v?'PIN guardado':'PIN quitado')}

function campo(g,k,t,o){o=o||{};var v=cfg(g)[k]||'';return '<label>'+t+(o.area?'<textarea rows="3" style="margin-top:5px" placeholder="'+E(o.ej||'')+'" onchange="ponCfg(\''+g+'\',\''+k+'\',this.value.trim())">'+E(v)+'</textarea>':'<input style="margin-top:5px" '+(o.at||'')+' placeholder="'+E(o.ej||'')+'" value="'+E(v)+'" onchange="ponCfg(\''+g+'\',\''+k+'\',this.value.trim())">')+'</label>'}
function pal(g,k,t,def){var v=cfg(g)[k],on=v===undefined?def:v;return '<label class="pal"><input type="checkbox" '+(on?'checked':'')+' onchange="ponCfg(\''+g+'\',\''+k+'\',this.checked?1:0)">'+t+'</label>'}
function vAj(){
 var c=cfg('caja'),d=c.dias===undefined?3:c.dias,b=cfg('banco'),m=(S.cfg||{}).maps||'';
 return '<div class="cab"><h2>Ajustes</h2></div><div class="aj"><div>'+
 '<section class="card"><h3>Tu negocio</h3><p class="mut">Estos datos salen en el ticket.</p>'+campo('neg','n','Nombre',{ej:'Marquesitas TALA'})+campo('neg','tel','Teléfono o WhatsApp',{at:'type="tel"'})+campo('neg','dir','Dirección')+campo('neg','red','Redes sociales',{ej:'Instagram, Facebook…'})+'</section>'+
 '<section class="card"><h3>Ticket</h3>'+pal('tk','logo','Mostrar logo',1)+pal('tk','cli','Mostrar nombre del cliente',1)+pal('tk','sellos','Mostrar sus visitas de la tarjeta de lealtad',1)+pal('tk','qr','Mostrar código para calificar en Google Maps',1)+
 campo('tk','extra','Texto adicional',{area:1,ej:'Horario, promociones, clave del Wi‑Fi, facturación…'})+campo('tk','fin','Despedida',{ej:'¡Gracias por tu visita!'})+
 '<div class="row"><label class="btn" style="margin:0;color:inherit;font-size:inherit">'+(S.logo?'Cambiar logo del ticket':'Usar otro logo en el ticket')+'<input type="file" accept="image/*" hidden onchange="ponLogo(this)"></label>'+(S.logo?'<button class="btn txt" onclick="delete S.logo;save();render()">Usar el original</button>':'')+'</div></section>'+
 ajWeb()+'<section class="card"><h3>Impresora de este equipo</h3>'+ajImp()+'<div class="roles" style="grid-template-columns:1fr 1fr">'+[[80,'Papel de 80 mm'],[58,'Papel de 58 mm']].map(function(x){return '<button class="btn '+(IMP.ancho==x[0]?'pri':'')+'" onclick="ponImp(\'ancho\','+x[0]+')">'+x[1]+'</button>'}).join('')+'</div><label class="pal"><input type="checkbox" '+(IMP.auto?'checked':'')+' onchange="ponImp(\'auto\',this.checked?1:0)">Imprimir después de cada cobro</label><button class="btn big" onclick="imprime(ventaEj())">Imprimir prueba</button></section>'+
 '<section class="card"><h3>Transferencias</h3><p class="mut">Se muestran al cobrar con transferencia, para dictarlos o enseñarlos.</p>'+campo('banco','b','Banco')+campo('banco','t','A nombre de')+'<label>CLABE (18 números)<input style="margin-top:5px" inputmode="numeric" autocomplete="off" value="'+E(b.c||'')+'" onchange="ponClabe(this)"></label></section>'+
 '<section class="card"><h3>Calificaciones en Google Maps</h3><p class="mut">En tu Perfil de Negocio de Google toca <b>Pedir opiniones</b>, copia el enlace y pégalo aquí. Aparecerá como código en el ticket, al terminar de cobrar y en el mensaje de WhatsApp.</p><label>Enlace para opinar<input style="margin-top:5px" type="url" value="'+E(m)+'" onchange="ponMaps(this)"></label>'+(m?'<button class="btn big" onclick="mCalif()">Ver código</button>':'')+'</section>'+
 (TD.rol=='caja'?'':'<section class="card"><h3>Qué puede ver la tablet de Caja</h3><p class="mut">Esta computadora siempre ve todo. Cocina solo ve pedidos.</p><label>Ventas y turnos<select style="margin-top:5px" onchange="ponCfg(\'caja\',\'dias\',+this.value)">'+[[1,'Solo los de hoy'],[3,'Últimos 3 días'],[7,'Últimos 7 días'],[0,'Todos']].map(function(x){return '<option value="'+x[0]+'"'+(d==x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select></label>'+pal('caja','prod','Puede cambiar productos y precios',1)+pal('caja','rep','Puede ver las estadísticas de ventas',0)+
 '<label>PIN para abrir Ajustes y Conexión en las tablets</label><div class="row" style="margin-top:0"><input id="npin" class="sp" style="width:120px" type="password" inputmode="numeric" autocomplete="new-password" placeholder="'+((S.cfg||{}).pin?'Ya hay un PIN. Escribe otro para cambiarlo':'De 4 a 8 números')+'"><button class="btn" onclick="guardaPin()">Guardar PIN</button></div></section>')+
 bk()+'</div><aside><p class="mut" style="margin:0 0 8px">Así sale tu ticket</p><div id="prev" class="tkp w'+IMP.ancho+'">'+ticketHtml(ventaEj())+'</div></aside></div>'}
function clabeOk(c){if(!/^\d{18}$/.test(c))return false;var s=0;for(var i=0;i<17;i++)s+=(+c[i]*[3,7,1][i%3])%10;return (10-s%10)%10==+c[17]}
function ponClabe(i){var v=i.value.replace(/\D/g,'');if(v&&!clabeOk(v))return toast('Revisa la CLABE: algún número no coincide');i.value=v;ponCfg('banco','c',v);toast(v?'CLABE guardada':'CLABE quitada')}
function ponMaps(i){var v=i.value.trim();if(v&&!/^https:\/\/\S+$/.test(v))return toast('Pega el enlace completo, empieza con https://');if(v.length>300)return toast('Ese enlace es muy largo. Usa el de "Pedir opiniones"');ponCfg('maps','',v);render();toast(v?'Enlace guardado':'Enlace quitado')}
function bancoHtml(){var b=cfg('banco');return b.c?'<div class="card" style="margin-top:12px"><small class="mut">'+E([b.b,b.t].filter(Boolean).join(' · '))+'</small><div class="ren"><b style="font-size:19px;letter-spacing:.3px">'+b.c.replace(/^(\d{3})(\d{3})(\d{11})(\d)$/,'$1 $2 $3 $4')+'</b><button class="btn txt" onclick="copia(\''+b.c+'\',\'CLABE copiada\')">Copiar</button></div></div>':'<p class="mut">Puedes guardar tu CLABE en Ajustes para que aparezca aquí.</p>'}
function copia(t,ok){var no=function(){toast('No se pudo copiar')};try{navigator.clipboard.writeText(t).then(function(){toast(ok)},no)}catch(e){no()}}
function mCalif(volver){modal('<h3>¿Nos calificas?</h3><p class="mut">El cliente apunta su cámara a este código.</p><div class="qr">'+qrSvg((S.cfg||{}).maps||'')+'</div><button class="btn pri big" onclick="closeM()">Listo</button>')}

// El logo se pasa a blanco y negro puro, que es lo que imprime una térmica.
function ponLogo(i){
 var f=i.files[0];if(!f)return;var u=URL.createObjectURL(f),im=new Image();
 im.onerror=function(){URL.revokeObjectURL(u);toast('No se pudo leer esa imagen')};
 im.onload=function(){
  var w=360,r='';
  do{var c=document.createElement('canvas');c.width=Math.round(Math.min(w,w*im.width/im.height));c.height=Math.max(1,Math.round(c.width*im.height/im.width));
   var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
   var d=x.getImageData(0,0,c.width,c.height),p=d.data;for(var k=0;k<p.length;k+=4){var g=p[k]*.3+p[k+1]*.59+p[k+2]*.11<150?0:255;p[k]=p[k+1]=p[k+2]=g}
   x.putImageData(d,0,0);r=c.toDataURL('image/png');w-=60}while(r.length>26000&&w>100);
  URL.revokeObjectURL(u);if(r.length>26000)return toast('Esa imagen tiene demasiado detalle. Prueba con otra');
  S.logo=r;save();render();toast('Logo guardado')};
 im.src=u}

/* Ticket: el mismo diseño para la vista previa y para imprimir */
function ventaEj(){return{ej:1,id:123,ts:Date.now(),items:[{name:'Marquesita clásica',qty:2,price:35},{name:'Refresco',qty:1,price:20}],disc:0,total:90,pay:'Efectivo',rec:100,chg:10,cn:'Ana López'}}
function ticketHtml(s){
 var n=cfg('neg'),t=cfg('tk'),si=function(k){return t[k]===undefined||t[k]},cl=s.cid&&CL(s.cid),r=function(a,b,c){return '<div class="f '+(c||'')+'"><span>'+a+'</span><span>'+b+'</span></div>'},vis=s.ej?4:cl?((cl.v.length-1)%10)+1:0;
 return (si('logo')?'<img src="'+E(S.logo||LOGO)+'" alt="">':'')+'<h1>'+E(n.n||'Marquesitas TALA')+'</h1>'+[n.dir,n.tel,n.red].filter(Boolean).map(function(x){return '<p class="c">'+E(x)+'</p>'}).join('')+
 '<p class="c lin">Ticket #'+s.id+' · '+fd(s.ts)+'</p>'+(si('cli')&&s.cn?'<p class="c">Cliente: '+E(s.cn)+'</p>':'')+
 s.items.map(function(i){return r(i.qty+' × '+E(i.name),M(i.price*i.qty))}).join('')+(s.disc?r('Descuento','−'+M(s.disc)):'')+r('Total',M(s.total),'t')+
 (s.pagos?s.pagos.map(function(p){return r(E(p.q)+' · '+E(p.pay),M(p.m))}).join(''):r(E(s.pay),M(s.rec)))+(s.chg?r('Cambio',M(s.chg)):'')+(s.ref?'<p class="c"><b>REEMBOLSADA</b></p>':'')+
 (si('sellos')&&vis>0?'<p class="c">Tarjeta de lealtad: '+vis+' de 10 visitas</p>':'')+(t.extra?'<p class="c lin pre">'+E(t.extra)+'</p>':'')+
 (si('qr')&&(S.cfg||{}).maps?'<p class="c lin">¿Nos calificas en Google?</p><div class="qr">'+qrSvg(S.cfg.maps)+'</div>':'')+'<p class="c">'+E(t.fin||'¡Gracias por tu visita!')+'</p>'}
function imprime(s){
 if(IMP.modo=='bt'||IMP.modo=='rawbt')return directo(s);
 var d=$('#imp');d.className='tkp w'+IMP.ancho;d.innerHTML=ticketHtml(s);var i=d.querySelector('img'),ya=function(){window.print()};
 if(i&&i.decode)i.decode().then(ya,ya);else ya()}
