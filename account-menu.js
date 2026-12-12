/* Al-Bayada account side menu.
   Add <button data-ab-menu>…</button> anywhere on a page and include this script.
   It builds the slide-in "Your account" panel, reads the Supabase login, shows the balance. */
(function(){
  var SUPABASE_URL = "https://omurffwapvyetkecisgt.supabase.co";
  var SUPABASE_ANON_KEY = "sb_publishable_uWOJv4_lNj_grVI01JI3cA_axTTI90o";
  var WA = "96171799990";

  var css = '\
.abm-ov{position:fixed;inset:0;z-index:1000;background:rgba(3,4,10,.62);backdrop-filter:blur(3px);opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s}\
.abm-ov.on{opacity:1;visibility:visible}\
.abm{position:fixed;top:0;left:0;bottom:0;z-index:1001;width:min(340px,88vw);display:flex;flex-direction:column;gap:14px;overflow-y:auto;\
 padding:max(16px,env(safe-area-inset-top,0px)) 16px max(18px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));\
 background:linear-gradient(180deg,#121729 0,#0c0f1c 100%);border-right:1px solid #232a45;box-shadow:20px 0 60px rgba(0,0,0,.5);\
 color:#eef1ff;font-family:"Segoe UI",system-ui,-apple-system,Arial,sans-serif;transform:translateX(-105%);transition:transform .45s cubic-bezier(.2,.9,.25,1);visibility:hidden}\
.abm.on{transform:none;visibility:visible}\
.abm *{box-sizing:border-box;margin:0}\
.abm>*{opacity:0;transform:translateX(-18px);transition:opacity .4s,transform .4s}\
.abm.on>*{opacity:1;transform:none}\
.abm.on>*:nth-child(2){transition-delay:.08s}.abm.on>*:nth-child(3){transition-delay:.14s}.abm.on>*:nth-child(4){transition-delay:.2s}.abm.on>*:nth-child(5){transition-delay:.26s}\
.abm-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:4px 2px}\
.abm-top h2{display:flex;align-items:center;gap:10px;font-size:1.05rem;font-weight:800;letter-spacing:.3px}\
.abm-top h2 i{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:linear-gradient(135deg,#38bdf8,#8b5cf6);font-style:normal}\
.abm-x{width:38px;height:38px;border-radius:10px;border:1px solid #2a3150;background:#161b30;color:#c9cfee;font-size:1.1rem;cursor:pointer}\
.abm-x:hover{border-color:#ff5a6e;color:#ff5a6e}\
.abm-card{border:1px solid #232a45;border-radius:20px;padding:18px;background:linear-gradient(160deg,#171d34,#11152a)}\
.abm-me{text-align:center}\
.abm-av{position:relative;width:92px;height:92px;margin:0 auto 12px;border-radius:50%;padding:3px;background:conic-gradient(#38bdf8,#8b5cf6,#25d3a0,#38bdf8)}\
.abm-av>div,.abm-av img{width:100%;height:100%;border-radius:50%;display:grid;place-items:center;object-fit:cover;background:#1d2340;font-size:2.1rem;font-weight:800;color:#fff;border:3px solid #121729}\
.abm-name{font-size:1.2rem;font-weight:800;overflow-wrap:anywhere}\
.abm-no{color:#8f97c0;font-size:.92rem;margin-top:2px;font-variant-numeric:tabular-nums}\
.abm-info{display:grid;gap:7px;margin-top:14px;text-align:left;font-size:.9rem}\
.abm-info div{display:flex;gap:9px;align-items:center;color:#b6bddf;padding:8px 10px;border-radius:10px;background:#0e1224;overflow:hidden}\
.abm-info span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\
.abm-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}\
.abm-b{display:flex;align-items:center;justify-content:center;gap:7px;padding:11px 10px;border-radius:12px;font-weight:700;font-size:.95rem;text-decoration:none;cursor:pointer;border:1px solid #2a3150;background:#1a2038;color:#eef1ff;font-family:inherit}\
.abm-b:hover{border-color:#4b5585}\
.abm-b.out{background:#3a1622;border-color:#6b2537;color:#ffd1d9}\
.abm-b.out:hover{border-color:#ff5a6e}\
.abm-b.main{background:linear-gradient(135deg,#38bdf8,#8b5cf6);border:0;color:#fff;box-shadow:0 6px 20px rgba(99,102,241,.35)}\
.abm-bal{display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(135deg,#1b2a52,#1a1f3d);border-color:#2c3a6b}\
.abm-bal small{display:block;color:#9fb0e0;font-size:.82rem}\
.abm-bal b{display:block;font-size:1.7rem;font-weight:800;line-height:1.15;font-variant-numeric:tabular-nums}\
.abm-bal em{font-style:normal;color:#38bdf8;font-weight:800;font-size:.75rem;letter-spacing:1px}\
.abm-bal .abm-b{flex:none;padding:12px 14px}\
.abm-nav{display:grid;gap:4px}\
.abm-nav a{display:flex;align-items:center;gap:14px;padding:13px 14px;border-radius:12px;color:#d7dcf5;text-decoration:none;font-weight:600;font-size:1.02rem;border:1px solid transparent;transition:background .2s,border-color .2s,transform .2s}\
.abm-nav a:hover{background:#161c33;transform:translateX(4px)}\
.abm-nav a.cur{background:#1a2140;border-color:#2c3a6b;color:#fff}\
.abm-nav svg{flex:none;width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}\
.abm-help{margin-top:auto;text-align:center;font-size:.86rem;color:#8f97c0}\
.abm-help a{color:#25d3a0;font-weight:700;text-decoration:none}\
.abm a:focus-visible,.abm button:focus-visible{outline:2px solid #38bdf8;outline-offset:2px}\
.abm-burger{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);cursor:pointer;padding:0;flex:none}\
.abm-burger:hover{background:rgba(255,255,255,.12)}\
.abm-burger span{display:block;width:20px;height:2px;border-radius:2px;background:#fff;box-shadow:0 -6px 0 #fff,0 6px 0 #fff}\
.abm-burger:focus-visible{outline:2px solid #38bdf8;outline-offset:2px}\
body.abm-lock{overflow:hidden}\
.abm-adm{position:fixed;left:max(16px,env(safe-area-inset-left,0px));bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:999;display:flex;align-items:center;gap:8px; padding:11px 16px;border-radius:99px;background:linear-gradient(135deg,#ff8a3d,#ff2bd6);color:#fff;font:800 .92rem "Segoe UI",system-ui,Arial,sans-serif;text-decoration:none; box-shadow:0 8px 26px rgba(255,43,214,.4);border:2px solid rgba(255,255,255,.25);transition:transform .2s}\
.abm-adm:hover{transform:translateY(-3px)}\
.abm-adm:focus-visible{outline:2px solid #fff;outline-offset:3px}\
.abm-nav a.adm{color:#ffb38a;border-color:#ff8a3d44;background:#ff8a3d12}\
@media (prefers-reduced-motion:reduce){.abm,.abm>*,.abm-ov{transition:none}}';

  var ICON = {
    home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
    pay:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/></svg>',
    ord:'<svg viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
    admin:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    about:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>'
  };

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]}) }
  // short, stable account number made from the account's ID
  function accNo(id){ var n = parseInt(String(id).replace(/-/g,'').slice(0,8),16); return '#' + (isNaN(n) ? '------' : n % 900000 + 100000) }
  function page(){ var p = location.pathname.split('/').pop() || 'index.html'; return p }

  function build(){
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var ov = document.createElement('div'); ov.className = 'abm-ov';
    var nav = document.createElement('aside');
    nav.className = 'abm'; nav.id = 'abMenu'; nav.setAttribute('aria-label','Your account'); nav.setAttribute('aria-hidden','true'); nav.tabIndex = -1;
    var cur = page();
    function link(href, ic, label){ return '<a href="'+href+'"'+(cur===href?' class="cur" aria-current="page"':'')+'>'+ICON[ic]+label+'</a>' }
    nav.innerHTML =
      '<div class="abm-top"><h2><i aria-hidden="true">👤</i>Your account</h2><button type="button" class="abm-x" aria-label="Close menu">✕</button></div>'+
      '<section class="abm-card abm-me" id="abMe"></section>'+
      '<section class="abm-card abm-bal" id="abBal" hidden><div><small>Available balance</small><b id="abBalV">0.00</b><em>USD</em></div><a class="abm-b main" href="deposit.html">＋ Add credit</a></section>'+
      '<nav class="abm-nav" aria-label="Account menu">'+link('index.html','home','Home')+link('my-payments.html','pay','My payments')+link('my-orders.html','ord','My orders')+link('about.html','about','About us')+'<a href="admin-deposits.html" class="adm" id="abAdmLink" hidden>'+ICON.admin+'Admin panel</a></nav>'+
      '<p class="abm-help">Need help? <a href="https://wa.me/'+WA+'" target="_blank" rel="noopener">WhatsApp 71 799 990</a></p>';
    document.body.appendChild(ov); document.body.appendChild(nav);
    guest();

    var opener = null;
    function open(btn){
      opener = btn; ov.classList.add('on'); nav.classList.add('on'); nav.setAttribute('aria-hidden','false');
      document.body.classList.add('abm-lock');
      document.querySelectorAll('[data-ab-menu]').forEach(function(b){ b.setAttribute('aria-expanded','true') });
      setTimeout(function(){ nav.querySelector('.abm-x').focus() }, 50);
      refresh();
    }
    function close(){
      ov.classList.remove('on'); nav.classList.remove('on'); nav.setAttribute('aria-hidden','true');
      document.body.classList.remove('abm-lock');
      document.querySelectorAll('[data-ab-menu]').forEach(function(b){ b.setAttribute('aria-expanded','false') });
      if(opener) opener.focus();
    }
    document.querySelectorAll('[data-ab-menu]').forEach(function(b){
      b.setAttribute('aria-controls','abMenu'); b.setAttribute('aria-expanded','false');
      if(!b.getAttribute('aria-label')) b.setAttribute('aria-label','Open account menu');
      b.addEventListener('click', function(){ open(b) });
    });
    ov.addEventListener('click', close);
    nav.querySelector('.abm-x').addEventListener('click', close);
    document.addEventListener('keydown', function(e){
      if(!nav.classList.contains('on')) return;
      if(e.key==='Escape') close();
      if(e.key==='Tab'){ // keep focus inside the panel
        var f = nav.querySelectorAll('a,button'); if(!f.length) return;
        var a = f[0], z = f[f.length-1];
        if(e.shiftKey && document.activeElement===a){ e.preventDefault(); z.focus() }
        else if(!e.shiftKey && document.activeElement===z){ e.preventDefault(); a.focus() }
      }
    });
    // swipe left to close on phones
    var sx = null;
    nav.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX }, {passive:true});
    nav.addEventListener('touchend', function(e){ if(sx!==null && sx - e.changedTouches[0].clientX > 60) close(); sx = null });
  }

  function guest(){
    document.getElementById('abMe').innerHTML =
      '<div class="abm-av"><div aria-hidden="true">👋</div></div>'+
      '<p class="abm-name">Welcome!</p><p class="abm-no">Log in to see your balance, payments and orders.</p>'+
      '<div class="abm-row"><a class="abm-b main" href="login.html?next='+encodeURIComponent(page())+'">Log in</a><a class="abm-b" href="login.html?mode=signup&next='+encodeURIComponent(page())+'">Sign up</a></div>';
    document.getElementById('abBal').hidden = true;
  }

  function showUser(u){
    var md = u.user_metadata || {};
    var name = md.full_name || md.name || (u.email||'').split('@')[0];
    var pic = md.avatar_url || md.picture;
    var since = u.created_at ? new Date(u.created_at).toLocaleDateString('en-GB',{month:'short',year:'numeric'}) : '';
    document.getElementById('abMe').innerHTML =
      '<div class="abm-av">'+(pic ? '<img src="'+esc(pic)+'" alt="" referrerpolicy="no-referrer">' : '<div aria-hidden="true">'+esc((name[0]||'A').toUpperCase())+'</div>')+'</div>'+
      '<p class="abm-name">'+esc(name)+'</p><p class="abm-no">Account '+accNo(u.id)+'</p>'+
      '<div class="abm-info">'+
        '<div title="'+esc(u.email)+'"><b aria-hidden="true">✉️</b><span>'+esc(u.email||'')+'</span></div>'+
        (md.phone ? '<div><b aria-hidden="true">📱</b><span>'+esc(md.phone)+'</span></div>' : '')+
        (since ? '<div><b aria-hidden="true">📅</b><span>Member since '+esc(since)+'</span></div>' : '')+
      '</div>'+
      '<div class="abm-row" style="grid-template-columns:1fr"><button type="button" class="abm-b out" id="abOut">↪ Log out</button></div>';
    document.getElementById('abBal').hidden = false;
    document.getElementById('abOut').onclick = async function(){
      this.disabled = true; this.textContent = 'Logging out…';
      var c = await client(); if(c) await c.auth.signOut();
      try{ localStorage.removeItem('sb-omurffwapvyetkecisgt-auth-token') }catch(e){}
      location.href = 'index.html';
    };
  }

  // supabase client: reuse the page's library or load it once
  var sbP = null;
  function client(){
    if(sbP) return sbP;
    sbP = new Promise(function(res){
      function make(){ try{ res(window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)) }catch(e){ res(null) } }
      if(window.supabase) return make();
      var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      s.onload = make; s.onerror = function(){ res(null) }; document.head.appendChild(s);
    });
    return sbP;
  }

  // fast first paint from the saved login, then confirm with Supabase
  function cached(){
    try{
      var t = JSON.parse(localStorage.getItem('sb-omurffwapvyetkecisgt-auth-token')||'null');
      var u = t && (t.user || (t.currentSession && t.currentSession.user));
      if(u && t.expires_at*1000 > Date.now() - 864e5*7) return u;
    }catch(e){}
    return null;
  }
  // admin-only button: the database decides who is admin (is_admin), the page only shows/hides the link
  var ADM_KEY = 'ab_is_admin';
  function setAdmin(on){
    try{ on ? localStorage.setItem(ADM_KEY,'1') : localStorage.removeItem(ADM_KEY) }catch(e){}
    var l = document.getElementById('abAdmLink'); if(l) l.hidden = !on;
    var b = document.getElementById('abAdmBtn');
    if(on && !b && page()!=='admin-deposits.html'){
      b = document.createElement('a'); b.id = 'abAdmBtn'; b.className = 'abm-adm'; b.href = 'admin-deposits.html';
      b.innerHTML = '🛠️ Admin panel'; document.body.appendChild(b);
    } else if(!on && b) b.remove();
  }
  async function checkAdmin(c){
    var r = await c.rpc('is_admin');
    setAdmin(!r.error && r.data === true);
  }
  async function refresh(){
    var c = await client(); if(!c) return;
    var s = await c.auth.getSession(); var u = s.data.session && s.data.session.user;
    if(!u){ guest(); setAdmin(false); return; }
    showUser(u);
    checkAdmin(c);
    var b = await c.rpc('my_balance');
    document.getElementById('abBalV').textContent = (b.error ? 0 : Number(b.data)||0).toFixed(2);
  }

  function init(){
    build();
    var u = cached(); if(u) showUser(u);
    try{ if(u && localStorage.getItem(ADM_KEY)) setAdmin(true) }catch(e){}
    refresh();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
