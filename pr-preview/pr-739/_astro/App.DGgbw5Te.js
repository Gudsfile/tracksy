const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["_astro/LabView.BxaHghTf.js","_astro/useDebouncedValue.DcY8k2qU.js","_astro/react-dom.Dzvs_FaS.js","_astro/InsightCard.BEXyYE8u.js","_astro/getDB.CZSWZFLE.js","_astro/devBus.DRONl0Hn.js","_astro/constants.th95jnuK.js","_astro/plot.BKDQkcC1.js","_astro/ChatView.DRYezENc.js","_astro/assistant-config.--wmh5ya.js","_astro/preload-helper.CfSFJYVj.js","_astro/QueryView.C2a9KEHz.js"])))=>i.map(i=>d[i]);
import{a as e,c as t,d as n,f as r,i,l as a,n as o,o as s,r as c,t as l,u}from"./InsightCard.BEXyYE8u.js";import{n as d}from"./react-dom.Dzvs_FaS.js";import{$ as f,A as p,B as ee,C as m,D as te,E as ne,F as re,G as ie,H as ae,I as h,J as oe,K as se,L as ce,M as le,N as ue,O as de,P as fe,Q as pe,R as me,S as he,T as ge,U as _e,V as ve,W as ye,X as be,Y as xe,Z as Se,_ as Ce,a as g,b as we,c as Te,d as Ee,et as De,f as Oe,g as ke,h as Ae,i as je,j as Me,k as Ne,l as Pe,m as Fe,n as Ie,nt as Le,o as Re,p as ze,q as Be,r as Ve,rt as He,s as Ue,t as _,tt as We,u as Ge,v as Ke,w as qe,x as Je,y as Ye,z as Xe}from"./getDB.CZSWZFLE.js";import{t as Ze}from"./devBus.DRONl0Hn.js";import{a as Qe,i as $e,n as et,o as v,r as y,t as tt}from"./constants.th95jnuK.js";import{a as b,c as x,i as nt,n as rt,o as it,r as at,s as S,t as ot}from"./useDebouncedValue.DcY8k2qU.js";import{a as st,c as C,i as ct,l as w,n as lt,o as ut,s as dt,t as ft,u as pt}from"./preload-helper.CfSFJYVj.js";function mt(e){if(!e||e.length<=0)return function(e){return!0};let t=``,n=e.filter(e=>e===e);return n.length>0&&(t=`
    switch (x) {${n.map(e=>`
        case ${ht(e)}:`).join(``)}
            return false;
    }`),e.length!==n.length&&(t=`if (x !== x) return false;
${t}`),Function(`x`,`${t}
return true;`)}function ht(e){return typeof e==`bigint`?`${f(e)}n`:f(e)}function gt(e,t){let n=Math.ceil(e)*t-1;return(n-n%64+64||64)/t}function _t(e,t=0){return e.length>=t?e.subarray(0,t):De(new e.constructor(t),e,0)}var T=class{constructor(e,t=0,n=1){this.length=Math.ceil(t/n),this.buffer=new e(this.length),this.stride=n,this.BYTES_PER_ELEMENT=e.BYTES_PER_ELEMENT,this.ArrayType=e}get byteLength(){return Math.ceil(this.length*this.stride)*this.BYTES_PER_ELEMENT}get reservedLength(){return this.buffer.length/this.stride}get reservedByteLength(){return this.buffer.byteLength}set(e,t){return this}append(e){return this.set(this.length,e)}reserve(e){if(e>0){this.length+=e;let t=this.stride,n=this.length*t,r=this.buffer.length;n>=r&&this._resize(gt(r===0?+n:n*2,this.BYTES_PER_ELEMENT))}return this}flush(e=this.length){e=gt(e*this.stride,this.BYTES_PER_ELEMENT);let t=_t(this.buffer,e);return this.clear(),t}clear(){return this.length=0,this.buffer=new this.ArrayType,this}_resize(e){return this.buffer=_t(this.buffer,e)}},E=class extends T{last(){return this.get(this.length-1)}get(e){return this.buffer[e]}set(e,t){return this.reserve(e-this.length+1),this.buffer[e*this.stride]=t,this}},vt=class extends E{constructor(){super(Uint8Array,0,1/8),this.numValid=0}get numInvalid(){return this.length-this.numValid}get(e){return this.buffer[e>>3]>>e%8&1}set(e,t){let{buffer:n}=this.reserve(e-this.length+1),r=e>>3,i=e%8,a=n[r]>>i&1;return t?a===0&&(n[r]|=1<<i,++this.numValid):a===1&&(n[r]&=~(1<<i),--this.numValid),this}clear(){return this.numValid=0,super.clear()}},yt=class extends E{constructor(e){super(e.OffsetArrayType,1,1)}append(e){return this.set(this.length-1,e)}set(e,t){let n=this.length-1,r=this.reserve(e-n+1).buffer;return n<e++&&n>=0&&r.fill(r[n],n,e),r[e]=r[e-1]+t,this}flush(e=this.length-1){return e>this.length&&this.set(e-1,this.BYTES_PER_ELEMENT>4?BigInt(0):0),super.flush(e+1)}},D=class{static throughNode(e){throw Error(`"throughNode" not available in this environment`)}static throughDOM(e){throw Error(`"throughDOM" not available in this environment`)}constructor({type:e,nullValues:t}){this.length=0,this.finished=!1,this.type=e,this.children=[],this.nullValues=t,this.stride=pe(e),this._nulls=new vt,t&&t.length>0&&(this._isValid=mt(t))}toVector(){return new Ue([this.flush()])}get ArrayType(){return this.type.ArrayType}get nullCount(){return this._nulls.numInvalid}get numChildren(){return this.children.length}get byteLength(){let e=0,{_offsets:t,_values:n,_nulls:r,_typeIds:i,children:a}=this;return t&&(e+=t.byteLength),n&&(e+=n.byteLength),r&&(e+=r.byteLength),i&&(e+=i.byteLength),a.reduce((e,t)=>e+t.byteLength,e)}get reservedLength(){return this._nulls.reservedLength}get reservedByteLength(){let e=0;return this._offsets&&(e+=this._offsets.reservedByteLength),this._values&&(e+=this._values.reservedByteLength),this._nulls&&(e+=this._nulls.reservedByteLength),this._typeIds&&(e+=this._typeIds.reservedByteLength),this.children.reduce((e,t)=>e+t.reservedByteLength,e)}get valueOffsets(){return this._offsets?this._offsets.buffer:null}get values(){return this._values?this._values.buffer:null}get nullBitmap(){return this._nulls?this._nulls.buffer:null}get typeIds(){return this._typeIds?this._typeIds.buffer:null}append(e){return this.set(this.length,e)}isValid(e){return this._isValid(e)}set(e,t){return this.setValid(e,this.isValid(t))&&this.setValue(e,t),this}setValue(e,t){this._setValue(this,e,t)}setValid(e,t){return this.length=this._nulls.set(e,+t).length,t}addChild(e,t=`${this.numChildren}`){throw Error(`Cannot append children to non-nested type "${this.type}"`)}getChildAt(e){return this.children[e]||null}flush(){let e,t,n,r,{type:i,length:a,nullCount:o,_typeIds:s,_offsets:c,_values:l,_nulls:u}=this;(t=s?.flush(a))?r=c?.flush(a):e=(r=c?.flush(a))?l?.flush(c.last()):l?.flush(a),o>0&&(n=u?.flush(a));let d=this.children.map(e=>e.flush());return this.clear(),Ge({type:i,length:a,nullCount:o,children:d,child:d[0],data:e,typeIds:t,nullBitmap:n,valueOffsets:r})}finish(){this.finished=!0;for(let e of this.children)e.finish();return this}clear(){var e,t,n,r;this.length=0,(e=this._nulls)==null||e.clear(),(t=this._values)==null||t.clear(),(n=this._offsets)==null||n.clear(),(r=this._typeIds)==null||r.clear();for(let e of this.children)e.clear();return this}};D.prototype.length=1,D.prototype.stride=1,D.prototype.children=null,D.prototype.finished=!1,D.prototype.nullValues=null,D.prototype._isValid=()=>!0;var O=class extends D{constructor(e){super(e),this._values=new E(this.ArrayType,0,this.stride)}setValue(e,t){let n=this._values;return n.reserve(e-n.length+1),super.setValue(e,t)}},k=class extends D{constructor(e){super(e),this._pendingLength=0,this._offsets=new yt(e.type)}setValue(e,t){let n=this._pending||=new Map,r=n.get(e);r&&(this._pendingLength-=r.length),this._pendingLength+=t instanceof Ee?t[Oe].length:t.length,n.set(e,t)}setValid(e,t){return super.setValid(e,t)?!0:((this._pending||=new Map).set(e,void 0),!1)}clear(){return this._pendingLength=0,this._pending=void 0,super.clear()}flush(){return this._flush(),super.flush()}finish(){return this._flush(),super.finish()}_flush(){let e=this._pending,t=this._pendingLength;return this._pendingLength=0,this._pending=void 0,e&&e.size>0&&this._flushPending(e,t),this}},bt=class extends k{constructor(e){super(e),this._values=new T(Uint8Array)}get byteLength(){let e=this._pendingLength+this.length*4;return this._offsets&&(e+=this._offsets.byteLength),this._values&&(e+=this._values.byteLength),this._nulls&&(e+=this._nulls.byteLength),e}setValue(e,t){return super.setValue(e,We(t))}_flushPending(e,t){let n=this._offsets,r=this._values.reserve(t).buffer,i=0;for(let[t,a]of e)if(a===void 0)n.set(t,0);else{let e=a.length;r.set(a,i),n.set(t,e),i+=e}}},xt=class extends k{constructor(e){super(e),this._values=new T(Uint8Array)}get byteLength(){let e=this._pendingLength+this.length*4;return this._offsets&&(e+=this._offsets.byteLength),this._values&&(e+=this._values.byteLength),this._nulls&&(e+=this._nulls.byteLength),e}setValue(e,t){return super.setValue(e,We(t))}_flushPending(e,t){let n=this._offsets,r=this._values.reserve(t).buffer,i=0;for(let[t,a]of e)if(a===void 0)n.set(t,BigInt(0));else{let e=a.length;r.set(a,i),n.set(t,BigInt(e)),i+=e}}},St=class extends D{constructor(e){super(e),this._values=new vt}setValue(e,t){this._values.set(e,+t)}},A=class extends O{};A.prototype._setValue=ze;var Ct=class extends A{};Ct.prototype._setValue=Fe;var wt=class extends A{};wt.prototype._setValue=Ae;var Tt=class extends O{};Tt.prototype._setValue=ke;var Et=class extends D{constructor({type:e,nullValues:t,dictionaryHashFunction:n}){super({type:new ee(e.dictionary,e.indices,e.id,e.isOrdered)}),this._nulls=null,this._dictionaryOffset=0,this._keysToIndices=Object.create(null),this.indices=L({type:this.type.indices,nullValues:t}),this.dictionary=L({type:this.type.dictionary,nullValues:null}),typeof n==`function`&&(this.valueToKey=n)}get values(){return this.indices.values}get nullCount(){return this.indices.nullCount}get nullBitmap(){return this.indices.nullBitmap}get byteLength(){return this.indices.byteLength+this.dictionary.byteLength}get reservedLength(){return this.indices.reservedLength+this.dictionary.reservedLength}get reservedByteLength(){return this.indices.reservedByteLength+this.dictionary.reservedByteLength}isValid(e){return this.indices.isValid(e)}setValid(e,t){let n=this.indices;return t=n.setValid(e,t),this.length=n.length,t}setValue(e,t){let n=this._keysToIndices,r=this.valueToKey(t),i=n[r];return i===void 0&&(n[r]=i=this._dictionaryOffset+this.dictionary.append(t).length-1),this.indices.setValue(e,i)}flush(){let e=this.type,t=this._dictionary,n=this.dictionary.toVector(),r=this.indices.flush().clone(e);return r.dictionary=t?t.concat(n):n,this.finished||(this._dictionaryOffset+=n.length),this._dictionary=r.dictionary,this.clear(),r}finish(){return this.indices.finish(),this.dictionary.finish(),this._dictionaryOffset=0,this._keysToIndices=Object.create(null),super.finish()}clear(){return this.indices.clear(),this.dictionary.clear(),super.clear()}valueToKey(e){return typeof e==`string`?e:`${e}`}},Dt=class extends O{};Dt.prototype._setValue=he;var Ot=class extends D{setValue(e,t){let[n]=this.children,r=e*this.stride;for(let e=-1,i=t.length;++e<i;)n.set(r+e,t[e])}addChild(e,t=`0`){if(this.numChildren>0)throw Error(`FixedSizeListBuilder can only have one child.`);let n=this.children.push(e);return this.type=new ve(this.type.listSize,new g(t,e.type,!0)),n}},j=class extends O{setValue(e,t){this._values.set(e,t)}},kt=class extends j{setValue(e,t){super.setValue(e,h(t))}},At=class extends j{},jt=class extends j{},M=class extends O{};M.prototype._setValue=qe;var Mt=class extends M{};Mt.prototype._setValue=m;var Nt=class extends M{};Nt.prototype._setValue=ge;var N=class extends O{};N.prototype._setValue=Ce;var Pt=class extends N{};Pt.prototype._setValue=Je;var Ft=class extends N{};Ft.prototype._setValue=Ye;var It=class extends N{};It.prototype._setValue=Ke;var Lt=class extends N{};Lt.prototype._setValue=we;var P=class extends O{setValue(e,t){this._values.set(e,t)}},Rt=class extends P{},zt=class extends P{},Bt=class extends P{},Vt=class extends P{},Ht=class extends P{},Ut=class extends P{},Wt=class extends P{},Gt=class extends P{},Kt=class extends k{constructor(e){super(e),this._offsets=new yt(e.type)}addChild(e,t=`0`){if(this.numChildren>0)throw Error(`ListBuilder can only have one child.`);return this.children[this.numChildren]=e,this.type=new ie(new g(t,e.type,!0)),this.numChildren-1}_flushPending(e){let t=this._offsets,[n]=this.children;for(let[r,i]of e)if(i===void 0)t.set(r,0);else{let e=i,a=e.length,o=t.set(r,a).buffer[r];for(let t=-1;++t<a;)n.set(o+t,e[t])}}},qt=class extends k{set(e,t){return super.set(e,t)}setValue(e,t){let n=t instanceof Map?t:new Map(Object.entries(t)),r=this._pending||=new Map,i=r.get(e);i&&(this._pendingLength-=i.size),this._pendingLength+=n.size,r.set(e,n)}addChild(e,t=`${this.numChildren}`){if(this.numChildren>0)throw Error(`ListBuilder can only have one child.`);return this.children[this.numChildren]=e,this.type=new se(new g(t,e.type,!0),this.type.keysSorted),this.numChildren-1}_flushPending(e){let t=this._offsets,[n]=this.children;for(let[r,i]of e)if(i===void 0)t.set(r,0);else{let{[r]:e,[r+1]:a}=t.set(r,i.size).buffer;for(let t of i.entries())if(n.set(e,t),++e>=a)break}}},Jt=class extends D{setValue(e,t){}setValid(e,t){return this.length=Math.max(e+1,this.length),t}},Yt=class extends D{setValue(e,t){let{children:n,type:r}=this;switch(Array.isArray(t)||t.constructor){case!0:return r.children.forEach((r,i)=>n[i].set(e,t[i]));case Map:return r.children.forEach((r,i)=>n[i].set(e,t.get(r.name)));default:return r.children.forEach((r,i)=>n[i].set(e,t[r.name]))}}setValid(e,t){return super.setValid(e,t)||this.children.forEach(n=>n.setValid(e,t)),t}addChild(e,t=`${this.numChildren}`){let n=this.children.push(e);return this.type=new oe([...this.type.children,new g(t,e.type,!0)]),n}},F=class extends O{};F.prototype._setValue=Me;var Xt=class extends F{};Xt.prototype._setValue=re;var Zt=class extends F{};Zt.prototype._setValue=ue;var Qt=class extends F{};Qt.prototype._setValue=le;var $t=class extends F{};$t.prototype._setValue=fe;var I=class extends O{};I.prototype._setValue=ne;var en=class extends I{};en.prototype._setValue=p;var tn=class extends I{};tn.prototype._setValue=de;var nn=class extends I{};nn.prototype._setValue=te;var rn=class extends I{};rn.prototype._setValue=Ne;var an=class extends D{constructor(e){super(e),this._typeIds=new E(Int8Array,0,1),typeof e.valueToChildTypeId==`function`&&(this._valueToChildTypeId=e.valueToChildTypeId)}get typeIdToChildIndex(){return this.type.typeIdToChildIndex}append(e,t){return this.set(this.length,e,t)}set(e,t,n){return n===void 0&&(n=this._valueToChildTypeId(this,t,e)),this.setValue(e,t,n),this}setValue(e,t,n){this._typeIds.set(e,n);let r=this.type.typeIdToChildIndex[n];this.children[r]?.set(e,t)}addChild(e,t=`${this.children.length}`){let n=this.children.push(e),{type:{children:r,mode:i,typeIds:a}}=this,o=[...r,new g(t,e.type)];return this.type=new be(i,[...a,n],o),n}_valueToChildTypeId(e,t,n){throw Error("Cannot map UnionBuilder value to child typeId. Pass the `childTypeId` as the second argument to unionBuilder.append(), or supply a `valueToChildTypeId` function as part of the UnionBuilder constructor options.")}},on=class extends an{},sn=class extends an{constructor(e){super(e),this._offsets=new E(Int32Array)}setValue(e,t,n){let r=this._typeIds.set(e,n).buffer[e],i=this.getChildAt(this.type.typeIdToChildIndex[r]),a=this._offsets.set(e,i.length).buffer[e];i?.set(a,t)}},cn=class extends k{constructor(e){super(e),this._values=new T(Uint8Array)}get byteLength(){let e=this._pendingLength+this.length*4;return this._offsets&&(e+=this._offsets.byteLength),this._values&&(e+=this._values.byteLength),this._nulls&&(e+=this._nulls.byteLength),e}setValue(e,t){return super.setValue(e,Le(t))}_flushPending(e,t){}};cn.prototype._flushPending=bt.prototype._flushPending;var ln=class extends k{constructor(e){super(e),this._values=new T(Uint8Array)}get byteLength(){let e=this._pendingLength+this.length*4;return this._offsets&&(e+=this._offsets.byteLength),this._values&&(e+=this._values.byteLength),this._nulls&&(e+=this._nulls.byteLength),e}setValue(e,t){return super.setValue(e,Le(t))}_flushPending(e,t){}};ln.prototype._flushPending=xt.prototype._flushPending;var un=new class extends ce{visitNull(){return Jt}visitBool(){return St}visitInt(){return P}visitInt8(){return Rt}visitInt16(){return zt}visitInt32(){return Bt}visitInt64(){return Vt}visitUint8(){return Ht}visitUint16(){return Ut}visitUint32(){return Wt}visitUint64(){return Gt}visitFloat(){return j}visitFloat16(){return kt}visitFloat32(){return At}visitFloat64(){return jt}visitUtf8(){return cn}visitLargeUtf8(){return ln}visitBinary(){return bt}visitLargeBinary(){return xt}visitFixedSizeBinary(){return Dt}visitDate(){return A}visitDateDay(){return Ct}visitDateMillisecond(){return wt}visitTimestamp(){return F}visitTimestampSecond(){return Xt}visitTimestampMillisecond(){return Zt}visitTimestampMicrosecond(){return Qt}visitTimestampNanosecond(){return $t}visitTime(){return I}visitTimeSecond(){return en}visitTimeMillisecond(){return tn}visitTimeMicrosecond(){return nn}visitTimeNanosecond(){return rn}visitDecimal(){return Tt}visitList(){return Kt}visitStruct(){return Yt}visitUnion(){return an}visitDenseUnion(){return sn}visitSparseUnion(){return on}visitDictionary(){return Et}visitInterval(){return M}visitIntervalDayTime(){return Mt}visitIntervalYearMonth(){return Nt}visitDuration(){return N}visitDurationSecond(){return Pt}visitDurationMillisecond(){return Ft}visitDurationMicrosecond(){return It}visitDurationNanosecond(){return Lt}visitFixedSizeList(){return Ot}visitMap(){return qt}};function L(e){let t=e.type,n=new(un.getVisitFn(t)())(e);if(t.children&&t.children.length>0){let r=e.children||[],i={nullValues:e.nullValues},a=Array.isArray(r)?((e,t)=>r[t]||i):(({name:e})=>r[e]||i);for(let[e,r]of t.children.entries()){let{type:t}=r,i=a(r,e);n.children.push(L(Object.assign(Object.assign({},i),{type:t})))}}return n}function dn(e,t){if(e instanceof Pe||e instanceof Ue||e.type instanceof Xe||ArrayBuffer.isView(e))return Te(e);let n=[...pn({type:t??R(e),nullValues:[null]})(e)],r=n.length===1?n[0]:n.reduce((e,t)=>e.concat(t));return Xe.isDictionary(r.type)?r.memoize():r}function fn(e){let t=dn(e),n=new Ie(new Re(t.type.children),t.data[0]);return new Ve(n)}function R(e){if(e.length===0)return new Be;let t=0,n=0,r=0,i=0,a=0,o=0,s=0,c=0;for(let l of e)if(l==null)++t;else{switch(typeof l){case`bigint`:++o;continue;case`boolean`:++s;continue;case`number`:++i;continue;case`string`:++a;continue;case`object`:Array.isArray(l)?++n:Object.prototype.toString.call(l)===`[object Date]`?++c:++r;continue}throw TypeError(`Unable to infer Vector type from input values, explicit type declaration expected.`)}if(i+t===e.length)return new ae;if(a+t===e.length)return new ee(new Se,new _e);if(o+t===e.length)return new ye;if(s+t===e.length)return new me;if(c+t===e.length)return new xe;if(n+t===e.length){let t=e,n=R(t[t.findIndex(e=>e!=null)]);if(t.every(e=>e==null||je(n,R(e))))return new ie(new g(``,n,!0))}else if(r+t===e.length){let t=new Map;for(let n of e)for(let e of Object.keys(n))!t.has(e)&&n[e]!=null&&t.set(e,new g(e,R([n[e]]),!0));return new oe([...t.values()])}throw TypeError(`Unable to infer Vector type from input values, explicit type declaration expected.`)}function pn(e){let{queueingStrategy:t=`count`}=e,{highWaterMark:n=t===`bytes`?2**14:1/0}=e,r=t===`bytes`?`byteLength`:`length`;return function*(t){let i=0,a=L(e);for(let e of t)a.append(e)[r]>=n&&++i&&(yield a.toVector());(a.finish().length>0||i===0)&&(yield a.toVector())}}var z=d();function mn(e){return hn(e)&&typeof e.ts==`string`&&typeof e.ms_played==`number`&&typeof e.track_name==`string`&&typeof e.artist_name==`string`&&typeof e.album_name==`string`}function hn(e){return typeof e.track_uri==`string`}function gn(e){return e.ms_played>=3e4}var B=class{experimental=!1;validateFile(e){return this.filePattern.test(e.name)}validate(e){return e.filter(mn)}filter(e){return e.filter(gn)}async processFile(e){let t=performance.now(),n=await this.readFile(e),r=this.transform(n),i=this.validate(r),a=this.filter(i);return Ze.emit(`stream:parsed`,{provider:this.name,recordCount:a.length,durationMs:performance.now()-t}),a}},_n=`_apple_music_tmp.csv`,vn=class extends B{name=`apple-music`;displayName=`Apple Music`;acceptedFormats=`ZIP/CSV`;filePattern=/^Apple Music Play Activity\.csv$/i;fileContentType=`text/csv`;experimental=!0;async readFile(e){let t=await e.arrayBuffer(),{db:n,conn:r}=await _();await n.registerFileBuffer(_n,new Uint8Array(t));try{return(await r.query(`SELECT * FROM read_csv('${_n}', header=true)`)).toArray().map(e=>e.toJSON())}finally{await n.dropFile(_n)}}transform(e){return e.filter(e=>e[`Media Type`]===`AUDIO`&&e[`Container Origin Type`]!==`STREAM_RADIO_STATION`).map(e=>{let t=e[`Event Start Timestamp`],n=t instanceof Date?t.toISOString():typeof t==`number`||typeof t==`bigint`?new Date(Number(t)).toISOString():String(t??``),r=Number(e[`Play Duration Milliseconds`])||0;return{track_uri:`apple-music:${String(e[`Song Name`]??``)}`,track_name:String(e[`Song Name`]??``),artist_name:`Unknown Artist`,album_name:e[`Album Name`]==null?`Unknown Album`:String(e[`Album Name`]),ts:n,ms_played:Math.max(0,r),platform:e[`Device Type`]==null?`Unknown Device`:String(e[`Device Type`])}})}},yn=`_custom_tmp.csv`,bn=class extends B{name=`custom`;displayName=`Custom`;acceptedFormats=`CSV`;filePattern=/^tracksy-custom\.csv$/i;fileContentType=`text/csv`;async readFile(e){let t=await e.arrayBuffer(),{db:n,conn:r}=await _();await n.registerFileBuffer(yn,new Uint8Array(t));try{return(await r.query(`SELECT * FROM read_csv('${yn}', header=true, all_varchar=true)`)).toArray().map(e=>e.toJSON())}catch(e){throw Error(`Failed to parse custom CSV. Check that the file has all required columns: ts, track_name, artist_name, album_name, ms_played, track_uri, platform.`,{cause:e})}finally{await n.dropFile(yn)}}transform(e){return e.flatMap(e=>{let t=e.ts==null?void 0:String(e.ts),n=e.track_uri==null?void 0:String(e.track_uri);return t===void 0||n===void 0?[]:[{ts:t,track_uri:n,track_name:String(e.track_name??`Unknown Track`),artist_name:String(e.artist_name??`Unknown Artist`),album_name:String(e.album_name??`Unknown Album`),ms_played:Math.max(0,Number(e.ms_played)||0),platform:String(e.platform??`Unknown Device`)}]})}},xn=`10_listeningHistory`,Sn=`_deezer_tmp.xlsx`,Cn=class extends B{name=`deezer`;displayName=`Deezer`;acceptedFormats=`XLSX`;filePattern=/^deezer-data_\d+\.xlsx$/i;fileContentType=`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`;async readFile(e){let t=await e.arrayBuffer(),{db:n,conn:r}=await _();await n.registerFileBuffer(Sn,new Uint8Array(t));try{return(await r.query(`SELECT * FROM read_xlsx('${Sn}', sheet='${xn}')`)).toArray().map(e=>e.toJSON())}catch(e){throw Error(`Failed to read Deezer export: sheet "${xn}" not found. Make sure the file is a valid Deezer listening history export.`,{cause:e})}finally{await n.dropFile(Sn)}}transform(e){return e.map(e=>{let t=Number(e[`Listening Time`])||0,n=t>0?t*1e3:0;return{track_uri:e.ISRC,track_name:e[`Song Title`],artist_name:e.Artist,album_name:e[`Album Title`],ts:e.Date.replace(` `,`T`)+`Z`,ms_played:n,ip_addr:e[`IP Address`],platform:e[`Platform Name`]}})}},wn=`_jellyfin_tmp.csv`,Tn=class extends B{name=`jellyfin`;displayName=`JellyFin`;acceptedFormats=`CSV`;filePattern=/^playback_report\.csv$/i;fileContentType=`text/csv`;experimental=!0;async readFile(e){let t=await e.arrayBuffer(),{db:n,conn:r}=await _();await n.registerFileBuffer(wn,new Uint8Array(t));try{return(await r.query(`SELECT * FROM read_csv('${wn}', header=true)`)).toArray().map(e=>e.toJSON())}finally{await n.dropFile(wn)}}transform(e){return e.filter(e=>e.ItemType===`Audio`).map(e=>{let t=Number(e.PlayDuration);return{track_uri:`jellyfin:${e.ItemId}`,track_name:e.ItemName,artist_name:``,album_name:``,ts:e.DateCreated instanceof Date?e.DateCreated.toISOString():typeof e.DateCreated==`number`||typeof e.DateCreated==`bigint`?new Date(Number(e.DateCreated)).toISOString():String(e.DateCreated).replace(` `,`T`)+`Z`,ms_played:t>0?t*1e3:0,platform:e.ClientName}})}},En=[new class extends B{name=`spotify`;displayName=`Spotify`;acceptedFormats=`ZIP/JSON`;filePattern=/^Streaming_History_Audio_\d{4}(-\d{4})?(_\d+)?\.json$/i;fileContentType=`application/json`;async readFile(e){let t=await e.text(),n=JSON.parse(t);if(!Array.isArray(n))throw Error(`Expected JSON array of streaming records`);return n}transform(e){return e.map(({spotify_track_uri:e,master_metadata_track_name:t,master_metadata_album_artist_name:n,master_metadata_album_album_name:r,...i})=>({...i,track_uri:e,track_name:t,artist_name:n,album_name:r}))}},new Cn,new vn,new bn,new Tn],Dn=En.map(e=>e.fileContentType);function On(e){for(let t of En)if(t.validateFile(e))return t}var kn=e=>Dn.some(t=>t===e.type);function An(){return En.filter(e=>!e.experimental).map(e=>`${e.displayName} (${e.acceptedFormats})`)}var jn=`application/zip`,Mn=e=>e.type===jn,V=He();function Nn({handleDrop:e,handleDragOver:t,handleFileUpload:n,contentTypeAccepted:r,contentTypeAcceptedMessage:i}){return(0,V.jsx)(`div`,{children:(0,V.jsxs)(`div`,{className:`flex flex-col items-center justify-center p-6 border border-2 border-dashed border-gray-300/60 dark:border-slate-700/50 text-gray-900 dark:text-gray-200 rounded-lg bg-gray-100 dark:bg-slate-800/50 hover:bg-gray-200 dark:hover:bg-slate-700/50 transition-all cursor-pointer`,onDrop:e,"aria-label":`dropzone`,onDragOver:t,children:[(0,V.jsx)(`input`,{type:`file`,className:`hidden`,id:`fileInput`,"aria-label":`upload file`,onChange:n,accept:r}),(0,V.jsxs)(`label`,{htmlFor:`fileInput`,className:`text-sm cursor-pointer text-center`,children:[`Drag and drop or click to upload your music streaming data files`,(0,V.jsx)(`br`,{}),i]})]})})}var Pn=e=>{let t=new DataTransfer;return e.forEach(e=>t.items.add(e)),t.files},Fn=Symbol(`Comlink.proxy`),In=Symbol(`Comlink.endpoint`),Ln=Symbol(`Comlink.releaseProxy`),Rn=Symbol(`Comlink.finalizer`),H=Symbol(`Comlink.thrown`),zn=e=>typeof e==`object`&&!!e||typeof e==`function`,Bn=new Map([[`proxy`,{canHandle:e=>zn(e)&&e[Fn],serialize(e){let{port1:t,port2:n}=new MessageChannel;return Vn(e,t),[n,[n]]},deserialize:e=>(e.start(),Un(e))}],[`throw`,{canHandle:e=>zn(e)&&H in e,serialize({value:e}){let t;return t=e instanceof Error?{isError:!0,value:{message:e.message,name:e.name,stack:e.stack}}:{isError:!1,value:e},[t,[]]},deserialize(e){throw e.isError?Object.assign(Error(e.value.message),e.value):e.value}}]]);function Vn(e,t=globalThis,n=[`*`]){t.addEventListener(`message`,(function r(i){if(!i||!i.data)return;if(!function(e,t){for(let n of e)if(t===n||n===`*`||n instanceof RegExp&&n.test(t))return!0;return!1}(n,i.origin))return void console.warn(`Invalid origin '${i.origin}' for comlink proxy`);let{id:a,type:o,path:s}=Object.assign({path:[]},i.data),c=(i.data.argumentList||[]).map(q),l;try{let t=s.slice(0,-1).reduce(((e,t)=>e[t]),e),n=s.reduce(((e,t)=>e[t]),e);switch(o){case`GET`:l=n;break;case`SET`:t[s.slice(-1)[0]]=q(i.data.value),l=!0;break;case`APPLY`:l=n.apply(t,c);break;case`CONSTRUCT`:l=Jn(new n(...c));break;case`ENDPOINT`:{let{port1:t,port2:n}=new MessageChannel;Vn(e,n),l=function(e,t){return qn.set(e,t),e}(t,[t])}break;case`RELEASE`:l=void 0;break;default:return}}catch(e){l={value:e,[H]:0}}Promise.resolve(l).catch((e=>({value:e,[H]:0}))).then((n=>{let[i,s]=K(n);t.postMessage(Object.assign(Object.assign({},i),{id:a}),s),o===`RELEASE`&&(t.removeEventListener(`message`,r),Hn(t),Rn in e&&typeof e[Rn]==`function`&&e[Rn]())})).catch((e=>{let[n,r]=K({value:TypeError(`Unserializable return value`),[H]:0});t.postMessage(Object.assign(Object.assign({},n),{id:a}),r)}))})),t.start&&t.start()}function Hn(e){(function(e){return e.constructor.name===`MessagePort`})(e)&&e.close()}function Un(e,t){return Gn(e,[],t)}function U(e){if(e)throw Error(`Proxy has been released and is not useable`)}function Wn(e){return J(e,{type:`RELEASE`}).then((()=>{Hn(e)}))}var W=new WeakMap,G=`FinalizationRegistry`in globalThis&&new FinalizationRegistry((e=>{let t=(W.get(e)||0)-1;W.set(e,t),t===0&&Wn(e)}));function Gn(e,t=[],n=function(){}){let r=!1,i=new Proxy(n,{get(n,a){if(U(r),a===Ln)return()=>{(function(e){G&&G.unregister(e)})(i),Wn(e),r=!0};if(a===`then`){if(t.length===0)return{then:()=>i};let n=J(e,{type:`GET`,path:t.map((e=>e.toString()))}).then(q);return n.then.bind(n)}return Gn(e,[...t,a])},set(n,i,a){U(r);let[o,s]=K(a);return J(e,{type:`SET`,path:[...t,i].map((e=>e.toString())),value:o},s).then(q)},apply(n,i,a){U(r);let o=t[t.length-1];if(o===In)return J(e,{type:`ENDPOINT`}).then(q);if(o===`bind`)return Gn(e,t.slice(0,-1));let[s,c]=Kn(a);return J(e,{type:`APPLY`,path:t.map((e=>e.toString())),argumentList:s},c).then(q)},construct(n,i){U(r);let[a,o]=Kn(i);return J(e,{type:`CONSTRUCT`,path:t.map((e=>e.toString())),argumentList:a},o).then(q)}});return function(e,t){let n=(W.get(t)||0)+1;W.set(t,n),G&&G.register(e,t,e)}(i,e),i}function Kn(e){let t=e.map(K);return[t.map((e=>e[0])),(n=t.map((e=>e[1])),Array.prototype.concat.apply([],n))];var n}var qn=new WeakMap;function Jn(e){return Object.assign(e,{[Fn]:!0})}function K(e){for(let[t,n]of Bn)if(n.canHandle(e)){let[r,i]=n.serialize(e);return[{type:`HANDLER`,name:t,value:r},i]}return[{type:`RAW`,value:e},qn.get(e)||[]]}function q(e){switch(e.type){case`HANDLER`:return Bn.get(e.name).deserialize(e.value);case`RAW`:return e.value}}function J(e,t,n){return new Promise((r=>{let i=[,,,,].fill(0).map((()=>Math.floor(Math.random()*(2**53-1)).toString(16))).join(`-`);e.addEventListener(`message`,(function t(n){n.data&&n.data.id&&n.data.id===i&&(e.removeEventListener(`message`,t),r(n.data))})),e.start&&e.start(),e.postMessage(Object.assign({id:i},t),n)}))}var Yn=class{constructor(e,t,n,r,i){this._name=e,this._size=t,this._path=n,this._lastModified=r,this._archiveRef=i}get name(){return this._name}get size(){return this._size}get lastModified(){return this._lastModified}extract(){return this._archiveRef.extractSingleFile(this._path)}};function Xn(e){if(e instanceof File||e instanceof Yn||e===null)return e;let t={};for(let n of Object.keys(e))t[n]=Xn(e[n]);return t}function Zn(e,t=``){let n=[];for(let r of Object.keys(e))e[r]instanceof File||e[r]instanceof Yn||e[r]===null?n.push({file:e[r]||r,path:t}):n.push(...Zn(e[r],`${t}${r}/`));return n}function Qn(e,t){let n=t.split(`/`);n[n.length-1]===``&&n.pop();let r=e,i=null;for(let e of n)r[e]=r[e]||{},i=r,r=r[e];return[i,n[n.length-1]]}var $n=class{constructor(e,t,n){this._content={},this._processed=0,this.file=e,this.client=t,this.worker=n}open(){return this._content={},this._processed=0,new Promise(((e,t)=>{this.client.open(this.file,Jn((()=>{e(this)})))}))}async close(){var e;(e=this.worker)==null||e.terminate(),this.worker=null,this.client=null,this.file=null}async hasEncryptedData(){return await this.client.hasEncryptedData()}async usePassword(e){await this.client.usePassword(e)}async setLocale(e){await this.client.setLocale(e)}async getFilesObject(){return this._processed>0?Promise.resolve().then((()=>this._content)):((await this.client.listFiles()).forEach((e=>{let[t,n]=Qn(this._content,e.path);e.type===`FILE`&&(t[n]=new Yn(e.fileName,e.size,e.path,e.lastModified,this))})),this._processed=1,Xn(this._content))}getFilesArray(){return this.getFilesObject().then((e=>Zn(e)))}async extractSingleFile(e){if(this.worker===null)throw Error(`Archive already closed`);let t=await this.client.extractSingleFile(e);return new File([t.fileData],t.fileName,{type:`application/octet-stream`,lastModified:t.lastModified/1e6})}async extractFiles(e=void 0){var t;return this._processed>1?Promise.resolve().then((()=>this._content)):((await this.client.extractFiles()).forEach((t=>{let[n,r]=Qn(this._content,t.path);t.type===`FILE`&&(n[r]=new File([t.fileData],t.fileName,{type:`application/octet-stream`}),e!==void 0&&setTimeout(e.bind(null,{file:n[r],path:t.path})))})),this._processed=2,(t=this.worker)==null||t.terminate(),Xn(this._content))}},er,tr;(function(e){e.SEVEN_ZIP=`7zip`,e.AR=`ar`,e.ARBSD=`arbsd`,e.ARGNU=`argnu`,e.ARSVR4=`arsvr4`,e.BIN=`bin`,e.BSDTAR=`bsdtar`,e.CD9660=`cd9660`,e.CPIO=`cpio`,e.GNUTAR=`gnutar`,e.ISO=`iso`,e.ISO9660=`iso9660`,e.MTREE=`mtree`,e.MTREE_CLASSIC=`mtree-classic`,e.NEWC=`newc`,e.ODC=`odc`,e.OLDTAR=`oldtar`,e.PAX=`pax`,e.PAXR=`paxr`,e.POSIX=`posix`,e.PWB=`pwb`,e.RAW=`raw`,e.RPAX=`rpax`,e.SHAR=`shar`,e.SHARDUMP=`shardump`,e.USTAR=`ustar`,e.V7TAR=`v7tar`,e.V7=`v7`,e.WARC=`warc`,e.XAR=`xar`,e.ZIP=`zip`})(er||={}),function(e){e.B64ENCODE=`b64encode`,e.BZIP2=`bzip2`,e.COMPRESS=`compress`,e.GRZIP=`grzip`,e.GZIP=`gzip`,e.LRZIP=`lrzip`,e.LZ4=`lz4`,e.LZIP=`lzip`,e.LZMA=`lzma`,e.LZOP=`lzop`,e.UUENCODE=`uuencode`,e.XZ=`xz`,e.ZSTD=`zstd`,e.NONE=`none`}(tr||={});var Y=class e{static init(t=null){return e._options=t||{},e._options}static async open(t){let n=e.getWorker(e._options);return await new $n(t,await e.getClient(n,e._options),n).open()}static async write({files:t,outputFileName:n,compression:r,format:i,passphrase:a=null}){let o=e.getWorker(e._options),s=await(await e.getClient(o,e._options)).writeArchive(t,r,i,a);return o.terminate(),new File([s],n,{type:`application/octet-stream`})}static getWorker(e){return e.getWorker?e.getWorker():new Worker(e.workerUrl||new URL(`/tracksy/pr-preview/pr-739/_astro/worker-bundle.Dx5mKZOL.js`,``+import.meta.url),{type:`module`})}static async getClient(e,t){let n=t.createClient?.call(t,e)||Un(e),{promise:r,resolve:i}=Promise.withResolvers(),a=await new n(Jn((()=>{i()})));return await r,a}};Y._options={},Promise.withResolvers||(Promise.withResolvers=function(){var e,t,n=new this((function(n,r){e=n,t=r}));return{resolve:e,reject:t,promise:n}});var nr=`/tracksy/pr-preview/pr-739/_astro/worker-bundle.Dx5mKZOL.js`;async function rr(e){return Y.init({workerUrl:nr}),await Y.open(e)}var ir=[`__MACOSX`];function ar(e){return ir.some(t=>e.startsWith(t))}function or(e){return e.name.toLowerCase().endsWith(`.zip`)}async function sr(e){let t=await(await rr(e)).extractFiles(),n=Object.entries(t).filter(([e])=>!ar(e)).flatMap(([,e])=>e instanceof File?[e]:Object.values(e)).filter(e=>!ar(e.name)),r=[];for(let e of n)if(or(e)){let t=await sr(e);r.push(...t)}else r.push(e);return r}var X={UNSUPPORTED_CONTENT_TYPE:`One or more files have an unsupported content type`,NO_FILES_IN_ARCHIVE:`No files found in the archive`,NO_VALID_RECORDS:`No valid stream records found`,NO_FILE_TO_PROCESS:`No file to process`};function cr(e){let t=e instanceof Error?e.message:``;return t===X.UNSUPPORTED_CONTENT_TYPE?`Unsupported file type. Supported: ${An().join(`, `)}.`:t===X.NO_FILES_IN_ARCHIVE?`The ZIP archive is empty or unreadable.`:t===X.NO_VALID_RECORDS?`No streaming export recognized. Supported: ${An().join(`, `)}.`:t===X.NO_FILE_TO_PROCESS?`No file received. Try again.`:`Upload failed. Check the file and try again.`}function lr({onSuccess:e,onFail:t}){let n=e=>{if(Array.from(e).filter(e=>kn(e)||Mn(e)).length!==e.length)throw Error(X.UNSUPPORTED_CONTENT_TYPE)},r=async e=>{let t=await sr(e);if(t.length===0)throw Error(X.NO_FILES_IN_ARCHIVE);return Pn(t)};return{uploadFiles:async i=>{try{n(i),e(i.length===1&&Mn(i[0])?await r(i[0]):i)}catch(e){console.error(`Error while processing files:`,e),t(e)}}}}function ur({handleValidatedFiles:e,onFail:t=()=>{}}){let{uploadFiles:n}=lr({onSuccess:t=>e(t),onFail:t}),r=async e=>{let t=e.target.files;t!==null&&(console.debug(`Uploaded files:`,Array.from(t)),await n(t))},i=async e=>{e.preventDefault();let t=e.dataTransfer.files;console.debug(`Dragged in files:`,Array.from(t)),await n(t)},a=e=>{e.preventDefault()},o=[...Dn,jn].join(`,`),s=An(),c=(0,V.jsxs)(V.Fragment,{children:[`Only `,(0,V.jsx)(`strong`,{children:s.join(`, `)}),` are accepted`]});return(0,V.jsx)(Nn,{handleDrop:i,handleDragOver:a,handleFileUpload:r,contentTypeAccepted:o,contentTypeAcceptedMessage:c})}var dr=[[et,`select
    ts::date as stream_date,
    count(*)::double as stream_count,
    sum(ms_played)::double as ms_played
from \${table}
where ts is not null
group by ts::date
order by stream_date
`],[tt,`select
    artist_name,
    min(year(ts::date))::integer as first_year
from \${table}
where
    artist_name is not null
    and ts is not null
group by artist_name
`],[$e,`with ordered as (
    select
        ts,
        ms_played,
        lag(ts) over (order by ts) as prev_ts
    from \${table}
    where ts is not null
),

session_starts as (
    select
        ts,
        ms_played,
        case
            when
                prev_ts is null
                or date_diff('minute', prev_ts::timestamp, ts::timestamp) > 15
                then 1
            else 0
        end as is_new_session
    from ordered
),

session_ids as (
    select
        ts,
        ms_played,
        sum(is_new_session)
            over (order by ts rows unbounded preceding)
        as session_id
    from session_starts
)

select
    session_id,
    count(*)::double as track_count,
    sum(ms_played)::double as duration_ms,
    min(ts) as session_start,
    max(ts) as session_end
from session_ids
group by session_id
having count(*) > 1
order by session_start
`],[Qe,`select
    min(ts::datetime) as min_datetime,
    max(ts::datetime) as max_datetime
from \${table}
`]],fr=1+dr.length;async function pr(e,t=Intl.DateTimeFormat().resolvedOptions().timeZone,n){await e.query(`CREATE OR REPLACE TABLE ${v} AS SELECT * EXCLUDE (ts), (ts::TIMESTAMP AT TIME ZONE 'UTC' AT TIME ZONE '${t}') AS ts FROM ${y}`),n?.(`Computing statistics…`,Math.round(1/fr*100));for(let[t,[r,i]]of dr.entries())await e.query(`CREATE OR REPLACE TABLE ${r} AS
${i.replaceAll("${table}",v)}`),n?.(`Computing statistics…`,Math.round((t+2)/fr*100))}async function mr(e,t){if(e.length<1)throw console.error(`No file to process`),Error(`No file to process`);let n=[],r=Array.from(e);for(let[e,i]of r.entries()){console.debug(`File ${i.name} is being processed.`),t?.(`Parsing records…`,Math.round(e/r.length*50));let a=On(i);if(!a){console.warn(`File ${i.name} does not match any known provider. Skipping.`);continue}console.debug(`File ${i.name} detected as ${a.displayName} format.`);let o=await a.processFile(i);n.push(...o)}if(t?.(`Parsing records…`,50),n.length===0)throw console.error(`No valid stream records found`),Error(`No valid stream records found`);let i=fn(n),{conn:o}=await _();t?.(`Loading into database…`,50),await o.query(`DROP TABLE IF EXISTS ${y}`),console.debug(`Table ${y} dropped.`),await o.insertArrowTable(i,{name:y,create:!0}),console.debug(`Table ${y} created with ${n.length} records.`),t?.(`Loading into database…`,70),await pr(o,void 0,(e,n)=>t?.(`Computing statistics…`,70+Math.round(n*.3))),a()}function hr({stage:e,percent:t,showLabel:n=!0}){return(0,V.jsxs)(`div`,{className:`w-full max-w-sm mx-auto flex flex-col gap-2`,children:[n&&(0,V.jsx)(`p`,{className:`text-sm text-center text-gray-500 dark:text-slate-400`,children:e}),(0,V.jsx)(`div`,{role:`progressbar`,"aria-label":e,"aria-valuenow":t,"aria-valuemin":0,"aria-valuemax":100,className:`h-2 rounded-full bg-gray-200 dark:bg-slate-700 overflow-hidden`,children:(0,V.jsx)(`div`,{className:`h-full rounded-full bg-gradient-brand transition-all duration-300 ease-out`,style:{width:`${t}%`}})})]})}function gr({label:e,tooltip:t,handleClick:n}){return(0,V.jsx)(`button`,{type:`button`,title:t,className:`px-4 py-2 rounded-lg bg-gray-100 dark:bg-slate-800/50 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-gray-300/60 dark:border-slate-700/50 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-all duration-200`,onClick:n,children:(0,V.jsx)(`span`,{className:`whitespace-nowrap`,children:e})})}function _r({label:e,tooltip:t}){return(0,V.jsx)(`a`,{href:`https://github.com/Gudsfile/tracksy?tab=readme-ov-file#%EF%B8%8F-download-your-data`,title:t,target:`_blank`,rel:`noopener noreferrer`,className:`flex items-center justify-center px-4 py-2 rounded-lg bg-gray-100 dark:bg-slate-800/50 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-gray-300/60 dark:border-slate-700/50 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-all duration-200`,children:(0,V.jsx)(`span`,{className:`whitespace-nowrap`,children:e})})}async function vr(e,t){t?.(`Fetching demo data…`,0);let n=await fetch(e.toString());if(!n.ok)throw Error(`Failed to fetch demo data: ${n.statusText}`);let r=await n.blob(),i=e.pathname.split(`/`).pop()||`streaming_data.json`,o=new File([r],i,{type:`application/json`});t?.(`Fetching demo data…`,25);let s=On(o);if(!s)throw Error(`No provider found for the demo data URL`);t?.(`Parsing records…`,25);let c=await s.processFile(o);if(c.length===0)throw Error(`No valid stream records found in demo data`);t?.(`Parsing records…`,50);let l=fn(c),{conn:u}=await _();t?.(`Loading into database…`,50),await u.query(`DROP TABLE IF EXISTS ${y}`),await u.insertArrowTable(l,{name:y,create:!0}),t?.(`Loading into database…`,70),await pr(u,void 0,(e,n)=>t?.(`Computing statistics…`,70+Math.round(n*.3))),a()}function yr({onFail:e}={}){let[t,n]=(0,z.useState)(!1),[r,i]=(0,z.useState)(null),a=(0,z.useMemo)(()=>{let e=`https://huggingface.co/datasets/tracksy/synthetic-datasets/resolve/main/datasets/spotify/Streaming_History_Audio_2006_25000.json`;try{return new URL(e)}catch{console.warn(`Invalid PUBLIC_DEMO_JSON_URL environment variable:`,{url:e});return}},[]);return{isDemoReady:t,handleDemoButtonClick:async()=>{if(n(!1),i(null),a)try{await vr(a,(e,t)=>i({stage:e,percent:t})),n(!0)}catch(t){console.error(`Failed to load demo data:`,t),n(!1),e?.(t)}finally{i(null)}},demoJsonUrl:a,demoProgress:r}}function br({initialDb:e=null}={}){let[t,n]=(0,z.useState)(e),[r,i]=(0,z.useState)(null),[a,o]=(0,z.useState)(null),[s,c]=(0,z.useState)(0);(0,z.useEffect)(()=>{if(e)return;let t=!0;return o(null),i(null),_(e=>{t&&i(e)}).then(e=>{t&&n(e)}).catch(e=>{t&&(console.error(`Failed to initialize DuckDB:`,e),o(e instanceof Error?e:Error(String(e))))}),()=>{t=!1}},[e,s]);let l=(0,z.useCallback)(()=>c(e=>e+1),[]);return{db:t,stage:r?.stage??null,percent:r?.percent??null,error:a,retry:l}}var xr=112,Sr=xr*.62;function Cr({still:e}){let t=[`absolute bottom-1 h-3 w-3/4 rounded-[50%] border-2`,`border-slate-300 dark:border-slate-600`,e?`hidden`:`animate-duck-ripple motion-reduce:hidden`].join(` `);return(0,V.jsxs)(`div`,{"aria-hidden":`true`,className:`relative flex items-end justify-center ${e?`opacity-60 grayscale`:``}`,style:{width:xr,height:xr},children:[(0,V.jsx)(`div`,{className:t}),(0,V.jsx)(`div`,{className:`${t} [animation-delay:1.2s]`}),(0,V.jsx)(`span`,{className:`relative leading-none ${e?``:`animate-duck-bob motion-reduce:animate-none`}`,style:{fontSize:Sr},children:`🦆`})]})}function wr({stage:e,percent:t=null,error:n=null,onRetry:r}){return(0,V.jsxs)(`div`,{className:`flex flex-col items-center justify-center gap-4 py-8 animate-fade-in motion-reduce:animate-none`,children:[(0,V.jsx)(Cr,{still:n!==null}),n?(0,V.jsxs)(`div`,{role:`alert`,className:`flex flex-col items-center gap-3 text-center`,children:[(0,V.jsx)(`p`,{className:`text-gray-700 dark:text-slate-300`,children:`The database engine failed to start.`}),r&&(0,V.jsx)(`button`,{type:`button`,onClick:r,className:`rounded-lg bg-gradient-brand px-4 py-2 text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple`,children:`Retry`}),n.message&&(0,V.jsxs)(`details`,{className:`max-w-md text-sm text-gray-500 dark:text-slate-400`,children:[(0,V.jsx)(`summary`,{className:`cursor-pointer`,children:`Details`}),(0,V.jsx)(`p`,{className:`mt-1 font-mono break-words text-left`,children:n.message})]})]}):(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(`p`,{role:`status`,className:`text-gray-600 dark:text-slate-300`,children:e}),t!==null&&(0,V.jsx)(hr,{stage:e,percent:t,showLabel:!1})]})]})}var Tr=`with artist_streams as (
    select
        artist_name as artist,
        count(*) as stream_count
    from \${table}
    where
        artist_name is not null
        and \${year_condition}
    group by artist_name
),

ranked_artists as (
    select
        artist,
        stream_count,
        row_number() over (order by stream_count desc) as rank
    from artist_streams
),

totals as (
    select
        sum(stream_count) as total,
        sum(stream_count) filter (where rank <= 5) as top5,
        sum(stream_count) filter (where rank <= 10) as top10,
        sum(stream_count) filter (where rank <= 20) as top20
    from ranked_artists
)

select
    coalesce(top5::double / nullif(total, 0) * 100, 0) as top5_pct,
    coalesce(top10::double / nullif(total, 0) * 100, 0) as top10_pct,
    coalesce(top20::double / nullif(total, 0) * 100, 0) as top20_pct
from totals
`;function Er(e){let t=b(e);return Tr.replaceAll("${table}",v).replaceAll("${year_condition}",t)}var Dr=({data:t,isLoading:n})=>(0,V.jsx)(e,{title:`Focus Mode`,emoji:`🎯`,isLoading:n,question:`Is my listening concentrated on just a few artists?`,children:t?.top5_pct?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(`div`,{className:`text-sm text-gray-600 dark:text-gray-400 mb-4`,children:`Share of listening time for your top artists`}),(0,V.jsx)(`ul`,{className:`space-y-3`,role:`list`,children:[{label:`Top 5`,value:t.top5_pct},{label:`Top 10`,value:t.top10_pct},{label:`Top 20`,value:t.top20_pct}].map(e=>(0,V.jsx)(`li`,{role:`listitem`,children:(0,V.jsx)(w,{label:e.label,value:`${e.value.toFixed(1)}%`,valueColor:`text-brand-blue`,pct:e.value,barColor:`bg-brand-blue`})},e.label))})]}):(0,V.jsx)(i,{})});function Or({year:e}){let{data:t,isLoading:n}=S({query:Er(e),year:e});return(0,V.jsx)(Dr,{data:t,isLoading:n})}var kr=`select
    count(*) filter (
        where hour(ts::timestamp) >= 6 and hour(ts::timestamp) < 12
    )::double as morning,
    count(*) filter (
        where hour(ts::timestamp) >= 12 and hour(ts::timestamp) < 18
    )::double as afternoon,
    count(*) filter (
        where hour(ts::timestamp) >= 18 and hour(ts::timestamp) < 22
    )::double as evening,
    count(*) filter (
        where hour(ts::timestamp) >= 22 or hour(ts::timestamp) < 6
    )::double as night,
    count(*)::double as total
from \${table}
where \${year_condition}
`;function Ar(e){let t=b(e);return kr.replaceAll("${table}",v).replaceAll("${year_condition}",t)}var jr=({data:t,isLoading:n})=>{let r=t?[{label:`Morning`,value:t.morning,emoji:`🥣`,time:`6‑11h`},{label:`Afternoon`,value:t.afternoon,emoji:`🧃`,time:`12‑17h`},{label:`Evening`,value:t.evening,emoji:`🫒`,time:`18‑21h`},{label:`Night`,value:t.night,emoji:`🫐`,time:`22‑5h`}]:[],a=t?.total??0,o=e=>a?e/a*100:0,s=r.length?r.reduce((e,t)=>e.value>t.value?e:t):null;return(0,V.jsx)(e,{title:`Daily Vibes`,emoji:`⏰`,isLoading:n,question:`What time of day do I listen the most?`,children:t?.total?(0,V.jsxs)(V.Fragment,{children:[s&&(0,V.jsx)(C,{label:s.label,sublabel:`${s.value?.toLocaleString()} streams`,emoji:s.emoji}),(0,V.jsx)(`ul`,{className:`space-y-3`,role:`list`,children:r.map(e=>(0,V.jsx)(`li`,{role:`listitem`,children:(0,V.jsx)(w,{label:`${e.label} (${e.time})`,value:`${o(e.value).toFixed(1)}%`,pct:o(e.value),barColor:`bg-brand-purple`})},e.label))})]}):(0,V.jsx)(i,{})})};function Mr({year:e}){let{data:t,isLoading:n}=S({query:Ar(e),year:e});return(0,V.jsx)(jr,{data:t,isLoading:n})}var Nr=`with
max_date as (
    select min(ts) as max_date
    from (
        select max(ts::date) as ts
        from \${table}
        union
        (select '\${ year}-12-31'::date as ts)
    )
),

selected_tracks as (
    select *
    from \${table}
    where \${year_condition}
),

date_range as (
    select count(*) as total_days
    from
        generate_series(
            '\${ year}-01-01'::date,
            (select max_date from max_date),
            interval 1 day
        ) as t (d)
),

listening_days_count as (
    select count(distinct ts::date) as days_with_streams
    from selected_tracks
),

listening_days as (
    (select distinct ts::date as stream_date from selected_tracks)
    union
    (select '\${ year}-01-01'::date - 1 as stream_date)
    union
    (select max_date + 1 as stream_date from max_date)
),

gaps as (
    select
        date_diff(
            'day',
            lag(stream_date) over (order by stream_date),
            stream_date
        ) - 1 as gap
    from listening_days
),

max_gap as (
    select max(gap) as longest_pause_days
    from gaps
)

select
    listening_days_count.days_with_streams::double as days_with_streams,
    date_range.total_days::double as total_days,
    coalesce(max_gap.longest_pause_days, 0)::double as longest_pause_days
from listening_days_count, date_range, max_gap
`;function Pr(e){let t=b(e),n=Nr.replaceAll("${table}",v).replaceAll("${year_condition}",t);return n=e===void 0?n.replaceAll("'${ year}-12-31'::date",`(select max(ts::date) from ${v})`).replaceAll("'${ year}-01-01'::date",`(select min(ts::date) from ${v})`):n.replaceAll("${ year}",String(e))}function Fr(e){return e>=80?{label:`Constant`,color:`text-green-600 dark:text-green-400`,strokeColor:`stroke-green-500`,emoji:`🔥`}:e>=40?{label:`Regular`,color:`text-yellow-600 dark:text-yellow-400`,strokeColor:`stroke-yellow-500`,emoji:`✨`}:{label:`Occasional`,color:`text-gray-600 dark:text-gray-400`,strokeColor:`stroke-gray-500`,emoji:`🌙`}}var Ir=({data:t,isLoading:n})=>{let r=t?.days_with_streams??0,a=t?.total_days??1,o=t?.longest_pause_days??0,s=r/a*100,{label:c,color:l,strokeColor:u,emoji:d}=Fr(s),f=2*Math.PI*55,p=f-s/100*f;return(0,V.jsx)(e,{title:`Consistency Meter`,emoji:`⏳`,className:`flex flex-col h-full relative`,isLoading:n,question:`Do I listen to music regularly?`,children:t?.days_with_streams?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:c,sublabel:`${r} / ${a} days`,emoji:d}),(0,V.jsx)(`div`,{className:`flex-1 flex items-center justify-center mb-4`,children:(0,V.jsxs)(`div`,{className:`relative`,children:[(0,V.jsxs)(`svg`,{width:120,height:120,className:`transform -rotate-90`,children:[(0,V.jsx)(`circle`,{cx:60,cy:60,r:55,fill:`none`,stroke:`currentColor`,strokeWidth:10,className:`text-gray-200 dark:text-gray-700`}),(0,V.jsx)(`circle`,{cx:60,cy:60,r:55,fill:`none`,strokeWidth:10,strokeDasharray:f,strokeDashoffset:p,strokeLinecap:`round`,className:`${u} transition-all duration-500`})]}),(0,V.jsxs)(`div`,{className:`absolute inset-0 flex flex-col items-center justify-center`,children:[(0,V.jsx)(`div`,{className:`text-2xl mb-1`,children:d}),(0,V.jsxs)(`div`,{className:`text-xl font-bold ${l}`,children:[s.toFixed(0),`%`]})]})]})}),(0,V.jsxs)(`div`,{className:`text-sm text-gray-600 dark:text-gray-400`,children:[`Longest pause:`,` `,(0,V.jsxs)(`span`,{className:`font-medium text-gray-700 dark:text-gray-300`,children:[o,`d`]})]})]}):(0,V.jsx)(i,{})})};function Lr({year:e}){let{data:t,isLoading:n}=S({query:Pr(e),year:e});return(0,V.jsx)(Ir,{data:t,isLoading:n})}var Rr=`select
    sum(
        case when month(ts::date) in (12, 1, 2) then 1 else 0 end
    )::double as winter,
    sum(
        case when month(ts::date) in (3, 4, 5) then 1 else 0 end
    )::double as spring,
    sum(
        case when month(ts::date) in (6, 7, 8) then 1 else 0 end
    )::double as summer,
    sum(
        case when month(ts::date) in (9, 10, 11) then 1 else 0 end
    )::double as fall,
    count(*)::double as total
from \${table}
where \${year_condition}
`;function zr(e){let t=b(e);return Rr.replaceAll("${table}",v).replaceAll("${year_condition}",t)}var Br=({data:t,isLoading:n})=>{let r=t?.total??0,a=e=>r?e/r*100:0,o=[{name:`Winter`,value:t?.winter??0,color:`bg-blue-400`,emoji:`❄️`},{name:`Spring`,value:t?.spring??0,color:`bg-green-400`,emoji:`🌸`},{name:`Summer`,value:t?.summer??0,color:`bg-yellow-400`,emoji:`☀️`},{name:`Fall`,value:t?.fall??0,color:`bg-orange-400`,emoji:`🍂`}],s=o.reduce((e,t)=>e.value>t.value?e:t);return(0,V.jsx)(e,{title:`Seasonal Mood`,emoji:`🌺`,isLoading:n,question:`Which season do I listen the most?`,children:t?.total?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:s.name,sublabel:`${s.value?.toLocaleString()} streams`,emoji:s.emoji}),(0,V.jsx)(`ul`,{className:`space-y-3`,role:`list`,children:o.map(e=>(0,V.jsx)(`li`,{role:`listitem`,children:(0,V.jsx)(w,{label:e.name,value:`${a(e.value).toFixed(1)}%`,valueColor:`text-gray-600 dark:text-gray-400`,pct:a(e.value),barColor:e.color})},e.name))})]}):(0,V.jsx)(i,{})})};function Vr({year:e}){let{data:t,isLoading:n}=S({query:zr(e),year:e});return(0,V.jsx)(Br,{data:t,isLoading:n})}var Hr=`select
    year(ts::date)::integer as stream_year,
    count(*)::double as stream_count,
    sum(ms_played)::double as ms_played
from \${table}
group by year(ts::date)
order by year(ts::date)
`;function Ur(){return Hr.replaceAll("${table}",v)}var Wr=({data:t,year:n,isLoading:r})=>{let[a,s]=(0,z.useState)(null),l=t?.length?Math.max(...t.map(e=>e.stream_count)):0,u=t?.find(e=>e.stream_year===n),d=t?.reduce((e,t)=>e+t.stream_count,0)??0,f=t?.reduce((e,t)=>e+t.ms_played,0)??0,p=t?.length?Math.min(...t.map(e=>e.stream_year)):0;return(0,V.jsxs)(e,{title:`Soundtrack Growth`,emoji:`📈`,className:`flex flex-col justify-between h-full`,isLoading:r,question:`How has my listening evolved over the years?`,children:[t?.length?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(`div`,{className:`flex items-end gap-1 h-24 mt-4 mb-2`,onMouseLeave:()=>s(null),children:t.map(e=>{let t=e.stream_count/l*100;return(0,V.jsx)(`div`,{className:`flex-1 bg-brand-blue dark:bg-brand-blue rounded-t relative`,style:{height:`${t}%`},onMouseEnter:t=>{let n=t.currentTarget.getBoundingClientRect();s({x:n.left+n.width/2,y:n.top,year:e.stream_year,count:e.stream_count,ms_played:e.ms_played})},children:(0,V.jsx)(`div`,{className:`absolute bottom-0 left-0 right-0 bg-brand-blue rounded-t transition-all duration-300 ${e.stream_year===n?`bg-brand-purple`:``}`,style:{height:`100%`}})},e.stream_year)})}),(0,V.jsxs)(`div`,{className:`flex justify-between text-xs text-gray-600 dark:text-gray-400 px-1`,children:[(0,V.jsx)(`span`,{children:p}),(0,V.jsx)(`span`,{children:Math.max(...t.map(e=>e.stream_year))})]}),(0,V.jsxs)(`ul`,{className:`mt-4 pt-4 border-t border-gray-100 dark:border-gray-700`,role:`list`,children:[(0,V.jsxs)(`li`,{className:`flex justify-between items-center`,role:`listitem`,children:[(0,V.jsx)(`span`,{className:`text-sm text-gray-600 dark:text-gray-400`,children:`Total streams`}),(0,V.jsx)(`span`,{className:`font-bold`,children:d.toLocaleString()})]}),u&&(0,V.jsxs)(`li`,{className:`flex justify-between items-center mt-1`,role:`listitem`,children:[(0,V.jsx)(`span`,{className:`text-sm text-gray-600 dark:text-gray-400`,children:`This year`}),(0,V.jsx)(`span`,{className:`font-bold text-brand-purple dark:text-brand-purple`,children:u.stream_count.toLocaleString()})]})]})]}):(0,V.jsx)(i,{}),a&&(0,V.jsx)(o,{x:a.x,y:a.y,title:String(a.year),rows:[`${a.count.toLocaleString()} streams`,c(a.ms_played)],secondaryRows:[`${d.toLocaleString()} total streams`,`${c(f)} total listening`]})]})};function Gr({year:e}){let{data:t,isLoading:n}=x({query:Ur(),year:e});return(0,V.jsx)(Wr,{data:t,year:e,isLoading:n})}var Kr=`with artist_first_listen as (
    select
        artist_name,
        min(year(ts::date)) as first_year
    from \${table}
    where artist_name is not null
    group by artist_name
),

streams_classified as (
    select
        artist_name as artist,
        case
            when artist_first_listen.first_year = \${year_for_new} then 'new'
            else 'old'
        end as category
    from \${table}
    inner join artist_first_listen using (artist_name)
    where
        \${year_condition}
        and artist_name is not null
)

select
    count(*) filter (where category = 'new')::double as new_artists_streams,
    count(*) filter (where category = 'old')::double as old_artists_streams,
    count(
        distinct case when category = 'new' then artist end
    )::double as new_artists_count,
    count(*)::double as total
from streams_classified
`;function qr(e){let t=b(e),n=it(e);return Kr.replaceAll("${table}",v).replaceAll("${year_condition}",t).replaceAll("${year_for_new}",n)}function Jr(){return`SELECT count(distinct artist_name)::int as total_artists FROM ${v} WHERE artist_name IS NOT NULL`}var Yr=({data:t,isLoading:n,year:r,totalArtists:a})=>{if(r===void 0)return(0,V.jsxs)(e,{title:`Fresh vs Familiar`,emoji:`🆕`,isLoading:n,question:`Do I listen more to new or familiar artists?`,children:[(0,V.jsx)(`p`,{className:`text-sm text-gray-400 dark:text-gray-500 italic text-center py-6`,children:`Select a year to see your Fresh vs Familiar split`}),a!==void 0&&(0,V.jsxs)(l,{children:[a.toLocaleString(),` artists discovered all time`]})]});let o=t?.total?t.new_artists_streams/t.total*100:0,s=t?.total?t.old_artists_streams/t.total*100:0,c=s>o?`Comfort Listener`:s<o?`Trend Hunter`:`Balanced Taste`;return(0,V.jsx)(e,{title:`Fresh vs Familiar`,emoji:`🆕`,isLoading:n,question:`Do I listen more to new or familiar artists?`,children:t?.total?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:c}),(0,V.jsx)(`div`,{className:`flex items-center gap-4 mb-4 text-xs text-gray-600 dark:text-gray-400`,children:(0,V.jsxs)(`div`,{role:`list`,className:`flex-1 text-center contents`,children:[(0,V.jsxs)(`div`,{role:`listitem`,className:`flex-1 text-center`,children:[(0,V.jsxs)(`div`,{className:`text-2xl font-bold text-brand-purple`,children:[o.toFixed(0),`%`]}),(0,V.jsx)(`div`,{children:`Fresh`})]}),(0,V.jsx)(`div`,{className:`text-2xl`,role:`separator`,children:`|`}),(0,V.jsxs)(`div`,{role:`listitem`,className:`flex-1 text-center`,children:[(0,V.jsxs)(`div`,{className:`text-2xl font-bold text-brand-blue`,children:[s.toFixed(0),`%`]}),(0,V.jsx)(`div`,{children:`Familiar`})]})]})}),(0,V.jsxs)(`div`,{className:`w-full bg-gray-200 dark:bg-slate-700/50 rounded-full h-3 mb-3 overflow-hidden flex`,children:[(0,V.jsx)(`div`,{className:`bg-brand-purple h-full`,style:{width:`${o}%`}}),(0,V.jsx)(`div`,{className:`bg-brand-blue h-full`,style:{width:`${s}%`}})]}),(0,V.jsxs)(l,{children:[t.new_artists_count.toLocaleString(),` new artists discovered this year!`]})]}):(0,V.jsx)(i,{})})};function Xr({year:e}){let{data:t,isLoading:n}=S({query:qr(e),year:e});return(0,V.jsx)(Yr,{data:t,isLoading:n,year:e})}function Zr(){let{data:e,isLoading:t}=S({query:Jr()});return(0,V.jsx)(Yr,{data:void 0,isLoading:t,year:void 0,totalArtists:e?.total_artists})}function Qr({year:e}){return e===void 0?(0,V.jsx)(Zr,{}):(0,V.jsx)(Xr,{year:e})}var $r=`select
    count(*) filter (
        where reason_end = 'trackdone'
    )::double as complete_listens,
    count(*) filter (
        where reason_end in ('fwdbtn', 'click-row', 'clickrow')
    )::double as skipped_listens
from \${table}
where \${year_condition}
`;function ei(e){let t=b(e);return $r.replaceAll("${table}",v).replaceAll("${year_condition}",t)}var ti=({data:t,isLoading:n})=>{let r=t?.complete_listens??0,a=t?.skipped_listens??0,o=t?r/(r+a)*100:0,{classification:s,emoji:c,message:u}=dt(o);return(0,V.jsx)(e,{title:`Skip Mood`,emoji:`⏭️`,isLoading:n,question:`Do I skip tracks often?`,children:t?.complete_listens?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:s,sublabel:`${o.toFixed(1)}% are full listens`,emoji:c}),(0,V.jsx)(pt,{pct:o,color:`bg-green-500`}),(0,V.jsxs)(`ul`,{className:`flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-3`,role:`list`,children:[(0,V.jsxs)(`li`,{role:`listitem`,children:[`Skipped (`,a.toLocaleString(),`)`]}),(0,V.jsxs)(`li`,{role:`listitem`,children:[`Completed (`,r.toLocaleString(),`)`]})]}),(0,V.jsx)(l,{children:u})]}):(0,V.jsx)(i,{})})};function ni({year:e}){let{data:t,isLoading:n}=S({query:ei(e),year:e});return(0,V.jsx)(ti,{data:t,isLoading:n})}var ri=`with ordered_streams as (
    select
        track_uri,
        track_name,
        ts,
        lag(track_uri) over (order by ts) as prev_track
    from \${table}
    where
        track_uri is not null
        and \${year_condition}
),

repeat_groups as (
    select
        track_uri,
        track_name,
        ts,
        case when track_uri = prev_track then 0 else 1 end as is_new_group
    from ordered_streams
),

group_ids as (
    select
        *,
        sum(is_new_group) over (order by ts) as group_id
    from repeat_groups
),

group_sizes as (
    select
        group_id,
        track_uri,
        track_name,
        count(*) as repeat_count
    from group_ids
    group by group_id, track_uri, track_name
    having count(*) > 1
)

select
    count(*)::double as total_repeat_sequences,
    coalesce(max(repeat_count)::double, 0) as max_consecutive,
    coalesce(
        (
            select track_name
            from group_sizes
            order by repeat_count desc, track_name asc
            limit 1
        ),
        ''
    ) as most_repeated_track,
    coalesce(avg(repeat_count)::double, 0) as avg_repeat_length
from group_sizes
`;function ii(e){let t=b(e);return ri.replaceAll("${table}",v).replaceAll("${year_condition}",t)}function ai(e){return e>50?{classification:`Obsessive`,emoji:`🔥`}:e<10?{classification:`Variated`,emoji:`🔀`}:{classification:`Moderate`,emoji:`🔁`}}var oi=({data:t,isLoading:n})=>{let{total_repeat_sequences:r=0,max_consecutive:a=0,most_repeated_track:o=``,avg_repeat_length:s=0}=t??{},{classification:c,emoji:l}=ai(r);return(0,V.jsx)(e,{title:`Replay Style`,emoji:`🔁`,isLoading:n,question:`Do I replay the same tracks over and over?`,children:t?.total_repeat_sequences?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:c,sublabel:`${r} repeated sequences`,emoji:l}),(0,V.jsxs)(`div`,{className:`space-y-3`,children:[(0,V.jsxs)(`div`,{className:`bg-gray-200 dark:bg-slate-700/50 p-3 rounded-lg`,children:[(0,V.jsx)(`div`,{className:`text-xs text-gray-600 dark:text-gray-400 mb-1`,children:`Repeat Record`}),(0,V.jsxs)(`div`,{className:`font-medium text-brand-purple dark:text-brand-purple line-clamp-1`,children:[`"`,o,`"`]}),(0,V.jsxs)(`div`,{className:`text-sm font-bold mt-1`,children:[a,` times in a row 🎸`]})]}),(0,V.jsx)(`ul`,{className:`mb-1`,role:`list`,children:(0,V.jsxs)(`li`,{className:`flex justify-between items-center text-sm`,role:`listitem`,children:[(0,V.jsx)(`span`,{className:`text-gray-600 dark:text-gray-400`,children:`Repeat average`}),(0,V.jsxs)(`span`,{className:`font-bold`,children:[s.toFixed(1),` times`]})]})})]})]}):(0,V.jsx)(i,{})})};function si({year:e}){let{data:t,isLoading:n}=S({query:ii(e),year:e});return(0,V.jsx)(oi,{data:t,isLoading:n})}var ci=`select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
where
    (hour(ts::datetime) >= 6 and hour(ts::datetime) < 12)
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,li=`select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
where
    (hour(ts::datetime) >= 12 and hour(ts::datetime) < 18)
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,ui=`select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
where
    (hour(ts::datetime) >= 18 and hour(ts::datetime) < 24)
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,di=`select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
where
    hour(ts::datetime) < 6
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,fi=`select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
where
    (
        dayofweek(ts::date) in (0, 6)
        or (dayofweek(ts::date) = 5 and hour(ts::datetime) >= 18)
    )
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,pi=`with
recent_date as (
    select max(ts::date) as max_date
    from \${table}
),

