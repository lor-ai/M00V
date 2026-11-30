import { n as e } from "./EngineIssues-GvEu43Md.js";
import { r as t } from "./AssetConfig-Ctfy-he-.js";
import { r as n } from "./Logger-X3x1K1yl.js";
import { _ as r, a as i, b as a, c as o, d as s, f as c, g as l, h as u, l as d, m as f, n as p, o as m, p as h, u as g, v as _, x as v, y } from "./ViewTransforms-BTOicTB4.js";
import { a as b, n as x, t as S } from "./WorkingMatrix-DqITdXgt.js";
import { ClampToEdgeWrapping as C, Data3DTexture as w, HalfFloatType as T, LinearSRGBColorSpace as E, NearestFilter as D, NoColorSpace as ee, NoToneMapping as te, RGBAFormat as ne, SRGBColorSpace as re } from "three";
import { Fn as ie, If as ae, clamp as O, dot as oe, float as se, floor as ce, int as le, ivec3 as k, log2 as ue, max as de, min as fe, mix as pe, sign as me, step as he, texture3DLoad as ge, vec3 as A } from "three/tsl";
// src/addons/color/Displays.js
var _e = [
	"Linear Rec.709 (sRGB)",
	"lin_rec709_srgb",
	"lin_rec709",
	"lin_srgb",
	"Linear Rec.709",
	"Utility - Linear - sRGB",
	"Utility - Linear - Rec.709",
	"Linear BT.709",
	"linrec709"
], ve = /^(lin(ear)?[\s_-]*(rec\.?\s*|bt\.?\s*)?709|linear[\s_-]*\(?srgb\)?$|utility - linear - (srgb|rec\.?709))/i;
function j(e) {
	if (!e) return null;
	let t = e.colorSpaces.filter((e) => !e.isData), n = (e) => [e.name, ...e.aliases ?? []];
	for (let e of _e) {
		let r = t.find((t) => n(t).some((t) => t.toLowerCase() === e.toLowerCase()));
		if (r) return r.name;
	}
	return t.find((e) => n(e).some((e) => ve.test(e)))?.name ?? null;
}
function M(e) {
	let t = String(e ?? "");
	return /(hdr|pq|hlg|2100|st2084)/i.test(t) ? null : /^display\s*p3\b/i.test(t) ? "display-p3" : /^srgb\b(?!.*(p3|2020))/i.test(t) ? "srgb" : null;
}
var ye = /* @__PURE__ */ new Set(["hdr-video", "edr-video"]), be = /(^|[^a-z])(hdr|pq|hlg|st-?2084|2100)([^a-z]|$)/i;
function xe(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let t of e?.colorSpaces ?? []) for (let e of [t.name, ...t.aliases ?? []]) n.set(e, t.encoding);
	let r = (e) => e.colorSpace === "<USE_DISPLAY_NAME>" ? t : e.colorSpace;
	return (e?.views?.[t] ?? []).map((e) => n.get(r(e))).filter(Boolean);
}
function N(e, t) {
	let n = xe(e, t);
	return n.length ? n.some((e) => ye.has(e)) : be.test(t);
}
var Se = 1e3, P = (e) => String(e).replace(/\([^)]*\)/g, " ").split(/\s+-\s+/)[0].trim().replace(/\s+/g, " ").toLowerCase(), Ce = (e) => e.replace(/\s*\d+(\.\d+)*$/, ""), F = (e) => /\bHDR\b/i.test(e) ? "hdr" : /\bSDR\b/i.test(e) ? "sdr" : null;
function we(e, t) {
	let n = e.findIndex((e, n) => e !== t[n]);
	return n >= 0 && e[n] < t[n];
}
var Te = (e) => new Set((e?.colorSpaces ?? []).filter((e) => e.isData).flatMap((e) => [e.name, ...e.aliases ?? []]));
function Ee(e, t, n) {
	return Te(e).has(e?.views?.[t]?.find((e) => e.name === n)?.colorSpace);
}
function De(e, t) {
	return P(e) === P(t);
}
var Oe = (e, t) => Ce(P(e)) === Ce(P(t));
function ke(e, t, n) {
	let r = F(t), i = Number(/(\d+)\s*nits/i.exec(t)?.[1] ?? Se);
	return [
		P(t) === P(e) ? 0 : 1,
		(n ? r === "hdr" : r !== "hdr") ? 0 : 1,
		t === e ? 0 : 1,
		n ? Math.abs(Math.log2(i / Se)) : 0,
		+!/p3/i.test(t)
	];
}
function Ae(e, t, n) {
	let r = Te(e), i = N(e, n), a = null;
	for (let o of e?.views?.[n] ?? []) {
		if (r.has(o.colorSpace) || !Oe(t, o.name)) continue;
		let e = ke(t, o.name, i);
		(!a || we(e, a.rank)) && (a = {
			view: o.name,
			rank: e
		});
	}
	return a;
}
function je(e, t, n, r) {
	if (Ee(e, t, n)) {
		let t = Te(e);
		return e?.views?.[r]?.find((e) => t.has(e.colorSpace))?.name ?? null;
	}
	return Ae(e, n, r)?.view ?? null;
}
function Me(e, t, n) {
	if (Ee(e, t, n)) return null;
	if (N(e, t)) return {
		display: t,
		view: n
	};
	if (F(n) === "hdr") return null;
	let r = null;
	for (let t of e?.displays ?? []) {
		if (!N(e, t)) continue;
		let i = Ae(e, n, t), a = F(i?.view) === null;
		if (!i || F(i.view) === "sdr" || a && (i.rank[0] || F(n) !== null)) continue;
		let o = [...i.rank, xe(e, t).includes("edr-video") ? 0 : /pq|st-?2084/i.test(t) ? 1 : 2];
		(!r || we(o, r.rank)) && (r = {
			display: t,
			view: i.view,
			rank: o
		});
	}
	return r && {
		display: r.display,
		view: r.view
	};
}
// src/addons/color/OcioRuntime.js
var Ne = n("ocio");
function Pe(e) {
	let t = String(e);
	/\[OpenColorIO Error\]/.test(t) ? Ne.error(t) : /\[OpenColorIO Warning\]/.test(t) ? Ne.warn(t) : Ne.debug(t);
}
var Fe = null, I = null, L = null, Ie = null, R = null;
async function Le() {
	let { ocioRuntimeFactory: e, ocioRuntimeUrl: n } = t();
	if (typeof e == "function") return await e();
	if (typeof n == "string" && n) return await import(
		/* @vite-ignore */
		n
);
	throw Error("OpenColorIO runtime not configured. Call configureAssets({ ocioRuntimeFactory: () => import('@bb-studio/ocio') }) before loading a config.");
}
async function Re() {
	return I || (Fe ||= (async () => {
		let e = await Le();
		if (typeof e.createOcioRuntime != "function") throw Error("OCIO module has no createOcioRuntime() — wrong package or version");
		let { ocioWasmUrl: n } = t();
		return I = await e.createOcioRuntime({
			...n ? { wasmUrl: n } : {},
			moduleOptions: {
				print: Pe,
				printErr: Pe
			}
		}), I;
	})().catch((e) => {
		throw Fe = null, e;
	}), await Fe);
}
async function ze() {
	return (await Re()).ocio.listBuiltinConfigs();
}
async function Be({ builtin: e, text: t, files: n = [], configPath: r = "config.ocio", id: i } = {}) {
	let a = await Re();
	if (e) L = a.loadBuiltinConfig(e), Ie = e, R = Ue(a, e);
	else {
		let e = n.map((e) => ({
			relativePath: e.relativePath ?? e.path ?? e.name,
			data: e.data instanceof Uint8Array ? e.data : new Uint8Array(e.data)
		}));
		if (t !== void 0 && e.unshift({
			relativePath: r,
			data: new TextEncoder().encode(t)
		}), !e.some((e) => e.relativePath === r)) throw Error(`config package has no "${r}" — pass configPath to name the .ocio file`);
		L = a.loadConfigPackage({
			configRelativePath: r,
			files: e
		}, i ? { id: i } : void 0), Ie = i ?? L.id;
		let o = e.find((e) => e.relativePath === r);
		R = o ? new TextDecoder().decode(o.data) : null;
	}
	return H();
}
function Ve() {
	L = null, Ie = null, R = null;
}
function z() {
	return L !== null;
}
function B() {
	return L ? I : null;
}
function V() {
	return L;
}
function He() {
	return R;
}
function H() {
	if (!L) return null;
	let e = Object.fromEntries(L.roles.map((e) => [e.name, e.colorSpace]));
	return {
		id: Ie,
		name: R?.match(/^name:\s*(\S.*?)\s*$/m)?.[1] ?? null,
		ocioVersion: L.ocioVersion,
		version: L.version,
		roles: e,
		sceneLinear: e.scene_linear ?? null,
		colorPicking: e.color_picking ?? e.texture_paint ?? null,
		texturePaint: e.texture_paint ?? e.color_picking ?? null,
		data: e.data ?? null,
		compositingLog: e.compositing_log ?? e.color_timing ?? null,
		colorSpaces: L.colorSpaces.map((e) => ({
			name: e.name,
			family: e.family,
			categories: e.categories ?? [],
			encoding: e.encoding,
			isData: e.isData,
			aliases: e.aliases,
			description: e.description
		})),
		displays: L.displays.slice(),
		defaultDisplay: L.defaultDisplay,
		views: Object.fromEntries(Object.entries(L.viewsByDisplay).map(([e, t]) => [e, t.map((e) => ({
			name: e.name,
			transform: e.transform,
			colorSpace: e.colorSpace,
			looks: e.looks,
			description: e.description
		}))])),
		defaultViews: { ...L.defaultViewsByDisplay },
		looks: L.looks.map((e) => ({
			name: e.name,
			processSpace: e.processSpace,
			description: e.description,
			forward: e.hasForwardTransform,
			inverse: e.hasInverseTransform
		})),
		namedTransforms: L.namedTransforms.map((e) => e.name),
		fileRules: L.fileRules.map((e) => ({
			index: e.index,
			name: e.name,
			colorSpace: e.colorSpace,
			pattern: e.pattern,
			extension: e.extension,
			regex: e.regex
		})),
		contextVariables: We()
	};
}
function Ue(e, t) {
	for (let n of [t, t.replace(/^ocio:\/\//, "")]) try {
		let t = e.ocio.getBuiltinConfigYaml(n);
		if (t) return t;
	} catch {}
	return null;
}
function We() {
	if (!R) return [];
	let e = /* @__PURE__ */ new Map(), t = R.split(/\r?\n/), n = t.findIndex((e) => /^environment:\s*(\{\s*\})?\s*$/.test(e));
	if (n >= 0 && !/\{\s*\}/.test(t[n])) for (let r = n + 1; r < t.length; r++) {
		let n = t[r];
		if (/^\S/.test(n)) break;
		let i = n.match(/^\s+([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*?)\s*$/);
		i && e.set(i[1], {
			name: i[1],
			default: i[2].replace(/^["']|["']$/g, "") || null,
			declared: !0
		});
	}
	for (let t of R.matchAll(/\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?/g)) e.has(t[1]) || e.set(t[1], {
		name: t[1],
		default: null,
		declared: !1
	});
	return [...e.values()].sort((e, t) => e.name.localeCompare(t.name));
}
function Ge() {
	Ve(), I?.dispose?.(), I = null, Fe = null;
}
// src/addons/color/ColorSpaces.js
var U = 1 << 20, Ke = /* @__PURE__ */ new Map(), W = /* @__PURE__ */ new Map(), qe = 4096, G = /* @__PURE__ */ new Map();
function Je(e, t, n) {
	return `${e}\u0000${t}\u0000${n ? JSON.stringify(n) : ""}`;
}
function Ye() {
	for (let e of Ke.values()) e?.dispose?.();
	Ke.clear(), W.clear(), G.clear();
}
function Xe(e, t, { context: n = null } = {}) {
	if (!B() || e === t) return null;
	let r = Je(e, t, n), i = Ke.get(r);
	if (i !== void 0) return i;
	try {
		i = $e().createColorSpaceProcessor(e, t, n ? { context: n } : void 0), i.isNoOp && (i.dispose(), i = null);
	} catch (n) {
		throw Error(`no OCIO transform from "${e}" to "${t}": ${n.message}`);
	}
	return Ke.set(r, i), i;
}
var K = null, Ze = null, Qe = !1;
function $e() {
	let e = B();
	if (!e) throw Error("no OCIO config loaded");
	if (e.config) return e.config;
	let t = V();
	if (K && Ze === t.id) return K;
	if (Qe && K?.dispose?.(), !t.id?.startsWith("ocio://")) throw Error("OCIO runtime exposes no Config handle for this config");
	return K = e.ocio.createBuiltinConfig(t.id), Qe = !0, Ze = t.id, K;
}
function et() {
	Qe && K?.dispose?.(), K = null, Ze = null, Qe = !1, Ye();
}
function tt(e, t, n, { context: r = null } = {}) {
	let i = B();
	if (!i || t === n) return [
		e[0],
		e[1],
		e[2]
	];
	let a = `${Je(t, n, r)}\u0000${e[0]},${e[1]},${e[2]}`, o = W.get(a);
	if (o) return o.slice();
	let s = i.transformRgb(t, n, [
		e[0],
		e[1],
		e[2]
	], r ? { context: r } : void 0);
	return W.size >= qe && W.clear(), W.set(a, s), s.slice();
}
function q(e, t, n, { context: r = null } = {}) {
	if (e.length % 4 != 0) throw Error("convertPixelsF32 wants 4 floats per pixel");
	let i = Xe(t, n, { context: r });
	if (!i) return e;
	let a = e.length / 4;
	if (a <= U) return i.applyRGBAF32(e), e;
	for (let t = 0; t < a; t += U) {
		let n = Math.min(U, a - t);
		i.applyRGBAF32(e.subarray(t * 4, (t + n) * 4));
	}
	return e;
}
var nt = .055;
function rt(e) {
	return e <= .04045 ? e / 12.92 : ((e + nt) / 1.055) ** 2.4;
}
function it(e) {
	return e <= 0 ? 0 : e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - nt;
}
var at = /* @__PURE__ */ new Float32Array(256);
for (let e = 0; e < 256; e++) at[e] = rt(e / 255);
var ot = /* @__PURE__ */ new Float32Array(256);
for (let e = 0; e < 256; e++) ot[e] = e / 255;
function st(e) {
	return e === "srgb" ? at : ot;
}
function ct(e, t, n, { context: r = null, inputEncoding: i = "raw", outputEncoding: a = "srgb" } = {}) {
	if (e.length % 4 != 0) throw Error("convertEncodedRGBA8 wants 4 bytes per pixel");
	let o = Xe(t, n, { context: r });
	if (!o) return e;
	let s = e.length / 4, c = st(i), l = a === "srgb" ? dt : ft, u = new Float32Array(Math.min(U, s) * 4);
	for (let t = 0; t < s; t += U) {
		let n = Math.min(U, s - t), r = n * 4 === u.length ? u : u.subarray(0, n * 4);
		for (let i = 0; i < n; i++) {
			let n = (t + i) * 4, a = i * 4;
			r[a] = c[e[n]], r[a + 1] = c[e[n + 1]], r[a + 2] = c[e[n + 2]], r[a + 3] = 1;
		}
		o.applyRGBAF32(r);
		for (let i = 0; i < n; i++) {
			let n = (t + i) * 4, a = i * 4;
			e[n] = l(r[a]), e[n + 1] = l(r[a + 1]), e[n + 2] = l(r[a + 2]);
		}
	}
	return e;
}
var lt = 65536, ut = /* @__PURE__ */ new Uint8Array(65537);
for (let e = 0; e <= lt; e++) {
	let t = e / lt;
	ut[e] = Math.round(it(t * t) * 255);
}
function dt(e) {
	return e > 0 ? e >= 1 ? 255 : ut[Math.sqrt(e) * lt + .5 | 0] : 0;
}
function ft(e) {
	return e > 0 ? e >= 1 ? 255 : e * 255 + .5 | 0 : 0;
}
function pt(e, t, n = "srgb") {
	if (!t) return e;
	let r = st(n), i = n === "srgb" ? dt : ft, [a, o, s, c, l, u, d, f, p] = t;
	for (let t = 0; t < e.length; t += 4) {
		let n = r[e[t]], m = r[e[t + 1]], h = r[e[t + 2]];
		e[t] = i(a * n + o * m + s * h), e[t + 1] = i(c * n + l * m + u * h), e[t + 2] = i(d * n + f * m + p * h);
	}
	return e;
}
function mt(e, t, { context: n = null, tolerance: r = 1e-4 } = {}) {
	if (!B()) return null;
	if (e === t) return [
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
	let i = Je(e, t, n);
	if (G.has(i)) return G.get(i);
	let a = Xe(e, t, { context: n });
	if (!a) return G.set(i, [
		1,
		0,
		0,
		0,
		1,
		0,
		0,
		0,
		1
	]), G.get(i);
	let o = (e) => {
		let t = new Float32Array([
			e[0],
			e[1],
			e[2],
			1
		]);
		return a.applyRGBAF32(t), [
			t[0],
			t[1],
			t[2]
		];
	}, s = [
		o([
			1,
			0,
			0
		]),
		o([
			0,
			1,
			0
		]),
		o([
			0,
			0,
			1
		])
	], c = [
		s[0][0],
		s[1][0],
		s[2][0],
		s[0][1],
		s[1][1],
		s[2][1],
		s[0][2],
		s[1][2],
		s[2][2]
	], l = (e) => [
		c[0] * e[0] + c[1] * e[1] + c[2] * e[2],
		c[3] * e[0] + c[4] * e[1] + c[5] * e[2],
		c[6] * e[0] + c[7] * e[1] + c[8] * e[2]
	], u = [
		[
			.18,
			.18,
			.18
		],
		[
			.5,
			.25,
			.75
		],
		[
			2,
			.1,
			.4
		],
		[
			.02,
			.9,
			.3
		],
		[
			8,
			4,
			1
		],
		[
			.001,
			.002,
			.004
		]
	], d = !0;
	for (let e of u) {
		let t = o(e), n = l(e), i = Math.max(.001, Math.abs(n[0]), Math.abs(n[1]), Math.abs(n[2]));
		for (let e = 0; e < 3; e++) Math.abs(t[e] - n[e]) > r * i && (d = !1);
		if (!d) break;
	}
	let f = d ? c : null;
	return G.set(i, f), f;
}
function ht(e) {
	let t = V();
	if (!t) return !1;
	let n = t.colorSpaces.find((t) => t.name === e || t.aliases?.includes(e));
	return n ? n.isData : !1;
}
function J(e) {
	let t = V();
	return !t || !e ? !1 : t.colorSpaces.some((t) => t.name === e || t.aliases?.includes(e));
}
// src/addons/color/LutBake.js
var gt = 1e-10;
function _t(e, t, n, r) {
	return e <= 0 ? 0 : 2 ** (n + e / (t - 1) * (r - n));
}
function vt(e, t, n, r) {
	let i = (Math.log2(Math.max(e, gt)) - n) / (r - n);
	return Math.min(Math.max(i, 0), 1) * (t - 1);
}
function yt({ size: e, minEv: t, maxEv: n, apply: r }) {
	let i = e * e * e, a = new Float32Array(i * 4), o = new Float64Array(e);
	for (let r = 0; r < e; r++) o[r] = _t(r, e, t, n);
	let s = 0;
	for (let t = 0; t < e; t++) for (let n = 0; n < e; n++) for (let r = 0; r < e; r++) a[s++] = o[r], a[s++] = o[n], a[s++] = o[t], a[s++] = 1;
	return r(a), a;
}
function bt(e) {
	let t = new Uint16Array(e.length), n = /* @__PURE__ */ new Float32Array(1), r = new Uint32Array(n.buffer);
	for (let i = 0; i < e.length; i++) {
		n[0] = e[i];
		let a = r[0], o = a >>> 16 & 32768, s = a >>> 23 & 255, c = a & 8388607;
		if (s === 255) t[i] = o | 31744 | (c ? 512 : 0);
		else if (s > 142) t[i] = o | 31743;
		else if (s < 113) {
			let e = 13 + (113 - s);
			c |= 8388608, t[i] = e >= 32 ? o : o | c >>> e;
		} else {
			let e = o | s - 112 << 10 | c >>> 13, n = c & 8191;
			(n > 4096 || n === 4096 && e & 1) && e++, t[i] = (e & 32767) >= 31744 ? o | 31743 : e;
		}
	}
	return t;
}
function xt(e, t = new Float32Array(e.length)) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n], i = r & 32768 ? -1 : 1, a = (r & 31744) >> 10, o = r & 1023;
		a === 0 ? t[n] = i * 2 ** -14 * (o / 1024) : a === 31 ? t[n] = o ? NaN : i * Infinity : t[n] = i * 2 ** (a - 15) * (1 + o / 1024);
	}
	return t;
}
var St = null;
function Ct() {
	if (!St) {
		let e = /* @__PURE__ */ new Uint16Array(65536);
		for (let t = 0; t < 65536; t++) e[t] = t;
		St = xt(e);
	}
	return St;
}
function wt(e, t, n) {
	return e > t ? t > n ? {
		w: [
			e,
			t,
			n
		],
		c: [
			[
				1,
				0,
				0
			],
			[
				1,
				1,
				0
			],
			[
				1,
				1,
				1
			]
		]
	} : e > n ? {
		w: [
			e,
			n,
			t
		],
		c: [
			[
				1,
				0,
				0
			],
			[
				1,
				0,
				1
			],
			[
				1,
				1,
				1
			]
		]
	} : {
		w: [
			n,
			e,
			t
		],
		c: [
			[
				0,
				0,
				1
			],
			[
				1,
				0,
				1
			],
			[
				1,
				1,
				1
			]
		]
	} : n > t ? {
		w: [
			n,
			t,
			e
		],
		c: [
			[
				0,
				0,
				1
			],
			[
				0,
				1,
				1
			],
			[
				1,
				1,
				1
			]
		]
	} : n > e ? {
		w: [
			t,
			n,
			e
		],
		c: [
			[
				0,
				1,
				0
			],
			[
				0,
				1,
				1
			],
			[
				1,
				1,
				1
			]
		]
	} : {
		w: [
			t,
			e,
			n
		],
		c: [
			[
				0,
				1,
				0
			],
			[
				1,
				1,
				0
			],
			[
				1,
				1,
				1
			]
		]
	};
}
function Tt(e) {
	let t = Math.abs(e), n = t <= .0031308 ? 12.92 * t : 1.055 * t ** (1 / 2.4) - .055;
	return e < 0 ? -n : n;
}
function Et(e) {
	let t = Math.abs(e), n = t <= .04045 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	return e < 0 ? -n : n;
}
function Dt(e, t) {
	return Math.ceil(e / (t * t));
}
function Ot({ n: e, lo: t, hi: n, apply: r }) {
	let i = new Float32Array(e * 4);
	for (let r = 0; r < e; r++) {
		let a = t + (n - t) * r / (e - 1);
		i.set([
			a,
			a,
			a,
			1
		], r * 4);
	}
	return r(i), i;
}
function kt({ data: e, size: t, minEv: n, maxEv: r, curve: i = null, linear: a = !1, clip: o = null, pre: s = null }) {
	let c = t * t, l = t - 1, u = e instanceof Uint16Array, d = u ? Ct() : null, f = u ? (n, r, i, a) => d[e[(n + r * t + i * c) * 4 + a]] : (n, r, i, a) => e[(n + r * t + i * c) * 4 + a];
	return function(p, m, h, g) {
		if (s) {
			let e = p, t = m, n = h;
			p = s[0] * e + s[1] * t + s[2] * n, m = s[3] * e + s[4] * t + s[5] * n, h = s[6] * e + s[7] * t + s[8] * n;
		}
		let _ = vt(p, t, n, r), v = vt(m, t, n, r), y = vt(h, t, n, r), b = Math.min(Math.floor(_), l - 1), x = Math.min(Math.floor(v), l - 1), S = Math.min(Math.floor(y), l - 1), { w: C, c: w } = wt(Math.min(Math.max(_ - b, 0), 1), Math.min(Math.max(v - x, 0), 1), Math.min(Math.max(y - S, 0), 1));
		for (let e = 0; e < 3; e++) {
			let t = f(b, x, S, e), n = t, r = t;
			for (let t = 0; t < 3; t++) {
				let i = f(b + w[t][0], x + w[t][1], S + w[t][2], e);
				n += (i - r) * C[t], r = i;
			}
			g[e] = n;
		}
		if (i) {
			let n = Math.min(Math.max((g[0] - i.lo) / (i.hi - i.lo), 0), 1) * (i.n - 1), r = Math.min(Math.floor(n), i.n - 2), a = n - r, o = (t * c + r) * 4;
			for (let t = 0; t < 3; t++) {
				let n = u ? d[e[o + t]] : e[o + t], r = u ? d[e[o + 4 + t]] : e[o + 4 + t];
				g[t] = n + (r - n) * a;
			}
		}
		if (o) {
			let { toDisplay: e, fromDisplay: t } = o, [n, r, i] = a ? g : [
				Et(g[0]),
				Et(g[1]),
				Et(g[2])
			], s = Math.max(0, e[0] * n + e[1] * r + e[2] * i), c = Math.max(0, e[3] * n + e[4] * r + e[5] * i), l = Math.max(0, e[6] * n + e[7] * r + e[8] * i);
			for (let e = 0; e < 3; e++) g[e] = Tt(t[e * 3] * s + t[e * 3 + 1] * c + t[e * 3 + 2] * l);
		} else if (a) for (let e = 0; e < 3; e++) g[e] = Tt(g[e]);
	};
}
function At({ fnName: e, texName: t, size: n, minEv: r, maxEv: i, curve: a = null, linear: o = !1, clip: s = null, pre: c = null }) {
	let l = (e) => Number.isInteger(e) ? `${e}.0` : String(e), u = o || s, d = a || u ? `${e}_cube` : e, f = u ? `${e}_curve` : e, p = (e, t) => `vec3<f32>( ${l(e[t * 3])}, ${l(e[t * 3 + 1])}, ${l(e[t * 3 + 2])} )`, m = (e, t) => `vec3<f32>( dot( ${p(e, 0)}, ${t} ), dot( ${p(e, 1)}, ${t} ), dot( ${p(e, 2)}, ${t} ) )`, h = a ? `
fn ${e}_entry( i: i32 ) -> vec3<f32> {
	return textureLoad( ${t}, vec3<i32>( i % ${n}, ( i / ${n} ) % ${n}, ${n} + i / ${n * n} ), 0 ).rgb;
}

fn ${f}( c: vec3<f32> ) -> vec3<f32> {
	let u = clamp( ( ${d}( c ).x - ${l(a.lo)} ) / ${l(a.hi - a.lo)}, 0.0, 1.0 ) * ${l(a.n - 1)};
	let i0 = min( i32( floor( u ) ), ${a.n - 2} );
	return mix( ${e}_entry( i0 ), ${e}_entry( i0 + 1 ), u - f32( i0 ) );
}
` : "", g = s ? `
	let a0 = abs( v );
	let light = ${o ? "v" : "sign( v ) * select( pow( ( a0 + 0.055 ) / 1.055, vec3<f32>( 2.4 ) ), a0 / 12.92, a0 <= vec3<f32>( 0.04045 ) )"};
	let d = max( ${m(s.toDisplay, "light")}, vec3<f32>( 0.0 ) );
	let o = ${m(s.fromDisplay, "d")};` : "\n	let o = v;", _ = u ? `
fn ${e}( c: vec3<f32> ) -> vec3<f32> {
	let v = ${a ? f : d}( c );${g}
	let a = abs( o );
	return sign( o ) * select( 1.055 * pow( a, vec3<f32>( 1.0 / 2.4 ) ) - 0.055, 12.92 * a, a <= vec3<f32>( 0.0031308 ) );
}
` : "";
	return `
fn ${e}_shape( v: vec3<f32> ) -> vec3<f32> {
	let ev = log2( max( ${c ? m(c, "v") : "v"}, vec3<f32>( 1e-10 ) ) );
	let t = ( ev - vec3<f32>( ${l(r)} ) ) / ${l(i - r)};
	return clamp( t, vec3<f32>( 0.0 ), vec3<f32>( 1.0 ) ) * ${l(n - 1)};
}

fn ${e}_fetch( i: vec3<i32> ) -> vec3<f32> {
	return textureLoad( ${t}, clamp( i, vec3<i32>( 0 ), vec3<i32>( ${n - 1} ) ), 0 ).rgb;
}

fn ${d}( c: vec3<f32> ) -> vec3<f32> {
	let p = ${e}_shape( c );
	let i0 = clamp( vec3<i32>( floor( p ) ), vec3<i32>( 0 ), vec3<i32>( ${n - 2} ) );
	let f = clamp( p - vec3<f32>( i0 ), vec3<f32>( 0.0 ), vec3<f32>( 1.0 ) );

	let c000 = ${e}_fetch( i0 );
	var w: vec3<f32>;
	var o1: vec3<i32>;
	var o2: vec3<i32>;
	var o3: vec3<i32>;

	if ( f.x > f.y ) {
		if ( f.y > f.z ) {
			w = vec3<f32>( f.x, f.y, f.z );
			o1 = vec3<i32>( 1, 0, 0 ); o2 = vec3<i32>( 1, 1, 0 ); o3 = vec3<i32>( 1, 1, 1 );
		} else if ( f.x > f.z ) {
			w = vec3<f32>( f.x, f.z, f.y );
			o1 = vec3<i32>( 1, 0, 0 ); o2 = vec3<i32>( 1, 0, 1 ); o3 = vec3<i32>( 1, 1, 1 );
		} else {
			w = vec3<f32>( f.z, f.x, f.y );
			o1 = vec3<i32>( 0, 0, 1 ); o2 = vec3<i32>( 1, 0, 1 ); o3 = vec3<i32>( 1, 1, 1 );
		}
	} else {
		if ( f.z > f.y ) {
			w = vec3<f32>( f.z, f.y, f.x );
			o1 = vec3<i32>( 0, 0, 1 ); o2 = vec3<i32>( 0, 1, 1 ); o3 = vec3<i32>( 1, 1, 1 );
		} else if ( f.z > f.x ) {
			w = vec3<f32>( f.y, f.z, f.x );
			o1 = vec3<i32>( 0, 1, 0 ); o2 = vec3<i32>( 0, 1, 1 ); o3 = vec3<i32>( 1, 1, 1 );
		} else {
			w = vec3<f32>( f.y, f.x, f.z );
			o1 = vec3<i32>( 0, 1, 0 ); o2 = vec3<i32>( 1, 1, 0 ); o3 = vec3<i32>( 1, 1, 1 );
		}
	}

	let v1 = ${e}_fetch( i0 + o1 );
	let v2 = ${e}_fetch( i0 + o2 );
	let v3 = ${e}_fetch( i0 + o3 );

	return c000 + ( v1 - c000 ) * w.x + ( v2 - v1 ) * w.y + ( v3 - v2 ) * w.z;
}
${h}${_}`;
}
var jt = [
	[
		1,
		0,
		0
	],
	[
		0,
		1,
		0
	],
	[
		0,
		0,
		1
	],
	[
		1,
		1,
		0
	],
	[
		0,
		1,
		1
	],
	[
		1,
		0,
		1
	],
	[
		1,
		.5,
		.5
	],
	[
		.5,
		1,
		.5
	],
	[
		.5,
		.5,
		1
	],
	[
		1,
		.5,
		0
	],
	[
		0,
		.5,
		1
	]
];
function Mt() {
	let e = [];
	for (let t = -3; t <= 4; t += .5) for (let n of jt) e.push(n.map((e) => e * 2 ** t));
	return e;
}
function Nt({ sampler: e, apply: t, count: n = 4e3, seed: r = 31337, edges: i = Mt(), clamped: a = !1 }) {
	let o = r >>> 0, s = () => (o = o * 1664525 + 1013904223 >>> 0) / 4294967296, c = [];
	for (let e = 0; e < n; e++) {
		let e = .18 * 2 ** (-7 + s() * 13), t = s() ** 1.2, n = s() * 6, r = [
			0,
			1,
			2
		].map((e) => 1 - t * Math.min(1, Math.abs((n + e * 2) % 6 - 3))), i = Math.max(...r) || 1;
		c.push(r.map((t) => Math.max(t, 0) / i * e));
	}
	c.push(...i);
	let l = new Float32Array(c.length * 4);
	c.forEach((e, t) => {
		l[t * 4] = e[0], l[t * 4 + 1] = e[1], l[t * 4 + 2] = e[2], l[t * 4 + 3] = 1;
	}), t(l);
	let u = [
		0,
		0,
		0
	], d = (e) => Math.min(Math.max(e, 0), 1), f = [], p = 0;
	for (let t = 0; t < c.length; t++) {
		e(c[t][0], c[t][1], c[t][2], u);
		for (let e = 0; e < 3; e++) {
			let r = l[t * 4 + e];
			t >= n ? p = Math.max(p, Math.abs(d(u[e]) - d(r)) * 255) : f.push(Math.abs(a ? d(u[e]) - d(r) : u[e] - r) * 255);
		}
	}
	return f.sort((e, t) => e - t), {
		mean: f.reduce((e, t) => e + t, 0) / f.length,
		p95: f[Math.floor(f.length * .95)],
		max: f[f.length - 1],
		edge: p,
		samples: f.length
	};
}
// src/addons/color/OcioViews.js
var Pt = -12.47393, Ft = 12.5260688117, It = 65, Lt = 97, Rt = (e) => Math.max(e.edge / 5, e.mean / .4), zt = null, Y = /* @__PURE__ */ new Map();
function Bt(e) {
	zt = e;
}
function Vt() {
	let e = B();
	if (!e) throw Error("load an OCIO config first");
	if (!e.config) throw Error("OCIO runtime exposes no Config handle");
	return e.config;
}
function Ht({ source: e, display: t, view: n, look: r, context: i, decodeFrom: a = null, decodeTo: o = null }) {
	let s = Vt(), c = i ? { context: i } : void 0;
	return !r && !o ? s.createDisplayViewProcessor({
		source: e,
		display: t,
		view: n,
		...i ? { context: i } : {}
	}) : s.createGroupTransformProcessor([
		...r ? [{
			type: "look",
			source: e,
			destination: e,
			looks: r
		}] : [],
		{
			type: "displayView",
			source: e,
			display: t,
			view: n
		},
		...o ? [{
			type: "colorSpace",
			source: a,
			destination: o
		}] : []
	], c);
}
function Ut(e, t, n) {
	let r = e.viewsByDisplay[t]?.find((e) => e.name === n)?.colorSpace;
	return !r || r === "<USE_DISPLAY_NAME>" ? t : r;
}
var Wt = /* @__PURE__ */ new WeakMap(), Gt = (e) => Math.sign(e) * (Math.abs(e) <= .04045 ? Math.abs(e) / 12.92 : ((Math.abs(e) + .055) / 1.055) ** 2.4), Kt = (e, t) => [
	0,
	3,
	6
].map((n) => e[n] * t[0] + e[n + 1] * t[1] + e[n + 2] * t[2]);
function qt(e) {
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
}
function Jt(e) {
	let t = V();
	if (!t) return {
		fit: M(e),
		wide: !1,
		convertible: !1
	};
	let n = Wt.get(t);
	if (n || Wt.set(t, n = /* @__PURE__ */ new Map()), n.has(e)) return n.get(e);
	let r = t.colorSpaces.find((t) => t.name === e || t.aliases?.includes(e)), i = $(), a = {
		fit: M(e),
		wide: !1,
		convertible: !1
	};
	if (i && !r?.isData && r?.referenceSpace !== 0) {
		let t = [
			[
				1,
				0,
				0
			],
			[
				0,
				1,
				0
			],
			[
				0,
				0,
				1
			],
			[
				.5,
				.5,
				.5
			],
			[
				.2,
				.7,
				.1
			],
			[
				.9,
				.05,
				.4
			],
			[
				.02,
				.02,
				.02
			],
			[
				1,
				1,
				1
			]
		], n = new Float32Array(t.flatMap((e) => [...e, 1])), r = Vt().createColorSpaceProcessor(e, i);
		try {
			r.applyRGBAF32(n);
		} finally {
			r.dispose();
		}
		let o = (e) => [
			n[e * 4],
			n[e * 4 + 1],
			n[e * 4 + 2]
		], s = (e) => {
			let n = qt(Q[e]);
			return t.every((e, t) => Kt(n, e.map(Gt)).every((e, n) => Math.abs(o(t)[n] - e) <= .002 * Math.max(1, Math.abs(e))));
		}, c = [
			0,
			1,
			2
		].some((e) => {
			let t = Kt(Q.srgb, o(e));
			return Math.min(...t) < -.001 * Math.max(...t.map(Math.abs));
		});
		a = {
			fit: ["srgb", "display-p3"].find(s) ?? null,
			wide: c,
			convertible: !0
		};
	}
	return n.set(e, a), a;
}
var Yt = /* @__PURE__ */ new WeakMap(), Xt = (e, t) => [
	0,
	1,
	2
].flatMap((n) => [
	0,
	1,
	2
].map((r) => e[n * 3] * t[r] + e[n * 3 + 1] * t[3 + r] + e[n * 3 + 2] * t[6 + r]));
function Zt(e, t) {
	let n = V(), r = Yt.get(n);
	r || Yt.set(n, r = /* @__PURE__ */ new Map());
	let i = `${e}|${t}`;
	if (r.has(i)) return r.get(i);
	let a = null, o = $();
	try {
		let n = Vt(), r = n.createColorSpaceProcessor(e, o), i = n.createColorSpaceProcessor(o, e);
		try {
			let e = r.applyRGBAF32(new Float32Array([
				1,
				0,
				0,
				1,
				0,
				1,
				0,
				1,
				0,
				0,
				1,
				1
			]), { copy: !0 }), n = [
				e[0],
				e[4],
				e[8],
				e[1],
				e[5],
				e[9],
				e[2],
				e[6],
				e[10]
			], o = Kt(n, [
				-.05,
				.3,
				.3
			]), s = r.applyRGBAF32(i.applyRGBAF32(new Float32Array([...o, 1]), { copy: !0 }), { copy: !0 });
			if (Math.abs(Kt(qt(n), [
				s[0],
				s[1],
				s[2]
			])[0]) < .001) {
				let e = Xt(Q[t], n);
				a = {
					toDisplay: qt(e),
					fromDisplay: e
				};
			}
		} finally {
			r.dispose(), i.dispose();
		}
	} catch {
		a = null;
	}
	return r.set(i, a), a;
}
function Qt(e, t) {
	let n = Q[t];
	for (let t = 0; t < e.length; t += 4) {
		let r = e[t], i = e[t + 1], a = e[t + 2];
		e[t] = n[0] * r + n[1] * i + n[2] * a, e[t + 1] = n[3] * r + n[4] * i + n[5] * a, e[t + 2] = n[6] * r + n[7] * i + n[8] * a;
	}
}
var X = null, Z = (e) => e.search(/\S/);
function $t(e, t) {
	let n = e.ocio?.module?.FS, r = "/ocio-runtime/configs";
	try {
		for (let e of n?.readdir(r) ?? []) {
			if (e[0] === ".") continue;
			let i = `${r}/${e}`;
			if (n.readdir(i).some((e) => /\.ocio$/i.test(e) && new TextDecoder().decode(n.readFile(`${i}/${e}`)) === t)) return i;
		}
	} catch {}
	return "";
}
function en(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n = 0; n < e.length; n++) {
		if (!/^\s*-\s*!<ViewTransform>\s*$/.test(e[n])) continue;
		let r = Z(e[n]), i = n + 1;
		for (; i < e.length && !(e[i].trim() && Z(e[i]) <= r);) i++;
		let a = e.slice(n + 1, i), o = a.map((e) => e.match(/^\s*name:\s*(.+?)\s*$/)?.[1]).find(Boolean)?.replace(/^(["'])(.*)\1$/, "$2"), s = a.findIndex((e) => /^\s*from_scene_reference:/.test(e));
		if (!o || s < 0) continue;
		let c = Z(a[s]), l = s + 1;
		for (; l < a.length && !(a[l].trim() && Z(a[l]) <= c);) l++;
		t.set(o, a.slice(s, l).filter((e) => e.trim()));
	}
	return t;
}
function tn(e) {
	if (!/:\s*!<GroupTransform>\s*$/.test(e[0])) return null;
	let t = e.slice(1).filter((e) => !/^\s*children:\s*$/.test(e));
	if (!t.every((e) => /^\s*-\s*!<\w+>\s*\{.*\}\s*$/.test(e))) return null;
	let n = t.map((e) => e.replace(/^\s*-\s*/, "").trim()), r = n.findLastIndex((e) => /^!<FileTransform>/.test(e) && /\.spi1d\b/i.test(e) && !/direction:\s*inverse/.test(e));
	return r <= 0 ? null : {
		pre: n.slice(0, r),
		post: n.slice(r),
		src: n[r].match(/\bsrc:\s*["']?([^,}"']+?)["']?\s*[,}]/)?.[1]
	};
}
function nn(e, t, n, r) {
	let i = (n.match(/^search_path:\s*(.+?)\s*$/m)?.[1].replace(/^["']|["']$/g, "").split(":") ?? [""]).concat("");
	for (let n of i) try {
		let i = new TextDecoder().decode(e.readFile([
			t,
			n,
			r
		].filter(Boolean).join("/")).subarray(0, 512)), a = i.match(/^From\s+(\S+)\s+(\S+)/m), o = Number(i.match(/^Length\s+(\d+)/m)?.[1]);
		if (o > 1) return {
			lo: a ? Number(a[1]) : 0,
			hi: a ? Number(a[2]) : 1,
			n: o
		};
	} catch {}
	return null;
}
function rn() {
	let e = He();
	if (X?.text === e) return X;
	if (on(), !e) return null;
	let t = e.split("\n");
	X = {
		text: e,
		lines: t,
		config: null,
		built: !1,
		views: /* @__PURE__ */ new Map()
	};
	let n = 0;
	for (let [e, r] of en(t)) X.views.set(e, {
		space: `__rayzee_view_${n}`,
		value: r,
		split: tn(r),
		index: n
	}), n++;
	return X;
}
function an(t) {
	if (t.built) return t.config;
	t.built = !0;
	let n = B(), { lines: r } = t, i = r.findIndex((e) => /^colorspaces:\s*$/.test(e));
	if (!n?.ocio || i < 0 || !t.views.size) return null;
	try {
		let e = " ".repeat(Math.max(0, Z(r.slice(i + 1).find((e) => /^\s*-/.test(e)) ?? "  -"))), a = $t(n, t.text), o = n.ocio.module?.FS, s = [], c = [];
		for (let n of t.views.values()) {
			let { value: r, index: i } = n, l = e.length + 2 - Z(r[0]);
			s.push(`${e}- !<ColorSpace>`, `${e}  name: ${n.space}`, `${e}  isdata: false`, ...r.map((e) => l >= 0 ? " ".repeat(l) + e : e.slice(-l)));
			let u = n.split?.src && o ? nn(o, a, t.text, n.split.src) : null;
			if (!u) {
				n.split = null;
				continue;
			}
			let { pre: d, post: f } = n.split;
			n.split = {
				pre: `__rayzee_pre_${i}`,
				post: `__rayzee_post_${i}`,
				...u
			}, s.push(`${e}- !<ColorSpace>`, `${e}  name: ${n.split.pre}`, `${e}  isdata: false`, `${e}  from_scene_reference: !<GroupTransform>`, `${e}    children:`, ...d.map((t) => `${e}      - ${t}`)), c.push("  - !<NamedTransform>", `    name: ${n.split.post}`, "    transform: !<GroupTransform>", "      children:", ...f.map((e) => `        - ${e}`));
		}
		let l = r.slice();
		l.splice(i + 1, 0, ...s);
		let u = l.findIndex((e) => /^named_transforms:\s*$/.test(e));
		c.length && l.splice(u < 0 ? l.length : u + 1, 0, ...u < 0 ? ["named_transforms:"] : [], ...c), t.config = n.ocio.createConfigFromString(l.join("\n"), { workingDir: a }), t.config.validate();
		let d = new Float32Array([
			1,
			.2,
			.05,
			1,
			.02,
			.6,
			.1,
			1,
			.3,
			.1,
			2,
			1,
			.18,
			.18,
			.18,
			1
		]);
		for (let e of t.views.values()) {
			if (!e.split) continue;
			let n = t.config.createGroupTransformProcessor([{
				type: "colorSpace",
				source: H().sceneLinear,
				destination: e.split.pre
			}]), r = n.applyRGBAF32(d, { copy: !0 });
			n.dispose();
			for (let t = 0; t < r.length; t += 4) Math.abs(r[t] - r[t + 1]) + Math.abs(r[t + 1] - r[t + 2]) > 1e-5 && (e.split = null);
		}
	} catch (n) {
		t.config?.dispose(), t.config = null, zt?.warn(e.VIEW_TRANSFORM_BAKE_FAILED, `views bake from OCIO's display output instead: ${n.message}`);
	}
	return t.config;
}
function on() {
	X?.config?.dispose(), X = null;
}
function sn(e, t, n) {
	let r = V()?.viewsByDisplay[e]?.find((e) => e.name === t);
	if (!r?.transform || r.looks) return null;
	let i = rn(), a = i?.views.get(r.transform);
	if (!a || !n && !a.split) return null;
	let o = an(i);
	return !o || !n && !a.split ? null : {
		config: o,
		space: a.space,
		split: a.split
	};
}
function cn(e, t) {
	let n = Mt(), r = j(V());
	if (!r || r === e) return n;
	let i = B().config.createGroupTransformProcessor([{
		type: "colorSpace",
		source: r,
		destination: e
	}], t), a = new Float32Array(n.flatMap((e) => [...e, 1]));
	return i.applyRGBAF32(a), i.dispose(), n.map((e, t) => [
		a[t * 4],
		a[t * 4 + 1],
		a[t * 4 + 2]
	]);
}
function ln({ source: e, display: t, view: n, look: r, context: i, canvas: a = null, size: o = null, minEv: s, maxEv: c }) {
	let l = Ut(V(), t, n), u = i ? { context: i } : void 0, d = sn(t, n, a), f = (e) => a && Qt(e, a), p = (e, t = 0) => {
		for (let n = t; n < e.length; n++) n % 4 != 3 && (e[n] = Tt(e[n]));
	}, m = (e) => {
		let o = r ? [{
			type: "look",
			source: e,
			destination: e,
			looks: r
		}] : [];
		return d?.split ? d.config.createGroupTransformProcessor([...o, {
			type: "colorSpace",
			source: e,
			destination: d.split.pre
		}], u) : a && d ? d.config.createGroupTransformProcessor([...o, {
			type: "colorSpace",
			source: e,
			destination: d.space
		}], u) : Ht({
			source: e,
			display: t,
			view: n,
			look: r,
			context: i,
			decodeFrom: a ? l : null,
			decodeTo: a && $()
		});
	}, h = /* @__PURE__ */ new Map(), g = (e) => h.get(e) ?? h.set(e, m(e)).get(e), _ = null, v = null;
	if (d?.split) {
		let { post: e, lo: t, hi: n, n: r } = d.split;
		_ = d.config.createGroupTransformProcessor([{
			type: "named",
			name: e
		}, ...a ? [] : [{
			type: "colorSpace",
			source: $(),
			destination: l
		}]], u), v = {
			n: r,
			lo: t,
			hi: n
		};
	}
	let y = a && d ? Zt(l, a) : null, b = a && d ? Ht({
		source: e,
		display: t,
		view: n,
		look: r,
		context: i,
		decodeFrom: l,
		decodeTo: $()
	}) : null, x = (t) => {
		b ? b.applyRGBAF32(t) : (g(e).applyRGBAF32(t), _ && _.applyRGBAF32(t)), f(t), a && p(t);
	}, S = cn(e, u), C = !N(H(), t), w = j(V()), T = w && w !== e ? mt(e, w, { context: i }) : null, E = (t, n) => {
		let r = g(n), i = n === e ? null : T, o = yt({
			size: t,
			minEv: s,
			maxEv: c,
			apply: (e) => {
				r.applyRGBAF32(e), v || f(e);
			}
		});
		if (v) {
			let e = new Float32Array((t ** 3 + Dt(v.n, t) * t * t) * 4);
			e.set(o), e.set(Ot({
				...v,
				apply: (e) => {
					_.applyRGBAF32(e), f(e);
				}
			}), t ** 3 * 4), o = e;
		}
		let l = (e, r) => {
			let a = bt(e), o = kt({
				data: a,
				size: t,
				minEv: s,
				maxEv: c,
				curve: v,
				linear: r,
				clip: y,
				pre: i
			});
			return {
				half: a,
				size: t,
				input: n,
				pre: i,
				curve: v,
				linear: r,
				clip: y,
				error: Nt({
					sampler: o,
					apply: x,
					edges: S,
					clamped: C
				})
			};
		};
		if (!a) return l(o, !1);
		let u = l(o, !0), d = o.slice();
		p(d, v ? t ** 3 * 4 : 0);
		let m = l(d, !1);
		return u.error.max * 2 < m.error.max ? u : m;
	}, D = (e, t) => Rt(t.error) < .8 * Rt(e.error) && t.error.mean <= e.error.mean * 1.1 + .02 ? t : e;
	try {
		let t = null;
		for (let n of [e, ...T ? [w] : []]) {
			let e = E(o ?? 65, n);
			if (t = t ? D(t, e) : e, Rt(t.error) <= 1) return t;
		}
		return o ? t : D(t, E(Lt, t.input));
	} finally {
		h.forEach((e) => e.dispose()), _?.dispose(), b?.dispose();
	}
}
function un({ texture: e, size: t, minEv: n, maxEv: r, curve: i = null, linear: a = !1, clip: o = null, pre: s = null }) {
	let c = (e) => {
		let t = e.abs();
		return pe(t.pow(A(1 / 2.4)).mul(1.055).sub(.055), t.mul(12.92), he(t, A(.0031308))).mul(me(e));
	}, l = (e) => {
		let t = e.abs();
		return pe(t.add(.055).div(1.055).pow(A(2.4)), t.div(12.92), he(t, A(.04045))).mul(me(e));
	}, u = (e, t) => A(oe(A(e[0], e[1], e[2]), t), oe(A(e[3], e[4], e[5]), t), oe(A(e[6], e[7], e[8]), t)), d = (e) => o ? c(u(o.fromDisplay, de(u(o.toDisplay, a ? e : l(e)), A(0)))) : a ? c(e) : e, f = t - 1, p = r - n, m = (t) => ge(e, O(t, k(0), k(f))).rgb;
	return ie(([r, a]) => {
		let o = r.mul(a), c = de(s ? u(s, o) : o, A(0)), l = O(ue(de(c, A(1e-10))).sub(se(n)).div(se(p)), A(0), A(1)).mul(se(f)).toVar(), h = O(k(ce(l)), k(0), k(t - 2)).toVar(), g = O(l.sub(A(h)), A(0), A(1)).toVar(), _ = A(0).toVar(), v = k(0).toVar(), y = k(0).toVar(), b = k(1).toVar();
		ae(g.x.greaterThan(g.y), () => {
			ae(g.y.greaterThan(g.z), () => {
				_.assign(A(g.x, g.y, g.z)), v.assign(k(1, 0, 0)), y.assign(k(1, 1, 0)), b.assign(k(1, 1, 1));
			}).ElseIf(g.x.greaterThan(g.z), () => {
				_.assign(A(g.x, g.z, g.y)), v.assign(k(1, 0, 0)), y.assign(k(1, 0, 1)), b.assign(k(1, 1, 1));
			}).Else(() => {
				_.assign(A(g.z, g.x, g.y)), v.assign(k(0, 0, 1)), y.assign(k(1, 0, 1)), b.assign(k(1, 1, 1));
			});
		}).Else(() => {
			ae(g.z.greaterThan(g.y), () => {
				_.assign(A(g.z, g.y, g.x)), v.assign(k(0, 0, 1)), y.assign(k(0, 1, 1)), b.assign(k(1, 1, 1));
			}).ElseIf(g.z.greaterThan(g.x), () => {
				_.assign(A(g.y, g.z, g.x)), v.assign(k(0, 1, 0)), y.assign(k(0, 1, 1)), b.assign(k(1, 1, 1));
			}).Else(() => {
				_.assign(A(g.y, g.x, g.z)), v.assign(k(0, 1, 0)), y.assign(k(1, 1, 0)), b.assign(k(1, 1, 1));
			});
		});
		let x = m(h).toVar(), S = m(h.add(v)).toVar(), C = m(h.add(y)).toVar(), w = m(h.add(b)).toVar(), T = x.add(S.sub(x).mul(_.x)).add(C.sub(S).mul(_.y)).add(w.sub(C).mul(_.z));
		if (!i) return d(T);
		let E = O(T.x.sub(i.lo).div(i.hi - i.lo), 0, 1).mul(i.n - 1).toVar(), D = fe(le(ce(E)), le(i.n - 2)).toVar(), ee = (n) => ge(e, k(n.mod(t), n.div(t).mod(t), n.div(t * t).add(t))).rgb, te = pe(ee(D), ee(D.add(1)), E.sub(se(D)));
		return d(te);
	});
}
function dn({ display: t, view: n, look: r = null, context: i = null, source: a = null, size: o = null, minEv: s = Pt, maxEv: c = Ft, id: l = null, name: u = null } = {}) {
	let d = V();
	if (!d) throw Error("load an OCIO config first");
	let f = d.roles.find((e) => e.name === "scene_linear")?.colorSpace, p = a ?? f;
	if (!p) throw Error("config has no scene_linear role — pass an explicit source space");
	if (!d.displays.includes(t)) throw Error(`config has no display "${t}" — has ${d.displays.join(", ")}`);
	let m = (d.viewsByDisplay[t] ?? []).map((e) => e.name);
	if (!m.includes(n)) throw Error(`display "${t}" has no view "${n}" — has ${m.join(", ")}`);
	if (r && !d.looks.some((e) => e.name === r)) throw Error(`config has no look "${r}" — has ${d.looks.map((e) => e.name).join(", ")}`);
	let { fit: h, wide: g, convertible: _ } = Jt(Ut(d, t, n)), v = !h && _, y = h ?? (v && g ? "display-p3" : "srgb");
	h || $() || Ee(H(), t, n) || zt?.warn(e.VIEW_TRANSFORM_DISPLAY_MISMATCH, `"${t}" is no canvas colour space and the config cannot convert it, so the screen shows its codes as sRGB`, {
		display: t,
		view: n
	});
	let b = ln({
		source: p,
		display: t,
		view: n,
		look: r,
		context: i,
		canvas: v ? y : null,
		size: o,
		minEv: s,
		maxEv: c
	}), { half: x, error: S, curve: C, linear: w, clip: T, pre: E } = b;
	return mn({
		id: l,
		half: x,
		error: S,
		name: u ?? (r ? `${n} + ${r} (${t})` : `${n} (${t})`),
		ocio: {
			display: t,
			view: n,
			look: r,
			context: i,
			source: p,
			configId: d.id,
			size: b.size,
			requestedSize: o,
			minEv: s,
			maxEv: c,
			canvas: y,
			emulated: v,
			curve: C,
			linear: w,
			clip: T,
			pre: E
		}
	});
}
function fn(e, t = null) {
	let { name: n, data: r, error: i, configId: a, display: o, view: s, look: c, context: l, source: u, size: d, minEv: f, maxEv: p, fingerprint: m, ocioVersion: h, canvas: g, emulated: _, curve: v, linear: y, clip: b, pre: x } = e;
	return mn({
		id: t,
		name: n,
		error: i,
		half: r,
		ocio: {
			display: o,
			view: s,
			look: c ?? null,
			context: l ?? null,
			source: u,
			configId: a,
			size: d,
			minEv: f,
			maxEv: p,
			canvas: g ?? M(o) ?? "srgb",
			emulated: !!_,
			curve: v ?? null,
			linear: !!y,
			clip: b ?? null,
			pre: x ?? null,
			baked: {
				fingerprint: m ?? null,
				ocioVersion: h ?? null
			}
		}
	});
}
function pn(e, t, n = null) {
	let r = new w(e, t, t, t + (n ? Dt(n.n, t) : 0));
	return r.format = ne, r.type = T, r.minFilter = D, r.magFilter = D, r.wrapS = r.wrapT = r.wrapR = C, r.needsUpdate = !0, r;
}
function mn({ id: e, name: t, half: n, error: r, ocio: i }) {
	let { size: a, minEv: o, maxEv: s, curve: l = null, linear: u = !1, clip: d = null, pre: f = null } = i, p = kt({
		data: n,
		size: a,
		minEv: o,
		maxEv: s,
		curve: l,
		linear: u,
		clip: d,
		pre: f
	}), m = e ?? c(), h = `TM_OCIO_${m}`, g = `tm_ocio_${m}`, _ = Y.get(m), v = _ && _.size === a && _.minEv === o && _.maxEv === s && JSON.stringify([
		_.curve,
		_.linear,
		_.clip,
		_.pre
	]) === JSON.stringify([
		l,
		u,
		d,
		f
	]), y, b;
	return v ? (y = _.texture, y.image.data = n, y.needsUpdate = !0, b = _.tsl) : (_?.texture.dispose(), y = pn(n, a, l), b = un({
		texture: y,
		size: a,
		minEv: o,
		maxEv: s,
		curve: l,
		linear: u,
		clip: d,
		pre: f
	})), Y.set(m, {
		texture: y,
		tsl: b,
		size: a,
		minEv: o,
		maxEv: s,
		curve: l,
		linear: u,
		clip: d,
		pre: f
	}), {
		id: m,
		name: t,
		wgslConst: h,
		source: "ocio",
		outputEncoded: !0,
		appliesExposure: !0,
		cpu: (e, t, n, r, i) => p(e * r, t * r, n * r, i),
		wgsl: At({
			fnName: g,
			texName: `${h.toLowerCase()}_tex`,
			size: a,
			minEv: o,
			maxEv: s,
			curve: l,
			linear: u,
			clip: d,
			pre: f
		}),
		call: `${g}( c )`,
		tsl: b,
		table: {
			data: n,
			size: a,
			texture: y
		},
		error: r,
		ocio: i
	};
}
var Q = Object.freeze({
	srgb: [
		3.2409699419045226,
		-1.537383177570094,
		-.4986107602930034,
		-.9692436362808796,
		1.8759675015077202,
		.04155505740717559,
		.05563007969699366,
		-.20397695888897652,
		1.0569715142428786
	],
	"display-p3": [
		446124 / 178915,
		-333277 / 357830,
		-72051 / 178915,
		-14852 / 17905,
		63121 / 35810,
		423 / 17905,
		11844 / 330415,
		-50337 / 660830,
		316169 / 330415
	]
});
function $() {
	let e = V()?.colorSpaces.find((e) => e.encoding === "display-linear")?.name, t = (He()?.split(/^display_colorspaces:[^\n]*$/m)[1]?.split(/^\S/m)[0] ?? "").split(/-\s*!<ColorSpace>/).slice(1), n = t.find((e) => /^\s*encoding:\s*display-linear\s*$/m.test(e)) ?? t.find((e) => !/_display_reference:/.test(e)), r = e ?? n?.match(/^\s*name:\s*(.+?)\s*$/m)?.[1].replace(/^["']|["']$/g, "") ?? null;
	return r && /xyz/i.test(r) ? r : null;
}
function hn({ display: e, view: t, look: n = null, context: r = null, source: i = null, canvas: a = "srgb", for: o = null, size: s = null, minEv: c = Pt, maxEv: l = Ft } = {}) {
	let u = V();
	if (!u) throw Error("load an OCIO config first");
	let d = i ?? u.roles.find((e) => e.name === "scene_linear")?.colorSpace;
	if (!$()) throw Error("the config names no display-referred CIE XYZ space to decode its displays in");
	if (!Q[a]) throw Error(`no encoding for a "${a}" canvas`);
	let f = ln({
		source: d,
		display: e,
		view: t,
		look: n,
		context: r,
		canvas: a,
		size: s,
		minEv: c,
		maxEv: l
	}), { half: p, error: m, curve: h, linear: g, clip: _, pre: v } = f;
	return _n({
		name: n ? `${t} + ${n} (${e})` : `${t} (${e})`,
		half: p,
		error: m,
		ocio: {
			display: e,
			view: t,
			look: n,
			context: r,
			source: d,
			configId: u.id,
			size: f.size,
			requestedSize: s,
			minEv: c,
			maxEv: l,
			canvas: a,
			for: o,
			curve: h,
			linear: g,
			clip: _,
			pre: v
		}
	});
}
function gn(e) {
	let { name: t, data: n, error: r, configId: i, display: a, view: o, look: s, context: c, source: l, size: u, minEv: d, maxEv: f, canvas: p, for: m, linear: h, clip: g, pre: _ } = e;
	return _n({
		name: t,
		half: n,
		error: r,
		ocio: {
			display: a,
			view: o,
			look: s ?? null,
			context: c ?? null,
			source: l,
			configId: i,
			size: u,
			minEv: d,
			maxEv: f,
			canvas: p ?? "srgb",
			for: m ?? null,
			linear: !!h,
			clip: g ?? null,
			pre: _ ?? null
		}
	});
}
function _n({ name: e, half: t, error: n, ocio: r }) {
	let { size: i, minEv: a, maxEv: o, curve: s = null, linear: c = !1, clip: l = null, pre: u = null } = r, d = pn(t, i, s);
	return {
		name: e,
		source: "ocio",
		error: n,
		ocio: r,
		table: {
			data: t,
			size: i,
			texture: d
		},
		tsl: un({
			texture: d,
			size: i,
			minEv: a,
			maxEv: o,
			curve: s,
			linear: c,
			clip: l,
			pre: u
		}),
		dispose: () => d.dispose()
	};
}
function vn(e) {
	return m(dn(e));
}
function yn({ display: t = null, look: n = null, context: r = null, source: i = null, size: a = null } = {}) {
	let o = V();
	if (!o) throw Error("load an OCIO config first");
	let s = t ?? o.defaultDisplay, c = o.viewsByDisplay[s] ?? [], l = [], u = [];
	for (let t of c) if (t.colorSpace && t.colorSpace !== "<USE_DISPLAY_NAME>" && o.colorSpaces.find((e) => e.name === t.colorSpace)?.isData) u.push({
		view: t.name,
		reason: "data view"
	});
	else try {
		l.push(vn({
			display: s,
			view: t.name,
			look: n,
			context: r,
			source: i,
			size: a
		}));
	} catch (n) {
		u.push({
			view: t.name,
			reason: n.message
		}), zt?.warn(e.VIEW_TRANSFORM_BAKE_FAILED, `could not bake "${t.name}" (${s}): ${n.message}`, {
			display: s,
			view: t.name
		});
	}
	return {
		added: l,
		skipped: u
	};
}
function bn(e) {
	let t = Y.get(e);
	t && (t.texture.dispose(), Y.delete(e));
}
function xn(e = null) {
	for (let t of i.values()) t.source === "ocio" && !e?.has(t.id) && t.table?.texture?.dispose?.();
	for (let [t, n] of Y) e?.has(t) || (n.texture.dispose(), Y.delete(t));
}
// src/addons/color/BakedViews.js
var Sn = [
	82,
	90,
	86,
	84
], Cn = "rayzee-baked-view", wn = 1, Tn = 15360;
async function En(e, t) {
	return new Uint8Array(await new Response(new Blob([e]).stream().pipeThrough(t)).arrayBuffer());
}
async function Dn(e, t = {}) {
	let n = e?.table?.data;
	if (e?.source !== "ocio" || !(n instanceof Uint16Array)) throw Error("only a baked OCIO view can be saved");
	let { size: r, minEv: i, maxEv: a } = e.ocio, o = r * r * r;
	if (n.length !== o * 4) throw Error(`table holds ${n.length} values, expected ${o * 4}`);
	let s = new Uint8Array(o * 6);
	for (let e = 0; e < 3; e++) for (let t = 0; t < o; t++) {
		if (e === 0 && n[t * 4 + 3] !== Tn) throw Error("table alpha is not 1");
		let i = n[t * 4 + e] - (t % r ? n[(t - 1) * 4 + e] : 0) & 65535;
		s[e * o + t] = i >> 8, s[3 * o + e * o + t] = i & 255;
	}
	let { display: c, view: l, look: u, context: d, source: f, configId: p, canvas: m, emulated: h, for: g, linear: _, clip: v, pre: y } = e.ocio, b = new TextEncoder().encode(JSON.stringify({
		format: Cn,
		version: wn,
		name: e.name,
		configId: p,
		display: c,
		view: l,
		look: u ?? null,
		context: d ?? null,
		source: f,
		size: r,
		minEv: i,
		maxEv: a,
		error: e.error ?? null,
		...h || g || m && m !== "srgb" ? {
			canvas: m,
			emulated: !!h
		} : {},
		...g ? { for: g } : {},
		..._ ? { linear: !0 } : {},
		...v ? { clip: v } : {},
		...y ? { pre: y } : {},
		...t
	})), x = new Uint8Array(8 + b.length + s.length);
	return x.set(Sn, 0), new DataView(x.buffer).setUint32(4, b.length, !0), x.set(b, 8), x.set(s, 8 + b.length), await En(x, new CompressionStream("gzip"));
}
async function On(e) {
	let t = await En(e, new DecompressionStream("gzip"));
	if (t.length < 8 || Sn.some((e, n) => t[n] !== e)) throw Error("not a baked view file");
	let n = new DataView(t.buffer, t.byteOffset).getUint32(4, !0), r = JSON.parse(new TextDecoder().decode(t.subarray(8, 8 + n)));
	if (r.format !== Cn || r.version !== wn) throw Error(`unsupported baked view ${r.format} v${r.version}`);
	let { size: i, minEv: a, maxEv: o } = r;
	if (!Number.isInteger(i) || i < 2 || i > 129 || !(a < o)) throw Error("baked view has a bad table shape");
	let s = i * i * i, c = t.subarray(8 + n);
	if (c.length !== s * 6) throw Error(`baked view holds ${c.length} bytes of table, expected ${s * 6}`);
	let l = new Uint16Array(s * 4);
	for (let e = 0; e < 3; e++) {
		let t = 0;
		for (let n = 0; n < s; n++) n % i === 0 && (t = 0), t = t + (c[e * s + n] << 8 | c[3 * s + e * s + n]) & 65535, l[n * 4 + e] = t;
	}
	for (let e = 0; e < s; e++) l[e * 4 + 3] = Tn;
	return {
		...r,
		data: l
	};
}
async function kn({ builtin: e, text: t, files: n = [], configPath: r = "config.ocio" } = {}) {
	if (e) return `builtin:${e}`;
	let i = globalThis.crypto?.subtle;
	if (!i) return null;
	let a = (e) => Array.from(new Uint8Array(e), (e) => e.toString(16).padStart(2, "0")).join(""), o = async (e) => a(await i.digest("SHA-256", e)), s = await Promise.all(n.map(async (e) => `${e.relativePath ?? e.path ?? e.name}:${await o(e.data)}`));
	return t !== void 0 && s.push(`text:${await o(new TextEncoder().encode(t))}`), s.sort(), s.unshift(`config:${r}`), `sha256:${await o(new TextEncoder().encode(s.join("\n")))}`;
}
// src/addons/color/InputColorSpaces.js
var An = [], jn = 0;
function Mn() {
	return jn;
}
function Nn() {
	jn++;
}
function Pn(e, t) {
	An.unshift({
		match: e,
		colorSpace: t
	}), jn++;
}
function Fn() {
	An.length !== 0 && (An.length = 0, jn++);
}
function In() {
	return An.map((e) => ({
		match: String(e.match),
		colorSpace: e.colorSpace
	}));
}
function Ln(e) {
	if (!e) return null;
	for (let t of An) if (t.match instanceof RegExp ? t.match.test(e) : e.includes(t.match)) return t.colorSpace;
	return null;
}
function Rn() {
	return V()?.fileRules.map((e) => ({
		index: e.index,
		name: e.name,
		colorSpace: e.colorSpace,
		pattern: e.pattern,
		extension: e.extension,
		regex: e.regex
	})) ?? [];
}
function zn(e) {
	let t = V();
	if (!t) return null;
	let n = (e) => t.roles.find((t) => t.name === e)?.colorSpace ?? null;
	return e === ee ? n("data") : e === re ? n("texture_paint") ?? n("color_picking") ?? t.colorSpaces.find((e) => /^srgb\b/i.test(e.name) && !/display/i.test(e.name))?.name ?? null : e === E ? t.colorSpaces.find((e) => /^lin(ear)?[\s_-]*(rec\.?\s*)?709/i.test(e.name))?.name ?? t.colorSpaces.find((e) => /^linear.*srgb/i.test(e.name))?.name ?? n("scene_linear") : null;
}
function Bn(e, { threeColorSpace: t = null } = {}) {
	if (!V()) return null;
	let n = Ln(e);
	if (n) return {
		colorSpace: n,
		via: "override",
		rule: null
	};
	let r = B();
	if (r && e) {
		let t = r.matchFileRule(e);
		if (t && !t.isDefaultRule && J(t.colorSpace)) return {
			colorSpace: t.colorSpace,
			via: "rule",
			rule: {
				index: t.ruleIndex,
				name: t.ruleName
			}
		};
	}
	let i = zn(t);
	if (i) return {
		colorSpace: i,
		via: "three",
		rule: null
	};
	let a = B();
	if (a && e) {
		let t = a.matchFileRule(e);
		if (t && J(t.colorSpace)) return {
			colorSpace: t.colorSpace,
			via: "rule",
			rule: {
				index: t.ruleIndex,
				name: t.ruleName,
				isDefault: t.isDefaultRule
			}
		};
	}
	return null;
}
function Vn(e) {
	if (!e) return !1;
	if (e.colorSpace === ee) return !0;
	let t = e.userData?.ocioColorSpace;
	return !!(t && ht(t));
}
function Hn(e, t) {
	return t ?? e.userData?.sourcePath ?? (e.name || null) ?? e.image?.src ?? null;
}
function Un(e, t = null) {
	if (!V() || !e) return null;
	let n = e.userData?.ocioColorSpace;
	return n ? J(n) ? {
		colorSpace: n,
		via: "tag",
		rule: null
	} : null : Vn(e) ? null : Bn(Hn(e, t), { threeColorSpace: e.colorSpace });
}
function Wn(e, t = null) {
	return Un(e, t)?.colorSpace ?? null;
}
// src/addons/color/ColorManagement.js
function Gn(e) {
	return M(e) ?? "srgb";
}
function Kn(e, t) {
	let n = e?.getContext?.("webgpu");
	if (!n?.configure) return;
	if (!n.__rayzeeConfigure) {
		let t = typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas, r = n.configure.bind(n);
		n.__rayzeeConfigure = r, n.configure = (i) => {
			let a = n.getConfiguration?.(), o = {
				...i,
				colorSpace: n.__rayzeeColorSpace ?? i.colorSpace
			};
			if (r(o), t && a && (a.format !== o.format || (a.colorSpace ?? "srgb") !== (o.colorSpace ?? "srgb"))) {
				let { width: t } = e;
				e.width = t;
			}
		};
	}
	n.__rayzeeColorSpace = t;
	let r = n.getConfiguration?.();
	r && r.colorSpace !== t && n.configure({
		...r,
		colorSpace: t
	});
}
function qn(e) {
	return e?.source === "ocio" ? e.ocio.canvas ?? Gn(e.ocio.display) : "srgb";
}
var Jn = 4, Yn = Object.freeze([
	.64,
	.33,
	.3,
	.6,
	.15,
	.06,
	.3127,
	.329
]), Xn = "native";
function Zn(e, t) {
	return JSON.stringify([
		e.configId,
		e.display,
		e.view,
		e.look ?? null,
		e.source,
		e.context ?? null,
		t
	]);
}
var Qn = class {
	constructor({ issues: e = null, renderer: t = null } = {}) {
		this._issues = e, this._renderer = t, this._listeners = /* @__PURE__ */ new Map(), this._workingSpace = null, this._activeView = null, this._exportSpace = null, this._context = null, this._lastUsed = /* @__PURE__ */ new Map(), this._useClock = 0, this._lastBuiltin = p, this._fingerprint = null, this._hdrOutput = !1, this._canvasView = null, this._canvasReason = null, this._bakedCanvasViews = /* @__PURE__ */ new Map(), this._recentCanvasViews = /* @__PURE__ */ new Map(), Bt(e), this._offRegistry = h(() => {
			this._renderer && f(this._renderer), this._emit("transforms");
		}), y(this);
	}
	on(e, t) {
		return this._listeners.has(e) || this._listeners.set(e, /* @__PURE__ */ new Set()), this._listeners.get(e).add(t), () => this._listeners.get(e)?.delete(t);
	}
	_emit(e, t = null) {
		for (let n of this._listeners.get(e) ?? []) n(t);
		if (e !== "change") for (let n of this._listeners.get("change") ?? []) n({
			event: e,
			detail: t
		});
	}
	static async listBuiltinConfigs() {
		return await ze();
	}
	async loadConfig({ adoptWorkingSpace: t = !1, registerViews: n = !0, display: r = null, lutSize: i, ...a } = {}) {
		await Re();
		let o = kn(a).catch(() => null), s = await this._bakedViewsFrom(a.builtin ?? a.id ?? null, o), c;
		try {
			c = await Be(a);
		} catch (t) {
			throw this._issues?.warn(e.COLOR_CONFIG_LOAD_FAILED, `colour config failed to load; the previous one stays in effect: ${t.message}`, {
				builtin: a.builtin ?? null,
				configPath: a.configPath ?? null
			}), t;
		}
		this._releaseViews(new Set(s.filter((e) => e.ocio.baked.ocioVersion === c.ocioVersion).map((e) => e.id))), this._fingerprint = o, Nn(), et(), this._context = null;
		let l = this._workingSpace;
		if (t ? this._workingSpace = c.sceneLinear : l && !J(l) && (this._workingSpace = null), j(V()) || this._issues?.warn(e.COLOR_CONFIG_LOAD_FAILED, `"${c.id}" names no linear Rec.709 space, so until a working space is adopted its views treat the render as ${c.sceneLinear} — colours will be off by that primaries change`, { sceneLinear: c.sceneLinear }), this._publishWorkingMatrix(), this._emit("config", c), n) {
			let e = r ?? c.defaultDisplay, { added: t, skipped: n } = yn({
				display: e,
				context: this._context,
				source: this.workingSpace,
				...i ? { size: i } : {}
			});
			if (t.length) {
				let n = c.defaultViews[e], r = t.find((e) => e.ocio.view === n) ?? t[0];
				this.setActiveView(r.id);
			}
			this._emit("transforms", {
				added: t,
				skipped: n
			});
		}
		return (this._workingSpace ?? null) !== (l ?? null) && this._emit("workingSpace", this.workingSpace), this._updateCanvasView(), c;
	}
	unloadConfig() {
		this.workingSpaceAdopted && this._issues?.warn(e.COLOR_CONFIG_LOAD_FAILED, `unloaded while rendering in ${this._workingSpace}; the environment stays converted into it — use app.unloadColorConfig(), which reverts the scene first`, { workingSpace: this._workingSpace }), this._releaseViews(), Ve(), et(), Fn(), Nn(), this._fingerprint = null, this._workingSpace = null, this._activeView = null, this._exportSpace = null, this._context = null, b(null), this._applyRendererOutputColorSpace(), this._updateCanvasView(), this._emit("config", null), this._emit("workingSpace", this.workingSpace);
	}
	_releaseViews(e = null) {
		xn(e), on(), u(e);
		for (let t of this._lastUsed.keys()) e?.has(t) || this._lastUsed.delete(t);
		this._renderer && g(this._renderer.toneMapping) === null && (this._renderer.toneMapping = g(this._lastBuiltin) ? this._lastBuiltin : p, this._activeView = null, this._applyRendererOutputColorSpace(), this._updateCanvasView());
	}
	async _bakedViewsFrom(e, t) {
		let n = [...i.values()].filter((t) => t.ocio?.baked && e !== null && t.ocio.configId === e);
		if (n.length === 0) return [];
		let r = await t;
		return r ? n.filter((e) => e.ocio.baked.fingerprint === r) : [];
	}
	async loadBakedView(e, { expect: t = null } = {}) {
		let n = await On(e);
		for (let [e, r] of Object.entries(t ?? {})) if ((n[e] ?? null) !== (r ?? null)) throw Error(`baked view has ${e} "${n[e]}", expected "${r}"`);
		let r = H();
		if (r && (r.id !== n.configId || await this._fingerprint !== n.fingerprint)) throw Error(`baked view is from "${n.configId}", not the loaded "${r.id}"`);
		if (n.for) {
			let e = Zn({
				...n,
				...n.for
			}, n.canvas ?? "srgb"), t = this._bakedCanvasViews.get(e);
			return this._bakedCanvasViews.set(e, gn(n)), t && t !== this._canvasView?.table && t.dispose(), this._updateCanvasView(), [...i.values()].find((e) => e.source === "ocio" && e.ocio.display === n.for.display && e.ocio.view === n.for.view && (e.ocio.look ?? null) === (n.look ?? null)) ?? null;
		}
		let a = [...i.values()].find((e) => e.source === "ocio" && e.ocio.display === n.display && e.ocio.view === n.view && (e.ocio.look ?? null) === (n.look ?? null));
		return a || this._makeRoomForTable(), m(fn(n, a?.id ?? null));
	}
	async saveBakedView(e, { hdr: t = !1 } = {}) {
		let n = g(e);
		if (n?.source !== "ocio") throw Error(`no OCIO view with id ${e}`);
		let r = H(), i = {
			configId: r?.id ?? n.ocio.configId,
			fingerprint: (r ? await this._fingerprint : null) ?? n.ocio.baked?.fingerprint ?? null,
			ocioVersion: r?.ocioVersion ?? n.ocio.baked?.ocioVersion ?? null
		};
		if (!t) return await Dn(n, i);
		let a = qn(n), o = this._heldCanvasView(Zn(n.ocio, a)), s = o ? null : r && Me(r, n.ocio.display, n.ocio.view);
		if (!o && !s) throw Error(`"${n.name}" has no HDR version${r ? " in this config" : " without its config loaded"}`);
		let c = o ?? this._buildCanvasView(n, s, a);
		try {
			return await Dn(c, i);
		} finally {
			c !== o && c.dispose();
		}
	}
	get hasConfig() {
		return z();
	}
	describe() {
		return H();
	}
	get workingSpace() {
		return this._workingSpace ? this._workingSpace : z() ? this.nativeLinearSpace ?? H()?.sceneLinear ?? "Linear Rec.709 (sRGB)" : _;
	}
	get workingSpaceAdopted() {
		return this._workingSpace !== null;
	}
	setWorkingSpace(e) {
		if (e !== null) {
			if (!z()) throw Error("load an OCIO config before choosing a working space");
			if (!J(e)) throw Error(`config has no colour space "${e}"`);
		}
		(this._workingSpace ?? null) !== (e ?? null) && (this._workingSpace = e, Ye(), this._publishWorkingMatrix(), this._rebakeViews(), this._emit("workingSpace", this.workingSpace));
	}
	matrixToWorking(e) {
		return z() ? mt(e, this.workingSpace, { context: this._context }) : null;
	}
	listViews() {
		return s();
	}
	get activeView() {
		return this._activeView;
	}
	setActiveView(e) {
		let t = g(e);
		if (!t) throw Error(`no view transform with id ${e}`);
		return this._isStale(t) && (t = this._rebakeView(t) ?? t), this._activeView = t.source === "ocio" ? {
			...t.ocio,
			id: t.id,
			name: t.name
		} : null, this._lastUsed.set(e, ++this._useClock), t.source === "builtin" && (this._lastBuiltin = e), this._renderer && (this._renderer.toneMapping = e), this._applyRendererOutputColorSpace(), this._updateCanvasView(), this._emit("view", t), t;
	}
	setView({ display: e, view: t, look: n = null, size: r } = {}) {
		if (!z()) throw Error("load an OCIO config first");
		let a = [...i.values()].find((i) => i.source === "ocio" && i.ocio.display === e && i.ocio.view === t && (i.ocio.look ?? null) === (n ?? null) && (!r || i.ocio.size === r));
		a || this._makeRoomForTable();
		let o = a ?? vn({
			display: e,
			view: t,
			look: n,
			context: this._context,
			source: this.workingSpace,
			...r ? { size: r } : {}
		});
		return this.setActiveView(o.id), g(o.id);
	}
	_makeRoomForTable() {
		if (o() < 12) return;
		let e = this._renderer?.toneMapping ?? this._activeView?.id ?? null, t = [...i.values()].filter((t) => t.source === "ocio" && t.id !== e).sort((e, t) => (this._lastUsed.get(e.id) ?? 0) - (this._lastUsed.get(t.id) ?? 0))[0];
		t && (bn(t.id), l(t.id), this._lastUsed.delete(t.id));
	}
	setLook(e) {
		if (!this._activeView) throw Error("no OCIO view is active");
		return this.setView({
			...this._activeView,
			look: e
		});
	}
	setContext(e) {
		let t = e && Object.keys(e).length ? { ...e } : null;
		JSON.stringify(t) !== JSON.stringify(this._context) && (this._context = t, z() && (this._context && B()?.invalidateContext(this._context), Ye(), this._rebakeViews()), this._emit("context", this._context));
	}
	get context() {
		return this._context;
	}
	_isStale(e) {
		return e.source !== "ocio" || !z() ? !1 : e.ocio.source !== this.workingSpace || JSON.stringify(e.ocio.context ?? null) !== JSON.stringify(this._context ?? null);
	}
	_rebakeView(t) {
		try {
			let e = vn({
				id: t.id,
				display: t.ocio.display,
				view: t.ocio.view,
				look: t.ocio.look,
				context: this._context,
				source: this.workingSpace,
				size: t.ocio.requestedSize ?? null,
				minEv: t.ocio.minEv,
				maxEv: t.ocio.maxEv
			}), n = t.table?.texture;
			return n && n !== e.table?.texture && n.dispose?.(), e;
		} catch (n) {
			return this._issues?.warn(e.VIEW_TRANSFORM_BAKE_FAILED, `could not rebake "${t.name}": ${n.message}`, { id: t.id }), null;
		}
	}
	_rebakeViews() {
		let e = this._renderer?.toneMapping ?? this._activeView?.id ?? null, t = e === null ? null : g(e);
		if (!t || !this._isStale(t)) return;
		let n = this._rebakeView(t);
		n && (this._activeView = {
			...n.ocio,
			id: n.id,
			name: n.name
		}), this._updateCanvasView();
	}
	attachRenderer(e) {
		this._renderer = e, g(e.toneMapping)?.source === "builtin" && (this._lastBuiltin = e.toneMapping);
		let t = f(e);
		return this._applyRendererOutputColorSpace(), this._updateCanvasView(), t;
	}
	_applyRendererOutputColorSpace() {
		if (!this._renderer) return;
		let e = g(this._renderer.toneMapping);
		this._renderer.outputColorSpace = e?.outputEncoded ? E : re, this._applyCanvasColorSpace(qn(e));
	}
	_applyCanvasColorSpace(t) {
		this._canvasColorSpace = t;
		try {
			Kn(this._renderer?.domElement, t);
		} catch (n) {
			this._issues?.warn(e.VIEW_TRANSFORM_DISPLAY_MISMATCH, `the canvas could not be set to ${t}: ${n.message}`, { colorSpace: t });
		}
	}
	setHdrOutput(e) {
		!!e !== this._hdrOutput && (this._hdrOutput = !!e, this._updateCanvasView());
	}
	get hdrOutput() {
		return this._hdrOutput;
	}
	get canvasColorSpace() {
		return this._canvasColorSpace ?? "srgb";
	}
	displayFit(e) {
		return z() ? Jt(e).fit : M(e);
	}
	get canvasTransform() {
		return this._canvasView?.table?.tsl ?? null;
	}
	_canvasOnScreen() {
		let e = this._renderer?.domElement;
		return typeof HTMLCanvasElement < "u" && e instanceof HTMLCanvasElement || typeof OffscreenCanvas < "u" && e instanceof OffscreenCanvas;
	}
	_canvasPlan() {
		let e = this._renderer ? g(this._renderer.toneMapping) : null;
		if (!e || !this._hdrOutput) return { reason: null };
		if (e.source !== "ocio") return e.id === te ? {
			key: "none",
			table: null,
			hdr: !0
		} : { reason: "no-hdr-version" };
		let t = H();
		if (N(t, e.ocio.display)) return {
			key: "own",
			table: null,
			hdr: !0
		};
		let n = qn(e), r = Zn(e.ocio, n), i = this._bakedCanvasViews.get(r);
		if (i) return {
			key: r,
			table: i,
			hdr: !0
		};
		let a = t && Me(t, e.ocio.display, e.ocio.view);
		return a ? {
			key: r,
			target: a,
			canvas: n,
			view: e,
			hdr: !0
		} : { reason: t ? "no-hdr-version" : "needs-config" };
	}
	hdrVersionOf(t, n = t?.source) {
		if (!t?.display) return { reason: "no-hdr-version" };
		let r = {
			source: "ocio",
			ocio: {
				...t,
				source: n
			}
		}, i = qn(r), a = Zn(r.ocio, i), o = this._heldCanvasView(a);
		if (o) return { table: o };
		let s = H();
		if (!s) return { reason: "needs-config" };
		if (t.configId !== s.id || !s.views[t.display]?.some((e) => e.name === t.view)) return { reason: "other-config" };
		let c = Me(s, t.display, t.view);
		if (!c) return { reason: "no-hdr-version" };
		try {
			let e = this._buildCanvasView(r, c, i);
			return this._rememberCanvasView(a, e), { table: e };
		} catch (n) {
			return this._issues?.warn(e.VIEW_TRANSFORM_BAKE_FAILED, `could not bake how the screen showed "${t.view}": ${n.message}`, { ...c }), { reason: "bake-failed" };
		}
	}
	_heldCanvasView(e) {
		return (this._canvasView?.key === e ? this._canvasView.table : null) ?? this._bakedCanvasViews.get(e) ?? this._recentCanvasViews.get(e) ?? null;
	}
	_buildCanvasView(e, t, n) {
		let { look: r, context: i, source: a, requestedSize: o, display: s, view: c } = e.ocio;
		return hn({
			...t,
			look: r,
			context: i,
			source: a,
			size: o ?? null,
			canvas: n,
			for: {
				display: s,
				view: c
			}
		});
	}
	_updateCanvasView() {
		let t = this._canvasPlan(), n = t.table ?? (t.key ? this._heldCanvasView(t.key) : null);
		if (t.target && !n) try {
			n = this._buildCanvasView(t.view, t.target, t.canvas);
		} catch (n) {
			this._issues?.warn(e.VIEW_TRANSFORM_BAKE_FAILED, `could not bake how the screen shows "${t.view.name}": ${n.message}`, { ...t.target }), this._setCanvasView(null, "bake-failed");
			return;
		}
		t.target && this._rememberCanvasView(t.key, n), this._setCanvasView(t.key ? {
			key: t.key,
			table: n,
			hdr: t.hdr
		} : null, t.reason ?? null);
	}
	_rememberCanvasView(e, t) {
		let n = this._recentCanvasViews;
		for (n.delete(e), n.set(e, t); n.size > Jn;) {
			let [e, r] = n.entries().next().value;
			n.delete(e), r !== this._canvasView?.table && r !== t && r.dispose();
		}
	}
	_setCanvasView(e, t) {
		let n = this._canvasView, r = /* @__PURE__ */ new Set([...this._bakedCanvasViews.values(), ...this._recentCanvasViews.values()]);
		n?.table && n.table !== e?.table && !r.has(n.table) && n.table.dispose();
		let i = !!e?.hdr && this._canvasOnScreen(), a = t ?? (e?.hdr && !i ? "no-screen" : null), o = (n?.table ?? null) !== (e?.table ?? null) || !!n?.hdr != !!e?.hdr || this._canvasReason !== a;
		this._canvasView = e, this._canvasReason = a;
		let s = this._renderer?.backend, c = i ? T : void 0;
		s?.parameters && s.parameters.outputType !== c && (s.parameters.outputType = c, s.updateSize?.()), o && this._emit("canvas", this.canvasTransform);
	}
	resolveInput(e, t) {
		return Bn(e, t);
	}
	textureSpace(e, t) {
		return Wn(e, t);
	}
	resolveTexture(e, t) {
		return Un(e, t);
	}
	describeTextureSpace(e) {
		let t = e?.userData ?? {}, n = t.ocioColorSpace ?? t.__rayzeeColorSpaceChoice ?? null, r = null, i = t.__rayzeeOriginalColorSpace ?? e?.colorSpace;
		return z() && (r = Un({
			...e,
			name: e?.name,
			image: e?.image,
			colorSpace: i,
			userData: {}
		})), r ||= {
			colorSpace: i === re ? "sRGB" : "Linear",
			via: "three"
		}, {
			choice: n,
			auto: r
		};
	}
	get inputKey() {
		return z() ? `${H()?.id}|${this.workingSpace}|${Mn()}|${JSON.stringify(this._context)}` : "-";
	}
	overrideInput(e, t) {
		Pn(e, t);
	}
	fileRules() {
		return Rn();
	}
	toWorkingPixels(e, t) {
		return !z() || !t ? e : q(e, t, this.workingSpace, { context: this._context });
	}
	get nativeLinearSpace() {
		return j(V());
	}
	_publishWorkingMatrix() {
		let e = a();
		(e === null || e === this) && b(z() ? this.primariesMatrixToWorking() : null, this.workingSpace);
	}
	primariesMatrixToWorking() {
		if (!z() || !this.workingSpaceAdopted) return null;
		let e = this.nativeLinearSpace;
		if (!e || e === this.workingSpace) return null;
		let t = mt(e, this.workingSpace, { context: this._context });
		return t ? [
			1,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			1
		].every((e, n) => Math.abs(t[n] - e) < 1e-6) ? null : t : null;
	}
	convertLinearTriple(e) {
		return S(e);
	}
	convertLinearTriples(e, t, n) {
		return x(e, t, n);
	}
	convertTexturePixels(t, { space: n = null } = {}) {
		if (!z()) return !1;
		let r = t?.image?.data;
		if (!r) return !1;
		let i = this.nativeLinearSpace, a = t.userData?.__rayzeeColorSpace, o = a === Xn ? i : a ?? n ?? i, s = this.workingSpaceAdopted ? this.workingSpace : i;
		if (!o || !s || o === s) return !1;
		let c = !1;
		if (r instanceof Float32Array) q(r, o, s, { context: this._context }), c = !0;
		else if (r instanceof Uint16Array) {
			let e = xt(r);
			q(e, o, s, { context: this._context }), r.set(bt(e)), c = !0;
		} else if (r instanceof Uint8Array || r instanceof Uint8ClampedArray) ct(r, o, s, {
			context: this._context,
			inputEncoding: "srgb",
			outputEncoding: "srgb"
		}), c = !0;
		else return this._issues?.warn(e.VIEW_TRANSFORM_BAKE_FAILED, `texture data is ${r.constructor?.name ?? typeof r}, which cannot be colour-converted`, {
			from: o,
			to: s
		}), !1;
		return t.userData = t.userData ?? {}, t.userData.__rayzeeColorSpace = s === i ? Xn : s, t.needsUpdate = !0, c;
	}
	convertTextureBytes(e, { space: t = null, encoding: n = "srgb" } = {}) {
		if (!z()) return !1;
		if (t) return t !== this.workingSpace && (ct(e, t, this.workingSpace, {
			context: this._context,
			inputEncoding: "raw",
			outputEncoding: n
		}), !0);
		let r = this.primariesMatrixToWorking();
		return r ? (pt(e, r, n), !0) : !1;
	}
	toWorkingColor(e, t) {
		return !z() || !t ? [
			e[0],
			e[1],
			e[2]
		] : tt(e, t, this.workingSpace, { context: this._context });
	}
	convert(e, t, n) {
		return tt(e, t, n, { context: this._context });
	}
	get exportSpace() {
		return this._exportSpace;
	}
	setExportSpace(e) {
		if (e != null) {
			if (!z()) throw Error("load an OCIO config before choosing an export space");
			if (!J(e)) throw Error(`config has no colour space "${e}"`);
		}
		this._exportSpace = e ?? null, this._emit("export", this._exportSpace);
	}
	exportPixels(e, t = void 0) {
		let n = t === void 0 ? this._exportSpace : t;
		return !n || !z() ? {
			rgba: e,
			colorSpace: this.workingSpace
		} : (q(e, this.workingSpace, n, { context: this._context }), {
			rgba: e,
			colorSpace: n
		});
	}
	chromaticities(e = this.workingSpace) {
		let t = z() ? H()?.roles?.cie_xyz_d65_interchange : null;
		if (!t || !J(t) || !J(e)) return e === "Linear Rec.709 (sRGB)" ? Yn : null;
		let n = new Float32Array([
			1,
			0,
			0,
			1,
			0,
			1,
			0,
			1,
			0,
			0,
			1,
			1,
			1,
			1,
			1,
			1
		]);
		q(n, e, t, { context: this._context });
		let r = [];
		for (let e = 0; e < 16; e += 4) {
			let t = n[e] + n[e + 1] + n[e + 2];
			if (!(t > 0)) return null;
			r.push(n[e] / t, n[e + 1] / t);
		}
		return r;
	}
	status() {
		let e = H(), t = this._renderer ? g(this._renderer.toneMapping) : null, n = !!this._canvasView?.hdr && this._canvasOnScreen();
		return {
			config: e,
			workingSpace: this.workingSpace,
			workingSpaceAdopted: this.workingSpaceAdopted,
			activeTransform: t ? {
				id: t.id,
				name: t.name,
				source: t.source
			} : null,
			activeView: this._activeView,
			context: this._context,
			exportSpace: this._exportSpace,
			views: s(),
			registryVersion: d(),
			bakeError: t?.error ?? null,
			canvasColorSpace: this.canvasColorSpace,
			hdr: {
				on: this._hdrOutput,
				showing: n,
				view: n ? this._canvasView.table?.name ?? t?.name ?? null : null,
				reason: this._canvasReason
			}
		};
	}
	dispose() {
		this._offRegistry?.(), this._listeners.clear(), this._releaseViews();
		for (let e of /* @__PURE__ */ new Set([
			this._canvasView?.table,
			...this._bakedCanvasViews.values(),
			...this._recentCanvasViews.values()
		])) e?.dispose();
		this._canvasView = null, this._bakedCanvasViews.clear(), this._recentCanvasViews.clear(), Bt(null), this._renderer = null, this._issues = null, a() === this && (b(null), v(null));
	}
	static resetAll() {
		v(null), b(null), xn(), on(), r(), et(), Fn(), Ge();
	}
};
function $n() {
	return z();
}
export { rt as A, tt as C, J as D, mt as E, je as F, De as I, j as M, Me as N, ht as O, N as P, pt as S, q as T, hn as _, Fn as a, kt as b, In as c, Wn as d, It as f, vn as g, yn as h, $n as i, M as j, it as k, Bn as l, Pt as m, Gn as n, Vn as o, Ft as p, Kn as r, Rn as s, Qn as t, Pn as u, dn as v, ct as w, Nt as x, yt as y };
