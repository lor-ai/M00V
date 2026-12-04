#!/usr/bin/env node
/**
 * M00V_PROXY_MCP — stdio MCP for managing M00V proxy lifecycle and tool loading.
 *
 * Ported from BIOSYS-PROXY. ZERO DEPENDENCIES. Hand-rolled JSON-RPC over stdio.
 *
 * Tools:
 *   m00v-proxy_launch          start proxy if not running
 *   m00v-proxy_stop            stop proxy
 *   m00v-proxy_restart         stop + start + wait for children
 *   m00v-proxy_reconnect       restart (alias)
 *   m00v-proxy_toolsListActive list tools currently in active config
 *   m00v-proxy_toolsListAvail  list all tools in master config
 *   m00v-proxy_toolLoad        copy tool from master → active, restart, measure loadTime
 *   m00v-proxy_toolUnload      remove tool from active, restart
 *   m00v-proxy_toolFind        filter master tools by name/category/tag/keywords
 *   m00v-proxy_toolsetList     list saved toolsets with counts + descriptions + loadTimeTotal
 *   m00v-proxy_toolsetLoad     merge toolset into active, restart, measure + record loadTimeTotal
 *   m00v-proxy_toolsetUnload   remove toolset tools from active, restart
 *   m00v-proxy_toolsetCreate   create new toolset JSON from an explicit list of master tools
 *   m00v-proxy_toolsetSave     snapshot current active config as a new toolset
 *   m00v-proxy_toolsetFind     filter toolsets by name/category/tag/keywords
 *
 * Config files (all in PROXY_DIR):
 *   M00V_PROXY_MCP_MASTER-CONFIG.json   master — all known tools, never modified at runtime
 *                                       (except loadTime auto-writes)
 *   M00V_PROXY_TOOLS-CONFIG.json        active — what the proxy loads on start
 *   M00V_PROXY_TOOLSET-CONFIGS/         saved toolsets (M00V_PROXY_TOOLSET-{name}.json)
 */

"use strict";

const { exec } = require("child_process");
const http = require("http");
const path = require("path");
const fs = require("fs");
const readline = require("readline");

// ── Paths ────────────────────────────────────────────────────────────────────

const PROXY_PORT     = 5180;
const PROXY_DIR      = path.resolve(__dirname);
const PROXY_LOG_DIR  = path.join(PROXY_DIR, "M00V_PROXY_LOGS");
const PROXY_LOG      = path.join(PROXY_LOG_DIR, "proxy.log");
const PID_FILE       = path.join(PROXY_LOG_DIR, "proxy.pid");
const MASTER_CONFIG  = path.join(PROXY_DIR, "M00V_PROXY_MCP_MASTER-CONFIG.json");
const ACTIVE_CONFIG  = path.join(PROXY_DIR, "M00V_PROXY_TOOLS-CONFIG.json");
const TOOLSET_DIR    = path.join(PROXY_DIR, "M00V_PROXY_TOOLSET-CONFIGS");

const STARTUP_TIMEOUT_MS  = 60000;
const SHUTDOWN_TIMEOUT_MS = 5000;
const POLL_MS             = 500;

const CATEGORIES = [
  "reconstruct", "depth", "segment", "3dgs-segment",
  "scene", "per-object", "identification", "cad", "meta"
];

// ── Health check ─────────────────────────────────────────────────────────────

function isProxyUp() {
  return new Promise((resolve) => {
    const req = http.request(
      { host: "127.0.0.1", port: PROXY_PORT, path: "/health", method: "GET", timeout: 1000 },
      (res) => { res.destroy(); resolve(true); }
    );
    req.on("error", () => resolve(false));
    req.on("timeout", () => { req.destroy(); resolve(false); });
    req.end();
  });
}

async function waitFor(condition, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await condition()) return true;
    await new Promise(r => setTimeout(r, POLL_MS));
  }
  return false;
}

// ── Proxy control ─────────────────────────────────────────────────────────────

