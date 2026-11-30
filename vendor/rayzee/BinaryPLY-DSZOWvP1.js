import { BufferAttribute as e, BufferGeometry as t, Float32BufferAttribute as n, Uint16BufferAttribute as r, Uint32BufferAttribute as i } from "three";
// src/loaders/BinaryPLY.js
var a = Object.assign(Object.create(null), {
	int8: 1,
	char: 1,
	uint8: 1,
	uchar: 1,
	int16: 2,
	short: 2,
	uint16: 2,
	ushort: 2,
	int32: 4,
	int: 4,
	uint32: 4,
	uint: 4,
	float32: 4,
	float: 4,
	float64: 8,
	double: 8
}), o = /* @__PURE__ */ new Set([
	"float32",
	"float",
	"float64",
	"double"
]), s = /* @__PURE__ */ new Set([
	"int8",
	"char",
	"uint8",
	"uchar",
	"int16",
	"short",
	"uint16",
	"ushort",
	"int32",
	"int",
	"uint32",
	"uint"
]), c = {
	x: [
		"x",
		"px",
		"posx"
	],
	y: [
		"y",
		"py",
		"posy"
	],
	z: [
		"z",
		"pz",
		"posz"
	],
	nx: ["nx", "normalx"],
	ny: ["ny", "normaly"],
	nz: ["nz", "normalz"],
	s: [
		"s",
		"u",
		"texture_u",
		"tx"
	],
	t: [
		"t",
		"v",
		"texture_v",
		"ty"
	],
	r: [
		"red",
		"diffuse_red",
		"r",
		"diffuse_r"
	],
	g: [
		"green",
		"diffuse_green",
		"g",
		"diffuse_g"
	],
	b: [
		"blue",
		"diffuse_blue",
		"b",
		"diffuse_b"
	]
}, l = class extends e {
	constructor(e, t) {
		super(new Float64Array(e), t);
	}
};
function u(e, t, n) {
	switch (t) {
		case "int8":
		case "char": return (t) => e.getInt8(t);
		case "uint8":
		case "uchar": return (t) => e.getUint8(t);
		case "int16":
		case "short": return (t) => e.getInt16(t, n);
		case "uint16":
		case "ushort": return (t) => e.getUint16(t, n);
		case "int32":
		case "int": return (t) => e.getInt32(t, n);
		case "uint32":
		case "uint": return (t) => e.getUint32(t, n);
		case "float32":
		case "float": return (t) => e.getFloat32(t, n);
		default: return (t) => e.getFloat64(t, n);
	}
}
function d(e) {
	let t = 0, n = "", r = !1, i = [], a = e.length >= 5 && e[3] === 13 && e[4] === 10 && e[0] === 112 && e[1] === 108 && e[2] === 121;
	do {
		let a = String.fromCharCode(e[t++]);
		a !== "\n" && a !== "\r" ? n += a : (n === "end_header" && (r = !0), n !== "" && (i.push(n), n = ""));
	} while (!r && t < e.length);
	if (!r || i[0] !== "ply") return null;
	a && t++;
	let o = {
		format: null,
		elements: [],
		length: t
	};
	for (let e of i.slice(1, -1)) {
		let t = e.trim().split(/\s+/), n = t.shift();
		if (n === "format") o.format = t[0];
		else if (n === "element") o.elements.push({
			name: t[0],
			count: parseInt(t[1]),
			properties: []
		});
		else if (n === "property") {
			let e = o.elements.at(-1);
			if (!e) return null;
			e.properties.push(t[0] === "list" ? {
				type: "list",
				countType: t[1],
				itemType: t[2],
				name: t[3]
			} : {
				type: t[0],
				name: t[1]
			});
		} else if (n !== "comment" && n !== "obj_info" && n !== "") return null;
	}
	return o;
}
var f = (e, t) => {
	for (let n of t) {
		let t = e.find((e) => e.name === n);
		if (t) return t;
	}
	return null;
};
function p(e) {
	if (!(e instanceof ArrayBuffer)) return null;
	let p = new Uint8Array(e);
	if (p[0] !== 112 || p[1] !== 108 || p[2] !== 121) return null;
	let m = d(p);
	if (!m || m.format !== "binary_little_endian" && m.format !== "binary_big_endian" || m.length > e.byteLength) return null;
	let h = m.format === "binary_little_endian", g = new DataView(e, m.length), _ = [];
	for (let e of m.elements) {
		if (!Number.isInteger(e.count) || e.count < 0) return null;
		for (let t of e.properties) if (t.type === "list" ? !s.has(t.countType) || !a[t.itemType] : !a[t.type]) return null;
		if (e.name === "vertex") {
			let t = e.properties;
			if (t.some((e) => e.type === "list") || [
				c.r,
				c.g,
				c.b
			].every((e) => f(t, e))) return null;
			let n = 0, r = /* @__PURE__ */ new Map();
			for (let e of t) r.set(e.name, {
				at: n,
				type: e.type
			}), n += a[e.type];
			let i = (e) => {
				let n = e.map((e) => f(t, c[e]));
				if (!n.every(Boolean)) return null;
				if (o.has(n[0].type)) return {
					type: n[0].type,
					read: n.map((e) => ({
						at: r.get(e.name).at,
						get: u(g, r.get(e.name).type, h)
					}))
				};
			}, s = i([
				"x",
				"y",
				"z"
			]), l = i([
				"nx",
				"ny",
				"nz"
			]), d = i(["s", "t"]);
			if (!s || l === void 0 || d === void 0) return null;
			_.push({
				kind: "vertex",
				count: e.count,
				stride: n,
				position: s,
				normal: l,
				uv: d
			});
		} else if (e.name === "face") {
			let t = e.properties, n = t.findLast((e) => e.name === "vertex_indices") ?? t.findLast((e) => e.name === "vertex_index");
			if (!n || n.type !== "list" || !s.has(n.itemType) || t.some((e) => e.name === "texcoord") || [
				c.r,
				c.g,
				c.b
			].every((e) => f(t, e))) return null;
			_.push({
				kind: "face",
				count: e.count,
				props: t,
				indices: n
			});
		} else return null;
	}
	let v = (e) => a[e] === 8 ? l : n, y = 0, b = null, x = null, S = {
		position: null,
		normal: null,
		uv: null
	};
	for (let e of _) if (e.kind === "vertex") {
		if (b) return null;
		b = e;
		let t = e.count;
		if (y + t * e.stride > g.byteLength) return null;
		for (let n of [
			"position",
			"normal",
			"uv"
		]) {
			let r = e[n];
			if (!r) continue;
			let i = r.read.length, a = new (v(r.type))(t * i, i), o = a.array;
			for (let n = 0; n < i; n++) {
				let { at: a, get: s } = r.read[n];
				for (let r = 0, c = y + a; r < t; r++, c += e.stride) o[r * i + n] = s(c);
			}
			S[n] = a;
		}
		y += t * e.stride;
	} else {
		if (x) return null;
		x = e;
		let t = e.count, n = e.props.map((t) => t.type === "list" ? {
			list: !0,
			count: u(g, t.countType, h),
			countSize: a[t.countType],
			item: u(g, t.itemType, h),
			itemSize: a[t.itemType],
			indices: t === e.indices
		} : {
			list: !1,
			size: a[t.type]
		}), r = n.reduce((e, t) => e + (t.list ? t.countSize : t.size), 0);
		if (y + t * r > g.byteLength) return null;
		let i = e.indices.itemType === "uint32" || e.indices.itemType === "uint" ? Uint32Array : Int32Array, o = new i(t * 3), s = 0;
		for (let e = 0; e < t; e++) for (let e of n) {
			if (!e.list) {
				y += e.size;
				continue;
			}
			if (y + e.countSize > g.byteLength) return null;
			let t = Math.max(0, e.count(y));
			if (y += e.countSize, y + t * e.itemSize > g.byteLength) return null;
			if (e.indices && (t === 3 || t === 4)) {
				if (s + 6 > o.length) {
					let e = new i(Math.max(o.length * 1.5, s + 6) | 0);
					e.set(o), o = e;
				}
				let n = e.item(y), r = e.item(y + e.itemSize), a = e.item(y + 2 * e.itemSize);
				o[s++] = n, o[s++] = r, o[s++] = a, t === 4 && (o[s++] = n, o[s++] = a, o[s++] = e.item(y + 3 * e.itemSize));
			}
			y += t * e.itemSize;
		}
		x.raw = o.subarray(0, s);
	}
	if (y > g.byteLength) return null;
	let C = new t();
	if (x?.raw.length) {
		let e = !1;
		for (let t = x.raw.length - 1; t >= 0; t--) if (x.raw[t] >= 65535) {
			e = !0;
			break;
		}
		let t = new (e ? i : r)(x.raw.length, 1);
		t.array.set(x.raw), C.setIndex(t);
	}
	return C.setAttribute("position", S.position ?? new n([], 3)), S.normal?.count && C.setAttribute("normal", S.normal), S.uv?.count && C.setAttribute("uv", S.uv), C.computeBoundingSphere(), C;
}
export { p as parseBinaryPLY };
