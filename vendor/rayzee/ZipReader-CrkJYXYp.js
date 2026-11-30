import { inflateSync as e } from "three/addons/libs/fflate.module.js";
// src/addons/archives/ZipReader.js
var t = 101010256, n = 117853008, r = 101075792, i = 33639248, a = 67324752, o = 65557, s = new TextDecoder();
async function c(e, t, n) {
	return new Uint8Array(await e.slice(t, n).arrayBuffer());
}
function l(e, t) {
	return e.getUint32(t + 4, !0) * 4294967296 + e.getUint32(t, !0);
}
function u(e) {
	let t = "";
	for (let n = 0; n < e.length; n += 8192) t += String.fromCharCode(...e.subarray(n, n + 8192));
	return t;
}
async function d(e) {
	let a = e.size, d = await c(e, Math.max(0, a - o - 20), a), f = new DataView(d.buffer), p = -1;
	for (let e = d.length - 22; e >= 0; e--) if (f.getUint32(e, !0) === t) {
		p = e;
		break;
	}
	if (p < 0) throw Error("zip: end of central directory not found");
	let m = f.getUint16(p + 10, !0), h = f.getUint32(p + 12, !0), g = f.getUint32(p + 16, !0);
	if (m === 65535 || h === 4294967295 || g === 4294967295) {
		let t = p - 20;
		if (t < 0 || f.getUint32(t, !0) !== n) throw Error("zip: ZIP64 locator missing");
		let i = l(f, t + 8), a = new DataView((await c(e, i, i + 56)).buffer);
		if (a.getUint32(0, !0) !== r) throw Error("zip: ZIP64 end record missing");
		m = l(a, 32), h = l(a, 40), g = l(a, 48);
	}
	let _ = await c(e, g, g + h), v = new DataView(_.buffer), y = [], b = 0;
	for (let e = 0; e < m && b + 46 <= _.length; e++) {
		if (v.getUint32(b, !0) !== i) throw Error("zip: corrupt central directory");
		let e = v.getUint16(b + 8, !0), t = v.getUint16(b + 10, !0), n = v.getUint32(b + 20, !0), r = v.getUint32(b + 24, !0), a = v.getUint16(b + 28, !0), o = v.getUint16(b + 30, !0), c = v.getUint16(b + 32, !0), d = v.getUint32(b + 42, !0), f = _.subarray(b + 46, b + 46 + a), p = e & 2048 ? s.decode(f) : u(f);
		for (let e = b + 46 + a, t = e + o; e + 4 <= t;) {
			let t = v.getUint16(e, !0), i = v.getUint16(e + 2, !0);
			if (t === 1) {
				let t = e + 4;
				r === 4294967295 && (r = l(v, t), t += 8), n === 4294967295 && (n = l(v, t), t += 8), d === 4294967295 && (d = l(v, t));
			}
			e += 4 + i;
		}
		p.endsWith("/") || y.push({
			name: p,
			size: r,
			compSize: n,
			method: t,
			local: d,
			encrypted: !!(e & 1)
		}), b += 46 + a + o + c;
	}
	return y;
}
async function f(e, t) {
	if (t.encrypted) throw Error(`zip: "${t.name}" is encrypted`);
	let n = new DataView((await c(e, t.local, t.local + 30)).buffer);
	if (n.getUint32(0, !0) !== a) throw Error(`zip: bad local header for "${t.name}"`);
	return t.local + 30 + n.getUint16(26, !0) + n.getUint16(28, !0);
}
var p = null;
function m() {
	if (p === null) try {
		p = typeof DecompressionStream == "function" && !!new DecompressionStream("deflate-raw");
	} catch {
		p = !1;
	}
	return p;
}
async function h(e, t) {
	let n = new Uint8Array(t.size), r = e.stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader(), i = 0;
	for (let e = await r.read(); !e.done; e = await r.read()) {
		if (i + e.value.length > n.length) throw r.cancel().catch(() => {}), Error(`zip: "${t.name}" inflates past its stated size`);
		n.set(e.value, i), i += e.value.length;
	}
	if (i !== n.length) throw Error(`zip: "${t.name}" inflates short of its stated size`);
	return n;
}
async function g(t, n) {
	if (n.method !== 0 && n.method !== 8) throw Error(`zip: "${n.name}" uses compression method ${n.method}, which is not supported`);
	let r = await f(t, n);
	if (n.method === 8 && n.size === 0) return /* @__PURE__ */ new Uint8Array();
	if (n.method === 8 && m()) return h(t.slice(r, r + n.compSize), n);
	let i = await c(t, r, r + n.compSize);
	return n.method === 0 ? i : e(i, { out: new Uint8Array(n.size) });
}
async function _(e, { filter: t = null } = {}) {
	let n = await d(e), r = /* @__PURE__ */ new Map(), i = n.map((e) => t && !t(e.name, e.size) ? {
		path: e.name,
		size: e.size
	} : (r.set(e.name, e), {
		path: e.name,
		size: e.size,
		offset: e.local,
		packed: e.method !== 0
	}));
	return {
		entries: Object.create(null),
		listing: i,
		read: async (t) => {
			let n = r.get(t);
			return n ? g(e, n) : null;
		},
		readHead: async (t, n) => {
			let i = r.get(t);
			if (!i) return null;
			if (i.method !== 0) return (await g(e, i)).slice(0, n);
			let a = await f(e, i);
			return c(e, a, a + Math.min(i.compSize, n));
		},
		slice: async (t) => {
			let n = r.get(t);
			if (!n) return null;
			if (n.method !== 0) return new Blob([await g(e, n)]);
			let i = await f(e, n);
			return e.slice(i, i + n.compSize);
		},
		retainedBytes: 0,
		truncated: !1,
		indexed: r.size
	};
}
export { d as n, _ as t };
