/* g360 3.3: carrega o módulo profissional com a versão no endereço (evita arquivo antigo no cache) */
(function(){
  function carregar(v){var s=document.createElement('script');s.src='g360-pro.js'+(v?'?v='+encodeURIComponent(v):'');s.async=true;document.body.appendChild(s);}
  fetch('versao.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){carregar(j&&j.versao);}).catch(function(){carregar('');});
})();
