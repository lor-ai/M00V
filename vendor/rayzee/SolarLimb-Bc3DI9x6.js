import { u as e } from "./BufferLayout-BuAcRLUv.js";
import { StorageInstancedBufferAttribute as t, WebGPUBackend as n } from "three/webgpu";
import { Fn as r, If as i, abs as a, bool as o, clamp as s, context as c, dot as l, float as u, floatBitsToUint as d, int as f, mat3 as p, max as m, select as h, sqrt as g, struct as _, uint as v, uvec2 as y, uvec4 as b, vec2 as x, vec3 as S, vec4 as C, wgslFn as w } from "three/tsl";
// src/shaders/ThreePatches.js
var ee = n.prototype.createNodeBuilder;
n.prototype.createNodeBuilder = function(e, t) {
	let n = ee.call(this, e, t);
	return Object.defineProperty(n, "allowGlobalVariables", {
		get() {
			return this.material !== null;
		},
		set() {},
		configurable: !0
	}), n;
};
function T(e, n, r = Float32Array) {
	let i = new t(new r(0), n);
	return i.count = e, i.gpuByteLength = e * n * r.BYTES_PER_ELEMENT, i.isGPUOnly = !0, i;
}
var te = n.prototype.createStorageAttribute;
n.prototype.createStorageAttribute = function(e) {
	let t = this.getBufferAttribute(e);
	if (!t.isGPUOnly) return te.call(this, e);
	let n = this.get(t);
	n.buffer === void 0 && (n.buffer = this.device.createBuffer({
		label: t.name,
		size: t.gpuByteLength,
		usage: GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST
	}));
};
var ne = class {
	constructor(e, t, n, r = Float32Array, i = 4) {
		this.LaneType = r, this.itemSize = i, this.lanesPerPart = Math.max(1, Math.floor(n / (t * r.BYTES_PER_ELEMENT))) * t, this.totalLanes = e, this.attrs = [];
		for (let n = 0; n < e || this.attrs.length === 0; n += this.lanesPerPart) {
			let a = Math.max(t, Math.min(this.lanesPerPart, e - n));
			this.attrs.push(T(a / i, i, r));
		}
	}
	get elementsPerPart() {
		return this.lanesPerPart / this.itemSize;
	}
	create(e) {
		for (let t of this.attrs) e.createStorageAttribute(t);
	}
	write(e, t, n, r, i) {
		let a = this.LaneType.BYTES_PER_ELEMENT;
		for (; i > 0;) {
			let o = Math.floor(t / this.lanesPerPart), s = t - o * this.lanesPerPart, c = Math.min(i, this.lanesPerPart - s), l = this.attrs[o];
			e.createStorageAttribute(l), e.device.queue.writeBuffer(e.get(l).buffer, s * a, n, r, c), t += c, r += c, i -= c;
		}
	}
	writeRecords(e, t, n, r) {
		let i = t.recordsPerChunk * t.lanesPerRecord;
		for (let a = n, o = n + r; a < o;) {
			let n = Math.floor(a / i), r = t.chunks[n];
			if (!r) throw Error(`chunk ${n} is on disk and was never uploaded`);
			let s = a - n * i, c = Math.min(r.length - s, o - a);
			this.write(e, a, r, s, c), a += c;
		}
	}
}, re = n.prototype.updateAttribute;
n.prototype.updateAttribute = function(e) {
	if (!this.getBufferAttribute(e).isGPUOnly) return re.call(this, e);
};
var ie = 4096, ae = /^[ \t]*var (nodeVar\d+) : ([^;=\n]+);[ \t]*\n/gm, oe = /(?<![\w.])(&\s*)?(nodeVar\d+)\b/g, se = /^\s*(?:[-+*/%&|^]|<<|>>)?=(?!=)|^\s*(?:\+\+|--)/;
function ce(e) {
	let t = "", n = 0;
	for (let r of e.matchAll(/\bfn\s+\w+\s*\(/g)) {
		let i = e.indexOf("{", r.index);
		if (i < n) continue;
		let a = 0, o = i;
		for (; o < e.length; o++) {
			let t = e.charCodeAt(o);
			if (t === 123) a++;
			else if (t === 125 && --a === 0) break;
		}
		t += e.slice(n, i) + E(e.slice(i, o + 1)), n = o + 1;
	}
	return t + e.slice(n);
}
function E(e) {
	let t = [], n = [];
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		if (i === 123) {
			let i = n.at(-1) ?? null, a = Math.max(e.lastIndexOf("\n", r) + 1, i ? i.open + 1 : 0), o = /^\s*(?:for|loop|while)\b/.test(e.slice(a, r)), s = {
				open: r,
				close: e.length,
				from: o ? a : r,
				loop: o,
				parent: i
			};
			t.push(s), n.push(s);
		} else i === 125 && (n.pop().close = r);
	}
	let r = /* @__PURE__ */ new Map(), i = t[1]?.open ?? e.length;
	for (let t of e.matchAll(ae)) t.index < i && r.set(t[1], {
		name: t[1],
		type: t[2].trim(),
		start: t.index,
		end: t.index + t[0].length,
		uses: []
	});
	if (r.size === 0) return e;
	let a = t[0], o = 0, s = [];
	for (let n of e.matchAll(oe)) {
		let i = r.get(n[2]);
		if (!i || n.index >= i.start && n.index < i.end) continue;
		for (; o < t.length && t[o].from <= n.index;) {
			for (; s.length && s.at(-1).close < t[o].from;) s.pop();
			s.push(t[o++]);
		}
		for (; s.length > 1 && s.at(-1).close < n.index;) s.pop();
		let a = n.index + n[0].length - n[2].length, c = n.index + n[0].length, l = /^\s*$/.test(e.slice(e.lastIndexOf("\n", n.index) + 1, n.index)), u = !n[1] && l && /^\s*=(?!=)/.test(e.slice(c, c + 3));
		c = D(e, c);
		let d = n[1] ? "address" : u ? "def" : se.test(e.slice(c, c + 4)) ? "write" : "read";
		i.uses.push({
			at: a,
			kind: d,
			block: s.at(-1),
			statementEnd: u ? e.indexOf(";", c) : a
		});
	}
	let c = [], l = (e, t) => {
		for (let n of e.uses) c.push({
			at: n.at,
			length: e.name.length,
			text: t
		});
	};
	for (let e of r.values()) for (let t of e.uses) t.kind === "def" && e.uses.some((e) => e !== t && e.at > t.at && e.at < t.statementEnd) && (t.kind = "write");
	let u = (e) => {
		let t = e.uses[0];
		return t.kind === "def" && e.uses.every((e) => e === t || e.at > t.statementEnd && e.at < t.block.close);
	}, d = [];
	for (let e of r.values()) {
		if (e.uses.length === 0) {
			c.push({
				at: e.start,
				length: e.end - e.start,
				text: ""
			});
			continue;
		}
		if (e.uses.some((e) => e.kind === "address")) continue;
		if (u(e) && e.uses.filter((e) => e.kind !== "read").length === 1) {
			c.push({
				at: e.start,
				length: e.end - e.start,
				text: ""
			}, {
				at: e.uses[0].at,
				length: e.name.length,
				text: `let ${e.name} : ${e.type}`
			});
			continue;
		}
		let t, n = null;
		if (u(e)) t = e.uses[0].at;
		else {
			for (n = e.uses[0].block; n && !e.uses.every((e) => e.at > n.open && e.at < n.close);) n = n.parent;
			let r = !1;
			for (let e = n; e; e = e.parent) r ||= e.loop;
			if (!n || r) continue;
			t = n.open, n === a && (n = null);
		}
		let r = e.uses.at(-1).at;
		for (let n of e.uses) for (let e = n.block; e; e = e.parent) e.loop && !(t > e.from && t < e.close) && (r = Math.max(r, e.close));
		d.push({
			v: e,
			lo: t,
			hi: r,
			scope: n
		});
	}
	d.sort((e, t) => e.lo - t.lo);
	let f = /* @__PURE__ */ new Map();
	for (let e of d) {
		let t = f.get(e.v.type) ?? [];
		f.set(e.v.type, t);
		let n = t.find((t) => t.hi < e.lo);
		n ? (n.hi = e.hi, c.push({
			at: e.v.start,
			length: e.v.end - e.v.start,
			text: ""
		}), l(e.v, n.name), e.scope && c.push({
			at: e.scope.open + 1,
			length: 0,
			text: `\n${n.name} = ${e.v.type}();`
		})) : t.push({
			name: e.v.name,
			hi: e.hi
		});
	}
	c.sort((e, t) => e.at - t.at || e.length - t.length);
	let p = "", m = 0;
	for (let t of c) p += e.slice(m, t.at) + t.text, m = t.at + t.length;
	return p + e.slice(m);
}
function D(e, t) {
	for (;;) {
		for (; e.charCodeAt(t) === 32 || e.charCodeAt(t) === 9;) t++;
		if (e[t] === "." && /[A-Za-z_]/.test(e[t + 1])) for (t++; /\w/.test(e[t]);) t++;
		else if (e[t] === "[") {
			let n = 0;
			for (; t < e.length; t++) if (e[t] === "[") n++;
			else if (e[t] === "]" && --n === 0) break;
			t++;
		} else return t;
	}
}
var O = n.prototype.createProgram;
n.prototype.createProgram = function(e) {
	if (e.stage !== "compute") return O.call(this, e);
	let t = e.code;
	e.code = ce(t);
	try {
		O.call(this, e);
	} finally {
		e.code = t;
	}
};
function k(e) {
	if (!this.trackTimestamp || this.isDisposed || this.currentQueryIndex + 2 > this.maxQueries) return null;
	let t = this.currentQueryIndex;
	return this.currentQueryIndex += 2, this.queryOffsets.set(e, t), t;
}
var A = n.prototype.initTimestampQuery;
n.prototype.initTimestampQuery = function(e, t, n) {
	let r = this.trackTimestamp && !this.timestampQueryPool[e];
	if (A.call(this, e, t, n), r) {
		let r = this.timestampQueryPool[e];
		if (r && r.maxQueries < ie && n.timestampWrites) {
			let i = r.constructor, a = new i(this.device, e, ie);
			a.allocateQueriesForContext = k, a.allocateQueriesForContext(t), this.timestampQueryPool[e] = a, n.timestampWrites.querySet = a.querySet, r.dispose();
		}
	}
	let i = n.timestampWrites;
	i && i.beginningOfPassWriteIndex == null && (n.timestampWrites = void 0);
};
// src/shaders/SceneResources.js
var j = "rayzeeScene", M = (e, t) => c(e, { [j]: t });
function N(e) {
	let t = e.context[j];
	if (!t) throw Error("this kernel samples scene resources: build its root with withSceneResources()");
	return t;
}
var P = "rayzeeSamplerSeed", F = (e, t) => t ? c(e, { [P]: t >>> 0 }) : e, I = (e) => e.context[P] ?? 0, L = Object.freeze([
	"clearcoat",
	"sheen",
	"iridescence",
	"anisotropy",
	"subsurface",
	"dispersion",
	"diffuseTransmission",
	"diffuseRoughness"
]), R = Object.freeze(Object.fromEntries(L.map((e) => [e, !0])));
function le(e) {
	return e.context[j]?.materialLayers ?? R;
}
function ue(e) {
	return e.context[j]?.lightRadius ?? !0;
}
function de(e) {
	return e.context[j]?.glass ?? !0;
}
function fe(e) {
	return e.context[j]?.seeThrough ?? 2;
}
function pe(e) {
	return e.context[j]?.transmissionMaps ?? !0;
}
function z(e) {
	return e.context[j]?.clearcoatNormals ?? !0;
}
function me(e) {
	return e.context[j]?.emissionMaps ?? !1;
}
function he(e) {
	return e.context[j]?.bumpMaps ?? !0;
}
function ge(e) {
	return e.context[j]?.regularize ?? !1;
}
function _e(e) {
	return e.context[j]?.relativeIOR ?? !0;
}
// src/shaders/Struct.js
function B(e, t) {
	return new Proxy(e, { get(e, n, r) {
		if (typeof n == "string" && t.has(n)) return e.get(n);
		let i = Reflect.get(e, n, r);
		return n === "toVar" && typeof i == "function" ? (...n) => B(i.apply(e, n), t) : i;
	} });
}
function V(e, t = null) {
	let n = _(e, t), r = new Set(Object.keys(e)), i = (...e) => B(n(...e), r);
	return i.layout = n.layout, i.isStruct = !0, i.wrap = (e) => B(e, r), i;
}
var ve = V({
	origin: "vec3",
	direction: "vec3"
}), H = V({
	color: "vec4",
	emissive: "vec3",
	emissiveIntensity: "float",
	roughness: "float",
	metalness: "float",
	ior: "float",
	transmission: "float",
	thickness: "float",
	clearcoat: "float",
	clearcoatRoughness: "float",
	clearcoatNormalMapIndex: "int",
	clearcoatNormalScale: "float",
	clearcoatNormal: "vec3",
	opacity: "float",
	transparent: "bool",
	attenuationColor: "vec3",
	attenuationDistance: "float",
	dispersion: "float",
	sheen: "float",
	sheenRoughness: "float",
	sheenColor: "vec3",
	specularIntensity: "float",
	specularColor: "vec3",
	alphaTest: "float",
	alphaMode: "int",
	side: "int",
	depthWrite: "int",
	albedoMapIndex: "int",
	emissiveMapIndex: "int",
	normalMapIndex: "int",
	bumpMapIndex: "int",
	bumpScale: "float",
	bumpDistance: "float",
	bumpMapSize: "vec2",
	relativeIOR: "float",
	displacementScale: "float",
	displacementBias: "float",
	metalnessMapIndex: "int",
	roughnessMapIndex: "int",
	displacementMapIndex: "int",
	normalScale: "vec2",
	albedoTransform: "mat3",
	emissiveTransform: "mat3",
	normalTransform: "mat3",
	bumpTransform: "mat3",
	metalnessTransform: "mat3",
	roughnessTransform: "mat3",
	displacementTransform: "mat3",
	iridescence: "float",
	iridescenceIOR: "float",
	iridescenceThicknessRange: "vec2",
	subsurface: "float",
	subsurfaceColor: "vec3",
	subsurfaceRadius: "vec3",
	subsurfaceRadiusScale: "float",
	subsurfaceAnisotropy: "float",
	anisotropy: "float",
	anisotropyRotation: "float",
	anisotropyMapIndex: "int",
	transmissionMapIndex: "int",
	clearcoatMapIndex: "int",
	clearcoatRoughnessMapIndex: "int",
	sheenColorMapIndex: "int",
	sheenRoughnessMapIndex: "int",
	iridescenceMapIndex: "int",
	iridescenceThicknessMapIndex: "int",
	specularIntensityMapIndex: "int",
	specularColorMapIndex: "int",
	diffuseTransmission: "float",
	diffuseTransmissionColor: "vec3",
	diffuseTransmissionMapIndex: "int",
	diffuseTransmissionColorMapIndex: "int",
	diffuseRoughness: "float",
	diffuseRoughnessMapIndex: "int"
}), ye = V({
	transmission: "float",
	clearcoat: "float",
	clearcoatRoughness: "float",
	sheenColor: "vec3",
	sheenRoughness: "float",
	iridescence: "float",
	iridescenceThickness: "float",
	specularIntensity: "float",
	specularColor: "vec3",
	diffuseTransmission: "float",
	diffuseTransmissionColor: "vec3",
	diffuseRoughness: "float"
}), be = V({
	color: "vec4",
	ior: "float",
	transmission: "float",
	attenuationColor: "vec3",
	attenuationDistance: "float",
	albedoMapIndex: "int",
	opacity: "float",
	transparent: "bool",
	alphaTest: "float",
	alphaMode: "int",
	albedoTransform: "mat3"
}), xe = V({
	shadowed: "vec3",
	unoccluded: "vec3"
});
V({
	position: "vec3",
	radius: "float",
	material: H
});
var Se = V({
	didHit: "bool",
	dst: "float",
	hitPoint: "vec3",
	normal: "vec3",
	uv: "vec2",
	materialIndex: "int",
	meshIndex: "int",
	instanceLeaf: "int",
	triangleIndex: "int",
	boxTests: "int",
	triTests: "int"
});
V({
	posA: "vec3",
	posB: "vec3",
	posC: "vec3",
	uvA: "vec2",
	uvB: "vec2",
	uvC: "vec2",
	normalA: "vec3",
	normalB: "vec3",
	normalC: "vec3",
	material: H,
	materialIndex: "int",
	meshIndex: "int"
}), V({
	color: "vec4",
	samples: "int"
});
var Ce = V({
	direction: "vec3",
	value: "vec3",
	pdf: "float",
	isTransmission: "bool",
	colorWeight: "vec3",
	isDiffuseTransmission: "bool",
	isSmooth: "bool"
}), we = V({
	specular: "float",
	diffuse: "float",
	sheen: "float",
	clearcoat: "float",
	transmission: "float",
	iridescence: "float",
	diffuseTransmission: "float"
}), U = V({
	Ta: "vec3",
	Ba: "vec3"
}), Te = V({
	NoL: "float",
	NoV: "float",
	NoH: "float",
	VoH: "float",
	LoH: "float",
	ToH: "float",
	BoH: "float",
	ToV: "float",
	BoV: "float",
	ToL: "float",
	BoL: "float",
	coatNoL: "float",
	coatNoV: "float",
	coatNoH: "float"
}), Ee = V({
	compensation: "vec3",
	E_total: "vec3"
}), De = V({
	f0: "vec3",
	f90: "float",
	eta: "float",
	F0m: "vec3",
	F0: "vec3"
}), Oe = V({
	albedo: "vec4",
	emissive: "vec3",
	metalness: "float",
	roughness: "float",
	normal: "vec3",
	hasTextures: "bool"
}), ke = V({
	isMetallic: "bool",
	isRough: "bool",
	isSmooth: "bool",
	isTransmissive: "bool",
	hasClearcoat: "bool",
	isEmissive: "bool",
	complexityScore: "float"
}), Ae = V({
	albedoUV: "vec2",
	normalUV: "vec2",
	metalnessUV: "vec2",
	emissiveUV: "vec2",
	bumpUV: "vec2",
	roughnessUV: "vec2",
	normalBumpSameUV: "bool",
	metalRoughSameUV: "bool",
	albedoEmissiveSameUV: "bool",
	allSameUV: "bool"
}), je = V({
	invRoughness: "float",
	metalFactor: "float",
	iorFactor: "float",
	maxSheenColor: "float"
}), Me = /*@__PURE__*/ w("\n	fn offsetRayOrigin( p: vec3f, n: vec3f ) -> vec3f {\n		let step = select( vec3<i32>( 32 ), vec3<i32>( -32 ), ( p < vec3f( 0.0 ) ) != ( n < vec3f( 0.0 ) ) );\n		let far = bitcast<vec3f>( bitcast<vec3<i32>>( p ) + step );\n		return select( far, p + n * 1e-5, abs( p ) < vec3f( 1.0 ) );\n	}\n"), Ne = /* @__PURE__ */ new WeakMap();
function Pe(e, t, n) {
	let i = Object.keys(t).filter((e) => e !== "return").map((e) => ({
		name: e,
		type: t[e]
	})), a = /* @__PURE__ */ new WeakMap();
	return r((o, s) => {
		let c = [...o], l = c.slice(i.length), u = a.get(s);
		u || a.set(s, u = []);
		let d = u.find((e) => e.extras.length === l.length && e.extras.every((e, t) => e === l[t]));
		if (!d) {
			let a = r((e, t) => n([...e, ...l], t), t.return), o = Ne.get(s) ?? 0;
			Ne.set(s, o + 1), a.setLayout({
				name: `${e}${o}`,
				type: t.return,
				inputs: i
			}), u.push(d = {
				extras: l,
				fn: a
			});
		}
		return d.fn(...c.slice(0, i.length));
	});
}
var Fe = (e, t, n) => a(l(e.sub(t), n)).greaterThan(m(m(a(e.x), a(e.y)), m(a(e.z), u(1))).mul(1e-5)), Ie = .9999, W = 3.14159, Le = 1 / W, Re = 2 * W, G = 1e-6, ze = .05, Be = .089, K = .001, Ve = (e) => {
	let t = e.mul(e);
	return h(t.lessThan(.3), g(s(t.mul(2), .1, .3)), e);
}, He = S(.2126, .7152, .0722), Ue = 65504, q = (e, t = 1e7) => h(e.equal(e), e, u(0)).clamp(0, t), We = (e, t = 1e7) => S(q(e.x, t), q(e.y, t), q(e.z, t)), J = e.SLOTS_PER_MATERIAL, Ge = e.SLOT, Y = Ge, Ke = p(3.2404542, -.969266, .0556434, -1.5371385, 1.8760108, -.2040259, -.4985314, .041556, 1.0572252);
w("\n	fn sRGBToLinear( srgbColor: vec3f ) -> vec3f {\n\n		return pow( srgbColor, vec3f( 2.2 ) );\n\n	}\n");
var qe = w("\n	fn square( x: f32 ) -> f32 {\n\n		return x * x;\n\n	}\n"), Je = w("\n	fn luminance( color: vec3f ) -> f32 {\n\n		return dot( color, vec3f( 0.2126, 0.7152, 0.0722 ) );\n\n	}\n"), Ye = w(`
	fn powerHeuristic( pdf1: f32, pdf2: f32 ) -> f32 {

		let p1 = pdf1 * pdf1;
		let p2 = pdf2 * pdf2;
		return p1 / max( p1 + p2, ${K} );

	}
`), Xe = w(`
	fn balanceHeuristic( pdf1: f32, pdf2: f32 ) -> f32 {

		return pdf1 / max( pdf1 + pdf2, ${K} );

	}
`), Ze = w("\n	fn constructTBN( N: vec3f ) -> mat3x3f {\n\n		var majorAxis: vec3f;\n		if ( abs( N.x ) < 0.999 ) {\n			majorAxis = vec3f( 1.0, 0.0, 0.0 );\n		} else {\n			majorAxis = vec3f( 0.0, 1.0, 0.0 );\n		}\n		let T = normalize( cross( N, majorAxis ) );\n		let B = normalize( cross( N, T ) );\n		return mat3x3f( T, B, N );\n\n	}\n"), Qe = (e, t, n) => {
	if (!z(n)) return e;
	let r = t.clearcoatNormal;
	return h(l(r, r).equal(0), e, h(l(e, r).lessThan(0), r.negate(), r));
}, $e = r(([e, t]) => {
	let n = e.x.abs().lessThan(.999).select(S(1, 0, 0), S(0, 1, 0)), r = e.cross(n).normalize(), i = e.cross(r).normalize(), a = t.cos(), o = t.sin();
	return U({
		Ta: r.mul(a).add(i.mul(o)),
		Ba: i.mul(a).sub(r.mul(o))
	});
}), et = r(([e, t, n, r], a) => {
	let o = t.add(n).toVar(), s = l(o, o).toVar();
	o.assign(s.greaterThan(G).select(o.div(s.sqrt()), S(0, 0, 1)));
	let c = u(0).toVar(), d = u(0).toVar(), f = u(0).toVar(), p = u(0).toVar(), h = u(0).toVar(), g = u(0).toVar();
	i(r.anisotropy.greaterThan(0), () => {
		let i = U.wrap($e(e, r.anisotropyRotation));
		c.assign(l(i.Ta, o)), d.assign(l(i.Ba, o)), f.assign(l(i.Ta, t)), p.assign(l(i.Ba, t)), h.assign(l(i.Ta, n)), g.assign(l(i.Ba, n));
	});
	let _ = m(l(e, n), .001), v = m(l(e, t), .001), y = m(l(e, o), .001), b = {
		coatNoL: _,
		coatNoV: v,
		coatNoH: y
	};
	if (z(a)) {
		let i = Qe(e, r, a).toVar();
		b = {
			coatNoL: m(l(i, n), .001),
			coatNoV: m(l(i, t), .001),
			coatNoH: m(l(i, o), .001)
		};
	}
	return Te({
		NoL: _,
		NoV: v,
		NoH: y,
		VoH: m(l(t, o), .001),
		LoH: m(l(n, o), .001),
		ToH: c,
		BoH: d,
		ToV: f,
		BoV: p,
		ToL: h,
		BoL: g,
		...b
	});
}), tt = w("\n	fn calculateFireflyThreshold( baseThreshold: f32, bounceIndex: i32, frame: i32 ) -> f32 {\n\n		let depthFactor = 1.0 / ( 1.0 + f32( bounceIndex ) * 0.1 );\n		let relaxation = sqrt( f32( frame + 1 ) );\n		return baseThreshold * depthFactor * relaxation;\n\n	}\n"), nt = w("\n	fn applySoftSuppression( value: f32, threshold: f32, dampingFactor: f32 ) -> f32 {\n\n		if ( value <= threshold ) {\n			return value;\n		}\n		let excess = value - threshold;\n		let suppressionFactor = threshold / ( threshold + excess * dampingFactor );\n		return value * suppressionFactor;\n\n	}\n"), rt = w(`
	fn applySoftSuppressionRGB( color: vec3f, threshold: f32, dampingFactor: f32 ) -> vec3f {

		let lum = dot( color, vec3f( 0.2126, 0.7152, 0.0722 ) );
		if ( lum <= threshold ) {
			return color;
		}
		let suppressedLum = applySoftSuppression( lum, threshold, dampingFactor );
		if ( lum > ${G} ) {
			return color * ( suppressedLum / lum );
		}
		return color;

	}
`, [nt]), it = r(([e, t, n, r, a, o]) => {
	let c = e.greaterThan(.7).toVar(), l = t.greaterThan(.8), d = t.lessThan(.3).toVar(), f = n.greaterThan(.5).toVar(), p = r.greaterThan(.5).toVar(), m = o.greaterThan(0), h = a.x.add(a.y).add(a.z).greaterThan(0).toVar(), g = u(.15).mul(u(c)).add(u(.25).mul(u(d))).add(u(.45).mul(u(f))).add(u(.35).mul(u(p))).add(u(.3).mul(u(h))).add(u(.4).mul(u(m))), _ = u(0).toVar();
	return i(c.and(d), () => {
		_.addAssign(.15);
	}), i(f.and(p), () => {
		_.addAssign(.2);
	}), i(h.and(f.or(c)), () => {
		_.addAssign(.1);
	}), ke({
		isMetallic: c,
		isRough: l,
		isSmooth: d,
		isTransmissive: f,
		hasClearcoat: p,
		isEmissive: h,
		complexityScore: s(g.add(_), 0, 1)
	});
});
function at(e, t, n) {
	return e.length === 1 ? e[0] : {
		isSplitStorage: !0,
		parts: e,
		perPart: t,
		type: n,
		value: e[0].value
	};
}
function ot(e, t, n) {
	let { parts: r, perPart: a } = e, o = f(t).toVar(), s = n.map(() => ({
		uvec4: b,
		uvec2: y
	}[e.type] ?? C)(0).toVar()), c = (e) => () => {
		let t = e === 0 ? o : o.sub(f(a * e));
		n.forEach((n, i) => s[i].assign(r[e].element(n === 0 ? t : t.add(f(n)))));
	}, l = i(o.lessThan(f(a)), c(0));
	for (let e = 1; e < r.length - 1; e++) l = l.ElseIf(o.lessThan(f(a * (e + 1))), c(e));
	return l.Else(c(r.length - 1)), s;
}
function X(e, t) {
	return e.isSplitStorage ? ot(e, t, [0])[0] : e.element(t);
}
var Z = (e) => e?.isNode ? e : f(e), Q = (e, t, n, r) => X(e, Z(r).mul(Z(t)).add(Z(n))), st = (e, t, n) => {
	if (n < 3 && e.clustered) return lt(e, t)[n];
	if (n < 3) return Q(e.geo, t, f(n), f(3));
	if (!e.withoutUV) return Q(e.shade, t, f(n - 3), f(2));
	if (n === 3) return b(0);
	let r = X(e.shade, Z(t));
	return b(0, 0, r.x, r.y);
}, ct = (e, t) => h(t.equal(v(0)), e.x, h(t.equal(v(1)), e.y, h(t.equal(v(2)), e.z, e.w))), lt = (e, t, n = null) => {
	if (!e.clustered) return [
		0,
		1,
		2
	].map((n) => st(e, t, n));
	let r = e.clustered, a = () => {
		let e = v(Z(t)).toVar(), n = X(r, f(e.shiftRight(v(1)))).toVar(), i = e.bitAnd(v(1)).equal(v(1));
		return [f(h(i, n.z, n.x)), h(i, n.w, n.y)];
	}, o, s;
	if (n) {
		let t = v(n.slot).toVar(), r = n.words;
		o = ct(r.length === 1 ? r[0] : r.length === 2 ? h(t.lessThan(v(4)), r[0], r[1]) : h(t.lessThan(v(4)), r[0], h(t.lessThan(v(8)), r[1], r[2])), t.bitAnd(v(3))).toVar(), s = f(n.cornerBase).toVar(), e.clusterNoLanes && i(s.equal(f(-1)), () => {
			let [e, t] = a();
			s.assign(e), o.assign(t);
		});
	} else {
		let [e, t] = a();
		s = e.toVar(), o = t.toVar();
	}
	return [
		0,
		1,
		2
	].map((e) => X(r, s.add(f(o.shiftRight(v(8 * e)).bitAnd(v(255))))));
}, ut = (e, t, n) => ({
	cornerBase: f(t).toVar(),
	words: Array.from({ length: e.nodeWordRows }, (e, t) => d(n(t + 1)).toVar())
}), dt = /*@__PURE__*/ w("\n	fn packNormalOct( n: vec3f ) -> u32 {\n\n		let s = abs( n.x ) + abs( n.y ) + abs( n.z );\n		var p = n.xy / max( s, 1e-20 );\n\n		if ( n.z < 0.0 ) {\n\n			let px = ( 1.0 - abs( p.y ) ) * select( -1.0, 1.0, p.x >= 0.0 );\n			let py = ( 1.0 - abs( p.x ) ) * select( -1.0, 1.0, p.y >= 0.0 );\n			p = vec2f( px, py );\n\n		}\n\n		return pack2x16snorm( p );\n\n	}\n"), ft = /*@__PURE__*/ w("\n	fn unpackTriangleNormal( packed: u32 ) -> vec3f {\n\n		let e = unpack2x16snorm( packed );\n		var nx = e.x;\n		var ny = e.y;\n		let nz = 1.0 - abs( e.x ) - abs( e.y );\n\n		if ( nz < 0.0 ) {\n\n			let tx = ( 1.0 - abs( ny ) ) * select( -1.0, 1.0, nx >= 0.0 );\n			let ty = ( 1.0 - abs( nx ) ) * select( -1.0, 1.0, ny >= 0.0 );\n			nx = tx;\n			ny = ty;\n\n		}\n\n		return normalize( vec3f( nx, ny, nz ) );\n\n	}\n"), $ = w("\n	fn arrayToMat3( data1: vec4f, data2: vec4f ) -> mat3x3f {\n\n		return mat3x3f(\n			data1.xyz,\n			vec3f( data1.w, data2.xy ),\n			vec3f( data2.zw, 1.0 )\n		);\n\n	}\n"), pt = r(([e, t], n) => {
	let r = Q(t, e, f(Y.COLOR_METALNESS), f(J)).toVar(), a = Q(t, e, f(Y.EMISSIVE_ROUGHNESS), f(J)).toVar(), o = Q(t, e, f(Y.IOR_TRANSMISSION), f(J)).toVar(), s = Q(t, e, f(Y.ATTENUATION), f(J)).toVar(), c = Q(t, e, f(Y.DISPERSION_SHEEN), f(J)).toVar(), l = Q(t, e, f(Y.SHEEN_COLOR), f(J)).toVar(), u = Q(t, e, f(Y.SPECULAR), f(J)).toVar(), d = Q(t, e, f(Y.IRIDESCENCE), f(J)).toVar(), p = Q(t, e, f(Y.MAP_INDICES_A), f(J)).toVar(), m = Q(t, e, f(Y.MAP_INDICES_B), f(J)).toVar(), h = Q(t, e, f(Y.OPACITY_ALPHA), f(J)).toVar(), g = Q(t, e, f(Y.ALPHA_MODE), f(J)).toVar(), _ = Q(t, e, f(Y.BUMP_DISPLACEMENT), f(J)).toVar(), v = Q(t, e, f(Y.ALBEDO_TRANSFORM_A), f(J)).toVar(), y = Q(t, e, f(Y.ALBEDO_TRANSFORM_B), f(J)).toVar(), b = Q(t, e, f(Y.NORMAL_TRANSFORM_A), f(J)).toVar(), w = Q(t, e, f(Y.NORMAL_TRANSFORM_B), f(J)).toVar(), ee = Q(t, e, f(Y.ROUGHNESS_TRANSFORM_A), f(J)).toVar(), T = Q(t, e, f(Y.ROUGHNESS_TRANSFORM_B), f(J)).toVar(), te = Q(t, e, f(Y.METALNESS_TRANSFORM_A), f(J)).toVar(), ne = Q(t, e, f(Y.METALNESS_TRANSFORM_B), f(J)).toVar(), re = Q(t, e, f(Y.EMISSIVE_TRANSFORM_A), f(J)).toVar(), ie = Q(t, e, f(Y.EMISSIVE_TRANSFORM_B), f(J)).toVar(), ae = Q(t, e, f(Y.BUMP_TRANSFORM_A), f(J)).toVar(), oe = Q(t, e, f(Y.BUMP_TRANSFORM_B), f(J)).toVar(), se = Q(t, e, f(Y.DISPLACEMENT_TRANSFORM_A), f(J)).toVar(), ce = Q(t, e, f(Y.DISPLACEMENT_TRANSFORM_B), f(J)).toVar(), E = Q(t, e, f(Y.SUBSURFACE_A), f(J)).toVar(), D = Q(t, e, f(Y.SUBSURFACE_B), f(J)).toVar(), O = Q(t, e, f(Y.SUBSURFACE_C), f(J)).toVar(), k = Q(t, e, f(Y.EXT_MAP_INDICES_A), f(J)).toVar(), A = Q(t, e, f(Y.EXT_MAP_INDICES_B), f(J)).toVar(), j = Q(t, e, f(Y.EXT_MAP_INDICES_C), f(J)).toVar(), M = C(-1, -1, -1, 1).toVar(), N = l.a.greaterThan(0);
	i(z(n) ? N.or(m.b.greaterThan(0)) : N, () => {
		M.assign(Q(t, e, f(Y.EXT_MAP_INDICES_D), f(J)));
	});
	let P = C(0).toVar(), F = m.g.greaterThanEqual(0), I = o.g.greaterThan(0).or(E.a.greaterThan(0)), L = he(n), R = _e(n);
	return (L || R) && i(L && R ? F.or(I) : L ? F : I, () => {
		P.assign(Q(t, e, f(Y.BUMP), f(J)));
	}), H({
		color: C(r.rgb, 1),
		metalness: r.a,
		emissive: a.rgb,
		roughness: a.a,
		ior: o.r,
		transmission: o.g,
		thickness: o.b,
		emissiveIntensity: o.a,
		attenuationColor: s.rgb,
		attenuationDistance: s.a,
		dispersion: c.r,
		sheen: c.b,
		sheenRoughness: c.a,
		sheenColor: l.rgb,
		specularIntensity: u.r,
		specularColor: u.gba,
		iridescence: d.r,
		iridescenceIOR: d.g,
		iridescenceThicknessRange: d.ba,
		subsurfaceColor: E.rgb,
		subsurface: E.a,
		subsurfaceRadius: D.rgb,
		subsurfaceRadiusScale: D.a,
		subsurfaceAnisotropy: O.r,
		anisotropy: O.g,
		anisotropyRotation: O.b,
		anisotropyMapIndex: f(O.a),
		transmissionMapIndex: f(k.r),
		clearcoatMapIndex: f(k.g),
		clearcoatRoughnessMapIndex: f(k.b),
		sheenColorMapIndex: f(k.a),
		sheenRoughnessMapIndex: f(A.r),
		iridescenceMapIndex: f(A.g),
		iridescenceThicknessMapIndex: f(A.b),
		specularIntensityMapIndex: f(A.a),
		specularColorMapIndex: f(j.r),
		diffuseTransmission: l.a,
		diffuseTransmissionColor: j.gba,
		diffuseTransmissionMapIndex: f(M.r),
		diffuseTransmissionColorMapIndex: f(M.g),
		diffuseRoughness: c.g,
		diffuseRoughnessMapIndex: f(g.a),
		albedoMapIndex: f(p.r),
		normalMapIndex: f(p.g),
		roughnessMapIndex: f(p.b),
		metalnessMapIndex: f(p.a),
		emissiveMapIndex: f(m.r),
		bumpMapIndex: f(m.g),
		clearcoat: m.b,
		clearcoatRoughness: m.a,
		clearcoatNormalMapIndex: f(M.b),
		clearcoatNormalScale: M.a,
		clearcoatNormal: S(0),
		opacity: h.r,
		side: f(h.g),
		transparent: h.b,
		alphaTest: h.a,
		alphaMode: f(g.r),
		depthWrite: f(g.g),
		normalScale: x(g.b, g.b),
		bumpScale: _.r,
		bumpDistance: P.r,
		bumpMapSize: P.gb,
		relativeIOR: P.a,
		displacementScale: _.g,
		displacementMapIndex: f(_.b),
		displacementBias: _.a,
		albedoTransform: $({
			data1: v,
			data2: y
		}),
		normalTransform: $({
			data1: b,
			data2: w
		}),
		roughnessTransform: $({
			data1: ee,
			data2: T
		}),
		metalnessTransform: $({
			data1: te,
			data2: ne
		}),
		emissiveTransform: $({
			data1: re,
			data2: ie
		}),
		bumpTransform: $({
			data1: ae,
			data2: oe
		}),
		displacementTransform: $({
			data1: se,
			data2: ce
		})
	});
}), mt = r(() => {
	let e = p(1, 0, 0, 0, 1, 0, 0, 0, 1);
	return H({
		color: C(1, 1, 1, 1),
		emissive: S(0),
		emissiveIntensity: u(0),
		roughness: u(1),
		metalness: u(0),
		ior: u(1.5),
		transmission: u(0),
		thickness: u(0),
		clearcoat: u(0),
		clearcoatRoughness: u(0),
		clearcoatNormalMapIndex: f(-1),
		clearcoatNormalScale: u(1),
		clearcoatNormal: S(0),
		opacity: u(1),
		transparent: u(0),
		attenuationColor: S(1),
		attenuationDistance: u(0),
		dispersion: u(0),
		sheen: u(0),
		sheenRoughness: u(1),
		sheenColor: S(0),
		specularIntensity: u(1),
		specularColor: S(1),
		alphaTest: u(0),
		alphaMode: f(0),
		side: f(0),
		depthWrite: f(1),
		albedoMapIndex: f(-1),
		emissiveMapIndex: f(-1),
		normalMapIndex: f(-1),
		bumpMapIndex: f(-1),
		bumpScale: u(1),
		bumpDistance: u(0),
		bumpMapSize: x(0),
		relativeIOR: u(0),
		displacementScale: u(0),
		displacementBias: u(0),
		metalnessMapIndex: f(-1),
		roughnessMapIndex: f(-1),
		displacementMapIndex: f(-1),
		normalScale: x(1, 1),
		albedoTransform: e,
		emissiveTransform: e,
		normalTransform: e,
		bumpTransform: e,
		metalnessTransform: e,
		roughnessTransform: e,
		displacementTransform: e,
		iridescence: u(0),
		iridescenceIOR: u(1.3),
		iridescenceThicknessRange: x(100, 400),
		subsurface: u(0),
		subsurfaceColor: S(1),
		subsurfaceRadius: S(1, .2, .1),
		subsurfaceRadiusScale: u(1),
		subsurfaceAnisotropy: u(0),
		anisotropy: u(0),
		anisotropyRotation: u(0),
		anisotropyMapIndex: f(-1),
		transmissionMapIndex: f(-1),
		clearcoatMapIndex: f(-1),
		clearcoatRoughnessMapIndex: f(-1),
		sheenColorMapIndex: f(-1),
		sheenRoughnessMapIndex: f(-1),
		iridescenceMapIndex: f(-1),
		iridescenceThicknessMapIndex: f(-1),
		specularIntensityMapIndex: f(-1),
		specularColorMapIndex: f(-1),
		diffuseTransmission: u(0),
		diffuseTransmissionColor: S(1),
		diffuseTransmissionMapIndex: f(-1),
		diffuseTransmissionColorMapIndex: f(-1),
		diffuseRoughness: u(0),
		diffuseRoughnessMapIndex: f(-1)
	});
}), ht = r(([e, t]) => {
	let n = Q(t, e, f(Y.IOR_TRANSMISSION), f(J)).toVar(), r = Q(t, e, f(Y.ATTENUATION), f(J)).toVar(), i = Q(t, e, f(Y.MAP_INDICES_A), f(J)).toVar(), a = Q(t, e, f(Y.OPACITY_ALPHA), f(J)).toVar(), o = Q(t, e, f(Y.ALPHA_MODE), f(J)).toVar(), s = Q(t, e, f(Y.ALBEDO_TRANSFORM_A), f(J)).toVar(), c = Q(t, e, f(Y.ALBEDO_TRANSFORM_B), f(J)).toVar();
	return be({
		color: C(1),
		ior: n.r,
		transmission: n.g,
		attenuationColor: r.rgb,
		attenuationDistance: r.a,
		albedoMapIndex: f(i.r),
		opacity: a.r,
		transparent: a.b,
		alphaTest: a.a,
		alphaMode: f(o.r),
		albedoTransform: $({
			data1: s,
			data2: c
		})
	});
}), gt = (e) => g(s(e, S(0), S(1))), _t = (e) => e.x.add(e.y).add(e.z).greaterThan(0), vt = (e, t) => {
	let n = (t) => e.shiftRight(v(t)).bitAnd(v(1)).equal(v(1)), r = t ? t.equal(f(0)) : o(!0);
	return n(26).or(n(27).and(r));
}, yt = (e) => e.shiftRight(v(27)).bitAnd(v(1)).equal(v(1)), bt = /*@__PURE__*/ w("\n	fn copyRotation( lo: u32, hi: u32 ) -> vec4f {\n\n		let q = vec3f( f32( lo & 0xFFFFFu ), f32( ( lo >> 20u ) | ( ( hi & 0xFFu ) << 12u ) ), f32( ( hi >> 8u ) & 0xFFFFFu ) );\n		let v = ( q * ( 2.0f / 1048575.0f ) - 1.0f ) * 0.70710678f;\n		let big = sqrt( max( 0.0f, 1.0f - dot( v, v ) ) );\n		let k = hi >> 28u;\n		if ( k == 0u ) { return vec4f( big, v ); }\n		if ( k == 1u ) { return vec4f( v.x, big, v.yz ); }\n		if ( k == 2u ) { return vec4f( v.xy, big, v.z ); }\n		return vec4f( v, big );\n\n	}\n"), xt = (e, t) => {
	let n = e.value?.copyRecordBase;
	if (n !== void 0 && e.value?.compactCopies) {
		let r = Q(e, t, f(n), f(2)).toVar(), a = Q(e, t, f(n + 1), f(2)).toVar(), o = () => {
			let { x: e, y: t, z: n, w: i } = bt({
				lo: d(r.w),
				hi: d(a.x)
			}).toVar();
			return [
				S(u(1).sub(t.mul(t).add(n.mul(n)).mul(2)), e.mul(t).add(i.mul(n)).mul(2), e.mul(n).sub(i.mul(t)).mul(2)),
				S(e.mul(t).sub(i.mul(n)).mul(2), u(1).sub(e.mul(e).add(n.mul(n)).mul(2)), t.mul(n).add(i.mul(e)).mul(2)),
				S(e.mul(n).add(i.mul(t)).mul(2), t.mul(n).sub(i.mul(e)).mul(2), u(1).sub(e.mul(e).add(t.mul(t)).mul(2)))
			].map((e, t) => {
				let n = e.mul([
					a.y,
					a.z,
					a.w
				][t]).toVar();
				return C(n, n.dot(r.xyz).negate());
			});
		}, s = e.value.copyOverflowBase;
		if (s === void 0) return o().map((e) => e.toVar());
		let c = [
			C(0).toVar(),
			C(0).toVar(),
			C(0).toVar()
		];
		return i(d(a.x).shiftRight(v(31)).equal(v(1)), () => {
			let t = d(r.w);
			c.forEach((n, r) => n.assign(Q(e, t, f(s + r), f(3))));
		}).Else(() => {
			o().forEach((e, t) => c[t].assign(e));
		}), c;
	}
	return n === void 0 ? e.isSplitStorage ? ot(e, f(t).mul(4), [
		1,
		2,
		3
	]) : [
		Q(e, t, f(1), f(4)),
		Q(e, t, f(2), f(4)),
		Q(e, t, f(3), f(4))
	] : [
		0,
		1,
		2
	].map((r) => Q(e, t, f(n + r), f(3)));
}, St = (e, t) => S(S(e[0].x, e[1].x, e[2].x).dot(t), S(e[0].y, e[1].y, e[2].y).dot(t), S(e[0].z, e[1].z, e[2].z).dot(t)), Ct = (e, t) => {
	let n = e[0].xyz.dot(e[1].xyz.cross(e[2].xyz));
	return St(e, t).mul(n.sign());
}, wt = /*@__PURE__*/ w("\n	fn instanceDirToWorld( r0: vec3f, r1: vec3f, r2: vec3f, v: vec3f ) -> vec3f {\n\n		// Rows of world-to-object; its inverse has columns cross(r1,r2), cross(r2,r0), cross(r0,r1).\n		let c0 = cross( r1, r2 );\n		let det = dot( r0, c0 );\n		// Relative: for a uniform scale s this determinant is s⁻³, so a fixed floor would call a\n		// heavily scaled-up instance singular and leave the direction untransformed.\n		let magnitude = length( r0 ) * length( r1 ) * length( r2 );\n		if ( abs( det ) <= 1e-12f * magnitude ) { return v; }\n\n		let inv = 1.0f / det;\n		return ( c0 * v.x + cross( r2, r0 ) * v.y + cross( r0, r1 ) * v.z ) * inv;\n\n	}\n"), Tt = (e, t) => wt({
	r0: e[0].xyz,
	r1: e[1].xyz,
	r2: e[2].xyz,
	v: t.sub(S(e[0].w, e[1].w, e[2].w))
}), Et = [
	610,
	550,
	465
].map((e) => -.023 + .292 / (e / 1e3));
export { U as $, Ct as A, F as At, Ye as B, et as C, me as Ct, pt as D, _e as Dt, Q as E, ge as Et, Je as F, vt as G, q as H, Fe as I, ot as J, at as K, Me as L, Tt as M, ne as Mt, xt as N, T as Nt, ht as O, fe as Ot, Pe as P, ft as Q, dt as R, Qe as S, z as St, mt as T, ue as Tt, We as U, Ve as V, yt as W, lt as X, gt as Y, st as Z, $ as _, L as _t, J as a, Te as at, it as b, N as bt, ze as c, je as ct, He as d, ve as dt, we as et, Ie as f, H as ft, rt as g, R as gt, $e as h, V as ht, Ge as i, Ce as it, St as j, M as jt, wt as k, pe as kt, W as l, ke as lt, Ke as m, Ae as mt, G as n, Ee as nt, Be as o, ye as ot, Re as p, be as pt, qe as q, Ue as r, xe as rt, K as s, Se as st, Et as t, De as tt, Le as u, Oe as ut, Xe as v, le as vt, Ze as w, de as wt, ut as x, he as xt, tt as y, I as yt, _t as z };
