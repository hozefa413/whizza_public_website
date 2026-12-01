/* ============================================================
   VENDORED: MiniSearch 7.2.0 (MIT © Luca Ongaro), client-side
   BM25 full-text index with fuzzy + prefix matching. Vendored
   so the site stays fully self-contained (no CDN at runtime).
   ============================================================ */
/**
 * Minified by jsDelivr using Terser v5.39.0.
 * Original file: /npm/minisearch@7.2.0/dist/umd/index.js
 *
 * Do NOT use SRI with dynamically generated files! More information: https://www.jsdelivr.com/using-sri-with-dynamic-files
 */
!function(t,e){"object"==typeof exports&&"undefined"!=typeof module?module.exports=e():"function"==typeof define&&define.amd?define(e):(t="undefined"!=typeof globalThis?globalThis:t||self).MiniSearch=e()}(this,(function(){"use strict";const t="KEYS",e="VALUES",s="";class i{constructor(t,e){const s=t._tree,i=Array.from(s.keys());this.set=t,this._type=e,this._path=i.length>0?[{node:s,keys:i}]:[]}next(){const t=this.dive();return this.backtrack(),t}dive(){if(0===this._path.length)return{done:!0,value:void 0};const{node:t,keys:e}=n(this._path);if(n(e)===s)return{done:!1,value:this.result()};const i=t.get(n(e));return this._path.push({node:i,keys:Array.from(i.keys())}),this.dive()}backtrack(){if(0===this._path.length)return;const t=n(this._path).keys;t.pop(),t.length>0||(this._path.pop(),this.backtrack())}key(){return this.set._prefix+this._path.map((({keys:t})=>n(t))).filter((t=>t!==s)).join("")}value(){return n(this._path).node.get(s)}result(){switch(this._type){case e:return this.value();case t:return this.key();default:return[this.key(),this.value()]}}[Symbol.iterator](){return this}}const n=t=>t[t.length-1],o=(t,e,i,n,r,c,h,u)=>{const d=c*h;t:for(const a of t.keys())if(a===s){const e=r[d-1];e<=i&&n.set(u,[t.get(a),e])}else{let s=c;for(let t=0;t<a.length;++t,++s){const n=a[t],o=h*s,c=o-h;let u=r[o];const d=Math.max(0,s-i-1),l=Math.min(h-1,s+i);for(let t=d;t<l;++t){const s=n!==e[t],i=r[c+t]+ +s,h=r[c+t+1]+1,d=r[o+t]+1,a=r[o+t+1]=Math.min(i,h,d);a<u&&(u=a)}if(u>i)continue t}o(t.get(a),e,i,n,r,s,h,u+a)}};class r{constructor(t=new Map,e=""){this._size=void 0,this._tree=t,this._prefix=e}atPrefix(t){if(!t.startsWith(this._prefix))throw new Error("Mismatched prefix");const[e,i]=c(this._tree,t.slice(this._prefix.length));if(void 0===e){const[e,n]=f(i);for(const i of e.keys())if(i!==s&&i.startsWith(n)){const s=new Map;return s.set(i.slice(n.length),e.get(i)),new r(s,t)}}return new r(e,t)}clear(){this._size=void 0,this._tree.clear()}delete(t){return this._size=void 0,d(this._tree,t)}entries(){return new i(this,"ENTRIES")}forEach(t){for(const[e,s]of this)t(e,s,this)}fuzzyGet(t,e){return((t,e,s)=>{const i=new Map;if(void 0===e)return i;const n=e.length+1,r=n+s,c=new Uint8Array(r*n).fill(s+1);for(let t=0;t<n;++t)c[t]=t;for(let t=1;t<r;++t)c[t*n]=t;return o(t,e,s,i,c,1,n,""),i})(this._tree,t,e)}get(t){const e=h(this._tree,t);return void 0!==e?e.get(s):void 0}has(t){const e=h(this._tree,t);return void 0!==e&&e.has(s)}keys(){return new i(this,t)}set(t,e){if("string"!=typeof t)throw new Error("key must be a string");this._size=void 0;return u(this._tree,t).set(s,e),this}get size(){if(this._size)return this._size;this._size=0;const t=this.entries();for(;!t.next().done;)this._size+=1;return this._size}update(t,e){if("string"!=typeof t)throw new Error("key must be a string");this._size=void 0;const i=u(this._tree,t);return i.set(s,e(i.get(s))),this}fetch(t,e){if("string"!=typeof t)throw new Error("key must be a string");this._size=void 0;const i=u(this._tree,t);let n=i.get(s);return void 0===n&&i.set(s,n=e()),n}values(){return new i(this,e)}[Symbol.iterator](){return this.entries()}static from(t){const e=new r;for(const[s,i]of t)e.set(s,i);return e}static fromObject(t){return r.from(Object.entries(t))}}const c=(t,e,i=[])=>{if(0===e.length||null==t)return[t,i];for(const n of t.keys())if(n!==s&&e.startsWith(n))return i.push([t,n]),c(t.get(n),e.slice(n.length),i);return i.push([t,e]),c(void 0,"",i)},h=(t,e)=>{if(0===e.length||null==t)return t;for(const i of t.keys())if(i!==s&&e.startsWith(i))return h(t.get(i),e.slice(i.length))},u=(t,e)=>{const i=e.length;t:for(let n=0;t&&n<i;){for(const o of t.keys())if(o!==s&&e[n]===o[0]){const s=Math.min(i-n,o.length);let r=1;for(;r<s&&e[n+r]===o[r];)++r;const c=t.get(o);if(r===o.length)t=c;else{const s=new Map;s.set(o.slice(r),c),t.set(e.slice(n,n+r),s),t.delete(o),t=s}n+=r;continue t}const o=new Map;return t.set(e.slice(n),o),o}return t},d=(t,e)=>{const[i,n]=c(t,e);if(void 0!==i)if(i.delete(s),0===i.size)a(n);else if(1===i.size){const[t,e]=i.entries().next().value;l(n,t,e)}},a=t=>{if(0===t.length)return;const[e,i]=f(t);if(e.delete(i),0===e.size)a(t.slice(0,-1));else if(1===e.size){const[i,n]=e.entries().next().value;i!==s&&l(t.slice(0,-1),i,n)}},l=(t,e,s)=>{if(0===t.length)return;const[i,n]=f(t);i.set(n+e,s),i.delete(n)},f=t=>t[t.length-1],m="or",_="and",g="and_not";class p{constructor(t){if(null==(null==t?void 0:t.fields))throw new Error('MiniSearch: option "fields" must be provided');const e=null==t.autoVacuum||!0===t.autoVacuum?M:t.autoVacuum;this._options={...z,...t,autoVacuum:e,searchOptions:{...b,...t.searchOptions||{}},autoSuggestOptions:{...I,...t.autoSuggestOptions||{}}},this._index=new r,this._documentCount=0,this._documentIds=new Map,this._idToShortId=new Map,this._fieldIds={},this._fieldLength=new Map,this._avgFieldLength=[],this._nextId=0,this._storedFields=new Map,this._dirtCount=0,this._currentVacuum=null,this._enqueuedVacuum=null,this._enqueuedVacuumConditions=F,this.addFields(this._options.fields)}add(t){const{extractField:e,stringifyField:s,tokenize:i,processTerm:n,fields:o,idField:r}=this._options,c=e(t,r);if(null==c)throw new Error(`MiniSearch: document does not have ID field "${r}"`);if(this._idToShortId.has(c))throw new Error(`MiniSearch: duplicate ID ${c}`);const h=this.addDocumentId(c);this.saveStoredFields(h,t);for(const r of o){const o=e(t,r);if(null==o)continue;const c=i(s(o,r),r),u=this._fieldIds[r],d=new Set(c).size;this.addFieldLength(h,u,this._documentCount-1,d);for(const t of c){const e=n(t,r);if(Array.isArray(e))for(const t of e)this.addTerm(u,h,t);else e&&this.addTerm(u,h,e)}}}addAll(t){for(const e of t)this.add(e)}addAllAsync(t,e={}){const{chunkSize:s=10}=e,i={chunk:[],promise:Promise.resolve()},{chunk:n,promise:o}=t.reduce((({chunk:t,promise:e},i,n)=>(t.push(i),(n+1)%s==0?{chunk:[],promise:e.then((()=>new Promise((t=>setTimeout(t,0))))).then((()=>this.addAll(t)))}:{chunk:t,promise:e})),i);return o.then((()=>this.addAll(n)))}remove(t){const{tokenize:e,processTerm:s,extractField:i,stringifyField:n,fields:o,idField:r}=this._options,c=i(t,r);if(null==c)throw new Error(`MiniSearch: document does not have ID field "${r}"`);const h=this._idToShortId.get(c);if(null==h)throw new Error(`MiniSearch: cannot remove document with ID ${c}: it is not in the index`);for(const r of o){const o=i(t,r);if(null==o)continue;const c=e(n(o,r),r),u=this._fieldIds[r],d=new Set(c).size;this.removeFieldLength(h,u,this._documentCount,d);for(const t of c){const e=s(t,r);if(Array.isArray(e))for(const t of e)this.removeTerm(u,h,t);else e&&this.removeTerm(u,h,e)}}this._storedFields.delete(h),this._documentIds.delete(h),this._idToShortId.delete(c),this._fieldLength.delete(h),this._documentCount-=1}removeAll(t){if(t)for(const e of t)this.remove(e);else{if(arguments.length>0)throw new Error("Expected documents to be present. Omit the argument to remove all documents.");this._index=new r,this._documentCount=0,this._documentIds=new Map,this._idToShortId=new Map,this._fieldLength=new Map,this._avgFieldLength=[],this._storedFields=new Map,this._nextId=0}}discard(t){const e=this._idToShortId.get(t);if(null==e)throw new Error(`MiniSearch: cannot discard document with ID ${t}: it is not in the index`);this._idToShortId.delete(t),this._documentIds.delete(e),this._storedFields.delete(e),(this._fieldLength.get(e)||[]).forEach(((t,s)=>{this.removeFieldLength(e,s,this._documentCount,t)})),this._fieldLength.delete(e),this._documentCount-=1,this._dirtCount+=1,this.maybeAutoVacuum()}maybeAutoVacuum(){if(!1===this._options.autoVacuum)return;const{minDirtFactor:t,minDirtCount:e,batchSize:s,batchWait:i}=this._options.autoVacuum;this.conditionalVacuum({batchSize:s,batchWait:i},{minDirtCount:e,minDirtFactor:t})}discardAll(t){const e=this._options.autoVacuum;try{this._options.autoVacuum=!1;for(const e of t)this.discard(e)}finally{this._options.autoVacuum=e}this.maybeAutoVacuum()}replace(t){const{idField:e,extractField:s}=this._options,i=s(t,e);this.discard(i),this.add(t)}vacuum(t={}){return this.conditionalVacuum(t)}conditionalVacuum(t,e){return this._currentVacuum?(this._enqueuedVacuumConditions=this._enqueuedVacuumConditions&&e,null!=this._enqueuedVacuum||(this._enqueuedVacuum=this._currentVacuum.then((()=>{const e=this._enqueuedVacuumConditions;return this._enqueuedVacuumConditions=F,this.performVacuuming(t,e)}))),this._enqueuedVacuum):!1===this.vacuumConditionsMet(e)?Promise.resolve():(this._currentVacuum=this.performVacuuming(t),this._currentVacuum)}async performVacuuming(t,e){const s=this._dirtCount;if(this.vacuumConditionsMet(e)){const e=t.batchSize||S.batchSize,i=t.batchWait||S.batchWait;let n=1;for(const[t,s]of this._index){for(const[t,e]of s)for(const[i]of e)this._documentIds.has(i)||(e.size<=1?s.delete(t):e.delete(i));0===this._index.get(t).size&&this._index.delete(t),n%e==0&&await new Promise((t=>setTimeout(t,i))),n+=1}this._dirtCount-=s}await null,this._currentVacuum=this._enqueuedVacuum,this._enqueuedVacuum=null}vacuumConditionsMet(t){if(null==t)return!0;let{minDirtCount:e,minDirtFactor:s}=t;return e=e||M.minDirtCount,s=s||M.minDirtFactor,this.dirtCount>=e&&this.dirtFactor>=s}get isVacuuming(){return null!=this._currentVacuum}get dirtCount(){return this._dirtCount}get dirtFactor(){return this._dirtCount/(1+this._documentCount+this._dirtCount)}has(t){return this._idToShortId.has(t)}getStoredFields(t){const e=this._idToShortId.get(t);if(null!=e)return this._storedFields.get(e)}search(t,e={}){const{searchOptions:s}=this._options,i={...s,...e},n=this.executeQuery(t,e),o=[];for(const[t,{score:e,terms:s,match:r}]of n){const n=s.length||1,c={id:this._documentIds.get(t),score:e*n,terms:Object.keys(r),queryTerms:s,match:r};Object.assign(c,this._storedFields.get(t)),(null==i.filter||i.filter(c))&&o.push(c)}return t===p.wildcard&&null==i.boostDocument||o.sort(V),o}autoSuggest(t,e={}){e={...this._options.autoSuggestOptions,...e};const s=new Map;for(const{score:i,terms:n}of this.search(t,e)){const t=n.join(" "),e=s.get(t);null!=e?(e.score+=i,e.count+=1):s.set(t,{score:i,terms:n,count:1})}const i=[];for(const[t,{score:e,terms:n,count:o}]of s)i.push({suggestion:t,terms:n,score:e/o});return i.sort(V),i}get documentCount(){return this._documentCount}get termCount(){return this._index.size}static loadJSON(t,e){if(null==e)throw new Error("MiniSearch: loadJSON should be given the same options used when serializing the index");return this.loadJS(JSON.parse(t),e)}static async loadJSONAsync(t,e){if(null==e)throw new Error("MiniSearch: loadJSON should be given the same options used when serializing the index");return this.loadJSAsync(JSON.parse(t),e)}static getDefault(t){if(z.hasOwnProperty(t))return w(z,t);throw new Error(`MiniSearch: unknown option "${t}"`)}static loadJS(t,e){const{index:s,documentIds:i,fieldLength:n,storedFields:o,serializationVersion:r}=t,c=this.instantiateMiniSearch(t,e);c._documentIds=T(i),c._fieldLength=T(n),c._storedFields=T(o);for(const[t,e]of c._documentIds)c._idToShortId.set(e,t);for(const[t,e]of s){const s=new Map;for(const t of Object.keys(e)){let i=e[t];1===r&&(i=i.ds),s.set(parseInt(t,10),T(i))}c._index.set(t,s)}return c}static async loadJSAsync(t,e){const{index:s,documentIds:i,fieldLength:n,storedFields:o,serializationVersion:r}=t,c=this.instantiateMiniSearch(t,e);c._documentIds=await L(i),c._fieldLength=await L(n),c._storedFields=await L(o);for(const[t,e]of c._documentIds)c._idToShortId.set(e,t);let h=0;for(const[t,e]of s){const s=new Map;for(const t of Object.keys(e)){let i=e[t];1===r&&(i=i.ds),s.set(parseInt(t,10),await L(i))}++h%1e3==0&&await E(0),c._index.set(t,s)}return c}static instantiateMiniSearch(t,e){const{documentCount:s,nextId:i,fieldIds:n,averageFieldLength:o,dirtCount:c,serializationVersion:h}=t;if(1!==h&&2!==h)throw new Error("MiniSearch: cannot deserialize an index created with an incompatible version");const u=new p(e);return u._documentCount=s,u._nextId=i,u._idToShortId=new Map,u._fieldIds=n,u._avgFieldLength=o,u._dirtCount=c||0,u._index=new r,u}executeQuery(t,e={}){if(t===p.wildcard)return this.executeWildcardQuery(e);if("string"!=typeof t){const s={...e,...t,queries:void 0},i=t.queries.map((t=>this.executeQuery(t,s)));return this.combineResults(i,s.combineWith)}const{tokenize:s,processTerm:i,searchOptions:n}=this._options,o={tokenize:s,processTerm:i,...n,...e},{tokenize:r,processTerm:c}=o,h=r(t).flatMap((t=>c(t))).filter((t=>!!t)).map(x(o)).map((t=>this.executeQuerySpec(t,o)));return this.combineResults(h,o.combineWith)}executeQuerySpec(t,e){const s={...this._options.searchOptions,...e},i=(s.fields||this._options.fields).reduce(((t,e)=>({...t,[e]:w(s.boost,e)||1})),{}),{boostDocument:n,weights:o,maxFuzzy:r,bm25:c}=s,{fuzzy:h,prefix:u}={...b.weights,...o},d=this._index.get(t.term),a=this.termResults(t.term,t.term,1,t.termBoost,d,i,n,c);let l,f;if(t.prefix&&(l=this._index.atPrefix(t.term)),t.fuzzy){const e=!0===t.fuzzy?.2:t.fuzzy,s=e<1?Math.min(r,Math.round(t.term.length*e)):e;s&&(f=this._index.fuzzyGet(t.term,s))}if(l)for(const[e,s]of l){const o=e.length-t.term.length;if(!o)continue;null==f||f.delete(e);const r=u*e.length/(e.length+.3*o);this.termResults(t.term,e,r,t.termBoost,s,i,n,c,a)}if(f)for(const e of f.keys()){const[s,o]=f.get(e);if(!o)continue;const r=h*e.length/(e.length+o);this.termResults(t.term,e,r,t.termBoost,s,i,n,c,a)}return a}executeWildcardQuery(t){const e=new Map,s={...this._options.searchOptions,...t};for(const[t,i]of this._documentIds){const n=s.boostDocument?s.boostDocument(i,"",this._storedFields.get(t)):1;e.set(t,{score:n,terms:[],match:{}})}return e}combineResults(t,e=m){if(0===t.length)return new Map;const s=e.toLowerCase(),i=y[s];if(!i)throw new Error(`Invalid combination operator: ${e}`);return t.reduce(i)||new Map}toJSON(){const t=[];for(const[e,s]of this._index){const i={};for(const[t,e]of s)i[t]=Object.fromEntries(e);t.push([e,i])}return{documentCount:this._documentCount,nextId:this._nextId,documentIds:Object.fromEntries(this._documentIds),fieldIds:this._fieldIds,fieldLength:Object.fromEntries(this._fieldLength),averageFieldLength:this._avgFieldLength,storedFields:Object.fromEntries(this._storedFields),dirtCount:this._dirtCount,index:t,serializationVersion:2}}termResults(t,e,s,i,n,o,r,c,h=new Map){if(null==n)return h;for(const u of Object.keys(o)){const d=o[u],a=this._fieldIds[u],l=n.get(a);if(null==l)continue;let f=l.size;const m=this._avgFieldLength[a];for(const n of l.keys()){if(!this._documentIds.has(n)){this.removeTerm(a,n,e),f-=1;continue}const o=r?r(this._documentIds.get(n),e,this._storedFields.get(n)):1;if(!o)continue;const _=l.get(n),g=this._fieldLength.get(n)[a],p=s*i*d*o*v(_,f,this._documentCount,g,m,c),y=h.get(n);if(y){y.score+=p,k(y.terms,t);const s=w(y.match,e);s?s.push(u):y.match[e]=[u]}else h.set(n,{score:p,terms:[t],match:{[e]:[u]}})}}return h}addTerm(t,e,s){const i=this._index.fetch(s,O);let n=i.get(t);if(null==n)n=new Map,n.set(e,1),i.set(t,n);else{const t=n.get(e);n.set(e,(t||0)+1)}}removeTerm(t,e,s){if(!this._index.has(s))return void this.warnDocumentChanged(e,t,s);const i=this._index.fetch(s,O),n=i.get(t);null==n||null==n.get(e)?this.warnDocumentChanged(e,t,s):n.get(e)<=1?n.size<=1?i.delete(t):n.delete(e):n.set(e,n.get(e)-1),0===this._index.get(s).size&&this._index.delete(s)}warnDocumentChanged(t,e,s){for(const i of Object.keys(this._fieldIds))if(this._fieldIds[i]===e)return void this._options.logger("warn",`MiniSearch: document with ID ${this._documentIds.get(t)} has changed before removal: term "${s}" was not present in field "${i}". Removing a document after it has changed can corrupt the index!`,"version_conflict")}addDocumentId(t){const e=this._nextId;return this._idToShortId.set(t,e),this._documentIds.set(e,t),this._documentCount+=1,this._nextId+=1,e}addFields(t){for(let e=0;e<t.length;e++)this._fieldIds[t[e]]=e}addFieldLength(t,e,s,i){let n=this._fieldLength.get(t);null==n&&this._fieldLength.set(t,n=[]),n[e]=i;const o=(this._avgFieldLength[e]||0)*s+i;this._avgFieldLength[e]=o/(s+1)}removeFieldLength(t,e,s,i){if(1===s)return void(this._avgFieldLength[e]=0);const n=this._avgFieldLength[e]*s-i;this._avgFieldLength[e]=n/(s-1)}saveStoredFields(t,e){const{storeFields:s,extractField:i}=this._options;if(null==s||0===s.length)return;let n=this._storedFields.get(t);null==n&&this._storedFields.set(t,n={});for(const t of s){const s=i(e,t);void 0!==s&&(n[t]=s)}}}p.wildcard=Symbol("*");const w=(t,e)=>Object.prototype.hasOwnProperty.call(t,e)?t[e]:void 0,y={[m]:(t,e)=>{for(const s of e.keys()){const i=t.get(s);if(null==i)t.set(s,e.get(s));else{const{score:t,terms:n,match:o}=e.get(s);i.score=i.score+t,i.match=Object.assign(i.match,o),C(i.terms,n)}}return t},[_]:(t,e)=>{const s=new Map;for(const i of e.keys()){const n=t.get(i);if(null==n)continue;const{score:o,terms:r,match:c}=e.get(i);C(n.terms,r),s.set(i,{score:n.score+o,terms:n.terms,match:Object.assign(n.match,c)})}return s},[g]:(t,e)=>{for(const s of e.keys())t.delete(s);return t}},v=(t,e,s,i,n,o)=>{const{k:r,b:c,d:h}=o;return Math.log(1+(s-e+.5)/(e+.5))*(h+t*(r+1)/(t+r*(1-c+c*i/n)))},x=t=>(e,s,i)=>({term:e,fuzzy:"function"==typeof t.fuzzy?t.fuzzy(e,s,i):t.fuzzy||!1,prefix:"function"==typeof t.prefix?t.prefix(e,s,i):!0===t.prefix,termBoost:"function"==typeof t.boostTerm?t.boostTerm(e,s,i):1}),z={idField:"id",extractField:(t,e)=>t[e],stringifyField:(t,e)=>t.toString(),tokenize:t=>t.split(D),processTerm:t=>t.toLowerCase(),fields:void 0,searchOptions:void 0,storeFields:[],logger:(t,e)=>{"function"==typeof(null===console||void 0===console?void 0:console[t])&&console[t](e)},autoVacuum:!0},b={combineWith:m,prefix:!1,fuzzy:!1,maxFuzzy:6,boost:{},weights:{fuzzy:.45,prefix:.375},bm25:{k:1.2,b:.7,d:.5}},I={combineWith:"and",prefix:(t,e,s)=>e===s.length-1},S={batchSize:1e3,batchWait:10},F={minDirtFactor:.1,minDirtCount:20},M={...S,...F},k=(t,e)=>{t.includes(e)||t.push(e)},C=(t,e)=>{for(const s of e)t.includes(s)||t.push(s)},V=({score:t},{score:e})=>e-t,O=()=>new Map,T=t=>{const e=new Map;for(const s of Object.keys(t))e.set(parseInt(s,10),t[s]);return e},L=async t=>{const e=new Map;let s=0;for(const i of Object.keys(t))e.set(parseInt(i,10),t[i]),++s%1e3==0&&await E(0);return e},E=t=>new Promise((e=>setTimeout(e,t))),D=/[\n\r\p{Z}\p{P}]+/u;return p}));
//# sourceMappingURL=/sm/1e4d3c573a14b2678ad5755d10141fbd85cba14ae591344bb984b98576ea9860.map