function ensureLogDir() {
  if (!fs.existsSync(PROXY_LOG_DIR)) fs.mkdirSync(PROXY_LOG_DIR, { recursive: true });
}

function spawnProxy() {
  ensureLogDir();
  const out = fs.openSync(PROXY_LOG, "a");
  const { spawn } = require("child_process");
  const child = spawn("npm", ["start"], {
    detached: true,
    stdio: ["ignore", out, out],
    cwd: PROXY_DIR,
  });
  child.unref();
  fs.writeFileSync(PID_FILE, String(child.pid));
  return child.pid;
}

function killProxy() {
  return new Promise((resolve) => {
    if (fs.existsSync(PID_FILE)) {
      const pid = fs.readFileSync(PID_FILE, "utf8").trim();
      exec(`kill -TERM -- -${pid} 2>/dev/null || kill ${pid} 2>/dev/null`, () => {
        try { fs.unlinkSync(PID_FILE); } catch {}
        resolve();
      });
      return;
    }
    exec(`fuser -k ${PROXY_PORT}/tcp 2>/dev/null`, () => resolve());
  });
}

async function stopProxy() {
  if (!(await isProxyUp())) return "already stopped";
  await killProxy();
  const down = await waitFor(async () => !(await isProxyUp()), SHUTDOWN_TIMEOUT_MS);
  return down ? "stopped" : "stop timed out";
}

async function startProxy() {
  if (await isProxyUp()) return "already running";
  spawnProxy();
  const up = await waitFor(isProxyUp, STARTUP_TIMEOUT_MS);
  return up ? "started" : "start timed out — check " + PROXY_LOG;
}

// ── Config helpers ────────────────────────────────────────────────────────────

function readConfig(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (e) {
    throw new Error(`Cannot read ${path.basename(filePath)}: ${e.message}`);
  }
}

function writeConfig(filePath, config) {
  fs.writeFileSync(filePath, JSON.stringify(config, null, 2) + "\n");
}

function toolSummary(name, cfg) {
  const desc = cfg.description || "";
  const cat  = cfg.category ? `[${cfg.category}]` : "";
  const lt   = Number.isFinite(cfg.loadTime) ? `~${cfg.loadTime}ms` : "";
  const rdy  = cfg.ready ? "✓" : "○";
  const suffix = [rdy, cat, lt].filter(Boolean).join(" ");
  if (desc) return `${name} ${suffix ? suffix + " " : ""}— ${desc}`.trim();
  const cmd = [cfg.command, ...(cfg.args || [])].join(" ");
  return `${name}: ${cmd.slice(0, 80)}${cmd.length > 80 ? "…" : ""}`;
}

// ── LoadTime auto-measurement ─────────────────────────────────────────────────

function postProxyJsonRpc(body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request(
      {
        host: "127.0.0.1",
        port: PROXY_PORT,
        path: "/mcp",
        method: "POST",
        headers: {
          "content-type": "application/json",
          "accept": "application/json, text/event-stream",
          "content-length": Buffer.byteLength(data),
        },
        timeout: 3000,
      },
      (res) => {
        let buf = "";
        res.on("data", (chunk) => { buf += chunk; });
        res.on("end", () => resolve({ status: res.statusCode, body: buf, headers: res.headers }));
      }
    );
    req.on("error", (e) => reject(e));
    req.on("timeout", () => { req.destroy(new Error("proxy POST timeout")); });
    req.write(data);
    req.end();
  });
}

function parseSseOrJson(raw) {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) {
    try { return JSON.parse(trimmed); } catch { return null; }
  }
  for (const line of raw.split(/\r?\n/)) {
    if (line.startsWith("data:")) {
      const payload = line.slice(5).trim();
      if (payload && payload !== "[DONE]") {
        try { return JSON.parse(payload); } catch { return null; }
      }
    }
  }
  return null;
}

