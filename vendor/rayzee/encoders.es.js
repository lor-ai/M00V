// src/output/ImageEncoders.js
var e = Object.freeze({
	png: {
		mimeType: "image/png",
		extension: "png"
	},
	jpeg: {
		mimeType: "image/jpeg",
		extension: "jpg"
	},
	webp: {
		mimeType: "image/webp",
		extension: "webp"
	},
	exr: {
		mimeType: "image/x-exr",
		extension: "exr"
	},
	hdr: {
		mimeType: "image/vnd.radiance",
		extension: "hdr"
	},
	heic: {
		mimeType: "image/heic",
		extension: "heic"
	},
	avif: {
		mimeType: "image/avif",
		extension: "avif"
	}
}), t = 65504, n = /*@__PURE__*/ (() => {
	let e = /* @__PURE__ */ new Uint32Array(256);
	for (let t = 0; t < 256; t++) {
		let n = t;
		for (let e = 0; e < 8; e++) n = n & 1 ? 3988292384 ^ n >>> 1 : n >>> 1;
		e[t] = n >>> 0;
	}
	return e;
})();
function r(e, t = 0) {
	let r = ~t;
	for (let t = 0; t < e.length; t++) r = n[(r ^ e[t]) & 255] ^ r >>> 8;
	return ~r >>> 0;
}
var i = 1 << 19;
async function a(e) {
	let t = new CompressionStream("deflate"), n = t.writable.getWriter(), r = new Response(t.readable).arrayBuffer(), a = c();
	for (let t = 0; t < e.length; t += i) await n.write(e.subarray(t, t + i)), await a();
	return await n.close(), new Uint8Array(await r);
}
var o = (e) => new TextEncoder().encode(e), s = 16;
function c() {
	let e = performance.now();
	return async () => {
		performance.now() - e < s || (await new Promise((e) => setTimeout(e, 0)), e = performance.now());
	};
}
var l = new Uint8Array([
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
]), u = 1 << 18;
function d(e, t) {
	let n = new Uint8Array(12 + t.length), i = new DataView(n.buffer);
	i.setUint32(0, t.length);
	for (let t = 0; t < 4; t++) n[4 + t] = e.charCodeAt(t);
	return n.set(t, 8), i.setUint32(8 + t.length, r(n.subarray(4, 8 + t.length))), n;
}
function f(e, t) {
	let n = String(e).replace(/[^\x20-\x7E]/g, "").slice(0, 79) || "Comment", r = o(String(t)), i = new Uint8Array(n.length + 5 + r.length);
	for (let e = 0; e < n.length; e++) i[e] = n.charCodeAt(e);
	return i.set(r, n.length + 5), d("iTXt", i);
}
async function p({ data: t, width: n, height: r, alpha: i = !0, colorSpace: s = "srgb", text: p = {} }) {
	let m = t instanceof Uint16Array, h = i ? 4 : 3, g = h * (m ? 2 : 1), _ = n * g, v = new Uint8Array(r * (_ + 1)), y = m ? null : new Uint8Array(t.buffer, t.byteOffset, t.byteLength), b = new Uint8Array(_), x = new Uint8Array(_), S = c();
	for (let e = 0; e < r; e++) {
		if (!m && i) x.set(y.subarray(e * _, (e + 1) * _));
		else {
			let r = 0;
			for (let i = 0, a = e * n * 4; i < n; i++, a += 4) for (let e = 0; e < h; e++) m ? (x[r++] = t[a + e] >>> 8, x[r++] = t[a + e] & 255) : x[r++] = y[a + e];
		}
		let r = e * (_ + 1);
		v[r] = 4;
		for (let e = 0; e < _; e++) {
			let t = e >= g ? x[e - g] : 0, n = b[e], i = e >= g ? b[e - g] : 0, a = n > i ? n - i : i - n, o = t > i ? t - i : i - t, s = t + n > i + i ? t + n - i - i : i + i - t - n;
			v[r + 1 + e] = x[e] - (a <= o && a <= s ? t : o <= s ? n : i);
		}
		[b, x] = [x, b], await S();
	}
	let C = /* @__PURE__ */ new Uint8Array(13), w = new DataView(C.buffer);
	w.setUint32(0, n), w.setUint32(4, r), C[8] = m ? 16 : 8, C[9] = i ? 6 : 2;
	let T = [l, d("IHDR", C)];
	if (s === "display-p3") {
		T.push(d("cICP", new Uint8Array([
			12,
			13,
			0,
			1
		])));
		let e = o("Display P3"), t = await a(O()), n = new Uint8Array(e.length + 2 + t.length);
		n.set(e), n.set(t, e.length + 2), T.push(d("iCCP", n));
	} else T.push(d("sRGB", new Uint8Array([0])));
	for (let [e, t] of Object.entries(p)) T.push(f(e, t));
	let E = await a(v);
	for (let e = 0; e < E.length; e += u) T.push(d("IDAT", E.subarray(e, e + u))), await S();
	return T.push(d("IEND", /* @__PURE__ */ new Uint8Array())), new Blob(T, { type: e.png.mimeType });
}
var m = [
	63190,
	65536,
	54061
], h = [
	.8951,
	.2664,
	-.1614,
	-.7502,
	1.7135,
	.0367,
	.0389,
	-.0685,
	1.0296
], g = (e, t) => Array.from({ length: 9 }, (n, r) => {
	let i = Math.floor(r / 3), a = r % 3;
	return e[i * 3] * t[a] + e[i * 3 + 1] * t[3 + a] + e[i * 3 + 2] * t[6 + a];
});
function _(e) {
	let [t, n, r, i, a, o, s, c, l] = e, u = a * l - o * c, d = -(i * l - o * s), f = i * c - a * s, p = t * u + n * d + r * f;
	return [
		u,
		-(n * l - r * c),
		n * o - r * a,
		d,
		t * l - r * s,
		-(t * o - r * i),
		f,
		-(t * c - n * s),
		t * a - n * i
	].map((e) => e / p);
}
var v = (e, t) => [
	e / t,
	1,
	(1 - e - t) / t
];
function y([e, t, n, r, i, a], [o, s]) {
	let [c, l, u] = [
		v(e, t),
		v(n, r),
		v(i, a)
	], d = [
		c[0],
		l[0],
		u[0],
		c[1],
		l[1],
		u[1],
		c[2],
		l[2],
		u[2]
	], f = v(o, s), p = _(d), m = [
		0,
		1,
		2
	].map((e) => p[e * 3] * f[0] + p[e * 3 + 1] * f[1] + p[e * 3 + 2] * f[2]);
	return d.map((e, t) => e * m[t % 3]);
}
function b(e, t) {
	let n = (e) => [
		0,
		1,
		2
	].map((t) => h[t * 3] * e[0] + h[t * 3 + 1] * e[1] + h[t * 3 + 2] * e[2]), r = n(e), i = n(t), a = [
		i[0] / r[0],
		0,
		0,
		0,
		i[1] / r[1],
		0,
		0,
		0,
		i[2] / r[2]
	];
	return g(_(h), g(a, h));
}
var x = {
	primaries: [
		.68,
		.32,
		.265,
		.69,
		.15,
		.06
	],
	white: [.3127, .329]
}, S = [.3127, .329], C = Object.freeze({
	srgb: [
		.64,
		.33,
		.3,
		.6,
		.15,
		.06,
		...S
	],
	"display-p3": [...x.primaries, ...x.white]
}), w = [.32168, .33767], T = [
	{
		primaries: [
			.64,
			.33,
			.3,
			.6,
			.15,
			.06
		],
		white: S
	},
	{
		primaries: [
			.708,
			.292,
			.17,
			.797,
			.131,
			.046
		],
		white: S
	},
	x,
	{
		primaries: [
			.7347,
			.2653,
			0,
			1,
			1e-4,
			-.077
		],
		white: w
	},
	{
		primaries: [
			.713,
			.293,
			.165,
			.83,
			.128,
			.044
		],
		white: w
	},
	{
		primaries: [
			.8,
			.3177,
			.18,
			.9,
			.065,
			-.0805
		],
		white: S
	}
];
function E(e) {
	let t = v(...S);
	for (let { primaries: n, white: r } of T) {
		let i = g(b(v(...r), t), y(n, r));
		if ([
			0,
			1,
			2
		].flatMap((e) => {
			let t = i[e] + i[3 + e] + i[6 + e];
			return [i[e] / t, i[3 + e] / t];
		}).every((t, n) => Math.abs(t - e[n]) < .002)) return [...n, ...r];
	}
	return e;
}
var D = null;
function O() {
	if (D) return D;
	let e = b(v(...x.white), m.map((e) => e / 65536)), t = g(e, y(x.primaries, x.white)), n = (e) => Math.round(e * 65536), r = (e) => {
		let t = [...e].map((e) => e.charCodeAt(0)), n = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(28 + t.length * 2));
		return [
			1835824483,
			0,
			1,
			12,
			1701729619,
			t.length * 2,
			28
		].forEach((e, t) => n.setUint32(t * 4, e)), t.forEach((e, t) => n.setUint16(28 + t * 2, e)), n;
	}, i = (e) => {
		let t = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(20));
		return t.setUint32(0, 1482250784), e.forEach((e, n) => t.setInt32(8 + n * 4, e)), t;
	}, a = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(32));
	a.setUint32(0, 1885434465), a.setUint16(8, 3), [
		2.4,
		1 / 1.055,
		.055 / 1.055,
		1 / 12.92,
		.04045
	].forEach((e, t) => a.setInt32(12 + t * 4, n(e)));
	let o = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(44));
	o.setUint32(0, 1936077618), e.forEach((e, t) => o.setInt32(8 + t * 4, n(e)));
	let s = (e) => i([
		t[e],
		t[3 + e],
		t[6 + e]
	].map(n)), c = a, l = [
		["desc", r("Display P3")],
		["cprt", r("No copyright, use freely")],
		["wtpt", i(m)],
		["rXYZ", s(0)],
		["gXYZ", s(1)],
		["bXYZ", s(2)],
		["rTRC", c],
		["gTRC", c],
		["bTRC", c],
		["chad", o]
	], u = (e) => e + 3 & -4, d = 132 + l.length * 12, f = /* @__PURE__ */ new Map(), p = l.map(([e, t]) => (f.has(t) || (f.set(t, d), d += u(t.byteLength)), [
		e,
		f.get(t),
		t.byteLength
	])), h = new Uint8Array(d), _ = new DataView(h.buffer), S = (e, t) => {
		for (let n = 0; n < 4; n++) h[e + n] = t.charCodeAt(n);
	};
	_.setUint32(0, d), _.setUint32(8, 70254592), S(12, "mntr"), S(16, "RGB "), S(20, "XYZ "), [
		2026,
		1,
		1,
		0,
		0,
		0
	].forEach((e, t) => _.setUint16(24 + t * 2, e)), S(36, "acsp"), m.forEach((e, t) => _.setInt32(68 + t * 4, e)), _.setUint32(128, l.length), p.forEach(([e, t, n], r) => {
		S(132 + r * 12, e), _.setUint32(136 + r * 12, t), _.setUint32(140 + r * 12, n);
	});
	for (let [e, t] of f) h.set(new Uint8Array(e.buffer), t);
	return D = h, h;
}
var ee = {
	half: 1,
	float: 2
}, te = {
	none: 0,
	zip: 3
}, ne = 16;
function k(e) {
	let t = e >>> 16 & 32768, n = (e >>> 23 & 255) - 112, r = e & 8388607;
	if (n <= 0) {
		if (n < -10) return t;
		r |= 8388608;
		let e = 14 - n, i = r >>> e, a = r & (1 << e) - 1, o = 1 << e - 1;
		return (a > o || a === o && i & 1) && i++, t | i;
	}
	let i = n << 10 | r >>> 13, a = r & 8191;
	return (a > 4096 || a === 4096 && i & 1) && i++, t | Math.min(i, 31743);
}
var re = typeof Float16Array == "function" ? class {
	constructor(e) {
		this.values = new Float16Array(e), this.bytes = new Uint8Array(this.values.buffer);
	}
	set(e, t) {
		this.values[e] = t;
	}
} : class {
	constructor(e) {
		this.bits = new Uint16Array(e), this.bytes = new Uint8Array(this.bits.buffer), this._f = /* @__PURE__ */ new Float32Array(1), this._u = new Uint32Array(this._f.buffer);
	}
	set(e, t) {
		this._f[0] = t, this.bits[e] = k(this._u[0]);
	}
}, ie = class {
	constructor(e) {
		this.values = new Float32Array(e), this.bytes = new Uint8Array(this.values.buffer);
	}
	set(e, t) {
		this.values[e] = t;
	}
};
function A(e, t, n) {
	let r = o(e), i = o(t), a = new Uint8Array(r.length + i.length + 6 + n.length);
	return a.set(r), a.set(i, r.length + 1), new DataView(a.buffer).setUint32(r.length + i.length + 2, n.length, !0), a.set(n, r.length + i.length + 6), a;
}
function j(e, t) {
	let n = new Uint8Array(t);
	return e(new DataView(n.buffer)), n;
}
function M(e, t) {
	let n = Array(16);
	for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) {
		let a = 0;
		for (let n = 0; n < 4; n++) a += e[n * 4 + i] * t[r * 4 + n];
		n[r * 4 + i] = a;
	}
	return n;
}
var ae = [
	.5,
	0,
	0,
	0,
	0,
	-.5,
	0,
	0,
	0,
	0,
	1,
	0,
	.5,
	.5,
	0,
	1
];
function oe(e, t) {
	let n = Array.from(e, (e, t) => t % 4 == 2 ? 0 - e : e);
	return t ? {
		worldToCamera: n,
		worldToNDC: M(ae, M(t, e))
	} : { worldToCamera: n };
}
async function se({ width: n, height: r, channels: i, compression: a = "zip", chromaticities: s = null, text: l = {}, matrices: u = {} }) {
	let d = [...i].sort((e, t) => e.name < t.name ? -1 : +(e.name > t.name)), f = d.map((e) => e.type === "float" ? 4 : 2), p = f.reduce((e, t) => e + t * n, 0), m = a === "zip" ? ne : 1, h = Math.ceil(r / m), g = d.map((e) => o(e.name)), _ = new Uint8Array(g.reduce((e, t) => e + t.length + 17, 1)), v = 0;
	d.forEach((e, t) => {
		_.set(g[t], v), v += g[t].length + 1;
		let n = new DataView(_.buffer, v, 16);
		n.setInt32(0, ee[e.type ?? "half"], !0), n.setInt32(8, 1, !0), n.setInt32(12, 1, !0), v += 16;
	});
	let y = j((e) => [
		0,
		0,
		n - 1,
		r - 1
	].forEach((t, n) => e.setInt32(n * 4, t, !0)), 16), b = [
		A("channels", "chlist", _),
		A("compression", "compression", new Uint8Array([te[a]])),
		A("dataWindow", "box2i", y),
		A("displayWindow", "box2i", y),
		A("lineOrder", "lineOrder", new Uint8Array([0])),
		A("pixelAspectRatio", "float", j((e) => e.setFloat32(0, 1, !0), 4)),
		A("screenWindowCenter", "v2f", /* @__PURE__ */ new Uint8Array(8)),
		A("screenWindowWidth", "float", j((e) => e.setFloat32(0, 1, !0), 4))
	];
	s && b.push(A("chromaticities", "chromaticities", j((e) => s.forEach((t, n) => e.setFloat32(n * 4, t, !0)), 32)));
	for (let [e, t] of Object.entries(l)) b.push(A(e, "string", o(String(t))));
	for (let [e, t] of Object.entries(u)) {
		if (t?.length !== 16) throw Error(`encodeEXR: matrix "${e}" needs 16 numbers`);
		b.push(A(e, "m44f", j((e) => Array.from(t, (t, n) => e.setFloat32(n * 4, t, !0)), 64)));
	}
	let x = d.map((e) => e.type === "float" ? new ie(n) : new re(n)), S = (e) => {
		let i = e * m, a = Math.min(m, r - i), o = new Uint8Array(a * p), s = 0;
		for (let e = i; e < i + a; e++) d.forEach((r, i) => {
			let a = r.stride ?? 1, c = r.data, l = x[i], u = e * n * a + (r.offset ?? 0);
			if (r.type === "float") for (let e = 0; e < n; e++, u += a) l.set(e, c[u]);
			else for (let e = 0; e < n; e++, u += a) {
				let n = c[u];
				l.set(e, n > t ? t : n < -65504 ? -65504 : n === n ? n : 0);
			}
			o.set(l.bytes.subarray(0, n * f[i]), s), s += n * f[i];
		});
		return o;
	}, C = Array(h), w = [], T = c();
	for (let e = 0; e < h; e++) {
		await T();
		let t = S(e);
		a === "zip" ? (w.push(ce(t).then((n) => {
			C[e] = n.length < t.length ? n : t;
		})), w.length >= 16 && await Promise.all(w.splice(0))) : C[e] = t;
	}
	await Promise.all(w);
	let E = 8 + b.reduce((e, t) => e + t.length, 0) + 1, D = [...d.map((e) => e.name), ...Object.keys(l)].some((e) => o(e).length > 31), O = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(h * 8)), k = [
		j((e) => {
			e.setUint32(0, 20000630, !0), e.setUint32(4, D ? 1026 : 2, !0);
		}, 8),
		...b,
		/* @__PURE__ */ new Uint8Array(1),
		O
	], M = E + h * 8;
	return C.forEach((e, t) => {
		O.setBigUint64(t * 8, BigInt(M), !0), k.push(j((n) => {
			n.setInt32(0, t * m, !0), n.setInt32(4, e.length, !0);
		}, 8), e), M += 8 + e.length;
	}), new Blob(k, { type: e.exr.mimeType });
}
async function ce(e) {
	let t = e.length, n = new Uint8Array(t);
	for (let r = 0, i = 0, a = t + 1 >> 1; r < t;) n[i++] = e[r++], r < t && (n[a++] = e[r++]);
	let r = n[0];
	for (let e = 1; e < t; e++) {
		let t = n[e] - r + 384;
		r = n[e], n[e] = t;
	}
	return a(n);
}
function le(e, t, n) {
	let r = e.length, i = 0;
	for (; i < r;) {
		let a = 1;
		for (; i + a < r && a < 127 && e[i + a] === e[i];) a++;
		if (a > 2) {
			t[n++] = 128 + a, t[n++] = e[i], i += a;
			continue;
		}
		let o = 0;
		for (; i + o < r && o < 128;) {
			let t = i + o;
			if (t + 2 < r && e[t] === e[t + 1] && e[t] === e[t + 2]) break;
			o++;
		}
		t[n++] = o;
		for (let r = 0; r < o; r++) t[n++] = e[i + r];
		i += o;
	}
	return n;
}
async function ue({ data: t, width: n, height: r, chromaticities: i = null, text: a = {} }) {
	let s = ["#?RADIANCE"];
	for (let [e, t] of Object.entries(a)) s.push(`# ${e}: ${String(t).replace(/\s+/g, " ")}`);
	s.push("FORMAT=32-bit_rle_rgbe"), i && s.push(`PRIMARIES= ${i.map((e) => e.toFixed(4)).join(" ")}`);
	let l = o(`${s.join("\n")}\n\n-Y ${r} +X ${n}\n`), u = [
		0,
		1,
		2,
		3
	].map(() => new Uint8Array(n)), d = n < 8 || n > 32767, f = new Uint8Array(r * (d ? n * 4 : 4 + n * 5)), p = c(), m = 0;
	for (let e = 0; e < r; e++) {
		await p();
		for (let r = 0, i = e * n * 4; r < n; r++, i += 4) {
			let e = Math.max(0, t[i] || 0), n = Math.max(0, t[i + 1] || 0), a = Math.max(0, t[i + 2] || 0), o = Math.max(e, n, a);
			if (o < 1e-32) {
				u[0][r] = u[1][r] = u[2][r] = u[3][r] = 0;
				continue;
			}
			let s = Math.ceil(Math.log2(o) + 1e-9), c = 256 / 2 ** s;
			u[0][r] = Math.min(255, e * c), u[1][r] = Math.min(255, n * c), u[2][r] = Math.min(255, a * c), u[3][r] = s + 128;
		}
		if (d) for (let e = 0; e < n; e++) for (let t = 0; t < 4; t++) f[m++] = u[t][e];
		else {
			f.set([
				2,
				2,
				n >> 8,
				n & 255
			], m), m += 4;
			for (let e of u) m = le(e, f, m);
		}
	}
	return new Blob([l, f.subarray(0, m)], { type: e.hdr.mimeType });
}
function de() {
	return typeof OffscreenCanvas == "function" && typeof ImageData == "function";
}
async function N({ data: t, width: n, height: r, colorSpace: i = "srgb", format: a, quality: s = .92, text: c = {} }) {
	if (!de()) throw Error(`${a} needs OffscreenCanvas, which this platform lacks; save as png, exr or hdr`);
	let l = new OffscreenCanvas(n, r), u = t instanceof Uint8ClampedArray ? t : new Uint8ClampedArray(t.buffer, t.byteOffset, t.byteLength);
	l.getContext("2d", { colorSpace: i }).putImageData(new ImageData(u, n, r, { colorSpace: i }), 0, 0);
	let d = await l.convertToBlob({
		type: e[a].mimeType,
		quality: s
	});
	if (a !== "jpeg" || !Object.keys(c).length) return d;
	let f = o(Object.entries(c).map(([e, t]) => `${e}: ${t}`).join("\n")).subarray(0, 65533), p = new Uint8Array(4 + f.length);
	return p.set([
		255,
		254,
		f.length + 2 >> 8,
		f.length + 2 & 255
	]), p.set(f, 4), new Blob([
		d.slice(0, 2),
		p,
		d.slice(2)
	], { type: d.type });
}
var P = 1 / 64, F = "http://ns.adobe.com/xap/1.0/", I = "urn:iso:std:iso:ts:21496:-1", L = 1e6;
function R(e) {
	let t = [], n = 2;
	for (; n + 4 <= e.length && e[n] === 255 && e[n + 1] !== 218;) {
		let r = e[n + 2] << 8 | e[n + 3];
		t.push(e.subarray(n, n + 2 + r)), n += 2 + r;
	}
	return {
		segments: t,
		scan: e.subarray(n)
	};
}
function z(e, ...t) {
	let n = t.reduce((e, t) => e + t.length, 2), r = new Uint8Array(2 + n);
	r.set([
		255,
		e,
		n >> 8,
		n & 255
	]);
	let i = 4;
	for (let e of t) r.set(e, i), i += e.length;
	return r;
}
var B = (e, t) => [o(`${e}\0`), t], fe = (e) => e[1] === 226 && String.fromCharCode(...e.subarray(4, 15)) === "ICC_PROFILE";
function pe(e, t = "") {
	return `<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Adobe XMP Core 5.1.2"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:hdrgm="http://ns.adobe.com/hdr-gain-map/1.0/"${t ? " xmlns:Container=\"http://ns.google.com/photos/1.0/container/\" xmlns:Item=\"http://ns.google.com/photos/1.0/container/item/\"" : ""} hdrgm:Version="1.0"${e}>${t}</rdf:Description></rdf:RDF></x:xmpmeta>`;
}
function me(e) {
	let t = (e, t = "") => `<rdf:li rdf:parseType="Resource"><Container:Item Item:Semantic="${e}" Item:Mime="image/jpeg"${t}/></rdf:li>`;
	return pe("", `<Container:Directory><rdf:Seq>${t("Primary")}${t("GainMap", ` Item:Length="${e}"`)}</rdf:Seq></Container:Directory>`);
}
async function he(e, t, n) {
	let r = Float32Array.from({ length: 256 }, (e, t) => {
		let n = t / 255;
		return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
	}), i = new Float32Array(n * 3), a = c(), o = 0, s = 0;
	for (let c = 0; c < n; c++) {
		for (let n = 0; n < 3; n++) {
			let a = t[c * 4 + n], l = Number.isFinite(a) ? Math.log2((Math.max(a, 0) + P) / (r[e[c * 4 + n]] + P)) : 0;
			i[c * 3 + n] = l, l < o && (o = l), l > s && (s = l);
		}
		c & 65535 || await a();
	}
	s = Math.max(s, o + 1 / 64);
	let l = new Uint8ClampedArray(n * 4), u = 255 / (s - o);
	for (let e = 0; e < n; e++) {
		for (let t = 0; t < 3; t++) l[e * 4 + t] = (i[e * 3 + t] - o) * u;
		l[e * 4 + 3] = 255;
	}
	return {
		map: l,
		min: o,
		max: s,
		headroom: Math.max(s, 1 / 64)
	};
}
function V({ min: e, max: t, headroom: n }) {
	let r = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(61)), i = (e) => Math.round(e * L);
	return r.setUint8(4, 64), [
		0,
		1,
		i(n),
		L
	].forEach((e, t) => r.setUint32(5 + t * 4, e)), [
		i(e),
		L,
		i(t),
		L,
		1,
		1,
		1,
		64,
		1,
		64
	].forEach((e, t) => t % 2 ? r.setUint32(21 + t * 4, e) : r.setInt32(21 + t * 4, e)), new Uint8Array(r.buffer);
}
function ge(e, t, n) {
	let r = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(86));
	[
		1297106432,
		1296891946,
		8
	].forEach((e, t) => r.setUint32(t * 4, e)), r.setUint16(12, 3);
	let i = (e, t, n, i, a) => {
		r.setUint16(e, t), r.setUint16(e + 2, n), r.setUint32(e + 4, i), r.setUint32(e + 8, a);
	};
	return i(14, 45056, 7, 4, 808529968), i(26, 45057, 4, 1, 2), i(38, 45058, 7, 32, 50), [
		196608,
		e,
		0,
		0,
		t,
		n
	].forEach((e, t) => r.setUint32(54 + t * 4 + (t >= 3 ? 4 : 0), e)), new Uint8Array(r.buffer);
}
async function _e({ sdr: e, hdr: t, width: n, height: r, colorSpace: i = "srgb", quality: a = .92, text: o = {}, picture: s = null }) {
	let c = await he(e, t, n * r), l = s ?? {
		data: e,
		width: n,
		height: r
	};
	return ve(new Uint8Array(await (await N({
		data: l.data,
		width: l.width,
		height: l.height,
		colorSpace: i,
		format: "jpeg",
		quality: a,
		text: o
	})).arrayBuffer()), new Uint8Array(await (await N({
		data: c.map,
		width: n,
		height: r,
		format: "jpeg",
		quality: .95
	})).arrayBuffer()), c);
}
function ve(t, n, { min: r, max: i, headroom: a }) {
	let s = R(t), c = R(n), l = (e) => Number(e.toFixed(6)), u = pe(` hdrgm:GainMapMin="${l(r)}" hdrgm:GainMapMax="${l(i)}" hdrgm:Gamma="1" hdrgm:OffsetSDR="${P}" hdrgm:OffsetHDR="${P}" hdrgm:HDRCapacityMin="0" hdrgm:HDRCapacityMax="${l(a)}" hdrgm:BaseRenditionIsHDR="False"`), d = [
		new Uint8Array([255, 216]),
		z(225, ...B(F, o(u))),
		z(226, ...B(I, V({
			min: r,
			max: i,
			headroom: a
		}))),
		...c.segments.filter((e) => !fe(e)),
		c.scan
	], f = d.reduce((e, t) => e + t.length, 0), p = [
		new Uint8Array([255, 216]),
		...s.segments.filter((e) => e[1] === 224),
		z(225, ...B(F, o(me(f)))),
		...s.segments.filter(fe),
		z(226, ...B(I, /* @__PURE__ */ new Uint8Array(4))),
		...s.segments.filter((e) => e[1] < 224 || e[1] > 239)
	], m = p.reduce((e, t) => e + t.length, 0), h = m + 4 + 86 + s.scan.length, g = z(226, ge(h, f, h - m - 8));
	return new Blob([
		...p,
		g,
		s.scan,
		...d
	], { type: e.jpeg.mimeType });
}
var ye = (e, t, ...n) => n.findIndex((n) => e * t <= n), H = {
	heic: {
		brands: [
			"heic",
			"mif1",
			"heic"
		],
		item: "hvc1",
		even: !0,
		codec: (e, t) => `hvc1.1.6.L${[123, 153][ye(e, t, 2228224, 8912896)] ?? 183}.B0`,
		options: { hevc: { format: "hevc" } },
		quantizer: (e) => ({ hevc: { quantizer: e } }),
		maxQuantizer: 51
	},
	avif: {
		brands: [
			"avif",
			"avif",
			"mif1",
			"miaf",
			"MA1B"
		],
		item: "av01",
		even: !1,
		codec: (e, t) => `av01.0.${["08", "13"][ye(e, t, 2228224, 8912896)] ?? "16"}M.08`,
		options: {},
		quantizer: (e) => ({ av1: { quantizer: e } }),
		maxQuantizer: 63
	}
}, U = (e, t, n) => H[e].even ? {
	width: t & -2,
	height: n & -2
} : {
	width: t,
	height: n
};
async function W(e, t = 1920, n = 1080) {
	if (typeof VideoEncoder > "u" || !H[e]) return !1;
	let r = H[e];
	try {
		return (await VideoEncoder.isConfigSupported({
			codec: r.codec(t, n),
			...U(e, t, n),
			bitrateMode: "quantizer",
			framerate: 1,
			...r.options
		})).supported === !0;
	} catch {
		return !1;
	}
}
var be = {};
function xe(e) {
	return be[e] ??= (async () => {
		if (!await W(e, 64, 64)) return !1;
		let t = H[e], n = new VideoEncoder({
			output() {},
			error() {}
		});
		try {
			return n.configure({
				codec: t.codec(64, 64),
				width: 64,
				height: 64,
				bitrateMode: "quantizer",
				framerate: 1,
				...t.options
			}), await n.flush(), !0;
		} catch {
			return !1;
		} finally {
			n.state !== "closed" && n.close();
		}
	})();
}
function Se(e, t) {
	let n = Number(e.split(".")[2].slice(0, 2)), r = new Uint8Array(4 + t.length);
	return r.set([
		129,
		n,
		12,
		0
	]), r.set(t, 4), r;
}
function Ce(e) {
	let t = [], n = null;
	for (let r = 0; r < e.length;) {
		let i = e[r], a = i >> 3 & 15, o = r + 1 + (i >> 2 & 1), s = 0;
		for (let t = 0;; t += 7) {
			let n = e[o++];
			if (s += (n & 127) * 2 ** t, !(n & 128)) break;
		}
		let c = e.subarray(r, o + s);
		a === 1 && (n ??= c), a !== 2 && t.push(c), r = o + s;
	}
	return {
		data: G(t),
		sequenceHeader: n
	};
}
function G(e) {
	let t = new Uint8Array(e.reduce((e, t) => e + t.length, 0)), n = 0;
	for (let r of e) t.set(r, n), n += r.length;
	return t;
}
async function we(e, t, n, r, i, a = U(e, n, r)) {
	let o = H[e], s = o.codec(a.width, a.height), c = [], l = null, u = null, d = new VideoEncoder({
		output: (e, t) => {
			let n = new Uint8Array(e.byteLength);
			e.copyTo(n), c.push(n), l ??= t?.decoderConfig ?? null;
		},
		error: (e) => {
			u = e;
		}
	});
	try {
		d.configure({
			codec: s,
			...a,
			bitrateMode: "quantizer",
			framerate: 1,
			...o.options
		});
		let e = new VideoFrame(new Uint8Array(t.buffer, t.byteOffset, t.byteLength), {
			format: "RGBA",
			codedWidth: n,
			codedHeight: r,
			timestamp: 0,
			visibleRect: {
				x: 0,
				y: 0,
				...a
			},
			colorSpace: {
				primaries: "bt709",
				transfer: "iec61966-2-1",
				matrix: "rgb",
				fullRange: !0
			}
		}), c = Math.round(Math.min(o.maxQuantizer, Math.max(0, 8 + (1 - i) * 150)));
		d.encode(e, {
			keyFrame: !0,
			...o.quantizer(c)
		}), e.close(), await d.flush();
	} finally {
		d.state !== "closed" && d.close();
	}
	if (u) throw u;
	let f = G(c), p = l?.colorSpace ?? {}, m = {
		matrix: {
			bt709: 1,
			bt470bg: 5,
			smpte170m: 6,
			bt2020: 9
		}[p.matrix] ?? 1,
		fullRange: !!p.fullRange
	};
	if (e === "heic") {
		let e = l.description;
		return {
			...a,
			data: f,
			record: ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength) : new Uint8Array(e),
			...m
		};
	}
	let h = Ce(f);
	return {
		...a,
		data: h.data,
		record: Se(s, h.sequenceHeader),
		...m
	};
}
var K = (...e) => new Uint8Array(e), q = (e) => K(e >> 8, e & 255), J = (e) => K(e >>> 24 & 255, e >> 16 & 255, e >> 8 & 255, e & 255), Y = (e) => o(e);
function X(e, ...t) {
	let n = G(t);
	return G([
		J(n.length + 8),
		Y(e),
		n
	]);
}
var Z = (e, t, n, ...r) => X(e, K(t, n >> 16 & 255, n >> 8 & 255, n & 255), ...r), Q = (e, t, n, r) => X("colr", Y("nclx"), q(e), q(t), q(n), K(r ? 128 : 0));
function $(t, { base: n, primaries: r, gainMap: i = null, toneMap: a = null }) {
	let o = H[t], s = [{
		id: 1,
		type: o.item,
		data: n.data
	}];
	i && s.push({
		id: 2,
		type: "tmap",
		data: a
	}, {
		id: 3,
		type: o.item,
		data: i.data,
		hidden: !0
	});
	let c = [
		Z("ispe", 0, 0, J(n.width), J(n.height)),
		Z("pixi", 0, 0, K(3, 8, 8, 8)),
		X(t === "heic" ? "hvcC" : "av1C", n.record),
		Q(r, 13, n.matrix, n.fullRange)
	], l = [[1, [
		1,
		2,
		131,
		4
	]]];
	if (i) {
		c.push(Q(r, 8, 0, !0), X(t === "heic" ? "hvcC" : "av1C", i.record), Q(2, 2, i.matrix, i.fullRange));
		let e = i.width === n.width && i.height === n.height;
		e || c.push(Z("ispe", 0, 0, J(i.width), J(i.height))), l.push([2, [1, 5]], [3, [
			e ? 1 : 8,
			2,
			134,
			7
		]]);
	}
	let u = (e) => Z("meta", 0, 0, Z("hdlr", 0, 0, J(0), Y("pict"), J(0), J(0), J(0), K(0)), Z("pitm", 0, 0, q(1)), Z("iloc", 0, 0, K(68, 0), q(s.length), ...s.map((t, n) => G([
		q(t.id),
		q(0),
		q(1),
		J(e[n]),
		J(t.data.length)
	]))), Z("iinf", 0, 0, q(s.length), ...s.map((e) => Z("infe", 2, +!!e.hidden, q(e.id), q(0), Y(e.type), K(0)))), ...i ? [Z("iref", 0, 0, X("dimg", q(2), q(2), q(1), q(3)))] : [], X("iprp", X("ipco", ...c), Z("ipma", 0, 0, J(l.length), ...l.map(([e, t]) => G([
		q(e),
		K(t.length),
		K(...t)
	])))), ...i ? [X("grpl", Z("altr", 0, 0, J(4), J(2), J(2), J(1)))] : []), [d, ...f] = o.brands, p = X("ftyp", Y(d), J(0), ...f.map(Y), ...i ? [Y("tmap")] : []), m = u(s.map(() => 0)).length, h = p.length + m + 8, g = s.map((e) => {
		let t = h;
		return h += e.data.length, t;
	}), _ = s.map((e) => e.data);
	return new Blob([
		p,
		u(g),
		J(8 + _.reduce((e, t) => e + t.length, 0)),
		Y("mdat"),
		..._
	], { type: e[t].mimeType });
}
async function Te({ format: e, sdr: t, hdr: n = null, width: r, height: i, colorSpace: a = "srgb", quality: o = .92, picture: s = null }) {
	let c = s ?? {
		data: t,
		width: r,
		height: i
	};
	if (!await W(e, c.width, c.height)) throw Error(`${e} needs a video encoder this platform lacks; save as png, jpeg or exr`);
	let l = a === "display-p3" ? 12 : 1, u = U(e, r, i), d = n && s ? U(e, Math.round(c.width * u.width / r), Math.round(c.height * u.height / i)) : void 0, f = await we(e, c.data, c.width, c.height, o, d);
	if (!n) return $(e, {
		base: f,
		primaries: l
	});
	let p = await he(t, n, r * i);
	return $(e, {
		base: f,
		primaries: l,
		gainMap: await we(e, p.map, r, i, Math.max(o, .95)),
		toneMap: G([K(0), V(p)])
	});
}
export { C as DISPLAY_CHROMATICITIES, e as IMAGE_FORMATS, W as canEncodeStill, de as canEncodeWithCanvas, r as crc32, O as displayP3Profile, se as encodeEXR, _e as encodeGainMapJPEG, ue as encodeHDR, p as encodePNG, Te as encodeStill, N as encodeWithCanvas, oe as exrCameraMatrices, $ as heifFile, V as isoMetadata, ve as jpegWithGainMap, xe as prepareStill, y as primariesToXYZ, E as standardChromaticities };
