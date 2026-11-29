/* Parcelas: mês de cada parcela, baixa automática ao virar o mês e OK de pagamento por mês */
(function(){
  var MN=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'],busy={};
  function p2(n){return ('0'+n).slice(-2);}
  function ix(k){return (+k.slice(0,4))*12+(+k.slice(5,7)-1);}
  function dif(a,b){return ix(a)-ix(b);}
  function addM(k,n){var t=ix(k)+n;return Math.floor(t/12)+'-'+p2(t%12+1);}
  function lbl(k){return MN[+k.slice(5,7)-1]+'/'+k.slice(0,4);}
  function dia(k,d){var y=+k.slice(0,4),m=+k.slice(5,7);return p2(Math.min(+d||1,new Date(y,m,0).getDate()));}
  function selMes(){return ((document.getElementById('gMes')||{}).value)||hojeMes();}
  window.g360ParcTxt=function(e){
    var N=+e.parcTotal||0,hm=hojeMes(),sel=selMes(),pg=(e.pagos&&e.pagos[sel])?' · ✓ Pago':'';
    if(N<2)return pg?'✓ Pago em '+lbl(sel):'';
    if(e.quitada)return 'Parcelamento quitado';
    var a=Math.min(Math.max(+e.parcAtual||1,1),N),n=a+dif(sel,e.parcSync||hm);
    if(n<1)return 'Começa em '+lbl(addM(hm,1-a));
    if(n>N)return 'Terminou em '+lbl(addM(hm,N-a));
    return 'Parcela '+n+'/'+N+' · '+lbl(sel)+(e.pagoEm?' · paga em '+dia(sel,e.pagoDia||e.pagoEm.slice(8,10))+'/'+sel.slice(5,7):'')+pg;
  };
  function trava(id){busy[id]=1;setTimeout(function(){delete busy[id];},5000);}
  function gravar(o){trava(o.id);try{var r=window.saveDoc(o);if(r&&r.catch)r.catch(function(){});}catch(x){}}
  function avancar(){
    var ex=window.extras;if(!ex||!ex.length||!window.saveDoc||typeof hojeMes!=='function')return;
    var hm=hojeMes();
    ex.slice().forEach(function(e){
      var N=+e.parcTotal||0;if(N<2||e.quitada||busy[e.id])return;
      var a=Math.min(Math.max(+e.parcAtual||1,1),N);
      if(!e.parcSync){gravar(Object.assign({},e,{parcAtual:a,parcSync:hm}));return;}
      var d=dif(hm,e.parcSync);if(d<=0)return;
      if(a+d>N){gravar(Object.assign({},e,{quitada:true,valorParc:+e.valor||0,valor:0,parcAtual:N,parcSync:hm}));return;}
      var o=Object.assign({},e,{parcAtual:a+d,parcSync:hm});
      if(e.pagoEm){var pd=e.pagoDia||e.pagoEm.slice(8,10),nm=addM(e.pagoEm.slice(0,7),d);o.pagoDia=pd;o.pagoEm=nm+'-'+dia(nm,pd);}
      gravar(o);
    });
  }
  function botoes(){
    var H=document.getElementById('hmCats');if(!H||!window.extras||typeof hojeMes!=='function')return;
    var sel=selMes();
    Array.prototype.forEach.call(H.children,function(ct){
      if(ct._idx===undefined||ct._head)return;
      var e=window.extras[ct._idx],ed=ct.querySelector('.ed');if(!e||!ed)return;
      if(!ct._bp){
        var b=document.createElement('button');b.type='button';b.className='btn sec';b.style.cssText='margin-top:10px;width:100%';
        b.addEventListener('click',function(ev){
          ev.stopPropagation();var e2=window.extras[ct._idx];if(!e2)return;
          var m=selMes(),pg=Object.assign({},e2.pagos);
          if(pg[m])delete pg[m];else pg[m]=new Date().toISOString().slice(0,10);
          gravar(Object.assign({},e2,{pagos:pg}));
        });
        ed.appendChild(b);ct._bp=b;
      }
      ct._bp.textContent=(e.pagos&&e.pagos[sel])?'↩ Desfazer OK de '+lbl(sel):'✓ Dar OK no pagamento de '+lbl(sel);
    });
  }
  setInterval(avancar,5000);setTimeout(avancar,2500);
  setInterval(function(){try{botoes();}catch(x){}},900);
})();
