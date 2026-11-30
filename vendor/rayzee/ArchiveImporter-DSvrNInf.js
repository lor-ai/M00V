import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { n as t, t as n } from "./ZipReader-CrkJYXYp.js";
import { f as r, i, n as a, o, r as s, s as c } from "./FileIdentity-D-FeYGbx.js";
import { n as l, r as u, t as d } from "./EngineIssues-GvEu43Md.js";
import { E as f, K as p, U as m, X as h, a as g, c as _, d as v, n as y, t as b, w as x } from "./Scattering-Bd3CHwRV.js";
import { m as S, n as C, r as w, u as T } from "./Volumes-CDpbMeq_.js";
import { D as E, F as D, M as O, N as ee, O as k, b as te, c as ne, g as re, i as ie, j as ae, k as oe, s as se, t as ce, v as le } from "./PlatformImageLoader-rkpT7EMc.js";
import { r as ue } from "./Logger-X3x1K1yl.js";
import { n as de } from "./FrameSequence-Cc6_-uUf.js";
import { AnimationClip as fe, BooleanKeyframeTrack as pe, Box3 as me, BoxGeometry as he, BufferAttribute as A, BufferGeometry as j, CapsuleGeometry as ge, ClampToEdgeWrapping as _e, Color as M, ConeGeometry as ve, CylinderGeometry as ye, DataTexture as be, DataUtils as xe, DirectionalLight as Se, DoubleSide as N, EquirectangularReflectionMapping as Ce, Euler as we, Float32BufferAttribute as P, FloatType as Te, FrontSide as Ee, Group as De, InstancedBufferAttribute as Oe, InstancedMesh as ke, LatheGeometry as Ae, LinearFilter as je, LoadingManager as Me, MaterialLoader as Ne, Matrix4 as F, Mesh as Pe, MeshPhysicalMaterial as I, MirroredRepeatWrapping as Fe, NoColorSpace as Ie, NumberKeyframeTrack as Le, Object3D as Re, OrthographicCamera as ze, PerspectiveCamera as Be, PlaneGeometry as Ve, PointLight as He, Quaternion as Ue, QuaternionKeyframeTrack as We, RGBAFormat as Ge, RectAreaLight as Ke, RepeatWrapping as qe, SRGBColorSpace as Je, SphereGeometry as Ye, SpotLight as Xe, Texture as Ze, Uint32BufferAttribute as Qe, UnsignedByteType as $e, Vector2 as et, Vector3 as L, VectorKeyframeTrack as tt } from "three";
import { HDRLoader as nt } from "three/addons/loaders/HDRLoader.js";
import { Gunzip as rt, gunzipSync as it, strFromU8 as at, unzlibSync as ot } from "three/addons/libs/fflate.module.js";
// src/addons/archives/ArchiveReader.js
var R = 512, st = 4 << 20, ct = 15e8, lt = new TextDecoder();
function ut(e) {
	return e.length >= 2 && e[0] === 31 && e[1] === 139;
}
function dt(e) {
	return e.length >= 4 && e[0] === 80 && e[1] === 75 && (e[2] === 3 || e[2] === 5 || e[2] === 7);
}
function ft(e) {
	return e.length >= 263 && String.fromCharCode(...e.subarray(257, 262)) === "ustar";
}
function pt(e) {
	return ut(e) ? "gzip" : dt(e) ? "zip" : ft(e) ? "tar" : null;
}
function mt(e, t, n) {
	let r = t, i = t + n;
	for (; r < i && e[r] !== 0;) r++;
	return lt.decode(e.subarray(t, r));
}
function ht(e, t, n) {
	if (e[t] & 128) {
		let r = e[t] & 127;
		for (let i = t + 1; i < t + n; i++) r = r * 256 + e[i];
		return r;
	}
	let r = mt(e, t, n).trim();
	if (!r) return 0;
	let i = parseInt(r, 8);
	return Number.isFinite(i) ? i : 0;
}
function gt(e) {
	let t = [];
	for (let n of e.replace(/\\/g, "/").split("/")) n !== "" && n !== "." && (n === ".." ? t.pop() : t.push(n));
	return t.join("/");
}
function _t(e) {
	let t = [];
	for (let n = 0; n < e.length;) {
		let r = e.indexOf(32, n), i = r > n ? Number(lt.decode(e.subarray(n, r))) : 0;
		if (!(i > r - n) || n + i > e.length) break;
		let a = lt.decode(e.subarray(r + 1, n + i - 1)), o = a.indexOf("=");
		o > 0 && t.push([a.slice(0, o), a.slice(o + 1)]), n += i;
	}
	return t;
}
function vt(e) {
	let t = {}, n = [];
	for (let [r, i] of _t(e)) r === "path" ? t.name ??= i : r === "GNU.sparse.name" ? t.name = i : r === "size" ? t.size = Number(i) : r === "GNU.sparse.size" ? t.sparse = [] : r === "GNU.sparse.map" ? n.push(...i.split(",")) : r === "GNU.sparse.offset" || r === "GNU.sparse.numbytes" ? n.push(i) : r === "GNU.sparse.major" && (t.mapInBody = i === "1"), (r === "GNU.sparse.size" || r === "GNU.sparse.realsize") && (t.realsize = Number(i));
	if (t.sparse) for (let e = 0; e + 1 < n.length; e += 2) t.sparse.push([Number(n[e]), Number(n[e + 1])]);
	return t;
}
var yt = (e, t) => e === "L" ? { name: mt(t, 0, t.length) } : vt(t), bt = (e) => e + (R - e % R) % R, xt = (e) => e === "L" || e === "x" || e === "X";
function St(e) {
	let t = String.fromCharCode(e[156] || 48), n = t === "S" ? "" : mt(e, 345, 155), r = mt(e, 0, 100);
	return {
		type: t,
		size: ht(e, 124, 12),
		name: n ? `${n}/${r}` : r
	};
}
function Ct(e, t, n, r) {
	for (let i = 0; i < n; i++, t += 24) {
		let n = ht(e, t + 12, 12);
		n && r.push([ht(e, t, 12), n]);
	}
}
function wt(e, t) {
	let n = St(e);
	if (xt(n.type)) return n;
	let r = {
		...n,
		name: t?.name ?? n.name,
		size: t?.size ?? n.size
	};
	return r.type === "S" ? (r.sparse = [], Ct(e, 386, 4, r.sparse), r.extended = e[482] !== 0, r.realsize = ht(e, 483, 12)) : (t?.sparse || t?.mapInBody) && (r.sparse = t.sparse ?? null, r.mapInBody = !r.sparse, r.realsize = t.realsize), r;
}
function Tt(e, t) {
	Ct(t, 0, 21, e.sparse), e.extended = t[504] !== 0;
}
function Et(e, t) {
	let n = lt.decode(t).split("\n"), r = n.length > 1 ? Number(n[0]) : 0, i = Number.isInteger(r) && r >= 0, a = i && n.length >= 2 + 2 * r;
	return i && !a && t.length < bt(e.size) ? !1 : (a && (e.sparse = Array.from({ length: r }, (e, t) => [Number(n[1 + 2 * t]), Number(n[2 + 2 * t])])), e.size = Math.max(0, e.size - t.length), !0);
}
function Dt(e, t) {
	return e === "5" || e === "g" || e === "K" || t.endsWith("/") || e !== "0" && e !== " " && e !== "7" && e !== "S" ? null : gt(t) || null;
}
function Ot(e) {
	let t = Dt(e.type, e.name);
	if (!t || e.sparse === null) return null;
	if (!e.sparse) return {
		path: t,
		size: e.size
	};
	let n = 0, r = 0;
	for (let [t, i] of e.sparse) {
		if (!(t >= n && i >= 0)) return null;
		n = t + i, r += i;
	}
	return n <= e.realsize && r <= e.size ? {
		path: t,
		size: e.realsize,
		sparse: e.sparse
	} : null;
}
function kt(e, { size: t, sparse: n }) {
	let r = new Uint8Array(t), i = 0;
	for (let [t, a] of n) r.set(e.subarray(i, i + a), t), i += a;
	return r;
}
function At(e, { offset: t, size: n, sparse: r }) {
	let i = [], a = t, o = 0;
	for (let [t, n] of r) t > o && i.push(new Uint8Array(t - o)), i.push(e.slice(a, a + n)), a += n, o = t + n;
	return n > o && i.push(new Uint8Array(n - o)), new Blob(i);
}
function jt(e) {
	for (let t = 0; t < R; t++) if (e[t] !== 0) return !1;
	return !0;
}
var Mt = class {
	constructor({ filter: e = null, retain: t = null, byteBudget: n = ct, onEntry: r = null, sink: i = null } = {}) {
		this.filter = e, this.sink = i, this._sunk = 0, this.retain = t, this.byteBudget = n, this.onEntry = r, this.entries = Object.create(null), this.listing = [], this.retainedBytes = 0, this.truncated = !1, this.finished = !1, this._header = new Uint8Array(R), this._headerLen = 0, this._state = "header", this._remaining = 0, this._size = 0, this._copied = 0, this._dst = null, this._special = null, this._pending = null, this._member = null, this._mapBytes = null, this._nextBlock = this._readHeader, this._abs = 0;
	}
	push(e) {
		let t = this._abs;
		this._abs += e.length;
		let n = 0;
		for (; n < e.length && !this.finished;) if (this._state === "header") {
			let r = Math.min(R - this._headerLen, e.length - n);
			this._header.set(e.subarray(n, n + r), this._headerLen), this._headerLen += r, n += r, this._headerLen === R && (this._headerLen = 0, this._bodyStart = t + n, this._nextBlock());
		} else {
			let t = Math.min(this._remaining, e.length - n);
			if (this.sink && this._indexed && this._sinkLeft > 0) {
				let r = Math.min(t, this._sinkLeft);
				this.sink(e.subarray(n, n + r)), this._sinkLeft -= r;
			}
			if (this._dst && this._copied < this._size) {
				let r = Math.min(t, this._size - this._copied);
				this._dst.set(e.subarray(n, n + r), this._copied), this._copied += r;
			}
			this._remaining -= t, n += t, this._remaining === 0 && this._endBody();
		}
	}
	end() {
		this.finished = !0;
	}
	result() {
		return {
			entries: this.entries,
			listing: this.listing,
			retainedBytes: this.retainedBytes,
			truncated: this.truncated
		};
	}
	_readHeader() {
		let e = this._header;
		if (jt(e)) {
			this.finished = !0;
			return;
		}
		let t = wt(e, this._pending);
		xt(t.type) ? (this._startBody(t.size), this._special = t.type, this._dst = new Uint8Array(t.size)) : (this._pending = null, this._member = t, t.extended ? this._nextBlock = this._readSparseBlock : t.mapInBody && t.size > 0 ? (this._mapBytes = /* @__PURE__ */ new Uint8Array(), this._nextBlock = this._readMapBlock) : this._beginMember());
	}
	_readSparseBlock() {
		Tt(this._member, this._header), this._member.extended || this._beginMember();
	}
	_readMapBlock() {
		let e = new Uint8Array(this._mapBytes.length + R);
		e.set(this._mapBytes), e.set(this._header, this._mapBytes.length), this._mapBytes = e, Et(this._member, e) && this._beginMember();
	}
	_startBody(e) {
		this._nextBlock = this._readHeader, this._size = e, this._copied = 0, this._remaining = bt(e), this._dst = null, this._special = null, this._indexed = !1, this._state = this._remaining > 0 ? "body" : "header";
	}
	_beginMember() {
		let e = this._member;
		this._mapBytes = null, this._startBody(e.size);
		let t = Ot(e);
		if (!t) return;
		let { path: n, size: r } = t;
		this.listing.push(t), this._indexed = !this.filter || this.filter(n, r), this.sink && this._indexed && (this._sinkStart = this._sunk, this._sinkLeft = e.size, this._sunk += e.size), this._indexed && (!this.retain || this.retain(n, r)) && (this.retainedBytes + r > this.byteBudget ? this.truncated = !0 : (this._dst = new Uint8Array(e.size), this.retainedBytes += r)), this._remaining === 0 && this._endBody();
	}
	_endBody() {
		if (this._state = "header", this._special) {
			this._pending = {
				...this._pending,
				...yt(this._special, this._dst)
			}, this._dst = null;
			return;
		}
		let e = this.listing[this.listing.length - 1];
		if (this._indexed && e && (e.offset = this.sink ? this._sinkStart : this._bodyStart, this._indexed = !1), this._dst) {
			let t = e.sparse ? kt(this._dst, e) : this._dst;
			this.entries[e.path] = t, this.onEntry?.(e.path, t), this._dst = null;
		}
	}
};
async function Nt(e, t) {
	if (typeof DecompressionStream < "u" && typeof e?.stream == "function") {
		let n = e.stream().pipeThrough(new DecompressionStream("gzip")).getReader();
		for (;;) {
			let { done: e, value: r } = await n.read();
			if (e) break;
			t(r);
		}
		return;
	}
	let n = null, r = new rt((e, r) => {
		e instanceof Error ? n = e : e && e.length && t(e);
	});
	await Pt(e, (e, t) => {
		if (r.push(e, t), n) throw n;
	});
}
async function Pt(e, t) {
	if (e instanceof Uint8Array) {
		for (let n = 0; n < e.length; n += st) {
			let r = Math.min(n + st, e.length);
			t(e.subarray(n, r), r === e.length);
		}
		e.length === 0 && t(e, !0);
		return;
	}
	let n = e.size;
	for (let r = 0; r < n; r += st) {
		let i = Math.min(r + st, n);
		t(new Uint8Array(await e.slice(r, i).arrayBuffer()), i === n);
	}
	n === 0 && t(/* @__PURE__ */ new Uint8Array(), !0);
}
async function Ft(e, t = {}) {
	let { onProgress: n, ...r } = t, i = new Mt(r), a = 0, o = 0;
	return await Nt(e, (e) => {
		i.push(e), a += e.length, n && a >= o && (o = a + (64 << 20), n({
			entries: i.listing.length,
			bytes: a
		}));
	}), i.end(), i.result();
}
var It = 1 << 20;
async function Lt(e, { onProgress: t = null } = {}) {
	let n = e.size, r = [], i = null, a = 0, o = null, s = 0, c = 0, l = async (t, r) => {
		if (i && t >= a && t + r <= a + i.length) return i.subarray(t - a, t - a + r);
		let o = Math.min(n, t + Math.max(r, It));
		return i = new Uint8Array(await e.slice(t, o).arrayBuffer()), a = t, i.subarray(0, r);
	};
	for (; s + R <= n;) {
		let e = await l(s, R);
		if (jt(e)) break;
		let i = wt(e, o), a = s + R;
		if (xt(i.type)) {
			let e = await l(a, i.size);
			o = {
				...o,
				...yt(i.type, e)
			}, s = a + bt(i.size);
		} else {
			for (o = null; i.extended && a + R <= n; a += R) Tt(i, await l(a, R));
			if (s = a + bt(i.size), i.mapInBody && i.size > 0) {
				let e = R;
				for (; !Et(i, await l(a, e)) && a + e < n;) e += R;
				a += e;
			}
			let e = Ot(i);
			e && r.push({
				...e,
				offset: a
			});
		}
		t && s >= c && (c = s + (256 << 20), t({
			entries: r.length,
			bytes: s
		}));
	}
	return r;
}
function Rt({ filter: e = null, sink: t = null } = {}) {
	let n = new Mt({
		retain: () => !1,
		filter: e,
		sink: t
	});
	return {
		push: (e) => n.push(e),
		finish: () => (n.end(), n.listing.filter((e) => e.offset !== void 0))
	};
}
async function zt(e, t = {}) {
	let { index: n = null, headersOnly: r = !1, onProgress: i = null, ...a } = t, o, s, c, l, u = null;
	if (n || r) {
		u = n?.listing ?? await Lt(e, { onProgress: i });
		let { filter: t } = a;
		s = u.map((e) => !t || t(e.path, e.size) ? { ...e } : {
			path: e.path,
			size: e.size
		}), o = Object.create(null), c = 0, l = !1;
	} else {
		let t = new Mt({ ...a });
		await Pt(e, (e) => t.push(e)), t.end(), {entries: o, listing: s, retainedBytes: c, truncated: l} = t.result();
	}
	let d = /* @__PURE__ */ new Map();
	for (let e of s) e.offset !== void 0 && d.set(e.path, e);
	let f = (t, n = t.size) => t.sparse ? At(e, t).slice(0, n) : e.slice(t.offset, t.offset + n);
	return {
		entries: o,
		listing: s,
		read: async (e) => {
			if (o[e]) return o[e];
			let t = d.get(e);
			return t ? new Uint8Array(await f(t).arrayBuffer()) : null;
		},
		readHead: async (e, t) => {
			if (o[e]) return o[e].subarray(0, t);
			let n = d.get(e);
			return n ? new Uint8Array(await f(n, Math.min(n.size, t)).arrayBuffer()) : null;
		},
		slice: async (e) => {
			if (o[e]) return new Blob([o[e]]);
			let t = d.get(e);
			return t ? f(t) : null;
		},
		retainedBytes: c,
		truncated: l,
		indexed: d.size,
		index: u ? {
			v: 1,
			listing: u
		} : null
	};
}
function Bt(e, { filter: t = null } = {}) {
	let n = /* @__PURE__ */ new Map(), r = e.files.map(({ path: e, file: r }) => t && !t(e, r.size) ? {
		path: e,
		size: r.size
	} : (n.set(e, r), {
		path: e,
		size: r.size,
		offset: 0
	}));
	return {
		entries: Object.create(null),
		listing: r,
		read: async (e) => {
			let t = n.get(e);
			return t ? new Uint8Array(await t.arrayBuffer()) : null;
		},
		readHead: async (e, t) => {
			let r = n.get(e);
			return r ? new Uint8Array(await r.slice(0, t).arrayBuffer()) : null;
		},
		slice: async (e) => n.get(e) ?? null,
		retainedBytes: 0,
		truncated: !1,
		indexed: n.size
	};
}
var Vt = (e) => /\.pbrt$/i.test(e ?? "");
function Ht(e) {
	let t = (Array.isArray(e) ? e : [e]).filter((e) => e && !Vt(e)).map(gt);
	if (t.length === 0) return () => !0;
	let n = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t = e.lastIndexOf("/"), r = t < 0 ? "" : e.slice(0, t + 1);
		n.has(r) || n.set(r, /* @__PURE__ */ new Set()), n.get(r).add(e.slice(t + 1));
	}
	return (e) => {
		for (let [t, r] of n) {
			if (!e.startsWith(t)) continue;
			let n = e.slice(t.length), i = n.indexOf("/");
			if (i < 0) continue;
			let a = n.slice(0, i);
			if (!r.has(a) && a !== "textures") return !1;
		}
		return !0;
	};
}
function Ut(e) {
	let t = e.filter((e) => e.path.toLowerCase().endsWith(".pbrt")).sort((e, t) => e.path.split("/").length - t.path.split("/").length || e.path.length - t.path.length || (e.path < t.path ? -1 : 1));
	if (!t.length) return {
		root: null,
		elements: []
	};
	let n = t[0].path, r = n.lastIndexOf("/"), i = r < 0 ? "" : n.slice(0, r), a = i ? i + "/" : "", o = /* @__PURE__ */ new Map();
	for (let t of e) {
		if (!t.path.startsWith(a)) continue;
		let e = t.path.slice(a.length), n = e.indexOf("/");
		if (n < 0) continue;
		let r = e.slice(0, n), i = o.get(r);
		i || o.set(r, i = {
			name: r,
			prefix: a + r,
			files: 0,
			bytes: 0,
			scenes: 0
		}), i.files++, i.bytes += t.size, t.path.toLowerCase().endsWith(".pbrt") && i.scenes++;
	}
	return {
		root: i,
		elements: [...o.values()].filter((e) => e.scenes > 0).sort((e, t) => e.bytes - t.bytes)
	};
}
// src/addons/archives/ArchiveCache.js
var Wt = 1, Gt = 3;
async function Kt(e, t) {
	return `${e}:${i(await a(t))}`;
}
async function qt(e, { storage: t, label: n = e.name, onProgress: r = null, filter: i = null, part: a = null }) {
	if (!t || typeof DecompressionStream > "u") return null;
	let o = t.area(c.ARCHIVES), s = await Kt("gunzip", e), u = s, d = await o.open(s);
	!d && i && (d = await o.open(u = `${s}|${a}`));
	let f = !!d;
	if (!d) {
		let s = await o.create(u, i ? { label: `${n} (${a})` } : {
			label: n,
			expectedBytes: e.size * Gt
		});
		if (!s) return null;
		let f = null, p = Rt(i ? {
			filter: i,
			sink: (e) => f.enqueue(e)
		} : {}), m = new TransformStream({
			start(e) {
				f = e;
			},
			transform(e, t) {
				p.push(e), i || t.enqueue(e);
			}
		});
		try {
			let t = e.stream().pipeThrough(new DecompressionStream("gzip")).pipeThrough(m), n = await s.writeStream("data.tar", t, { onProgress: r });
			await s.writeJSON("index.json", {
				v: Wt,
				listing: p.finish()
			}), await s.commit({
				compressedBytes: e.size,
				tarBytes: n
			});
		} catch (e) {
			if (await s.abort(), e?.name !== "QuotaExceededError") throw e;
			return t._issue(l.STORAGE_QUOTA_EXCEEDED, `ran out of room unpacking ${n}; reading it in memory instead`, { area: c.ARCHIVES }), null;
		}
		if (d = await o.open(u, { wait: !0 }), !d) return null;
	}
	let p = await d.file("data.tar"), m = await d.json("index.json");
	return !p || m?.v !== Wt ? (d.release(), null) : {
		file: p,
		index: m,
		release: () => d.release(),
		cached: f
	};
}
async function Jt(e, t) {
	if (!t) return null;
	let n = await t.area(c.ARCHIVES).open(await Kt("tarindex", e));
	if (!n) return null;
	try {
		let e = await n.json("index.json");
		return e?.v === Wt ? e : null;
	} finally {
		n.release();
	}
}
async function Yt(e, t, n) {
	if (!t || !n) return !1;
	let r = await t.area(c.ARCHIVES).create(await Kt("tarindex", e), { label: `${e.name} (index)` });
	if (!r) return !1;
	try {
		return await r.writeJSON("index.json", n), await r.commit(), !0;
	} catch {
		return await r.abort(), !1;
	}
}
var Xt = ["diffuseTransmissionMap", "diffuseTransmissionColorMap"], Zt = [
	"diffuseTransmission",
	"diffuseRoughness",
	"bumpDistance",
	"relativeIOR",
	"emissiveSide",
	"subsurface",
	"subsurfaceRadius",
	"subsurfaceRadiusScale",
	"subsurfaceAnisotropy"
], Qt = "__rayzeeArchivePath", $t = "__rayzeeArchiveLoader", en = 64, tn = 32 << 20, nn = 64 << 20, rn = {
	Float32Array,
	Float64Array,
	Int8Array,
	Int16Array,
	Int32Array,
	Uint8Array,
	Uint16Array,
	Uint32Array,
	Uint8ClampedArray
}, an = [
	"name",
	"mapping",
	"channel",
	"wrapS",
	"wrapT",
	"magFilter",
	"minFilter",
	"anisotropy",
	"format",
	"type",
	"flipY",
	"generateMipmaps",
	"premultiplyAlpha",
	"unpackAlignment",
	"colorSpace"
], on = [
	"intensity",
	"distance",
	"decay",
	"angle",
	"penumbra",
	"width",
	"height"
], sn = [
	"name",
	"visible",
	"castShadow",
	"receiveShadow",
	"frustumCulled",
	"renderOrder",
	"matrixAutoUpdate"
], cn = class extends Error {
	constructor(e) {
		super(e), this.name = "SceneGraphUnsupported";
	}
};
function ln(e) {
	return e.isInstancedMesh ? "InstancedMesh" : e.isSkinnedMesh || e.isBatchedMesh ? null : e.isMesh ? "Mesh" : e.isPerspectiveCamera ? "PerspectiveCamera" : e.isOrthographicCamera ? "OrthographicCamera" : e.isDirectionalLight ? "DirectionalLight" : e.isPointLight ? "PointLight" : e.isSpotLight ? "SpotLight" : e.isRectAreaLight ? "RectAreaLight" : e.isLight || e.isPoints || e.isLine || e.isSprite || e.isLOD ? null : e.isGroup ? "Group" : e.constructor === Re ? "Object3D" : null;
}
function un(e, t) {
	try {
		let t = JSON.parse(JSON.stringify(e ?? {}));
		return delete t[Qt], delete t[$t], t;
	} catch {
		throw new cn(`${t}: userData is not plain JSON`);
	}
}
var dn = class {
	constructor() {
		this.sections = [], this.length = 0, this.added = /* @__PURE__ */ new Map();
	}
	add(e) {
		let t = this.added.get(e);
		if (t) return t;
		let n = Math.ceil(this.length / en) * en;
		this.sections.push({
			offset: n,
			array: e
		}), this.length = n + e.byteLength;
		let r = {
			offset: n,
			byteLength: e.byteLength,
			type: e.constructor.name,
			length: e.length
		};
		return this.added.set(e, r), r;
	}
};
function fn(e, t, n) {
	if (e.isInterleavedBufferAttribute || !ArrayBuffer.isView(e.array)) throw new cn(`${n}: interleaved or non-typed attribute`);
	return {
		section: t.add(e.array),
		itemSize: e.itemSize,
		normalized: e.normalized === !0,
		name: e.name ?? ""
	};
}
function pn(e, t) {
	let n = `geometry ${e.name || e.uuid}`;
	if (Object.keys(e.morphAttributes ?? {}).length) throw new cn(`${n}: morph targets`);
	let r = {};
	for (let [i, a] of Object.entries(e.attributes)) r[i] = fn(a, t, n);
	return {
		uuid: e.uuid,
		name: e.name,
		attributes: r,
		index: e.index ? fn(e.index, t, n) : null,
		groups: e.groups.map((e) => ({ ...e })),
		drawRange: { ...e.drawRange },
		userData: un(e.userData, n)
	};
}
function mn(e, t) {
	let n = {
		uuid: e.uuid,
		userData: un(e.userData, `texture ${e.uuid}`)
	};
	for (let t of an) n[t] = e[t];
	for (let t of [
		"repeat",
		"offset",
		"center"
	]) n[t] = e[t].toArray();
	n.rotation = e.rotation, e.matrixAutoUpdate || (n.matrix = e.matrix.toArray());
	let r = e.userData?.[Qt];
	if (r) n.path = r, n.loader = e.userData.__rayzeeArchiveLoader ?? "image";
	else if (e.isDataTexture && ArrayBuffer.isView(e.image?.data)) n.data = {
		section: t.add(e.image.data),
		width: e.image.width,
		height: e.image.height
	};
	else throw new cn(`texture ${e.name || e.uuid}: no archive path and no pixel data to keep`);
	return n;
}
function hn(e, t) {
	let n = e.toJSON(t);
	n.exactColors = {};
	for (let [t, r] of Object.entries(e)) r?.isColor && (n.exactColors[t] = [
		r.r,
		r.g,
		r.b
	]);
	e.ior !== void 0 && (n.exactIor = e.ior);
	for (let t of Zt) e[t] !== void 0 && (n[t] = Array.isArray(e[t]) ? [...e[t]] : e[t]);
	for (let t of Xt) e[t]?.isTexture && ((n.engineTextures ??= {})[t] = e[t].uuid);
	return n;
}
function gn(e, t) {
	for (let n of Object.values(e)) n?.isTexture && t.set(n.uuid, n);
}
function _n(e, { environment: t = null, animations: n = [], stats: r = {} } = {}) {
	let i = new dn(), a = [], o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), u = (e, t) => {
		let n = ln(e);
		if (!n) throw new cn(`${e.type} "${e.name}" cannot be cached`);
		let r = {
			type: n,
			uuid: e.uuid,
			parent: t,
			userData: un(e.userData, `${n} "${e.name}"`)
		};
		for (let t of sn) r[t] = e[t];
		if (r.position = e.position.toArray(), r.quaternion = e.quaternion.toArray(), r.scale = e.scale.toArray(), r.layers = e.layers.mask, e.matrixAutoUpdate || (r.matrix = e.matrix.toArray()), e.isMesh) {
			s.set(e.geometry.uuid, e.geometry);
			let t = Array.isArray(e.material) ? e.material : [e.material];
			for (let e of t) c.set(e.uuid, e), gn(e, l);
			r.geometry = e.geometry.uuid, r.material = Array.isArray(e.material) ? t.map((e) => e.uuid) : e.material.uuid;
		}
		if (e.isInstancedMesh) {
			r.count = e.count;
			let t = o.get(e.instanceMatrix);
			t || o.set(e.instanceMatrix, t = i.add(e.instanceMatrix.array)), r.instanceMatrix = t, r.instanceColor = e.instanceColor ? i.add(e.instanceColor.array) : null;
		}
		if (e.isCamera) for (let t of [
			"fov",
			"aspect",
			"near",
			"far",
			"zoom",
			"focus",
			"filmGauge",
			"filmOffset",
			"left",
			"right",
			"top",
			"bottom"
		]) e[t] !== void 0 && (r[t] = e[t]);
		if (e.isLight) {
			r.color = e.color.toArray();
			for (let t of on) e[t] !== void 0 && (r[t] = e[t]);
			e.target && (r.target = e.target.uuid);
		}
		let d = a.push(r) - 1;
		for (let t of e.children) u(t, d);
	};
	u(e, -1), t && l.set(t.uuid, t);
	let d = {
		textures: {},
		images: {}
	};
	for (let e of l.keys()) d.textures[e] = { uuid: e };
	return {
		manifest: {
			v: 3,
			nodes: a,
			geometries: [...s.values()].map((e) => pn(e, i)),
			textures: [...l.values()].map((e) => mn(e, i)),
			materials: [...c.values()].map((e) => hn(e, d)),
			animations: n.map((e) => fe.toJSON(e)),
			environment: t ? t.uuid : null,
			stats: r
		},
		sections: i.sections,
		byteLength: i.length
	};
}
async function vn(e, { manifest: t, sections: n }, { release: r = !1, signal: i = null } = {}) {
	for (let t of n) {
		let { offset: n, array: a } = t, o = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
		for (let t = 0; t < o.length; t += tn) i?.throwIfAborted(), await e.write("data.bin", o.subarray(t, Math.min(o.length, t + tn)), { at: n + t });
		r && (t.array = null);
	}
	n.length === 0 && await e.write("data.bin", /* @__PURE__ */ new Uint8Array()), i?.throwIfAborted(), await e.writeJSON("graph.json", t);
}
function yn(e) {
	let t = rn[e];
	if (!t) throw Error(`scene graph: unknown array type ${e}`);
	return t;
}
async function bn(e, t) {
	let n = /* @__PURE__ */ new Map(), r = [...t].sort((e, t) => e.offset - t.offset), i = null, a = 0;
	for (let t of r) {
		let { offset: r, byteLength: o, type: s } = t, c = yn(s), l = r + o;
		o > nn ? n.set(r, new c(await e.slice(r, l).arrayBuffer())) : ((!i || r < a || l > a + i.byteLength) && (a = r, i = await e.slice(r, Math.min(e.size, r + nn)).arrayBuffer()), n.set(r, new c(i.slice(r - a, l - a))));
	}
	return n;
}
function xn(e) {
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e.nodes) r.instanceMatrix && !n.has(r.instanceMatrix.offset) && (n.add(r.instanceMatrix.offset), t.push(r.instanceMatrix)), r.instanceColor && t.push(r.instanceColor);
	for (let n of e.geometries) {
		for (let e of Object.values(n.attributes)) t.push(e.section);
		n.index && t.push(n.index.section);
	}
	for (let n of e.textures) n.data && t.push(n.data.section);
	return t;
}
function Sn(e, t) {
	let n = new A(e.get(t.section.offset), t.itemSize, t.normalized);
	return n.name = t.name, n;
}
function Cn(e, t) {
	for (let n of an) t[n] !== void 0 && (e[n] = t[n]);
	e.repeat.fromArray(t.repeat), e.offset.fromArray(t.offset), e.center.fromArray(t.center), e.rotation = t.rotation, t.matrix && (e.matrixAutoUpdate = !1, e.matrix.fromArray(t.matrix)), e.uuid = t.uuid, Object.assign(e.userData, t.userData), e.needsUpdate = !0;
}
async function wn(e, t, { loadTexture: n }) {
	if (e?.v !== 3) throw Error("scene graph: unknown format");
	let r = await bn(t, xn(e)), i = (e) => r.get(e.offset), a = /* @__PURE__ */ new Map(), o = {}, s = /* @__PURE__ */ new Map();
	for (let t of e.textures) {
		let e;
		if (t.path) {
			let r = `${t.loader}|${t.path}`, i = s.get(r);
			if (i) e = i.clone(), e.userData = {};
			else {
				if (e = await n(t.path, t.loader), !e) throw Error(`scene graph: "${t.path}" is missing from the archive`);
				s.set(r, e);
			}
			e.userData[Qt] = t.path, e.userData[$t] = t.loader;
		} else {
			let n = `data|${t.data.section.offset}`, r = s.get(n);
			r ? (e = r.clone(), e.userData = {}) : (e = new be(i(t.data.section), t.data.width, t.data.height), s.set(n, e));
		}
		Cn(e, t), o[t.uuid] = e;
	}
	let c = new Ne().setTextures(o), l = {};
	for (let t of e.materials) {
		let e = c.parse(t);
		for (let [n, r] of Object.entries(t.exactColors ?? {})) e[n]?.isColor || (e[n] = new M()), e[n].setRGB(r[0], r[1], r[2]);
		t.exactIor !== void 0 && (e.ior = t.exactIor);
		for (let n of Zt) t[n] !== void 0 && (e[n] = t[n]);
		for (let [n, r] of Object.entries(t.engineTextures ?? {})) o[r] && (e[n] = o[r]);
		l[t.uuid] = e;
	}
	let u = {};
	for (let t of e.geometries) {
		let e = new j();
		e.uuid = t.uuid, e.name = t.name;
		for (let [n, i] of Object.entries(t.attributes)) e.setAttribute(n, Sn(r, i));
		t.index && e.setIndex(Sn(r, t.index));
		for (let n of t.groups) e.addGroup(n.start, n.count, n.materialIndex);
		e.setDrawRange(t.drawRange.start, t.drawRange.count), e.userData = t.userData, u[t.uuid] = e;
	}
	let d = [];
	for (let t of e.nodes) {
		let e = Array.isArray(t.material) ? t.material.map((e) => l[e]) : l[t.material], n;
		switch (t.type) {
			case "InstancedMesh": {
				n = new ke(u[t.geometry], e, 1);
				let r = a.get(t.instanceMatrix.offset);
				r || a.set(t.instanceMatrix.offset, r = new Oe(i(t.instanceMatrix), 16)), n.instanceMatrix = r, n.count = t.count, t.instanceColor && (n.instanceColor = new Oe(i(t.instanceColor), 3));
				break;
			}
			case "Mesh":
				n = new Pe(u[t.geometry], e);
				break;
			case "PerspectiveCamera":
				n = new Be();
				break;
			case "OrthographicCamera":
				n = new ze();
				break;
			case "Group":
				n = new De();
				break;
			case "DirectionalLight":
				n = new Se();
				break;
			case "PointLight":
				n = new He();
				break;
			case "SpotLight":
				n = new Xe();
				break;
			case "RectAreaLight":
				n = new Ke();
				break;
			default: n = new Re();
		}
		n.uuid = t.uuid;
		for (let e of sn) n[e] = t[e];
		if (n.position.fromArray(t.position), n.quaternion.fromArray(t.quaternion), n.scale.fromArray(t.scale), n.layers.mask = t.layers, n.userData = t.userData, t.matrix && n.matrix.fromArray(t.matrix), n.isCamera) {
			for (let e of [
				"fov",
				"aspect",
				"near",
				"far",
				"zoom",
				"focus",
				"filmGauge",
				"filmOffset",
				"left",
				"right",
				"top",
				"bottom"
			]) t[e] !== void 0 && (n[e] = t[e]);
			n.updateProjectionMatrix();
		}
		if (n.isLight) {
			n.color.fromArray(t.color);
			for (let e of on) t[e] !== void 0 && (n[e] = t[e]);
		}
		d.push(n), t.parent >= 0 && d[t.parent].add(n);
	}
	let f = new Map(d.map((e) => [e.uuid, e]));
	return e.nodes.forEach((e, t) => {
		e.target && f.has(e.target) && (d[t].target = f.get(e.target));
	}), {
		root: d[0],
		environment: e.environment ? o[e.environment] : null,
		animations: e.animations.map((e) => fe.parse(e)),
		stats: e.stats
	};
}
// src/addons/archives/pbrt/ArrayMemory.js
var Tn = (e) => e.byteOffset === 0 && e.byteLength === e.buffer.byteLength && typeof e.buffer.transfer == "function" && !(typeof SharedArrayBuffer < "u" && e.buffer instanceof SharedArrayBuffer);
function En(e) {
	e && Tn(e) && e.buffer.transfer(0);
}
function Dn(e, t) {
	let n = e.constructor;
	if (Tn(e)) return new n(e.buffer.transfer(t * n.BYTES_PER_ELEMENT));
	let r = new n(t);
	return r.set(t < e.length ? e.subarray(0, t) : e), r;
}
// src/addons/archives/pbrt/PBRTTokenizer.js
var z = {
	STRING: "string",
	NUMBER: "number",
	WORD: "word",
	LBRACKET: "[",
	RBRACKET: "]"
}, On = 9, kn = 10, An = 12, jn = 13, Mn = 32, Nn = 34, Pn = 35, Fn = 43, In = 45, Ln = 46, Rn = 48, zn = 57, Bn = 91, Vn = 93, Hn = 69, Un = 101, Wn = (e) => e === Mn || e === On || e === kn || e === jn || e === An, Gn = (e) => e >= Rn && e <= zn, Kn = 15, qn = 22, Jn = (() => {
	let e = /* @__PURE__ */ new Float64Array(23);
	for (let t = 0; t < e.length; t++) e[t] = 10 ** t;
	return e;
})(), Yn = new TextDecoder();
function Xn(e, t, n) {
	if (n - t === 0) return "";
	let r = !0;
	for (let i = t; i < n; i++) if (e[i] > 127) {
		r = !1;
		break;
	}
	if (!r) return Yn.decode(e.subarray(t, n));
	let i = "";
	for (let r = t; r < n; r++) i += String.fromCharCode(e[r]);
	return i;
}
var Zn = class {
	constructor(e) {
		this.bytes = typeof e == "string" ? new TextEncoder().encode(e) : e, this.i = 0, this.n = this.bytes.length, this._ahead = null;
	}
	peek() {
		return this._ahead === null && (this._ahead = this._scan()), this._ahead;
	}
	next() {
		let e = this.peek();
		return this._ahead = null, e;
	}
	_scan() {
		let e = this.bytes, t = this.i, n = this.n;
		for (;;) {
			for (; t < n && Wn(e[t]);) t++;
			if (t < n && e[t] === Pn) for (; t < n && e[t] !== kn;) t++;
			else break;
		}
		if (t >= n) return this.i = t, null;
		let r = e[t];
		if (r === Bn) return this.i = t + 1, { type: z.LBRACKET };
		if (r === Vn) return this.i = t + 1, { type: z.RBRACKET };
		if (r === Nn) {
			let r = ++t;
			for (; t < n && e[t] !== Nn;) t++;
			if (t >= n) throw Error("PBRT tokenizer: unterminated string literal");
			return this.i = t + 1, {
				type: z.STRING,
				value: Xn(e, r, t)
			};
		}
		if (Gn(r) || r === Ln && Gn(e[t + 1]) || (r === In || r === Fn) && (Gn(e[t + 1]) || e[t + 1] === Ln && Gn(e[t + 2]))) return this._scanNumber(t);
		let i = t;
		for (; t < n;) {
			let n = e[t];
			if (Wn(n) || n === Nn || n === Bn || n === Vn || n === Pn) break;
			t++;
		}
		return this.i = t, {
			type: z.WORD,
			value: Xn(e, i, t)
		};
	}
	_scanNumber(e) {
		let t = this.bytes, n = this.n, r = e, i = !1;
		t[r] === In ? (i = !0, r++) : t[r] === Fn && r++;
		let a = 0, o = 0, s = 0;
		for (; r < n && Gn(t[r]);) a = a * 10 + (t[r] - Rn), o++, r++;
		if (r < n && t[r] === Ln) for (r++; r < n && Gn(t[r]);) a = a * 10 + (t[r] - Rn), o++, s++, r++;
		let c = 0;
		if (r < n && (t[r] === Un || t[r] === Hn)) {
			let e = r + 1, i = !1;
			if (e < n && (t[e] === In || t[e] === Fn) && (i = t[e] === In, e++), e < n && Gn(t[e])) {
				let a = 0;
				for (; e < n && Gn(t[e]);) a = a * 10 + (t[e] - Rn), e++;
				c = i ? -a : a, r = e;
			}
		}
		if (this.i = r, o === 0) throw Error(`PBRT tokenizer: invalid number "${Xn(t, e, r)}"`);
		let l = c - s;
		if (!(o <= Kn && l >= -22 && l <= qn)) {
			let n = Number(Xn(t, e, r));
			if (Number.isNaN(n)) throw Error(`PBRT tokenizer: invalid number "${Xn(t, e, r)}"`);
			return {
				type: z.NUMBER,
				value: n
			};
		}
		let u = l === 0 ? a : l > 0 ? a * Jn[l] : a / Jn[-l];
		return i && (u = -u), {
			type: z.NUMBER,
			value: u
		};
	}
};
// src/addons/archives/pbrt/PBRTMath.js
function Qn() {
	return [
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
	];
}
function $n(e) {
	return e[0] * (e[5] * e[10] - e[6] * e[9]) - e[4] * (e[1] * e[10] - e[2] * e[9]) + e[8] * (e[1] * e[6] - e[2] * e[5]);
}
function er(e, t, n, r) {
	for (let i = 0; i < 4; i++) {
		let a = r[i * 4], o = r[i * 4 + 1], s = r[i * 4 + 2], c = r[i * 4 + 3];
		for (let r = 0; r < 4; r++) e[i * 4 + r] = t[n + r] * a + t[n + 4 + r] * o + t[n + 8 + r] * s + t[n + 12 + r] * c;
	}
	return e;
}
function B(e, t) {
	let n = e[0], r = e[1], i = e[2], a = e[3], o = e[4], s = e[5], c = e[6], l = e[7], u = e[8], d = e[9], f = e[10], p = e[11], m = e[12], h = e[13], g = e[14], _ = e[15], v = t[0], y = t[1], b = t[2], x = t[3], S = t[4], C = t[5], w = t[6], T = t[7], E = t[8], D = t[9], O = t[10], ee = t[11], k = t[12], te = t[13], ne = t[14], re = t[15];
	return [
		n * v + o * y + u * b + m * x,
		r * v + s * y + d * b + h * x,
		i * v + c * y + f * b + g * x,
		a * v + l * y + p * b + _ * x,
		n * S + o * C + u * w + m * T,
		r * S + s * C + d * w + h * T,
		i * S + c * C + f * w + g * T,
		a * S + l * C + p * w + _ * T,
		n * E + o * D + u * O + m * ee,
		r * E + s * D + d * O + h * ee,
		i * E + c * D + f * O + g * ee,
		a * E + l * D + p * O + _ * ee,
		n * k + o * te + u * ne + m * re,
		r * k + s * te + d * ne + h * re,
		i * k + c * te + f * ne + g * re,
		a * k + l * te + p * ne + _ * re
	];
}
function tr(e, t, n) {
	return [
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
		e,
		t,
		n,
		1
	];
}
function nr(e, t, n) {
	return [
		e,
		0,
		0,
		0,
		0,
		t,
		0,
		0,
		0,
		0,
		n,
		0,
		0,
		0,
		0,
		1
	];
}
function rr(e, t, n, r) {
	let i = Math.hypot(t, n, r) || 1;
	t /= i, n /= i, r /= i;
	let a = e * Math.PI / 180, o = Math.cos(a), s = Math.sin(a), c = 1 - o, l = c * t * t + o, u = c * t * n - s * r, d = c * t * r + s * n, f = c * t * n + s * r, p = c * n * n + o, m = c * n * r - s * t;
	return [
		l,
		f,
		c * t * r - s * n,
		0,
		u,
		p,
		c * n * r + s * t,
		0,
		d,
		m,
		c * r * r + o,
		0,
		0,
		0,
		0,
		1
	];
}
function ir(e, t) {
	return [
		e[0] - t[0],
		e[1] - t[1],
		e[2] - t[2]
	];
}
function ar(e, t) {
	return [
		e[1] * t[2] - e[2] * t[1],
		e[2] * t[0] - e[0] * t[2],
		e[0] * t[1] - e[1] * t[0]
	];
}
function or(e) {
	let t = Math.hypot(e[0], e[1], e[2]) || 1;
	return [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}
function sr(e, t, n) {
	let r = or(ir(t, e)), i = or(ar(or(n), r)), a = ar(r, i);
	return [
		i[0],
		i[1],
		i[2],
		0,
		a[0],
		a[1],
		a[2],
		0,
		r[0],
		r[1],
		r[2],
		0,
		e[0],
		e[1],
		e[2],
		1
	];
}
function cr(e) {
	let t = e[0], n = e[1], r = e[2], i = e[3], a = e[4], o = e[5], s = e[6], c = e[7], l = e[8], u = e[9], d = e[10], f = e[11], p = e[12], m = e[13], h = e[14], g = e[15], _ = u * h * c - m * d * c + m * s * f - o * h * f - u * s * g + o * d * g, v = p * d * c - l * h * c - p * s * f + a * h * f + l * s * g - a * d * g, y = l * m * c - p * u * c + p * o * f - a * m * f - l * o * g + a * u * g, b = p * u * s - l * m * s - p * o * d + a * m * d + l * o * h - a * u * h, x = t * _ + n * v + r * y + i * b;
	if (x === 0) return Qn();
	let S = 1 / x;
	return [
		_ * S,
		(m * d * i - u * h * i - m * r * f + n * h * f + u * r * g - n * d * g) * S,
		(o * h * i - m * s * i + m * r * c - n * h * c - o * r * g + n * s * g) * S,
		(u * s * i - o * d * i - u * r * c + n * d * c + o * r * f - n * s * f) * S,
		v * S,
		(l * h * i - p * d * i + p * r * f - t * h * f - l * r * g + t * d * g) * S,
		(p * s * i - a * h * i - p * r * c + t * h * c + a * r * g - t * s * g) * S,
		(a * d * i - l * s * i + l * r * c - t * d * c - a * r * f + t * s * f) * S,
		y * S,
		(p * u * i - l * m * i - p * n * f + t * m * f + l * n * g - t * u * g) * S,
		(a * m * i - p * o * i + p * n * c - t * m * c - a * n * g + t * o * g) * S,
		(l * o * i - a * u * i - l * n * c + t * u * c + a * n * f - t * o * f) * S,
		b * S,
		(l * m * r - p * u * r + p * n * d - t * m * d - l * n * h + t * u * h) * S,
		(p * o * r - a * m * r - p * n * s + t * m * s + a * n * h - t * o * h) * S,
		(a * u * r - l * o * r + l * n * s - t * u * s - a * n * d + t * o * d) * S
	];
}
// src/addons/archives/pbrt/PBRTParser.js
var lr = /* @__PURE__ */ RegExp("^(metal-(Ag|Al|Au|Cu|CuZn|MgO|TiO2)-(eta|k)|glass-(BK7|BAF10|FK51A|LASF9|F5|F10|F11)|stdillum-(A|D50|D65|F[1-9]|F1[0-2])|illum-acesD60|canon_eos_(100d|1dx_mkii|200d|200d_mkii|5d|5d_mkii|5d_mkiii|5d_mkiv|5ds|m)_[rgb]|hasselblad_l1d_20c_[rgb]|nikon_d8(10|50)_[rgb]|sony_ilce_(6400|7m3|7rm3|9)_[rgb])$"), ur = 8, dr = 1, fr = 2, pr = 3, mr = {
	box: .5,
	triangle: 2,
	gaussian: 1.5
}, hr = /* @__PURE__ */ new Set([
	"path",
	"volpath",
	"bdpt",
	"mlt"
]), gr = /* @__PURE__ */ new Set([
	"Identity",
	"Transform",
	"CoordinateSystem",
	"CoordSysTransform",
	"ActiveTransform",
	"TransformTimes",
	"Camera",
	"Film",
	"WorldBegin",
	"MakeNamedMaterial",
	"Texture",
	"MakeNamedMedium",
	"LightSource",
	"AreaLightSource",
	"ObjectBegin",
	"ObjectEnd",
	"ObjectInstance",
	"Attribute"
]), _r = /* @__PURE__ */ new Set([
	"shape",
	"light",
	"material",
	"medium",
	"texture"
]);
function vr(e, t) {
	if (e === t) return !0;
	for (let n = 0; n < 16; n++) if (e[n] !== t[n]) return !1;
	return !0;
}
var yr = {
	integer: Int32Array,
	point3: Float32Array,
	point2: Float32Array,
	vector3: Float32Array,
	vector2: Float32Array,
	vector: Float32Array,
	normal: Float32Array,
	rgb: Float32Array
}, br = null, xr = /* @__PURE__ */ new Map();
function V(e, t) {
	return br !== null && br.params === e ? br.read.push(t) : xr.size !== 0 && xr.get(e)?.read.push(t), e?.[t];
}
function H(e, t) {
	let n = br !== null && br.params === e ? br : xr.get(e);
	n && (n.approximated ??= /* @__PURE__ */ new Set()).add(t);
}
var Sr = /* @__PURE__ */ new Set([
	"type",
	"basis",
	"degree",
	"P",
	"width",
	"width0",
	"width1"
]), Cr = 65536;
function wr({ params: e }) {
	for (let t in e) if (!Sr.has(t)) return null;
	let t = (t, n) => e[t] ? e[t].type === "string" ? e[t].value[0] : null : n, n = (t) => e[t] ? typeof e[t].value[0] == "number" && e[t].value.length === 1 ? e[t].value[0] : NaN : 0, r = e.P?.value;
	if (!ArrayBuffer.isView(r) || e.P.type !== "point3") return null;
	let i = t("type", "flat"), a = t("basis", "bezier"), o = n("degree") || 3;
	return i === null || a === null || [
		"width",
		"width0",
		"width1"
	].some((e) => Number.isNaN(n(e))) ? null : `${i}|${a}|${o}|${r.length}`;
}
var Tr = class {
	constructor(e, t) {
		this.key = e, this.stride = t.P.value.length, this.count = 0, this.P = new Float32Array(this.stride * 64), this.width0 = /* @__PURE__ */ new Float64Array(64), this.width1 = /* @__PURE__ */ new Float64Array(64), this.params = {};
		for (let e of [
			"type",
			"basis",
			"degree"
		]) t[e] && (this.params[e] = t[e]);
	}
	release() {
		this.P = /* @__PURE__ */ new Float32Array(), this.width0 = this.width1 = /* @__PURE__ */ new Float64Array();
	}
	add(e) {
		if (this.count === this.width0.length) {
			let e = (e, t) => {
				let n = new e.constructor(t);
				return n.set(e), n;
			};
			this.P = e(this.P, this.P.length * 2), this.width0 = e(this.width0, this.width0.length * 2), this.width1 = e(this.width1, this.width1.length * 2);
		}
		for (let t of [
			"P",
			"width",
			"width0",
			"width1"
		]) e[t]?.fromAttribute && (e[t].fromAttribute.read = !0);
		let t = e.width?.value[0] ?? 1;
		this.P.set(e.P.value, this.count * this.stride), this.width0[this.count] = e.width0?.value[0] ?? t, this.width1[this.count] = e.width1?.value[0] ?? t, this.count++;
	}
}, Er = class {
	constructor() {
		this.unused = /* @__PURE__ */ new Map(), this.approximated = /* @__PURE__ */ new Map(), this._attributes = [];
	}
	attribute(e) {
		this._attributes.push(e);
	}
	translate(e, t, n, r = null) {
		if (xr.has(e)) return n();
		let i = br, a = br = {
			params: e,
			label: t,
			approximated: null,
			read: [r]
		};
		try {
			return n();
		} finally {
			br = i;
			for (let t in e) this._account(a, e, t);
		}
	}
	open(e, t, n = null) {
		e && !xr.has(e) && xr.set(e, {
			usage: this,
			label: t,
			approximated: null,
			read: [n]
		});
	}
	finish() {
		for (let [e, t] of xr) if (t.usage === this) {
			xr.delete(e);
			for (let n in e) this._account(t, e, n);
		}
		for (let e of this._attributes) e.read || this._count(e, e.name, !0);
		this._attributes = [];
		let e = (e) => [...e].flatMap(([e, t]) => [...t].map(([t, n]) => [`${e}: ${t}`, n])), t = (t) => Object.fromEntries(e(t).sort((e, t) => e[0] < t[0] ? -1 : 1));
		return {
			unused: t(this.unused),
			approximated: t(this.approximated)
		};
	}
	_account(e, t, n) {
		let r = e.read.includes(n), i = t[n]?.fromAttribute;
		i && r && (i.read = !0), this._count(e, n, !r && !i);
	}
	_count(e, t, n) {
		let r = e.approximated?.has(t) ? this.approximated : n ? this.unused : null;
		if (!r) return;
		let i = r.get(e.label);
		i || r.set(e.label, i = /* @__PURE__ */ new Map()), i.set(t, (i.get(t) ?? 0) + 1);
	}
}, Dr = class {
	constructor(e = {}) {
		this.releaseInclude = e.releaseInclude || null, this.resolveInclude = e.resolveInclude || (() => {
			throw Error("PBRTParser: Include used but no resolveInclude provided");
		}), this.maxPlacements = e.maxPlacements ?? Infinity, this.instanceIncludes = e.instanceIncludes !== !1, this.usage = e.usage ?? null, this._includes = /* @__PURE__ */ new Map(), this._stateIds = /* @__PURE__ */ new WeakMap(), this._nextStateId = 1, this._effects = 0, this._movedShapes = !1, this.ir = {
			film: null,
			camera: null,
			namedMaterials: /* @__PURE__ */ new Map(),
			namedTextures: /* @__PURE__ */ new Map(),
			shapes: [],
			lights: [],
			instances: /* @__PURE__ */ new Map(),
			instanceCount: 0,
			skippedInstances: 0,
			objects: /* @__PURE__ */ new Map(),
			media: /* @__PURE__ */ new Map(),
			mediumTransforms: /* @__PURE__ */ new Map(),
			spectrumFiles: [],
			transformTimes: {
				start: 0,
				end: 1
			},
			hasMotion: !1,
			warnings: []
		}, this.ctm = Qn(), this.ctmEnd = null, this.activeTransform = pr, this._ctmSource = null, this._ctmValue = null, this.state = {
			material: null,
			areaLight: null,
			reverseOrientation: !1,
			interior: null,
			exterior: null,
			attributes: null
		}, this.attributeStack = [], this.coordSystems = /* @__PURE__ */ new Map(), this.currentObject = null, this.dirStack = [""], this.stream = null, this._warnedUnknown = /* @__PURE__ */ new Set();
	}
	async parse(e, t = "") {
		this.dirStack = [t], await this._run(new Zn(e)), this._movedShapes && (this.ir.shapes = this.ir.shapes.filter(Boolean));
		for (let e of this.ir.instances.values()) e.matrices = Dn(e.matrices, e.count * 16), e.matricesEnd &&= Dn(e.matricesEnd, e.count * 16);
		return this.ir;
	}
	_addInstance(e, t = this.ctm) {
		if (this.ir.instanceCount >= this.maxPlacements) {
			this.ir.skippedInstances++;
			return;
		}
		let n = this.ir.instances.get(e);
		n || this.ir.instances.set(e, n = {
			name: e,
			count: 0,
			matrices: /* @__PURE__ */ new Float32Array(512),
			matricesEnd: null
		});
		let r = (n.count + 1) * 16;
		if (r > n.matrices.length) {
			let e = Math.max(r, n.matrices.length * 2);
			n.matrices = Dn(n.matrices, e), n.matricesEnd && (n.matricesEnd = Dn(n.matricesEnd, e));
		}
		let i = n.count * 16;
		for (let e = 0; e < 16; e++) n.matrices[i + e] = t[e];
		let a = this._ctmEndSnapshot();
		if (a && !n.matricesEnd && (n.matricesEnd = n.matrices.slice()), n.matricesEnd) {
			let e = a || t;
			for (let t = 0; t < 16; t++) n.matricesEnd[i + t] = e[t];
		}
		n.count++, this.ir.instanceCount++;
	}
	_ctmSnapshot() {
		return this._ctmSource !== this.ctm && (this._ctmSource = this.ctm, this._ctmValue = this.ctm.slice()), this._ctmValue;
	}
	_ctmEndSnapshot() {
		return this.ctmEnd === null || vr(this.ctmEnd, this.ctm) ? null : (this.ir.hasMotion = !0, this.ctmEnd.slice());
	}
	_concat(e) {
		if (this.activeTransform === pr && this.ctmEnd === null) {
			this.ctm = B(this.ctm, e);
			return;
		}
		let t = this.ctmEnd ?? this.ctm;
		this.ctmEnd = this.activeTransform & fr ? B(t, e) : t, this.activeTransform & dr && (this.ctm = B(this.ctm, e));
	}
	_setCTM(e) {
		if (this.activeTransform === pr) {
			this.ctm = e, this.ctmEnd = null;
			return;
		}
		let t = this.ctmEnd ?? this.ctm;
		this.ctmEnd = this.activeTransform & fr ? e : t, this.activeTransform & dr && (this.ctm = e);
	}
	_pushGraphicsState() {
		this.attributeStack.push({
			ctm: this.ctm,
			ctmEnd: this.ctmEnd,
			activeTransform: this.activeTransform,
			material: this.state.material,
			areaLight: this.state.areaLight,
			reverseOrientation: this.state.reverseOrientation,
			interior: this.state.interior,
			exterior: this.state.exterior,
			attributes: this.state.attributes
		});
	}
	_popGraphicsState() {
		let e = this.attributeStack.pop();
		e && (this.ctm = e.ctm, this.ctmEnd = e.ctmEnd, this.activeTransform = e.activeTransform, this.state = {
			material: e.material,
			areaLight: e.areaLight,
			reverseOrientation: e.reverseOrientation,
			interior: e.interior,
			exterior: e.exterior,
			attributes: e.attributes
		});
	}
	_peek() {
		return this.stream.peek();
	}
	_next() {
		return this.stream.next();
	}
	_expectNumber(e) {
		let t = this._next();
		if (!t || t.type !== z.NUMBER) throw Error(`PBRT parser: expected number for ${e}, got ${t ? t.value : "EOF"}`);
		return t.value;
	}
	_expectString(e) {
		let t = this._next();
		if (!t || t.type !== z.STRING) throw Error(`PBRT parser: expected string for ${e}, got ${t ? t.value : "EOF"}`);
		return t.value;
	}
	_readNumbers(e) {
		let t = [];
		for (let n = 0; n < e; n++) t.push(this._expectNumber("matrix/transform"));
		return t;
	}
	_readBracketedOrBareNumbers(e) {
		if (this._peek() && this._peek().type === z.LBRACKET) {
			this._next();
			let e = [];
			for (; this._peek() && this._peek().type !== z.RBRACKET;) e.push(this._expectNumber("transform element"));
			return this._next(), e;
		}
		return this._readNumbers(e);
	}
	_parseParams() {
		let e = {};
		for (; this._peek() && this._peek().type === z.STRING;) {
			let t = this._next().value.trim().split(/\s+/), n = t[0], r = t[1] === void 0 ? t[0] : t[1], i = this._parseParamValue(n);
			e[r] = {
				type: n,
				value: i
			}, n === "spectrum" && i.length === 1 && typeof i[0] == "string" && !lr.test(i[0]) && this.ir.spectrumFiles.push(e[r]);
		}
		return e;
	}
	_parseParamValue(e) {
		let t = this._peek() && this._peek().type === z.LBRACKET;
		t && this._next();
		let n = () => {
			let e = this._peek();
			return t ? e && e.type !== z.RBRACKET : !1;
		};
		if (!t) return [this._coerceValueToken(this._next())];
		if (this._peek() && this._peek().type === z.NUMBER) {
			let t = [];
			for (; n() && t.length < ur;) {
				let e = this._next();
				if (e.type !== z.NUMBER) return this._finishMixedValue(t, t.length, e);
				t.push(e.value);
			}
			if (!n()) return this._next(), t;
			let r = new (yr[e] || Float64Array)(32);
			r.set(t);
			let i = t.length;
			for (; n();) {
				let e = this._next();
				if (e.type !== z.NUMBER) return this._finishMixedValue(r, i, e);
				i === r.length && (r = Dn(r, r.length * 2)), r[i++] = e.value;
			}
			return this._next(), i === r.length ? r : Dn(r, i);
		}
		let r = [];
		for (; n();) r.push(this._coerceValueToken(this._next()));
		return this._next(), r;
	}
	_finishMixedValue(e, t, n) {
		let r = [];
		for (let n = 0; n < t; n++) r.push(e[n]);
		for (r.push(this._coerceValueToken(n)); this._peek() && this._peek().type !== z.RBRACKET;) r.push(this._coerceValueToken(this._next()));
		return this._next(), r;
	}
	_coerceValueToken(e) {
		if (!e) throw Error("PBRT parser: unexpected EOF in parameter value");
		if (e.type === z.NUMBER || e.type === z.STRING) return e.value;
		if (e.type === z.WORD) return e.value === "true" || e.value !== "false" && e.value;
		throw Error(`PBRT parser: unexpected token in parameter value: ${e.type}`);
	}
	async _run(e) {
		let t = this.stream;
		this.stream = e;
		for (let e = this._next(); e !== null; e = this._next()) {
			if (e.type !== z.WORD) throw Error(`PBRT parser: expected directive, got ${e.type} ${e.value ?? ""}`);
			gr.has(e.value) && this._effects++;
			let t = this._directive(e.value);
			t !== void 0 && await t;
		}
		this.stream = t;
	}
	_directive(e) {
		switch (e) {
			case "Identity":
				this._setCTM(Qn());
				break;
			case "Translate": {
				let [e, t, n] = this._readNumbers(3);
				this._concat(tr(e, t, n));
				break;
			}
			case "Scale": {
				let [e, t, n] = this._readNumbers(3);
				this._concat(nr(e, t, n));
				break;
			}
			case "Rotate": {
				let [e, t, n, r] = this._readNumbers(4);
				this._concat(rr(e, t, n, r));
				break;
			}
			case "LookAt": {
				let e = this._readNumbers(9), t = sr([
					e[0],
					e[1],
					e[2]
				], [
					e[3],
					e[4],
					e[5]
				], [
					e[6],
					e[7],
					e[8]
				]);
				this._concat(cr(t));
				break;
			}
			case "Transform":
				this._setCTM(this._readBracketedOrBareNumbers(16));
				break;
			case "ConcatTransform":
				this._concat(this._readBracketedOrBareNumbers(16));
				break;
			case "CoordinateSystem":
				this.coordSystems.set(this._expectString("CoordinateSystem"), {
					ctm: this.ctm,
					ctmEnd: this.ctmEnd
				});
				break;
			case "CoordSysTransform": {
				let e = this._expectString("CoordSysTransform"), t = this.coordSystems.get(e);
				t ? (this.ctm = t.ctm, this.ctmEnd = t.ctmEnd) : this._warnOnce(`coordsys:${e}`, `CoordSysTransform: no coordinate system named "${e}"`);
				break;
			}
			case "Camera": {
				let e = this._expectString("Camera type"), t = this._parseParams();
				this.ir.camera = {
					type: e,
					params: t,
					cameraToWorld: cr(this.ctm)
				};
				let n = this._ctmEndSnapshot();
				n && (this.ir.camera.cameraToWorldEnd = cr(n)), this.coordSystems.set("camera", {
					ctm: this.ir.camera.cameraToWorld,
					ctmEnd: this.ctmEnd ? cr(this.ctmEnd) : null
				});
				break;
			}
			case "Film": {
				let t = this._expectString("Film type"), n = this._parseParams();
				this._translate(n, `${e} ${t}`, () => {
					this.ir.film = {
						xresolution: this._num(V(n, "xresolution"), 1280),
						yresolution: this._num(V(n, "yresolution"), 720),
						resolutionGiven: !!(n.xresolution || n.yresolution),
						filename: this._str(V(n, "filename"), null),
						iso: this._num(V(n, "iso"), 100),
						whiteBalance: this._num(V(n, "whitebalance"), 0),
						sensor: this._str(V(n, "sensor"), "cie1931"),
						maxcomponentvalue: this._num(V(n, "maxcomponentvalue"), Infinity)
					}, this.ir.film.sensor !== "cie1931" && H(n, "sensor");
				});
				break;
			}
			case "Integrator": {
				let t = this._expectString("Integrator type"), n = this._parseParams();
				this._translate(n, `${e} ${t}`, () => {
					if (this.ir.integrator = { type: t }, n.maxdepth && (this.ir.integrator.maxdepth = this._num(V(n, "maxdepth"), 5)), hr.has(t) && n.regularize) {
						let e = this._num(V(n, "regularize"), !1);
						this.ir.integrator.regularize = e === !0 || e === "true";
					}
					t === "sppm" && n.radius && (this.ir.integrator.radius = this._num(V(n, "radius"), 1));
				});
				break;
			}
			case "Sampler": {
				let t = this._expectString("Sampler type"), n = this._parseParams();
				this._translate(n, `${e} ${t}`, () => {
					n.pixelsamples && (this.ir.sampler = { pixelsamples: this._num(V(n, "pixelsamples"), 16) });
				});
				break;
			}
			case "PixelFilter": {
				let t = this._peek()?.type === z.STRING ? this._next().value : "gaussian", n = this._parseParams();
				this._translate(n, `${e} ${t}`, () => {
					if (this.ir.pixelFilter = null, !Object.hasOwn(mr, t)) return;
					let e = this._num(V(n, "xradius"), mr[t]);
					this._num(V(n, "yradius"), e) !== e && H(n, "yradius"), t === "gaussian" && Math.abs(this._num(V(n, "sigma"), .5) - e / 3) > 1e-6 && H(n, n.sigma ? "sigma" : "xradius"), this.ir.pixelFilter = {
						type: t,
						radius: e
					};
				});
				break;
			}
			case "Filter":
			case "Accelerator":
			case "ColorSpace": {
				let t = this._peek()?.type === z.STRING ? this._next().value : "";
				this._translate(this._parseParams(), `${e} ${t}`);
				break;
			}
			case "Option":
				this._translate(this._parseParams(), e);
				break;
			case "WorldBegin":
				this.ctm = Qn(), this.ctmEnd = null, this.coordSystems.set("world", {
					ctm: this.ctm,
					ctmEnd: null
				}), this.activeTransform = pr, this.state = {
					material: null,
					areaLight: null,
					reverseOrientation: !1,
					interior: null,
					exterior: null,
					attributes: this.state.attributes
				};
				break;
			case "WorldEnd": break;
			case "AttributeBegin":
				this._pushGraphicsState();
				break;
			case "AttributeEnd":
				this._popGraphicsState();
				break;
			case "TransformBegin":
				this._pushGraphicsState();
				break;
			case "TransformEnd":
				this._popGraphicsState();
				break;
			case "ReverseOrientation":
				this.state.reverseOrientation = !this.state.reverseOrientation;
				break;
			case "Attribute": {
				let t = this._expectString("Attribute target"), n = this._parseParams();
				if (!_r.has(t)) {
					this._warn(`Attribute "${t}" is not a target pbrt knows (shape, light, material, medium, texture) — ignored`);
					break;
				}
				let r = new Map(this.state.attributes?.[t]);
				for (let i in n) {
					let a = {
						label: `${e} ${t}`,
						name: i,
						read: !1
					};
					this.usage?.attribute(a), r.set(i, {
						...n[i],
						fromAttribute: a
					});
				}
				this.state.attributes = {
					...this.state.attributes,
					[t]: r
				};
				break;
			}
			case "ActiveTransform": {
				let e = this._next()?.value;
				e === "StartTime" ? this.activeTransform = dr : e === "EndTime" ? this.activeTransform = fr : e === "All" ? this.activeTransform = pr : this._warn(`ActiveTransform "${e}" not recognised`);
				break;
			}
			case "TransformTimes": {
				let [e, t] = this._readNumbers(2);
				this.ir.transformTimes = {
					start: e,
					end: t
				};
				break;
			}
			case "MediumInterface": {
				let e = this._peek()?.type === z.STRING ? this._next().value : "", t = this._peek()?.type === z.STRING ? this._next().value : e;
				this.state.interior = e || null, this.state.exterior = t || null;
				break;
			}
			case "MakeNamedMedium": {
				let e = this._expectString("MakeNamedMedium name");
				this.ir.media.set(e, this._withAttributes("medium", this._parseParams())), this.ir.mediumTransforms.set(e, this.ctm.slice());
				break;
			}
			case "Material": {
				let e = this._expectString("Material type"), t = this._withAttributes("material", this._parseParams());
				this.state.material = {
					type: e,
					params: t
				};
				break;
			}
			case "MakeNamedMaterial": {
				let e = this._expectString("MakeNamedMaterial name"), t = this._withAttributes("material", this._parseParams()), n = this._str(t.type, "diffuse");
				this.ir.namedMaterials.set(e, {
					type: n,
					params: t
				});
				break;
			}
			case "NamedMaterial": {
				let e = this._expectString("NamedMaterial name"), t = this.ir.namedMaterials.get(e);
				this.state.material = t || {
					type: "diffuse",
					params: {},
					_missingRef: e
				}, t || this._warn(`NamedMaterial "${e}" referenced before definition`);
				break;
			}
			case "Texture": {
				let e = this._expectString("Texture name"), t = this._expectString("Texture data type"), n = this._expectString("Texture class"), r = this._withAttributes("texture", this._parseParams()), i = {
					dataType: t,
					class: n,
					params: r
				};
				(this._str(r.mapping, "uv") !== "uv" || n === "directionmix") && (i.ctm = this._ctmSnapshot()), this.ir.namedTextures.set(e, i);
				break;
			}
			case "AreaLightSource": {
				let e = this._expectString("AreaLightSource type"), t = this._withAttributes("light", this._parseParams());
				this.state.areaLight = {
					type: e,
					params: t
				};
				break;
			}
			case "LightSource": {
				let e = this._expectString("LightSource type"), t = this._withAttributes("light", this._parseParams());
				this.ctmEnd !== null && !vr(this.ctmEnd, this.ctm) && this._warnOnce("animated-light", "animated LightSource transforms are not supported — using the start transform"), this.ir.lights.push({
					type: e,
					params: t,
					ctm: this._ctmSnapshot()
				});
				break;
			}
			case "Shape": {
				let e = this._expectString("Shape type"), t = this._withAttributes("shape", this._parseParams()), n = t.alpha;
				if (n?.type === "float" && n.value[0] <= 0) break;
				let r = {
					type: e,
					params: t,
					ctm: this._ctmSnapshot(),
					material: this.state.material,
					areaLight: this.state.areaLight,
					reverseOrientation: this.state.reverseOrientation,
					interior: this.state.interior,
					exterior: this.state.exterior
				}, i = this.currentObject === null ? this._ctmEndSnapshot() : null;
				i ? r.ctmEnd = i : this.currentObject !== null && this.ctmEnd !== null && !vr(this.ctmEnd, this.ctm) && this._warnOnce("animated-template", "animated transforms inside ObjectBegin are not supported — using the start transform"), this._emitShape(r);
				break;
			}
			case "ObjectBegin": {
				let e = this._expectString("ObjectBegin name");
				this._pushGraphicsState(), this.currentObject = e, this.ir.objects.has(e) || this.ir.objects.set(e, []);
				break;
			}
			case "ObjectEnd":
				this.currentObject = null, this._popGraphicsState();
				break;
			case "ObjectInstance": {
				let e = this._expectString("ObjectInstance name");
				this._addInstance(e);
				break;
			}
			case "Include":
			case "Import": {
				let t = this._expectString(e);
				return this._include(t);
			}
			default: this._warnUnknown(e), this._skipArguments(), this._translate(this._parseParams(), e);
		}
	}
	_emitShape(e) {
		let t = this.currentObject === null ? this.ir.shapes : this.ir.objects.get(this.currentObject);
		this._batchCurve(t, e) || t.push(e);
	}
	_batchCurve(e, t) {
		let n = t.type === "curve" ? wr(t) : null, r = e[e.length - 1];
		return n === null || !r || r !== this._lastCurve || r.batch?.count >= Cr ? (this._lastCurve = n === null ? null : t, !1) : r.ctm !== t.ctm || r.material !== t.material || r.areaLight !== null || t.areaLight !== null || r.reverseOrientation !== t.reverseOrientation || r.interior !== t.interior || r.exterior !== t.exterior || r.ctmEnd || t.ctmEnd || (r.batch ? r.batch.key : wr(r)) !== n ? (this._lastCurve = t, !1) : (r.batch || (r.batch = new Tr(n, r.params), r.batch.add(r.params), r.params = r.batch.params), r.batch.add(t.params), !0);
	}
	async _include(e) {
		this._lastCurve = null;
		let t = this.dirStack[this.dirStack.length - 1], n = this._includeKey(e, t);
		if (n !== null && this._placeRepeat(n, e)) return;
		let r = await this.resolveInclude(e, t);
		if (r == null) {
			this._warn(`Include target not found: ${e}`);
			return;
		}
		let i = n === null ? null : this._includeState(), a = e.includes("/") ? e.slice(0, e.lastIndexOf("/")) : "";
		this.dirStack.push(a);
		try {
			await this._run(new Zn(r));
		} finally {
			this._lastCurve = null, this.dirStack.pop(), this.releaseInclude?.(e, t, r);
		}
		i && this._sameIncludeState(i) && !this._includes.has(n) && this._includes.set(n, {
			start: i.shapes,
			end: this.ir.shapes.length,
			ctm: i.ctm.slice(),
			template: null
		});
	}
	_includeKey(e, t) {
		return !this.instanceIncludes || this.currentObject !== null || this.ctmEnd !== null || this.activeTransform !== pr || this.state.areaLight ? null : `${t}\0${e}\0${this._stateId(this.state.material)}\0${this.state.reverseOrientation}\0${this.state.interior}\0${this.state.exterior}\0${this._stateId(this.state.attributes)}`;
	}
	_stateId(e) {
		if (!e) return 0;
		let t = this._stateIds.get(e);
		return t === void 0 && this._stateIds.set(e, t = this._nextStateId++), t;
	}
	_includeState() {
		return {
			shapes: this.ir.shapes.length,
			effects: this._effects,
			ctm: this.ctm,
			attributes: this.attributeStack.length,
			material: this.state.material,
			reverseOrientation: this.state.reverseOrientation,
			interior: this.state.interior,
			exterior: this.state.exterior
		};
	}
	_sameIncludeState(e) {
		return this._effects === e.effects && this.ctmEnd === null && this.activeTransform === pr && vr(this.ctm, e.ctm) && this.attributeStack.length === e.attributes && this.state.material === e.material && this.state.areaLight === null && this.state.reverseOrientation === e.reverseOrientation && this.state.interior === e.interior && this.state.exterior === e.exterior;
	}
	_placeRepeat(e, t) {
		let n = this._includes.get(e);
		if (!n) return !1;
		if (n.template === null) {
			let { start: r, end: i } = n;
			if (i === r || this.ir.instanceCount + 2 > this.maxPlacements) return !1;
			for (let t = r; t < i; t++) if (!this.ir.shapes[t]) return this._includes.delete(e), !1;
			let a = `${t}#${this.ir.objects.size}`, o = cr(n.ctm), s = [], c = null, l = null;
			for (let e = r; e < i; e++) {
				let t = this.ir.shapes[e];
				t.ctm !== c && (l = B(o, c = t.ctm)), t.relativeCTM = l, s.push(t), this.ir.shapes[e] = null;
			}
			this.ir.objects.set(a, s), this._addInstance(a, n.ctm), n.template = a, this._movedShapes = !0;
		}
		return this._addInstance(n.template), !0;
	}
	_withAttributes(e, t) {
		let n = this.state.attributes?.[e];
		if (n) for (let [e, r] of n) e in t || (t[e] = ArrayBuffer.isView(r.value) ? {
			...r,
			value: r.value.slice()
		} : r);
		return t;
	}
	_translate(e, t, n = () => {}) {
		return this.usage ? this.usage.translate(e, t, n) : n();
	}
	_skipArguments() {
		for (let e = this._peek(); e && (e.type !== z.WORD || e.value === "true" || e.value === "false"); e = this._peek()) {
			if (e.type === z.STRING && /\s/.test(e.value.trim())) return;
			this._next();
		}
	}
	_num(e, t) {
		return e && e.value.length ? e.value[0] : t;
	}
	_str(e, t) {
		return e && e.value.length ? e.value[0] : t;
	}
	_warn(e) {
		this.ir.warnings.push(e);
	}
	_warnOnce(e, t) {
		this._warnedUnknown.has(e) || (this._warnedUnknown.add(e), this._warn(t));
	}
	_warnUnknown(e) {
		this._warnedUnknown.has(e) || (this._warnedUnknown.add(e), this._warn(`Unsupported directive ignored: ${e}`));
	}
}, Or = {
	Apple: [[
		2.29,
		2.39,
		1.97
	], [
		.003,
		.0034,
		.046
	]],
	Chicken1: [[
		.15,
		.21,
		.38
	], [
		.015,
		.077,
		.19
	]],
	Chicken2: [[
		.19,
		.25,
		.32
	], [
		.018,
		.088,
		.2
	]],
	Cream: [[
		7.38,
		5.47,
		3.15
	], [
		2e-4,
		.0028,
		.0163
	]],
	Ketchup: [[
		.18,
		.07,
		.03
	], [
		.061,
		.97,
		1.45
	]],
	Marble: [[
		2.19,
		2.62,
		3
	], [
		.0021,
		.0041,
		.0071
	]],
	Potato: [[
		.68,
		.7,
		.55
	], [
		.0024,
		.009,
		.12
	]],
	Skimmilk: [[
		.7,
		1.22,
		1.9
	], [
		.0014,
		.0025,
		.0142
	]],
	Skin1: [[
		.74,
		.88,
		1.01
	], [
		.032,
		.17,
		.48
	]],
	Skin2: [[
		1.09,
		1.59,
		1.79
	], [
		.013,
		.07,
		.145
	]],
	Spectralon: [[
		11.6,
		20.4,
		14.9
	], [
		0,
		0,
		0
	]],
	Wholemilk: [[
		2.55,
		3.21,
		3.77
	], [
		.0011,
		.0024,
		.014
	]],
	"Lowfat Milk": [[
		.89187,
		1.5136,
		2.532
	], [
		.002875,
		.00575,
		.0115
	]],
	"Reduced Milk": [[
		2.4858,
		3.1669,
		4.5214
	], [
		.0025556,
		.0051111,
		.012778
	]],
	"Regular Milk": [[
		4.5513,
		5.8294,
		7.136
	], [
		.0015333,
		.0046,
		.019933
	]],
	Espresso: [[
		.72378,
		.84557,
		1.0247
	], [
		4.7984,
		6.5751,
		8.8493
	]],
	"Mint Mocha Coffee": [[
		.31602,
		.38538,
		.48131
	], [
		3.772,
		5.8228,
		7.82
	]],
	"Lowfat Soy Milk": [[
		.30576,
		.34233,
		.61664
	], [
		.0014375,
		.0071875,
		.035937
	]],
	"Regular Soy Milk": [[
		.59223,
		.73866,
		1.4693
	], [
		.0019167,
		.0095833,
		.065167
	]],
	"Lowfat Chocolate Milk": [[
		.64925,
		.83916,
		1.1057
	], [
		.0115,
		.0368,
		.1564
	]],
	"Regular Chocolate Milk": [[
		1.4585,
		2.1289,
		2.9527
	], [
		.010063,
		.043125,
		.14375
	]],
	Coke: [[
		89053e-9,
		8372e-8,
		0
	], [
		.10014,
		.16503,
		.2468
	]],
	Pepsi: [[
		61697e-9,
		42564e-9,
		0
	], [
		.091641,
		.14158,
		.20729
	]],
	Sprite: [[
		60306e-10,
		64139e-10,
		65504e-10
	], [
		.001886,
		.0018308,
		.0020025
	]],
	Gatorade: [[
		.0024574,
		.003007,
		.0037325
	], [
		.024794,
		.019289,
		.008878
	]],
	Chardonnay: [[
		17982e-9,
		13758e-9,
		12023e-9
	], [
		.010782,
		.011855,
		.023997
	]],
	"White Zinfandel": [[
		17501e-9,
		19069e-9,
		1288e-8
	], [
		.012072,
		.016184,
		.019843
	]],
	Merlot: [[
		21129e-9,
		0,
		0
	], [
		.11632,
		.25191,
		.29434
	]],
	"Budweiser Beer": [[
		24356e-9,
		24079e-9,
		10564e-9
	], [
		.011492,
		.024911,
		.057786
	]],
	"Coors Light Beer": [[
		50922e-9,
		4301e-8,
		0
	], [
		.006164,
		.013984,
		.034983
	]],
	Clorox: [[
		.0024035,
		.0031373,
		.003991
	], [
		.0033542,
		.014892,
		.026297
	]],
	"Apple Juice": [[
		13612e-8,
		15836e-8,
		227e-6
	], [
		.012957,
		.023741,
		.052184
	]],
	"Cranberry Juice": [[
		10402e-8,
		11646e-8,
		78139e-9
	], [
		.039437,
		.094223,
		.12426
	]],
	"Grape Juice": [[
		5382e-8,
		0,
		0
	], [
		.10404,
		.23958,
		.29325
	]],
	"Ruby Grapefruit Juice": [[
		.011002,
		.010927,
		.011036
	], [
		.085867,
		.18314,
		.25262
	]],
	"White Grapefruit Juice": [[
		.22826,
		.23998,
		.32748
	], [
		.0138,
		.018831,
		.056781
	]],
	Shampoo: [[
		7176e-7,
		8303e-7,
		9016e-7
	], [
		.014107,
		.045693,
		.061717
	]],
	"Strawberry Shampoo": [[
		15671e-8,
		15947e-8,
		1518e-8
	], [
		.01449,
		.05796,
		.075823
	]],
	"Head & Shoulders Shampoo": [[
		.023805,
		.028804,
		.034306
	], [
		.084621,
		.15688,
		.20365
	]],
	"Lemon Tea Powder": [[
		.040224,
		.045264,
		.051081
	], [
		2.4288,
		4.5757,
		7.2127
	]],
	"Orange Powder": [[
		15617e-8,
		17482e-8,
		1762e-7
	], [
		.001449,
		.003441,
		.007863
	]],
	"Pink Lemonade Powder": [[
		12103e-8,
		13073e-8,
		12528e-8
	], [
		.001165,
		.002366,
		.003195
	]],
	"Cappuccino Powder": [[
		1.8436,
		2.5851,
		2.1662
	], [
		35.844,
		49.547,
		61.084
	]],
	"Salt Powder": [[
		.027333,
		.032451,
		.031979
	], [
		.28415,
		.3257,
		.34148
	]],
	"Sugar Powder": [[
		22272e-8,
		25513e-8,
		271e-6
	], [
		.012638,
		.031051,
		.050124
	]],
	"Suisse Mocha Powder": [[
		2.7979,
		3.5452,
		4.3365
	], [
		17.502,
		27.004,
		35.433
	]],
	"Pacific Ocean Surface Water": [[
		1764e-7,
		32095e-8,
		19617e-8
	], [
		.031845,
		.031324,
		.030147
	]]
};
function kr(e) {
	let t = Or[e];
	return t ? {
		sigmaS: t[0].slice(),
		sigmaA: t[1].slice()
	} : null;
}
// src/addons/archives/pbrt/PBRTTextureBake.js
var Ar = 4096, jr = 1 << 18;
function Mr(e) {
	return e >= jr && typeof SharedArrayBuffer < "u" && globalThis.crossOriginIsolated !== !1 ? new Float32Array(new SharedArrayBuffer(e * 4)) : new Float32Array(e);
}
var Nr = (e) => e?.key ?? "", Pr = (e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4, Fr = (e) => e <= .0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - .055, Ir = 4096, Lr = (/* @__PURE__ */ new Float64Array(257)).fill(Infinity), Rr = /* @__PURE__ */ new Uint8Array(4097);
{
	let e = (e) => Math.round(255 * Fr(e));
	for (let t = 1; t <= 255; t++) {
		let n = 0, r = 1;
		for (let i = (n + r) / 2; i !== n && i !== r; i = (n + r) / 2) e(i) >= t ? r = i : n = i;
		Lr[t] = r;
	}
	for (let e = 0, t = 0; e <= Ir; e++) {
		for (; Lr[t + 1] <= e / Ir;) t++;
		Rr[e] = t;
	}
}
function zr(e) {
	if (!(e > 0)) return 0;
	if (e >= 1) return 255;
	let t = Rr[e * Ir | 0];
	return e >= Lr[t + 1] ? t + 1 : t;
}
function Br(e, { channels: t, decode: n = null, scale: r = 1, invert: i = !1, mapping: a = null }) {
	let { width: o, height: s } = e, c = e.channels ?? 4, l = Mr(o * s * t), u = e.topDown !== !1, d = n && (e.data instanceof Uint8Array || e.data instanceof Uint8ClampedArray) ? Float64Array.from({ length: 256 }, (e, t) => n(t / 255)) : null, f = d ? (t) => d[e.data[t]] : (t) => n ? n(e.data[t] / 255) : e.data[t], p = t === 1 && c === 4 && Vr(e), m = t === 1 && c >= 3 && !p;
	if (d && !i && (p || m || t <= c)) {
		let n = e.data;
		for (let e = 0; e < s; e++) {
			let i = u ? e : s - 1 - e;
			for (let a = 0, s = i * o * c, u = e * o * t; a < o; a++, s += c, u += t) if (p) l[u] = r * d[n[s + 3]];
			else if (m) l[u] = r * ((d[n[s]] + d[n[s + 1]] + d[n[s + 2]]) / 3);
			else for (let e = 0; e < t; e++) l[u + e] = r * d[n[s + e]];
		}
		return {
			width: o,
			height: s,
			channels: t,
			data: l,
			su: 1,
			sv: 1,
			du: 0,
			dv: 0,
			uv: null,
			...a
		};
	}
	for (let e = 0; e < s; e++) {
		let n = u ? e : s - 1 - e;
		for (let a = 0; a < o; a++) {
			let s = (n * o + a) * c, u = (e * o + a) * t;
			for (let e = 0; e < t; e++) {
				let t = r * (p ? f(s + 3) : m ? (f(s) + f(s + 1) + f(s + 2)) / 3 : f(s + Math.min(e, c - 1)));
				l[u + e] = i ? Math.max(0, 1 - t) : t;
			}
		}
	}
	return {
		width: o,
		height: s,
		channels: t,
		data: l,
		su: 1,
		sv: 1,
		du: 0,
		dv: 0,
		uv: null,
		...a
	};
}
function Vr(e) {
	let { data: t } = e, n = e.float ? 1 : 255;
	for (let e = 3; e < t.length; e += 4) if (t[e] !== n) return !0;
	return !1;
}
function Hr(e) {
	let t = 0;
	for (let n = 0; n < e.data.length; n++) t += e.data[n];
	return e.data.length ? t / e.data.length : 0;
}
function Ur({ data: e, channels: t }) {
	let n = [
		0,
		0,
		0
	];
	for (let r = 0; r < e.length; r++) n[r % t] += e[r];
	let r = e.length / t || 1;
	return [
		0,
		1,
		2
	].map((e) => n[Math.min(e, t - 1)] / r);
}
function Wr(e, t, n, r) {
	let { width: i, height: a, channels: o, data: s } = e, c = t * i - .5, l = (1 - n) * a - .5, u = Math.floor(c), d = Math.floor(l), f = c - u, p = l - d, m = (e, t) => e >= 0 && e < t ? e : (e % t + t) % t, h = m(u, i), g = m(u + 1, i), _ = m(d, a), v = m(d + 1, a);
	for (let e = 0; e < 3; e++) {
		let t = Math.min(e, o - 1), n = s[(_ * i + h) * o + t] * (1 - f) + s[(_ * i + g) * o + t] * f, a = s[(v * i + h) * o + t] * (1 - f) + s[(v * i + g) * o + t] * f;
		r[e] = n * (1 - p) + a * p;
	}
	return r;
}
function Gr(e, t, n, r = "repeat") {
	let { width: i, height: a, channels: o, data: s } = e, c = (e.su * t + e.du) * i - .5, l = (1 - (e.sv * n + e.dv)) * a - .5, u = Math.floor(c), d = Math.floor(l), f = c - u, p = l - d, m = (e, t) => {
		if (r === "clamp") e = Math.min(i - 1, Math.max(0, e)), t = Math.min(a - 1, Math.max(0, t));
		else if (r === "black") {
			if (e < 0 || e >= i || t < 0 || t >= a) return 0;
		} else e = (e % i + i) % i, t = (t % a + a) % a;
		return s[(t * i + e) * o];
	};
	return (m(u, d) * (1 - f) + m(u + 1, d) * f) * (1 - p) + (m(u, d + 1) * (1 - f) + m(u + 1, d + 1) * f) * p;
}
function Kr({ width: e, height: t, driver: n, averaged: r }, i) {
	return {
		data: i,
		width: e,
		height: t,
		mapping: {
			su: n.su,
			sv: n.sv,
			du: n.du,
			dv: n.dv,
			uv: n.uv ?? null
		},
		averaged: r
	};
}
function qr(e) {
	let t = Nr(e.find((e) => e.layer)?.layer.uv), n = null, r = 0;
	return e = e.map((e) => e.layer ? Nr(e.layer.uv) === t ? ((!n || e.layer.width * e.layer.height > n.width * n.height) && (n = e.layer), e) : (r++, {
		rgb: Ur(e.layer).map((t, n) => t * (e.tint?.[n] ?? 1)),
		clamp: e.clamp
	}) : e), n ? {
		terms: e,
		driver: n,
		averaged: r,
		width: Math.min(n.width, Ar),
		height: Math.min(n.height, Ar)
	} : null;
}
function Jr({ terms: e, driver: t, width: n, height: r }, i, { alphaOf: a = null, linear: o = !1, perChannel: s = !1 } = {}, c, l, u, d = 0) {
	let f = e.map(() => [
		0,
		0,
		0
	]), p = n === t.width && r === t.height, m = p && e.every((e) => !e.layer || e.layer === t), h = m && t.channels === 1 ? new Xr(n * r) : null, g = m && t.channels === 3 && s && !a ? [
		0,
		1,
		2
	].map(() => new Xr(n * r)) : null, _ = (h || g) && new Uint32Array(t.data.buffer, t.data.byteOffset, t.data.length), v = h && new Uint32Array(u.buffer, u.byteOffset, u.length >> 2), y = [
		-1,
		-1,
		-1
	];
	for (let s = c; s < l; s++) {
		let c = (s + .5) / r, l = (c - t.dv) / t.sv;
		for (let m = 0; m < n; m++) {
			let b = h ? _[(r - 1 - s) * n + m] : 0;
			if (h) {
				let e = h.get(b);
				if (e >= 0) {
					v[(s - d) * n + m] = e;
					continue;
				}
			}
			let x = ((r - 1 - s) * n + m) * 3;
			if (g && (y[0] = g[0].get(_[x]), y[1] = g[1].get(_[x + 1]), y[2] = g[2].get(_[x + 2]), y[0] >= 0 && y[1] >= 0 && y[2] >= 0)) {
				let e = ((s - d) * n + m) * 4;
				u[e] = y[0], u[e + 1] = y[1], u[e + 2] = y[2], u[e + 3] = 255;
				continue;
			}
			let S = (m + .5) / n, C = (S - t.du) / t.su;
			for (let i = 0; i < e.length; i++) {
				let a = e[i], o = f[i];
				if (a.layer === t && p) {
					let { channels: e, data: i } = t, c = ((r - 1 - s) * n + m) * e;
					if (o[0] = i[c], o[1] = i[c + Math.min(1, e - 1)], o[2] = i[c + Math.min(2, e - 1)], a.tint) for (let e = 0; e < 3; e++) o[e] *= a.tint[e];
				} else if (a.layer) {
					let e = a.layer;
					if (Wr(e, e === t ? S : e.su * C + e.du, e === t ? c : e.sv * l + e.dv, o), a.tint) for (let e = 0; e < 3; e++) o[e] *= a.tint[e];
				} else o[0] = a.rgb[0], o[1] = a.rgb[1], o[2] = a.rgb[2];
				if (a.clamp) for (let e = 0; e < 3; e++) o[e] = Math.min(1, Math.max(0, o[e]));
			}
			let w = i(f), T = ((s - d) * n + m) * 4;
			for (let e = 0; e < 3; e++) {
				let t = Math.min(1, Math.max(0, w[e]));
				u[T + e] = o ? Math.round(255 * t) : zr(t);
			}
			if (u[T + 3] = a ? Math.round(255 * Math.min(1, Math.max(0, a(f)))) : 255, h) h.set(b, v[(s - d) * n + m]), h.room === 0 && (h = null);
			else if (g) {
				for (let e = 0; e < 3; e++) y[e] < 0 && g[e].set(_[x + e], u[T + e]);
				g.some((e) => e.room === 0) && (g = null);
			}
		}
	}
}
var Yr = 18, Xr = class {
	constructor(e) {
		let t = Math.min(Yr, Math.max(10, Math.ceil(Math.log2(2 * e))));
		this.shift = 32 - t, this.mask = (1 << t) - 1, this.keys = new Uint32Array(1 << t), this.values = new Uint32Array(1 << t), this.used = new Uint8Array(1 << t), this.room = 1 << t - 1;
	}
	get(e) {
		for (let t = Math.imul(e, 2654435761) >>> this.shift; this.used[t]; t = t + 1 & this.mask) if (this.keys[t] === e) return this.values[t];
		return -1;
	}
	set(e, t) {
		if (this.room === 0) return;
		let n = Math.imul(e, 2654435761) >>> this.shift;
		for (; this.used[n];) n = n + 1 & this.mask;
		this.keys[n] = e, this.values[n] = t, this.used[n] = 1, this.room--;
	}
}, Zr = ([e, t, n]) => {
	let r = n[0];
	return [
		e[0] + (t[0] - e[0]) * r,
		e[1] + (t[1] - e[1]) * r,
		e[2] + (t[2] - e[2]) * r
	];
}, Qr = ([e, t]) => [
	e[0] * t[0],
	e[1] * t[0],
	e[2] * t[0]
], $r = {
	roughness: (e) => Math.sqrt(e.reduce((e, t) => e + Math.max(t, 0), 0) / e.length),
	"remapped roughness": (e) => Math.sqrt(e.reduce((e, t) => e + Math.sqrt(Math.max(t, 0)), 0) / e.length),
	height: ([e]) => e
};
function ei(e) {
	switch (e?.op) {
		case "first": return ([e]) => e;
		case "mix": return Zr;
		case "product": return Qr;
		case "stretch": {
			let { low: t, high: n } = e;
			return ([e]) => e.map((e) => (e - t) / (n - t));
		}
		case "scalars": {
			let t = $r[e.fn];
			if (!t) return null;
			let n = Array(e.count), r = [
				0,
				0,
				0
			];
			return (e) => {
				for (let t = 0; t < n.length; t++) n[t] = e[t][0];
				return r[0] = r[1] = r[2] = t(n), r;
			};
		}
		case "channel": return (t) => t[e.term][0];
		case "lerp": return (t) => e.a + (e.b - e.a) * t[e.term][0];
		default: return null;
	}
}
var ti = (e) => Object.hasOwn($r, e), ni = {
	spherical: 1,
	cylindrical: 0
};
function ri(e, t, n, r, i) {
	if (e.type === "planar") {
		let { vs: a, vt: o } = e;
		i[0] = e.ds + t * a[0] + n * a[1] + r * a[2], i[1] = e.dt + t * o[0] + n * o[1] + r * o[2];
	} else if (e.type === "spherical") {
		let e = Math.hypot(t, n, r) || 1, a = Math.atan2(n, t);
		i[0] = Math.acos(Math.min(1, Math.max(-1, r / e))) / Math.PI, i[1] = (a < 0 ? a + 2 * Math.PI : a) / (2 * Math.PI);
	} else i[0] = (Math.PI + Math.atan2(n, t)) / (2 * Math.PI), i[1] = r;
	return i;
}
function ii(e, t, n, r) {
	let i = e.length / 3, a = n, o = ni[r.type], s = new Float64Array(i * 2), c = o === void 0 ? null : new Float64Array(i), l = [0, 0], u = 0;
	for (let t = 0; t < i; t++) {
		let n = e[t * 3], i = e[t * 3 + 1], o = e[t * 3 + 2], d = a[0] * n + a[4] * i + a[8] * o + a[12], f = a[1] * n + a[5] * i + a[9] * o + a[13];
		ri(r, d, f, a[2] * n + a[6] * i + a[10] * o + a[14], l), s[t * 2] = l[0], s[t * 2 + 1] = l[1], c && (c[t] = Math.hypot(d, f), c[t] > u && (u = c[t]));
	}
	let d = [], f = t;
	if (c) {
		let e = u * 1e-6, n = /* @__PURE__ */ new Map(), r = [
			0,
			0,
			0
		], a = [
			0,
			0,
			0
		], l = (t ? t.length : i) / 3;
		for (let u = 0; u < l; u++) {
			let l = Infinity, p = -Infinity, m = 0, h = 0;
			for (let n = 0; n < 3; n++) {
				let i = r[n] = t ? t[u * 3 + n] : u * 3 + n;
				c[i] <= e || (l = Math.min(l, s[i * 2 + o]), p = Math.max(p, s[i * 2 + o]));
			}
			let g = p - l > .5;
			for (let t = 0; t < 3; t++) {
				let n = s[r[t] * 2 + o];
				c[r[t]] <= e ? a[t] = NaN : (a[t] = g && n < .5 ? n + 1 : n, m += a[t], h++);
			}
			for (let e = 0; e < 3; e++) {
				let c = r[e], l = Number.isNaN(a[e]) ? h > 0 ? m / h : s[c * 2 + o] : a[e];
				if (l === s[c * 2 + o]) continue;
				if (!t) {
					s[c * 2 + o] = l;
					continue;
				}
				let p = `${c}|${l}`, g = n.get(p);
				g === void 0 && (n.set(p, g = i + d.length / 2), d.push(c, l)), f === t && (f = Uint32Array.from(t)), f[u * 3 + e] = g;
			}
		}
	}
	let p = d.length / 2, m = new Float32Array((i + p) * 2);
	for (let e = 0; e < i * 2; e++) m[e] = s[e];
	let h = new Uint32Array(p);
	for (let e = 0; e < p; e++) {
		let t = h[e] = d[e * 2];
		m[(i + e) * 2] = s[t * 2], m[(i + e) * 2 + 1] = s[t * 2 + 1], m[(i + e) * 2 + o] = d[e * 2 + 1];
	}
	return {
		uv: m,
		index: f === t ? null : f,
		extra: h
	};
}
// src/addons/archives/pbrt/PBRTMaterials.js
var ai = [
	1,
	.7657,
	.336
], oi = [
	.9553,
	.6376,
	.5382
], si = [
	.9715,
	.9599,
	.9153
], ci = [
	.9132,
	.9215,
	.9245
], li = {
	au: ai,
	gold: ai,
	cu: oi,
	copper: oi,
	ag: si,
	silver: si,
	al: ci,
	aluminium: ci,
	aluminum: ci,
	cuzn: [
		.9096,
		.7783,
		.4228
	],
	mgo: [
		.072,
		.0731,
		.0749
	],
	tio2: [
		.2322,
		.2446,
		.2727
	]
}, ui = [
	.92,
	.92,
	.92
], di = {
	"glass-BK7": [
		300,
		1.5527702635739,
		322,
		1.5458699289209,
		344,
		1.5404466868331,
		366,
		1.536090527917,
		388,
		1.53252773217,
		410,
		1.529568767224,
		432,
		1.5270784291406,
		454,
		1.5249578457324,
		476,
		1.5231331738499,
		498,
		1.5215482528369,
		520,
		1.5201596882463,
		542,
		1.5189334783109,
		564,
		1.5178426478869,
		586,
		1.516865556749,
		608,
		1.5159846691816,
		630,
		1.5151856452759,
		652,
		1.5144566604975,
		674,
		1.513787889767,
		696,
		1.5131711117948,
		718,
		1.5125994024544,
		740,
		1.5120668948646,
		762,
		1.5115685899969,
		784,
		1.5111002059336,
		806,
		1.5106580569705,
		828,
		1.5102389559626,
		850,
		1.5098401349174,
		872,
		1.5094591800239,
		894,
		1.5090939781792,
		916,
		1.5087426727363
	],
	"glass-BAF10": [
		350,
		1.7126880848268,
		371,
		1.7044510025682,
		393,
		1.6978539633931,
		414,
		1.6924597573902,
		436,
		1.6879747521657,
		457,
		1.6841935148947,
		479,
		1.6809676313681,
		500,
		1.6781870617363,
		522,
		1.6757684467878,
		543,
		1.6736474831891,
		565,
		1.6717737892968,
		586,
		1.6701073530462,
		608,
		1.6686160168249,
		629,
		1.6672736605352,
		651,
		1.6660588657981,
		672,
		1.6649539185393,
		694,
		1.6639440538738,
		715,
		1.6630168772865,
		737,
		1.6621619159417,
		758,
		1.6613702672977,
		780,
		1.6606343213443,
		801,
		1.6599475391478,
		823,
		1.6593042748862,
		844,
		1.6586996317841,
		866,
		1.6581293446924,
		887,
		1.6575896837763,
		909,
		1.6570773750475
	],
	"glass-FK51A": [
		290,
		1.5145777204082,
		312,
		1.5092112868865,
		334,
		1.5049961987453,
		356,
		1.5016153970446,
		378,
		1.4988558885761,
		400,
		1.496569610433,
		422,
		1.4946506898002,
		444,
		1.4930216011953,
		466,
		1.4916244098644,
		488,
		1.49041505042,
		511,
		1.4893594837084,
		533,
		1.4884310526027,
		555,
		1.4876086240083,
		577,
		1.486875258765,
		599,
		1.486217243501,
		621,
		1.4856233753353,
		643,
		1.4850844262039,
		665,
		1.4845927367446,
		687,
		1.484141904927,
		709,
		1.483726544853,
		732,
		1.4833420981287,
		754,
		1.4829846850495,
		776,
		1.482650986233,
		798,
		1.4823381477539,
		820,
		1.4820437045732,
		842,
		1.4817655183243,
		864,
		1.481501726448,
		886,
		1.4812507003621,
		908,
		1.4810110108734
	],
	"glass-LASF9": [
		370,
		1.9199725545705,
		391,
		1.9057858245373,
		412,
		1.8945401582481,
		433,
		1.8854121949451,
		455,
		1.877863643024,
		476,
		1.8715257028176,
		497,
		1.8661362648008,
		519,
		1.8615034773283,
		540,
		1.8574834752011,
		561,
		1.8539661699122,
		583,
		1.8508658556,
		604,
		1.8481148099285,
		625,
		1.8456588222442,
		646,
		1.8434539988324,
		668,
		1.8414644361915,
		689,
		1.8396604975285,
		710,
		1.8380175167434,
		732,
		1.8365148106821,
		753,
		1.8351349171703,
		774,
		1.8338630007484,
		796,
		1.8326863845545,
		817,
		1.8315941782006,
		838,
		1.8305769794709,
		859,
		1.8296266333424,
		881,
		1.8287360359155,
		902,
		1.8278989738228
	],
	"glass-F5": [
		370,
		1.7286549847245,
		391,
		1.7170151864402,
		412,
		1.7079037179421,
		433,
		1.7005724270177,
		455,
		1.6945472844297,
		476,
		1.6895110487297,
		497,
		1.685242265691,
		519,
		1.6815810964,
		540,
		1.678409006027,
		561,
		1.6756360973958,
		583,
		1.6731928929908,
		604,
		1.6710248234743,
		625,
		1.6690884260039,
		646,
		1.6673486579281,
		668,
		1.6657769585173,
		689,
		1.6643498246044,
		710,
		1.6630477468358,
		732,
		1.6618544037398,
		753,
		1.6607560432197,
		774,
		1.6597410023473,
		796,
		1.6587993305922,
		817,
		1.6579224913632,
		838,
		1.6571031234995,
		859,
		1.6563348491305,
		881,
		1.6556121177295,
		902,
		1.654930078671
	],
	"glass-F10": [
		380,
		1.7905788948419,
		401,
		1.7776074571692,
		422,
		1.7673620572474,
		443,
		1.7590649148507,
		464,
		1.7522127524444,
		486,
		1.7464635698826,
		507,
		1.741575877046,
		528,
		1.7373738218659,
		549,
		1.7337260730259,
		570,
		1.7305324562829,
		592,
		1.7277151818026,
		613,
		1.7252129043714,
		634,
		1.7229765939984,
		655,
		1.7209665988467,
		676,
		1.719150514229,
		698,
		1.7175016091415,
		719,
		1.7159976462946,
		740,
		1.7146199848831,
		761,
		1.7133528897994,
		782,
		1.7121829937648,
		804,
		1.7110988742233,
		825,
		1.7100907173852,
		846,
		1.7091500491754,
		867,
		1.7082695180523,
		888,
		1.7074427184169,
		910,
		1.7066640460471
	],
	"glass-F11": [
		370,
		1.8700216173234,
		391,
		1.8516255860581,
		412,
		1.8374707714715,
		433,
		1.8262323798466,
		455,
		1.8170946940119,
		476,
		1.8095242343848,
		497,
		1.803155581666,
		519,
		1.7977291183308,
		540,
		1.7930548640505,
		561,
		1.7889903663666,
		583,
		1.7854266026774,
		604,
		1.7822786683156,
		625,
		1.7794794394722,
		646,
		1.7769751487395,
		668,
		1.7747222267051,
		689,
		1.7726850031375,
		710,
		1.770834004936,
		732,
		1.7691446766161,
		753,
		1.7675964052635,
		774,
		1.7661717683505,
		796,
		1.764855947008,
		817,
		1.7636362637211,
		838,
		1.7625018146862,
		859,
		1.7614431749629,
		881,
		1.7604521601554,
		902,
		1.7595216323879
	]
}, fi = [
	1299e-7,
	3917e-9,
	6061e-7,
	2321e-7,
	6965e-9,
	.001086,
	4149e-7,
	1239e-8,
	.001946,
	7416e-7,
	2202e-8,
	.003486,
	.001368,
	39e-6,
	.00645,
	.002236,
	64e-6,
	.01055,
	.004243,
	12e-5,
	.02005,
	.00765,
	217e-6,
	.03621,
	.01431,
	396e-6,
	.06785,
	.02319,
	64e-5,
	.1102,
	.04351,
	.00121,
	.2074,
	.07763,
	.00218,
	.3713,
	.1344,
	.004,
	.6456,
	.2148,
	.0073,
	1.039,
	.2839,
	.0116,
	1.386,
	.3285,
	.01684,
	1.623,
	.3483,
	.023,
	1.747,
	.3481,
	.0298,
	1.783,
	.3362,
	.038,
	1.772,
	.3187,
	.048,
	1.744,
	.2908,
	.06,
	1.669,
	.2511,
	.0739,
	1.528,
	.1954,
	.09098,
	1.288,
	.1421,
	.1126,
	1.042,
	.09564,
	.139,
	.813,
	.05795,
	.1693,
	.6162,
	.03201,
	.208,
	.4652,
	.0147,
	.2586,
	.3533,
	.0049,
	.323,
	.272,
	.0024,
	.4073,
	.2123,
	.0093,
	.503,
	.1582,
	.0291,
	.6082,
	.1117,
	.06327,
	.71,
	.07825,
	.1096,
	.7932,
	.05725,
	.1655,
	.862,
	.04216,
	.2257,
	.9149,
	.02984,
	.2904,
	.954,
	.0203,
	.3597,
	.9803,
	.0134,
	.4334,
	.995,
	.00875,
	.5121,
	1,
	.00575,
	.5945,
	.995,
	.0039,
	.6784,
	.9786,
	.00275,
	.7621,
	.952,
	.0021,
	.8425,
	.9154,
	.0018,
	.9163,
	.87,
	.00165,
	.9786,
	.8163,
	.0014,
	1.026,
	.757,
	.0011,
	1.057,
	.6949,
	.001,
	1.062,
	.631,
	8e-4,
	1.046,
	.5668,
	6e-4,
	1.003,
	.503,
	34e-5,
	.9384,
	.4412,
	24e-5,
	.8544,
	.381,
	19e-5,
	.7514,
	.321,
	1e-4,
	.6424,
	.265,
	5e-5,
	.5419,
	.217,
	3e-5,
	.4479,
	.175,
	2e-5,
	.3608,
	.1382,
	1e-5,
	.2835,
	.107,
	0,
	.2187,
	.0816,
	0,
	.1649,
	.061,
	0,
	.1212,
	.04458,
	0,
	.0874,
	.032,
	0,
	.0636,
	.0232,
	0,
	.04677,
	.017,
	0,
	.0329,
	.01192,
	0,
	.0227,
	.00821,
	0,
	.01584,
	.005723,
	0,
	.01136,
	.004102,
	0,
	.008111,
	.002929,
	0,
	.00579,
	.002091,
	0,
	.004109,
	.001484,
	0,
	.002899,
	.001047,
	0,
	.002049,
	74e-5,
	0,
	.00144,
	52e-5,
	0,
	9999e-7,
	3611e-7,
	0,
	6901e-7,
	2492e-7,
	0,
	476e-6,
	1719e-7,
	0,
	3323e-7,
	12e-5,
	0,
	2348e-7,
	848e-7,
	0,
	1662e-7,
	6e-5,
	0,
	1174e-7,
	424e-7,
	0,
	8308e-8,
	3e-5,
	0,
	5871e-8,
	212e-7,
	0,
	4151e-8,
	1499e-8,
	0,
	2935e-8,
	106e-7,
	0,
	2067e-8,
	7466e-9,
	0,
	1456e-8,
	5258e-9,
	0,
	1025e-8,
	3703e-9,
	0,
	7221e-9,
	2608e-9,
	0,
	5086e-9,
	1837e-9,
	0,
	3582e-9,
	1293e-9,
	0,
	2523e-9,
	9.109e-7,
	0,
	1777e-9,
	6.415e-7,
	0,
	1251e-9,
	4.518e-7,
	0
], pi = [
	3.2404542,
	-1.5371385,
	-.4985314,
	-.969266,
	1.8760108,
	.041556,
	.0556434,
	-.2040259,
	1.0572252
], mi = {
	"ACES2065-1": [
		.7347,
		.2653,
		0,
		1,
		1e-4,
		-.077,
		.32168,
		.33767
	],
	"DCI-P3": [
		.68,
		.32,
		.265,
		.69,
		.15,
		.06,
		.312727,
		.329023
	],
	Rec2020: [
		.708,
		.292,
		.17,
		.797,
		.131,
		.046,
		.312727,
		.329023
	],
	sRGB: [
		.64,
		.33,
		.3,
		.6,
		.15,
		.06,
		.312727,
		.329023
	]
};
function hi(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength);
	if (e.length < 8 || t.getUint32(0, !0) !== 20000630) return "sRGB";
	let n = (t) => {
		let n = e.indexOf(0, t);
		return [n < 0 ? "" : String.fromCharCode(...e.subarray(t, n)), n + 1];
	};
	for (let r = 8; r < e.length;) {
		let [i, a] = n(r);
		if (i === "" || a === 0) return "sRGB";
		let [o, s] = n(a);
		if (s === 0 || s + 4 > e.length) return "sRGB";
		let c = t.getInt32(s, !0);
		if (c < 0) return "sRGB";
		if (i === "chromaticities" && o === "chromaticities" && c === 32 && s + 36 <= e.length) {
			let e = Array.from({ length: 8 }, (e, n) => t.getFloat32(s + 4 + n * 4, !0)), n = (e, t) => e === t || Math.abs((e - t) / t) < .001;
			return Object.keys(mi).find((t) => mi[t].every((t, r) => n(e[r], t))) ?? null;
		}
		r = s + 4 + c;
	}
	return "sRGB";
}
function gi(e) {
	return S(mi[e], { adapt: !1 }) ?? [
		1,
		0,
		0,
		0,
		1,
		0,
		0,
		0,
		1
	];
}
var _i = [
	300,
	.0341,
	1.6643,
	3.2945,
	11.765,
	20.236,
	28.645,
	37.054,
	38.501,
	39.949,
	42.43,
	44.912,
	45.775,
	46.638,
	49.364,
	52.089,
	51.032,
	49.975,
	52.312,
	54.648,
	68.701,
	82.755,
	87.12,
	91.486,
	92.459,
	93.432,
	90.057,
	86.682,
	95.774,
	104.86,
	110.94,
	117.01,
	117.41,
	117.81,
	116.34,
	114.86,
	115.39,
	115.92,
	112.37,
	108.81,
	109.08,
	109.35,
	108.58,
	107.8,
	106.3,
	104.79,
	106.24,
	107.69,
	106.05,
	104.4,
	104.22,
	104.05,
	102.02,
	100,
	98.167,
	96.334,
	96.061,
	95.788,
	92.237,
	88.686,
	89.346,
	90.006,
	89.803,
	89.599,
	88.649,
	87.699,
	85.494,
	83.289,
	83.494,
	83.699,
	81.863,
	80.027,
	80.121,
	80.215,
	81.246,
	82.278,
	80.281,
	78.284,
	74.003,
	69.721,
	70.665,
	71.609,
	72.979,
	74.349,
	67.977,
	61.604,
	65.745,
	69.886,
	72.486,
	75.087,
	69.34,
	63.593,
	55.005,
	46.418,
	56.612,
	66.805,
	65.094,
	63.383,
	63.843,
	64.304,
	61.878,
	59.452,
	55.705,
	51.959,
	54.7,
	57.441,
	58.876,
	60.312
], vi = {
	"stdillum-D65": [
		1,
		1,
		1
	],
	"stdillum-A": [
		1.84527,
		.826118,
		.233466
	],
	"stdillum-D50": [
		1.086816,
		.999465,
		.749663
	],
	"illum-acesD60": [
		1.047073,
		.994546,
		.915416
	],
	"stdillum-F1": [
		.953707,
		1.019564,
		.942514
	],
	"stdillum-F2": [
		1.339282,
		.943359,
		.562031
	],
	"stdillum-F3": [
		1.575461,
		.891514,
		.380144
	],
	"stdillum-F4": [
		1.805109,
		.834737,
		.266341
	],
	"stdillum-F5": [
		.914967,
		1.036452,
		.889304
	],
	"stdillum-F6": [
		1.315431,
		.958147,
		.485769
	],
	"stdillum-F7": [
		1.000163,
		1.000337,
		.996178
	],
	"stdillum-F8": [
		1.176732,
		.975815,
		.719166
	],
	"stdillum-F9": [
		1.376719,
		.931575,
		.568522
	],
	"stdillum-F10": [
		1.176478,
		.976085,
		.717241
	],
	"stdillum-F11": [
		1.410726,
		.925289,
		.530647
	],
	"stdillum-F12": [
		1.766656,
		.845767,
		.270309
	]
};
function yi(e) {
	let t = e.length - 2;
	return (n) => {
		let r = Math.min(Math.max((n - e[0]) / 5, 0), t), i = Math.min(Math.floor(r), t - 1);
		return e[1 + i] + (e[2 + i] - e[1 + i]) * (r - i);
	};
}
function bi(e) {
	let t = 0, n = 0, r = 0;
	for (let i = 360; i <= 830; i++) {
		let a = e(i);
		if (!a) continue;
		let o = Math.min(Math.floor((i - 360) / 5), 93) * 3, s = (i - 360) / 5 - o / 3;
		t += (fi[o] + (fi[o + 3] - fi[o]) * s) * a, n += (fi[o + 1] + (fi[o + 4] - fi[o + 1]) * s) * a, r += (fi[o + 2] + (fi[o + 5] - fi[o + 2]) * s) * a;
	}
	let i = pi;
	return [
		0,
		3,
		6
	].map((e) => i[e] * t + i[e + 1] * n + i[e + 2] * r);
}
var xi = (e) => .2126 * e[0] + .7152 * e[1] + .0722 * e[2];
function Si(e) {
	let t = bi(e), n = xi(t);
	return n > 0 ? t.map((e) => Math.max(0, e / n)) : [
		0,
		0,
		0
	];
}
var Ci = yi(_i), wi = /*@__PURE__*/ xi(bi(Ci));
function Ti(e, t = !0) {
	let n = t ? (t) => Math.min(1, Math.max(0, e(t))) : e;
	return bi((e) => n(e) * Ci(e)).map((e) => Math.max(0, e / wi));
}
var Ei = (e) => (t) => t < e[0] || t > e[e.length - e.length % 2 - 2] ? 0 : Fi(e, t);
function Di(e) {
	let t = typeof e == "string" ? e : new TextDecoder().decode(e), n = [];
	for (let e of t.split(/\r?\n/)) for (let t of e.replace(/#.*/, "").split(/[\s,]+/)) {
		if (t === "") continue;
		let e = Number(t);
		if (!Number.isFinite(e)) return {
			samples: null,
			problem: `"${t.slice(0, 20)}" is not a number`
		};
		n.push(e);
	}
	if (n.length < 2 || n.length % 2) return {
		samples: null,
		problem: `${n.length} values, not ( λ value ) pairs`
	};
	for (let e = 2; e < n.length; e += 2) if (!(n[e] > n[e - 2])) return {
		samples: null,
		problem: "wavelengths not increasing"
	};
	return { samples: n };
}
function Oi(e) {
	return vi[e]?.slice() ?? null;
}
var ki = (e) => Si((t) => 1 / ((t / 100) ** 5 * Math.expm1(14387769 / (t * e))));
function Ai(e) {
	if (!(e > 0)) return [
		0,
		0,
		0
	];
	let t = (t) => 1 / ((t / 100) ** 5 * Math.expm1(14387769 / (t * e))), n = t(2897772.1 / e);
	return bi((e) => t(e) / n).map((e) => Math.max(0, e));
}
var ji = (e) => Si(Ei(e));
function U(e, t, n) {
	let r = V(e, t);
	return r && r.type !== "float" && r.type !== "integer" && H(e, t), r && typeof r.value[0] == "number" ? r.value[0] : n;
}
var Mi = 486.134, Ni = 587.562, Pi = 656.281;
function Fi(e, t) {
	let n = e.length - e.length % 2;
	if (t <= e[0]) return e[1];
	for (let r = 2; r < n; r += 2) if (t <= e[r]) return e[r - 1] + (e[r + 1] - e[r - 1]) * (t - e[r - 2]) / (e[r] - e[r - 2]);
	return e[n - 1];
}
function Ii(e, t, n) {
	let r = V(e, t), i = r?.type === "spectrum" && (di[r.value[0]] ?? r.value);
	if (typeof i?.[0] != "number") return {
		ior: U(e, t, n),
		dispersion: 0
	};
	if (i.length < 2) return H(e, t), {
		ior: n,
		dispersion: 0
	};
	let a = Fi(i, Ni), o = Fi(i, Mi) - Fi(i, Pi);
	return o > 0 && a > 1 ? {
		ior: a,
		dispersion: 20 * o / (a - 1)
	} : (o !== 0 && H(e, t), {
		ior: a,
		dispersion: 0
	});
}
function W(e, t, n) {
	let r = V(e, t);
	return r && typeof r.value[0] == "string" ? r.value[0] : n;
}
function Li(e, t, n) {
	let r = V(e, t)?.value?.[0];
	return r === void 0 ? n : r === !0 || r === "true";
}
async function G(e, t, n, r = null, { bounded: i = !0 } = {}) {
	let a = V(e, t);
	if (!a) return {
		rgb: r,
		texture: null
	};
	if (a.type === "texture") {
		let i = a.value[0], o = await n.resolveNamedTexture(i);
		return o && o.texture ? {
			rgb: o.constant ?? null,
			texture: o.texture
		} : o && o.constant ? {
			rgb: o.constant,
			texture: null
		} : (n.warn(`texture "${i}" could not be resolved`), H(e, t), {
			rgb: r,
			texture: null
		});
	}
	if (a.type === "rgb" || a.type === "color") return {
		rgb: [
			a.value[0],
			a.value[1],
			a.value[2]
		],
		texture: null
	};
	if (a.type === "float") {
		let e = a.value[0];
		return {
			rgb: [
				e,
				e,
				e
			],
			texture: null
		};
	}
	if (a.type === "blackbody") {
		let e = a.value[0];
		if (!(e > 0)) return {
			rgb: [
				0,
				0,
				0
			],
			texture: null
		};
		let t = (t) => 1 / ((t / 100) ** 5 * Math.expm1(14387769 / (t * e))), n = t(2897772.1 / e);
		return {
			rgb: Ti((e) => t(e) / n),
			texture: null
		};
	}
	if (a.type === "spectrum") {
		if (typeof a.value[0] == "string") {
			H(e, t);
			let r = Ri(a.value[0]);
			return r && li[r] ? {
				rgb: li[r].slice(),
				texture: null
			} : (lr.test(a.value[0]) && n.warn(`named spectrum "${a.value[0]}" approximated to gray`), {
				rgb: [
					.5,
					.5,
					.5
				],
				texture: null
			});
		}
		return a.value.length < 2 ? {
			rgb: r ?? [
				.5,
				.5,
				.5
			],
			texture: null
		} : {
			rgb: Ti(Ei(a.value), i),
			texture: null
		};
	}
	return H(e, t), {
		rgb: r,
		texture: null
	};
}
function Ri(e) {
	let t = e.toLowerCase().match(/metal-([a-z0-9]+)/);
	if (t) return t[1];
	for (let t of Object.keys(li)) if (e.toLowerCase().includes(t)) return t;
	return null;
}
async function zi(e, t, n) {
	let r = V(e, t);
	return r ? typeof r.value[0] == "number" ? r.value[0] : (H(e, t), r.type === "texture" ? await n.floatTextureMean?.(r.value[0]) ?? null : null) : null;
}
var Bi = (e) => {
	let t = V(e, "remaproughness")?.value?.[0];
	return t !== !1 && t !== "false";
};
async function Vi(e, t, n, r = "") {
	let i = Bi(e), a = (e) => i ? Math.sqrt(Math.max(e, 0)) : e, o = null, s = await zi(e, `${r}roughness`, n);
	if (s !== null) o = a(s);
	else {
		let t = await zi(e, `${r}uroughness`, n), i = await zi(e, `${r}vroughness`, n);
		t !== null && (o = i === null ? a(t) : (a(t) + a(i)) / 2);
	}
	return o === null ? t : Math.sqrt(Math.max(o, 0));
}
async function Hi(e, t, n, r, i, a = "") {
	let o = n[`${a}roughness`] ? [`${a}roughness`] : [`${a}uroughness`, `${a}vroughness`].filter((e) => n[e]);
	if (i.bakeFloatMap && o.some((e) => n[e].type === "texture")) {
		let r = Bi(n), a = (e) => r ? Math.sqrt(Math.max(e, 0)) : Math.max(e, 0), s = await i.bakeFloatMap(n, o, (e) => Math.sqrt(e.reduce((e, t) => e + a(t), 0) / e.length), r ? "remapped roughness" : "roughness");
		if (s) {
			e[`${t}Map`] = s, e[t] = 1;
			return;
		}
	}
	e[t] = await Vi(n, r, i, a);
}
async function Ui(e, t, n, r) {
	let i = V(e, t);
	return i?.type === "texture" ? (H(e, t), await n.textureMeanRGB?.(i.value[0]) ?? r) : (await G(e, t, n, r, { bounded: t === "reflectance" })).rgb ?? r;
}
var Wi = [
	.0011,
	.0024,
	.014
], Gi = [
	2.55,
	3.21,
	3.77
];
async function Ki(e, t, n) {
	let { ior: r, dispersion: i } = Ii(t, "eta", 1.33);
	i > 0 && H(t, "eta");
	let a = U(t, "scale", 1), o = (e) => e.map((e) => Math.max(0, e * a)), s = U(t, "g", 0), c, l, u = W(t, "name", ""), d = u ? kr(u) : null;
	if (u && !d && n.warn(`subsurface: no medium named "${u}" — using pbrt's default`), d) c = o(d.sigmaA), l = o(d.sigmaS), s = 0;
	else if (t.sigma_a && t.sigma_s) c = o(await Ui(t, "sigma_a", n, Wi)), l = o(await Ui(t, "sigma_s", n, Gi));
	else if (t.reflectance && !u) {
		let e = await Ui(t, "reflectance", n, [
			.5,
			.5,
			.5
		]), i = o(t.mfp ? await Ui(t, "mfp", n, [
			1,
			1,
			1
		]) : [
			1,
			1,
			1
		]);
		c = [], l = [];
		for (let t = 0; t < 3; t++) {
			let n = 1 / Math.max(i[t], 1e-9), a = b(e[t], r);
			l[t] = a * n / (1 - s + a * s), c[t] = n - l[t];
		}
	} else c = o(Wi), l = o(Gi);
	let f = c.map((e, t) => e + l[t]);
	e.subsurface = 1, e.subsurfaceColor = new M(...f.map((e, t) => e > 0 ? l[t] / e : 0)), e.subsurfaceRadius = f.map((e) => e > 0 ? 1 / e : 1e6), e.subsurfaceRadiusScale = 1, e.subsurfaceAnisotropy = Math.max(-.99, Math.min(.99, s)), e.ior = r, e.metalness = 0, e.color.setRGB(...f.map((e, t) => {
		let n = (1 - s) * l[t];
		return e > 0 ? y(n / (c[t] + n), r) : 0;
	})), await Hi(e, "roughness", t, 0, n);
}
var qi = (e, t) => e === t || e.repeat.x === (t?.repeat.x ?? 1) && e.repeat.y === (t?.repeat.y ?? 1) && e.offset.x === (t?.offset.x ?? 0) && e.offset.y === (t?.offset.y ?? 0) && Nr(e.userData.pbrtUV) === Nr(t?.userData.pbrtUV), Ji = [
	.2,
	.92,
	1.1
], Yi = [
	3.9,
	2.45,
	2.14
], Xi = (e) => e?.type === "spectrum" && typeof e.value[0] == "string", Zi = (e) => e?.type === "spectrum" && typeof e.value[0] == "number" && e.value.length >= 2;
async function Qi(e, t, n, r, i, a) {
	let o = await G(t, "reflectance", n, null), s = `${r}eta`, c = `${r}k`, l = t[s], u = t[c];
	if (o.rgb || o.texture) i(o);
	else if (Xi(l) || Xi(u)) {
		let [e, r, i] = Xi(l) ? [
			s,
			u,
			c
		] : [
			c,
			l,
			s
		], o = Ri(V(t, e).value[0]), d = Xi(r) && Ri(r.value[0]) === o;
		d && li[o] ? (V(t, i), a(li[o])) : (a((await G(t, e, n, ui)).rgb || ui), d && H(t, i));
	} else if (Zi(l) || Zi(u)) {
		let e = async (e, r) => {
			let i = V(t, e);
			if (Zi(i)) return (e) => Fi(i.value, e);
			let a = i ? (await G(t, e, n, r, { bounded: !1 })).rgb ?? r : r;
			i && i.type !== "texture" || H(t, e);
			let o = (a[0] + a[1] + a[2]) / 3;
			return () => o;
		}, r = await e(s, Ji), i = await e(c, Yi);
		a(Ti((e) => {
			let t = r(e), n = i(e);
			return ((t - 1) ** 2 + n ** 2) / ((t + 1) ** 2 + n ** 2);
		}));
	} else if (l || u) {
		let e = async (e, r) => {
			if (!t[e]) return r;
			let { rgb: i, texture: a } = await G(t, e, n, r, { bounded: !1 });
			return (a || !i) && H(t, e), !a && i || r;
		}, r = await e(s, Ji), i = await e(c, Yi), o = (e, t) => ((e - 1) ** 2 + t ** 2) / ((e + 1) ** 2 + t ** 2);
		a([
			o(r[0], i[0]),
			o(r[1], i[1]),
			o(r[2], i[2])
		]);
	} else a(li.cu);
	e.metalness = 1;
}
var $i = [
	.419,
	.697,
	1.37
], ea = [
	.187,
	.4,
	1.05
];
async function ta(e, t, n) {
	let r = async (e, r) => await zi(t, e, n) ?? r, i = (e) => Math.min(1, Math.max(.01, e));
	n.warn("material \"hair\": its fibre scattering drawn as a surface of the fibres' colour and shine");
	let a = i(await r("beta_m", .3)), o = i(await r("beta_n", .3)), s = 5.969 - .215 * o + 2.532 * o ** 2 - 10.73 * o ** 3 + 5.574 * o ** 4 + .245 * o ** 5, c = (e) => e.map((e) => Math.exp(-Math.sqrt(Math.max(0, e)) * s)), l;
	if (V(t, "sigma_a")) {
		let e = V(t, "sigma_a").type === "texture" ? await Ui(t, "sigma_a", n, null) : (await G(t, "sigma_a", n, null, { bounded: !1 })).rgb;
		l = e && c(e);
	} else if (V(t, "reflectance") || V(t, "color")) l = (await Ui(t, V(t, "reflectance") ? "reflectance" : "color", n, null))?.map((e) => Math.min(1, Math.max(0, e)));
	else {
		let e = V(t, "eumelanin") || V(t, "pheomelanin"), n = e ? Math.max(0, await r("eumelanin", 0)) : 1.3, i = e ? Math.max(0, await r("pheomelanin", 0)) : 0;
		l = c($i.map((e, t) => n * e + i * ea[t]));
	}
	let u = l ?? c($i.map((e) => 1.3 * e));
	e.color.setRGB(...u.map((e) => 2 * e / (1 + e * e))), e.metalness = 0, e.ior = await r("eta", 1.55);
	let d = (.726 * a + .812 * a ** 2 + 3.7 * a ** 20) ** 2;
	e.roughness = Math.min(1, Math.sqrt(Math.sqrt(2 * d))), V(t, "alpha") && H(t, "alpha"), H(t, "beta_n");
}
var na = [
	[
		"sheen",
		"sheenColor",
		"sheenRoughness",
		"sheenColorMap",
		"sheenRoughnessMap"
	],
	[
		"iridescence",
		"iridescenceIOR",
		"iridescenceThicknessRange",
		"iridescenceMap",
		"iridescenceThicknessMap"
	],
	[
		"anisotropy",
		"anisotropyRotation",
		"anisotropyMap"
	],
	[
		"subsurface",
		"subsurfaceColor",
		"subsurfaceRadius",
		"subsurfaceRadiusScale",
		"subsurfaceAnisotropy"
	]
];
function ra(e, t, n, r, i = null) {
	let a = (e, t) => e * (1 - r) + t * r, o = (e, t) => e.userData.pbrtFlat ? new M(...e.userData.pbrtFlat[t]) : e[t], s = (e, t) => e.userData.pbrtSurface?.[t] ?? e[t] ?? 0;
	e.color.lerpColors(o(t, "color"), o(n, "color"), r), e.roughness = a(s(t, "roughness"), s(n, "roughness")), e.metalness = a(s(t, "metalness"), s(n, "metalness"));
	let c = (e) => e.userData.pbrtSurface?.specularIntensity ?? e.specularIntensity ?? 1;
	e.specularIntensity = a(c(t), c(n)), e.ior = a(t.ior ?? 1.5, n.ior ?? 1.5), e.transmission = a(t.transmission ?? 0, n.transmission ?? 0), e.thickness = a(t.thickness ?? 0, n.thickness ?? 0);
	let l = s(t, "clearcoat") * (1 - r), u = s(n, "clearcoat") * r;
	e.clearcoat = l + u;
	let d = (e) => e.clearcoatRoughness ?? 0;
	e.clearcoatRoughness = l + u > 0 ? (l * d(t) + u * d(n)) / (l + u) : a(d(t), d(n)), e.emissive.lerpColors(t.emissive, n.emissive, r);
	let f = t.diffuseTransmission ?? 0, p = n.diffuseTransmission ?? 0;
	if (f > 0 || p > 0) {
		e.diffuseTransmission = a(f, p);
		let i = new M(1, 1, 1);
		e.diffuseTransmissionColor = new M().lerpColors(o(t, "diffuseTransmissionColor") ?? i, o(n, "diffuseTransmissionColor") ?? i, r), e.diffuseTransmissionColorMap = (r < .5 ? t : n).diffuseTransmissionColorMap ?? null;
	}
	e.emissiveIntensity = a(t.emissiveIntensity ?? 0, n.emissiveIntensity ?? 0);
	for (let [i, ...o] of na) {
		let s = t[i] ?? 0, c = n[i] ?? 0;
		if (!(s > 0 || c > 0)) continue;
		e[i] = a(s, c);
		let l = s * (1 - r) >= c * r ? t : n;
		for (let t of o) l[t] !== void 0 && (e[t] = l[t]?.isColor ? l[t].clone() : Array.isArray(l[t]) ? [...l[t]] : l[t]);
	}
	if (e.map = (r < .5 ? t.map : n.map) || null, e.normalMap = (r < .5 ? t.normalMap : n.normalMap) || null, i?.texture && (e.map = i.texture, e.color.setRGB(1, 1, 1)), i?.surface) {
		e.userData.pbrtSurface = {
			roughness: e.roughness,
			metalness: e.metalness,
			clearcoat: e.clearcoat,
			specularIntensity: e.specularIntensity
		}, e.roughnessMap = e.metalnessMap = i.surface, e.roughness = e.metalness = 1;
		let r = qi(i.surface, e.map);
		e.clearcoat > 0 && r && (e.clearcoatMap = i.surface, e.clearcoat = 1), c(t) !== c(n) && r && (e.specularIntensityMap = i.surface, e.specularIntensity = 1);
	}
	return e;
}
async function ia(e, t) {
	if (e?.material) return e.material;
	let n = e?.type || "diffuse", r = e?.params || {};
	t.trackParams?.(r, `Material ${n}`, "type");
	let i = new I({
		side: N,
		roughness: 1,
		metalness: 0
	});
	i.relativeIOR = !0;
	let a = (e) => {
		e && i.color.setRGB(e[0], e[1], e[2]);
	}, o = (e) => {
		a(e.rgb), e.texture && (i.map = e.texture, e.rgb || i.color.setRGB(1, 1, 1));
	};
	switch (n) {
		case "diffuse":
			o(await G(r, "reflectance", t, [
				.5,
				.5,
				.5
			])), i.roughness = 1, i.metalness = 0, i.specularIntensity = 0;
			break;
		case "conductor":
		case "metal":
			await Qi(i, r, t, "", o, a), await Hi(i, "roughness", r, 0, t);
			break;
		case "coatedconductor":
			await Qi(i, r, t, "conductor.", o, a), await Hi(i, "roughness", r, 0, t, "conductor."), i.clearcoat = 1, await Hi(i, "clearcoatRoughness", r, 0, t, "interface.");
			break;
		case "dielectric":
		case "thindielectric": {
			i.transmission = 1, i.metalness = 0, i.color.setRGB(1, 1, 1);
			let e = Ii(r, "eta", 1.5);
			i.ior = e.ior, n === "dielectric" ? i.dispersion = e.dispersion : e.dispersion > 0 && H(r, "eta"), await Hi(i, "roughness", r, 0, t), i.thickness = n === "thindielectric" ? 0 : U(r, "thickness", 0);
			break;
		}
		case "coateddiffuse":
			o(await G(r, "reflectance", t, [
				.5,
				.5,
				.5
			])), i.roughness = .6, i.metalness = 0, i.clearcoat = 1, await Hi(i, "clearcoatRoughness", r, 0, t);
			break;
		case "diffusetransmission": {
			let e = U(r, "scale", 1), n = (t) => Math.min(1, Math.max(0, e * t)), a = async (e) => {
				let { rgb: i, texture: a } = await G(r, e, t, [
					.25,
					.25,
					.25
				]), o = a ? V(r, e)?.value[0] : null, s = o && await t.textureMaxRGB?.(o) || [
					1,
					1,
					1
				];
				return {
					texture: a,
					most: s,
					peak: (i ?? [
						1,
						1,
						1
					]).map((e, t) => n(e * s[t]))
				};
			}, o = await a("reflectance"), s = await a("transmittance"), c = Math.min(.99, Math.max(...s.peak)), l = (e, t) => e.peak.map((e) => t > 0 ? Math.min(1, e / t) : 1), u = (e, t) => l(e, t).map((t, n) => e.texture && e.most[n] > 0 ? t / e.most[n] : t), d = s.texture && qi(s.texture, o.texture);
			s.texture && !d && (t.warn("diffusetransmission: a textured \"transmittance\" mapped unlike its reflectance — flat at its brightest"), H(r, "transmittance")), i.color.setRGB(...u(o, 1 - c)), i.map = o.texture ?? null, i.diffuseTransmission = c, i.diffuseTransmissionColor = new M().setRGB(...d ? u(s, c) : l(s, c)), d && (i.diffuseTransmissionColorMap = s.texture), (o.texture || d) && (i.userData.pbrtFlat = {
				color: l(o, 1 - c),
				diffuseTransmissionColor: l(s, c)
			}), i.roughness = 1, i.metalness = 0, i.specularIntensity = 0;
			break;
		}
		case "interface":
		case "none":
		case "":
			i.transmission = 1, i.ior = 1, i.roughness = 0, i.color.setRGB(1, 1, 1);
			break;
		case "mix": {
			let e = V(r, "materials")?.value || [], n = Math.max(0, Math.min(1, U(r, "amount", .5))), a = e[0] ? t.namedMaterials?.get(e[0]) : null, o = e[1] ? t.namedMaterials?.get(e[1]) : null;
			if (a && o) {
				let [e, s] = await Promise.all([ia(a, t), ia(o, t)]), c = r.amount, l = c?.type === "texture" ? await t.bakeMaterialMix?.(e, s, c.value[0]) : null;
				ra(i, e, s, l ? l.mean : n, l);
				break;
			}
			t.warn(`material "mix" — could not resolve inner materials [${e.join(", ")}], falling back to diffuse`), i.color.set(new M(.6, .6, .6));
			break;
		}
		case "subsurface":
			await Ki(i, r, t);
			break;
		case "hair":
			await ta(i, r, t);
			break;
		case "measured":
			t.warn(`material "${n}" not supported — using diffuse approximation`), a((await G(r, "reflectance", t, [
				.5,
				.5,
				.5
			])).rgb), i.roughness = 1;
			break;
		default: t.warn(`unknown material "${n}" — using neutral diffuse`), i.color.set(new M(.6, .6, .6));
	}
	let s = W(r, "normalmap", null);
	if (s && t.resolveNormalMap && (i.normalMap = await t.resolveNormalMap(s)), i.clearcoat > 0 && i.normalMap && (i.clearcoatNormalMap = i.normalMap), V(r, "displacement")?.type === "texture" && t.heightMap) {
		let e = await t.heightMap(r, "displacement");
		e && (i.bumpMap = e.map, i.bumpDistance = e.distance);
	}
	return i.roughness = Math.max(0, Math.min(1, i.roughness)), i;
}
// src/addons/archives/pbrt/BakeWorker.js?worker&inline
var aa = "const e=e=>e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055,t=4096,n=(/* @__PURE__ */ new Float64Array(257)).fill(1/0),r=/* @__PURE__ */ new Uint8Array(4097);{let i=t=>Math.round(255*e(t));for(let e=1;e<=255;e++){let t=0,r=1;for(let n=(t+r)/2;n!==t&&n!==r;n=(t+r)/2)i(n)>=e?r=n:t=n;n[e]=r}for(let e=0,i=0;e<=t;e++){for(;n[i+1]<=e/t;)i++;r[e]=i}}function i(e){if(!(e>0))return 0;if(e>=1)return 255;let i=r[e*t|0];return e>=n[i+1]?i+1:i}function a(e,t,n,r){let{width:i,height:a,channels:o,data:s}=e,c=t*i-.5,l=(1-n)*a-.5,u=Math.floor(c),d=Math.floor(l),f=c-u,p=l-d,m=(e,t)=>e>=0&&e<t?e:(e%t+t)%t,h=m(u,i),g=m(u+1,i),_=m(d,a),v=m(d+1,a);for(let e=0;e<3;e++){let t=Math.min(e,o-1),n=s[(_*i+h)*o+t]*(1-f)+s[(_*i+g)*o+t]*f,a=s[(v*i+h)*o+t]*(1-f)+s[(v*i+g)*o+t]*f;r[e]=n*(1-p)+a*p}return r}function o({terms:e,driver:t,width:n,height:r},o,{alphaOf:c=null,linear:l=!1,perChannel:u=!1}={},d,f,p,m=0){let h=e.map(()=>[0,0,0]),g=n===t.width&&r===t.height,_=g&&e.every(e=>!e.layer||e.layer===t),v=_&&t.channels===1?new s(n*r):null,y=_&&t.channels===3&&u&&!c?[0,1,2].map(()=>new s(n*r)):null,b=(v||y)&&new Uint32Array(t.data.buffer,t.data.byteOffset,t.data.length),x=v&&new Uint32Array(p.buffer,p.byteOffset,p.length>>2),S=[-1,-1,-1];for(let s=d;s<f;s++){let u=(s+.5)/r,d=(u-t.dv)/t.sv;for(let f=0;f<n;f++){let _=v?b[(r-1-s)*n+f]:0;if(v){let e=v.get(_);if(e>=0){x[(s-m)*n+f]=e;continue}}let C=((r-1-s)*n+f)*3;if(y&&(S[0]=y[0].get(b[C]),S[1]=y[1].get(b[C+1]),S[2]=y[2].get(b[C+2]),S[0]>=0&&S[1]>=0&&S[2]>=0)){let e=((s-m)*n+f)*4;p[e]=S[0],p[e+1]=S[1],p[e+2]=S[2],p[e+3]=255;continue}let w=(f+.5)/n,T=(w-t.du)/t.su;for(let i=0;i<e.length;i++){let o=e[i],c=h[i];if(o.layer===t&&g){let{channels:e,data:i}=t,a=((r-1-s)*n+f)*e;if(c[0]=i[a],c[1]=i[a+Math.min(1,e-1)],c[2]=i[a+Math.min(2,e-1)],o.tint)for(let e=0;e<3;e++)c[e]*=o.tint[e]}else if(o.layer){let e=o.layer;if(a(e,e===t?w:e.su*T+e.du,e===t?u:e.sv*d+e.dv,c),o.tint)for(let e=0;e<3;e++)c[e]*=o.tint[e]}else c[0]=o.rgb[0],c[1]=o.rgb[1],c[2]=o.rgb[2];if(o.clamp)for(let e=0;e<3;e++)c[e]=Math.min(1,Math.max(0,c[e]))}let E=o(h),D=((s-m)*n+f)*4;for(let e=0;e<3;e++){let t=Math.min(1,Math.max(0,E[e]));p[D+e]=l?Math.round(255*t):i(t)}if(p[D+3]=c?Math.round(255*Math.min(1,Math.max(0,c(h)))):255,v)v.set(_,x[(s-m)*n+f]),v.room===0&&(v=null);else if(y){for(let e=0;e<3;e++)S[e]<0&&y[e].set(b[C+e],p[D+e]);y.some(e=>e.room===0)&&(y=null)}}}}var s=class{constructor(e){let t=Math.min(18,Math.max(10,Math.ceil(Math.log2(2*e))));this.shift=32-t,this.mask=(1<<t)-1,this.keys=new Uint32Array(1<<t),this.values=new Uint32Array(1<<t),this.used=new Uint8Array(1<<t),this.room=1<<t-1}get(e){for(let t=Math.imul(e,2654435761)>>>this.shift;this.used[t];t=t+1&this.mask)if(this.keys[t]===e)return this.values[t];return-1}set(e,t){if(this.room===0)return;let n=Math.imul(e,2654435761)>>>this.shift;for(;this.used[n];)n=n+1&this.mask;this.keys[n]=e,this.values[n]=t,this.used[n]=1,this.room--}};const c=([e,t,n])=>{let r=n[0];return[e[0]+(t[0]-e[0])*r,e[1]+(t[1]-e[1])*r,e[2]+(t[2]-e[2])*r]},l=([e,t])=>[e[0]*t[0],e[1]*t[0],e[2]*t[0]],u={roughness:e=>Math.sqrt(e.reduce((e,t)=>e+Math.max(t,0),0)/e.length),\"remapped roughness\":e=>Math.sqrt(e.reduce((e,t)=>e+Math.sqrt(Math.max(t,0)),0)/e.length),height:([e])=>e};function d(e){switch(e?.op){case`first`:return([e])=>e;case`mix`:return c;case`product`:return l;case`stretch`:{let{low:t,high:n}=e;return([e])=>e.map(e=>(e-t)/(n-t))}case`scalars`:{let t=u[e.fn];if(!t)return null;let n=Array(e.count),r=[0,0,0];return e=>{for(let t=0;t<n.length;t++)n[t]=e[t][0];return r[0]=r[1]=r[2]=t(n),r}}case`channel`:return t=>t[e.term][0];case`lerp`:return t=>e.a+(e.b-e.a)*t[e.term][0];default:return null}}self.onmessage=function(e){let{plan:t,combine:n,alpha:r,linear:i,perChannel:a,j0:s,j1:c}=e.data;try{let e=new Uint8Array((c-s)*t.width*4);o(t,d(n),{alphaOf:r?d(r):null,linear:i,perChannel:a},s,c,e,s),self.postMessage({done:!0,band:e},[e.buffer])}catch(e){self.postMessage({error:String(e?.message||e||`bake failed`)})}};", oa = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", aa], { type: "text/javascript;charset=utf-8" });
function sa(e) {
	let t;
	try {
		if (t = oa && (self.URL || self.webkitURL).createObjectURL(oa), !t) throw "";
		let n = new Worker(t, {
			type: "module",
			name: e?.name
		});
		return n.addEventListener("error", () => {
			(self.URL || self.webkitURL).revokeObjectURL(t);
		}), n;
	} catch {
		return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(aa), {
			type: "module",
			name: e?.name
		});
	}
}
// src/addons/archives/pbrt/LoopSubdivision.js
function ca(e) {
	return e === 3 ? 3 / 16 : 3 / (8 * e);
}
function la(e) {
	return 1 / (e + 3 / (8 * ca(e)));
}
function ua(e, t) {
	let n = /* @__PURE__ */ new Map(), r = [], i = [], a = [], o = [], s = [], c = t.length / 3;
	for (let l = 0; l < c; l++) for (let c = 0; c < 3; c++) {
		let u = t[l * 3 + c], d = t[l * 3 + (c + 1) % 3], f = t[l * 3 + (c + 2) % 3], p = u < d ? u : d, m = u < d ? d : u, h = p * e + m, g = n.get(h);
		g === void 0 ? (n.set(h, r.length), r.push(p), i.push(m), a.push(f), o.push(-1), s.push(1)) : (o[g] < 0 && (o[g] = f), s[g]++);
	}
	let l = Array.from({ length: e }, () => []), u = Array.from({ length: e }, () => []);
	for (let e = 0; e < r.length; e++) {
		let t = r[e], n = i[e];
		l[t].push(n), l[n].push(t), s[e] === 1 && (u[t].push(n), u[n].push(t));
	}
	return {
		edgeIndex: n,
		edgeV0: r,
		edgeV1: i,
		edgeOpp0: a,
		edgeOpp1: o,
		edgeFaces: s,
		ring: l,
		boundaryRing: u
	};
}
function da(e, t, n, r, i) {
	let a = new Float64Array(e.length);
	for (let o = 0; o < n; o++) {
		let n = o * 3, s = t.boundaryRing[o];
		if (s.length === 2) {
			let t = s[0] * 3, r = s[1] * 3, o = 1 - 2 * i;
			for (let s = 0; s < 3; s++) a[n + s] = o * e[n + s] + i * (e[t + s] + e[r + s]);
			continue;
		}
		let c = t.ring[o], l = c.length;
		if (l === 0 || s.length > 0) {
			for (let t = 0; t < 3; t++) a[n + t] = e[n + t];
			continue;
		}
		let u = r(l), d = 0, f = 0, p = 0;
		for (let t = 0; t < l; t++) {
			let n = c[t] * 3;
			d += e[n], f += e[n + 1], p += e[n + 2];
		}
		let m = 1 - l * u;
		a[n] = m * e[n] + u * d, a[n + 1] = m * e[n + 1] + u * f, a[n + 2] = m * e[n + 2] + u * p;
	}
	return a;
}
function fa(e, t) {
	let n = e.length / 3, r = ua(n, t), i = r.edgeV0.length, a = da(e, r, n, ca, 1 / 8), o = new Float64Array((n + i) * 3);
	o.set(a);
	for (let t = 0; t < i; t++) {
		let i = r.edgeV0[t] * 3, a = r.edgeV1[t] * 3, s = (n + t) * 3, c = r.edgeOpp1[t];
		if (c < 0) for (let t = 0; t < 3; t++) o[s + t] = .5 * (e[i + t] + e[a + t]);
		else {
			let n = r.edgeOpp0[t] * 3, l = c * 3;
			for (let t = 0; t < 3; t++) o[s + t] = .375 * (e[i + t] + e[a + t]) + .125 * (e[n + t] + e[l + t]);
		}
	}
	let s = t.length / 3, c = new Int32Array(s * 12), l = (e, t) => n + r.edgeIndex.get((e < t ? e : t) * n + (e < t ? t : e));
	for (let e = 0; e < s; e++) {
		let n = t[e * 3], r = t[e * 3 + 1], i = t[e * 3 + 2], a = l(n, r), o = l(r, i), s = l(i, n), u = e * 12;
		c[u] = n, c[u + 1] = a, c[u + 2] = s, c[u + 3] = a, c[u + 4] = r, c[u + 5] = o, c[u + 6] = s, c[u + 7] = o, c[u + 8] = i, c[u + 9] = a, c[u + 10] = o, c[u + 11] = s;
	}
	return {
		positions: o,
		indices: c
	};
}
function pa(e, t, n, r = 2e6) {
	let i = Float64Array.from(e), a = Int32Array.from(t), o = 0;
	for (let e = 0; e < n && !(a.length / 3 * 4 > r); e++) {
		let e = fa(i, a);
		i = e.positions, a = e.indices, o++;
	}
	let s = i.length / 3, c = da(i, ua(s, a), s, la, 1 / 5);
	return {
		positions: Float32Array.from(c),
		indices: Uint32Array.from(a),
		levels: o
	};
}
function ma(e, t, n = e.length / 3) {
	let r = new Float32Array(n * 3);
	for (let n = 0; n + 2 < t.length; n += 3) {
		let i = t[n] * 3, a = t[n + 1] * 3, o = t[n + 2] * 3, s = e[a] - e[i], c = e[a + 1] - e[i + 1], l = e[a + 2] - e[i + 2], u = e[o] - e[a], d = e[o + 1] - e[a + 1], f = e[o + 2] - e[a + 2], p = c * f - l * d, m = l * u - s * f, h = s * d - c * u, g = Math.hypot(p, m, h);
		if (g !== 0) for (let e of [
			i,
			a,
			o
		]) r[e] += p / g, r[e + 1] += m / g, r[e + 2] += h / g;
	}
	return ha(r), r;
}
function ha(e) {
	for (let t = 0; t < e.length; t += 3) {
		let n = Math.hypot(e[t], e[t + 1], e[t + 2]);
		n > 0 && (e[t] /= n, e[t + 1] /= n, e[t + 2] /= n);
	}
}
var ga = (e, t) => Math.fround(e + t) / 2;
function _a(e, t, n, r) {
	let i = t[r] - t[n], a = t[r + 1] - t[n + 1], o = t[r + 2] - t[n + 2];
	return Math.hypot(e[0] * i + e[4] * a + e[8] * o, e[1] * i + e[5] * a + e[9] * o, e[2] * i + e[6] * a + e[10] * o);
}
function va(e, t, n) {
	return e > t ? e > n ? 0 : 2 : t > n ? 1 : 2;
}
function ya(e, t, n, r, i, a = 1) {
	let o = /* @__PURE__ */ new Float64Array(576), s = /* @__PURE__ */ new Float64Array(9), c = 0;
	for (let l = 0; l + 2 < t.length; l += 3 * a) {
		for (let n = 0; n < 3; n++) for (let r = 0; r < 3; r++) o[n * 3 + r] = e[t[l + n] * 3 + r];
		let u = 1;
		for (; u > 0;) {
			u--;
			for (let e = 0; e < 9; e++) s[e] = o[u * 9 + e];
			let e = _a(n, s, 0, 3), d = _a(n, s, 3, 6), f = _a(n, s, 6, 0);
			if (e < r && d < r && f < r) {
				if (++c > i) return c * Math.ceil(t.length / 3 / a) / (l / 3 / a + 1);
				continue;
			}
			let p = va(e, d, f), m = p * 3, h = (p + 1) % 3 * 3, g = (p + 2) % 3 * 3;
			if ((u + 2) * 9 > o.length) {
				let e = new Float64Array(o.length * 2);
				e.set(o), o = e;
			}
			let _ = u * 9;
			for (let e = 0; e < 3; e++) {
				let t = ga(s[m + e], s[h + e]);
				o[_ + e] = t, o[_ + 3 + e] = s[h + e], o[_ + 6 + e] = s[g + e], o[_ + 9 + e] = s[m + e], o[_ + 12 + e] = t, o[_ + 15 + e] = s[g + e];
			}
			u += 2;
		}
	}
	return c;
}
function ba(e, t, n, r, i) {
	let a = ya(e, t, n, r, i);
	if (a <= i) return {
		length: r,
		count: a
	};
	let o = Math.max(1, Math.ceil(t.length / 3 / 65536)), s = r;
	for (let c = 0; c < 16 && (a > .95 * i || a < .75 * i); c++) s = Math.max(r, s * Math.sqrt(a / (.85 * i))), a = ya(e, t, n, s, Math.ceil(2 * i / o), o) * o;
	let c;
	for (; (c = ya(e, t, n, s, i)) > i;) s *= 1.05;
	return {
		length: s,
		count: c
	};
}
var xa = class {
	constructor(e) {
		let t = 16;
		for (; t < e * 2;) t *= 2;
		this.mask = t - 1, this.lo = new Int32Array(t).fill(-1), this.hi = new Int32Array(t), this.vertex = new Int32Array(t);
	}
	slot(e, t) {
		let n = (Math.imul(e, 2654435761) ^ Math.imul(t, 2246822519)) >>> 0;
		for (n = (n ^ n >>> 15) & this.mask; this.lo[n] !== -1 && (this.lo[n] !== e || this.hi[n] !== t);) n = n + 1 & this.mask;
		return n;
	}
};
function Sa(e, { edgeLength: t, ctm: n, maxTriangles: r = 2e6 }) {
	let i = e.position.length / 3, a = e.index ?? Uint32Array.from({ length: i }, (e, t) => t), o = Math.floor(a.length / 3), s = e.position instanceof Float32Array ? e.position : Float32Array.from(e.position), { length: c, count: l } = o >= r ? {
		length: Infinity,
		count: o
	} : ba(s, a, n, t > 0 ? t : 1, r), u = i + l - o, d = new Float32Array(u * 3), f = new Float32Array(u * 3), p = new Float32Array(u * 2);
	d.set(s), f.set(e.normal ?? ma(s, a, i)), p.set(e.uv);
	let m = new Uint32Array(l * 3), h = e.faces ? new Int32Array(l) : null, g = new xa(l - o), _ = i, v = 0, y = /* @__PURE__ */ new Int32Array(192), b = [
		0,
		0,
		0
	];
	for (let t = 0; t < o; t++) {
		y[0] = a[3 * t], y[1] = a[3 * t + 1], y[2] = a[3 * t + 2];
		let r = 1;
		for (; r > 0;) {
			r--;
			let i = y[r * 3], a = y[r * 3 + 1], o = y[r * 3 + 2], s = _a(n, d, i * 3, a * 3), x = _a(n, d, a * 3, o * 3), S = _a(n, d, o * 3, i * 3);
			if (s < c && x < c && S < c) {
				if (v === m.length) throw Error(`refineMesh: built past the ${l} triangles counted`);
				h && (h[v / 3] = e.faces[t]), m[v++] = i, m[v++] = a, m[v++] = o;
				continue;
			}
			let C = va(s, x, S);
			b[0] = C === 0 ? i : C === 1 ? a : o, b[1] = C === 0 ? a : C === 1 ? o : i, b[2] = C === 0 ? o : C === 1 ? i : a;
			let w = Math.min(b[0], b[1]), T = Math.max(b[0], b[1]), E = g.slot(w, T), D = g.vertex[E];
			if (g.lo[E] === -1) {
				if (_ === u) throw Error(`refineMesh: split past the ${l} triangles counted`);
				D = _++, g.lo[E] = w, g.hi[E] = T, g.vertex[E] = D;
				let e = b[0] * 3, t = b[1] * 3, n = D * 3;
				for (let r = 0; r < 3; r++) d[n + r] = ga(d[e + r], d[t + r]), f[n + r] = f[e + r] + f[t + r];
				let r = Math.hypot(f[n], f[n + 1], f[n + 2]);
				r > 0 && (f[n] /= r, f[n + 1] /= r, f[n + 2] /= r), p[D * 2] = ga(p[b[0] * 2], p[b[1] * 2]), p[D * 2 + 1] = ga(p[b[0] * 2 + 1], p[b[1] * 2 + 1]);
			}
			if ((r + 2) * 3 > y.length) {
				let e = new Int32Array(y.length * 2);
				e.set(y), y = e;
			}
			let O = r * 3;
			y[O] = D, y[O + 1] = b[1], y[O + 2] = b[2], y[O + 3] = b[0], y[O + 4] = D, y[O + 5] = b[2], r += 2;
		}
	}
	if (v !== m.length) throw Error(`refineMesh: counted ${l} triangles, built ${v / 3}`);
	let x = (e, t) => t < e.length ? e.slice(0, t) : e;
	return {
		position: x(d, _ * 3),
		normal: x(f, _ * 3),
		uv: x(p, _ * 2),
		index: m,
		faces: h,
		edgeLength: c
	};
}
function Ca(e, t) {
	let { position: n, normal: r, uv: i } = e;
	for (let e = 0; e < n.length / 3; e++) {
		let a = t(i[2 * e], i[2 * e + 1]);
		a !== 0 && Number.isFinite(a) && (n[3 * e] += a * r[3 * e], n[3 * e + 1] += a * r[3 * e + 1], n[3 * e + 2] += a * r[3 * e + 2]);
	}
	return e.normal = ma(n, e.index, n.length / 3), e;
}
// src/addons/archives/pbrt/EqualAreaOctahedral.js
function wa(e, t, n, r) {
	let i = Math.abs(e), a = Math.abs(t), o = Math.sqrt(Math.max(0, 1 - Math.abs(n))), s = Math.max(i, a), c = s === 0 ? 0 : Math.min(i, a) / s, l = 2 / Math.PI * Math.atan(c);
	i < a && (l = 1 - l);
	let u = l * o, d = o - u;
	if (n < 0) {
		let e = d;
		d = 1 - u, u = 1 - e;
	}
	e < 0 && (d = -d), t < 0 && (u = -u), r[0] = .5 * (d + 1), r[1] = .5 * (u + 1);
}
var Ta = (() => {
	let e = /* @__PURE__ */ new Float32Array(256);
	for (let t = 0; t < 256; t++) {
		let n = t / 255;
		e[t] = n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
	}
	return e;
})();
function Ea(e, t, n, r, i, a, o, s) {
	let c = Math.min(Math.max(i * t - .5, 0), t - 1), l = Math.min(Math.max(a * n - .5, 0), n - 1), u = Math.floor(c), d = Math.floor(l), f = Math.min(u + 1, t - 1), p = Math.min(d + 1, n - 1), m = c - u, h = l - d, g = (d * t + u) * r, _ = (d * t + f) * r, v = (p * t + u) * r, y = (p * t + f) * r;
	for (let t = 0; t < 3; t++) {
		let n = s ? s[e[g + t]] : e[g + t], r = s ? s[e[_ + t]] : e[_ + t], i = s ? s[e[v + t]] : e[v + t], a = s ? s[e[y + t]] : e[y + t], c = n * (1 - m) + r * m, l = i * (1 - m) + a * m;
		o[t] = c * (1 - h) + l * h;
	}
}
function Da(e, t, n = 1, r = 0) {
	let i = r || Math.min(e.width, 4096), a = Math.max(1, i >> 1), o = new Float32Array(i * a * 4), s = t ? cr(t) : null, c = e.srgb ? Ta : null, l = [
		0,
		0,
		0
	], u = [0, 0], d = i > 1024 ? 2 : 4, f = new Float64Array(i * d), p = new Float64Array(i * d);
	for (let e = 0; e < i; e++) for (let t = 0; t < d; t++) {
		let n = ((e + (t + .5) / d) / i - .5) * 2 * Math.PI;
		f[e * d + t] = Math.cos(n), p[e * d + t] = Math.sin(n);
	}
	let m = new Float64Array(d), h = new Float64Array(d);
	for (let t = 0; t < a; t++) {
		for (let e = 0; e < d; e++) {
			let n = (1 - (t + (e + .5) / d) / a) * Math.PI;
			m[e] = Math.sin(n), h[e] = Math.cos(n);
		}
		for (let r = 0; r < i; r++) {
			let a = 0, g = 0, _ = 0, v = 0;
			for (let t = 0; t < d; t++) {
				let n = m[t], i = h[t];
				for (let t = 0; t < d; t++) {
					let o = n * f[r * d + t], m = i, h = n * p[r * d + t];
					if (s) {
						let e = s, t = e[0] * o + e[4] * m + e[8] * h, n = e[1] * o + e[5] * m + e[9] * h, r = e[2] * o + e[6] * m + e[10] * h, i = Math.hypot(t, n, r) || 1;
						o = t / i, m = n / i, h = r / i;
					}
					wa(o, m, h, u), Ea(e.data, e.width, e.height, e.channels, u[0], e.bottomUp ? 1 - u[1] : u[1], l, c), a += l[0] * n, g += l[1] * n, _ += l[2] * n, v += n;
				}
			}
			let y = v > 0 ? n / v : 0, b = (t * i + r) * 4;
			o[b] = a * y, o[b + 1] = g * y, o[b + 2] = _ * y, o[b + 3] = 1;
		}
	}
	return {
		data: o,
		width: i,
		height: a
	};
}
// src/addons/archives/pbrt/PBRTCurves.js
var Oa = 2;
function ka(e, t) {
	let n = e * e, r = n * e;
	t[0] = (1 - 3 * e + 3 * n - r) / 6, t[1] = (4 - 6 * n + 3 * r) / 6, t[2] = (1 + 3 * e + 3 * n - 3 * r) / 6, t[3] = r / 6;
}
function Aa(e, t) {
	let n = 1 - e;
	t[0] = n * n * n, t[1] = 3 * n * n * e, t[2] = 3 * n * e * e, t[3] = e * e * e;
}
function ja(e) {
	let t = Math.hypot(e[0], e[1], e[2]);
	return t > 0 && (e[0] /= t, e[1] /= t, e[2] /= t), e;
}
function Ma(e, t, n) {
	return n[0] = e[1] * t[2] - e[2] * t[1], n[1] = e[2] * t[0] - e[0] * t[2], n[2] = e[0] * t[1] - e[1] * t[0], n;
}
function Na(e, t) {
	let n = e.length / 3;
	return t === "bspline" ? n - 3 : Math.max(1, (n - 1) / 3);
}
function Pa(e, t, n, r, i, a, o) {
	let s = Math.floor(r);
	s >= n && (s = n - 1);
	let c = r - s;
	t === "bspline" ? ka(c, i) : Aa(c, i);
	let l = t === "bspline" ? s : s * 3, u = 0, d = 0, f = 0;
	for (let t = 0; t < 4; t++) {
		let n = (l + t) * 3;
		u += i[t] * e[n], d += i[t] * e[n + 1], f += i[t] * e[n + 2];
	}
	a[o] = u, a[o + 1] = d, a[o + 2] = f;
}
function Fa(e, t, n) {
	let r = [
		0,
		0,
		0,
		0
	];
	return (i) => {
		let a = i * n, o = Math.floor(a);
		o >= n && (o = n - 1), t === "bspline" ? ka(a - o, r) : Aa(a - o, r);
		let s = t === "bspline" ? o : o * 3;
		return r[0] * e[s] + r[1] * e[s + 1] + r[2] * e[s + 2] + r[3] * e[s + 3];
	};
}
function Ia(e, t, n) {
	let r = Na(e, t);
	if (r < 1) return null;
	let i = Math.max(1, Math.round(n * r)), a = new Float64Array((i + 1) * 3), o = [
		0,
		0,
		0,
		0
	];
	for (let n = 0; n <= i; n++) Pa(e, t, r, n / i * r, o, a, n * 3);
	return {
		points: a,
		count: i + 1,
		spans: r
	};
}
function La(e, t, n, r, i) {
	let a = e[t * 3], o = e[t * 3 + 1], s = e[t * 3 + 2], c = n[r * 3], l = n[r * 3 + 1], u = n[r * 3 + 2], d = n[i * 3] - c, f = n[i * 3 + 1] - l, p = n[i * 3 + 2] - u, m = d * d + f * f + p * p, h = m > 0 ? ((a - c) * d + (o - l) * f + (s - u) * p) / m : 0;
	return h = h < 0 ? 0 : h > 1 ? 1 : h, Math.hypot(a - c - h * d, o - l - h * f, s - u - h * p);
}
function Ra(e, t, n, r, i) {
	let { points: a, count: o, spans: s } = n;
	if (o < 3) return null;
	let c = new Float64Array((o - 1) * 3), l = [
		0,
		0,
		0,
		0
	], u = o - 1;
	for (let n = 0; n < u; n++) Pa(e, t, s, (n + .5) / u * s, l, c, n * 3);
	let d = 0;
	for (let e = 0; e < u; e++) d = Math.max(d, La(c, e, a, e, e + 1));
	let f = (e) => Math.max(d, r * .5 * i(e / u)), p = (e, t) => {
		for (let n = e + 1; n < t; n++) if (La(a, n, a, e, t) > f(n)) return !1;
		for (let n = e; n < t; n++) if (La(c, n, a, e, t) > f(n + .5)) return !1;
		return !0;
	}, m = new Int32Array(o), h = 0;
	m[h++] = 0;
	for (let e = 0; e < u;) {
		let t = e + 1;
		for (; t < u && p(e, t + 1);) t++;
		m[h++] = t, e = t;
	}
	return h === o ? null : m.subarray(0, h);
}
function za(e) {
	let { P: t, basis: n = "bezier", width0: r = 1, width1: i = 1, N: a = null } = e, o = Math.max(1, Math.round(e.steps ?? Oa)), s = Math.max(1, Math.round(e.sides ?? 1));
	if (!t || t.length < 12) return null;
	let c = Ia(t, n, o);
	if (!c) return null;
	let { points: l, count: u, spans: d } = c, f = e.widths ? Fa(e.widths, n, d) : (e) => r + (i - r) * e, p = e.tolerance > 0 ? Ra(t, n, c, e.tolerance, f) : null, m = p ? p.length : u, h = s >= 3 ? s : s * 2, g = new Float32Array(m * h * 3), _ = [
		0,
		0,
		0
	], v = [
		0,
		0,
		0
	], y = [
		0,
		0,
		0
	], b = [
		0,
		0,
		0
	], x = !1, S = 0;
	for (let e = 0; e < u; e++) {
		let t = Math.max(0, e - 1), n = Math.min(u - 1, e + 1);
		if (_[0] = l[n * 3] - l[t * 3], _[1] = l[n * 3 + 1] - l[t * 3 + 1], _[2] = l[n * 3 + 2] - l[t * 3 + 2], ja(_), x) {
			let e = v[0] * _[0] + v[1] * _[1] + v[2] * _[2];
			v[0] -= e * _[0], v[1] -= e * _[1], v[2] -= e * _[2], Math.hypot(v[0], v[1], v[2]) < 1e-9 && Ma(_, [
				0,
				1,
				0
			], v), ja(v);
		} else {
			if (a && a.length >= 3) v[0] = a[0], v[1] = a[1], v[2] = a[2], Ma(_, v, b), v[0] = b[0], v[1] = b[1], v[2] = b[2];
			else {
				let e = Math.abs(_[0]), t = Math.abs(_[1]), n = Math.abs(_[2]);
				Ma(_, e < t && e < n ? [
					1,
					0,
					0
				] : t < n ? [
					0,
					1,
					0
				] : [
					0,
					0,
					1
				], v);
			}
			Math.hypot(v[0], v[1], v[2]) < 1e-9 && Ma(_, [
				0,
				1,
				0
			], v), ja(v), x = !0;
		}
		if (p && p[S] !== e) continue;
		Ma(_, v, y), ja(y);
		let r = f(e / (u - 1 || 1)) * .5, i = l[e * 3], o = l[e * 3 + 1], c = l[e * 3 + 2];
		for (let e = 0; e < h; e++) {
			let t, n, a;
			if (s >= 3) {
				let r = e / s * Math.PI * 2, i = Math.cos(r), o = Math.sin(r);
				t = v[0] * i + y[0] * o, n = v[1] * i + y[1] * o, a = v[2] * i + y[2] * o;
			} else {
				let r = e < 2 ? v : y, i = e % 2 == 0 ? -1 : 1;
				t = r[0] * i, n = r[1] * i, a = r[2] * i;
			}
			let l = (S * h + e) * 3;
			g[l] = i + t * r, g[l + 1] = o + n * r, g[l + 2] = c + a * r;
		}
		S++;
	}
	let C = s, w = new Uint32Array((m - 1) * C * 6), T = 0;
	for (let e = 0; e < m - 1; e++) for (let t = 0; t < C; t++) {
		let n = s >= 3 ? t : t * 2, r = s >= 3 ? (t + 1) % s : t * 2 + 1, i = e * h + n, a = e * h + r, o = (e + 1) * h + r, c = (e + 1) * h + n;
		w[T++] = i, w[T++] = a, w[T++] = o, w[T++] = i, w[T++] = o, w[T++] = c;
	}
	return {
		positions: g,
		indices: T === w.length ? w : Dn(w, T)
	};
}
var Ba = (e, t, n, r, i, a) => {
	for (let o = 0; o < 3; o++) e[t + o] = n[r * 3 + o] + (n[i * 3 + o] - n[r * 3 + o]) * a;
};
function Va(e, t, n, r) {
	let i = new Float64Array((n.length * 3 + 1) * 3), a = t ? new Float64Array(n.length * 3 + 1) : null, o = 0;
	for (let s = 0; s < n.length; s++) {
		let [c, l, u, d] = n[s];
		if (s === 0) {
			for (let t = 0; t < 3; t++) i[t] = e[c * 3 + t];
			a && (a[0] = t[c]);
		}
		if (r === "linear") Ba(i, (o + 1) * 3, e, c, l, 1 / 3), Ba(i, (o + 2) * 3, e, c, l, 2 / 3);
		else for (let t = 0; t < 3; t++) i[(o + 1) * 3 + t] = e[c * 3 + t] + (e[l * 3 + t] - e[u * 3 + t]) / 6, i[(o + 2) * 3 + t] = e[l * 3 + t] - (e[d * 3 + t] - e[c * 3 + t]) / 6;
		for (let t = 0; t < 3; t++) i[(o + 3) * 3 + t] = e[l * 3 + t];
		a && (a[o + 1] = t[c] + (t[l] - t[c]) / 3, a[o + 2] = t[c] + (t[l] - t[c]) * 2 / 3, a[o + 3] = t[l]), o += 3;
	}
	return {
		P: i,
		widths: a,
		basis: "bezier"
	};
}
function Ha(e, t, n, r, i) {
	let a = e.length / 3, o = i === "periodic";
	if (n === "linear") {
		if (a < 2) return null;
		let n = [];
		for (let e = 0; e + 1 < a; e++) n.push([e, e + 1]);
		return o && a > 2 && n.push([a - 1, 0]), Va(e, t, n, "linear");
	}
	if (r === "bspline") return i === "pinned" ? Ua(e, t, [
		0,
		0,
		...Array.from({ length: a }, (e, t) => t),
		a - 1,
		a - 1
	], "bspline") : o ? Ua(e, t, [
		...Array.from({ length: a }, (e, t) => t),
		0,
		1,
		2
	], "bspline") : a >= 4 ? {
		P: e,
		widths: t,
		basis: "bspline"
	} : null;
	if (r === "bezier") return o ? Ua(e, t, [...Array.from({ length: a }, (e, t) => t), 0], "bezier") : a >= 4 ? {
		P: e,
		widths: t,
		basis: "bezier"
	} : null;
	if (r === "catmullRom") {
		let n = [], r = (e) => o ? (e + a) % a : Math.min(a - 1, Math.max(0, e)), s = o || i === "pinned" ? 0 : 1, c = o ? a : i === "pinned" ? a - 1 : a - 2;
		for (let e = s; e < c; e++) n.push([
			r(e),
			r(e + 1),
			r(e - 1),
			r(e + 2)
		]);
		return n.length ? Va(e, t, n, "catmullRom") : null;
	}
	return null;
}
function Ua(e, t, n, r) {
	let i = new Float64Array(n.length * 3), a = t ? new Float64Array(n.length) : null;
	return n.forEach((n, r) => {
		for (let t = 0; t < 3; t++) i[r * 3 + t] = e[n * 3 + t];
		a && (a[r] = t[n]);
	}), {
		P: i,
		widths: a,
		basis: r
	};
}
async function Wa(e, t = null) {
	let { P: n, counts: r, widths: i = null, widthMode: a = "constant", N: o = null, normalMode: s = "vertex", type: c = "cubic", basis: l = "bspline", wrap: u = "nonperiodic" } = e, d = [], f = 0, p = 0, m = 0, h = 0, g = 0;
	for (let _ = 0; _ < r.length; _++) {
		let v = r[_], y = n.subarray ? n.subarray(h * 3, (h + v) * 3) : n.slice(h * 3, (h + v) * 3), b = null, x = 1;
		if (i?.length) {
			if (a === "vertex") b = Float64Array.from({ length: v }, (e, t) => i[h + t]);
			else if (a === "uniform") x = i[_] ?? i[0];
			else if (a === "varying") {
				let e = Ka(v, c, l), t = Array.from({ length: e }, (e, t) => i[g + t] ?? i[i.length - 1]);
				g += e, b = Float64Array.from({ length: v }, (n, r) => t[Math.min(e - 1, Math.round(r / Math.max(1, v - 1) * (e - 1)))]);
			} else x = i[0];
		}
		let S = null;
		if (o?.length) {
			let e = s === "uniform" ? _ : s === "constant" ? 0 : h;
			S = [
				o[e * 3],
				o[e * 3 + 1],
				o[e * 3 + 2]
			];
		}
		let C = Ha(y, b, c, l, u), w = C && za({
			P: C.P,
			basis: C.basis,
			widths: C.widths,
			width0: x,
			width1: x,
			N: S,
			steps: e.steps,
			sides: e.sides,
			tolerance: e.tolerance
		});
		w ? (d.push(w), f += w.positions.length / 3, p += w.indices.length) : m++, h += v, t && (_ & 1023) == 1023 && await t();
	}
	return d.length === 0 ? null : {
		...await Ga(d, f, p, t),
		skipped: m
	};
}
async function Ga(e, t, n, r) {
	let i = new Float32Array(t * 3), a = new Uint32Array(n), o = 0, s = 0;
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		i.set(n.positions, o * 3);
		for (let e = 0; e < n.indices.length; e++) a[s + e] = n.indices[e] + o;
		o += n.positions.length / 3, s += n.indices.length, r && (t & 1023) == 1023 && await r();
	}
	return {
		positions: i,
		indices: a
	};
}
function Ka(e, t, n) {
	let r = t === "linear" ? e - 1 : n === "bezier" ? (e - 1) / 3 : e - 3;
	return Math.max(1, Math.round(r) + 1);
}
function qa(e, t) {
	let { P: n, counts: r, widths: i = null, widthMode: a = "constant", N: o = null, normalMode: s = "vertex", type: c = "cubic", basis: l = "bspline" } = e, u = r.reduce((e, t) => e + t, 0), d = Math.max(1, Math.ceil(u / t)), f = [];
	for (let t = 0, u = 0, p = 0; t < r.length;) {
		let m = t, h = u, g = p, _ = 0, v = 0;
		do
			_ += r[t], a === "varying" && (v += Ka(r[t], c, l)), t++;
		while (t < r.length && _ < d);
		let y = i?.length ? i[i.length - 1] : 0, b = i;
		i?.length && (b = a === "vertex" ? i.slice(h, h + _) : a === "uniform" ? Float64Array.from({ length: t - m }, (e, t) => i[m + t] ?? i[0]) : a === "varying" ? Float64Array.from({ length: v }, (e, t) => i[g + t] ?? y) : i.slice(0, 1));
		let x = o;
		o?.length && (x = s === "uniform" ? o.slice(m * 3, t * 3) : s === "constant" ? o.slice(0, 3) : o.slice(h * 3, (h + _) * 3)), f.push({
			...e,
			P: n.slice(h * 3, (h + _) * 3),
			counts: r.slice(m, t),
			widths: b,
			N: x
		}), u += _, p += v;
	}
	return f;
}
async function Ja(e, t, n, r = null) {
	let i = qa(e, n), a = await Promise.all(i.map((n) => t(n, e))), o = [], s = 0, c = 0, l = 0;
	return a.forEach((e, t) => {
		e ? (o.push(e), s += e.positions.length / 3, c += e.indices.length, l += e.skipped) : l += i[t].counts.length;
	}), o.length === 0 ? null : {
		...await Ga(o, s, c, r),
		skipped: l
	};
}
// src/addons/archives/pbrt/CurveWorker.js?worker&inline
var Ya = "const e=e=>e.byteOffset===0&&e.byteLength===e.buffer.byteLength&&typeof e.buffer.transfer==`function`&&!(typeof SharedArrayBuffer<`u`&&e.buffer instanceof SharedArrayBuffer);function t(t,n){let r=t.constructor;if(e(t))return new r(t.buffer.transfer(n*r.BYTES_PER_ELEMENT));let i=new r(n);return i.set(n<t.length?t.subarray(0,n):t),i}function n(e,t){let n=e*e,r=n*e;t[0]=(1-3*e+3*n-r)/6,t[1]=(4-6*n+3*r)/6,t[2]=(1+3*e+3*n-3*r)/6,t[3]=r/6}function r(e,t){let n=1-e;t[0]=n*n*n,t[1]=3*n*n*e,t[2]=3*n*e*e,t[3]=e*e*e}function i(e){let t=Math.hypot(e[0],e[1],e[2]);return t>0&&(e[0]/=t,e[1]/=t,e[2]/=t),e}function a(e,t,n){return n[0]=e[1]*t[2]-e[2]*t[1],n[1]=e[2]*t[0]-e[0]*t[2],n[2]=e[0]*t[1]-e[1]*t[0],n}function o(e,t){let n=e.length/3;return t===`bspline`?n-3:Math.max(1,(n-1)/3)}function s(e,t,i,a,o,s,c){let l=Math.floor(a);l>=i&&(l=i-1);let u=a-l;t===`bspline`?n(u,o):r(u,o);let d=t===`bspline`?l:l*3,f=0,p=0,m=0;for(let t=0;t<4;t++){let n=(d+t)*3;f+=o[t]*e[n],p+=o[t]*e[n+1],m+=o[t]*e[n+2]}s[c]=f,s[c+1]=p,s[c+2]=m}function c(e,t,i){let a=[0,0,0,0];return o=>{let s=o*i,c=Math.floor(s);c>=i&&(c=i-1),t===`bspline`?n(s-c,a):r(s-c,a);let l=t===`bspline`?c:c*3;return a[0]*e[l]+a[1]*e[l+1]+a[2]*e[l+2]+a[3]*e[l+3]}}function l(e,t,n){let r=o(e,t);if(r<1)return null;let i=Math.max(1,Math.round(n*r)),a=new Float64Array((i+1)*3),c=[0,0,0,0];for(let n=0;n<=i;n++)s(e,t,r,n/i*r,c,a,n*3);return{points:a,count:i+1,spans:r}}function u(e,t,n,r,i){let a=e[t*3],o=e[t*3+1],s=e[t*3+2],c=n[r*3],l=n[r*3+1],u=n[r*3+2],d=n[i*3]-c,f=n[i*3+1]-l,p=n[i*3+2]-u,m=d*d+f*f+p*p,h=m>0?((a-c)*d+(o-l)*f+(s-u)*p)/m:0;return h=h<0?0:h>1?1:h,Math.hypot(a-c-h*d,o-l-h*f,s-u-h*p)}function d(e,t,n,r,i){let{points:a,count:o,spans:c}=n;if(o<3)return null;let l=new Float64Array((o-1)*3),d=[0,0,0,0],f=o-1;for(let n=0;n<f;n++)s(e,t,c,(n+.5)/f*c,d,l,n*3);let p=0;for(let e=0;e<f;e++)p=Math.max(p,u(l,e,a,e,e+1));let m=e=>Math.max(p,r*.5*i(e/f)),h=(e,t)=>{for(let n=e+1;n<t;n++)if(u(a,n,a,e,t)>m(n))return!1;for(let n=e;n<t;n++)if(u(l,n,a,e,t)>m(n+.5))return!1;return!0},g=new Int32Array(o),_=0;g[_++]=0;for(let e=0;e<f;){let t=e+1;for(;t<f&&h(e,t+1);)t++;g[_++]=t,e=t}return _===o?null:g.subarray(0,_)}function f(e){let{P:n,basis:r=`bezier`,width0:o=1,width1:s=1,N:u=null}=e,f=Math.max(1,Math.round(e.steps??2)),p=Math.max(1,Math.round(e.sides??1));if(!n||n.length<12)return null;let m=l(n,r,f);if(!m)return null;let{points:h,count:g,spans:_}=m,v=e.widths?c(e.widths,r,_):e=>o+(s-o)*e,y=e.tolerance>0?d(n,r,m,e.tolerance,v):null,b=y?y.length:g,x=p>=3?p:p*2,S=new Float32Array(b*x*3),C=[0,0,0],w=[0,0,0],T=[0,0,0],E=[0,0,0],D=!1,O=0;for(let e=0;e<g;e++){let t=Math.max(0,e-1),n=Math.min(g-1,e+1);if(C[0]=h[n*3]-h[t*3],C[1]=h[n*3+1]-h[t*3+1],C[2]=h[n*3+2]-h[t*3+2],i(C),D){let e=w[0]*C[0]+w[1]*C[1]+w[2]*C[2];w[0]-=e*C[0],w[1]-=e*C[1],w[2]-=e*C[2],Math.hypot(w[0],w[1],w[2])<1e-9&&a(C,[0,1,0],w),i(w)}else{if(u&&u.length>=3)w[0]=u[0],w[1]=u[1],w[2]=u[2],a(C,w,E),w[0]=E[0],w[1]=E[1],w[2]=E[2];else{let e=Math.abs(C[0]),t=Math.abs(C[1]),n=Math.abs(C[2]);a(C,e<t&&e<n?[1,0,0]:t<n?[0,1,0]:[0,0,1],w)}Math.hypot(w[0],w[1],w[2])<1e-9&&a(C,[0,1,0],w),i(w),D=!0}if(y&&y[O]!==e)continue;a(C,w,T),i(T);let r=v(e/(g-1||1))*.5,o=h[e*3],s=h[e*3+1],c=h[e*3+2];for(let e=0;e<x;e++){let t,n,i;if(p>=3){let r=e/p*Math.PI*2,a=Math.cos(r),o=Math.sin(r);t=w[0]*a+T[0]*o,n=w[1]*a+T[1]*o,i=w[2]*a+T[2]*o}else{let r=e<2?w:T,a=e%2==0?-1:1;t=r[0]*a,n=r[1]*a,i=r[2]*a}let a=(O*x+e)*3;S[a]=o+t*r,S[a+1]=s+n*r,S[a+2]=c+i*r}O++}let k=p,A=new Uint32Array((b-1)*k*6),j=0;for(let e=0;e<b-1;e++)for(let t=0;t<k;t++){let n=p>=3?t:t*2,r=p>=3?(t+1)%p:t*2+1,i=e*x+n,a=e*x+r,o=(e+1)*x+r,s=(e+1)*x+n;A[j++]=i,A[j++]=a,A[j++]=o,A[j++]=i,A[j++]=o,A[j++]=s}return{positions:S,indices:j===A.length?A:t(A,j)}}const p=(e,t,n,r,i,a)=>{for(let o=0;o<3;o++)e[t+o]=n[r*3+o]+(n[i*3+o]-n[r*3+o])*a};function m(e,t,n,r){let i=new Float64Array((n.length*3+1)*3),a=t?new Float64Array(n.length*3+1):null,o=0;for(let s=0;s<n.length;s++){let[c,l,u,d]=n[s];if(s===0){for(let t=0;t<3;t++)i[t]=e[c*3+t];a&&(a[0]=t[c])}if(r===`linear`)p(i,(o+1)*3,e,c,l,1/3),p(i,(o+2)*3,e,c,l,2/3);else for(let t=0;t<3;t++)i[(o+1)*3+t]=e[c*3+t]+(e[l*3+t]-e[u*3+t])/6,i[(o+2)*3+t]=e[l*3+t]-(e[d*3+t]-e[c*3+t])/6;for(let t=0;t<3;t++)i[(o+3)*3+t]=e[l*3+t];a&&(a[o+1]=t[c]+(t[l]-t[c])/3,a[o+2]=t[c]+(t[l]-t[c])*2/3,a[o+3]=t[l]),o+=3}return{P:i,widths:a,basis:`bezier`}}function h(e,t,n,r,i){let a=e.length/3,o=i===`periodic`;if(n===`linear`){if(a<2)return null;let n=[];for(let e=0;e+1<a;e++)n.push([e,e+1]);return o&&a>2&&n.push([a-1,0]),m(e,t,n,`linear`)}if(r===`bspline`)return i===`pinned`?g(e,t,[0,0,...Array.from({length:a},(e,t)=>t),a-1,a-1],`bspline`):o?g(e,t,[...Array.from({length:a},(e,t)=>t),0,1,2],`bspline`):a>=4?{P:e,widths:t,basis:`bspline`}:null;if(r===`bezier`)return o?g(e,t,[...Array.from({length:a},(e,t)=>t),0],`bezier`):a>=4?{P:e,widths:t,basis:`bezier`}:null;if(r===`catmullRom`){let n=[],r=e=>o?(e+a)%a:Math.min(a-1,Math.max(0,e)),s=o||i===`pinned`?0:1,c=o?a:i===`pinned`?a-1:a-2;for(let e=s;e<c;e++)n.push([r(e),r(e+1),r(e-1),r(e+2)]);return n.length?m(e,t,n,`catmullRom`):null}return null}function g(e,t,n,r){let i=new Float64Array(n.length*3),a=t?new Float64Array(n.length):null;return n.forEach((n,r)=>{for(let t=0;t<3;t++)i[r*3+t]=e[n*3+t];a&&(a[r]=t[n])}),{P:i,widths:a,basis:r}}async function _(e,t=null){let{P:n,counts:r,widths:i=null,widthMode:a=`constant`,N:o=null,normalMode:s=`vertex`,type:c=`cubic`,basis:l=`bspline`,wrap:u=`nonperiodic`}=e,d=[],p=0,m=0,g=0,_=0,b=0;for(let v=0;v<r.length;v++){let x=r[v],S=n.subarray?n.subarray(_*3,(_+x)*3):n.slice(_*3,(_+x)*3),C=null,w=1;if(i?.length){if(a===`vertex`)C=Float64Array.from({length:x},(e,t)=>i[_+t]);else if(a===`uniform`)w=i[v]??i[0];else if(a===`varying`){let e=y(x,c,l),t=Array.from({length:e},(e,t)=>i[b+t]??i[i.length-1]);b+=e,C=Float64Array.from({length:x},(n,r)=>t[Math.min(e-1,Math.round(r/Math.max(1,x-1)*(e-1)))])}else w=i[0]}let T=null;if(o?.length){let e=s===`uniform`?v:s===`constant`?0:_;T=[o[e*3],o[e*3+1],o[e*3+2]]}let E=h(S,C,c,l,u),D=E&&f({P:E.P,basis:E.basis,widths:E.widths,width0:w,width1:w,N:T,steps:e.steps,sides:e.sides,tolerance:e.tolerance});D?(d.push(D),p+=D.positions.length/3,m+=D.indices.length):g++,_+=x,t&&(v&1023)==1023&&await t()}return d.length===0?null:{...await v(d,p,m,t),skipped:g}}async function v(e,t,n,r){let i=new Float32Array(t*3),a=new Uint32Array(n),o=0,s=0;for(let t=0;t<e.length;t++){let n=e[t];i.set(n.positions,o*3);for(let e=0;e<n.indices.length;e++)a[s+e]=n.indices[e]+o;o+=n.positions.length/3,s+=n.indices.length,r&&(t&1023)==1023&&await r()}return{positions:i,indices:a}}function y(e,t,n){let r=t===`linear`?e-1:n===`bezier`?(e-1)/3:e-3;return Math.max(1,Math.round(r)+1)}self.onmessage=async function(e){let{id:t,spec:n}=e.data;try{let e=await _(n),r=e?[e.positions.buffer,e.indices.buffer,e.radii?.buffer,e.uvs?.buffer].filter(Boolean):[];self.postMessage({id:t,built:e},r)}catch(e){self.postMessage({id:t,error:e.message})}};", Xa = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", Ya], { type: "text/javascript;charset=utf-8" });
function Za(e) {
	let t;
	try {
		if (t = Xa && (self.URL || self.webkitURL).createObjectURL(Xa), !t) throw "";
		let n = new Worker(t, {
			type: "module",
			name: e?.name
		});
		return n.addEventListener("error", () => {
			(self.URL || self.webkitURL).revokeObjectURL(t);
		}), n;
	} catch {
		return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(Ya), {
			type: "module",
			name: e?.name
		});
	}
}
// src/addons/archives/pbrt/RefineWorker.js?worker&inline
var Qa = "function e(e,n,r=e.length/3){let i=new Float32Array(r*3);for(let t=0;t+2<n.length;t+=3){let r=n[t]*3,a=n[t+1]*3,o=n[t+2]*3,s=e[a]-e[r],c=e[a+1]-e[r+1],l=e[a+2]-e[r+2],u=e[o]-e[a],d=e[o+1]-e[a+1],f=e[o+2]-e[a+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u,g=Math.hypot(p,m,h);if(g!==0)for(let e of[r,a,o])i[e]+=p/g,i[e+1]+=m/g,i[e+2]+=h/g}return t(i),i}function t(e){for(let t=0;t<e.length;t+=3){let n=Math.hypot(e[t],e[t+1],e[t+2]);n>0&&(e[t]/=n,e[t+1]/=n,e[t+2]/=n)}}const n=(e,t)=>Math.fround(e+t)/2;function r(e,t,n,r){let i=t[r]-t[n],a=t[r+1]-t[n+1],o=t[r+2]-t[n+2];return Math.hypot(e[0]*i+e[4]*a+e[8]*o,e[1]*i+e[5]*a+e[9]*o,e[2]*i+e[6]*a+e[10]*o)}function i(e,t,n){return e>t?e>n?0:2:t>n?1:2}function a(e,t,a,o,s,c=1){let l=/* @__PURE__ */ new Float64Array(576),u=/* @__PURE__ */ new Float64Array(9),d=0;for(let f=0;f+2<t.length;f+=3*c){for(let n=0;n<3;n++)for(let r=0;r<3;r++)l[n*3+r]=e[t[f+n]*3+r];let p=1;for(;p>0;){p--;for(let e=0;e<9;e++)u[e]=l[p*9+e];let e=r(a,u,0,3),m=r(a,u,3,6),h=r(a,u,6,0);if(e<o&&m<o&&h<o){if(++d>s)return d*Math.ceil(t.length/3/c)/(f/3/c+1);continue}let g=i(e,m,h),_=g*3,v=(g+1)%3*3,y=(g+2)%3*3;if((p+2)*9>l.length){let e=new Float64Array(l.length*2);e.set(l),l=e}let b=p*9;for(let e=0;e<3;e++){let t=n(u[_+e],u[v+e]);l[b+e]=t,l[b+3+e]=u[v+e],l[b+6+e]=u[y+e],l[b+9+e]=u[_+e],l[b+12+e]=t,l[b+15+e]=u[y+e]}p+=2}}return d}function o(e,t,n,r,i){let o=a(e,t,n,r,i);if(o<=i)return{length:r,count:o};let s=Math.max(1,Math.ceil(t.length/3/65536)),c=r;for(let l=0;l<16&&(o>.95*i||o<.75*i);l++)c=Math.max(r,c*Math.sqrt(o/(.85*i))),o=a(e,t,n,c,Math.ceil(2*i/s),s)*s;let l;for(;(l=a(e,t,n,c,i))>i;)c*=1.05;return{length:c,count:l}}var s=class{constructor(e){let t=16;for(;t<e*2;)t*=2;this.mask=t-1,this.lo=new Int32Array(t).fill(-1),this.hi=new Int32Array(t),this.vertex=new Int32Array(t)}slot(e,t){let n=(Math.imul(e,2654435761)^Math.imul(t,2246822519))>>>0;for(n=(n^n>>>15)&this.mask;this.lo[n]!==-1&&(this.lo[n]!==e||this.hi[n]!==t);)n=n+1&this.mask;return n}};function c(t,{edgeLength:a,ctm:c,maxTriangles:l=2e6}){let u=t.position.length/3,d=t.index??Uint32Array.from({length:u},(e,t)=>t),f=Math.floor(d.length/3),p=t.position instanceof Float32Array?t.position:Float32Array.from(t.position),{length:m,count:h}=f>=l?{length:1/0,count:f}:o(p,d,c,a>0?a:1,l),g=u+h-f,_=new Float32Array(g*3),v=new Float32Array(g*3),y=new Float32Array(g*2);_.set(p),v.set(t.normal??e(p,d,u)),y.set(t.uv);let b=new Uint32Array(h*3),x=t.faces?new Int32Array(h):null,S=new s(h-f),C=u,w=0,T=/* @__PURE__ */ new Int32Array(192),E=[0,0,0];for(let e=0;e<f;e++){T[0]=d[3*e],T[1]=d[3*e+1],T[2]=d[3*e+2];let a=1;for(;a>0;){a--;let o=T[a*3],s=T[a*3+1],l=T[a*3+2],u=r(c,_,o*3,s*3),d=r(c,_,s*3,l*3),f=r(c,_,l*3,o*3);if(u<m&&d<m&&f<m){if(w===b.length)throw Error(`refineMesh: built past the ${h} triangles counted`);x&&(x[w/3]=t.faces[e]),b[w++]=o,b[w++]=s,b[w++]=l;continue}let p=i(u,d,f);E[0]=p===0?o:p===1?s:l,E[1]=p===0?s:p===1?l:o,E[2]=p===0?l:p===1?o:s;let D=Math.min(E[0],E[1]),O=Math.max(E[0],E[1]),k=S.slot(D,O),A=S.vertex[k];if(S.lo[k]===-1){if(C===g)throw Error(`refineMesh: split past the ${h} triangles counted`);A=C++,S.lo[k]=D,S.hi[k]=O,S.vertex[k]=A;let e=E[0]*3,t=E[1]*3,r=A*3;for(let i=0;i<3;i++)_[r+i]=n(_[e+i],_[t+i]),v[r+i]=v[e+i]+v[t+i];let i=Math.hypot(v[r],v[r+1],v[r+2]);i>0&&(v[r]/=i,v[r+1]/=i,v[r+2]/=i),y[A*2]=n(y[E[0]*2],y[E[1]*2]),y[A*2+1]=n(y[E[0]*2+1],y[E[1]*2+1])}if((a+2)*3>T.length){let e=new Int32Array(T.length*2);e.set(T),T=e}let j=a*3;T[j]=A,T[j+1]=E[1],T[j+2]=E[2],T[j+3]=E[0],T[j+4]=A,T[j+5]=E[2],a+=2}}if(w!==b.length)throw Error(`refineMesh: counted ${h} triangles, built ${w/3}`);let D=(e,t)=>t<e.length?e.slice(0,t):e;return{position:D(_,C*3),normal:D(v,C*3),uv:D(y,C*2),index:b,faces:x,edgeLength:m}}self.onmessage=function(e){try{let t=c(e.data.mesh,e.data.options),{position:n,normal:r,uv:i,index:a,faces:o}=t;self.postMessage({refined:t},[n.buffer,r.buffer,i.buffer,a.buffer,o?.buffer].filter(Boolean))}catch(e){self.postMessage({error:e.message})}};", $a = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", Qa], { type: "text/javascript;charset=utf-8" });
function eo(e) {
	let t;
	try {
		if (t = $a && (self.URL || self.webkitURL).createObjectURL($a), !t) throw "";
		let n = new Worker(t, {
			type: "module",
			name: e?.name
		});
		return n.addEventListener("error", () => {
			(self.URL || self.webkitURL).revokeObjectURL(t);
		}), n;
	} catch {
		return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(Qa), {
			type: "module",
			name: e?.name
		});
	}
}
// src/addons/archives/pbrt/PtexWorker.js?worker&inline
var to = "/*!\nfflate - fast JavaScript compression/decompression\n<https://101arrowz.github.io/fflate>\nLicensed under MIT. https://github.com/101arrowz/fflate/blob/master/LICENSE\nversion 0.8.3\n*/\nvar e=Uint8Array,t=Uint16Array,n=Int32Array,r=new e([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),i=new e([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),a=new e([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),o=function(e,r){for(var i=new t(31),a=0;a<31;++a)i[a]=r+=1<<e[a-1];for(var o=new n(i[30]),a=1;a<30;++a)for(var s=i[a];s<i[a+1];++s)o[s]=s-i[a]<<5|a;return{b:i,r:o}},s=o(r,2),c=s.b,l=s.r;c[28]=258,l[258]=28;var u=o(i,0),d=u.b;u.r;for(var f=new t(32768),p=0;p<32768;++p){var m=(p&43690)>>1|(p&21845)<<1;m=(m&52428)>>2|(m&13107)<<2,m=(m&61680)>>4|(m&3855)<<4,f[p]=((m&65280)>>8|(m&255)<<8)>>1}for(var h=(function(e,n,r){for(var i=e.length,a=0,o=new t(n);a<i;++a)e[a]&&++o[e[a]-1];var s=new t(n);for(a=1;a<n;++a)s[a]=s[a-1]+o[a-1]<<1;var c;if(r){c=new t(1<<n);var l=15-n;for(a=0;a<i;++a)if(e[a])for(var u=a<<4|e[a],d=n-e[a],p=s[e[a]-1]++<<d,m=p|(1<<d)-1;p<=m;++p)c[f[p]>>l]=u}else for(c=new t(i),a=0;a<i;++a)e[a]&&(c[a]=f[s[e[a]-1]++]>>15-e[a]);return c}),g=new e(288),p=0;p<144;++p)g[p]=8;for(var p=144;p<256;++p)g[p]=9;for(var p=256;p<280;++p)g[p]=7;for(var p=280;p<288;++p)g[p]=8;for(var _=new e(32),p=0;p<32;++p)_[p]=5;var ee=/*#__PURE__*/ h(g,9,1),te=/*#__PURE__*/ h(_,5,1),v=function(e){for(var t=e[0],n=1;n<e.length;++n)e[n]>t&&(t=e[n]);return t},y=function(e,t,n){var r=t/8|0;return(e[r]|e[r+1]<<8)>>(t&7)&n},b=function(e,t){var n=t/8|0;return(e[n]|e[n+1]<<8|e[n+2]<<16)>>(t&7)},ne=function(e){return(e+7)/8|0},re=function(t,n,r){return(n==null||n<0)&&(n=0),(r==null||r>t.length)&&(r=t.length),new e(t.subarray(n,r))},x=[`unexpected EOF`,`invalid block type`,`invalid length/literal`,`invalid distance`,`stream finished`,`no stream handler`,,`no callback`,`invalid UTF-8 data`,`extra field too long`,`date not in range 1980-2099`,`filename too long`,`stream finishing`,`invalid zip data`],S=function(e,t,n){var r=Error(t||x[e]);if(r.code=e,Error.captureStackTrace&&Error.captureStackTrace(r,S),!n)throw r;return r},C=function(t,n,o,s){var l=t.length,u=s?s.length:0;if(!l||n.f&&!n.l)return o||new e(0);var f=!o,p=f||n.i!=2,m=n.i;f&&(o=new e(l*3));var g=function(t){var n=o.length;if(t>n){var r=new e(Math.max(n*2,t));r.set(o),o=r}},_=n.f||0,x=n.p||0,C=n.b||0,w=n.l,T=n.d,E=n.m,D=n.n,O=l*8;do{if(!w){_=y(t,x,1);var k=y(t,x+1,3);if(x+=3,!k){var A=ne(x)+4,j=t[A-4]|t[A-3]<<8,M=A+j;if(M>l){m&&S(0);break}p&&g(C+j),o.set(t.subarray(A,M),C),n.b=C+=j,n.p=x=M*8,n.f=_;continue}if(k==1)w=ee,T=te,E=9,D=5;else if(k==2){var N=y(t,x,31)+257,P=y(t,x+10,15)+4,F=N+y(t,x+5,31)+1;x+=14;for(var I=new e(F),L=new e(19),R=0;R<P;++R)L[a[R]]=y(t,x+R*3,7);x+=P*3;for(var z=v(L),B=(1<<z)-1,V=h(L,z,1),R=0;R<F;){var H=V[y(t,x,B)];x+=H&15;var A=H>>4;if(A<16)I[R++]=A;else{var U=0,W=0;for(A==16?(W=3+y(t,x,3),x+=2,U=I[R-1]):A==17?(W=3+y(t,x,7),x+=3):A==18&&(W=11+y(t,x,127),x+=7);W--;)I[R++]=U}}var G=I.subarray(0,N),K=I.subarray(N);E=v(G),D=v(K),w=h(G,E,1),T=h(K,D,1)}else S(1);if(x>O){m&&S(0);break}}p&&g(C+131072);for(var ie=(1<<E)-1,ae=(1<<D)-1,q=x;;q=x){var U=w[b(t,x)&ie],J=U>>4;if(x+=U&15,x>O){m&&S(0);break}if(U||S(2),J<256)o[C++]=J;else if(J==256){q=x,w=null;break}else{var Y=J-254;if(J>264){var R=J-257,X=r[R];Y=y(t,x,(1<<X)-1)+c[R],x+=X}var Z=T[b(t,x)&ae],Q=Z>>4;Z||S(3),x+=Z&15;var K=d[Q];if(Q>3){var X=i[Q];K+=b(t,x)&(1<<X)-1,x+=X}if(x>O){m&&S(0);break}p&&g(C+131072);var $=C+Y;if(C<K){var oe=u-K,se=Math.min(K,$);for(oe+C<0&&S(3);C<se;++C)o[C]=s[oe+C]}for(;C<$;++C)o[C]=o[C-K]}}n.l=w,n.p=q,n.b=C,n.f=_,w&&(_=1,n.m=E,n.d=T,n.n=D)}while(!_);return C!=o.length&&f?re(o,0,C):o.subarray(0,C)},w=/*#__PURE__*/ new e(0),T=function(e,t){return((e[0]&15)!=8||e[0]>>4>7||(e[0]<<8|e[1])%31)&&S(6,`invalid zlib data`),(e[1]>>5&1)==+!t&&S(6,`invalid zlib data: `+(e[1]&32?`need`:`unexpected`)+` dictionary`),(e[1]>>3&4)+2};function E(e,t){return C(e.subarray(T(e,t&&t.dictionary),-4),{i:2},t&&t.out,t&&t.dictionary)}var D=typeof TextDecoder<`u`&&/*#__PURE__*/ new TextDecoder;try{D.decode(w,{stream:!0})}catch{}const O=[1,2,2,4];function k(e,t){let n=E(e,{out:new Uint8Array(t)});if(n.length!==t)throw Error(`Ptex: a block inflated to ${n.length} bytes, not ${t}`);return n}const A=(e,t)=>!!(e.flags[t]&1);function j(e){let t=e&32768?-1:1,n=e>>10&31,r=e&1023;return n===0?t*r*2**-24:n===31?r?NaN:t*(1/0):t*(1+r/1024)*2**(n-15)}function M(e,t){let n=e.length/O[t],r=new Float32Array(n),i=new DataView(e.buffer,e.byteOffset,e.byteLength);switch(t){case 0:for(let t=0;t<n;t++)r[t]=e[t]/255;break;case 1:for(let e=0;e<n;e++)r[e]=i.getUint16(e*2,!0)/65535;break;case 2:for(let e=0;e<n;e++)r[e]=j(i.getUint16(e*2,!0));break;default:for(let e=0;e<n;e++)r[e]=i.getFloat32(e*4,!0)}return r}function N(e,t,n,r,i,a,o,s,c,l,u){let d=e.channels,f=O[e.dataType];if(i===0){let r=M(t.subarray(n,n+d*f),e.dataType);for(let e=0;e<o;e++)for(let t=0;t<a;t++)s.set(r,((u+e)*c+l+t)*d);return}let p=k(t.subarray(n,r),a*o*d*f);if(i===2&&f===1)for(let e=1;e<p.length;e++)p[e]=p[e]+p[e-1]&255;else if(i===2&&e.dataType===1){let e=0;for(let t=0;t<p.length;t+=2)e=e+(p[t]|p[t+1]<<8)&65535,p[t]=e&255,p[t+1]=e>>8}let m=M(p,e.dataType),h=a*o;for(let e=0;e<d;e++)for(let t=0;t<o;t++){let n=((u+t)*c+l)*d+e,r=e*h+t*a;for(let e=0;e<a;e++)s[n+e*d]=m[r+e]}}function P(e,t,n,r,i,a,o,s){let c=e.channels;if(i!==3){let l=new Float32Array(a*o*c);N(e,t,n,r,i,a,o,l,a,0,0),s(0,0,a,o,l);return}let l=new DataView(t.buffer,t.byteOffset,t.byteLength),u=1<<t[n],d=1<<t[n+1],f=l.getUint32(n+2,!0),p=a/u,m=o/d*p,h=new Uint32Array(k(t.subarray(n+6,n+6+f),m*4).buffer),g=new Float32Array(u*d*c),_=n+6+f;for(let n=0;n<m;n++){let r=h[n]&1073741823;N(e,t,_,_+r,h[n]>>>30,u,d,g,u,0,0),s(n%p*u,Math.floor(n/p)*d,u,d,g),_+=r}}const F=4096;function I(e){let t=[0,1,2].map(t=>{let n=/* @__PURE__ */ new Uint8Array(4097);for(let r=0;r<=F;r++){let i=r/F,a=e===null?null:e===`srgb`?i<=.04045?i/12.92:((i+.055)/1.055)**2.4:i**e[t],o=a===null?i:a<=.0031308?a*12.92:1.055*a**(1/2.4)-.055;n[r]=Math.round(o*255)}return n});return(e,n)=>t[n][Math.round(Math.min(Math.max(e,0),1)*F)]}const L=(e,t,n)=>(n*e+t)*4;function R(e,t,n,r,i,a){let o=e.channels,s=I(a),c=e=>o>=3?e:0,l=/* @__PURE__ */ new Float32Array;for(let a=0;a<e.faceCount;a++){let u=1<<n.tu[a],d=1<<n.tv[a];l.length<u*d*o&&(l=new Float32Array(u*d*o));let f=l.subarray(0,u*d*o);if(A(e,a))for(let t=0;t<u*d;t++)f.set(e.constant.subarray(a*o,a*o+o),t*o);else{f.fill(0);let n=t.level[a],r=1<<e.ulog2[a]-n,i=1<<e.vlog2[a]-n,s=r/u,c=i/d,l=1/(s*c);P(e,t.data,t.at[a],t.end[a],t.encoding[a],r,i,(e,t,n,r,i)=>{if(l===1)for(let a=0;a<r;a++)f.set(i.subarray(a*n*o,(a+1)*n*o),((t+a)*u+e)*o);else for(let a=0;a<r;a++)for(let r=0;r<n;r++){let d=(Math.floor((t+a)/c)*u+Math.floor((e+r)/s))*o,p=(a*n+r)*o;for(let e=0;e<o;e++)f[d+e]+=i[p+e]*l}})}let p=r[n.page[a]],m=e.meshType===`triangle`?z(f,u,o):f;for(let e=0;e<d;e++)for(let t=0;t<u;t++){let r=L(i,n.x[a]+t,n.y[a]+e),l=(e*u+t)*o;p[r]=s(m[l+c(0)],0),p[r+1]=s(m[l+c(1)],1),p[r+2]=s(m[l+c(2)],2),p[r+3]=255}}for(let t=0;t<e.faceCount;t++)V(e,n,r,i,t)}function z(e,t,n){let r=new Float32Array(t*t*n);for(let i=0;i<t;i++)for(let a=0;a+i<t;a++){let o=(i*t+a)*n,s=((t-1-a)*t+t-1-i)*n,c=(i*t+a)*n;for(let l=0;l<n;l++)r[c+l]=a+i<=t-2?(e[o+l]+e[s+l])/2:e[o+l]}for(let e=0;e<t;e++)for(let i=t-e;i<t;i++)r.copyWithin((e*t+i)*n,((t-1-i)*t+t-1-e)*n,((t-1-i)*t+t-e)*n);return r}function B(e,t,n,r,i){let a=e.x[t],o=e.y[t],s=1<<e.tu[t],c=1<<e.tv[t];switch(n){case 0:return[a+r,o-i];case 1:return[a+s-1+i,o+r];case 2:return[a+s-1-r,o+c-1+i];default:return[a-i,o+c-1-r]}}function V(e,t,n,r,i){let a=n[t.page[i]],o=[1<<t.tu[i],1<<t.tv[i]];for(let s=0;s<4;s++){let c=o[s&1],l=e.meshType===`quad`?e.adjFaces[i*4+s]:-1,u=s&1?e.uBorder:e.vBorder;for(let o=0;o<c;o++){let[d,f]=B(t,i,s,o,1),p=L(r,d,f);if(l>=0&&l<e.faceCount){let u=e.adjEdges[i]>>2*s&3,d=1<<(u&1?t.tv[l]:t.tu[l]),f=n[t.page[l]],m=Math.floor((c-1-o)*d/c),h=Math.max(m,Math.ceil((c-o)*d/c)-1);for(let e=0;e<3;e++){let n=0;for(let i=m;i<=h;i++){let[a,o]=B(t,l,u,i,0);n+=f[L(r,a,o)+e]}a[p+e]=Math.round(n/(h-m+1))}}else if(u===1)a[p]=a[p+1]=a[p+2]=0;else{let[e,n]=u===2?B(t,i,s+2&3,c-1-o,0):B(t,i,s,o,0);a.copyWithin(p,L(r,e,n),L(r,e,n)+3)}a[p+3]=255}}let s=t.x[i],c=t.y[i],l=o[0],u=o[1];for(let[e,t,n,i,o,d]of[[s-1,c-1,s,c-1,s-1,c],[s+l,c-1,s+l-1,c-1,s+l,c],[s+l,c+u,s+l-1,c+u,s+l,c+u-1],[s-1,c+u,s,c+u,s-1,c+u-1]]){let s=L(r,e,t),c=L(r,n,i),l=L(r,o,d);for(let e=0;e<3;e++)a[s+e]=a[c+e]+a[l+e]+1>>1;a[s+3]=255}}self.onmessage=function(e){let{info:t,blocks:n,slots:r,pages:i,size:a,power:o}=e.data;try{R(t,n,r,i,a,o),self.postMessage({})}catch(e){self.postMessage({error:e.message})}};", no = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", to], { type: "text/javascript;charset=utf-8" });
function ro(e) {
	let t;
	try {
		if (t = no && (self.URL || self.webkitURL).createObjectURL(no), !t) throw "";
		let n = new Worker(t, {
			type: "module",
			name: e?.name
		});
		return n.addEventListener("error", () => {
			(self.URL || self.webkitURL).revokeObjectURL(t);
		}), n;
	} catch {
		return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(to), {
			type: "module",
			name: e?.name
		});
	}
}
// src/addons/archives/pbrt/Ptex.js
var io = 2019914832, ao = 64, oo = 20, so = 16, co = 1073741823, lo = [
	1,
	2,
	2,
	4
], uo = 0, fo = 2, po = 3, mo = 1, ho = 1, go = 2, _o = .85, vo = 1 << 20;
function yo(e, t) {
	let n = ot(e, { out: new Uint8Array(t) });
	if (n.length !== t) throw Error(`Ptex: a block inflated to ${n.length} bytes, not ${t}`);
	return n;
}
var bo = (e, t) => (e.flags[t] & mo) !== 0;
async function xo(e) {
	let t = await e(0, 104), n = new DataView(t.buffer, t.byteOffset, t.byteLength);
	if (t.length < ao || n.getUint32(0, !0) !== io) throw Error("not a Ptex file");
	let r = n.getUint32(4, !0);
	if (r !== 1) throw Error(`Ptex version ${r} is not read`);
	let i = n.getUint32(8, !0), a = n.getUint32(12, !0);
	if (i > 1 || a > 3) throw Error(`Ptex mesh type ${i} or data type ${a} unknown`);
	let o = n.getInt32(16, !0), s = n.getUint16(20, !0), c = n.getUint16(22, !0), l = n.getUint32(24, !0), u = n.getUint32(28, !0), d = n.getUint32(32, !0), f = n.getUint32(36, !0), p = n.getUint32(40, !0);
	if (!s || !l || !c || p !== c * so) throw Error("Ptex header is inconsistent");
	let m = u >= 8 && t.length >= 72, h = m ? n.getUint16(ao, !0) : 0, g = m ? n.getUint16(68, !0) : 0, _ = ao + u, v = await e(_, _ + d + f + p), y = yo(v.subarray(0, d), l * oo), b = new DataView(y.buffer, y.byteOffset, y.byteLength), x = new Uint8Array(l), S = new Uint8Array(l), C = new Uint8Array(l), w = new Uint8Array(l), T = new Int32Array(l * 4);
	for (let e = 0; e < l; e++) {
		let t = e * oo;
		x[e] = y[t], S[e] = y[t + 1], w[e] = y[t + 2], C[e] = y[t + 3];
		for (let n = 0; n < 4; n++) T[e * 4 + n] = b.getInt32(t + 4 + n * 4, !0);
	}
	let E = Co(yo(v.subarray(d, d + f), l * s * lo[a]), a), D = [], O = new DataView(v.buffer, v.byteOffset + d + f, p), ee = _ + d + f + p;
	for (let e = 0; e < c; e++) {
		let t = Number(O.getBigUint64(e * so, !0));
		D.push({
			at: ee,
			bytes: t,
			headerBytes: O.getUint32(e * so + 8, !0),
			faces: O.getUint32(e * so + 12, !0)
		}), ee += t;
	}
	let k = new Uint32Array(l), te = (e) => bo({ flags: C }, e) ? 1 : Math.min(x[e], S[e]), ne = 0;
	for (let e = 31; e >= 0; e--) for (let t = 0; t < l; t++) te(t) === e && (k[t] = ne++);
	let re = new Float32Array(s), ie = 0;
	for (let e = 0; e < l; e++) {
		let t = 2 ** (x[e] + S[e]);
		for (let n = 0; n < s; n++) re[n] += E[e * s + n] * t;
		ie += t;
	}
	for (let e = 0; e < s; e++) re[e] /= ie;
	return {
		meshType: i === 0 ? "triangle" : "quad",
		dataType: a,
		channels: s,
		alphaChannel: o < s ? o : -1,
		faceCount: l,
		uBorder: h,
		vBorder: g,
		ulog2: x,
		vlog2: S,
		flags: C,
		adjEdges: w,
		adjFaces: T,
		constant: E,
		mean: re,
		levels: D,
		rfaceids: k
	};
}
function So(e) {
	let t = e & 32768 ? -1 : 1, n = e >> 10 & 31, r = e & 1023;
	return n === 0 ? t * r * 2 ** -24 : n === 31 ? r ? NaN : t * Infinity : t * (1 + r / 1024) * 2 ** (n - 15);
}
function Co(e, t) {
	let n = e.length / lo[t], r = new Float32Array(n), i = new DataView(e.buffer, e.byteOffset, e.byteLength);
	switch (t) {
		case 0:
			for (let t = 0; t < n; t++) r[t] = e[t] / 255;
			break;
		case 1:
			for (let e = 0; e < n; e++) r[e] = i.getUint16(e * 2, !0) / 65535;
			break;
		case 2:
			for (let e = 0; e < n; e++) r[e] = So(i.getUint16(e * 2, !0));
			break;
		default: for (let e = 0; e < n; e++) r[e] = i.getFloat32(e * 4, !0);
	}
	return r;
}
async function wo(e, t) {
	let n = new Uint32Array(yo(await t(e.at, e.at + e.headerBytes), e.faces * 4).buffer), r = 0;
	for (let t = 0; t < e.faces; t++) (n[t] & co) === co && r++;
	let i = r ? await t(e.at + e.headerBytes, e.at + e.headerBytes + r * 8) : null, a = i && new DataView(i.buffer, i.byteOffset, i.byteLength), o = new Float64Array(e.faces), s = new Float64Array(e.faces), c = e.headerBytes + r * 8;
	for (let t = 0, r = 0; t < e.faces; t++) o[t] = c, c += (n[t] & co) === co ? Number(a.getBigUint64(8 * r++, !0)) : n[t] & co, s[t] = c;
	return {
		headers: n,
		start: o,
		end: s
	};
}
async function To(e, t, n) {
	let { faceCount: r, levels: i, rfaceids: a } = e, o = new Uint8Array(r), s = new Uint8Array(r), c = new Float64Array(r), l = new Float64Array(r), u = [], d = i.map(() => []), f = new Int8Array(r).fill(-1);
	for (let t = 0; t < r; t++) bo(e, t) || (f[t] = Math.min(e.ulog2[t] - n.tu[t], e.vlog2[t] - n.tv[t], i.length - 1));
	for (let e of new Set(f)) e >= 0 && (u[e] = await wo(i[e], t));
	for (let e = 0; e < r; e++) {
		let n = f[e];
		if (n < 0) continue;
		for (; n > 0; n--) {
			let r = a[e];
			if (u[n] ??= await wo(i[n], t), r < i[n].faces && u[n].end[r] > u[n].start[r]) break;
		}
		u[n] ??= await wo(i[n], t);
		let r = n === 0 ? e : a[e];
		o[e] = n, s[e] = u[n].headers[r] >>> 30, c[e] = i[n].at + u[n].start[r], l[e] = i[n].at + u[n].end[r], d[n].push(e);
	}
	let p = [];
	for (let e of d) {
		e.sort((e, t) => c[e] - c[t]);
		let t = null;
		for (let n of e) t && c[n] - t.end <= vo ? (t.end = Math.max(t.end, l[n]), t.faces.push(n)) : p.push(t = {
			start: c[n],
			end: l[n],
			faces: [n]
		});
	}
	let m = p.reduce((e, t) => e + t.end - t.start, 0), h = new Uint8Array(m), g = 0;
	for (let e of p) {
		h.set(await t(e.start, e.end), g);
		for (let t of e.faces) l[t] += g - e.start, c[t] += g - e.start;
		g += e.end - e.start;
	}
	return {
		data: h,
		at: c,
		end: l,
		encoding: s,
		level: o
	};
}
function Eo(e, t, n, r, i, a, o, s, c, l, u) {
	let d = e.channels, f = lo[e.dataType];
	if (i === uo) {
		let r = Co(t.subarray(n, n + d * f), e.dataType);
		for (let e = 0; e < o; e++) for (let t = 0; t < a; t++) s.set(r, ((u + e) * c + l + t) * d);
		return;
	}
	let p = yo(t.subarray(n, r), a * o * d * f);
	if (i === fo && f === 1) for (let e = 1; e < p.length; e++) p[e] = p[e] + p[e - 1] & 255;
	else if (i === fo && e.dataType === 1) {
		let e = 0;
		for (let t = 0; t < p.length; t += 2) e = e + (p[t] | p[t + 1] << 8) & 65535, p[t] = e & 255, p[t + 1] = e >> 8;
	}
	let m = Co(p, e.dataType), h = a * o;
	for (let e = 0; e < d; e++) for (let t = 0; t < o; t++) {
		let n = ((u + t) * c + l) * d + e, r = e * h + t * a;
		for (let e = 0; e < a; e++) s[n + e * d] = m[r + e];
	}
}
function Do(e, t, n, r, i, a, o, s) {
	let c = e.channels;
	if (i !== po) {
		let l = new Float32Array(a * o * c);
		Eo(e, t, n, r, i, a, o, l, a, 0, 0), s(0, 0, a, o, l);
		return;
	}
	let l = new DataView(t.buffer, t.byteOffset, t.byteLength), u = 1 << t[n], d = 1 << t[n + 1], f = l.getUint32(n + 2, !0), p = a / u, m = o / d * p, h = new Uint32Array(yo(t.subarray(n + 6, n + 6 + f), m * 4).buffer), g = new Float32Array(u * d * c), _ = n + 6 + f;
	for (let n = 0; n < m; n++) {
		let r = h[n] & co;
		Eo(e, t, _, _ + r, h[n] >>> 30, u, d, g, u, 0, 0), s(n % p * u, Math.floor(n / p) * d, u, d, g), _ += r;
	}
}
var Oo = (e, t, n, r, i) => Math.min(i, bo(e, t) ? Math.min(n, 1) : Math.max(0, n - r));
function ko(e, t, n) {
	let r = 0;
	for (let i = 0; i < e.faceCount; i++) r += ((1 << Oo(e, i, e.ulog2[i], t, n)) + 2) * ((1 << Oo(e, i, e.vlog2[i], t, n)) + 2);
	return r;
}
function Ao(e, t, n, r) {
	e.sort((e, t) => t.h - e.h || t.w - e.w);
	let i = r, a = 0, o = 0, s = 0;
	for (let r of e) a + r.w > t && (o += s, a = 0, s = 0), o + r.h > t && (i++, a = o = s = 0), n(r, i, a, o), a += r.w, s = Math.max(s, r.h);
	return i - r + 1;
}
function jo(e, { pageSize: t = 4096, maxTexels: n = 256 * 2 ** 20 } = {}) {
	let r = Math.log2(t) - 1, i = t * t * _o, a = 0, o = (t) => e.reduce((e, n) => e + ko(n, t, r), 0);
	for (; a < 16 && o(a) > n * _o;) a++;
	let s = e.map((e) => ({
		page: new Uint16Array(e.faceCount),
		x: new Uint16Array(e.faceCount),
		y: new Uint16Array(e.faceCount),
		tu: new Uint8Array(e.faceCount),
		tv: new Uint8Array(e.faceCount),
		pages: [],
		texels: ko(e, a, r)
	})), c = (t) => {
		let n = e[t], i = s[t], o = [];
		for (let e = 0; e < n.faceCount; e++) i.tu[e] = Oo(n, e, n.ulog2[e], a, r), i.tv[e] = Oo(n, e, n.vlog2[e], a, r), o.push({
			file: t,
			face: e,
			w: (1 << i.tu[e]) + 2,
			h: (1 << i.tv[e]) + 2
		});
		return o;
	}, l = (e, t, n, r) => {
		let i = s[e.file];
		i.page[e.face] = t, i.x[e.face] = n + 1, i.y[e.face] = r + 1;
	}, u = e.map((e, t) => t).sort((e, t) => s[t].texels - s[e].texels), d = 0, f = [];
	for (let e of u) {
		if (s[e].texels > i) {
			d += Ao(c(e), t, l, d);
			continue;
		}
		let n = f.find((t) => t.texels + s[e].texels <= i);
		n ? (n.files.push(e), n.texels += s[e].texels) : f.push({
			files: [e],
			texels: s[e].texels
		});
	}
	for (; f.length;) {
		let e = f.shift();
		for (;;) {
			let n = e.files.flatMap(c);
			if (Ao(n.slice(), t, () => {}, 0) === 1 || e.files.length === 1) {
				d += Ao(n, t, l, d);
				break;
			}
			let r = e.files.pop();
			e.texels -= s[r].texels;
			let a = f[f.length - 1];
			a && a.texels + s[r].texels <= i ? (a.files.push(r), a.texels += s[r].texels) : f.push({
				files: [r],
				texels: s[r].texels
			});
		}
	}
	for (let e of s) e.pages = [...new Set(e.page)].sort((e, t) => e - t);
	return {
		pageSize: t,
		pageCount: d,
		reduction: a,
		files: s,
		texels: s.reduce((e, t) => e + t.texels, 0)
	};
}
var Mo = 4096;
function No(e) {
	let t = [
		0,
		1,
		2
	].map((t) => {
		let n = /* @__PURE__ */ new Uint8Array(4097);
		for (let r = 0; r <= Mo; r++) {
			let i = r / Mo, a = e === null ? null : e === "srgb" ? i <= .04045 ? i / 12.92 : ((i + .055) / 1.055) ** 2.4 : i ** e[t], o = a === null ? i : a <= .0031308 ? a * 12.92 : 1.055 * a ** (1 / 2.4) - .055;
			n[r] = Math.round(o * 255);
		}
		return n;
	});
	return (e, n) => t[n][Math.round(Math.min(Math.max(e, 0), 1) * Mo)];
}
var Po = (e, t, n) => (n * e + t) * 4;
function Fo(e, t, n, r, i, a) {
	let o = e.channels, s = No(a), c = (e) => o >= 3 ? e : 0, l = /* @__PURE__ */ new Float32Array();
	for (let a = 0; a < e.faceCount; a++) {
		let u = 1 << n.tu[a], d = 1 << n.tv[a];
		l.length < u * d * o && (l = new Float32Array(u * d * o));
		let f = l.subarray(0, u * d * o);
		if (bo(e, a)) for (let t = 0; t < u * d; t++) f.set(e.constant.subarray(a * o, a * o + o), t * o);
		else {
			f.fill(0);
			let n = t.level[a], r = 1 << e.ulog2[a] - n, i = 1 << e.vlog2[a] - n, s = r / u, c = i / d, l = 1 / (s * c);
			Do(e, t.data, t.at[a], t.end[a], t.encoding[a], r, i, (e, t, n, r, i) => {
				if (l === 1) for (let a = 0; a < r; a++) f.set(i.subarray(a * n * o, (a + 1) * n * o), ((t + a) * u + e) * o);
				else for (let a = 0; a < r; a++) for (let r = 0; r < n; r++) {
					let d = (Math.floor((t + a) / c) * u + Math.floor((e + r) / s)) * o, p = (a * n + r) * o;
					for (let e = 0; e < o; e++) f[d + e] += i[p + e] * l;
				}
			});
		}
		let p = r[n.page[a]], m = e.meshType === "triangle" ? Io(f, u, o) : f;
		for (let e = 0; e < d; e++) for (let t = 0; t < u; t++) {
			let r = Po(i, n.x[a] + t, n.y[a] + e), l = (e * u + t) * o;
			p[r] = s(m[l + c(0)], 0), p[r + 1] = s(m[l + c(1)], 1), p[r + 2] = s(m[l + c(2)], 2), p[r + 3] = 255;
		}
	}
	for (let t = 0; t < e.faceCount; t++) Ro(e, n, r, i, t);
}
function Io(e, t, n) {
	let r = new Float32Array(t * t * n);
	for (let i = 0; i < t; i++) for (let a = 0; a + i < t; a++) {
		let o = (i * t + a) * n, s = ((t - 1 - a) * t + t - 1 - i) * n, c = (i * t + a) * n;
		for (let l = 0; l < n; l++) r[c + l] = a + i <= t - 2 ? (e[o + l] + e[s + l]) / 2 : e[o + l];
	}
	for (let e = 0; e < t; e++) for (let i = t - e; i < t; i++) r.copyWithin((e * t + i) * n, ((t - 1 - i) * t + t - 1 - e) * n, ((t - 1 - i) * t + t - e) * n);
	return r;
}
function Lo(e, t, n, r, i) {
	let a = e.x[t], o = e.y[t], s = 1 << e.tu[t], c = 1 << e.tv[t];
	switch (n) {
		case 0: return [a + r, o - i];
		case 1: return [a + s - 1 + i, o + r];
		case 2: return [a + s - 1 - r, o + c - 1 + i];
		default: return [a - i, o + c - 1 - r];
	}
}
function Ro(e, t, n, r, i) {
	let a = n[t.page[i]], o = [1 << t.tu[i], 1 << t.tv[i]];
	for (let s = 0; s < 4; s++) {
		let c = o[s & 1], l = e.meshType === "quad" ? e.adjFaces[i * 4 + s] : -1, u = s & 1 ? e.uBorder : e.vBorder;
		for (let o = 0; o < c; o++) {
			let [d, f] = Lo(t, i, s, o, 1), p = Po(r, d, f);
			if (l >= 0 && l < e.faceCount) {
				let u = e.adjEdges[i] >> 2 * s & 3, d = 1 << (u & 1 ? t.tv[l] : t.tu[l]), f = n[t.page[l]], m = Math.floor((c - 1 - o) * d / c), h = Math.max(m, Math.ceil((c - o) * d / c) - 1);
				for (let e = 0; e < 3; e++) {
					let n = 0;
					for (let i = m; i <= h; i++) {
						let [a, o] = Lo(t, l, u, i, 0);
						n += f[Po(r, a, o) + e];
					}
					a[p + e] = Math.round(n / (h - m + 1));
				}
			} else if (u === ho) a[p] = a[p + 1] = a[p + 2] = 0;
			else {
				let [e, n] = u === go ? Lo(t, i, s + 2 & 3, c - 1 - o, 0) : Lo(t, i, s, o, 0);
				a.copyWithin(p, Po(r, e, n), Po(r, e, n) + 3);
			}
			a[p + 3] = 255;
		}
	}
	let s = t.x[i], c = t.y[i], l = o[0], u = o[1];
	for (let [e, t, n, i, o, d] of [
		[
			s - 1,
			c - 1,
			s,
			c - 1,
			s - 1,
			c
		],
		[
			s + l,
			c - 1,
			s + l - 1,
			c - 1,
			s + l,
			c
		],
		[
			s + l,
			c + u,
			s + l - 1,
			c + u,
			s + l,
			c + u - 1
		],
		[
			s - 1,
			c + u,
			s,
			c + u,
			s - 1,
			c + u - 1
		]
	]) {
		let s = Po(r, e, t), c = Po(r, n, i), l = Po(r, o, d);
		for (let e = 0; e < 3; e++) a[s + e] = a[c + e] + a[l + e] + 1 >> 1;
		a[s + 3] = 255;
	}
}
var zo = [
	0,
	0,
	1,
	0,
	1,
	1,
	0,
	1
];
function Bo(e, t, n, r, i, a = t.length / 2, o = null) {
	let s = e ? e.length / 3 : a / 3;
	if (o) return Vo(e, n, r, i, s, o);
	let c = new Int32Array(a).fill(-1), l = e ? Uint32Array.from(e) : Uint32Array.from({ length: s * 3 }, (e, t) => t), u = [], d = /* @__PURE__ */ new Map(), f = new Uint16Array(s), p = r.page.length, m = (e) => e >= 0 && e < p;
	for (let e = 0; e < s; e++) {
		let t = n[e];
		if (m(t)) {
			f[e] = r.page[t];
			for (let n = 0; n < 3; n++) {
				let r = l[e * 3 + n];
				if (c[r] === -1 || c[r] === t) {
					c[r] = t;
					continue;
				}
				let i = r * p + t, o = d.get(i);
				o === void 0 && (o = a + u.length, u.push(r), d.set(i, o)), l[e * 3 + n] = o;
			}
		}
	}
	let h = new Float32Array((a + u.length) * 2);
	for (let a = 0; a < s; a++) {
		let s = n[a];
		if (!m(s)) continue;
		let c = 1 << r.tu[s], u = 1 << r.tv[s];
		for (let n = 0; n < 3; n++) {
			let d = l[a * 3 + n], f = a * 3 + n, p = o ? zo[o[f] * 2] : t[e ? e[f] * 2 : f * 2], m = o ? zo[o[f] * 2 + 1] : t[e ? e[f] * 2 + 1 : f * 2 + 1];
			h[d * 2] = (r.x[s] + p * c) / i, h[d * 2 + 1] = (r.y[s] + m * u) / i;
		}
	}
	return {
		uv: h,
		index: l,
		copies: Uint32Array.from(u),
		pages: f
	};
}
function Vo(e, t, n, r, i, a) {
	let o = new Uint32Array(i * 2), s = new Uint32Array(i * 3), c = new Float32Array(i * 4), l = new Uint16Array(i), u = n.page.length;
	for (let d = 0; d < i; d++) {
		let i = t[d], f = i >= 0 && i < u;
		f && (l[d] = n.page[i]);
		let p = f ? 1 << n.tu[i] : 0, m = f ? 1 << n.tv[i] : 0;
		for (let t = 0; t < 3; t++) {
			let l = d * 3 + t, u = a[l], h = (d >> 1) * 4 + u;
			o[h] = e ? e[l] : l, s[l] = h, f && (c[h * 2] = (n.x[i] + zo[u * 2] * p) / r, c[h * 2 + 1] = (n.y[i] + zo[u * 2 + 1] * m) / r);
		}
	}
	return {
		uv: c,
		index: s,
		gather: o,
		pages: l
	};
}
function Ho(e = "gamma 2.2") {
	let t = String(e).trim().toLowerCase();
	if (t === "srgb") return "srgb";
	if (t === "linear") return [
		1,
		1,
		1
	];
	let n = Number(/^gamma\s+(\S+)$/.exec(t)?.[1]);
	return n > 0 ? [
		n,
		n,
		n
	] : null;
}
function Uo(e, t, n = 0) {
	return t === "srgb" ? e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4 : Math.max(e, 0) ** t[n];
}
var Wo = {
	char: "Int8",
	int8: "Int8",
	uchar: "Uint8",
	uint8: "Uint8",
	short: "Int16",
	int16: "Int16",
	ushort: "Uint16",
	uint16: "Uint16",
	int: "Int32",
	int32: "Int32",
	uint: "Uint32",
	uint32: "Uint32",
	float: "Float32",
	float32: "Float32",
	double: "Float64",
	float64: "Float64"
}, Go = {
	Int8: 1,
	Uint8: 1,
	Int16: 2,
	Uint16: 2,
	Int32: 4,
	Uint32: 4,
	Float32: 4,
	Float64: 8
};
function Ko(e) {
	let t = new TextDecoder().decode(e.subarray(0, Math.min(e.length, 65536))), n = t.indexOf("end_header");
	if (n < 0) return null;
	let r = [], i = null;
	for (let e of t.slice(0, n).split(/\r?\n/)) {
		let t = e.trim().split(/\s+/);
		t[0] === "format" ? i = t[1] : t[0] === "element" ? r.push({
			name: t[1],
			count: Number(t[2]),
			props: []
		}) : t[0] === "property" && r.length && r[r.length - 1].props.push(t[1] === "list" ? {
			list: !0,
			count: Wo[t[2]],
			item: Wo[t[3]],
			name: t[4]
		} : {
			type: Wo[t[1]],
			name: t[2]
		});
	}
	let a = r.find((e) => e.name === "face");
	if (!a?.props.some((e) => e.name === "face_indices")) return null;
	let o = t.indexOf("\n", n) + 1, s = new Int32Array(a.count * 2), c = 0, l = (e, t) => {
		e === 3 ? s[c++] = t : e === 4 && (s[c++] = s[c++] = t);
	};
	if (i === "ascii") {
		let t = new TextDecoder().decode(e.subarray(o)).split(/\s+/).filter(Boolean), n = 0;
		for (let e of r) for (let r = 0; r < e.count; r++) {
			let r = 0, i = 0;
			for (let a of e.props) {
				let e = Number(t[n++]);
				a.list ? (n += e, (a.name === "vertex_indices" || a.name === "vertex_index") && (r = e)) : a.name === "face_indices" && (i = e);
			}
			e === a && l(r, i);
		}
		return s.slice(0, c);
	}
	let u = i !== "binary_big_endian", d = new DataView(e.buffer, e.byteOffset, e.byteLength), f = (e) => {
		let t = d[`get${e}`].bind(d);
		return (e) => t(e, u);
	};
	for (let e of r) {
		if (e !== a && e.props.every((e) => !e.list)) {
			o += e.count * e.props.reduce((e, t) => e + Go[t.type], 0);
			continue;
		}
		let t = e.props.map((e) => ({
			list: e.list,
			size: Go[e.list ? e.item : e.type],
			count: e.list && f(e.count),
			countSize: e.list && Go[e.count],
			id: e.name === "face_indices" && f(e.type),
			vertices: e.name === "vertex_indices" || e.name === "vertex_index"
		}));
		for (let n = 0; n < e.count; n++) {
			let n = 0, r = 0;
			for (let e of t) if (e.list) {
				let t = e.count(o);
				o += e.countSize + t * e.size, e.vertices && (n = t);
			} else e.id && (r = e.id(o)), o += e.size;
			e === a && l(n, r);
		}
		if (e === a) break;
	}
	return s.slice(0, c);
}
// src/addons/archives/pbrt/PBRTSceneBuilder.js
var qo = 1 << 20, Jo = 2 << 20;
function Yo(e, t, n) {
	let r = new Uint8Array(e.width * e.height * 4);
	return Jr(e, t, n, 0, e.height, r), r;
}
var Xo = /* @__PURE__ */ new Set([
	"distant",
	"point",
	"spot"
]), Zo = [1e3, 12e3];
async function Qo(e, t, n) {
	let r = V(e, t);
	if (r?.type === "spectrum" && typeof r.value[0] == "string" && /^(stdillum|illum)-/.test(r.value[0])) return Oi(r.value[0]) || (H(e, t), [
		1,
		1,
		1
	]);
	if (r?.type === "blackbody") return ki(r.value[0]);
	if (r?.type === "spectrum" && typeof r.value[0] == "number") return ji(r.value);
	let i = (await G(e, t, n, [
		1,
		1,
		1
	])).rgb || [
		1,
		1,
		1
	];
	if (!r || r.type === "rgb" || r.type === "color" || r.type === "float") return i;
	let a = .2126 * i[0] + .7152 * i[1] + .0722 * i[2];
	return a > 0 ? i.map((e) => e / a) : i;
}
var $o = [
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
	-1,
	0,
	0,
	0,
	0,
	1
], es = 4096, ts = /* @__PURE__ */ new Set(["nanovdb", "uniformgrid"]), ns = /* @__PURE__ */ new Set([
	"interface",
	"none",
	""
]), rs = (e, t, n) => (r) => {
	let i = (r - t) * n;
	return i > 100 ? Ai(i).map((t) => t * e) : [
		0,
		0,
		0
	];
};
function is(e) {
	let t = (e, t) => {
		let n = (e + .5) / t;
		return n < .5 ? n + .5 : 1.5 - n;
	}, n = new Float32Array(e[0] * e[1] * e[2]);
	for (let r = 0, i = 0; r < e[2]; r++) for (let a = 0; a < e[1]; a++) for (let o = 0; o < e[0]; o++) n[i++] = t(o, e[0]) * t(a, e[1]) * t(r, e[2]);
	return n;
}
function as(e) {
	return e instanceof Uint32Array ? new Qe(e, 1) : ArrayBuffer.isView(e) && e.BYTES_PER_ELEMENT === 4 ? new Qe(new Uint32Array(e.buffer, e.byteOffset, e.length), 1) : new Qe(Uint32Array.from(e), 1);
}
function os(e, t) {
	if (t <= e.length) return e;
	let n = e.length || 1;
	for (; n < t;) n *= 2;
	return Dn(e, n);
}
function ss(e) {
	return e instanceof Float32Array ? e : Float32Array.from(e);
}
var cs = {
	P: 3,
	N: 3,
	S: 3,
	uv: 2,
	st: 2
};
function ls(e, t) {
	return 2 * Math.atan(t * Math.tan(e * Math.PI / 360)) * 180 / Math.PI;
}
var us = 1e3, ds = 45e6, fs = 6e6, ps = 256, ms = 4096, hs = 1e6, gs = 5e5, _s = 1e6, vs = 2, ys = {
	flat: 1,
	ribbon: 1,
	cylinder: 2
}, bs = .05, xs = 2e4, Ss = 1024 * 2 ** 20, Cs = 4096, ws = 16;
function Ts(e, t, n) {
	let r = [], i = [], a = [], o = (e, t) => {
		e.job = t, e.postMessage(...n(t));
	};
	try {
		for (let n = 0; n < t; n++) {
			let t = E(e);
			t.onmessage = (e) => {
				let n = t.job;
				t.job = null, e.data.error ? n.reject(Error(e.data.error)) : n.resolve(e.data);
				let r = a.shift();
				r ? o(t, r) : i.push(t);
			}, t.onerror = (e) => t.job?.reject(Error(e.message ?? "worker failed")), r.push(t), i.push(t);
		}
	} catch {
		return r.forEach((e) => e.terminate()), null;
	}
	return {
		size: t,
		run: (e) => new Promise((t, n) => {
			Object.assign(e, {
				resolve: t,
				reject: n
			});
			let r = i.pop();
			r ? o(r, e) : a.push(e);
		}),
		close: () => {
			for (let e of r) e.terminate(), e.job?.reject(/* @__PURE__ */ Error("workers closed"));
			for (let e of a.splice(0)) e.reject(/* @__PURE__ */ Error("workers closed"));
		}
	};
}
var Es = class {
	constructor(e, t, n) {
		this.jobs = e, this.size = t, this.pool = void 0, this.busy = 0, this.building = /* @__PURE__ */ new Map(), this.textures = Array.from({ length: n }, (e, n) => {
			let r = new be(null, t, t, Ge, $e);
			return r.colorSpace = Je, r.name = `ptex_page_${n}`, te(r, () => this.write(n), { resident: !1 }), r;
		});
	}
	async write(e) {
		this.busy++;
		try {
			let t = this._building(e), n = [];
			this.jobs.forEach((t, r) => t.slots.pages.includes(e) && n.push(r));
			let r = typeof SharedArrayBuffer < "u" && this.pool !== null ? this._pool() : null;
			return await Ds(n, r ? r.size + 2 : 1, (e) => t.written.get(e) ?? this._writeJob(e, r)), this.building.delete(e), {
				data: t.data,
				width: this.size,
				height: this.size
			};
		} finally {
			this.busy--, this._idle();
		}
	}
	_building(e) {
		let t = this.building.get(e);
		if (!t) {
			let n = this.size * this.size * 4, r = new Uint8Array(typeof SharedArrayBuffer < "u" ? new SharedArrayBuffer(n) : n);
			this.building.set(e, t = {
				data: r,
				written: /* @__PURE__ */ new Map()
			});
		}
		return t;
	}
	_writeJob(e, t) {
		let { file: n, slots: r } = this.jobs[e], i = [];
		for (let e of r.pages) i[e] = this._building(e).data;
		let a = (async () => {
			let e = await To(n.info, n.source.read, r);
			try {
				if (t) return await t.run({
					info: n.info,
					blocks: e,
					slots: r,
					pages: i,
					size: this.size,
					power: n.power
				});
			} catch {
				return this.pool?.close(), this.pool = null, Fo(n.info, await To(n.info, n.source.read, r), r, i, this.size, n.power);
			}
			Fo(n.info, e, r, i, this.size, n.power);
		})();
		for (let t of r.pages) this._building(t).written.set(e, a);
		return a;
	}
	_pool() {
		return clearTimeout(this.timer), this.pool === void 0 && (this.pool = ae() ? Ts(ro, Math.max(1, oe() - 1), (e) => [{
			info: e.info,
			blocks: e.blocks,
			slots: e.slots,
			pages: e.pages,
			size: e.size,
			power: e.power
		}, [e.blocks.data.buffer]]) : null), this.pool;
	}
	_idle() {
		this.busy > 0 || !this.pool || (this.timer = setTimeout(() => {
			this.busy > 0 || (this.pool?.close(), this.pool = void 0);
		}, 1e3), this.timer.unref?.());
	}
};
async function Ds(e, t, n) {
	let r = 0;
	await Promise.all(Array.from({ length: Math.min(t, e.length) }, async () => {
		for (; r < e.length;) await n(e[r++]);
	}));
}
function Os(e, t) {
	if (e.count !== t.count) return !1;
	for (let n = 0, r = e.count * 16; n < r; n++) if (e.matrices[n] !== t.matrices[n]) return !1;
	return !0;
}
function ks(e, t) {
	let n = Math.min(e.width, es), r = null;
	if (typeof OffscreenCanvas < "u") r = new OffscreenCanvas(n, n);
	else if (typeof document < "u") r = document.createElement("canvas"), r.width = r.height = n;
	else return null;
	try {
		let i = r.getContext("2d", { willReadFrequently: !0 });
		if (!i) return null;
		i.drawImage(e, 0, 0, n, n);
		let { data: a } = i.getImageData(0, 0, n, n);
		return {
			data: a,
			width: n,
			height: n,
			channels: 4,
			bottomUp: !1,
			srgb: t
		};
	} catch {
		return null;
	}
}
function As(e) {
	let t = e?.image;
	if (!t) return null;
	if (ArrayBuffer.isView(t.data)) return {
		data: t.data,
		width: t.width,
		height: t.height,
		channels: 4,
		topDown: e.flipY === !0,
		float: !(t.data instanceof Uint8Array || t.data instanceof Uint8ClampedArray)
	};
	let { width: n, height: r } = t;
	if (!n || !r) return null;
	let i = null;
	if (typeof OffscreenCanvas < "u") i = new OffscreenCanvas(n, r);
	else if (typeof document < "u") i = document.createElement("canvas"), i.width = n, i.height = r;
	else return null;
	try {
		let e = i.getContext("2d", { willReadFrequently: !0 });
		return e ? (e.drawImage(t, 0, 0), {
			data: e.getImageData(0, 0, n, r).data,
			width: n,
			height: r,
			channels: 4,
			topDown: !0,
			float: !1
		}) : null;
	} catch {
		return null;
	}
}
function js(e) {
	let t = W(e, "encoding", "sRGB");
	if (!/\.png$/i.test(W(e, "filename", ""))) return null;
	if (t === "linear") return (e) => e;
	let n = /^gamma\s+([\d.]+)$/.exec(t);
	return n ? (e) => e ** Number(n[1]) : null;
}
var Ms = (e) => js(e) ?? Pr;
function Ns(e) {
	return {
		su: U(e, "uscale", 1),
		sv: U(e, "vscale", 1),
		du: U(e, "udelta", 0),
		dv: U(e, "vdelta", 0)
	};
}
var Ps = /* @__PURE__ */ new Set([
	"planar",
	"spherical",
	"cylindrical"
]);
function Fs(e, t, n) {
	let r = V(e, t)?.value;
	return r && r.length >= 3 ? [
		r[0],
		r[1],
		r[2]
	] : n;
}
function Is(e, t) {
	let n = W(e, "mapping", "uv");
	if (!Ps.has(n)) return {
		...Ns(e),
		uv: null
	};
	let r = {
		type: n,
		textureFromWorld: cr(t ?? Qn())
	};
	return n === "planar" && Object.assign(r, {
		vs: Fs(e, "v1", [
			1,
			0,
			0
		]),
		vt: Fs(e, "v2", [
			0,
			1,
			0
		]),
		ds: U(e, "udelta", 0),
		dt: U(e, "vdelta", 0)
	}), r.key = JSON.stringify(r), {
		su: 1,
		sv: 1,
		du: 0,
		dv: 0,
		uv: r
	};
}
function Ls(e, { su: t, sv: n, du: r, dv: i, uv: a = null }) {
	e.repeat.set(t, n), e.offset.set(r, i), a && (e.userData.pbrtUV = a);
}
var Rs = [
	"map",
	"roughnessMap",
	"clearcoatRoughnessMap",
	"normalMap",
	"clearcoatNormalMap",
	"metalnessMap",
	"clearcoatMap",
	"specularIntensityMap"
], zs = {
	roughnessMap: ["roughness", 1],
	clearcoatRoughnessMap: ["clearcoatRoughness", 1],
	metalnessMap: ["metalness", 2],
	clearcoatMap: ["clearcoat", 0],
	specularIntensityMap: ["specularIntensity", 3]
};
function Bs({ data: e }, t) {
	let n = 0;
	for (let r = t; r < e.length; r += 3) n += e[r];
	return e.length ? n / (e.length / 3) : 0;
}
function Vs(e) {
	for (let t of Rs) if (e[t]) return e[t].userData.pbrtUV ?? null;
	return null;
}
function Hs(e, t) {
	let { array: n, itemSize: r, count: i } = e, a = new n.constructor((i + t.length) * r);
	a.set(n.subarray(0, i * r));
	for (let e = 0; e < t.length; e++) for (let o = 0; o < r; o++) a[(i + e) * r + o] = n[t[e] * r + o];
	return new A(a, r, e.normalized);
}
function Us(e, t) {
	let { array: n, itemSize: r } = e, i = new n.constructor(t.length * r);
	for (let e = 0; e < t.length; e++) for (let a = 0; a < r; a++) i[e * r + a] = n[t[e] * r + a];
	return new A(i, r, e.normalized);
}
function Ws(e, { srgb: t }) {
	let n = e?.image?.data;
	if (!ArrayBuffer.isView(n) || n instanceof Uint8Array || n instanceof Uint8ClampedArray) return e;
	let { width: r, height: i } = e.image, a = new Uint8Array(r * i * 4), o = n.length / (r * i);
	for (let e = 0; e < r * i; e++) for (let r = 0; r < 4; r++) {
		let i = r < o ? Math.min(1, Math.max(0, n[e * o + r])) : 1;
		a[e * 4 + r] = Math.round(255 * (t && r < 3 ? Fr(i) : i));
	}
	let s = new be(a, r, i, Ge);
	return s.flipY = e.flipY, s.colorSpace = t ? Je : Ie, s.wrapS = s.wrapT = qe, s.needsUpdate = !0, s;
}
function Gs({ data: e, width: t, height: n, mapping: r }, { srgb: i = !0 } = {}) {
	let a = new be(e, t, n, Ge);
	return a.colorSpace = i ? Je : Ie, a.wrapS = a.wrapT = qe, Ls(a, r), a.needsUpdate = !0, a;
}
function Ks(e, t, n) {
	let r = e.isOrthographicCamera === !0, i = r ? 1 : Math.tan(e.fov * Math.PI / 360), a = r ? 50 : 12 / i;
	return {
		enableDOF: !0,
		focusDistance: n,
		aperture: a * .001 / (2 * t),
		focalLength: a,
		apertureScale: 1,
		anamorphicRatio: 1,
		dofBlur: t / (n * i),
		autoFocusMode: "manual",
		afScreenPoint: {
			x: .5,
			y: .5
		},
		orthoHeight: r ? (e.top - e.bottom) / e.zoom : null
	};
}
var qs = /* @__PURE__ */ new Map([
	["path", "path"],
	["volpath", "path"],
	["bdpt", "bidirectional"],
	["sppm", "vcm"]
]), Js = Object.freeze({
	cameraProjection: "equirectangular",
	panoramaLonRange: [90, -270],
	panoramaLatRange: [-90, 90],
	panoramaLevelHorizon: !1
}), Ys = Object.freeze({
	type: "gaussian",
	radius: 1.5
});
function Xs(e) {
	let t = e.camera?.type === "spherical", n = t && W(e.camera.params, "mapping", "equalarea") === "equirectangular", r = t ? n ? {
		...Js,
		panoramaLonRange: [...Js.panoramaLonRange],
		panoramaLatRange: [...Js.panoramaLatRange]
	} : { cameraProjection: "equalArea" } : {}, i = qs.get(e.integrator?.type);
	i && (r.integrator = i), e.integrator?.maxdepth > 0 && (r.maxBounces = Math.round(e.integrator.maxdepth)), e.integrator?.regularize && (r.pathRegularization = !0), e.integrator?.radius > 0 && (r.mergeRadius = e.integrator.radius), e.sampler?.pixelsamples > 0 && (r.samples = Math.round(e.sampler.pixelsamples)), e.film?.resolutionGiven && (r.width = e.film.xresolution, r.height = e.film.yresolution);
	let a = e.camera ? U(e.camera.params, "shutterclose", 1) - U(e.camera.params, "shutteropen", 0) : 1, o = (a > 0 ? a : 1) * (e.film?.iso ?? 100) / 100;
	o > 0 && o !== 1 && (r.exposure = o);
	let s = e.film?.maxcomponentvalue;
	s > 0 && s < Infinity && e.integrator?.type !== "sppm" && (r.sampleClamp = s / (o > 0 ? o : 1));
	let c = e.pixelFilter === void 0 ? Ys : e.pixelFilter, l = e.integrator?.type === "bdpt" || e.integrator?.type === "sppm";
	c && c.radius > 0 && (c.type !== "box" || c.radius !== .5) && !l && Object.assign(r, {
		pixelFilter: c.type,
		pixelFilterRadius: c.radius
	});
	let u = e.film, d = u?.whiteBalance > 0 ? u.whiteBalance : u?.sensor && u.sensor !== "cie1931" ? 6500 : 0;
	return d > 0 && (r.whiteBalance = d), Object.keys(r).length ? r : null;
}
var Zs = 48;
function Qs(e) {
	let t = U(e, "radius", 1), n = U(e, "zmin", -t), r = U(e, "zmax", t), i = (e) => Math.min(t, Math.max(-t, e));
	return {
		radius: t,
		zMin: i(Math.min(n, r)),
		zMax: i(Math.max(n, r)),
		phiMax: tc(e)
	};
}
function $s(e) {
	let t = U(e, "zmin", -1), n = U(e, "zmax", 1);
	return {
		radius: U(e, "radius", 1),
		zMin: Math.min(t, n),
		zMax: Math.max(t, n),
		phiMax: tc(e)
	};
}
function ec(e) {
	return {
		radius: U(e, "radius", 1),
		inner: U(e, "innerradius", 0),
		height: U(e, "height", 0),
		phiMax: tc(e)
	};
}
var tc = (e) => Math.min(360, Math.max(0, U(e, "phimax", 360))) * Math.PI / 180;
function nc(e, t, n) {
	let r = Math.max(3, Math.ceil(Zs * e / (2 * Math.PI))), i = r + 1, a = new Float32Array(i * (t + 1) * 3), o = new Float32Array(a.length), s = new Float32Array(i * (t + 1) * 2), c = new L(), l = new L();
	for (let e = 0; e <= t; e++) for (let u = 0; u <= r; u++) {
		let d = e * i + u;
		n(u / r, e / t, c, l), c.toArray(a, d * 3), l.toArray(o, d * 3), s[d * 2] = u / r, s[d * 2 + 1] = e / t;
	}
	let u = 0;
	for (let e = 0; e < a.length; e++) u = Math.max(u, Math.abs(a[e]));
	let d = (e, t) => Math.hypot(a[e * 3] - a[t * 3], a[e * 3 + 1] - a[t * 3 + 1], a[e * 3 + 2] - a[t * 3 + 2]) > u * 1e-6, f = [];
	for (let e = 0; e < t; e++) for (let t = 0; t < r; t++) {
		let n = e * i + t, r = n + 1, a = n + i, o = a + 1;
		d(n, r) && f.push(n, r, o), d(a, o) && f.push(n, o, a);
	}
	let p = new j();
	return p.setAttribute("position", new P(a, 3)), p.setAttribute("normal", new P(o, 3)), p.setAttribute("uv", new P(s, 2)), p.setIndex(new Qe(new Uint32Array(f), 1)), p;
}
function rc(e, t) {
	let n = e.params;
	switch (e.type) {
		case "sphere": {
			let { radius: e, zMin: t, zMax: r, phiMax: i } = Qs(n);
			return {
				area: i * e * (r - t),
				uniform: !0
			};
		}
		case "cylinder": {
			let { radius: e, zMin: t, zMax: r, phiMax: i } = $s(n);
			return {
				area: i * e * (r - t),
				uniform: !0
			};
		}
		case "disk": {
			let { radius: e, inner: t, phiMax: r } = ec(n);
			return {
				area: r * .5 * (e * e - t * t),
				uniform: !0
			};
		}
	}
	let r = new F().fromArray(e.ctm), i = t.getAttribute("position"), a = t.index, o = a ? a.count : i.count, s = new L(), c = new L(), l = new L(), u = 0, d = Infinity, f = 0;
	for (let e = 0; e + 2 < o; e += 3) {
		s.fromBufferAttribute(i, a ? a.getX(e) : e).applyMatrix4(r), c.fromBufferAttribute(i, a ? a.getX(e + 1) : e + 1).applyMatrix4(r), l.fromBufferAttribute(i, a ? a.getX(e + 2) : e + 2).applyMatrix4(r);
		let t = c.sub(s).cross(l.sub(s)).length() / 2;
		u += t, d = Math.min(d, t), f = Math.max(f, t);
	}
	let p = Math.floor(o / 3);
	return {
		area: p ? u / p : 0,
		uniform: f <= d * 1.01
	};
}
var ic = 64;
function ac(e, t, n) {
	let r = new Uint8Array(e * t * 4);
	for (let i = 0; i < t; i++) for (let a = 0; a < e; a++) {
		let o = n((a + .5) / e, (i + .5) / t), s = (i * e + a) * 4;
		for (let e = 0; e < 3; e++) r[s + e] = Math.round(255 * Fr(Math.min(1, Math.max(0, o[e]))));
		r[s + 3] = 255;
	}
	return r;
}
function oc(e) {
	let t = e.clone();
	for (let n of Object.keys(e)) n in t || (t[n] = e[n]);
	return t;
}
var sc = /* @__PURE__ */ new Set([
	"dielectric",
	"interface",
	"none",
	""
]);
function cc(e) {
	let t = new j();
	for (let n in e.attributes) t.setAttribute(n, e.getAttribute(n));
	let n = e.getAttribute("normal");
	n && t.setAttribute("normal", new A(n.array.map((e) => -e), n.itemSize, n.normalized));
	let r = e.index?.array ?? null, i = new Uint32Array(r ? r.length : e.getAttribute("position").count);
	for (let e = 0; e + 2 < i.length; e += 3) i[e] = r ? r[e] : e, i[e + 1] = r ? r[e + 2] : e + 2, i[e + 2] = r ? r[e + 1] : e + 1;
	return t.setIndex(new Qe(i, 1)), t.userData = { ...e.userData }, t;
}
function lc(e, t) {
	let n = oc(e);
	return n.transparent = !0, n.opacity = e.opacity * t, n;
}
var uc = (e, { su: t, sv: n, du: r, dv: i, uv: a }) => e.repeat.x === t && e.repeat.y === n && e.offset.x === r && e.offset.y === i && Nr(e.userData.pbrtUV) === Nr(a);
function dc(e, t) {
	if (e.float || !Vr(e)) return null;
	let { data: n, width: r, height: i } = e, a = /* @__PURE__ */ new Uint8Array(256);
	for (let e = 0; e < 256; e++) a[e] = Math.round(255 * Math.min(1, Math.max(0, t(e / 255))));
	let o = new Uint8Array(r * i * 4), s = r * 4;
	for (let t = 0; t < i; t++) {
		let r = (e.topDown ? i - 1 - t : t) * s, c = t * s;
		for (let e = 0; e < s; e += 4) o[c + e] = n[r + e], o[c + e + 1] = n[r + e + 1], o[c + e + 2] = n[r + e + 2], o[c + e + 3] = a[n[r + e + 3]];
	}
	let c = new be(o, r, i, Ge);
	return c.colorSpace = Je, c.wrapS = c.wrapT = qe, c.needsUpdate = !0, c;
}
function fc(e) {
	let t = [e], n = e, r = [
		(e) => e.replace(/-renamed-\d+$/, ""),
		(e) => e.replace(/\d+$/, ""),
		(e) => e.replace(/_Color$/i, ""),
		(e) => e.replace(/\d+$/, "")
	];
	for (let e of r) {
		let r = e(n);
		r !== n && r && t.push(n = r);
	}
	return t;
}
function pc(e, t) {
	let n = /* @__PURE__ */ new Set([...Object.keys(e.params), ...Object.keys(t.params)]);
	n.delete("portal");
	for (let r of n) if (JSON.stringify(e.params[r]) !== JSON.stringify(t.params[r])) return !1;
	return String(e.ctm) === String(t.ctm);
}
function mc(e, t) {
	let n = As(e);
	if (!n || !(n.width > 0) || !(n.height > 0)) return null;
	let { data: r, width: i, height: a, topDown: o, float: s } = n, c = r.length / (i * a);
	if (!Number.isInteger(c) || c < 3) return null;
	let l = (e) => r[e];
	r instanceof Uint16Array ? l = (e) => xe.fromHalfFloat(r[e]) : s || (l = (e) => Ta[r[e]]);
	let u = o ? (e) => a - 1 - e : (e) => e, d = (e, n, r) => l((u(n) * i + (e % i + i) % i) * c + r) * t;
	return {
		width: i,
		height: a,
		read(e, t, n) {
			let r = e * i - .5, o = Math.min(a - 1, Math.max(0, t * a - .5)), s = Math.floor(r), c = Math.floor(o), l = Math.min(a - 1, c + 1), u = r - s, f = o - c;
			for (let e = 0; e < 3; e++) {
				let t = d(s, c, e) * (1 - u) + d(s + 1, c, e) * u, r = d(s, l, e) * (1 - u) + d(s + 1, l, e) * u;
				n[e] = t * (1 - f) + r * f;
			}
		}
	};
}
function hc(e, t) {
	let n = [];
	for (let { texture: r, gain: i, name: a } of e) {
		let e = mc(r, i);
		e ? n.push(e) : t(`infinite light ${a}: its pixels cannot be read back here, so it is left out of the environment`);
	}
	if (n.length === 0) return e[0].texture;
	let { width: r, height: i } = n.reduce((e, t) => t.width * t.height > e.width * e.height ? t : e, {
		width: 0,
		height: 0
	}), a = new Float32Array(r * i * 4), o = [
		0,
		0,
		0
	];
	for (let e = 0; e < i; e++) for (let t = 0; t < r; t++) {
		let s = (e * r + t) * 4;
		for (let c of n) c.read((t + .5) / r, (e + .5) / i, o), a[s] += o[0], a[s + 1] += o[1], a[s + 2] += o[2];
		a[s + 3] = 1;
	}
	let s = new be(a, r, i, Ge, Te);
	return s.mapping = Ce, s.minFilter = je, s.magFilter = je, s.needsUpdate = !0, s;
}
var gc = class {
	constructor(e = {}) {
		this.maxTriangles = e.maxTriangles ?? ds, this.maxPlacements = e.maxPlacements ?? fs, this.mergeShapesAbove = e.mergeShapesAbove ?? ps, this.curveSteps = e.curveSteps ?? vs, this.curveSides = e.curveSides ?? null, this.curveTolerance = e.curveTolerance ?? bs, this.ptexMemory = e.ptexMemory ?? Ss, this.displacementTriangles = e.displacementTriangles ?? hs, this.ptexPageSize = e.ptexPageSize ?? Cs, this.resolvePtex = e.resolvePtex || (async () => null), this.resolvePLY = e.resolvePLY || (async () => null), this.resolveImage = e.resolveImage || (async () => null), this.resolveEnvironment = e.resolveEnvironment || e.resolveImage || (async () => null), this.resolveFile = e.resolveFile || (async () => null), this.convertHandedness = e.convertHandedness === !0, this.missingUV = e.missingUV ?? "triangle", this._usage = e.usage ?? null, this.pause = e.pause ?? null, this._shapesDone = 0, this._shapeTotal = 0, this.warnings = [], this.report = [], this._materialCache = /* @__PURE__ */ new Map(), this._textureCache = /* @__PURE__ */ new Map(), this._geometryCache = /* @__PURE__ */ new Map(), this._materialBySignature = /* @__PURE__ */ new Map(), this._noUVMaterials = /* @__PURE__ */ new Map(), this._plyCache = /* @__PURE__ */ new Map(), this._imageCache = /* @__PURE__ */ new Map(), this._heldImages = /* @__PURE__ */ new Map(), this._termCache = /* @__PURE__ */ new Map(), this._layers = /* @__PURE__ */ new Map(), this._layerIds = /* @__PURE__ */ new Map(), this._floatMaps = /* @__PURE__ */ new Map(), this._emissionMeans = /* @__PURE__ */ new WeakMap(), this._mediumMaterials = /* @__PURE__ */ new Map(), this._mediumWarnings = /* @__PURE__ */ new Set(), this._alphaMaterials = /* @__PURE__ */ new Map(), this._mappings = /* @__PURE__ */ new Map(), this._oneUVSets = /* @__PURE__ */ new WeakMap(), this._uvWarnings = /* @__PURE__ */ new Set(), this._faceIndices = /* @__PURE__ */ new WeakMap(), this._ptexCorners = /* @__PURE__ */ new WeakMap(), this._ptexFiles = /* @__PURE__ */ new Map(), this._ptexMaps = /* @__PURE__ */ new WeakMap(), this._ptexGeometries = /* @__PURE__ */ new WeakMap(), this._ptexMaterials = /* @__PURE__ */ new WeakMap();
	}
	warn(e) {
		this.warnings.push(e);
	}
	_tick() {
		return this.pause ? this.pause(this._shapesDone, this._shapeTotal) : null;
	}
	async build(e) {
		try {
			return await this._build(e);
		} finally {
			this.closePools();
		}
	}
	closePools() {
		this._curvePool?.close(), this._curvePool = void 0, this._refinePool?.close(), this._refinePool = null, this._bakePool?.close(), this._bakePool = null;
	}
	async _build(e) {
		this.ir = e, this._splitDirectionMix(e), this._keepShapes = /* @__PURE__ */ new Set();
		for (let { name: t } of e.animatedInstances ?? []) for (let n of e.objects.get(t) ?? []) this._keepShapes.add(n), this._usage?.open(n.params, `Shape ${n.type}`, "alpha");
		this._plyUsers = /* @__PURE__ */ new Map(), this._plyHeld = /* @__PURE__ */ new Set();
		for (let t of e.shapes) if (t?.type === "plymesh") {
			let e = W(t.params, "filename", null);
			this._plyUsers.set(e, (this._plyUsers.get(e) ?? 0) + 1);
		}
		for (let t of e.objects.values()) for (let e of t) e.type === "plymesh" && this._plyHeld.add(W(e.params, "filename", null));
		let t = (e) => e?.type === "plymesh" && e.params.displacement && !e.interior && !e.exterior && this._buildGeometry(e).catch(() => {});
		e.shapes.forEach(t);
		for (let [n, r] of e.instances) r.count > 0 && e.objects.get(n)?.forEach(t);
		this._recoveredColors = 0, this._missingPtex = [], this.reportedMeshes = 0, this.triangleCount = 0, this.placementCount = 0, this.skippedForBudget = 0, this._countedGeometries = /* @__PURE__ */ new WeakSet();
		let n = new De();
		n.name = "PBRTScene", this._batches = e.shapes.length >= this.mergeShapesAbove ? /* @__PURE__ */ new Map() : null, this._mergedBatches = 0, this.mergedShapes = 0, this.droppedNoTemplate = 0, this._animated = [], this._shapesDone = 0, this._shapeTotal = e.shapes.length;
		for (let t of e.instances.keys()) this._shapeTotal += e.objects.get(t)?.length ?? 0;
		await this._preparePtex(e), await this._gridMediumVolumes(e, n);
		for (let t = 0; t < e.shapes.length; t++) {
			if (this._overBudget()) {
				this.skippedForBudget += e.shapes.length - t;
				break;
			}
			this._shapesDone++, await this._tick();
			let r = e.shapes[t];
			if ((this._volumeMedia.has(r.interior) || this._volumeMedia.has(r.exterior)) && ns.has(r.material?.type ?? "diffuse")) {
				r.type === "plymesh" && this._lastPlyUse(W(r.params, "filename", null));
				continue;
			}
			let [i, a] = await Promise.all([this._batches && !r.shared && !this._geometryCache.has(r) ? this._createGeometry(r) : this._buildGeometry(r), this._getMaterial(r)]);
			if (!i) continue;
			let o = r.areaLight ? this._poweredMaterial(r, i, a) : a;
			if (this._batches && !r.motion && !r.shared && i.getAttribute("position").count <= ms) {
				this._mergeShape(r, i, o, n), e.shapes[t] = null;
				continue;
			}
			r.type === "plymesh" && this._plyHeld.add(W(r.params, "filename", null));
			let s = this._surfaceParts(i, o, r.ctm);
			for (let e = 0; e < s.length; e++) {
				let i = this._meshFromGeometry(r, s[e].geometry, s[e].material, r.ctm, s.length > 1 ? `shape_${t}_${e}` : `shape_${t}`);
				i && (n.add(i), r.motion && this._animate(i, r.motion));
			}
		}
		if (this._batches) {
			for (let e of this._batches.values()) this._flushBatch(e[0], n), this._flushBatch(e[1], n);
			this._batches = null;
		}
		await this._buildInstances(e, n), await this._buildAnimatedPlacements(e, n), this.skippedForBudget > 0 && this.warn(`stopped at ${this.triangleCount.toLocaleString()} stored triangles (budget ${this.maxTriangles.toLocaleString()}) and ${this.placementCount.toLocaleString()} placements (budget ${this.maxPlacements.toLocaleString()}); ${this.skippedForBudget.toLocaleString()} placement(s) skipped`);
		let r = null;
		e.camera && (r = this._buildCamera(e.camera, e.film), r && n.add(r));
		let i = e.animation ? this._buildClip(e, r) : [];
		for (let t of e.lights) this._usage?.open(t.params, `LightSource ${t.type}`);
		let a = await this._buildEnvironment(e.lights);
		return await this._buildLamps(e.lights, n), this._reportUnsupportedLights(e.lights), this._missingPtex.length > 0 && this.warn(`${this._missingPtex.length} Ptex file(s) not found or unreadable (${this._missingPtex.slice(0, 3).join(", ")}${this._missingPtex.length > 3 ? ", …" : ""}) — untextured`), this._recoveredColors > 0 && this.warn(`${this._recoveredColors} unreadable texture(s) fell back to the like-named material's colour`), n.traverse((e) => {
			e.isMesh && !e.geometry.getAttribute("uv") && (e.geometry.userData.missingUV = this.missingUV);
		}), {
			group: n,
			camera: r,
			environment: a,
			animations: i,
			render: Xs(e),
			report: this.report,
			meshCount: this.reportedMeshes,
			triangleCount: this.triangleCount,
			placementCount: this.placementCount,
			mergedShapes: this.mergedShapes,
			droppedNoTemplate: this.droppedNoTemplate,
			skippedForBudget: this.skippedForBudget,
			ptex: this.ptexStats ?? null,
			warnings: this.warnings.concat(e.warnings || [])
		};
	}
	_overBudget() {
		return this.triangleCount >= this.maxTriangles || this.placementCount >= this.maxPlacements;
	}
	_accountGeometry(e) {
		let t = e.index ? e.index.count / 3 : e.getAttribute("position").count / 3;
		return this._countedGeometries.has(e) || (this._countedGeometries.add(e), this.triangleCount += t), t;
	}
	async _buildInstances(e, t) {
		let n = 0;
		e.skippedInstances > 0 && (this.skippedForBudget += e.skippedInstances);
		let r = /* @__PURE__ */ new Float64Array(16), i = new F(), a = /* @__PURE__ */ new Map(), o = (e, o, s, c, l, u, d) => {
			let f = c ? Array.prototype.join.call(c, ",") : "", m = a.get(e);
			m || a.set(e, m = /* @__PURE__ */ new Map());
			let h = m.get(f), g = Math.max(0, this.maxPlacements - this.placementCount), _ = h ? h.count : Math.min(e.count, g);
			if (!h && _ < e.count && (this.skippedForBudget += e.count - _), _ === 0) return;
			let v = new ke(o, s, _);
			if (v.name = `instance_${n++}`, v.frustumCulled = !1, h) v.instanceMatrix = h.attribute;
			else {
				for (let t = 0; t < _; t++) {
					if (c) er(r, e.matrices, t * 16, c);
					else for (let n = 0; n < 16; n++) r[n] = e.matrices[t * 16 + n];
					v.setMatrixAt(t, i.fromArray(this.convertHandedness ? B($o, r) : r));
				}
				v.instanceMatrix.needsUpdate = !0, m.set(f, {
					attribute: v.instanceMatrix,
					count: _
				}), this.placementCount += _;
			}
			p(v), t.add(v), this.reportedMeshes += _, this.report.length < us && this.report.push({
				mesh: `${v.name} ×${_}`,
				shape: l,
				material: u,
				color: "#" + s.color.getHexString(),
				map: s.map ? "yes" : "-",
				uv: o.getAttribute("uv") ? "yes" : "NO",
				normals: o.getAttribute("normal") ? "yes" : "NO",
				emissive: s.emissiveIntensity > 0 ? `#${s.emissive.getHexString()}×${s.emissiveIntensity}` : "-",
				size: "instanced",
				tris: d
			});
		}, s = (e, t) => {
			t && t.triangles > 0 && o(e, this._batchGeometry(t), t.material, null, "merged", "-", t.triangles);
		};
		for (let { name: n, list: r, template: i } of this._samePlacementGroups(e)) {
			if (!i) {
				this.droppedNoTemplate += r.count, this.warn(`ObjectInstance "${n}" has no template — ${r.count.toLocaleString()} placement(s) dropped`);
				continue;
			}
			let e = 0;
			for (let t of i) t.type !== "plymesh" && !t.shared && e++;
			let a = e >= 2 ? /* @__PURE__ */ new Map() : null;
			for (let e of i) {
				if (this._shapesDone++, this._overBudget()) {
					this.skippedForBudget += r.count;
					continue;
				}
				await this._tick();
				let [i, c] = await Promise.all([this._buildGeometry(e), this._getMaterial(e)]);
				if (!i) continue;
				let l = i, u = e.relativeCTM || e.ctm, d = this._ptexSplit(l, c);
				if (d) {
					for (let t of d) o(r, t.geometry, t.material, u, e.type, e.material?.type || "diffuse", this._accountGeometry(t.geometry));
					continue;
				}
				if (Vs(c)) {
					if (this._placeMapped(r, e, l, c, u, t, n)) continue;
					l = this._mappedGeometry(l, c, er(Array(16), r.matrices, 0, u));
				} else if (a && e.type !== "plymesh" && !e.shared && l.getAttribute("position").count <= ms) {
					this._geometryCache.delete(e);
					let t = this._appendToBatch(a, e, l, c, u);
					this._releaseMerged(e, l), s(r, t);
					continue;
				}
				let f = this._accountGeometry(l), p = this._materialForGeometry(e, l, c, `instances_${n}`);
				o(r, l, p, u, e.type, e.material?.type || "diffuse", f);
			}
			if (a) for (let e of a.values()) s(r, e[0]), s(r, e[1]);
			En(r.matrices), En(r.matricesEnd);
		}
	}
	_placeMapped(e, t, n, r, i, a, o) {
		let s = (n.index ? n.index.count : n.getAttribute("position").count) / 3;
		if (e.count * s > _s) return this.warn(`ObjectInstance "${o}": its ${e.count.toLocaleString()} copies share the first one's uv from a position-mapped texture`), !1;
		let c = 0;
		for (; c < e.count && !this._overBudget(); c++) {
			let s = er(Array(16), e.matrices, c * 16, i);
			a.add(this._meshFromGeometry(t, this._mappedGeometry(n, r, s), r, s, `instances_${o}_${c}`));
		}
		return this.skippedForBudget += e.count - c, !0;
	}
	_samePlacementGroups(e) {
		let t = [], n = /* @__PURE__ */ new Map();
		for (let [r, i] of e.instances) {
			let a = e.objects.get(r);
			if (!a || i.matricesEnd) {
				t.push({
					name: r,
					list: i,
					template: a
				});
				continue;
			}
			let o = `${i.count}:${Array.prototype.join.call(i.matrices.subarray(0, 16), ",")}`, s = n.get(o);
			s || n.set(o, s = []);
			let c = s.find((e) => Os(e.list, i));
			if (c) {
				c.template === e.objects.get(c.name) && (c.template = c.template.slice());
				for (let e of a) c.template.push(e);
				En(i.matrices);
				continue;
			}
			let l = {
				name: r,
				list: i,
				template: a
			};
			s.push(l), t.push(l);
		}
		return t;
	}
	async _buildAnimatedPlacements(e, t) {
		let n = e.animatedInstances ?? [];
		for (let r = 0; r < n.length; r++) {
			let { name: i, motion: a } = n[r], o = e.objects.get(i);
			if (!o) {
				this.droppedNoTemplate++;
				continue;
			}
			if (this._overBudget()) {
				this.skippedForBudget += n.length - r;
				break;
			}
			let s = new De();
			s.name = `placement_${r}`;
			let c = Array.from(a.matrices.subarray(0, 16));
			new F().fromArray(this.convertHandedness ? B($o, c) : c).decompose(s.position, s.quaternion, s.scale);
			for (let e = 0; e < o.length; e++) {
				let t = o[e], [n, r] = await Promise.all([this._buildGeometry(t), this._getMaterial(t)]);
				if (!n) continue;
				let i = t.relativeCTM || t.ctm;
				for (let a of this._surfaceParts(n, r, B(c, i))) {
					let n = this._meshFromGeometry(t, a.geometry, a.material, i, `${s.name}_${e}`, !0);
					n && s.add(n);
				}
			}
			s.children.length !== 0 && (t.add(s), this._animate(s, a));
		}
	}
	_animate(e, t) {
		t.visible && (e.visible = t.visible[0] === 1), this._animated.push({
			node: e,
			motion: t
		});
	}
	_buildClip(e, t) {
		let n = [];
		for (let { node: e, motion: t } of this._animated) if (this._transformTracks(n, e.name, t, (e, t) => {
			let n = Array.from(e.subarray(t, t + 16));
			return this.convertHandedness ? B($o, n) : n;
		}), t.visible) {
			let r = t.times, i = r.map((e, t) => t === 0 ? 0 : (r[t - 1] + e) / 2);
			n.push(new pe(`${e.name}.visible`, i, Array.from(t.visible, (e) => e === 1)));
		}
		let r = e.camera?.motion;
		if (t && r) {
			let i = new Be();
			if (this._transformTracks(n, t.name, r, (e, t) => (this._poseCamera(i, e.subarray(t, t + 16)), i.updateMatrix(), i.matrix.elements)), r.fov && t.isPerspectiveCamera) {
				let i = this._fovHalf(e.camera, t.aspect), a = Array.from(r.fov, (e) => ls(e, i));
				n.push(new Le(`${t.name}.fov`, r.times.slice(), a));
			}
		}
		for (let e of n) e.optimize();
		return n.length === 0 ? [] : [new fe(e.animation.name, e.animation.duration, n)];
	}
	_transformTracks(e, t, n, r) {
		let i = n.times.length, a = new Float32Array(i * 3), o = new Float32Array(i * 4), s = new Float32Array(i * 3), c = new F(), l = new L(), u = new Ue(), d = new L();
		for (let e = 0; e < i; e++) c.fromArray(r(n.matrices, e * 16)).decompose(l, u, d), e > 0 && u.x * o[e * 4 - 4] + u.y * o[e * 4 - 3] + u.z * o[e * 4 - 2] + u.w * o[e * 4 - 1] < 0 && u.set(-u.x, -u.y, -u.z, -u.w), l.toArray(a, e * 3), u.toArray(o, e * 4), d.toArray(s, e * 3);
		let f = (e, t) => {
			for (let n = t; n < e.length; n++) if (e[n] !== e[n % t]) return !0;
			return !1;
		};
		f(a, 3) && e.push(new tt(`${t}.position`, n.times.slice(), a)), f(o, 4) && e.push(new We(`${t}.quaternion`, n.times.slice(), o)), f(s, 3) && e.push(new tt(`${t}.scale`, n.times.slice(), s));
	}
	_meshFromGeometry(e, t, n, r, i, a = !1) {
		let o = !!t.getAttribute("uv"), s = this._materialForGeometry(e, t, n, i), c = new Pe(t, s);
		c.name = i;
		let l = this.convertHandedness && !a ? B($o, r) : r;
		new F().fromArray(l).decompose(c.position, c.quaternion, c.scale), c.updateMatrix(), t.boundingBox || t.computeBoundingBox();
		let u = t.boundingBox ? t.boundingBox.clone().applyMatrix4(c.matrix).getSize(new L()) : new L(), d = this._accountGeometry(t);
		return this.placementCount++, this.reportedMeshes++, this.report.length < us && this.report.push({
			mesh: i,
			shape: e.type,
			material: e.material?.type || "diffuse",
			color: "#" + s.color.getHexString(),
			map: s.map ? "yes" : "-",
			uv: o ? "yes" : "NO",
			normals: t.getAttribute("normal") ? "yes" : "NO",
			emissive: s.emissiveIntensity > 0 ? `#${s.emissive.getHexString()}×${s.emissiveIntensity}` : "-",
			size: `${u.x.toFixed(2)}×${u.y.toFixed(2)}×${u.z.toFixed(2)}`,
			tris: d
		}), c;
	}
	_materialForGeometry(e, t, n, r) {
		if (!(n.map || n.diffuseTransmissionColorMap) || t.getAttribute("uv")) return n;
		let i = this._noUVMaterials.get(n);
		if (!i) {
			this.warn(`${r} (${e.type}, "${e.material?.type || "diffuse"}") has a texture map but no UVs — dropping map, using base color`), i = oc(n), i.map = null, i.diffuseTransmissionColorMap = null;
			let t = n.userData.pbrtFlat;
			if (t) for (let e in t) i[e].setRGB(...t[e]);
			this._noUVMaterials.set(n, i);
		}
		return i;
	}
	_mergeShape(e, t, n, r) {
		this.reportedMeshes++;
		let i = this.convertHandedness ? B($o, e.ctm) : e.ctm;
		for (let a of this._surfaceParts(t, n, e.ctm)) {
			let t = this._appendToBatch(this._batches, e, a.geometry, a.material, i);
			t && this._flushBatch(t, r);
		}
		this._releaseMerged(e, t);
	}
	_releaseMerged(e, t) {
		if (!this._keepShapes?.has(e) && (e.type !== "plymesh" || this._lastPlyUse(W(e.params, "filename", null)))) {
			for (let e in t.attributes) En(t.attributes[e].array);
			En(t.index?.array);
			for (let t in e.params) ArrayBuffer.isView(e.params[t]?.value) && En(e.params[t].value);
		}
	}
	_lastPlyUse(e) {
		let t = (this._plyUsers.get(e) ?? 1) - 1;
		return this._plyUsers.set(e, t), t > 0 || this._plyHeld.has(e) ? !1 : (this._plyCache.delete(e), !0);
	}
	_appendToBatch(e, t, n, r, i) {
		let a = this._materialForGeometry(t, n, r, "merged shape"), o = n.getAttribute("position"), s = n.getAttribute("normal"), c = n.getAttribute("uv"), l = n.index, u = o.count;
		this.triangleCount += (l ? l.count : u) / 3, this.mergedShapes++;
		let d = e.get(a);
		d || e.set(a, d = [null, null]);
		let f = +!!c, p = d[f];
		p || (d[f] = p = {
			material: a,
			positions: /* @__PURE__ */ new Float32Array(3072),
			normals: /* @__PURE__ */ new Float32Array(3072),
			uvs: c ? /* @__PURE__ */ new Float32Array(2048) : null,
			indices: /* @__PURE__ */ new Uint32Array(3072),
			vertexCount: 0,
			indexCount: 0,
			triangles: 0
		});
		let m = i, h = cr(m), g = p.vertexCount;
		p.positions = os(p.positions, (g + u) * 3), p.normals = os(p.normals, (g + u) * 3), c && (p.uvs = os(p.uvs, (g + u) * 2));
		let _ = o.array, v = p.positions, y = s ? s.array : null, b = p.normals;
		for (let e = 0; e < u; e++) {
			let t = e * 3, n = (g + e) * 3, r = _[t], i = _[t + 1], a = _[t + 2];
			if (v[n] = m[0] * r + m[4] * i + m[8] * a + m[12], v[n + 1] = m[1] * r + m[5] * i + m[9] * a + m[13], v[n + 2] = m[2] * r + m[6] * i + m[10] * a + m[14], !y) continue;
			let o = y[t], s = y[t + 1], c = y[t + 2], l = h[0] * o + h[1] * s + h[2] * c, u = h[4] * o + h[5] * s + h[6] * c, d = h[8] * o + h[9] * s + h[10] * c, f = Math.hypot(l, u, d);
			f > 0 && (l /= f, u /= f, d /= f), b[n] = l, b[n + 1] = u, b[n + 2] = d;
		}
		c && p.uvs.set(c.array.subarray(0, u * 2), g * 2);
		let x = l ? l.count : u;
		p.indices = os(p.indices, p.indexCount + x);
		let S = p.indices, C = l ? l.array : null;
		for (let e = 0; e < x; e++) S[p.indexCount + e] = g + (C ? C[e] : e);
		return p.vertexCount += u, p.indexCount += x, p.triangles += x / 3, p.triangles >= gs ? (d[f] = null, p) : null;
	}
	_batchGeometry(e) {
		let t = new j();
		return t.setAttribute("position", new A(Dn(e.positions, e.vertexCount * 3), 3)), t.setAttribute("normal", new A(Dn(e.normals, e.vertexCount * 3), 3)), e.uvs && t.setAttribute("uv", new A(Dn(e.uvs, e.vertexCount * 2), 2)), t.setIndex(new A(Dn(e.indices, e.indexCount), 1)), e.positions = e.normals = e.uvs = e.indices = null, t;
	}
	_flushBatch(e, t) {
		if (!e || e.triangles === 0) return;
		let n = this._batchGeometry(e), r = new Pe(n, e.material);
		r.name = `merged_${this._mergedBatches++}`, r.frustumCulled = !1, t.add(r), this.placementCount++, this.report.length < us && this.report.push({
			mesh: r.name,
			shape: "merged",
			material: "-",
			color: "#" + e.material.color.getHexString(),
			map: e.material.map ? "yes" : "-",
			uv: e.uvs ? "yes" : "NO",
			normals: "yes",
			emissive: e.material.emissiveIntensity > 0 ? `#${e.material.emissive.getHexString()}×${e.material.emissiveIntensity}` : "-",
			size: "merged",
			tris: e.triangles
		});
	}
	_buildGeometry(e) {
		let t = e.geometryKey ?? e, n = this._geometryCache.get(t);
		return n || this._geometryCache.set(t, n = this._createGeometry(e)), n;
	}
	async _createGeometry(e) {
		e.type === "plymesh" && e.params.displacement && this._usage?.open(e.params, `Shape ${e.type}`, "alpha");
		let t = () => this._shapeGeometry(e), n = await (this._usage ? this._usage.translate(e.params, `Shape ${e.type}`, t, "alpha") : t());
		return n && this._shapeMedium(e)?.flip && (n = cc(n)), n && e.areaLight && !Li(e.areaLight.params, "twosided", !1) ? this._facingEmission(e, n) : n;
	}
	_facingEmission(e, t) {
		let n = t.userData.pbrtNormals ? t.getAttribute("normal") : null;
		if (!n && !e.reverseOrientation) return t;
		let r = t.getAttribute("position").array, i = n?.array, a = t.index?.array ?? null, o = a ? a.length : t.getAttribute("position").count, s = new Uint32Array(o), c = 0;
		for (let t = 0; t + 2 < o; t += 3) {
			let n = a ? a[t] : t, o = a ? a[t + 1] : t + 1, l = a ? a[t + 2] : t + 2, u = e.reverseOrientation;
			if (i) {
				let e = r[o * 3] - r[n * 3], t = r[o * 3 + 1] - r[n * 3 + 1], a = r[o * 3 + 2] - r[n * 3 + 2], s = r[l * 3] - r[n * 3], c = r[l * 3 + 1] - r[n * 3 + 1], d = r[l * 3 + 2] - r[n * 3 + 2], f = i[n * 3] + i[o * 3] + i[l * 3], p = i[n * 3 + 1] + i[o * 3 + 1] + i[l * 3 + 1], m = i[n * 3 + 2] + i[o * 3 + 2] + i[l * 3 + 2];
				u = (t * d - a * c) * f + (a * s - e * d) * p + (e * c - t * s) * m < 0;
			}
			s[t] = n, s[t + 1] = u ? l : o, s[t + 2] = u ? o : l, u && c++;
		}
		if (c === 0) return t;
		let l = new j();
		for (let e in t.attributes) l.setAttribute(e, t.getAttribute(e));
		return l.setIndex(new Qe(s, 1)), l;
	}
	_shapeGeometry(e) {
		switch (e.type) {
			case "trianglemesh": return this._triangleMesh(e.params);
			case "bilinearmesh": return this._bilinearMesh(e.params);
			case "loopsubdiv": return this._loopSubdiv(e.params);
			case "curve": return e.batch ? this._curveBatch(e) : this._curve(e.params);
			case "curves": return this._curves(e.params);
			case "plymesh": return this._plyShape(e);
			case "sphere": return this._sphere(e.params);
			case "disk": return this._disk(e.params);
			case "cylinder": return this._cylinder(e.params);
			default: return this.warn(`shape "${e.type}" not supported — skipped`), null;
		}
	}
	_triangleMesh(e) {
		let t = V(e, "P")?.value;
		if (!t || t.length < 9) return this.warn("trianglemesh missing P"), null;
		let n = new j();
		n.setAttribute("position", new P(ss(t), 3));
		let r = V(e, "N")?.value;
		r && r.length === t.length && (n.setAttribute("normal", new P(ss(r), 3)), n.userData.pbrtNormals = !0);
		let i = V(e, e.uv ? "uv" : "st")?.value;
		i && i.length === t.length / 3 * 2 && n.setAttribute("uv", new P(ss(i), 2));
		let a = V(e, "indices")?.value;
		a && a.length && n.setIndex(as(a));
		let o = V(e, "faceIndices")?.value;
		o?.length && this._faceIndices.set(n, o);
		let s = V(e, "ptexCorners")?.value;
		return s?.length && this._ptexCorners.set(n, s), r || n.computeVertexNormals(), n;
	}
	_curve(e) {
		let t = V(e, "P")?.value;
		if (!t || t.length < 12) return this.warn("curve needs at least 4 control points"), null;
		let n = Math.round(U(e, "degree", 3));
		if (n !== 3) return this.warn(`curve degree ${n} not supported — only cubic`), null;
		let r = W(e, "basis", "bezier");
		if (r === "bezier" && (t.length / 3 - 1) % 3 != 0) return this.warn(`a Bézier curve of ${t.length / 3} points: pbrt needs 3n + 1 — skipped`), null;
		let i = W(e, "type", "flat"), a = U(e, "width", 1), o = za({
			P: t,
			basis: r,
			width0: U(e, "width0", a),
			width1: U(e, "width1", a),
			N: V(e, "N")?.value || null,
			steps: this.curveSteps,
			sides: this.curveSides ?? ys[i] ?? 1,
			tolerance: this.curveTolerance
		});
		if (!o) return this.warn("curve could not be tessellated"), null;
		let s = new j();
		return s.setAttribute("position", new A(o.positions, 3)), s.setIndex(new A(o.indices, 1)), s.computeVertexNormals(), h(s, "normal"), s;
	}
	async _curveBatch(e) {
		let { batch: t, params: n } = e, r = Math.round(U(n, "degree", 3)), i = W(n, "basis", "bezier"), a = W(n, "type", "flat");
		if (r !== 3 || i === "bezier" && (t.stride / 3 - 1) % 3 != 0 || t.stride < 12) return this.warn(`${t.count} curve(s) of degree ${r} or ${t.stride / 3} points: pbrt needs cubic, 3n + 1 — skipped`), null;
		let o = /* @__PURE__ */ new Float32Array(3072), s = /* @__PURE__ */ new Uint32Array(3072), c = 0, l = 0, u = 0, d = (e, t) => {
			if (t <= e.length) return e;
			let n = new e.constructor(Math.max(t, e.length * 2));
			return n.set(e), n;
		};
		for (let e = 0; e < t.count; e++) {
			(e & 8191) == 8191 && await this._tick();
			let n = za({
				P: t.P.subarray(e * t.stride, (e + 1) * t.stride),
				basis: i,
				width0: t.width0[e],
				width1: t.width1[e],
				N: null,
				steps: this.curveSteps,
				sides: this.curveSides ?? ys[a] ?? 1,
				tolerance: this.curveTolerance
			});
			if (!n) u++;
			else {
				o = d(o, c * 3 + n.positions.length), s = d(s, l + n.indices.length), o.set(n.positions, c * 3);
				for (let e = 0; e < n.indices.length; e++) s[l + e] = n.indices[e] + c;
				c += n.positions.length / 3, l += n.indices.length;
			}
		}
		if (u && this.warn(`${u} curve(s) could not be tessellated`), this._keepShapes?.has(e) || t.release(), l === 0) return null;
		let f = new j();
		return f.setAttribute("position", new A(o.slice(0, c * 3), 3)), f.setIndex(new A(s.slice(0, l), 1)), f.computeVertexNormals(), h(f, "normal"), f;
	}
	async _curves(e) {
		let t = {
			P: V(e, "P").value,
			counts: V(e, "counts").value,
			widths: V(e, "widths")?.value ?? null,
			widthMode: W(e, "widthMode", "constant"),
			N: V(e, "N")?.value ?? null,
			normalMode: W(e, "normalMode", "vertex"),
			type: W(e, "type", "cubic"),
			basis: W(e, "basis", "bspline"),
			wrap: W(e, "wrap", "nonperiodic"),
			steps: this.curveSteps,
			sides: this.curveSides ?? 1,
			tolerance: this.curveTolerance
		}, n = await this._tessellateCurves(t);
		if (!n) return this.warn("curves could not be tessellated"), null;
		n.skipped > 0 && this.warn(`${n.skipped} curve(s) of an unsupported basis or too few points skipped`);
		let r = new j();
		return r.setAttribute("position", new A(n.positions, 3)), r.setIndex(new A(n.indices, 1)), r.computeVertexNormals(), h(r, "normal"), r;
	}
	async _tessellateCurves(e) {
		let t = e.counts.length >= xs ? this._curveWorkers() : null;
		if (t) try {
			return await Ja(e, t.run, t.size * 3, () => this._tick());
		} catch (e) {
			this.warn(`curves tessellated on one thread: ${e.message}`), t.close(), this._curvePool = null;
		}
		return Wa(e, () => this._tick());
	}
	_curveWorkers() {
		if (this._curvePool !== void 0) return this._curvePool;
		if (this._curvePool = null, !ae()) return null;
		let e = Ts(Za, Math.max(1, oe() - 1), ({ spec: e, source: t }) => [{ spec: e }, [
			e.P,
			e.widths,
			e.N
		].filter((e) => ArrayBuffer.isView(e) && ![
			t.P,
			t.widths,
			t.N
		].includes(e)).map((e) => e.buffer)]);
		return e && (this._curvePool = {
			size: e.size,
			run: (t, n) => e.run({
				spec: t,
				source: n
			}).then(({ built: e }) => e),
			close: e.close
		}), this._curvePool;
	}
	async _preparePtex(e) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.namedTextures.values()) {
			if (n.class !== "ptex" || n.dataType !== "spectrum") continue;
			let e = W(n.params, "filename", null), r = e && this._ptexKey(n);
			r && !t.has(r) && t.set(r, {
				key: r,
				filename: e,
				power: n.power ?? Ho(W(n.params, "encoding", "gamma 2.2")) ?? [
					2.2,
					2.2,
					2.2
				]
			});
		}
		if (t.size === 0 || !(this.ptexMemory > 0)) return;
		let n = performance.now(), r = [...t.values()];
		await Ds(r, ws, async (e) => {
			try {
				e.source = await this.resolvePtex(e.filename), e.info = e.source && await xo(e.source.read);
			} catch (t) {
				this.warn(`Ptex "${e.filename}" could not be read: ${t.message}`);
			}
		});
		let i = r.filter((e) => e.info);
		if (i.length === 0) return;
		let a = this.ptexPageSize, o = jo(i.map((e) => e.info), {
			pageSize: a,
			maxTexels: this.ptexMemory / 4
		});
		i.forEach((e, t) => this._ptexFiles.set(e.key, {
			info: e.info,
			slots: o.files[t],
			maps: /* @__PURE__ */ new Map()
		})), this._ptexPages = new Es(i.map((e, t) => ({
			file: e,
			slots: o.files[t]
		})), a, o.pageCount).textures, this.ptexStats = {
			files: i.length,
			pages: o.pageCount,
			pageSize: a,
			reduction: o.reduction,
			texels: o.texels,
			ms: performance.now() - n
		}, o.reduction > 0 && this.warn(`Ptex: ${i.length} file(s) on ${o.pageCount} page(s) of ${a}², each face's sides halved ${o.reduction} time(s) to fit ${Math.round(this.ptexMemory / 2 ** 20)} MB`);
	}
	_ptexKey(e) {
		let t = e.power ?? Ho(W(e.params, "encoding", "gamma 2.2"));
		return `${W(e.params, "filename", "")}|${JSON.stringify(t)}`;
	}
	async _ptexTexture(e, t) {
		let n = W(t.params, "filename", null), r = W(t.params, "encoding", "gamma 2.2"), i = t.power ?? Ho(r), a = U(t.params, "scale", 1);
		i || this.warn(`texture "${e}": encoding "${r}" is not read — "gamma 2.2" used`);
		let o = n && this._ptexFiles.get(this._ptexKey(t));
		if (o && t.dataType === "spectrum") return a === 1 ? { texture: this._ptexMap(o, o.slots.pages[0]) } : {
			texture: this._ptexMap(o, o.slots.pages[0]),
			constant: [
				a,
				a,
				a
			]
		};
		let s = o?.info ?? null;
		if (!s && n) try {
			let e = await this.resolvePtex(n);
			s = e && await xo(e.read);
		} catch {
			s = null;
		}
		if (!s) {
			this._missingPtex.push(n);
			let t = this._colorFromLikeNamedMaterial(e);
			return t && this._recoveredColors++, t ? { constant: t.rgb } : null;
		}
		let c = s.channels, l = [
			0,
			1,
			2
		].map((e) => Uo(s.mean[c >= 3 ? e : 0], i ?? [
			2.2,
			2.2,
			2.2
		], e) * a);
		if (t.dataType !== "float") return { constant: l };
		let u = (l[0] + l[1] + l[2]) / 3;
		return { constant: [
			u,
			u,
			u
		] };
	}
	async _ptexOfUSD(e) {
		let t = e.userData.ptexTexture;
		delete e.userData.ptexTexture;
		let n = await this._resolveNamedTexture(t);
		n?.texture && (e.map = n.texture), n?.constant && e.color.setRGB(n.constant[0], n.constant[1], n.constant[2]);
	}
	_ptexMap(e, t) {
		let n = e.maps.get(t);
		return n || (n = this._ptexPages[t].clone(), e.maps.set(t, n), this._ptexMaps.set(n, {
			file: e,
			page: t
		})), n;
	}
	_ptexSplit(e, t) {
		let n = t.map && this._ptexMaps.get(t.map);
		if (!n) return null;
		let { file: r } = n, i = this._ptexGeometries.get(e);
		i || this._ptexGeometries.set(e, i = /* @__PURE__ */ new Map());
		let a = i.get(r);
		return a || i.set(r, a = this._ptexGeometry(e, r)), a.map((e) => ({
			geometry: e.geometry,
			material: this._ptexMaterial(t, r, e.page)
		}));
	}
	_ptexGeometry(e, t) {
		let n = this._ptexCorners.get(e) ?? null, r = e;
		if (!n && !r.getAttribute("uv")) {
			r = e.index ? e.toNonIndexed() : e.clone();
			let t = new Float32Array(r.getAttribute("position").count * 2);
			for (let e = 0; e < t.length; e += 6) t.set([
				0,
				0,
				1,
				0,
				1,
				1
			], e);
			r.setAttribute("uv", new A(t, 2));
		}
		let i = r.getAttribute("position"), a = (r.index ? r.index.count : i.count) / 3, o = this._faceIndices.get(e);
		o && o.length === a || (o && this.warn(`a Ptex-textured mesh has ${o.length} face ids for ${a} triangles — face 0 used for all`), o = new Int32Array(a));
		let s = Bo(r.index?.array ?? null, r.getAttribute("uv")?.array ?? null, o, t.slots, this.ptexPageSize, i.count, n), c = {};
		for (let e in r.attributes) {
			if (e === "uv") continue;
			let t = r.getAttribute(e);
			c[e] = s.gather ? Us(t, s.gather) : s.copies.length ? Hs(t, s.copies) : t;
		}
		if (c.uv = new A(s.uv, 2), c.normal && c.normal !== r.getAttribute("normal")) {
			let e = new j().setAttribute("normal", c.normal);
			h(e, "normal"), c.normal = e.getAttribute("normal");
		}
		let l = (t) => {
			let n = new j();
			n.name = e.name, Object.assign(n.userData, e.userData);
			for (let e in c) n.setAttribute(e, c[e]);
			return n.setIndex(new Qe(t, 1)), n;
		};
		if (t.slots.pages.length === 1) return [{
			geometry: l(s.index),
			page: t.slots.pages[0]
		}];
		let u = /* @__PURE__ */ new Map();
		for (let e of s.pages) u.set(e, (u.get(e) ?? 0) + 1);
		return [...u].map(([e, t]) => {
			let n = new Uint32Array(t * 3);
			for (let t = 0, r = 0; t < a; t++) s.pages[t] === e && n.set(s.index.subarray(t * 3, t * 3 + 3), 3 * r++);
			return {
				geometry: l(n),
				page: e
			};
		});
	}
	_ptexMaterial(e, t, n) {
		if (e.map === this._ptexMap(t, n)) return e;
		let r = this._ptexMaterials.get(e);
		r || this._ptexMaterials.set(e, r = /* @__PURE__ */ new Map());
		let i = r.get(n);
		return i || (i = oc(e), i.map = this._ptexMap(t, n), r.set(n, i)), i;
	}
	_surfaceParts(e, t, n) {
		return this._ptexSplit(e, t) ?? [{
			geometry: this._mappedGeometry(e, t, n),
			material: t
		}];
	}
	_loopSubdiv(e) {
		let t = V(e, "P")?.value, n = V(e, "indices")?.value;
		if (!t || t.length < 9 || !n || n.length < 3) return this.warn("loopsubdiv missing P/indices"), null;
		let r = Math.max(0, Math.min(6, Math.round(U(e, "levels", 3)))), { positions: i, indices: a, levels: o } = pa(t, n, r);
		o < r && this.warn(`loopsubdiv refined ${o}/${r} levels — the control mesh is too dense for the triangle budget`);
		let s = new j();
		return s.setAttribute("position", new P(i, 3)), s.setIndex(new Qe(a, 1)), s.computeVertexNormals(), s;
	}
	_bilinearMesh(e) {
		let t = V(e, "P")?.value, n = V(e, "indices")?.value ?? (t?.length === 12 ? [
			0,
			1,
			2,
			3
		] : null);
		if (!t || !n) return this.warn("bilinearmesh missing P/indices"), null;
		let r = t.length / 3, i = V(e, "uv")?.value?.length === r * 2 ? e.uv.value : null, a = V(e, "N")?.value?.length === r * 3 ? e.N.value : null, o = new j();
		if (i) {
			let e = [];
			for (let t = 0; t + 3 < n.length; t += 4) {
				let [r, i, a, o] = [
					n[t],
					n[t + 1],
					n[t + 2],
					n[t + 3]
				];
				e.push(r, i, o, r, o, a);
			}
			o.setAttribute("position", new P(Float32Array.from(t), 3)), o.setAttribute("uv", new P(Float32Array.from(i), 2)), a && o.setAttribute("normal", new P(Float32Array.from(a), 3)), o.setIndex(new Qe(new Uint32Array(e), 1));
		} else {
			let e = Math.floor(n.length / 4), r = new Float32Array(e * 12), i = a ? new Float32Array(e * 12) : null, s = new Float32Array(e * 8), c = new Uint32Array(e * 6);
			for (let o = 0; o < e; o++) {
				for (let e = 0; e < 4; e++) {
					let c = n[o * 4 + e];
					for (let n = 0; n < 3; n++) r[o * 12 + e * 3 + n] = t[c * 3 + n], i && (i[o * 12 + e * 3 + n] = a[c * 3 + n]);
					s[o * 8 + e * 2] = e & 1, s[o * 8 + e * 2 + 1] = e >> 1;
				}
				c.set([
					0,
					1,
					3,
					0,
					3,
					2
				].map((e) => o * 4 + e), o * 6);
			}
			o.setAttribute("position", new P(r, 3)), o.setAttribute("uv", new P(s, 2)), i && o.setAttribute("normal", new P(i, 3)), o.setIndex(new Qe(c, 1));
		}
		return a ? o.userData.pbrtNormals = !0 : o.computeVertexNormals(), o;
	}
	_plyMesh(e) {
		let t = W(e, "filename", null);
		if (!t) return this.warn("plymesh missing filename"), null;
		let n = this._plyCache.get(t);
		return n || this._plyCache.set(t, n = this._decodePly(t)), n;
	}
	_plyShape(e) {
		let t = this._plyMesh(e.params), n = U(e.params, "edgelength", 1), r = V(e.params, "displacement");
		return r?.type === "texture" ? this._displacedPly(e, t, r.value[0], n) : t;
	}
	async _displacedPly(e, t, n, r) {
		let [i, a] = await Promise.all([t, this._heightAt(n, () => H(e.params, "displacement"))]);
		if (!i) return null;
		let o = i.getAttribute("uv");
		if (a === null || !o) return this.warn(`plymesh displacement "${n}": ${o ? "its texture cannot be read here" : "the mesh has no uv"} — not displaced`), H(e.params, "displacement"), i;
		let s = i.userData.pbrtNormals ? i.getAttribute("normal").array : null, c = Ca(await this._refine({
			position: i.getAttribute("position").array,
			normal: s,
			uv: o.array,
			index: i.index?.array ?? null,
			faces: this._faceIndices.get(i) ?? null
		}, {
			edgeLength: r,
			ctm: e.ctm,
			maxTriangles: this.displacementTriangles
		}), typeof a == "number" ? () => a : a);
		if (c.edgeLength > r) {
			let t = Number.isFinite(c.edgeLength) ? `edge length ${r} grown to ${c.edgeLength.toPrecision(3)}` : "not diced, its own triangles past the cap";
			this.warn(`plymesh displacement "${n}": ${t} to stay within ${this.displacementTriangles} triangles (displacementTriangles)`), H(e.params, "edgelength");
		}
		let l = new j();
		return l.setAttribute("position", new P(c.position, 3)), l.setAttribute("normal", new P(c.normal, 3)), l.setAttribute("uv", new P(c.uv, 2)), l.setIndex(new Qe(c.index, 1)), l.userData.pbrtNormals = !0, c.faces && this._faceIndices.set(l, c.faces), l;
	}
	async _refine(e, t) {
		this._refinePool === void 0 && (this._refinePool = ae() ? Ts(eo, Math.max(1, oe() - 1), ({ mesh: e, options: t }) => [{
			mesh: e,
			options: t
		}]) : null);
		let n = this._refinePool;
		if (n) try {
			return (await n.run({
				mesh: e,
				options: t
			})).refined;
		} catch (e) {
			this._refinePool === n && (this.warn(`displaced meshes refined on one thread: ${e.message}`), n.close(), this._refinePool = null);
		}
		return Sa(e, t);
	}
	async _heightAt(e, t) {
		let n = this._textureDef(e), r = async (e, r) => {
			let i = V(n.params, e);
			return i?.type === "texture" ? this._heightAt(i.value[0], t) : i ? U(n.params, e, r) : r;
		};
		if (n?.class === "imagemap") {
			let r = await this._imageLayer(e, n, 1), i = W(n.params, "wrap", "repeat");
			return i !== "clamp" && i !== "black" && (i !== "repeat" && t(), i = "repeat"), r && !r.uv ? (e, t) => Gr(r, e, t, i) : null;
		}
		if (n?.class === "scale" || n?.class === "mix") {
			let e = n.class === "mix", [t, i, a] = await Promise.all(e ? [
				r("tex1", 0),
				r("tex2", 1),
				r("amount", .5)
			] : [
				r("tex", 1),
				r("scale", 1),
				0
			]);
			if (t === null || i === null || a === null) return null;
			let o = (e, t, n) => typeof e == "function" ? e(t, n) : e, s = (e, n, r) => (1 - r) * o(t, e, n) + r * o(i, e, n);
			return e ? (e, t) => s(e, t, o(a, e, t)) : (e, n) => o(t, e, n) * o(i, e, n);
		}
		if (n?.class === "constant") return U(n.params, "value", 1);
		t();
		let i = await this._bakeTerm(e, 1);
		if (!i) return null;
		if (!i.layer) return i.rgb[0];
		let a = i.tint?.[0] ?? 1;
		return i.layer.uv ? null : (e, t) => a * Gr(i.layer, e, t);
	}
	async _decodePly(e) {
		try {
			let t = await this.resolvePLY(e);
			return t ? (t.getAttribute("normal") ? t.userData.pbrtNormals = !0 : t.computeVertexNormals(), t.userData.faceIndices && (this._faceIndices.set(t, t.userData.faceIndices), delete t.userData.faceIndices), t) : (this.warn(`plymesh file not found: ${e}`), null);
		} catch (t) {
			return this.warn(`failed to load plymesh ${e}: ${t.message}`), null;
		}
	}
	_sphere(e) {
		let { radius: t, zMin: n, zMax: r, phiMax: i } = Qs(e), a = Math.acos(n / t), o = Math.acos(r / t);
		return nc(i, Math.max(1, Math.ceil(32 * (a - o) / Math.PI)), (e, n, r, s) => {
			let c = e * i, l = a + n * (o - a);
			s.set(Math.sin(l) * Math.cos(c), Math.sin(l) * Math.sin(c), Math.cos(l)), r.copy(s).multiplyScalar(t);
		});
	}
	_cylinder(e) {
		let { radius: t, zMin: n, zMax: r, phiMax: i } = $s(e);
		return nc(i, 1, (e, a, o, s) => {
			let c = e * i;
			s.set(Math.cos(c), Math.sin(c), 0), o.set(t * s.x, t * s.y, n + a * (r - n));
		});
	}
	_disk(e) {
		let { radius: t, inner: n, height: r, phiMax: i } = ec(e);
		return nc(i, 1, (e, a, o, s) => {
			let c = e * i, l = t - a * (t - n);
			o.set(l * Math.cos(c), l * Math.sin(c), r), s.set(0, 0, 1);
		});
	}
	async _getMaterial(e) {
		let t = await this._surfaceMaterial(e), n = this._shapeMedium(e);
		return n && (t = await this._inMedium(t, n.name, n.flip)), e.params.alpha && (t = await this._withAlpha(t, e.params.alpha)), this._oneUVSet(t);
	}
	_oneUVSet(e) {
		let t = this._oneUVSets.get(e);
		if (t) return t;
		let n = Vs(e);
		return t = Rs.some((t) => e[t] && Nr(e[t].userData.pbrtUV) !== Nr(n)) ? this._inOneUVSet(e, n) : e, this._oneUVSets.set(e, t), t;
	}
	async _inOneUVSet(e, t) {
		let n = e, r = (e) => e ? `a "${e.type}" mapping` : "the mesh's uv";
		for (let i of Rs) {
			let a = e[i];
			if (!a || Nr(a.userData.pbrtUV) === Nr(t)) continue;
			n === e && (n = oc(e)), n[i] = null;
			let [o, s] = zs[i] ?? [], c = e.userData.pbrtSurface?.[o], l = o && c === void 0 && s < 3 && await this._textureLayer(a, 3);
			c === void 0 ? l && (n[o] *= Bs(l, s)) : n[o] = c;
			let u = `a ${i} in ${r(a.userData.pbrtUV)} on a surface textured in ${r(t)}: one uv set a surface — ${l || c !== void 0 ? "its mean used" : "dropped"}`;
			this._uvWarnings.has(u) || (this._uvWarnings.add(u), this.warn(u));
		}
		return this._oneUVSets.set(e, n), n;
	}
	_mappedGeometry(e, t, n) {
		let r = Vs(t);
		if (!r) return e;
		let { uv: i, index: a, extra: o } = ii(e.getAttribute("position").array, e.index?.array ?? null, B(r.textureFromWorld, n), r), s = new j();
		s.name = e.name, Object.assign(s.userData, e.userData);
		for (let t in e.attributes) t !== "uv" && s.setAttribute(t, o.length ? Hs(e.getAttribute(t), o) : e.getAttribute(t));
		return s.setAttribute("uv", new A(i, 2)), a ? s.setIndex(new Qe(a, 1)) : e.index && s.setIndex(e.index), s;
	}
	_withAlpha(e, t) {
		let n = t.type === "texture" ? t.value[0] : `#${t.value[0]}`, r = this._alphaMaterials.get(e);
		return r || this._alphaMaterials.set(e, r = /* @__PURE__ */ new Map()), r.has(n) || r.set(n, this._createAlphaMaterial(e, t)), r.get(n);
	}
	async _createAlphaMaterial(e, t) {
		if (t.type !== "texture") return t.value[0] < 1 ? lc(e, t.value[0]) : e;
		let n = t.value[0], r = await this._alphaMap(e.map, n);
		if (!r) return this.warn(`shape alpha "${n}" could not be read here — drawn opaque`), e;
		if (r.constant !== void 0) return r.constant < 1 ? lc(e, r.constant) : e;
		let i = oc(e);
		return e.diffuseTransmissionColorMap && e.diffuseTransmissionColorMap === e.map && (i.diffuseTransmissionColorMap = r), i.map = r, i.transparent = !0, i;
	}
	async _alphaMap(e, t) {
		let n = this._textureDef(t), r = n?.class === "imagemap" ? W(n.params, "filename", null) : null, i = r && this._textureMapping(t, n);
		if (r && e?.userData.pbrtImage === r && U(n.params, "scale", 1) === 1 && !Li(n.params, "invert", !1) && uc(e, i)) {
			let t = await this._readPixels(e), r = t && dc(t, Ms(n.params));
			if (r) return Ls(r, i), r;
		}
		let a = await this._bakeTerm(t, 1);
		if (!a) return null;
		if (!a.layer) return { constant: a.rgb[0] };
		let o = e ? await this._textureLayer(e, 3) : null;
		if (e && !o) return null;
		let s = await this._bake(`alpha "${t}"`, [o ? { layer: o } : { rgb: [
			1,
			1,
			1
		] }, a], { op: "first" }, { alphaOf: {
			op: "channel",
			term: 1
		} });
		return s && Gs(s);
	}
	_splitDirectionMix(e) {
		let t = /* @__PURE__ */ new Map();
		for (let [n, r] of e.namedTextures) r.class === "directionmix" && t.set(n, r);
		if (t.size === 0) return;
		let n = /* @__PURE__ */ new Map(), r = (e) => {
			if (!e?.params) return null;
			if (n.has(e)) return n.get(e);
			let r = null;
			for (let [n, i] of Object.entries(e.params)) {
				let a = i?.type === "texture" ? t.get(i.value[0]) : null;
				if (!a) continue;
				this._usage?.open(a.params, "Texture directionmix");
				let o = (e) => V(a.params, e) ?? (a.dataType === "float" ? {
					type: "float",
					value: [e === "tex1" ? 0 : 1]
				} : {
					type: "rgb",
					value: e === "tex1" ? [
						0,
						0,
						0
					] : [
						1,
						1,
						1
					]
				}), s = V(a.params, "dir")?.value ?? [
					0,
					1,
					0
				], c = a.ctm ?? Qn(), l = [
					0,
					1,
					2
				].map((e) => c[e] * s[0] + c[4 + e] * s[1] + c[8 + e] * s[2]), u = Math.hypot(...l) || 1, d = l.map((e) => e / u);
				r && d.some((e, t) => Math.abs(e - r.dir[t]) > 1e-6) && H(a.params, "dir"), r ??= {
					dir: d,
					def: a,
					along: { ...e.params },
					across: { ...e.params }
				}, r.along[n] = o("tex1"), r.across[n] = o("tex2");
			}
			let i = r && {
				dir: r.dir,
				def: r.def,
				along: {
					type: e.type,
					params: r.along
				},
				across: {
					type: e.type,
					params: r.across
				}
			};
			return n.set(e, i), i;
		}, i = (t) => {
			let n = /* @__PURE__ */ new Map(), r = (e, t = 0) => {
				let r = [
					0,
					1,
					2,
					4,
					5,
					6,
					8,
					9,
					10
				].map((n) => Math.round(e[t + n] * 1e6)).join(",");
				n.has(r) || n.set(r, Array.from(e.subarray ? e.subarray(t, t + 16) : e.slice(t, t + 16)));
			}, i = e.instances?.get(t);
			for (let e = 0; e < (i?.count ?? 0); e++) r(i.matrices, e * 16);
			for (let n of e.animatedInstances ?? []) n.name === t && r(n.motion.matrices);
			return n.size ? [...n.values()] : [Qn()];
		}, a = (e, t = null) => {
			let n = null;
			return e.forEach((i, a) => {
				let o = i && r(i.material);
				if (!o || i.type !== "trianglemesh") {
					n?.push(i);
					return;
				}
				let s = t && i.relativeCTM || i.ctm, c = (t ?? [Qn()]).map((e) => B(e, s ?? Qn())), l = this._directionParts(i, o, c);
				n ??= e.slice(0, a), n.push(...l);
			}), n ?? e;
		};
		e.shapes = a(e.shapes);
		for (let [t, n] of e.objects) e.objects.set(t, a(n, i(t)));
	}
	_directionParts(e, { dir: t, def: n, along: r, across: i }, a) {
		let { params: o } = e, s = o.P?.value, c = o.indices?.value ?? (s?.length === 9 ? [
			0,
			1,
			2
		] : null);
		if (!s || !c) return [e];
		let l = c.length / 3, u = null, d = 0, f = !1, p = 0;
		for (let e of a) {
			let n = (t) => [
				0,
				1,
				2
			].map((n) => e[n] * s[t * 3] + e[4 + n] * s[t * 3 + 1] + e[8 + n] * s[t * 3 + 2]), r = new Uint8Array(l);
			for (let e = 0; e < l; e++) {
				let i = n(c[e * 3]), a = n(c[e * 3 + 1]), o = n(c[e * 3 + 2]), s = [
					a[0] - i[0],
					a[1] - i[1],
					a[2] - i[2]
				], l = [
					o[0] - i[0],
					o[1] - i[1],
					o[2] - i[2]
				], f = [
					s[1] * l[2] - s[2] * l[1],
					s[2] * l[0] - s[0] * l[2],
					s[0] * l[1] - s[1] * l[0]
				], p = Math.abs(f[0] * t[0] + f[1] * t[1] + f[2] * t[2]) / (Math.hypot(...f) || 1);
				!u && p > .01 && p < .99 && d++, r[e] = +(p >= .5);
			}
			u ? r.some((e, t) => e !== u[t]) && (f = !0) : u = r;
		}
		for (let e = 0; e < l; e++) p += u[e];
		return (d > 0 || f) && H(n.params, "dir"), p === l ? [{
			...e,
			material: r
		}] : p === 0 ? [{
			...e,
			material: i
		}] : [[1, r], [0, i]].map(([t, n]) => ({
			...e,
			material: n,
			params: this._faceSubset(o, u, t)
		}));
	}
	_faceSubset(e, t, n) {
		let r = e.indices?.value ?? [
			0,
			1,
			2
		], i = new Int32Array(e.P.value.length / 3).fill(-1), a = [], o = [];
		for (let e = 0; e < t.length; e++) if (t[e] === n) for (let t = 0; t < 3; t++) {
			let n = r[e * 3 + t];
			i[n] < 0 && (i[n] = o.length, o.push(n)), a.push(i[n]);
		}
		let s = {
			...e,
			indices: {
				type: "integer",
				...e.indices,
				value: Int32Array.from(a)
			}
		}, c = e.P.value.length / 3;
		for (let [t, n] of Object.entries(cs)) {
			let r = e[t]?.value;
			if (!r) continue;
			if (t !== "P" && r.length !== c * n) {
				delete s[t];
				continue;
			}
			let i = new r.constructor(o.length * n);
			o.forEach((e, t) => {
				for (let a = 0; a < n; a++) i[t * n + a] = r[e * n + a];
			}), s[t] = {
				...e[t],
				value: i
			};
		}
		let l = e.faceIndices?.value;
		return l?.length === t.length ? s.faceIndices = {
			...e.faceIndices,
			value: l.filter((e, r) => t[r] === n)
		} : delete s.faceIndices, s;
	}
	async _surfaceMaterial(e) {
		let t = this._materialCache.get(e.material);
		if (t || (t = /* @__PURE__ */ new Map(), this._materialCache.set(e.material, t)), t.has(e.areaLight)) return t.get(e.areaLight);
		let n = this._materialContext(), r = await ia(e.material, n);
		r.userData.ptexTexture && await this._ptexOfUSD(r), e.areaLight && await this._applyAreaLight(r, e.areaLight, n);
		let i = this._dedupeMaterial(r);
		return t.set(e.areaLight, i), i;
	}
	_materialContext() {
		return this._ctx ??= {
			resolveNamedTexture: (e) => this._resolveNamedTexture(e),
			namedMaterials: this.ir.namedMaterials,
			trackParams: (e, t, n) => this._usage?.open(e, t, n),
			warn: (e) => this.warn(e),
			floatTextureMean: async (e) => {
				let t = await this._bakeTerm(e, 1);
				return t ? t.layer ? Hr(t.layer) : t.rgb[0] : null;
			},
			bakeMaterialMix: (e, t, n) => this._bakeMaterialMix(e, t, n),
			bakeFloatMap: (e, t, n, r) => this._floatMap(e, t, n, r),
			heightMap: (e, t) => this._heightMap(e, t),
			textureMeanRGB: async (e) => {
				let t = await this._bakeTerm(e, 3);
				if (!t?.layer) return t?.rgb ?? null;
				let { data: n } = t.layer, r = [
					0,
					0,
					0
				];
				for (let e = 0; e < n.length; e++) r[e % 3] += n[e];
				return r.map((e, r) => e / (n.length / 3) * (t.tint?.[r] ?? 1));
			},
			textureMaxRGB: async (e) => {
				let t = (await this._resolveNamedTexture(e))?.texture, n = t && await this._readPixels(t);
				if (!n) return null;
				let { data: r } = n, i = [
					0,
					0,
					0
				];
				for (let e = 0; e < r.length; e += 4) for (let t = 0; t < 3; t++) r[e + t] > i[t] && (i[t] = r[e + t]);
				let a = !n.float && t.colorSpace === Je;
				return i.map((e) => Math.min(1, n.float ? e : a ? Pr(e / 255) : e / 255));
			},
			resolveNormalMap: async (e) => {
				let t = await this._image(e);
				if (!t) return null;
				let n = Ws(t, { srgb: !1 }), r = n === t ? t.clone() : n;
				return r.colorSpace = Ie, r;
			}
		};
	}
	_shapeMedium(e) {
		let { interior: t, exterior: n } = e;
		if (!t && !n) return null;
		let r = (e) => {
			this._mediumWarnings.has(e) || (this._mediumWarnings.add(e), this.warn(e));
		};
		return t === n ? (r(`medium "${t}" on both sides of a surface: a medium filling space is not supported`), null) : t ? (n && r(`medium "${n}" outside a surface with "${t}" inside: only the inside is kept`), {
			name: t,
			flip: !1
		}) : sc.has(e.material?.type ?? "diffuse") ? {
			name: n,
			flip: !0
		} : (r(`medium "${n}" outside a ${e.material?.type ?? "diffuse"} surface is not supported`), null);
	}
	async _gridMediumVolumes(e, t) {
		this._volumeMedia = /* @__PURE__ */ new Set();
		let n = /* @__PURE__ */ new Map();
		for (let t of e.shapes) if (t && t.interior !== t.exterior) for (let e of [t.interior, t.exterior]) e && (n.has(e) || n.set(e, []), n.get(e).push(t));
		for (let [r, i] of n) {
			let n = e.media?.get(r);
			if (!n || !ts.has(n.type?.value?.[0]) || !i.every((e) => ns.has(e.material?.type ?? "diffuse"))) continue;
			let a = W(n, "type", "");
			this._usage?.open(n, `MakeNamedMedium ${a}`, "type");
			let o = null;
			try {
				o = await this._gridVolume(r, a, n, e.mediumTransforms?.get(r) ?? Qn());
			} catch (e) {
				this.warn(`medium "${r}" (${a}): ${e.message}`);
			}
			o && (await this._clipToShapes(o, i, r), t.add(o), this._volumeMedia.add(r));
		}
	}
	async _clipToShapes(e, t, n) {
		let r = e.grid, { width: i, height: a, depth: o, data: s } = r, c = r.transform.clone().invert(), l = /* @__PURE__ */ new Map(), u = new L(), d = new L(), f = new L(), p = !0;
		for (let e of t) {
			await this._tick();
			let t = await this._createGeometry(e), n = t?.getAttribute("position");
			if (!n) {
				p = !1;
				continue;
			}
			let r = new F().fromArray(this.convertHandedness ? B($o, e.ctm) : e.ctm).premultiply(c), o = t.getIndex(), s = o ? o.count : n.count, m = (e, t) => e.fromBufferAttribute(n, o ? o.getX(t) : t).applyMatrix4(r);
			for (let e = 0; e < s; e += 3) {
				m(u, e), m(d, e + 1), m(f, e + 2);
				let t = (d.x - u.x) * (f.y - u.y) - (f.x - u.x) * (d.y - u.y);
				if (t === 0) continue;
				let n = Math.max(0, Math.ceil(Math.min(u.x, d.x, f.x))), r = Math.min(i - 1, Math.floor(Math.max(u.x, d.x, f.x))), o = Math.max(0, Math.ceil(Math.min(u.y, d.y, f.y))), s = Math.min(a - 1, Math.floor(Math.max(u.y, d.y, f.y)));
				for (let e = o; e <= s; e++) for (let a = n; a <= r; a++) {
					let n = a + 13e-7, r = e + 29e-7, o = ((d.x - n) * (f.y - r) - (f.x - n) * (d.y - r)) / t, s = ((f.x - n) * (u.y - r) - (u.x - n) * (f.y - r)) / t;
					if (o < 0 || s < 0 || o + s > 1) continue;
					let c = a + i * e, p = l.get(c);
					p || l.set(c, p = []), p.push(o * u.z + s * d.z + (1 - o - s) * f.z);
				}
			}
		}
		if (!p) {
			this.warn(`medium "${n}": a shape bounding it builds no surface; the grid is not clipped to its shapes`);
			return;
		}
		let m = 0;
		for (let e of l.values()) e.length % 2 && m++;
		if (m > .01 * l.size) {
			this.warn(`medium "${n}": its shapes are not closed (${m} of ${l.size} columns cross them an odd number of times); the grid is not clipped to them`);
			return;
		}
		m > 0 && this.warn(`medium "${n}": ${m} of ${l.size} columns cross its shapes an odd number of times; each is clipped as a neighbour is`);
		for (let e of l.values()) e.sort((e, t) => e - t);
		let h = [], g = (e, t) => {
			let n = e >= 0 && t >= 0 && e < i && t < a ? l.get(e + i * t) ?? h : null;
			return n && n.length % 2 == 0 ? n : null;
		}, _ = t.every((e) => e.interior !== n), v = [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1],
			[1, 1],
			[-1, 1],
			[1, -1],
			[-1, -1],
			[2, 0],
			[-2, 0],
			[0, 2],
			[0, -2]
		], y = 0;
		for (let e = 0; e < a; e++) for (let t = 0; t < i; t++) {
			t === 0 && !(e & 63) && await this._tick();
			let n = g(t, e);
			for (let r = 0; !n && r < v.length; r++) n = g(t + v[r][0], e + v[r][1]);
			if (n) for (let r = 0, c = 0; r < o; r++) {
				for (; c < n.length && n[c] <= r;) c++;
				let o = t + i * (e + a * r);
				c % 2 == 0 !== _ && s[o] !== 0 && (s[o] = 0, y++);
			}
		}
		y > 0 && (e.grid = new w(r));
	}
	async _gridVolume(e, t, n, r) {
		let i = new F().fromArray(this.convertHandedness ? B($o, r) : r), a = this._materialContext(), o = U(n, "scale", 1), s = (await G(n, "sigma_a", a, [
			1,
			1,
			1
		], { bounded: !1 })).rgb.map((e) => e * o), c = (await G(n, "sigma_s", a, [
			1,
			1,
			1
		], { bounded: !1 })).rgb.map((e) => e * o), l = U(n, "temperatureoffset", U(n, "temperaturecutoff", 0)), u = U(n, "temperaturescale", 1), d, f = null, p = null;
		if (t === "nanovdb") {
			let t = W(n, "filename", ""), r = t ? await this.resolveFile(t) : null;
			if (!r) return this.warn(`medium "${e}": nanovdb file ${t ? `"${t}" not found` : "not named"}`), null;
			let { readVDB: a } = await import("./OpenVDB-B6Fk7Q0p.js"), { grids: o } = a(r), s = W(n, "gridname", "density"), c = W(n, "temperaturename", "temperature"), m = (e) => {
				let n = o.find((t) => t.name === e);
				if (n && n.gridClass !== "fog volume" && n.gridClass !== "unknown") throw Error(`"${t}": "${e}" is a ${n.gridClass} grid, not a fog volume`);
				return n;
			}, h = m(s);
			if (!h) throw Error(`"${t}" has no "${s}" grid (its grids: ${o.map((e) => e.name).join(", ")})`);
			let g = (e) => (e?.transform.premultiply(i), e);
			if (d = g(h.toVolumeGrid()), !d) throw Error(`"${t}": "${s}" holds no voxel`);
			await this._tick();
			let _ = m(c), v = U(n, "Lescale", 1);
			f = v > 0 ? g(_?.toVolumeGrid()) ?? null : null, f && (p = rs(v, l, u), await this._tick());
		} else {
			let e = [
				"nx",
				"ny",
				"nz"
			].map((e) => U(n, e, 1)), t = V(n, "density")?.value;
			if (!t || t.length !== e[0] * e[1] * e[2]) throw Error(`${t?.length ?? 0} density values for ${e.join(" × ")}`);
			let r = V(n, "p0")?.value ?? [
				0,
				0,
				0
			], o = V(n, "p1")?.value ?? [
				1,
				1,
				1
			], s = i.clone().multiply(new F().makeTranslation(...r)).multiply(new F().makeScale(...e.map((e, t) => (o[t] - r[t]) / e))).multiply(new F().makeTranslation(.5, .5, .5)), c = (t, n) => new w({
				width: e[0],
				height: e[1],
				depth: e[2],
				data: Float32Array.from(t),
				transform: s.clone(),
				name: n
			});
			d = c(t, "density");
			let m = V(n, "temperature")?.value, h = V(n, "Lescale")?.value ?? null;
			if (m && m.length !== t.length) throw Error(`${m.length} temperature values for ${t.length} density values`);
			if (h && h.length !== t.length) throw Error(`${h.length} Lescale values for ${t.length} density values`);
			if (m) f = c(m, "temperature"), p = rs(1, l, u), H(n, "temperature"), h && H(n, "Lescale");
			else if (V(n, "Le")) {
				let t = await Qo(n, "Le", a);
				Math.max(...t) > 0 && (f = c(h ?? is(e), "Lescale"), p = (e) => t.map((t) => t * e));
			}
		}
		let m = s.map((e, t) => e + c[t]), h = .2126 * m[0] + .7152 * m[1] + .0722 * m[2];
		Math.max(...m) - Math.min(...m) > .01 * h && (H(n, "sigma_a"), H(n, "sigma_s"));
		let g = T(d, f, { grow: !1 }), _ = new C(g.grid, {
			density: h,
			color: new M(...c.map((e) => h > 0 ? Math.min(1, e / h) : 0)),
			anisotropy: U(n, "g", 0)
		});
		return Math.abs(_.anisotropy) > .95 && H(n, "g"), _.name = e, g.emission && (_.emissionGrid = g.emission, _.emissionFromAbsorption = !0, _.emissionRamp = p), _;
	}
	async _inMedium(e, t, n) {
		if (!(e.transmission > 0)) return e;
		let r = this._mediumMaterials.get(e);
		r || this._mediumMaterials.set(e, r = /* @__PURE__ */ new Map());
		let i = `${+!!n}${t}`;
		return r.has(i) || r.set(i, this._attenuated(e, t, n)), r.get(i);
	}
	async _attenuated(e, t, n) {
		let r = n ? oc(e) : null;
		r && (r.ior = 1 / e.ior);
		let i = this.ir.media?.get(t), a = i && W(i, "type", "");
		if (this._usage?.open(i, `MakeNamedMedium ${a}`, "type"), a !== "homogeneous") return this.warn(i ? `medium "${t}" (${a}) is not supported — "${t}" glass left clear` : `medium "${t}" not defined`), r ? this._dedupeMaterial(r) : e;
		i.preset && (this.warn(`medium preset "${W(i, "preset", "")}" is not supported — using sigma_a / sigma_s`), H(i, "preset"));
		let o = this._materialContext(), s = (await G(i, "sigma_a", o, [
			1,
			1,
			1
		], { bounded: !1 })).rgb, c = (await G(i, "sigma_s", o, [
			1,
			1,
			1
		], { bounded: !1 })).rgb, l = U(i, "scale", 1), u = [
			0,
			1,
			2
		].map((e) => (s[e] + c[e]) * l), d = Math.max(...u);
		if (!(d > 0)) return r ? this._dedupeMaterial(r) : e;
		let f = r ?? oc(e);
		return f.attenuationDistance = 1 / d, f.attenuationColor.setRGB(...u.map((e) => Math.exp(-e / d))), this._dedupeMaterial(f);
	}
	_dedupeMaterial(e) {
		let t = e.color, n = e.emissive, r = `${t.r},${t.g},${t.b}|${n.r},${n.g},${n.b}|${e.emissiveIntensity}|${e.emissiveMap?.uuid ?? "-"}|${e.map ? e.map.uuid : "-"}|${e.roughness}|${e.roughnessMap?.uuid ?? "-"}|${e.metalness}|${e.transmission}|${e.ior}|${e.thickness}|${e.clearcoat}|${e.clearcoatRoughness}|${e.clearcoatRoughnessMap?.uuid ?? "-"}|${e.opacity}|${e.side}|${e.emissiveSide ?? "-"}|${e.normalMap ? e.normalMap.uuid : "-"}|${e.bumpMap?.uuid ?? "-"}|${e.attenuationDistance}|${e.attenuationColor.toArray()}|${e.specularIntensity}|${e.diffuseTransmission ?? 0}|${e.diffuseTransmissionColor?.toArray() ?? "-"}|${e.diffuseTransmissionColorMap?.uuid ?? "-"}|${e.subsurface ?? 0}|${e.subsurfaceColor?.toArray() ?? "-"}|${e.subsurfaceRadius ?? "-"}|${e.subsurfaceAnisotropy ?? 0}|${e.diffuseRoughness ?? 0}`;
		return this._materialBySignature.get(r) || (this._materialBySignature.set(r, e), e);
	}
	_poweredMaterial(e, t, n) {
		let r = U(e.areaLight.params, "power", -1);
		if (!(r > 0)) return n;
		let i = rc(e, t);
		i.uniform || H(e.areaLight.params, "power");
		let a = i.area * (Li(e.areaLight.params, "twosided", !1) ? 2 : 1);
		if (!(a > 0)) return n;
		let o = n.emissiveMap ? this._emissionMeans.get(n.emissiveMap) : 1;
		if (!(o > 0)) return H(e.areaLight.params, "power"), n;
		let s = oc(n);
		return s.emissiveIntensity = n.emissiveIntensity * r / (Math.PI * a * o), s;
	}
	async _applyAreaLight(e, t, n) {
		this._usage?.open(t.params, `AreaLightSource ${t.type}`);
		let r = U(t.params, "scale", 1), i = await this._emissionImage(W(t.params, "filename", null), U(t.params, "power", -1) > 0);
		if (i) e.emissive.setRGB(1, 1, 1), e.emissiveMap = i.texture, e.emissiveIntensity = r * i.peak;
		else {
			let i = await Qo(t.params, "L", n);
			e.emissive.setRGB(i[0], i[1], i[2]), e.emissiveIntensity = r;
		}
		e.side = N, e.emissiveSide = Li(t.params, "twosided", !1) ? N : Ee;
	}
	_textureDef(e) {
		let t = this.ir.namedTextures.get(e);
		return t && this._usage?.open(t.params, `Texture ${t.class}`), t;
	}
	async _resolveNamedTexture(e) {
		if (this._textureCache.has(e)) return this._textureCache.get(e);
		let t = this._textureDef(e), n = null;
		if (!t) this.warn(`named texture "${e}" not defined`);
		else if (t.class === "imagemap") n = await this._imageMapTexture(e, t);
		else if (t.class === "mix") n = await this._mixTexture(e, t);
		else if (t.class === "ptex") n = await this._ptexTexture(e, t);
		else if (t.class === "constant") n = { constant: (await G(t.params, "value", this._materialContext(), [
			1,
			1,
			1
		], { bounded: !1 })).rgb ?? [
			1,
			1,
			1
		] };
		else if (t.class === "checkerboard" || t.class === "bilerp") n = await this._proceduralTexture(e, t);
		else if (t.class === "scale") n = await this._resolveScaleTexture(e, t);
		else {
			let r = this._colorFromLikeNamedMaterial(e);
			r ? (n = { constant: r.rgb }, this._recoveredColors++) : this.warn(`texture class "${t.class}" not supported (texture "${e}")`);
		}
		return this._textureCache.set(e, n), n;
	}
	async _proceduralTexture(e, t) {
		let n = t.params, r = this._materialContext(), i = async (e, t) => {
			let i = V(n, e);
			return i?.type === "texture" ? (H(n, e), await r.textureMeanRGB(i.value[0]) ?? t) : (await G(n, e, r, t)).rgb ?? t;
		}, { su: a, sv: o, du: s, dv: c, uv: l } = this._textureMapping(e, t);
		if (t.class === "checkerboard") {
			if (U(n, "dimension", 2) !== 2) return this.warn(`texture "${e}": a 3D checkerboard is not supported`), null;
			let [t, r] = await Promise.all([i("tex1", [
				1,
				1,
				1
			]), i("tex2", [
				0,
				0,
				0
			])]);
			return { texture: Gs({
				data: ac(128, 128, (e, n) => (Math.floor(2 * e) + Math.floor(2 * n)) % 2 ? r : t),
				width: 128,
				height: 128,
				mapping: {
					su: a / 2,
					sv: o / 2,
					du: s / 2,
					dv: c / 2,
					uv: l
				}
			}) };
		}
		let [u, d, f, p] = await Promise.all([
			i("v00", [
				0,
				0,
				0
			]),
			i("v01", [
				1,
				1,
				1
			]),
			i("v10", [
				0,
				0,
				0
			]),
			i("v11", [
				1,
				1,
				1
			])
		]);
		return { texture: Gs({
			data: ac(ic, ic, (e, t) => [
				0,
				1,
				2
			].map((n) => (1 - e) * (1 - t) * u[n] + e * (1 - t) * f[n] + (1 - e) * t * d[n] + e * t * p[n])),
			width: ic,
			height: ic,
			mapping: {
				su: a,
				sv: o,
				du: s,
				dv: c,
				uv: l
			}
		}) };
	}
	_textureMapping(e, t) {
		let n = this._mappings.get(e);
		if (!n) {
			let r = W(t.params, "mapping", "uv");
			r !== "uv" && !Ps.has(r) && this.warn(`texture "${e}": unknown mapping "${r}" — using the mesh's uv`), this._mappings.set(e, n = Is(t.params, t.ctm));
		}
		return n;
	}
	async _bake(e, t, n, { alphaOf: r = null, linear: i = !1, perChannel: a = !1 } = {}) {
		let o = qr(t);
		if (!o) return null;
		let s = typeof n != "function" && typeof r != "function", c = Kr(o, s && o.width * o.height >= qo && await this._bakeInWorkers(o, n, {
			alphaOf: r,
			linear: i,
			perChannel: a
		}) || Yo(o, s ? ei(n) : n, {
			alphaOf: r && (s ? ei(r) : r),
			linear: i,
			perChannel: a
		}));
		return c.averaged && this.warn(`${e}: ${c.averaged} input(s) in another uv set than the first image — read as their mean`), c;
	}
	async _bakeInWorkers(e, t, { alphaOf: n, linear: r, perChannel: i }) {
		let a = this._bakeWorkers();
		if (!a || !e.terms.every((e) => !e.layer || e.layer.data.buffer instanceof SharedArrayBuffer || e.layer.data.byteLength <= Jo)) return null;
		let o = new Set(this._layers.values()), s = [e.driver, ...e.terms.map((e) => e.layer)].some((e) => e && e.data.buffer instanceof SharedArrayBuffer && !o.has(e)), c = /* @__PURE__ */ new Map(), l = (e) => c.get(e) ?? c.set(e, {
			width: e.width,
			height: e.height,
			channels: e.channels,
			data: e.data,
			su: e.su,
			sv: e.sv,
			du: e.du,
			dv: e.dv
		}).get(e), u = {
			plan: {
				terms: e.terms.map((e) => e.layer ? {
					...e,
					layer: l(e.layer)
				} : e),
				driver: l(e.driver),
				width: e.width,
				height: e.height
			},
			combine: t,
			alpha: n,
			linear: r,
			perChannel: i
		};
		try {
			let t = new Uint8Array(e.width * e.height * 4), n = Math.ceil(e.height / a.size), r = [];
			for (let i = 0; i < e.height; i += n) {
				let o = Math.min(e.height, i + n);
				r.push(a.run({ message: {
					...u,
					j0: i,
					j1: o
				} }).then(({ band: n }) => t.set(n, i * e.width * 4)));
			}
			return await Promise.all(r), t;
		} catch {
			return a.close(), this._bakePool === a && (this._bakePool = null), null;
		} finally {
			s && this._bakePool === a && (a.close(), this._bakePool = void 0);
		}
	}
	_bakeWorkers() {
		return this._bakePool === void 0 ? (this._bakePool = null, !ae() || typeof SharedArrayBuffer > "u" || globalThis.crossOriginIsolated === !1 ? null : (this._bakePool = Ts(sa, Math.max(1, oe() - 1), (e) => [e.message]), this._bakePool)) : this._bakePool;
	}
	_image(e) {
		let t = this._imageCache.get(e);
		return t || (t = Promise.resolve().then(() => this.resolveImage(e)).catch((t) => (this.warn(`failed to load image ${e}: ${t.message}`), null)), this._imageCache.set(e, t)), t;
	}
	async _emissionImage(e, t) {
		if (!e) return null;
		let n = await this._image(e);
		if (!n) return this.warn(`area light image not found: ${e}`), null;
		let r = t || ArrayBuffer.isView(n.image?.data) ? await this._readPixels(n) : null, i = [
			.2126,
			.7152,
			.0722
		], a = 1, o = 0, s = 0, c = 4;
		if (r) {
			let { data: e, width: t, height: l, float: u } = r;
			c = e.length / (t * l);
			let d = u ? (e) => e : n.colorSpace === Je ? (e) => Pr(e / 255) : (e) => e / 255;
			for (let n = 0; n < t * l; n++) {
				for (let t = 0; t < 3; t++) {
					let r = Math.max(0, d(e[n * c + Math.min(t, c - 1)]));
					r > a && (a = r), o += r * i[t];
				}
				s++;
			}
		}
		let l = n;
		if (a > 1) {
			let e = n.clone();
			e.image = {
				...n.image,
				data: n.image.data.map((e, t) => t % c === 3 ? e : e / a)
			}, l = e;
		}
		let u = Ws(l, { srgb: !0 }), d = u === n ? n.clone() : u;
		return d.userData.pbrtImage = e, d.needsUpdate = !0, this._emissionMeans.set(d, s ? o / s : null), {
			texture: d,
			peak: a
		};
	}
	async _imageMapTexture(e, t) {
		let n = W(t.params, "filename", null);
		if (!n) return null;
		let r = await this._image(n);
		if (!r) return this.warn(`image not found for texture "${e}": ${n}`), null;
		let i = this._textureMapping(e, t), a = U(t.params, "scale", 1);
		if (a > 1 || Li(t.params, "invert", !1) || js(t.params)) {
			let t = await this._bakeTerm(e, 3), n = t?.layer && await this._bake(`texture "${e}"`, [{
				...t,
				clamp: !0
			}], { op: "first" }, { perChannel: !0 });
			if (n) return { texture: Gs(n) };
			this.warn(`texture "${e}": its scale, invert or encoding could not be baked here — ignored`);
		}
		let o = Ws(r, { srgb: !0 }), s = o === r ? r.clone() : o;
		return s.userData.pbrtImage = n, Ls(s, i), s.needsUpdate = !0, a < 1 ? {
			texture: s,
			constant: [
				a,
				a,
				a
			]
		} : { texture: s };
	}
	async _floatMap(e, t, n, r = null) {
		let i = await Promise.all(t.map((t) => this._paramTerm(e, t, 1, [
			0,
			0,
			0
		])));
		if (i.some((e) => !e)) return null;
		if (r === null) return this._bakeFloatMap(t, i, n, r);
		let a = [r, ...i.map((e) => e.layer ? `${this._layerId(e.layer)} ${e.tint ?? ""}` : `${e.rgb}`)].join("\0"), o = this._floatMaps.get(a);
		if (!o) {
			let e = this._bakeFloatMap(t, i, n, r);
			return this._floatMaps.set(a, e), e;
		}
		return (await o)?.clone() ?? null;
	}
	async _bakeFloatMap(e, t, n, r) {
		let i = Array(e.length), a = [
			0,
			0,
			0
		], o = await this._bake(`"${e.join("\", \"")}"`, t, ti(r) ? {
			op: "scalars",
			fn: r,
			count: e.length
		} : (e) => {
			for (let t = 0; t < i.length; t++) i[t] = e[t][0];
			return a[0] = a[1] = a[2] = n(i), a;
		}, { linear: !0 });
		return o && Gs(o, { srgb: !1 });
	}
	_layerId(e) {
		return this._layerIds.has(e) || this._layerIds.set(e, this._layerIds.size), this._layerIds.get(e);
	}
	async _heightMap(e, t) {
		let n = V(e, t).value[0], r = 1, i = this._textureDef(n);
		for (; i?.class === "scale" && V(i.params, "tex")?.type === "texture" && V(i.params, "scale")?.type !== "texture";) r *= U(i.params, "scale", 1), n = V(i.params, "tex").value[0], i = this._textureDef(n);
		if (i?.class !== "imagemap") {
			let n = await this._floatMap(e, [t], ([e]) => e, "height");
			return n && {
				map: n,
				distance: 1
			};
		}
		let a = await this._imageLayer(n, i, 1);
		if (!a) return null;
		let o = Infinity, s = -Infinity;
		for (let e of a.data) e < o && (o = e), e > s && (s = e);
		if (!(s > o)) return null;
		let c = await this._bake(`"${t}"`, [{ layer: a }], {
			op: "stretch",
			low: o,
			high: s
		}, { linear: !0 });
		return c && {
			map: Gs(c, { srgb: !1 }),
			distance: r * (s - o)
		};
	}
	async _mixTexture(e, t) {
		let [n, r, i] = await Promise.all([
			this._paramTerm(t.params, "tex1", 3, [
				0,
				0,
				0
			]),
			this._paramTerm(t.params, "tex2", 3, [
				1,
				1,
				1
			]),
			this._paramTerm(t.params, "amount", 1, [
				.5,
				.5,
				.5
			])
		]);
		if (!n || !r || !i) return this.warn(`texture "${e}": a "mix" input could not be read here`), null;
		let a = (e) => e.map((e) => Math.min(1, Math.max(0, e))), o = await this._bake(`texture "${e}"`, [
			{
				...n,
				clamp: !0
			},
			{
				...r,
				clamp: !0
			},
			i
		], { op: "mix" }, { perChannel: !i.layer });
		return o ? { texture: Gs(o) } : { constant: Zr([
			a(n.rgb),
			a(r.rgb),
			i.rgb
		]) };
	}
	async _paramTerm(e, t, n, r) {
		let i = V(e, t);
		if (!i) return { rgb: r };
		if (i.type === "texture") return this._bakeTerm(i.value[0], n);
		let a = (await G(e, t, this._materialContext(), r)).rgb;
		return a ? { rgb: a } : null;
	}
	_bakeTerm(e, t) {
		let n = `${e}\0${t}`, r = this._termCache.get(n);
		return r || this._termCache.set(n, r = this._createBakeTerm(e, t)), r;
	}
	async _createBakeTerm(e, t) {
		let n = this._textureDef(e);
		if (n?.class === "imagemap") {
			let r = await this._imageLayer(e, n, t);
			return r && { layer: r };
		}
		let r = await this._resolveNamedTexture(e);
		if (!r) return null;
		if (!r.texture) return r.constant ? { rgb: r.constant } : null;
		let i = await this._textureLayer(r.texture, t);
		return i ? {
			layer: i,
			tint: r.constant ?? null
		} : null;
	}
	async _imageLayer(e, t, n) {
		let r = W(t.params, "filename", null), i = await this._readPixels(r && await this._image(r));
		if (!i) return null;
		let a = i.float ? null : Ms(t.params), o = U(t.params, "scale", 1), s = Li(t.params, "invert", !1), c = this._textureMapping(e, t), { su: l, sv: u, du: d, dv: f, uv: p } = c, m = [
			r,
			n,
			a ? W(t.params, "encoding", "sRGB") : "",
			o,
			s,
			l,
			u,
			d,
			f,
			Nr(p)
		].join("\0");
		return this._layers.has(m) || this._layers.set(m, Br(i, {
			channels: n,
			decode: a,
			scale: o,
			invert: s,
			mapping: c
		})), this._layers.get(m);
	}
	async _readPixels(e) {
		return e ? (this._heldImages.has(e.source) || this._heldImages.set(e.source, re([e])), await this._heldImages.get(e.source), As(e)) : null;
	}
	releaseImages() {
		le([...this._heldImages.keys()].map((e) => ({ source: e }))), this._heldImages.clear();
	}
	async _textureLayer(e, t) {
		let n = e.matrixAutoUpdate === !1 ? e.matrix.elements : null;
		if (n && (n[1] !== 0 || n[3] !== 0)) return null;
		let r = await this._readPixels(e);
		if (!r) return null;
		let i = !r.float && e.colorSpace === Je, a = n ? {
			su: n[0],
			sv: n[4],
			du: n[6],
			dv: n[7]
		} : {
			su: e.repeat.x,
			sv: e.repeat.y,
			du: e.offset.x,
			dv: e.offset.y
		};
		return Br(r, {
			channels: t,
			decode: r.float ? null : i ? Pr : (e) => e,
			mapping: {
				...a,
				uv: e.userData.pbrtUV ?? null
			}
		});
	}
	async _partTerm(e, t) {
		if (!e?.texture) return e?.rgb ? { rgb: e.rgb } : null;
		let n = await this._textureLayer(e.texture, t);
		return n && {
			layer: n,
			tint: e.tint ?? null
		};
	}
	async bakeTextureMix(e, t, n, r = "texture mix") {
		let i = await Promise.all([
			this._partTerm(e, 3),
			this._partTerm(t, 3),
			this._partTerm(n, 1)
		]);
		if (i.some((e) => !e) || !i.some((e) => e.layer)) return null;
		let a = await this._bake(r, [
			{
				...i[0],
				clamp: !0
			},
			{
				...i[1],
				clamp: !0
			},
			i[2]
		], { op: "mix" }, { perChannel: !i[2].layer });
		return a && Gs(a);
	}
	async bakeMaterialMix(e, t, n, r = "material mix") {
		let i = await this._partTerm({ texture: n }, 1);
		return i && this._bakeMaterialMixBy(e, t, i, r);
	}
	async _bakeMaterialMix(e, t, n) {
		let r = await this._bakeTerm(n, 1);
		return r && this._bakeMaterialMixBy(e, t, r, `mix amount "${n}"`);
	}
	async _bakeMaterialMixBy(e, t, n, r) {
		if (!n.layer) return {
			mean: n.rgb[0],
			texture: null
		};
		let i = Hr(n.layer), a = (e) => [
			e.clearcoat ?? 0,
			e.roughness,
			e.metalness,
			e.specularIntensity ?? 1
		], o = (e) => e.clearcoatMap || e.roughnessMap || e.metalnessMap || e.specularIntensityMap, s = a(e), c = a(t), l = null;
		if (!o(e) && !o(t) && s.some((e, t) => Math.abs(e - c[t]) > 1e-4)) {
			let e = {
				op: "lerp",
				a: s[3],
				b: c[3],
				term: 2
			}, t = await this._bake(`${r} (surface)`, [
				{ rgb: s.slice(0, 3) },
				{ rgb: c.slice(0, 3) },
				n
			], { op: "mix" }, {
				linear: !0,
				alphaOf: e
			});
			l = t ? Gs(t, { srgb: !1 }) : null;
		}
		let u = async (e) => {
			if (!e.map) return {
				rgb: e.color.toArray(),
				clamp: !0
			};
			let t = await this._textureLayer(e.map, 3);
			return t && {
				layer: t,
				tint: e.color.toArray(),
				clamp: !0
			};
		}, d = await u(e), f = await u(t);
		if (!d || !f) return {
			mean: i,
			texture: null,
			surface: l
		};
		let p = await this._bake(r, [
			d,
			f,
			n
		], { op: "mix" }, { perChannel: !n.layer });
		return {
			mean: i,
			texture: p ? Gs(p) : null,
			surface: l
		};
	}
	_colorFromLikeNamedMaterial(e) {
		for (let t of fc(e)) {
			let e = (this.ir?.namedMaterials?.get(t))?.params?.reflectance;
			if (e && (e.type === "rgb" || e.type === "color")) return {
				name: t,
				rgb: [
					e.value[0],
					e.value[1],
					e.value[2]
				]
			};
		}
		return null;
	}
	async _resolveScaleTexture(e, t) {
		if (t.params.scale?.type === "texture") {
			let [n, r] = await Promise.all([this._paramTerm(t.params, "tex", 3, [
				1,
				1,
				1
			]), this._paramTerm(t.params, "scale", 1, [
				1,
				1,
				1
			])]);
			if (n && r) {
				let t = await this._bake(`texture "${e}"`, [{
					...n,
					clamp: !0
				}, r], { op: "product" }, { perChannel: !r.layer });
				return t ? { texture: Gs(t) } : { constant: Qr([n.rgb, r.rgb]) };
			}
			this.warn(`texture "${e}": its "scale" texture could not be read here — ignored`);
		}
		let n = V(t.params, "tex"), r = null;
		if (n?.type === "texture" && typeof n.value[0] == "string") r = await this._resolveNamedTexture(n.value[0]);
		else if (n?.type === "rgb" || n?.type === "color") r = { constant: [
			n.value[0],
			n.value[1],
			n.value[2]
		] };
		else if (n?.type === "float") {
			let e = n.value[0];
			r = { constant: [
				e,
				e,
				e
			] };
		}
		let i = V(t.params, "scale"), a = [
			1,
			1,
			1
		];
		if (i?.type === "rgb" || i?.type === "color") a = [
			i.value[0],
			i.value[1],
			i.value[2]
		];
		else if (i?.type === "float") {
			let e = i.value[0];
			a = [
				e,
				e,
				e
			];
		}
		if (r?.texture) {
			let e = r.constant || [
				1,
				1,
				1
			];
			return {
				texture: r.texture,
				constant: [
					e[0] * a[0],
					e[1] * a[1],
					e[2] * a[2]
				]
			};
		}
		let o = r?.constant || [
			1,
			1,
			1
		];
		return { constant: [
			o[0] * a[0],
			o[1] * a[1],
			o[2] * a[2]
		] };
	}
	_buildCamera(e, t) {
		let n = t && t.yresolution ? t.xresolution / t.yresolution : 16 / 9;
		this._usage?.open(e.params, `Camera ${e.type}`);
		let r;
		if (e.type === "orthographic") {
			let t = this._screenHalf(e.params, n);
			r = new ze(-t * n, t * n, t, -t, .01, 1e4);
		} else r = new Be(ls(U(e.params, "fov", 90), this._fovHalf(e, n)), n, .01, 1e4);
		e.type === "spherical" && W(e.params, "mapping", "equalarea"), r.name = "PBRT Camera", r.userData.aspect = n, this._poseCamera(r, e.cameraToWorld), r.updateMatrixWorld(!0);
		let i = U(e.params, "lensradius", 0);
		return i > 0 && (r.userData.__rayzeeEffects = Ks(r, i, U(e.params, "focaldistance", 1e6))), r;
	}
	_poseCamera(e, t) {
		let n = t, r = new L(n[12], n[13], n[14]), i = new L(n[8], n[9], n[10]), a = new L(n[4], n[5], n[6]);
		this.convertHandedness && (r.z *= -1, i.z *= -1, a.z *= -1), e.up.copy(a.normalize()), e.position.copy(r), e.scale.set(1, 1, 1), e.lookAt(r.clone().add(i)), $n(t) > 0 !== this.convertHandedness && (e.scale.x = -1);
	}
	_fovHalf(e, t) {
		return e.type === "perspective" ? this._screenHalf(e.params, t) : Math.max(1, 1 / t);
	}
	_screenHalf(e, t) {
		let n = U(e, "frameaspectratio", t), r = V(e, "screenwindow")?.value, [i, a, o, s] = r?.length === 4 ? r : n > 1 ? [
			-n,
			n,
			-1,
			1
		] : [
			-1,
			1,
			-1 / n,
			1 / n
		], c = a - i, l = s - o;
		return (!(c > 0 && l > 0) || Math.abs(i + a) > .001 * c || Math.abs(o + s) > .001 * l || Math.abs(c / l / t - 1) > .001) && H(e, r?.length === 4 ? "screenwindow" : "frameaspectratio"), Math.abs(l) / 2 || 1;
	}
	_equirectFromInfiniteLight(e, t, n, r) {
		let i = e.image;
		if (!i?.width || i.width !== i.height) return i?.width !== i?.height && this.warn(`infinite-light image "${r}" is ${i?.width}x${i?.height}, not square — read as equirectangular, but pbrt would read it as equal-area octahedral`), null;
		let a = null;
		if (i.data) {
			let t = i.data.length / (i.width * i.height);
			if (!Number.isInteger(t) || t < 3) return null;
			let n = i.data instanceof Uint8Array || i.data instanceof Uint8ClampedArray;
			a = {
				data: i.data,
				width: i.width,
				height: i.height,
				channels: t,
				bottomUp: e.flipY !== !0,
				srgb: n
			};
		} else if (a = ks(i, e.colorSpace === Je), !a) return this.warn(`infinite-light image "${r}" could not be read back for octahedral conversion`), null;
		let { data: o, width: s, height: c } = Da(a, t.ctm, n), l = new be(o, s, c, Ge, Te);
		return l.mapping = Ce, l.minFilter = je, l.magFilter = je, l.needsUpdate = !0, l;
	}
	async _buildEnvironment(e) {
		let t = e.filter((e) => e.type === "infinite"), n = [];
		for (let e of t) if (!e.params.portal || !n.some((t) => t.params.portal && pc(t, e))) n.push(e);
		else for (let t of [
			"filename",
			"scale",
			"L"
		]) V(e.params, t);
		let r = [];
		for (let e of n) r.push(await this._infiniteLightTexture(e));
		return r.length === 0 ? null : r.length === 1 && r[0].gain === 1 ? { texture: r[0].texture } : { texture: hc(r, (e) => this.warn(e)) };
	}
	async _infiniteLightTexture(e) {
		let t = U(e.params, "scale", 1), n = W(e.params, "filename", null);
		if (n) try {
			let r = await this.resolveEnvironment(n);
			if (r) {
				let i = this._equirectFromInfiniteLight(r, e, t, n);
				return i ? {
					texture: i,
					gain: 1,
					name: `"${n}"`
				} : (r.mapping = Ce, {
					texture: r,
					gain: t,
					name: `"${n}"`
				});
			}
			this.warn(`infinite-light image not found: ${n}`);
		} catch (e) {
			this.warn(`failed to load infinite-light image ${n}: ${e.message}`);
		}
		let r = (await Qo(e.params, "L", {
			resolveNamedTexture: async () => null,
			warn: (e) => this.warn(e)
		})).map((e) => e * t), i = /* @__PURE__ */ new Float32Array(8);
		for (let e = 0; e < 2; e++) i[e * 4 + 0] = r[0], i[e * 4 + 1] = r[1], i[e * 4 + 2] = r[2], i[e * 4 + 3] = 1;
		let a = new be(i, 2, 1, Ge, Te);
		return a.mapping = Ce, a.minFilter = je, a.magFilter = je, a.needsUpdate = !0, {
			texture: a,
			gain: 1,
			name: "L"
		};
	}
	async _buildLamps(e, t) {
		let n = {
			resolveNamedTexture: async () => null,
			warn: (e) => this.warn(e)
		};
		for (let r of e) {
			if (!Xo.has(r.type)) continue;
			let e = new F().fromArray(this.convertHandedness ? B($o, r.ctm) : r.ctm), i = (t, n) => {
				let i = V(r.params, t)?.value;
				return new L().fromArray(i?.length >= 3 ? i : n).applyMatrix4(e);
			}, a = r.type === "distant" ? "L" : "I", o = V(r.params, a), s = o?.type === "blackbody" && o.value[0] >= Zo[0] && o.value[0] <= Zo[1] ? o.value[0] : 0, c = s ? [
				1,
				1,
				1
			] : await Qo(r.params, a, n), l = U(r.params, "scale", 1), u = i("from", [
				0,
				0,
				0
			]), d = i("to", [
				0,
				0,
				1
			]), f;
			if (r.type === "distant") {
				let e = U(r.params, "illuminance", -1);
				e > 0 && (l *= e), f = new Se(), f.userData.__luxConverted = !0;
			} else if (r.type === "point") {
				let e = U(r.params, "power", -1);
				l *= e > 0 ? e : 4 * Math.PI, f = new He(), f.userData.__candelaConverted = !0;
			} else {
				let e = Math.min(Math.max(U(r.params, "coneangle", 30), 0), 90) * Math.PI / 180, t = Math.min(Math.max(U(r.params, "conedeltaangle", 5) * Math.PI / 180, 0), e), n = Math.cos(e), i = Math.cos(e - t), a = U(r.params, "power", -1);
				a > 0 && (l *= a / (2 * Math.PI * (1 - i + (i - n) / 2))), l *= 4 * Math.PI, f = new Xe(), f.angle = e, f.penumbra = n < 1 ? Math.min((i - n) / (1 - n), 1) : 0, f.userData.__candelaConverted = !0;
			}
			let p = Math.max(c[0], c[1], c[2]);
			p > 0 && l > 0 && (f.color.setRGB(c[0] / p, c[1] / p, c[2] / p), f.intensity = p * l, s && Object.assign(f.userData, {
				useTemperature: !0,
				temperature: s
			}), f.name = `pbrt ${r.type}`, f.position.copy(u), f.decay = 2, f.distance = 0, f.target && (f.target.position.subVectors(d, u), f.add(f.target)), t.add(f));
		}
	}
	_reportUnsupportedLights(e) {
		for (let t of e) t.type !== "infinite" && !Xo.has(t.type) && this.warn(`light "${t.type}" not supported (only infinite, distant, point and spot lights and emissive area lights are mapped)`);
	}
}, _c = 1e3, vc = 2048, yc = 1e5;
function bc(e) {
	let t = e[0], n = (e) => {
		let t = e.lastIndexOf("/"), n = /^(.*?)(\d+)\.pbrt$/i.exec(e.slice(t + 1));
		return n ? {
			group: e.slice(0, t + 1) + "\0" + n[1].toLowerCase(),
			number: parseInt(n[2], 10)
		} : null;
	}, r = t ? n(t) : null;
	if (!r) return null;
	let i = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = n(t);
		e && e.group === r.group && !i.has(e.number) && i.set(e.number, t);
	}
	return i.size < 2 ? null : [...i].sort((e, t) => e[0] - t[0]).slice(0, _c).map(([e, t]) => ({
		path: t,
		number: e
	}));
}
function xc(e) {
	let t = e instanceof Float32Array || e instanceof Int32Array || e instanceof Uint32Array ? new Uint32Array(e.buffer, e.byteOffset, e.length) : null;
	t ||= new Uint32Array(Float32Array.from(e).buffer);
	let n = 2166136261;
	for (let e = 0; e < t.length; e++) n = Math.imul(n ^ t[e], 16777619), n ^= n >>> 15;
	return (n >>> 0).toString(36) + ":" + e.length;
}
function Sc(e) {
	let t = "";
	for (let n of Object.keys(e).sort()) {
		let { type: r, value: i } = e[n], a = ArrayBuffer.isView(i) || i.length > 16 && typeof i[0] == "number";
		t += `${r} ${n}=${a ? "#" + xc(i) : i.join(",")};`;
	}
	return t;
}
var Cc = class {
	constructor(e) {
		this.materialNames = /* @__PURE__ */ new Map();
		for (let [t, n] of e.namedMaterials) this.materialNames.set(n, t);
		this.cache = /* @__PURE__ */ new Map();
	}
	of(e) {
		let t = e.batch ? `#${xc(e.batch.P.subarray(0, e.batch.count * e.batch.stride))}#${xc(e.batch.width0.subarray(0, e.batch.count))}#${xc(e.batch.width1.subarray(0, e.batch.count))}` : "";
		return `${e.type}|${+!!e.reverseOrientation}|${Sc(e.params)}${t}|${this._material(e.material)}|${this._light(e.areaLight)}`;
	}
	_material(e) {
		if (!e) return "-";
		let t = this.cache.get(e);
		if (t === void 0) {
			let n = this.materialNames.get(e) ?? e._missingRef;
			t = n === void 0 ? "I:" + e.type + ":" + Sc(e.params) : "N:" + n, this.cache.set(e, t);
		}
		return t;
	}
	_light(e) {
		if (!e) return "-";
		let t = this.cache.get(e);
		return t === void 0 && this.cache.set(e, t = "L:" + e.type + ":" + Sc(e.params)), t;
	}
};
function wc(e, t) {
	let n = new Int32Array(t.length).fill(-1), r = 0;
	for (; r < e.length && r < t.length && e[r] === t[r];) n[r] = r, r++;
	let i = e.length, a = t.length;
	for (; i > r && a > r && e[i - 1] === t[a - 1];) n[--a] = --i;
	return r < i && r < a && !Tc(e, r, i, t, r, a, n) && Dc(e, r, i, t, r, a, n), n;
}
function Tc(e, t, n, r, i, a, o) {
	let s = n - t, c = a - i, l = Math.min(s + c, vc), u = l + 1, d = new Int32Array(2 * l + 3), f = [];
	for (let n = 0; n <= l; n++) {
		for (let a = -n; a <= n; a += 2) {
			let l = a === -n || a !== n && d[u + a - 1] < d[u + a + 1] ? d[u + a + 1] : d[u + a - 1] + 1, p = l - a;
			for (; l < s && p < c && e[t + l] === r[i + p];) l++, p++;
			if (d[u + a] = l, l >= s && p >= c) return f.push(d.slice(u - n, u + n + 1)), Ec(f, s, c, t, i, o), !0;
		}
		f.push(d.slice(u - n, u + n + 1));
	}
	return !1;
}
function Ec(e, t, n, r, i, a) {
	let o = t, s = n;
	for (let t = e.length - 1; t > 0; t--) {
		let n = e[t - 1], c = (e) => n[e + t - 1], l = o - s, u = l === -t || l !== t && c(l - 1) < c(l + 1) ? l + 1 : l - 1, d = c(u), f = d - u;
		for (; o > d && s > f;) a[i + --s] = r + --o;
		o = d, s = f;
	}
	for (; o > 0 && s > 0;) a[i + --s] = r + --o;
}
function Dc(e, t, n, r, i, a, o) {
	let s = /* @__PURE__ */ new Map();
	for (let r = t; r < n; r++) {
		let t = s.get(e[r]);
		t ? t.push(r) : s.set(e[r], [r]);
	}
	let c = /* @__PURE__ */ new Map();
	for (let e = i; e < a; e++) {
		let t = s.get(r[e]);
		if (!t) continue;
		let n = c.get(r[e]) ?? 0;
		n < t.length && (o[e] = t[n], c.set(r[e], n + 1));
	}
}
function Oc(e, t, n, r) {
	for (let i = 0; i < 16; i++) if (e[t + i] !== n[r + i]) return !1;
	return !0;
}
function kc(e, t, n) {
	let r = e.length, i = new Float32Array(16 * r), a = null, o = -1;
	for (let e = 0; e < r; e++) if (t(e)) {
		if (i.set(n(e), e * 16), o < 0) for (let t = 0; t < e; t++) i.copyWithin(t * 16, e * 16, e * 16 + 16);
		o = e;
	} else a ??= new Uint8Array(r).fill(1), a[e] = 0, o >= 0 && i.copyWithin(e * 16, o * 16, o * 16 + 16);
	return {
		times: e,
		matrices: i,
		visible: a
	};
}
function Ac(e) {
	if (e.visible) return !1;
	let t = e.matrices;
	for (let e = 16; e < t.length; e += 16) if (!Oc(t, 0, t, e)) return !1;
	return !0;
}
var jc = class {
	constructor(e, t) {
		this.times = Float32Array.from(e), this.name = t, this.base = null, this.frame = -1, this.keyIds = /* @__PURE__ */ new Map(), this.tracks = [], this.prev = null, this.placements = /* @__PURE__ */ new Map(), this.templates = /* @__PURE__ */ new Map(), this.cameras = [], this.warnings = /* @__PURE__ */ new Set();
	}
	addFrame(e) {
		let t = ++this.frame;
		t === 0 ? this.base = e : this._adoptDefinitions(e);
		for (let t of e.warnings) this.warnings.add(t);
		let n = new Cc(e), r = new Int32Array(e.shapes.length);
		for (let t = 0; t < r.length; t++) {
			let i = n.of(e.shapes[t]), a = this.keyIds.get(i);
			a === void 0 && this.keyIds.set(i, a = this.keyIds.size), r[t] = a;
		}
		let i = this.prev ? wc(this.prev.keys, r) : null, a = Array(r.length);
		for (let o = 0; o < r.length; o++) {
			let r = e.shapes[o], s = i && i[o] >= 0 ? this.prev.tracks[i[o]] : null;
			s ? (s.last = t, s.ctms ? s.ctms.push(r.ctm) : r.ctm !== s.shape.ctm && !Oc(r.ctm, 0, s.shape.ctm, 0) && (s.ctms = Array(t - s.first).fill(s.shape.ctm), s.ctms.push(r.ctm))) : (s = {
				shape: r,
				first: t,
				last: t,
				ctms: null
			}, t > 0 && this._adoptMaterial(r, n.materialNames), this.tracks.push(s)), a[o] = s;
		}
		this.prev = {
			keys: r,
			tracks: a
		}, this._addPlacements(e, t, this._resolveTemplates(e, t, n)), this.cameras.push(e.camera ? {
			cameraToWorld: e.camera.cameraToWorld,
			fov: e.camera.params?.fov?.value?.[0]
		} : null);
	}
	_adoptDefinitions(e) {
		for (let [t, n] of e.namedMaterials) this.base.namedMaterials.has(t) || this.base.namedMaterials.set(t, n);
		for (let [t, n] of e.namedTextures) this.base.namedTextures.has(t) || this.base.namedTextures.set(t, n);
	}
	_resolveTemplates(e, t, n) {
		let r = /* @__PURE__ */ new Map();
		for (let [i, a] of e.objects) {
			let e = "";
			for (let t of a) e += n.of(t) + "@" + Array.prototype.join.call(t.relativeCTM || t.ctm, ",") + ";";
			let o = i + "\0" + e, s = this.templates.get(o);
			if (s === void 0 && (s = t === 0 || !this.base.objects.has(i) ? i : `${i} @${t}`, this.templates.set(o, s), t > 0)) {
				for (let e of a) this._adoptMaterial(e, n.materialNames);
				this.base.objects.set(s, a);
			}
			r.set(i, s);
		}
		return r;
	}
	_adoptMaterial(e, t) {
		let n = e.material && t.get(e.material);
		n !== void 0 && (e.material = this.base.namedMaterials.get(n) ?? e.material);
	}
	_addPlacements(e, t, n) {
		for (let [r, i] of e.instances) {
			let e = n.get(r) ?? r, a = this.placements.get(e);
			if (a || this.placements.set(e, a = {
				counts: new Int32Array(this.times.length),
				diffs: /* @__PURE__ */ new Map()
			}), a.counts[t] = i.count, t === 0) continue;
			let o = this.base.instances.get(e), s = o?.count ?? 0;
			for (let e = 0; e < i.count; e++) {
				let n = e * 16;
				if (e < s && Oc(i.matrices, n, o.matrices, n)) continue;
				let r = a.diffs.get(e);
				r || a.diffs.set(e, r = /* @__PURE__ */ new Map()), r.set(t, i.matrices.slice(n, n + 16));
			}
		}
	}
	finish() {
		let e = this.base, t = this.times, n = this.frame + 1;
		e.shapes = this.tracks.map((e) => {
			let { shape: r, first: i, last: a, ctms: o } = e;
			return (i > 0 || a < n - 1 || o) && (r.motion = kc(t, (e) => e >= i && e <= a, (e) => o ? o[e - i] : r.ctm)), r;
		}), e.warnings = [...this.warnings], e.animatedInstances = this._finishPlacements(e, t, n);
		let r = this.cameras;
		if (r[0] && r.every(Boolean)) {
			let n = kc(t, () => !0, (e) => r[e].cameraToWorld), i = r.map((e) => e.fov ?? r[0].fov), a = i.some((e) => e !== i[0]);
			(!Ac(n) || a) && (e.camera.motion = {
				...n,
				fov: a ? Float32Array.from(i) : null
			});
		}
		return e.animation = {
			name: this.name,
			duration: t[n - 1],
			frames: n
		}, e;
	}
	_finishPlacements(e, t, n) {
		let r = [], i = 0;
		for (let [a, { counts: o, diffs: s }] of this.placements) {
			let c = e.instances.get(a), l = c?.count ?? 0, u = Math.max(...o.subarray(0, n)), d = [];
			for (let e = 0; e < u; e++) {
				let u = s.get(e), f = !!u;
				for (let t = 0; t < n && !f; t++) f = e >= o[t];
				if (f && r.length < yc) {
					let n = kc(t, (t) => e < o[t], (t) => u?.get(t) ?? c.matrices.subarray(e * 16, e * 16 + 16));
					r.push({
						name: a,
						motion: n
					});
				} else f && i++, e < l && d.push(e);
			}
			if (c && d.length !== l) {
				let t = new Float32Array(d.length * 16);
				d.forEach((e, n) => t.set(c.matrices.subarray(e * 16, e * 16 + 16), n * 16)), e.instanceCount -= l - d.length, c.matrices = t, c.matricesEnd = null, c.count = d.length;
			}
		}
		return i > 0 && e.warnings.push(`${i.toLocaleString()} moving placement(s) past ${yc.toLocaleString()} left static`), r;
	}
};
function Mc(e) {
	if (!e.hasMotion) return e;
	let { start: t, end: n } = e.transformTimes, r = n - t;
	if (!(r > 0)) return e;
	let i = Float32Array.of(0, r), a = (e, t, n, r) => {
		let a = /* @__PURE__ */ new Float32Array(32);
		for (let i = 0; i < 16; i++) a[i] = e[t + i], a[16 + i] = n[r + i];
		return {
			times: i,
			matrices: a,
			visible: null
		};
	};
	for (let t of e.shapes) t.ctmEnd && (t.motion = a(t.ctm, 0, t.ctmEnd, 0));
	e.animatedInstances = [];
	for (let t of e.instances.values()) {
		if (!t.matricesEnd) continue;
		let n = [];
		for (let r = 0; r < t.count; r++) {
			let i = r * 16;
			Oc(t.matrices, i, t.matricesEnd, i) || e.animatedInstances.length >= yc ? n.push(r) : e.animatedInstances.push({
				name: t.name,
				motion: a(t.matrices, i, t.matricesEnd, i)
			});
		}
		if (n.length !== t.count) {
			let r = new Float32Array(n.length * 16);
			n.forEach((e, n) => r.set(t.matrices.subarray(e * 16, e * 16 + 16), n * 16)), e.instanceCount -= t.count - n.length, t.matrices = r, t.count = n.length;
		}
		t.matricesEnd = null;
	}
	return e.camera?.cameraToWorldEnd && (e.camera.motion = {
		...a(e.camera.cameraToWorld, 0, e.camera.cameraToWorldEnd, 0),
		fov: null
	}), e.animation = {
		name: "Shutter motion",
		duration: r,
		frames: 2
	}, e;
}
// src/addons/archives/pbrt/index.js
var Nc = 2e6, Pc = new TextDecoder();
function Fc(e) {
	let t = e.replace(/\\/g, "/").split("/"), n = [];
	for (let e of t) e !== "" && e !== "." && (e === ".." ? n.pop() : n.push(e));
	return n.join("/");
}
function Ic(e, t) {
	return !e || t.startsWith("/") ? Fc(t) : Fc(`${e}/${t}`);
}
async function Lc(e, t = "scene file") {
	if (!e || e.length < 18 || e[0] !== 31 || e[1] !== 139) return e;
	try {
		if (typeof DecompressionStream > "u") return it(e);
		let t = new DataView(e.buffer, e.byteOffset + e.length - 4, 4).getUint32(0, !0), n = new ReadableStream({ start(t) {
			t.enqueue(e), t.close();
		} }).pipeThrough(new DecompressionStream("gzip")).getReader(), r = new Uint8Array(Math.min(t, e.length * 32)), i = 0;
		for (;;) {
			let { done: e, value: t } = await n.read();
			if (e) break;
			if (i + t.length > r.length) {
				let e = new Uint8Array(Math.max(r.length * 2, i + t.length));
				e.set(r.subarray(0, i)), r = e;
			}
			r.set(t, i), i += t.length;
		}
		return i === r.length ? r : r.subarray(0, i);
	} catch (e) {
		throw Error(`PBRT loader: ${t} is not readable gzip (${e.message || e.name})`, { cause: e });
	}
}
var Rc = class {
	constructor(e, t = null) {
		this.entries = e, this.source = t, this.records = [], this.byPath = /* @__PURE__ */ new Map(), this.byBase = /* @__PURE__ */ new Map();
		let n = (e, t, n, r = !1) => {
			let i = Fc(e).toLowerCase();
			if (this.byPath.has(i)) return;
			let a = {
				key: e,
				norm: i,
				bytes: t,
				lazy: n,
				packed: r
			};
			this.records.push(a), this.byPath.set(i, a);
			let o = i.split("/").pop(), s = this.byBase.get(o);
			s ? s.push(a) : this.byBase.set(o, [a]);
		};
		for (let t in e) n(t, e[t], !1);
		for (let e of t?.listing ?? []) e.offset !== void 0 && n(e.path, null, !0, !!e.packed);
	}
	async read(e) {
		return e ? e.bytes ? e.bytes : !e.lazy || !this.source ? null : this.source.read(e.key) : null;
	}
	_sliceable(e) {
		return e && !e.bytes && e.lazy && !e.packed && this.source?.slice;
	}
	async readBlob(e) {
		let t = this.findRecord(e);
		return this._sliceable(t) && !this.source.transient ? this.source.slice(t.key) : this.read(t);
	}
	async ranged(e) {
		let t = this.findRecord(e);
		if (this._sliceable(t)) {
			let e = await this.source.slice(t.key);
			return { read: async (t, n) => new Uint8Array(await e.slice(t, n).arrayBuffer()) };
		}
		let n = await this.read(t);
		return n && { read: async (e, t) => n.subarray(e, t) };
	}
	async readHead(e, t) {
		return e ? e.bytes ? e.bytes.subarray(0, t) : !e.lazy || !this.source ? null : this.source.readHead ? this.source.readHead(e.key, t) : this.source.read(e.key) : null;
	}
	async readPath(e, t = null) {
		let n = t !== null && this.findRecord(Ic(t, e)) || this.findRecord(e);
		return this.read(n);
	}
	release(e) {
		e.bytes = null, delete this.entries[e.key];
	}
	releasePath(e, t = null, n = null) {
		let r = t !== null && this.findRecord(Ic(t, e)) || this.findRecord(e);
		r?.lazy && (this.release(r), En(n));
	}
	releaseScenes() {
		for (let e of this.records) /\.pbrt(\.gz)?$/.test(e.norm) && this.release(e);
	}
	findRecord(e) {
		let t = Fc(e).toLowerCase();
		if (this.byPath.has(t)) return this.byPath.get(t);
		let n = this.byBase.get(t.split("/").pop());
		return n ? n.find((e) => e.norm.endsWith("/" + t)) || (n.length === 1 ? n[0] : null) : null;
	}
	find(e) {
		return this.findRecord(e)?.bytes ?? null;
	}
};
function zc(e, t, n = 0) {
	let r = t[0], i = e.length - t.length;
	outer: for (let a = e.indexOf(r, n); a >= 0 && a <= i; a = e.indexOf(r, a + 1)) {
		for (let n = 1; n < t.length; n++) if (e[a + n] !== t[n]) continue outer;
		return a;
	}
	return -1;
}
var Bc = (e) => Uint8Array.from(e, (e) => e.charCodeAt(0)), Vc = 4194304, Hc = Bc("WorldBegin"), Uc = [Bc("Include"), Bc("Import")];
function Wc(e, t) {
	for (let n = t - 1; n >= 0; n--) {
		let t = e[n];
		if (t === 10) return !0;
		if (t !== 32 && t !== 9) return !1;
	}
	return !0;
}
function Gc(e) {
	for (let t = zc(e, Hc); t >= 0; t = zc(e, Hc, t + 1)) if (Wc(e, t)) return !0;
	return !1;
}
function Kc(e, t) {
	for (let n of Uc) for (let r = zc(e, n); r >= 0; r = zc(e, n, r + 1)) {
		if (!Wc(e, r)) continue;
		let i = r + n.length;
		for (; i < e.length && (e[i] === 32 || e[i] === 9);) i++;
		if (e[i] !== 34) continue;
		let a = ++i;
		for (; i < e.length && e[i] !== 34 && e[i] !== 10;) i++;
		if (e[i] !== 34) continue;
		let o = Pc.decode(e.subarray(a, i));
		t.add(Fc(o).toLowerCase().split("/").pop());
	}
}
function qc(e) {
	let t = Object.keys(e).filter((e) => e.toLowerCase().endsWith(".pbrt"));
	if (t.length <= 1) return t;
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map();
	for (let i of t) {
		let t = e[i];
		r.set(i, Gc(t)), Kc(t, n);
	}
	return Jc(t, r, n);
}
function Jc(e, t, n) {
	let r = (e, t) => {
		let n = e.filter(t);
		return n.length ? n : e;
	}, i = r(e, (e) => t.get(e));
	return i = r(i, (e) => !n.has(e.toLowerCase().split("/").pop())), i = r(i, (e) => /(^|\/)(scene|main)\.pbrt$/i.test(e)), i.sort((e, t) => {
		let n = e.split("/").length, r = t.split("/").length;
		return n === r ? e.length === t.length ? e < t ? -1 : +(e > t) : e.length - t.length : n - r;
	});
}
function Yc(e) {
	return qc(e)[0] || null;
}
async function Xc(e) {
	let t = e.records.filter((e) => e.norm.endsWith(".pbrt"));
	if (t.length === 0) return [];
	if (t.length === 1) return [t[0].key];
	let n = async (n) => {
		let r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map(), a = !1;
		for (let o of t) {
			let t = await n(o);
			t && (i.set(o.key, Gc(t)), Kc(t, r), t.length >= Vc && (a = !0), o.lazy && (e.release(o), En(t)));
		}
		return {
			included: r,
			worlds: i,
			cut: a
		};
	}, r = await n((t) => e.readHead(t, Vc)), { included: i, worlds: a } = [...r.worlds.values()].filter(Boolean).length === 1 || !r.cut ? r : await n((t) => e.read(t));
	return Jc(t.map((e) => e.key), a, i);
}
async function Zc(e) {
	let { vfs: t, source: n, plyParser: r, imageFromBytes: i, envFromBytes: a, convertHandedness: o } = e, s = new Rc(t, n), c = [], l = await Xc(s);
	if (l.length === 0) throw Error("PBRT loader: no .pbrt file found in archive");
	let u = e.entryPath && l.includes(e.entryPath) ? e.entryPath : null;
	e.entryPath && !u && c.push(`PBRT entry "${e.entryPath}" is not a scene in this archive — auto-detecting instead`);
	let d = u || l[0], f = new Er(), p = /* @__PURE__ */ new Map(), m = async (e, t) => {
		let n;
		try {
			let r = await s.readPath(e, t);
			n = r ? Di(r) : {
				samples: null,
				problem: "not found"
			};
		} catch (e) {
			n = {
				samples: null,
				problem: e.message
			};
		}
		return n.samples || c.push(`spectrum file "${e}": ${n.problem}`), n.samples;
	}, h = async (t) => {
		let n = await Lc(await s.readPath(t), t);
		if (!n) throw Error(`PBRT loader: entry "${t}" not readable`);
		let r = new Dr({
			resolveInclude: async (e, t) => Lc(await s.readPath(e, t), e),
			releaseInclude: (e, t, n) => s.releasePath(e, t, n),
			maxPlacements: e.maxPlacements,
			instanceIncludes: e.instanceIncludes,
			usage: f
		}), i = t.includes("/") ? t.slice(0, t.lastIndexOf("/")) : "", a = await r.parse(n, i);
		s.releasePath(t, null, n);
		for (let e of a.spectrumFiles) {
			let t = `${i}\0${e.value[0]}`;
			p.has(t) || p.set(t, await m(e.value[0], i));
			let n = p.get(t);
			n && e.value.splice(0, e.value.length, ...n);
		}
		return a;
	}, g = performance.now(), _ = !u && e.animation !== !1 ? bc(l) : null, v;
	if (_) {
		let e = await h(_[0].path), t = e.instanceCount;
		for (let n of e.shapes) t += n?.batch?.count ?? 1;
		if (t > Nc) c.push(`${_.length} animation frames found, but the scene is too large to parse once per frame — loaded "${_[0].path}" only`), _ = null, v = Mc(e);
		else {
			let t = new jc(_.map((e) => (e.number - _[0].number) / 30), Qc(_));
			t.addFrame(e);
			for (let e = 1; e < _.length; e++) t.addFrame(await h(_[e].path));
			v = t.finish();
		}
	} else v = Mc(await h(d));
	let y = performance.now() - g;
	s.releaseScenes();
	let b = (e) => e.byteOffset === 0 && e.byteLength === e.buffer.byteLength ? e.buffer : e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength), x = /* @__PURE__ */ new Map(), S = [...v.namedTextures.values()].some((e) => e.class === "ptex"), C = async (e) => {
		let t = await s.read(e);
		if (!t) return null;
		s.release(e);
		let n = r(b(t)), i = S ? Ko(t) : null;
		return i && (n.userData.faceIndices = i), n;
	}, w = new gc({
		convertHandedness: o,
		maxTriangles: e.maxTriangles,
		maxPlacements: e.maxPlacements,
		mergeShapesAbove: e.mergeShapesAbove,
		curveSteps: e.curveSteps,
		curveSides: e.curveSides,
		curveTolerance: e.curveTolerance,
		ptexMemory: e.ptexMemory,
		ptexPageSize: e.ptexPageSize,
		displacementTriangles: e.displacementTriangles,
		pause: e.pause,
		usage: f,
		resolvePtex: (e) => s.ranged(e),
		resolvePLY: async (e) => {
			let t = s.findRecord(e);
			return t ? (x.has(t.norm) || x.set(t.norm, await C(t)), x.get(t.norm)) : null;
		},
		resolveImage: async (e) => {
			let t = await s.readBlob(e);
			return t ? i(t, e, () => s.readBlob(e)) : null;
		},
		resolveEnvironment: async (e) => {
			let t = await s.readPath(e);
			return t ? (a || i)(t, e) : null;
		},
		resolveFile: (e) => s.readPath(e)
	}), T = performance.now(), E, D;
	try {
		E = await w.build(v);
	} finally {
		w.releaseImages(), D = f.finish();
	}
	return {
		...E,
		parameters: D,
		entryPath: _ ? _[0].path : d,
		frames: _ ? _.map((e) => e.path) : null,
		candidates: l,
		warnings: [...c, ...E.warnings ?? []],
		parseMs: y,
		buildMs: performance.now() - T
	};
}
function Qc(e) {
	let t = e[0].path.split("/");
	return `${t.length > 1 ? t[t.length - 2] : t[0].replace(/\d+\.pbrt$/i, "") || "frames"} · frames ${e[0].number}–${e[e.length - 1].number}`;
}
// src/addons/archives/usd/USDLayer.js
var $c = class {
	constructor(e, t) {
		this.asset = e, this.path = t;
	}
}, el = () => ({
	explicit: null,
	prepend: [],
	append: [],
	add: [],
	delete: []
}), tl = (e) => e instanceof $c ? `${e.asset}\u0000${e.path}` : String(e);
function nl(e, t = null) {
	let n = [];
	for (let r = e.length - 1; r >= 0; r--) {
		let i = e[r];
		if (!i) continue;
		let a = (e) => e.map((e) => ({
			value: e,
			source: t ? t[r] : null
		}));
		if (i.explicit) {
			n = a(i.explicit);
			continue;
		}
		let o = (e) => {
			let t = new Set(e.map(tl));
			t.size && (n = n.filter((e) => !t.has(tl(e.value))));
		};
		o(i.delete);
		let s = new Set(n.map((e) => tl(e.value)));
		for (let e of a(i.add)) s.has(tl(e.value)) || n.push(e);
		o(i.prepend), n = [...a(i.prepend), ...n], o(i.append), n = [...n, ...a(i.append)];
	}
	return n;
}
function rl(e, t, n) {
	t === "explicit" ? e.explicit = n : t !== "reorder" && e[t].push(...n);
}
var il = class {
	constructor(e) {
		this.name = e, this.rel = !1, this.type = "", this._value = void 0, this._lazyValue = null, this.hasValue = !1, this._timeSamples = null, this._lazySamples = null, this.targets = null, this.connections = null, this.meta = {}, this.uniform = !1, this.custom = !1;
	}
	get value() {
		return this._lazyValue &&= (this._value = this._lazyValue(), null), this._value;
	}
	set value(e) {
		this._value = e, this._lazyValue = null;
	}
	get timeSamples() {
		return this._lazySamples &&= (this._timeSamples = this._lazySamples(), null), this._timeSamples;
	}
	set timeSamples(e) {
		this._timeSamples = e, this._lazySamples = null;
	}
	setTargets(e, t) {
		rl(this.targets ??= el(), e, t);
	}
	setConnections(e, t) {
		rl(this.connections ??= el(), e, t);
	}
}, al = class e {
	constructor(e) {
		this.name = e, this.specifier = "over", this.typeName = "", this.meta = {}, this.arcs = null, this.variantSelection = null, this.variantSets = null, this.children = null, this.props = null, this.reorder = null;
	}
	child(t, n = !1) {
		let r = this.children?.get(t) ?? null;
		return !r && n && (this.children ??= /* @__PURE__ */ new Map(), this.children.set(t, r = new e(t))), r;
	}
	variant(t, n, r = !1) {
		let i = this.variantSets?.get(t) ?? null;
		if (!i) {
			if (!r) return null;
			this.variantSets ??= /* @__PURE__ */ new Map(), this.variantSets.set(t, i = /* @__PURE__ */ new Map());
		}
		let a = i.get(n) ?? null;
		return !a && r && n && i.set(n, a = new e(n)), a;
	}
	property(e, t = !1) {
		let n = this.props?.get(e) ?? null;
		return !n && t && (this.props ??= /* @__PURE__ */ new Map(), this.props.set(e, n = new il(e))), n;
	}
	setArc(e, t, n) {
		this.arcs ??= {}, rl(this.arcs[e] ??= el(), t, n);
	}
}, ol = class {
	constructor(e) {
		this.path = e, this.meta = {}, this.root = new al(""), this.root.specifier = "def";
	}
}, K = {
	Bool: 1,
	UChar: 2,
	Int: 3,
	UInt: 4,
	Int64: 5,
	UInt64: 6,
	Half: 7,
	Float: 8,
	Double: 9,
	String: 10,
	Token: 11,
	AssetPath: 12,
	Matrix2d: 13,
	Matrix3d: 14,
	Matrix4d: 15,
	Quatd: 16,
	Quatf: 17,
	Quath: 18,
	Vec2d: 19,
	Vec2f: 20,
	Vec2h: 21,
	Vec2i: 22,
	Vec3d: 23,
	Vec3f: 24,
	Vec3h: 25,
	Vec3i: 26,
	Vec4d: 27,
	Vec4f: 28,
	Vec4h: 29,
	Vec4i: 30,
	Dictionary: 31,
	TokenListOp: 32,
	StringListOp: 33,
	PathListOp: 34,
	ReferenceListOp: 35,
	IntListOp: 36,
	Int64ListOp: 37,
	UIntListOp: 38,
	UInt64ListOp: 39,
	PathVector: 40,
	TokenVector: 41,
	Specifier: 42,
	Permission: 43,
	Variability: 44,
	VariantSelectionMap: 45,
	TimeSamples: 46,
	Payload: 47,
	DoubleVector: 48,
	LayerOffsetVector: 49,
	StringVector: 50,
	ValueBlock: 51,
	Value: 52,
	PayloadListOp: 55,
	TimeCode: 56
}, sl = {
	[K.Bool]: [1, "bool"],
	[K.UChar]: [1, "u8"],
	[K.Int]: [1, "i32"],
	[K.UInt]: [1, "u32"],
	[K.Int64]: [1, "i64"],
	[K.UInt64]: [1, "u64"],
	[K.Half]: [1, "f16"],
	[K.Float]: [1, "f32"],
	[K.Double]: [1, "f64"],
	[K.TimeCode]: [1, "f64"],
	[K.Matrix2d]: [4, "f64"],
	[K.Matrix3d]: [9, "f64"],
	[K.Matrix4d]: [16, "f64"],
	[K.Quatd]: [4, "f64"],
	[K.Quatf]: [4, "f32"],
	[K.Quath]: [4, "f16"],
	[K.Vec2d]: [2, "f64"],
	[K.Vec2f]: [2, "f32"],
	[K.Vec2h]: [2, "f16"],
	[K.Vec2i]: [2, "i32"],
	[K.Vec3d]: [3, "f64"],
	[K.Vec3f]: [3, "f32"],
	[K.Vec3h]: [3, "f16"],
	[K.Vec3i]: [3, "i32"],
	[K.Vec4d]: [4, "f64"],
	[K.Vec4f]: [4, "f32"],
	[K.Vec4h]: [4, "f16"],
	[K.Vec4i]: [4, "i32"]
}, cl = /* @__PURE__ */ new Set([
	K.Vec2d,
	K.Vec2f,
	K.Vec2i,
	K.Vec3d,
	K.Vec3f,
	K.Vec3h,
	K.Vec3i,
	K.Vec4d,
	K.Vec4f,
	K.Vec4h,
	K.Vec4i
]), ll = {
	[K.Matrix2d]: 2,
	[K.Matrix3d]: 3,
	[K.Matrix4d]: 4
}, ul = null, dl = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(4));
function fl() {
	if (ul) return ul;
	ul = /* @__PURE__ */ new Float32Array(65536);
	for (let e = 0; e < 65536; e++) {
		let t = e & 32768 ? -1 : 1, n = e >> 10 & 31, r = e & 1023;
		ul[e] = n === 0 ? t * 2 ** -14 * (r / 1024) : n === 31 ? r ? NaN : t * Infinity : t * 2 ** (n - 15) * (1 + r / 1024);
	}
	return ul;
}
function pl(e, t, n, r, i) {
	let a = t;
	for (; a < n;) {
		let t = e[a++], o = t >> 4;
		if (o === 15) {
			let t;
			do
				t = e[a++], o += t;
			while (t === 255);
		}
		if (r.set(e.subarray(a, a + o), i), a += o, i += o, a >= n) break;
		let s = e[a] | e[a + 1] << 8;
		a += 2;
		let c = (t & 15) + 4;
		if (c === 19) {
			let t;
			do
				t = e[a++], c += t;
			while (t === 255);
		}
		let l = i - s;
		if (s >= c) r.copyWithin(i, l, l + c), i += c;
		else for (let e = 0; e < c; e++) r[i++] = r[l++];
	}
	return i;
}
function ml(e, t) {
	let n = new Uint8Array(t), r = e[0];
	if (r === 0) return n.subarray(0, pl(e, 1, e.length, n, 0));
	let i = new DataView(e.buffer, e.byteOffset, e.byteLength), a = 1, o = 0;
	for (let t = 0; t < r; t++) {
		let t = i.getInt32(a, !0);
		a += 4, o = pl(e, a, a + t, n, o), a += t;
	}
	return n.subarray(0, o);
}
function hl(e, t, n) {
	let r = new DataView(e.buffer, e.byteOffset, e.byteLength), i = n ? r.getBigInt64(0, !0) : r.getInt32(0, !0), a = n ? 8 : 4, o = a + (t * 2 + 7 >> 3), s = n ? new Float64Array(t) : new Int32Array(t), c = n ? 0n : 0;
	for (let l = 0; l < t;) {
		let u = e[a++];
		for (let e = 0; e < 4 && l < t; e++, l++) {
			let t = u >> e * 2 & 3, a;
			t === 0 ? a = i : n ? t === 1 ? (a = r.getInt16(o, !0), o += 2) : t === 2 ? (a = r.getInt32(o, !0), o += 4) : (a = r.getBigInt64(o, !0), o += 8) : t === 1 ? (a = r.getInt8(o), o += 1) : t === 2 ? (a = r.getInt16(o, !0), o += 2) : (a = r.getInt32(o, !0), o += 4), n ? (c = BigInt.asIntN(64, c + BigInt(a)), s[l] = Number(c)) : (c = c + a | 0, s[l] = c);
		}
	}
	return s;
}
var gl = class {
	constructor(e) {
		if (this.buffer = e, this.bytes = new Uint8Array(e), this.view = new DataView(e), this.pos = 0, String.fromCharCode(...this.bytes.subarray(0, 8)) !== "PXR-USDC") throw Error("not a usdc layer");
		if (this.major = this.bytes[8], this.minor = this.bytes[9], this.patch = this.bytes[10], this.older(0, 4)) throw Error(`usdc ${this.major}.${this.minor}.${this.patch} predates 0.4.0 and is not read`);
		this.pos = 16, this.pos = this.u64(), this.sections = {};
		for (let e = this.u64(); e > 0; e--) {
			let e = "";
			for (let t = 0; t < 16; t++) {
				let n = this.bytes[this.pos + t];
				if (n === 0) break;
				e += String.fromCharCode(n);
			}
			this.pos += 16, this.sections[e] = {
				start: this.u64(),
				size: this.u64()
			};
		}
		this.readTokens(), this.readStrings(), this.readFields(), this.readFieldSets(), this.readPaths(), this.readSpecs();
	}
	older(e, t) {
		return this.major < e || this.major === e && this.minor < t;
	}
	seek(e) {
		let t = this.sections[e];
		return t ? (this.pos = t.start, !0) : !1;
	}
	u8() {
		return this.bytes[this.pos++];
	}
	i8() {
		let e = this.view.getInt8(this.pos);
		return this.pos += 1, e;
	}
	u32() {
		let e = this.view.getUint32(this.pos, !0);
		return this.pos += 4, e;
	}
	i32() {
		let e = this.view.getInt32(this.pos, !0);
		return this.pos += 4, e;
	}
	u64() {
		let e = this.view.getUint32(this.pos, !0), t = this.view.getUint32(this.pos + 4, !0);
		return this.pos += 8, t * 4294967296 + e;
	}
	i64() {
		let e = this.view.getUint32(this.pos, !0), t = this.view.getInt32(this.pos + 4, !0);
		return this.pos += 8, t * 4294967296 + e;
	}
	f64() {
		let e = this.view.getFloat64(this.pos, !0);
		return this.pos += 8, e;
	}
	ints(e, t = !1) {
		let n = this.u64(), r = this.bytes.subarray(this.pos, this.pos + n);
		return this.pos += n, hl(ml(r, (t ? 8 : 4) + (e * 2 + 7 >> 3) + e * (t ? 8 : 4)), e, t);
	}
	readTokens() {
		if (this.tokens = [], !this.seek("TOKENS")) return;
		let e = this.u64(), t = this.u64(), n = this.u64(), r = ml(this.bytes.subarray(this.pos, this.pos + n), t), i = new TextDecoder(), a = 0;
		for (let t = 0; t < e; t++) {
			let e = a;
			for (; e < r.length && r[e] !== 0;) e++;
			this.tokens.push(i.decode(r.subarray(a, e))), a = e + 1;
		}
	}
	readStrings() {
		if (this.strings = [], this.seek("STRINGS")) for (let e = this.u64(); e > 0; e--) this.strings.push(this.u32());
	}
	readFields() {
		if (!this.seek("FIELDS")) return;
		let e = this.u64();
		this.fieldTokens = this.ints(e);
		let t = this.u64(), n = ml(this.bytes.subarray(this.pos, this.pos + t), e * 8);
		this.fieldReps = new Uint32Array(n.slice().buffer);
	}
	readFieldSets() {
		this.fieldSets = /* @__PURE__ */ new Int32Array(), this.seek("FIELDSETS") && (this.fieldSets = this.ints(this.u64()));
	}
	readPaths() {
		if (!this.seek("PATHS")) return;
		let e = this.u64(), t = this.u64(), n = this.ints(t), r = this.ints(t), i = this.ints(t);
		this.pathParent = new Int32Array(e).fill(-1), this.pathElement = Array(e).fill(""), this.pathIsProperty = new Uint8Array(e);
		let a = [[0, -1]];
		for (; a.length;) {
			let [e, t] = a.pop();
			for (;;) {
				let o = n[e];
				if (t >= 0) {
					let n = r[e];
					this.pathParent[o] = t, this.pathElement[o] = this.tokens[Math.abs(n)] ?? "", this.pathIsProperty[o] = +(n < 0);
				}
				let s = i[e], c = s > 0 || s === -1, l = s >= 0;
				if (c && l && a.push([e + s, t]), c) t = o;
				else if (!l) break;
				e++;
			}
		}
		this.pathStrings = Array(e);
	}
	readSpecs() {
		if (this.specPaths = this.specFieldSets = this.specTypes = /* @__PURE__ */ new Int32Array(), !this.seek("SPECS")) return;
		let e = this.u64();
		this.specPaths = this.ints(e), this.specFieldSets = this.ints(e), this.specTypes = this.ints(e);
	}
	path(e) {
		let t = this.pathStrings[e];
		if (t !== void 0) return t;
		let n = this.pathParent[e], r = this.pathElement[e];
		if (n < 0) t = "/";
		else {
			let i = this.path(n);
			t = this.pathIsProperty[e] ? `${i}.${r}` : r.startsWith("{") ? i + r : i === "/" ? `/${r}` : `${i}/${r}`;
		}
		return this.pathStrings[e] = t, t;
	}
	fieldsOf(e) {
		let t = [];
		for (let n = e; n < this.fieldSets.length; n++) {
			let e = this.fieldSets[n];
			if (e < 0) break;
			t.push([
				this.tokens[this.fieldTokens[e]],
				this.fieldReps[e * 2],
				this.fieldReps[e * 2 + 1]
			]);
		}
		return t;
	}
	value(e, t) {
		let n = t >>> 16 & 255, r = e + (t & 65535) * 4294967296;
		if (n === K.TimeSamples) return this.timeSamples(r);
		if (t & 1073741824) return this.inlined(n, e);
		let i = !!(t & 2147483648);
		if (i && r === 0) return [];
		let a = this.pos;
		this.pos = r;
		let o = i ? this.array(n, !!(t & 536870912)) : this.scalar(n);
		return this.pos = a, o;
	}
	inlined(e, t) {
		switch (e) {
			case K.Bool: return t !== 0;
			case K.Int: return t | 0;
			case K.Float:
			case K.Double:
			case K.TimeCode: return dl.setUint32(0, t, !0), dl.getFloat32(0, !0);
			case K.Half: return fl()[t & 65535];
			case K.Token:
			case K.AssetPath: return this.tokens[t] ?? "";
			case K.String: return this.tokens[this.strings[t]] ?? "";
			case K.Vec2h: return [fl()[t & 65535], fl()[t >>> 16]];
			case K.ValueBlock: return null;
			case K.Dictionary: return {};
		}
		let n = (e) => t >>> e * 8 << 24 >> 24;
		if (cl.has(e)) return Array.from({ length: sl[e][0] }, (e, t) => n(t));
		let r = ll[e];
		if (r) {
			let e = Array(r * r).fill(0);
			for (let t = 0; t < r; t++) e[t * r + t] = n(t);
			return e;
		}
		return t;
	}
	element(e) {
		switch (e) {
			case "bool": return this.u8() !== 0;
			case "u8": return this.u8();
			case "i32": return this.i32();
			case "u32": return this.u32();
			case "i64": return this.i64();
			case "u64": return this.u64();
			case "f16": {
				let e = fl()[this.view.getUint16(this.pos, !0)];
				return this.pos += 2, e;
			}
			case "f32": {
				let e = this.view.getFloat32(this.pos, !0);
				return this.pos += 4, e;
			}
			default: return this.f64();
		}
	}
	listOp(e) {
		let t = this.u8(), n = el(), r = () => {
			let t = [];
			for (let n = this.u64(); n > 0; n--) t.push(e());
			return t;
		};
		return t & 1 && (n.explicit = []), t & 2 && (n.explicit = r()), t & 4 && (n.add = r()), t & 32 && (n.prepend = r()), t & 64 && (n.append = r()), t & 8 && (n.delete = r()), t & 16 && r(), n;
	}
	string() {
		return this.tokens[this.strings[this.u32()]] ?? "";
	}
	reference() {
		let e = this.string(), t = this.path(this.u32());
		return this.f64(), this.f64(), this.dictionary(), new $c(e, t === "/" ? "" : t);
	}
	payload() {
		let e = this.string(), t = this.path(this.u32());
		return this.older(0, 8) || (this.f64(), this.f64()), new $c(e, t === "/" ? "" : t);
	}
	recursive() {
		let e = this.pos;
		return this.pos = e + this.i64(), this.value(this.u32(), this.u32());
	}
	dictionary() {
		let e = {};
		for (let t = this.u64(); t > 0; t--) {
			let t = this.string();
			e[t] = this.recursive();
		}
		return e;
	}
	scalar(e) {
		let t = sl[e];
		if (t) return t[0] === 1 ? this.element(t[1]) : Array.from({ length: t[0] }, () => this.element(t[1]));
		switch (e) {
			case K.String: return this.string();
			case K.Token:
			case K.AssetPath: return this.tokens[this.u32()] ?? "";
			case K.Specifier:
			case K.Permission:
			case K.Variability: return this.u32();
			case K.Dictionary: return this.dictionary();
			case K.TokenListOp: return this.listOp(() => this.tokens[this.u32()] ?? "");
			case K.StringListOp: return this.listOp(() => this.string());
			case K.PathListOp: return this.listOp(() => this.path(this.u32()));
			case K.ReferenceListOp: return this.listOp(() => this.reference());
			case K.PayloadListOp: return this.listOp(() => this.payload());
			case K.IntListOp: return this.listOp(() => this.i32());
			case K.UIntListOp: return this.listOp(() => this.u32());
			case K.Int64ListOp: return this.listOp(() => this.i64());
			case K.UInt64ListOp: return this.listOp(() => this.u64());
			case K.Payload: return this.payload();
			case K.PathVector: return Array.from({ length: this.u64() }, () => this.path(this.u32()));
			case K.TokenVector: return Array.from({ length: this.u64() }, () => this.tokens[this.u32()] ?? "");
			case K.StringVector: return Array.from({ length: this.u64() }, () => this.string());
			case K.DoubleVector: return Float64Array.from({ length: this.u64() }, () => this.f64());
			case K.LayerOffsetVector: return Array.from({ length: this.u64() }, () => [this.f64(), this.f64()]);
			case K.VariantSelectionMap: {
				let e = {};
				for (let t = this.u64(); t > 0; t--) {
					let t = this.string();
					e[t] = this.string();
				}
				return e;
			}
			case K.Value: return this.recursive();
			default: return null;
		}
	}
	typed(e, t) {
		let n = t * e.BYTES_PER_ELEMENT, r = new e(this.buffer.slice(this.pos, this.pos + n));
		return this.pos += n, r;
	}
	array(e, t) {
		this.older(0, 5) && this.u32();
		let n = this.older(0, 7) ? this.u32() : this.u64();
		if (t) return this.compressedArray(e, n);
		let r = sl[e];
		if (r) {
			let [e, t] = r, i = n * e;
			switch (t) {
				case "f32": return this.typed(Float32Array, i);
				case "f64": return this.typed(Float64Array, i);
				case "i32": return this.typed(Int32Array, i);
				case "u32": return this.typed(Uint32Array, i);
				case "u8": return this.typed(Uint8Array, i);
				case "f16": {
					let e = this.typed(Uint16Array, i), t = fl(), n = new Float32Array(i);
					for (let r = 0; r < i; r++) n[r] = t[e[r]];
					return n;
				}
				case "i64":
				case "u64": return Float64Array.from({ length: i }, () => this.element(t));
				default: return Array.from({ length: i }, () => this.element(t));
			}
		}
		switch (e) {
			case K.String:
			case K.AssetPath: return Array.from({ length: n }, () => this.string());
			case K.Token: return Array.from({ length: n }, () => this.tokens[this.u32()] ?? "");
			default: return null;
		}
	}
	compressedArray(e, t) {
		switch (e) {
			case K.Int: return this.ints(t);
			case K.UInt: return new Uint32Array(this.ints(t).buffer);
			case K.Int64: return this.ints(t, !0);
			case K.UInt64: return this.ints(t, !0).map((e) => e < 0 ? e + 2 ** 64 : e);
			case K.Half:
			case K.Float:
			case K.Double: {
				let n = e === K.Double ? Float64Array : Float32Array, r = this.i8();
				if (r === 105) return n.from(this.ints(t));
				if (r !== 116) throw Error(`usdc: unknown float array coding ${r}`);
				let i = Array.from({ length: this.u32() }, () => this.element(e === K.Half ? "f16" : e === K.Float ? "f32" : "f64")), a = this.ints(t), o = new n(t);
				for (let e = 0; e < t; e++) o[e] = i[a[e]];
				return o;
			}
			default: throw Error(`usdc: compressed array of type ${e} is not read`);
		}
	}
	timeSamples(e) {
		let t = this.pos;
		this.pos = e, this.pos = e + this.i64();
		let n = [this.u32(), this.u32()], r = this.pos;
		this.pos = r + this.i64();
		let i = [];
		for (let e = this.u64(); e > 0; e--) i.push([this.u32(), this.u32()]);
		this.pos = t;
		let a = i.map(([e, t]) => this.value(e, t));
		return new Map(Array.from(this.value(...n) ?? [], (e, t) => [e, a[t]]));
	}
}, _l = 6, vl = 7, yl = 10, bl = 1, xl = 8, Sl = [
	"def",
	"over",
	"class"
];
function Cl(e, t, n) {
	switch (t) {
		case "specifier":
			e.specifier = Sl[n] ?? "over";
			break;
		case "typeName":
			e.typeName = n || "";
			break;
		case "primChildren":
		case "properties":
		case "variantChildren":
		case "variantSetChildren": break;
		case "references":
		case "specializes":
		case "apiSchemas":
		case "variantSetNames":
			n && ((e.arcs ??= {})[t] = n);
			break;
		case "inheritPaths":
			n && ((e.arcs ??= {}).inherits = n);
			break;
		case "payload":
			n instanceof $c ? (e.arcs ??= {}).payload = {
				...el(),
				explicit: [n]
			} : n && ((e.arcs ??= {}).payload = n);
			break;
		case "variantSelection":
			n && (e.variantSelection = n);
			break;
		default: e.meta[t] = n;
	}
}
function wl(e, t = "") {
	let n = new gl(e), r = new ol(t), i = /* @__PURE__ */ new Map(), a = (e) => {
		let t = i.get(e);
		if (t) return t;
		let o = n.pathParent[e];
		if (o < 0) t = r.root;
		else {
			let r = a(o), i = n.pathElement[e];
			if (i.startsWith("{")) {
				let [e, n] = i.slice(1, -1).split("=");
				t = r.variant(e, n, !0) ?? r;
			} else t = r.child(i, !0);
		}
		return i.set(e, t), t;
	}, o = [];
	for (let e = 0; e < n.specTypes.length; e++) {
		let t = n.specTypes[e], i = n.specPaths[e], s = n.fieldsOf(n.specFieldSets[e]);
		if (t === vl) {
			for (let [e, t, i] of s) e !== "primChildren" && (r.meta[e] = n.value(t, i));
			continue;
		}
		if (t === _l || t === yl) {
			let e = a(i);
			for (let [t, r, i] of s) {
				let a = n.value(r, i);
				t === "primChildren" && a?.length && o.push([e, a]), Cl(e, t, a);
			}
			continue;
		}
		if (t !== bl && t !== xl || !n.pathIsProperty[i]) continue;
		let c = a(n.pathParent[i]).property(n.pathElement[i], !0);
		c.rel = t === xl;
		for (let [e, t, r] of s) if (e === "default") c.hasValue = !0, c._lazyValue = () => n.value(t, r);
		else if (e === "timeSamples") c._lazySamples = () => n.value(t, r);
		else {
			let i = n.value(t, r);
			e === "typeName" ? c.type = i : e === "targetPaths" ? c.targets = i : e === "connectionPaths" ? c.connections = i : e === "variability" ? c.uniform = i === 1 : e === "custom" ? c.custom = i === !0 : c.meta[e] = i;
		}
	}
	for (let [e, t] of o) {
		if (!e.children) continue;
		let n = /* @__PURE__ */ new Map();
		for (let r of t) e.children.has(r) && n.set(r, e.children.get(r));
		for (let [t, r] of e.children) n.has(t) || n.set(t, r);
		e.children = n;
	}
	return r;
}
// src/addons/archives/usd/USDText.js
var Tl = /* @__PURE__ */ new Set([
	"prepend",
	"append",
	"add",
	"delete",
	"reorder"
]), El = /* @__PURE__ */ new Set([
	"def",
	"over",
	"class"
]), Dl = /* @__PURE__ */ new Set([
	"custom",
	"uniform",
	"varying",
	"config"
]), Ol = {
	int: Int32Array,
	int2: Int32Array,
	int3: Int32Array,
	int4: Int32Array,
	uint: Uint32Array,
	uchar: Uint8Array,
	int64: Float64Array,
	uint64: Float64Array
}, kl = /* @__PURE__ */ new Set([
	"double",
	"double2",
	"double3",
	"double4",
	"matrix2d",
	"matrix3d",
	"matrix4d",
	"quatd",
	"timecode",
	"point3d",
	"vector3d",
	"normal3d",
	"color3d",
	"color4d",
	"texCoord2d",
	"texCoord3d",
	"frame4d"
]), Al = /* @__PURE__ */ new Set([
	"token",
	"string",
	"asset",
	"bool",
	"dictionary",
	"opaque",
	"pathExpression"
]), jl = class {
	constructor(e) {
		this.asset = e;
	}
}, Ml = class {
	constructor(e) {
		this.path = e;
	}
}, Nl = (e) => e >= 65 && e <= 90 || e >= 97 && e <= 122 || e === 95, Pl = (e) => Nl(e) || e >= 48 && e <= 57 || e === 58 || e === 46, Fl = class {
	constructor(e) {
		this.s = e, this.i = 0;
	}
	fail(e) {
		let t = 1;
		for (let e = 0; e < this.i && e < this.s.length; e++) this.s.charCodeAt(e) === 10 && t++;
		throw Error(`usda line ${t}: ${e}`);
	}
	skip() {
		let e = this.s;
		for (;;) {
			let t = e.charCodeAt(this.i);
			if (t === 32 || t === 9 || t === 10 || t === 13 || t === 59) this.i++;
			else if (t === 35) for (; this.i < e.length && e.charCodeAt(this.i) !== 10;) this.i++;
			else return t;
		}
	}
	peek() {
		return this.skip();
	}
	startsNumber(e) {
		if (e >= 48 && e <= 57 || e === 46) return !0;
		if (e !== 45 && e !== 43) return !1;
		let t = this.s.charCodeAt(this.i + 1);
		return t >= 48 && t <= 57 || t === 46 || t === 105;
	}
	skipLayerOffset() {
		let e = this.i;
		if (this.peek() !== 40) return;
		this.i++;
		let t = this.peekIdent();
		if (this.i = e, t !== "offset" && t !== "scale") return;
		this.skip();
		let n = this.s.indexOf(")", this.i);
		n < 0 && this.fail("unterminated layer offset"), this.i = n + 1;
	}
	skipBlock() {
		this.eat("{");
		for (let e = 1; e > 0;) {
			let t = this.skip();
			Number.isNaN(t) && this.fail("unterminated block"), t === 34 || t === 39 ? this.string() : (t === 123 ? e++ : t === 125 && e--, this.i++);
		}
	}
	eat(e) {
		this.skip() !== e.charCodeAt(0) && this.fail(`expected "${e}", found "${this.s[this.i] ?? "end of file"}"`), this.i++;
	}
	maybe(e) {
		return this.skip() === e.charCodeAt(0) && (this.i++, !0);
	}
	ident() {
		Nl(this.skip()) || this.fail(`expected a name, found "${this.s[this.i] ?? "end of file"}"`);
		let e = this.i++;
		for (; Pl(this.s.charCodeAt(this.i));) this.i++;
		return this.s.slice(e, this.i);
	}
	peekIdent() {
		let e = this.i;
		if (!Nl(this.skip())) return this.i = e, null;
		let t = this.ident();
		return this.i = e, t;
	}
	string() {
		let e = this.skip();
		e !== 34 && e !== 39 && this.fail(`expected a string, found "${this.s[this.i] ?? "end of file"}"`);
		let t = this.s, n = t[this.i];
		if (t.startsWith(n + n + n, this.i)) {
			let e = t.indexOf(n + n + n, this.i + 3);
			e < 0 && this.fail("unterminated string");
			let r = t.slice(this.i + 3, e);
			return this.i = e + 3, r;
		}
		let r = "", i = ++this.i;
		for (;;) {
			let e = t.charCodeAt(this.i);
			if (Number.isNaN(e) && this.fail("unterminated string"), e === 92) {
				r += t.slice(i, this.i);
				let e = t[this.i + 1];
				r += e === "n" ? "\n" : e === "t" ? "	" : e, this.i += 2, i = this.i;
			} else {
				if (t[this.i] === n) break;
				this.i++;
			}
		}
		return r += t.slice(i, this.i), this.i++, r;
	}
	asset() {
		let e = this.s;
		if (e.startsWith("@@@", this.i)) {
			let t = e.indexOf("@@@", this.i + 3);
			t < 0 && this.fail("unterminated asset path");
			let n = e.slice(this.i + 3, t);
			return this.i = t + 3, n;
		}
		let t = e.indexOf("@", this.i + 1);
		t < 0 && this.fail("unterminated asset path");
		let n = e.slice(this.i + 1, t);
		return this.i = t + 1, n;
	}
	path() {
		let e = this.s.indexOf(">", this.i + 1);
		e < 0 && this.fail("unterminated path");
		let t = this.s.slice(this.i + 1, e);
		return this.i = e + 1, t;
	}
	number() {
		let e = this.s, t = this.i;
		if ((e[this.i] === "-" || e[this.i] === "+") && this.i++, e.startsWith("inf", this.i)) return this.i += 3, e[t] === "-" ? -Infinity : Infinity;
		for (; this.i < e.length;) {
			let t = e.charCodeAt(this.i);
			if (t >= 48 && t <= 57 || t === 46) this.i++;
			else if (t === 101 || t === 69) this.i++, (e[this.i] === "-" || e[this.i] === "+") && this.i++;
			else break;
		}
		let n = Number(e.slice(t, this.i));
		return Number.isNaN(n) && this.fail(`bad number "${e.slice(t, this.i)}"`), n;
	}
	value() {
		let e = this.skip();
		if (e === 40) return this.sequence(")");
		if (e === 91) return this.sequence("]");
		if (e === 123) return this.dictionary();
		if (e === 34 || e === 39) return this.string();
		if (e === 64) {
			let e = this.asset(), t = this.peek() === 60 ? new $c(e, this.path()) : new jl(e);
			return this.skipLayerOffset(), t;
		}
		if (e === 60) {
			let e = new Ml(this.path());
			return this.skipLayerOffset(), e;
		}
		if (this.startsNumber(e)) return this.number();
		let t = this.ident();
		return t === "true" ? !0 : t === "false" ? !1 : t === "None" ? null : t === "inf" ? Infinity : t === "nan" ? NaN : t;
	}
	sequence(e) {
		this.i++;
		let t = [];
		for (; this.peek() !== e.charCodeAt(0) && (t.push(this.value()), this.maybe(",")););
		return this.eat(e), t;
	}
	dictionary() {
		this.i++;
		let e = {};
		for (; this.peek() !== 125;) {
			if (this.startsNumber(this.peek())) {
				let t = this.number();
				this.eat(":"), e[t] = this.value(), this.maybe(",");
				continue;
			}
			let t = this.ident();
			this.peek() === 91 && this.s[this.i + 1] === "]" && (this.i += 2, t += "[]");
			let n = this.peek() === 34 || this.peek() === 39 ? this.string() : this.ident();
			this.eat("="), e[n] = Vl(t, this.value()), this.maybe(",");
		}
		return this.eat("}"), e;
	}
};
function Il(e) {
	if (e === null) return [];
	let t = Array.isArray(e) ? e : [e], n = [];
	for (let e of t) e instanceof $c ? n.push(e) : e instanceof jl ? n.push(new $c(e.asset, "")) : e instanceof Ml && n.push(new $c("", e.path));
	return n;
}
function Ll(e) {
	return e === null ? [] : (Array.isArray(e) ? e : [e]).filter((e) => e instanceof Ml).map((e) => e.path);
}
function Rl(e) {
	return e === null ? [] : (Array.isArray(e) ? e : [e]).map(String);
}
function zl(e) {
	return e instanceof jl ? e.asset : e instanceof Ml ? e.path : Array.isArray(e) ? e.map(zl) : e;
}
function Bl(e, t) {
	for (let n of e) Array.isArray(n) ? Bl(n, t) : t.push(n);
	return t;
}
function Vl(e, t) {
	if (t == null) return t;
	let n = e.endsWith("[]"), r = n ? e.slice(0, -2) : e;
	if (r === "bool") return Array.isArray(t) ? t.map((e) => !!e) : !!t;
	if (Al.has(r) || !Array.isArray(t)) return zl(t);
	let i = Bl(t, []);
	if (r.startsWith("quat")) for (let e = 0; e + 3 < i.length; e += 4) i.splice(e, 4, i[e + 1], i[e + 2], i[e + 3], i[e]);
	return n ? Ol[r] ? Ol[r].from(i) : kl.has(r) ? Float64Array.from(i) : Float32Array.from(i) : i;
}
function Hl(e, t, n, r) {
	switch (t) {
		case "references":
		case "payload":
			e.setArc(t, n, Il(r));
			return;
		case "inherits":
		case "specializes":
			e.setArc(t, n, Ll(r));
			return;
		case "variantSets":
			e.setArc("variantSetNames", n, Rl(r));
			return;
		case "apiSchemas":
			e.setArc("apiSchemas", n, Rl(r));
			return;
		case "variants":
			e.variantSelection = {
				...e.variantSelection ?? {},
				...r
			};
			return;
		default: e.meta[t] = zl(r);
	}
}
var Ul = class extends Fl {
	parse(e) {
		let t = new ol(e);
		if (this.s.charCodeAt(0) === 65279 && (this.i = 1), !this.s.startsWith("#usda", this.i)) throw Error("not a usda layer");
		for (; this.i < this.s.length && this.s.charCodeAt(this.i) !== 10;) this.i++;
		for (this.peek() === 40 && this.metadata((e, n, r) => {
			e === "subLayers" ? t.meta.subLayers = Il(r).map((e) => e.asset) : t.meta[e] = zl(r);
		}, (e) => {
			t.meta.doc = e;
		}); !Number.isNaN(this.peek());) this.prim(t.root);
		return t;
	}
	metadata(e, t = null) {
		for (this.eat("("); this.peek() !== 41;) {
			let n = this.peek();
			if (n === 34 || n === 39) {
				let e = this.string();
				t && t(e);
				continue;
			}
			let r = this.ident(), i = "explicit";
			Tl.has(r) && (i = r, r = this.ident()), this.eat("="), e(r, i, this.value());
		}
		this.eat(")");
	}
	prim(e) {
		let t = this.ident();
		El.has(t) || this.fail(`expected def, over or class, found "${t}"`);
		let n = this.peek() === 34 || this.peek() === 39 ? "" : this.ident(), r = this.string(), i = e.child(r, !0);
		i.specifier = t, i.typeName = n, this.peek() === 40 && this.metadata((e, t, n) => Hl(i, e, t, n), (e) => {
			i.meta.doc = e;
		}), this.body(i);
	}
	body(e) {
		for (this.eat("{"); this.peek() !== 125;) {
			let t = this.peekIdent();
			if (t === null && this.fail(`unexpected "${this.s[this.i] ?? "end of file"}" in a prim`), El.has(t)) this.prim(e);
			else if (t === "variantSet") this.variantSet(e);
			else if (t === "reorder") {
				this.ident();
				let t = this.ident();
				this.eat("=");
				let n = Rl(this.value());
				t === "nameChildren" && (e.reorder = n);
			} else this.property(e);
		}
		this.eat("}");
	}
	variantSet(e) {
		this.ident();
		let t = this.string();
		for (this.eat("="), this.eat("{"); this.peek() !== 125;) {
			let n = e.variant(t, this.string(), !0);
			this.peek() === 40 && this.metadata((e, t, r) => Hl(n, e, t, r)), this.body(n);
		}
		this.eat("}");
	}
	property(e) {
		let t = this.ident(), n = "explicit", r = !1, i = !1;
		for (;;) {
			if (Tl.has(t)) n = t;
			else if (Dl.has(t)) t === "uniform" && (r = !0), t === "custom" && (i = !0);
			else break;
			t = this.ident();
		}
		if (t === "rel") {
			let t = this.ident(), r = e.property(t, !0);
			if (r.rel = !0, r.custom = i, this.maybe("=")) {
				let e = this.value();
				r.setTargets(n, Ll(e));
			}
			this.peek() === 40 && this.metadata((e, t, n) => {
				r.meta[e] = zl(n);
			}, () => {});
			return;
		}
		let a = t;
		this.peek() === 91 && this.s[this.i + 1] === "]" && (this.i += 2, a += "[]");
		let o = this.ident(), s = "default";
		for (let e of [
			".connect",
			".timeSamples",
			".spline"
		]) o.endsWith(e) && (s = e.slice(1), o = o.slice(0, -e.length));
		let c = e.property(o, !0);
		if (c.type = a, c.uniform = r || c.uniform, c.custom = i, this.maybe("=")) {
			if (s === "connect") c.setConnections(n, Ll(this.value()));
			else if (s === "timeSamples") {
				let e = this.value();
				c.timeSamples = new Map(Object.entries(e).map(([e, t]) => [Number(e), Vl(a, t)]).sort((e, t) => e[0] - t[0]));
			} else if (s === "spline") this.skipBlock();
			else {
				let e = this.value();
				c.value = e === null ? null : Vl(a, e), c.hasValue = !0;
			}
		}
		this.peek() === 40 && this.metadata((e, t, n) => {
			c.meta[e] = zl(n);
		}, (e) => {
			c.meta.doc = e;
		});
	}
};
function Wl(e, t = "") {
	return new Ul(e).parse(t);
}
// src/addons/archives/usd/MaterialX.js
var Gl = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'"
}, Kl = (e) => e.includes("&") ? e.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (e, t) => t[0] === "#" ? String.fromCodePoint(t[1] === "x" || t[1] === "X" ? parseInt(t.slice(2), 16) : parseInt(t.slice(1), 10)) : Gl[t] ?? e) : e, ql = /<([^\s/>]+)/y, Jl = /\s*([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/y, Yl = /\s*(\/?)>/y;
function Xl(e) {
	let t = {
		tag: "",
		attrs: {},
		children: []
	}, n = [t], r = 0, i = (t, n) => {
		let r = e.indexOf(t, n);
		if (r < 0) throw Error(`unterminated ${t === "-->" ? "comment" : "markup"}`);
		return r + t.length;
	};
	for (; (r = e.indexOf("<", r)) >= 0;) if (e.startsWith("<!--", r)) r = i("-->", r + 4);
	else if (e.startsWith("<![CDATA[", r)) r = i("]]>", r);
	else if (e[r + 1] === "?" || e[r + 1] === "!") r = i(">", r);
	else if (e[r + 1] === "/") {
		let t = i(">", r), a = e.slice(r + 2, t - 1).trim(), o = n.pop();
		if (n.length === 0 || o.tag !== a) throw Error(`</${a}> does not close <${o.tag}>`);
		r = t;
	} else {
		ql.lastIndex = r;
		let t = ql.exec(e);
		if (!t) throw Error(`malformed tag at ${r}`);
		let i = {
			tag: t[1],
			attrs: {},
			children: []
		}, a = ql.lastIndex;
		for (;;) {
			Jl.lastIndex = a;
			let t = Jl.exec(e);
			if (!t) break;
			i.attrs[t[1]] = Kl(t[2] ?? t[3]), a = Jl.lastIndex;
		}
		Yl.lastIndex = a;
		let o = Yl.exec(e);
		if (!o) throw Error(`malformed <${i.tag}>`);
		n[n.length - 1].children.push(i), o[1] || n.push(i), r = Yl.lastIndex;
	}
	if (n.length > 1) throw Error(`<${n[n.length - 1].tag}> is not closed`);
	return t;
}
var Zl = {
	float: "float",
	integer: "int",
	boolean: "bool",
	color3: "color3f",
	color4: "color4f",
	vector2: "float2",
	vector3: "float3",
	vector4: "float4",
	matrix33: "matrix3d",
	matrix44: "matrix4d",
	string: "string",
	filename: "asset",
	geomname: "string",
	floatarray: "float[]",
	integerarray: "int[]"
}, Ql = {
	color3: 3,
	color4: 4,
	vector2: 2,
	vector3: 3,
	vector4: 4,
	matrix33: 9,
	matrix44: 16
}, $l = /* @__PURE__ */ new Set([
	"color3",
	"color4",
	"vector2",
	"vector3",
	"vector4"
]), eu = {
	r: 0,
	g: 1,
	b: 2,
	a: 3,
	x: 0,
	y: 1,
	z: 2,
	w: 3
}, tu = {
	multiply: "in2",
	divide: "in2",
	add: "in2",
	subtract: "in2",
	modulo: "in2",
	power: "in2",
	min: "in2",
	max: "in2",
	clamp: "low",
	smoothstep: "low",
	mix: "mix"
}, nu = /* @__PURE__ */ new Set([
	"nodedef",
	"nodegraph",
	"implementation",
	"typedef",
	"look",
	"lookgroup",
	"collection",
	"geominfo",
	"propertyset",
	"variantset",
	"backdrop",
	"token",
	"input",
	"output",
	"parameter",
	"comment",
	"unitdef",
	"unittypedef",
	"targetdef",
	"attributedef",
	"material",
	"xi:include",
	"materialassign",
	"member"
]), q = (e) => {
	let t = String(e).replace(/[^A-Za-z0-9_]/g, "_");
	return /^[0-9]/.test(t) ? `_${t}` : t || "_";
}, ru = (e) => `"${String(e).replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\n/g, "\\n")}"`, iu = (e) => e.includes("@") ? `@@@${e}@@@` : `@${e}@`, au = (e) => String(e).split(/[\s,]+/).filter(Boolean).map(Number).map((e) => Number.isFinite(e) ? e : 0);
function ou(e, t) {
	switch (e) {
		case "float": return String(au(t)[0] ?? 0);
		case "integer": return String(Math.trunc(au(t)[0] ?? 0));
		case "boolean": return String(t).trim() === "true" ? "1" : "0";
		case "string":
		case "geomname": return ru(t);
		case "floatarray": return `[${au(t).join(", ")}]`;
		case "integerarray": return `[${au(t).map(Math.trunc).join(", ")}]`;
	}
	let n = Ql[e];
	if (!n) return null;
	let r = au(t), i = Array.from({ length: n }, (e, t) => r[t] ?? r[r.length - 1] ?? 0);
	if (e === "matrix33" || e === "matrix44") {
		let t = e === "matrix33" ? 3 : 4;
		return `( ${Array.from({ length: t }, (e, n) => `(${i.slice(n * t, n * t + t).join(", ")})`).join(", ")} )`;
	}
	return `(${i.join(", ")})`;
}
var su = (e) => Zl[e] ?? "token", J = (e, ...t) => e.children.filter((e) => t.includes(e.tag)), cu = (e) => J(e, "input", "parameter");
function lu(e, t) {
	let n = J(t, "token");
	return {
		fileprefix: t.attrs.fileprefix ?? e.fileprefix,
		colorspace: t.attrs.colorspace ?? e.colorspace,
		tokens: n.length ? {
			...e.tokens,
			...Object.fromEntries(n.map((e) => [e.attrs.name, e.attrs.value ?? ""]))
		} : e.tokens
	};
}
function uu(e, t) {
	let n = new Set(e.map((e) => e.attrs.name).filter(Boolean)), r = (e) => {
		let t = e;
		for (let r = 2; n.has(t); r++) t = `${e}${r}`;
		return n.add(t), t;
	};
	return e.flatMap((e) => {
		if (e.tag !== "material") return [e];
		let n = J(e, "shaderref").filter((e) => !/displacement/.test(e.attrs.node ?? ""));
		if (n.length === 0) return t("mtlx:noshaderref", `MaterialX material "${e.attrs.name}" has no surface shaderref — skipped`), [];
		let i = n[0], a = {
			tag: i.attrs.node,
			attrs: {
				name: r(i.attrs.name ?? `SR_${e.attrs.name}`),
				type: "surfaceshader",
				...i.attrs.nodedef && { nodedef: i.attrs.nodedef }
			},
			children: J(i, "bindinput", "bindparam").map((e) => ({
				tag: "input",
				attrs: e.attrs,
				children: []
			}))
		};
		return [a, {
			tag: "surfacematerial",
			attrs: {
				name: e.attrs.name,
				type: "material"
			},
			children: [{
				tag: "input",
				attrs: {
					name: "surfaceshader",
					type: "surfaceshader",
					nodename: a.attrs.name
				},
				children: []
			}]
		}];
	});
}
var du = class {
	constructor(e, t) {
		this.element = e, this.context = t, this.nodes = /* @__PURE__ */ new Map();
		for (let t of e.children) !nu.has(t.tag) && t.attrs.name && this.nodes.set(t.attrs.name, t);
	}
	output(e) {
		return J(this.element, "output").find((t) => t.attrs.name === e) ?? null;
	}
}, fu = (e) => [
	"nodename",
	"nodegraph",
	"output",
	"interfacename"
].some((t) => e.attrs[t] !== void 0), pu = (e, t) => e.flatMap((e) => e.split("\n")).map((e) => "    ".repeat(t) + e), mu = /^(tiled)?image$/, hu = (e) => e.includes("/") ? e.slice(0, e.lastIndexOf("/") + 1) : "";
function gu(e, t, n) {
	let r = new Set(e.map((e) => e.attrs.name).filter(Boolean)), i = [...e];
	for (let { href: e, text: a } of t) {
		let t;
		try {
			t = Xl(a).children.find((e) => e.tag === "materialx");
		} catch (t) {
			n(`mtlx:include:${e}`, `MaterialX include "${e}" could not be read: ${t.message}`);
			continue;
		}
		for (let n of t?.children ?? []) {
			if (n.tag === "xi:include" || !n.attrs.name || r.has(n.attrs.name)) continue;
			r.add(n.attrs.name);
			let a = n.attrs.colorspace ?? t.attrs.colorspace;
			i.push({
				...n,
				attrs: {
					...n.attrs,
					fileprefix: hu(e) + (n.attrs.fileprefix ?? t.attrs.fileprefix ?? ""),
					...a && { colorspace: a }
				}
			});
		}
	}
	return i;
}
function _u(e) {
	return J(Xl(e).children.find((e) => e.tag === "materialx") ?? { children: [] }, "xi:include").map((e) => e.attrs.href).filter(Boolean);
}
var vu = class {
	constructor(e, t, n = []) {
		this.warn = t;
		let r = e.children.find((e) => e.tag === "materialx");
		if (!r) throw Error("not a MaterialX document (no <materialx> element)");
		let i = {
			...r,
			children: uu(gu(r.children, n, t), t)
		}, a = lu({
			fileprefix: "",
			colorspace: null,
			tokens: {}
		}, i);
		this.doc = new du(i, a), this.graphs = new Map(J(i, "nodegraph").filter((e) => !e.attrs.nodedef).map((e) => [e.attrs.name, new du(e, lu(a, e))]));
		let o = new Map(J(i, "nodedef").map((e) => [e.attrs.name, e])), s = new Map(J(i, "nodegraph").map((e) => [e.attrs.name, e])), c = [...J(i, "nodegraph").filter((e) => e.attrs.nodedef).map((e) => [e.attrs.nodedef, e]), ...J(i, "implementation").filter((e) => e.attrs.nodegraph).map((e) => [e.attrs.nodedef, s.get(e.attrs.nodegraph)])];
		this.customs = c.flatMap(([e, t]) => o.get(e)?.attrs.node && t ? [{
			def: o.get(e),
			impl: t
		}] : []), this.expanding = /* @__PURE__ */ new Set(), J(i, "look", "lookgroup").length && t("mtlx:look", "MaterialX looks (material assignments to geometry) are not read"), this.materials = [...this.doc.nodes.values()].filter((e) => e.tag === "surfacematerial");
	}
	translate() {
		let e = [
			"#usda 1.0",
			"def \"MaterialX\"",
			"{",
			"    def \"Materials\"",
			"    {"
		], t = /* @__PURE__ */ new Set();
		for (let n of this.materials) {
			let r = q(n.attrs.name);
			t.has(r) || (t.add(r), e.push(...pu(this.material(n, `/MaterialX/Materials/${r}`), 2)));
		}
		return e.push("    }", "}"), e.join("\n") + "\n";
	}
	material(e, t) {
		this.base = t, this.top = `${t}/NodeGraphs`, this.written = /* @__PURE__ */ new Set(), this.blocks = /* @__PURE__ */ new Map([[t, []]]), this.heads = /* @__PURE__ */ new Map(), this.interface = [];
		let n = cu(e).find((e) => e.attrs.name === "surfaceshader");
		this.lifted = n?.attrs.nodename === void 0 ? null : this.doc.nodes.get(n.attrs.nodename);
		let r = n && this.source(n, this.doc, t, e.attrs.name);
		r || this.warn(`mtlx:nosurface:${e.attrs.name}`, `MaterialX material "${e.attrs.name}" has no surface shader — shaded grey`);
		let i = [
			`def Material "${t.slice(t.lastIndexOf("/") + 1)}"`,
			"{",
			...pu(this.interface, 1)
		];
		r && i.push(`    token outputs:mtlx:surface.connect = <${r}>`), i.push(...pu(this.blocks.get(t), 1));
		for (let [e, n] of this.blocks) e !== t && i.push(`    def NodeGraph "${e.slice(e.lastIndexOf("/") + 1)}"`, "    {", ...pu(this.heads.get(e) ?? [], 2), ...pu(n, 2), "    }");
		return i.push("}"), i;
	}
	add(e, t) {
		this.blocks.has(e) || this.blocks.set(e, []), this.blocks.get(e).push(...t);
	}
	unique(e, t) {
		let n = t;
		for (let r = 1; this.written.has(`${e}/${n}`); r++) n = `${t}_${r}`;
		return this.written.add(`${e}/${n}`), n;
	}
	source(e, t, n, r) {
		let { nodename: i, nodegraph: a, output: o, interfacename: s, channels: c } = e.attrs, l = null, u = null, d = s === void 0 ? null : t.bindings?.get(s);
		if (d) l = fu(d.input) ? this.source(d.input, d.graph, d.scope, r) : null, u = d.input.attrs.type ?? e.attrs.type;
		else if (s !== void 0 && t.bindings) return null;
		else if (s !== void 0 && t !== this.doc) l = `${n}.inputs:${q(s)}`, u = cu(t.element).find((e) => e.attrs.name === s)?.attrs.type ?? e.attrs.type;
		else if (i !== void 0) {
			let a = t.nodes.get(i);
			if (!a) return this.warn(`mtlx:missing:${i}`, `MaterialX node "${i}" not found`), null;
			let s = this.customFor(a);
			if (s) return l = this.expand(a, s, t, t === this.doc ? this.top : n, o), u = a.attrs.type, l ? (c && (l = this.channels(l, u, c, e.attrs.type, t === this.doc ? this.top : n, `${r ?? "in"}_${e.attrs.name}`)), l) : null;
			let d = this.node(a, t, t === this.doc ? this.top : n), f = o && J(a, "output").find((e) => e.attrs.name === o);
			l = `${d}.outputs:${q(o ?? (a.attrs.type === "surfaceshader" ? "surface" : "out"))}`, u = f?.attrs.type ?? a.attrs.type;
		} else if (a !== void 0) {
			let t = this.graphs.get(a);
			if (!t) return this.warn(`mtlx:missing:${a}`, `MaterialX node graph "${a}" not found`), null;
			let n = this.graph(t), r = o ? t.output(o) : J(t.element, "output")[0];
			l = `${n}.outputs:${q(r?.attrs.name ?? o ?? "out")}`, u = r?.attrs.type ?? e.attrs.type;
		} else if (o !== void 0 && t === this.doc && e.tag !== "output") {
			let i = this.doc.output(o);
			l = i && this.source(i, t, n, r), u = i?.attrs.type ?? e.attrs.type;
		}
		return l ? (c && (l = this.channels(l, u, c, e.attrs.type, t === this.doc ? this.top : n, `${r ?? "in"}_${e.attrs.name}`)), l) : null;
	}
	customFor(e) {
		if (e.attrs.nodedef) return this.customs.find((t) => t.def.attrs.name === e.attrs.nodedef) ?? null;
		let t = (e) => e.attrs.type ?? J(e, "output")[0]?.attrs.type;
		return this.customs.find((n) => n.def.attrs.node === e.tag && (!e.attrs.type || t(n.def) === e.attrs.type)) ?? this.customs.find((t) => t.def.attrs.node === e.tag) ?? null;
	}
	expand(e, { def: t, impl: n }, r, i, a) {
		let o = t.attrs.name;
		if (this.expanding.has(o)) return this.warn(`mtlx:recursive:${e.tag}`, `MaterialX node "${e.tag}" is defined through itself — left out`), null;
		this.expanding.add(o);
		let s = `${e.attrs.name}_`, c = lu(r.context, e), l = /* @__PURE__ */ new Map();
		for (let n of cu(t)) {
			let a = cu(e).find((e) => e.attrs.name === n.attrs.name);
			l.set(n.attrs.name, a ? {
				input: a,
				graph: r,
				scope: i,
				context: c
			} : {
				input: n,
				graph: this.doc,
				scope: i,
				context: lu(c, t)
			});
		}
		let u = {
			element: n,
			context: lu(c, n),
			bindings: l,
			nodes: new Map(n.children.filter((e) => !nu.has(e.tag) && e.attrs.name).map((e) => [e.attrs.name, {
				...e,
				attrs: {
					...e.attrs,
					name: s + e.attrs.name
				}
			}])),
			output: (e) => J(n, "output").find((t) => t.attrs.name === e) ?? null
		}, d = (a && u.output(a)) ?? J(n, "output")[0], f = d ? this.source(d, u, i, s + d.attrs.name) : null;
		return this.expanding.delete(o), f;
	}
	channels(e, t, n, r, i, a) {
		let o = (e, t, n) => {
			let r = this.unique(i, q(`${a}_${e}`));
			return this.add(i, this.shader(r, t, n)), `${i}/${r}.outputs:out`;
		}, s = (n) => n === "0" || n === "1" ? { value: n } : t === "float" ? { target: e } : { target: o(n, `ND_extract_${t}`, [`${su(t)} inputs:in.connect = <${e}>`, `int inputs:index = ${eu[n] ?? 0}`]) };
		if (n.length === 1) return s(n).target ?? null;
		if (t === "float" && [...n].every((e) => e === n[0])) return o("convert", `ND_convert_float_${r}`, [`float inputs:in.connect = <${e}>`]);
		let c = [...n].map(s);
		return o("combine", `ND_combine${n.length}_${r}`, c.map((e, t) => e.target ? `float inputs:in${t + 1}.connect = <${e.target}>` : `float inputs:in${t + 1} = ${e.value}`));
	}
	node(e, t, n) {
		let r = t === this.doc && e.attrs.type === "surfaceshader" ? this.base : n, i = `${r}/${q(e.attrs.name)}`;
		return this.written.has(i) || (this.written.add(i), this.add(r, this.writeNode(e, t, r))), i;
	}
	graph(e) {
		let t = q(e.element.attrs.name), n = `${this.base}/${t}`;
		if (this.written.has(n)) return n;
		this.written.add(n), this.blocks.set(n, []);
		let r = [];
		this.heads.set(n, r);
		for (let t of cu(e.element)) this.writeInput(t, e, n, (e) => r.push(e), null, e.context);
		for (let i of J(e.element, "output")) {
			let a = this.source(i, e, n, `${t}_${i.attrs.name}`);
			a && r.push(`${su(i.attrs.type)} outputs:${q(i.attrs.name)}.connect = <${a}>`);
		}
		return n;
	}
	writeNode(e, t, n) {
		if (e.tag === "swizzle") return this.swizzle(e, t, n);
		let r = lu(t.context, e), i = [], a = mu.test(e.tag);
		for (let o of cu(e)) this.writeInput(o, t, n, (e) => i.push(e), e.attrs.name, r, {
			values: a,
			lift: e === this.lifted
		});
		return this.shader(q(e.attrs.name), this.nodeId(e), i);
	}
	shader(e, t, n) {
		return [
			`def Shader "${e}"`,
			"{",
			`    uniform token info:id = "${t}"`,
			...pu(n, 1),
			"}"
		];
	}
	writeInput(e, t, n, r, i, a, { values: o = !1, lift: s = !1 } = {}) {
		let { name: c, type: l, interfacename: u } = e.attrs;
		if (!c) return;
		let d = `${su(l)} inputs:${q(c)}`, f = u === void 0 ? null : t.bindings?.get(u);
		if (f && !fu(f.input)) {
			let e = f.input.attrs.value === void 0 ? null : this.valueLine(d, l, f.input.attrs.value, lu(f.context, f.input));
			return e && r(e);
		}
		let p = !t.bindings && u !== void 0 && t !== this.doc && (o || l === "filename" || l === "string") ? cu(t.element).find((e) => e.attrs.name === u && e.attrs.value !== void 0) : null;
		if (p) return r(this.valueLine(d, l, p.attrs.value, lu(t.context, p)));
		let m = this.source(e, t, n, i);
		if (m) return r(`${d}.connect = <${m}>`);
		if (e.attrs.value === void 0) return;
		let h = this.valueLine(d, l, e.attrs.value, lu(a, e));
		if (h) {
			if (!s) return r(h);
			this.interface.push(h), r(`${d}.connect = <${this.base}.inputs:${q(c)}>`);
		}
	}
	valueLine(e, t, n, r) {
		if (t === "filename") {
			let t = (r.fileprefix ?? "") + n.replace(/\[(\w+)\]/g, (e, t) => r.tokens[t] ?? e);
			return r.colorspace ? `${e} = ${iu(t)} (\n    colorSpace = ${ru(r.colorspace)}\n)` : `${e} = ${iu(t)}`;
		}
		let i = ou(t, n);
		return i === null ? null : `${e} = ${i}`;
	}
	swizzle(e, t, n) {
		let r = cu(e).find((e) => e.attrs.name === "in"), i = cu(e).find((e) => e.attrs.name === "channels")?.attrs.value ?? "", a = r?.attrs.type ?? "float", o = e.attrs.type ?? "float", s = q(e.attrs.name), c = r && this.source(r, t, n, e.attrs.name);
		if (!c) {
			let e = au(r?.attrs.value ?? "0"), t = [...i].map((t) => t === "0" || t === "1" ? Number(t) : e[eu[t] ?? 0] ?? 0);
			return this.shader(s, `ND_constant_${o}`, [`${su(o)} inputs:value = ${ou(o, t.join(","))}`]);
		}
		let l = i.length === (Ql[a] ?? 1) && [...i].every((e, t) => eu[e] === t), u = i && !l ? this.channels(c, a, i, o, n, s) : c;
		return this.shader(s, `ND_dot_${o}`, [`${su(o)} inputs:in.connect = <${u}>`]);
	}
	nodeId(e) {
		if (e.attrs.nodedef) return e.attrs.nodedef;
		let t = e.tag, n = e.attrs.type ?? "float", r = (t) => cu(e).find((e) => e.attrs.name === t)?.attrs.type ?? null;
		if (n === "surfaceshader") return t === "surface" ? "ND_surface" : `ND_${t}_surfaceshader`;
		if (n === "BSDF" || n === "EDF" || n === "VDF") {
			let e = n.toLowerCase();
			return t.endsWith(`_${e}`) ? `ND_${t}` : t === "multiply" ? `ND_multiply_${e}${r("in2") === "float" ? "F" : "C"}` : `ND_${t}_${e}`;
		}
		if (n === "material") return `ND_${t}`;
		if (t === "convert") return `ND_convert_${r("in") ?? "float"}_${n}`;
		if (/^(extract|separate[234])$/.test(t)) return `ND_${t}_${r("in") ?? "color3"}`;
		if (t === "normalmap") return `ND_normalmap_${r("scale") === "vector2" ? "vector2" : "float"}`;
		if (n === "multioutput") return `ND_${t}`;
		if (t === "mix") return $l.has(n) && r("mix") && r("mix") !== "float" ? `ND_mix_${n}_${n}` : `ND_mix_${n}`;
		let i = tu[t];
		return i && $l.has(n) && r(i) === "float" ? `ND_${t}_${n}FA` : `ND_${t}_${n}`;
	}
};
function yu(e, { warn: t = () => {}, includes: n = [] } = {}) {
	return new vu(Xl(e), t, n).translate();
}
function bu(e) {
	let t = new vu(Xl(e), () => {});
	return [...new Set(t.materials.map((e) => q(e.attrs.name)))];
}
// src/addons/archives/usd/USDStage.js
var xu = {
	local: 0,
	inherit: 1,
	variant: 2,
	reference: 3,
	payload: 4,
	specialize: 5
}, Su = 32, Cu = 8;
function wu(e, t) {
	return e.length >= 8 && e[0] === 80 && e[1] === 88 && e[2] === 82 && e[3] === 45 && e[4] === 85 && e[5] === 83 && e[6] === 68 && e[7] === 67 ? wl(e.byteOffset === 0 && e.byteLength === e.buffer.byteLength ? e.buffer : e.slice().buffer, t) : Wl(new TextDecoder().decode(e), t);
}
function Tu(e) {
	let t = [];
	for (let n of e.replace(/\\/g, "/").split("/")) n !== "" && n !== "." && (n === ".." ? t.pop() : t.push(n));
	return t.join("/");
}
var Eu = (e) => e.includes("/") ? e.slice(0, e.lastIndexOf("/")) : "", Du = class {
	constructor(e, t, { omitted: n = [] } = {}) {
		this.read = t, this.exact = /* @__PURE__ */ new Map(), this.lower = /* @__PURE__ */ new Map(), this.byName = /* @__PURE__ */ new Map(), this.omitted = new Set(n.map((e) => Tu(e).toLowerCase()));
		for (let t of e) {
			let e = Tu(t);
			this.exact.set(e, t), this.lower.set(e.toLowerCase(), t);
			let n = e.split("/").pop().toLowerCase(), r = this.byName.get(n);
			r ? r.push(t) : this.byName.set(n, [t]);
		}
	}
	isOmitted(e, t = "") {
		return this.omitted.has(this.key(e, t).toLowerCase());
	}
	key(e, t) {
		let n = e.replace(/\\/g, "/");
		return Tu(n.startsWith("/") ? n : `${Eu(t)}/${n}`);
	}
	resolve(e, t = "") {
		if (!e) return null;
		let n = e.replace(/\\/g, "/"), r = this.key(e, t), i = this.exact.get(r) ?? this.lower.get(r.toLowerCase());
		if (i) return i;
		let a = Tu(n).toLowerCase(), o = (this.byName.get(a.split("/").pop()) ?? []).filter((e) => Tu(e).toLowerCase().endsWith(`/${a}`));
		return o.length === 1 ? o[0] : null;
	}
}, Ou = (e) => e;
function ku(e, t, n) {
	return e === t ? n : (r) => {
		if (r === e) return n(t);
		let i = r.charCodeAt(e.length);
		return r.startsWith(e) && (i === 47 || i === 46 || i === 123) ? n(t + r.slice(e.length)) : n(r);
	};
}
var Au = (e, t) => e === "/" ? `/${t}` : `${e}/${t}`, ju = class {
	constructor(e, t, n, r, i) {
		this.stack = e, this.path = t, this.map = n, this.arc = r, this.depth = i, this.specs = [], this.layers = [], this.children = [], this.choice = null, this.doneSets = null;
	}
	add(e) {
		let t = xu[e.arc], n = this.children.length;
		for (; n > 0;) {
			let r = this.children[n - 1], i = xu[r.arc];
			if (i < t || i === t && r.depth >= e.depth) break;
			n--;
		}
		this.children.splice(n, 0, e);
	}
}, Mu = (e) => e.specs.some((e) => e.arcs);
function Nu(e, t) {
	let n = null;
	for (let r = 0; r < e.specs.length; r++) {
		let i = e.specs[r].child(t);
		i && (n ??= Pu(e, t), n.specs.push(i), n.layers.push(e.layers[r]));
	}
	for (let r of e.children) {
		let i = Nu(r, t);
		i && (n ??= Pu(e, t)).children.push(i);
	}
	return n;
}
function Pu(e, t) {
	let n = new ju(e.stack, Au(e.path, t), e.map, e.arc, e.depth);
	return n.choice = e.choice, n;
}
function Fu(e, t = []) {
	t.push(e);
	for (let n of e.children) Fu(n, t);
	return t;
}
function Iu(e, t) {
	for (let n of e.specs) {
		let e = n.variantSelection?.[t];
		if (e) return e;
	}
	for (let n of e.children) {
		let e = Iu(n, t);
		if (e) return e;
	}
	return null;
}
function Lu(e, t) {
	let n = (e) => e.map(t);
	return {
		explicit: e.explicit ? n(e.explicit) : null,
		prepend: n(e.prepend),
		append: n(e.append),
		add: n(e.add),
		delete: n(e.delete)
	};
}
var Ru = class {
	constructor(e, t, n) {
		this.stage = e, this.path = t, this.root = n, this._sites = null;
	}
	get name() {
		return this.path === "/" ? "" : this.path.slice(this.path.lastIndexOf("/") + 1);
	}
	get sites() {
		if (this._sites) return this._sites;
		this._sites = [];
		for (let e of Fu(this.root)) for (let t = 0; t < e.specs.length; t++) this._sites.push([
			e,
			e.specs[t],
			e.layers[t]
		]);
		return this._sites;
	}
	get typeName() {
		for (let [, e] of this.sites) if (e.typeName) return e.typeName;
		return "";
	}
	get isDefined() {
		for (let [, e] of this.sites) {
			if (e.specifier === "def") return !0;
			if (e.specifier === "class") return !1;
		}
		return !1;
	}
	meta(e) {
		for (let [, t] of this.sites) if (t.meta[e] !== void 0) return t.meta[e];
	}
	property(e) {
		for (let [, t] of this.sites) {
			let n = t.props?.get(e);
			if (n && (n.hasValue || n.timeSamples)) return n;
		}
		return null;
	}
	value(e) {
		let t = this.property(e);
		if (!t) return;
		if (t.hasValue) return t.value ?? void 0;
		let n = t.timeSamples?.values().next();
		return n && !n.done ? n.value ?? void 0 : void 0;
	}
	propertyMeta(e, t) {
		for (let [, n] of this.sites) {
			let r = n.props?.get(e)?.meta[t];
			if (r !== void 0) return r;
		}
	}
	assetPath(e) {
		for (let [, t, n] of this.sites) {
			let r = t.props?.get(e);
			if (!r?.hasValue) continue;
			let i = r.value;
			return typeof i == "string" && i ? {
				asset: i,
				path: this.stage.files.resolve(i, n.path)
			} : null;
		}
		return null;
	}
	propertyNames() {
		let e = /* @__PURE__ */ new Set();
		for (let [, t] of this.sites) for (let n of t.props?.keys() ?? []) e.add(n);
		return [...e];
	}
	_paths(e, t) {
		let n = [];
		for (let [r, i] of this.sites) {
			let a = i.props?.get(e)?.[t];
			a && n.push(Lu(a, r.map));
		}
		return nl(n).map((e) => e.value);
	}
	targets(e) {
		return this._paths(e, "targets");
	}
	connections(e) {
		return this._paths(e, "connections");
	}
	childNames() {
		let e = /* @__PURE__ */ new Set();
		for (let [, t] of this.sites) for (let n of t.children?.keys() ?? []) e.add(n);
		return [...e];
	}
	instanceKey() {
		let e = this.path.split("/").length - 1, t = [], n = (r) => {
			r.arc !== "local" && r.depth >= e && t.push(`${r.arc}|${r.stack.id}|${r.path}|${r.choice ?? ""}`);
			for (let e of r.children) n(e);
		};
		return n(this.root), t.join(";");
	}
}, zu = class {
	constructor(e, { warn: t = () => {} } = {}) {
		this.files = e, this.warn = t, this._layers = /* @__PURE__ */ new Map(), this._stacks = /* @__PURE__ */ new Map(), this._prims = /* @__PURE__ */ new Map(), this._warned = /* @__PURE__ */ new Set(), this.omittedArcs = 0, this.root = null, this.pseudoRoot = null;
	}
	warnOnce(e, t) {
		this._warned.has(e) || (this._warned.add(e), this.warn(t));
	}
	async open(e) {
		if (this.root = await this.stack(e), !this.root) throw Error(`USD layer "${e}" could not be read`);
		let t = this.root.layers[0].meta;
		return this.upAxis = t.upAxis ?? "Y", this.metersPerUnit = t.metersPerUnit ?? .01, this.defaultPrim = t.defaultPrim ?? "", this.renderSettingsPath = t.renderSettingsPrimPath ?? "", this.pseudoRoot = new Ru(this, "/", this.rootNode(this.root, Ou, "local", 0)), this._prims.set("/", this.pseudoRoot), this.pseudoRoot;
	}
	layer(e) {
		let t = this._layers.get(e);
		return t || (t = (async () => {
			let t = await this.files.read(e);
			if (!t) return null;
			try {
				if (/\.mtlx$/i.test(e)) {
					let n = new TextDecoder().decode(t);
					return Wl(yu(n, {
						warn: (e, t) => this.warnOnce(e, t),
						includes: await this.materialXIncludes(n, e)
					}), e);
				}
				return wu(t, e);
			} catch (t) {
				return this.warnOnce(`parse:${e}`, `USD layer "${e}" could not be parsed: ${t.message}`), null;
			}
		})(), this._layers.set(e, t)), t;
	}
	async materialXIncludes(e, t) {
		let n = [], r = /* @__PURE__ */ new Set([t]), i = async (e, t, a, o) => {
			for (let s of _u(e)) {
				let e = this.files.resolve(s, t);
				if (!e) {
					this.warnOnce(`missing:${s}`, `MaterialX include "${s}" (from "${t}") not found — skipped`);
					continue;
				}
				if (r.has(e) || o >= Cu) continue;
				r.add(e);
				let c = await this.files.read(e);
				if (!c) continue;
				let l = new TextDecoder().decode(c), u = Tu(a + s);
				n.push({
					href: u,
					text: l
				}), await i(l, e, Eu(u) ? `${Eu(u)}/` : "", o + 1);
			}
		};
		return await i(e, t, "", 0), n;
	}
	stack(e, t = /* @__PURE__ */ new Set()) {
		let n = this._stacks.get(e);
		return n || (n = (async () => {
			let n = [], r = async (e) => {
				if (t.has(e)) return;
				t.add(e);
				let i = await this.layer(e);
				if (i) {
					n.push(i);
					for (let t of i.meta.subLayers ?? []) {
						let n = this.files.resolve(t, e);
						n ? await r(n) : this.warnOnce(`missing:${t}`, `USD sublayer "${t}" of "${e}" not found`);
					}
				}
			};
			return await r(e), n.length === 0 ? null : {
				id: e,
				layers: n,
				defaultPrim: n[0].meta.defaultPrim ?? ""
			};
		})(), this._stacks.set(e, n)), n;
	}
	rootNode(e, t, n, r) {
		let i = new ju(e, "/", t, n, r);
		return i.layers = e.layers.slice(), i.specs = e.layers.map((e) => e.root), i;
	}
	async child(e, t) {
		let n = Au(e.path, t), r = this._prims.get(n);
		if (r) return r;
		let i = n.split("/").length - 1, a = await this.childNode(e.root, t, i, /* @__PURE__ */ new Set());
		if (!a) return null;
		await this.addVariants(a, i, /* @__PURE__ */ new Set());
		let o = new Ru(this, n, a);
		return this._prims.set(n, o), o;
	}
	async primAt(e) {
		if (!this.pseudoRoot) return null;
		let t = this._prims.get(e);
		if (t) return t;
		let n = this.pseudoRoot;
		for (let t of e.split("/").filter(Boolean)) if (n = await this.child(n, t), !n) return null;
		return n;
	}
	release() {
		this._prims.clear(), this._prims.set("/", this.pseudoRoot);
		let e = new Set(this.root.layers.map((e) => e.path));
		for (let t of this._layers.keys()) e.has(t) || this._layers.delete(t);
		for (let e of this._stacks.keys()) e !== this.root.id && this._stacks.delete(e);
	}
	async childNode(e, t, n, r) {
		let i = Nu(e, t);
		return i && await this.addArcsBelow(i, n, r), i;
	}
	async addArcsBelow(e, t, n) {
		for (let r of e.children) (r.children.length || Mu(r)) && await this.addArcsBelow(r, t, n);
		Mu(e) && await this.addArcs(e, t, n);
	}
	async addArcs(e, t, n) {
		let r = (t) => nl(e.specs.map((e) => e.arcs?.[t] ?? null), e.layers);
		for (let { value: i } of r("inherits")) await this.addClass(e, i, "inherit", t, n);
		for (let { value: i, source: a } of r("references")) await this.addReference(e, i, a, "reference", t, n);
		for (let { value: i, source: a } of r("payload")) await this.addReference(e, i, a, "payload", t, n);
		for (let { value: i } of r("specializes")) await this.addClass(e, i, "specialize", t, n);
	}
	async addClass(e, t, n, r, i) {
		let a = await this.subtree(e.stack, t, ku(t, e.path, e.map), n, r, i);
		a && e.add(a);
	}
	async addReference(e, t, n, r, i, a) {
		let o = e.stack;
		if (t.asset) {
			let e = this.files.resolve(t.asset, n?.path ?? "");
			if (!e) {
				this.files.isOmitted(t.asset, n?.path ?? "") ? this.omittedArcs++ : this.warnOnce(`missing:${t.asset}`, `USD ${r} "${t.asset}" (from "${n?.path}") not found — skipped`);
				return;
			}
			if (o = await this.stack(e), !o) return;
		}
		let s = t.path || (o.defaultPrim ? `/${o.defaultPrim}` : "");
		if (!s) {
			this.warnOnce(`nodefault:${o.id}`, `USD ${r} to "${o.id}" names no prim and the layer has no defaultPrim — skipped`);
			return;
		}
		let c = await this.subtree(o, s, ku(s, e.path, e.map), r, i, a);
		c && e.add(c);
	}
	async subtree(e, t, n, r, i, a) {
		let o = `${e.id}\u0000${t}`;
		if (a.has(o)) return this.warnOnce(`cycle:${o}`, `USD composition cycle through "${t}" in "${e.id}" — skipped`), null;
		let s = new Set(a).add(o), c = this.rootNode(e, n, r, i), l = t.split("/").filter(Boolean);
		for (let e = 0; e < l.length; e++) if (e > 0 && await this.addVariants(c, i, s), c = await this.childNode(c, l[e], i, s), !c) return null;
		return c;
	}
	async addVariants(e, t, n) {
		for (let r = !0; r;) {
			r = !1;
			for (let i of Fu(e)) {
				if (!i.specs.some((e) => e.arcs?.variantSetNames || e.variantSets)) continue;
				let a = new Set(nl(i.specs.map((e) => e.arcs?.variantSetNames ?? null)).map((e) => e.value));
				for (let e of i.specs) for (let t of e.variantSets?.keys() ?? []) a.add(t);
				for (let o of a) {
					if (i.doneSets ??= /* @__PURE__ */ new Set(), i.doneSets.has(o)) continue;
					i.doneSets.add(o);
					let a = this.selection(e, o);
					if (!a) continue;
					let s = new ju(i.stack, i.path, i.map, "variant", t);
					s.choice = `${o}=${a}`;
					for (let e = 0; e < i.specs.length; e++) {
						let t = i.specs[e].variant(o, a);
						t && (s.specs.push(t), s.layers.push(i.layers[e]));
					}
					s.specs.length !== 0 && (i.add(s), Mu(s) && await this.addArcs(s, t, n), r = !0);
				}
			}
		}
	}
	selection(e, t) {
		return Iu(e, t);
	}
	async connectionSource(e, t) {
		let [n] = e.connections(t);
		for (let e = 0; n && e < Su; e++) {
			let e = n.lastIndexOf("."), t = await this.primAt(n.slice(0, e));
			if (!t) return null;
			let r = n.slice(e + 1), i = t.connections(r)[0];
			if (!i || t.value("info:id")) return {
				prim: t,
				name: r
			};
			n = i;
		}
		return null;
	}
}, Y = Math.PI / 180, Bu = 1 / 255, Vu = /* @__PURE__ */ new Set([
	"RectLight",
	"DiskLight",
	"SphereLight",
	"DistantLight",
	"DomeLight",
	"DomeLight_1",
	"CylinderLight"
]), Hu = /* @__PURE__ */ new Set([
	"Sphere",
	"Cube",
	"Cylinder",
	"Cone",
	"Capsule",
	"Plane",
	"Cylinder_1",
	"Capsule_1"
]), Uu = /* @__PURE__ */ new Set([
	"Material",
	"Shader",
	"NodeGraph",
	"GeomSubset",
	"Volume",
	"OpenVDBAsset",
	"Field3DAsset",
	"SkelAnimation",
	"BlendShape"
]), Wu = /\.(ptx|ptex)$/i, Gu = {
	repeat: qe,
	mirror: Fe,
	clamp: _e,
	black: _e
};
function Ku(e, t, n) {
	if (!(n > 0)) return new Ye(Math.max(e, t), 48, 24);
	let r = (e - t) / n, i = 1 / Math.hypot(1, r), a = Math.atan(r), o = [], s = (e, t, n, r) => {
		let i = e > 0 ? Math.max(2, Math.round((r - n) / Math.PI * 32)) : 0;
		for (let a = 0; a <= i; a++) {
			let s = i ? n + (r - n) * a / i : n;
			o.push(new et(Math.max(e * Math.cos(s), 0), t + e * Math.sin(s)));
		}
	};
	return s(e / i, -n / 2 - e * r, -Math.PI / 2, a), s(t / i, n / 2 - t * r, a, Math.PI / 2), new Ae(o, 32);
}
var qu = /_(?:float|integer|boolean|string|filename|color3|color4|vector2|vector3|vector4|matrix33|matrix44|surfaceshader|BSDF|EDF)(?:FA|I|B)?(?=_|$)/, Ju = (e) => {
	let t = e.slice(3), n = t.search(qu);
	return n > 0 ? t.slice(0, n) : t;
}, Yu = {
	open_pbr_surface: "openPbrSurface",
	standard_surface: "standardSurface",
	gltf_pbr: "gltfPbrSurface",
	UsdPreviewSurface: "previewSurface",
	surface: "bsdfSurface",
	mix: "mixSurface"
}, Xu = {
	periodic: "repeat",
	mirror: "mirror",
	clamp: "clamp",
	constant: "black"
}, Zu = [
	1,
	0,
	0,
	0,
	1,
	0
], X = (e) => typeof e == "number", Z = (e) => X(e) || Array.isArray(e), Qu = (e, t) => X(e) ? t(e) : e.map(t);
function $u(e, t, n) {
	if (X(e) && X(t)) return n(e, t);
	let r = Math.max(X(e) ? 1 : e.length, X(t) ? 1 : t.length);
	return Array.from({ length: r }, (r, i) => n(X(e) ? e : e[i] ?? e[0], X(t) ? t : t[i] ?? t[0]));
}
var ed = (e) => X(e) ? e : e.slice(0, 3).reduce((e, t) => e + t, 0) / Math.min(e.length, 3), td = (e, [t, n]) => [
	e[0] * t,
	e[1] * t,
	e[2] * t,
	e[3] * n,
	e[4] * n,
	e[5] * n
], nd = (e, [t, n]) => [
	e[0],
	e[1],
	e[2] + t,
	e[3],
	e[4],
	e[5] + n
];
function rd(e, t) {
	let n = Math.cos(t * Y), r = Math.sin(t * Y);
	return [
		n * e[0] + r * e[3],
		n * e[1] + r * e[4],
		n * e[2] + r * e[5],
		n * e[3] - r * e[0],
		n * e[4] - r * e[1],
		n * e[5] - r * e[2]
	];
}
function id() {
	return {
		film: null,
		camera: null,
		namedMaterials: /* @__PURE__ */ new Map(),
		namedTextures: /* @__PURE__ */ new Map(),
		shapes: [],
		lights: [],
		instances: /* @__PURE__ */ new Map(),
		instanceCount: 0,
		skippedInstances: 0,
		objects: /* @__PURE__ */ new Map(),
		media: /* @__PURE__ */ new Map(),
		transformTimes: {
			start: 0,
			end: 1
		},
		hasMotion: !1,
		warnings: []
	};
}
var Q = (e, t = "float") => ({
	type: t,
	value: e
}), ad = (e) => ({
	type: "string",
	value: [e]
});
function od(e, t) {
	let n = e.split(":")[1];
	if (t == null) return null;
	let r = new F();
	switch (n) {
		case "translate": return r.makeTranslation(t[0], t[1], t[2]);
		case "scale": return typeof t == "number" ? r.makeScale(t, t, t) : r.makeScale(t[0], t[1], t[2]);
		case "rotateX": return r.makeRotationX(t * Y);
		case "rotateY": return r.makeRotationY(t * Y);
		case "rotateZ": return r.makeRotationZ(t * Y);
		case "orient": return r.makeRotationFromQuaternion(new Ue(t[0], t[1], t[2], t[3]).normalize());
		case "transform": return r.fromArray(t);
		default: {
			let e = /^rotate([XYZ]{3})$/.exec(n);
			return e ? r.makeRotationFromEuler(new we(t[0] * Y, t[1] * Y, t[2] * Y, [...e[1]].reverse().join(""))) : null;
		}
	}
}
function sd(e) {
	let t = new F(), n = !1;
	for (let r of e.value("xformOpOrder") ?? []) {
		if (r === "!resetXformStack!") {
			n = !0, t.identity();
			continue;
		}
		let i = r.startsWith("!invert!"), a = i ? r.slice(8) : r, o = od(a, e.value(a));
		o && (i && o.invert(), t.multiply(o));
	}
	return {
		matrix: t,
		reset: n
	};
}
function cd(e, t, n, r) {
	e.isOrthographicCamera ? Object.assign(e, {
		left: -t / 20,
		right: t / 20,
		top: n / 20,
		bottom: -n / 20
	}) : Object.assign(e, {
		fov: 2 * Math.atan(n / (2 * r)) / Y,
		aspect: t / n
	}), e.updateProjectionMatrix();
}
function ld(e, t) {
	let n = `primvars:${t}`, r = e.value(n);
	if (r == null || r.length === 0) return null;
	let i = e.value(`${n}:indices`);
	return {
		values: r,
		interpolation: e.propertyMeta(n, "interpolation") ?? "constant",
		indices: i?.length ? i : null
	};
}
function ud(e) {
	if (!e) return null;
	let { values: t } = e, n = [
		0,
		0,
		0
	], r = Math.floor(t.length / 3);
	if (r === 0) return null;
	for (let e = 0; e < r; e++) for (let r = 0; r < 3; r++) n[r] += t[e * 3 + r];
	return n.map((e) => e / r);
}
function dd(e, t, n, r) {
	let i = e.interpolation === "faceVarying" ? n : e.interpolation === "uniform" ? t : e.interpolation === "constant" ? 0 : r;
	return e.indices ? e.indices[i] : i;
}
var fd = (e) => e.full?.target ?? e.all?.target ?? null, pd = (e) => e?.full ? `F|${e.full.target}|${e.full.strong}` : e?.all ? `A|${e.all.target}|${e.all.strong}` : "", md = (e) => e && (e.indices || e.interpolation === "faceVarying" || e.interpolation === "uniform" || e.interpolation === "constant");
function hd(e, t) {
	let { points: n, counts: r, offsets: i, fvi: a, leftHanded: o, normals: s, uv: c } = e, l = md(s) || md(c), u = 0, d = 0;
	for (let e of t) r[e] >= 3 && (u += r[e] - 2, d += r[e]);
	let f = new Uint32Array(u * 3), p = 0, m = (e, t, n) => {
		for (let r = 1; r + 1 < t; r++) f[p++] = n(e, 0), f[p++] = n(e, o ? r + 1 : r), f[p++] = n(e, o ? r : r + 1);
	};
	if (!l) {
		for (let e of t) r[e] >= 3 && m(i[e], r[e], (e, t) => a[e + t]);
		let e = n.length / 3;
		return {
			P: n,
			N: s && s.values.length === e * 3 ? s.values : null,
			uv: c && c.values.length === e * 2 ? c.values : null,
			index: f
		};
	}
	let h = new Float32Array(d * 3), g = s ? new Float32Array(d * 3) : null, _ = c ? new Float32Array(d * 2) : null, v = 0;
	for (let e of t) {
		let t = r[e];
		if (t < 3) continue;
		let o = v;
		for (let r = 0; r < t; r++) {
			let t = i[e] + r, o = a[t];
			if (h[v * 3] = n[o * 3], h[v * 3 + 1] = n[o * 3 + 1], h[v * 3 + 2] = n[o * 3 + 2], g) {
				let n = dd(s, e, t, o) * 3;
				g[v * 3] = s.values[n], g[v * 3 + 1] = s.values[n + 1], g[v * 3 + 2] = s.values[n + 2];
			}
			if (_) {
				let n = dd(c, e, t, o) * 2;
				_[v * 2] = c.values[n], _[v * 2 + 1] = c.values[n + 1];
			}
			v++;
		}
		m(o, t, (e, t) => e + t);
	}
	return {
		P: h,
		N: g,
		uv: _,
		index: f
	};
}
function gd(e, t) {
	let { points: n, counts: r, offsets: i, fvi: a, leftHanded: o, normals: s } = e, c = new Int32Array(r.length);
	for (let e = 0, t = 0; e < r.length; e++) c[e] = t, t += r[e] === 4 ? 1 : r[e] >= 3 ? r[e] : 0;
	let l = md(s), u = 0, d = 0;
	for (let e of t) {
		let t = r[e];
		t === 4 ? (u += 2, d += l ? 4 : 0) : t >= 3 && (u += 2 * t, d += l ? 2 * t + 1 : t + 1);
	}
	let f = l ? 0 : n.length / 3, p = s && !l && s.values.length === n.length, m = d ? new Float32Array((f + d) * 3) : n, h = l ? new Float32Array(d * 3) : p ? d ? new Float32Array(m.length) : s.values : null;
	d && !l && (m.set(n), h && h.set(s.values));
	let g = new Uint32Array(u * 3), _ = new Int32Array(u), v = new Uint8Array(u * 3), y = f, b = 0, x = (e, t) => {
		let r = y++;
		for (let o of t) {
			let c = i[e] + o, u = a[c];
			for (let e = 0; e < 3; e++) m[r * 3 + e] += n[u * 3 + e] / t.length;
			if (h) {
				let t = l ? dd(s, e, c, u) * 3 : u * 3;
				for (let e = 0; e < 3; e++) h[r * 3 + e] += s.values[t + e];
			}
		}
		if (h) {
			let e = Math.hypot(h[r * 3], h[r * 3 + 1], h[r * 3 + 2]);
			if (e > 0) for (let t = 0; t < 3; t++) h[r * 3 + t] /= e;
		}
		return r;
	}, S = (e, t) => {
		let n = o ? [
			0,
			2,
			1,
			0,
			3,
			2
		] : [
			0,
			1,
			2,
			0,
			2,
			3
		];
		for (let e = 0; e < 6; e++) g[b * 3 + e] = t[n[e]], v[b * 3 + e] = n[e];
		_[b] = _[b + 1] = e, b += 2;
	};
	for (let e of t) {
		let t = r[e];
		if (t < 3) continue;
		let n = (t) => l ? x(e, [t]) : a[i[e] + t];
		if (t === 4) {
			S(c[e], [
				n(0),
				n(1),
				n(2),
				n(3)
			]);
			continue;
		}
		let o = Array.from({ length: t }, (e, t) => t), s = x(e, o), u = o.map((n) => x(e, [n, (n + 1) % t]));
		for (let r = 0; r < t; r++) S(c[e] + r, [
			n(r),
			u[r],
			s,
			u[(r + t - 1) % t]
		]);
	}
	return {
		P: m,
		N: h,
		index: g,
		faceIndices: _,
		corners: v
	};
}
function _d(e, t) {
	t === "Z" ? e.rotateX(Math.PI / 2) : t === "X" && e.rotateZ(-Math.PI / 2);
	let n = e.getAttribute("position").array;
	return {
		P: n,
		N: e.getAttribute("normal")?.array ?? null,
		uv: e.getAttribute("uv")?.array ?? null,
		index: e.index ? Uint32Array.from(e.index.array) : Uint32Array.from({ length: n.length / 3 }, (e, t) => t)
	};
}
function vd(e) {
	return e.map((e) => Math.round(Math.min(Math.max(e, 0), 64) / Bu) * Bu);
}
function yd(e, t) {
	let n = Math.imul(e ^ t, 2654435761);
	return n = Math.imul(n ^ n >>> 15, 2246822507), n = Math.imul(n ^ n >>> 13, 3266489909), ((n ^ n >>> 16) >>> 0) / 4294967296;
}
function bd(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return t;
}
function xd(e, t, n, r) {
	return t === "linear" ? r === "periodic" ? e : e - 1 : n === "bezier" ? r === "periodic" ? e / 3 : (e - 1) / 3 : r === "periodic" ? e : r === "pinned" ? e + 1 : e - 3;
}
var Sd = .65;
function Cd(e, t) {
	let n = /* @__PURE__ */ new Map(), r = [...e].sort((e, t) => e[1] - t[1]), i = Math.max(0, t);
	for (let e = 0; e < r.length; e++) {
		let t = r[e][1], a = i / (r.length - e);
		if (t <= a) i -= t;
		else {
			for (let t = e; t < r.length; t++) n.set(r[t][0], a / r[t][1]);
			break;
		}
	}
	return n;
}
function wd(e, t, n, r) {
	return t === "vertex" ? e : t === "varying" ? Math.max(1, Math.round(n === "linear" ? e - 1 : r === "bezier" ? (e - 1) / 3 : e - 3) + 1) : 1;
}
function Td(e, t, n) {
	let { counts: r, type: i, basis: a } = e, o = [], s = Math.floor(r.length * t);
	for (let e = 0; e < r.length && o.length < s; e++) yd(e, n) < t && o.push(e);
	if (o.length === 0) return null;
	if (o.length === r.length) return e;
	let c = (e, t, n) => {
		if (!e?.length || !n || n === "constant") return e;
		let s = new Int32Array(r.length + 1);
		for (let e = 0; e < r.length; e++) s[e + 1] = s[e] + wd(r[e], n, i, a);
		let c = 0;
		for (let e of o) c += s[e + 1] - s[e];
		let l = new e.constructor(c * t), u = 0;
		for (let n of o) {
			let r = e.subarray(s[n] * t, s[n + 1] * t);
			l.set(r, u), u += r.length;
		}
		return l;
	};
	return {
		...e,
		points: c(e.points, 3, "vertex"),
		counts: Int32Array.from(o, (e) => r[e]),
		widths: c(e.widths, 1, e.widthMode),
		normals: c(e.normals, 3, e.normalMode)
	};
}
var Ed = class {
	constructor(e, { maxTriangles: t = Infinity, maxPlacements: n = Infinity, curveSteps: r = 2, resolveImage: i = async () => null, warn: a = () => {}, pause: o = null, bakes: s = null } = {}) {
		this.stage = e, this.pause = o, this._visited = 0, this.maxTriangles = t, this.maxPlacements = n, this.curveSteps = r, this.resolveImage = i, this.bakes = s, this.warn = a, this.ir = id(), this.cameras = [], this._cameraPrims = /* @__PURE__ */ new Map(), this.renderSettings = [], this.lights = [], this.domes = [], this.prototypes = /* @__PURE__ */ new Map(), this._surfaces = /* @__PURE__ */ new Map(), this._colored = /* @__PURE__ */ new Map(), this._wrappers = /* @__PURE__ */ new Map(), this._ptexMaterials = /* @__PURE__ */ new Map(), this._images = /* @__PURE__ */ new Map(), this._handed = /* @__PURE__ */ new WeakSet(), this._warned = /* @__PURE__ */ new Set(), this._protoCount = 0, this._geometries = /* @__PURE__ */ new Map(), this._specIds = /* @__PURE__ */ new WeakMap(), this._nextSpecId = 0, this.dry = !1, this.cost = null, this.placementRates = /* @__PURE__ */ new Map(), this.curveRates = /* @__PURE__ */ new Map(), this.fitNote = null;
	}
	warnOnce(e, t) {
		this._warned.has(e) || (this._warned.add(e), this.warn(t));
	}
	async read() {
		let e = performance.now();
		(Number.isFinite(this.maxTriangles) || Number.isFinite(this.maxPlacements)) && await this.fit();
		let t = performance.now();
		await this.walk();
		let n = performance.now();
		this.shareGeometry();
		let r = this.renderRequest();
		for (let { camera: e, focal: t, fStop: n, focusDistance: r } of this._cameraPrims.values()) e.isPerspectiveCamera && n > 0 && r > 0 && (e.userData.__rayzeeEffects = Ks(e, t / (20 * n), r));
		return this.timings = {
			countMs: t - e,
			walkMs: n - t,
			shareMs: performance.now() - n
		}, {
			ir: this.ir,
			cameras: this.cameras,
			lights: this.lights,
			dome: this.pickDome(),
			render: r,
			cost: this.cost
		};
	}
	async walk() {
		this._visited = 0;
		let e = this.stage.pseudoRoot, t = this.stage.upAxis === "Z" ? new F().makeRotationX(-Math.PI / 2) : new F();
		for (let n of e.childNames()) {
			let r = await this.stage.child(e, n);
			r && await this.visit(r, t, this.world(), {
				bindings: null,
				depth: 0
			}), this.stage.release();
		}
	}
	async fit() {
		this.dry = !0, this.cost = {
			mesh: 0,
			curves: 0,
			placements: 0,
			scatter: 0,
			counted: /* @__PURE__ */ new Set(),
			curveSets: /* @__PURE__ */ new Map(),
			instancers: /* @__PURE__ */ new Map()
		}, await this.walk(), this.dry = !1, this.prototypes.clear();
		let { mesh: e, curves: t, placements: n, scatter: r, curveSets: i, instancers: a } = this.cost;
		delete this.cost.counted, delete this.cost.curveSets, delete this.cost.instancers, n > this.maxPlacements && (this.placementRates = Cd(a, (this.maxPlacements - (n - r)) * .98)), e + t > this.maxTriangles && (this.curveRates = Cd(i, (this.maxTriangles - e) * .95));
		let o = (e) => `${(e / 1e6).toFixed(1)}M`, s = (e, t) => {
			let n = 0, r = 0;
			for (let [i, a] of t) n += a, r += a * (e.get(i) ?? 1);
			return `${Math.round(r / n * 100)} %`;
		}, c = [];
		(this.placementRates.size || this.curveRates.size) && c.push(`USD scene is ${o(e + t)} triangles (${o(t)} of curves) and ${o(n)} placed copies, past the budgets (${o(this.maxTriangles)}, ${o(this.maxPlacements)}): ${s(this.curveRates, i)} of the curves and ${s(this.placementRates, a)} of the scattered copies kept, the largest sets thinned most`), e > this.maxTriangles && c.push(`its meshes alone are ${o(e)} triangles, past the ${o(this.maxTriangles)} budget: what is read last is cut. Load fewer parts, or raise maxTriangles (memory spill raises it)`), this.fitNote = c.join("; ") || null, this.fitNote && this.warn(this.fitNote);
	}
	world() {
		return this.dry ? {
			isWorld: !0,
			shape: () => this.cost.placements++,
			place: (e) => this.countPrototype(e, 1, !1),
			instancer: (e) => this.countInstancer(e, 1)
		} : {
			isWorld: !0,
			shape: (e, t) => {
				e.ctm = Array.from(t.elements), this.ir.shapes.push(e);
			},
			place: (e, t) => this.placePrototype(e, t),
			instancer: (e, t) => this.placeInstancer(e, t)
		};
	}
	collector(e) {
		return this.dry ? {
			isWorld: !1,
			shape: (t, n) => e.shapes.push(n ? n.elements.join(",") : ""),
			place: (t) => e.nested.push({ proto: t }),
			instancer: (t) => e.nested.push({ instancer: t })
		} : {
			isWorld: !1,
			shape: (t, n) => {
				t.ctm = Array.from(n.elements), e.shapes.push(t);
			},
			place: (t, n) => e.nested.push({
				proto: t,
				matrix: n.clone()
			}),
			instancer: (t, n) => e.nested.push({
				instancer: t,
				matrix: n.clone()
			})
		};
	}
	async visit(e, t, n, r) {
		if (this.pause && !(++this._visited & 255) && await this.pause(this._visited, this.dry), !e.isDefined || e.meta("active") === !1 || e.value("visibility") === "invisible") return;
		let i = e.value("purpose");
		if (i === "guide" || i === "proxy") return;
		let a = e.typeName;
		if (Uu.has(a)) {
			a === "Volume" && this.warnOnce("volume", "USD volumes are not rendered — skipped");
			return;
		}
		let { matrix: o, reset: s } = sd(e), c = s ? o : new F().multiplyMatrices(t, o), l = this.bindingsOf(e, r.bindings), u = fd(l);
		if (e.meta("instanceable") === !0 && e.childNames().length) {
			let t = await this.instancePrototype(e, l);
			t && n.place(t, c);
		} else {
			if (a === "Mesh") await this.mesh(e, c, n, u, l);
			else if (a === "BasisCurves") await this.curves(e, c, n, u);
			else if (Hu.has(a)) await this.gprim(e, c, n, u);
			else if (a === "PointInstancer") {
				await this.pointInstancer(e, c, n);
				return;
			} else if (a === "Camera") n.isWorld && !this.dry && this.camera(e, c);
			else if (a === "RenderSettings") this.dry || this.renderSettings.push({
				path: e.path,
				resolution: e.value("resolution") ?? [2048, 1080],
				pixelAspectRatio: e.value("pixelAspectRatio") ?? 1,
				policy: e.value("aspectRatioConformPolicy") ?? "expandAperture",
				camera: e.targets("camera")[0]
			});
			else if (Vu.has(a)) {
				if (this.dry) return;
				n.isWorld ? this.light(e, a, c) : this.warnOnce("protoLight", "USD lights inside instanced prims are not placed — skipped");
			} else (a === "NurbsPatch" || a === "NurbsCurves" || a === "Points" || a === "HermiteCurves") && this.warnOnce(`type:${a}`, `USD ${a} prims are not supported — skipped`);
			for (let t of e.childNames()) {
				let i = await this.stage.child(e, t);
				i && await this.visit(i, c, n, {
					bindings: l,
					depth: r.depth + 1
				}), r.depth === 0 && n.isWorld && this.stage.release();
			}
		}
	}
	bindingsOf(e, t) {
		let n = { ...t };
		for (let [r, i] of [["full", "material:binding:full"], ["all", "material:binding"]]) {
			let [a] = e.targets(i);
			a && !t?.[r]?.strong && (n[r] = {
				target: a,
				strong: e.propertyMeta(i, "bindMaterialAs") === "strongerThanDescendants"
			});
		}
		return n;
	}
	newPrototype() {
		return {
			name: `usd_proto_${this._protoCount++}`,
			shapes: [],
			nested: [],
			registered: !1
		};
	}
	register(e) {
		return e.shapes.length && !e.registered && !this.dry && (this.ir.objects.set(e.name, e.shapes), e.registered = !0), e.shapes.length || e.nested.length ? e : null;
	}
	async instancePrototype(e, t) {
		let n = `instance|${e.instanceKey()}|${pd(t)}`;
		if (this.prototypes.has(n)) return this.prototypes.get(n);
		let r = this.newPrototype();
		this.prototypes.set(n, r);
		let i = this.collector(r);
		for (let n of e.childNames()) {
			let r = await this.stage.child(e, n);
			r && await this.visit(r, new F(), i, {
				bindings: t,
				depth: Infinity
			});
		}
		let a = this.register(r);
		return this.prototypes.set(n, a), a;
	}
	async instancerPrototype(e) {
		let t = `proto|${e.path}`;
		if (this.prototypes.has(t)) return this.prototypes.get(t);
		let n = this.newPrototype();
		this.prototypes.set(t, n);
		let r = null, i = e.path.split("/").filter(Boolean);
		for (let e = 1; e < i.length; e++) {
			let t = await this.stage.primAt(`/${i.slice(0, e).join("/")}`);
			t && (r = this.bindingsOf(t, r));
		}
		await this.visit(e, new F(), this.collector(n), {
			bindings: r,
			depth: Infinity
		});
		let a = this.register(n);
		return this.prototypes.set(t, a), a;
	}
	addInstance(e, t) {
		let n = this.ir;
		if (n.instanceCount >= this.maxPlacements) {
			n.skippedInstances++;
			return;
		}
		let r = n.instances.get(e);
		r || n.instances.set(e, r = {
			name: e,
			count: 0,
			matrices: /* @__PURE__ */ new Float32Array(512),
			matricesEnd: null
		});
		let i = (r.count + 1) * 16;
		if (i > r.matrices.length) {
			let e = new Float32Array(Math.max(i, r.matrices.length * 2));
			e.set(r.matrices), r.matrices = e;
		}
		r.matrices.set(t.elements, r.count * 16), r.count++, n.instanceCount++;
	}
	countPrototype(e, t, n) {
		e.shapes.length && (e.placeKeys ??= new Set(e.shapes).size, this.cost.placements += t * e.placeKeys, n && (this.cost.scatter += t * e.placeKeys));
		for (let r of e.nested) r.proto ? this.countPrototype(r.proto, t, n) : this.countInstancer(r.instancer, t);
	}
	countInstancer(e, t) {
		let n = this.cost.scatter;
		e.histogram.forEach((n, r) => {
			e.protos[r] && n && this.countPrototype(e.protos[r], t * n, !0);
		}), this.cost.instancers.set(e.path, (this.cost.instancers.get(e.path) ?? 0) + this.cost.scatter - n);
	}
	placePrototype(e, t) {
		e.shapes.length && this.addInstance(e.name, t);
		for (let n of e.nested) {
			let e = new F().multiplyMatrices(t, n.matrix);
			n.proto ? this.placePrototype(n.proto, e) : this.placeInstancer(n.instancer, e);
		}
	}
	placeInstancer(e, t) {
		let { protos: n, protoIndices: r, positions: i, orientations: a, scales: o, hidden: s, salt: c } = e, l = e.rate, u = l < 1 ? Math.floor(r.length * l) : Infinity, d = new F(), f = new F(), p = new Ue(), m = new L(), h = new L();
		for (let e = 0; e < r.length; e++) {
			if (this.ir.instanceCount >= this.maxPlacements) {
				this.ir.skippedInstances += r.length - e;
				return;
			}
			let g = n[r[e]];
			!g || s?.has(e) || l < 1 && (u <= 0 || yd(e, c) >= l) || (u--, m.set(i[e * 3], i[e * 3 + 1], i[e * 3 + 2]), a ? p.set(a[e * 4], a[e * 4 + 1], a[e * 4 + 2], a[e * 4 + 3]).normalize() : p.identity(), o ? h.set(o[e * 3], o[e * 3 + 1], o[e * 3 + 2]) : h.set(1, 1, 1), d.compose(m, p, h), this.placePrototype(g, f.multiplyMatrices(t, d)));
		}
	}
	async pointInstancer(e, t, n) {
		let r = e.value("protoIndices");
		if (!r?.length) return;
		let i = this.dry ? null : e.value("positions");
		if (!this.dry && !i?.length) return;
		let a = [];
		for (let t of e.targets("prototypes")) {
			let e = await this.stage.primAt(t);
			a.push(e ? await this.instancerPrototype(e) : null);
		}
		let o = e.value("invisibleIds"), s = null;
		if (o?.length) {
			let t = e.value("ids"), n = /* @__PURE__ */ new Map();
			if (t?.length) for (let e = 0; e < t.length; e++) n.set(Number(t[e]), e);
			s = new Set(Array.from(o, (e) => t?.length ? n.get(Number(e)) : Number(e)));
		}
		if (this.dry) {
			let t = new Float64Array(a.length);
			for (let e = 0; e < r.length; e++) s?.has(e) || t[r[e]]++;
			n.instancer({
				protos: a,
				histogram: t,
				path: e.path
			});
			return;
		}
		let c = e.value("orientations"), l = e.value("scales");
		n.instancer({
			protos: a,
			protoIndices: r,
			positions: i,
			salt: bd(e.path),
			rate: this.placementRates.get(e.path) ?? 1,
			orientations: c?.length === r.length * 4 ? c : null,
			scales: l?.length === r.length * 3 ? l : null,
			hidden: s
		}, t);
	}
	own(e) {
		return e && (this._handed.has(e) ? e.slice() : (this._handed.add(e), e));
	}
	shape(e, t, n, r) {
		return {
			type: t,
			params: n,
			ctm: null,
			material: r,
			areaLight: null,
			reverseOrientation: !1,
			interior: null,
			name: e.path
		};
	}
	specId(e) {
		if (!e) return 0;
		let t = this._specIds.get(e);
		return t || this._specIds.set(e, t = ++this._nextSpecId), t;
	}
	geometryKey(e, t, n = !1) {
		let r = (t) => this.specId(e.property(t)), i = n ? "ptex" : t ?? "st";
		return [
			r("points"),
			r("faceVertexIndices"),
			r("faceVertexCounts"),
			r("holeIndices"),
			r("primvars:normals"),
			r("normals"),
			i,
			r(`primvars:${i}`),
			r(`primvars:${i}:indices`),
			e.value("orientation") ?? ""
		].join("|");
	}
	countGeometry(e, t, n) {
		this.cost.counted.has(e) || (this.cost.counted.add(e), this.cost[t] += n);
	}
	meshParams(e, t, n, r = !1) {
		let i = e.value("points"), a = e.value("faceVertexCounts"), o = e.value("faceVertexIndices");
		if (!i?.length || !a?.length || !o?.length) return null;
		let s = new Int32Array(a.length);
		for (let e = 1; e < a.length; e++) s[e] = s[e - 1] + a[e - 1];
		if (!t) {
			let n = new Set(e.value("holeIndices") ?? []);
			t = [];
			for (let e = 0; e < a.length; e++) n.has(e) || t.push(e);
		}
		let c = ld(e, "normals") ?? (e.value("normals")?.length ? {
			values: e.value("normals"),
			interpolation: e.propertyMeta("normals", "interpolation") ?? "vertex",
			indices: null
		} : null), l = r ? null : ld(e, n) ?? (n === "st" ? ld(e, "uv") ?? ld(e, "st0") ?? ld(e, "UVMap") : null), u = {
			points: i,
			counts: a,
			offsets: s,
			fvi: o,
			leftHanded: e.value("orientation") === "leftHanded",
			normals: c,
			uv: l
		}, d = r ? gd(u, t) : hd(u, t);
		if (d.index.length === 0) return null;
		let f = {
			P: Q(this.own(d.P), "point3"),
			indices: Q(d.index, "integer")
		};
		return d.N && (f.N = Q(this.own(d.N), "normal")), d.uv && (f.uv = Q(this.own(d.uv), "point2")), d.faceIndices && (f.faceIndices = Q(d.faceIndices, "integer"), f.ptexCorners = Q(d.corners, "integer")), f;
	}
	async mesh(e, t, n, r, i) {
		let a = [];
		for (let t of e.childNames()) {
			let n = await this.stage.child(e, t);
			if (n?.typeName !== "GeomSubset" || (n.value("elementType") ?? "face") !== "face") continue;
			let o = n.value("familyName"), s = fd(this.bindingsOf(n, i));
			s && s !== r && (!o || o === "materialBind") && a.push({
				subset: n,
				target: s
			});
		}
		if (this.dry) {
			let r = e.value("faceVertexCounts");
			if (!e.property("points") || !r?.length) return;
			let i = new Set(e.value("holeIndices") ?? []), a = 0;
			for (let e = 0; e < r.length; e++) r[e] > 2 && !i.has(e) && (a += r[e] - 2);
			this.countGeometry(this.geometryKey(e, null), "mesh", a), n.shape(null, t);
			return;
		}
		if (a.length === 0) {
			let { material: i, uvSet: a, ptex: o } = await this.materialFor(r, e, !0), s = this.geometryKey(e, a, o), c = this._geometries.get(s);
			if (c) {
				let r = this.shape(e, "trianglemesh", c.params, i);
				c.shapes.push(r), n.shape(r, t);
				return;
			}
			let l = this.meshParams(e, null, a, o);
			if (!l) return;
			let u = this.shape(e, "trianglemesh", l, i);
			this._geometries.set(s, {
				params: l,
				shapes: [u]
			}), n.shape(u, t);
			return;
		}
		let o = e.value("faceVertexCounts");
		if (!o?.length) return;
		let s = new Set(e.value("holeIndices") ?? []), c = [], l = /* @__PURE__ */ new Set();
		for (let { subset: e, target: t } of a) {
			let n = Array.from(e.value("indices") ?? []).filter((e) => e < o.length && !s.has(e) && !l.has(e));
			for (let e of n) l.add(e);
			n.length && c.push({
				faces: n,
				binding: t
			});
		}
		let u = [];
		for (let e = 0; e < o.length; e++) !s.has(e) && !l.has(e) && u.push(e);
		u.length && c.unshift({
			faces: u,
			binding: r
		});
		for (let r of c) {
			let { material: i, uvSet: a, ptex: o } = await this.materialFor(r.binding, e, !0), s = this.meshParams(e, r.faces, a, o);
			s && n.shape(this.shape(e, "trianglemesh", s, i), t);
		}
	}
	async curves(e, t, n, r) {
		let i = e.value("curveVertexCounts");
		if (!i?.length || !e.property("points")) return;
		let a = e.value("type") ?? "cubic", o = e.value("basis") ?? "bezier", s = e.value("wrap") ?? "nonperiodic";
		if (this.dry) {
			let r = 0;
			for (let e = 0; e < i.length; e++) r += Math.max(1, Math.round(xd(i[e], a, o, s) * this.curveSteps) * Sd);
			let c = `curves|${this.specId(e.property("points"))}|${this.specId(e.property("curveVertexCounts"))}`;
			this.cost.counted.has(c) || this.cost.curveSets.set(e.path, r * 2), this.countGeometry(c, "curves", r * 2), n.shape(null, t);
			return;
		}
		let c = e.property("widths") ? "widths" : "primvars:widths", l = e.property("normals") ? "normals" : "primvars:normals", u = {
			points: e.value("points"),
			counts: i,
			type: a,
			basis: o,
			wrap: s,
			widths: e.value(c) ?? null,
			widthMode: e.propertyMeta(c, "interpolation") ?? null,
			normals: e.value(l) ?? null,
			normalMode: e.propertyMeta(l, "interpolation") ?? "vertex"
		};
		u.widths?.length && (u.widthMode ??= u.widths.length === 1 ? "constant" : "vertex");
		let d = this.curveRates.get(e.path) ?? 1;
		if (d < 1 && (u = Td(u, d, bd(e.path))), !u) return;
		let f = {
			P: Q(this.own(u.points), "point3"),
			counts: Q(this.own(u.counts), "integer"),
			type: ad(a),
			basis: ad(o),
			wrap: ad(s)
		};
		u.widths?.length && (f.widths = Q(this.own(u.widths)), f.widthMode = ad(u.widthMode)), u.normals?.length && (f.N = Q(this.own(u.normals), "normal"), f.normalMode = ad(u.normalMode));
		let { material: p } = await this.materialFor(r, e);
		n.shape(this.shape(e, "curves", f, p), t);
	}
	shareGeometry() {
		for (let [e, { shapes: t }] of this._geometries) if (!(t.length < 2)) for (let n of t) n.shared = !0, n.geometryKey = e;
		this._geometries.clear();
	}
	async gprim(e, t, n, r) {
		let i = e.typeName.startsWith("Capsule"), a = e.value("axis") ?? "Z", o = e.value("radius") ?? (i ? .5 : 1), s = e.value("height") ?? (i ? 1 : 2), c = e.value("radiusTop") ?? (i ? .5 : 1), l = e.value("radiusBottom") ?? (i ? .5 : 1), u;
		switch (e.typeName) {
			case "Sphere":
				u = new Ye(o, 48, 24);
				break;
			case "Cube": {
				let t = e.value("size") ?? 2;
				u = new he(t, t, t);
				break;
			}
			case "Cylinder":
				u = new ye(o, o, s, 48);
				break;
			case "Cone":
				u = new ve(o, s, 48);
				break;
			case "Capsule":
				u = new ge(o, s, 8, 32);
				break;
			case "Cylinder_1":
				u = new ye(c, l, s, 48);
				break;
			case "Capsule_1":
				u = c === l ? new ge(c, s, 8, 32) : Ku(l, c, s);
				break;
			default: u = new Ve(e.value("width") ?? 2, e.value("length") ?? 2), a === "X" ? u.rotateY(Math.PI / 2) : a === "Y" && u.rotateX(-Math.PI / 2);
		}
		let d = _d(u, e.typeName === "Plane" ? "none" : a);
		if (u.dispose(), this.dry) {
			this.countGeometry(`gprim|${e.path}`, "mesh", d.index.length / 3), n.shape(null, t);
			return;
		}
		let f = {
			P: Q(d.P, "point3"),
			indices: Q(d.index, "integer")
		};
		d.N && (f.N = Q(d.N, "normal")), d.uv && (f.uv = Q(d.uv, "point2"));
		let { material: p } = await this.materialFor(r, e);
		n.shape(this.shape(e, "trianglemesh", f, p), t);
	}
	async materialFor(e, t, n = !1) {
		let r = e ? await this.surface(e) : null, i = r?.material ?? null, a = ld(t, "displayColor"), o = !1;
		if (!i) {
			let e = ud(a) ?? [
				.18,
				.18,
				.18
			];
			i = this.colored(null, e);
		} else if (r.ptex && n) i = this.ptexMaterial(i, r.ptex), o = !0;
		else if (r.perMesh) {
			let n = ud(ld(t, r.perMesh.primvar));
			n ? i = this.colored(i, n.map((e, t) => Math.max(e, 0) ** (r.perMesh.exponent?.[t] ?? 1))) : this.warnOnce("nodisplay", `USD material "${e}" takes its colour from "${r.perMesh.primvar}", which a mesh lacks — its fallback used`);
		}
		let s = this._wrappers.get(i);
		return s || this._wrappers.set(i, s = {
			type: "usd",
			material: i
		}), {
			material: s,
			uvSet: r?.uvSet ?? "st",
			ptex: o
		};
	}
	ptexMaterial(e, { path: t, power: n }) {
		let r = this._ptexMaterials.get(e);
		if (r) return r;
		let i = `usd-ptex:${t}|${JSON.stringify(n)}`;
		return this.ir.namedTextures.has(i) || this.ir.namedTextures.set(i, {
			dataType: "spectrum",
			class: "ptex",
			params: { filename: ad(t) },
			power: n
		}), r = oc(e), r.color.setRGB(1, 1, 1), r.userData.ptexTexture = i, this._ptexMaterials.set(e, r), r;
	}
	colored(e, t) {
		let n = vd(t), r = `${e?.uuid ?? "plain"}|${n.join(",")}`, i = this._colored.get(r);
		return i || (i = e ? oc(e) : new I({
			side: N,
			roughness: .5,
			metalness: 0
		}), i.color.setRGB(n[0], n[1], n[2]), e?.userData.diffuseTransmissionFromBase && (i.diffuseTransmissionColor = i.color.clone()), this._colored.set(r, i)), i;
	}
	async surface(e) {
		if (this._surfaces.has(e)) return this._surfaces.get(e);
		let t = this.buildSurface(e).then((t) => (t?.material && !t.material.name && (t.material.name = e.slice(e.lastIndexOf("/") + 1)), t));
		return this._surfaces.set(e, t), t;
	}
	async buildSurface(e) {
		let t = await this.stage.primAt(e);
		if (!t) return this.warnOnce(`nomat:${e}`, `USD material "${e}" not found`), null;
		let n = await this.stage.connectionSource(t, "outputs:mtlx:surface"), r = Yu[Ju(n?.prim.value("info:id") ?? "ND_")];
		if (r) return this[r](n.prim);
		for (let e of [
			"outputs:ri:surface",
			"outputs:surface",
			"outputs:glslfx:surface"
		]) {
			let n = await this.stage.connectionSource(t, e), r = n?.prim.value("info:id");
			if (r === "PxrDisneyBsdf") return this.disney(n.prim);
			if (r === "PxrSurface") return this.pxrSurface(n.prim);
			if (r === "UsdPreviewSurface") return this.previewSurface(n.prim);
		}
		return this.warnOnce(`nosurface:${e}`, `USD material "${e}" has no surface shader read here — shaded grey`), null;
	}
	async term(e, t, n = 0) {
		let r = `inputs:${t}`, [i] = e.connections(r);
		if (i && n < 32) {
			let e = i.lastIndexOf("."), t = await this.stage.primAt(i.slice(0, e)), r = i.slice(e + 1);
			if (t) {
				let e = r.startsWith("inputs:") ? await this.term(t, r.slice(7), n + 1) : r.startsWith("outputs:") ? await this.output(t, r.slice(8), n + 1) : null;
				if (e) return e;
			}
		}
		let a = e.value(r);
		return a === void 0 ? null : { value: a };
	}
	async output(e, t, n) {
		let r = e.value("info:id");
		switch (r) {
			case "PxrColorCorrect": {
				let t = await this.term(e, "inputRGB", n + 1), r = (await this.term(e, "gamma", n + 1))?.value;
				if (!t || !Array.isArray(r)) return t;
				let i = r.map((e) => e > 0 ? 1 / e : 1);
				return Array.isArray(t.value) ? { value: t.value.map((e, t) => Math.max(e, 0) ** i[t]) } : t.ptex ? {
					...t,
					ptex: {
						...t.ptex,
						power: Array.isArray(t.ptex.power) ? t.ptex.power.map((e, t) => e * i[t]) : t.ptex.power
					},
					exponent: i
				} : {
					...t,
					exponent: i
				};
			}
			case "PxrBlend": return await this.term(e, "bottomRGB", n + 1) ?? this.term(e, "topRGB", n + 1);
			case "PxrPtexture":
			case "HwPtexTexture_1": {
				let t = await this.assetInput(e, r === "PxrPtexture" ? "filename" : "file", n + 1), i = r === "PxrPtexture" ? (await this.term(e, "linearize", n + 1))?.value === 1 : e.value("inputs:sourceColorSpace") !== "raw";
				return t?.path ? {
					ptex: {
						path: t.path,
						power: i ? "srgb" : [
							1,
							1,
							1
						]
					},
					primvar: "displayColor"
				} : (t?.asset && this.warnOnce(`ptex:${t.asset}`, `USD Ptex file "${t.asset}" not found — the mesh's displayColor used`), { primvar: "displayColor" });
			}
			case "UsdUVTexture": return this.texture(e, t, n);
			case "UsdPrimvarReader_float":
			case "UsdPrimvarReader_float2":
			case "UsdPrimvarReader_float3":
			case "UsdPrimvarReader_float4":
			case "UsdPrimvarReader_normal":
			case "UsdPrimvarReader_point":
			case "UsdPrimvarReader_vector": {
				let t = (await this.term(e, "varname", n + 1))?.value;
				return t ? { primvar: t } : await this.term(e, "fallback", n + 1);
			}
			case "UsdTransform2d": {
				let t = await this.term(e, "in", n + 1);
				return t?.texture ? {
					...t,
					transform: {
						scale: e.value("inputs:scale"),
						translation: e.value("inputs:translation"),
						rotation: e.value("inputs:rotation")
					}
				} : t;
			}
			case void 0: {
				let [r] = e.connections(`outputs:${t}`);
				if (!r) return null;
				let i = r.lastIndexOf("."), a = await this.stage.primAt(r.slice(0, i)), o = r.slice(i + 1);
				return a ? o.startsWith("outputs:") ? this.output(a, o.slice(8), n + 1) : this.term(a, o.slice(7), n + 1) : null;
			}
			default: return r?.startsWith("ND_") ? this.mtlxOutput(e, r, t, n) : (this.warnOnce(`shader:${r}`, `USD shader "${r}" is not read — its input left at its default`), null);
		}
	}
	async assetInput(e, t, n) {
		let [r] = e.connections(`inputs:${t}`);
		if (r && n < 32) {
			let e = r.lastIndexOf("."), t = await this.stage.primAt(r.slice(0, e)), i = r.slice(e + 1);
			if (t && i.startsWith("inputs:")) return this.assetInput(t, i.slice(7), n + 1);
		}
		return e.assetPath(`inputs:${t}`);
	}
	async texture(e, t, n) {
		let r = e.assetPath("inputs:file"), i = e.value("inputs:fallback");
		if (!r?.path) return r?.asset && this.warnOnce(`tex:${r.asset}`, `USD texture "${r.asset}" not found`), i ? { value: i } : null;
		if (Wu.test(r.path)) return {
			ptex: {
				path: r.path,
				power: e.value("inputs:sourceColorSpace") === "raw" ? [
					1,
					1,
					1
				] : "srgb"
			},
			primvar: "displayColor"
		};
		if (/<udim>/i.test(r.asset)) return this.warnOnce("udim", "USD UDIM textures are not supported — skipped"), null;
		let a = await this.term(e, "st", n + 1);
		return {
			texture: {
				path: r.path,
				uvSet: a?.primvar ?? "st",
				wrapS: e.value("inputs:wrapS") ?? "repeat",
				wrapT: e.value("inputs:wrapT") ?? "repeat",
				colorSpace: e.value("inputs:sourceColorSpace") ?? "auto",
				scale: e.value("inputs:scale") ?? null
			},
			channel: t
		};
	}
	async image(e, t) {
		let n = `${e.path}|${t}|${e.wrapS}|${e.wrapT}`;
		return this._images.has(n) || this._images.set(n, (async () => {
			let n = await this.resolveImage(e.path);
			if (!n) return this.warnOnce(`img:${e.path}`, `USD texture "${e.path}" could not be read`), null;
			let r = n.clone();
			return r.userData.usdPath = e.path, r.colorSpace = t ? Je : Ie, r.wrapS = Gu[e.wrapS] ?? qe, r.wrapT = Gu[e.wrapT] ?? qe, r.needsUpdate = !0, r;
		})()), this._images.get(n);
	}
	async applyColor(e, t, n, r, i) {
		if (n && !(n.mixOf && i && await this.applyMix(e, t, n.mixOf, r, i))) {
			if (Array.isArray(n.value)) e[t].setRGB(n.value[0], n.value[1], n.value[2]);
			else if (typeof n.value == "number") e[t].setRGB(n.value, n.value, n.value);
			else if (n.ptex && t === "color") r.ptex = n.ptex, r.perMesh = {
				primvar: n.primvar,
				exponent: n.exponent ?? null
			};
			else if (n.primvar && t === "color") r.perMesh = {
				primvar: n.primvar,
				exponent: n.exponent ?? null
			};
			else if (n.texture && i) {
				let a = await this.image(n.texture, n.texture.colorSpace !== "raw");
				if (a) {
					e[i] = this.transformTexture(a, n.transform);
					let o = n.texture.scale;
					e[t].setRGB(o?.[0] ?? 1, o?.[1] ?? 1, o?.[2] ?? 1), r.uvSet = n.texture.uvSet;
				}
			}
		}
	}
	async applyMix(e, t, { fg: n, bg: r, mix: i }, a, o) {
		let s = async (e, t) => {
			if (Z(e?.value)) return { rgb: X(e.value) ? [
				e.value,
				e.value,
				e.value
			] : e.value.slice(0, 3) };
			if (!e?.texture) return null;
			let n = await this.image(e.texture, t && e.texture.colorSpace !== "raw");
			return n && {
				texture: this.transformTexture(n, e.transform),
				tint: e.texture.scale ?? null
			};
		}, c = this.bakes && await Promise.all([
			s(r, !0),
			s(n, !0),
			s(i, !1)
		]), l = c && !c.includes(null) && await this.bakes.bakeTextureMix(...c, `MaterialX mix (${t})`);
		return l ? (e[o] = l, e[t].setRGB(1, 1, 1), a.uvSet = [
			n,
			r,
			i
		].find((e) => e?.texture)?.texture.uvSet ?? a.uvSet, !0) : (this.warnOnce("mtlx:mix", "MaterialX mixes of a texture are read as their larger part"), !1);
	}
	async applyScalar(e, t, n, r, i = null, a = null) {
		if (n) {
			if (typeof n.value == "number") e[t] = n.value;
			else if (n.texture && i) {
				if (n.channel !== a && !n.mono) {
					this.warnOnce(`chan:${i}:${n.channel}`, `USD ${t} from a texture's "${n.channel}" channel is not supported (the engine reads "${a}") — constant used`);
					return;
				}
				let o = await this.image(n.texture, !1);
				o && (e[i] = this.transformTexture(o, n.transform), e[t] = n.texture.scale?.[0] ?? 1, r.uvSet = n.texture.uvSet);
			}
		}
	}
	transformTexture(e, t) {
		if (!t) return e;
		let n = e.clone();
		if (t.matrix) {
			let [e, r, i, a, o, s] = t.matrix;
			return n.matrixAutoUpdate = !1, n.matrix.set(e, r, i, a, o, s, 0, 0, 1), n;
		}
		return t.scale && n.repeat.set(t.scale[0], t.scale[1]), t.translation && n.offset.set(t.translation[0], t.translation[1]), t.rotation && (n.rotation = t.rotation * Y), n;
	}
	async disney(e) {
		let t = (t) => this.term(e, t), n = async (e, n) => {
			let r = await t(e);
			return typeof r?.value == "number" ? r.value : n;
		}, r = new I({ side: N }), i = {
			material: r,
			perMesh: null,
			uvSet: "st"
		};
		r.color.setRGB(.2, .5, .8), await this.applyColor(r, "color", await t("baseColor"), i, "map"), r.metalness = await n("metallic", 0), r.roughness = await n("roughness", .5), r.ior = await n("ior", 1.5);
		let a = i.perMesh ? null : r.color.clone(), o = (e) => {
			let t = .3 * e.r + .6 * e.g + .1 * e.b;
			return t > 0 ? e.clone().multiplyScalar(1 / t) : new M(1, 1, 1);
		}, s = await n("specularTint", 0);
		s > 0 && a && r.specularColor.lerp(o(a), s);
		let c = await n("sheen", 0);
		if (c > 0) {
			let e = await n("sheenTint", .5);
			r.sheen = Math.min(1, c), r.sheenColor.set(1, 1, 1), a && r.sheenColor.lerp(o(a), e), r.sheenRoughness = .5;
		}
		let l = await n("clearcoat", 0);
		l > 0 && (r.clearcoat = .25 * l, r.clearcoatRoughness = Math.sqrt(.1 + -.099 * await n("clearcoatGloss", 1)));
		let u = await n("specTrans", 0);
		if (u > 0) {
			r.transmission = u;
			let e = (await t("transColor"))?.value, i = await n("transDistance", 0);
			Array.isArray(e) && i > 0 && (r.attenuationColor.setRGB(e[0], e[1], e[2]), r.attenuationDistance = i);
		}
		let d = await n("isThin", 0), f = await n("diffTrans", 0);
		d && f > 0 && (r.diffuseTransmission = Math.min(1, f / 2), r.diffuseTransmissionColor = r.color.clone(), r.userData.diffuseTransmissionFromBase = !0);
		let p = await n("opacity", 1);
		return p < 1 && (r.opacity = p, r.transparent = !0), await this.applyColor(r, "emissive", await t("emitColor"), i, "emissiveMap"), i;
	}
	async pxrSurface(e) {
		let t = (t) => this.term(e, t), n = async (e, n) => {
			let r = await t(e);
			return typeof r?.value == "number" ? r.value : n;
		}, r = new I({ side: N }), i = {
			material: r,
			perMesh: null,
			uvSet: "st"
		};
		await this.applyColor(r, "color", await t("diffuseColor"), i, "map"), r.color.multiplyScalar(await n("diffuseGain", 1)), r.roughness = await n("specularRoughness", .2), r.metalness = 0;
		let a = await n("refractionGain", 0);
		if (a > 0) r.transmission = Math.min(1, a), r.ior = await n("glassIor", 1.5), r.roughness = await n("glassRoughness", .1), r.color.setRGB(1, 1, 1);
		else {
			let e = await n("diffuseTransmitGain", 0);
			if (e > 0) {
				let n = (await t("diffuseTransmitColor"))?.value;
				r.diffuseTransmission = Math.min(1, e), r.diffuseTransmissionColor = Array.isArray(n) ? new M().setRGB(n[0], n[1], n[2]) : new M(1, 1, 1);
			}
		}
		let o = await n("presence", 1);
		return o < 1 && (r.opacity = o, r.transparent = !0), i;
	}
	mtlxFallback(e, t) {
		return e ? e.value : t;
	}
	mtlxTransmissionColor(e, t, n, r) {
		let i = this.mtlxFallback(n, [
			1,
			1,
			1
		]);
		Array.isArray(i) && (r > 0 ? (e.attenuationColor.setRGB(i[0], i[1], i[2]), e.attenuationDistance = r, e.color.lerp(new M(1, 1, 1), t)) : e.color.lerp(new M().setRGB(i[0], i[1], i[2]), t));
	}
	async previewSurface(e) {
		let t = (t) => this.term(e, t), n = new I({
			side: N,
			roughness: .5,
			metalness: 0,
			clearcoatRoughness: .01
		}), r = {
			material: n,
			perMesh: null,
			uvSet: "st"
		};
		if (n.color.setRGB(.18, .18, .18), await this.applyColor(n, "color", await t("diffuseColor"), r, "map"), await this.applyColor(n, "emissive", await t("emissiveColor"), r, "emissiveMap"), (n.emissiveMap || n.emissive.r + n.emissive.g + n.emissive.b > 0) && (n.emissiveIntensity = 1), await this.applyScalar(n, "roughness", await t("roughness"), r, "roughnessMap", "g"), await this.applyScalar(n, "clearcoat", await t("clearcoat"), r), await this.applyScalar(n, "clearcoatRoughness", await t("clearcoatRoughness"), r), await this.applyScalar(n, "ior", await t("ior"), r), (await t("useSpecularWorkflow"))?.value === 1) {
			n.metalness = 0;
			let e = await t("specularColor"), r = e ? e.value : [
				0,
				0,
				0
			];
			Array.isArray(r) && n.specularColor.setRGB(r[0], r[1], r[2]);
		} else await this.applyScalar(n, "metalness", await t("metallic"), r, "metalnessMap", "b");
		let i = await t("opacity"), a = (await t("opacityThreshold"))?.value ?? 0;
		typeof i?.value == "number" && i.value < 1 ? a > 0 ? n.alphaTest = a : n.transmission = 1 - i.value : i?.texture && (i.texture.path === n.map?.userData.usdPath && i.channel === "a" ? (n.transparent = !0, a > 0 && (n.alphaTest = a)) : this.warnOnce("opacitymap", "USD opacity from a texture other than the colour map's alpha is not supported"));
		let o = await t("normal");
		if (o?.texture) {
			let e = await this.image(o.texture, !1);
			e && (n.normalMap = e, r.uvSet = o.texture.uvSet);
		}
		return r;
	}
	async mtlxOutput(e, t, n, r) {
		let i = Ju(t), a = (t) => this.term(e, t, r + 1), o = async (e, t) => {
			let n = (await a(e))?.value;
			return n === void 0 ? t : n;
		};
		switch (i) {
			case "image":
			case "tiledimage": return this.mtlxImage(e, t, i, r);
			case "texcoord": return await o("index", 0) > 0 && this.warnOnce("mtlx:texcoord", "MaterialX texture coordinates past the first set are read as the first"), { uv: {
				set: "st",
				m: Zu
			} };
			case "geompropvalue": {
				let e = await o("geomprop", null);
				return e ? /vector2/.test(t) ? { uv: {
					set: e,
					m: Zu
				} } : { primvar: e } : a("default");
			}
			case "constant": return a("value");
			case "dot": return a("in");
			case "convert": return this.mtlxConvert(await a("in"), t);
			case "extract": return this.mtlxChannel(await a("in"), await o("index", 0));
			case "separate2":
			case "separate3":
			case "separate4": return this.mtlxChannel(await a("in"), {
				outx: 0,
				outy: 1,
				outz: 2,
				outw: 3,
				outr: 0,
				outg: 1,
				outb: 2,
				outa: 3
			}[n] ?? 0);
			case "combine2":
			case "combine3":
			case "combine4": {
				let e = await Promise.all([
					"in1",
					"in2",
					"in3",
					"in4"
				].slice(0, Number(i.slice(-1))).map(a));
				return e.every((e) => X(e?.value)) ? { value: e.map((e) => e.value) } : e.find((e) => e?.texture) ?? null;
			}
			case "mix": {
				let [e, t, n] = await Promise.all([
					a("fg"),
					a("bg"),
					a("mix")
				]);
				if (Z(e?.value) && Z(t?.value) && X(n?.value)) return { value: $u(t.value, e.value, (e, t) => e + (t - e) * n.value) };
				let r = !X(n?.value) || n.value >= .5, i = (r ? e : t) ?? (r ? t : e);
				return i && {
					...i,
					mixOf: {
						fg: e,
						bg: t,
						mix: n
					}
				};
			}
			case "multiply":
			case "divide":
			case "add":
			case "subtract":
			case "min":
			case "max":
			case "power":
			case "modulo": return this.mtlxArithmetic(i, await a("in1"), await a("in2"));
			case "invert": {
				let e = await a("in"), t = await o("amount", 1);
				return Z(e?.value) ? { value: $u(t, e.value, (e, t) => e - t) } : e;
			}
			case "clamp": {
				let e = await a("in");
				if (!Z(e?.value)) return e;
				let [t, n] = [await o("low", 0), await o("high", 1)];
				return { value: $u($u(e.value, t, Math.max), n, Math.min) };
			}
			case "hsvadjust": return this.mtlxHsv(await a("in"), await o("amount", [
				0,
				1,
				1
			]));
			case "rotate2d":
			case "rotate3d": {
				let e = await a("in"), t = await o("amount", 0), n = i === "rotate3d" ? await o("axis", [
					0,
					1,
					0
				]) : [
					0,
					0,
					1
				];
				return !e?.uv || !t ? e : Math.abs(n[0]) > 1e-6 || Math.abs(n[1]) > 1e-6 ? (this.warnOnce("mtlx:rotate", "MaterialX texture coordinates turned about an axis other than z are left unturned"), e) : { uv: {
					...e.uv,
					m: rd(e.uv.m, Math.sign(n[2]) * t)
				} };
			}
			case "place2d": {
				let e = await a("texcoord");
				if (!e?.uv) return e;
				let [t, n, r, i] = [
					await o("pivot", [0, 0]),
					await o("scale", [1, 1]),
					await o("rotate", 0),
					await o("offset", [0, 0])
				], s = await o("operationorder", 0) !== 0, c = nd(e.uv.m, [-t[0], -t[1]]), l = n.map((e) => e ? 1 / e : 1);
				return c = s ? td(rd(nd(c, [-i[0], -i[1]]), r), l) : nd(rd(td(c, l), r), [-i[0], -i[1]]), { uv: {
					...e.uv,
					m: nd(c, t)
				} };
			}
			case "normalmap": {
				let e = await a("in");
				return e?.texture ? {
					...e,
					normalScale: await o("scale", 1)
				} : null;
			}
			case "heighttonormal": {
				let e = await a("in");
				return e?.texture ? {
					...e,
					bump: await o("scale", 1)
				} : null;
			}
			case "bump": {
				let e = await a("height");
				return e?.texture ? {
					...e,
					bump: 1,
					normalScale: await o("scale", 1)
				} : null;
			}
			case "roughness_anisotropy": {
				let e = await o("roughness", 0), t = await o("anisotropy", 0);
				if (!X(e) || !X(t)) return null;
				let n = Math.min(1, Math.max(1e-6, e * e)), r = Math.sqrt(1 - Math.min(.98, Math.max(0, t)));
				return { value: [Math.min(1, n / r), n * r] };
			}
			case "artistic_ior": return { artistic: {
				reflectivity: await a("reflectivity"),
				edge: await a("edge_color")
			} };
			case "normal":
			case "tangent":
			case "bitangent":
			case "position":
			case "viewdirection": return null;
		}
		return this.warnOnce(`mtlx:${i}`, `MaterialX node "${i}" is not read — its input left at its default`), null;
	}
	async mtlxImage(e, t, n, r) {
		let i = e.assetPath("inputs:file");
		if (!i?.path) return i?.asset && this.warnOnce(`tex:${i.asset}`, `USD texture "${i.asset}" not found`), this.term(e, "default", r + 1);
		if (/<udim>/i.test(i.asset)) return this.warnOnce("udim", "USD UDIM textures are not supported — skipped"), null;
		let a = await this.term(e, "texcoord", r + 1), o = a?.uv?.m ?? Zu;
		if (n === "tiledimage") {
			let t = e.value("inputs:uvtiling") ?? [1, 1], n = e.value("inputs:uvoffset") ?? [0, 0];
			o = nd(td(o, t), [-n[0], -n[1]]);
		}
		let s = e.propertyMeta("inputs:file", "colorSpace") ?? e.value("inputs:file:colorSpace"), c = /_float$/.test(t);
		return {
			texture: {
				path: i.path,
				uvSet: a?.uv?.set ?? a?.primvar ?? "st",
				wrapS: Xu[e.value("inputs:uaddressmode")] ?? "repeat",
				wrapT: Xu[e.value("inputs:vaddressmode")] ?? "repeat",
				colorSpace: s ? /srgb/i.test(s) ? "sRGB" : "raw" : "auto",
				scale: null
			},
			channel: c ? "r" : "rgb",
			mono: c,
			transform: o.every((e, t) => Math.abs(e - Zu[t]) < 1e-9) ? null : { matrix: o }
		};
	}
	mtlxConvert(e, t) {
		if (!Z(e?.value)) return e;
		let n = {
			float: 1,
			color3: 3,
			vector3: 3,
			color4: 4,
			vector4: 4,
			vector2: 2
		}[t.slice(t.lastIndexOf("_") + 1)] ?? 3, r = e.value;
		return n === 1 ? { value: X(r) ? r : r[0] } : X(r) ? { value: Array(n).fill(r) } : { value: Array.from({ length: n }, (e, t) => r[t] ?? +(t === 3)) };
	}
	mtlxChannel(e, t) {
		return Z(e?.value) ? { value: X(e.value) ? e.value : e.value[t] ?? 0 } : e?.texture ? {
			...e,
			channel: "rgba"[t] ?? "r",
			mono: !1
		} : e;
	}
	mtlxArithmetic(e, t, n) {
		let r = {
			multiply: (e, t) => e * t,
			divide: (e, t) => t ? e / t : 0,
			add: (e, t) => e + t,
			subtract: (e, t) => e - t,
			min: Math.min,
			max: Math.max,
			power: (e, t) => Math.max(e, 0) ** t,
			modulo: (e, t) => t ? e - t * Math.floor(e / t) : 0
		};
		if (Z(t?.value) && Z(n?.value)) return { value: $u(t.value, n.value, r[e]) };
		let i = t?.uv ?? n?.uv, a = t?.uv ? n?.value : t?.value;
		if (i && Z(a) && (e === "multiply" || e === "add" || t?.uv && (e === "divide" || e === "subtract"))) {
			let t = X(a) ? [a, a] : a;
			return e === "multiply" ? { uv: {
				...i,
				m: td(i.m, t)
			} } : e === "divide" ? { uv: {
				...i,
				m: td(i.m, t.map((e) => e ? 1 / e : 1))
			} } : { uv: {
				...i,
				m: nd(i.m, e === "add" ? t : t.map((e) => -e))
			} };
		}
		let o = t?.texture ? t : n?.texture ? n : null, s = t?.texture ? n?.value : t?.value;
		if (o && Z(s) && (e === "multiply" || t?.texture && e === "divide")) {
			let t = e === "divide" ? Qu(s, (e) => e ? 1 / e : 1) : s, n = $u(o.texture.scale ?? [
				1,
				1,
				1
			], t, (e, t) => e * t);
			return {
				...o,
				texture: {
					...o.texture,
					scale: X(n) ? [
						n,
						n,
						n
					] : n
				}
			};
		}
		return o && this.warnOnce(`mtlx:${e}`, `MaterialX ${e} of a texture is read as the texture alone`), o ?? t ?? n;
	}
	mtlxHsv(e, t) {
		if (!Array.isArray(e?.value)) return e?.texture && (t[0] || t[1] !== 1 || t[2] !== 1) && this.warnOnce("mtlx:hsv", "MaterialX hue, saturation and value changes to a texture are not applied"), e;
		if (t[0] === 0 && t[1] === 1 && t[2] === 1) return e;
		let [n, r, i] = e.value, a = Math.max(n, r, i), o = a - Math.min(n, r, i), s = (((o > 0 ? (a === n ? (r - i) / o : a === r ? (i - n) / o + 2 : (n - r) / o + 4) / 6 : 0) + t[0]) % 1 + 1) % 1 * 6, c = Math.min(1, Math.max(0, (a > 0 ? o / a : 0) * t[1])), l = a * t[2], u = (e) => {
			let t = (e + s) % 6;
			return l - l * c * Math.max(0, Math.min(t, 4 - t, 1));
		};
		return { value: [
			u(5),
			u(3),
			u(1)
		] };
	}
	async mtlxNormal(e, t, n) {
		if (!t?.texture) return;
		let r = this.transformTexture(await this.image(t.texture, !1), t.transform);
		if (r) {
			if (t.bump !== void 0) {
				let { width: n = 0, height: i = 0 } = r.image ?? {};
				n * i > 0 || this.warnOnce("mtlx:bumpsize", "MaterialX height maps of unknown size are read one texel per UV unit"), e.bumpMap = r, e.bumpScale = t.bump * (t.normalScale ?? 1) * (n * i > 0 ? Math.sqrt(n * i) / 16 : 1);
			} else e.normalMap = r, e.normalScale.set(t.normalScale ?? 1, t.normalScale ?? 1);
			n.uvSet = t.texture.uvSet;
		}
	}
	async mtlxCoatNormal(e, t, n) {
		if (!t?.texture || e.clearcoat <= 0) return;
		if (t.bump !== void 0) {
			this.warnOnce("mtlx:coatbump", "MaterialX coat normals from a height map are not read");
			return;
		}
		let r = this.transformTexture(await this.image(t.texture, !1), t.transform);
		r && (e.clearcoatNormalMap = r, e.clearcoatNormalScale.set(t.normalScale ?? 1, t.normalScale ?? 1), n.uvSet = t.texture.uvSet);
	}
	mtlxOpacity(e, t) {
		Z(t?.value) && ed(t.value) < 1 ? (e.opacity = ed(t.value), e.transparent = !0) : t?.texture && (t.texture.path === e.map?.userData.usdPath && t.channel === "a" ? e.transparent = !0 : this.warnOnce("opacitymap", "USD opacity from a texture other than the colour map's alpha is not supported"));
	}
	async mtlxWeighted(e, t, n, r, i, a) {
		await this.applyColor(e, t, n, i, a), X(r) && e[t].multiplyScalar(r);
	}
	mtlxSurfaceOf(e) {
		return {
			material: e,
			perMesh: null,
			uvSet: "st"
		};
	}
	mtlxDiffuseRoughness(e) {
		return e?.texture && this.warnOnce("mtlx:diffuseroughness", "MaterialX diffuse roughness from a texture is not read"), X(e?.value) ? e.value : 0;
	}
	async mixSurface(e) {
		let t = async (t) => {
			let n = await this.stage.connectionSource(e, `inputs:${t}`), r = Yu[Ju(n?.prim.value("info:id") ?? "ND_")];
			return r ? this[r](n.prim) : null;
		}, [n, r] = await Promise.all([t("fg"), t("bg")]);
		if (!n || !r) return n ?? r;
		let i = await this.term(e, "mix"), a = X(i?.value) ? Math.min(1, Math.max(0, i.value)) : .5, o = null;
		if (i?.texture) {
			let e = await this.image(i.texture, !1);
			o = e && await this.bakes?.bakeMaterialMix(r.material, n.material, this.transformTexture(e, i.transform), "MaterialX mix of surfaces"), o ? a = o.mean : this.warnOnce("mtlx:mixsurface", "MaterialX mixes of surfaces driven by a texture are read as an even split");
		}
		return {
			...a < .5 ? r : n,
			material: ra(new I({ side: N }), r.material, n.material, a, o)
		};
	}
	async openPbrSurface(e) {
		let t = (t) => this.term(e, t), n = async (e, n) => {
			let r = (await t(e))?.value;
			return X(r) ? r : n;
		}, r = new I({ side: N }), i = this.mtlxSurfaceOf(r);
		r.color.setRGB(.8, .8, .8), await this.mtlxWeighted(r, "color", await t("base_color"), await n("base_weight", 1), i, "map"), r.metalness = 0, await this.applyScalar(r, "metalness", await t("base_metalness"), i, "metalnessMap", "b"), r.roughness = .3, await this.applyScalar(r, "roughness", await t("specular_roughness"), i, "roughnessMap", "g"), r.specularIntensity = Math.min(1, await n("specular_weight", 1));
		let a = (await t("specular_color"))?.value;
		Array.isArray(a) && r.specularColor.setRGB(a[0], a[1], a[2]), r.ior = await n("specular_ior", 1.5), r.anisotropy = await n("specular_roughness_anisotropy", 0), r.diffuseRoughness = this.mtlxDiffuseRoughness(await t("base_diffuse_roughness"));
		let o = await n("transmission_weight", 0);
		if (o > 0) {
			r.transmission = o, await this.mtlxTransmissionColor(r, o, await t("transmission_color"), await n("transmission_depth", 0));
			let e = await n("transmission_dispersion_abbe_number", 20), i = await n("transmission_dispersion_scale", 0);
			i > 0 && e > 0 && (r.dispersion = i * 20 / e);
		}
		let s = await n("subsurface_weight", 0);
		if (s > 0) {
			let e = this.mtlxFallback(await t("subsurface_color"), [
				.8,
				.8,
				.8
			]), i = await n("subsurface_radius", 1), a = this.mtlxFallback(await t("subsurface_radius_scale"), [
				1,
				.5,
				.25
			]);
			r.subsurface = s, r.subsurfaceColor = Array.isArray(e) ? new M().setRGB(e[0], e[1], e[2]) : r.color.clone(), r.subsurfaceRadius = Array.isArray(a) ? [...a] : [
				1,
				1,
				1
			], r.subsurfaceRadiusScale = i, r.subsurfaceAnisotropy = await n("subsurface_scatter_anisotropy", 0);
		}
		r.clearcoat = await n("coat_weight", 0), r.clearcoatRoughness = await n("coat_roughness", 0);
		let c = await n("fuzz_weight", 0);
		if (c > 0) {
			let e = (await t("fuzz_color"))?.value ?? [
				1,
				1,
				1
			];
			r.sheen = Math.min(1, c), r.sheenColor.setRGB(e[0], e[1], e[2]), r.sheenRoughness = await n("fuzz_roughness", .5);
		}
		let l = await n("thin_film_weight", 0);
		if (l > 0) {
			let e = await n("thin_film_thickness", .5) * 1e3;
			r.iridescence = Math.min(1, l), r.iridescenceIOR = await n("thin_film_ior", 1.4), r.iridescenceThicknessMinimum = r.iridescenceThicknessMaximum = e;
		}
		let u = await n("emission_luminance", 0);
		return u > 0 && (r.emissive.setRGB(1, 1, 1), await this.applyColor(r, "emissive", await t("emission_color"), i, "emissiveMap"), r.emissiveIntensity = u), this.mtlxOpacity(r, await t("geometry_opacity")), await this.mtlxNormal(r, await t("geometry_normal"), i), await this.mtlxCoatNormal(r, await t("geometry_coat_normal"), i), i;
	}
	async standardSurface(e) {
		let t = (t) => this.term(e, t), n = async (e, n) => {
			let r = (await t(e))?.value;
			return X(r) ? r : n;
		}, r = new I({ side: N }), i = this.mtlxSurfaceOf(r);
		r.color.setRGB(.8, .8, .8), await this.mtlxWeighted(r, "color", await t("base_color"), await n("base", 1), i, "map"), r.metalness = 0, await this.applyScalar(r, "metalness", await t("metalness"), i, "metalnessMap", "b"), r.roughness = .2, await this.applyScalar(r, "roughness", await t("specular_roughness"), i, "roughnessMap", "g"), r.specularIntensity = Math.min(1, await n("specular", 1));
		let a = (await t("specular_color"))?.value;
		Array.isArray(a) && r.specularColor.setRGB(a[0], a[1], a[2]), r.ior = await n("specular_IOR", 1.5), r.anisotropy = await n("specular_anisotropy", 0), r.anisotropyRotation = await n("specular_rotation", 0) * Math.PI * 2, r.diffuseRoughness = this.mtlxDiffuseRoughness(await t("diffuse_roughness"));
		let o = await n("transmission", 0);
		if (o > 0) {
			r.transmission = o, await this.mtlxTransmissionColor(r, o, await t("transmission_color"), await n("transmission_depth", 0));
			let e = await n("transmission_dispersion", 0);
			e > 0 && (r.dispersion = 20 / e);
		}
		let s = await n("subsurface", 0);
		if (s > 0) {
			let e = this.mtlxFallback(await t("subsurface_color"), [
				1,
				1,
				1
			]), i = (await t("subsurface_radius"))?.value;
			r.subsurface = s, r.subsurfaceColor = Array.isArray(e) ? new M().setRGB(e[0], e[1], e[2]) : r.color.clone(), r.subsurfaceRadius = Array.isArray(i) ? [...i] : [
				1,
				1,
				1
			], r.subsurfaceRadiusScale = await n("subsurface_scale", 1), r.subsurfaceAnisotropy = await n("subsurface_anisotropy", 0);
		}
		let c = await n("sheen", 0);
		if (c > 0) {
			let e = (await t("sheen_color"))?.value ?? [
				1,
				1,
				1
			];
			r.sheen = Math.min(1, c), r.sheenColor.setRGB(e[0], e[1], e[2]), r.sheenRoughness = await n("sheen_roughness", .3);
		}
		r.clearcoat = await n("coat", 0), r.clearcoatRoughness = await n("coat_roughness", .1);
		let l = await n("thin_film_thickness", 0);
		l > 0 && (r.iridescence = 1, r.iridescenceIOR = await n("thin_film_IOR", 1.5), r.iridescenceThicknessMinimum = r.iridescenceThicknessMaximum = l);
		let u = await n("emission", 0);
		return u > 0 && (r.emissive.setRGB(1, 1, 1), await this.applyColor(r, "emissive", await t("emission_color"), i, "emissiveMap"), r.emissiveIntensity = u), this.mtlxOpacity(r, await t("opacity")), await this.mtlxNormal(r, await t("normal"), i), await this.mtlxCoatNormal(r, await t("coat_normal"), i), i;
	}
	async gltfPbrSurface(e) {
		let t = (t) => this.term(e, t), n = async (e, n) => {
			let r = (await t(e))?.value;
			return X(r) ? r : n;
		}, r = new I({ side: N }), i = this.mtlxSurfaceOf(r);
		await this.applyColor(r, "color", await t("base_color"), i, "map"), r.metalness = 1, await this.applyScalar(r, "metalness", await t("metallic"), i, "metalnessMap", "b"), r.roughness = 1, await this.applyScalar(r, "roughness", await t("roughness"), i, "roughnessMap", "g"), r.ior = await n("ior", 1.5), r.specularIntensity = await n("specular", 1);
		let a = (await t("specular_color"))?.value;
		Array.isArray(a) && r.specularColor.setRGB(a[0], a[1], a[2]), r.transmission = await n("transmission", 0), r.thickness = await n("thickness", 0);
		let o = (await t("attenuation_color"))?.value;
		Array.isArray(o) && r.attenuationColor.setRGB(o[0], o[1], o[2]);
		let s = await n("attenuation_distance", 0);
		s > 0 && (r.attenuationDistance = s), r.dispersion = await n("dispersion", 0), r.clearcoat = await n("clearcoat", 0), r.clearcoatRoughness = await n("clearcoat_roughness", 0);
		let c = (await t("sheen_color"))?.value;
		Array.isArray(c) && ed(c) > 0 && (r.sheen = 1, r.sheenColor.setRGB(c[0], c[1], c[2]), r.sheenRoughness = await n("sheen_roughness", 0));
		let l = await n("iridescence", 0);
		if (l > 0) {
			let e = await n("iridescence_thickness", 100);
			r.iridescence = l, r.iridescenceIOR = await n("iridescence_ior", 1.3), r.iridescenceThicknessMinimum = r.iridescenceThicknessMaximum = e;
		}
		await this.applyColor(r, "emissive", await t("emissive"), i, "emissiveMap"), r.emissiveIntensity = await n("emissive_strength", 1);
		let u = await n("alpha_mode", 0);
		return u > 0 && (this.mtlxOpacity(r, await t("alpha")), u === 1 && (r.alphaTest = await n("alpha_cutoff", .5))), await this.mtlxNormal(r, await t("normal"), i), await this.mtlxCoatNormal(r, await t("clearcoat_normal"), i), i;
	}
	async bsdfSurface(e) {
		let t = this.bakes && await this.stage.connectionSource(e, "inputs:bsdf");
		if (t && Ju(t.prim.value("info:id") ?? "ND_") === "mix_bsdf") {
			let n = await this.term(t.prim, "mix"), r = n?.texture && await this.image(n.texture, !1);
			if (r) {
				let [i, a] = await Promise.all([this.lobeSurface(e, t.prim, "inputs:fg"), this.lobeSurface(e, t.prim, "inputs:bg")]), o = await this.bakes.bakeMaterialMix(a.material, i.material, this.transformTexture(r, n.transform), "MaterialX BSDF mix");
				if (o) return {
					...o.mean < .5 ? a : i,
					material: ra(new I({ side: N }), a.material, i.material, o.mean, o)
				};
			}
		}
		return this.lobeSurface(e, e, "inputs:bsdf");
	}
	async lobeSurface(e, t, n) {
		let r = [], i = [];
		await this.mtlxLobes(t, n, 1, r, 0), await this.mtlxEmission(e, "inputs:edf", 1, i, 0);
		let a = new I({ side: N }), o = this.mtlxSurfaceOf(a), s = (e) => r.filter((t) => e.includes(t.kind)).reduce((e, t) => e + t.w, 0), c = s([
			"diffuse",
			"conductor",
			"transmission"
		]);
		if (c > 0) {
			let e = r.filter((e) => [
				"diffuse",
				"conductor",
				"transmission"
			].includes(e.kind) && e.w > 0), t = e.filter((e) => e.color?.texture).sort((e, t) => t.w - e.w)[0], n = [
				0,
				0,
				0
			];
			for (let t of e) {
				let e = Z(t.color?.value) ? t.color.value : t.color?.texture ? t.color.texture.scale ?? [
					1,
					1,
					1
				] : [
					.8,
					.8,
					.8
				];
				for (let r = 0; r < 3; r++) n[r] += (X(e) ? e : e[r]) * t.w / c;
			}
			t && t.w / c >= .5 ? (await this.applyColor(a, "color", t.color, o, "map"), e.some((e) => e !== t && e.w > 0) && this.warnOnce("mtlx:lobecolor", "MaterialX lobes of different colours over a texture are read as the texture")) : a.color.setRGB(n[0], n[1], n[2]), a.metalness = s(["conductor"]) / c, a.transmission = s(["transmission"]) / c;
			let i = r.filter((e) => e.kind === "diffuse" && e.w > 0), l = s(["diffuse"]);
			l > 0 && (a.diffuseRoughness = i.reduce((e, t) => e + t.roughness * t.w, 0) / l);
		} else a.color.setRGB(0, 0, 0);
		let l = r.filter((e) => [
			"conductor",
			"transmission",
			"reflection"
		].includes(e.kind) && e.w > 0), u = l.reduce((e, t) => e + t.w, 0);
		a.roughness = u > 0 ? l.reduce((e, t) => e + t.roughness * t.w, 0) / u : 1;
		let d = r.filter((e) => ["transmission", "reflection"].includes(e.kind) && e.w > 0);
		a.ior = d.length ? d.reduce((e, t) => e + t.ior * t.w, 0) / d.reduce((e, t) => e + t.w, 0) : 1.5;
		let f = r.filter((e) => e.kind === "reflection" && e.w > 0);
		if (f.length) {
			let e = f.find((e) => Z(e.tint))?.tint;
			Array.isArray(e) && a.specularColor.setRGB(e[0], e[1], e[2]), a.specularIntensity = Math.min(1, s(["reflection"]));
		} else a.transmission === 0 && (a.specularIntensity = 0);
		let p = r.find((e) => e.kind === "sheen");
		p && (a.sheen = Math.min(1, s(["sheen"])), Array.isArray(p.color) && a.sheenColor.setRGB(p.color[0], p.color[1], p.color[2]), a.sheenRoughness = p.roughness);
		let m = r.find((e) => e.kind === "subsurface");
		m && c + m.w > 0 && (a.subsurface = Math.min(1, s(["subsurface"]) / (c + s(["subsurface"]))), a.subsurfaceColor = Array.isArray(m.color) ? new M().setRGB(m.color[0], m.color[1], m.color[2]) : a.color.clone(), a.subsurfaceRadius = Array.isArray(m.radius) ? [...m.radius] : [
			1,
			1,
			1
		], a.subsurfaceAnisotropy = m.anisotropy);
		let h = r.find((e) => e.kind === "translucent");
		if (h) {
			let e = s(["translucent"]) / (s(["diffuse"]) + s(["translucent"]));
			a.diffuseTransmission = Math.min(1, e), a.diffuseTransmissionColor = Array.isArray(h.color) ? new M().setRGB(h.color[0], h.color[1], h.color[2]) : new M(1, 1, 1);
		}
		if (i.length) {
			let e = i.find((e) => e.color?.texture);
			if (e) a.emissive.setRGB(1, 1, 1), await this.applyColor(a, "emissive", e.color, o, "emissiveMap"), a.emissiveIntensity = e.w;
			else {
				let e = [
					0,
					0,
					0
				];
				for (let t of i) {
					let n = Z(t.color?.value) ? t.color.value : [
						1,
						1,
						1
					];
					for (let r = 0; r < 3; r++) e[r] += (X(n) ? n : n[r]) * t.w;
				}
				let t = Math.max(...e);
				t > 0 && (a.emissive.setRGB(e[0] / t, e[1] / t, e[2] / t), a.emissiveIntensity = t);
			}
		}
		return await this.mtlxNormal(a, r.find((e) => e.normal?.texture)?.normal, o), this.mtlxOpacity(a, await this.term(e, "opacity")), o;
	}
	async mtlxLobes(e, t, n, r, i) {
		let a = i < 32 ? await this.stage.connectionSource(e, t) : null, o = a?.prim.value("info:id");
		if (!o || n <= 0) return;
		let s = a.prim, c = (e) => this.term(s, e, i + 1), l = async (e, t) => {
			let n = (await c(e))?.value;
			return X(n) ? n : Array.isArray(n) ? ed(n) : t;
		}, u = n * await l("weight", 1), d = async () => Math.sqrt(Math.min(1, Math.max(0, await l("roughness", .05))));
		switch (Ju(o)) {
			case "oren_nayar_diffuse_bsdf":
				r.push({
					kind: "diffuse",
					w: u,
					color: await c("color"),
					normal: await c("normal"),
					roughness: this.mtlxDiffuseRoughness(await c("roughness"))
				});
				return;
			case "burley_diffuse_bsdf":
				r.push({
					kind: "diffuse",
					w: u,
					color: await c("color"),
					normal: await c("normal"),
					roughness: 0
				});
				return;
			case "conductor_bsdf": {
				let e = await c("ior"), t = e?.artistic?.reflectivity ?? null;
				t ||= { value: $u(Z(e?.value) ? e.value : [
					.18,
					.42,
					1.37
				], (await c("extinction"))?.value ?? [
					3.42,
					2.35,
					1.77
				], (e, t) => ((e - 1) ** 2 + t * t) / ((e + 1) ** 2 + t * t)) }, r.push({
					kind: "conductor",
					w: u,
					color: t,
					roughness: await d(),
					normal: await c("normal")
				});
				return;
			}
			case "dielectric_bsdf":
			case "generalized_schlick_bsdf": {
				let e = (await c("scatter_mode"))?.value ?? "R", t = await d(), n = await c("normal");
				if (Ju(o) === "generalized_schlick_bsdf") {
					let i = (await c("color0"))?.value ?? [
						1,
						1,
						1
					];
					ed(i) > .2 && e === "R" ? r.push({
						kind: "conductor",
						w: u,
						color: { value: i },
						roughness: t,
						normal: n
					}) : r.push({
						kind: e === "R" ? "reflection" : "transmission",
						w: u,
						tint: [
							1,
							1,
							1
						],
						color: { value: [
							1,
							1,
							1
						] },
						ior: 1.5,
						roughness: t,
						normal: n
					});
					return;
				}
				let i = (await c("tint"))?.value ?? [
					1,
					1,
					1
				], a = await l("ior", 1.5);
				r.push({
					kind: e === "R" ? "reflection" : "transmission",
					w: u,
					tint: i,
					color: { value: i },
					ior: a,
					roughness: t,
					normal: n
				});
				return;
			}
			case "sheen_bsdf":
				r.push({
					kind: "sheen",
					w: u,
					color: (await c("color"))?.value ?? [
						1,
						1,
						1
					],
					roughness: await l("roughness", .3)
				});
				return;
			case "subsurface_bsdf":
				r.push({
					kind: "subsurface",
					w: u,
					color: (await c("color"))?.value,
					radius: (await c("radius"))?.value,
					anisotropy: await l("anisotropy", 0)
				});
				return;
			case "translucent_bsdf":
				r.push({
					kind: "translucent",
					w: u,
					color: (await c("color"))?.value
				});
				return;
			case "mix_bsdf": {
				let e = (await c("mix"))?.value;
				X(e) || this.warnOnce("mtlx:mixbsdf", "MaterialX BSDF mixes driven by a texture are read as an even split");
				let t = X(e) ? Math.min(1, Math.max(0, e)) : .5;
				await this.mtlxLobes(s, "inputs:fg", n * t, r, i + 1), await this.mtlxLobes(s, "inputs:bg", n * (1 - t), r, i + 1);
				return;
			}
			case "add_bsdf":
				await this.mtlxLobes(s, "inputs:in1", n, r, i + 1), await this.mtlxLobes(s, "inputs:in2", n, r, i + 1);
				return;
			case "layer":
			case "layer_bsdf":
				await this.mtlxLobes(s, "inputs:top", n, r, i + 1), await this.mtlxLobes(s, "inputs:base", n, r, i + 1);
				return;
			case "multiply_bsdfC":
			case "multiply_bsdfF": {
				let e = (await c("in2"))?.value, t = r.length;
				if (await this.mtlxLobes(s, "inputs:in1", n * (X(e) ? e : 1), r, i + 1), Array.isArray(e)) for (let n of r.slice(t)) Z(n.color?.value) && (n.color = { value: $u(n.color.value, e, (e, t) => e * t) });
				return;
			}
			case "thin_film_bsdf": return;
		}
		this.warnOnce(`mtlx:${Ju(o)}`, `MaterialX node "${Ju(o)}" is not read — its lobe left out`);
	}
	async mtlxEmission(e, t, n, r, i) {
		let a = i < 32 ? await this.stage.connectionSource(e, t) : null, o = a?.prim.value("info:id");
		if (!o || n <= 0) return;
		let s = a.prim, c = (e) => this.term(s, e, i + 1);
		switch (Ju(o)) {
			case "uniform_edf":
			case "conical_edf":
			case "measured_edf":
				r.push({
					w: n,
					color: await c("color")
				});
				return;
			case "add_edf":
				await this.mtlxEmission(s, "inputs:in1", n, r, i + 1), await this.mtlxEmission(s, "inputs:in2", n, r, i + 1);
				return;
			case "mix_edf": {
				let e = (await c("mix"))?.value, t = X(e) ? e : .5;
				await this.mtlxEmission(s, "inputs:fg", n * t, r, i + 1), await this.mtlxEmission(s, "inputs:bg", n * (1 - t), r, i + 1);
				return;
			}
			case "multiply_edfC":
			case "multiply_edfF": {
				let e = (await c("in2"))?.value;
				await this.mtlxEmission(s, "inputs:in1", n * (Z(e) ? ed(e) : 1), r, i + 1);
				return;
			}
		}
		this.warnOnce(`mtlx:${Ju(o)}`, `MaterialX node "${Ju(o)}" is not read — its emission left out`);
	}
	camera(e, t) {
		let n = [e.value("horizontalAperture"), e.value("verticalAperture")], [r, i] = [n[0] ?? 20.955, n[1] ?? 15.2908], a = e.value("focalLength") ?? 50, o = e.value("clippingRange"), [s, c] = o ?? [1, 1e6], l = e.value("projection") === "orthographic" ? new ze() : new Be();
		Object.assign(l, {
			near: s,
			far: c
		}), cd(l, r, i, a), l.name = e.name, n.some((e) => e !== void 0) && (l.userData.aspect = r / i), o && s > 0 && (l.userData.clipStart = s);
		let u = new L();
		t.decompose(l.position, l.quaternion, u), l.updateMatrixWorld(!0), this.cameras.push(l), this._cameraPrims.set(e.path, {
			camera: l,
			h: r,
			v: i,
			focal: a,
			fStop: e.value("fStop") ?? 0,
			focusDistance: e.value("focusDistance") ?? 0
		});
	}
	renderRequest() {
		let e = this.renderSettings.find((e) => e.path === this.stage.renderSettingsPath) ?? (this.renderSettings.length === 1 ? this.renderSettings[0] : null);
		if (!e) return null;
		let [t, n] = e.resolution, r = t * e.pixelAspectRatio / n, i = this._cameraPrims.get(e.camera);
		if (i) {
			let { camera: t, h: n, v: a, focal: o } = i;
			if (e.policy === "adjustPixelAspectRatio") r = n / a;
			else {
				let i = r > n / a, s = {
					cropAperture: !i,
					adjustApertureWidth: !0,
					adjustApertureHeight: !1
				}[e.policy] ?? i;
				cd(t, s ? a * r : n, s ? a : n / r, o);
			}
			t.userData.aspect = r, this.cameras.splice(this.cameras.indexOf(t), 1), this.cameras.unshift(t);
		}
		return {
			width: t,
			height: n,
			aspect: r
		};
	}
	light(e, t, n) {
		let r = (t, n) => e.value(`inputs:${t}`) ?? e.value(t) ?? n, i = r("color", [
			1,
			1,
			1
		]), a = r("intensity", t === "DistantLight" ? 5e4 : 1) * 2 ** r("exposure", 0), o = r("enableColorTemperature", !1) ? Math.min(Math.max(r("colorTemperature", 6500), 1e3), 1e4) : null;
		if (e.propertyNames().some((e) => e.startsWith("collection:lightLink") || e.startsWith("collection:shadowLink")) && !t.startsWith("DomeLight") && this.warnOnce("linking", "USD light linking is not supported — every light lights everything"), t === "DomeLight" || t === "DomeLight_1") {
			let r = t === "DomeLight_1" ? e.value("poleAxis") ?? "scene" : "Y";
			(r === "scene" ? this.stage.upAxis : r) === "Z" && (n = n.clone().multiply(new F().makeRotationX(Math.PI / 2))), o !== null && this.warnOnce("temperature", "USD dome light colour temperature is not applied");
			let s = e.assetPath("inputs:texture:file") ?? e.assetPath("texture:file"), c = e.targets("collection:lightLink:excludes"), l = this.stage.pseudoRoot.childNames().map((e) => `/${e}`);
			this.domes.push({
				name: e.name,
				file: s?.path ?? null,
				asset: s?.asset ?? null,
				intensity: a,
				matrix: n.clone(),
				color: i,
				lightsScene: !c.some((e) => l.includes(e))
			});
			return;
		}
		let s = !!r("normalize", !1), c;
		if (t === "RectLight" || t === "DiskLight") {
			let e = t === "DiskLight", n = r("radius", .5);
			c = new Ke(new M(), a, e ? n * 2 : r("width", 1), e ? n * 2 : r("height", 1)), c.userData.normalize = s, e && (c.userData.shape = "disk"), s && (c.intensity = Math.PI * a, c.userData.__radianceConverted = !0);
		} else if (t === "SphereLight" || t === "CylinderLight") {
			let e = r("radius", .5), n = r("shaping:cone:angle", 180), i = t === "SphereLight" ? 4 * Math.PI * e * e : 2 * Math.PI * e * r("length", 1), o = Math.PI * a * (s ? 1 : i);
			n < 90 ? (c = new Xe(new M(), o), c.angle = n * Y, c.penumbra = Math.min(1, Math.max(0, r("shaping:cone:softness", 0)))) : c = new He(new M(), o), c.decay = 2, c.distance = 0, !r("treatAsPoint", !1) && e > 0 && (c.userData.radius = e), c.userData.__candelaConverted = !0, t === "CylinderLight" && this.warnOnce("cylinder", "USD cylinder lights are placed as point lights");
		} else {
			let e = Math.max(r("angle", .53), 0) * Y, t = Math.min(e / 2, Math.PI), n = Math.sin(t) ** 2, i = t === 0 ? 1 : t <= Math.PI / 2 ? Math.PI * n : Math.PI * (2 - n);
			c = new Se(new M(), a * (s ? 1 : i)), c.userData.angle = e, c.userData.__luxConverted = !0;
		}
		let l = Math.max(i[0], i[1], i[2]);
		l > 0 && a > 0 && (c.color.setRGB(i[0] / l, i[1] / l, i[2] / l), c.intensity *= l, c.name = e.name, o !== null && Object.assign(c.userData, {
			useTemperature: !0,
			temperature: o
		}), n.decompose(c.position, c.quaternion, c.scale), c.target && (c.target.position.set(0, 0, -1), c.add(c.target)), this.lights.push(c));
	}
	pickDome() {
		let e = this.domes.find((e) => e.lightsScene && e.file) ?? null;
		if (this.domes.length > 1 && this.warnOnce("domes", `${this.domes.length} USD dome lights; "${e?.name ?? this.domes[0].name}" lights the scene`), !e) {
			let e = this.domes.find((e) => e.asset);
			return e && this.warnOnce("domefile", `USD dome light texture "${e.asset}" not found`), null;
		}
		new L(0, 1, 0).transformDirection(e.matrix).y < .999 && this.warnOnce("domepole", "USD dome light is tilted; only its turn about the up axis is applied");
		let t = new L(0, 0, 1).transformDirection(e.matrix), n = Math.atan2(t.x, t.z) / Y;
		return {
			file: e.file,
			intensity: e.intensity * Math.max(...e.color),
			rotation: 90 - n
		};
	}
}, Dd = /\.(usd|usda|usdc)$/i, Od = /\.mtlx$/i, kd = "__materialx_preview__.usda", Ad = 1.25;
async function jd(e, t, n = () => {}) {
	let r = e.filter((e) => Od.test(e) && !e.split("/").pop().startsWith("._")), i = [];
	for (let [e, a] of r.entries()) {
		let r = await t(a);
		if (r) try {
			for (let t of bu(new TextDecoder().decode(r))) i.push({
				name: t,
				scope: `D${e}`,
				doc: a
			});
		} catch (e) {
			n(`MaterialX document "${a}" could not be read: ${e.message}`);
		}
	}
	if (i.length === 0) return null;
	let a = Math.ceil(Math.sqrt(i.length)), o = Math.ceil(i.length / a), s = /* @__PURE__ */ new Set(), c = i.map(({ name: e, scope: t }, n) => {
		let r = e;
		for (let t = 1; s.has(r); t++) r = `${e}_${t}`;
		s.add(r);
		let i = (n % a - (a - 1) / 2) * Ad, c = (Math.floor(n / a) - (o - 1) / 2) * Ad;
		return `        def Sphere "${r}" (
            prepend apiSchemas = ["MaterialBindingAPI"]
        )
        {
            double radius = 0.5
            double3 xformOp:translate = (${i}, 0.5, ${c})
            float xformOp:rotateX = -90
            uniform token[] xformOpOrder = ["xformOp:translate", "xformOp:rotateX"]
            rel material:binding = </MaterialX/Documents/${t}/${e}>
        }`;
	});
	return {
		path: kd,
		text: `#usda 1.0
(
    defaultPrim = "MaterialX"
    metersPerUnit = 1
    upAxis = "Y"
)

def Xform "MaterialX"
{
    def "Documents"
    {
${[...new Map(i.map((e) => [e.scope, e.doc]))].map(([e, t]) => `        def "${e}" (
            prepend references = ${t.includes("@") ? `@@@${t}@@@` : `@${t}@`}</MaterialX/Materials>
        )
        {
        }`).join("\n")}
    }
    def Xform "Spheres"
    {
${c.join("\n")}
    }
}
`,
		documents: [...new Set(i.map((e) => e.doc))],
		materials: i.length
	};
}
function Md(e) {
	let t = e.filter((e) => Dd.test(e) && !e.split("/").pop().startsWith("._"));
	if (t.length === 0) return [];
	let n = (e) => e.split("/").length, r = Math.min(...t.map(n));
	return t.filter((e) => n(e) === r).sort((e, t) => {
		let n = e.split("/").pop(), r = t.split("/").pop();
		return n.length - r.length || (n < r ? -1 : +(n > r));
	});
}
async function Nd(e, t) {
	let n = /* @__PURE__ */ new Map(), r = e.pseudoRoot, i = e.root.id.includes("/") ? e.root.id.slice(0, e.root.id.lastIndexOf("/")) : "";
	for (let t of r.childNames()) for (let [, a, o] of (await e.child(r, t))?.sites ?? []) for (let [t, r] of a.children ?? []) for (let a of ["references", "payload"]) {
		let s = r.arcs?.[a];
		for (let r of [
			...s?.explicit ?? [],
			...s?.prepend ?? [],
			...s?.append ?? [],
			...s?.add ?? []
		]) {
			let a = e.files.resolve(r.asset, o.path);
			if (!a?.includes("/")) continue;
			let s = a.slice(0, a.lastIndexOf("/"));
			s !== i && s.startsWith(i) && (n.has(s) || n.set(s, {
				name: t,
				prefix: s,
				files: 0,
				bytes: 0,
				scenes: 1
			}));
		}
	}
	let a = /* @__PURE__ */ new Map();
	for (let e of n.values()) {
		let t = e.prefix.slice(0, e.prefix.lastIndexOf("/"));
		a.has(t) || a.set(t, []), a.get(t).push(e);
	}
	let o = [...a.values()].sort((e, t) => t.length - e.length)[0] ?? [];
	for (let e of o) for (let n of t) n.path.startsWith(`${e.prefix}/`) && Dd.test(n.path) && (e.files++, e.bytes += n.size);
	return o.sort((e, t) => e.bytes - t.bytes);
}
async function Pd(e) {
	let t = [], n = (e) => t.push(e), r = new gc({
		maxTriangles: e.maxTriangles,
		maxPlacements: e.maxPlacements,
		mergeShapesAbove: e.mergeShapesAbove,
		curveSteps: e.curveSteps,
		curveSides: e.curveSides,
		curveTolerance: e.curveTolerance,
		pause: e.pauseBuild,
		ptexMemory: e.ptexMemory,
		ptexPageSize: e.ptexPageSize,
		resolvePtex: e.resolvePtex,
		missingUV: "zero"
	}), i = performance.now(), a = new zu(e.files, { warn: n });
	await a.open(e.entryPath);
	let o = performance.now() - i, s = new Ed(a, {
		maxTriangles: r.maxTriangles,
		maxPlacements: r.maxPlacements,
		curveSteps: r.curveSteps,
		resolveImage: e.resolveImage,
		warn: n,
		pause: e.pauseRead,
		bakes: r
	}), c, l, u, d;
	try {
		c = await s.read(), a.omittedArcs > 0 && n(`${a.omittedArcs} reference(s) into the parts left out of this load skipped`), u = performance.now() - i, d = performance.now(), l = await r.build(c.ir);
	} finally {
		r.closePools(), r.releaseImages();
	}
	for (let e of [...c.cameras, ...c.lights]) l.group.add(e);
	let f = null;
	if (c.dome) {
		let t = await e.resolveEnvironment(c.dome.file);
		t ? f = {
			texture: t,
			intensity: c.dome.intensity,
			rotation: c.dome.rotation
		} : n(`USD dome light texture "${c.dome.file}" could not be read`);
	}
	return {
		...l,
		environment: f,
		cameras: c.cameras,
		lights: c.lights,
		render: c.render,
		cost: c.cost,
		fitNote: s.fitNote,
		warnings: [...t, ...l.warnings],
		parseMs: u,
		readTimings: {
			openMs: o,
			...s.timings
		},
		buildMs: performance.now() - d
	};
}
// src/addons/archives/ArchiveImporter.js
var Fd = /* @__PURE__ */ e({ ArchiveImporter: () => sf }), $ = ue("archive"), Id = 3e4, Ld = [
	"scene.gltf",
	"scene.glb",
	"model.gltf",
	"model.glb",
	"main.gltf",
	"main.glb",
	"asset.gltf",
	"asset.glb"
], Rd = (e) => e instanceof Blob ? e : new Blob([e], { type: "application/octet-stream" }), zd = (e) => e instanceof Uint8Array && e.byteLength !== e.buffer.byteLength ? e.slice() : e, Bd = class {
	constructor(e, t) {
		this.size = e, this.read = t;
	}
}, Vd = async (e) => e instanceof Blob ? new Uint8Array(await e.arrayBuffer()) : e instanceof Bd ? e.read() : e, Hd = async (e) => e instanceof Blob ? e.text() : at(e), Ud = (e, t) => {
	let n = [];
	for (let r of `${e}/${t}`.split("/")) r === ".." ? n.pop() : r && r !== "." && n.push(r);
	return n.join("/");
}, Wd = (e) => {
	let t = e.split(".").pop().toLowerCase();
	return [
		"exr",
		"hdr",
		"pfm",
		"tga"
	].includes(t) ? t : "drawable";
}, Gd = (e) => (e.colorSpace = Je, e.wrapS = e.wrapT = qe, e.needsUpdate = !0, e), Kd = async (e) => {
	let t = await Vd(e);
	return t.byteOffset === 0 && t.byteLength === t.buffer.byteLength ? t.buffer : t.slice().buffer;
}, qd = 4e9, Jd = 1e9, Yd = (e) => e.slice(0, e.lastIndexOf("/") + 1), Xd = (e) => e.slice(e.lastIndexOf("/") + 1).replace(/\.[^.]+$/, ""), Zd = /_LOD(\d+)$/i, Qd = /\.(png|jpe?g|webp|tga|bmp|gif|exr)$/i, $d = [
	"map",
	"normalMap",
	"roughnessMap",
	"metalnessMap",
	"emissiveMap",
	"bumpMap",
	"alphaMap"
], ef = [
	["map", /^(base_?colou?r|albedo|diffuse|diff|colou?r)$/i],
	["normalMap", /^(normal|normal_?gl|nor_?gl)$/i],
	["normalDX", /^(normal_?dx|nor_?dx)$/i],
	["roughnessMap", /^(roughness|rough)$/i],
	["metalnessMap", /^(metal|metallic|metalness)$/i],
	["opacity", /^(opacity|alpha)$/i],
	["translucency", /^translucency$/i]
];
function tf(e) {
	let t = Xd(e).split(/[_\-. ]+/).filter((e) => e && !/^(\d+k|lod\d+|jpe?g|png)$/i.test(e));
	if (t.some((e) => /^billboard$/i.test(e))) return null;
	for (let e of [2, 1]) {
		if (t.length < e) continue;
		let n = ef.find(([, n]) => n.test(t.slice(-e).join("_")));
		if (n) return {
			role: n[0],
			prefix: t.slice(0, -e).join("_").toLowerCase()
		};
	}
	return null;
}
function nf(e, t) {
	let n = Yd(e), r = Xd(e).replace(Zd, "").toLowerCase(), i = (e) => {
		let t = 0;
		for (; t < e.length && e[t] === r[t];) t++;
		return t;
	}, a = {};
	for (let e of t) {
		if (Yd(e) !== n || !Qd.test(e)) continue;
		let t = tf(e);
		if (!t) continue;
		let r = i(t.prefix) * 1e6 + Number(/(?:^|[_-])(\d+)k(?=[_.-]|$)/i.exec(Xd(e))?.[1] ?? 0);
		(!a[t.role] || r > a[t.role].score) && (a[t.role] = {
			file: e,
			score: r
		});
	}
	let o = Object.keys(a);
	return o.length ? Object.fromEntries(o.map((e) => [e, a[e].file])) : null;
}
function rf(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) {
		if (Dd.test(n)) continue;
		let e = Xd(n).replace(Zd, "").toLowerCase();
		t.has(e) || t.set(e, []), t.get(e).push(n);
	}
	let n = [], r = (e) => Number(Zd.exec(Xd(e))?.[1] ?? 0);
	for (let e of t.values()) {
		let t = (e.find((e) => /\.(gltf|glb)$/i.test(e)) ?? e[0]).split(".").pop().toLowerCase(), i = /* @__PURE__ */ new Map();
		for (let n of e) {
			if (n.split(".").pop().toLowerCase() !== t) continue;
			let e = i.get(Yd(n));
			(!e || r(n) < r(e)) && i.set(Yd(n), n);
		}
		n.push(...i.values());
	}
	let i = (e) => e.split("/").length, a = Math.min(...n.map(i)), o = n.filter((e) => i(e) === a);
	return new Set(o.map(Yd)).size > 1 ? o : null;
}
function af(e) {
	let t = e.map((e) => {
		e.updateMatrixWorld(!0);
		let t = new me().setFromObject(e);
		return {
			model: e,
			box: t,
			width: t.max.x - t.min.x,
			depth: t.max.z - t.min.z
		};
	}).filter((e) => !e.box.isEmpty());
	if (t.length === 0) return e;
	t.sort((e, t) => Math.max(t.width, t.depth) - Math.max(e.width, e.depth));
	let n = t.map((e) => Math.max(e.width, e.depth)).sort((e, t) => e - t), r = .25 * n[n.length >> 1], i = Math.sqrt(t.reduce((e, t) => e + (t.width + r) * (t.depth + r), 0)), a = 0, o = 0, s = 0;
	for (let e of t) a > 0 && a + e.width > i && (a = 0, o += s + r, s = 0), e.model.position.x += a - e.box.min.x, e.model.position.y -= e.box.min.y, e.model.position.z += o - e.box.min.z, a += e.width + r, s = Math.max(s, e.depth);
	return e;
}
var of = (e) => (Array.isArray(e) ? e : [e]).find(Vt) ?? null, sf = class {
	static FORMATS = _;
	constructor(e) {
		this.loader = e, this._store = null, this.lastPBRTStats = null, this.lastUSDStats = null;
	}
	release() {
		this._store?.decide(!1), this._store = null;
	}
	async _readHead(e, t = 512) {
		return e instanceof Uint8Array ? e.subarray(0, t) : typeof e.slice == "function" && typeof e.arrayBuffer == "function" ? new Uint8Array(await e.slice(0, t).arrayBuffer()) : new Uint8Array((await this.loader.readFileAsArrayBuffer(e)).slice(0, t));
	}
	async inspectArchive(e) {
		let n = pt(await this._readHead(e)), r = (e) => x({
			isLoading: !0,
			status: `Scanning archive… ${(e.bytes / 1e9).toFixed(1)} GB`,
			progress: 4
		}), i;
		if (n === "gzip") {
			let t = await this._unpackGzip(e, e.name);
			t ? (i = t.index.listing, t.release()) : {listing: i} = await Ft(e, {
				filter: () => !1,
				onProgress: r
			});
		} else i = n === "tar" ? (await Jt(e, this.loader.storage))?.listing ?? await Lt(e, { onProgress: r }) : (await t(e)).map((e) => ({
			path: e.name,
			size: e.size
		}));
		let { root: a, elements: o } = Ut(i);
		return {
			kind: n ?? "zip",
			root: a,
			elements: o,
			entryCount: i.length,
			totalBytes: i.reduce((e, t) => e + t.size, 0)
		};
	}
	async _unpackGzip(e, t, n = null) {
		let r = (Array.isArray(n) ? n : [n]).filter(Boolean);
		try {
			return await qt(e, {
				storage: this.loader.storage,
				label: t,
				...r.length ? {
					filter: Ht(r),
					part: [...r].sort().join(",")
				} : {},
				onProgress: (e) => x({
					isLoading: !0,
					status: `Unpacking archive… ${(e / 1e9).toFixed(1)} GB`,
					progress: 4
				})
			});
		} catch (e) {
			return $.warn(`Unpacking "${t}" to storage failed, reading it in memory: ${e.message}`), null;
		}
	}
	async loadArchiveFromFile(e, t, { pbrtEntry: n = null, element: r = null, byteBudget: o, promptBytes: s, transient: c = !1, ...l } = {}) {
		n ??= of(r);
		try {
			let u = pt(await this._readHead(e)), d = this.loader.storage ? i(await a(e)) : null, f = {
				element: r,
				promptBytes: s,
				pbrtEntry: n,
				pbrt: l,
				archiveId: d,
				transient: c
			};
			if (u === "tar") return await this._loadSeekable(e, t, f);
			if (u === "gzip") {
				let i = await this._unpackGzip(e, t, r);
				if (i) try {
					return await this._loadSeekable(i.file, t, {
						...f,
						index: i.index,
						transient: !0
					});
				} finally {
					i.release();
				}
				let a = await this._readStreamedArchive(e, t, u, r, o);
				if (Yc(a)) return await this.loadPBRTFromZip(a, t, n, l);
				let s = await this._loadNonPBRTArchive(a, t);
				return this.loader._sourceKey = this.loader._keyed("archive", d), s;
			}
			return await this._loadSeekable(e, t, {
				...f,
				zip: !0
			});
		} catch (e) {
			throw e?.code !== "ARCHIVE_NEEDS_ELEMENT" && $.error("Error loading archive:", e), e;
		}
	}
	async loadFolder(e, { pbrtEntry: t = null, element: n = null, promptBytes: r, ...a } = {}) {
		t ??= of(n);
		let o = (Array.isArray(n) ? n : [n]).filter(Boolean), c = Bt(e, { filter: o.length ? Ht(o) : null }), l = c.listing.reduce((e, t) => e + t.size, 0);
		o.length === 0 && this._requireElementChoice(e.name, c.listing, l, r), $.info(`Folder "${e.name}": ${c.listing.length} files, ${(l / 1e9).toFixed(1)} GB` + (o.length ? `, ${o.length} part${o.length > 1 ? "s" : ""} selected.` : "."));
		let u = this.loader.storage ? i(await s(e)) : null;
		return await this._loadSource(c, e.name, {
			element: n,
			pbrtEntry: t,
			pbrt: a,
			archiveId: u,
			promptBytes: r,
			kind: "folder"
		});
	}
	async _loadNonPBRTArchive(e, t) {
		return await this.processObjMtlPairsInZip(e, t) || await this.findAndLoadModelFromZip(e, t);
	}
	async _loadSeekable(e, t, { element: n, promptBytes: r, pbrtEntry: i, pbrt: a, index: o = null, zip: s = !1, archiveId: c = null, transient: l = !1 }) {
		let u = await this._openSeekableArchive(e, t, n, r, {
			index: o,
			zip: s
		});
		return u.transient = l, await this._loadSource(u, t, {
			element: n,
			pbrtEntry: i,
			pbrt: a,
			archiveId: c,
			promptBytes: r
		});
	}
	async _loadSource(e, t, { element: n, pbrtEntry: r, pbrt: i, archiveId: a, promptBytes: o, kind: s = "archive" }) {
		if (e.archiveId = a, e.elements = (Array.isArray(n) ? n : [n]).filter(Boolean), e.listing.some((e) => e.path.toLowerCase().endsWith(".pbrt"))) return await this.loadPBRTFromZip({}, t, r, i, e);
		let c = await this._loadSequence(e.listing.map((e) => e.path), (t) => e.read(t), t);
		if (c) return this.loader._sourceKey = this.loader._keyed(s, a), c;
		let l = e.listing.filter((e) => e.offset !== void 0), u = this._mainModelPath(l.map((e) => e.path))?.usd, d = Object.create(null);
		for (let t of l) d[t.path] = e.entries[t.path] ?? (u && t.packed ? new Bd(t.size, () => e.read(t.path)) : await e.slice(t.path));
		let f = u ? await this.loadUSDScene(d, t, {
			...i,
			element: n,
			promptBytes: o,
			listing: e.listing,
			transient: e.transient,
			source: e
		}) : await this._loadNonPBRTArchive(d, t);
		return this.loader._sourceKey = this.loader._keyed(s, a), f;
	}
	async _loadStoredGraph(e, t, { imageFromBytes: n, envFromBytes: r }) {
		let i = this.loader.storage?.area(c.SCENES), a = i ? await i.open(e) : null;
		if (!a) return null;
		let o = performance.now(), s = null;
		try {
			x({
				isLoading: !0,
				status: "Opening the stored scene...",
				progress: 6
			});
			let e = await a.json("graph.json"), i = await a.file("data.bin"), s = new Rc({}, t), c = await wn(e, i, { loadTexture: async (e, t) => {
				let i = t === "environment" ? await s.readPath(e) : await s.readBlob(e);
				return i ? t === "environment" ? r(i, e) : n(i, e, () => s.readBlob(e)) : null;
			} });
			return {
				...c.stats,
				group: c.root,
				environment: c.environment ? {
					texture: c.environment,
					rotation: c.stats.environmentRotation ?? 0,
					intensity: c.stats.environmentIntensity ?? 1
				} : null,
				animations: c.animations,
				report: null,
				parseMs: 0,
				buildMs: performance.now() - o,
				fromStorage: !0
			};
		} catch (e) {
			if (e instanceof d) throw e;
			return s = e, null;
		} finally {
			a.release(), s && ($.warn(`The stored scene could not be used, parsing the archive instead: ${s.message}`), this.loader._issues?.warn(l.STORAGE_ENTRY_CORRUPT, `stored scene unusable: ${s.message}`, { key: e }), i.remove(e).catch(() => {}));
		}
	}
	_replayImageFailures(e) {
		for (let { where: t, message: n } of e?.imageFailures ?? []) this.loader._reportImageFailure(t, Error(n));
	}
	_storeGraph(e, t, n) {
		let i = this.loader.storage?.area(c.SCENES);
		if (!i) return;
		let a;
		try {
			a = _n(t.group, {
				environment: t.environment?.texture ?? null,
				animations: t.animations ?? [],
				stats: {
					meshCount: t.meshCount,
					entryPath: t.entryPath,
					candidates: t.candidates,
					frames: t.frames,
					warnings: t.warnings,
					triangleCount: t.triangleCount,
					placementCount: t.placementCount,
					mergedShapes: t.mergedShapes,
					skippedForBudget: t.skippedForBudget,
					droppedNoTemplate: t.droppedNoTemplate,
					render: t.render ?? null,
					parameters: t.parameters ?? null,
					fitNote: t.fitNote ?? null,
					environmentRotation: t.environment?.rotation ?? null,
					environmentIntensity: t.environment?.intensity ?? null,
					imageFailures: t.imageFailures ?? []
				}
			});
		} catch (e) {
			e instanceof cn ? $.info(`Scene not stored for next time: ${e.message}`) : $.warn("Scene not stored for next time:", e);
			return;
		}
		let o, s = new AbortController(), l = {
			key: e,
			encoded: a,
			label: n,
			model: t.group,
			writing: !1,
			signal: s.signal,
			parseMs: (t.parseMs ?? 0) + (t.buildMs ?? 0),
			triangles: t.triangleCount ?? null,
			accepted: new Promise((e) => {
				o = e;
			}),
			decide: (e) => {
				o(e), e || s.abort();
			}
		};
		this._store = l, r(l.parseMs, a.byteLength) && this._writeGraph(i, l);
	}
	flushPendingGraph(e) {
		let t = this._store;
		if (!t || t.writing) return;
		let n = this.loader.storage?.area(c.SCENES);
		n && r(t.parseMs + e, t.encoded.byteLength) ? this._writeGraph(n, t) : this._store = null;
	}
	commitPendingGraph(e) {
		let t = this._store;
		t && t.model === e && (this._store = null, t.model = null, t.decide(t.writing));
	}
	_writeGraph(e, t) {
		t.writing = !0, (async () => {
			let n = null;
			try {
				if (n = await e.create(t.key, {
					label: `${t.label} (scene)`,
					expectedBytes: t.encoded.byteLength
				}), !n) return;
				await vn(n, t.encoded, {
					release: !0,
					signal: t.signal
				}), t.encoded = null, await t.accepted ? await n.commit({ triangles: t.triangles }) : await n.abort();
			} catch (e) {
				await n?.abort().catch(() => {}), t.signal.aborted || $.warn("Storing the scene failed:", e);
			} finally {
				t.encoded = null;
			}
		})();
	}
	async _openSeekableArchive(e, t, r, i, { index: a = null, zip: o = !1 } = {}) {
		let s = Array.isArray(r) ? r.filter(Boolean) : r ? [r] : [], c = s.length ? Ht(s) : null, l;
		if (o) l = await n(e, { filter: c });
		else {
			let t = a ?? await Jt(e, this.loader.storage);
			l = await zt(e, {
				index: t,
				headersOnly: !0,
				filter: c,
				onProgress: (e) => x({
					isLoading: !0,
					status: `Indexing archive… ${(e.bytes / 1e9).toFixed(1)} GB`,
					progress: 4
				})
			}), t || Yt(e, this.loader.storage, l.index).catch(() => {});
		}
		let u = l.listing.reduce((e, t) => e + t.size, 0);
		return s.length === 0 && this._requireElementChoice(t, l.listing, u, i), $.info(`Archive "${t}": indexed ${l.indexed} entries, ${(u / 1e9).toFixed(1)} GB, none resident` + (s.length ? `, ${s.length} part${s.length > 1 ? "s" : ""} selected.` : ".")), l;
	}
	_requireElementChoice(e, t, n, r = qd) {
		if (n < r || this._sequenceRun(t.map((e) => e.path))) return;
		let { root: i, elements: a } = Ut(t);
		if (a.length < 2) return;
		let o = /* @__PURE__ */ Error(`"${e}" holds ${(n / 1e9).toFixed(1)} GB across ${a.length} parts. Choose which to load — loading all of them at once may exhaust memory.`);
		throw o.code = "ARCHIVE_NEEDS_ELEMENT", o.root = i, o.elements = a, o.totalBytes = n, this.loader._issues?.record(l.ASSET_ARCHIVE_TOO_LARGE, `archive holds ${(n / 1e9).toFixed(1)} GB across ${a.length} parts; choose which to load`, {
			root: i,
			elements: a.map((e) => e.prefix),
			totalBytes: n
		}, u.WARNING), o;
	}
	async _readStreamedArchive(e, t, n, r, i) {
		let a = Array.isArray(r) ? r.filter(Boolean) : r ? [r] : [], { entries: o, listing: s, retainedBytes: c, truncated: d } = await Ft(e, {
			filter: a.length ? Ht(a) : null,
			...i === void 0 ? {} : { byteBudget: i },
			onProgress: (e) => x({
				isLoading: !0,
				status: `Reading archive… ${(e.bytes / 1e9).toFixed(1)} GB`,
				progress: 4
			})
		});
		if (d && a.length === 0) {
			let { root: e, elements: n } = Ut(s), r = s.reduce((e, t) => e + t.size, 0), i = /* @__PURE__ */ Error(`"${t}" unpacks to ${(r / 1e9).toFixed(1)} GB, past the load budget. Load one of its ${n.length} parts instead.`);
			throw i.code = "ARCHIVE_NEEDS_ELEMENT", i.root = e, i.elements = n, i.totalBytes = r, this.loader._issues?.record(l.ASSET_ARCHIVE_TOO_LARGE, `archive unpacks to ${(r / 1e9).toFixed(1)} GB; choose one of ${n.length} parts`, {
				root: e,
				elements: n.map((e) => e.prefix),
				totalBytes: r
			}, u.WARNING), i;
		}
		if (d) {
			let e = Ht(a), t = s.filter((t) => e(t.path, t.size) && !o[t.path]).length;
			this.loader._issues?.record(l.ASSET_ARCHIVE_TOO_LARGE, `${t} files of the chosen parts were left out: they did not fit the ${((i ?? 15e8) / 1e9).toFixed(1)} GB in-memory read budget`, {
				elements: a,
				missing: t,
				retainedBytes: c
			}, u.WARNING);
		}
		return a.length && $.info(`Archive "${t}": loaded ${a.map((e) => `"${e}"`).join(", ")} — ${Object.keys(o).length} of ${s.length} files, ${(c / 1048576).toFixed(1)} MB.`), o;
	}
	async loadPBRTFromZip(e, t, n = null, r = {}, i = null) {
		if (x({
			isLoading: !0,
			status: "Parsing PBRT scene...",
			progress: 5
		}), !this.loader.loaderCache.ply) {
			let { PLYLoader: e } = await import("three/examples/jsm/loaders/PLYLoader.js");
			this.loader.loaderCache.ply = new e();
		}
		let { parseBinaryPLY: a } = await import("./BinaryPLY-DSZOWvP1.js"), o = (e) => a(e) ?? this.loader.loaderCache.ply.parse(e), s = !!i?.slice && !i.transient, c = (e, t, n) => this._archiveImage(e, t, s ? n : null), d = (e, t) => this._archiveEnvironment(e, t, { pbrt: !0 }), p = performance.now(), m = {
			animation: r.animation,
			maxTriangles: r.maxTriangles,
			maxPlacements: r.maxPlacements,
			mergeShapesAbove: r.mergeShapesAbove,
			curveSteps: r.curveSteps,
			curveSides: r.curveSides,
			curveTolerance: r.curveTolerance,
			instanceIncludes: r.instanceIncludes,
			ptexMemory: r.ptexMemory,
			displacementTriangles: r.displacementTriangles
		}, h = i?.archiveId ? this.loader._keyed(`pbrt:3.51:${f}`, `${i.archiveId}|${n ?? ""}|${[...i.elements ?? []].sort().join(",")}|${JSON.stringify(m)}`) : null, g = this._imageFailures = [], _ = h ? await this._loadStoredGraph(h, i, {
			imageFromBytes: c,
			envFromBytes: d
		}) : null;
		this._replayImageFailures(_);
		let v = _ ?? await Zc({
			vfs: e,
			source: i,
			entryPath: n,
			plyParser: o,
			imageFromBytes: c,
			envFromBytes: d,
			...m,
			pause: this._buildPause(ee())
		});
		_ || (v.imageFailures = g), this.loader._throwDeferred();
		let { group: y, environment: b, animations: S, report: C, warnings: w, meshCount: T, entryPath: E, candidates: D, frames: k, parseMs: te, buildMs: ne, triangleCount: re, placementCount: ie, mergedShapes: ae, skippedForBudget: oe, droppedNoTemplate: se, parameters: ce, ptex: le } = v;
		_ && $.info(`PBRT scene "${E}" opened from storage in ${(ne / 1e3).toFixed(1)} s, skipping the parse`), this.lastPBRTStats = {
			parseMs: te,
			buildMs: ne,
			loaderMs: performance.now() - p,
			triangleCount: re,
			placementCount: ie,
			mergedShapes: ae,
			skippedForBudget: oe,
			droppedNoTemplate: se,
			meshCount: T,
			frames: k?.length ?? 1,
			ptex: le ?? null
		};
		let ue = new Set(k ?? [E]), de = D.filter((e) => !ue.has(e));
		if (de.length > 0 && ($.warn(`PBRT archive holds ${D.length} scenes; loaded "${E}". Others: ${de.join(", ")}`), this.loader._issues?.record(l.ASSET_AMBIGUOUS_ENTRY, `archive holds ${D.length} pbrt scenes; loaded "${E}"`, {
			loaded: E,
			alternatives: de
		}, u.WARNING)), ce && this._reportParameters(ce, E), C?.length && $.isEnabled("debug")) {
			let e = C.length < T ? ` (first ${C.length} of ${T})` : "";
			$.debug(`PBRT loader: ${T} mesh(es) from "${E}"${e}`, C);
		}
		return w && w.length && ($.warn(`PBRT loader: ${w.length} warning(s) parsing "${E}"`), w.forEach((e) => $.warn("  •", e))), b?.texture && (b.texture.generateMipmaps = !0, this.loader.applyEnvironmentToScene(b.texture)), y.name = E || t, this.loader.releaseTargetModel(), this.loader._sourceKey = h, h && !_ && (await O(), this._storeGraph(h, v, t)), this.loader.targetModel = y, this.loader.animations = S ?? [], this.loader.sceneMetadata = {
			environment: b?.texture ? {
				rotation: 0,
				intensity: 1
			} : { enabled: !1 },
			...v.render ? { render: { ...v.render } } : {}
		}, x({
			isLoading: !0,
			status: "Processing PBRT geometry...",
			progress: 10
		}), await this.loader.onModelLoad(this.loader.targetModel), this.loader.dispatchEvent({
			type: "load",
			model: y,
			filename: `${E} (from ${t})`
		}), y;
	}
	_reportParameters({ unused: e, approximated: t }, n) {
		let r = Object.keys(e).length, i = Object.keys(t).length;
		if (r + i === 0) return;
		let a = `${r} pbrt parameter(s) ignored and ${i} approximated in "${n}"`, o = [...Object.entries(e).map(([e, t]) => `  ignored       ${e} ×${t}`), ...Object.entries(t).map(([e, t]) => `  approximated  ${e} ×${t}`)];
		$.warn(`PBRT loader: ${a} (× directives that set it)\n${o.join("\n")}`), this.loader._issues?.warn(l.ASSET_PARAMETERS_IGNORED, a, {
			entry: n,
			unused: e,
			approximated: t
		});
	}
	async _archiveImage(e, t, n = null) {
		let r = n ? null : zd(e), i = async () => {
			let e = await Vd(r ?? await n());
			if (!e) throw Error(`${t} can no longer be read from its archive`);
			return (await this._pbrtTextureFromBytes(e, t)).image;
		}, a;
		try {
			let n = Wd(t) === "drawable" && (k().decodeImage || typeof createImageBitmap == "function") ? ie(e instanceof Blob ? new Uint8Array(await e.slice(0, ce).arrayBuffer()) : e.subarray(0, ce)) : null;
			n ? (a = Gd(k().decodeImage ? ne(n.width, n.height) : new Ze({
				...n,
				data: null
			})), te(a, i, { resident: !1 })) : (a = await this._pbrtTextureFromBytes(await Vd(e), t), te(a, i));
		} catch (e) {
			if (e instanceof d) throw e;
			return this.loader._reportImageFailure(t, e), this._imageFailures?.push({
				where: t,
				message: e?.message ?? String(e)
			}), null;
		}
		return a && (a.userData[Qt] = t), a;
	}
	async _archiveEnvironment(e, t, { pbrt: n = !1 } = {}) {
		let r = t.split(".").pop().toLowerCase(), i = new Blob([e]), a = r === "pfm" ? null : URL.createObjectURL(i);
		try {
			let s = r === "exr" ? await this._exrLoader() : r === "hdr" ? this.loader.hdrLoader?.() ?? null : null, c = a ? await this.loader.loadEnvironmentByExtension(a, r, {
				loader: s,
				quiet: !0,
				convertColor: !n
			}) : (await import("./PFM-DT1RyG6f.js")).pfmTexture(e);
			c.mapping = Ce;
			let l = n && r === "exr" ? hi(e) : "sRGB";
			l === null ? $.warn(`${t}: its chromaticities name no colour space pbrt knows; read as sRGB, as pbrt does`) : l !== "sRGB" && await g(c, gi(l));
			let u = l && l !== "sRGB" ? l : c.userData.convertedFrom;
			return m(c, `bytes:${await o(i)}${u ? `:${u}` : ""}`), c.userData[Qt] = t, c.userData[$t] = "environment", c;
		} finally {
			a && URL.revokeObjectURL(a);
		}
	}
	async readMaterials(e, t = e?.name ?? "materials.mtlx") {
		let r, i;
		if (Array.isArray(e?.files)) {
			let t = new Map(e.files.map(({ path: e, file: t }) => [e, t]));
			r = [...t.keys()], i = async (e) => t.get(e) ?? null;
		} else if (Od.test(t)) r = [t], i = async (n) => n === t ? e : null;
		else if (pt(await this._readHead(e)) === "zip") {
			let t = await n(e);
			r = t.listing.filter((e) => e.offset !== void 0).map((e) => e.path);
			let a = new Set(r);
			i = async (e) => a.has(e) ? t.entries?.[e] ?? await t.slice(e) : null;
		} else return null;
		if (!r.some((e) => Od.test(e)) || r.some((e) => Dd.test(e) || !Od.test(e) && this.loader.getFileFormat(e)?.type === "model")) return null;
		let a = /* @__PURE__ */ new Map(), o = async (e) => a.get(e) ?? await i(e), s = async (e) => {
			let t = await o(e);
			return t ? Vd(t) : null;
		}, c = await jd(r, s, (e) => $.warn(e));
		if (!c) return null;
		a.set(c.path, new TextEncoder().encode(c.text));
		let l = new Du([...r, c.path], s);
		this._imageFailures = [];
		let { group: u, warnings: d } = await Pd({
			files: l,
			entryPath: c.path,
			resolveImage: async (e) => {
				let t = await o(e);
				return t ? this._archiveImage(t instanceof Blob ? t : await Vd(t), e, null) : null;
			},
			resolveEnvironment: async () => null
		});
		d.forEach((e) => $.warn(`${t}: ${e}`));
		let f = [];
		return u.traverse((e) => {
			e.isMesh && (f.some((t) => t.material === e.material) || f.push({
				name: e.material.name,
				material: e.material
			}), e.geometry.dispose());
		}), f;
	}
	async loadUSDScene(e, t, n = {}) {
		x({
			isLoading: !0,
			status: "Reading USD scene...",
			progress: 5
		});
		let r = Md(Object.keys(e)), i = r.length === 0 ? await jd(Object.keys(e), (t) => Vd(e[t]), (e) => $.warn(e)) : null;
		i && (e = {
			...e,
			[i.path]: new TextEncoder().encode(i.text)
		}, r = [i.path], $.info(`${t}: ${i.materials} MaterialX material(s) from ${i.documents.join(", ")}, each on a sphere`));
		let a = Object.keys(e), o = new Du(a, async (t) => e[t] ? Vd(e[t]) : null, { omitted: (n.listing ?? []).filter((t) => !(t.path in e)).map((e) => e.path) });
		if (r.length === 0) throw Error(`No USD layer or MaterialX material found in ${t}`);
		let s = r[0];
		r.length > 1 && ($.warn(`${t} holds ${r.length} top-level USD layers; loaded "${s}". Others: ${r.slice(1).join(", ")}`), this.loader._issues?.record(l.ASSET_AMBIGUOUS_ENTRY, `${t} holds ${r.length} top-level USD layers; loaded "${s}"`, {
			loaded: s,
			alternatives: r.slice(1)
		}, u.WARNING));
		let c = (Array.isArray(n.element) ? n.element : [n.element]).filter(Boolean);
		c.length === 0 && await this._requireUSDPartChoice(t, o, s, n.listing ?? a.map((t) => ({
			path: t,
			size: e[t]?.size ?? e[t]?.byteLength ?? 0
		})), n.promptBytes);
		let d = performance.now(), p = ee(), m = n.source ?? null, h = !!m?.slice && !m.transient, g = {
			maxTriangles: n.maxTriangles,
			maxPlacements: n.maxPlacements,
			mergeShapesAbove: n.mergeShapesAbove,
			curveSteps: n.curveSteps,
			curveSides: n.curveSides,
			curveTolerance: n.curveTolerance,
			ptexMemory: n.ptexMemory
		}, _ = m?.archiveId ? this.loader._keyed(`usd:3.51.3:${f}`, `${m.archiveId}|${s}|${[...c].sort().join(",")}|${JSON.stringify(g)}`) : null, v = this._imageFailures = [], y = _ ? await this._loadStoredGraph(_, m, {
			imageFromBytes: (e, t, n) => this._archiveImage(e, t, h ? n : null),
			envFromBytes: (e, t) => this._archiveEnvironment(e, t)
		}) : null;
		this._replayImageFailures(y);
		let b = y ?? await Pd({
			files: o,
			entryPath: s,
			pauseRead: (e, t) => {
				let n = p();
				return n && x({
					status: `${t ? "Counting" : "Reading"} USD scene... ${e.toLocaleString()} prims`,
					progress: t ? 5 : 6
				}), n;
			},
			pauseBuild: this._buildPause(p),
			resolveImage: async (t) => {
				let r = e[t] instanceof Bd ? e[t] : null, i = e[t] instanceof Blob && !n.transient ? e[t] : await o.read(t);
				return i ? this._archiveImage(i, t, r && !n.transient ? r.read : null) : null;
			},
			resolveEnvironment: async (e) => {
				let t = await o.read(e);
				return t ? this._archiveEnvironment(t, e) : null;
			},
			maxTriangles: n.maxTriangles,
			maxPlacements: n.maxPlacements,
			mergeShapesAbove: n.mergeShapesAbove,
			resolvePtex: async (t) => {
				let n = e[t];
				if (n instanceof Blob) return { read: async (e, t) => new Uint8Array(await n.slice(e, t).arrayBuffer()) };
				let r = n instanceof Bd ? await n.read() : await o.read(t);
				return r && { read: async (e, t) => r.subarray(e, t) };
			},
			curveSteps: n.curveSteps,
			curveSides: n.curveSides,
			curveTolerance: n.curveTolerance,
			ptexMemory: n.ptexMemory
		});
		y || (b.imageFailures = v), this.loader._throwDeferred();
		let { group: S, environment: C, render: w, warnings: T, triangleCount: E, placementCount: D, skippedForBudget: k, meshCount: te, parseMs: ne, buildMs: re, fitNote: ie } = b;
		return i && S.traverse((e) => {
			e.isMesh && e.material?.name && (e.name = e.material.name);
		}), this.lastUSDStats = {
			parseMs: ne,
			...b.readTimings,
			buildMs: re,
			loaderMs: performance.now() - d,
			triangleCount: E,
			placementCount: D,
			skippedForBudget: k,
			meshCount: te,
			fitNote: ie,
			ptex: b.ptex ?? null,
			fromStorage: !!y
		}, y && $.info(`USD scene "${s}" opened from storage in ${(re / 1e3).toFixed(1)} s, skipping the read`), (ie || k > 0) && this.loader._issues?.record(l.SCENE_MEMORY_BUDGET, ie ?? `${k.toLocaleString()} placements past the scene budgets left out`, {
			triangleCount: E,
			placementCount: D,
			skippedForBudget: k
		}, u.WARNING), T.length && ($.warn(`USD loader: ${T.length} warning(s) loading "${s}"`), T.forEach((e) => $.warn("  •", e))), C?.texture && (C.texture.generateMipmaps = !0, this.loader.applyEnvironmentToScene(C.texture)), S.name = (i ? i.documents[0] : s).split("/").pop(), this.loader.releaseTargetModel(), _ && !y && (await O(), this._storeGraph(_, b, t)), this.loader.targetModel = S, this.loader.animations = [], this.loader.sceneMetadata = C?.texture || w ? {
			...C?.texture ? { environment: {
				rotation: C.rotation,
				intensity: C.intensity
			} } : {},
			...w ? { render: w } : {}
		} : null, x({
			isLoading: !0,
			status: "Processing USD geometry...",
			progress: 10
		}), await this.loader.onModelLoad(S), this.loader.dispatchEvent({
			type: "load",
			model: S,
			filename: `${s} (from ${t})`
		}), S;
	}
	_buildPause(e) {
		return (t, n) => {
			let r = e();
			return r && x({
				status: `Building scene... ${t.toLocaleString()} of ${n.toLocaleString()} shapes`,
				progress: 8
			}), r;
		};
	}
	async _requireUSDPartChoice(e, t, n, r, i = Jd) {
		let a = r.reduce((e, t) => e + (Dd.test(t.path) ? t.size : 0), 0);
		if (a < i) return;
		let o = new zu(t);
		await o.open(n);
		let s = await Nd(o, r);
		if (s.length < 2) return;
		let c = r.reduce((e, t) => e + t.size, 0), d = /* @__PURE__ */ Error(`"${e}" holds ${(a / 1e9).toFixed(1)} GB of USD across ${s.length} parts. Choose which to load — loading all of them at once may exhaust memory.`);
		throw d.code = "ARCHIVE_NEEDS_ELEMENT", d.root = n.includes("/") ? n.slice(0, n.lastIndexOf("/")) : "", d.elements = s, d.totalBytes = c, this.loader._issues?.record(l.ASSET_ARCHIVE_TOO_LARGE, `USD scene holds ${(a / 1e9).toFixed(1)} GB of layers across ${s.length} parts; choose which to load`, {
			root: d.root,
			elements: s.map((e) => e.prefix),
			totalBytes: c
		}, u.WARNING), d;
	}
	async _exrLoader() {
		if (this.loader.loaderCache.exr) return this.loader.loaderCache.exr;
		let { WorkerEXRLoader: e } = await import("./EXRDecode-DAaB1uL2.js");
		return this.loader.loaderCache.exr ??= new e().setDataType(Te);
	}
	async _pbrtTextureFromBytes(e, t) {
		let n = t.split(".").pop().toLowerCase(), r;
		if (Wd(t) === "drawable") {
			if (k().decodeImage) r = await se(e, t);
			else if (typeof createImageBitmap == "function") r = new Ze(await createImageBitmap(new Blob([e])));
			else throw Error("no image decoder in this runtime: configurePlatform( nodePlatform( { decodeImage } ) ) — see \"Running in Node\"");
			return Gd(r);
		}
		if (n === "exr" || n === "hdr") {
			let t = n === "hdr" ? this.loader.hdrLoader?.() ?? (this.loader.loaderCache.hdr ??= new nt().setDataType(Te)) : await this._exrLoader();
			r = await this._loadViaObjectURL(t, e);
		} else if (n === "pfm") r = (await import("./PFM-DT1RyG6f.js")).pfmTexture(e);
		else if (n === "tga") {
			if (!this.loader.loaderCache.tga) {
				let { TGALoader: e } = await import("three/examples/jsm/loaders/TGALoader.js");
				this.loader.loaderCache.tga = new e();
			}
			r = await this._loadViaObjectURL(this.loader.loaderCache.tga, e), r.colorSpace = Je;
		}
		return r.wrapS = r.wrapT = qe, r.needsUpdate = !0, r;
	}
	async _loadViaObjectURL(e, t) {
		let n = URL.createObjectURL(new Blob([t]));
		try {
			return await e.loadAsync(n);
		} finally {
			URL.revokeObjectURL(n);
		}
	}
	async processObjMtlPairsInZip(e, t) {
		let n = [], r = [];
		for (let t in e) {
			let i = t.toLowerCase();
			i.endsWith(".obj") ? n.push({
				path: t,
				content: e[t]
			}) : i.endsWith(".mtl") && r.push({
				path: t,
				content: e[t]
			});
		}
		if (n.length > 0 && r.length > 0) {
			$.debug(`Found ${n.length} OBJ files and ${r.length} MTL files in ZIP`);
			let i = this.findMatchingObjMtlPairs(n, r);
			if (i.length > 0) return $.debug(`Found ${i.length} matching OBJ+MTL pairs`), await this.loadOBJMTLPairFromZip(i[0].obj, i[0].mtl, e, t);
			if (i.length === 0) return $.info("No matching pairs by name, using first OBJ and MTL files"), await this.loadOBJMTLPairFromZip(n[0], r[0], e, t);
		}
		return null;
	}
	findMatchingObjMtlPairs(e, t) {
		let n = [];
		for (let r of e) {
			let e = r.path.split("/").pop().replace(/\.obj$/i, "").toLowerCase();
			for (let i of t) {
				let t = i.path.split("/").pop().replace(/\.mtl$/i, "").toLowerCase();
				if (e === t || e.includes(t) || t.includes(e)) {
					n.push({
						obj: r,
						mtl: i
					});
					break;
				}
			}
		}
		return n;
	}
	async _loadSequence(e, t, n) {
		let r = this._sequenceRun(e);
		if (!r) return null;
		let { run: i, format: a } = r;
		$.info(`${n} is a sequence of ${i.paths.length} ${a.label} frames`);
		let o = i.paths.some((e) => e.split("/").pop() === n) ? i.name : n.replace(/\.(zip|tar|tgz|tar\.gz)$/i, "");
		return await this.loader.loadModelSequence(a, i.paths.map((e) => () => t(e)), o);
	}
	_sequenceRun(e) {
		let t = e.filter((e) => this.loader.getFileFormat(e)?.type === "model" && !Od.test(e)), [n] = de(t), r = n && this.loader.getFileFormat(n.paths[0]);
		return r?.parseSequence && n.paths.length === t.length ? {
			run: n,
			format: r
		} : null;
	}
	_mainModelPath(e) {
		let t = e[0]?.split("/")[0], n = t !== void 0 && e.every((e) => e.startsWith(t + "/")) ? t + "/" : "", r = e.filter((e) => e.split(".").pop().toLowerCase() === "obj" || this.loader.getFileFormat(e)?.type === "model");
		if (r.length === 0) return null;
		let i = (e) => e.split("/").length * 2 + +!/\.(gltf|glb)$/i.test(e) + (Od.test(e) ? 1e6 : 0), a = new Set(e), o = Ld.map((e) => n + e).find((e) => a.has(e)), s = o ?? r.reduce((e, t) => i(t) < i(e) ? t : e);
		return {
			path: s,
			models: r.filter((e) => e === s || !Od.test(e)),
			main: !!o,
			usd: !o && (Dd.test(s) || Od.test(s))
		};
	}
	async findAndLoadModelFromZip(e, t = "the ZIP archive") {
		let n = await this._loadSequence(Object.keys(e), (t) => Kd(e[t]), t);
		if (n) return n;
		let r = this._mainModelPath(Object.keys(e));
		if (!r) throw Error(`No supported model files found in ${t}`);
		if (r.usd) return await this.loadUSDScene(e, t);
		let { path: i, models: a } = r, o = r.main ? null : rf(a);
		if (o) {
			$.info(`${t} is a kit of ${o.length} models, loaded side by side; ${a.length - o.length} lower-detail or duplicate files left out`), x({
				isLoading: !0,
				status: `Processing ${o.length} models from ${t}...`,
				progress: 5
			});
			let n = await this._loadZipModels(e, o, t);
			return this.loader.dispatchEvent({
				type: "load",
				model: n,
				filename: t
			}), n;
		}
		let s = a.filter((e) => e !== i && !Dd.test(e));
		return s.length > 0 && ($.warn(`${t} holds ${s.length + 1} models; loaded "${i}". Others: ${s.join(", ")}`), this.loader._issues?.record(l.ASSET_AMBIGUOUS_ENTRY, `${t} holds ${s.length + 1} models; loaded "${i}"`, {
			loaded: i,
			alternatives: s.slice(0, 50)
		}, u.WARNING)), $.info(`Loading model file from ${t}: ${i}`), await this.loadModelFromZipEntry(e[i], i, i.split(".").pop().toLowerCase(), e, t);
	}
	async loadModelFromZipEntry(e, t, n, r, i = "ZIP") {
		try {
			x({
				isLoading: !0,
				status: `Processing ${n.toUpperCase()} from ${i}...`,
				progress: 5
			});
			let a;
			switch (n) {
				case "glb":
				case "gltf":
					a = await this.handleGltfFromZip(n, e, t, r);
					break;
				case "obj":
					a = await this.handleObjFromZip(e, t, r);
					break;
				default: a = await this._loadZipModels(r ?? { [t]: e }, [t]);
			}
			return this.loader.dispatchEvent({
				type: "load",
				model: this.loader.targetModel,
				filename: `${t} (from ${i})`
			}), a;
		} catch (e) {
			throw $.error(`Error loading ${n} from ${i}:`, e), this.loader.dispatchEvent({
				type: "error",
				message: e.message,
				filename: t
			}), e;
		}
	}
	async handleGltfFromZip(e, t, n, r) {
		if (e !== "gltf") return await this.loader.loadGLBFromArrayBuffer(await Kd(t), n);
		let i = await this._parseGltfFromZip(e, t, n, r);
		return this.loader.releaseTargetModel(), this.loader.targetModel = i.scene, this.loader.sceneMetadata = v(i), await this.loader.onModelLoad(this.loader.targetModel), i;
	}
	async _parseGltfFromZip(e, t, n, r) {
		let i = new Me(), a = n.split("/").slice(0, -1).join("/");
		i.setURLModifier((e) => this.resolveZipResource(e, a, r));
		let o = await this.loader.createGLTFLoader();
		o.manager = i;
		try {
			let r = e === "gltf" ? await Hd(t) : await Kd(t), i = await D(() => new Promise((e, t) => o.parse(r, "", e, t)));
			return this.loader._throwDeferred(), this.loader._reportGLTFExtensions?.(i, n), i;
		} finally {
			this.loader._disposeGLTFLoader(o);
		}
	}
	async handleObjFromZip(e, t, n) {
		let r = await this._parseObjFromZip(e, t, n);
		return this.loader.releaseTargetModel(), this.loader.targetModel = r, await this.loader.onModelLoad(this.loader.targetModel), r;
	}
	async _parseObjFromZip(e, t, n) {
		let r = await Hd(e), i = r.match(/mtllib\s+([^\s]+)/), a = null;
		i && i[1] && (a = await this.loadMtlFromZip(i[1], t, n));
		let { OBJLoader: o } = await import("three/examples/jsm/loaders/OBJLoader.js"), s = new o();
		a && s.setMaterials(a);
		let c = s.parse(r);
		return c.name = t, c;
	}
	async _loadZipModels(e, t, n) {
		let r = Object.keys(e), i = {
			textures: /* @__PURE__ */ new Map(),
			materials: /* @__PURE__ */ new Map()
		}, a = [];
		for (let n of t) {
			let o = await this._parseZipModel(n, e);
			t.length > 1 && (o.name = Xd(n).replace(Zd, "")), await this._textureFromFolder(o, n, r, e, i), a.push(o);
		}
		let o = a[0];
		return a.length > 1 && (o = new De(), o.name = n, o.add(...af(a))), this.loader.releaseTargetModel(), this.loader.targetModel = o, await this.loader.onModelLoad(o), o;
	}
	async _parseZipModel(e, t) {
		let n = e.split(".").pop().toLowerCase();
		if (n === "gltf" || n === "glb") return (await this._parseGltfFromZip(n, t[e], e, t)).scene;
		if (n === "obj") return await this._parseObjFromZip(t[e], e, t);
		let r = this.loader.getFileFormat(e);
		if (r?.type !== "model") throw this.loader.formatError(e);
		return (await r.parse(new File([t[e]], e), {
			filename: e,
			cache: this.loader.loaderCache
		})).model;
	}
	async _textureFromFolder(e, t, n, r, i) {
		let a = nf(t, n);
		if (!a) return;
		let o = [];
		e.traverse((e) => e.isMesh && o.push(e));
		let s = /* @__PURE__ */ new Map();
		for (let e of o) {
			let t = Array.isArray(e.material) ? e.material : [e.material];
			for (let [e, n] of t.entries()) n && !$d.some((e) => n[e]?.image) && (s.has(n) || s.set(n, await this._folderMaterial(n, a, r, i)), t[e] = s.get(n));
			Array.isArray(e.material) || (e.material = t[0]);
		}
	}
	async _folderMaterial(e, t, n, r) {
		let i = `${e.side}|${Object.entries(t).join("|")}`;
		if (r.materials.has(i)) return r.materials.get(i);
		let a = async (e, t) => e ? (r.textures.has(e) || r.textures.set(e, this._archiveImage(n[e], e).then((e) => (e && !t && (e.colorSpace = Ie), e))), await r.textures.get(e)) : null, o = new I({
			name: e.name,
			side: e.side,
			roughness: 1,
			metalness: 0
		});
		return t.map || o.color.copy(e.color ?? o.color), o.map = t.opacity ? await this._withOpacity(t.map, t.opacity, n) : await a(t.map, !0), t.opacity && (o.alphaTest = .5, o.side = N), o.normalMap = await a(t.normalMap ?? t.normalDX, !1), !t.normalMap && t.normalDX && o.normalScale.set(1, -1), o.roughnessMap = await a(t.roughnessMap, !1), o.metalnessMap = await a(t.metalnessMap, !1), o.metalnessMap && (o.metalness = 1), t.translucency && (o.diffuseTransmission = .5, o.diffuseTransmissionColorMap = await a(t.translucency, !0)), r.materials.set(i, o), o;
	}
	async _withOpacity(e, t, n) {
		let r = async (e) => {
			try {
				return e ? await this._pbrtTextureFromBytes(await Vd(n[e]), e) : null;
			} catch (t) {
				if (t instanceof d) throw t;
				return this.loader._reportImageFailure(e, t), this._imageFailures?.push({
					where: e,
					message: t?.message ?? String(t)
				}), null;
			}
		}, [i, a] = await Promise.all([r(e), r(t)]), o = As(i), s = As(a);
		if (i?.image?.close?.(), a?.image?.close?.(), e && !o || !s || o?.float || s.float) return e ? this._archiveImage(n[e], e) : null;
		let c = o?.width ?? s.width, l = o?.height ?? s.height, u = (e, t) => e.topDown ? t : e.height - 1 - t, f = new Uint8Array(c * l * 4).fill(255);
		for (let e = 0; e < l; e++) {
			let t = u(s, Math.floor(e * s.height / l)) * s.width, n = o && u(o, e) * c;
			for (let r = 0; r < c; r++) {
				let i = (e * c + r) * 4;
				o && f.set(o.data.subarray((n + r) * 4, (n + r) * 4 + 3), i), f[i + 3] = s.data[(t + Math.floor(r * s.width / c)) * 4];
			}
		}
		let p = new be(f, c, l);
		return p.flipY = !0, p.colorSpace = Je, p.wrapS = p.wrapT = qe, p.needsUpdate = !0, p;
	}
	async preloadMtlTextures(e) {
		let t = [], n = e.loadTexture.bind(e);
		if (e.loadTexture = (e, r, i, a, o) => {
			let s;
			return t.push(new Promise((e) => s = e)), n(e, r, (e) => {
				s(), i?.(e);
			}, a, (e) => {
				s(), o?.(e);
			});
		}, e.preload(), t.length === 0) return e;
		let r, i = await Promise.race([Promise.all(t).then(() => !0), new Promise((e) => r = setTimeout(() => e(!1), Id))]);
		return clearTimeout(r), i || this.loader._issues?.record(l.TEXTURE_BUILD_FAILED, `MTL textures did not decode within ${Id}ms; affected materials render untextured`, { pending: t.length }), e;
	}
	async loadMtlFromZip(e, t, n) {
		let r = [
			e,
			Ud(t.split("/").slice(0, -1).join("/"), e),
			e.split("/").pop()
		];
		for (let e of r) if (n[e]) {
			let { MTLLoader: t } = await import("three/examples/jsm/loaders/MTLLoader.js"), r = await Hd(n[e]), i = new Me(), a = e.split("/").slice(0, -1).join("/");
			i.setURLModifier((e) => this.resolveZipResource(e, a, n));
			let o = new t(i).parse(r, "");
			return await this.preloadMtlTextures(o), o;
		}
		return null;
	}
	resolveZipResource(e, t, n) {
		if (/^(data|blob|https?):/i.test(e)) return e;
		let r = e.replace(/\\/g, "/").replace(/^\.\/|^\//, ""), i = r;
		try {
			i = decodeURIComponent(r);
		} catch {}
		for (let e of /* @__PURE__ */ new Set([r, i])) {
			let r = e.split("/").pop(), i = [
				Ud(t, e),
				e,
				r
			].find((e) => n[e]) ?? (r ? Object.keys(n).find((e) => e.endsWith(`/${r}`)) : void 0);
			if (i) return URL.createObjectURL(Rd(n[i]));
		}
		return $.warn(`Resource not found in the archive: ${e}`), e;
	}
	async loadOBJMTLPairFromZip(e, t, n, r) {
		let { MTLLoader: i } = await import("three/examples/jsm/loaders/MTLLoader.js"), { OBJLoader: a } = await import("three/examples/jsm/loaders/OBJLoader.js"), o = [], s = new Me(), c = e.path.split("/").slice(0, -1).join("/"), l = t.path.split("/").slice(0, -1).join("/");
		s.setURLModifier((e) => this.resolveTextureInZip(e, c, l, t, n, o));
		let u = await this.prepareFixedMtlContent(t), d = new i(s).parse(u, "");
		await this.preloadMtlTextures(d);
		let f = new a(s);
		f.setMaterials(d);
		let p = await Hd(e.content), m = f.parse(p);
		return this.loader.releaseTargetModel(), this.loader.targetModel = m, await this.loader.onModelLoad(this.loader.targetModel), o.forEach((e) => URL.revokeObjectURL(e)), this.loader.dispatchEvent({
			type: "load",
			model: m,
			filename: `${e.path} (from ${r})`
		}), m;
	}
	async prepareFixedMtlContent(e) {
		return (await Hd(e.content)).replace(RegExp(`${e.path.split("/").pop()}\\s+`, "g"), " ").replace(/^(\s*[a-zA-Z_]+)([\\/])/gm, "$1 $2");
	}
	resolveTextureInZip(e, t, n, r, i, a) {
		let o = e.split("?")[0].split("#")[0].replace(/\\/g, "/").replace(/^\.\/|^\//, ""), s = r.path.split("/").pop();
		o.startsWith(s) && (o = o.substring(s.length).replace(/^\.\/|^\/|^\./, ""));
		let c = o.split("/").pop(), l = [
			o,
			Ud(t, o),
			Ud(n, o),
			`textures/${o}`,
			`texture/${o}`,
			`materials/${o}`,
			c
		].find((e) => i[e]) ?? (c ? Object.keys(i).find((e) => e.endsWith(`/${c}`)) : void 0);
		if (!l) return e;
		let u = URL.createObjectURL(Rd(i[l]));
		return a.push(u), u;
	}
};
export { sf as n, Fd as r, qd as t };
