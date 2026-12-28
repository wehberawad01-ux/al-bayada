/* Al-Bayada ordering: pay for a service from the account balance.
   Pages call ABOrder.open(page, item, opts). The price is checked again by the database (place_order),
   which uses the catalog built from these same pages by tools/build-catalog.js. */
(function(root){
  /* ---------- plans: shared with tools/build-catalog.js, keep the two in step ---------- */
  function money(s){ var m = String(s==null?'':s).replace(/,/g,'').match(/\$\s*([\d.]+)/); return m ? Math.round(parseFloat(m[1])*100)/100 : null }
  function group(pn){ return pn ? String(pn).replace(/\s*·\s*USD\s*$/i,'').trim() : '' }
  // item: streaming {n, prices}, music/ai/games the page's own app object
  function plansFor(page, it){
    var out = [];
    function add(grp, parts, name, price){
      var p = money(price); if(!p || p <= 0) return;
      out.push({ group:grp||'', key: page+'|'+it.n+'|'+parts.join('|'), name:name, label:(grp ? grp+', ' : '')+name, price:p });
    }
    if(page==='streaming'){
      var P = it.prices; if(!P) return out;
      Object.keys(P.tabs).forEach(function(tab){ (P.tabs[tab].rows||[]).forEach(function(r){ if(r[3] && r[3].off) return; add(tab, [tab, r[0], r[1]], r[0]+', '+r[1], r[2]) }) });  // off = shown as Unavailable, can't be ordered
    } else if(page==='music' || page==='games' || page==='gifts'){
      (it.p||[]).forEach(function(r){ add('', [r[0]], r[0], r[1]) });
    } else if(page==='bundles'){  // it.inc = what's inside, so the order and the admin panel say it too
      (it.p||[]).forEach(function(r){ add(it.inc, [r[0]], r[0], r[1]) });
    } else if(page==='ai'){
      var g = group(it.pn);
      (it.p||[]).forEach(function(r){ add(g, [r[0]], r[0], r[1]) });
      if(typeof it.priv === 'string'){
        var dur = it.priv.split('·').slice(1).join('·').trim() || 'Private';
        add('Private account', ['Private account', dur], dur, it.priv);
      }
    }
    return out;
  }
  var API = { plansFor: plansFor, money: money };
  if(typeof module !== 'undefined' && module.exports){ module.exports = API; return }
  root.ABOrder = API;

  /* ---------- order window ---------- */
  var SUPABASE_URL = "https://omurffwapvyetkecisgt.supabase.co";
  var SUPABASE_ANON_KEY = "sb_publishable_uWOJv4_lNj_grVI01JI3cA_axTTI90o";
  var css = [
'.abo-ov{position:fixed;inset:0;z-index:1100;background:rgba(0,0,0,.66);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;transition:opacity .25s}',
'.abo-ov.on{opacity:1}',
'.abo{position:relative;width:min(460px,100%);max-height:min(88vh,760px);overflow-y:auto;overscroll-behavior:contain;border-radius:22px;background:#0b0b10;border:1px solid #2c2c3a;box-shadow:0 30px 80px -20px rgba(0,0,0,.8);',
' color:#fff;font:400 16px/1.4 "Segoe UI",system-ui,-apple-system,Arial,sans-serif;padding:22px 20px 20px;transform:translateY(14px);transition:transform .3s cubic-bezier(.2,.9,.25,1)}',
'.abo-ov.on .abo{transform:none}',
'.abo *{box-sizing:border-box;margin:0}',
'.abo [hidden]{display:none!important}',
'.abo-x{position:absolute;top:14px;right:14px;width:38px;height:38px;border-radius:12px;border:1px solid #2c2c3a;background:transparent;color:#b9b9c6;cursor:pointer;display:grid;place-items:center;padding:0}',
'.abo-x:hover{color:#fff;border-color:#4a4a5c}',
'.abo-x svg{width:16px;height:16px;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;fill:none}',
'.abo-h{display:flex;align-items:center;gap:12px;padding-right:46px}',
'.abo-sw{flex:none;width:44px;height:44px;border-radius:12px;background:var(--abo-c,#25d3a0);display:grid;place-items:center;font-size:1.3rem;overflow:hidden}',
'.abo-sw img{width:100%;height:100%;object-fit:cover}',
'.abo-h h2{font-size:1.25rem;font-weight:800;line-height:1.2}',
'.abo-h p{color:#8d8d9c;font-size:.88rem}',
'.abo-sec{margin-top:18px}',
'.abo-lab{display:block;font-size:.88rem;font-weight:700;color:#b9b9c6;margin-bottom:8px}',
'.abo-grp{font-size:.8rem;font-weight:700;color:#8d8d9c;margin:12px 2px 6px}',
'.abo-grp:first-child{margin-top:0}',
'.abo-plan{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;border:1px solid #23232f;background:#14141d;cursor:pointer;margin-bottom:6px}',
'.abo-plan:hover{border-color:#3a3a4a}',
'.abo-plan input{accent-color:var(--abo-c,#25d3a0);width:18px;height:18px;margin:0;flex:none}',
'.abo-plan span{flex:1;font-weight:600}',
'.abo-plan b{font-variant-numeric:tabular-nums}',
'.abo-plan small{display:block;font-size:.8rem;font-weight:400;color:#8d8d9c;margin-top:2px}',
'.abo-mail{margin-top:8px}',
'.abo-plan:has(input:checked){border-color:var(--abo-c,#25d3a0);background:color-mix(in srgb,var(--abo-c,#25d3a0) 12%,#14141d)}',
'.abo-plan:focus-within{outline:2px solid var(--abo-c,#25d3a0);outline-offset:2px}',
'.abo-in{width:100%;padding:12px 14px;border-radius:12px;border:1px solid #2c2c3a;background:#14141d;color:#fff;font:inherit}',
'.abo-in:focus{outline:2px solid var(--abo-c,#25d3a0);outline-offset:1px;border-color:transparent}',
'.abo-hint{font-size:.82rem;color:#8d8d9c;margin-top:6px}',
'.abo-err{font-size:.86rem;color:#ff8592;margin-top:6px}',
'.abo-sum{margin-top:18px;padding:14px;border-radius:14px;background:#14141d;border:1px solid #23232f;display:grid;gap:6px;font-variant-numeric:tabular-nums}',
'.abo-sum div{display:flex;justify-content:space-between;gap:12px;color:#b9b9c6}',
'.abo-sum div b{color:#fff}',
'.abo-sum .tot{border-top:1px solid #2c2c3a;padding-top:8px;margin-top:2px}',
'.abo-sum .tot b{font-size:1.05rem}',
'.abo-sum .low b{color:#ff8592}',
'.abo-msg{margin-top:12px;padding:11px 14px;border-radius:12px;font-size:.9rem;background:#2a1418;border:1px solid #5a2a33;color:#ffd1d6}',
'.abo-msg.info{background:#14141d;border-color:#2c2c3a;color:#b9b9c6}',
'.abo-acts{display:flex;gap:8px;margin-top:16px}',
'.abo-b{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:12px 16px;border-radius:99px;font:700 1rem "Segoe UI",system-ui,Arial,sans-serif;text-decoration:none;cursor:pointer;border:1px solid #2c2c3a;background:transparent;color:#fff}',
'.abo-b:hover{border-color:#4a4a5c}',
'.abo-b.pri{background:#fff;border-color:#fff;color:#0b0b10}',
'.abo-b.pri:hover{background:#dff8ef}',
'.abo-b[disabled]{opacity:.55;cursor:default}',
'.abo-b:focus-visible,.abo-x:focus-visible{outline:2px solid #25d3a0;outline-offset:2px}',
'.abo-ok{text-align:center;padding:10px 4px 2px}',
'.abo-ok i{display:grid;place-items:center;width:64px;height:64px;margin:0 auto 14px;border-radius:50%;background:#25d3a0;color:#04261c;font-style:normal}',
'.abo-ok i svg{width:30px;height:30px;stroke:currentColor;stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round}',
'.abo-ok h2{font-size:1.3rem;font-weight:800}',
'.abo-ok p{color:#b9b9c6;margin-top:8px}',
'@media (max-width:520px){.abo-ov{align-items:flex-end;padding:0}.abo{border-radius:22px 22px 0 0;max-height:92vh;padding-bottom:max(20px,env(safe-area-inset-bottom,0px))}}',
'@media (prefers-reduced-motion:reduce){.abo-ov,.abo{transition:none}}'
  ].join('\n');
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]}) }
  function usd(v){ return '$' + (Number(v)||0).toFixed(2) }
  function here(){ return location.pathname.split('/').pop() || 'index.html' }

  var sbP = null;
  function client(){
    if(root.ABMenu && root.ABMenu.client) return root.ABMenu.client();
    if(sbP) return sbP;
    sbP = new Promise(function(res){
      function make(){ try{ res(root.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)) }catch(e){ res(null) } }
      if(root.supabase) return make();
      var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
      s.onload = make; s.onerror = function(){ res(null) }; document.head.appendChild(s);
    });
    return sbP;
  }
  function errText(e){
    var m = ((e && e.message) || '') + ' ' + ((e && e.code) || '');
    if(/insufficient_balance/.test(m)) return 'Your balance is too low for this plan. Add balance, then order again.';
    if(/item_unavailable/.test(m)) return 'This plan\'s price just changed. Refresh the page and choose it again.';
    if(/login_required|JWT|not authenticated/i.test(m)) return 'Your login expired. Log in again, then order.';
    if(/input_too_long/.test(m)) return 'That note is too long. Keep it under 300 characters.';
    if(/place_order|PGRST202|42883|does not exist|schema cache/i.test(m)) return 'Ordering from your balance isn\'t switched on yet. Please try again a bit later.';
    return 'The order didn\'t go through. Check your internet and try again. Nothing was taken from your balance.';
  }

  var styled = false, opener = null;
  function open(page, item, opts){
    opts = opts || {};
    if(!styled){ var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); styled = true }
    var plans = plansFor(page, item), color = opts.color || '#25d3a0';
    var ask = opts.ask || { label:'Note for us', placeholder:'For example the email for your account', required:false };
    var pick = 0;
    if(opts.preferGroup){ for(var i=0;i<plans.length;i++) if(plans[i].group===opts.preferGroup){ pick = i; break } }
    if(opts.preferName){ for(var j=0;j<plans.length;j++) if(plans[j].name===opts.preferName){ pick = j; break } }
    opener = document.activeElement;

    var ov = document.createElement('div'); ov.className = 'abo-ov';
    var dlg = document.createElement('div'); dlg.className = 'abo'; dlg.setAttribute('role','dialog'); dlg.setAttribute('aria-modal','true'); dlg.setAttribute('aria-labelledby','aboT');
    dlg.style.setProperty('--abo-c', color);
    ov.appendChild(dlg); document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function(){ ov.classList.add('on') });

    var head = '<button type="button" class="abo-x" aria-label="Close">'+X+'</button>'+
      '<div class="abo-h"><span class="abo-sw" aria-hidden="true">'+(opts.logo ? '<img src="'+esc(opts.logo)+'" alt="">' : esc(opts.emoji||''))+'</span>'+
      '<div><h2 id="aboT">Order '+esc(item.n)+'</h2><p>Paid from your Al-Bayada balance</p></div></div>';

    var state = { user:null, balance:null, busy:false };

    function close(){
      ov.classList.remove('on'); document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey, true);
      setTimeout(function(){ ov.remove() }, 260);
      if(opener && opener.focus) opener.focus();
    }
    function onKey(e){
      if(e.key==='Escape'){ e.stopPropagation(); close() }
      if(e.key==='Tab'){
        var f = [].filter.call(dlg.querySelectorAll('a,button,input'), function(el){ return !el.disabled && el.offsetParent!==null });
        if(!f.length) return; var a = f[0], z = f[f.length-1];
        if(e.shiftKey && document.activeElement===a){ e.preventDefault(); z.focus() }
        else if(!e.shiftKey && document.activeElement===z){ e.preventDefault(); a.focus() }
      }
    }
    document.addEventListener('keydown', onKey, true);
    ov.addEventListener('mousedown', function(e){ if(e.target===ov) close() });

    if(!plans.length){
      dlg.innerHTML = head + '<p class="abo-msg info">'+esc(item.n)+' doesn\'t have a price on the site yet, so it can\'t be ordered online for now.</p>'+
        '<div class="abo-acts"><button type="button" class="abo-b pri" data-close>OK</button></div>';
      wire(); return;
    }

    function planList(){
      var h = '', last = null;
      plans.forEach(function(p, i){
        if(p.group && p.group!==last){ h += '<p class="abo-grp">'+esc(p.group)+'</p>'; last = p.group }
        h += '<label class="abo-plan"><input type="radio" name="aboPlan" value="'+i+'"'+(i===pick?' checked':'')+'><span>'+esc(p.name)+'</span><b>'+usd(p.price)+'</b></label>';
      });
      return h;
    }
    /* Private-account plans of an item with privMail (ChatGPT): the customer must choose
       whether we activate it on their own email or give them an email from us. Same price either way. */
    var mail = { pick:null, val:'', note:'' };
    function mailMode(){ return !!(item.privMail && plans[pick] && plans[pick].group==='Private account') }
    function askHtml(){
      if(mailMode()){
        var own = mail.pick==='own', ours = mail.pick==='ours';
        return '<div role="radiogroup" aria-labelledby="aboMailL"><span class="abo-lab" id="aboMailL">Which email should it be on?</span>'+
            '<label class="abo-plan"><input type="radio" name="aboMail" value="own"'+(own?' checked':'')+'><span>My own email<small>We activate it on your own ChatGPT account</small></span></label>'+
            '<label class="abo-plan"><input type="radio" name="aboMail" value="ours"'+(ours?' checked':'')+'><span>An email from us<small>We give you a ready account with its email and password</small></span></label>'+
          '</div>'+
          '<div class="abo-mail" id="aboMailBox"'+(own?'':' hidden')+'><label class="abo-lab" for="aboIn">Your email</label>'+
            '<input class="abo-in" id="aboIn" type="email" inputmode="email" maxlength="200" autocomplete="email" spellcheck="false" placeholder="name@gmail.com" value="'+esc(mail.val)+'">'+
            '<p class="abo-hint">The email of the ChatGPT account you want it on.</p></div>'+
          '<p class="abo-err" id="aboInErr" hidden></p>';
      }
      return '<label class="abo-lab" for="aboIn">'+esc(ask.label)+(ask.required?'':' (optional)')+'</label>'+
        '<input class="abo-in" id="aboIn" maxlength="300" autocomplete="off" placeholder="'+esc(ask.placeholder||'')+'"'+(ask.required?' required':'')+' value="'+esc(mail.note)+'">'+
        (ask.hint ? '<p class="abo-hint">'+esc(ask.hint)+'</p>' : '')+'<p class="abo-err" id="aboInErr" hidden></p>';
    }
    function drawAsk(){
      var box = document.getElementById('aboAsk'); if(!box) return;
      box.innerHTML = askHtml(); box.dataset.mode = mailMode() ? 'mail' : 'note';
      var inp = document.getElementById('aboIn');
      if(inp) inp.addEventListener('input', function(){
        if(mailMode()) mail.val = inp.value; else mail.note = inp.value;
        var e = document.getElementById('aboInErr'); if(e) e.hidden = true;
      });
      box.querySelectorAll('input[name="aboMail"]').forEach(function(r){ r.addEventListener('change', function(){
        mail.pick = r.value;
        var mb = document.getElementById('aboMailBox'), err = document.getElementById('aboInErr');
        if(mb) mb.hidden = r.value!=='own';
        if(err) err.hidden = true;
      }) });
    }
    function draw(){
      dlg.innerHTML = head +
        '<div class="abo-sec" role="radiogroup" aria-label="Plan"><span class="abo-lab">Choose a plan</span>'+planList()+'</div>'+
        '<div class="abo-sec" id="aboAsk"></div>'+
        '<div class="abo-sum" id="aboSum"></div>'+
        '<p class="abo-msg" id="aboMsg" hidden></p>'+
        '<div class="abo-acts" id="aboActs"></div>';
      dlg.querySelectorAll('input[name="aboPlan"]').forEach(function(r){ r.addEventListener('change', function(){
        pick = Number(r.value);
        var box = document.getElementById('aboAsk');
        if(box && box.dataset.mode !== (mailMode() ? 'mail' : 'note')) drawAsk();
        summary();
      }) });
      drawAsk(); summary(); wire();
      setTimeout(function(){ var c = dlg.querySelector('input[name="aboPlan"]:checked'); if(c) c.focus() }, 60);
    }
    function summary(){
      var p = plans[pick], sum = document.getElementById('aboSum'), acts = document.getElementById('aboActs');
      if(!sum) return;
      if(!state.user){
        sum.innerHTML = '<div><span>Price</span><b>'+usd(p.price)+'</b></div>';
        acts.innerHTML = '<a class="abo-b pri" href="login.html?next='+encodeURIComponent(here())+'">Log in to order</a>';
        return;
      }
      if(state.balance===null){
        sum.innerHTML = '<div><span>Price</span><b>'+usd(p.price)+'</b></div><div><span>Your balance</span><b>Checking…</b></div>';
        acts.innerHTML = '<button type="button" class="abo-b pri" disabled>Pay '+usd(p.price)+' from balance</button>';
        return;
      }
      var left = Math.round((state.balance - p.price)*100)/100, enough = left >= 0;
      sum.innerHTML = '<div><span>Your balance</span><b>'+usd(state.balance)+'</b></div>'+
        '<div><span>This order</span><b>−'+usd(p.price)+'</b></div>'+
        (enough ? '<div class="tot"><span>Left after</span><b>'+usd(left)+'</b></div>'
                : '<div class="tot low"><span>You need</span><b>'+usd(-left)+' more</b></div>');
      acts.innerHTML = enough
        ? '<button type="button" class="abo-b pri" id="aboPay">Pay '+usd(p.price)+' from balance</button>'
        : '<a class="abo-b pri" href="deposit.html">Add balance</a>';
      var pay = document.getElementById('aboPay'); if(pay) pay.onclick = submit;
    }
    function showMsg(t){ var m = document.getElementById('aboMsg'); if(m){ m.textContent = t; m.hidden = !t } }
    async function submit(){
      if(state.busy) return;
      var inp = document.getElementById('aboIn'), err = document.getElementById('aboInErr'), v = (inp.value||'').trim(), sendIn;
      function bad(t, el){ err.textContent = t; err.hidden = false; if(el) el.focus() }
      if(mailMode()){
        if(!mail.pick) return bad('Choose which email it should be on.', dlg.querySelector('input[name="aboMail"]'));
        if(mail.pick==='own'){
          if(!v) return bad('Write your email so we can activate it.', inp);
          if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return bad('That email doesn\'t look right. Check it and try again.', inp);
          sendIn = 'Activate on my email: '+v;
        } else sendIn = 'Activate on an Al-Bayada email';
      } else {
        if(ask.required && !v) return bad('Add your '+ask.label+' so we can deliver it.', inp);
        sendIn = v ? (ask.prefix ? ask.prefix+': ' : '')+v : null;
      }
      err.hidden = true; showMsg('');
      var btn = document.getElementById('aboPay'), p = plans[pick];
      state.busy = true; btn.disabled = true; btn.textContent = 'Placing order…';
      var c = await client();
      var r = c ? await c.rpc('place_order', { p_item: p.key, p_input: sendIn }) : { error:{ message:'offline' } };
      state.busy = false;
      if(r.error){
        showMsg(errText(r.error)); btn.disabled = false; btn.textContent = 'Pay '+usd(p.price)+' from balance';
        if(/insufficient_balance/.test(r.error.message||'')) refreshBalance();
        return;
      }
      var d = r.data || {};
      if(root.ABMenu && root.ABMenu.refresh) root.ABMenu.refresh();
      dlg.innerHTML = '<button type="button" class="abo-x" aria-label="Close">'+X+'</button>'+
        '<div class="abo-ok" role="status"><i>'+TICK+'</i><h2 id="aboT">Order'+(d.id ? ' #'+esc(d.id) : '')+' placed</h2>'+
        '<p>'+esc(item.n)+', '+esc(p.label)+'.'+(mailMode() ? '<br>'+(mail.pick==='own' ? 'On your email: '+esc(mail.val.trim()) : 'On an email from us. You\'ll get it in My orders.') : '')+'<br>'+usd(p.price)+' was taken from your balance'+(d.balance!=null ? ', you have '+usd(d.balance)+' left' : '')+'.</p>'+
        '<p>We\'re getting it ready. You can follow it in My orders.</p></div>'+
        '<div class="abo-acts"><a class="abo-b pri" href="my-orders.html">See my orders</a><button type="button" class="abo-b" data-close>Keep browsing</button></div>';
      wire();
      setTimeout(function(){ var a = dlg.querySelector('.abo-b.pri'); if(a) a.focus() }, 60);
    }
    async function refreshBalance(){
      var c = await client(); if(!c) return;
      var b = await c.rpc('my_balance'); state.balance = b.error ? 0 : Number(b.data)||0; summary();
    }
    function wire(){
      dlg.querySelectorAll('.abo-x,[data-close]').forEach(function(b){ b.onclick = close });
      if(!dlg.querySelector('input[name="aboPlan"]')) setTimeout(function(){ var f = dlg.querySelector('.abo-b'); if(f) f.focus() }, 60);
    }

    draw();
    (async function(){
      var c = await client(); if(!c){ summary(); return }
      var s = await c.auth.getSession(); state.user = s.data.session && s.data.session.user;
      summary();
      if(state.user) refreshBalance();
    })();
  }
  API.open = open;
  API.catalog = function(){ return freshCatalog() };  // {item_key:[price, on sale]} or null when offline

  /* ---------- live prices: the admin price editor changes the database price list (catalog),
     and every page shows those prices instead of the ones written in the page. Plans the admin
     hid disappear. Saved on the phone, so the next visit shows the right prices right away. ---------- */
  var CAT_KEY = 'ab_catalog_v1', catP = null;
  function fmtPrice(p){ p = Math.round(p*100)/100; return '$' + (p % 1 ? p.toFixed(2) : String(p)) }
  function cachedCatalog(){ try{ var o = JSON.parse(localStorage.getItem(CAT_KEY)||'null'); if(o && o.rows) return o.rows }catch(e){} return null }
  function freshCatalog(){
    if(catP) return catP;
    catP = fetch(SUPABASE_URL + '/rest/v1/catalog?select=item_key,price_usd,active', { headers:{ apikey:SUPABASE_ANON_KEY, Authorization:'Bearer '+SUPABASE_ANON_KEY } })
      .then(function(r){ if(!r.ok) throw 0; return r.json() })
      .then(function(list){
        var rows = {}; (list||[]).forEach(function(x){ rows[x.item_key] = [Number(x.price_usd), !!x.active] });
        try{ localStorage.setItem(CAT_KEY, JSON.stringify({ t:Date.now(), rows:rows })) }catch(e){}
        return rows;
      }).catch(function(){ return null });
    return catP;
  }
  // change the page's own price data in place; returns true when something changed
  function applyCatalog(page, items, rows){
    var changed = false;
    function fix(key, arr, idx, setStr){
      var c = rows[key]; if(!c) return 'keep';
      if(!c[1] && !(arr && arr[3] && arr[3].off)) { changed = true; return 'drop' }  // hidden plans go, except ones the page shows as Unavailable
      var s = fmtPrice(c[0]);
      if(setStr){ if(setStr(s)) changed = true; return 'keep' }
      if(money(arr[idx]) !== Math.round(c[0]*100)/100){ arr[idx] = s; changed = true }
      return 'keep';
    }
    items.forEach(function(it){
      if(page==='streaming'){
        var P = it.prices; if(!P || !P.tabs) return;
        Object.keys(P.tabs).forEach(function(tab){
          var t = P.tabs[tab];
          t.rows = (t.rows||[]).filter(function(r){ return fix(page+'|'+it.n+'|'+[tab, r[0], r[1]].join('|'), r, 2) !== 'drop' });
          if(!t.rows.length){ delete P.tabs[tab]; changed = true }
        });
        var tabs = Object.keys(P.tabs);
        if(!P.tabs[P.tab]) P.tab = tabs[0];
        if(!tabs.length) it.prices = null;
      } else if(page==='music' || page==='games' || page==='gifts' || page==='ai' || page==='bundles'){
        if(it.p){ it.p = it.p.filter(function(r){ return fix(page+'|'+it.n+'|'+r[0], r, 1) !== 'drop' }); if(!it.p.length) delete it.p }
        if(page==='ai' && typeof it.priv === 'string'){
          var dur = it.priv.split('·').slice(1).join('·').trim() || 'Private';
          var res = fix('ai|'+it.n+'|Private account|'+dur, null, 0, function(s){
            var now = s + ' · ' + dur; if(now === it.priv.replace(/\s+/g,' ').trim()) return false; it.priv = now; return true });
          if(res === 'drop') delete it.priv;
        }
      }
    });
    return changed;
  }
  // a page calls ABOrder.live('music', function(){ return APPS }, render)
  API.live = function(page, getItems, rerender){
    try{
      var c = cachedCatalog();
      if(c && applyCatalog(page, getItems(), c)) rerender();
      freshCatalog().then(function(rows){ if(rows && applyCatalog(page, getItems(), rows)) rerender() });
    }catch(e){}
  };
})(typeof window !== 'undefined' ? window : this);
