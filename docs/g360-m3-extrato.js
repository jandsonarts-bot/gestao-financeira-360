/* Importação de extratos em PDF -> gastos (saídas) e receitas (entradas). Tudo roda no aparelho. */
(function(){
  function $(i){return document.getElementById(i);}
  var V='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  var MES={jan:1,fev:2,mar:3,abr:4,mai:5,jun:6,jul:7,ago:8,set:9,out:10,nov:11,dez:12};
  function p2(n){return ('0'+n).slice(-2);}
  function brl(x){try{return brl2(x);}catch(e){return 'R$ '+(+x).toFixed(2).replace('.',',');}}

  function carregarPdfjs(){
    if(window.__g360Pdfjs)return window.__g360Pdfjs;
    window.__g360Pdfjs=new Promise(function(ok,erro){
      function pronto(){
        fetch(V+'pdf.worker.min.js').then(function(r){return r.text();}).then(function(t){
          window.pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([t],{type:'text/javascript'}));
          ok(window.pdfjsLib);
        }).catch(function(e){window.__g360Pdfjs=null;erro(e);});
      }
      if(window.pdfjsLib){pronto();return;}
      var s=document.createElement('script');s.src=V+'pdf.min.js';s.onload=pronto;
      s.onerror=function(){window.__g360Pdfjs=null;erro(new Error('cdn'));};
      document.head.appendChild(s);
    });
    return window.__g360Pdfjs;
  }

  async function lerLinhas(dataUrl){
    var lib=await carregarPdfjs();
    var i=dataUrl.indexOf(','),bin=atob(dataUrl.slice(i+1)),u=new Uint8Array(bin.length);
    for(var k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);
    var pdf=await lib.getDocument({data:u}).promise,out=[];
    for(var p=1;p<=pdf.numPages;p++){
      var pg=await pdf.getPage(p),tc=await pg.getTextContent();
      var its=tc.items.filter(function(x){return x.str&&x.str.trim();});
      its.sort(function(a,b){return (b.transform[5]-a.transform[5])||(a.transform[4]-b.transform[4]);});
      var rows=[];
      its.forEach(function(it){
        var y=it.transform[5],r=rows.length?rows[rows.length-1]:null;
        if(!r||Math.abs(r.y-y)>=3){r={y:y,its:[]};rows.push(r);}
        r.its.push(it);
      });
      rows.forEach(function(r){
        r.its.sort(function(a,b){return a.transform[4]-b.transform[4];});
        out.push(r.its.map(function(x){return x.str.trim();}).join(' ').replace(/\s+/g,' ').trim());
      });
    }
    return out;
  }

  var RE_PULAR=/^(saldo|total|subtotal|limite|vencimento|resumo|pagamento m[ií]nimo|valor total|melhor dia|fechamento|data\b|descri)/i;
  var RE_PULAR2=/(saldo anterior|saldo do dia|saldo final|saldo dispon|saldo inicial|total da fatura|total de compras|limite dispon)/i;
  var RE_ENT=/(recebid|dep[oó]sito|sal[aá]rio|cr[eé]dito em conta|estorno|reembolso|rendimento|cashback|devolu[cç][aã]o|proventos|remunera[cç][aã]o)/i;
  var RE_SAI=/(enviad|compra|d[eé]bito|saque|tarifa|pagamento|pagto|boleto|pix|fatura|iof|juros|anuidade|assinatura|transfer)/i;
  var CATS=[
    ['Alimentação',/(mercad|supermerc|padaria|restaur|lanch|ifood|pizza|a[cç]a[ií]|burger|atacad|hortifruti|a[cç]ougue|sorvet|cafe|caf[eé]|bar\b|delivery|bompre[cç]o|assa[ií]|carrefour)/i],
    ['Transporte',/(uber|99 ?pop|\b99\b|posto|combust|shell|ipiranga|estacion|ped[aá]gio|gasolina|etanol|oficina|mec[aâ]nic|pneu)/i],
    ['Saúde',/(farm[aá]c|drog|hospital|cl[ií]nic|laborat|dentist|sa[uú]de|unimed|plano de sa)/i],
    ['Educação',/(escola|curso|faculdade|col[eé]gio|livrar|udemy|mensalidade|educa)/i],
    ['Lazer',/(netflix|spotify|cinema|prime video|disney|steam|ingresso|youtube|hbo|globoplay|playstation|xbox)/i],
    ['Moradia',/(aluguel|condom[ií]nio|imobili|constru|m[oó]veis|leroy|tintas)/i],
    ['Contas fixas',/(energia|energisa|[aá]gua|deso|internet|claro|\bvivo\b|\btim\b|\boi\b|telefon|seguro|iptu|anuidade|tarifa)/i],
    ['Compras',/(amazon|mercado ?livre|shopee|magalu|magazine|americanas|shein|loja|riachuelo|renner|aliexpress|casas bahia)/i]
  ];
  function adivinhaCat(t){
    for(var i=0;i<CATS.length;i++){if(CATS[i][1].test(t)&&window.CATN&&CATN.indexOf(CATS[i][0])>=0)return CATS[i][0];}
    return 'Outros';
  }
  function hash(s){var h=5381;for(var i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))|0;}return (h>>>0).toString(36);}

  function analisar(linhas,mes){
    var ym=/^\d{4}-\d{2}$/.test(mes||'')?mes:(window.hojeMes?hojeMes():new Date().toISOString().slice(0,7));
    var Y=+ym.slice(0,4),M=+ym.slice(5,7),cur=null,out=[];
    function mk(d,m,a){
      d=+d;m=+m;if(!(d>=1&&d<=31&&m>=1&&m<=12))return null;
      var y=a?(+a<100?2000+ +a:+a):(m>M?Y-1:Y);
      return y+'-'+p2(m)+'-'+p2(d);
    }
    linhas.forEach(function(ln){
      var s=ln,d=null,m;
      if((m=/^(\d{1,2})[\/.\-](\d{1,2})(?:[\/.\-](\d{4}|\d{2}))?(?!\d)\s*/.exec(s))){d=mk(m[1],m[2],m[3]);if(d)s=s.slice(m[0].length);}
      else if((m=/^(\d{1,2})\s+(?:de\s+)?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?(?:\s+(?:de\s+)?(\d{4}))?\s*/i.exec(s))){d=mk(m[1],MES[m[2].toLowerCase()],m[3]);if(d)s=s.slice(m[0].length);}
      else if((m=/(?:^|\s)(\d{2})\/(\d{2})(?:\/(\d{4}|\d{2}))?(?!\d)/.exec(s))){var dd=mk(m[1],m[2],m[3]);if(dd){d=dd;s=(s.slice(0,m.index)+' '+s.slice(m.index+m[0].length)).trim();}}
      if(RE_PULAR.test(s)||RE_PULAR2.test(s))return;
      var a=/([+-])?\s*(?:R\$)?\s*([+-])?\s*(\d+(?:\.\d{3})*,\d{2})(?!\d)\s*([CD](?![A-Za-z]))?/.exec(s);
      if(!a){if(d)cur=d;return;}
      var data=d||cur;if(!data)return;if(d)cur=d;
      var valor=parseFloat(a[3].replace(/\./g,'').replace(',','.'));if(!(valor>0))return;
      var desc=(s.slice(0,a.index)+' '+s.slice(a.index+a[0].length)).replace(/[+-]?\s*(?:R\$)?\s*\d+(?:\.\d{3})*,\d{2}(?!\d)\s*(?:[CD](?![A-Za-z]))?/g,' ').replace(/R\$/g,' ').replace(/\s+/g,' ').replace(/^[\s\-–·|]+|[\s\-–·|]+$/g,'');
      if(desc.length<2)return;
      var sinal=a[1]||a[2]||'',suf=(a[4]||'').toUpperCase(),tipo=null,incerto=false;
      if(sinal==='-'||suf==='D')tipo='s';
      else if(sinal==='+'||suf==='C')tipo='e';
      else if(RE_ENT.test(desc))tipo='e';
      else if(RE_SAI.test(desc))tipo='s';
      else{tipo='s';incerto=true;}
      out.push({data:data,desc:desc.slice(0,80),valor:Math.round(valor*100)/100,tipo:tipo,cat:adivinhaCat(desc),sel:true,incerto:incerto,dup:false});
    });
    return out;
  }

  function marcarDuplicados(itens){
    var gs=(window.gastos||[]),rs=(window.receitas||[]);
    itens.forEach(function(it){
      if(it.tipo==='s')it.dup=gs.some(function(g){return String(g.data)===it.data&&Math.abs((+g.valor||0)-it.valor)<0.011;});
      else it.dup=rs.some(function(r){return String(r.mes)===it.data.slice(0,7)&&Math.abs((+r.valor||0)-it.valor)<0.011;});
      if(it.dup)it.sel=false;
    });
  }

  function abrir(ext,linhas,pre){
    var itens=pre||analisar(linhas,ext.mes);marcarDuplicados(itens);
    var ov=document.createElement('div');ov.id='impOv';
    ov.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:95;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center';
    var bx=document.createElement('div');
    bx.style.cssText='background:var(--card,#fff);color:var(--tx,#111);width:100%;max-width:760px;max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px;box-sizing:border-box';
    ov.appendChild(bx);document.body.appendChild(ov);
    function fechar(){if(ov.parentNode)ov.parentNode.removeChild(ov);}
    ov.addEventListener('click',function(e){if(e.target===ov)fechar();});

    function desenhar(){
      bx.innerHTML='';
      var h=document.createElement('h2');h.textContent='Importar: '+ext.desc;h.style.margin='0 0 6px';bx.appendChild(h);
      if(!itens.length){
        var n=document.createElement('div');n.className='note';
        n.textContent='Não encontrei lançamentos nesse arquivo (se for PDF, pode ser imagem escaneada). Abaixo está o que consegui ler.';
        bx.appendChild(n);
        var dt=document.createElement('pre');dt.style.cssText='white-space:pre-wrap;font-size:11px;max-height:40vh;overflow:auto;background:var(--bg,#eee);padding:8px;border-radius:8px';
        dt.textContent=linhas.slice(0,60).join('\n')||'(sem texto)';bx.appendChild(dt);
      }else{
        var ts=0,te=0,qs=0,qe=0;
        itens.forEach(function(it){if(!it.sel)return;if(it.tipo==='s'){ts+=it.valor;qs++;}else{te+=it.valor;qe++;}});
        var r=document.createElement('div');r.className='note';r.style.margin='0 0 10px';
        r.textContent='Marcados: '+qs+' saída(s) = '+brl(ts)+' · '+qe+' entrada(s) = '+brl(te)+'. Confira, ajuste o tipo ou a categoria e importe.';
        bx.appendChild(r);
        itens.forEach(function(it,ix){
          var row=document.createElement('div');
          row.style.cssText='display:grid;grid-template-columns:auto 1fr auto;gap:6px 10px;align-items:center;padding:8px 0;border-top:1px solid var(--bd,#ddd);'+(it.sel?'':'opacity:.55');
          var cb=document.createElement('input');cb.type='checkbox';cb.checked=it.sel;cb.onchange=function(){it.sel=cb.checked;desenhar();};
          var tx=document.createElement('div');tx.style.cssText='min-width:0';
          var l1=document.createElement('div');l1.style.cssText='font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
          l1.textContent=it.data.slice(8)+'/'+it.data.slice(5,7)+' · '+it.desc;
          var l2=document.createElement('small');l2.style.color='var(--tx2,#678)';
          l2.textContent=it.dup?'possível duplicado (já lançado)':(it.incerto?'tipo incerto, confira':'');
          tx.appendChild(l1);if(l2.textContent)tx.appendChild(l2);
          var vl=document.createElement('b');vl.textContent=(it.tipo==='e'?'+ ':'- ')+brl(it.valor);vl.style.color=it.tipo==='e'?'var(--pos,#0a7)':'var(--neg,#d33)';
          row.appendChild(cb);row.appendChild(tx);row.appendChild(vl);
          var ac=document.createElement('div');ac.style.cssText='grid-column:2 / span 2;display:flex;gap:8px;flex-wrap:wrap';
          var tg=document.createElement('button');tg.type='button';tg.className='btn sec';tg.style.cssText='padding:4px 10px;font-size:12px';
          tg.textContent=it.tipo==='e'?'Entrada (trocar)':'Saída (trocar)';
          tg.onclick=function(){it.tipo=it.tipo==='e'?'s':'e';it.incerto=false;marcarDuplicados([it]);desenhar();};
          ac.appendChild(tg);
          if(it.tipo==='s'){
            var sc=document.createElement('select');sc.style.cssText='padding:4px;font-size:12px;max-width:50%';
            (window.CATN||['Outros']).forEach(function(c){var o=document.createElement('option');o.value=c;o.textContent=c;if(c===it.cat)o.selected=true;sc.appendChild(o);});
            sc.onchange=function(){it.cat=sc.value;};ac.appendChild(sc);
          }
          row.appendChild(ac);bx.appendChild(row);
        });
      }
      var bar=document.createElement('div');bar.style.cssText='display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;position:sticky;bottom:0;background:var(--card,#fff);padding-top:8px';
      if(itens.length){
        var ok=document.createElement('button');ok.type='button';ok.className='btn';ok.textContent='Importar marcados';
        ok.onclick=async function(){
          var sel=itens.filter(function(x){return x.sel;});
          if(!sel.length){msg.textContent='Nada marcado.';return;}
          var docs=[],cont={};
          sel.forEach(function(it){
            var k=it.tipo+'|'+it.data+'|'+it.desc+'|'+it.valor;cont[k]=(cont[k]||0)+1;
            var base=hash(ext.id+'|'+k+'|'+cont[k]);
            if(it.tipo==='s')docs.push({id:'g'+base,local:it.desc,valor:it.valor,data:it.data,categoria:it.cat,itens:'',foto:'',origem:ext.id});
            else docs.push({id:'r'+base,desc:it.desc.slice(0,40),valor:it.valor,rec:'u',mes:it.data.slice(0,7),ate:'',dia:it.data,origem:ext.id});
          });
          ok.disabled=true;msg.textContent='Importando…';
          try{
            await saveMany(docs,function(a,b){msg.textContent='Importando '+a+'/'+b+'…';});
            var ns=sel.filter(function(x){return x.tipo==='s';}).length;
            msg.textContent='Pronto: '+ns+' gasto(s) e '+(sel.length-ns)+' entrada(s) importados.';
            setTimeout(fechar,1500);
          }catch(e){ok.disabled=false;msg.textContent='Não consegui salvar tudo. Tente de novo (não duplica).';}
        };
        bar.appendChild(ok);
      }
      var ca=document.createElement('button');ca.type='button';ca.className='btn sec';ca.textContent='Fechar';ca.onclick=fechar;bar.appendChild(ca);
      var msg=document.createElement('span');msg.className='msg';msg.id='impMsg';msg.style.alignSelf='center';bar.appendChild(msg);
      bx.appendChild(bar);
    }
    desenhar();
  }

  async function importar(ext,btn){
    var old=btn.textContent;btn.disabled=true;btn.textContent='Lendo…';
    try{
      var linhas=await lerLinhas(ext.pdf);
      abrir(ext,linhas);
    }catch(e){
      var m=$('pdfMsg');if(m){m.className='msg err';m.textContent=(e&&e.name==='PasswordException')?'PDF com senha: tire a senha e anexe de novo.':'Não consegui ler esse PDF (precisa de internet na primeira vez).';}
    }
    btn.disabled=false;btn.textContent=old;
  }

  function ligar(){
    var L=$('pdfLista');if(!L||!window.extratosPdf)return;
    var lista=window.extratosPdf.slice().sort(function(a,b){return String(b.mes||'').localeCompare(String(a.mes||''))||String(b.id).localeCompare(String(a.id));});
    Array.prototype.forEach.call(L.children,function(row,i){
      var ext=lista[i];if(!ext||row.getAttribute('data-imp')===ext.id)return;
      var ant=row.querySelector('.g360imp');if(ant)ant.parentNode.removeChild(ant);
      var b=document.createElement('button');b.type='button';b.className='btn g360imp';b.style.cssText='padding:4px 10px;font-size:12px;margin-left:6px';b.textContent='Importar';
      b.onclick=function(){importar(ext,b);};
      var x=row.querySelector('.x');row.insertBefore(b,x||null);row.setAttribute('data-imp',ext.id);
    });
  }
  /* ---- Importação de planilha (XLSX / CSV) ---- */
  var XLS='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  function carregarXlsx(){
    if(window.XLSX)return Promise.resolve(window.XLSX);
    if(window.__g360Xlsx)return window.__g360Xlsx;
    window.__g360Xlsx=new Promise(function(ok,erro){
      var s=document.createElement('script');s.src=XLS;
      s.onload=function(){ok(window.XLSX);};
      s.onerror=function(){window.__g360Xlsx=null;erro(new Error('cdn'));};
      document.head.appendChild(s);
    });
    return window.__g360Xlsx;
  }
  function txt(v){return v==null?'':String(v).trim();}
  function norm(s){return txt(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
  function numBR(v){
    if(typeof v==='number')return v;
    var s=txt(v).replace(/R\$|\s/g,'');if(!s)return NaN;
    var neg=/^-|-$|^\(.*\)$/.test(s);
    s=s.replace(/[^0-9.,]/g,'');if(!s)return NaN;
    if(s.indexOf(',')>=0)s=s.replace(/\./g,'').replace(',','.');
    else if((s.match(/\./g)||[]).length>1)s=s.replace(/\./g,'');
    var n=parseFloat(s);if(isNaN(n))return NaN;
    return neg?-n:n;
  }
  function dataIso(v,XL){
    if(v instanceof Date){var d=new Date(v.getTime()+12*3600e3);return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate());}
    if(typeof v==='number'&&v>20000&&v<80000){var o=XL.SSF.parse_date_code(v);return o?o.y+'-'+p2(o.m)+'-'+p2(o.d):null;}
    var s=txt(v),m;
    if((m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s)))return m[1]+'-'+m[2]+'-'+m[3];
    if((m=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4}|\d{2})/.exec(s))){
      var y=+m[3];if(y<100)y+=2000;if(+m[2]<1||+m[2]>12||+m[1]<1||+m[1]>31)return null;
      return y+'-'+p2(m[2])+'-'+p2(m[1]);
    }
    return null;
  }
  function achaCab(rows){
    for(var i=0;i<Math.min(rows.length,40);i++){
      var r=rows[i]||[],c={data:-1,desc:-1,valor:-1,tipo:-1,ent:-1,sai:-1};
      for(var j=0;j<r.length;j++){
        var h=norm(r[j]);if(!h)continue;
        if(c.data<0&&/^(data|date|dt)\b|^data (da|do) /.test(h))c.data=j;
        else if(c.ent<0&&/^(entradas?|creditos?|recebid[oa]s?|receitas?)$/.test(h))c.ent=j;
        else if(c.sai<0&&/^(saidas?|debitos?|pag[oa]s?|despesas?)$/.test(h))c.sai=j;
        else if(c.desc<0&&/(descri|historico|lancamento|estabelecimento|detalhe|titulo|beneficiario|favorecido|nome|movimenta)/.test(h))c.desc=j;
        else if(c.tipo<0&&/(^tipo|natureza|^d\/c|^c\/d|operacao)/.test(h))c.tipo=j;
        else if(c.valor<0&&/(valor|amount|quantia|montante)/.test(h))c.valor=j;
      }
      if(c.data>=0&&c.desc>=0&&(c.valor>=0||c.ent>=0||c.sai>=0))return {i:i,c:c};
    }
    return null;
  }
  function analisarPlanilha(rows,XL,modo){
    var cab=achaCab(rows);if(!cab)return [];
    var c=cab.c,tmp=[],neg=false;
    for(var i=cab.i+1;i<rows.length;i++){
      var r=rows[i]||[],data=dataIso(r[c.data],XL);if(!data)continue;
      var desc=txt(r[c.desc]).replace(/\s+/g,' ');if(desc.length<2)continue;
      if(RE_PULAR.test(desc)||RE_PULAR2.test(desc))continue;
      var v=NaN,t=null;
      if(c.valor>=0)v=numBR(r[c.valor]);
      if((isNaN(v)||v===0)&&c.ent>=0){var ve=numBR(r[c.ent]);if(!isNaN(ve)&&ve!==0){v=Math.abs(ve);t='e';}}
      if((isNaN(v)||v===0)&&c.sai>=0){var vs=numBR(r[c.sai]);if(!isNaN(vs)&&vs!==0){v=Math.abs(vs);t='s';}}
      if(isNaN(v)||v===0)continue;
      if(v<0)neg=true;
      tmp.push({data:data,desc:desc,v:v,t:t,th:c.tipo>=0?norm(r[c.tipo]):''});
    }
    return tmp.map(function(x){
      var tipo=x.t,inc=false;
      if(!tipo){
        if(modo==='fatura')tipo=x.v>0?'s':'e';
        else if(modo==='conta')tipo=x.v<0?'s':'e';
        else if(x.v<0)tipo='s';
        else if(/(debito|saida|despesa|compra|pagamento|^d$)/.test(x.th))tipo='s';
        else if(/(credito|entrada|receita|deposito|^c$)/.test(x.th))tipo='e';
        else if(neg)tipo='e';
        else if(RE_ENT.test(x.desc))tipo='e';
        else if(RE_SAI.test(x.desc))tipo='s';
        else{tipo='s';inc=true;}
      }
      return {data:x.data,desc:x.desc.slice(0,80),valor:Math.round(Math.abs(x.v)*100)/100,tipo:tipo,cat:adivinhaCat(x.desc),sel:true,incerto:inc,dup:false};
    });
  }
  async function lerPlanilha(file,modo){
    var XL=await carregarXlsx(),buf=await file.arrayBuffer(),wb;
    if(/\.(csv|txt)$/i.test(file.name)){
      var tx;try{tx=new TextDecoder('utf-8',{fatal:true}).decode(buf);}catch(e){tx=new TextDecoder('windows-1252').decode(buf);}
      var ls=tx.split(/\r?\n/).filter(function(l){return l.trim();}).slice(0,12).join('\n');
      var ps=(ls.match(/;/g)||[]).length,vg=(ls.match(/,/g)||[]).length,tb=(ls.match(/\t/g)||[]).length;
      var fs=(tb>ps&&tb>vg)?'\t':(ps>=vg?';':',');
      wb=XL.read(tx,{type:'string',FS:fs,raw:true});
    }else{wb=XL.read(buf,{type:'array',cellDates:true});}
    var itens=[],linhas=[];
    wb.SheetNames.forEach(function(nm){
      var rows=XL.utils.sheet_to_json(wb.Sheets[nm],{header:1,raw:true,defval:''});
      if(!linhas.length)linhas=rows.slice(0,40).map(function(r){return r.map(txt).join(' | ');});
      itens=itens.concat(analisarPlanilha(rows,XL,modo));
    });
    return {itens:itens,linhas:linhas};
  }
  function montarPlan(){
    var L=$('pdfLista');if(!L||$('impPlan'))return;
    var b=document.createElement('div');b.id='impPlan';b.style.cssText='margin-top:14px;padding-top:12px;border-top:1px solid var(--bd,#ddd)';
    var h=document.createElement('h2');h.textContent='Importar planilha do banco';h.style.margin='0 0 6px';
    var n=document.createElement('div');n.className='note';n.style.margin='0 0 10px';
    n.textContent='No app do banco, exporte o extrato em XLSX (ou CSV) e escolha o arquivo aqui. Os lançamentos aparecem para você conferir antes de importar.';
    var inp=document.createElement('input');inp.type='file';inp.id='impPlanArq';
    inp.accept='.xlsx,.xls,.csv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv';
    var m=document.createElement('div');m.className='msg';m.id='impPlanMsg';
    inp.onchange=async function(){
      var f=inp.files&&inp.files[0];if(!f)return;
      m.className='msg';m.textContent='Lendo planilha…';
      try{
        var r=await lerPlanilha(f);
        m.textContent='';
        abrir({id:'p'+hash(f.name+'|'+f.size),desc:f.name.slice(0,40),mes:''},r.linhas,r.itens);
      }catch(e){m.className='msg err';m.textContent='Não consegui ler essa planilha (precisa de internet na primeira vez).';}
      inp.value='';
    };
    b.appendChild(h);b.appendChild(n);b.appendChild(inp);b.appendChild(m);
    L.parentNode.insertBefore(b,L);
  }
  /* ---- Integração com o cartão "Anexar extrato do banco" (aba Mais) ---- */
  function paraXt(itens){
    return itens.map(function(o){return {data:o.data,desc:o.desc,v:o.valor,tipo:o.tipo==='e'?'entrada':'saida'};});
  }
  function ajustarXt(){
    var inp=$('xtArq');if(!inp||inp.getAttribute('data-g360'))return;
    inp.setAttribute('data-g360','1');
    inp.accept='.csv,.ofx,.txt,.qfx,.xlsx,.xls,.pdf,application/pdf,image/*';
    var note=inp.previousElementSibling;
    if(note&&/Aceita arquivo/.test(note.textContent))note.innerHTML='Aceita <b>XLSX</b>, <b>CSV</b>, <b>OFX</b> e <b>PDF</b> (baixe no app ou site do seu banco) e também foto ou print do extrato. Planilhas, CSV, OFX e PDF são lidos aqui mesmo, sem sair do seu aparelho. Fotos e prints são lidos pelo Claude.';
    var tl=$('xtTodos');
    if(tl&&tl.parentNode&&!$('xtEnt')){
      var lb=document.createElement('label');lb.className='note';lb.style.cssText='display:flex;align-items:center;gap:8px;margin:0 0 8px';
      lb.innerHTML='<input type="checkbox" id="xtEnt" checked> Importar também as entradas como receitas';
      tl.parentNode.parentNode.insertBefore(lb,tl.parentNode.nextSibling);
    }
    var ms=$('xtMsg');
    if(ms&&!$('xtMsgEnt')){var d=document.createElement('div');d.className='msg';d.id='xtMsgEnt';ms.parentNode.insertBefore(d,ms.nextSibling);}
  }
  document.addEventListener('change',async function(ev){
    var inp=ev.target;if(!inp||inp.id!=='xtArq')return;
    var f=inp.files&&inp.files[0];if(!f)return;
    var nome=f.name.toLowerCase(),pdf=/\.pdf$/.test(nome)||f.type==='application/pdf',xls=/\.(xlsx|xls)$/.test(nome);
    if(!pdf&&!xls)return;
    ev.stopImmediatePropagation();
    var m=$('xtLer');m.className='msg';m.textContent='Lendo '+f.name+'…';
    if($('xtMsg'))$('xtMsg').textContent='';if($('xtMsgEnt'))$('xtMsgEnt').textContent='';
    try{
      var itens;
      if(xls){var r=await lerPlanilha(f,($('xtModo')||{}).value);itens=r.itens;}
      else{
        var du=await new Promise(function(ok,er){var fr=new FileReader();fr.onload=function(){ok(String(fr.result));};fr.onerror=er;fr.readAsDataURL(f);});
        itens=analisar(await lerLinhas(du),window.hojeMes?hojeMes():'');
      }
      if(!itens.length){
        m.className='msg err';m.textContent='Não encontrei lançamentos nesse arquivo. Se for PDF escaneado (imagem), anexe um print como imagem ou exporte em XLSX/CSV.';
        window.xtPreparar([]);inp.value='';return;
      }
      window.xtPreparar(paraXt(itens));
      m.className='msg';m.textContent=itens.length+' lançamentos lidos. Confira abaixo antes de importar.';
    }catch(e){
      m.className='msg err';
      m.textContent=(e&&e.name==='PasswordException')?'PDF com senha: tire a senha e tente de novo.':'Não consegui ler esse arquivo (precisa de internet na primeira vez).';
    }
    inp.value='';
  },true);
  document.addEventListener('click',async function(ev){
    var b=ev.target&&ev.target.closest?ev.target.closest('#btXtImp'):null;if(!b)return;
    var ck=$('xtEnt');if(!ck||!ck.checked)return;
    var todos=window.xt||[],lista=todos.filter(function(o){return o.tipo==='entrada';});
    if(!lista.length)return;
    var temSaida=todos.some(function(o){return o.tipo==='saida'&&o.sel;});
    var rs=window.receitas||[],docs=[],cont={};
    lista.forEach(function(o){
      var mes=String(o.data).slice(0,7),ds=String(o.desc).slice(0,40).toLowerCase();
      if(rs.some(function(r){return String(r.mes)===mes&&Math.abs((+r.valor||0)-o.v)<0.011&&String(r.desc||'').toLowerCase()===ds;}))return;
      var k=o.data+'|'+o.desc+'|'+o.v;cont[k]=(cont[k]||0)+1;
      docs.push({id:'r'+hash('xt|'+k+'|'+cont[k]),desc:String(o.desc).slice(0,40),valor:o.v,rec:'u',mes:mes,ate:'',dia:o.data,origem:'extrato'});
    });
    var me=$('xtMsgEnt');
    if(!temSaida)ev.stopImmediatePropagation();
    if(!docs.length){if(!temSaida&&me){me.className='msg err';me.textContent='Nada novo para importar.';}return;}
    try{
      await saveMany(docs);
      if(me){me.className='msg';me.textContent=docs.length+' entrada(s) importada(s) como receitas.';}
    }catch(e){if(me){me.className='msg err';me.textContent='Não consegui salvar as entradas.';}}
  },true);
  window.g360ImportarExtrato={lerLinhas:lerLinhas,analisar:analisar,abrir:abrir,lerPlanilha:lerPlanilha,analisarPlanilha:analisarPlanilha};
  setInterval(function(){try{ligar();}catch(e){}try{montarPlan();}catch(e){}try{ajustarXt();}catch(e){}},900);
})();

(function(){
  var ADM='jandsonarts@gmail.com',n=0;
  function semente(e){var nm=String(e.nome||'').toLowerCase();
    if(nm==='cartão alexandre')return +e.valor===454.2&&+e.parcTotal===6&&String(e.pagoEm||'')==='2026-11-23';
    return ['cantina antonella','uber','água','energia'].indexOf(nm)>=0&&!(+e.valor)&&!(+e.parcTotal);}
  var t=setInterval(function(){
    n++;if(n>40){clearInterval(t);return;}
    var em=String(window.g360Email||'').toLowerCase();
    if(!em||!window.extras||!window.extras.length||!window.delDoc)return;
    clearInterval(t);
    if(em===ADM)return;
    var k='g360_limpa27_'+em;
    try{if(localStorage.getItem(k))return;localStorage.setItem(k,'1');}catch(e){return;}
    window.extras.filter(semente).forEach(function(e){try{window.delDoc(e.id);}catch(x){}});
  },1000);
})();
