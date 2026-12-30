var K='tala_pos_v1',S=null;
try{S=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!S)S={n:100,shift:null,shifts:[],sales:[],products:[
{id:1,name:'Marquesita clásica',cat:'Marquesitas',price:35,stock:40,track:1,min:8},
{id:2,name:'Con Nutella',cat:'Marquesitas',price:45,stock:30,track:1,min:8},
{id:3,name:'Con cajeta',cat:'Marquesitas',price:40,stock:30,track:1,min:8},
{id:4,name:'Con lechera',cat:'Marquesitas',price:40,stock:30,track:1,min:8},
{id:5,name:'Queso y Nutella',cat:'Marquesitas',price:55,stock:25,track:1,min:8},
{id:6,name:'Refresco',cat:'Bebidas',price:20,stock:24,track:1,min:6},
{id:7,name:'Agua',cat:'Bebidas',price:15,stock:24,track:1,min:6}]};
// save() devuelve false si el navegador no pudo guardar; render() muestra entonces un aviso fijo.
var saveErr=false;
function save(){var an=typeof anotar=='function'?anotar():null;try{localStorage.setItem(K,JSON.stringify(S));saveErr=false}catch(e){saveErr=true}if(an){if(saveErr)an.no();else an.ok()}if(!saveErr&&typeof copiaPronto=='function')copiaPronto();if(!saveErr&&typeof sincPronto=='function')sincPronto();return !saveErr}
