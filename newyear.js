/* Al-Bayada New Year 2027 design (Home, Login and Add balance pages). The ad panel is not touched.

   Home: the sun of the background rises above the ad panel. It carries "2027" as a board of small lights, with the time left
   until midnight in Beirut under it. The lights switch on one after the other as the year runs out. When the visitor scrolls,
   the sun goes back to its usual place and size behind the page and keeps its 2027.
   All three pages: a fuse burns along the top towards a "2027" rocket, fireworks go off behind the page, a party hat sits on
   the logo, and a tap on an empty spot makes a firework.
   At midnight the rocket flies and the page gets a show. After midnight all the lights are on and a HAPPY NEW YEAR garland
   hangs on top. It all switches itself off when 7 January 2027 ends. To preview, add one of these to the page address:
     ?newyear=before    ?newyear=midnight (midnight comes 12 seconds after the page opens)    ?newyear=after    ?newyear=0 (off)

   On Home the script tag has data-home and sits right after the header, so the page is laid out once and nothing jumps. */
(function(){
  var MID = Date.UTC(2026,11,31,22), END = Date.UTC(2027,0,7,22);          // midnight in Beirut is 22:00 UTC in winter
  var q = (location.search.match(/[?&]newyear=(\w+)/) || [])[1], shift = 0;
  if(q === '0') return;
  if(q === 'before')   shift = MID - 2.3*864e5 - Date.now();
  if(q === 'midnight') shift = MID - 12e3 - Date.now();
  if(q === 'after')    shift = MID + 1.4*864e5 - Date.now();
  function now(){ return Date.now() + shift }
  if(now() >= END) return;

  var ar = !!(window.ABLang && ABLang.lang === 'ar');
  var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var after = now() >= MID;
  var home = !!(document.currentScript && document.currentScript.hasAttribute('data-home'));
  var T = ar ? {
    left:function(d){ return !d ? '' : d === 1 ? 'يوم' : d === 2 ? 'يومين' : d <= 10 ? d+' أيام' : d+' يوم' },
    cards:['كل','سنة','وإنتو','بخير'], fin:'كل سنة وإنتو بخير'
  } : {
    left:function(d){ return !d ? '' : d === 1 ? '1 day' : d+' days' },
    cards:'HAPPY NEW YEAR'.split(''), fin:'HAPPY NEW YEAR'
  };
  // How far the old year has run out, 0 to 1. Slow over the last week, faster in the last hours, so there is always something to watch
  function gone(){ return 1 - Math.pow(Math.max(0, Math.min(1, (MID-now())/(7*864e5))), .4) }

  var GOLD = '#ffe14d', ORANGE = '#ff8a3d', PINK = '#ff2bd6', CYAN = '#22f0ff', LILAC = '#b9a8ff';

  var css = [
/* ---- Home: the 2027 sun. near = big, above the ad panel; far = where the page's sun always was ---- */
'html.ny-home .bg .sun{display:none}',
'html.ny-home .hero{margin-top:var(--ny-shift)}',
'.ny-sun{position:absolute;left:50%;top:62%;width:var(--d);height:var(--d);transform-origin:50% 100%;transform:translate(-50%,-100%) translateY(var(--l)) scale(1);transition:transform .9s cubic-bezier(.3,.7,.2,1),opacity .9s;animation:ny-rise 1.5s cubic-bezier(.2,.8,.3,1) backwards}',
'@keyframes ny-rise{from{transform:translate(-50%,-100%) translateY(calc(var(--l) + var(--d)*.42)) scale(1)}}',      /* when the page opens it comes up from behind the ad panel */
'.ny-sun.far{transform:translate(-50%,-100%) translateY(0) scale(var(--k));opacity:.5}',
'.ny-sun::before{content:"";position:absolute;left:-30%;top:-30%;width:160%;height:160%;border-radius:50%;background:radial-gradient(circle,#ff2bd688 38%,#ff2bd633 52%,transparent 70%)}',
'.ny-disc{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:50%;background:linear-gradient(#ffe14d 0,#ff8a3d 44%,#ff2bd6 85%);',
' -webkit-mask:repeating-linear-gradient(#000 0 3.2%,transparent 3.2% 4.6%) bottom/100% 55% no-repeat,linear-gradient(#000,#000) top/100% 45.2% no-repeat;',
' mask:repeating-linear-gradient(#000 0 3.2%,transparent 3.2% 4.6%) bottom/100% 55% no-repeat,linear-gradient(#000,#000) top/100% 45.2% no-repeat}',
'.ny-led{position:absolute;left:50%;transform:translateX(-50%);transition:opacity .9s}.ny-sun.far .ny-led,.ny-sun.far .ny-left{opacity:.5}',      /* softer once titles and cards pass over it */
'.ny-left{position:absolute;left:0;right:0;margin:0;text-align:center;white-space:nowrap;color:#1d0a3a;font:400 var(--fs)/1 var(--pixel,monospace);transition:opacity .5s}',
'.ny-left b{font-weight:400;direction:ltr;unicode-bidi:isolate}',
'html.ab-ar .ny-left{font-weight:900}html.ab-ar .ny-left b{font-family:"Press Start 2P",monospace!important}',
'@media (max-width:859px){.ny-sun.far .ny-left{opacity:0}}',
'.ny-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}',
/* on phones the WhatsApp invite would cover the sun, so it waits a few seconds or until the visitor scrolls */
'body.ny-hold .abn{opacity:0!important;visibility:hidden!important;transform:translateY(-14px) scale(.98)!important}',
/* ---- top of the page: the fuse, then the garland ---- */
'.ny-top{position:absolute;left:0;right:0;top:0;height:30px;z-index:6;pointer-events:none;overflow:visible;direction:ltr}',
'.ny-top>svg{position:absolute;left:0;top:0;overflow:visible}',
'.ny-rocket{position:absolute;top:0;width:70px;height:24px}',
'.ny-rocket svg{display:block;overflow:visible;filter:drop-shadow(0 0 7px #ff2bd6aa)}',
'.ny-rocket.go{animation:ny-go 1.2s cubic-bezier(.6,0,.9,.5) forwards}',
'@keyframes ny-go{15%{transform:translate(calc(var(--d)*-5px),2px)}to{transform:translate(calc(var(--d)*190px),-130px) rotate(calc(var(--d)*-24deg))}}',
'.ny-spark{position:absolute;width:0;height:0}',
'.ny-spark svg{position:absolute;left:-13px;top:-13px;width:26px;height:26px;filter:drop-shadow(0 0 7px #ffb35c)}',
'.ny-spark .f1{animation:ny-flick .22s steps(1) infinite}.ny-spark .f2{animation:ny-flick .22s -.11s steps(1) infinite}',
'@keyframes ny-flick{0%{opacity:1}50%{opacity:0}}',
'.ny-spark i{position:absolute;left:-1px;top:-1px;width:3px;height:3px;background:#ffe14d;animation:ny-fly .62s linear infinite}',
'@keyframes ny-fly{70%{opacity:1}to{transform:translate(var(--x),var(--y));opacity:0}}',
'.ny-top.done .ny-spark,.ny-top.done>svg{opacity:0;transition:opacity .4s}',
'.ny-card{position:absolute;display:grid;place-items:center;transform-origin:50% -6px;transform:rotate(var(--r));background:var(--c);color:#14081f;border-radius:3px;font:400 var(--fs)/1 var(--pixel,monospace);box-shadow:inset 0 -3px 0 rgba(0,0,0,.22),0 0 14px -2px var(--c);animation:ny-sway 3.6s var(--w) ease-in-out infinite alternate}',
'.ny-card::before{content:"";position:absolute;left:50%;top:-4px;width:3px;height:6px;margin-left:-1.5px;background:#f4f1ff}',
'@keyframes ny-sway{from{transform:rotate(calc(var(--r) - 4deg))}to{transform:rotate(calc(var(--r) + 4deg))}}',
'html.ab-ar .ny-card{font-weight:900;font-size:calc(var(--fs)*1.35)}',
'.ny-top.drop .ny-card{animation:ny-drop .7s var(--i) cubic-bezier(.3,1.5,.5,1) both,ny-sway 3.6s 1.8s ease-in-out infinite alternate}',
'@keyframes ny-drop{from{transform:translateY(-70px) rotate(20deg)}to{transform:rotate(calc(var(--r) - 4deg))}}',
'@media (max-width:999px){html.ny-after header{padding-top:47px!important}}',
/* ---- party hat on the logo ---- */
'.ny-hatted{position:relative;display:inline-block}',
'.ny-hat{position:absolute;left:-5px;top:-18px;width:21px;height:26px;transform:rotate(-17deg);transform-origin:50% 100%;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}',
/* ---- fireworks behind the page, in front of it (taps), and the midnight show ---- */
'.ny-bg{position:absolute;left:0;top:0;pointer-events:none;opacity:.7;transition:opacity .6s}.ny-bg.near{opacity:1}',
'.ny-front{position:fixed;left:0;top:0;z-index:45;pointer-events:none;contain:strict}',
'.ny-dim{position:fixed;inset:0;z-index:44;background:rgba(5,3,20,.78);opacity:0;transition:opacity .7s;pointer-events:none}',
'.ny-dim.on{opacity:1}',
'.ny-fin{position:fixed;left:0;right:0;z-index:46;text-align:center;color:#fff;font:400 clamp(1rem,4.6vw,2.4rem)/1.4 var(--pixel,monospace);text-shadow:0 0 6px #fff,0 0 18px #ff2bd6,0 0 42px #ff2bd6,4px 4px 0 #2a1173;opacity:0;transition:opacity .7s;pointer-events:none}',
'.ny-fin.on{opacity:1}',
'@media (prefers-reduced-motion:reduce){.ny-spark .f1,.ny-spark i,.ny-card,.ny-rocket.go{animation:none!important}.ny-spark .f2,.ny-spark i{opacity:0}.ny-sun,.ny-left,.ny-led,.ny-bg{transition:none;animation:none}}'
  ].join('\n');

  function el(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e }
  function rnd(a, b){ return a + Math.random()*(b - a) }
  function pick(a){ return a[Math.floor(Math.random()*a.length)] }

  /* ---------- pixel fireworks: square sparks on a grid, like an old arcade game ---------- */
  var PAL = [[GOLD,ORANGE],[PINK,GOLD],[CYAN,LILAC],[LILAC,PINK],[ORANGE,PINK]];
  var G = {};
  function glow(c){                                            // a soft round light, drawn once for each colour and then copied
    if(G[c]) return G[c];
    var cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = cv.height = 64;
    var g = x.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0, c+'cc'); g.addColorStop(.3, c+'55'); g.addColorStop(1, c+'00');
    x.fillStyle = g; x.fillRect(0,0,64,64); return G[c] = cv;
  }
  // "2027": 7 x 9 squares for each digit, coloured from top to bottom like the site's sun
  var GLY = {
    2:['.#####.','##...##','.....##','....##.','...##..','..##...','.##....','##.....','#######'],
    0:['.#####.','##...##','##...##','##...##','##...##','##...##','##...##','##...##','.#####.'],
    7:['#######','.....##','.....##','....##.','....##.','...##..','...##..','..##...','..##...']
  };
  var ROW = ['#ffe14d','#ffd24a','#ffbd45','#ffa540','#ff8d47','#ff7466','#ff5a8c','#ff42b2','#ff2bd6'];
  function digits(cx, top, cell, o){
    var S = [], x0 = cx - 17*cell;
    [2,0,2,7].forEach(function(n, j){ GLY[n].forEach(function(row, r){ for(var c=0;c<7;c++) if(row[c] === '#') S.push({
      j:j, tx:x0+(j*9+c+.5)*cell, ty:top+(r+.5)*cell, c:ROW[r], ph:rnd(0,6.28), sp:rnd(.002,.006), a:rnd(-2.6,2.6)*cell, b:rnd(-2.2,2.2)*cell, r:Math.random() }) }) });
    return { S:S, cell:cell, top:top, cx:[0,1,2,3].map(function(j){ return x0+(j*9+3.5)*cell }), cy:top+4.5*cell, from:o.from, gap:o.gap||150, hold:o.hold||0, f:[], t0:0 };
  }

  function Sky(cls, cap){
    var cv = el('canvas', cls), x = cv.getContext('2d'); cv.setAttribute('aria-hidden','true');
    var L = { cv:cv, x:x, W:0, H:0, px:3, P:[], R:[], F:[], D:[], dirty:false };
    L.size = function(w, h){
      var d = Math.min(cap, window.devicePixelRatio || 1); L.W = w; L.H = h; L.px = w < 600 ? 2 : 3;
      cv.width = Math.round(w*d); cv.height = Math.round(h*d); cv.style.width = w+'px'; cv.style.height = h+'px'; x.setTransform(d,0,0,d,0,0);
    };
    L.busy = function(){ return L.P.length + L.R.length + L.F.length + L.D.length > 0 };
    L.rocket = function(x0, y0, x1, y1, ms, then){ L.R.push({ x0:x0, y0:y0, x1:x1, y1:y1, ms:ms, t:0, then:then }) };
    L.spark = function(X, Y, vx, vy, frames, c, g, drag){ L.P.push({ X:X, Y:Y, vx:vx, vy:vy, l:1, d:1/frames, c:c, g:g||0, k:drag||.93 }) };
    // kinds: 0 ball, 1 ring, 2 willow, 3 star, 4 heart
    L.burst = function(X, Y, R, kind, pal){
      var c = pal || pick(PAL), v = R/14.3, n, i, a, s;
      L.F.push({ X:X, Y:Y, R:R, c:c[0], l:1 });
      if(kind === 1){ n = Math.max(14, Math.min(30, Math.round(R*.34))); for(i=0;i<n;i++){ a = 6.283*i/n; L.spark(X,Y,Math.cos(a)*v,Math.sin(a)*v,rnd(46,58),c[0],.012) }
        for(i=0;i<8;i++){ a = 6.283*i/8; L.spark(X,Y,Math.cos(a)*v*.4,Math.sin(a)*v*.4,40,c[1],.012) } }
      else if(kind === 2){ n = Math.max(14, Math.min(34, Math.round(R*.42))); for(i=0;i<n;i++){ a = rnd(0,6.283); s = rnd(.45,1); L.spark(X,Y,Math.cos(a)*v*.75*s,Math.sin(a)*v*.75*s-.3,rnd(80,120),Math.random()<.7?GOLD:ORANGE,.026,.945) } }
      else if(kind === 3){ for(i=0;i<40;i++){ var e = Math.floor(i/4), f = (i%4)/4, p = star(e), p2 = star(e+1); L.spark(X,Y,(p[0]+(p2[0]-p[0])*f)*v,(p[1]+(p2[1]-p[1])*f)*v,rnd(52,60),c[i%2?1:0],.01) } }
      else if(kind === 4){ for(i=0;i<34;i++){ a = 6.283*i/34; L.spark(X,Y,16*Math.pow(Math.sin(a),3)/16*v,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16*v,rnd(54,62),PINK,.01) } }
      else { n = Math.max(18, Math.min(50, Math.round(R*.55))); for(i=0;i<n;i++){ a = 6.283*i/n+rnd(-.08,.08); s = i%3 ? rnd(.88,1.06) : rnd(.42,.6); L.spark(X,Y,Math.cos(a)*v*s,Math.sin(a)*v*s,rnd(44,74),c[i%3?0:1],.018) } }
    };
    L.step = function(k){
      var i, p, f;
      for(i=L.R.length-1;i>=0;i--){ p = L.R[i]; p.t += k*16.67; f = Math.min(1, p.t/p.ms); f = 1-(1-f)*(1-f);
        p.X = p.x0+(p.x1-p.x0)*f + Math.sin(p.t*.02)*1.5; p.Y = p.y0+(p.y1-p.y0)*f;
        if(Math.random() < .7*k) L.spark(p.X, p.Y+4, rnd(-.25,.25), rnd(.2,.7), rnd(12,22), GOLD, .01);
        if(p.t >= p.ms){ L.R.splice(i,1); p.then(p.x1, p.y1) } }
      for(i=L.P.length-1;i>=0;i--){ p = L.P[i]; f = Math.pow(p.k, k); p.vx *= f; p.vy = p.vy*f + p.g*k; p.X += p.vx*k; p.Y += p.vy*k; p.l -= p.d*k;
        if(p.l <= 0) L.P.splice(i,1) }
      for(i=L.F.length-1;i>=0;i--){ L.F[i].l -= .07*k; if(L.F[i].l <= 0) L.F.splice(i,1) }
    };
    function sq(X, Y, s){ var g = L.px; x.fillRect(Math.round((X-s/2)/g)*g, Math.round((Y-s/2)/g)*g, s, s) }
    L.draw = function(t){
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0,0,L.W,L.H); x.globalCompositeOperation = 'lighter'; L.dirty = true;
      var i, p, g = L.px, s, a, r;
      for(i=0;i<L.F.length;i++){ p = L.F[i]; r = p.R*(1.5-p.l*.4); x.globalAlpha = p.l*.6; x.drawImage(glow(p.c), p.X-r, p.Y-r, r*2, r*2) }
      for(i=L.D.length-1;i>=0;i--){ if(!L.D[i].t0) L.D[i].t0 = t; if(!write(L.D[i], t - L.D[i].t0, t)) L.D.splice(i,1) }
      for(i=0;i<L.R.length;i++){ p = L.R[i]; if(p.X == null) continue; x.globalAlpha = .8; x.drawImage(glow(GOLD), p.X-9, p.Y-9, 18, 18); x.globalAlpha = 1; x.fillStyle = '#fff'; sq(p.X,p.Y,g*1.5) }
      for(i=0;i<L.P.length;i++){ p = L.P[i]; if(p.l < .35 && Math.random() < .35) continue;
        a = Math.min(1, p.l*1.7); s = p.l > .5 ? g*2 : g;
        if(p.l > .3){ x.globalAlpha = a*.34; x.drawImage(glow(p.c), p.X-g*5, p.Y-g*5, g*10, g*10) }
        x.fillStyle = p.c; x.globalAlpha = a*.28; sq(p.X-p.vx*7, p.Y-p.vy*7, g); x.globalAlpha = a*.5; sq(p.X-p.vx*3.5, p.Y-p.vy*3.5, g);
        x.globalAlpha = a; if(p.l > .82) x.fillStyle = '#fff'; sq(p.X, p.Y, s) }
      x.globalAlpha = 1;
    };
    // rockets go up, burst, and their sparks fly to their places in "2027"; returns false when it is over
    function write(d, t, clock){
      var end = Math.max(0, t - d.hold), j, ts, p, X, Y, a, e, s = d.cell*.62; if(end > 1000) return false;
      for(j=0;j<4;j++){ ts = t - j*d.gap; if(ts < 0) continue;
        if(ts < 420){ p = 1-Math.pow(1-ts/420,2); X = d.cx[j]; Y = d.from+(d.cy-d.from)*p; x.globalAlpha = .9; x.drawImage(glow(GOLD), X-12, Y-12, 24, 24); x.fillStyle = '#fff'; sq(X,Y,L.px*2); x.globalAlpha = .45; x.fillStyle = GOLD; sq(X,Y+12,L.px); sq(X+2,Y+22,L.px) }
        else if(!d.f[j]){ d.f[j] = 1; L.F.push({ X:d.cx[j], Y:d.cy, R:d.cell*8, c:pick([GOLD,ORANGE,PINK]), l:1 }) } }
      for(var i=0;i<d.S.length;i++){ var o = d.S[i]; ts = t - o.j*d.gap - 420; if(ts < 0) continue;
        p = Math.min(1, ts/620); e = 1-Math.pow(1-p,3); X = d.cx[o.j]+(o.tx-d.cx[o.j])*e + Math.sin(p*3.1416)*o.a; Y = d.cy+(o.ty-d.cy)*e + Math.sin(p*3.1416)*o.b;
        a = p < 1 ? 1 : .8+.2*Math.sin(clock*o.sp+o.ph);
        if(end){ Y += end*end*.00022*(.5+o.r); X += (o.r-.5)*end*.06; a *= 1-end/1000 }
        x.globalAlpha = a*.5; x.drawImage(glow(o.c), X-d.cell*1.25, Y-d.cell*1.25, d.cell*2.5, d.cell*2.5);
        x.globalAlpha = a; x.fillStyle = p < .5 || Math.sin(clock*.0017+o.ph*9) > .985 ? '#fff' : o.c;
        if(p < 1 || end) sq(X,Y,s); else x.fillRect(X-s/2, Y-s/2, s, s);
        if(p === 1 && !end && Math.random() < .0016) L.spark(X, Y, rnd(-.2,.2), .1, rnd(50,80), o.c, .022, .97) }
      return true;
    }
    L.clear = function(){ x.globalCompositeOperation = 'source-over'; x.clearRect(0,0,L.W,L.H); L.P.length = L.R.length = L.F.length = L.D.length = 0; L.dirty = false };
    return L;
  }
  function star(i){ var a = -Math.PI/2 + i*Math.PI/5, r = i%2 ? .42 : 1; return [Math.cos(a)*r, Math.sin(a)*r] }

  // one animation loop for every layer; it stops completely when nothing is moving
  var layers = [], looping = false, last = 0;
  function run(){ if(!still && !looping && !document.hidden){ looping = true; last = 0; requestAnimationFrame(frame) } }
  function frame(t){
    var k = last ? Math.min(3, (t-last)/16.67) : 1, any = false; last = t;             // time-based, so slow frames don't change the speed
    layers.forEach(function(L){ if(L.live()){ any = true; if(L.spawn) L.spawn(k, t); if(L.step) L.step(k); L.draw(t) } else if(L.dirty) L.clear() });
    if(any && !document.hidden) requestAnimationFrame(frame); else looping = false;
  }
  document.addEventListener('visibilitychange', run);

  /* ---------- Home: the 2027 sun ---------- */
  var sun = null, far = false;
  function sunrise(){
    var bg = document.querySelector('.bg'), old = bg && bg.querySelector('.sun'), head = document.querySelector('header'), root = document.documentElement;
    if(!home || !old || !head) return;
    root.classList.add('ny-home');
    var box = el('div','ny-sun'), cv = el('canvas','ny-led'), left = el('p','ny-left'), x = cv.getContext('2d'), cell, pad, drawn = 0, t0 = 0, had = -1;
    left.setAttribute('data-no-ar',''); box.appendChild(el('div','ny-disc')); box.appendChild(cv); box.appendChild(left);
    var sr = el('p','ny-sr'); sr.setAttribute('data-no-ar',''); sr.textContent = T.fin+' 2027'; head.appendChild(sr);         // the background is hidden from screen readers
    // the lights in the order they switch on: left to right, bottom to top
    var cells = []; [2,0,2,7].forEach(function(n, j){ GLY[n].forEach(function(row, r){ for(var c=0;c<7;c++) if(row[c] === '#') cells.push([j*9+c, r]) }) });
    cells.sort(function(a, b){ return a[0]-b[0] || b[1]-a[1] });

    sun = { w:0 };
    sun.place = function(){
      var W = sun.w = root.clientWidth, H = innerHeight, nar = W < 860, hb = head.getBoundingClientRect().bottom + pageYOffset;
      var shift = nar ? Math.max(118, Math.min(142, H*.19)) : Math.max(100, Math.min(150, H*.17));           // room above the ad panel
      var topY = nar ? hb-8 : after ? 46 : 20, V = hb+shift-topY, D = Math.round(V/.385), R = D/2;            // V = the part of the sun that shows
      var fs = nar ? 12 : 15, foot = after ? 20 : fs+(nar?20:26), y, c, best = 0, at = 0;
      for(y=R*.1; y<R; y+=1){ c = Math.min((2*Math.sqrt(R*R-(R-y)*(R-y))-R*.17)/34, (V-foot-y)/9); if(c > best){ best = c; at = y } }     // biggest number that fits inside the round edge
      cell = Math.floor(best*4)/4; pad = Math.ceil(cell*1.6);
      sun.panel = hb+shift; sun.head = hb; sun.R = R; sun.nar = nar;
      root.style.setProperty('--ny-shift', Math.round(shift)+'px');
      box.style.setProperty('--d', D+'px'); box.style.setProperty('--k', (Math.min(W*.46, 440)/D).toFixed(3)); box.style.setProperty('--fs', fs+'px');
      box.style.setProperty('--l', Math.round(topY+D-H*.62)+'px');
      var w = 34*cell+pad*2, h = 9*cell+pad*2, d = Math.min(3, window.devicePixelRatio || 1);
      cv.width = Math.round(w*d); cv.height = Math.round(h*d); cv.style.width = w+'px'; cv.style.height = h+'px'; cv.style.top = (at-pad)+'px'; x.setTransform(d,0,0,d,0,0);
      left.style.top = (at+9*cell+(nar?9:12))+'px'; drawn = 0; had = -1; sun.draw(performance.now());
    };
    sun.draw = function(t){
      if(!t0) t0 = t; if(t-drawn < 90 && drawn) return;                                        // eleven times a second is plenty for lights
      var n = after ? cells.length : Math.floor(cells.length*gone()); if(!still) n = Math.round(n*Math.max(0, Math.min(1, (t-t0-600)/1000)));
      if(still && n === had) return; drawn = t; had = n;
      var s = cell*.6, g = cell*1.35, i, c, X, Y, on, col;
      x.globalAlpha = 1; x.clearRect(0, 0, 34*cell+pad*2, 9*cell+pad*2); x.fillStyle = '#1d0a3a';
      for(i=0;i<cells.length;i++){ c = cells[i]; x.fillRect(pad+c[0]*cell-cell*.09, pad+c[1]*cell-cell*.09, cell*1.18, cell*1.18) }
      for(i=0;i<cells.length;i++){ c = cells[i]; X = pad+(c[0]+.5)*cell; Y = pad+(c[1]+.5)*cell;
        on = i < n || (i === n && !after && !still && Math.floor(t/420)%2);                    // the next light blinks
        if(on){ col = after && !still ? [CYAN,CYAN,CYAN,PINK,CYAN,CYAN][((Math.floor((c[0]+c[1]*.6)/5-t/480)%6)+6)%6] : CYAN;
          x.globalAlpha = .62; x.drawImage(glow(col), X-g, Y-g, g*2, g*2); x.globalAlpha = 1; x.fillStyle = col === CYAN ? '#f2feff' : col }
        else x.fillStyle = '#54339a';
        x.fillRect(X-s/2, Y-s/2, s, s) }
    };
    sun.count = function(ms){
      var v = Math.max(0, Math.ceil(ms/1000)), d = Math.floor(v/86400), z = function(n){ return (n<10?'0':'')+n };
      left.hidden = after; if(after) return; if(!left.firstChild) left.innerHTML = '<span></span> <b></b>';
      var a = T.left(d), b = z(Math.floor(v/3600)%24)+':'+z(Math.floor(v/60)%60)+':'+z(v%60);
      if(left.firstChild.textContent !== a) left.firstChild.textContent = a; left.lastChild.textContent = b; if(still) sun.draw(performance.now());
    };
    sun.live = function(){ return true };
    function scrolled(){ var f = pageYOffset > 110; if(f === far) return; far = f; box.classList.toggle('far', f); if(sun.sky) sun.sky.classList.toggle('near', !f); if(f) document.body.classList.remove('ny-hold') }
    addEventListener('scroll', scrolled, { passive:true });
    // phones change the screen height while scrolling (address bar), so only a new width counts
    var rt; addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ if(root.clientWidth !== sun.w) sun.place() }, 180) });
    if(root.clientWidth < 860){ document.body.classList.add('ny-hold'); setTimeout(function(){ document.body.classList.remove('ny-hold') }, 9000) }
    sun.place(); sun.count(MID-now()); bg.insertBefore(box, old); layers.push(sun);
  }

  /* ---------- top of the page ---------- */
  var top;
  function strip(){
    top = el('div','ny-top'); top.setAttribute('aria-hidden','true'); document.body.insertBefore(top, document.body.firstChild);
    if(getComputedStyle(document.body).position === 'static') document.body.style.position = 'relative';
    var t; addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(function(){ if(top.offsetWidth !== top.w) after ? garland() : fuse() }, 180) });
    after ? garland() : fuse();
  }
  // tiny 3 x 5 numbers for the side of the rocket
  function tiny(x0, y0, p, c){
    var f = {2:'111001111100111',0:'111101101101111',7:'111001010010010'}, s = '';
    [2,0,2,7].forEach(function(n, j){ for(var i=0;i<15;i++) if(f[n][i]==='1') s += '<rect x="'+(x0+(j*4+i%3)*p)+'" y="'+(y0+Math.floor(i/3)*p)+'" width="'+p+'" height="'+p+'" fill="'+c+'"/>' }); return s;
  }
  function fuse(){
    var W = top.w = document.documentElement.clientWidth, end = W-76, bx = Math.max(14, end*gone());
    function y(x){ return 11+2.4*Math.sin(x/31) }
    function path(a, b){ var d = ''; for(var x=a; x<b; x+=6) d += (d?'L':'M')+x.toFixed(1)+' '+y(x).toFixed(1); return d+'L'+b.toFixed(1)+' '+y(b).toFixed(1) }
    var flip = ar ? ' transform="translate('+W+' 0) scale(-1 1)"' : '', D = ar ? -1 : 1;
    top.innerHTML = '<svg width="'+W+'" height="30"><g'+flip+'><path d="M0 '+y(0).toFixed(1)+path(0,bx).slice(path(0,bx).indexOf('L'))+'" fill="none" stroke="#3a3360" stroke-width="1.5" stroke-dasharray="7 4"/>'+
        '<path d="'+path(bx,end)+'" fill="none" stroke="#8f7be0" stroke-width="3.4"/><path d="'+path(bx,end)+'" fill="none" stroke="#2a1a5e" stroke-width="3.4" stroke-dasharray="2 4"/></g></svg>'+
      '<div class="ny-rocket" style="--d:'+D+';'+(ar?'left':'right')+':8px"><svg width="70" height="24" viewBox="0 0 70 24"><g'+(ar?' transform="translate(70 0) scale(-1 1)"':'')+'>'+
        '<path d="M-4 21H40" stroke="#c99a63" stroke-width="2"/><path d="M4 3l8 0v16l-8 0 3-8z" fill="#22f0ff"/><rect x="9" y="3" width="44" height="16" rx="2" fill="#ff2bd6"/><rect x="9" y="15.5" width="44" height="3.5" fill="#a80f8c"/><path d="M53 1l14 10-14 10z" fill="#ffe14d"/></g>'+tiny(ar?24.5:15.5, 5.2, 2, '#fff')+'</svg></div>'+
      '<div class="ny-spark" style="left:'+(ar?W-bx:bx).toFixed(1)+'px;top:'+y(bx).toFixed(1)+'px"><svg viewBox="0 0 26 26"><g class="f1"><path d="M12 1h2v24h-2zM1 12h24v2H1z" fill="#ff8a3d"/><path d="M11 6h4v14h-4zM6 11h14v4H6z" fill="#ffe14d"/></g><g class="f2"><path d="M5 5h3v3H5zM18 5h3v3h-3zM5 18h3v3H5zM18 18h3v3h-3z" fill="#ff8a3d"/><path d="M8 8h3v3H8zM15 8h3v3h-3zM8 15h3v3H8zM15 15h3v3h-3z" fill="#ffe14d"/></g><rect x="10" y="10" width="6" height="6" fill="#fff"/></svg>'+
        [[-15,9,0],[-9,17,.2],[6,18,.36],[-18,-4,.5],[12,11,.1]].map(function(a){ return '<i style="--x:'+(a[0]*D)+'px;--y:'+a[1]+'px;animation-delay:-'+a[2]+'s"></i>' }).join('')+'</div>';
  }
  function garland(){
    var W = top.w = document.documentElement.clientWidth, C = [PINK,GOLD,CYAN,LILAC], big = W >= 1000, s = '', n = 0;
    var fs = big ? 15 : Math.min(11, W/36), h = fs*2.15, gap = big ? 12 : fs*.36, ws = T.cards.map(function(c){ return c === ' ' ? fs*(big?1.1:.7) : ar ? fs*1.35*(c.length*.62)+fs*1.7 : fs*1.95 });
    var all = ws.reduce(function(a, b){ return a+b+gap }, -gap), x = (W-all)/2, sag = big ? 13 : 7;
    function y(v){ var f = v/W; return 2+sag*4*f*(1-f) }
    var d = 'M0 2'; for(var i=1;i<=40;i++) d += 'L'+(W*i/40).toFixed(1)+' '+y(W*i/40).toFixed(1);
    var list = T.cards.map(function(c, i){ return [c, ws[i]] });
    if(ar) list.reverse();                                     // the strip itself runs left to right; Arabic reads from the right
    list.forEach(function(c){ var m = x+c[1]/2; if(c[0] !== ' '){ var sl = Math.atan((y(m+2)-y(m-2))/4)*57.3;
        s += '<span class="ny-card" style="left:'+x.toFixed(1)+'px;top:'+(y(m)+3).toFixed(1)+'px;width:'+c[1].toFixed(1)+'px;height:'+h.toFixed(1)+'px;--fs:'+fs.toFixed(2)+'px;--c:'+C[n%4]+';--r:'+(sl+(n%2?1.6:-1.6)).toFixed(1)+'deg;--w:-'+(n*.47).toFixed(2)+'s;--i:'+(n*.06).toFixed(2)+'s">'+c[0]+'</span>'; n++ } x += c[1]+gap });
    top.innerHTML = '<svg width="'+W+'" height="30"><path d="'+d+'" fill="none" stroke="#6d5bb8" stroke-width="2"/></svg>'+s; top.className = 'ny-top';
    document.documentElement.classList.add('ny-after');
  }

  function hat(){
    var logo = document.querySelector('header .logo'); if(!logo) return; logo.classList.add('ny-hatted');
    var h = el('span'); h.innerHTML = '<svg class="ny-hat" aria-hidden="true" viewBox="0 0 26 32"><path d="M13 5L23.5 28h-21z" fill="#ff2bd6" stroke="#0b0518" stroke-width="1.4" stroke-linejoin="round"/><path d="M10.6 10.4l6.1 3M8 16.2l11.3 5.4M5.6 21.4l11.8 5.8" stroke="#ffe14d" stroke-width="2.6"/><rect x="1" y="26.6" width="24" height="4.6" rx="2.3" fill="#22f0ff"/><circle cx="13" cy="4.6" r="3.8" fill="#fff"/></svg>';
    logo.appendChild(h.firstChild);
  }

  /* ---------- behind the page, and taps ---------- */
  function back(){
    var bg = document.querySelector('.bg'); if(!bg || still) return;
    var L = Sky('ny-bg', 1.25), next = 0; bg.insertBefore(L.cv, bg.querySelector('.ny-sun') || bg.querySelector('.floor'));
    // phones change the screen height while scrolling (address bar), so it only resizes when the width changes or it needs to grow
    function size(){ var w = document.documentElement.clientWidth, h = Math.max(innerHeight, document.documentElement.clientHeight); if(w !== L.W || h > L.H) L.size(w, Math.max(h, w === L.W ? L.H : 0)) }
    size(); var rt; addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(size, 200) });
    if(sun){ sun.sky = L.cv; L.cv.classList.add('near') }
    L.live = function(){ return true };
    L.spawn = function(k, t){
      if(!next) next = t+350; if(t < next) return;
      var W = L.W, h = innerHeight, ph = W < 600, from = h*.62, X, Y, R, side = Math.random() < .5 ? -1 : 1;
      if(sun && !far){                                         // Home, top of the page: on both sides of the sun, rising from behind the ad panel
        from = sun.panel+12; next = t+rnd(sun.nar ? 800 : 480, sun.nar ? 1500 : 1050);
        if(sun.nar){ X = W/2+side*rnd(W*.33, W*.47); Y = rnd(sun.head+4, sun.head+58); R = rnd(26, 42) }
        else { X = W/2+side*rnd(sun.R*.98+24, Math.max(sun.R+60, W*.47)); Y = rnd(34, sun.panel-58); R = rnd(46, 84) }
      } else { X = rnd(W*.06, W*.94); Y = rnd(h*.06, h*.42); R = rnd(ph?46:70, ph?84:135); next = t+rnd(ph ? 1500 : 850, ph ? 2700 : 1900) }
      L.rocket(X+rnd(-16,16), from, X, Y, rnd(460,760), function(x, y){ L.burst(x, y, R, pick([0,0,1,2,3])) });
    };
    layers.push(L);
  }
  var front, fsize;
  function ahead(){
    if(front) return front;
    front = Sky('ny-front', 1.5); front.live = front.busy; document.body.appendChild(front.cv);
    fsize = function(){ var w = document.documentElement.clientWidth, h = Math.max(innerHeight, front.H); if(w !== front.W || h > front.H) front.size(w, h) }; fsize();
    addEventListener('resize', function(){ setTimeout(fsize, 200) }); layers.push(front); return front;
  }
  function taps(){
    if(still) return; var n = 0;
    document.addEventListener('click', function(e){
      if(!e.target.closest || e.target.closest('a,button,input,select,textarea,label,summary,form,[role=button],.hero,.abm,.abm-ov,.abn,.abr,.abo-ov')) return;
      var L = ahead(), X = e.clientX, Y = e.clientY, sm = L.W < 600; fsize();
      if(++n % 6 === 0) L.D.push(digits(Math.max(18*(sm?5:7), Math.min(L.W-18*(sm?5:7), X)), Y-22, sm?5:7, { from:Y+60, gap:40, hold:2200 }));
      else L.burst(X, Y, rnd(sm?52:70, sm?74:105), [0,3,1,4,2][n%5]);
      run();
    });
  }

  /* ---------- the clock ---------- */
  function midnight(){
    after = true; function newYear(){ garland(); if(sun){ sun.place(); sun.count(0) } }
    if(still || document.hidden){ newYear(); return }
    top.classList.add('done'); var ro = top.querySelector('.ny-rocket'); if(ro) ro.classList.add('go');
    setTimeout(function(){
      var L = ahead(), dim = el('div','ny-dim'), fin = el('div','ny-fin'); fsize();
      var W = L.W, h = innerHeight, cell = Math.min(W*.84, 680)/34, y0 = h*.4-4.5*cell; dim.setAttribute('aria-hidden','true');
      fin.setAttribute('role','status'); fin.setAttribute('data-no-ar',''); fin.textContent = T.fin; fin.style.top = (y0+9*cell+26)+'px';
      document.body.appendChild(dim); document.body.appendChild(fin); void dim.offsetWidth; dim.classList.add('on');
      L.D.push(digits(W/2, y0, cell, { from:h, gap:170, hold:7000 }));
      setTimeout(function(){ fin.classList.add('on') }, 1300);
      for(var i=0;i<26;i++) setTimeout(function(){ var X = rnd(W*.05,W*.95), Y = rnd(h*.06,h*.8); L.rocket(X, h, X, Y, 480, function(x, y){ L.burst(x, y, rnd(W<600?50:90, W<600?95:170), pick([0,0,1,2,3,4])) }); run() }, 1200+i*230);
      setTimeout(function(){ dim.classList.remove('on'); fin.classList.remove('on') }, 7600);
      setTimeout(function(){ newYear(); top.classList.add('drop') }, 1000);            // the page changes while it is dark
      setTimeout(function(){ dim.remove(); fin.remove() }, 8400);
      run();
    }, 1000);
  }
  var turns = 0;
  function tick(){
    var left = MID-now();
    if(!after){ if(sun) sun.count(left); if(left <= 0) midnight(); else if(++turns % (left < 6e5 ? 1 : 20) === 0) fuse() }
    if(!after) setTimeout(tick, Math.max(40, (left % 1000) + 15));
  }

  function init(){
    var st = el('style'); st.id = 'ny-css'; st.textContent = css; document.head.appendChild(st);
    strip(); hat(); sunrise(); back(); taps(); if(!after) tick(); run();
  }
  if(document.querySelector('header')) init(); else document.addEventListener('DOMContentLoaded', init);
})();