recent_artists as (
    select
        t.artist_name as artist,
        min(t.ts::date) as last_listen
    from \${table} as t, recent_date
    where
        t.ts::date >= recent_date.max_date - interval 90 day
        and t.artist_name is not null
    group by t.artist_name
),

threshold as (
    select approx_quantile(total_streams, 0.5) as limit_streams
    from (
        select count(*) as total_streams
        from \${table}
        group by artist_name
    )
),

previous_listens as (
    select
        t.artist_name as artist,
        max(t.ts::date) as previous_listen
    from \${table} as t, recent_date
    where
        t.artist_name is not null
        and t.ts::date < recent_date.max_date - interval 90 day
        and t.artist_name in (select artist from recent_artists)
    group by t.artist_name
    having count(*) > (select limit_streams from threshold)
),

artist_gaps as (
    select
        artist,
        date_diff(
            'day', previous_listens.previous_listen, recent_artists.last_listen
        ) as gap
    from recent_artists
    inner join previous_listens using (artist)
    order by gap desc
    limit 20
)

select
    artist as entity,
    gap::integer as metric
from artist_gaps
USING SAMPLE 1
`,mi=`with
recent_date as (
    select max(ts::date) as max_date
    from \${table}
),

recent_artists as (
    select distinct t.artist_name as artist
    from \${table} as t, recent_date
    where
        t.artist_name is not null
        and t.ts::date >= recent_date.max_date - interval 90 day
),

