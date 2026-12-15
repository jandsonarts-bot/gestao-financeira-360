/* g360 escala: botao "Escala" + quadro de horarios da semana (somente leitura) */
(function(){
  var D=[
    ["HENRIQUE","07:30–11:30","13:30–17:54","42h"],
    ["LUCIANO","07:30–11:30","13:00–17:24","42h"],
    ["VINICIUS","07:30–11:30","13:30–17:54","42h"],
    ["IZAIAS","08:30–14:00","15:00–17:54","42h"],
    ["NAUAN","06:30–11:00","12:00–15:54","42h"],
    ["CLARA","06:55–12:00","14:00–17:19","42h"],
    ["TIAGO","06:55–12:00","14:00–17:19","42h"],
    ["MATHEUS","09:20–14:00","15:00–18:44","42h"],
    ["EDIGLENISSON","06:30–10:30","12:30–16:54","42h"]
  ];
  var DIAS=["SEG 14/12","TER 15/12","QUA 16/12","QUI 17/12","SEX 18/12","SÁB 19/12","SEMANA"];
  function montar(){
    var h='<div style="font-weight:700;font-size:16px;margin-bottom:10px">Escala semanal · 14/12 a 19/12</div>';
    h+='<div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%;min-width:720px;font-size:12px;text-align:center"><thead><tr><th style="text-align:left;padding:8px">PESSOA</th>';
    for(var i=0;i<DIAS.length;i++)h+='<th style="padding:8px">'+DIAS[i]+'</th>';
    h+='</tr></thead><tbody>';
    for(var j=0;j<D.length;j++){
      var r=D[j];
      h+='<tr style="border-top:1px solid #ddd"><td style="text-align:left;padding:8px;font-weight:700">'+r[0]+'</td>';
      for(var k=0;k<5;k++)h+='<td style="padding:8px;white-space:nowrap">'+r[1]+'<br>'+r[2]+'</td>';
      h+='<td style="padding:8px">Folga</td><td style="padding:8px">'+r[3]+'</td></tr>';
    }
    return h+'</tbody></table></div>';
  }
  function abrir(){
    if(document.getElementById('g360EscalaBox'))return;
    var o=document.createElement('div');o.id='g360EscalaBox';
    o.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:100000;display:flex;align-items:center;justify-content:center;padding:12px';
    var c=document.createElement('div');
    c.style.cssText='background:#fff;color:#1d1d2b;border-radius:14px;padding:16px;max-width:96vw;max-height:90vh;overflow:auto;position:relative';
    c.innerHTML=montar()+'<button id="g360EscalaX" style="margin-top:12px;padding:8px 16px;border:0;border-radius:8px;background:#4b3fa7;color:#fff;font-weight:700">Fechar</button>';
    o.appendChild(c);document.body.appendChild(o);
    function fechar(){if(o.parentNode)o.parentNode.removeChild(o);}
    o.addEventListener('click',function(e){if(e.target===o)fechar();});
    document.getElementById('g360EscalaX').addEventListener('click',fechar);
  }
  function colocar(b,txt,abrir){var n=0;(function t(){var mm=document.querySelector('#g360Mais > div');if(mm){var x=document.createElement('button');x.type='button';x.textContent=txt;x.addEventListener('click',function(){var m=document.getElementById('g360Mais');if(m)m.classList.remove('open');abrir();});mm.appendChild(x);}else if(n++<6){setTimeout(t,500);}else{document.body.appendChild(b);}})();}
  function btn(){
    if(document.getElementById('g360EscalaBtn')||!document.body)return;
    var b=document.createElement('button');b.id='g360EscalaBtn';b.type='button';
    b.textContent='📋 Escala';
    b.style.cssText='position:fixed;left:12px;bottom:76px;z-index:9999;padding:10px 14px;border:0;border-radius:22px;background:#4b3fa7;color:#fff;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.3)';
    b.addEventListener('click',abrir);
    colocar(b,'Escala',abrir);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',btn);else btn();
})();
