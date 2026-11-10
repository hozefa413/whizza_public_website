/* ====== nav: keyboard/click dropdowns + mobile drawer ====== */
(function(){
  /* dropdown click-toggle lives in the original nav script, here we only sync ARIA state */
  var groups=document.querySelectorAll('.topnav-group');
  function syncAria(){groups.forEach(function(o){var b=o.querySelector('.topnav-parent');
    if(b)b.setAttribute('aria-expanded',o.classList.contains('open')?'true':'false');});}
  groups.forEach(function(g){var btn=g.querySelector('.topnav-parent');if(!btn)return;
    btn.setAttribute('aria-haspopup','true');btn.setAttribute('aria-expanded','false');
    btn.addEventListener('click',function(){setTimeout(syncAria,0);});});
  document.addEventListener('click',function(){setTimeout(syncAria,0);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){setTimeout(syncAria,0);
    var m=document.getElementById('mnav');if(m)m.classList.remove('on');}});
  /* selecting a menu item closes the menu immediately, even while the pointer is still over it */
  document.querySelectorAll('.topnav-flyout a').forEach(function(a){
    a.addEventListener('click',function(){
      document.querySelectorAll('.topnav-group').forEach(function(g){
        g.classList.remove('open');g.classList.add('closed');});
      setTimeout(syncAria,0);
    });});
  document.querySelectorAll('.topnav-group').forEach(function(g){
    g.addEventListener('mouseleave',function(){g.classList.remove('closed');});});

  var burger=document.getElementById('navBurger'),mnav=document.getElementById('mnav');
  if(burger&&mnav){burger.addEventListener('click',function(e){e.stopPropagation();
      var on=mnav.classList.toggle('on');burger.setAttribute('aria-expanded',on?'true':'false');});
    mnav.addEventListener('click',function(e){if(e.target.tagName==='A')mnav.classList.remove('on');});
    document.addEventListener('click',function(e){if(!mnav.contains(e.target)&&e.target!==burger)mnav.classList.remove('on');});}
})();
