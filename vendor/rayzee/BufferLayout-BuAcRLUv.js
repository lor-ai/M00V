// src/scene/BufferLayout.js
var e = {
	FLOATS_PER_TRIANGLE: 20,
	POSITION_A_OFFSET: 0,
	POSITION_B_OFFSET: 4,
	POSITION_C_OFFSET: 8,
	NORMAL_A_PACKED_OFFSET: 3,
	NORMAL_B_PACKED_OFFSET: 7,
	NORMAL_C_PACKED_OFFSET: 11,
	UV_AB_OFFSET: 12,
	UV_C_OFFSET: 16,
	MATERIAL_FLAGS_OFFSET: 18,
	MESH_INDEX_OFFSET: 19
}, t = 16777215;
function n(e) {
	return !e || !((e.transmission || 0) === 0 && (!(e.transparent | 0) || (e.opacity ?? 1) >= 1)) ? 0 : e.alphaMode | 0 ? 2 : 1;
}
function r(e, r) {
	return (e & t | (r?.side ?? 0) << 24 | n(r) << 26 | (r?.emissiveSide ?? r?.side ?? 0) << 28) >>> 0;
}
function i(e, t, n) {
	let r = Math.sqrt(e * e + t * t + n * n);
	r > 0 ? (e /= r, t /= r, n /= r) : (e = 0, t = 0, n = 1);
	let i = Math.abs(e) + Math.abs(t) + Math.abs(n), a = e / i, o = t / i;
	if (n < 0) {
		let e = a, t = o;
		a = (1 - Math.abs(t)) * (e >= 0 ? 1 : -1), o = (1 - Math.abs(e)) * (t >= 0 ? 1 : -1);
	}
	let s = Math.round(Math.min(1, Math.max(-1, a)) * 32767) & 65535;
	return ((Math.round(Math.min(1, Math.max(-1, o)) * 32767) & 65535) << 16 | s) >>> 0;
}
var a = {
	SLOTS_PER_MATERIAL: 35,
	FLOATS_PER_MATERIAL: 140,
	IOR: 0,
	TRANSMISSION: 1,
	THICKNESS: 2,
	EMISSIVE_INTENSITY: 3,
	ATTENUATION_COLOR: 4,
	ATTENUATION_DISTANCE: 7,
	OPACITY: 8,
	SIDE: 9,
	TRANSPARENT: 10,
	ALPHA_TEST: 11,
	ALPHA_MODE: 12,
	DEPTH_WRITE: 13,
	NORMAL_SCALE: 14,
	DIFFUSE_ROUGHNESS_MAP_INDEX: 15,
	COLOR: 16,
	METALNESS: 19,
	EMISSIVE: 20,
	ROUGHNESS: 23,
	ALBEDO_MAP_INDEX: 24,
	NORMAL_MAP_INDEX: 25,
	ROUGHNESS_MAP_INDEX: 26,
	METALNESS_MAP_INDEX: 27,
	EMISSIVE_MAP_INDEX: 28,
	BUMP_MAP_INDEX: 29,
	CLEARCOAT: 30,
	CLEARCOAT_ROUGHNESS: 31,
	DISPERSION: 32,
	DIFFUSE_ROUGHNESS: 33,
	SHEEN: 34,
	SHEEN_ROUGHNESS: 35,
	SHEEN_COLOR: 36,
	DIFFUSE_TRANSMISSION: 39,
	SPECULAR_INTENSITY: 40,
	SPECULAR_COLOR: 41,
	IRIDESCENCE: 44,
	IRIDESCENCE_IOR: 45,
	IRIDESCENCE_THICKNESS_RANGE: 46,
	BUMP_SCALE: 48,
	DISPLACEMENT_SCALE: 49,
	DISPLACEMENT_MAP_INDEX: 50,
	DISPLACEMENT_BIAS: 51,
	ALBEDO_TRANSFORM: 52,
	NORMAL_TRANSFORM: 60,
	ROUGHNESS_TRANSFORM: 68,
	METALNESS_TRANSFORM: 76,
	EMISSIVE_TRANSFORM: 84,
	BUMP_TRANSFORM: 92,
	DISPLACEMENT_TRANSFORM: 100,
	SUBSURFACE_COLOR: 108,
	SUBSURFACE: 111,
	SUBSURFACE_RADIUS: 112,
	SUBSURFACE_RADIUS_SCALE: 115,
	SUBSURFACE_ANISOTROPY: 116,
	ANISOTROPY: 117,
	ANISOTROPY_ROTATION: 118,
	ANISOTROPY_MAP_INDEX: 119,
	TRANSMISSION_MAP_INDEX: 120,
	CLEARCOAT_MAP_INDEX: 121,
	CLEARCOAT_ROUGHNESS_MAP_INDEX: 122,
	SHEEN_COLOR_MAP_INDEX: 123,
	SHEEN_ROUGHNESS_MAP_INDEX: 124,
	IRIDESCENCE_MAP_INDEX: 125,
	IRIDESCENCE_THICKNESS_MAP_INDEX: 126,
	SPECULAR_INTENSITY_MAP_INDEX: 127,
	SPECULAR_COLOR_MAP_INDEX: 128,
	DIFFUSE_TRANSMISSION_COLOR: 129,
	DIFFUSE_TRANSMISSION_MAP_INDEX: 132,
	DIFFUSE_TRANSMISSION_COLOR_MAP_INDEX: 133,
	CLEARCOAT_NORMAL_MAP_INDEX: 134,
	CLEARCOAT_NORMAL_SCALE: 135,
	BUMP_DISTANCE: 136,
	BUMP_MAP_WIDTH: 137,
	BUMP_MAP_HEIGHT: 138,
	RELATIVE_IOR: 139,
	SLOT: {
		IOR_TRANSMISSION: 0,
		ATTENUATION: 1,
		OPACITY_ALPHA: 2,
		ALPHA_MODE: 3,
		COLOR_METALNESS: 4,
		EMISSIVE_ROUGHNESS: 5,
		MAP_INDICES_A: 6,
		MAP_INDICES_B: 7,
		DISPERSION_SHEEN: 8,
		SHEEN_COLOR: 9,
		SPECULAR: 10,
		IRIDESCENCE: 11,
		BUMP_DISPLACEMENT: 12,
		ALBEDO_TRANSFORM_A: 13,
		ALBEDO_TRANSFORM_B: 14,
		NORMAL_TRANSFORM_A: 15,
		NORMAL_TRANSFORM_B: 16,
		ROUGHNESS_TRANSFORM_A: 17,
		ROUGHNESS_TRANSFORM_B: 18,
		METALNESS_TRANSFORM_A: 19,
		METALNESS_TRANSFORM_B: 20,
		EMISSIVE_TRANSFORM_A: 21,
		EMISSIVE_TRANSFORM_B: 22,
		BUMP_TRANSFORM_A: 23,
		BUMP_TRANSFORM_B: 24,
		DISPLACEMENT_TRANSFORM_A: 25,
		DISPLACEMENT_TRANSFORM_B: 26,
		SUBSURFACE_A: 27,
		SUBSURFACE_B: 28,
		SUBSURFACE_C: 29,
		EXT_MAP_INDICES_A: 30,
		EXT_MAP_INDICES_B: 31,
		EXT_MAP_INDICES_C: 32,
		EXT_MAP_INDICES_D: 33,
		BUMP: 34
	}
}, o = (e) => Number.isFinite(e) && e > 0 ? e : 0, s = 1073741824, c = 1073741824, l = 1073741823, u = {
	TRIANGLE_LEAF: 1073741824,
	BLAS_POINTER_LEAF: 1073741825,
	FRONTIER: 1073741826,
	CLUSTER_LEAF: 1073741827
}, d = 1073741840, f = 268435455, p = 1073741823, m = 2147483648, h = 1073741824, g = 20, _ = 1e-5, v = 2147483648, y = (1 << g) - 1;
function b(e, t, n = null) {
	let r = n === null, i = new Float32Array(r ? 8 : t * 8), a = new Uint32Array(i.buffer), o = [];
	for (let s = 0; s < t; s++) {
		let t = r ? 0 : s * 8;
		x(e, s * 12, i, a, t) <= 1e-5 || (o.push(s), r || (i.fill(0, t, t + 8), a[t + 3] = n + o.length - 1, a[t + 4] = v));
	}
	if (r) return { sheared: o.length };
	let s = new Float32Array(o.length * 12);
	return o.forEach((t, n) => s.set(e.subarray(t * 12, t * 12 + 12), n * 12)), {
		packed: i,
		full: s,
		sheared: Uint32Array.from(o)
	};
}
function x(e, t, n, r, i) {
	let a = Math.hypot(e[t], e[t + 1], e[t + 2]) || 1, o = Math.hypot(e[t + 4], e[t + 5], e[t + 6]) || 1, s = Math.hypot(e[t + 8], e[t + 9], e[t + 10]) || 1, c = e[t] / a, l = e[t + 1] / a, u = e[t + 2] / a, d = e[t + 4] / o, f = e[t + 5] / o, p = e[t + 6] / o, m = e[t + 8] / s, h = e[t + 9] / s, g = e[t + 10] / s;
	c * (f * g - p * h) - l * (d * g - p * m) + u * (d * h - f * m) < 0 && (s = -s, m = -m, h = -h, g = -g);
	let _ = Math.max(Math.abs(c * d + l * f + u * p), Math.abs(c * m + l * h + u * g), Math.abs(d * m + f * h + p * g)), v, b, x, S, C = c + f + g;
	if (C > 0) {
		let e = Math.sqrt(C + 1) * 2;
		v = (p - h) / e, b = (m - u) / e, x = (l - d) / e, S = e / 4;
	} else if (c > f && c > g) {
		let e = Math.sqrt(1 + c - f - g) * 2;
		v = e / 4, b = (d + l) / e, x = (m + u) / e, S = (p - h) / e;
	} else if (f > g) {
		let e = Math.sqrt(1 + f - c - g) * 2;
		v = (d + l) / e, b = e / 4, x = (h + p) / e, S = (m - u) / e;
	} else {
		let e = Math.sqrt(1 + g - c - f) * 2;
		v = (m + u) / e, b = (h + p) / e, x = e / 4, S = (l - d) / e;
	}
	let w = Math.abs(v), T = Math.abs(b), E = Math.abs(x), D = Math.abs(S), O = w >= T && w >= E && w >= D ? 0 : T >= E && T >= D ? 1 : E >= D ? 2 : 3, k = ((O === 0 ? v : O === 1 ? b : O === 2 ? x : S) < 0 ? -1 : 1) / Math.hypot(v, b, x, S) * Math.SQRT2 * .5 * y, A = (e) => Math.min(y, Math.max(0, Math.round(e * k + .5 * y))), j = A(O === 0 ? b : v), M = A(O <= 1 ? x : b), N = A(O <= 2 ? S : x), P = e[t + 3] / a, F = e[t + 7] / o, I = e[t + 11] / s;
	return n[i] = -(c * P + d * F + m * I), n[i + 1] = -(l * P + f * F + h * I), n[i + 2] = -(u * P + p * F + g * I), r[i + 3] = (j | (M & 4095) << 20) >>> 0, r[i + 4] = (M >>> 12 | N << 8 | O << 28) >>> 0, n[i + 5] = a, n[i + 6] = o, n[i + 7] = s, _;
}
var S = /* @__PURE__ */ new Float32Array(1), C = new Uint32Array(S.buffer);
function w(e) {
	let t = Math.fround(e);
	return t <= e ? t : (S[0] = t, C[0] += t > 0 ? -1 : 1, S[0]);
}
function T(e, t) {
	return Math.max(Math.abs(e), Math.abs(t), 1e-30) * 2 ** -21;
}
var E = [
	2,
	4,
	5
];
function D(e, t, n, r, i, a, o) {
	let s = 0;
	for (let c = 0; c < 3; c++) {
		let l = Infinity, u = -Infinity;
		for (let e = 0; e < i; e++) l = Math.min(l, r[e * 6 + c]), u = Math.max(u, r[e * 6 + 3 + c]);
		if (a && (a[o + c] = l, a[o + 3 + c] = u), !(l <= u)) {
			e[n + E[c]] = k, t[n + 6 + c] = 0, t[n + 9 + c] = 0;
			continue;
		}
		let d = T(l, u), f = w(l - d), p = Math.max(-126, Math.ceil(Math.log2((u + d - f) / 255)));
		for (; Math.fround(f + 255 * 2 ** p) < u + d;) p++;
		let m = 2 ** p;
		e[n + E[c]] = f, s |= p + 127 << c * 8;
		let h = 0, g = 0;
		for (let e = 0; e < i; e++) {
			let t = r[e * 6 + c], n = r[e * 6 + 3 + c], i = T(t, n);
			h |= Math.max(0, Math.min(255, Math.floor((t - i - f) / m))) << e * 8, g |= Math.max(0, Math.min(255, Math.ceil((n + i - f) / m))) << e * 8;
		}
		t[n + 6 + c] = h >>> 0, t[n + 9 + c] = g >>> 0;
	}
	t[n + 1] = s >>> 0;
}
var O = 1 << 27, k = 1e30;
function A(e) {
	return new Uint32Array(e.buffer, e.byteOffset, e.length);
}
function j(e, t) {
	if (e >= 1073741824) throw RangeError(`${t} is ${e.toLocaleString()}, at or past the BVH index limit of ${s.toLocaleString()}. Node indices are stored as u32 bit patterns and the leaf tags occupy everything above that.`);
	return e;
}
var M = Object.freeze({
	VEC4S: 8,
	RAMP: 64,
	MAX: 16
});
export { i as C, x as S, n as T, j as _, m as a, o as b, h as c, c as d, l as f, d as g, M as h, s as i, _ as l, t as m, O as n, f as o, e as p, u as r, p as s, k as t, a as u, A as v, r as w, b as x, D as y };
