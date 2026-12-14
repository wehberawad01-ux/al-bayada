/* Al-Bayada language switch (English / Arabic).
   Loaded at the top of every page. In Arabic it turns the page right-to-left and loads ar.js,
   which translates the page text (also text that appears later, like order windows and messages).
   Link to a page in Arabic with ?lang=ar, back to English with ?lang=en. */
(function(){
  var K = 'ab_lang', l = null;
  try{
    var q = (location.search.match(/[?&]lang=(ar|en)\b/) || [])[1];
    if(q) localStorage.setItem(K, q);
    l = localStorage.getItem(K);
  }catch(e){}
  var ar = l === 'ar';
  window.ABLang = {
    lang: ar ? 'ar' : 'en',
    set: function(v){
      try{ localStorage.setItem(K, v) }catch(e){}
      var u = location.href.replace(/([?&])lang=(ar|en)(&|$)/, function(m, a, b, c){ return c ? a : '' });
      if(u === location.href) location.reload(); else location.href = u;
    }
  };
  if(!ar) return;
  var h = document.documentElement;
  h.lang = 'ar'; h.dir = 'rtl'; h.className += ' ab-ar';
  document.write('<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'+
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap">'+
    '<script src="ar.js"><\/script>');
})();
