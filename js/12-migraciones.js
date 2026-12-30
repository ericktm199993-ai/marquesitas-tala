function mig(){var by={};S.products.forEach(function(p){var m=/^(.+) (GRANDE|PEQUEÑO|CHICO)$/.exec(p.name);if(p.cat=='BEBIDAS PREPARADAS'&&m)(by[m[1]]=by[m[1]]||[]).push(p)});var ch=false;Object.keys(by).forEach(function(b){var l=by[b],f=l[0];S.products=S.products.filter(function(p){return l.indexOf(p)<0});S.products.push({id:++S.n,name:b,cat:'BEBIDAS PREPARADAS',price:50,pg:60,track:0,stock:0,min:0,pic:0,dul:f.dul?1:0});ch=true});if(ch){S.products.sort(function(a,b){return a.name<b.name?-1:1});save()}}
mig();
if(!S.cli)S.cli=[];