async function fetchProxyToolNames() {
  try {
    const res = await postProxyJsonRpc({ jsonrpc: "2.0", id: 1, method: "tools/list" });
    const obj = parseSseOrJson(res.body);
    const tools = obj?.result?.tools;
    if (!Array.isArray(tools)) return null;
    return tools.map(t => t.name).filter(Boolean);
  } catch {
    return null;
  }
}

async function waitForServers(expectedServers, timeoutMs = STARTUP_TIMEOUT_MS) {
  const t0 = Date.now();
  const measurements = {};
  const expected = new Set(expectedServers);
  const prefixes = expectedServers.slice().sort((a, b) => b.length - a.length);

  while (Date.now() - t0 < timeoutMs) {
    const names = await fetchProxyToolNames();
    if (names) {
      for (const toolName of names) {
        for (const sv of prefixes) {
          if (toolName.startsWith(sv + "_") && expected.has(sv) && !(sv in measurements)) {
            measurements[sv] = Date.now() - t0;
            break;
          }
        }
      }
      if (expectedServers.every(s => s in measurements)) break;
    }
    await new Promise(r => setTimeout(r, POLL_MS));
  }

  const missing = expectedServers.filter(s => !(s in measurements));
  return { measurements, missing, timedOut: missing.length > 0 };
}

function writeLoadTimes(measurements) {
  if (!measurements || Object.keys(measurements).length === 0) return;
  for (const cfgPath of [MASTER_CONFIG, ACTIVE_CONFIG]) {
    let cfg;
    try { cfg = readConfig(cfgPath); } catch { continue; }
    if (!cfg.mcpServers) continue;
    let changed = false;
    for (const [server, ms] of Object.entries(measurements)) {
      if (cfg.mcpServers[server]) {
        cfg.mcpServers[server].loadTime = ms;
        changed = true;
      }
    }
    if (changed) writeConfig(cfgPath, cfg);
  }
}

function recomputeToolsetTotal(toolsetFilePath, measurements) {
  if (!fs.existsSync(toolsetFilePath)) return;
  const ts = readConfig(toolsetFilePath);
  const servers = ts.mcpServers || {};
  const master = readConfig(MASTER_CONFIG).mcpServers || {};
  let total = 0;
  let partial = false;
  for (const name of Object.keys(servers)) {
    const lt = (measurements && measurements[name]) ??
               servers[name]?.loadTime ??
               master[name]?.loadTime;
    if (Number.isFinite(lt)) total += lt;
    else partial = true;
  }
  ts.loadTimeTotal = total;
  ts.loadTimeTotalPartial = partial;
  ts.lastMeasured = new Date().toISOString();
  writeConfig(toolsetFilePath, ts);
}

async function restartAndMeasure(contextLabel, toolsetFilePath = null) {
  const active = readConfig(ACTIVE_CONFIG);
  const expected = Object.keys(active.mcpServers || {});
  const stopResult = await stopProxy();
  const startResult = await startProxy();
  if (!startResult.startsWith("started") && !startResult.startsWith("already")) {
    return `${contextLabel}\nProxy: ${stopResult} → ${startResult}`;
  }

  const { measurements, missing, timedOut } = await waitForServers(expected);
  writeLoadTimes(measurements);
  if (toolsetFilePath) recomputeToolsetTotal(toolsetFilePath, measurements);

  const okCount = Object.keys(measurements).length;
  const lines = [
    contextLabel,
    `Proxy: ${stopResult} → ${startResult}`,
    `Children ready: ${okCount}/${expected.length}`,
  ];
  if (okCount > 0) {
    const pairs = Object.entries(measurements)
      .sort((a, b) => a[1] - b[1])
      .map(([s, ms]) => `${s}=${ms}ms`);
    lines.push(`Measured: ${pairs.join(", ")}`);
  }
  if (timedOut) lines.push(`TIMEOUT — missing: ${missing.join(", ")}`);
  return lines.join("\n");
}

// ── Tool implementations ──────────────────────────────────────────────────────

