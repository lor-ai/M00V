import { O as e, P as t, a as n, r } from "../PlatformImageLoader-rkpT7EMc.js";
import { DataTexture as i, DataTextureLoader as a, FloatType as o, MathUtils as s, Mesh as c, MeshStandardMaterial as l, Points as u, PointsMaterial as d, Texture as f, TextureLoader as p } from "three";
// src/addons/formats.js
var m = {
	innerWidth: 320,
	innerHeight: 200 + 2 ** -20
}, h = m.innerWidth / m.innerHeight;
function g(e, t) {
	let n = globalThis.window;
	if (!n) {
		globalThis.window = { ...e };
		try {
			return t();
		} finally {
			delete globalThis.window;
		}
	}
	let r = Object.fromEntries(Object.keys(e).map((e) => [e, Object.getOwnPropertyDescriptor(n, e)]));
	for (let t in e) Object.defineProperty(n, t, {
		value: e[t],
		configurable: !0
	});
	try {
		return t();
	} finally {
		for (let e in r) r[e] ? Object.defineProperty(n, e, r[e]) : delete n[e];
	}
}
var _ = {
	name: "FBX",
	label: "FBX",
	type: "model",
	extensions: ["fbx"],
	async parse(e, { cache: t }) {
		t.fbx ??= new (await (import("three/addons/loaders/FBXLoader.js"))).FBXLoader();
		let n = await e.arrayBuffer(), r = g(m, () => t.fbx.parse(n)), i = r.userData.unitScaleFactor;
		return i > 0 && i !== 100 && r.scale.multiplyScalar(i / 100), r.traverse((e) => {
			e.isPerspectiveCamera && (e.aspect === h ? (e.aspect = 320 / 200, e.updateProjectionMatrix()) : e.aspect > 0 && Number.isFinite(e.aspect) && (e.userData.aspect = e.aspect));
		}), { model: r };
	}
}, v = {
	name: "OBJ",
	label: "OBJ",
	type: "model",
	extensions: ["obj"],
	async parse(e, { filename: t, cache: n }) {
		n.obj ??= new (await (import("three/addons/loaders/OBJLoader.js"))).OBJLoader();
		let r = n.obj.parse(await e.text());
		return r.name = t, { model: r };
	}
}, y = {
	name: "STL",
	label: "STL",
	type: "model",
	extensions: ["stl"],
	async parse(e, { filename: t, cache: n }) {
		n.stl ??= new (await (import("three/addons/loaders/STLLoader.js"))).STLLoader();
		let r = new c(n.stl.parse(await e.arrayBuffer()), new l());
		return r.name = t, { model: r };
	}
}, b = {
	name: "PLY (Polygon File Format)",
	label: "PLY",
	type: "model",
	extensions: ["ply"],
	async parse(e, { filename: t, cache: n }) {
		let r = await e.arrayBuffer(), { parseBinaryPLY: i } = await import("../BinaryPLY-DSZOWvP1.js"), a = i(r);
		a ||= (n.ply ??= new (await (import("three/addons/loaders/PLYLoader.js"))).PLYLoader(), n.ply.parse(r));
		let o;
		if (a.index !== null) o = new c(a, new l());
		else {
			let e = new d({ size: .01 });
			e.vertexColors = a.hasAttribute("color"), o = new u(a, e);
		}
		return o.name = t, { model: o };
	}
};
function x(e, { technique: t, parameters: n = {} } = {}) {
	let r = (e) => Math.tan(s.degToRad(e) / 2), i = n.aspect_ratio ?? (t === "orthographic" ? n.xmag / n.ymag : r(n.xfov) / r(n.yfov));
	i > 0 && Number.isFinite(i) && (e.userData.aspect = i, e.isPerspectiveCamera && (e.aspect = i, n.yfov === void 0 && n.xfov > 0 && (e.fov = s.radToDeg(2 * Math.atan(r(n.xfov) / i))), e.updateProjectionMatrix()));
}
function S({ prototype: e }, { prototype: t }) {
	let { parseImage: n, parseEffect: r, parseEffectParameters: i } = e, { resolveMaterialBinding: a } = t;
	return e.parseImage = function(e) {
		[...e.childNodes].some((e) => e.nodeName === "init_from") && n.call(this, e);
	}, e.parseEffect = function(e) {
		r.call(this, e);
		let t = this.library.effects[e.getAttribute("id")].profile ??= {
			surfaces: {},
			samplers: {}
		}, n = t.technique ??= {};
		n.parameters || Object.assign(n, {
			type: n.type ?? "lambert",
			parameters: {}
		});
	}, e.parseEffectParameters = function(e) {
		let t = i.call(this, e), n = t.transparent?.data;
		return n && !n.color && !n.texture && (n.color = [
			,
			,
			,
			,
		].fill(Number.isFinite(n.float) ? n.float : 1)), t;
	}, t.resolveMaterialBinding = function(e, t) {
		let n = [...new Set(Object.values(t))];
		return n.length !== 1 || !this.library.materials?.[n[0]] ? a.call(this, e, t) : a.call(this, e, {
			...Object.fromEntries(e.map((e) => [e, n[0]])),
			...t
		});
	}, () => {
		Object.assign(e, {
			parseImage: n,
			parseEffect: r,
			parseEffectParameters: i
		}), t.resolveMaterialBinding = a;
	};
}
var C = class {
	static ELEMENT_NODE = 1;
	static ATTRIBUTE_NODE = 2;
	static TEXT_NODE = 3;
	static CDATA_SECTION_NODE = 4;
	static PROCESSING_INSTRUCTION_NODE = 7;
	static COMMENT_NODE = 8;
	static DOCUMENT_NODE = 9;
	static DOCUMENT_TYPE_NODE = 10;
	static DOCUMENT_FRAGMENT_NODE = 11;
};
async function w(o, s) {
	let c = [], { DOMParser: l } = e(), u = await t({
		DOMParser: l,
		Node: l && C
	}, async () => {
		if (typeof DOMParser > "u") throw Error(`${o} is XML, and there is no DOMParser here: give configurePlatform one (nodePlatform() does)`);
		if (typeof document < "u") return s();
		let { load: e } = p.prototype, { load: t } = a.prototype;
		p.prototype.load = function(e, t, r, i) {
			let a = new f();
			return c.push(n(this.manager.resolveURL((this.path ?? "") + e)).then((e) => {
				a.image = e.image, a.flipY = e.flipY, a.needsUpdate = !0, t?.(a);
			}, (e) => i?.(e))), a;
		}, a.prototype.load = function(e, t, n, a) {
			let o = new i();
			return c.push(r(this.manager.resolveURL((this.path ?? "") + e)).then((e) => {
				let n = this.parse(e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength));
				o.image = {
					data: n.data,
					width: n.width,
					height: n.height
				}, n.flipY !== void 0 && (o.flipY = n.flipY), o.needsUpdate = !0, t?.(o, n);
			}).catch((e) => a?.(e))), o;
		};
		try {
			return s();
		} finally {
			p.prototype.load = e, a.prototype.load = t;
		}
	});
	return await Promise.all(c), u;
}
var T = {
	name: "Collada",
	label: "Collada",
	type: "model",
	extensions: ["dae"],
	async parse(e, { filename: t, cache: n }) {
		n.collada ??= new (await (import("three/addons/loaders/ColladaLoader.js"))).ColladaLoader();
		let [{ ColladaComposer: r }, { ColladaParser: i }] = await Promise.all([import("three/addons/loaders/collada/ColladaComposer.js"), import("three/addons/loaders/collada/ColladaParser.js")]), a = await e.text(), o = await w("Collada", () => {
			let e = r.prototype.buildCamera;
			r.prototype.buildCamera = function(t) {
				let n = e.call(this, t);
				return x(n, t.optics), n;
			};
			let t = S(i, r);
			try {
				return n.collada.parse(a);
			} finally {
				r.prototype.buildCamera = e, t();
			}
		});
		return o.scene.name = t, {
			model: o.scene,
			result: o
		};
	}
}, E = {
	name: "3D Manufacturing Format",
	label: "3MF",
	type: "model",
	extensions: ["3mf"],
	async parse(e, { cache: t }) {
		t.threemf ??= new (await (import("three/addons/loaders/3MFLoader.js"))).ThreeMFLoader();
		let n = await e.arrayBuffer();
		return { model: await w("3MF", () => t.threemf.parse(n)) };
	}
}, D = {
	name: "USD (Universal Scene Description)",
	label: "USD",
	type: "model",
	extensions: [
		"usd",
		"usda",
		"usdc",
		"usdz"
	],
	async parse(e, { filename: t, cache: n }) {
		n.usd ??= new (await (import("three/addons/loaders/USDLoader.js"))).USDLoader();
		let r = await e.arrayBuffer(), i = await new Promise((e, t) => n.usd.parse(r, "", e, t));
		return i.name = t, { model: i };
	}
}, O = {
	name: "OpenVDB and NanoVDB (smoke, clouds, fire)",
	label: "VDB",
	type: "model",
	extensions: ["vdb", "nvdb"],
	async parse(e, { filename: t }) {
		let { volumeFromOpenVDB: n } = await import("../OpenVDB-B6Fk7Q0p.js");
		return { model: n(await e.arrayBuffer(), { name: t }) };
	},
	async parseSequence(e, { filename: t, fps: n }) {
		let { volumeSequenceFromOpenVDB: r } = await import("../OpenVDBSequence-D6sKuEet.js");
		return { model: await r(e, {
			name: t,
			fps: n
		}) };
	}
}, k = {
	name: "EXR (OpenEXR)",
	label: "EXR",
	type: "environment",
	extensions: ["exr"],
	async createLoader(e) {
		let { WorkerEXRLoader: t } = await import("../EXRDecode-DAaB1uL2.js");
		return new t(e).setDataType(o);
	}
}, A = {
	name: "PFM (Portable Float Map)",
	label: "PFM",
	type: "environment",
	extensions: ["pfm"],
	async createLoader(e) {
		let { PFMLoader: t } = await import("../PFM-DT1RyG6f.js");
		return new t(e);
	}
}, j = [
	_,
	v,
	y,
	b,
	T,
	E,
	D,
	O,
	k,
	A
];
export { j as allFormats, T as colladaFormat, k as exrFormat, _ as fbxFormat, v as objFormat, A as pfmFormat, b as plyFormat, y as stlFormat, E as threeMFFormat, D as usdFormat, O as vdbFormat };
