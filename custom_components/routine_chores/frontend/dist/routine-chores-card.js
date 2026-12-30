var T="routine_chores",_e=["mon","tue","wed","thu","fri","sat","sun"],je={mon:"Mon",tue:"Tue",wed:"Wed",thu:"Thu",fri:"Fri",sat:"Sat",sun:"Sun"};function ve(i=new Date){return _e[(i.getDay()+6)%7]}function ye(i){let t=i.filter(e=>_e.includes(e));return t.length===0?"Not scheduled":t.length===7?"Every day":t.length===2&&t.includes("sat")&&t.includes("sun")?"Weekends":t.length===5&&!t.includes("sat")&&!t.includes("sun")?"Weekdays":t.map(e=>je[e]).join(", ")}var te=globalThis,re=te.ShadowRoot&&(te.ShadyCSS===void 0||te.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ie=Symbol(),be=new WeakMap,H=class{constructor(t,e,r){if(this._$cssResult$=!0,r!==ie)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(re&&t===void 0){let r=e!==void 0&&e.length===1;r&&(t=be.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&be.set(e,t))}return t}toString(){return this.cssText}},we=i=>new H(typeof i=="string"?i:i+"",void 0,ie),_=(i,...t)=>{let e=i.length===1?i[0]:t.reduce((r,o,s)=>r+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(o)+i[s+1],i[0]);return new H(e,i,ie)},xe=(i,t)=>{if(re)i.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let r=document.createElement("style"),o=te.litNonce;o!==void 0&&r.setAttribute("nonce",o),r.textContent=e.cssText,i.appendChild(r)}},ne=re?i=>i:i=>i instanceof CSSStyleSheet?(t=>{let e="";for(let r of t.cssRules)e+=r.cssText;return we(e)})(i):i;var{is:Fe,defineProperty:We,getOwnPropertyDescriptor:qe,getOwnPropertyNames:Be,getOwnPropertySymbols:Ke,getPrototypeOf:Ge}=Object,x=globalThis,$e=x.trustedTypes,Ye=$e?$e.emptyScript:"",Qe=x.reactiveElementPolyfillSupport,U=(i,t)=>i,ae={toAttribute(i,t){switch(t){case Boolean:i=i?Ye:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,t){let e=i;switch(t){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},Se=(i,t)=>!Fe(i,t),Ce={attribute:!0,type:String,converter:ae,reflect:!1,useDefault:!1,hasChanged:Se};Symbol.metadata??(Symbol.metadata=Symbol("metadata")),x.litPropertyMetadata??(x.litPropertyMetadata=new WeakMap);var w=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??(this.l=[])).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Ce){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let r=Symbol(),o=this.getPropertyDescriptor(t,r,e);o!==void 0&&We(this.prototype,t,o)}}static getPropertyDescriptor(t,e,r){let{get:o,set:s}=qe(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:o,set(n){let c=o?.call(this);s?.call(this,n),this.requestUpdate(t,c,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Ce}static _$Ei(){if(this.hasOwnProperty(U("elementProperties")))return;let t=Ge(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(U("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(U("properties"))){let e=this.properties,r=[...Be(e),...Ke(e)];for(let o of r)this.createProperty(o,e[o])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[r,o]of e)this.elementProperties.set(r,o)}this._$Eh=new Map;for(let[e,r]of this.elementProperties){let o=this._$Eu(e,r);o!==void 0&&this._$Eh.set(o,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let o of r)e.unshift(ne(o))}else t!==void 0&&e.push(ne(t));return e}static _$Eu(t,e){let r=e.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??(this._$EO=new Set)).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let r of e.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return xe(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,r){this._$AK(t,r)}_$ET(t,e){let r=this.constructor.elementProperties.get(t),o=this.constructor._$Eu(t,r);if(o!==void 0&&r.reflect===!0){let s=(r.converter?.toAttribute!==void 0?r.converter:ae).toAttribute(e,r.type);this._$Em=t,s==null?this.removeAttribute(o):this.setAttribute(o,s),this._$Em=null}}_$AK(t,e){let r=this.constructor,o=r._$Eh.get(t);if(o!==void 0&&this._$Em!==o){let s=r.getPropertyOptions(o),n=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:ae;this._$Em=o;let c=n.fromAttribute(e,s.type);this[o]=c??this._$Ej?.get(o)??c,this._$Em=null}}requestUpdate(t,e,r,o=!1,s){if(t!==void 0){let n=this.constructor;if(o===!1&&(s=this[t]),r??(r=n.getPropertyOptions(t)),!((r.hasChanged??Se)(s,e)||r.useDefault&&r.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,r))))return;this.C(t,e,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:r,reflect:o,wrapped:s},n){r&&!(this._$Ej??(this._$Ej=new Map)).has(t)&&(this._$Ej.set(t,n??e??this[t]),s!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(e=void 0),this._$AL.set(t,e)),o===!0&&this._$Em!==t&&(this._$Eq??(this._$Eq=new Set)).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??(this.renderRoot=this.createRenderRoot()),this._$Ep){for(let[o,s]of this._$Ep)this[o]=s;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[o,s]of r){let{wrapped:n}=s,c=this[o];n!==!0||this._$AL.has(o)||c===void 0||this.C(o,void 0,s,c)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(e)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&(this._$Eq=this._$Eq.forEach(e=>this._$ET(e,this[e]))),this._$EM()}updated(t){}firstUpdated(t){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[U("elementProperties")]=new Map,w[U("finalized")]=new Map,Qe?.({ReactiveElement:w}),(x.reactiveElementVersions??(x.reactiveElementVersions=[])).push("2.1.2");var V=globalThis,Ee=i=>i,oe=V.trustedTypes,Ae=oe?oe.createPolicy("lit-html",{createHTML:i=>i}):void 0,Re="$lit$",$=`lit$${Math.random().toFixed(9).slice(2)}$`,Me="?"+$,Ze=`<${Me}>`,A=document,j=()=>A.createComment(""),F=i=>i===null||typeof i!="object"&&typeof i!="function",me=Array.isArray,Je=i=>me(i)||typeof i?.[Symbol.iterator]=="function",ce=`[ 	
\f\r]`,z=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Pe=/-->/g,ke=/>/g,S=RegExp(`>|${ce}(?:([^\\s"'>=/]+)(${ce}*=${ce}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Te=/'/g,Ie=/"/g,Le=/^(?:script|style|textarea|title)$/i,ge=i=>(t,...e)=>({_$litType$:i,strings:t,values:e}),d=ge(1),yt=ge(2),bt=ge(3),P=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),Oe=new WeakMap,E=A.createTreeWalker(A,129);function De(i,t){if(!me(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ae!==void 0?Ae.createHTML(t):t}var Xe=(i,t)=>{let e=i.length-1,r=[],o,s=t===2?"<svg>":t===3?"<math>":"",n=z;for(let c=0;c<e;c++){let a=i[c],p,u,h=-1,m=0;for(;m<a.length&&(n.lastIndex=m,u=n.exec(a),u!==null);)m=n.lastIndex,n===z?u[1]==="!--"?n=Pe:u[1]!==void 0?n=ke:u[2]!==void 0?(Le.test(u[2])&&(o=RegExp("</"+u[2],"g")),n=S):u[3]!==void 0&&(n=S):n===S?u[0]===">"?(n=o??z,h=-1):u[1]===void 0?h=-2:(h=n.lastIndex-u[2].length,p=u[1],n=u[3]===void 0?S:u[3]==='"'?Ie:Te):n===Ie||n===Te?n=S:n===Pe||n===ke?n=z:(n=S,o=void 0);let f=n===S&&i[c+1].startsWith("/>")?" ":"";s+=n===z?a+Ze:h>=0?(r.push(p),a.slice(0,h)+Re+a.slice(h)+$+f):a+$+(h===-2?c:f)}return[De(i,s+(i[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},W=class i{constructor({strings:t,_$litType$:e},r){let o;this.parts=[];let s=0,n=0,c=t.length-1,a=this.parts,[p,u]=Xe(t,e);if(this.el=i.createElement(p,r),E.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(o=E.nextNode())!==null&&a.length<c;){if(o.nodeType===1){if(o.hasAttributes())for(let h of o.getAttributeNames())if(h.endsWith(Re)){let m=u[n++],f=o.getAttribute(h).split($),b=/([.?@])?(.*)/.exec(m);a.push({type:1,index:s,name:b[2],strings:f,ctor:b[1]==="."?le:b[1]==="?"?he:b[1]==="@"?pe:O}),o.removeAttribute(h)}else h.startsWith($)&&(a.push({type:6,index:s}),o.removeAttribute(h));if(Le.test(o.tagName)){let h=o.textContent.split($),m=h.length-1;if(m>0){o.textContent=oe?oe.emptyScript:"";for(let f=0;f<m;f++)o.append(h[f],j()),E.nextNode(),a.push({type:2,index:++s});o.append(h[m],j())}}}else if(o.nodeType===8)if(o.data===Me)a.push({type:2,index:s});else{let h=-1;for(;(h=o.data.indexOf($,h+1))!==-1;)a.push({type:7,index:s}),h+=$.length-1}s++}}static createElement(t,e){let r=A.createElement("template");return r.innerHTML=t,r}};function I(i,t,e=i,r){if(t===P)return t;let o=r!==void 0?e._$Co?.[r]:e._$Cl,s=F(t)?void 0:t._$litDirective$;return o?.constructor!==s&&(o?._$AO?.(!1),s===void 0?o=void 0:(o=new s(i),o._$AT(i,e,r)),r!==void 0?(e._$Co??(e._$Co=[]))[r]=o:e._$Cl=o),o!==void 0&&(t=I(i,o._$AS(i,t.values),o,r)),t}var de=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:r}=this._$AD,o=(t?.creationScope??A).importNode(e,!0);E.currentNode=o;let s=E.nextNode(),n=0,c=0,a=r[0];for(;a!==void 0;){if(n===a.index){let p;a.type===2?p=new q(s,s.nextSibling,this,t):a.type===1?p=new a.ctor(s,a.name,a.strings,this,t):a.type===6&&(p=new ue(s,this,t)),this._$AV.push(p),a=r[++c]}n!==a?.index&&(s=E.nextNode(),n++)}return E.currentNode=A,o}p(t){let e=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,e),e+=r.strings.length-2):r._$AI(t[e])),e++}},q=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,r,o){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=r,this.options=o,this._$Cv=o?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=I(this,t,e),F(t)?t===l||t==null||t===""?(this._$AH!==l&&this._$AR(),this._$AH=l):t!==this._$AH&&t!==P&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Je(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==l&&F(this._$AH)?this._$AA.nextSibling.data=t:this.T(A.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:r}=t,o=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=W.createElement(De(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===o)this._$AH.p(e);else{let s=new de(o,this),n=s.u(this.options);s.p(e),this.T(n),this._$AH=s}}_$AC(t){let e=Oe.get(t.strings);return e===void 0&&Oe.set(t.strings,e=new W(t)),e}k(t){me(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,r,o=0;for(let s of t)o===e.length?e.push(r=new i(this.O(j()),this.O(j()),this,this.options)):r=e[o],r._$AI(s),o++;o<e.length&&(this._$AR(r&&r._$AB.nextSibling,o),e.length=o)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let r=Ee(t).nextSibling;Ee(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},O=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,r,o,s){this.type=1,this._$AH=l,this._$AN=void 0,this.element=t,this.name=e,this._$AM=o,this.options=s,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=l}_$AI(t,e=this,r,o){let s=this.strings,n=!1;if(s===void 0)t=I(this,t,e,0),n=!F(t)||t!==this._$AH&&t!==P,n&&(this._$AH=t);else{let c=t,a,p;for(t=s[0],a=0;a<s.length-1;a++)p=I(this,c[r+a],e,a),p===P&&(p=this._$AH[a]),n||(n=!F(p)||p!==this._$AH[a]),p===l?t=l:t!==l&&(t+=(p??"")+s[a+1]),this._$AH[a]=p}n&&!o&&this.j(t)}j(t){t===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},le=class extends O{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===l?void 0:t}},he=class extends O{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==l)}},pe=class extends O{constructor(t,e,r,o,s){super(t,e,r,o,s),this.type=5}_$AI(t,e=this){if((t=I(this,t,e,0)??l)===P)return;let r=this._$AH,o=t===l&&r!==l||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,s=t!==l&&(r===l||o);o&&this.element.removeEventListener(this.name,this,r),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},ue=class{constructor(t,e,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){I(this,t)}};var et=V.litHtmlPolyfillSupport;et?.(W,q),(V.litHtmlVersions??(V.litHtmlVersions=[])).push("3.3.3");var Ne=(i,t,e)=>{let r=e?.renderBefore??t,o=r._$litPart$;if(o===void 0){let s=e?.renderBefore??null;r._$litPart$=o=new q(t.insertBefore(j(),s),s,void 0,e??{})}return o._$AI(i),o};var B=globalThis,g=class extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var e;let t=super.createRenderRoot();return(e=this.renderOptions).renderBefore??(e.renderBefore=t.firstChild),t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ne(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return P}};g._$litElement$=!0,g.finalized=!0,B.litElementHydrateSupport?.({LitElement:g});var tt=B.litElementPolyfillSupport;tt?.({LitElement:g});(B.litElementVersions??(B.litElementVersions=[])).push("4.2.2");var rt=["morning","evening","all_day"];function ot(i,t){let e=i.states[t];if(!e)return null;let r=e.attributes,o=Array.isArray(r.scheduled_days)?r.scheduled_days.filter(a=>typeof a=="string"):[],s=rt.includes(r.time_of_day)?r.time_of_day:"all_day",n=typeof r.chore_name=="string"?r.chore_name:null,c=r.friendly_name??t;return{entityId:t,name:n??c,days:o,timeOfDay:s,scheduledToday:o.includes(ve()),done:e.state==="on",lastDone:typeof r.last_done_date=="string"?r.last_done_date:null}}function fe(i){let t=[];return i.scheduledToday||t.push("Not scheduled today"),t.push(`Scheduled: ${ye(i.days)}`),i.done?t.push("Done today ✓"):i.lastDone?t.push(`Last done: ${i.lastDone}`):t.push("Not done yet"),t.join(`
`)}function st(i){return Array.isArray(i)?i.some(t=>Array.isArray(t)&&t[0]===T):!1}function it(i,t){if(!t)return;let e=Object.entries(i.entities??{}).find(([r,o])=>r.startsWith("person.")&&o.unique_id===t)?.[0];return e||Object.values(i.states).find(r=>r.entity_id.startsWith("person.")&&r.attributes.id===t)?.entity_id}function nt(i,t){let e=t.trim().toLocaleLowerCase(),o=Object.values(i.states).find(s=>{if(!s.entity_id.startsWith("person."))return!1;let n=s.attributes.friendly_name;return typeof n=="string"&&n.trim().toLocaleLowerCase()===e})?.attributes.entity_picture;return typeof o=="string"?o:void 0}function C(i,t){let e=Object.values(i.devices??{}).filter(s=>st(s.identifiers)),r=new Map;for(let[s,n]of Object.entries(i.entities??{})){if(!s.startsWith("switch.")||!n.device_id||n.disabled_by||n.hidden_by)continue;let c=r.get(n.device_id)??[];c.push(s),r.set(n.device_id,c)}let o=e.map(s=>{let n=s.name_by_user||s.name||"Unknown person",c=s.identifiers?.find(y=>y[0]===T)?.[1]??s.id,a=[];for(let y of r.get(s.id)??[]){let N=ot(i,y);N&&a.push(N)}let p=a.filter(y=>y.scheduledToday),u=Object.entries(i.entities??{}).reduce((y,[N,Ve])=>{if(y||!N.startsWith("binary_sensor.")||Ve.device_id!==s.id)return y;let se=i.states[N]?.attributes.todo_entity;return typeof se=="string"&&se.startsWith("todo.")?se:void 0},void 0),h=Object.entries(i.entities??{}).find(([,y])=>y.device_id===s.id&&y.unique_id===`${c}:coins`)?.[0],m=h?i.states[h]:void 0,f=typeof m?.attributes.person_id=="string"?m.attributes.person_id:void 0,b=m?Number(m.state):Number.NaN;return{deviceId:s.id,entryId:c,coinEntityId:h,coinAccountId:f,coinBalance:Number.isFinite(b)?b:void 0,personEntityId:it(i,f),name:n,avatarUrl:nt(i,n),todoEntity:u,chores:a,todaysChores:p,doneCount:p.filter(y=>y.done).length}});if(t&&t.length>0){let s=t.map(n=>n.trim().toLowerCase());o=o.filter(n=>s.includes(n.name.toLowerCase()))}return o}var v={ocean:{label:"Ocean",accent:"#287c8e"},rose:{label:"Rose",accent:"#b54769"},sunshine:{label:"Sunshine",accent:"#a16a00"},violet:{label:"Violet",accent:"#7350a3"},forest:{label:"Forest",accent:"#397657"},sky:{label:"Sky",accent:"#366db1"}},He=[{value:"auto",label:"Automatic"},...Object.entries(v).map(([i,t])=>({value:i,label:t.label}))];function K(i){return typeof i=="string"&&i in v}function G(i){let t=Object.keys(v);return t[i%t.length]}function R(i,t={}){let e=new Map;return i.forEach((r,o)=>{let s=t[r.name];e.set(r.deviceId,K(s)?s:G(o))}),e}var at="custom:routine-chores-card",ct="custom:routine-chores-ledger-card",dt="custom:routine-chores-shared-card",lt=1e4;async function ht(){if(customElements.get("ha-form"))return;let i=customElements.get("hui-tile-card");try{await i?.getConfigElement?.()}catch{}await Promise.race([customElements.whenDefined("ha-form"),new Promise(t=>setTimeout(t,lt))])}async function M(i="routine"){await ht();let t=document.createElement("routine-chores-card-editor");return t.cardMode=i,t}var pt={title:"Title",layout:"Layout",hide_unscheduled:"Hide chores not scheduled today",persons:"Persons shown",page_size:"Transactions per page"},Y=class extends g{constructor(){super(...arguments);this.cardMode="routine";this._computeLabel=e=>{let r=this._personColorFields().find(({field:o})=>o===e.name);return r?`${r.personName} color palette`:pt[e.name]??e.name}}setConfig(e){this._config=e,this.requestUpdate()}_schema(){let e=[{name:"title",selector:{text:{}}}];return this.cardMode==="routine"?e.push({name:"layout",selector:{select:{options:[{value:"people",label:"People"},{value:"routine",label:"Routine dashboard"}]}}},{name:"hide_unscheduled",selector:{boolean:{}}}):this.cardMode==="ledger"&&e.push({name:"page_size",selector:{number:{min:1,max:100,step:1,mode:"box"}}}),e.push({name:"persons",selector:{select:{multiple:!0,options:this._personOptions()}}},...this._personColorFields().map(({field:r})=>({name:r,selector:{select:{options:He}}}))),e}_personColorFields(){return this._personOptions().map((e,r)=>({field:`person_color_${r}`,personName:e.value}))}_personOptions(){return this.hass?.devices?Object.values(this.hass.devices).filter(e=>(e.identifiers??[]).some(r=>Array.isArray(r)&&r[0]===T)).map(e=>{let r=e.name_by_user||e.name||e.id;return{value:r,label:r}}).sort((e,r)=>e.label.localeCompare(r.label)):[]}get _formValue(){let e=this._config,r={title:typeof e?.title=="string"?e.title:"",persons:Array.isArray(e?.persons)?e.persons:[]};if(this.cardMode==="routine"){let o=e;r.layout=o?.layout==="routine"?"routine":"people",r.hide_unscheduled=o?.hide_unscheduled===!0}else if(this.cardMode==="ledger"){let o=e;r.page_size=o?.page_size??20}for(let{field:o,personName:s}of this._personColorFields()){let n=e?.person_colors?.[s];r[o]=K(n)?n:"auto"}return r}_valueChanged(e){e.stopPropagation();let o=e.detail?.value??{},s={type:this.cardMode==="routine"?at:this.cardMode==="ledger"?ct:dt};if(typeof o.title=="string"&&o.title.trim()!==""&&(s.title=o.title.trim()),this.cardMode==="routine"){let p=s;o.layout==="routine"&&(p.layout="routine"),o.hide_unscheduled===!0&&(p.hide_unscheduled=!0)}else this.cardMode==="ledger"&&typeof o.page_size=="number"&&o.page_size!==20&&(s.page_size=o.page_size);Array.isArray(o.persons)&&o.persons.length>0&&(s.persons=o.persons.map(String));let n=this._personColorFields(),c=new Set(n.map(({personName:p})=>p)),a={};for(let[p,u]of Object.entries(this._config?.person_colors??{}))!c.has(p)&&K(u)&&(a[p]=u);for(let{field:p,personName:u}of n){let h=o[p];K(h)&&(a[u]=h)}Object.keys(a).length>0&&(s.person_colors=a),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}render(){return this._config?d`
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
  `;customElements.get("routine-chores-card-editor")||customElements.define("routine-chores-card-editor",Y);var Q=class extends g{constructor(){super(...arguments);this.mode="chip"}_toggle(){let e=this.chore;if(!this.hass||!e||!e.scheduledToday)return;let r=e.done?"turn_off":"turn_on";this.hass.callService("switch",r,{entity_id:e.entityId})}render(){let e=this.chore;if(!e)return l;let r=[this.mode,e.done?"done":"",e.scheduledToday?"":"unscheduled"].filter(Boolean).join(" ");return d`
      <button
        class=${r}
        @click=${this._toggle}
        ?disabled=${!e.scheduledToday}
        aria-pressed=${e.done}
        aria-label=${`${e.name}: ${fe(e)}`}
      >
        ${this.mode==="row"?d`<span class="check" aria-hidden="true">${e.done?"✓":l}</span>`:d`<span class="dot"></span>`}
        <span class="label">${e.name}</span>
      </button>
      <span class="tip" role="tooltip">${fe(e)}</span>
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
  `;customElements.get("rc-chore-chip")||customElements.define("rc-chore-chip",Q);var Z=class extends g{constructor(){super(...arguments);this.hideUnscheduled=!1;this.colorScheme="ocean"}render(){let e=this.person;if(!e)return l;let r=this.hideUnscheduled?e.chores.filter(n=>n.scheduledToday):e.chores,o=v[this.colorScheme]??v.ocean,s=l;return e.todaysChores.length===0?s=d`<span class="progress">Nothing scheduled today</span>`:e.doneCount===e.todaysChores.length?s=d`<span class="progress complete">All done ✓</span>`:s=d`<span class="progress">${e.doneCount} of ${e.todaysChores.length} done</span>`,d`
      <div class="person" style=${`--person-accent: ${o.accent}`}>
        <header>
          <span class="name">${e.name}</span>
          ${s}
        </header>
        ${r.length>0?d`
              <div class="chips">
                ${r.map(n=>d`
                    <rc-chore-chip .hass=${this.hass} .chore=${n}></rc-chore-chip>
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
  `;customElements.get("rc-person-widget")||customElements.define("rc-person-widget",Z);var J=class extends g{constructor(){super(...arguments);this.people=[];this.personColorSchemes=new Map;this.selectedPersonId="all"}_allSelected(){return this.selectedPersonId==="all"||!this.people.some(e=>e.deviceId===this.selectedPersonId)}_initials(e){return e.trim().split(/\s+/).slice(0,2).map(r=>r[0]??"").join("").toLocaleUpperCase()}_selectPerson(e){this.dispatchEvent(new CustomEvent("person-selected",{detail:{personId:e},bubbles:!0,composed:!0}))}render(){if(this.people.length===0)return l;let e=this._allSelected();return d`
      <div class="people" role="group" aria-label="Choose a person">
        <button
          class="person-choice ${e?"selected":""}"
          aria-pressed=${e}
          @click=${()=>this._selectPerson("all")}
        >
          <span class="avatar">All</span>
          <span class="person-name">All</span>
        </button>
        ${this.people.map(r=>{let o=this.people.findIndex(a=>a.deviceId===r.deviceId),s=this.personColorSchemes.get(r.deviceId)??G(o<0?0:o),n=v[s]??v.ocean,c=this.selectedPersonId===r.deviceId;return d`
            <button
              class="person-choice ${c?"selected":""}"
              style=${`--person-accent: ${n.accent}`}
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
  `;customElements.get("rc-person-picker")||customElements.define("rc-person-picker",J);var Ue=[{key:"morning",label:"Morning",icon:"☀️"},{key:"evening",label:"Evening",icon:"🌙"},{key:"all_day",label:"All Day",icon:"✨"}],X=class extends g{constructor(){super(...arguments);this.people=[];this.personColorSchemes=new Map;this._selectedPersonId="all";this._activeGroup=null;this._todoItems=new Map;this._todoRewards=new Map;this._todoLoading=new Set;this._todoErrors=new Map;this._todoVersions=new Map;this._todoPendingActions=new Set;this._todoQueuedRefresh=new Set}_dateLabel(){return new Intl.DateTimeFormat(void 0,{month:"short",day:"numeric"}).format(new Date)}_allSelected(){return this._selectedPersonId==="all"||!this.people.some(e=>e.deviceId===this._selectedPersonId)}_selectedPeople(){if(this._allSelected())return this.people;let e=this.people.find(r=>r.deviceId===this._selectedPersonId);return e?[e]:this.people}_todayChores(){let e=this._allSelected();return this._selectedPeople().flatMap(r=>r.todaysChores.map(o=>({person:r,chore:{...o,name:e?`${r.name}: ${o.name}`:o.name}})))}_selectPerson(e){this._selectedPersonId=e}_personPalette(e){let r=this.people.findIndex(s=>s.deviceId===e.deviceId),o=this.personColorSchemes.get(e.deviceId)??G(r<0?0:r);return v[o]??v.ocean}_handlePersonSelected(e){this._selectPerson(e.detail.personId)}_toggleGroup(e){this._activeGroup=this._activeGroup===e?null:e}connectedCallback(){super.connectedCallback(),this._todoTimer=window.setInterval(()=>{for(let e of this.people)e.todoEntity&&this._loadTodoItems(e.todoEntity)},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._todoTimer!==void 0&&(clearInterval(this._todoTimer),this._todoTimer=void 0)}updated(e){(e.has("hass")||e.has("people"))&&this._refreshTodoLists()}_refreshTodoLists(){let e=this.hass;if(!e)return;let r=new Set(this.people.map(o=>o.todoEntity).filter(o=>!!o));for(let o of r){let s=e.states[o],n=typeof s?.last_updated=="string"?s.last_updated:s?.state??"missing";this._todoVersions.get(o)!==n&&(this._todoVersions.set(o,n),this._loadTodoItems(o))}}async _loadTodoItems(e,r=!1){let o=this.hass;if(!o)return;if(this._todoLoading.has(e)){r&&(this._todoQueuedRefresh=new Set(this._todoQueuedRefresh).add(e));return}this._todoLoading=new Set(this._todoLoading).add(e);let s=new Map(this._todoErrors);s.delete(e),this._todoErrors=s;try{let n=o.callWS({type:"routine_chores/todo_rewards",entity_id:e}).catch(()=>{}),[c,a]=await Promise.all([o.callService("todo","get_items",{entity_id:e,status:["needs_action","completed"]},void 0,!1,!0),n]),u=c.response?.[e]?.items,h=Array.isArray(u)?u.filter(m=>typeof m=="object"&&m!==null&&typeof m.uid=="string"&&typeof m.summary=="string"&&(m.status==="needs_action"||m.status==="completed")):[];if(this._todoItems=new Map(this._todoItems).set(e,h),a){let m=Object.fromEntries(Object.entries(a.rewards??{}).filter(([,f])=>typeof f=="number"&&Number.isInteger(f)&&f>0));this._todoRewards=new Map(this._todoRewards).set(e,m)}}catch(n){let c=n instanceof Error?n.message:"Unable to load this TODO list.";this._todoErrors=new Map(this._todoErrors).set(e,c)}finally{let n=new Set(this._todoLoading);if(n.delete(e),this._todoLoading=n,this._todoQueuedRefresh.has(e)){let c=new Set(this._todoQueuedRefresh);c.delete(e),this._todoQueuedRefresh=c,this._loadTodoItems(e)}}}async _toggleTodo(e,r){let o=this.hass,s=`${e}:${r.uid}`;if(!(!o||this._todoPendingActions.has(s))){this._todoPendingActions=new Set(this._todoPendingActions).add(s);try{await o.callService("todo","update_item",{entity_id:e,item:r.uid,status:r.status==="completed"?"needs_action":"completed"}),await this._loadTodoItems(e,!0)}catch(n){let c=n instanceof Error?n.message:"Unable to update this TODO item.";this._todoErrors=new Map(this._todoErrors).set(e,c)}finally{let n=new Set(this._todoPendingActions);n.delete(s),this._todoPendingActions=n}}}_todoRows(){let e=this._allSelected();return this._selectedPeople().flatMap(r=>r.todoEntity?(this._todoItems.get(r.todoEntity)??[]).map(o=>({person:r,entityId:r.todoEntity,item:o,label:e?`${r.name}: ${o.summary}`:o.summary})):[])}_todoMessage(){let e=this._selectedPeople().map(r=>r.todoEntity).filter(r=>!!r);if(e.length===0)return"No TODO list linked";for(let r of e){let o=this._todoErrors.get(r);if(o)return`TODO list error: ${o}`}return e.some(r=>this._todoLoading.has(r))?"Loading TODO items…":"No TODO items"}render(){let e=this.people,r=this._allSelected(),o=this._todayChores(),s=this._todoRows(),n=o.filter(({chore:a})=>a.done).length,c=o.length>0?n/o.length*100:0;return d`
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
              aria-valuenow=${n}
            >
              <div class="progress-fill" style=${`width: ${c}%`}></div>
              <span class="progress-label">${n}/${o.length}</span>
            </div>
            <span class="progress-text">${n} of ${o.length}</span>
          </div>
        </div>

        <div class="groups">
          <nav class="group-nav" aria-label="Filter routine sections">
            ${Ue.map(a=>d`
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

          ${Ue.filter(a=>this._activeGroup===null||this._activeGroup===a.key).map(a=>{let p=o.filter(({chore:u})=>u.timeOfDay===a.key);return d`
              <section class="group" data-category=${a.key}>
                <h2>
                  <span class="icon" aria-hidden="true">${a.icon}</span>
                  ${a.label}
                </h2>
                ${p.length>0?d`
                      <div class="chores">
                        ${p.map(({chore:u,person:h})=>d`
                            <rc-chore-chip
                              .hass=${this.hass}
                              .chore=${u}
                              style=${`--person-accent: ${this._personPalette(h).accent}`}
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
                          ${s.map(({person:a,entityId:p,item:u,label:h})=>{let m=u.status==="completed",f=this._todoRewards.get(p)?.[u.uid],b=`${p}:${u.uid}`,y=f?`: ${f} coins`:"";return d`
                              <button
                                class="todo-row ${m?"done":""}"
                                style=${`--person-accent: ${this._personPalette(a).accent}`}
                                aria-pressed=${m}
                                aria-label=${`${h}${y}: ${m?"completed":"not completed"}`}
                                ?disabled=${this._todoPendingActions.has(b)}
                                @click=${()=>this._toggleTodo(p,u)}
                              >
                                <span class="todo-check" aria-hidden="true">${m?"✓":l}</span>
                                <span class="todo-label">${h}</span>
                                ${f?d`<span class="todo-reward" title="Coin reward">🪙 ${f}</span>`:l}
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
  `;customElements.get("rc-routine-dashboard")||customElements.define("rc-routine-dashboard",X);var k=class extends g{constructor(){super(...arguments);this._lastDay=""}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e}static async getConfigElement(){return M()}static getStubConfig(){return{}}getCardSize(){let e=this.hass?C(this.hass,this.config?.persons):[];if(this.config?.layout==="routine"){let r=e.reduce((o,s)=>o+s.todaysChores.length,0);return Math.max(8,6+r*1.5)}return Math.max(3,2+e.length*2)}connectedCallback(){super.connectedCallback(),this._lastDay=this._currentDay(),this._dayTimer=window.setInterval(()=>{let e=this._currentDay();e!==this._lastDay&&(this._lastDay=e,this.requestUpdate())},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._dayTimer!==void 0&&(clearInterval(this._dayTimer),this._dayTimer=void 0)}_currentDay(){return new Date().toDateString()}render(){if(!this.hass||!this.config)return l;let e=C(this.hass),r=this.config.persons?.map(n=>n.trim().toLowerCase()),o=r?.length?e.filter(n=>r.includes(n.name.toLowerCase())):e,s=R(e,this.config?.person_colors);return o.length===0?d`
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
            `:o.map(n=>{let c=s.get(n.deviceId)??"ocean";return d`
                <rc-person-widget
                  .hass=${this.hass}
                  .person=${n}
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
  `;customElements.get("routine-chores-card")||customElements.define("routine-chores-card",k);var ze=20,ut=100,L=class extends g{constructor(){super(...arguments);this._selectedPersonId="all";this._transactions=[];this._accounts=[];this._total=0;this._loading=!1;this._error="";this._requestId=0;this._balanceSignature=""}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e}static async getConfigElement(){return M("ledger")}static getStubConfig(){return{}}getCardSize(){return Math.max(5,Math.ceil(this._transactions.length/2)+4)}connectedCallback(){super.connectedCallback(),this._refreshTimer=window.setInterval(()=>{this._loadTransactions(!1)},3e4)}disconnectedCallback(){super.disconnectedCallback(),this._refreshTimer!==void 0&&(window.clearInterval(this._refreshTimer),this._refreshTimer=void 0)}updated(e){if(!this.hass||!e.has("hass")&&!e.has("config"))return;let r=this._currentBalanceSignature();(e.has("config")||r!==this._balanceSignature)&&(this._balanceSignature=r,this._loadTransactions(!1))}_allRoutinePeople(){return this.hass?C(this.hass):[]}_allPeople(){let e=this._allRoutinePeople(),r=this.config?.persons?.map(o=>o.trim().toLowerCase());return r?.length?e.filter(o=>r.includes(o.name.toLowerCase())):e}_selectedPeople(){let e=this._allPeople();if(this._selectedPersonId==="all"||!e.some(o=>o.deviceId===this._selectedPersonId))return e;let r=e.find(o=>o.deviceId===this._selectedPersonId);return r?[r]:e}_currentBalanceSignature(){return this._allPeople().map(e=>{let r=e.coinEntityId?this.hass?.states[e.coinEntityId]:void 0;return`${e.entryId}:${r?.last_updated??r?.state??"missing"}`}).join("|")}_pageSize(){let e=this.config?.page_size??ze;return Number.isFinite(e)?Math.max(1,Math.min(ut,Math.floor(e))):ze}async _loadTransactions(e){if(!this.hass)return;let r=++this._requestId,o=e?this._transactions.length:0,s=this._selectedPeople(),n=this._selectedPersonId!=="all"&&s.length===1?s[0].entryId:void 0,c=this._selectedPersonId!=="all"&&s.length===1?s[0].coinAccountId:void 0;this._loading=!0,this._error="";try{let a=await this.hass.callWS({type:"routine_chores/coin_transactions",...n?{entry_id:n}:{},...c?{account_id:c}:{},offset:o,limit:this._pageSize()});if(r!==this._requestId)return;this._transactions=e?[...this._transactions,...a.transactions]:a.transactions,this._accounts=a.accounts??[],this._total=a.total}catch(a){if(r!==this._requestId)return;this._error=a instanceof Error?a.message:"Unable to load coin history"}finally{r===this._requestId&&(this._loading=!1)}}_handlePersonSelected(e){this._selectedPersonId!==e.detail.personId&&(this._selectedPersonId=e.detail.personId,this._transactions=[],this._total=0,this._loadTransactions(!1))}_personPaletteMap(){return R(this._allRoutinePeople(),this.config?.person_colors)}_paletteFor(e){let o=this._personPaletteMap().get(e.deviceId)??"ocean";return v[o].accent}_timestamp(e){let r=new Date(e);return Number.isNaN(r.getTime())?e:new Intl.DateTimeFormat(void 0,{dateStyle:"medium",timeStyle:"short"}).format(r)}render(){if(!this.hass||!this.config)return l;let e=this._allPeople(),r=this._selectedPeople(),o=this._selectedPersonId==="all"||r.length!==1;if(e.length===0)return d`
        <ha-card>
          <div class="status">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `;let s=this._personPaletteMap(),n=new Map;for(let c of e){let a=this._accounts.find(p=>p.entry_id===c.entryId);a&&n.set(a.account_id,c)}return d`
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
                  ${this._transactions.map(c=>{let a=n.get(c.account_id),p=a?this._paletteFor(a):"#70b9ba",u=c.amount>0?`+${c.amount}`:String(c.amount);return d`
                      <article
                        class="transaction"
                        style=${`--person-accent: ${p}`}
                      >
                        <div
                          class="amount ${c.amount>0?"positive":"negative"}"
                        >
                          ${u}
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
  `;customElements.get("routine-chores-ledger-card")||customElements.define("routine-chores-ledger-card",L);var D=class extends g{constructor(){super(...arguments);this._selectedPersonId="all";this._items=[];this._rewards={};this._loading=!1;this._error="";this._pendingClaims=new Set;this._requestId=0;this._sharedStateSignature=""}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e}static async getConfigElement(){return M("shared")}static getStubConfig(){return{}}getCardSize(){return Math.max(5,Math.ceil(this._items.length/2)+4)}connectedCallback(){super.connectedCallback(),this._refreshTimer=window.setInterval(()=>{this._loadSharedChores()},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._refreshTimer!==void 0&&(window.clearInterval(this._refreshTimer),this._refreshTimer=void 0)}updated(e){if(!this.hass||!this.config||!e.has("hass")&&!e.has("config"))return;let r=this._currentSharedStateSignature();(e.has("config")||r!==this._sharedStateSignature)&&(this._sharedStateSignature=r,this._loadSharedChores())}_allRoutinePeople(){return this.hass?C(this.hass):[]}_people(){return this.hass?C(this.hass,this.config?.persons):[]}_selectedPerson(){if(this._selectedPersonId!=="all")return this._people().find(e=>e.deviceId===this._selectedPersonId)}_currentSharedStateSignature(){let e=this._sharedTodoEntity?this.hass?.states[this._sharedTodoEntity]:void 0;return`${this._sharedTodoEntity??"unresolved"}:${e?.last_updated??e?.state??"missing"}`}async _loadSharedChores(){let e=this.hass;if(!e||!this.config)return;let r=++this._requestId;this._loading=!0,this._error="";try{let o=await e.callWS({type:"routine_chores/shared_todo"});if(r!==this._requestId)return;let s=typeof o.entity_id=="string"&&o.entity_id?o.entity_id:null;if(s!==this._sharedTodoEntity&&(this._items=[],this._rewards={}),this._sharedTodoEntity=s,!s){this._items=[],this._rewards={},this._sharedStateSignature=this._currentSharedStateSignature();return}let n=e.callWS({type:"routine_chores/todo_rewards",entity_id:s}).catch(()=>{}),[c,a]=await Promise.all([e.callService("todo","get_items",{entity_id:s,status:["needs_action"]},void 0,!1,!0),n]);if(r!==this._requestId)return;let u=c.response?.[s]?.items;this._items=Array.isArray(u)?u.filter(h=>typeof h=="object"&&h!==null&&typeof h.uid=="string"&&typeof h.summary=="string"&&h.status==="needs_action"):[],this._rewards=Object.fromEntries(Object.entries(a?.rewards??{}).filter(([,h])=>typeof h=="number"&&Number.isInteger(h)&&h>0)),this._sharedStateSignature=this._currentSharedStateSignature()}catch(o){if(r!==this._requestId)return;this._error=o instanceof Error?o.message:"Unable to load shared chores."}finally{r===this._requestId&&(this._loading=!1)}}_handlePersonSelected(e){this._selectedPersonId=e.detail.personId,this._error=""}_personPaletteMap(){return R(this._allRoutinePeople(),this.config?.person_colors)}_paletteFor(e){if(!e)return v.ocean.accent;let r=this._personPaletteMap().get(e.deviceId)??"ocean";return v[r].accent}_claimPrompt(e){return e?e.todoEntity?e.personEntityId?"":`Unable to find ${e.name}'s Home Assistant person entity.`:`Link a TODO list for ${e.name} to claim shared chores.`:"Select a person to claim a shared chore."}async _claim(e){let r=this.hass,o=this._selectedPerson();if(!(!r||!o?.todoEntity||!o.personEntityId||this._pendingClaims.has(e.uid))){this._pendingClaims=new Set(this._pendingClaims).add(e.uid),this._error="";try{await r.callService("routine_chores","claim_shared_todo",{person:o.personEntityId,item_uid:e.uid}),this._items=this._items.filter(s=>s.uid!==e.uid),await this._loadSharedChores()}catch(s){this._error=s instanceof Error?s.message:"Unable to claim this shared chore."}finally{let s=new Set(this._pendingClaims);s.delete(e.uid),this._pendingClaims=s}}}render(){if(!this.hass||!this.config)return l;let e=this.config.title||"Shared Chores",r=this._people();if(r.length===0)return d`
        <ha-card>
          <div class="header">${e}</div>
          <div class="status">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `;let o=this._selectedPerson(),s=this._claimPrompt(o),n=this._paletteFor(o);return d`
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
                <div class="chores" style=${`--person-accent: ${n}`}>
                  ${this._items.map(c=>{let a=this._pendingClaims.has(c.uid),p=!!s||a,u=this._rewards[c.uid];return d`
                      <article class="chore">
                        <div class="details">
                          <span class="summary">${c.summary}</span>
                          ${u?d`
                                <span class="reward" aria-label=${`${u} coins`}>
                                  🪙 ${u}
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
  `;customElements.get("routine-chores-shared-card")||customElements.define("routine-chores-shared-card",D);var ee=window;ee.customCards=ee.customCards||[];ee.customCards.push({type:"routine-chores-card",name:"Routine Chores",description:"Daily chore widgets or a touch-friendly, time-of-day routine dashboard.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});ee.customCards.push({type:"routine-chores-ledger-card",name:"Routine Chores Coin Ledger",description:"Per-person coin balances and paginated transaction history.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});ee.customCards.push({type:"routine-chores-shared-card",name:"Routine Chores Shared Chores",description:"Claim shared TODO chores for a person and their linked TODO list.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});console.info("%c ROUTINE-CHORES-CARD %c 0.6.0 ","color: white; background: #4caf50; font-weight: 700;","color: #4caf50; background: white; font-weight: 700;");customElements.get("routine-chores-card")||customElements.define("routine-chores-card",k);export{T as DOMAIN,k as RoutineChoresCard,L as RoutineChoresLedgerCard,D as RoutineChoresSharedCard};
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
