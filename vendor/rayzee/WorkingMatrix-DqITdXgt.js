// src/color/WorkingMatrix.js
var e = null, t = null;
function n(n, r = null) {
	e = n, t = n ? r : null;
}
function r() {
	return e;
}
function i() {
	return t;
}
function a(t) {
	if (!e) return !1;
	let n = t[0], r = t[1], i = t[2];
	return t[0] = e[0] * n + e[1] * r + e[2] * i, t[1] = e[3] * n + e[4] * r + e[5] * i, t[2] = e[6] * n + e[7] * r + e[8] * i, !0;
}
function o(t, n, r) {
	if (!e || r.length === 0) return 0;
	let i = 0;
	for (let a = 0; a + n <= t.length; a += n) for (let n of r) {
		let r = a + n, o = t[r], s = t[r + 1], c = t[r + 2];
		t[r] = e[0] * o + e[1] * s + e[2] * c, t[r + 1] = e[3] * o + e[4] * s + e[5] * c, t[r + 2] = e[6] * o + e[7] * s + e[8] * c, i++;
	}
	return i;
}
export { n as a, i, o as n, r, a as t };
