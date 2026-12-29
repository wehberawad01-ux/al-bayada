/* Al-Bayada account side menu.
   Put <button type="button" class="abm-burger" data-ab-menu aria-label="Open account menu"><span></span></button>
   next to the logo and include this script. If a page has no button, the script adds one next to the header logo.
   It builds the slide-in "Your account" panel (the hanging Al-Bayada card), reads the Supabase login, shows the balance. */
(function(){
  var SUPABASE_URL = "https://omurffwapvyetkecisgt.supabase.co";
  var SUPABASE_ANON_KEY = "sb_publishable_uWOJv4_lNj_grVI01JI3cA_axTTI90o";
  var WA = "96171799990";
  var GROUP = "https://chat.whatsapp.com/ChLJhR46OD8Hm18FhZlVvU"; // WhatsApp community invite link

  /* palette: page #0b0b10 · raised #14141d · line #23232f · mint card #25d3a0 · card ink #04261c · muted #b9b9c6 */
  var css = [
'.abm-ov{position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,.62);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}',
'.abm-ov.on{opacity:1;visibility:visible}',
'.abm{position:fixed;top:0;left:0;bottom:0;z-index:1001;width:min(360px,90vw);display:flex;flex-direction:column;overflow-y:auto;overscroll-behavior:contain;',
' padding:max(14px,env(safe-area-inset-top,0px)) 18px max(18px,env(safe-area-inset-bottom,0px)) max(18px,env(safe-area-inset-left,0px));',
' background:#0b0b10;border-right:1px solid #23232f;box-shadow:24px 0 60px rgba(0,0,0,.55);color:#fff;',
' font:400 16px/1.4 "Segoe UI",system-ui,-apple-system,Arial,sans-serif;transform:translateX(-102%);transition:transform .42s cubic-bezier(.2,.9,.25,1),visibility .42s;visibility:hidden}',
'.abm.on{transform:none;visibility:visible}',
'.abm *{box-sizing:border-box;margin:0}',
'.abm [hidden]{display:none!important}',
/* top row */
'.abm .abm-top{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px}',
'.abm .abm-title{font-size:1rem;font-weight:700;color:#b9b9c6}',
'.abm .abm-x{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;border:1px solid #23232f;background:transparent;color:#b9b9c6;cursor:pointer;padding:0}',
'.abm .abm-x svg{width:18px;height:18px;stroke:currentColor;stroke-width:2;stroke-linecap:round;fill:none}',
'.abm .abm-x:hover{color:#fff;border-color:#3a3a4a}',
/* the hook the card hangs on */
'.abm .abm-hook{position:relative;height:30px;margin-top:8px}',
'.abm .abm-hook::before{content:"";position:absolute;left:-18px;right:-18px;top:7px;height:2px;background:#23232f}',
'.abm .abm-hook::after{content:"";position:absolute;left:50%;top:6px;width:4px;height:41px;margin-left:-2px;border-radius:0 0 3px 3px;background:linear-gradient(90deg,#3d404c,#6b6f7d 50%,#3d404c);z-index:3}',
/* the card */
'.abm .abm-card{--cf:#25d3a0;--ci:#04261c;--cl:rgba(4,38,28,.075);--ce:transparent;position:relative;z-index:2;border-radius:18px;padding:16px 16px 15px;color:var(--ci);cursor:pointer;transform-origin:50% 18px;',
' background:radial-gradient(130% 100% at 100% 100%,rgba(255,255,255,.26),transparent 55%),repeating-radial-gradient(circle at 108% 118%,transparent 0 7px,var(--cl) 7px 8px),var(--cf);',
' box-shadow:0 0 0 1px var(--ce),inset 0 1px 0 rgba(255,255,255,.4),inset 0 -1px 0 rgba(0,0,0,.2),0 12px 22px -12px rgba(0,0,0,.8);transition:background-color .35s,color .35s}',
'.abm .abm-hole{position:absolute;left:50%;top:11px;width:40px;height:12px;margin-left:-20px;border-radius:99px;background:#0b0b10;box-shadow:inset 0 2px 3px rgba(0,0,0,.7),0 1px 0 rgba(255,255,255,.35)}',
'.abm .abm-c-top{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:28px}',
'.abm .abm-owner{padding:3px 10px;border-radius:99px;background:var(--ci);color:var(--cf);font-size:.74rem;font-weight:800;letter-spacing:.4px}',
'.abm .abm-c-id{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center;margin-top:12px}',
'.abm .abm-c-id>div{min-width:0}',
'.abm .abm-photo{width:74px;height:92px;border-radius:10px;display:grid;place-items:center;overflow:hidden;background:var(--ci);color:var(--cf);font:400 2.5rem/1 Impact,"Arial Black",sans-serif;box-shadow:0 0 0 3px rgba(255,255,255,.4),0 4px 10px -4px rgba(0,0,0,.45)}',
'.abm .abm-photo img{width:100%;height:100%;object-fit:cover;display:block}',
'.abm .abm-photo svg{width:46px;height:46px;fill:var(--cf);margin-top:14px}',
'.abm .abm-c-logo{display:block;width:109px;height:28px;background:currentColor;opacity:.9;-webkit-mask:url(logo-white.svg) left center/contain no-repeat;mask:url(logo-white.svg) left center/contain no-repeat}',
'.abm .abm-c-name{font:400 1.5rem/1.05 Impact,"Arial Black","Haettenschweiler",sans-serif;letter-spacing:.4px;overflow-wrap:anywhere}',
'.abm .abm-c-line{margin-top:4px;font-size:.84rem;opacity:.78;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.abm .abm-c-line.wrap{white-space:normal}',
'.abm .abm-c-bot{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-top:14px}',
'.abm .abm-c-id .abm-foil{margin-top:9px}',
'.abm .abm-foil{display:inline-block;padding:4px 10px;border-radius:6px;color:#25272d;font-size:.82rem;font-weight:700;letter-spacing:1px;font-variant-numeric:tabular-nums;white-space:nowrap;',
' background:linear-gradient(100deg,#a4a8b1,#f1f2f5 38%,#b7bac3 58%,#e4e6ea 80%,#a9adb6);box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}',
'.abm .abm-since{display:block;font-size:.78rem;opacity:.75}',
'.abm .abm-c-bal{text-align:right;flex:none}',
'.abm .abm-c-bal small{display:block;font-size:.78rem;opacity:.75}',
'.abm .abm-c-bal b{display:block;font:400 2.1rem/1 Impact,"Arial Black",sans-serif;letter-spacing:.5px;font-variant-numeric:tabular-nums}',
'.abm.on .abm-card{animation:abm-swing 1.15s .22s cubic-bezier(.3,.6,.4,1) both}',
'.abm .abm-card.again{animation:abm-swing .9s cubic-bezier(.3,.6,.4,1) both}',
'@keyframes abm-swing{0%{transform:rotate(-7deg)}28%{transform:rotate(4.5deg)}52%{transform:rotate(-2.2deg)}74%{transform:rotate(1deg)}100%{transform:rotate(0)}}',
/* actions under the card */
'.abm .abm-colors{padding:6px 12px 12px}',
'.abm button.abm-navb{width:100%;font:inherit;font-weight:600;background:none;border:0;cursor:pointer;text-align:left}',
'.abm .abm-navb .abm-chev{margin-left:auto;width:18px;height:18px;transition:transform .2s}',
'.abm .abm-navb[aria-expanded="true"]{color:#fff}',
'.abm .abm-navb[aria-expanded="true"] .abm-chev{transform:rotate(180deg)}',
'.abm .abm-navb .abm-dot{width:16px;height:16px;border-radius:50%;background:var(--dot,#25d3a0);box-shadow:0 0 0 1px rgba(255,255,255,.25)}',
'.abm .abm-sws{display:flex;justify-content:space-between;gap:6px}',
'.abm .abm-sw{width:28px;height:28px;border-radius:50%;padding:0;cursor:pointer;background:var(--sw);border:1px solid rgba(255,255,255,.18);box-shadow:inset 0 -3px 0 rgba(0,0,0,.18);transition:transform .15s}',
'.abm .abm-sw:hover{transform:scale(1.12)}',
'.abm .abm-sw[aria-pressed="true"]{box-shadow:0 0 0 2px #0b0b10,0 0 0 4px #fff}',
'.abm .abm-acts{position:relative;z-index:4;display:flex;gap:8px;margin-top:14px}',
'.abm .abm-b{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:10px 14px;border-radius:99px;font:700 .95rem "Segoe UI",system-ui,Arial,sans-serif;text-decoration:none;cursor:pointer;border:1px solid #2c2c3a;background:transparent;color:#fff}',
'.abm .abm-b:hover{border-color:#4a4a5c}',
'.abm .abm-b.main{background:#fff;border-color:#fff;color:#0b0b10}',
'.abm .abm-b.main:hover{background:#dff8ef;border-color:#dff8ef}',
'.abm .abm-b.quiet{flex:0 0 auto;color:#b9b9c6}',
'.abm .abm-b.quiet:hover{color:#ff8592;border-color:#5a2a33}',
'.abm .abm-b[disabled]{opacity:.6;cursor:default}',
/* page links */
'.abm .abm-nav{display:flex;flex-direction:column;gap:2px;margin-top:22px;padding-top:14px;border-top:1px solid #23232f;font-size:1rem;color:#b9b9c6}',
'.abm .abm-nav a,.abm .abm-nav .abm-navb{position:relative;display:flex;align-items:center;gap:14px;min-height:48px;padding:10px 12px;border-radius:12px;color:#b9b9c6;text-decoration:none;font-weight:600}',
'.abm .abm-nav a:hover,.abm .abm-nav .abm-navb:hover{color:#fff;background:#14141d}',
'.abm .abm-nav a.cur{color:#fff}',
'.abm .abm-nav a.cur::before{content:"";position:absolute;left:0;top:12px;bottom:12px;width:3px;border-radius:3px;background:#25d3a0}',
'.abm .abm-nav a.cur svg{stroke:#25d3a0}',
'.abm .abm-nav svg{flex:none;width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
'.abm .abm-nav a.adm{color:#ffb38a}',
'.abm .abm-nav a.adm:hover{background:#ff8a3d14}',
/* help line */
'.abm .abm-help{margin-top:auto;padding-top:22px;font-size:.88rem;color:#8d8d9c}',
'.abm .abm-help a{display:inline-flex;align-items:center;gap:7px;color:#25d3a0;font-weight:700;text-decoration:none}',
'.abm .abm-help a:hover{text-decoration:underline}',
'.abm .abm-help svg{width:18px;height:18px;fill:currentColor}',
'.abm a:focus-visible,.abm button:focus-visible{outline:2px solid #25d3a0;outline-offset:2px}',
/* the menu button that opens it, used on every page */
'.abm-burger{position:relative;display:inline-block;width:44px;height:44px;flex:none;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);cursor:pointer;padding:0;vertical-align:middle;-webkit-tap-highlight-color:transparent}',
'.abm-burger:hover{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.26)}',
'.abm-burger span,.abm-burger span::before,.abm-burger span::after{position:absolute;left:12px;height:2px;border-radius:2px;background:#fff;transition:width .25s ease}',
'.abm-burger span{top:21px;width:20px}',
'.abm-burger span::before,.abm-burger span::after{content:"";left:0}',
'.abm-burger span::before{top:-6px;width:20px}',
'.abm-burger span::after{top:6px;width:11px;background:#25d3a0}',
'.abm-burger:hover span::after,.abm-burger[aria-expanded="true"] span::after{width:20px}',
'.abm-burger:focus-visible{outline:2px solid #25d3a0;outline-offset:2px}',
'.abm-brand{display:flex;align-items:center;gap:12px;min-width:0}',
'.abm-float{position:fixed;top:max(12px,env(safe-area-inset-top,0px));left:max(12px,env(safe-area-inset-left,0px));z-index:998;background:rgba(11,11,16,.8)}',
'body.abm-lock{overflow:hidden}',
/* admin shortcut (only for the admin account) */
'.abm-adm{position:fixed;left:max(16px,env(safe-area-inset-left,0px));bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:999;display:flex;align-items:center;gap:8px;padding:11px 16px;border-radius:99px;background:linear-gradient(135deg,#ff8a3d,#ff2bd6);color:#fff;font:800 .92rem "Segoe UI",system-ui,Arial,sans-serif;text-decoration:none;box-shadow:0 8px 26px rgba(255,43,214,.4);border:2px solid rgba(255,255,255,.25);transition:transform .2s}',
'.abm-adm:hover{transform:translateY(-3px)}',
'.abm-adm:focus-visible{outline:2px solid #fff;outline-offset:3px}',
/* WhatsApp group invite, shown like a phone notification when someone enters the site */
'.abn{position:fixed;z-index:990;top:max(76px,calc(env(safe-area-inset-top,0px) + 70px));right:max(16px,env(safe-area-inset-right,0px));width:min(360px,calc(100vw - 24px));',
' display:grid;grid-template-columns:auto 1fr auto;gap:4px 12px;align-items:start;padding:14px 12px 14px 14px;border-radius:18px;',
' background:rgba(20,20,29,.94);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid #2c2c3a;box-shadow:0 18px 40px -10px rgba(0,0,0,.7);',
' color:#fff;font:400 15px/1.35 "Segoe UI",system-ui,-apple-system,Arial,sans-serif;transform:translateY(-14px) scale(.98);opacity:0;visibility:hidden;transition:transform .45s cubic-bezier(.2,.9,.25,1.2),opacity .3s,visibility .3s}',
'.abn.on{transform:none;opacity:1;visibility:visible}',
'.abn *{box-sizing:border-box;margin:0}',
'.abn-ic{grid-row:span 2;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:#25d366;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}',
'.abn-ic svg{width:24px;height:24px;fill:#fff}',
'.abn-top{display:flex;align-items:baseline;gap:8px;min-width:0}',
'.abn-top b{font-size:.95rem;font-weight:700}',
'.abn-top small{color:#8d8d9c;font-size:.78rem}',
'.abn-x{grid-row:span 2;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;border:0;background:#262634;color:#b9b9c6;cursor:pointer;padding:0}',
'.abn-x:hover{background:#34344a;color:#fff}',
'.abn-x svg{width:14px;height:14px;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;fill:none}',
'.abn-msg{grid-column:2;color:#c9c9d6;font-size:.9rem}',
'.abn-go{grid-column:2;justify-self:start;margin-top:8px;padding:8px 14px;border-radius:99px;background:#25d366;color:#04210f;font-weight:800;font-size:.88rem;text-decoration:none}',
'.abn-go:hover{background:#3be37a}',
'.abn a:focus-visible,.abn button:focus-visible{outline:2px solid #25d366;outline-offset:2px}',
'@media (max-width:520px){.abn{left:12px;right:12px;width:auto;top:max(70px,calc(env(safe-area-inset-top,0px) + 64px))}}',
'@media (prefers-reduced-motion:reduce){.abn{transition:opacity .2s,visibility .2s;transform:none}}',
'@media (prefers-reduced-motion:reduce){.abm,.abm-ov,.abm-burger span::after{transition:none}.abm.on .abm-card,.abm .abm-card.again{animation:none}}',
/* site footer, on every page */
'.abf{position:relative;z-index:5;clear:both;margin:60px 0 0;padding:38px 4px max(26px,env(safe-area-inset-bottom,0px));background:#07070b;box-shadow:0 0 0 100vmax #07070b;clip-path:inset(0 -100vmax);border-top:1px solid #23232f;color:#b9b9c6;font:400 15px/1.5 "Segoe UI",system-ui,-apple-system,Arial,sans-serif;text-align:start}',
'.abf *{box-sizing:border-box;margin:0}',
'.abf-in{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:28px}',
'.abf-logo{font-weight:800;font-size:1.35rem;color:#fff;text-decoration:none}.abf-logo b{color:#25d3a0}',
'.abf-about{margin-top:10px;max-width:34ch;font-size:.92rem}',
'.abf-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}',
'.abf-wa,.abf-lang{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:8px 14px;border-radius:99px;font:700 .9rem "Segoe UI",system-ui,Arial,sans-serif;text-decoration:none;cursor:pointer}',
'.abf-wa{background:#25d366;color:#04210f;border:0}.abf-wa:hover{background:#3be37a}.abf-wa svg{width:18px;height:18px;fill:currentColor}',
'.abf-lang{background:transparent;color:#fff;border:1px solid #2c2c3a}.abf-lang:hover{border-color:#4a4a5c}',
'.abf h4{color:#fff;font-size:.95rem;font-weight:700;margin-bottom:10px}',
'.abf ul{list-style:none;padding:0;display:grid;gap:7px}',
'.abf ul a{color:#b9b9c6;text-decoration:none;font-size:.92rem}.abf ul a:hover{color:#fff;text-decoration:underline}',
'.abf-bot{max-width:1180px;margin:30px auto 0;padding-top:18px;border-top:1px solid #1c1c26;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font-size:.84rem;color:#7c7c8c}',
'.abf a:focus-visible,.abf button:focus-visible{outline:2px solid #25d3a0;outline-offset:2px}',
'@media (max-width:820px){.abf-in{grid-template-columns:1fr 1fr}.abf-in>div:first-child{grid-column:1/-1}}',
'@media (max-width:380px){.abf-in{grid-template-columns:1fr}}',
/* renewal reminder: same look as a phone notification, amber */
'.abr{position:fixed;z-index:991;bottom:max(16px,env(safe-area-inset-bottom,0px));right:max(16px,env(safe-area-inset-right,0px));width:min(380px,calc(100vw - 24px));display:grid;grid-template-columns:auto 1fr auto;gap:4px 12px;align-items:start;',
' padding:14px 12px 14px 14px;border-radius:18px;background:rgba(28,22,8,.96);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid #ffc24b66;box-shadow:0 18px 40px -10px rgba(0,0,0,.7);',
' color:#fff;font:400 15px/1.35 "Segoe UI",system-ui,-apple-system,Arial,sans-serif;transform:translateY(14px);opacity:0;visibility:hidden;transition:transform .45s cubic-bezier(.2,.9,.25,1.2),opacity .3s,visibility .3s}',
'.abr.on{transform:none;opacity:1;visibility:visible}',
'.abr *{box-sizing:border-box;margin:0}',
'.abr-ic{grid-row:span 2;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:#ffc24b;font-size:1.3rem}',
'.abr b{font-size:.95rem}',
'.abr-msg{grid-column:2;color:#e9dcc0;font-size:.9rem}',
'.abr-go{grid-column:2;justify-self:start;margin-top:8px;padding:8px 14px;border-radius:99px;background:#ffc24b;color:#2a1d00;font-weight:800;font-size:.88rem;text-decoration:none}',
'.abr-go:hover{background:#ffd47a}',
'.abr-x{grid-row:span 2;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;border:0;background:#3a3020;color:#e9dcc0;cursor:pointer;padding:0}',
'.abr-x svg{width:14px;height:14px;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;fill:none}',
'.abr a:focus-visible,.abr button:focus-visible{outline:2px solid #ffc24b;outline-offset:2px}',
'.abm .abm-badge{margin-inline-start:auto;min-width:22px;height:22px;padding:0 6px;border-radius:99px;background:#ffc24b;color:#2a1d00;font-size:.75rem;font-weight:800;display:grid;place-items:center}',
'@media (max-width:520px){.abr{left:12px;right:12px;width:auto}}',
'@media (prefers-reduced-motion:reduce){.abr{transition:opacity .2s,visibility .2s;transform:none}}'
  ].join('\n');

  var ICON = {
    home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
    pay:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/></svg>',
    ord:'<svg viewBox="0 0 24 24"><path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
    admin:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    star:'<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    about:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    paint:'<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 100 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16a5 5 0 005-5c0-4.1-4-7.5-9-7.5z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="14.5" cy="7" r="1.2"/></svg>',
    globe:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>',
    chev:'<svg class="abm-chev" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
    x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    guest:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4 20.5c.8-4 4-6.2 8-6.2s7.2 2.2 8 6.2z"/></svg>',
    wa:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>'
  };

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]}) }
  // member number from the database: the owner is No. 1, members count up from 101 in sign-up order
  var MK = 'ab_member_no';
  function knownNo(uid){ try{ var o = JSON.parse(localStorage.getItem(MK)||'null'); if(o && o.id===uid) return o.no }catch(e){} return null }
  function showNo(uid, n){
    try{ localStorage.setItem(MK, JSON.stringify({id:uid, no:n})) }catch(e){}
    var el = document.getElementById('abNo'); if(el) el.textContent = 'ID No. ' + n;
    var ow = document.getElementById('abOwner'); if(ow) ow.hidden = n !== 1;
  }
  function page(){ var p = location.pathname.split('/').pop() || 'index.html'; return p }
  function money(v){ return '$' + (Number(v)||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}) }

  // every page gets the menu button: if the page has none, put one next to the header logo
  function ensureButton(){
    if(document.querySelector('[data-ab-menu]')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'abm-burger'; b.setAttribute('data-ab-menu',''); b.setAttribute('aria-label','Open account menu');
    b.innerHTML = '<span></span>';
    var logo = document.querySelector('header .logo') || document.querySelector('.logo');
    if(logo && logo.parentNode){
      var wrap = document.createElement('div'); wrap.className = 'abm-brand';
      logo.parentNode.insertBefore(wrap, logo); wrap.appendChild(b); wrap.appendChild(logo);
    } else { b.classList.add('abm-float'); document.body.appendChild(b) }
  }

  function build(){
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    ensureButton();
    var ov = document.createElement('div'); ov.className = 'abm-ov';
    var nav = document.createElement('aside');
    nav.className = 'abm'; nav.id = 'abMenu'; nav.setAttribute('aria-label','Your account'); nav.setAttribute('aria-hidden','true'); nav.tabIndex = -1;
    var cur = page();
    function link(href, ic, label){ return '<a href="'+href+'"'+(cur===href?' class="cur" aria-current="page"':'')+'>'+ICON[ic]+'<span>'+label+'</span></a>' }
    nav.innerHTML =
      '<div class="abm-top"><p class="abm-title">Your account</p><button type="button" class="abm-x" aria-label="Close menu">'+ICON.x+'</button></div>'+
      '<div class="abm-hook" aria-hidden="true"></div>'+
      '<div id="abMe"></div>'+
      '<div class="abm-nav" role="navigation" aria-label="Account pages">'+link('index.html','home','Home')+link('my-payments.html','pay','My payments')+link('my-orders.html','ord','My orders').replace('</span></a>','</span><i class="abm-badge" id="abRenewN" hidden></i></a>')+link('reviews.html','star','Reviews')+link('about.html','about','About us')+
        '<button type="button" class="abm-navb" data-ab-lang>'+ICON.globe+'<span lang="'+(isAr()?'en':'ar')+'">'+(isAr()?'English':'عربي')+'</span></button>'+
        '<button type="button" class="abm-navb" id="abColBtn" aria-expanded="false" aria-controls="abColors">'+ICON.paint+'<span>Card color</span><i class="abm-dot" id="abDot" aria-hidden="true"></i>'+ICON.chev+'</button>'+
        '<div class="abm-colors" id="abColors" hidden>'+swatches()+'</div>'+
        '<a href="admin-deposits.html" class="adm" id="abAdmLink" hidden>'+ICON.admin+'<span>Admin panel</span></a></div>'+
      '<p class="abm-help">Questions? <a href="https://wa.me/'+WA+'" target="_blank" rel="noopener">'+ICON.wa+'WhatsApp 71 799 990</a></p>';
    document.body.appendChild(ov); document.body.appendChild(nav);
    guest(); paintDot();
    var colBtn = document.getElementById('abColBtn');
    colBtn.addEventListener('click', function(){
      var on = colBtn.getAttribute('aria-expanded') !== 'true';
      colBtn.setAttribute('aria-expanded', String(on)); document.getElementById('abColors').hidden = !on;
    });

    // tap the card and it swings on its hook again
    nav.addEventListener('click', function(e){
      var sw = e.target.closest && e.target.closest('.abm-sw'); if(sw){ setColor(sw.getAttribute('data-c')); return }
      var c = e.target.closest && e.target.closest('.abm-card'); if(!c) return;
      c.classList.remove('again'); void c.offsetWidth; c.classList.add('again');
    });

    var opener = null;
    function open(btn){
      opener = btn;
      var cb = document.getElementById('abColBtn'); cb.setAttribute('aria-expanded','false'); document.getElementById('abColors').hidden = true;
      var c = nav.querySelector('.abm-card'); if(c) c.classList.remove('again');
      ov.classList.add('on'); nav.classList.add('on'); nav.setAttribute('aria-hidden','false');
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
        var f = [].filter.call(nav.querySelectorAll('a,button'), function(el){ return el.offsetParent !== null });
        if(!f.length) return;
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

  // card colours: [face, ink, pattern lines, edge]
  var COLORS = {
    mint:['Mint','#25d3a0','#04261c','rgba(4,38,28,.075)'],
    gold:['Gold','#f6c646','#3a2a00','rgba(58,42,0,.08)'],
    coral:['Coral','#ff6b8b','#3d0716','rgba(61,7,22,.09)'],
    sky:['Sky','#4cc9ff','#03202c','rgba(3,32,44,.08)'],
    lilac:['Lilac','#b9a2ff','#1f1142','rgba(31,17,66,.09)'],
    pearl:['Pearl','#eceef2','#14141d','rgba(20,20,29,.06)'],
    midnight:['Midnight','#1e1e2b','#f2f2f7','rgba(255,255,255,.05)','#34344a']
  };
  var CK = 'ab_card_color', picked = false, me = null;
  function curColor(){ try{ var k = localStorage.getItem(CK); if(COLORS[k]) return k }catch(e){} return 'mint' }
  function vars(k){ var c = COLORS[k]; return '--cf:'+c[1]+';--ci:'+c[2]+';--cl:'+c[3]+';--ce:'+(c[4]||'transparent') }
  function card(inner, label){
    return '<div class="abm-card" role="group" aria-label="'+esc(label)+'" style="'+vars(curColor())+'"><span class="abm-hole" aria-hidden="true"></span>'+inner+'</div>';
  }
  function swatches(){
    var k = curColor(), h = '';
    for(var key in COLORS) h += '<button type="button" class="abm-sw" data-c="'+key+'" style="--sw:'+COLORS[key][1]+'" aria-label="'+COLORS[key][0]+'" aria-pressed="'+(key===k)+'"></button>';
    return '<div class="abm-sws" role="group" aria-label="Card color">'+h+'</div>';
  }
  function paintDot(){ var d = document.getElementById('abDot'); if(d) d.style.setProperty('--dot', COLORS[curColor()][1]) }
  function setColor(k){
    if(!COLORS[k]) return; picked = true;
    try{ localStorage.setItem(CK, k) }catch(e){}
    var c = document.querySelector('.abm .abm-card');
    if(c){ c.setAttribute('style', vars(k)); c.classList.remove('again'); void c.offsetWidth; c.classList.add('again') }
    document.querySelectorAll('.abm .abm-sw').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-c')===k)) });
    paintDot();
    // logged in: save it on the account so the card keeps its colour on every device
    if(me) client().then(function(cl){ if(cl) cl.auth.updateUser({data:{card_color:k}}) });
  }

  function guest(){
    me = null;
    document.getElementById('abMe').innerHTML =
      card(
        '<div class="abm-c-top"><span class="abm-c-logo" role="img" aria-label="Al-Bayada"></span></div>'+
        '<div class="abm-c-id"><span class="abm-photo">'+ICON.guest+'</span><div>'+
          '<p class="abm-c-name">Guest</p>'+
          '<p class="abm-c-line wrap">Log in to see your balance, payments and orders.</p>'+
          '<span class="abm-foil">Log in to reveal</span>'+
        '</div></div>',
        'Al-Bayada guest card'
      )+
      '<div class="abm-acts"><a class="abm-b main" href="login.html?next='+encodeURIComponent(page())+'">Log in</a><a class="abm-b" href="login.html?mode=signup&next='+encodeURIComponent(page())+'">Sign up</a></div>';
  }

  var shownBal = null;
  function showUser(u){
    var md = u.user_metadata || {};
    var name = md.full_name || md.name || (u.email||'').split('@')[0] || 'Member';
    var pic = md.avatar_url || md.picture;
    var since = u.created_at ? new Date(u.created_at).toLocaleDateString('en-GB',{month:'short',year:'numeric'}) : '';
    var no = knownNo(u.id);
    me = u;
    if(!picked && COLORS[md.card_color]){ try{ localStorage.setItem(CK, md.card_color) }catch(e){} }
    document.getElementById('abMe').innerHTML =
      card(
        '<div class="abm-c-top"><span class="abm-c-logo" role="img" aria-label="Al-Bayada"></span><span class="abm-owner" id="abOwner"'+(no===1?'':' hidden')+'>Owner</span></div>'+
        '<div class="abm-c-id"><span class="abm-photo">'+(pic ? '<img src="'+esc(pic)+'" alt="Profile photo" referrerpolicy="no-referrer">' : '<span aria-hidden="true">'+esc((name[0]||'A').toUpperCase())+'</span>')+'</span><div>'+
          '<p class="abm-c-name">'+esc(name)+'</p>'+
          '<p class="abm-c-line" title="'+esc(u.email||'')+'">'+esc(u.email||'')+'</p>'+
          (md.phone ? '<p class="abm-c-line">'+esc(md.phone)+'</p>' : '')+
          '<span class="abm-foil" id="abNo">ID No. '+(no || '–')+'</span>'+
        '</div></div>'+
        '<div class="abm-c-bot"><span class="abm-since">'+(since ? 'Member since '+esc(since) : '')+'</span>'+
        '<div class="abm-c-bal"><small>Balance</small><b id="abBalV">'+money(shownBal||0)+'</b></div></div>',
        'Al-Bayada card of '+name
      )+
      '<div class="abm-acts"><a class="abm-b main" href="deposit.html">Add balance</a><button type="button" class="abm-b quiet" id="abOut">Log out</button></div>';
    document.getElementById('abOut').onclick = async function(){
      this.disabled = true; this.textContent = 'Logging out…';
      var c = await client(); if(c) await c.auth.signOut();
      try{ localStorage.removeItem('sb-omurffwapvyetkecisgt-auth-token') }catch(e){}
      location.href = 'index.html';
    };
  }


  function isAr(){ return !!(window.ABLang && window.ABLang.lang === 'ar') }
  function setLang(l){ if(window.ABLang && window.ABLang.set) window.ABLang.set(l); else { try{ localStorage.setItem('ab_lang', l) }catch(e){} location.reload() } }
  document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-ab-lang]'); if(b){ e.preventDefault(); setLang(isAr() ? 'en' : 'ar') } });

  // footer on every page (not the admin panel)
  function footer(){
    if(page()==='admin-deposits.html' || document.querySelector('.abf')) return;
    var f = document.createElement('footer'); f.className = 'abf';
    function li(h, t){ return '<li><a href="'+h+'">'+t+'</a></li>' }
    f.innerHTML =
      '<div class="abf-in">'+
        '<div><a class="abf-logo" href="index.html"><img src="logo.svg" alt="Al-Bayada" width="156" height="40" style="display:block;width:156px;height:auto"></a>'+
          '<p class="abf-about">Streaming, music, AI tools, game top-ups and gift cards. Add balance with Whish and order any time.</p>'+
          '<div class="abf-btns"><a class="abf-wa" href="https://wa.me/'+WA+'" target="_blank" rel="noopener">'+ICON.wa+'<span>WhatsApp 71 799 990</span></a>'+
          '<button type="button" class="abf-lang" data-ab-lang>🌐 <span lang="'+(isAr()?'en':'ar')+'">'+(isAr()?'English':'عربي')+'</span></button></div></div>'+
        '<div><h4>Services</h4><ul>'+li('streaming.html','Streaming')+li('music.html','Music')+li('ai-education.html','Gets the Work Done')+li('games.html','Games')+li('gift-cards.html','Gift Cards')+'</ul></div>'+
        '<div><h4>Your account</h4><ul>'+li('my-orders.html','My orders')+li('my-payments.html','My payments')+li('deposit.html','Add balance')+li('about.html','About us')+'</ul></div>'+
        '<div><h4>Help</h4><ul>'+li('reviews.html','Customer reviews')+li('replacement.html','Replacement policy')+li('terms.html','Terms of service')+li('privacy.html','Privacy policy')+li('community.html','WhatsApp community')+'</ul></div>'+
      '</div>'+
      '<div class="abf-bot"><span>© '+new Date().getFullYear()+' Al-Bayada · Lebanon</span><span>All prices in USD</span></div>';
    document.body.appendChild(f);
  }

  // renewal reminder: subscriptions that end in the next 5 days (or ended in the last 3) and weren't renewed
  var RNK = 'ab_renew_hide';
  function daysLeft(t){ return Math.ceil((new Date(t) - Date.now()) / 864e5) }
  function whenText(d){ return d < 0 ? 'ended '+(-d)+' day'+(d===-1?'':'s')+' ago' : d === 0 ? 'ends today' : d === 1 ? 'ends tomorrow' : 'ends in '+d+' days' }
  async function renewals(c){
    var r = await c.from('orders').select('id,service,details,item_key,status,expires_at,created_at').neq('status','cancelled').order('created_at',{ascending:false}).limit(200);
    if(r.error || !r.data) return;
    var due = r.data.filter(function(o){
      if(o.status!=='completed' || !o.expires_at) return false;
      var d = daysLeft(o.expires_at); if(d > 5 || d < -3) return false;
      // renewed already? a newer order for the same service
      return !r.data.some(function(x){ return x.id !== o.id && x.service === o.service && new Date(x.created_at) > new Date(o.created_at) });
    });
    var badge = document.getElementById('abRenewN'); if(badge){ badge.hidden = !due.length; badge.textContent = due.length }
    if(!due.length || page()==='my-orders.html') return;
    var hide = {}; try{ hide = JSON.parse(localStorage.getItem(RNK)||'{}') }catch(e){}
    var o = due.filter(function(x){ return !(hide[x.id] > Date.now()) })[0]; if(!o) return;
    if(document.getElementById('abRenew')) return;
    var inv = document.getElementById('abInvite'); if(inv) inv.remove();
    var n = document.createElement('div'); n.className = 'abr'; n.id = 'abRenew'; n.setAttribute('role','status');
    var d = daysLeft(o.expires_at);
    n.innerHTML = '<span class="abr-ic" aria-hidden="true">⏰</span>'+
      '<p><b>Time to renew '+esc(o.service)+'</b></p>'+
      '<button type="button" class="abr-x" aria-label="Close">'+ICON.x+'</button>'+
      '<p class="abr-msg">Your '+esc(o.service)+' '+whenText(d)+'. Renew now so it doesn\'t stop.</p>'+
      '<a class="abr-go" href="my-orders.html#renew-'+o.id+'">Renew now</a>';
    document.body.appendChild(n);
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ n.classList.add('on') }) });
    n.querySelector('.abr-x').onclick = function(){
      hide[o.id] = Date.now() + 864e5; try{ localStorage.setItem(RNK, JSON.stringify(hide)) }catch(e){}
      n.classList.remove('on'); setTimeout(function(){ n.remove() }, 450);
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
  var renewChecked = false;
  async function refresh(){
    var c = await client(); if(!c) return;
    var s = await c.auth.getSession(); var u = s.data.session && s.data.session.user;
    if(!u){ guest(); setAdmin(false); return; }
    showUser(u);
    checkAdmin(c);
    if(!renewChecked){ renewChecked = true; renewals(c).catch(function(){}) }
    var res = await Promise.all([c.rpc('my_balance'), c.rpc('my_member_no')]);
    var b = res[0], m = res[1];
    if(!m.error && m.data) showNo(u.id, Number(m.data));
    shownBal = b.error ? 0 : Number(b.data)||0;
    var el = document.getElementById('abBalV'); if(el) el.textContent = money(shownBal);
  }

  // WhatsApp group invite: once per visit, a few seconds after the page opens. X hides it for 7 days, joining for 60.
  var WAK = 'ab_wa_invite_until';
  function invite(){
    if(page()==='community.html' || page()==='admin-deposits.html') return;
    try{
      if(sessionStorage.getItem('ab_wa_invite_seen')) return;
      if(Number(localStorage.getItem(WAK)||0) > Date.now()) return;
    }catch(e){}
    setTimeout(function(){
      if(document.getElementById('abInvite') || document.getElementById('abRenew')) return;
      var n = document.createElement('div');
      n.className = 'abn'; n.id = 'abInvite'; n.setAttribute('role','status'); n.setAttribute('aria-label','WhatsApp group invite');
      n.innerHTML =
        '<span class="abn-ic">'+ICON.wa+'</span>'+
        '<p class="abn-top"><b>Join the Bayada Gang</b><small>now</small></p>'+
        '<button type="button" class="abn-x" aria-label="Close">'+ICON.x+'</button>'+
        '<p class="abn-msg">Offers, discounts and weekly challenge winners, straight to your WhatsApp. Your number stays private.</p>'+
        '<a class="abn-go" href="'+GROUP+'" target="_blank" rel="noopener">Join the group</a>';
      document.body.appendChild(n);
      try{ sessionStorage.setItem('ab_wa_invite_seen','1') }catch(e){}
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ n.classList.add('on') }) });
      function hide(days){
        try{ localStorage.setItem(WAK, String(Date.now() + days*864e5)) }catch(e){}
        n.classList.remove('on'); setTimeout(function(){ n.remove() }, 450);
      }
      n.querySelector('.abn-x').onclick = function(){ hide(7) };
      n.querySelector('.abn-go').addEventListener('click', function(){ hide(60) });
    }, 2500);
  }

  window.ABMenu = { client: client, refresh: function(){ return refresh() } };

  function init(){
    build();
    footer();
    invite();
    var u = cached(); if(u) showUser(u);
    try{ if(u && localStorage.getItem(ADM_KEY)) setAdmin(true) }catch(e){}
    refresh();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
