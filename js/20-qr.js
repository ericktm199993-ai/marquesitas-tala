/* Códigos QR: dibujarlos (corrección media, hasta unos 600 caracteres) y leerlos con la cámara. */
function qrMatriz(txt){
 var D=Array.from(new TextEncoder().encode(txt)),EC=[0,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28,28,26,26,26],NB=[0,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10,11,13,14,16],v,cap,i,j;
 var raw=function(v){var r=(16*v+128)*v+64;if(v>1){var n=(v/7|0)+2;r-=(25*n-10)*n-55;if(v>6)r-=36}return r>>3};
 for(v=1;v<=20;v++){cap=raw(v)-EC[v]*NB[v];if(D.length*8+4+(v<10?8:16)<=cap*8)break}
 if(v>20)return null;
 var b=[],put=function(x,n){for(var k=n-1;k>=0;k--)b.push(x>>>k&1)};
 put(4,4);put(D.length,v<10?8:16);D.forEach(function(x){put(x,8)});put(0,Math.min(4,cap*8-b.length));while(b.length%8)b.push(0);
 for(i=0xEC;b.length<cap*8;i^=0xEC^0x11)put(i,8);
 var cw=[];for(i=0;i<b.length;i+=8)cw.push(parseInt(b.slice(i,i+8).join(''),2));
 var mul=function(x,y){var z=0;for(var k=7;k>=0;k--){z=z<<1^(z>>>7)*0x11D;z^=(y>>>k&1)*x}return z&255};
 var g=Array(EC[v]).fill(0),raiz=1;g[EC[v]-1]=1;
 for(i=0;i<EC[v];i++){for(j=0;j<g.length;j++){g[j]=mul(g[j],raiz);if(j+1<g.length)g[j]^=g[j+1]}raiz=mul(raiz,2)}
 var tot=raw(v),cortos=NB[v]-tot%NB[v],lc=tot/NB[v]|0,bl=[],p=0;
 for(i=0;i<NB[v];i++){var n=lc-EC[v]+(i<cortos?0:1),d=cw.slice(p,p+n),r=Array(EC[v]).fill(0);p+=n;d.forEach(function(x){var f=x^r.shift();r.push(0);g.forEach(function(c,k){r[k]^=mul(c,f)})});bl.push([d,r])}
 var out=[];for(i=0;i<=lc-EC[v];i++)bl.forEach(function(x){if(i<x[0].length)out.push(x[0][i])});for(i=0;i<EC[v];i++)bl.forEach(function(x){out.push(x[1][i])});
 var N=v*4+17,m=[],fx=[];for(i=0;i<N;i++){m.push(Array(N).fill(0));fx.push(Array(N).fill(0))}
 var S1=function(x,y,c){if(x>=0&&y>=0&&x<N&&y<N){m[y][x]=c?1:0;fx[y][x]=1}};
 for(i=0;i<N;i++){S1(6,i,i%2==0);S1(i,6,i%2==0)}
 [[3,3],[N-4,3],[3,N-4]].forEach(function(o){for(var y=-4;y<5;y++)for(var x=-4;x<5;x++){var e=Math.max(Math.abs(x),Math.abs(y));S1(o[0]+x,o[1]+y,e!=2&&e!=4)}});
 if(v>1){var na=(v/7|0)+2,st=Math.ceil((v*4+4)/(na*2-2))*2,al=[6];for(i=N-7;al.length<na;i-=st)al.splice(1,0,i);
  al.forEach(function(x,a){al.forEach(function(y,c){if((a==0&&c==0)||(a==0&&c==na-1)||(a==na-1&&c==0))return;for(var q=-2;q<3;q++)for(var w=-2;w<3;w++)S1(x+w,y+q,Math.max(Math.abs(w),Math.abs(q))!=1)})})}
 var fmt=function(k){var r=k,f;for(var a=0;a<10;a++)r=r<<1^(r>>>9)*0x537;f=(k<<10|r)^0x5412;var B=function(a){return f>>>a&1};
  for(a=0;a<6;a++)S1(8,a,B(a));S1(8,7,B(6));S1(8,8,B(7));S1(7,8,B(8));for(a=9;a<15;a++)S1(14-a,8,B(a));
  for(a=0;a<8;a++)S1(N-1-a,8,B(a));for(a=8;a<15;a++)S1(8,N-15+a,B(a));S1(8,N-8,1)};
 fmt(0);
 if(v>6){var rv=v;for(i=0;i<12;i++)rv=rv<<1^(rv>>>11)*0x1F25;var vb=v<<12|rv;for(i=0;i<18;i++){var a1=N-11+i%3,b1=i/3|0;S1(a1,b1,vb>>>i&1);S1(b1,a1,vb>>>i&1)}}
 i=0;for(var rt=N-1;rt>0;rt-=2){if(rt==6)rt=5;for(var ve=0;ve<N;ve++)for(j=0;j<2;j++){var x=rt-j,y=(rt+1&2)==0?N-1-ve:ve;if(!fx[y][x]&&i<out.length*8){m[y][x]=out[i>>3]>>>7-(i&7)&1;i++}}}
 var MK=[function(x,y){return(x+y)%2},function(x,y){return y%2},function(x){return x%3},function(x,y){return(x+y)%3},function(x,y){return((x/3|0)+(y/2|0))%2},function(x,y){return x*y%2+x*y%3},function(x,y){return(x*y%2+x*y%3)%2},function(x,y){return((x+y)%2+x*y%3)%2}];
 var ap=function(k){for(var y=0;y<N;y++)for(var x=0;x<N;x++)if(!fx[y][x]&&!MK[k](x,y))m[y][x]^=1};
 var pena=function(){var t=0,osc=0,k,q;
  [0,1].forEach(function(e){for(k=0;k<N;k++){var l='';for(q=0;q<N;q++)l+=e?m[q][k]:m[k][q];(l.match(/0{5,}|1{5,}/g)||[]).forEach(function(s){t+=s.length-2});for(q=0;q<=N-11;q++){var h=l.substr(q,11);if(h=='10111010000'||h=='00001011101')t+=40}}});
  for(k=0;k<N;k++)for(q=0;q<N;q++){osc+=m[k][q];if(k&&q&&m[k][q]==m[k-1][q]&&m[k][q]==m[k][q-1]&&m[k][q]==m[k-1][q-1])t+=3}
  return t+Math.floor(Math.abs(osc*20-N*N*10)/(N*N))*10};
 var mej=0,min=1e9;for(i=0;i<8;i++){ap(i);fmt(i);var pp=pena();if(pp<min){min=pp;mej=i}ap(i)}
 ap(mej);fmt(mej);return m}