forgotten as (
    select
        t.artist_name as artist,
        t.ts::date as listen_date
    from \${table} as t, recent_date
    where
        t.artist_name is not null
        and t.ts::date < recent_date.max_date - interval 90 day
        and t.artist_name not in (select artist from recent_artists)
),

counts as (
    select
        artist,
        count(*) as total_streams
    from forgotten
    group by artist
),

threshold as (
    select approx_quantile(total_streams, 0.995) as limit_streams
    from counts
),

artist_stats as (
    select
        artist,
        count(*) as total_streams,
        max(listen_date) as last_listen
    from forgotten
    group by artist
    having count(*) >= (select limit_streams from threshold)
    order by max(listen_date)
    limit 20
)

select
    artist as entity,
    date_diff(
        'day', last_listen, (select max_date from recent_date)
    )::integer as metric
from artist_stats
USING SAMPLE 1
`,hi=`with
threshold as (
    select approx_quantile(total_streams, 0.995) as limit_streams
    from (
        select count(*) as total_streams
        from \${table}
        group by artist_name
    )
),

artist_counts as (
    select
        artist_name,
        count(*) filter (where reason_end = 'trackdone') as completed_count,
        count(*) as total_events
    from \${table}
    where artist_name is not null
    group by artist_name
    having count(*) >= (select limit_streams from threshold)
),

