/* ============ knowledge-base verified date ============ */
/* Single source of truth for every "verified …" stamp on the site. */
/* Update this one line when the knowledge base is re-verified; the */
/* command bar, destination cards and Source-of-truth cards all read it. */
window.KB_VERIFIED='10 Nov 2026';

/* starfield removed with the light retheme */

/* ============ nav scroll ============ */
addEventListener('scroll',()=>document.getElementById('topnav').classList.toggle('scrolled',scrollY>40));

/* ============ reveal on scroll ============ */
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&e.target.classList.add('in')),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* hero globe now driven by the spatial layer (bottom of file) */
/* ============ command bar ============ */
const PLACEHOLDERS=['Can I travel to Japan?','What do I need for a UK visitor visa?','I’m travelling with my family to France.',
  'My visa was refused. What should I do next?','Which documents do I need?','What is the official government website?'];
let phi=0;
setInterval(()=>{const el=document.getElementById('cmdIn');
  if(el&&document.activeElement!==el){phi=(phi+1)%PLACEHOLDERS.length;el.placeholder=PLACEHOLDERS[phi];}},3400);
function focusCmd(){scrollTo({top:0,behavior:'smooth'});setTimeout(()=>document.getElementById('cmdIn').focus(),450);}
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();focusCmd();}});
function closeCmd(){var o=document.getElementById('cmdOut');o.classList.remove('on');o.innerHTML='';
  var i=document.getElementById('cmdIn');i.value='';i.focus();}
