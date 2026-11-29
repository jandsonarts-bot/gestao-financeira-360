(function(){
  function $(i){return document.getElementById(i);}
  var pronto=false,t=null,tt=null;
  setTimeout(function(){pronto=true;},3000);
  var css=document.createElement('style');
  css.textContent=
    '#cats .row input[type=range],#cats2 .row input[type=range],#cats .row .pct,#cats2 .row .pct{display:none!important}'+
    '#hmCats .ct .ed input[type=range],#hmCats .ct .ed>small{display:none!important}'+
    '#hmCats .pb{font-size:12px;font-weight:600;color:var(--ac);margin-top:3px}'+
    '#hmCats .pcw small{display:block;margin-top:8px;color:var(--tx2)}#hmCats .pcw input{width:100%;box-sizing:border-box}'+
    '#hmDash .dc{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:12px 14px;margin-bottom:10px}'+
    '#hmDash h3{margin:0 0 8px;font-size:14px}#hmDash .cv{position:relative;height:230px}'+
    '#hmDash .pr{margin:0 0 10px}#hmDash .pr .l{display:flex;justify-content:space-between;font-size:13px;gap:8px}'+
    '#hmDash .pr .bar{height:7px;border-radius:4px;background:var(--bg);margin-top:4px}#hmDash .pr .bar i{display:block;height:7px;border-radius:4px;background:var(--ac)}'+
    '#hmDash .pr small{color:var(--tx2);font-size:12px}';
  document.head.appendChild(css);

  function guardar(){
    var o={id:'p1',renda:+$('renda').value||0,taxa:+$('taxa').value||0,meta:+$('meta').value||0,meses:+$('meses').value||0,
      cats:CATN.map(function(c,i){return +$('v'+i).value||0;}),
      cortes:CATN.map(function(){return 0;}),
      atualizado:new Date().toISOString()};
    Promise.resolve().then(function(){return saveDoc(o);}).then(function(){mostrar('Salvo automaticamente');}).catch(function(){mostrar('Não consegui salvar');});
  }
  function mostrar(x){
    var e=$('g360AutoMsg');
    if(!e){e=document.createElement('div');e.id='g360AutoMsg';e.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:70;background:var(--card,#fff);color:var(--tx2,#678);border:1px solid var(--bd,#ccc);border-radius:999px;padding:6px 14px;font:600 12px system-ui,sans-serif;transition:opacity .3s';document.body.appendChild(e);}
    e.textContent=x;e.style.opacity='1';clearTimeout(tt);tt=setTimeout(function(){e.style.opacity='0';},1800);
  }
  document.addEventListener('input',function(ev){
    var id=ev.target&&ev.target.id;
    if(!id||!/^(renda|taxa|meta|meses|v\d+)$/.test(id))return;
    if(!pronto)return;
    clearTimeout(t);t=setTimeout(guardar,1200);
  });

  function zerarCortes(){
    var mud=false;
    document.querySelectorAll('#cats .row input[type=range],#cats2 .row input[type=range]').forEach(function(r){if(r.value!=='0'){r.value='0';mud=true;}});
    if(mud&&window.calc)try{calc();}catch(e){}
    ['m2','m3'].forEach(function(i){var e=$(i);if(e&&e.parentNode)e.parentNode.style.display='none';});
  }

  function nomeCard(ct){var s=ct.querySelector('.n span');return s?s.textContent:'';}
  function cards(){var H=$('hmCats');return H?Array.prototype.filter.call(H.children,function(c){return !c._head;}):[];}
  function organizar(){
    var H=$('hmCats');if(!H)return;
    var cs=cards(),rows=Array.prototype.slice.call(document.querySelectorAll('#cats .row, #cats2 .row'));
    var nb=window.CATN?CATN.length:9;
    if(cs.length===rows.length){cs.forEach(function(ct,i){var n=rows[i].querySelector('input[type=number]');if(n&&ct._num!==n){ct._num=n;ct._rg=rows[i].querySelector('input[type=range]');}});}
    cs.forEach(function(ct,i){
      if(!ct._fix){ct._fix=1;ct._inp.addEventListener('input',function(){ct._num.value=ct._inp.value;ct._num.dispatchEvent(new Event('input',{bubbles:true}));});}
      if(!ct._ok){ct._ok=1;var bt=document.createElement('button');bt.type='button';bt.className='btn';bt.textContent='OK';bt.style.cssText='margin-top:10px;width:100%';ct.querySelector('.ed').appendChild(bt);
        var fim=function(e){if(e)e.stopPropagation();clearTimeout(t);ct._num.value=ct._inp.value;
          if(i>=nb){var e2=(window.extras||[])[i-nb];if(e2)saveDoc(Object.assign({},e2,{valor:+ct._num.value||0,parcAtual:Math.round(+(ct._pa||{}).value||0),parcTotal:Math.round(+(ct._pt||{}).value||0)}));}else guardar();
          ct.classList.remove('open');if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();};
        bt.addEventListener('click',fim);ct._inp.addEventListener('keydown',function(e){if(e.key==='Enter')fim(e);});}
      if(i<nb){ct.style.order=0;return;}
      ct.style.order=2;ct._idx=i-nb;
      var ex=(window.extras||[])[ct._idx];if(!ex)return;
      if(!ct._pb){
        var pb=document.createElement('div');pb.className='pb';var v=ct.querySelector('.v');v.parentNode.insertBefore(pb,v.nextSibling);ct._pb=pb;
        var w=document.createElement('div');w.className='pcw';
        w.innerHTML='<small>Parcela atual</small><input type="number" min="0" step="1" class="pa"><small>Total de parcelas</small><input type="number" min="0" step="1" class="pt">';
        ct.querySelector('.ed').appendChild(w);ct._pa=w.querySelector('.pa');ct._pt=w.querySelector('.pt');
        var salvar=function(){clearTimeout(ct._st);ct._st=setTimeout(function(){
          var e2=(window.extras||[])[ct._idx];if(!e2)return;
          saveDoc(Object.assign({},e2,{valor:+ct._num.value||0,parcAtual:Math.round(+ct._pa.value||0),parcTotal:Math.round(+ct._pt.value||0)}));
        },900);};
        ct._pa.addEventListener('input',salvar);ct._pt.addEventListener('input',salvar);ct._inp.addEventListener('input',salvar);
      }
      var N=+ex.parcTotal||0,a=+ex.parcAtual||0;
      ct._pb.textContent=(window.g360ParcTxt?window.g360ParcTxt(ex):(N>1?('Parcela '+Math.min(a||1,N)+'/'+N+(ex.pagoEm?' · paga em '+ex.pagoEm.slice(8,10)+'/'+ex.pagoEm.slice(5,7):'')):''));
      if(document.activeElement!==ct._pa)ct._pa.value=ex.parcAtual||'';
      if(document.activeElement!==ct._pt)ct._pt.value=ex.parcTotal||'';
    });
    var hd=$('hmExtHd');
    if(!hd||!H.contains(hd)){
      hd=document.createElement('div');hd.id='hmExtHd';hd._head=1;hd._num={value:'0'};hd._v=document.createElement('span');hd._inp=document.createElement('input');hd._rr=null;
      hd.style.cssText='grid-column:1/-1;order:1;font-weight:700;font-size:15px;margin:10px 4px 0';hd.textContent='Parcelas e compras avulsas';H.appendChild(hd);
    }
    hd.style.display=cs.length>nb?'':'none';
  }

  var todas=false;
  function filtrar(){
    var H=$('hmCats');if(!H)return;
    var vazias=0;
    Array.prototype.forEach.call(H.children,function(ct){
      if(!ct._num||ct._head)return;
      var z=!(+ct._num.value>0)&&ct._idx===undefined;if(z)vazias++;
      ct.style.display=((z&&!todas&&!ct.classList.contains('open'))||(ct._idx!==undefined&&(window.extras||[])[ct._idx]&&(window.extras||[])[ct._idx].quitada))?'none':'';
    });
    var b=$('hmToggle');
    if(!b){b=document.createElement('button');b.id='hmToggle';b.type='button';b.className='btn sec';b.style.cssText='margin-top:10px;width:100%';
      b.onclick=function(){todas=!todas;filtrar();};H.parentNode.insertBefore(b,H.nextSibling);}
    b.style.display=(vazias||todas)?'':'none';
    b.textContent=todas?'Ocultar categorias sem valor':'Mostrar categorias sem valor ('+vazias+')';
  }

  var pz=null,ln=null,sigP='',sigL='';
  function cor(i){var P=['#2f6bff','#00d4ff','#7c5cff','#18c29c','#f5a524','#ff6b6b','#9ad1ff','#c084fc','#34d399','#fb923c'];return P[i%P.length];}
  function brl0(n){return 'R$ '+Math.round(n).toLocaleString('pt-BR');}
  function dash(){
    var M=$('hmMet');if(!M||!window.Chart)return;
    var box=$('hmDash');
    if(!box){
      box=document.createElement('div');box.id='hmDash';
      box.innerHTML='<div class="dc"><h3>Para onde vai o dinheiro</h3><div class="cv"><canvas id="dcPizza"></canvas></div></div>'
        +'<div class="dc"><h3>Parcelas em andamento</h3><div id="dcParc"></div></div>'
        +'<div class="dc"><h3>Dinheiro acumulado</h3><div class="cv"><canvas id="dcLinha"></canvas></div></div>';
      M.parentNode.insertBefore(box,($('hmRend')||M).nextSibling);
    }
    var tx=getComputedStyle(document.body).getPropertyValue('--tx2').trim()||'#8fa6c9';
    var lab=[],dat=[],atual=0;
    cards().forEach(function(ct){var v=+ct._num.value||0;atual+=v;if(v>0){lab.push(nomeCard(ct));dat.push(v);}});
    var s1=JSON.stringify([lab,dat]);
    if(s1!==sigP){
      sigP=s1;
      if(pz){pz.destroy();pz=null;}
      pz=new Chart($('dcPizza'),{type:'doughnut',data:{labels:lab,datasets:[{data:dat,backgroundColor:lab.map(function(x,i){return cor(i);}),borderWidth:0}]},
        options:{responsive:true,maintainAspectRatio:false,cutout:'62%',plugins:{legend:{position:'bottom',labels:{color:tx,boxWidth:12,font:{size:11}}},tooltip:{callbacks:{label:function(c){return c.label+': '+brl0(c.parsed);}}}}}});
    }
    var P=$('dcParc');P.innerHTML='';
    var ex=(window.extras||[]).filter(function(e){return (+e.parcTotal||0)>1&&!e.quitada;}),mes=0,rest=0;
    ex.forEach(function(e){
      var N=+e.parcTotal,a=Math.min(Math.max(+e.parcAtual||1,1),N),v=+e.valor||0;mes+=v;rest+=v*(N-a);
      var d=document.createElement('div');d.className='pr';
      var l=document.createElement('div');l.className='l';var n1=document.createElement('span');n1.textContent=e.nome||'Compra';var n2=document.createElement('b');n2.textContent=a+'/'+N;l.appendChild(n1);l.appendChild(n2);
      var b=document.createElement('div');b.className='bar';var i=document.createElement('i');i.style.width=Math.round(a/N*100)+'%';b.appendChild(i);
      var s=document.createElement('small');s.textContent=brl0(v)+' por mês · faltam '+(N-a)+' parcelas ('+brl0(v*(N-a))+')';
      d.appendChild(l);d.appendChild(b);d.appendChild(s);P.appendChild(d);
    });
    if(ex.length){var tt2=document.createElement('div');tt2.style.cssText='font-size:13px;margin-top:4px';tt2.textContent='Em parcelas: '+brl0(mes)+' por mês · ainda a pagar '+brl0(rest);P.appendChild(tt2);}
    else{var nt=document.createElement('div');nt.className='note';nt.textContent='Toque em uma compra (Perfume, Shopee…) e informe a parcela atual e o total.';P.appendChild(nt);}
    var renda=(+($('renda')||{}).value||0)+(window.extraRenda?window.extraRenda():0),taxa=(+($('taxa')||{}).value||0)/100,meses=+($('meses')||{}).value||12;
    var fx=+($('renda')||{}).value||0,m0=($('gMes')||{}).value||(window.hojeMes?hojeMes():''),sd=0,xs=[],ys=[];
    function addm(s,k){var p=String(s).split('-'),d=new Date(+p[0],+p[1]-1+k,1);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2);}
    for(var m=0;m<=meses;m++){xs.push(m);ys.push(Math.round(sd));var inc=fx+(window.extraRendaEm&&m0?extraRendaEm(addm(m0,m)):(window.extraRenda?extraRenda():0));sd=sd*(1+taxa)+Math.max(inc-atual,0);}
    var s2=JSON.stringify([ys,tx]);
    if(s2!==sigL){
      sigL=s2;if(ln){ln.destroy();ln=null;}
      ln=new Chart($('dcLinha'),{type:'line',data:{labels:xs,datasets:[{data:ys,borderColor:'#2f6bff',backgroundColor:'rgba(47,107,255,.18)',fill:true,pointRadius:0,tension:.25}]},
        options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:{color:tx,maxTicksLimit:8},grid:{display:false}},y:{ticks:{color:tx,callback:function(v){return brl0(v);}},grid:{color:'rgba(128,150,190,.15)'}}}}});
    }
  }
  function ciclo(){try{zerarCortes();organizar();filtrar();dash();}catch(e){}}
  setInterval(ciclo,800);
  setTimeout(ciclo,1500);
})();
(function(){
  function $(i){return document.getElementById(i);}
  var t0=Date.now();
  var ICONES=['💳','🍽️','🚗','⚡','💧','🛒','🛍️','🏠','📱','🎓','💊','🐶','🎁','🧴','✈️','⛽','📦','🍔','🎮','🏦'];
  var SUG=[{nome:'Cartão de crédito',valor:0,icone:'💳'},{nome:'Cantina',valor:0,icone:'🍽️'},{nome:'Uber',valor:0,icone:'🚗'},{nome:'Água',valor:0,icone:'💧'},{nome:'Energia',valor:0,icone:'⚡'}];
  var css=document.createElement('style');
  css.textContent='#hmNovoW{margin-top:12px}#hmNovo,#hmSug{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:12px 14px;margin-top:10px}'+
    '#hmSug{border-style:dashed;border-color:var(--ac);font-size:13px}#hmSug .bt{display:flex;gap:8px;margin-top:8px}'+
    '#hmNovo label{display:block;font-size:12px;color:var(--tx2);margin-top:8px}#hmNovo input,#hmNovo select{width:100%;box-sizing:border-box}'+
    '.icg{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.icg button{font-size:20px;line-height:1;padding:6px 8px;border-radius:10px;border:1px solid var(--bd);background:var(--bg);cursor:pointer}.icg button.on{border-color:var(--ac);box-shadow:0 0 0 2px var(--ac)}'+
    '#hmNovo .qk{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#hmCats .em{font-size:15px;line-height:1}#cardPdf .item{display:flex;align-items:center;gap:8px;justify-content:space-between}';
  document.head.appendChild(css);
  function ex(){return window.extras||[];}
  function falta(){return SUG.filter(function(s){return !ex().some(function(e){return String(e.nome||'').toLowerCase()===s.nome.toLowerCase();});});}
  function flag(){try{return localStorage.getItem('g360_sug17')==='1';}catch(e){return false;}}
  function setFlag(){try{localStorage.setItem('g360_sug17','1');}catch(e){}}
  var icSel='🏷️';
  function iconGrid(el,onPick){
    el.innerHTML='';
    ICONES.forEach(function(ic){var b=document.createElement('button');b.type='button';b.textContent=ic;
      b.onclick=function(e){e.stopPropagation();onPick(ic);};el.appendChild(b);});
  }
  function montarNovo(){
    var H=$('hmCats');if(!H||$('hmNovoW'))return;
    var w=document.createElement('div');w.id='hmNovoW';
    w.innerHTML='<button type="button" class="btn" id="hmNovoBt" style="width:100%">+ Novo pagamento</button><div id="hmSug" style="display:none"></div><div id="hmNovo" style="display:none">'
     +'<b>Novo pagamento</b>'
     +'<div class="qk" id="nvQk"></div>'
     +'<label>Nome<input type="text" id="nvNome" maxlength="30" placeholder="Ex.: Cartão de crédito"></label>'
     +'<label>Valor (R$)<input type="number" id="nvValor" min="0" step="0.01"></label>'
     +'<label>Tipo<select id="nvTipo"><option value="u">Mensal ou avulso</option><option value="p">Parcelado</option></select></label>'
     +'<div id="nvPar" style="display:none"><label>Total de parcelas<input type="number" id="nvTotal" min="2" step="1"></label>'
     +'<label>Parcelas já pagas<input type="number" id="nvPagas" min="0" step="1"></label>'
     +'<label>Data da última parcela paga<input type="date" id="nvData"></label></div>'
     +'<label>Figurinha</label><div class="icg" id="nvIcons"></div>'
     +'<div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="btn" id="nvSalvar">Salvar</button><button type="button" class="btn sec" id="nvCancelar">Cancelar</button></div><span class="msg" id="nvMsg"></span></div>';
    H.parentNode.insertBefore(w,H.nextSibling);
    var g=$('nvIcons');
    function marcar(){Array.prototype.forEach.call(g.children,function(b){b.className=b.textContent===icSel?'on':'';});}
    iconGrid(g,function(ic){icSel=ic;marcar();});marcar();
    $('nvTipo').onchange=function(){$('nvPar').style.display=this.value==='p'?'':'none';};
    var qk=$('nvQk');
    SUG.forEach(function(s){var b=document.createElement('button');b.type='button';b.className='btn sec';b.style.cssText='padding:4px 10px;font-size:12px';b.textContent=s.icone+' '+s.nome;
      b.onclick=function(){$('nvNome').value=s.nome;$('nvValor').value=s.valor||'';icSel=s.icone;marcar();
        $('nvTipo').value=s.parcTotal?'p':'u';$('nvPar').style.display=s.parcTotal?'':'none';
        $('nvTotal').value=s.parcTotal||'';$('nvPagas').value=s.parcAtual||'';$('nvData').value=s.pagoEm||'';};qk.appendChild(b);});
    $('hmNovoBt').onclick=function(){var f=$('hmNovo');f.style.display=f.style.display==='none'?'':'none';};
    $('nvCancelar').onclick=function(){$('hmNovo').style.display='none';};
    $('nvSalvar').onclick=async function(){
      var m=$('nvMsg'),n=$('nvNome').value.trim(),v=+$('nvValor').value||0;
      if(!n){m.className='msg err';m.textContent='Informe o nome.';return;}
      var o={id:'x'+Date.now(),nome:n.slice(0,30),valor:r2(v),icone:icSel};
      if($('nvTipo').value==='p'){
        var T=Math.round(+$('nvTotal').value||0),P=Math.round(+$('nvPagas').value||0);
        if(T<2){m.className='msg err';m.textContent='Informe o total de parcelas.';return;}
        o.parcTotal=T;o.parcAtual=Math.min(Math.max(P,0),T);
        if($('nvData').value)o.pagoEm=$('nvData').value;
      }
      try{await saveDoc(o);m.className='msg';m.textContent='Pagamento salvo.';
        $('nvNome').value='';$('nvValor').value='';$('nvTotal').value='';$('nvPagas').value='';$('nvData').value='';
        setTimeout(function(){$('hmNovo').style.display='none';m.textContent='';},900);
      }catch(e){m.className='msg err';m.textContent='Não consegui salvar.';}
    };
    $('hmSug').addEventListener('click',async function(e){
      var id=e.target&&e.target.id;
      if(id==='sugNao'){setFlag();$('hmSug').style.display='none';}
      if(id==='sugSim'){
        var f=falta(),k=0;
        for(var i=0;i<f.length;i++){await saveDoc(Object.assign({id:'x'+(Date.now()+i)},f[i]));k++;}
        setFlag();$('hmSug').style.display='none';
      }
    });
  }
  function sugestao(){
    var s=$('hmSug');if(!s)return;
    var f=falta();
    var mostrar=false;
    s.style.display=mostrar?'':'none';
    if(mostrar&&!s._ok){
      s._ok=1;
      s.innerHTML='<b>Adicionar sugestões?</b><div style="margin-top:4px">Cartão de crédito, Cantina, Uber, Água e Energia.</div><div class="bt"><button type="button" class="btn" id="sugSim">Adicionar</button><button type="button" class="btn sec" id="sugNao">Agora não</button></div>';
    }
  }
  function realce(){
    var H=$('hmCats');if(!H)return;
    Array.prototype.forEach.call(H.children,function(ct){
      if(ct._idx===undefined||ct._head)return;
      var e=ex()[ct._idx];if(!e)return;
      var n=ct.querySelector('.n');if(!n)return;
      var em=n.querySelector('.em');
      if(!em){em=document.createElement('b');em.className='em';n.insertBefore(em,n.firstChild);var sv=n.querySelector('svg');if(sv)sv.style.display='none';}
      em.textContent=e.icone||'🏷️';
      if(!ct._ic){
        var ed=ct.querySelector('.ed'),okb=ed&&ed.querySelector(':scope>button');
        if(!ed||!okb)return;
        ct._ic=1;
        var box=document.createElement('div');box.innerHTML='<small style="display:block;margin-top:8px;color:var(--tx2)">Figurinha</small>';
        var g=document.createElement('div');g.className='icg';
        iconGrid(g,function(ic){var e2=ex()[ct._idx];if(e2)saveDoc(Object.assign({},e2,{icone:ic}));});
        box.appendChild(g);
        var del=document.createElement('button');del.type='button';del.className='btn sec';del.textContent='Excluir pagamento';del.style.cssText='margin-top:10px;width:100%';
        del.onclick=function(ev){ev.stopPropagation();var e2=ex()[ct._idx];if(e2&&confirm('Excluir "'+e2.nome+'"?'))delDoc(e2.id);};
        ed.insertBefore(box,okb);ed.insertBefore(del,okb);
      }
    });
  }
  // extratos em PDF
  var _s=window.splitAll;
  window.splitAll=function(all){_s(all);window.extratosPdf=all.filter(function(x){return String(x.id||'').charAt(0)==='f'&&x.pdf;});};
  function mlab(s){var p=String(s||'').split('-');return p.length===2?p[1]+'/'+p[0]:s;}
  function listaPdf(){
    var L=$('pdfLista');if(!L)return;L.innerHTML='';
    (window.extratosPdf||[]).slice().sort(function(a,b){return String(b.mes||'').localeCompare(String(a.mes||''))||String(b.id).localeCompare(String(a.id));}).forEach(function(r){
      var row=document.createElement('div');row.className='item';
      var a=document.createElement('span');a.textContent='📄 '+r.desc+(r.mes?' · '+mlab(r.mes):'');
      var b=document.createElement('button');b.type='button';b.className='btn sec';b.style.cssText='padding:4px 10px;font-size:12px';b.textContent='Abrir';
      b.onclick=function(){
        var d=r.pdf,i=d.indexOf(','),bin=atob(d.slice(i+1)),u=new Uint8Array(bin.length);
        for(var k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);
        window.open(URL.createObjectURL(new Blob([u],{type:'application/pdf'})),'_blank');
      };
      var x=document.createElement('button');x.className='x';x.type='button';x.textContent='✕';x.setAttribute('aria-label','Excluir '+r.desc);x.onclick=function(){delDoc(r.id);};
      row.appendChild(a);row.appendChild(b);row.appendChild(x);L.appendChild(row);
    });
  }
  function montarPdf(){
    if($('cardPdf'))return;var base=$('cardPG');if(!base||!base.parentNode)return;
    var c=document.createElement('div');c.className='card';c.id='cardPdf';
    c.innerHTML='<h2>Extratos em PDF</h2><div class="note" style="margin:0 0 10px">Anexe o extrato do banco ou do cartão em PDF (até cerca de 650 KB).</div>'
     +'<div class="form" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><label>Descrição<input type="text" id="pdfDesc" maxlength="40" placeholder="Ex.: Extrato Nubank"></label>'
     +'<label>Mês<input type="month" id="pdfMes"></label><label>Arquivo PDF<input type="file" id="pdfArq" accept="application/pdf,.pdf"></label></div>'
     +'<button class="btn" id="btPdf" type="button" style="margin-top:8px">Salvar extrato</button><span class="msg" id="pdfMsg"></span><div id="pdfLista" style="margin-top:12px"></div>';
    base.parentNode.insertBefore(c,base.nextSibling);
    var d=new Date();$('pdfMes').value=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2);
    $('btPdf').onclick=function(){
      var m=$('pdfMsg'),f=$('pdfArq').files&&$('pdfArq').files[0],desc=$('pdfDesc').value.trim();
      if(!desc||!f){m.className='msg err';m.textContent='Informe a descrição e escolha o PDF.';return;}
      if(!/pdf/i.test(f.type)&&!/\.pdf$/i.test(f.name)){m.className='msg err';m.textContent='O arquivo precisa ser PDF.';return;}
      var fr=new FileReader();
      fr.onerror=function(){m.className='msg err';m.textContent='Não consegui ler o arquivo.';};
      fr.onload=async function(){
        var data=String(fr.result);
        if(data.length>900000){m.className='msg err';m.textContent='PDF grande demais (máximo cerca de 650 KB). Comprima o arquivo e tente de novo.';return;}
        try{await saveDoc({id:'f'+Date.now(),desc:desc.slice(0,40),mes:$('pdfMes').value,nome:f.name.slice(0,60),pdf:data});
          m.className='msg';m.textContent='Extrato salvo.';$('pdfDesc').value='';$('pdfArq').value='';
        }catch(e){m.className='msg err';m.textContent='Não consegui salvar. Tente de novo.';}
      };
      fr.readAsDataURL(f);
    };
    listaPdf();
  }
  var _rt=window.renderTudo;
  window.renderTudo=function(){_rt();try{listaPdf();}catch(e){}};
  try{window.renderTudo();}catch(e){}
  function ciclo2(){try{montarNovo();sugestao();realce();montarPdf();}catch(e){}}
  setInterval(ciclo2,900);setTimeout(ciclo2,1600);
})();
(function(){
  function $(i){return document.getElementById(i);}
  var M=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  var ano=new Date().getFullYear();
  function p2(n){return ('0'+n).slice(-2);}
  function atual(){var v=($('gMes')||{}).value;return /^\d{4}-\d{2}$/.test(v)?v:'';}
  function setMes(v){
    var s=$('gMes');if(!s)return;
    if(v&&!Array.prototype.some.call(s.options,function(o){return o.value===v;})){var o=document.createElement('option');o.value=v;o.textContent=v.slice(5)+'/'+v.slice(0,4);s.appendChild(o);}
    s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function montar(){
    var t=$('tab-agenda');if(!t)return;
    var box=$('agMeses');
    if(!box){box=document.createElement('div');box.id='agMeses';box.className='card';t.insertBefore(box,t.firstChild);}
    var cur=atual(),sig=cur+'|'+ano;
    if(box._sig===sig)return;box._sig=sig;
    box.innerHTML='';
    var top=document.createElement('div');top.style.cssText='display:flex;align-items:center;gap:8px;margin-bottom:8px';
    var a=document.createElement('button');a.type='button';a.className='btn sec';a.textContent='‹';a.setAttribute('aria-label','Ano anterior');a.onclick=function(){ano--;box._sig='';montar();};
    var y=document.createElement('b');y.textContent=ano;y.style.flex='1';y.style.textAlign='center';
    var n=document.createElement('button');n.type='button';n.className='btn sec';n.textContent='›';n.setAttribute('aria-label','Próximo ano');n.onclick=function(){ano++;box._sig='';montar();};
    var td=document.createElement('button');td.type='button';td.className='btn sec';td.textContent=cur?'Ver tudo':'Mostrando tudo';td.onclick=function(){setMes('');};
    top.appendChild(a);top.appendChild(y);top.appendChild(n);top.appendChild(td);box.appendChild(top);
    var row=document.createElement('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
    M.forEach(function(nm,i){
      var v=ano+'-'+p2(i+1),b=document.createElement('button');b.type='button';b.textContent=nm;
      b.className=(cur===v)?'btn':'btn sec';b.style.cssText='padding:6px 12px;border-radius:999px';
      b.onclick=function(){setMes(v);};row.appendChild(b);
    });
    box.appendChild(row);
    var nt=document.createElement('div');nt.className='note';nt.style.marginTop='8px';
    nt.textContent=cur?'Mostrando os pagamentos de '+cur.slice(5)+'/'+cur.slice(0,4)+'.':'Mostrando os próximos pagamentos. Escolha um mês para filtrar.';
    box.appendChild(nt);
  }
  setInterval(function(){try{montar();}catch(e){}},700);
})();
(function(){
  function $(i){return document.getElementById(i);}
  var css=document.createElement('style');
  css.textContent='#hmRend{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:12px 14px;margin-bottom:10px}#hmRend h3{margin:0 0 6px;font-size:14px}'+
    '#hmRend label{display:block;font-size:12px;color:var(--tx2);margin-top:8px}#hmRend input,#hmRend select{width:100%;box-sizing:border-box}'+
    '#hmRend .it{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;margin:4px 0}#hmRend .it b{color:var(--pos)}';
  document.head.appendChild(css);
  function mes(){var g=$('gMes');return (g&&g.value)||(window.hojeMes?hojeMes():'');}
  function lab(m){return window.mesLabel?mesLabel(m):m;}
  function montar(){
    var M=$('hmMet');if(!M||$('hmRend'))return;
    var b=document.createElement('div');b.id='hmRend';
    b.innerHTML='<h3>Rendas</h3><div id="rdRes" class="note"></div><div id="rdLista"></div><button type="button" class="btn" id="rdBt" style="width:100%;margin-top:8px">+ Renda temporária</button>'
     +'<div id="rdForm" style="display:none"><label>Descrição<input type="text" id="rdDesc" maxlength="40" placeholder="Ex.: Freela, Férias"></label>'
     +'<label>Valor (R$)<input type="number" id="rdValor" min="0" step="10"></label>'
     +'<label>Tipo<select id="rdTipo"><option value="t">Temporária (de / até)</option><option value="u">Só uma vez</option><option value="m">Todo mês (sem fim)</option></select></label>'
     +'<label>Mês de início<input type="month" id="rdDe"></label><label id="rdAteL">Até o mês<input type="month" id="rdAte"></label>'
     +'<div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="btn" id="rdSalvar">Salvar</button><button type="button" class="btn sec" id="rdCancelar">Cancelar</button></div><span class="msg" id="rdMsg"></span></div>';
    M.parentNode.insertBefore(b,M.nextSibling);
    $('rdDe').value=window.hojeMes?hojeMes():'';
    $('rdTipo').onchange=function(){$('rdAteL').style.display=this.value==='t'?'':'none';};
    $('rdBt').onclick=function(){var f=$('rdForm');f.style.display=f.style.display==='none'?'':'none';};
    $('rdCancelar').onclick=function(){$('rdForm').style.display='none';};
    $('rdSalvar').onclick=async function(){
      var m=$('rdMsg'),d=$('rdDesc').value.trim(),v=+$('rdValor').value,tp=$('rdTipo').value,de=$('rdDe').value,ate=tp==='t'?$('rdAte').value:'';
      if(!d||!(v>0)||!de){m.className='msg err';m.textContent='Informe descrição, valor e mês de início.';return;}
      if(tp==='t'&&(!ate||ate<de)){m.className='msg err';m.textContent='Informe o mês final (igual ou depois do início).';return;}
      try{await saveDoc({id:'r'+Date.now(),desc:d.slice(0,40),valor:r2(v),rec:tp,mes:de,ate:ate});
        m.className='msg';m.textContent='Renda salva.';$('rdDesc').value='';$('rdValor').value='';$('rdAte').value='';
        setTimeout(function(){$('rdForm').style.display='none';m.textContent='';},900);
      }catch(e){m.className='msg err';m.textContent='Não consegui salvar.';}
    };
  }
  function lista(){
    var L=$('rdLista');if(!L)return;
    var m=mes(),a=window.receitasAtivas?receitasAtivas(m):[],t=0;
    a.forEach(function(r){t+=+r.valor||0;});
    var fx=+($('renda')||{}).value||0;
    var res='Em '+lab(m)+': renda fixa '+brl2(fx)+' + extras '+brl2(t)+'.';
    if($('rdRes').textContent!==res)$('rdRes').textContent=res;
    var sig=JSON.stringify([m,a.map(function(r){return [r.id,r.valor,r.desc,r.ate];})]);
    if(L._sig===sig)return;L._sig=sig;L.innerHTML='';
    a.forEach(function(r){
      var row=document.createElement('div');row.className='it';
      var s=document.createElement('span');s.textContent=r.desc+(r.rec==='t'?' · até '+lab(r.ate):(r.rec==='m'?' · todo mês':' · só este mês'));
      var v=document.createElement('b');v.textContent='+ '+brl2(r.valor);
      var x=document.createElement('button');x.className='x';x.type='button';x.textContent='✕';x.setAttribute('aria-label','Excluir '+r.desc);x.onclick=function(){delDoc(r.id);};
      row.appendChild(s);row.appendChild(v);row.appendChild(x);L.appendChild(row);
    });
  }
  setInterval(function(){try{montar();lista();}catch(e){}},900);
})();
(function(){
  function $(i){return document.getElementById(i);}
  function brl0(n){return 'R$ '+Math.round(n).toLocaleString('pt-BR');}
  var COR=['#2f6bff','#00d4ff','#7c5cff','#18c29c','#f5a524','#ff6b6b','#9ad1ff','#c084fc','#34d399','#fb923c'];
  var MN=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  var css=document.createElement('style');
  css.textContent='#hmDash2 .dc{background:var(--card);border:1px solid var(--bd);border-radius:16px;padding:12px 14px;margin-bottom:10px}'+
    '#hmDash2 h3{margin:0 0 8px;font-size:14px}#hmDash2 .cv{position:relative;height:250px}'+
    '#hmDash2 .tg{display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap}#hmDash2 .tg button{padding:4px 12px;border-radius:999px;font-size:12px}'+
    '#hmDash2 .inf{font-size:13px;margin-top:8px;color:var(--tx2);min-height:18px}#hmRend .fx{display:block}';
  document.head.appendChild(css);
  var tipo='doughnut',alc=12,sel=-1,pie=null,bar=null,lin=null,lab=[],dat=[],sigs={};
  function mes(){var g=$('gMes');return (g&&g.value)||(window.hojeMes?hojeMes():'');}
  function addm(s,k){var p=String(s).split('-'),d=new Date(+p[0],+p[1]-1+k,1);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2);}
  function ml(s){var p=String(s).split('-');return MN[+p[1]-1]+'/'+p[0].slice(2);}
  function setMes(v){
    var s=$('gMes');if(!s)return;
    if(v&&!Array.prototype.some.call(s.options,function(o){return o.value===v;})){var o=document.createElement('option');o.value=v;o.textContent=v.slice(5)+'/'+v.slice(0,4);s.appendChild(o);}
    s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function tx(){return getComputedStyle(document.body).getPropertyValue('--tx2').trim()||'#8fa6c9';}
  function grid(){return 'rgba(128,150,190,.18)';}
  function dados(){
    var H=$('hmCats'),l=[],d=[],tot=0;
    if(H)Array.prototype.forEach.call(H.children,function(ct){
      if(!ct._num||ct._head)return;
      var v=+ct._num.value||0;tot+=v;
      var s=ct.querySelector('.n span');
      if(v>0){l.push(s?s.textContent:'Gasto');d.push(v);}
    });
    return {l:l,d:d,tot:tot};
  }
  function info(){
    var e=$('iaSel');if(!e)return;
    var t=dat.reduce(function(s,v){return s+v;},0);
    e.textContent=(sel>=0&&dat[sel]!=null)?lab[sel]+': '+brl0(dat[sel])+' · '+Math.round(dat[sel]/t*100)+'% dos gastos':'Toque numa fatia ou barra para ver os detalhes.';
  }
  var centro={id:'ctr',afterDraw:function(ch){
    if(ch.config.type!=='doughnut')return;
    var a=ch.chartArea,c=ch.ctx,x=(a.left+a.right)/2,y=(a.top+a.bottom)/2,d=ch.data.datasets[0].data,t=d.reduce(function(s,v){return s+v;},0);
    c.save();c.textAlign='center';c.fillStyle=getComputedStyle(document.body).color||'#fff';c.font='700 16px system-ui,sans-serif';
    c.fillText(sel>=0&&d[sel]!=null?brl0(d[sel]):brl0(t),x,y+2);
    c.font='11px system-ui,sans-serif';c.fillStyle=tx();c.fillText(sel>=0&&lab[sel]?lab[sel]:'Total de gastos',x,y+20);c.restore();
  }};
  function criarPie(){
    if(pie){pie.destroy();pie=null;}
    var cv=$('iaPie');if(!cv)return;
    var d=tipo==='doughnut';
    pie=new Chart(cv,{type:d?'doughnut':'bar',plugins:[centro],
      data:{labels:lab.slice(),datasets:[{data:dat.slice(),backgroundColor:lab.map(function(x,i){return COR[i%COR.length];}),borderWidth:0,borderRadius:d?0:6,offset:function(c){return c.dataIndex===sel?14:0;}}]},
      options:{responsive:true,maintainAspectRatio:false,cutout:'62%',indexAxis:d?'x':'y',
        animation:{duration:500},
        onClick:function(ev,els){sel=els.length?(sel===els[0].index?-1:els[0].index):-1;info();pie.update();},
        plugins:{legend:{display:d,position:'bottom',labels:{color:tx(),boxWidth:12,font:{size:11}}},tooltip:{callbacks:{label:function(c){var v=d?c.parsed:c.parsed.x,t=dat.reduce(function(s,q){return s+q;},0);return c.label+': '+brl0(v)+' ('+Math.round(v/t*100)+'%)';}}}},
        scales:d?{}:{x:{ticks:{color:tx(),callback:function(v){return brl0(v);}},grid:{color:grid()}},y:{ticks:{color:tx()},grid:{display:false}}}}});
  }
  function criarBar(){
    var cv=$('iaBar');if(!cv)return;
    bar=new Chart(cv,{type:'bar',data:{labels:[],datasets:[{label:'Renda',data:[],backgroundColor:'#18c29c',borderRadius:5},{label:'Gastos',data:[],backgroundColor:'#ff6b6b',borderRadius:5}]},
      options:{responsive:true,maintainAspectRatio:false,animation:{duration:500},interaction:{mode:'index',intersect:false},
        onClick:function(ev,els){if(els.length){setMes(addm(mes(),els[0].index));}},
        plugins:{legend:{labels:{color:tx(),boxWidth:12,font:{size:11}}},tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+brl0(c.parsed.y);},afterBody:function(it){var r=bar.data.datasets[0].data[it[0].dataIndex],g=bar.data.datasets[1].data[it[0].dataIndex];return 'Sobra: '+brl0(r-g);}}}},
        scales:{x:{ticks:{color:tx(),maxRotation:0,autoSkip:true},grid:{display:false}},y:{ticks:{color:tx(),callback:function(v){return brl0(v);}},grid:{color:grid()}}}}});
  }
  function criarLin(){
    var cv=$('iaLin');if(!cv)return;
    lin=new Chart(cv,{type:'line',data:{labels:[],datasets:[{label:'Acumulado',data:[],borderColor:'#2f6bff',backgroundColor:'rgba(47,107,255,.18)',fill:true,pointRadius:0,pointHoverRadius:6,tension:.25},{label:'Meta',data:[],borderColor:'#f5a524',borderDash:[6,5],pointRadius:0,fill:false}]},
      options:{responsive:true,maintainAspectRatio:false,animation:{duration:500},interaction:{mode:'index',intersect:false},
        plugins:{legend:{labels:{color:tx(),boxWidth:12,font:{size:11}}},tooltip:{callbacks:{label:function(c){return c.dataset.label+': '+brl0(c.parsed.y);}}}},
        scales:{x:{ticks:{color:tx(),maxTicksLimit:7,maxRotation:0},grid:{display:false}},y:{ticks:{color:tx(),callback:function(v){return brl0(v);}},grid:{color:grid()}}}}});
  }
  function montar(){
    var ref=$('hmDash');if(!ref||!window.Chart||$('hmDash2'))return;
    var b=document.createElement('div');b.id='hmDash2';
    b.innerHTML='<div class="dc"><h3>Para onde vai o dinheiro</h3><div class="tg" id="iaTipo"><button type="button" class="btn" data-t="doughnut">Rosca</button><button type="button" class="btn sec" data-t="bar">Barras</button></div><div class="cv"><canvas id="iaPie"></canvas></div><div class="inf" id="iaSel"></div></div>'
     +'<div class="dc"><h3>Renda x gastos (toque num mês para abrir)</h3><div class="cv"><canvas id="iaBar"></canvas></div></div>'
     +'<div class="dc"><h3>Dinheiro acumulado</h3><div class="tg" id="iaAlc"><button type="button" class="btn sec" data-a="6">6 meses</button><button type="button" class="btn" data-a="12">12 meses</button><button type="button" class="btn sec" data-a="24">24 meses</button><button type="button" class="btn sec" data-a="36">36 meses</button></div><div class="cv"><canvas id="iaLin"></canvas></div></div>';
    ref.parentNode.insertBefore(b,ref);
    $('iaTipo').onclick=function(e){var t=e.target&&e.target.getAttribute('data-t');if(!t)return;tipo=t;sel=-1;
      Array.prototype.forEach.call(this.children,function(x){x.className=x.getAttribute('data-t')===tipo?'btn':'btn sec';});criarPie();info();};
    $('iaAlc').onclick=function(e){var a=e.target&&e.target.getAttribute('data-a');if(!a)return;alc=+a;sigs.lin='';
      Array.prototype.forEach.call(this.children,function(x){x.className=+x.getAttribute('data-a')===alc?'btn':'btn sec';});};
    criarPie();criarBar();criarLin();info();
  }
  function atualizar(){
    var D=dados(),m=mes();
    var fx=+($('renda')||{}).value||0,taxa=(+($('taxa')||{}).value||0)/100,meta=+($('meta')||{}).value||0;
    var s1=JSON.stringify([D.l,D.d]);
    if(pie&&s1!==sigs.pie){sigs.pie=s1;lab=D.l;dat=D.d;if(sel>=dat.length)sel=-1;pie.data.labels=lab.slice();pie.data.datasets[0].data=dat.slice();pie.data.datasets[0].backgroundColor=lab.map(function(x,i){return COR[i%COR.length];});pie.update();info();}
    var s2=JSON.stringify([m,fx,D.tot,(window.receitas||[]).map(function(r){return [r.id,r.valor,r.mes,r.ate,r.rec];})]);
    if(bar&&s2!==sigs.bar){sigs.bar=s2;var L=[],R=[],G=[];
      for(var k=0;k<12;k++){var mm=addm(m,k);L.push(ml(mm));R.push(fx+(window.extraRendaEm?extraRendaEm(mm):0));G.push(D.tot);}
      bar.data.labels=L;bar.data.datasets[0].data=R;bar.data.datasets[1].data=G;bar.update();}
    var s3=JSON.stringify([m,fx,D.tot,taxa,meta,alc,(window.receitas||[]).map(function(r){return [r.id,r.valor,r.mes,r.ate,r.rec];})]);
    if(lin&&s3!==sigs.lin){sigs.lin=s3;var L2=[],Y=[],M2=[],sd=0;
      for(var k2=0;k2<=alc;k2++){var m2=addm(m,k2);L2.push(ml(m2));Y.push(Math.round(sd));M2.push(meta>0?meta:null);
        var inc=fx+(window.extraRendaEm?extraRendaEm(m2):0);sd=sd*(1+taxa)+Math.max(inc-D.tot,0);}
      lin.data.labels=L2;lin.data.datasets[0].data=Y;lin.data.datasets[1].data=M2;lin.data.datasets[1].hidden=!(meta>0);lin.update();}
  }
  function fixo(){
    var R=$('hmRend');if(!R||$('rdFixa'))return;var res=$('rdRes');if(!res)return;
    var w=document.createElement('div');w.className='fx';
    w.innerHTML='<label style="font-size:12px;color:var(--tx2)">Renda fixa mensal (R$)<input type="number" id="rdFixa" min="0" step="10" style="width:100%;box-sizing:border-box"></label>';
    R.insertBefore(w,res);
    $('rdFixa').addEventListener('input',function(){var r=$('renda');if(!r)return;r.value=this.value;r.dispatchEvent(new Event('input',{bubbles:true}));});
  }
  function esconder(){
    ['dcPizza','dcLinha'].forEach(function(i){var c=$(i),p=c&&c.closest('.dc');if(p)p.style.display='none';});
    var f=$('rdFixa'),r=$('renda');if(f&&r&&document.activeElement!==f&&f.value!==r.value)f.value=r.value;
  }
  setInterval(function(){try{montar();fixo();esconder();atualizar();}catch(e){}},900);
})();
(function(){
  var feito=false;
  var _s=window.splitAll;
  window.splitAll=function(all){
    _s(all);
    if(feito||window.DEMO)return;
    feito=true;
    if(all&&all.length===0)setTimeout(zerar,0);
  };
  function zerar(){
    function $(i){return document.getElementById(i);}
    try{
      ['renda','meta'].forEach(function(i){if($(i))$(i).value=0;});
      if(window.CATN)CATN.forEach(function(c,i){var e=$('v'+i);if(e)e.value=0;});
      if(window.calc)calc();
    }catch(e){}
  }
})();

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

/* g360 3.3: carrega o módulo profissional com a versão no endereço (evita arquivo antigo no cache) */
(function(){
  function carregar(v){var s=document.createElement('script');s.src='g360-pro.js'+(v?'?v='+encodeURIComponent(v):'');s.async=true;document.body.appendChild(s);}
  fetch('versao.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){carregar(j&&j.versao);}).catch(function(){carregar('');});
})();