artist_loyalty as (
    select
        artist_name,
        total_events,
        completed_count::double precision
        / nullif(total_events, 0) as loyalty_ratio
    from artist_counts
)

select
    artist_name as entity,
    (loyalty_ratio * 100)::integer as metric
from artist_loyalty
order by metric desc
limit 1
`,gi=`select
    artist_name as entity,
    count(distinct strftime(ts::date, '%Y-%m'))::integer as metric
from \${table}
where artist_name is not null
group by artist_name
order by metric desc
limit 1
`,_i=`with
recent_date as (
    select max(ts::date) as max_date
    from \${table}
),

threshold as (
    select approx_quantile(total_streams, 0.99) as limit_streams
    from (
        select count(*) as total_streams
        from \${table}
        group by artist_name
    )
),

recent_artists as (
    select distinct t.artist_name as artist
    from \${table} as t, recent_date
    where
        t.artist_name is not null
        and t.ts::date >= recent_date.max_date - interval 90 day
),

artist_years as (
    select
        artist_name,
        min(year(ts::date)) as first_year
    from \${table}
    where
        artist_name in (select artist from recent_artists)
    group by artist_name
    having count(*) >= (select limit_streams from threshold)
    order by first_year
    limit 20
)

select
    artist_years.artist_name as entity,
    year(recent_date.max_date) - artist_years.first_year as metric
