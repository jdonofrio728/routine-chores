var T="routine_chores",we=["mon","tue","wed","thu","fri","sat","sun"],Be={mon:"Mon",tue:"Tue",wed:"Wed",thu:"Thu",fri:"Fri",sat:"Sat",sun:"Sun"};function xe(n=new Date){return we[(n.getDay()+6)%7]}function $e(n){let t=n.filter(e=>we.includes(e));return t.length===0?"Not scheduled":t.length===7?"Every day":t.length===2&&t.includes("sat")&&t.includes("sun")?"Weekends":t.length===5&&!t.includes("sat")&&!t.includes("sun")?"Weekdays":t.map(e=>Be[e]).join(", ")}var re=globalThis,oe=re.ShadowRoot&&(re.ShadyCSS===void 0||re.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ce=Symbol(),Ce=new WeakMap,H=class{constructor(t,e,r){if(this._$cssResult$=!0,r!==ce)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(oe&&t===void 0){let r=e!==void 0&&e.length===1;r&&(t=Ce.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&Ce.set(e,t))}return t}toString(){return this.cssText}},Se=n=>new H(typeof n=="string"?n:n+"",void 0,ce),_=(n,...t)=>{let e=n.length===1?n[0]:t.reduce((r,o,s)=>r+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(o)+n[s+1],n[0]);return new H(e,n,ce)},Ee=(n,t)=>{if(oe)n.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let r=document.createElement("style"),o=re.litNonce;o!==void 0&&r.setAttribute("nonce",o),r.textContent=e.cssText,n.appendChild(r)}},de=oe?n=>n:n=>n instanceof CSSStyleSheet?(t=>{let e="";for(let r of t.cssRules)e+=r.cssText;return Se(e)})(n):n;var{is:Ke,defineProperty:Ge,getOwnPropertyDescriptor:Ye,getOwnPropertyNames:Qe,getOwnPropertySymbols:Ze,getPrototypeOf:Je}=Object,x=globalThis,Ae=x.trustedTypes,Xe=Ae?Ae.emptyScript:"",et=x.reactiveElementPolyfillSupport,U=(n,t)=>n,le={toAttribute(n,t){switch(t){case Boolean:n=n?Xe:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,t){let e=n;switch(t){case Boolean:e=n!==null;break;case Number:e=n===null?null:Number(n);break;case Object:case Array:try{e=JSON.parse(n)}catch{e=null}}return e}},ke=(n,t)=>!Ke(n,t),Pe={attribute:!0,type:String,converter:le,reflect:!1,useDefault:!1,hasChanged:ke};Symbol.metadata??(Symbol.metadata=Symbol("metadata")),x.litPropertyMetadata??(x.litPropertyMetadata=new WeakMap);var w=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??(this.l=[])).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Pe){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let r=Symbol(),o=this.getPropertyDescriptor(t,r,e);o!==void 0&&Ge(this.prototype,t,o)}}static getPropertyDescriptor(t,e,r){let{get:o,set:s}=Ye(this.prototype,t)??{get(){return this[e]},set(i){this[e]=i}};return{get:o,set(i){let c=o?.call(this);s?.call(this,i),this.requestUpdate(t,c,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Pe}static _$Ei(){if(this.hasOwnProperty(U("elementProperties")))return;let t=Je(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(U("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(U("properties"))){let e=this.properties,r=[...Qe(e),...Ze(e)];for(let o of r)this.createProperty(o,e[o])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[r,o]of e)this.elementProperties.set(r,o)}this._$Eh=new Map;for(let[e,r]of this.elementProperties){let o=this._$Eu(e,r);o!==void 0&&this._$Eh.set(o,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let o of r)e.unshift(de(o))}else t!==void 0&&e.push(de(t));return e}static _$Eu(t,e){let r=e.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??(this._$EO=new Set)).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let r of e.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ee(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,r){this._$AK(t,r)}_$ET(t,e){let r=this.constructor.elementProperties.get(t),o=this.constructor._$Eu(t,r);if(o!==void 0&&r.reflect===!0){let s=(r.converter?.toAttribute!==void 0?r.converter:le).toAttribute(e,r.type);this._$Em=t,s==null?this.removeAttribute(o):this.setAttribute(o,s),this._$Em=null}}_$AK(t,e){let r=this.constructor,o=r._$Eh.get(t);if(o!==void 0&&this._$Em!==o){let s=r.getPropertyOptions(o),i=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:le;this._$Em=o;let c=i.fromAttribute(e,s.type);this[o]=c??this._$Ej?.get(o)??c,this._$Em=null}}requestUpdate(t,e,r,o=!1,s){if(t!==void 0){let i=this.constructor;if(o===!1&&(s=this[t]),r??(r=i.getPropertyOptions(t)),!((r.hasChanged??ke)(s,e)||r.useDefault&&r.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(i._$Eu(t,r))))return;this.C(t,e,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:r,reflect:o,wrapped:s},i){r&&!(this._$Ej??(this._$Ej=new Map)).has(t)&&(this._$Ej.set(t,i??e??this[t]),s!==!0||i!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(e=void 0),this._$AL.set(t,e)),o===!0&&this._$Em!==t&&(this._$Eq??(this._$Eq=new Set)).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??(this.renderRoot=this.createRenderRoot()),this._$Ep){for(let[o,s]of this._$Ep)this[o]=s;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[o,s]of r){let{wrapped:i}=s,c=this[o];i!==!0||this._$AL.has(o)||c===void 0||this.C(o,void 0,s,c)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(e)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&(this._$Eq=this._$Eq.forEach(e=>this._$ET(e,this[e]))),this._$EM()}updated(t){}firstUpdated(t){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[U("elementProperties")]=new Map,w[U("finalized")]=new Map,et?.({ReactiveElement:w}),(x.reactiveElementVersions??(x.reactiveElementVersions=[])).push("2.1.2");var V=globalThis,Te=n=>n,se=V.trustedTypes,Ie=se?se.createPolicy("lit-html",{createHTML:n=>n}):void 0,Ne="$lit$",$=`lit$${Math.random().toFixed(9).slice(2)}$`,He="?"+$,tt=`<${He}>`,A=document,j=()=>A.createComment(""),F=n=>n===null||typeof n!="object"&&typeof n!="function",_e=Array.isArray,rt=n=>_e(n)||typeof n?.[Symbol.iterator]=="function",pe=`[ 	
\f\r]`,z=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Oe=/-->/g,Re=/>/g,S=RegExp(`>|${pe}(?:([^\\s"'>=/]+)(${pe}*=${pe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Me=/'/g,Le=/"/g,Ue=/^(?:script|style|textarea|title)$/i,ve=n=>(t,...e)=>({_$litType$:n,strings:t,values:e}),d=ve(1),$t=ve(2),Ct=ve(3),P=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),De=new WeakMap,E=A.createTreeWalker(A,129);function ze(n,t){if(!_e(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ie!==void 0?Ie.createHTML(t):t}var ot=(n,t)=>{let e=n.length-1,r=[],o,s=t===2?"<svg>":t===3?"<math>":"",i=z;for(let c=0;c<e;c++){let a=n[c],p,h,u=-1,m=0;for(;m<a.length&&(i.lastIndex=m,h=i.exec(a),h!==null);)m=i.lastIndex,i===z?h[1]==="!--"?i=Oe:h[1]!==void 0?i=Re:h[2]!==void 0?(Ue.test(h[2])&&(o=RegExp("</"+h[2],"g")),i=S):h[3]!==void 0&&(i=S):i===S?h[0]===">"?(i=o??z,u=-1):h[1]===void 0?u=-2:(u=i.lastIndex-h[2].length,p=h[1],i=h[3]===void 0?S:h[3]==='"'?Le:Me):i===Le||i===Me?i=S:i===Oe||i===Re?i=z:(i=S,o=void 0);let g=i===S&&n[c+1].startsWith("/>")?" ":"";s+=i===z?a+tt:u>=0?(r.push(p),a.slice(0,u)+Ne+a.slice(u)+$+g):a+$+(u===-2?c:g)}return[ze(n,s+(n[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},W=class n{constructor({strings:t,_$litType$:e},r){let o;this.parts=[];let s=0,i=0,c=t.length-1,a=this.parts,[p,h]=ot(t,e);if(this.el=n.createElement(p,r),E.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(o=E.nextNode())!==null&&a.length<c;){if(o.nodeType===1){if(o.hasAttributes())for(let u of o.getAttributeNames())if(u.endsWith(Ne)){let m=h[i++],g=o.getAttribute(u).split($),b=/([.?@])?(.*)/.exec(m);a.push({type:1,index:s,name:b[2],strings:g,ctor:b[1]==="."?ue:b[1]==="?"?me:b[1]==="@"?ge:O}),o.removeAttribute(u)}else u.startsWith($)&&(a.push({type:6,index:s}),o.removeAttribute(u));if(Ue.test(o.tagName)){let u=o.textContent.split($),m=u.length-1;if(m>0){o.textContent=se?se.emptyScript:"";for(let g=0;g<m;g++)o.append(u[g],j()),E.nextNode(),a.push({type:2,index:++s});o.append(u[m],j())}}}else if(o.nodeType===8)if(o.data===He)a.push({type:2,index:s});else{let u=-1;for(;(u=o.data.indexOf($,u+1))!==-1;)a.push({type:7,index:s}),u+=$.length-1}s++}}static createElement(t,e){let r=A.createElement("template");return r.innerHTML=t,r}};function I(n,t,e=n,r){if(t===P)return t;let o=r!==void 0?e._$Co?.[r]:e._$Cl,s=F(t)?void 0:t._$litDirective$;return o?.constructor!==s&&(o?._$AO?.(!1),s===void 0?o=void 0:(o=new s(n),o._$AT(n,e,r)),r!==void 0?(e._$Co??(e._$Co=[]))[r]=o:e._$Cl=o),o!==void 0&&(t=I(n,o._$AS(n,t.values),o,r)),t}var he=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:r}=this._$AD,o=(t?.creationScope??A).importNode(e,!0);E.currentNode=o;let s=E.nextNode(),i=0,c=0,a=r[0];for(;a!==void 0;){if(i===a.index){let p;a.type===2?p=new q(s,s.nextSibling,this,t):a.type===1?p=new a.ctor(s,a.name,a.strings,this,t):a.type===6&&(p=new fe(s,this,t)),this._$AV.push(p),a=r[++c]}i!==a?.index&&(s=E.nextNode(),i++)}return E.currentNode=A,o}p(t){let e=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,e),e+=r.strings.length-2):r._$AI(t[e])),e++}},q=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,r,o){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=r,this.options=o,this._$Cv=o?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=I(this,t,e),F(t)?t===l||t==null||t===""?(this._$AH!==l&&this._$AR(),this._$AH=l):t!==this._$AH&&t!==P&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):rt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==l&&F(this._$AH)?this._$AA.nextSibling.data=t:this.T(A.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:r}=t,o=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=W.createElement(ze(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===o)this._$AH.p(e);else{let s=new he(o,this),i=s.u(this.options);s.p(e),this.T(i),this._$AH=s}}_$AC(t){let e=De.get(t.strings);return e===void 0&&De.set(t.strings,e=new W(t)),e}k(t){_e(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,r,o=0;for(let s of t)o===e.length?e.push(r=new n(this.O(j()),this.O(j()),this,this.options)):r=e[o],r._$AI(s),o++;o<e.length&&(this._$AR(r&&r._$AB.nextSibling,o),e.length=o)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let r=Te(t).nextSibling;Te(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},O=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,r,o,s){this.type=1,this._$AH=l,this._$AN=void 0,this.element=t,this.name=e,this._$AM=o,this.options=s,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=l}_$AI(t,e=this,r,o){let s=this.strings,i=!1;if(s===void 0)t=I(this,t,e,0),i=!F(t)||t!==this._$AH&&t!==P,i&&(this._$AH=t);else{let c=t,a,p;for(t=s[0],a=0;a<s.length-1;a++)p=I(this,c[r+a],e,a),p===P&&(p=this._$AH[a]),i||(i=!F(p)||p!==this._$AH[a]),p===l?t=l:t!==l&&(t+=(p??"")+s[a+1]),this._$AH[a]=p}i&&!o&&this.j(t)}j(t){t===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},ue=class extends O{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===l?void 0:t}},me=class extends O{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==l)}},ge=class extends O{constructor(t,e,r,o,s){super(t,e,r,o,s),this.type=5}_$AI(t,e=this){if((t=I(this,t,e,0)??l)===P)return;let r=this._$AH,o=t===l&&r!==l||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,s=t!==l&&(r===l||o);o&&this.element.removeEventListener(this.name,this,r),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},fe=class{constructor(t,e,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){I(this,t)}};var st=V.litHtmlPolyfillSupport;st?.(W,q),(V.litHtmlVersions??(V.litHtmlVersions=[])).push("3.3.3");var Ve=(n,t,e)=>{let r=e?.renderBefore??t,o=r._$litPart$;if(o===void 0){let s=e?.renderBefore??null;r._$litPart$=o=new q(t.insertBefore(j(),s),s,void 0,e??{})}return o._$AI(n),o};var B=globalThis,f=class extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var e;let t=super.createRenderRoot();return(e=this.renderOptions).renderBefore??(e.renderBefore=t.firstChild),t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ve(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return P}};f._$litElement$=!0,f.finalized=!0,B.litElementHydrateSupport?.({LitElement:f});var nt=B.litElementPolyfillSupport;nt?.({LitElement:f});(B.litElementVersions??(B.litElementVersions=[])).push("4.2.2");var it=["morning","evening","all_day"];function at(n,t){let e=n.states[t];if(!e)return null;let r=e.attributes,o=Array.isArray(r.scheduled_days)?r.scheduled_days.filter(a=>typeof a=="string"):[],s=it.includes(r.time_of_day)?r.time_of_day:"all_day",i=typeof r.chore_name=="string"?r.chore_name:null,c=r.friendly_name??t;return{entityId:t,name:i??c,days:o,timeOfDay:s,scheduledToday:o.includes(xe()),done:e.state==="on",lastDone:typeof r.last_done_date=="string"?r.last_done_date:null}}function ye(n){let t=[];return n.scheduledToday||t.push("Not scheduled today"),t.push(`Scheduled: ${$e(n.days)}`),n.done?t.push("Done today ✓"):n.lastDone?t.push(`Last done: ${n.lastDone}`):t.push("Not done yet"),t.join(`
`)}function ct(n){return Array.isArray(n)?n.some(t=>Array.isArray(t)&&t[0]===T):!1}function dt(n,t){if(!t)return;let e=Object.entries(n.entities??{}).find(([r,o])=>r.startsWith("person.")&&o.unique_id===t)?.[0];return e||Object.values(n.states).find(r=>r.entity_id.startsWith("person.")&&r.attributes.id===t)?.entity_id}function lt(n,t){let e=t.trim().toLocaleLowerCase(),o=Object.values(n.states).find(s=>{if(!s.entity_id.startsWith("person."))return!1;let i=s.attributes.friendly_name;return typeof i=="string"&&i.trim().toLocaleLowerCase()===e})?.attributes.entity_picture;return typeof o=="string"?o:void 0}function C(n,t){let e=Object.values(n.devices??{}).filter(s=>ct(s.identifiers)),r=new Map;for(let[s,i]of Object.entries(n.entities??{})){if(!s.startsWith("switch.")||!i.device_id||i.disabled_by||i.hidden_by)continue;let c=r.get(i.device_id)??[];c.push(s),r.set(i.device_id,c)}let o=e.map(s=>{let i=s.name_by_user||s.name||"Unknown person",c=s.identifiers?.find(y=>y[0]===T)?.[1]??s.id,a=[];for(let y of r.get(s.id)??[]){let N=at(n,y);N&&a.push(N)}let p=a.filter(y=>y.scheduledToday),h=Object.entries(n.entities??{}).reduce((y,[N,qe])=>{if(!N.startsWith("binary_sensor.")||qe.device_id!==s.id)return y;let ne=n.states[N]?.attributes,ie=ne?.todo_entity,ae=ne?.person_entity,be=ne?.person_id;return{todoEntity:y.todoEntity??(typeof ie=="string"&&ie.startsWith("todo.")?ie:void 0),personEntityId:y.personEntityId??(typeof ae=="string"&&ae.startsWith("person.")?ae:void 0),personAccountId:y.personAccountId??(typeof be=="string"?be:void 0)}},{}),u=h.todoEntity,m=Object.entries(n.entities??{}).find(([,y])=>y.device_id===s.id&&y.unique_id===`${c}:coins`)?.[0],g=m?n.states[m]:void 0,b=h.personAccountId??(typeof g?.attributes.person_id=="string"?g.attributes.person_id:void 0),te=g?Number(g.state):Number.NaN;return{deviceId:s.id,entryId:c,coinEntityId:m,coinAccountId:b,coinBalance:Number.isFinite(te)?te:void 0,personEntityId:h.personEntityId??dt(n,b),name:i,avatarUrl:lt(n,i),todoEntity:u,chores:a,todaysChores:p,doneCount:p.filter(y=>y.done).length}});if(t&&t.length>0){let s=t.map(i=>i.trim().toLowerCase());o=o.filter(i=>s.includes(i.name.toLowerCase()))}return o}var v={ocean:{label:"Ocean",accent:"#287c8e"},rose:{label:"Rose",accent:"#b54769"},sunshine:{label:"Sunshine",accent:"#a16a00"},violet:{label:"Violet",accent:"#7350a3"},forest:{label:"Forest",accent:"#397657"},sky:{label:"Sky",accent:"#366db1"}},je=[{value:"auto",label:"Automatic"},...Object.entries(v).map(([n,t])=>({value:n,label:t.label}))];function K(n){return typeof n=="string"&&n in v}function G(n){let t=Object.keys(v);return t[n%t.length]}function R(n,t={}){let e=new Map;return n.forEach((r,o)=>{let s=t[r.name];e.set(r.deviceId,K(s)?s:G(o))}),e}var pt="custom:routine-chores-card",ht="custom:routine-chores-ledger-card",ut="custom:routine-chores-shared-card",mt=1e4;async function gt(){if(customElements.get("ha-form"))return;let n=customElements.get("hui-tile-card");try{await n?.getConfigElement?.()}catch{}await Promise.race([customElements.whenDefined("ha-form"),new Promise(t=>setTimeout(t,mt))])}async function M(n="routine"){await gt();let t=document.createElement("routine-chores-card-editor");return t.cardMode=n,t}var ft={title:"Title",layout:"Layout",hide_unscheduled:"Hide chores not scheduled today",persons:"Persons shown",page_size:"Transactions per page"},Y=class extends f{constructor(){super(...arguments);this.cardMode="routine";this._computeLabel=e=>{let r=this._personColorFields().find(({field:o})=>o===e.name);return r?`${r.personName} color palette`:ft[e.name]??e.name}}setConfig(e){this._config=e,this.requestUpdate()}_schema(){let e=[{name:"title",selector:{text:{}}}];return this.cardMode==="routine"?e.push({name:"layout",selector:{select:{options:[{value:"people",label:"People"},{value:"routine",label:"Routine dashboard"}]}}},{name:"hide_unscheduled",selector:{boolean:{}}}):this.cardMode==="ledger"&&e.push({name:"page_size",selector:{number:{min:1,max:100,step:1,mode:"box"}}}),e.push({name:"persons",selector:{select:{multiple:!0,options:this._personOptions()}}},...this._personColorFields().map(({field:r})=>({name:r,selector:{select:{options:je}}}))),e}_personColorFields(){return this._personOptions().map((e,r)=>({field:`person_color_${r}`,personName:e.value}))}_personOptions(){return this.hass?.devices?Object.values(this.hass.devices).filter(e=>(e.identifiers??[]).some(r=>Array.isArray(r)&&r[0]===T)).map(e=>{let r=e.name_by_user||e.name||e.id;return{value:r,label:r}}).sort((e,r)=>e.label.localeCompare(r.label)):[]}get _formValue(){let e=this._config,r={title:typeof e?.title=="string"?e.title:"",persons:Array.isArray(e?.persons)?e.persons:[]};if(this.cardMode==="routine"){let o=e;r.layout=o?.layout==="routine"?"routine":"people",r.hide_unscheduled=o?.hide_unscheduled===!0}else if(this.cardMode==="ledger"){let o=e;r.page_size=o?.page_size??20}for(let{field:o,personName:s}of this._personColorFields()){let i=e?.person_colors?.[s];r[o]=K(i)?i:"auto"}return r}_valueChanged(e){e.stopPropagation();let o=e.detail?.value??{},s={type:this.cardMode==="routine"?pt:this.cardMode==="ledger"?ht:ut};if(typeof o.title=="string"&&o.title.trim()!==""&&(s.title=o.title.trim()),this.cardMode==="routine"){let p=s;o.layout==="routine"&&(p.layout="routine"),o.hide_unscheduled===!0&&(p.hide_unscheduled=!0)}else this.cardMode==="ledger"&&typeof o.page_size=="number"&&o.page_size!==20&&(s.page_size=o.page_size);Array.isArray(o.persons)&&o.persons.length>0&&(s.persons=o.persons.map(String));let i=this._personColorFields(),c=new Set(i.map(({personName:p})=>p)),a={};for(let[p,h]of Object.entries(this._config?.person_colors??{}))!c.has(p)&&K(h)&&(a[p]=h);for(let{field:p,personName:h}of i){let u=o[p];K(u)&&(a[h]=u)}Object.keys(a).length>0&&(s.person_colors=a),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}render(){return this._config?d`
      <ha-form
        .hass=${this.hass}
        .data=${this._formValue}
        .schema=${this._schema()}
        .computeLabel=${this._computeLabel}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `:l}};Y.properties={hass:{attribute:!1},cardMode:{attribute:!1}},Y.styles=_`
    :host {
      display: block;
    }
  `;customElements.get("routine-chores-card-editor")||customElements.define("routine-chores-card-editor",Y);var Q=class extends f{constructor(){super(...arguments);this.mode="chip"}_toggle(){let e=this.chore;if(!this.hass||!e||!e.scheduledToday)return;let r=e.done?"turn_off":"turn_on";this.hass.callService("switch",r,{entity_id:e.entityId})}render(){let e=this.chore;if(!e)return l;let r=[this.mode,e.done?"done":"",e.scheduledToday?"":"unscheduled"].filter(Boolean).join(" ");return d`
      <button
        class=${r}
        @click=${this._toggle}
        ?disabled=${!e.scheduledToday}
        aria-pressed=${e.done}
        aria-label=${`${e.name}: ${ye(e)}`}
      >
        ${this.mode==="row"?d`<span class="check" aria-hidden="true">${e.done?"✓":l}</span>`:d`<span class="dot"></span>`}
        <span class="label">${e.name}</span>
      </button>
      <span class="tip" role="tooltip">${ye(e)}</span>
    `}};Q.properties={hass:{attribute:!1},chore:{attribute:!1},mode:{type:String}},Q.styles=_`
    :host {
      display: inline-block;
      position: relative;
    }
    button {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      max-width: 100%;
      padding: 4px 10px;
      border: 1px solid var(--person-accent, var(--divider-color, rgba(0, 0, 0, 0.15)));
      border: 1px solid color-mix(
        in srgb,
        var(--person-accent, var(--divider-color, rgba(0, 0, 0, 0.15))) 55%,
        var(--divider-color, rgba(0, 0, 0, 0.15))
      );
      border-radius: 14px;
      background: var(--card-background-color, transparent);
      background: color-mix(
        in srgb,
        var(--person-accent, var(--primary-color)) 20%,
        var(--card-background-color, #fff)
      );
      color: var(--primary-text-color);
      font: inherit;
      font-size: 0.9em;
      line-height: 1.4;
      cursor: pointer;
      user-select: none;
      transition: background-color 120ms ease, opacity 120ms ease;
    }
    button:hover {
      background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
      background: color-mix(
        in srgb,
        var(--person-accent, var(--primary-color)) 30%,
        var(--card-background-color, #fff)
      );
    }
    .dot {
      flex: none;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--person-accent, var(--primary-color));
    }
    .done .dot {
      background: var(--success-color, #43a047);
    }
    .done .label {
      text-decoration: line-through;
      opacity: 0.75;
    }
    .row {
      display: flex;
      width: 100%;
      min-height: 64px;
      justify-content: space-between;
      padding: 12px 16px;
      border: 0;
      border-radius: 20px;
      background: var(--routine-chore-background, var(--secondary-background-color, #e8f5f4));
      background: var(
        --routine-chore-background,
        color-mix(
          in srgb,
          var(--person-accent, var(--routine-accent, #70b9ba)) 24%,
          var(--secondary-background-color, #e8f5f4)
        )
      );
      text-align: left;
      font-size: 1em;
    }
    .row.done {
      background: var(--routine-chore-done-background, #b7e4e0);
      background: var(
        --routine-chore-done-background,
        color-mix(
          in srgb,
          var(--person-accent, var(--routine-accent, #70b9ba)) 42%,
          var(--secondary-background-color, #e8f5f4)
        )
      );
      color: var(--routine-chore-done-color, var(--primary-text-color, #477c83));
    }
    .row:not(.done):hover {
      background: var(--routine-chore-hover-background, #d6eeec);
      background: var(
        --routine-chore-hover-background,
        color-mix(
          in srgb,
          var(--person-accent, var(--routine-accent, #70b9ba)) 34%,
          var(--secondary-background-color, #e8f5f4)
        )
      );
    }
    .check {
      order: 1;
      display: grid;
      flex: none;
      width: 32px;
      height: 32px;
      place-items: center;
      border: 2px solid var(
        --routine-chore-check-color,
        var(--person-accent, var(--routine-accent, #72b9b8))
      );
      border-radius: 50%;
      color: var(--routine-chore-check-color, var(--person-accent, var(--routine-accent, #397d83)));
      font-size: 1.1em;
      line-height: 1;
    }
    .row.done .check {
      border-color: transparent;
      background: var(--routine-chore-check-done-background, var(--person-accent, var(--routine-accent, #77bfc1)));
      color: white;
    }
    .row.done .label {
      text-decoration: none;
      opacity: 1;
    }
    .row .label {
      order: 0;
      align-self: center;
      font-size: 1.02em;
      font-weight: 500;
    }
    .unscheduled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tip {
      display: none;
      position: absolute;
      bottom: calc(100% + 6px);
      left: 50%;
      transform: translateX(-50%);
      z-index: 2;
      min-width: 140px;
      padding: 6px 9px;
      border-radius: 6px;
      background: var(--secondary-background-color, #424242);
      color: var(--primary-text-color, #fff);
      font-size: 0.8em;
      line-height: 1.5;
      white-space: pre-line;
      text-align: left;
      box-shadow: var(
        --ha-card-box-shadow,
        0 2px 6px rgba(0, 0, 0, 0.3)
      );
      pointer-events: none;
    }
    :host(:hover) .tip,
    :host(:focus-within) .tip {
      display: block;
    }
  `;customElements.get("rc-chore-chip")||customElements.define("rc-chore-chip",Q);var Z=class extends f{constructor(){super(...arguments);this.hideUnscheduled=!1;this.colorScheme="ocean"}render(){let e=this.person;if(!e)return l;let r=this.hideUnscheduled?e.chores.filter(i=>i.scheduledToday):e.chores,o=v[this.colorScheme]??v.ocean,s=l;return e.todaysChores.length===0?s=d`<span class="progress">Nothing scheduled today</span>`:e.doneCount===e.todaysChores.length?s=d`<span class="progress complete">All done ✓</span>`:s=d`<span class="progress">${e.doneCount} of ${e.todaysChores.length} done</span>`,d`
      <div class="person" style=${`--person-accent: ${o.accent}`}>
        <header>
          <span class="name">${e.name}</span>
          ${s}
        </header>
        ${r.length>0?d`
              <div class="chips">
                ${r.map(i=>d`
                    <rc-chore-chip .hass=${this.hass} .chore=${i}></rc-chore-chip>
                  `)}
              </div>
            `:d`<div class="empty">No chores to show today</div>`}
      </div>
    `}};Z.properties={hass:{attribute:!1},person:{attribute:!1},hideUnscheduled:{type:Boolean},colorScheme:{type:String}},Z.styles=_`
    :host {
      display: block;
    }
    .person {
      padding: 10px 16px 10px 12px;
      border-inline-start: 4px solid var(--person-accent, var(--primary-color));
      border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
      background: var(--card-background-color, transparent);
      background: color-mix(
        in srgb,
        var(--person-accent, var(--primary-color)) 12%,
        var(--card-background-color, #fff)
      );
    }
    :host(:first-child) .person {
      border-top: none;
    }
    header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 8px;
    }
    .name {
      font-weight: 500;
      font-size: 1em;
    }
    .progress {
      color: var(--secondary-text-color);
      font-size: 0.85em;
      white-space: nowrap;
    }
    .progress.complete {
      color: var(--success-color, #43a047);
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .empty {
      color: var(--secondary-text-color);
      font-size: 0.9em;
      font-style: italic;
    }
  `;customElements.get("rc-person-widget")||customElements.define("rc-person-widget",Z);var J=class extends f{constructor(){super(...arguments);this.people=[];this.personColorSchemes=new Map;this.selectedPersonId="all"}_allSelected(){return this.selectedPersonId==="all"||!this.people.some(e=>e.deviceId===this.selectedPersonId)}_initials(e){return e.trim().split(/\s+/).slice(0,2).map(r=>r[0]??"").join("").toLocaleUpperCase()}_selectPerson(e){this.dispatchEvent(new CustomEvent("person-selected",{detail:{personId:e},bubbles:!0,composed:!0}))}render(){if(this.people.length===0)return l;let e=this._allSelected();return d`
      <div class="people" role="group" aria-label="Choose a person">
        <button
          class="person-choice ${e?"selected":""}"
          aria-pressed=${e}
          @click=${()=>this._selectPerson("all")}
        >
          <span class="avatar">All</span>
          <span class="person-name">All</span>
        </button>
        ${this.people.map(r=>{let o=this.people.findIndex(a=>a.deviceId===r.deviceId),s=this.personColorSchemes.get(r.deviceId)??G(o<0?0:o),i=v[s]??v.ocean,c=this.selectedPersonId===r.deviceId;return d`
            <button
              class="person-choice ${c?"selected":""}"
              style=${`--person-accent: ${i.accent}`}
              aria-pressed=${c}
              @click=${()=>this._selectPerson(r.deviceId)}
            >
              <span class="avatar">
                ${r.avatarUrl?d`<img src=${r.avatarUrl} alt="" />`:this._initials(r.name)}
              </span>
              <span class="person-name">${r.name}</span>
            </button>
          `})}
      </div>
    `}};J.properties={people:{attribute:!1},personColorSchemes:{attribute:!1},selectedPersonId:{attribute:!1}},J.styles=_`
    :host {
      display: block;
    }
    .people {
      display: flex;
      gap: 16px;
      overflow-x: auto;
      margin: 0 -4px 16px;
      padding: 4px 4px 8px;
      scrollbar-width: thin;
    }
    .person-choice {
      display: flex;
      flex: 0 0 68px;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--secondary-text-color);
      font: inherit;
      cursor: pointer;
    }
    .avatar {
      display: grid;
      width: 56px;
      height: 56px;
      place-items: center;
      overflow: hidden;
      border: 3px solid color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent, #70b9ba)) 45%,
        var(--secondary-background-color, #eef1f1)
      );
      border-radius: 50%;
      background: color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent, #70b9ba)) 18%,
        var(--secondary-background-color, #eef1f1)
      );
      color: var(--primary-text-color);
      font-size: 1.1em;
      font-weight: 600;
    }
    .avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .person-choice.selected {
      color: var(--primary-text-color);
      font-weight: 600;
    }
    .person-choice.selected .avatar {
      border-color: var(--person-accent, var(--routine-accent, #70b9ba));
      box-shadow: 0 0 0 2px color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent, #70b9ba)) 30%,
        transparent
      );
    }
    .person-name {
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: center;
      font-size: 0.85em;
    }
    @media (max-width: 420px) {
      .person-choice {
        flex-basis: 60px;
      }
      .avatar {
        width: 50px;
        height: 50px;
      }
    }
  `;customElements.get("rc-person-picker")||customElements.define("rc-person-picker",J);var Fe=[{key:"morning",label:"Morning",icon:"☀️"},{key:"evening",label:"Evening",icon:"🌙"},{key:"all_day",label:"All Day",icon:"✨"}],X=class extends f{constructor(){super(...arguments);this.people=[];this.personColorSchemes=new Map;this._selectedPersonId="all";this._activeGroup=null;this._todoItems=new Map;this._todoRewards=new Map;this._todoLoading=new Set;this._todoErrors=new Map;this._todoVersions=new Map;this._todoPendingActions=new Set;this._todoQueuedRefresh=new Set}_dateLabel(){return new Intl.DateTimeFormat(void 0,{month:"short",day:"numeric"}).format(new Date)}_allSelected(){return this._selectedPersonId==="all"||!this.people.some(e=>e.deviceId===this._selectedPersonId)}_selectedPeople(){if(this._allSelected())return this.people;let e=this.people.find(r=>r.deviceId===this._selectedPersonId);return e?[e]:this.people}_todayChores(){let e=this._allSelected();return this._selectedPeople().flatMap(r=>r.todaysChores.map(o=>({person:r,chore:{...o,name:e?`${r.name}: ${o.name}`:o.name}})))}_selectPerson(e){this._selectedPersonId=e}_personPalette(e){let r=this.people.findIndex(s=>s.deviceId===e.deviceId),o=this.personColorSchemes.get(e.deviceId)??G(r<0?0:r);return v[o]??v.ocean}_handlePersonSelected(e){this._selectPerson(e.detail.personId)}_toggleGroup(e){this._activeGroup=this._activeGroup===e?null:e}connectedCallback(){super.connectedCallback(),this._todoTimer=window.setInterval(()=>{for(let e of this.people)e.todoEntity&&this._loadTodoItems(e.todoEntity)},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._todoTimer!==void 0&&(clearInterval(this._todoTimer),this._todoTimer=void 0)}updated(e){(e.has("hass")||e.has("people"))&&this._refreshTodoLists()}_refreshTodoLists(){let e=this.hass;if(!e)return;let r=new Set(this.people.map(o=>o.todoEntity).filter(o=>!!o));for(let o of r){let s=e.states[o],i=typeof s?.last_updated=="string"?s.last_updated:s?.state??"missing";this._todoVersions.get(o)!==i&&(this._todoVersions.set(o,i),this._loadTodoItems(o))}}async _loadTodoItems(e,r=!1){let o=this.hass;if(!o)return;if(this._todoLoading.has(e)){r&&(this._todoQueuedRefresh=new Set(this._todoQueuedRefresh).add(e));return}this._todoLoading=new Set(this._todoLoading).add(e);let s=new Map(this._todoErrors);s.delete(e),this._todoErrors=s;try{let i=o.callWS({type:"routine_chores/todo_rewards",entity_id:e}).catch(()=>{}),[c,a]=await Promise.all([o.callService("todo","get_items",{entity_id:e,status:["needs_action","completed"]},void 0,!1,!0),i]),h=c.response?.[e]?.items,u=Array.isArray(h)?h.filter(m=>typeof m=="object"&&m!==null&&typeof m.uid=="string"&&typeof m.summary=="string"&&(m.status==="needs_action"||m.status==="completed")):[];if(this._todoItems=new Map(this._todoItems).set(e,u),a){let m=Object.fromEntries(Object.entries(a.rewards??{}).filter(([,g])=>typeof g=="number"&&Number.isInteger(g)&&g>0));this._todoRewards=new Map(this._todoRewards).set(e,m)}}catch(i){let c=i instanceof Error?i.message:"Unable to load this TODO list.";this._todoErrors=new Map(this._todoErrors).set(e,c)}finally{let i=new Set(this._todoLoading);if(i.delete(e),this._todoLoading=i,this._todoQueuedRefresh.has(e)){let c=new Set(this._todoQueuedRefresh);c.delete(e),this._todoQueuedRefresh=c,this._loadTodoItems(e)}}}async _toggleTodo(e,r){let o=this.hass,s=`${e}:${r.uid}`;if(!(!o||this._todoPendingActions.has(s))){this._todoPendingActions=new Set(this._todoPendingActions).add(s);try{await o.callService("todo","update_item",{entity_id:e,item:r.uid,status:r.status==="completed"?"needs_action":"completed"}),await this._loadTodoItems(e,!0)}catch(i){let c=i instanceof Error?i.message:"Unable to update this TODO item.";this._todoErrors=new Map(this._todoErrors).set(e,c)}finally{let i=new Set(this._todoPendingActions);i.delete(s),this._todoPendingActions=i}}}_todoRows(){let e=this._allSelected();return this._selectedPeople().flatMap(r=>r.todoEntity?(this._todoItems.get(r.todoEntity)??[]).map(o=>({person:r,entityId:r.todoEntity,item:o,label:e?`${r.name}: ${o.summary}`:o.summary})):[])}_todoMessage(){let e=this._selectedPeople().map(r=>r.todoEntity).filter(r=>!!r);if(e.length===0)return"No TODO list linked";for(let r of e){let o=this._todoErrors.get(r);if(o)return`TODO list error: ${o}`}return e.some(r=>this._todoLoading.has(r))?"Loading TODO items…":"No TODO items"}render(){let e=this.people,r=this._allSelected(),o=this._todayChores(),s=this._todoRows(),i=o.filter(({chore:a})=>a.done).length,c=o.length>0?i/o.length*100:0;return d`
      <div class="dashboard">
        <div class="overview">
          <div class="date-row">
            <span class="date">${this._dateLabel()}</span>
            <span class="today">Today</span>
          </div>

          <rc-person-picker
            .people=${e}
            .personColorSchemes=${this.personColorSchemes}
            .selectedPersonId=${this._selectedPersonId}
            @person-selected=${this._handlePersonSelected}
          ></rc-person-picker>

          <div class="progress-row">
            <div
              class="progress-track"
              role="progressbar"
              aria-label="Chore completion"
              aria-valuemin="0"
              aria-valuemax=${o.length}
              aria-valuenow=${i}
            >
              <div class="progress-fill" style=${`width: ${c}%`}></div>
              <span class="progress-label">${i}/${o.length}</span>
            </div>
            <span class="progress-text">${i} of ${o.length}</span>
          </div>
        </div>

        <div class="groups">
          <nav class="group-nav" aria-label="Filter routine sections">
            ${Fe.map(a=>d`
                <button
                  class="group-pill"
                  aria-pressed=${this._activeGroup===a.key}
                  @click=${()=>this._toggleGroup(a.key)}
                >
                  <span class="icon" aria-hidden="true">${a.icon}</span>
                  ${a.label}
                </button>
              `)}
            <button
              class="group-pill"
              aria-pressed=${this._activeGroup==="todo"}
              @click=${()=>this._toggleGroup("todo")}
            >
              <span class="icon" aria-hidden="true">☑️</span>
              TODO
            </button>
          </nav>

          ${Fe.filter(a=>this._activeGroup===null||this._activeGroup===a.key).map(a=>{let p=o.filter(({chore:h})=>h.timeOfDay===a.key);return d`
              <section class="group" data-category=${a.key}>
                <h2>
                  <span class="icon" aria-hidden="true">${a.icon}</span>
                  ${a.label}
                </h2>
                ${p.length>0?d`
                      <div class="chores">
                        ${p.map(({chore:h,person:u})=>d`
                            <rc-chore-chip
                              .hass=${this.hass}
                              .chore=${h}
                              style=${`--person-accent: ${this._personPalette(u).accent}`}
                              mode="row"
                            ></rc-chore-chip>
                          `)}
                      </div>
                    `:d`<div class="empty">No ${a.label.toLocaleLowerCase()} chores today</div>`}
              </section>
            `})}

          ${this._activeGroup===null||this._activeGroup==="todo"?d`
                <section class="group" data-category="todo">
                  <h2><span class="icon" aria-hidden="true">☑️</span>TODO</h2>
                  ${s.length>0?d`
                        <div class="chores">
                          ${s.map(({person:a,entityId:p,item:h,label:u})=>{let m=h.status==="completed",g=this._todoRewards.get(p)?.[h.uid],b=`${p}:${h.uid}`,te=g?`: ${g} coins`:"";return d`
                              <button
                                class="todo-row ${m?"done":""}"
                                style=${`--person-accent: ${this._personPalette(a).accent}`}
                                aria-pressed=${m}
                                aria-label=${`${u}${te}: ${m?"completed":"not completed"}`}
                                ?disabled=${this._todoPendingActions.has(b)}
                                @click=${()=>this._toggleTodo(p,h)}
                              >
                                <span class="todo-check" aria-hidden="true">${m?"✓":l}</span>
                                <span class="todo-label">${u}</span>
                                ${g?d`<span class="todo-reward" title="Coin reward">🪙 ${g}</span>`:l}
                              </button>
                            `})}
                        </div>
                        ${[...new Set(this._selectedPeople().map(a=>a.todoEntity).filter(a=>!!a))].filter(a=>this._todoErrors.has(a)).map(a=>d`
                              <div class="todo-error" role="status">
                                TODO list error: ${this._todoErrors.get(a)}
                              </div>
                            `)}
                      `:d`<div class="empty">${this._todoMessage()}</div>`}
                </section>
              `:l}
        </div>
      </div>
    `}};X.properties={hass:{attribute:!1},people:{attribute:!1},personColorSchemes:{attribute:!1},_selectedPersonId:{state:!0},_activeGroup:{state:!0},_todoItems:{state:!0},_todoRewards:{state:!0},_todoLoading:{state:!0},_todoErrors:{state:!0}},X.styles=_`
    :host {
      display: block;
      color: var(--primary-text-color);
      --routine-accent: var(--routine-chores-accent, #70b9ba);
      --routine-accent-soft: var(--routine-chores-accent-soft, #e5f4f2);
      --routine-sun: var(--routine-chores-sun, #e3bd22);
    }
    .dashboard {
      overflow: clip;
      border-radius: var(--ha-card-border-radius, 18px);
      background: var(--card-background-color, var(--ha-card-background, white));
    }
    .overview {
      padding: 18px 18px 16px;
    }
    .date-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 18px;
      font-size: 1.15em;
    }
    .date {
      font-weight: 600;
    }
    .today {
      padding: 4px 11px;
      border-radius: 14px;
      background: var(--secondary-background-color, #f1f3f4);
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .progress-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .progress-track {
      position: relative;
      flex: 1;
      height: 24px;
      overflow: hidden;
      border-radius: 16px;
      background: var(--routine-accent-soft);
    }
    .progress-fill {
      height: 100%;
      min-width: 0;
      border-radius: inherit;
      background: var(--routine-accent);
      transition: width 180ms ease;
    }
    .progress-label {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      color: var(--primary-text-color);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    .progress-text {
      min-width: 46px;
      color: var(--secondary-text-color);
      font-size: 0.9em;
      text-align: right;
      white-space: nowrap;
    }
    .groups {
      padding: 16px 18px 24px;
      background: var(--routine-chores-page-background, var(--secondary-background-color, #f2f7f6));
    }
    .group-nav {
      position: sticky;
      z-index: 1;
      top: 0;
      display: flex;
      justify-content: space-between;
      gap: 8px;
      margin: -4px -4px 24px;
      padding: 4px;
      background: var(--routine-chores-page-background, var(--secondary-background-color, #f2f7f6));
    }
    .group-pill {
      display: inline-flex;
      min-height: 42px;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 7px 12px;
      border: 1px solid transparent;
      border-radius: 24px;
      background: var(--card-background-color, white);
      color: var(--primary-text-color);
      font: inherit;
      white-space: nowrap;
      cursor: pointer;
    }
    .group-pill[aria-pressed="true"] {
      border-color: var(--routine-accent);
      box-shadow: 0 0 0 1px var(--routine-accent);
    }
    .group-pill .icon {
      color: var(--routine-sun);
      font-size: 1.1em;
    }
    .group {
      scroll-margin-top: 58px;
      margin-top: 26px;
    }
    .group:first-of-type {
      margin-top: 0;
    }
    .group h2 {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 0 0 12px;
      font-size: 1.05em;
      font-weight: 500;
    }
    .group h2 .icon {
      color: var(--routine-accent);
      font-size: 1.2em;
    }
    .chores {
      display: grid;
      gap: 10px;
    }
    .todo-row {
      display: flex;
      width: 100%;
      box-sizing: border-box;
      min-height: 64px;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border: 0;
      border-radius: 20px;
      background: var(
        --routine-chore-background,
        color-mix(
          in srgb,
          var(--person-accent, var(--routine-accent, #70b9ba)) 24%,
          var(--secondary-background-color, #e8f5f4)
        )
      );
      color: var(--primary-text-color);
      font: inherit;
      font-size: 1em;
      text-align: left;
      cursor: pointer;
    }
    .todo-row:not(.done):hover {
      background: var(
        --routine-chore-hover-background,
        color-mix(
          in srgb,
          var(--person-accent, var(--routine-accent, #70b9ba)) 34%,
          var(--secondary-background-color, #e8f5f4)
        )
      );
    }
    .todo-row.done {
      background: var(
        --routine-chore-done-background,
        color-mix(
          in srgb,
          var(--person-accent, var(--routine-accent, #70b9ba)) 42%,
          var(--secondary-background-color, #e8f5f4)
        )
      );
      color: var(--routine-chore-done-color, var(--primary-text-color, #477c83));
    }
    .todo-row:disabled {
      opacity: 0.65;
      cursor: wait;
    }
    .todo-check {
      order: 2;
      display: grid;
      flex: none;
      width: 32px;
      height: 32px;
      place-items: center;
      border: 2px solid var(
        --routine-chore-check-color,
        var(--person-accent, var(--routine-accent, #72b9b8))
      );
      border-radius: 50%;
      color: var(
        --routine-chore-check-color,
        var(--person-accent, var(--routine-accent, #397d83))
      );
      font-size: 1.1em;
      line-height: 1;
    }
    .todo-row.done .todo-check {
      border-color: transparent;
      background: var(
        --routine-chore-check-done-background,
        var(--person-accent, var(--routine-accent, #77bfc1))
      );
      color: white;
    }
    .todo-label {
      order: 0;
      flex: 1;
      align-self: center;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: 1.02em;
      font-weight: 500;
    }
    .todo-reward {
      order: 1;
      flex: none;
      margin-right: 8px;
      margin-left: 12px;
      padding: 4px 8px;
      border-radius: 10px;
      background: color-mix(in srgb, var(--routine-sun) 20%, transparent);
      font-size: 0.88em;
      font-weight: 600;
      white-space: nowrap;
    }
    .todo-error {
      color: var(--error-color, #b3261e);
      font-size: 0.88em;
    }
    .empty {
      padding: 12px 4px;
      color: var(--secondary-text-color);
      font-size: 0.92em;
    }
    @media (max-width: 420px) {
      .overview {
        padding: 14px 12px;
      }
      .groups {
        padding: 14px 12px 20px;
      }
      .group-pill {
        gap: 4px;
        padding-inline: 8px;
        font-size: 0.88em;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        scroll-behavior: auto !important;
        transition-duration: 0.01ms !important;
      }
    }
  `;customElements.get("rc-routine-dashboard")||customElements.define("rc-routine-dashboard",X);var k=class extends f{constructor(){super(...arguments);this._lastDay=""}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e}static async getConfigElement(){return M()}static getStubConfig(){return{}}getCardSize(){let e=this.hass?C(this.hass,this.config?.persons):[];if(this.config?.layout==="routine"){let r=e.reduce((o,s)=>o+s.todaysChores.length,0);return Math.max(8,6+r*1.5)}return Math.max(3,2+e.length*2)}connectedCallback(){super.connectedCallback(),this._lastDay=this._currentDay(),this._dayTimer=window.setInterval(()=>{let e=this._currentDay();e!==this._lastDay&&(this._lastDay=e,this.requestUpdate())},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._dayTimer!==void 0&&(clearInterval(this._dayTimer),this._dayTimer=void 0)}_currentDay(){return new Date().toDateString()}render(){if(!this.hass||!this.config)return l;let e=C(this.hass),r=this.config.persons?.map(i=>i.trim().toLowerCase()),o=r?.length?e.filter(i=>r.includes(i.name.toLowerCase())):e,s=R(e,this.config?.person_colors);return o.length===0?d`
        <ha-card>
          <div class="warning">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `:d`
      <ha-card>
        ${this.config.title?d`<div class="card-header">${this.config.title}</div>`:l}
        ${this.config.layout==="routine"?d`
              <rc-routine-dashboard
                .hass=${this.hass}
                .people=${o}
                .personColorSchemes=${s}
              ></rc-routine-dashboard>
            `:o.map(i=>{let c=s.get(i.deviceId)??"ocean";return d`
                <rc-person-widget
                  .hass=${this.hass}
                  .person=${i}
                  .hideUnscheduled=${this.config?.hide_unscheduled===!0}
                  .colorScheme=${c}
                ></rc-person-widget>
              `})}
      </ha-card>
    `}};k.properties={hass:{attribute:!1},config:{attribute:!1}},k.styles=_`
    :host {
      display: block;
      color: var(--primary-text-color);
    }
    ha-card {
      overflow: visible; /* tooltips may extend past the card edge */
    }
    .card-header {
      padding: 12px 16px 0;
      font-size: 1.05em;
      font-weight: 500;
    }
    .warning {
      padding: 16px;
      color: var(--warning-color, #ff9800);
      font-size: 0.9em;
    }
  `;customElements.get("routine-chores-card")||customElements.define("routine-chores-card",k);var We=20,_t=100,L=class extends f{constructor(){super(...arguments);this._selectedPersonId="all";this._transactions=[];this._accounts=[];this._total=0;this._loading=!1;this._error="";this._requestId=0;this._balanceSignature=""}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e}static async getConfigElement(){return M("ledger")}static getStubConfig(){return{}}getCardSize(){return Math.max(5,Math.ceil(this._transactions.length/2)+4)}connectedCallback(){super.connectedCallback(),this._refreshTimer=window.setInterval(()=>{this._loadTransactions(!1)},3e4)}disconnectedCallback(){super.disconnectedCallback(),this._refreshTimer!==void 0&&(window.clearInterval(this._refreshTimer),this._refreshTimer=void 0)}updated(e){if(!this.hass||!e.has("hass")&&!e.has("config"))return;let r=this._currentBalanceSignature();(e.has("config")||r!==this._balanceSignature)&&(this._balanceSignature=r,this._loadTransactions(!1))}_allRoutinePeople(){return this.hass?C(this.hass):[]}_allPeople(){let e=this._allRoutinePeople(),r=this.config?.persons?.map(o=>o.trim().toLowerCase());return r?.length?e.filter(o=>r.includes(o.name.toLowerCase())):e}_selectedPeople(){let e=this._allPeople();if(this._selectedPersonId==="all"||!e.some(o=>o.deviceId===this._selectedPersonId))return e;let r=e.find(o=>o.deviceId===this._selectedPersonId);return r?[r]:e}_currentBalanceSignature(){return this._allPeople().map(e=>{let r=e.coinEntityId?this.hass?.states[e.coinEntityId]:void 0;return`${e.entryId}:${r?.last_updated??r?.state??"missing"}`}).join("|")}_pageSize(){let e=this.config?.page_size??We;return Number.isFinite(e)?Math.max(1,Math.min(_t,Math.floor(e))):We}async _loadTransactions(e){if(!this.hass)return;let r=++this._requestId,o=e?this._transactions.length:0,s=this._selectedPeople(),i=this._selectedPersonId!=="all"&&s.length===1?s[0].entryId:void 0,c=this._selectedPersonId!=="all"&&s.length===1?s[0].coinAccountId:void 0;this._loading=!0,this._error="";try{let a=await this.hass.callWS({type:"routine_chores/coin_transactions",...i?{entry_id:i}:{},...c?{account_id:c}:{},offset:o,limit:this._pageSize()});if(r!==this._requestId)return;this._transactions=e?[...this._transactions,...a.transactions]:a.transactions,this._accounts=a.accounts??[],this._total=a.total}catch(a){if(r!==this._requestId)return;this._error=a instanceof Error?a.message:"Unable to load coin history"}finally{r===this._requestId&&(this._loading=!1)}}_handlePersonSelected(e){this._selectedPersonId!==e.detail.personId&&(this._selectedPersonId=e.detail.personId,this._transactions=[],this._total=0,this._loadTransactions(!1))}_personPaletteMap(){return R(this._allRoutinePeople(),this.config?.person_colors)}_paletteFor(e){let o=this._personPaletteMap().get(e.deviceId)??"ocean";return v[o].accent}_timestamp(e){let r=new Date(e);return Number.isNaN(r.getTime())?e:new Intl.DateTimeFormat(void 0,{dateStyle:"medium",timeStyle:"short"}).format(r)}render(){if(!this.hass||!this.config)return l;let e=this._allPeople(),r=this._selectedPeople(),o=this._selectedPersonId==="all"||r.length!==1;if(e.length===0)return d`
        <ha-card>
          <div class="status">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `;let s=this._personPaletteMap(),i=new Map;for(let c of e){let a=this._accounts.find(p=>p.entry_id===c.entryId);a&&i.set(a.account_id,c)}return d`
      <ha-card>
        ${this.config.title?d`<div class="header">${this.config.title}</div>`:l}
        <div class="body">
          <rc-person-picker
            .people=${e}
            .personColorSchemes=${s}
            .selectedPersonId=${this._selectedPersonId}
            @person-selected=${this._handlePersonSelected}
          ></rc-person-picker>

          <div class="balances">
            ${r.map(c=>d`
                <div
                  class="balance"
                  style=${`--person-accent: ${this._paletteFor(c)}`}
                >
                  <div class="balance-name">${c.name}</div>
                  <div class="balance-value">
                    ${this._balanceFor(c)} coins
                  </div>
                </div>
              `)}
          </div>

          <h2 class="section-title">Transactions</h2>
          ${this._error?d`<div class="status error">${this._error}</div>`:l}
          ${this._transactions.length===0&&!this._loading?d`<div class="empty">No coin transactions yet.</div>`:d`
                <div class="transactions">
                  ${this._transactions.map(c=>{let a=i.get(c.account_id),p=a?this._paletteFor(a):"#70b9ba",h=c.amount>0?`+${c.amount}`:String(c.amount);return d`
                      <article
                        class="transaction"
                        style=${`--person-accent: ${p}`}
                      >
                        <div
                          class="amount ${c.amount>0?"positive":"negative"}"
                        >
                          ${h}
                        </div>
                        <div class="details">
                          ${o?d`<div class="person">
                                ${a?.name??c.person_name??"Former person"}
                              </div>`:l}
                          <div class="reason">${c.reason}</div>
                          <div class="timestamp">
                            ${this._timestamp(c.timestamp)}
                          </div>
                        </div>
                        <div class="balance-after">
                          ${c.balance_after} coins
                        </div>
                      </article>
                    `})}
                </div>
              `}
          ${this._loading?d`<div class="status">Loading coin history…</div>`:l}
          ${this._transactions.length<this._total?d`
                <button
                  class="load-more"
                  ?disabled=${this._loading}
                  @click=${()=>{this._loadTransactions(!0)}}
                >
                  Load older transactions
                </button>
              `:l}
        </div>
      </ha-card>
    `}_balanceFor(e){return this._accounts.find(r=>r.entry_id===e.entryId)?.balance??e.coinBalance??0}};L.properties={hass:{attribute:!1},config:{attribute:!1},_selectedPersonId:{state:!0},_transactions:{state:!0},_accounts:{state:!0},_total:{state:!0},_loading:{state:!0},_error:{state:!0}},L.styles=_`
    :host {
      display: block;
      color: var(--primary-text-color);
      --routine-accent: var(--routine-chores-accent, #70b9ba);
    }
    ha-card {
      overflow: hidden;
      border-radius: var(--ha-card-border-radius, 18px);
      background: var(--card-background-color, var(--ha-card-background, white));
    }
    .header {
      padding: 18px 18px 0;
      font-size: 1.08em;
      font-weight: 600;
    }
    .body {
      padding: 16px 18px 22px;
      background: var(
        --routine-chores-page-background,
        var(--secondary-background-color, #f2f7f6)
      );
    }
    .balances {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 10px;
      margin-bottom: 22px;
    }
    .balance {
      padding: 12px 15px;
      border-radius: 18px;
      background: color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent)) 20%,
        var(--card-background-color, white)
      );
    }
    .balance-name {
      overflow: hidden;
      color: var(--secondary-text-color);
      font-size: 0.88em;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .balance-value {
      margin-top: 3px;
      font-size: 1.35em;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
    }
    .section-title {
      margin: 0 0 10px;
      font-size: 1.02em;
      font-weight: 550;
    }
    .transactions {
      display: grid;
      gap: 9px;
    }
    .transaction {
      display: grid;
      grid-template-columns: minmax(56px, auto) 1fr auto;
      align-items: center;
      gap: 12px;
      min-height: 64px;
      padding: 10px 14px;
      border-radius: 18px;
      background: color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent)) 15%,
        var(--card-background-color, white)
      );
    }
    .amount {
      min-width: 54px;
      font-size: 1.05em;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      text-align: center;
      white-space: nowrap;
    }
    .amount.positive {
      color: var(--success-color, #2e7d32);
    }
    .amount.negative {
      color: var(--error-color, #b3261e);
    }
    .details {
      min-width: 0;
    }
    .reason {
      overflow-wrap: anywhere;
      font-weight: 500;
    }
    .person {
      margin-bottom: 2px;
      color: var(--secondary-text-color);
      font-size: 0.82em;
      font-weight: 600;
    }
    .timestamp {
      margin-top: 4px;
      color: var(--secondary-text-color);
      font-size: 0.82em;
    }
    .balance-after {
      color: var(--secondary-text-color);
      font-size: 0.84em;
      font-variant-numeric: tabular-nums;
      text-align: right;
      white-space: nowrap;
    }
    .empty,
    .status {
      padding: 14px 4px;
      color: var(--secondary-text-color);
      font-size: 0.92em;
    }
    .status.error {
      color: var(--error-color, #b3261e);
    }
    .load-more {
      display: block;
      min-height: 44px;
      margin: 14px auto 0;
      padding: 8px 18px;
      border: 1px solid var(--routine-accent);
      border-radius: 22px;
      background: var(--card-background-color, white);
      color: var(--primary-text-color);
      font: inherit;
      cursor: pointer;
    }
    .load-more:disabled {
      opacity: 0.6;
      cursor: wait;
    }
    @media (max-width: 420px) {
      .body {
        padding: 14px 12px 18px;
      }
      .transaction {
        grid-template-columns: 48px 1fr;
        gap: 9px;
        padding: 10px 11px;
      }
      .balance-after {
        grid-column: 2;
        text-align: left;
      }
    }
  `;customElements.get("routine-chores-ledger-card")||customElements.define("routine-chores-ledger-card",L);var D=class extends f{constructor(){super(...arguments);this._selectedPersonId="all";this._items=[];this._rewards={};this._loading=!1;this._error="";this._pendingClaims=new Set;this._requestId=0;this._sharedStateSignature=""}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e}static async getConfigElement(){return M("shared")}static getStubConfig(){return{}}getCardSize(){return Math.max(5,Math.ceil(this._items.length/2)+4)}connectedCallback(){super.connectedCallback(),this._refreshTimer=window.setInterval(()=>{this._loadSharedChores()},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._refreshTimer!==void 0&&(window.clearInterval(this._refreshTimer),this._refreshTimer=void 0)}updated(e){if(!this.hass||!this.config||!e.has("hass")&&!e.has("config"))return;let r=this._currentSharedStateSignature();(e.has("config")||r!==this._sharedStateSignature)&&(this._sharedStateSignature=r,this._loadSharedChores())}_allRoutinePeople(){return this.hass?C(this.hass):[]}_people(){return this.hass?C(this.hass,this.config?.persons):[]}_selectedPerson(){if(this._selectedPersonId!=="all")return this._people().find(e=>e.deviceId===this._selectedPersonId)}_currentSharedStateSignature(){let e=this._sharedTodoEntity?this.hass?.states[this._sharedTodoEntity]:void 0;return`${this._sharedTodoEntity??"unresolved"}:${e?.last_updated??e?.state??"missing"}`}async _loadSharedChores(){let e=this.hass;if(!e||!this.config)return;let r=++this._requestId;this._loading=!0,this._error="";try{let o=await e.callWS({type:"routine_chores/shared_todo"});if(r!==this._requestId)return;let s=typeof o.entity_id=="string"&&o.entity_id?o.entity_id:null;if(s!==this._sharedTodoEntity&&(this._items=[],this._rewards={}),this._sharedTodoEntity=s,!s){this._items=[],this._rewards={},this._sharedStateSignature=this._currentSharedStateSignature();return}let i=e.callWS({type:"routine_chores/todo_rewards",entity_id:s}).catch(()=>{}),[c,a]=await Promise.all([e.callService("todo","get_items",{entity_id:s,status:["needs_action"]},void 0,!1,!0),i]);if(r!==this._requestId)return;let h=c.response?.[s]?.items;this._items=Array.isArray(h)?h.filter(u=>typeof u=="object"&&u!==null&&typeof u.uid=="string"&&typeof u.summary=="string"&&u.status==="needs_action"):[],this._rewards=Object.fromEntries(Object.entries(a?.rewards??{}).filter(([,u])=>typeof u=="number"&&Number.isInteger(u)&&u>0)),this._sharedStateSignature=this._currentSharedStateSignature()}catch(o){if(r!==this._requestId)return;this._error=o instanceof Error?o.message:"Unable to load shared chores."}finally{r===this._requestId&&(this._loading=!1)}}_handlePersonSelected(e){this._selectedPersonId=e.detail.personId,this._error=""}_personPaletteMap(){return R(this._allRoutinePeople(),this.config?.person_colors)}_paletteFor(e){if(!e)return v.ocean.accent;let r=this._personPaletteMap().get(e.deviceId)??"ocean";return v[r].accent}_claimPrompt(e){return e?e.todoEntity?e.personEntityId?"":`Unable to find ${e.name}'s Home Assistant person entity.`:`Link a TODO list for ${e.name} to claim shared chores.`:"Select a person to claim a shared chore."}async _claim(e){let r=this.hass,o=this._selectedPerson();if(!(!r||!o?.todoEntity||!o.personEntityId||this._pendingClaims.has(e.uid))){this._pendingClaims=new Set(this._pendingClaims).add(e.uid),this._error="";try{await r.callService("routine_chores","claim_shared_todo",{person:o.personEntityId,item_uid:e.uid}),this._items=this._items.filter(s=>s.uid!==e.uid),await this._loadSharedChores()}catch(s){this._error=s instanceof Error?s.message:"Unable to claim this shared chore."}finally{let s=new Set(this._pendingClaims);s.delete(e.uid),this._pendingClaims=s}}}render(){if(!this.hass||!this.config)return l;let e=this.config.title||"Shared Chores",r=this._people();if(r.length===0)return d`
        <ha-card>
          <div class="header">${e}</div>
          <div class="status">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `;let o=this._selectedPerson(),s=this._claimPrompt(o),i=this._paletteFor(o);return d`
      <ha-card>
        <div class="header">${e}</div>
        <div class="body">
          <rc-person-picker
            .people=${r}
            .personColorSchemes=${this._personPaletteMap()}
            .selectedPersonId=${this._selectedPersonId}
            @person-selected=${this._handlePersonSelected}
          ></rc-person-picker>

          ${this._items.length>0&&s?d`<div class="hint">${s}</div>`:l}
          ${this._error?d`<div class="status error" role="alert">${this._error}</div>`:l}
          ${this._items.length>0?d`
                <div class="chores" style=${`--person-accent: ${i}`}>
                  ${this._items.map(c=>{let a=this._pendingClaims.has(c.uid),p=!!s||a,h=this._rewards[c.uid];return d`
                      <article class="chore">
                        <div class="details">
                          <span class="summary">${c.summary}</span>
                          ${h?d`
                                <span class="reward" aria-label=${`${h} coins`}>
                                  🪙 ${h}
                                </span>
                              `:l}
                        </div>
                        <button
                          class="claim"
                          ?disabled=${p}
                          title=${s||`Claim for ${o?.name}`}
                          @click=${()=>{this._claim(c)}}
                        >
                          ${a?"Claiming…":"Claim"}
                        </button>
                      </article>
                    `})}
                </div>
              `:l}
          ${this._loading?d`<div class="status">Loading shared chores…</div>`:this._sharedTodoEntity===null&&!this._error?d`<div class="empty">No shared TODO list is configured.</div>`:this._items.length===0&&!this._error?d`<div class="empty">No shared chores right now.</div>`:l}
        </div>
      </ha-card>
    `}};D.properties={hass:{attribute:!1},config:{attribute:!1},_selectedPersonId:{state:!0},_sharedTodoEntity:{state:!0},_items:{state:!0},_rewards:{state:!0},_loading:{state:!0},_error:{state:!0},_pendingClaims:{state:!0}},D.styles=_`
    :host {
      display: block;
      color: var(--primary-text-color);
      --routine-accent: var(--routine-chores-accent, #70b9ba);
    }
    ha-card {
      overflow: hidden;
      border-radius: var(--ha-card-border-radius, 18px);
      background: var(--card-background-color, var(--ha-card-background, white));
    }
    .header {
      padding: 18px 18px 0;
      font-size: 1.08em;
      font-weight: 600;
    }
    .body {
      padding: 16px 18px 22px;
      background: var(
        --routine-chores-page-background,
        var(--secondary-background-color, #f2f7f6)
      );
    }
    .chores {
      display: grid;
      gap: 9px;
    }
    .chore {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      gap: 12px;
      min-height: 64px;
      padding: 10px 14px;
      border-radius: 18px;
      background: color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent)) 15%,
        var(--card-background-color, white)
      );
    }
    .details {
      display: flex;
      min-width: 0;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .summary {
      overflow-wrap: anywhere;
      font-weight: 500;
    }
    .reward {
      flex: none;
      font-size: 0.86em;
      font-weight: 650;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .claim {
      min-width: 76px;
      min-height: 44px;
      padding: 8px 16px;
      border: 1px solid var(--person-accent, var(--routine-accent));
      border-radius: 22px;
      background: var(--card-background-color, white);
      color: var(--primary-text-color);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .claim:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .hint,
    .empty,
    .status {
      padding: 10px 4px;
      color: var(--secondary-text-color);
      font-size: 0.92em;
    }
    .hint {
      padding-top: 0;
    }
    .status.error {
      color: var(--error-color, #b3261e);
    }
    @media (max-width: 420px) {
      .body {
        padding: 14px 12px 18px;
      }
      .chore {
        gap: 9px;
        padding: 10px 11px;
      }
      .claim {
        min-width: 68px;
        padding: 8px 12px;
      }
    }
  `;customElements.get("routine-chores-shared-card")||customElements.define("routine-chores-shared-card",D);var ee=window;ee.customCards=ee.customCards||[];ee.customCards.push({type:"routine-chores-card",name:"Routine Chores",description:"Daily chore widgets or a touch-friendly, time-of-day routine dashboard.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});ee.customCards.push({type:"routine-chores-ledger-card",name:"Routine Chores Coin Ledger",description:"Per-person coin balances and paginated transaction history.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});ee.customCards.push({type:"routine-chores-shared-card",name:"Routine Chores Shared Chores",description:"Claim shared TODO chores for a person and their linked TODO list.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});console.info("%c ROUTINE-CHORES-CARD %c 0.6.1 ","color: white; background: #4caf50; font-weight: 700;","color: #4caf50; background: white; font-weight: 700;");customElements.get("routine-chores-card")||customElements.define("routine-chores-card",k);export{T as DOMAIN,k as RoutineChoresCard,L as RoutineChoresLedgerCard,D as RoutineChoresSharedCard};
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
