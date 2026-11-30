// src/Logger.js
var e = {
	silent: 0,
	error: 1,
	warn: 2,
	info: 3,
	debug: 4
}, t = "info", n = "rayzeeLogLevel", r = "rayzeeLogNamespaces", i = "color:#7c8494", a = "color:inherit", o = null, s = null, c = null, l = !1, u = !1, d = Object.keys(e);
function f(e) {
	try {
		return globalThis.localStorage?.getItem(e) ?? null;
	} catch {
		return null;
	}
}
function p(e, t) {
	try {
		t === null ? globalThis.localStorage?.removeItem(e) : globalThis.localStorage?.setItem(e, t);
	} catch {}
}
function m() {
	if (o !== null) return o;
	let r = globalThis.__RAYZEE_LOG_LEVEL__;
	return r !== void 0 && r in e ? (o = e[r], o) : (o = e[f(n)] ?? e[t], o);
}
function h() {
	if (s !== null) return s;
	let e = globalThis.__RAYZEE_LOG_NS__ ?? f(r);
	return s = e ? String(e).split(",").map((e) => e.trim()).filter(Boolean) : [], s;
}
function g(t, n) {
	if (n < e.debug) return !0;
	let r = h();
	return r.length === 0 || r.some((e) => t === e || t.startsWith(`${e}:`));
}
var _ = (e) => Array.isArray(e) || Object.getPrototypeOf(e) === Object.prototype || Object.getPrototypeOf(e) === null, v = (e) => {
	let t = e.constructor?.name ?? "Object";
	return ArrayBuffer.isView(e) ? `[${t} ${e.length ?? e.byteLength}]` : typeof e.name == "string" && e.name ? `[${t} ${e.name}]` : `[${t}]`;
};
function y(e, t) {
	if (typeof e != "object" || !e) return typeof e == "bigint" ? String(e) : e;
	if (!_(e)) return v(e);
	if (t.has(e)) return "[circular]";
	t.add(e);
	let n = Array.isArray(e) ? e.map((e) => y(e, t)) : Object.fromEntries(Object.entries(e).map(([e, n]) => [e, y(n, t)]));
	return t.delete(e), n;
}
function b(e) {
	if (typeof e != "object" || !e) return String(e);
	if (typeof e.message == "string" && (e instanceof Error || !_(e))) {
		let t = `${e.name || e.constructor?.name || "Error"}: ${e.message}`, n = typeof e.stack == "string" ? e.stack : "";
		return n.startsWith(t) ? n : n ? `${t}\n${n}` : t;
	}
	return _(e) ? JSON.stringify(y(e, /* @__PURE__ */ new Set())) : v(e);
}
function x(t, n, r) {
	if (t > m() || !g(n, t)) return;
	if (c && !l) {
		l = !0;
		try {
			c({
				level: d[t],
				namespace: n,
				message: r.map(b).join(" "),
				args: r
			});
			return;
		} catch (e) {
			u || console.error("[log] the host's sink threw; printing its lines here", e), u = !0;
		} finally {
			l = !1;
		}
	}
	let o = t === e.error ? console.error : t === e.warn ? console.warn : console.log, s = `[${n}]`;
	typeof r[0] == "string" ? o(`%c${s}%c ${r[0]}`, i, a, ...r.slice(1)) : o(`%c${s}`, i, ...r);
}
var S = {
	n: (e) => Number(e).toLocaleString("en-US"),
	ms: (e) => e < 10 ? `${Number(e).toFixed(1)} ms` : `${Math.round(e)} ms`,
	mb: (e) => {
		let t = e / 1048576;
		return t < 10 ? `${t.toFixed(1)} MB` : `${Math.round(t)} MB`;
	},
	px: (e, t) => `${e}×${t}`,
	count: (e, t, n = `${t}s`) => `${S.n(e)} ${Number(e) === 1 ? t : n}`,
	list: (e) => e.filter(Boolean).join(" · ")
}, C = {
	levels: e,
	setLevel(r) {
		return r in e ? (globalThis.__RAYZEE_LOG_LEVEL__ = r, o = e[r], p(n, r === t ? null : r), r) : (console.warn(`[log] unknown level '${r}' — expected one of ${Object.keys(e).join(", ")}`), this.getLevel());
	},
	getLevel() {
		let t = m();
		return Object.keys(e).find((n) => e[n] === t);
	},
	isEnabled(t) {
		return (e[t] ?? e.debug) <= m();
	},
	only(...e) {
		let t = e.flat().filter(Boolean);
		return s = t, globalThis.__RAYZEE_LOG_NS__ = t.join(","), p(r, t.length ? t.join(",") : null), t.length && this.setLevel("debug"), t;
	},
	setSink(e) {
		if (e !== null && typeof e != "function") throw TypeError("Logger.setSink: a function or null");
		c = e, u = !1;
	},
	refresh() {
		return o = null, s = null, this.getLevel();
	}
};
function w(t) {
	return {
		namespace: t,
		error: (...n) => x(e.error, t, n),
		warn: (...n) => x(e.warn, t, n),
		info: (...n) => x(e.info, t, n),
		debug: (...n) => x(e.debug, t, n),
		isEnabled: (e) => C.isEnabled(e),
		summary(n, r = []) {
			let o = r.filter(Boolean);
			o.length === 0 || !console.groupCollapsed || c ? (x(e.info, t, [n]), o.forEach((n) => x(e.debug, t, [n]))) : e.info > m() || ((m() >= e.debug && console.group ? console.group : console.groupCollapsed)(`%c[${t}]%c ${n}`, i, a), o.forEach((e) => console.log(e)), console.groupEnd());
		}
	};
}
var T = /* @__PURE__ */ new Set();
function E(e, t, ...n) {
	T.has(t) || (T.add(t), e.warn(...n));
}
function D(e, t) {
	let n = console.warn;
	console.warn = (t, ...r) => {
		String(t).includes(e) || n(t, ...r);
	};
	try {
		return t();
	} finally {
		console.warn = n;
	}
}
function O() {
	return C.getLevel();
}
export { E as a, S as i, C as n, D as o, w as r, O as s, e as t };
