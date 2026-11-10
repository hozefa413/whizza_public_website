var SURVEY_API_BASE = (window.WHIZZA_CORE_API_BASE_URL || '').replace(/\/+$/, '');
var SURVEY_ENDPOINT = SURVEY_API_BASE + '/api/public/submissions';
var SURVEY_ENABLED = window.WHIZZA_SURVEY_ENABLED === true;
var COUNTRY_DATA = "AF|Afghanistan|+93;AL|Albania|+355;DZ|Algeria|+213;AD|Andorra|+376;AO|Angola|+244;AG|Antigua and Barbuda|+1;AR|Argentina|+54;AM|Armenia|+374;AU|Australia|+61;AT|Austria|+43;AZ|Azerbaijan|+994;BS|Bahamas|+1;BH|Bahrain|+973;BD|Bangladesh|+880;BB|Barbados|+1;BY|Belarus|+375;BE|Belgium|+32;BZ|Belize|+501;BJ|Benin|+229;BT|Bhutan|+975;BO|Bolivia|+591;BA|Bosnia and Herzegovina|+387;BW|Botswana|+267;BR|Brazil|+55;BN|Brunei|+673;BG|Bulgaria|+359;BF|Burkina Faso|+226;BI|Burundi|+257;CV|Cabo Verde|+238;KH|Cambodia|+855;CM|Cameroon|+237;CA|Canada|+1;CF|Central African Republic|+236;TD|Chad|+235;CL|Chile|+56;CN|China|+86;CO|Colombia|+57;KM|Comoros|+269;CG|Congo|+242;CD|Congo, Democratic Republic|+243;CR|Costa Rica|+506;CI|Cote d'Ivoire|+225;HR|Croatia|+385;CU|Cuba|+53;CY|Cyprus|+357;CZ|Czechia|+420;DK|Denmark|+45;DJ|Djibouti|+253;DM|Dominica|+1;DO|Dominican Republic|+1;EC|Ecuador|+593;EG|Egypt|+20;SV|El Salvador|+503;GQ|Equatorial Guinea|+240;ER|Eritrea|+291;EE|Estonia|+372;SZ|Eswatini|+268;ET|Ethiopia|+251;FJ|Fiji|+679;FI|Finland|+358;FR|France|+33;GA|Gabon|+241;GM|Gambia|+220;GE|Georgia|+995;DE|Germany|+49;GH|Ghana|+233;GR|Greece|+30;GD|Grenada|+1;GT|Guatemala|+502;GN|Guinea|+224;GW|Guinea-Bissau|+245;GY|Guyana|+592;HT|Haiti|+509;HN|Honduras|+504;HU|Hungary|+36;IS|Iceland|+354;IN|India|+91;ID|Indonesia|+62;IR|Iran|+98;IQ|Iraq|+964;IE|Ireland|+353;IL|Israel|+972;IT|Italy|+39;JM|Jamaica|+1;JP|Japan|+81;JO|Jordan|+962;KZ|Kazakhstan|+7;KE|Kenya|+254;KI|Kiribati|+686;KP|North Korea|+850;KR|South Korea|+82;KW|Kuwait|+965;KG|Kyrgyzstan|+996;LA|Laos|+856;LV|Latvia|+371;LB|Lebanon|+961;LS|Lesotho|+266;LR|Liberia|+231;LY|Libya|+218;LI|Liechtenstein|+423;LT|Lithuania|+370;LU|Luxembourg|+352;MG|Madagascar|+261;MW|Malawi|+265;MY|Malaysia|+60;MV|Maldives|+960;ML|Mali|+223;MT|Malta|+356;MH|Marshall Islands|+692;MR|Mauritania|+222;MU|Mauritius|+230;MX|Mexico|+52;FM|Micronesia|+691;MD|Moldova|+373;MC|Monaco|+377;MN|Mongolia|+976;ME|Montenegro|+382;MA|Morocco|+212;MZ|Mozambique|+258;MM|Myanmar|+95;NA|Namibia|+264;NR|Nauru|+674;NP|Nepal|+977;NL|Netherlands|+31;NZ|New Zealand|+64;NI|Nicaragua|+505;NE|Niger|+227;NG|Nigeria|+234;MK|North Macedonia|+389;NO|Norway|+47;OM|Oman|+968;PK|Pakistan|+92;PW|Palau|+680;PA|Panama|+507;PG|Papua New Guinea|+675;PY|Paraguay|+595;PE|Peru|+51;PH|Philippines|+63;PL|Poland|+48;PT|Portugal|+351;QA|Qatar|+974;RO|Romania|+40;RU|Russia|+7;RW|Rwanda|+250;KN|Saint Kitts and Nevis|+1;LC|Saint Lucia|+1;VC|Saint Vincent and the Grenadines|+1;WS|Samoa|+685;SM|San Marino|+378;ST|Sao Tome and Principe|+239;SA|Saudi Arabia|+966;SN|Senegal|+221;RS|Serbia|+381;SC|Seychelles|+248;SL|Sierra Leone|+232;SG|Singapore|+65;SK|Slovakia|+421;SI|Slovenia|+386;SB|Solomon Islands|+677;SO|Somalia|+252;ZA|South Africa|+27;SS|South Sudan|+211;ES|Spain|+34;LK|Sri Lanka|+94;SD|Sudan|+249;SR|Suriname|+597;SE|Sweden|+46;CH|Switzerland|+41;SY|Syria|+963;TW|Taiwan|+886;TJ|Tajikistan|+992;TZ|Tanzania|+255;TH|Thailand|+66;TL|Timor-Leste|+670;TG|Togo|+228;TO|Tonga|+676;TT|Trinidad and Tobago|+1;TN|Tunisia|+216;TR|Türkiye|+90;TM|Turkmenistan|+993;TV|Tuvalu|+688;UG|Uganda|+256;UA|Ukraine|+380;AE|United Arab Emirates|+971;GB|United Kingdom|+44;US|United States|+1;UY|Uruguay|+598;UZ|Uzbekistan|+998;VU|Vanuatu|+678;VA|Vatican City|+39;VE|Venezuela|+58;VN|Vietnam|+84;YE|Yemen|+967;ZM|Zambia|+260;ZW|Zimbabwe|+263".split(';').map(function(row){var p=row.split('|');return {code:p[0],name:p[1],dial:p[2]};});
function flag(code){return code.replace(/./g,function(c){return String.fromCodePoint(127397+c.charCodeAt(0));});}
var GREETINGS={AE:['مرحبا','Marhaba','Welcome'],IN:['नमस्ते','Namaste','Welcome'],FR:['Bonjour','Salut','Bienvenue'],DE:['Hallo','Guten Tag','Willkommen'],ES:['Hola','Saludos','Bienvenido'],IT:['Ciao','Salve','Benvenuto'],PT:['Olá','Oi','Bem-vindo'],BR:['Olá','Oi','Bem-vindo'],JP:['こんにちは','Konnichiwa','ようこそ'],CN:['你好','Nǐ hǎo','欢迎'],KR:['안녕하세요','Annyeong','환영합니다'],TR:['Merhaba','Selam','Hoş geldiniz'],SA:['مرحبا','Ahlan','Welcome'],PK:['السلام علیکم','Salam','Khush آمدید'],BD:['হ্যালো','Hello','স্বাগতম'],LK:['ආයුබෝවන්','Ayubowan','Welcome'],RU:['Привет','Privet','Добро пожаловать'],NL:['Hallo','Hoi','Welkom'],SE:['Hej','Hallå','Välkommen'],NO:['Hei','Hallo','Velkommen'],FI:['Hei','Moi','Tervetuloa'],GR:['Γεια','Yia','Καλώς ήρθατε'],TH:['สวัสดี','Sawasdee','ยินดีต้อนรับ'],ID:['Halo','Hai','Selamat datang'],MY:['Hai','Selamat datang','Welcome'],SG:['Hello','Hai','Welcome'],ZA:['Molo','Hello','Wamkelekile']};
var MISSING_LABELS={country:'where you’re based',recent_visa:'your visa route',preparation:'how you prep',confidence:'your confidence check',rejected:'the rejection question',checker_interest:'the pre-check question',trust_choice:'who you’d trust',price:'your price range',change_one:'your one big fix',stress_test:'the Document Stress Test question',phone_country:'your country code',phone:'your number'};
function updateGreetings(code){
  var layer=document.getElementById('greetingLayer');if(!layer)return;
  var words=GREETINGS[code]||['Hello','Hi','Welcome'];
  layer.innerHTML=words.map(function(word,index){return '<span class="greeting-chip"><b>'+word+'</b><span>'+(['Your journey','Ready when you are','Let\'s go'][index])+'</span></span>';}).join('');
}
function populateCountries(){
  var country=document.getElementById('countrySelect'),phone=document.getElementById('phoneCountry');
  COUNTRY_DATA.forEach(function(c){
    var option=document.createElement('option');option.value=c.name;option.textContent=flag(c.code)+' '+c.name;country.appendChild(option);
    var codeOption=document.createElement('option');codeOption.value=c.dial;codeOption.textContent=flag(c.code)+' '+c.dial+' · '+c.name;phone.appendChild(codeOption);
  });
  country.addEventListener('change',function(){
    var selected=COUNTRY_DATA.filter(function(c){return c.name===country.value;})[0];
    if(!selected)return;
    updateGreetings(selected.code);
    var matching=Array.prototype.slice.call(phone.options).filter(function(option){return option.textContent.indexOf('· '+selected.name) > -1;})[0];
    if(matching){phone.value=matching.value;phone.dispatchEvent(new Event('change',{bubbles:true}));}
  });
  enhanceCountryPicker(country);
  enhanceCountryPicker(phone);
}
function enhanceCountryPicker(select){
  var picker=select.parentNode,input=document.createElement('input'),menu=document.createElement('div');
  input.type='search';input.className='country-picker-input';input.autocomplete='off';input.setAttribute('aria-label',select.getAttribute('aria-label')||'Country');
  input.placeholder=select.options[0].textContent;menu.className='country-picker-menu';menu.setAttribute('role','listbox');picker.appendChild(input);picker.appendChild(menu);
  function render(filter){
    var term=(filter||'').toLowerCase(),matches=Array.prototype.slice.call(select.options,1).filter(function(option){return option.textContent.toLowerCase().indexOf(term)>-1;});
    menu.innerHTML=matches.length?matches.map(function(option){return '<button type="button" class="country-picker-option" data-value="'+option.value.replace(/"/g,'&quot;')+'">'+option.textContent+'</button>';}).join(''):'<div class="country-picker-empty">No countries found</div>';
  }
  function open(){picker.classList.add('open');render(input.value);}
  input.addEventListener('focus',open);input.addEventListener('input',open);
  menu.addEventListener('click',function(event){var option=event.target.closest('.country-picker-option');if(!option)return;select.value=option.dataset.value;input.value=option.textContent;picker.classList.remove('open');select.dispatchEvent(new Event('change',{bubbles:true}));});
  document.addEventListener('click',function(event){if(!picker.contains(event.target))picker.classList.remove('open');});
  select.addEventListener('change',function(){var option=select.options[select.selectedIndex];input.value=option&&select.value?option.textContent:'';});
  render('');
}
function setupOtherFields(form){
  form.querySelectorAll('select').forEach(function(select){
    select.addEventListener('change',function(){
      var old=select.parentNode.querySelector('.other-field');
      if(old)old.remove();
      if(select.value.toLowerCase()!=='other')return;
      var wrap=document.createElement('label');wrap.className='other-field';
      wrap.innerHTML='<span class="label-row">Please specify <span class="survey-note">Required</span></span><textarea name="other_'+select.name+'" rows="3" required placeholder="Tell us more"></textarea>';
      select.parentNode.appendChild(wrap);
    });
  });
}
(function(){
  var form=document.getElementById('surveyForm'),msg=document.getElementById('surveyMsg');if(!form)return;
  populateCountries();
  updateGreetings('GB');
  setupOtherFields(form);
  function setMsg(text,ok){msg.textContent=text;msg.className='survey-msg'+(ok===false?' err':'');}
  if(!SURVEY_ENABLED){
    setMsg('The survey is not accepting responses yet. Please check back soon.',false);
    var submitButton=form.querySelector('button[type=submit]');
    submitButton.disabled=true;
    submitButton.setAttribute('aria-disabled','true');
  }
  function focusField(name){
    var field=form[name];if(!field)return;
    var wrap=field.closest('label')||field;
    var visible=wrap.querySelector('.country-picker-input')||(field.type==='hidden'||field.offsetParent===null?null:field);
    wrap.scrollIntoView({behavior:'smooth',block:'center'});
    if(visible&&visible.focus)setTimeout(function(){visible.focus({preventScroll:true});},320);
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();if(form.company.value)return;
    if(!SURVEY_ENABLED){setMsg('The survey is not accepting responses yet. Please check back soon.',false);return;}
    var required=['country','recent_visa','preparation','confidence','rejected','checker_interest','trust_choice','price','change_one','stress_test','phone_country','phone'];
    var missing=required.filter(function(name){return !form[name].value.trim();});
    if(missing.length){setMsg(missing.length>2?'Hold up ✈️ '+missing.length+' answers still need you before we can take off.':'So close — just '+MISSING_LABELS[missing[0]]+' left and you’re cleared for take-off.',false);focusField(missing[0]);return;}
    var selected=form.querySelectorAll('input[name="challenges"]:checked');
    if(!selected.length){setMsg('Be honest — pick at least one thing that makes visa prep a headache.',false);return;}
    var otherInput=form.querySelector('.other-field textarea');
    if(otherInput&&!otherInput.value.trim()){setMsg('You picked “Other” — spill the details, we actually read these.',false);otherInput.focus();return;}
    var email=(form.email.value||'').trim();if(!email){setMsg('Drop your email so we can reach you when this goes live.',false);form.email.focus();return;}
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){setMsg('That email won’t fly — mind double-checking it?',false);form.email.focus();return;}
    var challenges=Array.prototype.slice.call(form.querySelectorAll('input[name="challenges"]:checked')).map(function(input){return input.value;}).join(' | ');
    var otherDetails=Array.prototype.slice.call(form.querySelectorAll('.other-field textarea')).map(function(input){return input.name.replace('other_','')+': '+input.value.trim();});
    if(form.challenge_comments.value.trim())otherDetails.push('challenge_comments: '+form.challenge_comments.value.trim());
    otherDetails=otherDetails.join(' | ');
    var data=new URLSearchParams({type:'survey',email:email,country:form.country.value,phoneCountry:form.phone_country.value,phone:form.phone.value,recentVisa:form.recent_visa.value,preparation:form.preparation.value,challenges:challenges,confidence:form.confidence.value,rejected:form.rejected.value,checkerInterest:form.checker_interest.value,trustChoice:form.trust_choice.value,price:form.price.value,changeOne:form.change_one.value,stressTest:form.stress_test.value,otherDetails:otherDetails,consent:form.consent.checked?'yes':'',source:location.href,ua:navigator.userAgent});
    var button=form.querySelector('button[type=submit]');button.disabled=true;button.textContent='Sending your answers…';form.setAttribute('aria-busy','true');
    var controller=('AbortController' in window)?new AbortController():null;
    var timeout=controller?setTimeout(function(){controller.abort();},15000):null;
    fetch(SURVEY_ENDPOINT,{method:'POST',body:data,credentials:'omit',signal:controller?controller.signal:undefined}).then(function(r){if(!r.ok)throw new Error('Survey service returned '+r.status);return r.json();}).then(function(result){if(result&&result.ok===false)throw new Error('Survey service rejected the submission');setMsg('Thank you — your feedback has been received.',true);form.reset();window.location.assign('/thank-you');}).catch(function(error){console.error('Survey submission failed:',error);setMsg(error&&error.name==='AbortError'?'That took too long to send. Please check your connection and try again.':'We could not submit your answers just now. Please try again.',false);}).then(function(){if(timeout)clearTimeout(timeout);button.disabled=false;button.textContent='Send my answers →';form.setAttribute('aria-busy','false');});
  });
})();
