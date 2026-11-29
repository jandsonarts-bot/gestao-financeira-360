/* g360 3.5: avisos de vencimento (gratuito; funcionam com o app aberto ou em segundo plano no aparelho) */
(function(){
  var KC='g360_notif',KS='g360_notif_sent';
  function rd(k){try{return JSON.parse(localStorage.getItem(k))||{};}catch(e){return {};}}
  function wr(k,o){try{localStorage.setItem(k,JSON.stringify(o));}catch(e){}}
  function hoje(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
  function lista(){try{return (window.g360Prox?window.g360Prox():[]).filter(function(x){return x.dias<=1;});}catch(e){return [];}}
  function brl(v){try{return 'R$ '+(+v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});}catch(e){return 'R$ '+v;}}
  function textos(l){
    var t=l.length===1?'Gestão 360: 1 conta para pagar':'Gestão 360: '+l.length+' contas para pagar';
    var c=l.slice(0,4).map(function(x){return x.nome+(x.tag||'')+' · '+brl(x.valor)+' · '+(window.g360Rotulo?window.g360Rotulo(x.dias,x.data):'');});
    if(l.length>4)c.push('e mais '+(l.length-4));
    return {t:t,c:c};
  }
  function toast(tx){
    var o=document.getElementById('g6Toast');if(o)o.remove();
    var d=document.createElement('div');d.id='g6Toast';d.setAttribute('role','alert');
    d.style.cssText='position:fixed;top:10px;left:10px;right:10px;max-width:520px;margin:0 auto;z-index:99999;background:#0b2a5a;color:#fff;border:1px solid #38bdf8;border-radius:12px;padding:12px 14px;box-shadow:0 6px 24px rgba(0,0,0,.45);font:14px system-ui,sans-serif';
    var h=document.createElement('div');h.style.cssText='font-weight:700;margin-bottom:6px';h.textContent='🔔 '+tx.t;d.appendChild(h);
    tx.c.forEach(function(s){var p=document.createElement('div');p.style.cssText='margin:2px 0;opacity:.95';p.textContent=s;d.appendChild(p);});
    var b=document.createElement('button');b.textContent='Fechar';b.style.cssText='margin-top:8px;padding:6px 14px;border-radius:8px;border:0;background:#38bdf8;color:#04122b;font-weight:700';
    b.onclick=function(){d.remove();};d.appendChild(b);document.body.appendChild(d);
    setTimeout(function(){if(d.parentNode)d.remove();},30000);
  }
  function sistema(tx){
    try{if('Notification' in window&&Notification.permission==='granted'){new Notification(tx.t,{body:tx.c.join('\n'),tag:'g360-venc'});}}catch(e){}
  }
  function avisar(tx){toast(tx);sistema(tx);}
  function checar(){
    if(rd(KC).off)return;
    var l=lista();if(!l.length)return;
    var sig=l.map(function(x){return x.id+'@'+x.key;}).join('|'),s=rd(KS);
    if(s.d===hoje()&&s.sig===sig)return;
    wr(KS,{d:hoje(),sig:sig});avisar(textos(l));
  }
  function estado(){
    var off=rd(KC).off,p=('Notification' in window)?Notification.permission:'indisponível';
    var pt=p==='granted'?'permitidos no aparelho':p==='denied'?'bloqueados no aparelho (libere nas configurações do navegador)':p==='default'?'ainda não permitidos no aparelho':'sem suporte neste navegador';
    return 'Avisos '+(off?'desativados':'ativados')+' · avisos do aparelho: '+pt+'.';
  }
  function card(){
    var tc=document.getElementById('tab-config');if(!tc||document.getElementById('g6Notif'))return;
    var ref=document.getElementById('g5Diag'),d=document.createElement('div');d.id='g6Notif';
    d.className=ref?ref.className:'card';if(ref&&ref.style.cssText)d.style.cssText=ref.style.cssText;
    var bc=ref&&ref.querySelector('button')?ref.querySelector('button').className:'';
    var h=document.createElement('h3');h.textContent='🔔 Avisos de vencimento';d.appendChild(h);
    var p=document.createElement('p');p.style.cssText='font-size:13px;opacity:.85;margin:6px 0';
    p.textContent='Mostra um aviso quando há conta vencendo hoje, amanhã ou atrasada. Funciona com o app aberto ou em segundo plano. Com o app totalmente fechado o celular não avisa (isso exigiria um servidor pago).';d.appendChild(p);
    var st=document.createElement('div');st.id='g6St';st.style.cssText='font-size:13px;margin:6px 0';d.appendChild(st);
    function bt(txt,fn){var b=document.createElement('button');b.type='button';b.className=bc;b.textContent=txt;b.style.margin='4px 6px 4px 0';b.onclick=fn;d.appendChild(b);return b;}
    var tg=bt('',function(){var c=rd(KC);c.off=!c.off;wr(KC,c);ref2();});
    bt('Permitir avisos do aparelho',function(){
      try{if(!('Notification' in window)){ref2();return;}Notification.requestPermission().then(ref2,ref2);}catch(e){ref2();}
    });
    bt('Testar aviso',function(){
      avisar({t:'Gestão 360: aviso de teste',c:['Assim aparecem os seus vencimentos.']});
    });
    function ref2(){st.textContent=estado();tg.textContent=rd(KC).off?'Ativar avisos':'Desativar avisos';}
    ref2();
    if(ref&&ref.parentNode===tc)tc.insertBefore(d,ref);else tc.appendChild(d);
  }
  setInterval(card,1500);
  setInterval(checar,60000);
  setTimeout(checar,8000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(checar,1500);});
})();