function askCmd(){
  const q=document.getElementById('cmdIn').value.trim()||PLACEHOLDERS[phi];
  const qEsc=q.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const hit=WHIZZA_KB.answer(q);
  const out=document.getElementById('cmdOut');
  out.classList.add('on');
  const rel=(hit.rel||[]).map(e=>`<button class="pill" type="button" style="cursor:pointer" data-action="fill-cmd" data-fill="${attrEsc(e.k[0]||'')}">${e.k[0]}</button>`).join(' ');
  const html=`<button class="cmd-close" type="button" data-action="close-cmd" aria-label="Close answer" title="Close">✕</button>
    <div style="font-family:var(--disp);font-size:.68rem;letter-spacing:.22em;color:var(--mut)">YOU ASKED</div>
    <div style="font-weight:700;margin:6px 0 10px">“${qEsc}”</div>
    <p style="color:var(--ink2);font-size:.94rem;line-height:1.65">${hit.a}</p>
    <div class="sot"><div class="sot-k">SOURCE OF TRUTH</div>
      <div class="sot-row"><span class="conf ${hit.s[2]}"></span> ${hit.s[0]}
        <span style="color:var(--mut);font-weight:600">· verified ${hit.s[3]}</span>
        ${/^https?:/.test(hit.s[1])?`<a class="src-link" target="_blank" rel="noopener" href="${hit.s[1]}">Open official source ↗</a>`:(hit.s[1]&&hit.s[1]!=='#'?`<a class="src-link" href="${hit.s[1]}">On this page →</a>`:'')}</div></div>
    ${rel?`<div style="margin-top:12px;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><span style="font-size:.7rem;color:var(--mut);font-weight:700">RELATED</span> ${rel}</div>`:''}
    ${hit.go?`<div style="margin-top:14px"><a class="btn btn-hero" style="padding:.6em 1.2em;font-size:.85rem" href="${hit.go[1]}">${hit.go[0]} →</a></div>`:''}`;
  out.innerHTML='<div style="font-family:var(--disp);font-size:.68rem;letter-spacing:.22em;color:var(--teal)">JOURNIQ · ANSWERING…</div>';
  setTimeout(function(){out.innerHTML=html;out.scrollIntoView({block:'nearest'});},170);
}
document.getElementById('cmdIn').addEventListener('keydown',e=>{if(e.key==='Enter')askCmd();if(e.key==='Escape')closeCmd();});


/* ============ hand-drawn destination scenes (no stock, no network) ============ */
const SCENES={
 alps:{cap:'Swiss Alps',sky:['#1B2A5E','#4CC9F0'],glow:'#BFE8FF',
   art:`<polygon points="0,200 60,110 110,170 170,80 235,175 300,105 360,165 420,120 420,260 0,260" fill="#0B1030"/>
        <polyline points="45,132 60,110 76,132" stroke="#EAF6FF" stroke-width="7" fill="none" stroke-linecap="round"/>
        <polyline points="152,104 170,80 189,104" stroke="#EAF6FF" stroke-width="7" fill="none" stroke-linecap="round"/>
        <polyline points="284,126 300,105 317,126" stroke="#EAF6FF" stroke-width="6" fill="none" stroke-linecap="round"/>`},
 london:{cap:'Tower Bridge · London',sky:['#232355','#FF8FB0'],glow:'#FFD9A0',
   art:`<g fill="#0B1030"><rect x="118" y="96" width="34" height="130"/><polygon points="118,96 135,68 152,96"/>
        <rect x="268" y="96" width="34" height="130"/><polygon points="268,96 285,68 302,96"/>
        <rect x="0" y="196" width="420" height="64"/><rect x="150" y="150" width="120" height="10"/>
        <rect x="150" y="182" width="120" height="8"/>
        <path d="M152 152 Q210 196 268 152" stroke="#0B1030" stroke-width="7" fill="none"/>
        <path d="M0 176 Q60 150 118 160 M302 160 Q360 150 420 176" stroke="#0B1030" stroke-width="7" fill="none"/>
        <rect x="126" y="106" width="6" height="12" fill="#FFD9A0"/><rect x="140" y="106" width="6" height="12" fill="#FFD9A0"/>
        <rect x="276" y="106" width="6" height="12" fill="#FFD9A0"/><rect x="290" y="106" width="6" height="12" fill="#FFD9A0"/></g>`},
 dubai:{cap:'Downtown Dubai',sky:['#2A1650','#FF9A5C'],glow:'#FFC98A',
   art:`<g fill="#0B1030"><polygon points="196,260 199,60 203,28 207,60 210,260"/>
        <rect x="186" y="120" width="10" height="140"/><rect x="212" y="130" width="10" height="130"/>
        <rect x="30" y="190" width="26" height="70"/><rect x="70" y="170" width="20" height="90"/>
        <rect x="104" y="200" width="30" height="60"/><rect x="150" y="185" width="18" height="75"/>
        <rect x="250" y="180" width="22" height="80"/><rect x="290" y="196" width="28" height="64"/>
        <path d="M340 260 Q340 205 372 190 Q360 225 364 260 Z"/><rect x="386" y="205" width="16" height="55"/></g>`},
 fuji:{cap:'Mt Fuji · Japan',sky:['#3A1C5E','#FF9FBC'],glow:'#FFE3EE',
   art:`<polygon points="60,260 210,70 360,260" fill="#0B1030"/>
        <path d="M168 123 L210 70 L252 123 Q238 112 228 122 Q219 111 210 121 Q200 111 192 122 Q181 112 168 123 Z" fill="#FFF3F8"/>
        <ellipse cx="90" cy="238" rx="42" ry="7" fill="#0E1638"/><ellipse cx="330" cy="244" rx="52" ry="8" fill="#0E1638"/>`},
 nyc:{cap:'New York City',sky:['#141B4D','#635BFF'],glow:'#B9C6FF',
   art:`<g fill="#0B1030"><rect x="20" y="150" width="38" height="110"/><rect x="72" y="120" width="30" height="140"/>
        <rect x="116" y="168" width="42" height="92"/><polygon points="196,260 196,96 206,96 206,72 212,72 212,96 222,96 222,260"/>
        <rect x="188" y="130" width="42" height="130"/><rect x="248" y="140" width="34" height="120"/>
        <rect x="296" y="110" width="26" height="150"/><rect x="336" y="160" width="44" height="100"/>
        <g fill="#B9C6FF"><rect x="80" y="132" width="4" height="6"/><rect x="92" y="150" width="4" height="6"/>
        <rect x="304" y="126" width="4" height="6"/><rect x="256" y="152" width="4" height="6"/><rect x="30" y="164" width="4" height="6"/></g></g>`},
 sydney:{cap:'Sydney Harbour',sky:['#0E3A5E','#4CC9F0'],glow:'#BFF2E8',
   art:`<g fill="#0B1030"><rect x="40" y="228" width="340" height="32"/>
        <path d="M90 228 Q150 120 230 228 Z"/><path d="M150 228 Q215 128 285 228 Z" fill="#101A40"/>
        <path d="M210 228 Q270 140 330 228 Z"/>
        <path d="M40 228 Q60 170 120 160" stroke="#0B1030" stroke-width="8" fill="none"/></g>`},
 eiffel:{cap:'Paris',sky:['#241A4E','#FF7A9C'],glow:'#FFD0DD',
   art:`<g fill="#0B1030"><path d="M210 48 L222 140 L252 232 L268 232 L232 140 L219 48 Z"/>
        <path d="M210 48 L198 140 L168 232 L152 232 L188 140 L201 48 Z"/>
        <rect x="196" y="112" width="28" height="9"/><rect x="184" y="170" width="52" height="9"/>
        <rect x="207" y="30" width="6" height="20"/><rect x="120" y="232" width="180" height="28"/>
        <rect x="20" y="206" width="34" height="54"/><rect x="360" y="212" width="40" height="48"/></g>`},
 kyoto:{cap:'Kyoto',sky:['#4A1230','#FF8A5C'],glow:'#FFC98A',
   art:`<g fill="#0B1030"><path d="M96 92 Q210 66 324 92 L318 112 Q210 90 102 112 Z"/>
        <rect x="120" y="112" width="16" height="148" transform="skewX(-2)"/>
        <rect x="284" y="112" width="16" height="148" transform="skewX(2)"/>
        <rect x="138" y="140" width="144" height="10"/><rect x="204" y="112" width="12" height="38"/></g>`},
 toronto:{cap:'Toronto',sky:['#12224E','#00C2A8'],glow:'#9BEFC4',
   art:`<g fill="#0B1030"><polygon points="206,260 208,120 212,120 214,260"/><ellipse cx="210" cy="128" rx="20" ry="12"/>
        <rect x="205" y="70" width="4" height="52"/><rect x="60" y="180" width="34" height="80"/>
        <rect x="120" y="160" width="28" height="100"/><rect x="260" y="170" width="30" height="90"/>
        <rect x="320" y="190" width="40" height="70"/></g>`},
 marina:{cap:'Singapore',sky:['#1A1450','#4CC9F0'],glow:'#BFE8FF',
   art:`<g fill="#0B1030"><rect x="120" y="130" width="26" height="130" transform="skewX(-6)"/>
        <rect x="196" y="130" width="26" height="130"/><rect x="262" y="130" width="26" height="130" transform="skewX(6)"/>
        <path d="M96 128 Q210 96 330 128 L326 142 Q210 112 100 142 Z"/>
        <rect x="30" y="190" width="30" height="70"/><rect x="356" y="184" width="34" height="76"/></g>`},
 istanbul:{cap:'Istanbul',sky:['#2A1042','#FF9A5C'],glow:'#FFD9A0',
   art:`<g fill="#0B1030"><path d="M140 260 L140 200 Q210 140 280 200 L280 260 Z"/>
        <ellipse cx="210" cy="196" rx="72" ry="26"/><rect x="205" y="140" width="10" height="34"/>
        <polygon points="96,260 96,120 102,96 108,120 108,260"/><polygon points="312,260 312,120 318,96 324,120 324,260"/>
        <ellipse cx="150" cy="226" rx="26" ry="14"/><ellipse cx="270" cy="226" rx="26" ry="14"/></g>`},
 duomo:{cap:'Italy',sky:['#331A4E','#FFB547'],glow:'#FFE0B0',
   art:`<g fill="#0B1030"><path d="M150 260 L150 190 Q210 130 270 190 L270 260 Z"/>
        <rect x="204" y="126" width="12" height="36"/><circle cx="210" cy="122" r="7"/>
        <rect x="96" y="170" width="22" height="90"/><polygon points="96,170 107,146 118,170"/>
        <rect x="310" y="196" width="60" height="64"/><path d="M310 196 Q340 176 370 196"/></g>`},
};
const DEST_SCENE={'United Kingdom':'london','France':'eiffel','United States':'nyc','Canada':'toronto',
 'Australia':'sydney','Japan':'fuji','Singapore':'marina','Türkiye':'istanbul','Germany':'alps',
 'Italy':'duomo','UAE':'dubai','New Zealand':'alps'};
function sceneSVG(key,h=200){
  const s=SCENES[key]; if(!s)return '';
  const id='sk'+key+Math.round(h);
  return `<svg viewBox="0 0 420 260" preserveAspectRatio="xMidYMax slice" style="height:${h}px;width:100%">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${s.sky[0]}"/><stop offset="1" stop-color="${s.sky[1]}"/></linearGradient></defs>
    <rect width="420" height="260" fill="url(#${id})"/>
    <circle cx="330" cy="64" r="22" fill="${s.glow}" opacity=".85"/>
    <circle cx="330" cy="64" r="38" fill="${s.glow}" opacity=".18"/>
    ${Array.from({length:14},(_,i)=>`<circle cx="${(i*67)%420}" cy="${(i*29)%110}" r="1.3" fill="rgba(255,255,255,.6)"/>`).join('')}
    ${s.art}
    <rect width="420" height="260" fill="rgba(5,7,15,.18)"/>
  </svg>`;
}

/* ============ destinations ============ */
const DESTS=[
  {c:'United Kingdom',fee:'£135',stay:'Up to 6 months',ptime:'~3 weeks (official guideline)',cc:'gb',f:'🇬🇧',cities:'London • Edinburgh • Manchester',visa:'Visa required · Visitor',prep:4,
   gov:['UK Government · GOV.UK','https://www.gov.uk/standard-visitor'],apply:['Official application portal','https://www.gov.uk/apply-to-come-to-the-uk'],
   guide:['Official visitor guidance','https://www.gov.uk/standard-visitor'],emb:['UK visa application centres','https://www.gov.uk/find-a-visa-application-centre'],
   bio:'Required',route:'Online',type:'Standard Visitor',auth:'UK Home Office'},
  {c:'France',fee:'€90',stay:'90 in any 180 days',ptime:'~15 days (official guideline)',cc:'fr',f:'🇫🇷',cities:'Paris • Nice • Lyon',visa:'Schengen C required',prep:4,
   gov:['France-Visas (official)','https://france-visas.gouv.fr'],apply:['France-Visas portal','https://france-visas.gouv.fr'],
   guide:['Schengen short-stay guidance','https://france-visas.gouv.fr'],emb:['Consulate / visa centre, France','https://france-visas.gouv.fr'],
   bio:'Required',route:'Portal + centre',type:'Short-stay C',auth:'French Government'},
  {c:'United States',fee:'$185',stay:'Up to 6 months (CBP decides)',stayShort:'Up to 6 months',ptime:'Interview wait varies, official tool',cc:'us',f:'🇺🇸',cities:'New York • SF • Chicago',visa:'B-1/B-2 required',prep:5,
   gov:['U.S. Dept of State','https://travel.state.gov'],apply:['DS-160 (CEAC)','https://ceac.state.gov/genniv/'],
   guide:['Visitor visa guidance','https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html'],emb:['US Embassy & consulates','https://www.usembassy.gov'],
   bio:'Interview',route:'Online + interview',type:'B-1/B-2 Visitor',auth:'U.S. Government'},
  {c:'Canada',fee:'CAD 100',stay:'Up to 6 months',ptime:'Varies, official checker',cc:'ca',f:'🇨🇦',cities:'Toronto • Vancouver',visa:'TRV required',prep:4,
   gov:['Government of Canada','https://www.canada.ca/en/immigration-refugees-citizenship.html'],apply:['IRCC portal','https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html'],
   guide:['Visitor visa guidance','https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html'],emb:['VACs worldwide','https://www.canada.ca'],
   bio:'Required',route:'Online',type:'Visitor (TRV)',auth:'IRCC'},
  {c:'Australia',fee:'AUD 200',stay:'3, 6 or 12 months',ptime:'~20 days (official guideline)',cc:'au',f:'🇦🇺',cities:'Sydney • Melbourne',visa:'Visitor 600 required',prep:3,
   gov:['Home Affairs','https://immi.homeaffairs.gov.au'],apply:['ImmiAccount','https://online.immi.gov.au'],
   guide:['Visitor 600 guidance','https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600'],emb:['AVACs','https://immi.homeaffairs.gov.au'],
   bio:'Sometimes',route:'Online',type:'Visitor 600',auth:'Australian Government'},
  {c:'Japan',fee:'Official schedule',stay:'Up to 90 days',ptime:'Varies, see MOFA',cc:'jp',f:'🇯🇵',cities:'Tokyo • Kyoto • Osaka',visa:'Visa required · eVisa',prep:3,
   gov:['MOFA Japan','https://www.mofa.go.jp/j_info/visit/visa/'],apply:['Japan eVisa','https://www.evisa.mofa.go.jp'],
   guide:['Visit visa guidance','https://www.mofa.go.jp/j_info/visit/visa/'],emb:['Embassies of Japan','https://www.mofa.go.jp'],
   bio:'Not typically',route:'eVisa / consulate',type:'Temporary Visitor',auth:'Government of Japan'},
  {c:'Singapore',fee:'Official schedule',stay:'Up to 30 days',ptime:'Varies, see ICA',cc:'sg',f:'🇸🇬',cities:'Singapore',visa:'Visa required',prep:2,
   gov:['ICA Singapore','https://www.ica.gov.sg'],apply:['Authorised channels','https://www.ica.gov.sg'],
   guide:['Entry visa guidance','https://www.ica.gov.sg'],emb:['Singapore missions','https://www.mfa.gov.sg'],
   bio:'Not typically',route:'Authorised agents',type:'Entry visa',auth:'ICA Singapore'},
  {c:'Türkiye',fee:'eVisa fee by nationality',stay:'90 in any 180 days',ptime:'Minutes–days (eVisa)',cc:'tr',f:'🇹🇷',cities:'Istanbul • Cappadocia',visa:'eVisa (conditions)',prep:2,
   gov:['Türkiye eVisa (official)','https://www.evisa.gov.tr'],apply:['evisa.gov.tr','https://www.evisa.gov.tr'],
   guide:['MFA visa info','https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa'],emb:['Turkish missions','https://www.mfa.gov.tr'],
   bio:'No',route:'eVisa online',type:'eVisa',auth:'Republic of Türkiye'},
  {c:'Germany',fee:'€90',stay:'90 in any 180 days',ptime:'~15 days (official guideline)',cc:'de',f:'🇩🇪',cities:'Berlin • Munich',visa:'Schengen C required',prep:4,
   gov:['Auswärtiges Amt','https://www.auswaertiges-amt.de/en/visa-service'],apply:['Consulate / VIDEX','https://videx.diplo.de'],
   guide:['Schengen guidance','https://www.auswaertiges-amt.de/en/visa-service'],emb:['German missions','https://www.auswaertiges-amt.de'],
   bio:'Required',route:'Portal + centre',type:'Short-stay C',auth:'German Government'},
  {c:'Italy',fee:'€90',stay:'90 in any 180 days',ptime:'~15 days (official guideline)',cc:'it',f:'🇮🇹',cities:'Rome • Florence • Milan',visa:'Schengen C required',prep:4,
   gov:['Farnesina / Esteri','https://vistoperitalia.esteri.it'],apply:['Visto per l’Italia','https://vistoperitalia.esteri.it'],
   guide:['Visa for Italy','https://vistoperitalia.esteri.it'],emb:['Italian missions','https://www.esteri.it'],
   bio:'Required',route:'Portal + centre',type:'Short-stay C',auth:'Italian Government'},
  {c:'UAE',fee:'Varies by permit',stay:'30–90 days typical',ptime:'Varies, see ICP',cc:'ae',f:'🇦🇪',cities:'Dubai • Abu Dhabi',visa:'Depends on status',prep:1,
   gov:['UAE Government (u.ae)','https://u.ae/en/information-and-services/visa-and-emirates-id'],apply:['ICP / GDRFA','https://icp.gov.ae'],
   guide:['Visa information','https://u.ae/en/information-and-services/visa-and-emirates-id'],emb:['UAE missions','https://www.mofa.gov.ae'],
   bio:'Varies',route:'Online',type:'Visit visa',auth:'UAE Government'},
  {c:'New Zealand',fee:'NZD official schedule',stay:'Visitor up to 9 months',ptime:'Varies, see INZ',cc:'nz',f:'🇳🇿',cities:'Auckland • Queenstown',visa:'Visitor visa / NZeTA',prep:3,
   gov:['Immigration NZ','https://www.immigration.govt.nz'],apply:['INZ portal','https://www.immigration.govt.nz'],
   guide:['Visitor visa guidance','https://www.immigration.govt.nz/new-zealand-visas'],emb:['NZ missions','https://www.mfat.govt.nz'],
   bio:'Sometimes',route:'Online',type:'Visitor',auth:'NZ Government'},
];
/* all destinations share the single knowledge-base verified date */
DESTS.forEach(d=>{d.verified=window.KB_VERIFIED;});
/* fill static "Source of truth" verified dates from the knowledge base */
document.querySelectorAll('.sot-verified[data-dest]').forEach(el=>{
  const d=DESTS.find(x=>x.c===el.dataset.dest);
  if(d&&d.verified)el.textContent='· verified '+d.verified;
});
/* any other bare "verified date" stamps also read the single KB date */
document.querySelectorAll('.kb-verified-date').forEach(el=>{el.textContent=window.KB_VERIFIED;});
const FILTERS=[['all','All destinations'],['fast','⚡ eVisa / fast prep'],['schengen','Schengen'],['deep','Deeper preparation']];
const DCAT=d=>d.c==='Türkiye'||d.c==='Japan'||d.c==='UAE'?'fast':(d.visa.includes('Schengen')?'schengen':(d.prep>=4?'deep':'all'));
document.getElementById('destFilters').innerHTML=FILTERS.map(([k,l],i)=>
  `<button class="vtf pill" data-f="${k}" style="cursor:pointer;${i===0?'border-color:rgba(160,175,255,.5)':''}">${l}</button>`).join('');
function renderDests(f){
 document.getElementById('destGrid').innerHTML=DESTS.map((d,i)=>({d,i})).filter(x=>f==='all'||DCAT(x.d)===f).map(({d,i})=>`
  <div class="dcard glass reveal" data-action="open-dest" data-i="${i}" role="button" tabindex="0">
    <div class="dscene">${sceneSVG(DEST_SCENE[d.c]||'alps',300)}</div>
    <div class="df" style="animation:floaty ${5+i%3}s ease-in-out infinite">${d.f}</div>
    <h3>${d.c}</h3>
    <div class="cities">${d.cities}</div>
    <div class="drow"><span class="dchip chip-visa ${/evisa/i.test(d.visa)?'evisa':''}${/no visa/i.test(d.visa)?'novisa':''}">${d.visa}</span>
      <span class="dchip chip-prep"><i>PREP</i><span class="stars-note">${'★'.repeat(d.prep)}${'☆'.repeat(5-d.prep)}</span></span></div>
    <div class="drow"><span class="dchip chip-fee"><i>VISA FEE</i>${d.fee}</span><span class="dchip chip-stay" title="${d.stay}"><i>STAY</i>${d.stayShort||d.stay}</span></div>
    <div class="drow"><span class="dchip chip-src"><span class="conf g"></span> Verified ${d.verified}</span></div>
    <div class="go">Explore ${d.c} →</div>
  </div>`).join('');
 document.querySelectorAll('#destGrid .reveal').forEach(el=>{el.classList.add('in');io.observe(el);});
}
renderDests('all');
(function(){
  const picks=['alps','london','dubai','fuji','nyc','sydney','eiffel','kyoto','marina','istanbul'];
  const card=k=>`<div class="pc">${sceneSVG(k,190)}<div class="pc-cap">${SCENES[k].cap}</div></div>`;
  document.getElementById('mqTrack').innerHTML=picks.map(card).join('')+picks.map(card).join('');
})();
document.querySelectorAll('#destFilters .vtf').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('#destFilters .vtf').forEach(x=>x.style.borderColor='');
  b.style.borderColor='rgba(160,175,255,.5)'; renderDests(b.dataset.f);
}));

const UK_STEPS=[
 ['CHECK ELIGIBILITY','Confirm the Standard Visitor route fits your purpose (tourism, family, short business).','Officers assess purpose first, the wrong route is an avoidable refusal.','Your purpose, dates and circumstances, honestly stated.','Upload nothing yet, Journiq checks route fit from your trip profile.'],
 ['UNDERSTAND REQUIREMENTS','Identity, funds, accommodation, ties to home, the four pillars of a visit application.','Every document you gather serves one of these pillars.','Read the official guidance once; let the checklist adapt to your profile.','Journiq converts guidance into a profile-aware checklist (ITR for Indian applicants, GST if self-employed).'],
 ['PREPARE DOCUMENTS','Passport, bank statements, employment evidence, bookings, insurance.','Evidence quality, not quantity, carries the application.','6 months of statements; letters on letterhead; consistent dates everywhere.','Upload here and the engine cross-checks every document against every other.'],
 ['COMPLETE APPLICATION','Fill the online form on GOV.UK.','Inconsistencies between the form and your evidence are the most common own-goal.','Answers that match your documents to the digit and date.','Journiq pre-checks form answers against your uploaded evidence.'],
 ['PAY OFFICIAL FEE','Pay the government fee on the official portal only.','Third-party “express” fees rarely change the official queue.','Card ready; fee per the official schedule.','We show the official fee source, and never take the payment ourselves.'],
 ['BOOK BIOMETRICS','Book at an official visa application centre.','No biometrics, no decision, slots can be scarce in peak season.','A slot that leaves buffer before your travel date.','Journiq finds slots and prepares your appointment pack.'],
 ['SUBMIT','Hand over documents / upload as instructed.','This is the point of no return, everything before it is still fixable.','Your stress-tested, consistent case.','Run the Challenge one last time before you press submit.'],
 ['TRACK','Follow status via official channels.','Chasing unofficial trackers creates noise, not speed.','Patience and your reference number.','Status alerts in the app, sourced from the official channel.'],
 ['DECISION','The UK Home Office decides.','The decision is theirs, the preparation was yours.',',','Whatever the outcome, Journiq knows the next step.'],
 ['WHAT NEXT?','Approved → travel mode. Refused → understand, analyse, respond.','The journey continues after the decision either way.',',','Travel checklist and entry conditions, or refusal-letter analysis with official next-step guidance.'],
];
let TP=null; /* traveller-provided trip profile */
function openDest(i){
  const d=DESTS[i];
  document.getElementById('dpageIn').innerHTML=`
    <span class="eyebrow">Before we show you the path</span>
    <h2 class="h-lg" style="margin:14px 0 4px">${d.f} ${d.c.toUpperCase()}</h2>
    <p style="color:var(--ink2);font-weight:600">Visa intelligence depends on who’s travelling. Tell Journiq about you, the case is built from your answers.</p>
    <div class="glass" style="padding:26px;margin-top:24px;display:grid;gap:16px;max-width:560px">
      ${[['tpPurpose','Purpose of travel',['Tourism','Business','Family visit','Study']],
         ['tpNat','Nationality (passport)',['India','Pakistan','Bangladesh','Sri Lanka','Nigeria','Egypt','UAE','Other']],
         ['tpRes','Country of residence',['UAE','India','Pakistan','Bangladesh','Sri Lanka','Nigeria','Egypt','Other']]]
        .map(([id,label,opts])=>`<label style="display:grid;gap:7px;font-size:.78rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)">${label}
          <select id="${id}" style="background:rgba(255,255,255,.06);border:1px solid var(--line);border-radius:12px;padding:.85em 1em;color:var(--ink);font-family:inherit;font-size:.95rem;font-weight:600">
            ${opts.map(o=>`<option>${o}</option>`).join('')}</select></label>`).join('')}
      <label style="display:grid;gap:7px;font-size:.78rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--mut)">Visa type
        <select id="tpVisa" style="background:rgba(255,255,255,.06);border:1px solid var(--line);border-radius:12px;padding:.85em 1em;color:var(--ink);font-family:inherit;font-size:.95rem;font-weight:600">
          <option>${d.type}</option><option>Let Journiq recommend</option></select></label>
      <button class="btn btn-hero" type="button" data-action="dest-intel" data-i="${i}">Build my ${d.c} snapshot →</button>
      <p style="font-size:.72rem;color:var(--mut2)">Nothing is assumed. Requirements below are generated from your profile and traced to ${d.gov[0]}.</p>
    </div>`;
  document.getElementById('dpage').classList.add('on');
  document.body.style.overflow='hidden';
}
function renderDestIntel(i){
  const d=DESTS[i];
  TP={purpose:document.getElementById('tpPurpose').value,
      nat:document.getElementById('tpNat').value,
      res:document.getElementById('tpRes').value,
      visa:document.getElementById('tpVisa').value};
  const visaType = TP.visa==='Let Journiq recommend' ? d.type : TP.visa;
  const known = TP.nat==='India';
  const visaReq = known ? 'Yes' : 'Verified per profile';
  const steps = d.cc==='gb' ? UK_STEPS : null;
  document.getElementById('dpageIn').innerHTML=`
    <span class="eyebrow">Destination intelligence · built from your profile</span>
    <h2 class="h-lg" style="margin:14px 0 4px">${d.f} ${d.c.toUpperCase()}</h2>
    <p style="color:var(--ink2);font-weight:600">“Your journey starts here.” · ${d.cities}</p>
    <div class="dpage-hero">${sceneSVG(DEST_SCENE[d.c]||'alps',210)}
      <div class="pc-cap">${SCENES[DEST_SCENE[d.c]||'alps'].cap}</div></div>
    <div class="snapshot">
      ${[['Destination',d.c],['Purpose',TP.purpose],['Nationality',TP.nat],['Residence',TP.res],
         ['Visa type',visaType],['Visa required',visaReq],['Official fee',d.fee],['Max stay',d.stay],['Processing',d.ptime],
         ['Route',d.route],['Biometrics',d.bio],['Decision authority',d.auth]]
        .map(([k,v])=>`<div class="snap glass"><span>${k}</span><b>${v}</b></div>`).join('')}
    </div>
    <p style="margin-top:12px;font-size:.76rem;color:var(--mut2)">Fee, stay and processing figures come from the official source below (verified ${d.verified}), the government fee is paid to the government; Whizza never bundles it.</p>
    ${known?'':`<p style="margin-top:14px;font-size:.84rem;color:var(--warn);font-weight:600">For ${TP.nat} passport holders resident in ${TP.res}, Journiq verifies the exact requirement in the app, always confirm at the official source below.</p>`}
    <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <button class="btn btn-hero" type="button" data-action="dest-stress" data-i="${i}">⚡ Stress-test my ${d.c} readiness</button>
      <button class="btn btn-ghost" type="button" data-action="dest-prereqs" data-i="${i}">All pre-requisites &rarr;</button>
      <span style="font-size:.74rem;color:var(--mut)">Live rule engine · runs right here, in your browser</span>
    </div>
    <div id="dpEngineSlot" style="margin-top:14px"></div>
    <div id="dpPrereqSlot" style="margin-top:14px"></div>
    <div class="sot" style="border:none;margin-top:26px;padding:0"><div class="sot-k">OFFICIAL SOURCES · never hidden</div></div>
    <div class="src-grid">
      ${[['i-gov','Official government website',d.gov],['i-doc','Official application portal',d.apply],
         ['i-book','Official visa guidance',d.guide],['i-building','Embassy / visa centres',d.emb]]
        .map(([ic,t,s])=>`<a class="src-card glass" href="${s[1]}" target="_blank" rel="noopener">
          <svg class="ic"><use href="#${ic}"/></svg><div style="flex:1"><b>${t}</b><small>${s[0]} · verified ${d.verified} ↗</small></div><span class="conf g"></span></a>`).join('')}
    </div>
    ${steps?`
    <div class="sot" style="border:none;margin-top:30px;padding:0"><div class="sot-k">HOW TO APPLY · ${TP.purpose.toUpperCase()} · tap any step</div></div>
    <div class="steps">${steps.map((s,n)=>`
      <div class="step glass" data-action="toggle-open">
        <div class="step-head"><span class="step-n">${String(n+1).padStart(2,'0')}</span>
          <span class="step-t">${s[0]}</span><span style="color:var(--mut)">＋</span></div>
        <div class="step-body">
          <span class="step-k">What you need</span>${s[1]}
          <span class="step-k">Why you need it</span>${s[2]}
          <span class="step-k">What to prepare</span>${s[3]}
          <span class="step-k">Official source</span><a class="src-link" href="${d.gov[1]}" target="_blank" rel="noopener">${d.gov[0]} ↗</a> · verified ${d.verified}
          <span class="step-k">What Journiq helps with</span>${s[4]}
        </div>
      </div>`).join('')}</div>`
    :`<p style="color:var(--mut);margin-top:26px;font-size:.9rem">The full step-by-step pack for a ${TP.nat} ${TP.purpose.toLowerCase()} traveller opens in the app,
      every step traced to ${d.gov[0]}.</p>`}
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:30px">
      <a class="btn btn-hero" href="#stress">Create this case in Whizza →</a>
      <a class="btn btn-ghost" href="${d.gov[1]}" target="_blank" rel="noopener">Visit official portal ↗</a>
      <button class="btn btn-ghost" type="button" data-action="open-dest" data-i="${i}">← Edit my profile</button>
    </div>
    <p style="font-size:.74rem;color:var(--mut2);margin-top:18px">Requirements can change. Always verify critical
      information through the official source above. Whizza is an independent platform and decisions rest with ${d.auth}.</p>`;
  document.getElementById('dpage').scrollTop=0;
}
function closeDest(){document.getElementById('dpage').classList.remove('on');document.body.style.overflow='';if(window.WHIZZA_RESTORE_STAGE)window.WHIZZA_RESTORE_STAGE();}
addEventListener('keydown',e=>{if(e.key==='Escape')closeDest();});

/* ============ evidence graph ============ */
(function(){
  const N=[['Passport',80,210],['Identity',200,120],['Employment',200,300],['Salary',340,340],
    ['Bank credits',480,300],['Savings',480,120],['Travel cost',620,200],['Hotel',760,120],
    ['Flights',760,300],['Sponsor',890,220],['Previous application',340,80],['YOUR STORY',480,210]];
  const E=[[0,1],[1,11],[2,3],[3,4],[4,11],[5,11],[6,11],[7,6],[8,6],[9,11],[10,11],[2,11]];
  window.__EG={N,E};
  let paths='',nodes='';
  E.forEach(([a,b],i)=>{
    const A=N[a],B=N[b];
    paths+=`<path d="M ${A[1]} ${A[2]} Q ${(A[1]+B[1])/2} ${(A[2]+B[2])/2-24} ${B[1]} ${B[2]}" fill="none"
      class="eedge" data-a="${a}" data-b="${b}" stroke="rgba(0,194,168,.45)" stroke-width="1.4" pathLength="100"
      style="stroke-dasharray:100;stroke-dashoffset:100;animation:drawarc 1.4s ${.2+i*.14}s forwards ease"/>`;});
  N.forEach(([t,x,y],i)=>{
    const core=t==='YOUR STORY';
    nodes+=`<circle class="enode" data-i="${i}" cx="${x}" cy="${y}" r="${core?26:14}" fill="${core?'url(#eg2)':'#0E1430'}"
      stroke="${core?'none':'rgba(120,200,255,.5)'}" stroke-width="1.5"/>
      ${core?`<text x="${x}" y="${y+4}" text-anchor="middle" font-size="9" font-weight="800" fill="#04121B" font-family="Source Sans 3">STORY</text>`:''}
      <text x="${x}" y="${y+(core?44:32)}" text-anchor="middle" font-size="11.5" font-weight="700"
        fill="rgba(210,218,255,.85)" font-family="Source Sans 3">${t}</text>`;});
  document.getElementById('egraph').innerHTML=`
    <svg viewBox="0 0 960 420">
      <defs><radialGradient id="eg2"><stop offset="0" stop-color="#7BE8D8"/><stop offset="1" stop-color="#00C2A8"/></radialGradient></defs>
      ${paths}${nodes}</svg>
    <div style="position:absolute;left:0;right:0;bottom:18px;text-align:center;font-family:var(--disp);
      font-size:.78rem;letter-spacing:.2em;color:rgba(180,190,240,.6)">EVERY DOCUMENT FEEDS ONE STORY</div>`;
})();