/* ============================================================
   WHIZZA KNOWLEDGE BASE + FUZZY SEARCH · kb 2026-08
   Edit THIS FILE to teach Journiq new answers (one entry per
   topic). No AI, no network: answers come only from here and
   from the site's own destination data, never invented.
   Entry shape: {id, k:[keywords/phrases], a:'answer html',
                 s:[label,url,conf,verified], go:[label,href]}
   ============================================================ */
var WHIZZA_KB=(function(){
'use strict';
/* single source of truth: window.KB_VERIFIED (set in home-ui.js) */
var KB_DATE=(typeof window!=='undefined'&&window.KB_VERIFIED)||'Nov 2026';
var E=[
 {id:'what-is',k:['what is whizza','about whizza','who are you','what do you do','how does whizza work'],
  a:'Whizza reads a visa case the way an officer will, all your evidence as one story, and tells you what’s supported, what needs attention, and exactly how to fix it. Free stress test now; Journiq deep review on your real documents at launch.',
  s:['Whizza, how it works','#how','g',KB_DATE],go:['See how it works','#how']},
 {id:'prereq',k:['prerequisites','pre requisites','pre-requisites','requirements checklist','what do i need to apply','required documents list','document checklist','full requirements'],
  a:'Open Explore, choose your destination and set purpose, nationality and residence, then tap “All pre-requisites” for the complete checklist built for your exact selection: passport rules, funds evidence, insurance where mandatory, host or invitation letters and more. The free stress test then checks your answers against the same rules.',
  s:['Explore, destination pre-requisites','#explore','g',KB_DATE],go:['Explore destinations','#explore']},
 {id:'journiq',k:['journiq','assistant','ai companion','chatbot'],
  a:'Journiq is Whizza’s companion intelligence. It has read your case, so it answers from <b>your</b> documents and official sources, not the open internet. What you’re using now is the free knowledge version; the full Journiq arrives with the app.',
  s:['Meet Journiq','#journiq','g',KB_DATE],go:['Meet Journiq','#journiq']},
 {id:'odds',k:['chances','chance','probability','odds','will i get','success rate','percent','guarantee','approval rate','approved'],
  a:'Never, on purpose. Nobody can promise a government’s decision, and a “72% chance” can’t be explained or defended. Whizza tells you something you can act on: which parts of your case are <b>Supported</b>, which need <b>Attention</b>, and which are <b>Unresolved</b>, with the fix for each. Be suspicious of anyone selling odds.',
  s:['Our governance commitments','#governance','g',KB_DATE],go:['Run the free stress test','#stress']},
 {id:'price',k:['price','pricing','cost of whizza','whizza cost','what does whizza cost','how much','fee for whizza','pay','charges','subscription','free'],
  a:'The readiness check is available at no cost. Paid reviews and business plans are still in development, and no price has been published. We will share confirmed pricing and terms before accepting payment. Government visa fees are paid directly to the relevant authority.',
  s:['Pricing','#pricing','g',KB_DATE],go:['See pricing','#pricing']},
 {id:'privacy',k:['privacy','data','documents safe','passport safe','secure','delete my data','train'],
  a:'Your documents are encrypted in transit and at rest, used only to analyse your case, <b>never used to train AI models</b>, and deleted, fully, when you ask. We hold ourselves to the UAE PDPL and India’s DPDP Act. This free test is even stricter: it runs entirely in your browser; nothing leaves the page.',
  s:['Trust & privacy','#trust','g',KB_DATE],go:['Read the trust commitments','#trust']},
 {id:'refusal',k:['refused','refusal','rejected','rejection','denied','visa was refused','refused before'],
  a:'A refusal can’t be deleted, it <b>can</b> be answered. The heaviest mistake is silence: your next application must say what the concern was, what changed, and show the evidence. Whizza maps your refusal reason to your current evidence and drafts that answer with you.',
  s:['Refusal guidance varies by country','#','y','per destination'],go:['Stress-test with your refusal declared','#stress']},
 {id:'overstay',k:['overstay','overstayed','ban','banned','re-entry ban','immigration violation','breach'],
  a:'Be straight about it, declared and explained history is survivable; discovered history is not. An <b>unexplained</b> overstay weighs heavier than a refusal, and an <b>active ban</b> is binary: the route stays closed until it lapses or is lifted. The stress test handles all three honestly.',
  s:['Declare & explain, always','#stress','y',KB_DATE],go:['Run the stress test','#stress']},
 {id:'insurance',k:['insurance','travel insurance','medical cover','30000','30k'],
  a:'For a Schengen C visa, €30,000 medical cover is <b>mandatory</b>, an application without it is incomplete by rule. For the UK, Japan and the UAE it’s recommended: cheap, quick, and it closes an open question before an officer asks.',
  s:['France-Visas, insurance rule','https://france-visas.gouv.fr','g',KB_DATE],go:['Check your case','#stress']},
 {id:'deposit',k:['deposit','large deposit','lump sum','big amount','transferred money','source of funds'],
  a:'A large recent deposit isn’t a crime, an <b>unexplained</b> one is a question you’ve left the officer to ask. Attach a one-line source note with proof (salary, gratuity, property sale, transfer) and the same deposit becomes a strength.',
  s:['Funding-source guidance','#stress','y',KB_DATE],go:['Test it in the engine','#stress']},
 {id:'uk-validity',aud:'IN',k:['uk visa for 2 years','uk visa 2 yrs','2 year uk visa','long term uk visa','5 year uk visa','10 year uk visa','uk visitor visa validity','multi year uk visa','long validity visa uk'],
  a:'For Indian passport holders the UK <b>Standard Visitor visa</b> comes in four validities: <b>6 months (£135)</b>, <b>2 years (£506)</b>, <b>5 years (£903)</b> and <b>10 years (£1,128)</b>. Longer validity means more trips, each individual stay is still capped at 6 months, and the same readiness bar applies to every visit.',
  s:['UK Government, Standard Visitor','https://www.gov.uk/standard-visitor','g',KB_DATE],go:['Run your route','#stress']},
 {id:'eta',aud:'AE',k:['eta','electronic travel authorisation','uae passport uk','emirati uk'],
  a:'UAE passport holders don’t apply for a UK visit visa, you get the <b>Electronic Travel Authorisation (ETA)</b>: £20, valid 2 years, and it’s a pre-travel permission, not a visa. Indian passport holders apply for the Standard Visitor visa (£135).',
  s:['UK Government, ETA','https://www.gov.uk','g',KB_DATE],go:['Run your route','#stress']},
 {id:'schengen-validity',aud:'IN',k:['schengen visa for 2 years','schengen multi entry','multiple entry schengen','schengen visa validity','long term schengen visa','2 year schengen','5 year schengen','schengen cascade'],
  a:'Indian passport holders can earn <b>multi-entry Schengen visas</b> under the 2024 EU–India “cascade”: after two visas used lawfully within three years you become eligible for a <b>2-year multiple-entry</b> visa, then a <b>5-year</b> one. Each stay stays capped at <b>90 days in any 180</b>, longer validity never means longer stays.',
  s:['EU visa cascade for India','https://france-visas.gouv.fr','g',KB_DATE],go:['Run your route','#stress']},
 {id:'japan-validity',aud:'IN',k:['japan visa validity','japan multiple entry','japan visa for 2 years','long term japan visa','5 year japan visa','japan multi entry indian'],
  a:'Standard Japan Temporary Visitor visas for Indian passport holders are <b>single-entry (up to 90 days)</b>. Frequent, eligible travellers can request a <b>multiple-entry visa valid up to 5 years</b> (stays up to 15–30 days each), eligibility depends on travel and financial history, decided by the mission.',
  s:['MOFA Japan','https://www.mofa.go.jp/j_info/visit/visa/','g',KB_DATE],go:['Test a Japan trip','#stress']},
 {id:'schengen-visafree',aud:'AE',k:['uae passport schengen','emirati europe','uae schengen visa free','uae france'],
  a:'UAE nationals travel to the Schengen area <b>visa-free</b> for up to 90 days in any 180, you still need a passport valid 3+ months beyond departure, and border officers can ask about funds and accommodation. Indian passport holders apply for the Schengen C visa (€90).',
  s:['EU visa policy','https://france-visas.gouv.fr','g',KB_DATE],go:['Check your trip','#stress']},
 {id:'japan-waiver',aud:'AE',k:['uae passport japan','emirati japan','japan visa free'],
  a:'UAE nationals get a <b>30-day visa waiver</b> for Japan, a trip longer than 30 days needs a different route. Indian passport holders need the Temporary Visitor visa (day-by-day itinerary, bank statements, employment certificate).',
  s:['MOFA Japan','https://www.mofa.go.jp/j_info/visit/visa/','g',KB_DATE],go:['Test a Japan trip','#stress']},
 {id:'ees-etias',k:['ees','etias','entry exit system','europe new rules','biometric border'],
  a:'Two changes are rolling out for Europe: <b>EES</b> (biometric entry/exit registration replacing passport stamps) and <b>ETIAS</b> (€20 travel authorisation for visa-exempt travellers, expected late 2026). Neither replaces a Schengen visa where one is required.',
  s:['EU, border systems','https://france-visas.gouv.fr','y',KB_DATE],go:['Explore destinations','#explore']},
 {id:'waitlist',k:['waitlist','early access','when launch','coming soon','sign up','notify','launch date'],
  a:'Whizza is launching soon. Join the waitlist and you’ll be invited the moment your destination goes live, early users get first access to the Journiq deep review.',
  s:['Early access','/survey','g',KB_DATE],go:['Join the waitlist','/survey']},
 {id:'agency',k:['agency','agencies','travel agent','consultant','white label','partner','b2b'],
  a:'Whizza gives agencies a case-intelligence workspace: every client’s file reviewed like a senior caseworker did the first pass, readiness at a glance, white-label reports. You keep the client and the revenue. Write to <b>partners@whizzaiq.com</b>.',
  s:['For agencies','#agencies','g',KB_DATE],go:['Contact for details','#contact']},
 {id:'corporate',k:['corporate','enterprise','company travel','employees','mobility','business account'],
  a:'For teams: employee travel readiness with audit trails, regional data residency and tenant isolation, the answers your compliance team asks about first. Write to <b>enterprise@whizzaiq.com</b>.',
  s:['For business','#corporate','g',KB_DATE],go:['Contact for details','#contact']},
 {id:'support',k:['help','support','contact','email','human','talk to someone','stuck'],
  a:'A human reads every message: <b>info@whizzaiq.com</b>. Agencies: partners@whizzaiq.com · Companies: enterprise@whizzaiq.com.',
  s:['We answer people, not tickets','#contact','g',KB_DATE],go:['Contact','#contact']},
 {id:'documents',k:['documents','what do i need','checklist','papers','requirements list','bank statement'],
  a:'It depends on your route and profile, but the spine is: passport (validity matters!), funds evidence, accommodation, return travel, ties to home, and purpose evidence (invitation for family/business). The stress test builds your specific list and the deep review verifies the actual documents.',
  s:['Per-destination sources','#explore','g',KB_DATE],go:['See your destination','#explore']},
 {id:'stress',k:['stress test','readiness','test my case','check my case','rule engine','calculator','am i ready'],
  a:'The stress test is a real deterministic rule engine running in your browser, UK, Schengen, Japan, UAE, for Indian and UAE passports. It selects your rules, runs every calculation in the open, and states GREEN / AMBER / RED (or refuses to guess when information is missing).',
  s:['Free · live rule engine','#stress','g',KB_DATE],go:['Run it now','#stress']},
 {id:'not-gov',k:['are you government','official','embassy','fake','legit','scam','real'],
  a:'Whizza is an independent technology company, <b>not</b> a government, and never pretending to be one. We link you to official portals for every application and payment. If any site makes you feel like it <i>is</i> the government: close it.',
  s:['Trust commitments','#trust','g',KB_DATE],go:['Read our commitments','#trust']}
];
/* destination entries are generated from the site's own data at runtime (single source of truth) */
function addDests(DESTS){
  destsAdded=true;
  var ALIAS={gb:'uk britain england',fr:'france schengen europe',us:'usa america united states',ae:'uae dubai emirates',jp:'japan',it:'italy',de:'germany',ca:'canada',au:'australia',nz:'new zealand',sg:'singapore',tr:'turkiye turkey'};
  DESTS.forEach(function(d){
    E.push({id:'dest-'+d.cc,k:[d.c.toLowerCase(),d.cities.toLowerCase(),'visa for '+d.c.toLowerCase(),d.type.toLowerCase(),d.cc,(ALIAS[d.cc]||''),'fee','cost','stay','how long','processing'].filter(Boolean),
      a:'<b>'+d.c+'</b> · '+d.visa+' · Fee: '+d.fee+' · Stay: '+d.stay+' · Processing: '+d.ptime+' · Route: '+d.route+' · Decision authority: '+d.auth+'. Open the card in Explore for the official portal and your profile-specific snapshot.',
      s:[d.gov[0],d.gov[1],'g',d.verified],go:['Explore '+d.c,'#explore']});
  });
  MS=null; /* re-index with destination entries on next question */
}
/* ---------- fuzzy matcher: tokens + prefixes + edit distance ≤2, no AI ---------- */
function norm(s){return s.toLowerCase().replace(/[^a-z0-9à-ÿ ]+/g,' ').replace(/\s+/g,' ').trim();}
function lev(a,b){ if(Math.abs(a.length-b.length)>2)return 3;
  var m=[],i,j; for(i=0;i<=a.length;i++)m[i]=[i]; for(j=0;j<=b.length;j++)m[0][j]=j;
  for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)
    m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  return m[a.length][b.length];}
function score(q,entry){
  var qt=norm(q).split(' ').filter(function(t){return t.length>1;});
  if(!qt.length)return 0;
  var s=0;
  entry.k.forEach(function(phrase){
    var pt=norm(phrase).split(' ');
    if(norm(q).indexOf(norm(phrase))>-1){s+=pt.length*3;return;}   /* whole-phrase hit */
    pt.forEach(function(kw){ qt.forEach(function(t){
      if(t===kw)s+=2;
      else if(kw.length>3&&(t.indexOf(kw)===0||kw.indexOf(t)===0)&&t.length>3)s+=1.5;   /* prefix */
      else if(kw.length>3&&t.length>3&&lev(t,kw)<=(kw.length>6?2:1))s+=1.2;              /* typo */
    });});
  });
  return s;}
var MS=null,destsAdded=false;
function buildIndex(){
  if(typeof MiniSearch==='undefined')return;                     /* fallback scorer still works */
  var STOP={'for':1,'the':1,'a':1,'an':1,'of':1,'to':1,'in':1,'is':1,'my':1,'do':1,'i':1,'and':1,'me':1,'it':1,'at':1,'on':1};
  MS=new MiniSearch({fields:['k'],storeFields:['id'],
    processTerm:function(t){t=t.toLowerCase();return (STOP[t]||t.length<2)?null:t;},
    searchOptions:{prefix:function(t){return t.length>=4;},fuzzy:function(t){return t.length>3?0.22:false;},combineWith:'OR'}});
  MS.addAll(E.map(function(e,i){return {id:i,k:e.k.join(' · ')};}));
}
/* compliance router: outcome-odds questions always get the honest answer */
var ODDS=/\b(chance|chances|probability|odds|guarantee|guaranteed|success rate|will i get|approval rate)\b/i;
var OTHER_NAT=/\b(nepal(?:is?|ese)?|philippin(?:es|os?)|filipin[oa]s?|chin(?:a|ese)|indonesians?|indonesia|kenyans?|kenya|ghanaians?|ghana|morocc(?:o|ans?)|jordanians?|jordan|leban(?:on|ese)|iraqis?|iraq|iranians?|iran|afghans?|afghanistan|syrians?|syria|sudan(?:ese)?)\b/i;
var VN_NAT=/\b(pakistanis?|pakistan|bangladeshis?|bangladesh|sri\s*lankans?|sri\s*lanka|nigerians?|nigeria|egyptians?|egypt)\b/i;
function answer(q){
  if(!destsAdded&&typeof DESTS!=='undefined'){addDests(DESTS);}
  var vm=q.match(VN_NAT);
  if(vm){var vn=vm[1].charAt(0).toUpperCase()+vm[1].slice(1);
    return {found:true,
      a:'For <b>'+vn+'</b> passports all four engine destinations are visa-required: <b>UK</b> Standard Visitor (£135), <b>Schengen C</b> (€90 + mandatory €30k insurance), <b>Japan</b> Temporary Visitor (embassy route, no eVisa), <b>UAE</b> tourist eVisa. The live stress test covers your passport, same honest math as every other nationality, because rules select by passport, risk never does.',
      s:['Live rule engine','#stress','g',KB_DATE],go:['Run the stress test','#stress'],rel:[]};}
  var om=q.match(OTHER_NAT);
  if(om){var natName=om[1].charAt(0).toUpperCase()+om[1].slice(1);
    return {found:true,
      a:'Honest answer: Whizza’s engine and knowledge currently cover <b>Indian and UAE passport holders</b>, I won’t serve you another nationality’s rules, because requirements genuinely differ by passport. For '+natName+' passport holders, always check the destination’s official source directly. More passports are coming at launch.',
      s:['Coverage grows at launch','/survey','y',KB_DATE],go:['Join the waitlist for your passport','/survey'],rel:[]};}
  if(ODDS.test(q)){var o=E.filter(function(e){return e.id==='odds';})[0];
    return {found:true,a:o.a,s:o.s,go:o.go,rel:E.filter(function(e){return e.id==='stress'||e.id==='price';})};}
  if(MS===null)buildIndex();
  /* whole-phrase priority: an entry whose multi-word keyword appears verbatim in the query wins outright */
  var nq=norm(q),best=null,bestLen=0;
  E.forEach(function(e){e.k.forEach(function(ph){var np=norm(ph);
    if(np.indexOf(' ')>-1&&nq.indexOf(np)>-1&&np.length>bestLen){best=e;bestLen=np.length;}});});
  if(best&&String(best.id).indexOf('dest-')===0){
    var natsIn=(nq.match(/japan|tokyo|uk\b|london|britain|schengen|france|paris|germany|italy|canada|australia|singapore|turkey|uae|dubai|india/g)||[]);
    var uniq={};natsIn.forEach(function(t){uniq[t]=1;});
    if(Object.keys(uniq).length>=2)best=null;   /* two countries → ambiguous; let audience logic decide */
  }
  if(best){
    var aIN=/\bindian?s?\b/i.test(q), aAE=/emirati|uae\s+(passport|national|citizen)/i.test(q);
    if(!((aIN&&!aAE&&best.aud==='AE')||(aAE&&!aIN&&best.aud==='IN')))
      return {found:true,a:best.a,s:best.s,go:best.go,rel:[]};
  }
  if(MS){
    var hits=MS.search(q);
    var destWord=/\b(japan|tokyo|uk|britain|london|schengen|france|paris|europe|canada|australia|singapore|turkey|germany|italy)\b/i.test(q);
    var audIN=/\bindian?\b/i.test(q), audAE=/emirati|uae\s+(passport|national|citizen)/i.test(q);
    var interp='';
    if(!audAE&&destWord&&/\bfor\s+uae\b|\buae\s*$/i.test(q)){audAE=true;interp='<i style="color:var(--mut);font-size:.85em">Reading that as: travel on a <b>UAE passport</b>, say “Indian passport” or “UAE resident” if you meant otherwise.</i><br><br>';}
    if(!audIN&&destWord&&/\bfor\s+india\b/i.test(q)){audIN=true;interp='<i style="color:var(--mut);font-size:.85em">Reading that as: travel on an <b>Indian passport</b>.</i><br><br>';}
    hits=hits.filter(function(h){var e=E[h.id];
      if(audIN&&!audAE&&e.aud==='AE')return false;
      if(audAE&&!audIN&&e.aud==='IN')return false;return true;});
    var okTop=hits.length&&hits[0].score>=1.2&&!(hits[0].terms&&hits[0].terms.length===1&&hits[0].score<2.6);
    if(okTop){
      var top=E[hits[0].id];
      var rel=hits.slice(1,4).map(function(h){return E[h.id];});
      return {found:true,a:interp+top.a,s:top.s,go:top.go,rel:rel};
    }
    /* fall through to fuzzy scorer for very short/typo-heavy queries */
  }
  var ranked=E.map(function(e){return {e:e,s:score(q,e)};}).sort(function(a,b){return b.s-a.s;});
  var top=ranked[0], rel=ranked.slice(1,4).filter(function(r){return r.s>=1.5;}).map(function(r){return r.e;});
  if(!top||top.s<3.2){   /* last-resort scorer: demand a phrase or two solid keywords, fuzzy noise falls to the honest fallback */
    return {found:false,rel:rel,
      a:'I don’t have that in my knowledge yet, and I won’t invent an answer. Ask me about destinations, requirements, pricing, refusals, privacy or the stress test; for anything else a human answers at <b>info@whizzaiq.com</b>.',
      s:['Journiq answers only from verified content','#','w',KB_DATE],go:['Contact a human','#contact']};
  }
  return {found:true,a:top.e.a,s:top.e.s?top.e.s&&top.e.s.length?top.e.s:null:null, s:top.e.s, go:top.e.go, rel:rel};
}
function kbSelfTest(){
  var cases=[
    ['UK visa for 2 yrs for Indian','uk-validity'],['2 year uk visa','uk-validity'],
    ['schengen visa for 2 years for indian','schengen-validity'],['multiple entry schengen','schengen-validity'],
    ['japan visa for 2 years indian','japan-validity'],['japan multiple entry','japan-validity'],
    ['eta for emiratis','eta'],['uae passport uk','eta'],
    ['uae passport schengen','schengen-visafree'],['japan for uae national','japan-waiver'],
    ['what does whizza cost','price'],['prise of family plan','price'],
    ['shengen insurence','insurance'],['my visa was rejected','refusal'],
    ['what are my chances','odds'],['guarantee my approval','odds'],
    ['is my passport data safe','privacy'],['talk to a human','support'],
    ['uk fee','dest-gb'],['canada processing time','dest-ca'],['turkey evisa','dest-tr'],
    ['overstayed in dubai','overstay'],['large deposit in my account','deposit'],
    ['random gibberish xyzzy','FALLBACK'],['crypto trading advice','FALLBACK'],
    ['Japan visa for Pakistan','COVERED-VN'],['schengen for nigerians','COVERED-VN'],
    ['uk visa for filipino','UNSUPPORTED'],['bangladesh uk visa','COVERED-VN'],['japan visa for uae','japan-waiver'],
    ['visa for uae','dest-ae']
  ];
  var pass=0,out=[];
  cases.forEach(function(c){
    var r=answer(c[0]);
    var got=r.found===false?'FALLBACK':/all four engine destinations are visa-required/.test(r.a)?'COVERED-VN':/currently cover <b>Indian and UAE/.test(r.a)?'UNSUPPORTED':(E.filter(function(e){return e.a===r.a||r.a.indexOf(e.a)>-1;})[0]||{}).id||'?';
    var ok=got===c[1]; if(ok)pass++;
    out.push({q:c[0],want:c[1],got:got,pass:ok});
  });
  return {pass:pass,total:cases.length,results:out};
}
return {answer:answer,addDests:addDests,entries:E,KB_DATE:KB_DATE,selfTest:kbSelfTest};
})();