function qrSvg(t){var m=t&&qrMatriz(t);if(!m)return '';var N=m.length+8,d='';m.forEach(function(f,y){f.forEach(function(c,x){if(c)d+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'})});return '<svg viewBox="0 0 '+N+' '+N+'" shape-rendering="crispEdges" role="img" aria-label="Código QR"><path fill="#fff" d="M0 0h'+N+'v'+N+'H0z"/><path fill="#000" d="'+d+'"/></svg>'}

/* Leer la tarjeta del cliente. Donde el navegador no sabe leer códigos, el botón no aparece;
   un lector USB también sirve: escribe el código en el buscador de clientes. */
function hayLector(){return 'BarcodeDetector' in window&&!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}
function mEscan(){
 modal('<h3>Escanear tarjeta</h3><p class="mut">Apunta al código de la tarjeta de lealtad del cliente.</p><video id="cam" playsinline muted></video><button class="btn big" onclick="mPick()">Buscar por nombre</button><button class="btn txt big" onclick="closeM()">Cancelar</button>');
 var v=$('#cam'),st=null,viva=function(){return document.contains(v)&&$('#modal').style.display=='flex'},fin=function(){if(st)st.getTracks().forEach(function(t){t.stop()})};
 navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}).then(function(s){
  st=s;if(!viva())return fin();v.srcObject=s;v.play();var lee=new BarcodeDetector({formats:['qr_code']});
  (function ve(){if(!viva())return fin();lee.detect(v).then(function(l){return l[0]&&l[0].rawValue},function(){}).then(function(t){if(!viva())return fin();if(!t)return setTimeout(ve,250);fin();closeM();deTarjeta(t)})})();
 },function(){if(viva())modal('<h3>No se pudo usar la cámara</h3><p>Da permiso de cámara a la app en los ajustes de la tablet, o busca al cliente por su nombre.</p><button class="btn pri big" onclick="mPick()">Buscar por nombre</button><button class="btn txt big" onclick="closeM()">Cerrar</button>')})}
function deTarjeta(t){
 t=String(t).trim();var b=function(){return S.cli.find(function(c){return c.uid&&c.uid==t})},c=b();if(c)return pickCli(c.id);
 // Quizá se acaba de registrar desde su celular.
 toast('Buscando la tarjeta…');sincronizar().then(function(){var c=b();if(c)pickCli(c.id);else toast('Esa tarjeta no está entre tus clientes')})}
function mReg(){modal('<h3>Registro de clientes</h3><p class="mut">El cliente apunta su cámara aquí, se registra y guarda su tarjeta de lealtad.</p><div class="qr">'+qrSvg(TD.url)+'</div><button class="btn big" onclick="copiaReg()">Copiar enlace</button><button class="btn txt big" onclick="closeM()">Cerrar</button>')}
