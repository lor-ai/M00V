import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { D as t, F as n, H as r, L as i, Nt as a, U as o, Z as s, dt as c, ft as l, jt as u, mt as d, r as f, st as p } from "./SolarLimb-Bc3DI9x6.js";
import { A as m, B as h, C as g, E as _, F as v, H as y, I as b, L as x, M as S, N as C, O as w, P as T, R as E, S as D, T as O, U as k, V as A, W as ee, _ as te, a as ne, c as re, d as ie, f as ae, g as j, h as oe, i as se, j as ce, k as le, l as ue, m as de, n as M, o as fe, p as pe, r as me, s as he, t as ge, u as _e, v as ve, w as ye, x as be, y as xe, z as Se } from "./ImageMath-kahPeR_F.js";
import { Gt as Ce, Jt as we, Sn as Te, Yt as Ee, bn as De, en as Oe, nn as ke, on as Ae, rn as je, sn as Me, tn as Ne, vn as Pe, yn as Fe } from "./CompactKernel-eY4XJwI_.js";
import { r as Ie } from "./WorkingMatrix-DqITdXgt.js";
import { n as Le, t as Re } from "./LocalExposure-Dyj686Cq.js";
import { E as ze, O as Be, S as Ve } from "./PlatformImageLoader-rkpT7EMc.js";
import { h as He, i as Ue, l as We, n as Ge, r as Ke, t as qe } from "./Volumes-CDpbMeq_.js";
import { c as Je, d as Ye, f as Xe, l as Ze, o as Qe, s as $e, u as et } from "./TextureBuckets-Dg5JYo4K.js";
import { i as tt, n as nt, r as rt, t as it } from "./Logger-X3x1K1yl.js";
import { E as at, G as ot, L as st, M as ct, O as lt, T as ut, Y as dt, _ as ft, b as N, c as pt, d as mt, f as ht, g as gt, h as _t, k as vt, m as yt, p as bt, q as xt, r as St, u as Ct, v as wt, x as Tt, y as Et, z as Dt } from "./Scattering-Bd3CHwRV.js";
import { i as Ot, n as kt, r as At, t as jt } from "./EngineIssues-GvEu43Md.js";
import { i as Mt, n as Nt, r as Pt, t as Ft } from "./AssetConfig-Ctfy-he-.js";
import { allFormats as It } from "./addons/formats.es.js";
import { t as Lt } from "./BidirectionalIntegrator-D0pLC7tR.js";
import { A as Rt, C as zt, D as Bt, E as Vt, F as Ht, I as Ut, M as Wt, N as Gt, O as Kt, P as qt, S as Jt, T as Yt, _ as Xt, a as Zt, b as Qt, c as $t, d as en, f as tn, g as nn, h as rn, i as an, j as on, k as sn, l as cn, m as ln, n as un, o as dn, p as fn, s as pn, t as mn, u as hn, v as gn, w as _n, x as vn, y as yn } from "./ColorManagement-CgRi2RGb.js";
import { c as bn, l as xn, n as Sn, o as Cn, t as wn } from "./OpenStorage-CPRCEty7.js";
import { a as Tn, i as En, l as Dn, n as On, r as kn, s as An } from "./FileIdentity-D-FeYGbx.js";
import { n as jn, t as Mn } from "./ZipReader-CrkJYXYp.js";
import { t as Nn } from "./FrameSequence-Cc6_-uUf.js";
import { p as Pn, r as Fn } from "./BufferLayout-BuAcRLUv.js";
import { a as In, b as Ln, d as Rn, g as zn, i as Bn, l as Vn, o as Hn, p as Un, r as Wn, s as Gn, t as Kn, u as qn, v as Jn, x as Yn } from "./ViewTransforms-BTOicTB4.js";
import { ExternalTexture as Xn, MeshBasicNodeMaterial as Zn, QuadMesh as Qn, ReadbackBuffer as $n, RenderTarget as er, StorageBufferAttribute as tr, StorageTexture as nr, TextureNode as rr } from "three/webgpu";
import { ACESFilmicToneMapping as ir, AddEquation as ar, AnimationClip as or, AnimationMixer as sr, ClampToEdgeWrapping as cr, Color as lr, Controls as ur, CustomBlending as dr, DataArrayTexture as fr, DataTexture as pr, EventDispatcher as mr, FloatType as hr, Group as gr, HalfFloatType as _r, InterpolateSmooth as vr, LinearFilter as yr, LoopOnce as br, LoopRepeat as xr, MathUtils as Sr, Matrix3 as Cr, Matrix4 as P, Mesh as wr, MeshBasicMaterial as Tr, NearestFilter as F, NoColorSpace as Er, NumberKeyframeTrack as Dr, OneFactor as Or, OrthographicCamera as kr, PerspectiveCamera as Ar, PropertyBinding as jr, Quaternion as Mr, RGBAFormat as Nr, Raycaster as Pr, RedIntegerFormat as Fr, SRGBColorSpace as Ir, Scene as Lr, SphereGeometry as Rr, Timer as zr, UnsignedByteType as Br, UnsignedIntType as Vr, Vector2 as Hr, Vector3 as I, Vector4 as Ur, VectorKeyframeTrack as Wr } from "three";
import { Break as Gr, Fn as Kr, If as L, Loop as qr, Return as Jr, atan as Yr, atomicAdd as Xr, atomicLoad as Zr, atomicStore as Qr, attributeArray as $r, clamp as ei, dot as R, exp as ti, exp2 as ni, float as z, floatBitsToUint as ri, floor as ii, fract as ai, int as B, ivec2 as oi, localId as V, log2 as si, max as H, min as ci, mix as U, normalize as li, pow as ui, round as di, saturate as W, select as G, smoothstep as fi, sqrt as pi, storage as mi, textureLoad as K, textureStore as q, uint as J, uniform as Y, uvec2 as hi, uvec4 as gi, vec2 as X, vec3 as _i, vec4 as Z, wgslFn as vi, workgroupArray as yi, workgroupBarrier as bi, workgroupId as Q } from "three/tsl";
import { OrbitControls as xi } from "three/addons/controls/OrbitControls.js";
import { outline as Si } from "three/addons/tsl/display/OutlineNode.js";
import { TransformControls as Ci } from "three/addons/controls/TransformControls.js";
// src/viewer/denoise/DenoiserSettings.js
var wi = 65504, Ti = 6e4, Ei = Object.freeze([
	"none",
	"nrd",
	"oidn"
]), Di = 3, Oi = .1, ki = {
	maxAccumulatedFrameNum: 30,
	maxFastAccumulatedFrameNum: 6,
	maxStabilizedFrameNum: 63,
	historyFixFrameNum: 3,
	historyFixBasePixelStride: 14,
	prepassBlurRadius: 30,
	minBlurRadius: 1,
	maxBlurRadius: 30,
	lobeAngleFraction: .15,
	roughnessFraction: .15,
	planeDistanceSensitivity: .02,
	minHitDistanceWeight: .1,
	fastHistoryClampingSigmaScale: 2,
	fireflySuppressorMinRelativeScale: 2,
	enableAntiFirefly: !0,
	antilagLuminanceSigmaScale: 2,
	antilagLuminanceSensitivity: 3,
	disocclusionThreshold: .01,
	convergenceS: 1,
	convergenceB: .2,
	convergenceP: .8,
	lobeVolumePercent: .1,
	handoverFrames: 0
}, Ai = [
	"maxAccumulatedFrameNum",
	"maxFastAccumulatedFrameNum",
	"maxStabilizedFrameNum",
	"historyFixFrameNum",
	"prepassBlurRadius",
	"maxBlurRadius",
	"enableAntiFirefly"
], ji = {
	low: {
		maxAccumulatedFrameNum: 16,
		maxFastAccumulatedFrameNum: 4,
		maxStabilizedFrameNum: 16,
		historyFixFrameNum: 2,
		prepassBlurRadius: 0,
		maxBlurRadius: 20,
		enableAntiFirefly: !1
	},
	medium: {},
	high: {
		maxAccumulatedFrameNum: 45,
		maxFastAccumulatedFrameNum: 8,
		historyFixFrameNum: 4,
		prepassBlurRadius: 40,
		maxBlurRadius: 40
	}
}, Mi = {
	radius: 4,
	minSamples: 8,
	slack: 1.25
}, Ni = "\nfn denoiseBlend( denoised: vec3f, input: vec3f, change: f32, variance: f32, weight: f32 ) -> vec3f {\n	let share = select( 1.0, min( variance / change, 1.0 ), change > 0.0 );\n	return mix( denoised, input, weight * ( 1.0 - share ) );\n}", Pi = (e, t = Mi.minSamples) => Math.min(Math.max((e - t) / t, 0), 1), Fi = {
	denoiserStrategy: "none",
	enableOIDN: !1,
	oidnQuality: "fast",
	continuousDenoise: !1,
	continuousDenoiseInterval: 8,
	oidnTemporalHistory: !0,
	enableUpscaler: !1,
	upscalerScale: 2,
	upscalerQuality: "fast",
	upscalerHdr: !0,
	nrdQualityPreset: "medium",
	nrdDebugMode: 0
}, Ii = [
	"pathtracer:normalDepth",
	"pathtracer:prevNormalDepth",
	"pathtracer:shadingNormal",
	"pathtracer:instanceLeaf"
], Li = class extends k {
	constructor(e, t = {}) {
		super("NormalDepth", {
			...t,
			executionMode: ee.ALWAYS
		}), this.renderer = e, this.pathTracer = t.pathTracer, this._dirty = !0, this.cameraWorldMatrix = Y(new P(), "mat4"), this.cameraProjectionMatrixInverse = Y(new P(), "mat4"), this.cameraRay = O(), this.resolutionWidth = Y(t.width || 1), this.resolutionHeight = Y(t.height || 1);
		let n = t.width || 1, r = t.height || 1;
		this._outputStorageTex = new nr(n, r), this._outputStorageTex.type = _r, this._outputStorageTex.format = Nr, this._outputStorageTex.minFilter = F, this._outputStorageTex.magFilter = F, this._shadingStorageTex = new nr(n, r), this._shadingStorageTex.type = _r, this._shadingStorageTex.format = Nr, this._shadingStorageTex.minFilter = F, this._shadingStorageTex.magFilter = F, this._shadingRT = new er(n, r, {
			type: _r,
			format: Nr,
			minFilter: F,
			magFilter: F,
			depthBuffer: !1,
			stencilBuffer: !1
		}), this._leafStorageTex = null, this._leafRT = null;
		let i = {
			type: _r,
			format: Nr,
			minFilter: F,
			magFilter: F,
			depthBuffer: !1,
			stencilBuffer: !1
		};
		this._rtA = new er(n, r, i), this._rtB = new er(n, r, i), this._currentIdx = 0, this._hasHistory = !1, this._dispatchX = Math.ceil(n / 8), this._dispatchY = Math.ceil(r / 8), this._triStorageNode = null, this._bvhStorageNode = null, this._matStorageNode = null, this._lastTriAttr = null, this._lastBvhAttr = null, this._lastMatAttr = null, this._computeNode = null, this._computeBuilt = !1, this._linearBuckets = null;
	}
	setupEventListeners() {
		this.on("camera:moved", () => {
			this._dirty = !0;
		}), this.on("pipeline:reset", () => {
			this._dirty = !0;
		});
	}
	_syncStorageBuffers() {
		let e = this.pathTracer;
		if (!e) return !1;
		let t = e.materialData?.materialStorageAttr, n = e.triangleGeoAttr && e.triangleGeoAttr !== this._lastTriAttr, r = e.bvhStorageAttr && e.bvhStorageAttr !== this._lastBvhAttr, i = t && t !== this._lastMatAttr;
		if ((n || r || i) && (this._computeNode?.dispose?.(), this._computeNode = null, this._computeBuilt = !1, this._triStorageNode = null, this._bvhStorageNode = null, this._matStorageNode = null, this._dirty = !0, this._hasHistory = !1), !this._triStorageNode || !this._bvhStorageNode) {
			let t = e.sceneStorageNodes?.();
			t && (this._triStorageNode = t.triangles, this._bvhStorageNode = t.bvh);
		}
		return t && !this._matStorageNode && (this._matStorageNode = mi(t, "vec4", t.count).toReadOnly()), this._linearBuckets && je(this._linearBuckets, e.materialData?.linearBuckets), this._lastTriAttr = e.triangleGeoAttr || this._lastTriAttr, this._lastBvhAttr = e.bvhStorageAttr || this._lastBvhAttr, this._lastMatAttr = t || this._lastMatAttr, !!(this._triStorageNode && this._bvhStorageNode && this._matStorageNode);
	}
	_buildCompute() {
		let e = this._triStorageNode, n = this._bvhStorageNode, r = this._matStorageNode;
		this._linearBuckets = we(this.pathTracer?.materialData?.linearBuckets);
		let i = {
			srgbBuckets: we(null),
			linearBuckets: this._linearBuckets,
			shadowAlbedoMaps: null,
			goboMaps: null,
			iesProfiles: null,
			alphaShadows: null
		}, a = this.cameraWorldMatrix, o = this.cameraProjectionMatrixInverse, f = this.resolutionWidth, m = this.resolutionHeight, h = this._outputStorageTex, _ = this._shadingStorageTex, v = this._leafStorageTex, y = Kr(([i, a]) => {
			let o = B(Q.x).mul(8).add(B(V.x)), u = B(Q.y).mul(8).add(B(V.y));
			L(o.lessThan(B(f)).and(u.lessThan(B(m))), () => {
				let y = X(z(o).add(.5).div(f), z(u).add(.5).div(m)), b = g(y, i, a, this.cameraRay), x = b.direction.toVar(), S = D(x, this.cameraRay.clipStart, i, this.cameraRay.cameraProjection).toVar(), C = c({
					origin: b.origin.add(x.mul(S)),
					direction: x
				}), w = p.wrap(De(C, n, e)), T = w.normal.mul(.5).add(.5), E = ci(w.dst.add(S), z(65504)), O = w.didHit.select(Z(T, E), Z(0, 0, 0, z(wi)));
				q(h, hi(J(o), J(u)), O).toWriteOnly(), v && q(v, hi(J(o), J(u)), gi(J(w.instanceLeaf.add(1)), 0, 0, 0)).toWriteOnly();
				let k = w.normal.toVar(), A = z(1).toVar();
				L(w.didHit, () => {
					let i = l.wrap(t(w.materialIndex, r)).toVar(), a = d.wrap(Ee(w.uv, i)).toVar(), o = Z(0).toVar();
					L(i.normalMapIndex.greaterThanEqual(B(0)), () => {
						o.assign(Me(e, w.triangleIndex, w.normal, i.normalTransform, n, w.instanceLeaf));
					});
					let c = Ce.toVar();
					L(i.bumpMapIndex.greaterThanEqual(B(0)), () => {
						c.assign(Ae(e, w.triangleIndex, i.bumpTransform, n, w.instanceLeaf));
					});
					let u = ke(w.normal, i, a, o).toVar();
					k.assign(Oe(u, i, a, c)), A.assign(Ne(i, a).y.clamp(.05, 1));
					let f = H(i.emissive.x, H(i.emissive.y, i.emissive.z)).mul(i.emissiveIntensity).greaterThan(0).toVar();
					L(f, () => {
						let t = s(e, w.triangleIndex, 4).z, r = Pe(t).toVar();
						L(r.notEqual(Te(t)), () => {
							f.assign(Fe(r, R(x, be(e, n, w.triangleIndex, w.instanceLeaf))));
						});
					}), A.assign(G(f, A.negate(), A));
				});
				let ee = w.didHit.select(Z(k.mul(.5).add(.5), A), Z(0, 0, 0, 1));
				q(_, hi(J(o), J(u)), ee).toWriteOnly();
			});
		});
		this._computeNode = u(y(a, o), i).compute([
			this._dispatchX,
			this._dispatchY,
			1
		], [
			8,
			8,
			1
		]), this._computeBuilt = !0;
		let b = this._computeNode, x = () => {
			this._computeNode === b && (this.compiling = null);
		};
		this.compiling = w.canCompileInBackground ? this.renderer.compileComputeAsync(b).then(x, x) : null;
	}
	startCompile() {
		this.enabled && this._syncStorageBuffers() && !this._computeBuilt && this._buildCompute();
	}
	render(e) {
		if (!this.enabled || !this._syncStorageBuffers()) return;
		if (this._computeBuilt || this._buildCompute(), this.compiling) {
			for (let t of Ii) e.getTexture(t) && e.removeTexture(t);
			return;
		}
		let t = this.pathTracer;
		if (t && (this.cameraWorldMatrix.value.copy(t.uniforms.get("cameraWorldMatrix").value), this.cameraProjectionMatrixInverse.value.copy(t.uniforms.get("cameraProjectionMatrixInverse").value), this.cameraRay.sync(t.uniforms)), !this._dirty && this._hasHistory) {
			let t = this._currentIdx === 0 ? this._rtA : this._rtB;
			e.setTexture("pathtracer:normalDepth", t.texture), e.setTexture("pathtracer:prevNormalDepth", t.texture), e.setTexture("pathtracer:shadingNormal", this._shadingRT.texture), this._publishLeaf(e);
			return;
		}
		let n = e.getTexture("pathtracer:color");
		if (n && n.image) {
			let e = n.image;
			e.width > 0 && e.height > 0 && (e.width !== this._rtA.width || e.height !== this._rtA.height) && this.setSize(e.width, e.height);
		}
		this._hasHistory && (this._currentIdx = 1 - this._currentIdx);
		let r = this._currentIdx === 0 ? this._rtA : this._rtB, i = this._currentIdx === 0 ? this._rtB : this._rtA;
		this.renderer.compute(this._computeNode), this.renderer.copyTextureToTexture(this._outputStorageTex, r.texture), this.renderer.copyTextureToTexture(this._shadingStorageTex, this._shadingRT.texture), this._leafRT && this.renderer.copyTextureToTexture(this._leafStorageTex, this._leafRT.texture), this._hasHistory ||= (this.renderer.copyTextureToTexture(this._outputStorageTex, i.texture), !0), e.setTexture("pathtracer:normalDepth", r.texture), e.setTexture("pathtracer:prevNormalDepth", i.texture), e.setTexture("pathtracer:shadingNormal", this._shadingRT.texture), this._publishLeaf(e), this._dirty = !1;
	}
	releaseGPUMemory() {
		this._outputStorageTex?.dispose(), this._shadingStorageTex?.dispose(), this._leafStorageTex?.dispose(), this.reset(), this._hasHistory = !1;
	}
	reset() {
		this._dirty = !0;
	}
	setSize(e, t) {
		this._outputStorageTex.setSize(e, t), this._shadingStorageTex.setSize(e, t), this._leafStorageTex?.setSize(e, t), this._rtA.setSize(e, t), this._rtA.texture.needsUpdate = !0, this._rtB.setSize(e, t), this._rtB.texture.needsUpdate = !0, this._shadingRT.setSize(e, t), this._shadingRT.texture.needsUpdate = !0, this._leafRT && (this._leafRT.setSize(e, t), this._leafRT.texture.needsUpdate = !0), this._hasHistory = !1, this.resolutionWidth.value = e, this.resolutionHeight.value = t, this._dispatchX = Math.ceil(e / 8), this._dispatchY = Math.ceil(t / 8), this._computeNode && (this._computeNode.dispatchSize = [
			this._dispatchX,
			this._dispatchY,
			1
		]), this._dirty = !0;
	}
	setInstanceLeafOutput(e) {
		e = !!e, e !== !!this._leafStorageTex && (this._computeNode?.dispose(), this._computeNode = null, this._computeBuilt = !1, this._dirty = !0, e ? (this._leafStorageTex = this._makeLeafStorage(), this._leafRT = new er(this._rtA.width, this._rtA.height, {
			type: Vr,
			format: Fr,
			minFilter: F,
			magFilter: F,
			depthBuffer: !1,
			stencilBuffer: !1
		})) : (this._leafStorageTex.dispose(), this._leafRT.dispose(), this._leafStorageTex = null, this._leafRT = null));
	}
	_publishLeaf(e) {
		this._leafRT ? e.setTexture("pathtracer:instanceLeaf", this._leafRT.texture) : e.getTexture("pathtracer:instanceLeaf") && e.removeTexture("pathtracer:instanceLeaf");
	}
	_makeLeafStorage() {
		let e = new nr(this._rtA.width, this._rtA.height);
		return e.type = Vr, e.format = Fr, e.minFilter = F, e.magFilter = F, e;
	}
	dispose() {
		this._computeNode?.dispose(), this._outputStorageTex?.dispose(), this._shadingStorageTex?.dispose(), this._shadingRT?.dispose(), this._leafStorageTex?.dispose(), this._leafRT?.dispose(), this._rtA?.dispose(), this._rtB?.dispose();
	}
}, Ri = class extends k {
	constructor(e, t, n = {}) {
		super("MotionVector", {
			...n,
			executionMode: ee.ALWAYS
		}), this.renderer = e, this.camera = t, this.pathTracer = n.pathTracer || null;
		let r = n.width || 1, i = n.height || 1;
		this.prevViewProjectionMatrix = new P(), this.currentViewProjectionMatrix = new P(), this.matricesInitialized = !1, this.cameraWorldMatrix = Y(new P(), "mat4"), this.cameraProjectionMatrixInverse = Y(new P(), "mat4"), this.cameraRay = O(), this.prevVP = Y(new P(), "mat4"), this.resolutionWidth = Y(r), this.resolutionHeight = Y(i), this._normalDepthTexNode = new rr(), this._screenSpaceStorageTex = new nr(r, i), this._screenSpaceStorageTex.type = _r, this._screenSpaceStorageTex.format = Nr, this._screenSpaceStorageTex.minFilter = F, this._screenSpaceStorageTex.magFilter = F, this.screenSpaceTarget = new er(r, i, {
			type: _r,
			format: Nr,
			minFilter: F,
			magFilter: F,
			depthBuffer: !1,
			stencilBuffer: !1
		}), this._dispatchX = Math.ceil(r / 16), this._dispatchY = Math.ceil(i / 16), this._buildScreenSpaceCompute();
	}
	_buildScreenSpaceCompute() {
		let e = this._normalDepthTexNode, t = this.cameraWorldMatrix, n = this.cameraProjectionMatrixInverse, r = this.prevVP, i = this.resolutionWidth, a = this.resolutionHeight, o = this._screenSpaceStorageTex, s = Kr(([t, n]) => {
			let s = B(Q.x).mul(16).add(B(V.x)), c = B(Q.y).mul(16).add(B(V.y));
			L(s.lessThan(B(i)).and(c.lessThan(B(a))), () => {
				let l = K(e, oi(s, c)).w, u = X(z(s).add(.5).div(i), z(c).add(.5).div(a)), d = Z(0, 0, l, 1).toVar();
				L(l.lessThan(z(6e4)), () => {
					let e = ye(u, l, t, n, this.cameraRay), i = r.mul(Z(e, 1)), a = i.xy.div(i.w), o = X(a.x.mul(.5).add(.5), a.y.mul(-.5).add(.5)), s = u.sub(o), c = o.x.greaterThanEqual(0).and(o.x.lessThanEqual(1)).and(o.y.greaterThanEqual(0)).and(o.y.lessThanEqual(1));
					d.assign(c.select(Z(s, l, 1), Z(z(1e3), z(1e3), l, 0)));
				}), q(o, hi(J(s), J(c)), d).toWriteOnly();
			});
		});
		this._screenSpaceComputeNode = s(t, n).compute([
			this._dispatchX,
			this._dispatchY,
			1
		], [
			16,
			16,
			1
		]);
	}
	_updateCameraMatrices() {
		let e = this.pathTracer, t, n, r, i;
		if (e && e.uniforms) this.cameraRay.sync(e.uniforms), t = e.uniforms.get("cameraWorldMatrix").value, n = e.uniforms.get("cameraViewMatrix").value, r = e.uniforms.get("cameraProjectionMatrix").value, i = e.uniforms.get("cameraProjectionMatrixInverse").value;
		else {
			let e = this.camera;
			if (!e) return;
			t = e.matrixWorld, n = e.matrixWorldInverse, r = e.projectionMatrix, i = e.projectionMatrixInverse;
		}
		this.matricesInitialized ? this.prevViewProjectionMatrix.copy(this.currentViewProjectionMatrix) : (this.currentViewProjectionMatrix.multiplyMatrices(r, n), this.prevViewProjectionMatrix.copy(this.currentViewProjectionMatrix), this.matricesInitialized = !0), this.currentViewProjectionMatrix.multiplyMatrices(r, n), this.cameraWorldMatrix.value.copy(t), this.cameraProjectionMatrixInverse.value.copy(i), this.prevVP.value.copy(this.prevViewProjectionMatrix);
	}
	render(e) {
		if (!this.enabled) return;
		let t = e.getTexture("pathtracer:normalDepth");
		if (!t) return;
		this._updateCameraMatrices();
		let n = t.image;
		n && n.width > 0 && n.height > 0 && (n.width !== this.screenSpaceTarget.width || n.height !== this.screenSpaceTarget.height) && this.setSize(n.width, n.height), this._normalDepthTexNode.value = t, this.renderer.compute(this._screenSpaceComputeNode), this.renderer.copyTextureToTexture(this._screenSpaceStorageTex, this.screenSpaceTarget.texture), e.setTexture("motionVector:screenSpace", this.screenSpaceTarget.texture);
	}
	releaseGPUMemory() {
		this._screenSpaceStorageTex?.dispose();
	}
	setSize(e, t) {
		this._screenSpaceStorageTex.setSize(e, t), this.screenSpaceTarget.setSize(e, t), this.screenSpaceTarget.texture.needsUpdate = !0, this.resolutionWidth.value = e, this.resolutionHeight.value = t, this._dispatchX = Math.ceil(e / 16), this._dispatchY = Math.ceil(t / 16), this._screenSpaceComputeNode && (this._screenSpaceComputeNode.dispatchSize = [
			this._dispatchX,
			this._dispatchY,
			1
		]);
	}
	dispose() {
		this._screenSpaceComputeNode?.dispose(), this._screenSpaceStorageTex?.dispose(), this.screenSpaceTarget?.dispose(), this._normalDepthTexNode?.dispose();
	}
}, zi = /*@__PURE__*/ vi(Ni), Bi = 1e-6, Vi = 1.5 / 255, Hi = .01, Ui = 2, Wi = 2, Gi = 3, Ki = 2, qi = 38, Ji = .1, Yi = 4, Xi = Math.cos(89 * Math.PI / 180), Zi = .5, Qi = .04, $i = .1 * Qi, ea = 16, $ = 16, ta = 1, na = {
	pre: {
		radiusScale: 1,
		fractionScale: 2
	},
	blur: {
		radiusScale: 1,
		fractionScale: 1
	},
	post: {
		radiusScale: 2,
		fractionScale: .5
	}
}, ra = .25 * Math.SQRT2, ia = [
	[
		-1,
		0,
		1
	],
	[
		0,
		1,
		1
	],
	[
		1,
		0,
		1
	],
	[
		0,
		-1,
		1
	],
	[
		-ra,
		ra,
		.5
	],
	[
		ra,
		ra,
		.5
	],
	[
		ra,
		-ra,
		.5
	],
	[
		-ra,
		-ra,
		.5
	]
], aa = (e, t, n) => fi(0, 1, z(1).sub(e.mul(t).add(n).abs())), oa = (e, t, n) => {
	let r = e.mul(t).add(n).abs().mul(-3);
	return z(1).div(r.mul(r).sub(r).add(1));
}, sa = (e) => U(z(1.570796), z(1.395402), W(e)).mul(pi(W(z(1).sub(e)))), ca = (e, t) => z(1).sub(ni(e.mul(e).mul(-200))).mul(ui(W(e), t)), la = (e, t) => W(e).mul(pi(t.div(z(1).sub(t).add(Bi)))), ua = (e, t, n, r) => {
	let i = r.mul(U(W(t), z(1), e)), a = H(Yr(la(n, i)), z(Vi));
	return z(1).div(a);
}, da = (e, t) => {
	let n = z(1).div(U(z(Hi), z(1), W(e.mul(t))));
	return X(n, e.mul(n).negate());
}, fa = (e, t, n) => {
	let r = z(1).div(U(z(n), z(1), U(e.mul(e), e, W(t))));
	return X(r, e.mul(r).negate());
}, pa = (e, t) => {
	let n = z(1).div(t);
	return X(n, e.mul(n).negate());
}, ma = (e, t, n, r) => {
	let i = z(1).div(e.mul(t));
	return X(i, R(r, n).mul(i).negate());
}, ha = (e) => X(1).sub(X(1).sub(ai(e.mul(.5)).mul(2)).abs()).min(.99999), ga = (e) => _i(R(e, _i(.25, .5, .25)), R(e, _i(.5, 0, -.5)), R(e, _i(-.25, .5, -.25))), _a = (e) => {
	let t = e.x.sub(e.z);
	return H(_i(t.add(e.y), e.x.add(e.z), t.sub(e.y)), _i(0));
}, va = (e, t) => t.add(Bi).div(e.add(Bi)), ya = (e, t) => Z(e.xyz.mul(va(e.x, t)), e.w), ba = (e) => Z(ga(_a(e.xyz)), W(e.w)), xa = (e, t) => pi(t.sub(e.mul(e)).abs()), Sa = (e, t) => X(e.x.mul(t.x).add(e.y.mul(t.y)), e.z.mul(t.x).add(e.w.mul(t.y))), Ca = (e) => e.mul(.96).add(Qi), wa = (e) => H(e.x, H(e.y, e.z)).lessThan($i), Ta = (e) => e.z.greaterThan(15.5), Ea = (e) => e.abs().clamp(.05, 1), Da = (e, t) => G(e.equal(0), Z(0), t);
function Oa(e) {
	let t = Math.imul(e | 0, 2654435761) >>> 0;
	return t ^= t >>> 15, t = Math.imul(t, 2246822507) >>> 0, t ^= t >>> 13, t = Math.imul(t, 3266489909) >>> 0, t ^= t >>> 16, t / 4294967296;
}
var ka = class extends k {
	constructor(e, t = {}) {
		super("NRD", {
			...t,
			executionMode: ee.PER_CYCLE
		}), this.renderer = e, this.pathTracer = t.pathTracer || null, this.settings = {
			...ki,
			...t.settings || {}
		}, this._releaseHitDistance = this.pathTracer?.requestOutput?.("hitDistance", { encode: (e, t) => e.div(H(t.mul(.1).add(3), z(1e-4))).clamp(0, 1) }) ?? null, this._releaseEmission = this.pathTracer?.requestOutput?.("emission") ?? null, this._emissionStandIn = a(1, 4), this._emissionNode = mi(this._emissionStandIn, "vec4").toReadOnly(), this.emissionOn = Y(0);
		let n = t.width || 1, r = t.height || 1;
		this.resW = Y(n), this.resH = Y(r), this.minRectDimMulUnproject = Y(1), this.inputFrames = Y(0), this.resetU = Y(0), this.debugMode = Y(0, "int"), this.rotPre = Y(new Ur(1, 0, 0, 1), "vec4"), this.rotBlur = Y(new Ur(1, 0, 0, 1), "vec4"), this.rotPost = Y(new Ur(1, 0, 0, 1), "vec4"), this.camWorld = Y(new P(), "mat4"), this.camProjInv = Y(new P(), "mat4"), this.camView = Y(new P(), "mat4"), this.prevCamView = Y(new P(), "mat4"), this.camPos = Y(new I(), "vec3"), this.prevCamPos = Y(new I(), "vec3"), this.viewVector = Y(new I(), "vec3"), this.prevViewVector = Y(new I(), "vec3"), this.cameraRay = O(), this.u = {};
		for (let e of [
			"maxAccum",
			"maxFast",
			"stabilizationStrength",
			"historyFixFrameNum",
			"historyFixStride",
			"prepassBlurRadius",
			"minBlurRadius",
			"maxBlurRadius",
			"lobeAngleFraction",
			"roughnessFraction",
			"planeDistSensitivity",
			"minHitDistanceWeight",
			"fastClampSigmaScale",
			"fireflyMinRelativeScale",
			"antiFirefly",
			"disocclusionThreshold",
			"lobeVolumePercent",
			"handoverFrames"
		]) this.u[e] = Y(0);
		this.u.antilag = Y(new Hr(), "vec2"), this.u.convergence = Y(new I(), "vec3"), this._syncUniforms(), this._colorTexNode = new rr(), this._albedoTexNode = new rr(), this._ndTexNode = new rr(), this._snTexNode = new rr(), this._motionTexNode = new rr(), this._placeholder = new pr(/* @__PURE__ */ new Float32Array(4), 1, 1, Nr, hr), this._placeholder.needsUpdate = !0, this._readNodes = [];
		let i = () => {
			let e = new rr(this._placeholder);
			return e.mergeable = !1, this._readNodes.push(e), e;
		};
		this._nTmpA = i(), this._nTmpB = i(), this._nHist = i(), this._nFast = i(), this._nInternal = i(), this._nGeom = i(), this._nData = i(), this._nStabRead = i(), this._allocStorage(n, r), this.outputTarget = new er(n, r, {
			type: _r,
			format: Nr,
			minFilter: yr,
			magFilter: yr,
			depthBuffer: !1,
			stencilBuffer: !1
		}), this._compiled = !1, this._needsReset = !0, this._stabPing = 0, this._camInitialized = !1, this._dispatchX = Math.ceil(n / $), this._dispatchY = Math.ceil(r / $), this._buildKernels(), this._snapAttr = null, this._snapCapacity = 0, this._snapshots = [null, null], this._kSnap = null, this._kBlend = null, this.snapOffset = Y(0, "uint"), this.newerOffset = Y(0, "uint"), this.olderOffset = Y(0, "uint"), this.varianceScale = Y(0);
	}
	_allocStorage(e, t) {
		let n = () => y(e, t, _r);
		this._tmpA = n(), this._tmpB = n(), this._hist = n(), this._fastHist = n(), this._internal = n(), this._geomPrev = n(), this._stabA = n(), this._stabB = n(), this._dataT = n();
	}
	_storage() {
		return [
			this._tmpA,
			this._tmpB,
			this._hist,
			this._fastHist,
			this._internal,
			this._geomPrev,
			this._stabA,
			this._stabB,
			this._dataT
		];
	}
	_disposeStorage() {
		for (let e of this._storage()) e?.dispose();
	}
	_disposeKernels() {
		for (let e of this._kernels ?? []) e?.dispose();
	}
	_disposeBlend() {
		this._kSnap?.dispose(), this._kBlend?.dispose(), this._snapAttr?.dispose?.(), this._kSnap = this._kBlend = this._snapAttr = null, this._snapCapacity = 0, this._snapshots = [null, null];
	}
	updateParameters(e) {
		if (e) {
			for (let t of Object.keys(e)) t === "debugMode" ? this.debugMode.value = e.debugMode | 0 : t in ki && (this.settings[t] = e[t]);
			this._syncUniforms();
		}
	}
	_syncUniforms() {
		let e = this.settings, t = this.u, n = Math.min(e.maxAccumulatedFrameNum, 63), r = Math.min(e.maxStabilizedFrameNum, n), i = Math.max(e.maxBlurRadius, e.minBlurRadius);
		t.maxAccum.value = n, t.maxFast.value = e.maxFastAccumulatedFrameNum, t.stabilizationStrength.value = r / (1 + r), t.historyFixFrameNum.value = e.historyFixFrameNum, t.historyFixStride.value = e.historyFixBasePixelStride, t.prepassBlurRadius.value = e.prepassBlurRadius, t.minBlurRadius.value = e.minBlurRadius, t.maxBlurRadius.value = i, t.lobeAngleFraction.value = e.lobeAngleFraction * e.lobeAngleFraction, t.roughnessFraction.value = e.roughnessFraction, t.planeDistSensitivity.value = e.planeDistanceSensitivity, t.minHitDistanceWeight.value = e.minHitDistanceWeight;
		let a = Math.min(1, Math.max(0, i / 2));
		t.fastClampSigmaScale.value = 3 + (e.fastHistoryClampingSigmaScale - 3) * a, t.fireflyMinRelativeScale.value = e.fireflySuppressorMinRelativeScale, t.antiFirefly.value = +!!e.enableAntiFirefly, t.antilag.value.set(e.antilagLuminanceSigmaScale, e.antilagLuminanceSensitivity), t.disocclusionThreshold.value = e.disocclusionThreshold, t.convergence.value.set(e.convergenceS, e.convergenceB, e.convergenceP), t.lobeVolumePercent.value = e.lobeVolumePercent, t.handoverFrames.value = e.handoverFrames > 0 ? e.handoverFrames : 2 * n;
	}
	_worldPosAt(e, t, n, r) {
		return ye(e, t, n, r, this.cameraRay);
	}
	_viewVector(e, t, n) {
		return G(_(this.cameraRay.cameraProjection), n, li(t.sub(e)));
	}
	_frustumSize(e) {
		return this.minRectDimMulUnproject.mul(G(_(this.cameraRay.cameraProjection), z(1), e));
	}
	_pixelUv(e, t) {
		return X(z(e).add(.5).div(this.resW), z(t).add(.5).div(this.resH));
	}
	_clampCoord(e, t) {
		return oi(e.clamp(B(0), B(this.resW).sub(1)), t.clamp(B(0), B(this.resH).sub(1)));
	}
	_uvToCoord(e) {
		return this._clampCoord(B(e.x.mul(this.resW)), B(e.y.mul(this.resH)));
	}
	_advancedNonLinear(e) {
		let t = this.u.convergence, n = W(e.div(z(1).add(this.u.maxAccum.mul(t.z)))), r = t.x.mul(U(t.y, z(1), n));
		return z(1).div(z(1).add(r.mul(e)));
	}
	_handover(e) {
		return W(e.div(H(this.u.handoverFrames, 1)));
	}
	_excluded(e, t, n, r) {
		return e.greaterThanEqual(Ti).or(this._emitter(t)).or(n.and(r.not()));
	}
	_emitter(e) {
		return e.lessThan(0).and(this.emissionOn.lessThan(.5));
	}
	_emissionAt(e) {
		let t = this._emissionNode.element(J(e.y).mul(J(this.resW)).add(J(e.x))).xyz;
		return G(this.emissionOn.greaterThan(.5), t, _i(0));
	}
	_bilinear(e) {
		let t = e.mul(X(this.resW, this.resH)).sub(.5), n = ii(t), r = W(t.sub(n)), i = B(n.x), a = B(n.y), o = (e, t) => G(e.greaterThanEqual(B(0)).and(t.greaterThanEqual(B(0))).and(e.lessThan(B(this.resW))).and(t.lessThan(B(this.resH))), z(1), z(0));
		return {
			f: r,
			taps: [
				this._clampCoord(i, a),
				this._clampCoord(i.add(1), a),
				this._clampCoord(i, a.add(1)),
				this._clampCoord(i.add(1), a.add(1))
			],
			inScreen: [
				o(i, a),
				o(i.add(1), a),
				o(i, a.add(1)),
				o(i.add(1), a.add(1))
			],
			customWeights: (e) => [
				e[0].mul(z(1).sub(r.x)).mul(z(1).sub(r.y)),
				e[1].mul(r.x).mul(z(1).sub(r.y)),
				e[2].mul(z(1).sub(r.x)).mul(r.y),
				e[3].mul(r.x).mul(r.y)
			],
			filter: (e) => U(U(e[0], e[1], r.x), U(e[2], e[3], r.x), r.y)
		};
	}
	_applyCustomWeights(e, t, n) {
		let r = e[0].mul(t[0]).add(e[1].mul(t[1])).add(e[2].mul(t[2])).add(e[3].mul(t[3])), i = t[0].add(t[1]).add(t[2]).add(t[3]);
		return G(i.lessThan(1e-4), n, r.div(H(i, 1e-4)));
	}
	_sampleHistory(e, t, n, r, i) {
		let a = Z(0).toVar();
		return L(i, () => {
			let n = W(t).mul(X(this.resW, this.resH)), r = ii(n.sub(.5)).add(.5), i = W(n.sub(r)), o = Zi, s = i.mul(i.mul(i.mul(-.5).add(2 * o)).sub(o)), c = i.mul(i.mul(i.mul(1.5).sub(2.5))).add(1), l = i.mul(i.mul(i.mul(-1.5).add(3 - 2 * o)).add(o)), u = i.mul(i.mul(i.mul(o).sub(o))), d = [
				s.x,
				c.x,
				l.x,
				u.x
			], f = [
				s.y,
				c.y,
				l.y,
				u.y
			], p = B(r.x).sub(1), m = B(r.y).sub(1), h = Z(0).toVar(), g = z(0).toVar();
			for (let t = 0; t < 4; t++) for (let n = 0; n < 4; n++) {
				if ((n === 0 || n === 3) && (t === 0 || t === 3)) continue;
				let r = d[n].mul(f[t]);
				h.addAssign(e(this._clampCoord(p.add(n), m.add(t))).mul(r)), g.addAssign(r);
			}
			a.assign(G(g.lessThan(1e-4), Z(0), h.div(H(g, 1e-4))));
		}).Else(() => {
			a.assign(this._applyCustomWeights(n.taps.map((t) => e(t)), r, Z(0)));
		}), a;
	}
	_buildKernels() {
		this._kPre = this._buildSpatial("pre"), this._kTa = this._buildTemporalAccumulation(), this._kHf = this._buildHistoryFix(), this._kBlur = this._buildSpatial("blur"), this._kPost = this._buildSpatial("post"), this._kTsA = this._buildTemporalStabilization(this._stabA), this._kTsB = this._buildTemporalStabilization(this._stabB), this._kernels = [
			this._kPre,
			this._kTa,
			this._kHf,
			this._kBlur,
			this._kPost,
			this._kTsA,
			this._kTsB
		];
	}
	_dispatchOf(e) {
		return e(this.camWorld, this.camProjInv).compute([
			this._dispatchX,
			this._dispatchY,
			1
		], [
			$,
			$,
			1
		]);
	}
	_buildSpatial(e) {
		let t = e === "pre", { radiusScale: n, fractionScale: i } = na[e], a = this.u, s = this._colorTexNode, c = this._albedoTexNode, l = this._ndTexNode, u = this._snTexNode, d = this._nData, p = e === "blur" ? this._nTmpA : this._nTmpB, m = e === "blur" ? this._tmpB : t ? this._tmpA : this._hist, h = this._geomPrev, g = t ? this.rotPre : e === "blur" ? this.rotBlur : this.rotPost, _ = t ? a.prepassBlurRadius : a.maxBlurRadius, v = this.camView, y = this.camPos, b = this.resW, x = this.resH, S = this.inputFrames, C = t ? (e, t) => {
			let n = o(K(s, e).xyz.sub(this._emissionAt(e)).div(Ca(t.xyz)));
			return Z(ga(n), r(t.w, f).min(1));
		} : (e) => K(p, e), w = Kr(([r, o]) => {
			let s = B(Q.x).mul($).add(B(V.x)), f = B(Q.y).mul($).add(B(V.y));
			L(s.lessThan(B(b)).and(f.lessThan(B(x))), () => {
				let p = oi(s, f), w = hi(J(s), J(f)), T = K(l, p).w.toVar(), E = T.greaterThanEqual(Ti), D = K(u, p).toVar(), O = li(D.xyz.mul(2).sub(1)).toVar(), k = Ea(D.w).toVar(), A = z(Ti).toVar(), ee = t ? K(c, p) : null, te = (t ? wa(ee) : Ta(K(d, p))).toVar(), ne = C(p, ee).toVar();
				L(E.not(), () => {
					let e = this._pixelUv(s, f), m = this._worldPosAt(e, T, r, o).toVar();
					A.assign(v.mul(Z(m, 1)).z.abs()), L(_.greaterThan(0).and(this._emitter(D.w).not()), () => {
						let s = this._viewVector(m, y, this.viewVector), f = R(O, s).abs().toVar(), h = this._frustumSize(A).toVar(), w = S.add(1), T = t ? H(S, z(10)) : K(d, p).y.add(S), E = (t ? z(1).div(T.add(1)) : this._advancedNonLinear(T)).toVar(), D = ca(k, .5).toVar(), ee = A.mul(Oi).add(3), re = ne.w.toVar(), ie = re.mul(ee), ae = W(ie.div(h)), j = z(1).sub(this._handover(w)), oe = (t ? ae.div(w) : ae.mul(E)).mul(j), se = a.minBlurRadius.mul(W(z(2).sub(T.div(H(a.maxAccum, 1))))), ce = H(W(pi(W(oe)).mul(n)).mul(_).mul(D), se.mul(D)).toVar(), le = ma(a.planeDistSensitivity, h, m, O).toVar(), ue = ua(E, a.lobeAngleFraction, k, a.lobeVolumePercent).div(i).toVar(), de = da(k, a.roughnessFraction.mul(i)).toVar(), M = pa(re, E).toVar(), fe = a.minHitDistanceWeight.mul(i).mul(D);
						t || (fe = fe.mul(E)), fe = fe.toVar();
						let pe = X(1);
						if (!t) {
							let e = v.mul(Z(O, 0)).xy;
							pe = U(X(1).sub(e.abs()), X(1), f), pe = pe.div(H(pe.x, pe.y));
						}
						let me = pe.mul(X(z(1).div(b), z(1).div(x))).mul(ce).toVar(), he = z(1).toVar();
						for (let n = 0; n < ia.length; n++) {
							let i = ia[n], a = e.add(Sa(g, X(i[0], i[1])).mul(me)), s = ha(a), f = s.x.notEqual(a.x).or(s.y.notEqual(a.y)), p = G(f, z(1), z(Math.exp(-.66 * i[2] * i[2]))).toVar(), m = this._uvToCoord(s), h = K(l, m).w, _ = this._worldPosAt(s, h, r, o), v = K(u, m), y = li(v.xyz.mul(2).sub(1)), b = sa(R(O, y));
							p.mulAssign(aa(b, ue, z(0))), p.mulAssign(aa(Ea(v.w), de.x, de.y)), p.mulAssign(aa(R(O, _), le.x, le.y));
							let x = t ? K(c, m) : null, S = t ? wa(x) : Ta(K(d, m));
							p.assign(G(this._excluded(h, v.w, S, te), z(0), p));
							let w = Da(p, C(m, x));
							p.mulAssign(fe.add(oa(w.w, M.x, M.y))), he.addAssign(p), ne.addAssign(w.mul(p));
						}
						ne.divAssign(H(he, 1e-6)), t || ne.assign(Z(ne.xyz, re));
					});
				}), q(m, w, ne).toWriteOnly(), e === "post" && q(h, w, Z(O, A)).toWriteOnly();
			});
		});
		return this._dispatchOf(w);
	}
	_buildTemporalAccumulation() {
		let e = this.u, t = this._ndTexNode, n = this._snTexNode, r = this._motionTexNode, i = this._nTmpA, a = this._nHist, o = this._nFast, s = this._nInternal, c = this._nGeom, l = this._tmpB, u = this._dataT, d = this._albedoTexNode, f = this.camView, p = this.prevCamView, m = this.camPos, h = this.prevCamPos, g = this.resW, _ = this.resH, v = this.inputFrames, y = this.resetU, b = Kr(([b, x]) => {
			let S = B(Q.x).mul($).add(B(V.x)), C = B(Q.y).mul($).add(B(V.y));
			L(S.lessThan(B(g)).and(C.lessThan(B(_))), () => {
				let g = oi(S, C), _ = hi(J(S), J(C)), w = K(t, g).w, T = K(i, g).toVar();
				L(w.greaterThanEqual(Ti), () => {
					q(l, _, T).toWriteOnly(), q(u, _, Z(0)).toWriteOnly(), Jr();
				});
				let E = e.maxAccum.mul(z(1).sub(y)).toVar(), D = e.maxFast.mul(z(1).sub(y)).toVar(), O = K(n, g), k = li(O.xyz.mul(2).sub(1)).toVar(), A = Ea(O.w).toVar(), ee = this._pixelUv(S, C), te = this._worldPosAt(ee, w, b, x).toVar(), ne = f.mul(Z(te, 1)).z.abs().toVar(), re = this._viewVector(te, m, this.viewVector), ie = R(k, re).abs().toVar(), ae = this._frustumSize(ne).toVar(), j = _i(0).toVar();
				j.addAssign(k.mul(.25));
				for (let e = -1; e <= 0; e++) for (let r = -1; r <= 0; r++) {
					if (r === 0 && e === 0) continue;
					let i = this._clampCoord(S.add(r), C.add(e)), a = li(K(n, i).xyz.mul(2).sub(1)), o = K(t, i).w.lessThan(Ti);
					j.addAssign(G(o, a, k).mul(.25));
				}
				let oe = K(r, g), se = ee.sub(oe.xy).toVar(), ce = p.mul(Z(te, 1)).z.abs().toVar(), le = this._bilinear(se), ue = ae.mul(W(e.disocclusionThreshold.div(H(ie, .05)))).sub(Bi).toVar(), de = z(1).sub(y), M = [], fe = [];
				for (let e = 0; e < 4; e++) {
					let t = K(c, le.taps[e]), n = G(R(t.xyz, j).greaterThan(Xi), z(1), z(0)), r = G(t.w.sub(ce).abs().lessThanEqual(ue), z(1), z(0)), i = G(t.w.lessThan(Ti), z(1), z(0));
					M.push(n.mul(r).mul(i).mul(le.inScreen[e]).mul(de).toVar()), fe.push(K(s, le.taps[e]).x);
				}
				let pe = le.customWeights(M).map((e) => e.toVar()), me = M[0].add(M[1]).add(M[2]).add(M[3]).greaterThan(3.5).toVar(), he = M[0].add(M[1].mul(2)).add(M[2].mul(4)).add(M[3].mul(8)), ge = this._applyCustomWeights(fe, pe, z(0)).toVar(), _e = this._viewVector(te, h, this.prevViewVector), ve = R(k, _e).abs().add(.001).div(ie.add(.001)).toVar();
				ve.assign(U(z(.1), z(1), W(ve.mul(ve))));
				let ye = pi(W(le.filter(M))).mul(ve).toVar();
				ge.assign(ge.mul(U(ye, z(1), z(1).div(ge.add(1))))), ge.assign(ci(ge, E));
				let be = ba(this._sampleHistory((e) => K(a, e), se, le, pe, me)).toVar(), xe = H(this._applyCustomWeights(le.taps.map((e) => K(o, e).x), pe, z(0)), 0).toVar(), Se = v.add(1), Ce = this._handover(Se).toVar(), we = ge.mul(z(1).sub(Ce)), Te = Se.div(Se.add(we)).toVar(), Ee = z(1).div(z(1).add(ca(A, .25).mul(.5).mul(E))), De = Z(U(be.xyz, T.xyz, Te), U(be.w, T.w, H(Te, Ee))).toVar(), Oe = e.fireflyMinRelativeScale.add(z(qi).div(ge.add(1))).toVar(), ke = ge.mul(e.maxBlurRadius).mul(Ji).toVar();
				ke.assign(ke.div(ke.add(1)).mul(z(1).sub(Ce)));
				let Ae = U(De.x, ci(De.x, be.x.mul(Oe)), ke);
				De.assign(ya(De, Ae));
				let je = z(1.2).add(z(1).div(ge.add(1)));
				De.assign(Z(De.xyz, U(De.w, ci(De.w, be.w.mul(je)), ke))), q(l, _, De).toWriteOnly();
				let Me = ci(ge, D).mul(z(1).sub(Ce)), Ne = Se.div(Se.add(Me)), Pe = U(xe, T.x, Ne).toVar(), Fe = ci(Pe, be.x.mul(Oe).mul(Yi));
				Pe.assign(U(Pe, Fe, ke));
				let Ie = G(wa(K(d, g)), z(ea), z(0));
				q(u, _, Z(Pe, ge, he.add(Ie), G(me, z(1), z(0)))).toWriteOnly();
			});
		});
		return this._dispatchOf(b);
	}
	_buildHistoryFix() {
		let e = this.u, t = this._ndTexNode, n = this._snTexNode, r = this._nTmpB, i = this._nData, a = this._tmpA, o = this._fastHist, s = this.camView, c = this.resW, l = this.resH, u = this.inputFrames, d = Kr(([d, f]) => {
			let p = B(Q.x).mul($).add(B(V.x)), m = B(Q.y).mul($).add(B(V.y));
			L(p.lessThan(B(c)).and(m.lessThan(B(l))), () => {
				let h = oi(p, m), g = hi(J(p), J(m)), _ = K(t, h).w;
				L(_.greaterThanEqual(Ti), () => {
					let e = K(r, h);
					q(a, g, e).toWriteOnly(), q(o, g, Z(e.x, 0, 0, 0)).toWriteOnly(), Jr();
				});
				let v = K(i, h).toVar(), y = v.y.toVar(), b = y.add(u), x = this._handover(u.add(1)).toVar(), S = K(n, h), C = li(S.xyz.mul(2).sub(1)).toVar(), w = Ea(S.w).toVar(), T = this._pixelUv(p, m), E = this._worldPosAt(T, _, d, f).toVar(), D = s.mul(Z(E, 1)).z.abs(), O = this._frustumSize(D).toVar(), k = K(r, h).toVar(), A = z(1).div(b.add(1)).toVar(), ee = D.mul(Oi).add(3), te = W(k.w.mul(ee).div(O)), ne = k.w.toVar(), re = G(b.lessThan(e.historyFixFrameNum), z(1), z(0)).mul(.5).mul(2 / Ui).mul(e.historyFixStride).mul(U(z(.25).add(pi(te).mul(.75)), z(1), A)), ie = di(re).toVar(), ae = this._emitter(S.w).toVar();
				L(ie.notEqual(0).and(ae.not()), () => {
					let a = ua(A, e.lobeAngleFraction, w, e.lobeVolumePercent).toVar(), o = ma(e.planeDistSensitivity, O, E, C).toVar(), s = pa(ne, A).toVar(), u = fa(w.mul(w), pi(e.roughnessFraction), Hi).toVar(), p = Ta(v).toVar(), m = z(1).add(y).toVar();
					k.mulAssign(m);
					for (let e = -2; e <= Ui; e++) for (let h = -2; h <= Ui; h++) {
						if (h === 0 && e === 0 || Math.abs(h) + Math.abs(e) === 4) continue;
						let g = ha(T.add(X(h, e).mul(ie).mul(X(z(1).div(c), z(1).div(l))))), _ = this._uvToCoord(g), v = K(t, _).w, y = this._worldPosAt(g, v, d, f), b = K(n, _), x = li(b.xyz.mul(2).sub(1)), S = oa(sa(R(x, C)), a, z(0)).toVar(), w = Ea(b.w);
						S.mulAssign(oa(w.mul(w), u.x, u.y));
						let E = K(i, _);
						S.mulAssign(z(1).add(E.y)), S.mulAssign(aa(R(C, y), o.x, o.y)), S.assign(G(this._excluded(v, b.w, Ta(E), p), z(0), S));
						let D = Da(S, K(r, _));
						S.mulAssign(oa(D.w, s.x, s.y)), m.addAssign(S), k.addAssign(D.mul(S));
					}
					k.divAssign(H(m, 1e-6));
				});
				let j = k.x.toVar(), oe = W(y.div(H(e.historyFixFrameNum, Bi))), se = U(j, v.x, oe).toVar();
				q(o, g, Z(se, 0, 0, 0)).toWriteOnly();
				let ce = se.toVar(), le = se.mul(se).toVar(), ue = z(0).toVar(), de = z(0).toVar(), M = (e, n, r) => {
					let a = this._clampCoord(p.add(e), m.add(n)), o = K(t, a).w, s = G(o.greaterThanEqual(Ti), se, K(i, a).x);
					Math.abs(e) <= Wi && Math.abs(n) <= Wi && (ce.addAssign(s), le.addAssign(s.mul(s))), r && (ue.addAssign(s), de.addAssign(s.mul(s)));
				}, fe = e.antiFirefly.greaterThan(.5);
				for (let e = -2; e <= Wi; e++) for (let t = -2; t <= Wi; t++) (t !== 0 || e !== 0) && M(t, e, Math.abs(t) > 1 || Math.abs(e) > 1);
				L(fe, () => {
					for (let e = -3; e <= Gi; e++) for (let t = -3; t <= Gi; t++) Math.abs(t) <= Wi && Math.abs(e) <= Wi || M(t, e, !0);
				}), L(fe, () => {
					let e = 1 / 40, t = ue.mul(e), n = xa(t, de.mul(e)).mul(Ki);
					j.assign(U(j.clamp(t.sub(n), t.add(n)), j, x));
				});
				{
					let t = 1 / 25, n = ce.mul(t), r = xa(n, le.mul(t)).mul(e.fastClampSigmaScale), i = j.clamp(n.sub(r), n.add(r)), a = G(e.maxFast.lessThan(e.maxAccum), z(1), z(0)), o = U(z(1).div(z(1).add(a.mul(y).mul(2))), z(1), x);
					j.assign(U(i, j, o));
				}
				q(a, g, G(ae, k, ya(k, j))).toWriteOnly();
			});
		});
		return this._dispatchOf(d);
	}
	_buildTemporalStabilization(e) {
		let t = this.u, n = this._colorTexNode, r = this._albedoTexNode, i = this._ndTexNode, a = this._snTexNode, o = this._motionTexNode, s = this._nHist, c = this._nData, l = this._nStabRead, u = this._internal, d = this._tmpA, f = this.resW, p = this.resH, m = this.inputFrames, h = this.resetU, g = this.debugMode;
		return Kr(() => {
			let _ = B(Q.x).mul($).add(B(V.x)), v = B(Q.y).mul($).add(B(V.y));
			L(_.lessThan(B(f)).and(v.lessThan(B(p))), () => {
				let f = oi(_, v), p = hi(J(_), J(v)), y = K(i, f).w, b = K(n, f).toVar();
				L(y.greaterThanEqual(Ti), () => {
					q(d, p, b).toWriteOnly(), q(e, p, Z(K(s, f).x, 0, 0, 0)).toWriteOnly(), q(u, p, Z(0, 1, 0, 0)).toWriteOnly(), Jr();
				});
				let x = K(a, f).w, S = Ea(x), C = this._pixelUv(_, v), w = K(o, f), T = C.sub(w.xy).toVar(), E = K(c, f).toVar(), D = E.y.toVar(), O = J(E.z.add(.5)).toVar(), k = E.w.greaterThan(.5), A = this._bilinear(T), ee = [
					1,
					2,
					4,
					8
				].map((e) => G(O.bitAnd(J(e)).notEqual(J(0)), z(1), z(0))), te = A.customWeights(ee).map((e) => e.toVar()), ne = pi(W(A.filter(ee))).toVar(), re = K(s, f).toVar(), ie = re.x.toVar(), ae = ie.toVar(), j = ie.mul(ie).toVar();
				for (let e = -1; e <= 1; e++) for (let t = -1; t <= 1; t++) {
					if (t === 0 && e === 0) continue;
					let n = this._clampCoord(_.add(t), v.add(e)), r = K(i, n).w, a = G(r.greaterThanEqual(Ti), ie, K(s, n).x);
					ae.addAssign(a), j.addAssign(a.mul(a));
				}
				ae.divAssign(9), j.divAssign(9);
				let oe = xa(ae, j).toVar();
				L(D.lessThan(t.historyFixFrameNum).and(this._emitter(x).not()), () => {
					ie.assign(ci(ie, ae.mul(z(1.2).add(z(1).div(D.add(1))))));
				});
				let se = H(this._sampleHistory((e) => K(l, e), T, A, te, k).x, 0).toVar(), ce = oe.mul(t.antilag.x), le = t.antilag.y.mul(4), ue = se.clamp(ae.sub(ce), ae.add(ce)), de = se.sub(ue).abs().div(H(se, ue).add(Bi)), M = z(1).div(z(1).add(de.mul(D.mul(ne)).div(le))).toVar(), fe = ci(D, t.historyFixFrameNum);
				D.assign(U(fe, D, M));
				let pe = m.add(1), me = this._handover(pe), he = ne.mul(z(1).sub(this._advancedNonLinear(D.mul(z(1).sub(me)).div(pe)))).mul(M).toVar(), ge = z(1).add(he.mul(6)), _e = t.stabilizationStrength.mul(z(1).sub(h)), ve = se.clamp(ae.sub(oe.mul(ge)), ae.add(oe.mul(ge))), ye = U(ie, ve, ci(he, _e)).toVar();
				re.assign(ya(re, ye)), q(e, p, Z(ye, 0, 0, 0)).toWriteOnly();
				let be = t.maxAccum.mul(z(1).sub(h));
				q(u, p, Z(ci(D.add(1), be), S, 0, 0)).toWriteOnly();
				let xe = K(r, f), Se = _a(re.xyz).mul(Ca(xe.xyz)).add(this._emissionAt(f)), Ce = Z(Se, b.w).toVar();
				L(g.equal(B(1)), () => {
					let e = W(D.div(H(t.maxAccum, 1)));
					Ce.assign(Z(z(1).sub(e), e, .2, 1));
				}).ElseIf(g.equal(B(2)), () => {
					Ce.assign(Z(_i(re.w), 1));
				}).ElseIf(g.equal(B(3)), () => {
					Ce.assign(Z(_i(S), 1));
				}).ElseIf(g.equal(B(4)), () => {
					let e = E.x.div(E.x.add(1));
					Ce.assign(Z(_i(e), 1));
				}).ElseIf(g.equal(B(5)), () => {
					Ce.assign(Z(_i(z(O.bitAnd(J(15))).div(15)), 1));
				}), q(d, p, Ce).toWriteOnly();
			});
		})().compute([
			this._dispatchX,
			this._dispatchY,
			1
		], [
			$,
			$,
			1
		]);
	}
	_buildBlend(e) {
		this._kSnap?.dispose(), this._kBlend?.dispose(), this._snapAttr?.dispose?.(), this._snapAttr = a(e * 2, 1), this._snapCapacity = e, this._snapshots = [null, null];
		let t = mi(this._snapAttr, "float"), r = mi(this._snapAttr, "float").toReadOnly(), i = this._colorTexNode, o = this._nTmpA, s = this._tmpB, c = this.resW, l = this.resH, u = ta, d = (e) => Kr(() => {
			let t = B(Q.x).mul($).add(B(V.x)), n = B(Q.y).mul($).add(B(V.y));
			L(t.lessThan(B(c)).and(n.lessThan(B(l))), () => e(t, n));
		})().compute([
			this._dispatchX,
			this._dispatchY,
			1
		], [
			$,
			$,
			1
		]), f = (e, t) => J(t).mul(J(c)).add(J(e));
		this._kSnap = d((e, r) => {
			t.element(this.snapOffset.add(f(e, r))).assign(n(K(i, oi(e, r)).xyz));
		}), this._kBlend = d((e, t) => {
			let a = z(0).toVar(), d = z(0).toVar(), p = B(c).sub(1), m = B(l).sub(1);
			for (let s = -1; s <= u; s++) for (let c = -1; c <= u; c++) {
				let l = ei(e.add(c), 0, p), u = ei(t.add(s), 0, m), h = oi(l, u), g = n(K(o, h).xyz).sub(n(K(i, h).xyz));
				a.addAssign(g.mul(g));
				let _ = f(l, u), v = r.element(this.newerOffset.add(_)).sub(r.element(this.olderOffset.add(_)));
				d.addAssign(v.mul(v));
			}
			let h = oi(e, t), g = K(o, h), _ = zi({
				denoised: g.xyz,
				input: K(i, h).xyz,
				change: a.div(9),
				variance: d.mul(this.varianceScale).div(9),
				weight: z(1)
			});
			q(s, hi(J(e), J(t)), Z(_, g.w)).toWriteOnly();
		});
		let p = o.value;
		o.value = this._placeholder;
		for (let e of [this._kSnap, this._kBlend]) this.renderer.compute(e);
		o.value = p;
	}
	_blendTowardsInput(e) {
		let t = this.pathTracer, n = this.resW.value * this.resH.value;
		if (!t || t.activeIntegrator || !(n > 0)) return !1;
		this._snapCapacity < n && this._buildBlend(n);
		let r = t.tracedFrames - e, i = 31 - Math.clz32(e);
		if (!(e & e - 1)) {
			let t = this._snapshots[i & 1];
			(t?.samples !== e || t.start !== r) && (this.snapOffset.value = (i & 1) * this._snapCapacity, this.renderer.compute(this._kSnap), this._snapshots[i & 1] = {
				samples: e,
				start: r
			});
		}
		let a = this._snapshots[i & 1], o = this._snapshots[i - 1 & 1];
		return i < 1 || a?.samples !== 2 ** i || a.start !== r || o?.samples !== 2 ** (i - 1) || o.start !== r ? !1 : (this.newerOffset.value = (i & 1) * this._snapCapacity, this.olderOffset.value = (i - 1 & 1) * this._snapCapacity, this.varianceScale.value = 2 ** i / e, this.renderer.compute(this._kBlend), !0);
	}
	setupEventListeners() {
		this.on("pipeline:historyReset", () => this.resetHistory());
	}
	resetHistory() {
		this._needsReset = !0;
	}
	_updateCamera() {
		let e = this.pathTracer;
		if (!e?.uniforms) return;
		let t = e.uniforms.get("cameraWorldMatrix").value, n = e.uniforms.get("cameraViewMatrix").value, r = e.uniforms.get("cameraProjectionMatrixInverse").value, i = e.uniforms.get("cameraProjectionMatrix").value;
		this._camInitialized && (this.prevCamView.value.copy(this.camView.value), this.prevCamPos.value.copy(this.camPos.value), this.prevViewVector.value.copy(this.viewVector.value)), this.camWorld.value.copy(t), this.camProjInv.value.copy(r), this.camView.value.copy(n), this.camPos.value.setFromMatrixPosition(t), this.viewVector.value.setFromMatrixColumn(t, 2).normalize(), this.cameraRay.sync(e.uniforms), this._camInitialized ||= (this.prevCamView.value.copy(n), this.prevCamPos.value.copy(this.camPos.value), this.prevViewVector.value.copy(this.viewVector.value), !0);
		let a = i.elements[5] || 1, o = 1 / (.5 * this.resH.value * a);
		this.minRectDimMulUnproject.value = Math.min(this.resW.value, this.resH.value) * o;
	}
	_updateRotators(e) {
		let t = (t, n) => {
			let r = Oa(e * 3 + n) * Math.PI * 2;
			t.value.set(Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r));
		};
		t(this.rotPre, 0), t(this.rotBlur, 1), t(this.rotPost, 2);
	}
	render(e) {
		if (!this.enabled) return;
		let t = e.getTexture("pathtracer:color"), n = e.getTexture("pathtracer:albedo"), r = e.getTexture("pathtracer:normalDepth"), i = e.getTexture("pathtracer:shadingNormal"), a = e.getTexture("motionVector:screenSpace");
		if (!t) return;
		if (!n || !r || !i || !a) {
			e.setTexture("nrd:output", t);
			return;
		}
		let o = t.image;
		o && o.width > 0 && o.height > 0 && (o.width !== this.outputTarget.width || o.height !== this.outputTarget.height) && this.setSize(o.width, o.height);
		let s = e.getState("pathtracer:samples") ?? this.pathTracer?.frameCount ?? 0;
		if (s + 1 >= this.u.handoverFrames.value) {
			e.setTexture("nrd:output", t), this._needsReset = !0;
			return;
		}
		let c = this.pathTracer?.getEmission?.() ?? null;
		if (this._emissionNode.value = c?.attr ?? this._emissionStandIn, this.emissionOn.value = +!!c, this._colorTexNode.value = t, this._albedoTexNode.value = n, this._ndTexNode.value = r, this._snTexNode.value = i, this._motionTexNode.value = a, this._updateCamera(), this.inputFrames.value = s, this._updateRotators(this.pathTracer?.uniforms?.get("seedFrame")?.value ?? e.getState("frame") ?? 0), this.resetU.value = +!!this._needsReset, !this._compiled) {
			for (let e of this._kernels) this.renderer.compute(e);
			this._compiled = !0;
		}
		this._nTmpA.value = this._tmpA, this._nTmpB.value = this._tmpB, this._nHist.value = this._hist, this._nFast.value = this._fastHist, this._nInternal.value = this._internal, this._nGeom.value = this._geomPrev, this._nData.value = this._dataT, this._nStabRead.value = this._stabPing === 0 ? this._stabB : this._stabA, this.renderer.compute(this._kPre), this.renderer.compute(this._kTa), this.renderer.compute(this._kHf), this.renderer.compute(this._kBlur), this.renderer.compute(this._kPost), this.renderer.compute(this._stabPing === 0 ? this._kTsA : this._kTsB);
		let l = this._blendTowardsInput(s + 1);
		this.renderer.copyTextureToTexture(l ? this._tmpB : this._tmpA, this.outputTarget.texture), e.setTexture("nrd:output", this.outputTarget.texture), this._stabPing = 1 - this._stabPing, this._needsReset = !1, this._needsReset = !1;
	}
	setSize(e, t) {
		for (let n of this._storage()) n.setSize(e, t);
		this.outputTarget.setSize(e, t), this.outputTarget.texture.needsUpdate = !0, this.resW.value = e, this.resH.value = t, this._dispatchX = Math.ceil(e / $), this._dispatchY = Math.ceil(t / $);
		let n = [
			this._dispatchX,
			this._dispatchY,
			1
		];
		for (let e of [
			...this._kernels,
			this._kSnap,
			this._kBlend
		]) e && (e.dispatchSize = n);
		this._snapshots = [null, null], this._needsReset = !0;
	}
	releaseGPUMemory() {
		this._disposeStorage(), this._disposeBlend(), this.context?.removeTexture("nrd:output"), this.outputTarget?.texture?.dispose(), this._needsReset = !0;
	}
	dispose() {
		this._releaseHitDistance?.(), this._releaseHitDistance = null, this._releaseEmission?.(), this._releaseEmission = null, this._emissionStandIn.dispose(), this._disposeKernels(), this._disposeStorage(), this._disposeBlend(), this.outputTarget?.dispose();
		for (let e of [
			this._colorTexNode,
			this._albedoTexNode,
			this._ndTexNode,
			this._snTexNode,
			this._motionTexNode
		]) e?.dispose();
		for (let e of this._readNodes) e.dispose();
		this._readNodes.length = 0, this._placeholder.dispose();
	}
}, Aa = {
	autoExposure: !1,
	autoExposureMetering: "center",
	autoExposureStrength: .3,
	autoExposureKeyValue: .18,
	autoExposureMinExposure: 2 ** -8,
	autoExposureMaxExposure: 256,
	autoExposureAdaptSpeedBright: 3,
	autoExposureAdaptSpeedDark: 1
}, ja = [
	"average",
	"center",
	"spot"
], Ma = 64, Na = 8, Pa = 8, Fa = 256, Ia = -16, La = 28 / Fa, Ra = 2 ** -24, za = 65536, Ba = 256, Va = 128, Ha = 1.5, Ua = .01, Wa = .06, Ga = .25, Ka = 4, qa = .3, Ja = 1.5, Ya = 3, Xa = [
	.2126,
	.7152,
	.0722
], Za = .999, Qa = {
	transparent: 0,
	environment: 1,
	color: 2
};
function $a(e, t, n, r, i) {
	let a = t - e;
	if (a === 0 || !(n > 0)) return e;
	let o = Math.max(a < 0 ? r : i, .001);
	if (n === Infinity) return t;
	let s = Math.min(o * n, Math.abs(a) * (1 - Math.exp(-o * n / Ha)));
	return e + Math.sign(a) * s;
}
function eo(e, t, n) {
	let r = Math.abs(e);
	return e * (r <= Ja ? n : r >= Ya ? 1 : n + (1 - n) * (r - Ja) / 1.5) + n * (t - e);
}
function to(e, t) {
	if (!e) return t.fromArray(Xa);
	let n = new Cr().set(...e).invert().elements;
	return t.set(Xa[0] * n[0] + Xa[1] * n[1] + Xa[2] * n[2], Xa[0] * n[3] + Xa[1] * n[4] + Xa[2] * n[5], Xa[0] * n[6] + Xa[1] * n[7] + Xa[2] * n[8]);
}
var no = (e) => e < 16 ? 1 : e < 64 ? 4 : 16, ro = class extends k {
	constructor(e, t = {}) {
		super("AutoExposure", {
			...t,
			executionMode: ee.ALWAYS
		}), this.renderer = e, this.metering = t.metering ?? Aa.autoExposureMetering, this.meteringPoint = new Hr(.5, .5), this.keyValue = t.keyValue ?? Aa.autoExposureKeyValue, this.minExposure = t.minExposure ?? Aa.autoExposureMinExposure, this.maxExposure = t.maxExposure ?? Aa.autoExposureMaxExposure, this.adaptSpeedBright = t.adaptSpeedBright ?? Aa.autoExposureAdaptSpeedBright, this.adaptSpeedDark = t.adaptSpeedDark ?? Aa.autoExposureAdaptSpeedDark, this.centerWeight = t.centerWeight ?? 8, this.strength = t.strength ?? Aa.autoExposureStrength, this.instant = !1, this.holdSamples = 0, this.onChange = null, this._lowU = Y(t.lowPercentile ?? .1), this._highU = Y(t.highPercentile ?? .9), this._falloffU = Y(new Hr()), this._pointU = Y(new Hr(.5, .5)), this._lumWeightsU = Y(new I().fromArray(Xa)), this._backdropModeU = Y(Qa.transparent, "int"), this._widthU = Y(1, "int"), this._heightU = Y(1, "int"), this._strideU = Y(1, "int"), this._gridXU = Y(Ma, "int"), this._gridYU = Y(Ma, "int"), this._inputNode = new rr(), this._workingMatrix = void 0, this._histogram = $r(Fa, "uint").toAtomic(), this._result = $r(1, "vec4"), this._readback = new $n(16), this._readback.name = "AutoExposure", this._kernels = [this._buildTileKernel(), this._buildResolveKernel()], this._compensation = 1, this._exposureEV = 0, this._targetEV = null, this._viewEV = null, this._roomEV = null, this._clock = 0, this._movingUntil = -1, this._viewMoves = 0, this._landed = null, this._meteredLog2 = null, this._snap = !0, this._lastUpdate = null, this._accumulating = !1, this._emittedEV = null, this._pending = null, this._generation = 0, this._restarts = 0, this._meteredAt = {
			restarts: -1,
			samples: -1
		}, this._stale = !1, this._disposed = !1;
	}
	_buildTileKernel() {
		let e = this._inputNode, t = this._histogram, n = this._widthU, r = this._heightU, i = this._strideU, a = this._gridXU, o = this._gridYU, s = this._lumWeightsU, c = this._falloffU, l = this._pointU, u = this._backdropModeU;
		return Kr(() => {
			let d = V.y.mul(J(Pa)).add(V.x), f = B(Q.x), p = B(Q.y), m = f.mul(n).div(a).toVar(), h = f.add(B(1)).mul(n).div(a).toVar(), g = p.mul(r).div(o).toVar(), _ = p.add(B(1)).mul(r).div(o).toVar(), v = i.mul(B(Pa)), y = z(0).toVar(), b = z(0).toVar();
			qr({
				start: g.add(B(V.y)),
				end: _,
				type: "int",
				condition: "<",
				update: v,
				name: "py"
			}, ({ py: t }) => {
				qr({
					start: m.add(B(V.x)),
					end: h,
					type: "int",
					condition: "<",
					update: v,
					name: "px"
				}, ({ px: n }) => {
					let r = K(e, oi(n, t)), i = R(r.xyz, s).toVar(), a = ri(i).bitAnd(J(2139095040)).notEqual(J(2139095040)), o = r.w.clamp(0, 1), c = G(u.equal(B(Qa.environment)), z(1), G(u.equal(B(Qa.color)), G(o.greaterThanEqual(Za), z(1), z(0)), o));
					y.addAssign(G(a, i.clamp(0, 1e6), z(0)).mul(c)), b.addAssign(c);
				});
			});
			let x = yi("float", 64), S = yi("float", 64);
			x.element(d).assign(y), S.element(d).assign(b), bi();
			for (let e = 32; e > 0; e >>= 1) L(d.lessThan(J(e)), () => {
				x.element(d).addAssign(x.element(d.add(J(e)))), S.element(d).addAssign(S.element(d.add(J(e))));
			}), bi();
			L(d.equal(J(0)), () => {
				let e = x.element(J(0)).toVar(), i = S.element(J(0)).toVar(), a = (e) => e.div(v).mul(B(Pa)).add(ci(e.mod(v), B(Pa))), o = z(a(h.sub(m)).mul(a(_.sub(g))));
				L(i.greaterThan(0).and(e.greaterThan(i.mul(Ra))), () => {
					let a = si(e.div(i)), s = J(a.sub(Ia).div(La).floor().clamp(0, 255)), u = X(z(m.add(h)).div(z(n)), z(g.add(_)).div(z(r))).mul(.5).sub(l), d = ti(R(u.mul(u), c).negate()).mul(i.div(H(o, 1))), f = J(d.mul(za).add(.5));
					L(f.greaterThan(J(0)), () => {
						Xr(t.element(s), f);
					});
				});
			});
		})().compute([
			Ma,
			Ma,
			1
		], [
			Pa,
			Pa,
			1
		]);
	}
	_buildResolveKernel() {
		let e = this._histogram, t = this._result, n = this._lowU, r = this._highU;
		return Kr(() => {
			let i = V.x, a = z(Zr(e.element(i))).toVar();
			Qr(e.element(i), J(0));
			let o = yi("float", Fa), s = yi("float", Fa);
			o.element(i).assign(a), bi();
			for (let e = 1; e < Fa; e <<= 1) {
				let t = o.element(i).toVar();
				L(i.greaterThanEqual(J(e)), () => {
					t.addAssign(o.element(i.sub(J(e))));
				}), bi(), o.element(i).assign(t), bi();
			}
			let c = o.element(J(255)).toVar(), l = o.element(i).toVar();
			bi();
			let u = H(ci(l, c.mul(r)).sub(H(l.sub(a), c.mul(n))), 0);
			o.element(i).assign(u), s.element(i).assign(u.mul(z(i).add(.5).mul(La).add(Ia))), bi();
			for (let e = 128; e > 0; e >>= 1) L(i.lessThan(J(e)), () => {
				o.element(i).addAssign(o.element(i.add(J(e)))), s.element(i).addAssign(s.element(i.add(J(e))));
			}), bi();
			L(i.equal(J(0)), () => {
				let e = o.element(J(0));
				t.element(J(0)).assign(Z(s.element(J(0)).div(H(e, 1e-6)), c.div(za), e.div(za), 1));
			});
		})().compute([
			1,
			1,
			1
		], [
			Fa,
			1,
			1
		]);
	}
	setupEventListeners() {
		this.on("pipeline:reset", () => this._restarts++), this.on("pipeline:lightingChanged", () => this.resetHistory());
	}
	render(e) {
		if (!this.enabled) return;
		let t = e.getState("pathtracer:samples") ?? 0;
		if (this._accumulating = t >= 2, !this._pending) {
			let n = this._meteredAt, r = this._stale || this._targetEV === null || n.restarts !== this._restarts || t - n.samples >= no(t), i = t < this.holdSamples && this._targetEV !== null && !this._stale;
			r && !i && this._meter(e, t);
		}
		e.setState("autoexposure:value", this.renderer.toneMappingExposure), e.setState("autoexposure:avgLuminance", this.luminance);
	}
	async meter(e = this.context) {
		for (; this._pending;) await this._pending;
		let t = this._meter(e, e?.getState("pathtracer:samples") ?? 0);
		return t ? await t : null;
	}
	_meter(e, t) {
		let n = e?.getTexture("pathtracer:color"), r = n?.image?.width | 0, i = n?.image?.height | 0;
		if (!n || r < 1 || i < 1 || this._disposed) return null;
		this._meteredAt.restarts = this._restarts, this._meteredAt.samples = t, this._stale = !1;
		let a = Ie();
		a !== this._workingMatrix && (this._workingMatrix = a, to(a, this._lumWeightsU.value));
		let o = Math.min(Ma, Math.max(1, Math.floor(r / Na))), s = Math.min(Ma, Math.max(1, Math.floor(i / Na))), c = r / o * (i / s);
		this._gridXU.value = o, this._gridYU.value = s, this._kernels[0].dispatchSize = [
			o,
			s,
			1
		], this._strideU.value = Math.max(1, Math.round(Math.sqrt(c / Ba))), this._widthU.value = r, this._heightU.value = i, this._backdropModeU.value = Qa[e.getState("pathtracer:backdrop")] ?? Qa.transparent, this._updateMeteringPattern(r / i), this._inputNode.value = n, this.renderer.compute(this._kernels);
		let l = this._generation, u = {
			restarts: this._restarts,
			moves: this._viewMoves
		}, d = this.renderer.getArrayBufferAsync(this._result.value, this._readback).then((e) => {
			let t = e?.buffer ? new Float32Array(e.buffer.slice(0, 16)) : null;
			return this._readback.release(), t && l === this._generation && !this._disposed ? this._applyMetering(t, u) : null;
		}, () => (!this._disposed && this._readback._mapped && this._readback.release(), null)).finally(() => {
			this._pending === d && (this._pending = null);
		});
		return this._pending = d, d;
	}
	_updateMeteringPattern(e) {
		let t = this._falloffU.value, n = this._pointU.value;
		if (this.metering === "average") t.set(0, 0);
		else if (this.metering === "spot") {
			t.set(Va * e * e, Va), n.copy(this.meteringPoint);
			return;
		} else t.set(this.centerWeight, this.centerWeight);
		n.set(.5, .5);
	}
	_applyMetering(e, t = this._landed) {
		let [n, r, i] = e;
		if (!this.enabled || !(r > 0 && i > 0) || !Number.isFinite(n)) return null;
		let a = this._viewEV;
		this._meteredLog2 = n, this._viewEV = Math.log2(this.keyValue) - n, this._roomEV === null ? this._roomEV = this._viewEV : t?.moves === this._landed?.moves ? this._roomEV += this._viewEV - a : this._movingUntil = this._clock + qa, this._landed = t;
		let o = this._aim(), s = this._targetEV === null || Math.abs(o - this._targetEV) > Ua;
		return this._targetEV = o, (s || this.settling) && this.onChange?.(), n;
	}
	update(e = performance.now()) {
		let t = this._lastUpdate === null ? 0 : Math.min((e - this._lastUpdate) / 1e3, Ga), n = this.advance(t, this._accumulating);
		return this._lastUpdate = this.settling || this._clock <= this._movingUntil ? e : null, n;
	}
	advance(e, t = !1) {
		if (!this.enabled || this._targetEV === null) return !1;
		e > 0 && e !== Infinity && (this._clock += e, this._clock <= this._movingUntil && (this._roomEV += (this._viewEV - this._roomEV) * (1 - Math.exp(-Math.min(e, Ga) / Ka)), this._targetEV = this._aim()));
		let n = this._exposureEV;
		return this._snap || this.instant ? (this._exposureEV = this._targetEV, this._snap = !1) : (this._exposureEV = t ? n + (this._targetEV - n) * (1 - Math.exp(-e / Wa)) : $a(n, this._targetEV, e, this.adaptSpeedBright, this.adaptSpeedDark), Math.abs(this._targetEV - this._exposureEV) <= Ua && (this._exposureEV = this._targetEV)), this._exposureEV !== n && (this._apply(), !0);
	}
	_inRange(e) {
		return Math.min(Math.max(e, Math.log2(this.minExposure)), Math.log2(this.maxExposure));
	}
	_aim() {
		return this._inRange(eo(this._roomEV, this._viewEV, this.strength));
	}
	noteViewChanged() {
		this._viewMoves++;
	}
	get settling() {
		return this.enabled && this._targetEV !== null && (this._snap || Math.abs(this._targetEV - this._exposureEV) > 0);
	}
	get wantsMetering() {
		return this.enabled && !this._pending && (this._stale || this._targetEV === null);
	}
	_apply() {
		this.renderer.toneMappingExposure = this.enabled ? 2 ** this._exposureEV * this._compensation : this._compensation, !this.enabled || this._emittedEV !== null && Math.abs(this._exposureEV - this._emittedEV) < .005 || (this._emittedEV = this._exposureEV, this.emit("autoexposure:updated", {
			exposure: this.renderer.toneMappingExposure,
			autoExposure: this.getExposure(),
			targetExposure: this._targetEV === null ? null : 2 ** this._targetEV,
			luminance: this.luminance
		}));
	}
	setEnabled(e, t = this._compensation) {
		this._compensation = t, e === this.enabled ? this._apply() : (this.enabled = e, this._emittedEV = null, e && (this.resetHistory(), this._exposureEV = 0), this._apply(), this.onChange?.());
	}
	setCompensation(e) {
		this._compensation = e, this._apply();
	}
	resetHistory() {
		this._generation++, this._targetEV = null, this._viewEV = null, this._roomEV = null, this._landed = null, this._meteredLog2 = null, this._snap = !0;
	}
	getExposure() {
		return 2 ** this._exposureEV;
	}
	get luminance() {
		return this._meteredLog2 === null ? null : 2 ** this._meteredLog2;
	}
	getLuminance() {
		return this.luminance;
	}
	updateParameters(e) {
		let t = e.metering;
		t !== void 0 && ja.includes(t) && (this.metering = t), e.meteringPoint && this.meteringPoint.set(e.meteringPoint.x, e.meteringPoint.y);
		for (let t of [
			"keyValue",
			"minExposure",
			"maxExposure",
			"adaptSpeedBright",
			"adaptSpeedDark",
			"centerWeight",
			"strength"
		]) e[t] !== void 0 && (this[t] = e[t]);
		e.lowPercentile !== void 0 && (this._lowU.value = e.lowPercentile), e.highPercentile !== void 0 && (this._highU.value = e.highPercentile), this._stale = !0, this._meteredLog2 !== null && this._applyMetering([
			this._meteredLog2,
			1,
			1
		]), this.onChange?.();
	}
	reset() {}
	setSize() {}
	dispose() {
		this._disposed = !0, this.onChange = null;
		for (let e of this._kernels) e.dispose();
		this._readback.dispose(), this._inputNode.dispose();
	}
}, io = 8, ao = 12, oo = class {
	constructor(e) {
		this.renderer = e, this.origin = Y(new I()), this.direction = Y(new I(0, 0, -1)), this.skipMesh = Y(-1, "int"), this._out = new tr(new Uint32Array(ao), 1), this._kernel = null, this._ready = null, this._key = null, this._queue = Promise.resolve();
	}
	pick(e, t, n, r = -1) {
		let i = t.clone(), a = n.clone(), o = this._queue.then(() => this._trace(e, i, a, r));
		return this._queue = o.catch(() => {}), o;
	}
	async _trace(e, t, n, r) {
		let i = [
			e.bvhStorageAttr,
			e._bvhParts,
			e._geoParts,
			e._clusterParts,
			e._shadeParts
		];
		if (!this._key || i.some((e, t) => e !== this._key[t])) {
			let t = e.sceneStorageNodes?.();
			if (!t) return;
			this._kernel?.dispose(), this._key = i, this._kernel = this._build(t), this._ready = w.canCompileInBackground ? this.renderer.compileComputeAsync(this._kernel) : null;
		}
		await this._ready, this.origin.value.copy(t), this.direction.value.copy(n), this.skipMesh.value = r, this.renderer.compute(this._kernel);
		let a = new Uint32Array(await this.renderer.getArrayBufferAsync(this._out));
		if (a[0] === 0) return null;
		let o = new Float32Array(a.buffer);
		return {
			point: new I(o[1], o[2], o[3]),
			normal: new I(o[4], o[5], o[6]),
			meshIndex: a[7],
			instanceLeaf: a[8] - 1,
			triangleIndex: a[9]
		};
	}
	_build({ bvh: e, triangles: t }) {
		let n = mi(this._out, "uint", ao), { skipMesh: r } = this;
		return Kr(() => {
			let a = _i(this.origin).toVar(), o = _i(this.direction).toVar();
			n.element(0).assign(J(0)), qr(io, () => {
				let s = p.wrap(De(c({
					origin: a,
					direction: o
				}), e, t)).toVar();
				L(s.didHit.not(), () => {
					Gr();
				}), L(s.meshIndex.notEqual(r), () => {
					n.element(0).assign(J(1)), n.element(1).assign(ri(s.hitPoint.x)), n.element(2).assign(ri(s.hitPoint.y)), n.element(3).assign(ri(s.hitPoint.z)), n.element(4).assign(ri(s.normal.x)), n.element(5).assign(ri(s.normal.y)), n.element(6).assign(ri(s.normal.z)), n.element(7).assign(J(s.meshIndex)), n.element(8).assign(J(s.instanceLeaf.add(B(1)))), n.element(9).assign(J(s.triangleIndex)), Gr();
				}), a.assign(i(s.hitPoint, o));
			});
		})().compute(1, [
			1,
			1,
			1
		]);
	}
	dispose() {
		this._kernel?.dispose(), this._kernel = null, this._key = null, this._out = null;
	}
}, so = /* @__PURE__ */ new WeakMap();
function co(e) {
	let t = e.tlasLeafIndex, n = so.get(e);
	if (n?.leaves === t && n.count === e.count) return n.map;
	let r = /* @__PURE__ */ new Map();
	for (let n = 0; n < e.count; n++) {
		let e = t[n];
		if (e < 0) continue;
		let i = r.get(e);
		i ? i.push(n) : r.set(e, [n]);
	}
	return n = {
		leaves: t,
		count: e.count,
		map: r
	}, so.set(e, n), r;
}
function lo(e, t) {
	let n = e?.meshes ?? [];
	if (t.instanceLeaf < 0) return { object: n[t.meshIndex] ?? null };
	let r = e.instanceTable;
	if (!r || r.clusterCount) return { object: null };
	let i = co(r).get(t.instanceLeaf);
	if (!i) return { object: null };
	let a = i[0];
	if (i.length > 1) {
		let n = e.meshTriangleRanges ?? [];
		a = i.find((e) => {
			let i = n[r.sourceMesh[e]];
			return i && t.triangleIndex >= i.start && t.triangleIndex < i.start + i.count;
		}) ?? a;
	}
	let o = r.sourceMesh[a], s = n[o] ?? null;
	return s?.isInstancedMesh ? {
		object: s,
		instanceId: a - r.placementRunOf(o).start
	} : { object: s };
}
// src/viewer/camera/InteractionManager.js
var uo = new I(), fo = new I();
function po(e, t) {
	return fo.subVectors(e, t.position).dot(t.getWorldDirection(uo));
}
function mo(e, t, n = !1) {
	return n ? e.distance : po(e.point, t);
}
var ho = class extends mr {
	constructor({ scene: e, camera: t, canvas: n, assetLoader: r, pathTracer: i, floorPlane: a, isGeometryOnDisk: o = null, renderer: s = null, sceneProcessor: c = null }) {
		super(), this.renderer = s, this.sceneProcessor = c, this._gpuPick = null, this.scene = e, this.isGeometryOnDisk = o, this.camera = t, this.canvas = n, this.assetLoader = r, this.pathTracer = i, this.floorPlane = a, this.raycaster = new Pr(), this.focusMode = !1, this.focusPointIndicator = null, this.afPointPlacementMode = !1, this.handleAFPointClick = this.handleAFPointClick.bind(this), this.selectedObject = null, this.selectMode = !1, this.clickTimeout = null, this.mouseDownPosition = null, this.dragThreshold = 5, this.handleFocusClick = this.handleFocusClick.bind(this), this.handleSelectClick = this.handleSelectClick.bind(this), this.handleSelectDoubleClick = this.handleSelectDoubleClick.bind(this), this.handleMouseDown = this.handleMouseDown.bind(this), this.handleMouseUp = this.handleMouseUp.bind(this), this.handleContextMenu = this.handleContextMenu.bind(this), this.handleContextPointerDown = this.handleContextPointerDown.bind(this), this.handleContextPointerUp = this.handleContextPointerUp.bind(this), this.contextPointerDownPosition = null, this.canvas.addEventListener("pointerdown", this.handleContextPointerDown), this.canvas.addEventListener("pointerup", this.handleContextPointerUp), this.canvas.addEventListener("contextmenu", this.handleContextMenu), this._overlayManager = null, this._transformManager = null, this._appDispatch = null, this._orbitControls = null, this._helperScene = null;
	}
	setDependencies({ overlayManager: e, transformManager: t, appDispatch: n, orbitControls: r, helperScene: i }) {
		this._overlayManager = e || null, this._transformManager = t || null, this._appDispatch = n || null, this._orbitControls = r || null, this._helperScene = i || null;
	}
	select(e) {
		let t = this._overlayManager?.getHelper("outline");
		t && t.setSelectedObjects(e && !this.isGeometryOnDisk?.() ? [e] : []), this.selectedObject = e || null, e ? this._transformManager?.attach(e) : this._transformManager?.detach(), this._appDispatch?.({
			type: N.OBJECT_SELECTED,
			object: e || null
		});
	}
	highlight(e) {
		let t = this._overlayManager?.getHelper("outline"), n = e ?? this.selectedObject;
		t && t.setSelectedObjects(n && !this.isGeometryOnDisk?.() ? [n] : []);
	}
	deselect() {
		this.select(null);
	}
	disableMode() {
		this.disableSelectMode(), this._transformManager?.detach();
	}
	on(e, t) {
		return this.addEventListener(e, t), () => this.removeEventListener(e, t);
	}
	toggleFocusMode() {
		return this.focusMode = !this.focusMode, this.canvas.style.cursor = this.focusMode ? "crosshair" : "", this.focusMode ? this.canvas.addEventListener("click", this.handleFocusClick) : this.canvas.removeEventListener("click", this.handleFocusClick), this._orbitControls && (this._orbitControls.enabled = !this.focusMode), this.dispatchEvent({
			type: "focusModeChanged",
			enabled: this.focusMode
		}), this.focusMode;
	}
	async handleFocusClick(e) {
		let { x: t, y: n } = this.getMouseCoordinates(e), r = await this.pickSurfaceAsync(t, n, { anySurface: !0 });
		if (r) {
			let e = Ye(this.pathTracer?.cameraProjection?.value), t = mo(r, this.camera, e);
			this.showFocusPoint(r.point), this.toggleFocusMode(), this.dispatchEvent({
				type: "focusChanged",
				distance: t / this.assetLoader.getSceneScale(),
				worldDistance: t
			});
		}
	}
	showFocusPoint(e) {
		this.focusPointIndicator && this.scene.remove(this.focusPointIndicator);
		let t = this.assetLoader.getSceneScale() * .02, n = new Rr(t, 16, 16), r = new Tr({
			color: 65280,
			transparent: !0,
			opacity: .8,
			depthTest: !1
		});
		this.focusPointIndicator = new wr(n, r), this.focusPointIndicator.position.copy(e), this.scene.add(this.focusPointIndicator), setTimeout(() => {
			this.focusPointIndicator &&= (this.scene.remove(this.focusPointIndicator), null);
		}, 2e3);
	}
	enterAFPointPlacementMode() {
		this.afPointPlacementMode = !0, this.canvas.style.cursor = "crosshair", this.canvas.addEventListener("click", this.handleAFPointClick), this._orbitControls && (this._orbitControls.enabled = !1);
	}
	exitAFPointPlacementMode() {
		this.afPointPlacementMode = !1, this.canvas.style.cursor = "", this.canvas.removeEventListener("click", this.handleAFPointClick), this._orbitControls && (this._orbitControls.enabled = !0);
	}
	handleAFPointClick(e) {
		let t = this.canvas.getBoundingClientRect(), n = (e.clientX - t.left) / t.width, r = (e.clientY - t.top) / t.height;
		this.exitAFPointPlacementMode(), this.dispatchEvent({
			type: "afPointPlaced",
			point: {
				x: n,
				y: r
			}
		});
	}
	toggleSelectMode() {
		return this.selectMode = !this.selectMode, this.canvas.style.cursor = this.selectMode ? "pointer" : "", this.selectMode ? (this.canvas.addEventListener("mousedown", this.handleMouseDown), this.canvas.addEventListener("mouseup", this.handleMouseUp), this.canvas.addEventListener("click", this.handleSelectClick), this.canvas.addEventListener("dblclick", this.handleSelectDoubleClick)) : (this.canvas.removeEventListener("mousedown", this.handleMouseDown), this.canvas.removeEventListener("mouseup", this.handleMouseUp), this.canvas.removeEventListener("click", this.handleSelectClick), this.canvas.removeEventListener("dblclick", this.handleSelectDoubleClick), this.clickTimeout &&= (clearTimeout(this.clickTimeout), null), this.mouseDownPosition = null), this.dispatchEvent({
			type: "selectModeChanged",
			enabled: this.selectMode
		}), this.selectMode;
	}
	disableSelectMode() {
		this.selectMode && (this.selectMode = !1, this.canvas.style.cursor = "", this.canvas.removeEventListener("mousedown", this.handleMouseDown), this.canvas.removeEventListener("mouseup", this.handleMouseUp), this.canvas.removeEventListener("click", this.handleSelectClick), this.canvas.removeEventListener("dblclick", this.handleSelectDoubleClick), this.clickTimeout &&= (clearTimeout(this.clickTimeout), null), this.mouseDownPosition = null, this.dispatchEvent({
			type: "selectModeChanged",
			enabled: !1
		}));
	}
	handleMouseDown(e) {
		this.mouseDownPosition = {
			x: e.clientX,
			y: e.clientY,
			button: e.button
		};
	}
	wasMouseDragged(e) {
		if (!this.mouseDownPosition) return !1;
		let t = Math.abs(e.clientX - this.mouseDownPosition.x), n = Math.abs(e.clientY - this.mouseDownPosition.y);
		return Math.sqrt(t * t + n * n) > this.dragThreshold;
	}
	async handleSelectClick(e) {
		if (this.wasMouseDragged(e)) {
			this.mouseDownPosition = null;
			return;
		}
		if (this.mouseDownPosition = null, e.detail > 1) {
			clearTimeout(this.clickTimeout), this.clickTimeout = null;
			return;
		}
		let t = this.getMouseCoordinates(e);
		this.raycaster.setFromCamera(t, this.camera);
		let n = this._pickLightHelper(), r = await this.pickSurfaceAsync(t.x, t.y);
		if (!this.camera) return;
		let i = null;
		r && n ? i = r.distance <= n.distance ? r.object : n.light : r ? i = r.object : n && (i = n.light), i ? this.selectedObject?.uuid === i.uuid ? (clearTimeout(this.clickTimeout), this.clickTimeout = setTimeout(() => {
			this.clickTimeout = null, this.dispatchEvent({
				type: "objectDeselected",
				object: i,
				uuid: i.uuid
			});
		}, 250)) : this.dispatchEvent({
			type: "objectSelected",
			object: i,
			uuid: i.uuid
		}) : this.dispatchEvent({ type: "objectDeselected" });
	}
	async handleSelectDoubleClick(e) {
		if (this.wasMouseDragged(e)) {
			this.mouseDownPosition = null;
			return;
		}
		this.mouseDownPosition = null, this.clickTimeout &&= (clearTimeout(this.clickTimeout), null);
		let t = this.getMouseCoordinates(e), n = (await this.pickSurfaceAsync(t.x, t.y))?.object;
		n && this.dispatchEvent({
			type: "objectDoubleClicked",
			object: n,
			uuid: n.uuid
		});
	}
	handleMouseUp() {}
	handleContextPointerDown(e) {
		e.button === 2 && (this.contextPointerDownPosition = {
			x: e.clientX,
			y: e.clientY
		});
	}
	handleContextPointerUp(e) {
		if (e.button !== 2) return;
		if (this.contextPointerDownPosition) {
			let t = Math.abs(e.clientX - this.contextPointerDownPosition.x), n = Math.abs(e.clientY - this.contextPointerDownPosition.y);
			if (Math.sqrt(t * t + n * n) > this.dragThreshold) {
				this.contextPointerDownPosition = null;
				return;
			}
		} else return;
		this.contextPointerDownPosition = null;
		let t = this.selectedObject;
		t && this.dispatchEvent({
			type: "contextMenuRequested",
			x: e.clientX,
			y: e.clientY,
			selectedObject: t
		});
	}
	handleContextMenu(e) {
		e.preventDefault();
	}
	getMouseCoordinates(e) {
		let t = this.canvas.getBoundingClientRect();
		return {
			x: (e.clientX - t.left) / t.width * 2 - 1,
			y: -((e.clientY - t.top) / t.height) * 2 + 1
		};
	}
	_intersectScene() {
		return this.raycaster.near = this._clipNear(), this.isGeometryOnDisk?.() ? [] : this.raycaster.intersectObjects(this.scene.children, !0);
	}
	_clipNear() {
		let e = this.camera.userData?.clipStart ?? 0;
		return e > 0 && !this.camera.isOrthographicCamera ? e / Math.max(this.raycaster.ray.direction.dot(this.camera.getWorldDirection(uo)), 1e-4) : 0;
	}
	pickSurface(e, t) {
		return this.raycaster.setFromCamera({
			x: e,
			y: t
		}, this.camera), this.filterValidIntersects(this._intersectScene())[0] ?? null;
	}
	async pickSurfaceAsync(e, t, { anySurface: n = !1 } = {}) {
		if (!this.renderer || !this.pathTracer) return this.pickSurface(e, t);
		this.raycaster.setFromCamera({
			x: e,
			y: t
		}, this.camera);
		let r = this.raycaster.ray.origin.clone(), i = this.raycaster.ray.direction.clone(), a = r.clone().addScaledVector(i, this._clipNear());
		this._gpuPick ??= new oo(this.renderer);
		let o = n ? -1 : this.floorPlane?.userData?.meshIndex ?? -1, s = await this._gpuPick.pick(this.pathTracer, a, i, o);
		if (!this.camera) return null;
		if (s === void 0) return this.pickSurface(e, t);
		if (s === null) return null;
		let { object: c, instanceId: l } = lo(this.sceneProcessor?.(), s), u = c && (n || this.filterValidIntersects([{ object: c }]).length > 0);
		return {
			point: s.point,
			distance: s.point.distanceTo(r),
			object: u ? c : null,
			instanceId: l,
			normal: s.normal
		};
	}
	filterValidIntersects(e) {
		return e.filter((e) => {
			let t = e.object;
			return t !== this.focusPointIndicator && t !== this.floorPlane && !t.name.includes("Helper") && t.type === "Mesh";
		});
	}
	_pickLightHelper() {
		if (!this._helperScene || this._helperScene.children.length === 0) return null;
		let e = this.raycaster.intersectObjects(this._helperScene.children, !0);
		for (let t of e) {
			let e = t.object;
			for (; e;) {
				if (e.light) return {
					distance: t.distance,
					light: e.light
				};
				e = e.parent;
			}
		}
		return null;
	}
	updateDependencies({ scene: e, camera: t, floorPlane: n }) {
		e && (this.scene = e), t && (this.camera = t), n && (this.floorPlane = n);
	}
	wireAppEvents(e) {
		this.addEventListener("objectSelected", (t) => {
			this.select(t.object), e.refreshFrame(), e.dispatchEvent({
				type: N.OBJECT_SELECTED,
				object: t.object,
				uuid: t.uuid
			});
		}), this.addEventListener("objectDeselected", (t) => {
			this.select(null), e.refreshFrame(), e.dispatchEvent({
				type: N.OBJECT_DESELECTED,
				object: t.object,
				uuid: t.uuid
			});
		}), this.addEventListener("selectModeChanged", (t) => {
			e.dispatchEvent({
				type: N.SELECT_MODE_CHANGED,
				enabled: t.enabled
			});
		}), this.addEventListener("objectDoubleClicked", (t) => {
			this.select(t.object), e.refreshFrame(), e.dispatchEvent({
				type: N.OBJECT_DOUBLE_CLICKED,
				object: t.object,
				uuid: t.uuid
			});
		}), this.addEventListener("focusChanged", (t) => {
			e.settings.set("focusDistance", t.worldDistance), e.dispatchEvent({
				type: N.FOCUS_CHANGED,
				distance: t.distance
			});
		}), this.addEventListener("afPointPlaced", (t) => {
			e.dispatchEvent({
				type: N.AF_POINT_PLACED,
				point: t.point
			});
		});
	}
	dispose() {
		this.canvas.removeEventListener("click", this.handleAFPointClick), this.canvas.removeEventListener("click", this.handleFocusClick), this.canvas.removeEventListener("mousedown", this.handleMouseDown), this.canvas.removeEventListener("mouseup", this.handleMouseUp), this.canvas.removeEventListener("click", this.handleSelectClick), this.canvas.removeEventListener("dblclick", this.handleSelectDoubleClick), this.canvas.removeEventListener("contextmenu", this.handleContextMenu), this.canvas.removeEventListener("pointerdown", this.handleContextPointerDown), this.canvas.removeEventListener("pointerup", this.handleContextPointerUp), this.clickTimeout &&= (clearTimeout(this.clickTimeout), null), this.mouseDownPosition = null, this.contextPointerDownPosition = null, this.focusPointIndicator &&= (this.scene.remove(this.focusPointIndicator), null), this.canvas.style.cursor = "", this.scene = null, this.camera = null, this.canvas = null, this.assetLoader = null, this.pathTracer = null, this.floorPlane = null, this.raycaster = null, this._gpuPick?.dispose(), this._gpuPick = null, this.renderer = null, this.sceneProcessor = null;
	}
}, go = 8, _o = 4, vo = .25, yo = Sr.degToRad(89), bo = .25, xo = {
	KeyD: [
		1,
		0,
		0
	],
	ArrowRight: [
		1,
		0,
		0
	],
	KeyA: [
		-1,
		0,
		0
	],
	ArrowLeft: [
		-1,
		0,
		0
	],
	KeyW: [
		0,
		1,
		0
	],
	ArrowUp: [
		0,
		1,
		0
	],
	KeyS: [
		0,
		-1,
		0
	],
	ArrowDown: [
		0,
		-1,
		0
	],
	KeyE: [
		0,
		0,
		1
	],
	KeyQ: [
		0,
		0,
		-1
	]
}, So = "input, textarea, select, [contenteditable]:not([contenteditable=\"false\"]), [role=textbox], [role=combobox], [role=listbox], [role=menu], [role=menuitem]", Co = (e) => e.shiftKey ? _o : e.altKey ? vo : 1, wo = { type: "change" }, To = { type: "start" }, Eo = new I(), Do = new I(), Oo = new I(), ko = new I(), Ao = new Mr(), jo = class extends ur {
	constructor(e, t, n) {
		super(e, t), this.orbit = n, this.enabled = !1, this.speed = 1 / go, this._held = /* @__PURE__ */ new Set(), this._factor = 1, this._lastTime = 0, this._drag = null, this._onKeyDown = this._onKeyDown.bind(this), this._onKeyUp = this._onKeyUp.bind(this), this.release = this.release.bind(this), this._onPointerDown = this._onPointerDown.bind(this), this._onPointerMove = this._onPointerMove.bind(this), this._onPointerUp = this._onPointerUp.bind(this), t && this.connect(t);
	}
	get active() {
		return this.enabled && this.orbit.enabled;
	}
	fitSpeed(e) {
		this.speed = (e > 0 ? e : 1) / go;
	}
	connect(e) {
		super.connect(e);
		let t = e.ownerDocument;
		t?.addEventListener("keydown", this._onKeyDown), t?.addEventListener("keyup", this._onKeyUp), t?.addEventListener("visibilitychange", this.release), t?.defaultView?.addEventListener("blur", this.release), e.addEventListener("pointerdown", this._onPointerDown), e.addEventListener("pointermove", this._onPointerMove), e.addEventListener("pointerup", this._onPointerUp), e.addEventListener("pointercancel", this._onPointerUp);
	}
	disconnect() {
		let e = this.domElement;
		if (!e) return;
		let t = e.ownerDocument;
		t?.removeEventListener("keydown", this._onKeyDown), t?.removeEventListener("keyup", this._onKeyUp), t?.removeEventListener("visibilitychange", this.release), t?.defaultView?.removeEventListener("blur", this.release), e.removeEventListener("pointerdown", this._onPointerDown), e.removeEventListener("pointermove", this._onPointerMove), e.removeEventListener("pointerup", this._onPointerUp), e.removeEventListener("pointercancel", this._onPointerUp);
	}
	dispose() {
		this.disconnect();
	}
	update(e = this._elapsed()) {
		if (!this._held.size || !this.active) return !1;
		let t = 0, n = 0, r = 0;
		for (let e of this._held) {
			let [i, a, o] = xo[e];
			t += i, n += a, r += o;
		}
		if (!t && !n && !r) return !1;
		let i = this.object;
		return Do.set(1, 0, 0).applyQuaternion(i.quaternion), Eo.crossVectors(i.up, Do).normalize(), Do.crossVectors(Eo, i.up), Oo.set(0, 0, 0).addScaledVector(Do, t * C(i)).addScaledVector(Eo, n).addScaledVector(i.up, r).normalize().multiplyScalar(this.speed * this._factor * e), i.position.add(Oo), this.orbit.target.add(Oo), i.updateMatrixWorld(), this.dispatchEvent(wo), !0;
	}
	_elapsed() {
		let e = performance.now(), t = Math.min((e - this._lastTime) / 1e3, bo);
		return this._lastTime = e, t;
	}
	_look(e, t) {
		let n = this.object, r = this.orbit.target, i = n.position.distanceTo(r) || 1, a = Sr.degToRad(n.fov) / (this.domElement.clientHeight || 1);
		n.quaternion.premultiply(Ao.setFromAxisAngle(n.up, e * a * C(n))), n.getWorldDirection(Eo);
		let o = Math.asin(Sr.clamp(Eo.dot(n.up), -1, 1)), s = Sr.clamp(o + t * a, -yo, yo);
		n.quaternion.multiply(Ao.setFromAxisAngle(ko.set(1, 0, 0), s - o)), n.updateMatrixWorld(), r.copy(n.position).addScaledVector(n.getWorldDirection(Eo), i), this.dispatchEvent(wo);
	}
	_onKeyDown(e) {
		!this.active || e.defaultPrevented || e.target?.closest?.(So) || (e.metaKey || e.ctrlKey ? this.release() : (this._factor = Co(e), xo[e.code] && (e.preventDefault(), this._held.has(e.code) || (this._held.add(e.code), this._held.size === 1 && (this._lastTime = performance.now(), this.dispatchEvent(To))))));
	}
	_onKeyUp(e) {
		this._factor = Co(e), this._held.delete(e.code);
	}
	release() {
		this._held.clear(), this._factor = 1;
	}
	_onPointerDown(e) {
		this.active && e.button === 0 && e.isPrimary && (this._drag = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY
		}, this.domElement.setPointerCapture?.(e.pointerId));
	}
	_onPointerMove(e) {
		let t = this._drag;
		if (!t || e.pointerId !== t.id) return;
		let n = e.clientX - t.x, r = e.clientY - t.y;
		t.x = e.clientX, t.y = e.clientY, this.active && (n || r) && this._look(n, r);
	}
	_onPointerUp(e) {
		this._drag?.id === e.pointerId && (this._drag = null, this.domElement.releasePointerCapture?.(e.pointerId));
	}
}, Mo = rt("camera"), No = /*@__PURE__*/ new I(), Po = /*@__PURE__*/ new I(), Fo = /*@__PURE__*/ new I(), Io = /*@__PURE__*/ new I(0, 1, 0), Lo = class extends xi {
	_rotateLeft(e) {
		super._rotateLeft(e * C(this.object));
	}
	setUp(e) {
		this.object.up.copy(e).normalize(), this._quat.setFromUnitVectors(this.object.up, Io), this._quatInverse.copy(this._quat).invert();
	}
}, Ro = {
	autoFocusMode: "auto",
	afScreenPoint: {
		x: .5,
		y: .5
	},
	afSmoothingFactor: .15
}, zo = .05, Bo = 10, Vo = .5, Ho = Object.freeze(new I(1, 1, 1)), Uo = (e) => e?.isOrthographicCamera ? (e.top - e.bottom) / e.zoom : null, Wo = class extends mr {
	constructor(e) {
		super();
		let t = e.clientWidth, n = e.clientHeight;
		this.camera = new S(60, t / n, .01, 1e3), this.camera.position.set(0, 0, 5), this.controls = new Lo(this.camera, e), this.controls.screenSpacePanning = !0, this.controls.zoomToCursor = !0, this.controls.saveState(), this._reportedOrthoHeight = null, this._reportOrthoHeight = this._reportOrthoHeight.bind(this), this.controls.addEventListener("change", this._reportOrthoHeight), this.walkControls = new jo(this.camera, e, this.controls), this.interactionManager = null, this.cameras = [this.camera], this.currentCameraIndex = 0, this._userCameraCounter = 0, this.autoFocusMode = Ro.autoFocusMode, this.afScreenPoint = { ...Ro.afScreenPoint }, this.afSmoothingFactor = Ro.afSmoothingFactor, this._lastValidFocusDistance = null, this._smoothedFocusDistance = null, this._afPointDirty = !1, this._afForced = !1, this._afSuspended = !1, this._afPick = null, this._defaultCameraState = null, this._onResize = null, this._onReset = null, this._getSettings = null, this._applySettings = null;
	}
	setCameras(e) {
		this.cameras = e, this._userCameraCounter = 0, this.camera.userData.clipStart = 0, this.resetAutoFocus();
	}
	addCameraFromView(e) {
		let t = this.camera, n = t.orthographic ? new kr(t.left, t.right, t.top, t.bottom, t.near, t.far) : new Ar(t.fov, t.aspect, t.near, t.far);
		return n.zoom = t.zoom, n.position.copy(t.position), n.quaternion.copy(t.quaternion), n.scale.copy(t.scale), n.up.copy(t.up), n.updateMatrixWorld(!0), n.userData.__rayzeeUserCamera = !0, n.userData.__rayzeeEffects = this._captureEffects(), this.controls && (this._alignTarget(), n.userData.__rayzeeOrbitTarget = this.controls.target.clone()), t.userData.clipStart > 0 && (n.userData.clipStart = t.userData.clipStart), this._userCameraCounter += 1, n.name = e || `View Camera ${this._userCameraCounter}`, this.cameras.push(n), this.cameras.length - 1;
	}
	removeCamera(e) {
		if (!Number.isInteger(e) || e <= 0 || e >= this.cameras.length || !this.cameras[e]?.userData?.__rayzeeUserCamera) return !1;
		let t = this.currentCameraIndex === e;
		return this.cameras.splice(e, 1), t ? (this.currentCameraIndex = -1, this.switchCamera(0)) : this.currentCameraIndex > e && --this.currentCameraIndex, !0;
	}
	getCameraNames() {
		return !this.cameras || this.cameras.length === 0 ? ["Default Camera"] : this.cameras.map((e, t) => t === 0 ? "Default Camera" : e.name || `Camera ${t}`);
	}
	initCallbacks({ onResize: e, onReset: t, getSettings: n, applySettings: r }) {
		this._onResize = e, this._onReset = t, this._getSettings = n, this._applySettings = r;
	}
	_captureEffects() {
		let e = this._getSettings;
		return e ? {
			enableDOF: e("enableDOF"),
			focusDistance: e("focusDistance"),
			aperture: e("aperture"),
			focalLength: e("focalLength"),
			apertureScale: e("apertureScale"),
			anamorphicRatio: e("anamorphicRatio"),
			dofBlur: e("dofBlur"),
			autoFocusMode: this.autoFocusMode,
			afScreenPoint: { ...this.afScreenPoint },
			orthoHeight: this.orthoHeight
		} : null;
	}
	_applyEffects(e) {
		e && (this._applySettings?.({
			enableDOF: e.enableDOF,
			focusDistance: e.focusDistance,
			aperture: e.aperture,
			focalLength: e.focalLength,
			apertureScale: e.apertureScale,
			anamorphicRatio: e.anamorphicRatio,
			dofBlur: e.dofBlur
		}), e.autoFocusMode !== void 0 && this.setAutoFocusMode(e.autoFocusMode), e.afScreenPoint && this.setAFScreenPoint(e.afScreenPoint.x, e.afScreenPoint.y));
	}
	switchCamera(e, t, n, r) {
		if (t ??= this._getSettings?.("focusDistance"), n ??= this._onResize, r ??= this._onReset, !this.cameras || this.cameras.length === 0) return;
		(e < 0 || e >= this.cameras.length) && (Mo.warn(`CameraManager: Invalid camera index ${e}. Using default camera.`), e = 0);
		let i = this.cameras[this.currentCameraIndex];
		if (i && (i.userData.__rayzeeEffects = this._captureEffects()), this.currentCameraIndex === 0 && e !== 0 && (this._alignTarget(), this._defaultCameraState = {
			position: this.camera.position.clone(),
			quaternion: this.camera.quaternion.clone(),
			scale: this.camera.scale.clone(),
			fov: this.camera.fov,
			near: this.camera.near,
			far: this.camera.far,
			target: this.controls ? this.controls.target.clone() : null
		}), this.currentCameraIndex = e, e === 0 && this._defaultCameraState) {
			let e = this._defaultCameraState;
			this.camera.position.copy(e.position), this.camera.quaternion.copy(e.quaternion), this.camera.scale.copy(e.scale ?? Ho), this.camera.fov = e.fov, this.camera.near = e.near, this.camera.far = e.far, this.camera.userData.clipStart = 0, this._setUp(Io), this.camera.updateProjectionMatrix(), this.camera.updateMatrixWorld(!0), this.controls && e.target && (this.controls.target.copy(e.target), this.controls.update());
		} else this._placeAt(this.cameras[e], t);
		this.resetAutoFocus();
		let a = this.cameras[e], o = a?.userData?.__rayzeeEffects;
		this._showOrthographic(o ? o.orthoHeight : Uo(a)), this._applyEffects(o), n?.(), r?.(), this.dispatchEvent({
			type: N.CAMERA_SWITCHED,
			cameraIndex: e,
			effects: this._captureEffects(),
			fov: this.camera.fov,
			cameraProjection: this._getSettings?.("cameraProjection")
		});
	}
	resetView() {
		let e = this.currentCameraIndex > 0 ? this.cameras[this.currentCameraIndex] : null;
		if (!e) {
			this.controls.reset();
			return;
		}
		this._placeAt(e, this._getSettings?.("focusDistance"));
		let t = Uo(e);
		this.camera.orthographic && this._setView(!0, t ? t / 2 : this.camera.orthoHalfHeight), this._onReset?.();
	}
	_placeAt(e, t) {
		if (this.camera.position.copy(e.position), this.camera.quaternion.copy(e.quaternion), this.camera.scale.copy(e.scale), e.isPerspectiveCamera && (this.camera.fov = e.fov), this.camera.near = e.near, this.camera.far = e.far, this.camera.userData.clipStart = e.userData?.clipStart ?? 0, this._setUp(e.up), this.camera.updateProjectionMatrix(), this.camera.updateMatrixWorld(!0), !this.controls) return;
		let n = e.userData?.__rayzeeOrbitTarget;
		if (n) this.controls.target.copy(n);
		else {
			let n = new I(0, 0, -1).applyQuaternion(e.quaternion);
			this.controls.target.copy(this.camera.position).addScaledVector(n, t || 5), this._orbitViewedSurface((e) => {
				let t = po(e.point, this.camera);
				if (!(t > 0)) return !1;
				this.controls.target.copy(this.camera.position).addScaledVector(n, t);
			});
		}
		this.controls.update();
	}
	_orbitViewedSurface(e) {
		let t = this.interactionManager?.pickSurfaceAsync(0, 0);
		if (!t) return;
		let n = this.camera.position.clone(), r = this.camera.quaternion.clone();
		t.then((t) => {
			let i = this.camera;
			!t || !this.controls || i.position.distanceTo(n) > 1e-6 * Math.max(1, n.length()) || i.quaternion.angleTo(r) > 1e-6 || e(t) !== !1 && this.controls.update();
		}, () => {});
	}
	_showOrthographic(e) {
		e > 0 ? this._setView(!0, e / 2) : this._setView(!1);
		let t = this._getSettings?.("cameraProjection"), n = e > 0 ? "orthographic" : t === "orthographic" ? "perspective" : t;
		n !== t && this._applySettings?.({ cameraProjection: n });
	}
	applyProjection(e) {
		let t = this.camera, n = e === "orthographic";
		if (t.orthographic !== n) {
			if (n) this._setView(!0, this._fittedHalfHeight());
			else {
				let e = this.controls.target, n = this.orthoHeight / 2 / Math.tan(Sr.degToRad(t.fov) / 2);
				t.position.sub(e).setLength(n).add(e), this._setView(!1);
			}
			this.controls.update();
		}
	}
	get orthoHeight() {
		return Uo(this.camera);
	}
	setOrthoHeight(e) {
		e > 0 && (this._setView(this.camera.orthographic, e / 2), this._onReset?.());
	}
	fitOrthographic() {
		this.camera.orthographic && this.setOrthoHeight(2 * this._fittedHalfHeight());
	}
	_setView(e, t = this.camera.orthoHalfHeight) {
		let n = this.camera;
		n.orthographic = e, n.orthoHalfHeight = t, n.zoom = 1, n.updateProjectionMatrix(), this._reportOrthoHeight();
	}
	_fittedHalfHeight() {
		return this.camera.position.distanceTo(this.controls.target) * Math.tan(Sr.degToRad(this.camera.fov) / 2);
	}
	_reportOrthoHeight() {
		if (!this.camera.orthographic) return;
		let e = this.orthoHeight;
		e !== this._reportedOrthoHeight && (this._reportedOrthoHeight = e, this.dispatchEvent({
			type: N.ORTHO_HEIGHT_UPDATED,
			height: e
		}));
	}
	focusOn(e) {
		e && this.controls && (this.controls.target.copy(e), this.controls.update(), this._onReset?.());
	}
	setNavigationMode(e) {
		let t = e === "walk";
		if (this.walkControls.enabled === t) return;
		let n = this.controls;
		n.enableRotate = n.enablePan = n.enableZoom = !t, this.walkControls.enabled = t, t || (this.walkControls.release(), this._orbitViewedSurface((e) => {
			let t = Sr.clamp(e.distance, n.minDistance, n.maxDistance);
			n.target.copy(this.camera.position).addScaledVector(this.camera.getWorldDirection(new I()), t);
		}));
	}
	get navigationMode() {
		return this.walkControls.enabled ? "walk" : "orbit";
	}
	_setUp(e) {
		this.controls ? this.controls.setUp(e) : this.camera.up.copy(e).normalize();
	}
	_alignTarget() {
		let { camera: e, controls: t } = this;
		if (!t) return;
		let n = No.set(0, 0, -1).applyQuaternion(e.quaternion), r = Po.subVectors(t.target, e.position), i = r.length();
		i > 0 && r.dot(n) > 0 && Fo.crossVectors(r, n).lengthSq() <= 1e-12 * i * i || (t.target.copy(e.position).addScaledVector(n, i || 1), Math.abs(n.dot(e.up)) > 1 - 1e-6 && t.target.addScaledVector(Fo.set(0, 1, 0).applyQuaternion(e.quaternion), .001 * (i || 1)));
	}
	updateControls() {
		this.walkControls.update(), this.controls.update();
	}
	captureView() {
		let e = this.camera;
		this._alignTarget();
		let t = this.orthoHeight ?? 2 * this._fittedHalfHeight();
		return {
			position: e.position.clone(),
			target: this.controls.target.clone(),
			fov: e.fov,
			orthoHeight: t
		};
	}
	applyPose(e) {
		let t = this.camera;
		this._setUp(Io), t.position.copy(e.position), t.lookAt(e.target), this.controls.target.copy(e.target), t.orthographic ? this._setView(!0, e.orthoHeight / 2) : (t.fov = e.fov, t.updateProjectionMatrix()), t.updateMatrixWorld();
	}
	serialize() {
		let e = this.camera, t = this._defaultCameraState;
		return {
			current: this.currentCameraIndex,
			view: {
				position: e.position.toArray(),
				quaternion: e.quaternion.toArray(),
				scale: e.scale.toArray(),
				up: e.up.toArray(),
				fov: e.fov,
				near: e.near,
				far: e.far,
				clipStart: e.userData.clipStart ?? 0,
				zoom: e.zoom,
				orthographic: !!e.orthographic,
				orthoHalfHeight: e.orthoHalfHeight,
				target: this.controls.target.toArray()
			},
			defaultView: t ? {
				position: t.position.toArray(),
				quaternion: t.quaternion.toArray(),
				scale: t.scale.toArray(),
				fov: t.fov,
				near: t.near,
				far: t.far,
				target: t.target?.toArray() ?? null
			} : null,
			navigationMode: this.navigationMode,
			autoFocus: {
				mode: this.autoFocusMode,
				point: { ...this.afScreenPoint }
			},
			cameras: this.cameras.map((e, t) => {
				let n = {
					index: t,
					name: e.name ?? "",
					effects: h(e.userData?.__rayzeeEffects) ?? null
				};
				return t === 0 || !e.userData?.__rayzeeUserCamera ? n : {
					...n,
					user: !0,
					orthographic: !!e.isOrthographicCamera,
					frustum: e.isOrthographicCamera ? [
						e.left,
						e.right,
						e.top,
						e.bottom
					] : null,
					fov: e.fov ?? null,
					aspect: e.aspect ?? null,
					near: e.near,
					far: e.far,
					clipStart: e.userData.clipStart ?? 0,
					zoom: e.zoom,
					position: e.position.toArray(),
					quaternion: e.quaternion.toArray(),
					scale: e.scale.toArray(),
					up: e.up.toArray(),
					orbitTarget: e.userData.__rayzeeOrbitTarget?.toArray() ?? null
				};
			})
		};
	}
	restore(e) {
		let t = [];
		if (!e) return { mismatched: t };
		this.cameras = this.cameras.filter((e) => !e.userData?.__rayzeeUserCamera);
		let n = /* @__PURE__ */ new Map();
		for (let r of e.cameras ?? []) {
			if (r.user) {
				let e = r.orthographic ? new kr(...r.frustum, r.near, r.far) : new Ar(r.fov, r.aspect, r.near, r.far);
				e.name = r.name, e.zoom = r.zoom ?? 1, e.position.fromArray(r.position), e.quaternion.fromArray(r.quaternion), e.scale.fromArray(r.scale), r.up && e.up.fromArray(r.up), e.updateProjectionMatrix(), e.updateMatrixWorld(!0), e.userData.__rayzeeUserCamera = !0, e.userData.__rayzeeEffects = Se(r.effects), r.clipStart > 0 && (e.userData.clipStart = r.clipStart), r.orbitTarget && (e.userData.__rayzeeOrbitTarget = new I().fromArray(r.orbitTarget)), n.set(r.index, this.cameras.length), this.cameras.push(e);
				continue;
			}
			let e = this.cameras[r.index];
			!e || r.index > 0 && (e.name ?? "") !== r.name ? t.push(r.name) : (n.set(r.index, r.index), r.effects && (e.userData.__rayzeeEffects = Se(r.effects)));
		}
		this._userCameraCounter = this.cameras.filter((e) => e.userData?.__rayzeeUserCamera).length, this.currentCameraIndex = n.get(e.current) ?? 0;
		let r = e.defaultView;
		this._defaultCameraState = r ? {
			position: new I().fromArray(r.position),
			quaternion: new Mr().fromArray(r.quaternion),
			scale: new I().fromArray(r.scale),
			fov: r.fov,
			near: r.near,
			far: r.far,
			target: r.target ? new I().fromArray(r.target) : null
		} : null, e.navigationMode && this.setNavigationMode(e.navigationMode);
		let i = e.view;
		if (i) {
			let e = this.camera;
			e.position.fromArray(i.position), e.quaternion.fromArray(i.quaternion), e.scale.fromArray(i.scale), e.fov = i.fov, e.near = i.near, e.far = i.far, e.userData.clipStart = i.clipStart ?? 0, this._setView(i.orthographic, i.orthoHalfHeight), e.zoom = i.zoom ?? 1, e.updateProjectionMatrix(), e.updateMatrixWorld(!0), this.controls.target.fromArray(i.target), this._setUp(i.up ? Po.fromArray(i.up) : Io), this._alignTarget(), this.controls.update(), e.position.fromArray(i.position), e.quaternion.fromArray(i.quaternion), e.updateMatrixWorld(!0);
		}
		return e.autoFocus && (this.setAutoFocusMode(e.autoFocus.mode), this.setAFScreenPoint(e.autoFocus.point.x, e.autoFocus.point.y)), this.resetAutoFocus(), this._reportOrthoHeight(), this.dispatchEvent({
			type: N.CAMERA_SWITCHED,
			cameraIndex: this.currentCameraIndex,
			effects: this._captureEffects(),
			fov: this.camera.fov,
			cameraProjection: this._getSettings?.("cameraProjection")
		}), { mismatched: t };
	}
	get active() {
		return this.camera;
	}
	getNames() {
		return this.getCameraNames();
	}
	setAutoFocusMode(e) {
		this.autoFocusMode = e, e !== "manual" && (this._smoothedFocusDistance = null, this._afPointDirty = !0);
	}
	resetAutoFocus() {
		this._lastValidFocusDistance = null, this._smoothedFocusDistance = null, this._afPointDirty = !0;
	}
	setAFScreenPoint(e, t) {
		this.afScreenPoint = {
			x: e,
			y: t
		}, this._afPointDirty = !0;
	}
	enterAFPointPlacementMode() {
		this.interactionManager?.enterAFPointPlacementMode();
	}
	exitAFPointPlacementMode() {
		this.interactionManager?.exitAFPointPlacementMode();
	}
	updateAutoFocus(e) {
		let t = e || this._afContext;
		if (!t || !this.interactionManager) return;
		let { assetLoader: n, currentFocusDistance: r, pathTracer: i, setFocusDistance: a, softReset: o, hardReset: s, wake: c } = t;
		if (this.autoFocusMode === "manual") return;
		if (!i?.enableDOF?.value || Ye(i.cameraProjection?.value)) {
			this._afSuspended = !0;
			return;
		}
		this._afSuspended && (this._afSuspended = !1, this._smoothedFocusDistance = null);
		let l = i;
		if (l?.isReady && l.renderMode?.value === 1 && l.frameCount > 0 && !l.isComplete) return;
		let u = this._pickFocusPoint(l.resetCount, c);
		if (u === void 0) return;
		let d;
		if (u) d = po(u, this.camera), this._lastValidFocusDistance = d;
		else if (this._lastValidFocusDistance !== null) d = this._lastValidFocusDistance;
		else {
			let e = this.controls ? po(this.controls.target, this.camera) : 0;
			d = e > 0 ? e : Bo * (n?.getSceneScale() || 1), this._lastValidFocusDistance = d;
		}
		let f = this._afForced;
		this._afForced = !1, f || this._smoothedFocusDistance === null || this._smoothedFocusDistance === 0 || Math.abs(d - this._smoothedFocusDistance) / this._smoothedFocusDistance > Vo ? this._smoothedFocusDistance = d : this._smoothedFocusDistance += this.afSmoothingFactor * (d - this._smoothedFocusDistance);
		let p = r, m = this._smoothedFocusDistance;
		if (f || p === 0 || Math.abs(m - p) / Math.max(p, .001) > .001) {
			a(m);
			let e = n?.getSceneScale() || 1;
			this.dispatchEvent({
				type: N.AUTO_FOCUS_UPDATED,
				distance: m / e,
				worldDistance: m
			});
			let t = Math.abs(m - p) / Math.max(p, .001);
			f ? s?.() : t > zo && o?.();
		}
	}
	_pickFocusPoint(e, t) {
		let n = this.camera, { x: r, y: i } = this.afScreenPoint, a = this._afPick ??= {
			point: new I(),
			hit: !1,
			resetCount: NaN,
			x: NaN,
			y: NaN,
			view: new P(),
			projection: new P(),
			awaiting: !0,
			pending: !1,
			again: !1,
			againForced: !1,
			wake: null
		};
		if (a.wake = t, this._afPointDirty || e !== a.resetCount || r !== a.x || i !== a.y || !a.view.equals(n.matrixWorld) || !a.projection.equals(n.projectionMatrix)) {
			let t = this._afPointDirty;
			this._afPointDirty = !1, t && (a.awaiting = !0), a.resetCount = e, a.x = r, a.y = i, a.view.copy(n.matrixWorld), a.projection.copy(n.projectionMatrix), this._requestFocusPick(t);
		}
		if (!a.awaiting) return a.hit ? a.point : null;
	}
	_requestFocusPick(e) {
		let t = this._afPick;
		if (t.pending) {
			t.again = !0, t.againForced ||= e;
			return;
		}
		t.pending = !0, t.again = !1, t.againForced = !1;
		let n = t.awaiting, r = (r) => {
			t.hit = !!r, r && t.point.copy(r.point), n && (t.awaiting = !1, e && (this._afForced = !0)), t.wake?.();
		}, { x: i, y: a } = this.afScreenPoint;
		Promise.resolve(this.interactionManager?.pickSurfaceAsync(i * 2 - 1, 1 - a * 2)).then(r, () => r(null)).finally(() => {
			t.pending = !1, t.again && this.interactionManager && this._requestFocusPick(t.againForced);
		});
	}
	setInteractionManager(e) {
		this.interactionManager = e;
	}
	initAutoFocus({ assetLoader: e, pathTracer: t, settings: n, softReset: r, hardReset: i, wake: a }) {
		this._afContext = {
			assetLoader: e,
			pathTracer: t,
			setFocusDistance: (e) => n.set("focusDistance", e, { silent: !0 }),
			softReset: r,
			hardReset: i,
			wake: a
		}, Object.defineProperty(this._afContext, "currentFocusDistance", { get: () => n.get("focusDistance") });
	}
	dispose() {
		this.walkControls?.dispose(), this.controls?.removeEventListener("change", this._reportOrthoHeight), this.controls?.dispose();
	}
}, Go = .001, Ko = 2, qo = (e, t, n, r) => new e(t, n, r, vr).createInterpolant(), Jo = class {
	constructor(e, t) {
		this._cameraManager = e, this._onChange = t, this.keys = [], this._nextId = 1, this._interpolants = null;
	}
	get animates() {
		return this.keys.length > 1;
	}
	get duration() {
		return this.keys.length ? this.keys[this.keys.length - 1].time : 0;
	}
	addKey(e = this.keys.length ? this.duration + Ko : 0) {
		return this.add(this._cameraManager.captureView(), e);
	}
	updateKey(e) {
		this.update(e, this._cameraManager.captureView());
	}
	seek(e) {
		let t = this.sample(e);
		return t && this._cameraManager.applyPose(t), !!t;
	}
	add(e, t) {
		let n = {
			id: this._nextId++,
			time: t,
			...Yo(e)
		};
		return this.keys.push(n), this._changed(), n;
	}
	update(e, t) {
		let n = this.get(e);
		n && (Object.assign(n, Yo(t)), this._changed());
	}
	setTime(e, t) {
		let n = this.get(e);
		n && t >= 0 && (n.time = t, this._changed());
	}
	remove(e) {
		let t = this.keys.length;
		this.keys = this.keys.filter((t) => t.id !== e), this.keys.length !== t && this._changed();
	}
	clear() {
		this.keys.length && (this.keys = [], this._changed());
	}
	serialize() {
		return this.keys.map(({ time: e, position: t, target: n, fov: r, orthoHeight: i }) => ({
			time: e,
			position: t.toArray(),
			target: n.toArray(),
			fov: r,
			orthoHeight: i
		}));
	}
	restore(e) {
		this.keys = (e ?? []).map((e) => ({
			id: this._nextId++,
			time: e.time,
			position: new I().fromArray(e.position),
			target: new I().fromArray(e.target),
			fov: e.fov,
			orthoHeight: e.orthoHeight
		})), this._changed();
	}
	dispose() {
		this._cameraManager = this._onChange = null;
	}
	get(e) {
		return this.keys.find((t) => t.id === e);
	}
	sample(e, t = {
		position: new I(),
		target: new I(),
		fov: 0,
		orthoHeight: 0
	}) {
		if (!this.keys.length) return null;
		let { position: n, target: r, fov: i, logHeight: a, start: o, end: s } = this._interpolants ??= this._build(), c = Sr.clamp(e, o, s);
		return t.position.fromArray(n.evaluate(c)), t.target.fromArray(r.evaluate(c)), t.fov = i.evaluate(c)[0], t.orthoHeight = Math.exp(a.evaluate(c)[0]), t;
	}
	_build() {
		let e = [];
		for (let t of this.keys) e.push(e.length ? Math.max(t.time, e[e.length - 1] + Go) : t.time);
		let t = e[0], n = e[e.length - 1], r = this.keys;
		if (r.length > 1) {
			let i = r.length;
			e.unshift(2 * t - e[1]), e.push(2 * n - e[i - 1]), r = [
				r[1],
				...r,
				r[i - 2]
			];
		}
		let i = (e) => r.flatMap((t) => e(t).toArray());
		return {
			start: t,
			end: n,
			position: qo(Wr, ".position", e, i((e) => e.position)),
			target: qo(Wr, ".target", e, i((e) => e.target)),
			fov: qo(Dr, ".fov", e, r.map((e) => e.fov)),
			logHeight: qo(Dr, ".orthoHeight", e, r.map((e) => Math.log(e.orthoHeight)))
		};
	}
	_changed() {
		this.keys.sort((e, t) => e.time - t.time), this._interpolants = null, this._onChange?.();
	}
};
function Yo({ position: e, target: t, fov: n, orthoHeight: r }) {
	return {
		position: e.clone(),
		target: t.clone(),
		fov: n,
		orthoHeight: r
	};
}
// src/viewer/animation/TimelineManager.js
var Xo = class extends mr {
	constructor({ cameraManager: e, onReset: t, sequences: n = () => [], seekSequences: r = async () => !1 }) {
		super(), this._cameraManager = e, this._onReset = t, this._sequences = n, this._seekSequences = r, this._settling = Promise.resolve(!1), this.camera = new Jo(e, () => this._changed("camera")), this._playback = null, this._timer = new zr(), typeof document < "u" && this._timer.connect(document);
	}
	get sequences() {
		return this._sequences();
	}
	get duration() {
		return Math.max(this.camera.duration, ...this.sequences.map((e) => e.duration));
	}
	get animates() {
		return this.camera.animates || this.sequences.some((e) => e.frameCount > 1);
	}
	seek(e) {
		return this._settling = this._seekSequences(e), this.camera.seek(e);
	}
	settled() {
		return this._settling;
	}
	setFrameRate(e, t = null) {
		for (let n of t ? [t] : this.sequences) n.fps = e;
		this._changed("sequences");
	}
	sequencesChanged() {
		this._changed("sequences");
	}
	play() {
		return this.stop(), new Promise((e) => {
			let t = this._cameraManager.controls;
			this._playback = {
				elapsed: 0,
				resolve: e,
				controlsEnabled: t.enabled
			}, this.camera.animates && (t.enabled = !1), this._timer.reset(), this._changed(), this._onReset?.();
		});
	}
	stop() {
		let e = this._playback;
		e && (this._playback = null, this._cameraManager.controls.enabled = e.controlsEnabled, this._changed(), e.resolve());
	}
	get isPlaying() {
		return !!this._playback;
	}
	update() {
		let e = this._playback;
		if (!e) return;
		this._timer.update(), e.elapsed += this._timer.getDelta();
		let t = Sr.clamp(e.elapsed, 0, this.duration);
		this.seek(t), t >= this.duration && this.stop();
	}
	serialize() {
		return { camera: this.camera.serialize() };
	}
	restore(e) {
		this.stop(), this.camera.restore(e?.camera);
	}
	clear() {
		this.stop(), this.camera.clear();
	}
	dispose() {
		this.stop(), this._timer.dispose(), this.camera.dispose(), this._cameraManager = this._onReset = null, this._sequences = () => [], this._seekSequences = async () => !1;
	}
	_changed(e) {
		this.dispatchEvent({
			type: N.TIMELINE_CHANGED,
			track: e
		});
	}
}, Zo = class {
	constructor(e, t = {}) {
		this.pathTracer = e, this._onReset = t.onReset || null, this._issues = t.issues ?? null, this.texture = null, this.entries = [], this._size = 256;
	}
	async loadLibrary(e, { size: t = 256 } = {}) {
		if (!Array.isArray(e) || e.length === 0) return [];
		this._size = t;
		let n = await Promise.all(e.map((e) => Qo(e.url))), r = t, i = t, a = n.length, o = new Uint8Array(r * i * a * 4), s = document.createElement("canvas");
		s.width = r, s.height = i;
		let c = s.getContext("2d", { willReadFrequently: !0 }), l = performance.now();
		for (let e = 0; e < a; e++) {
			c.clearRect(0, 0, r, i), c.drawImage(n[e], 0, 0, r, i);
			let t = c.getImageData(0, 0, r, i);
			o.set(t.data, e * r * i * 4), performance.now() - l > 16 && (await new Promise((e) => setTimeout(e, 0)), l = performance.now());
		}
		let u = new fr(o, r, i, a);
		u.minFilter = yr, u.magFilter = yr, u.format = Nr, u.type = Br, u.generateMipmaps = !1, u.needsUpdate = !0;
		let d = this.texture;
		return this.texture = u, this.entries = e.map((e, t) => ({
			name: e.name,
			index: t
		})), this.pathTracer.goboMaps = u, this.pathTracer.shaderBuilder?.updateGoboMaps?.(u), d?.dispose?.(), this.entries;
	}
	getEntries() {
		return this.entries.slice();
	}
	setLightGobo(e, t, n = {}) {
		let { intensity: r = 1, inverted: i = !1, scale: a = 5 } = n, o = this._findGoboLight(e);
		if (!o) return !1;
		if (o.userData = o.userData || {}, t == null) delete o.userData.gobo;
		else {
			let e = this.entries.find((e) => e.name === t);
			if (!e) return this._issues?.record(kt.ASSET_UNREACHABLE, `no gobo named "${t}" is loaded — the light projects without one`, {
				name: t,
				asset: "gobo"
			}), !1;
			o.userData.gobo = {
				name: e.name,
				index: e.index,
				intensity: $o(r),
				inverted: !!i,
				scale: Math.max(1e-4, a)
			};
		}
		return this.pathTracer.updateLights(), this._onReset?.(), !0;
	}
	setLightGoboInverted(e, t) {
		let n = this._findGoboLight(e);
		return n?.userData?.gobo ? (n.userData.gobo.inverted = !!t, this.pathTracer.updateLights(), this._onReset?.(), !0) : !1;
	}
	setLightGoboScale(e, t) {
		let n = this._findGoboLight(e);
		return n?.userData?.gobo ? (n.userData.gobo.scale = Math.max(1e-4, t), this.pathTracer.updateLights(), this._onReset?.(), !0) : !1;
	}
	getLightGobo(e) {
		return this._findGoboLight(e)?.userData?.gobo || null;
	}
	setSpotLightGobo(e, t, n = 1, r = !1) {
		return this.setLightGobo(e, t, {
			intensity: n,
			inverted: r
		});
	}
	setSpotLightGoboInverted(e, t) {
		return this.setLightGoboInverted(e, t);
	}
	getSpotLightGobo(e) {
		return this.getLightGobo(e);
	}
	dispose() {
		this.texture?.dispose?.(), this.texture = null, this.entries = [], this.pathTracer = null, this._onReset = null, this._issues = null;
	}
	_findGoboLight(e) {
		let t = this.pathTracer?.scene?.getObjectByProperty?.("uuid", e);
		return t && (t.isSpotLight || t.isDirectionalLight) ? t : null;
	}
	_findSpotLight(e) {
		let t = this.pathTracer?.scene?.getObjectByProperty?.("uuid", e);
		return t && t.isSpotLight ? t : null;
	}
};
async function Qo(e) {
	let t = await gt(e);
	try {
		return await new Promise((n, r) => {
			let i = new Image();
			i.crossOrigin = "anonymous", i.onload = () => n(i), i.onerror = () => r(/* @__PURE__ */ Error(`Failed to load gobo image: ${e}`)), i.src = t.url;
		});
	} finally {
		t.release();
	}
}
function $o(e) {
	return Math.max(0, Math.min(1, e));
}
// src/viewer/lights/IESParser.js
function es(e, t = "ies") {
	let n = e.search(/TILT\s*=/i);
	if (n < 0) throw Error(`IES (${t}): missing TILT line`);
	let r = e.indexOf("\n", n);
	if (r < 0) throw Error(`IES (${t}): truncated TILT line`);
	let i = e.slice(n, r).match(/TILT\s*=\s*(\w+)/i), a = i ? i[1].toUpperCase() : "NONE", o = e.slice(r);
	if (a === "INCLUDE") {
		let e = as(o), t = 2 + 2 * Number(e[1]);
		o = os(o, t);
	}
	let s = as(o), c = 0, l = () => Number(s[c++]), u = l(), d = l(), f = l(), p = l(), m = l(), h = l();
	l(), l(), l(), l();
	let g = l();
	if (l(), l(), !Number.isFinite(p) || p <= 0) throw Error(`IES (${t}): invalid vertical angle count ${p}`);
	if (!Number.isFinite(m) || m <= 0) throw Error(`IES (${t}): invalid horizontal angle count ${m}`);
	let _ = Array(p);
	for (let e = 0; e < p; e++) _[e] = l();
	let v = Array(m);
	for (let e = 0; e < m; e++) v[e] = l();
	let y = Array(p);
	for (let e = 0; e < p; e++) y[e] = new Float32Array(m);
	let b = f * g, x = 0;
	for (let e = 0; e < m; e++) for (let t = 0; t < p; t++) {
		let n = l() * b;
		y[t][e] = n, n > x && (x = n);
	}
	return {
		verticalAngles: _,
		horizontalAngles: v,
		candela: y,
		maxCandela: x,
		lumens: d * u,
		photometricType: h,
		name: t
	};
}
function ts(e, t, n) {
	if (t === 0 && n === 90) {
		let t = e % 180;
		return t > 90 ? 180 - t : t;
	}
	return t === 0 && n === 180 ? e > 180 ? 360 - e : e : t === 90 && n === 270 ? e >= 90 && e <= 270 ? e : (540 - e) % 360 : e;
}
function ns(e, t, n) {
	let r = new Uint8Array(t * n), { verticalAngles: i, horizontalAngles: a, candela: o, maxCandela: s, photometricType: c } = e;
	if (s <= 0) return r;
	let l = c === void 0 || c === 1, u = i[0], d = i[i.length - 1], f = a[0], p = a[a.length - 1], m = a.length === 1 || p === f, h = (e, t, n, r) => {
		if (m) return cs(o[e][0], o[t][0], n);
		if (r < f || r > p) return 0;
		let i = ss(a, r), s = Math.min(i + 1, a.length - 1), c = a[s] - a[i], l = c > 0 ? (r - a[i]) / c : 0;
		return cs(cs(o[e][i], o[e][s], l), cs(o[t][i], o[t][s], l), n);
	};
	for (let e = 0; e < n; e++) {
		let a = (e + .5) / n, o = l ? a * 180 : u + a * (d - u);
		if (o < u || o > d) continue;
		let c = ss(i, o), m = Math.min(c + 1, i.length - 1), g = i[m] - i[c], _ = g > 0 ? (o - i[c]) / g : 0;
		for (let n = 0; n < t; n++) {
			let i = (n + .5) / t, a = l ? ts(i * 360, f, p) : f + i * (p - f), o = Math.min(1, Math.max(0, h(c, m, _, a) / s));
			r[e * t + n] = Math.round(o * 255);
		}
	}
	return r;
}
function rs(e, t = .1) {
	let { verticalAngles: n, horizontalAngles: r, candela: i, maxCandela: a } = e, o = Math.PI / 4;
	if (a <= 0 || !n?.length) return o;
	let s = a * t, c = r.length, l = n[n.length - 1], u = !1;
	for (let e = 0; e < n.length; e++) {
		let t = 0;
		for (let n = 0; n < c; n++) t += i[e][n];
		if (t /= c, t >= s && (u = !0), u && t < s) {
			l = n[e];
			break;
		}
	}
	let d = l * Math.PI / 180;
	return Math.min(Math.max(d, 5 * Math.PI / 180), 89 * Math.PI / 180);
}
function is(e, t, n = .7) {
	let { verticalAngles: r, horizontalAngles: i, candela: a, maxCandela: o } = e;
	if (o <= 0 || !r?.length || t <= 0) return 0;
	let s = o * n, c = i.length, l = 0;
	for (let e = 0; e < r.length; e++) {
		let t = 0;
		for (let n = 0; n < c; n++) t += a[e][n];
		if (t /= c, t >= s) l = r[e];
		else break;
	}
	let u = t * 180 / Math.PI, d = u > 0 ? 1 - l / u : 0;
	return Math.min(Math.max(d, 0), 1);
}
function as(e) {
	return e.split(/[\s,]+/).filter((e) => e.length > 0);
}
function os(e, t) {
	let n = /[^\s,]+/g, r = 0;
	for (; n.exec(e) !== null;) if (r++, r === t) return e.slice(n.lastIndex);
	return "";
}
function ss(e, t) {
	if (t <= e[0]) return 0;
	if (t >= e[e.length - 1]) return e.length - 1;
	let n = 0, r = e.length - 1;
	for (; r - n > 1;) {
		let i = n + r >> 1;
		e[i] <= t ? n = i : r = i;
	}
	return n;
}
function cs(e, t, n) {
	return e + (t - e) * n;
}
// src/viewer/lights/IESManager.js
var ls = class {
	constructor(e, t = {}) {
		this.pathTracer = e, this._onReset = t.onReset || null, this._issues = t.issues ?? null, this.texture = null, this.entries = [], this._gridWidth = 128, this._gridHeight = 128;
	}
	async loadLibrary(e, { gridWidth: t = 128, gridHeight: n = 128 } = {}) {
		if (!Array.isArray(e) || e.length === 0) return [];
		this._gridWidth = t, this._gridHeight = n;
		let r = (await Promise.all(e.map(async (e) => {
			try {
				let { file: r, release: i } = await Et().fetch(e.url), a = es(await r.text().finally(i), e.name);
				return {
					it: e,
					profile: a,
					grid: ns(a, t, n)
				};
			} catch (t) {
				return this._issues?.warn(kt.ASSET_UNREACHABLE, `IES profile "${e.name}" could not be loaded: ${t.message}`, {
					url: e.url,
					asset: "ies",
					cause: t.message
				}), null;
			}
		}))).filter((e) => e !== null);
		if (r.length === 0) return [];
		let i = r.length, a = t * n, o = new Uint8Array(a * 4 * i), s = [];
		for (let e = 0; e < i; e++) {
			let t = r[e].grid, n = e * a * 4;
			for (let e = 0; e < a; e++) {
				let r = t[e];
				o[n + e * 4 + 0] = r, o[n + e * 4 + 1] = r, o[n + e * 4 + 2] = r, o[n + e * 4 + 3] = 255;
			}
			let i = r[e].profile, c = rs(i);
			s.push({
				name: r[e].it.name,
				index: e,
				maxCandela: i.maxCandela,
				photometricType: i.photometricType,
				suggestedAngle: c,
				suggestedPenumbra: is(i, c),
				lumens: i.lumens
			});
		}
		let c = new fr(o, t, n, i);
		c.format = Nr, c.type = Br, c.minFilter = yr, c.magFilter = yr, c.generateMipmaps = !1, c.needsUpdate = !0;
		let l = this.texture;
		return this.texture = c, this.entries = s, this.pathTracer.iesProfiles = c, this.pathTracer.shaderBuilder?.updateIESProfiles?.(c), l?.dispose?.(), this.entries.map(({ name: e, index: t }) => ({
			name: e,
			index: t
		}));
	}
	getEntries() {
		return this.entries.slice();
	}
	setSpotLightProfile(e, t, n = 1, { applyAutoCone: r = !0 } = {}) {
		let i = this._findSpotLight(e), a = {
			applied: !1,
			suggestedAngle: null,
			suggestedPenumbra: null,
			suggestedDecay: null,
			fixtureLumens: null
		};
		if (!i) return a;
		i.userData = i.userData || {};
		let o = null, s = null, c = null, l = null;
		if (t == null) delete i.userData.ies;
		else {
			let e = this.entries.find((e) => e.name === t);
			if (!e) return this._issues?.record(kt.ASSET_UNREACHABLE, `no IES profile named "${t}" is loaded — the light keeps its plain distribution`, {
				name: t,
				asset: "ies"
			}), a;
			l = Number.isFinite(e.lumens) ? e.lumens : null, i.userData.ies = {
				name: e.name,
				index: e.index,
				intensity: us(n),
				fixtureLumens: l
			}, r && (Number.isFinite(e.suggestedAngle) && (i.angle = e.suggestedAngle, o = e.suggestedAngle), Number.isFinite(e.suggestedPenumbra) && (i.penumbra = e.suggestedPenumbra, s = e.suggestedPenumbra), i.decay = 2, c = 2);
		}
		return this.pathTracer.updateLights(), this._onReset?.(), {
			applied: !0,
			suggestedAngle: o,
			suggestedPenumbra: s,
			suggestedDecay: c,
			fixtureLumens: l
		};
	}
	getSpotLightProfile(e) {
		return this._findSpotLight(e)?.userData?.ies || null;
	}
	dispose() {
		this.texture?.dispose?.(), this.texture = null, this.entries = [], this.pathTracer = null, this._onReset = null, this._issues = null;
	}
	_findSpotLight(e) {
		let t = this.pathTracer?.scene?.getObjectByProperty?.("uuid", e);
		return t && t.isSpotLight ? t : null;
	}
};
function us(e) {
	return Math.max(0, Math.min(1, e));
}
// src/viewer/denoise/OIDNDenoiser.js
var ds = rt("oidn"), fs = 16, ps = 16, ms = 4194240, hs = [
	"color",
	"albedo",
	"normal"
];
function gs(e, t) {
	let n = (e) => Math.ceil((e + 32) / fs) * fs;
	return {
		width: n(e),
		height: n(t)
	};
}
var _s = null;
async function vs() {
	return _s ||= (await import("oidn-webgpu/dist/oidn.js")).initUNetFromBuffer, _s;
}
var ys = {
	QUALITY_MODELS: {
		fast: {
			model: "rt_hdr_alb_nrm_small",
			cleanAux: !1
		},
		"fast-clean": {
			model: "rt_hdr_calb_cnrm_small",
			cleanAux: !0
		},
		balance: {
			model: "rt_hdr_calb_cnrm",
			cleanAux: !0
		},
		high: {
			model: "rt_hdr_calb_cnrm_large",
			cleanAux: !0
		}
	},
	DEFAULT_OPTIONS: {
		enableOIDN: !0,
		oidnQuality: "fast",
		tileSize: 1024
	}
}, bs = .18, xs = 256, Ss = 256, Cs = `
const WG: u32 = ${xs}u;
const GROUPS: u32 = ${Ss}u;

@group(0) @binding(0) var<storage, read> col: array<vec4<f32>>;
@group(0) @binding(1) var<storage, read_write> partials: array<f32>;
@group(0) @binding(2) var<uniform> params: vec4<u32>;
@group(0) @binding(3) var<storage, read_write> scaleOut: array<f32>;

var<workgroup> sdata: array<f32, WG>;

fn treeSum( lid: u32 ) {
	var s: u32 = WG >> 1u;
	loop {
		if ( s == 0u ) { break; }
		if ( lid < s ) { sdata[ lid ] = sdata[ lid ] + sdata[ lid + s ]; }
		workgroupBarrier();
		s = s >> 1u;
	}
}

@compute @workgroup_size(${xs})
fn reduce( @builtin(global_invocation_id) gid: vec3<u32>,
		   @builtin(local_invocation_id) lid: vec3<u32>,
		   @builtin(workgroup_id) wid: vec3<u32> ) {

	// x: frame pixels, y: frame width, z: buffer width, w: border. The border is not metered.
	let total = params.x;
	var sum = 0.0;
	var i = gid.x;
	loop {
		if ( i >= total ) { break; }
		let c = col[ ( i / params.y + params.w ) * params.z + i % params.y + params.w ].xyz;
		let lum = 0.212671 * c.r + 0.71516 * c.g + 0.072169 * c.b;
		sum = sum + log2( max( lum, 0.0 ) + 0.0001 );
		i = i + WG * GROUPS;
	}

	sdata[ lid.x ] = sum;
	workgroupBarrier();
	treeSum( lid.x );

	if ( lid.x == 0u ) { partials[ wid.x ] = sdata[ 0 ]; }
}

@compute @workgroup_size(${xs})
fn finalize( @builtin(local_invocation_id) lid: vec3<u32> ) {

	var v = 0.0;
	if ( lid.x < GROUPS ) { v = partials[ lid.x ]; }
	sdata[ lid.x ] = v;
	workgroupBarrier();
	treeSum( lid.x );

	if ( lid.x == 0u ) {
		let scale = ${bs} / exp2( sdata[ 0 ] / f32( params.x ) );
		// Mirrors the CPU guard: a non-finite or non-positive scale means no scaling at all.
		scaleOut[ 0 ] = select( 1.0, scale, scale > 0.0 && scale < 3.4e38 );
	}
}
`, ws = "\n@group(0) @binding(0) var<storage, read_write> col: array<vec4<f32>>;\n@group(0) @binding(1) var<storage, read> scaleBuf: array<f32>;\n\n@compute @workgroup_size(64)\nfn main( @builtin(global_invocation_id) gid: vec3<u32>,\n		 @builtin(num_workgroups) nwg: vec3<u32> ) {\n	let i = gid.y * nwg.x * 64u + gid.x;\n	if ( i >= arrayLength( &col ) ) { return; }\n	let c = col[ i ];\n	col[ i ] = vec4<f32>( c.xyz * scaleBuf[ 0 ], c.w );\n}\n", Ts = 64, Es = 32768, Ds = 16, Os = 32, ks = "vec3<f32>( 0.2126, 0.7152, 0.0722 )", As = 8, js = `
struct VarianceParams {
	bufWidth: u32,
	frameW: u32,
	frameH: u32,
	renderW: u32,
	samples: f32,
};

@group(0) @binding(0) var<storage, read> m2: array<f32>;
@group(0) @binding(1) var<storage, read> col: array<vec4<f32>>;
@group(0) @binding(2) var<storage, read_write> alb: array<vec4<f32>>;
@group(0) @binding(3) var<uniform> P: VarianceParams;

@compute @workgroup_size(${As}, ${As})
fn main( @builtin(global_invocation_id) gid: vec3<u32> ) {

	if ( gid.x >= P.frameW || gid.y >= P.frameH ) { return; }
	let i = ( gid.y + ${ps}u ) * P.bufWidth + gid.x + ${ps}u;
	let mean = dot( col[ i ].xyz, ${ks} );
	alb[ i ].w = max( m2[ gid.y * P.renderW + gid.x ] - mean * mean, 0.0 ) / ( P.samples - 1.0 );
}
`, Ms = `
struct UnpackParams {
	srcWidth: u32,
	tileX: u32,
	tileY: u32,
	tileW: u32,
	tileH: u32,
	border: u32,
	radius: u32,
	// How far the blend below may lean towards the input; 0 leaves the denoised picture as it is.
	weight: f32,
};

@group(0) @binding(0) var<storage, read> src: array<vec4<f32>>;
@group(0) @binding(1) var<uniform> P: UnpackParams;
@group(0) @binding(2) var<storage, read> scaleBuf: array<f32>;
@group(0) @binding(3) var<storage, read> inColor: array<vec4<f32>>;
@group(0) @binding(4) var dst: texture_storage_2d<rgba16float, write>;
@group(0) @binding(5) var<storage, read> inAlbedo: array<vec4<f32>>;

${Ni}

@compute @workgroup_size(${Ds}, ${Ds})
fn main( @builtin(global_invocation_id) gid: vec3<u32> ) {

	if ( gid.x >= P.tileW || gid.y >= P.tileH ) { return; }

	let px = P.tileX + gid.x;
	let py = P.tileY + gid.y;
	let si = ( py + P.border ) * P.srcWidth + px + P.border;

	// scaleBuf is the autoexposure factor the input was multiplied by; dividing it out returns
	// the renderer's units. Alpha rides through from the path tracer so a transparent background
	// survives the denoise.
	let scale = scaleBuf[ 0 ];
	var color = src[ si ].xyz / scale;

	if ( P.weight > 0.0 ) {

		// The window stays in this tile: the rest of the output may not be written yet.
		var change = 0.0;
		var variance = 0.0;
		let r = i32( P.radius );
		for ( var dy = - r; dy <= r; dy ++ ) {
			for ( var dx = - r; dx <= r; dx ++ ) {
				let qx = u32( clamp( i32( px ) + dx, i32( P.tileX ), i32( P.tileX + P.tileW ) - 1 ) );
				let qy = u32( clamp( i32( py ) + dy, i32( P.tileY ), i32( P.tileY + P.tileH ) - 1 ) );
				let qi = ( qy + P.border ) * P.srcWidth + qx + P.border;
				let d = dot( src[ qi ].xyz - inColor[ qi ].xyz, ${ks} ) / scale;
				change += d * d;
				variance += inAlbedo[ qi ].w;
			}
		}
		let taps = f32( ( 2 * r + 1 ) * ( 2 * r + 1 ) );
		color = denoiseBlend( color, inColor[ si ].xyz / scale, change / taps, variance / taps * ${Mi.slack.toFixed(4)}, P.weight );

	}

	textureStore( dst, vec2<u32>( px, py ), vec4<f32>( color, inColor[ si ].w ) );
}
`, Ns = 8, Ps = `
@group(0) @binding(0) var src: texture_2d<f32>;
@group(0) @binding(1) var<storage, read_write> dst: array<vec4<f32>>;
@group(0) @binding(2) var<uniform> size: vec4<u32>; // buffer w, h; frame w, h
@group(0) @binding(3) var<storage, read_write> broken: atomic<u32>;

fn mirror( i: i32, n: i32 ) -> i32 {
	let m = abs( i );
	return clamp( select( m, 2 * n - 2 - m, m >= n ), 0, n - 1 );
}

@compute @workgroup_size(${Ns}, ${Ns})
fn main( @builtin(global_invocation_id) gid: vec3<u32> ) {

	if ( gid.x >= size.x || gid.y >= size.y ) { return; }
	let p = vec2<i32>( gid.xy ) - ${ps};
	let s = vec2<i32>( mirror( p.x, i32( size.z ) ), mirror( p.y, i32( size.w ) ) );
	let v = textureLoad( src, s, 0 );

	// NaN and infinity from the bits: a compiler may assume floats are finite.
	let bad = ( bitcast<vec4<u32>>( v ) & vec4<u32>( 0x7fffffffu ) ) >= vec4<u32>( 0x7f800000u );
	dst[ gid.y * size.x + gid.x ] = select( v, vec4<f32>( 0.0 ), bad );
	if ( any( bad ) && all( p >= vec2<i32>( 0 ) ) && all( p < vec2<i32>( size.zw ) ) ) { atomicAdd( &broken, 1u ); }
}
`, Fs = class extends mr {
	constructor(e, t = {}) {
		if (super(), !e) throw Error("OIDNDenoiser requires a renderer");
		this.renderer = e, this._renderWidth = e.domElement.width, this._renderHeight = e.domElement.height, this._frameWidth = this._renderWidth, this._frameHeight = this._renderHeight, this._drainAborted = !1, this.backendParamsGetter = t.backendParams || null, this.getGPUTextures = t.getGPUTextures || null, this.gpuDevice = null, this._gpuInputBuffers = {
			color: null,
			albedo: null,
			normal: null
		}, this._gpuInputBufferSize = {
			width: 0,
			height: 0
		}, this._packPipeline = null, this._packLayout = null, this._packParams = null, this._broken = null, this._brokenRead = null, this._brokenReading = !1, this._brokenReported = !1, this._lumReducePipeline = null, this._lumFinalizePipeline = null, this._lumLayout = null, this._lumBindGroup = null, this._lumPartials = null, this._lumParams = null, this._inputScaleBuffer = null, this._colorScalePipeline = null, this._colorScaleBindGroup = null, this._unpackPipeline = null, this._outGPUTexture = null, this._outTexture = null, this._outTexSize = {
			width: 0,
			height: 0
		}, this._retiredOut = null, this.config = {
			...ys.DEFAULT_OPTIONS,
			...t
		}, this._enabled = this.config.enableOIDN, this.quality = this.config.oidnQuality, this.maxTileSize = this.config.tileSize, this._activeTileSize = 0, this.state = {
			isDenoising: !1,
			isLoading: !1,
			abortController: null
		}, this._tilesWritten = 0, this._runId = 0, this._hasOutput = !1, this.lastDenoiseMs = 0, this.currentTZAUrl = null, this.unet = null, this._weights = /* @__PURE__ */ new Map(), this._pendingStart = !1, this._pendingStartContinuous = !1, this._reloadPending = !1, this._enabled && this._setupUNetDenoiser();
	}
	get enabled() {
		return this._enabled;
	}
	set enabled(e) {
		let t = !!e && !this._enabled;
		this._enabled = !!e, t && this._setupUNetDenoiser();
	}
	expectsCleanAux(e = this.quality) {
		let { QUALITY_MODELS: t } = ys;
		return (t[e] || t.balance).cleanAux;
	}
	getRuntimeInfo() {
		return this.unet?.getRuntimeInfo?.() ?? null;
	}
	profileNextDenoise() {
		return this.unet?.profileNextExecution?.() ?? !1;
	}
	async getLastDenoiseProfile() {
		return await this.unet?.getLastExecutionProfile?.() ?? null;
	}
	_resolveTileSize() {
		let e = Math.min(this.maxTileSize, Math.floor(Math.sqrt(ms)) - 224), t = Math.max(fs, Math.floor(e / fs) * fs);
		if (!this._renderWidth || !this._renderHeight) return t;
		let n = gs(this._renderWidth, this._renderHeight), r = gs(this.maxTileSize, this.maxTileSize), i = n.width * n.height;
		return i <= r.width * r.height && i <= ms ? Math.max(n.width, n.height) : t;
	}
	_setupUNetDenoiser() {
		return this._enabled ? this.state.isLoading ? (this._reloadPending = !0, Promise.resolve()) : (this._loading = this._loadUNet(), this._loading) : Promise.resolve();
	}
	whenLoaded() {
		return this.state.isLoading ? this._loading : Promise.resolve();
	}
	async _loadUNet() {
		do {
			this._reloadPending = !1, this.state.isLoading = !0;
			try {
				await this._loadUNetWeights();
			} catch (e) {
				ds.error("UNet weights failed to load:", e), this.dispatchEvent({
					type: "error",
					error: /* @__PURE__ */ Error(`Denoiser loading failed: ${e.message}`),
					url: this._generateTzaUrl()
				});
			} finally {
				this.state.isLoading = !1;
			}
		} while (this._reloadPending);
		if (this._pendingStart && this.enabled) {
			let e = this._pendingStartContinuous;
			this._pendingStart = !1, this._pendingStartContinuous = !1, this.start({ continuous: e });
		}
	}
	async _loadUNetWeights() {
		let e = this._generateTzaUrl(), t = this._resolveTileSize();
		if (this.currentTZAUrl === e && this._activeTileSize === t && this.unet) return;
		this.dispatchEvent({
			type: "loading",
			message: "Loading UNet denoiser..."
		}), this.unet &&= (this.state.isDenoising && this.state.abortController?.abort(), await new Promise((e) => setTimeout(e, 0)), this.unet.dispose(), null);
		let n;
		if (this.backendParamsGetter) {
			let e = this.backendParamsGetter();
			this.gpuDevice = e?.device ?? null, n = e?.device ? { device: e.device } : void 0;
		}
		let r = await vs();
		this.unet = await r(await this._fetchWeights(e), n, {
			aux: !0,
			hdr: !0,
			maxTileSize: t,
			dynamicTile: !1
		}), this.currentTZAUrl = e, this._activeTileSize = t, this.dispatchEvent({ type: "loaded" }), ds.debug("UNet weights loaded:", e);
	}
	_fetchWeights(e) {
		let t = this._weights.get(e);
		return t || (t = Et().fetch(e, { policy: yt.IMMUTABLE }).then(({ file: e, release: t }) => e.arrayBuffer().finally(t)), t.catch(() => this._weights.delete(e)), this._weights.set(e, t)), t;
	}
	_generateTzaUrl() {
		let { oidnWeightsBaseUrl: e } = Pt(), { QUALITY_MODELS: t } = ys;
		return `${e}${(t[this.quality] || t.balance).model}.tza`;
	}
	async updateConfiguration(e) {
		Object.keys(e).some((t) => this.config[t] !== e[t]) && (Object.assign(this.config, e), this.quality = this.config.oidnQuality, this.maxTileSize = this.config.tileSize, await this._setupUNetDenoiser());
	}
	async updateQuality(e) {
		if (!Object.prototype.hasOwnProperty.call(ys.QUALITY_MODELS, e)) throw Error(`Invalid quality setting: ${e}. Must be one of: ${Object.keys(ys.QUALITY_MODELS).join(", ")}`);
		await this.updateConfiguration({ oidnQuality: e });
	}
	async start({ continuous: e = !1 } = {}) {
		if (!this.enabled || this.state.isDenoising) return !1;
		if (this.unet && !this.state.isLoading && this._activeTileSize !== this._resolveTileSize() && await this._setupUNetDenoiser(), this.state.isLoading) return this._pendingStartContinuous = this._pendingStart ? this._pendingStartContinuous && e : e, this._pendingStart = !0, !1;
		this.dispatchEvent({
			type: "start",
			continuous: e
		});
		let t = performance.now(), n = await this.execute(e);
		return n && (this.renderer?.resetState?.(), this.lastDenoiseMs = performance.now() - t, ds.debug(`denoise complete in ${tt.ms(this.lastDenoiseMs)} · quality ${this.quality}`)), n;
	}
	async execute(e = !1) {
		let t = ++this._runId;
		this.state.abortController = new AbortController(), this.state.isDenoising = !0;
		let n = performance.now(), r = !1;
		try {
			return !this.enabled || !this.unet || this._drainAborted && (this._drainAborted = !1, await new Promise((e) => setTimeout(e, 0)), this.state.abortController?.signal.aborted) ? !1 : (r = await this._executeUNetGPU(e) !== !1, r);
		} catch (e) {
			return e.name === "AbortError" ? ds.debug("denoise aborted") : ds.error("denoise error:", e), !1;
		} finally {
			this._runId === t && (this.state.isDenoising = !1, this.state.abortController = null), this.dispatchEvent({
				type: "end",
				continuous: e,
				delivered: r,
				ms: performance.now() - n
			});
		}
	}
	async _executeUNetGPU(e = !1) {
		let t = this._frameWidth, n = this._frameHeight;
		if (!this.getGPUTextures) return ds.warn("GPU mode enabled but getGPUTextures not provided"), !1;
		let r = this.getGPUTextures({ continuous: e });
		if (!r?.color) return ds.warn("GPU textures not ready yet"), !1;
		let i = this.gpuDevice;
		if (!i) return ds.warn("gpuDevice not available"), !1;
		this._ensureGPUInputBuffers(t, n), this._copyInputs(i, r, t, n);
		let a = r.variance ? this._writeVariance(i, r.variance, t, n) : null, o = gs(t, n);
		this._computeInputScale(i, t, n), this._applyColorScale(i, o.width * o.height), !e && !this._hasOutput && this._unpackToTexture(this._gpuInputBuffers.color, {
			x: 0,
			y: 0,
			width: t,
			height: n
		}, !1);
		let s = (e) => ({
			data: e,
			width: o.width,
			height: o.height
		}), c = {
			color: s(this._gpuInputBuffers.color),
			albedo: s(this._gpuInputBuffers.albedo),
			normal: s(this._gpuInputBuffers.normal)
		};
		return this._executeWithAbortGPU(c, e, a);
	}
	_writeVariance(e, { buffer: t, samples: n, width: r }, i, a) {
		let o = Pi(n);
		if (o <= 0) return null;
		this._variancePipeline || (this._variancePipeline = e.createComputePipeline({
			label: "oidn-variance",
			layout: "auto",
			compute: {
				module: e.createShaderModule({
					label: "oidn-variance",
					code: js
				}),
				entryPoint: "main"
			}
		}), this._varianceParams = e.createBuffer({
			label: "oidn-variance-params",
			size: 32,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		}));
		let s = gs(i, a), c = /* @__PURE__ */ new ArrayBuffer(32);
		new Uint32Array(c, 0, 4).set([
			s.width,
			i,
			a,
			r
		]), new Float32Array(c, 16, 1)[0] = n, e.queue.writeBuffer(this._varianceParams, 0, c);
		let l = e.createCommandEncoder({ label: "oidn-variance" }), u = l.beginComputePass({ label: "oidn-variance" });
		return u.setPipeline(this._variancePipeline), u.setBindGroup(0, e.createBindGroup({
			layout: this._variancePipeline.getBindGroupLayout(0),
			entries: [
				{
					binding: 0,
					resource: { buffer: t }
				},
				{
					binding: 1,
					resource: { buffer: this._gpuInputBuffers.color }
				},
				{
					binding: 2,
					resource: { buffer: this._gpuInputBuffers.albedo }
				},
				{
					binding: 3,
					resource: { buffer: this._varianceParams }
				}
			]
		})), u.dispatchWorkgroups(Math.ceil(i / As), Math.ceil(a / As)), u.end(), e.queue.submit([l.finish()]), {
			weight: o,
			radius: Mi.radius
		};
	}
	_copyInputs(e, t, n, r) {
		let i = gs(n, r), a = e.createCommandEncoder({ label: "oidn-tex-to-buf" }), o = this._ensureBrokenCounts(e);
		a.clearBuffer(this._broken);
		let s = this._beginPack(e, a, i, n, r);
		for (let [n, r] of hs.entries()) s.setBindGroup(0, e.createBindGroup({
			layout: this._packLayout,
			entries: [
				{
					binding: 0,
					resource: t[r].createView()
				},
				{
					binding: 1,
					resource: { buffer: this._gpuInputBuffers[r] }
				},
				{
					binding: 2,
					resource: { buffer: this._packParams }
				},
				{
					binding: 3,
					resource: {
						buffer: this._broken,
						offset: n * o,
						size: 4
					}
				}
			]
		})), s.dispatchWorkgroups(Math.ceil(i.width / Ns), Math.ceil(i.height / Ns));
		s.end();
		let c = this._brokenReading ? null : this._brokenRead;
		if (c) for (let e = 0; e < hs.length; e++) a.copyBufferToBuffer(this._broken, e * o, c, e * 4, 4);
		e.queue.submit([a.finish()]), c && this._readBrokenCounts(c);
	}
	_ensureBrokenCounts(e) {
		let t = e.limits.minStorageBufferOffsetAlignment;
		return this._broken || (this._broken = e.createBuffer({
			label: "oidn-broken-pixels",
			size: t * hs.length,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST
		}), this._brokenRead = e.createBuffer({
			label: "oidn-broken-pixels-read",
			size: 4 * hs.length,
			usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST
		})), t;
	}
	_readBrokenCounts(e) {
		this._brokenReading = !0, e.mapAsync(GPUMapMode.READ).then(() => {
			let [t, n, r] = new Uint32Array(e.getMappedRange());
			e.unmap();
			let i = t + n + r;
			i > 0 && !this._brokenReported && this.dispatchEvent({
				type: "nonFinite",
				color: t,
				albedo: n,
				normal: r
			}), this._brokenReported = i > 0;
		}, () => {}).finally(() => {
			this._brokenReading = !1;
		});
	}
	_ensureGPUInputBuffers(e, t) {
		let n = gs(Math.max(e, this._renderWidth), Math.max(t, this._renderHeight)), r = n.width * n.height * 16;
		if (this._gpuInputBuffers.color?.size !== r) {
			this._destroyGPUInputBuffers();
			let e = this.gpuDevice, t = GPUBufferUsage.COPY_DST | GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC;
			this._gpuInputBuffers.color = e.createBuffer({
				label: "oidn-in-color",
				size: r,
				usage: t
			}), this._gpuInputBuffers.albedo = e.createBuffer({
				label: "oidn-in-albedo",
				size: r,
				usage: t
			}), this._gpuInputBuffers.normal = e.createBuffer({
				label: "oidn-in-normal",
				size: r,
				usage: t
			});
		}
		this._gpuInputBufferSize = {
			width: e,
			height: t
		};
	}
	_beginPack(e, t, n, r, i) {
		this._packPipeline ||= (this._packLayout = e.createBindGroupLayout({
			label: "oidn-pack",
			entries: [
				{
					binding: 0,
					visibility: GPUShaderStage.COMPUTE,
					texture: { sampleType: "unfilterable-float" }
				},
				{
					binding: 1,
					visibility: GPUShaderStage.COMPUTE,
					buffer: { type: "storage" }
				},
				{
					binding: 2,
					visibility: GPUShaderStage.COMPUTE,
					buffer: { type: "uniform" }
				},
				{
					binding: 3,
					visibility: GPUShaderStage.COMPUTE,
					buffer: { type: "storage" }
				}
			]
		}), e.createComputePipeline({
			label: "oidn-pack",
			layout: e.createPipelineLayout({ bindGroupLayouts: [this._packLayout] }),
			compute: {
				module: e.createShaderModule({
					label: "oidn-pack",
					code: Ps
				}),
				entryPoint: "main"
			}
		})), this._packParams ??= e.createBuffer({
			label: "oidn-pack-size",
			size: 16,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		}), e.queue.writeBuffer(this._packParams, 0, new Uint32Array([
			n.width,
			n.height,
			r,
			i
		]));
		let a = t.beginComputePass({ label: "oidn-pack" });
		return a.setPipeline(this._packPipeline), a;
	}
	_destroyGPUInputBuffers() {
		this._gpuInputBuffers.color?.destroy(), this._gpuInputBuffers.albedo?.destroy(), this._gpuInputBuffers.normal?.destroy(), this._packParams?.destroy(), this._colorScaleBindGroup = null, this._lumBindGroup = null, this._lumPartials?.destroy(), this._lumPartials = null, this._lumParams?.destroy(), this._lumParams = null, this._inputScaleBuffer?.destroy(), this._inputScaleBuffer = null, this._gpuInputBuffers = {
			color: null,
			albedo: null,
			normal: null
		}, this._packParams = null, this._gpuInputBufferSize = {
			width: 0,
			height: 0
		};
	}
	_ensureScalePipelines(e) {
		let t = this._gpuInputBuffers.color;
		if (!e || !t) return !1;
		if (!this._lumLayout) {
			this._lumLayout = e.createBindGroupLayout({
				label: "oidn-autoexposure",
				entries: [
					{
						binding: 0,
						visibility: GPUShaderStage.COMPUTE,
						buffer: { type: "read-only-storage" }
					},
					{
						binding: 1,
						visibility: GPUShaderStage.COMPUTE,
						buffer: { type: "storage" }
					},
					{
						binding: 2,
						visibility: GPUShaderStage.COMPUTE,
						buffer: { type: "uniform" }
					},
					{
						binding: 3,
						visibility: GPUShaderStage.COMPUTE,
						buffer: { type: "storage" }
					}
				]
			});
			let t = e.createShaderModule({
				label: "oidn-autoexposure",
				code: Cs
			}), n = e.createPipelineLayout({ bindGroupLayouts: [this._lumLayout] });
			this._lumReducePipeline = e.createComputePipeline({
				label: "oidn-autoexposure-reduce",
				layout: n,
				compute: {
					module: t,
					entryPoint: "reduce"
				}
			}), this._lumFinalizePipeline = e.createComputePipeline({
				label: "oidn-autoexposure-finalize",
				layout: n,
				compute: {
					module: t,
					entryPoint: "finalize"
				}
			});
		}
		return this._colorScalePipeline ||= e.createComputePipeline({
			label: "oidn-color-scale",
			layout: "auto",
			compute: {
				module: e.createShaderModule({
					label: "oidn-color-scale",
					code: ws
				}),
				entryPoint: "main"
			}
		}), this._unpackPipeline ||= e.createComputePipeline({
			label: "oidn-output-unpack",
			layout: "auto",
			compute: {
				module: e.createShaderModule({
					label: "oidn-output-unpack",
					code: Ms
				}),
				entryPoint: "main"
			}
		}), this._inputScaleBuffer || (this._inputScaleBuffer = e.createBuffer({
			label: "oidn-input-scale",
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.COPY_SRC,
			size: 4
		}), this._lumPartials = e.createBuffer({
			label: "oidn-autoexposure-partials",
			size: Ss * 4,
			usage: GPUBufferUsage.STORAGE
		}), this._lumParams = e.createBuffer({
			label: "oidn-autoexposure-params",
			size: 16,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		})), this._lumBindGroup ||= e.createBindGroup({
			label: "oidn-autoexposure",
			layout: this._lumLayout,
			entries: [
				{
					binding: 0,
					resource: { buffer: t }
				},
				{
					binding: 1,
					resource: { buffer: this._lumPartials }
				},
				{
					binding: 2,
					resource: { buffer: this._lumParams }
				},
				{
					binding: 3,
					resource: { buffer: this._inputScaleBuffer }
				}
			]
		}), this._colorScaleBindGroup ||= e.createBindGroup({
			label: "oidn-color-scale",
			layout: this._colorScalePipeline.getBindGroupLayout(0),
			entries: [{
				binding: 0,
				resource: { buffer: t }
			}, {
				binding: 1,
				resource: { buffer: this._inputScaleBuffer }
			}]
		}), !0;
	}
	_computeInputScale(e, t, n) {
		if (!this._ensureScalePipelines(e)) return;
		if (globalThis.__OIDN_NO_INPUT_SCALE) {
			e.queue.writeBuffer(this._inputScaleBuffer, 0, new Float32Array([1]));
			return;
		}
		let r = gs(t, n);
		e.queue.writeBuffer(this._lumParams, 0, new Uint32Array([
			t * n,
			t,
			r.width,
			ps
		]));
		let i = e.createCommandEncoder({ label: "oidn-autoexposure" }), a = i.beginComputePass({ label: "oidn-autoexposure-reduce" });
		a.setPipeline(this._lumReducePipeline), a.setBindGroup(0, this._lumBindGroup), a.dispatchWorkgroups(Ss, 1, 1), a.end();
		let o = i.beginComputePass({ label: "oidn-autoexposure-finalize" });
		o.setPipeline(this._lumFinalizePipeline), o.setBindGroup(0, this._lumBindGroup), o.dispatchWorkgroups(1, 1, 1), o.end(), e.queue.submit([i.finish()]);
	}
	_applyColorScale(e, t) {
		if (!this._ensureScalePipelines(e)) return;
		let n = Math.ceil(t / Ts), r = Math.min(n, Es), i = Math.ceil(n / r), a = e.createCommandEncoder({ label: "oidn-color-scale" }), o = a.beginComputePass({ label: "oidn-color-scale" });
		o.setPipeline(this._colorScalePipeline), o.setBindGroup(0, this._colorScaleBindGroup), o.dispatchWorkgroups(r, i, 1), o.end(), e.queue.submit([a.finish()]);
	}
	get outputTexture() {
		return this._outTexture;
	}
	gpuBytes() {
		let { color: e, albedo: t, normal: n } = this._gpuInputBuffers, r = this._outGPUTexture ? this._outTexSize.width * this._outTexSize.height * 8 : 0, i = this._retiredOut ? this._retiredOut.size.width * this._retiredOut.size.height * 8 : 0;
		return (e?.size ?? 0) + (t?.size ?? 0) + (n?.size ?? 0) + r + i;
	}
	_ensureOutputTexture(e, t, n) {
		if (this._outGPUTexture && this._outTexSize.width === t && this._outTexSize.height === n) return;
		let r = this._retiredOut;
		if (this._retiredOut = this._outGPUTexture ? {
			texture: this._outTexture,
			gpu: this._outGPUTexture,
			size: this._outTexSize
		} : null, r?.size.width === t && r.size.height === n) {
			this._outTexture = r.texture, this._outGPUTexture = r.gpu, this._outTexSize = r.size;
			return;
		}
		r?.texture.dispose(), r?.gpu.destroy(), this._outGPUTexture = e.createTexture({
			label: "oidn-output",
			size: {
				width: t,
				height: n,
				depthOrArrayLayers: 1
			},
			format: "rgba16float",
			usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC
		});
		let i = new Xn(this._outGPUTexture);
		i.name = "oidn:output", i.image = {
			width: t,
			height: n,
			depth: 1
		}, i.type = _r, i.format = Nr, i.colorSpace = Er, i.minFilter = F, i.magFilter = F, i.wrapS = cr, i.wrapT = cr, i.generateMipmaps = !1, i.flipY = !1, this._outTexture = i, this._outTexSize = {
			width: t,
			height: n
		};
	}
	_releaseOutputTexture() {
		this._outTexture?.dispose(), this._outGPUTexture?.destroy(), this._retiredOut?.texture.dispose(), this._retiredOut?.gpu.destroy(), this._outTexture = null, this._outGPUTexture = null, this._retiredOut = null, this._outTexSize = {
			width: 0,
			height: 0
		};
	}
	_unpackToTexture(e, t, n = !0, r = null) {
		let i = this.gpuDevice;
		if (!i || !this._ensureScalePipelines(i)) return;
		let { x: a, y: o, width: s, height: c } = t;
		if (this._ensureOutputTexture(i, this._frameWidth, this._frameHeight), !this._outGPUTexture) return;
		let l = i.createBuffer({
			label: "oidn-unpack-params",
			size: Os,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		});
		try {
			let t = gs(this._gpuInputBufferSize.width, this._gpuInputBufferSize.height).width, u = /* @__PURE__ */ new ArrayBuffer(Os);
			new Uint32Array(u, 0, 7).set([
				t,
				a,
				o,
				s,
				c,
				ps,
				r?.radius ?? 0
			]), new Float32Array(u, 28, 1)[0] = n && r ? r.weight : 0, i.queue.writeBuffer(l, 0, u);
			let d = i.createBindGroup({
				label: "oidn-output-unpack",
				layout: this._unpackPipeline.getBindGroupLayout(0),
				entries: [
					{
						binding: 0,
						resource: { buffer: e }
					},
					{
						binding: 1,
						resource: { buffer: l }
					},
					{
						binding: 2,
						resource: { buffer: this._inputScaleBuffer }
					},
					{
						binding: 3,
						resource: { buffer: this._gpuInputBuffers.color }
					},
					{
						binding: 4,
						resource: this._outGPUTexture.createView()
					},
					{
						binding: 5,
						resource: { buffer: this._gpuInputBuffers.albedo }
					}
				]
			}), f = i.createCommandEncoder({ label: "oidn-output-unpack" }), p = f.beginComputePass({ label: "oidn-output-unpack" });
			p.setPipeline(this._unpackPipeline), p.setBindGroup(0, d), p.dispatchWorkgroups(Math.ceil(s / Ds), Math.ceil(c / Ds), 1), p.end(), i.queue.submit([f.finish()]), n && (this._hasOutput = !0);
		} finally {
			l.destroy();
		}
	}
	_executeWithAbortGPU(e, t = !1, n = null) {
		return new Promise((r, i) => {
			if (this.state.abortController?.signal.aborted) {
				i(new DOMException("Aborted", "AbortError"));
				return;
			}
			let a = null;
			this._tilesWritten = 0;
			let o = () => {
				a &&= (a(), null), i(new DOMException("Aborted", "AbortError"));
			}, s = this.state.abortController.signal;
			s.addEventListener("abort", o, { once: !0 }), a = this.unet.tileExecute({
				...e,
				scheduling: t ? "animation-frame" : "event-loop",
				error: (e) => {
					s.removeEventListener("abort", o), a = null, i(e);
				},
				done: async (e) => {
					s.removeEventListener("abort", o), a = null;
					try {
						this._tilesWritten === 0 && this._displayGPUOutput(e, n), r();
					} catch (e) {
						i(e);
					}
				},
				progress: (e, r, i) => {
					if (!e?.data || !i) return;
					let { width: a, height: o } = this._gpuInputBufferSize, s = Math.max(i.x - ps, 0), c = Math.max(i.y - ps, 0), l = Math.min(i.x + i.width - ps, a) - s, u = Math.min(i.y + i.height - ps, o) - c;
					if (l <= 0 || u <= 0) return;
					let d = {
						x: s,
						y: c,
						width: l,
						height: u
					};
					this._unpackToTexture(e.data, d, !0, n), this._tilesWritten++, this.dispatchEvent({
						type: "tileProgress",
						tile: d,
						imageWidth: a,
						imageHeight: o,
						continuous: t
					});
				}
			});
		});
	}
	_displayGPUOutput({ data: e }, t = null) {
		if (!this.gpuDevice) {
			ds.error("gpuDevice not available for the output picture");
			return;
		}
		let { width: n, height: r } = this._gpuInputBufferSize;
		this._unpackToTexture(e, {
			x: 0,
			y: 0,
			width: n,
			height: r
		}, !0, t);
	}
	abort() {
		this._pendingStart = !1, this._pendingStartContinuous = !1, this.enabled && this.state.isDenoising && (this.state.abortController?.abort(), this.state.isDenoising = !1, ds.debug("denoise aborted"));
	}
	get hasOutput() {
		return this._hasOutput;
	}
	invalidateOutput() {
		this._hasOutput = !1;
	}
	setSize(e, t) {
		if (e <= 0 || t <= 0) throw Error(`Invalid dimensions: ${e}x${t}`);
		this._renderWidth = e, this._renderHeight = t, this._frameWidth = e, this._frameHeight = t, this._hasOutput = !1, this.lastDenoiseMs = 0, this._setupUNetDenoiser().catch((e) => {
			ds.error("reinitialize after size change failed:", e);
		});
	}
	setFrameSize(e, t) {
		if (e > this._renderWidth || t > this._renderHeight) return this.setSize(e, t);
		(e !== this._frameWidth || t !== this._frameHeight) && (this._drainAborted ||= this.state.isDenoising, this.abort(), this._frameWidth = e, this._frameHeight = t, this.lastDenoiseMs = 0);
	}
	dispose() {
		this.abort(), this.unet?.dispose(), this._destroyGPUInputBuffers(), this._releaseOutputTexture(), this._broken?.destroy(), this._brokenRead?.destroy(), this._broken = this._brokenRead = null, this._varianceParams?.destroy(), this._varianceParams = this._variancePipeline = null, this._colorScalePipeline = null, this._lumReducePipeline = null, this._lumFinalizePipeline = null, this._lumLayout = null, this._unpackPipeline = null, this.unet = null, this._weights.clear(), this.state.abortController = null, this.removeAllListeners?.(), ds.debug("disposed");
	}
}, Is = Object.freeze({
	maxLength: 8,
	smoothLength: 2,
	roughStart: .45,
	roughEnd: .7,
	depthTolerance: .05,
	normalTolerance: .8,
	movedLength: 2
}), Ls = 8, Rs = 304, zs = 16, Bs = 1, Vs = 2, Hs = 4, Us = 1073741824, Ws = "\nstruct Params {\n	size: vec2<u32>,\n	reset: u32,\n	flags: u32,\n	maxLength: f32,\n	smoothLength: f32,\n	depthTolerance: f32,\n	normalTolerance: f32,\n	roughStart: f32,\n	roughEnd: f32,\n	samples: f32,\n	historyScale: f32,\n	camWorld: mat4x4<f32>,\n	projInv: mat4x4<f32>,\n	prevViewProj: mat4x4<f32>,\n	prevCamPos: vec4<f32>,\n	moved: vec4<u32>,\n	movedLength: f32,\n	prevCamDir: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> P: Params;\n\nfn finite3( v: vec3<f32> ) -> bool {\n	let e = bitcast<vec3<u32>>( v ) & vec3<u32>( 0x7f800000u );\n	return all( e != vec3<u32>( 0x7f800000u ) );\n}\n\n// [0,1]-encoded in and out, renormalised like FinalWrite's clean aux.\nfn mixNormal( h: vec3<f32>, c: vec3<f32>, t: f32 ) -> vec3<f32> {\n	let m = mix( h * 2.0 - 1.0, c * 2.0 - 1.0, t );\n	let l = length( m );\n	return select( c, m / l * 0.5 + 0.5, l > 1e-4 );\n}\n", Gs = Ws + `
@group(0) @binding(1) var geoCur: texture_2d<f32>;
@group(0) @binding(2) var geoPrev: texture_2d<f32>;
@group(0) @binding(3) var<storage, read_write> picked: array<i32>;
@group(0) @binding(4) var<storage, read_write> copies: array<atomic<u32>>;
@group(0) @binding(5) var instanceLeaf: texture_2d<u32>;
@group(0) @binding(6) var<storage, read> movedLeaves: array<u32>;
@group(0) @binding(7) var<storage, read> movedToPrev: array<mat4x4<f32>>;

fn movedIndex( leaf: u32 ) -> i32 {

	var lo = 0u;
	var hi = P.moved.x;
	loop {

		if ( lo >= hi ) { break; }
		let mid = ( lo + hi ) / 2u;
		let v = movedLeaves[ mid ];
		if ( v == leaf ) { return i32( mid ); }
		if ( v < leaf ) { lo = mid + 1u; } else { hi = mid; }

	}
	return -1;

}

@compute @workgroup_size(${Ls}, ${Ls})
fn main( @builtin(global_invocation_id) gid: vec3<u32> ) {

	if ( gid.x >= P.size.x || gid.y >= P.size.y ) { return; }

	let g = textureLoad( geoCur, vec2<i32>( gid.xy ), 0 );
	var best = -1.0;
	var pick = -1;
	var movedFlag = 0;

	if ( P.reset == 0u && g.w < ${Ti.toFixed(1)} ) {

		let size = vec2<f32>( P.size );
		let uv = ( vec2<f32>( gid.xy ) + 0.5 ) / size;
		// Depth is along the ray: from the camera, or from its image plane when orthographic.
		let ortho = ( P.flags & ${Hs}u ) != 0u;
		let ndc = vec2<f32>( uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0 );
		var origin = P.camWorld[ 3 ].xyz;
		var dir: vec3<f32>;
		if ( ortho ) {
			origin = ( P.camWorld * vec4<f32>( ( P.projInv * vec4<f32>( ndc, 0.0, 1.0 ) ).xy, 0.0, 1.0 ) ).xyz;
			dir = - normalize( P.camWorld[ 2 ].xyz );
		} else {
			let rc = P.projInv * vec4<f32>( ndc, 1.0, 1.0 );
			dir = normalize( ( P.camWorld * vec4<f32>( rc.xyz / rc.w, 0.0 ) ).xyz );
		}
		var wp = origin + dir * g.w;
		var n = g.xyz * 2.0 - 1.0;

		// A moved object's surface is looked for where the object was.
		let leaf = textureLoad( instanceLeaf, vec2<i32>( gid.xy ), 0 ).x;
		if ( leaf > 0u && P.moved.x > 0u ) {

			let m = movedIndex( leaf - 1u );
			if ( m >= 0 ) {

				let toPrev = movedToPrev[ u32( m ) ];
				wp = ( toPrev * vec4<f32>( wp, 1.0 ) ).xyz;
				n = normalize( ( toPrev * vec4<f32>( n, 0.0 ) ).xyz );
				movedFlag = ${Us};

			}

		}

		let clip = P.prevViewProj * vec4<f32>( wp, 1.0 );

		if ( clip.w > 0.0 ) {

			let pos = vec2<f32>( clip.x / clip.w * 0.5 + 0.5, 0.5 - clip.y / clip.w * 0.5 ) * size - 0.5;
			let base = vec2<i32>( floor( pos ) );
			let f = fract( pos );
			let expected = select( length( wp - P.prevCamPos.xyz ), dot( wp - P.prevCamPos.xyz, P.prevCamDir.xyz ), ortho );

			for ( var j = 0; j < 2; j++ ) {
				for ( var i = 0; i < 2; i++ ) {

					let q = base + vec2<i32>( i, j );
					if ( any( q < vec2<i32>( 0 ) ) || any( q >= vec2<i32>( P.size ) ) ) { continue; }
					let h = textureLoad( geoPrev, q, 0 );
					if ( abs( h.w - expected ) >= P.depthTolerance * expected ) { continue; }
					if ( dot( n, h.xyz * 2.0 - 1.0 ) <= P.normalTolerance ) { continue; }
					let w = select( 1.0 - f.x, f.x, i == 1 ) * select( 1.0 - f.y, f.y, j == 1 );
					if ( w > best ) { best = w; pick = q.y * i32( P.size.x ) + q.x; }

				}
			}

		}

	}

	picked[ gid.y * P.size.x + gid.x ] = select( pick, pick | movedFlag, pick >= 0 );
	if ( pick >= 0 ) { atomicAdd( &copies[ u32( pick ) ], 1u ); }

}
`, Ks = Ws + `
@group(0) @binding(1) var curColor: texture_2d<f32>;
@group(0) @binding(2) var curAlbedo: texture_2d<f32>;
@group(0) @binding(3) var curNormal: texture_2d<f32>;
@group(0) @binding(4) var shading: texture_2d<f32>;
@group(0) @binding(5) var histColor: texture_2d<f32>;
@group(0) @binding(6) var histAlbedo: texture_2d<f32>;
@group(0) @binding(7) var histNormal: texture_2d<f32>;
@group(0) @binding(8) var<storage, read> picked: array<i32>;
@group(0) @binding(9) var<storage, read> copies: array<u32>;
@group(0) @binding(10) var outColor: texture_storage_2d<rgba32float, write>;
@group(0) @binding(11) var outAlbedo: texture_storage_2d<rgba32float, write>;
@group(0) @binding(12) var outNormal: texture_storage_2d<rgba32float, write>;

@compute @workgroup_size(${Ls}, ${Ls})
fn main( @builtin(global_invocation_id) gid: vec3<u32> ) {

	if ( gid.x >= P.size.x || gid.y >= P.size.y ) { return; }

	let p = vec2<i32>( gid.xy );
	var cur = textureLoad( curColor, p, 0 );
	if ( ! finite3( cur.xyz ) ) { cur = vec4<f32>( 0.0, 0.0, 0.0, cur.w ); }
	let ca = textureLoad( curAlbedo, p, 0 );
	let cn = textureLoad( curNormal, p, 0 );

	var len = 0.0;
	var hc = cur.xyz;
	var ha = ca.xyz;
	var hn = cn.xyz;
	let raw = picked[ gid.y * P.size.x + gid.x ];
	let movedPx = raw >= 0 && ( raw & ${Us} ) != 0;
	let pick = select( raw, raw & ~${Us}, raw >= 0 );

	if ( pick >= 0 ) {

		let q = vec2<i32>( pick % i32( P.size.x ), pick / i32( P.size.x ) );
		let c = textureLoad( histColor, q, 0 ).xyz;

		if ( finite3( c ) ) {

			let a = textureLoad( histAlbedo, q, 0 );
			hc = c;
			ha = a.xyz;
			hn = textureLoad( histNormal, q, 0 ).xyz;
			len = a.w;
			if ( ( P.flags & ${Vs}u ) != 0u ) { len = len / f32( max( copies[ u32( pick ) ], 1u ) ); }

		}

	}

	let rough = abs( textureLoad( shading, p, 0 ).w );
	var cap = mix( P.smoothLength, P.maxLength, smoothstep( P.roughStart, P.roughEnd, rough ) );
	if ( movedPx ) { cap = min( cap, P.movedLength ); }
	let newLen = min( len + 1.0, cap );
	let t = 1.0 / newLen;

	textureStore( outColor, p, vec4<f32>( mix( hc, cur.xyz, t ), cur.w ) );
	textureStore( outAlbedo, p, vec4<f32>( mix( ha, ca.xyz, t ), newLen ) );
	let n = select( cn.xyz, mixNormal( hn, cn.xyz, t ), ( P.flags & ${Bs}u ) != 0u );
	textureStore( outNormal, p, vec4<f32>( n, cn.w ) );

}
`, qs = Ws + `
@group(0) @binding(1) var accColor: texture_2d<f32>;
@group(0) @binding(2) var accAlbedo: texture_2d<f32>;
@group(0) @binding(3) var accNormal: texture_2d<f32>;
@group(0) @binding(4) var histColor: texture_2d<f32>;
@group(0) @binding(5) var histAlbedo: texture_2d<f32>;
@group(0) @binding(6) var histNormal: texture_2d<f32>;
@group(0) @binding(7) var outColor: texture_storage_2d<rgba32float, write>;
@group(0) @binding(8) var outAlbedo: texture_storage_2d<rgba32float, write>;
@group(0) @binding(9) var outNormal: texture_storage_2d<rgba32float, write>;

@compute @workgroup_size(${Ls}, ${Ls})
fn main( @builtin(global_invocation_id) gid: vec3<u32> ) {

	if ( gid.x >= P.size.x || gid.y >= P.size.y ) { return; }

	let p = vec2<i32>( gid.xy );
	let ac = textureLoad( accColor, p, 0 );
	let aa = textureLoad( accAlbedo, p, 0 );
	let an = textureLoad( accNormal, p, 0 );

	var k = 0.0;
	var hc = ac.xyz;
	var ha = aa.xyz;
	var hn = an.xyz;

	if ( P.reset == 0u ) {

		let c = textureLoad( histColor, p, 0 ).xyz;

		if ( finite3( c ) ) {

			let a = textureLoad( histAlbedo, p, 0 );
			k = a.w * P.historyScale;
			hc = c;
			ha = a.xyz;
			hn = textureLoad( histNormal, p, 0 ).xyz;

		}

	}

	let t = P.samples / max( k + P.samples, 1e-6 );
	textureStore( outColor, p, vec4<f32>( mix( hc, ac.xyz, t ), ac.w ) );
	textureStore( outAlbedo, p, vec4<f32>( mix( ha, aa.xyz, t ), min( k + P.samples, P.maxLength ) ) );
	let n = select( an.xyz, mixNormal( hn, an.xyz, t ), ( P.flags & ${Bs}u ) != 0u );
	textureStore( outNormal, p, vec4<f32>( n, an.w ) );

}
`, Js = (e) => ({
	binding: e,
	visibility: GPUShaderStage.COMPUTE,
	texture: { sampleType: "unfilterable-float" }
}), Ys = (e) => ({
	binding: e,
	visibility: GPUShaderStage.COMPUTE,
	storageTexture: {
		access: "write-only",
		format: "rgba32float"
	}
}), Xs = (e, t) => ({
	binding: e,
	visibility: GPUShaderStage.COMPUTE,
	buffer: { type: t }
}), Zs = class {
	constructor(e) {
		this.device = e, this.settings = {
			...Is,
			cleanAux: !1,
			splitCopies: !0
		}, this.valid = !1, this.width = 0, this.height = 0, this._reserved = {
			width: 0,
			height: 0
		}, this._capacity = {
			width: 0,
			height: 0
		}, this._sets = null, this._current = 0, this._picked = null, this._copies = null, this._paramsBuffer = null, this._pipelines = null, this._movedLeaves = null, this._movedToPrev = null, this._movedCapacity = 0, this._movedCount = 0, this._paramData = /* @__PURE__ */ new ArrayBuffer(Rs), this._paramU32 = new Uint32Array(this._paramData), this._paramF32 = new Float32Array(this._paramData), this._prevViewProj = /* @__PURE__ */ new Float32Array(16), this._prevCamPos = /* @__PURE__ */ new Float32Array(4), this._prevCamDir = /* @__PURE__ */ new Float32Array(4);
	}
	get textures() {
		return this.valid ? this._sets[this._current] : null;
	}
	invalidate() {
		this.valid = !1;
	}
	reserve(e, t) {
		this._reserved.width = e, this._reserved.height = t;
	}
	accumulate(e, t, n = null) {
		if (!this._ensure(e.width, e.height)) return;
		this._uploadMoved(n), this._writeParams(t, !this.valid, 0, 1);
		let r = this._sets[this._current], i = this._sets[1 - this._current], { select: a, blend: o } = this._pipelines, s = this.device.createCommandEncoder({ label: "oidn-history" });
		s.clearBuffer(this._copies), this._dispatch(s, a, [
			{ buffer: this._paramsBuffer },
			e.geo,
			e.geoPrev,
			{ buffer: this._picked },
			{ buffer: this._copies },
			e.leaf,
			{ buffer: this._movedLeaves },
			{ buffer: this._movedToPrev }
		]), this._dispatch(s, o, [
			{ buffer: this._paramsBuffer },
			e.color,
			e.albedo,
			e.normal,
			e.shading,
			r.color,
			r.albedo,
			r.normal,
			{ buffer: this._picked },
			{ buffer: this._copies },
			i.color,
			i.albedo,
			i.normal
		]), this.device.queue.submit([s.finish()]), this._current = 1 - this._current, this.valid = !0, this._rememberCamera(t);
	}
	merge(e, t, n, { commit: r = !1, keepHistory: i = !0, historyScale: a = 1 } = {}) {
		if (!this._ensure(e.width, e.height)) return null;
		this._writeParams(n, !this.valid || !i, t, a);
		let o = this._sets[this._current], s = this._sets[1 - this._current], c = this.device.createCommandEncoder({ label: "oidn-history-merge" });
		return this._dispatch(c, this._pipelines.merge, [
			{ buffer: this._paramsBuffer },
			e.color,
			e.albedo,
			e.normal,
			o.color,
			o.albedo,
			o.normal,
			s.color,
			s.albedo,
			s.normal
		]), this.device.queue.submit([c.finish()]), r && (this._current = 1 - this._current, this.valid = !0, this._rememberCamera(n)), s;
	}
	dispose() {
		this._releaseTextures(), this._paramsBuffer?.destroy(), this._movedLeaves?.destroy(), this._movedToPrev?.destroy(), this._paramsBuffer = null, this._movedLeaves = null, this._movedToPrev = null, this._movedCapacity = 0, this._pipelines = null;
	}
	gpuBytes() {
		if (!this._sets) return 0;
		let { width: e, height: t } = this._capacity;
		return this._sets.length * 3 * e * t * 16 + this._picked.size + this._copies.size;
	}
	_ensure(e, t) {
		if (!e || !t) return !1;
		this._ensurePipelines();
		let n = Math.max(e, this._reserved.width), r = Math.max(t, this._reserved.height);
		if (!this._sets || this._capacity.width !== n || this._capacity.height !== r) {
			this._releaseTextures();
			let e = this.device, t = GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC, i = (i) => e.createTexture({
				label: i,
				size: {
					width: n,
					height: r
				},
				format: "rgba32float",
				usage: t
			});
			this._sets = [0, 1].map((e) => ({
				color: i(`oidn-history-color-${e}`),
				albedo: i(`oidn-history-albedo-${e}`),
				normal: i(`oidn-history-normal-${e}`)
			}));
			let a = n * r * 4;
			this._picked = e.createBuffer({
				label: "oidn-history-picked",
				size: a,
				usage: GPUBufferUsage.STORAGE
			}), this._copies = e.createBuffer({
				label: "oidn-history-copies",
				size: a,
				usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
			}), this._capacity = {
				width: n,
				height: r
			};
		}
		return this.width === e && this.height === t || (this.width = e, this.height = t, this._current = 0, this.valid = !1), !0;
	}
	_ensurePipelines() {
		if (this._pipelines) return;
		let e = this.device, t = (t, n, r) => {
			let i = e.createBindGroupLayout({
				label: t,
				entries: r
			});
			return {
				pipeline: e.createComputePipeline({
					label: t,
					layout: e.createPipelineLayout({ bindGroupLayouts: [i] }),
					compute: {
						module: e.createShaderModule({
							label: t,
							code: n
						}),
						entryPoint: "main"
					}
				}),
				layout: i
			};
		}, n = Xs(0, "uniform");
		this._pipelines = {
			select: t("oidn-history-select", Gs, [
				n,
				Js(1),
				Js(2),
				Xs(3, "storage"),
				Xs(4, "storage"),
				{
					binding: 5,
					visibility: GPUShaderStage.COMPUTE,
					texture: { sampleType: "uint" }
				},
				Xs(6, "read-only-storage"),
				Xs(7, "read-only-storage")
			]),
			blend: t("oidn-history-blend", Ks, [
				n,
				...[
					1,
					2,
					3,
					4,
					5,
					6,
					7
				].map(Js),
				Xs(8, "read-only-storage"),
				Xs(9, "read-only-storage"),
				Ys(10),
				Ys(11),
				Ys(12)
			]),
			merge: t("oidn-history-merge", qs, [
				n,
				...[
					1,
					2,
					3,
					4,
					5,
					6
				].map(Js),
				Ys(7),
				Ys(8),
				Ys(9)
			])
		}, this._paramsBuffer = e.createBuffer({
			label: "oidn-history-params",
			size: Rs,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		}), this._growMoved(zs);
	}
	_growMoved(e) {
		this._movedLeaves?.destroy(), this._movedToPrev?.destroy();
		let t = GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST;
		this._movedLeaves = this.device.createBuffer({
			label: "oidn-history-moved-leaves",
			size: e * 4,
			usage: t
		}), this._movedToPrev = this.device.createBuffer({
			label: "oidn-history-moved-matrices",
			size: e * 64,
			usage: t
		}), this._movedCapacity = e;
	}
	_uploadMoved(e) {
		this._movedCount = e?.count ?? 0, this._movedCount && (this._movedCount > this._movedCapacity && this._growMoved(Math.max(this._movedCount, this._movedCapacity * 2)), this.device.queue.writeBuffer(this._movedLeaves, 0, e.leaves, 0, this._movedCount), this.device.queue.writeBuffer(this._movedToPrev, 0, e.toPrev, 0, this._movedCount * 16));
	}
	_dispatch(e, { pipeline: t, layout: n }, r) {
		let i = r.map((e, t) => ({
			binding: t,
			resource: e.buffer ? e : e.createView()
		})), a = e.beginComputePass();
		a.setPipeline(t), a.setBindGroup(0, this.device.createBindGroup({
			layout: n,
			entries: i
		})), a.dispatchWorkgroups(Math.ceil(this.width / Ls), Math.ceil(this.height / Ls)), a.end();
	}
	_writeParams(e, t, n, r) {
		let i = this.settings, a = this._paramU32, o = this._paramF32;
		a[0] = this.width, a[1] = this.height, a[2] = +!!t, a[3] = (i.cleanAux ? Bs : 0) | (i.splitCopies ? Vs : 0) | (e.orthographic ? Hs : 0), o[4] = i.maxLength, o[5] = i.smoothLength, o[6] = i.depthTolerance, o[7] = i.normalTolerance, o[8] = i.roughStart, o[9] = i.roughEnd, o[10] = n, o[11] = r, o.set(e.world, 12), o.set(e.projInv, 28), o.set(this._prevViewProj, 44), o.set(this._prevCamPos, 60), a[64] = this._movedCount, o[68] = i.movedLength, o.set(this._prevCamDir, 72), this.device.queue.writeBuffer(this._paramsBuffer, 0, this._paramData);
	}
	_rememberCamera(e) {
		this._prevViewProj.set(e.viewProj), this._prevCamPos[0] = e.world[12], this._prevCamPos[1] = e.world[13], this._prevCamPos[2] = e.world[14];
		let t = Math.hypot(e.world[8], e.world[9], e.world[10]);
		this._prevCamDir[0] = -e.world[8] / t, this._prevCamDir[1] = -e.world[9] / t, this._prevCamDir[2] = -e.world[10] / t;
	}
	_releaseTextures() {
		this._sets?.forEach((e) => Object.values(e).forEach((e) => e.destroy())), this._picked?.destroy(), this._copies?.destroy(), this._sets = null, this._picked = null, this._copies = null, this.width = 0, this.height = 0, this._capacity = {
			width: 0,
			height: 0
		}, this.valid = !1;
	}
}, Qs = "const e=Object.freeze({ADAPTER_SOFTWARE:`adapter.software`,ADAPTER_UNAVAILABLE:`adapter.unavailable`,DEVICE_UNAVAILABLE:`device.unavailable`,WEBGPU_UNAVAILABLE:`webgpu.unavailable`,ASSET_UNREACHABLE:`asset.unreachable`,ASSET_AMBIGUOUS_ENTRY:`asset.ambiguous_entry`,ASSET_ARCHIVE_TOO_LARGE:`asset.archive_too_large`,ASSET_ENTRY_TOO_LARGE:`asset.entry_too_large`,ASSET_PARAMETERS_IGNORED:`asset.parameters_ignored`,TEXTURE_BUILD_FAILED:`texture.build_failed`,TEXTURE_PROCESSING_FALLBACK:`texture.processing_fallback`,TEXTURE_LIMIT_EXCEEDED:`texture.limit_exceeded`,ENVIRONMENT_LOAD_FAILED:`environment.load_failed`,SETTING_UNKNOWN_KEY:`setting.unknown_key`,RENDER_SIZE_DECLINED:`render.size_declined`,STAGE_RENDER_FAILED:`stage.render_failed`,RENDER_RESERVE_CAPPED:`render.reserve_capped`,SCENE_MEMORY_BUDGET:`scene.memory_budget`,EMISSIVE_INSTANCES_COLLAPSED:`emissive.instances_collapsed`,REFIT_SHARED_GEOMETRY:`refit.shared_geometry`,VIEW_TRANSFORM_DISPLAY_MISMATCH:`viewTransform.display_mismatch`,VIEW_TRANSFORM_BAKE_FAILED:`viewTransform.bake_failed`,COLOR_CONFIG_LOAD_FAILED:`color.config_load_failed`,STORAGE_UNAVAILABLE:`storage.unavailable`,STORAGE_QUOTA_EXCEEDED:`storage.quota_exceeded`,STORAGE_WRITE_FAILED:`storage.write_failed`,STORAGE_READ_FAILED:`storage.read_failed`,STORAGE_ENTRY_CORRUPT:`storage.entry_corrupt`,STORAGE_CACHE_MISMATCH:`storage.cache_mismatch`,DENOISER_UNAVAILABLE:`denoiser.unavailable`,DENOISER_NON_FINITE_INPUT:`denoiser.non_finite_input`,OUTPUT_SOURCE_FALLBACK:`output.source_fallback`,OUTPUT_TONEMAP_FALLBACK:`output.tonemap_fallback`,OUTPUT_PASS_UNAVAILABLE:`output.pass_unavailable`,LIGHT_PLACEHOLDER_SKIPPED:`light.placeholder_skipped`,CAPABILITY_MISSING:`capability.missing`,SETTING_IGNORED:`setting.ignored`,RENDER_NON_FINITE_SAMPLES:`render.non_finite_samples`,VOLUME_DOWNSAMPLED:`volume.downsampled`,SEARCH_DISAGREES:`search.disagrees`});Object.freeze({ERROR:`error`,WARNING:`warning`});const t=/* @__PURE__ */ new Map;function n(e,t){return e.exclusive||t===`exclusive`&&e.shared>0?!1:(t===`exclusive`?e.exclusive=!0:e.shared++,!0)}function r(e,r,a){let o=t.get(e);o||(o={shared:0,exclusive:!1,queue:[]},t.set(e,o));let s=i(()=>{for(r===`exclusive`?o.exclusive=!1:o.shared--;o.queue.length&&n(o,o.queue[0].mode);)o.queue.shift().grant();!o.exclusive&&o.shared===0&&o.queue.length===0&&t.delete(e)});return o.queue.length===0&&n(o,r)?Promise.resolve(s):a?(!o.exclusive&&o.shared===0&&o.queue.length===0&&t.delete(e),Promise.resolve(null)):new Promise(e=>o.queue.push({mode:r,grant:()=>e(s)}))}function i(e){let t=!1;return()=>{t||(t=!0,e())}}const a=()=>typeof navigator<`u`&&navigator.locks?.request?navigator.locks:null;function o(e,{mode:t=`exclusive`,ifAvailable:n=!1}={}){let o=a();return o?new Promise((r,a)=>{o.request(e,{mode:t,ifAvailable:n},e=>{if(!e)r(null);else return new Promise(e=>r(i(e)))}).catch(a)}):r(e,t,n)}async function s(){let e=a();if(!e)return new Set(t.keys());let{held:n=[]}=await e.query();return new Set(n.map(e=>e.name))}const c=new TextEncoder;function l(e){let t=``;for(let n of e)t+=n.toString(16).padStart(2,`0`);return t}async function u(e){let t=typeof e==`string`?c.encode(e):e;return l(new Uint8Array(await crypto.subtle.digest(`SHA-256`,t)))}async function d(e){return(await u(e)).slice(0,32)}var f=class{constructor(e){this._root=e,this._writers=/* @__PURE__ */ new Map,this._nextId=1}async _dir(e,t){let n=await this._root;for(let r of e)n=await n.getDirectoryHandle(r,{create:t});return n}async openWriter({path:e,name:t,truncate:n=!0,length:r}){let i=await(await(await this._dir(e,!0)).getFileHandle(t,{create:!0})).createSyncAccessHandle();n?i.truncate(0):r!==void 0&&i.getSize()>r&&i.truncate(r);let a=this._nextId++;return this._writers.set(a,{handle:i,end:i.getSize()}),{id:a}}write({id:e,buffer:t,byteOffset:n=0,byteLength:r,at:i}){let a=this._writers.get(e);if(!a)throw Error(`storage: writer ${e} is not open`);let o=new Uint8Array(t,n,r??t.byteLength-n),s=i??a.end,c=0;for(;c<o.length;){let e=a.handle.write(o.subarray(c),{at:s+c});if(e<=0)throw Error(`storage: write made no progress`);c+=e}return a.end=Math.max(a.end,s+o.length),{bytes:o.length}}closeWriter({id:e,abort:t=!1}){let n=this._writers.get(e);if(!n)return{size:0};this._writers.delete(e);try{return t||n.handle.flush(),{size:n.handle.getSize()}}finally{n.handle.close()}}async writeFile({path:e,name:t,buffer:n,byteOffset:r=0,byteLength:i}){let{id:a}=await this.openWriter({path:e,name:t});try{return this.write({id:a,buffer:n,byteOffset:r,byteLength:i}),this.closeWriter({id:a})}catch(e){throw this.closeWriter({id:a,abort:!0}),e}}async readRange({path:e,name:t,offset:n=0,length:r}){let i=await(await this._dir(e,!1)).getFileHandle(t),a=null;try{a=await i.createSyncAccessHandle()}catch(e){if(e.name!==`NoModificationAllowedError`)throw e}if(!a){let e=await i.getFile(),t=r===void 0?e.size:n+r;return{buffer:await e.slice(n,t).arrayBuffer()}}try{let e=a.getSize(),t=Math.max(0,Math.min(r??e-n,e-n)),i=new ArrayBuffer(t);return a.read(i,{at:n}),{buffer:i}}finally{a.close()}}dispose(){for(let e of[...this._writers.keys()])this.closeWriter({id:e,abort:!0})}};const p=Object.freeze({CACHE:`cache`,USER:`user`,SCRATCH:`scratch`}),m=Object.freeze({DOWNLOADS:`downloads`,ARCHIVES:`archives`,SCENES:`scenes`,CDF:`cdf`,SPILL:`spill`}),h=`meta.json`,g=100*1024**3,_=64*1024**2,v=8*1024**2,y=new TextEncoder;function b(e,{copy:t,transfer:n}){if(typeof e==`string`&&(e=y.encode(e)),e instanceof ArrayBuffer){if(!t||n)return{args:{buffer:e},list:[e]};let r=e.slice(0);return{args:{buffer:r},list:[r]}}if(!ArrayBuffer.isView(e))throw TypeError(`storage: write expects an ArrayBuffer, a typed array, a Blob or a string`);let{buffer:r,byteOffset:i,byteLength:a}=e,o=typeof SharedArrayBuffer<`u`&&r instanceof SharedArrayBuffer;if(!t)return{args:{buffer:r,byteOffset:i,byteLength:a},list:[]};if(o){let e=new Uint8Array(a);return e.set(new Uint8Array(r,i,a)),{args:{buffer:e.buffer},list:[e.buffer]}}if(n&&i===0&&a===r.byteLength)return{args:{buffer:r},list:[r]};let s=r.slice(i,i+a);return{args:{buffer:s},list:[s]}}async function x(e,t){try{let n=await(await e.getFileHandle(t)).getFile();return JSON.parse(await n.text())}catch{return null}}async function*S(e){for await(let[t,n]of e.entries())n.kind===`directory`&&(yield[t,n])}var C=class{constructor(e,t,n,r,i){this.area=e,this.id=t,this.key=n.key,this.meta=n,this._dir=r,this._release=i}get bytes(){return this.meta.bytes}get extra(){return this.meta.extra??{}}async file(t){try{return await(await this._dir.getFileHandle(t)).getFile()}catch(n){return this.area.manager._issue(e.STORAGE_READ_FAILED,`could not read ${this.area.name}/${this.id}/${t}`,{error:n.message}),null}}async json(e){let t=await this.file(e);return t?JSON.parse(await t.text()):null}release(){this._release?.(),this._release=null}},w=class{constructor(e,t,n,r,i,{sizes:a={},append:o=!1}={}){this.area=e,this.id=t,this.key=n,this._info=r,this._release=i,this._writers=/* @__PURE__ */ new Map,this._sizes={...a},this._append=o,this._done=!1,this._committedBytes=o?Object.values(a).reduce((e,t)=>e+t,0):0}get _transport(){return this.area.manager._transport}get _path(){return[this.area.name,this.id]}async _writer(e){let t=this._writers.get(e);if(!t){let n=this._append&&e in this._sizes,r=n&&(this._info.growable??[]).includes(e)?this._sizes[e]:void 0;t=this._transport.call(`openWriter`,{path:this._path,name:e,truncate:!n,length:r}),this._writers.set(e,t)}return(await t).id}async write(e,t,{at:n,transfer:r=!1}={}){this._assertOpen();let{args:i,list:a}=(typeof Blob<`u`&&t instanceof Blob?null:b(t,{copy:!0,transfer:r}))??b(await t.arrayBuffer(),{copy:!0,transfer:!0}),o=await this._writer(e);return this._transport.call(`write`,{id:o,at:n,...i},a)}async writeFile(e,t){this._assertOpen(),typeof Blob<`u`&&t instanceof Blob&&(t=await t.arrayBuffer());let{args:n,list:r}=b(t,{copy:!0,transfer:!0}),{size:i}=await this._transport.call(`writeFile`,{path:this._path,name:e,...n},r);return this._sizes[e]=i,i}writeJSON(e,t){return this.writeFile(e,JSON.stringify(t))}async writeStream(e,t,{onProgress:n=null,signal:r=null,batchBytes:i=v}={}){let a=t.getReader(),o=[],s=new Uint8Array(i),c=0,l=0,u=async()=>{if(c===0)return;let t=c===i?s:s.slice(0,c);s=new Uint8Array(i),c=0,o.push(this.write(e,t,{transfer:!0})),o.length>=4&&await o.shift()};try{for(;;){if(r?.aborted)throw r.reason??new DOMException(`aborted`,`AbortError`);let{done:e,value:t}=await a.read();if(e)break;let o=0;for(;o<t.length;){let e=Math.min(t.length-o,i-c);s.set(t.subarray(o,o+e),c),c+=e,o+=e,l+=e,c===i&&await u()}n?.(l)}return await u(),await Promise.all(o),l}catch(e){throw a.cancel().catch(()=>{}),await Promise.allSettled(o),e}}async commit(e={}){this._assertOpen(),this._done=!0;try{for(let[e,t]of this._writers){let{size:n}=await this._transport.call(`closeWriter`,{id:(await t).id});this._sizes[e]=n}this._writers.clear();let t=Date.now(),n={v:1,key:this.key,label:this._info.label??``,kind:this.area.kind,files:{...this._sizes},bytes:Object.values(this._sizes).reduce((e,t)=>e+t,0),createdAt:this._info.createdAt??t,lastUsed:t,pinned:this._info.pinned===!0,extra:{...this._info.extra,...e}},r=this._info.growable??[];r.length&&(n.growable=r);let{args:i,list:a}=b(JSON.stringify(n),{copy:!1});return await this._transport.call(`writeFile`,{path:this._path,name:h,...i},a),this.area.kind===p.CACHE&&this.area.manager._countCacheBytes(n.bytes-this._committedBytes),this.area.manager._changed(this.area.name),n}catch(e){throw await this._discard(),this.area.manager._writeFailed(this.area.name,e),e}finally{this._release?.(),this._release=null}}async abort(){if(!this._done){this._done=!0;try{this._append?await this._closeAll(!0):await this._discard()}finally{this._release?.(),this._release=null}}}async _closeAll(e){for(let t of this._writers.values())try{await this._transport.call(`closeWriter`,{id:(await t).id,abort:e})}catch{}this._writers.clear()}async _discard(){await this._closeAll(!0),await this.area._removeDir(this.id)}_assertOpen(){if(this._done)throw Error(`storage: entry ${this.area.name}/${this.id} is already committed or aborted`)}},T=class{constructor(e,t,n){this.manager=e,this.name=t,this.kind=n}_lockName(e){return`${this.manager.namespace}:store:${this.name}:${e}`}async _dir(e=!1){try{return await this.manager._root.getDirectoryHandle(this.name,{create:e})}catch(e){if(e.name===`NotFoundError`)return null;throw e}}async _entryDir(e,t=!1){let n=await this._dir(t);if(!n)return null;try{return await n.getDirectoryHandle(e,{create:t})}catch(e){if(e.name===`NotFoundError`)return null;throw e}}async _removeDir(e){let t=await this._dir(!1);if(t)try{await t.removeEntry(e,{recursive:!0})}catch(e){if(e.name!==`NotFoundError`)throw e}}async _validMeta(e,t=null){let n=await x(e,h);if(!n||n.v!==1||typeof n.key!=`string`||t!==null&&n.key!==t)return null;let r=n.growable??[];for(let[t,i]of Object.entries(n.files??{}))try{let n=await(await e.getFileHandle(t)).getFile();if(n.size!==i&&!(r.includes(t)&&n.size>i))return null}catch{return null}return n}async open(t,{wait:n=!1}={}){let r=await d(t),i=await o(this._lockName(r),{mode:`shared`,ifAvailable:!n});if(!i)return null;try{let e=await this._entryDir(r),n=e?await this._validMeta(e,t):null;return n?(Date.now()-n.lastUsed>36e5&&this._touch(r,n),new C(this,r,n,e,i)):(i(),null)}catch(t){return i(),this.manager._issue(e.STORAGE_READ_FAILED,`could not open ${this.name} entry`,{error:t.message}),null}}async has(e){let t=await this.open(e);return t?.release(),!!t}_touch(e,t){let n={...t,lastUsed:Date.now()},{args:r,list:i}=b(JSON.stringify(n),{copy:!1});this.manager._transport.call(`writeFile`,{path:[this.name,e],name:h,...r},i).catch(()=>{}),t.lastUsed=n.lastUsed}async create(t,{label:n=``,pinned:r=!1,expectedBytes:i=0,extra:a={},growable:s=[]}={}){let c=await d(t),l=await o(this._lockName(c),{mode:`exclusive`});try{return i>0&&!await this.manager.ensureSpace(i,this.kind)?(l(),this.manager._issue(e.STORAGE_QUOTA_EXCEEDED,`no room for ${(i/1048576).toFixed(0)} MB in ${this.name}`,{area:this.name,expectedBytes:i}),null):(await this._removeDir(c),await this._entryDir(c,!0),new w(this,c,t,{label:n,pinned:r,extra:a,growable:s},l))}catch(e){return l(),this.manager._writeFailed(this.name,e),null}}async patchMeta(e,t){let n=await d(e),r=await o(this._lockName(n),{mode:`shared`,ifAvailable:!0});if(!r)return!1;try{let r=await this._entryDir(n),i=r?await this._validMeta(r,e):null;if(!i)return!1;let{args:a,list:o}=b(JSON.stringify({...i,...t,v:1,key:e}),{copy:!1});return await this.manager._transport.call(`writeFile`,{path:[this.name,n],name:h,...a},o),!0}finally{r()}}async edit(e){let t=await d(e),n=await o(this._lockName(t),{mode:`exclusive`});try{let r=await this._entryDir(t),i=r?await this._validMeta(r,e):null;if(!i)return n(),null;let a={label:i.label,pinned:i.pinned,extra:i.extra,createdAt:i.createdAt,growable:i.growable};return new w(this,t,e,a,n,{sizes:i.files,append:!0})}catch(e){return n(),this.manager._writeFailed(this.name,e),null}}async remove(e){return this.removeById(await d(e))}async removeById(e){let t=await o(this._lockName(e),{mode:`exclusive`,ifAvailable:!0});if(!t)return!1;try{return await this._removeDir(e),this.manager._changed(this.name),!0}finally{t()}}async list(){let e=await this._dir(!1);if(!e)return[];let t=[];for await(let[n,r]of S(e)){let e=await x(r,h);e?.v===1&&t.push({...e,id:n})}return t}async clear(){let e=0;for(let{id:t}of await this.list())await this.removeById(t)&&e++;return e}async sweep(){let e=await this._dir(!1);if(!e)return 0;let t=await s(),n=0;for await(let[r,i]of S(e))t.has(this._lockName(r))||await this._validMeta(i)||await this.removeById(r)&&n++;return n}},E=class{constructor(){this._handlers=/* @__PURE__ */ new Map}addEventListener(e,t){this._handlers.has(e)||this._handlers.set(e,/* @__PURE__ */ new Set),this._handlers.get(e).add(t)}removeEventListener(e,t){this._handlers.get(e)?.delete(t)}dispatchEvent(e){for(let t of[...this._handlers.get(e.type)??[]])t.call(this,e)}},D=class{constructor(e){this._ops=new f(e)}async call(e,t){return this._ops[e](t)}dispose(){this._ops.dispose()}},O=class extends E{constructor({root:e,transport:t,namespace:n}){super(),this.namespace=n,this._root=e,this._transport=t,this._areas=/* @__PURE__ */ new Map,this._budget=null,this._cacheTotal=null;for(let e of Object.values(m))this.defineArea(e,{kind:e===m.SPILL?p.SCRATCH:p.CACHE})}defineArea(e,{kind:t=p.CACHE}={}){let n=this._areas.get(e);if(n){if(n.kind!==t)throw Error(`storage: area \"${e}\" is already defined as ${n.kind}`);return n}let r=new T(this,e,t);return this._areas.set(e,r),r}area(e){let t=this._areas.get(e);if(!t)throw Error(`storage: unknown area \"${e}\"`);return t}get areaNames(){return[...this._areas.keys()]}async estimate(){let e=typeof navigator<`u`?navigator.storage:null;if(!e?.estimate)return{quota:1/0,usage:0};let{quota:t=1/0,usage:n=0}=await e.estimate();return{quota:t,usage:n}}async persisted(){return await globalThis.navigator?.storage?.persisted?.()===!0}async persist(){let e=await globalThis.navigator?.storage?.persist?.()===!0;return this._changed(null),e}async budget(){if(this._budget!==null)return this._budget;let{quota:e}=await this.estimate();return Math.min(e*.3,g)}setBudget(e){this._budget=e===null?null:Math.max(0,e),this._changed(null)}async _cacheBytes(){let e=this._cacheTotal;return(!e||Date.now()-e.at>3e4)&&(e=this._cacheTotal={at:Date.now(),bytes:0,ready:null},e.ready=this._cacheEntries().then(t=>{e.bytes+=t.reduce((e,t)=>e+(t.meta.bytes??0),0)}),e.ready.catch(()=>{this._cacheTotal===e&&(this._cacheTotal=null)})),await e.ready,e.bytes}_countCacheBytes(e){this._cacheTotal&&(this._cacheTotal.bytes+=e)}async _cacheEntries(){let e=[];for(let t of this._areas.values())if(t.kind===p.CACHE)for(let n of await t.list())e.push({area:t,meta:n});return e}async usage(){let{quota:e,usage:t}=await this.estimate(),n={},r=0;for(let e of this._areas.values()){let t=await e.list(),i=t.reduce((e,t)=>e+(t.bytes??0),0);n[e.name]={kind:e.kind,bytes:i,entries:t.length},e.kind===p.CACHE&&(r+=i)}return{quota:e,usage:t,persisted:await this.persisted(),budget:await this.budget(),cacheBytes:r,areas:n}}async collect({freeBytes:e=null}={}){let t=await this._cacheEntries(),n=await this.budget(),r=this._cacheTotal={at:Date.now(),bytes:t.reduce((e,t)=>e+(t.meta.bytes??0),0),ready:null},i=e??Math.max(0,r.bytes-n);if(i<=0)return 0;let a=await s(),o=t.filter(({area:e,meta:t})=>!t.pinned&&!a.has(e._lockName(t.id))).sort((e,t)=>e.meta.lastUsed-t.meta.lastUsed),c=0;for(let{area:e,meta:t}of o){if(c>=i)break;await e.removeById(t.id)&&(c+=t.bytes??0,r.bytes-=t.bytes??0)}return c}async ensureSpace(e,t=p.CACHE){let n=async()=>{let{quota:n,usage:r}=await this.estimate(),i=e+_-(n-r);return t===p.CACHE?{free:i,budget:await this._cacheBytes()+e-await this.budget()}:{free:i,budget:0}},r=await n();return r.free<=0&&r.budget<=0||(await this.collect({freeBytes:Math.max(r.free,r.budget)}),(await n()).free<=0)}async sweep(){let e=0;for(let t of this._areas.values())e+=await t.sweep(),t.kind===p.SCRATCH&&(e+=await t.clear());return e}_changed(e){this.dispatchEvent({type:`change`,area:e})}_issue(e,t,n={}){this.dispatchEvent({type:`issue`,code:e,message:t,detail:n})}_writeFailed(t,n){let r=n?.name===`QuotaExceededError`;this._issue(r?e.STORAGE_QUOTA_EXCEEDED:e.STORAGE_WRITE_FAILED,`${t}: ${n?.message??n}`,{area:t,error:n?.name})}dispose(){this._transport?.dispose(),this._transport=null,this._areas.clear()}};function k({namespace:e,root:t}){let n=new D(t);n.inline=!0;let r=new O({root:t,transport:n,namespace:e});return r.sweep().catch(()=>{}),r}const A=`https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/`,j={ortRuntimeUrl:A+`ort.webgpu.bundle.min.mjs`,ortWasmPaths:A,dracoDecoderPath:`https://www.gstatic.com/draco/v1/decoders/`,ktx2TranscoderPath:`https://cdn.jsdelivr.net/npm/three@0.183.2/examples/jsm/libs/basis/`,oidnWeightsBaseUrl:`https://assets.rayzee.atulmourya.com/oidn/denoiser-0.0.11/`,ocioRuntimeFactory:null,ocioRuntimeUrl:null,ocioWasmUrl:null,upscalerModelBaseUrl:`https://huggingface.co/notaneimu/onnx-image-models/resolve/main/`,neuralRuntimeUrl:`/neural/neural-runtime.js`,neuralAssetBaseUrl:null,cacheNamespace:`rayzee`,storage:`auto`};function M(){return{...j}}const N={Worker:null,decodeImage:null,readFile:null,DOMParser:null,threads:null};function P(){return N}const F=Object.freeze({IMMUTABLE:`immutable`,REVALIDATE:`revalidate`,NETWORK:`network`}),I=(e,t)=>({loaded:e,total:t,lengthComputable:t>0&&e<=t}),L=(e,t)=>e.headers?.get?.(t)??null,R=e=>e.reason??new DOMException(`aborted`,`AbortError`);function z(e){try{let t=new URL(e,globalThis.location?.href??`http://localhost/`).pathname;return decodeURIComponent(t.split(`/`).pop())||`download`}catch{return`download`}}async function B(e,{onProgress:t,signal:n}){let r=Number(L(e,`content-length`))||0,i=L(e,`content-type`)??``;if(!e.body)return new Blob([await e.arrayBuffer()],{type:i});let a=e.body.getReader(),o=[],s=0;for(;;){if(n?.aborted)throw a.cancel().catch(()=>{}),R(n);let{done:e,value:i}=await a.read();if(e)break;o.push(i),s+=i.length,t?.(I(s,r))}return new Blob(o,{type:i})}const V=(e,t,n)=>new File([e],t,{type:n||e.type,lastModified:e.lastModified??Date.now()}),H=()=>{};var U=class{constructor(e){this._storage=e,this._revalidating=/* @__PURE__ */ new Set}get _area(){return this._storage?.area(m.DOWNLOADS)??null}async fetch(e,{key:t=e,name:n=z(e),policy:r=F.REVALIDATE,maxAgeMs:i=864e5,onProgress:a=null,signal:o=null,fetchOptions:s={}}={}){let{readFile:c}=P();if(c&&/^file:/i.test(e)){let t=await c(new URL(e));return a?.(I(t.byteLength,t.byteLength)),{file:new File([t],n),release:H,fromCache:!1}}let l=this._area;if(l&&r!==F.NETWORK){let o=await l.open(t);if(o){let c=await o.file(`data`);if(c)return r===F.REVALIDATE&&Date.now()-(o.extra.checkedAt??0)>=i&&this._revalidate(e,t,n,o.extra,s),a?.(I(c.size,c.size)),{file:V(c,n,o.extra.contentType),release:()=>o.release(),fromCache:!0};o.release()}}return this._download(e,t,n,{onProgress:a,signal:o,fetchOptions:s,cache:!!l})}async has(e){return await this._area?.has(e)===!0}async _download(e,t,n,{onProgress:r,signal:i,fetchOptions:a,cache:o}){if(i?.aborted)throw R(i);let s=await fetch(e,{...a,signal:i});if(!s.ok)throw Error(`HTTP ${s.status} fetching ${e}`);let c=Number(L(s,`content-length`))||0,l={url:e,contentType:L(s,`content-type`)??``,lastModified:L(s,`last-modified`),contentLength:c||null,checkedAt:Date.now()},u=o&&s.body?await this._area.create(t,{label:n,expectedBytes:c}):null;if(!u)return{file:V(await B(s,{onProgress:r,signal:i}),n,l.contentType),release:H,fromCache:!1};try{await u.writeStream(`data`,s.body,{signal:i,onProgress:e=>r?.(I(e,c))}),await u.commit(l)}catch(o){if(await u.abort(),o?.name!==`QuotaExceededError`)throw o;return this._download(e,t,n,{onProgress:r,signal:i,fetchOptions:a,cache:!1})}let d=await this._area.open(t,{wait:!0}),f=d&&await d.file(`data`);if(!f)throw d?.release(),Error(`storage: ${n} vanished right after it was saved`);return{file:V(f,n,l.contentType),release:()=>d.release(),fromCache:!1}}async _revalidate(e,t,n,r,i){if(this._revalidating.has(t))return;this._revalidating.add(t);let a=!1;try{let t=new Headers(i?.headers);t.set(`Range`,`bytes=0-0`);let n=await fetch(e,{...i,headers:t});if(n.body?.cancel().catch(()=>{}),n.ok){let e=L(n,`last-modified`),t=n.status===206?Number(L(n,`content-range`)?.match(/\\/(\\d+)$/)?.[1])||null:Number(L(n,`content-length`))||null;a=!!(e&&r.lastModified&&e!==r.lastModified||t&&r.contentLength&&t!==r.contentLength)}}catch{}try{if(a){let{release:r}=await this._download(e,t,n,{fetchOptions:i,cache:!0});r()}else await this._area.patchMeta(t,{extra:{...r,checkedAt:Date.now()}})}catch{}finally{this._revalidating.delete(t)}}};const W={...M(),ortJspiRuntimeUrl:null};let G=null,K=null;async function q(e){let t=await import(\n/* @vite-ignore */\ne);return t.env.wasm.wasmPaths=W.ortWasmPaths,t.env.logLevel=`error`,t}async function J(e,t){let{ortJspiRuntimeUrl:n,ortRuntimeUrl:r}=W,i=n&&typeof WebAssembly.Suspending==`function`?[n,r]:[r];for(let n=0;;n++)try{let[r,a]=await Promise.all([q(i[n]),e]),o=await r.InferenceSession.create(a,t);return G=r,K=i[n],o}catch(e){if(n===i.length-1)throw e;console.warn(`AI Upscaler Worker: ${i[n]} failed, loading ${i[n+1]}:`,e)}}let Y=null,X=null,Z=null;function Q(){return Z??=(async()=>{if(W.storage===!1||!navigator.storage?.getDirectory)return new U(null);try{let e=await(await navigator.storage.getDirectory()).getDirectoryHandle(W.cacheNamespace,{create:!0}),t=k({namespace:W.cacheNamespace,root:e});return await $(t).catch(()=>{}),new U(t)}catch{return new U(null)}})(),Z}async function $(e){let t=`${W.cacheNamespace}:ai-upscaler-models`;if(typeof indexedDB>`u`||!indexedDB.databases||!(await indexedDB.databases()).some(e=>e.name===t))return;let n=await new Promise((e,n)=>{let r=indexedDB.open(t);r.onerror=()=>n(r.error),r.onsuccess=()=>{let t=r.result;if(!t.objectStoreNames.contains(`models`)){t.close(),e([]);return}let i=[],a=t.transaction(`models`,`readonly`).objectStore(`models`).openCursor();a.onerror=()=>n(a.error),a.onsuccess=()=>{let n=a.result;n?(i.push([n.key,n.value]),n.continue()):(t.close(),e(i))}}}),r=e.area(`downloads`);for(let[e,t]of n){if(typeof e!=`string`||!(t instanceof ArrayBuffer)||await r.has(e))continue;let n=await r.create(e,{label:e.split(`/`).pop(),expectedBytes:t.byteLength});n&&(await n.write(`data`,t,{transfer:!0}),await n.commit({url:e,contentType:`application/octet-stream`,checkedAt:Date.now()}))}await new Promise(e=>{let n=indexedDB.deleteDatabase(t);n.onsuccess=n.onerror=n.onblocked=()=>e()})}async function ee(e){let{file:t,release:n,fromCache:r}=await(await Q()).fetch(e);try{let e=await t.arrayBuffer();return r&&console.log(`AI Upscaler Worker: model loaded from cache (${(e.byteLength/1024/1024).toFixed(1)}MB)`),e}finally{n()}}async function te(e,t){if(Y&&X===e){self.postMessage({type:`loaded`,backend:`webgpu`});return}Y&&=(await Y.release(),null);let n=ee(e);Y=G?await G.InferenceSession.create(await n,t):await J(n,t),X=e;let r=512;try{let e=await navigator.gpu?.requestAdapter(),t=await e?.requestAdapterInfo?.()||e?.info,n=/apple|swiftshader|llvmpipe/i.test(t?.vendor||``)||/apple|swiftshader/i.test(t?.architecture||``),i=t?.device?.toLowerCase?.()?.includes(`integrated`)||/intel.*iris|intel.*uhd|intel.*hd|amd.*vega|radeon.*graphics/i.test(t?.description||``);r=n?128:i?256:512,console.log(`AI Upscaler Worker: GPU=\"${t?.description||t?.device||`unknown`}\", tileSize=${r}`)}catch{}let i=((await n).byteLength/1024/1024).toFixed(1);console.log(`AI Upscaler Worker: model loaded (${i}MB), backend: webgpu, runtime: ${K.split(`/`).pop()}`),self.postMessage({type:`loaded`,backend:`webgpu`,tileSize:r})}async function ne(e,t,n,r){let i=Y.inputNames[0],a=Y.outputNames[0],o=new G.Tensor(`float32`,e,[1,3,n,t]),s=(await Y.run({[i]:o}))[a].data;self.postMessage({type:`inferred`,outputData:s,id:r},[s.buffer])}self.onmessage=async e=>{let{type:t}=e.data;try{t===`load`?(e.data.ortRuntimeUrl&&(W.ortRuntimeUrl=e.data.ortRuntimeUrl),e.data.ortWasmPaths&&(W.ortWasmPaths=e.data.ortWasmPaths),W.ortJspiRuntimeUrl=e.data.ortJspiRuntimeUrl??null,e.data.cacheNamespace&&(W.cacheNamespace=e.data.cacheNamespace),e.data.storage!==void 0&&(W.storage=e.data.storage),await te(e.data.url,e.data.sessionOptions)):t===`infer`?await ne(e.data.tileData,e.data.width,e.data.height,e.data.id):t===`dispose`&&Y&&(await Y.release(),Y=null,X=null)}catch(t){self.postMessage({type:`error`,message:t.message,id:e.data?.id})}};", $s = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", Qs], { type: "text/javascript;charset=utf-8" });
function ec(e) {
	let t;
	try {
		if (t = $s && (self.URL || self.webkitURL).createObjectURL($s), !t) throw "";
		let n = new Worker(t, {
			type: "module",
			name: e?.name
		});
		return n.addEventListener("error", () => {
			(self.URL || self.webkitURL).revokeObjectURL(t);
		}), n;
	} catch {
		return new Worker("data:text/javascript;charset=utf-8," + encodeURIComponent(Qs), {
			type: "module",
			name: e?.name
		});
	}
}
// src/viewer/picture/AIUpscaler.js
var tc = rt("neural"), nc = {
	fast: {
		2: "2x-spanx2-ch48.onnx",
		4: "4xNomos8k_span_otf_strong_fp32_opset17.onnx"
	},
	balanced: {
		2: "2xNomosUni_compact_otf_medium.onnx",
		4: "RealESRGAN_x4plus.onnx"
	},
	quality: {
		2: "2x-realesrgan-x2plus.onnx",
		4: "4xNomos2_hq_mosr_fp32.onnx"
	}
};
function rc() {
	let { upscalerModelBaseUrl: e } = Pt(), t = {};
	for (let n in nc) {
		t[n] = {};
		for (let r in nc[n]) t[n][r] = e + nc[n][r];
	}
	return t;
}
var ic = {
	get QUALITY_PRESETS() {
		return rc();
	},
	TILE_SIZE: 512,
	TILE_OVERLAP: 16,
	SESSION_OPTIONS: {
		executionProviders: [{
			name: "webgpu",
			preferredLayout: "NCHW"
		}],
		graphOptimizationLevel: "all"
	}
}, ac = class extends mr {
	constructor(e, t, n = {}) {
		if (super(), !e || !t) throw Error("AIUpscaler requires output canvas and renderer");
		this.renderer = t, this.input = t.domElement, this.output = e, this.getSourceCanvas = n.getSourceCanvas || null, this.getGPUTextures = n.getGPUTextures || null, this.getExposure = n.getExposure || (() => 1), this.getToneMapping = n.getToneMapping || (() => ir), this.getColorSpace = n.getColorSpace || (() => "srgb"), this.getSaturation = n.getSaturation || (() => 1), this.getWhiteBalance = n.getWhiteBalance || (() => null), this.getDisplayGain = n.getDisplayGain || (() => null), this.getTransparentBackground = n.getTransparentBackground || (() => !1), this.enabled = !1, this.hdr = !1, this.scaleFactor = n.scaleFactor || 2, this.quality = n.quality || "fast", this.refreshInput = n.refreshInput || null, this.tileSize = n.tileSize || ic.TILE_SIZE, this._tileSizeOverride = !!n.tileSize, this.state = {
			isUpscaling: !1,
			isLoading: !1,
			abortController: null
		}, this._worker = null, this._currentModelUrl = null, this._tileId = 0, this._pendingWorkerHandlers = /* @__PURE__ */ new Map(), this._upscaledAlpha = null, this._upscaledAlphaWidth = 0, this._backupCanvas = null, this._baseWidth = e.width, this._baseHeight = e.height, this._toneMapper = null;
	}
	async _ensureSession() {
		let e = ic.QUALITY_PRESETS[this.quality];
		if (!e) throw Error(`Unknown quality preset: ${this.quality}`);
		let t = e[this.scaleFactor];
		if (!t) throw Error(`No model for ${this.quality}/${this.scaleFactor}x`);
		if (!(this._worker && this._currentModelUrl === t)) {
			this.state.isLoading = !0, this.dispatchEvent({
				type: "loading",
				message: `Loading ${this.scaleFactor}x upscale model...`
			});
			try {
				this._worker ||= new ec(), await new Promise((e, n) => {
					let r = (t) => {
						t.data.type === "loaded" ? (this._worker.removeEventListener("message", r), t.data.tileSize && !this._tileSizeOverride && (this.tileSize = t.data.tileSize), tc.info(`AI Upscaler: ${this.scaleFactor}x model loaded, backend: ${t.data.backend}, tileSize: ${this.tileSize}`), e()) : t.data.type === "error" && (this._worker.removeEventListener("message", r), n(Error(t.data.message)));
					}, { ortRuntimeUrl: i, ortWasmPaths: a, cacheNamespace: o, storage: s } = Pt(), c = Mt("ortRuntimeUrl") || Mt("ortWasmPaths");
					this._worker.addEventListener("message", r), this._worker.postMessage({
						type: "load",
						url: t,
						sessionOptions: ic.SESSION_OPTIONS,
						ortRuntimeUrl: i,
						ortJspiRuntimeUrl: c ? null : Ft,
						ortWasmPaths: a,
						cacheNamespace: o,
						storage: s
					});
				}), this._currentModelUrl = t, this.dispatchEvent({ type: "loaded" });
			} catch (e) {
				throw tc.error("AI Upscaler: Failed to load model:", e), this.dispatchEvent({
					type: "error",
					error: e
				}), e;
			} finally {
				this.state.isLoading = !1;
			}
		}
	}
	async start(e = null) {
		if (!this.enabled || this.state.isUpscaling || this.state.isLoading) return !1;
		this.dispatchEvent({ type: "start" });
		let t = performance.now(), n = await this.execute(e);
		if (n) {
			this.renderer?.resetState?.();
			let e = performance.now() - t;
			tc.info(`AI Upscaler: ${this.scaleFactor}x upscale completed in ${e.toFixed(1)}ms`);
		}
		return n;
	}
	_revealOutput() {
		this.output.style.display = "block", this.input.style.opacity = "0";
	}
	async execute(e = null) {
		if (!this.enabled) return !1;
		this.state.abortController = new AbortController(), this.state.isUpscaling = !0, this._sourceColorSpace = e?.colorSpace ?? (this.hdr && this.getGPUTextures ? this.getColorSpace() : "srgb"), this._capturedSource = e || (this.hdr && this.getGPUTextures ? await this._captureSourceHDR() : this._captureSource()), this._createBackup(this._capturedSource);
		let t = this._capturedSource.width * this.scaleFactor, n = this._capturedSource.height * this.scaleFactor;
		this.output.width = t, this.output.height = n;
		let r = this.output.getContext("2d", {
			willReadFrequently: !0,
			alpha: !0
		});
		r.imageSmoothingEnabled = !0, r.imageSmoothingQuality = "high", r.drawImage(this._backupCanvas, 0, 0, t, n), this._revealOutput();
		try {
			return await this._ensureSession(), await this._runUpscale(), this.dispatchEvent({
				type: "resolution_changed",
				width: this.output.width,
				height: this.output.height
			}), !0;
		} catch (e) {
			return e.name === "AbortError" ? tc.debug("AI Upscaler: Upscaling was aborted") : (tc.error("AI Upscaler: Upscaling error:", e), this.dispatchEvent({
				type: "error",
				error: e
			}), this._restoreBackup(), this.input.style.opacity = "1", this.output.style.display = "none", this.dispatchEvent({
				type: "resolution_changed",
				width: this._baseWidth,
				height: this._baseHeight
			})), !1;
		} finally {
			this._capturedSource = null, this._upscaledAlpha = null, this._backupCanvas = null, this.state.isUpscaling && (this.state.isUpscaling = !1, this.state.abortController = null, this.dispatchEvent({ type: "end" }));
		}
	}
	abort() {
		this.state.isUpscaling && (this.state.abortController?.abort(), this._cleanupPendingWorkerHandlers(), this.input.style.opacity = "1", this._restoreBackup(), this.dispatchEvent({
			type: "resolution_changed",
			width: this._baseWidth,
			height: this._baseHeight
		}), this.state.isUpscaling = !1, this.dispatchEvent({ type: "end" }), tc.debug("AI Upscaler: Aborted"));
	}
	async _runUpscale() {
		let e = this.state.abortController.signal, t = this._capturedSource;
		this._capturedSource = null;
		let { width: n, height: r } = t, i = this.scaleFactor, a = this.output.getContext("2d", {
			willReadFrequently: !0,
			alpha: !0
		});
		this._cacheUpscaledAlpha(t, n * i, r * i);
		let o = ic.TILE_OVERLAP, s = this.tileSize, c = s - o * 2, l = Math.ceil(n / c), u = Math.ceil(r / c), d = l * u, f = 0, p = 0;
		for (let o = 0; o < u; o++) for (let u = 0; u < l; u++) {
			if (e.aborted) throw new DOMException("Aborted", "AbortError");
			let l = Math.min(u * c, Math.max(0, n - s)), m = Math.min(o * c, Math.max(0, r - s)), h = Math.min(s, n - l), g = Math.min(s, r - m), _ = this._extractTile(t, l, m, h, g), v = await this._inferTile(_, h, g), y = l * i, b = m * i, x = h * i, S = g * i, C = this._tensorToImageData(v, x, S, y, b);
			a.putImageData(C, y, b), f++;
			let w = performance.now();
			f === 1 && (p = w);
			let T = f > 1 ? (w - p) / (f - 1) * (d - f) / 1e3 : null;
			this.dispatchEvent({
				type: "progress",
				progress: f / d,
				secondsLeft: T,
				tile: {
					x: u,
					y: o,
					total: d,
					completed: f
				}
			}), this.dispatchEvent({
				type: "tileProgress",
				tile: {
					x: y,
					y: b,
					width: x,
					height: S
				},
				imageWidth: n * i,
				imageHeight: r * i
			});
		}
	}
	_captureSource() {
		let e = this.getSourceCanvas ? this.getSourceCanvas() : null;
		if (e && e !== this.output) {
			this.refreshInput?.();
			let t = document.createElement("canvas");
			t.width = e.width, t.height = e.height;
			let n = t.getContext("2d");
			return n.drawImage(e, 0, 0), n.getImageData(0, 0, t.width, t.height);
		}
		return this.output.getContext("2d", { willReadFrequently: !0 }).getImageData(0, 0, this.output.width, this.output.height);
	}
	async _captureSourceHDR() {
		let e = this.getGPUTextures();
		if (!e?.color) throw Error("No GPU color texture available for HDR capture");
		let t = e.color, { width: n, height: r } = t;
		this._toneMapper ??= new ue(this.renderer.backend.device, "aiupscaler-tonemap", {
			input: "texture",
			output: "planar"
		}), this._toneMapper.ensureSize(n, r);
		let i = await this._toneMapper.toPlanar(t, {
			exposure: this.getExposure(),
			toneMapping: this.getToneMapping() ?? ir,
			saturation: this.getSaturation(),
			whiteBalance: this.getWhiteBalance(),
			gain: this.getDisplayGain()
		});
		return this._toneMapper.release(), this.getTransparentBackground() || i.fill(1, 3 * n * r), {
			planes: i,
			width: n,
			height: r,
			isHDR: !0
		};
	}
	_extractTile(e, t, n, r, i) {
		let { width: a } = e, o = r * i, s = new Float32Array(3 * o);
		if (e.isHDR) {
			let { planes: c } = e, l = a * e.height;
			for (let e = 0; e < 3; e++) for (let u = 0; u < i; u++) {
				let i = e * l + (n + u) * a + t;
				s.set(c.subarray(i, i + r), e * o + u * r);
			}
			return s;
		}
		let { data: c } = e;
		for (let e = 0; e < i; e++) for (let i = 0; i < r; i++) {
			let l = ((n + e) * a + (t + i)) * 4, u = e * r + i;
			s[u] = c[l] / 255, s[o + u] = c[l + 1] / 255, s[2 * o + u] = c[l + 2] / 255;
		}
		return s;
	}
	async _inferTile(e, t, n) {
		let r = ++this._tileId;
		return new Promise((i, a) => {
			let o = (e) => {
				e.data.id === r && (this._worker.removeEventListener("message", o), this._pendingWorkerHandlers.delete(o), e.data.type === "inferred" ? i(e.data.outputData) : e.data.type === "error" && a(Error(e.data.message)));
			};
			this._pendingWorkerHandlers.set(o, a), this._worker.addEventListener("message", o), this._worker.postMessage({
				type: "infer",
				tileData: e,
				width: t,
				height: n,
				id: r
			}, [e.buffer]);
		});
	}
	_tensorToImageData(e, t, n, r, i) {
		let a = new ImageData(t, n, { colorSpace: this._sourceColorSpace ?? "srgb" }), o = a.data, s = t * n, c = this._upscaledAlpha, l = this._upscaledAlphaWidth;
		for (let n = 0; n < s; n++) if (o[n * 4] = Math.min(255, Math.max(0, e[n] * 255 + .5)) | 0, o[n * 4 + 1] = Math.min(255, Math.max(0, e[s + n] * 255 + .5)) | 0, o[n * 4 + 2] = Math.min(255, Math.max(0, e[2 * s + n] * 255 + .5)) | 0, c) {
			let e = n / t | 0, a = n % t;
			o[n * 4 + 3] = c[(i + e) * l + (r + a)];
		} else o[n * 4 + 3] = 255;
		return a;
	}
	_cacheUpscaledAlpha(e, t, n) {
		let { width: r, height: i } = e, a = r * i, o = e.isHDR, s = o ? e.planes.subarray(3 * a) : e.data, c = o ? 1 : 4, l = o ? 0 : 3, u = o ? 1 : 255, d = !1;
		for (let e = l; e < s.length; e += c) if (s[e] < u) {
			d = !0;
			break;
		}
		if (!d) {
			this._upscaledAlpha = null, this._upscaledAlphaWidth = 0;
			return;
		}
		let f = document.createElement("canvas");
		f.width = r, f.height = i;
		let p = f.getContext("2d"), m = p.createImageData(r, i);
		for (let e = 0; e < a; e++) {
			let t = o ? Math.min(Math.max(s[e] * 255, 0), 255) | 0 : s[e * 4 + 3];
			m.data[e * 4] = t, m.data[e * 4 + 1] = t, m.data[e * 4 + 2] = t, m.data[e * 4 + 3] = 255;
		}
		p.putImageData(m, 0, 0);
		let h = document.createElement("canvas");
		h.width = t, h.height = n;
		let g = h.getContext("2d");
		g.imageSmoothingEnabled = !0, g.imageSmoothingQuality = "high", g.drawImage(f, 0, 0, t, n);
		let _ = g.getImageData(0, 0, t, n).data, v = new Uint8Array(t * n);
		for (let e = 0, r = t * n; e < r; e++) v[e] = _[e * 4];
		this._upscaledAlpha = v, this._upscaledAlphaWidth = t;
	}
	_createBackup(e) {
		this._backupCanvas = document.createElement("canvas"), this._backupCanvas.width = e.width, this._backupCanvas.height = e.height;
		let t = this._backupCanvas.getContext("2d");
		if (e.isHDR) {
			let { planes: n, width: r, height: i } = e, a = r * i, o = t.createImageData(r, i, { colorSpace: this._sourceColorSpace ?? "srgb" }), s = o.data;
			for (let e = 0; e < a; e++) {
				let t = e * 4;
				s[t] = n[e] * 255 + .5 | 0, s[t + 1] = n[a + e] * 255 + .5 | 0, s[t + 2] = n[2 * a + e] * 255 + .5 | 0, s[t + 3] = 255;
			}
			t.putImageData(o, 0, 0);
		} else t.putImageData(e, 0, 0);
	}
	_restoreBackup() {
		this._backupCanvas &&= (this.output.width = this._backupCanvas.width, this.output.height = this._backupCanvas.height, this.output.getContext("2d").drawImage(this._backupCanvas, 0, 0), null);
	}
	toggleHDR(e) {
		this.hdr = !!e;
	}
	setQuality(e) {
		ic.QUALITY_PRESETS[e] ? this.quality = e : tc.warn(`AIUpscaler: Invalid quality "${e}", must be fast/balanced/quality`);
	}
	setScaleFactor(e) {
		e = Number(e), e !== 2 && e !== 4 ? tc.warn(`AIUpscaler: Invalid scale factor ${e}, must be 2 or 4`) : this.scaleFactor = e;
	}
	setBaseSize(e, t) {
		this._baseWidth = e, this._baseHeight = t;
	}
	_cleanupPendingWorkerHandlers() {
		for (let [e, t] of this._pendingWorkerHandlers) this._worker?.removeEventListener("message", e), t(new DOMException("Aborted", "AbortError"));
		this._pendingWorkerHandlers.clear();
	}
	async dispose() {
		this.abort(), this._cleanupPendingWorkerHandlers(), this._worker &&= (this._worker.postMessage({ type: "dispose" }), this._worker.terminate(), null), this._currentModelUrl = null, this._backupCanvas = null, this._upscaledAlpha = null, this.state.abortController = null, this._toneMapper?.dispose(), this._toneMapper = null, tc.debug("AIUpscaler disposed");
	}
}, oc = rt("neural"), sc = 120, cc = 2, lc = 1, uc = 0, dc = 300, fc = 5, pc = 3, mc = 3, hc = 16, gc = (e) => Math.max(0, 1 - e / hc), _c = class extends mr {
	constructor({ renderer: e, mainCanvas: t, stages: n, pipeline: r, getExposure: i, getSaturation: a, getWhiteBalance: o = null, getDisplayGain: s = null, getPictureCanvas: c = null, getColorSpace: l = null, issues: u = null }) {
		super(), this.renderer = e, this._issues = u, this._getPictureCanvas = c, this._getColorSpace = l, this.mainCanvas = t, this.upscalerCanvas = this._createUpscalerCanvas(t), this.pipeline = r, this._stages = n, this._getExposure = i, this._getSaturation = a, this._getWhiteBalance = o, this._getDisplayGain = s, this.denoiser = null, this.upscaler = null, this.upscalerBackend = "esrgan", this._neuralUpscaler = null, this.neuralRendering = !1, this.neuralRenderingSettings = {}, this._retouch = null, this._superResModule = null, this._neuralPostBusy = !1, this._postIsStillComplete = null, this._postRun = null, this._postRedo = null, this._postCancelled = !1, this._finalQuality = Fi.oidnQuality, this.finalDenoise = Fi.enableOIDN, this.continuousDenoise = Fi.continuousDenoise, this.continuousDenoiseInterval = Fi.continuousDenoiseInterval, this._lastCadenceAt = -Infinity, this._lastCadenceSamples = 0, this._failedRefreshes = 0, this._cadenceSuspended = !1, this._movingDenoiseMs = [], this._movingHopeless = !1, this._holdWhileMoving = null, this._onReset = null, this._onPostProcessRefresh = null, this._onDisplayRefresh = null, this.temporalHistory = Fi.oidnTemporalHistory, this._history = null, this._historyDirty = !0, this._knownResetCount = 0, this._seenTracedFrames = 0, this._viewProj = new P(), this._historyCamera = {
			world: null,
			projInv: null,
			viewProj: null,
			orthographic: !1
		}, this._movedPlacements = /* @__PURE__ */ new Map(), this._movedUpload = {
			count: 0,
			leaves: /* @__PURE__ */ new Uint32Array(),
			toPrev: /* @__PURE__ */ new Float32Array()
		}, this._matA = new P(), this._matB = new P(), this._lastRenderWidth = 0, this._lastRenderHeight = 0, this._pendingStartUpscaler = null, this._pendingCloseDenoise = null, this._denoiserStartHandler = null, this._denoiserEndHandler = null, this._denoiserTileHandler = null, this._denoiserErrorHandler = null, this._denoiserNonFiniteHandler = null, this._denoiserLoadHandler = null, this._upscalerResChangedHandler = null, this._upscalerStartHandler = null, this._upscalerProgressHandler = null, this._upscalerEndHandler = null;
	}
	_createUpscalerCanvas(e) {
		let t = e.parentNode;
		if (!t) return null;
		let n = document.createElement("canvas");
		return n.width = e.width, n.height = e.height, n.style.position = "absolute", n.style.inset = "0", n.style.width = "100%", n.style.height = "100%", n.style.display = "none", t.insertBefore(n, e), n;
	}
	gpuBytes() {
		return (this.denoiser?.gpuBytes?.() ?? 0) + (this._history?.gpuBytes?.() ?? 0);
	}
	_recordNoOverlayCanvas(e) {
		this._issues?.record(kt.DENOISER_UNAVAILABLE, `the ${e} pass needs the render canvas to be in a document, and it is not — skipped`, { pass: e });
	}
	setRenderSize(e, t) {
		this._lastRenderWidth = e, this._lastRenderHeight = t, this._cadenceDowngraded = !1, this._holdWhileMoving = null, this._movingDenoiseMs.length = 0, this._movingHopeless = !1, this._historyDirty = !0, this.denoiser?.abort(), this._unpublishOutput(), this.denoiser?.setSize(e, t), this.upscalerCanvas && (this.upscalerCanvas.width !== e || this.upscalerCanvas.height !== t) && (this.upscalerCanvas.width = e, this.upscalerCanvas.height = t), this.upscaler?.setBaseSize(e, t), this._syncGBufferStages();
	}
	setFrameSize(e, t) {
		this._historyDirty = !0, this.denoiser?.setFrameSize(e, t);
	}
	restoreBaseResolution() {
		return !this.upscalerCanvas || !this._lastRenderWidth || !this._lastRenderHeight || this.upscalerCanvas.width === this._lastRenderWidth && this.upscalerCanvas.height === this._lastRenderHeight ? !1 : (this.upscalerCanvas.width = this._lastRenderWidth, this.upscalerCanvas.height = this._lastRenderHeight, !0);
	}
	setupDenoiser() {
		let e = this._stages.pathTracer;
		this.denoiser = new Fs(this.renderer, {
			enableOIDN: Fi.enableOIDN,
			oidnQuality: Fi.oidnQuality,
			backendParams: () => ({
				device: this.renderer.backend.device,
				adapterInfo: null
			}),
			getGPUTextures: ({ continuous: t = !1 } = {}) => {
				if (!e?.storageTextures?.readTarget) return null;
				let n = t ? this._historyTextures() : null;
				if (n) return n;
				let r = e.storageTextures.getReadTextures(), { backend: i } = this.renderer, a = e.activeIntegrator ? null : e.getPixelVariance?.();
				return {
					color: i.get(r.color).texture,
					normal: i.get(r.normalDepth).texture,
					albedo: i.get(r.albedo).texture,
					variance: a && {
						...a,
						buffer: i.get(a.m2).buffer
					}
				};
			}
		}), this._syncOIDNInUse(), this._denoiserStartHandler = (e) => this.dispatchEvent({
			type: N.DENOISING_START,
			continuous: !!e.continuous
		}), this._denoiserEndHandler = (e) => {
			let t = !e.continuous || this.continuousDenoise && !this._cadenceSuspended, n = !!(this.denoiser?.hasOutput && t);
			n && this._publishOutput(), this.dispatchEvent({
				type: N.DENOISING_END,
				continuous: !!e.continuous,
				delivered: n && !!e.delivered,
				ms: e.ms ?? 0
			});
		}, this._denoiserTileHandler = (e) => {
			if (e.continuous) return;
			this._publishOutput();
			let t = this.pipeline?.context;
			this._stages.compositor && t && this._stages.compositor.render(t);
		}, this._denoiserErrorHandler = (e) => e.url && this._issues?.record(kt.ASSET_UNREACHABLE, `denoiser weights "${e.url}" could not be loaded — the render is not denoised`, {
			url: e.url,
			asset: "oidn-weights",
			cause: String(e.error?.message ?? e.error)
		}), this._denoiserNonFiniteHandler = ({ color: e, albedo: t, normal: n }) => this._issues?.warn(kt.DENOISER_NON_FINITE_INPUT, `NaN or infinite pixels reached the denoiser (colour ${e}, albedo ${t}, normal ${n}) and were treated as zero`, {
			color: e,
			albedo: t,
			normal: n
		}), this.denoiser.addEventListener("start", this._denoiserStartHandler), this.denoiser.addEventListener("end", this._denoiserEndHandler), this.denoiser.addEventListener("tileProgress", this._denoiserTileHandler), this.denoiser.addEventListener("error", this._denoiserErrorHandler), this.denoiser.addEventListener("nonFinite", this._denoiserNonFiniteHandler), this._denoiserLoadHandler = (e) => this.dispatchEvent({
			type: N.DENOISER_LOADING,
			loading: e.type === "loading"
		});
		for (let e of [
			"loading",
			"loaded",
			"error"
		]) this.denoiser.addEventListener(e, this._denoiserLoadHandler);
		this.denoiser.state?.isLoading && this.dispatchEvent({
			type: N.DENOISER_LOADING,
			loading: !0
		});
	}
	setupUpscaler() {
		if (!this.upscalerCanvas) return;
		let e = this._stages.pathTracer;
		this.upscaler = new ac(this.upscalerCanvas, this.renderer, {
			scaleFactor: Fi.upscalerScale || 2,
			quality: Fi.upscalerQuality || "fast",
			getSourceCanvas: () => this._getPictureCanvas?.() ?? this.renderer.domElement,
			refreshInput: () => {
				let e = this.pipeline?.context;
				this._stages.compositor && e && this._stages.compositor.render(e);
			},
			getGPUTextures: () => {
				if (!e?.storageTextures?.readTarget) return null;
				let t = e.storageTextures.getReadTextures();
				return { color: this.renderer.backend.get(t.color).texture };
			},
			getExposure: () => this._getEffectiveExposure(),
			getToneMapping: () => this._getToneMapping(),
			getColorSpace: () => this._colorSpace(),
			getSaturation: () => this._getSaturation(),
			getWhiteBalance: () => this._getWhiteBalance?.() ?? null,
			getDisplayGain: () => this._getDisplayGain?.() ?? null,
			getTransparentBackground: () => !!this._settings?.get("transparentBackground")
		}), this.upscaler.enabled = Fi.enableUpscaler || !1, this._upscalerResChangedHandler = (e) => this.dispatchEvent({
			type: N.RESOLUTION_CHANGED,
			width: e.width,
			height: e.height
		}), this._upscalerStartHandler = () => this.dispatchEvent({ type: N.UPSCALING_START }), this._upscalerProgressHandler = (e) => this.dispatchEvent({
			type: N.UPSCALING_PROGRESS,
			progress: e.progress,
			secondsLeft: e.secondsLeft
		}), this._upscalerEndHandler = () => this.dispatchEvent({ type: N.UPSCALING_END }), this.upscaler.addEventListener("resolution_changed", this._upscalerResChangedHandler), this.upscaler.addEventListener("start", this._upscalerStartHandler), this.upscaler.addEventListener("progress", this._upscalerProgressHandler), this.upscaler.addEventListener("end", this._upscalerEndHandler);
	}
	get denoiserStrategy() {
		return this.continuousDenoise ? "oidn" : this._stages.nrd?.enabled ? "nrd" : "none";
	}
	setDenoiserStrategy(e, t) {
		let n = this._stages;
		Ei.includes(e) || (this._issues?.record(kt.DENOISER_UNAVAILABLE, `'${e}' is not a live denoiser (${Ei.join(", ")}) — none is used`, { strategy: e }), e = "none"), e === "nrd" && this._isPanorama() && (this._issues?.record(kt.DENOISER_UNAVAILABLE, "NRD cannot run in a panorama — oidn is used", { strategy: e }), e = "oidn"), this._clearDenoiserTextures(), n.nrd && (n.nrd.enabled = e === "nrd"), n.nrd?.enabled && (n.nrd.resetHistory?.(), this._applyNRDPreset(t || "medium")), this.setContinuousDenoise(e === "oidn");
	}
	setAutoExposureEnabled(e, t) {
		this._stages.autoExposure?.setEnabled(e, t);
	}
	get requiresMotionVectors() {
		return !!this._stages.nrd?.enabled;
	}
	_syncGBufferStages() {
		let e = this._stages, t = e.normalDepth, n = e.motionVector, r = this.requiresMotionVectors, i = r || this.historyWanted;
		this.historyWanted || this._releaseHistory(), t && (i && !t.enabled && t.reset(), t.enabled = i, t.setInstanceLeafOutput?.(this.historyWanted)), n && (r && !n.enabled && (n.matricesInitialized = !1), n.enabled = r), e.pathTracer?.setEmissionOutput?.(!!e.nrd?.enabled), e.pathTracer?.setAuxGBufferEnabled?.(i || !!this.denoiser?.enabled), e.pathTracer?.setCleanAuxNormal?.(!!this.denoiser?.enabled && !!this.denoiser?.expectsCleanAux(this._finalQuality));
		for (let r of [
			e.nrd,
			t,
			n
		]) r && !r.enabled && r.releaseGPUMemory?.();
	}
	_cleanupCompletionListener() {
		this.denoiser && (this._pendingStartUpscaler && this.denoiser.removeEventListener("end", this._pendingStartUpscaler), this._pendingCloseDenoise && this.denoiser.removeEventListener("end", this._pendingCloseDenoise)), this._pendingStartUpscaler = null, this._pendingCloseDenoise = null;
	}
	get holdsWhileMoving() {
		if (!this._stages.pathTracer?.viewIsChanging || !this.continuousDenoise || this._cadenceSuspended || !this.denoiser?.enabled || this._movingHopeless) return !1;
		let e = this.movingCostMs, t = this._movingDenoiseMs.length;
		e > dc * pc && (this._movingHopeless = !0, this._syncGBufferStages());
		let n = !this._movingHopeless && (t < 2 || e <= dc);
		return this._holdWhileMoving = (this._holdWhileMoving === null || this._holdWhileMoving) && n, this._holdWhileMoving;
	}
	skipsTrace() {
		return this.holdsWhileMoving && !!this.denoiser?.state.isDenoising;
	}
	get movingCostMs() {
		return this._movingDenoiseMs.length ? Math.min(...this._movingDenoiseMs) : 0;
	}
	_publishOutput() {
		let e = this.pipeline?.context, t = this.denoiser?.outputTexture;
		e && t && e.setTexture("oidn:output", t);
	}
	_unpublishOutput() {
		this.pipeline?.context?.removeTexture("oidn:output"), this.denoiser?.invalidateOutput();
	}
	_checkHeldFrameHealthy() {
		!this.denoiser?.hasOutput || this._failedRefreshes < mc || this._unpublishOutput();
	}
	tickContinuousDenoise(e) {
		let t = this.denoiser;
		if (!this.continuousDenoise || this._cadenceSuspended || !t || this._stages.pathTracer?.kernelsReady === !1) return !1;
		this._checkHeldFrameHealthy();
		let n = !!this._stages.pathTracer?.viewIsChanging;
		if (!n) this._holdWhileMoving = null, this._movingDenoiseMs.length = 0;
		else if (!this.holdsWhileMoving) return !1;
		if (t.state.isDenoising || t.state.isLoading || !n && e <= this._lastCadenceSamples) return !1;
		let r = performance.now(), i = n ? uc : this._lastCadenceSamples === 0 ? lc : cc, a = Math.max(this.continuousDenoiseInterval, t.lastDenoiseMs * i);
		if (r - this._lastCadenceAt < a) return !1;
		this._lastCadenceAt = r, this._lastCadenceSamples = e, t.lastDenoiseMs > sc && (this._cadenceDowngraded = !0);
		let o = this._cadenceDowngraded ? this.previewQuality() : this._finalQuality;
		return t.quality !== o && t.updateQuality(o), t.start({ continuous: !0 }).then((e) => {
			this._failedRefreshes = e ? 0 : this._failedRefreshes + 1, e && n && (this._movingDenoiseMs.push(t.lastDenoiseMs), this._movingDenoiseMs.length > fc && this._movingDenoiseMs.shift());
		}), !0;
	}
	previewQuality() {
		return this.denoiser?.expectsCleanAux(this._finalQuality) ? "fast-clean" : "fast";
	}
	setCadenceSuspended(e) {
		this._cadenceSuspended = !!e, this._historyDirty = !0, this._cadenceSuspended && (this.denoiser?.abort(), this._unpublishOutput()), this._syncGBufferStages();
	}
	setContinuousDenoise(e) {
		!e && !this.finalDenoise && this.denoiser?.abort(), this.continuousDenoise = !!e, this._syncOIDNInUse(), this._lastCadenceAt = -Infinity, this._resetCadence(), this._syncGBufferStages();
	}
	_useFinalQuality() {
		let e = this.denoiser;
		e && e.quality !== this._finalQuality && e.updateQuality(this._finalQuality);
	}
	_resetCadence() {
		this._lastCadenceSamples = 0;
	}
	setTemporalHistory(e) {
		this.temporalHistory = !!e, this._syncGBufferStages();
	}
	get historyWanted() {
		return this.temporalHistory && this.continuousDenoise && !!this.denoiser?.enabled && !this._movingHopeless && !this._cadenceSuspended && !this._isPanorama();
	}
	get historyActive() {
		return this.historyWanted && !!this._stages.normalDepth?.enabled && !(this._stages.pathTracer?.visMode?.value > 0);
	}
	_isPanorama() {
		return Ye(this._stages.pathTracer?.uniforms?.get("cameraProjection")?.value);
	}
	beforeReset({ keepHistory: e = !1 } = {}) {
		let t = this._stages.pathTracer;
		if (!t || !this.historyActive) return;
		let n = t.resetCount !== this._knownResetCount;
		if (!e || n && t.frameCount < 2) {
			this._historyDirty = !0;
			return;
		}
		if (t.frameCount < 2) return;
		let r = this._historyInputs();
		r && (this._ensureHistory().merge(r, t.frameCount, this._historyCameraNow(), {
			commit: !0,
			keepHistory: !this._historyDirty && !n,
			historyScale: gc(t.frameCount)
		}), this._historyDirty = !1);
	}
	afterReset() {
		this._knownResetCount = this._stages.pathTracer?.resetCount ?? 0;
	}
	afterTrace() {
		let e = this._stages.pathTracer;
		if (!e || e.tracedFrames === this._seenTracedFrames) return;
		if (this._seenTracedFrames = e.tracedFrames, e.resetCount !== this._knownResetCount && (this._historyDirty = !0, this._knownResetCount = e.resetCount), !this.historyActive || e.frame.value !== 0) {
			this._movedPlacements.clear();
			return;
		}
		let t = this._historyInputs();
		if (!t) {
			this._movedPlacements.clear(), this._historyDirty = !0;
			return;
		}
		let n = this._ensureHistory();
		this._historyDirty && n.invalidate(), n.accumulate(t, this._historyCameraNow(), this._takeMovedPlacements()), this._historyDirty = !1;
	}
	notePlacementMoving(e, t) {
		e < 0 || !this.historyActive || this._movedPlacements.has(e) || this._movedPlacements.set(e, {
			matrixOf: t,
			prev: t().slice()
		});
	}
	_takeMovedPlacements() {
		let e = this._movedPlacements, t = this._movedUpload;
		if (t.count = e.size, !e.size) return t;
		t.leaves.length < e.size && (t.leaves = new Uint32Array(e.size * 2), t.toPrev = new Float32Array(e.size * 32));
		let n = [...e.keys()].sort((e, t) => e - t);
		for (let r = 0; r < n.length; r++) {
			let { matrixOf: i, prev: a } = e.get(n[r]);
			this._matB.fromArray(i()).invert(), this._matA.fromArray(a).multiply(this._matB).toArray(t.toPrev, r * 16), t.leaves[r] = n[r];
		}
		return e.clear(), t;
	}
	_historyTextures() {
		let e = this._stages.pathTracer, t = this._history;
		if (!t?.valid || this._historyDirty || !this.historyActive || e.isComplete || e.resetCount !== this._knownResetCount || t.width !== e.width || t.height !== e.height) return null;
		if (e.frameCount <= 1) return t.textures;
		if (e.frameCount >= hc) return null;
		let n = this._historyInputs();
		return n ? t.merge(n, e.frameCount, this._historyCameraNow(), { historyScale: gc(e.frameCount) }) : null;
	}
	_historyInputs() {
		let e = this._stages.pathTracer, t = this.pipeline?.context, n = this.renderer?.backend;
		if (!e?.storageTextures?.readTarget || !t || !n) return null;
		let r = e.storageTextures.getReadTextures(), i = (e) => e ? n.get(e)?.texture : null, a = {
			color: i(r.color),
			albedo: i(r.albedo),
			normal: i(r.normalDepth),
			geo: i(t.getTexture("pathtracer:normalDepth")),
			geoPrev: i(t.getTexture("pathtracer:prevNormalDepth")),
			shading: i(t.getTexture("pathtracer:shadingNormal")),
			leaf: i(t.getTexture("pathtracer:instanceLeaf")),
			width: e.width,
			height: e.height
		};
		return a.color && a.albedo && a.normal && a.geo && a.geoPrev && a.shading && a.leaf ? a : null;
	}
	_historyCameraNow() {
		let e = this._stages.pathTracer;
		this._viewProj.multiplyMatrices(e.cameraProjectionMatrix.value, e.cameraViewMatrix.value);
		let t = this._historyCamera;
		return t.world = e.cameraWorldMatrix.value.elements, t.projInv = e.cameraProjectionMatrixInverse.value.elements, t.viewProj = this._viewProj.elements, t.orthographic = e.uniforms?.get("cameraProjection")?.value === Qe.orthographic, t;
	}
	_ensureHistory() {
		return this._history ??= new Zs(this.renderer.backend.device), this._history.reserve(this._lastRenderWidth, this._lastRenderHeight), this._history.settings.cleanAux = !!this.denoiser?.expectsCleanAux(this._finalQuality), this._history;
	}
	_releaseHistory() {
		this._history?.dispose(), this._history = null, this._historyDirty = !0, this._movedPlacements.clear();
	}
	setUpscalerBackend(e) {
		let t = e === "neural" ? "neural" : "esrgan";
		t !== this.upscalerBackend && (this.upscalerBackend = t, this._restoreRenderDisplay(), t !== "neural" && this._releaseNeuralUpscaler());
	}
	_restoreRenderDisplay() {
		let e = this.upscalerCanvas && this.upscalerCanvas.style.display !== "none";
		return this.upscalerCanvas && (this.upscalerCanvas.style.display = "none"), this.mainCanvas && (this.mainCanvas.style.opacity = "1"), e && this._lastRenderWidth && this._lastRenderHeight && this.dispatchEvent({
			type: N.RESOLUTION_CHANGED,
			width: this._lastRenderWidth,
			height: this._lastRenderHeight
		}), !!e;
	}
	_releaseNeuralUpscaler() {
		this._neuralUpscaler?.dispose(), this._neuralUpscaler = null, this._superResModule?.releaseDenoisedReader();
	}
	setNeuralRendering(e, t = null) {
		let n = this.neuralRendering !== !!e;
		this.neuralRendering = !!e, t && (this.neuralRenderingSettings = {
			...this.neuralRenderingSettings,
			...t
		}), this.neuralRendering || (this._releaseNeuralRetouch(), this._restoreRenderDisplay()), n && this._redoPostPasses();
	}
	_releaseNeuralRetouch() {
		this._retouch?.dispose(), this._retouch = null;
	}
	async _runNeuralPost(e) {
		let t = this.upscaler?.enabled && this.upscalerBackend === "neural", n = this.neuralRendering, r = this.upscaler?.enabled && !t;
		if ((t || n) && !this._neuralPostBusy) {
			if (!this.upscalerCanvas) this._recordNoOverlayCanvas("neural");
			else if (!this.pipeline?.context?.getTexture("oidn:output")) oc.warn("neural pass skipped: no denoised picture — it needs OIDN");
			else {
				this._neuralPostBusy = !0, this.dispatchEvent({ type: N.UPSCALING_START });
				try {
					let i = await Promise.resolve().then(() => cl);
					this._superResModule = i;
					let a = n ? await Promise.resolve().then(() => wl) : null, o = this.denoiser?._outTexSize, s = (o?.width ?? 0) * (o?.height ?? 0), c = n && s <= a.RETOUCH_MAX_PIXELS;
					if (n && !c && (oc.warn(`Neural rendering skipped: the render is ${(s / 1e6).toFixed(1)} MP, above the ${(a.RETOUCH_MAX_PIXELS / 1e6).toFixed(1)} MP the pass survives.` + (t ? " The upscale still ran." : "")), this._releaseNeuralRetouch()), !t && !c) {
						r && !this._postCancelled && await this.upscaler.start();
						return;
					}
					let l = {
						exposure: this._getEffectiveExposure(),
						toneMapping: this._getToneMapping(),
						saturation: this._getSaturation?.() ?? 1,
						whiteBalance: this._getWhiteBalance?.() ?? null,
						gain: this._getDisplayGain?.() ?? null
					}, u = await i.readDenoisedHalf(this.denoiser);
					t && (this._neuralUpscaler && (this._neuralUpscaler.inputWidth !== u.width || this._neuralUpscaler.inputHeight !== u.height) && this._releaseNeuralUpscaler(), this._neuralUpscaler ||= await i.NeuralSuperRes.create({
						width: u.width,
						height: u.height
					}));
					let d = u;
					if (c) {
						let e = await a.enhanceFrame({
							source: d,
							settings: this.neuralRenderingSettings,
							instance: this._retouch,
							exposure: l.exposure,
							tone: t ? null : l
						});
						this._retouch = e.instance, d = e;
					}
					if (t && (d = await this._neuralUpscaler.upscaleToRGBA8(d, l)), !e()) {
						this.dropDisplay();
						return;
					}
					if (this._postRedo || this._postCancelled) return;
					if (r) {
						await this.upscaler.start(new ImageData(d.rgba8, d.width, d.height, { colorSpace: this._colorSpace() }));
						return;
					}
					if (i.presentRGBA8(this.upscalerCanvas, d.rgba8, d.width, d.height, this._colorSpace()), !e()) {
						this.dropDisplay();
						return;
					}
					this.mainCanvas && (this.mainCanvas.style.opacity = "0"), this.dispatchEvent({
						type: N.RESOLUTION_CHANGED,
						width: d.width,
						height: d.height
					});
				} catch (e) {
					oc.warn("neural pass failed", e);
				} finally {
					this._neuralPostBusy = !1, this.dispatchEvent({ type: N.UPSCALING_END });
				}
			}
		}
	}
	async denoiseOnce() {
		let e = this.denoiser;
		if (!e?.enabled) return !1;
		for (this._cleanupCompletionListener(), this._resetCadence(), this._useFinalQuality(); e.state.isLoading || e.state.isDenoising;) await (e.state.isLoading ? e.whenLoaded() : new Promise((t) => {
			let n = () => {
				e.removeEventListener("end", n), t();
			};
			e.addEventListener("end", n);
		}));
		let t = await e.start();
		return t && this._onDisplayRefresh?.(), t && e.hasOutput;
	}
	_runPostPasses(e) {
		this._postIsStillComplete = e, this._postCancelled = !1, this._postRun = this.neuralRendering || this.upscaler?.enabled && this.upscalerBackend === "neural" ? this._runNeuralPost(e) : this.upscaler?.enabled ? this.upscaler.start() : null;
	}
	_redoPostPasses() {
		let e = this._postIsStillComplete;
		e?.() && !this._postRedo && (this.upscaler?.abort(), this._postCancelled = !1, this._postRedo = Promise.resolve(this._postRun).catch(() => {}).then(() => {
			this._postRedo = null, !this._postCancelled && this._postIsStillComplete === e && e() && (this._restoreRenderDisplay(), this._runPostPasses(e));
		}));
	}
	cancelPostPasses() {
		this._postCancelled = !0, this.upscaler?.abort(), this._restoreRenderDisplay(), this.dispatchEvent({ type: N.UPSCALING_END });
	}
	onRenderComplete({ isStillComplete: e }) {
		this._cleanupCompletionListener(), this._postIsStillComplete = null;
		let t = this.continuousDenoise && !this._cadenceSuspended, n = this.finalDenoise ? "final" : t ? "refresh" : null, r = () => {
			this.denoiser?.removeEventListener("end", r), this._pendingStartUpscaler = null, e() && (n && this._onDisplayRefresh?.(), this._runPostPasses(e));
		};
		if (!n) {
			r();
			return;
		}
		let i = () => {
			e() && (this._pendingStartUpscaler = r, this.denoiser.addEventListener("end", r), n === "final" ? (this._useFinalQuality(), this.denoiser.start()) : this.denoiser.start({ continuous: !0 }));
		};
		if (this._resetCadence(), this.denoiser.state.isDenoising) {
			let e = () => {
				this.denoiser?.removeEventListener("end", e), this._pendingCloseDenoise === e && (this._pendingCloseDenoise = null), i();
			};
			this._pendingCloseDenoise = e, this.denoiser.addEventListener("end", e);
		} else i();
	}
	abort(e, { keepDisplay: t = !1 } = {}) {
		this._cleanupCompletionListener(), this._postIsStillComplete = null, this._restoreRenderDisplay(), e && e !== this.mainCanvas && (e.style.opacity = "1"), this.upscaler && this.upscaler.abort();
		let n = !!this._stages.pathTracer?.viewIsChanging, r = t && this.continuousDenoise && !this._cadenceSuspended && !!this.denoiser?.hasOutput && (!n || this.holdsWhileMoving);
		this.denoiser && !r && (this.denoiser.enabled && this.denoiser.abort(), this._unpublishOutput()), this._resetCadence();
	}
	dropDisplay() {
		this._unpublishOutput(), this._restoreRenderDisplay(), this._historyDirty = !0;
	}
	dispose() {
		if (this._cleanupCompletionListener(), this._postIsStillComplete = null, this._releaseNeuralUpscaler(), this._releaseNeuralRetouch(), this._unpublishOutput(), this._releaseHistory(), this.denoiser) {
			if (this._denoiserStartHandler && this.denoiser.removeEventListener("start", this._denoiserStartHandler), this._denoiserEndHandler && this.denoiser.removeEventListener("end", this._denoiserEndHandler), this._denoiserTileHandler && this.denoiser.removeEventListener("tileProgress", this._denoiserTileHandler), this._denoiserErrorHandler && this.denoiser.removeEventListener("error", this._denoiserErrorHandler), this._denoiserNonFiniteHandler && this.denoiser.removeEventListener("nonFinite", this._denoiserNonFiniteHandler), this._denoiserLoadHandler) {
				for (let e of [
					"loading",
					"loaded",
					"error"
				]) this.denoiser.removeEventListener(e, this._denoiserLoadHandler);
				this.denoiser.state?.isLoading && this.dispatchEvent({
					type: N.DENOISER_LOADING,
					loading: !1
				});
			}
			this.denoiser.dispose(), this.denoiser = null;
		}
		this.upscaler && (this._upscalerResChangedHandler && this.upscaler.removeEventListener("resolution_changed", this._upscalerResChangedHandler), this._upscalerStartHandler && this.upscaler.removeEventListener("start", this._upscalerStartHandler), this._upscalerProgressHandler && this.upscaler.removeEventListener("progress", this._upscalerProgressHandler), this._upscalerEndHandler && this.upscaler.removeEventListener("end", this._upscalerEndHandler), this.upscaler.dispose(), this.upscaler = null, this.upscalerBackend = "esrgan", this._neuralUpscaler = null), this._denoiserStartHandler = null, this._denoiserEndHandler = null, this._denoiserTileHandler = null, this._denoiserErrorHandler = null, this._denoiserNonFiniteHandler = null, this._denoiserLoadHandler = null, this._upscalerResChangedHandler = null, this._upscalerStartHandler = null, this._upscalerProgressHandler = null, this._upscalerEndHandler = null, this._onReset = null, this._onPostProcessRefresh = null, this._onDisplayRefresh = null, this._getExposure = null, this._getSaturation = null, this._getWhiteBalance = null, this._getDisplayGain = null, this._getPictureCanvas = null, this._getColorSpace = null, this._issues = null, this.upscalerCanvas?.parentNode && (this.upscalerCanvas.parentNode.removeChild(this.upscalerCanvas), this.upscalerCanvas = null);
	}
	setOverlayManager(e) {
		this._overlayManager = e;
	}
	setResetCallback(e) {
		this._onReset = e;
	}
	setPostProcessRefreshCallback(e) {
		this._onPostProcessRefresh = e;
	}
	setDisplayRefreshCallback(e) {
		this._onDisplayRefresh = e;
	}
	setSettings(e) {
		this._settings = e;
	}
	setAutoExposureParams(e) {
		this._stages.autoExposure?.updateParameters(e);
	}
	applyOIDNEnabled(e) {
		this.finalDenoise = !!e, this._syncOIDNInUse();
	}
	get oidnQuality() {
		return this._finalQuality;
	}
	setOIDNEnabled(e) {
		this.applyOIDNEnabled(e), this._syncGBufferStages(), this._onPostProcessRefresh?.();
	}
	_syncOIDNInUse() {
		this.denoiser && (this.denoiser.enabled = this.finalDenoise || this.continuousDenoise);
	}
	applyOIDNQuality(e) {
		this._finalQuality = e, this._cadenceDowngraded = !1, this.denoiser?.updateQuality(e);
	}
	setOIDNQuality(e) {
		this.applyOIDNQuality(e), this._syncGBufferStages(), this._onPostProcessRefresh?.();
	}
	setTileHelperEnabled(e) {
		this._setTileHelper(e);
	}
	setUpscalerEnabled(e) {
		let t = !!this.upscaler && this.upscaler.enabled !== !!e;
		this.upscaler ? this.upscaler.enabled = e : e && this._recordNoOverlayCanvas("upscaler"), e || this._restoreRenderDisplay(), t && this._redoPostPasses();
	}
	setUpscalerScaleFactor(e) {
		this.upscaler?.setScaleFactor(e);
	}
	setUpscalerQuality(e) {
		this.upscaler?.setQuality(e);
	}
	setAutoExposure(e) {
		this.setAutoExposureEnabled(e, this._getExposure());
	}
	setStrategy(e, t) {
		this.setDenoiserStrategy(e, t), this._onReset?.();
	}
	setNRDParams(e) {
		this._stages.nrd?.updateParameters(e);
	}
	applyNRDPreset(e) {
		this._applyNRDPreset(e);
	}
	setNRDDebugMode(e) {
		this._stages.nrd?.updateParameters({ debugMode: e });
	}
	_setTileHelper(e) {
		let t = this._overlayManager?.getHelper("tiles");
		t && (t.enabled = e, e || t.hide());
	}
	_getEffectiveExposure() {
		return this._stages.autoExposure?.enabled ? this.renderer.toneMappingExposure : this._getExposure();
	}
	_getToneMapping() {
		return this.renderer.toneMapping;
	}
	_colorSpace() {
		return this._getColorSpace?.() ?? "srgb";
	}
	_clearDenoiserTextures() {
		let e = this.pipeline?.context;
		e && (e.removeTexture("nrd:output"), e.removeTexture("oidn:output"));
	}
	_applyNRDPreset(e) {
		let t = ji[e];
		if (!t) return;
		let n = {};
		for (let e of Ai) n[e] = ki[e];
		this._stages.nrd?.updateParameters({
			...n,
			...t
		});
	}
}, vc = class {
	constructor() {
		this.layer = "hud", this.visible = !1, this._tileBounds = null, this._imageWidth = 1, this._imageHeight = 1, this.enabled = !0, this._borderColor = "rgba(255, 0, 0, 0.6)", this._borderWidthRatio = 1 / 540, this._borderWidthMin = 1.5, this._borderWidthMax = 4;
	}
	setActiveTile(e) {
		this._tileBounds = e;
	}
	setRenderSize(e, t) {
		this._imageWidth = e, this._imageHeight = t;
	}
	render(e, t, n) {
		if (!this._tileBounds) return;
		let r = this._tileBounds, i = t / this._imageWidth, a = n / this._imageHeight, o = r.x * i, s = r.y * a, c = r.width * i, l = r.height * a, u = Math.min(this._borderWidthMax, Math.max(this._borderWidthMin, Math.min(t, n) * this._borderWidthRatio));
		e.strokeStyle = this._borderColor, e.lineWidth = u, e.strokeRect(o, s, c, l);
	}
	show() {
		this.enabled && (this.visible = !0);
	}
	hide() {
		this.visible = !1, this._tileBounds = null;
	}
	dispose() {
		this.visible = !1;
	}
}, yc = class {
	constructor(e, t) {
		this.layer = "scene", this._enabled = !0, this._scene = e, this._camera = t, this._build([]);
	}
	_build(e) {
		this._orthographic = this._camera.isOrthographicCamera === !0, this._outlineNode = Si(this._scene, this._camera, {
			selectedObjects: e,
			edgeThickness: Y(1),
			edgeGlow: Y(0)
		});
		let t = Y(3), n = Y(new lr(16777215)), r = Y(new lr(1640965)), { visibleEdge: i, hiddenEdge: a } = this._outlineNode, o = i.mul(n).add(a.mul(r)).mul(t), s = o.r.max(o.g).max(o.b).clamp(0, 1);
		this._material = new Zn(), this._material.colorNode = Z(o, s), this._material.transparent = !0, this._material.blending = dr, this._material.blendEquation = ar, this._material.blendSrc = Or, this._material.blendDst = Or, this._material.blendEquationAlpha = ar, this._material.blendSrcAlpha = Or, this._material.blendDstAlpha = Or, this._material.toneMapped = !1, this._material.depthTest = !1, this._material.depthWrite = !1, this._quad = new Qn(this._material);
	}
	setSelectedObjects(e) {
		this._outlineNode.selectedObjects = e;
	}
	get visible() {
		return this._enabled && this._outlineNode.selectedObjects.length > 0;
	}
	render(e) {
		if (!this.visible) return;
		if (this._camera.isOrthographicCamera !== this._orthographic) {
			let e = [...this._outlineNode.selectedObjects];
			this._outlineNode.dispose(), this._material.dispose(), this._build(e);
		}
		let t = e.autoClear;
		e.autoClear = !1, e.setRenderTarget(null), this._quad.render(e), e.autoClear = t;
	}
	show() {
		this._enabled = !0;
	}
	hide() {
		this._enabled = !1;
	}
	dispose() {
		this._enabled = !1, this._outlineNode?.dispose(), this._material?.dispose(), this._quad = null;
	}
}, bc = 2;
function xc(e = !1) {
	let t = document.createElement("canvas");
	return t.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;" + (e ? "display:none;" : ""), t;
}
function Sc(e, t = Infinity) {
	let n = e?.getBoundingClientRect();
	if (!n || n.width === 0 || n.height === 0) return null;
	let r = Math.min(window.devicePixelRatio || 1, bc), i = Math.round(n.width * r), a = Math.round(n.height * r), o = t / Math.max(i, a);
	return o < 1 && (i = Math.max(1, Math.round(i * o)), a = Math.max(1, Math.round(a * o))), {
		width: i,
		height: a
	};
}
var Cc = 4096, wc = class {
	constructor() {
		this.canvas = xc(!0), this._visible = !1, this._mirrored = !1, this.renderer = null, this._sizeSource = null;
	}
	async init({ device: e, sizeSource: t }) {
		this._sizeSource = t;
		let n = await ne(e, {
			canvas: this.canvas,
			alpha: !0,
			antialias: (window.devicePixelRatio || 1) < bc
		});
		return n.outputColorSpace = Ir, n.setClearColor(0, 0), n.autoClear = !1, this.renderer = n, this.syncSize(), this;
	}
	get isVisible() {
		return this._visible;
	}
	syncSize() {
		if (!this.renderer) return;
		let e = Sc(this._sizeSource, Cc);
		!e || e.width === this.canvas.width && e.height === this.canvas.height || this.renderer.setSize(e.width, e.height, !1);
	}
	begin() {
		this.renderer && (re(this.renderer), this.renderer.setRenderTarget(null), this.renderer.clear());
	}
	setMirrored(e) {
		this._mirrored !== e && (this._mirrored = e, this.canvas.style.transform = e ? "scaleX(-1)" : "");
	}
	setVisible(e) {
		this._visible !== e && (this._visible = e, this.canvas.style.display = e ? "" : "none");
	}
	dispose() {
		he(this.renderer), this.renderer = null, this.canvas.parentElement?.removeChild(this.canvas);
	}
}, Tc = rt("overlay"), Ec = (e, t) => e.visible && e.layer === t && e.render, Dc = class {
	constructor(e) {
		this.camera = e, this._helpers = /* @__PURE__ */ new Map(), this._hudCanvas = xc(), this._hudCtx = this._hudCanvas.getContext("2d"), this._helperScene = null, this._viewOverlay = null;
	}
	async initViewRenderer({ device: e, sizeSource: t }) {
		if (e && t) try {
			this._viewOverlay = await new wc().init({
				device: e,
				sizeSource: t
			});
		} catch (e) {
			Tc.error("overlay surface unavailable — light gizmos, transform gizmo and outlines are disabled", e), this._viewOverlay = null;
		}
	}
	gpuResources() {
		let e = this._viewOverlay;
		return e?.isVisible ? [{ bytes: e.canvas.width * e.canvas.height * 4 }, ...e.renderer?._frameBufferTargets?.values() ?? []] : [];
	}
	setHelperScene(e) {
		this._helperScene = e;
	}
	getHUDCanvas() {
		return this._hudCanvas;
	}
	mount(e) {
		if (!e) return;
		let t = this._viewOverlay?.canvas;
		t && t.parentElement !== e && e.appendChild(t), this._hudCanvas.parentElement !== e && e.appendChild(this._hudCanvas);
	}
	setupDefaultHelpers({ helperScene: e, meshScene: t, pipeline: n, denoisingManager: r, app: i, renderWidth: a, renderHeight: o }) {
		this.setHelperScene(e);
		let s = new vc();
		this.register("tiles", s), s.setRenderSize(a || 1, o || 1), i.addEventListener(N.RESOLUTION_CHANGED, (e) => {
			s.setRenderSize(e.width, e.height);
		}), n.eventBus.on("pipeline:reset", () => s.hide()), this._wireDenoiserTileEvents(s, r);
		let c = new yc(t, this.camera);
		this.register("outline", c);
	}
	_wireDenoiserTileEvents(e, t) {
		let n = [t?.denoiser, t?.upscaler];
		for (let t of n) t && (t.addEventListener("tileProgress", (t) => {
			t.continuous || t.tile && (e.setRenderSize(t.imageWidth, t.imageHeight), e.setActiveTile(t.tile), e.show(), this.refreshHUD());
		}), t.addEventListener("end", () => {
			e.hide(), this.refreshHUD();
		}));
	}
	register(e, t) {
		this._helpers.has(e) && (Tc.warn(`helper "${e}" already registered — replacing.`), this._helpers.get(e).dispose?.()), this._helpers.set(e, t);
	}
	unregister(e) {
		let t = this._helpers.get(e);
		t && (t.dispose?.(), this._helpers.delete(e));
	}
	show(e) {
		this._helpers.get(e)?.show();
	}
	hide(e) {
		this._helpers.get(e)?.hide();
	}
	toggle(e) {
		let t = this._helpers.get(e);
		t && (t.visible ? t.hide() : t.show());
	}
	getHelper(e) {
		return this._helpers.get(e) ?? null;
	}
	isVisible(e) {
		return this._helpers.get(e)?.visible ?? !1;
	}
	showAll() {
		for (let e of this._helpers.values()) e.show();
	}
	hideAll() {
		for (let e of this._helpers.values()) e.hide();
	}
	render() {
		let e = this._viewOverlay;
		if (e) {
			let t = this._hasVisibleSceneOverlay();
			(t || e.isVisible) && (e.syncSize(), e.setMirrored(C(this.camera) < 0), e.begin(), t && this._renderSceneLayer(e.renderer), e.setVisible(t));
		}
		this.refreshHUD();
	}
	_renderSceneLayer(e) {
		this._helperScene?.render(e, this.camera);
		for (let t of this._helpers.values()) Ec(t, "scene") && t.render(e, this.camera);
	}
	_hasVisibleSceneOverlay() {
		if (this._helperScene?.isDrawing) return !0;
		for (let e of this._helpers.values()) if (Ec(e, "scene")) return !0;
		return !1;
	}
	refreshHUD() {
		let e = this._hudCanvas, t = this._hudCtx, n = !1;
		for (let e of this._helpers.values()) if (Ec(e, "hud")) {
			n = !0;
			break;
		}
		if (!n) {
			e.style.display !== "none" && (e.style.display = "none");
			return;
		}
		e.style.display !== "" && (e.style.display = "");
		let r = e.clientWidth, i = e.clientHeight, a = r > 0 && i > 0 ? Sc(e) : null;
		if (a) {
			(e.width !== a.width || e.height !== a.height) && (e.width = a.width, e.height = a.height), t.clearRect(0, 0, a.width, a.height), t.save(), t.scale(a.width / r, a.height / i);
			for (let e of this._helpers.values()) Ec(e, "hud") && e.render(t, r, i);
			t.restore(), e.style.display !== "" && (e.style.display = "");
		}
	}
	dispose() {
		for (let e of this._helpers.values()) e.dispose?.();
		this._helpers.clear(), this._viewOverlay?.dispose(), this._viewOverlay = null, this._hudCanvas.parentElement && this._hudCanvas.parentElement.removeChild(this._hudCanvas);
	}
}, Oc = rt("animation");
function kc(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.children ?? []) n.traverse((e) => {
		t.has(e.name) || t.set(e.name, e), t.has(e.uuid) || t.set(e.uuid, e);
	});
	return (n) => {
		if (n === void 0 || n === "" || n === "." || n === -1 || n === e.name || n === e.uuid) return e;
		let r = e.skeleton?.getBoneByName(n);
		return r === void 0 ? t.get(n) ?? null : r;
	};
}
function Ac(e, t) {
	let n = !1, r = e.tracks.map((e) => {
		let { nodeName: r, propertyName: i } = jr.parseTrackName(e.name), a = i === "intensity" ? t(r)?.userData?.__intensityScale : void 0;
		if (!(a > 0) || a === 1) return e;
		n = !0;
		let o = e.clone();
		o.values = o.values.map((e) => e * a);
		for (let e of ["inTangents", "outTangents"]) {
			let t = o.settings?.[e];
			t && (o.settings[e] = t.map((e, t) => t % 2 ? e * a : e));
		}
		return o;
	});
	return n ? new or(e.name, e.duration, r, e.blendMode) : e;
}
function jc(e, t, n) {
	let r = jr.findNode;
	jr.findNode = (n, i) => n === e ? t(i) : r.call(jr, n, i);
	try {
		return n();
	} finally {
		jr.findNode = r;
	}
}
function Mc(e, t) {
	let n = [...e].filter((t) => {
		for (let n = t.parent; n; n = n.parent) if (e.has(n)) return !1;
		return !0;
	}), r = 0, i = 0;
	t.traverse?.(() => r++);
	for (let e of n) e.traverse?.(() => i++);
	return i + n.length / 2 < r ? n : null;
}
var Nc = class extends mr {
	constructor() {
		super(), this.mixer = null, this.timer = new zr(), this.actions = [], this.isPlaying = !1, this._scene = null, this._mixerRoot = null, this._meshes = null, this._meshTriRanges = null, this._meshPositions = null, this._tempVec = new I(), this._skinnedCache = null, this._clipsCache = null, this._savedTimeScale = 1, this.onFinished = null, this._finished = !1, this._rigid = !1, this._plans = null, this._sentMaterials = /* @__PURE__ */ new Map(), this._posedClip = null, this._allPlan = null, this._activeClip = 0, this._slotOf = null, this._lastWorld = null, this._lastVisible = null, this._lastMeshWorld = null, this._lastMorphWeights = null, this.wakeCallback = null, this.applyPoseCallback = null;
	}
	init(e, t, n, r) {
		if (this.dispose(), !r || r.length === 0) return;
		this._scene = e, this._mixerRoot = t, this._meshes = n, this.mixer = new sr(t);
		let i = kc(t), a = jc(t, i, () => r.map((e) => this.mixer.clipAction(Ac(e, i))));
		if (!r.some((e) => e.tracks.some((e) => i(jr.parseTrackName(e.name).nodeName))) && t !== e) {
			Oc.debug("Tracks did not resolve from model root, retrying with scene root"), this.mixer = new sr(e), this._mixerRoot = e;
			let t = kc(e);
			a = jc(e, t, () => r.map((e) => this.mixer.clipAction(Ac(e, t))));
		}
		this.actions = a, this._rigid = !n.some((e) => e?.isSkinnedMesh) && !r.some((e) => e.tracks.some((e) => e.name.includes("morphTargetInfluences"))), this._planClips(r), this.mixer.addEventListener("finished", () => {
			this.isPlaying = !1, this.timer.reset(), this._finished = !0;
		}), this._meshTriRanges = [], this._skinnedCache = [];
		let o = 0;
		for (let e of n) {
			let t = e.geometry, n = t.attributes.position, r = t.index ? t.index.array : null, i = r ? r.length / 3 : n.count / 3, a = n.count;
			this._meshTriRanges.push({
				start: o,
				count: i,
				uniqueVerts: a,
				indices: r
			}), o += i;
		}
		this._skinnedCache = [], this._meshPositions = [], this._lastMeshWorld = this._rigid ? null : new Float64Array(n.length * 16).fill(NaN), this._lastMorphWeights = [];
		let s = n.filter((e) => e.isSkinnedMesh).length;
		Oc.debug(`Init: ${r.length} clips, ${n.length} meshes (${s} skinned), ${o} triangles, ${this._rigid ? "rigid" : "deforming"}`);
	}
	_planClips(e) {
		let t = this._mixerRoot, n = kc(t), r = [];
		if (t.traverse((e) => e.isLight && r.push(e)), this._sentMaterials = /* @__PURE__ */ new Map(), this._plans = e.map((e) => {
			let i = /* @__PURE__ */ new Set(), a = [], o = !1, s = !1;
			for (let t of e.tracks) {
				let { nodeName: e, objectName: r, propertyName: c } = jr.parseTrackName(t.name), l = n(e);
				l ? r === "material" ? l.isMesh && !Array.isArray(l.material) && a.push({
					mesh: l,
					property: c
				}) : (i.add(l), c === "visible" && (o = !0)) : s = !0;
			}
			let c = [];
			for (let e = 0; e < this._meshes.length; e++) for (let t = this._meshes[e]; t; t = t.parent) if (i.has(t)) {
				c.push(e);
				break;
			}
			let l = /* @__PURE__ */ new Set();
			for (let e of i) e.traverse((e) => e.isCamera && l.add(e));
			let u = (e) => {
				for (; e; e = e.parent) if (i.has(e)) return !0;
				return !1;
			};
			return {
				meshes: Int32Array.from(c),
				visibility: o,
				cameras: [...l],
				lights: r.filter((e) => u(e) || u(e.target)),
				materials: a,
				nodes: s ? null : i,
				roots: s ? null : Mc(i, t)
			};
		}), this._allPlan = null, !this._rigid) return;
		this._slotOf = new Int32Array(this._meshes.length).fill(-1);
		let i = 0;
		for (let e of this._plans) for (let t of e.meshes) this._slotOf[t] < 0 && (this._slotOf[t] = i++);
		this._lastWorld = new Float64Array(i * 16).fill(NaN), this._lastVisible = new Uint8Array(i).fill(2);
	}
	_planFor(e) {
		if (!this._plans) return null;
		if (e >= 0) return this._plans[e] ?? null;
		if (!this._allPlan) {
			let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = [], i = !1, a = /* @__PURE__ */ new Set();
			for (let o of this._plans) o.meshes.forEach((t) => e.add(t)), o.cameras.forEach((e) => t.add(e)), o.lights.forEach((e) => n.add(e)), r.push(...o.materials), i ||= o.visibility, a && o.nodes ? o.nodes.forEach((e) => a.add(e)) : a = null;
			this._allPlan = {
				meshes: Int32Array.from(e),
				visibility: i,
				cameras: [...t],
				lights: [...n],
				materials: r,
				nodes: a,
				roots: a ? Mc(a, this._mixerRoot) : null
			};
		}
		return this._allPlan;
	}
	_applyRigidPose(e) {
		let t = this._planFor(e);
		if (!t) return;
		let n = [], r = !1, i = this._lastWorld, a = this._lastVisible;
		for (let e of t.meshes) {
			let o = this._meshes[e], s = this._slotOf[e], c = o.matrixWorld.elements, l = s * 16;
			for (let t = 0; t < 16; t++) if (i[l + t] !== c[t]) {
				for (let e = 0; e < 16; e++) i[l + e] = c[e];
				n.push(e);
				break;
			}
			if (t.visibility || a[s] === 2) {
				let e = 1;
				for (let t = o; t; t = t.parent) if (!t.visible) {
					e = 0;
					break;
				}
				a[s] !== e && (a[s] = e, r = !0);
			}
		}
		let o = this._changedMaterials(), s = this._lightsFor(t, e);
		(n.length || r || t.cameras.length || s.length || o.length) && this.applyPoseCallback?.({
			meshIndices: n,
			visibilityChanged: r,
			cameras: t.cameras,
			lights: s,
			materials: o
		});
	}
	_lightsFor(e, t) {
		return t === this._posedClip ? e.lights : (this._posedClip = t, this._planFor(-1)?.lights ?? e.lights);
	}
	_changedMaterials() {
		let e = [];
		for (let { mesh: t, property: n } of this._planFor(-1)?.materials ?? []) {
			let r = t.material, i = r?.[n];
			if (i === void 0) continue;
			let a = i?.isColor ? i.getHexString() + i.toArray().join() : i, o = this._sentMaterials.get(r);
			o || this._sentMaterials.set(r, o = {}), o[n] !== a && (o[n] = a, e.push({
				mesh: t,
				property: n,
				value: i?.isColor ? i.clone() : i
			}));
		}
		return e;
	}
	play(e = 0) {
		if (this.mixer && this.actions.length !== 0) {
			if (this.mixer.stopAllAction(), e === -1) for (let e of this.actions) e.play();
			else e >= 0 && e < this.actions.length && this.actions[e].play();
			this._activeClip = e, this.timer.reset(), this.isPlaying = !0, this.wakeCallback?.(), this.dispatchEvent({ type: N.ANIMATION_STARTED });
		}
	}
	pause() {
		this.mixer && (this.mixer.timeScale = 0, this.timer.reset(), this.isPlaying = !1, this.dispatchEvent({ type: N.ANIMATION_PAUSED }));
	}
	resume() {
		this.mixer && (this.mixer.timeScale = this._savedTimeScale || 1, this.timer.reset(), this.isPlaying = !0, this.wakeCallback?.(), this.dispatchEvent({ type: N.ANIMATION_STARTED }));
	}
	stop() {
		if (this.mixer) {
			if (this.mixer.stopAllAction(), this.mixer.timeScale = this._savedTimeScale || 1, this.timer.reset(), this.isPlaying = !1, this._rigid) this._mixerRoot.updateMatrixWorld(!0), this._applyRigidPose(-1);
			else {
				let e = this._changedMaterials();
				e.length && this.applyPoseCallback?.({
					meshIndices: [],
					visibilityChanged: !1,
					cameras: [],
					lights: [],
					materials: e
				});
			}
			this.dispatchEvent({ type: N.ANIMATION_STOPPED });
		}
	}
	setSpeed(e) {
		this._savedTimeScale = e, this.mixer && this.isPlaying && (this.mixer.timeScale = e);
	}
	setLoop(e) {
		let t = e ? xr : br;
		for (let n of this.actions) n.setLoop(t), n.clampWhenFinished = !e;
	}
	seekTo(e, t = 0) {
		if (!this.mixer || this.actions.length === 0) return null;
		if (this._activeClip = t, this.mixer.stopAllAction(), t === -1) for (let e of this.actions) e.play();
		else t >= 0 && t < this.actions.length && this.actions[t].play();
		this.mixer.setTime(e);
		for (let e of this.actions) e.isRunning() && (e.paused = !0);
		return this._settle();
	}
	get currentTime() {
		return this.mixer?.time || 0;
	}
	update() {
		if (!this.isPlaying || !this.mixer) return null;
		this.timer.update();
		let e = this.timer.getDelta();
		return this.mixer.update(e), this._settle();
	}
	_settle() {
		let e = this._poseReader();
		return this._finished && (this._finished = !1, this.onFinished?.()), e;
	}
	_scratch(e, t, n) {
		let r = e[t];
		return r && r.length === n ? r : e[t] = new Float32Array(n);
	}
	_poseReader() {
		let e = this._rigid ? this._planFor(this._activeClip)?.roots : null;
		if (e) for (let t of e) t.updateMatrixWorld(!0);
		else this._mixerRoot.updateMatrixWorld(!0);
		if (this._rigid) return this._applyRigidPose(this._activeClip), null;
		let t = this._planFor(this._activeClip), n = this._changedMaterials(), r = t ? this._lightsFor(t, this._activeClip) : [];
		(t?.cameras.length || r.length || n.length) && this.applyPoseCallback?.({
			meshIndices: [],
			visibilityChanged: !1,
			cameras: t?.cameras ?? [],
			lights: r,
			materials: n
		});
		let i = new Int8Array(this._meshes.length), a = (e) => {
			let t = this._meshes[e];
			return i[e] === 0 && (i[e] = dt(t) && (t.isSkinnedMesh || this._poseChanged(e)) ? 1 : -1), i[e] > 0 ? this._computeMeshPositions(e) : null;
		};
		a.placed = [];
		for (let e of t?.meshes ?? []) !dt(this._meshes[e]) && this._poseChanged(e) && a.placed.push(e);
		return a;
	}
	applyPlaced(e) {
		e?.placed?.length && this.applyPoseCallback?.({
			meshIndices: e.placed,
			visibilityChanged: !1,
			cameras: []
		});
	}
	_poseChanged(e) {
		let t = this._meshes[e], n = this._lastMeshWorld, r = t.matrixWorld.elements, i = e * 16, a = !1;
		for (let e = 0; e < 16; e++) if (n[i + e] !== r[e]) {
			for (let e = 0; e < 16; e++) n[i + e] = r[e];
			a = !0;
			break;
		}
		let o = t.morphTargetInfluences;
		if (o?.length) {
			let t = this._lastMorphWeights[e];
			(!t || t.length !== o.length || t.some((e, t) => e !== o[t])) && (this._lastMorphWeights[e] = Float64Array.from(o), a = !0);
		}
		return a;
	}
	_computeMeshPositions(e) {
		let t = this._tempVec, n = this._meshes[e], { count: r, uniqueVerts: i, indices: a } = this._meshTriRanges[e], o = this._scratch(this._skinnedCache, e, i * 3), s = this._scratch(this._meshPositions, e, r * 9), c = n.matrixWorld;
		for (let e = 0; e < i; e++) n.getVertexPosition(e, t), t.applyMatrix4(c), o[e * 3] = t.x, o[e * 3 + 1] = t.y, o[e * 3 + 2] = t.z;
		if (a) for (let e = 0; e < r; e++) {
			let t = e * 3, n = a[t] * 3, r = a[t + 1] * 3, i = a[t + 2] * 3, c = e * 9;
			s[c] = o[n], s[c + 1] = o[n + 1], s[c + 2] = o[n + 2], s[c + 3] = o[r], s[c + 4] = o[r + 1], s[c + 5] = o[r + 2], s[c + 6] = o[i], s[c + 7] = o[i + 1], s[c + 8] = o[i + 2];
		}
		else for (let e = 0; e < r; e++) {
			let t = e * 3 * 3, n = (e * 3 + 1) * 3, r = (e * 3 + 2) * 3, i = e * 9;
			s[i] = o[t], s[i + 1] = o[t + 1], s[i + 2] = o[t + 2], s[i + 3] = o[n], s[i + 4] = o[n + 1], s[i + 5] = o[n + 2], s[i + 6] = o[r], s[i + 7] = o[r + 1], s[i + 8] = o[r + 2];
		}
		return s;
	}
	get hasAnimations() {
		return this.actions.length > 0;
	}
	get clips() {
		return this._clipsCache ||= this.actions.map((e, t) => {
			let n = e.getClip();
			return {
				index: t,
				name: n.name || `Clip ${t}`,
				duration: n.duration
			};
		}), this._clipsCache;
	}
	dispose() {
		this.mixer &&= (this.mixer.stopAllAction(), null), this.actions = [], this.isPlaying = !1, this.timer.reset(), this._scene = null, this._mixerRoot = null, this._meshes = null, this._meshTriRanges = null, this._meshPositions = null, this._skinnedCache = null, this._clipsCache = null, this._rigid = !1, this._plans = null, this._allPlan = null, this._sentMaterials = /* @__PURE__ */ new Map(), this._posedClip = null, this._activeClip = 0, this._slotOf = null, this._lastWorld = null, this._lastVisible = null, this._lastMeshWorld = null, this._lastMorphWeights = null;
	}
}, Pc = rt("overlay"), Fc = new I(0, 0, -1), Ic = (e) => {
	for (; e.parent;) e = e.parent;
	return e.isScene ? e : null;
}, Lc = class {
	constructor({ camera: e, canvas: t, orbitControls: n, app: r }) {
		this._app = r, this._orbitControls = n, this._camera = e, this._controls = new Ci(e, t), this._gizmoScene = new Lr(), this._gizmoScene.add(this._controls.getHelper()), this._attached = null, this._isDragging = !1, this._meshes = null, this._refitInFlight = !1, this._baselineComputed = !1, this._moved = /* @__PURE__ */ new Set(), this._tempForward = new I(), this._lightTargetDistance = null, this._lastLightPosition = null, this._onDraggingChanged = this._onDraggingChanged.bind(this), this._onObjectChange = this._onObjectChange.bind(this), this._controls.addEventListener("dragging-changed", this._onDraggingChanged), this._controls.addEventListener("objectChange", this._onObjectChange);
	}
	setMeshData(e) {
		this._meshes = e;
		for (let e of this._moved) Ic(e) || this._moved.delete(e);
	}
	get movedObjects() {
		return [...this._moved].filter((e) => Ic(e));
	}
	noteMoved(e) {
		e && !e.isLight && this._moved.add(e);
	}
	attach(e) {
		this._attached !== e && (this._controls.attach(e), this._attached = e, this._lightTargetDistance = null, this._lastLightPosition = null, e.isLight && e.target && (this._syncLightAim(e), this._lastLightPosition = e.position.clone()));
	}
	detach() {
		this._attached && (this._controls.detach(), this._attached = null, this._lightTargetDistance = null, this._lastLightPosition = null);
	}
	setMode(e) {
		this._controls.setMode(e), this._app?.dispatchEvent({
			type: N.TRANSFORM_MODE_CHANGED,
			mode: e
		}), this._app?.refreshFrame();
	}
	setSpace(e) {
		this._controls.setSpace(e), this._app?.refreshFrame();
	}
	get isDragging() {
		return this._isDragging;
	}
	get attachedObject() {
		return this._attached;
	}
	get controls() {
		return this._controls;
	}
	render(e) {
		if (!this._attached) return;
		let t = e.autoClear;
		e.autoClear = !1, e.clearDepth(), e.setRenderTarget(null), e.render(this._gizmoScene, this._camera), e.autoClear = t;
	}
	_onDraggingChanged(e) {
		this._isDragging = e.value, this._orbitControls && (this._orbitControls.enabled = !e.value), e.value ? this._app.dispatchEvent({ type: N.OBJECT_TRANSFORM_START }) : (this._attached?.isLight ? this._finalizeLightTransform() : this._recomputeAndRefit(), this._app.dispatchEvent({ type: N.OBJECT_TRANSFORM_END }));
	}
	_onObjectChange() {
		this._app.needsReset = !0, this._app.wake(), this._attached?.isLight && this._syncLightDuringDrag();
	}
	_syncLightDuringDrag() {
		let e = this._attached;
		if (e.target) {
			let t = this._controls.mode;
			if (t === "translate" && this._lastLightPosition && !e.isDirectionalLight) {
				let t = this._tempForward.copy(e.position).sub(this._lastLightPosition);
				e.target.position.add(t), e.target.updateMatrixWorld(!0);
			} else if (t === "rotate" && this._lightTargetDistance != null) {
				let t = this._tempForward.set(0, 0, -1).applyQuaternion(e.quaternion);
				e.target.position.copy(e.position).addScaledVector(t, this._lightTargetDistance), e.target.updateMatrixWorld(!0);
			}
			this._lastLightPosition.copy(e.position);
		}
		this._app.lightManager?.updateLights();
	}
	_finalizeLightTransform() {
		let e = this._attached;
		e.isDirectionalLight && e.target && this._controls.mode === "translate" && this._syncLightAim(e), e.isRectAreaLight && (e.scale.x !== 1 || e.scale.y !== 1) && (e.width *= e.scale.x, e.height *= e.scale.y, e.scale.set(1, 1, 1)), this._app.lightManager?.updateLights();
	}
	_syncLightAim(e) {
		let t = this._tempForward.copy(e.target.position).sub(e.position), n = t.length();
		n > 1e-4 ? (e.quaternion.setFromUnitVectors(Fc, t.normalize()), this._lightTargetDistance = n) : this._lightTargetDistance = 1;
	}
	_recomputeAndRefit() {
		if (!this._meshes || this._refitInFlight || !this._attached) return;
		this._attached.updateMatrixWorld(!0);
		let e = this._findAffectedMeshIndices(this._attached);
		if (e.length === 0) Ue(this._attached).length && this._app.updateVolumes();
		else {
			this._refitInFlight = !0;
			try {
				this._app.updateMeshTransforms(e), this._moved.add(this._attached);
			} catch (e) {
				Pc.error("Transform refit error:", e);
			} finally {
				this._refitInFlight = !1;
			}
		}
	}
	_findAffectedMeshIndices(e) {
		let t = [];
		for (let n = 0; n < this._meshes.length; n++) {
			let r = this._meshes[n];
			(r === e || this._isDescendantOf(r, e)) && t.push(n);
		}
		return t;
	}
	_isDescendantOf(e, t) {
		let n = e.parent;
		for (; n;) {
			if (n === t) return !0;
			n = n.parent;
		}
		return !1;
	}
	dispose() {
		this._controls.removeEventListener("dragging-changed", this._onDraggingChanged), this._controls.removeEventListener("objectChange", this._onObjectChange), this.detach(), this._gizmoScene.remove(this._controls.getHelper()), this._controls.dispose(), this._meshes = null, this._moved.clear(), this._baselineComputed = !1, this._tempForward = null, this._lightTargetDistance = null, this._lastLightPosition = null, this._app = null, this._orbitControls = null, this._camera = null, this._controls = null, this._gizmoScene = null;
	}
}, Rc = class {
	constructor(e) {
		this.layer = "scene", this._transformManager = e, this._enabled = !0;
	}
	get visible() {
		return this._enabled && this._transformManager.attachedObject !== null;
	}
	render(e) {
		this._transformManager.render(e);
	}
	show() {
		this._enabled = !0;
	}
	hide() {
		this._enabled = !1;
	}
	dispose() {
		this._enabled = !1;
	}
}, zc = 1, Bc = (e) => typeof e == "string" && /^https?:\/\//.test(e);
function Vc(e, t) {
	let n = [];
	for (; e && e !== t;) {
		let t = e.parent;
		if (!t) return null;
		n.unshift(t.children.indexOf(e)), e = t;
	}
	return e === t ? n : null;
}
function Hc(e, t) {
	let n = e;
	for (let e of t) if (n = n?.children[e], !n) return null;
	return n;
}
function Uc(e) {
	return {
		key: e.assetLoader?.sceneSourceKey ?? null,
		name: e.sceneModel?.name ?? null,
		meshes: e.sceneMeshes.length,
		materials: e.stages.pathTracer?.materialData.materialCount ?? 0
	};
}
function Wc(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.sceneMeshes) {
		let e = n.userData?.materialIndex;
		e !== void 0 && !t.has(e) && t.set(e, Array.isArray(n.material) ? n.material[0] : n.material);
	}
	return t;
}
function Gc(e) {
	if (!e) return null;
	let t = e.status(), n = t.activeView, r = t.config?.id ?? n?.configId ?? null;
	return {
		config: r ? { id: r } : null,
		view: n ? {
			display: n.display,
			view: n.view,
			look: n.look ?? null
		} : null,
		transform: n ? null : t.activeTransform?.id ?? null,
		workingSpace: t.workingSpaceAdopted ? t.workingSpace : null,
		context: t.context ?? null
	};
}
function Kc(e) {
	let t = e.meshScene, n = Wc(e), r = [];
	return t.traverse((e) => {
		e !== t && e.visible === !1 && r.push(Vc(e, t));
	}), {
		v: 1,
		engine: at,
		savedAt: Date.now(),
		scene: Uc(e),
		appended: t.children.filter((t) => t !== e.sceneModel && t.userData?.__rayzeeSceneObject).map((e) => ({
			name: e.userData.__rayzeeName ?? e.name,
			url: e.userData.__rayzeeSourceUrl ?? null,
			cacheKey: e.userData.__rayzeeCacheKey ?? null,
			volume: Zc(e),
			at: t.children.indexOf(e)
		})),
		settings: e.settings.serialize(),
		environment: e.environmentManager?.serialize() ?? null,
		color: Gc(e.color),
		lights: e.lightManager.serialize(),
		cameras: e.cameraManager.serialize(),
		timeline: e.timeline?.serialize() ?? null,
		materials: (e.stages.pathTracer?.materialData.serializeHostEdits() ?? []).map((e) => ({
			...e,
			name: n.get(e.index)?.name ?? ""
		})),
		hidden: r,
		moved: (e.transformManager?.movedObjects ?? []).map((e) => ({
			path: Vc(e, t),
			name: e.name,
			position: e.position.toArray(),
			quaternion: e.quaternion.toArray(),
			scale: e.scale.toArray()
		})).filter((e) => e.path)
	};
}
function qc(e, t, n) {
	let r = e[t];
	r?.copy && (n?.isColor || n?.isVector2 || n?.isVector3) ? r.copy(n) : e[t] = n, e.needsUpdate = !0;
}
async function Jc(e, t, n, r) {
	if (!t) return;
	let i = e.environmentManager;
	if (t.hdri && t.hdri !== i.hdriSource) {
		let i = Bc(t.hdri) ? t.hdri : await n({
			kind: "environment",
			source: t.hdri
		});
		try {
			typeof i == "string" ? await e.loadEnvironment(i) : i ? await e.loadFile(i) : r("environment", "source unavailable", { source: t.hdri });
		} catch (e) {
			r("environment", e.message, { source: t.hdri });
		}
	}
	await i.restore(t);
}
async function Yc(e, t, n, r) {
	let i = e.color;
	if (!t || !i) return;
	let a = i.status(), o = a.activeView, s = !!t.view && !!o && o.display === t.view.display && o.view === t.view.view && (o.look ?? null) === t.view.look, c = a.config?.id ?? null, l = c ?? o?.configId ?? null;
	if (!((t.config?.id ?? null) === l && !t.workingSpace && !t.context && (t.view ? s : !o && (!t.transform || t.transform === a.activeTransform?.id)))) try {
		if (t.config && t.config.id !== c) {
			if (!await n({
				kind: "colorConfig",
				config: t.config
			})) {
				if (!(await i.constructor.listBuiltinConfigs().catch(() => [])).some((e) => (e.name ?? e) === t.config.id || `ocio://${e.name ?? e}` === t.config.id)) {
					r("color", "config unavailable", { config: t.config.id });
					return;
				}
				await e.loadColorConfig({
					builtin: t.config.id,
					registerViews: !1
				});
			}
		} else !t.config && c && await e.unloadColorConfig();
		t.context && i.setContext(t.context), t.view ? i.setView(t.view) : t.transform && i.setActiveView(t.transform), (t.workingSpace ?? null) !== (i.workingSpaceAdopted ? i.workingSpace : null) && (i.setWorkingSpace(t.workingSpace), await e.applyColorWorkingSpace());
	} catch (e) {
		r("color", e.message, { config: t.config?.id ?? null });
	}
}
async function Xc(e, t, { resolve: n = async () => null } = {}) {
	if (t?.v !== 1) throw Error(`scene state version ${t?.v} is not 1`);
	let r = [], i = (e, t, n = {}) => r.push({
		section: e,
		reason: t,
		...n
	}), a = [], o = (e) => !Array.isArray(e) || !e.length || !a.length ? e : a.includes(e[0]) ? null : [e[0] - a.filter((t) => t < e[0]).length, ...e.slice(1)], s = (e, t) => {
		i("appended", t, { name: e.name }), Number.isInteger(e.at) && a.push(e.at);
	}, c = 0;
	for (let n of t.appended ?? []) if (n.volume) try {
		let t = Qc(n.volume, qe - c);
		await e.addModelFromObject3D(t.group, { name: n.name }), c += t.voxels;
	} catch (e) {
		s(n, e.message);
	}
	else if (!n.url) s(n, "added from memory, not a file");
	else try {
		await e.addModel(n.url, {
			name: n.name,
			cacheKey: n.cacheKey ?? void 0
		});
	} catch (e) {
		s(n, e.message);
	}
	let l = Uc(e), u = t.scene ?? {}, d = u.meshes === l.meshes && u.materials === l.materials;
	d || i("scene", "the loaded scene is not the one saved: objects and materials left as loaded", {
		saved: u,
		now: l
	}), await Jc(e, t.environment, n, i), await Yc(e, t.color, n, i);
	let f = e.settings.restore(t.settings);
	if (f.length && i("settings", "not settings in this engine", { keys: f }), d) {
		let n = e.meshScene, r = new Set((t.hidden ?? []).map(o).filter(Boolean).map((e) => Hc(n, e)).filter(Boolean));
		n.traverse((e) => {
			e !== n && (e.visible = !r.has(e));
		}), e.updateAllMeshVisibility();
	}
	let p = e.lightManager.restore(t.lights);
	for (let t of p) {
		let { gobo: n, ies: r } = t.userData;
		n && e.goboManager?.entries?.length && e.goboManager.setLightGobo(t.uuid, n.name, n), r && e.iesManager?.entries?.length && e.iesManager.setSpotLightProfile(t.uuid, r.name, r.intensity, { applyAutoCone: !1 });
	}
	if (d) {
		let n = Wc(e);
		for (let r of t.materials ?? []) {
			let t = n.get(r.index);
			if (!t || (t.name ?? "") !== r.name) i("materials", "no such material", {
				index: r.index,
				name: r.name
			});
			else for (let [n, i] of Object.entries(r.props)) {
				let a = Se(i);
				qc(t, n, a), e.setMaterialProperty(r.index, n, a);
			}
		}
		let r = e.meshScene, a = [];
		for (let n of t.moved ?? []) {
			let t = o(n.path), s = t && Hc(r, t);
			!s || s.name !== n.name ? i("moved", "no such object", { name: n.name }) : (s.position.fromArray(n.position), s.quaternion.fromArray(n.quaternion), s.scale.fromArray(n.scale), s.updateMatrixWorld(!0), e.transformManager?.noteMoved(s), a.push(s));
		}
		if (a.length) {
			let t = [];
			e.sceneMeshes.forEach((e, n) => {
				for (let r = e; r; r = r.parent) if (a.includes(r)) {
					t.push(n);
					break;
				}
			}), t.length && e.updateMeshTransforms(t);
		}
	}
	let { mismatched: m } = e.cameraManager.restore(t.cameras);
	return m.length && i("cameras", "model cameras changed", { names: m }), e._dispatchCamerasUpdated(), e.timeline?.restore(t.timeline), e.reset(), { skipped: r };
}
function Zc(e) {
	let t = [];
	e.traverse((e) => e.isVolume && t.push(e));
	let [n] = t;
	if (t.length !== 1 || !n.grid?.recipe || n.emissionGrid || n.parent !== e || e.children.length !== 1) return null;
	let r = (e) => ({
		position: e.position.toArray(),
		quaternion: e.quaternion.toArray(),
		scale: e.scale.toArray()
	});
	return {
		recipe: { ...n.grid.recipe },
		name: n.name,
		visible: n.visible,
		shown: e.visible,
		density: n.density,
		color: n.color.toArray(),
		anisotropy: n.anisotropy,
		group: r(e),
		place: r(n)
	};
}
function Qc(e, t) {
	let { v: n, kind: r, resolution: i, seed: a } = e.recipe ?? {};
	if (n !== 1) throw Error(`a ${r} drawn by recipe version ${n}, not 1`);
	if (r !== "cloud" && r !== "smoke") throw Error(`no volume of kind "${r}"`);
	if (!Number.isInteger(i) || i < 2 || a !== null && !Number.isFinite(a)) throw Error(`a ${r} of resolution ${i}, seed ${a}`);
	let o = We(r, i);
	if (o > t) throw Error(`a ${r} of resolution ${i}: past the ${qe} voxels the session's volumes may draw`);
	let s = new Ge(Ke.procedural(r, {
		resolution: i,
		seed: a
	}), {
		density: e.density,
		color: new lr().fromArray(e.color),
		anisotropy: e.anisotropy
	});
	s.name = e.name, s.visible = e.visible !== !1;
	let c = new gr().add(s);
	c.visible = e.shown !== !1;
	for (let [t, n] of [[c, e.group], [s, e.place]]) t.position.fromArray(n.position), t.quaternion.fromArray(n.quaternion), t.scale.fromArray(n.scale);
	return {
		group: c,
		voxels: o
	};
}
// src/viewer/PathTracerApp.js
var $c = rt("engine"), el = class extends se {
	constructor(e, t = {}) {
		super(e, t), this.setColorManagement(mn), this.setStorageOpener(wn), this.settings.define("interactionRenderScale", {
			default: .5,
			apply: () => {
				this.stages?.pathTracer?.interactionMode && this._requestRenderScale(this._interactionRenderScale());
			},
			reset: !1
		}), this._container = t.container || null, this._animRefitInFlight = !1, this._emittersMoved = !1, this._pendingRenderScale = null, this.cameraManager = null, this.timeline = null, this.goboManager = null, this.iesManager = null, this.denoisingManager = null, this.overlayManager = null, this.interactionManager = null, this.transformManager = null, this.animationManager = new Nc();
	}
	_createCamera() {
		return this.cameraManager = new Wo(this.canvas), this.timeline = new Xo({
			cameraManager: this.cameraManager,
			onReset: () => this.reset(),
			sequences: () => this.sequences,
			seekSequences: (e) => this.seekSequences(e)
		}), this.cameraManager.camera;
	}
	_initAssetPipeline() {
		super._initAssetPipeline(), this.assetLoader.controls = this.cameraManager.controls, this.assetLoader.registerFormat(...It), this.assetLoader.setArchiveImporterLoader(() => import("./ArchiveImporter-DSvrNInf.js").then((e) => e.r).then((e) => new e.ArchiveImporter(this.assetLoader)), pt);
		let e = () => {
			this.needsReset = !0, this.stages.pathTracer?.enterInteractionMode(), this.wake();
		};
		this._addTrackedListener(this.cameraManager.controls, "change", e), this._addTrackedListener(this.cameraManager.walkControls, "change", e), this._addTrackedListener(this.cameraManager.walkControls, "start", () => this.wake());
	}
	_createExtraStages() {
		let { renderer: e, stages: t } = this;
		return t.normalDepth = new Li(e, { pathTracer: t.pathTracer }), t.motionVector = new Ri(e, this.camera, { pathTracer: t.pathTracer }), t.nrd = new ka(e, {
			enabled: !1,
			pathTracer: t.pathTracer
		}), t.autoExposure = new ro(e, { enabled: Aa.autoExposure }), t.localExposure = new Le(e, { enabled: Re.localExposure }), [
			t.normalDepth,
			t.motionVector,
			t.nrd,
			t.autoExposure,
			t.localExposure
		];
	}
	_initPipeline() {
		super._initPipeline(), this.pipeline.eventBus.on("pathtracer:interactionStart", () => this._requestRenderScale(this._interactionRenderScale())), this.pipeline.eventBus.on("pathtracer:interactionEnd", () => this._applyRenderScale(1));
	}
	async _initManagers() {
		await super._initManagers(), this.environmentManager.setProceduralSkyLoader(() => import("./PhysicalSky-Cp7H5uRz.js").then((e) => e.n).then((e) => e.PhysicalSky)), this.stages.pathTracer.registerIntegrator(["bidirectional", "vcm"], (e) => new Lt(e)), this.stages.pathTracer.requestOutput("gBuffer"), this.interactionManager = new ho({
			scene: this.meshScene,
			camera: this.camera,
			canvas: this.canvas,
			assetLoader: this.assetLoader,
			pathTracer: this.stages.pathTracer,
			floorPlane: this.assetLoader.floorPlane,
			isGeometryOnDisk: () => this.geometryOnDisk,
			renderer: this.renderer,
			sceneProcessor: () => this._sdf
		}), this.interactionManager.wireAppEvents(this), this.cameraManager.setInteractionManager(this.interactionManager), this.goboManager = new Zo(this.stages.pathTracer, {
			onReset: () => this.reset(),
			issues: this._issues
		}), this.iesManager = new ls(this.stages.pathTracer, {
			onReset: () => this.reset(),
			issues: this._issues
		}), this._setupDenoisingManager(), this._headless || (await this._setupOverlayManager(), this.transformManager = new Lc({
			camera: this.camera,
			canvas: this.canvas,
			orbitControls: this.cameraManager.controls,
			app: this
		}), this.overlayManager.register("transform", new Rc(this.transformManager))), this.interactionManager.setDependencies({
			overlayManager: this.overlayManager,
			transformManager: this.transformManager,
			appDispatch: (e) => this.dispatchEvent(e),
			orbitControls: this.cameraManager.controls,
			helperScene: this._sceneHelpers.scene
		}), this.denoisingManager.setOverlayManager(this.overlayManager), this.denoisingManager.setResetCallback(() => this.reset()), this.denoisingManager.setPostProcessRefreshCallback(() => this.requestPostProcessRefresh()), this.denoisingManager.setDisplayRefreshCallback(() => this._presentDisplay()), this.denoisingManager.setSettings(this.settings);
	}
	_wireEvents() {
		this._addTrackedListener(this.cameraManager, N.CAMERA_SWITCHED, (e) => this.dispatchEvent(e)), this._addTrackedListener(this.cameraManager, N.AUTO_FOCUS_UPDATED, (e) => this.dispatchEvent(e)), this._addTrackedListener(this.cameraManager, N.ORTHO_HEIGHT_UPDATED, (e) => this.dispatchEvent(e)), this._addTrackedListener(this.timeline, N.TIMELINE_CHANGED, (e) => this.dispatchEvent(e)), this._forwardEvents(this.denoisingManager, [
			N.DENOISING_START,
			N.DENOISING_END,
			N.DENOISER_LOADING,
			N.UPSCALING_START,
			N.UPSCALING_PROGRESS,
			N.UPSCALING_END,
			N.RESOLUTION_CHANGED
		]), this._setupAutoExposureListener(), this.animationManager.wakeCallback = () => this.wake(), this.animationManager.applyPoseCallback = (e) => this._applyAnimationPose(e), this._forwardEvents(this.animationManager, [
			N.ANIMATION_STARTED,
			N.ANIMATION_PAUSED,
			N.ANIMATION_STOPPED
		]), this._addTrackedListener(this.animationManager, N.ANIMATION_PAUSED, () => {
			this._animRefitInFlight = !1, this._refreshMovedEmitters();
		}), this._addTrackedListener(this.animationManager, N.ANIMATION_STOPPED, () => {
			this._animRefitInFlight = !1;
		}), this.cameraManager.initCallbacks({
			onResize: () => this.onResize(),
			onReset: () => this.reset(),
			getSettings: (e) => this.settings.get(e),
			applySettings: (e) => this.settings.setMany(e, {
				silent: !0,
				reset: !1
			})
		}), this.cameraManager.initAutoFocus({
			assetLoader: this.assetLoader,
			pathTracer: this.stages.pathTracer,
			settings: this.settings,
			softReset: () => this.reset(!0),
			hardReset: () => this.reset(),
			wake: () => this.wake()
		}), super._wireEvents(), this._addTrackedListener(this.assetLoader, "modelProcessed", (e) => {
			let t = [this.cameraManager.camera, ...e.cameras || []];
			this.cameraManager.setCameras(t), this.timeline.clear(), this.interactionManager && (this.interactionManager.floorPlane = this.assetLoader.floorPlane);
		});
	}
	_displaySources() {
		return ["oidn:output", "nrd:output"];
	}
	_sceneAnimates() {
		return (this.assetLoader?.animations?.length ?? 0) > 0;
	}
	_settingsBindings() {
		let e = super._settingsBindings();
		return {
			...e,
			applyExposure: (t) => {
				this.stages.autoExposure ? this.stages.autoExposure.setCompensation(t) : e.applyExposure(t), this.stages.compositor?.setBackdropExposure(t);
			},
			onCameraProjection: (e) => {
				this.cameraManager.applyProjection(e), Ye(Qe[e]) && this.denoisingManager?.requiresMotionVectors ? this.denoisingManager.setDenoiserStrategy("oidn") : this.denoisingManager?._syncGBufferStages?.();
			}
		};
	}
	_beginFrame() {
		if (this.timeline.update(), this.cameraManager.updateControls(), this._updateExposure(), this._applyPendingRenderScale(), this.animationManager?.isPlaying && !this._animRefitInFlight) {
			let e = this.animationManager.update();
			e && (this._animRefitInFlight = !0, this.refitBVH(e).catch((e) => $c.error("animation refit error:", e)).finally(() => {
				this.animationManager?.applyPlaced(e), this._animRefitInFlight = !1;
			}));
		}
	}
	_beforeTrace() {
		this.cameraManager.updateAutoFocus();
	}
	_holdTrace(e) {
		return this.denoisingManager?.skipsTrace() ? (e && this.stages.pathTracer.enterInteractionMode(!0), !0) : !1;
	}
	_afterTrace(e, t) {
		this.denoisingManager?.afterTrace(), t && !e.isComplete && this.denoisingManager?.tickContinuousDenoise(e.frameCount);
	}
	_renderCompleted() {
		this.stages.autoExposure?.enabled && this._refreshFinished(), this.denoisingManager.onRenderComplete({
			isStillComplete: () => this.completion.renderCompleteDispatched,
			context: this.pipeline?.context
		});
	}
	_settling() {
		return !!this.stages.autoExposure?.settling;
	}
	_displayGain() {
		let e = this.stages.localExposure;
		e?.wantsBuild && e.build(this.pipeline.context);
		let t = e?.toneGain() ?? null;
		if (this.pipeline?.context.getState("pathtracer:backdrop") !== "color") return t;
		let { toneMappingExposure: n, toneMapping: r } = this.renderer;
		return {
			...t,
			backdrop: Ve(this.settings.get("exposure") ?? 1, n, r)
		};
	}
	setLocalExposure(e) {
		let t = this.stages.localExposure;
		t && (t.setEnabled(e), this.stages.compositor.setDisplayGain(e ? (e, n) => t.gainNode(e, n) : null), this.refreshFrame());
	}
	setLocalExposureParams(e) {
		this.stages.localExposure?.updateParameters(e);
	}
	async createPictureView(e, t) {
		let { PictureView: n } = await import("./PictureView-BEWSuIG5.js");
		return new n({
			color: this.color,
			device: this.renderer.backend.device
		}, e, t).init();
	}
	_finishImage() {
		let e = this.stages.autoExposure;
		return e?.enabled ? e.meter(this.pipeline.context).then(() => e.advance(Infinity)) : null;
	}
	getProvenance() {
		let e = super.getProvenance(), t = this.stages.autoExposure, n = this.stages.localExposure;
		e.exposure = {
			auto: t?.enabled ? {
				exposure: t.getExposure(),
				strength: t.strength,
				metering: t.metering,
				keyValue: t.keyValue
			} : null,
			local: n?.enabled ? {
				highlightContrast: n.highlightContrast,
				shadowContrast: n.shadowContrast,
				detailStrength: n.detailStrength
			} : null
		};
		let r = this.denoisingManager, i = r?.denoiser;
		return e.denoise = {
			live: r?.denoiserStrategy ?? "none",
			final: r?.finalDenoise && i ? {
				quality: r.oidnQuality,
				weights: i.currentTZAUrl?.split("/").pop() ?? null,
				precision: i.getRuntimeInfo()?.precision ?? null,
				tileSize: i._activeTileSize || null
			} : null
		}, e;
	}
	_renderHelperOverlay() {
		super._renderHelperOverlay(), this.overlayManager?.render();
	}
	_beforeReset(e) {
		this.denoisingManager?.beforeReset({ keepHistory: e });
	}
	_afterReset() {
		this.denoisingManager?.afterReset(), this._abortPostProcess({ keepDisplay: !0 });
	}
	_dropDisplay() {
		this.denoisingManager?.dropDisplay();
	}
	_releaseSceneState({ keepSelection: e = !1 } = {}) {
		e || (this.interactionManager?.deselect(), this.transformManager?.detach?.()), this.animationManager?.dispose(), this._animRefitInFlight = !1, this._emittersMoved = !1;
	}
	_modelReplaced() {
		this.cameraManager._setUp(new I(0, 1, 0)), this._syncControlsAfterLoad(), this.cameraManager.currentCameraIndex = 0, this.cameraManager.cameras.length > 1 && this.cameraManager.switchCamera(1);
	}
	_modelAnnounced() {
		this._dispatchCamerasUpdated();
	}
	_sceneRebuilt() {
		this._initAnimationAndTransforms(), this.timeline.sequencesChanged();
	}
	_sceneBoundsChanged() {
		this._recalibrateControlLimits();
	}
	_lightRemoved(e) {
		this.interactionManager?.selectedObject === e && this.interactionManager.deselect();
	}
	_renderSizeChanged(e, t) {
		this.denoisingManager?.setRenderSize(e, t), this.denoisingManager?.setFrameSize(this._scaled(e), this._scaled(t));
	}
	_completionReopened() {
		this.denoisingManager?.abort(this.canvas);
	}
	async _finalDenoise() {
		return this.denoisingManager?.finalDenoise ? await this.runFinalDenoise() : !1;
	}
	_displayCanvas() {
		let e = this.denoisingManager?.upscalerCanvas;
		return e && e.style.display !== "none" ? e : null;
	}
	_registerVRAM(e) {
		e.register("denoiser", () => ({ bytes: this.denoisingManager?.gpuBytes() ?? 0 }));
	}
	_canvasResources() {
		return this.overlayManager?.gpuResources() ?? [];
	}
	_deterministicSnapshot() {
		return {
			autoFocusMode: this.cameraManager?.autoFocusMode,
			autoExposure: this.stages.autoExposure?.enabled,
			continuousDenoise: this.denoisingManager?.continuousDenoise
		};
	}
	_setDeterministicExtras(e, t) {
		e ? (this.cameraManager?.setAutoFocusMode("manual"), this.stages.autoExposure?.setEnabled(!1), this.denoisingManager?.setContinuousDenoise(!1)) : (t.autoFocusMode !== void 0 && this.cameraManager?.setAutoFocusMode(t.autoFocusMode), t.autoExposure !== void 0 && this.stages.autoExposure?.setEnabled(t.autoExposure), t.continuousDenoise !== void 0 && this.denoisingManager?.setContinuousDenoise(t.continuousDenoise));
	}
	_disposeExtensions() {
		this.interactionManager?.deselect?.(), this.transformManager?.detach?.(), this.animationManager?.dispose(), this.transformManager?.dispose(), this.overlayManager?.dispose(), this.goboManager?.dispose(), this.iesManager?.dispose(), this.denoisingManager?.dispose(), this.interactionManager?.dispose(), this.timeline?.dispose(), this.cameraManager?.dispose();
	}
	get currentCameraIndex() {
		return this.cameraManager?.currentCameraIndex ?? 0;
	}
	addCamera({ name: e } = {}) {
		let t = this.cameraManager.addCameraFromView(e);
		return this.cameraManager.switchCamera(t), this._dispatchCamerasUpdated(), t;
	}
	removeCamera(e) {
		let t = this.cameraManager.removeCamera(e);
		return t && this._dispatchCamerasUpdated(), t;
	}
	exportSceneState() {
		return Kc(this);
	}
	async importSceneState(e, t) {
		return await Xc(this, e, t);
	}
	_dispatchCamerasUpdated() {
		this.dispatchEvent({
			type: N.CAMERAS_UPDATED,
			cameras: this.cameraManager.cameras,
			cameraNames: this.cameraManager.getCameraNames()
		});
	}
	_applyAnimationPose({ meshIndices: e, visibilityChanged: t, cameras: n, lights: r = [], materials: i = [] }) {
		if (!this._sdf?.instanceTable) return;
		let a = !1, o = [];
		for (let { mesh: e, property: t, value: n } of i) {
			let r = e.userData.materialIndex;
			r !== void 0 && o.push({
				materialIndex: r,
				property: t,
				value: n
			});
		}
		o.length && _e(this, o, {
			host: !1,
			reset: !1
		}), e.length > 0 && (this._notePlacementsMoving(e), this._sdf.updateMeshTransforms(e), this.stages.pathTracer?.updateBufferRanges([], this._sdf.takeMoveRanges()), this._sdf.movesEmitters(e) && (this._emittersMoved = !0, this.animationManager.isPlaying || this._refreshMovedEmitters()), a = !0), t && (this.stages.pathTracer?.updateAllMeshVisibility(), this._refreshEmissiveForVisibility(), a = !0);
		let s = r.length > 0 && this.lightManager?.followSources(r) || o.length > 0;
		n.length > 0 && this._followAnimatedCamera(n) && (a = !0), s ? this.reset() : a && this.reset(!1, { motion: !0 });
	}
	_notePlacementsMoving(e) {
		let t = this.denoisingManager, n = this._sdf?.instanceTable;
		if (t?.historyActive && n) for (let r of e) {
			let e = n.placementRunOf(r);
			if (e) for (let r = e.start; r < e.start + e.count; r++) t.notePlacementMoving(n.tlasLeafIndex[r], () => n.matrixWorldOf(r));
		}
	}
	_refreshMovedEmitters() {
		this._emittersMoved && (this._sdf?.spilled ? this.ensureSceneResident().then(() => this._refreshMovedEmitters()) : (this._emittersMoved = !1, this._uploadEmissivePayload(this._sdf?.refreshEmissiveTransforms() ?? null)));
	}
	_followAnimatedCamera(e) {
		let t = this.cameraManager, n = t.currentCameraIndex > 0 ? t.cameras[t.currentCameraIndex] : null, r = n?.userData?.__rayzeeSourceUuid, i = r && e.find((e) => e.uuid === r);
		if (!i) return !1;
		i.updateWorldMatrix(!0, !1);
		let a = new I();
		i.matrixWorld.decompose(n.position, n.quaternion, a), n.scale.set(Math.sign(a.x) || 1, Math.sign(a.y) || 1, Math.sign(a.z) || 1), i.isPerspectiveCamera && (n.fov = i.fov);
		let o = t.camera, s = t.controls, c = s ? s.target.distanceTo(o.position) : 0;
		if (o.position.copy(n.position), o.quaternion.copy(n.quaternion), o.scale.copy(n.scale), o.isPerspectiveCamera && n.isPerspectiveCamera && (o.fov = n.fov), o.updateProjectionMatrix(), o.updateMatrixWorld(!0), s) {
			let e = new I(0, 0, -1).applyQuaternion(o.quaternion);
			s.target.copy(o.position).addScaledVector(e, c || 1);
		}
		return !0;
	}
	_interactionRenderScale() {
		let e = Number(this.settings.get("interactionRenderScale"));
		return e > 0 ? Math.min(1, Math.max(.125, e)) : 1;
	}
	_requestRenderScale(e) {
		this._pendingRenderScale = e;
	}
	_applyPendingRenderScale() {
		this._pendingRenderScale !== null && this._applyRenderScale(this._pendingRenderScale);
	}
	_applyRenderScale(e) {
		this._pendingRenderScale = null, this._disposed || e === this._renderScale || (this._renderScale = e, this._displayWidth && this._displayHeight && (this._setDisplaySize(this._displayWidth, this._displayHeight), this.pipeline?.setSize(this._scaled(this._displayWidth), this._scaled(this._displayHeight)), this.denoisingManager?.setFrameSize(this._scaled(this._displayWidth), this._scaled(this._displayHeight)), this.pipeline?.eventBus.emit("pipeline:historyReset"), this.needsReset = !0));
	}
	configureForMode(e, t = {}) {
		let n = e === "production", r = n ? et : Je;
		this.denoisingManager?.setCadenceSuspended(n), this.timeline.stop(), this.cameraManager.controls.enabled = !n, this.stages.autoExposure && (this.stages.autoExposure.holdSamples = n ? 8 : 0), this.settings.setMany(Xe(r), {
			silent: !0,
			source: pe.MODE_PRESET
		}), this.stages.pathTracer?.setUniform("renderMode", parseInt(r.renderMode)), n && this._applyRenderScale(1), this.stages.pathTracer?.updateCompletionThreshold?.();
		let i = this.denoisingManager?.denoiser;
		if (i && (i.abort(), this.denoisingManager.applyOIDNEnabled(r.enableOIDN), this.denoisingManager.applyOIDNQuality(r.oidnQuality)), this.denoisingManager?._syncGBufferStages?.(), this.denoisingManager?.upscaler?.abort(), t.canvasWidth && t.canvasHeight && (this.setReservedRenderResolution(Math.max(t.canvasWidth, t.canvasHeight)), this.setCanvasSize(t.canvasWidth, t.canvasHeight)), this.needsReset = !1, this.pauseRendering = !1, n) {
			let e = this.stages.pathTracer?.vramTracker;
			e && (e.measure(), e.resetPeak());
		}
		this.reset();
	}
	_presentDisplay() {
		if (this.animationManagerId) {
			this._needsDisplayRefresh = !0;
			return;
		}
		let e = this.pipeline?.context;
		!this._deviceLost && e && (re(this.renderer), this.stages.compositor?.render(e), this._renderHelperOverlay());
	}
	async runFinalDenoise() {
		let e = this.denoisingManager;
		if (await e?.denoiseOnce()) return !0;
		let t = e?.denoiser ? e.denoiser.enabled ? "the denoise did not complete" : "OIDN was off while accumulating — call denoisingManager.setOIDNEnabled( true ) first" : "the denoiser was not built";
		return this._issues.record(kt.DENOISER_UNAVAILABLE, `final denoise produced no picture: ${t}`, { reason: t }), !1;
	}
	_abortPostProcess({ keepDisplay: e = !1 } = {}) {
		if (this.denoisingManager?.abort(this.canvas, { keepDisplay: e }), this.denoisingManager?.restoreBaseResolution()) {
			let e = this.denoisingManager._lastRenderWidth, t = this.denoisingManager._lastRenderHeight;
			this.dispatchEvent({
				type: N.RESOLUTION_CHANGED,
				width: e,
				height: t
			});
		}
	}
	requestPostProcessRefresh() {
		this.stages.pathTracer?.isReady && !this._deviceLost && (this._abortPostProcess(), this.completion.renderCompleteDispatched = !1, this.wake());
	}
	profileNextDenoise() {
		return this.denoisingManager?.denoiser?.profileNextDenoise() ?? !1;
	}
	async getDenoiseProfile() {
		let e = this.denoisingManager?.denoiser;
		return e ? {
			profile: await e.getLastDenoiseProfile(),
			runtime: e.getRuntimeInfo()
		} : null;
	}
	_denoiserInUse() {
		let e = this.denoisingManager;
		return !!e?.denoiser?.enabled || (e?.denoiserStrategy ?? "none") !== "none";
	}
	_initAnimationAndTransforms() {
		let e = this.assetLoader?.animations || [];
		if (e.length > 0) {
			let t = this.sceneModel || this.meshScene;
			this.animationManager.init(this.meshScene, t, this._sdf.meshes, e), this.animationManager.onFinished = () => {
				this._animRefitInFlight = !1, this._refreshMovedEmitters(), this.dispatchEvent({ type: N.ANIMATION_FINISHED });
			};
		}
		this.transformManager?.setMeshData(this._sdf.meshes);
	}
	_setupDenoisingManager() {
		this.denoisingManager = new _c({
			renderer: this.renderer,
			mainCanvas: this.canvas,
			stages: {
				pathTracer: this.stages.pathTracer,
				normalDepth: this.stages.normalDepth,
				motionVector: this.stages.motionVector,
				nrd: this.stages.nrd,
				autoExposure: this.stages.autoExposure,
				compositor: this.stages.compositor
			},
			pipeline: this.pipeline,
			getExposure: () => this.settings.get("exposure") ?? 1,
			getSaturation: () => this.settings.get("saturation") ?? 1,
			getWhiteBalance: () => He(this.settings.get("whiteBalance")),
			getDisplayGain: () => this._displayGain(),
			getPictureCanvas: () => this._pictureCanvas(),
			getColorSpace: () => this.color?.canvasColorSpace ?? "srgb",
			issues: this._issues
		}), this.denoisingManager.setupDenoiser(), this.denoisingManager.setupUpscaler(), this.denoisingManager._syncGBufferStages();
		let e = this.canvas.clientWidth || 1, t = this.canvas.clientHeight || 1;
		this.denoisingManager.setRenderSize(e, t);
	}
	_setupAutoExposureListener() {
		let e = this.stages.autoExposure;
		e && (e.setCompensation(this.settings.get("exposure") ?? 1), this.stages.compositor.setBackdropExposure(this.settings.get("exposure") ?? 1), this.stages.localExposure && (this.stages.localExposure.onChange = () => this._refreshFinished()), e.onChange = () => this._refreshFinished(), this._addTrackedListener(this.cameraManager, N.CAMERA_SWITCHED, () => e.resetHistory()), e.on("autoexposure:updated", ({ exposure: e, autoExposure: t, targetExposure: n, luminance: r }) => {
			this.dispatchEvent({
				type: N.AUTO_EXPOSURE_UPDATED,
				exposure: e,
				autoExposure: t,
				targetExposure: n,
				luminance: r
			});
		}));
	}
	_refreshFinished() {
		this.completion.renderCompleteDispatched && (this._needsDisplayRefresh = !0, this.wake());
	}
	_updateExposure() {
		let e = this.stages.localExposure;
		e?.wantsBuild && this.completion.renderCompleteDispatched && e.build(this.pipeline.context);
		let t = this.stages.autoExposure;
		if (!t?.enabled) return;
		this._noteExposureView();
		let n = this.cameraManager.afScreenPoint;
		t.metering === "spot" && (t.meteringPoint.x !== n.x || t.meteringPoint.y !== n.y) && t.updateParameters({ meteringPoint: n }), t.wantsMetering && this.completion.renderCompleteDispatched && t.meter(this.pipeline.context), t.update() && (this._needsDisplayRefresh = !0);
	}
	_noteExposureView() {
		let { matrixWorld: e, projectionMatrix: t } = this.camera, n = this._exposureView;
		n?.view.equals(e) && n.projection.equals(t) || (this._exposureView = {
			view: e.clone(),
			projection: t.clone()
		}, n && this.stages.autoExposure?.noteViewChanged());
	}
	async _setupOverlayManager() {
		this.overlayManager = new Dc(this.cameraManager.camera), this.overlayManager.setupDefaultHelpers({
			helperScene: this._sceneHelpers,
			meshScene: this.meshScene,
			pipeline: this.pipeline,
			denoisingManager: this.denoisingManager,
			app: this,
			renderWidth: this.denoisingManager?._lastRenderWidth || this.canvas.clientWidth || 1,
			renderHeight: this.denoisingManager?._lastRenderHeight || this.canvas.clientHeight || 1
		}), await this.overlayManager.initViewRenderer({
			device: this.renderer.backend?.device,
			sizeSource: this.canvas
		}), this._container = this._container || this.canvas.parentNode || null, this.overlayManager.mount(this._container);
	}
	_syncControlsAfterLoad() {
		this.cameraManager._alignTarget(), this.cameraManager.controls.saveState(), this.cameraManager.controls.update(), this.cameraManager.walkControls.fitSpeed(this.assetLoader.getSceneScale());
	}
	_recalibrateControlLimits() {
		if (!this.meshScene || !this.cameraManager) return;
		let e = this.getModelBounds();
		if (e.isEmpty()) return;
		let t = Math.max(e.max.x - e.min.x, e.max.y - e.min.y, e.max.z - e.min.z);
		if (!Number.isFinite(t) || t <= 0) return;
		let { camera: n, controls: r } = this.cameraManager, i = n.fov * (Math.PI / 180), a = Math.abs(t / Math.sin(i / 2) / 2);
		this.cameraManager.currentCameraIndex === 0 && (n.near = t / 100, n.far = t * 100, n.updateProjectionMatrix()), this.cameraManager._alignTarget();
		let o = n.position.distanceTo(r.target);
		r.minDistance = Math.min(t / 1e3, o), r.maxDistance = Math.max(a * 10, o * 1.1), r.update();
	}
};
// src/viewer/Headless.js
async function tl(e) {
	let t = await rl(e);
	try {
		return await nl(t, e);
	} finally {
		t.dispose();
	}
}
async function nl(e, { samples: t = void 0, sceneRequest: n = !1, settings: r = null, colorSpace: i = "srgb", allowEarlyRetire: a = !1, denoise: o = !1, onProgress: s = void 0, firstSample: c = 0, steps: l = void 0, onStep: u = void 0, reference: d = void 0, stats: f = !1 } = {}) {
	if (d) {
		ge(d, "captureHeadless: reference");
		let t = e.stages?.pathTracer;
		if (!(d.data instanceof Float32Array) || t && (t.width !== d.width || t.height !== d.height)) throw Error(`captureHeadless: the reference must be linear floats at the render's size${t ? ` (${t.width}×${t.height})` : ""}`);
	}
	let p = n ? bt(e.sceneMetadata?.render, e.stages.pathTracer) : null;
	if (p) {
		e.settings.setMany(p.settings, {
			silent: !0,
			source: pe.SCENE_METADATA
		}), r && e.settings.setMany(r, { silent: !0 });
		let t = e.stages.pathTracer;
		(p.width !== t.width || p.height !== t.height) && (e.setReservedRenderResolution(Math.max(p.width, p.height)), e.setCanvasSize(p.width, p.height));
	}
	t ??= p?.samples ?? 64;
	let m = il(l, t, !!(u || d)), h = e.denoisingManager;
	if (o && h) {
		let { quality: e, tileSize: t } = o === !0 ? {} : o;
		e && (await h.denoiser?.updateQuality(e), h.applyOIDNQuality(e)), t && await h.denoiser?.updateConfiguration({ tileSize: t }), h.finalDenoise || h.applyOIDNEnabled(!0), h._syncGBufferStages();
	}
	let g = !!e.renderer?.backend?.trackTimestamp, _ = f && !g ? e.enableGPUTiming(!0) : g, v = {
		render: 0,
		steps: 0,
		denoise: 0,
		readback: 0
	}, y = d ? [] : void 0, b = async (t) => {
		let n = await e.renderToBuffer({
			colorSpace: "linear",
			source: "accumulation"
		});
		return y.push({
			samples: t,
			...M(n, d)
		}), n;
	}, x = 0;
	for (let n of [...m, t]) {
		let r = performance.now(), o = x === 0;
		if (x = await e.renderFrames(n - x, {
			onProgress: s,
			allowEarlyRetire: a,
			reset: o,
			firstSample: o ? c : 0
		}), v.render += performance.now() - r, x < n || n === t) break;
		let l = performance.now(), f = d ? await b(x) : null;
		u && await u(i === "linear" && f ? f : await e.renderToBuffer({
			colorSpace: i,
			source: "accumulation"
		}), { samples: x }), v.steps += performance.now() - l;
	}
	let S = null;
	if (d) {
		let e = performance.now();
		S = await b(x), v.steps += performance.now() - e;
	}
	if (o) {
		let t = performance.now();
		await e.runFinalDenoise(), v.denoise = performance.now() - t;
	}
	let C = performance.now(), w = !o && i === "linear" && S ? S : await e.renderToBuffer({
		colorSpace: i,
		source: o ? "display" : "accumulation"
	});
	v.readback = performance.now() - C;
	let T = e.getProvenance(), E = f ? {
		scene: e.getStatistics(),
		gpuMemory: e.getMemoryInfo(),
		hostMemory: e.getHostMemoryInfo(),
		convergence: e.getConvergenceStats(),
		kernels: _ ? await e.getKernelGPUTimings() : null
	} : null;
	return f && !g && e.enableGPUTiming(!1), {
		...w,
		samples: x,
		firstSample: T?.render?.firstSample ?? null,
		retiredBy: x < t ? "converged" : "count",
		issues: e.issues,
		adapter: e.adapterInfo,
		provenance: T,
		timings: v,
		...y ? { errors: y } : {},
		...E ? { stats: E } : {}
	};
}
async function rl({ canvas: e, model: t = null, width: n = 1920, height: r = 1080, strict: i = !0, deterministic: a = !0, settings: o = null, storage: s = !1, hostMemoryGB: c = void 0 } = {}) {
	let l = new el(e ?? null, {
		autoResize: !1,
		strict: i,
		storage: s,
		hostMemoryGB: c
	});
	try {
		return l.setReservedRenderResolution(Math.max(n, r)), await l.init(), l.setCanvasSize(n, r), o && l.settings.setMany(o, { silent: !0 }), t && await l.loadModel(t), o && l.settings.setMany(o, { silent: !0 }), a && l.setDeterministicMode(!0), l;
	} catch (e) {
		throw l.dispose(), e;
	}
}
function il(e, t, n) {
	let r = [];
	if (e === void 0) {
		if (n) for (let e = 1, n = 1; e < t; e += n, n = Math.min(n * 2, 64)) r.push(e);
	} else if (Number.isInteger(e) && e > 0) for (let n = e; n < t; n += e) r.push(n);
	else if (Array.isArray(e) && e.every((e) => Number.isInteger(e) && e > 0)) r = e;
	else throw Error(`captureHeadless: steps must be a positive whole number or a list of them, got ${JSON.stringify(e)}`);
	return [...new Set(r)].filter((e) => e < t).sort((e, t) => e - t);
}
// src/viewer/animation/VideoRenderManager.js
var al = rt("video");
function ol(e) {
	let t = new OffscreenCanvas(e.width, e.height);
	return t.getContext("2d").drawImage(e, 0, 0), t;
}
var sl = class {
	constructor(e) {
		this._app = e, this._cancelled = !1, this._rendering = !1;
	}
	async renderAnimation(e = {}) {
		let { clipIndex: t = 0, fps: n = 30, speed: r = 1, samplesPerFrame: i = et.maxSamples, enableOIDN: a = !0, timeline: o = null, startFrame: s = 0, captureFrame: c = !0, onFrame: l, onProgress: u, onComplete: d } = e, f = this._app, p = f.animationManager?.hasAnimations ? f.animationManager.clips[t] : null;
		if (!p && !o?.animates) {
			al.warn(f.animationManager?.hasAnimations ? `VideoRenderManager: Invalid clip index ${t}` : "VideoRenderManager: No animation clips or keyframes"), d?.(!1);
			return;
		}
		let m = p ? p.duration / (r || 1) : o.duration, h = e.totalFrames || Math.ceil(m * n), g = 1 / n;
		if (!(h > 0)) {
			al.warn("VideoRenderManager: No frames to render"), d?.(!1);
			return;
		}
		this._cancelled = !1, this._rendering = !0;
		let _ = this._saveState({ view: !!o });
		f.stopAnimation(), f.configureForMode("production");
		let v = f.stages.autoExposure?.enabled ? f.stages.autoExposure : null;
		v && (v.instant = !1), f.settings.setMany({
			maxSamples: i,
			renderLimitMode: "frames"
		}, {
			silent: !0,
			reset: !1
		}), f.stages.pathTracer?.updateCompletionThreshold?.(), f.cameraManager.controls && (f.cameraManager.controls.enabled = !1);
		try {
			for (let e = Math.max(0, s); e < h && !this._cancelled; e++) {
				let n = e * g * r, i = p ? f.animationManager.seekTo(n, t) : null;
				if (o?.seek(e * g) && (f.cameraManager.resetAutoFocus(), f.cameraManager.updateAutoFocus()), await o?.settled(), i ? (await f.refitBVH(i), f.animationManager.applyPlaced(i)) : f.reset(), f.stopAnimation(), v && f._noteExposureView(), await this._accumulateFrame(f), this._cancelled || (v && (await v.meter(f.pipeline.context), v.advance(e === Math.max(0, s) ? Infinity : g), f._presentDisplay()), a && f.denoisingManager?.finalDenoise && await this._waitForDenoise(f), this._cancelled)) break;
				let d = c ? f.getCanvas() : null;
				if (!c) await l?.(null, e, h);
				else if (d && l) {
					let t = await createImageBitmap(f.color?.canvasColorSpace === "display-p3" ? ol(d) : d);
					await l(t, e, h), t.close();
				}
				let m = {
					frame: e + 1,
					totalFrames: h,
					percent: (e + 1) / h * 100
				};
				u?.(m), f.dispatchEvent({
					type: N.VIDEO_RENDER_PROGRESS,
					...m
				});
			}
		} catch (e) {
			al.error("VideoRenderManager: Render error:", e), this._cancelled = !0;
		} finally {
			this._restoreState(_), this._rendering = !1;
			let e = !this._cancelled;
			d?.(e), f.dispatchEvent({
				type: N.VIDEO_RENDER_COMPLETE,
				success: e
			});
		}
	}
	cancel() {
		this._cancelled = !0;
	}
	get isRendering() {
		return this._rendering;
	}
	async _accumulateFrame(e) {
		let t = e.stages.pathTracer;
		if (t?.isReady) for (; !t.isComplete && !this._cancelled;) {
			let n = t.readbackWait() ?? e.pipeline.compileWait();
			n ? await n : (e.cameraManager.camera.updateMatrixWorld(), re(e.renderer), e.pipeline.render(), t.frameCount % 4 == 0 && (ut({ samples: de(t) }), await new Promise((e) => setTimeout(e, 0))));
		}
	}
	_waitForDenoise(e) {
		return new Promise((t) => {
			let n, r = () => {
				e.removeEventListener(N.DENOISING_END, i), clearTimeout(n);
			}, i = () => {
				r(), t();
			};
			n = setTimeout(() => {
				al.warn("VideoRenderManager: Denoise timed out, skipping"), r(), t();
			}, 3e4), e.addEventListener(N.DENOISING_END, i), e.denoisingManager.onRenderComplete({
				isStillComplete: () => !this._cancelled,
				context: e.pipeline?.context
			});
		});
	}
	_saveState({ view: e }) {
		let t = this._app, n = t.settings.getEffective(), r = [...Object.keys(Xe(et)), "renderLimitMode"];
		return e && r.push("focusDistance"), {
			view: e ? t.cameraManager.captureView() : null,
			settings: r.map((e) => [e, n[e]]),
			renderMode: t.stages.pathTracer?.renderMode?.value,
			controlsEnabled: t.cameraManager.controls?.enabled,
			oidnEnabled: t.denoisingManager?.finalDenoise,
			oidnQuality: t.denoisingManager?.oidnQuality,
			instantExposure: t.stages.autoExposure?.instant,
			holdExposureSamples: t.stages.autoExposure?.holdSamples,
			wasPlaying: t.animationManager?.isPlaying,
			pauseRendering: t.pauseRendering
		};
	}
	_restoreState(e) {
		let t = this._app;
		for (let [n, r] of e.settings) r && t.settings.set(n, r.value, {
			silent: !0,
			reset: !1,
			source: r.source
		});
		t.stages.pathTracer && e.renderMode !== void 0 && t.stages.pathTracer?.setUniform("renderMode", parseInt(e.renderMode)), t.stages.pathTracer?.updateCompletionThreshold?.(), t.cameraManager.controls && (t.cameraManager.controls.enabled = e.controlsEnabled ?? !0), t.denoisingManager?.denoiser && (t.denoisingManager.applyOIDNEnabled(e.oidnEnabled ?? !1), e.oidnQuality && t.denoisingManager.applyOIDNQuality(e.oidnQuality)), t.pauseRendering = e.pauseRendering ?? !1, t.stages.autoExposure && (t.stages.autoExposure.instant = e.instantExposure ?? !1, t.stages.autoExposure.holdSamples = e.holdExposureSamples ?? 0), e.view && t.cameraManager.applyPose(e.view), t.denoisingManager?.setCadenceSuspended(!1), t.animationManager?.stop(), t.reset(), t.wake();
	}
}, cl = /* @__PURE__ */ e({
	NeuralSuperRes: () => yl,
	SR_MAX_INPUT: () => dl,
	SR_SCALE: () => 2,
	presentRGBA8: () => Cl,
	readDenoisedHalf: () => vl,
	releaseDenoisedReader: () => _l,
	renderUpscaled: () => xl
}), ll = 2, ul = rt("neural"), dl = 2048, fl = null;
function pl() {
	if (fl) return fl;
	let { neuralRuntimeUrl: e, neuralAssetBaseUrl: t } = Pt();
	return t ? (globalThis.__NEURAL_ASSET_BASE__ = t, fl = new Promise((t, n) => {
		if (globalThis.NeuralRuntime?.getNativeSR) return t(globalThis.NeuralRuntime.getNativeSR());
		let r = document.createElement("script");
		r.src = e, r.onload = () => {
			let e = globalThis.NeuralRuntime?.getNativeSR;
			if (!e) return n(/* @__PURE__ */ Error("Neural runtime loaded but exposed no super-resolution entry"));
			t(e());
		}, r.onerror = () => n(/* @__PURE__ */ Error(`Failed to load the neural runtime from ${e}`)), document.head.appendChild(r);
	}), fl) : Promise.reject(/* @__PURE__ */ Error("No neural model location: set neuralAssetBaseUrl with configureAssets()"));
}
var ml = "\n@group(0) @binding(0) var src: texture_2d<f32>;\n@group(0) @binding(1) var<storage, read_write> dst: array<u32>;\n\n@compute @workgroup_size(8, 8)\nfn main( @builtin(global_invocation_id) gid: vec3<u32> ) {\n	let size = textureDimensions( src );\n	if ( gid.x >= size.x || gid.y >= size.y ) { return; }\n	let c = textureLoad( src, vec2<i32>( gid.xy ), 0 ).rgb;\n	let a = ( gid.y * size.x + gid.x ) * 2u;\n	dst[ a ] = pack2x16float( c.rg );\n	dst[ a + 1u ] = pack2x16float( vec2<f32>( c.b, 1.0 ) );\n}\n", hl = null;
function gl(e, t, n) {
	if (hl && (hl.device !== e || hl.width !== t || hl.height !== n) && _l(), hl) return hl;
	let r = t * n * 8;
	return hl = {
		device: e,
		width: t,
		height: n,
		storage: e.createBuffer({
			label: "rayzee:neural-sr-pack",
			size: r,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC
		}),
		map: e.createBuffer({
			label: "rayzee:neural-sr-pack-map",
			size: r,
			usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
		}),
		pipeline: e.createComputePipeline({
			label: "rayzee:neural-sr-pack",
			layout: "auto",
			compute: {
				module: e.createShaderModule({
					label: "rayzee:neural-sr-pack",
					code: ml
				}),
				entryPoint: "main"
			}
		})
	}, hl;
}
function _l() {
	hl?.storage.destroy(), hl?.map.destroy(), hl = null;
}
async function vl(e) {
	let t = e?._outGPUTexture;
	if (!t) throw Error("NeuralSuperRes: no denoised frame — enable OIDN and finish a render first");
	let n = e.gpuDevice, { width: r, height: i } = e._outTexSize, a = gl(n, r, i), o = n.createBindGroup({
		layout: a.pipeline.getBindGroupLayout(0),
		entries: [{
			binding: 0,
			resource: t.createView()
		}, {
			binding: 1,
			resource: { buffer: a.storage }
		}]
	}), s = n.createCommandEncoder({ label: "rayzee:neural-sr-pack" }), c = s.beginComputePass();
	c.setPipeline(a.pipeline), c.setBindGroup(0, o), c.dispatchWorkgroups(Math.ceil(r / 8), Math.ceil(i / 8)), c.end(), s.copyBufferToBuffer(a.storage, 0, a.map, 0, r * i * 8), n.queue.submit([s.finish()]), await a.map.mapAsync(GPUMapMode.READ);
	let l = new Uint16Array(a.map.getMappedRange().slice(0));
	return a.map.unmap(), {
		half: l,
		width: r,
		height: i
	};
}
var yl = class e {
	constructor(e, t) {
		this.sr = e, this.canvas = t, this.slot = 0, this._color = null, this._depth = null, this._motion = null, this._toneMapper = null, this.disposed = !1;
	}
	get geometry() {
		return this.sr.geometry;
	}
	get inputWidth() {
		return this.sr.geometry.width;
	}
	get inputHeight() {
		return this.sr.geometry.height;
	}
	get outputWidth() {
		return this.sr.geometry.outputWidth;
	}
	get outputHeight() {
		return this.sr.geometry.outputHeight;
	}
	static async create({ width: t, height: n, onProgress: r = () => {} } = {}) {
		if (!Number.isInteger(t) || !Number.isInteger(n) || t < 1 || n < 1) throw Error("NeuralSuperRes.create: width and height must be positive integers");
		if (t > 2048 || n > 2048) throw Error(`NeuralSuperRes.create: input capped at ${dl}px per side (${dl * 2}px output), got ${t}x${n}. Above that the runtime's history plane exceeds maxTextureDimension2D and it fails later with an unrelated bind-group error.`);
		let i = await pl(), a = document.createElement("canvas");
		a.style.cssText = "position:fixed;left:-10000px;top:0;pointer-events:none", document.body.appendChild(a);
		let o;
		try {
			o = await i.create(a, {
				width: t,
				height: n,
				onProgress: r,
				timestamps: !0,
				nrSettings: null
			});
		} catch (e) {
			throw a.remove(), e;
		}
		let s = new e(o, a);
		return s._allocate(), s;
	}
	_allocate() {
		let e = this.inputWidth, t = this.inputHeight;
		this._color = new Uint16Array(e * t * 4), this._depth = new Float32Array(e * t), this._motion = new Uint16Array(e * t * 2);
	}
	async _run(e) {
		if (this.disposed) throw Error("NeuralSuperRes: disposed");
		let t = this.inputWidth, n = this.inputHeight;
		if (e.width !== t || e.height !== n) throw Error(`NeuralSuperRes: expected a ${t}x${n} source, got ${e.width}x${e.height}`);
		let r = this._color;
		if (!e.half || e.half.length !== r.length) throw Error(`NeuralSuperRes: expected ${r.length} packed halfs from readDenoisedHalf, got ${e.half?.length}`);
		r.set(e.half), this._depth.fill(.5), this._motion.fill(0);
		let i = performance.now(), a = await this.sr.render(this.slot, {
			color: r,
			depth: this._depth,
			motion: this._motion,
			reset: !0,
			jitter: [0, 0]
		});
		return await this.sr.device.queue.onSubmittedWorkDone(), {
			result: a,
			ms: performance.now() - i
		};
	}
	async upscaleToRGBA8(e, t = {}) {
		let { result: n, ms: r } = await this._run(e), { outputWidth: i, outputHeight: a } = this.geometry;
		this._toneMapper ??= new ue(this.sr.device, "rayzee:neural-sr-tonemap"), this._toneMapper.ensureSize(i, a);
		let o = performance.now();
		return {
			rgba8: await this._toneMapper.toRGBA8(n.hdr.buffer ?? n.hdr, {
				exposure: t.exposure ?? 1,
				toneMapping: t.toneMapping ?? 0,
				saturation: t.saturation ?? 1,
				whiteBalance: t.whiteBalance ?? null,
				gain: t.gain,
				flipY: !0
			}),
			width: i,
			height: a,
			ms: r,
			toneMs: performance.now() - o
		};
	}
	dispose() {
		if (!this.disposed) {
			this.disposed = !0, this._toneMapper?.dispose(), this._toneMapper = null, this.canvas.remove();
			try {
				this.sr.destroy();
			} catch (e) {
				ul.warn("super resolution teardown:", e);
			}
		}
	}
};
function bl(e, t, n) {
	return new Promise((r, i) => {
		let a = !1, o = (t, n) => {
			a || (a = !0, e.removeEventListener(N.DENOISING_END, c), clearInterval(l), clearTimeout(u), t ? r() : i(n));
		}, s = !1, c = () => {
			(e.stages?.pathTracer?.frameCount ?? 0) >= t && (s = !0);
		};
		e.addEventListener(N.DENOISING_END, c);
		let l = setInterval(() => {
			s && o(!0);
		}, 200), u = setTimeout(() => o(!1, /* @__PURE__ */ Error("NeuralSuperRes: timed out waiting for the render to finish")), n);
	});
}
async function xl(e, { outputWidth: t, outputHeight: n, samples: r = 64, upscaler: i = null, timeoutMs: a = 6e5, present: o = !0, onProgress: s = () => {} } = {}) {
	if (t % 2 || n % 2) throw Error(`renderUpscaled: output must be divisible by 2, got ${t}x${n}`);
	let c = t / 2, l = n / 2, u = e.stages?.pathTracer, d = {
		width: u?.width,
		height: u?.height,
		maxSamples: e.settings?.get?.("maxSamples"),
		renderLimitMode: e.settings?.get?.("renderLimitMode"),
		finalDenoise: e.denoisingManager?.finalDenoise,
		paused: e.pauseRendering
	}, f = !i, p = i, m = {};
	try {
		if (!p) {
			let e = performance.now();
			s("Loading the super-resolution model"), p = await yl.create({
				width: c,
				height: l,
				onProgress: s
			}), m.load = performance.now() - e;
		} else if (p.inputWidth !== c || p.inputHeight !== l) throw Error(`renderUpscaled: upscaler is ${p.inputWidth}x${p.inputHeight}, need ${c}x${l}`);
		let i = performance.now();
		s(`Tracing ${c}x${l} at ${r} spp`), e.pauseRendering = !1, e.setCanvasSize(c, l), await new Promise((e) => setTimeout(e, 300)), e.denoisingManager.applyOIDNEnabled(!0), e.settings.setMany({
			maxSamples: r,
			renderLimitMode: "frames"
		}, { reset: !1 });
		let u = bl(e, r, a);
		e.reset(), await u, e.pauseRendering = !0, m.render = performance.now() - i, s("Reading the denoised frame");
		let d = performance.now(), f = await vl(e.denoisingManager?.denoiser);
		m.read = performance.now() - d, s(`Upscaling to ${t}x${n}`);
		let h = {
			exposure: e.renderer.toneMappingExposure,
			toneMapping: e.renderer.toneMapping,
			saturation: e.settings.get("saturation") ?? 1,
			whiteBalance: He(e.settings.get("whiteBalance")),
			gain: e._displayGain?.() ?? null
		}, { rgba8: g, width: _, height: v, ms: y, toneMs: b } = await p.upscaleToRGBA8(f, h);
		return m.upscale = y, m.tonemap = b, o && Sl(e.denoisingManager?.upscalerCanvas, g, _, v, e.color?.canvasColorSpace), {
			rgba8: g,
			width: _,
			height: v,
			timings: m,
			upscaler: p
		};
	} catch (e) {
		throw f && p?.dispose(), e;
	} finally {
		d.width && d.height && e.setCanvasSize(d.width, d.height), d.maxSamples !== void 0 && e.settings?.set?.("maxSamples", d.maxSamples), d.renderLimitMode !== void 0 && e.settings?.set?.("renderLimitMode", d.renderLimitMode, { reset: !1 }), d.finalDenoise !== void 0 && e.denoisingManager?.applyOIDNEnabled(d.finalDenoise), e.pauseRendering = d.paused;
	}
}
function Sl(e, t, n, r, i = "srgb") {
	return e ? (e.width = n, e.height = r, e.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(t.buffer ?? t), n, r, { colorSpace: i }), 0, 0), e.style.display = "block", !0) : !1;
}
function Cl(e, t, n, r, i) {
	return Sl(e, t, n, r, i);
}
// src/viewer/picture/NeuralRetouch.js
var wl = /* @__PURE__ */ e({
	NeuralRetouch: () => Pl,
	RETOUCH_COLOR_STRENGTH: () => 0,
	RETOUCH_DEFAULTS: () => Tl,
	RETOUCH_MAX_PIXELS: () => Ol,
	RETOUCH_RANGES: () => kl,
	enhanceFrame: () => Il
}), Tl = Object.freeze({
	enabled: !0,
	intensity: 1,
	localTone: 1,
	localStructure: 1,
	skinStructure: -1,
	autoMask: !0,
	style: 0,
	preset: 0,
	uiCorrection: !1
});
function El(e = {}) {
	let { colorStrength: t = 0, ...n } = e;
	return {
		runtime: {
			...Tl,
			...n
		},
		colorStrength: t
	};
}
var Dl = rt("neural"), Ol = 4194304, kl = Object.freeze({
	intensity: [0, 1],
	localTone: [0, 2],
	localStructure: [0, 2],
	skinStructure: [-1, 2],
	style: [0, 2],
	preset: [0, 3]
}), Al = null;
function jl() {
	if (Al) return Al;
	let { neuralRuntimeUrl: e, neuralAssetBaseUrl: t } = Pt();
	return t ? (globalThis.__NEURAL_ASSET_BASE__ = t, Al = new Promise((t, n) => {
		if (globalThis.NeuralRuntime?.getSrNrChain) return t(globalThis.NeuralRuntime.getSrNrChain());
		let r = document.createElement("script");
		r.src = e, r.onload = () => {
			let e = globalThis.NeuralRuntime?.getSrNrChain;
			if (!e) return n(/* @__PURE__ */ Error("Neural runtime loaded but exposed no retouch entry"));
			t(e());
		}, r.onerror = () => n(/* @__PURE__ */ Error(`Failed to load the neural runtime from ${e}`)), document.head.appendChild(r);
	}), Al) : Promise.reject(/* @__PURE__ */ Error("No neural model location: set neuralAssetBaseUrl with configureAssets()"));
}
var Ml = "\n@group(0) @binding(0) var src: texture_2d<f32>;\n@group(0) @binding(1) var<storage, read_write> dst: array<u32>;\n\n@compute @workgroup_size(8, 8)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\n	let size = textureDimensions(src);\n	if ( gid.x >= size.x || gid.y >= size.y ) { return; }\n	let c = textureLoad(src, vec2<i32>(gid.xy), 0);\n	let r = u32(clamp(c.r, 0.0, 1.0) * 255.0 + 0.5);\n	let g = u32(clamp(c.g, 0.0, 1.0) * 255.0 + 0.5);\n	let b = u32(clamp(c.b, 0.0, 1.0) * 255.0 + 0.5);\n	dst[gid.y * size.x + gid.x] = r | (g << 8u) | (b << 16u) | (255u << 24u);\n}\n", Nl = "\n@group(0) @binding(0) var src: texture_2d<f32>;\n@group(0) @binding(1) var<storage, read_write> dst: array<u32>;\n\n@compute @workgroup_size(8, 8)\nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\n	let size = textureDimensions(src);\n	if ( gid.x >= size.x || gid.y >= size.y ) { return; }\n	let c = textureLoad(src, vec2<i32>(gid.xy), 0);\n	let a = (gid.y * size.x + gid.x) * 2u;\n	dst[a] = pack2x16float(c.rg);\n	dst[a + 1u] = pack2x16float(vec2<f32>(c.b, 1.0));\n}\n", Pl = class e {
	constructor(e, t) {
		this.chain = e, this.canvas = t, this.slot = 0, this.source = null, this.staging = null, this._readbackPipeline = null, this._readbackStorage = null, this._readbackMap = null, this._hdrPipeline = null, this._hdrStorage = null, this._hdrMap = null, this._toneMapper = null, this.disposed = !1;
	}
	get device() {
		return this.chain.device;
	}
	get width() {
		return this.chain.pipeline.geometry.validWidth;
	}
	get height() {
		return this.chain.pipeline.geometry.validHeight;
	}
	static async create({ width: t, height: n, canvas: r = null, settings: i = {}, onProgress: a = () => {} }) {
		if (!Number.isInteger(t) || !Number.isInteger(n) || t < 1 || n < 1) throw Error("NeuralRetouch.create: width and height must be positive integers");
		if (t * n > 4194304) throw Error(`NeuralRetouch.create: ${t}x${n} is ${(t * n / 1e6).toFixed(1)} MP, above the ${(Ol / 1e6).toFixed(1)} MP this pass survives. Past it the run takes minutes and then loses every GPU device in the page.`);
		let o = r ?? document.createElement("canvas");
		r || (o.style.cssText = "position:fixed;left:-10000px;top:0;pointer-events:none");
		let s = await (await jl()).create(o, t, n, a, El(i).runtime), c = new e(s, o);
		return c._allocate(), c;
	}
	_allocate() {
		let { validWidth: e, validHeight: t } = this.chain.pipeline.geometry;
		this.source = this.device.createBuffer({
			label: "rayzee:retouch-source",
			size: e * t * 8,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
		}), this.staging = new Uint16Array(e * t * 4);
		let n = e * t * 4;
		this._readbackStorage = this.device.createBuffer({
			label: "rayzee:retouch-readback",
			size: n,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC
		}), this._readbackMap = this.device.createBuffer({
			label: "rayzee:retouch-readback-map",
			size: n,
			usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
		}), this._readbackPipeline = this.device.createComputePipeline({
			label: "rayzee:retouch-readback",
			layout: "auto",
			compute: {
				module: this.device.createShaderModule({ code: Ml }),
				entryPoint: "main"
			}
		});
		let r = e * t * 8;
		this._hdrStorage = this.device.createBuffer({
			label: "rayzee:retouch-hdr",
			size: r,
			usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC
		}), this._hdrMap = this.device.createBuffer({
			label: "rayzee:retouch-hdr-map",
			size: r,
			usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
		}), this._hdrPipeline = this.device.createComputePipeline({
			label: "rayzee:retouch-hdr",
			layout: "auto",
			compute: {
				module: this.device.createShaderModule({ code: Nl }),
				entryPoint: "main"
			}
		});
	}
	async _packHDR(e, t, n = !1) {
		let r = this.chain.pipeline.slots[this.slot]?.hdrOutput;
		if (!r) throw Error("NeuralRetouch: the runtime has no scene-referred output. Either no frame has been produced yet, or neural-runtime.js was re-vendored without its `rayzee-patch` edits.");
		let i = this.device.createBindGroup({
			layout: this._hdrPipeline.getBindGroupLayout(0),
			entries: [{
				binding: 0,
				resource: r.createView()
			}, {
				binding: 1,
				resource: { buffer: this._hdrStorage }
			}]
		}), a = this.device.createCommandEncoder({ label: "rayzee:retouch-hdr" }), o = a.beginComputePass();
		o.setPipeline(this._hdrPipeline), o.setBindGroup(0, i), o.dispatchWorkgroups(Math.ceil(e / 8), Math.ceil(t / 8)), o.end(), n && a.copyBufferToBuffer(this._hdrStorage, 0, this._hdrMap, 0, e * t * 8), this.device.queue.submit([a.finish()]);
	}
	async readOutputHDR() {
		let { validWidth: e, validHeight: t } = this.chain.pipeline.geometry;
		await this._packHDR(e, t, !0), await this._hdrMap.mapAsync(GPUMapMode.READ);
		let n = new Uint16Array(this._hdrMap.getMappedRange().slice(0));
		return this._hdrMap.unmap(), {
			half: n,
			width: e,
			height: t
		};
	}
	async readOutputToned(e) {
		let { validWidth: t, validHeight: n } = this.chain.pipeline.geometry;
		return await this._packHDR(t, n), this._toneMapper ??= new ue(this.device, "rayzee:retouch-tonemap"), this._toneMapper.ensureSize(t, n), {
			rgba8: await this._toneMapper.toRGBA8(this._hdrStorage, {
				exposure: e.exposure ?? 1,
				toneMapping: e.toneMapping ?? 0,
				saturation: e.saturation ?? 1,
				whiteBalance: e.whiteBalance ?? null,
				gain: e.gain
			}),
			width: t,
			height: n
		};
	}
	async readOutput() {
		let { validWidth: e, validHeight: t } = this.chain.pipeline.geometry, n = this.chain.pipeline.slots[this.slot]?.output;
		if (!n) throw Error("NeuralRetouch.readOutput: the pass has not produced a frame yet");
		let r = this.device.createBindGroup({
			layout: this._readbackPipeline.getBindGroupLayout(0),
			entries: [{
				binding: 0,
				resource: n.createView()
			}, {
				binding: 1,
				resource: { buffer: this._readbackStorage }
			}]
		}), i = this.device.createCommandEncoder({ label: "rayzee:retouch-readback" }), a = i.beginComputePass();
		a.setPipeline(this._readbackPipeline), a.setBindGroup(0, r), a.dispatchWorkgroups(Math.ceil(e / 8), Math.ceil(t / 8)), a.end(), i.copyBufferToBuffer(this._readbackStorage, 0, this._readbackMap, 0, e * t * 4), this.device.queue.submit([i.finish()]), await this._readbackMap.mapAsync(GPUMapMode.READ);
		let o = new Uint8ClampedArray(this._readbackMap.getMappedRange().slice(0));
		return this._readbackMap.unmap(), o;
	}
	dispose() {
		if (!this.disposed) {
			this.disposed = !0, this.source?.destroy(), this._readbackStorage?.destroy(), this._readbackMap?.destroy(), this._hdrStorage?.destroy(), this._hdrMap?.destroy(), this._toneMapper?.dispose();
			try {
				this.chain.destroy();
			} catch (e) {
				Dl.warn("retouch teardown:", e);
			}
		}
	}
}, Fl = 20;
async function Il({ source: e, settings: t = {}, instance: n = null, exposure: r = 1, tone: i = null, onProgress: a = () => {} }) {
	let o = n;
	o && (o.width !== e.width || o.height !== e.height) && (o.dispose(), o = null), o ||= await Pl.create({
		width: e.width,
		height: e.height,
		settings: t,
		onProgress: a
	});
	let { runtime: s, colorStrength: c } = El(t), l = o.staging;
	if (!e.half || e.half.length !== l.length) throw Error(`NeuralRetouch: expected ${l.length} packed halfs, got ${e.half?.length}`);
	l.set(e.half), o.device.queue.writeBuffer(o.source, 0, l), o.chain.pipeline.paperWhite = 1 / Math.min(Math.max(r, 1 / Fl), Fl), o.chain.pipeline.colorStrength = c;
	let u = performance.now(), d = o.device.createCommandEncoder({ label: "rayzee:retouch" });
	await o.chain.encode(d, o.slot, { buffer: o.source }, s, () => {}, { reset: !0 }), o.device.queue.submit([d.finish()]), await o.device.queue.onSubmittedWorkDone();
	let f = i ? await o.readOutputToned(i) : await o.readOutputHDR();
	return {
		instance: o,
		...f,
		ms: performance.now() - u
	};
}
export { pt as ARCHIVE_FORMATS, Aa as AUTO_EXPOSURE_DEFAULTS, Ro as AUTO_FOCUS_DEFAULTS, Nc as AnimationManager, Fn as BVH_LEAF_MARKERS, Wo as CameraManager, Jo as CameraTrack, mn as ColorManagement, tn as DEFAULT_LUT_SIZE, fn as DEFAULT_MAX_EV, ln as DEFAULT_MIN_EV, T as DEFAULT_SUN_PATH, Kn as DEFAULT_VIEW, Jn as DEFAULT_WORKING_SPACE, Fi as DENOISER_DEFAULTS, Ei as DENOISER_STRATEGIES, yt as DOWNLOAD_POLICY, _c as DenoisingManager, _t as DownloadCache, An as ENGINE_AREAS, $e as ENGINE_DEFAULTS, N as EngineEvents, jt as EngineIssueError, Nn as FrameSequence, Zo as GoboManager, ls as IESManager, Je as INTERACTIVE_RENDER_CONFIG, kt as ISSUE_CODES, At as ISSUE_SEVERITY, ho as InteractionManager, Ot as IssueLog, Tt as LEGACY_EVENT_NAMES, Re as LOCAL_EXPOSURE_DEFAULTS, it as LOG_LEVELS, ie as LightManager, nt as Logger, Ze as MATERIAL_DEFAULTS, ot as MATERIAL_VALUE_SOURCE, A as MAX_RESERVABLE_RENDER_SIZE, lt as MAX_SCENE_BYTES, Wn as MAX_TABLE_TRANSFORMS, vt as MemoryLedger, ki as NRD_DEFAULTS, Di as NRD_HIT_DIST_A, Oi as NRD_HIT_DIST_B, Ai as NRD_PRESET_KEYS, ji as NRD_QUALITY_PRESETS, Bn as OCIO_VIEW_BASE, Dc as OverlayManager, et as PRODUCTION_RENDER_CONFIG, el as PathTracerApp, xe as PipelineContext, Tl as RETOUCH_DEFAULTS, Ol as RETOUCH_MAX_PIXELS, kl as RETOUCH_RANGES, se as RayzeeRenderer, oe as RenderPipeline, ae as RenderSettings, k as RenderStage, ct as SAFE_SCENE_BYTES, zc as SCENE_STATE_VERSION, pe as SETTING_SOURCE, v as SKY_DEFAULTS, dl as SR_MAX_INPUT, ll as SR_SCALE, Dn as STORAGE_KIND, ee as StageExecutionMode, Cn as StorageManager, Pn as TRIANGLE_DATA_LAYOUT, Xo as TimelineManager, Lc as TransformManager, at as VERSION, In as VIEW_TRANSFORMS, le as VRAMTracker, sl as VideoRenderManager, Ge as Volume, Ke as VolumeGrid, bn as acquireLock, rn as addAllOcioViews, nn as addOcioView, Hn as addViewTransform, Jt as applyMatrixRGBA8, yn as bakeLut, m as bufferBytes, Xt as buildCanvasView, gn as buildOcioView, Gn as buildToneMapWGSL, gt as cachedObjectURL, un as canvasColorSpaceFor, nl as captureHeadless, j as clearBindingAuditFindings, Zt as clearInputOverrides, M as compareImages, Nt as configureAssets, ze as configurePlatform, zt as convertColor, _n as convertEncodedRGBA8, Yt as convertPixelsF32, rt as createLogger, b as dayOfYearForMonth, xt as deriveAlphaMode, fe as describeAdapter, on as displayCanvasFit, st as estimateSceneBytes, Vt as extractMatrix, mt as extractSceneMetadata, ft as fetchFile, On as fileIdentity, Wt as findNativeLinearSpace, tt as fmt, kn as folderIdentity, Se as fromPortable, Ln as getActiveColorManagement, Pt as getAssetConfig, te as getBindingAuditFindings, Be as getPlatform, Vn as getRegistryVersion, qn as getViewTransform, Bt as hasColorSpace, Gt as hdrViewFor, xn as heldLockNames, En as identityKey, an as isColorManaged, Kt as isDataSpace, dn as isDataTexture, qt as isHdrDisplay, sn as linearToSrgb, pn as listFileRules, $t as listInputOverrides, Rn as listViewTransforms, Ct as localFolder, Qt as makeCpuSampler, Ht as matchingView, vn as measureBakeError, me as mergeRenders, wt as nameFromUrl, Un as onRegistryChange, rl as openHeadless, Sn as openStorage, Mn as openZip, ht as parseSceneMetadata, Dt as probeAddressSpace, jn as readZipDirectory, zn as removeViewTransform, tl as renderHeadless, xl as renderUpscaled, cn as resolveInputSpace, Tn as sameIdentity, Ut as sameToneMapping, Yn as setActiveColorManagement, ve as setBindingAudit, hn as setInputOverride, Rt as srgbToLinear, St as subsurfaceFromDiffuse, x as sunPosition, ce as textureBytes, en as textureInputSpace, E as timeForSunElevation, h as toPortable };
