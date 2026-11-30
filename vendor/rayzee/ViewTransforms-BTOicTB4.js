import { ACESFilmicToneMapping as e, AgXToneMapping as t, CineonToneMapping as n, LinearToneMapping as r, NeutralToneMapping as i, NoToneMapping as a, ReinhardToneMapping as o } from "three";
// src/color/ActiveColor.js
var s = "Linear Rec.709 (sRGB)", c = null;
function l() {
	return c;
}
function u(e) {
	c = e, e?._publishWorkingMatrix?.();
}
function d(e) {
	c === null && (c = e);
}
// src/color/BuiltinViews.js
var f = (e) => Math.min(Math.max(e, 0), 1);
function p(e, t, n, r, i) {
	i[0] = f(e), i[1] = f(t), i[2] = f(n);
}
function m(e, t, n, r, i) {
	i[0] = f(e * r), i[1] = f(t * r), i[2] = f(n * r);
}
function h(e, t, n, r, i) {
	e *= r, t *= r, n *= r, i[0] = f(e / (e + 1)), i[1] = f(t / (t + 1)), i[2] = f(n / (n + 1));
}
function g(e, t, n, r, i) {
	e = Math.max(e * r - .004, 0), t = Math.max(t * r - .004, 0), n = Math.max(n * r - .004, 0);
	let a = (e) => (e * (6.2 * e + .5) / (e * (6.2 * e + 1.7) + .06)) ** 2.2;
	i[0] = a(e), i[1] = a(t), i[2] = a(n);
}
function _(e, t, n, r, i) {
	e = e * r / .6, t = t * r / .6, n = n * r / .6;
	let a = .59719 * e + .35458 * t + .04823 * n, o = .076 * e + .90834 * t + .01566 * n, s = .0284 * e + .13383 * t + .83777 * n, c = (e) => (e * (e + .0245786) - 90537e-9) / (e * (.983729 * e + .432951) + .238081);
	a = c(a), o = c(o), s = c(s), i[0] = f(1.60475 * a - .53108 * o - .07367 * s), i[1] = f(-.10208 * a + 1.10813 * o - .00605 * s), i[2] = f(-.00327 * a - .07276 * o + 1.07602 * s);
}
function v(e, t, n, r, i) {
	e *= r, t *= r, n *= r;
	let a = .6274 * e + .3293 * t + .0433 * n, o = .0691 * e + .9195 * t + .0113 * n, s = .0164 * e + .088 * t + .8956 * n, c = .856627153315983 * a + .0951212405381588 * o + .0482516061458583 * s, l = .137318972929847 * a + .761241990602591 * o + .101439036467562 * s, u = .11189821299995 * a + .0767994186031903 * o + .811302368396859 * s, d = -12.47393, p = 16.499999;
	c = f((Math.log2(Math.max(c, 1e-10)) - d) / p), l = f((Math.log2(Math.max(l, 1e-10)) - d) / p), u = f((Math.log2(Math.max(u, 1e-10)) - d) / p);
	let m = (e) => {
		let t = e * e, n = t * t;
		return 15.5 * n * t - 40.14 * n * e + 31.96 * n - 6.868 * t * e + .4298 * t + .1191 * e - .00232;
	};
	c = m(c), l = m(l), u = m(u);
	let h = 1.1271005818144368 * c - .11060664309660323 * l - .016493938717834573 * u, g = -.1413297634984383 * c + 1.157823702216272 * l - .016493938717834257 * u, _ = -.14132976349843826 * c - .11060664309660294 * l + 1.2519364065950405 * u;
	h = Math.max(0, h) ** 2.2, g = Math.max(0, g) ** 2.2, _ = Math.max(0, _) ** 2.2, i[0] = f(1.6605 * h - .5876 * g - .0728 * _), i[1] = f(-.1246 * h + 1.1329 * g - .0083 * _), i[2] = f(-.0182 * h - .1006 * g + 1.1187 * _);
}
function y(e, t, n, r, i) {
	let a = .76;
	e *= r, t *= r, n *= r;
	let o = Math.min(e, Math.min(t, n)), s = o < .08 ? o - 6.25 * o * o : .04;
	e -= s, t -= s, n -= s;
	let c = Math.max(e, Math.max(t, n));
	if (c < a) {
		i[0] = e, i[1] = t, i[2] = n;
		return;
	}
	let l = .24, u = 1 - l * l / (c + l - a), d = u / c;
	e *= d, t *= d, n *= d;
	let f = 1 - 1 / (.15 * (c - u) + 1);
	i[0] = e + (u - e) * f, i[1] = t + (u - t) * f, i[2] = n + (u - n) * f;
}
var b = [
	{
		id: a,
		name: "None",
		wgslConst: "TM_NONE",
		cpu: p,
		wgsl: null,
		call: null,
		appliesExposure: !1
	},
	{
		id: r,
		name: "Linear",
		wgslConst: "TM_LINEAR",
		cpu: m,
		wgsl: null,
		call: null
	},
	{
		id: o,
		name: "Reinhard",
		wgslConst: "TM_REINHARD",
		cpu: h,
		wgsl: "\nfn tm_reinhard( c: vec3<f32> ) -> vec3<f32> {\n	return clamp( c / ( c + vec3<f32>( 1.0 ) ), vec3<f32>( 0.0 ), vec3<f32>( 1.0 ) );\n}\n",
		call: "tm_reinhard( c )"
	},
	{
		id: n,
		name: "Cineon",
		wgslConst: "TM_CINEON",
		cpu: g,
		wgsl: "\nfn tm_cineon( c0: vec3<f32> ) -> vec3<f32> {\n	let c = max( c0 - vec3<f32>( 0.004 ), vec3<f32>( 0.0 ) );\n	let v = ( c * ( 6.2 * c + vec3<f32>( 0.5 ) ) ) / ( c * ( 6.2 * c + vec3<f32>( 1.7 ) ) + vec3<f32>( 0.06 ) );\n	return pow( max( v, vec3<f32>( 0.0 ) ), vec3<f32>( 2.2 ) );\n}\n",
		call: "tm_cineon( c )"
	},
	{
		id: e,
		name: "ACES Filmic",
		wgslConst: "TM_ACES",
		cpu: _,
		wgsl: "\nfn tm_aces( c0: vec3<f32> ) -> vec3<f32> {\n	let c = c0 / 0.6;\n	let m_in = mat3x3<f32>(\n		vec3<f32>( 0.59719, 0.07600, 0.02840 ),\n		vec3<f32>( 0.35458, 0.90834, 0.13383 ),\n		vec3<f32>( 0.04823, 0.01566, 0.83777 ) );\n	let v = m_in * c;\n	let a = v * ( v + vec3<f32>( 0.0245786 ) ) - vec3<f32>( 0.000090537 );\n	let b = v * ( 0.983729 * v + vec3<f32>( 0.4329510 ) ) + vec3<f32>( 0.238081 );\n	let m_out = mat3x3<f32>(\n		vec3<f32>( 1.60475, -0.10208, -0.00327 ),\n		vec3<f32>( -0.53108, 1.10813, -0.07276 ),\n		vec3<f32>( -0.07367, -0.00605, 1.07602 ) );\n	return clamp( m_out * ( a / b ), vec3<f32>( 0.0 ), vec3<f32>( 1.0 ) );\n}\n",
		call: "tm_aces( c )"
	},
	{
		id: t,
		name: "AgX",
		wgslConst: "TM_AGX",
		cpu: v,
		wgsl: "\nfn tm_agx( c0: vec3<f32> ) -> vec3<f32> {\n	let m_in = mat3x3<f32>(\n		vec3<f32>( 0.6274, 0.0691, 0.0164 ),\n		vec3<f32>( 0.3293, 0.9195, 0.0880 ),\n		vec3<f32>( 0.0433, 0.0113, 0.8956 ) );\n	let m_agx = mat3x3<f32>(\n		vec3<f32>( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),\n		vec3<f32>( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),\n		vec3<f32>( 0.0482516061458583, 0.101439036467562, 0.811302368396859 ) );\n\n	var v = m_agx * ( m_in * c0 );\n\n	let minEv = -12.47393;\n	let maxEv = 4.026069;\n	v = clamp( ( log2( max( v, vec3<f32>( 1e-10 ) ) ) - vec3<f32>( minEv ) ) / ( maxEv - minEv ),\n		vec3<f32>( 0.0 ), vec3<f32>( 1.0 ) );\n\n	let x2 = v * v;\n	let x4 = x2 * x2;\n	v = 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + 0.4298 * x2 + 0.1191 * v\n		- vec3<f32>( 0.00232 );\n\n	let m_out = mat3x3<f32>(\n		vec3<f32>( 1.1271005818144368, -0.1413297634984383, -0.14132976349843826 ),\n		vec3<f32>( -0.11060664309660323, 1.157823702216272, -0.11060664309660294 ),\n		vec3<f32>( -0.016493938717834573, -0.016493938717834257, 1.2519364065950405 ) );\n	let o = pow( max( m_out * v, vec3<f32>( 0.0 ) ), vec3<f32>( 2.2 ) );\n\n	let m_srgb = mat3x3<f32>(\n		vec3<f32>( 1.6605, -0.1246, -0.0182 ),\n		vec3<f32>( -0.5876, 1.1329, -0.1006 ),\n		vec3<f32>( -0.0728, -0.0083, 1.1187 ) );\n	return clamp( m_srgb * o, vec3<f32>( 0.0 ), vec3<f32>( 1.0 ) );\n}\n",
		call: "tm_agx( c )"
	},
	{
		id: i,
		name: "Neutral",
		wgslConst: "TM_NEUTRAL",
		cpu: y,
		wgsl: "\nfn tm_neutral( c0: vec3<f32> ) -> vec3<f32> {\n	let startCompression = 0.8 - 0.04;\n	let desaturation = 0.15;\n\n	let x = min( c0.r, min( c0.g, c0.b ) );\n	var offset = 0.04;\n	if ( x < 0.08 ) { offset = x - 6.25 * x * x; }\n	var c = c0 - vec3<f32>( offset );\n\n	let peak = max( c.r, max( c.g, c.b ) );\n	if ( peak < startCompression ) { return c; }\n\n	let d = 1.0 - startCompression;\n	let newPeak = 1.0 - d * d / ( peak + d - startCompression );\n	c = c * ( newPeak / peak );\n	let gFactor = 1.0 - 1.0 / ( desaturation * ( peak - newPeak ) + 1.0 );\n	return mix( c, vec3<f32>( newPeak ), gFactor );\n}\n",
		call: "tm_neutral( c )"
	}
].map((e) => ({
	source: "builtin",
	outputEncoded: !1,
	appliesExposure: !0,
	...e
})), x = 200, S = 12, C = [...b], w = new Map(C.map((e) => [e.id, e])), T = 1, E = /* @__PURE__ */ new Set();
function D() {
	T++;
	for (let e of E) e();
}
var O = w;
function k() {
	return T;
}
function A(e) {
	return E.add(e), () => E.delete(e);
}
function j(e) {
	return w.get(e) ?? null;
}
function M() {
	return C.map((e) => ({
		id: e.id,
		name: e.name,
		source: e.source,
		display: e.ocio?.display ?? null,
		view: e.ocio?.view ?? null,
		look: e.ocio?.look ?? null
	}));
}
function N() {
	return C.filter((e) => e.table).length;
}
function P() {
	let e = 200;
	for (; w.has(e);) e++;
	return e;
}
function F(e) {
	if (typeof e?.id != "number") throw Error("view transform needs a numeric id");
	if (typeof e.cpu != "function") throw Error(`view transform ${e.id} needs a cpu function`);
	if (!e.name) throw Error(`view transform ${e.id} needs a name`);
	if (!/^TM_[A-Z0-9_]+$/.test(e.wgslConst ?? "")) throw Error(`view transform ${e.id} needs a wgslConst like TM_SOMETHING`);
	let t = w.get(e.id);
	if (!t && e.table && N() >= 12) throw Error(`cannot register "${e.name}": 12 table-backed view transforms already registered, and WebGPU only guarantees 16 sampled textures per stage. Remove one first.`);
	let n = {
		source: "custom",
		outputEncoded: !1,
		appliesExposure: !0,
		...e
	};
	return t ? C[C.indexOf(t)] = n : C.push(n), w.set(n.id, n), D(), n;
}
function I(e) {
	let t = w.get(e);
	return t ? (C.splice(C.indexOf(t), 1), w.delete(e), D(), !0) : !1;
}
function L(e = null) {
	let t = C.filter((t) => t.source === "ocio" && !e?.has(t.id)).map((e) => e.id);
	if (t.length === 0) return 0;
	for (let e of t) {
		let t = w.get(e);
		C.splice(C.indexOf(t), 1), w.delete(e);
	}
	return D(), t.length;
}
function R(e) {
	let t = e?.library;
	if (!t?.addToneMapping) return 0;
	let n = 0;
	for (let e of C) e.tsl && (t.toneMappingNodes?.delete(e.id), t.addToneMapping(e.tsl, e.id), n++);
	return n;
}
function z({ group: e = 0, firstBinding: t = 3 } = {}) {
	let n = [], r = t, i = [], a = [];
	for (let t of C) {
		if (t.table) {
			let a = `${t.wgslConst.toLowerCase()}_tex`;
			i.push(`@group(${e}) @binding(${r}) var ${a}: texture_3d<f32>;`), n.push({
				index: r,
				transform: t,
				texName: a
			}), r += 1;
		}
		t.wgsl && a.push(t.wgsl);
	}
	let o = C.map((e) => `const ${e.wgslConst}: u32 = ${e.id}u;`).join("\n"), s = C.filter((e) => e.call).map((e) => `\tif ( mode == ${e.wgslConst} ) { return ${e.call}; }`).join("\n"), c = C.filter((e) => e.outputEncoded).map((e) => e.wgslConst), l = c.length ? c.map((e) => `mode == ${e}`).join(" || ") : "false", u = C.filter((e) => !e.appliesExposure).map((e) => e.wgslConst), d = u.length ? u.map((e) => `mode == ${e}`).join(" || ") : "false";
	return {
		wgsl: `
${o}

${i.join("\n")}

${a.join("\n")}

// Three.js clamps the fragment output with max(0) before tone mapping, so the curves never see a
// negative channel. The saturation grade drives channels below zero on much of a typical frame,
// and AgX/Neutral mix negatives across channels instead of clipping them.
fn rayzee_tone_curve( color: vec3<f32>, mode: u32 ) -> vec3<f32> {
	let c = max( color, vec3<f32>( 0.0 ) );
${s}
	return clamp( c, vec3<f32>( 0.0 ), vec3<f32>( 1.0 ) );
}

/** True when the curve already returned display-encoded colour. */
fn rayzee_output_encoded( mode: u32 ) -> bool {
	return ${l};
}

fn rayzee_tone_map( linearRGB: vec3<f32>, mode: u32, exposure: f32, saturation: f32 ) -> vec3<f32> {
	// Three.js returns early for NoToneMapping without applying exposure, so a readback that
	// applied it would paint brighter than the viewport it replaces.
	var c = linearRGB * select( exposure, 1.0, ${d} );
	if ( saturation != 1.0 ) {
		let luma = vec3<f32>( dot( c, vec3<f32>( 0.2126, 0.7152, 0.0722 ) ) );
		c = luma + ( c - luma ) * saturation;
	}
	return rayzee_tone_curve( c, mode );
}

fn rayzee_linear_to_srgb( c: vec3<f32> ) -> vec3<f32> {
	return select(
		1.055 * pow( max( c, vec3<f32>( 0.0 ) ), vec3<f32>( 1.0 / 2.4 ) ) - vec3<f32>( 0.055 ),
		12.92 * c,
		c <= vec3<f32>( 0.0031308 ) );
}

/** The transfer step, skipped for a curve that already encoded its own output. */
fn rayzee_encode( mapped: vec3<f32>, mode: u32 ) -> vec3<f32> {
	if ( rayzee_output_encoded( mode ) ) { return clamp( mapped, vec3<f32>( 0.0 ), vec3<f32>( 1.0 ) ); }
	return rayzee_linear_to_srgb( mapped );
}

fn rayzee_to_u8( srgb: vec3<f32> ) -> vec3<u32> {
	return vec3<u32>( clamp( round( srgb * 255.0 + vec3<f32>( 0.5 ) ), vec3<f32>( 0.0 ), vec3<f32>( 255.0 ) ) );
}
`,
		bindings: n
	};
}
function B() {
	C.length = 0, C.push(...b), w.clear();
	for (let e of C) w.set(e.id, e);
	D();
}
var V = a, H = t;
export { B as _, O as a, l as b, N as c, M as d, P as f, I as g, L as h, x as i, k as l, R as m, V as n, F as o, A as p, S as r, z as s, H as t, j as u, s as v, u as x, d as y };