async function toolsListActive() {
  const config = readConfig(ACTIVE_CONFIG);
  const servers = config.mcpServers || {};
  const names = Object.keys(servers);
  if (names.length === 0) return "Active config is empty — no tools loaded.";
  return `Active tools (${names.length}):\n` + names.map(n => "  • " + toolSummary(n, servers[n])).join("\n");
}

async function toolsListAvail() {
  const config = readConfig(MASTER_CONFIG);
  const servers = config.mcpServers || {};
  const active  = readConfig(ACTIVE_CONFIG).mcpServers || {};
  const names = Object.keys(servers);
  return `Available tools (${names.length}):\n` +
    names.map(n => `  ${active[n] ? "●" : "○"} ${toolSummary(n, servers[n])}`).join("\n") +
    "\n\n● = loaded   ○ = available but not loaded   ✓ = ready   ○ = needs setup";
}

async function toolLoad(toolName) {
  const master = readConfig(MASTER_CONFIG);
  const masterServers = master.mcpServers || {};
  if (!masterServers[toolName]) {
    const available = Object.keys(masterServers).join(", ");
    return `Tool '${toolName}' not found in master config.\nAvailable: ${available}`;
  }
  const active = readConfig(ACTIVE_CONFIG);
  if (!active.mcpServers) active.mcpServers = {};
  if (active.mcpServers[toolName]) {
    return `Tool '${toolName}' is already in the active config.`;
  }
  active.mcpServers[toolName] = masterServers[toolName];
  writeConfig(ACTIVE_CONFIG, active);
  return await restartAndMeasure(`Loaded '${toolName}' into active config.`);
}

async function toolUnload(toolName) {
  const active = readConfig(ACTIVE_CONFIG);
  const servers = active.mcpServers || {};
  if (!servers[toolName]) {
    return `Tool '${toolName}' is not in the active config.`;
  }
  delete servers[toolName];
  active.mcpServers = servers;
  writeConfig(ACTIVE_CONFIG, active);
  return await restartAndMeasure(`Unloaded '${toolName}' from active config.`);
}

// ── Find: AND-filter ──────────────────────────────────────────────────────────

function matchTool(entryName, entry, q) {
  if (q.name && !entryName.toLowerCase().includes(q.name.toLowerCase())) return false;
  if (q.category && entry.category !== q.category) return false;
  if (q.tag) {
    const tags = (entry.tags || []).map(t => t.toLowerCase());
    if (!tags.includes(q.tag.toLowerCase())) return false;
  }
  if (q.keywords) {
    const hay = [entryName, entry.description || "", (entry.tags || []).join(" "), entry.category || ""]
      .join(" ").toLowerCase();
    if (!hay.includes(q.keywords.toLowerCase())) return false;
  }
  return true;
}

function matchToolset(ts, q) {
  const memberNames = Object.keys(ts.mcpServers || {});
  if (q.name) {
    const needle = q.name.toLowerCase();
    const nameHit = (ts.toolsetName || "").toLowerCase().includes(needle);
    const memberHit = memberNames.some(n => n.toLowerCase().includes(needle));
    if (!nameHit && !memberHit) return false;
  }
  if (q.category && ts.category !== q.category) return false;
  if (q.tag) {
    const tags = (ts.tags || []).map(t => t.toLowerCase());
    if (!tags.includes(q.tag.toLowerCase())) return false;
  }
  if (q.keywords) {
    const hay = [
      ts.toolsetName || "",
      ts.description || "",
      (ts.tags || []).join(" "),
      ts.category || "",
      memberNames.join(" "),
    ].join(" ").toLowerCase();
    if (!hay.includes(q.keywords.toLowerCase())) return false;
  }
  return true;
}

