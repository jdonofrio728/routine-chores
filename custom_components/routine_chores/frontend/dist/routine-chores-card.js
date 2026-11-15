var O="routine_chores",le=["mon","tue","wed","thu","fri","sat","sun"],De={mon:"Mon",tue:"Tue",wed:"Wed",thu:"Thu",fri:"Fri",sat:"Sat",sun:"Sun"};function de(s=new Date){return le[(s.getDay()+6)%7]}function he(s){let e=s.filter(t=>le.includes(t));return e.length===0?"Not scheduled":e.length===7?"Every day":e.length===2&&e.includes("sat")&&e.includes("sun")?"Weekends":e.length===5&&!e.includes("sat")&&!e.includes("sun")?"Weekdays":e.map(t=>De[t]).join(", ")}var B=globalThis,F=B.ShadowRoot&&(B.ShadyCSS===void 0||B.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Y=Symbol(),pe=new WeakMap,T=class{constructor(e,t,o){if(this._$cssResult$=!0,o!==Y)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(F&&e===void 0){let o=t!==void 0&&t.length===1;o&&(e=pe.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),o&&pe.set(t,e))}return e}toString(){return this.cssText}},ue=s=>new T(typeof s=="string"?s:s+"",void 0,Y),v=(s,...e)=>{let t=s.length===1?s[0]:e.reduce((o,r,n)=>o+(i=>{if(i._$cssResult$===!0)return i.cssText;if(typeof i=="number")return i;throw Error("Value passed to 'css' function must be a 'css' function result: "+i+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+s[n+1],s[0]);return new T(t,s,Y)},me=(s,e)=>{if(F)s.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let o=document.createElement("style"),r=B.litNonce;r!==void 0&&o.setAttribute("nonce",r),o.textContent=t.cssText,s.appendChild(o)}},Q=F?s=>s:s=>s instanceof CSSStyleSheet?(e=>{let t="";for(let o of e.cssRules)t+=o.cssText;return ue(t)})(s):s;var{is:Le,defineProperty:Ne,getOwnPropertyDescriptor:Ie,getOwnPropertyNames:Me,getOwnPropertySymbols:He,getPrototypeOf:Ue}=Object,b=globalThis,fe=b.trustedTypes,Ve=fe?fe.emptyScript:"",ze=b.reactiveElementPolyfillSupport,R=(s,e)=>s,J={toAttribute(s,e){switch(e){case Boolean:s=s?Ve:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,e){let t=s;switch(e){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},ve=(s,e)=>!Le(s,e),ge={attribute:!0,type:String,converter:J,reflect:!1,useDefault:!1,hasChanged:ve};Symbol.metadata??(Symbol.metadata=Symbol("metadata")),b.litPropertyMetadata??(b.litPropertyMetadata=new WeakMap);var y=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??(this.l=[])).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ge){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let o=Symbol(),r=this.getPropertyDescriptor(e,o,t);r!==void 0&&Ne(this.prototype,e,r)}}static getPropertyDescriptor(e,t,o){let{get:r,set:n}=Ie(this.prototype,e)??{get(){return this[t]},set(i){this[t]=i}};return{get:r,set(i){let l=r?.call(this);n?.call(this,i),this.requestUpdate(e,l,o)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ge}static _$Ei(){if(this.hasOwnProperty(R("elementProperties")))return;let e=Ue(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(R("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(R("properties"))){let t=this.properties,o=[...Me(t),...He(t)];for(let r of o)this.createProperty(r,t[r])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[o,r]of t)this.elementProperties.set(o,r)}this._$Eh=new Map;for(let[t,o]of this.elementProperties){let r=this._$Eu(t,o);r!==void 0&&this._$Eh.set(r,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let o=new Set(e.flat(1/0).reverse());for(let r of o)t.unshift(Q(r))}else e!==void 0&&t.push(Q(e));return t}static _$Eu(e,t){let o=t.attribute;return o===!1?void 0:typeof o=="string"?o:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??(this._$EO=new Set)).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let o of t.keys())this.hasOwnProperty(o)&&(e.set(o,this[o]),delete this[o]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return me(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??(this.renderRoot=this.createRenderRoot()),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,o){this._$AK(e,o)}_$ET(e,t){let o=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,o);if(r!==void 0&&o.reflect===!0){let n=(o.converter?.toAttribute!==void 0?o.converter:J).toAttribute(t,o.type);this._$Em=e,n==null?this.removeAttribute(r):this.setAttribute(r,n),this._$Em=null}}_$AK(e,t){let o=this.constructor,r=o._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let n=o.getPropertyOptions(r),i=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:J;this._$Em=r;let l=i.fromAttribute(t,n.type);this[r]=l??this._$Ej?.get(r)??l,this._$Em=null}}requestUpdate(e,t,o,r=!1,n){if(e!==void 0){let i=this.constructor;if(r===!1&&(n=this[e]),o??(o=i.getPropertyOptions(e)),!((o.hasChanged??ve)(n,t)||o.useDefault&&o.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(i._$Eu(e,o))))return;this.C(e,t,o)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:o,reflect:r,wrapped:n},i){o&&!(this._$Ej??(this._$Ej=new Map)).has(e)&&(this._$Ej.set(e,i??t??this[e]),n!==!0||i!==void 0)||(this._$AL.has(e)||(this.hasUpdated||o||(t=void 0),this._$AL.set(e,t)),r===!0&&this._$Em!==e&&(this._$Eq??(this._$Eq=new Set)).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??(this.renderRoot=this.createRenderRoot()),this._$Ep){for(let[r,n]of this._$Ep)this[r]=n;this._$Ep=void 0}let o=this.constructor.elementProperties;if(o.size>0)for(let[r,n]of o){let{wrapped:i}=n,l=this[r];i!==!0||this._$AL.has(r)||l===void 0||this.C(r,void 0,n,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(o=>o.hostUpdate?.()),this.update(t)):this._$EM()}catch(o){throw e=!1,this._$EM(),o}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&(this._$Eq=this._$Eq.forEach(t=>this._$ET(t,this[t]))),this._$EM()}updated(e){}firstUpdated(e){}};y.elementStyles=[],y.shadowRootOptions={mode:"open"},y[R("elementProperties")]=new Map,y[R("finalized")]=new Map,ze?.({ReactiveElement:y}),(b.reactiveElementVersions??(b.reactiveElementVersions=[])).push("2.1.2");var L=globalThis,ye=s=>s,G=L.trustedTypes,_e=G?G.createPolicy("lit-html",{createHTML:s=>s}):void 0,Ee="$lit$",$=`lit$${Math.random().toFixed(9).slice(2)}$`,Se="?"+$,je=`<${Se}>`,A=document,N=()=>A.createComment(""),I=s=>s===null||typeof s!="object"&&typeof s!="function",se=Array.isArray,Ke=s=>se(s)||typeof s?.[Symbol.iterator]=="function",X=`[ 	
\f\r]`,D=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,be=/-->/g,$e=/>/g,w=RegExp(`>|${X}(?:([^\\s"'>=/]+)(${X}*=${X}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),we=/'/g,xe=/"/g,Ce=/^(?:script|style|textarea|title)$/i,ne=s=>(e,...t)=>({_$litType$:s,strings:e,values:t}),p=ne(1),it=ne(2),at=ne(3),E=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),Ae=new WeakMap,x=A.createTreeWalker(A,129);function ke(s,e){if(!se(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return _e!==void 0?_e.createHTML(e):e}var We=(s,e)=>{let t=s.length-1,o=[],r,n=e===2?"<svg>":e===3?"<math>":"",i=D;for(let l=0;l<t;l++){let a=s[l],h,c,d=-1,m=0;for(;m<a.length&&(i.lastIndex=m,c=i.exec(a),c!==null);)m=i.lastIndex,i===D?c[1]==="!--"?i=be:c[1]!==void 0?i=$e:c[2]!==void 0?(Ce.test(c[2])&&(r=RegExp("</"+c[2],"g")),i=w):c[3]!==void 0&&(i=w):i===w?c[0]===">"?(i=r??D,d=-1):c[1]===void 0?d=-2:(d=i.lastIndex-c[2].length,h=c[1],i=c[3]===void 0?w:c[3]==='"'?xe:we):i===xe||i===we?i=w:i===be||i===$e?i=D:(i=w,r=void 0);let g=i===w&&s[l+1].startsWith("/>")?" ":"";n+=i===D?a+je:d>=0?(o.push(h),a.slice(0,d)+Ee+a.slice(d)+$+g):a+$+(d===-2?l:g)}return[ke(s,n+(s[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),o]},M=class s{constructor({strings:e,_$litType$:t},o){let r;this.parts=[];let n=0,i=0,l=e.length-1,a=this.parts,[h,c]=We(e,t);if(this.el=s.createElement(h,o),x.currentNode=this.el.content,t===2||t===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(r=x.nextNode())!==null&&a.length<l;){if(r.nodeType===1){if(r.hasAttributes())for(let d of r.getAttributeNames())if(d.endsWith(Ee)){let m=c[i++],g=r.getAttribute(d).split($),W=/([.?@])?(.*)/.exec(m);a.push({type:1,index:n,name:W[2],strings:g,ctor:W[1]==="."?ee:W[1]==="?"?te:W[1]==="@"?oe:k}),r.removeAttribute(d)}else d.startsWith($)&&(a.push({type:6,index:n}),r.removeAttribute(d));if(Ce.test(r.tagName)){let d=r.textContent.split($),m=d.length-1;if(m>0){r.textContent=G?G.emptyScript:"";for(let g=0;g<m;g++)r.append(d[g],N()),x.nextNode(),a.push({type:2,index:++n});r.append(d[m],N())}}}else if(r.nodeType===8)if(r.data===Se)a.push({type:2,index:n});else{let d=-1;for(;(d=r.data.indexOf($,d+1))!==-1;)a.push({type:7,index:n}),d+=$.length-1}n++}}static createElement(e,t){let o=A.createElement("template");return o.innerHTML=e,o}};function C(s,e,t=s,o){if(e===E)return e;let r=o!==void 0?t._$Co?.[o]:t._$Cl,n=I(e)?void 0:e._$litDirective$;return r?.constructor!==n&&(r?._$AO?.(!1),n===void 0?r=void 0:(r=new n(s),r._$AT(s,t,o)),o!==void 0?(t._$Co??(t._$Co=[]))[o]=r:t._$Cl=r),r!==void 0&&(e=C(s,r._$AS(s,e.values),r,o)),e}var Z=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:o}=this._$AD,r=(e?.creationScope??A).importNode(t,!0);x.currentNode=r;let n=x.nextNode(),i=0,l=0,a=o[0];for(;a!==void 0;){if(i===a.index){let h;a.type===2?h=new H(n,n.nextSibling,this,e):a.type===1?h=new a.ctor(n,a.name,a.strings,this,e):a.type===6&&(h=new re(n,this,e)),this._$AV.push(h),a=o[++l]}i!==a?.index&&(n=x.nextNode(),i++)}return x.currentNode=A,r}p(e){let t=0;for(let o of this._$AV)o!==void 0&&(o.strings!==void 0?(o._$AI(e,o,t),t+=o.strings.length-2):o._$AI(e[t])),t++}},H=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,o,r){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=o,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=C(this,e,t),I(e)?e===u||e==null||e===""?(this._$AH!==u&&this._$AR(),this._$AH=u):e!==this._$AH&&e!==E&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Ke(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==u&&I(this._$AH)?this._$AA.nextSibling.data=e:this.T(A.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:o}=e,r=typeof o=="number"?this._$AC(e):(o.el===void 0&&(o.el=M.createElement(ke(o.h,o.h[0]),this.options)),o);if(this._$AH?._$AD===r)this._$AH.p(t);else{let n=new Z(r,this),i=n.u(this.options);n.p(t),this.T(i),this._$AH=n}}_$AC(e){let t=Ae.get(e.strings);return t===void 0&&Ae.set(e.strings,t=new M(e)),t}k(e){se(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,o,r=0;for(let n of e)r===t.length?t.push(o=new s(this.O(N()),this.O(N()),this,this.options)):o=t[r],o._$AI(n),r++;r<t.length&&(this._$AR(o&&o._$AB.nextSibling,r),t.length=r)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let o=ye(e).nextSibling;ye(e).remove(),e=o}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},k=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,o,r,n){this.type=1,this._$AH=u,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=n,o.length>2||o[0]!==""||o[1]!==""?(this._$AH=Array(o.length-1).fill(new String),this.strings=o):this._$AH=u}_$AI(e,t=this,o,r){let n=this.strings,i=!1;if(n===void 0)e=C(this,e,t,0),i=!I(e)||e!==this._$AH&&e!==E,i&&(this._$AH=e);else{let l=e,a,h;for(e=n[0],a=0;a<n.length-1;a++)h=C(this,l[o+a],t,a),h===E&&(h=this._$AH[a]),i||(i=!I(h)||h!==this._$AH[a]),h===u?e=u:e!==u&&(e+=(h??"")+n[a+1]),this._$AH[a]=h}i&&!r&&this.j(e)}j(e){e===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},ee=class extends k{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===u?void 0:e}},te=class extends k{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==u)}},oe=class extends k{constructor(e,t,o,r,n){super(e,t,o,r,n),this.type=5}_$AI(e,t=this){if((e=C(this,e,t,0)??u)===E)return;let o=this._$AH,r=e===u&&o!==u||e.capture!==o.capture||e.once!==o.once||e.passive!==o.passive,n=e!==u&&(o===u||r);r&&this.element.removeEventListener(this.name,this,o),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},re=class{constructor(e,t,o){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=o}get _$AU(){return this._$AM._$AU}_$AI(e){C(this,e)}};var Be=L.litHtmlPolyfillSupport;Be?.(M,H),(L.litHtmlVersions??(L.litHtmlVersions=[])).push("3.3.3");var Pe=(s,e,t)=>{let o=t?.renderBefore??e,r=o._$litPart$;if(r===void 0){let n=t?.renderBefore??null;o._$litPart$=r=new H(e.insertBefore(N(),n),n,void 0,t??{})}return r._$AI(s),r};var U=globalThis,f=class extends y{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){var t;let e=super.createRenderRoot();return(t=this.renderOptions).renderBefore??(t.renderBefore=e.firstChild),e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Pe(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return E}};f._$litElement$=!0,f.finalized=!0,U.litElementHydrateSupport?.({LitElement:f});var Fe=U.litElementPolyfillSupport;Fe?.({LitElement:f});(U.litElementVersions??(U.litElementVersions=[])).push("4.2.2");var Ge=["morning","evening","all_day"];function qe(s,e){let t=s.states[e];if(!t)return null;let o=t.attributes,r=Array.isArray(o.scheduled_days)?o.scheduled_days.filter(a=>typeof a=="string"):[],n=Ge.includes(o.time_of_day)?o.time_of_day:"all_day",i=typeof o.chore_name=="string"?o.chore_name:null,l=o.friendly_name??e;return{entityId:e,name:i??l,days:r,timeOfDay:n,scheduledToday:r.includes(de()),done:t.state==="on",lastDone:typeof o.last_done_date=="string"?o.last_done_date:null}}function ie(s){let e=[];return s.scheduledToday||e.push("Not scheduled today"),e.push(`Scheduled: ${he(s.days)}`),s.done?e.push("Done today ✓"):s.lastDone?e.push(`Last done: ${s.lastDone}`):e.push("Not done yet"),e.join(`
`)}function Ye(s){return Array.isArray(s)?s.some(e=>Array.isArray(e)&&e[0]===O):!1}function Qe(s,e){let t=e.trim().toLocaleLowerCase(),r=Object.values(s.states).find(n=>{if(!n.entity_id.startsWith("person."))return!1;let i=n.attributes.friendly_name;return typeof i=="string"&&i.trim().toLocaleLowerCase()===t})?.attributes.entity_picture;return typeof r=="string"?r:void 0}function ae(s,e){let t=Object.values(s.devices??{}).filter(n=>Ye(n.identifiers)),o=new Map;for(let[n,i]of Object.entries(s.entities??{})){if(!n.startsWith("switch.")||!i.device_id||i.disabled_by||i.hidden_by)continue;let l=o.get(i.device_id)??[];l.push(n),o.set(i.device_id,l)}let r=t.map(n=>{let i=n.name_by_user||n.name||"Unknown person",l=[];for(let c of o.get(n.id)??[]){let d=qe(s,c);d&&l.push(d)}let a=l.filter(c=>c.scheduledToday),h=Object.entries(s.entities??{}).reduce((c,[d,m])=>{if(c||!d.startsWith("binary_sensor.")||m.device_id!==n.id)return c;let g=s.states[d]?.attributes.todo_entity;return typeof g=="string"&&g.startsWith("todo.")?g:void 0},void 0);return{deviceId:n.id,name:i,avatarUrl:Qe(s,i),todoEntity:h,chores:l,todaysChores:a,doneCount:a.filter(c=>c.done).length}});if(e&&e.length>0){let n=e.map(i=>i.trim().toLowerCase());r=r.filter(i=>n.includes(i.name.toLowerCase()))}return r}var _={ocean:{label:"Ocean",accent:"#287c8e"},rose:{label:"Rose",accent:"#b54769"},sunshine:{label:"Sunshine",accent:"#a16a00"},violet:{label:"Violet",accent:"#7350a3"},forest:{label:"Forest",accent:"#397657"},sky:{label:"Sky",accent:"#366db1"}},Oe=[{value:"auto",label:"Automatic"},...Object.entries(_).map(([s,e])=>({value:s,label:e.label}))];function P(s){return typeof s=="string"&&s in _}function q(s){let e=Object.keys(_);return e[s%e.length]}var Je="custom:routine-chores-card",Xe=1e4;async function Ze(){if(customElements.get("ha-form"))return;let s=customElements.get("hui-tile-card");try{await s?.getConfigElement?.()}catch{}await Promise.race([customElements.whenDefined("ha-form"),new Promise(e=>setTimeout(e,Xe))])}async function Te(){return await Ze(),document.createElement("routine-chores-card-editor")}var et={title:"Title",layout:"Layout",hide_unscheduled:"Hide chores not scheduled today",persons:"Persons shown"},V=class extends f{constructor(){super(...arguments);this._computeLabel=t=>{let o=this._personColorFields().find(({field:r})=>r===t.name);return o?`${o.personName} color palette`:et[t.name]??t.name}}setConfig(t){this._config=t,this.requestUpdate()}_schema(){return[{name:"title",selector:{text:{}}},{name:"layout",selector:{select:{options:[{value:"people",label:"People"},{value:"routine",label:"Routine dashboard"}]}}},{name:"hide_unscheduled",selector:{boolean:{}}},{name:"persons",selector:{select:{multiple:!0,options:this._personOptions()}}},...this._personColorFields().map(({field:t})=>({name:t,selector:{select:{options:Oe}}}))]}_personColorFields(){return this._personOptions().map((t,o)=>({field:`person_color_${o}`,personName:t.value}))}_personOptions(){return this.hass?.devices?Object.values(this.hass.devices).filter(t=>(t.identifiers??[]).some(o=>Array.isArray(o)&&o[0]===O)).map(t=>{let o=t.name_by_user||t.name||t.id;return{value:o,label:o}}).sort((t,o)=>t.label.localeCompare(o.label)):[]}get _formValue(){let t=this._config??{},o={title:typeof t.title=="string"?t.title:"",layout:t.layout==="routine"?"routine":"people",hide_unscheduled:t.hide_unscheduled===!0,persons:Array.isArray(t.persons)?t.persons:[]};for(let{field:r,personName:n}of this._personColorFields()){let i=t.person_colors?.[n];o[r]=P(i)?i:"auto"}return o}_valueChanged(t){t.stopPropagation();let r=t.detail?.value??{},n={type:Je};typeof r.title=="string"&&r.title.trim()!==""&&(n.title=r.title.trim()),r.layout==="routine"&&(n.layout="routine"),r.hide_unscheduled===!0&&(n.hide_unscheduled=!0),Array.isArray(r.persons)&&r.persons.length>0&&(n.persons=r.persons.map(String));let i=this._personColorFields(),l=new Set(i.map(({personName:h})=>h)),a={};for(let[h,c]of Object.entries(this._config?.person_colors??{}))!l.has(h)&&P(c)&&(a[h]=c);for(let{field:h,personName:c}of i){let d=r[h];P(d)&&(a[c]=d)}Object.keys(a).length>0&&(n.person_colors=a),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:n},bubbles:!0,composed:!0}))}render(){return this._config?p`
      <ha-form
        .hass=${this.hass}
        .data=${this._formValue}
        .schema=${this._schema()}
        .computeLabel=${this._computeLabel}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `:u}};V.properties={hass:{attribute:!1}},V.styles=v`
    :host {
      display: block;
    }
  `;customElements.get("routine-chores-card-editor")||customElements.define("routine-chores-card-editor",V);var z=class extends f{constructor(){super(...arguments);this.mode="chip"}_toggle(){let t=this.chore;if(!this.hass||!t||!t.scheduledToday)return;let o=t.done?"turn_off":"turn_on";this.hass.callService("switch",o,{entity_id:t.entityId})}render(){let t=this.chore;if(!t)return u;let o=[this.mode,t.done?"done":"",t.scheduledToday?"":"unscheduled"].filter(Boolean).join(" ");return p`
      <button
        class=${o}
        @click=${this._toggle}
        ?disabled=${!t.scheduledToday}
        aria-pressed=${t.done}
        aria-label=${`${t.name}: ${ie(t)}`}
      >
        ${this.mode==="row"?p`<span class="check" aria-hidden="true">${t.done?"✓":u}</span>`:p`<span class="dot"></span>`}
        <span class="label">${t.name}</span>
      </button>
      <span class="tip" role="tooltip">${ie(t)}</span>
    `}};z.properties={hass:{attribute:!1},chore:{attribute:!1},mode:{type:String}},z.styles=v`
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
  `;customElements.get("rc-chore-chip")||customElements.define("rc-chore-chip",z);var j=class extends f{constructor(){super(...arguments);this.hideUnscheduled=!1;this.colorScheme="ocean"}render(){let t=this.person;if(!t)return u;let o=this.hideUnscheduled?t.chores.filter(i=>i.scheduledToday):t.chores,r=_[this.colorScheme]??_.ocean,n=u;return t.todaysChores.length===0?n=p`<span class="progress">Nothing scheduled today</span>`:t.doneCount===t.todaysChores.length?n=p`<span class="progress complete">All done ✓</span>`:n=p`<span class="progress">${t.doneCount} of ${t.todaysChores.length} done</span>`,p`
      <div class="person" style=${`--person-accent: ${r.accent}`}>
        <header>
          <span class="name">${t.name}</span>
          ${n}
        </header>
        ${o.length>0?p`
              <div class="chips">
                ${o.map(i=>p`
                    <rc-chore-chip .hass=${this.hass} .chore=${i}></rc-chore-chip>
                  `)}
              </div>
            `:p`<div class="empty">No chores to show today</div>`}
      </div>
    `}};j.properties={hass:{attribute:!1},person:{attribute:!1},hideUnscheduled:{type:Boolean},colorScheme:{type:String}},j.styles=v`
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
  `;customElements.get("rc-person-widget")||customElements.define("rc-person-widget",j);var Re=[{key:"morning",label:"Morning",icon:"☀️"},{key:"evening",label:"Evening",icon:"🌙"},{key:"all_day",label:"All Day",icon:"✨"}],K=class extends f{constructor(){super(...arguments);this.people=[];this.personColorSchemes=new Map;this._selectedPersonId="all";this._activeGroup=null;this._todoItems=new Map;this._todoLoading=new Set;this._todoErrors=new Map;this._todoVersions=new Map;this._todoPendingActions=new Set;this._todoQueuedRefresh=new Set}_dateLabel(){return new Intl.DateTimeFormat(void 0,{month:"short",day:"numeric"}).format(new Date)}_allSelected(){return this._selectedPersonId==="all"||!this.people.some(t=>t.deviceId===this._selectedPersonId)}_selectedPeople(){if(this._allSelected())return this.people;let t=this.people.find(o=>o.deviceId===this._selectedPersonId);return t?[t]:this.people}_todayChores(){let t=this._allSelected();return this._selectedPeople().flatMap(o=>o.todaysChores.map(r=>({person:o,chore:{...r,name:t?`${o.name}: ${r.name}`:r.name}})))}_personPalette(t){let o=this.people.findIndex(n=>n.deviceId===t.deviceId),r=this.personColorSchemes.get(t.deviceId)??q(o<0?0:o);return _[r]??_.ocean}_initials(t){return t.trim().split(/\s+/).slice(0,2).map(o=>o[0]??"").join("").toLocaleUpperCase()}_selectPerson(t){this._selectedPersonId=t}_toggleGroup(t){this._activeGroup=this._activeGroup===t?null:t}connectedCallback(){super.connectedCallback(),this._todoTimer=window.setInterval(()=>{for(let t of this.people)t.todoEntity&&this._loadTodoItems(t.todoEntity)},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._todoTimer!==void 0&&(clearInterval(this._todoTimer),this._todoTimer=void 0)}updated(t){(t.has("hass")||t.has("people"))&&this._refreshTodoLists()}_refreshTodoLists(){let t=this.hass;if(!t)return;let o=new Set(this.people.map(r=>r.todoEntity).filter(r=>!!r));for(let r of o){let n=t.states[r],i=typeof n?.last_updated=="string"?n.last_updated:n?.state??"missing";this._todoVersions.get(r)!==i&&(this._todoVersions.set(r,i),this._loadTodoItems(r))}}async _loadTodoItems(t,o=!1){let r=this.hass;if(!r)return;if(this._todoLoading.has(t)){o&&(this._todoQueuedRefresh=new Set(this._todoQueuedRefresh).add(t));return}this._todoLoading=new Set(this._todoLoading).add(t);let n=new Map(this._todoErrors);n.delete(t),this._todoErrors=n;try{let a=(await r.callService("todo","get_items",{entity_id:t,status:["needs_action","completed"]},void 0,!1,!0)).response?.[t]?.items,h=Array.isArray(a)?a.filter(c=>typeof c=="object"&&c!==null&&typeof c.uid=="string"&&typeof c.summary=="string"&&(c.status==="needs_action"||c.status==="completed")):[];this._todoItems=new Map(this._todoItems).set(t,h)}catch(i){let l=i instanceof Error?i.message:"Unable to load this TODO list.";this._todoErrors=new Map(this._todoErrors).set(t,l)}finally{let i=new Set(this._todoLoading);if(i.delete(t),this._todoLoading=i,this._todoQueuedRefresh.has(t)){let l=new Set(this._todoQueuedRefresh);l.delete(t),this._todoQueuedRefresh=l,this._loadTodoItems(t)}}}async _toggleTodo(t,o){let r=this.hass,n=`${t}:${o.uid}`;if(!(!r||this._todoPendingActions.has(n))){this._todoPendingActions=new Set(this._todoPendingActions).add(n);try{await r.callService("todo","update_item",{entity_id:t,item:o.uid,status:o.status==="completed"?"needs_action":"completed"}),await this._loadTodoItems(t,!0)}catch(i){let l=i instanceof Error?i.message:"Unable to update this TODO item.";this._todoErrors=new Map(this._todoErrors).set(t,l)}finally{let i=new Set(this._todoPendingActions);i.delete(n),this._todoPendingActions=i}}}_todoRows(){let t=this._allSelected();return this._selectedPeople().flatMap(o=>o.todoEntity?(this._todoItems.get(o.todoEntity)??[]).map(r=>({person:o,entityId:o.todoEntity,item:r,label:t?`${o.name}: ${r.summary}`:r.summary})):[])}_todoMessage(){let t=this._selectedPeople().map(o=>o.todoEntity).filter(o=>!!o);if(t.length===0)return"No TODO list linked";for(let o of t){let r=this._todoErrors.get(o);if(r)return`TODO list error: ${r}`}return t.some(o=>this._todoLoading.has(o))?"Loading TODO items…":"No TODO items"}render(){let t=this.people,o=this._allSelected(),r=this._todayChores(),n=this._todoRows(),i=r.filter(({chore:a})=>a.done).length,l=r.length>0?i/r.length*100:0;return p`
      <div class="dashboard">
        <div class="overview">
          <div class="date-row">
            <span class="date">${this._dateLabel()}</span>
            <span class="today">Today</span>
          </div>

          <div class="people" role="group" aria-label="Choose a person">
            <button
              class="person-choice ${o?"selected":""}"
              aria-pressed=${o}
              @click=${()=>this._selectPerson("all")}
            >
              <span class="avatar">All</span>
              <span class="person-name">All</span>
            </button>
            ${t.map(a=>{let h=this._personPalette(a);return p`
                <button
                  class="person-choice ${this._selectedPersonId===a.deviceId?"selected":""}"
                  style=${`--person-accent: ${h.accent}`}
                  aria-pressed=${this._selectedPersonId===a.deviceId}
                  @click=${()=>this._selectPerson(a.deviceId)}
                >
                  <span class="avatar">
                    ${a.avatarUrl?p`<img src=${a.avatarUrl} alt="" />`:this._initials(a.name)}
                  </span>
                  <span class="person-name">${a.name}</span>
                </button>
              `})}
          </div>

          <div class="progress-row">
            <div
              class="progress-track"
              role="progressbar"
              aria-label="Chore completion"
              aria-valuemin="0"
              aria-valuemax=${r.length}
              aria-valuenow=${i}
            >
              <div class="progress-fill" style=${`width: ${l}%`}></div>
              <span class="progress-label">${i}/${r.length}</span>
            </div>
            <span class="progress-text">${i} of ${r.length}</span>
          </div>
        </div>

        <div class="groups">
          <nav class="group-nav" aria-label="Filter routine sections">
            ${Re.map(a=>p`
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

          ${Re.filter(a=>this._activeGroup===null||this._activeGroup===a.key).map(a=>{let h=r.filter(({chore:c})=>c.timeOfDay===a.key);return p`
              <section class="group" data-category=${a.key}>
                <h2>
                  <span class="icon" aria-hidden="true">${a.icon}</span>
                  ${a.label}
                </h2>
                ${h.length>0?p`
                      <div class="chores">
                        ${h.map(({chore:c,person:d})=>p`
                            <rc-chore-chip
                              .hass=${this.hass}
                              .chore=${c}
                              style=${`--person-accent: ${this._personPalette(d).accent}`}
                              mode="row"
                            ></rc-chore-chip>
                          `)}
                      </div>
                    `:p`<div class="empty">No ${a.label.toLocaleLowerCase()} chores today</div>`}
              </section>
            `})}

          ${this._activeGroup===null||this._activeGroup==="todo"?p`
                <section class="group" data-category="todo">
                  <h2><span class="icon" aria-hidden="true">☑️</span>TODO</h2>
                  ${n.length>0?p`
                        <div class="chores">
                          ${n.map(({person:a,entityId:h,item:c,label:d})=>{let m=c.status==="completed",g=`${h}:${c.uid}`;return p`
                              <button
                                class="todo-row ${m?"done":""}"
                                style=${`--person-accent: ${this._personPalette(a).accent}`}
                                aria-pressed=${m}
                                aria-label=${`${d}: ${m?"completed":"not completed"}`}
                                ?disabled=${this._todoPendingActions.has(g)}
                                @click=${()=>this._toggleTodo(h,c)}
                              >
                                <span class="todo-check" aria-hidden="true">${m?"✓":u}</span>
                                <span class="todo-label">${d}</span>
                              </button>
                            `})}
                        </div>
                        ${[...new Set(this._selectedPeople().map(a=>a.todoEntity).filter(a=>!!a))].filter(a=>this._todoErrors.has(a)).map(a=>p`
                              <div class="todo-error" role="status">
                                TODO list error: ${this._todoErrors.get(a)}
                              </div>
                            `)}
                      `:p`<div class="empty">${this._todoMessage()}</div>`}
                </section>
              `:u}
        </div>
      </div>
    `}};K.properties={hass:{attribute:!1},people:{attribute:!1},personColorSchemes:{attribute:!1},_selectedPersonId:{state:!0},_activeGroup:{state:!0},_todoItems:{state:!0},_todoLoading:{state:!0},_todoErrors:{state:!0}},K.styles=v`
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
      border: 3px solid var(--person-accent, var(--routine-accent));
      border: 3px solid color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent)) 45%,
        var(--secondary-background-color, #eef1f1)
      );
      border-radius: 50%;
      background: var(--secondary-background-color, #eef1f1);
      background: color-mix(
        in srgb,
        var(--person-accent, var(--routine-accent)) 18%,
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
      border-color: var(--person-accent, var(--routine-accent));
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--person-accent, var(--routine-accent)) 30%, transparent);
    }
    .person-name {
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: center;
      font-size: 0.85em;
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
      .person-choice {
        flex-basis: 60px;
      }
      .avatar {
        width: 50px;
        height: 50px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        scroll-behavior: auto !important;
        transition-duration: 0.01ms !important;
      }
    }
  `;customElements.get("rc-routine-dashboard")||customElements.define("rc-routine-dashboard",K);var S=class extends f{constructor(){super(...arguments);this._lastDay=""}setConfig(t){if(!t||typeof t!="object")throw new Error("Invalid configuration");this.config=t}static async getConfigElement(){return Te()}static getStubConfig(){return{}}getCardSize(){let t=this.hass?ae(this.hass,this.config?.persons):[];if(this.config?.layout==="routine"){let o=t.reduce((r,n)=>r+n.todaysChores.length,0);return Math.max(8,6+o*1.5)}return Math.max(3,2+t.length*2)}connectedCallback(){super.connectedCallback(),this._lastDay=this._currentDay(),this._dayTimer=window.setInterval(()=>{let t=this._currentDay();t!==this._lastDay&&(this._lastDay=t,this.requestUpdate())},6e4)}disconnectedCallback(){super.disconnectedCallback(),this._dayTimer!==void 0&&(clearInterval(this._dayTimer),this._dayTimer=void 0)}_currentDay(){return new Date().toDateString()}render(){if(!this.hass||!this.config)return u;let t=ae(this.hass),o=this.config.persons?.map(i=>i.trim().toLowerCase()),r=o?.length?t.filter(i=>o.includes(i.name.toLowerCase())):t,n=new Map;return t.forEach((i,l)=>{let a=this.config?.person_colors?.[i.name];n.set(i.deviceId,P(a)?a:q(l))}),r.length===0?p`
        <ha-card>
          <div class="warning">
            No Routine Chores people found. Add a person in Settings →
            Devices &amp; Services → Routine Chores.
          </div>
        </ha-card>
      `:p`
      <ha-card>
        ${this.config.title?p`<div class="card-header">${this.config.title}</div>`:u}
        ${this.config.layout==="routine"?p`
              <rc-routine-dashboard
                .hass=${this.hass}
                .people=${r}
                .personColorSchemes=${n}
              ></rc-routine-dashboard>
            `:r.map(i=>{let l=n.get(i.deviceId)??"ocean";return p`
                <rc-person-widget
                  .hass=${this.hass}
                  .person=${i}
                  .hideUnscheduled=${this.config?.hide_unscheduled===!0}
                  .colorScheme=${l}
                ></rc-person-widget>
              `})}
      </ha-card>
    `}};S.properties={hass:{attribute:!1},config:{attribute:!1}},S.styles=v`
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
  `;customElements.get("routine-chores-card")||customElements.define("routine-chores-card",S);var ce=window;ce.customCards=ce.customCards||[];ce.customCards.push({type:"routine-chores-card",name:"Routine Chores",description:"Daily chore widgets or a touch-friendly, time-of-day routine dashboard.",preview:!0,documentationURL:"https://github.com/jdonofrio728/routine-chores"});console.info("%c ROUTINE-CHORES-CARD %c 0.3.3 ","color: white; background: #4caf50; font-weight: 700;","color: #4caf50; background: white; font-weight: 700;");customElements.get("routine-chores-card")||customElements.define("routine-chores-card",S);export{O as DOMAIN,S as RoutineChoresCard};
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