from artist_years, recent_date
USING SAMPLE 1
`,vi=`select
    artist_name as entity,
    min(year(ts::date))::integer as metric
from \${table}
where artist_name is not null
group by artist_name
order by metric asc
limit 1
`,yi=`with
track_streams as (
    select
        artist_name,
        track_name,
        count(*) as track_count,
        sum(count(*)) over (partition by artist_name) as total_streams
    from \${table}
    where
        artist_name is not null
        and track_name is not null
    group by artist_name, track_name
),

track_stats as (
    select
        artist_name,
        track_name,
        cast(
            (
                cast(track_count as double)
                / cast(total_streams as double)
                * 100
            ) as int
        ) as percentage
    from track_streams
    order by percentage desc, total_streams desc
    limit 20
)

select
    track_name as entity,
    percentage as metric,
    artist_name as context_suffix
from track_stats
USING SAMPLE 1
`,bi=`with
recent_date as (
    select max(ts::date) as max_date
    from \${table}
)

select
    t.track_name as entity,
    count(*)::integer as metric
from \${table} as t, recent_date
where
    t.ts::date >= recent_date.max_date - interval 30 day
    and t.track_name is not null
group by t.track_name
order by metric desc
limit 1
`,xi=`with
recent_date as (
    select max(ts::date) as max_date
    from \${table}
),

