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

/* Gestão 360 · aba Anotações: caderno pautado com tópicos (docs com id 'n...') */
(function(){
  if(window.g360Notas)return;
  function $(i){return document.getElementById(i);}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  var lista=[],ativo=null,tm=null,tt=null;
  try{ativo=localStorage.getItem('g360_notas_ativo');}catch(e){}
  function ehNota(x){return String(x&&x.id||'').charAt(0)==='n'&&typeof x.nome==='string';}
  function ordena(a){return a.filter(ehNota).sort(function(x,y){return (x.ord||0)-(y.ord||0);});}
  var _split=window.splitAll;
  window.splitAll=function(all){
    _split(all);
    lista=ordena(all);window.notasLista=lista;
    var s=$('tab-notas');
    if(s&&s.style.display!=='none'&&document.activeElement!==$('ntTxt'))render();
  };

  var css=document.createElement('style');
  css.textContent=
    '#tab-notas .nt-tabs{display:flex;gap:6px;overflow-x:auto;padding:0 0 0;scrollbar-width:none}'+
    '#tab-notas .nt-tabs::-webkit-scrollbar{display:none}'+
    '#tab-notas .nt-tab{flex:none;max-width:220px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:inherit;font-size:14px;color:var(--tx2);background:var(--neu,#0a1a3a);border:1px solid var(--bd);border-bottom:0;border-radius:12px 12px 0 0;padding:9px 14px;cursor:pointer}'+
    '#tab-notas .nt-tab.on{background:var(--card);color:var(--tx);font-weight:700}'+
    '#tab-notas .nt-tab.nv{background:transparent;border-style:dashed;color:var(--ac);font-weight:600}'+
    '#tab-notas .nt-page{background:var(--card);border:1px solid var(--bd);border-radius:0 14px 14px 14px;overflow:hidden}'+
    '#tab-notas .nt-bar{display:flex;align-items:center;gap:8px;padding:12px 14px 4px}'+
    '#tab-notas .nt-bar h2{flex:1;margin:0;font-size:17px;line-height:1.25}'+
    '#tab-notas .nt-ib{font:inherit;font-size:13px;color:var(--tx);background:var(--bg);border:1px solid var(--bd);border-radius:8px;padding:6px 10px;cursor:pointer}'+
    '#tab-notas .nt-ib.d{color:#ff4d8d}'+
    '#tab-notas .nt-sub{padding:0 14px 6px;font-size:12px;color:var(--tx2)}'+
    '#ntTxt{display:block;width:100%;min-height:62vh;border:0;outline:0;resize:vertical;color:var(--tx);'+
      'font:18px/32px "Segoe Print","Bradley Hand","Comic Sans MS",cursive,system-ui;padding:6px 16px 24px 48px;'+
      'background-color:transparent;background-attachment:local;'+
      'background-image:linear-gradient(to right,transparent 38px,rgba(255,77,141,.55) 38px,rgba(255,77,141,.55) 40px,transparent 40px),repeating-linear-gradient(to bottom,transparent 0,transparent 31px,rgba(143,166,201,.28) 31px,rgba(143,166,201,.28) 32px)}'+
    '#tab-notas .nt-vazio{padding:22px 16px;color:var(--tx2)}#tab-notas .nt-vazio .btn{margin:6px 6px 0 0}'+
    '#ntOv{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;padding:20px}'+
    '#ntOv.open{display:flex}'+
    '#ntOv .dl{width:100%;max-width:420px;background:var(--card);color:var(--tx);border:1px solid var(--bd);border-radius:16px;padding:16px}'+
    '#ntOv h3{margin:0 0 10px;font-size:16px}#ntOv input{width:100%;box-sizing:border-box}'+
    '#ntOv .rw{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}'+
    '#ntMsg{position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:70;background:var(--card);color:var(--tx2);border:1px solid var(--bd);border-radius:999px;padding:6px 14px;font:600 12px system-ui,sans-serif;opacity:0;transition:opacity .3s;pointer-events:none}';
  document.head.appendChild(css);

  var main=document.querySelector('main');if(!main)return;
  var sec=document.createElement('section');sec.id='tab-notas';sec.style.display='none';
  sec.innerHTML='<div class="nt-tabs" id="ntTabs"></div>'+
    '<div class="nt-page" id="ntPage">'+
      '<div id="ntVazio" class="nt-vazio" style="display:none"></div>'+
      '<div id="ntEd"><div class="nt-bar"><h2 id="ntTit"></h2><button type="button" class="nt-ib" id="ntRen">Renomear</button><button type="button" class="nt-ib d" id="ntDel">Apagar</button></div>'+
      '<div class="nt-sub" id="ntSub"></div>'+
      '<textarea id="ntTxt" placeholder="Escreva aqui, linha por linha…" spellcheck="true"></textarea></div>'+
    '</div>';
  main.appendChild(sec);
  var ov=document.createElement('div');ov.id='ntOv';ov.innerHTML='<div class="dl" id="ntDl"></div>';document.body.appendChild(ov);
  var msgEl=document.createElement('div');msgEl.id='ntMsg';document.body.appendChild(msgEl);
  ov.addEventListener('click',function(e){if(e.target===ov)fecha();});

  function msg(x){msgEl.textContent=x;msgEl.style.opacity='1';clearTimeout(tt);tt=setTimeout(function(){msgEl.style.opacity='0';},1600);}
  function fecha(){ov.classList.remove('open');}
  function cur(){for(var i=0;i<lista.length;i++)if(lista[i].id===ativo)return lista[i];return lista[0]||null;}
  function fmt(iso){var d=new Date(iso);if(isNaN(d))return '';return d.toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});}

  function salvar(){
    clearTimeout(tm);tm=null;
    var c=cur();if(!c||!$('ntTxt'))return;
    if(c.texto===$('ntTxt').value)return;
    c.texto=$('ntTxt').value;c.em=new Date().toISOString();
    $('ntSub').textContent='Editado em '+fmt(c.em);
    Promise.resolve().then(function(){return saveDoc(c);}).then(function(){msg('Salvo');}).catch(function(){msg('Não consegui salvar');});
  }

  function render(){
    var c=cur();
    if(c){ativo=c.id;try{localStorage.setItem('g360_notas_ativo',ativo);}catch(e){}}
    var h='';
    lista.forEach(function(n){h+='<button type="button" class="nt-tab'+(c&&n.id===c.id?' on':'')+'" data-id="'+esc(n.id)+'">'+esc(n.nome)+'</button>';});
    h+='<button type="button" class="nt-tab nv" id="ntNovo">＋ Novo tópico</button>';
    $('ntTabs').innerHTML=h;
    Array.prototype.forEach.call($('ntTabs').querySelectorAll('.nt-tab[data-id]'),function(b){b.onclick=function(){salvar();ativo=b.getAttribute('data-id');render();};});
    $('ntNovo').onclick=novo;
    if(!c){
      $('ntEd').style.display='none';
      var v=$('ntVazio');v.style.display='';
      v.innerHTML='<p style="margin:0 0 8px">Nenhum tópico ainda. Crie um para começar a escrever.</p><button type="button" class="btn" id="ntSug">Criar “Manutenção e solicitações de compras nas férias”</button><button type="button" class="btn sec" id="ntOutro">Outro nome…</button>';
      $('ntSug').onclick=function(){criar('Manutenção e solicitações de compras nas férias');};
      $('ntOutro').onclick=novo;
      return;
    }
    $('ntVazio').style.display='none';$('ntEd').style.display='';
    $('ntTit').textContent=c.nome;
    $('ntSub').textContent=c.em?'Editado em '+fmt(c.em):'';
    if($('ntTxt').getAttribute('data-id')!==c.id||document.activeElement!==$('ntTxt')){$('ntTxt').value=c.texto||'';$('ntTxt').setAttribute('data-id',c.id);}
    var on=$('ntTabs').querySelector('.nt-tab.on');if(on&&on.scrollIntoView)try{on.scrollIntoView({inline:'nearest',block:'nearest'});}catch(e){}
  }

  function dialogo(titulo,valor,ok){
    var d=$('ntDl');
    d.innerHTML='<h3>'+esc(titulo)+'</h3><input type="text" id="ntIn" maxlength="80" placeholder="Ex: Manutenção nas férias" value="'+esc(valor)+'"><div class="rw"><button type="button" class="btn sec" id="ntNo">Cancelar</button><button type="button" class="btn" id="ntOk">Salvar</button></div>';
    ov.classList.add('open');
    var i=$('ntIn');i.focus();i.select();
    function go(){var v=i.value.trim();if(!v)return;fecha();ok(v);}
    $('ntNo').onclick=fecha;$('ntOk').onclick=go;
    i.onkeydown=function(e){if(e.key==='Enter')go();else if(e.key==='Escape')fecha();};
  }
  function criar(nome){
    salvar();
    var o={id:'n'+Date.now(),nome:nome,texto:'',ord:Date.now(),em:new Date().toISOString()};
    lista.push(o);ativo=o.id;render();
    Promise.resolve().then(function(){return saveDoc(o);}).then(function(){msg('Tópico criado');}).catch(function(){msg('Não consegui salvar');});
    setTimeout(function(){var t=$('ntTxt');if(t&&t.offsetParent)t.focus();},60);
  }
  function novo(){dialogo('Novo tópico','',criar);}
  $('ntRen').onclick=function(){var c=cur();if(!c)return;dialogo('Renomear tópico',c.nome,function(v){c.nome=v;c.em=new Date().toISOString();render();Promise.resolve().then(function(){return saveDoc(c);}).then(function(){msg('Salvo');}).catch(function(){msg('Não consegui salvar');});});};
  $('ntDel').onclick=function(){
    var c=cur();if(!c)return;
    var d=$('ntDl');
    d.innerHTML='<h3>Apagar “'+esc(c.nome)+'”?</h3><p style="margin:0;color:var(--tx2)">O texto deste tópico será perdido e não dá para desfazer.</p><div class="rw"><button type="button" class="btn sec" id="ntNo">Cancelar</button><button type="button" class="btn" id="ntOk" style="background:#ff4d8d;color:#fff">Apagar</button></div>';
    ov.classList.add('open');
    $('ntNo').onclick=fecha;
    $('ntOk').onclick=function(){
      fecha();var id=c.id;
      lista=lista.filter(function(x){return x.id!==id;});ativo=lista[0]?lista[0].id:null;render();
      Promise.resolve().then(function(){return delDoc(id);}).then(function(){msg('Tópico apagado');}).catch(function(){msg('Não consegui apagar');});
    };
  };
  $('ntTxt').addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(salvar,800);});
  $('ntTxt').addEventListener('blur',salvar);
  window.addEventListener('pagehide',salvar);

  /* botão na barra inferior */
  var nav=$('g360Nav'),mais=$('nv-mais');
  var bt=document.createElement('button');bt.type='button';bt.id='nv-notas';
  bt.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 3h11a2 2 0 0 1 2 2v16H8a2 2 0 0 1-2-2z"/><path d="M6 19a2 2 0 0 1 2-2h11M10 8h5M10 12h5"/></svg><span>Anotações</span>';
  if(nav){if(mais)nav.insertBefore(bt,mais);else nav.appendChild(bt);}
  var ALL=['home','pg','agenda','graf','sim','gastos','extrato','cartoes','poup','casal','calc','config'];
  var _tab=window.tab;
  window.tab=function(n){
    if(n==='notas'){
      ALL.forEach(function(t){var e=$('tab-'+t);if(e)e.style.display='none';});
      sec.style.display='block';
      Array.prototype.forEach.call(document.querySelectorAll('#g360Nav button'),function(b){b.className='';});
      bt.className='on';
      if(!lista.length&&!window.store&&window.localAll)lista=ordena(window.localAll);
      render();
    }else{
      if(sec.style.display!=='none'){salvar();sec.style.display='none';}
      bt.className='';
      _tab(n);
    }
  };
  bt.onclick=function(){window.tab('notas');window.scrollTo(0,0);};
  window.g360Notas={abrir:function(){window.tab('notas');},lista:function(){return lista;}};
})();
