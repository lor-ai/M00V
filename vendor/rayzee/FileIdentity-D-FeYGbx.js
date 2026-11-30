// src/storage/StorageAreas.js
var e = Object.freeze({
	CACHE: "cache",
	USER: "user",
	SCRATCH: "scratch"
}), t = Object.freeze({
	DOWNLOADS: "downloads",
	ARCHIVES: "archives",
	SCENES: "scenes",
	CDF: "cdf",
	SPILL: "spill"
}), n = /* @__PURE__ */ new Map();
function r(e) {
	return n.get(e)?.storage ?? null;
}
var i = 1e4, a = 15e5;
function o(e, t, n = i) {
	return e >= n && t / a < e / 3;
}
// src/storage/FileIdentity.js
var s = new TextEncoder(), c = 1 << 20, l = 1 << 20, u = 65536, d = 14;
function f(e) {
	let t = "";
	for (let n of e) t += n.toString(16).padStart(2, "0");
	return t;
}
async function p(e) {
	let t = typeof e == "string" ? s.encode(e) : e;
	return f(new Uint8Array(await crypto.subtle.digest("SHA-256", t)));
}
async function m(e) {
	return (await p(e)).slice(0, 32);
}
async function h(e) {
	if (e.size <= 3014656) return p(new Uint8Array(await e.arrayBuffer()));
	let t = [e.slice(0, c)], n = e.size - c - l - u;
	for (let r = 0; r < d; r++) {
		let i = c + Math.floor(n * (r + .5) / d);
		t.push(e.slice(i, i + u));
	}
	return t.push(e.slice(e.size - l)), p(new Uint8Array(await new Blob(t).arrayBuffer()));
}
async function g(e) {
	return {
		name: e.name ?? "",
		size: e.size,
		lastModified: e.lastModified ?? 0,
		sample: await h(e)
	};
}
async function _(e) {
	let t = 0, n = 0, r = e.files.map(({ path: e, file: r }) => (t += r.size, n = Math.max(n, r.lastModified ?? 0), `${e}|${r.size}|${r.lastModified ?? 0}`));
	return {
		name: e.name,
		size: t,
		lastModified: n,
		sample: await p(r.join("\n")),
		files: e.files.length
	};
}
function v(e) {
	return `${e.files === void 0 ? "file" : "folder"}:${e.name}|${e.size}|${e.lastModified}|${e.sample}`;
}
function y(e, t) {
	return !!e && !!t && e.size === t.size && e.sample === t.sample && e.name === t.name;
}
export { y as a, i as c, r as d, o as f, v as i, e as l, g as n, h as o, _ as r, t as s, m as t, n as u };
