var $=function(s){return document.querySelector(s)};
var E=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
// Texto dentro de comillas simples en un onclick
var J=function(s){return E(String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'"))};
var M=function(n){n=Number(n);return (n<0?'−':'')+'$'+Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+\.)/g,',')};
var P=function(n){return String(n).padStart(2,'0')};
function dk(t){var d=new Date(t);return d.getFullYear()+'-'+P(d.getMonth()+1)+'-'+P(d.getDate())}
function fd(t){var d=new Date(t);return d.toLocaleDateString('es-MX',{day:'numeric',month:'short'})+' '+P(d.getHours())+':'+P(d.getMinutes())}
function toast(t){var e=$('#toast');e.textContent=t;e.style.display='block';e.classList.remove('sube');void e.offsetWidth;e.classList.add('sube');clearTimeout(toast.t);toast.t=setTimeout(function(){e.style.display='none'},2200)}
// La animación solo corre al abrir, no al cambiar de contenido.
function modal(h){var m=$('#modal'),ya=m.style.display=='flex';$('#mb').innerHTML=h;m.classList.toggle('abre',!ya);m.style.display='flex'}
function closeM(){$('#modal').style.display='none';if(typeof rePend!='undefined'&&rePend)render()}
function prod(id){return S.products.find(function(p){return p.id==id})}

