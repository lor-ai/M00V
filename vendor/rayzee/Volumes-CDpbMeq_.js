import { h as e } from "./BufferLayout-BuAcRLUv.js";
import { r as t, t as n } from "./WorkingMatrix-DqITdXgt.js";
import { Box3 as r, Color as i, DataUtils as a, Matrix4 as o, Object3D as s, Vector3 as c, Vector4 as l } from "three";
// src/color/WhiteBalance.js
var u = [
	[
		95.88607529,
		99.91579318,
		115.7706592
	],
	[
		1.758566268,
		1.806428144,
		32.5910024
	],
	[
		1.995956706,
		.7151983065,
		-2.203109088
	]
], d = [
	.6562027,
	.34137987,
	.65275071,
	.34446165,
	.64913719,
	.34764266,
	.64535177,
	.35092234,
	.64138303,
	.35429921,
	.63721841,
	.35777065,
	.63284402,
	.36133264,
	.62824453,
	.3649795,
	.62340296,
	.36870348,
	.61830052,
	.37249439,
	.6129164,
	.37633907,
	.60722758,
	.38022084,
	.60120861,
	.38411884,
	.59483148,
	.38800725,
	.58806544,
	.39185446,
	.58087694,
	.39562215,
	.57322961,
	.39926418,
	.56508442,
	.40272561,
	.55640002,
	.40594152,
	.54713329,
	.40883599,
	.53724028,
	.41132125,
	.5266775,
	.413297,
	.51540376,
	.41465032,
	.50338258,
	.41525619,
	.49058526,
	.41497902,
	.47699455,
	.41367536,
	.46260908,
	.41119822,
	.44744813,
	.40740311,
	.43155679,
	.40215611,
	.41501094,
	.39534392,
	.39792182,
	.38688574,
	.38043954,
	.37674683,
	.36275523,
	.36495335
], f = [.31272693, .32902322], p = [
	[.64, .33],
	[.3, .6],
	[.15, .06]
], m = [
	.8951,
	.2664,
	-.1614,
	-.7502,
	1.7135,
	.0367,
	.0389,
	-.0685,
	1.0296
], h = (e, t) => {
	let n = Array(9).fill(0);
	for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) for (let a = 0; a < 3; a++) n[r * 3 + a] += e[r * 3 + i] * t[i * 3 + a];
	return n;
}, g = (e, t) => [
	0,
	3,
	6
].map((n) => e[n] * t[0] + e[n + 1] * t[1] + e[n + 2] * t[2]), _ = (e) => {
	let [t, n, r, i, a, o, s, c, l] = e, u = a * l - o * c, d = o * s - i * l, f = i * c - a * s, p = t * u + n * d + r * f;
	return [
		u,
		r * c - n * l,
		n * o - r * a,
		d,
		t * l - r * s,
		r * i - t * o,
		f,
		n * s - t * c,
		t * a - n * i
	].map((e) => e / p);
}, v = ([e, t]) => [
	e / t,
	1,
	(1 - e - t) / t
];
function y(e, t) {
	let n = e.map(v), r = [
		n[0][0],
		n[1][0],
		n[2][0],
		n[0][1],
		n[1][1],
		n[2][1],
		n[0][2],
		n[1][2],
		n[2][2]
	], i = g(_(r), v(t));
	return r.map((e, t) => e * i[t % 3]);
}
var b = y(p, f), x = _(b), ee = _(m);
function S(e, t) {
	let n = g(m, e), r = g(m, t);
	return h(ee, h([
		r[0] / n[0],
		0,
		0,
		0,
		r[1] / n[1],
		0,
		0,
		0,
		r[2] / n[2]
	], m));
}
function C(e, { adapt: t = !0 } = {}) {
	let n = e;
	if (n?.length !== 8 || !n.every(Number.isFinite) || !(n[7] > 0) || [
		1,
		3,
		5
	].some((e) => n[e] === 0)) return null;
	let r = [n[6], n[7]], i = y([
		[n[0], n[1]],
		[n[2], n[3]],
		[n[4], n[5]]
	], r);
	if (!i.every(Number.isFinite)) return null;
	t && (i = h(S(v(r), v(f)), i));
	let a = h(x, i);
	return a.every(Number.isFinite) ? a.every((e, t) => Math.abs(e - +(t % 4 == 0)) < .002) ? null : a : null;
}
function w(e) {
	let t = e * 1.4388 / 1.438;
	if (t < 4e3) {
		let e = (1025 - 1e6 / t) / 25, n = Math.min(Math.max(Math.floor(e), 1), d.length / 2 - 3), r = e - n, i = (e) => [d[(n + e) * 2], d[(n + e) * 2 + 1]], [a, o, s, c] = [
			i(-1),
			i(0),
			i(1),
			i(2)
		];
		return [0, 1].map((e) => .5 * (2 * o[e] + (s[e] - a[e]) * r + (2 * a[e] - 5 * o[e] + 4 * s[e] - c[e]) * r * r + (3 * o[e] - a[e] - 3 * s[e] + c[e]) * r * r * r));
	}
	let n = t <= 7e3 ? -4607e6 / t ** 3 + 2967800 / t ** 2 + 99.11 / t + .244063 : -20064e5 / t ** 3 + 1901800 / t ** 2 + 247.48 / t + .23704, r = -3 * n * n + 2.87 * n - .275, i = .0241 + .2562 * n - .7341 * r, a = (-1.3515 - 1.7703 * n + 5.9114 * r) / i, o = (.03 - 31.4424 * n + 30.0717 * r) / i, s = [
		0,
		1,
		2
	].map((e) => u[0][e] + a * u[1][e] + o * u[2][e]), c = s[0] + s[1] + s[2];
	return [s[0] / c, s[1] / c];
}
function T(e, n = t()) {
	if (typeof e != "number" || !(e > 0)) return null;
	let r = h(x, h(S(v(w(Math.max(e, 1e3))), v(f)), b));
	return n ? h(n, h(r, _(n))) : r;
}
var E = [
	[
		1619.19106,
		-.00205010916,
		5.02995757
	],
	[
		2488.45471,
		-.00111330907,
		3.22621544
	],
	[
		3341.43193,
		-.000486551192,
		1.76486769
	],
	[
		4094.61742,
		-.000127446582,
		.725731635
	],
	[
		4670.28036,
		291258199e-13,
		.126703442
	],
	[
		4595.09185,
		287495649e-13,
		.15034502
	],
	[
		3787.1745,
		935907826e-14,
		.399075871
	]
], te = [
	[
		-488.999748,
		.000604330754,
		-.0755807526
	],
	[
		-755.994277,
		.000316730098,
		.478306139
	],
	[
		-1023.63977,
		.00012022347,
		.936662319
	],
	[
		-1265.71316,
		487340896e-14,
		1.27054498
	],
	[
		-1425.29332,
		-401150431e-13,
		1.43972784
	],
	[
		-1175.54822,
		-216378048e-13,
		1.30408023
	],
	[
		-500.799571,
		-459832026e-14,
		1.09098763
	]
], ne = [
	[
		596945309e-19,
		-4.85742887e-8,
		-970622247e-13,
		-.00407936148
	],
	[
		240430366e-19,
		5.55021075e-8,
		-.000198503712,
		.0289312858
	],
	[
		-140949732e-19,
		1.89878968e-7,
		-.000356632824,
		.0910767778
	],
	[
		-361460868e-19,
		2.84822009e-7,
		-.000493211319,
		.15672344
	],
	[
		-197075738e-19,
		1.75359352e-7,
		-.000250542825,
		-.0222783266
	],
	[
		-161997957e-21,
		-1.64216008e-8,
		.000386216271,
		-.738077418
	],
	[
		672650283e-21,
		-2.73078809e-8,
		.000424098264,
		-.752335691
	]
];
function D(e) {
	let t, n, r;
	if (e >= 12e3) t = .8262954810464208, n = .9945080501520986, r = 1.566307710274283;
	else if (e < 800) t = 5.413294490189271, n = -.20319390035873933, r = -.0822535242887164;
	else {
		let i = e >= 6365 ? 6 : e >= 3315 ? 5 : e >= 1902 ? 4 : e >= 1449 ? 3 : e >= 1167 ? 2 : +(e >= 965), a = E[i], o = te[i], s = ne[i], c = 1 / e;
		t = a[0] * c + a[1] * e + a[2], n = o[0] * c + o[1] * e + o[2], r = ((s[0] * e + s[1]) * e + s[2]) * e + s[3];
	}
	return [
		Math.max(0, t),
		Math.max(0, n),
		Math.max(0, r)
	];
}
// src/scene/Volumes.js
var { VEC4S: O, RAMP: k, MAX: A } = e, j = 2 ** 27, re = 32, M = 1, ie = 5670373e-20 / Math.PI, N = class e {
	constructor({ width: e, height: t, depth: n, data: r, transform: i = new o(), name: a = "density" }) {
		if (!(e > 0 && t > 0 && n > 0)) throw RangeError(`VolumeGrid: bad size ${e} × ${t} × ${n}`);
		if (r.length !== e * t * n) throw RangeError(`VolumeGrid: ${r.length} values for ${e} × ${t} × ${n}`);
		this.width = e, this.height = t, this.depth = n, this.data = r, this.transform = i, this.name = a, this._max = null;
	}
	get max() {
		if (this._max === null) {
			let e = 0;
			for (let t = 0; t < this.data.length; t++) this.data[t] > e && (e = this.data[t]);
			this._max = e;
		}
		return this._max;
	}
	getBounds(e = new r()) {
		return e.min.set(-.5, -.5, -.5), e.max.set(this.width - .5, this.height - .5, this.depth - .5), e.applyMatrix4(this.transform);
	}
	static fromFunction(t, n, r = "density") {
		let [i, a, s] = Array.isArray(t) ? t : [
			t,
			t,
			t
		], c = Math.max(i, a, s), l = new Float32Array(i * a * s), u = 0;
		for (let e = 0; e < s; e++) for (let t = 0; t < a; t++) for (let r = 0; r < i; r++) l[u++] = Math.max(0, n((r + .5 - i / 2) / c, (t + .5 - a / 2) / c, (e + .5 - s / 2) / c));
		let d = new o().makeScale(1 / c, 1 / c, 1 / c).setPosition((.5 - i / 2) / c, (.5 - a / 2) / c, (.5 - s / 2) / c);
		return new e({
			width: i,
			height: a,
			depth: s,
			data: l,
			transform: d,
			name: r
		});
	}
	static procedural(e, { resolution: t = 96, seed: n = 1 } = {}) {
		let r = F(e, t, n);
		return r.recipe = {
			v: 1,
			kind: e,
			resolution: t,
			seed: n
		}, r;
	}
}, P = {
	cloud: (e) => [
		e,
		Math.round(e * .75),
		e
	],
	smoke: (e) => [
		Math.round(e * .6),
		e,
		Math.round(e * .6)
	]
};
function ae(e, t) {
	return (Object.hasOwn(P, e) ? P[e](t) : [NaN]).reduce((e, t) => e * t, 1);
}
function F(e, t, n) {
	let r = I(n), i = (e, t, n, i) => {
		let a = 0, o = .5, s = 1;
		for (let c = 0; c < i; c++) a += o * r(e * s, t * s, n * s), o *= .5, s *= 2.03;
		return a;
	};
	if (e === "cloud") {
		let e = [
			[
				0,
				0,
				0,
				.3
			],
			[
				-.17,
				-.05,
				.04,
				.2
			],
			[
				.18,
				-.07,
				-.05,
				.22
			]
		];
		return N.fromFunction(P.cloud(t), (t, n, r) => {
			let a = -1;
			for (let [i, o, s, c] of e) a = Math.max(a, 1 - Math.hypot(t - i, (n - o) * 1.3, r - s) / c);
			n < -.2 && (a -= (-.2 - n) * 12);
			let o = Math.abs(i(t * 6 + 11, n * 6, r * 6, 5) * 2 - 1);
			return Math.min(1, (a - o * .55) * 4);
		});
	}
	if (e === "smoke") return N.fromFunction(P.smoke(t), (e, t, n) => {
		let r = t + .5, a = i(e * 4, t * 3 - 7, n * 4, 4) - .5, o = .05 + r * .2, s = Math.hypot(e - a * r * .5, n - Math.sin(t * 9) * .04 * r), c = i(e * 9 + 3, t * 7, n * 9, 5);
		return (1 - s / o) * (1 - r * .6) * (c * 1.8 - .35) * 2;
	});
	throw Error(`VolumeGrid.procedural: unknown kind "${e}" (cloud, smoke)`);
}
function I(e) {
	let t = (t, n, r) => {
		let i = Math.imul(t, 668265261) ^ Math.imul(n, 374761393) ^ Math.imul(r, 2654435761) ^ Math.imul(e, 2246822507);
		return i = Math.imul(i ^ i >>> 15, 739982445), i = Math.imul(i ^ i >>> 12, 695872825), ((i ^ i >>> 15) >>> 0) / 4294967296;
	}, n = (e) => e * e * (3 - 2 * e);
	return (e, r, i) => {
		let a = Math.floor(e), o = Math.floor(r), s = Math.floor(i), c = n(e - a), l = n(r - o), u = n(i - s), d = (e, t, n) => e + (t - e) * n, f = (e) => d(d(t(a, o, e), t(a + 1, o, e), c), d(t(a, o + 1, e), t(a + 1, o + 1, e), c), l);
		return d(f(s), f(s + 1), u);
	};
}
var L = class extends s {
	constructor(e = null, t = {}) {
		super(), this.type = "Volume", this.grid = e, this.density = t.density ?? 1, this.color = new i(t.color ?? 16777215), this.anisotropy = t.anisotropy ?? 0, this.emissionGrid = t.emissionGrid ?? null, this.emissionColor = new i(t.emissionColor ?? 16777215), this.emissionStrength = t.emissionStrength ?? 0, this.blackbody = t.blackbody ?? !1, this.temperature = t.temperature ?? 1e3, this.emissionFromAbsorption = t.emissionFromAbsorption ?? !1, this.emissionRamp = t.emissionRamp ?? null, this.sequence = t.sequence ?? null, this.reserve = null, this.extent = null;
	}
	get isVolume() {
		return !0;
	}
	get emits() {
		return !!this.emissionGrid && (this.emissionRamp !== null || this.emissionStrength > 0);
	}
	setFrame({ grid: e, emission: t }) {
		this.grid = e ?? new N({
			width: 1,
			height: 1,
			depth: 1,
			data: /* @__PURE__ */ new Float32Array(1),
			transform: this.grid.transform
		}), this.emissionGrid &&= t ?? new N({
			...this.grid,
			data: new Float32Array(this.grid.data.length)
		});
	}
	getLocalBounds(e = new r()) {
		return this.grid ? this.grid.getBounds(e) : e.makeEmpty(), this.extent ? e.union(this.extent) : e;
	}
	copy(e, t) {
		return super.copy(e, t), this.grid = e.grid, this.density = e.density, this.color.copy(e.color), this.anisotropy = e.anisotropy, this.emissionGrid = e.emissionGrid, this.emissionColor.copy(e.emissionColor), this.emissionStrength = e.emissionStrength, this.blackbody = e.blackbody, this.temperature = e.temperature, this.emissionFromAbsorption = e.emissionFromAbsorption, this.emissionRamp = e.emissionRamp, this.sequence = e.sequence, this.reserve = e.reserve, this.extent = e.extent, this;
	}
};
function R(e) {
	let t = [];
	return e?.traverse?.((e) => {
		e.isVolume && e.grid && t.push(e);
	}), t;
}
var z = (e) => {
	for (let t = e; t; t = t.parent) if (!t.visible) return !1;
	return !0;
};
function B(e) {
	let { width: t, height: n, depth: r, data: i } = e, a = Math.ceil(t / 2), s = Math.ceil(n / 2), l = Math.ceil(r / 2), u = new Float32Array(a * s * l);
	for (let e = 0; e < l; e++) for (let o = 0; o < s; o++) for (let c = 0; c < a; c++) {
		let l = 0;
		for (let a = 0; a < 8; a++) {
			let s = 2 * c + (a & 1), u = 2 * o + (a >> 1 & 1), d = 2 * e + (a >> 2);
			s < t && u < n && d < r && (l += i[s + t * (u + n * d)]);
		}
		u[c + a * (o + s * e)] = l / 8;
	}
	return new N({
		width: a,
		height: s,
		depth: l,
		data: u,
		transform: e.transform.clone().multiply(new o().makeTranslation(.5, .5, .5).scale(new c(2, 2, 2))),
		name: e.name
	});
}
function V(e, t) {
	if (e.width === t.width && e.height === t.height && e.depth === t.depth && e.transform.equals(t.transform)) return e.data;
	let n = e.transform.clone().invert().multiply(t.transform).elements, { width: r, height: i, depth: a, data: o } = e, s = (e, t, n) => e < 0 || t < 0 || n < 0 || e >= r || t >= i || n >= a ? 0 : o[e + r * (t + i * n)], c = new Float32Array(t.width * t.height * t.depth), l = 0;
	for (let e = 0; e < t.depth; e++) for (let r = 0; r < t.height; r++) for (let i = 0; i < t.width; i++) {
		let t = n[0] * i + n[4] * r + n[8] * e + n[12], a = n[1] * i + n[5] * r + n[9] * e + n[13], o = n[2] * i + n[6] * r + n[10] * e + n[14], u = Math.floor(t), d = Math.floor(a), f = Math.floor(o), p = t - u, m = a - d, h = o - f, g = 0;
		for (let e = 0; e < 8; e++) {
			let t = e & 1, n = e >> 1 & 1, r = e >> 2;
			g += s(u + t, d + n, f + r) * (t ? p : 1 - p) * (n ? m : 1 - m) * (r ? h : 1 - h);
		}
		c[l++] = g;
	}
	return c;
}
function H(e) {
	let t = a.toHalfFloat(e);
	return a.fromHalfFloat(t) < e && t++, t;
}
function U(e, t) {
	let { width: n, height: r, depth: i, data: a } = e, o = [
		n,
		r,
		i
	], s = o.map((e) => Math.ceil(e / t)), c = a, l = o.slice();
	for (let e = 0; e < 3; e++) {
		let n = l[e], r = s[e], i = e === 0 ? 1 : e === 1 ? l[0] : l[0] * l[1], a = l.slice();
		a[e] = r;
		let o = e === 0 ? 1 : e === 1 ? a[0] : a[0] * a[1], u = new Float32Array(a[0] * a[1] * a[2]), d = l[0] * l[1] * l[2] / n;
		for (let s = 0; s < d; s++) {
			let d, f;
			if (e === 0) d = s * n, f = s * r;
			else if (e === 1) {
				let e = s % l[0], t = Math.floor(s / l[0]);
				d = e + t * l[0] * n, f = e + t * a[0] * r;
			} else d = s, f = s;
			for (let e = 0; e < r; e++) {
				let r = 0;
				for (let a = Math.max(0, e * t - 1), o = Math.min(n - 1, (e + 1) * t); a <= o; a++) {
					let e = c[d + a * i];
					e > r && (r = e);
				}
				u[f + e * o] = r;
			}
		}
		c = u, l[e] = r;
	}
	return {
		width: s[0],
		height: s[1],
		depth: s[2],
		data: c
	};
}
function W(e, t) {
	let n = e.find((e) => e.some((e) => e > t));
	if (n) throw RangeError(`a volume of ${n.join(" × ")} does not fit a 3D texture of ${t} a side`);
	let r = e.map((e, t) => t).sort((t, n) => e[n][2] - e[t][2] || e[n][1] - e[t][1]), i = Math.max(...e.map((e) => e[0])), a = e.reduce((e, t) => e + t[0] * t[1], 0), o = null;
	for (let n of new Set([
		i,
		Math.ceil(Math.sqrt(a)),
		i * 2,
		i + 64
	].map((e) => Math.min(t, Math.max(i, e))))) {
		let i = [], a = 0, s = 0, c = 0, l = 0, u = 0, d = 0;
		for (let o of r) {
			let [r, f, p] = e[o];
			u + r > n && (c += l, u = 0, l = 0), c + f > t && (a += s, c = 0, s = 0), i[o] = [
				u,
				c,
				a
			], u += r, l = Math.max(l, f), s = Math.max(s, p), d = Math.max(d, c + l);
		}
		let f = [
			n,
			d,
			a + s
		];
		f[2] > t || (!o || f[0] * f[1] * f[2] < o.size[0] * o.size[1] * o.size[2]) && (o = {
			size: f,
			origins: i
		});
	}
	if (!o) throw RangeError(`volumes do not fit a 3D texture of ${t} a side`);
	return o;
}
function G(e, { maxVoxels: t = j, maxDimension: n = 2048 } = {}) {
	let r = [], i = e.slice(0, A).map((e) => {
		let { grid: t, emission: n } = q(e.grid, e.emissionGrid ?? null);
		return {
			volume: e,
			grid: t,
			emission: n,
			source: e.grid,
			sourceEmission: n ? e.emissionGrid : null,
			reserve: e.reserve ?? null
		};
	}), a = (e) => [
		e.grid.width,
		e.grid.height,
		e.grid.depth
	].map((t, r) => Math.max(t, Math.min(e.reserve?.[r] ?? 0, n - 2))), o = () => i.reduce((e, t) => e + a(t).reduce((e, t) => e * t), 0);
	for (;;) {
		let e = i.filter((e) => !e.reserve), a = e.find((e) => Math.max(e.grid.width, e.grid.height, e.grid.depth) + 2 > n), s = o() > t && e.length ? e.reduce((e, t) => t.grid.data.length > e.grid.data.length ? t : e) : null, c = a ?? s;
		if (!c) break;
		r.push(c.volume.name || c.grid.name), c.grid = B(c.grid), c.emission &&= B(c.emission);
	}
	let s = i.some((e) => e.emission) ? 2 : 1, c = [];
	for (let e of i) e.slot = a(e), e.cell = Math.max(1, Math.ceil(Math.max(...e.slot) / re)), e.majorantSlot = e.slot.map((t) => Math.ceil(t / e.cell)), c.push(e.slot.map((e) => e + 2), e.majorantSlot);
	let { size: l, origins: u } = W(c, n), d = new Uint16Array(l[0] * l[1] * l[2] * s);
	return {
		size: l,
		channels: s,
		data: d,
		entries: i.map((e, t) => {
			let n = {
				volume: e.volume,
				source: e.source,
				sourceEmission: e.sourceEmission,
				cell: e.cell,
				slot: e.slot,
				atlas: u[2 * t].map((e) => e + M),
				majorant: u[2 * t + 1]
			}, r = J(n, e.grid, e.emission, s), i = (e, t, n) => {
				for (let r = 0; r < e[2]; r++) for (let i = 0; i < e[1]; i++) {
					let a = (e[1] * r + i) * e[0] * s;
					d.set(n.subarray(a, a + e[0] * s), (t[0] + l[0] * (t[1] + i + l[1] * (t[2] + r))) * s);
				}
			};
			return i(r.voxelSize, r.voxelOrigin, r.voxels), i(r.majorantSize, r.majorantOrigin, r.majorants), n;
		}),
		halved: r
	};
}
function K(e) {
	let { grid: t } = q(e.grid, e.emissionGrid ?? null);
	return [
		t.width,
		t.height,
		t.depth
	].map((t, n) => Math.ceil(Math.max(t, e.reserve?.[n] ?? 0) * 1.25));
}
function q(e, t, { grow: n = !0 } = {}) {
	if (!t) return {
		grid: e,
		emission: null
	};
	if (t.transform.equals(e.transform) && t.width === e.width && t.height === e.height && t.depth === e.depth) return {
		grid: e,
		emission: t
	};
	if (!n) return {
		grid: e,
		emission: new N({
			...e,
			data: V(t, e),
			name: t.name
		})
	};
	let r = t.getBounds().applyMatrix4(e.transform.clone().invert()), i = [
		Math.min(0, Math.floor(r.min.x + .5)),
		Math.min(0, Math.floor(r.min.y + .5)),
		Math.min(0, Math.floor(r.min.z + .5))
	], a = [
		Math.max(e.width, Math.ceil(r.max.x + .5)),
		Math.max(e.height, Math.ceil(r.max.y + .5)),
		Math.max(e.depth, Math.ceil(r.max.z + .5))
	];
	return (i.some((e) => e < 0) || a[0] > e.width || a[1] > e.height || a[2] > e.depth) && (e = Y(e, i, a)), {
		grid: e,
		emission: new N({
			...e,
			data: V(t, e),
			name: t.name
		})
	};
}
function J(e, t, n, r) {
	let i = [
		t.width,
		t.height,
		t.depth
	];
	if (i.some((t, n) => t > e.slot[n]) || n && r < 2) return null;
	let [o, s, c] = i, l = i.map((e) => e + 2), u = new Uint16Array(l[0] * l[1] * l[2] * r);
	for (let e = 0; e < c; e++) for (let i = 0; i < s; i++) {
		let c = o * (i + s * e), d = (M + l[0] * (i + M + l[1] * (e + M))) * r;
		for (let e = 0; e < o; e++, c++, d += r) u[d] = a.toHalfFloat(t.data[c]), n && (u[d + 1] = a.toHalfFloat(n.data[c]));
	}
	let d = U(t, e.cell), f = new Uint16Array(d.data.length * r);
	for (let e = 0; e < d.data.length; e++) f[e * r] = H(d.data[e] * 1.001);
	return e.grid = t, e.emission = n, e.majorantSize = [
		d.width,
		d.height,
		d.depth
	], {
		voxels: u,
		voxelOrigin: e.atlas.map((e) => e - M),
		voxelSize: l,
		majorants: f,
		majorantOrigin: e.majorant,
		majorantSize: e.majorantSize
	};
}
function Y(e, t, n) {
	let [r, i, a] = [
		n[0] - t[0],
		n[1] - t[1],
		n[2] - t[2]
	], s = new Float32Array(r * i * a), { width: c, height: l, depth: u, data: d } = e;
	for (let e = 0; e < u; e++) for (let n = 0; n < l; n++) s.set(d.subarray(c * (n + l * e), c * (n + l * e + 1)), -t[0] + r * (n - t[1] + i * (e - t[2])));
	return new N({
		width: r,
		height: i,
		depth: a,
		data: s,
		transform: e.transform.clone().multiply(new o().makeTranslation(t[0], t[1], t[2])),
		name: e.name
	});
}
var oe = A * (O + k), X = new o(), Z = new i(), Q = [
	0,
	0,
	0
];
function $(e) {
	t() && (Q[0] = e.r, Q[1] = e.g, Q[2] = e.b, n(Q), e.setRGB(Q[0], Q[1], Q[2]));
}
function se(e, t) {
	for (let t of e) t.set(0, 0, 0, 0);
	t.forEach((t, n) => {
		let { volume: r, grid: i, emission: a, cell: s } = t;
		r.updateWorldMatrix(!0, !1), X.copy(r.matrixWorld).multiply(i.transform).invert().premultiply(new o().makeTranslation(.5, .5, .5));
		let c = X.elements, l = n * O;
		for (let t = 0; t < 3; t++) e[l + t].set(c[t], c[4 + t], c[8 + t], c[12 + t]);
		e[l + 3].set(...t.atlas, z(r) ? Math.max(0, r.density) : -1), e[l + 4].set(i.width, i.height, i.depth, Math.min(.95, Math.max(-.95, r.anisotropy))), Z.copy(r.color), $(Z), e[l + 5].set(Math.min(1, Math.max(0, Z.r)), Math.min(1, Math.max(0, Z.g)), Math.min(1, Math.max(0, Z.b)), s);
		let u = a?.max ?? 0, d = u > 0 && r.emits;
		if (e[l + 6].set(...t.majorant, d ? r.emissionFromAbsorption ? 2 : 1 : 0), e[l + 7].set(...t.majorantSize, d ? (k - 1) / u : 0), !d) return;
		let f = A * O + n * k;
		for (let t = 0; t < k; t++) {
			let n = t / (k - 1) * u;
			if (r.emissionRamp) Z.setRGB(...r.emissionRamp(n));
			else if (r.blackbody) {
				let e = n * r.temperature;
				Z.setRGB(...D(e)).multiplyScalar(r.emissionStrength * ie * e ** 4);
			} else Z.copy(r.emissionColor).multiplyScalar(r.emissionStrength * n);
			$(Z), e[f + t].set(Math.max(0, Z.r), Math.max(0, Z.g), Math.max(0, Z.b), 0);
		}
	});
}
var ce = () => Array.from({ length: oe }, () => new l()), le = new r();
function ue(e, t) {
	for (let n of R(t)) n.updateWorldMatrix(!0, !1), e.union(n.getLocalBounds(le).applyMatrix4(n.matrixWorld));
	return e;
}
export { ue as a, G as c, ce as d, se as f, T as h, R as i, ae as l, C as m, L as n, K as o, D as p, N as r, J as s, j as t, q as u };
