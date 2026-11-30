import { D as e, L as t, dt as n, ft as r, jt as i, mt as a, st as o } from "./SolarLimb-Bc3DI9x6.js";
import { Jt as s, Qt as c, Yt as l, bn as u } from "./CompactKernel-eY4XJwI_.js";
import { C as d, D as f, O as p, S as m, T as h } from "./ImageMath-kahPeR_F.js";
import { StorageBufferAttribute as g } from "three/webgpu";
import { Matrix4 as _ } from "three";
import { Break as v, Fn as y, If as b, Loop as x, dot as S, float as C, int as w, length as T, localId as E, normalize as D, select as O, storage as k, uniform as A, vec2 as j, vec3 as M, workgroupId as N } from "three/tsl";
// src/shaders/kernels/DepthPass.js
var P = 1e10, F = 8, I = 16, L = class {
	constructor(e) {
		this.renderer = e, this.cameraWorldMatrix = A(new _(), "mat4"), this.cameraProjectionMatrixInverse = A(new _(), "mat4"), this.cameraRay = h(), this.width = A(1), this.height = A(1);
	}
	async read(e) {
		let t = e.sceneStorageNodes?.(), n = e.materialData?.materialStorageAttr;
		if (!t || !n) return null;
		let { width: r, height: a } = e;
		this.width.value = r, this.height.value = a, this.cameraWorldMatrix.value.copy(e.uniforms.get("cameraWorldMatrix").value), this.cameraProjectionMatrixInverse.value.copy(e.uniforms.get("cameraProjectionMatrixInverse").value), this.cameraRay.sync(e.uniforms);
		let o = new g(new Float32Array(r * a), 1), c = e.materialData.srgbBuckets ?? [], l = {
			srgbBuckets: s(c),
			linearBuckets: s(null),
			shadowAlbedoMaps: null,
			goboMaps: null,
			iesProfiles: null,
			alphaShadows: null
		}, u = i(this._kernel(t, k(n, "vec4", n.count).toReadOnly(), k(o, "float", r * a)), l).compute([
			Math.ceil(r / F),
			Math.ceil(a / F),
			1
		], [
			F,
			F,
			1
		]);
		try {
			return p.canCompileInBackground && await this.renderer.compileComputeAsync(u), this.renderer.compute(u), new Float32Array(await this.renderer.getArrayBufferAsync(o));
		} finally {
			u.dispose(), o?.dispose();
			for (let e of [...l.srgbBuckets, ...l.linearBuckets]) c.includes(e.value) || e.value.dispose();
		}
	}
	_kernel({ bvh: i, triangles: s }, p, h) {
		let { width: g, height: _, cameraRay: k } = this, A = f(k.cameraProjection);
		return y(([f, y]) => {
			let L = w(N.x).mul(F).add(w(E.x)), R = w(N.y).mul(F).add(w(E.y));
			b(L.lessThan(w(g)).and(R.lessThan(w(_))), () => {
				let E = j(C(L).add(.5).div(g), C(R).add(.5).div(_)), N = d(E, f, y, k), F = N.direction.toVar(), z = m(F, k.clipStart, f, k.cameraProjection), B = N.origin.add(F.mul(z)).toVar(), V = M(f[3]).toVar(), H = D(M(f[2])).negate().toVar(), U = C(P).toVar();
				x(I, () => {
					let d = o.wrap(u(n({
						origin: B,
						direction: F
					}), i, s)).toVar();
					b(d.didHit.not(), () => {
						v();
					});
					let f = r.wrap(e(d.materialIndex, p)).toVar(), m = C(0).toVar();
					b(f.alphaMode.notEqual(w(0)), () => {
						let e = a.wrap(l(d.uv, f)).toVar(), t = c(f, e).a.mul(f.opacity), n = O(f.alphaMode.equal(w(1)).and(f.alphaTest.greaterThan(0)), f.alphaTest, C(.5));
						m.assign(O(t.lessThan(n), C(1), C(0)));
					}), b(m.equal(0), () => {
						let e = d.hitPoint.sub(V);
						U.assign(O(A, T(e), S(e, H))), v();
					}), B.assign(t(d.hitPoint, F));
				}), h.element(R.mul(w(g)).add(L)).assign(U);
			});
		})(this.cameraWorldMatrix, this.cameraProjectionMatrixInverse);
	}
};
export { L as DepthPass };
