import { n as e, r as t, u as n } from "./Volumes-CDpbMeq_.js";
import { DataUtils as r, Group as i, Matrix4 as a } from "three";
import { unzlibSync as o } from "three/addons/libs/fflate.module.js";
// src/loaders/NanoVDB.js
var s = "NanoVDB", c = 32, l = 0, u = 1, d = 2, f = /* @__PURE__ */ "unknown.float.double.int16.int32.int64.vec3f.vec3d.mask.half.uint32.boolean.rgba8.fp4.fp8.fp16.fpN.vec4f.vec4d.index.on index.unknown.unknown.point index.vec3u8.vec3u16.uint8".split("."), p = [
	"unknown",
	"level set",
	"fog volume",
	"staggered",
	"point index",
	"point data",
	"topology",
	"voxel volume",
	"index",
	"tensor",
	"voxel bvh"
], m = 176, h = 2 ** 30, g = 672, _ = 384, v = 528, y = 632, b = 636, ee = 24, te = 32, ne = {
	log2: 5,
	childShift: 7,
	values: 32,
	children: 4128,
	table: 8256
}, re = {
	log2: 4,
	childShift: 3,
	values: 32,
	children: 544,
	table: 1088
}, x = {
	float: {
		background: 28,
		tile: 20,
		root: 64,
		leaf: 96
	},
	double: {
		background: 32,
		tile: 24,
		root: 96,
		leaf: 128
	},
	half: {
		background: 28,
		tile: 20,
		root: 64,
		leaf: 96
	},
	fp4: {
		background: 28,
		tile: 20,
		root: 64,
		bits: 4
	},
	fp8: {
		background: 28,
		tile: 20,
		root: 64,
		bits: 8
	},
	fp16: {
		background: 28,
		tile: 20,
		root: 64,
		bits: 16
	},
	fpN: {
		background: 28,
		tile: 20,
		root: 64,
		bits: 0
	}
}, ie = 80, ae = 84, oe = 15, se = 96, S = (e) => e.length >= 8 && M(e, 0, 7) === s && e[7] >= 48 && e[7] <= 50;
function ce(e, { blosc: t = null } = {}) {
	let n = e instanceof Uint8Array ? e : new Uint8Array(e), r = new DataView(n.buffer, n.byteOffset, n.byteLength);
	if (!S(n)) throw Error("not a NanoVDB file");
	let i = [];
	if (le(n, r, 0)) {
		for (let e = 0;;) {
			if (P(n, e + g), !S(n.subarray(e))) throw Error(`NanoVDB: no grid at byte ${e}`);
			k(r, e + 16);
			let a = ue(n, r, e);
			P(n, e + a.gridSize), i.push(new C(a, n.subarray(e, e + a.gridSize), l, t));
			let o = r.getUint32(e + 24, !0), s = r.getUint32(e + 28, !0);
			if (e += a.gridSize, o + 1 >= s || e >= n.length) break;
		}
		return {
			grids: i,
			metadata: {},
			up: "y"
		};
	}
	let a = 0;
	for (; a + 16 <= n.length;) {
		let e = M(n, a, 8);
		if (e !== `${s}0` && e !== `${s}2`) throw Error(`NanoVDB: no file header at byte ${a}`);
		k(r, a + 8);
		let o = r.getUint16(a + 12, !0), c = r.getUint16(a + 14, !0);
		if (c > d) throw Error(`NanoVDB: unknown codec ${c}`);
		a += 16;
		let l = [];
		for (let e = 0; e < o; e++) {
			P(n, a + m);
			let e = r.getUint32(a + 136, !0);
			P(n, a + m + e), l.push({
				gridSize: A(r, a),
				fileSize: A(r, a + 8),
				voxelCount: A(r, a + 24),
				valueType: f[r.getUint32(a + 32, !0)] ?? "unknown",
				gridClass: p[r.getUint32(a + 36, !0)] ?? "unknown",
				indexBox: {
					min: j(r, a + 88),
					max: j(r, a + 100)
				},
				name: N(n, a + m, e)
			}), a += m + e;
		}
		for (let e of l) P(n, a + e.fileSize), i.push(new C(e, n.subarray(a, a + e.fileSize), c, t)), a += e.fileSize;
	}
	return {
		grids: i,
		metadata: {},
		up: "y"
	};
}
function le(e, t, n) {
	if (e[n + 7] === 49) return !0;
	if (e[n + 7] !== 48 || e.length < n + g) return !1;
	if (M(e, n + 664, 8) === `${s}1`) return !0;
	let r = t.getUint32(n + 24, !0), i = t.getUint32(n + 28, !0);
	return t.getUint32(n + 16, !0) >>> 21 === c && i > 0 && r < i && t.getUint32(n + y, !0) < 32 && t.getUint32(n + b, !0) < 64;
}
function ue(e, t, n) {
	let r = n + g, i = r + A(t, r + 24);
	P(e, i + 24);
	let a = A(t, n + 32);
	return {
		gridSize: a,
		fileSize: a,
		voxelCount: A(t, r + 56),
		valueType: f[t.getUint32(n + b, !0)] ?? "unknown",
		gridClass: p[t.getUint32(n + y, !0)] ?? "unknown",
		indexBox: {
			min: j(t, i),
			max: j(t, i + 12)
		},
		name: N(e, n + 40, 256)
	};
}
var C = class {
	constructor(e, t, n, r) {
		Object.assign(this, e), this.scalar = this.valueType in x, this.parent = "", this.codec = n, this._stored = t, this._blosc = r, this._bytes = null;
	}
	buffer() {
		if (this._bytes) return this._bytes;
		let { _stored: e, gridSize: t } = this;
		if (this.codec === l) return this._bytes = e.subarray(0, t);
		if (this.codec === d && !this._blosc) throw Error(`NanoVDB: "${this.name}" is Blosc-compressed and no Blosc reader was given`);
		let n = new DataView(e.buffer, e.byteOffset, e.byteLength), r = new Uint8Array(t), i = 0, a = 0;
		for (; a < t;) {
			let s = A(n, i), c = e.subarray(i + 8, i + 8 + s);
			i += 8 + s;
			let l = this.codec === u ? o(c, { out: r.subarray(a) }) : this._blosc(c), f = this.codec === u ? t - a : Math.min(h, t - a);
			if (l.length !== f) throw Error(`NanoVDB: "${this.name}" inflates to ${l.length} bytes, ${f} expected`);
			this.codec === d && r.set(l, a), a += l.length;
		}
		return this._bytes = r;
	}
	get recordedBox() {
		let { min: e, max: t } = this.indexBox;
		return e.every((e, n) => e <= t[n]) ? this.indexBox : null;
	}
	get transform() {
		let e = this._view(), t = Array.from({ length: 9 }, (t, n) => e.getFloat64(_ + n * 8, !0)), n = [
			0,
			1,
			2
		].map((t) => e.getFloat64(v + t * 8, !0));
		return new a().set(t[0], t[1], t[2], n[0], t[3], t[4], t[5], n[1], t[6], t[7], t[8], n[2], 0, 0, 0, 1);
	}
	read({ maxVoxels: e = 2 ** 27, maxSide: t = 2048, factor: n = 1 } = {}) {
		let r = this._view(), i = this.recordedBox;
		if (!i) return null;
		let { min: a, max: o } = i, s = [
			0,
			1,
			2
		].map((e) => o[e] - a[e] + 1), c = n;
		for (; s.reduce((e, t) => e * Math.ceil(t / c), 1) > e || Math.max(...s) / c > t;) c *= 2;
		let [l, u, d] = s.map((e) => Math.ceil(e / c)), f = T(r, this.valueType, "background"), p = {
			min: a,
			max: o,
			size: s,
			f: c,
			width: l,
			height: u,
			data: new Float32Array(l * u * d),
			background: f,
			weight: 1 / (c * c * c)
		};
		return f !== 0 && p.data.fill(f), E(this.buffer(), r, this.valueType, p, (e, t, n) => pe(p, e, t, n), (e, t) => fe(p, e, t)), {
			data: p.data,
			width: l,
			height: u,
			depth: d,
			min: a,
			factor: c,
			matrix: this.transform,
			background: f
		};
	}
	toVolumeGrid(e) {
		let n = this.read(e);
		if (!n) return null;
		let { data: r, width: i, height: o, depth: s, min: c, factor: l, matrix: u } = n, d = (l - 1) / 2, f = new a().makeScale(l, l, l).setPosition(c[0] + d, c[1] + d, c[2] + d), p = new t({
			width: i,
			height: o,
			depth: s,
			data: r,
			transform: u.multiply(f),
			name: this.name
		});
		return p.factor = l, p;
	}
	maxValue() {
		let e = this._view(), t = -Infinity;
		return E(this.buffer(), e, this.valueType, null, (e, n, r, i) => {
			i && r > t && (t = r);
		}, (e, n) => {
			for (let e = 0; e < 512; e++) n[e] > t && (t = n[e]);
		}), t === -Infinity ? T(e, this.valueType, "background") : t;
	}
	_view() {
		if (!this.scalar) throw Error(`NanoVDB: "${this.name}" holds ${this.valueType} values; scalar grids only`);
		let e = this.buffer();
		if (P(e, g), !S(e)) throw Error(`NanoVDB: "${this.name}" has no grid header`);
		let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = f[t.getUint32(b, !0)];
		if (n !== this.valueType) throw Error(`NanoVDB: "${this.name}" is a ${n} grid where its file says ${this.valueType}`);
		return t;
	}
};
function w(e, t, n) {
	return n === "double" ? e.getFloat64(t, !0) : n === "half" ? r.fromHalfFloat(e.getUint16(t, !0)) : e.getFloat32(t, !0);
}
var T = (e, t, n) => w(e, g + A(e, 696) + x[t][n], t);
function E(e, t, n, r, i, a) {
	let o = x[n], s = g + A(t, 696), c = /* @__PURE__ */ new Float32Array(512), l = de(e, t, n), u = (o, s, d) => {
		let { log2: f, childShift: p } = d, m = 1 << f, h = 1 << p, g = [
			0,
			0,
			0
		];
		for (let _ = 0; _ < m ** 3; _++) {
			if (g[0] = s[0] + (_ >> 2 * f << p), g[1] = s[1] + ((_ >> f & m - 1) << p), g[2] = s[2] + ((_ & m - 1) << p), r && !O(r, g, h)) continue;
			let v = o + d.table + _ * 8;
			if (e[o + d.children + (_ >> 3)] >> (_ & 7) & 1) {
				let e = o + Number(t.getBigInt64(v, !0));
				d === ne ? u(e, g, re) : a(g, l(e, c));
			} else i(g, h, w(t, v, n), (e[o + d.values + (_ >> 3)] >> (_ & 7) & 1) == 1);
		}
	}, d = t.getUint32(s + ee, !0);
	for (let e = 0; e < d; e++) {
		let a = s + o.root + e * te, c = t.getBigUint64(a, !0), l = [
			Number(c >> 42n & 2097151n) << 12,
			Number(c >> 21n & 2097151n) << 12,
			Number(c & 2097151n) << 12
		];
		if (r && !O(r, l, 4096)) continue;
		let d = Number(t.getBigInt64(a + 8, !0));
		d === 0 ? i(l, 4096, w(t, a + o.tile, n), t.getUint32(a + 16, !0) !== 0) : u(s + d, l, ne);
	}
}
function de(e, t, n) {
	let { leaf: i, bits: a } = x[n];
	return n === "double" ? (e, n) => D(n, (n) => t.getFloat64(e + i + n * 8, !0)) : n === "half" ? (e, n) => D(n, (n) => r.fromHalfFloat(t.getUint16(e + i + n * 2, !0))) : a === void 0 ? (e, n) => D(n, (n) => t.getFloat32(e + i + n * 4, !0)) : (n, r) => {
		let i = t.getFloat32(n + ie, !0), o = t.getFloat32(n + ae, !0), s = a || 1 << (e[n + oe] >> 5), c = n + se, l = (1 << s) - 1;
		for (let n = 0; n < 512; n++) {
			let a = s === 16 ? t.getUint16(c + n * 2, !0) : e[c + (n * s >> 3)] >> (n * s & 7) & l;
			r[n] = Math.fround(a * o) + i;
		}
		return r;
	};
}
function D(e, t) {
	for (let n = 0; n < 512; n++) e[n] = t(n);
	return e;
}
function fe(e, t, n) {
	let { min: r, max: i, f: a, width: o, height: s, data: c, background: l, weight: u } = e;
	for (let e = 0; e < 512; e++) {
		let d = t[0] + (e >> 6), f = t[1] + (e >> 3 & 7), p = t[2] + (e & 7);
		if (d < r[0] || f < r[1] || p < r[2] || d > i[0] || f > i[1] || p > i[2]) continue;
		let m = n[e];
		a === 1 ? c[d - r[0] + o * (f - r[1] + s * (p - r[2]))] = m : c[Math.floor((d - r[0]) / a) + o * (Math.floor((f - r[1]) / a) + s * Math.floor((p - r[2]) / a))] += (m - l) * u;
	}
}
function pe(e, t, n, r) {
	let { min: i, f: a, width: o, height: s, data: c, background: l, weight: u } = e;
	if (r === l) return;
	let d = [
		0,
		1,
		2
	].map((e) => Math.max(0, t[e] - i[e])), f = [
		0,
		1,
		2
	].map((r) => Math.min(e.size[r], t[r] + n - i[r]));
	if (a === 1) {
		for (let e = d[2]; e < f[2]; e++) for (let t = d[1]; t < f[1]; t++) c.fill(r, o * (t + s * e) + d[0], o * (t + s * e) + f[0]);
		return;
	}
	let [p, m, h] = [
		0,
		1,
		2
	].map((e) => {
		let t = [];
		for (let n = Math.floor(d[e] / a); n * a < f[e]; n++) t.push([n, Math.min(f[e], (n + 1) * a) - Math.max(d[e], n * a)]);
		return t;
	}), g = (r - l) * u;
	for (let [e, t] of h) for (let [n, r] of m) {
		let i = o * (n + s * e), a = g * r * t;
		for (let [e, t] of p) c[i + e] += a * t;
	}
}
var O = (e, t, n) => t[0] + n > e.min[0] && t[0] <= e.max[0] && t[1] + n > e.min[1] && t[1] <= e.max[1] && t[2] + n > e.min[2] && t[2] <= e.max[2];
function k(e, t) {
	let n = e.getUint32(t, !0) >>> 21;
	if (n !== c) throw Error(`NanoVDB: version ${n} is not read (ABI ${c} only)`);
}
function A(e, t) {
	let n = e.getBigUint64(t, !0);
	if (n > BigInt(2 ** 53 - 1)) throw Error("NanoVDB: a size past 2^53");
	return Number(n);
}
var j = (e, t) => [
	0,
	4,
	8
].map((n) => e.getInt32(t + n, !0)), M = (e, t, n) => String.fromCharCode(...e.subarray(t, t + n)), N = (e, t, n) => M(e, t, n).replace(/\0[\s\S]*$/, "");
function P(e, t) {
	if (t > e.length) throw Error(`NanoVDB: the file ends at byte ${e.length}, ${t} needed`);
}
// src/loaders/OpenVDB.js
var me = 1447313952, F = 1, he = 2, ge = 4, I = 222, L = 216, _e = 220, ve = 0, ye = 2, be = 3, R = 4, z = 5, B = 6, V = {
	float: 4,
	double: 8
}, xe = class {
	constructor(e) {
		this.bytes = e, this.view = new DataView(e.buffer, e.byteOffset, e.byteLength), this.pos = 0;
	}
	need(e) {
		if (this.pos + e > this.bytes.length) throw RangeError(`OpenVDB: the file ends ${this.pos + e - this.bytes.length} bytes early`);
	}
	u8() {
		return this.need(1), this.bytes[this.pos++];
	}
	u32() {
		this.need(4);
		let e = this.view.getUint32(this.pos, !0);
		return this.pos += 4, e;
	}
	i32() {
		this.need(4);
		let e = this.view.getInt32(this.pos, !0);
		return this.pos += 4, e;
	}
	i64() {
		this.need(8);
		let e = this.view.getBigInt64(this.pos, !0);
		return this.pos += 8, Number(e);
	}
	f64() {
		this.need(8);
		let e = this.view.getFloat64(this.pos, !0);
		return this.pos += 8, e;
	}
	take(e) {
		this.need(e);
		let t = this.bytes.subarray(this.pos, this.pos + e);
		return this.pos += e, t;
	}
	string() {
		return new TextDecoder().decode(this.take(this.u32()));
	}
	value(e) {
		this.need(e);
		let t = e === 8 ? this.view.getFloat64(this.pos, !0) : this.view.getFloat32(this.pos, !0);
		return this.pos += e, t;
	}
	coord() {
		return [
			this.i32(),
			this.i32(),
			this.i32()
		];
	}
};
function Se(e) {
	let t = new xe(e instanceof Uint8Array ? e : new Uint8Array(e));
	if (t.u32() !== me || t.u32() !== 0) throw Error("not an OpenVDB file");
	let n = t.u32();
	if (n < 213) throw Error(`OpenVDB file format ${n} is too old (213 or later is read)`);
	let r = [t.u32(), t.u32()];
	if (t.u8() === 0) throw Error("OpenVDB: a file written as a stream (no grid offsets) is not read");
	let i = F;
	n >= _e && n < I && (i = t.u8() ? F : 0), t.take(36);
	let a = Y(t), o = t.i32(), s = [];
	for (let e = 0; e < o; e++) {
		let e = t.string(), r = t.string(), a = r.endsWith("_HalfFloat");
		a && (r = r.slice(0, -10));
		let o = n >= L ? t.string() : "", c = t.i64(), l = t.i64(), u = t.i64();
		s.push(new Oe(t, {
			name: e.split("")[0],
			type: r,
			half: a,
			parent: o,
			gridPos: c,
			blockPos: l,
			endPos: u,
			version: n,
			compression: i
		})), t.pos = u;
	}
	return {
		version: n,
		library: r,
		metadata: a,
		grids: s
	};
}
function H(e) {
	let t = e instanceof Uint8Array ? e : new Uint8Array(e);
	return S(t) ? ce(t, { blosc: $ }) : Se(t);
}
var U = /^(temperature|temp)$/i, W = /^(flame|flames|fire|heat|emission)$/i;
function Ce(e, { name: t = "volume", maxVoxels: n } = {}) {
	let { grids: r, metadata: i, up: a } = H(e), o = K(r, t), s = G(o.density?.toVolumeGrid({ maxVoxels: n }) ?? null, o.glow?.toVolumeGrid({ maxVoxels: n }) ?? null);
	if (!s) throw Error(`VDB: "${t}" holds no voxel`);
	return J(s.grid, s.emission, o, t, {
		up: a ?? q(i),
		peak: o.glow?.maxValue() ?? 0
	});
}
function G(e, r) {
	if (!e && !r) return null;
	let i = e ?? new t({
		...r,
		data: new Float32Array(r.data.length),
		name: "density"
	});
	return {
		...n(i, r),
		factor: (e ?? r).factor
	};
}
function K(e, t = "volume") {
	let n = e.filter((e) => e.scalar && !e.parent && e.gridClass !== "level set"), r = n.find((e) => /^density$/i.test(e.name)) ?? n.find((e) => e.gridClass === "fog volume" && !U.test(e.name) && !W.test(e.name)) ?? null, i = n.find((e) => U.test(e.name)), a = i ?? n.find((e) => W.test(e.name)) ?? null;
	if (!r && !a) throw Error(`VDB: "${t}" has no density, temperature or flame grid (its grids: ${e.map((e) => `${e.name} (${e.valueType})`).join(", ")})`);
	return {
		density: r,
		glow: a,
		blackbody: !!i
	};
}
function we(e, { density: t, emission: n, maxVoxels: r, maxSide: i, factor: a = 1 }) {
	let { grids: o } = H(e), s = (e) => e ? o.find((t) => t.name === e)?.toVolumeGrid({
		maxVoxels: r,
		maxSide: i,
		factor: a
	}) ?? null : null;
	return G(s(t), s(n)) ?? {
		grid: null,
		emission: null,
		factor: a
	};
}
var Te = /houdini|maya|bifrost|katana|clarisse|nuke/i, q = (e) => Te.test(e?.creator ?? "") ? "y" : "z", Ee = (e) => e > 100 ? 1 : e > 0 ? Math.min(Math.max(1e3, 2500 / e), 4500 / e) : 1e3;
function J(n, r, a, o, { up: s = "y", peak: c = r?.max ?? 0 } = {}) {
	let l = new e(n);
	l.name = o, s === "z" && (l.rotation.x = -Math.PI / 2), a.glow && (l.emissionGrid = r ?? new t({
		...n,
		data: new Float32Array(n.data.length)
	}), l.emissionStrength = 1, l.blackbody = a.blackbody, l.blackbody ? l.temperature = Ee(c) : l.emissionColor.setRGB(1, .35, .08));
	let u = new i();
	return u.name = o, u.add(l);
}
function Y(e) {
	let t = {}, n = e.i32();
	for (let r = 0; r < n; r++) {
		let n = e.string(), r = e.string(), i = e.u32(), a = e.pos + i, o = e.view, s = e.pos;
		switch (r) {
			case "string":
				t[n] = new TextDecoder().decode(e.take(i));
				break;
			case "bool":
				t[n] = e.bytes[s] !== 0;
				break;
			case "int32":
				t[n] = o.getInt32(s, !0);
				break;
			case "int64":
				t[n] = Number(o.getBigInt64(s, !0));
				break;
			case "float":
				t[n] = o.getFloat32(s, !0);
				break;
			case "double":
				t[n] = o.getFloat64(s, !0);
				break;
			case "vec3i":
				t[n] = [
					0,
					4,
					8
				].map((e) => o.getInt32(s + e, !0));
				break;
			case "vec3s":
				t[n] = [
					0,
					4,
					8
				].map((e) => o.getFloat32(s + e, !0));
				break;
			case "vec3d": t[n] = [
				0,
				8,
				16
			].map((e) => o.getFloat64(s + e, !0));
		}
		e.pos = a;
	}
	return t;
}
function De(e) {
	let t = e.string(), n = () => [
		e.f64(),
		e.f64(),
		e.f64()
	], r = new a();
	if (t === "UniformScaleMap" || t === "ScaleMap") {
		let e = n();
		for (let e = 0; e < 4; e++) n();
		return r.makeScale(...e);
	}
	if (t === "UniformScaleTranslateMap" || t === "ScaleTranslateMap") {
		let e = n(), t = n();
		for (let e = 0; e < 4; e++) n();
		return r.makeScale(...t).setPosition(...e);
	}
	if (t === "TranslationMap") return r.makeTranslation(...n());
	if (t === "AffineMap" || t === "UnitaryMap") {
		let t = Array.from({ length: 16 }, () => e.f64());
		return r.set(t[0], t[4], t[8], t[12], t[1], t[5], t[9], t[13], t[2], t[6], t[10], t[14], t[3], t[7], t[11], t[15]);
	}
	throw Error(`OpenVDB: the ${t} transform is not read (linear maps only)`);
}
var X = (e, t) => e[t >> 3] >> (t & 7) & 1;
function Z(e) {
	let t = 0;
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		for (; r;) r &= r - 1, t++;
	}
	return t;
}
var Oe = class {
	constructor(e, t) {
		Object.assign(this, t), this._reader = e;
		let n = t.type.match(/^Tree_(\w+?)((?:_\d+)+)$/);
		this.valueType = n?.[1] ?? t.type, this.levels = n ? n[2].slice(1).split("_").map(Number) : [], this.scalar = this.valueType in V && this.levels.length > 0, e.pos = t.gridPos, this.compression = t.version >= I ? e.u32() : t.compression, this.metadata = Y(e), this.transform = t.version >= L ? De(e) : null, this._topology = e.pos;
	}
	get gridClass() {
		return this.metadata.class ?? "unknown";
	}
	get recordedBox() {
		let { file_bbox_min: e, file_bbox_max: t } = this.metadata;
		return e && t && e.every((e, n) => e <= t[n]) ? {
			min: e,
			max: t
		} : null;
	}
	toVolumeGrid({ maxVoxels: e = 2 ** 27, maxSide: n = 2048, factor: r = 1 } = {}) {
		if (!this.scalar) throw Error(`OpenVDB: grid "${this.name}" holds ${this.valueType} values; scalar grids only`);
		if (this.parent) throw Error(`OpenVDB: grid "${this.name}" is an instance of "${this.parent}"; instanced grids are not read`);
		let i = this._readTopology(), o = this._box(i);
		if (!o) return null;
		let s = [
			0,
			1,
			2
		].map((e) => o.max[e] - o.min[e] + 1), c = r;
		for (; s.reduce((e, t) => e * Math.ceil(t / c), 1) > e || Math.max(...s) / c > n;) c *= 2;
		let [l, u, d] = s.map((e) => Math.ceil(e / c)), f = new Float32Array(l * u * d);
		i.background !== 0 && f.fill(i.background);
		let p = 1 / (c * c * c), m = (e, t, n) => {
			let r = e.map((e, t) => Math.max(e, o.min[t])), a = t.map((e, t) => Math.min(e, o.max[t]));
			if (!r.some((e, t) => e > a[t])) for (let e = r[2]; e <= a[2]; e++) for (let t = r[1]; t <= a[1]; t++) {
				let s = l * (Math.floor((t - o.min[1]) / c) + u * Math.floor((e - o.min[2]) / c));
				for (let e = r[0]; e <= a[0]; e++) {
					let t = s + Math.floor((e - o.min[0]) / c);
					c === 1 ? f[t] = n : f[t] += (n - i.background) * p;
				}
			}
		};
		for (let e of i.tiles) e.value !== i.background && m(e.min, e.max, e.value);
		let h = 1 << this.levels[this.levels.length - 1], g = this.levels[this.levels.length - 1];
		this._eachLeaf(i, (e, t) => {
			if (e.every((e, t) => e + h - 1 >= o.min[t] && e <= o.max[t])) for (let n = 0; n < t.length; n++) {
				let r = e[0] + (n >> 2 * g), a = e[1] + (n >> g & h - 1), s = e[2] + (n & h - 1);
				if (r < o.min[0] || a < o.min[1] || s < o.min[2] || r > o.max[0] || a > o.max[1] || s > o.max[2]) continue;
				let d = Math.floor((r - o.min[0]) / c) + l * (Math.floor((a - o.min[1]) / c) + u * Math.floor((s - o.min[2]) / c));
				c === 1 ? f[d] = t[n] : f[d] += (t[n] - i.background) * p;
			}
		});
		let _ = (c - 1) / 2, v = new a().makeScale(c, c, c).setPosition(o.min[0] + _, o.min[1] + _, o.min[2] + _), y = (this.transform ?? new a()).clone().multiply(v), b = new t({
			width: l,
			height: u,
			depth: d,
			data: f,
			transform: y,
			name: this.name
		});
		return b.factor = c, b;
	}
	maxValue() {
		let e = this._readTopology(), t = e.leaves.length || e.tiles.length ? -Infinity : e.background;
		for (let n of e.tiles) t = Math.max(t, n.value);
		return this._eachLeaf(e, (e, n) => {
			for (let e = 0; e < n.length; e++) n[e] > t && (t = n[e]);
		}), t;
	}
	_eachLeaf(e, t) {
		let n = this._reader;
		n.pos = e.buffers;
		let r = (1 << this.levels[this.levels.length - 1]) ** 3;
		for (let i of e.leaves) {
			let a = n.take(r / 8);
			this.version < I && (n.coord(), n.u8()), t(i, this._values(n, r, a, e.background));
		}
	}
	_readTopology() {
		let e = this._reader;
		e.pos = this._topology, e.i32();
		let t = V[this.valueType], n = e.value(t), r = e.u32(), i = e.u32(), a = {
			background: n,
			tiles: [],
			leaves: [],
			buffers: 0
		}, o = this.levels.map((e, t) => this.levels.slice(t).reduce((e, t) => e + t, 0)), s = 1 << o[0];
		for (let n = 0; n < r; n++) {
			let n = e.coord(), r = e.value(t), i = e.u8() !== 0;
			i && a.tiles.push({
				min: n,
				max: n.map((e) => e + s - 1),
				value: r,
				active: i
			});
		}
		let c = (t, r) => {
			let i = this.levels[r];
			if (r === this.levels.length - 1) {
				e.take((1 << 3 * i) / 8), a.leaves.push(t);
				return;
			}
			let s = 1 << 3 * i, l = e.take(s / 8), u = e.take(s / 8), d = this.version < I ? s - Z(l) : s, f = this._values(e, d, u, n), p = d === s ? f : new Float64Array(s);
			if (d !== s) for (let e = 0, t = 0; e < s; e++) X(l, e) || (p[e] = f[t++]);
			let m = o[r + 1], h = (e) => [
				t[0] + (e >> 2 * i << m),
				t[1] + ((e >> i & (1 << i) - 1) << m),
				t[2] + ((e & (1 << i) - 1) << m)
			];
			for (let e = 0; e < s; e++) {
				if (X(l, e) || !X(u, e)) continue;
				let t = h(e);
				a.tiles.push({
					min: t,
					max: t.map((e) => e + (1 << m) - 1),
					value: p[e],
					active: !0
				});
			}
			for (let e = 0; e < s; e++) X(l, e) && c(h(e), r + 1);
		};
		for (let t = 0; t < i; t++) c(e.coord(), 0);
		return a.buffers = e.pos, a;
	}
	_box(e) {
		let { file_bbox_min: t, file_bbox_max: n } = this.metadata;
		if (t && n && t.every((e, t) => e <= n[t])) return {
			min: t,
			max: n
		};
		let r = 1 << this.levels[this.levels.length - 1], i = [
			Infinity,
			Infinity,
			Infinity
		], a = [
			-Infinity,
			-Infinity,
			-Infinity
		];
		for (let t of e.leaves) for (let e = 0; e < 3; e++) i[e] = Math.min(i[e], t[e]), a[e] = Math.max(a[e], t[e] + r - 1);
		for (let t of e.tiles) for (let e = 0; e < 3; e++) i[e] = Math.min(i[e], t.min[e]), a[e] = Math.max(a[e], t.max[e]);
		return i[0] <= a[0] ? {
			min: i,
			max: a
		} : null;
	}
	_values(e, t, n, r) {
		let i = V[this.valueType], a = this.version >= I ? e.u8() : B, o = a === ve ? r : -r, s = r;
		(a === ye || a === R || a === z) && (o = e.value(i)), a === z && (s = e.value(i));
		let c = a === be || a === R || a === z ? e.take(t / 8) : null, l = this.compression & he && a !== B && this.version >= I ? Z(n) : t, u = this.half ? 2 : i, d = this.half && l === 0 ? /* @__PURE__ */ new Uint8Array() : ke(e, l * u, this.compression), f = new DataView(d.buffer, d.byteOffset, d.byteLength), p = this.half ? (e) => Ae(f.getUint16(e * 2, !0)) : i === 8 ? (e) => f.getFloat64(e * 8, !0) : (e) => f.getFloat32(e * 4, !0), m = new Float64Array(t);
		if (l === t) {
			for (let e = 0; e < t; e++) m[e] = p(e);
			return m;
		}
		for (let e = 0, r = 0; e < t; e++) m[e] = X(n, e) ? p(r++) : c && X(c, e) ? s : o;
		return m;
	}
};
function ke(e, t, n) {
	if (!(n & 5)) return e.take(t);
	let r = e.i64();
	if (r <= 0) {
		if (-r !== t) throw Error(`OpenVDB: ${-r} bytes stored where ${t} were expected`);
		return e.take(-r);
	}
	let i = e.take(r), a = n & ge ? $(i) : o(i, { out: new Uint8Array(t) });
	if (a.length !== t) throw Error(`OpenVDB: ${a.length} bytes unpacked where ${t} were expected`);
	return a;
}
var Q = /* @__PURE__ */ new Float32Array(65536);
for (let e = 0; e < 65536; e++) {
	let t = e & 32768 ? -1 : 1, n = e >> 10 & 31, r = e & 1023;
	Q[e] = t * (n === 0 ? r * 2 ** -24 : n === 31 ? r ? NaN : Infinity : (1 + r / 1024) * 2 ** (n - 15));
}
var Ae = (e) => Q[e];
function $(e) {
	let t = new DataView(e.buffer, e.byteOffset, e.byteLength), n = e[2], r = e[3], i = t.getUint32(4, !0), a = t.getUint32(8, !0), s = new Uint8Array(i);
	if (n & 2) return s.set(e.subarray(16, 16 + i)), s;
	if (n & 4) throw Error("Blosc: bit shuffle is not read");
	let c = n >> 5;
	if (c !== 1 && c !== 3) throw Error(`Blosc: compressor ${[
		"blosclz",
		"lz4",
		"snappy",
		"zlib",
		"zstd"
	][c] ?? c} is not read`);
	let l = Math.ceil(i / a), u = i % a, d = n & 1 && r > 1, f = d ? new Uint8Array(a) : null;
	for (let i = 0; i < l; i++) {
		let p = i === l - 1 && u > 0, m = p ? u : a, h = !(n & 16) && !p && r <= 16 && m / r >= 128 ? r : 1, g = m / h, _ = d ? f : s.subarray(i * a, i * a + m), v = t.getInt32(16 + 4 * i, !0);
		for (let n = 0; n < h; n++) {
			let r = t.getInt32(v, !0);
			v += 4;
			let i = _.subarray(n * g, (n + 1) * g);
			r === g ? i.set(e.subarray(v, v + r)) : c === 1 ? je(e, v, v + r, i) : i.set(o(e.subarray(v, v + r), { out: new Uint8Array(g) })), v += r;
		}
		if (d) {
			let e = s.subarray(i * a, i * a + m), t = Math.floor(m / r);
			for (let n = 0; n < t; n++) for (let i = 0; i < r; i++) e[n * r + i] = f[i * t + n];
			for (let n = t * r; n < m; n++) e[n] = f[n];
		}
	}
	return s;
}
function je(e, t, n, r) {
	let i = t, a = 0;
	for (; i < n;) {
		let t = e[i++], o = t >> 4;
		if (o === 15) for (let t = 255; t === 255;) o += t = e[i++];
		for (let t = 0; t < o; t++) r[a++] = e[i++];
		if (i >= n) break;
		let s = e[i] | e[i + 1] << 8;
		i += 2;
		let c = (t & 15) + 4;
		if ((t & 15) == 15) for (let t = 255; t === 255;) c += t = e[i++];
		for (let e = a - s, t = 0; t < c; t++) r[a++] = r[e++];
	}
	if (a !== r.length) throw Error(`LZ4: ${a} bytes unpacked where ${r.length} were expected`);
}
export { K as pickGrids, H as readVDB, we as readVolumeFrame, q as upAxisOf, Ce as volumeFromOpenVDB, J as volumeGroup };