artist_first_listen as (
    select
        artist_name,
        min(ts::date) as first_listen
    from \${table}
    where artist_name is not null
    group by artist_name
)

select
    artist_name as entity,
    count(*)::integer as metric
from \${table}
inner join artist_first_listen using (artist_name)
where
    artist_first_listen.first_listen
    >= (select max_date - interval 90 day from recent_date)
    and artist_name is not null
group by artist_name
order by metric desc
limit 1
`,Si=`with
ordered_streams as (
    select
        artist_name,
        ts,
        lag(artist_name) over (order by ts) as prev_artist
    from \${table}
    where artist_name is not null
),

group_ids as (
    select
        artist_name,
        ts,
        sum(case when artist_name = prev_artist then 0 else 1 end)
            over (order by ts)
        as group_id
    from ordered_streams
),

group_sizes as (
    select
        artist_name,
        count(*) as stream_count,
        min(ts::date) as listen_date
    from group_ids
    group by group_id, artist_name
)

select
    artist_name as entity,
    stream_count::integer as metric,
    listen_date::text as context_suffix
from group_sizes
order by stream_count desc
limit 1
`,Ci=`select
    track_name as entity,
    artist_name as parent_entity
from \${table}
where track_name is not null
USING SAMPLE 1
`,wi=`with max_date as (
    select max(ts::date) as last_date
    from \${table}
),

sunday_album_listening as (
    select
        t.album_name,
        t.artist_name,
        sum(t.ms_played) as total_ms_played
    from \${table} as t, max_date
    where
        (
            dayofweek(t.ts::date) = 0
            or (dayofweek(t.ts::date) = 1 and hour(t.ts::datetime) <= 4)
        )
        and t.ts::date >= (max_date.last_date - interval 1 YEARS)
    group by t.album_name, t.artist_name
    having count(distinct t.track_name) >= 7
    order by total_ms_played desc
    limit 1
)

select
    album_name as entity,
    artist_name as parent_entity
from sunday_album_listening
`,Z=e=>e.replaceAll("${table}",v),Ti=[{fact_type:`morning_favorite`,title:`🌅 Musical Breakfast`,emoji:`🥐`,unit:`streams`,context:`between 6am and 12pm`,sql:Z(ci)},{fact_type:`afternoon_favorite`,title:`🏞️ Afternoon Boost`,emoji:`⚡️`,unit:`streams`,context:`between 12pm and 6pm`,sql:Z(li)},{fact_type:`evening_favorite`,title:`🌆 Calm Return`,emoji:`🛋️`,unit:`streams`,context:`between 6pm and 0am`,sql:Z(ui)},{fact_type:`night_favorite`,title:`🌌 Musical Insomnia`,emoji:`💤`,unit:`streams`,context:`between 0am and 6am`,sql:Z(di)},{fact_type:`weekend_favorite`,title:`🧉 Weekend Vibes`,emoji:`🕺`,unit:`streams`,context:`on weekends`,sql:Z(fi)},{fact_type:`nostalgic_return`,title:`📻 Signal Found`,emoji:`🛰️`,unit:`days`,context:`later, it's back`,sql:Z(pi)},{fact_type:`forgotten_artist`,title:`🥀 Fading Away`,emoji:`🌫️`,unit:`days`,context:`off your radar`,sql:Z(mi)},{fact_type:`absolute_loyalty`,title:`💎 Absolute Loyalty`,emoji:`💍`,unit:`%`,context:`of your plays went all the way`,sql:Z(hi)},{fact_type:`subscribed_artist`,title:`🎟️ Monthly Subscription`,emoji:`📬`,unit:`months`,context:`in your rotation`,sql:Z(gi)},{fact_type:`musical_anniversary`,title:`🎉 Musical Anniversary`,emoji:`🎂`,unit:`years`,context:`strong`,sql:Z(_i)},{fact_type:`first_artist`,title:`1️⃣ The Very First`,emoji:`🦖`,unit:void 0,context:`still in your rotation today?`,sql:Z(vi)},{fact_type:`one_hit_wonder`,title:`⭐ One Hit Wonder`,emoji:`📼`,unit:`%`,context:`of your streams of`,sql:Z(yi)},{fact_type:`current_obsession`,title:`🔁 Current Obsession`,emoji:`🎯`,unit:`streams`,context:`in the last 30 days`,sql:Z(bi)},{fact_type:`recent_discovery`,title:`🔍 Recent Discovery`,emoji:`✨`,unit:`streams`,context:`discovered in the last 3 months`,sql:Z(xi)},{fact_type:`marathon`,title:`🏃 Marathon`,emoji:`☄️`,unit:`streams in a row`,context:`one uninterrupted run on`,sql:Z(Si)},{fact_type:`track_proposition`,title:`▶️ Up Next`,emoji:`🔮`,unit:void 0,context:`your next listen is already waiting`,sql:Z(Ci)},{fact_type:`cozy_album`,title:`💿 Cozy Album`,emoji:`☁️`,unit:void 0,context:`the album that wraps your Sundays in musical coziness`,sql:Z(wi)}],Ei=()=>(0,V.jsx)(`p`,{className:`text-lg text-gray-600 dark:text-gray-300 italic`,children:`Not enough data for this fun fact — keep listening!`}),Di=({fact:e,error:t,isLoading:n})=>{if(n&&!e?.entity)return(0,V.jsxs)(`div`,{className:`space-y-2 animate-pulse`,children:[(0,V.jsx)(`div`,{className:`h-4 bg-gray-200 dark:bg-slate-700 rounded w-3/4`}),(0,V.jsx)(`div`,{className:`h-3 bg-gray-200 dark:bg-slate-700 rounded w-full`}),(0,V.jsx)(`div`,{className:`h-3 bg-gray-200 dark:bg-slate-700 rounded w-5/6`})]});if(t)return(0,V.jsx)(`div`,{className:`text-lg text-gray-600 dark:text-gray-300`,children:`Something went wrong while loading fun facts`});if(!e?.entity)return(0,V.jsx)(Ei,{});let{entity:r,parent_entity:i,metric:a,unit:o,context:s}=e;return(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(`div`,{className:`text-2xl md:text-4xl font-bold text-gray-900 dark:text-white mb-1 break-words text-balance`,children:r}),i&&(0,V.jsx)(`div`,{className:`text-base text-gray-500 dark:text-gray-400 mb-1`,children:i}),a!==void 0&&(0,V.jsxs)(`div`,{className:`text-lg text-gray-600 dark:text-gray-300`,children:[(0,V.jsxs)(`span`,{className:`font-bold text-blue-600 dark:text-blue-400`,children:[a.toLocaleString(),o===`%`?o:``]}),o&&o!==`%`&&` ${o}`]}),s&&(0,V.jsx)(`div`,{className:`text-sm text-gray-600 dark:text-gray-400 mt-1 italic`,children:s})]})},Oi=({fact:e,error:t,onRefresh:n,isLoading:r})=>(0,V.jsxs)(`div`,{className:`col-span-1 md:col-span-2 lg:col-span-3 p-6 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-slate-900 rounded-2xl shadow border border-purple-100 dark:border-gray-700 relative overflow-hidden group transition-all duration-300 shadow-glass hover:shadow-glass-lg hover:scale-[1.01] animate-fade-in`,children:[(0,V.jsx)(`div`,{className:`absolute top-0 right-0 p-4 transition-opacity`,children:(0,V.jsx)(`button`,{onClick:n,disabled:r,className:`p-2 rounded-full shadow hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors`,title:`New fact`,children:(0,V.jsx)(`span`,{className:`block text-xl ${r?`animate-spin`:``}`,children:`🔄`})})}),(0,V.jsxs)(`div`,{className:`flex flex-col md:flex-row items-center gap-6`,"data-fact-type":e?.fact_type,children:[(0,V.jsx)(`div`,{className:`text-6xl md:text-8xl flex-shrink-0 animate-bounce-slow`,children:e?.emoji}),(0,V.jsxs)(`div`,{className:`flex-1 text-center md:text-left`,children:[(0,V.jsx)(`div`,{className:`text-sm font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2`,children:e?.title}),(0,V.jsx)(Di,{fact:e,error:t,isLoading:r})]})]})]}),ki=e=>[...e].sort(()=>Math.random()-.5);function Ai(){let[e,n]=(0,z.useState)(void 0),[r,i]=(0,z.useState)(!0),[a,o]=(0,z.useState)(void 0),c=(0,z.useRef)(new Set),l=(0,z.useCallback)(async()=>{i(!0),o(void 0);try{c.current.size===Ti.length&&c.current.clear();let e=Ti.filter(e=>!c.current.has(e.fact_type)),[t]=ki(e.length>0?e:Ti);c.current.add(t.fact_type);let[r]=await s(t.sql);n({title:t.title,emoji:t.emoji,fact_type:t.fact_type,entity:r?.entity??void 0,parent_entity:r?.parent_entity,metric:r?.metric,unit:t.unit,context:[t.context,r?.context_suffix].filter(Boolean).join(` `)})}catch(e){console.error(`Error loading fun fact:`,e),o(e instanceof Error?e.message:`Failed to load fun fact`)}finally{i(!1)}},[]);return(0,z.useEffect)(()=>{l()},[l]),(0,z.useEffect)(()=>{let e=()=>{c.current.clear(),l()};return window.addEventListener(t,e),()=>window.removeEventListener(t,e)},[l]),(0,V.jsx)(Oi,{fact:e,onRefresh:l,isLoading:r,error:a})}var ji=`with
selected_streams as (
    select *
    from \${table}
    where \${year_condition}
),

normalized_platforms as (
    select
        case
            when
                lower(platform) like 'android%'
                and lower(platform) not like '%tv%'
                then 'Android OS'
            when
                lower(platform) like '%android_tv%'
                or lower(platform) like '%android tv%'
                then 'Android TV'
            when
                lower(platform) like '%google cast%'
                or lower(platform) like '%chromecast%'
                then 'Chromecast'
            when
                lower(platform) like 'ios%'
                or lower(platform) like '%partner ios%'
                or lower(platform) = 'iphone'
                then 'iOS'
            when
                lower(platform) like 'osx%'
                or lower(platform) like 'os x%'
                or lower(platform) = 'macintosh'
                then 'MacOS'
            when lower(platform) = 'homepod' then 'HomePod'
            when
                lower(platform) like 'sonos_%'
                or lower(platform) like '%partner sonos%'
                then 'Sonos'
            when
                lower(platform) like '%webos_tv%'
                or lower(platform) like '%webos tv%'
                then 'WebOS TV'
            when
                lower(platform) like 'webplayer%'
                or lower(platform) like 'web_player%'
                or lower(platform) like '%spotify web_player%'
                then 'WebPlayer'
            when lower(platform) like 'windows%' then 'Windows'
            else 'Others'
        end as platform
    from selected_streams
    where platform is not null
),

platform_counts as (
    select
        platform,
        count(*) as stream_count,
        count(*)::double / (
            select count(*)
            from selected_streams
            where platform is not null
        )::double * 100 as pct
    from normalized_platforms
    group by platform
),

top_platforms as (
    select
        platform,
        stream_count,
        pct,
        row_number()
            over (order by stream_count desc, platform desc)
        as stream_rank
    from platform_counts
    where platform != 'Others'
),

other_platforms as (
    select
        'Others' as platform,
        sum(stream_count) as stream_count,
        sum(pct) as pct
    from (
        select *
        from top_platforms
        where stream_rank > 3
        union all
        select
            platform,
            stream_count,
            pct,
            999 as stream_rank
        from platform_counts
        where platform = 'Others'
    )
)

select
    platform,
    stream_count::double as stream_count,
    pct
from (
    select
        platform,
        stream_count,
        pct
    from top_platforms
    where stream_rank <= 3
    union all
    select
        platform,
        stream_count,
        pct
    from other_platforms
    where stream_count > 0
)
order by
    case when platform = 'Others' then 1 else 0 end,
    stream_count desc,
    platform desc
`;function Mi(e){let t=b(e);return ji.replaceAll("${table}",v).replaceAll("${year_condition}",t)}var Ni=({data:t,isLoading:n})=>(0,V.jsx)(e,{title:`Your Sound Machine`,emoji:`📱`,isLoading:n,question:`Which platform do I use the most for listening?`,children:t?.length?t.length===1?(0,V.jsxs)(`p`,{className:`text-sm text-gray-400 dark:text-gray-500 italic text-center py-6`,children:[`All streams are on `,t[0].platform]}):(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:t[0].platform,sublabel:`${t[0].stream_count.toLocaleString()} streams`,labelColor:`text-brand-purple`}),(0,V.jsx)(`ul`,{className:`space-y-3`,role:`list`,children:t.map(e=>(0,V.jsx)(`li`,{role:`listitem`,children:(0,V.jsx)(w,{label:e.platform,value:`${e.pct.toFixed(1)}%`,valueColor:`text-gray-600 dark:text-gray-400`,pct:e.pct,barColor:`bg-brand-purple`})},e.platform))})]}):(0,V.jsx)(i,{})});function Pi({year:e}){let{data:t,isLoading:n}=x({query:Mi(e),year:e});return(0,V.jsx)(Ni,{data:t,isLoading:n})}var Fi=`with
artist_total as (
    select
        artist_name as artist,
        count(*) as total_streams
    from \${table}
    where artist_name is not null and \${year_condition}
    group by artist
),

artist_bins as (
    select
        case
            when total_streams = 1 then '1'
            when total_streams between 2 and 10 then '2-10'
            when total_streams between 11 and 100 then '11-100'
            when total_streams between 101 and 1000 then '101-1000'
            else '1000+'
        end as stream_bin,
        count(*) as artist_count,
        sum(total_streams) as streams_in_bin
    from artist_total
    group by stream_bin
)

select
    stream_bin,
    coalesce(artist_count, 0)::double as artist_count,
    coalesce(streams_in_bin, 0)::double as streams_in_bin,
    coalesce(
        round(streams_in_bin / sum(streams_in_bin) over (), 4), 0
    )::double as share_of_total_streams
from artist_bins
order by
    case stream_bin
        when '1' then 1
        when '2-10' then 2
        when '11-100' then 3
        when '101-1000' then 4
        when '1000+' then 5
    end
`;function Ii(e){let t=b(e);return Fi.replaceAll("${table}",v).replaceAll("${year_condition}",t)}var Li=e=>{let t=t=>e.find(e=>e.stream_bin===t)?.share_of_total_streams||0,n=t(`1`),r=t(`2-10`),i=t(`11-100`),a=t(`101-1000`),o=t(`1000+`),s=n+r,c=i,l=a+o;return l>.6?{label:`Ultra Loyal`,emoji:`🔥`}:s>.6?{label:`Explorer`,emoji:`🔍`}:l>s?{label:`Favorites Driven`,emoji:`❤️`}:c>.4?{label:`Balanced Regular`,emoji:`⚖️`}:{label:`Curious`,emoji:`🧐`}},Ri=({data:t,isLoading:n})=>{let r=(t??[]).reduce((e,t)=>e+t.artist_count,0),a=Li(t??[]),o=[{label:`1 stream`,value:(t?.[0]?.share_of_total_streams??0)*100,color:`bg-teal-400`,textColor:`text-teal-700 dark:text-teal-400`},{label:`2-10 streams`,value:(t?.[1]?.share_of_total_streams??0)*100,color:`bg-orange-400`,textColor:`text-orange-700 dark:text-orange-400`},{label:`11-100 streams`,value:(t?.[2]?.share_of_total_streams??0)*100,color:`bg-violet-400`,textColor:`text-violet-700 dark:text-violet-400`},{label:`101-1000 streams`,value:(t?.[3]?.share_of_total_streams??0)*100,color:`bg-blue-400`,textColor:`text-blue-700 dark:text-blue-400`},{label:`1000+ streams`,value:(t?.[4]?.share_of_total_streams??0)*100,color:`bg-rose-500`,textColor:`text-rose-700 dark:text-rose-400`}];return(0,V.jsx)(e,{title:`Artist Loyalty`,emoji:`🤝`,isLoading:n,question:`How loyal am I to my favorite artists?`,className:`h-full`,children:t?.length?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:a.label,sublabel:`${r.toLocaleString()} artists`,emoji:a.emoji}),(0,V.jsx)(`div`,{className:`space-y-2`,children:o.map(e=>(0,V.jsxs)(`div`,{className:`flex items-center gap-3`,children:[(0,V.jsx)(`div`,{className:`w-3 h-3 rounded-full ${e.color} flex-shrink-0`}),(0,V.jsxs)(`div`,{className:`flex-1 min-w-0`,children:[(0,V.jsx)(`div`,{className:`flex justify-between items-center text-sm`,children:(0,V.jsx)(`span`,{className:`text-gray-600 dark:text-gray-400`,children:e.label})}),(0,V.jsx)(`div`,{className:`w-full bg-gray-100 dark:bg-slate-800 rounded-full h-1.5 mt-1 overflow-hidden`,children:(0,V.jsx)(`div`,{className:`${e.color} h-1.5 rounded-full`,style:{width:`${e.value}%`}})})]}),(0,V.jsxs)(`div`,{className:`text-sm font-medium ${e.textColor} w-14 text-right`,children:[e.value.toFixed(0),`%`]})]},e.label))})]}):(0,V.jsx)(i,{})})};function zi({year:e}){let{data:t,isLoading:n}=x({query:Ii(e),year:e});return(0,V.jsx)(Ri,{data:t,isLoading:n})}var Bi=`with
daily_stats as (
    select
        dayname(ts::date) as day_name,
        count(*) as stream_count,
        coalesce(sum(ms_played), 0)::double as ms_played,
        (
            select count(*)
            from \${table}
            where \${year_condition}
        ) as total_count
    from \${table}
    where \${year_condition}
    group by dayname(ts::date)
)

