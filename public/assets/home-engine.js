
/* ============================================================
   WHIZZA RULE ENGINE v2.0.0 · rule packs 2026-08
   Deterministic, client-side, zero network, zero LLM.
   v2.0: QUESTION INTELLIGENCE ENGINE, questions are metadata
   with trigger conditions; the case context decides what is
   asked; currency is derived from residence; evaluators gained
   host / refusal-depth / sponsor / employment sub-engines.
   States: SUPPORTED / ATTENTION / UNRESOLVED · overall adds
   INSUFFICIENT INFO. Never a score, never approval odds.
   ============================================================ */
var WHIZZA_ENGINE=(function(){
'use strict';
var VERSION='rule-engine 2.2.0';
var PACK_DATE='Nov 2026';
var FX={AED:1, INR:0.0441, PKR:0.0132, BDT:0.0303, LKR:0.0122, NGN:0.0024, EGP:0.0757, GBP:4.66, EUR:4.30, USD:3.6725, JPY:0.0250};
function toAED(v,cur){ if(!(cur in FX)) return null; return v*FX[cur]; }
function money(v){ return 'AED '+Math.round(v).toLocaleString('en-US'); }

var PACKS={
 'uk-visitor':{name:'UK · Standard Visitor visa',src:'gov.uk/standard-visitor',fee:'£135',maxDays:180,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'stay'},
 'uk-eta':{name:'UK · Electronic Travel Authorisation (not a visa)',src:'gov.uk (ETA)',fee:'£20 · 2-year validity',maxDays:180,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'stay',lite:true},
 'schengen-c':{name:'Schengen · Short-stay C (France reference)',src:'france-visas.gouv.fr',fee:'€90',maxDays:90,insurance:'mandatory-30k',subsistPerDay:{withHotel:65,withoutHotel:120},bufferPct:0.20,passportRule:'3mo-10yr'},
 'schengen-visafree':{name:'Schengen · visa-free entry (90/180)',src:'EU visa policy, UAE nationals',fee:',',maxDays:90,insurance:'recommended',subsistPerDay:{withHotel:65,withoutHotel:120},bufferPct:0.20,passportRule:'3mo-10yr',lite:true},
 'jp-visitor':{name:'Japan · Temporary Visitor visa',src:'mofa.go.jp',fee:'Official schedule',maxDays:90,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'stay'},
 'jp-waiver':{name:'Japan · visa waiver (UAE nationals · 30 days)',src:'mofa.go.jp',fee:',',maxDays:30,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'stay',lite:true},
 'uae-evisa':{name:'UAE · Tourist eVisa (GDRFA / ICP)',src:'icp.gov.ae / gdrfad.gov.ae',fee:'AED 250–600 by permit',maxDays:60,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'6mo'},
 'us-b1b2':{name:'USA · B-1/B-2 Visitor visa',src:'travel.state.gov',fee:'US$185 (MRV)',maxDays:180,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'6mo',channel:'interview'},
 'ca-trv':{name:'Canada · Visitor visa (TRV)',src:'canada.ca · IRCC',fee:'CA$100 + CA$85 biometrics',maxDays:180,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'stay',channel:'biometrics'},
 'au-600':{name:'Australia · Visitor visa (subclass 600)',src:'immi.homeaffairs.gov.au',fee:'A$250',maxDays:365,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'stay',channel:'online'},
 'sg-visa':{name:'Singapore · Entry visa',src:'ica.gov.sg',fee:'Official schedule',maxDays:30,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'6mo',channel:'arrivalcard'},
 'sg-free':{name:'Singapore · visa-free entry (UAE nationals)',src:'ica.gov.sg',fee:'No visa fee',maxDays:30,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'6mo',lite:true,channel:'arrivalcard'},
 'tr-evisa':{name:'Türkiye · conditional e-Visa',src:'evisa.gov.tr',fee:'e-Visa fee by nationality',maxDays:90,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'6mo+60',channel:'evisa'},
 'tr-consulate':{name:'Türkiye · consulate sticker visa',src:'evisa.gov.tr · consulate',fee:'Consulate schedule',maxDays:90,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'6mo+60',channel:'consulate'},
 'tr-free':{name:'Türkiye · visa-free entry (UAE nationals · 90 days)',src:'mfa.gov.tr',fee:'No visa fee',maxDays:90,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'6mo+60',lite:true,channel:'free'},
 'nz-visitor':{name:'New Zealand · Visitor visa',src:'immigration.govt.nz',fee:'NZ$ official schedule + IVL',maxDays:270,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'3mo',channel:'online'},
 'nz-eta':{name:'New Zealand · NZeTA (UAE nationals)',src:'immigration.govt.nz',fee:'NZ$ NZeTA + IVL',maxDays:90,insurance:'recommended',subsistPerDay:null,bufferPct:0.20,passportRule:'3mo',lite:true,channel:'eta'},
 'home':{name:'You already live there',src:',',fee:',',maxDays:null,insurance:null,subsistPerDay:null,bufferPct:0,passportRule:null}
};
var VISA_NATS={IN:'India',PK:'Pakistan',BD:'Bangladesh',LK:'Sri Lanka',NG:'Nigeria',EG:'Egypt'};
function resolveRoute(p){
  var ae=(p.nationality==='AE');
  if(p.dest==='uae' && p.residence==='AE') return 'home';
  if(!ae && !VISA_NATS[p.nationality]) return null;
  if(p.dest==='uk')       return ae ? 'uk-eta' : 'uk-visitor';
  if(p.dest==='schengen') return ae ? 'schengen-visafree' : 'schengen-c';
  if(p.dest==='jp')       return ae ? 'jp-waiver' : 'jp-visitor';
  if(p.dest==='uae')      return 'uae-evisa';
  if(p.dest==='us')       return 'us-b1b2';          /* none of these nationalities are Visa-Waiver */
  if(p.dest==='ca')       return 'ca-trv';           /* none are eTA-eligible; all need a TRV */
  if(p.dest==='au')       return 'au-600';           /* none are ETA/eVisitor-eligible */
  if(p.dest==='sg')       return ae ? 'sg-free' : 'sg-visa';
  if(p.dest==='nz')       return ae ? 'nz-eta' : 'nz-visitor';
  if(p.dest==='tr')       return ae ? 'tr-free' : (p.supportVisa==='yes' ? 'tr-evisa' : 'tr-consulate');
  return null;
}

/* ============================================================
   QUESTION INTELLIGENCE ENGINE (WHIZZA_QE)
   Every question is metadata with a trigger. The context decides
   what exists, the form is generated, never generic.
   ============================================================ */
var HOME_CUR={AE:'AED',IN:'INR',PK:'PKR',BD:'BDT',LK:'LKR',NG:'NGN',EG:'EGP'};
function ctxOf(p){
  var route=resolveRoute(p), pack=PACKS[route]||null;
  return {route:route,pack:pack,lite:!!(pack&&pack.lite),home:route==='home',
    isVisa:!!(pack&&!pack.lite&&route!=='home'),
    defaultCur:HOME_CUR[p.residence]||'AED',
    employed:(p.empType==='employed3'||p.empType==='employed1')};
}
var QPACK=[
 /* --- universal core --- */
 {id:'egDest',dom:'Route',label:'Destination',type:'select',fact:'trip.destination',
   opts:[['uk','United Kingdom'],['schengen','Schengen (France/Germany/Italy)'],['us','United States'],['ca','Canada'],['au','Australia'],['jp','Japan'],['sg','Singapore'],['tr','Türkiye'],['nz','New Zealand'],['uae','UAE']],core:true,show:function(){return true;}},
 {id:'egNat',dom:'Route',label:'Passport',type:'select',fact:'applicant.nationality',
   opts:[['IN','India'],['PK','Pakistan'],['BD','Bangladesh'],['LK','Sri Lanka'],['NG','Nigeria'],['EG','Egypt'],['AE','UAE (mostly visa-free)']],core:true,show:function(){return true;}},
 {id:'egRes',dom:'Route',label:'Living in',type:'select',fact:'applicant.residence',
   opts:[['AE','UAE'],['IN','India'],['PK','Pakistan'],['BD','Bangladesh'],['LK','Sri Lanka'],['NG','Nigeria'],['EG','Egypt']],core:true,show:function(){return true;}},
 {id:'egPurpose',dom:'Route',label:'Purpose',type:'select',fact:'trip.purpose',
   opts:[['tourism','Tourism'],['business','Business'],['family','Family visit']],core:true,show:function(p,c){return !c.home;}},
 {id:'egSupportVisa',dom:'Route',label:'Hold a valid US, UK, Schengen or Ireland visa / residence permit?',type:'select',fact:'route.supportingVisa',
   opts:[['no','No'],['yes','Yes, valid on my entry date']],core:true,
   show:function(p,c){return p.dest==='tr' && p.nationality!=='AE' && !!VISA_NATS[p.nationality];}},
 {id:'egDays',dom:'Trip',label:'Trip length (days)',type:'number',val:10,fact:'trip.days',show:function(p,c){return !c.home;}},
 /* --- purpose engine (family) --- */
 {id:'egHostRel',dom:'Host',label:'Who are you visiting?',type:'select',fact:'host.relationship',
   opts:[['parent','Parent / child'],['spouse','Spouse / partner'],['sibling','Sibling'],['relative','Other relative'],['friend','Friend']],
   show:function(p,c){return c.isVisa&&p.purpose==='family';}},
 {id:'egHostStatus',dom:'Host',label:'Their status there',type:'select',fact:'host.immigrationStatus',
   opts:[['citizen','Citizen / settled'],['resident','Temporary resident'],['unknown','Not sure']],
   show:function(p,c){return c.isVisa&&p.purpose==='family';}},
 /* --- financial core (visa routes) --- */
 {id:'egSalary',dom:'Money',label:'Monthly income',type:'number',val:25000,cur:'egSalaryCur',fact:'finance.income',show:function(p,c){return c.isVisa;}},
 {id:'egExpenses',dom:'Money',label:'Monthly commitments',type:'number',val:9000,fact:'finance.commitments',show:function(p,c){return c.isVisa;}},
 {id:'egSavings',dom:'Money',label:'Available savings',type:'number',val:40000,cur:'egSavingsCur',fact:'finance.savings',show:function(p,c){return !c.home;}},
 {id:'egCost',dom:'Money',label:'Trip cost estimate',type:'number',val:12000,cur:'egCostCur',fact:'trip.cost',show:function(p,c){return !c.home;}},
 {id:'egDeposit',dom:'Money',label:'Recent large deposit?',type:'select',fact:'finance.depositSource',
   opts:[['none','No unusual deposits'],['explained','Yes, with source proof'],['unexplained','Yes, no source proof yet']],show:function(p,c){return c.isVisa;}},
 /* --- funding / sponsor engine --- */
 {id:'egSponsor',dom:'Funding',label:'Who pays?',type:'select',fact:'funding.model',
   opts:[['self','Self-funded'],['family','Family sponsor'],['company','Company sponsor']],show:function(p,c){return c.isVisa;}},
 {id:'egSponsorRel',dom:'Funding',label:'Sponsor relationship',type:'select',fact:'sponsor.relationship',
   opts:[['parent','Parent / child'],['spouse','Spouse'],['sibling','Sibling'],['other','Other']],
   show:function(p,c){return c.isVisa&&p.sponsor==='family';}},
 {id:'egSponsorLoc',dom:'Funding',label:'Sponsor lives',type:'select',fact:'sponsor.location',
   opts:[['home','In your home country'],['dest','In the destination'],['other','Elsewhere']],
   show:function(p,c){return c.isVisa&&p.sponsor==='family';}},
 {id:'egSponsorScope',dom:'Funding',label:'Sponsor covers',type:'select',fact:'sponsor.scope',
   opts:[['full','Everything'],['part','Part of the costs']],
   show:function(p,c){return c.isVisa&&p.sponsor!=='self';}},
 {id:'egCompanyAuth',dom:'Funding',label:'Company authorization letter',type:'check',val:true,fact:'sponsor.authorization',
   show:function(p,c){return c.isVisa&&p.sponsor==='company';}},
 /* --- applicant / employment engine --- */
 {id:'egEmp',dom:'You',label:'Employment',type:'select',fact:'applicant.employment',
   opts:[['employed3','Employed · 3+ yrs'],['employed1','Employed · under 1 yr'],['self','Self-employed'],['student','Student'],['unemployed','Not employed / homemaker / retired']],
   show:function(p,c){return c.isVisa;}},
 {id:'egBizReg',dom:'You',label:'Business registered?',type:'select',fact:'business.registered',
   opts:[['yes','Yes, registration & filings exist'],['no','Not formally registered']],
   show:function(p,c){return c.isVisa&&p.empType==='self';}},
 {id:'egEnrol',dom:'You',label:'Enrolment letter available',type:'check',val:true,fact:'study.enrolmentEvidence',
   show:function(p,c){return c.isVisa&&p.empType==='student';}},
 {id:'egTies',dom:'You',label:'Home obligations',type:'select',fact:'applicant.homeTies',
   opts:[['some','Some (family or lease)'],['strong','Strong (dependents / property)'],['none','None to show']],show:function(p,c){return c.isVisa;}},
 /* --- history engines --- */
 {id:'egPassport',dom:'History',label:'Passport validity',type:'select',fact:'passport.validity',
   opts:[['valid6','6+ months beyond return'],['under3','Under 3 months beyond return'],['expired','Expired']],show:function(p,c){return !c.home;}},
 {id:'egCompliance',dom:'History',label:'Overstays / bans',type:'select',fact:'history.compliance',
   opts:[['none','Never'],['overstay-explained','Overstay, explained'],['overstay-open','Overstay, not explained'],['ban','Active re-entry ban']],show:function(p,c){return !c.home;}},
 {id:'egRefusal',dom:'History',label:'Previous refusal',type:'select',fact:'history.refusal',
   opts:[['none','Never refused'],['addressed','Refused, answered with evidence'],['unaddressed','Refused, not yet answered'],['unknown-reason','Refused, reason unknown / letter lost']],show:function(p,c){return c.isVisa;}},
 {id:'egRefWhere',dom:'History',label:'Refused by which country?',type:'select',fact:'refusal.jurisdiction',
   opts:[['other','A different country'],['same','This same destination']],
   show:function(p,c){return c.isVisa&&p.refusal!=='none';}},
 {id:'egRefWhen',dom:'History',label:'When was the refusal?',type:'select',fact:'refusal.recency',
   opts:[['older','More than 2 years ago'],['within2y','Within the last 2 years']],
   show:function(p,c){return c.isVisa&&p.refusal!=='none';}},
 {id:'egRefChanged',dom:'History',label:'What changed since?',type:'select',fact:'refusal.changeStory',
   opts:[['much','A lot, job, finances or ties improved'],['partly','Some things'],['little','Very little']],
   show:function(p,c){return c.isVisa&&p.refusal!=='none';}},
 {id:'egHistory',dom:'History',label:'Travel history',type:'select',fact:'history.travel',
   opts:[['some','Some prior travel'],['strong','Well travelled'],['none','First trip abroad']],show:function(p,c){return c.isVisa;}},
 /* --- logistics --- */
 {id:'egHotel',dom:'Logistics',label:'Accommodation booked',type:'check',val:true,fact:'trip.accommodation',show:function(p,c){return !c.home;}},
 {id:'egTicket',dom:'Logistics',label:'Return ticket',type:'check',val:true,fact:'trip.return',show:function(p,c){return !c.home;}},
 {id:'egIns',dom:'Logistics',label:'Travel insurance',type:'check',val:true,fact:'trip.insurance',show:function(p,c){return !c.home;}},
 {id:'egLeave',dom:'Logistics',label:'Leave approved (NOC)',type:'check',val:true,fact:'employment.leaveApproved',
   show:function(p,c){return c.isVisa&&c.employed;}},
 {id:'egInvite',dom:'Logistics',label:'Invitation letter',type:'check',val:true,fact:'purpose.invitation',
   show:function(p,c){return c.isVisa&&p.purpose!=='tourism';}}
];
function visibleQuestions(p){var c=ctxOf(p);return QPACK.filter(function(q){return q.show(p,c);}).map(function(q){return q.id;});}

/* small helpers */
var REQ_KIND={passport:'rule',stay:'rule',ins:'guidance',subsist:'guidance',funds:'heuristic',purpose:'consideration',
  stayplan:'consideration','return':'consideration',ties:'consideration',consistency:'heuristic',
  compliance:'consideration',refusal:'consideration',hist:'consideration',home:'rule'};
var KIND_LABEL={rule:'Official rule, binary',guidance:'Official guidance, reference values',
  consideration:'Caseworker consideration',heuristic:'Whizza readiness heuristic, not law'};
function R(id,label,state,material,trace,fix,ruleRef,missing){
  var kind=REQ_KIND[id]||'consideration';
  if(id==='ins'&&material)kind='rule';
  if(id==='compliance'&&material)kind='rule';
  return {id:id,label:label,state:state,material:!!material,trace:trace||[],fix:fix||null,ruleRef:ruleRef||null,missing:!!missing,
    kind:kind,kindLabel:KIND_LABEL[kind]};
}

/* ============================================================
   EVALUATORS (deterministic; each cites rule + trace + fix)
   ============================================================ */
function evaluateCase(p){
  var routeKey=resolveRoute(p);
  var pack=PACKS[routeKey]||null;
  var c=ctxOf(p);
  var reqs=[], facts=[], errors=[];
  if(!pack){ return {version:VERSION,packDate:PACK_DATE,route:null,error:'Unsupported route, Whizza never borrows another nationality’s rules',reqs:[],facts:[],overall:'UNKNOWN',counts:{g:0,a:0,r:0}}; }
  facts.push(['Route selected', pack.name+', your nationality selects which rules apply, never your risk']);
  facts.push(['Rule pack', PACK_DATE+' · source: '+pack.src]);
  facts.push(['Questions asked', visibleQuestions(p).length+', tailored to this route; a generic form asks everyone everything']);
  if(routeKey==='home'){
    reqs.push(R('home','Residence check','SUPPORTED',false,['You told us you live in the UAE and your destination is the UAE.','No visa process applies to a resident at home.'],null,pack.src));
    return finish(p,routeKey,pack,reqs,facts);
  }
  if(routeKey==='jp-visitor')
    facts.push(['Application channel', p.nationality==='IN' ? 'eVisa available for Indian passports (tourism)' : 'Embassy / consulate application, no eVisa for '+(VISA_NATS[p.nationality]||'this')+' passports']);
  if(routeKey==='uae-evisa' && p.nationality==='IN')
    facts.push(['Fast-track note','Indian passports holding a valid US visa/Green Card or UK/EU residence may qualify for visa-on-arrival, otherwise the standard eVisa applies']);
  if(routeKey==='schengen-c' && p.nationality!=='IN')
    facts.push(['Application channel','Apply via the consulate serving your country of residence, appointment lead times vary sharply by location']);
  if(routeKey==='us-b1b2'){
    facts.push(['Application channel','Online DS-160 + an in-person interview at a US embassy/consulate; interview wait times vary widely by city, check the official tool']);
    facts.push(['Fee note','US$185 MRV fee shown; a separate US$250 Visa Integrity Fee has been legislated but is not yet being collected at this pack date, confirm on travel.state.gov']);
  }
  if(routeKey==='ca-trv')
    facts.push(['Biometrics','Fingerprints + photo (CA$85) at a visa application centre after the online form; biometrics are reused for up to 10 years']);
  if(routeKey==='au-600')
    facts.push(['Grant length','Applied online via ImmiAccount; the stay granted (3, 6 or 12 months) is set by the decision-maker, it is not fixed by the visa']);
  if(routeKey==='sg-visa'||routeKey==='sg-free')
    facts.push(['Arrival card','Every traveller files the free SG Arrival Card within 3 days of entry; it is not a visa'+(routeKey==='sg-visa'?', and your nationality still needs the entry visa separately':'')]);
  if(routeKey==='tr-evisa')
    facts.push(['Conditional e-Visa','Your e-Visa is valid only while the supporting US/UK/Schengen/Ireland visa or residence permit is valid, carry that document with you']);
  if(routeKey==='tr-consulate')
    facts.push(['Application channel','Without a qualifying US/UK/Schengen/Ireland visa or residence, the e-Visa is not available for your passport, apply at a Türkiye consulate instead']);
  if(routeKey==='nz-visitor'||routeKey==='nz-eta')
    facts.push(['Levy','Most visitors also pay the International Visitor Conservation & Tourism Levy (IVL) on top of the '+(routeKey==='nz-eta'?'NZeTA':'visa')+' fee']);

  function need(v,label,allowZero){
    if(v===null||v===undefined||v===''||(typeof v==='number'&&!isFinite(v))){errors.push(label+' is missing');return false;}
    if(typeof v==='number'&&(v<0||(!allowZero&&v===0))){errors.push(label+' is '+(v<0?'negative':'zero')+', enter a real value');return false;}
    return true;
  }
  var okDays=need(p.tripDays,'Trip length');
  var okSav =need(p.savings,'Available savings',true);
  var okCost=need(p.tripCost,'Trip cost');
  var okSal=true, okExp=true;
  if(!c.lite){ okSal=need(p.salaryMonthly,'Monthly income',true); okExp=need(p.expensesMonthly,'Monthly commitments',true); }
  var curOK=(p.savingsCur in FX)&&(p.tripCostCur in FX)&&(c.lite||(p.salaryCur in FX));
  if(!curOK) errors.push('Unknown currency, the engine never silently converts');

  /* PassportEvaluator */
  var pr=pack.passportRule;
  var pRuleTxt = pr==='3mo-10yr' ? 'Rule: valid ≥3 months beyond departure from Schengen AND issued within the last 10 years'
               : pr==='6mo'      ? 'Rule: valid ≥6 months on entry'
               : pr==='6mo+60'   ? 'Rule: valid ≥6 months, and ≥60 days beyond your visa’s validity (Türkiye)'
               : pr==='3mo'      ? 'Rule: valid ≥3 months beyond your intended departure'
               :                   'Rule: valid for the whole intended stay';
  if(p.passport==='expired'){
    reqs.push(R('passport','Passport validity','UNRESOLVED',true,[pRuleTxt,'You declared: passport expired','No route exists on an expired passport'],'Renew the passport first, everything else waits.',pack.src));
  } else if(p.passport==='under3'){
    if(pr==='3mo-10yr'||pr==='6mo'||pr==='6mo+60'||pr==='3mo'){
      reqs.push(R('passport','Passport validity','UNRESOLVED',true,[pRuleTxt,'You declared: less than 3 months validity beyond your return','Below the minimum this rule sets, binary'],'Renew before applying; this refusal ground is automatic.',pack.src));
    } else {
      reqs.push(R('passport','Passport validity','ATTENTION',false,[pRuleTxt,'You declared: less than 3 months validity beyond return','It may cover the stay, but officers flag thin validity'],'Renew before applying, removes the question entirely.',pack.src));
    }
  } else {
    reqs.push(R('passport','Passport validity','SUPPORTED',false,[pRuleTxt,'You declared: 6+ months validity beyond return → comfortably clear'],null,pack.src));
  }

  /* StayEvaluator */
  if(okDays){
    var t=['Planned stay = '+p.tripDays+' days','Route ceiling = '+pack.maxDays+' days ('+pack.name+')'];
    if(p.tripDays<=pack.maxDays) reqs.push(R('stay','Length of stay fits this route','SUPPORTED',true,t.concat([''+p.tripDays+' ≤ '+pack.maxDays+' → fits']),null,pack.src));
    else reqs.push(R('stay','Length of stay fits this route','UNRESOLVED',true,t.concat([''+p.tripDays+' > '+pack.maxDays+' → this route cannot cover your stay']),'Shorten the trip or choose a longer-stay route, this rule is binary.',pack.src));
  } else reqs.push(R('stay','Length of stay fits this route','UNRESOLVED',false,['Trip length missing or invalid, cannot assess'],'Enter your trip length.',pack.src,true));

  /* FinancialEvaluator (CALC-FIN-001 / lite variant) */
  if(c.lite){
    if(okSav&&okCost&&curOK){
      var savL=toAED(p.savings,p.savingsCur), costL=toAED(p.tripCost,p.tripCostCur);
      var trL=['Visa-free / authorisation route, border officers can still ask about funds',
        'Available savings = '+money(savL),'Trip cost = '+money(costL)];
      if(savL>=costL) reqs.push(R('funds','Funds for the trip','SUPPORTED',false,trL.concat(['savings ≥ cost → SUPPORTED']),null,pack.src));
      else reqs.push(R('funds','Funds for the trip','ATTENTION',false,trL.concat(['savings < cost → carry proof of how the trip is funded']),'Bring evidence of funds or the sponsor covering you.',pack.src));
    } else reqs.push(R('funds','Funds for the trip','UNRESOLVED',false,['Cannot compute:'].concat(errors),'Complete savings and trip cost.',pack.src,true));
  } else if(okSal&&okExp&&okSav&&okCost&&curOK){
    var sal=toAED(p.salaryMonthly,p.salaryCur), exp=toAED(p.expensesMonthly,p.salaryCur),
        sav=toAED(p.savings,p.savingsCur), cost=toAED(p.tripCost,p.tripCostCur);
    var buffer=cost*pack.bufferPct, required=cost+buffer, post=sav-cost, disp=sal-exp;
    var tr=[
      'Monthly income = '+money(sal)+(p.salaryCur!=='AED'?' ('+p.salaryMonthly.toLocaleString('en-US')+' '+p.salaryCur+' × '+FX[p.salaryCur]+', indicative rate, pinned '+PACK_DATE+')':''),
      'Monthly commitments = '+money(exp),
      'Disposable = income − commitments = '+money(disp),
      'Available savings = '+money(sav)+(p.savingsCur!=='AED'?' (converted from '+p.savingsCur+')':''),
      'Trip cost = '+money(cost)+(p.tripCostCur!=='AED'?' (converted from '+p.tripCostCur+')':''),
      'Buffer (20%) = '+money(buffer),
      'Required = cost + buffer = '+money(required),
      'Post-trip balance = savings − cost = '+money(post),
      'Note: the 20% buffer and post-trip test are Whizza readiness heuristics, officers apply judgment, not this formula'
    ];
    if(routeKey==='uk-visitor')tr.push('UKVI guidance: financial documents must correlate with declared income and show origin of funds, declared figures here are checked for coherence only; document correlation is the deep review');
    var fundsState,fix=null;
    if(sav>=required && post>=exp){ fundsState='SUPPORTED'; tr.push('savings ≥ required AND post-trip ≥ one month of commitments → SUPPORTED'); }
    else if(sav>=cost){ fundsState='ATTENTION'; tr.push('savings cover the cost but the buffer is thin → ATTENTION'); fix='Add savings history or reduce trip cost, an officer looks for headroom, not exact change.'; }
    else if(p.sponsor!=='self'){ fundsState='ATTENTION'; tr.push('savings < cost, but a '+p.sponsor+' sponsor is declared → sponsor evidence becomes the load-bearing document'); fix='Sponsor letter + sponsor bank evidence + relationship proof.'; }
    else { fundsState='UNRESOLVED'; tr.push('savings < trip cost and self-funded → the affordability question has no answer yet'); fix='Add funds, add a sponsor, or resize the trip.'; }
    /* SponsorEvaluator refinements */
    if(p.sponsor==='family'){
      if(p.sponsorRelation==='other'){ tr.push('Sponsor relationship: other/distant, relationship evidence must work harder'); if(fundsState==='SUPPORTED')fundsState='ATTENTION'; fix=(fix?fix+' ':'')+'Document the relationship and why they are supporting you.'; }
      else tr.push('Sponsor relationship: '+(p.sponsorRelation||'family')+', a close-family sponsor is the easiest to evidence');
      if(p.sponsorLocation==='dest') tr.push('Sponsor lives in the destination, their support letter can double as accommodation/host evidence');
      if(p.sponsorScope==='part') tr.push('Sponsor covers only part of the costs, your own funds must still carry the remainder, so the math above still applies to you');
      tr.push('Sponsor credibility rests on THEIR evidence: bank statements, income, and the origin of the supporting funds');
    }
    if(p.sponsor==='company'){
      if(p.companyAuth===false){ tr.push('No company authorization letter declared, sponsored business travel needs it in writing'); if(fundsState==='SUPPORTED')fundsState='ATTENTION'; fix=(fix?fix+' ':'')+'Get the authorization/expense letter from the company.'; }
      else tr.push('Company authorization declared, the funding chain is documented');
    }
    /* deposit-source rule */
    if(p.deposit==='unexplained'){
      tr.push('Large recent deposit declared WITHOUT a documented source, officers discount funds they cannot trace');
      if(fundsState==='SUPPORTED'){ fundsState='ATTENTION'; }
      fix=(fix?fix+' ':'')+'Attach a one-line source note + proof for the deposit (salary, gratuity, transfer, sale).';
    } else if(p.deposit==='explained'){
      tr.push('Large recent deposit declared WITH source evidence, a documented deposit is a strength, not a flag');
    }
    reqs.push(R('funds','Funds for the trip',fundsState,false,tr,fix,pack.src));
    if(pack.subsistPerDay&&okDays){
      var rate=p.hotelBooked?pack.subsistPerDay.withHotel:pack.subsistPerDay.withoutHotel;
      var needEUR=rate*p.tripDays, needAED=toAED(needEUR,'EUR');
      var t2=['Reference rate = €'+rate+'/day ('+(p.hotelBooked?'accommodation booked':'no accommodation booked')+'), France reference amounts',
              'Days = '+p.tripDays,'Required subsistence = €'+needEUR.toLocaleString('en-US')+' ≈ '+money(needAED),
              'Available savings = '+money(sav)];
      if(sav>=needAED) reqs.push(R('subsist','Means of subsistence (daily rate)','SUPPORTED',false,t2.concat(['savings ≥ required → SUPPORTED']),null,pack.src));
      else reqs.push(R('subsist','Means of subsistence (daily rate)','ATTENTION',false,t2.concat(['savings < daily-rate requirement → ATTENTION']),'Show additional funds or book accommodation (lowers the daily rate from €120 to €65).',pack.src));
    }
  } else {
    reqs.push(R('funds','Funds for the trip','UNRESOLVED',false,['Cannot compute:'].concat(errors),'Complete the financial inputs, missing data never counts in your favour.',pack.src,true));
  }

  /* InsuranceEvaluator */
  if(pack.insurance==='mandatory-30k'){
    reqs.push(p.insurance
      ? R('ins','Travel medical insurance (€30,000)','SUPPORTED',true,['Rule: €30k medical cover is mandatory for Schengen C','You declared: insurance in place → SUPPORTED'],null,pack.src)
      : R('ins','Travel medical insurance (€30,000)','UNRESOLVED',true,['Rule: €30k medical cover is MANDATORY for Schengen C','You declared: no insurance','A mandatory document is absent → the application is incomplete by rule'],'Buy a qualifying policy, minutes of work, binary requirement.',pack.src));
  } else if(pack.insurance==='recommended'){
    reqs.push(p.insurance
      ? R('ins','Travel insurance','SUPPORTED',false,['Insurance recommended on this route','You declared: in place'],null,pack.src)
      : R('ins','Travel insurance','ATTENTION',false,['Insurance recommended on this route','You declared: none yet'],'Add any qualifying policy, cheap, quick, and closes an open question.',pack.src));
  }

  var isVisaRoute=c.isVisa;

  /* PurposeEvaluator + HostEngine */
  if(isVisaRoute){
    if(p.purpose==='tourism'){
      reqs.push(p.hotelBooked
        ? R('purpose','Purpose evidence (tourism)','SUPPORTED',false,['Rule: the stated purpose must be evidenced, not asserted','Tourism + booked accommodation/itinerary → the trip explains itself'],null,pack.src)
        : R('purpose','Purpose evidence (tourism)','ATTENTION',false,['Rule: the stated purpose must be evidenced, not asserted','Tourism declared but no accommodation/itinerary yet, "tourism" without a plan reads as vague'],'Book accommodation (refundable is fine) and sketch a simple day plan.',pack.src));
    } else if(p.purpose==='family'){
      var hTr=['Rule: family visits need evidence from the receiving side, who they are, their status, and their invitation'];
      var hState='SUPPORTED',hFix=null;
      hTr.push('Host: '+(p.hostRelation||'not stated')+(p.hostRelation==='friend'?', friend visits carry a higher evidence bar than close family':''));
      if(p.invitation){ hTr.push('Invitation declared: in hand'); } else { hState='ATTENTION'; hTr.push('No invitation declared, the first document officers look for'); hFix='Get the host invitation + a copy of their status document.'; }
      if(p.hostStatus==='unknown'){ if(hState==='SUPPORTED')hState='ATTENTION'; hTr.push('Host immigration status: not sure, their status anchors the whole visit story'); hFix=(hFix?hFix+' ':'')+'Confirm whether your host is a citizen/settled or a temporary resident.'; }
      else if(p.hostStatus) hTr.push('Host status: '+p.hostStatus+', include their status document copy');
      if(p.hostRelation==='friend'&&hState==='SUPPORTED'){ hState='ATTENTION'; hFix='Add relationship evidence: photos over time, message history, prior visits.'; }
      reqs.push(R('purpose','Purpose evidence (family visit)',hState,false,hTr,hFix,pack.src));
    } else {
      reqs.push(p.invitation
        ? R('purpose','Purpose evidence (business)','SUPPORTED',false,['Rule: business visits need evidence from the receiving side','You declared: company invitation / meeting evidence in hand → SUPPORTED'],null,pack.src)
        : R('purpose','Purpose evidence (business)','ATTENTION',false,['Rule: business visits need evidence from the receiving side','No invitation declared, this is the document officers look for first on a business visit'],'Get the company invitation / meeting evidence, it anchors the purpose story.',pack.src));
    }
  }

  /* LogisticsEvaluator */
  reqs.push(p.hotelBooked
    ? R('stayplan','Somewhere to stay','SUPPORTED',false,['You declared: accommodation covers the stay'],null,pack.src)
    : R('stayplan','Somewhere to stay','ATTENTION',false,['No accommodation declared for the stay'],'Book (refundable is fine) or document your host.',pack.src));
  reqs.push(p.returnTicket
    ? R('return','Return / onward travel','SUPPORTED',false,['You declared: return or onward ticket in place'],null,pack.src)
    : R('return','Return / onward travel','ATTENTION',false,['No return/onward ticket declared'],'A booked return is the simplest exit-intent evidence there is.',pack.src));

  /* EmploymentEvaluator + TiesEngine */
  if(isVisaRoute){
    var tiesBase={employed3:'SUPPORTED',employed1:'ATTENTION',self:'ATTENTION',student:'ATTENTION',unemployed:'ATTENTION'}[p.empType]||'ATTENTION';
    var tTr=[], tFix=null;
    var empTxt={employed3:'Employed 3+ years, long tenure anchors the return story',
      employed1:'Employed under 1 year, short tenure reads thinner on its own',
      self:'Self-employed, filings, registration and contracts replace the employer letter',
      student:'Student, enrolment is your anchor',
      unemployed:'Not employed, ties must come from family, property and sponsor instead'}[p.empType]||'Employment status unclear';
    tTr.push(empTxt);
    if(c.employed && !p.leaveApproved){
      if(tiesBase==='SUPPORTED')tiesBase='ATTENTION';
      tTr.push('No approved-leave letter declared, employment without sanctioned leave loses much of its weight');
      tFix='Get the leave-approval / NOC letter from your employer, it proves the job expects you back.';
    } else if(c.employed){ tTr.push('Approved leave declared, the job expects you back on a date'); }
    if(p.empType==='self'){
      if(p.bizRegistered==='no'){ tTr.push('Business not formally registered, bank statements + client contracts must carry the whole story'); tFix=(tFix?tFix+' ':'')+'Gather invoices, contracts and tax filings in place of registration.'; }
      else tTr.push('Registered business, registration + filings are your employer letter');
    }
    if(p.empType==='student'){
      if(p.enrolLetter){ tTr.push('Enrolment letter available, your institution expects you back'); if(p.homeTies!=='none')tiesBase='SUPPORTED'; }
      else { tTr.push('No enrolment letter yet, the single document that anchors a student case'); tFix=(tFix?tFix+' ':'')+'Request the enrolment/leave letter from your institution.'; }
    }
    if(p.homeTies==='strong'){
      if(tiesBase==='ATTENTION'){tiesBase='SUPPORTED';tTr.push('Strong home obligations declared (family/property), these carry the return story on their own');}
      else tTr.push('Strong home obligations declared, reinforcing an already-solid anchor');
    } else if(p.homeTies==='none'){
      if(tiesBase==='SUPPORTED'){tiesBase='ATTENTION';tTr.push('No family/property obligations declared, employment is your only tie, and single-thread ties invite questions');}
      else tTr.push('No family/property obligations declared, the ties column is thin');
      tFix=(tFix?tFix+' ':'')+'Document whatever pulls you home: tenancy, dependents, ongoing commitments, memberships.';
    } else { tTr.push('Some home obligations declared, supportive context'); }
    reqs.push(R('ties','Reasons to return home',tiesBase,false,tTr,tFix,pack.src));
  }

  /* ConsistencyEvaluator */
  (function(){
    var issues=[];
    if(p.sponsor==='company' && p.empType==='unemployed')
      issues.push('Company sponsor declared while not employed, possible (a spouse’s employer, a former employer) but it needs one line of explanation');
    if(p.sponsor==='self' && typeof p.salaryMonthly==='number' && p.salaryMonthly===0 && typeof p.savings==='number' && typeof p.tripCost==='number' && p.savings<p.tripCost)
      issues.push('Self-funded with zero income and savings below trip cost, the funding story doesn’t close');
    if(typeof p.tripCost==='number'&&typeof p.tripDays==='number'&&p.tripDays>0&&isFinite(p.tripCost)&&(toAED(p.tripCost,p.tripCostCur)||0)/p.tripDays<25&&p.tripCost>0)
      issues.push('Trip cost ≈ '+Math.round((toAED(p.tripCost,p.tripCostCur)||0)/p.tripDays)+' AED/day for '+p.tripDays+' days, unrealistically low; recheck the estimate');
    if(p.purpose==='family'&&p.hostRelation==='friend'&&p.sponsor==='family')
      issues.push('Visiting a friend but sponsored by family, coherent, just make both relationships explicit in the file');
    if(issues.length)
      reqs.push(R('consistency','Answer consistency','ATTENTION',false,issues,'Resolve these before an officer has to ask.',pack.src));
    else
      reqs.push(R('consistency','Answer consistency','SUPPORTED',false,['No cross-answer conflicts among your declared facts'],null,pack.src));
  })();

  /* ComplianceEvaluator */
  if(p.compliance==='ban'){
    reqs.push(R('compliance','Immigration compliance','UNRESOLVED',true,
      ['You declared an ACTIVE re-entry ban','A live ban is binary, no preparation quality changes it while it stands'],
      'Confirm the ban scope and expiry; some can be appealed or lapse, until then this route is closed.',pack.src));
  } else if(p.compliance==='overstay-open'){
    reqs.push(R('compliance','Immigration compliance','UNRESOLVED',false,
      ['A past overstay/breach exists and nothing in this case explains it','An unexplained overstay is the heaviest history item an officer weighs, heavier than a refusal'],
      'Address it head-on: what happened, why, and the compliant travel since. Silence reads as evasion.',pack.src));
  } else if(p.compliance==='overstay-explained'){
    reqs.push(R('compliance','Immigration compliance','ATTENTION',false,
      ['A past overstay/breach exists WITH a documented explanation and compliant travel since','Explained history is survivable, it will still be read carefully'],
      'Keep the explanation + evidence of compliant travel since in the application.',pack.src));
  } else {
    reqs.push(R('compliance','Immigration compliance','SUPPORTED',false,['No overstays, breaches or bans declared'],null,pack.src));
  }

  /* RefusalEvaluator (depth engine) */
  if(isVisaRoute){
    if(p.refusal==='none'){
      reqs.push(R('refusal','Immigration history','SUPPORTED',false,['No previous refusals declared, your story starts clean'],null,pack.src));
    } else if(p.refusal==='addressed'){
      if(p.refusalChanged==='much'){
        reqs.push(R('refusal','Previous refusal, answered','SUPPORTED',false,
          ['Refusal exists, answered with evidence, AND circumstances have materially changed','This is the strongest possible position after a refusal: history answered reads as growth'],null,pack.src));
      } else {
        reqs.push(R('refusal','Previous refusal, thin change story','ATTENTION',false,
          ['Refusal answered, but you told us little has actually changed since','A cover note without changed circumstances is an explanation, not an answer'],
          'Strengthen the change story: what is concretely different now (tenure, finances, ties, itinerary)?',pack.src));
      }
    } else if(p.refusal==='unknown-reason'){
      reqs.push(R('refusal','Previous refusal, reason unknown','UNRESOLVED',false,
        ['A refusal exists but its stated reason is not known to you','Without the reason, this history cannot honestly be classified resolved or unresolved, by anyone','Guessing here would be malpractice; the letter is obtainable'],
        'Obtain the refusal letter (or request your records from the authority), no honest assessment of this history exists without it.',pack.src,true));
    } else {
      var recTr=['A previous refusal exists and nothing in this case answers it yet','The refusal itself is not the problem, the silence is'];
      if(p.refusalWhen==='within2y') recTr.push('It is recent (within 2 years), officers will almost certainly have it on file');
      else recTr.push('It is older than 2 years, still visible, still worth one clear paragraph');
      if(p.refusalWhere==='same') recTr.push('It was THIS destination that refused you, your new file will be read side-by-side with the old one');
      else recTr.push('The refusal was from a different country, declarable everywhere, but it weighs less on this route');
      reqs.push(R('refusal','Previous refusal, not yet answered','UNRESOLVED',false,recTr,
        'One cover note: what the concern was, what has changed, and the evidence for it.',pack.src));
    }
  }

  /* TravelHistoryEvaluator */
  if(isVisaRoute){
    reqs.push(p.travelHistory==='none'
      ? R('hist','Travel history','ATTENTION',false,['First international application, nothing adverse, nothing supportive either'],'Everything else must carry slightly more weight; that is normal.',pack.src)
      : R('hist','Travel history','SUPPORTED',false,['Prior compliant travel declared ('+p.travelHistory+'), supportive context'],null,pack.src));
  }
  return finish(p,routeKey,pack,reqs,facts);
}

function finish(p,routeKey,pack,reqs,facts){
  var g=0,a=0,r=0,materialRed=false,missingInfo=false;
  reqs.forEach(function(q){
    if(q.state==='SUPPORTED')g++; else if(q.state==='ATTENTION')a++; else {r++; if(q.material)materialRed=true; if(q.missing)missingInfo=true;}
  });
  var overall = materialRed?'RED' : missingInfo?'INSUFFICIENT INFO' : (a+r>0?'AMBER':'GREEN');
  return {version:VERSION,packDate:PACK_DATE,routeKey:routeKey,
    route:{name:pack.name,src:pack.src,fee:pack.fee},
    context:{route:routeKey,defaultCurrency:HOME_CUR[p.residence]||'AED',questionCount:visibleQuestions(p).length},
    facts:facts,reqs:reqs,counts:{g:g,a:a,r:r},overall:overall,
    disclaimer:'Readiness states describe your evidence, never the decision. All facts here are user-declared; the paid deep review verifies actual documents. Decisions are made solely by the government.'};
}

/* ============================================================
   SELF-TEST v3, engine + question-engine + evaluator depth
   ============================================================ */
function selfTest(){
  var results=[],P=0,F=0;
  function T(id,desc,cond){ results.push({id:id,desc:desc,pass:!!cond}); cond?P++:F++; }
  function base(over){ var b={nationality:'IN',residence:'AE',dest:'uk',purpose:'tourism',tripDays:10,
    salaryMonthly:25000,salaryCur:'AED',expensesMonthly:9000,savings:40000,savingsCur:'AED',
    tripCost:12000,tripCostCur:'AED',empType:'employed3',sponsor:'self',
    hotelBooked:true,returnTicket:true,insurance:true,refusal:'none',travelHistory:'some',
    passport:'valid6',deposit:'none',homeTies:'some',compliance:'none',invitation:true,leaveApproved:true,
    hostRelation:'sibling',hostStatus:'citizen',refusalWhen:'older',refusalChanged:'much',
    sponsorRelation:'parent',sponsorLocation:'home',bizRegistered:'yes',enrolLetter:true,companyAuth:true,refusalWhere:'other',sponsorScope:'full',supportVisa:'no'};
    for(var k in (over||{})) b[k]=over[k]; return b; }
  var ord={RED:0,AMBER:1,GREEN:2};
  function st(res,id){ var q=res.reqs.find(function(x){return x.id===id;}); return q?q.state:'MISSING'; }
  function vis(over){ return visibleQuestions(base(over)); }

  /* GOLDEN */
  var g1=evaluateCase(base());
  T('G1','Golden IN→UK strong case = GREEN', g1.overall==='GREEN');
  T('G1b','Funds trace shows required 14,400', g1.reqs.find(function(q){return q.id==='funds';}).trace.join('|').indexOf('14,400')>-1);
  var g2=evaluateCase(base({dest:'schengen',insurance:false}));
  T('G2','IN→Schengen without mandatory insurance = RED', g2.overall==='RED' && st(g2,'ins')==='UNRESOLVED');
  var g3=evaluateCase(base({nationality:'AE',dest:'schengen',insurance:false}));
  T('G3','AE→Schengen visa-free, missing rec. insurance = AMBER not RED', g3.routeKey==='schengen-visafree' && g3.overall==='AMBER');
  var g4=evaluateCase(base({nationality:'AE'}));
  T('G4','AE→UK = ETA route, GREEN', g4.routeKey==='uk-eta' && g4.overall==='GREEN');
  T('G4b','AE lite route: GREEN even with salary/employment absent',
    evaluateCase(base({nationality:'AE',salaryMonthly:null,expensesMonthly:null,empType:null})).overall==='GREEN');
  var g5=evaluateCase(base({dest:'jp',hotelBooked:false}));
  T('G5','IN→Japan, no hotel = AMBER', g5.routeKey==='jp-visitor' && g5.overall==='AMBER');
  var g6=evaluateCase(base({nationality:'AE',dest:'jp',tripDays:45}));
  T('G6','AE→Japan 45d > 30d waiver = RED', g6.routeKey==='jp-waiver' && g6.overall==='RED');
  var g7=evaluateCase(base({nationality:'AE',dest:'uae'}));
  T('G7','AE resident → UAE = home, GREEN', g7.routeKey==='home' && g7.overall==='GREEN');
  T('G8','IN→UAE = eVisa route', evaluateCase(base({nationality:'IN',residence:'IN',dest:'uae'})).routeKey==='uae-evisa');

  /* QUESTION INTELLIGENCE ENGINE */
  T('QE1','Tourism never asks host questions', vis().indexOf('egHostRel')===-1);
  T('QE2','Family visit asks host relationship + status', (function(){var v=vis({purpose:'family'});return v.indexOf('egHostRel')>-1&&v.indexOf('egHostStatus')>-1;})());
  T('QE3','Tourism hides the invitation question', vis().indexOf('egInvite')===-1);
  T('QE4','Business shows the invitation question', vis({purpose:'business'}).indexOf('egInvite')>-1);
  T('QE5','Self-funded hides sponsor sub-questions', vis().indexOf('egSponsorRel')===-1);
  T('QE6','Family sponsor asks relationship + location', (function(){var v=vis({sponsor:'family'});return v.indexOf('egSponsorRel')>-1&&v.indexOf('egSponsorLoc')>-1;})());
  T('QE7','Company sponsor asks authorization', vis({sponsor:'company'}).indexOf('egCompanyAuth')>-1);
  T('QE8','No refusal → no refusal follow-ups', vis().indexOf('egRefWhen')===-1);
  T('QE9','Refusal declared → recency + change questions appear', (function(){var v=vis({refusal:'unaddressed'});return v.indexOf('egRefWhen')>-1&&v.indexOf('egRefChanged')>-1;})());
  T('QE10','Employed shows NOC; unemployed hides it',
    vis().indexOf('egLeave')>-1 && vis({empType:'unemployed'}).indexOf('egLeave')===-1);
  T('QE11','Self-employed asks business registration', vis({empType:'self'}).indexOf('egBizReg')>-1);
  T('QE12','Student asks enrolment letter', vis({empType:'student'}).indexOf('egEnrol')>-1);
  T('QE13','AE lite route asks fewer questions than the visa route',
    vis({nationality:'AE'}).length < vis().length - 5);
  T('QE14','AE lite route hides salary, employment, refusal, deposit',
    (function(){var v=vis({nationality:'AE'});return ['egSalary','egEmp','egRefusal','egDeposit'].every(function(id){return v.indexOf(id)===-1;});})());
  T('QE15','Home route asks nearly nothing', vis({nationality:'AE',dest:'uae'}).length<=5);
  T('QE16','Route change changes the question set (UK-family vs Japan-tourism differ)',
    JSON.stringify(vis({purpose:'family'}))!==JSON.stringify(vis({dest:'jp'})));
  T('QE17','Currency intelligence: PK residence defaults PKR, IN→INR, AE→AED',
    HOME_CUR.PK==='PKR'&&HOME_CUR.IN==='INR'&&HOME_CUR.AE==='AED');
  T('QE18','Result exposes context (route + question count + default currency)',
    (function(){var x=evaluateCase(base({residence:'PK',nationality:'PK'}));return x.context&&x.context.defaultCurrency==='PKR'&&x.context.questionCount>0;})());

  /* HOST / PURPOSE DEPTH */
  T('H1','Family visit with unknown host status → purpose ATTENTION', st(evaluateCase(base({purpose:'family',hostStatus:'unknown'})),'purpose')==='ATTENTION');
  T('H2','Friend visit → higher evidence bar (ATTENTION even with invitation)', st(evaluateCase(base({purpose:'family',hostRelation:'friend'})),'purpose')==='ATTENTION');
  T('H3','Close-family host, status known, invitation → SUPPORTED', st(evaluateCase(base({purpose:'family'})),'purpose')==='SUPPORTED');

  /* REFUSAL DEPTH */
  T('RF1','Addressed + much changed → SUPPORTED', st(evaluateCase(base({refusal:'addressed',refusalChanged:'much'})),'refusal')==='SUPPORTED');
  T('RF2','Addressed but little changed → ATTENTION (explanation ≠ answer)', st(evaluateCase(base({refusal:'addressed',refusalChanged:'little'})),'refusal')==='ATTENTION');
  T('RF3','Unaddressed recent refusal → UNRESOLVED, overall AMBER never RED',
    (function(){var x=evaluateCase(base({refusal:'unaddressed',refusalWhen:'within2y'}));return st(x,'refusal')==='UNRESOLVED'&&x.overall==='AMBER';})());

  /* SPONSOR / EMPLOYMENT DEPTH */
  T('SP1','Distant sponsor relation downgrades funds to ATTENTION', st(evaluateCase(base({sponsor:'family',sponsorRelation:'other'})),'funds')==='ATTENTION');
  T('SP2','Company sponsor without authorization → funds ATTENTION', st(evaluateCase(base({sponsor:'company',companyAuth:false})),'funds')==='ATTENTION');
  T('SP3','Close-family sponsor keeps funds math unchanged', st(evaluateCase(base({sponsor:'family'})),'funds')===st(evaluateCase(base()),'funds'));
  T('EM1','Student + enrolment letter + some ties → ties SUPPORTED', st(evaluateCase(base({empType:'student'})),'ties')==='SUPPORTED');
  T('EM2','Student without enrolment letter → ties ATTENTION', st(evaluateCase(base({empType:'student',enrolLetter:false})),'ties')==='ATTENTION');
  T('EM3','Unregistered self-employment keeps ATTENTION with harder fix', st(evaluateCase(base({empType:'self',bizRegistered:'no'})),'ties')==='ATTENTION');

  /* NATIONALITY COVERAGE + DOCTRINE */
  T('NA1','Pakistani passport routes to the same UK visitor pack', evaluateCase(base({nationality:'PK'})).routeKey==='uk-visitor');
  T('NA2','DOCTRINE: identical profile IN vs PK → identical requirement states',
    JSON.stringify(evaluateCase(base({nationality:'PK'})).reqs.map(function(q){return q.id+q.state;}))===
    JSON.stringify(evaluateCase(base()).reqs.map(function(q){return q.id+q.state;})));
  T('NA3','Nigerian + Schengen no-insurance = RED', evaluateCase(base({nationality:'NG',dest:'schengen',insurance:false})).overall==='RED');
  T('NA4','Egyptian → UAE = eVisa route', evaluateCase(base({nationality:'EG',residence:'EG',dest:'uae'})).routeKey==='uae-evisa');
  T('NA5','PKR salary classifies like its AED twin',
    st(evaluateCase(base({nationality:'PK',salaryMonthly:1900000,salaryCur:'PKR'})),'funds')===st(evaluateCase(base()),'funds'));
  T('NA6','Unknown passport → UNKNOWN, never borrowed rules', evaluateCase(base({nationality:'XX'})).overall==='UNKNOWN');

  /* INSUFFICIENT INFO GATE */
  T('II1','Missing cost = INSUFFICIENT INFO not AMBER', evaluateCase(base({tripCost:null})).overall==='INSUFFICIENT INFO');
  T('II2','Material RED beats INSUFFICIENT', evaluateCase(base({dest:'schengen',insurance:false,tripCost:null})).overall==='RED');
  T('II3','Declared-adverse UNRESOLVED stays AMBER', evaluateCase(base({savings:11000})).overall==='AMBER');

  /* CONSISTENCY */
  T('CS1','Company sponsor + unemployed → consistency ATTENTION', st(evaluateCase(base({sponsor:'company',empType:'unemployed'})),'consistency')==='ATTENTION');
  T('CS2','30-day trip at 500 AED → unrealistic-cost ATTENTION', st(evaluateCase(base({tripDays:30,tripCost:500})),'consistency')==='ATTENTION');
  T('CS3','Coherent answers → consistency SUPPORTED', st(evaluateCase(base()),'consistency')==='SUPPORTED');
  T('CS4','Friend-host + family-sponsor cross-check flags for clarity', st(evaluateCase(base({purpose:'family',hostRelation:'friend',sponsor:'family'})),'consistency')==='ATTENTION');

  /* DETERMINISM / METAMORPHIC */
  T('D1','Same input → identical output ×3',
    JSON.stringify(evaluateCase(base()))===JSON.stringify(evaluateCase(base())) &&
    JSON.stringify(evaluateCase(base()))===JSON.stringify(evaluateCase(base())));
  var junk=base(); junk.name='Ayaan'; junk._id='xyz';
  T('M1','Unknown fields never change the result', JSON.stringify(evaluateCase(junk))===JSON.stringify(evaluateCase(base())));
  T('M2','Purpose change WITH invitation keeps overall equal',
    evaluateCase(base({purpose:'business'})).overall===evaluateCase(base()).overall);
  T('M2b','Business WITHOUT invitation matters', st(evaluateCase(base({purpose:'business',invitation:false})),'purpose')==='ATTENTION');

  /* PASSPORT */
  T('P1','Expired passport = RED on any route', evaluateCase(base({passport:'expired'})).overall==='RED');
  T('P2','<3mo on Schengen = RED', evaluateCase(base({dest:'schengen',passport:'under3'})).overall==='RED');
  T('P2b','<3mo on UK = AMBER not RED', evaluateCase(base({passport:'under3'})).overall==='AMBER');
  T('P3','<6mo rule: UAE eVisa under3 = RED', evaluateCase(base({nationality:'IN',residence:'IN',dest:'uae',passport:'under3'})).overall==='RED');
  T('P4','Fixing passport restores GREEN', evaluateCase(base({passport:'valid6'})).overall==='GREEN');

  /* DEPOSIT */
  T('DP1','Unexplained deposit downgrades funds', st(evaluateCase(base({deposit:'unexplained'})),'funds')==='ATTENTION');
  T('DP2','Explained deposit keeps GREEN', evaluateCase(base({deposit:'explained'})).overall==='GREEN');
  T('DP3','Explaining a deposit never lowers readiness',
    ord[evaluateCase(base({deposit:'explained'})).overall] >= ord[evaluateCase(base({deposit:'unexplained'})).overall]);

  /* TIES */
  T('T1','Employed but no NOC → ties ATTENTION', st(evaluateCase(base({leaveApproved:false})),'ties')==='ATTENTION');
  T('T2','Strong ties upgrade short tenure', st(evaluateCase(base({empType:'employed1',homeTies:'strong'})),'ties')==='SUPPORTED');
  T('T3','No home ties downgrade 3+yr employment', st(evaluateCase(base({homeTies:'none'})),'ties')==='ATTENTION');
  T('T4','Unemployed + strong ties → SUPPORTED', st(evaluateCase(base({empType:'unemployed',homeTies:'strong'})),'ties')==='SUPPORTED');
  T('T5','Adding ties never lowers readiness', ord[evaluateCase(base({homeTies:'strong'})).overall]>=ord[evaluateCase(base({homeTies:'none'})).overall]);

  /* COMPLIANCE */
  T('CM1','Active ban = RED', evaluateCase(base({compliance:'ban'})).overall==='RED');
  T('CM2','Unexplained overstay = AMBER never auto-RED', evaluateCase(base({compliance:'overstay-open'})).overall==='AMBER');
  T('CM3','Explained overstay = ATTENTION', st(evaluateCase(base({compliance:'overstay-explained'})),'compliance')==='ATTENTION');
  T('CM4','Explaining an overstay never lowers readiness',
    ord[evaluateCase(base({compliance:'overstay-explained'})).overall]>=ord[evaluateCase(base({compliance:'overstay-open'})).overall]);

  /* BOUNDARIES */
  T('B1','Schengen 90 days fits', st(evaluateCase(base({dest:'schengen',tripDays:90})),'stay')==='SUPPORTED');
  T('B2','Schengen 91 = RED', evaluateCase(base({dest:'schengen',tripDays:91})).overall==='RED');
  T('B3','Japan waiver 30 fits / 31 fails',
    st(evaluateCase(base({nationality:'AE',dest:'jp',tripDays:30})),'stay')==='SUPPORTED' &&
    evaluateCase(base({nationality:'AE',dest:'jp',tripDays:31})).overall==='RED');
  T('B4','Salary 0 with strong savings still evaluable', st(evaluateCase(base({salaryMonthly:0})),'funds')!=='MISSING');
  T('B5','Negative salary → INSUFFICIENT INFO', evaluateCase(base({salaryMonthly:-5})).overall==='INSUFFICIENT INFO');
  T('B7','Zero trip days → INSUFFICIENT INFO', evaluateCase(base({tripDays:0})).overall==='INSUFFICIENT INFO');
  T('B8','Savings 10,000,000 → GREEN, no overflow', evaluateCase(base({savings:10000000})).overall==='GREEN');

  /* CURRENCY */
  T('C1','INR conversion appears in trace',
    evaluateCase(base({salaryMonthly:100000,salaryCur:'INR',savings:40000})).reqs.find(function(q){return q.id==='funds';}).trace.join('|').indexOf('INR')>-1);
  T('C2','Equivalent INR twin classifies identically',
    st(evaluateCase(base({salaryMonthly:567000,salaryCur:'INR'})),'funds')===st(evaluateCase(base()),'funds'));
  T('C3','Unknown currency → UNRESOLVED, never silent', st(evaluateCase(base({savingsCur:'XYZ'})),'funds')==='UNRESOLVED');

  /* MONOTONICITY */
  T('N1','Adding insurance never lowers', ord[evaluateCase(base({dest:'schengen',insurance:true})).overall]>=ord[evaluateCase(base({dest:'schengen',insurance:false})).overall]);
  T('N2','More savings never lowers', ord[evaluateCase(base({savings:41000})).overall]>=ord[evaluateCase(base({savings:40000})).overall]);
  T('N3','Hotel on Schengen never hurts', ord[evaluateCase(base({dest:'schengen',hotelBooked:true})).overall]>=ord[evaluateCase(base({dest:'schengen',hotelBooked:false})).overall]);
  T('N4','Addressing refusal never hurts', ord[evaluateCase(base({refusal:'addressed'})).overall]>=ord[evaluateCase(base({refusal:'unaddressed'})).overall]);

  /* INVARIANTS */
  T('I1','No numeric score anywhere', JSON.stringify(evaluateCase(base())).indexOf('"score"')===-1);
  T('I2','Counts reconcile',
    (function(){var x=evaluateCase(base({dest:'schengen',insurance:false}));
      var g=0,a=0,r=0;x.reqs.forEach(function(q){q.state==='SUPPORTED'?g++:q.state==='ATTENTION'?a++:r++;});
      return g===x.counts.g&&a===x.counts.a&&r===x.counts.r;})());
  T('I3','RED ⇔ material UNRESOLVED',
    (function(){var x=evaluateCase(base({dest:'schengen',insurance:false}));
      return (x.overall==='RED')===x.reqs.some(function(q){return q.material&&q.state==='UNRESOLVED';});})());
  T('I4','Every non-SUPPORTED requirement carries a fix',
    evaluateCase(base({dest:'schengen',insurance:false,refusal:'unaddressed',savings:11000,passport:'under3',deposit:'unexplained',compliance:'overstay-open',leaveApproved:false,invitation:false,purpose:'family',hostStatus:'unknown'}))
      .reqs.filter(function(q){return q.state!=='SUPPORTED';}).every(function(q){return !!q.fix;}));
  T('I5','Every requirement carries a rule source', evaluateCase(base()).reqs.every(function(q){return !!q.ruleRef;}));
  T('I6','Every requirement carries a trace', evaluateCase(base()).reqs.every(function(q){return q.trace.length>0;}));

  /* CASEWORKER GATES (v2.1) */
  T('CW1','Refusal with UNKNOWN reason → INSUFFICIENT INFO, never guessed',
    evaluateCase(base({refusal:'unknown-reason'})).overall==='INSUFFICIENT INFO');
  T('CW2','Same-destination refusal reads heavier in the trace (states equal, evidence decides, not fear)',
    (function(){var s1=evaluateCase(base({refusal:'unaddressed',refusalWhere:'same'})),s2=evaluateCase(base({refusal:'unaddressed',refusalWhere:'other'}));
      var t1=s1.reqs.find(function(q){return q.id==='refusal';}).trace.join('|');
      return t1.indexOf('side-by-side')>-1&&st(s1,'refusal')===st(s2,'refusal');})());
  T('CW3','FALSE-GREEN guard: strong finances cannot mask refusal+deposit+vague purpose',
    evaluateCase(base({salaryMonthly:80000,savings:500000,refusal:'unaddressed',deposit:'unexplained',hotelBooked:false})).overall!=='GREEN');
  T('CW4','FALSE-RED guard: low income + strong sponsor + full evidence is never RED',
    evaluateCase(base({salaryMonthly:3000,savings:8000,sponsor:'family',sponsorRelation:'parent'})).overall!=='RED');
  T('CW5','Funds requirement is labeled a HEURISTIC, not law',
    evaluateCase(base()).reqs.find(function(q){return q.id==='funds';}).kind==='heuristic');
  T('CW6','Mandatory Schengen insurance is labeled an OFFICIAL RULE',
    evaluateCase(base({dest:'schengen',insurance:false})).reqs.find(function(q){return q.id==='ins';}).kind==='rule');
  T('CW7','Every requirement carries an epistemic label',
    evaluateCase(base()).reqs.every(function(q){return !!q.kindLabel;}));
  T('CW8','UK funds trace cites the UKVI correlation benchmark',
    evaluateCase(base()).reqs.find(function(q){return q.id==='funds';}).trace.join('|').indexOf('correlate with declared income')>-1);
  T('CW9','Partial sponsorship keeps the applicant’s own math in play',
    evaluateCase(base({sponsor:'family',sponsorScope:'part',savings:11000})).reqs.find(function(q){return q.id==='funds';}).trace.join('|').indexOf('remainder')>-1);
  T('CW10','Reproducibility ×10, byte-identical',
    (function(){var ref=JSON.stringify(evaluateCase(base()));for(var i=0;i<10;i++){if(JSON.stringify(evaluateCase(base()))!==ref)return false;}return true;})());
  T('CW11','Refusal follow-ups include jurisdiction question',
    visibleQuestions(base({refusal:'unaddressed'})).indexOf('egRefWhere')>-1);
  T('CW12','Sponsor scope question appears only when sponsored',
    visibleQuestions(base({sponsor:'family'})).indexOf('egSponsorScope')>-1 && visibleQuestions(base()).indexOf('egSponsorScope')===-1);

  /* EXPANDED DESTINATION COVERAGE (v2.2) */
  T('XC1','IN→US routes to B-1/B-2', evaluateCase(base({dest:'us'})).routeKey==='us-b1b2');
  T('XC2','IN→US strong case = GREEN', evaluateCase(base({dest:'us'})).overall==='GREEN');
  T('XC3','IN→Canada routes to TRV', evaluateCase(base({dest:'ca'})).routeKey==='ca-trv');
  T('XC4','AE→Canada still needs a TRV (not visa-free)', evaluateCase(base({nationality:'AE',dest:'ca'})).routeKey==='ca-trv');
  T('XC5','IN→Australia routes to subclass 600', evaluateCase(base({dest:'au'})).routeKey==='au-600');
  T('XC6','Australia 400-day stay exceeds the 365 ceiling = RED', evaluateCase(base({dest:'au',tripDays:400})).overall==='RED');
  T('XC7','IN→Singapore needs an entry visa', evaluateCase(base({dest:'sg'})).routeKey==='sg-visa');
  T('XC8','AE→Singapore is visa-free (lite)', (function(){var x=evaluateCase(base({nationality:'AE',dest:'sg'}));return x.routeKey==='sg-free';})());
  T('XC9','Singapore 31-day stay > 30 ceiling = RED', evaluateCase(base({dest:'sg',tripDays:31})).overall==='RED');
  T('XC10','IN→NZ routes to Visitor visa; AE→NZ routes to NZeTA',
    evaluateCase(base({dest:'nz'})).routeKey==='nz-visitor' && evaluateCase(base({nationality:'AE',dest:'nz'})).routeKey==='nz-eta');
  T('XC11','TÜRKIYE DYNAMIC: no supporting visa → consulate route',
    evaluateCase(base({dest:'tr',supportVisa:'no'})).routeKey==='tr-consulate');
  T('XC12','TÜRKIYE DYNAMIC: a valid US/UK/Schengen/Ireland visa unlocks the e-Visa',
    evaluateCase(base({dest:'tr',supportVisa:'yes'})).routeKey==='tr-evisa');
  T('XC13','AE→Türkiye is visa-free', evaluateCase(base({nationality:'AE',dest:'tr'})).routeKey==='tr-free');
  T('XC14','Türkiye supporting-visa question appears only for Türkiye + visa-national',
    visibleQuestions(base({dest:'tr'})).indexOf('egSupportVisa')>-1
    && visibleQuestions(base({dest:'us'})).indexOf('egSupportVisa')===-1
    && visibleQuestions(base({nationality:'AE',dest:'tr'})).indexOf('egSupportVisa')===-1);
  T('XC15','6-month passport rule: expired passport on US = RED', evaluateCase(base({dest:'us',passport:'expired'})).overall==='RED');
  T('XC16','3-month passport rule: under-3 on NZ = RED (binary minimum)', evaluateCase(base({dest:'nz',passport:'under3'})).overall==='RED');
  T('XC17','DOCTRINE preserved: identical IN vs PK case on the US route → identical states',
    JSON.stringify(evaluateCase(base({nationality:'PK',dest:'us'})).reqs.map(function(q){return q.id+q.state;}))===
    JSON.stringify(evaluateCase(base({dest:'us'})).reqs.map(function(q){return q.id+q.state;})));
  T('XC18','US route surfaces the interview channel fact',
    evaluateCase(base({dest:'us'})).facts.some(function(f){return f[1].indexOf('interview')>-1;}));
  T('XC19','Türkiye e-Visa route notes the supporting visa must stay valid',
    evaluateCase(base({dest:'tr',supportVisa:'yes'})).facts.some(function(f){return f[0]==='Conditional e-Visa';}));
  T('XC20','Every new route still gives every requirement a rule source',
    ['us','ca','au','sg','tr','nz'].every(function(dk){return evaluateCase(base({dest:dk})).reqs.every(function(q){return !!q.ruleRef;});}));
  T('XC21','Determinism holds on an expanded route ×5',
    (function(){var ref=JSON.stringify(evaluateCase(base({dest:'tr',supportVisa:'yes'})));for(var i=0;i<5;i++){if(JSON.stringify(evaluateCase(base({dest:'tr',supportVisa:'yes'})))!==ref)return false;}return true;})());
  return {version:VERSION,pass:P,fail:F,total:P+F,results:results};
}
/* --- runtime rule-pack override: update rules by uploading ONE JSON file, no redeploy ---
   assets/rulepacks.json shape: {packDate:"Sep 2026", fx:{INR:0.044,...}, packs:{"uk-visitor":{fee:"£140",maxDays:180,...}}}
   Merges over the embedded packs; embedded packs remain the offline fallback. */
var PACKS_SOURCE='embedded';
function applyPackOverride(j){
  if(!j||typeof j!=='object')return false;
  if(!(j.fx&&Object.keys(j.fx).length)&&!(j.packs&&Object.keys(j.packs).length))return false;
  if(j.packDate)PACK_DATE=j.packDate;
  if(j.fx)for(var k in j.fx){if(typeof j.fx[k]==='number'&&j.fx[k]>0)FX[k]=j.fx[k];}
  if(j.packs)for(var pk in j.packs){if(PACKS[pk]){for(var f in j.packs[pk])PACKS[pk][f]=j.packs[pk][f];}}
  PACKS_SOURCE='rulepacks.json · '+(j.version||PACK_DATE);
  return true;
}
/* reflect the live rule-pack date into any ".pack-date" stamp on the page */
function fillPackDate(){try{var n=document.querySelectorAll('.pack-date');for(var i=0;i<n.length;i++)n[i].textContent=PACK_DATE;}catch(e){}}
fillPackDate();
if(typeof fetch==='function'){
  try{fetch('assets/rulepacks.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():null;})
    .then(function(j){if(j)applyPackOverride(j);fillPackDate();}).catch(function(){});}catch(e){}
}
return {evaluate:evaluateCase,selfTest:selfTest,PACKS:PACKS,FX:FX,VERSION:VERSION,PACK_DATE:PACK_DATE,
        QPACK:QPACK,visibleQuestions:visibleQuestions,ctxOf:ctxOf,HOME_CUR:HOME_CUR,
        applyPackOverride:applyPackOverride,packsSource:function(){return PACKS_SOURCE;}};
})();


/* ============ Journiq journey stage, live rule-engine UI v2 ============ */
(function(){
  var form=document.getElementById('engForm'); if(!form)return;
  var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var isTeaser=!!window.WHIZZA_TEASER;
  function V(id){return document.getElementById(id).value;}
  function N(id){var v=document.getElementById(id).value;return v===''?null:+v;}
  function C(id){return document.getElementById(id).checked;}
  function profile(){return window.WHIZZA_PROFILE();}

  var CITY={AE:'DUBAI',IN:'MUMBAI',PK:'KARACHI',BD:'DHAKA',LK:'COLOMBO',NG:'LAGOS',EG:'CAIRO'};
  var DCITY={uk:'LONDON',schengen:'PARIS',jp:'TOKYO',uae:'DUBAI',us:'NEW YORK',ca:'TORONTO',au:'SYDNEY',sg:'SINGAPORE',tr:'ISTANBUL',nz:'AUCKLAND'};
  var chainSteps=['RULE','REQUIREMENT','CLAIM','FACT','CONSISTENCY','RISK','MITIGATION','READINESS'];
  var COL={SUPPORTED:'#35D07F',ATTENTION:'#FFB547',UNRESOLVED:'#FF7A7E'};

  function engEsc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function engWrap(s,max){
    s=String(s).toUpperCase().trim();
    var words=s.split(/\s+/),lines=[],cur='';
    for(var i=0;i<words.length;i++){
      var t=cur?cur+' '+words[i]:words[i];
      if(t.length>max&&cur){lines.push(cur);cur=words[i];}else cur=t;
    }
    if(cur)lines.push(cur);
    if(lines.length>2)lines=[lines[0],lines.slice(1).join(' ')];
    if(lines[1]&&lines[1].length>max+3)lines[1]=lines[1].slice(0,max+2)+'…';
    return lines;
  }
  function buildViz(res,p){
    var svg=document.getElementById('engViz');
    var anim=!RM;
    var n=res.reqs.length;
    var originCity=(p.residenceCity||CITY[p.residence]||'HOME').toUpperCase();
    var destCity=(p.destCity||DCITY[p.dest]||'DESTINATION').toUpperCase();
    var A={x:70,y:96}, B={x:750,y:70};
    var d='M '+A.x+' '+A.y+' Q 410 -18 '+B.x+' '+B.y;

    var defs='<defs>'
      +'<filter id="egGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'
      +'<filter id="egBlur" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="4.5"/></filter>'
      +'<radialGradient id="egHubCore"><stop offset="0%" stop-color="#EAFBFF"/><stop offset="45%" stop-color="#5CD4F5"/><stop offset="100%" stop-color="#2E8FD0"/></radialGradient>'
      +'<radialGradient id="egHubAura"><stop offset="0%" stop-color="rgba(92,200,255,.55)"/><stop offset="100%" stop-color="rgba(92,200,255,0)"/></radialGradient>'
      +'<radialGradient id="egOrbDim"><stop offset="0%" stop-color="rgba(195,210,255,.55)"/><stop offset="100%" stop-color="rgba(120,140,220,.08)"/></radialGradient>'
      +'<linearGradient id="egRoute" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#4CC9F0"/><stop offset="50%" stop-color="#8E86F0"/><stop offset="100%" stop-color="#F04E7C"/></linearGradient>'
      +'<linearGradient id="egTrail" x1="1" y1="0" x2="0" y2="0"><stop offset="0%" stop-color="rgba(126,242,212,.9)"/><stop offset="100%" stop-color="rgba(126,242,212,0)"/></linearGradient>'
      +'<radialGradient id="egBg" cx="50%" cy="28%" r="75%"><stop offset="0%" stop-color="rgba(99,91,255,.16)"/><stop offset="55%" stop-color="rgba(40,30,90,.05)"/><stop offset="100%" stop-color="rgba(5,7,20,0)"/></radialGradient>'
      +'<linearGradient id="egSweepGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="rgba(150,215,255,0)"/><stop offset="50%" stop-color="rgba(185,238,255,.72)"/><stop offset="100%" stop-color="rgba(150,215,255,0)"/></linearGradient>'
      +'</defs>';

    var stars='';for(var i=0;i<72;i++){var sx=(i*127)%820,sy=(i*193)%300,sr=(i%6===0?1.5:(i%3===0?1.1:0.8));
      stars+='<circle class="egStar" cx="'+sx+'" cy="'+sy+'" r="'+sr+'" fill="rgba(175,195,255,.55)"'+(anim?' style="animation-delay:'+((i%12)*0.28).toFixed(2)+'s"':'')+'/>';}

    var nodes='',links='',pulses='';
    for(var k=0;k<n;k++){
      var cols=Math.ceil(n/2), col=k%cols, row=k<cols?0:1;
      var x=90+(640/(Math.max(cols-1,1)))*col, y=row===0?190:255, cy=y-18, ly=y-14;
      var q=res.reqs[k], beg=(k*0.14).toFixed(2);
      links+='<line id="egL'+k+'" class="egLink" x1="410" y1="120" x2="'+x+'" y2="'+ly+'" stroke="rgba(150,170,235,.16)" stroke-width="1.3" stroke-dasharray="4 7" opacity=".5"/>';
      if(anim)pulses+='<circle id="egP'+k+'" class="egPulse" r="2" fill="rgba(140,205,255,.9)" opacity="0" filter="url(#egGlow)">'
        +'<animate attributeName="cx" values="410;'+x.toFixed(1)+'" dur="1.9s" begin="'+beg+'s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .6 1"/>'
        +'<animate attributeName="cy" values="120;'+ly+'" dur="1.9s" begin="'+beg+'s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .6 1"/>'
        +'<animate attributeName="opacity" values="0;.95;.95;0" keyTimes="0;.12;.82;1" dur="1.9s" begin="'+beg+'s" repeatCount="indefinite"/></circle>';
      var lab=engWrap(q.label,17),tsp='';
      for(var li=0;li<lab.length;li++){tsp+='<tspan x="'+x+'" dy="'+(li===0?0:10.5)+'">'+engEsc(lab[li])+'</tspan>';}
      nodes+='<g id="egN'+k+'" class="egN" opacity=".32">'
        +'<circle id="egR'+k+'" class="egRipple" cx="'+x+'" cy="'+cy+'" r="8" fill="none" stroke="rgba(150,170,235,.4)" stroke-width="2"/>'
        +'<circle id="egH'+k+'" class="egHalo" cx="'+x+'" cy="'+cy+'" r="11" fill="rgba(150,170,235,.4)" filter="url(#egBlur)"/>'
        +'<circle id="egO'+k+'" class="egOrb" cx="'+x+'" cy="'+cy+'" r="7.5" fill="url(#egOrbDim)" stroke="rgba(160,175,255,.35)" stroke-width="1.3"/>'
        +'<circle cx="'+(x-2)+'" cy="'+(cy-2.6)+'" r="2.1" fill="rgba(255,255,255,.55)"/>'
        +'<text x="'+x+'" y="'+(y+2)+'" text-anchor="middle" font-size="9" font-weight="700" letter-spacing=".03em" fill="#8FA0D8" font-family="Source Sans 3,system-ui,sans-serif">'+tsp+'</text></g>';
    }

    var hub='';
    hub+='<circle cx="410" cy="120" r="32" fill="url(#egHubAura)">'+(anim?'<animate attributeName="r" values="26;42;26" dur="3.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".5;.16;.5" dur="3.8s" repeatCount="indefinite"/>':' ')+'</circle>';
    if(anim)hub+='<circle cx="410" cy="120" r="16" fill="none" stroke="rgba(120,200,255,.4)" stroke-width="1" stroke-dasharray="3 7"><animateTransform attributeName="transform" type="rotate" from="0 410 120" to="360 410 120" dur="13s" repeatCount="indefinite"/></circle>'
      +'<circle cx="410" cy="120" r="23" fill="none" stroke="rgba(180,150,255,.32)" stroke-width="1" stroke-dasharray="2 6"><animateTransform attributeName="transform" type="rotate" from="360 410 120" to="0 410 120" dur="19s" repeatCount="indefinite"/></circle>';
    hub+='<circle id="egHub" cx="410" cy="120" r="6" fill="url(#egHubCore)" filter="url(#egGlow)">'+(anim?'<animate attributeName="r" values="5;7.5;5" dur="2s" repeatCount="indefinite"/>':'')+'</circle>';

    var route='<path d="'+d+'" fill="none" stroke="rgba(120,160,255,.1)" stroke-width="5" stroke-linecap="round"/>'
      +'<path id="egPath" class="egRoute" d="'+d+'" fill="none" stroke="url(#egRoute)" stroke-width="2" stroke-dasharray="4 8" stroke-linecap="round" filter="url(#egGlow)"/>';

    var origin='<circle cx="'+A.x+'" cy="'+A.y+'" r="11" fill="none" stroke="rgba(76,201,240,.5)" stroke-width="1.3">'+(anim?'<animate attributeName="r" values="9;16;9" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values=".65;0;.65" dur="3s" repeatCount="indefinite"/>':'')+'</circle>'
      +'<circle cx="'+A.x+'" cy="'+A.y+'" r="6" fill="#4CC9F0" filter="url(#egGlow)"/>'
      +'<text x="'+A.x+'" y="'+(A.y+24)+'" text-anchor="middle" font-size="10.5" font-weight="700" letter-spacing=".14em" fill="#CBD6FF" font-family="Source Sans 3,system-ui,sans-serif">'+originCity+'</text>';
    var dest='<g>'+(anim?'<animateTransform attributeName="transform" type="rotate" from="0 '+B.x+' '+B.y+'" to="360 '+B.x+' '+B.y+'" dur="24s" repeatCount="indefinite"/>':'')+'<circle cx="'+B.x+'" cy="'+B.y+'" r="13" fill="none" stroke="rgba(240,78,124,.4)" stroke-width="1" stroke-dasharray="2 5"/></g>'
      +'<circle id="egDestDot" cx="'+B.x+'" cy="'+B.y+'" r="6" fill="#F04E7C" filter="url(#egGlow)"/>'
      +'<text x="'+B.x+'" y="'+(B.y+24)+'" text-anchor="middle" font-size="10.5" font-weight="700" letter-spacing=".14em" fill="#CBD6FF" font-family="Source Sans 3,system-ui,sans-serif">'+destCity+'</text>';
    var plane='<g id="egPlane"><path d="M-4 0 L-36 -2.6 L-36 2.6 Z" fill="url(#egTrail)" opacity=".9"/>'
      +'<path d="M11 0 L2.4 2 L-3.6 7.6 L-2.2 1.8 L-8.4 1 L-10.8 2.7 L-12.4 2 L-9.9 0 L-12.4 -2 L-10.8 -2.7 L-8.4 -1 L-2.2 -1.8 L-3.6 -7.6 L2.4 -2 Z" fill="#C9FBEA" filter="url(#egGlow)"/></g>';

    svg.innerHTML=defs+'<rect x="0" y="0" width="820" height="300" fill="url(#egBg)"/>'+stars
      +route+links+pulses+hub+nodes+origin+dest+plane;
    return {path:document.getElementById('egPath'),plane:document.getElementById('egPlane')};
  }
  function movePlane(viz,frac){
    try{var L=viz.path.getTotalLength();var pt=viz.path.getPointAtLength(L*Math.min(Math.max(frac,0),1));
      var pt2=viz.path.getPointAtLength(Math.min(L*Math.min(frac+0.012,1),L));
      var ang=Math.atan2(pt2.y-pt.y,pt2.x-pt.x)*180/Math.PI;
      viz.plane.setAttribute('transform','translate('+pt.x+','+pt.y+') rotate('+ang+')');}catch(e){}
  }
  function lightNode(k,state){
    var g=document.getElementById('egN'+k); if(!g)return;
    var col=COL[state];
    var orb=document.getElementById('egO'+k), halo=document.getElementById('egH'+k),
        rip=document.getElementById('egR'+k), l=document.getElementById('egL'+k),
        pulse=document.getElementById('egP'+k), txt=g.querySelector('text');
    g.setAttribute('opacity','1'); g.classList.add('on');
    if(orb){orb.setAttribute('fill',col);orb.setAttribute('stroke',col);}
    if(halo)halo.setAttribute('fill',col);
    if(rip)rip.setAttribute('stroke',col);
    if(txt)txt.setAttribute('fill','#EAF1FF');
    /* this link's analysis is done: lock it SOLID (stop the flowing dash) and end its flow pulse */
    if(l){l.setAttribute('stroke',col);l.setAttribute('opacity','.95');l.setAttribute('stroke-width','1.8');l.classList.add('egLink--done');}
    if(pulse)pulse.remove();
    g.classList.remove('lit'); try{g.getBoundingClientRect();}catch(e){} g.classList.add('lit');
  }
  function sweepViz(){
    if(RM)return;
    var svg=document.getElementById('engViz'); if(!svg)return;
    var old=document.getElementById('egSweep'); if(old)old.remove();
    svg.insertAdjacentHTML('beforeend','<g id="egSweep" transform="translate(-90,0)" opacity="0" style="pointer-events:none">'
      +'<rect x="-46" y="0" width="92" height="300" fill="url(#egSweepGrad)" filter="url(#egBlur)"/>'
      +'<rect x="-2" y="0" width="4" height="300" fill="rgba(225,250,255,.98)" filter="url(#egGlow)"/></g>');
    var g=document.getElementById('egSweep'); if(!g)return;
    var t0=performance.now();
    (function f(now){
      var k=Math.min((now-t0)/1150,1), e=1-Math.pow(1-k,3), x=-90+e*1000;
      g.setAttribute('transform','translate('+x.toFixed(1)+',0)');
      g.setAttribute('opacity',(k<0.12?k/0.12:(k>0.88?(1-k)/0.12:1)).toFixed(2));
      if(k<1)requestAnimationFrame(f); else g.remove();
    })(t0);
  }
  /* freeze the graph to a constant, settled final state once the read is complete */
  function settleViz(){
    var svg=document.getElementById('engViz'); if(!svg)return;
    svg.classList.add('eng-settled');
    var path=document.getElementById('egPath');
    if(path){path.classList.remove('egRoute');path.setAttribute('stroke-dasharray','none');path.setAttribute('stroke-width','2.4');path.setAttribute('opacity','.75');}
    svg.querySelectorAll('.egPulse').forEach(function(p){p.remove();});
    try{svg.pauseAnimations();}catch(e){}
  }

  function countUp(el,to,ms){
    if(RM||!to){el.textContent=to;return;}
    var t0=performance.now();
    (function f(now){var k=Math.min((now-t0)/ms,1);
      el.textContent=Math.round(to*(1-Math.pow(1-k,3)));
      if(k<1)requestAnimationFrame(f);})(performance.now());
  }
  function renderSummary(res){
    var sum=document.getElementById('engSummary'); if(!sum)return;
    var g=res.counts.g||0,a=res.counts.a||0,r=res.counts.r||0,tot=g+a+r;
    var insuff=res.overall==='INSUFFICIENT INFO';
    var pct=tot?Math.round(g/tot*100):0;
    var ovCol=res.overall==='GREEN'?'#35D07F':res.overall==='AMBER'?'#FFB547':res.overall==='RED'?'#FF7A7E':'#8E86F0';
    var C=326.73;
    sum.innerHTML=
      '<div class="eng-ring"><svg viewBox="0 0 132 132" aria-hidden="true">'
        +'<circle class="rtrack" cx="66" cy="66" r="52"/>'
        +'<circle class="rarc" cx="66" cy="66" r="52" stroke="'+ovCol+'" stroke-dasharray="'+C+'" stroke-dashoffset="'+C+'"/></svg>'
        +'<div class="eng-ring-c"><div class="eng-ring-pct">'+(insuff?'—':'<span data-cu="'+pct+'">0</span>%')+'</div>'
        +'<div class="eng-ring-lab">'+(insuff?'NEED INFO':'READY')+'</div></div></div>'
      +'<div class="eng-tiles">'
        +'<div class="eng-tile g"><div class="eng-tile-n" data-cu="'+g+'">0</div><div class="eng-tile-l">Supported</div></div>'
        +'<div class="eng-tile a"><div class="eng-tile-n" data-cu="'+a+'">0</div><div class="eng-tile-l">Needs attention</div></div>'
        +'<div class="eng-tile r"><div class="eng-tile-n" data-cu="'+r+'">0</div><div class="eng-tile-l">Unresolved</div></div>'
        +'<div class="eng-bar"><div class="eng-bar-track">'
          +'<div class="eng-bar-seg g"></div><div class="eng-bar-seg a"></div><div class="eng-bar-seg r"></div></div></div></div>';
    var arc=sum.querySelector('.rarc'), segs=sum.querySelectorAll('.eng-bar-seg');
    function paint(){
      if(arc)arc.style.strokeDashoffset=(C*(1-(insuff?0:pct)/100)).toFixed(1);
      if(tot){segs[0].style.width=(g/tot*100)+'%';segs[1].style.width=(a/tot*100)+'%';segs[2].style.width=(r/tot*100)+'%';}
    }
    if(RM){paint();sum.querySelectorAll('[data-cu]').forEach(function(e){e.textContent=e.getAttribute('data-cu');});}
    else requestAnimationFrame(function(){requestAnimationFrame(function(){
      paint();sum.querySelectorAll('[data-cu]').forEach(function(e){countUp(e,+e.getAttribute('data-cu'),900);});});});
    sum.classList.add('on');
  }

  var RUN_GEN=0;
  var runBtnEl=document.getElementById('egRun'),RUN_LABEL=runBtnEl?runBtnEl.textContent:'';
  function runBusy(b){if(!runBtnEl)return;runBtnEl.disabled=b;runBtnEl.textContent=b?'Reading your route…':RUN_LABEL;}
  function run(){
    var gen=++RUN_GEN;
    runBusy(true);
    var p=profile();
    var res=WHIZZA_ENGINE.evaluate(p);
    var con=document.getElementById('engConsole'), out=document.getElementById('engReqs'),
        ver=document.getElementById('engVerdict'), status=document.getElementById('engStatus');
    con.innerHTML='';out.innerHTML='';ver.innerHTML='';
    out.classList.add('eng-reqs-grid');
    var sumEl=document.getElementById('engSummary');if(sumEl){sumEl.innerHTML='';sumEl.classList.remove('on');}
    document.getElementById('engStage').style.display='block';
    var chain=document.getElementById('engChain');
    chain.innerHTML=chainSteps.map(function(s,i){return '<span data-step="'+i+'">'+s+'</span>';}).join('<b>→</b>');
    var viz=buildViz(res,p);
    movePlane(viz,0);
    /* fresh run: un-freeze the graph if a previous run settled it */
    var vsvg=document.getElementById('engViz'); if(vsvg){vsvg.classList.remove('eng-settled'); try{vsvg.unpauseAnimations();}catch(e){}}

    var lines=[];
    lines.push({t:'WHIZZA '+res.version+' · rule packs '+res.packDate+' · running locally in your browser',c:'dim',status:'Journiq is opening your route…'});
    res.facts.forEach(function(f){lines.push({t:f[0].toUpperCase()+': '+f[1],c:'route',step:0,status:f[1]});});
    res.reqs.forEach(function(q,qi){
      lines.push({t:'',c:'dim'});
      lines.push({t:'REQUIREMENT '+(qi+1)+' · '+q.label,c:'req',step:1,status:'Checking: '+q.label+'…'});
      q.trace.forEach(function(tl){ if(tl) lines.push({t:'  '+tl,c:'calc',step:4}); });
      lines.push({t:'  ⇒ '+q.state,c:q.state==='SUPPORTED'?'g':q.state==='ATTENTION'?'a':'r',step:5,card:qi,node:{k:qi,s:q.state},
        status:q.label+' ⇒ '+q.state});
    });
    lines.push({t:'',c:'dim'});
    lines.push({t:'READINESS: '+res.overall,c:res.overall==='GREEN'?'g':res.overall==='AMBER'?'a':'r',step:7,final:true,
      status:'Readiness: '+res.overall});

    function verdict(){
      runBusy(false);
      movePlane(viz,1);
      if(!RM)setTimeout(sweepViz,120);
      /* analysis complete: mark every chain step done, then freeze the graph to a constant final state */
      var chEnd=document.getElementById('engChain');
      if(chEnd)chEnd.querySelectorAll('span').forEach(function(s){s.classList.remove('on');s.classList.add('done');});
      if(!RM)setTimeout(settleViz,420);
      renderSummary(res);
      var actionable=res.reqs.filter(function(q){return q.state!=='SUPPORTED';});
      var passed=res.reqs.filter(function(q){return q.state==='SUPPORTED';});
      var reqHtml='';
      if(actionable.length)reqHtml+='<div class="eng-reqs-grid">'+actionable.map(cardFor).join('')+'</div>';
      if(passed.length)reqHtml+='<details class="eng-passed">'
        +'<summary><b>'+passed.length+'</b> requirement'+(passed.length===1?'':'s')+' already supported</summary>'
        +'<div class="eng-reqs-grid eng-passed-grid">'+passed.map(cardFor).join('')+'</div></details>';
      out.classList.remove('eng-reqs-grid');
      out.innerHTML=reqHtml;
      var cls=res.overall==='GREEN'?'g':res.overall==='AMBER'?'a':res.overall==='RED'?'r':'i';
      var msg=res.overall==='GREEN'?'Every requirement this engine can check is supported by what you declared. Declared is not verified, Journiq reads your actual documents and gives you the full-confidence version of this answer.'
        :res.overall==='AMBER'?'Your case is workable, the items above need answers before an officer asks. Journiq turns each fix into a checked-off document.'
        :res.overall==='RED'?'A binary rule is unmet, fix the red item first; everything else is secondary. Journiq will re-check the moment you have.'
        :'The engine refuses to guess. Complete the missing inputs, nothing is assumed for you or against you.';
      var cta=isTeaser?'<a class="btn btn-hero" href="/waitlist">Join the waitlist, verify it on real documents →</a>'
                      :'<a class="btn btn-hero" href="#stress">Verify it on my real documents →</a>';
      var flips=res.reqs.filter(function(q){return q.state!=='SUPPORTED'&&q.fix;}).slice(0,3)
        .map(function(q){return '<li>'+q.fix+'</li>';}).join('');
      ver.innerHTML='<div class="eng-verdict eng-v'+cls+'"><div class="eng-vstate">'+res.overall+'</div>'
        +'<p>'+msg+'</p>'
        +(flips?'<div class="eng-flips"><b>What changes this outcome:</b><ul>'+flips+'</ul></div>':'')
        +'<div style="margin-top:14px">'+cta+'</div>'
        +'<p class="eng-disc">'+res.disclaimer+'</p></div>';
      status.textContent=res.overall==='INSUFFICIENT INFO'?'Journey paused, the engine needs more information before it will state readiness.':'Journey read. '+res.counts.g+' supported · '+res.counts.a+' attention · '+res.counts.r+' unresolved.';
    }
    function cardFor(q){
      var cls=q.state==='SUPPORTED'?'g':q.state==='ATTENTION'?'a':'r';
      return '<div class="eng-req glass"><div class="eng-req-h"><b>'+q.label+'</b>'
        +'<span class="eng-pill eng-'+cls+'">'+q.state+'</span></div>'
        +(q.kindLabel?'<div class="eng-kind">'+q.kindLabel+'</div>':'')
        +(q.fix?'<div class="eng-fix">✓ Fix: '+q.fix+'</div>':'')
        +'<details><summary>Show the calculation</summary><div class="eng-trace">'
        +q.trace.map(function(t){return '<div>'+t+'</div>';}).join('')
        +'<div class="eng-src">Rule source: '+q.ruleRef+' · pack '+res.packDate+'</div></details></div>';
    }
    var sched=[],acc=0;
    lines.forEach(function(L){acc+=(L.c==='calc'?110:L.c==='dim'?40:200);sched.push(acc);});
    var total=acc, i=0, t0=performance.now();
    function emit(L){
      if(L.t!=='')con.insertAdjacentHTML('beforeend','<div class="eng-line eng-c-'+L.c+'">'+L.t+'</div>');
      if(L.status)status.textContent=L.status;
      if(L.step!==undefined){var cur=chain.querySelector('[data-step="'+L.step+'"]');if(cur){
        /* a step we leave is COMPLETE (solid ✓), not reverted; current step is working */
        chain.querySelectorAll('span.on').forEach(function(s){if(s!==cur){s.classList.remove('on');s.classList.add('done');}});
        cur.classList.remove('done');cur.classList.add('on');}}
      if(L.card!==undefined)out.insertAdjacentHTML('beforeend',cardFor(res.reqs[L.card]));
      if(L.node)lightNode(L.node.k,L.node.s);
    }
    function tick(){
      if(gen!==RUN_GEN)return;
      var el=performance.now()-t0;
      while(i<lines.length&&sched[i]<=el){emit(lines[i]);i++;}
      con.scrollTop=con.scrollHeight;
      movePlane(viz,Math.min(el/total,1));
      if(gen!==RUN_GEN)return;
      if(i>=lines.length){verdict();return;}
      setTimeout(tick,80);
    }
    if(RM){lines.forEach(emit);con.scrollTop=con.scrollHeight;verdict();}else tick();
    document.getElementById('engStage').scrollIntoView({block:'nearest'});
  }
  document.getElementById('egRun').addEventListener('click',run);
  var resetBtn=document.getElementById('egReset');
  if(resetBtn)resetBtn.addEventListener('click',function(){
    RUN_GEN++;
    runBusy(false);
    if(window.WHIZZA_FORM_RESET)window.WHIZZA_FORM_RESET();
    ['engConsole','engReqs','engVerdict','engChain','engSummary'].forEach(function(id){var el=document.getElementById(id);if(el){el.innerHTML='';el.classList.remove('on','eng-reqs-grid');}});
    var stg=document.getElementById('engStage'); if(stg)stg.style.display='none';
    var stat=document.getElementById('engStatus'); if(stat)stat.textContent='';
    document.getElementById('engForm').scrollIntoView({block:'center'});
  });
  /* ---- run the engine inside the destination overlay, pre-filled from the visitor's profile ---- */
  var stageHome=null,stageNext=null;
  window.WHIZZA_RESTORE_STAGE=function(){var st=document.getElementById('engStage');
    if(stageHome&&st&&st.parentElement&&st.parentElement.id==='dpEngineSlot'){
      st.style.display='none';stageHome.insertBefore(st,stageNext);}};
  window.showDestPrereqs=function(i){
    var d=DESTS[i];
    var slot=document.getElementById('dpPrereqSlot'); if(!slot)return;
    if(slot.dataset.open==='1'){slot.dataset.open='';slot.innerHTML='';return;}
    var sys=({gb:'uk',fr:'schengen',de:'schengen',it:'schengen',jp:'jp',ae:'uae',us:'us',ca:'ca',au:'au',nz:'nz',sg:'sg',tr:'tr'})[d.cc]||'other';
    var P=[];
    P.push(['Valid passport', sys==='schengen'?'Valid at least 3 months beyond your departure from the area, issued within the last 10 years, with 2 blank pages.':sys==='jp'?'Valid for the full length of your stay, with at least 2 blank pages.':'Valid for your full stay, 6 months of validity is the safe standard here, with at least 2 blank pages.']);
    P.push(['Completed application','Submitted via the official route only: '+d.apply[0]+' (linked in Official Sources below). Never through lookalike sites.']);
    P.push(['Official fee, '+d.fee,'Paid to the government on the official portal. Whizza never touches or bundles this fee.']);
    P.push(['Recent photo to spec','Taken within 6 months, plain light background, exact dimensions per the official guidance.']);
    P.push(['Proof of funds','Bank statements for the last 3–6 months in your name. What is checked: the balance supports the trip, the pattern matches your income, and any large deposit has a paper trail.']);
    P.push(['Accommodation & travel plan','Where you will stay, with a rough day-by-day plan. Refundable bookings are the safe way to evidence this before a decision.']);
    P.push(['Ties to your country of residence','Evidence you will return: employment letter with approved leave, business registration, enrolment, property, or family commitments.']);
    if(sys==='uk')P.push(['Biometrics appointment','Fingerprints and photo at a visa application centre after the online form.']);
    if(sys==='schengen'){P.push(['Travel medical insurance, mandatory','Minimum €30,000 medical coverage valid across the whole Schengen area for the full stay. Missing insurance is a formality refusal, however strong the rest is.']);
      P.push(['Biometrics (VIS)','Fingerprints at the consulate or visa centre, reused for 59 months once enrolled.']);}
    if(sys==='us'){P.push(['DS-160 confirmation page','The official online application, its barcode confirmation is required at interview.']);
      P.push(['Visa interview appointment','Booked after paying the visa fee; wait times vary widely by city, check the official tool.']);}
    if(sys==='jp')P.push(['Itinerary & supporting forms','Japan asks for a day-by-day schedule of stay plus employment and financial documents, usually no interview.']);
    if(sys==='uae')P.push(['Host, hotel or sponsor','A confirmed hotel, a resident host, or an approved sponsor, plus a return ticket.']);
    if(sys==='ca')P.push(['Biometrics & official forms','Fingerprints at a collection point; all forms via the official government account.']);
    if(sys==='au'||sys==='nz')P.push(['Route depends on your passport','Some nationalities use the quick electronic authority, others the full visitor visa, the official source below states which applies to you.']);
    if(sys==='sg')P.push(['Entry rules vary by passport','Many nationalities enter visa-free; every traveller completes the SG Arrival Card shortly before travel, free, on the official site.']);
    if(sys==='tr')P.push(['e-Visa eligibility','Several nationalities qualify for the official e-Visa; others need a consulate visa, the official portal states which applies to you.']);
    var pu=(typeof TP!=='undefined'&&TP&&TP.purpose)||'Tourism';
    if(pu==='Business')P.push(['Business purpose evidence','Invitation from the host company stating dates, purpose and who pays, plus a letter from your employer authorising the trip.']);
    if(pu==='Family visit')P.push(['Host & relationship evidence','Invitation from your host, proof of their immigration status, evidence of your relationship, and their address details.']);
    if(pu==='Tourism')P.push(['Bookings that match your story','Flights held or booked and accommodation matching your stated dates, consistency is what gets checked.']);
    slot.dataset.open='1';
    slot.innerHTML='<div class="sot" style="border:none;margin-top:10px;padding:0"><div class="sot-k">PRE-REQUISITES · '+d.c.toUpperCase()+' · '+pu.toUpperCase()+'</div></div>'
      +'<div class="steps">'+P.map(function(x,n){return '<div class="step glass open"><div class="step-head"><span class="step-n">'+String(n+1).padStart(2,'0')+'</span><span class="step-t">'+x[0]+'</span></div><div class="step-body">'+x[1]+'</div></div>';}).join('')+'</div>'
      +'<p style="margin-top:12px;font-size:.76rem;color:var(--mut2)">Built from your selection, nationality, residence and purpose. Requirements are set by the destination government; always confirm at the official source above · verified '+d.verified+'.</p>';
    slot.scrollIntoView({block:'start'});
  };
  function whizzaTelemetrySession(){
    try{
      var k='wz_tsid',v=sessionStorage.getItem(k);
      if(!v||!/^[A-Za-z0-9_-]{8,64}$/.test(v)){
        v=(Date.now().toString(36)+Math.random().toString(36).slice(2,12)).replace(/[^A-Za-z0-9_-]/g,'').slice(0,32);
        if(v.length<8)v=('wz'+v+'00000000').slice(0,16);
        sessionStorage.setItem(k,v);
      }
      return v;
    }catch(e){
      return ('wz'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)).slice(0,32);
    }
  }
  // Records every stress-test / calculator session server-side. Fails silently when no API
  // base (or same-origin /api proxy) is reachable, and never blocks the UI.
  function whizzaSendTelemetry(type,payload){
    if(window.WHIZZA_TELEMETRY_ENABLED===false)return;
    try{
      var base=(window.WHIZZA_CORE_API_BASE_URL||'').replace(/\/+$/,'');
      var url=base+'/api/public/events';
      var params=new URLSearchParams({
        type:type,
        sessionId:whizzaTelemetrySession(),
        source:location.href,
        payload:JSON.stringify(payload||{})
      });
      if(navigator.sendBeacon){
        navigator.sendBeacon(url,params);
      }else{
        fetch(url,{method:'POST',body:params,credentials:'omit',keepalive:true}).catch(function(){});
      }
    }catch(e){/* telemetry must never break the page */}
  }
  window.runDestStress=function(i){
    var d=DESTS[i];
    var destMap={gb:'uk',fr:'schengen',de:'schengen',it:'schengen',jp:'jp',ae:'uae',us:'us',ca:'ca',au:'au',sg:'sg',tr:'tr',nz:'nz'};
    var slot=document.getElementById('dpEngineSlot');
    var dk=destMap[d.cc];
    var natMap={'India':'IN','Pakistan':'PK','Bangladesh':'BD','Sri Lanka':'LK','Nigeria':'NG','Egypt':'EG','UAE':'AE'};
    var nat=(typeof TP!=='undefined'&&TP&&natMap[TP.nat])||null;
    if(!dk||!nat){
      whizzaSendTelemetry('stress_test',{dest:d.cc,destLabel:d.c,nat:(TP&&TP.nat)||null,res:(TP&&TP.res)||null,purpose:(TP&&TP.purpose)||null,covered:false});
      slot.innerHTML='<div class="glass" style="padding:16px 20px;font-size:.86rem;color:var(--ink2)">'
        +(!dk?'The live engine does not cover <b>'+d.c+'</b> yet, it joins at launch. '
             :'The live engine covers <b>Indian, Pakistani, Bangladeshi, Sri Lankan, Nigerian, Egyptian and UAE passports</b> today, yours joins at launch. ')
        +'<a class="src-link" href="#contact" data-action="close-dest">Talk to us →</a></div>';
      slot.scrollIntoView({block:'center'});
      return;
    }
    (function(){var f=window.WHIZZA_FORM_REFRESH;document.getElementById('egDest').value=dk;document.getElementById('egDest').dispatchEvent(new Event('change'));})();
    document.getElementById('egNat').value=nat;document.getElementById('egNat').dispatchEvent(new Event('change'));
    if(TP.res){var rv=({'India':'IN','UAE':'AE','Pakistan':'PK','Bangladesh':'BD','Sri Lanka':'LK','Nigeria':'NG','Egypt':'EG'})[TP.res]||'AE';document.getElementById('egRes').value=rv;document.getElementById('egRes').dispatchEvent(new Event('change'));}
    var pm={'Tourism':'tourism','Business':'business','Family visit':'family'};
    if(pm[TP.purpose]){document.getElementById('egPurpose').value=pm[TP.purpose];document.getElementById('egPurpose').dispatchEvent(new Event('change'));}
    var st=document.getElementById('engStage');
    if(!stageHome){stageHome=st.parentElement;stageNext=st.nextSibling;}
    slot.innerHTML='';slot.appendChild(st);
    run();
    whizzaSendTelemetry('stress_test',{dest:dk,destLabel:d.c,nat:nat,res:(TP&&TP.res)||null,purpose:(TP&&TP.purpose)||null,covered:true});
    st.scrollIntoView({block:'nearest'});
  };
  var jump=document.getElementById('runStress');
  if(jump)jump.addEventListener('click',function(){document.getElementById('engForm').scrollIntoView({block:'center'});});
  if(/[?&]qa=1/.test(location.search)){
    var st=WHIZZA_ENGINE.selfTest();
    document.getElementById('engStage').style.display='block';
    document.getElementById('engConsole').parentElement.open=true;
    document.getElementById('engStatus').textContent='SELF-TEST · '+st.pass+'/'+st.total+' passed';
    document.getElementById('engConsole').innerHTML=
      '<div class="eng-line eng-c-route">SELF-TEST · '+st.version+' · '+st.pass+'/'+st.total+' passed</div>'
      +st.results.map(function(r){return '<div class="eng-line eng-c-'+(r.pass?'g':'r')+'">'+(r.pass?'PASS':'FAIL')+' · '+r.id+' · '+r.desc+'</div>';}).join('');
  }
})();
