import { DataTexture as e, DataTextureLoader as t, FloatType as n, LinearFilter as r, RGBAFormat as i } from "three";
// src/loaders/PFM.js
function a(e) {
	let t = 0, n = () => {
		for (; t < e.length && e[t] <= 32;) t++;
		let n = t;
		for (; t < e.length && e[t] > 32;) t++;
		return String.fromCharCode(...e.subarray(n, t));
	}, r = n();
	if (r !== "PF" && r !== "Pf") throw Error("not a PFM image");
	let i = parseInt(n(), 10), a = parseInt(n(), 10), o = parseFloat(n());
	t += e[t] === 13 && e[t + 1] === 10 ? 2 : 1;
	let s = r === "PF" ? 3 : 1, c = i * a;
	if (!(i > 0 && a > 0) || !Number.isFinite(o) || o === 0) throw Error("bad PFM header");
	if (e.length - t < c * s * 4) throw Error("PFM image is truncated");
	let l = new DataView(e.buffer, e.byteOffset + t, c * s * 4), u = o < 0, d = Math.abs(o), f = new Float32Array(c * 4);
	for (let e = 0; e < c; e++) {
		for (let t = 0; t < 3; t++) f[e * 4 + t] = l.getFloat32((e * s + (s === 3 ? t : 0)) * 4, u) * d;
		f[e * 4 + 3] = 1;
	}
	return {
		data: f,
		width: i,
		height: a
	};
}
function o(t) {
	let { data: o, width: s, height: c } = a(t), l = new e(o, s, c, i, n);
	return l.minFilter = r, l.magFilter = r, l.needsUpdate = !0, l;
}
var s = class extends t {
	parse(e) {
		return {
			...a(new Uint8Array(e)),
			format: i,
			type: n
		};
	}
};
export { s as PFMLoader, o as pfmTexture };