select
    day_name,
    ms_played,
    stream_count::double as stream_count,
    stream_count::double / total_count * 100 as pct
from daily_stats
order by
    case day_name
        when 'Monday' then 1
        when 'Tuesday' then 2
        when 'Wednesday' then 3
        when 'Thursday' then 4
        when 'Friday' then 5
        when 'Saturday' then 6
        when 'Sunday' then 7
    end
`;function Vi(e){let t=b(e);return Bi.replaceAll("${table}",v).replaceAll("${year_condition}",t)}var Hi={Monday:`Mon`,Tuesday:`Tue`,Wednesday:`Wed`,Thursday:`Thu`,Friday:`Fri`,Saturday:`Sat`,Sunday:`Sun`},Ui=({data:t,isLoading:n})=>{let[r,a]=(0,z.useState)(null),s=t?t.reduce((e,t)=>t.pct>e.pct?t:e,t[0]):void 0,l=t?Math.max(...t.map(e=>e.pct)):0;return(0,V.jsxs)(e,{title:`Your Power Day`,emoji:`📅`,isLoading:n,question:`Which day of the week do I listen the most?`,children:[t?.length?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:s.day_name,sublabel:`${s.stream_count.toLocaleString()} streams`,labelColor:`text-orange-400`}),(0,V.jsx)(`div`,{className:`grid grid-cols-7 gap-1`,onMouseLeave:()=>a(null),children:t.map(e=>{let t=e.day_name===s.day_name,n=e.pct/l*100;return(0,V.jsxs)(`div`,{className:`flex flex-col items-center gap-1`,children:[(0,V.jsx)(`div`,{className:`text-[10px] font-medium text-gray-600 dark:text-gray-400`,children:Hi[e.day_name]}),(0,V.jsx)(`div`,{className:`w-full h-16 bg-gray-200 dark:bg-slate-700/50 rounded-sm flex items-end overflow-hidden`,onMouseEnter:t=>{let n=t.currentTarget.getBoundingClientRect();a({x:n.left+n.width/2,y:n.top,day_name:e.day_name,stream_count:e.stream_count,ms_played:e.ms_played})},children:(0,V.jsx)(`div`,{className:`w-full rounded-sm transition-all duration-300 ${t?`bg-orange-400`:`bg-yellow-400`}`,style:{height:`${n}%`}})}),(0,V.jsxs)(`div`,{className:`text-[9px] text-gray-600 dark:text-gray-400`,children:[e.pct.toFixed(0),`%`]})]},e.day_name)})})]}):(0,V.jsx)(i,{}),r&&(0,V.jsx)(o,{x:r.x,y:r.y,title:r.day_name,rows:[`${r.stream_count.toLocaleString()} streams`,c(r.ms_played)]})]})};function Wi({year:e}){let{data:t,isLoading:n}=x({query:Vi(e),year:e});return(0,V.jsx)(Ui,{data:t,isLoading:n})}var Gi=`with
daily_streams as (
    select distinct ts::date as stream_date
    from \${table}
    where \${year_condition}
    order by ts::date
),

date_diffs as (
    select
        stream_date,
        date_diff(
            'day',
            lag(stream_date) over (order by stream_date),
            stream_date
        ) as day_diff
    from daily_streams
),

streak_groups as (
    select
        stream_date,
        sum(
            case when day_diff = 1 or day_diff is null then 0 else 1 end
        ) over (order by stream_date)
        as streak_id
    from date_diffs
),

streak_lengths as (
    select
        streak_id,
        count(*) as streak_length,
        min(stream_date) as start_date,
        max(stream_date) as end_date
    from streak_groups
    group by streak_id
)

select
    streak_length::integer as streak_days,
    start_date::varchar as start_date,
    end_date::varchar as end_date
from streak_lengths
order by streak_length desc
limit 1
`;function Ki(e){let t=b(e);return Gi.replaceAll("${table}",v).replaceAll("${year_condition}",t)}function qi(e){return new Date(e+`T00:00:00`).toLocaleDateString(`en-US`,{month:`short`,day:`numeric`,year:`numeric`})}var Ji=({data:t,isLoading:n,year:r})=>{let a=r===void 0?`What's my longest listening run ever?`:`What's my longest listening run in ${r}?`;return(0,V.jsx)(e,{title:`On a Roll`,emoji:`🔥`,isLoading:n,question:a,children:t?.streak_days?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:String(t.streak_days),sublabel:`days in a row`}),(0,V.jsxs)(l,{children:[qi(t.start_date),` –`,` `,qi(t.end_date)]})]}):(0,V.jsx)(i,{})})};function Yi({year:e}){let{data:t,isLoading:n}=S({query:Ki(e),year:e});return(0,V.jsx)(Ji,{data:t,isLoading:n,year:e})}var Xi=`select
    cast(cast(ts as date) as varchar) as stream_date,
    cast(sum(ms_played) / 3600000.0 as double) as hours_played
from \${table}
where \${year_condition}
group by cast(ts as date)
order by hours_played desc
limit 1
`;function Zi(e){let t=b(e);return Xi.replaceAll("${table}",v).replaceAll("${year_condition}",t)}function Qi(e){return new Date(e+`T00:00:00`).toLocaleDateString(`en-US`,{month:`long`,day:`numeric`,year:`numeric`})}function $i(e){let t=Math.floor(e),n=Math.round((e-t)*60);return n===0?`${t}h`:`${t}h ${n}min`}var ea=({data:t,isLoading:n,year:r})=>{let a=r===void 0?`What's my most immersive day ever?`:`What's my most immersive day in ${r}?`;return(0,V.jsx)(e,{title:`Deep Dive`,emoji:`🎧`,isLoading:n,question:a,children:t?.hours_played?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:$i(t.hours_played),sublabel:`in a day`}),(0,V.jsx)(l,{children:Qi(t.stream_date)})]}):(0,V.jsx)(i,{})})};function ta({year:e}){let{data:t,isLoading:n}=S({query:Zi(e),year:e});return(0,V.jsx)(ea,{data:t,isLoading:n,year:e})}var na=`select
    cast(cast(ts as date) as varchar) as stream_date,
    cast(count(distinct artist_name) as integer) as artist_count
from \${table}
where \${year_condition}
group by cast(ts as date)
order by artist_count desc
limit 1
`;function ra(e){let t=b(e);return na.replaceAll("${table}",v).replaceAll("${year_condition}",t)}function ia(e){return new Date(e+`T00:00:00`).toLocaleDateString(`en-US`,{month:`long`,day:`numeric`,year:`numeric`})}var aa=({data:t,isLoading:n,year:r})=>{let a=r===void 0?`My most diverse listening day ever?`:`My most diverse listening day in ${r}?`;return(0,V.jsx)(e,{title:`Eclectic Day`,emoji:`🎨`,isLoading:n,question:a,children:t?.artist_count?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:String(t.artist_count),sublabel:`different artists`}),(0,V.jsx)(l,{children:ia(t.stream_date)})]}):(0,V.jsx)(i,{})})};function oa({year:e}){let{data:t,isLoading:n}=S({query:ra(e),year:e});return(0,V.jsx)(aa,{data:t,isLoading:n,year:e})}var sa=`select
    stream_date::varchar as stream_date,
    stream_count::double as stream_count
from \${table}
where \${year_condition}
order by stream_date
`;function ca(e){let t=b(e,`year(stream_date)`);return sa.replaceAll("${table}",et).replaceAll("${year_condition}",t)}function la({year:e}){let{data:t,isLoading:n}=x({query:ca(e),year:e});return(0,V.jsx)(ut,{data:t,year:e,isLoading:n})}function ua({year:e}){return e===void 0?(0,V.jsx)(ut,{data:void 0,year:void 0}):(0,V.jsx)(la,{year:e})}var da=`select
    play_hour::int as play_hour,
    coalesce(count_streams, 0)::double as count_streams,
    coalesce(ms_played, 0)::double as ms_played
from (select unnest(range(24)) as play_hour)
left join (
    select
        hour(ts::datetime) as play_hour,
        count(*) as count_streams,
        sum(ms_played) as ms_played
    from \${table}
    where \${year_condition}
    group by hour(ts::datetime)
) using (play_hour)
order by play_hour
`;function fa(e){let t=b(e);return da.replaceAll("${table}",v).replaceAll("${year_condition}",t)}function pa({year:e,maxHourlyCount:t}){let{data:n,isLoading:r}=x({query:fa(e),year:e});return(0,V.jsx)(st,{data:n,maxHourlyCount:t,isLoading:r})}var ma=`select
    count(*)::double as session_count,
    max(duration_ms)::double as longest_session_ms,
    max(track_count)::double as longest_session_track_count,
    mode(hour(session_start::timestamp))::integer as peak_start_hour,
    avg(duration_ms) as avg_duration_ms,
    median(track_count) as median_tracks,
    max_by(session_start, duration_ms) as longest_session_date
from \${table}
where \${year_condition}
`;function ha(e){let t=b(e,`year(session_start::date)`);return ma.replaceAll("${table}",$e).replaceAll("${year_condition}",t)}function ga(e){return e<12e5?{label:`Express`,emoji:`🏃`,color:`text-green-400`}:e<36e5?{label:`Balanced`,emoji:`🎧`,color:`text-blue-400`}:{label:`Marathon`,emoji:`🏔️`,color:`text-purple-400`}}var _a=({data:t,isLoading:n})=>{let r=t?ga(t.avg_duration_ms):null;return(0,V.jsx)(e,{title:`Listening sessions`,emoji:`🎛️`,isLoading:n,question:`How are my listening sessions structured?`,className:`h-full`,children:t?.session_count?(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(C,{label:r.label,sublabel:`${t.session_count.toLocaleString()} sessions`,emoji:r.emoji,labelColor:r.color}),(0,V.jsxs)(`div`,{className:`space-y-3`,children:[(0,V.jsxs)(`div`,{className:`grid grid-cols-2 gap-2 text-sm`,children:[(0,V.jsxs)(`div`,{className:`text-center p-2 bg-gray-100 dark:bg-slate-700/50 rounded-lg`,children:[(0,V.jsx)(`div`,{className:`font-semibold text-gray-800 dark:text-gray-200`,children:c(Math.round(t.avg_duration_ms))}),(0,V.jsx)(`div`,{className:`text-xs text-gray-500 dark:text-gray-400`,children:`average duration`})]}),(0,V.jsxs)(`div`,{className:`text-center p-2 bg-gray-100 dark:bg-slate-700/50 rounded-lg`,children:[(0,V.jsxs)(`div`,{className:`font-semibold text-gray-800 dark:text-gray-200`,children:[Math.round(t.median_tracks),` tracks`]}),(0,V.jsx)(`div`,{className:`text-xs text-gray-500 dark:text-gray-400`,children:`median per session`})]})]}),(0,V.jsxs)(l,{children:[`Longest:`,` `,c(Math.round(t.longest_session_ms)),` `,`— `,t.longest_session_track_count,` tracks on`,` `,new Date(t.longest_session_date).toLocaleDateString()]}),(0,V.jsxs)(l,{children:[`Favorite start time:`,` `,String(t.peak_start_hour).padStart(2,`0`),`h`]}),(0,V.jsx)(`p`,{className:`text-[10px] text-gray-400 dark:text-gray-600 text-center`,children:`A session = consecutive streams with gaps ≤ 15 min`})]})]}):(0,V.jsx)(i,{})})};function va({year:e}){let{data:t,isLoading:n}=S({query:ha(e),year:e});return(0,V.jsx)(_a,{data:t,isLoading:n})}var ya=`select
    artist_name,
    count(*)::double as count_streams,
    sum(ms_played)::double as ms_played
from \${table}
where
    artist_name is not null
    and \${year_condition}
group by artist_name
order by count_streams desc
limit 5
`;function ba(e){let t=b(e);return ya.replaceAll("${table}",v).replaceAll("${year_condition}",t)}var xa=(0,z.memo)(function({data:t,isLoading:n}){let r=(t??[]).map(e=>({primary:e.artist_name,secondary:c(e.ms_played).split(` `)[0],score:e.count_streams.toLocaleString()}));return(0,V.jsx)(e,{title:`Top Artists`,emoji:`🎤`,isLoading:n,children:t?.length?(0,V.jsx)(ct,{items:r}):(0,V.jsx)(i,{})})});function Sa({year:e}){let{data:t,isLoading:n}=x({query:ba(e),year:e});return(0,V.jsx)(xa,{data:t,isLoading:n})}var Ca=`select
    album_name,
    artist_name,
    count(*)::double as count_streams,
    sum(ms_played)::double as ms_played
from \${table}
where
    album_name is not null
    and artist_name is not null
    and \${year_condition}
group by album_name, artist_name
order by count_streams desc
limit 5
`;function wa(e){let t=b(e);return Ca.replaceAll("${table}",v).replaceAll("${year_condition}",t)}var Ta=(0,z.memo)(function({data:t,isLoading:n}){let r=(t??[]).map(e=>({primary:e.album_name,secondary:e.artist_name,score:e.count_streams.toLocaleString()}));return(0,V.jsx)(e,{title:`Top Albums`,emoji:`💿`,isLoading:n,children:t?.length?(0,V.jsx)(ct,{items:r}):(0,V.jsx)(i,{})})});function Ea({year:e}){let{data:t,isLoading:n}=x({query:wa(e),year:e});return(0,V.jsx)(Ta,{data:t,isLoading:n})}var Da=`select
    track_name,
    artist_name,
    count(*)::double as count_streams,
    sum(ms_played)::double as ms_played
from \${table}
where
    track_name is not null
    and artist_name is not null
    and \${year_condition}
