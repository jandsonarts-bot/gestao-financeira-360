/* g360 3.7: carregador dos modulos (mesma ordem de antes; cada modulo leva a versao no endereco) */
(function(){
  var V='3.7',L=["g360-m1-base.js","g360-m2-home.js","g360-m3-extrato.js","g360-m4-parcelas.js","g360-m5-venc.js","g360-m7-notif.js","g360-m6-pro.js","g360-escala.js","g360-cadeiras.js"];
  if(document.readyState==='loading'){
    for(var i=0;i<L.length;i++)document.write('<script src="'+L[i]+'?v='+V+'"><\/script>');
  }else{
    var k=0;(function prox(){if(k>=L.length)return;var s=document.createElement('script');s.src=L[k++]+'?v='+V;s.onload=s.onerror=prox;document.head.appendChild(s);})();
  }
})();
