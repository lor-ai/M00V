import { U as e, V as t, W as n } from "./ImageMath-kahPeR_F.js";
import { TextureNode as r } from "three/webgpu";
import { Vector4 as i } from "three";
import { Fn as a, If as o, Loop as s, atomicAdd as c, atomicLoad as l, atomicStore as u, attributeArray as d, dot as f, exp as p, exp2 as m, float as h, floatBitsToUint as g, floor as _, int as v, ivec2 as y, localId as b, log2 as x, max as S, min as C, mix as w, select as T, storage as E, textureLoad as D, toneMappingExposure as O, uint as k, uniform as A, vec2 as j, vec4 as M, workgroupArray as N, workgroupBarrier as P, workgroupId as F } from "three/tsl";
// src/viewer/picture/LocalExposure.js
var I = {
	localExposure: !1,
	localExposureHighlightContrast: .6,
	localExposureShadowContrast: 1,
	localExposureDetailStrength: 1
}, L = 128, R = (L / 2) ** 2, z = 32, B = -16, V = -40, H = 40, U = 256, W = 32, G = .6, K = 50, q = Math.log2(.18), J = .999, Y = 2 ** -24, X = Math.ceil(t / L), Z = Math.ceil(t / W), Q = [
	.2126,
	.7152,
	.0722
], ee = (e) => e < 16 ? 1 : e < 64 ? 4 : 16, $ = (e, t, n) => Math.min(Math.max(e, t), n);
function te(e, t, n, r, i, a, o) {
	let s = Math.min(Math.log2(Math.max(a, Y)), H), c = e[6], l = e[7], u = $(r * e[2] - .5, 0, c - 1), d = $(i * e[3] - .5, 0, l - 1), f = Math.floor(u), p = Math.floor(d), m = Math.min(f + 1, c - 1), h = Math.min(p + 1, l - 1), g = u - f, _ = d - p, v = (e) => n[e * c + f] + (n[e * c + m] - n[e * c + f]) * g, y = v(p) + (v(h) - v(p)) * _, b = e[4], x = e[5], S = $(r * e[0] - .5, 0, b - 1), C = $(i * e[1] - .5, 0, x - 1), w = $((s + e[8] - B) / 32, 0, 1) * 31, T = Math.floor(S), E = Math.floor(C), D = Math.floor(w), O = S - T, k = C - E, A = w - D, j = 0, M = 0;
	for (let e = 0; e < 8; e++) {
		let n = e & 1, r = e >> 1 & 1, i = e >> 2, a = (n ? O : 1 - O) * (r ? k : 1 - k) * (i ? A : 1 - A), o = ((Math.min(E + r, x - 1) * b + Math.min(T + n, b - 1)) * z + Math.min(D + i, 31)) * 2;
		j += t[o] * a, M += t[o + 1] * a;
	}
	let N = M * R < .001 ? y : j / M, P = N + (y - N) * e[12] + o, F = s + o, I = P > e[13] ? e[9] : e[10];
	return 2 ** (e[13] + (P - e[13]) * I + (F - P) * e[11] - F);
}
var ne = `
@group(1) @binding(0) var<storage, read> leGrid: array<vec2<f32>>;
@group(1) @binding(1) var<storage, read> leBlur: array<f32>;
@group(1) @binding(2) var<uniform> le: array<vec4<f32>, 4>;

fn rayzee_gain( uv: vec2<f32>, linear: vec3<f32>, exposure: f32 ) -> f32 {
	let logL = min( log2( max( dot( linear, vec3<f32>( ${Q.join(", ")} ) ), ${Y} ) ), ${H}.0 );
	let logExposure = log2( exposure );

	let bs = vec2<i32>( le[ 1 ].zw );
	let bp = clamp( uv * le[ 0 ].zw - 0.5, vec2<f32>( 0.0 ), vec2<f32>( bs - 1 ) );
	let b0 = vec2<i32>( floor( bp ) );
	let b1 = min( b0 + 1, bs - 1 );
	let bf = bp - floor( bp );
	let top = mix( leBlur[ b0.y * bs.x + b0.x ], leBlur[ b0.y * bs.x + b1.x ], bf.x );
	let bottom = mix( leBlur[ b1.y * bs.x + b0.x ], leBlur[ b1.y * bs.x + b1.x ], bf.x );
	let blurred = mix( top, bottom, bf.y );

	let cs = vec2<i32>( le[ 1 ].xy );
	let gp = clamp( uv * le[ 0 ].xy - 0.5, vec2<f32>( 0.0 ), vec2<f32>( cs - 1 ) );
	let gz = clamp( ( logL + le[ 2 ].x - (${B}.0) ) / 32.0, 0.0, 1.0 ) * 31.0;
	let g0 = vec3<i32>( vec2<i32>( floor( gp ) ), i32( floor( gz ) ) );
	let gf = vec3<f32>( gp - floor( gp ), gz - floor( gz ) );
	var acc = vec2<f32>( 0.0 );
	for ( var k = 0; k < 8; k++ ) {
		let d = vec3<i32>( k & 1, ( k >> 1u ) & 1, k >> 2u );
		let wv = select( 1.0 - gf, gf, d == vec3<i32>( 1 ) );
		let c = min( g0 + d, vec3<i32>( cs - 1, 31 ) );
		acc += leGrid[ ( c.y * cs.x + c.x ) * ${z} + c.z ] * ( wv.x * wv.y * wv.z );
	}

	let bilateral = select( acc.x / acc.y, blurred, acc.y * ${R}.0 < 1e-3 );
	let base = mix( bilateral, blurred, le[ 3 ].x ) + logExposure;
	let y = logL + logExposure;
	let contrast = select( le[ 2 ].z, le[ 2 ].y, base > le[ 3 ].y );
	return exp2( le[ 3 ].y + ( base - le[ 3 ].y ) * contrast + ( y - base ) * le[ 2 ].w - y );
}
`, re = class extends e {
	constructor(e, t = {}) {
		super("LocalExposure", {
			...t,
			executionMode: n.ALWAYS
		}), this.renderer = e, this.highlightContrast = t.highlightContrast ?? I.localExposureHighlightContrast, this.shadowContrast = t.shadowContrast ?? I.localExposureShadowContrast, this.detailStrength = t.detailStrength ?? I.localExposureDetailStrength, this.onChange = null, this._grid = d(X * X * z, "vec2"), this._blur = d(Z * Z, "float"), this._blurSource = d(Z * Z, "vec2"), this._blurTmp = d(Z * Z, "vec2"), this._inputNode = new r(), this._widthU = A(1, "int"), this._heightU = A(1, "int"), this._cellsXU = A(1, "int"), this._blurWU = A(1, "int"), this._blurHU = A(1, "int"), this._radiusU = A(1), this._logExposureU = A(0), this._sceneOnlyU = A(0, "int"), this._p = [
			new i(),
			new i(),
			new i(),
			new i()
		].map((e) => A(e)), this._params = /* @__PURE__ */ new Float32Array(16), this._kernels = [
			this._buildGridKernel(),
			this._buildBlurSourceKernel(),
			this._buildBlurKernel(this._blurSource, this._blurTmp, !0),
			this._buildBlurKernel(this._blurTmp, this._blur, !1)
		], this._built = !1, this._restarts = 0, this._builtAt = {
			restarts: -1,
			samples: -1
		}, this._stale = !1, this._paramsBuffer = null, this._disposed = !1;
	}
	_buildGridKernel() {
		let e = this._inputNode, t = this._grid, n = this._widthU, r = this._heightU, i = this._cellsXU, d = this._logExposureU, p = this._sceneOnlyU.greaterThan(v(0)), m = M(...Q, 0).xyz;
		return a(() => {
			let a = b.y.mul(k(16)).add(b.x), w = N("uint", z).toAtomic(), E = N("uint", z).toAtomic();
			o(a.lessThan(k(z)), () => {
				u(w.element(a), k(0)), u(E.element(a), k(0));
			}), P();
			let O = v(F.x).mul(v(L)).add(v(b.x).mul(v(8))), A = v(F.y).mul(v(L)).add(v(b.y).mul(v(8)));
			s({
				start: v(0),
				end: v(8),
				type: "int",
				condition: "<",
				update: 2,
				name: "ty"
			}, ({ ty: t }) => {
				s({
					start: v(0),
					end: v(8),
					type: "int",
					condition: "<",
					update: 2,
					name: "tx"
				}, ({ tx: i }) => {
					let a = O.add(i), s = A.add(t);
					o(a.lessThan(n).and(s.lessThan(r)), () => {
						let t = C(a.add(v(1)), n.sub(v(1))), i = C(s.add(v(1)), r.sub(v(1))), l = D(e, y(a, s)).toVar(), u = D(e, y(t, s)).toVar(), b = D(e, y(a, i)).toVar(), O = D(e, y(t, i)).toVar(), A = (e) => T(p.and(e.w.lessThan(J)), h(0), h(1)), j = A(l), M = A(u), N = A(b), P = A(O), F = j.add(M).add(N).add(P).toVar(), I = f(l.xyz, m).mul(j).add(f(u.xyz, m).mul(M)).add(f(b.xyz, m).mul(N)).add(f(O.xyz, m).mul(P)).div(S(F, 1e-6)).toVar(), L = F.mul(.25).toVar();
						o(g(I).bitAnd(k(2139095040)).notEqual(k(2139095040)).and(F.greaterThan(0)), () => {
							let e = x(S(I, Y)).clamp(V, H).toVar(), t = e.add(d).sub(B).div(32).clamp(0, 1).mul(31).toVar(), n = k(_(t)).min(k(31)), r = n.add(k(1)).min(k(31)), i = t.sub(_(t)).mul(L), a = h(1).sub(t.sub(_(t))).mul(L), o = e.sub(V).mul(U);
							c(w.element(n), k(o.mul(a).add(.5))), c(E.element(n), k(a.mul(U).add(.5))), c(w.element(r), k(o.mul(i).add(.5))), c(E.element(r), k(i.mul(U).add(.5)));
						});
					});
				});
			}), P(), o(a.lessThan(k(z)), () => {
				let e = h(l(E.element(a))).div(U), n = h(l(w.element(a))).div(U).add(e.mul(V)), r = k(F.y).mul(k(i)).add(k(F.x));
				t.element(r.mul(k(z)).add(a)).assign(j(n, e).div(R));
			});
		})().compute([
			1,
			1,
			1
		], [
			16,
			16,
			1
		]);
	}
	_buildBlurSourceKernel() {
		let e = this._inputNode, t = this._blurSource, n = this._widthU, r = this._heightU, i = this._blurWU, c = this._sceneOnlyU.greaterThan(v(0)), l = M(...Q, 0).xyz;
		return a(() => {
			let a = b.y.mul(k(8)).add(b.x), u = v(F.x).mul(v(W)), d = v(F.y).mul(v(W)), p = h(0).toVar(), m = h(0).toVar(), _ = h(0).toVar();
			s({
				start: v(b.y),
				end: v(W),
				type: "int",
				condition: "<",
				update: 8,
				name: "by"
			}, ({ by: t }) => {
				s({
					start: v(b.x),
					end: v(W),
					type: "int",
					condition: "<",
					update: 8,
					name: "bx"
				}, ({ bx: i }) => {
					let a = u.add(i), s = d.add(t);
					o(a.lessThan(n).and(s.lessThan(r)), () => {
						let t = D(e, y(a, s)).toVar(), n = f(t.xyz, l).toVar(), r = g(n).bitAnd(k(2139095040)).notEqual(k(2139095040)), i = T(c.and(t.w.lessThan(J)), h(0), h(1));
						p.addAssign(T(r, n.max(0).mul(i), h(0))), m.addAssign(T(r, i, h(0))), _.addAssign(T(r, h(1), h(0)));
					});
				});
			});
			let C = N("float", 64), w = N("float", 64), E = N("float", 64);
			C.element(a).assign(p), w.element(a).assign(m), E.element(a).assign(_), P();
			for (let e = 32; e > 0; e >>= 1) o(a.lessThan(k(e)), () => {
				C.element(a).addAssign(C.element(a.add(k(e)))), w.element(a).addAssign(w.element(a.add(k(e)))), E.element(a).addAssign(E.element(a.add(k(e))));
			}), P();
			o(a.equal(k(0)), () => {
				let e = C.element(k(0)).div(S(w.element(k(0)), 1)), n = x(S(e, Y)).clamp(V, H), r = T(c, w.element(k(0)).div(S(E.element(k(0)), 1)), h(1)).toVar();
				t.element(k(v(F.y).mul(i).add(v(F.x)))).assign(j(n.mul(r), r));
			});
		})().compute([
			1,
			1,
			1
		], [
			8,
			8,
			1
		]);
	}
	_buildBlurKernel(e, t, n) {
		let r = this._blurWU, i = this._blurHU, c = this._radiusU;
		return a(() => {
			let a = v(F.x).mul(v(8)).add(v(b.x)), l = v(F.y).mul(v(8)).add(v(b.y));
			o(a.lessThan(r).and(l.lessThan(i)), () => {
				let u = n ? r : i, d = n ? a : l, f = v(c.ceil()), m = j(0).toVar(), g = h(0).toVar();
				s({
					start: f.negate(),
					end: f.add(v(1)),
					type: "int",
					condition: "<",
					name: "o"
				}, ({ o: t }) => {
					let i = h(t).div(c), s = p(i.mul(i).mul(-16.7)), f = u.mul(v(2)), _ = d.add(t).mod(f).add(f).mod(f).toVar();
					o(_.greaterThanEqual(u), () => {
						_.assign(f.sub(_).sub(v(1)));
					});
					let y = n ? l.mul(r).add(_) : _.mul(r).add(a);
					m.addAssign(e.element(k(y)).mul(s)), g.addAssign(s);
				});
				let _ = m.div(g).toVar();
				t.element(k(l.mul(r).add(a))).assign(n ? _ : _.x.div(S(_.y, 1e-30)));
			});
		})().compute([
			1,
			1,
			1
		], [
			8,
			8,
			1
		]);
	}
	setupEventListeners() {
		this.on("pipeline:reset", () => this._restarts++);
	}
	render(e) {
		if (!this.enabled) return;
		let t = e.getState("pathtracer:samples") ?? 0, n = this._builtAt;
		(this._stale || !this._built || n.restarts !== this._restarts || t - n.samples >= ee(t)) && this.build(e);
	}
	build(e = this.context) {
		let t = e?.getTexture("pathtracer:color"), n = t?.image?.width | 0, r = t?.image?.height | 0;
		if (!t || n < 1 || r < 1 || this._disposed) return !1;
		this._builtAt.restarts = this._restarts, this._builtAt.samples = e.getState("pathtracer:samples") ?? 0, this._stale = !1;
		let i = Math.min(X, Math.ceil(n / L)), a = Math.min(X, Math.ceil(r / L)), o = Math.min(Z, Math.ceil(n / W)), s = Math.min(Z, Math.ceil(r / W)), c = Math.log2(Math.max(this.renderer.toneMappingExposure, 1e-6));
		return this._inputNode.value = t, this._widthU.value = n, this._heightU.value = r, this._cellsXU.value = i, this._blurWU.value = o, this._blurHU.value = s, this._radiusU.value = Math.max(1, K / 100 * o), this._logExposureU.value = c, this._sceneOnlyU.value = +(e.getState("pathtracer:backdrop") === "color"), this._kernels[0].dispatchSize = [
			i,
			a,
			1
		], this._kernels[1].dispatchSize = [
			o,
			s,
			1
		], this._kernels[2].dispatchSize = this._kernels[3].dispatchSize = [
			Math.ceil(o / 8),
			Math.ceil(s / 8),
			1
		], this.renderer.compute(this._kernels), this._params.set([
			n / L,
			r / L,
			n / W,
			r / W,
			i,
			a,
			o,
			s,
			c
		], 0), this._built = !0, this._writeParams(), !0;
	}
	_writeParams() {
		let e = this._params;
		e[9] = this.highlightContrast, e[10] = this.shadowContrast, e[11] = this.detailStrength, e[12] = G, e[13] = q;
		for (let t = 0; t < 4; t++) this._p[t].value.fromArray(e, t * 4);
		this.onChange?.();
	}
	get wantsBuild() {
		return this.enabled && (this._stale || !this._built);
	}
	updateParameters(e) {
		for (let t of [
			"highlightContrast",
			"shadowContrast",
			"detailStrength"
		]) e[t] !== void 0 && (this[t] = e[t]);
		this._writeParams();
	}
	setEnabled(e) {
		this.enabled !== e && (this.enabled = e, this._stale = !0, this.onChange?.());
	}
	gainNode(e, t) {
		let n = E(this._grid.value, "vec2", X * X * z).toReadOnly(), r = E(this._blur.value, "float", Z * Z).toReadOnly(), [i, o, s, c] = this._p;
		return a(([e, t]) => {
			let a = x(S(f(e, M(...Q, 0).xyz), Y)).min(H).toVar(), l = x(O).toVar(), u = y(o.zw), d = t.mul(i.zw).sub(.5).clamp(j(0), j(u.sub(v(1)))).toVar(), p = y(_(d)).toVar(), h = p.add(v(1)).min(u.sub(v(1))).toVar(), g = d.sub(_(d)).toVar(), b = (e, t) => r.element(k(t.mul(u.x).add(e))), C = w(w(b(p.x, p.y), b(h.x, p.y), g.x), w(b(p.x, h.y), b(h.x, h.y), g.x), g.y).toVar(), E = y(o.xy), D = t.mul(i.xy).sub(.5).clamp(j(0), j(E.sub(v(1)))).toVar(), A = a.add(s.x).sub(B).div(32).clamp(0, 1).mul(31).toVar(), N = v(_(D.x)), P = v(_(D.y)), F = v(_(A)), I = D.x.sub(_(D.x)), L = D.y.sub(_(D.y)), V = A.sub(_(A)), U = j(0).toVar();
			for (let e = 0; e < 8; e++) {
				let t = e & 1, r = e >> 1 & 1, i = e >> 2, a = (t ? I : I.oneMinus()).mul(r ? L : L.oneMinus()).mul(i ? V : V.oneMinus()), o = N.add(v(t)).min(E.x.sub(v(1))), s = P.add(v(r)).min(E.y.sub(v(1))), c = F.add(v(i)).min(v(31));
				U.addAssign(n.element(k(s.mul(E.x).add(o).mul(v(z)).add(c))).mul(a));
			}
			let W = T(U.y.mul(R).lessThan(.001), C, U.x.div(U.y)), G = w(W, C, c.x).add(l).toVar(), K = a.add(l), q = T(G.greaterThan(c.y), s.y, s.z);
			return m(c.y.add(G.sub(c.y).mul(q)).add(K.sub(G).mul(s.w)).sub(K));
		})(e, t);
	}
	toneGain() {
		if (!this.enabled || !this._built) return null;
		let e = this.renderer.backend, t = e.get(this._grid.value)?.buffer, n = e.get(this._blur.value)?.buffer;
		if (!t || !n) return null;
		this._paramsBuffer ??= e.device.createBuffer({
			label: "local-exposure-params",
			size: 64,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		}), e.device.queue.writeBuffer(this._paramsBuffer, 0, this._params);
		let r = this._params.slice(), i = () => Promise.all([this.renderer.getArrayBufferAsync(this._grid.value), this.renderer.getArrayBufferAsync(this._blur.value)]);
		return {
			key: "local-exposure",
			wgsl: ne,
			device: e.device,
			entries: [
				{
					binding: 0,
					resource: { buffer: t }
				},
				{
					binding: 1,
					resource: { buffer: n }
				},
				{
					binding: 2,
					resource: { buffer: this._paramsBuffer }
				}
			],
			cpu: async () => {
				let [e, t] = await i(), n = new Float32Array(e), a = new Float32Array(t);
				return (e, t, i, o) => te(r, n, a, e, t, i, o);
			},
			copyTo: async (e) => {
				let [t, n] = await i(), a = [
					[t, GPUBufferUsage.STORAGE],
					[n, GPUBufferUsage.STORAGE],
					[r, GPUBufferUsage.UNIFORM]
				].map(([t, n]) => {
					let r = e.createBuffer({
						label: "local-exposure-copy",
						size: t.byteLength,
						usage: n | GPUBufferUsage.COPY_DST
					});
					return e.queue.writeBuffer(r, 0, t), r;
				});
				return {
					key: "local-exposure",
					wgsl: ne,
					device: e,
					entries: a.map((e, t) => ({
						binding: t,
						resource: { buffer: e }
					})),
					destroy: () => a.forEach((e) => e.destroy())
				};
			}
		};
	}
	reset() {}
	setSize() {}
	dispose() {
		this._disposed = !0, this.onChange = null;
		for (let e of this._kernels) e.dispose();
		this._inputNode.dispose(), this._paramsBuffer?.destroy(), this._paramsBuffer = null;
	}
};
export { re as n, I as t };
