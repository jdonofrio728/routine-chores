var P="routine_chores",fe=["mon","tue","wed","thu","fri","sat","sun"],Ve={mon:"Mon",tue:"Tue",wed:"Wed",thu:"Thu",fri:"Fri",sat:"Sat",sun:"Sun"};function _e(n=new Date){return fe[(n.getDay()+6)%7]}function ve(n){let t=n.filter(e=>fe.includes(e));return t.length===0?"Not scheduled":t.length===7?"Every day":t.length===2&&t.includes("sat")&&t.includes("sun")?"Weekends":t.length===5&&!t.includes("sat")&&!t.includes("sun")?"Weekdays":t.map(e=>Ve[e]).join(", ")}var Z=globalThis,J=Z.ShadowRoot&&(Z.ShadyCSS===void 0||Z.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,se=Symbol(),be=new WeakMap,L=class{constructor(t,e,o){if(this._$cssResult$=!0,o!==se)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(J&&t===void 0){let o=e!==void 0&&e.length===1;o&&(t=be.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),o&&be.set(e,t))}return t}toString(){return this.cssText}},ye=n=>new L(typeof n=="string"?n:n+"",void 0,se),v=(n,...t)=>{let e=n.length===1?n[0]:t.reduce((o,r,s)=>o+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+n[s+1],n[0]);return new L(e,n,se)},we=(n,t)=>{if(J)n.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let o=document.createElement("style"),r=Z.litNonce;r!==void 0&&o.setAttribute("nonce",r),o.textContent=e.cssText,n.appendChild(o)}},ne=J?n=>n:n=>n instanceof CSSStyleSheet?(t=>{let e="";for(let o of t.cssRules)e+=o.cssText;return ye(e)})(n):n;var{is:je,defineProperty:Fe,getOwnPropertyDescriptor:Be,getOwnPropertyNames:We,getOwnPropertySymbols:Ke,getPrototypeOf:qe}=Object,$=globalThis,$e=$.trustedTypes,Ge=$e?$e.emptyScript:"",Ye=$.reactiveElementPolyfillSupport,M=(n,t)=>n,ie={toAttribute(n,t){switch(t){case Boolean:n=n?Ge:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,t){let e=n;switch(t){case Boolean:e=n!==null;break;case Number:e=n===null?null:Number(n);break;case Object:case Array:try{e=JSON.parse(n)}catch{e=null}}return e}},Ce=(n,t)=>!je(n,t),xe={attribute:!0,type:String,converter:ie,reflect:!1,useDefault:!1,hasChanged:Ce};Symbol.metadata??(Symbol.metadata=Symbol("metadata")),$.litPropertyMetadata??($.litPropertyMetadata=new WeakMap);var w=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??(this.l=[])).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=xe){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let o=Symbol(),r=this.getPropertyDescriptor(t,o,e);r!==void 0&&Fe(this.prototype,t,r)}}static getPropertyDescriptor(t,e,o){let{get:r,set:s}=Be(this.prototype,t)??{get(){return this[e]},set(i){this[e]=i}};return{get:r,set(i){let c=r?.call(this);s?.call(this,i),this.requestUpdate(t,c,o)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??xe}static _$Ei(){if(this.hasOwnProperty(M("elementProperties")))return;let t=qe(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(M("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(M("properties"))){let e=this.properties,o=[...We(e),...Ke(e)];for(let r of o)this.createProperty(r,e[r])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[o,r]of e)this.elementProperties.set(o,r)}this._$Eh=new Map;for(let[e,o]of this.elementProperties){let r=this._$Eu(e,o);r!==void 0&&this._$Eh.set(r,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let o=new Set(t.flat(1/0).reverse());for(let r of o)e.unshift(ne(r))}else t!==void 0&&e.push(ne(t));return e}static _$Eu(t,e){let o=e.attribute;return o===!1?void 0:typeof o=="string"?o:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??(this._$EO=new Set)).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let o of e.keys())this.hasOwnProperty(o)&&(t.set(o,this[o]),delete this[o]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return we(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,o){this._$AK(t,o)}_$ET(t,e){let o=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,o);if(r!==void 0&&o.reflect===!0){let s=(o.converter?.toAttribute!==void 0?o.converter:ie).toAttribute(e,o.type);this._$Em=t,s==null?this.removeAttribute(r):this.setAttribute(r,s),this._$Em=null}}_$AK(t,e){let o=this.constructor,r=o._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let s=o.getPropertyOptions(r),i=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:ie;this._$Em=r;let c=i.fromAttribute(e,s.type);this[r]=c??this._$Ej?.get(r)??c,this._$Em=null}}requestUpdate(t,e,o,r=!1,s){if(t!==void 0){let i=this.constructor;if(r===!1&&(s=this[t]),o??(o=i.getPropertyOptions(t)),!((o.hasChanged??Ce)(s,e)||o.useDefault&&o.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(i._$Eu(t,o))))return;this.C(t,e,o)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:o,reflect:r,wrapped:s},i){o&&!(this._$Ej??(this._$Ej=new Map)).has(t)&&(this._$Ej.set(t,i??e??this[t]),s!==!0||i!==void 0)||(this._$AL.has(t)||(this.hasUpdated||o||(e=void 0),this._$AL.set(t,e)),r===!0&&this._$Em!==t&&(this._$Eq??(this._$Eq=new Set)).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??(this.renderRoot=this.createRenderRoot()),this._$Ep){for(let[r,s]of this._$Ep)this[r]=s;this._$Ep=void 0}let o=this.constructor.elementProperties;if(o.size>0)for(let[r,s]of o){let{wrapped:i}=s,c=this[r];i!==!0||this._$AL.has(r)||c===void 0||this.C(r,void 0,s,c)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(o=>o.hostUpdate?.()),this.update(e)):this._$EM()}catch(o){throw t=!1,this._$EM(),o}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&(this._$Eq=this._$Eq.forEach(e=>this._$ET(e,this[e]))),this._$EM()}updated(t){}firstUpdated(t){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[M("elementProperties")]=new Map,w[M("finalized")]=new Map,Ye?.({ReactiveElement:w}),($.reactiveElementVersions??($.reactiveElementVersions=[])).push("2.1.2");var D=globalThis,Se=n=>n,X=D.trustedTypes,Ee=X?X.createPolicy("lit-html",{createHTML:n=>n}):void 0,Oe="$lit$",x=`lit$${Math.random().toFixed(9).slice(2)}$`,Re="?"+x,Qe=`<${Re}>`,E=document,H=()=>E.createComment(""),U=n=>n===null||typeof n!="object"&&typeof n!="function",ue=Array.isArray,Ze=n=>ue(n)||typeof n?.[Symbol.iterator]=="function",ae=`[ 	
\f\r]`,N=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Ae=/-->/g,ke=/>/g,C=RegExp(`>|${ae}(?:([^\\s"'>=/]+)(${ae}*=${ae}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Pe=/'/g,Te=/"/g,Le=/^(?:script|style|textarea|title)$/i,me=n=>(t,...e)=>({_$litType$:n,strings:t,values:e}),d=me(1),ft=me(2),_t=me(3),A=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),Ie=new WeakMap,S=E.createTreeWalker(E,129);function Me(n,t){if(!ue(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return Ee!==void 0?Ee.createHTML(t):t}var Je=(n,t)=>{let e=n.length-1,o=[],r,s=t===2?"<svg>":t===3?"<math>":"",i=N;for(let c=0;c<e;c++){let a=n[c],l,u,h=-1,m=0;for(;m<a.length&&(i.lastIndex=m,u=i.exec(a),u!==null);)m=i.lastIndex,i===N?u[1]==="!--"?i=Ae:u[1]!==void 0?i=ke:u[2]!==void 0?(Le.test(u[2])&&(r=RegExp("</"+u[2],"g")),i=C):u[3]!==void 0&&(i=C):i===C?u[0]===">"?(i=r??N,h=-1):u[1]===void 0?h=-2:(h=i.lastIndex-u[2].length,l=u[1],i=u[3]===void 0?C:u[3]==='"'?Te:Pe):i===Te||i===Pe?i=C:i===Ae||i===ke?i=N:(i=C,r=void 0);let f=i===C&&n[c+1].startsWith("/>")?" ":"";s+=i===N?a+Qe:h>=0?(o.push(l),a.slice(0,h)+Oe+a.slice(h)+x+f):a+x+(h===-2?c:f)}return[Me(n,s+(n[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),o]},z=class n{constructor({strings:t,_$litType$:e},o){let r;this.parts=[];let s=0,i=0,c=t.length-1,a=this.parts,[l,u]=Je(t,e);if(this.el=n.createElement(l,o),S.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(r=S.nextNode())!==null&&a.length<c;){if(r.nodeType===1){if(r.hasAttributes())for(let h of r.getAttributeNames())if(h.endsWith(Oe)){let m=u[i++],f=r.getAttribute(h).split(x),y=/([.?@])?(.*)/.exec(m);a.push({type:1,index:s,name:y[2],strings:f,ctor:y[1]==="."?de:y[1]==="?"?le:y[1]==="@"?pe:I}),r.removeAttribute(h)}else h.startsWith(x)&&(a.push({type:6,index:s}),r.removeAttribute(h));if(Le.test(r.tagName)){let h=r.textContent.split(x),m=h.length-1;if(m>0){r.textContent=X?X.emptyScript:"";for(let f=0;f<m;f++)r.append(h[f],H()),S.nextNode(),a.push({type:2,index:++s});r.append(h[m],H())}}}else if(r.nodeType===8)if(r.data===Re)a.push({type:2,index:s});else{let h=-1;for(;(h=r.data.indexOf(x,h+1))!==-1;)a.push({type:7,index:s}),h+=x.length-1}s++}}static createElement(t,e){let o=E.createElement("template");return o.innerHTML=t,o}};function T(n,t,e=n,o){if(t===A)return t;let r=o!==void 0?e._$Co?.[o]:e._$Cl,s=U(t)?void 0:t._$litDirective$;return r?.constructor!==s&&(r?._$AO?.(!1),s===void 0?r=void 0:(r=new s(n),r._$AT(n,e,o)),o!==void 0?(e._$Co??(e._$Co=[]))[o]=r:e._$Cl=r),r!==void 0&&(t=T(n,r._$AS(n,t.values),r,o)),t}var ce=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:o}=this._$AD,r=(t?.creationScope??E).importNode(e,!0);S.currentNode=r;let s=S.nextNode(),i=0,c=0,a=o[0];for(;a!==void 0;){if(i===a.index){let l;a.type===2?l=new V(s,s.nextSibling,this,t):a.type===1?l=new a.ctor(s,a.name,a.strings,this,t):a.type===6&&(l=new he(s,this,t)),this._$AV.push(l),a=o[++c]}i!==a?.index&&(s=S.nextNode(),i++)}return S.currentNode=E,r}p(t){let e=0;for(let o of this._$AV)o!==void 0&&(o.strings!==void 0?(o._$AI(t,o,e),e+=o.strings.length-2):o._$AI(t[e])),e++}},V=class n{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,o,r){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=o,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=T(this,t,e),U(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==A&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Ze(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==p&&U(this._$AH)?this._$AA.nextSibling.data=t:this.T(E.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:o}=t,r=typeof o=="number"?this._$AC(t):(o.el===void 0&&(o.el=z.createElement(Me(o.h,o.h[0]),this.options)),o);if(this._$AH?._$AD===r)this._$AH.p(e);else{let s=new ce(r,this),i=s.u(this.options);s.p(e),this.T(i),this._$AH=s}}_$AC(t){let e=Ie.get(t.strings);return e===void 0&&Ie.set(t.strings,e=new z(t)),e}k(t){ue(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,o,r=0;for(let s of t)r===e.length?e.push(o=new n(this.O(H()),this.O(H()),this,this.options)):o=e[r],o._$AI(s),r++;r<e.length&&(this._$AR(o&&o._$AB.nextSibling,r),e.length=r)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let o=Se(t).nextSibling;Se(t).remove(),t=o}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},I=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,o,r,s){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=r,this.options=s,o.length>2||o[0]!==""||o[1]!==""?(this._$AH=Array(o.length-1).fill(new String),this.strings=o):this._$AH=p}_$AI(t,e=this,o,r){let s=this.strings,i=!1;if(s===void 0)t=T(this,t,e,0),i=!U(t)||t!==this._$AH&&t!==A,i&&(this._$AH=t);else{let c=t,a,l;for(t=s[0],a=0;a<s.length-1;a++)l=T(this,c[o+a],e,a),l===A&&(l=this._$AH[a]),i||(i=!U(l)||l!==this._$AH[a]),l===p?t=p:t!==p&&(t+=(l??"")+s[a+1]),this._$AH[a]=l}i&&!r&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},de=class extends I{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}},le=class extends I{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==p)}},pe=class extends I{constructor(t,e,o,r,s){super(t,e,o,r,s),this.type=5}_$AI(t,e=this){if((t=T(this,t,e,0)??p)===A)return;let o=this._$AH,r=t===p&&o!==p||t.capture!==o.capture||t.once!==o.once||t.passive!==o.passive,s=t!==p&&(o===p||r);r&&this.element.removeEventListener(this.name,this,o),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},he=class{constructor(t,e,o){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=o}get _$AU(){return this._$AM._$AU}_$AI(t){T(this,t)}};var Xe=D.litHtmlPolyfillSupport;Xe?.(z,V),(D.litHtmlVersions??(D.litHtmlVersions=[])).push("3.3.3");var Ne=(n,t,e)=>{let o=e?.renderBefore??t,r=o._$litPart$;if(r===void 0){let s=e?.renderBefore??null;o._$litPart$=r=new V(t.insertBefore(H(),s),s,void 0,e??{})}return r._$AI(n),r};var j=globalThis,g=class extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var e;let t=super.createRenderRoot();return(e=this.renderOptions).renderBefore??(e.renderBefore=t.firstChild),t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ne(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return A}};g._$litElement$=!0,g.finalized=!0,j.litElementHydrateSupport?.({LitElement:g});var et=j.litElementPolyfillSupport;et?.({LitElement:g});(j.litElementVersions??(j.litElementVersions=[])).push("4.2.2");var tt=["morning","evening","all_day"];function ot(n,t){let e=n.states[t];if(!e)return null;let o=e.attributes,r=Array.isArray(o.scheduled_days)?o.scheduled_days.filter(a=>typeof a=="string"):[],s=tt.includes(o.time_of_day)?o.time_of_day:"all_day",i=typeof o.chore_name=="string"?o.chore_name:null,c=o.friendly_name??t;return{entityId:t,name:i??c,days:r,timeOfDay:s,scheduledToday:r.includes(_e()),done:e.state==="on",lastDone:typeof o.last_done_date=="string"?o.last_done_date:null}}function ge(n){let t=[];return n.scheduledToday||t.push("Not scheduled today"),t.push(`Scheduled: ${ve(n.days)}`),n.done?t.push("Done today ✓"):n.lastDone?t.push(`Last done: ${n.lastDone}`):t.push("Not done yet"),t.join(`
`)}function rt(n){return Array.isArray(n)?n.some(t=>Array.isArray(t)&&t[0]===P):!1}function st(n,t){let e=t.trim().toLocaleLowerCase(),r=Object.values(n.states).find(s=>{if(!s.entity_id.startsWith("person."))return!1;let i=s.attributes.friendly_name;return typeof i=="string"&&i.trim().toLocaleLowerCase()===e})?.attributes.entity_picture;return typeof r=="string"?r:void 0}function F(n,t){let e=Object.values(n.devices??{}).filter(s=>rt(s.identifiers)),o=new Map;for(let[s,i]of Object.entries(n.entities??{})){if(!s.startsWith("switch.")||!i.device_id||i.disabled_by||i.hidden_by)continue;let c=o.get(i.device_id)??[];c.push(s),o.set(i.device_id,c)}let r=e.map(s=>{let i=s.name_by_user||s.name||"Unknown person",c=s.identifiers?.find(_=>_[0]===P)?.[1]??s.id,a=[];for(let _ of o.get(s.id)??[]){let R=ot(n,_);R&&a.push(R)}let l=a.filter(_=>_.scheduledToday),u=Object.entries(n.entities??{}).reduce((_,[R,ze])=>{if(_||!R.startsWith("binary_sensor.")||ze.device_id!==s.id)return _;let re=n.states[R]?.attributes.todo_entity;return typeof re=="string"&&re.startsWith("todo.")?re:void 0},void 0),h=Object.entries(n.entities??{}).find(([,_])=>_.device_id===s.id&&_.unique_id===`${c}:coins`)?.[0],m=h?n.states[h]:void 0,f=typeof m?.attributes.person_id=="string"?m.attributes.person_id:void 0,y=m?Number(m.state):Number.NaN;return{deviceId:s.id,entryId:c,coinEntityId:h,coinAccountId:f,coinBalance:Number.isFinite(y)?y:void 0,name:i,avatarUrl:st(n,i),todoEntity:u,chores:a,todaysChores:l,doneCount:l.filter(_=>_.done).length}});if(t&&t.length>0){let s=t.map(i=>i.trim().toLowerCase());r=r.filter(i=>s.includes(i.name.toLowerCase()))}return r}var b={ocean:{label:"Ocean",accent:"#287c8e"},rose:{label:"Rose",accent:"#b54769"},sunshine:{label:"Sunshine",accent:"#a16a00"},violet:{label:"Violet",accent:"#7350a3"},forest:{label:"Forest",accent:"#397657"},sky:{label:"Sky",accent:"#366db1"}},De=[{value:"auto",label:"Automatic"},...Object.entries(b).map(([n,t])=>({value:n,label:t.label}))];function B(n){return typeof n=="string"&&n in b}function W(n){let t=Object.keys(b);return t[n%t.length]}function ee(n,t={}){let e=new Map;return n.forEach((o,r)=>{let s=t[o.name];e.set(o.deviceId,B(s)?s:W(r))}),e}var nt="custom:routine-chores-card",it="custom:routine-chores-ledger-card",at=1e4;async function ct(){if(customElements.get("ha-form"))return;let n=customElements.get("hui-tile-card");try{await n?.getConfigElement?.()}catch{}await Promise.race([customElements.whenDefined("ha-form"),new Promise(t=>setTimeout(t,at))])}async function te(n="routine"){await ct();let t=document.createElement("routine-chores-card-editor");return t.cardMode=n,t}var dt={title:"Title",layout:"Layout",hide_unscheduled:"Hide chores not scheduled today",persons:"Persons shown",page_size:"Transactions per page"},K=class extends g{constructor(){super(...arguments);this.cardMode="routine";this._computeLabel=e=>{let o=this._personColorFields().find(({field:r})=>r===e.name);return o?`${o.personName} color palette`:dt[e.name]??e.name}}setConfig(e){this._config=e,this.requestUpdate()}_schema(){let e=[{name:"title",selector:{text:{}}}];return this.cardMode==="routine"?e.push({name:"layout",selector:{select:{options:[{value:"people",label:"People"},{value:"routine",label:"Routine dashboard"}]}}},{name:"hide_unscheduled",selector:{boolean:{}}}):e.push({name:"page_size",selector:{number:{min:1,max:100,step:1,mode:"box"}}}),e.push({name:"persons",selector:{select:{multiple:!0,options:this._personOptions()}}},...this._personColorFields().map(({field:o})=>({name:o,selector:{select:{options:De}}}))),e}_personColorFields(){return this._personOptions().map((e,o)=>({field:`person_color_${o}`,personName:e.value}))}_personOptions(){return this.hass?.devices?Object.values(this.hass.devices).filter(e=>(e.identifiers??[]).some(o=>Array.isArray(o)&&o[0]===P)).map(e=>{let o=e.name_by_user||e.name||e.id;return{value:o,label:o}}).sort((e,o)=>e.label.localeCompare(o.label)):[]}get _formValue(){let e=this._config,o={title:typeof e?.title=="string"?e.title:"",persons:Array.isArray(e?.persons)?e.persons:[]};if(this.cardMode==="routine"){let r=e;o.layout=r?.layout==="routine"?"routine":"people",o.hide_unscheduled=r?.hide_unscheduled===!0}else{let r=e;o.page_size=r?.page_size??20}for(let{field:r,personName:s}of this._personColorFields()){let i=e?.person_colors?.[s];o[r]=B(i)?i:"auto"}return o}_valueChanged(e){e.stopPropagation();let r=e.detail?.value??{},s={type:this.cardMode==="routine"?nt:it};if(typeof r.title=="string"&&r.title.trim()!==""&&(s.title=r.title.trim()),this.cardMode==="routine"){let l=s;r.layout==="routine"&&(l.layout="routine"),r.hide_unscheduled===!0&&(l.hide_unscheduled=!0)}else typeof r.page_size=="number"&&r.page_size!==20&&(s.page_size=r.page_size);Array.isArray(r.persons)&&r.persons.length>0&&(s.persons=r.persons.map(String));let i=this._personColorFields(),c=new Set(i.map(({personName:l})=>l)),a={};for(let[l,u]of Object.entries(this._config?.person_colors??{}))!c.has(l)&&B(u)&&(a[l]=u);for(let{field:l,personName:u}of i){let h=r[l];B(h)&&(a[u]=h)}Object.keys(a).length>0&&(s.person_colors=a),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:s},bubbles:!0,composed:!0}))}render(){return this._config?d`
      <ha-form
        .hass=${this.hass}
        .data=${this._formValue}
        .schema=${this._schema()}
        .computeLabel=${this._computeLabel}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `:p}};K.properties={hass:{attribute:!1},cardMode:{attribute:!1}},K.styles=v`
    :host {
      display: block;
    }
  `;customElements.get("routine-chores-card-editor")||customElements.define("routine-chores-card-editor",K);var q=class extends g{constructor(){super(...arguments);this.mode="chip"}_toggle(){let e=this.chore;if(!this.hass||!e||!e.scheduledToday)return;let o=e.done?"turn_off":"turn_on";this.hass.callService("switch",o,{entity_id:e.entityId})}render(){let e=this.chore;if(!e)return p;let o=[this.mode,e.done?"done":"",e.scheduledToday?"":"unscheduled"].filter(Boolean).join(" ");return d`
      <button
        class=${o}
        @click=${this._toggle}
        ?disabled=${!e.scheduledToday}
        aria-pressed=${e.done}
        aria-label=${`${e.name}: ${ge(e)}`}
      >
        ${this.mode==="row"?d`<span class="check" aria-hidden="true">${e.done?"✓":p}</span>`:d`<span class="dot"></span>`}
        <span class="label">${e.name}</span>
      </button>
      <span class="tip" role="tooltip">${ge(e)}</span>
    `}};q.properties={hass:{attribute:!1},chore:{attribute:!1},mode:{type:String}},q.styles=v`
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
  `;customElements.get("rc-chore-chip")||customElements.define("rc-chore-chip",q);var G=class extends g{constructor(){super(...arguments);this.hideUnscheduled=!1;this.colorScheme="ocean"}render(){let e=this.person;if(!e)return p;let o=this.hideUnscheduled?e.chores.filter(i=>i.scheduledToday):e.chores,r=b[this.colorScheme]??b.ocean,s=p;return e.todaysChores.length===0?s=d`<span class="progress">Nothing scheduled today</span>`:e.doneCount===e.todaysChores.length?s=d`<span class="progress complete">All done ✓</span>`:s=d`<span class="progress">${e.doneCount} of ${e.todaysChores.length} done</span>`,d`
      <div class="person" style=${`--person-accent: ${r.accent}`}>
        <header>
          <span class="name">${e.name}</span>
          ${s}
        </header>
        ${o.length>0?d`
              <div class="chips">
                ${o.map(i=>d`
                    <rc-chore-chip .hass=${this.hass} .chore=${i}></rc-chore-chip>
                  `)}
              </div>
            `:d`<div class="empty">No chores to show today</div>`}
      </div>
    `}};G.properties={hass:{attribute:!1},person:{attribute:!1},hideUnscheduled:{type:Boolean},colorScheme:{type:String}},G.styles=v`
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
  `;customElements.get("rc-person-widget")||customElements.define("rc-person-widget",G);var Y=class extends g{constructor(){super(...arguments);this.people=[];this.personColorSchemes=new Map;this.selectedPersonId="all"}_allSelected(){return this.selectedPersonId==="all"||!this.people.some(e=>e.deviceId===this.selectedPersonId)}_initials(e){return e.trim().split(/\s+/).slice(0,2).map(o=>o[0]??"").join("").toLocaleUpperCase()}_selectPerson(e){this.dispatchEvent(new CustomEvent("person-selected",{detail:{personId:e},bubbles:!0,composed:!0}))}render(){if(this.people.length===0)return p;let e=this._allSelected();return d`
      <div class="people" role="group" aria-label="Choose a person">
        <button
          class="person-choice ${e?"selected":""}"
          aria-pressed=${e}
          @click=${()=>this._selectPerson("all")}
        >
          <span class="avatar">All</span>
          <span class="person-name">All</span>
        </button>
        ${this.people.map(o=>{let r=this.people.findIndex(a=>a.deviceId===o.deviceId),s=this.personColorSchemes.get(o.deviceId)??W(r<0?0:r),i=b[s]??b.ocean,c=this.selectedPersonId===o.deviceId;return d`
            <button
              class="person-choice ${c?"selected":""}"
              style=${`--person-accent: ${i.accent}`}
              aria-pressed=${c}
              @click=${()=>this._selectPerson(o.deviceId)}
            >
              <span class="avatar">
                ${o.avatarUrl?d`<img src=${o.avatarUrl} alt="" />`:this._initials(o.name)}
              </span>
              <span class="person-name">${o.name}</span>
            </button>
          `})}
      </div>
    `}};Y.properties={people:{attribute:!1},personColorSchemes:{attribute:!1},selectedPersonId:{attribute:!1}},Y.styles=v`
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
  `;customElements.get("rc-person-picker")||customElements.define("rc-person-picker",Y);var He=[{key:"morning",label:"Morning",icon:"☀️"},{key:"evening",label:"Evening",icon:"🌙"},{key:"all_day",label:"All Day",icon:"✨"}],Q=class extends g{constructor(){super(...arguments);this.people=[];this.personColorSchemes=new Map;this._selectedPersonId="all";this._activeGroup=null;this._todoItems=new Map;this._todoRewards=new Map;this._todoLoading=new Set;this._todoErrors=new Map;this._todoVersions=new Map;this._todoPendingActions=new Set;this._todoQueuedRefresh=new Set}_dateLabel(){return new Intl.DateTimeFormat(void 0,{month:"short",day:"numeric"}).format(new Date)}_allSelected(){return this._selectedPersonId==="all"||!this.people.some(e=>e.deviceId===this._selectedPersonId)}_selectedPeople(){if(this._allSelected())return this.people;let e=this.people.find(o=>o.deviceId===this._selectedPersonId);return e?[e]:this.people}_todayChores(){let e=this._allSelected();return this._selectedPeople().flatMap(o=>o.todaysChores.map(r=>({person:o,chore:{...r,name:e?`${o.name}: ${r.name}`:r.name}})))}_selectPerson(e){this._selectedPersonId=e}_personPalette(e){let o=this.people.findIndex(s=>s.deviceId===e.deviceId),r=this.personColorSchemes.get(e.deviceId)??W(o<0?0:o);return b[r]??b.ocean}_handlePersonSelected(e){this._selectPerson(e.detail.personId)}_toggleGroup(e){this._activeGroup=this._activeGroup===e?null:e}connectedCallback(){super.connectedCallback(),this._todoTimer=window.setInterval(()=>{for(let e of this.people)e.todoEntity&&this._loadTodoItems(e.todoEntity)},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._todoTimer!==void 0&&(clearInterval(this._todoTimer),this._todoTimer=void 0)}updated(e){(e.has("hass")||e.has("people"))&&this._refreshTodoLists()}_refreshTodoLists(){let e=this.hass;if(!e)return;let o=new Set(this.people.map(r=>r.todoEntity).filter(r=>!!r));for(let r of o){let s=e.states[r],i=typeof s?.last_updated=="string"?s.last_updated:s?.state??"missing";this._todoVersions.get(r)!==i&&(this._todoVersions.set(r,i),this._loadTodoItems(r))}}async _loadTodoItems(e,o=!1){let r=this.hass;if(!r)return;if(this._todoLoading.has(e)){o&&(this._todoQueuedRefresh=new Set(this._todoQueuedRefresh).add(e));return}this._todoLoading=new Set(this._todoLoading).add(e);let s=new Map(this._todoErrors);s.delete(e),this._todoErrors=s;try{let i=r.callWS({type:"routine_chores/todo_rewards",entity_id:e}).catch(()=>{}),[c,a]=await Promise.all([r.callService("todo","get_items",{entity_id:e,status:["needs_action","completed"]},void 0,!1,!0),i]),u=c.response?.[e]?.items,h=Array.isArray(u)?u.filter(m=>typeof m=="object"&&m!==null&&typeof m.uid=="string"&&typeof m.summary=="string"&&(m.status==="needs_action"||m.status==="completed")):[];if(this._todoItems=new Map(this._todoItems).set(e,h),a){let m=Object.fromEntries(Object.entries(a.rewards??{}).filter(([,f])=>typeof f=="number"&&Number.isInteger(f)&&f>0));this._todoRewards=new Map(this._todoRewards).set(e,m)}}catch(i){let c=i instanceof Error?i.message:"Unable to load this TODO list.";this._todoErrors=new Map(this._todoErrors).set(e,c)}finally{let i=new Set(this._todoLoading);if(i.delete(e),this._todoLoading=i,this._todoQueuedRefresh.has(e)){let c=new Set(this._todoQueuedRefresh);c.delete(e),this._todoQueuedRefresh=c,this._loadTodoItems(e)}}}async _toggleTodo(e,o){let r=this.hass,s=`${e}:${o.uid}`;if(!(!r||this._todoPendingActions.has(s))){this._todoPendingActions=new Set(this._todoPendingActions).add(s);try{await r.callService("todo","update_item",{entity_id:e,item:o.uid,status:o.status==="completed"?"needs_action":"completed"}),await this._loadTodoItems(e,!0)}catch(i){let c=i instanceof Error?i.message:"Unable to update this TODO item.";this._todoErrors=new Map(this._todoErrors).set(e,c)}finally{let i=new Set(this._todoPendingActions);i.delete(s),this._todoPendingActions=i}}}_todoRows(){let e=this._allSelected();return this._selectedPeople().flatMap(o=>o.todoEntity?(this._todoItems.get(o.todoEntity)??[]).map(r=>({person:o,entityId:o.todoEntity,item:r,label:e?`${o.name}: ${r.summary}`:r.summary})):[])}_todoMessage(){let e=this._selectedPeople().map(o=>o.todoEntity).filter(o=>!!o);if(e.length===0)return"No TODO list linked";for(let o of e){let r=this._todoErrors.get(o);if(r)return`TODO list error: ${r}`}return e.some(o=>this._todoLoading.has(o))?"Loading TODO items…":"No TODO items"}render(){let e=this.people,o=this._allSelected(),r=this._todayChores(),s=this._todoRows(),i=r.filter(({chore:a})=>a.done).length,c=r.length>0?i/r.length*100:0;return d`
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
              aria-valuemax=${r.length}
              aria-valuenow=${i}
            >
              <div class="progress-fill" style=${`width: ${c}%`}></div>
              <span class="progress-label">${i}/${r.length}</span>
            </div>
            <span class="progress-text">${i} of ${r.length}</span>
          </div>
        </div>

        <div class="groups">
          <nav class="group-nav" aria-label="Filter routine sections">
            ${He.map(a=>d`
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

          ${He.filter(a=>this._activeGroup===null||this._activeGroup===a.key).map(a=>{let l=r.filter(({chore:u})=>u.timeOfDay===a.key);return d`
              <section class="group" data-category=${a.key}>
                <h2>
                  <span class="icon" aria-hidden="true">${a.icon}</span>
                  ${a.label}
                </h2>
                ${l.length>0?d`
                      <div class="chores">
                        ${l.map(({chore:u,person:h})=>d`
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
                          ${s.map(({person:a,entityId:l,item:u,label:h})=>{let m=u.status==="completed",f=this._todoRewards.get(l)?.[u.uid],y=`${l}:${u.uid}`,_=f?`: ${f} coins`:"";return d`
                              <button
                                class="todo-row ${m?"done":""}"
                                style=${`--person-accent: ${this._personPalette(a).accent}`}
                                aria-pressed=${m}
                                aria-label=${`${h}${_}: ${m?"completed":"not completed"}`}
                                ?disabled=${this._todoPendingActions.has(y)}
                                @click=${()=>this._toggleTodo(l,u)}
                              >
                                <span class="todo-check" aria-hidden="true">${m?"✓":p}</span>
                                <span class="todo-label">${h}</span>
                                ${f?d`<span class="todo-reward" title="Coin reward">🪙 ${f}</span>`:p}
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
              `:p}
        </div>
      </div>
    `}};Q.properties={hass:{attribute:!1},people:{attribute:!1},personColorSchemes:{attribute:!1},_selectedPersonId:{state:!0},_activeGroup:{state:!0},_todoItems:{state:!0},_todoRewards:{state:!0},_todoLoading:{state:!0},_todoErrors:{state:!0}},Q.styles=v`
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
  `;customElements.get("rc-routine-dashboard")||customElements.define("rc-routine-dashboard",Q);var k=class extends g{constructor(){super(...arguments);this._lastDay=""}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e}static async getConfigElement(){return te()}static getStubConfig(){return{}}getCardSize(){let e=this.hass?F(this.hass,this.config?.persons):[];if(this.config?.layout==="routine"){let o=e.reduce((r,s)=>r+s.todaysChores.length,0);return Math.max(8,6+o*1.5)}return Math.max(3,2+e.length*2)}connectedCallback(){super.connectedCallback(),this._lastDay=this._currentDay(),this._dayTimer=window.setInterval(()=>{let e=this._currentDay();e!==this._lastDay&&(this._lastDay=e,this.requestUpdate())},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._dayTimer!==void 0&&(clearInterval(this._dayTimer),this._dayTimer=void 0)}_currentDay(){return new Date().toDateString()}render(){if(!this.hass||!this.config)return p;let e=F(this.hass),o=this.config.persons?.map(i=>i.trim().toLowerCase()),r=o?.length?e.filter(i=>o.includes(i.name.toLowerCase())):e,s=ee(e,this.config?.person_colors);return r.length===0?d`
        <ha-card>
          <div class="warning">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `:d`
      <ha-card>
        ${this.config.title?d`<div class="card-header">${this.config.title}</div>`:p}
        ${this.config.layout==="routine"?d`
              <rc-routine-dashboard
                .hass=${this.hass}
                .people=${r}
                .personColorSchemes=${s}
              ></rc-routine-dashboard>
            `:r.map(i=>{let c=s.get(i.deviceId)??"ocean";return d`
                <rc-person-widget
                  .hass=${this.hass}
                  .person=${i}
                  .hideUnscheduled=${this.config?.hide_unscheduled===!0}
                  .colorScheme=${c}
                ></rc-person-widget>
              `})}
      </ha-card>
    `}};k.properties={hass:{attribute:!1},config:{attribute:!1}},k.styles=v`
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
  `;customElements.get("routine-chores-card")||customElements.define("routine-chores-card",k);var Ue=20,lt=100,O=class extends g{constructor(){super(...arguments);this._selectedPersonId="all";this._transactions=[];this._accounts=[];this._total=0;this._loading=!1;this._error="";this._requestId=0;this._balanceSignature=""}setConfig(e){if(!e||typeof e!="object")throw new Error("Invalid configuration");this.config=e}static async getConfigElement(){return te("ledger")}static getStubConfig(){return{}}getCardSize(){return Math.max(5,Math.ceil(this._transactions.length/2)+4)}connectedCallback(){super.connectedCallback(),this._refreshTimer=window.setInterval(()=>{this._loadTransactions(!1)},3e4)}disconnectedCallback(){super.disconnectedCallback(),this._refreshTimer!==void 0&&(window.clearInterval(this._refreshTimer),this._refreshTimer=void 0)}updated(e){if(!this.hass||!e.has("hass")&&!e.has("config"))return;let o=this._currentBalanceSignature();(e.has("config")||o!==this._balanceSignature)&&(this._balanceSignature=o,this._loadTransactions(!1))}_allRoutinePeople(){return this.hass?F(this.hass):[]}_allPeople(){let e=this._allRoutinePeople(),o=this.config?.persons?.map(r=>r.trim().toLowerCase());return o?.length?e.filter(r=>o.includes(r.name.toLowerCase())):e}_selectedPeople(){let e=this._allPeople();if(this._selectedPersonId==="all"||!e.some(r=>r.deviceId===this._selectedPersonId))return e;let o=e.find(r=>r.deviceId===this._selectedPersonId);return o?[o]:e}_currentBalanceSignature(){return this._allPeople().map(e=>{let o=e.coinEntityId?this.hass?.states[e.coinEntityId]:void 0;return`${e.entryId}:${o?.last_updated??o?.state??"missing"}`}).join("|")}_pageSize(){let e=this.config?.page_size??Ue;return Number.isFinite(e)?Math.max(1,Math.min(lt,Math.floor(e))):Ue}async _loadTransactions(e){if(!this.hass)return;let o=++this._requestId,r=e?this._transactions.length:0,s=this._selectedPeople(),i=this._selectedPersonId!=="all"&&s.length===1?s[0].entryId:void 0,c=this._selectedPersonId!=="all"&&s.length===1?s[0].coinAccountId:void 0;this._loading=!0,this._error="";try{let a=await this.hass.callWS({type:"routine_chores/coin_transactions",...i?{entry_id:i}:{},...c?{account_id:c}:{},offset:r,limit:this._pageSize()});if(o!==this._requestId)return;this._transactions=e?[...this._transactions,...a.transactions]:a.transactions,this._accounts=a.accounts??[],this._total=a.total}catch(a){if(o!==this._requestId)return;this._error=a instanceof Error?a.message:"Unable to load coin history"}finally{o===this._requestId&&(this._loading=!1)}}_handlePersonSelected(e){this._selectedPersonId!==e.detail.personId&&(this._selectedPersonId=e.detail.personId,this._transactions=[],this._total=0,this._loadTransactions(!1))}_personPaletteMap(){return ee(this._allRoutinePeople(),this.config?.person_colors)}_paletteFor(e){let r=this._personPaletteMap().get(e.deviceId)??"ocean";return b[r].accent}_timestamp(e){let o=new Date(e);return Number.isNaN(o.getTime())?e:new Intl.DateTimeFormat(void 0,{dateStyle:"medium",timeStyle:"short"}).format(o)}render(){if(!this.hass||!this.config)return p;let e=this._allPeople(),o=this._selectedPeople(),r=this._selectedPersonId==="all"||o.length!==1;if(e.length===0)return d`
        <ha-card>
          <div class="status">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `;let s=this._personPaletteMap(),i=new Map;for(let c of e){let a=this._accounts.find(l=>l.entry_id===c.entryId);a&&i.set(a.account_id,c)}return d`
      <ha-card>
        ${this.config.title?d`<div class="header">${this.config.title}</div>`:p}
        <div class="body">
          <rc-person-picker
            .people=${e}
            .personColorSchemes=${s}
            .selectedPersonId=${this._selectedPersonId}
            @person-selected=${this._handlePersonSelected}
          ></rc-person-picker>

          <div class="balances">
            ${o.map(c=>d`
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
          ${this._error?d`<div class="status error">${this._error}</div>`:p}
          ${this._transactions.length===0&&!this._loading?d`<div class="empty">No coin transactions yet.</div>`:d`
                <div class="transactions">
                  ${this._transactions.map(c=>{let a=i.get(c.account_id),l=a?this._paletteFor(a):"#70b9ba",u=c.amount>0?`+${c.amount}`:String(c.amount);return d`
                      <article
                        class="transaction"
                        style=${`--person-accent: ${l}`}
                      >
                        <div
                          class="amount ${c.amount>0?"positive":"negative"}"
                        >
                          ${u}
                        </div>
                        <div class="details">
                          ${r?d`<div class="person">
                                ${a?.name??c.person_name??"Former person"}
                              </div>`:p}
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
          ${this._loading?d`<div class="status">Loading coin history…</div>`:p}
          ${this._transactions.length<this._total?d`
                <button
                  class="load-more"
                  ?disabled=${this._loading}
                  @click=${()=>{this._loadTransactions(!0)}}
                >
                  Load older transactions
                </button>
              `:p}
        </div>
      </ha-card>
    `}_balanceFor(e){return this._accounts.find(o=>o.entry_id===e.entryId)?.balance??e.coinBalance??0}};O.properties={hass:{attribute:!1},config:{attribute:!1},_selectedPersonId:{state:!0},_transactions:{state:!0},_accounts:{state:!0},_total:{state:!0},_loading:{state:!0},_error:{state:!0}},O.styles=v`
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
  `;customElements.get("routine-chores-ledger-card")||customElements.define("routine-chores-ledger-card",O);var oe=window;oe.customCards=oe.customCards||[];oe.customCards.push({type:"routine-chores-card",name:"Routine Chores",description:"Daily chore widgets or a touch-friendly, time-of-day routine dashboard.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});oe.customCards.push({type:"routine-chores-ledger-card",name:"Routine Chores Coin Ledger",description:"Per-person coin balances and paginated transaction history.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});console.info("%c ROUTINE-CHORES-CARD %c 0.5.0 ","color: white; background: #4caf50; font-weight: 700;","color: #4caf50; background: white; font-weight: 700;");customElements.get("routine-chores-card")||customElements.define("routine-chores-card",k);export{P as DOMAIN,k as RoutineChoresCard,O as RoutineChoresLedgerCard};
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
