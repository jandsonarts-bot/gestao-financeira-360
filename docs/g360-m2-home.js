/* g360 home: receita, gastos, poupanca e comparativo mensal */
(function(){
  function $(i){return document.getElementById(i);}
  var MN=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  var home=$('tab-home'),met=$('hmMet'),tit=$('hmTit');
  if(!home||!met||!tit)return;
  var css=document.createElement('style');
  css.textContent=
    '#g3Fin{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}'+
    '#g3Fin div{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:10px 12px}'+
    '#g3Fin small{display:block;color:var(--tx2);font-size:12px}#g3Fin b{font-size:17px}'+
    '#g3Fin .wide{grid-column:1/-1}#g3Fin .rc b{color:var(--pos,#16a34a)}#g3Fin .gs b{color:#e5484d}'+
    '#g3Cmp{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:12px;margin-bottom:6px}'+
    '#g3Cmp h3{margin:0 0 2px;font-size:15px}#g3Cmp .sub{color:var(--tx2);font-size:12px;margin-bottom:8px}'+
    '#g3Cmp .lin{display:grid;grid-template-columns:34px 1fr auto;gap:8px;align-items:center;padding:5px 0;font-size:13px}'+
    '#g3Cmp .lin.on{font-weight:700}#g3Cmp .lin .bar{height:8px;border-radius:4px;background:var(--bg,#eef2ff);overflow:hidden}'+
    '#g3Cmp .lin .bar i{display:block;height:8px;border-radius:4px;background:var(--ac)}'+
    '#g3Cmp .lin.hi .bar i{background:#e5484d}#g3Cmp .lin .vr{text-align:right;min-width:92px;font-size:12px}'+
    '#g3Cmp .up{color:#e5484d}#g3Cmp .dn{color:var(--pos,#16a34a)}';
  document.head.appendChild(css);

  var fin=document.createElement('div');fin.id='g3Fin';
  fin.innerHTML='<div class="rc"><small>Receita do mês</small><b id="g3Rec">R$ 0</b></div>'+
    '<div class="gs"><small>Gastos do mês</small><b id="g3Gas">R$ 0</b></div>'+
    '<div class="wide"><small>Valor investido na poupança neste mês</small><b id="g3Inv">R$ 0</b></div>';
  home.insertBefore(fin,tit);
  var cmp=document.createElement('div');cmp.id='g3Cmp';
  cmp.innerHTML='<h3>Gasto comparado a cada mês</h3><div class="sub" id="g3CmpSub"></div><div id="g3CmpL"></div>';
  home.insertBefore(cmp,tit);

  /* troca "Acumulado em 12 meses" por mes + saldo da poupanca */
  var oldL=$('hmAcL'),oldV=$('hmAc');
  if(oldL)oldL.style.display='none';
  if(oldV)oldV.style.display='none';
  var box=oldV?oldV.parentNode:null;
  if(box){
    var l=document.createElement('small');l.id='g3PoL';var v=document.createElement('b');v.id='g3Po';
    box.appendChild(l);box.appendChild(v);
  }

  function brl(n){return 'R$ '+Math.round(n).toLocaleString('pt-BR');}
  function mk(){var g=$('gMes'),v=g&&g.value;return /^\d{4}-\d{2}$/.test(v)?v:(window.hojeMes?hojeMes():'');}
  function rec(m){var f=+(($('renda')||{}).value)||0;return f+(window.extraRendaEm?window.extraRendaEm(m):0);}
  function plan(){var t=0;document.querySelectorAll('#cats .row input[type=number], #cats2 .row input[type=number]').forEach(function(i){t+=(+i.value||0);});return t;}
  function reg(m){var t=0;try{entradas(true).forEach(function(e){if(String(e.data).slice(0,7)===m)t+=e.valor;});}catch(x){}return t;}
  function gasto(m,sel){return m===sel?plan():reg(m);}
  function saldo(m){
    var t=0;
    (window.metas||[]).forEach(function(x){if(String(x.inicio||'').slice(0,7)<=m)t+=(+x.inicial||0);});
    (window.deps||[]).forEach(function(d){if(String(d.data||'').slice(0,7)<=m)t+=(+d.valor||0);});
    return t;
  }
  function invest(m){
    var t=0;(window.deps||[]).forEach(function(d){if(String(d.data||'').slice(0,7)===m)t+=(+d.valor||0);});return t;
  }
  function addm(k,n){var y=+k.slice(0,4),mm=+k.slice(5,7)-1+n;y+=Math.floor(mm/12);mm=((mm%12)+12)%12;return y+'-'+('0'+(mm+1)).slice(-2);}

  function draw(){
    var sel=mk();if(!/^\d{4}-\d{2}$/.test(sel))return;
    var r=rec(sel),g=gasto(sel,sel);
    $('g3Rec').textContent=brl(r);
    $('g3Gas').textContent=brl(g);
    $('g3Inv').textContent=brl(invest(sel));
    var mm=+sel.slice(5)-1;
    var pl=$('g3PoL'),pv=$('g3Po');
    if(pl)pl.textContent='Poupança · '+MN[mm]+'/'+sel.slice(0,4);
    if(pv)pv.textContent=brl(saldo(sel));
    var ano=sel.slice(0,4),L=$('g3CmpL');L.innerHTML='';
    var n=0;
    for(var i=1;i<=12;i++){
      var k=ano+'-'+(i<10?'0':'')+i,gk=gasto(k,sel);
      if(!(gk>0))continue;
      n++;
      var rk=rec(k),pct=rk>0?Math.round(gk/rk*100):0;
      var gp=gasto(addm(k,-1),sel),vr='';
      if(gp>0){var d=Math.round((gk-gp)/gp*100);vr='<span class="'+(d>0?'up':'dn')+'">'+(d>0?'▲ +':(d<0?'▼ ':''))+d+'%</span> vs mês ant.';}
      var row=document.createElement('div');row.className='lin'+(k===sel?' on':'')+(pct>100?' hi':'');
      row.innerHTML='<span>'+MN[i-1]+'</span><div><div class="bar"><i style="width:'+Math.min(100,pct)+'%"></i></div><small style="color:var(--tx2)">'+pct+'% da receita · '+brl(gk)+'</small></div><span class="vr">'+vr+'</span>';
      L.appendChild(row);
    }
    $('g3CmpSub').textContent=n?('Quanto do que entrou foi gasto em cada mês de '+ano+'.'):'Registre gastos para ver o comparativo mensal.';
  }
  document.addEventListener('input',function(){setTimeout(draw,50);});
  document.addEventListener('change',function(){setTimeout(draw,50);});
  setInterval(draw,1500);
  var _rt2=window.renderTudo;
  window.renderTudo=function(){_rt2();try{draw();}catch(e){}};
  draw();
})();