async function toolFind(q) {
  if (q.category && !CATEGORIES.includes(q.category))
    return `Invalid category '${q.category}'. Valid: ${CATEGORIES.join(", ")}`;
  const master = readConfig(MASTER_CONFIG).mcpServers || {};
  const hits = [];
  for (const [name, entry] of Object.entries(master)) {
    if (matchTool(name, entry, q)) {
      hits.push({
        name,
        category: entry.category || null,
        tags: entry.tags || [],
        description: entry.description || "",
        loadTime: Number.isFinite(entry.loadTime) ? entry.loadTime : null,
        ready: !!entry.ready,
        cardId: entry.cardId || null,
      });
    }
  }
  if (hits.length === 0) return "No tools matched.";
  const lines = hits.map(h => {
    const lt = h.loadTime != null ? ` ~${h.loadTime}ms` : "";
    const rdy = h.ready ? " ✓" : "";
    return `  • ${h.name} [${h.category || "?"}]${rdy}${lt} — ${h.description}\n    card: ${h.cardId || "?"} | tags: ${h.tags.join(", ") || "(none)"}`;
  });
  return `Matched ${hits.length} tool(s):\n${lines.join("\n")}`;
}

async function toolsetFind(q) {
  if (q.category && !CATEGORIES.includes(q.category))
    return `Invalid category '${q.category}'. Valid: ${CATEGORIES.join(", ")}`;
  const names = listToolsets();
  const hits = [];
  for (const name of names) {
    let ts;
    try { ts = readConfig(toolsetPath(name)); } catch { continue; }
    if (matchToolset(ts, q)) {
      hits.push({
        name: ts.toolsetName || name,
        category: ts.category || null,
        tags: ts.tags || [],
        description: ts.description || "",
        memberCount: Object.keys(ts.mcpServers || {}).length,
        loadTimeTotal: Number.isFinite(ts.loadTimeTotal) ? ts.loadTimeTotal : null,
        loadTimeTotalPartial: !!ts.loadTimeTotalPartial,
      });
    }
  }
  if (hits.length === 0) return "No toolsets matched.";
  const lines = hits.map(h => {
    const lt = h.loadTimeTotal != null
      ? ` ~${h.loadTimeTotal}ms${h.loadTimeTotalPartial ? " (partial)" : ""}`
      : "";
    return `  • ${h.name} [${h.category || "?"}] (${h.memberCount} tools${lt}) — ${h.description}\n    tags: ${h.tags.join(", ") || "(none)"}`;
  });
  return `Matched ${hits.length} toolset(s):\n${lines.join("\n")}`;
}

// ── Toolset helpers ───────────────────────────────────────────────────────────

function toolsetPath(name) {
  return path.join(TOOLSET_DIR, `M00V_PROXY_TOOLSET-${name}.json`);
}

function listToolsets() {
  if (!fs.existsSync(TOOLSET_DIR)) return [];
  return fs.readdirSync(TOOLSET_DIR)
    .filter(f => f.startsWith("M00V_PROXY_TOOLSET-") && f.endsWith(".json"))
    .map(f => f.replace(/^M00V_PROXY_TOOLSET-/, "").replace(/\.json$/, ""));
}

async function toolsetLoad(name) {
  const p = toolsetPath(name);
  if (!fs.existsSync(p)) {
    const avail = listToolsets();
    return `Toolset '${name}' not found.\nAvailable: ${avail.join(", ") || "(none)"}`;
  }
  const toolset = readConfig(p);
  if (!toolset.mcpServers) return `Toolset '${name}' has no mcpServers field.`;
  const active = readConfig(ACTIVE_CONFIG);
  active.mcpServers = Object.assign({}, active.mcpServers || {}, toolset.mcpServers);
  writeConfig(ACTIVE_CONFIG, active);
  const desc = toolset.description ? ` (${toolset.description})` : "";
  const header = `Loaded toolset '${name}'${desc} — ${Object.keys(toolset.mcpServers).length} tools merged.`;
  return await restartAndMeasure(header, p);
}

