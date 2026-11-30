import { a as e, b as t, c as n, s as r, y as i } from "./ImageMath-kahPeR_F.js";
import { n as a } from "./LocalExposure-Dyj686Cq.js";
import { r as o } from "./ColorManagement-CgRi2RGb.js";
import { MeshBasicNodeMaterial as s, QuadMesh as c } from "three/webgpu";
import { DataTexture as l, HalfFloatType as u, LinearFilter as d, LinearSRGBColorSpace as f, NearestFilter as p, NoToneMapping as m, RGBAFormat as h, RenderTarget as g, Texture as _, UnsignedByteType as v } from "three";
import { screenUV as y, texture as b, vec4 as x } from "three/tsl";
// src/viewer/picture/PictureView.js
var S = 1 << 18, C = class {
	constructor({ color: e, device: t }, n, { hdr: r = !0 } = {}) {
		this._color = e, this._device = t, this._hdr = r, this.canvas = n, this.renderer = null, this._compositor = null, this._local = null, this._gain = (e, t) => this._local.gainNode(e, t), this._context = new i(), this._texture = null, this._tsl = null, this._grade = null, this._applied = null, this._ticket = 0, this._source = null, this._size = null, this._shown = null, this._stale = !1, this._finish = null, this._target = null, this._copy = null;
	}
	async init() {
		return this.renderer = await e(this._device, {
			canvas: this.canvas,
			outputType: this._hdr ? u : v,
			depth: !1
		}), this._compositor = new t(this.renderer), this._local = new a(this.renderer), this;
	}
	async show(e) {
		let t = ++this._ticket, n = {
			shown: !1,
			reason: "superseded"
		};
		if (!this._hdr || !this._color?.hdrOutput) return {
			shown: !1,
			reason: "hdr-off"
		};
		let r = async (t) => new Uint8Array(e instanceof Blob ? await e.slice(0, t).arrayBuffer() : e.slice(0, t)), i = w(await r(S), "rayzee");
		i === null && (i = w(await r(), "rayzee"));
		let a = null;
		try {
			a = JSON.parse(i);
		} catch {}
		if (t !== this._ticket) return n;
		if (!a?.display || !a.color?.view) return {
			shown: !1,
			reason: "not-recorded"
		};
		if (a.display.overlay) return {
			shown: !1,
			reason: "overlay"
		};
		let o = this._color.hdrVersionOf(a.color.view);
		if (!o.table) return {
			shown: !1,
			reason: o.reason
		};
		let [{ decodeEXR: s }, c] = await Promise.all([import("./EXRDecode-DAaB1uL2.js"), r()]);
		if (t !== this._ticket) return n;
		let l = await s(c.buffer, { type: u });
		return t === this._ticket ? (this._draw(l, a, o.table), { shown: !0 }) : n;
	}
	_draw(e, t, n) {
		let { width: r, height: i } = e, a = this.renderer, s = this._compositor, c = this._local, d = this._context;
		this._texture?.dispose();
		let f = this._texture = new l(e.data, r, i, h, u);
		f.minFilter = f.magFilter = p, f.flipY = !0, f.onUpdate = () => {
			f.image.data = null;
		}, f.needsUpdate = !0;
		let m = t.display;
		d.setTexture("pathtracer:color", f), d.setStates({
			"pathtracer:backdrop": m.backdrop ?? null,
			"pathtracer:samples": t.render?.samples ?? 0
		}), a.toneMappingExposure = m.exposure ?? 1, o(this.canvas, n.ocio.canvas), s.setSaturation(t.settings?.saturation ?? 1), s.setWhiteBalance(t.settings?.whiteBalance ?? 0), s.setTransparentBackground(!!t.settings?.transparentBackground), s.setBackdropExposure(m.backdropExposure ?? null);
		let g = t.exposure?.local;
		g && (c.updateParameters(g), c.build(d)), s.setDisplayGain(g ? this._gain : null), this._tsl = n.tsl, this._applyTransform(), this._source = "exr", this._size = {
			width: r,
			height: i
		}, this._stale = !0, this._present();
	}
	showImage(e) {
		this._ticket++, this._texture?.dispose();
		let t = this._texture = new _(e);
		t.flipY = !1, t.minFilter = t.magFilter = d, t.generateMipmaps = !1, t.needsUpdate = !0, this._source = "image", this._size = {
			width: e.width,
			height: e.height
		}, this._shown = {
			texture: t,
			width: e.width,
			height: e.height,
			light: !1
		}, this._present();
	}
	setFinish(e) {
		e !== this._finish && (this._finish = e, this._stale = !0, this._present());
	}
	setGrade(e) {
		e !== this._grade && (this._grade = e, this._applyTransform(), this._stale = !0, this._present());
	}
	redraw() {
		this._present();
	}
	_present() {
		let e = this.renderer;
		if (this._source && e) {
			if (n(e), this._source === "exr" && !this._finish) e.setSize(this._size.width, this._size.height, !1), this._compositor.render(this._context);
			else {
				if (this._source === "exr" && this._stale) {
					this._target || (this._target = new g(1, 1, {
						type: u,
						depthBuffer: !1
					}), this._target.texture.minFilter = this._target.texture.magFilter = d, this._target.texture.generateMipmaps = !1);
					let { width: e, height: t } = this._size;
					this._target.setSize(e, t), this._compositor.renderShown(this._context, this._target), this._shown = {
						texture: this._target.texture,
						width: e,
						height: t,
						light: !0
					};
				}
				this._stale = !1, this._finish ? this._finish(this._shown, e) : this._drawStraight(this._shown, e);
			}
		}
	}
	_drawStraight(e, t) {
		if (!this._copy) {
			let t = new s(), n = b(e.texture, y);
			t.outputNode = x(n.rgb.mul(n.a), n.a), this._copy = {
				material: t,
				sample: n,
				quad: new c(t)
			};
		}
		this._copy.sample.value = e.texture, t.setSize(e.width, e.height, !1);
		let { toneMapping: n, outputColorSpace: r } = t;
		t.toneMapping = m, t.outputColorSpace = f;
		try {
			t.setRenderTarget(null), this._copy.quad.render(t);
		} finally {
			t.toneMapping = n, t.outputColorSpace = r;
		}
	}
	_applyTransform() {
		let e = this._tsl, t = this._grade;
		!e || this._applied?.tsl === e && this._applied.grade === t || (this._applied = {
			tsl: e,
			grade: t
		}, this._compositor.setCanvasTransform(t ? (n, r) => t(e(n, r)) : e));
	}
	dispose() {
		this._ticket++, this._compositor?.dispose(), this._local?.dispose(), this._texture?.dispose(), this._target?.dispose(), this._copy?.material.dispose(), r(this.renderer), this.renderer = this._compositor = this._local = this._texture = this._tsl = this._grade = this._applied = this._color = null, this._target = this._copy = this._finish = this._shown = this._source = null;
	}
};
function w(e, t) {
	let n = new DataView(e.buffer, e.byteOffset, e.byteLength), r = new TextDecoder(), i = 8, a = () => {
		let t = e.indexOf(0, i);
		if (t < 0) return null;
		let n = r.decode(e.subarray(i, t));
		return i = t + 1, n;
	};
	for (; i < e.length;) {
		let o = a();
		if (o === "") return;
		if (o === null || a() === null || i + 4 > e.length) return null;
		let s = n.getUint32(i, !0);
		if (i += 4, i + s > e.length) return null;
		if (o === t) return r.decode(e.subarray(i, i + s));
		i += s;
	}
	return null;
}
export { C as PictureView };
