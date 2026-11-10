/* ============ dynamic form renderer — the visible face of the Question Intelligence Engine ============
   Questions are asked in Whizza's voice: travel-experience framed, warm, and
   scenario-aware (some phrasings change with the destination/route). Engine
   logic and facts live in home-engine.js; this file only decides how we ask. */
(function(){
  var host=document.getElementById('engForm'); if(!host)return;
  var VAL={}, CUR_TOUCHED={};
  var CORE=['egDest','egNat','egRes','egPurpose','egSupportVisa','egEmp','egSponsor','egRefusal','egCompliance'];

  /* friendly destination names for scenario-aware phrasing */
  var DESTN={uk:'the UK',schengen:'the Schengen zone',us:'the US',ca:'Canada',au:'Australia',
             jp:'Japan',sg:'Singapore',tr:'Türkiye',nz:'New Zealand',uae:'the UAE'};
  function dn(p){return DESTN[p.dest]||'your destination';}

  /* Specific cities per country of residence and per destination system —
     so the journey graph shows the real city, not a hardcoded assumption. */
  var RES_CITY={
    AE:['Dubai','Abu Dhabi','Sharjah','Al Ain','Ajman','Ras Al Khaimah'],
    IN:['Mumbai','New Delhi','Bengaluru','Hyderabad','Chennai','Kolkata','Pune','Ahmedabad','Chandigarh','Kochi'],
    PK:['Karachi','Lahore','Islamabad','Rawalpindi','Faisalabad','Peshawar','Multan'],
    BD:['Dhaka','Chattogram','Sylhet','Khulna','Rajshahi'],
    LK:['Colombo','Kandy','Galle','Jaffna','Negombo'],
    NG:['Lagos','Abuja','Port Harcourt','Kano','Ibadan','Benin City'],
    EG:['Cairo','Alexandria','Giza','Luxor','Hurghada']
  };
  var DEST_CITY={
    uk:['London','Manchester','Birmingham','Edinburgh','Glasgow','Leeds','Bristol'],
    schengen:['Paris','Berlin','Rome','Amsterdam','Madrid','Barcelona','Vienna','Munich','Lisbon','Zürich','Brussels','Athens','Prague','Milan'],
    us:['New York','Los Angeles','San Francisco','Chicago','Boston','Washington, D.C.','Miami','Seattle','Houston','Atlanta'],
    ca:['Toronto','Vancouver','Montreal','Calgary','Ottawa','Edmonton'],
    au:['Sydney','Melbourne','Brisbane','Perth','Adelaide','Gold Coast'],
    jp:['Tokyo','Osaka','Kyoto','Nagoya','Fukuoka','Sapporo'],
    sg:['Singapore'],
    tr:['Istanbul','Ankara','Antalya','Izmir','Bodrum'],
    nz:['Auckland','Wellington','Christchurch','Queenstown'],
    uae:['Dubai','Abu Dhabi','Sharjah','Ras Al Khaimah']
  };
  function cityCtl(id,ask,cities){
    cities=(cities&&cities.length)?cities:['—'];
    if(VAL[id]===undefined||cities.indexOf(VAL[id])===-1)VAL[id]=cities[0];
    return '<label class="eng-q"><span class="eng-ask">'+ask+'</span><select id="'+id+'" class="st-in">'+
      cities.map(function(c){return '<option'+(VAL[id]===c?' selected':'')+'>'+c+'</option>';}).join('')+'</select></label>';
  }

  /* travel-themed section headers: [title, subtitle] keyed by engine domain */
  var DOMT={
    Route:['Where to?','The shape of your journey'],
    Trip:['Your trip','How long, and what for'],
    Host:['Who you’re visiting','The people at the other end'],
    Money:['The money story','What an officer checks you can afford'],
    Funding:['Who’s paying','Self, family, or a sponsor'],
    You:['About you','What keeps your life rooted'],
    History:['Your travel record','Passport, past trips, any history'],
    Logistics:['Trip logistics','The bookings that back your plan']
  };

  /* creative, on-brand ways of asking — {ask, hint}; either may be a fn(profile) */
  var ASK={
    egDest:{ask:'Where’s the journey taking you?',hint:'The rulebook changes completely by country — let’s start here.'},
    egNat:{ask:'Which passport will you travel on?',hint:'Your passport selects which rules apply — never your risk.'},
    egRes:{ask:'And where do you call home right now?',hint:'Where you apply from shapes the evidence you’ll gather.'},
    egPurpose:{ask:function(p){return 'Why '+dn(p)+'? What’s this trip about?';}},
    egSupportVisa:{ask:'Already hold a US, UK, Schengen or Ireland visa?',hint:'A strong prior visa can open an easier lane.'},
    egDays:{ask:function(p){return 'How long in '+dn(p)+'?';},hint:'Your rough number of days on the ground.'},
    egHostRel:{ask:'Who’s waiting for you there?'},
    egHostStatus:{ask:'What’s their status in the country?'},
    egSalary:{ask:'What lands in your account each month?',hint:'Steady income shows the trip won’t strain you.'},
    egExpenses:{ask:'And what goes out each month?'},
    egSavings:{ask:'What’s your travel fund looking like?',hint:function(p){return 'Enough to cover '+dn(p)+' comfortably, with a buffer.';}},
    egCost:{ask:'Roughly, what will the whole trip cost?'},
    egDeposit:{ask:'Any big, recent top-up to your balance?',hint:'Unexplained lump sums are the #1 funding query — a paper trail clears them.'},
    egSponsor:{ask:'Who’s footing the bill?'},
    egSponsorRel:{ask:'How do you know your sponsor?'},
    egSponsorLoc:{ask:'Where does your sponsor live?'},
    egSponsorScope:{ask:'How much are they covering?'},
    egCompanyAuth:{ask:'Company letter authorising the spend is ready'},
    egEmp:{ask:'How do you spend your working days?'},
    egBizReg:{ask:'Is your business officially registered?'},
    egEnrol:{ask:'Enrolment letter from your school is ready'},
    egTies:{ask:'What’s anchoring you back home?',hint:'Jobs, family, property — the reasons you’ll return.'},
    egPassport:{ask:'How much runway is left on your passport?'},
    egCompliance:{ask:'Any overstays or bans in your past?'},
    egRefusal:{ask:'Ever been turned down for a visa?'},
    egRefWhere:{ask:'Which country refused you?'},
    egRefWhen:{ask:'How recent was that?'},
    egRefChanged:{ask:'What’s changed in your life since?'},
    egHistory:{ask:'How well-stamped is your passport?'},
    egHotel:{ask:'Somewhere to stay is booked'},
    egTicket:{ask:'Return journey is booked'},
    egIns:{ask:'Travel insurance is sorted'},
    egLeave:{ask:'Leave from work is approved (NOC)'},
    egInvite:{ask:'Invitation letter is in hand'}
  };
  function resolve(v,p){return typeof v==='function'?v(p):v;}

  function profileFromVals(){
    function v(id,d){return VAL[id]!==undefined?VAL[id]:d;}
    return {dest:v('egDest','uk'),nationality:v('egNat','IN'),residence:v('egRes','AE'),
      residenceCity:v('egResCity',(RES_CITY[v('egRes','AE')]||['Home'])[0]),
      destCity:v('egDestCity',(DEST_CITY[v('egDest','uk')]||['Destination'])[0]),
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
    ['egSalaryCur','egSavingsCur','egCostCur'].forEach(function(cid){
      if(!CUR_TOUCHED[cid]) VAL[cid]=ctx.defaultCur;
    });
    var bar=document.getElementById('engCtxBar');
    if(bar)bar.innerHTML='✈ '+ids.length+' questions, shaped by your route'+(ctx.pack?(' to '+ctx.pack.name):'')+' — nothing generic, nothing assumed.';
    var html='',lastDom='';
    WHIZZA_ENGINE.QPACK.forEach(function(q){
      if(ids.indexOf(q.id)===-1)return;
      if(q.dom!==lastDom){
        var dt=DOMT[q.dom]||[q.dom,''];
        html+='<div class="eng-dom"><span class="eng-dom-t">'+dt[0]+'</span>'+(dt[1]?'<span class="eng-dom-s">'+dt[1]+'</span>':'')+'</div>';
        lastDom=q.dom;
      }
      var meta=ASK[q.id]||{};
      var lab=resolve(meta.ask,p)||q.label;
      var hint=resolve(meta.hint,p)||'';
      var hintHtml=hint?'<span class="eng-hint">'+hint+'</span>':'';
      var val=VAL[q.id];
      if(q.type==='select'){
        html+='<label class="eng-q"><span class="eng-ask">'+lab+'</span>'+hintHtml+'<select id="'+q.id+'" class="st-in">'+
          q.opts.map(function(o){return '<option value="'+o[0]+'"'+((val!==undefined?val:o[0])===o[0]&&val!==undefined?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>';
        if(val===undefined)VAL[q.id]=q.opts[0][0];
        if(q.id==='egDest')html+=cityCtl('egDestCity','Which city are you visiting?',DEST_CITY[VAL['egDest']]);
        if(q.id==='egRes')html+=cityCtl('egResCity','Which city do you live in?',RES_CITY[VAL['egRes']]);
      } else if(q.type==='number'){
        var dv=val!==undefined?val:(q.val!==undefined?q.val:'');
        html+='<label class="eng-q"><span class="eng-ask">'+lab+'</span>'+hintHtml+'<span class="eng-numrow"><input id="'+q.id+'" class="st-in" type="number" min="0" value="'+dv+'">'+
          (q.cur?('<select id="'+q.cur+'" class="st-in eng-cur">'+CURS.map(function(cu){return '<option'+((VAL[q.cur]||ctx.defaultCur)===cu?' selected':'')+'>'+cu+'</option>';}).join('')+'</select>'):'')+'</span></label>';
        if(val===undefined)VAL[q.id]=dv;
      } else {
        var cv=val!==undefined?!!val:(q.val!==undefined?q.val:false);
        html+='<label class="eng-q eng-qchk"><span class="eng-ckrow"><input type="checkbox" id="'+q.id+'"'+(cv?' checked':'')+'> <span class="eng-ask eng-ask-ck">'+lab+'</span></span>'+hintHtml+'</label>';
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
