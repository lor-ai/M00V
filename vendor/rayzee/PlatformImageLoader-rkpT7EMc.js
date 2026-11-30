import { _ as e, b as t, r as n, u as r, v as i } from "./BufferLayout-BuAcRLUv.js";
import { a, i as o, l as s, n as c, r as l, t as u } from "./TextureBuckets-Dg5JYo4K.js";
import { n as d, t as f } from "./EngineIssues-GvEu43Md.js";
import { a as p, b as m, p as h, u as g } from "./ViewTransforms-BTOicTB4.js";
import { r as _ } from "./Logger-X3x1K1yl.js";
import { DataArrayTexture as v, DataTexture as y, DataUtils as ee, FloatType as b, HalfFloatType as te, LinearFilter as x, LinearSRGBColorSpace as ne, LoaderUtils as re, NoToneMapping as ie, RGBAFormat as S, RGFormat as ae, RedFormat as oe, RepeatWrapping as se, SRGBColorSpace as C, Texture as ce, UnsignedByteType as w, UnsignedShortType as le } from "three";
// src/materials/MaterialPacking.js
var ue = [
	1,
	0,
	0,
	0,
	1,
	0,
	0,
	0
], de = [
	["mapMatrix", r.ALBEDO_TRANSFORM],
	["normalMapMatrices", r.NORMAL_TRANSFORM],
	["roughnessMapMatrices", r.ROUGHNESS_TRANSFORM],
	["metalnessMapMatrices", r.METALNESS_TRANSFORM],
	["emissiveMapMatrices", r.EMISSIVE_TRANSFORM],
	["bumpMapMatrices", r.BUMP_TRANSFORM],
	["displacementMapMatrices", r.DISPLACEMENT_TRANSFORM]
], fe = Object.freeze(/* @__PURE__ */ new Set([
	"metalness",
	"roughness",
	"transmission",
	"opacity",
	"clearcoat",
	"clearcoatRoughness",
	"sheen",
	"sheenRoughness",
	"specularIntensity",
	"iridescence",
	"subsurface",
	"anisotropy",
	"diffuseTransmission",
	"diffuseRoughness"
])), pe = (e) => Math.min(Math.max(e, 0), 1);
function T(e, t) {
	let n = typeof e == "boolean" ? +e : e;
	return Number.isFinite(n) ? n : t;
}
var me = (e, t) => t && Number.isFinite(e) ? -Math.abs(e) : e;
function E(e) {
	return Number.isInteger(e) ? e : -1;
}
function D(e, t, n, r) {
	let i = n?.r ?? n?.[0] ?? n?.x, a = n?.g ?? n?.[1] ?? n?.y, o = n?.b ?? n?.[2] ?? n?.z;
	e[t] = T(i, r[0]), e[t + 1] = T(a, r[1]), e[t + 2] = T(o, r[2]);
}
function he(e, n, i) {
	let a = (t, r, i) => {
		e[n + t] = T(r, i);
	}, o = (t, r, i) => {
		e[n + t] = pe(T(r, i));
	};
	a(r.IOR, i.ior, s.ior), o(r.TRANSMISSION, i.transmission, s.transmission), a(r.THICKNESS, i.thickness, s.thickness), a(r.EMISSIVE_INTENSITY, i.emissiveIntensity, s.emissiveIntensity), D(e, n + r.ATTENUATION_COLOR, i.attenuationColor, s.attenuationColor), e[n + r.ATTENUATION_DISTANCE] = t(i.attenuationDistance ?? s.attenuationDistance), o(r.OPACITY, i.opacity, s.opacity), a(r.SIDE, i.side, s.side), a(r.TRANSPARENT, i.transparent, s.transparent), a(r.ALPHA_TEST, i.alphaTest, s.alphaTest), a(r.ALPHA_MODE, i.alphaMode, s.alphaMode), a(r.DEPTH_WRITE, i.depthWrite, s.depthWrite);
	let c = i.normalScale, l = typeof c == "number" ? c : void 0;
	a(r.NORMAL_SCALE, me(l ?? c?.x ?? c?.[0], i.normalGreenUp), s.normalScale[0]), D(e, n + r.COLOR, i.color, s.color), o(r.METALNESS, i.metalness, s.metalness), D(e, n + r.EMISSIVE, i.emissive, s.emissive), o(r.ROUGHNESS, i.roughness, s.roughness), e[n + r.ALBEDO_MAP_INDEX] = E(i.map), e[n + r.NORMAL_MAP_INDEX] = E(i.normalMap), e[n + r.ROUGHNESS_MAP_INDEX] = E(i.roughnessMap), e[n + r.METALNESS_MAP_INDEX] = E(i.metalnessMap), e[n + r.EMISSIVE_MAP_INDEX] = E(i.emissiveMap), e[n + r.BUMP_MAP_INDEX] = E(i.bumpMap), e[n + r.DIFFUSE_ROUGHNESS_MAP_INDEX] = E(i.diffuseRoughnessMap), o(r.CLEARCOAT, i.clearcoat, s.clearcoat), o(r.CLEARCOAT_ROUGHNESS, i.clearcoatRoughness, s.clearcoatRoughness), a(r.DISPERSION, i.dispersion, s.dispersion), o(r.DIFFUSE_ROUGHNESS, i.diffuseRoughness, s.diffuseRoughness), o(r.SHEEN, i.sheen, s.sheen), o(r.SHEEN_ROUGHNESS, i.sheenRoughness, s.sheenRoughness), D(e, n + r.SHEEN_COLOR, i.sheenColor, s.sheenColor), o(r.DIFFUSE_TRANSMISSION, i.diffuseTransmission, s.diffuseTransmission), o(r.SPECULAR_INTENSITY, i.specularIntensity, s.specularIntensity), D(e, n + r.SPECULAR_COLOR, i.specularColor, s.specularColor), o(r.IRIDESCENCE, i.iridescence, s.iridescence), a(r.IRIDESCENCE_IOR, i.iridescenceIOR, s.iridescenceIOR), a(r.IRIDESCENCE_THICKNESS_RANGE, i.iridescenceThicknessRange?.[0], s.iridescenceThicknessRange[0]), a(r.IRIDESCENCE_THICKNESS_RANGE + 1, i.iridescenceThicknessRange?.[1], s.iridescenceThicknessRange[1]), a(r.BUMP_SCALE, i.bumpScale, s.bumpScale), a(r.DISPLACEMENT_SCALE, i.displacementScale, s.displacementScale), e[n + r.DISPLACEMENT_MAP_INDEX] = E(i.displacementMap), a(r.DISPLACEMENT_BIAS, i.displacementBias, s.displacementBias);
	for (let [t, r] of de) {
		let a = i[t];
		for (let t = 0; t < 8; t++) e[n + r + t] = T(a?.[t], ue[t]);
	}
	D(e, n + r.SUBSURFACE_COLOR, i.subsurfaceColor, s.subsurfaceColor), o(r.SUBSURFACE, i.subsurface, s.subsurface), D(e, n + r.SUBSURFACE_RADIUS, i.subsurfaceRadius, s.subsurfaceRadius), a(r.SUBSURFACE_RADIUS_SCALE, i.subsurfaceRadiusScale, s.subsurfaceRadiusScale), a(r.SUBSURFACE_ANISOTROPY, i.subsurfaceAnisotropy, s.subsurfaceAnisotropy), o(r.ANISOTROPY, i.anisotropy, s.anisotropy), a(r.ANISOTROPY_ROTATION, i.anisotropyRotation, s.anisotropyRotation), e[n + r.ANISOTROPY_MAP_INDEX] = E(i.anisotropyMap), e[n + r.TRANSMISSION_MAP_INDEX] = E(i.transmissionMap), e[n + r.CLEARCOAT_MAP_INDEX] = E(i.clearcoatMap), e[n + r.CLEARCOAT_ROUGHNESS_MAP_INDEX] = E(i.clearcoatRoughnessMap), e[n + r.SHEEN_COLOR_MAP_INDEX] = E(i.sheenColorMap), e[n + r.SHEEN_ROUGHNESS_MAP_INDEX] = E(i.sheenRoughnessMap), e[n + r.IRIDESCENCE_MAP_INDEX] = E(i.iridescenceMap), e[n + r.IRIDESCENCE_THICKNESS_MAP_INDEX] = E(i.iridescenceThicknessMap), e[n + r.SPECULAR_INTENSITY_MAP_INDEX] = E(i.specularIntensityMap), e[n + r.SPECULAR_COLOR_MAP_INDEX] = E(i.specularColorMap), D(e, n + r.DIFFUSE_TRANSMISSION_COLOR, i.diffuseTransmissionColor, s.diffuseTransmissionColor), e[n + r.DIFFUSE_TRANSMISSION_MAP_INDEX] = E(i.diffuseTransmissionMap), e[n + r.DIFFUSE_TRANSMISSION_COLOR_MAP_INDEX] = E(i.diffuseTransmissionColorMap), e[n + r.CLEARCOAT_NORMAL_MAP_INDEX] = E(i.clearcoatNormalMap);
	let u = i.clearcoatNormalScale;
	a(r.CLEARCOAT_NORMAL_SCALE, me(typeof u == "number" ? u : u?.x ?? u?.[0], i.clearcoatNormalGreenUp), s.clearcoatNormalScale[0]), a(r.BUMP_DISTANCE, i.bumpDistance, s.bumpDistance), e[n + r.BUMP_MAP_WIDTH] = T(i.bumpMapSize?.[0], 0), e[n + r.BUMP_MAP_HEIGHT] = T(i.bumpMapSize?.[1], 0), a(r.RELATIVE_IOR, i.relativeIOR, s.relativeIOR);
}
// src/Platform.js
var O = {
	Worker: null,
	decodeImage: null,
	readFile: null,
	DOMParser: null,
	threads: null
};
function ge(e) {
	if (!e) return;
	let { threads: t } = e;
	if (t != null && !(Number.isInteger(t) && t >= 1)) throw TypeError(`configurePlatform: threads is a whole number from 1, or null for every core (got ${String(t)})`);
	Object.assign(O, e);
}
function k() {
	return O;
}
function A() {
	return O.threads ?? (typeof navigator < "u" && navigator.hardwareConcurrency || 4);
}
function _e() {
	return !!O.decodeImage || typeof self < "u" && (typeof createImageBitmap < "u" || typeof document < "u");
}
function ve() {
	return !!O.Worker || typeof Worker < "u";
}
var j = /* @__PURE__ */ new Map();
async function ye(e, t) {
	let n = Object.entries(e).filter(([e, t]) => t && (j.has(e) || globalThis[e] === void 0)).map(([e]) => e);
	for (let t of n) j.has(t) || j.set(t, {
		value: globalThis[t] = e[t],
		holders: 0
	}), j.get(t).holders++;
	try {
		return await t();
	} finally {
		for (let e of n) {
			let t = j.get(e);
			--t.holders > 0 || (j.delete(e), globalThis[e] === t.value && delete globalThis[e]);
		}
	}
}
function be(e) {
	return ye({ Worker: O.Worker }, e);
}
function M(e, t) {
	let n = O.Worker;
	if (!n) return new e(t);
	let r = Object.prototype.hasOwnProperty.call(globalThis, "Worker"), i = globalThis.Worker;
	globalThis.Worker = n;
	try {
		return new e(t);
	} finally {
		r ? globalThis.Worker = i : delete globalThis.Worker;
	}
}
function xe() {
	return typeof MessageChannel > "u" ? new Promise((e) => setTimeout(e, 0)) : new Promise((e) => {
		let { port1: t, port2: n } = new MessageChannel();
		t.onmessage = () => {
			t.close(), e();
		}, n.postMessage(null);
	});
}
function N(e = 30) {
	let t = performance.now(), n = () => {
		t = performance.now();
	};
	return () => performance.now() - t < e ? null : xe().then(n);
}
// src/materials/TexturesWorker.js?worker&inline
var Se = "const e={VEC4_PER_BVH_NODE:4,FLOATS_PER_VEC4:4,MIN_TEXTURE_WIDTH:4,BUFFER_POOL_SIZE:20,CANVAS_POOL_SIZE:12,CACHE_SIZE_LIMIT:50,MAX_TEXTURE_SIZE:8192,DEFAULT_MAX_TEXTURE_SIZE:4096,MAX_TEXTURES_LIMIT:1024,MATERIAL_BUCKET_COUNT:4,BUCKET_LAYER_STRIDE:256};function t(t,n){let r=Math.ceil(Math.max(1,t)/64)*64;return Math.min(n,Math.max(e.MIN_TEXTURE_WIDTH,r))}let n,r;const i={CHUNK_SIZE:8,ADAPTIVE_CHUNK_SIZE:!0,MEMORY_SAFETY_FACTOR:.8};let a=null,o=[];function s(){let e=o;return o=[],e}function c(e){if(e.stream===`begin`){let{width:t,height:n,depth:r}=e;a={width:t,height:n,depth:r,context:new OffscreenCanvas(t,n).getContext(`2d`,{willReadFrequently:!0,alpha:!0,desynchronized:!0}),data:new Uint8Array(t*n*r*4)};return}let{width:t,height:n,depth:r,context:i,data:o}=a;e.stream===`layer`?(i.clearRect(0,0,t,n),i.drawImage(e.bitmap,0,0),e.bitmap.close(),o.set(i.getImageData(0,0,t,n).data,t*n*4*e.index),self.postMessage({stream:`ack`,index:e.index})):(a=null,self.postMessage({data:o.buffer,width:t,height:n,depth:r},[o.buffer]))}async function l({shared:e,width:t,height:i,layers:a}){(n.width!==t||n.height!==i)&&(n.width=t,n.height=i),r.imageSmoothingEnabled=!0,r.imageSmoothingQuality=`high`;let o=new Uint8Array(e),s=t*i*4;for(let{index:e,texture:n}of a)try{await h(n,o,e*s,t,i)}catch(t){console.warn(`Failed to process texture ${e}:`,t),o.fill(0,e*s,(e+1)*s)}}self.onmessage=async function(e){if(e.data.shared){try{n||u(e.data.maxTextureSize),await l(e.data);let t=s();self.postMessage({done:!0,thumbnails:t},t.map(e=>e.bitmap))}catch(e){self.postMessage({error:e.message})}return}if(e.data.stream){try{c(e.data)}catch(e){self.postMessage({error:e.message})}return}let{textures:t,maxTextureSize:r,method:i=`direct-transfer`,dims:a=null}=e.data;try{n||u(r);let e=await d(t,r,i,a),o=s();self.postMessage({...e,thumbnails:o},[e.data,...o.map(e=>e.bitmap)])}catch(e){console.error(`Worker processing failed:`,e),self.postMessage({error:e.message})}};function u(t){let i=Math.min(t,e.MAX_TEXTURE_SIZE);n=new OffscreenCanvas(i,i),r=n.getContext(`2d`,{willReadFrequently:!0,alpha:!0,desynchronized:!0})}async function d(e,t,n,r=null){switch(n){case`direct-transfer`:return await v(e,t,r);case`offscreen-optimized`:return await b(e,t);case`imageBitmap-batch`:return await x(e,t);default:return await v(e,t,r)}}async function f(e,t,n){let{maxWidth:r,maxHeight:i}=S(e,t),a=e.length,o=p(r,i,a),s=Math.ceil(a/o);console.log(`Processing ${a} textures in ${s} chunks of up to ${o} textures each`),console.log(`Texture dimensions: ${r}x${i}, Est. memory per chunk: ${(r*i*o*4/1024/1024).toFixed(2)}MB`);let c;try{c=new Uint8Array(r*i*a*4)}catch{return console.warn(`Failed to allocate full texture array, reducing dimensions`),await y(e,C(e,t),n)}let l=r*i*o*4,u;try{u=new Uint8Array(l)}catch{return console.warn(`Failed to allocate chunk buffer, reducing dimensions`),await y(e,C(e,t),n)}for(let t=0;t<s;t++){let n=t*o,s=Math.min(n+o,a),l=s-n,d=await m(e.slice(n,s),r,i,u.subarray(0,r*i*l*4)),f=n*r*i*4,p=l*r*i*4;c.set(new Uint8Array(d.data.slice(0,p)),f),t%2==1&&await new Promise(e=>setTimeout(e,0))}return{data:c.buffer,width:r,height:i,depth:a}}function p(e,t,n){if(!i.ADAPTIVE_CHUNK_SIZE)return Math.min(i.CHUNK_SIZE,n);let r=e*t*4/1048576,a;return a=r<=1?16:r<=4?8:r<=16?4:2,Math.min(a,n,i.CHUNK_SIZE*2)}async function m(e,t,i,a){(n.width!==t||n.height!==i)&&(n.width=t,n.height=i);let o=t*i*4;r.imageSmoothingEnabled=!0,r.imageSmoothingQuality=`high`;for(let n=0;n<e.length;n++){let r=e[n];try{await h(r,a,n*o,t,i)}catch(e){console.warn(`Failed to process texture ${n}:`,e);let t=n*o;a.fill(0,t,t+o)}}return{data:a.buffer,width:t,height:i,depth:e.length}}async function h(e,t,n,i,a){let s;if(e.isDirect&&e.bitmap){if(s=e.bitmap,e.copy){let{thumbnail:t}=e;t&&await createImageBitmap(e.bitmap,{resizeWidth:t.width,resizeHeight:t.height,resizeQuality:`medium`}).then(e=>o.push({id:t.id,bitmap:e}),()=>{}),s=await createImageBitmap(e.bitmap,{imageOrientation:`none`}),e.bitmap.close()}}else if(e.isImageData&&e.data){let t=new ImageData(new Uint8ClampedArray(e.data),e.width,e.height);s=await createImageBitmap(t,{resizeWidth:i,resizeHeight:a,resizeQuality:`high`})}else if(e.isBlob){let t=new Blob([e.data]);s=await createImageBitmap(t,{resizeWidth:i,resizeHeight:a,resizeQuality:`high`})}else throw Error(`Unknown texture data format`);r.clearRect(0,0,i,a),r.drawImage(s,0,0,i,a);let c=r.getImageData(0,0,i,a);t.set(c.data,n),s.close()}async function g(e,t,n){let r;try{r=new Uint8Array(t*n*e.length*4)}catch(r){console.warn(`Failed to allocate texture array in processTextureChunk, reducing dimensions`);let i=Math.max(1,Math.floor(t/2)),a=Math.max(1,Math.floor(n/2));if(i===t&&a===n)throw r;return await g(e,i,a)}return await m(e,t,n,r)}async function _(e,t,n,r,i){await h(e,n,r*i*4*t,r,i)}async function v(e,t,i=null){let{maxWidth:a,maxHeight:o}=i??S(e,t);(n.width!==a||n.height!==o)&&(n.width=a,n.height=o);let s=e.length,c;try{c=new Uint8Array(a*o*s*4)}catch(n){return console.error(`Failed to allocate texture array:`,n),await f(e,t,`direct-transfer`)}r.imageSmoothingEnabled=!0,r.imageSmoothingQuality=`high`;for(let t=0;t<e.length;t++){let n=e[t];try{await _(n,t,c,a,o)}catch(e){console.warn(`Failed to process texture ${t}:`,e);let n=a*o*4*t;c.fill(0,n,n+a*o*4)}}return{data:c.buffer,width:a,height:o,depth:s}}async function y(e,t,n){let{maxWidth:r,maxHeight:i}=t;return console.log(`Using reduced dimensions: ${r}x${i}`),await g(e,r,i,n)}async function b(e,t){let{maxWidth:i,maxHeight:a}=S(e,t);(n.width!==i||n.height!==a)&&(n.width=i,n.height=a);let o=e.length,s;try{s=new Uint8Array(i*a*o*4)}catch(n){return console.error(`Failed to allocate texture array:`,n),await f(e,t,`offscreen-optimized`)}r.imageSmoothingEnabled=!0,r.imageSmoothingQuality=`high`;for(let t=0;t<e.length;t++){let n=e[t];try{let e;if(n.isBlob){let t=new Blob([n.data]);e=await createImageBitmap(t,{resizeWidth:i,resizeHeight:a,resizeQuality:`high`})}else{let t=new ImageData(new Uint8ClampedArray(n.data),n.width,n.height);e=await createImageBitmap(t,{resizeWidth:i,resizeHeight:a,resizeQuality:`high`})}r.clearRect(0,0,i,a),r.drawImage(e,0,0);let o=r.getImageData(0,0,i,a),c=i*a*4*t;s.set(o.data,c),e.close()}catch(e){console.warn(`Failed to process texture ${t}:`,e);let n=i*a*4*t;s.fill(0,n,n+i*a*4)}}return{data:s.buffer,width:i,height:a,depth:o}}async function x(e,t){let{maxWidth:i,maxHeight:a}=S(e,t),o=e.length,s;try{s=new Uint8Array(i*a*o*4)}catch(n){return console.error(`Failed to allocate texture array:`,n),await f(e,t,`imageBitmap-batch`)}let c=Math.min(p(i,a,e.length),e.length);for(let t=0;t<e.length;t+=c){let o=Math.min(t+c,e.length),l=[];for(let n=t;n<o;n++){let t=e[n],r;if(t.isBlob){let e=new Blob([t.data]);r=createImageBitmap(e,{resizeWidth:i,resizeHeight:a,resizeQuality:`high`})}else{let e=new ImageData(new Uint8ClampedArray(t.data),t.width,t.height);r=createImageBitmap(e,{resizeWidth:i,resizeHeight:a,resizeQuality:`high`})}l.push(r.then(e=>({bitmap:e,index:n})))}let u=await Promise.all(l);n.width=i,n.height=a,r.imageSmoothingEnabled=!1;for(let{bitmap:e,index:t}of u){r.clearRect(0,0,i,a),r.drawImage(e,0,0);let n=r.getImageData(0,0,i,a),o=i*a*4*t;s.set(n.data,o),e.close()}}return{data:s.buffer,width:i,height:a,depth:o}}function S(n,r){let i=0,a=0;for(let e of n)i=Math.max(i,e.width||0),a=Math.max(a,e.height||0);let o=Math.min(r,e.MAX_TEXTURE_SIZE),s=Math.max(i,a);if(s>o){let e=o/s;i=Math.round(i*e),a=Math.round(a*e)}return i=t(i,o),{maxWidth:i,maxHeight:Math.max(1,a)}}function C(e,t){let n=S(e,t);return{maxWidth:Math.max(64,Math.ceil(n.maxWidth/128)*64),maxHeight:Math.max(1,Math.floor(n.maxHeight/2))}}", Ce = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", Se], { type: "text/javascript;charset=utf-8" });
function P(e) {
	let t;
	try {
		if (t = Ce && (self.URL || self.webkitURL).createObjectURL(Ce), !t) throw "";
		let n = new Worker(t, {
			type: "module",
			name: e?.name
		});
		return n.addEventListener("error", () => {
			(self.URL || self.webkitURL).revokeObjectURL(t);
		}), n;
	} catch {
		return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(Se), {
			type: "module",
			name: e?.name
		});
	}
}
// src/materials/PackWorker.js?worker&inline
var we = "function e({data:e,width:t,height:n,flipY:r},i,a,o,s){let c=o*4;if(t===o&&n===s){if(!r){i.set(e.subarray(0,s*c),a);return}for(let t=0;t<s;t++)i.set(e.subarray(t*c,(t+1)*c),a+(s-1-t)*c);return}let l=new Int32Array(o),u=new Int32Array(o),d=new Float64Array(o);for(let e=0;e<o;e++){let n=Math.min(Math.max((e+.5)*t/o-.5,0),t-1),r=Math.floor(n);l[e]=r*4,u[e]=Math.min(r+1,t-1)*4,d[e]=n-r}if(s<=n){for(let f=0;f<s;f++){let p=Math.min(Math.max((f+.5)*n/s-.5,0),n-1),m=Math.floor(p),h=Math.min(m+1,n-1),g=p-m,_=m*t*4,v=h*t*4,y=a+(r?s-1-f:f)*c;for(let t=0;t<o;t++,y+=4){let n=_+l[t],r=_+u[t],a=v+l[t],o=v+u[t],s=d[t];for(let t=0;t<4;t++){let c=e[n+t]+(e[r+t]-e[n+t])*s,l=e[a+t]+(e[o+t]-e[a+t])*s;i[y+t]=Math.round(c+(l-c)*g)}}}return}let f=[{row:-1,data:new Float64Array(c)},{row:-1,data:new Float64Array(c)}],p=(n,r)=>{for(let e of f)if(e.row===n)return e.data;let i=f[0].row===r?f[1]:f[0],a=n*t*4,s=i.data;for(let t=0,n=0;t<o;t++,n+=4){let r=a+l[t],i=a+u[t],o=d[t];s[n]=e[r]+(e[i]-e[r])*o,s[n+1]=e[r+1]+(e[i+1]-e[r+1])*o,s[n+2]=e[r+2]+(e[i+2]-e[r+2])*o,s[n+3]=e[r+3]+(e[i+3]-e[r+3])*o}return i.row=n,s};for(let e=0;e<s;e++){let t=Math.min(Math.max((e+.5)*n/s-.5,0),n-1),o=Math.floor(t),l=Math.min(o+1,n-1),u=t-o,d=p(o,l),f=l===o?d:p(l,o),m=a+(r?s-1-e:e)*c;for(let e=0;e<c;e++)i[m+e]=Math.round(d[e]+(f[e]-d[e])*u)}}self.onmessage=function(t){let{layers:n,width:r,height:i}=t.data;try{let t=r*i*4,a=new Uint8Array(t*n.length);n.forEach((n,o)=>e(n,a,o*t,r,i)),self.postMessage({data:a},[a.buffer])}catch(e){self.postMessage({error:e.message})}};", Te = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", we], { type: "text/javascript;charset=utf-8" });
function Ee(e) {
	let t;
	try {
		if (t = Te && (self.URL || self.webkitURL).createObjectURL(Te), !t) throw "";
		let n = new Worker(t, {
			type: "module",
			name: e?.name
		});
		return n.addEventListener("error", () => {
			(self.URL || self.webkitURL).revokeObjectURL(t);
		}), n;
	} catch {
		return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(we), {
			type: "module",
			name: e?.name
		});
	}
}
// src/materials/ResampleRGBA8.js
function De({ data: e, width: t, height: n, flipY: r }, i, a, o, s) {
	let c = o * 4;
	if (t === o && n === s) {
		if (!r) {
			i.set(e.subarray(0, s * c), a);
			return;
		}
		for (let t = 0; t < s; t++) i.set(e.subarray(t * c, (t + 1) * c), a + (s - 1 - t) * c);
		return;
	}
	let l = new Int32Array(o), u = new Int32Array(o), d = new Float64Array(o);
	for (let e = 0; e < o; e++) {
		let n = Math.min(Math.max((e + .5) * t / o - .5, 0), t - 1), r = Math.floor(n);
		l[e] = r * 4, u[e] = Math.min(r + 1, t - 1) * 4, d[e] = n - r;
	}
	if (s <= n) {
		for (let f = 0; f < s; f++) {
			let p = Math.min(Math.max((f + .5) * n / s - .5, 0), n - 1), m = Math.floor(p), h = Math.min(m + 1, n - 1), g = p - m, _ = m * t * 4, v = h * t * 4, y = a + (r ? s - 1 - f : f) * c;
			for (let t = 0; t < o; t++, y += 4) {
				let n = _ + l[t], r = _ + u[t], a = v + l[t], o = v + u[t], s = d[t];
				for (let t = 0; t < 4; t++) {
					let c = e[n + t] + (e[r + t] - e[n + t]) * s, l = e[a + t] + (e[o + t] - e[a + t]) * s;
					i[y + t] = Math.round(c + (l - c) * g);
				}
			}
		}
		return;
	}
	let f = [{
		row: -1,
		data: new Float64Array(c)
	}, {
		row: -1,
		data: new Float64Array(c)
	}], p = (n, r) => {
		for (let e of f) if (e.row === n) return e.data;
		let i = f[0].row === r ? f[1] : f[0], a = n * t * 4, s = i.data;
		for (let t = 0, n = 0; t < o; t++, n += 4) {
			let r = a + l[t], i = a + u[t], o = d[t];
			s[n] = e[r] + (e[i] - e[r]) * o, s[n + 1] = e[r + 1] + (e[i + 1] - e[r + 1]) * o, s[n + 2] = e[r + 2] + (e[i + 2] - e[r + 2]) * o, s[n + 3] = e[r + 3] + (e[i + 3] - e[r + 3]) * o;
		}
		return i.row = n, s;
	};
	for (let e = 0; e < s; e++) {
		let t = Math.min(Math.max((e + .5) * n / s - .5, 0), n - 1), o = Math.floor(t), l = Math.min(o + 1, n - 1), u = t - o, d = p(o, l), f = l === o ? d : p(l, o), m = a + (r ? s - 1 - e : e) * c;
		for (let e = 0; e < c; e++) i[m + e] = Math.round(d[e] + (f[e] - d[e]) * u);
	}
}
// src/output/ToneMapCPU.js
var Oe = (e) => (t, n, r, i, a) => e(t > 0 ? t : 0, n > 0 ? n : 0, r > 0 ? r : 0, i, a), F = /* @__PURE__ */ new Map();
function ke() {
	F.clear();
	for (let e of p.values()) F.set(e.id, Oe(e.cpu));
}
ke(), h(ke);
function Ae(e) {
	return g(e)?.outputEncoded === !0;
}
function I(e) {
	return e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055;
}
function L(e, t) {
	let n = g(t);
	return n ? n.appliesExposure ? e : 1 : t === ie ? 1 : e;
}
function je(e, t, n) {
	return L(e, n) / L(t, n);
}
function Me(e, t, n) {
	return e + (t - e) * (1 - Math.min(Math.max(n, 0), 1));
}
var Ne = .2126, Pe = .7152, Fe = .0722;
function Ie(e, t) {
	if (t === 1) return;
	let n = e[0] * Ne + e[1] * Pe + e[2] * Fe;
	e[0] = n + (e[0] - n) * t, e[1] = n + (e[1] - n) * t, e[2] = n + (e[2] - n) * t;
}
function Le(e, t) {
	return z(new Uint8ClampedArray(e.length), e, t);
}
function Re(e, t) {
	return z(new Uint16Array(e.length), e, t);
}
function ze(e, t) {
	return z(new Float32Array(e.length), e, t);
}
var R = (e) => e > 0 ? e < 1 ? e : 1 : 0, Be = (e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
function z(e, t, { exposure: n, toneMapping: r, saturation: i = 1, whiteBalance: a = null, preserveAlpha: o = !1, pixelGain: s = null }) {
	let c = F.get(r) ?? F.get(ie), l = L(n, r), u = Ae(r), d = e instanceof Float32Array ? (e) => Be(R(e)) : e instanceof Uint16Array ? (e) => Math.round(R(e) * 65535) : (e) => e * 255 + .5, f = e instanceof Float32Array ? 1 : e instanceof Uint16Array ? 65535 : 255, p = [
		0,
		0,
		0
	], m = Math.log2(n);
	for (let n = 0; n < t.length; n += 4) {
		let r = l;
		if (s) {
			let e = 1;
			if (s.fn) {
				let r = n >> 2, i = r % s.width, a = (r - i) / s.width, o = t[n] * .2126 + t[n + 1] * .7152 + t[n + 2] * .0722;
				e = s.fn((i + .5) / s.width, (a + .5) / s.height, o, m);
			}
			s.backdrop > 0 && (e = Me(e, s.backdrop, t[n + 3])), r *= e;
		}
		let h = t[n], g = t[n + 1], _ = t[n + 2], v = a;
		p[0] = (v ? v[0] * h + v[1] * g + v[2] * _ : h) * r, p[1] = (v ? v[3] * h + v[4] * g + v[5] * _ : g) * r, p[2] = (v ? v[6] * h + v[7] * g + v[8] * _ : _) * r, Ie(p, i), c(p[0], p[1], p[2], 1, p), u ? (e[n] = d(p[0]), e[n + 1] = d(p[1]), e[n + 2] = d(p[2])) : (e[n] = d(I(p[0])), e[n + 1] = d(I(p[1])), e[n + 2] = d(I(p[2]))), e[n + 3] = o ? e instanceof Float32Array ? R(t[n + 3]) : d(t[n + 3]) : f;
	}
	return e;
}
// src/materials/TextureCreator.js
var B = _("textures"), V = {
	MAX_BUFFER_MEMORY: 1073741824,
	MAX_TEXTURE_MEMORY: 2147483648,
	CLEANUP_THRESHOLD: .8,
	STREAM_BATCH_SIZE: 4
}, Ve = 8 * 2 ** 20, He = 16, Ue = 4, We = 67108864, H = {
	busy: 0,
	waiting: []
};
async function Ge() {
	return H.busy < Math.max(1, A() - 1) ? H.busy++ : await new Promise((e) => H.waiting.push(e)), () => {
		let e = H.waiting.shift();
		e ? e() : H.busy--;
	};
}
var Ke = 256 * 2 ** 20, U = {
	toSRGB: null,
	toLinear: null
};
function qe(e) {
	if (!U[e]) {
		let t = /* @__PURE__ */ new Uint8Array(256);
		for (let n = 0; n < 256; n++) {
			let r = n / 255, i = e === "toSRGB" ? I(r) : r <= .04045 ? r / 12.92 : ((r + .055) / 1.055) ** 2.4;
			t[n] = Math.max(0, Math.min(255, Math.round(i * 255)));
		}
		U[e] = t;
	}
	return U[e];
}
var Je = class {
	constructor() {
		this.canvasContextPairs = [], this.maxPoolSize = u.CANVAS_POOL_SIZE;
	}
	getCanvasWithContext(e, t, n = !1, r = {}) {
		let i = {
			willReadFrequently: !0,
			alpha: !0,
			desynchronized: !0,
			...r
		}, a = this.canvasContextPairs.pop();
		if (!a) {
			let r;
			r = n && typeof OffscreenCanvas < "u" ? new OffscreenCanvas(e, t) : document.createElement("canvas");
			let o = r.getContext("2d", i);
			a = {
				canvas: r,
				context: o
			};
		}
		return a.canvas.width = e, a.canvas.height = t, a;
	}
	releaseCanvasWithContext(e) {
		this.canvasContextPairs.length < this.maxPoolSize && (e.context.globalAlpha = 1, e.context.globalCompositeOperation = "source-over", e.context.imageSmoothingEnabled = !0, e.context.clearRect(0, 0, e.canvas.width, e.canvas.height), e.canvas.width = 1, e.canvas.height = 1, this.canvasContextPairs.push(e));
	}
	getCanvas(e, t, n = !1) {
		return this.getCanvasWithContext(e, t, n).canvas;
	}
	getContext(e, t = {}) {
		let n = this.canvasContextPairs.find((t) => t.canvas === e);
		return n ? n.context : e.getContext("2d", {
			willReadFrequently: !0,
			alpha: !0,
			desynchronized: !0,
			...t
		});
	}
	dispose() {
		this.canvasContextPairs = [];
	}
}, Ye = class {
	constructor(e = {}) {
		this.pools = /* @__PURE__ */ new Map(), this.memoryUsage = 0, this.maxMemoryUsage = e.maxMemory || V.MAX_BUFFER_MEMORY, this.allocatedBuffers = /* @__PURE__ */ new WeakMap(), this.sizeStrategy = e.sizeStrategy || "adaptive";
	}
	getOptimalSize(e) {
		switch (this.sizeStrategy) {
			case "exact": return e;
			case "power2": return 2 ** Math.ceil(Math.log2(e));
			default: return e < 1024 ? e : e < 1048576 ? Math.ceil(e / 1024) * 1024 : e < 64 * 2 ** 20 ? 2 ** Math.ceil(Math.log2(e)) : Math.ceil(e / 2 ** 20) * 2 ** 20;
		}
	}
	getBuffer(e, t = Float32Array) {
		let n = this.getOptimalSize(e), r = `${t.name}-${n}`, i = (this.pools.get(r) || []).pop();
		if (!i) try {
			i = new t(n), this.memoryUsage += i.byteLength, this.allocatedBuffers.set(i, !0);
		} catch {
			this.cleanup();
			try {
				i = new t(n), this.memoryUsage += i.byteLength, this.allocatedBuffers.set(i, !0);
			} catch (e) {
				let r = n * t.BYTES_PER_ELEMENT / 1048576, i = this.memoryUsage / 1048576;
				throw Error(`Buffer allocation failed: requested ${r.toFixed(1)}MB, current usage: ${i.toFixed(1)}MB, max: ${(this.maxMemoryUsage / 1048576).toFixed(1)}MB. Original error: ${e.message}`);
			}
		}
		return this.memoryUsage > this.maxMemoryUsage * V.CLEANUP_THRESHOLD && this.cleanup(), this.checkMemoryHealth(), i.byteOffset + e * t.BYTES_PER_ELEMENT > i.buffer.byteLength && (i = new t(e), this.memoryUsage += i.byteLength), new t(i.buffer, i.byteOffset, e);
	}
	forget(e) {
		this.memoryUsage = Math.max(0, this.memoryUsage - e.buffer.byteLength);
	}
	releaseBuffer(e, t = Float32Array) {
		let n = (e.buffer.byteLength - e.byteOffset) / t.BYTES_PER_ELEMENT, r = this.getOptimalSize(n), i = `${t.name}-${r}`, a = this.pools.get(i) || [];
		a.length < u.BUFFER_POOL_SIZE ? (a.push(new t(e.buffer, e.byteOffset, n)), this.pools.set(i, a)) : this.allocatedBuffers.has(e) && (this.memoryUsage -= e.byteLength, this.allocatedBuffers.delete(e));
	}
	cleanup() {
		let e = Array.from(this.pools.entries());
		e.slice(0, Math.floor(e.length / 2)).forEach(([e, t]) => {
			t.forEach((e) => {
				this.allocatedBuffers.has(e) && (this.memoryUsage -= e.byteLength, this.allocatedBuffers.delete(e));
			}), this.pools.delete(e);
		});
	}
	dispose() {
		this.pools.forEach((e) => {
			e.forEach((e) => {
				this.allocatedBuffers.has(e) && this.allocatedBuffers.delete(e);
			});
		}), this.pools.clear(), this.memoryUsage = 0;
	}
	getMemoryStats() {
		return {
			currentUsage: this.memoryUsage,
			maxUsage: this.maxMemoryUsage,
			utilizationPercentage: this.memoryUsage / this.maxMemoryUsage * 100,
			poolCount: this.pools.size,
			allocatedBufferCount: this.allocatedBuffers && this.allocatedBuffers.size || 0
		};
	}
	checkMemoryHealth() {
		let e = this.getMemoryStats();
		return e.utilizationPercentage > 90 ? (B.warn(`Memory pool critical: ${e.utilizationPercentage.toFixed(1)}% used (${(e.currentUsage / 1048576).toFixed(1)}MB / ${(e.maxUsage / 1048576).toFixed(1)}MB)`), "critical") : e.utilizationPercentage > 70 ? (B.warn(`Memory pool high: ${e.utilizationPercentage.toFixed(1)}% used (${(e.currentUsage / 1048576).toFixed(1)}MB / ${(e.maxUsage / 1048576).toFixed(1)}MB)`), "high") : "normal";
	}
}, W = class {
	constructor(e = u.CACHE_SIZE_LIMIT) {
		this.cache = /* @__PURE__ */ new Map(), this.accessOrder = [], this.maxSize = e;
	}
	generateHash(e) {
		let t = "";
		for (let n of e) if (n?.image) {
			let e = n.image.width || 0, r = n.image.height || 0, i = n.image.src || n.uuid || "", a = n.flipY === !1 ? "n" : "f", o = `${n.colorSpace ?? ""}|${n.userData?.ocioColorSpace ?? ""}`;
			t += `${e}x${r}_${i.slice(-8)}_${a}_${o}_`;
		}
		return t + e.length;
	}
	get(e) {
		if (this.cache.has(e)) {
			let t = this.cache.get(e);
			if (t?.userData && t.userData.buffer === null) {
				this.cache.delete(e);
				let t = this.accessOrder.indexOf(e);
				return t > -1 && this.accessOrder.splice(t, 1), null;
			}
			let n = this.accessOrder.indexOf(e);
			return n > -1 && this.accessOrder.splice(n, 1), this.accessOrder.push(e), t;
		}
		return null;
	}
	set(e, t) {
		if (this.cache.has(e)) {
			let t = this.accessOrder.indexOf(e);
			t > -1 && this.accessOrder.splice(t, 1);
		} else this.cache.size >= this.maxSize && this.evictLRU();
		this.cache.set(e, t), this.accessOrder.push(e);
	}
	evictLRU() {
		if (this.accessOrder.length > 0) {
			let e = this.accessOrder.shift(), t = this.cache.get(e);
			t && t.dispose && t.dispose(), this.cache.delete(e);
		}
	}
	dispose() {
		this.cache.forEach((e) => {
			e && e.dispose && e.dispose();
		}), this.cache.clear(), this.accessOrder = [];
	}
}, Xe = class {
	constructor(e = {}) {
		this.useWorkers = typeof Worker < "u", this.maxConcurrentWorkers = Math.min(A(), 6), this.activeWorkers = 0, this._issues = e.issues ?? null, this.layerSink = e.layerSink ?? null, this.groupBytes = e.groupBytes ?? Ke, this.maxTextureSize = this._clampTextureSize(e.maxTextureSize ?? u.DEFAULT_MAX_TEXTURE_SIZE), this.canvasPool = new Je(), this.bufferPool = new Ye({
			maxMemory: e.maxBufferMemory || V.MAX_BUFFER_MEMORY,
			sizeStrategy: e.bufferSizeStrategy || "adaptive"
		}), this.textureCache = new W(), this.capabilities = this.detectCapabilities(), this.optimalMethod = this.selectOptimalMethod();
	}
	_reportTextureFailure(e, t) {
		if (t instanceof f) throw t;
		this._issues?.record(d.TEXTURE_BUILD_FAILED, `${e} texture array failed to build — those surfaces render untextured`, {
			map: e,
			cause: String(t?.message ?? t)
		});
	}
	_reportTextureLayer(e, t) {
		this._issues?.record(d.TEXTURE_BUILD_FAILED, `texture ${e} could not be read — its surfaces show a white placeholder`, {
			layer: e,
			cause: String(t?.message ?? t)
		});
	}
	_clampTextureSize(e) {
		let t = Math.floor(Number(e) || u.DEFAULT_MAX_TEXTURE_SIZE);
		return Math.max(u.MIN_TEXTURE_WIDTH, Math.min(t, u.MAX_TEXTURE_SIZE));
	}
	setMaxTextureSize(e) {
		let t = this._clampTextureSize(e);
		return t === this.maxTextureSize ? t : (this.maxTextureSize = t, this.textureCache?.dispose(), this.textureCache = new W(), this.maxTextureSize);
	}
	detectCapabilities() {
		return {
			offscreenCanvas: typeof OffscreenCanvas < "u",
			imageBitmap: typeof createImageBitmap < "u",
			workers: typeof Worker < "u",
			hardwareConcurrency: A()
		};
	}
	selectOptimalMethod() {
		return this.capabilities.workers && this.capabilities.offscreenCanvas ? "worker-offscreen" : this.capabilities.imageBitmap ? "imageBitmap" : "canvas";
	}
	_applyColorManagement(e, t, n, r = /* @__PURE__ */ new Set(), i = null) {
		let a = m();
		if (!a?.hasConfig) return;
		let o = e?.image?.data;
		if (!o || !n) return;
		let s = t.filter((e) => e?.image), c = e.image.width * e.image.height * 4, l = 0, u = 0, f = [];
		for (let e = 0; e < s.length; e++) {
			let t = e * c, n = Math.min(t + c, o.length);
			if (t >= o.length) break;
			let i = s[e], p = o.subarray(t, n), m = null;
			try {
				m = a.resolveTexture(i);
			} catch (t) {
				B.warn(`could not resolve the colour space of layer ${e}: ${t.message}`);
			}
			let h = m && m.via !== "three" ? m.colorSpace : null, g = i.type === b || i.type === te;
			h && (r.has(e) || g) && (f.push(`${i.name || `layer ${e}`} (${h})`), h = null);
			try {
				a.convertTextureBytes(p, {
					space: h,
					encoding: "srgb"
				}) && (h ? l++ : u++);
			} catch (t) {
				this._issues?.warn(d.TEXTURE_PROCESSING_FALLBACK, `colour conversion failed for layer ${e} — left in its original space`, {
					cause: String(t?.message ?? t),
					space: h
				});
			}
		}
		l + u > 0 && (e.needsUpdate = !0), i ? (i.named += l, i.primaries += u, i.refused.push(...f)) : this._reportColorManaged({
			named: l,
			primaries: u,
			refused: f
		}, s.length);
	}
	_reportColorManaged({ named: e, primaries: t, refused: n }, r) {
		n.length && this._issues?.warn(d.TEXTURE_PROCESSING_FALLBACK, `${n.length} colour map(s) name a colour space their stored bytes are no longer in (re-encoded or quantized on the way in); converted by primaries only`, { textures: n.slice(0, 8) }), e + t !== 0 && B.info(`colour maps into ${m().workingSpace}: ${e} by named space, ${t} by primaries, of ${r}`);
	}
	_harmonizeTransfer(e, t, n, r = null) {
		let i = /* @__PURE__ */ new Set(), a = e?.image?.data;
		if (!a) return i;
		let o = t.filter((e) => e?.image), s = n ? C : ne, c = e.image.width * e.image.height * 4, l = [];
		for (let e = 0; e < o.length; e++) {
			let t = o[e].colorSpace;
			if (t !== C && t !== ne || t === s) continue;
			let r = qe(n ? "toSRGB" : "toLinear"), u = e * c, d = Math.min(u + c, a.length);
			for (let e = u; e < d; e += 4) a[e] = r[a[e]], a[e + 1] = r[a[e + 1]], a[e + 2] = r[a[e + 2]];
			l.push(o[e].name || o[e].source?.uuid?.slice(0, 8) || `layer ${e}`), i.add(e);
		}
		return l.length > 0 && (e.needsUpdate = !0), r ? r.converted.push(...l) : this._reportHarmonized(l, o.length, n), i;
	}
	_reportHarmonized(e, t, n) {
		if (e.length === 0) return;
		let r = e.slice(0, 4).join(", ") + (e.length > 4 ? `, +${e.length - 4} more` : "");
		n ? B.info(`re-encoded ${e.length}/${t} linear-declared colour map(s) to sRGB so the GPU decode round-trips: ${r}`) : B.warn(`decoded ${e.length}/${t} sRGB-declared data map(s) to linear — precision is lost in the darks, check the asset: ${r}`);
	}
	async createTexturesToDataTexture(e, { srgbPool: t = !1 } = {}) {
		if (!e || e.length === 0) return null;
		let n = m()?.inputKey ?? "-", r = `${t ? "s" : "l"}:${n}:${this.textureCache.generateHash(e)}`, i = this.textureCache.get(r);
		if (i) return i;
		let a = e.filter((e) => e?.image), o = this.calculateOptimalDimensions(a);
		if (this.layerSink && o.maxWidth * o.maxHeight * a.length * 4 > this.groupBytes) return this._packInGroups(a, t, o);
		let s;
		try {
			await this._holdImages(e), s = await this._packTextures(e, t);
		} finally {
			q(e);
		}
		return s && this.textureCache.set(r, s), s;
	}
	_holdImages(e) {
		return tt(e, (e) => this._issues?.record(d.TEXTURE_BUILD_FAILED, "a material map could not be read again — its surfaces show a white placeholder", { cause: String(e?.message ?? e) }));
	}
	async _packInGroups(e, t, n) {
		let { maxWidth: r, maxHeight: i } = n, a = r * i * 4, o = Math.max(1, Math.floor(this.groupBytes / a)), s = typeof createImageBitmap > "u" ? null : this.selectProcessingStrategy(e), c = {
			converted: [],
			named: 0,
			primaries: 0,
			refused: []
		}, l = { shared: null }, u = this.createDataArrayTextureFromBuffer(null, r, i, e.length);
		u.source.dataReady = !1, t && (u.colorSpace = C), this.layerSink.allocate(u);
		try {
			for (let a = 0; a < e.length; a += o) {
				let d = e.slice(a, a + o), f;
				try {
					await this._holdImages(d), f = await this._packTextures(d, t, {
						dims: n,
						strategy: s,
						tally: c,
						scratch: l
					});
				} finally {
					q(d);
				}
				let { data: p } = f.image;
				if (f.image.width !== r || f.image.height !== i || f.image.depth !== d.length) throw Error(`texture group packed at ${f.image.width}x${f.image.height}x${f.image.depth}, not ${r}x${i}x${d.length}`);
				await this.layerSink.write(u, a, p, d.length), this.bufferPool.forget(p), p.byteLength === p.buffer.byteLength && p.buffer.transfer && p.buffer.transfer(0);
			}
		} catch (e) {
			throw u.dispose(), e;
		}
		return this._reportHarmonized(c.converted, e.length, t), this._reportColorManaged(c, e.length), u;
	}
	async _packTextures(e, t, { dims: n, strategy: r, tally: i, scratch: a } = {}) {
		if (typeof createImageBitmap > "u") {
			let r = await this.processOnCPU(e, n), a = this._harmonizeTransfer(r, e, t, i);
			return this._applyColorManagement(r, e, t, a, i), r;
		}
		let { normalized: o, bitmapsToClose: s } = await this._normalizeTexturesForProcessing(e);
		r ??= this.selectProcessingStrategy(o);
		let c;
		try {
			switch (r.method) {
				case "worker-direct":
					c = await this.processWithWorkerDirect(o, n, a);
					break;
				case "worker-streaming":
					c = await this.processInWorkerStreaming(o, n);
					break;
				case "main-batch":
					c = await this.processOnMainThreadBatch(o, r.batchSize, n);
					break;
				case "main-streaming":
					c = await this.processOnMainThreadStreaming(o, n);
					break;
				default: c = await this.processOnMainThreadSync(o, n);
			}
			if (n && c && (c.image.width !== n.maxWidth || c.image.height !== n.maxHeight)) throw Error(`packed at ${c.image.width}x${c.image.height}, not the bucket's ${n.maxWidth}x${n.maxHeight}`);
			if (c) {
				let n = this._harmonizeTransfer(c, e, t, i);
				this._applyColorManagement(c, e, t, n, i);
			}
			return c;
		} catch (r) {
			if (r instanceof f) throw r;
			this._issues?.warn(d.TEXTURE_PROCESSING_FALLBACK, "worker texture processing failed — retrying on the main thread", { cause: String(r?.message ?? r) }), await this._holdImages(e);
			let a;
			try {
				a = await this.processOnMainThreadSync(o, n);
			} finally {
				q(e);
			}
			let s = this._harmonizeTransfer(a, e, t, i);
			return this._applyColorManagement(a, e, t, s, i), a;
		} finally {
			for (let e of s) e.close();
		}
	}
	selectProcessingStrategy(e) {
		let t = e.reduce((e, t) => e + (t.image?.width || 0) * (t.image?.height || 0), 0), n = t * 4;
		return this.capabilities.workers && n > V.MAX_TEXTURE_MEMORY ? { method: "worker-streaming" } : this.capabilities.workers && t > 2097152 ? { method: "worker-direct" } : t > 524288 ? {
			method: "main-batch",
			batchSize: Math.min(4, e.length)
		} : e.length > 8 ? { method: "main-streaming" } : { method: "main-sync" };
	}
	async processWithWorkerDirect(e, t = null, n = null) {
		for (; this.activeWorkers >= this.maxConcurrentWorkers;) await new Promise((e) => setTimeout(e, 10));
		this.activeWorkers++;
		let r = 1, i = null;
		try {
			let a = await this.prepareTexturesForWorkerDirect(e), o = this._sharedPackSlots(a);
			if (o > 0) {
				r += o, this.activeWorkers += o;
				let e = await this._packAcrossWorkers(a, r, t, n);
				return it(a, e.thumbnails), this.createDataArrayTextureFromResult(e);
			}
			i = new P();
			let s = await new Promise((e, n) => {
				i.onmessage = (t) => {
					t.data.error ? n(Error(t.data.error)) : e(t.data);
				}, i.onerror = n;
				let r = [];
				a.forEach((e) => {
					e.data instanceof ArrayBuffer ? r.push(e.data) : e.bitmap && r.push(e.bitmap);
				}), i.postMessage({
					textures: a,
					maxTextureSize: this.maxTextureSize,
					method: "direct-transfer",
					dims: t
				}, r);
			});
			return it(a, s.thumbnails), this.createDataArrayTextureFromResult(s);
		} finally {
			i?.terminate(), this.activeWorkers -= r;
		}
	}
	_sharedPackSlots(e) {
		if (typeof SharedArrayBuffer > "u" || !globalThis.crossOriginIsolated || e.reduce((e, t) => e + t.width * t.height, 0) < We) return 0;
		let t = this.maxConcurrentWorkers - this.activeWorkers;
		return Math.max(0, Math.min(e.length, Ue, t + 1) - 1);
	}
	async _packAcrossWorkers(e, t, n = null, r = null) {
		let { maxWidth: i, maxHeight: a } = n ?? this.calculateOptimalDimensions(e.map((e) => ({ image: e }))), o = e.length, s = i * a * o * 4, c = r?.shared?.byteLength >= s ? r.shared : new SharedArrayBuffer(s);
		r && (r.shared = c);
		let l = Array.from({ length: t }, () => ({
			cost: 0,
			layers: [],
			transfer: []
		})), u = e.map((e, t) => t), d = (t) => e[t].width * e[t].height;
		u.sort((e, t) => d(t) - d(e));
		for (let t of u) {
			let n = l.reduce((e, t) => t.cost < e.cost ? t : e), r = e[t];
			n.layers.push({
				index: t,
				texture: r
			}), n.cost += d(t), r.data instanceof ArrayBuffer ? n.transfer.push(r.data) : r.bitmap && n.transfer.push(r.bitmap);
		}
		let f = [], p = [];
		try {
			await Promise.all(l.filter((e) => e.layers.length).map((e) => new Promise((t, n) => {
				let r = M(P);
				f.push(r), r.onmessage = ({ data: e }) => {
					e.thumbnails && p.push(...e.thumbnails), e.error ? n(Error(e.error)) : t();
				}, r.onerror = (e) => n(Error(e.message || "texture worker failed")), r.postMessage({
					shared: c,
					width: i,
					height: a,
					layers: e.layers,
					maxTextureSize: this.maxTextureSize
				}, e.transfer);
			})));
		} finally {
			for (let e of f) e.terminate();
		}
		return {
			data: new Uint8Array(c, 0, s),
			width: i,
			height: a,
			depth: o,
			thumbnails: p
		};
	}
	async processInWorkerStreaming(e, t = null) {
		let n = e.filter((e) => e?.image);
		if (n.length === 0) return this.createFallbackTexture();
		let { maxWidth: r, maxHeight: i } = t ?? this.calculateOptimalDimensions(n), a = n.length;
		for (; this.activeWorkers >= this.maxConcurrentWorkers;) await new Promise((e) => setTimeout(e, 10));
		this.activeWorkers++;
		let o = M(P);
		try {
			let e = 0, t = null, s, c = new Promise((e, t) => s = {
				resolve: e,
				reject: t
			});
			c.catch(() => {}), o.onmessage = ({ data: n }) => {
				n.error ? s.reject(Error(n.error)) : n.stream === "ack" ? e++ : s.resolve(n), t?.();
			}, o.onerror = (e) => {
				s.reject(Error(e.message || "texture worker failed")), t?.();
			}, o.postMessage({
				stream: "begin",
				width: r,
				height: i,
				depth: a
			});
			let l = performance.now();
			for (let s = 0; s < a; s++) {
				for (; s - e >= V.STREAM_BATCH_SIZE;) await Promise.race([new Promise((e) => t = e), c]), l = performance.now();
				let a = n[s], u = await createImageBitmap(a.image, {
					resizeWidth: r,
					resizeHeight: i,
					resizeQuality: "high",
					imageOrientation: a.flipY === !1 ? "none" : "flipY"
				});
				o.postMessage({
					stream: "layer",
					index: s,
					bitmap: u
				}, [u]), performance.now() - l > He && (await new Promise((e) => setTimeout(e, 0)), l = performance.now());
			}
			return o.postMessage({ stream: "end" }), this.createDataArrayTextureFromResult(await c);
		} finally {
			o.terminate(), this.activeWorkers--;
		}
	}
	async prepareTexturesForWorkerDirect(e) {
		let t = [], n = [];
		rt.set(t, n);
		let r = () => ({
			data: new Uint8ClampedArray([
				255,
				255,
				255,
				255
			]).buffer,
			width: 1,
			height: 1,
			isImageData: !0
		}), i = N();
		for (let a = 0; a < e.length; a++) {
			await i();
			let o = e[a];
			if (!o?.image) {
				this._reportTextureLayer(a, "no image"), t.push(r());
				continue;
			}
			let s = o.flipY !== !1;
			try {
				let e = o.image;
				if (typeof createImageBitmap < "u" && (typeof HTMLImageElement < "u" && e instanceof HTMLImageElement || typeof ImageBitmap < "u" && e instanceof ImageBitmap || typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas)) {
					let e = !s && nt(o), r = e?.image ?? await createImageBitmap(o.image, { imageOrientation: s ? "flipY" : "none" }), i = {
						bitmap: r,
						width: o.image.width,
						height: o.image.height,
						isDirect: !0
					};
					e && (i.copy = !0, e.stub.thumbnail || (i.thumbnail = {
						id: n.push(e.stub) - 1,
						...st(r)
					})), t.push(i);
				} else {
					let e = o.image.width, n = o.image.height, r = await createImageBitmap(o.image, { imageOrientation: s ? "flipY" : "none" }), i = this.canvasPool.getCanvasWithContext(e, n);
					i.context.drawImage(r, 0, 0), r.close();
					let a = i.context.getImageData(0, 0, e, n);
					t.push({
						data: a.data.buffer,
						width: e,
						height: n,
						isImageData: !0
					}), this.canvasPool.releaseCanvasWithContext(i);
				}
			} catch (e) {
				this._reportTextureLayer(a, e), t.push(r());
			}
		}
		return t;
	}
	async processOnCPU(e, t = null) {
		let n = e.map((e, t) => {
			let n = e?.image, r = e?.isCompressedTexture ? e.mipmaps?.[0] : n, i = e?.isCompressedTexture ? r?.data : G(e);
			return i && r.width > 0 && r.height > 0 && i.byteLength >= r.width * r.height * 4 ? {
				data: new Uint8Array(i.buffer, i.byteOffset, r.width * r.height * 4),
				width: r.width,
				height: r.height,
				flipY: e.flipY !== !1
			} : (this._reportTextureLayer(t, n ? "not decoded to pixels, and there is no browser to decode it" : "no image"), {
				data: new Uint8Array([
					255,
					255,
					255,
					255
				]),
				width: 1,
				height: 1,
				flipY: !1
			});
		}), { maxWidth: r, maxHeight: i } = t ?? this.calculateOptimalDimensions(n.map((e) => ({ image: e }))), a = r * i * 4, o = ve() && a * n.length >= Ve ? await this._packInWorker(n, r, i) : null;
		if (o) return this.createDataArrayTextureFromBuffer(o, r, i, n.length);
		let s = this.bufferPool.getBuffer(a * n.length, Uint8Array);
		return n.forEach((e, t) => De(e, s, t * a, r, i)), this.createDataArrayTextureFromBuffer(s, r, i, n.length);
	}
	async _packInWorker(e, t, n) {
		let r = await Ge(), i = null;
		try {
			let r = [], a = e.map((e) => {
				if (typeof SharedArrayBuffer < "u" && e.data.buffer instanceof SharedArrayBuffer) return e;
				let t = e.data.slice();
				return r.push(t.buffer), {
					...e,
					data: t
				};
			});
			return i = M(Ee), await new Promise((e, o) => {
				i.onmessage = (t) => t.data.error ? o(Error(t.data.error)) : e(t.data.data), i.onerror = (e) => o(e.error ?? Error(e.message ?? "texture pack worker failed")), i.postMessage({
					layers: a,
					width: t,
					height: n
				}, r);
			});
		} catch (e) {
			return this._issues?.warn(d.TEXTURE_PROCESSING_FALLBACK, "worker texture packing failed — packing on the main thread", { cause: String(e?.message ?? e) }), null;
		} finally {
			i?.terminate(), r();
		}
	}
	async processOnMainThreadBatch(e, t, n = null) {
		let r = e.filter((e) => e?.image);
		if (r.length === 0) return this.createFallbackTexture();
		let { maxWidth: i, maxHeight: a } = n ?? this.calculateOptimalDimensions(r), o = r.length, s = this.bufferPool.getBuffer(i * a * o * 4, Uint8Array);
		for (let e = 0; e < r.length; e += t) {
			let n = Math.min(e + t, r.length), o = [];
			for (let t = e; t < n; t++) {
				let e = r[t], n = e.flipY !== !1, s = createImageBitmap(e.image, {
					resizeWidth: i,
					resizeHeight: a,
					resizeQuality: "high",
					imageOrientation: n ? "flipY" : "none"
				});
				o.push(s.then((e) => ({
					bitmap: e,
					index: t
				})));
			}
			let c = await Promise.all(o), l = this.canvasPool.getCanvasWithContext(i, a);
			l.context.imageSmoothingEnabled = !1;
			for (let { bitmap: e, index: t } of c) {
				l.context.clearRect(0, 0, i, a), l.context.drawImage(e, 0, 0);
				let n = l.context.getImageData(0, 0, i, a), r = i * a * 4 * t;
				s.set(n.data, r), e.close();
			}
			this.canvasPool.releaseCanvasWithContext(l);
		}
		return this.createDataArrayTextureFromBuffer(s, i, a, o);
	}
	async processOnMainThreadStreaming(e, t = null) {
		let n = e.filter((e) => e?.image);
		if (n.length === 0) return this.createFallbackTexture();
		let { maxWidth: r, maxHeight: i } = t ?? this.calculateOptimalDimensions(n), a = n.length, o = this.bufferPool.getBuffer(r * i * a * 4, Uint8Array), s = this.canvasPool.getCanvasWithContext(r, i);
		s.context.imageSmoothingEnabled = !0, s.context.imageSmoothingQuality = "high";
		for (let e = 0; e < n.length; e++) {
			let t = n[e], a = await createImageBitmap(t.image, {
				resizeWidth: r,
				resizeHeight: i,
				resizeQuality: "high",
				imageOrientation: t.flipY === !1 ? "none" : "flipY"
			});
			s.context.clearRect(0, 0, r, i), s.context.drawImage(a, 0, 0), a.close();
			let c = s.context.getImageData(0, 0, r, i), l = r * i * 4 * e;
			o.set(c.data, l), e % V.STREAM_BATCH_SIZE === 0 && await new Promise((e) => setTimeout(e, 0));
		}
		return this.canvasPool.releaseCanvasWithContext(s), this.createDataArrayTextureFromBuffer(o, r, i, a);
	}
	async processOnMainThreadSync(e, t = null) {
		let n = e.filter((e) => e?.image);
		if (n.length === 0) return this.createFallbackTexture();
		let { maxWidth: r, maxHeight: i } = t ?? this.calculateOptimalDimensions(n), a = n.length, o = this.bufferPool.getBuffer(r * i * a * 4, Uint8Array), s = this.canvasPool.getCanvasWithContext(r, i);
		s.context.imageSmoothingEnabled = !0, s.context.imageSmoothingQuality = "high";
		for (let e = 0; e < n.length; e++) {
			let t = n[e], a = await createImageBitmap(t.image, {
				resizeWidth: r,
				resizeHeight: i,
				resizeQuality: "high",
				imageOrientation: t.flipY === !1 ? "none" : "flipY"
			});
			s.context.clearRect(0, 0, r, i), s.context.drawImage(a, 0, 0), a.close();
			let c = s.context.getImageData(0, 0, r, i), l = r * i * 4 * e;
			o.set(c.data, l);
		}
		return this.canvasPool.releaseCanvasWithContext(s), this.createDataArrayTextureFromBuffer(o, r, i, a);
	}
	createMaterialRawData(e) {
		let t = r.FLOATS_PER_MATERIAL, n = new Float32Array(e.length * t);
		for (let r = 0; r < e.length; r++) he(n, r * t, e[r]);
		return n;
	}
	createBVHRawData(t) {
		let r = [], a = (e) => {
			let t = r.length;
			if (r.push(e), e.leftChild) {
				let t = a(e.leftChild), n = a(e.rightChild);
				e.leftChild = t, e.rightChild = n;
			}
			return t;
		};
		a(t);
		let o = u.VEC4_PER_BVH_NODE * u.FLOATS_PER_VEC4;
		e(r.length, "BVH node count");
		let s = r.length * o, c = new Float32Array(s), l = i(c);
		for (let e = 0; e < r.length; e++) {
			let t = e * o, i = r[e];
			if (i.leftChild !== null) {
				let e = i.leftChild, n = i.rightChild, a = r[e], o = r[n];
				c[t] = a.boundsMin.x, c[t + 1] = a.boundsMin.y, c[t + 2] = a.boundsMin.z, l[t + 3] = e, c[t + 4] = a.boundsMax.x, c[t + 5] = a.boundsMax.y, c[t + 6] = a.boundsMax.z, l[t + 7] = n, c[t + 8] = o.boundsMin.x, c[t + 9] = o.boundsMin.y, c[t + 10] = o.boundsMin.z, c[t + 12] = o.boundsMax.x, c[t + 13] = o.boundsMax.y, c[t + 14] = o.boundsMax.z;
			} else l[t] = i.triangleOffset, l[t + 1] = i.triangleCount, l[t + 3] = n.TRIANGLE_LEAF;
		}
		return c;
	}
	async createMaterialTextures(e) {
		let { materials: t, maps: n, normalMaps: r, bumpMaps: i, roughnessMaps: a, metalnessMaps: o, emissiveMaps: s, displacementMaps: c } = e;
		B.debug("Creating material textures only");
		let l = performance.now();
		try {
			if (!t || t.length === 0) throw Error("No materials provided for texture creation");
			this.textureCache.dispose(), this.textureCache = new W();
			let e = [];
			for (let [t, l] of [
				["albedo", n],
				["normal", r],
				["bump", i],
				["roughness", a],
				["metalness", o],
				["emissive", s],
				["displacement", c]
			]) l && l.length !== 0 && e.push(this.createTexturesToDataTexture(l).then((e) => ({
				type: t,
				texture: e
			})).catch((e) => (this._reportTextureFailure(t, e), {
				type: t,
				texture: null
			})));
			let u = await Promise.allSettled(e), d = u.find((e) => e.status === "rejected");
			if (d) throw d.reason;
			let f = {};
			u.forEach((e) => {
				if (e.status === "fulfilled" && e.value) {
					let { type: t, texture: n } = e.value;
					if (n) switch (t) {
						case "albedo":
							n.colorSpace = C, f.albedoTexture = n;
							break;
						case "normal":
							f.normalTexture = n;
							break;
						case "bump":
							f.bumpTexture = n;
							break;
						case "roughness":
							f.roughnessTexture = n;
							break;
						case "metalness":
							f.metalnessTexture = n;
							break;
						case "emissive":
							n.colorSpace = C, f.emissiveTexture = n;
							break;
						case "displacement": f.displacementTexture = n;
					}
				}
			});
			let p = performance.now() - l;
			return B.debug(`Material texture creation complete (${p.toFixed(2)}ms)`), f;
		} catch (e) {
			throw B.error("Material texture creation error:", e), Error(`Material texture creation failed: ${e.message}`);
		}
	}
	calculateOptimalDimensions(e) {
		let t = 0, n = 0;
		for (let r of e) t = Math.max(t, r.image.width), n = Math.max(n, r.image.height);
		let r = Math.max(t, n);
		if (r > this.maxTextureSize) {
			let e = this.maxTextureSize / r;
			t = Math.round(t * e), n = Math.round(n * e);
		}
		return {
			maxWidth: c(t, this.maxTextureSize),
			maxHeight: Math.max(1, n)
		};
	}
	createDataArrayTextureFromResult(e) {
		let t = ArrayBuffer.isView(e.data) ? e.data : new Uint8Array(e.data);
		return this.createDataArrayTextureFromBuffer(t, e.width, e.height, e.depth);
	}
	createDataArrayTextureFromBuffer(e, t, n, r) {
		let i = new v(e, t, n, r);
		i.minFilter = x, i.magFilter = x, i.wrapS = se, i.wrapT = se, i.format = S, i.type = w, i.needsUpdate = !0, i.generateMipmaps = !1, i.userData = {
			buffer: e,
			bufferType: Uint8Array
		}, i.onUpdate = () => {
			let e = i.userData.buffer;
			e && (this.bufferPool.forget(e), i.userData.buffer = null, i.image.data = null);
		};
		let a = i.dispose.bind(i);
		return i.dispose = () => {
			i.userData.buffer && (this.bufferPool.releaseBuffer(i.userData.buffer, i.userData.bufferType), i.userData.buffer = null), a();
		}, i;
	}
	async _normalizeTexturesForProcessing(e) {
		let t = [], n = [], r = [], i = N();
		for (let n of e) if (await i(), !n?.image) this._reportTextureLayer(t.length, "no image"), t.push(null);
		else if (n.isCompressedTexture && n.format === S && n.mipmaps?.[0]?.data) {
			let e = n.mipmaps[0], i = t.length;
			t.push(null), r.push({
				index: i,
				flipY: n.flipY,
				promise: Ze(e.data, e.width, e.height)
			});
		} else if (n.isCompressedTexture) B.warn("GPU-compressed texture in mixed group — using placeholder"), t.push(null);
		else if (n.image.data && !(typeof HTMLImageElement < "u" && n.image instanceof HTMLImageElement) && !(typeof HTMLCanvasElement < "u" && n.image instanceof HTMLCanvasElement) && !(typeof ImageBitmap < "u" && n.image instanceof ImageBitmap)) {
			let e = t.length;
			t.push(null);
			let i = G(n);
			r.push({
				index: e,
				flipY: n.flipY,
				promise: i ? Ze(i, n.image.width, n.image.height) : Promise.reject(/* @__PURE__ */ Error("pixels in a layout the texture arrays cannot take"))
			});
		} else t.push(n);
		if (r.length > 0) {
			let e = await Promise.allSettled(r.map((e) => e.promise));
			for (let i = 0; i < r.length; i++) {
				let { index: a, flipY: o } = r[i], s = e[i];
				if (s.status === "fulfilled") {
					let e = s.value;
					n.push(e), t[a] = {
						image: e,
						flipY: o
					};
				} else this._reportTextureLayer(a, s.reason);
			}
		}
		for (let e = 0; e < t.length; e++) if (t[e] === null) {
			let r = new Uint8ClampedArray([
				255,
				255,
				255,
				255
			]), i = await createImageBitmap(new ImageData(r, 1, 1));
			n.push(i), t[e] = {
				image: i,
				flipY: !1
			};
		}
		return {
			normalized: t,
			bitmapsToClose: n
		};
	}
	createFallbackTexture() {
		let e = new Uint8Array([
			255,
			255,
			255,
			255
		]), t = new v(e, 1, 1, 1);
		return t.minFilter = x, t.magFilter = x, t.format = S, t.type = w, t.needsUpdate = !0, t.generateMipmaps = !1, t;
	}
	dispose() {
		this.canvasPool.dispose(), this.bufferPool.dispose(), this.textureCache.dispose();
	}
};
async function Ze(e, t, n) {
	let r = typeof SharedArrayBuffer < "u" && e.buffer instanceof SharedArrayBuffer ? new Uint8ClampedArray(e) : new Uint8ClampedArray(e.buffer, e.byteOffset, e.byteLength);
	return createImageBitmap(new ImageData(r, t, n));
}
function G(e) {
	let t = e?.image, n = t?.data;
	if (!n || !(t.width > 0) || !(t.height > 0)) return null;
	let r = t.width * t.height;
	if (n instanceof Uint8Array || n instanceof Uint8ClampedArray) return n.byteLength >= r * 4 ? new Uint8Array(n.buffer, n.byteOffset, r * 4) : null;
	let i = {
		[S]: 4,
		[ae]: 2,
		[oe]: 1
	}[e.format] ?? Math.round(n.length / r);
	if (!(i >= 1 && i <= 4) || n.length < r * i) return null;
	let a = e.type === te, o = e.type === le ? 1 / 65535 : 1, s = new Uint8Array(r * 4);
	for (let e = 0; e < r; e++) for (let t = 0; t < 4; t++) {
		let r = t < i ? n[e * i + t] : null, c = r === null ? t === 3 ? 1 : s[e * 4] / 255 : a ? ee.fromHalfFloat(r) : r * o;
		s[e * 4 + t] = Math.max(0, Math.min(255, Math.round(c * 255)));
	}
	return s;
}
var K = /* @__PURE__ */ new WeakMap(), Qe = 128;
function $e(e, t, { resident: n = !0 } = {}) {
	let r = e?.source, i = r?.data;
	i?.width > 0 && i?.height > 0 && K.set(r, {
		read: t,
		users: 0,
		loading: null,
		stub: n ? null : Object.assign(i, { thumbnail: null })
	});
}
function et(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		let e = n?.source && K.get(n.source);
		e && t.set(n.source, e);
	}
	return t;
}
async function tt(e, t = null) {
	await Promise.all([...et(e)].map(async ([e, n]) => {
		n.users++, e.data === n.stub && (n.loading ??= n.read().catch((e) => (t?.(e), {
			data: new Uint8Array([
				255,
				255,
				255,
				255
			]),
			width: 1,
			height: 1
		})).then((t) => {
			e.data = t;
		}).finally(() => {
			n.loading = null;
		}), await n.loading);
	}));
}
function nt(e) {
	let t = e?.source, n = t && K.get(t), r = t?.data;
	if (!n || n.users !== 1 || typeof ImageBitmap > "u" || !(r instanceof ImageBitmap)) return null;
	let i = n.stub ??= {
		width: r.width,
		height: r.height,
		data: null,
		thumbnail: null
	};
	return t.data = i, {
		image: r,
		stub: i
	};
}
var rt = /* @__PURE__ */ new WeakMap();
function it(e, t) {
	let n = rt.get(e);
	for (let { id: e, bitmap: r } of t ?? []) {
		let t = n?.[e];
		t && !t.thumbnail ? t.thumbnail = r : r.close();
	}
}
function q(e) {
	for (let [t, n] of et(e)) {
		if (n.users = Math.max(0, n.users - 1), n.users > 0 || t.data === n.stub) continue;
		let e = t.data, r = n.stub ??= {
			width: e.width,
			height: e.height,
			data: null,
			thumbnail: null
		};
		t.data = r, typeof e?.close == "function" && (r.thumbnail || typeof createImageBitmap != "function" ? e.close() : (J.push([r, e]), at ??= ot()));
	}
}
var J = [], at = null;
async function ot() {
	let e = N();
	for (; J.length > 0;) {
		await e();
		let [t, n] = J.shift();
		t.thumbnail ? n.close() : ct(n).then((e) => {
			t.thumbnail = e;
		}, () => {}).finally(() => n.close());
	}
	at = null;
}
function st(e) {
	let t = Math.min(1, Qe / Math.max(e.width, e.height));
	return {
		width: Math.max(1, Math.round(e.width * t)),
		height: Math.max(1, Math.round(e.height * t))
	};
}
function ct(e) {
	let { width: t, height: n } = st(e);
	return createImageBitmap(e, {
		resizeWidth: t,
		resizeHeight: n,
		resizeQuality: "medium"
	});
}
var Y = _("scene"), lt = Object.freeze([
	"maps",
	"normalMaps",
	"bumpMaps",
	"roughnessMaps",
	"metalnessMaps",
	"emissiveMaps",
	"displacementMaps",
	"anisotropyMaps",
	"transmissionMaps",
	"clearcoatMaps",
	"clearcoatRoughnessMaps",
	"clearcoatNormalMaps",
	"sheenColorMaps",
	"sheenRoughnessMaps",
	"iridescenceMaps",
	"iridescenceThicknessMaps",
	"specularIntensityMaps",
	"specularColorMaps",
	"diffuseTransmissionMaps",
	"diffuseTransmissionColorMaps",
	"diffuseRoughnessMaps"
]);
function ut(e, t) {
	return e.config.maxTextureSize = t, e.textureCreator?.setMaxTextureSize(t);
}
async function dt(e) {
	e._log("Creating material textures (parallel with BVH)");
	try {
		let { srgbLists: t, linearLists: n, remap: r } = e._bucketTextures();
		pt(e, r), e.materials?.length && (e.materialData = e.textureCreator.createMaterialRawData(e.materials));
		let i = (t, n) => t.length === 0 ? Promise.resolve(null) : e.textureCreator.createTexturesToDataTexture(t, { srgbPool: n }).then((e) => (e && n && (e.colorSpace = C), e)), [a, o] = await Promise.all([Promise.all(t.map((e) => i(e, !0))), Promise.all(n.map((e) => i(e, !1)))]);
		e.srgbBucketTextures = a, e.linearBucketTextures = o, e._log("Material textures complete", {
			materialData: !!e.materialData,
			srgbBuckets: a.map((e) => e ? `${e.image.width}x${e.image.height}x${e.image.depth}` : "-").join(","),
			linearBuckets: o.map((e) => e ? `${e.image.width}x${e.image.height}x${e.image.depth}` : "-").join(",")
		});
	} catch (e) {
		throw Y.error("texture creation failed:", e), e;
	}
}
function ft(e) {
	let t = e.config.maxTextureSize, n = u.MATERIAL_BUCKET_COUNT, r = u.BUCKET_LAYER_STRIDE, i = (e) => {
		let t = /* @__PURE__ */ new Set(), n = [];
		for (let r of e) for (let e of r || []) {
			if (!e?.image) continue;
			let r = e.source?.uuid ?? e.uuid;
			t.has(r) || (t.add(r), n.push({
				width: e.image.width,
				height: e.image.height
			}));
		}
		return n;
	}, s = [
		e.maps,
		e.emissiveMaps,
		e.sheenColorMaps,
		e.specularColorMaps,
		e.diffuseTransmissionColorMaps
	], c = [
		e.normalMaps,
		e.bumpMaps,
		e.roughnessMaps,
		e.metalnessMaps,
		e.displacementMaps,
		e.anisotropyMaps,
		e.transmissionMaps,
		e.clearcoatMaps,
		e.clearcoatRoughnessMaps,
		e.clearcoatNormalMaps,
		e.sheenRoughnessMaps,
		e.iridescenceMaps,
		e.iridescenceThicknessMaps,
		e.specularIntensityMaps,
		e.diffuseTransmissionMaps,
		e.diffuseRoughnessMaps
	], f = a(i(s), t, n), p = a(i(c), t, n);
	e._srgbBucketShapes = f, e._linearBucketShapes = p;
	let m = Array.from({ length: n }, () => []), h = Array.from({ length: n }, () => []), g = Array.from({ length: n }, () => /* @__PURE__ */ new Map()), _ = Array.from({ length: n }, () => /* @__PURE__ */ new Map());
	e._srgbTexPacked = /* @__PURE__ */ new Map(), e._linearTexPacked = /* @__PURE__ */ new Map();
	let v = !1, y = !1, ee = (t, n, i, a, s) => {
		if (!t) return -1;
		if (!t.image) return y || e.config.issues?.record(d.TEXTURE_BUILD_FAILED, "a material map had not finished decoding when the scene was packed; it renders untextured", { texture: t.name || t.source?.uuid || t.uuid }), y = !0, -1;
		let c = l(t.image.width, t.image.height, s), u = t.source?.uuid ?? t.uuid, f = i[c].get(u);
		if (f !== void 0) return o(c, f);
		if (n[c].length >= r) return Y.warn(`texture bucket ${c} full (${r}); dropping a map`), v || e.config.issues?.record(d.TEXTURE_LIMIT_EXCEEDED, `texture bucket ${c} full (${r} layers); the rest render untextured`, {
			bucket: c,
			limit: r
		}), v = !0, -1;
		n[c].push(t);
		let p = n[c].length - 1;
		i[c].set(u, p);
		let m = o(c, p);
		return a.set(u, m), m;
	}, b = (e, t, n, r, i) => (e || []).map((e) => ee(e, t, n, r, i));
	return {
		srgbLists: m,
		linearLists: h,
		remap: {
			albedo: b(e.maps, m, g, e._srgbTexPacked, f),
			emissive: b(e.emissiveMaps, m, g, e._srgbTexPacked, f),
			normal: b(e.normalMaps, h, _, e._linearTexPacked, p),
			bump: b(e.bumpMaps, h, _, e._linearTexPacked, p),
			roughness: b(e.roughnessMaps, h, _, e._linearTexPacked, p),
			metalness: b(e.metalnessMaps, h, _, e._linearTexPacked, p),
			displacement: b(e.displacementMaps, h, _, e._linearTexPacked, p),
			anisotropy: b(e.anisotropyMaps, h, _, e._linearTexPacked, p),
			transmission: b(e.transmissionMaps, h, _, e._linearTexPacked, p),
			clearcoat: b(e.clearcoatMaps, h, _, e._linearTexPacked, p),
			clearcoatRoughness: b(e.clearcoatRoughnessMaps, h, _, e._linearTexPacked, p),
			clearcoatNormal: b(e.clearcoatNormalMaps, h, _, e._linearTexPacked, p),
			sheenColor: b(e.sheenColorMaps, m, g, e._srgbTexPacked, f),
			sheenRoughness: b(e.sheenRoughnessMaps, h, _, e._linearTexPacked, p),
			iridescence: b(e.iridescenceMaps, h, _, e._linearTexPacked, p),
			iridescenceThickness: b(e.iridescenceThicknessMaps, h, _, e._linearTexPacked, p),
			specularIntensity: b(e.specularIntensityMaps, h, _, e._linearTexPacked, p),
			specularColor: b(e.specularColorMaps, m, g, e._srgbTexPacked, f),
			diffuseTransmission: b(e.diffuseTransmissionMaps, h, _, e._linearTexPacked, p),
			diffuseTransmissionColor: b(e.diffuseTransmissionColorMaps, m, g, e._srgbTexPacked, f),
			diffuseRoughness: b(e.diffuseRoughnessMaps, h, _, e._linearTexPacked, p)
		}
	};
}
function pt(e, t) {
	let n = (e, t) => e >= 0 && e < t.length ? t[e] : -1;
	for (let r of e.materials) r.map = n(r.map, t.albedo), r.emissiveMap = n(r.emissiveMap, t.emissive), r.normalMap = n(r.normalMap, t.normal), r.bumpMap = n(r.bumpMap, t.bump), r.roughnessMap = n(r.roughnessMap, t.roughness), r.metalnessMap = n(r.metalnessMap, t.metalness), r.displacementMap = n(r.displacementMap, t.displacement), r.anisotropyMap = n(r.anisotropyMap, t.anisotropy), r.transmissionMap = n(r.transmissionMap, t.transmission), r.clearcoatMap = n(r.clearcoatMap, t.clearcoat), r.clearcoatRoughnessMap = n(r.clearcoatRoughnessMap, t.clearcoatRoughness), r.clearcoatNormalMap = n(r.clearcoatNormalMap, t.clearcoatNormal), r.sheenColorMap = n(r.sheenColorMap, t.sheenColor), r.sheenRoughnessMap = n(r.sheenRoughnessMap, t.sheenRoughness), r.iridescenceMap = n(r.iridescenceMap, t.iridescence), r.iridescenceThicknessMap = n(r.iridescenceThicknessMap, t.iridescenceThickness), r.specularIntensityMap = n(r.specularIntensityMap, t.specularIntensity), r.specularColorMap = n(r.specularColorMap, t.specularColor), r.diffuseTransmissionMap = n(r.diffuseTransmissionMap, t.diffuseTransmission), r.diffuseTransmissionColorMap = n(r.diffuseTransmissionColorMap, t.diffuseTransmissionColor), r.diffuseRoughnessMap = n(r.diffuseRoughnessMap, t.diffuseRoughness);
}
function mt(e) {
	e._disposeBucketTextures();
}
function ht(e) {
	for (let t of ["srgbBucketTextures", "linearBucketTextures"]) {
		let n = e[t];
		if (n) {
			for (let e of n) if (e && typeof e.dispose == "function") try {
				e.dispose();
			} catch (e) {
				Y.warn(`error disposing ${t}:`, e);
			}
			e[t] = null;
		}
	}
}
async function gt(e, t) {
	if (e.isProcessing) throw Error("Already processing. Cannot rebuild materials during processing.");
	e._log("Rebuilding materials and textures");
	let n = performance.now();
	try {
		e.isProcessing = !0;
		let r = e.geometryExtractor.extractMaterialsOnly(t);
		e.srgbBucketTextures = e.linearBucketTextures = null, e.textureCreator.textureCache = new W(), e.materials = r.materials, e.meshes = r.meshes, e._adoptTextureLists(r), await e._createMaterialTextures();
		let i = performance.now() - n;
		return e._log(`Material rebuild complete (${i.toFixed(2)}ms)`, {
			materials: e.materials.length,
			textures: e.maps.length
		}), e;
	} catch (e) {
		throw Y.error("material rebuild failed:", e), e;
	} finally {
		e.isProcessing = !1;
	}
}
function _t(e, t) {
	for (let n of lt) e[n] = t[n] ?? [];
}
// src/loaders/PlatformImageLoader.js
var X = 262144, vt = [
	[/\.jpe?g(\?|#|$)/i, "image/jpeg"],
	[/\.webp(\?|#|$)/i, "image/webp"],
	[/\.avif(\?|#|$)/i, "image/avif"]
];
function Z(e) {
	return e.mimeType ? e.mimeType : e.uri?.startsWith("data:") ? e.uri.slice(5, e.uri.indexOf(";")) : vt.find(([t]) => t.test(e.uri ?? ""))?.[1] ?? "image/png";
}
function yt(e) {
	for (let t = 8; t + 12 <= e.length;) {
		let n = (e[t] << 24 | e[t + 1] << 16 | e[t + 2] << 8 | e[t + 3]) >>> 0, r = t + 12 + n;
		if (e[t + 4] === 73 && e[t + 5] === 69 && e[t + 6] === 78 && e[t + 7] === 68) return e.subarray(0, r);
		t = r;
	}
	return e;
}
function bt(e, t, n) {
	if (n > e.length || n - t < 8) return 0;
	let r = e[t] === 73 && e[t + 1] === 73;
	if (!r && (e[t] !== 77 || e[t + 1] !== 77)) return 0;
	let i = (t) => r ? e[t] | e[t + 1] << 8 : e[t] << 8 | e[t + 1], a = t + ((e) => (r ? i(e + 2) << 16 | i(e) : i(e) << 16 | i(e + 2)) >>> 0)(t + 4);
	if (a + 2 > n || a + 2 + i(a) * 12 > n) return 0;
	for (let e = 0, t = a + 2; e < i(a); e++, t += 12) if (i(t) === 274) return i(t + 8);
	return 1;
}
var xt = (e) => !(e >= 1 && e <= 4);
function St(e) {
	let t = (t) => (e[t] << 24 | e[t + 1] << 16 | e[t + 2] << 8 | e[t + 3]) >>> 0, n = (t) => e[t] << 8 | e[t + 1], r = (t, n) => String.fromCharCode(e[t], e[t + 1], e[t + 2], e[t + 3]) === n;
	if (e.length >= 24 && t(0) === 2303741511 && r(12, "IHDR")) {
		for (let n = 8; n + 8 <= e.length; n += 12 + t(n)) {
			if (r(n + 4, "eXIf") && xt(bt(e, n + 8, n + 8 + t(n)))) return null;
			if (r(n + 4, "IDAT")) return {
				width: t(16),
				height: t(20)
			};
		}
		return null;
	}
	if (e.length >= 16 && r(0, "RIFF") && r(8, "WEBP")) {
		let t = (t) => e[t] | e[t + 1] << 8;
		if (r(12, "VP8 ")) return e.length < 30 || e[23] !== 157 || e[24] !== 1 || e[25] !== 42 ? null : {
			width: t(26) & 16383,
			height: t(28) & 16383
		};
		if (r(12, "VP8L")) {
			if (e.length < 25 || e[20] !== 47) return null;
			let n = (t(21) | t(23) << 16) >>> 0;
			return {
				width: (n & 16383) + 1,
				height: (n >>> 14 & 16383) + 1
			};
		}
		return !r(12, "VP8X") || e.length < 30 || e[20] & 8 ? null : {
			width: (t(24) | e[26] << 16) + 1,
			height: (t(27) | e[29] << 16) + 1
		};
	}
	if (e.length < 4 || n(0) !== 65496) return null;
	for (let t = 2; t + 4 <= e.length;) {
		if (e[t] !== 255) return null;
		let i = e[t + 1];
		if (i === 255) t++;
		else if (i === 1 || i >= 208 && i <= 215) t += 2;
		else {
			if (i === 225 && t + 10 <= e.length && r(t + 4, "Exif") && xt(bt(e, t + 10, t + 2 + n(t + 2)))) return null;
			if (i >= 192 && i <= 207 && i !== 196 && i !== 200 && i !== 204) return t + 9 <= e.length ? {
				width: n(t + 7),
				height: n(t + 5)
			} : null;
			if (i === 218 || i === 217) return null;
			t += 2 + n(t + 2);
		}
	}
	return null;
}
function Q({ data: e, width: t, height: n }, { shared: r = !1 } = {}) {
	let i = new Uint8Array(e.buffer, e.byteOffset, t * n * 4), a = i;
	return r && typeof SharedArrayBuffer < "u" && !(i.buffer instanceof SharedArrayBuffer) && (a = new Uint8Array(new SharedArrayBuffer(i.byteLength)), a.set(i)), {
		data: a,
		width: t,
		height: n
	};
}
function $(e, { width: t = e.width, height: n = e.height } = {}) {
	let r = new y(e?.data ?? null, t, n, S, w);
	return r.needsUpdate = !0, r;
}
function Ct(e) {
	let t = (t, ...n) => n.every((n, r) => e[t + r] === n);
	return t(0, 137, 80, 78, 71) ? "image/png" : t(0, 255, 216, 255) ? "image/jpeg" : t(0, 82, 73, 70, 70) && t(8, 87, 69, 66, 80) ? "image/webp" : null;
}
function wt(e, t) {
	let n = Ct(e) ?? t;
	return k().decodeImage(n === "image/png" ? yt(e) : e, n);
}
async function Tt(e) {
	let { readFile: t } = k();
	if (t && String(e).startsWith("file:")) return t(new URL(e));
	let n = await fetch(e);
	if (!n.ok) throw Error(`HTTP ${n.status}`);
	return new Uint8Array(await n.arrayBuffer());
}
function Et(e, t) {
	return e.options.manager.resolveURL(re.resolveURL(t.uri, e.options.path));
}
function Dt(e, t) {
	return t.bufferView === void 0 ? Tt(Et(e, t)) : e.getDependency("bufferView", t.bufferView).then((e) => new Uint8Array(e));
}
function Ot(e, t, n) {
	if (t.bufferView !== void 0) return e.getDependency("bufferView", t.bufferView).then((e) => new Blob([e], { type: t.mimeType }));
	let { manager: r } = e.options, i = Et(e, t);
	return r.itemStart(i), fetch(i, {
		credentials: n.crossOrigin === "anonymous" ? "same-origin" : "include",
		headers: n.requestHeader,
		signal: r.abortController?.signal
	}).then((e) => {
		if (!e.ok) throw Error(`HTTP ${e.status}`);
		return e.blob();
	}).catch((e) => {
		throw r.itemError(i), e;
	}).finally(() => r.itemEnd(i));
}
var kt = (e, t) => !!t && t !== e.textureLoader && typeof t.parse == "function";
function At(e, t, n) {
	if (e.sourceCache[t] !== void 0) return e.sourceCache[t].then((e) => e.clone());
	let r = Dt(e, e.json.images[t]).then((e) => new Promise((t, r) => {
		n.parse(e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength), t, r);
	}));
	return e.sourceCache[t] = r, r;
}
async function jt(e, t = Z({ uri: e })) {
	let n = $(Q(await wt(await Tt(e), t)));
	return n.flipY = !0, n;
}
async function Mt(e, t) {
	let n = $(Q(await wt(e, Z({ uri: t })), { shared: !0 }));
	return n.flipY = !0, n;
}
function Nt(e, t) {
	let n = $(null, {
		width: e,
		height: t
	});
	return n.flipY = !0, n;
}
async function Pt(e, t, n, r) {
	let i = St(e.subarray(0, X)), a;
	try {
		a = await t(i);
	} catch (e) {
		throw r?.(n.uri ?? `bufferView ${n.bufferView}`, e), e;
	}
	return $e(a, () => t(null).then((e) => e.image), { resident: !i }), n.extras && typeof n.extras == "object" && Object.assign(a.userData, n.extras), a.userData.mimeType = Z(n), a;
}
function Ft(e, t = null) {
	let n = e.loadImageSource;
	return e.loadImageSource = function(e, r) {
		let i = this.json.images[e];
		if (this.sourceCache[e] !== void 0 || i.bufferView === void 0 && i.uri === void 0 || !r?.isImageBitmapLoader) return n.call(this, e, r);
		let a = Ot(this, i, r).then(async (e) => Pt(new Uint8Array(await e.slice(0, X).arrayBuffer()), async (t) => {
			let n = new ce(t ? {
				...t,
				data: null
			} : await createImageBitmap(e, {
				...r.options,
				colorSpaceConversion: "none"
			}));
			return n.needsUpdate = !0, n;
		}, i, t));
		return this.sourceCache[e] = a, a;
	}, { name: "RAYZEE_browser_images" };
}
function It(e, t = null) {
	return e.loadImageSource = function(e, n) {
		if (kt(this, n)) return At(this, e, n);
		let r = this.json.images[e], i = /* @__PURE__ */ Error("no image decoder in this runtime: configurePlatform( nodePlatform( { decodeImage } ) ) — see \"Running in Node\"");
		return t?.(r.uri ?? `bufferView ${r.bufferView}`, i), Promise.reject(i);
	}, { name: "RAYZEE_missing_image_decoder" };
}
function Lt(e, t = null) {
	return e.loadImageSource = function(e, n) {
		if (kt(this, n)) return At(this, e, n);
		if (this.sourceCache[e] !== void 0) return this.sourceCache[e].then((e) => e.clone());
		let r = this.json.images[e], i = Z(r), a = r.uri ?? `bufferView ${r.bufferView}`, o = Dt(this, r).then((e) => {
			let n = new Blob([e]);
			return Pt(e, async (e) => $(e ? null : Q(await wt(new Uint8Array(await n.arrayBuffer()), i), { shared: !0 }), e ?? {}), r, t);
		}, (e) => {
			throw t?.(a, e), e;
		});
		return this.sourceCache[e] = o, o;
	}, { name: "RAYZEE_platform_images" };
}
export { _e as A, ze as C, M as D, ge as E, be as F, fe as I, pe as L, xe as M, N, k as O, ye as P, he as R, je as S, Le as T, gt as _, jt as a, $e as b, Nt as c, _t as d, ft as f, tt as g, mt as h, St as i, ve as j, A as k, Lt as l, ht as m, Ft as n, It as o, dt as p, Tt as r, Mt as s, X as t, Xe as u, q as v, Re as w, ut as x, G as y };
