import { a as e, i as t, r as n } from "./Logger-X3x1K1yl.js";
import { l as r, s as i, t as a } from "./TextureBuckets-Dg5JYo4K.js";
import { C as o, p as s, w as c } from "./BufferLayout-BuAcRLUv.js";
import { A as l, F as u, M as d, N as f, O as p, a as m, k as h, l as g, n as _, o as v } from "./PlatformImageLoader-rkpT7EMc.js";
import { n as y } from "./EngineIssues-GvEu43Md.js";
import { d as b, i as x, n as S, s as C } from "./FileIdentity-D-FeYGbx.js";
import { r as w } from "./AssetConfig-Ctfy-he-.js";
import { a as T, m as E } from "./Volumes-CDpbMeq_.js";
import { AnimationClip as D, BackSide as O, BooleanKeyframeTrack as k, Box3 as A, BufferAttribute as j, BufferGeometry as M, CircleGeometry as ee, Color as N, ColorKeyframeTrack as te, DataUtils as ne, DoubleSide as re, EquirectangularReflectionMapping as ie, EventDispatcher as ae, FloatType as oe, FrontSide as se, HalfFloatType as ce, Interpolant as le, InterpolateDiscrete as P, InterpolateLinear as ue, LinearFilter as de, LinearSRGBColorSpace as fe, LoaderUtils as pe, LoadingManager as me, Matrix3 as he, Matrix4 as ge, Mesh as _e, MeshPhysicalMaterial as ve, NumberKeyframeTrack as F, RGBAFormat as ye, RectAreaLight as be, SRGBColorSpace as xe, TextureLoader as Se, Vector2 as Ce, Vector3 as I } from "three";
import { GLTFLoader as we } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader as Te } from "three/addons/loaders/HDRLoader.js";
import { createMeshesFromMultiMaterialMesh as Ee } from "three/addons/utils/SceneUtils.js";
import { clone as De } from "three/addons/utils/SkeletonUtils.js";
// src/memory/ChunkedRecords.js
var L = 67108864, Oe = typeof SharedArrayBuffer < "u";
function ke(e, t, n) {
	let r = [], i = (e, t, n) => e.buffer instanceof ArrayBuffer ? {
		buffer: e.buffer.slice(e.byteOffset + t * 4, e.byteOffset + (t + n) * 4),
		byteOffset: 0,
		byteLength: n * 4
	} : {
		buffer: e.buffer,
		byteOffset: e.byteOffset + t * 4,
		byteLength: n * 4
	};
	if (!e.chunks) return [i(e, t, n)];
	let a = e.recordsPerChunk * e.lanesPerRecord;
	for (let o = t, s = t + n; o < s;) {
		let t = Math.floor(o / a), n = o - t * a, c = Math.min(s - o, a - n), l = e.chunks[t];
		l ? r.push(i(l, n, c)) : r.push({
			store: e._store,
			at: t * e._store._chunkBytes + n * 4,
			bytes: c * 4
		}), o += c;
	}
	return r;
}
async function Ae(e) {
	if (e.length === 1 && e[0].buffer && !(e[0].buffer instanceof ArrayBuffer)) {
		let t = e[0];
		return new Uint32Array(t.buffer, t.byteOffset, t.byteLength / 4);
	}
	let t = e.reduce((e, t) => e + (t.byteLength ?? t.bytes), 0), n = new Uint8Array(t), r = 0;
	for (let t of e) t.buffer ? (n.set(new Uint8Array(t.buffer, t.byteOffset, t.byteLength), r), r += t.byteLength) : (n.set(new Uint8Array(await t.store.readAt(t.at, t.bytes)), r), r += t.bytes);
	return new Uint32Array(n.buffer);
}
var je = null;
function Me(e) {
	je = e;
}
function R(e, t, n) {
	let r = n ? new e(new SharedArrayBuffer(t * e.BYTES_PER_ELEMENT)) : new e(t);
	return je && r.byteLength > 0 && je(r.byteLength, n), r;
}
var Ne = class e {
	constructor(e, t, n, r = L, i = !1) {
		let a = t * n.BYTES_PER_ELEMENT, o = Math.max(1, Math.floor(r / a));
		this.recordCount = e, this.lanesPerRecord = t, this.LaneType = n, this.recordsPerChunk = e <= o ? Math.max(e, 1) : o, this.shared = i, this.chunks = [];
		let s = e;
		for (; s > 0;) {
			let e = Math.min(s, this.recordsPerChunk);
			this.chunks.push(R(n, e * t, i)), s -= e;
		}
		this.chunks.length === 0 && this.chunks.push(R(n, 0, i));
	}
	static adopt(t, n, r, i) {
		let a = Object.create(e.prototype);
		return a.recordCount = n, a.lanesPerRecord = r, a.LaneType = t[0]?.constructor ?? null, a.recordsPerChunk = i, a.chunks = t, a.shared = typeof SharedArrayBuffer < "u" && t[0]?.buffer instanceof SharedArrayBuffer, a;
	}
	static lazy(t, n, r, i = L, a = !1) {
		let o = Math.max(1, Math.floor(i / (n * r.BYTES_PER_ELEMENT))), s = Object.create(e.prototype);
		return s.recordCount = t, s.lanesPerRecord = n, s.LaneType = r, s.recordsPerChunk = t <= o ? Math.max(t, 1) : o, s.shared = a, s.chunks = Array(Math.max(1, Math.ceil(t / s.recordsPerChunk))), s._views = [], s;
	}
	_materialize(e) {
		if (this._owner) return this._owner._materialize(e), this.chunks[e];
		let t = e * this.recordsPerChunk, n = Math.min(this.recordsPerChunk, this.recordCount - t) * this.lanesPerRecord, r = this.chunks[e] = R(this.LaneType, n, this.shared);
		for (let t of this._liveViews()) t.chunks[e] = new t.LaneType(r.buffer, r.byteOffset, r.byteLength / t.LaneType.BYTES_PER_ELEMENT);
		return r;
	}
	materializeAll() {
		for (let e = 0; e < this.chunks.length; e++) !this.chunks[e] && !this._spilled?.has(e) && this._materialize(e);
		return this;
	}
	get chunkCount() {
		return this.chunks.length;
	}
	get single() {
		return this.chunks.length === 1 ? this.chunks[0] : null;
	}
	get byteLength() {
		let e = 0;
		for (let t of this.chunks) t && (e += t.byteLength);
		return e;
	}
	chunkFor(e) {
		let t = e / this.recordsPerChunk | 0, n = this.chunks[t];
		if (n) return n;
		if (this._spilled?.has(t)) throw Error(`ChunkedRecords: chunk ${t} is on disk — await ensureResident() before touching record ${e}`);
		return this._materialize(t);
	}
	async spill(e, { keep: t = () => !1 } = {}) {
		if (this._owner) throw Error("ChunkedRecords: spill the storage, not a view of it");
		this._store = e, this._spilled ??= /* @__PURE__ */ new Set();
		let n = 0;
		for (let r = 0; r < this.chunks.length; r++) {
			let i = this.chunks[r];
			if (i && !t(r)) {
				await e.write(r, i), this.chunks[r] = null;
				for (let e of this._liveViews()) e.chunks[r] = null;
				this._spilled.add(r), n += i.byteLength;
			}
		}
		return n;
	}
	async spillChunk(e, t) {
		let n = this.chunks[e];
		if (!n) return 0;
		this._store = t, this._spilled ??= /* @__PURE__ */ new Set(), await t.write(e, n), this.chunks[e] = null;
		for (let t of this._liveViews()) t.chunks[e] = null;
		return this._spilled.add(e), n.byteLength;
	}
	async ensureResident(e = 0, t = this.recordCount) {
		if (!this._spilled?.size || t <= 0) return;
		let n = e / this.recordsPerChunk | 0, r = (e + t - 1) / this.recordsPerChunk | 0;
		for (let e = n; e <= r; e++) {
			if (!this._spilled.has(e)) continue;
			let t = Math.min(this.recordsPerChunk, this.recordCount - e * this.recordsPerChunk) * this.lanesPerRecord, n = R(this.LaneType, t, this.shared), r = new Uint8Array(n.buffer, n.byteOffset, n.byteLength);
			this._store.readInto ? await this._store.readInto(e, r) : r.set(new Uint8Array(await this._store.read(e, r.byteLength))), this.chunks[e] = n;
			for (let t of this._liveViews()) t.chunks[e] = new t.LaneType(n.buffer, n.byteOffset, n.byteLength / t.LaneType.BYTES_PER_ELEMENT);
			this._spilled.delete(e);
		}
	}
	_liveViews() {
		return this._weakViews &&= this._weakViews.filter((e) => e.deref()), [...this._views ?? [], ...(this._weakViews ?? []).map((e) => e.deref())];
	}
	isResident(e = 0, t = this.recordCount) {
		if (!this._spilled?.size || t <= 0) return !0;
		let n = e / this.recordsPerChunk | 0, r = (e + t - 1) / this.recordsPerChunk | 0;
		for (let e = n; e <= r; e++) if (this._spilled.has(e)) return !1;
		return !0;
	}
	get spilledChunks() {
		return this._spilled?.size ?? 0;
	}
	baseOf(e) {
		return e % this.recordsPerChunk * this.lanesPerRecord;
	}
	isContiguous(e, t) {
		return t <= 0 || (e / this.recordsPerChunk | 0) == ((e + t - 1) / this.recordsPerChunk | 0);
	}
	slice(e, t) {
		let n = this.baseOf(e), r = t * this.lanesPerRecord;
		if (this.isContiguous(e, t)) return this.chunkFor(e).subarray(n, n + r);
		let i = new this.LaneType(r);
		return this.readRecords(e, t, i), i;
	}
	readRecords(e, t, n) {
		let r = 0;
		for (; r < t;) {
			let i = e + r, a = this.chunkFor(i), o = this.baseOf(i), s = this.recordsPerChunk - i % this.recordsPerChunk, c = Math.min(s, t - r);
			n.set(a.subarray(o, o + c * this.lanesPerRecord), r * this.lanesPerRecord), r += c;
		}
		return n;
	}
	setRecords(e, t) {
		let n = t.length / this.lanesPerRecord, r = 0;
		for (; r < n;) {
			let i = e + r, a = this.chunkFor(i), o = this.baseOf(i), s = this.recordsPerChunk - i % this.recordsPerChunk, c = Math.min(s, n - r);
			a.set(t.subarray(r * this.lanesPerRecord, (r + c) * this.lanesPerRecord), o), r += c;
		}
	}
	copyOf(e, t) {
		return this.readRecords(e, t, new this.LaneType(t * this.lanesPerRecord));
	}
	trimTo(t) {
		let n = Math.max(1, Math.ceil(t / this.recordsPerChunk)), r = this.chunks.slice(0, n), i = (t - (n - 1) * this.recordsPerChunk) * this.lanesPerRecord, a = r[n - 1];
		return a.length > i && (r[n - 1] = a.subarray(0, Math.max(0, i))), e.adopt(r, t, this.lanesPerRecord, this.recordsPerChunk);
	}
	grow(e) {
		if (e <= this.recordCount) return;
		let t = this.chunks.length - 1, n = (e, t) => Math.min(this.recordsPerChunk, t - e * this.recordsPerChunk) * this.lanesPerRecord, r = this.chunks[t];
		this.recordCount = e;
		for (let t of this._liveViews()) t.recordCount = e;
		if (this.chunks.length * this.recordsPerChunk < e) {
			this.chunks.length = Math.ceil(e / this.recordsPerChunk);
			for (let e of this._liveViews()) e.chunks.length = this.chunks.length;
		}
		if (r && r.length < n(t, e)) {
			let i = R(this.LaneType, n(t, e), this.shared);
			i.set(r), this.chunks[t] = i;
			for (let e of this._liveViews()) e.chunks[t] = new e.LaneType(i.buffer, i.byteOffset, i.byteLength / e.LaneType.BYTES_PER_ELEMENT);
		} else if (!r && this._spilled?.has(t)) throw Error(`ChunkedRecords: cannot grow past chunk ${t}, which is on disk`);
	}
	release(e, t) {
		let n = this.recordsPerChunk, r = Math.ceil(e / n), i = Math.floor((e + t) / n), a = 0;
		for (let e = r; e < i; e++) {
			let t = this.chunks[e];
			if (t) {
				a += t.byteLength, this.chunks[e] = void 0;
				for (let t of this._liveViews()) t.chunks[e] = void 0;
			}
		}
		return a;
	}
	trimInPlace(e) {
		let t = Math.max(1, Math.ceil(e / this.recordsPerChunk)), n = Math.max(0, (e - (t - 1) * this.recordsPerChunk) * this.lanesPerRecord), r = [this, ...this._liveViews()];
		for (let i of r) {
			i.chunks.length = t;
			let r = i.chunks[t - 1];
			r && r.length > n && (i.chunks[t - 1] = r.subarray(0, n)), i.recordCount = e;
		}
		if (this._spilled) for (let e of this._spilled) e >= t && this._spilled.delete(e);
		return this;
	}
	viewAs(t) {
		let n = (e) => new t(e.buffer, e.byteOffset, e.byteLength / t.BYTES_PER_ELEMENT), r = e.adopt(this.chunks.map((e) => e ? n(e) : void 0), this.recordCount, this.lanesPerRecord, this.recordsPerChunk);
		return r.LaneType = t, r._owner = this, this._views ? this._views.push(r) : (this._weakViews ??= []).push(new WeakRef(r)), r._spilled = this._spilled ??= /* @__PURE__ */ new Set(), r;
	}
}, Pe = 33554432, Fe = "chunks.bin", Ie = class e {
	static async create(t, n, r, { label: i = "", expectedBytes: a = 0 } = {}) {
		let o = t?.area(C.SPILL), s = await o?.create(n, {
			label: i,
			expectedBytes: a,
			growable: [Fe]
		});
		return s ? new e(o, n, r, s) : null;
	}
	constructor(e, t, n, r) {
		this._area = e, this._key = t, this._chunkBytes = n, this._writer = r, this._entry = null, this._file = null;
	}
	write(e, t) {
		return this.writeAt(e * this._chunkBytes, t);
	}
	async writeAt(e, t) {
		if (!this._writer && (this._entry?.release(), this._entry = this._file = null, this._writer = await this._area.edit(this._key), !this._writer)) throw Error("spill: its storage entry is gone");
		let n = new Uint8Array(t.buffer, t.byteOffset, t.byteLength), r = 0;
		do
			await this._writer.write(Fe, n.subarray(r, Math.min(n.length, r + Pe)), { at: e + r }), r += Pe;
		while (r < n.length);
	}
	async flush() {
		if (this._writer &&= (await this._writer.commit(), null), !this._entry && (this._entry = await this._area.open(this._key, { wait: !0 }), this._file = await this._entry?.file(Fe), !this._file)) throw Error("spill: its storage entry is gone");
	}
	read(e, t) {
		return this.readAt(e * this._chunkBytes, t);
	}
	async readAt(e, t) {
		return await this.flush(), await this._file.slice(e, e + t).arrayBuffer();
	}
	async readInto(e, t) {
		let n = await this.read(e, t.byteLength);
		t.set(new Uint8Array(n)), n.transfer?.(0);
	}
	async dispose() {
		this._writer && await this._writer.abort(), this._writer = null, this._entry?.release(), this._entry = this._file = null, await this._area.remove(this._key);
	}
}, Le = 33554432, Re = Le / 4, ze = 67108864, Be = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new WeakSet();
function B(e) {
	z.delete(e), e.transfer?.(0);
}
function Ve(e) {
	let t = Be.get(e);
	return t || Be.set(e, t = new e(0)), t;
}
var He = class e {
	static async create(t, n, r = 0) {
		let i = await Ie.create(t, n, 0, {
			label: "Scene geometry (while building)",
			expectedBytes: r
		});
		return i ? new e(i) : null;
	}
	static canTake(e) {
		if (Object.keys(e.morphAttributes ?? {}).length) return !1;
		for (let t in e.attributes) if (!e.attributes[t].isBufferAttribute) return !1;
		return !e.index || e.index.isBufferAttribute === !0;
	}
	constructor(e) {
		this._store = e, this._records = [], this._geometries = [], this._end = 0, this._pack = null, this._packAt = 0, this._packUsed = 0, this._packRecords = [], this._chain = Promise.resolve(), this._queued = 0, this.bytes = 0, this.error = null;
	}
	get queuedBytes() {
		return this._queued;
	}
	add(e) {
		e.boundingBox || e.computeBoundingBox(), e.boundingSphere || e.computeBoundingSphere();
		let t = Object.values(e.attributes);
		e.index && t.push(e.index), this.addAttributes(t), this._geometries.push({
			geometry: e,
			box: e.boundingBox.clone(),
			sphere: e.boundingSphere.clone()
		});
	}
	addAttributes(e) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e) {
			let e = n.array;
			if (!e?.byteLength) continue;
			let r = t.get(e);
			r || t.set(e, r = this._write(e)), r.attributes.push(n), n.array = Ve(e.constructor);
		}
	}
	_write(e) {
		let t = new Uint8Array(e.buffer, e.byteOffset, e.byteLength), n = {
			at: 0,
			byteLength: t.byteLength,
			Type: e.constructor,
			attributes: [],
			array: null,
			pack: null,
			offset: 0
		};
		return this._records.push(n), this.bytes += t.byteLength, t.byteLength >= Re ? (n.at = this._end, n.array = e, this._end += t.byteLength, this._queue(n.at, t, [n]), n) : (this._pack && this._packUsed + t.byteLength > Le && this._flushPack(), this._pack || (this._pack = new Uint8Array(Le), this._packAt = this._end, this._packUsed = 0, this._end += Le), this._pack.set(t, this._packUsed), n.at = this._packAt + this._packUsed, n.pack = this._pack, n.offset = this._packUsed, this._packUsed += n.byteLength, this._packRecords.push(n), z.has(e.buffer) && B(e.buffer), n);
	}
	_flushPack() {
		this._pack && (this._queue(this._packAt, this._pack.subarray(0, this._packUsed), this._packRecords, !0), this._pack = null, this._packRecords = []);
	}
	_queue(e, t, n, r = !1) {
		let i = t.byteLength;
		this._queued += i, this._chain = this._chain.then(async () => {
			if (!this.error) {
				await this._store.writeAt(e, t);
				for (let e of n) {
					let t = e.array?.buffer;
					e.array = e.pack = null, z.has(t) && B(t);
				}
				r && t.buffer.transfer?.(0);
			}
		}).catch((e) => void (this.error ??= e)).finally(() => void (this._queued -= i));
	}
	written() {
		return this._flushPack(), this._chain;
	}
	async restore() {
		await this.written();
		let e = this._records.sort((e, t) => e.at - t.at);
		e.some((e) => !e.array && !e.pack) && await this._store.flush();
		let t = null, n = 0;
		for (let r of e) {
			let e;
			if (r.array ? e = r.array : r.pack ? e = new r.Type(r.pack.slice(r.offset, r.offset + r.byteLength).buffer) : r.byteLength > ze ? e = new r.Type(await this._store.readAt(r.at, r.byteLength)) : ((!t || r.at + r.byteLength > n + t.byteLength) && (t && B(t), n = r.at, t = await this._store.readAt(r.at, ze)), e = new r.Type(t.slice(r.at - n, r.at - n + r.byteLength))), e.byteLength !== r.byteLength) throw Error("geometry spill: an array came back short");
			e !== r.array && z.add(e.buffer);
			for (let t of r.attributes) t.array = e;
		}
		t && B(t);
		for (let { geometry: e, box: t, sphere: n } of this._geometries) e.boundingBox = t, e.boundingSphere = n;
		this._records = [], this._geometries = [], this.bytes = 0;
	}
	async dispose() {
		await this._chain, this._records = [], this._geometries = [], this._pack = null, this._packRecords = [], await this._store.dispose();
	}
}, Ue = n("geometry");
function We(e) {
	e.traverse((e) => {
		if (!e.isInstancedMesh || e.boundingBox !== null) return;
		let t = e.geometry;
		t.boundingBox === null && t.computeBoundingBox();
		let n = e.boundingBox = new A(), r = t.boundingBox;
		if (r.isEmpty()) return;
		let i = [r.min.x, r.max.x], a = [r.min.y, r.max.y], o = [r.min.z, r.max.z], s = e.instanceMatrix.array, c = Infinity, l = Infinity, u = Infinity, d = -Infinity, f = -Infinity, p = -Infinity;
		for (let t = 0, n = 0; t < e.count; t++, n += 16) {
			let e = s[n], t = s[n + 1], r = s[n + 2], m = s[n + 3], h = s[n + 4], g = s[n + 5], _ = s[n + 6], v = s[n + 7], y = s[n + 8], b = s[n + 9], x = s[n + 10], S = s[n + 11], C = s[n + 12], w = s[n + 13], T = s[n + 14], E = s[n + 15];
			for (let n = 0; n < 8; n++) {
				let s = i[n >> 2], D = a[n >> 1 & 1], O = o[n & 1], k = 1 / (m * s + v * D + S * O + E), A = (e * s + h * D + y * O + C) * k, j = (t * s + g * D + b * O + w) * k, M = (r * s + _ * D + x * O + T) * k;
				c = Math.min(c, A), l = Math.min(l, j), u = Math.min(u, M), d = Math.max(d, A), f = Math.max(f, j), p = Math.max(p, M);
			}
		}
		n.min.set(c, l, u), n.max.set(d, f, p);
	});
}
var Ge = a.MAX_TEXTURES_LIMIT, Ke = /* @__PURE__ */ new Set([
	"color",
	"emissive",
	"attenuationColor",
	"sheenColor",
	"specularColor",
	"subsurfaceColor",
	"diffuseTransmissionColor"
]), V = Object.freeze({
	MATERIAL: "material",
	MAPPED: "mapped",
	DEFAULT: "default",
	HOST: "host"
}), qe = [
	1,
	0,
	0,
	0,
	0,
	1,
	0,
	0,
	0,
	0,
	1,
	0,
	0,
	0,
	0,
	1
], Je = 65536, Ye = 16384;
function Xe(e) {
	for (let t = 0; t < 16; t++) if (e[t] !== qe[t]) return !1;
	return !0;
}
function Ze(e) {
	let t = e?.image, n = t?.width || t?.naturalWidth, r = t?.height || t?.naturalHeight;
	return n > 0 && r > 0 ? [n, r] : null;
}
function Qe(e, t) {
	return !!e && e.flipY !== !1 && !((typeof t == "number" ? t : t?.y) < 0);
}
function $e(e) {
	return {
		map: e.map,
		normalMap: e.normalMap,
		bumpMap: e.bumpMap,
		roughnessMap: e.roughnessMap,
		metalnessMap: e.metalnessMap,
		emissiveMap: e.emissiveMap ?? (e.isMeshBasicMaterial ? e.map : void 0),
		displacementMap: e.displacementMap,
		anisotropyMap: e.anisotropyMap,
		clearcoatMap: e.clearcoatMap,
		clearcoatRoughnessMap: e.clearcoatRoughnessMap,
		clearcoatNormalMap: e.clearcoatNormalMap,
		transmissionMap: e.transmissionMap,
		sheenColorMap: e.sheenColorMap,
		sheenRoughnessMap: e.sheenRoughnessMap,
		specularIntensityMap: e.specularIntensityMap,
		specularColorMap: e.specularColorMap,
		diffuseTransmissionMap: e.diffuseTransmissionMap,
		diffuseTransmissionColorMap: e.diffuseTransmissionColorMap,
		iridescenceMap: e.iridescenceMap,
		iridescenceThicknessMap: e.iridescenceThicknessMap,
		diffuseRoughnessMap: e.diffuseRoughnessMap
	};
}
function et(e) {
	if (e.userData?.gltfExtensions?.KHR_materials_unlit?.alphaMode) {
		let t = e.userData.gltfExtensions.KHR_materials_unlit.alphaMode;
		return t === "BLEND" ? 2 : +(t === "MASK");
	}
	return e.alphaTest > 0 ? 1 : e.transparent && e.opacity < 1 || e.map && e.map.format === ye && e.transparent ? 2 : 0;
}
function tt(e) {
	let t = 0, n = /* @__PURE__ */ new Set(), r = (e) => {
		let i = e.isMesh && e.material ? e.geometry : null;
		if (i && !n.has(i.uuid)) {
			n.add(i.uuid);
			for (let e in i.attributes) t += i.attributes[e].array?.byteLength ?? 0;
			t += i.index?.array?.byteLength ?? 0;
		}
		if (e.children) for (let t of e.children) r(t);
	};
	return r(e), t;
}
function nt(e) {
	let t = 0, n = /* @__PURE__ */ new Set();
	return e.traverse?.((e) => {
		let r = e.isInstancedMesh ? e.instanceMatrix?.array : null;
		r && !n.has(r) && (n.add(r), t += r.byteLength);
	}), t;
}
function rt(e, t) {
	let n = e.x, r = e.y, i = e.z;
	e.x = t[0] * n + t[4] * r + t[8] * i + t[12], e.y = t[1] * n + t[5] * r + t[9] * i + t[13], e.z = t[2] * n + t[6] * r + t[10] * i + t[14];
}
function it(e, t) {
	let n = e.x, r = e.y, i = e.z;
	e.x = t[0] * n + t[3] * r + t[6] * i, e.y = t[1] * n + t[4] * r + t[7] * i, e.z = t[2] * n + t[5] * r + t[8] * i;
}
function at(e, t, n, r, i, a, o, s, c, l, u, d) {
	let f = r - e, p = i - t, m = a - n, h = o - e, g = s - t, _ = c - n, v = l ? -1 : 1, y = v * (p * _ - m * g), b = v * (m * h - f * _), x = v * (f * g - p * h), S = Math.abs(y), C = Math.abs(b), w = Math.abs(x), T = S >= C && S >= w ? 0 : C >= w ? 1 : 2, E = (T === 0 ? y : T === 1 ? b : x) > 0;
	return st(e, t, n, T, E, u, d, 0), st(r, i, a, T, E, u, d, 2), st(o, s, c, T, E, u, d, 4), d;
}
function ot(e, t) {
	return t[0] = 0, t[1] = 0, t[2] = 1, t[3] = +!!e, t[4] = 1, t[5] = +!e, t;
}
function st(e, t, n, r, i, { min: a, max: o, inv: s }, c, l) {
	r === 0 ? (c[l] = (i ? o.z - n : n - a.z) * s, c[l + 1] = (t - a.y) * s) : r === 1 ? (c[l] = (e - a.x) * s, c[l + 1] = (i ? o.z - n : n - a.z) * s) : (c[l] = (i ? e - a.x : o.x - e) * s, c[l + 1] = (t - a.y) * s);
}
var ct = Object.freeze({ triangle: !0 });
function lt(e, t) {
	let n = e.userData?.missingUV;
	if (n === "zero") return null;
	if (n === "triangle") return ct;
	let { min: r, max: i } = e.boundingBox ?? new A().setFromBufferAttribute(t), a = Math.max(i.x - r.x, i.y - r.y, i.z - r.z);
	return {
		min: r,
		max: i,
		inv: a > 0 ? 1 / a : 1
	};
}
var ut = (e) => Math.ceil((e.index ? e.index.count : e.attributes.position?.count ?? 0) / 3);
function dt(e, t, n = 0) {
	let r = j.prototype;
	return e.isBufferAttribute && !e.isInterleavedBufferAttribute && !e.normalized && !!e.array && e.getX === r.getX && e.getY === r.getY && e.getZ === r.getZ && (n ? e.itemSize === n : e.itemSize >= t);
}
var ft = 1 << 21;
function H(e) {
	return !!(e.isSkinnedMesh || Object.keys(e.geometry?.morphAttributes ?? {}).length);
}
function pt(e) {
	return e[0] * (e[5] * e[10] - e[9] * e[6]) - e[4] * (e[1] * e[10] - e[9] * e[2]) + e[8] * (e[1] * e[6] - e[5] * e[2]);
}
function mt(e) {
	let t = !1, n = /* @__PURE__ */ new Set();
	return e.traverse((e) => {
		if (!t && e.isMesh && e.material) {
			for (let r of Array.isArray(e.material) ? e.material : [e.material]) if (!n.has(r)) {
				n.add(r);
				for (let e in r) r[e]?.isTexture && (t = !0);
			}
		}
	}), t;
}
function ht(e, t) {
	let n = e.getAttribute(t);
	if (!n || n.normalized || !(n.array instanceof Float32Array) || e.morphAttributes?.[t]?.length) return;
	let r = n.array;
	for (let e = 0; e < r.length; e++) {
		let t = r[e];
		if (!(t >= -1.0001 && t <= 1.0001)) return;
	}
	let i = new Int16Array(r.length);
	for (let e = 0; e < r.length; e++) i[e] = Math.round(Math.max(-1, Math.min(1, r[e])) * 32767);
	e.setAttribute(t, new j(i, n.itemSize, !0));
}
function gt(e) {
	switch (e) {
		case se: return 0;
		case O: return 1;
		case re: return 2;
		default: return 0;
	}
}
var _t = class {
	constructor({ issues: e = null } = {}) {
		this._issues = e, this._droppedTextures = 0, this._vectorPool = {
			vec3: Array(9).fill().map(() => new I()),
			vec2: [
				,
				,
				,
				,
				,
				,
			].fill().map(() => new Ce())
		}, this._geometryRanges = /* @__PURE__ */ new Map(), this.expandedTriangleCount = 0, this._allocatePlacements(0), this._matrixPool = {
			mat3: new he(),
			mat4: new ge()
		}, this.resetArrays(), this.triangleCount = 0, this.currentTriangleIndex = 0;
	}
	_getVec3(e = 0) {
		return this._vectorPool.vec3[e % this._vectorPool.vec3.length];
	}
	_getVec2(e = 0) {
		return this._vectorPool.vec2[e % this._vectorPool.vec2.length];
	}
	extract(e) {
		return this._beginExtract(e), this.traverseObject(e), this._finishExtract(e);
	}
	async extractSliced(e, t) {
		this._beginExtract(e), this._fills = [];
		try {
			let n = [e];
			for (; n.length;) {
				let e = n.pop();
				if (this._visit(e), e.children) for (let t = e.children.length - 1; t >= 0; t--) n.push(e.children[t]);
				for (let { job: e, count: n } of this._fills.splice(0)) for (let r = 0; r < n; r += Ye) {
					this._fillTriangles(e, r, Math.min(n, r + Ye));
					let i = t();
					i && await i;
				}
				let r = t();
				r && await r;
			}
		} finally {
			this._fills = null;
		}
		return this._finishExtract(e);
	}
	_beginExtract(e) {
		this.resetArrays();
		let t = this._countTriangles(e);
		this._triangleCapacity = Math.max(1024, t), this._allocateTriangles(this._triangleCapacity), this.currentTriangleIndex = 0, this._allocatePlacements(this._countPlacements(e)), this._geometryUses = this._countGeometryUses(e), this.bakeInverse = /* @__PURE__ */ new Map();
	}
	_finishExtract(e) {
		return this._compressAttributes(e), this.logStats(), this.getExtractedData();
	}
	async extractStreaming(e, { onStore: t, onRange: n, pause: r, yieldEvery: i = 1 << 20, releaseGeometry: a = null }) {
		this.resetArrays(), this._triangleCapacity = Math.max(1, this._countStoredTriangles(e)), this._allocateTriangles(this._triangleCapacity, !0), t?.(this.triangles), this.currentTriangleIndex = 0, this._allocatePlacements(this._countPlacements(e)), this._geometryUses = this._countGeometryUses(e), this.bakeInverse = /* @__PURE__ */ new Map(), this._onRange = n, this._releaseAfterRead = a ? this._geometryReleaser(e, a) : null;
		try {
			let t = [e], n = 0;
			for (; t.length;) {
				let e = t.pop(), a = e.isMesh && e.geometry ? ut(e.geometry) : 0;
				if (a >= i && (n = this.currentTriangleIndex, await r(this.currentTriangleIndex, a)), this._visit(e), e.children) for (let n = e.children.length - 1; n >= 0; n--) t.push(e.children[n]);
				this.currentTriangleIndex - n >= i && (n = this.currentTriangleIndex, await r(this.currentTriangleIndex));
			}
		} finally {
			this._onRange = null, this._releaseAfterRead = null;
		}
		return this._compressAttributes(e), this.triangles.trimInPlace(this.currentTriangleIndex), this._streamedStore = !0, this.logStats(), this.getExtractedData();
	}
	_countStoredTriangles(e) {
		let t = /* @__PURE__ */ new Set(), n = 0, r = (e) => {
			if (e.isMesh && e.geometry && e.material) {
				let r = e.geometry, i = Math.ceil((r.index ? r.index.count : r.attributes.position?.count ?? 0) / 3), a = Array.isArray(e.material) ? e.material[0] : e.material, o = a?.emissive, s = a?.emissiveIntensity > 0 && !!o && (o.r > 0 || o.g > 0 || o.b > 0), c = e.isInstancedMesh ? e.count ?? 0 : 1;
				if (s && e.isInstancedMesh && !H(e) && i * c <= ft) n += i * c;
				else if (s || H(e)) n += i;
				else {
					let e = `${r.uuid}|${a?.uuid}`;
					t.has(e) || (t.add(e), n += i);
				}
			}
			if (e.children) for (let t of e.children) r(t);
		};
		return r(e), n;
	}
	_geometryReleaser(e, t) {
		let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = (e, t) => {
			t ||= !!e.userData?.__rayzeeExternal;
			let o = e.isMesh && e.material ? e.geometry : null;
			if (o) {
				if (!n.has(o)) {
					He.canTake(o) || i.add(o);
					for (let e of [...Object.values(o.attributes), o.index]) {
						let t = e?.array;
						if (!t) continue;
						let n = r.get(t);
						n && n !== o ? i.add(o).add(n) : r.set(t, o);
					}
				}
				n.set(o, (n.get(o) ?? 0) + 1), (t || H(e)) && i.add(o);
			}
			if (e.children) for (let n of e.children) a(n, t);
		};
		return a(e, !1), (e) => {
			let r = e.material ? e.geometry : null;
			if (!r || !n.has(r)) return;
			let a = n.get(r) - 1;
			if (a > 0) return void n.set(r, a);
			n.delete(r), i.has(r) || (this._compressGeometry(r), t(r));
		};
	}
	surveyScene(e) {
		let t = 0, n = (e) => {
			if (e.isMesh && e.geometry && e.material && t++, e.children) for (let t of e.children) n(t);
		};
		return n(e), {
			triangles: this._countTriangles(e),
			placements: this._countPlacements(e),
			meshes: t,
			geometryBytes: tt(e),
			instanceBytes: nt(e)
		};
	}
	_countGeometryUses(e) {
		let t = /* @__PURE__ */ new Map();
		return e.traverse((e) => {
			if (!e.isMesh || !e.geometry || !e.material) return;
			let n = `${e.geometry.uuid}|${e.material.uuid}`;
			t.set(n, (t.get(n) ?? 0) + 1);
		}), t;
	}
	_countPlacements(e) {
		let t = 0;
		if (e.isMesh && e.geometry && e.material && (t += e.isInstancedMesh && e.instanceMatrix ? e.count ?? e.instanceMatrix.array.length / 16 : 1), e.children) for (let n of e.children) t += this._countPlacements(n);
		return t;
	}
	_allocatePlacements(e) {
		this.instanceCount = 0, this.instanceCapacity = e, this.instanceSource = new Int32Array(e), this._runs = {
			first: [],
			arrays: [],
			arrayOf: [],
			base: [],
			owned: []
		}, this._runArrayIndex = /* @__PURE__ */ new Map(), this._singles = null, this._singlesUsed = 0, this._singlesRun = null, this._compressed = /* @__PURE__ */ new Set(), this._matrixLists = /* @__PURE__ */ new Map(), this._listsByContent = /* @__PURE__ */ new Map(), this._resolvedLists = /* @__PURE__ */ new Map();
	}
	_beginRun(e, t, n) {
		let r = this._runs, i = this._runArrayIndex.get(e);
		i === void 0 && this._runArrayIndex.set(e, i = r.arrays.push(e) - 1), r.first.push(this.instanceCount), r.arrayOf.push(i), r.base.push(t), r.owned.push(n);
	}
	_singleRow() {
		let e = this._runs;
		if (this._singles || (this._singles = /* @__PURE__ */ new Float32Array(16384), this._singlesIndex = e.arrays.push(this._singles) - 1), this._singlesUsed + 16 > this._singles.length) {
			let t = new Float32Array(this._singles.length * 2);
			t.set(this._singles), this._singles = e.arrays[this._singlesIndex] = t;
		}
		this._singlesRun !== e.first.length - 1 && (e.first.push(this.instanceCount), e.arrayOf.push(this._singlesIndex), e.base.push(this._singlesUsed), e.owned.push(1), this._singlesRun = e.first.length - 1);
		let t = this._singlesUsed;
		return this._singlesUsed += 16, t;
	}
	_matrixRuns() {
		let e = this._runs;
		return {
			first: [...e.first, this.instanceCount],
			arrays: e.arrays,
			arrayOf: e.arrayOf,
			base: e.base,
			owned: e.owned
		};
	}
	_compressAttributes(e) {
		let t = (e, n) => {
			if (!e.userData?.__rayzeeExternal) {
				n(e);
				for (let r of e.children) t(r, n);
			}
		};
		t(e, (e) => {
			e.isMesh && e.geometry && this._compressGeometry(e.geometry);
		});
	}
	_compressGeometry(e) {
		if (!this._compressed.has(e.uuid)) {
			this._compressed.add(e.uuid);
			for (let t of [
				"normal",
				"tangent",
				"color"
			]) ht(e, t);
		}
	}
	_countTriangles(e) {
		let t = 0;
		if (e.isMesh && e.geometry && e.material) {
			let n = e.geometry.index, r = e.geometry.attributes.position;
			n ? t += Math.ceil(n.count / 3) : r && (t += Math.ceil(r.count / 3));
		}
		if (e.children) for (let n of e.children) t += this._countTriangles(n);
		return t;
	}
	_ensureCapacity(e) {
		if (e <= this._triangleCapacity) return;
		if (this._onRange) {
			this.triangles.grow(e), this._triangleCapacity = e;
			return;
		}
		let t = this.triangles, n = this.currentTriangleIndex;
		this._allocateTriangles(e);
		for (let e = 0; e < n; e++) this.triangles.chunkFor(e).set(t.chunkFor(e).subarray(t.baseOf(e), t.baseOf(e) + t.lanesPerRecord), this.triangles.baseOf(e));
		this._triangleCapacity = e;
	}
	_allocateTriangles(e, t = !1) {
		this.triangles = (t ? Ne.lazy : (...e) => new Ne(...e))(e, s.FLOATS_PER_TRIANGLE, Uint32Array, void 0, Oe), this.triangleFloatChunks = this.triangles.viewAs(Float32Array), this.triangleData = this.triangles.single, this.triangleFloats = this.triangleFloatChunks.single;
	}
	traverseObject(e) {
		if (this._visit(e), e.children) for (let t of e.children) this.traverseObject(t);
	}
	_visit(e) {
		e.isMesh ? (this.processMesh(e), this._releaseAfterRead?.(e)) : e.isDirectionalLight ? this.directionalLights.push(e) : e.isCamera && this.cameras.push(e);
	}
	processMesh(e) {
		if (!e.geometry || !e.material) {
			Ue.warn("Skipping mesh with missing geometry or material:", e);
			return;
		}
		let t = this.processMaterial(e.material);
		e.userData.materialIndex = t;
		let n = this.meshes.length;
		this.meshes.push(e), e.userData.meshIndex = n;
		let r = `${e.geometry.uuid}|${t}`, i = H(e), a = !this._emissiveMaterial(t) && !i, o = a ? this._geometryRanges.get(r) : null;
		if (o) {
			let t = {
				start: o.start,
				count: o.count,
				expandedStart: this.expandedTriangleCount,
				sharedFrom: o.meshIndex
			};
			this.expandedTriangleCount += o.count, this.meshTriangleRanges.push(t), this._recordPlacements(e, n, !1, !1, o.count > 0);
			return;
		}
		let s = this.currentTriangleIndex, c = e.isInstancedMesh && !i && this._emissiveMaterial(t) && this._canExpand(e), l = c || !e.isInstancedMesh && !i && (this._geometryUses.get(`${e.geometry.uuid}|${e.material?.uuid}`) === 1 || this._emissiveMaterial(t));
		this.extractGeometry(e, t, n, l, c);
		let u = {
			start: s,
			count: this.currentTriangleIndex - s,
			expandedStart: this.expandedTriangleCount
		};
		this.expandedTriangleCount += u.count, this.meshTriangleRanges.push(u), u.count > 0 && !l && a && this._geometryRanges.set(r, {
			...u,
			meshIndex: n
		}), u.count > 0 && (this._recordPlacements(e, n, l, c, a), this._onRange?.(n, u));
	}
	_recordPlacements(e, t, n = !1, r = !1, i = !1) {
		let a = e.matrixWorld.elements, o = this.instanceSource;
		if (!e.isInstancedMesh || !e.instanceMatrix || r) {
			let r = this._singleRow(), i = this._singles, s = this._nextPlacement();
			if (o[s] = t, n) {
				for (let e = 0; e < 16; e++) i[r + e] = +(e % 5 == 0);
				this.bakeInverse.set(t, Float32Array.from(this._matrixPool.mat4.copy(e.matrixWorld).invert().elements));
			} else for (let e = 0; e < 16; e++) i[r + e] = a[e];
			return;
		}
		let s = e.instanceMatrix.array, c = e.count ?? s.length / 16;
		if (i && c > 0) {
			let n = this._sameMatrixList(e, c), r = this._matrixLists.get(n);
			r || this._matrixLists.set(n, r = []), r.push({
				meshIndex: t,
				start: this.instanceCount,
				count: c,
				world: Float32Array.from(a)
			});
		}
		if (c <= 0) return;
		let l = Xe(a) && s.length >= c * 16, u = l ? s : new Float32Array(c * 16);
		this._beginRun(l ? e.instanceMatrix : u, 0, +!l);
		for (let e = 0; e < c; e++) {
			let n = e * 16, r = this._nextPlacement(), i = e * 16;
			if (o[r] = t, !l) for (let e = 0; e < 4; e++) for (let t = 0; t < 4; t++) u[i + e * 4 + t] = a[t] * s[n + e * 4] + a[4 + t] * s[n + e * 4 + 1] + a[8 + t] * s[n + e * 4 + 2] + a[12 + t] * s[n + e * 4 + 3];
		}
	}
	_instanceGroups() {
		let e = [];
		for (let t of this._matrixLists.values()) {
			let n = [];
			for (let e of t) {
				let t = n.find((t) => t.count === e.count && t.world.every((t, n) => t === e.world[n]));
				t ? (t.members.push(e.meshIndex), t.starts.push(e.start)) : n.push({
					world: e.world,
					count: e.count,
					members: [e.meshIndex],
					starts: [e.start]
				});
			}
			for (let t of n) t.members.length >= 2 && e.push({
				members: t.members,
				starts: t.starts,
				count: t.count
			});
		}
		return this._matrixLists.clear(), this._listsByContent.clear(), this._resolvedLists.clear(), e;
	}
	_sameMatrixList(e, t) {
		let n = e.instanceMatrix, r = this._resolvedLists.get(n);
		if (r) return e.instanceMatrix = r;
		if (this._matrixLists.has(n)) return n;
		let i = n.array, a = e.parent;
		if (t < 2 || !a || a.isScene || !(i instanceof Float32Array) || i.length < t * 16) return n;
		let o = new Uint32Array(i.buffer, i.byteOffset, t * 16), s = o.length - 16, c = `${a.id}|${t}|${o[12]},${o[13]},${o[14]}|${o[s + 12]},${o[s + 13]},${o[s + 14]}`, l = this._listsByContent.get(c);
		for (let r of l ?? []) {
			let i = new Uint32Array(r.array.buffer, r.array.byteOffset, t * 16), a = 0;
			for (; a < o.length && o[a] === i[a];) a++;
			if (!(a < o.length)) return this._resolvedLists.set(n, r), e.instanceMatrix = r;
		}
		return l ? l.push(n) : this._listsByContent.set(c, [n]), n;
	}
	_nextPlacement() {
		if (this.instanceCount >= this.instanceCapacity) {
			let e = Math.max(16, this.instanceCapacity * 2), t = new Int32Array(e);
			t.set(this.instanceSource), this.instanceSource = t, this.instanceCapacity = e;
		}
		return this.instanceCount++;
	}
	_canExpand(e) {
		let t = e.geometry, n = (t.index ? t.index.count : t.attributes.position.count) / 3, r = e.count ?? (e.instanceMatrix?.array.length ?? 0) / 16;
		return n * r <= ft || (this._issues?.record(y.EMISSIVE_INSTANCES_COLLAPSED, `"${e.name || "instanced mesh"}" would need ${Math.round(n * r).toLocaleString()} triangles to light every instance; lighting the first one only`, {
			instances: r,
			trianglesPerInstance: n,
			limit: ft
		}), !1);
	}
	_emissiveMaterial(e) {
		let t = this.materials[e];
		if (!t || !(t.emissiveIntensity > 0)) return !1;
		let n = t.emissive;
		return !!n && (n.r > 0 || n.g > 0 || n.b > 0);
	}
	processMaterial(t) {
		let n = this._materialUuidMap.get(t.uuid) ?? -1;
		if (n === -1) {
			t.depthWrite === !1 && (t.depthWrite = !0, e(Ue, "depthWrite", "material had depthWrite disabled — enabled for rastered rendering"));
			let r = this.createMaterialObject(t);
			this.materials.push(r), n = this.materials.length - 1, this._materialUuidMap.set(t.uuid, n);
		}
		return n;
	}
	getMaterialType(e) {
		return e.isMeshPhysicalMaterial ? "physical" : e.isMeshStandardMaterial ? "standard" : e.isMeshPhongMaterial ? "phong" : e.isMeshLambertMaterial ? "lambert" : e.isMeshBasicMaterial ? "basic" : e.isMeshToonMaterial ? "toon" : "unknown";
	}
	getPhysicalDefaults() {
		let e = {};
		for (let [t, n] of Object.entries(r)) e[t] = Ke.has(t) ? new N().fromArray(n) : Array.isArray(n) ? [...n] : n;
		return e.normalScale = {
			x: r.normalScale[0],
			y: r.normalScale[1]
		}, e;
	}
	mapLegacyMaterialToPhysical(e, t) {
		let n = {};
		switch (t) {
			case "basic":
				n.emissive = e.color.clone(), n.emissiveIntensity = 1, n.color = new N(0), n.roughness = 1, n.metalness = 0, n.specularIntensity = 0;
				break;
			case "lambert":
				n.roughness = 1, n.metalness = 0, n.specularIntensity = 0;
				break;
			case "phong":
				if (n.roughness = (2 / ((Number.isFinite(e.shininess) ? e.shininess : 30) + 2)) ** .25, n.metalness = 0, e.specular) {
					let t = e.specular, r = t.r * .299 + t.g * .587 + t.b * .114, i = Math.max(t.r, t.g, t.b);
					n.specularIntensity = Math.min(r * 2, 1), n.specularColor = i > 0 ? t.clone().multiplyScalar(1 / i) : new N(1, 1, 1);
				}
				break;
			case "toon": n.roughness = .9, n.metalness = 0;
		}
		return n;
	}
	createMaterialObject(e) {
		let t = this.getPhysicalDefaults(), n = this.getMaterialType(e), r = this.mapLegacyMaterialToPhysical(e, n), i = $e(e), a = {}, o = (t) => t === "iridescenceThicknessRange" && e.iridescenceThicknessMinimum !== void 0 ? [e.iridescenceThicknessMinimum, e.iridescenceThicknessMaximum] : e[t], s = (e) => {
			if (r[e] !== void 0) return a[e] = V.MAPPED, r[e];
			let n = o(e);
			return n == null ? (a[e] = V.DEFAULT, t[e]) : (a[e] = V.MATERIAL, n);
		};
		for (let e of [
			"transparent",
			"alphaMode",
			"side",
			"depthWrite"
		]) a[e] = V.MATERIAL;
		return {
			uuid: e.uuid,
			color: s("color"),
			emissive: s("emissive"),
			emissiveIntensity: s("emissiveIntensity"),
			roughness: Math.max(.02, s("roughness")),
			metalness: s("metalness"),
			ior: s("ior"),
			opacity: s("opacity"),
			transmission: s("transmission"),
			thickness: s("thickness"),
			attenuationColor: s("attenuationColor"),
			attenuationDistance: s("attenuationDistance"),
			dispersion: s("dispersion"),
			sheen: s("sheen"),
			sheenRoughness: s("sheenRoughness"),
			sheenColor: s("sheenColor"),
			clearcoat: s("clearcoat"),
			clearcoatRoughness: s("clearcoatRoughness"),
			clearcoatNormalScale: s("clearcoatNormalScale"),
			iridescence: s("iridescence"),
			iridescenceIOR: s("iridescenceIOR"),
			iridescenceThicknessRange: s("iridescenceThicknessRange"),
			subsurface: s("subsurface"),
			subsurfaceColor: s("subsurfaceColor"),
			subsurfaceRadius: s("subsurfaceRadius"),
			subsurfaceRadiusScale: s("subsurfaceRadiusScale"),
			subsurfaceAnisotropy: s("subsurfaceAnisotropy"),
			anisotropy: s("anisotropy"),
			anisotropyRotation: s("anisotropyRotation"),
			specularIntensity: s("specularIntensity"),
			specularColor: s("specularColor"),
			diffuseTransmission: s("diffuseTransmission"),
			diffuseTransmissionColor: s("diffuseTransmissionColor"),
			diffuseRoughness: s("diffuseRoughness"),
			normalScale: s("normalScale"),
			normalGreenUp: Qe(i.normalMap, e.normalScale),
			clearcoatNormalGreenUp: Qe(i.clearcoatNormalMap, e.clearcoatNormalScale),
			bumpScale: s("bumpScale"),
			bumpDistance: s("bumpDistance"),
			relativeIOR: s("relativeIOR"),
			displacementScale: s("displacementScale"),
			displacementBias: s("displacementBias"),
			transparent: +!!e.transparent,
			alphaTest: s("alphaTest"),
			alphaMode: et(e),
			side: this.getMaterialSide(e),
			emissiveSide: e.emissiveSide === void 0 ? void 0 : gt(e.emissiveSide),
			depthWrite: e.depthWrite ?? !0 ? 1 : 0,
			map: this.processTexture(i.map, this.maps),
			normalMap: this.processTexture(i.normalMap, this.normalMaps),
			bumpMap: this.processTexture(i.bumpMap, this.bumpMaps),
			roughnessMap: this.processTexture(i.roughnessMap, this.roughnessMaps),
			metalnessMap: this.processTexture(i.metalnessMap, this.metalnessMaps),
			emissiveMap: this.processTexture(i.emissiveMap, this.emissiveMaps),
			displacementMap: this.processTexture(i.displacementMap, this.displacementMaps),
			anisotropyMap: this.processTexture(i.anisotropyMap, this.anisotropyMaps),
			clearcoatMap: this.processTexture(i.clearcoatMap, this.clearcoatMaps),
			clearcoatRoughnessMap: this.processTexture(i.clearcoatRoughnessMap, this.clearcoatRoughnessMaps),
			clearcoatNormalMap: this.processTexture(i.clearcoatNormalMap, this.clearcoatNormalMaps),
			transmissionMap: this.processTexture(i.transmissionMap, this.transmissionMaps),
			thicknessMap: this.processTexture(e.thicknessMap, []),
			sheenColorMap: this.processTexture(i.sheenColorMap, this.sheenColorMaps),
			sheenRoughnessMap: this.processTexture(i.sheenRoughnessMap, this.sheenRoughnessMaps),
			specularIntensityMap: this.processTexture(i.specularIntensityMap, this.specularIntensityMaps),
			specularColorMap: this.processTexture(i.specularColorMap, this.specularColorMaps),
			diffuseTransmissionMap: this.processTexture(i.diffuseTransmissionMap, this.diffuseTransmissionMaps),
			diffuseTransmissionColorMap: this.processTexture(i.diffuseTransmissionColorMap, this.diffuseTransmissionColorMaps),
			iridescenceMap: this.processTexture(i.iridescenceMap, this.iridescenceMaps),
			iridescenceThicknessMap: this.processTexture(i.iridescenceThicknessMap, this.iridescenceThicknessMaps),
			diffuseRoughnessMap: this.processTexture(i.diffuseRoughnessMap, this.diffuseRoughnessMaps),
			mapMatrix: this.getTextureMatrix(i.map),
			normalMapMatrices: this.getTextureMatrix(i.normalMap ?? i.clearcoatNormalMap),
			bumpMapMatrices: this.getTextureMatrix(i.bumpMap),
			bumpMapSize: Ze(i.bumpMap),
			roughnessMapMatrices: this.getTextureMatrix(i.roughnessMap),
			metalnessMapMatrices: this.getTextureMatrix(i.metalnessMap),
			emissiveMapMatrices: this.getTextureMatrix(i.emissiveMap),
			displacementMapMatrices: this.getTextureMatrix(i.displacementMap),
			sources: a,
			originalType: n
		};
	}
	getTextureMatrix(e) {
		return e ? (e.matrixAutoUpdate && e.updateMatrix(), e.matrix.elements) : new he().elements;
	}
	getMaterialSide(e) {
		return e.transmission > 0 ? 2 : gt(e.side);
	}
	processTexture(e, t) {
		if (!e) return -1;
		let n = this._textureIndexCache.get(t);
		n || (n = /* @__PURE__ */ new Map(), this._textureIndexCache.set(t, n));
		let r = e.source.uuid, i = n.get(r);
		if (i !== void 0) return i;
		if (t.length < Ge) {
			t.push(e);
			let i = t.length - 1;
			return n.set(r, i), i;
		}
		return this._droppedTextures++, this._droppedTextures === 1 && this._issues?.record(y.TEXTURE_LIMIT_EXCEEDED, `scene needs more than ${Ge} distinct textures for one map type; the rest render untextured`, {
			limit: Ge,
			firstDropped: e.name || e.source?.uuid
		}), -1;
	}
	extractGeometry(e, t, n, r = !1, i = !1) {
		e.updateMatrix(), e.updateMatrixWorld();
		let a = e.geometry, o = a.attributes.position;
		if (!o) return;
		a.attributes.normal || a.computeVertexNormals();
		let s = a.attributes.normal, c = a.attributes.uv, l = c ? null : lt(a, o), u = a.index ? a.index.array : null, d = Math.floor((u ? u.length : o.count) / 3);
		if (i) {
			let r = e.count ?? e.instanceMatrix.array.length / 16, i = this._matrixPool.mat4, a = new ge();
			for (let f = 0; f < r; f++) {
				i.fromArray(e.instanceMatrix.array, f * 16), a.multiplyMatrices(e.matrixWorld, i);
				let r = new he().getNormalMatrix(a);
				this.extractTrianglesInBatch(o, s, c, u, d, t, n, a, r, pt(a.elements) < 0, l);
			}
			return;
		}
		let f = r ? this._matrixPool.mat4.copy(e.matrixWorld) : null, p = r ? this._matrixPool.mat3.getNormalMatrix(e.matrixWorld) : null, m = r && pt(f.elements) < 0;
		this.extractTrianglesInBatch(o, s, c, u, d, t, n, f, p, m, l);
	}
	extractTrianglesInBatch(e, t, n, r, i, a, o, s = null, c = null, l = !1, u = null) {
		for (; this.materialTriangleCounts.length <= a;) this.materialTriangleCounts.push(0);
		this.materialTriangleCounts[a] += i, this._ensureCapacity(this.currentTriangleIndex + i);
		let d = this._fills && i > Je, f = {
			positions: e,
			normals: t,
			uvs: n,
			indices: r,
			materialIndex: a,
			meshIndex: o,
			flipWinding: l,
			box: u,
			start: this.currentTriangleIndex,
			bm: d ? s?.elements.slice() : s?.elements,
			bn: d ? c?.elements.slice() : c?.elements
		};
		this.currentTriangleIndex += i, d ? this._fills.push({
			job: f,
			count: i
		}) : this._fillTriangles(f, 0, i);
	}
	_fillTriangles(e, t, n) {
		let { positions: r, normals: i, uvs: a } = e;
		dt(r, 3) && dt(i, 3) && (!a || dt(a, 2, 2)) ? this._fillPlain(e, t, n) : this._fillGeneral(e, t, n);
	}
	_fillGeneral({ positions: e, normals: t, uvs: n, indices: r, materialIndex: i, meshIndex: a, flipWinding: o, box: s, start: c, bm: l, bn: u }, d, f) {
		let p = this._getVec3(0), m = this._getVec3(1), h = this._getVec3(2), g = this._getVec3(3), _ = this._getVec3(4), v = this._getVec3(5), y = this._getVec2(0), b = this._getVec2(1), x = this._getVec2(2), S = this._vertexReader(e), C = this._vertexReader(t), w = n && this._vertexReader(n), T = /* @__PURE__ */ new Float64Array(6);
		for (let e = d; e < f; e++) {
			let t = e * 3, d = r ? r[t + 0] : t + 0, f = o ? 2 : 1, E = o ? 1 : 2, D = r ? r[t + f] : t + f, O = r ? r[t + E] : t + E;
			S(d, p), S(D, m), S(O, h), C(d, g), C(D, _), C(O, v), n ? (w(d, y), w(D, b), w(O, x)) : (y.set(0, 0), b.set(0, 0), x.set(0, 0), s?.triangle ? ot(o, T) : s && at(p.x, p.y, p.z, m.x, m.y, m.z, h.x, h.y, h.z, o, s, T)), l && (rt(p, l), rt(m, l), rt(h, l), it(g, u), it(_, u), it(v, u)), g.normalize(), _.normalize(), v.normalize(), this.packTriangleDataTextureFormat(c + e, p, m, h, g, _, v, y, b, x, i, a), !n && s && this._writeUVs(c + e, T);
		}
	}
	_writeUVs(e, t) {
		let n = s, r = this.triangles.baseOf(e), i = this.triangleFloatChunks.chunkFor(e);
		i[r + n.UV_AB_OFFSET] = t[0], i[r + n.UV_AB_OFFSET + 1] = t[1], i[r + n.UV_AB_OFFSET + 2] = t[2], i[r + n.UV_AB_OFFSET + 3] = t[3], i[r + n.UV_C_OFFSET] = t[4], i[r + n.UV_C_OFFSET + 1] = t[5];
	}
	_fillPlain({ positions: e, normals: t, uvs: n, indices: r, materialIndex: i, meshIndex: a, flipWinding: l, box: u, start: d, bm: f, bn: p }, m, h) {
		let g = s, _ = e.array, v = e.itemSize, y = t.array, b = t.itemSize, x = n ? n.array : null, S = c(i, this.materials[i]), C = l ? 2 : 1, w = l ? 1 : 2, T = this.triangles, E = this.triangleFloatChunks, D = g.FLOATS_PER_TRIANGLE, O = [
			0,
			0,
			0
		], k = [
			g.POSITION_A_OFFSET,
			g.POSITION_B_OFFSET,
			g.POSITION_C_OFFSET
		], A = [
			g.NORMAL_A_PACKED_OFFSET,
			g.NORMAL_B_PACKED_OFFSET,
			g.NORMAL_C_PACKED_OFFSET
		], j = [
			g.UV_AB_OFFSET,
			g.UV_AB_OFFSET + 2,
			g.UV_C_OFFSET
		], M = /* @__PURE__ */ new Float64Array(6);
		for (let e = m; e < h;) {
			let t = d + e, n = T.chunkFor(t), i = E.chunkFor(t), s = Math.min(h, e + T.recordsPerChunk - t % T.recordsPerChunk);
			for (let c = T.baseOf(t); e < s; e++, c += D) {
				let t = e * 3;
				O[0] = r ? r[t] : t, O[1] = r ? r[t + C] : t + C, O[2] = r ? r[t + w] : t + w;
				for (let e = 0; e < 3; e++) {
					let t = O[e], r = _[t * v], a = _[t * v + 1], s = _[t * v + 2], l = y[t * b], u = y[t * b + 1], d = y[t * b + 2];
					if (f) {
						let e = r, t = a, n = s;
						r = f[0] * e + f[4] * t + f[8] * n + f[12], a = f[1] * e + f[5] * t + f[9] * n + f[13], s = f[2] * e + f[6] * t + f[10] * n + f[14];
						let i = l, o = u, c = d;
						l = p[0] * i + p[3] * o + p[6] * c, u = p[1] * i + p[4] * o + p[7] * c, d = p[2] * i + p[5] * o + p[8] * c;
					}
					let m = 1 / (Math.sqrt(l * l + u * u + d * d) || 1), h = c + k[e];
					i[h] = r, i[h + 1] = a, i[h + 2] = s, n[c + A[e]] = o(l * m, u * m, d * m), i[c + j[e]] = x ? x[t * 2] : 0, i[c + j[e] + 1] = x ? x[t * 2 + 1] : 0;
				}
				if (!x && u) {
					let e = O[0] * v, t = O[1] * v, n = O[2] * v;
					u.triangle ? ot(l, M) : at(_[e], _[e + 1], _[e + 2], _[t], _[t + 1], _[t + 2], _[n], _[n + 1], _[n + 2], l, u, M);
					for (let e = 0; e < 3; e++) i[c + j[e]] = M[e * 2], i[c + j[e] + 1] = M[e * 2 + 1];
				}
				n[c + g.MATERIAL_FLAGS_OFFSET] = S, n[c + g.MESH_INDEX_OFFSET] = a;
			}
		}
	}
	packTriangleDataTextureFormat(e, t, n, r, i, a, l, u, d, f, p, m) {
		let h = s, g = this.triangles.baseOf(e), _ = this.triangleFloatChunks.chunkFor(e), v = this.triangles.chunkFor(e);
		_[g + h.POSITION_A_OFFSET + 0] = t.x, _[g + h.POSITION_A_OFFSET + 1] = t.y, _[g + h.POSITION_A_OFFSET + 2] = t.z, v[g + h.NORMAL_A_PACKED_OFFSET] = o(i.x, i.y, i.z), _[g + h.POSITION_B_OFFSET + 0] = n.x, _[g + h.POSITION_B_OFFSET + 1] = n.y, _[g + h.POSITION_B_OFFSET + 2] = n.z, v[g + h.NORMAL_B_PACKED_OFFSET] = o(a.x, a.y, a.z), _[g + h.POSITION_C_OFFSET + 0] = r.x, _[g + h.POSITION_C_OFFSET + 1] = r.y, _[g + h.POSITION_C_OFFSET + 2] = r.z, v[g + h.NORMAL_C_PACKED_OFFSET] = o(l.x, l.y, l.z), _[g + h.UV_AB_OFFSET + 0] = u.x, _[g + h.UV_AB_OFFSET + 1] = u.y, _[g + h.UV_AB_OFFSET + 2] = d.x, _[g + h.UV_AB_OFFSET + 3] = d.y, _[g + h.UV_C_OFFSET + 0] = f.x, _[g + h.UV_C_OFFSET + 1] = f.y, v[g + h.MATERIAL_FLAGS_OFFSET] = c(p, this.materials[p]), v[g + h.MESH_INDEX_OFFSET] = m;
	}
	releaseTriangles() {
		this.triangles = null, this.triangleData = null, this.triangleFloatChunks = null, this.triangleFloats = null;
	}
	getTriangleData() {
		return this.triangles ? this._streamedStore ? this.triangles : this.triangles.trimTo(this.currentTriangleIndex) : null;
	}
	getTriangleCount() {
		return this.currentTriangleIndex;
	}
	_vertexReader(e) {
		let t = j.prototype;
		if (e.getX !== t.getX || e.getY !== t.getY || e.getZ !== t.getZ || !e.isBufferAttribute || e.isInterleavedBufferAttribute || e.normalized || !e.array) return (t, n) => this.getVertex(e, t, n);
		let { array: n, itemSize: r } = e;
		return r === 2 ? (e, t) => {
			t.x = n[e * 2], t.y = n[e * 2 + 1];
		} : r >= 3 ? (e, t) => {
			let i = e * r;
			t.x = n[i], t.y = n[i + 1], t.z = n[i + 2];
		} : () => {};
	}
	getVertex(e, t, n) {
		return e.itemSize === 2 ? (n.x = e.getX(t), n.y = e.getY(t)) : e.itemSize >= 3 && (n.x = e.getX(t), n.y = e.getY(t), n.z = e.getZ(t)), n;
	}
	logStats() {
		let e = this.currentTriangleIndex * s.FLOATS_PER_TRIANGLE * 4;
		Ue.debug(t.list([
			`${t.count(this.currentTriangleIndex, "tri")} (${t.mb(e)})`,
			t.count(this.materials.length, "material"),
			t.count(this.maps.length, "map")
		]));
	}
	extractMaterialsOnly(e) {
		return this.resetArrays(), this._traverseMaterialsOnly(e), this.getExtractedData();
	}
	_traverseMaterialsOnly(e) {
		if (e.isMesh && e.geometry && e.material) {
			let t = this.processMaterial(e.material);
			e.userData.materialIndex = t;
			let n = this.meshes.length;
			this.meshes.push(e), e.userData.meshIndex = n;
		} else e.isDirectionalLight ? this.directionalLights.push(e) : e.isCamera && this.cameras.push(e);
		if (e.children) for (let t of e.children) this._traverseMaterialsOnly(t);
	}
	resetArrays() {
		this._droppedTextures = 0, this.triangles = null, this._streamedStore = !1, this.triangleData = null, this.triangleFloatChunks = null, this.triangleFloats = null, this.triangleCount = 0, this.currentTriangleIndex = 0, this.materials = [], this.materialTriangleCounts = [], this.meshes = [], this.meshTriangleRanges = [], this._geometryRanges = /* @__PURE__ */ new Map(), this.expandedTriangleCount = 0, this._allocatePlacements(0), this.maps = [], this.normalMaps = [], this.bumpMaps = [], this.metalnessMaps = [], this.emissiveMaps = [], this.roughnessMaps = [], this.displacementMaps = [], this.anisotropyMaps = [], this.transmissionMaps = [], this.clearcoatMaps = [], this.clearcoatRoughnessMaps = [], this.clearcoatNormalMaps = [], this.sheenColorMaps = [], this.sheenRoughnessMaps = [], this.iridescenceMaps = [], this.iridescenceThicknessMaps = [], this.specularIntensityMaps = [], this.specularColorMaps = [], this.diffuseTransmissionMaps = [], this.diffuseTransmissionColorMaps = [], this.diffuseRoughnessMaps = [], this.directionalLights = [], this.cameras = [], this._materialUuidMap = /* @__PURE__ */ new Map(), this._textureIndexCache = /* @__PURE__ */ new WeakMap();
	}
	getExtractedData() {
		return {
			triangleData: this.getTriangleData(),
			triangleCount: this.getTriangleCount(),
			materials: this.materials,
			materialTriangleCounts: this.materialTriangleCounts,
			meshes: this.meshes,
			meshTriangleRanges: this.meshTriangleRanges,
			expandedTriangleCount: this.expandedTriangleCount,
			instanceSource: this.instanceSource.subarray(0, this.instanceCount),
			matrixRuns: this._matrixRuns(),
			instanceCount: this.instanceCount,
			instanceGroups: this._instanceGroups(),
			bakeInverse: this.bakeInverse,
			maps: this.maps,
			normalMaps: this.normalMaps,
			bumpMaps: this.bumpMaps,
			metalnessMaps: this.metalnessMaps,
			emissiveMaps: this.emissiveMaps,
			roughnessMaps: this.roughnessMaps,
			displacementMaps: this.displacementMaps,
			anisotropyMaps: this.anisotropyMaps,
			transmissionMaps: this.transmissionMaps,
			clearcoatMaps: this.clearcoatMaps,
			clearcoatRoughnessMaps: this.clearcoatRoughnessMaps,
			clearcoatNormalMaps: this.clearcoatNormalMaps,
			sheenColorMaps: this.sheenColorMaps,
			sheenRoughnessMaps: this.sheenRoughnessMaps,
			iridescenceMaps: this.iridescenceMaps,
			iridescenceThicknessMaps: this.iridescenceThicknessMaps,
			specularIntensityMaps: this.specularIntensityMaps,
			specularColorMaps: this.specularColorMaps,
			diffuseTransmissionMaps: this.diffuseTransmissionMaps,
			diffuseTransmissionColorMaps: this.diffuseTransmissionColorMaps,
			diffuseRoughnessMaps: this.diffuseRoughnessMaps,
			directionalLights: this.directionalLights,
			cameras: this.cameras
		};
	}
}, vt = 5;
function yt(e, t) {
	e && t && (e.userData.__rayzeeSource = t);
}
function bt(e) {
	let t = e?.userData?.__rayzeeSource;
	if (!t) return null;
	let { width: n = 0, height: r = 0 } = e.image ?? {};
	return `cdf:${vt}:${t}|${n}x${r}|${e.userData.__rayzeeColorSpace ?? "native"}`;
}
var xt = () => b(w().cacheNamespace)?.area(C.CDF) ?? null, St = [
	"exactConditional",
	"exactMarginal",
	"exactRowGuide",
	"exactMarginalGuide"
], Ct = St.map((e) => `${e}.f32`);
async function wt(e) {
	let t = bt(e), n = t ? await xt()?.open(t) : null;
	if (!n) return null;
	try {
		let e = await Promise.all(Ct.map((e) => n.file(e)));
		if (e.some((e) => !e)) return null;
		let t = await Promise.all(e.map(async (e) => new Float32Array(await e.arrayBuffer()))), { totalSum: r, width: i, height: a, exactWidth: o, exactHeight: s, radianceIntegral: c } = n.extra;
		return {
			...Object.fromEntries(St.map((e, n) => [e, t[n]])),
			totalSum: r,
			width: i,
			height: a,
			exactWidth: o,
			exactHeight: s,
			radianceIntegral: c
		};
	} finally {
		n.release();
	}
}
async function Tt(e, t) {
	let { totalSum: n, width: r, height: i, exactWidth: a, exactHeight: o, radianceIntegral: s } = t, c = St.map((e) => t[e]), l = bt(e), u = l ? xt() : null;
	if (!u || c.some((e) => !e)) return !1;
	let d = await u.create(l, {
		label: e.name || "environment",
		expectedBytes: c.reduce((e, t) => e + t.byteLength, 0)
	});
	if (!d) return !1;
	try {
		for (let e = 0; e < Ct.length; e++) await d.write(Ct[e], c[e]);
		return await d.commit({
			totalSum: n,
			width: r,
			height: i,
			exactWidth: a,
			exactHeight: o,
			radianceIntegral: s
		}), !0;
	} catch {
		return await d.abort(), !1;
	}
}
// src/memory/HostMemory.js
var Et = s.FLOATS_PER_TRIANGLE * 4, Dt = 64, Ot = .9, kt = 28, At = 45, jt = 4, Mt = 1610612736, Nt = 7381975040, Pt = 9663676416, Ft = 12e7, It = 6e7, Lt = 8192;
function Rt(e) {
	if (e > 0) return {
		gb: e,
		assumed: !1
	};
	let t = typeof navigator < "u" ? navigator.deviceMemory : void 0;
	return t > 0 ? {
		gb: t,
		assumed: !1
	} : {
		gb: 4,
		assumed: !0
	};
}
function zt(e) {
	return /allocation failed|out of memory/i.test(String(e?.message ?? e));
}
var Bt = 1.15, Vt = 12884901888;
function Ht({ triangles: e, placements: t, geometryBytes: n = 0, instanceBytes: r = 0 }) {
	let i = {
		triangles: e * Et,
		bvh: Math.ceil(e * Ot) * Dt,
		geometry: n,
		instances: r,
		placements: t * kt,
		orderMaps: e * jt
	};
	return i.total = i.triangles + i.bvh + i.geometry + i.instances + i.placements + i.orderMaps, i;
}
function Ut(e, t, n) {
	let r = e.geometry + e.instances + t * 4 + n, i = e.instances + e.placements + t * At + e.orderMaps;
	return Math.max(r, i);
}
function Wt(e, { chunkBytes: t = L, shared: n = !1, allocate: r = null } = {}) {
	let i = Math.min(e, Vt), a = r ?? (n ? (e) => new SharedArrayBuffer(e) : (e) => new ArrayBuffer(e)), o = [], s = 0;
	try {
		for (; s < i;) {
			let e = Math.min(t, i - s);
			o.push(a(e)), s += e;
		}
	} catch {}
	for (let e = o.length - 1; e >= 0; e--) o[e] = null;
	return o.length = 0, {
		placed: s,
		want: i,
		exhausted: s < i,
		capped: e > i
	};
}
var Gt = class {
	constructor() {
		this.reset();
	}
	reset() {
		this.phase = "idle", this.events = [], this.samples = [], this.allocatedBytes = 0, this.peakLiveBytes = 0, this.byPhase = Object.create(null);
	}
	mark(e) {
		return this.phase = e, this.byPhase[e] ??= {
			allocated: 0,
			chunks: 0
		}, this;
	}
	alloc(e, t = "chunk") {
		if (!(e > 0)) return;
		let n = this.byPhase[this.phase] ??= {
			allocated: 0,
			chunks: 0
		};
		n.allocated += e, n.chunks++, this.allocatedBytes += e, this.events.push({
			phase: this.phase,
			bytes: e,
			what: t,
			at: performance.now()
		});
	}
	sample(e, t) {
		let n = 0;
		for (let e in t) n += t[e] || 0;
		return n > this.peakLiveBytes && (this.peakLiveBytes = n), this.samples.push({
			label: e,
			phase: this.phase,
			total: n,
			parts: t,
			at: performance.now()
		}), n;
	}
	get report() {
		return {
			allocatedBytes: this.allocatedBytes,
			peakLiveBytes: this.peakLiveBytes,
			byPhase: { ...this.byPhase },
			samples: this.samples.slice()
		};
	}
}, Kt = class {
	constructor(e = "Build", { namespace: t = "build", level: r = "debug" } = {}) {
		this.label = e, this.level = r, this.logger = n(t), this.entries = /* @__PURE__ */ new Map(), this.order = [], this.totalStart = performance.now();
	}
	start(e) {
		return this.entries.set(e, {
			start: performance.now(),
			end: null
		}), this.order.includes(e) || this.order.push(e), this;
	}
	end(e) {
		let t = this.entries.get(e);
		return t && (t.end = performance.now(), t.duration = t.end - t.start), this;
	}
	getDuration(e) {
		return this.entries.get(e)?.duration ?? 0;
	}
	print(e = []) {
		let n = performance.now() - this.totalStart, r = this.order.map((e) => {
			let t = this.entries.get(e)?.duration ?? 0;
			return t >= 1 ? `${e} ${Math.round(t)}ms` : null;
		}).filter(Boolean), i = t.list([
			this.label,
			...e,
			t.ms(n)
		]);
		return this.level === "info" ? this.logger.summary(i, r) : this.logger.debug(t.list([i, r.join(" · ")])), {
			steps: Object.fromEntries(this.order.map((e) => [e, Math.round(this.entries.get(e)?.duration ?? 0)])),
			total: Math.round(n)
		};
	}
}, qt = "12.13.0", U = {
	RENDER_COMPLETE: "engine:renderComplete",
	RENDER_RESET: "engine:renderReset",
	FRAME: "engine:frame",
	SHADERS_COMPILING: "engine:shadersCompiling",
	DENOISING_START: "engine:denoisingStart",
	DENOISING_END: "engine:denoisingEnd",
	DENOISER_LOADING: "engine:denoiserLoading",
	UPSCALING_START: "engine:upscalingStart",
	UPSCALING_PROGRESS: "engine:upscalingProgress",
	UPSCALING_END: "engine:upscalingEnd",
	LOADING_UPDATE: "engine:loadingUpdate",
	LOADING_RESET: "engine:loadingReset",
	STATS_UPDATE: "engine:statsUpdate",
	OBJECT_SELECTED: "engine:objectSelected",
	OBJECT_DESELECTED: "engine:objectDeselected",
	OBJECT_DOUBLE_CLICKED: "engine:objectDoubleClicked",
	SELECT_MODE_CHANGED: "engine:selectModeChanged",
	OBJECT_TRANSFORM_START: "engine:objectTransformStart",
	OBJECT_TRANSFORM_END: "engine:objectTransformEnd",
	TRANSFORM_MODE_CHANGED: "engine:transformModeChanged",
	CAMERA_SWITCHED: "engine:cameraSwitched",
	CAMERAS_UPDATED: "engine:camerasUpdated",
	FOCUS_CHANGED: "engine:focusChanged",
	AUTO_FOCUS_UPDATED: "engine:autoFocusUpdated",
	ORTHO_HEIGHT_UPDATED: "engine:orthoHeightUpdated",
	AUTO_EXPOSURE_UPDATED: "engine:autoExposureUpdated",
	AF_POINT_PLACED: "engine:afPointPlaced",
	SETTING_CHANGED: "engine:settingChanged",
	ANIMATION_STARTED: "engine:animationStarted",
	ANIMATION_PAUSED: "engine:animationPaused",
	ANIMATION_STOPPED: "engine:animationStopped",
	ANIMATION_FINISHED: "engine:animationFinished",
	TIMELINE_CHANGED: "engine:timelineChanged",
	VIDEO_RENDER_PROGRESS: "engine:videoRenderProgress",
	VIDEO_RENDER_COMPLETE: "engine:videoRenderComplete",
	DISPOSE: "engine:dispose",
	DEVICE_LOST: "engine:deviceLost",
	ISSUE: "engine:issue",
	MODEL_LOADED: "engine:modelLoaded",
	OBJECT3D_LOADED: "engine:object3dLoaded",
	MODEL_ADDED: "engine:modelAdded",
	SCENE_OBJECT_REMOVED: "engine:sceneObjectRemoved",
	SCENE_UNLOADED: "engine:sceneUnloaded",
	SCENE_REBUILD: "engine:sceneRebuild",
	SCENE_SPILLED: "engine:sceneSpilled",
	SCENE_METADATA_APPLIED: "engine:sceneMetadataApplied",
	ENVIRONMENT_LOADED: "engine:environmentLoaded",
	TEXTURES_REPROCESSED: "engine:texturesReprocessed",
	RESOLUTION_CHANGED: "engine:resolutionChanged",
	RESERVED_RENDER_SIZE_CHANGED: "engine:reservedRenderSizeChanged",
	STORAGE_CHANGED: "engine:storageChanged"
}, Jt = Object.freeze({
	[U.RENDER_COMPLETE]: "RenderComplete",
	[U.RENDER_RESET]: "RenderReset",
	[U.CAMERA_SWITCHED]: "CameraSwitched",
	[U.CAMERAS_UPDATED]: "CamerasUpdated",
	[U.FOCUS_CHANGED]: "focusChanged",
	[U.MODEL_LOADED]: "ModelLoaded",
	[U.OBJECT3D_LOADED]: "Object3DLoaded",
	[U.MODEL_ADDED]: "ModelAdded",
	[U.SCENE_OBJECT_REMOVED]: "SceneObjectRemoved",
	[U.SCENE_UNLOADED]: "SceneUnloaded",
	[U.SCENE_REBUILD]: "SceneRebuild",
	[U.SCENE_SPILLED]: "SceneSpilled",
	[U.SCENE_METADATA_APPLIED]: "SceneMetadataApplied",
	[U.ENVIRONMENT_LOADED]: "EnvironmentLoaded",
	[U.TEXTURES_REPROCESSED]: "TexturesReprocessed",
	[U.RESOLUTION_CHANGED]: "resolution_changed",
	[U.RESERVED_RENDER_SIZE_CHANGED]: "reserved_render_size_changed"
}), W = null;
function Yt(e) {
	W = e;
}
var Xt = () => W?.({ type: U.LOADING_RESET }), G = (e) => {
	W?.({
		type: U.LOADING_UPDATE,
		...e
	});
}, Zt = (e) => {
	W?.({
		type: U.STATS_UPDATE,
		...e
	});
}, Qt = 864e5, K = Object.freeze({
	IMMUTABLE: "immutable",
	REVALIDATE: "revalidate",
	NETWORK: "network"
}), q = (e, t) => ({
	loaded: e,
	total: t,
	lengthComputable: t > 0 && e <= t
}), J = (e, t) => e.headers?.get?.(t) ?? null, $t = (e) => e.reason ?? new DOMException("aborted", "AbortError");
function Y(e) {
	try {
		let t = new URL(e, globalThis.location?.href ?? "http://localhost/").pathname;
		return decodeURIComponent(t.split("/").pop()) || "download";
	} catch {
		return "download";
	}
}
async function en(e, { onProgress: t, signal: n }) {
	let r = Number(J(e, "content-length")) || 0, i = J(e, "content-type") ?? "";
	if (!e.body) return new Blob([await e.arrayBuffer()], { type: i });
	let a = e.body.getReader(), o = [], s = 0;
	for (;;) {
		if (n?.aborted) throw a.cancel().catch(() => {}), $t(n);
		let { done: e, value: i } = await a.read();
		if (e) break;
		o.push(i), s += i.length, t?.(q(s, r));
	}
	return new Blob(o, { type: i });
}
var tn = (e, t, n) => new File([e], t, {
	type: n || e.type,
	lastModified: e.lastModified ?? Date.now()
}), nn = () => {}, X = class {
	constructor(e) {
		this._storage = e, this._revalidating = /* @__PURE__ */ new Set();
	}
	get _area() {
		return this._storage?.area(C.DOWNLOADS) ?? null;
	}
	async fetch(e, { key: t = e, name: n = Y(e), policy: r = K.REVALIDATE, maxAgeMs: i = Qt, onProgress: a = null, signal: o = null, fetchOptions: s = {} } = {}) {
		let { readFile: c } = p();
		if (c && /^file:/i.test(e)) {
			let t = await c(new URL(e));
			return a?.(q(t.byteLength, t.byteLength)), {
				file: new File([t], n),
				release: nn,
				fromCache: !1
			};
		}
		let l = this._area;
		if (l && r !== K.NETWORK) {
			let o = await l.open(t);
			if (o) {
				let c = await o.file("data");
				if (c) return r === K.REVALIDATE && Date.now() - (o.extra.checkedAt ?? 0) >= i && this._revalidate(e, t, n, o.extra, s), a?.(q(c.size, c.size)), {
					file: tn(c, n, o.extra.contentType),
					release: () => o.release(),
					fromCache: !0
				};
				o.release();
			}
		}
		return this._download(e, t, n, {
			onProgress: a,
			signal: o,
			fetchOptions: s,
			cache: !!l
		});
	}
	async has(e) {
		return await this._area?.has(e) === !0;
	}
	async _download(e, t, n, { onProgress: r, signal: i, fetchOptions: a, cache: o }) {
		if (i?.aborted) throw $t(i);
		let s = await fetch(e, {
			...a,
			signal: i
		});
		if (!s.ok) throw Error(`HTTP ${s.status} fetching ${e}`);
		let c = Number(J(s, "content-length")) || 0, l = {
			url: e,
			contentType: J(s, "content-type") ?? "",
			lastModified: J(s, "last-modified"),
			contentLength: c || null,
			checkedAt: Date.now()
		}, u = o && s.body ? await this._area.create(t, {
			label: n,
			expectedBytes: c
		}) : null;
		if (!u) return {
			file: tn(await en(s, {
				onProgress: r,
				signal: i
			}), n, l.contentType),
			release: nn,
			fromCache: !1
		};
		try {
			await u.writeStream("data", s.body, {
				signal: i,
				onProgress: (e) => r?.(q(e, c))
			}), await u.commit(l);
		} catch (o) {
			if (await u.abort(), o?.name !== "QuotaExceededError") throw o;
			return this._download(e, t, n, {
				onProgress: r,
				signal: i,
				fetchOptions: a,
				cache: !1
			});
		}
		let d = await this._area.open(t, { wait: !0 }), f = d && await d.file("data");
		if (!f) throw d?.release(), Error(`storage: ${n} vanished right after it was saved`);
		return {
			file: tn(f, n, l.contentType),
			release: () => d.release(),
			fromCache: !1
		};
	}
	async _revalidate(e, t, n, r, i) {
		if (this._revalidating.has(t)) return;
		this._revalidating.add(t);
		let a = !1;
		try {
			let t = new Headers(i?.headers);
			t.set("Range", "bytes=0-0");
			let n = await fetch(e, {
				...i,
				headers: t
			});
			if (n.body?.cancel().catch(() => {}), n.ok) {
				let e = J(n, "last-modified"), t = n.status === 206 ? Number(J(n, "content-range")?.match(/\/(\d+)$/)?.[1]) || null : Number(J(n, "content-length")) || null;
				a = !!(e && r.lastModified && e !== r.lastModified || t && r.contentLength && t !== r.contentLength);
			}
		} catch {}
		try {
			if (a) {
				let { release: r } = await this._download(e, t, n, {
					fetchOptions: i,
					cache: !0
				});
				r();
			} else await this._area.patchMeta(t, { extra: {
				...r,
				checkedAt: Date.now()
			} });
		} catch {} finally {
			this._revalidating.delete(t);
		}
	}
};
function rn(e, t, n) {
	return new X(t).fetch(e, n);
}
function an() {
	return new X(b(w().cacheNamespace));
}
async function on(e, { downloads: t = an(), ...n } = {}) {
	if (!t._storage || !/^https?:/i.test(e)) return {
		url: e,
		release: nn,
		cached: !1
	};
	let { file: r, release: i } = await t.fetch(e, n), a = URL.createObjectURL(r);
	return {
		url: a,
		cached: !0,
		release: () => {
			URL.revokeObjectURL(a), i();
		}
	};
}
// src/loaders/GLTFDiffuseTransmission.js
var sn = "KHR_materials_diffuse_transmission";
function cn(e) {
	let t = (t, n, r, i) => {
		let a = {};
		return e.assignTexture(a, n, r, i).then(() => {
			a[n] && (t[n] = a[n]);
		});
	};
	return {
		name: sn,
		afterRoot(n) {
			let r = e.json.materials ?? [], i = /* @__PURE__ */ new Set(), a = [];
			for (let o of n.scenes ?? []) o.traverse((n) => {
				let o = Array.isArray(n.material) ? n.material : n.material ? [n.material] : [];
				for (let n of o) {
					if (i.has(n)) continue;
					i.add(n);
					let o = e.associations.get(n)?.materials, s = o === void 0 ? null : r[o]?.extensions?.[sn];
					if (!s) continue;
					n.diffuseTransmission = s.diffuseTransmissionFactor ?? 0;
					let [c, l, u] = s.diffuseTransmissionColorFactor ?? [
						1,
						1,
						1
					];
					n.diffuseTransmissionColor = new N().setRGB(c, l, u, fe), s.diffuseTransmissionTexture && a.push(t(n, "diffuseTransmissionMap", s.diffuseTransmissionTexture)), s.diffuseTransmissionColorTexture && a.push(t(n, "diffuseTransmissionColorMap", s.diffuseTransmissionColorTexture, xe));
				}
			});
			return Promise.all(a);
		}
	};
}
// src/loaders/GLTFAnimationPointer.js
var ln = n("gltf"), un = /^\/extensions\/KHR_lights_punctual\/lights\/(\d+)\/(intensity|color|range|spot\/innerConeAngle|spot\/outerConeAngle)$/, dn = /^\/nodes\/(\d+)\/extensions\/KHR_node_visibility\/visible$/, fn = /^\/cameras\/(\d+)\/perspective\/yfov$/, pn = /^\/materials\/(\d+)\/(pbrMetallicRoughness\/baseColorFactor|pbrMetallicRoughness\/metallicFactor|pbrMetallicRoughness\/roughnessFactor|emissiveFactor|extensions\/KHR_materials_emissive_strength\/emissiveStrength)$/, mn = {
	"pbrMetallicRoughness/baseColorFactor": {
		property: "color",
		size: 4
	},
	"pbrMetallicRoughness/metallicFactor": {
		property: "metalness",
		size: 1
	},
	"pbrMetallicRoughness/roughnessFactor": {
		property: "roughness",
		size: 1
	},
	emissiveFactor: {
		property: "emissive",
		size: 3
	},
	"extensions/KHR_materials_emissive_strength/emissiveStrength": {
		property: "emissiveIntensity",
		size: 1
	}
};
function hn(e, t, n) {
	let r = [];
	for (let i of t) i?.traverse((t) => {
		e.associations.get(t)?.nodes === n && r.push(t);
	});
	return r;
}
function gn(e) {
	return {
		name: "KHR_node_visibility",
		afterRoot(t) {
			(e.json.nodes ?? []).forEach((n, r) => {
				if (n.extensions?.KHR_node_visibility?.visible === !1) for (let n of hn(e, t.scenes ?? [t.scene], r)) n.visible = !1;
			});
		}
	};
}
function _n(e) {
	return {
		name: "KHR_animation_pointer",
		async afterRoot(t) {
			let { json: n } = e, r = (e) => e.target?.extensions?.KHR_animation_pointer?.pointer;
			if (!n.animations?.some((e) => e.channels?.some(r))) return;
			let i = vn(e, t.scenes ?? [t.scene]), a = /* @__PURE__ */ new Set();
			for (let o = 0; o < n.animations.length; o++) {
				let s = n.animations[o], c = [];
				for (let t of s.channels ?? []) {
					let n = r(t);
					if (!n) continue;
					let i = dn.exec(n) ?? fn.exec(n) ?? pn.exec(n) ?? un.exec(n), o = i && await xn(e, s.samplers[t.sampler]);
					if (i && !o) {
						ln.warn(`KHR_animation_pointer: ${n} has a cubic spline whose values are not three a key — left out`);
						continue;
					}
					let l = dn.exec(n);
					if (l) {
						c.push({
							node: Number(l[1]),
							keys: o
						});
						continue;
					}
					let u = pn.exec(n);
					if (u) {
						c.push({
							material: Number(u[1]),
							...mn[u[2]],
							keys: o
						});
						continue;
					}
					let d = fn.exec(n);
					if (d) {
						c.push({
							camera: Number(d[1]),
							keys: o
						});
						continue;
					}
					let f = un.exec(n);
					f ? c.push({
						light: Number(f[1]),
						property: f[2],
						keys: o
					}) : a.add(n.replace(/\/\d+\//g, "/n/"));
				}
				let l = t.scenes ?? [t.scene], u = c.flatMap((t) => t.node === void 0 ? t.camera === void 0 ? t.material === void 0 ? Cn(t, c, n, i) : wn(e, l, t) : Tn(e, l, t) : hn(e, l, t.node).map((e) => new k(`${e.name || e.uuid}.visible`, t.keys.times, Array.from(Sn(t.keys), (e) => e !== 0))));
				if (u.length === 0) continue;
				let d = t.animations[o];
				d || (t.animations[o] = d = new D(s.name || `animation_${o}`, -1, [])), d.tracks.push(...u), d.resetDuration();
			}
			a.size && ln.warn(`KHR_animation_pointer: only lights, node visibility, a camera's field of view and a material's colour, metalness, roughness and emission are animated; left out ${[...a].join(", ")}`);
		}
	};
}
function vn(e, t) {
	let { json: n, associations: r } = e, i = /* @__PURE__ */ new Map();
	for (let e of t) e?.traverse((e) => {
		if (!e.isLight) return;
		let t = (n.nodes?.[r.get(e)?.nodes ?? r.get(e.parent)?.nodes])?.extensions?.KHR_lights_punctual?.light;
		t !== void 0 && (i.has(t) || i.set(t, []), i.get(t).push(e));
	});
	return i;
}
var yn = class extends le {
	copySampleValue_(e) {
		let t = this.resultBuffer, n = this.valueSize, r = e * n * 3 + n;
		for (let e = 0; e !== n; e++) t[e] = this.sampleValues[r + e];
		return t;
	}
	interpolate_(e, t, n, r) {
		let i = this.resultBuffer, a = this.sampleValues, o = this.valueSize, s = r - t, c = (n - t) / s, l = c * c, u = l * c, d = -2 * u + 3 * l, f = u - l, p = 1 - d, m = f - l + c, h = e * o * 3, g = h - o * 3;
		for (let e = 0; e !== o; e++) i[e] = p * a[g + o + e] + m * a[g + 2 * o + e] * s + d * a[h + o + e] + f * a[h + e] * s;
		return i;
	}
};
function bn(e) {
	return e.createInterpolant = function(e) {
		return new yn(this.times, this.values, this.getValueSize() / 3, e);
	}, e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = !0, e;
}
async function xn(e, t) {
	let [n, r] = await Promise.all([e.getDependency("accessor", t.input), e.getDependency("accessor", t.output)]), i = t.interpolation === "CUBICSPLINE";
	return i && r.count !== 3 * n.count ? null : {
		times: Float32Array.from(n.array),
		values: Float32Array.from(r.array),
		cubic: i,
		interpolation: t.interpolation === "STEP" ? P : ue
	};
}
var Sn = ({ values: e, cubic: t, times: n }) => t ? e.filter((t, r) => Math.floor(r / (e.length / n.length / 3)) % 3 == 1) : e;
function Cn(e, t, n, r) {
	let i = r.get(e.light) ?? [], a = n.extensions?.KHR_lights_punctual?.lights?.[e.light], { times: o, values: s, interpolation: c, cubic: l } = e.keys, u = (e, t, n, r) => i.map((i) => {
		let a = new e(`${i.name || i.uuid}.${t}`, n, r, c);
		return l ? bn(a) : a;
	});
	switch (e.property) {
		case "intensity": return u(F, "intensity", o, s);
		case "color": return u(te, "color", o, s);
		case "range": return a?.type === "directional" ? [] : u(F, "distance", o, s);
	}
	if (a?.type !== "spot") return [];
	let d = (n) => t.find((t) => t.light === e.light && t.property === `spot/${n}`), f = d("outerConeAngle"), p = d("innerConeAngle"), m = e === f ? u(F, "angle", o, s) : [];
	if (e !== (f && p ? t.indexOf(f) < t.indexOf(p) ? f : p : e)) return m;
	let h = (e, t, n) => e ? En(e.keys, n) : t, g = [f, p].every((e) => !e || e.keys.interpolation === P), _ = [.../* @__PURE__ */ new Set([...f?.keys.times ?? [], ...p?.keys.times ?? []])].sort((e, t) => e - t), v = g ? _ : _.flatMap((e, t) => t === 0 ? [e] : Array.from({ length: 8 }, (n, r) => _[t - 1] + (e - _[t - 1]) * (r + 1) / 8)), y = v.map((e) => {
		let t = h(f, a.spot?.outerConeAngle ?? Math.PI / 4, e), n = h(p, a.spot?.innerConeAngle ?? 0, e);
		return t > 0 ? 1 - n / t : 0;
	}), b = g ? P : ue;
	return [...m, ...i.map((e) => new F(`${e.name || e.uuid}.penumbra`, Float32Array.from(v), y, b))];
}
function wn(e, t, { material: n, property: r, size: i, keys: a }) {
	let { times: o, interpolation: s, cubic: c } = a, l = i === 4 ? a.values.filter((e, t) => t % 4 != 3) : a.values, u = i === 1 ? F : te, d = [], f = !1;
	for (let i of t) i?.traverse((t) => {
		t.isMesh && !Array.isArray(t.material) && e.associations.get(t.material)?.materials === n && (t.material[r] === void 0 ? f = !0 : d.push(t));
	});
	return f && ln.warn(`KHR_animation_pointer: material ${n} has no ${r} (unlit?) — left out there`), d.map((e) => {
		let t = new u(`${e.name || e.uuid}.material.${r}`, o, l, s);
		return c ? bn(t) : t;
	});
}
function Tn(e, t, { camera: n, keys: r }) {
	let { times: i, values: a, interpolation: o, cubic: s } = r, c = a.map((e) => e * 180 / Math.PI);
	return (e.json.nodes ?? []).flatMap((r, i) => r.camera === n ? hn(e, t, i) : []).flatMap((e) => {
		let t = e.isCamera ? e : e.children.find((e) => e.isCamera);
		if (!t?.isPerspectiveCamera) return [];
		let n = new F(`${t.name || t.uuid}.fov`, i, c, o);
		return [s ? bn(n) : n];
	});
}
function En({ times: e, values: t, interpolation: n, cubic: r }, i) {
	if (r) return new yn(e, t, 1, /* @__PURE__ */ new Float32Array(1)).evaluate(i)[0];
	if (i <= e[0]) return t[0];
	let a = e.length - 1;
	if (i >= e[a]) return t[a];
	let o = 0;
	for (; e[o + 1] <= i;) o++;
	if (n === P) return t[o];
	let s = (i - e[o]) / (e[o + 1] - e[o]);
	return t[o] + s * (t[o + 1] - t[o]);
}
// src/loaders/GLTFDecoders.js
var Dn = "KHR_draco_mesh_compression", On = "KHR_texture_basisu", kn = ["EXT_meshopt_compression", "KHR_meshopt_compression"], An = new TextDecoder(), jn = 1179937895, Mn = 1313821514, Nn = 5130562, Pn = Symbol("glb");
function Fn(e) {
	if (!(e instanceof ArrayBuffer) || e.byteLength < 20) return null;
	let t = new DataView(e);
	if (t.getUint32(0, !0) !== jn || t.getUint32(4, !0) !== 2) return null;
	let n = Math.min(t.getUint32(8, !0), e.byteLength), r = null, i = null;
	for (let a = 12; a + 8 <= n;) {
		let o = t.getUint32(a, !0), s = t.getUint32(a + 4, !0), c = a + 8;
		if (c + o > n) return null;
		s === Mn ? r = An.decode(new Uint8Array(e, c, o)) : s === Nn && (i = {
			start: c,
			length: o
		}), a = c + o;
	}
	return r === null ? null : {
		text: r,
		data: e,
		bin: i
	};
}
function In(e) {
	let t = "RAYZEE_glb_views", n = e.json[Pn];
	if (!n) return { name: t };
	delete e.json[Pn];
	let { data: r, bin: i } = n, a = (e, t) => r.slice(i.start + Math.min(e, i.length), i.start + Math.min(e + t, i.length)), o;
	return {
		name: t,
		beforeRoot() {
			e.extensions.KHR_binary_glTF = { get body() {
				return o ??= i ? a(0, i.length) : null;
			} };
		},
		loadBufferView(t) {
			let n = e.json.bufferViews[t];
			return !i || n.buffer !== 0 || e.json.buffers?.[0]?.uri !== void 0 || n.extensions ? null : Promise.resolve(a(n.byteOffset ?? 0, n.byteLength ?? 0));
		}
	};
}
function Ln(e) {
	e.register(In);
	let t = e.parse.bind(e);
	return e.parse = (e, n, r, i) => {
		let a = Fn(e);
		if (!a) return t(e, n, r, i);
		d().then(() => {
			let o = null;
			try {
				o = JSON.parse(a.text);
			} catch {}
			return typeof o != "object" || !o ? t(e, n, r, i) : (o[Pn] = a, d().then(() => t(o, n, r, i)));
		}).catch((e) => i?.(e));
	}, e;
}
function Rn(e) {
	if (typeof e == "string") return e;
	if (!(e instanceof ArrayBuffer)) return JSON.stringify(e?.extensionsUsed ?? []);
	let t = new DataView(e);
	if (!(e.byteLength >= 20 && t.getUint32(0, !0) === 1179937895)) return An.decode(e);
	let n = Math.min(t.getUint32(12, !0), e.byteLength - 20);
	return An.decode(new Uint8Array(e, 20, n));
}
async function zn(e, t, n) {
	let { dracoDecoderPath: r, ktx2TranscoderPath: i } = w(), [a, o, s] = await Promise.all([
		t.includes(Dn) && !e.dracoLoader ? import("three/addons/loaders/DRACOLoader.js") : null,
		t.includes(On) && !e.ktx2Loader ? import("three/addons/loaders/KTX2Loader.js") : null,
		kn.some((e) => t.includes(e)) && !e.meshoptDecoder ? import("three/addons/libs/meshopt_decoder.module.js") : null
	]);
	if (a) {
		let t = new a.DRACOLoader();
		t.setDecoderPath(r), t.setWorkerLimit(Math.min(4, h())), e.setDRACOLoader(t);
	}
	if (o) {
		let t = new o.KTX2Loader();
		t.setTranscoderPath(i), t.setWorkerLimit(Math.min(4, h())), n && (t.detectSupport(n), t.workerConfig = {
			astcSupported: !1,
			etc1Supported: !1,
			etc2Supported: !1,
			dxtSupported: !1,
			bptcSupported: !1,
			pvrtcSupported: !1
		}), e.setKTX2Loader(t);
	}
	s && e.setMeshoptDecoder(s.MeshoptDecoder);
}
function Bn(e, t) {
	let n = /^\s*</.test(Rn(e).slice(0, 256));
	return Error(n ? "The address gave a web page, not a 3D model. The link may be wrong, or the file missing." : "This is not a glTF model: the file could not be read as one.", { cause: t });
}
function Vn(e, t) {
	let n = e.parse.bind(e);
	return e.parse = (r, i, a, o) => {
		zn(e, Rn(r), t).then(() => n(r, i, a, o)).catch((e) => o?.(e instanceof SyntaxError ? Bn(r, e) : e));
	}, e;
}
// src/loaders/SceneMetadata.js
var Hn = [
	"sourceFile",
	"url",
	"file"
];
function Un(e) {
	if (typeof e == "string") try {
		let t = JSON.parse(e);
		return t && typeof t == "object" ? t : null;
	} catch {
		return null;
	}
	return e && typeof e == "object" ? e : null;
}
function Wn(e) {
	let t = typeof e == "string" ? parseFloat(e) : e;
	return Number.isFinite(t) ? t : void 0;
}
function Gn(e) {
	let t = Un(e);
	if (!t) return null;
	let n = (e) => e && (e.environment !== void 0 || e.render !== void 0), r = Un(t.rayzee);
	return n(r) ? r : n(t) ? t : null;
}
function Kn(e) {
	let t = Un(e);
	if (!t) return null;
	let n = Hn.map((e) => t[e]).find((e) => typeof e == "string" && e.trim());
	if (!n) return null;
	let r = Wn(t.rotation), i = Wn(t.intensity), a = { sourceFile: n.trim() };
	return r !== void 0 && (a.rotation = r), i !== void 0 && (a.intensity = Math.max(0, i)), a;
}
var qn = [
	"maxBounces",
	"samples",
	"width",
	"height"
];
function Jn(e) {
	let t = Un(e);
	if (!t) return null;
	let n = {};
	for (let e of qn) {
		let r = Wn(t[e]);
		r !== void 0 && r > 0 && (n[e] = Math.round(r));
	}
	return Object.keys(n).length ? n : null;
}
function Yn(e) {
	let t = Gn(e);
	if (!t) return null;
	let n = Kn(t.environment), r = Jn(t.render);
	return !n && !r ? null : {
		...n ? { environment: n } : {},
		...r ? { render: r } : {}
	};
}
function Xn(e) {
	if (!e) return null;
	let t = [
		e.userData,
		e.asset?.extras,
		e.scene?.userData
	];
	Array.isArray(e.scenes) && t.push(...e.scenes.map((e) => e?.userData));
	for (let e of t) {
		let t = Yn(e);
		if (t) return t;
	}
	return null;
}
function Zn(e, t) {
	let n = e?.render, r = n?.aspect ?? (n?.width && n?.height ? n.width / n.height : t?.userData.aspect);
	return r ? {
		...e,
		render: {
			...n,
			aspect: r
		}
	} : e;
}
var Qn = [
	"integrator",
	"maxBounces",
	"exposure",
	"whiteBalance",
	"sampleClamp",
	"pixelFilter",
	"pixelFilterRadius",
	"pathRegularization",
	"cameraProjection",
	"panoramaLonRange",
	"panoramaLatRange",
	"panoramaLevelHorizon"
];
function $n(e, { width: t, height: n }) {
	if (!e) return null;
	let r = {};
	for (let t of Qn) e[t] !== void 0 && (r[t] = e[t]);
	let i = {
		width: t,
		height: n
	};
	if (e.width > 0 && e.height > 0) i = {
		width: e.width,
		height: e.height
	};
	else if (e.aspect > 0) {
		let r = Math.max(t, n);
		i = e.aspect >= 1 ? {
			width: r,
			height: Math.max(1, Math.round(r / e.aspect))
		} : {
			width: Math.max(1, Math.round(r * e.aspect)),
			height: r
		};
	}
	let a = e.samples > 0 ? e.samples : void 0;
	return !Object.keys(r).length && !a && i.width === t && i.height === n ? null : {
		settings: r,
		...a ? { samples: a } : {},
		...i
	};
}
// src/loaders/ArchiveFormats.js
var er = Object.freeze({
	zip: {
		type: "archive",
		name: "ZIP Archive"
	},
	gz: {
		type: "archive",
		name: "Gzipped TAR Archive"
	},
	tgz: {
		type: "archive",
		name: "Gzipped TAR Archive"
	},
	tar: {
		type: "archive",
		name: "TAR Archive"
	},
	mtlx: {
		type: "model",
		name: "MaterialX"
	}
}), tr = (e) => typeof Blob < "u" && e instanceof Blob, nr = (e) => !!e && typeof e == "object" && !tr(e) && e.files != null, rr = (e) => e.startsWith(".") || e === "__MACOSX";
function ir({ name: e = null, files: t }, { isModel: n = () => !1 } = {}) {
	let r = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t = tr(e) ? e : e.file, n = tr(e) ? e.webkitRelativePath || e.name : e.path, i = String(n ?? "").replace(/\\/g, "/").split("/").filter((e) => e && e !== ".").join("/");
		i && t && !i.split("/").some(rr) && r.set(i, {
			path: i,
			file: t
		});
	}
	let i = [...r.values()].sort((e, t) => e.path < t.path ? -1 : +(e.path > t.path)), a = i[0]?.path.split("/")[0], o = i.length > 0 && i.every((e) => e.path.startsWith(a + "/")) ? a : null;
	return {
		name: e ?? o ?? (i.find((e) => n(e.path)) ?? i[0])?.path.split("/").pop() ?? "Folder",
		files: i,
		flat: o === null && i.every((e) => !e.path.includes("/"))
	};
}
// src/loaders/AssetLoader.js
var Z = n("assets"), ar = 100;
function or(e) {
	if (Array.isArray(e)) e.forEach((e) => {
		e.userData && e.userData.isFallback || (sr(e), e.dispose());
	});
	else {
		if (e.userData && e.userData.isFallback) return;
		sr(e), e.dispose();
	}
}
function sr(e) {
	e && [
		"alphaMap",
		"aoMap",
		"bumpMap",
		"clearcoatMap",
		"clearcoatNormalMap",
		"clearcoatRoughnessMap",
		"displacementMap",
		"emissiveMap",
		"envMap",
		"gradientMap",
		"lightMap",
		"map",
		"metalnessMap",
		"normalMap",
		"roughnessMap",
		"specularMap",
		"sheenColorMap",
		"sheenRoughnessMap",
		"specularIntensityMap",
		"specularColorMap",
		"thicknessMap",
		"transmissionMap",
		"diffuseTransmissionMap",
		"diffuseTransmissionColorMap",
		"diffuseRoughnessMap"
	].forEach((t) => {
		e[t] && (e[t].dispose(), e[t] = null);
	});
}
function cr({ material: e, geometry: t, children: n }) {
	if (e && or(e), t && t.dispose(), n.length > 0) for (let e of n) cr(e);
}
function lr(e, t = []) {
	if (e && !(t.includes(e.name) || e.isScene)) {
		if (e.isMaterial) or(e);
		else {
			for (; e.children.length > 0;) for (let t of e.children) lr(t);
			cr(e), e.removeFromParent(), e.clear();
		}
	}
}
function ur(e) {
	e?.traverse((e) => {
		e.geometry?.userData?.__rayzeeOwned && e.geometry.dispose();
	});
}
var dr = {
	glb: {
		type: "model",
		name: "GLB (GLTF Binary)"
	},
	gltf: {
		type: "model",
		name: "GLTF"
	},
	hdr: {
		type: "environment",
		name: "HDR (High Dynamic Range)"
	},
	png: {
		type: "image",
		name: "PNG"
	},
	jpg: {
		type: "image",
		name: "JPEG"
	},
	jpeg: {
		type: "image",
		name: "JPEG"
	},
	webp: {
		type: "image",
		name: "WebP"
	}
}, fr = /* @__PURE__ */ new Set(["KHR_xmp_json_ld", "KHR_xmp"]), Q = {
	addOn: "rayzee/addons/archives",
	install: "assetLoader.setArchiveImporter()"
}, $ = {
	addOn: "rayzee/addons/formats",
	install: "assetLoader.registerFormat()"
}, pr = {
	zip: Q,
	gz: Q,
	tgz: Q,
	tar: Q,
	mtlx: Q,
	fbx: $,
	obj: $,
	stl: $,
	ply: $,
	dae: $,
	"3mf": $,
	usd: $,
	usda: $,
	usdc: $,
	usdz: $,
	exr: $,
	pfm: $
};
function mr(e) {
	let t = new M();
	for (let n in e.attributes) t.setAttribute(n, e.attributes[n]);
	e.index && t.setIndex(e.index);
	for (let n of e.groups) t.addGroup(n.start, n.count, n.materialIndex);
	return t;
}
function hr(e) {
	let t = f(), n = e.getDependency.bind(e), r = null, i = !0, a = () => i ? (i = !1, null) : (r || (r = t(), r?.then(() => {
		r = null, i = !0;
	})), r), o = (e) => a()?.then(() => o(e)) ?? e, s = (e, t) => a()?.then(() => s(e, t)) ?? n(e, t).then(o);
	return e.getDependency = s, { name: "RAYZEE_sliced_parse" };
}
var gr = {
	name: "RAYZEE_camera_clip",
	afterRoot(e) {
		let { json: t, associations: n } = e.parser;
		for (let r of e.scenes) r.traverse((e) => {
			if (!e.isCamera) return;
			e.near > 0 && (e.userData.clipStart = e.near);
			let r = t.nodes?.[n.get(e)?.nodes ?? n.get(e.parent)?.nodes], { perspective: i, orthographic: a } = t.cameras?.[r?.camera] ?? {}, o = i ? i.aspectRatio : a && a.xmag / a.ymag;
			o > 0 && Number.isFinite(o) && (e.userData.aspect = o);
		});
	}
}, _r = 683;
function vr(e, t, n, r) {
	if (!(r.normalize ?? !0)) return Math.PI;
	let i = r.shape === "ellipse" || r.shape === "disk" ? Math.PI / 4 : 1, a = e.getWorldScale(new I()), o = Math.PI * i * Math.abs(t * a.x * n * a.y);
	return Number.isFinite(o) ? o : Math.PI;
}
var yr = class e extends ae {
	constructor(e, t, n, { issues: r = null, areaLightIntensityScale: a = null } = {}) {
		super(), this.scene = e, this.camera = t, this.controls = n, this.targetModel = null, this.floorPlane = null, this.sceneScale = 1, this.sceneSize = new I(1, 1, 1), this.loaderCache = {}, this.uploadedFileInfo = null, this.animations = [], this.renderer = null, this.sceneMetadata = null, this._loadingManager = new me(), this._loadCancelled = !1, this._urlAbort = null, this.storage = null, this._downloads = null, this._sourceKey = null, this._appended = !1, this.archives = null, this._archiveLoader = null, this._formats = /* @__PURE__ */ new Map(), this._issues = r, this._areaLightIntensityScale = a ?? (() => i.areaLightIntensityScale), this._loadingManager.onError = (e) => {
			this._loadCancelled || this._issues?.record(y.ASSET_UNREACHABLE, `asset "${e}" could not be fetched — anything depending on it renders without it`, { url: e });
		};
	}
	cancelActiveLoad() {
		this._loadCancelled = !0, this._loadingManager.abort(), this._urlAbort?.abort();
	}
	async _viaCache(t, n, r, { cacheKey: i = t, cachePolicy: a } = {}) {
		if (!this.storage || !e._isNetworkUrl(t) || /\.gltf$/i.test(t.split(/[?#]/)[0])) return {
			url: t,
			release: () => {},
			cached: !1
		};
		let o = new AbortController();
		this._urlAbort = o;
		try {
			return await on(t, {
				downloads: this.downloads,
				key: i,
				policy: a,
				name: Y(t),
				signal: o.signal,
				onProgress: this._downloadProgress(n, r)
			});
		} catch (e) {
			throw this._isCancellation(e) ? this._cancellationError() : e;
		} finally {
			this._urlAbort = null;
		}
	}
	get sceneSourceKey() {
		return this._appended ? null : this._sourceKey;
	}
	_keyed(e, t) {
		return t ? `${e}::${t}` : null;
	}
	get downloads() {
		return this._downloads?._storage !== this.storage && (this._downloads = new X(this.storage)), this._downloads;
	}
	_isCancellation(e) {
		return this._loadCancelled || e?.name === "AbortError" || e?.code === "LOAD_CANCELLED";
	}
	_cancellationError() {
		let e = /* @__PURE__ */ Error("Load cancelled");
		return e.code = "LOAD_CANCELLED", e;
	}
	_downloadProgress(e, t) {
		let n = -Infinity;
		return (r) => {
			let i = r?.loaded || 0, a = r?.lengthComputable && r.total || 0, o = performance.now();
			o - n < ar && !(a && i >= a) || (n = o, G({
				isLoading: !0,
				status: e,
				loadedBytes: i,
				totalBytes: a,
				canCancel: !!t,
				progress: a ? Math.min(60, 2 + Math.round(i / a * 58)) : 2
			}));
		};
	}
	_downloadComplete(e = "Processing Data...", t = 62) {
		G({
			status: e,
			progress: t,
			canCancel: !1,
			loadedBytes: null,
			totalBytes: null
		});
	}
	static _isNetworkUrl(e) {
		return typeof e == "string" && /^https?:/i.test(e);
	}
	_adoptExternalObject(e) {
		let t;
		try {
			t = De(e);
		} catch (t) {
			throw Error(`Cannot render "${e.name || e.type}": its userData must be JSON-serializable.`, { cause: t });
		}
		return t.userData.__rayzeeExternal = !0, this.scene?.children.some((t) => t.uuid === e.uuid) || (t.uuid = e.uuid), e.parent && (e.parent.updateWorldMatrix(!0, !1), t.applyMatrix4(e.parent.matrixWorld)), t;
	}
	releaseTargetModel() {
		this.sceneMetadata = null, this._sourceKey = null, this._appended = !1, this.archives?.release(), this.targetModel && (this.removeModelRoot(this.targetModel), this.targetModel = null, this.animations = []);
	}
	setRenderer(e) {
		this.renderer = e;
	}
	setArchiveImporter(e) {
		this.archives = e;
	}
	setArchiveImporterLoader(e, t) {
		this._archiveLoader = {
			load: e,
			formats: t,
			pending: null
		};
	}
	async _archiveImporter() {
		return !this.archives && this._archiveLoader && (this.archives = await (this._archiveLoader.pending ??= this._archiveLoader.load())), this.archives;
	}
	get _archiveFormats() {
		return this.archives?.constructor.FORMATS ?? this._archiveLoader?.formats ?? null;
	}
	registerFormat(...e) {
		for (let t of e) for (let e of t.extensions) this._formats.set(e, t);
		return this;
	}
	getFileFormat(e) {
		let t = e.split(".").pop().toLowerCase();
		return dr[t] || this._formats.get(t) || this._archiveFormats?.[t] || null;
	}
	formatError(e) {
		let t = pr[e.split(".").pop().toLowerCase()];
		return /* @__PURE__ */ Error(t ? `${e}: this format is read by ${t.addOn} — install it with ${t.install}` : `Unsupported file format: ${e}`);
	}
	async readMaterials(e) {
		let t = await this._archiveImporter();
		if (!t) throw this.formatError(e?.name ?? "materials.mtlx");
		return await t.readMaterials(nr(e) ? ir(e) : e);
	}
	async inspectArchive(e) {
		let t = await this._archiveImporter();
		if (!t) throw this.formatError(e.name ?? "archive.zip");
		return await t.inspectArchive(e);
	}
	flushPendingGraph(e) {
		this.archives?.flushPendingGraph(e);
	}
	commitPendingGraph(e) {
		this.archives?.commitPendingGraph(e);
	}
	readFileAsArrayBuffer(e) {
		return e.arrayBuffer();
	}
	readFileAsText(e) {
		return e.text();
	}
	async loadAssetFromFile(e, t = {}) {
		let n = e.name, r = this.getFileFormat(n);
		if (!r) throw this.formatError(n);
		G({
			isLoading: !0,
			status: `Loading ${r.name}...`,
			progress: 2
		});
		try {
			let i;
			switch (r.type) {
				case "model":
					i = await this.loadModelFromFile(e, n);
					break;
				case "environment":
				case "image":
					i = await this.loadEnvironmentFromFile(e, n);
					break;
				case "archive":
					i = await (await this._archiveImporter()).loadArchiveFromFile(e, n, t);
					break;
				default: throw Error(`Unknown asset type: ${r.type}`);
			}
			return i;
		} catch (e) {
			throw e?.code !== "ARCHIVE_NEEDS_ELEMENT" && this.dispatchEvent({
				type: "error",
				message: e.message,
				filename: n
			}), e;
		}
	}
	async loadFolder(e, t = {}) {
		let n = await this._archiveImporter();
		if (!n) throw Error(`${e.name}: folders are read by ${Q.addOn} — install it with ${Q.install}`);
		G({
			isLoading: !0,
			status: `Loading ${e.name}...`,
			progress: 2
		});
		try {
			return await n.loadFolder(e, t);
		} catch (t) {
			throw t?.code === "ARCHIVE_NEEDS_ELEMENT" ? t.file = e : this.dispatchEvent({
				type: "error",
				message: t.message,
				filename: e.name
			}), t;
		}
	}
	async loadAssetFromUrl(t, n = {}) {
		let { filename: r = Y(t), cacheKey: i = t, cachePolicy: a, ...o } = n;
		if (!this.getFileFormat(r)) throw this.formatError(r);
		this._loadCancelled = !1;
		let s = e._isNetworkUrl(t), c = `Downloading ${r}...`, l = new AbortController();
		this._urlAbort = l, G({
			isLoading: !0,
			status: c,
			progress: 2,
			canCancel: s,
			loadedBytes: 0,
			totalBytes: 0
		});
		let u;
		try {
			u = await this.downloads.fetch(t, {
				key: i,
				name: r,
				policy: a,
				signal: l.signal,
				onProgress: this._downloadProgress(c, s)
			});
		} catch (e) {
			throw this._isCancellation(e) ? this._cancellationError() : e;
		} finally {
			this._urlAbort = null;
		}
		this._downloadComplete();
		try {
			return await this.loadAssetFromFile(u.file, {
				...o,
				transient: !0
			});
		} catch (e) {
			throw e?.code === "ARCHIVE_NEEDS_ELEMENT" && (e.file = u.file), e;
		} finally {
			u.release();
		}
	}
	async loadModelFromFile(e, t) {
		let n = this.storage ? this._keyed("file", x(await S(e))) : null, r = /\.(usd|usda|usdc|mtlx)$/i.test(t) ? await this._archiveImporter() : null, i = r ? await r.loadUSDScene({ [t]: e }, t) : await this._loadModelFileByExtension(e, t);
		return this._sourceKey = n, i;
	}
	async _loadModelFileByExtension(e, t) {
		let n = t.split(".").pop().toLowerCase();
		if (n === "glb" || n === "gltf") return await this.loadGLBFromArrayBuffer(await this.readFileAsArrayBuffer(e), t);
		let r = this._formats.get(n);
		if (r?.type !== "model") throw this.formatError(t);
		return await this._loadModelWithFormat(r, e, t);
	}
	async loadModelSequence(e, t, n) {
		try {
			G({
				isLoading: !0,
				status: `Reading the first of ${t.length} frames...`,
				progress: 5
			});
			let { model: r } = await e.parseSequence(t, {
				filename: n,
				fps: 24
			});
			return this.releaseTargetModel(), this.targetModel = r, G({
				isLoading: !0,
				status: "Processing Data...",
				progress: 10
			}), await this.onModelLoad(this.targetModel), this.dispatchEvent({
				type: "load",
				model: r,
				filename: n
			}), r;
		} catch (t) {
			throw Z.error(`Error loading the ${e.label} sequence:`, t), this.dispatchEvent({
				type: "error",
				message: t.message,
				filename: n
			}), t;
		}
	}
	async _loadModelWithFormat(e, t, n) {
		try {
			G({
				isLoading: !0,
				status: `Processing ${e.label} Data...`,
				progress: 5
			}), await new Promise((e) => setTimeout(e, 0));
			let { model: r, result: i = r } = await e.parse(t, {
				filename: n,
				cache: this.loaderCache
			});
			return this.releaseTargetModel(), this.targetModel = r, G({
				isLoading: !0,
				status: "Processing Data...",
				progress: 10
			}), await this.onModelLoad(this.targetModel), this.dispatchEvent({
				type: "load",
				model: r,
				filename: n
			}), i;
		} catch (t) {
			throw Z.error(`Error loading ${e.label}:`, t), this.dispatchEvent({
				type: "error",
				message: t.message,
				filename: n
			}), t;
		}
	}
	async loadEnvironmentFromFile(e, t) {
		let n = URL.createObjectURL(e);
		this.uploadedFileInfo = {
			name: t,
			type: e.type,
			size: e.size
		};
		try {
			let r = await this.loadEnvironment(n);
			return yt(r, x(await S(e))), this.dispatchEvent({
				type: "load",
				texture: r,
				filename: t
			}), r;
		} finally {
			URL.revokeObjectURL(n);
		}
	}
	async loadEnvironment(t) {
		this._loadCancelled = !1;
		try {
			this.dispatchEvent({
				type: "beforeEnvironmentLoad",
				url: t
			});
			let n;
			if (t.startsWith("blob:")) n = await this.loadEnvironmentFromBlob(t);
			else {
				let e = t.split(/[?#]/)[0].split(".").pop().toLowerCase();
				n = await this.loadEnvironmentByExtension(t, e);
			}
			n.generateMipmaps = !0;
			let r = n.userData.convertedFrom;
			return e._isNetworkUrl(t) && yt(n, r ? `${t}|${r}` : t), this.applyEnvironmentToScene(n), this.dispatchEvent({
				type: "load",
				texture: n,
				url: t,
				filename: t.split(/[?#]/)[0].split("/").pop()
			}), n;
		} catch (e) {
			throw this._isCancellation(e) ? this._cancellationError() : (Z.error("Error loading environment:", e), this.dispatchEvent({
				type: "error",
				message: e.message,
				filename: t
			}), e);
		}
	}
	async loadEnvironmentFromBlob(e) {
		let t = await (await fetch(e)).blob(), n = this.determineEnvironmentExtension(t, e), r = URL.createObjectURL(t);
		try {
			return await this.loadEnvironmentByExtension(r, n);
		} finally {
			URL.revokeObjectURL(r);
		}
	}
	determineEnvironmentExtension(e, t) {
		let n;
		if (e.type === "image/x-exr" || e.type.includes("exr")) n = "exr";
		else if (e.type === "image/vnd.radiance" || e.type.includes("hdr")) n = "hdr";
		else {
			let e = t.split("/").pop();
			if (e) {
				let t = e.match(/\.([^.]+)$/);
				t && (n = t[1].toLowerCase());
			}
		}
		return !n && this.uploadedFileInfo && (n = this.uploadedFileInfo.name.split(".").pop().toLowerCase()), n;
	}
	async loadEnvironmentByExtension(t, n, { loader: r = null, quiet: i = !1, convertColor: a = !0 } = {}) {
		let o = this._formats.get(n);
		if (!r && o?.type === "environment" && (r = this.loaderCache[n] ??= await o.createLoader(this._loadingManager)), !r && n === "hdr" && (r = this.hdrLoader()), !r && pr[n]) throw this.formatError(`environment.${n}`);
		let s = e._isNetworkUrl(t), c = "Downloading Environment...", l = await this._viaCache(t, c, s), u = l.cached || i ? void 0 : this._downloadProgress(c, s), d;
		try {
			r ? d = await r.loadAsync(l.url, u) : p().decodeImage ? (d = await m(l.url, `image/${n === "jpg" ? "jpeg" : n}`), d.colorSpace = xe) : (this.loaderCache.texture || (this.loaderCache.texture = new Se(this._loadingManager)), d = await this.loaderCache.texture.loadAsync(l.url, u), d.colorSpace = xe);
		} finally {
			l.release();
		}
		i || this._downloadComplete("Processing Environment...", 62), this.maxEnvironmentWidth && Sr(d, this.maxEnvironmentWidth);
		let f = a && E(d.userData?.chromaticities);
		return f && await xr(d, f) && (d.userData.convertedFrom = d.userData.chromaticities.map((e) => +e.toFixed(5)).join(" ")), d.mapping = ie, d.minFilter = de, d.magFilter = de, d;
	}
	hdrLoader() {
		return this.loaderCache.hdr ??= new br(this._loadingManager).setDataType(oe);
	}
	applyEnvironmentToScene(e) {
		this.scene.background = e, this.scene.environment = e;
	}
	async createGLTFLoader() {
		let e = Ln(Vn(new we(this._loadingManager), this.renderer)), t = (e, t) => this._reportImageFailure(e, t);
		return p().decodeImage ? e.register((e) => g(e, t)) : typeof createImageBitmap == "function" ? e.register((e) => _(e, t)) : l() || e.register((e) => v(e, t)), e.register((e) => cn(e)), e.register((e) => _n(e)), e.register((e) => gn(e)), e.register(() => gr), e.register(hr), e;
	}
	_reportImageFailure(e, t) {
		try {
			this._issues?.record(y.TEXTURE_BUILD_FAILED, `image ${e} could not be decoded (${t?.message ?? t}) — the surfaces using it render untextured`, {
				image: e,
				cause: String(t?.message ?? t)
			});
		} catch (e) {
			this._deferredError ??= e;
		}
	}
	_reportGLTFExtensions(e, t) {
		let { json: n, extensions: r = {}, plugins: i = {} } = e.parser ?? {}, a = (n?.extensionsUsed ?? []).filter((e) => !r[e] && !i[e] && !fr.has(e));
		if (!a.length) return;
		let o = `${a.length} glTF extension(s) not read in "${t}": ${a.join(", ")}`;
		Z.warn(o), this._issues?.warn(y.ASSET_PARAMETERS_IGNORED, o, {
			entry: t,
			unused: Object.fromEntries(a.map((e) => [e, 1])),
			approximated: {}
		});
	}
	_throwDeferred() {
		let e = this._deferredError;
		if (this._deferredError = null, e) throw e;
	}
	_disposeGLTFLoader(e) {
		e && (e.dracoLoader?.dispose(), e.ktx2Loader?.dispose());
	}
	async loadExampleModels(e, t) {
		if (!t || !t[e]) throw Error(`No model file at index ${e}`);
		let n = `${t[e].url}`;
		return await this.loadModel(n);
	}
	async loadModel(t, n = {}) {
		this._loadCancelled = !1;
		let r = await this.createGLTFLoader(), i = e._isNetworkUrl(t), a = null;
		try {
			G({
				isLoading: !0,
				status: "Downloading Model...",
				progress: 2,
				canCancel: i,
				loadedBytes: 0,
				totalBytes: 0
			}), a = await this._viaCache(t, "Downloading Model...", i, n), a.cached && r.setResourcePath(pe.extractUrlBase(t));
			let e = await u(() => r.loadAsync(a.url, a.cached ? void 0 : this._downloadProgress("Downloading Model...", i)));
			return this._downloadComplete(), this._throwDeferred(), this.releaseTargetModel(), this._sourceKey = i ? this._keyed("url", n.cacheKey ?? t) : null, this.targetModel = e.scene, this.animations = e.animations || [], this.sceneMetadata = Xn(e), await this.onModelLoad(this.targetModel), this.dispatchEvent({
				type: "load",
				model: e.scene,
				filename: t.split("/").pop()
			}), e;
		} catch (e) {
			throw this._isCancellation(e) ? this._cancellationError() : (Z.error("Error loading model:", e), this.dispatchEvent({
				type: "error",
				message: e.message,
				filename: t
			}), e);
		} finally {
			a?.release(), this._disposeGLTFLoader(r);
		}
	}
	_processAndParent(e) {
		this.processModelObjects(e), this.scene.add(e), e.updateMatrixWorld(!0);
	}
	async appendModel(t, n = {}) {
		this._loadCancelled = !1;
		let r = await this.createGLTFLoader(), i = e._isNetworkUrl(t), a = null;
		try {
			G({
				isLoading: !0,
				status: "Downloading Model...",
				progress: 2,
				canCancel: i,
				loadedBytes: 0,
				totalBytes: 0
			}), a = await this._viaCache(t, "Downloading Model...", i, n), a.cached && r.setResourcePath(pe.extractUrlBase(t));
			let e = await u(() => r.loadAsync(a.url, a.cached ? void 0 : this._downloadProgress("Downloading Model...", i)));
			return this._downloadComplete(), this._throwDeferred(), this._appended = !0, this._processAndParent(e.scene), {
				root: e.scene,
				animations: e.animations || []
			};
		} catch (e) {
			throw this._isCancellation(e) ? this._cancellationError() : e;
		} finally {
			a?.release(), this._disposeGLTFLoader(r);
		}
	}
	appendObject3D(e, t = "object3d") {
		this._appended = !0;
		let n = this._adoptExternalObject(e);
		return n.name = e.name || t, this._processAndParent(n), { root: n };
	}
	removeModelRoot(e) {
		e && (e.userData.__rayzeeExternal ? (ur(e), e.parent?.remove(e)) : lr(e));
	}
	async loadGLBFromArrayBuffer(e, t = "model.glb") {
		let n = await this.createGLTFLoader();
		try {
			G({
				isLoading: !0,
				status: "Processing GLB Data...",
				progress: 5
			}), await new Promise((e) => setTimeout(e, 0));
			let r = await u(() => n.parseAsync(e, ""));
			return this._throwDeferred(), this._reportGLTFExtensions(r, t), this.releaseTargetModel(), this.targetModel = r.scene, this.animations = r.animations || [], this.sceneMetadata = Xn(r), G({
				isLoading: !0,
				status: "Processing Data...",
				progress: 10
			}), await this.onModelLoad(this.targetModel), this.dispatchEvent({
				type: "load",
				model: r.scene,
				filename: t
			}), r;
		} catch (e) {
			throw Z.error("Error loading GLB:", e), this.dispatchEvent({
				type: "error",
				message: e.message,
				filename: t
			}), e;
		} finally {
			this._disposeGLTFLoader(n);
		}
	}
	async loadObject3D(e, t = "object3d") {
		this.releaseTargetModel();
		let n = this._adoptExternalObject(e);
		return n.name = e.name || t, this.targetModel = n, this.animations = n.animations ?? [], G({
			isLoading: !0,
			status: "Processing Data...",
			progress: 10
		}), await this.onModelLoad(this.targetModel), this.dispatchEvent({
			type: "load",
			model: n,
			filename: t
		}), n;
	}
	async onModelLoad(e) {
		let t = new Kt("onModelLoad");
		t.start("Camera extraction");
		let n = this.extractCamerasFromModel(e);
		t.end("Camera extraction"), this.sceneMetadata = Zn(this.sceneMetadata, n[0]), t.start("Camera setup"), We(e);
		let r = T(new A().setFromObject(e), e), i = r.getCenter(new I()), a = r.getSize(new I()), o = Math.max(a.x, a.y, a.z);
		if (this.camera.near = o / 100, this.camera.far = o * 100, this.camera.updateProjectionMatrix(), this.controls) {
			let e = this.camera.fov * (Math.PI / 180), t = Math.abs(o / Math.sin(e / 2) / 2), n = this.camera.position.distanceTo(this.controls.target);
			this.controls.maxDistance = Math.max(t * 10, n * 1.1), this.controls.saveState();
		}
		if (t.end("Camera setup"), this.floorPlane) {
			let e = r.min.y;
			this.floorPlane.position.y = e, this.floorPlane.rotation.x = -Math.PI / 2, this.floorPlane.scale.setScalar(o * 5);
		}
		t.start("Process model objects"), this.processModelObjects(e), t.end("Process model objects"), t.start("Scene add"), this.scene.add(e), t.end("Scene add");
		let s = o;
		return this.sceneSize.copy(a), t.start("setupPathTracing"), await this.setupPathTracing(e, s), t.end("setupPathTracing"), t.print(), this.dispatchEvent({
			type: "modelProcessed",
			model: e,
			cameras: n,
			sceneData: {
				center: i,
				size: a,
				maxDim: o,
				sceneScale: s
			}
		}), this.dispatchEvent({ type: "SceneRebuild" }), {
			center: i,
			size: a,
			maxDim: o,
			sceneScale: s
		};
	}
	extractCamerasFromModel(e) {
		let t = [];
		return e.updateWorldMatrix(!0, !0), e.traverse((e) => {
			if (e.isCamera) {
				let n = e.clone();
				n.userData.__rayzeeSourceUuid = e.uuid, e.getWorldPosition(n.position), e.getWorldQuaternion(n.quaternion), e.getWorldScale(n.scale), n.scale.set(Math.sign(n.scale.x) || 1, Math.sign(n.scale.y) || 1, Math.sign(n.scale.z) || 1), n.name && n.name !== "" || (n.name = `Model Camera ${t.length + 1}`), n.isPerspectiveCamera && (n.aspect = this.camera.aspect, n.updateProjectionMatrix()), t.push(n);
			}
		}), t;
	}
	processModelObjects(e) {
		let t = [], n = [];
		e.traverse((e) => {
			let r = e.userData;
			e.isRectAreaLight && !r.__radianceConverted && (r.__intensityScale = vr(e, e.width, e.height, r), e.intensity *= r.__intensityScale, r.__radianceConverted = !0), (e.isPointLight || e.isSpotLight) && !r.__candelaConverted && (r.__intensityScale = 4 * Math.PI / _r, e.intensity *= r.__intensityScale, r.__candelaConverted = !0), e.isDirectionalLight && !r.__luxConverted && (r.__intensityScale = 1 / _r, e.intensity *= r.__intensityScale, r.__luxConverted = !0);
			let i = e.name.startsWith("RectAreaLightPlaceholder");
			if (i && !(r.name && r.type === "RectAreaLight") && !e.parent?.name?.startsWith("RectAreaLightPlaceholder") && n.push(e.name), i && r.name && r.type === "RectAreaLight") {
				let t = r.normalize ?? !0, n = r.shape ?? "rectangle", i = r.intensity * vr(e, r.width, r.height, r), a = new be(new N(...r.color), i * this._areaLightIntensityScale(), r.width, r.height);
				a.userData.normalize = t, a.userData.spread = Number.isFinite(r.spread) ? r.spread : Math.PI, a.userData.shape = n, a.userData.__radianceConverted = !0, a.name = r.name, e.add(a);
			}
			e.isMesh && Array.isArray(e.material) && t.push(e);
		}), n.length && this._issues?.record(y.LIGHT_PLACEHOLDER_SKIPPED, `${n.length} area-light placeholder(s) lack userData.name or userData.type 'RectAreaLight' — no light was made for them`, {
			count: n.length,
			names: n.slice(0, 10)
		});
		let r = e.userData.__rayzeeExternal === !0;
		for (let e of t) {
			if (!e.parent) continue;
			Z.debug("Found multi-material mesh:", e.name), r && (e.geometry = mr(e.geometry));
			let t = Ee(e);
			for (let e of t.children) e.geometry.userData.__rayzeeOwned = !0;
			e.parent.add(t), e.parent.remove(e);
		}
	}
	async setupPathTracing(e, t) {
		this.sceneScale = t;
	}
	createFloorPlane() {
		this.floorPlane = new _e(new ee(), new ve({
			transparent: !1,
			color: 3158064,
			roughness: 1,
			metalness: 0,
			opacity: 0,
			transmission: 0
		})), this.floorPlane.name = "Ground", this.floorPlane.visible = !1, this.scene.add(this.floorPlane);
	}
	setFloorPlane(e) {
		this.floorPlane = e;
	}
	getSceneScale() {
		return this.sceneScale;
	}
	getSceneSize() {
		return this.sceneSize.clone();
	}
	getTargetModel() {
		return this.targetModel;
	}
	getSupportedFormats(e = null) {
		let t = {
			...dr,
			...this._archiveFormats
		};
		for (let [e, { type: n, name: r }] of this._formats) t[e] = {
			type: n,
			name: r
		};
		if (e) {
			let n = {};
			for (let [r, i] of Object.entries(t)) i.type === e && (n[r] = i);
			return n;
		}
		return t;
	}
	dispose() {
		for (let e in this.loaderCache) {
			let t = this.loaderCache[e];
			t && typeof t.dispose == "function" && t.dispose();
		}
		this.loaderCache = {}, this._listeners = void 0, this._loadingManager.onError = void 0, this._issues = null, this._urlAbort?.abort(), this._urlAbort = null, this.storage = null, this._downloads = null, this.archives?.release(), this.archives = null, this._archiveLoader = null, this.releaseTargetModel();
	}
	removeAllEventListeners() {
		this._listeners = void 0;
	}
}, br = class extends Te {
	_applyTexData(e, t) {
		super._applyTexData(e, t);
		let n = /^PRIMARIES\s*=\s*(.+)$/m.exec(t.header ?? "")?.[1].trim().split(/\s+/).map(Number);
		n?.length === 8 && n.every(Number.isFinite) && (e.userData.chromaticities = n);
	}
};
async function xr(e, t) {
	let { data: n } = e.image ?? {}, r = e.type === ce;
	if (e.format !== ye || !n || !r && e.type !== oe) return !1;
	let i = r ? (e) => ne.fromHalfFloat(n[e]) : (e) => n[e], a = r ? (e, t) => n[e] = ne.toHalfFloat(t) : (e, t) => n[e] = t, o = f();
	for (let e = 0; e < n.length; e += 4) {
		e & 262143 || await o();
		let n = Math.max(0, i(e)), r = Math.max(0, i(e + 1)), s = Math.max(0, i(e + 2));
		for (let i = 0; i < 3; i++) a(e + i, Math.max(0, t[i * 3] * n + t[i * 3 + 1] * r + t[i * 3 + 2] * s));
	}
	return e.needsUpdate = !0, !0;
}
function Sr(e, t) {
	let { data: n, width: r, height: i } = e.image ?? {};
	if (!(n instanceof Float32Array) || r <= t || n.length !== r * i * 4) return;
	let a = Math.ceil(r / t), o = Math.ceil(r / a), s = Math.ceil(i / a);
	for (let e = 0; e < s; e++) {
		let t = Math.min(i, (e + 1) * a);
		for (let i = 0; i < o; i++) {
			let s = Math.min(r, (i + 1) * a), c = 0, l = 0, u = 0, d = 0, f = 0;
			for (let o = e * a; o < t; o++) for (let e = i * a; e < s; e++) {
				let t = (o * r + e) * 4;
				c += n[t], l += n[t + 1], u += n[t + 2], d += n[t + 3], f++;
			}
			let p = (e * o + i) * 4;
			n[p] = c / f, n[p + 1] = l / f, n[p + 2] = u / f, n[p + 3] = d / f;
		}
	}
	let c = o * s * 16, l = n.byteOffset === 0 && n.byteLength === n.buffer.byteLength && n.buffer.transfer, u;
	try {
		u = l ? new Float32Array(n.buffer.transfer(c)) : n.slice(0, o * s * 4);
	} catch (e) {
		if (!(e instanceof RangeError)) throw e;
		u = n.subarray(0, o * s * 4), Z.warn(`environment ${r}×${i} narrowed in place: no room for a ${o}×${s} copy (${e.message})`);
	}
	e.image = {
		data: u,
		width: o,
		height: s
	}, e.needsUpdate = !0, Z.info(`environment ${r}×${i} shrunk to ${o}×${s} (memory spill)`);
}
// src/materials/Scattering.js
function Cr(e, t) {
	let n = -1.44 / (t * t) + .71 / t + .668 + .0636 * t, r = (1 + n) / (1 - n), i = Math.sqrt(3 * (1 - e));
	return e / 2 * (1 + Math.exp(-4 / 3 * r * i)) * Math.exp(-i);
}
function wr(e, t) {
	let n = Math.min(Math.max(e, 0), Cr(1, t)), r = 0, i = 1;
	for (let e = 0; e < 48; e++) {
		let e = (r + i) / 2;
		Cr(e, t) < n ? r = e : i = e;
	}
	return (r + i) / 2;
}
function Tr(e, t, n = 1.33) {
	let r = e.map((e) => wr(e, n));
	return {
		subsurfaceColor: r,
		subsurfaceRadius: t.map((e, t) => e * Math.sqrt(3 * (1 - r[t])))
	};
}
export { He as $, Mt as A, Ut as B, Yt as C, Kt as D, qt as E, Ft as F, V as G, Tt as H, Rt as I, tt as J, We as K, Ht as L, Nt as M, Lt as N, Pt as O, It as P, mt as Q, zt as R, Xt as S, Zt as T, yt as U, wt as V, _t as W, ht as X, H as Y, $e as Z, rn as _, xr as a, Ae as at, U as b, er as c, Xn as d, Ie as et, Yn as f, on as g, X as h, yr as i, ke as it, Bt as j, Gt as k, nr as l, K as m, Cr as n, L as nt, lr as o, Me as ot, $n as p, et as q, Tr as r, Oe as rt, Sr as s, wr as t, Ne as tt, ir as u, Y as v, G as w, Jt as x, an as y, Wt as z };
