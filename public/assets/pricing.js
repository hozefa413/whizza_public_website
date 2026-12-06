/* Pricing scope toggle (Individual / Family). Display only: the website sells
   nothing; prices charged are set server-side, never taken from the page.
   External file so the page needs no inline script under the site CSP. */
(function () {
  function setBilling(mode){
    var ind=mode==='ind';
    document.getElementById('bt-ind').classList.toggle('on',ind);
    document.getElementById('bt-fam').classList.toggle('on',!ind);
    document.getElementById('bt-ind').setAttribute('aria-selected',ind);
    document.getElementById('bt-fam').setAttribute('aria-selected',!ind);
    document.querySelectorAll('#pricing .amt').forEach(function(el){
      el.textContent=el.getAttribute(ind?'data-p-ind':'data-p-fam');
    });
    ['pro','adv'].forEach(function(t){
      var u=document.getElementById(t+'-unit'); if(u) u.textContent=ind?'/ application':'/ family';
      var s=document.getElementById(t+'-sub');
      if(s) s.textContent = ind
        ? (t==='pro'?'One applicant, one full review':'One applicant, with expert support')
        : 'Up to 4 applicants — one shared case';
    });
    document.querySelectorAll('#pricing .tier-save').forEach(function(el){
      var txt=el.getAttribute(ind?'data-save-ind':'data-save-fam')||'';
      el.textContent=txt; el.style.visibility=txt?'visible':'hidden';
    });
  }
  document.querySelectorAll('#pricing [data-billing]').forEach(function (b) {
    b.addEventListener('click', function () { setBilling(b.getAttribute('data-billing') === 'fam' ? 'fam' : 'ind'); });
  });
})();
