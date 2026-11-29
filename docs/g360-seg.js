/* Gestão 360 - Segurança v1.0
   1) Tela de entrada obrigatória (e-mail + senha, primeiro acesso com cadastro, Google).
   2) Dados locais do aparelho separados por usuário (nunca aparecem para outra conta).
   3) Bloqueio por digital/rosto do aparelho (WebAuthn) opcional, com tela de desbloqueio. */
(function () {
  var KEYS = ['g360_all', 'g360_gastos', 'g360_div', 'g360_pag', 'g360_avisos', 'g360_nome'];
  var BLOCK = ['g360_all', 'g360_gastos', 'g360_div', 'g360_pag'];
  var B = 'https://www.gstatic.com/firebasejs/11.10.0/';
  var ST = { au: null, auth: null, user: null };
  function L(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function Sv(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function Rm(k) { try { localStorage.removeItem(k); } catch (e) {} }

  /* Enquanto a tela de entrada/bloqueio estiver aberta, nada novo é gravado nos dados locais. */
  window.__g360Gate = true;
  try {
    var _set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (window.__g360Gate && this === window.localStorage && BLOCK.indexOf(k) >= 0) return;
      return _set.apply(this, arguments);
    };
  } catch (e) {}

  function el(t, css, txt) { var e = document.createElement(t); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
  var IN = 'font:inherit;padding:12px;border-radius:10px;border:1px solid #17305e;background:#0a1a3a;color:#e8f1ff;width:100%;box-sizing:border-box';
  var BT = 'font:600 15px system-ui,sans-serif;padding:12px;border-radius:10px;border:0;background:linear-gradient(135deg,#2f7bff,#00d4ff);color:#031024;cursor:pointer;width:100%';
  var BS = 'font:600 14px system-ui,sans-serif;padding:11px;border-radius:10px;border:1px solid #17305e;background:transparent;color:#cfe0ff;cursor:pointer;width:100%';
  var LK = 'font:600 13px system-ui,sans-serif;padding:6px;border:0;background:none;color:#00d4ff;cursor:pointer';

  var ov = el('div', 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;background:#050b1a;color:#e8f1ff;display:flex;align-items:flex-start;justify-content:center;padding:24px 16px;font:15px system-ui,sans-serif;overflow:auto');
  ov.id = 'g360Gate';
  ov.appendChild(el('div', 'margin-top:30vh;font:600 16px system-ui', 'Carregando…'));
  document.documentElement.appendChild(ov);

  function card() {
    ov.innerHTML = '';
    var c = el('div', 'width:100%;max-width:380px;margin-top:6vh;background:#0b1630;border:1px solid #17305e;border-radius:18px;padding:22px;display:flex;flex-direction:column;gap:10px;box-shadow:0 8px 30px rgba(0,0,0,.4)');
    var logo = el('div', 'width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#2f7bff,#00d4ff);display:grid;place-items:center;margin:0 auto 4px;font:800 22px system-ui;color:#031024', '360');
    c.appendChild(logo); ov.appendChild(c); return c;
  }
  function msgBox(c) { var m = el('div', 'min-height:18px;font-size:13px;text-align:center;color:#ff7aa8'); c.appendChild(m); return function (t, ok) { m.style.color = ok ? '#2effb0' : '#ff7aa8'; m.textContent = t || ''; }; }
  function erro(e) {
    var c = (e && e.code) || '';
    if (c === 'auth/invalid-credential' || c === 'auth/wrong-password' || c === 'auth/user-not-found') return 'E-mail ou senha incorretos.';
    if (c === 'auth/email-already-in-use') return 'Este e-mail já tem conta. Use "Entrar".';
    if (c === 'auth/weak-password') return 'Senha fraca. Use pelo menos 6 caracteres.';
    if (c === 'auth/invalid-email') return 'E-mail inválido.';
    if (c === 'auth/missing-password') return 'Digite a senha.';
    if (c === 'auth/too-many-requests') return 'Muitas tentativas. Aguarde um pouco e tente de novo.';
    if (c === 'auth/operation-not-allowed') return 'Esse tipo de login não está ativado.';
    if (c === 'auth/network-request-failed') return 'Sem conexão. Verifique a internet.';
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return '';
    return 'Não foi possível concluir. Tente de novo.';
  }

  function guardar(suf) {
    var st = {}, any = false;
    KEYS.forEach(function (k) { var v = L(k); if (v != null) { st[k] = v; any = true; } });
    if (any) { var sk = 'g360_stash_' + (suf || 'convidado'); try { _set.call(localStorage, sk, JSON.stringify(st)); } catch (e) { try { Sv(sk, JSON.stringify(st)); } catch (e2) {} } }
    KEYS.forEach(Rm);
  }
  function sair() {
    var p = ST.auth ? ST.au.signOut(ST.auth) : Promise.resolve();
    p.then(function () { try { if (window.g360LimparLocal) window.g360LimparLocal(); } catch (e) {} try { Rm('g360_owner'); sessionStorage.removeItem('g360_rl'); } catch (e) {} location.reload(); });
  }
  function liberar() { window.__g360Gate = false; if (ov.parentNode) ov.parentNode.removeChild(ov); ativarCartao(); vigiar(); }

  /* ---------- Tela de entrada / primeiro acesso ---------- */
  function telaLogin(modo) {
    var c = card();
    var criar = modo === 'criar';
    c.appendChild(el('div', 'font:700 20px system-ui;text-align:center', criar ? 'Primeiro acesso' : 'Entrar na Gestão 360'));
    c.appendChild(el('div', 'font-size:13px;color:#8fa6c9;text-align:center;margin-bottom:4px', criar ? 'Cadastre seu e-mail e uma senha. Seus dados ficam só na sua conta.' : 'Cada conta vê somente os próprios dados.'));
    var em = el('input', IN); em.type = 'email'; em.placeholder = 'Seu e-mail'; em.autocomplete = 'email'; em.setAttribute('autocapitalize', 'off');
    var pw = el('input', IN); pw.type = 'password'; pw.placeholder = 'Senha (mín. 6 caracteres)'; pw.autocomplete = criar ? 'new-password' : 'current-password';
    c.appendChild(em); c.appendChild(pw);
    var pw2 = null;
    if (criar) { pw2 = el('input', IN); pw2.type = 'password'; pw2.placeholder = 'Repita a senha'; pw2.autocomplete = 'new-password'; c.appendChild(pw2); }
    var say = msgBox(c);
    var go = el('button', BT, criar ? 'Criar conta' : 'Entrar'); go.type = 'button'; c.appendChild(go);
    function fim() { try { sessionStorage.removeItem('g360_rl'); } catch (e) {} location.reload(); }
    function busy(b) { go.disabled = b; go.style.opacity = b ? '.6' : '1'; }
    go.onclick = function () {
      say(''); var e1 = em.value.trim();
      if (!e1) { say('Digite o e-mail.'); return; }
      if (!pw.value) { say('Digite a senha.'); return; }
      if (criar) {
        if (pw.value.length < 6) { say('Senha fraca. Use pelo menos 6 caracteres.'); return; }
        if (pw.value !== pw2.value) { say('As senhas não são iguais.'); return; }
        busy(true);
        ST.au.createUserWithEmailAndPassword(ST.auth, e1, pw.value).then(function (r) {
          try { ST.au.sendEmailVerification(r.user).catch(function () {}); } catch (e) {}
          fim();
        }).catch(function (e) { busy(false); say(erro(e)); });
      } else {
        busy(true);
        ST.au.signInWithEmailAndPassword(ST.auth, e1, pw.value).then(fim).catch(function (e) { busy(false); say(erro(e)); });
      }
    };
    [em, pw, pw2].forEach(function (i) { if (i) i.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') go.click(); }); });
    var gg = el('button', BS, 'Entrar com Google'); gg.type = 'button';
    gg.onclick = function () {
      say('');
      ST.au.signInWithPopup(ST.auth, new ST.au.GoogleAuthProvider()).then(fim).catch(function (e) {
        var c0 = (e && e.code) || '';
        if (/popup-blocked|operation-not-supported/.test(c0)) { ST.au.signInWithRedirect(ST.auth, new ST.au.GoogleAuthProvider()); return; }
        say(erro(e));
      });
    };
    c.appendChild(gg);
    if (!criar) {
      var es = el('button', LK, 'Esqueci a senha'); es.type = 'button';
      es.onclick = function () {
        if (!em.value.trim()) { say('Digite seu e-mail acima.'); return; }
        ST.au.sendPasswordResetEmail(ST.auth, em.value.trim()).then(function () { say('Enviamos o link para redefinir a senha. Confira seu e-mail.', true); }).catch(function (e) { say(erro(e)); });
      };
      c.appendChild(es);
    }
    var tr = el('button', LK, criar ? 'Já tenho conta. Entrar' : 'Primeiro acesso? Criar conta'); tr.type = 'button';
    tr.onclick = function () { telaLogin(criar ? 'entrar' : 'criar'); };
    c.appendChild(tr);
  }

  /* ---------- Digital / rosto do aparelho (WebAuthn) ---------- */
  function b64(buf) { var s = '', a = new Uint8Array(buf); for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function lerBio() { try { var o = JSON.parse(L('g360_bio') || 'null'); return o && ST.user && o.uid === ST.user.uid && o.id ? o : null; } catch (e) { return null; } }
  function bioOk() { return !!(window.PublicKeyCredential && navigator.credentials && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable); }
  function bioDisp() { return bioOk() ? PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(function () { return false; }) : Promise.resolve(false); }
  function bioCriar() {
    var u = ST.user, nome = u.email || u.uid;
    return navigator.credentials.create({ publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: 'Gestão 360', id: location.hostname },
      user: { id: new TextEncoder().encode(u.uid).slice(0, 64), name: nome, displayName: nome },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
      timeout: 60000, attestation: 'none' } }).then(function (cr) {
      if (!cr) throw new Error('cancelado');
      Sv('g360_bio', JSON.stringify({ uid: u.uid, id: b64(cr.rawId) }));
    });
  }
  function bioPedir() {
    var o = lerBio(); if (!o) return Promise.reject(new Error('sem bio'));
    return navigator.credentials.get({ publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)), rpId: location.hostname,
      allowCredentials: [{ type: 'public-key', id: unb64(o.id), transports: ['internal'] }],
      userVerification: 'required', timeout: 60000 } }).then(function (a) {
      if (!a) throw new Error('cancelado');
      var d = new Uint8Array(a.response.authenticatorData);
      if (!(d[32] & 0x04)) throw new Error('sem verificação');
      return true;
    });
  }
  function telaBloqueio() {
    window.__g360Gate = true;
    document.documentElement.appendChild(ov);
    var c = card();
    c.appendChild(el('div', 'font:700 20px system-ui;text-align:center', 'Gestão 360 bloqueado'));
    c.appendChild(el('div', 'font-size:13px;color:#8fa6c9;text-align:center', 'Use a digital ou o rosto deste aparelho para abrir.'));
    var say = msgBox(c);
    var b = el('button', BT, 'Desbloquear com digital ou rosto'); b.type = 'button';
    b.onclick = function () {
      say('');
      bioPedir().then(function () { liberar(); }).catch(function () { say('Não foi possível confirmar. Tente de novo.'); });
    };
    c.appendChild(b);
    var o = el('button', LK, 'Entrar com outra conta'); o.type = 'button'; o.onclick = sair; c.appendChild(o);
  }
  var tHide = 0, vig = false;
  function vigiar() {
    if (vig) return; vig = true;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { tHide = Date.now(); return; }
      if (tHide && Date.now() - tHide > 30000 && lerBio() && !document.getElementById('g360Gate')) telaBloqueio();
      tHide = 0;
    });
  }
  function ativarCartao() {
    var n = 0, t = setInterval(function () {
      n++; var cfg = document.getElementById('tab-config');
      if (!cfg || document.getElementById('g360Bio')) { if (n > 60) clearInterval(t); if (cfg) clearInterval(t); return; }
      clearInterval(t);
      var cd = el('div', null); cd.className = 'card'; cd.id = 'g360Bio';
      cd.appendChild(el('h2', null, 'Proteção do aparelho'));
      var nt = el('div', 'font-size:13px;margin-bottom:10px;color:var(--tx2,#8fa6c9)'); nt.className = 'note'; cd.appendChild(nt);
      var m = el('div', 'font-size:13px;margin-top:8px'); var bt = el('button', null, ''); bt.className = 'btn'; bt.type = 'button';
      cd.appendChild(bt); cd.appendChild(m);
      function pinta() {
        bioDisp().then(function (ok) {
          if (!ok) { nt.textContent = 'Este aparelho ou navegador não oferece digital/rosto. Use uma senha forte.'; bt.style.display = 'none'; return; }
          var on = !!lerBio();
          nt.textContent = on ? 'Ativada: ao reabrir o app depois de alguns instantes, ele pede digital ou rosto.' : 'Ative para pedir digital ou rosto do aparelho ao abrir o app.';
          bt.textContent = on ? 'Desativar digital/rosto' : 'Ativar digital/rosto'; bt.style.display = '';
        });
      }
      bt.onclick = function () {
        m.textContent = '';
        if (lerBio()) { Rm('g360_bio'); pinta(); return; }
        bioCriar().then(pinta).catch(function () { m.textContent = 'Não foi possível ativar. Tente de novo.'; });
      };
      cfg.insertBefore(cd, cfg.firstChild); pinta();
    }, 1000);
  }

  /* ---------- Início ---------- */
  function dono(u) {
    var o = L('g360_owner');
    if (o === u.uid) return false;
    guardar(o || 'convidado');
    Rm('g360_bio');
    Sv('g360_owner', u.uid);
    try { if (!sessionStorage.getItem('g360_rl')) { sessionStorage.setItem('g360_rl', '1'); location.reload(); return true; } } catch (e) {}
    return false;
  }
  function falha() {
    var c = card();
    c.appendChild(el('div', 'font:700 18px system-ui;text-align:center', 'Sem conexão'));
    c.appendChild(el('div', 'font-size:13px;color:#8fa6c9;text-align:center', 'Conecte-se à internet para entrar com segurança.'));
    var b = el('button', BT, 'Tentar de novo'); b.type = 'button'; b.onclick = function () { location.reload(); }; c.appendChild(b);
  }
  function iniciar() {
    if (!window.claude) { liberar(); return; }
    window.claude.use('user').then(function (us) {
      if (!us) { liberar(); return; }
      return Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js')]).then(function (m) {
        ST.au = m[1]; ST.auth = m[1].getAuth(m[0].getApp());
        return ST.auth.authStateReady();
      }).then(function () {
        var u = ST.auth.currentUser;
        if (!u) { guardar(L('g360_owner') || 'convidado'); Rm('g360_owner'); telaLogin('entrar'); return; }
        ST.user = u;
        if (dono(u)) return;
        try { sessionStorage.removeItem('g360_rl'); } catch (e) {}
        if (lerBio() && bioOk()) telaBloqueio(); else liberar();
      });
    }).catch(falha);
  }
  window.g360Sair = sair;
  iniciar();
})();