group by track_name, artist_name
order by count_streams desc
limit 5
`;function Oa(e){let t=b(e);return Da.replaceAll("${table}",v).replaceAll("${year_condition}",t)}var ka=(0,z.memo)(function({data:t,isLoading:n}){let r=(t??[]).map(e=>({primary:e.track_name,secondary:e.artist_name,score:e.count_streams.toLocaleString()}));return(0,V.jsx)(e,{title:`Top Tracks`,emoji:`🎵`,isLoading:n,children:t?.length?(0,V.jsx)(ct,{items:r}):(0,V.jsx)(i,{})})});function Aa({year:e}){let{data:t,isLoading:n}=x({query:Oa(e),year:e});return(0,V.jsx)(ka,{data:t,isLoading:n})}var ja=(0,z.memo)(Or),Ma=(0,z.memo)(Mr),Na=(0,z.memo)(Lr),Pa=(0,z.memo)(Vr),Fa=(0,z.memo)(Gr),Ia=(0,z.memo)(Qr),La=(0,z.memo)(ni),Ra=(0,z.memo)(si),za=(0,z.memo)(Ai),Ba=(0,z.memo)(Pi),Va=(0,z.memo)(zi),Ha=(0,z.memo)(Wi),Ua=(0,z.memo)(Yi),Wa=(0,z.memo)(ta),Ga=(0,z.memo)(oa),Ka=(0,z.memo)(ua),qa=(0,z.memo)(pa),Ja=(0,z.memo)(va),Ya=(0,z.memo)(Sa),Xa=(0,z.memo)(Ea),Za=(0,z.memo)(Aa);function Qa(){let[e,n]=(0,z.useState)(void 0),[r,i]=(0,z.useState)(),a=ot(e,250),o=(0,z.useCallback)(async()=>{try{let e=await s(rt);i(e[0]||void 0)}catch{}},[]);return(0,z.useEffect)(()=>{o()},[o]),(0,z.useEffect)(()=>(window.addEventListener(t,o),()=>window.removeEventListener(t,o)),[o]),(0,z.useEffect)(()=>{r&&n(new Date(Number(r.max_datetime)).getFullYear())},[r]),(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(`div`,{className:`mt-4 mb-6`,children:(0,V.jsx)(za,{})}),r&&(0,V.jsxs)(V.Fragment,{children:[(0,V.jsx)(at,{value:e,min:new Date(Number(r.min_datetime)).getFullYear(),max:new Date(Number(r.max_datetime)).getFullYear(),onChange:n}),(0,V.jsxs)(`div`,{className:`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4`,children:[(0,V.jsx)(Za,{year:a}),(0,V.jsx)(Ya,{year:a}),(0,V.jsx)(Xa,{year:a}),(0,V.jsx)(`div`,{className:`md:col-span-3`,children:(0,V.jsx)(Ka,{year:a})}),(0,V.jsx)(ja,{year:a}),(0,V.jsx)(Ma,{year:a}),(0,V.jsx)(Na,{year:a}),(0,V.jsx)(`div`,{className:`md:col-span-2`,children:(0,V.jsx)(Fa,{year:a})}),(0,V.jsx)(Pa,{year:a}),(0,V.jsx)(Ia,{year:a}),(0,V.jsx)(`div`,{className:`row-span-2`,children:(0,V.jsx)(Va,{year:a})}),(0,V.jsx)(La,{year:a}),(0,V.jsx)(`div`,{className:`row-span-2`,children:(0,V.jsx)(Ja,{year:a})}),(0,V.jsx)(Ra,{year:a}),(0,V.jsx)(`div`,{className:`row-span-3 md:col-span-2`,children:(0,V.jsx)(qa,{year:a})}),(0,V.jsx)(Ba,{year:a}),(0,V.jsx)(Ha,{year:a}),(0,V.jsx)(Ua,{year:a}),(0,V.jsx)(Wa,{year:a}),(0,V.jsx)(Ga,{year:a})]})]})]})}function $a(){return(0,V.jsxs)(`svg`,{width:`50`,height:`50`,viewBox:`0 0 50 50`,xmlns:`http://www.w3.org/2000/svg`,children:[(0,V.jsx)(`defs`,{children:(0,V.jsxs)(`linearGradient`,{id:`spinner-gradient`,x1:`0%`,y1:`0%`,x2:`100%`,y2:`0%`,children:[(0,V.jsx)(`stop`,{offset:`0%`,style:{stopColor:`#3498db`,stopOpacity:1}}),(0,V.jsx)(`stop`,{offset:`100%`,style:{stopColor:`#e74c3c`,stopOpacity:1}})]})}),(0,V.jsx)(`circle`,{cx:`25`,cy:`25`,r:`20`,fill:`none`,strokeWidth:`5`,stroke:`url(#spinner-gradient)`,strokeLinecap:`round`,children:(0,V.jsx)(`animateTransform`,{attributeName:`transform`,type:`rotate`,dur:`1s`,from:`0 25 25`,to:`360 25 25`,repeatCount:`indefinite`})})]})}var eo=(0,z.lazy)(()=>ft(()=>import(`./LabView.BxaHghTf.js`).then(e=>({default:e.LabView})),__vite__mapDeps([0,1,2,3,4,5,6,7]))),to=(0,z.lazy)(()=>ft(()=>import(`./ChatView.DRYezENc.js`).then(e=>({default:e.ChatView})),__vite__mapDeps([8,2,3,4,5,6,9,10,7]))),no=(0,z.lazy)(()=>ft(()=>import(`./QueryView.C2a9KEHz.js`).then(e=>({default:e.QueryView})),__vite__mapDeps([11,2,4]))),ro=[{id:`simple`,label:`✨ Simple`,tooltip:`Curated and guided overview of your listening data`},{id:`lab`,label:`🔬 Lab`,tooltip:`Experimental insights and advanced visualizations`},{id:`chat`,label:`💬 Chat (beta)`,tooltip:`Conversational exploration using a built-in LLM`},{id:`query`,label:`⌨️ Query`,tooltip:`Direct SQL-based exploration of the dataset`}];function io(){return(0,V.jsx)(`div`,{className:`flex justify-center py-12`,children:(0,V.jsx)($a,{})})}function Q({id:e,active:t,children:n}){return(0,V.jsx)(`div`,{role:`tabpanel`,id:`panel-${e}`,"aria-labelledby":`tab-${e}`,tabIndex:t?0:-1,hidden:!t,children:(0,V.jsx)(nt.Provider,{value:t,children:n})})}function ao(){let[e,t]=(0,z.useState)(`simple`),[n,r]=(0,z.useState)(()=>new Set([`simple`])),[i,a]=(0,z.useState)(0),o=(0,z.useRef)(void 0),s=ro.findIndex(t=>t.id===e),c=(0,z.useCallback)(e=>{t(e),r(t=>t.has(e)?t:new Set(t).add(e))},[]),l=(0,z.useCallback)(e=>{o.current=e,c(`query`),a(e=>e+1)},[c]);return(0,V.jsx)(lt.Provider,{value:l,children:(0,V.jsxs)(`div`,{className:`py-8 animate-slide-up`,children:[(0,V.jsxs)(`div`,{className:`relative mb-8 bg-gray-100 dark:bg-slate-800/50 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-gray-300/60 dark:border-slate-700/50 max-w-xl mx-auto`,children:[(0,V.jsx)(`div`,{className:`absolute top-1.5 left-1.5 h-[calc(100%-0.75rem)] bg-gradient-brand rounded-xl shadow-glow transition-transform duration-300 ease-out`,style:{width:`calc(${(100/ro.length).toFixed(4)}% - 0.25rem)`,transform:`translateX(calc(${s} * (100% + 0.125rem)))`}}),(0,V.jsx)(`div`,{className:`relative flex gap-1`,role:`tablist`,children:ro.map(t=>(0,V.jsx)(`button`,{id:`tab-${t.id}`,role:`tab`,"aria-selected":e===t.id,"aria-controls":`panel-${t.id}`,title:t.tooltip,onClick:()=>c(t.id),className:`relative z-10 flex-1 px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-300 ${e===t.id?`text-white`:`text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200`}`,children:t.label},t.id))})]}),(0,V.jsxs)(`div`,{children:[(0,V.jsx)(Q,{id:`simple`,active:e===`simple`,children:(0,V.jsx)(Qa,{})}),n.has(`lab`)&&(0,V.jsx)(Q,{id:`lab`,active:e===`lab`,children:(0,V.jsx)(z.Suspense,{fallback:(0,V.jsx)(io,{}),children:(0,V.jsx)(eo,{})})}),n.has(`chat`)&&(0,V.jsx)(Q,{id:`chat`,active:e===`chat`,children:(0,V.jsx)(z.Suspense,{fallback:(0,V.jsx)(io,{}),children:(0,V.jsx)(to,{})})}),n.has(`query`)&&(0,V.jsx)(Q,{id:`query`,active:e===`query`,children:(0,V.jsx)(z.Suspense,{fallback:(0,V.jsx)(io,{}),children:(0,V.jsx)(no,{initialQuery:o.current,onQueryConsumed:()=>{o.current=void 0}},i)})})]})]})})}var oo=8e3;function so({message:e,onDismiss:t}){let[n,r]=(0,z.useState)(!1),i=(0,z.useRef)(oo),a=(0,z.useRef)(Date.now());return(0,z.useEffect)(()=>{i.current=oo,a.current=Date.now()},[e]),(0,z.useEffect)(()=>{if(n){i.current=Math.max(0,i.current-(Date.now()-a.current));return}a.current=Date.now();let e=setTimeout(t,i.current);return()=>clearTimeout(e)},[n,e,t]),(0,V.jsxs)(`div`,{role:`alert`,"aria-live":`assertive`,"aria-atomic":`true`,onMouseEnter:()=>r(!0),onMouseLeave:()=>r(!1),className:`fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-lg bg-rose-700 px-5 py-3 text-white shadow-lg`,children:[(0,V.jsx)(`span`,{className:`select-text`,children:e}),(0,V.jsx)(`button`,{type:`button`,onClick:t,className:`ml-1 rounded p-0.5 hover:bg-rose-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white`,"aria-label":`Dismiss error`,children:`✕`})]})}var co={select:`Waking the duck…`,instantiate:`Teaching it to swim…`,connect:`Smoothing feathers…`,extensions:`Almost afloat…`};function lo({initialDb:e=null,initialIsDataDropped:t=!1,initialIsDataReady:n=!1}){let{db:r,stage:i,percent:a,error:o,retry:s}=br({initialDb:e}),[c,l]=(0,z.useState)(t),[u,d]=(0,z.useState)(n),[f,p]=(0,z.useState)(null),[ee,m]=(0,z.useState)(null),te=(0,z.useCallback)(()=>p(null),[]),{isDemoReady:ne,handleDemoButtonClick:re,demoJsonUrl:ie,demoProgress:ae}=yr({onFail:()=>p(`Could not load the demo data. Please try again.`)}),h=ee??ae;async function oe(e){if(e){d(!1),l(!0),m(null);try{await mr(e,(e,t)=>m({stage:e,percent:t})),d(!0)}catch(e){console.error(`Failed to upload files:`,e),d(!1),l(!1),p(cr(e))}finally{m(null)}}}return r?(0,V.jsxs)(V.Fragment,{children:[(!c||u)&&!h&&(0,V.jsxs)(`div`,{className:`flex flex-col md:flex-row gap-4 items-stretch animate-fade-in motion-reduce:animate-none`,children:[(0,V.jsx)(`div`,{className:`flex-grow transition-all duration-300`,children:(0,V.jsx)(ur,{handleValidatedFiles:oe,onFail:e=>p(cr(e))})}),(0,V.jsxs)(`div`,{className:`flex flex-col justify-center gap-4`,children:[(0,V.jsx)(_r,{label:`?`,tooltip:`How do I get my data?`}),ie&&(0,V.jsx)(gr,{label:`↓`,tooltip:`Load demo data`,handleClick:re})]})]}),h&&(0,V.jsx)(hr,{stage:h.stage,percent:h.percent}),(u||ne)&&(0,V.jsx)(ao,{}),f&&(0,V.jsx)(so,{message:f,onDismiss:te})]}):(0,V.jsx)(wr,{stage:co[i??`select`],percent:a,error:o,onRetry:s})}var uo=`m-auto w-full max-w-7xl px-6 sm:px-14 md:px-24 lg:px-32 leading-7`;function fo(){return(0,V.jsx)(`footer`,{className:`relative z-10 py-10 print:hidden ${uo}`,children:(0,V.jsx)(`p`,{className:`text-sm text-slate-500 dark:text-slate-400`,children:`Music stats • made with ❤️ & 🔐`})})}var $=`flex items-center rounded-sm text-slate-900 dark:text-white hover:text-violet-600 dark:hover:text-violet-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500`,po={system:{icon:`M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z`,label:e=>`System (${e})`},dark:{icon:`M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z`,label:()=>`Dark`},light:{icon:`M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z`,label:()=>`Light`}},mo=({path:e})=>(0,V.jsx)(`svg`,{"aria-hidden":`true`,className:`w-3.5 h-3.5`,fill:`none`,stroke:`currentColor`,viewBox:`0 0 24 24`,children:(0,V.jsx)(`path`,{strokeLinecap:`round`,strokeLinejoin:`round`,strokeWidth:2,d:e})}),ho=e=>{let t=r.indexOf(e);return r[(t+1)%r.length]};function go(){let{theme:e,setTheme:t,systemTheme:n}=(0,z.useContext)(u),r=po[e],i=r.label(n),a=ho(e),o=po[a].label(n);return(0,V.jsx)(`button`,{type:`button`,onClick:()=>t(a),className:$,"aria-label":`Current theme: ${i}. Click to change to ${o}.`,title:i,children:(0,V.jsx)(mo,{path:r.icon})})}var _o=`https://github.com/Gudsfile/tracksy`,vo=`https://gudsfile.github.io/tracksy/blog/`,yo=`M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z`,bo=300,xo=`(prefers-reduced-motion: reduce)`,So=()=>window.matchMedia?.(xo)?.matches??!1;function Co(){let[e,t]=(0,z.useState)(()=>+!!So());return(0,z.useEffect)(()=>{if(So())return;let e=0,n=()=>{e=0,t(Math.min(window.scrollY/bo,1))},r=()=>{e||=window.requestAnimationFrame(n)};return n(),window.addEventListener(`scroll`,r,{passive:!0}),()=>{window.removeEventListener(`scroll`,r),e&&window.cancelAnimationFrame(e)}},[]),e}function wo(){let e=Co();return(0,V.jsxs)(V.Fragment,{children:[(0,V.jsxs)(`header`,{className:`fixed top-0 inset-x-0 z-50`,children:[(0,V.jsx)(`div`,{"data-testid":`header-background`,"aria-hidden":`true`,style:{opacity:e},className:`absolute inset-0 bg-gray-50/80 dark:bg-slate-950/80 backdrop-blur-2xl shadow-2xl`}),(0,V.jsx)(`div`,{className:`relative ${uo}`,children:(0,V.jsxs)(`div`,{className:`flex items-center w-full gap-2 p-1 pl-0`,children:[(0,V.jsxs)(`a`,{href:`/tracksy/pr-preview/pr-739`,className:`${$} gap-2 text-base font-medium min-w-0`,children:[(0,V.jsx)(`span`,{"aria-hidden":`true`,className:`text-[2rem] leading-10`,children:`🦆`}),(0,V.jsx)(`span`,{className:`truncate`,children:`Tracksy`})]}),(0,V.jsxs)(`nav`,{"aria-label":`Main menu`,className:`flex items-center gap-x-5 h-12 ms-auto`,children:[(0,V.jsxs)(`a`,{href:vo,target:`_blank`,rel:`noopener noreferrer`,"aria-label":`Read the blog (opens in a new tab)`,className:`${$} text-sm font-medium`,children:[`Read the blog`,(0,V.jsx)(`span`,{"aria-hidden":`true`,className:`ms-1`,children:`↗`})]}),(0,V.jsx)(`a`,{href:_o,target:`_blank`,rel:`noopener noreferrer`,"aria-label":`Tracksy on GitHub`,title:`Tracksy on GitHub`,className:$,children:(0,V.jsx)(`svg`,{"aria-hidden":`true`,className:`w-3.5 h-3.5`,viewBox:`0 0 496 512`,children:(0,V.jsx)(`path`,{fill:`currentColor`,d:yo})})}),(0,V.jsx)(go,{})]})]})})]}),(0,V.jsx)(`div`,{"aria-hidden":`true`,className:`h-14 shrink-0`})]})}function To(){return(0,V.jsx)(n,{children:(0,V.jsxs)(`div`,{className:`min-h-screen flex flex-col bg-gray-50 dark:bg-slate-950 relative transition-colors duration-300`,children:[(0,V.jsx)(wo,{}),(0,V.jsx)(`div`,{className:`flex flex-1 items-center justify-center px-4 relative z-10`,children:(0,V.jsxs)(`div`,{className:`max-w-4xl w-full mx-auto py-12`,children:[(0,V.jsx)(`h1`,{className:`text-4xl md:text-5xl font-bold text-center mb-8 animate-fade-in`,children:(0,V.jsx)(`a`,{href:`/tracksy/pr-preview/pr-739`,className:`bg-gradient-brand bg-clip-text text-transparent hover:opacity-80 transition-opacity drop-shadow-sm`,children:`Tracksy`})}),(0,V.jsx)(lo,{})]})}),(0,V.jsx)(fo,{})]})})}export{To as App};