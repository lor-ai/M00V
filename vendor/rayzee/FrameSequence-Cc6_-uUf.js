// src/loaders/FrameSequence.js
var e = /^(.*?)(\d+)(\.[^./\\]+)$/;
function t(t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of t) {
		let t = r.lastIndexOf("/") + 1, i = r.slice(t).match(e);
		if (!i) continue;
		let a = i[3].slice(1).toLowerCase(), o = `${r.slice(0, t)}${i[1]}#.${a}`, s = n.get(o);
		s || n.set(o, s = {
			key: o,
			name: i[1].replace(/[\s._-]+$/, "") || r.slice(0, t).replace(/\/$/, "").split("/").pop() || "sequence",
			extension: a,
			frames: []
		}), s.frames.push({
			path: r,
			number: Number(i[2])
		});
	}
	return [...n.values()].filter((e) => e.frames.length > 1).map((e) => (e.frames.sort((e, t) => e.number - t.number), {
		key: e.key,
		name: e.name,
		extension: e.extension,
		paths: e.frames.map((e) => e.path),
		numbers: e.frames.map((e) => e.number)
	})).sort((e, t) => t.paths.length - e.paths.length);
}
var n = class {
	constructor({ frames: e, decode: t, release: n = null, fps: r = 24, ahead: i = 2, shown: a = -1, name: o = "sequence" }) {
		if (!e?.length) throw Error("FrameSequence: no frames");
		this.name = o, this.fps = r, this.ahead = i, this._frames = e, this._decode = t, this._release = n, this._cache = /* @__PURE__ */ new Map(), this._wanted = a, this._given = /* @__PURE__ */ new Set(), this.current = a, this._chain = Promise.resolve(), this._disposed = !1;
	}
	get frameCount() {
		return this._frames.length;
	}
	get duration() {
		return this._frames.length / this.fps;
	}
	frameAt(e) {
		return Math.min(this._frames.length - 1, Math.max(0, Math.floor(e * this.fps + 1e-6)));
	}
	async seek(e) {
		let t = this.frameAt(e);
		if (t === this.current && t === this._wanted) return null;
		this._wanted = t;
		let n = await this._get(t);
		if (this._disposed || this._wanted !== t) return null;
		this.current = t, this._given.add(t), this._keep(t);
		for (let e = 1; e <= this.ahead; e++) t + e < this._frames.length && this._get(t + e).catch(() => {});
		return {
			index: t,
			frame: n
		};
	}
	_get(e) {
		let t = this._cache.get(e);
		return t || (t = this._chain.catch(() => {}).then(async () => {
			if (this._disposed) throw Error("FrameSequence: disposed");
			return this._decode(await this._frames[e](), e);
		}), this._chain = t, this._cache.set(e, t), t.catch(() => this._cache.get(e) === t && this._cache.delete(e))), t;
	}
	_keep(e) {
		for (let [t, n] of this._cache) {
			let r = this._given.has(t);
			t === e || !r && t > e && t <= e + this.ahead || (this._cache.delete(t), this._given.delete(t), !r && this._release && n.then(this._release, () => {}));
		}
	}
	dispose() {
		this._disposed = !0;
		for (let [e, t] of this._cache) this._release && !this._given.has(e) && t.then(this._release, () => {});
		this._cache.clear(), this._given.clear();
	}
};
export { t as n, n as t };
