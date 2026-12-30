var I="routine_chores",we=["mon","tue","wed","thu","fri","sat","sun"],Ke={mon:"Mon",tue:"Tue",wed:"Wed",thu:"Thu",fri:"Fri",sat:"Sat",sun:"Sun"};function $e(i=new Date){return we[(i.getDay()+6)%7]}function Ce(i){let t=i.filter(e=>we.includes(e));return t.length===0?"Not scheduled":t.length===7?"Every day":t.length===2&&t.includes("sat")&&t.includes("sun")?"Weekends":t.length===5&&!t.includes("sat")&&!t.includes("sun")?"Weekdays":t.map(e=>Ke[e]).join(", ")}var se=globalThis,oe=se.ShadowRoot&&(se.ShadyCSS===void 0||se.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ce=Symbol(),Se=new WeakMap,U=class{constructor(t,e,r){if(this._$cssResult$=!0,r!==ce)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(oe&&t===void 0){let r=e!==void 0&&e.length===1;r&&(t=Se.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&Se.set(e,t))}return t}toString(){return this.cssText}},Ee=i=>new U(typeof i=="string"?i:i+"",void 0,ce),_=(i,...t)=>{let e=i.length===1?i[0]:t.reduce((r,s,o)=>r+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+i[o+1],i[0]);return new U(e,i,ce)},Ae=(i,t)=>{if(oe)i.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let r=document.createElement("style"),s=se.litNonce;s!==void 0&&r.setAttribute("nonce",s),r.textContent=e.cssText,i.appendChild(r)}},le=oe?i=>i:i=>i instanceof CSSStyleSheet?(t=>{let e="";for(let r of t.cssRules)e+=r.cssText;return Ee(e)})(i):i;var{is:Ge,defineProperty:Ye,getOwnPropertyDescriptor:Qe,getOwnPropertyNames:Ze,getOwnPropertySymbols:Je,getPrototypeOf:Xe}=Object,w=globalThis,ke=w.trustedTypes,et=ke?ke.emptyScript:"",tt=w.reactiveElementPolyfillSupport,V=(i,t)=>i,he={toAttribute(i,t){switch(t){case Boolean:i=i?et:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,t){let e=i;switch(t){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},Te=(i,t)=>!Ge(i,t),Pe={attribute:!0,type:String,converter:he,reflect:!1,useDefault:!1,hasChanged:Te};Symbol.metadata??(Symbol.metadata=Symbol("metadata")),w.litPropertyMetadata??(w.litPropertyMetadata=new WeakMap);var x=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??(this.l=[])).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Pe){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let r=Symbol(),s=this.getPropertyDescriptor(t,r,e);s!==void 0&&Ye(this.prototype,t,s)}}static getPropertyDescriptor(t,e,r){let{get:s,set:o}=Qe(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:s,set(n){let d=s?.call(this);o?.call(this,n),this.requestUpdate(t,d,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Pe}static _$Ei(){if(this.hasOwnProperty(V("elementProperties")))return;let t=Xe(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(V("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(V("properties"))){let e=this.properties,r=[...Ze(e),...Je(e)];for(let s of r)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[r,s]of e)this.elementProperties.set(r,s)}this._$Eh=new Map;for(let[e,r]of this.elementProperties){let s=this._$Eu(e,r);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let s of r)e.unshift(le(s))}else t!==void 0&&e.push(le(t));return e}static _$Eu(t,e){let r=e.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??(this._$EO=new Set)).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let r of e.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ae(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,r){this._$AK(t,r)}_$ET(t,e){let r=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,r);if(s!==void 0&&r.reflect===!0){let o=(r.converter?.toAttribute!==void 0?r.converter:he).toAttribute(e,r.type);this._$Em=t,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(t,e){let r=this.constructor,s=r._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let o=r.getPropertyOptions(s),n=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:he;this._$Em=s;let d=n.fromAttribute(e,o.type);this[s]=d??this._$Ej?.get(s)??d,this._$Em=null}}requestUpdate(t,e,r,s=!1,o){if(t!==void 0){let n=this.constructor;if(s===!1&&(o=this[t]),r??(r=n.getPropertyOptions(t)),!((r.hasChanged??Te)(o,e)||r.useDefault&&r.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,r))))return;this.C(t,e,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:r,reflect:s,wrapped:o},n){r&&!(this._$Ej??(this._$Ej=new Map)).has(t)&&(this._$Ej.set(t,n??e??this[t]),o!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??(this._$Eq=new Set)).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??(this.renderRoot=this.createRenderRoot()),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[s,o]of r){let{wrapped:n}=o,d=this[s];n!==!0||this._$AL.has(s)||d===void 0||this.C(s,void 0,o,d)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(e)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&(this._$Eq=this._$Eq.forEach(e=>this._$ET(e,this[e]))),this._$EM()}updated(t){}firstUpdated(t){}};x.elementStyles=[],x.shadowRootOptions={mode:"open"},x[V("elementProperties")]=new Map,x[V("finalized")]=new Map,tt?.({ReactiveElement:x}),(w.reactiveElementVersions??(w.reactiveElementVersions=[])).push("2.1.2");var F=globalThis,Ie=i=>i,ie=F.trustedTypes,Oe=ie?ie.createPolicy("lit-html",{createHTML:i=>i}):void 0,He="$lit$",$=`lit$${Math.random().toFixed(9).slice(2)}$`,ze="?"+$,rt=`<${ze}>`,k=document,q=()=>k.createComment(""),W=i=>i===null||typeof i!="object"&&typeof i!="function",ve=Array.isArray,st=i=>ve(i)||typeof i?.[Symbol.iterator]=="function",pe=`[ 	
\f\r]`,j=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Le=/-->/g,Re=/>/g,E=RegExp(`>|${pe}(?:([^\\s"'>=/]+)(${pe}*=${pe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Me=/'/g,De=/"/g,Ue=/^(?:script|style|textarea|title)$/i,ye=i=>(t,...e)=>({_$litType$:i,strings:t,values:e}),c=ye(1),St=ye(2),Et=ye(3),P=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),Ne=new WeakMap,A=k.createTreeWalker(k,129);function Ve(i,t){if(!ve(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Oe!==void 0?Oe.createHTML(t):t}var ot=(i,t)=>{let e=i.length-1,r=[],s,o=t===2?"<svg>":t===3?"<math>":"",n=j;for(let d=0;d<e;d++){let a=i[d],u,p,h=-1,m=0;for(;m<a.length&&(n.lastIndex=m,p=n.exec(a),p!==null);)m=n.lastIndex,n===j?p[1]==="!--"?n=Le:p[1]!==void 0?n=Re:p[2]!==void 0?(Ue.test(p[2])&&(s=RegExp("</"+p[2],"g")),n=E):p[3]!==void 0&&(n=E):n===E?p[0]===">"?(n=s??j,h=-1):p[1]===void 0?h=-2:(h=n.lastIndex-p[2].length,u=p[1],n=p[3]===void 0?E:p[3]==='"'?De:Me):n===De||n===Me?n=E:n===Le||n===Re?n=j:(n=E,s=void 0);let g=n===E&&i[d+1].startsWith("/>")?" ":"";o+=n===j?a+rt:h>=0?(r.push(u),a.slice(0,h)+He+a.slice(h)+$+g):a+$+(h===-2?d:g)}return[Ve(i,o+(i[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},B=class i{constructor({strings:t,_$litType$:e},r){let s;this.parts=[];let o=0,n=0,d=t.length-1,a=this.parts,[u,p]=ot(t,e);if(this.el=i.createElement(u,r),A.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=A.nextNode())!==null&&a.length<d;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(He)){let m=p[n++],g=s.getAttribute(h).split($),b=/([.?@])?(.*)/.exec(m);a.push({type:1,index:o,name:b[2],strings:g,ctor:b[1]==="."?me:b[1]==="?"?ge:b[1]==="@"?fe:L}),s.removeAttribute(h)}else h.startsWith($)&&(a.push({type:6,index:o}),s.removeAttribute(h));if(Ue.test(s.tagName)){let h=s.textContent.split($),m=h.length-1;if(m>0){s.textContent=ie?ie.emptyScript:"";for(let g=0;g<m;g++)s.append(h[g],q()),A.nextNode(),a.push({type:2,index:++o});s.append(h[m],q())}}}else if(s.nodeType===8)if(s.data===ze)a.push({type:2,index:o});else{let h=-1;for(;(h=s.data.indexOf($,h+1))!==-1;)a.push({type:7,index:o}),h+=$.length-1}o++}}static createElement(t,e){let r=k.createElement("template");return r.innerHTML=t,r}};function O(i,t,e=i,r){if(t===P)return t;let s=r!==void 0?e._$Co?.[r]:e._$Cl,o=W(t)?void 0:t._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(i),s._$AT(i,e,r)),r!==void 0?(e._$Co??(e._$Co=[]))[r]=s:e._$Cl=s),s!==void 0&&(t=O(i,s._$AS(i,t.values),s,r)),t}var ue=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:r}=this._$AD,s=(t?.creationScope??k).importNode(e,!0);A.currentNode=s;let o=A.nextNode(),n=0,d=0,a=r[0];for(;a!==void 0;){if(n===a.index){let u;a.type===2?u=new K(o,o.nextSibling,this,t):a.type===1?u=new a.ctor(o,a.name,a.strings,this,t):a.type===6&&(u=new _e(o,this,t)),this._$AV.push(u),a=r[++d]}n!==a?.index&&(o=A.nextNode(),n++)}return A.currentNode=k,s}p(t){let e=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,e),e+=r.strings.length-2):r._$AI(t[e])),e++}},K=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,r,s){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=r,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=O(this,t,e),W(t)?t===l||t==null||t===""?(this._$AH!==l&&this._$AR(),this._$AH=l):t!==this._$AH&&t!==P&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):st(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==l&&W(this._$AH)?this._$AA.nextSibling.data=t:this.T(k.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:r}=t,s=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=B.createElement(Ve(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===s)this._$AH.p(e);else{let o=new ue(s,this),n=o.u(this.options);o.p(e),this.T(n),this._$AH=o}}_$AC(t){let e=Ne.get(t.strings);return e===void 0&&Ne.set(t.strings,e=new B(t)),e}k(t){ve(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,r,s=0;for(let o of t)s===e.length?e.push(r=new i(this.O(q()),this.O(q()),this,this.options)):r=e[s],r._$AI(o),s++;s<e.length&&(this._$AR(r&&r._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let r=Ie(t).nextSibling;Ie(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},L=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,r,s,o){this.type=1,this._$AH=l,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=o,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=l}_$AI(t,e=this,r,s){let o=this.strings,n=!1;if(o===void 0)t=O(this,t,e,0),n=!W(t)||t!==this._$AH&&t!==P,n&&(this._$AH=t);else{let d=t,a,u;for(t=o[0],a=0;a<o.length-1;a++)u=O(this,d[r+a],e,a),u===P&&(u=this._$AH[a]),n||(n=!W(u)||u!==this._$AH[a]),u===l?t=l:t!==l&&(t+=(u??"")+o[a+1]),this._$AH[a]=u}n&&!s&&this.j(t)}j(t){t===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},me=class extends L{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===l?void 0:t}},ge=class extends L{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==l)}},fe=class extends L{constructor(t,e,r,s,o){super(t,e,r,s,o),this.type=5}_$AI(t,e=this){if((t=O(this,t,e,0)??l)===P)return;let r=this._$AH,s=t===l&&r!==l||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,o=t!==l&&(r===l||s);s&&this.element.removeEventListener(this.name,this,r),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},_e=class{constructor(t,e,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){O(this,t)}};var it=F.litHtmlPolyfillSupport;it?.(B,K),(F.litHtmlVersions??(F.litHtmlVersions=[])).push("3.3.3");var je=(i,t,e)=>{let r=e?.renderBefore??t,s=r._$litPart$;if(s===void 0){let o=e?.renderBefore??null;r._$litPart$=s=new K(t.insertBefore(q(),o),o,void 0,e??{})}return s._$AI(i),s};var G=globalThis,f=class extends x{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var e;let t=super.createRenderRoot();return(e=this.renderOptions).renderBefore??(e.renderBefore=t.firstChild),t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=je(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return P}};f._$litElement$=!0,f.finalized=!0,G.litElementHydrateSupport?.({LitElement:f});var nt=G.litElementPolyfillSupport;nt?.({LitElement:f});(G.litElementVersions??(G.litElementVersions=[])).push("4.2.2");var at=["morning","evening","all_day"];function dt(i,t){let e=i.states[t];if(!e)return null;let r=e.attributes,s=Array.isArray(r.scheduled_days)?r.scheduled_days.filter(a=>typeof a=="string"):[],o=at.includes(r.time_of_day)?r.time_of_day:"all_day",n=typeof r.chore_name=="string"?r.chore_name:null,d=r.friendly_name??t;return{entityId:t,name:n??d,days:s,timeOfDay:o,scheduledToday:s.includes($e()),done:e.state==="on",lastDone:typeof r.last_done_date=="string"?r.last_done_date:null}}function be(i){let t=[];return i.scheduledToday||t.push("Not scheduled today"),t.push(`Scheduled: ${Ce(i.days)}`),i.done?t.push("Done today ✓"):i.lastDone?t.push(`Last done: ${i.lastDone}`):t.push("Not done yet"),t.join(`
`)}function ct(i){return Array.isArray(i)?i.some(t=>Array.isArray(t)&&t[0]===I):!1}function lt(i,t){if(!t)return;let e=Object.entries(i.entities??{}).find(([r,s])=>r.startsWith("person.")&&s.unique_id===t)?.[0];return e||Object.values(i.states).find(r=>r.entity_id.startsWith("person.")&&r.attributes.id===t)?.entity_id}function ht(i,t){let e=t.trim().toLocaleLowerCase(),s=Object.values(i.states).find(o=>{if(!o.entity_id.startsWith("person."))return!1;let n=o.attributes.friendly_name;return typeof n=="string"&&n.trim().toLocaleLowerCase()===e})?.attributes.entity_picture;return typeof s=="string"?s:void 0}function C(i,t){let e=Object.values(i.devices??{}).filter(o=>ct(o.identifiers)),r=new Map;for(let[o,n]of Object.entries(i.entities??{})){if(!o.startsWith("switch.")||!n.device_id||n.disabled_by||n.hidden_by)continue;let d=r.get(n.device_id)??[];d.push(o),r.set(n.device_id,d)}let s=e.map(o=>{let n=o.name_by_user||o.name||"Unknown person",d=o.identifiers?.find(y=>y[0]===I)?.[1]??o.id,a=[];for(let y of r.get(o.id)??[]){let z=dt(i,y);z&&a.push(z)}let u=a.filter(y=>y.scheduledToday),p=Object.entries(i.entities??{}).reduce((y,[z,Be])=>{if(!z.startsWith("binary_sensor.")||Be.device_id!==o.id)return y;let ne=i.states[z]?.attributes,ae=ne?.todo_entity,de=ne?.person_entity,xe=ne?.person_id;return{todoEntity:y.todoEntity??(typeof ae=="string"&&ae.startsWith("todo.")?ae:void 0),personEntityId:y.personEntityId??(typeof de=="string"&&de.startsWith("person.")?de:void 0),personAccountId:y.personAccountId??(typeof xe=="string"?xe:void 0)}},{}),h=p.todoEntity,m=Object.entries(i.entities??{}).find(([,y])=>y.device_id===o.id&&y.unique_id===`${d}:coins`)?.[0],g=m?i.states[m]:void 0,b=p.personAccountId??(typeof g?.attributes.person_id=="string"?g.attributes.person_id:void 0),re=g?Number(g.state):Number.NaN;return{deviceId:o.id,entryId:d,coinEntityId:m,coinAccountId:b,coinBalance:Number.isFinite(re)?re:void 0,personEntityId:p.personEntityId??lt(i,b),name:n,avatarUrl:ht(i,n),todoEntity:h,chores:a,todaysChores:u,doneCount:u.filter(y=>y.done).length}});if(t&&t.length>0){let o=t.map(n=>n.trim().toLowerCase());s=s.filter(n=>o.includes(n.name.toLowerCase()))}return s}var v={ocean:{label:"Ocean",accent:"#287c8e"},rose:{label:"Rose",accent:"#b54769"},sunshine:{label:"Sunshine",accent:"#a16a00"},violet:{label:"Violet",accent:"#7350a3"},forest:{label:"Forest",accent:"#397657"},sky:{label:"Sky",accent:"#366db1"}},Fe=[{value:"auto",label:"Automatic"},...Object.entries(v).map(([i,t])=>({value:i,label:t.label}))];function Y(i){return typeof i=="string"&&i in v}function Q(i){let t=Object.keys(v);return t[i%t.length]}function R(i,t={}){let e=new Map;return i.forEach((r,s)=>{let o=t[r.name];e.set(r.deviceId,Y(o)?o:Q(s))}),e}var pt="custom:routine-chores-card",ut="custom:routine-chores-ledger-card",mt="custom:routine-chores-shared-card",gt="custom:routine-chores-add-shared-card",ft=1e4;async function _t(){if(customElements.get("ha-form"))return;let i=customElements.get("hui-tile-card");try{await i?.getConfigElement?.()}catch{}await Promise.race([customElements.whenDefined("ha-form"),new Promise(t=>setTimeout(t,ft))])}async function S(i="routine"){await _t();let t=document.createElement("routine-chores-card-editor");return t.cardMode=i,t}var vt={title:"Title",layout:"Layout",hide_unscheduled:"Hide chores not scheduled today",persons:"Persons shown",page_size:"Transactions per page"},Z=class extends f{constructor(){super(...arguments);this.cardMode="routine";this._computeLabel=e=>{let r=this._personColorFields().find(({field:s})=>s===e.name);return r?`${r.personName} color palette`:vt[e.name]??e.name}}setConfig(e){this._config=e,this.requestUpdate()}_schema(){let e=[{name:"title",selector:{text:{}}}];return this.cardMode==="routine"?e.push({name:"layout",selector:{select:{options:[{value:"people",label:"People"},{value:"routine",label:"Routine dashboard"}]}}},{name:"hide_unscheduled",selector:{boolean:{}}}):this.cardMode==="ledger"&&e.push({name:"page_size",selector:{number:{min:1,max:100,step:1,mode:"box"}}}),this.cardMode!=="add-shared"&&e.push({name:"persons",selector:{select:{multiple:!0,options:this._personOptions()}}},...this._personColorFields().map(({field:r})=>({name:r,selector:{select:{options:Fe}}}))),e}_personColorFields(){return this._personOptions().map((e,r)=>({field:`person_color_${r}`,personName:e.value}))}_personOptions(){return this.hass?.devices?Object.values(this.hass.devices).filter(e=>(e.identifiers??[]).some(r=>Array.isArray(r)&&r[0]===I)).map(e=>{let r=e.name_by_user||e.name||e.id;return{value:r,label:r}}).sort((e,r)=>e.label.localeCompare(r.label)):[]}get _formValue(){let e=this._config,r=this.cardMode==="add-shared"?void 0:e,s={title:typeof e?.title=="string"?e.title:"",persons:Array.isArray(r?.persons)?r.persons:[]};if(this.cardMode==="routine"){let o=e;s.layout=o?.layout==="routine"?"routine":"people",s.hide_unscheduled=o?.hide_unscheduled===!0}else if(this.cardMode==="ledger"){let o=e;s.page_size=o?.page_size??20}if(this.cardMode!=="add-shared")for(let{field:o,personName:n}of this._personColorFields()){let d=r?.person_colors?.[n];s[o]=Y(d)?d:"auto"}return s}_valueChanged(e){e.stopPropagation();let s=e.detail?.value??{},o={type:this.cardMode==="routine"?pt:this.cardMode==="ledger"?ut:this.cardMode==="shared"?mt:gt};if(typeof s.title=="string"&&s.title.trim()!==""&&(o.title=s.title.trim()),this.cardMode==="routine"){let n=o;s.layout==="routine"&&(n.layout="routine"),s.hide_unscheduled===!0&&(n.hide_unscheduled=!0)}else this.cardMode==="ledger"&&typeof s.page_size=="number"&&s.page_size!==20&&(o.page_size=s.page_size);if(this.cardMode!=="add-shared"){let n=o,d=this._config;Array.isArray(s.persons)&&s.persons.length>0&&(n.persons=s.persons.map(String));let a=this._personColorFields(),u=new Set(a.map(({personName:h})=>h)),p={};for(let[h,m]of Object.entries(d?.person_colors??{}))!u.has(h)&&Y(m)&&(p[h]=m);for(let{field:h,personName:m}of a){let g=s[h];Y(g)&&(p[m]=g)}Object.keys(p).length>0&&(n.person_colors=p)}this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:o},bubbles:!0,composed:!0}))}render(){return this._config?c`
      <ha-form
        .hass=${this.hass}
        .data=${this._formValue}
        .schema=${this._schema()}
        .computeLabel=${this._computeLabel}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `:l}};Z.properties={hass:{attribute:!1},cardMode:{attribute:!1}},Z.styles=_`
    :host {
      display: block;
    }
  `;customElements.get("routine-chores-card-editor")||customElements.define("routine-chores-card-editor",Z);var J=class extends f{constructor(){super(...arguments);this.mode="chip"}_toggle(){let e=this.chore;if(!this.hass||!e||!e.scheduledToday)return;let r=e.done?"turn_off":"turn_on";this.hass.callService("switch",r,{entity_id:e.entityId})}render(){let e=this.chore;if(!e)return l;let r=[this.mode,e.done?"done":"",e.scheduledToday?"":"unscheduled"].filter(Boolean).join(" ");return c`
      <button
        class=${r}
        @click=${this._toggle}
        ?disabled=${!e.scheduledToday}
        aria-pressed=${e.done}
        aria-label=${`${e.name}: ${be(e)}`}
      >
        ${this.mode==="row"?c`<span class="check" aria-hidden="true">${e.done?"✓":l}</span>`:c`<span class="dot"></span>`}
        <span class="label">${e.name}</span>
      </button>
      <span class="tip" role="tooltip">${be(e)}</span>
    `}};J.properties={hass:{attribute:!1},chore:{attribute:!1},mode:{type:String}},J.styles=_`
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
  `;customElements.get("rc-chore-chip")||customElements.define("rc-chore-chip",J);var X=class extends f{constructor(){super(...arguments);this.hideUnscheduled=!1;this.colorScheme="ocean"}render(){let e=this.person;if(!e)return l;let r=this.hideUnscheduled?e.chores.filter(n=>n.scheduledToday):e.chores,s=v[this.colorScheme]??v.ocean,o=l;return e.todaysChores.length===0?o=c`<span class="progress">Nothing scheduled today</span>`:e.doneCount===e.todaysChores.length?o=c`<span class="progress complete">All done ✓</span>`:o=c`<span class="progress">${e.doneCount} of ${e.todaysChores.length} done</span>`,c`
      <div class="person" style=${`--person-accent: ${s.accent}`}>
        <header>
          <span class="name">${e.name}</span>
          ${o}
        </header>
        ${r.length>0?c`
              <div class="chips">
                ${r.map(n=>c`
                    <rc-chore-chip .hass=${this.hass} .chore=${n}></rc-chore-chip>
                  `)}
              </div>
            `:c`<div class="empty">No chores to show today</div>`}
      </div>
    `}};X.properties={hass:{attribute:!1},person:{attribute:!1},hideUnscheduled:{type:Boolean},colorScheme:{type:String}},X.styles=_`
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
  `;customElements.get("rc-person-widget")||customElements.define("rc-person-widget",X);var ee=class extends f{constructor(){super(...arguments);this.people=[];this.personColorSchemes=new Map;this.selectedPersonId="all"}_allSelected(){return this.selectedPersonId==="all"||!this.people.some(e=>e.deviceId===this.selectedPersonId)}_initials(e){return e.trim().split(/\s+/).slice(0,2).map(r=>r[0]??"").join("").toLocaleUpperCase()}_selectPerson(e){this.dispatchEvent(new CustomEvent("person-selected",{detail:{personId:e},bubbles:!0,composed:!0}))}render(){if(this.people.length===0)return l;let e=this._allSelected();return c`
      <div class="people" role="group" aria-label="Choose a person">
        <button
          class="person-choice ${e?"selected":""}"
          aria-pressed=${e}
          @click=${()=>this._selectPerson("all")}
        >
          <span class="avatar">All</span>
          <span class="person-name">All</span>
        </button>
        ${this.people.map(r=>{let s=this.people.findIndex(a=>a.deviceId===r.deviceId),o=this.personColorSchemes.get(r.deviceId)??Q(s<0?0:s),n=v[o]??v.ocean,d=this.selectedPersonId===r.deviceId;return c`
            <button
              class="person-choice ${d?"selected":""}"
              style=${`--person-accent: ${n.accent}`}
              aria-pressed=${d}
              @click=${()=>this._selectPerson(r.deviceId)}
            >
              <span class="avatar">
                ${r.avatarUrl?c`<img src=${r.avatarUrl} alt="" />`:this._initials(r.name)}
              </span>
              <span class="person-name">${r.name}</span>
            </button>
          `})}
      </div>
    `}};ee.properties={people:{attribute:!1},personColorSchemes:{attribute:!1},selectedPersonId:{attribute:!1}},ee.styles=_`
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
  `;customElements.get("rc-person-picker")||customElements.define("rc-person-picker",ee);var qe=[{key:"morning",label:"Morning",icon:"☀️"},{key:"evening",label:"Evening",icon:"🌙"},{key:"all_day",label:"All Day",icon:"✨"}],te=class extends f{constructor(){super(...arguments);this.people=[];this.personColorSchemes=new Map;this._selectedPersonId="all";this._activeGroup=null;this._todoItems=new Map;this._todoRewards=new Map;this._todoLoading=new Set;this._todoErrors=new Map;this._todoVersions=new Map;this._todoPendingActions=new Set;this._todoQueuedRefresh=new Set}_dateLabel(){return new Intl.DateTimeFormat(void 0,{month:"short",day:"numeric"}).format(new Date)}_allSelected(){return this._selectedPersonId==="all"||!this.people.some(e=>e.deviceId===this._selectedPersonId)}_selectedPeople(){if(this._allSelected())return this.people;let e=this.people.find(r=>r.deviceId===this._selectedPersonId);return e?[e]:this.people}_todayChores(){let e=this._allSelected();return this._selectedPeople().flatMap(r=>r.todaysChores.map(s=>({person:r,chore:{...s,name:e?`${r.name}: ${s.name}`:s.name}})))}_selectPerson(e){this._selectedPersonId=e}_personPalette(e){let r=this.people.findIndex(o=>o.deviceId===e.deviceId),s=this.personColorSchemes.get(e.deviceId)??Q(r<0?0:r);return v[s]??v.ocean}_handlePersonSelected(e){this._selectPerson(e.detail.personId)}_toggleGroup(e){this._activeGroup=this._activeGroup===e?null:e}connectedCallback(){super.connectedCallback(),this._todoTimer=window.setInterval(()=>{for(let e of this.people)e.todoEntity&&this._loadTodoItems(e.todoEntity)},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._todoTimer!==void 0&&(clearInterval(this._todoTimer),this._todoTimer=void 0)}updated(e){(e.has("hass")||e.has("people"))&&this._refreshTodoLists()}_refreshTodoLists(){let e=this.hass;if(!e)return;let r=new Set(this.people.map(s=>s.todoEntity).filter(s=>!!s));for(let s of r){let o=e.states[s],n=typeof o?.last_updated=="string"?o.last_updated:o?.state??"missing";this._todoVersions.get(s)!==n&&(this._todoVersions.set(s,n),this._loadTodoItems(s))}}async _loadTodoItems(e,r=!1){let s=this.hass;if(!s)return;if(this._todoLoading.has(e)){r&&(this._todoQueuedRefresh=new Set(this._todoQueuedRefresh).add(e));return}this._todoLoading=new Set(this._todoLoading).add(e);let o=new Map(this._todoErrors);o.delete(e),this._todoErrors=o;try{let n=s.callWS({type:"routine_chores/todo_rewards",entity_id:e}).catch(()=>{}),[d,a]=await Promise.all([s.callService("todo","get_items",{entity_id:e,status:["needs_action","completed"]},void 0,!1,!0),n]),p=d.response?.[e]?.items,h=Array.isArray(p)?p.filter(m=>typeof m=="object"&&m!==null&&typeof m.uid=="string"&&typeof m.summary=="string"&&(m.status==="needs_action"||m.status==="completed")):[];if(this._todoItems=new Map(this._todoItems).set(e,h),a){let m=Object.fromEntries(Object.entries(a.rewards??{}).filter(([,g])=>typeof g=="number"&&Number.isInteger(g)&&g>0));this._todoRewards=new Map(this._todoRewards).set(e,m)}}catch(n){let d=n instanceof Error?n.message:"Unable to load this TODO list.";this._todoErrors=new Map(this._todoErrors).set(e,d)}finally{let n=new Set(this._todoLoading);if(n.delete(e),this._todoLoading=n,this._todoQueuedRefresh.has(e)){let d=new Set(this._todoQueuedRefresh);d.delete(e),this._todoQueuedRefresh=d,this._loadTodoItems(e)}}}async _toggleTodo(e,r){let s=this.hass,o=`${e}:${r.uid}`;if(!(!s||this._todoPendingActions.has(o))){this._todoPendingActions=new Set(this._todoPendingActions).add(o);try{await s.callService("todo","update_item",{entity_id:e,item:r.uid,status:r.status==="completed"?"needs_action":"completed"}),await this._loadTodoItems(e,!0)}catch(n){let d=n instanceof Error?n.message:"Unable to update this TODO item.";this._todoErrors=new Map(this._todoErrors).set(e,d)}finally{let n=new Set(this._todoPendingActions);n.delete(o),this._todoPendingActions=n}}}_todoRows(){let e=this._allSelected();return this._selectedPeople().flatMap(r=>r.todoEntity?(this._todoItems.get(r.todoEntity)??[]).map(s=>({person:r,entityId:r.todoEntity,item:s,label:e?`${r.name}: ${s.summary}`:s.summary})):[])}_todoMessage(){let e=this._selectedPeople().map(r=>r.todoEntity).filter(r=>!!r);if(e.length===0)return"No TODO list linked";for(let r of e){let s=this._todoErrors.get(r);if(s)return`TODO list error: ${s}`}return e.some(r=>this._todoLoading.has(r))?"Loading TODO items…":"No TODO items"}render(){let e=this.people,r=this._allSelected(),s=this._todayChores(),o=this._todoRows(),n=s.filter(({chore:a})=>a.done).length,d=s.length>0?n/s.length*100:0;return c`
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
              aria-valuemax=${s.length}
              aria-valuenow=${n}
            >
              <div class="progress-fill" style=${`width: ${d}%`}></div>
              <span class="progress-label">${n}/${s.length}</span>
            </div>
            <span class="progress-text">${n} of ${s.length}</span>
          </div>
        </div>

        <div class="groups">
          <nav class="group-nav" aria-label="Filter routine sections">
            ${qe.map(a=>c`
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

          ${qe.filter(a=>this._activeGroup===null||this._activeGroup===a.key).map(a=>{let u=s.filter(({chore:p})=>p.timeOfDay===a.key);return c`
              <section class="group" data-category=${a.key}>
                <h2>
                  <span class="icon" aria-hidden="true">${a.icon}</span>
                  ${a.label}
                </h2>
                ${u.length>0?c`
                      <div class="chores">
                        ${u.map(({chore:p,person:h})=>c`
                            <rc-chore-chip
                              .hass=${this.hass}
                              .chore=${p}
                              style=${`--person-accent: ${this._personPalette(h).accent}`}
                              mode="row"
                            ></rc-chore-chip>
                          `)}
                      </div>
                    `:c`<div class="empty">No ${a.label.toLocaleLowerCase()} chores today</div>`}
              </section>
            `})}

          ${this._activeGroup===null||this._activeGroup==="todo"?c`
                <section class="group" data-category="todo">
                  <h2><span class="icon" aria-hidden="true">☑️</span>TODO</h2>
                  ${o.length>0?c`
                        <div class="chores">
                          ${o.map(({person:a,entityId:u,item:p,label:h})=>{let m=p.status==="completed",g=this._todoRewards.get(u)?.[p.uid],b=`${u}:${p.uid}`,re=g?`: ${g} coins`:"";return c`
                              <button
                                class="todo-row ${m?"done":""}"
                                style=${`--person-accent: ${this._personPalette(a).accent}`}
                                aria-pressed=${m}
                                aria-label=${`${h}${re}: ${m?"completed":"not completed"}`}
                                ?disabled=${this._todoPendingActions.has(b)}
                                @click=${()=>this._toggleTodo(u,p)}
                              >
                                <span class="todo-check" aria-hidden="true">${m?"✓":l}</span>
                                <span class="todo-label">${h}</span>
                                ${g?c`<span class="todo-reward" title="Coin reward">🪙 ${g}</span>`:l}
                              </button>
                            `})}
                        </div>
                        ${[...new Set(this._selectedPeople().map(a=>a.todoEntity).filter(a=>!!a))].filter(a=>this._todoErrors.has(a)).map(a=>c`
                              <div class="todo-error" role="status">
                                TODO list error: ${this._todoErrors.get(a)}
                              </div>
                            `)}
                      `:c`<div class="empty">${this._todoMessage()}</div>`}
                </section>
              `:l}
        </div>
      </div>
    `}};te.properties={hass:{attribute:!1},people:{attribute:!1},personColorSchemes:{attribute:!1},_selectedPersonId:{state:!0},_activeGroup:{state:!0},_todoItems:{state:!0},_todoRewards:{state:!0},_todoLoading:{state:!0},_todoErrors:{state:!0}},te.styles=_`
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
  `;customElements.get("rc-routine-dashboard")||customElements.define("rc-routine-dashboard",te);var T=class extends f{constructor(){super(...arguments);this._lastDay=""}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e}static async getConfigElement(){return S()}static getStubConfig(){return{}}getCardSize(){let e=this.hass?C(this.hass,this.config?.persons):[];if(this.config?.layout==="routine"){let r=e.reduce((s,o)=>s+o.todaysChores.length,0);return Math.max(8,6+r*1.5)}return Math.max(3,2+e.length*2)}connectedCallback(){super.connectedCallback(),this._lastDay=this._currentDay(),this._dayTimer=window.setInterval(()=>{let e=this._currentDay();e!==this._lastDay&&(this._lastDay=e,this.requestUpdate())},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._dayTimer!==void 0&&(clearInterval(this._dayTimer),this._dayTimer=void 0)}_currentDay(){return new Date().toDateString()}render(){if(!this.hass||!this.config)return l;let e=C(this.hass),r=this.config.persons?.map(n=>n.trim().toLowerCase()),s=r?.length?e.filter(n=>r.includes(n.name.toLowerCase())):e,o=R(e,this.config?.person_colors);return s.length===0?c`
        <ha-card>
          <div class="warning">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `:c`
      <ha-card>
        ${this.config.title?c`<div class="card-header">${this.config.title}</div>`:l}
        ${this.config.layout==="routine"?c`
              <rc-routine-dashboard
                .hass=${this.hass}
                .people=${s}
                .personColorSchemes=${o}
              ></rc-routine-dashboard>
            `:s.map(n=>{let d=o.get(n.deviceId)??"ocean";return c`
                <rc-person-widget
                  .hass=${this.hass}
                  .person=${n}
                  .hideUnscheduled=${this.config?.hide_unscheduled===!0}
                  .colorScheme=${d}
                ></rc-person-widget>
              `})}
      </ha-card>
    `}};T.properties={hass:{attribute:!1},config:{attribute:!1}},T.styles=_`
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
  `;customElements.get("routine-chores-card")||customElements.define("routine-chores-card",T);var We=20,yt=100,M=class extends f{constructor(){super(...arguments);this._selectedPersonId="all";this._transactions=[];this._accounts=[];this._total=0;this._loading=!1;this._error="";this._requestId=0;this._balanceSignature=""}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e}static async getConfigElement(){return S("ledger")}static getStubConfig(){return{}}getCardSize(){return Math.max(5,Math.ceil(this._transactions.length/2)+4)}connectedCallback(){super.connectedCallback(),this._refreshTimer=window.setInterval(()=>{this._loadTransactions(!1)},3e4)}disconnectedCallback(){super.disconnectedCallback(),this._refreshTimer!==void 0&&(window.clearInterval(this._refreshTimer),this._refreshTimer=void 0)}updated(e){if(!this.hass||!e.has("hass")&&!e.has("config"))return;let r=this._currentBalanceSignature();(e.has("config")||r!==this._balanceSignature)&&(this._balanceSignature=r,this._loadTransactions(!1))}_allRoutinePeople(){return this.hass?C(this.hass):[]}_allPeople(){let e=this._allRoutinePeople(),r=this.config?.persons?.map(s=>s.trim().toLowerCase());return r?.length?e.filter(s=>r.includes(s.name.toLowerCase())):e}_selectedPeople(){let e=this._allPeople();if(this._selectedPersonId==="all"||!e.some(s=>s.deviceId===this._selectedPersonId))return e;let r=e.find(s=>s.deviceId===this._selectedPersonId);return r?[r]:e}_currentBalanceSignature(){return this._allPeople().map(e=>{let r=e.coinEntityId?this.hass?.states[e.coinEntityId]:void 0;return`${e.entryId}:${r?.last_updated??r?.state??"missing"}`}).join("|")}_pageSize(){let e=this.config?.page_size??We;return Number.isFinite(e)?Math.max(1,Math.min(yt,Math.floor(e))):We}async _loadTransactions(e){if(!this.hass)return;let r=++this._requestId,s=e?this._transactions.length:0,o=this._selectedPeople(),n=this._selectedPersonId!=="all"&&o.length===1?o[0].entryId:void 0,d=this._selectedPersonId!=="all"&&o.length===1?o[0].coinAccountId:void 0;this._loading=!0,this._error="";try{let a=await this.hass.callWS({type:"routine_chores/coin_transactions",...n?{entry_id:n}:{},...d?{account_id:d}:{},offset:s,limit:this._pageSize()});if(r!==this._requestId)return;this._transactions=e?[...this._transactions,...a.transactions]:a.transactions,this._accounts=a.accounts??[],this._total=a.total}catch(a){if(r!==this._requestId)return;this._error=a instanceof Error?a.message:"Unable to load coin history"}finally{r===this._requestId&&(this._loading=!1)}}_handlePersonSelected(e){this._selectedPersonId!==e.detail.personId&&(this._selectedPersonId=e.detail.personId,this._transactions=[],this._total=0,this._loadTransactions(!1))}_personPaletteMap(){return R(this._allRoutinePeople(),this.config?.person_colors)}_paletteFor(e){let s=this._personPaletteMap().get(e.deviceId)??"ocean";return v[s].accent}_timestamp(e){let r=new Date(e);return Number.isNaN(r.getTime())?e:new Intl.DateTimeFormat(void 0,{dateStyle:"medium",timeStyle:"short"}).format(r)}render(){if(!this.hass||!this.config)return l;let e=this._allPeople(),r=this._selectedPeople(),s=this._selectedPersonId==="all"||r.length!==1;if(e.length===0)return c`
        <ha-card>
          <div class="status">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `;let o=this._personPaletteMap(),n=new Map;for(let d of e){let a=this._accounts.find(u=>u.entry_id===d.entryId);a&&n.set(a.account_id,d)}return c`
      <ha-card>
        ${this.config.title?c`<div class="header">${this.config.title}</div>`:l}
        <div class="body">
          <rc-person-picker
            .people=${e}
            .personColorSchemes=${o}
            .selectedPersonId=${this._selectedPersonId}
            @person-selected=${this._handlePersonSelected}
          ></rc-person-picker>

          <div class="balances">
            ${r.map(d=>c`
                <div
                  class="balance"
                  style=${`--person-accent: ${this._paletteFor(d)}`}
                >
                  <div class="balance-name">${d.name}</div>
                  <div class="balance-value">
                    ${this._balanceFor(d)} coins
                  </div>
                </div>
              `)}
          </div>

          <h2 class="section-title">Transactions</h2>
          ${this._error?c`<div class="status error">${this._error}</div>`:l}
          ${this._transactions.length===0&&!this._loading?c`<div class="empty">No coin transactions yet.</div>`:c`
                <div class="transactions">
                  ${this._transactions.map(d=>{let a=n.get(d.account_id),u=a?this._paletteFor(a):"#70b9ba",p=d.amount>0?`+${d.amount}`:String(d.amount);return c`
                      <article
                        class="transaction"
                        style=${`--person-accent: ${u}`}
                      >
                        <div
                          class="amount ${d.amount>0?"positive":"negative"}"
                        >
                          ${p}
                        </div>
                        <div class="details">
                          ${s?c`<div class="person">
                                ${a?.name??d.person_name??"Former person"}
                              </div>`:l}
                          <div class="reason">${d.reason}</div>
                          <div class="timestamp">
                            ${this._timestamp(d.timestamp)}
                          </div>
                        </div>
                        <div class="balance-after">
                          ${d.balance_after} coins
                        </div>
                      </article>
                    `})}
                </div>
              `}
          ${this._loading?c`<div class="status">Loading coin history…</div>`:l}
          ${this._transactions.length<this._total?c`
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
    `}_balanceFor(e){return this._accounts.find(r=>r.entry_id===e.entryId)?.balance??e.coinBalance??0}};M.properties={hass:{attribute:!1},config:{attribute:!1},_selectedPersonId:{state:!0},_transactions:{state:!0},_accounts:{state:!0},_total:{state:!0},_loading:{state:!0},_error:{state:!0}},M.styles=_`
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
  `;customElements.get("routine-chores-ledger-card")||customElements.define("routine-chores-ledger-card",M);var D=class extends f{constructor(){super(...arguments);this._selectedPersonId="all";this._items=[];this._rewards={};this._loading=!1;this._error="";this._pendingClaims=new Set;this._requestId=0;this._sharedStateSignature=""}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e}static async getConfigElement(){return S("shared")}static getStubConfig(){return{}}getCardSize(){return Math.max(5,Math.ceil(this._items.length/2)+4)}connectedCallback(){super.connectedCallback(),this._refreshTimer=window.setInterval(()=>{this._loadSharedChores()},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._refreshTimer!==void 0&&(window.clearInterval(this._refreshTimer),this._refreshTimer=void 0)}updated(e){if(!this.hass||!this.config||!e.has("hass")&&!e.has("config"))return;let r=this._currentSharedStateSignature();(e.has("config")||r!==this._sharedStateSignature)&&(this._sharedStateSignature=r,this._loadSharedChores())}_allRoutinePeople(){return this.hass?C(this.hass):[]}_people(){return this.hass?C(this.hass,this.config?.persons):[]}_selectedPerson(){if(this._selectedPersonId!=="all")return this._people().find(e=>e.deviceId===this._selectedPersonId)}_currentSharedStateSignature(){let e=this._sharedTodoEntity?this.hass?.states[this._sharedTodoEntity]:void 0;return`${this._sharedTodoEntity??"unresolved"}:${e?.last_updated??e?.state??"missing"}`}async _loadSharedChores(){let e=this.hass;if(!e||!this.config)return;let r=++this._requestId;this._loading=!0,this._error="";try{let s=await e.callWS({type:"routine_chores/shared_todo"});if(r!==this._requestId)return;let o=typeof s.entity_id=="string"&&s.entity_id?s.entity_id:null;if(o!==this._sharedTodoEntity&&(this._items=[],this._rewards={}),this._sharedTodoEntity=o,!o){this._items=[],this._rewards={},this._sharedStateSignature=this._currentSharedStateSignature();return}let n=e.callWS({type:"routine_chores/todo_rewards",entity_id:o}).catch(()=>{}),[d,a]=await Promise.all([e.callService("todo","get_items",{entity_id:o,status:["needs_action"]},void 0,!1,!0),n]);if(r!==this._requestId)return;let p=d.response?.[o]?.items;this._items=Array.isArray(p)?p.filter(h=>typeof h=="object"&&h!==null&&typeof h.uid=="string"&&typeof h.summary=="string"&&h.status==="needs_action"):[],this._rewards=Object.fromEntries(Object.entries(a?.rewards??{}).filter(([,h])=>typeof h=="number"&&Number.isInteger(h)&&h>0)),this._sharedStateSignature=this._currentSharedStateSignature()}catch(s){if(r!==this._requestId)return;this._error=s instanceof Error?s.message:"Unable to load shared chores."}finally{r===this._requestId&&(this._loading=!1)}}_handlePersonSelected(e){this._selectedPersonId=e.detail.personId,this._error=""}_personPaletteMap(){return R(this._allRoutinePeople(),this.config?.person_colors)}_paletteFor(e){if(!e)return v.ocean.accent;let r=this._personPaletteMap().get(e.deviceId)??"ocean";return v[r].accent}_claimPrompt(e){return e?e.todoEntity?e.personEntityId?"":`Unable to find ${e.name}'s Home Assistant person entity.`:`Link a TODO list for ${e.name} to claim shared chores.`:"Select a person to claim a shared chore."}async _claim(e){let r=this.hass,s=this._selectedPerson();if(!(!r||!s?.todoEntity||!s.personEntityId||this._pendingClaims.has(e.uid))){this._pendingClaims=new Set(this._pendingClaims).add(e.uid),this._error="";try{await r.callService("routine_chores","claim_shared_todo",{person:s.personEntityId,item_uid:e.uid}),this._items=this._items.filter(o=>o.uid!==e.uid),await this._loadSharedChores()}catch(o){this._error=o instanceof Error?o.message:"Unable to claim this shared chore."}finally{let o=new Set(this._pendingClaims);o.delete(e.uid),this._pendingClaims=o}}}render(){if(!this.hass||!this.config)return l;let e=this.config.title||"Shared Chores",r=this._people();if(r.length===0)return c`
        <ha-card>
          <div class="header">${e}</div>
          <div class="status">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `;let s=this._selectedPerson(),o=this._claimPrompt(s),n=this._paletteFor(s);return c`
      <ha-card>
        <div class="header">${e}</div>
        <div class="body">
          <rc-person-picker
            .people=${r}
            .personColorSchemes=${this._personPaletteMap()}
            .selectedPersonId=${this._selectedPersonId}
            @person-selected=${this._handlePersonSelected}
          ></rc-person-picker>

          ${this._items.length>0&&o?c`<div class="hint">${o}</div>`:l}
          ${this._error?c`<div class="status error" role="alert">${this._error}</div>`:l}
          ${this._items.length>0?c`
                <div class="chores" style=${`--person-accent: ${n}`}>
                  ${this._items.map(d=>{let a=this._pendingClaims.has(d.uid),u=!!o||a,p=this._rewards[d.uid];return c`
                      <article class="chore">
                        <div class="details">
                          <span class="summary">${d.summary}</span>
                          ${p?c`
                                <span class="reward" aria-label=${`${p} coins`}>
                                  🪙 ${p}
                                </span>
                              `:l}
                        </div>
                        <button
                          class="claim"
                          ?disabled=${u}
                          title=${o||`Claim for ${s?.name}`}
                          @click=${()=>{this._claim(d)}}
                        >
                          ${a?"Claiming…":"Claim"}
                        </button>
                      </article>
                    `})}
                </div>
              `:l}
          ${this._loading?c`<div class="status">Loading shared chores…</div>`:this._sharedTodoEntity===null&&!this._error?c`<div class="empty">No shared TODO list is configured.</div>`:this._items.length===0&&!this._error?c`<div class="empty">No shared chores right now.</div>`:l}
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
  `;customElements.get("routine-chores-shared-card")||customElements.define("routine-chores-shared-card",D);var N=class extends f{constructor(){super(...arguments);this._item="";this._coins="0";this._loadingList=!1;this._listError="";this._submitting=!1;this._error="";this._success="";this._discoveryAttempted=!1;this._requestId=0}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e,this._discoveryAttempted=!1,this._sharedTodoEntity=void 0,this._listError=""}static async getConfigElement(){return S("add-shared")}static getStubConfig(){return{}}getCardSize(){return 4}connectedCallback(){super.connectedCallback(),this._discoveryAttempted=!1,this.hass&&this.config&&this._loadSharedList()}disconnectedCallback(){super.disconnectedCallback(),this._requestId+=1,this._discoveryAttempted=!1,this._loadingList=!1}updated(e){!this.hass||!this.config||!e.has("hass")&&!e.has("config")||!this._discoveryAttempted&&!this._loadingList&&this._loadSharedList()}async _loadSharedList(){let e=this.hass;if(!e||!this.config||this._loadingList)return;let r=++this._requestId;this._discoveryAttempted=!0,this._loadingList=!0,this._listError="";try{let s=await e.callWS({type:"routine_chores/shared_todo"});if(r!==this._requestId)return;this._sharedTodoEntity=typeof s.entity_id=="string"&&s.entity_id?s.entity_id:null}catch(s){if(r!==this._requestId)return;this._sharedTodoEntity=void 0,this._listError=s instanceof Error?s.message:"Unable to find the shared TODO list."}finally{r===this._requestId&&(this._loadingList=!1)}}_retryDiscovery(){this._listError="",this._loadSharedList()}_listName(){let e=this._sharedTodoEntity,r=e?this.hass?.states[e]?.attributes.friendly_name:void 0;return typeof r=="string"&&r.trim()?r:"Shared Chores"}_clearFeedback(){this._error="",this._success=""}_handleItemInput(e){this._item=e.currentTarget.value,this._clearFeedback()}_handleCoinsInput(e){this._coins=e.currentTarget.value,this._clearFeedback()}async _focusItem(){await this.updateComplete,this.renderRoot.querySelector("#shared-chore-item")?.focus()}async _submit(e){e.preventDefault();let r=this.hass;if(!r||this._submitting||!this._sharedTodoEntity)return;let s=this._item.trim(),o=this._coins.trim()===""?0:Number(this._coins);if(!s){this._error="Enter a chore name.",this._success="";return}if(!Number.isInteger(o)||o<0){this._error="Coins must be a whole number of 0 or greater.",this._success="";return}this._submitting=!0,this._clearFeedback();try{await r.callService("routine_chores","create_shared_todo",{item:s,coins:o}),this._item="",this._coins="0",this._success=`Added “${s}” to ${this._listName()}.`}catch(n){this._error=n instanceof Error?n.message:"Unable to add this shared chore."}finally{this._submitting=!1}this._success&&this._focusItem()}render(){if(!this.hass||!this.config)return l;let e=this.config.title||"Add Shared Chore";return c`
      <ha-card>
        <div class="header">${e}</div>
        <div class="body">
          ${this._loadingList||this._sharedTodoEntity===void 0&&!this._listError?c`<p class="status" role="status">Finding shared TODO list…</p>`:this._listError?c`
                  <p class="status error" role="alert">${this._listError}</p>
                  <button class="retry" @click=${this._retryDiscovery}>Try again</button>
                `:this._sharedTodoEntity===null?c`
                    <p class="status" role="status">
                      No shared TODO list is configured. Add a Shared chores entry in
                      Settings → Devices &amp; Services → Routine Chores.
                    </p>
                  `:c`
                    <form @submit=${this._submit}>
                      <fieldset ?disabled=${this._submitting}>
                        <div class="destination">
                          <span class="destination-label">Shared TODO list</span>
                          <span class="destination-name">${this._listName()}</span>
                        </div>
                        <div class="field">
                          <label for="shared-chore-item">Chore name</label>
                          <input
                            id="shared-chore-item"
                            name="item"
                            type="text"
                            autocomplete="off"
                            placeholder="What needs doing?"
                            required
                            .value=${this._item}
                            @input=${this._handleItemInput}
                          />
                        </div>
                        <div class="field">
                          <label for="shared-chore-coins">Coins (optional)</label>
                          <input
                            id="shared-chore-coins"
                            name="coins"
                            type="number"
                            inputmode="numeric"
                            min="0"
                            step="1"
                            .value=${this._coins}
                            @input=${this._handleCoinsInput}
                          />
                        </div>
                        <button class="submit" type="submit" ?disabled=${this._submitting}>
                          ${this._submitting?"Adding…":"Add chore"}
                        </button>
                      </fieldset>
                    </form>
                    ${this._error?c`<p class="status error" role="alert">${this._error}</p>`:l}
                    ${this._success?c`<p class="status success" role="status">${this._success}</p>`:l}
                  `}
        </div>
      </ha-card>
    `}};N.properties={hass:{attribute:!1},config:{attribute:!1},_item:{state:!0},_coins:{state:!0},_sharedTodoEntity:{state:!0},_loadingList:{state:!0},_listError:{state:!0},_submitting:{state:!0},_error:{state:!0},_success:{state:!0}},N.styles=_`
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
    form,
    fieldset {
      display: grid;
      gap: 16px;
    }
    fieldset {
      min-width: 0;
      margin: 0;
      padding: 0;
      border: 0;
    }
    .destination {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 14px;
      background: color-mix(
        in srgb,
        var(--routine-accent) 15%,
        var(--card-background-color, white)
      );
    }
    .destination-label {
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .destination-name {
      overflow-wrap: anywhere;
      text-align: end;
      font-weight: 600;
    }
    .field {
      display: grid;
      gap: 6px;
    }
    .field label {
      font-size: 0.92em;
      font-weight: 600;
    }
    input {
      box-sizing: border-box;
      width: 100%;
      min-height: 48px;
      padding: 10px 12px;
      border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.2));
      border-radius: 12px;
      outline: none;
      background: var(--card-background-color, white);
      color: var(--primary-text-color);
      font: inherit;
    }
    input:focus {
      border-color: var(--routine-accent);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--routine-accent) 30%, transparent);
    }
    input:disabled {
      opacity: 0.65;
    }
    .submit {
      min-height: 46px;
      padding: 10px 18px;
      border: 0;
      border-radius: 23px;
      background: var(--primary-color, var(--routine-accent));
      color: var(--text-primary-color, white);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    .submit:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .status {
      margin: 0;
      padding: 10px 4px 0;
      color: var(--secondary-text-color);
      font-size: 0.92em;
    }
    .status.error {
      color: var(--error-color, #b3261e);
    }
    .status.success {
      color: var(--success-color, #2e7d32);
    }
    .retry {
      min-height: 40px;
      padding: 8px 16px;
      border: 1px solid var(--routine-accent);
      border-radius: 20px;
      background: var(--card-background-color, white);
      color: var(--primary-text-color);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
    @media (max-width: 420px) {
      .body {
        padding: 14px 12px 18px;
      }
      .destination {
        align-items: flex-start;
        flex-direction: column;
        gap: 4px;
      }
      .destination-name {
        text-align: start;
      }
    }
  `;customElements.get("routine-chores-add-shared-card")||customElements.define("routine-chores-add-shared-card",N);var H=window;H.customCards=H.customCards||[];H.customCards.push({type:"routine-chores-card",name:"Routine Chores",description:"Daily chore widgets or a touch-friendly, time-of-day routine dashboard.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});H.customCards.push({type:"routine-chores-ledger-card",name:"Routine Chores Coin Ledger",description:"Per-person coin balances and paginated transaction history.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});H.customCards.push({type:"routine-chores-shared-card",name:"Routine Chores Shared Chores",description:"Claim shared TODO chores for a person and their linked TODO list.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});H.customCards.push({type:"routine-chores-add-shared-card",name:"Routine Chores Add Shared Chore",description:"Create a shared TODO chore with an optional coin reward.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});console.info("%c ROUTINE-CHORES-CARD %c 0.6.1 ","color: white; background: #4caf50; font-weight: 700;","color: #4caf50; background: white; font-weight: 700;");customElements.get("routine-chores-card")||customElements.define("routine-chores-card",T);export{I as DOMAIN,N as RoutineChoresAddSharedCard,T as RoutineChoresCard,M as RoutineChoresLedgerCard,D as RoutineChoresSharedCard};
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
