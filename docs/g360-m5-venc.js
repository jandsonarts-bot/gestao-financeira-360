/* g360 3.1: vencimentos na home, limite por categoria e backup */
(function(){
  function $(i){return document.getElementById(i);}
  function p2(n){return ('0'+n).slice(-2);}
  function brl(n){return 'R$ '+Math.round(n).toLocaleString('pt-BR');}
  function ix(k){return (+k.slice(0,4))*12+(+k.slice(5,7)-1);}
  function mesAtual(){var g=$('gMes'),v=g&&g.value;return /^\d{4}-\d{2}$/.test(v)?v:hojeMes();}
  var home=$('tab-home');if(!home)return;
  var css=document.createElement('style');
  css.textContent='.g4c{background:var(--card);border:1px solid var(--bd);border-radius:14px;padding:12px;margin:0 0 10px}'
   +'.g4c h3{margin:0 0 2px;font-size:15px}.g4c .sub{color:var(--tx2);font-size:12px;margin-bottom:8px}'
   +'#g4Venc .it{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;font-size:13px;border-top:1px solid var(--bd)}'
   +'#g4Venc .it:first-child{border-top:0}#g4Venc .it b{white-space:nowrap}#g4Venc .atr span,#g4Venc .atr b{color:#e5484d}#g4Venc .hoje span,#g4Venc .hoje b{color:#f5a524}'
   +'#g4Lim .lr{padding:6px 0;border-top:1px solid var(--bd)}#g4Lim .lr:first-child{border-top:0}'
   +'#g4Lim .tp{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px}'
   +'#g4Lim input{width:96px;font:inherit;padding:4px 6px;border-radius:8px;border:1px solid var(--bd);background:var(--neu);color:var(--tx)}'
   +'#g4Lim .bar{height:8px;border-radius:4px;background:var(--bg,#eef2ff);overflow:hidden;margin:4px 0 2px}'
   +'#g4Lim .bar i{display:block;height:8px;border-radius:4px;background:var(--ac)}#g4Lim .w .bar i{background:#f5a524}#g4Lim .x .bar i{background:#e5484d}'
   +'#g4Lim small{color:var(--tx2);font-size:12px}#g4Lim .x small{color:#e5484d}'
   +'#g360Bk .bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}#g360Bk .ms{font-size:12px;color:var(--tx2);margin-top:8px}';
  document.head.appendChild(css);

  /* ---- Vence em breve ---- */
  var venc=document.createElement('div');venc.id='g4Venc';venc.className='g4c';venc.style.display='none';
  venc.innerHTML='<h3>Vence em breve</h3><div class="sub">Próximos 7 dias e atrasados (últimos 15 dias)</div><div id="g4VL"></div>';
  var met=$('hmMet'),tit=$('hmTit');
  if(met)home.insertBefore(venc,met);else home.insertBefore(venc,tit);

  function proximos(){
    var h=new Date();h.setHours(0,0,0,0);var hm=h.getFullYear()+'-'+p2(h.getMonth()+1),out=[],cov=[];
    function add(nome,valor,data,tag,src,id,key){var d=Math.round((data-h)/864e5);if(d<-15||d>7)return;out.push({nome:nome,valor:+valor||0,dias:d,data:data,tag:tag||'',src:src,id:id,key:key});}
    (window.agenda||[]).forEach(function(a){
      if(!a||!a.venc)return;
      var p=a.venc.split('-'),y0=+p[0],m0=+p[1]-1,d0=+p[2],pg=a.pagos||{};
      if(a.rec==='u'){if(!pg[a.venc])add(a.desc,a.valor,new Date(y0,m0,d0),'','a',a.id,a.venc);return;}
      var N=a.rec==='p'?(+a.parcelas||1):100000;
      for(var i=-1;i<=1;i++){
        var ms=new Date(h.getFullYear(),h.getMonth()+i,1),k=(ms.getFullYear()-y0)*12+ms.getMonth()-m0;
        if(k<0||k>=N)continue;
        var ul=new Date(ms.getFullYear(),ms.getMonth()+1,0).getDate(),dd=new Date(ms.getFullYear(),ms.getMonth(),Math.min(d0,ul)),key=ms.getFullYear()+'-'+p2(ms.getMonth()+1);
        cov.push({n:String(a.desc||'').toLowerCase(),key:key});
        if(pg[key])continue;
        add(a.desc,a.valor,dd,a.rec==='p'?' ('+(k+1)+'/'+N+')':'','a',a.id,key);
      }
    });
    (window.extras||[]).forEach(function(e){
      if(!e||!e.pagoEm||e.quitada)return;
      var nm=String(e.nome||'').toLowerCase();
      var pd=+(e.pagoDia||e.pagoEm.slice(8,10)),N=+e.parcTotal||0,a0=Math.min(Math.max(+e.parcAtual||1,1),N||1);
      for(var i=-1;i<=1;i++){
        var ms=new Date(h.getFullYear(),h.getMonth()+i,1),key=ms.getFullYear()+'-'+p2(ms.getMonth()+1);
        if(e.pagos&&e.pagos[key])continue;
        if(cov.some(function(c){return c.key===key&&c.n&&nm.indexOf(c.n)>=0;}))continue;
        var n=a0+ix(key)-ix(e.parcSync||hm);
        if(N>1&&(n<1||n>N))continue;
        var ul=new Date(ms.getFullYear(),ms.getMonth()+1,0).getDate();
        add(e.nome,e.valor,new Date(ms.getFullYear(),ms.getMonth(),Math.min(pd,ul)),N>1?' ('+n+'/'+N+')':'','x',e.id,key);
      }
    });
    out.sort(function(a,b){return a.dias-b.dias;});
    return out;
  }
  window.g360Prox=proximos;window.g360Rotulo=rotulo;
  function rotulo(d,dt){
    var dm=p2(dt.getDate())+'/'+p2(dt.getMonth()+1);
    if(d<0)return 'atrasado '+(-d)+(d===-1?' dia':' dias')+' · '+dm;
    if(d===0)return 'vence hoje';
    if(d===1)return 'vence amanhã';
    return 'em '+d+' dias · '+dm;
  }
  function marcar(x){
    var o=(x.src==='a'?(window.agenda||[]):(window.extras||[])).filter(function(z){return z.id===x.id;})[0];if(!o)return;
    var pg=Object.assign({},o.pagos);pg[x.key]=x.src==='a'?true:new Date().toISOString().slice(0,10);
    try{var r2=window.saveDoc(Object.assign({},o,{pagos:pg}));if(r2&&r2.catch)r2.catch(function(){});}catch(e){}
  }
  function drawVenc(){
    var L2=proximos(),B=$('g4VL');if(!B)return;
    venc.style.display=L2.length?'':'none';
    var sig=L2.map(function(x){return x.nome+x.dias+x.valor+x.tag+x.id+x.key;}).join('|');
    if(B._sig===sig)return;B._sig=sig;B.innerHTML='';
    L2.forEach(function(x){
      var r=document.createElement('div');r.className='it'+(x.dias<0?' atr':(x.dias===0?' hoje':''));
      var s=document.createElement('span');s.textContent=x.nome+x.tag+' · '+rotulo(x.dias,x.data);
      var b=document.createElement('b');b.textContent=x.valor?brl(x.valor):'';
      var bb=document.createElement('button');bb.type='button';bb.className='btn sec';bb.textContent='OK';bb.setAttribute('aria-label','Marcar como pago');
      bb.style.cssText='padding:2px 10px;font-size:12px;margin-left:8px';bb.onclick=function(){marcar(x);};
      b.appendChild(bb);r.appendChild(s);r.appendChild(b);B.appendChild(r);
    });
  }

  /* ---- Limite por categoria ---- */
  var L={},loaded=false,cats=window.CATN||['Alimentação','Moradia','Transporte','Lazer','Compras','Contas fixas','Saúde','Educação','Outros'];
  function capta(all){
    try{
      window.g360All=all;
      var d=(all||[]).filter(function(x){return x&&x.id==='blim';})[0];
      L=(d&&d.lim)?d.lim:{};loaded=true;
    }catch(e){}
  }
  var _s=window.splitAll;
  window.splitAll=function(all){_s(all);capta(all);};
  if(window.localAll&&window.localAll.length)capta(window.localAll);
  setTimeout(function(){loaded=true;},6000);

  var lim=document.createElement('div');lim.id='g4Lim';lim.className='g4c';
  lim.innerHTML='<h3>Limite por categoria</h3><div class="sub" id="g4LS"></div><div id="g4LL"></div>';
  home.insertBefore(lim,tit);
  var rows={},st=null;
  cats.forEach(function(c){
    var r=document.createElement('div');r.className='lr';
    var tp=document.createElement('div');tp.className='tp';
    var nm=document.createElement('span');nm.textContent=c;
    var inp=document.createElement('input');inp.type='number';inp.min='0';inp.step='10';inp.placeholder='Limite';inp.setAttribute('aria-label','Limite de '+c);inp.disabled=true;
    tp.appendChild(nm);tp.appendChild(inp);
    var bar=document.createElement('div');bar.className='bar';var bi=document.createElement('i');bar.appendChild(bi);
    var sm=document.createElement('small');
    r.appendChild(tp);r.appendChild(bar);r.appendChild(sm);$('g4LL').appendChild(r);
    rows[c]={r:r,inp:inp,bi:bi,sm:sm};
    inp.addEventListener('input',function(){
      var v=Math.round(+inp.value||0),n=Object.assign({},L);
      if(v>0)n[c]=v;else delete n[c];
      L=n;
      clearTimeout(st);st=setTimeout(function(){
        try{var r2=window.saveDoc({id:'blim',lim:Object.assign({},L)});if(r2&&r2.catch)r2.catch(function(){});}catch(x){}
      },900);
    });
  });
  function gastosPorCat(m){
    var s={};
    try{entradas(true).forEach(function(e){if(String(e.data).slice(0,7)===m){var k=e.cat||'Outros';s[k]=(s[k]||0)+(+e.valor||0);}});}catch(x){}
    return s;
  }
  function drawLim(){
    var m=mesAtual(),s=gastosPorCat(m),avisos=[];
    cats.forEach(function(c){
      var R=rows[c],l=+L[c]||0,g=s[c]||0,pct=l>0?g/l:0;
      R.inp.disabled=!loaded;
      if(document.activeElement!==R.inp)R.inp.value=l>0?l:'';
      R.r.className='lr'+(l>0&&pct>1?' x':(l>0&&pct>=0.8?' w':''));
      R.bi.style.width=(l>0?Math.min(100,Math.round(pct*100)):0)+'%';
      if(l>0){
        R.sm.textContent=brl(g)+' de '+brl(l)+' · '+(g>l?'passou '+brl(g-l):'restam '+brl(l-g));
        if(pct>=0.8)avisos.push(c+(pct>1?' (estourou)':' ('+Math.round(pct*100)+'%)'));
      }else R.sm.textContent=g>0?brl(g)+' gastos · sem limite':'Sem gastos neste mês';
    });
    $('g4LS').textContent=avisos.length?('⚠ Atenção: '+avisos.join(', ')):'Defina um limite mensal e acompanhe quanto já foi gasto.';
  }

  /* ---- Backup ---- */
  var pend=null;
  function backup(){
    var cfg=$('tab-config');if(!cfg||$('g360Bk'))return;
    var c=document.createElement('div');c.id='g360Bk';c.className='g4c';
    c.innerHTML='<h3>Backup dos dados</h3><div class="sub">Baixe uma cópia de tudo que está na sua conta ou restaure uma cópia antiga.</div>'
     +'<div class="bt"><button type="button" class="btn" id="bkExp">Baixar backup</button><button type="button" class="btn sec" id="bkImp">Restaurar backup</button><button type="button" class="btn" id="bkOk" style="display:none">Confirmar restauração</button></div>'
     +'<input type="file" id="bkFile" accept="application/json,.json" style="display:none"><div class="ms" id="bkMsg"></div>';
    cfg.appendChild(c);
    var msg=function(t){$('bkMsg').textContent=t;};
    $('bkExp').onclick=function(){
      var docs=(window.g360All&&window.g360All.length)?window.g360All:(window.localAll||[]);
      if(!docs.length){msg('Os dados ainda estão carregando. Tente de novo em alguns segundos.');return;}
      var d=new Date(),nome='gestao360-backup-'+d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+'.json';
      var blob=new Blob([JSON.stringify({app:'gestao360',geradoEm:d.toISOString(),docs:docs})],{type:'application/json'});
      var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.appendChild(a);a.click();
      setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);
      msg('Backup gerado com '+docs.length+' registros ('+nome+').');
    };
    $('bkImp').onclick=function(){$('bkFile').click();};
    $('bkFile').onchange=function(){
      var f=this.files&&this.files[0];this.value='';if(!f)return;
      var fr=new FileReader();
      fr.onload=function(){
        try{
          var j=JSON.parse(fr.result),a=j&&j.docs;
          if(!j||j.app!=='gestao360'||!Array.isArray(a)||!a.length||a.length>20000)throw 0;
          a=a.filter(function(x){return x&&typeof x.id==='string'&&x.id&&x.id.length<80&&x.id.indexOf('/')<0;});
          if(!a.length)throw 0;
          pend=a;$('bkOk').style.display='';
          msg('Arquivo válido com '+a.length+' registros. Restaurar substitui os registros de mesmo código; nada é apagado. Toque em "Confirmar restauração".');
        }catch(e){pend=null;$('bkOk').style.display='none';msg('Arquivo inválido. Use um backup baixado por este app.');}
      };
      fr.readAsText(f);
    };
    $('bkOk').onclick=async function(){
      if(!pend)return;var a=pend;pend=null;this.style.display='none';
      try{await window.saveMany(a,function(i,n){msg('Restaurando '+i+' de '+n+'...');});msg('Backup restaurado: '+a.length+' registros.');}
      catch(e){msg('Não consegui restaurar tudo. Tente de novo.');}
    };
  }

  setInterval(function(){try{drawVenc();}catch(e){}try{drawLim();}catch(e){}try{backup();}catch(e){}},1000);
})();
