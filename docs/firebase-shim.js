/* Ponte entre o app e o Firebase: Login Google, Firestore, download e leitura por IA (opcional). */
(function(){
  var V='11.10.0',B='https://www.gstatic.com/firebasejs/'+V+'/';
  var cfg=window.G360_FIREBASE||{};
  var ok=cfg.apiKey&&cfg.apiKey!=='COLE_AQUI';
  var mods=null;
  function migrar(M,u){
    var k='g360_mig_'+u.uid;
    try{if(localStorage.getItem(k))return;}catch(e){return;}
    var jobs=[['dividas','dv','criador'],['pagamentos','pg','quem']];
    Promise.all(jobs.map(function(j){
      return M.F.getDocs(M.F.query(M.F.collection(M.fs,j[0]),M.F.where(j[2],'==',u.uid))).then(function(sn){
        var p=[];sn.forEach(function(d){p.push(M.F.setDoc(M.F.doc(M.fs,j[1],u.uid,'items',d.id),d.data()));});
        return Promise.all(p);
      });
    })).then(function(){try{localStorage.setItem(k,'1');}catch(e){}}).catch(function(){});
  }
  window.g360LimparLocal=function(){
    try{['g360_all','g360_gastos','g360_div','g360_pag','g360_avisos','g360_nome'].forEach(function(k){localStorage.removeItem(k);});}catch(e){}
  };
  function load(){
    if(!ok)return Promise.resolve(null);
    if(mods)return mods;
    mods=Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]).then(function(m){
      var app=m[0].initializeApp(cfg),auth=m[1].getAuth(app),fs=m[2].getFirestore(app);
      var pronto=new Promise(function(res){var off=m[1].onAuthStateChanged(auth,function(u){off();res(u);});});
      var R={app:app,A:m[1],F:m[2],auth:auth,fs:fs,pronto:pronto};
      pronto.then(function(u){if(u)migrar(R,u);});
      return R;
    });
    return mods;
  }
  var user={id:async function(){var M=await load();if(!M)throw new Error('sem firebase');var u=await M.pronto;if(!u)throw new Error('sem login');return u.uid;}};
  var RM={dividas:'dv',pagamentos:'pg'};
  function segsFor(M,path){var s=path.split('/');if(s.length===1&&RM[s[0]]){var u=M.auth.currentUser;return [RM[s[0]],u?u.uid:'_sem_login','items'];}return s;}
  var db={collection:function(path){
    async function S(){var M=await load();await M.pronto;return {M:M,s:segsFor(M,path)};}
    return {
      doc:function(id){return {
        set:async function(o){var r=await S();return r.M.F.setDoc(r.M.F.doc.apply(null,[r.M.fs].concat(r.s,[id])),o);},
        delete:async function(){var r=await S();return r.M.F.deleteDoc(r.M.F.doc.apply(null,[r.M.fs].concat(r.s,[id])));}
      };},
      onSnapshot:function(cb,eb){S().then(function(r){r.M.F.onSnapshot(r.M.F.collection.apply(null,[r.M.fs].concat(r.s)),cb,eb);},eb);}
    };
  }};
  var downloads={save:async function(o){
    var a=document.createElement('a'),u=URL.createObjectURL(o.data);a.href=u;a.download=o.filename;document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(u);a.remove();},1000);
  }};
  function b64(blob){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1]);};r.onerror=rej;r.readAsDataURL(blob);});}
  var sample=null;
  if(window.G360_AI&&ok){
    sample=async function(prompt,opt){
      var M=await load();
      var ai=await import(B+'firebase-ai.js');
      var model=ai.getGenerativeModel(ai.getAI(M.app,{backend:new ai.GoogleAIBackend()}),{model:'gemini-2.5-flash'});
      var parts=[{text:prompt}];
      for(var i=0;i<((opt&&opt.images)||[]).length;i++){var bl=opt.images[i];parts.push({inlineData:{mimeType:bl.type||'image/jpeg',data:await b64(bl)}});}
      var r=await model.generateContent(parts);
      return {text:r.response.text()};
    };
    sample.limits=async function(){return {images:true};};
  }
  window.claude={use:async function(n){
    if(n==='db')return (await load())?db:null;
    if(n==='user')return (await load())?user:null;
    if(n==='downloads')return downloads;
    if(n==='sample')return sample;
    return null;
  }};
  document.addEventListener('DOMContentLoaded',function(){
    var q=document.getElementById('qrLink');if(q&&!q.value)q.value=location.origin+location.pathname;
    var bar=document.createElement('div');
    bar.style.cssText='display:flex;gap:10px;align-items:center;justify-content:flex-end;padding:8px 14px;font:13px system-ui,sans-serif;color:var(--tx,#222);flex-wrap:wrap';
    var t=document.createElement('span'),b=document.createElement('button');
    b.style.cssText='font:inherit;padding:6px 12px;border-radius:8px;border:1px solid var(--bd,#999);background:var(--neu,#eee);color:inherit;cursor:pointer';
    bar.appendChild(t);bar.appendChild(b);document.body.insertBefore(bar,document.body.firstChild);
    if(!ok){t.textContent='Modo local: configure o Firebase em firebase-config.js para entrar com Google.';b.style.display='none';return;}
    load().then(function(M){
      M.A.onAuthStateChanged(M.auth,function(u){
        if(u){t.textContent='Conectado: '+(u.displayName||u.email);b.textContent='Sair';b.onclick=function(){M.A.signOut(M.auth).then(function(){window.g360LimparLocal();location.reload();});};}
        else{t.textContent='Seus dados estão só neste navegador.';b.textContent='Entrar com Google';b.onclick=function(){M.A.signInWithPopup(M.auth,new M.A.GoogleAuthProvider()).then(function(){location.reload();}).catch(function(){t.textContent='Não foi possível entrar. Tente de novo.';});};}
      });
    });
  });
})();
