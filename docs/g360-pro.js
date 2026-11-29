/* Gestão 360 · módulo profissional: erros, privacidade, backup, relatórios e início guiado */
(function(){
  if(window.g360Pro)return;
  var T0=Date.now();
  function $(i){return document.getElementById(i);}
  function p2(n){return ('0'+n).slice(-2);}
  function brl(n){return 'R$ '+(+n||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;}
  function csvCampo(s){s=String(s==null?'':s);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
  var MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  function mesSel(){var g=$('gMes'),v=g&&g.value;return /^\d{4}-\d{2}$/.test(v)?v:hojeMes();}
  function dmy(d){var s=String(d||'');return s.length>=10?s.slice(8,10)+'/'+s.slice(5,7)+'/'+s.slice(0,4):s;}
  function ver(){return ($('g360Ver')||{}).textContent||'';}

  if(!document.documentElement.lang)document.documentElement.lang='pt-BR';
  var css=document.createElement('style');
  css.textContent=':focus-visible{outline:2px solid var(--ac,#0a7cff);outline-offset:2px}'
   +'@media (prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;transition-duration:.01ms!important}}'
   +'.g5c{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:12px;margin:0 0 10px}.g5c h3{margin:0 0 2px;font-size:15px}.g5c .sub{color:var(--tx2);font-size:12px;margin-bottom:8px}'
   +'.g5c .bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.g5c .ms{font-size:12px;color:var(--tx2);margin-top:8px}.g5c .tx{font-size:13px;margin-top:8px}.g5c .tx p{margin:6px 0}.g5c ol{margin:6px 0 0;padding-left:20px;font-size:13px}.g5c li{margin:3px 0}'
   +'.g5c.av{border-color:#f5a524}';
  document.head.appendChild(css);

  /* ---- registro de erros (só neste aparelho) ---- */
  var KE='g360_erros';
  function lerErros(){try{return JSON.parse(ls(KE)||'[]');}catch(e){return [];}}
  function regErro(m,s,l){var a=lerErros();a.push({t:new Date().toISOString(),m:String(m||'').slice(0,200),s:String(s||'').split('/').pop().slice(0,60),l:l||0});ls(KE,JSON.stringify(a.slice(-30)));}
  window.addEventListener('error',function(e){regErro(e.message,e.filename,e.lineno);});
  window.addEventListener('unhandledrejection',function(e){regErro(e.reason&&e.reason.message||e.reason,'promise',0);});

  /* ---- dados do relatório ---- */
  function dados(m){
    m=m||mesSel();var itens=[];
    try{entradas(true).forEach(function(e){if(String(e.data).slice(0,7)===m)itens.push(e);});}catch(x){}
    itens.sort(function(a,b){return String(a.data).localeCompare(String(b.data));});
    var cat={},total=0;
    itens.forEach(function(e){var k=e.cat||'Outros',v=+e.valor||0;cat[k]=(cat[k]||0)+v;total+=v;});
    var renda=(+(($('renda')||{}).value)||0)+(window.extraRendaEm?(+window.extraRendaEm(m)||0):0);
    var lim={};try{var d=(window.g360All||[]).filter(function(x){return x&&x.id==='blim';})[0];if(d&&d.lim)lim=d.lim;}catch(x){}
    var parc=(window.extras||[]).filter(function(e){return (+e.parcTotal||0)>1&&!e.quitada;});
    return {m:m,itens:itens,cat:cat,total:total,renda:renda,lim:lim,parc:parc};
  }
  function csv(d){
    var L=['Data;Local;Categoria;Valor;Origem'];
    d.itens.forEach(function(e){L.push([dmy(e.data),csvCampo(e.local),csvCampo(e.cat),(+e.valor||0).toFixed(2).replace('.',','),csvCampo(e.extra||(e.tipo==='k'?'Cartão':'Gasto'))].join(';'));});
    return '﻿'+L.join('\r\n');
  }
  function tabela(cab,linhas){
    var s='<table><thead><tr>';
    cab.forEach(function(c){s+='<th'+(c[1]?' class="v"':'')+'>'+esc(c[0])+'</th>';});
    s+='</tr></thead><tbody>';
    linhas.forEach(function(r){s+='<tr>';r.forEach(function(x,i){s+='<td'+(cab[i][1]?' class="v"':'')+'>'+esc(x)+'</td>';});s+='</tr>';});
    return s+'</tbody></table>';
  }
  function relatorioHTML(d){
    var t=MESES[+d.m.slice(5)-1]+' de '+d.m.slice(0,4),h=new Date(),saldo=d.renda-d.total;
    var cats=Object.keys(d.cat).sort(function(a,b){return d.cat[b]-d.cat[a];});
    var s='<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Gestão 360 - Relatório de '+esc(t)+'</title><style>body{font:14px system-ui,Arial,sans-serif;color:#0b1630;margin:24px;max-width:820px}h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:22px 0 6px;color:#0a5fd0}.sub{color:#567;font-size:12px}table{width:100%;border-collapse:collapse}th,td{padding:6px 8px;border-bottom:1px solid #dde5f5;text-align:left;font-size:13px}.v{text-align:right}.k{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}.k div{flex:1;min-width:150px;border:1px solid #dde5f5;border-radius:10px;padding:10px}.k small{display:block;color:#567}.k b{font-size:17px}.neg{color:#c0262d}.nota{color:#567;font-size:12px;margin-top:18px}@media print{body{margin:0}}</style></head><body>';
    s+='<h1>Gestão 360 · Relatório de '+esc(t)+'</h1><div class="sub">Gerado em '+p2(h.getDate())+'/'+p2(h.getMonth()+1)+'/'+h.getFullYear()+'</div>';
    s+='<div class="k"><div><small>Receita do mês</small><b>'+esc(brl(d.renda))+'</b></div><div><small>Gastos registrados</small><b>'+esc(brl(d.total))+'</b></div><div><small>Saldo</small><b class="'+(saldo<0?'neg':'')+'">'+esc(brl(saldo))+'</b></div></div>';
    s+='<h2>Gastos por categoria</h2>';
    s+=cats.length?tabela([['Categoria',0],['Gasto',1],['Limite',1],['Situação',0]],cats.map(function(c){var g=d.cat[c],l=+d.lim[c]||0;return [c,brl(g),l>0?brl(l):'—',l>0?(g>l?'Passou '+brl(g-l):'Dentro ('+Math.round(g/l*100)+'%)'):'—'];})):'<p>Nenhum gasto registrado neste mês.</p>';
    s+='<h2>Lançamentos</h2>';
    s+=d.itens.length?tabela([['Data',0],['Local',0],['Categoria',0],['Valor',1]],d.itens.map(function(e){return [dmy(e.data),e.local||'',e.cat||'Outros',brl(e.valor)];})):'<p>Sem lançamentos.</p>';
    if(d.parc.length){s+='<h2>Parcelas em andamento</h2>'+tabela([['Item',0],['Parcela',0],['Valor mensal',1],['Falta pagar',1]],d.parc.map(function(e){var N=+e.parcTotal,a=Math.min(Math.max(+e.parcAtual||1,1),N);return [e.nome||'',a+'/'+N,brl(e.valor),brl((+e.valor||0)*(N-a))];}));}
    s+='<p class="nota">Gastos registrados somam lançamentos e parcelas de cartão do mês. Confira os valores com o extrato do banco.</p></body></html>';
    return s;
  }
  function abrirRelatorio(msg){
    var w=window.open('','_blank');
    if(!w){msg('O navegador bloqueou a janela. Permita pop-ups para este site e tente de novo.');return;}
    w.document.open();w.document.write(relatorioHTML(dados()));w.document.close();
    setTimeout(function(){try{w.focus();w.print();}catch(e){}},500);
  }
  function baixarCsv(msg){
    var d=dados();if(!d.itens.length){msg('Não há lançamentos neste mês para exportar.');return;}
    var nome='gestao360-'+d.m+'.csv',blob=new Blob([csv(d)],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);
    msg('Planilha gerada: '+nome+' ('+d.itens.length+' lançamentos).');
  }

  /* ---- autoteste ---- */
  function autoteste(){
    var r=[];function t(n,ok){r.push({n:n,ok:!!ok});}
    t('escapar HTML',esc('<a href="x">&\'')==='&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
    t('CSV protege fórmulas',csvCampo('=1+1')==='"\'=1+1"');
    t('CSV escapa aspas',csvCampo('a"b')==='"a""b"');
    t('formato de moeda',brl(1234.5).indexOf('1.234,50')>=0);
    t('linha de CSV',csv({itens:[{data:'2026-11-05',local:'X;Y',cat:'Lazer',valor:10.5}]}).split('\r\n')[1]==='05/11/2026;"X;Y";"Lazer";10,50;"Gasto"');
    var d=dados(),s=0,cs=0;
    d.itens.forEach(function(e){s+=+e.valor||0;});
    Object.keys(d.cat).forEach(function(k){cs+=d.cat[k];});
    t('total do mês confere',Math.abs(s-d.total)<0.005);
    t('categorias somam o total',Math.abs(cs-d.total)<0.005);
    var h=relatorioHTML(d);t('relatório sem script',h.indexOf('<script')<0&&h.indexOf('<h1>')>0);
    return r;
  }

  /* ---- cartões ---- */
  function cartao(pai,id,titulo,sub){
    var p=$(pai);if(!p||$(id))return null;
    var c=document.createElement('div');c.id=id;c.className='g5c';
    c.innerHTML='<h3>'+titulo+'</h3><div class="sub">'+sub+'</div>';p.appendChild(c);return c;
  }
  function cardDiag(){
    var c=cartao('tab-config','g5Diag','Diagnóstico','Ajuda a encontrar problemas. Fica só neste aparelho e nada é enviado sem você copiar.');
    if(!c)return;
    c.insertAdjacentHTML('beforeend','<div class="bt"><button type="button" class="btn sec" id="g5Cp">Copiar relatório</button><button type="button" class="btn sec" id="g5Lp">Limpar</button><button type="button" class="btn sec" id="g5At">Rodar autoteste</button></div><div class="ms" id="g5DM"></div>');
    var m=function(t){$('g5DM').textContent=t;};
    var st=function(){m(lerErros().length+' erro(s) registrado(s) neste aparelho · '+ver());};st();
    $('g5Cp').onclick=function(){
      var txt=JSON.stringify({versao:ver(),agente:navigator.userAgent,erros:lerErros()},null,1);
      try{navigator.clipboard.writeText(txt).then(function(){m('Relatório copiado. Cole para quem for ajudar.');},function(){m('Não consegui copiar.');});}catch(e){m('Não consegui copiar.');}
    };
    $('g5Lp').onclick=function(){ls(KE,'[]');st();};
    $('g5At').onclick=function(){var r=autoteste(),f=r.filter(function(x){return !x.ok;});m('Autoteste: '+(r.length-f.length)+' de '+r.length+' verificações OK'+(f.length?' · falhou: '+f.map(function(x){return x.n;}).join(', '):'.'));};
  }
  function cardTermos(){
    var c=cartao('tab-config','g5Termos','Termos de uso e privacidade','Resumo do que o app faz com os seus dados.');
    if(!c)return;
    c.insertAdjacentHTML('beforeend','<details><summary style="cursor:pointer;font-weight:600">Ler resumo</summary><div class="tx">'
     +'<p><b>O que é.</b> O Gestão 360 ajuda a organizar suas finanças pessoais. Não é consultoria financeira, não faz investimentos e não movimenta dinheiro.</p>'
     +'<p><b>Seus dados.</b> Gastos, receitas, cartões, metas, agenda e fotos de comprovantes ficam salvos na sua conta, no serviço Firebase, do Google.</p>'
     +'<p><b>Quem vê.</b> Cada e-mail vê somente os próprios dados. Itens que você escolher compartilhar, como dívidas em casal, ficam visíveis só para as pessoas incluídas.</p>'
     +'<p><b>Acesso.</b> O app só abre com login. Não informe senhas de banco nem números de cartão no app.</p>'
     +'<p><b>Seus direitos.</b> Você pode baixar uma cópia dos dados em Backup dos dados e pode pedir a exclusão da sua conta e dos seus dados.</p>'
     +'<p><b>Atualizações.</b> Por segurança, o app só funciona na versão mais recente.</p>'
     +'<p><b>Responsabilidade.</b> Cálculos e gráficos são apoio e podem diferir do seu banco. Confira valores importantes.</p>'
     +'<p class="sub">Resumo informativo, sujeito a atualização.</p></div></details>');
  }
  function cardRel(){
    var c=cartao('tab-graf','g5Rel','Relatório do mês','Gera o relatório do mês escolhido no topo, para salvar em PDF ou abrir na planilha.');
    if(!c)return;
    c.insertAdjacentHTML('beforeend','<div class="bt"><button type="button" class="btn" id="g5Pdf">Relatório (PDF)</button><button type="button" class="btn sec" id="g5Csv">Planilha (CSV)</button></div><div class="ms" id="g5RM"></div>');
    var m=function(t){$('g5RM').textContent=t;};
    $('g5Pdf').onclick=function(){abrirRelatorio(m);};
    $('g5Csv').onclick=function(){baixarCsv(m);};
  }

  /* ---- lembrete de backup (tela inicial) ---- */
  document.addEventListener('click',function(e){
    var t=e.target;if(t&&t.id==='bkExp')setTimeout(function(){if(/Backup gerado/.test(($('bkMsg')||{}).textContent||''))ls('g360_bk_last',String(Date.now()));},400);
  });
  function temDados(){return (window.gastos||[]).length>0||(window.extras||[]).some(function(e){return +e.valor>0;});}
  function avisoBackup(){
    var home=$('tab-home');if(!home)return;var el=$('g5Bk');
    var first=+ls('g360_bk_first')||0;if(!first){first=Date.now();ls('g360_bk_first',String(first));}
    var last=+ls('g360_bk_last')||0,snooze=+ls('g360_bk_snooze')||0,now=Date.now();
    var dias=Math.floor((now-(last||first))/864e5);
    var mostrar=temDados()&&dias>=(last?7:3)&&now>snooze;
    if(!mostrar){if(el)el.style.display='none';return;}
    if(!el){
      el=document.createElement('div');el.id='g5Bk';el.className='g5c av';
      el.innerHTML='<h3>Faça um backup dos seus dados</h3><div class="sub" id="g5BkT"></div><div class="bt"><button type="button" class="btn" id="g5BkIr">Fazer backup</button><button type="button" class="btn sec" id="g5BkDp">Depois</button></div>';
      home.insertBefore(el,$('hmMet')||null);
      $('g5BkIr').onclick=function(){try{window.tab('config');}catch(e){}setTimeout(function(){var b=$('g360Bk');if(b&&b.scrollIntoView)b.scrollIntoView({behavior:'smooth',block:'center'});},300);};
      $('g5BkDp').onclick=function(){ls('g360_bk_snooze',String(Date.now()+3*864e5));el.style.display='none';};
    }
    el.style.display='';
    $('g5BkT').textContent=last?('Seu último backup foi há '+dias+' dias.'):'Você ainda não baixou uma cópia dos seus dados.';
  }

  /* ---- início guiado (conta vazia) ---- */
  function onboarding(){
    var home=$('tab-home');if(!home||ls('g360_onb'))return;var el=$('g5On');
    var vazio=!(window.gastos||[]).length&&!(window.extras||[]).some(function(e){return +e.valor>0;})&&!(window.receitas||[]).length&&!(+(($('renda')||{}).value)>0);
    if(!vazio||Date.now()-T0<5000){if(el)el.style.display='none';return;}
    if(!el){
      el=document.createElement('div');el.id='g5On';el.className='g5c';
      el.innerHTML='<h3>Bem-vindo ao Gestão 360</h3><div class="sub">Comece em 3 passos:</div><ol><li>Informe sua renda fixa no campo Rendas, aqui na tela inicial.</li><li>Registre seus gastos na aba Registro de PG.</li><li>Defina um limite para cada categoria, mais abaixo.</li></ol><div class="bt"><button type="button" class="btn" id="g5OnPg">Registrar um gasto</button><button type="button" class="btn sec" id="g5OnOk">Entendi</button></div>';
      home.insertBefore(el,$('hmHero')||null);
      $('g5OnPg').onclick=function(){try{window.tab('pg');}catch(e){}};
      $('g5OnOk').onclick=function(){ls('g360_onb','1');el.style.display='none';};
    }
    el.style.display='';
  }

  window.g360Pro={dados:dados,csv:csv,relatorioHTML:relatorioHTML,autoteste:autoteste,esc:esc,csvCampo:csvCampo,brl:brl};
  setInterval(function(){try{cardDiag();}catch(e){}try{cardTermos();}catch(e){}try{cardRel();}catch(e){}try{avisoBackup();}catch(e){}try{onboarding();}catch(e){}},1500);
})();
