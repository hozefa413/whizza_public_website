/* ============ dynamic form renderer, the visible face of the Question Intelligence Engine ============ */
(function(){
  var host=document.getElementById('engForm'); if(!host)return;
  var VAL={}, CUR_TOUCHED={};
  var CORE=['egDest','egNat','egRes','egPurpose','egSupportVisa','egEmp','egSponsor','egRefusal','egCompliance'];
  function profileFromVals(){
    function v(id,d){return VAL[id]!==undefined?VAL[id]:d;}
    return {dest:v('egDest','uk'),nationality:v('egNat','IN'),residence:v('egRes','AE'),
      purpose:v('egPurpose','tourism'),supportVisa:v('egSupportVisa','no'),tripDays:num('egDays'),
      salaryMonthly:num('egSalary'),salaryCur:v('egSalaryCur','AED'),
      expensesMonthly:num('egExpenses'),savings:num('egSavings'),savingsCur:v('egSavingsCur','AED'),
      tripCost:num('egCost'),tripCostCur:v('egCostCur','AED'),
      empType:v('egEmp','employed3'),sponsor:v('egSponsor','self'),
      hotelBooked:bool('egHotel',true),returnTicket:bool('egTicket',true),insurance:bool('egIns',true),
      refusal:v('egRefusal','none'),travelHistory:v('egHistory','some'),
      passport:v('egPassport','valid6'),deposit:v('egDeposit','none'),homeTies:v('egTies','some'),
      compliance:v('egCompliance','none'),invitation:bool('egInvite',true),leaveApproved:bool('egLeave',true),
      hostRelation:v('egHostRel','sibling'),hostStatus:v('egHostStatus','citizen'),
      refusalWhen:v('egRefWhen','older'),refusalChanged:v('egRefChanged','much'),
      sponsorRelation:v('egSponsorRel','parent'),sponsorLocation:v('egSponsorLoc','home'),
      refusalWhere:v('egRefWhere','other'),sponsorScope:v('egSponsorScope','full'),
      bizRegistered:v('egBizReg','yes'),enrolLetter:bool('egEnrol',true),companyAuth:bool('egCompanyAuth',true)};
    function num(id){var x=VAL[id];if(x===undefined)x={egDays:10,egSalary:25000,egExpenses:9000,egSavings:40000,egCost:12000}[id];return x===''||x===null?null:Math.max(0,+x);}
    function bool(id,d){return VAL[id]!==undefined?!!VAL[id]:d;}
  }
  window.WHIZZA_PROFILE=profileFromVals;
  var CURS=['AED','INR','PKR','BDT','LKR','NGN','EGP'];
  function renderForm(){
    var p=profileFromVals();
    var ids=WHIZZA_ENGINE.visibleQuestions(p);
    var ctx=WHIZZA_ENGINE.ctxOf(p);
    /* currency intelligence: derive from residence until the user overrides */
    ['egSalaryCur','egSavingsCur','egCostCur'].forEach(function(cid){
      if(!CUR_TOUCHED[cid]) VAL[cid]=ctx.defaultCur;
    });
    var bar=document.getElementById('engCtxBar');
    if(bar)bar.innerHTML=(ctx.pack?('Route: '+ctx.pack.name+' · '):'')+ids.length+' questions, tailored to your case, never a generic form';
    var html='',lastDom='';
    WHIZZA_ENGINE.QPACK.forEach(function(q){
      if(ids.indexOf(q.id)===-1)return;
      if(q.dom!==lastDom){html+='<div class="eng-dom">'+q.dom+'</div>';lastDom=q.dom;}
      var val=VAL[q.id];
      if(q.type==='select'){
        html+='<label class="st-lab eng-q">'+q.label+'<select id="'+q.id+'" class="st-in">'+
          q.opts.map(function(o){return '<option value="'+o[0]+'"'+((val!==undefined?val:o[0])===o[0]&&val!==undefined?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>';
        if(val===undefined)VAL[q.id]=q.opts[0][0];
      } else if(q.type==='number'){
        var dv=val!==undefined?val:(q.val!==undefined?q.val:'');
        html+='<label class="st-lab eng-q">'+q.label+'<span class="eng-numrow"><input id="'+q.id+'" class="st-in" type="number" min="0" value="'+dv+'">'+
          (q.cur?('<select id="'+q.cur+'" class="st-in eng-cur">'+CURS.map(function(cu){return '<option'+((VAL[q.cur]||ctx.defaultCur)===cu?' selected':'')+'>'+cu+'</option>';}).join('')+'</select>'):'')+'</span></label>';
        if(val===undefined)VAL[q.id]=dv;
      } else {
        var cv=val!==undefined?!!val:(q.val!==undefined?q.val:false);
        html+='<label class="st-chk eng-q eng-qchk"><input type="checkbox" id="'+q.id+'"'+(cv?' checked':'')+'> '+q.label+'</label>';
        if(val===undefined)VAL[q.id]=cv;
      }
    });
    host.innerHTML='<div class="eng-formgrid">'+html+'</div>';
    host.querySelectorAll('select,input').forEach(function(el){
      el.addEventListener('change',function(){
        if(el.type==='checkbox')VAL[el.id]=el.checked;
        else VAL[el.id]=el.value;
        if(/Cur$/.test(el.id))CUR_TOUCHED[el.id]=true;
        if(CORE.indexOf(el.id)>-1||el.id==='egPurpose')renderForm();
      });
      el.addEventListener('input',function(){ if(el.type==='number')VAL[el.id]=el.value; });
    });
  }
  window.WHIZZA_FORM_REFRESH=renderForm;
  window.WHIZZA_FORM_RESET=function(){VAL={};CUR_TOUCHED={};renderForm();};
  renderForm();
})();
