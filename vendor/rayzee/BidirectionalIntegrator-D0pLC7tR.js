import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { Ct as t, D as n, F as r, L as i, Nt as a, U as o, Z as s, c, d as l, f as u, ft as d, ht as f, l as p, ot as m, ut as h } from "./SolarLimb-Bc3DI9x6.js";
import { $ as ee, $t as te, A as g, At as _, Br as v, Cn as y, Cr as b, Ct as ne, Dt as re, En as x, Et as S, F as ie, Gn as ae, Gr as oe, Gt as C, Hr as w, It as se, Kr as ce, Kt as T, M as E, Mt as le, Nt as ue, Or as de, Ot as fe, P as pe, Pn as me, Pr as D, Pt as O, Sr as he, St as ge, Ur as _e, Xt as k, _ as ve, _t as ye, br as be, c as A, cr as xe, ct as Se, dr as j, et as Ce, g as we, gr as Te, h as M, hn as Ee, in as N, ir as De, it as Oe, j as P, k as ke, kn as F, l as I, ln as Ae, lr as L, lt as je, mn as Me, nr as Ne, r as Pe, rt as Fe, st as Ie, ur as Le, vn as Re, vt as ze, wn as Be, wr as Ve, wt as He, x as R, xr as Ue, xt as We, yr as Ge, zr as Ke } from "./CompactKernel-eY4XJwI_.js";
import { o as qe } from "./TextureBuckets-Dg5JYo4K.js";
import { r as Je } from "./BufferLayout-BuAcRLUv.js";
import { DataTexture as Ye, FloatType as Xe, RedFormat as Ze, Vector3 as Qe } from "three";
import { Break as $e, Fn as et, If as z, Loop as tt, Return as B, abs as V, atomicAdd as nt, atomicFunc as rt, atomicLoad as it, atomicStore as at, bool as ot, cos as st, cross as ct, dot as H, exp2 as lt, float as U, floor as ut, instanceIndex as dt, int as W, ivec2 as ft, ivec3 as pt, length as mt, localId as ht, log2 as gt, max as G, min as _t, mix as vt, normalize as yt, sampler as bt, select as K, sin as xt, sqrt as St, storage as Ct, texture as wt, uint as q, uniform as J, uniformArray as Tt, vec2 as Et, vec3 as Y, vec4 as Dt, workgroupId as Ot } from "three/tsl";
// src/addons/bidirectional/BidirectionalLamps.js
var kt = /* @__PURE__ */ e({
	LampPick: () => At,
	areaLightDirectPdfW: () => zt,
	directionalConeSolidAngle: () => Rt,
	lampCount: () => jt,
	lampPickPdf: () => It,
	pickLamp: () => Ft,
	spotConeSolidAngle: () => Lt
}), At = f({
	kind: "int",
	index: "int",
	pdf: "float",
	total: "float"
}), jt = (e) => e.numDirectional.add(e.numArea).add(e.numPoint).add(e.numSpot), Mt = (e, t) => K(t.lessThan(e.numDirectional), W(0), K(t.lessThan(e.numDirectional.add(e.numArea)), W(1), K(t.lessThan(e.numDirectional.add(e.numArea).add(e.numPoint)), W(2), W(3)))), Nt = (e, t) => K(t.equal(W(0)), W(0), K(t.equal(W(1)), e.numDirectional, K(t.equal(W(2)), e.numDirectional.add(e.numArea), e.numDirectional.add(e.numArea).add(e.numPoint)))), Pt = (e, t, n, r, i) => {
	let a = (e, t, n) => z(t.greaterThan(W(0)), () => {
		tt({
			start: W(0),
			end: t,
			type: "int",
			condition: "<"
		}, ({ i: t }) => {
			i(W(e), t, n(t).toVar());
		});
	});
	a(0, e.numDirectional, (t) => ke(ze.wrap(He(e.directional, t)), n, r, W(0))), a(1, e.numArea, (i) => {
		let a = ye.wrap(ne(e.area, i));
		return K(a.intensity.greaterThan(0), E(a, t, n, r), U(0));
	}), a(2, e.numPoint, (i) => g(We.wrap(S(e.point, i)), t, n, r)), a(3, e.numSpot, (i) => P(ge.wrap(fe(e.spot, i)), t, n, r));
};
function Ft(e, t, n, r, i, a) {
	let o = W(-1).toVar(), s = W(-1).toVar(), c = U(0).toVar(), l = U(0).toVar();
	Pt(e, t, n, r, (t, n, r) => {
		l.addAssign(r), z(r.greaterThan(0).and(a(W(Ke + 64).add(Nt(e, t)).add(n)).mul(l).lessThan(r)), () => {
			o.assign(t), s.assign(n), c.assign(r);
		});
	});
	let u = jt(e).toVar(), d = c.div(G(l, 1e-10)).toVar();
	return z(l.lessThanEqual(0), () => {
		let t = _t(W(i.mul(U(u))), u.sub(W(1))).toVar();
		o.assign(Mt(e, t)), s.assign(t.sub(Nt(e, o))), d.assign(U(1).div(G(U(u), 1)));
	}), At({
		kind: o,
		index: s,
		pdf: d,
		total: l
	});
}
function It(e, t, n, r, i, a) {
	let o = U(0).toVar(), s = U(0).toVar();
	return Pt(e, r, i, a, (e, r, i) => {
		o.addAssign(i), z(e.equal(t).and(r.equal(n)), () => {
			s.assign(i);
		});
	}), K(o.greaterThan(0), s.div(o), U(1).div(G(U(jt(e)), 1)));
}
var Lt = (e) => U(2 * p).mul(G(U(1).sub(st(e.angle)), 1e-10)), Rt = (e) => U(2 * p).mul(G(U(1).sub(st(e.angle.mul(.5))), 1e-10)), zt = (e, t, n, r) => {
	let i = e.position.sub(e.u).sub(e.v), a = O(t, i, e.u.mul(2), e.v.mul(2)).toVar();
	return K(e.shape.lessThan(.5).and(a.greaterThan(1e-5)), U(1).div(a), n.mul(n).div(G(e.area.mul(G(r, .001)), 1e-10)));
}, Bt = /* @__PURE__ */ e({
	DIM_CONNECT_PATH: () => 16,
	DIM_CONNECT_VERTEX: () => 17,
	DIM_EMIT: () => X,
	LIGHT_PIXEL_ROW_OFFSET: () => Vt,
	PASS_TAG_BIT: () => Wt,
	SOURCE: () => ln,
	SPLAT_MAX: () => Ut,
	SPLAT_SCALE: () => Ht,
	STRATEGY: () => rn,
	STRATEGY_ALONE: () => 8,
	cameraMerges: () => en,
	emitterAreaPdf: () => sn,
	emitterSideProbability: () => on,
	facingSide: () => hn,
	lampSource: () => dn,
	lightEndCosine: () => gn,
	lightPathPixel: () => Kt,
	mergeEta: () => Qt,
	mergeRadiusAt: () => Zt,
	mergeVmAt: () => $t,
	mis: () => Q,
	misMergePartial: () => tn,
	misOnHit: () => qt,
	misOnScatter: () => Yt,
	misOnSpecular: () => Jt,
	misPartial: () => Xt,
	misWeight: () => nn,
	resolveSurfaceMaterial: () => mn,
	sourceLampIndex: () => pn,
	sourceLampType: () => fn,
	sourcePick: () => un,
	strategyWeight: () => an,
	sunEmissionPdf: () => cn
}), X = Ke + 2048, Vt = 65536, Ht = 16384, Ut = 4096, Wt = 2147483648, Gt = 1e30, Z = (e) => K(e.equal(e), e, U(0)).clamp(0, Gt), Kt = (e, t) => {
	let n = q(t.x);
	return Et(U(q(e).mod(n)).add(.5), U(q(e).div(n).add(q(Vt))).add(.5));
}, Q = (e) => e.mul(e), qt = (e, t, n) => {
	let r = G(n, 1e-6);
	e.dVCM.assign(Z(e.dVCM.mul(Q(t.mul(t).div(r))))), e.dVC.assign(Z(e.dVC.div(Q(r))));
}, Jt = (e, t) => {
	e.dVC.assign(Z(e.dVC.mul(Q(t)))), e.dVCM.assign(0);
}, Yt = (e, t, n, r) => {
	let i = G(n, 1e-12), a = e.dVC.mul(Q(r)).add(e.dVCM);
	e.dVC.assign(Z(Q(t.div(i)).mul(Z(e.vm ? a.add(e.vm) : a)))), e.dVCM.assign(Z(Q(U(1).div(i))));
}, Xt = (e, t, n) => {
	let r = t.dVCM.add(t.dVC.mul(Q(n)));
	return Z(Z(Q(e)).mul(Z(t.vm ? r.add(t.vm) : r)));
}, Zt = (e, t) => G(e.mergeConst.add(e.mergeSlope.mul(mt(t.sub(e.cameraPosition)))), e.mergeMin), Qt = (e, t) => t.mul(t).mul(Math.PI).mul(U(e.lightPaths)), $t = (e, t) => {
	let n = Qt(e, Zt(e, t)).mul(e.mergeTrust);
	return n.mul(n);
}, en = (e, t) => W(e).greaterThan(W(0)).or(t.lessThanEqual(0)), tn = (e, t, n) => Z(Z(e.dVCM.add(e.dVC.mul(Q(t)))).mul(n)), nn = (e, t) => U(1).div(U(1).add(Z(e)).add(Z(t))), rn = {
	ALL: 0,
	HIT: 1,
	NEE: 2,
	CONNECT: 3,
	LIGHT_TRACE: 4,
	MERGE: 5
}, an = (e, t, n, r = U(1)) => K(e.equal(q(rn.ALL)).or(e.equal(q(t))), n, K(e.equal(q(t + 8)), r, U(0))), on = (e, t) => K(e.equal(W(2)), U(.5), K(e.equal(W(1)), K(t.lessThan(0), U(1), U(0)), K(t.greaterThan(0), U(1), U(0)))), sn = (e, t, n = 1) => G(H(e, l), 0).div(G(t, 1e-10)).mul(n), cn = (e, t, n) => e.sunPick.mul(n).div(G(t.y, 1e-30)), ln = {
	SUN: 0,
	EMITTERS: 1,
	ENVIRONMENT: 2,
	LAMPS: 3
}, un = (e, t) => {
	let n = W(t);
	return e.sourceCdf.element(n).sub(K(n.greaterThan(W(0)), e.sourceCdf.element(G(n.sub(W(1)), W(0))), U(0)));
}, dn = (e, t, n) => K(t.equal(W(0)), W(e.sourceOffsets[0]), K(t.equal(W(1)), W(e.sourceOffsets[1]), K(t.equal(W(2)), W(e.sourceOffsets[2]), W(e.sourceOffsets[3])))).add(n), fn = (e, t) => K(t.lessThan(W(e.sourceOffsets[1])), W(0), K(t.lessThan(W(e.sourceOffsets[2])), W(1), K(t.lessThan(W(e.sourceOffsets[3])), W(2), W(3)))), pn = (e, t, n) => t.sub(K(n.equal(W(0)), W(e.sourceOffsets[0]), K(n.equal(W(1)), W(e.sourceOffsets[1]), K(n.equal(W(2)), W(e.sourceOffsets[2]), W(e.sourceOffsets[3])))));
function mn(e, t, r, i) {
	let a = d.wrap(n(W(e), i)).toVar();
	a.normalMapIndex.assign(W(-1)), a.bumpMapIndex.assign(W(-1)), a.displacementMapIndex.assign(W(-1));
	let o = h.wrap(N(a, t, r, Dt(0), C)).toVar(), s = o.roughness.toVar();
	a.color.assign(o.albedo), a.metalness.assign(o.metalness.clamp(0, 1)), a.roughness.assign(o.roughness.clamp(c, 1)), a.sheenRoughness.assign(a.sheenRoughness.clamp(.05, 1));
	let l = k({
		uv: t,
		transform: a.albedoTransform
	}).toVar();
	z(a.anisotropyMapIndex.greaterThanEqual(W(0)), () => {
		let e = te(a, l).toVar();
		a.anisotropy.assign(e.x), a.anisotropyRotation.assign(e.y);
	});
	let u = m.wrap(T(a, l)).toVar();
	return a.transmission.assign(u.transmission), a.clearcoat.assign(u.clearcoat), a.clearcoatRoughness.assign(u.clearcoatRoughness), a.sheenColor.assign(u.sheenColor), a.sheenRoughness.assign(u.sheenRoughness), a.iridescence.assign(u.iridescence), a.iridescenceThicknessRange.assign(Et(a.iridescenceThicknessRange.x, u.iridescenceThickness)), a.specularIntensity.assign(u.specularIntensity), a.specularColor.assign(u.specularColor), a.diffuseTransmission.assign(u.diffuseTransmission), a.diffuseTransmissionColor.assign(u.diffuseTransmissionColor), a.diffuseRoughness.assign(u.diffuseRoughness), z(s.lessThan(c).and(a.anisotropy.equal(0)).and(a.clearcoat.equal(0)).and(a.transmission.equal(0)).and(a.subsurface.equal(0)), () => {
		a.roughness.assign(0);
	}), a;
}
var hn = (e, t, n) => K(n.diffuseTransmission.greaterThan(0).and(H(e, t).lessThan(0)), e.negate(), e), gn = (e, t, n, r) => V(H(e, t)).mul(V(H(r, n))).div(G(V(H(e, n)), 1e-4)), _n = 4, vn = 4096, yn = 4097, bn = Math.ceil(yn * 4 / 256) * 64, xn = .2, Sn = (e) => {
	let t = yt(ct(K(V(e.x).greaterThan(.9), Y(0, 1, 0), Y(1, 0, 0)), e)).toVar();
	return {
		u: t,
		v: ct(e, t).toVar()
	};
}, Cn = (e) => {
	let t = e.div(G(V(e.x).add(V(e.y)).add(V(e.z)), 1e-20)).toVar(), n = Et(t.x, t.z).toVar();
	z(t.y.lessThan(0), () => {
		n.assign(Et(U(1).sub(V(t.z)).mul(K(t.x.greaterThanEqual(0), 1, -1)), U(1).sub(V(t.x)).mul(K(t.z.greaterThanEqual(0), 1, -1))));
	});
	let r = ut(n.mul(.5).add(.5).mul(_n)).clamp(0, 3);
	return W(r.y).mul(_n).add(W(r.x));
}, wn = (e, t, n) => {
	let { u: r, v: i } = Sn(t), a = n.sub(e.sceneCenter);
	return Et(H(a, r), H(a, i)).div(e.sceneRadius);
}, Tn = (e) => {
	let t = e.mul(.5).add(.5).mul(64).toVar(), n = t.x.greaterThanEqual(0).and(t.y.greaterThanEqual(0)).and(t.x.lessThan(64)).and(t.y.lessThan(64));
	return K(n, W(t.y).mul(64).add(W(t.x)), W(-1));
}, En = (e, t, n) => e.guide.greaterThan(q(0)).and(t.load(ft(W(vn), n)).x.greaterThan(0)), Dn = (e, t, n, r) => {
	let i = wn(e, n, r).toVar(), a = e.sceneRadius.mul(e.sceneRadius).toVar(), o = K(H(i, i).lessThanEqual(1), U(1).div(G(a.mul(Math.PI), 1e-30)), U(0)).toVar(), s = Cn(n).toVar(), c = Tn(i).toVar(), l = (e) => t.load(ft(G(e, W(0)), s)).x, u = K(c.greaterThanEqual(W(0)), l(c).sub(K(c.greaterThan(W(0)), l(c.sub(W(1))), U(0))), U(0)).mul(vn / 4).div(G(a, 1e-30));
	return K(En(e, t, s), vt(u, o, xn), o);
}, On = (e, t, n, r, i) => {
	let { u: a, v: o } = Sn(n), s = Et(0).toVar(), c = Cn(n).toVar();
	return z(En(e, t, c).and(r.lessThan(.8)), () => {
		let e = r.div(.8).toVar(), n = W(0).toVar(), a = W(4095).toVar();
		tt(n.lessThan(a), () => {
			let r = n.add(a).div(2).toVar();
			z(t.load(ft(r, c)).x.lessThanEqual(e), () => {
				n.assign(r.add(1));
			}).Else(() => {
				a.assign(r);
			});
		});
		let o = Et(U(n.mod(W(64))), U(n.div(W(64))));
		s.assign(o.add(i).div(64).mul(2).sub(1));
	}).Else(() => {
		let e = St(i.x), t = i.y.mul(2 * Math.PI);
		s.assign(Et(e.mul(st(t)), e.mul(xt(t))));
	}), e.sceneCenter.add(n.mul(e.sceneRadius)).add(a.mul(s.x).add(o.mul(s.y)).mul(e.sceneRadius));
}, kn = (e, t, n, r) => {
	let i = Tn(wn(t, n, r)).toVar();
	z(t.guideLearning.greaterThan(q(0)).and(i.greaterThanEqual(W(0))), () => {
		nt(e.element(q(y.GUIDE).add(q(Cn(n).mul(W(vn)).add(i)))), q(1));
	});
};
function An({ counters: e, out: t }) {
	return et(() => {
		let n = dt;
		z(n.greaterThanEqual(q(16)), () => {
			B();
		});
		let r = q(y.GUIDE).add(n.mul(q(vn))).toVar(), i = U(0).toVar();
		tt({
			start: W(0),
			end: W(vn),
			type: "int",
			condition: "<"
		}, ({ i: t }) => {
			i.addAssign(U(it(e.element(r.add(q(t))))));
		});
		let a = n.mul(q(bn)).toVar(), o = U(0).toVar();
		tt({
			start: W(0),
			end: W(vn),
			type: "int",
			condition: "<"
		}, ({ i: n }) => {
			o.addAssign(U(it(e.element(r.add(q(n)))))), t.element(a.add(q(n))).assign(K(i.greaterThan(0), K(n.equal(W(4095)), U(1), o.div(i)), U(0)));
		}), t.element(a.add(q(vn))).assign(i);
	})().compute(16, [16]);
}
function jn({ counters: e }) {
	return et(() => {
		z(dt.lessThan(q(Be)), () => {
			at(e.element(q(y.GUIDE).add(dt)), q(0));
		});
	})().compute(Be, [256]);
}
// src/addons/bidirectional/LightGenerateKernel.js
function Mn(e) {
	let { rayBufferRW: n, hitBufferRW: r, activeIndicesRW: a, counters: o, lightBuffer: c, triangleBuffer: l, bvhBuffer: u, emissiveTriangleCount: d, emissiveVec4Offset: f, emissiveTotalPower: p, emissiveBoost: m, sunDirection: h, sunRadiance: te, sunParams: g, environmentIntensity: ie, envTexture: ae, envCDFTexture: C, envMatrix: se, envResolution: T, directionalLightsBuffer: E, areaLightsBuffer: de, pointLightsBuffer: pe, spotLightsBuffer: me, bidirectional: D, resolution: O, frame: k, transmissiveBounces: A } = e, { lightPaths: xe } = D;
	return et((e) => {
		let j = dt;
		z(j.equal(q(0)), () => {
			at(o.element(q(y.ACTIVE_RAY_COUNT)), xe), at(o.element(q(y.ENTERING_COUNT)), xe);
		}), z(j.greaterThanEqual(xe), () => {
			B();
		}), a.element(j).assign(j);
		let M = Kt(j, O).toVar(), N = oe({ state: ce(v({
			pixelCoord: M,
			rayIndex: W(3),
			frame: k
		})) }).toVar(), De = Y(0).toVar(), P = Y(0, 1, 0).toVar(), ke = Y(0).toVar(), F = U(0).toVar(), I = U(0).toVar(), L = W(-1).toVar(), Ne = W(0).toVar(), Pe = U(1).toVar(), Le = ot(!1).toVar(), Be = w(M, W(0), W(X + 4), N, O, k).toVar(), R = W(0).toVar(), Ke = W(D.sourceCount - 1).toVar();
		tt(R.lessThan(Ke), () => {
			let e = R.add(Ke).div(2).toVar();
			z(D.sourceCdf.element(e).lessThanEqual(Be), () => {
				R.assign(e.add(1));
			}).Else(() => {
				Ke.assign(e);
			});
		});
		let qe = D.guideTexture, Je = (e) => {
			let t = On(D, qe, e, w(M, W(0), W(X + 7), N, O, k), _e(M, W(0), W(X + 6), N, O, k)).toVar();
			return {
				start: t,
				pdf: Dn(D, qe, e, t)
			};
		};
		z(R.equal(W(ln.SUN)), () => {
			let e = Se(h, g, _e(M, W(0), W(X + 5), N, O, k)).toVar(), t = je(e, h, te, g).mul(ie).toVar(), n = Je(e), r = cn(D, g, n.pdf).toVar();
			z(t.x.add(t.y).add(t.z).greaterThan(0).and(r.greaterThan(0)), () => {
				De.assign(n.start), P.assign(e.negate()), ke.assign(t.div(r)), F.assign(Q(U(1).div(g.y.mul(r)))), I.assign(Q(U(1).div(r))), Le.assign(!0);
			});
		}).ElseIf(R.equal(W(ln.EMITTERS)), () => {
			let n = Ce(c, f, d, w(M, W(0), W(X), N, O, k)).toVar(), r = f.add(n.mul(W(2))), a = c.element(r).toVar(), o = c.element(r.add(W(1))).toVar();
			L.assign(W(a.x)), Ne.assign(W(a.w));
			let h = ee.wrap(Oe(L, l, u, Ne)).toVar(), te = Ie(h.v0, h.v1, h.v2, _e(M, W(0), W(X + 1), N, O, k)).toVar(), g = yt(ct(h.v1.sub(h.v0), h.v2.sub(h.v0))).toVar(), _ = Re(s(l, L, 4).z).toVar(), v = _.equal(W(1)).or(_.equal(W(2)).and(w(M, W(0), W(X + 3), N, O, k).lessThan(.5))).toVar(), y = K(v, g.negate(), g).toVar();
			P.assign(Ae(y, _e(M, W(0), W(X + 2), N, O, k)));
			let b = H(P, y).toVar(), ne = (t(e) ? sn(o.xyz, p) : G(a.y, 0).div(G(p, 1e-10)).div(G(o.w, 1e-20))).mul(K(_.equal(W(2)), U(.5), U(1))).mul(D.emitterPick).toVar(), re = ne.mul(b).div(Math.PI).toVar();
			z(b.greaterThan(1e-6).and(re.greaterThan(0)), () => {
				De.assign(i(te, y));
				let n = t(e) ? o.xyz.mul(Fe(c, l, L, h.materialIndex, te, h.v0, h.v1, h.v2)) : o.xyz;
				ke.assign(n.mul(m).mul(Math.PI).div(ne)), F.assign(Q(U(1).div(re))), I.assign(Q(b.div(re))), Pe.assign(b), Le.assign(!0);
			});
		}).ElseIf(R.equal(W(ln.ENVIRONMENT)), () => {
			let e = Ee(C, se, T, _e(M, W(0), W(X + 5), N, O, k)), t = e.direction.toVar(), n = e.pdf.toVar(), r = Me({
				tex: ae,
				samp: bt(ae),
				direction: t,
				environmentMatrix: se,
				environmentIntensity: ie,
				enableEnvironmentLight: U(1)
			}).xyz.toVar(), i = Je(t), a = D.envPick.mul(n).mul(i.pdf).toVar();
			z(r.x.add(r.y).add(r.z).greaterThan(0).and(a.greaterThan(0)), () => {
				De.assign(i.start), P.assign(t.negate()), ke.assign(r.div(a)), F.assign(Q(n.div(a))), I.assign(Q(U(1).div(a))), L.assign(W(-1 - ln.ENVIRONMENT)), Le.assign(!0);
			});
		}).ElseIf(R.greaterThanEqual(W(ln.LAMPS)), () => {
			let e = un(D, R).toVar(), t = fn(D, R).toVar(), n = pn(D, R, t).toVar();
			L.assign(W(-1).sub(R));
			let r = U(0).toVar(), i = Y(0).toVar(), a = _e(M, W(0), W(X + 2), N, O, k).toVar();
			z(t.equal(W(0)), () => {
				let t = ze.wrap(He(E, n)), a = yt(t.direction).toVar();
				i.assign(t.color.mul(t.intensity)), r.assign(e), z(t.angle.greaterThan(0), () => {
					let e = Rt(t).toVar();
					a.assign(_(a, t.angle.mul(.5), _e(M, W(0), W(X + 5), N, O, k))), i.divAssign(e), r.divAssign(e);
				});
				let o = Je(a);
				r.mulAssign(o.pdf), De.assign(o.start), P.assign(a.negate());
			}).ElseIf(t.equal(W(1)), () => {
				let t = ye.wrap(ne(de, n)), o = t.shape.greaterThan(.5), s = _e(M, W(0), W(X + 1), N, O, k).toVar(), c = St(s.x), l = s.y.mul(2 * Math.PI);
				De.assign(t.position.add(t.u.mul(K(o, c.mul(st(l)), s.x.mul(2).sub(1)))).add(t.v.mul(K(o, c.mul(xt(l)), s.y.mul(2).sub(1))))), P.assign(Ae(t.normal, a));
				let u = H(P, t.normal).toVar();
				i.assign(K(t.area.greaterThan(0).and(u.greaterThan(1e-6)), we(t).mul(ve(u, t.spread)).mul(u), Y(0))), r.assign(e.div(G(t.area, 1e-20)).mul(u).div(Math.PI)), I.assign(Q(u.div(G(r, 1e-30))));
			}).ElseIf(t.equal(W(2)), () => {
				let t = We.wrap(S(pe, n));
				De.assign(t.position), P.assign(_(Y(0, 1, 0), U(Math.PI), a)), i.assign(t.color.mul(t.intensity)), r.assign(e.div(4 * Math.PI));
			}).Else(() => {
				let t = ge.wrap(fe(me, n));
				De.assign(t.position), P.assign(_(t.direction, t.angle, a));
				let o = P.negate();
				i.assign(t.color.mul(t.intensity).mul(re({
					coneCosine: st(t.angle),
					blend: t.penumbra,
					angleCosine: H(P, t.direction)
				})).mul(ue(t, o)).mul(le(t, o))), r.assign(e.div(Lt(t)));
			}), z(i.x.add(i.y).add(i.z).greaterThan(0).and(r.greaterThan(0)), () => {
				ke.assign(i.div(r)), F.assign(Q(U(1).div(r))), Le.assign(!0);
			});
		}), z(Le.not(), () => {
			be(n, j, P, q(0)), B();
		});
		let Ye = G(G(G(ke.x, ke.y), ke.z), 1e-20).toVar();
		Ue(n, j, De, W(0), W(0)), be(n, j, P, q(x.ACTIVE | x.REDIRECTED | x.LIGHT_PATH | x.LIGHT_EMITTED)), b(n, j, ke.div(Ye), U(0)), he(n, j, Dt(Y(0), U(1))), Ge(n, j, q(0), q(A), U(1), U(1), U(1)), Ve(r, j, N, F, I), Te(r, j, L, Ne, Pe, Ye);
	});
}
// src/addons/bidirectional/ConnectKernel.js
function Nn(e) {
	let { rayBufferRW: t, hitBufferRO: n, activeIndicesRO: a, counters: o, bvhBuffer: s, triangleBuffer: c, materialBuffer: l, resolution: d, frame: f, accumFrame: p, currentBounce: m, chunkRowBase: h, lightPaths: ee, slotsPerPath: te, lightTag: g, passTag: _, strategyView: v, maxBounceCount: b, globalIlluminationIntensity: ne, fireflyThreshold: re, mergeVm: x = null, diffuseTransmission: S = !0 } = e;
	return et(() => {
		let e = dt;
		z(e.greaterThanEqual(it(o.element(q(y.ENTERING_COUNT)))), () => {
			B();
		});
		let C = a.element(e).toVar(), ce = me(C);
		z(j(n, ce).notEqual(_), () => {
			B();
		});
		let T = Le(n, ce), E = {
			...T,
			vm: x ? K(en(T.extra, T.dVCM), x(T.position), U(0)) : null
		}, le = W(E.extra).add(W(1)).toVar(), ue = W(d.x), de = W(C).add(h.mul(ue)), fe = Et(U(de.mod(ue)).add(.5), U(de.div(ue)).add(.5)).toVar(), pe = W(m).mul(W(32)), D = oe({ state: De(n, C).bitXor(q(2654435769)) }).toVar(), O = w(fe, W(0), pe.add(W(16)), D, d, f).toVar(), ge = w(fe, W(0), pe.add(W(17)), D, d, f).toVar(), _e = _t(q(U(ee).mul(O)), ee.sub(q(1))).toVar().mul(te).toVar(), k = W(ae(n, F(_e), g)), ve = _t(k, W(b).add(W(1)).sub(le)).toVar();
		z(ve.lessThan(W(1)), () => {
			B();
		});
		let ye = _t(W(U(ve).mul(ge)), ve.sub(W(1))).toVar(), be = Le(n, F(_e.add(q(ye)))), A = {
			...be,
			vm: x?.(be.position) ?? null
		}, xe = A.position.sub(E.position).toVar(), Se = G(H(xe, xe), 1e-12).toVar(), Ce = xe.div(St(Se)).toVar(), we = H(Ce, E.N).toVar(), Te = H(Ce, E.facetN).toVar(), Ee = H(Ce, A.facetN).negate().toVar(), N = we.greaterThan(0).and(Te.greaterThan(0)).and(Ee.greaterThan(0)), Oe = we.lessThan(0).and(Te.lessThan(0)), P = Ee.lessThan(0), ke = S ? Oe.or(we.greaterThan(0).and(Te.greaterThan(0))).and(P.or(Ee.greaterThan(0))) : N;
		z(ke.not(), () => {
			B();
		});
		let I = mn(E.materialIndex, E.uv, E.N, l), Ae = mn(A.materialIndex, A.uv, A.N, l), L = Ce.negate();
		S && z(Oe.and(I.diffuseTransmission.lessThanEqual(0)).or(P.and(Ae.diffuseTransmission.lessThanEqual(0))), () => {
			B();
		});
		let je = (e) => S ? hn(E.N, e, I) : E.N, Me = (e) => S ? hn(A.N, e, Ae) : A.N, Pe = se(E.V, Ce, E.N, I).toVar(), Fe = se(L, A.V, Me(L), Ae).toVar(), Ie = (S ? V(we) : we).mul(gn(A.V, A.N, A.facetN, L)).div(Se), Re = R(E.V, Ce, E.N, I), ze = R(Ce, E.V, je(Ce), I), Be = R(A.V, L, A.N, Ae), Ve = R(L, A.V, Me(L), Ae), He = Xt(Re.mul(S ? V(Ee) : Ee).div(Se), A, Ve), Ue = Xt(Be.mul(S ? V(Te) : Te).div(Se), E, ze), We = le.add(ye).add(W(1)), Ge = an(v, rn.CONNECT, nn(He, Ue), U(1).div(U(We.sub(W(1))))), Ke = M(E.throughput.mul(Pe).mul(Fe).mul(A.throughput).mul(Ie.mul(Ge).mul(U(ve)).mul(ne)), U(We.sub(W(1))), re, W(p)).toVar();
		z(r(Ke).greaterThan(0), () => {
			let e = i(E.position, S ? K(Oe, E.facetN.negate(), E.facetN) : E.facetN).toVar(), n = i(A.position, S ? K(P, A.facetN.negate(), A.facetN) : A.facetN).sub(e).toVar(), r = mt(n).toVar(), a = ie(e, n.div(r), r.mul(u), s, c, l);
			z(a.greaterThan(0), () => {
				let e = Ne(t, C).toVar();
				he(t, C, Dt(e.xyz.add(Ke.mul(a)), e.w));
			});
		});
	});
}
var Pn = 4294967295, Fn = 1024, In = Math.log2(1.25), Ln = (e, t) => W(G(ut(gt(t.div(e.mergeMin)).div(In)), 0)), Rn = (e, t) => e.mergeMin.mul(lt(U(t.add(W(1))).mul(In))).mul(2).div(G(U(1).sub(e.mergeSlope), .5)), zn = (e, t, n) => q(t.x).mul(q(73856093)).bitXor(q(t.y).mul(q(19349663))).bitXor(q(t.z).mul(q(83492791))).bitXor(q(e).mul(q(2654435761))).bitAnd(n), Bn = (e, t) => {
	let n = Ln(e, Zt(e, t)).toVar();
	return {
		shell: n,
		cell: pt(ut(t.div(Rn(e, n)))).toVar()
	};
};
function Vn({ head: e, hashSize: t }) {
	return et(() => {
		z(dt.lessThan(q(t)), () => {
			at(e.element(dt), q(Pn));
		});
	})().compute(Math.ceil(t / 256) * 256, [256]);
}
function Hn({ hitBufferRW: e, head: t, bidirectional: n }) {
	let { lightPaths: r, slotsPerPath: i, lightTag: a, hashMask: o } = n;
	return et(() => {
		let s = dt.toVar();
		z(s.greaterThanEqual(r.mul(i)), () => {
			B();
		});
		let c = s.mod(i).toVar();
		z(c.greaterThanEqual(ae(e, F(s.sub(c)), a)), () => {
			B();
		});
		let l = F(s), { shell: u, cell: d } = Bn(n, L(e, l)), f = zn(u, d, o);
		de(e, l, rt("atomicExchange", t.element(f), s));
	});
}
function Un(e) {
	let { rayBufferRW: t, hitBufferRO: n, activeIndicesRO: i, counters: a, head: o, materialBuffer: s, bidirectional: c, maxBounceCount: l, globalIlluminationIntensity: u, fireflyThreshold: d, accumFrame: f, diffuseTransmission: p = !0 } = e, { passTag: m, slotsPerPath: h, strategyView: ee, hashMask: te } = c;
	return et(() => {
		let e = dt;
		z(e.greaterThanEqual(it(a.element(q(y.ENTERING_COUNT)))), () => {
			B();
		});
		let g = i.element(e).toVar(), _ = me(g);
		z(j(n, _).notEqual(m), () => {
			B();
		});
		let v = Le(n, _), b = W(v.extra).toVar();
		z(en(b, v.dVCM).not().and(ee.notEqual(q(rn.MERGE + 8))), () => {
			B();
		});
		let ne = W(l).add(W(1)).sub(b).toVar(), re = mn(v.materialIndex, v.uv, v.N, s), x = Y(0).toVar(), S = Zt(c, v.position).toVar(), ie = S.mul(S).toVar(), ae = Qt(c, S).toVar(), oe = ae.mul(c.mergeTrust), C = U(1).div(G(oe.mul(oe), 1e-30)).toVar(), w = mt(v.position.sub(c.cameraPosition)).toVar(), ce = Ln(c, G(c.mergeConst.add(c.mergeSlope.mul(G(w.sub(S), 0))), c.mergeMin)).toVar(), T = _t(Ln(c, c.mergeConst.add(c.mergeSlope.mul(w.add(S)))), ce.add(W(1))).toVar();
		tt({
			start: W(0),
			end: W(16),
			type: "int",
			condition: "<"
		}, ({ i: e }) => {
			let t = ce.add(e.shiftRight(W(3))).toVar();
			z(t.greaterThan(T), () => {
				$e();
			});
			let r = Rn(c, t).toVar(), i = e.bitAnd(W(7)), a = pt(ut(v.position.div(r).sub(.5))).add(pt(i.bitAnd(W(1)), i.shiftRight(W(1)).bitAnd(W(1)), i.shiftRight(W(2)))).toVar(), s = it(o.element(zn(t, a, te))).toVar(), l = W(0).toVar();
			tt(s.notEqual(q(Pn)).and(l.lessThan(W(Fn))), () => {
				let e = F(s), r = L(n, e).toVar(), i = r.sub(v.position), o = W(s.mod(h)).add(W(1)).toVar();
				z(H(i, i).lessThan(ie).and(o.lessThanEqual(ne)), () => {
					let i = Bn(c, r);
					z(i.shell.equal(t).and(i.cell.x.equal(a.x)).and(i.cell.y.equal(a.y)).and(i.cell.z.equal(a.z)), () => {
						let t = Le(n, e), r = H(t.V, v.N).toVar(), i = H(t.V, v.facetN).toVar(), a = r.greaterThan(0).and(i.greaterThan(0)), s = re.diffuseTransmission.greaterThan(0).and(r.lessThan(0)).and(i.lessThan(0));
						z(p ? a.or(s) : a, () => {
							let e = se(v.V, t.V, v.N, re), n = tn(t, R(v.V, t.V, v.N, re), C), a = p ? hn(v.N, t.V, re) : v.N, s = tn(v, R(t.V, v.V, a, re), C), c = b.add(o), l = an(ee, rn.MERGE, nn(n, s), U(1).div(U(c))), m = K(c.greaterThan(W(1)), u, U(1)), h = p ? V(r).div(G(V(i), 1e-4)) : r.div(G(i, 1e-4));
							x.addAssign(M(v.throughput.mul(e).mul(t.throughput).mul(l.mul(h).div(ae).mul(m)), U(c.sub(W(1))), d, W(f)));
						});
					});
				}), s.assign(xe(n, e)), l.addAssign(W(1));
			});
		}), z(r(x).greaterThan(0), () => {
			let e = Ne(t, g).toVar();
			he(t, g, Dt(e.xyz.add(x), e.w));
		});
	});
}
function Wn(e) {
	let { hitBufferRO: t, splatBuffer: n, bvhBuffer: r, triangleBuffer: a, materialBuffer: s, lightPaths: c, slotsPerPath: l, lightTag: d, strategyView: f, cameraPosition: p, cameraForward: m, cameraClipStart: h, cameraViewMatrix: ee, cameraProjectionMatrix: te, pixelArea: g, renderWidth: _, renderHeight: v, globalIlluminationIntensity: y, fireflyThreshold: b, accumFrame: ne, frame: re, diffuseTransmission: x = !0 } = e;
	return et(() => {
		let e = dt.toVar();
		z(e.greaterThanEqual(c.mul(l)), () => {
			B();
		});
		let S = e.mod(l).toVar(), ie = ae(t, F(e.sub(S)), d);
		z(S.greaterThanEqual(ie), () => {
			B();
		});
		let C = {
			...Le(t, F(e)),
			vm: null
		}, w = p.sub(C.position).toVar(), ce = G(H(w, w), 1e-12).toVar(), T = w.div(St(ce)).toVar(), E = H(T, C.facetN).toVar(), le = H(T, m).negate().toVar(), ue = E.lessThan(0), de = x ? K(ue, C.extra.bitAnd(q(2)), C.extra.bitAnd(q(1))).notEqual(q(0)) : C.extra.notEqual(q(0)), fe = h.div(G(le, 1e-6)).toVar();
		z((x ? E.equal(0) : E.lessThanEqual(0)).or(le.lessThanEqual(1e-6)).or(de).or(ce.lessThanEqual(fe.mul(fe))), () => {
			B();
		});
		let me = te.mul(ee.mul(Dt(C.position, 1))).toVar();
		z(me.w.lessThanEqual(0), () => {
			B();
		});
		let D = ut(me.x.div(me.w).mul(.5).add(.5).mul(U(_))).toVar(), O = ut(U(.5).sub(me.y.div(me.w).mul(.5)).mul(U(v))).toVar();
		z(D.lessThan(0).or(O.lessThan(0)).or(D.greaterThanEqual(U(_))).or(O.greaterThanEqual(U(v))), () => {
			B();
		});
		let he = mn(C.materialIndex, C.uv, C.N, s);
		x && z(ue.and(he.diffuseTransmission.lessThanEqual(0)), () => {
			B();
		});
		let ge = x ? hn(C.N, T, he) : C.N, _e = se(T, C.V, ge, he).toVar(), k = U(1).div(g.mul(le).mul(le).mul(le)).div(ce).toVar(), ve = Xt(k.mul(x ? V(E) : E).div(U(c)), C, R(T, C.V, ge, he)), ye = S.add(q(1)), be = U(1).toVar();
		z(ye.greaterThan(q(1)), () => {
			be.assign(y);
		});
		let A = M(C.throughput.mul(_e).mul(gn(C.V, C.N, C.facetN, T)).mul(k.div(U(c)).mul(an(f, rn.LIGHT_TRACE, nn(ve, U(0)))).mul(be)), U(S), b, W(ne)).toVar(), xe = i(C.position, x ? K(ue, C.facetN.negate(), C.facetN) : C.facetN).toVar(), Se = p.sub(xe).toVar(), j = mt(Se).toVar(), Ce = pe(xe, Se.div(j), j.sub(fe).mul(u), r, a, s);
		z(Ce.greaterThan(0), () => {
			let t = _t(o(A.mul(Ce)), Y(Ut)).mul(Ht).toVar(), r = U(oe({ state: e.bitXor(q(re).mul(q(2654435769))) }).shiftRight(q(8))).mul(1 / 16777216).toVar(), i = q(O).mul(q(_)).add(q(D)).mul(q(3)).toVar();
			nt(n.element(i), q(ut(t.x.add(r)))), nt(n.element(i.add(q(1))), q(ut(t.y.add(r)))), nt(n.element(i.add(q(2))), q(ut(t.z.add(r))));
		});
	});
}
function Gn(e) {
	let { rayBufferRW: t, splatBuffer: n, renderWidth: r, chunkRowBase: i, chunkRows: a } = e;
	return et(() => {
		let e = W(Ot.x).mul(16).add(W(ht.x)), o = W(Ot.y).mul(16).add(W(ht.y));
		z(e.lessThan(r).and(o.lessThan(a)), () => {
			let a = q(o.mul(r).add(e)), s = q(o.add(i).mul(r).add(e)).mul(q(3)).toVar(), c = it(n.element(s)).toVar(), l = it(n.element(s.add(q(1)))).toVar(), u = it(n.element(s.add(q(2)))).toVar();
			z(c.bitOr(l).bitOr(u).notEqual(q(0)), () => {
				at(n.element(s), q(0)), at(n.element(s.add(q(1))), q(0)), at(n.element(s.add(q(2))), q(0));
				let e = Ne(t, a).toVar();
				he(t, a, Dt(e.xyz.add(Y(U(c), U(l), U(u)).div(Ht)), e.w));
			});
		});
	});
}
// src/addons/bidirectional/BidirectionalIntegrator.js
var { PASS_TAG_BIT: Kn, STRATEGY: qn, STRATEGY_ALONE: Jn, SOURCE: $, mergeVmAt: Yn } = Bt, Xn = {
	...Bt,
	...kt,
	guidedDiscPdf: Dn,
	recordEscape: kn
}, Zn = 268435456, Qn = .05, $n = .5, er = (1 << 24) - 1, tr = 1, nr = .1, rr = .25, ir = class {
	constructor(e) {
		this.pt = e, this.bounceKernels = [
			"connect",
			"merge",
			"lightCopyback"
		], this.merging = !1, this._mergeRadius = tr, this._mergeRadiusUnits = "pixels", this._mergeHeadAttr = null, this._lightCacheSlots = 0, this._splatAttr = null, this._lightTag = 0, this._passTag = 0, this._lightTraced = !1, this._lastLightBounceCounts = null, this._lastLightBounceEnergy = null, this._lastLightCurveKey = null, this._lightCurveKey = null, this.uniforms = {
			lib: Xn,
			lightPaths: J(0, "uint"),
			slotsPerPath: J(1, "uint"),
			lightTag: J(1, "uint"),
			passTag: J(0, "uint"),
			lightTrace: J(0, "uint"),
			strategyView: J(0, "uint"),
			pixelArea: J(1, "float"),
			cameraPosition: J(new Qe(), "vec3"),
			cameraForward: J(new Qe(0, 0, -1), "vec3"),
			sunPick: J(0, "float"),
			emitterPick: J(0, "float"),
			envPick: J(0, "float"),
			envTable: J(0, "uint"),
			sourceCdf: Tt(new Float32Array($.LAMPS), "float"),
			sourceCount: $.LAMPS,
			sourceOffsets: [
				$.LAMPS,
				$.LAMPS,
				$.LAMPS,
				$.LAMPS
			],
			sceneCenter: J(new Qe(), "vec3"),
			sceneRadius: J(1, "float"),
			guide: J(0, "uint"),
			guideLearning: J(1, "uint"),
			guideTexture: null,
			merging: !1,
			mergeConst: J(0, "float"),
			mergeSlope: J(0, "float"),
			mergeMin: J(1, "float"),
			mergeTrust: J(rr, "float"),
			hashMask: J(0, "uint")
		}, this._lightGuiding = !0, this._guideTexture = null, this._guideBuildAttr = null, this._u32Views = /* @__PURE__ */ new WeakMap();
	}
	get name() {
		return this.merging ? "vcm" : "bidirectional";
	}
	select(e) {
		this.merging = e === "vcm", this.uniforms.merging = this.merging, this._lastLightCurveKey = null;
	}
	get hitStride() {
		return 7;
	}
	cacheBytes(e, t) {
		let n = Math.floor(Math.min(Zn, e * .45, t * .05) / 64) * 64;
		return this._lightCacheSlots = n / 64, n;
	}
	get lightVertices() {
		return this._lightCacheSlots;
	}
	beforeKernelBuild() {
		this._sizeSourceTable();
	}
	allocate(e) {
		(!this._splatAttr || this._splatAttr.count < e * 3) && (this._splatAttr?.dispose(), this._splatAttr = a(e * 3, 1, Uint32Array));
		let t = this.merging ? 2 ** Math.ceil(Math.log2(Math.max(this._lightCacheSlots, 1024))) : 0;
		this._mergeHeadAttr?.count !== t && (this._mergeHeadAttr?.dispose(), this._mergeHeadAttr = t > 0 ? a(t, 1, Uint32Array) : null), this.uniforms.hashMask.value = Math.max(t - 1, 0), this._guideTexture || (this._guideTexture = new Ye(null, yn, 16, Ze, Xe), this._guideTexture.source.dataReady = !1, this._guideTexture.needsUpdate = !0, this._guideBuildAttr = a(bn * 16, 1, Float32Array)), this.uniforms.guideTexture = wt(this._guideTexture), this.uniforms.guide.value = 0;
	}
	registerKernels(e) {
		let { km: t, qm: n, pb: r, counters: i, bounceCountsBuf: a, wfCurrentBounce: o, copyReadB: s, copyWriteA: c, maxRays: l, w: u, own: d, freshLight: f, freshTri: p, freshBvh: m, freshMat: h, freshEnvTex: ee, freshEnvCDF: te, materialLayers: g } = e, _ = g?.diffuseTransmission ?? !0, v = this.uniforms, y = n.MAX_BOUNCE_SNAPSHOTS, b = (e) => {
			let t = q(o).clamp(q(0), q(y - 1));
			I(i, a, t.add(q(2 * y)), t.add(q(3 * y)), e);
		};
		if (t.register("lightSnapshot", A({
			counters: i,
			record: b
		})().compute([
			1,
			1,
			1
		], [
			1,
			1,
			1
		])), t.register("lightCopyback", Pe({
			counters: i,
			survivors: s,
			activeIndicesRW: c,
			record: b
		})().compute([
			Math.ceil(l / 256),
			1,
			1
		], [
			256,
			1,
			1
		])), t.register("guideClear", jn({ counters: i })), t.register("guideBuild", An({
			counters: i,
			out: Ct(this._guideBuildAttr, "float")
		})), t.register("lightGenerate", d(Mn({
			rayBufferRW: r.rayBuffer.rw,
			hitBufferRW: r.hitBuffer.rw,
			activeIndicesRW: n.activeIndices.a,
			counters: i,
			lightBuffer: f,
			triangleBuffer: p,
			bvhBuffer: m,
			emissiveTriangleCount: this.pt.emissiveTriangleCount,
			emissiveVec4Offset: this.pt.emissiveVec4Offset,
			emissiveTotalPower: this.pt.emissiveTotalPower,
			emissiveBoost: this.pt.emissiveBoost,
			sunDirection: this.pt.sunDirection,
			sunRadiance: this.pt.sunRadiance,
			sunParams: this.pt.sunParams,
			environmentIntensity: this.pt.environmentIntensity,
			envTexture: ee,
			envCDFTexture: te,
			envMatrix: this.pt.environmentMatrix,
			envResolution: this.pt.envResolution,
			directionalLightsBuffer: this.pt.directionalLightsBufferNode,
			areaLightsBuffer: this.pt.areaLightsBufferNode,
			pointLightsBuffer: this.pt.pointLightsBufferNode,
			spotLightsBuffer: this.pt.spotLightsBufferNode,
			bidirectional: v,
			resolution: this.pt.resolution,
			frame: this.pt.seedFrame,
			transmissiveBounces: this.pt.transmissiveBounces
		})()).compute([
			Math.ceil(l / 256),
			1,
			1
		], [
			256,
			1,
			1
		])), t.register("connect", d(Nn({
			rayBufferRW: r.rayBuffer.rw,
			hitBufferRO: r.hitBuffer.ro,
			activeIndicesRO: n.getActiveReadRO(),
			counters: i,
			bvhBuffer: m,
			triangleBuffer: p,
			materialBuffer: h,
			resolution: this.pt.resolution,
			frame: this.pt.seedFrame,
			accumFrame: this.pt.frame,
			currentBounce: this.pt._wfCurrentBounce,
			chunkRowBase: this.pt._wfChunkRowBase,
			lightPaths: v.lightPaths,
			slotsPerPath: v.slotsPerPath,
			lightTag: v.lightTag,
			passTag: v.passTag,
			strategyView: v.strategyView,
			maxBounceCount: this.pt.maxBounces,
			globalIlluminationIntensity: this.pt.globalIlluminationIntensity,
			fireflyThreshold: this.pt.fireflyThreshold,
			mergeVm: v.merging ? (e) => Yn(v, e) : null,
			diffuseTransmission: _
		})()).compute([
			Math.ceil(l / 256),
			1,
			1
		], [
			256,
			1,
			1
		])), v.merging) {
			let e = Ct(this._mergeHeadAttr, "uint").toAtomic();
			t.register("mergeClear", Vn({
				head: e,
				hashSize: this._mergeHeadAttr.count
			})), t.register("mergeInsert", Hn({
				hitBufferRW: r.hitBuffer.rw,
				head: e,
				bidirectional: v
			})().compute([
				Math.ceil(this._lightCacheSlots / 256),
				1,
				1
			], [
				256,
				1,
				1
			])), t.register("merge", d(Un({
				rayBufferRW: r.rayBuffer.rw,
				hitBufferRO: r.hitBuffer.ro,
				activeIndicesRO: n.getActiveReadRO(),
				counters: i,
				head: e,
				materialBuffer: h,
				bidirectional: v,
				maxBounceCount: this.pt.maxBounces,
				globalIlluminationIntensity: this.pt.globalIlluminationIntensity,
				fireflyThreshold: this.pt.fireflyThreshold,
				accumFrame: this.pt.frame,
				diffuseTransmission: _
			})()).compute([
				Math.ceil(l / 256),
				1,
				1
			], [
				256,
				1,
				1
			]));
		}
		let ne = Ct(this._splatAttr, "uint").toAtomic();
		t.register("lightSplat", d(Wn({
			hitBufferRO: r.hitBuffer.ro,
			splatBuffer: ne,
			bvhBuffer: m,
			triangleBuffer: p,
			materialBuffer: h,
			lightPaths: v.lightPaths,
			slotsPerPath: v.slotsPerPath,
			lightTag: v.lightTag,
			strategyView: v.strategyView,
			cameraPosition: v.cameraPosition,
			cameraForward: v.cameraForward,
			cameraClipStart: this.pt.cameraClipStart,
			cameraViewMatrix: this.pt.cameraViewMatrix,
			cameraProjectionMatrix: this.pt.cameraProjectionMatrix,
			pixelArea: v.pixelArea,
			renderWidth: this.pt._wfRenderWidth,
			renderHeight: this.pt._wfRenderHeight,
			globalIlluminationIntensity: this.pt.globalIlluminationIntensity,
			fireflyThreshold: this.pt.fireflyThreshold,
			accumFrame: this.pt.frame,
			frame: this.pt.seedFrame,
			diffuseTransmission: _
		})()).compute([
			Math.ceil(this._lightCacheSlots / 256),
			1,
			1
		], [
			256,
			1,
			1
		])), t.register("splatResolve", Gn({
			rayBufferRW: r.rayBuffer.rw,
			splatBuffer: ne,
			renderWidth: this.pt._wfRenderWidth,
			chunkRowBase: this.pt._wfChunkRowBase,
			chunkRows: this.pt._wfChunkRows
		})().compute([
			Math.ceil(u / 16),
			Math.ceil(this.pt._chunkRows / 16),
			1
		], [
			16,
			16,
			1
		]));
	}
	beginFrame(e) {
		let t = this._updateBidirectionalUniforms();
		return this._lightTraced = t && this.uniforms.lightTrace.value > 0, t && (this._updateLightGuide(), this._traceLightPaths(e)), t;
	}
	beforeShade() {
		this.uniforms.passTag.value = this._nextPassTag();
	}
	afterShade(e) {
		e.dispatch("connect"), this.merging && e.dispatch("merge");
	}
	resolve(e) {
		this._lightTraced && e.dispatch("splatResolve");
	}
	get curveKey() {
		return this._lightCurveKey;
	}
	applyLightCurve(e, t, n) {
		this._lastLightBounceCounts = e, this._lastLightBounceEnergy = t, this._lastLightCurveKey = n;
	}
	describe() {
		return `${this.name}: ${this._lightCacheSlots.toLocaleString("en-US")} light vertex slots`;
	}
	gpuResources() {
		return this._splatAttr ? [this._splatAttr, this._mergeHeadAttr].filter(Boolean) : null;
	}
	dispose() {
		this._splatAttr?.dispose(), this._splatAttr = null, this._mergeHeadAttr?.dispose(), this._mergeHeadAttr = null, this._disposeLightGuide();
	}
	setBidirectionalStrategy(e = "all", { alone: t = !1 } = {}) {
		let n = {
			all: qn.ALL,
			hit: qn.HIT,
			nee: qn.NEE,
			connect: qn.CONNECT,
			lightTrace: qn.LIGHT_TRACE,
			merge: qn.MERGE
		}[e] ?? qn.ALL;
		this.uniforms.strategyView.value = n === qn.ALL ? n : n + (t ? Jn : 0);
	}
	setMergeRadius(e = tr, { units: t = "pixels" } = {}) {
		if (t !== "pixels" && t !== "scene") throw TypeError(`setMergeRadius: units must be 'pixels' or 'scene', got "${t}"`);
		this._mergeRadius = Math.max(e, t === "pixels" ? .001 : 1e-9), this._mergeRadiusUnits = t;
	}
	setMergeTrust(e = rr) {
		this.uniforms.mergeTrust.value = Math.max(e, 1e-4);
	}
	_updateBidirectionalUniforms() {
		let e = this.uniforms, t = this.pt._wfRenderWidth.value, n = this.pt._wfRenderHeight.value, r = this.pt.maxBounces.value + 1, i = this._updateSourceTable() > 0 ? Math.min(Math.ceil(t * n * $n), this.pt._packedBuffers.capacity, Math.floor(this._lightCacheSlots / r)) : 0;
		if (e.lightPaths.value = i, e.slotsPerPath.value = r, this._lightCurveKey = `${i}:${r}:${this.pt._bounceLoopBound()}`, i === 0) return e.lightTrace.value = 0, !1;
		this._lightTag = this._lightTag % er + 1, e.lightTag.value = this._lightTag;
		let a = this.pt.cameraWorldMatrix.value.elements;
		e.cameraPosition.value.set(a[12], a[13], a[14]), e.cameraForward.value.set(-a[8], -a[9], -a[10]).normalize();
		let o = this.pt.cameraProjectionMatrix.value.elements;
		e.pixelArea.value = 4 / (o[0] * o[5] * t * n);
		let s = this.pt.cameraProjection.value === qe.perspective && !this.pt.enableDOF.value;
		return e.lightTrace.value = +!!s, this.merging && this._updateMergeRadius(t, n), !0;
	}
	_updateMergeRadius(e, t) {
		let n = this.uniforms, r = (this.pt.frameCount + 1) ** (-.25 / 2);
		if (this._mergeRadiusUnits === "scene") {
			let e = Math.min(this._mergeRadius, nr * n.sceneRadius.value) * r;
			n.mergeSlope.value = 0, n.mergeConst.value = e, n.mergeMin.value = Math.max(e, 1e-9);
			return;
		}
		let i = this._mergeRadius * r, a = this.pt.cameraProjection.value, o = this.pt.cameraProjectionMatrix.value.elements, s = 0, c = 0;
		a === qe.orthographic ? c = i * 2 / (o[5] * t) : s = a === qe.equirectangular ? i * 2 * Math.PI / e : a === qe.equalArea ? i * Math.sqrt(4 * Math.PI / (e * t)) : i * Math.sqrt(n.pixelArea.value), n.mergeSlope.value = Math.min(s, .1), n.mergeConst.value = c, n.mergeMin.value = Math.max(c, s * .001 * n.sceneRadius.value, 1e-9);
	}
	_sizeSourceTable() {
		let e = this.uniforms, t = $.LAMPS;
		[
			"directional",
			"area",
			"point",
			"spot"
		].forEach((n, r) => {
			e.sourceOffsets[r] = t, t += this.pt[`${n}LightsBufferNode`].array.length / D[n];
		}), e.sourceCount = t, e.sourceCdf.array.length !== t && (e.sourceCdf.array = new Float32Array(t));
	}
	_updateSourceTable() {
		let e = this.uniforms, t = e.sourceCdf.array, n = new Float64Array(t.length), r = (e, t) => Math.max(.2126 * e[t] + .7152 * e[t + 1] + .0722 * e[t + 2], 0), i = (e) => ({
			a: this.pt[`${e}LightsBufferNode`].array,
			n: this.pt[`num${e[0].toUpperCase()}${e.slice(1)}Lights`].value,
			f: D[e]
		}), a = i("directional"), o = this.pt.enableEnvironment.value > 0, s = this.pt.environment.exactTable;
		e.envTable.value = +!!s;
		let c = o && (this.pt.hasSun.value > 0 || s) || a.n > 0, l = c || this.merging ? this._sceneDisc() : 0, u = c ? l * Qn : 0;
		if (o && s && (n[$.ENVIRONMENT] = Math.max(s.radianceIntegral, 0) * this.pt.environmentIntensity.value * u), this.pt.emissiveTriangleCount.value > 0 && (n[$.EMITTERS] = Math.PI * this.pt.emissiveBoost.value * this.pt.emissiveTotalPower.value), o && this.pt.hasSun.value > 0) {
			let { x: e, y: t, z: r } = this.pt.sunRadiance.value;
			n[$.SUN] = Math.max(.2126 * e + .7152 * t + .0722 * r, 0) * this.pt.environmentIntensity.value * this.pt.sunParams.value.y * u;
		}
		for (let t = 0; t < a.n; t++) n[e.sourceOffsets[0] + t] = r(a.a, t * a.f + 3) * a.a[t * a.f + 6] * u;
		let d = i("area");
		for (let t = 0; t < d.n; t++) {
			let i = d.a, a = t * d.f, o = i[a + 4] * i[a + 8] - i[a + 5] * i[a + 7], s = i[a + 5] * i[a + 6] - i[a + 3] * i[a + 8], c = i[a + 3] * i[a + 7] - i[a + 4] * i[a + 6], l = 4 * Math.hypot(o, s, c) * (i[a + 15] > .5 ? Math.PI / 4 : 1);
			n[e.sourceOffsets[1] + t] = l > 0 ? r(i, a + 9) * Math.max(i[a + 12], 0) * (i[a + 13] > .5 ? 1 : l) : 0;
		}
		let f = i("point");
		for (let t = 0; t < f.n; t++) n[e.sourceOffsets[2] + t] = 4 * Math.PI * r(f.a, t * f.f + 3) * Math.max(f.a[t * f.f + 6], 0);
		let p = i("spot");
		for (let t = 0; t < p.n; t++) {
			let i = t * p.f;
			n[e.sourceOffsets[3] + t] = 2 * Math.PI * (1 - Math.cos(p.a[i + 10])) * r(p.a, i + 6) * Math.max(p.a[i + 9], 0);
		}
		let m = 0;
		for (let e = 0; e < n.length; e++) m += Number.isFinite(n[e]) ? n[e] : 0;
		let h = 0;
		for (let e = 0; e < n.length; e++) h += Number.isFinite(n[e]) ? n[e] : 0, t[e] = m > 0 ? h / m : 0;
		m > 0 && (t[t.length - 1] = 1);
		let ee = (e) => Math.fround(t[e] - (e > 0 ? t[e - 1] : 0));
		return e.sunPick.value = ee($.SUN), e.emitterPick.value = ee($.EMITTERS), e.envPick.value = ee($.ENVIRONMENT), m;
	}
	_sceneDisc() {
		let e = this.uniforms, t = this._visibleSceneBounds();
		if (!t) return 0;
		let [n, r, i] = t.min, [a, o, s] = t.max, c = .5 * Math.hypot(a - n, o - r, s - i);
		return c > 0 && Number.isFinite(c) ? (e.sceneCenter.value.set((n + a) / 2, (r + o) / 2, (i + s) / 2), e.sceneRadius.value = c, Math.PI * c * c) : 0;
	}
	_visibleSceneBounds() {
		let e = this.pt._bvhRecords, t = e ? null : this.pt.cpuTree;
		if (!e && !(t?.length >= 16)) return null;
		let n = this.pt._instanceTable?.blasBase ?? 1;
		if (e && !e.isResident(0, n)) return this.pt._whenTLASResident(() => {}), null;
		let r = (e) => {
			let t = this._u32Views.get(e);
			return t || this._u32Views.set(e, t = new Uint32Array(e.buffer, e.byteOffset, e.length)), t;
		}, i = (n) => {
			let i = e ? e.chunkFor(n) : t;
			return {
				f: i,
				u: r(i),
				o: e ? e.baseOf(n) : n * 16
			};
		}, a = (e) => {
			if (e.u[e.o + 3] !== Je.CLUSTER_LEAF) return e.f[e.o + 2] !== 0;
			let t = (e.u[e.o] >>> 28 & 3) + 1;
			for (let n = 0; n < t; n++) if (!(e.u[e.o + 12 + n] & 2147483648)) return !0;
			return !1;
		}, o = i(0);
		if (o.u[o.o + 3] >= 1073741824) return null;
		let s = e ? e.recordCount : t.length / 16, c = [], l = [];
		for (let e = 0; e < 3; e++) for (let t of [1, -1]) {
			let n = (n, r) => t > 0 ? n.f[n.o + r * 8 + 4 + e] : -n.f[n.o + r * 8 + e], r = (e, t) => e.u[e.o + 3 + t * 4], u = -Infinity, d = [], f = (e) => {
				let t = n(e, 0), i = n(e, 1), a = t <= i ? 0 : 1;
				d.push(r(e, a), a === 0 ? t : i, r(e, 1 - a), a === 0 ? i : t);
			};
			f(o);
			let p = 0;
			for (; d.length;) {
				let e = d.pop(), t = d.pop();
				if (e <= u) continue;
				if (t >= s || ++p > s) return null;
				let n = i(t);
				n.u[n.o + 3] >= 1073741824 ? a(n) && (u = e) : f(n);
			}
			if (u === -Infinity) return null;
			(t > 0 ? l : c)[e] = t > 0 ? u : -u;
		}
		return {
			min: c,
			max: l
		};
	}
	setLightGuiding(e) {
		this._lightGuiding = e !== !1, this.uniforms.guide.value = 0, this.pt.reset();
	}
	_updateLightGuide() {
		let e = this.uniforms, t = this.pt._kernelManager;
		e.guideLearning.value = +!!this._lightGuiding;
		let n = this.pt.frameCount;
		if (n === 0) {
			t.dispatch("guideClear"), e.guide.value = 0;
			return;
		}
		if (!this._lightGuiding || !(n <= 32 ? !(n & n - 1) : n % 32 == 0)) return;
		t.dispatch("guideBuild");
		let r = this.pt.renderer.backend;
		this.pt.renderer.initTexture(this._guideTexture);
		let i = r.device.createCommandEncoder({ label: "LightGuide" });
		i.copyBufferToTexture({
			buffer: r.get(this._guideBuildAttr).buffer,
			bytesPerRow: bn * 4,
			rowsPerImage: 16
		}, { texture: r.get(this._guideTexture).texture }, [yn, 16]), r.device.queue.submit([i.finish()]), e.guide.value = 1;
	}
	_disposeLightGuide() {
		this._guideBuildAttr?.dispose(), this._guideTexture?.dispose(), this._guideTexture = this._guideBuildAttr = null, this.uniforms.guideTexture = null;
	}
	_nextPassTag() {
		return this._passTag = this._passTag + 1 & 2147483647, (Kn | this._passTag) >>> 0;
	}
	_traceLightPaths(e) {
		let t = this.pt._kernelManager, n = this.uniforms.lightPaths.value;
		this.pt._wfChunkRowBase.value = 0, this.pt._wfMaxRayCount.value = n, t.setDispatchForCount("lightGenerate", n), t.dispatch("lightGenerate");
		let r = this.pt._useDynamicDispatch, i = this._lastLightCurveKey === this._lightCurveKey, a = i ? this._lastLightBounceCounts : null, o = i ? this._lastLightBounceEnergy : null, s = this.pt._bounceEarlyExitThreshold >= 0 ? this.pt._bounceEarlyExitThreshold * n * 64 : -1;
		for (let i = 0; i <= e; i++) {
			this.pt._wfCurrentBounce.value = i;
			let c = i > 0 ? a?.[i - 1] : void 0, l = r && c > 0 ? Math.min(n, Math.ceil(c * 1.5) + 1024) : n;
			for (let e of this.pt.bounceKernels) t.setDispatchForCount(e, l);
			if (r || t.dispatch("enterFull"), t.dispatch("extend"), this.pt._sortMaterials && (t.dispatch("resetGlobalHist"), t.dispatch("globalHist"), t.dispatch("globalPrefix"), t.dispatch("globalScatter")), t.dispatch("shade"), t.dispatch("compact"), t.dispatch(r ? "lightCopyback" : "lightSnapshot"), s >= 0 && i < e && o?.[i] !== void 0 && o[i] <= s) break;
		}
		this.uniforms.lightTrace.value > 0 && (t.setDispatchForCount("lightSplat", n * this.uniforms.slotsPerPath.value), t.dispatch("lightSplat")), this.merging && (t.dispatch("mergeClear"), t.setDispatchForCount("mergeInsert", n * this.uniforms.slotsPerPath.value), t.dispatch("mergeInsert"));
	}
};
export { ir as t };
