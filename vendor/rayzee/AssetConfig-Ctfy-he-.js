// src/AssetConfig.js
var e = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/", t = e + "ort.jspi.bundle.min.mjs", n = {
	ortRuntimeUrl: e + "ort.webgpu.bundle.min.mjs",
	ortWasmPaths: e,
	dracoDecoderPath: "https://www.gstatic.com/draco/v1/decoders/",
	ktx2TranscoderPath: "https://cdn.jsdelivr.net/npm/three@0.183.2/examples/jsm/libs/basis/",
	oidnWeightsBaseUrl: "https://assets.rayzee.atulmourya.com/oidn/denoiser-0.0.11/",
	ocioRuntimeFactory: null,
	ocioRuntimeUrl: null,
	ocioWasmUrl: null,
	upscalerModelBaseUrl: "https://huggingface.co/notaneimu/onnx-image-models/resolve/main/",
	neuralRuntimeUrl: "/neural/neural-runtime.js",
	neuralAssetBaseUrl: null,
	cacheNamespace: "rayzee",
	storage: "auto"
}, r = /* @__PURE__ */ new Set();
function i(e) {
	if (e) {
		Object.assign(n, e);
		for (let t of Object.keys(e)) r.add(t);
	}
}
function a(e) {
	return r.has(e);
}
function o() {
	return { ...n };
}
export { a as i, i as n, o as r, t };
