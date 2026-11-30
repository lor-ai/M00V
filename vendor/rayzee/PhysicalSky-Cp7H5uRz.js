import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { Nt as t, d as n } from "./SolarLimb-Bc3DI9x6.js";
import { r } from "./WorkingMatrix-DqITdXgt.js";
import { StorageInstancedBufferAttribute as i } from "three/webgpu";
import { ClampToEdgeWrapping as a, DataTexture as o, EquirectangularReflectionMapping as s, FloatType as c, LinearFilter as l, LinearSRGBColorSpace as u, RGBAFormat as d, RepeatWrapping as f, Vector3 as p, Vector4 as m } from "three";
import { Fn as h, If as g, Loop as _, Return as v, abs as y, acos as b, asin as x, atan as S, clamp as C, cos as w, dot as T, exp as E, float as D, floor as O, instanceIndex as k, int as A, log as ee, max as j, min as M, mix as N, select as P, sin as F, smoothstep as te, sqrt as I, step as ne, storage as re, tan as ie, uint as L, uniform as R, vec2 as ae, vec3 as z, vec4 as B } from "three/tsl";
// src/addons/physical-sky/AtmosphereModel.js
var V = 6360, H = 6420, oe = 1.2, se = .9, ce = .76, le = 380, U = 25, ue = 1 / 32, de = [
	1.11776,
	1.14259,
	1.01249,
	1.14716,
	1.72765,
	1.73054,
	1.6887,
	1.61253,
	1.91198,
	2.03474,
	2.02042,
	2.02212,
	1.93377,
	1.95809,
	1.91686,
	1.8298,
	1.8685,
	1.8931,
	1.85149,
	1.8504,
	1.8341,
	1.8345,
	1.8147,
	1.78158,
	1.7533,
	1.6965,
	1.68194,
	1.64654,
	1.6048,
	1.52143,
	1.55622,
	1.5113,
	1.474,
	1.4482,
	1.41018,
	1.36775,
	1.34188,
	1.31429,
	1.28303,
	1.26758,
	1.2367,
	1.2082,
	1.18737,
	1.14683,
	1.12362,
	1.1058,
	1.07124,
	1.04992
], fe = [
	118e-29,
	2182e-31,
	2818e-31,
	6636e-31,
	1527e-30,
	2763e-30,
	552e-29,
	8451e-30,
	1582e-29,
	2316e-29,
	3669e-29,
	4924e-29,
	7752e-29,
	9016e-29,
	148e-27,
	1602e-28,
	2139e-28,
	2755e-28,
	3091e-28,
	35e-26,
	4266e-28,
	4672e-28,
	4398e-28,
	4701e-28,
	5019e-28,
	4305e-28,
	374e-27,
	3215e-28,
	2662e-28,
	2238e-28,
	1852e-28,
	1473e-28,
	1209e-28,
	9423e-29,
	7455e-29,
	6566e-29,
	5105e-29,
	415e-28,
	4228e-29,
	3237e-29,
	2451e-29,
	2801e-29,
	2534e-29,
	1624e-29,
	1465e-29,
	2078e-29,
	1383e-29,
	7105e-30
], pe = [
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
	.006450001,
	.002236,
	64e-6,
	.01054999,
	.004243,
	12e-5,
	.02005001,
	.00765,
	217e-6,
	.03621,
	.01431,
	396e-6,
	.06785001,
	.02319,
	64e-5,
	.1102,
	.04351,
	.00121,
	.2074,
	.07763,
	.00218,
	.3713,
	.13438,
	.004,
	.6456,
	.21477,
	.0073,
	1.0390501,
	.2839,
	.0116,
	1.3856,
	.3285,
	.01684,
	1.62296,
	.34828,
	.023,
	1.74706,
	.34806,
	.0298,
	1.7826,
	.3362,
	.038,
	1.77211,
	.3187,
	.048,
	1.7441,
	.2908,
	.06,
	1.6692,
	.2511,
	.0739,
	1.5281,
	.19536,
	.09098,
	1.28764,
	.1421,
	.1126,
	1.0419,
	.09564,
	.13902,
	.8129501,
	.05795001,
	.1693,
	.6162,
	.03201,
	.20802,
	.46518,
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
	.07824999,
	.1096,
	.7932,
	.05725001,
	.1655,
	.862,
	.04216,
	.2257499,
	.9148501,
	.02984,
	.2904,
	.954,
	.0203,
	.3597,
	.9803,
	.0134,
	.4334499,
	.9949501,
	.008749999,
	.5120501,
	1,
	.005749999,
	.5945,
	.995,
	.0039,
	.6784,
	.9786,
	.002749999,
	.7621,
	.952,
	.0021,
	.8425,
	.9154,
	.0018,
	.9163,
	.87,
	.001650001,
	.9786,
	.8163,
	.0014,
	1.0263,
	.757,
	.0011,
	1.0567,
	.6949,
	.001,
	1.0622,
	.631,
	8e-4,
	1.0456,
	.5668,
	6e-4,
	1.0026,
	.503,
	34e-5,
	.9384,
	.4412,
	24e-5,
	.8544499,
	.381,
	19e-5,
	.7514,
	.321,
	1e-4,
	.6424,
	.265,
	4999999e-11,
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
	.01135916,
	.004102,
	0,
	.008110916,
	.002929,
	0,
	.005790346,
	.002091,
	0,
	.004109457,
	.001484,
	0,
	.002899327,
	.001047,
	0,
	.00204919,
	74e-5,
	0,
	.001439971,
	52e-5,
	0,
	.0009999493,
	3611e-7,
	0,
	.0006900786,
	2492e-7,
	0,
	.0004760213,
	1719e-7,
	0,
	.0003323011,
	12e-5,
	0,
	.0002348261,
	848e-7,
	0,
	.0001661505,
	6e-5,
	0,
	117413e-9,
	424e-7,
	0,
	8307527e-11,
	3e-5,
	0,
	5870652e-11,
	212e-7,
	0,
	4150994e-11,
	1499e-8,
	0,
	2935326e-11,
	106e-7,
	0,
	2067383e-11,
	74657e-10,
	0,
	1455977e-11,
	52578e-10,
	0,
	1025398e-11,
	37029e-10,
	0,
	7221456e-12,
	26078e-10,
	0,
	5085868e-12,
	18366e-10,
	0,
	3581652e-12,
	12934e-10,
	0,
	2522525e-12,
	9.1093e-7,
	0,
	1776509e-12,
	6.4153e-7,
	0,
	1251141e-12,
	4.5181e-7,
	0
], me = [
	3.2406,
	-1.5372,
	-.4986,
	-.9689,
	1.8758,
	.0415,
	.0557,
	-.204,
	1.057
], he = 0xe90f62a5dcb760000;
function ge(e) {
	let t = (e / 1e3) ** 2;
	return .002152 * (1.0455996 - 341.29061 / t - .9023085 * t) / (1 + .0027059889 / t - 85.968563 * t);
}
function _e(e, t, n, r, i = 1, a = 0) {
	let o = e.length / i, s = (r - t) / n;
	if (s <= 0) return e[a];
	if (s >= o - 1) return e[(o - 1) * i + a];
	let c = Math.floor(s), l = s - c;
	return e[c * i + a] * (1 - l) + e[(c + 1) * i + a] * l;
}
function ve(e, t) {
	let n = 0, r = le + e * U;
	for (let e = 0; e < U; e++) n += t(r + e + .5);
	return n / U;
}
function W(e) {
	let t = /* @__PURE__ */ new Float64Array(16);
	for (let n = 0; n < 16; n++) t[n] = ve(n, e);
	return t;
}
var ye = Float64Array.from({ length: 16 }, (e, t) => le + (t + .5) * U), be = W((e) => _e(de, 360, 10, e)), xe = W((e) => ge(e) / 8), Se = W((e) => _e(fe, 360, 10, e)), Ce = W((e) => (e / 1e3) ** -1.3), G = (() => {
	let e = /* @__PURE__ */ new Float64Array(48);
	for (let t = 0; t < 16; t++) for (let n = 0; n < 3; n++) e[t * 3 + n] = ve(t, (e) => _e(pe, 360, 5, e, 3, n)) * U;
	return e;
})();
function we(e = 1) {
	let t = /* @__PURE__ */ new Float32Array(48);
	for (let n = 0; n < 16; n++) {
		let r = G[n * 3], i = G[n * 3 + 1], a = G[n * 3 + 2];
		for (let o = 0; o < 3; o++) {
			let s = me;
			t[o * 16 + n] = (s[o * 3] * r + s[o * 3 + 1] * i + s[o * 3 + 2] * a) * e;
		}
	}
	return t;
}
function Te(e) {
	let t = 0, n = 0, r = 0;
	for (let i = 0; i < 16; i++) t += e[i] * G[i * 3], n += e[i] * G[i * 3 + 1], r += e[i] * G[i * 3 + 2];
	return [
		t,
		n,
		r
	];
}
function Ee([e, t, n]) {
	let r = me;
	return [
		r[0] * e + r[1] * t + r[2] * n,
		r[3] * e + r[4] * t + r[5] * n,
		r[6] * e + r[7] * t + r[8] * n
	];
}
function De(e) {
	return Math.max(0, .0460836582205 * e - .04586025928522);
}
function Oe([e, t, n]) {
	let r = (e, t, n) => {
		let r = Math.min(Math.max((n - e) / (t - e), 0), 1);
		return r * r * (3 - 2 * r);
	};
	return Float64Array.from(ye, (i) => {
		let a = 1 - r(470, 520, i), o = r(560, 610, i);
		return n * a + e * o + t * (1 - a - o);
	});
}
function ke({ airDensity: e = 1, turbidity: t = 2, ozone: n = 300, groundAlbedo: r = [
	.3,
	.3,
	.3
] } = {}) {
	let i = De(t) / oe, a = n * he / 15e3 * 1e3, o = /* @__PURE__ */ new Float64Array(16), s = /* @__PURE__ */ new Float64Array(16), c = /* @__PURE__ */ new Float64Array(16), l = /* @__PURE__ */ new Float64Array(16);
	for (let t = 0; t < 16; t++) o[t] = xe[t] * e, s[t] = Ce[t] * i, c[t] = s[t] * se, l[t] = Se[t] * a;
	return {
		rayleigh: o,
		mieScattering: c,
		mieExtinction: s,
		ozone: l,
		albedo: Oe(r)
	};
}
var Ae = (e) => Math.exp(-e / 8), je = (e) => Math.exp(-e / oe), Me = (e) => Math.max(0, 1 - Math.abs(e - 25) / 15);
function Ne(e) {
	let t = Math.max(e, 0);
	return Math.sqrt(t * (2 * V + t)) / (V + t);
}
function Pe(e, t, n = 1024) {
	let r = Math.max(e, 0), i = V + r, a = i * t, o = r * (2 * V + r);
	if (t < 0 && a * a >= o) return null;
	let s = -a + Math.sqrt(a * a + (H - i) * (H + i)), c = 0, l = 0, u = 0;
	for (let e = 0; e < n; e++) {
		let t = s * (e / n) ** 2, r = s * ((e + 1) / n) ** 2, d = .5 * (t + r), f = (o + d * (d + 2 * a)) / (Math.sqrt(i * i + d * (d + 2 * a)) + V), p = r - t;
		c += Ae(f) * p, l += je(f) * p, u += Me(f) * p;
	}
	return [
		c,
		l,
		u
	];
}
function Fe(e, t) {
	let n = /* @__PURE__ */ new Float64Array(16);
	if (!t) return n;
	let [r, i, a] = t;
	for (let t = 0; t < 16; t++) n[t] = Math.exp(-(e.rayleigh[t] * r + e.mieExtinction[t] * i + e.ozone[t] * a));
	return n;
}
function Ie(e) {
	let t = Math.sin(e / 2);
	return 4 * Math.PI * t * t;
}
function Le({ direction: e, altitude: t, angularDiameter: n, strength: r = 1, coefficients: i }) {
	let a = n / 2, o = Ie(a), s = Ne(t), [c, l, u] = e, d = Math.sin(a), f = /* @__PURE__ */ new Float64Array(16), p = 0, m = (e) => {
		if (e < -s) return;
		let n = Fe(i, Pe(t, e, 512));
		for (let e = 0; e < 16; e++) f[e] += n[e];
		p++;
	};
	if (l - d > .1) m(l);
	else {
		let e = Math.sqrt(Math.max(0, 1 - l * l));
		for (let t = 0; t < 48; t++) {
			let n = (t + .5) / 48, r = -1, i = 1;
			for (let e = 0; e < 30; e++) {
				let e = .5 * (r + i);
				(Math.asin(e) + e * Math.sqrt(1 - e * e) + Math.PI / 2) / Math.PI < n ? r = e : i = e;
			}
			m(l + .5 * (r + i) * d * e);
		}
	}
	let h = /* @__PURE__ */ new Float64Array(16), g = l - d > .1 ? 1 : 48;
	if (p > 0) for (let e = 0; e < 16; e++) h[e] = be[e] * r / o * f[e] / p;
	return {
		radiance: Ee(Te(h)).map((e) => Math.max(0, e * ue)),
		visibleFraction: p / g,
		solidAngle: o,
		direction: [
			c,
			l,
			u
		]
	};
}
var Re = (e) => 3 / (16 * Math.PI) * (1 + e * e);
function ze(e, t = ce) {
	let n = t * t;
	return 3 / (8 * Math.PI) * (1 - n) / (2 + n) * (1 + e * e) / (1 + n - 2 * t * e) ** 1.5;
}
function Be(e, t, n, r, i = 8) {
	let a = n * r, o = e * t, s = new Float32Array(2 * o * a);
	return [Re, (e) => ze(e)].forEach((c, l) => {
		for (let u = 0; u < o; u++) {
			let d = -1 + 2 * Math.floor(u / t) / (e - 1), f = u % t * Math.PI / (t - 1), p = Math.sqrt(Math.max(0, 1 - d * d)), m = (l * o + u) * a, h = 0;
			for (let e = 0; e < a; e++) {
				let t = Math.floor(e / r), a = e % r, o = 0;
				for (let e = 0; e < i; e++) {
					let s = -1 + 2 * (t + (e + .5) / i) / n, l = Math.sqrt(Math.max(0, 1 - s * s));
					for (let e = 0; e < i; e++) {
						let t = Math.PI * (a + (e + .5) / i) / r;
						o += c(d * s + p * l * Math.cos(f - t)) + c(d * s + p * l * Math.cos(f + t));
					}
				}
				s[m + e] = o, h += o;
			}
			for (let e = 0; e < a; e++) s[m + e] /= h;
		}
	}), s;
}
var K = Math.sqrt(H * H - V * V), Ve = H - V, q = Math.PI, J = [
	0,
	1,
	2,
	3
], Y = (e) => J.map(e);
function He(e) {
	return {
		r: E(e.mul(-1 / 8)),
		m: E(e.mul(-1 / oe)),
		o: j(D(0), D(1).sub(y(e.sub(25)).div(15)))
	};
}
function Ue(e, t) {
	return Y((n) => e.rayleigh[n].mul(t.r).add(e.mieExtinction[n].mul(t.m)).add(e.ozone[n].mul(t.o)));
}
function We(e, t) {
	return Y((n) => {
		let r = e[n].mul(t), i = E(r.negate()), a = D(1).sub(i).div(j(r, 1e-12)), o = D(1).sub(r.mul(.5));
		return {
			weight: N(o, a, ne(.001, r)).mul(t),
			transmittance: i
		};
	});
}
function Ge(e, t, n, r, i, a = 1, o = 0) {
	let s = C(r, 0, t - 1), c = C(i, 0, n - 1), l = O(s), u = O(c), d = s.sub(l), f = c.sub(u), p = L(l), m = L(u), h = M(p.add(1), L(t - 1)), g = M(m.add(1), L(n - 1)), _ = (n, r) => e.element(r.mul(t).add(n).mul(a).add(o));
	return N(N(_(p, m), _(h, m), d), N(_(p, g), _(h, g), d), f);
}
function Ke(e, t) {
	let n = e.add(V), r = I(j(e.mul(e.add(2 * V)), 0)), i = n.mul(t), a = i.negate().add(I(j(i.mul(i).add(K * K).sub(r.mul(r)), 0))), o = D(Ve).sub(e), s = r.add(K);
	return {
		x: a.sub(o).div(j(s.sub(o), 1e-6)).mul(255),
		y: r.div(K).mul(63),
		rho: r,
		r: n
	};
}
function X(e, t, n, r, i) {
	let a = Ke(n, r), o = Ge(e, 256, 64, a.x, a.y).xyz, s = te(i.negate(), i, r.add(a.rho.div(a.r)));
	return Y((e) => E(t.rayleigh[e].mul(o.x).add(t.mieExtinction[e].mul(o.y)).add(t.ozone[e].mul(o.z)).negate()).mul(s));
}
var qe = (e) => D(e).div(15).pow(2).mul(Ve), Je = (e) => I(C(e.div(Ve), 0, 1)).mul(15), Z = -3 * q / 180, Q = 15 * q / 180, $ = .5 + Math.atan((-q / 2 - Z) / Q) / q, Ye = .5 + Math.atan((q / 2 - Z) / Q) / q, Xe = (e, t) => F(C(ie(D(e).div(t - 1).mul(Ye - $).add($ - .5).mul(q)).mul(Q).add(Z), -q / 2, q / 2)), Ze = (e, t) => S(x(C(e, -1, 1)).sub(Z).div(Q)).div(q).add(.5 - $).div(Ye - $).mul(t - 1), Qe = 1e-30, $e = (e) => ee(j(e, B(Qe)));
function et(e, t, n, r, i) {
	let a = [
		[C(Ze(n, 64), 0, 63), 64],
		[C(Je(t), 0, 15), 16],
		[C(r.add(1).mul(7.5), 0, 15), 16],
		[C(b(C(i, -1, 1)).mul(7 / q), 0, 7), 8]
	].map(([e, t]) => {
		let n = O(e), r = e.sub(n).toVar(), i = L(n).toVar();
		return {
			t: r,
			i0: i,
			i1: M(i.add(1), L(t - 1)).toVar()
		};
	}), o = [
		128,
		8192,
		8,
		1
	], s = [];
	for (let e = 0; e < 16; e++) {
		let t = L(0);
		a.forEach((n, r) => {
			t = t.add((e >> r & 1 ? n.i1 : n.i0).mul(o[r]));
		}), s.push(t.mul(8).toVar());
	}
	return Array.from({ length: 8 }, (t, n) => {
		let r = s.map((t) => e.element(t.add(n)));
		for (let e = 0; e < 4; e++) {
			let t = [];
			for (let n = 0; n < r.length; n += 2) t.push(N(r[n], r[n + 1], a[e].t));
			r = t;
		}
		return E(r[0]);
	});
}
function tt(e, t) {
	let n = Ze(t, 128);
	return Y((t) => E(Ge(e, 128, 1, n, D(0), 4, t)));
}
function nt(e, t) {
	let n = e.add(V).toVar(), r = n.mul(t).toVar(), i = e.mul(e.add(2 * V)).toVar(), a = r.mul(r).sub(i), o = t.lessThan(0).and(a.greaterThanEqual(0)).toVar(), s = i.div(j(r.negate().add(I(j(a, 0))), 1e-9)), c = r.negate().add(I(j(r.mul(r).add(D(H).sub(n).mul(n.add(H))), 0)));
	return {
		r: n,
		b: r,
		cGround: i,
		hitsGround: o,
		tMax: o.select(s, c).toVar()
	};
}
var rt = (e, t, n) => e.sub(t.mul(n)).div(j(I(D(1).sub(t.mul(t)).mul(D(1).sub(n.mul(n)))), 1e-4));
function it(e, t, n, r) {
	let i = t.mul(t.add(e.b.mul(2))), a = I(e.r.mul(e.r).add(i));
	return {
		h: j(e.cGround.add(i).div(a.add(V)), 0),
		muS: C(e.r.mul(n).add(t.mul(r)).div(a), -1, 1),
		mu: C(e.b.add(t).div(a), -1, 1)
	};
}
var at = (e) => e.mul(e).add(1).mul(3 / (16 * q));
function ot(e, t) {
	let n = t * t, r = 3 / (8 * q) * (1 - n) / (2 + n), i = j(D(1 + n).sub(e.mul(2 * t)), 1e-6);
	return e.mul(e).add(1).mul(r).div(i.mul(I(i)));
}
function st({ transmittance: e }, t = 256) {
	let n = 16384;
	return h(() => {
		let r = k;
		g(r.greaterThanEqual(L(n)), () => {
			v();
		});
		let i = D(r.mod(256)).div(255), a = D(r.div(256)).div(63).mul(K).toVar(), o = I(a.mul(a).add(V * V)).toVar(), s = D(H).sub(o), c = a.add(K), l = s.add(i.mul(c.sub(s))).toVar(), u = C(D(K * K).sub(a.mul(a)).sub(l.mul(l)).div(j(o.mul(l).mul(2), 1e-9)), -1, 1).toVar(), d = a.mul(a).toVar(), f = o.mul(u).mul(2).toVar(), p = z(0).toVar();
		_({
			start: A(0),
			end: A(t),
			type: "int",
			condition: "<"
		}, ({ i: e }) => {
			let n = D(e).div(t), r = D(e).add(1).div(t), i = l.mul(n.mul(n)), a = l.mul(r.mul(r)), s = i.add(a).mul(.5), c = s.mul(s.add(f)), u = He(j(d.add(c).div(I(o.mul(o).add(c)).add(V)), 0));
			p.addAssign(z(u.r, u.m, u.o).mul(a.sub(i)));
		}), e.element(r).assign(B(p, 0));
	})().compute(n, [64]);
}
var ct = 4 * q / 128;
function lt(e, t, n, r) {
	let i = D(e).add(D(n.div(r)).add(.5).div(r)).div(16).mul(2).sub(1), a = I(j(D(1).sub(i.mul(i)), 0)), o = D(t).add(D(n.mod(r)).add(.5).div(r)).mul(q / 8);
	return z(a.mul(w(o)), i, a.mul(F(o)));
}
function ut(e, t) {
	let n = Ze(t, 64);
	return Y((t) => Ge(e, 64, 1, n, D(0), 4, t));
}
function dt(e, { first: t, out: n, cellSamples: r = 2, steps: i = 20 }) {
	let { transmittance: a, transfer: o, multipleScattering: s, groundE: c, coefficients: l, sunSinRadius: u, mieG: d } = e, f = 131072, p = r * r;
	return h(() => {
		let e = k;
		g(e.greaterThanEqual(L(f)), () => {
			v();
		});
		let m = e.mod(128), h = e.div(128), y = Xe(h.mod(64), 64).toVar(), b = j(qe(h.div(64)), .001).toVar(), x = z(I(j(D(1).sub(y.mul(y)), 0)), y, 0).toVar(), S = Y(() => B(0).toVar()), w = t ? Y(() => B(0).toVar()) : null;
		_({
			start: A(0),
			end: A(p),
			type: "int",
			condition: "<",
			name: "ray"
		}, ({ ray: e }) => {
			let n = lt(m.div(8), m.mod(8), e, r).toVar(), o = T(n, x).toVar(), f = t ? at(o).toVar() : null, p = t ? ot(o, d).toVar() : null, h = t ? null : Array.from({ length: 8 }, () => B(0).toVar()), v = nt(b, n.y), E = Y(() => B(1).toVar());
			_({
				start: A(0),
				end: A(i),
				type: "int",
				condition: "<"
			}, ({ i: e }) => {
				let n = D(e).div(i), r = D(e).add(1).div(i), c = v.tMax.mul(n.mul(n)), d = v.tMax.mul(r.mul(r)).sub(c), m = it(v, c.add(d.mul(.5)), y, o), _ = He(m.h), b = Y((e) => l.rayleigh[e].mul(_.r)), x = Y((e) => l.mieScattering[e].mul(_.m)), C = We(Ue(l, _), d), T;
				if (t) {
					let e = X(a, l, m.h, m.muS, u);
					T = Y((t) => e[t].mul(b[t].mul(f).add(x[t].mul(p))));
				} else g(e.mod(2).equal(0), () => {
					let e = et(s, m.h, m.muS, m.mu, rt(o, m.mu, m.muS));
					for (let t = 0; t < 8; t++) h[t].assign(e[t]);
				}), T = Y((e) => b[e].mul(h[e]).add(x[e].mul(h[4 + e])));
				for (let e of J) S[e].addAssign(E[e].mul(T[e]).mul(C[e].weight)), w && w[e].addAssign(E[e].mul(b[e].add(x[e])).mul(C[e].weight)), E[e].mulAssign(C[e].transmittance);
			}), g(v.hitsGround, () => {
				let e = C(v.r.mul(y).add(v.tMax.mul(o)).div(V), -1, 1), n;
				if (t) {
					let t = X(a, l, D(0), e, u);
					n = Y((n) => t[n].mul(j(e, 0)));
				} else n = ut(c, e);
				for (let e of J) S[e].addAssign(E[e].mul(n[e]).mul(l.albedo[e]).mul(1 / q));
			});
		});
		for (let t of J) n.element(e.mul(4).add(t)).assign(S[t].div(p)), w && o.element(e.mul(4).add(t)).assign(w[t].div(p));
	})().compute(f, [64]);
}
function ft(e, { incoming: t, stage: n }) {
	let { transfer: r, phaseCells: i, multipleScattering: a, psiSum: o, groundE: s } = e, c = 131072, l = n === "last";
	return h(() => {
		let e = k;
		g(e.greaterThanEqual(L(c)), () => {
			v();
		});
		let u = e.mod(128), d = e.div(128), f = d.mul(128), p = null;
		if (l) {
			let e = Y(() => B(0).toVar());
			_({
				start: A(0),
				end: A(128),
				type: "int",
				condition: "<"
			}, ({ i: t }) => {
				for (let n of J) e[n].addAssign(r.element(f.add(L(t)).mul(4).add(n)));
			}), p = Y((t) => {
				let n = M(e[t].div(128), .95);
				return n.div(D(1).sub(n)).toVar();
			});
		}
		for (let r = 0; r < 2; r++) {
			let s = Y(() => B(0).toVar());
			_({
				start: A(0),
				end: A(32),
				type: "int",
				condition: "<"
			}, ({ i: e }) => {
				let n = i.element(L(r * 128).add(u).mul(32).add(L(e))).toVar();
				for (let r = 0; r < 4; r++) {
					let i = f.add(L(e).mul(4).add(r)).mul(4), a = n.element(A(r));
					for (let e of J) s[e].addAssign(t.element(i.add(e)).mul(a));
				}
			});
			for (let t of J) {
				let i = e.mul(8).add(r * 4 + t);
				n === "first" ? (o.element(i).assign(s[t]), a.element(i).assign($e(s[t]))) : n === "middle" ? (o.element(i).addAssign(s[t]), a.element(i).assign($e(s[t]))) : a.element(i).assign($e(o.element(i).add(s[t].mul(p[t].add(1)))));
			}
		}
		l || g(d.lessThan(L(64)).and(u.equal(L(0))), () => {
			let e = Y(() => B(0).toVar());
			_({
				start: A(64),
				end: A(128),
				type: "int",
				condition: "<"
			}, ({ i: n }) => {
				let r = L(n).div(8), i = D(r).add(.5).div(16).mul(2).sub(1);
				for (let r of J) e[r].addAssign(t.element(f.add(L(n)).mul(4).add(r)).mul(i));
			});
			for (let t of J) s.element(d.mul(4).add(t)).assign(e[t].mul(ct));
		});
	})().compute(c, [64]);
}
var pt = 4;
function mt({ transmittance: e, multipleScattering: t, coefficients: n, sunSinRadius: r, mieG: i }, a, o, s, c) {
	let l = Y(() => B(0).toVar()), u = Y(() => B(1).toVar()), d = t ? Array.from({ length: 8 }, () => B(0).toVar()) : null, f = at(s).toVar(), p = ot(s, i).toVar(), m = a.tMax;
	return _({
		start: A(0),
		end: A(c),
		type: "int",
		condition: "<"
	}, ({ i }) => {
		let h = D(i).div(c), _ = D(i).add(1).div(c), v = m.mul(h.mul(h)), y = m.mul(_.mul(_)).sub(v), b = it(a, v.add(y.mul(.5)), o, s), x = He(b.h), S = Y((e) => n.rayleigh[e].mul(x.r)), C = Y((e) => n.mieScattering[e].mul(x.m)), w = X(e, n, b.h, b.muS, r), T = We(Ue(n, x), y);
		d && g(i.mod(pt).equal(0), () => {
			let e = et(t, b.h, b.muS, b.mu, rt(s, b.mu, b.muS));
			for (let t = 0; t < 8; t++) d[t].assign(e[t]);
		});
		for (let e of J) {
			let t = w[e].mul(S[e].mul(f).add(C[e].mul(p)));
			d && (t = t.add(S[e].mul(d[e])).add(C[e].mul(d[4 + e]))), l[e].addAssign(u[e].mul(t).mul(T[e].weight)), u[e].mulAssign(T[e].transmittance);
		}
	}), {
		L: l,
		throughput: u
	};
}
function ht(e, { sqrtDirections: t = 12, steps: n = 32 } = {}) {
	let { irradiance: r } = e, i = t * t, a = D(.001);
	return h(() => {
		let o = k;
		g(o.greaterThanEqual(L(128)), () => {
			v();
		});
		let s = Xe(o, 128).toVar(), c = z(I(j(D(1).sub(s.mul(s)), 0)), s, 0).toVar(), l = Y(() => B(0).toVar());
		_({
			start: A(0),
			end: A(i),
			type: "int",
			condition: "<",
			name: "dirIndex"
		}, ({ dirIndex: r }) => {
			let i = D(r.div(t)).add(.5).div(t), o = D(r.mod(t)).add(.5).div(t), u = I(i), d = o.mul(2 * q), f = z(u.mul(w(d)), I(j(D(1).sub(i), 0)), u.mul(F(d))).toVar(), { L: p } = mt(e, nt(a, f.y), s, T(f, c), n);
			for (let e of J) l[e].addAssign(p[e]);
		});
		for (let e of J) r.element(o.mul(4).add(e)).assign($e(l[e].mul(q / i)));
	})().compute(128, [64]);
}
var gt = (e) => D(e).div(255).pow(2).mul(q);
function _t(e, { width: t, height: n, steps: r = 40, multipleScattering: i = !0 }) {
	let { sky: a, skyRows: o, irradiance: s, coefficients: c, rgb: l, sunDirection: u, altitude: d, sunSinRadius: f, transmittance: p } = e, m = i ? e : {
		...e,
		multipleScattering: null
	}, _ = 256 * n;
	return [h(() => {
		let e = k;
		g(e.greaterThanEqual(L(_)), () => {
			v();
		});
		let t = D(1).sub(D(e.div(256)).add(.5).div(n)).mul(q), i = w(t).toVar(), a = j(d, .001).toVar(), h = u.y.toVar(), y = F(t).mul(w(gt(e.mod(256)))).mul(I(j(D(1).sub(h.mul(h)), 0))).add(i.mul(h)).toVar(), b = nt(a, i), { L: x, throughput: S } = mt(m, b, h, y, r);
		g(b.hitsGround, () => {
			let e = C(b.r.mul(h).add(b.tMax.mul(y)).div(V), -1, 1).toVar(), t = X(p, c, D(0), e, f), n = tt(s, e);
			for (let r of J) x[r].addAssign(S[r].mul(c.albedo[r]).mul(1 / q).mul(t[r].mul(j(e, 0)).add(n[r])));
		});
		let E = Y((e) => x[e].mul(c.solar[e])), O = (e) => E.reduce((t, n, r) => t.add(T(n, l[e * 4 + r])), D(0));
		o.element(e).assign(B(j(z(O(0), O(1), O(2)), z(0)), 1));
	})().compute(_, [64]), h(() => {
		let e = k;
		g(e.greaterThanEqual(L(t * n)), () => {
			v();
		});
		let r = D(e.mod(t)).add(.5).div(t).sub(.5).mul(2 * q).sub(S(u.z, u.x)), i = y(S(F(r), w(r))), s = I(i.div(q)).mul(255).toVar(), c = M(O(s), 254).toVar(), l = e.div(t).mul(256).add(L(c)).toVar();
		a.element(e).assign(N(o.element(l), o.element(l.add(1)), s.sub(c)));
	})().compute(t * n, [64])];
}
// src/addons/physical-sky/EnvironmentCDF.js
var vt = (e) => Math.ceil((e + 1) * 16 / 256) * 64;
function yt(e, t, n) {
	let r = A(0).toVar(), i = A(e - 1).toVar();
	return _({
		start: A(0),
		end: A(Math.ceil(Math.log2(e)) + 1),
		type: "int",
		condition: "<",
		name: "step"
	}, () => {
		g(r.lessThan(i), () => {
			let e = r.add(i).div(2).toVar();
			g(t(e).lessThanEqual(n), () => {
				r.assign(e.add(1));
			}).Else(() => {
				i.assign(e);
			});
		});
	}), r;
}
function bt({ pixels: e, rows: t, prefix: r, stats: i, cdf: a, width: o, height: s }) {
	let c = vt(o), l = (e, t, n) => L(t).mul(L(c)).add(L(e).mul(L(4))).add(L(n)), u = (e) => F(D(e).add(.5).mul(Math.PI / s)), d = (t, r, i) => T(e.element(t.mul(o).add(r)).xyz, n).mul(i), f = () => g(k.greaterThan(L(0)), () => {
		v();
	}), p = h(() => {
		let e = k;
		g(e.greaterThanEqual(L(s)), () => {
			v();
		});
		let n = u(e).toVar(), r = D(0).toVar();
		_({
			start: A(0),
			end: A(o),
			type: "int",
			condition: "<"
		}, ({ i: t }) => {
			r.addAssign(d(e, L(t), n));
		}), t.element(e).assign(B(r, 0, 0, 0));
	})().compute(s, [64]), m = h(() => {
		f();
		let e = D(0).toVar();
		_({
			start: A(0),
			end: A(s),
			type: "int",
			condition: "<"
		}, ({ i: n }) => {
			e.addAssign(t.element(n).x);
		}), i.element(0).assign(B(e, e.div(o * s), 0, 0));
	})().compute(1, [1]), y = h(() => {
		let e = k;
		g(e.greaterThanEqual(L(s)), () => {
			v();
		});
		let n = u(e).toVar(), a = i.element(0).y.toVar(), c = D(0).toVar(), l = D(0).toVar();
		_({
			start: A(0),
			end: A(o),
			type: "int",
			condition: "<"
		}, ({ i: t }) => {
			let i = d(e, L(t), n).toVar();
			c.addAssign(i), l.addAssign(j(i.sub(a), 0)), r.element(e.mul(o).add(L(t))).assign(ae(c, l));
		}), t.element(e).assign(B(c, l, 0, 0));
	})().compute(s, [64]), b = h(() => {
		f();
		let e = D(0).toVar();
		_({
			start: A(0),
			end: A(s),
			type: "int",
			condition: "<"
		}, ({ i: n }) => {
			e.addAssign(t.element(n).y);
		});
		let n = i.element(0).toVar();
		i.element(1).assign(P(e.greaterThan(0), B(e, n.y, 1, 0), B(n.x, 0, 0, 0)));
	})().compute(1, [1]), x = () => i.element(0).x.mul(1e-4 / (o * s)), S = h(() => {
		let e = k;
		g(e.greaterThanEqual(L(s)), () => {
			v();
		});
		let n = x().toVar(), c = i.element(1).z.greaterThan(0).toVar(), u = t.element(e).toVar(), d = P(c, u.y, u.x).add(n.mul(o)).toVar(), f = D(0).toVar();
		_({
			start: A(0),
			end: A(o),
			type: "int",
			condition: "<"
		}, ({ i: t }) => {
			let i = r.element(e.mul(o).add(L(t))).toVar(), s = P(c, i.y, i.x).add(n.mul(D(t).add(1))).div(j(d, 1e-30)), u = P(d.greaterThan(0), P(t.equal(A(o - 1)), D(1), s), D(0)).toVar();
			a.element(l(t, e, 0)).assign(u), a.element(l(t, e, 1)).assign(f), f.assign(u);
		});
	})().compute(s, [64]), C = h(() => {
		f();
		let e = x().mul(o).toVar(), n = i.element(1).z.greaterThan(0).toVar(), r = (r) => {
			let i = t.element(r);
			return P(n, i.y, i.x).add(e);
		}, c = D(0).toVar();
		_({
			start: A(0),
			end: A(s),
			type: "int",
			condition: "<"
		}, ({ i: e }) => {
			c.addAssign(r(e));
		});
		let u = D(0).toVar(), d = D(0).toVar();
		_({
			start: A(0),
			end: A(s),
			type: "int",
			condition: "<"
		}, ({ i: e }) => {
			u.addAssign(r(e));
			let t = P(e.equal(A(s - 1)), D(1), u.div(j(c, 1e-30))), n = P(c.greaterThan(0), t, D(0)).toVar();
			a.element(l(o, e, 0)).assign(n), a.element(l(o, e, 1)).assign(d), d.assign(n);
		});
	})().compute(1, [1]), w = 2 * o * s;
	return [
		p,
		m,
		y,
		b,
		S,
		C,
		h(() => {
			let e = k;
			g(e.greaterThanEqual(L(w + 2 * s)), () => {
				v();
			}), g(e.lessThan(L(w)), () => {
				let t = e.mod(2 * o).toVar(), n = e.div(2 * o).toVar(), r = yt(o, (e) => a.element(l(e, n, 0)), D(t).div(2 * o));
				a.element(l(t.shiftRight(L(1)), n, L(2).add(t.bitAnd(L(1))))).assign(D(r));
			}).Else(() => {
				let t = e.sub(L(w)).toVar(), n = yt(s, (e) => a.element(l(o, e, 0)), D(t).div(2 * s));
				a.element(l(o, t.shiftRight(L(1)), L(2).add(t.bitAnd(L(1))))).assign(D(n));
			});
		})().compute(w + 2 * s, [64])
	];
}
// src/addons/physical-sky/PhysicalSky.js
var xt = /* @__PURE__ */ e({ PhysicalSky: () => Ct });
function St(e, t, n) {
	let r = new o(null, e, t, n, c);
	return r.source.dataReady = !1, r.needsUpdate = !0, r._isPhysicalSky = !0, r;
}
var Ct = class {
	constructor(e = 1024, t = 512, n = {}) {
		this.width = e, this.height = t, this._quality = n, this.lastRenderTime = 0, this._texture = St(e, t, d), this._texture.mapping = s, this._texture.colorSpace = u, this._texture.minFilter = l, this._texture.magFilter = l, this._texture.wrapS = f, this._texture.wrapT = a, this._texture.generateMipmaps = !1, this._cdfTexture = St(e + 1, t, d), this._rec709Weights = we(ue), this._attrs = null, this._kernels = null, this._airKey = null, this._transmittanceBuilt = !1;
	}
	_init() {
		let e = (e) => Array.from({ length: e }, () => R(new m())), n = e(24);
		this._uniforms = {
			coefficient: n,
			rgb: e(12),
			sunDirection: R(new p(0, 1, 0)),
			altitude: R(.05),
			sunSinRadius: R(.0046)
		};
		let r = (e) => t(e, 4);
		this._attrs = {
			transmittance: r(16384),
			incomingA: r(524288),
			incomingB: r(524288),
			transfer: r(524288),
			multipleScattering: r(1048576),
			psiSum: r(1048576),
			groundE: r(256),
			irradiance: r(512),
			sky: r(this.width * this.height),
			skyRows: r(256 * this.height),
			cdfRows: r(this.height),
			cdfPrefix: t(this.width * this.height, 2),
			cdfStats: r(2),
			cdf: t(vt(this.width) * this.height, 1),
			phaseCells: new i(Be(16, 8, 16, 8), 4)
		};
		let a = (e, t = "vec4") => re(this._attrs[e], t, this._attrs[e].count), o = (e) => n.slice(e * 4, e * 4 + 4), s = {
			transmittance: a("transmittance"),
			transfer: a("transfer"),
			psiSum: a("psiSum"),
			groundE: a("groundE"),
			phaseCells: a("phaseCells"),
			multipleScattering: a("multipleScattering"),
			irradiance: a("irradiance"),
			sky: a("sky"),
			skyRows: a("skyRows"),
			coefficients: {
				rayleigh: o(0),
				mieScattering: o(1),
				mieExtinction: o(2),
				ozone: o(3),
				solar: o(4),
				albedo: o(5)
			},
			rgb: this._uniforms.rgb,
			sunDirection: this._uniforms.sunDirection,
			altitude: this._uniforms.altitude,
			sunSinRadius: this._uniforms.sunSinRadius,
			mieG: ce
		}, c = this._quality, l = a("incomingA"), u = a("incomingB");
		this._kernels = {
			transmittance: st(s),
			air: [
				dt(s, {
					first: !0,
					out: l,
					...c.incoming
				}),
				ft(s, {
					incoming: l,
					stage: "first"
				}),
				dt(s, {
					first: !1,
					out: u,
					...c.incoming
				}),
				ft(s, {
					incoming: u,
					stage: "middle"
				}),
				dt(s, {
					first: !1,
					out: l,
					...c.incoming
				}),
				ft(s, {
					incoming: l,
					stage: "last"
				}),
				ht(s, c.irradiance)
			],
			sky: _t(s, {
				width: this.width,
				height: this.height,
				...c.sky
			}),
			cdf: bt({
				pixels: s.sky,
				rows: a("cdfRows"),
				prefix: a("cdfPrefix", "vec2"),
				stats: a("cdfStats"),
				cdf: a("cdf", "float"),
				width: this.width,
				height: this.height
			})
		}, this._setSpectrum(4, be);
	}
	_setColorWeights() {
		let e = this._rec709Weights, t = r(), n = [
			0,
			0,
			0,
			0
		];
		for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
			for (let a = 0; a < 4; a++) {
				let o = i * 4 + a;
				n[a] = t ? t[r * 3] * e[o] + t[r * 3 + 1] * e[16 + o] + t[r * 3 + 2] * e[32 + o] : e[r * 16 + o];
			}
			this._uniforms.rgb[r * 4 + i].value.fromArray(n);
		}
	}
	_copyToTextures(e) {
		let t = e.backend;
		e.initTexture(this._texture), e.initTexture(this._cdfTexture);
		let n = t.device.createCommandEncoder({ label: "PhysicalSky" });
		n.copyBufferToTexture({
			buffer: t.get(this._attrs.sky).buffer,
			bytesPerRow: this.width * 16,
			rowsPerImage: this.height
		}, { texture: t.get(this._texture).texture }, [this.width, this.height]), n.copyBufferToTexture({
			buffer: t.get(this._attrs.cdf).buffer,
			bytesPerRow: vt(this.width) * 4,
			rowsPerImage: this.height
		}, { texture: t.get(this._cdfTexture).texture }, [this.width + 1, this.height]), t.device.queue.submit([n.finish()]);
	}
	_setSpectrum(e, t) {
		for (let n = 0; n < 4; n++) this._uniforms.coefficient[e * 4 + n].value.set(t[n * 4], t[n * 4 + 1], t[n * 4 + 2], t[n * 4 + 3]);
	}
	bake(e, t) {
		let n = performance.now();
		this._kernels || this._init();
		let r = {
			airDensity: t.airDensity,
			turbidity: t.turbidity,
			ozone: t.ozone,
			groundAlbedo: [...t.groundAlbedo]
		}, i = ke(r), a = Math.max(t.altitude, 1) / 1e3, o = t.sunAngularDiameter / 2, s = this._uniforms;
		s.sunDirection.value.fromArray(t.sunDirection).normalize(), s.altitude.value = a, s.sunSinRadius.value = Math.sin(o), this._setColorWeights();
		let c = [];
		this._transmittanceBuilt ||= (c.push(this._kernels.transmittance), !0);
		let l = JSON.stringify([r, s.sunSinRadius.value]);
		l !== this._airKey && (this._setSpectrum(0, i.rayleigh), this._setSpectrum(1, i.mieScattering), this._setSpectrum(2, i.mieExtinction), this._setSpectrum(3, i.ozone), this._setSpectrum(5, i.albedo), c.push(...this._kernels.air), this._airKey = l), c.push(...this._kernels.sky, ...this._kernels.cdf), e.compute(c), this._copyToTextures(e);
		let u = e.getArrayBufferAsync(this._attrs.cdfStats).then((e) => {
			let t = new Float32Array(e);
			return {
				totalSum: t[4],
				radianceIntegral: 2 * Math.PI * Math.PI * t[0] / (this.width * this.height)
			};
		}), d = Le({
			direction: [
				s.sunDirection.value.x,
				s.sunDirection.value.y,
				s.sunDirection.value.z
			],
			altitude: a,
			angularDiameter: t.sunAngularDiameter,
			strength: t.sunStrength ?? 1,
			coefficients: i
		});
		return d.cosHalfAngle = Math.cos(o), d.sinHalfAngle = Math.sin(o), d.horizonSin = Ne(a), this.lastRenderTime = performance.now() - n, {
			texture: this._texture,
			cdfTexture: this._cdfTexture,
			sun: d,
			stats: u
		};
	}
	async readBack(e) {
		let [t, n, r] = await Promise.all([
			"sky",
			"cdf",
			"cdfStats"
		].map((t) => e.getArrayBufferAsync(this._attrs[t])));
		return {
			pixels: new Float32Array(t),
			cdf: new Float32Array(n),
			cdfStride: vt(this.width),
			stats: new Float32Array(r)
		};
	}
	getLastRenderTime() {
		return this.lastRenderTime;
	}
	dispose() {
		for (let e of Object.values(this._kernels ?? {}).flat()) e.dispose();
		for (let e of Object.values(this._attrs ?? {})) e.dispose();
		this._kernels = null, this._attrs = null, this._texture.dispose(), this._cdfTexture.dispose();
	}
};
export { xt as n, Ct as t };
