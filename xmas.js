/* Al-Bayada Christmas layer for the retro background: falling snow you can tap to pop, Santa's sleigh and reindeer
   flying across the sky, a neon light string with stockings, and a Santa hat on the logo.
   Shows from 1 December to 7 January only, so it switches itself off after the holidays (add ?xmas=1 to force it on). */
(function(){
  var now = new Date(), m = now.getMonth()+1, d = now.getDate();
  var on = m===12 || (m===1 && d<=7) || /[?&]xmas=1/.test(location.search);
  if(!on || /[?&]xmas=0/.test(location.search)) return;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = [
'.xm-snow{position:fixed;left:0;top:0;z-index:45;pointer-events:none;contain:strict}',
/* light string + stockings */
'.xm-lights{position:absolute;left:0;right:0;top:0;height:120px;z-index:6;pointer-events:none;overflow:visible}',
'.xm-lights svg{display:block;overflow:visible}',
'.xm-bulb{animation:xm-blink 1.6s steps(2) infinite}',
'.xm-bulb.b2{animation-delay:.8s}',
'@keyframes xm-blink{50%{opacity:.35}}',
'.xm-sock{transform-box:fill-box;transform-origin:50% 0;animation:xm-sway 3.4s ease-in-out infinite}',
'.xm-sock.s2{animation-delay:-1.1s}.xm-sock.s3{animation-delay:-2.3s}',
'@keyframes xm-sway{50%{transform:rotate(-5deg)}}',
/* hat on the logo */
'.xm-hatted{position:relative;display:inline-block}',
'.xm-hat{position:absolute;left:-13px;top:-19px;width:34px;height:30px;transform:rotate(-20deg);pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}',
/* sleigh */
'.xm-sleigh{position:fixed;left:0;top:0;z-index:44;width:min(440px,78vw);pointer-events:none;will-change:transform;filter:drop-shadow(0 0 10px #ff2bd6aa)}',
'.xm-sleigh svg{display:block;width:100%;height:auto;overflow:visible}',
'.xm-leg{transform-box:fill-box;transform-origin:50% 0;animation:xm-gallop .45s ease-in-out infinite alternate}',
'.xm-leg.l2{animation-delay:-.22s}',
'@keyframes xm-gallop{to{transform:rotate(28deg)}}',
'.xm-nose{animation:xm-blink 1s steps(2) infinite}',
'@media (max-width:600px){.xm-s4{display:none}}',
'@media (prefers-reduced-motion:reduce){.xm-bulb,.xm-sock,.xm-leg,.xm-nose{animation:none}}'
  ].join('\n');

  function el(tag, cls){ var e = document.createElement(tag); if(cls) e.className = cls; return e }

  /* ---------- light string with stockings ---------- */
  function sock(x, y, c, cuff, cls){
    return '<g transform="translate('+x+' '+y+')"><g class="xm-sock '+cls+'">'+
      '<path d="M0 0v10" stroke="#c9c9d6" stroke-width="1.5"/>'+
      '<path d="M-10 10h20v26c0 6 2 9 9 12 6 2 9 7 6 12-3 6-11 6-19 2l-12-7c-4-3-4-6-4-10z" fill="'+c+'" stroke="#0b0518" stroke-width="2"/>'+
      '<rect x="-12" y="6" width="24" height="10" rx="4" fill="'+cuff+'" stroke="#0b0518" stroke-width="2"/>'+
      '<path d="M2 50c3 4 9 6 14 4" stroke="'+cuff+'" stroke-width="3" fill="none" stroke-linecap="round"/>'+
      '<circle cx="-4" cy="28" r="2" fill="#ffe14d"/><circle cx="4" cy="36" r="2" fill="#ffe14d"/></g></g>';
  }
  function lights(){
    var box = el('div','xm-lights'); box.setAttribute('aria-hidden','true');
    document.body.insertBefore(box, document.body.firstChild);
    if(getComputedStyle(document.body).position==='static') document.body.style.position = 'relative';
    var cols = ['#ff2bd6','#22f0ff','#ffe14d','#3dff7a'];
    function draw(){
      var W = document.documentElement.clientWidth, P = W < 600 ? 130 : 180;   // one dip of the wire every P px
      function wy(x){ return 5 + 15*Math.sin(Math.PI*((x % P)/P)) }
      var d = 'M0 '+wy(0).toFixed(1); for(var x=4;x<=W;x+=4) d += ' L'+x+' '+wy(x).toFixed(1);
      var bulbs = '', i = 0;
      for(x=18;x<W;x+=46, i++){ var y = wy(x), c = cols[i%4];
        bulbs += '<g class="xm-bulb'+(i%2?' b2':'')+'"><rect x="'+(x-2)+'" y="'+(y-1)+'" width="4" height="4" fill="#555"/>'+
          '<ellipse cx="'+x+'" cy="'+(y+8)+'" rx="4.5" ry="7" fill="'+c+'" style="filter:drop-shadow(0 0 6px '+c+')"/></g>' }
      // stockings hang from the low points of the wire, on the right half (the logo is on the left)
      var logo = document.querySelector('header .logo'), from = logo ? logo.getBoundingClientRect().right + 34 : W*0.4;
      var socks = '', pal = [['#e11d48','#fff'],['#16a34a','#fff'],['#e11d48','#ffe14d']], k = 0, step = W < 600 ? 1 : 2;
      for(var n=0; k<3; n+=step){ var sx = Math.round((n+0.5)*P); if(sx > W-26) break; if(sx < from) continue;
        socks += sock(sx, wy(sx)+1, pal[k][0], pal[k][1], 's'+(k+1)); k++ }
      box.innerHTML = '<svg width="'+W+'" height="120" viewBox="0 0 '+W+' 120"><path d="'+d+'" fill="none" stroke="#3a3360" stroke-width="2"/>'+socks+bulbs+'</svg>';
    }
    draw(); var t; addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(draw, 150) });
  }

  /* ---------- Santa hat on the logo ---------- */
  function hat(){
    var logo = document.querySelector('header .logo'); if(!logo || logo.querySelector('.xm-hat')) return;
    logo.classList.add('xm-hatted');
    var h = el('span'); h.setAttribute('aria-hidden','true');
    h.innerHTML = '<svg class="xm-hat" viewBox="0 0 34 30"><path d="M4 22C6 10 14 3 24 4c4 1 6 4 6 9-3-3-7-3-9 0L28 22z" fill="#e11d48" stroke="#0b0518" stroke-width="1.5"/>'+
      '<rect x="1" y="20" width="29" height="8" rx="4" fill="#fff"/><circle cx="31" cy="14" r="3.5" fill="#fff"/></svg>';
    logo.appendChild(h.firstChild);
  }

  /* ---------- sleigh and reindeer ---------- */
  function deer(x, legsCls){
    return '<g transform="translate('+x+' 0)">'+
      '<path d="M0 30c2-8 10-12 22-12h14c4 0 6-3 8-7l3-5c1-2 4-2 5 0 1 3 3 4 6 4 2 0 3 2 2 4-1 3-4 5-8 5-3 0-5 2-6 5-2 6-6 10-13 11H10C4 35 0 34 0 30z" fill="#0b0518" stroke="#ff2bd6" stroke-width="1.5"/>'+
      '<path d="M50 6c-2-4-1-7 2-9M52 4c3-2 6-2 8 0M48 7c-4-2-6-6-5-9" stroke="#ffe14d" stroke-width="1.6" fill="none" stroke-linecap="round"/>'+
      '<g class="xm-leg '+legsCls+'"><path d="M10 33l-4 12M16 34l2 12" stroke="#ff2bd6" stroke-width="2.4" stroke-linecap="round"/></g>'+
      '<g class="xm-leg '+(legsCls==='l2'?'':'l2')+'"><path d="M32 33l3 12M38 32l-2 12" stroke="#ff2bd6" stroke-width="2.4" stroke-linecap="round"/></g>'+
      '</g>';
  }
  function sleighSVG(){
    return '<svg viewBox="0 0 440 80" aria-hidden="true">'+
      '<path d="M120 34 C 200 30, 280 30, 350 36" stroke="#ffe14d" stroke-width="1.2" fill="none" stroke-dasharray="3 3"/>'+
      // sleigh + Santa + sack (left end, flying to the right)
      '<g>'+
        '<path d="M14 30h10c2-10 8-16 18-16h6c-3 4-3 8 0 10h42c8 0 12 6 10 14l-2 6c-1 4-5 6-9 6H30C20 54 14 46 14 30z" fill="#e11d48" stroke="#22f0ff" stroke-width="1.8"/>'+
        '<path d="M18 62h82c6 0 9-3 10-7" stroke="#22f0ff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M34 54v8M84 54v8" stroke="#22f0ff" stroke-width="2"/>'+
        '<path d="M58 24c0-12 8-20 18-20s16 8 16 20z" fill="#e11d48" stroke="#0b0518" stroke-width="1.5"/>'+   // Santa body
        '<circle cx="78" cy="6" r="7" fill="#ffd9b8"/><path d="M71 8c2 8 12 8 14 0" fill="#fff"/>'+                // face + beard
        '<path d="M70 2c4-9 14-9 16-2 4 2 8 1 10 5l-3 2c-3-3-6-2-8-1z" fill="#e11d48"/><circle cx="96" cy="6" r="2.6" fill="#fff"/><rect x="69" y="0" width="17" height="4" rx="2" fill="#fff"/>'+
        '<path d="M26 24c-4-10 2-20 14-18 8 1 12 10 8 18z" fill="#8b5a2b" stroke="#0b0518" stroke-width="1.5"/>'+     // sack
      '</g>'+
      deer(140,'')+deer(210,'l2')+'<g class="xm-s4">'+deer(280,'')+'</g>'+
      '<g transform="translate(350 0)">'+deer(0,'l2').replace('<g transform="translate(0 0)">','<g>')+'<circle class="xm-nose" cx="63" cy="15" r="3.2" fill="#ff1f3d" style="filter:drop-shadow(0 0 5px #ff1f3d)"/></g>'+
    '</svg>';
  }
  function sleigh(){
    var s = el('div','xm-sleigh'); s.innerHTML = sleighSVG(); document.body.appendChild(s);
    var W, start, dur, y0, flying = false;
    function launch(){
      W = s.offsetWidth; y0 = Math.max(60, innerHeight * (0.1 + Math.random()*0.16));
      dur = Math.max(9000, innerWidth * 11); start = performance.now(); flying = true; requestAnimationFrame(step);
    }
    function step(t){
      if(!flying) return;
      var p = (t - start)/dur; if(p >= 1){ flying = false; s.style.transform = 'translate(-200%,0)'; setTimeout(launch, 22000 + Math.random()*14000); return }
      var x = -W + p*(innerWidth + W*2), y = y0 + Math.sin(p*Math.PI*3)*14 - p*30;
      s.style.transform = 'translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) rotate('+(-3+Math.cos(p*Math.PI*3)*2).toFixed(2)+'deg)';
      requestAnimationFrame(step);
    }
    s.style.transform = 'translate(-200%,0)';
    setTimeout(launch, 3500);
  }

  /* ---------- snow you can pop ---------- */
  function snow(){
    var cv = el('canvas','xm-snow'); cv.setAttribute('aria-hidden','true'); document.body.appendChild(cv);
    var ctx = cv.getContext('2d'), flakes = [], bits = [], rings = [], W = 0, H = 0, dpr = 1;
    // The canvas covers the tallest the screen gets (phones grow/shrink the screen while scrolling as the address
    // bar hides), so scrolling never resizes it. It only resizes when the width really changes (rotating the phone).
    function size(force){
      var w = document.documentElement.clientWidth, h = Math.max(innerHeight, document.documentElement.clientHeight, (window.visualViewport && visualViewport.height) || 0);
      if(!force && w === W && h <= H) return;
      var grew = h > H; W = w; H = Math.max(h, force ? 0 : H); if(force) H = h;
      dpr = Math.min(W < 600 ? 1.5 : 2, window.devicePixelRatio || 1);
      cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr); cv.style.width = W+'px'; cv.style.height = H+'px';
      ctx.setTransform(dpr,0,0,dpr,0,0);
      if(!grew) flakes.forEach(function(f){ if(f.x > W) f.x = Math.random()*W });
    }
    size(true);
    var rt; addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ size(false) }, 200) });

    // each flake look is drawn once (with its glow) and then just copied, which is cheap even while scrolling
    var SPR = {};
    function sprite(kind, r){
      var k = kind + Math.round(r*2); if(SPR[k]) return SPR[k];
      var pad = 10, R = (kind==='star' ? r*1.7 : r) + pad, c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = c.height = Math.ceil(R*2*dpr); x.scale(dpr,dpr); x.translate(R,R);
      if(kind==='star'){
        x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 1.4; x.lineCap = 'round'; x.shadowColor = '#22f0ff'; x.shadowBlur = 8;
        for(var i=0;i<6;i++){ x.rotate(Math.PI/3); x.beginPath(); x.moveTo(0,0); x.lineTo(0,-r*1.6); x.moveTo(0,-r*.9); x.lineTo(r*.5,-r*1.3); x.moveTo(0,-r*.9); x.lineTo(-r*.5,-r*1.3); x.stroke() }
      } else {
        x.fillStyle = 'rgba(255,255,255,.9)'; x.shadowColor = 'rgba(255,255,255,.8)'; x.shadowBlur = 6; x.beginPath(); x.arc(0,0,r,0,Math.PI*2); x.fill();
      }
      return SPR[k] = { c:c, R:R };
    }

    var N = W < 600 ? 38 : 70;
    function flake(top){ var r = 2 + Math.random()*Math.random()*7, star = r > 4.6;
      return { x:Math.random()*W, y: top ? -12 - Math.random()*innerHeight*0.3 : Math.random()*innerHeight, r:r, vy:.35 + r*.12 + Math.random()*.35,
               sw:Math.random()*Math.PI*2, ss:.006 + Math.random()*.014, rot:Math.random()*6, star:star, s:sprite(star ? 'star' : 'dot', r) } }
    for(var i=0;i<N;i++) flakes.push(flake(false));

    function pop(f){
      var cols = ['#fff','#22f0ff','#ff2bd6','#ffe14d'];
      for(var k=0;k<12;k++){ var a = Math.PI*2*k/12 + Math.random()*.3, v = 1.5 + Math.random()*2.6;
        bits.push({ x:f.x, y:f.y, vx:Math.cos(a)*v, vy:Math.sin(a)*v, life:1, c:cols[k%4], r:1.2+Math.random()*1.8 }) }
      rings.push({ x:f.x, y:f.y, r:f.r, life:1 });
      kick();
    }
    // tap / click anywhere near a flake pops it; the page under it still gets the tap
    document.addEventListener('pointerdown', function(e){
      var best = -1, bd = 30*30;
      for(var i=0;i<flakes.length;i++){ var dx = flakes[i].x-e.clientX, dy = flakes[i].y-e.clientY, dd = dx*dx+dy*dy; if(dd < bd){ bd = dd; best = i } }
      if(best > -1){ pop(flakes[best]); flakes[best] = flake(true) }
    }, { passive:true, capture:true });

    var running = !still, looping = false, last = 0;
    function kick(){ if(!looping && !document.hidden){ looping = true; last = 0; requestAnimationFrame(frame) } }
    function frame(t){
      // move by elapsed time (60 steps a second), so a slow frame while scrolling doesn't make the snow jump or crawl
      var k = last ? Math.min(3, (t - last) / 16.67) : 1; last = t;
      var bottom = innerHeight + 14;
      ctx.clearRect(0,0,W,H);
      for(var i=0;i<flakes.length;i++){ var f = flakes[i];
        if(running){ f.sw += f.ss*k; f.y += f.vy*k; f.x += Math.sin(f.sw)*.6*k; f.rot += .004*k; if(f.y > bottom) flakes[i] = f = flake(true) }
        if(f.star){ ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.drawImage(f.s.c, -f.s.R, -f.s.R, f.s.R*2, f.s.R*2); ctx.restore() }
        else ctx.drawImage(f.s.c, f.x - f.s.R, f.y - f.s.R, f.s.R*2, f.s.R*2);
      }
      for(i=bits.length-1;i>=0;i--){ var b = bits[i]; b.x += b.vx*k; b.y += b.vy*k; b.vy += .08*k; b.vx *= Math.pow(.97,k); b.life -= .03*k;
        if(b.life<=0){ bits.splice(i,1); continue } ctx.globalAlpha = b.life; ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill() }
      for(i=rings.length-1;i>=0;i--){ var r = rings[i]; r.r += 2.4*k; r.life -= .06*k;
        if(r.life<=0){ rings.splice(i,1); continue } ctx.globalAlpha = r.life; ctx.strokeStyle = '#22f0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x,r.y,r.r,0,Math.PI*2); ctx.stroke() }
      ctx.globalAlpha = 1;
      if((running || bits.length || rings.length) && !document.hidden) requestAnimationFrame(frame); else looping = false;
    }
    document.addEventListener('visibilitychange', function(){ if(!document.hidden && running) kick() });
    if(running) kick(); else { looping = true; frame(performance.now()) }
  }

  function init(){
    var st = el('style'); st.textContent = css; document.head.appendChild(st);
    lights(); hat(); snow(); if(!still) sleigh();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