/* legacy stress test removed, replaced by WHIZZA_ENGINE below */


/* ============ journiq typing ============ */
(function(){
  const msg='“Good morning, Ayaan.\nYour UK application is 86% ready.”';
  const el=document.getElementById('jmsg');
  let i=0,started=false;
  const type=()=>{ window.orbState='think'; if(i<=msg.length){el.innerHTML=msg.slice(0,i).replace('\n','<br>')+'<span class="caret"></span>';i++;setTimeout(type,34);}
    else{el.innerHTML=msg.replace('\n','<br>');document.getElementById('jitems').style.display='block';window.orbState='answer';}};
  new IntersectionObserver(es=>{if(es[0].isIntersecting&&!started){started=true;type();}},{threshold:.4})
    .observe(document.querySelector('.journiq'));
})();

/* ============ delegated action dispatcher ============
   Replaces every inline on* handler so the Content-Security-Policy can drop
   script-src 'unsafe-inline'. Elements opt in with data-action (+ data-i / data-fill). */
function attrEsc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
(function(){
  function run(action,el){
    switch(action){
      case 'focus-cmd': focusCmd(); break;
      case 'focus-cmd-top': focusCmd(); scrollTo({top:0,behavior:'smooth'}); break;
      case 'ask-cmd': askCmd(); break;
      case 'close-cmd': closeCmd(); break;
      case 'close-dest': closeDest(); break;
      case 'open-dest': openDest(parseInt(el.dataset.i,10)); break;
      case 'dest-intel': renderDestIntel(parseInt(el.dataset.i,10)); break;
      case 'dest-stress': if(window.runDestStress)window.runDestStress(parseInt(el.dataset.i,10)); break;
      case 'dest-prereqs': if(window.showDestPrereqs)window.showDestPrereqs(parseInt(el.dataset.i,10)); break;
      case 'toggle-open': el.classList.toggle('open'); break;
      case 'fill-cmd': { var i=document.getElementById('cmdIn'); if(i)i.value=el.dataset.fill||''; askCmd(); break; }
    }
  }
  document.addEventListener('click',function(e){
    var el=e.target.closest&&e.target.closest('[data-action]'); if(!el)return;
    if(el.tagName==='A'){var h=el.getAttribute('href'); if(h==null||h===''||h==='/'||h==='#')e.preventDefault();}
    run(el.dataset.action,el);
  });
  document.addEventListener('keydown',function(e){
    if(e.key!=='Enter'&&e.key!==' ')return;
    var el=e.target.closest&&e.target.closest('[data-action="open-dest"],[data-action="toggle-open"]');
    if(!el)return;
    e.preventDefault();
    run(el.dataset.action,el);
  });
})();
