var tab='venta',cat='Todas',cart=[],disc=0,dt='%',pay='Efectivo',rec='',rng='hoy';
var TABS=[['venta','Venta','M4 9l1.2-4h13.6L20 9M4 9v10h16V9M4 9h16M9 19v-5h6v5'],['hist','Historial','M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'],['cli','Clientes','M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c0-3.5 3-6 7-6s7 2.500 7 6'],['caja','Caja','M4 7h16v12H4zM4 11h16M8 15h3M8 7V4h8v3'],['prod','Productos','M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],['inv','Inventario','M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8'],['rep','Reportes','M5 20V11M12 20V4M19 20v-6']],TAJ=['aj','Ajustes','M4 7h9M17 7h3M4 12h3M11 12h9M4 17h9M17 17h3M15 5v4M9 10v4M15 15v4'],TPED=['ped','Pedidos','M6 8h12l1 12H5zM9 8V7a3 3 0 0 1 6 0v1M9 13l2 2 4-4'],TCOC=['coc','Cocina','M7 18h10v3H7zM7 18v-5a4 4 0 0 1-.500-7.900A5.500 5.500 0 0 1 17.500 5.100 4 4 0 0 1 17 13v5'];
// Cada equipo ve lo que le toca según su papel (ver 17-sincronizacion.js).
function misTabs(){return(TD.rol=='caja'?[TABS[0],TPED,TCOC].concat(TABS.slice(1)):TD.rol=='consulta'?TABS.slice(1).concat([TPED,TCOC]):TABS).concat([TAJ]).filter(function(t){return puede(t[0])})}
function go(t){
 if(t=='aj'&&tab!='aj')return conPin(function(){abreTab('aj')});
 if(t!='aj')pinOk=0;abreTab(t)}
function abreTab(t){tab=t;verTk=false;render();var m=$('#main');m.classList.remove('entra');void m.offsetWidth;m.classList.add('entra');window.scrollTo(0,0)}
function render(){
 rePend=false;document.body.classList.toggle('solo-coc',dePedidos());if(dePedidos())tab='coc';else if(!misTabs().some(function(t){return t[0]==tab}))tab=misTabs()[0][0];
 var l=$('.lns'),y=l?l.scrollTop:0,ch=$('.chips'),x=ch?ch.scrollLeft:0,pc=$('.pcs'),z=pc?pc.scrollLeft:0;
 $('#nav').innerHTML='<img class="lg" src="'+LOGO+'" alt="Marquesitas TALA">'+misTabs().map(function(t){return '<button class="'+(tab==t[0]?'on':'')+'"'+(tab==t[0]?' aria-current="page"':'')+' onclick="go(\''+t[0]+'\')"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+t[2]+'"/></svg>'+t[1]+(t[0]=='ped'&&porConf()?'<b class="num">'+porConf()+'</b>':'')+'</button>'}).join('')+'<button id="est" class="est '+est()[0]+'" onclick="conPin(mTD)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a4 4 0 0 1-.500-7.900A5.500 5.500 0 0 1 17.300 9 4.500 4.500 0 0 1 17 18zM12 16v-5M10 13l2-2 2 2"/></svg><span>Conexión</span><small>'+est()[1]+'</small></button>';
 $('#main').innerHTML=(saveErr?'<div class="card row" style="border-color:var(--bad);margin:0 0 16px"><span class="sp low">No se pudieron guardar los últimos cambios. Copia un respaldo en Ajustes antes de cerrar la app.</span><button class="btn" onclick="go(\'aj\')">Ir a Ajustes</button></div>':'')+({venta:vVenta,prod:vProd,inv:vInv,hist:vHist,rep:vRep,cli:vCli,caja:vCaja,coc:vCoc,ped:vPed,aj:vAj})[tab]();
 if($('.lns'))$('.lns').scrollTop=y;if($('.chips'))$('.chips').scrollLeft=x;if($('.pcs'))$('.pcs').scrollLeft=z;
}