async function toolsetUnload(name) {
  const p = toolsetPath(name);
  if (!fs.existsSync(p)) {
    const avail = listToolsets();
    return `Toolset '${name}' not found.\nAvailable: ${avail.join(", ") || "(none)"}`;
  }
  const toolset = readConfig(p);
  if (!toolset.mcpServers) return `Toolset '${name}' has no mcpServers field.`;
  const active = readConfig(ACTIVE_CONFIG);
  const removed = [];
  for (const key of Object.keys(toolset.mcpServers)) {
    if (active.mcpServers && active.mcpServers[key]) {
      delete active.mcpServers[key];
      removed.push(key);
    }
  }
  if (removed.length === 0) return `No tools from toolset '${name}' were active — nothing removed.`;
  writeConfig(ACTIVE_CONFIG, active);
  return await restartAndMeasure(`Unloaded toolset '${name}' — removed ${removed.length} tools: ${removed.join(", ")}.`);
}

async function toolsetCreate(name, description, toolNames) {
  if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(name))
    return `Invalid name '${name}' — must be alphanumeric with optional hyphens.`;
  const p = toolsetPath(name);
  if (fs.existsSync(p))
    return `Toolset '${name}' already exists at ${p}. Delete it first or choose a different name.`;
  const master = readConfig(MASTER_CONFIG);
  const masterServers = master.mcpServers || {};
  const selected = {};
  const missing = [];
  let sum = 0;
  let partial = false;
  for (const t of toolNames) {
    if (masterServers[t]) {
      selected[t] = masterServers[t];
      const lt = masterServers[t].loadTime;
      if (Number.isFinite(lt)) sum += lt;
      else partial = true;
    } else {
      missing.push(t);
    }
  }
  if (Object.keys(selected).length === 0)
    return `No valid tools selected. Available: ${Object.keys(masterServers).join(", ")}`;
  if (!fs.existsSync(TOOLSET_DIR)) fs.mkdirSync(TOOLSET_DIR, { recursive: true });
  const toolset = {
    toolsetName: name,
    description,
    category: null,
    tags: [],
    loadTimeTotal: sum,
    loadTimeTotalPartial: partial,
    lastMeasured: null,
    mcpServers: selected,
  };
  writeConfig(p, toolset);
  const warn = missing.length ? `\nWarning — not found in master: ${missing.join(", ")}` : "";
  return `Created toolset '${name}' with ${Object.keys(selected).length} tools at:\n${p}${warn}`;
}

async function toolsetSave(name, description, category, tags) {
  if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(name))
    return `Invalid name '${name}' — must be alphanumeric with optional hyphens.`;
  const p = toolsetPath(name);
  if (fs.existsSync(p))
    return `Toolset '${name}' already exists at ${p}. Delete it first or choose a different name.`;
  const active = readConfig(ACTIVE_CONFIG);
  const servers = active.mcpServers || {};
  const names = Object.keys(servers);
  if (names.length === 0) return "Active config is empty — nothing to save.";
  const master = readConfig(MASTER_CONFIG).mcpServers || {};
  let sum = 0, partial = false;
  for (const n of names) {
    const lt = servers[n]?.loadTime ?? master[n]?.loadTime;
    if (Number.isFinite(lt)) sum += lt;
    else partial = true;
  }
  const toolset = {
    toolsetName: name,
    description,
    category: category || null,
    tags: Array.isArray(tags) ? tags : [],
    loadTimeTotal: sum,
    loadTimeTotalPartial: partial,
    lastMeasured: null,
    mcpServers: servers,
  };
  if (!fs.existsSync(TOOLSET_DIR)) fs.mkdirSync(TOOLSET_DIR, { recursive: true });
  writeConfig(p, toolset);
  return `Saved current active tools as toolset '${name}' (${names.length} tools, ~${sum}ms${partial ? " partial" : ""}) at:\n${p}`;
}

