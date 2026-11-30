// src/EngineIssues.js
var e = Object.freeze({
	ADAPTER_SOFTWARE: "adapter.software",
	ADAPTER_UNAVAILABLE: "adapter.unavailable",
	DEVICE_UNAVAILABLE: "device.unavailable",
	WEBGPU_UNAVAILABLE: "webgpu.unavailable",
	ASSET_UNREACHABLE: "asset.unreachable",
	ASSET_AMBIGUOUS_ENTRY: "asset.ambiguous_entry",
	ASSET_ARCHIVE_TOO_LARGE: "asset.archive_too_large",
	ASSET_ENTRY_TOO_LARGE: "asset.entry_too_large",
	ASSET_PARAMETERS_IGNORED: "asset.parameters_ignored",
	TEXTURE_BUILD_FAILED: "texture.build_failed",
	TEXTURE_PROCESSING_FALLBACK: "texture.processing_fallback",
	TEXTURE_LIMIT_EXCEEDED: "texture.limit_exceeded",
	ENVIRONMENT_LOAD_FAILED: "environment.load_failed",
	SETTING_UNKNOWN_KEY: "setting.unknown_key",
	RENDER_SIZE_DECLINED: "render.size_declined",
	STAGE_RENDER_FAILED: "stage.render_failed",
	RENDER_RESERVE_CAPPED: "render.reserve_capped",
	SCENE_MEMORY_BUDGET: "scene.memory_budget",
	EMISSIVE_INSTANCES_COLLAPSED: "emissive.instances_collapsed",
	REFIT_SHARED_GEOMETRY: "refit.shared_geometry",
	VIEW_TRANSFORM_DISPLAY_MISMATCH: "viewTransform.display_mismatch",
	VIEW_TRANSFORM_BAKE_FAILED: "viewTransform.bake_failed",
	COLOR_CONFIG_LOAD_FAILED: "color.config_load_failed",
	STORAGE_UNAVAILABLE: "storage.unavailable",
	STORAGE_QUOTA_EXCEEDED: "storage.quota_exceeded",
	STORAGE_WRITE_FAILED: "storage.write_failed",
	STORAGE_READ_FAILED: "storage.read_failed",
	STORAGE_ENTRY_CORRUPT: "storage.entry_corrupt",
	STORAGE_CACHE_MISMATCH: "storage.cache_mismatch",
	DENOISER_UNAVAILABLE: "denoiser.unavailable",
	DENOISER_NON_FINITE_INPUT: "denoiser.non_finite_input",
	OUTPUT_SOURCE_FALLBACK: "output.source_fallback",
	OUTPUT_TONEMAP_FALLBACK: "output.tonemap_fallback",
	OUTPUT_PASS_UNAVAILABLE: "output.pass_unavailable",
	LIGHT_PLACEHOLDER_SKIPPED: "light.placeholder_skipped",
	CAPABILITY_MISSING: "capability.missing",
	SETTING_IGNORED: "setting.ignored",
	RENDER_NON_FINITE_SAMPLES: "render.non_finite_samples",
	VOLUME_DOWNSAMPLED: "volume.downsampled",
	SEARCH_DISAGREES: "search.disagrees"
}), t = Object.freeze({
	ERROR: "error",
	WARNING: "warning"
}), n = class extends Error {
	constructor(e, t) {
		super(`[${e.code}] ${e.message}`, t), this.name = "EngineIssueError", this.code = e.code, this.detail = e.detail;
	}
}, r = class {
	constructor({ strict: e = !1, onIssue: t = null } = {}) {
		this.strict = e === !0, this._onIssue = t, this._entries = [];
	}
	record(e, r, i = {}, a = t.ERROR) {
		let o = this._add(e, r, i, a);
		if (this.strict && a === t.ERROR) throw new n(o);
		return o;
	}
	fail(e, r, i = {}, a) {
		throw new n(this._add(e, r, i, t.ERROR), a === void 0 ? void 0 : { cause: a });
	}
	_add(e, t, n, r) {
		let i = Object.freeze({
			code: e,
			message: t,
			detail: n,
			severity: r,
			at: Date.now()
		});
		return this._entries.push(i), this._onIssue?.(i), i;
	}
	warn(e, n, r) {
		return this.record(e, n, r, t.WARNING);
	}
	get list() {
		return this._entries.slice();
	}
	get errors() {
		return this._entries.filter((e) => e.severity === t.ERROR);
	}
	clear() {
		this._entries.length = 0;
	}
	detach() {
		this._onIssue = null, this.strict = !1;
	}
};
export { r as i, e as n, t as r, n as t };