async function toolsetList() {
  const names = listToolsets();
  if (names.length === 0) return "No toolsets found in " + TOOLSET_DIR;
  const lines = names.map(name => {
    try {
      const cfg = readConfig(toolsetPath(name));
      const count = Object.keys(cfg.mcpServers || {}).length;
      const desc = cfg.description || "";
      const cat = cfg.category ? `[${cfg.category}]` : "";
      const lt = Number.isFinite(cfg.loadTimeTotal)
        ? ` ~${cfg.loadTimeTotal}ms${cfg.loadTimeTotalPartial ? "(p)" : ""}`
        : "";
      return `  • ${name} ${cat} (${count} tools${lt})${desc ? " — " + desc : ""}`.replace(/  +/g, " ");
    } catch {
      return `  • ${name} (unreadable)`;
    }
  });
  return `Toolsets (${names.length}):\n${lines.join("\n")}\n\nDir: ${TOOLSET_DIR}`;
}

// ── MCP protocol ──────────────────────────────────────────────────────────────

const FIND_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string", description: "Substring match on tool/server name (case-insensitive). Optional." },
    category: { type: "string", enum: CATEGORIES, description: "Exact category match. Optional." },
    tag: { type: "string", description: "Exact tag match (case-insensitive). Optional." },
    keywords: { type: "string", description: "Free-text substring across name+description+tags+category. Optional." },
  },
  required: [],
};

const TOOLS = [
  {
    name: "m00v-proxy_launch",
    description: "Start M00V proxy if not already running. Loads M00V_PROXY_TOOLS-CONFIG.json.",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "m00v-proxy_stop",
    description: "Stop the M00V proxy process.",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "m00v-proxy_restart",
    description: "Stop then start M00V proxy (full restart); blocks until children are ready or timeout.",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "m00v-proxy_reconnect",
    description: "Alias for restart.",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "m00v-proxy_toolsListActive",
    description: "List tools currently loaded in M00V_PROXY_TOOLS-CONFIG.json.",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "m00v-proxy_toolsListAvail",
    description: "List all 73 CV/ML tools in master config. Marks which are active and which are ready to run.",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "m00v-proxy_toolLoad",
    description: "Copy a tool from master config into active config, restart proxy, record loadTime. Tool name matches cardId in the DECK.",
    inputSchema: {
      type: "object",
      properties: { tool: { type: "string", description: "Tool name (key in mcpServers, e.g. 'vggt', 'depthpro2')" } },
      required: ["tool"],
    },
  },
  {
    name: "m00v-proxy_toolUnload",
    description: "Remove a tool from active config and restart proxy.",
    inputSchema: {
      type: "object",
      properties: { tool: { type: "string", description: "Tool name to unload" } },
      required: ["tool"],
    },
  },
  {
    name: "m00v-proxy_toolFind",
    description: "Filter master tools by name / category / tag / keywords. Categories: reconstruct, depth, segment, 3dgs-segment, scene, per-object, identification, cad, meta.",
    inputSchema: FIND_SCHEMA,
  },
  {
    name: "m00v-proxy_toolsetList",
    description: "List all saved toolset presets with tool counts and loadTimeTotal.",
    inputSchema: { type: "object", properties: {}, required: [] },
  },
  {
    name: "m00v-proxy_toolsetLoad",
    description: "Merge a saved toolset into active config, restart, measure loadTimes.",
    inputSchema: {
      type: "object",
      properties: { toolset: { type: "string", description: "Toolset name (filename part after 'TOOLSET-', without .json)" } },
      required: ["toolset"],
    },
  },
  {
    name: "m00v-proxy_toolsetUnload",
    description: "Remove a toolset's tools from active config and restart.",
    inputSchema: {
      type: "object",
      properties: { toolset: { type: "string", description: "Toolset name to unload" } },
      required: ["toolset"],
    },
  },
  {
    name: "m00v-proxy_toolsetCreate",
    description: "Create a new toolset from tools in master config.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Toolset name (e.g. depthStack, fullRecon)" },
        description: { type: "string", description: "Short description" },
        tools: {
          type: "array",
          items: { type: "string" },
          description: "List of tool names from master config",
        },
      },
      required: ["name", "description", "tools"],
    },
  },
  {
    name: "m00v-proxy_toolsetSave",
    description: "Snapshot currently-loaded active config as a new toolset file.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Toolset name" },
        description: { type: "string", description: "Short description" },
        category: { type: "string", enum: CATEGORIES, description: "Optional category." },
        tags: { type: "array", items: { type: "string" }, description: "Optional tags." },
      },
      required: ["name", "description"],
    },
  },
  {
    name: "m00v-proxy_toolsetFind",
    description: "Filter saved toolsets by name / category / tag / keywords.",
    inputSchema: FIND_SCHEMA,
  },
];

function respond(id, result) {
  const msg = JSON.stringify({ jsonrpc: "2.0", id, result });
  process.stdout.write(msg + "\n");
}

function respondError(id, code, message) {
  const msg = JSON.stringify({ jsonrpc: "2.0", id, error: { code, message } });
  process.stdout.write(msg + "\n");
}

async function handleRequest(req) {
  const { method, params, id } = req;

  if (method === "initialize") {
    return respond(id, {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: { name: "m00v-proxy-mcp", version: "1.0.0" },
    });
  }

  if (method === "notifications/initialized") return;

  if (method === "tools/list") {
    return respond(id, { tools: TOOLS });
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};
    let text;
    try {
      switch (name) {
        case "m00v-proxy_launch": {
          const start = await startProxy();
          if (start.startsWith("started") || start.startsWith("already")) {
            text = await restartAndMeasure(`Launch: ${start}`);
          } else {
            text = `Launch: ${start}`;
          }
          break;
        }
        case "m00v-proxy_stop":
          text = await stopProxy(); break;
        case "m00v-proxy_restart":
        case "m00v-proxy_reconnect":
          text = await restartAndMeasure("Restart requested.");
          break;
        case "m00v-proxy_toolsListActive":
          text = await toolsListActive(); break;
        case "m00v-proxy_toolsListAvail":
          text = await toolsListAvail(); break;
        case "m00v-proxy_toolLoad":
          if (!args.tool) { respondError(id, -32602, "tool argument required"); return; }
          text = await toolLoad(args.tool); break;
        case "m00v-proxy_toolUnload":
          if (!args.tool) { respondError(id, -32602, "tool argument required"); return; }
          text = await toolUnload(args.tool); break;
        case "m00v-proxy_toolFind":
          text = await toolFind(args); break;
        case "m00v-proxy_toolsetList":
          text = await toolsetList(); break;
        case "m00v-proxy_toolsetLoad":
          if (!args.toolset) { respondError(id, -32602, "toolset argument required"); return; }
          text = await toolsetLoad(args.toolset); break;
        case "m00v-proxy_toolsetUnload":
          if (!args.toolset) { respondError(id, -32602, "toolset argument required"); return; }
          text = await toolsetUnload(args.toolset); break;
        case "m00v-proxy_toolsetCreate":
          if (!args.name || !args.description || !args.tools) { respondError(id, -32602, "name, description, and tools required"); return; }
          text = await toolsetCreate(args.name, args.description, args.tools); break;
        case "m00v-proxy_toolsetSave":
          if (!args.name || !args.description) { respondError(id, -32602, "name and description required"); return; }
          text = await toolsetSave(args.name, args.description, args.category, args.tags); break;
        case "m00v-proxy_toolsetFind":
          text = await toolsetFind(args); break;
        default:
          return respondError(id, -32601, `Unknown tool: ${name}`);
      }
    } catch (e) {
      text = `Error: ${e.message}`;
    }
    return respond(id, { content: [{ type: "text", text }] });
  }

  respondError(id, -32601, `Method not found: ${method}`);
}

// ── Stdio loop ────────────────────────────────────────────────────────────────

const rl = readline.createInterface({ input: process.stdin, terminal: false });

rl.on("line", async (line) => {
  line = line.trim();
  if (!line) return;
  let req;
  try { req = JSON.parse(line); } catch { return; }
  await handleRequest(req);
});

rl.on("close", () => process.exit(0));
process.on("SIGINT", () => process.exit(0));
process.on("SIGTERM", () => process.exit(0));
