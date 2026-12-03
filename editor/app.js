// RENO layout editor. Plan coordinates are inches (x right, y away, z up), matching the measured floorplan.
// Scene is three.js meters, y-up: X=(x-CX)K, Y=zK, Z=-(y-CY)K.
const stage = document.querySelector('three-d-stage');
const { THREE } = await stage.ready;
const SHELL = await (await fetch(window.__resources?.shellJson || 'data/kitchen-shell.json')).json();

const K = 0.0254, CX = 66, CY = 78, D2R = Math.PI / 180;
let sceneRev = 0; // goes up whenever something in the room changes, so the ray-traced view knows to start over
const ROOM = { w: 132, d: 156, h: 126 };
const $ = s => document.querySelector(s);
const toW = (x, y, z = 0) => new THREE.Vector3((x - CX) * K, z * K, -(y - CY) * K);
const toP = v => ({ x: v.x / K + CX, y: -v.z / K + CY, z: v.y / K });
const uid = p => p + Math.random().toString(36).slice(2, 8);
const slug = s => (s || 'part').replace(/[^\w]+/g, '_').replace(/^_|_$/g, '') || 'part';
const clone = o => JSON.parse(JSON.stringify(o));
const srgb = (hex) => new THREE.Color().setStyle(hex, THREE.SRGBColorSpace);
const raw = (hex) => { const c = new THREE.Color(hex); c.convertLinearToSRGB(); return c; }; // for unmanaged shader output

// ---------- renderer / lights ----------
const R = stage._renderer, scene = stage._scene;
const persp = stage._camera;
// The camera is driven by camera-controls (github.com/yomotsu/camera-controls, MIT, vendor/camera-controls).
// It sits behind the same face the old OrbitControls had (target, object, enabled, enableRotate, minDistance, update),
// so the rest of the editor talks to it unchanged: anything that moves the camera or the target directly is picked up
// on the next update and handed to camera-controls; its smooth moves (setLookAt, rotateTo, dolly) are used where they help.
const controls = await (async () => {
  const orbit = stage._controls;
  let CC; try { CC = (await import(new URL('../vendor/camera-controls/camera-controls.module.js', import.meta.url).href)).default; } catch (e) { console.warn('camera-controls unavailable, keeping the orbit controls:', e); return orbit; }
  CC.install({ THREE }); let cc;
  try { cc = new CC(persp, R.domElement); } catch (e) { console.warn('camera-controls could not start, keeping the orbit controls:', e); return orbit; }
  try { orbit.dispose(); } catch (e) {}
  cc.dollyToCursor = true; cc.smoothTime = 0.22; cc.draggingSmoothTime = 0.08; cc.minDistance = 0.05; cc.maxDistance = 60;
  const target = orbit.target.clone(), seenP = new THREE.Vector3(), seenT = new THREE.Vector3(); let seenZ = 1, rot = true, last = performance.now();
  const sync = () => { cc.camera.updateMatrixWorld(); seenP.copy(cc.camera.position); seenT.copy(target); seenZ = cc.camera.zoom; };
  cc.setLookAt(persp.position.x, persp.position.y, persp.position.z, target.x, target.y, target.z, false); sync();
  const face = {
    cc, target,
    get object() { return cc.camera; }, set object(c) { if (cc.camera !== c) { cc.camera = c; seenP.set(NaN, 0, 0); } },
    get enabled() { return cc.enabled; }, set enabled(v) { cc.enabled = v; },
    get enableRotate() { return rot; }, set enableRotate(v) { rot = v; const A = CC.ACTION; cc.mouseButtons.left = v ? A.ROTATE : A.TRUCK; cc.touches.one = v ? A.TOUCH_ROTATE : A.TOUCH_TRUCK; },
    get minDistance() { return cc.minDistance; }, set minDistance(v) { cc.minDistance = v; },
    get maxDistance() { return cc.maxDistance; }, set maxDistance(v) { cc.maxDistance = v; },
    // a smooth move to look at `to` from `from` (world vectors); resolves when it lands
    lookAt(from, to, smooth = true) { const p = cc.setLookAt(from.x, from.y, from.z, to.x, to.y, to.z, smooth); if (!smooth) { cc.update(0); cc.getTarget(target, false); sync(); } return p; }, // the camera and target are read back on each update, so the move is not mistaken for an edit
    update() {
      const c = cc.camera, now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
      // the editor moved the camera or the target itself: take that as the new place, at once
      if (!c.position.equals(seenP) || !target.equals(seenT)) { cc.setLookAt(c.position.x, c.position.y, c.position.z, target.x, target.y, target.z, false); }
      if (c.isOrthographicCamera && c.zoom !== seenZ) cc.zoomTo(c.zoom, false);
      cc.update(dt); cc.getTarget(target, false); sync();
    },
    dispose() { cc.dispose(); },
  };
  stage._controls = face; return face;
})();
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 200);
R.localClippingEnabled = true;
R.toneMapping = THREE.ACESFilmicToneMapping;
try { // Reflections come from a rough stand-in for this room, seen from about 4 ft up in the middle: grey walls, pale ceiling, darker floor,
  // and bright panels where the two windows and the ceiling lamp are, so gloss and steel pick up window-shaped highlights from the right directions.
  const env = new THREE.Scene(), EY = 48 * K, flat = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide, toneMapped: false });
  const panel = (w, h, x, y, z, rx, ry, m) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w * K, h * K), m); q.position.set(x * K, y * K - EY, z * K); q.rotation.set(rx, ry, 0); env.add(q); };
  const W = ROOM.w, D = ROOM.d, H = ROOM.h, wall = flat(0x959aa0);
  panel(W, H, 0, H / 2, D / 2, 0, 0, wall); panel(W, H, 0, H / 2, -D / 2, 0, 0, wall); panel(D, H, W / 2, H / 2, 0, 0, Math.PI / 2, wall); panel(D, H, -W / 2, H / 2, 0, 0, Math.PI / 2, wall);
  panel(W, D, 0, 0, 0, Math.PI / 2, 0, flat(0x3c3e42)); panel(W, D, 0, H, 0, Math.PI / 2, 0, flat(0xcfcdc6));
  panel(41, 69, 32.5 - CX, 59.5, D / 2 - 1, 0, 0, flat(0xeaf2ff, 7)); // lightwell window, wall at the bottom of the plan
  panel(36, 46, 23 - CX, 71.5, -D / 2 + 1, 0, 0, flat(0xeaf2ff, 6)); // window over the sink
  panel(34, 22, 0, H - 30, 0, Math.PI / 2, 0, flat(0xfff0d8, 5)); // the lamp tent
  const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(env, 0.02).texture; scene.environmentIntensity = 0.6; pm.dispose();
} catch (e) { console.warn('No reflection environment:', e && e.message); }
const hemi = scene.children.find(o => o.isHemisphereLight);
const key = stage._key;
const fill = scene.children.find(o => o.isDirectionalLight && o !== key);
const bulb = new THREE.PointLight(0xffe2b8, 0, 0, 2);
bulb.position.copy(toW(60, 76, 116)); bulb.castShadow = true; bulb.shadow.mapSize.set(1024, 1024); bulb.shadow.bias = -0.003; bulb.shadow.camera.near = 0.05;
scene.add(bulb);
const sun = new THREE.DirectionalLight(0xfff1dc, 0); sun.position.copy(toW(40, 330, 210)); sun.target.position.copy(toW(80, 60, 0));
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004;
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.1, far: 20 });
scene.add(sun, sun.target);
const CUT = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e6), CUTX = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1e6), CUTY = new THREE.Plane(new THREE.Vector3(0, 0, 1), 1e6);
const CLIP = [CUT, CUTX, CUTY]; // height, across and along; a plane at 1e6 cuts nothing

// ---------- state ----------
const BASE_OBJECTS = [
  { id: 'fridge', type: 'fridge', name: 'Fridge', x: 118.5, y: 10, z: 0, rot: 0, w: 27, d: 20, h: 71 },
  { id: 'shelfA', type: 'shelf', name: 'Garage shelf A', x: 125, y: 82.75, z: 0, rot: 90, w: 39.5, d: 14, h: 71, tiers: 5, decks: [2, 22.5, 35.5, 63.5, 71] },
  { id: 'shelfB', type: 'shelf', name: 'Garage shelf B', x: 125, y: 122.25, z: 0, rot: 90, w: 39.5, d: 14, h: 71, tiers: 5, decks: [2, 22.5, 35.5, 63.5, 71] },
  { id: 'dividerA', type: 'shelf', name: 'Divider shelf A (flue end)', x: 42.25, y: 58.25, z: 0, rot: 0, w: 45.5, d: 20.25, h: 81, tiers: 5, decks: [19, 26.25, 40.5, 69.5, 81] },
  { id: 'dividerB', type: 'shelf', name: 'Divider shelf B (room end)', x: 87.75, y: 58.25, z: 0, rot: 0, w: 45.5, d: 20.25, h: 81, tiers: 5, decks: [19, 26.25, 40.5, 69.5, 81] },
  { id: 'heater', type: 'water_heater', name: 'Old water heater', x: 10.5, y: 29.5, z: 0, rot: 0, w: 15, d: 15, h: 56, plumbed: true },
  { id: 'sink', type: 'sink_cabinet', name: 'Sink cabinet', x: 25.5, y: 141.375, z: 0, rot: 0, w: 51, d: 29.25, h: 37.8 },
  { id: 'person', type: 'person', name: 'Person 6′', x: 17.5, y: 119, z: 0, rot: 0, w: 20, d: 12, h: 72 },
  { id: 'islandA', type: 'island', name: 'Kitchen island A', x: 54.25, y: 100, z: 0, rot: 0, w: 23.5, d: 20.5, h: 33.5, tiers: 2 },
  { id: 'islandB', type: 'island', name: 'Kitchen island B', x: 77.75, y: 100, z: 0, rot: 0, w: 23.5, d: 20.5, h: 33.5, tiers: 2 },
  // door leaves with window grids; the first two start in their measured openings. All are free to move.
  // double-hung sash windows set in their recesses: the lower sash is the inner one and slides up; each sash's glass sits 1.5 in behind the last
  { id: 'windowBig', type: 'window', name: 'Lightwell window (sashes)', x: 32.5, y: -4.25, z: 25, rot: 0, w: 41, d: 3, h: 69, open: 0, locked: true },
  { id: 'windowSink', type: 'window', name: 'Sink window (sashes)', x: 23, y: 160.25, z: 48.5, rot: 180, w: 36, d: 3, h: 46, open: 0, locked: true },
  { id: 'doorBackRoom', type: 'door', name: 'Back-room door', x: 111, y: 164, z: 0, rot: 0, w: 35, d: 1.75, h: 80, cols: 3, rows: 5, inS: 5, inB: 11, inT: 4, gap: 1, frosted: false },
  { id: 'doorBedRoom', type: 'door', name: 'Bed-room door', x: 88, y: -1, z: 0, rot: 0, w: 28, d: 1.75, h: 80, cols: 2, rows: 5, inS: 5, inB: 11, inT: 4, gap: 1, frosted: true, paintedGlass: true, worn: true },
  { id: 'doorCloset', type: 'door', name: 'Closet door', x: 60, y: 30, z: 0, rot: 0, w: 33, d: 1.75, h: 80, cols: 3, rows: 5, inS: 4, inB: 11, inT: 4, gap: 1, frosted: false },
  { id: 'doorBath', type: 'door', name: 'Bath door', x: 60, y: 40, z: 0, rot: 0, w: 29.75, d: 1.75, h: 80, cols: 1, rows: 5, inS: 4, inB: 11, inT: 4, gap: 1, frosted: false, panel: true },
  { id: 'doorPantry', type: 'door', name: 'Pantry door', x: 66.5, y: 157, z: 0, rot: 0, w: 28, d: 1.75, h: 80, cols: 1, rows: 5, inS: 4, inB: 11, inT: 4, gap: 1, frosted: false, panel: true },
  { id: 'doorHallway', type: 'door', name: 'Hallway door', x: 133, y: 45, z: 0, rot: 90, w: 24, d: 1.75, h: 80, cols: 1, rows: 5, inS: 4, inB: 11, inT: 4, gap: 1, frosted: false, panel: true },
  { id: 'tankless', type: 'tankless', name: 'Rinnai RE160iN (tankless, non-condensing)', x: 5.39, y: 36, z: 50, rot: 270, w: 14.05, d: 10.77, h: 27.28 },
  { id: 'tanklessRX', type: 'tankless_c', name: 'Rinnai RX160iN (tankless, condensing)', x: 5.7, y: 12, z: 50, rot: 270, w: 18.5, d: 11.4, h: 30.11 },
  { id: 'chair', type: 'chair', name: 'Leather chair', x: 20, y: 88, z: 0, rot: 0, w: 32, d: 33, h: 35.5 },
  { id: 'footstool', type: 'footstool', name: 'Leather footstool', x: 48, y: 80, z: 0, rot: 90, w: 19, d: 23, h: 17.5 },
  { id: 'dishwasher', type: 'dishwasher', name: 'Portable dishwasher', x: 40.5, y: 141.5, z: 37.8, rot: 180, w: 21.5, d: 20.75, h: 17 },
  { id: 'kitchenLamp', type: 'pendant', name: 'Kitchen lamp (flash tent)', x: 60, y: 76, z: 78, rot: 0, w: 36, d: 24, h: 16 },
  // tension rods: each curtain hangs in the middle of the wall thickness, inside its window recess or door opening, rod just under the head
  { id: 'curtainBigWindow', type: 'curtain', name: 'Curtain · lightwell window', x: 32.5, y: -2.5, z: 25, rot: 0, w: 41, d: 3, h: 67.5, left: 'tied', right: 'tied', tension: true },
  { id: 'curtainSinkWindow', type: 'curtain', name: 'Curtain · sink window', x: 23, y: 158.5, z: 48.5, rot: 180, w: 36, d: 3, h: 44.5, left: 'tied', right: 'tied', tension: true },
  { id: 'curtainBedDoor', type: 'curtain', name: 'Curtain · bed-room door', x: 88, y: -3, z: 0, rot: 0, w: 28, d: 3, h: 78.5, left: 'tied', right: 'tied', tension: true },
  { id: 'curtainBackDoor', type: 'curtain', name: 'Curtain · back-room door', x: 111, y: 166, z: 0, rot: 180, w: 35, d: 3, h: 78.5, left: 'tied', right: 'tied', tension: true },
  { id: 'curtainHallDoor', type: 'curtain', name: 'Curtain · hall door', x: 135, y: 45, z: 0, rot: 90, w: 36, d: 3, h: 78.5, left: 'tied', right: 'tied', tension: true },
  { id: 'curtainPantryDoor', type: 'curtain', name: 'Curtain · pantry door', x: 66.5, y: 159, z: 0, rot: 180, w: 28, d: 3, h: 78.5, left: 'tied', right: 'tied', tension: true },
  { id: 'hoodIsland', type: 'hood_island', name: 'Hood island', x: 86, y: 132, z: 0, rot: 0, w: 39.5, d: 23.5, h: 63.5, tiers: 1, frameH: 30, frameD: 17.5 },
];
// Garage shelves come apart into a lower and an upper unit, at splitAt when it is set (the underside of the upper unit's first beam),
// otherwise at mid-height. decks = measured height of each shelf top above the bottom of the piece. Each pair stays in one group.
const SEP = ' / '; // group names nest with this: "Hood island / Hood" is a group inside "Hood island"
// The hood island as three objects: the rolling base, the wooden hood frame standing on it, and the steel range hood hung in the frame.
// The frame and hood share a sub-group inside the island's group, so they can move together or with the base.
function splitHoodIsland(o) {
  const fh = Math.min(o.frameH ?? 30, o.h - 6), bh = o.h - fh, fd = Math.min(o.frameD ?? 17.5, o.d), c = Math.cos((o.rot || 0) * D2R), sn = Math.sin((o.rot || 0) * D2R);
  const at = lz => ({ x: +(o.x + lz * sn).toFixed(3), y: +(o.y - lz * c).toFixed(3) }); // local depth offset (toward the back) into plan
  const common = { rot: o.rot || 0, color: o.color, locked: o.locked }, sub = o.name + SEP + 'Hood';
  return [
    { ...common, id: o.id + '_base', type: 'island', name: o.name + ' · base', x: o.x, y: o.y, z: o.z || 0, w: o.w, d: o.d, h: bh, tiers: o.tiers ?? 1, wheels: 'front', group: o.name },
    { ...common, id: o.id + '_frame', type: 'hood_frame', name: o.name + ' · hood frame', ...at(o.d / 2 - fd / 2), z: (o.z || 0) + bh, w: o.w, d: fd, h: fh, group: sub },
    { ...common, color: undefined, id: o.id + '_hood', type: 'range_hood', name: o.name + ' · range hood', ...at(o.d / 2 - fd / 2 - 1.75), z: (o.z || 0) + bh + fh - 0.75 - 10, w: Math.max(Math.min(30, o.w - 4.5), 4), d: fd + 1.5, h: 10, group: sub },
  ].map(q => JSON.parse(JSON.stringify(q)));
}
function splitShelf(o) {
  const sp = o.splitAt > 0 && o.splitAt < o.h ? o.splitAt : o.h / 2, group = o.group || o.name, base = { ...o }; delete base.splitAt; delete base.decks;
  const t = Math.max(2, Math.round(o.tiers || 5)), lo = Math.max(2, Math.ceil(t / 2)), hi = Math.max(2, t - lo), dk = Array.isArray(o.decks) && o.decks.length ? o.decks : null;
  const lower = { ...base, id: o.id + '_lo', name: o.name + ' · lower', z: o.z || 0, h: sp, tiers: lo, half: 'lower', group };
  const upper = { ...base, id: o.id + '_hi', name: o.name + ' · upper', z: (o.z || 0) + sp, h: o.h - sp, tiers: hi, half: 'upper', group };
  if (dk) { lower.decks = dk.filter(v => v <= sp); upper.decks = dk.filter(v => v > sp).map(v => +(v - sp).toFixed(3)); lower.tiers = lower.decks.length; upper.tiers = upper.decks.length; }
  return [lower, upper];
}
const DEFAULT_OBJECTS = BASE_OBJECTS.flatMap(o => o.type === 'shelf' ? splitShelf(o) : o.type === 'hood_island' ? splitHoodIsland(o) : [o]);
const LIB = [
  { type: 'fridge', name: 'Fridge', icon: 'ph-snowflake', w: 27, d: 20, h: 71 },
  { type: 'shelf', name: 'Garage shelf', icon: 'ph-rows', w: 36, d: 18, h: 72, tiers: 5 },
  { type: 'water_heater', name: 'Water heater', icon: 'ph-thermometer-hot', w: 24, d: 24, h: 60 },
  { type: 'sink_cabinet', name: 'Sink cabinet', icon: 'ph-drop', w: 51, d: 29.25, h: 37.8 },
  { type: 'base_cabinet', name: 'Base cabinet', icon: 'ph-archive-box', w: 24, d: 24, h: 36 },
  { type: 'box', name: 'Block', icon: 'ph-cube', w: 24, d: 24, h: 24 },
  { type: 'wall', name: 'Wall', icon: 'ph-wall', w: 96, d: 4.5, h: 96 },
  { type: 'service', svc: 'cold', name: 'Cold water supply', icon: 'ph-drop', w: 4, d: 4, h: 4, z0: 18 },
  { type: 'service', svc: 'drain', name: 'Drain stack', icon: 'ph-pipe', w: 4, d: 4, h: 14, z0: 0 },
  { type: 'service', svc: 'gas', name: 'Gas supply', icon: 'ph-flame', w: 4, d: 4, h: 4, z0: 8 },
  { type: 'service', svc: 'power', name: 'Electrical panel', icon: 'ph-lightning', w: 14, d: 4, h: 20, z0: 54 },
  { type: 'service', svc: 'power', outlet: true, name: 'Outlet', icon: 'ph-plug', w: 3, d: 1.5, h: 4.5, z0: 14 },
  { type: 'service', svc: 'vent', name: 'Vent exit', icon: 'ph-fan', w: 7, d: 3, h: 7, z0: 84 },
  { type: 'powerstrip', name: 'Power strip', icon: 'ph-plugs', w: 12, d: 2.2, h: 1.6 },
  { type: 'powerstrip', name: 'Extension cord', icon: 'ph-plug', w: 3.2, d: 2.4, h: 1.6, sockets: 1, cordLen: 144 },
  { type: 'clearance', name: 'Clearance zone', icon: 'ph-selection', w: 36, d: 36, h: 0.5 },
  { type: 'person', name: 'Person 6′', icon: 'ph-person', w: 20, d: 12, h: 72 },
  { type: 'island', name: 'Kitchen island', icon: 'ph-cooking-pot', w: 23.5, d: 20.5, h: 33.5, tiers: 2 },
  { type: 'window', name: 'Sash window', icon: 'ph-frame-corners', w: 36, d: 3, h: 60, open: 0 },
  { type: 'door', name: 'Door', icon: 'ph-door', w: 30, d: 1.75, h: 80, cols: 3, rows: 5, inS: 5, inB: 11, inT: 4, gap: 1, frosted: false },
  { type: 'tankless', name: 'Rinnai RE160iN', icon: 'ph-fire', w: 14.05, d: 10.77, h: 27.28 },
  { type: 'tankless_c', name: 'Rinnai RX160iN', icon: 'ph-fire', w: 18.5, d: 11.4, h: 30.11 },
  { type: 'chair', name: 'Leather chair', icon: 'ph-armchair', w: 32, d: 33, h: 35.5 },
  { type: 'footstool', name: 'Footstool', icon: 'ph-armchair', w: 19, d: 23, h: 17.5 },
  { type: 'hood_island', name: 'Hood island', icon: 'ph-fan', w: 39.5, d: 23.5, h: 63.5, tiers: 1, frameH: 30, frameD: 17.5 },
  { type: 'dishwasher', name: 'Portable dishwasher', icon: 'ph-archive-box', w: 21.5, d: 20.75, h: 17 },
  { type: 'pendant', name: 'Pendant lamp', icon: 'ph-lamp', w: 36, d: 24, h: 16 },
  { type: 'curtain', name: 'Curtain', icon: 'ph-columns', w: 36, d: 3, h: 84, left: 'closed', right: 'closed' },
  { type: 'hood_frame', name: 'Hood frame', icon: 'ph-frame-corners', w: 39.5, d: 17.5, h: 30 },
  { type: 'range_hood', name: 'Range hood', icon: 'ph-fan', w: 30, d: 19, h: 10 },
  { type: 'light', kind: 'bulb', name: 'Bulb light', icon: 'ph-lightbulb', w: 3, d: 3, h: 4, z0: 96, lk: 1, lcolor: '#ffe9c8', lon: true },
  { type: 'light', kind: 'spot', name: 'Spot light', icon: 'ph-flashlight', w: 4, d: 4, h: 5, z0: 100, lk: 1, lcolor: '#ffffff', lon: true, cone: 40 },
  { type: 'light', kind: 'recessed', name: 'Recessed downlight', icon: 'ph-circle-half', w: 6, d: 6, h: 2, z0: 124, lk: 1, lcolor: '#fff3e0', lon: true, cone: 55 },
  { type: 'light', kind: 'sconce', name: 'Wall sconce', icon: 'ph-lamp', w: 6, d: 4, h: 8, z0: 66, lk: 0.8, lcolor: '#ffe2b8', lon: true },
  { type: 'light', kind: 'floor', name: 'Floor lamp', icon: 'ph-lamp-pendant', w: 14, d: 14, h: 62, z0: 0, lk: 1, lcolor: '#ffe2b8', lon: true },
  { type: 'light', kind: 'strip', name: 'Light strip', icon: 'ph-line-segment', w: 36, d: 1, h: 0.6, z0: 84, lk: 0.6, lcolor: '#fff6ea', lon: true },
];
const ICON = { fridge: 'ph-snowflake', shelf: 'ph-rows', water_heater: 'ph-thermometer-hot', sink_cabinet: 'ph-drop', base_cabinet: 'ph-archive-box', box: 'ph-cube', clearance: 'ph-selection', person: 'ph-person', island: 'ph-cooking-pot', hood_island: 'ph-fan', door: 'ph-door', window: 'ph-frame-corners', tankless: 'ph-fire', tankless_c: 'ph-fire', hood_frame: 'ph-frame-corners', range_hood: 'ph-fan', dishwasher: 'ph-archive-box', pendant: 'ph-lamp', light: 'ph-lightbulb', curtain: 'ph-columns', chair: 'ph-armchair', footstool: 'ph-armchair' };
const FRONT_OFF = { sink_cabinet: 180 };

// How the room is finished, as described: dirty whitewashed vertical slats below the molding, glossy grey paint with a slight wall texture
// above, old whitewashed trim that is dinked rather than filthy, and a damaged black-and-white vinyl checker floor over orange wood.
const GREY_WALL = { preset: 'paint', color: '#8d9094', gloss: 0.9, tex: 'plaster' }, TRIM = { preset: 'paint', color: '#f9f8f3', tex: 'whitewash', gloss: 0.3 };
const DEFAULT_SHELL_MATS = {
  wainscot: { preset: 'paint', color: '#e6e2d6', tex: 'slats_plain', dirt: 0.35, gloss: 0.25 }, // plain dirty-white slats, as first drawn
  flue_brick: { preset: 'paint', color: '#f4f2ec', tex: 'brick', gloss: 0.4, dirt: 0.08 },
  walls_1: GREY_WALL, walls_2: GREY_WALL, walls_3: GREY_WALL, walls_4: GREY_WALL, flue: GREY_WALL, ceiling_cove: GREY_WALL,
  door_window_molding: TRIM, wall_band_4in_at_45: TRIM, window_lip_2in: TRIM, trim_profile: TRIM,
  floor: { preset: 'vinyl', color: '#ffffff', tex: 'checker', gloss: 0.7 },
};
// the first pass of finishes, kept only so a saved session still carrying them untouched can be moved to the ones above
const PREV_GREY_WALL = { preset: 'paint', color: '#8d9094', gloss: 0.8, tex: 'plaster' };
const PREV_SHELL_MATS = { wainscot: { preset: 'paint', color: '#ebe7dc', tex: 'slats', gloss: 0.2, dirt: 0.12 }, floor: { preset: 'vinyl', color: '#ffffff', tex: 'checker', gloss: 0.35 } }; // second pass, superseded
const OLD_SHELL_MATS = { grey: { preset: 'paint', color: '#8d9094', gloss: 0.8 }, trim: { preset: 'paint', color: '#e2ddcf', tex: 'chipped', scale: 10, dirt: 0.45, gloss: 0.35 }, wainscot: { preset: 'paint', color: '#e6e2d6', tex: 'slats', scale: 3.5, dirt: 0.35, gloss: 0.25 } };
const state = {
  objects: clone(DEFAULT_OBJECTS), measures: [], hidden: {}, viewMode: 'all', trunk: [],
  tool: 'select', view: 'persp', sel: null, units: 'ftin', snap: 1, ang: 15,
  textures: {}, partSel: null, shellMats: JSON.parse(JSON.stringify(DEFAULT_SHELL_MATS)), texOn: true,
  lights: { studio: { on: true, k: 1, color: '#ffffff' }, lamp: { on: false, k: 1, color: '#ffe2b8' }, sun: { on: false, k: 1, color: '#fff1dc' } },
  grid: true, gridWalls: true, autoCut: true, magnet: true, groupMove: true, clearDims: true, light: 'studio',
  collapsed: { 'f-shell': true, 'f-fix': true },
};

// ---------- scene roots ----------
const root = new THREE.Group(); root.name = 'kitchen';
const shellRoot = new THREE.Group(); shellRoot.name = 'shell';
const fixRoot = new THREE.Group(); fixRoot.name = 'fixtures';
const objRoot = new THREE.Group(); objRoot.name = 'furniture';
const scanRoot = new THREE.Group(); scanRoot.name = 'scan';
root.add(shellRoot, fixRoot, objRoot, scanRoot);
const overlay = new THREE.Group(); scene.add(overlay); // never exported
const hookRoot = new THREE.Group(); hookRoot.name = 'hookups'; scene.add(hookRoot); // pipe, cable and flue runs worked out from where things stand; never exported
const HK = { cold: { name: 'Cold water', color: '#3a9dff', h: 10, r: 0.45 }, hot: { name: 'Hot water', color: '#ff5a4a', h: 14, r: 0.45 }, drain: { name: 'Drain', color: '#4a4f5a', h: 0, r: 0.95 },
  gas: { name: 'Gas', color: '#f0c22e', h: 20, r: 0.5 }, power: { name: 'Electrical', color: '#ff9838', h: 92, r: 0.32 }, vent: { name: 'Flue / vent', color: '#b9bec9', h: 100, r: 1.6 } };
const hk = { flex: 'hug', spare: 'coilA', ties: true, on: false, wall: 'surface', rev: -1, runs: [], notes: [], show: { cold: true, hot: true, drain: true, gas: true, power: true, vent: true } };
const sketchRoot = new THREE.Group(); sketchRoot.name = 'sketch'; scene.add(sketchRoot); // a drawing laid on the floor to trace over; never exported
const sk = { img: null, xf: null, mesh: null, px: [1, 1], pts: [], hover: null, drag: null, made: [] };

// ---------- shell from measured model ----------
const SHELL_PARTS = { walls: 'Walls', floor: 'Floor', ceiling: 'Ceiling', ceiling_cove: 'Ceiling curve', door_window_molding: 'Door + window molding',
  window_lip_2in: 'Window lip', wall_band_4in_at_45: 'Wall band at 45″', flue: 'Flue chase', flue_hole_5in_at_70: 'Flue chase', pantry_stub_size_assumed: 'Pantry stub (size guessed)' };
const FIX_PARTS = { plug_right_wall: 'Plug · hall wall', light_switch: 'Light switch', plug_5x5_at_39p5: 'Plug · flue wall',
  ceiling_light: 'Ceiling light' };
const SINK_PARTS = ['sink_unit', 'counter_tile_3in', 'sink_cabinet_doors', 'cabinet_pulls_assumed', 'sink_basin_25x25'];
const WALL_NAMES = { 1: 'Wall 1 · window, pantry', 2: 'Wall 2 · hall', 3: 'Wall 3 · door, window', 4: 'Wall 4 · flue' };
const nodes = new Map(); // id -> {id, kind, name, parent, obj}

function groupGeo(g, cx = CX, cy = CY, z0 = 0) {
  const v = g.v, out = new Float32Array(v.length);
  for (let i = 0; i < v.length; i += 3) { out[i] = (v[i] - cx) * K; out[i + 1] = (v[i + 2] - z0) * K; out[i + 2] = -(v[i + 1] - cy) * K; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(out, 3)); geo.setIndex(g.i); geo.computeVertexNormals();
  return geo;
}
const shellMats = {};
function shellMat(g) {
  if (shellMats[g.part]) return shellMats[g.part];
  const a = g.color[3] / 255;
  const m = new THREE.MeshStandardMaterial({ name: g.part, color: new THREE.Color().setRGB(g.color[0] / 255, g.color[1] / 255, g.color[2] / 255, THREE.SRGBColorSpace),
    roughness: g.part === 'window_glass' ? 0.1 : 0.9, metalness: 0, flatShading: true, side: THREE.DoubleSide, transparent: a < 1, opacity: a, depthWrite: a >= 1, clippingPlanes: CLIP });
  return (shellMats[g.part] = m);
}
for (const g of SHELL.groups) {
  const isShell = g.part in SHELL_PARTS, isFix = g.part in FIX_PARTS;
  if (!isShell && !isFix) continue;
  const id = g.part === 'walls' ? 'walls_' + g.side : g.part === 'flue_hole_5in_at_70' ? 'flue' : g.part; // the hole is part of the flue
  let n = nodes.get(id);
  if (!n) {
    const grp = new THREE.Group(); grp.name = slug(id);
    n = { id, kind: isShell ? 'shell' : 'fixture', name: g.part === 'walls' ? WALL_NAMES[g.side] : (SHELL_PARTS[g.part] || FIX_PARTS[g.part]), obj: grp, parent: isShell ? 'f-shell' : 'f-fix' };
    nodes.set(id, n); (isShell ? shellRoot : fixRoot).add(grp);
  }
  const mesh = new THREE.Mesh(groupGeo(g), shellMat(g));
  mesh.name = slug(id) + '_' + g.side; mesh.userData.side = g.side; mesh.receiveShadow = true; mesh.castShadow = false;
  if (g.color[3] < 255) mesh.renderOrder = 2;
  n.obj.add(mesh);
}
nodes.get('ceiling').hiddenDefault = false;

// ---------- materials + builders for library objects ----------
function M(name, color, rough = 0.6, metal = 0, extra = {}) {
  return new THREE.MeshStandardMaterial({ name, color: srgb(color), roughness: rough, metalness: metal, clippingPlanes: CLIP, ...extra });
}
function mk(g, geo, mat, name, x, y, z) { const m = new THREE.Mesh(geo, mat); m.name = name; m.position.set(x * K, y * K, z * K); g.add(m); return m; }
// box with size in inches, centre in local inches (x, up, z) — local -z is the object's front
const B = (g, w, h, d, x, y, z, mat, name) => mk(g, new THREE.BoxGeometry(w * K, h * K, d * K), mat, name, x, y, z);
const C = (g, r, h, x, y, z, mat, name, seg = 48) => mk(g, new THREE.CylinderGeometry(r * K, r * K, h * K, seg), mat, name, x, y, z);

const BUILD = {
  fridge(o, g, s) {
    const { w, d, h } = o, body = texMat(M(s + '_brushed_steel', o.color || '#d9dcdf', 0.24, 0.8), 'brushed', { rot: 90 }), trim = M(s + '_trim', '#2b2d35', 0.7), bar = M(s + '_handle', '#b9bec6', 0.3, 0.35);
    const hb = h - 3, hl = hb * 0.66, hu = hb - hl - 0.5, fz = -d / 2;
    B(g, w, hb, d - 1.5, 0, 3 + hb / 2, 0.75, body, s + '_cabinet');
    B(g, w - 2, 3, d - 3, 0, 1.5, 1.5, trim, s + '_kick');
    B(g, w - 0.2, hl, 1.5, 0, 3 + hl / 2, fz + 0.75, body, s + '_door_lower');
    B(g, w - 0.2, hu, 1.5, 0, 3 + hl + 0.5 + hu / 2, fz + 0.75, body, s + '_door_upper');
    B(g, w - 0.2, 0.5, 1.2, 0, 3 + hl + 0.25, fz + 0.9, trim, s + '_door_gap');
    B(g, 1, hl * 0.42, 1.2, w / 2 - 2.4, 3 + hl * 0.72, fz - 0.6, bar, s + '_handle_lower');
    B(g, 1, hu * 0.5, 1.2, w / 2 - 2.4, 3 + hl + 0.5 + hu * 0.3, fz - 0.6, bar, s + '_handle_upper');
  },
  shelf(o, g, s) {
    const { w, d, h } = o, n = Math.max(2, Math.round(o.tiers || 5)), dk = Array.isArray(o.decks) && o.decks.length ? o.decks : null;
    const steel = M(s + '_steel', o.color || '#17181b', 0.2, 0.45), deck = texMat(M(s + '_deck', o.color || '#17181b', 0.28, 0.4), 'dimple'); // new, shiny black; the shelves are dimpled
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      B(g, 1.5, h, 0.12, sx * (w / 2 - 0.75), h / 2, sz * (d / 2 - 0.06), steel, s + '_post');
      B(g, 0.12, h, 1.5, sx * (w / 2 - 0.06), h / 2, sz * (d / 2 - 0.75), steel, s + '_post');
    }
    if (dk) { // measured: y is the top of the shelf, with a 2 in beam under it
      dk.forEach((v, i) => {
        const y = Math.max(0.5, Math.min(v, h)), bh = Math.min(2, y); // a shelf right at a joint keeps only the part of its beam inside this piece
        B(g, w - 0.3, 0.5, d - 0.3, 0, y - 0.25, 0, deck, s + '_deck_' + (i + 1));
        B(g, w, bh, 0.12, 0, y - bh / 2, -d / 2 + 0.06, steel, s + '_beam_front_' + (i + 1));
        B(g, w, bh, 0.12, 0, y - bh / 2, d / 2 - 0.06, steel, s + '_beam_back_' + (i + 1));
        for (const sx of [-1, 1]) B(g, 0.12, bh, d, sx * (w / 2 - 0.06), y - bh / 2, 0, steel, s + '_beam_side_' + (sx < 0 ? 'l_' : 'r_') + (i + 1));
      });
      return;
    }
    for (let i = 0; i < n; i++) {
      const y = 3 + i * (h - 4.5) / (n - 1);
      B(g, w - 0.3, 0.5, d - 0.3, 0, y, 0, deck, s + '_deck_' + (i + 1));
      B(g, w, 1.5, 0.12, 0, y - 0.5, -d / 2 + 0.06, steel, s + '_beam_front_' + (i + 1));
      B(g, w, 1.5, 0.12, 0, y - 0.5, d / 2 - 0.06, steel, s + '_beam_back_' + (i + 1));
    }
  },
  water_heater(o, g, s) {
    const r = o.w / 2, h = o.h, enamel = M(s + '_enamel', o.color || '#e4e3df', 0.4, 0.05), trim = M(s + '_trim', '#3a3d46', 0.6, 0.2), brass = M(s + '_brass', '#b48e4f', 0.35, 0.4);
    if (o.plumbed) for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.5; C(g, 0.8, 3, Math.cos(a) * (r - 1.6), 1.5, Math.sin(a) * (r - 1.6), trim, s + '_leg_' + (i + 1), 8); } // stands a few inches off the floor on legs
    else C(g, r - 0.4, 3, 0, 1.5, 0, trim, s + '_base');
    C(g, r, h - 6, 0, 3 + (h - 6) / 2, 0, enamel, s + '_tank', 64);
    C(g, r - 0.3, 1.5, 0, h - 2.25, 0, enamel, s + '_top_band', 64);
    const dome = mk(g, new THREE.SphereGeometry((r - 0.5) * K, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2), enamel, s + '_dome', 0, h - 1.5, 0); dome.scale.y = 0.12;
    C(g, 2.5, 5, 0, h + 2.5, 0, trim, s + '_draft_hood');
    if (o.plumbed) {
      // The old tank's own vent arm and water lines, fixed to it. Points are plan inches as measured with the tank at its
      // original spot (10.5, 29.5), turned into the tank's local frame so they travel with it.
      const L = (x, y, z) => new THREE.Vector3((x - 10.5) * K, z * K, -(y - 29.5) * K), up = new THREE.Vector3(0, 1, 0);
      const run = (pts, rad, mat, nm) => { for (let i = 0; i < pts.length - 1; i++) {
        const A = L(...pts[i]), Bv = L(...pts[i + 1]), dir = Bv.clone().sub(A), len = dir.length();
        const m = new THREE.Mesh(new THREE.CylinderGeometry(rad * K, rad * K, len + rad * K, 10), mat); m.name = s + '_' + nm + '_' + (i + 1);
        m.position.copy(A.add(Bv).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(up, dir.normalize()); g.add(m);
      } };
      const galv = M(s + '_vent_arm', '#8d9095', 0.6, 0.3), foam = M(s + '_hot_line_foam', '#5a5d63', 0.95);
      run([[10.5, 29.5, h + 5], [25.5, 58.25, 70], [19.5, 58.25, 70]], 2, galv, 'vent_arm');            // up at an angle to in front of the flue, then back into the flue hole
      run([[8, 37, 63], [10.5, 33, 63], [10.5, 33, h]], 0.5, brass, 'cold_in');                          // from the wall valve into the top, flue side
      run([[10.5, 26, h], [10.5, 26, h + 3], [3, 22, h + 3]], 0.4, brass, 'hot_out');                    // thin line off the other side: up a few inches, then over the edge
      run([[3, 22, h + 3], [3, 22, 0]], 1, foam, 'hot_out_foam');                                       // foam-wrapped drop hugging the tank, into the floor
      run([[14.5, 42.25, 43], [17.45, 35.5, 43], [17.45, 35.5, 13], [15.7, 36.5, 13]], 0.4, M(s + '_gas_line', '#2f3136', 0.6, 0.3), 'gas_line'); // from the tee at the gas valve, down the front, into the control
    } else {
      C(g, 0.6, 3.5, -r * 0.5, h, 0, brass, s + '_cold_in', 16);
      C(g, 0.6, 3.5, r * 0.5, h, 0, brass, s + '_hot_out', 16);
    }
    if (o.plumbed) { // gas control with its dial low on the front, which is turned a little toward the room
      const f = new THREE.Group(); f.name = s + '_front'; f.rotation.y = -Math.PI / 6; g.add(f);
      B(f, 4, 5, 2.6, 0, 13, -r - 1.2, trim, s + '_gas_control');
      const dial = C(f, 1.3, 0.8, 0, 13, -r - 2.9, M(s + '_dial', '#b23a2e', 0.5), s + '_dial', 16); dial.rotation.x = Math.PI / 2;
      B(f, 1.4, 1.4, 2.4, -3.5, 6, -r - 0.4, brass, s + '_drain_valve');
    } else {
      B(g, 1.4, 1.4, 2.4, 0, 7, -r - 0.6, brass, s + '_drain_valve');
      B(g, 7, 5, 0.3, 0, 10, -r + 0.3, trim, s + '_access_panel');
    }
    const tp = C(g, 0.6, 3, r + 1.2, h - 9, 0, brass, s + '_tp_valve', 16); tp.rotation.z = Math.PI / 2;
  },
  base_cabinet(o, g, s) {
    const { w, d, h } = o, cab = M(s + '_cabinet', o.color || '#e7e3da', 0.7), top = M(s + '_counter', '#cbd2d7', 0.35), trim = M(s + '_trim', '#2b2d35', 0.7), pull = M(s + '_pull', '#a7adb5', 0.3, 0.4);
    const hc = h - 1.5 - 4, n = w >= 30 ? 2 : 1, dw = w / n;
    B(g, w, hc, d - 1.5, 0, 4 + hc / 2, 0.75, cab, s + '_carcass');
    B(g, w - 1, 4, d - 4, 0, 2, 2, trim, s + '_toe_kick');
    B(g, w + 1, 1.5, d + 1, 0, h - 0.75, -0.5, top, s + '_counter');
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + dw * (i + 0.5);
      B(g, dw - 0.25, hc - 0.3, 0.75, cx, 4 + hc / 2, -d / 2 + 0.375, cab, s + '_door_' + (i + 1));
      B(g, 0.5, 4, 0.8, cx + (n === 2 ? (i ? -1 : 1) * (dw / 2 - 2) : dw / 2 - 2), 4 + hc - 5, -d / 2 - 0.4, pull, s + '_pull_' + (i + 1));
    }
  },
  light(o, g, s) { // a light you place: a small glowing bulb (and a can for a spot) with the light itself inside
    const bulbM = M(s + '_bulb', '#ffffff', 0.4, 0, { emissive: srgb(o.lcolor || '#ffe9c8'), emissiveIntensity: 1.2 });
    const kind = o.kind || 'bulb', dark = M(s + '_body', o.color || '#2a2b30', 0.5, 0.3, { side: THREE.DoubleSide }); let L, lx = 0, ly = o.h / 2, lz = 0;
    const glow = (geo, x, y, z) => { const b = mk(g, geo, bulbM, s + '_bulb', x, y, z); b.userData.noShadow = true; b.userData.lightBulb = true; return b; };
    if (kind === 'recessed') { glow(new THREE.CylinderGeometry(o.w / 2 * 0.8 * K, o.w / 2 * 0.8 * K, 0.2 * K, 24), 0, 0.1, 0); const rim = mk(g, new THREE.TorusGeometry(o.w / 2 * 0.9 * K, 0.35 * K, 6, 24), dark, s + '_trim', 0, 0.2, 0); rim.rotation.x = Math.PI / 2; rim.userData.noShadow = true;
      L = new THREE.SpotLight(0xffffff, 1, 0, (o.cone || 55) * D2R, 0.6, 2); ly = 0; L.target.position.set(0, -1, 0); g.add(L.target); }
    else if (kind === 'strip') { glow(new THREE.BoxGeometry(o.w * K, o.h * K, o.d * K), 0, o.h / 2, 0); L = new THREE.PointLight(0xffffff, 1, 0, 2); }
    else if (kind === 'floor') { const base = mk(g, new THREE.CylinderGeometry(o.w / 2 * 0.7 * K, o.w / 2 * 0.75 * K, 1 * K, 24), dark, s + '_base', 0, 0.5, 0); base.userData.noShadow = true;
      C(g, 0.4, o.h - 10, 0, (o.h - 10) / 2, 0, dark, s + '_pole', 8); const shade = mk(g, new THREE.CylinderGeometry(o.w / 2 * 0.55 * K, o.w / 2 * K, 10 * K, 24, 1, true), M(s + '_shade', '#efe8da', 0.9, 0, { side: THREE.DoubleSide, transparent: true, opacity: 0.85, emissive: srgb(o.lcolor || '#ffe2b8'), emissiveIntensity: 0.4 }), s + '_shade', 0, o.h - 5, 0); shade.userData.noShadow = true;
      glow(new THREE.SphereGeometry(1.4 * K, 12, 10), 0, o.h - 6, 0); ly = o.h - 6; L = new THREE.PointLight(0xffffff, 1, 0, 2); }
    else if (kind === 'sconce') { B(g, o.w * 0.5, o.h * 0.9, 0.6, 0, o.h / 2, -o.d / 2 + 0.3, dark, s + '_plate'); const sh = mk(g, new THREE.CylinderGeometry(o.w / 2 * 0.7 * K, o.w / 2 * K, o.h * 0.7 * K, 20, 1, true), M(s + '_shade', '#efe8da', 0.9, 0, { side: THREE.DoubleSide, transparent: true, opacity: 0.85, emissive: srgb(o.lcolor || '#ffe2b8'), emissiveIntensity: 0.4 }), s + '_shade', 0, o.h / 2, 0.6); sh.userData.noShadow = true;
      glow(new THREE.SphereGeometry(1.2 * K, 12, 10), 0, o.h / 2, 0.6); lz = 0.6; L = new THREE.PointLight(0xffffff, 1, 0, 2); }
    else glow(new THREE.SphereGeometry(Math.min(o.w, o.d) / 2 * K, 16, 12), 0, o.h / 2, 0);
    if (L) { L.position.set(lx * K, ly * K, lz * K); }
    else if (kind === 'spot') { const can = mk(g, new THREE.CylinderGeometry(o.w / 2 * K, o.w / 2.6 * K, o.h * 0.7 * K, 20, 1, true), M(s + '_can', '#2a2b30', 0.5, 0.4, { side: THREE.DoubleSide }), s + '_can', 0, o.h * 0.6, 0); can.userData.noShadow = true;
      L = new THREE.SpotLight(0xffffff, 1, 0, (o.cone || 40) * D2R, 0.45, 2); L.position.set(0, o.h * 0.4 * K, 0); L.target.position.set(0, -1, 0); g.add(L.target); }
    else { L = new THREE.PointLight(0xffffff, 1, 0, 2); L.position.set(0, o.h / 2 * K, 0); }
    if (L.isSpotLight && !L.target.parent) { L.target.position.set(0, -1, 0); g.add(L.target); }
    L.castShadow = true; L.shadow.mapSize.set(512, 512); L.shadow.bias = -0.002; L.userData.placed = true; g.add(L);
  },
  box(o, g, s) { B(g, o.w, o.h, o.d, 0, o.h / 2, 0, M(s + '_block', o.color || '#8a8fa6', 0.75), s + '_block'); },
  wall(o, g, s) { B(g, o.w, o.h, o.d, 0, o.h / 2, 0, M(s + '_wall', o.color || '#e9e6dd', 0.9), s + '_wall'); },
  powerstrip(o, g, s) { const n = o.sockets || 5, step = Math.min(2, (o.w - 1) / n); B(g, o.w, o.h, o.d, 0, o.h / 2, 0, M(s + '_body', o.color || '#e8e8e4', 0.5), s + '_body'); for (let i = 0; i < n; i++) B(g, 1.1, 0.12, 1.1, (i - (n - 1) / 2) * step, o.h + 0.05, 0, M(s + '_socket', '#2a2c33', 0.6), s + '_socket' + i); },
  service(o, g, s) { // a point the building offers: a supply stub, the stack, the panel, a way out for a flue. Hookups run to the nearest one of the right kind.
    const c = (HK[o.svc] || HK.cold).color, body = M(s + '_svc', c, 0.5, 0.2);
    if (o.svc === 'power') { B(g, o.w, o.h, o.d, 0, o.h / 2, 0, M(s + '_box', '#8d929c', 0.6, 0.4), s + '_box'); B(g, o.w * 0.5, o.h * 0.12, o.d * 0.2, 0, o.h * 0.8, o.d / 2, body, s + '_mark'); }
    else if (o.svc === 'drain') C(g, o.w / 2, o.h, 0, o.h / 2, 0, body, s + '_stack', 20);
    else if (o.svc === 'vent') { const m = C(g, o.w / 2, o.d, 0, o.h / 2, 0, body, s + '_thimble', 24); m.rotation.x = Math.PI / 2; }
    else { B(g, o.w, o.h, 0.6, 0, o.h / 2, 0, M(s + '_plate', '#cfd3da', 0.4, 0.6), s + '_plate'); const m = C(g, 0.7, o.d, 0, o.h / 2, 0, body, s + '_stub', 14); m.rotation.x = Math.PI / 2; }
  },
  clearance(o, g, s) {
    const c = o.color || '#9184d9';
    const m = B(g, o.w, Math.max(o.h, 0.1), o.d, 0, Math.max(o.h, 0.1) / 2 + 0.06, 0, M(s + '_zone', c, 1, 0, { transparent: true, opacity: 0.2, depthWrite: false }), s + '_zone');
    m.userData.noShadow = true;
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(o.w * K, 0.001, o.d * K)), new THREE.LineBasicMaterial({ color: srgb(c), transparent: true, opacity: 0.85 }));
    e.position.y = 0.003; e.name = s + '_outline'; g.add(e);
  },
  // low-poly scale figure, modelled at 72″ and scaled by height; faces the object's front with both hands out at counter height
  person(o, g, s) {
    const inner = new THREE.Group(); inner.name = s + '_figure'; inner.scale.setScalar(o.h / 72); g.add(inner);
    const mat = M(s + '_body', o.color || '#c9ccd3', 0.85, 0, { flatShading: true });
    const up = new THREE.Vector3(0, 1, 0);
    const limb = (name, a, b, ra, rb, seg = 6, sz = 1) => {
      const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), dir = Bv.clone().sub(A), len = dir.length();
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rb * K, ra * K, len * K, seg), mat); m.name = s + '_' + name;
      m.position.copy(A.add(Bv).multiplyScalar(0.5 * K)); m.quaternion.setFromUnitVectors(up, dir.normalize()); m.scale.z = sz; inner.add(m); return m;
    };
    for (const sx of [-1, 1]) {
      const n = sx < 0 ? 'l' : 'r', fz = sx < 0 ? -1.5 : 1; // left foot a little ahead
      B(inner, 3.8, 2.4, 10, sx * 4.2, 1.2, fz - 1.8, mat, s + '_foot_' + n);
      limb('shin_' + n, [sx * 4.2, 2.4, fz], [sx * 4.3, 20, fz * 0.4 - 0.4], 1.7, 2.4);
      limb('thigh_' + n, [sx * 4.3, 20, fz * 0.4 - 0.4], [sx * 3.8, 36, 0.6], 2.5, 3.4);
      limb('upper_arm_' + n, [sx * 8.8, 56.6, -1], [sx * 9.4, 45.5, -3.6], 2.0, 1.7);
      limb('forearm_' + n, [sx * 9.4, 45.5, -3.6], [sx * 6.6, 40.6, -14], 1.65, 1.25);
      const hand = B(inner, 3.2, 1.4, 4.6, sx * 6.1, 40.2, -16.6, mat, s + '_hand_' + n); hand.rotation.y = sx * 0.25;
    }
    limb('pelvis', [0, 33.5, 0.6], [0, 41, 0.5], 6.2, 5.7, 6, 0.62);
    limb('torso', [0, 41, 0.5], [0, 57.2, -0.8], 5.6, 7.7, 6, 0.6);
    limb('shoulders', [-8.6, 57.2, -1], [8.6, 57.2, -1], 2.3, 2.3, 5);
    limb('neck', [0, 58, -1.2], [0, 62.5, -1.8], 2.1, 1.9, 6);
    const head = mk(inner, new THREE.SphereGeometry(4.4 * K, 7, 5), mat, s + '_head', 0, 67.2, -2.2); head.scale.set(0.85, 1.08, 0.98);
  },
  // rolling wood island: 2x2 legs set 1.5 in from the corners, two wheels under the front legs, slat shelves below
  island(o, g, s) { islandBase(o, g, s, o.w, o.d, o.h, o.tiers ?? 2, M(s + '_wood', o.color || '#c9a26b', 0.7), o.wheels ? o.wheels === 'end' : o.w >= o.d); },
  // wooden hood frame on its own: 2x2 legs at the corners, slat roof, 1x4 rails hanging 4 in under the slats on all four sides
  hood_frame(o, g, s) {
    const { w, d, h } = o, wood = texMat(M(s + '_wood', o.color || '#c9a26b', 0.6), 'wood', { realOnly: true }), L = Math.min(2, w / 4, d / 4), lx = w / 2 - L / 2, lz = d / 2 - L / 2, ST = 0.75, RH = Math.min(4, h / 2), RT = 0.75;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, L, h - ST, L, sx * lx, (h - ST) / 2, sz * lz, wood, s + '_leg_' + (sz < 0 ? 'front_' : 'back_') + (sx < 0 ? 'l' : 'r'));
    const ns = 5, sw = d / ns;
    for (let i = 0; i < ns; i++) B(g, w, ST, sw - 0.6, 0, h - ST / 2, -d / 2 + sw * (i + 0.5), wood, s + '_slat_' + (i + 1));
    const ry = h - ST - RH / 2;
    for (const sz of [-1, 1]) B(g, w - 2 * L, RH, RT, 0, ry, sz * (d / 2 - RT / 2), wood, s + '_rail_' + (sz < 0 ? 'front' : 'back'));
    for (const sx of [-1, 1]) B(g, RT, RH, d - 2 * L, sx * (w / 2 - RT / 2), ry, 0, wood, s + '_rail_' + (sx < 0 ? 'l' : 'r'));
  },
  // steel range hood on its own: straight body at the back, an angled skirt under it that flares out the front
  range_hood(o, g, s) {
    const { w, d, h } = o, steel = M(s + '_steel', o.color || '#b9bec6', 0.35, 0.35, { side: THREE.DoubleSide, flatShading: true }), dark = M(s + '_filter', '#3a3d46', 0.6, 0.2);
    const out = Math.min(3.5, d * 0.3), sk = Math.min(3, h * 0.4), z0 = -d / 2 + out, z1 = d / 2;
    B(g, w, h - sk, z1 - z0, 0, sk + (h - sk) / 2, (z0 + z1) / 2, steel, s + '_body');
    prism(g, [[z0, sk], [z1, sk], [z1, 0], [-d / 2, 0]], -w / 2, w / 2, (a, b, e) => [e, b, a], steel, s + '_skirt');
    B(g, w - 1.5, 0.3, d - 2, 0, -0.15, 0, dark, s + '_filter');
  },
  // island base with a wooden range-hood frame on top: 2x2 legs at the outer edges of the top, slat roof, 1x4 rails hanging 4 in
  // under the slats on all four sides, and a steel hood set up inside the rails with an angled skirt out the front
  hood_island(o, g, s) {
    const wood = texMat(M(s + '_wood', o.color || '#c9a26b', 0.6), 'wood', { realOnly: true }), steel = M(s + '_hood_steel', '#b9bec6', 0.35, 0.35, { side: THREE.DoubleSide, flatShading: true }), dark = M(s + '_hood_filter', '#3a3d46', 0.6, 0.2);
    const w = o.w, d = o.d, fh = Math.min(o.frameH ?? 30, o.h - 6), bh = o.h - fh, fd = Math.min(o.frameD ?? 17.5, d), L = Math.min(2, w / 4, fd / 4);
    islandBase(o, g, s, w, d, bh, o.tiers ?? 1, wood);
    const zc = d / 2 - fd / 2, lx = w / 2 - L / 2, lz = fd / 2 - L / 2, ST = 0.75, RH = 4, RT = 0.75, top = bh + fh, zf = zc - fd / 2; // frame sits flush with the back edge
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, L, fh - ST, L, sx * lx, bh + (fh - ST) / 2, zc + sz * lz, wood, s + '_hood_leg_' + (sz < 0 ? 'front_' : 'back_') + (sx < 0 ? 'l' : 'r'));
    const ns = 5, sw = fd / ns;
    for (let i = 0; i < ns; i++) B(g, w, ST, sw - 0.6, 0, top - ST / 2, zc - fd / 2 + sw * (i + 0.5), wood, s + '_hood_slat_' + (i + 1));
    const ry = top - ST - RH / 2;
    for (const sz of [-1, 1]) B(g, w - 2 * L, RH, RT, 0, ry, zc + sz * (fd / 2 - RT / 2), wood, s + '_hood_rail_' + (sz < 0 ? 'front' : 'back'));
    for (const sx of [-1, 1]) B(g, RT, RH, fd - 2 * L, sx * (w / 2 - RT / 2), ry, zc, wood, s + '_hood_rail_' + (sx < 0 ? 'l' : 'r'));
    // hood: a straight body about 7 in tall sits up inside the four rails against the slats and hangs a little below them,
    // then an angled skirt flares out the front. Width assumed 30 in when it fits.
    const hw = Math.max(Math.min(30, w - 2 * L - 0.5), 4), hh = 7, sk = 3, out = 3.5, yT = top - ST, yB = yT - hh, yS = yB - sk, hz0 = zf + RT + 0.25, hz1 = zc + fd / 2 - RT - 0.25;
    B(g, hw, hh, hz1 - hz0, 0, (yT + yB) / 2, (hz0 + hz1) / 2, steel, s + '_range_hood');
    const x0 = -hw / 2, x1 = hw / 2, P = (x, z, y) => [x * K, y * K, z * K];
    const quad = (a, b2, c, d2) => [a, b2, c, a, c, d2];
    const tf = x => P(x, hz0, yB), tb = x => P(x, hz1, yB), bf = x => P(x, hz0 - out, yS), bb = x => P(x, hz1, yS);
    const tri = [quad(tf(x0), tf(x1), bf(x1), bf(x0)), quad(tb(x0), tb(x1), bb(x1), bb(x0)), quad(bf(x0), bf(x1), bb(x1), bb(x0)),
      quad(tf(x0), tb(x0), bb(x0), bf(x0)), quad(tf(x1), tb(x1), bb(x1), bf(x1))].flat(2);
    const skGeo = new THREE.BufferGeometry(); skGeo.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3)); skGeo.computeVertexNormals();
    const skirt = new THREE.Mesh(skGeo, steel); skirt.name = s + '_range_hood_skirt'; g.add(skirt);
    B(g, hw - 1.5, 0.3, hz1 - (hz0 - out) - 2, 0, yS - 0.15, (hz0 - out + hz1) / 2, dark, s + '_range_hood_filter');
  },
  // double-hung sash window. Front (local -z) is the room side. The upper sash is fixed at the back; the lower sash rides 1.5 in in front of it
  // and slides up by o.open (0 shut .. 1 fully raised).
  window(o, g, s) {
    const { w, h } = o, wood = M(s + '_sash', o.color || '#f8f6f1', 0.6), glass = glassMat(s, o, false), S = Math.min(2, w / 6), T = 1.25, half = h / 2, lap = Math.min(1, half / 4);
    const sash = (nm, y0, hh, z) => {
      for (const sx of [-1, 1]) B(g, S, hh, T, sx * (w / 2 - S / 2), y0 + hh / 2, z, wood, s + '_' + nm + '_stile_' + (sx < 0 ? 'l' : 'r'));
      B(g, w - 2 * S, S, T, 0, y0 + S / 2, z, wood, s + '_' + nm + '_rail_bottom'); B(g, w - 2 * S, S, T, 0, y0 + hh - S / 2, z, wood, s + '_' + nm + '_rail_top');
      const m = B(g, w - 2 * S, hh - 2 * S, 0.2, 0, y0 + hh / 2, z, glass, s + '_' + nm + '_glass'); m.userData.noShadow = true; m.renderOrder = 2;
    };
    const lift = Math.max(0, Math.min(1, o.open || 0)) * (half - lap - 2);
    sash('upper', half - lap / 2, half + lap / 2, 0.75);
    sash('lower', lift, half + lap / 2, -0.75);
    B(g, w * 0.25, 0.6, 0.8, 0, lift + 1, -0.75 - T / 2 - 0.4, M(s + '_lift', '#8a8d93', 0.4, 0.3), s + '_lower_lift_handle');
  },
  // door leaf: stiles, rails and muntins around a cols x rows grid of glass lites, clear or frosted
  door(o, g, s) {
    const { w, h } = o, t = o.d, cols = Math.max(1, Math.round(o.cols || 3)), rows = Math.max(1, Math.round(o.rows || 5));
    const gap = Math.max(0, o.gap ?? 1), inS = Math.max(0.5, Math.min(o.inS ?? 5, w / 2 - 1)), inB = Math.max(0.5, o.inB ?? 11), inT = Math.max(0.5, o.inT ?? 4);
    const pw = (w - 2 * inS - (cols - 1) * gap) / cols, ph = (h - inB - inT - (rows - 1) * gap) / rows;
    const wood = texMat(M(s + '_door', o.color || '#f8f6f1', 0.4), o.worn ? 'whitewash_bad' : 'whitewash_worn', { rot: 90 }), brass = M(s + '_knob', '#b48e4f', 0.35, 0.4); // beat-up whitewashed wood, grain running up the door
    const glass = o.panel ? wood : o.paintedGlass ? texMat(M(s + '_glass_painted_over', o.glassColor || '#e8e5dc', 0.8), 'plaster', { bump: 2.5, inches: 10 }) : glassMat(s, o, o.frosted);
    if (pw <= 0.2 || ph <= 0.2) { B(g, w, h, t, 0, h / 2, 0, wood, s + '_slab'); return; }
    for (const sx of [-1, 1]) B(g, inS, h, t, sx * (w / 2 - inS / 2), h / 2, 0, wood, s + '_stile_' + (sx < 0 ? 'l' : 'r'));
    B(g, w - 2 * inS, inB, t, 0, inB / 2, 0, wood, s + '_rail_bottom');
    B(g, w - 2 * inS, inT, t, 0, h - inT / 2, 0, wood, s + '_rail_top');
    const gh = h - inB - inT, gy = inB + gh / 2, x0 = -w / 2 + inS;
    { // raised bevel moulding framing the glazed or panelled field, a few inches in from the door's edges, on both faces
      const bw = 0.9, bt = t + 0.5;
      for (const sx of [-1, 1]) B(g, bw, gh + bw, bt, sx * (w / 2 - inS), gy, 0, wood, s + '_bevel_' + (sx < 0 ? 'l' : 'r'));
      B(g, w - 2 * inS + bw, bw, bt, 0, inB, 0, wood, s + '_bevel_bottom'); B(g, w - 2 * inS + bw, bw, bt, 0, h - inT, 0, wood, s + '_bevel_top');
    }
    if (gap > 0) {
      for (let c = 1; c < cols; c++) B(g, gap, gh, o.panel ? t : t * 0.7, x0 + c * pw + (c - 0.5) * gap, gy, 0, wood, s + '_muntin_v' + c);
      for (let r = 1; r < rows; r++) B(g, w - 2 * inS, gap, o.panel ? t : t * 0.7, 0, inB + r * ph + (r - 0.5) * gap, 0, wood, s + '_muntin_h' + r);
    }
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const m = B(g, pw, ph, o.panel ? t * 0.4 : 0.25, x0 + c * (pw + gap) + pw / 2, inB + r * (ph + gap) + ph / 2, 0, glass, s + (o.panel ? '_panel_' : '_lite_') + (c + 1) + '_' + (r + 1));
      if (!o.panel) { m.userData.noShadow = !o.frosted; m.renderOrder = 2; }
    }
    for (const sz of [-1, 1]) { const k = C(g, 1.1, 2, w / 2 - Math.min(inS, 5) / 2, 36, sz * (t / 2 + 1), brass, s + '_knob_' + (sz < 0 ? 'front' : 'back'), 12); k.rotation.x = Math.PI / 2; k.userData.knob = true; }
  },
  // wall-hung gas tankless heater, sized like a compact indoor non-condensing unit; water and gas stubs below, vent collar on top
  tankless(o, g, s) {
    const { w, d, h } = o, body = M(s + '_case', o.color || '#eceef0', 0.4, 0.05), trim = M(s + '_trim', '#3a3d46', 0.6, 0.2), brass = M(s + '_gas_in', '#b48e4f', 0.35, 0.4), cold = M(s + '_cold_in', '#5f8fc4', 0.4, 0.2), hot = M(s + '_hot_out', '#c4635f', 0.4, 0.2);
    B(g, w, h, d, 0, h / 2, 0, body, s + '_case');
    B(g, w - 1.5, h - 3, 0.2, 0, h / 2, -d / 2 - 0.1, body, s + '_front_panel');
    B(g, 3.2, 1.6, 0.25, 0, h * 0.42, -d / 2 - 0.25, trim, s + '_display');
    C(g, 2.5, 3, 0, h + 1.5, d * 0.1, trim, s + '_vent_collar', 24);
    C(g, 0.55, 2.5, -w * 0.3, -1.25, 0, cold, s + '_cold_in', 12);
    C(g, 0.55, 2.5, 0, -1.25, 0, brass, s + '_gas_in', 12);
    C(g, 0.55, 2.5, w * 0.3, -1.25, 0, hot, s + '_hot_out', 12);
  },
  // low modern leather armchair: arms taper 5 in at the front to 4 in at the back, seat 15 in up, arms 22 in up, 6 in legs, back leans a little
  chair(o, g, s) {
    const { w, d, h } = o, leather = texMat(M(s + '_leather', o.color || '#5c351d', 0.3, 0.02), 'leather'), leg = M(s + '_leg', '#2b2d35', 0.6, 0.2);
    const hw = w / 2, zf = -d / 2, zb = d / 2, LG = 6, ST = Math.min(15, h - 4), AT = Math.min(22, h - 1), A0 = 5, A1 = 4, SD = Math.min(22, d - 8), AL = SD + 6;
    for (const sx of [-1, 1]) for (const z of [zf + 2.5, zf + AL - 2.5]) B(g, 1.5, LG, 1.5, sx * (hw - 2.5), LG / 2, z, leg, s + '_leg');
    softBox(g, w - 2 * A0 + 1, 4, AL, 0, LG + 2, zf + AL / 2, leather, s + '_base', 0.8);
    softBox(g, w - 2 * A0 - 0.6, ST - LG - 3.6, SD, 0, LG + 3.6 + (ST - LG - 3.6) / 2, zf + SD / 2 + 0.25, leather, s + '_seat_cushion', 1.8);
    for (const sx of [-1, 1]) softPrism(g, [[hw, zf], [hw, zf + AL], [hw - A1, zf + AL], [hw - A0, zf]], LG, AT, (a, b, e) => [sx * a, e, b], leather, s + '_arm_' + (sx < 0 ? 'l' : 'r'), 1.3);
    const bw = (w - 2 * A1) / 2 + 0.3;
    softPrism(g, [[zf + SD, LG + 4], [zf + AL, LG + 4], [zb, h], [zb - 5.2, h]], -bw, bw, (a, b, e) => [e, b, a], leather, s + '_back', 1.6);
  },
  footstool(o, g, s) {
    const { w, d, h } = o, leather = texMat(M(s + '_leather', o.color || '#5c351d', 0.3, 0.02), 'leather'), leg = M(s + '_leg', '#2b2d35', 0.6, 0.2), LG = Math.min(6, h - 2);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B(g, 1.5, LG, 1.5, sx * (w / 2 - 2.25), LG / 2, sz * (d / 2 - 2.25), leg, s + '_leg');
    softBox(g, w - 0.5, 3, d - 0.5, 0, LG + 1.5, 0, leather, s + '_base', 0.6);
    softBox(g, w, h - LG - 2.6, d, 0, LG + 2.6 + (h - LG - 2.6) / 2, 0, leather, s + '_cushion', 1.8);
  },
  // countertop / portable dishwasher: a plain box on four feet with a drop-down door and a control strip. Front is local -z.
  dishwasher(o, g, s) {
    const { w, d, h } = o, body = texMat(M(s + '_brushed_steel', o.color || '#d9dcdf', 0.24, 0.8), 'brushed', { rot: 90 }), trim = M(s + '_trim', '#3a3d46', 0.6, 0.2), steel = M(s + '_handle', '#d0d3d7', 0.3, 0.35), F = 0.6;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) C(g, 0.7, F, sx * (w / 2 - 1.5), F / 2, sz * (d / 2 - 1.5), trim, s + '_foot', 10);
    B(g, w, h - F, d - 0.5, 0, F + (h - F) / 2, 0.25, body, s + '_case');
    B(g, w - 0.6, h - F - 3.2, 0.5, 0, F + (h - F - 3.2) / 2 + 0.3, -d / 2 + 0.25, body, s + '_door');
    B(g, w - 0.6, 2.4, 0.5, 0, h - 1.5, -d / 2 + 0.25, trim, s + '_control_strip');
    B(g, w * 0.6, 0.6, 0.9, 0, h - 3.6, -d / 2 - 0.4, steel, s + '_door_handle');
  },
  // hanging lamp with a tent-style photo diffuser: a square softbox flaring downward, on a solid pipe that always reaches the ceiling
  pendant(o, g, s) {
    const { w, d, h } = o, len = Math.max(0, ROOM.h - ((o.z || 0) + h)), lit = state.lights?.lamp?.on;
    const nylon = M(s + '_tent_black_nylon', o.color || '#151517', 0.75, 0, { side: THREE.DoubleSide, flatShading: false });
    const cloth = M(s + '_diffuser_face', '#f4f1e8', 0.9, 0, { side: THREE.DoubleSide, transparent: true, opacity: 0.93, emissive: srgb('#ffe9c4'), emissiveIntensity: lit ? 0.9 : 0.03 });
    const metal = M(s + '_pipe', '#3a3d46', 0.5, 0.3);
    // flash tent: four sides, each arching out and down from the small ring at the socket to a rectangular opening, with the translucent face across it
    const tent = mk(g, tentGeo(w, d, h - 1), nylon, s + '_tent', 0, 1, 0);
    const face = mk(g, new THREE.BoxGeometry((w - 0.6) * K, 0.3 * K, (d - 0.6) * K), cloth, s + '_diffuser_face', 0, 1.1, 0);
    for (const [bw, bd, bx, bz] of [[w, 0.5, 0, d / 2 - 0.25], [w, 0.5, 0, -d / 2 + 0.25], [0.5, d, w / 2 - 0.25, 0], [0.5, d, -w / 2 + 0.25, 0]]) mk(g, new THREE.BoxGeometry(bw * K, 1.2 * K, bd * K), nylon, s + '_tent_rim', bx, 0.6, bz).userData.noShadow = true; // black lip around the opening
    tent.userData.noShadow = true; face.userData.noShadow = true; face.userData.diffuser = true;
    C(g, 1.6, 3, 0, h - 0.5, 0, metal, s + '_socket', 12);
    if (len > 0) { C(g, 0.4, len, 0, h + len / 2, 0, metal, s + '_pipe', 10); C(g, 2.6, 0.6, 0, h + len - 0.3, 0, metal, s + '_ceiling_plate', 16); }
  },
  // curtain on a rod: w = rod length, h = drop from rod to hem, bottom at the object's elevation. Each side can be closed,
  // tied back from the centre, bunched fully open, or absent. "left" and "right" are as seen from the front.
  curtain(o, g, s) {
    const { w, h } = o, half = w / 2, fabric = texMat(M(s + '_fabric', o.color || '#86c9c8', 0.95, 0, { side: THREE.DoubleSide }), 'fabric'), metal = M(s + '_rod', '#3a3d46', 0.5, 0.3);
    const rod = C(g, o.tension ? 0.4 : 0.5, o.tension ? w : w + 4, 0, h + 0.8, 0, metal, s + '_rod', 10); rod.rotation.z = Math.PI / 2;
    if (o.tension) for (const sx of [-1, 1]) { const cap = C(g, 0.6, 0.5, sx * (half - 0.25), h + 0.8, 0, metal, s + '_rod_end', 10); cap.rotation.z = Math.PI / 2; } // tension rod: fits between the jambs
    else for (const sx of [-1, 1]) mk(g, new THREE.SphereGeometry(1 * K, 10, 8), metal, s + '_finial', sx * (half + 2.4), h + 0.8, 0);
    const panel = (side, mode, nm) => {
      if (!mode || mode === 'none') return;
      if (mode === 'tied') {
        const xs = side * half, ht = h * 0.45, xt = side * half * 0.72, xb = side * half * 0.66;
        prism(g, [[xs, h], [0, h], [xt, ht], [xs, ht]], -0.5, 0.5, (a, b, e) => [a, b, e], fabric, s + '_panel_' + nm + '_upper');
        prism(g, [[xs, ht], [xt, ht], [xb, 0], [xs, 0]], -0.5, 0.5, (a, b, e) => [a, b, e], fabric, s + '_panel_' + nm + '_lower');
        B(g, Math.abs(xs - xt) + 0.6, 1.2, 1.6, (xs + xt) / 2, ht, 0, metal, s + '_tieback_' + nm);
        return;
      }
      const span = mode === 'open' ? Math.max(3, half * 0.16) : half, n = mode === 'open' ? 4 : Math.max(3, Math.round(half / 3)), pw = span / n, wave = mode === 'open' ? 0.8 : 0.45;
      for (let i = 0; i < n; i++) B(g, pw + 0.05, h, 0.5, side * (half - pw * (i + 0.5)), h / 2, i % 2 ? wave : -wave, fabric, s + '_panel_' + nm);
    };
    panel(1, o.left ?? 'tied', 'left'); panel(-1, o.right ?? 'tied', 'right');
  },
  sink_cabinet(o, g, s) {
    const inner = new THREE.Group(); inner.name = s + '_measured';
    inner.scale.set(o.w / 51, o.h / 37.8, o.d / 29.25); g.add(inner);
    // Everything below is in the cabinet's own measured inches: x from the middle (51 wide), up from the floor, z from the middle with the wall side negative.
    const at = (x0, x1, y0, y1, z0, z1, mat, name) => { const geo = new THREE.BoxGeometry((x1 - x0) * K, (y1 - y0) * K, (z1 - z0) * K); geo.translate((x0 + x1) / 2 * K, (y0 + y1) / 2 * K, (z0 + z1) / 2 * K); const m = new THREE.Mesh(geo, mat); m.name = name; inner.add(m); return m; };
    const rrect = (path, w, d, r, cx = 0, cy = 0) => { const a = w / 2, b = d / 2; path.moveTo(cx - a + r, cy - b); path.lineTo(cx + a - r, cy - b); path.absarc(cx + a - r, cy - b + r, r, -Math.PI / 2, 0); path.lineTo(cx + a, cy + b - r); path.absarc(cx + a - r, cy + b - r, r, 0, Math.PI / 2); path.lineTo(cx - a + r, cy + b); path.absarc(cx - a + r, cy + b - r, r, Math.PI / 2, Math.PI); path.lineTo(cx - a, cy - b + r); path.absarc(cx - a + r, cy - b + r, r, Math.PI, Math.PI * 1.5); return path; };
    const flatUp = (geo, x, y, z, mat, name) => { geo.rotateX(-Math.PI / 2); geo.scale(K, K, K); return mk(inner, geo, mat, name, x, y, z); }; // a drawn outline laid flat, its thickness going up
    const XL = -25.5, XR = 25.5, ZB = -14.625, ZF = 12.875, CT = 34.5, TT = 37.5; // cabinet sides, wall side, front, top of the carcass, top of the tile
    const PX0 = -20.5, PX1 = 4.5, PZ0 = -14.125, PZ1 = 10.875; // the 25 x 25 sink unit set into the top
    const BW = 21, BD = 18, BX = -8, BZ = PZ1 - 2 - BD / 2, DEPTH = 8.5; // bowl: 2 in in from the left, right and front of the unit, 5 in in from the back
    const paintM = texMat(M(s + '_sink_unit', '#f9f8f3', 0.7), 'whitewash'), tileM = texMat(M(s + '_counter_tile_3in', '#f7f7f3', 0.22), 'tile'), steel = texMat(M(s + '_basin', '#d9dcdf', 0.22, 0.8), 'brushed'), chrome = M(s + '_faucet', '#c4c9d0', 0.18, 0.95), inside = M(s + '_cabinet_inside', '#8a8478', 0.9);
    // hollow carcass: sides, back, floor, and a front that is solid behind the doors or an open frame when the doors are hidden
    at(XL, XL + 0.75, 0, CT, ZB, ZF, paintM, s + '_sink_unit'); at(XR - 0.75, XR, 0, CT, ZB, ZF, paintM, s + '_sink_unit'); at(XL + 0.75, XR - 0.75, 0, CT, ZB, ZB + 0.5, inside, s + '_cabinet_back'); at(XL + 0.75, XR - 0.75, 4, 4.75, ZB + 0.5, ZF - 0.75, inside, s + '_cabinet_floor');
    if (o.noDoors) { at(XL + 0.75, XR - 0.75, 0, 5, ZF - 0.75, ZF, paintM, s + '_sink_unit'); at(XL + 0.75, XR - 0.75, 27.5, CT, ZF - 0.75, ZF, paintM, s + '_sink_unit'); for (const [a, b] of [[XL + 0.75, XL + 1], [-8, -6.5], [10, 11.5], [XR - 1, XR - 0.75]]) at(a, b, 5, 27.5, ZF - 0.75, ZF, paintM, s + '_sink_unit'); }
    else at(XL + 0.75, XR - 0.75, 0, CT, ZF - 0.75, ZF, paintM, s + '_sink_unit');
    // white tile top, laid around the sink unit
    at(XL, PX0, CT, TT, ZB, ZF, tileM, s + '_counter_tile_3in'); at(PX1, XR, CT, TT, ZB, ZF, tileM, s + '_counter_tile_3in'); at(PX0, PX1, CT, TT, PZ1, ZF, tileM, s + '_counter_tile_3in'); at(PX0, PX1, CT, TT, ZB, PZ0, tileM, s + '_counter_tile_3in');
    { // stainless drop-in sink: flat rim and back deck, bowl walls, bowl floor, drain
      const pcx = (PX0 + PX1) / 2, pcz = (PZ0 + PZ1) / 2, hx = BX - pcx, hy = -(BZ - pcz), R0 = 2.5;
      const rim = rrect(new THREE.Shape(), 25, 25, 0.6); rim.holes.push(rrect(new THREE.Path(), BW, BD, R0, hx, hy));
      flatUp(new THREE.ExtrudeGeometry(rim, { depth: 0.3, bevelEnabled: false, curveSegments: 6 }), pcx, TT, pcz, steel, s + '_sink_rim');
      const wallS = rrect(new THREE.Shape(), BW + 0.3, BD + 0.3, R0 + 0.15); wallS.holes.push(rrect(new THREE.Path(), BW, BD, R0));
      flatUp(new THREE.ExtrudeGeometry(wallS, { depth: DEPTH, bevelEnabled: false, curveSegments: 6 }), BX, TT + 0.3 - DEPTH, BZ, steel, s + '_basin_8p5_deep');
      flatUp(new THREE.ExtrudeGeometry(rrect(new THREE.Shape(), BW + 0.3, BD + 0.3, R0 + 0.15), { depth: 0.2, bevelEnabled: false, curveSegments: 6 }), BX, TT + 0.1 - DEPTH, BZ, steel, s + '_basin_floor');
      C(inner, 1.6, 0.12, BX, TT + 0.36 - DEPTH, BZ, M(s + '_drain', '#3a3d46', 0.4, 0.8), s + '_drain', 16);
      const FZ = (PZ0 + BZ - BD / 2) / 2; // the old faucet stands on the deck behind the bowl
      C(inner, 0.8, 3.6, BX, TT + 2.1, FZ, chrome, s + '_faucet_base', 12);
      tube(inner, [BX, TT + 3.5, FZ], [BX, TT + 2.4, FZ + 6.4], 0.5, chrome, s + '_faucet_spout');
      C(inner, 1, 1, BX, TT + 4.4, FZ, chrome, s + '_faucet_cap', 12);
      tube(inner, [BX, TT + 5.1, FZ - 0.5], [BX, TT + 5.9, FZ + 6.9], 0.3, chrome, s + '_faucet_lever');
    }
    if (!o.noDoors) for (const grp of SHELL.groups) if (grp.part === 'sink_cabinet_doors' || grp.part === 'cabinet_pulls_assumed') {
      const c = grp.color, mat = grp.part === 'sink_cabinet_doors' ? texMat(M(s + '_' + grp.part, '#f9f8f3', 0.7), 'whitewash') : M(s + '_' + grp.part, '#' + new THREE.Color().setRGB(c[0] / 255, c[1] / 255, c[2] / 255, THREE.SRGBColorSpace).getHexString(THREE.SRGBColorSpace), 0.75);
      mat.flatShading = true;
      const m = new THREE.Mesh(groupGeo(grp, 25.5, 141.375, 0), mat); m.name = s + '_' + grp.part; inner.add(m);
    }
  },
};
// ---------- model browser: your own folders of 3D files, and files downloaded from GrabCAD ----------
const MODEL_EXT = ['stl', 'obj', 'glb', 'gltf', 'fbx', 'ply', '3mf'], Z_UP_EXT = ['stl', 'ply', '3mf'];
const MODEL_UNIT = { stl: 'mm', '3mf': 'mm', fbx: 'cm', glb: 'm', gltf: 'm', obj: 'm', ply: 'm' }, UNIT_IN = { mm: 1 / 25.4, cm: 1 / 2.54, m: 39.3701, in: 1, ft: 12 };
const modelTpl = new Map(), modelWait = new Map(), modelFiles = new Map(); // parsed models by file id; loads in flight; files held for this visit
const extOf = n => (String(n).split('.').pop() || '').toLowerCase(), baseOf = n => String(n).split('/').pop().replace(/\.[^.]+$/, '');
const jsm = p => import(new URL('../vendor/three187/jsm/' + p, import.meta.url).href);
// The files are kept in the browser's own database, so the folders are still listed after a reload.
let mdb = null;
function modelDB() { return mdb || (mdb = new Promise((res, rej) => { try { const rq = indexedDB.open('reno-layout-editor-models', 1); rq.onupgradeneeded = () => { rq.result.createObjectStore('files'); rq.result.createObjectStore('index'); }; rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error); } catch (e) { rej(e); } })); }
async function mtx(mode, fn) { const db = await modelDB(); return new Promise((res, rej) => { const tx = db.transaction(['files', 'index'], mode), out = fn(tx.objectStore('files'), tx.objectStore('index')); tx.oncomplete = () => res(out && out.result); tx.onerror = tx.onabort = () => rej(tx.error); }); }
async function storeModels(list) { // list: [{ id, folder, name, size, blob }]
  for (const f of list) modelFiles.set(f.id, f.blob);
  try { await mtx('readwrite', (files, index) => { for (const f of list) { files.put(f.blob, f.id); index.put({ id: f.id, folder: f.folder, name: f.name, size: f.size }, f.id); } }); return true; } catch (e) { return false; }
}
async function modelIndex() { let saved = []; try { saved = await mtx('readonly', (files, index) => index.getAll()) || []; } catch (e) {} const ids = new Set(saved.map(m => m.id)); for (const [id, b] of modelFiles) if (!ids.has(id)) saved.push({ id, folder: id.split('/')[0], name: id.split('/').slice(1).join('/'), size: b.size }); return saved.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })); }
async function modelBlob(id) { if (modelFiles.has(id)) return modelFiles.get(id); try { return await mtx('readonly', files => files.get(id)); } catch (e) { return null; } }
// Read a 3D file into plain pieces: upright, centred, standing on the floor, sizes still in the file's own units.
async function parseModel(name, buf) {
  const ext = extOf(name); let root = new THREE.Group();
  if (ext === 'stl') { const { STLLoader } = await jsm('loaders/STLLoader.js'); root.add(new THREE.Mesh(new STLLoader().parse(buf), new THREE.MeshStandardMaterial())); }
  else if (ext === 'ply') { const { PLYLoader } = await jsm('loaders/PLYLoader.js'); const geo = new PLYLoader().parse(buf); if (!geo.index) throw new Error('this PLY is a point cloud; use Load kitchen scan / Import file for those'); root.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: !!geo.attributes.color }))); }
  else if (ext === 'obj') { const { OBJLoader } = await jsm('loaders/OBJLoader.js'); root = new OBJLoader().parse(new TextDecoder().decode(buf)); }
  else if (ext === 'glb' || ext === 'gltf') { const { GLTFLoader } = await jsm('loaders/GLTFLoader.js'); root = (await new GLTFLoader().parseAsync(buf, '')).scene; }
  else if (ext === 'fbx') { const { FBXLoader } = await jsm('loaders/FBXLoader.js'); root = new FBXLoader().parse(buf, ''); }
  else if (ext === '3mf') { const { ThreeMFLoader } = await jsm('loaders/3MFLoader.js'); root = new ThreeMFLoader().parse(buf); }
  else throw new Error('unsupported file type .' + ext);
  root.updateMatrixWorld(true); const parts = [], box = new THREE.Box3();
  root.traverse(m => { if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
    const geo = m.geometry.clone(); geo.applyMatrix4(m.matrixWorld); if (Z_UP_EXT.includes(ext)) geo.rotateX(-Math.PI / 2); if (!geo.attributes.normal) geo.computeVertexNormals();
    geo.computeBoundingBox(); box.union(geo.boundingBox); const mt = [].concat(m.material)[0] || {};
    if (mt.map) mt.map.userData.shared = true;
    parts.push({ geo, name: slug(m.name || 'part') + (parts.length ? '_' + parts.length : ''), color: mt.color && ext !== 'stl' ? '#' + mt.color.getHexString() : null, map: mt.map || null, vc: !!(mt.vertexColors && geo.attributes.color), rough: mt.roughness, metal: mt.metalness }); });
  if (!parts.length || box.isEmpty()) throw new Error('no surfaces found in the file');
  const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3()); for (const q of parts) q.geo.translate(-c.x, -box.min.y, -c.z);
  // detect which horizontal direction has the most surface area facing outward → that's the front
  let areaX = 0, areaZ = 0; // projected area in the XY plane (front/back = Z) vs ZY plane (sides = X)
  for (const q of parts) { const pos = q.geo.attributes.position, idx = q.geo.index; const nrm = q.geo.attributes.normal;
    if (!nrm) continue; const step = idx ? 1 : 3, count = idx ? idx.count / 3 : pos.count / 3;
    for (let f = 0; f < count; f++) {
      const i0 = idx ? idx.getX(f * 3) : f * 3, i1 = idx ? idx.getX(f * 3 + 1) : f * 3 + 1, i2 = idx ? idx.getX(f * 3 + 2) : f * 3 + 2;
      const nx = (nrm.getX(i0) + nrm.getX(i1) + nrm.getX(i2)) / 3, nz = (nrm.getZ(i0) + nrm.getZ(i1) + nrm.getZ(i2)) / 3;
      // triangle area via cross product
      const ax = pos.getX(i1) - pos.getX(i0), ay = pos.getY(i1) - pos.getY(i0), az = pos.getZ(i1) - pos.getZ(i0);
      const bx = pos.getX(i2) - pos.getX(i0), by = pos.getY(i2) - pos.getY(i0), bz = pos.getZ(i2) - pos.getZ(i0);
      const area = 0.5 * Math.sqrt((ay*bz-az*by)**2 + (az*bx-ax*bz)**2 + (ax*by-ay*bx)**2);
      areaZ += area * Math.abs(nz); areaX += area * Math.abs(nx);
    }
  }
  // facing: 0 = front is -Z (default camera angle), 90 = front is +X, etc.
  // if most detail faces X, rotate 90 so the camera sees it
  const facing = areaX > areaZ * 1.3 ? 90 : 0;
  return { parts, size: [Math.max(sz.x, 1e-6), Math.max(sz.y, 1e-6), Math.max(sz.z, 1e-6)], ext, facing };
}
function ensureModel(id) { // parse once, then rebuild anything that was waiting on it
  if (modelTpl.has(id)) return Promise.resolve(modelTpl.get(id)); if (modelWait.has(id)) return modelWait.get(id);
  const job = (async () => { const blob = await modelBlob(id); if (!blob) throw new Error('the file is no longer stored in this browser; add its folder again'); const tpl = await parseModel(id, await blob.arrayBuffer()); modelTpl.set(id, tpl); if (state.objects.some(o => o.src === id || o.rep === id)) syncAllObjects(); return tpl; })();
  modelWait.set(id, job); job.catch(e => console.warn('Model ' + id + ': ' + (e && e.message))); return job;
}
// Real-world size in inches. Files rarely say what unit they are in, so: figures of people stand 5 ft 8; otherwise the file type's usual unit,
// and if that gives something absurdly small or large, the unit that gives a furniture-sized thing.
function modelInches(tpl, id) {
  const [sx, sy, sz] = tpl.size, big = Math.max(sx, sy, sz); let k = UNIT_IN[MODEL_UNIT[tpl.ext] || 'm'];
  if (/people|person|human|figure|\bman\b|woman|character/i.test(id) && sy >= big * 0.35) k = 68 / sy; // also a row of figures in one file
  else if (big * k < 2 || big * k > 400) { const fit = Object.values(UNIT_IN).find(u => big * u >= 4 && big * u <= 200); k = fit || 36 / big; }
  return { w: +(sx * k).toFixed(2), h: +(sy * k).toFixed(2), d: +(sz * k).toFixed(2) };
}
async function addModel(id, at) {
  let tpl; try { tpl = await ensureModel(id); } catch (e) { toast('Could not read that model: ' + (e && e.message || e)); return; }
  const p = at || toP(controls.target), o = { id: uid('o'), type: 'model', name: baseOf(id), src: id, x: snapStep(p.x), y: snapStep(p.y), z: 0, rot: 0, ...modelInches(tpl, id) };
  state.objects.push(o); syncObj(o); applyVisibility(); state.sel = { kind: 'object', id: o.id }; commit(); renderAll();
}
ICON.model = 'ph-cube';
BUILD.model = (o, g, s) => {
  const tpl = modelTpl.get(o.src);
  if (!tpl) { B(g, o.w, o.h, o.d, 0, o.h / 2, 0, M(s + '_loading', '#8d8fa3', 0.9, 0, { transparent: true, opacity: 0.3 }), s + '_placeholder'); ensureModel(o.src); return; } // stand-in box until the file is read
  modelInto(g, s, tpl, o, o.up || 0, 0, false);
};
// the model's own size once tipped (up 1 / 2: a quarter turn forward or back, for files that come in lying down) and turned (rot: quarter turns on the floor)
const modelDims = (tpl, up, rot) => { const t = tpl.size, a = up ? [t[0], t[2], t[1]] : t; return (rot / 90) % 2 ? [a[2], a[1], a[0]] : a; };
// put a parsed model into an object's group, filling the object's width, height and depth
function modelInto(g, s, tpl, o, up, rot, standIn) {
  const ns = modelDims(tpl, up, rot), inner = new THREE.Group(); inner.name = s + '_model'; inner.scale.set(o.w * K / ns[0], o.h * K / ns[1], o.d * K / ns[2]); g.add(inner);
  const yaw = new THREE.Group(); yaw.rotation.y = rot * D2R; inner.add(yaw);
  const piv = new THREE.Group(); yaw.add(piv); if (up) { piv.rotation.x = up === 1 ? -Math.PI / 2 : Math.PI / 2; piv.position.set(0, tpl.size[2] / 2, (up === 1 ? 1 : -1) * tpl.size[1] / 2); }
  for (const q of tpl.parts) { const mat = M(s + '_' + q.name, (standIn ? q.color || o.color : o.color || q.color) || '#c9c5bc', q.rough ?? 0.78, q.metal ?? 0, { side: THREE.DoubleSide }); if (q.map) mat.map = q.map; if (q.vc) mat.vertexColors = true; const m = new THREE.Mesh(q.geo, mat); m.name = s + '_' + q.name; m.userData.keepUV = true; piv.add(m); }
}
// A model can stand in for any object: the object keeps its name, place, group and measured height, and is drawn as the model.
function fitRep(o, tpl) { const a = modelDims(tpl, o.repUp || 0, o.repRot || 0), k = o.h / a[1]; o.w = +(a[0] * k).toFixed(2); o.d = +(a[2] * k).toFixed(2); } // keep the height, take the model's proportions
async function assignRep(o, id) {
  let tpl; try { tpl = await ensureModel(id); } catch (e) { toast('Could not read that model: ' + (e && e.message || e)); return; }
  if (!o.rep) o.repPrev = { w: o.w, d: o.d }; o.rep = id; o.repUp = 0; o.repRot = 0; fitRep(o, tpl); syncObj(o); commit(); renderAll(); toast(o.name + ' now shows as ' + baseOf(id));
}
function clearRep(o) { if (o.repPrev) { o.w = o.repPrev.w; o.d = o.repPrev.d; } delete o.rep; delete o.repUp; delete o.repRot; delete o.repPrev; syncObj(o); commit(); renderAll(); }
// small picture of a model for the browser, drawn with the editor's own renderer into an off-screen buffer
let thumbKit = null;
function modelThumb(tpl) {
  const S = 144; if (!thumbKit) { const sc = new THREE.Scene(); sc.background = new THREE.Color(0x2a2b33); sc.add(new THREE.HemisphereLight(0xffffff, 0x555560, 1.6)); const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(2, 3, 2.5); sc.add(dl);
    thumbKit = { sc, cam: new THREE.PerspectiveCamera(28, 1, 0.001, 1e6), rt: new THREE.WebGLRenderTarget(S, S), grp: new THREE.Group(), cv: document.createElement('canvas'), lut: Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * Math.pow(i / 255, 1 / 2.2))) }; sc.add(thumbKit.grp); thumbKit.cv.width = thumbKit.cv.height = S; }
  const T = thumbKit, mats = []; T.grp.clear();
  for (const q of tpl.parts) { const mat = new THREE.MeshStandardMaterial({ color: q.color || '#d6d2c8', map: q.map || null, vertexColors: q.vc, roughness: 0.8, side: THREE.DoubleSide }); mats.push(mat); T.grp.add(new THREE.Mesh(q.geo, mat)); }
  if (tpl.facing) T.grp.rotation.y = tpl.facing * D2R;
  const [sx, sy, sz] = tpl.size, r = Math.hypot(sx, sy, sz) / 2, dist = r / Math.sin(14 * D2R) * 1.05; T.cam.near = dist / 100; T.cam.far = dist * 10; T.cam.position.set(dist * 0.55, sy / 2 + dist * 0.28, dist * 0.78); T.cam.lookAt(0, sy / 2, 0); T.cam.updateProjectionMatrix();
  const prev = R.getRenderTarget(), clip = R.localClippingEnabled, px = new Uint8Array(S * S * 4); R.localClippingEnabled = false; R.setRenderTarget(T.rt); R.render(T.sc, T.cam); R.readRenderTargetPixels(T.rt, 0, 0, S, S, px); R.setRenderTarget(prev); R.localClippingEnabled = clip;
  mats.forEach(m => m.dispose()); T.grp.clear(); T.grp.rotation.y = 0;
  const ctx = T.cv.getContext('2d'), im = ctx.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = ((S - 1 - y) * S + x) * 4, b = (y * S + x) * 4; im.data[b] = T.lut[px[a]]; im.data[b + 1] = T.lut[px[a + 1]]; im.data[b + 2] = T.lut[px[a + 2]]; im.data[b + 3] = 255; }
  ctx.putImageData(im, 0, 0); return T.cv.toDataURL('image/jpeg', 0.82);
}
function initModelBrowser() {
  const css = document.createElement('style'); css.textContent = `
    #mdlg .dialog { width: min(920px, 94vw); max-width: none; } #mdlg .dialog-body { display: flex; flex-direction: column; gap: 10px; min-height: 420px; }
    #mGrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 8px; overflow: auto; max-height: 52vh; padding: 2px; align-content: start; }
    .mtile { display: flex; flex-direction: column; gap: 4px; padding: 6px; border-radius: 8px; border: 1px solid var(--color-border, #3a3b46); background: transparent; color: inherit; cursor: pointer; font: inherit; font-size: 11px; text-align: center; }
    .mtile:hover { border-color: var(--color-accent, #8f7cf6); } .mtile .pic { aspect-ratio: 1; border-radius: 5px; background: #2a2b33 center / cover no-repeat; display: grid; place-items: center; opacity: .9; }
    .mtile span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .mfold { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .mchip { display: inline-flex; gap: 6px; align-items: center; padding: 3px 4px 3px 10px; border-radius: 999px; border: 1px solid var(--color-border, #3a3b46); font-size: 12px; cursor: pointer; background: transparent; color: inherit; }
    .mchip.on { border-color: var(--color-accent, #8f7cf6); } .mchip b { font-weight: 500; } .mchip i { opacity: .6; font-style: normal; padding: 0 5px; }
    #mdlg.drag .dialog { outline: 2px dashed var(--color-accent, #8f7cf6); }`; document.head.appendChild(css);
  const wrap = document.createElement('div'); wrap.className = 'dialog-backdrop'; wrap.id = 'mdlg';
  wrap.innerHTML = `<div class="dialog" role="dialog" aria-labelledby="mdlgT"><div class="dialog-title" id="mdlgT">Models</div><div class="dialog-body">
    <div class="seg" id="mTabs"><label class="seg-opt"><input type="radio" name="mtab" value="folders" checked>My folders</label><label class="seg-opt"><input type="radio" name="mtab" value="grabcad">GrabCAD</label></div>
    <div id="mFolders" style="display:flex;flex-direction:column;gap:10px">
      <div style="display:flex;gap:6px"><button class="btn btn-primary" id="mAddFolder"><i class="ph ph-folder-plus"></i>Add folder</button><button class="btn btn-secondary" id="mAddFiles"><i class="ph ph-file-plus"></i>Add files</button><input class="input" id="mSearch" placeholder="Filter by name" style="flex:1"></div>
      <div class="mfold" id="mChips"></div><div id="mGrid"></div>
      <p class="note" id="mNote">Reads STL, OBJ, GLB / glTF, FBX, 3MF and PLY meshes, and zip files of them. You can also drop a folder or files anywhere on this window. Click a model to put it in the room.</p></div>
    <div id="mGrab" style="display:none;flex-direction:column;gap:10px">
      <div style="display:flex;gap:6px"><input class="input" id="mQuery" placeholder="Search GrabCAD, e.g. range hood, tankless water heater" style="flex:1"><a class="btn btn-primary" id="mGo" target="_blank" rel="noopener" href="https://grabcad.com/library">Search on GrabCAD<i class="ph ph-arrow-square-out"></i></a></div>
      <p class="note">GrabCAD has no way for another page to search or download its library, and downloads need your GrabCAD sign-in, so the search opens on grabcad.com in a new tab. Download the model there, then bring the file (or the whole zip) in here. STL, OBJ, GLB, FBX and 3MF files load; STEP, IGES and native SolidWorks or Fusion files do not yet, so pick a model that includes one of the mesh formats.</p>
      <div style="display:flex;gap:6px"><button class="btn btn-secondary" id="mGrabImport"><i class="ph ph-download-simple"></i>Bring in downloaded files</button></div></div>
    </div><div class="dialog-actions"><span class="note" id="mStatus" style="flex:1"></span><button class="hbtn" id="mClose" title="Close"><i class="ph ph-x"></i></button></div></div>
    <input type="file" id="mDirIn" webkitdirectory multiple hidden><input type="file" id="mFileIn" multiple hidden accept=".stl,.obj,.glb,.gltf,.fbx,.ply,.3mf,.zip">`;
  document.body.appendChild(wrap);
  const q = sel => wrap.querySelector(sel), grid = q('#mGrid'), status = t => { q('#mStatus').textContent = t || ''; };
  let all = [], folder = null, grabNext = false, assignTo = null; const thumbQ = []; let thumbBusy = false;
  const show = id => { assignTo = id || null; const o = assignTo && state.objects.find(x => x.id === assignTo); q('#mdlgT').textContent = o ? 'Pick a model for ' + o.name : 'Models'; wrap.classList.add('open'); refresh(); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); thumbQ.push(e.target); pump(); } }, { root: grid, rootMargin: '120px' }) : null;
  async function pump() { // draw the pictures a few at a time, only for tiles that are on screen
    if (thumbBusy) return; thumbBusy = true;
    while (thumbQ.length) { const t = thumbQ.shift(), m = all.find(a => a.id === t.dataset.id); if (!m || !t.isConnected) continue;
      try { const tpl = await ensureModel(m.id); m.thumb = modelThumb(tpl); t.querySelector('.pic').style.backgroundImage = `url(${m.thumb})`; t.querySelector('.pic').textContent = ''; mtx('readwrite', (files, index) => index.put({ id: m.id, folder: m.folder, name: m.name, size: m.size, thumb: m.thumb }, m.id)).catch(() => {}); }
      catch (e) { t.querySelector('.pic').textContent = '?'; t.title = String(e && e.message || e); }
      await new Promise(r => setTimeout(r, 0)); }
    thumbBusy = false;
  }
  function draw() {
    const folders = [...new Set(all.map(m => m.folder))]; if (folder && !folders.includes(folder)) folder = null;
    q('#mChips').innerHTML = folders.length ? folders.map(f => `<button class="mchip${f === folder ? ' on' : ''}" data-f="${esc(f)}"><b>${esc(f)}</b>${all.filter(m => m.folder === f).length}<i data-rm="${esc(f)}" title="Remove this folder from the browser">✕</i></button>`).join('') : '<span class="note">No folders yet. Add one to start.</span>';
    const term = q('#mSearch').value.trim().toLowerCase(), list = all.filter(m => (!folder || m.folder === folder) && (!term || m.name.toLowerCase().includes(term)));
    grid.innerHTML = list.map(m => `<button class="mtile" data-id="${esc(m.id)}" title="${esc(m.name)} · ${(m.size / 1024).toFixed(0)} KB"><div class="pic"${m.thumb ? ` style="background-image:url(${m.thumb})"` : ''}>${m.thumb ? '' : '…'}</div><span>${esc(baseOf(m.name))}</span></button>`).join('');
    if (io) grid.querySelectorAll('.mtile').forEach(t => { if (!all.find(a => a.id === t.dataset.id)?.thumb) io.observe(t); });
    status(list.length + ' model' + (list.length === 1 ? '' : 's'));
  }
  async function refresh() { all = await modelIndex(); draw(); }
  async function take(entries, fallbackFolder) { // entries: [{ path, file }]
    status('Reading files…'); const list = [];
    for (const { path, file } of entries) {
      if (extOf(path) === 'zip') { try { const { unzipSync } = await jsm('libs/fflate.module.js'), z = unzipSync(new Uint8Array(await file.arrayBuffer())), zf = baseOf(path);
          for (const [n, bytes] of Object.entries(z)) if (MODEL_EXT.includes(extOf(n)) && bytes.length) list.push({ folder: fallbackFolder || zf, name: n, blob: new Blob([bytes]) }); } catch (e) { toast('Could not open ' + path); }
        continue; }
      if (!MODEL_EXT.includes(extOf(path))) continue;
      const seg = path.split('/').filter(Boolean); list.push(seg.length > 1 ? { folder: seg[0], name: seg.slice(1).join('/'), blob: file } : { folder: fallbackFolder || 'Loose files', name: seg[0], blob: file });
    }
    if (!list.length) { status(''); toast('No 3D model files found there'); return []; }
    for (const f of list) { f.id = f.folder + '/' + f.name; f.size = f.blob.size; modelTpl.delete(f.id); modelWait.delete(f.id); }
    const kept = await storeModels(list); folder = list[0].folder; await refresh();
    toast(list.length + ' model' + (list.length === 1 ? '' : 's') + ' added' + (kept ? '' : ' for this visit only (this browser would not store them)')); return list;
  }
  const fromInput = (inp, ff) => { const es = [...inp.files].map(f => ({ path: f.webkitRelativePath || f.name, file: f })); inp.value = ''; return take(es, ff); };
  async function walk(entry, path, out) { // a dropped folder, read all the way down
    if (entry.isFile) { await new Promise(r => entry.file(f => { out.push({ path: path + entry.name, file: f }); r(); }, r)); return; }
    const rd = entry.createReader(); for (;;) { const batch = await new Promise(r => rd.readEntries(r, () => r([]))); if (!batch.length) break; for (const e of batch) await walk(e, path + entry.name + '/', out); }
  }
  q('#mDirIn').addEventListener('change', e => fromInput(e.target)); q('#mFileIn').addEventListener('change', e => { const g = grabNext; grabNext = false; fromInput(e.target, g ? 'GrabCAD' : null).then(() => { if (g) { q('input[value="folders"]').checked = true; tab(); } }); });
  q('#mAddFolder').addEventListener('click', () => q('#mDirIn').click()); q('#mAddFiles').addEventListener('click', () => { grabNext = false; q('#mFileIn').click(); }); q('#mGrabImport').addEventListener('click', () => { grabNext = true; q('#mFileIn').click(); });
  q('#mSearch').addEventListener('input', draw);
  q('#mChips').addEventListener('click', async e => { const rm = e.target.closest('[data-rm]'), c = e.target.closest('.mchip'); if (rm) { const f = rm.dataset.rm, ids = all.filter(m => m.folder === f).map(m => m.id); ids.forEach(id => modelFiles.delete(id)); try { await mtx('readwrite', (files, index) => { for (const id of ids) { files.delete(id); index.delete(id); } }); } catch (e2) {} refresh(); } else if (c) { folder = folder === c.dataset.f ? null : c.dataset.f; draw(); } });
  grid.addEventListener('click', e => { const t = e.target.closest('.mtile'); if (!t) return; wrap.classList.remove('open'); const o = assignTo && state.objects.find(x => x.id === assignTo); if (o) assignRep(o, t.dataset.id); else addModel(t.dataset.id); });
  const tab = () => { const g = q('input[name="mtab"]:checked').value === 'grabcad'; q('#mFolders').style.display = g ? 'none' : 'flex'; q('#mGrab').style.display = g ? 'flex' : 'none'; };
  q('#mTabs').addEventListener('change', tab);
  const go = () => { const t = q('#mQuery').value.trim(); q('#mGo').href = t ? 'https://grabcad.com/library?page=1&time=all_time&sort=popular&query=' + encodeURIComponent(t) : 'https://grabcad.com/library'; };
  q('#mQuery').addEventListener('input', go); q('#mQuery').addEventListener('keydown', e => { if (e.key === 'Enter') { go(); q('#mGo').click(); } e.stopPropagation(); }); q('#mSearch').addEventListener('keydown', e => e.stopPropagation());
  q('#mClose').addEventListener('click', () => wrap.classList.remove('open')); wrap.addEventListener('click', e => { if (e.target === wrap) wrap.classList.remove('open'); });
  wrap.addEventListener('dragover', e => { e.preventDefault(); wrap.classList.add('drag'); }); wrap.addEventListener('dragleave', () => wrap.classList.remove('drag'));
  wrap.addEventListener('drop', async e => { e.preventDefault(); e.stopPropagation(); wrap.classList.remove('drag'); const out = [], items = [...(e.dataTransfer.items || [])].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);
    if (items.length) for (const en of items) await walk(en, '', out); else for (const f of e.dataTransfer.files) out.push({ path: f.name, file: f }); take(out); });
  const head = $('#lib') && $('#lib').parentElement.querySelector('.sec-h');
  if (head) { const b = document.createElement('button'); b.className = 'btn btn-secondary'; b.id = 'bModels'; b.style.cssText = 'padding:2px 8px;font-size:11px;text-transform:none;letter-spacing:0;margin-left:8px'; b.innerHTML = '<i class="ph ph-cube"></i>'; b.title = 'Browse your own folders of 3D models, or find one on GrabCAD'; head.insertBefore(b, head.children[0] || null); b.addEventListener('click', () => show(null)); }
  return { take, open: show };
}
let modelBrowser = null;
// a four-sided tent in inches: every level is a rectangle, and the sides bow outward on the way up to a small square at the top
function tentGeo(w, d, h, top = 2.2, L = 9, S = 6) {
  const pos = [], idx = [];
  for (let sd = 0; sd < 4; sd++) { // each side has its own points so the corners stay crisp while the arch shades smoothly
    const base = pos.length / 3;
    for (let i = 0; i <= L; i++) { const t = i / L, f = Math.pow(1 - t * t, 0.6), a = top + (w / 2 - top) * f, b = top + (d / 2 - top) * f, c = [[-a, -b], [a, -b], [a, b], [-a, b]], p = c[sd], q = c[(sd + 1) % 4];
      for (let j = 0; j <= S; j++) { const u = j / S; pos.push((p[0] + (q[0] - p[0]) * u) * K, t * h * K, (p[1] + (q[1] - p[1]) * u) * K); } }
    for (let i = 0; i < L; i++) for (let j = 0; j < S; j++) { const a = base + i * (S + 1) + j, c = a + S + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
}
function islandBase(o, g, s, w, d, h, shelves, wood, wheelEnd) { // wheelEnd: the two wheels sit under one short end instead of the front
  const rubber = M(s + '_wheel', '#2b2d35', 0.8), steel = M(s + '_caster', '#a7adb5', 0.35, 0.4);
  const T = 1.5, L = Math.min(2, w / 4, d / 4), IN = 1.5, WR = 1.5, lx = w / 2 - IN - L / 2, lz = d / 2 - IN - L / 2, under = h - T;
  B(g, w, T, d, 0, h - T / 2, 0, wood, s + '_top');
  for (const sx of [-1, 1]) {
    const n = sx < 0 ? 'l' : 'r', lift = WR * 2 + 0.5;
    for (const sz of [-1, 1]) {
      const nm = (sz < 0 ? 'front_' : 'back_') + n, wheeled = wheelEnd ? sx < 0 : sz < 0;
      if (!wheeled) { B(g, L, under, L, sx * lx, under / 2, sz * lz, wood, s + '_leg_' + nm); continue; }
      B(g, L, under - lift, L, sx * lx, lift + (under - lift) / 2, sz * lz, wood, s + '_leg_' + nm);
      B(g, L, 0.5, L, sx * lx, lift - 0.25, sz * lz, steel, s + '_caster_' + nm);
      const wh = C(g, WR, 1.2, sx * lx, WR, sz * lz, rubber, s + '_wheel_' + nm, 16); if (wheelEnd) wh.rotation.x = Math.PI / 2; else wh.rotation.z = Math.PI / 2;
    }
    B(g, 0.75, 3, 2 * lz - L, sx * (lx + L / 2 - 0.375), under - 1.5, 0, wood, s + '_apron_side_' + n);
  }
  for (const sz of [-1, 1]) B(g, 2 * lx - L, 3, 0.75, 0, under - 1.5, sz * (lz + L / 2 - 0.375), wood, s + '_apron_' + (sz < 0 ? 'front' : 'back'));
  const SD = 2 * lz + L, ns = 5, sw = SD / ns, nsh = Math.max(0, Math.min(3, Math.round(shelves)));
  for (let k = 0; k < nsh; k++) {
    const y = nsh === 1 ? 9 : 6.5 + k * (under - 3 - 6.5 - 4) / Math.max(1, nsh - 1) * (nsh === 2 ? 0.55 : 1); // one shelf low; two = low + middle
    for (const sx of [-1, 1]) B(g, 0.75, 1.5, 2 * lz - L, sx * lx, y - 1.125, 0, wood, s + '_shelf' + (k + 1) + '_rail_' + (sx < 0 ? 'l' : 'r'));
    for (let i = 0; i < ns; i++) B(g, 2 * lx, 0.75, sw - 0.6, 0, y, -SD / 2 + sw * (i + 0.5), wood, s + '_shelf' + (k + 1) + '_slat_' + (i + 1));
  }
}
// window / door glass with its own colour and grime: dirt browns it, dulls it and makes it harder to see through
function glassMat(s, o, frosted) {
  const dirt = Math.max(0, Math.min(1, o.glassDirt || 0)), base = frosted ? 0.88 : 0.28, op = Math.min(0.97, base + dirt * 0.6);
  const m = M(s + (frosted ? '_glass_frosted' : '_glass'), o.glassColor || (frosted ? '#eef3f4' : '#bcd6de'), Math.min(1, (frosted ? 0.95 : 0.08) + dirt * 0.7), 0, { transparent: true, opacity: op, depthWrite: op > 0.5, side: THREE.DoubleSide });
  if (dirt) m.color.lerp(srgb('#4a4334'), dirt * 0.6);
  return m;
}
// straight round tube between two local points given in inches [x, up, z]
function tube(g, a, b, r, mat, name, seg = 8) {
  const A = new THREE.Vector3(...a).multiplyScalar(K), Bv = new THREE.Vector3(...b).multiplyScalar(K), dir = Bv.clone().sub(A), len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * K, r * K, len, seg), mat); m.name = name;
  m.position.copy(A.add(Bv).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); g.add(m); return m;
}
// convex prism: polygon pts [a, b] swept from e0 to e1; map(a, b, e) gives local inches [x, up, z]
// like prism, but every edge is rounded by r inches (upholstery, cushions). The outline keeps its size; the roundness is cut into it.
function softPrism(g, pts, e0, e1, map, mat, name, r = 1) {
  const sh = new THREE.Shape(); pts.forEach((q, i) => sh[i ? 'lineTo' : 'moveTo'](q[0], q[1])); sh.closePath();
  const L = Math.abs(e1 - e0), lo = Math.min(e0, e1); r = Math.max(0.05, Math.min(r, L / 2 - 0.05));
  const ex = new THREE.ExtrudeGeometry(sh, { depth: L - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelOffset: -r, bevelSegments: 4, curveSegments: 4, steps: 1 });
  const src = ex.attributes.position, pos = [], idx = [], seen = new Map(); // weld the points so the shading runs smoothly round the edges
  for (let i = 0; i < src.count; i++) { const q = map(src.getX(i), src.getY(i), lo + r + src.getZ(i)).map(v => v * K), key = q.map(v => Math.round(v * 2e4)).join(','); let j = seen.get(key); if (j === undefined) { j = pos.length / 3; seen.set(key, j); pos.push(q[0], q[1], q[2]); } idx.push(j); }
  ex.dispose(); let vol = 0; for (let i = 0; i < idx.length; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3; vol += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]); }
  if (vol < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } // keep faces pointing outward whichever way the outline was mapped
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.name = name; g.add(m); return m;
}
const softBox = (g, w, h, d, x, y, z, mat, name, r) => softPrism(g, [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], y - h / 2, y + h / 2, (a, b, e) => [a, e, b], mat, name, r);
function prism(g, pts, e0, e1, map, mat, name) {
  const P = (q, e) => map(q[0], q[1], e).map(v => v * K), out = [], n = pts.length;
  for (let i = 1; i < n - 1; i++) { out.push(P(pts[0], e0), P(pts[i], e0), P(pts[i + 1], e0), P(pts[0], e1), P(pts[i + 1], e1), P(pts[i], e1)); }
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; out.push(P(a, e0), P(b, e0), P(b, e1), P(a, e0), P(b, e1), P(a, e1)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(out.flat(), 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.name = name; g.add(m); return m;
}
// built fixtures (described, not in the measured shell file): they sit under Fixtures and do not move
function addFixture(id, name, kind, at, build) {
  const grp = new THREE.Group(); grp.name = slug(id); grp.position.copy(toW(at[0], at[1], at[2])); build(grp, slug(id));
  grp.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  nodes.set(id, { id, kind, name, obj: grp, parent: kind === 'shell' ? 'f-shell' : 'f-fix' }); (kind === 'shell' ? shellRoot : fixRoot).add(grp);
}
{
  const brass = M('gas_hookup_brass', '#c9a24a', 0.35, 0.4), iron = M('gas_hookup_iron', '#4a4d55', 0.6, 0.3), yellow = M('gas_valve_key', '#e0b21e', 0.5), copper = M('water_hookup_copper', '#b87a4b', 0.4, 0.4), blue = M('water_valve_handle', '#3f74b5', 0.5), foam = M('pipe_foam_wrap', '#5a5d63', 0.95);
  // Gas valve on the flue face that looks toward the window wall: 5 in back from the flue's front, centred 2 in under the band molding.
  // 1.5 in pipe, then a large valve with a square turn key; 5 in out in all. Local +z points out of the face.
  addFixture('gas_hookup', 'Gas valve', 'shell', [14.5, 48, 43], (g, s) => {
    for (const [r, len, mat, nm] of [[1.5, 0.3, iron, 'flange'], [0.75, 2.5, iron, 'pipe']]) { const c = C(g, r, len, 0, 0, len / 2, mat, s + '_' + nm, 20); c.rotation.x = Math.PI / 2; }
    B(g, 2.6, 2.6, 2.5, 0, 0, 3.75, brass, s + '_valve');
    B(g, 1.2, 1.1, 1.2, 0, 1.85, 3.75, yellow, s + '_valve_square_key');
    B(g, 1.5, 1.5, 1.5, 0, 0, 5.75, iron, s + '_tee');
    // old oven branch: steps off the tee to the room side, then doubles back about 5 in toward the flue, ending in its valve
    const el = C(g, 0.5, 2.6, 1.3, 0, 5.75, iron, s + '_oven_branch_elbow', 12); el.rotation.z = Math.PI / 2;
    const br = C(g, 0.5, 5, 2.6, 0, 3.25, iron, s + '_oven_branch', 12); br.rotation.x = Math.PI / 2;
    B(g, 1.8, 1.8, 1.8, 2.9, 0, 1.2, brass, s + '_oven_valve');
    B(g, 0.9, 0.8, 0.9, 2.9, 1.3, 1.2, yellow, s + '_oven_valve_key');
  });
  // Water valve on the flue wall: 11 in toward the window wall from the flue, 14 in above the band molding, 8 in out, round hose-style handle
  addFixture('water_valve_wall', 'Water valve (wall)', 'shell', [0, 37, 63], (g, s) => {
    g.rotation.y = Math.PI / 2; // local +z now points out of the flue wall into the room
    const c = C(g, 0.5, 8, 0, 0, 4, copper, s + '_pipe', 12); c.rotation.x = Math.PI / 2;
    B(g, 1.6, 1.6, 2, 0, 0, 6.5, copper, s + '_body');
    C(g, 0.3, 1.2, 0, 1.2, 6.5, copper, s + '_stem', 8);
    C(g, 1.7, 0.35, 0, 1.9, 6.5, blue, s + '_round_handle', 8);
  });
  // Below the band molding the walls are a different surface from above it. Thin panels sit on each wall face from the floor to the
  // molding, broken at door and window trim, as one "Wainscot" row so it takes its own material.
  addFixture('wainscot', 'Wainscot (below the molding)', 'shell', [CX, CY, 0], (g, s) => {
    const mat = M('wainscot', '#d2ccbd', 0.75), t = 0.12;
    const pan = (x0, x1, y0, y1, z0, z1, nm, side) => { const m = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) * K, (z1 - z0) * K, (y1 - y0) * K), mat); m.name = s + '_' + nm; m.userData.side = side; m.position.copy(toW((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); g.add(m); }; // side: hides with that wall
    for (const [a, b, zt] of [[0, 6, 45], [6, 59, 17.5], [59, 68, 45], [108, 132, 45]]) pan(a, b, 0, t, 0, zt, 'window_wall', 3);          // wall with the big window and bed-room door
    for (const [a, b] of [[0, 21], [69, 163]]) pan(132 - t, 132, a, b, 0, 45, 'hall_wall', 2);                                              // hall wall, either side of the door
    for (const [a, b] of [[0, 48], [68.5, 156]]) pan(0, t, a, b, 0, 45, 'flue_wall', 4);                                                   // flue wall, either side of the flue
    pan(0, 46.5, 156 - t, 156, 0, 42.5, 'sink_wall', 1); pan(87.5, 87.5 + t, 156, 163, 0, 45, 'sink_wall_step', 1);                           // sink wall up to the window trim, and the step by the back-room door
  });
  // the flue itself is painted brick below the molding, not slats
  addFixture('flue_brick', 'Flue brick (below the molding)', 'shell', [CX, CY, 0], (g, s) => {
    const mat = M('flue_brick', '#f2f0ea', 0.6), t = 0.14;
    const pan = (x0, x1, y0, y1, nm) => { const m = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) * K, 45 * K, (y1 - y0) * K), mat); m.name = s + '_' + nm; m.position.copy(toW((x0 + x1) / 2, (y0 + y1) / 2, 22.5)); g.add(m); };
    pan(0, 19.5 + t, 48 - t, 48, 'south'); pan(19.5, 19.5 + t, 48, 68.5, 'front'); pan(0, 19.5 + t, 68.5, 68.5 + t, 'north');
  });
  // Victorian trim: the measured band and casings are flat boards, so these beads give them a profile. A raised back band on the outer
  // edge and a smaller bead on the inner edge of every casing; a cap and a base bead along the band molding. One row, one material.
  addFixture('trim_profile', 'Molding profile (beads on the trim)', 'shell', [CX, CY, 0], (g, s) => {
    const mat = M('trim_profile', '#f9f8f3', 0.6);
    // a wall face: runs along x at y = c (ax 'x') or along y at x = c (ax 'y'); n = which way it faces; side = wall it hides with
    const strip = (W, a0, a1, z0, z1, proud, nm) => { if (a1 - a0 <= 0.01 || z1 - z0 <= 0.01) return; const lo = Math.min(W.c, W.c + W.n * proud), hi = Math.max(W.c, W.c + W.n * proud);
      const m = new THREE.Mesh(W.ax === 'x' ? new THREE.BoxGeometry((a1 - a0) * K, (z1 - z0) * K, (hi - lo) * K) : new THREE.BoxGeometry((hi - lo) * K, (z1 - z0) * K, (a1 - a0) * K), mat);
      m.name = s + '_' + nm; m.userData.side = W.side; m.position.copy(W.ax === 'x' ? toW((a0 + a1) / 2, (lo + hi) / 2, (z0 + z1) / 2) : toW((lo + hi) / 2, (a0 + a1) / 2, (z0 + z1) / 2)); g.add(m); };
    const W3 = { ax: 'x', c: 0, n: 1, side: 3 }, W1 = { ax: 'x', c: 156, n: -1, side: 1 }, W1b = { ax: 'x', c: 163, n: -1, side: 1 }, W2 = { ax: 'y', c: 132, n: -1, side: 2 }, W4 = { ax: 'y', c: 0, n: 1, side: 4 };
    const FS = { ax: 'x', c: 48, n: -1 }, FF = { ax: 'y', c: 19.5, n: 1 }, FN = { ax: 'x', c: 68.5, n: 1 }, ST = { ax: 'y', c: 87.5, n: 1, side: 1 };
    const casing = (W, a0, a1, o0, o1, zb, zo0, zo1, z1, nm) => { const BB = 1.2, BP = 1.3, IB = 0.7, IP = 1.05;
      strip(W, a0, a0 + BB, zb, z1, BP, nm + '_backband'); strip(W, a1 - BB, a1, zb, z1, BP, nm + '_backband'); strip(W, a0, a1, z1 - BB, z1, BP, nm + '_backband'); if (zb > 0) strip(W, a0, a1, zb, zb + BB, BP, nm + '_backband');
      strip(W, o0 - IB, o0, zo0, zo1 + IB, IP, nm + '_bead'); strip(W, o1, o1 + IB, zo0, zo1 + IB, IP, nm + '_bead'); strip(W, o0 - IB, o1 + IB, zo1, zo1 + IB, IP, nm + '_bead'); if (zo0 > 0) strip(W, o0 - IB, o1 + IB, zo0 - IB, zo0, IP, nm + '_bead'); };
    casing(W3, 6, 59, 12, 53, 19, 25, 94, 100, 'big_window'); casing(W3, 68, 108, 74, 102, 0, 0, 80, 86, 'bed_door');
    casing(W2, 21, 69, 27, 63, 0, 0, 80, 86, 'hall_door');
    casing(W1, 0, 46.5, 5, 41, 42.5, 48.5, 94.5, 100.5, 'sink_window'); casing(W1, 46.5, 86.5, 52.5, 80.5, 0, 0, 80, 86, 'pantry_door');
    casing(W1b, 87.5, 132, 93.5, 128.5, 0, 0, 80, 110.5, 'back_door');
    for (const [W, a0, a1] of [[W3, 0, 6], [W3, 59, 68], [W3, 108, 132], [W2, 0, 21], [W2, 69, 163], [W4, 0, 48], [W4, 68.5, 156], [FS, 0, 19.5], [FF, 48, 68.5], [FN, 0, 19.5], [ST, 156, 163]]) {
      strip(W, a0, a1, 48.2, 49, 1.35, 'band_cap'); strip(W, a0, a1, 45, 45.7, 1.05, 'band_base'); strip(W, a0, a1, 46.5, 47.3, 0.95, 'band_bead');
    }
  });
  // the fixed pane over the back-room door (the two opening windows are sash-window objects)
  addFixture('transom_glass', 'Transom glass (over back-room door)', 'shell', [CX, CY, 0], (g, s) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(35 * K, 19.5 * K, 0.25 * K), M('transom_glass', '#bcd6de', 0.08, 0, { transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
    m.name = s; m.userData.side = 1; m.position.copy(toW(111, 166, 94.75)); m.renderOrder = 2; g.add(m);
  });
  // Water hookup in the floor, tight to the old tank: 22 in from the room's corner at the window wall, 3 in off the flue wall
  addFixture('water_hookup', 'Water hookup (floor)', 'shell', [3, 22, 0], (g, s) => {
    C(g, 1.6, 0.3, 0, 0.15, 0, iron, s + '_floor_collar', 16);
  });
}
BUILD.tankless_c = BUILD.tankless; // same drawing, the condensing unit's size
// ---------- material presets, textures and per-piece overrides ----------
const MAT_PRESETS = {
  paint: { label: 'Paint', rough: 0.6, metal: 0 }, wood: { label: 'Wood', rough: 0.7, metal: 0, tex: 'wood' }, vinyl: { label: 'Vinyl', rough: 0.45, metal: 0 },
  tile: { label: 'Tile', rough: 0.3, metal: 0, tex: 'tile' }, steel: { label: 'Stainless steel', rough: 0.3, metal: 0.4, color: '#b9bec6' }, metal: { label: 'Painted metal', rough: 0.5, metal: 0.3 },
  leather: { label: 'Leather', rough: 0.55, metal: 0 }, fabric: { label: 'Fabric', rough: 0.95, metal: 0 }, glass: { label: 'Glass', rough: 0.08, metal: 0, opacity: 0.28 }, frosted: { label: 'Frosted glass', rough: 0.95, metal: 0, opacity: 0.85 },
};
// Procedural textures. Each entry: [canvas pixels, inches covered by one repeat, bump strength]. The large ones cover 5 to 12 ft per
// repeat and scatter their dirt, chips and scuffs once across that whole area, so wear never shows up as a repeating tile.
const TEX = {
  brick: [512, 32, 1.1],
  tile: [256, 4, 0], wood: [256, 5, 0], chipped: [256, 10, 0],
  slats: [1024, 128, 0.5], slats_plain: [256, 3.5, 0.4], whitewash: [512, 64, 0.25], whitewash_worn: [512, 64, 0.3], whitewash_bad: [512, 64, 0.35],
  checker: [1024, 144, 0.2], leather: [512, 20, 0.7], fabric: [128, 1.5, 0.5], plaster: [512, 48, 0.8], dimple: [64, 1.5, 0.6], brushed: [512, 24, 0.12],
};
const TEX_LABEL = { brick: 'Painted brick', tile: 'Tile grid', wood: 'Wood grain', chipped: 'Chipped paint (small repeat)', slats: 'Whitewashed slats, worn', slats_plain: 'Plain slats', whitewash: 'Old whitewash, dinked', whitewash_worn: 'Whitewash, worn', whitewash_bad: 'Whitewash, wrecked',
  checker: 'Vinyl checker, chipped corners', leather: 'Leather, pebbled', fabric: 'Woven fabric', plaster: 'Wall texture, slight', dimple: 'Dimpled metal', brushed: 'Brushed steel' };
const TEX_SIZE = Object.fromEntries(Object.entries(TEX).map(([k, v]) => [k, v[1]]));
const texCanvas = {}, texHeight = {}, texDerived = {}, texCache = new Map();
function procCanvas(kind) {
  if (texCanvas[kind]) return texCanvas[kind];
  const N = (TEX[kind] || [256])[0], c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d');
  let seed = 7 + kind.length * 131; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, R = (a, b) => a + rnd() * (b - a);
  const blob = (cx, cy, r, fill, sx = 1.4, sy = 0.8) => { const n = 5 + Math.floor(rnd() * 4); x.fillStyle = fill; x.beginPath(); for (let k = 0; k < n; k++) { const a = k / n * 6.2832, rr = r * R(0.45, 1.2); x[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rr * sx, cy + Math.sin(a) * rr * sy); } x.closePath(); x.fill(); };
  const soft = (cx, cy, r, rgb, a) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); };
  const stroke = (x0, y0, x1, y1, style, w = 1) => { x.strokeStyle = style; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); };
  const brown = () => 'rgba(' + (R(96, 138) | 0) + ',' + (R(66, 92) | 0) + ',' + (R(40, 58) | 0) + ',' + R(0.75, 1).toFixed(2) + ')';
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, N, N);
  if (kind === 'tile') { x.strokeStyle = '#8f9399'; x.lineWidth = 8; x.strokeRect(0, 0, N, N); }
  else if (kind === 'chipped') { for (let i = 0; i < 46; i++) blob(R(0, N), R(0, N), R(3, 16), brown()); for (let i = 0; i < 500; i++) { x.fillStyle = 'rgba(60,50,38,' + R(0.08, 0.33).toFixed(2) + ')'; x.fillRect(R(0, N), R(0, N), R(1, 3), R(1, 3)); } }
  else if (kind === 'wood') { for (let i = 0; i < 90; i++) { const y = R(0, N); x.strokeStyle = 'rgba(70,45,20,' + R(0.05, 0.21).toFixed(3) + ')'; x.lineWidth = R(0.6, 2.8); x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(80, y + R(-3, 3), 170, y + R(-3, 3), N, y); x.stroke(); } x.strokeStyle = 'rgba(50,30,12,0.55)'; x.lineWidth = 3; x.strokeRect(0, 0, N, N); }
  else if (kind === 'slats_plain') { // one vertical board per repeat: a dark groove down the edge, a soft bevel beside it, faint streaks down the face
    for (let i = 0; i < 26; i++) { const u = R(20, 236); stroke(u, 0, u + R(-2, 2), N, 'rgba(90,80,60,' + R(0.04, 0.12).toFixed(3) + ')', R(1, 4)); }
    x.fillStyle = 'rgba(40,36,28,0.85)'; x.fillRect(0, 0, 7, N); x.fillStyle = 'rgba(40,36,28,0.28)'; x.fillRect(7, 0, 7, N); x.fillStyle = 'rgba(40,36,28,0.2)'; x.fillRect(N - 8, 0, 8, N);
  }
  else if (kind === 'slats') { // whitewashed boards 3.5 in wide over 128 in: grooves, wood showing through, chips to brown, grime that thickens toward the floor
    const nb = 36, bw = N / nb;
    for (let b = 0; b < nb; b++) { const t = R(232, 248) | 0; x.fillStyle = 'rgb(' + t + ',' + (t - 3) + ',' + (t - 11) + ')'; x.fillRect(b * bw, 0, bw + 1, N);
      for (let k = 0; k < 3; k++) { const u = b * bw + R(4, bw - 3); stroke(u, 0, u + R(-2, 2), N, 'rgba(120,98,70,' + R(0.05, 0.13).toFixed(3) + ')', R(0.6, 1.6)); } }
    for (let b = 0; b < nb; b++) { x.fillStyle = 'rgba(30,26,20,0.92)'; x.fillRect(b * bw, 0, 2, N); x.fillStyle = 'rgba(30,26,20,0.25)'; x.fillRect(b * bw + 2, 0, 2.5, N); }
    const g = x.createLinearGradient(0, N * 0.5, 0, N); g.addColorStop(0, 'rgba(72,60,42,0)'); g.addColorStop(1, 'rgba(72,60,42,0.2)'); x.fillStyle = g; x.fillRect(0, N * 0.5, N, N * 0.5);
    for (let i = 0; i < 16; i++) soft(R(0, N), N - Math.pow(rnd(), 1.6) * N, R(30, 130), '62,52,36', R(0.05, 0.11).toFixed(2));
    for (let i = 0; i < 34; i++) blob(R(0, N), N - Math.pow(rnd(), 1.5) * N, R(2, 7), brown(), 0.8, 1.5);
    for (let i = 0; i < 24; i++) { const u = R(0, N), v = R(N * 0.25, N); stroke(u, v, u + R(-26, 26), v + R(-5, 5), 'rgba(50,46,40,' + R(0.1, 0.22).toFixed(2) + ')', R(1, 2.5)); }
  }
  else if (kind.startsWith('whitewash')) { // whitewash over wood: grain ghosting through, thin patches, chips down to brown, scuffs. Sparse on trim, heavy on the wrecked door
    const chips = { whitewash: 26, whitewash_worn: 16, whitewash_bad: 46 }[kind], patches = { whitewash: 2, whitewash_worn: 3, whitewash_bad: 8 }[kind]; // occasional chips, nicks and scuffs
    x.fillStyle = '#fcfbf8'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 150; i++) { const y = R(0, N); x.strokeStyle = 'rgba(128,108,84,' + R(0.03, 0.09).toFixed(3) + ')'; x.lineWidth = R(0.6, 1.8); x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(N * 0.3, y + R(-4, 4), N * 0.7, y + R(-4, 4), N, y); x.stroke(); }
    for (let i = 0; i < patches; i++) soft(R(0, N), R(0, N), R(30, 110), '150,116,80', R(0.14, 0.3).toFixed(2));
    for (let i = 0; i < chips; i++) blob(R(0, N), R(0, N), R(1.5, kind === 'whitewash' ? 5 : 7), kind === 'whitewash' ? brown() : brown().replace(/[\d.]+\)$/, R(0.35, 0.6).toFixed(2) + ')'), 1.6, 0.7); // door chips are fainter
    for (let i = 0; i < 30 + chips / 4; i++) { const u = R(0, N), v = R(0, N); stroke(u, v, u + R(-22, 22), v + R(-8, 8), 'rgba(70,66,60,' + R(0.08, 0.2).toFixed(2) + ')', R(0.8, 2)); }
  }
  else if (kind === 'checker') { // 12 in black and white peel-and-stick tiles over 12 ft: every tile in place, some corners chipped to the dirty orange boards, whites scuffed
    const nt = 12, T = N / nt, hc = document.createElement('canvas'); hc.width = hc.height = N; const hx = hc.getContext('2d'); // hx: the surface relief, drawn alongside the colour
    hx.fillStyle = '#d8d8d8'; hx.fillRect(0, 0, N, N);
    for (let i = 0; i < nt; i++) for (let j = 0; j < nt; j++) { const v = (i + j) % 2 ? R(24, 34) | 0 : R(222, 236) | 0; x.fillStyle = (i + j) % 2 ? 'rgb(' + v + ',' + v + ',' + (v + 2) + ')' : 'rgb(' + v + ',' + (v - 3) + ',' + (v - 11) + ')'; x.fillRect(i * T, j * T, T + 1, T + 1); }
    for (let i = 0; i < 9000; i++) { const u = R(0, N), v = R(0, N), r = R(1, 3), lt = rnd() < 0.5, a = R(0.02, 0.06); x.fillStyle = 'rgba(' + (lt ? '255,255,255' : '0,0,0') + ',' + a.toFixed(3) + ')'; x.fillRect(u, v, r, r); hx.fillStyle = 'rgba(' + (lt ? '255,255,255' : '0,0,0') + ',' + (a * 4).toFixed(3) + ')'; hx.fillRect(u, v, r, r); } // slight embossed grain
    for (let i = 0; i <= nt; i++) for (const c2 of [x, hx]) { c2.strokeStyle = c2 === x ? 'rgba(8,8,8,0.55)' : 'rgba(60,60,60,0.9)'; c2.lineWidth = c2 === x ? 1 : 2; c2.beginPath(); c2.moveTo(i * T, 0); c2.lineTo(i * T, N); c2.moveTo(0, i * T); c2.lineTo(N, i * T); c2.stroke(); }
    const wood = () => 'rgb(' + (R(168, 200) | 0) + ',' + (R(94, 118) | 0) + ',' + (R(40, 58) | 0) + ')';
    for (let i = 0; i < nt; i++) for (let j = 0; j < nt; j++) if (rnd() < 0.2) { // a chipped corner on about one tile in five, the same shape in colour and in relief
      const cx = i * T + (rnd() < 0.5 ? R(0, 3) : R(T - 3, T)), cy = j * T + (rnd() < 0.5 ? R(0, 3) : R(T - 3, T)), r = R(4, 11), n = 6, pts = []; for (let k = 0; k < n; k++) { const a = k / n * 6.2832, rr = r * R(0.5, 1.2); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
      const col = wood(); for (const c2 of [x, hx]) { c2.fillStyle = c2 === x ? col : '#6a6a6a'; c2.beginPath(); pts.forEach((q, k) => c2[k ? 'lineTo' : 'moveTo'](q[0], q[1])); c2.closePath(); c2.fill(); }
    }
    for (let i = 0; i < nt; i++) for (let j = 0; j < nt; j++) if ((i + j) % 2 === 0) for (let k = 0, n = Math.floor(R(1, 5)); k < n; k++) { const u = i * T + R(4, T - 4), v = j * T + R(4, T - 4), u2 = u + R(-16, 16), v2 = v + R(-16, 16), a = R(0.1, 0.24), lw = R(0.8, 2);
      stroke(u, v, u2, v2, 'rgba(60,58,54,' + a.toFixed(2) + ')', lw); hx.strokeStyle = 'rgba(90,90,90,' + (a * 1.5).toFixed(2) + ')'; hx.lineWidth = lw; hx.beginPath(); hx.moveTo(u, v); hx.lineTo(u2, v2); hx.stroke(); } // scuffs show on the white, and dull it
    for (let i = 0; i < 60; i++) { const u = R(0, N), v = R(0, N); stroke(u, v, u + R(-14, 14), v + R(-14, 14), 'rgba(190,188,182,' + R(0.06, 0.14).toFixed(2) + ')', R(0.8, 1.6)); }
    for (let i = 0; i < 14; i++) soft(R(0, N), R(0, N), R(50, 150), '54,44,30', R(0.05, 0.1).toFixed(2));
    texHeight[kind] = hc;
  }
  else if (kind === 'brick') { // painted running-bond brick over 32 in: 8 in bricks, 12 courses, mortar joints sunk a little; drawn white so the colour tints it
    const hc = document.createElement('canvas'); hc.width = hc.height = N; const hx = hc.getContext('2d'), rows = 12, ch = N / rows, bl = N / 4, j = N * 0.4 / 32;
    x.fillStyle = '#d9d7d0'; x.fillRect(0, 0, N, N); hx.fillStyle = '#5a5a5a'; hx.fillRect(0, 0, N, N);
    for (let r = 0; r < rows; r++) for (let b = -1; b < 5; b++) { const bx = b * bl + (r % 2 ? bl / 2 : 0) + j / 2, by = r * ch + j / 2, w = bl - j, h = ch - j, v = R(238, 252) | 0, hv = R(200, 232) | 0;
      for (const off of [0, N, -N]) { x.fillStyle = 'rgb(' + v + ',' + (v - 1) + ',' + (v - 5) + ')'; x.fillRect(bx + off, by, w, h); hx.fillStyle = 'rgb(' + hv + ',' + hv + ',' + hv + ')'; hx.fillRect(bx + off, by, w, h); } }
    for (let i = 0; i < 5200; i++) { const u = R(0, N), v = R(0, N), r = R(0.6, 2.2), dk = rnd() < 0.6; x.fillStyle = 'rgba(' + (dk ? '90,84,74' : '255,255,255') + ',' + R(0.03, 0.09).toFixed(3) + ')'; x.fillRect(u, v, r, r); hx.fillStyle = 'rgba(' + (dk ? '0,0,0' : '255,255,255') + ',' + R(0.08, 0.22).toFixed(3) + ')'; hx.fillRect(u, v, r * 1.5, r * 1.5); } // pitted brick face under the paint
    for (let i = 0; i < 9; i++) soft(R(0, N), R(0, N), R(40, 120), '70,62,50', R(0.03, 0.07).toFixed(2));
    texHeight[kind] = hc;
  }
  else if (kind === 'leather') { // pebbled hide: tight grain everywhere, a few long creases, slightly darker where it has worn
    x.fillStyle = '#efefef'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 9000; i++) { const u = R(0, N), v = R(0, N), r = R(1.2, 3.4); x.fillStyle = 'rgba(' + (rnd() < 0.55 ? '0,0,0' : '255,255,255') + ',' + R(0.05, 0.16).toFixed(3) + ')'; x.beginPath(); x.arc(u, v, r, 0, 6.2832); x.fill(); }
    for (let i = 0; i < 26; i++) { const u = R(0, N), v = R(0, N); x.strokeStyle = 'rgba(0,0,0,' + R(0.1, 0.24).toFixed(2) + ')'; x.lineWidth = R(0.8, 1.8); x.beginPath(); x.moveTo(u, v); x.bezierCurveTo(u + R(-60, 60), v + R(-30, 30), u + R(-90, 90), v + R(-50, 50), u + R(-130, 130), v + R(-70, 70)); x.stroke(); }
    for (let i = 0; i < 9; i++) soft(R(0, N), R(0, N), R(50, 140), '0,0,0', R(0.05, 0.12).toFixed(2));
  }
  else if (kind === 'fabric') { // plain weave
    x.fillStyle = '#f2f2f2'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < N; i += 4) { x.fillStyle = 'rgba(0,0,0,0.10)'; x.fillRect(i, 0, 1, N); x.fillRect(0, i, N, 1); x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(i + 2, 0, 1, N); x.fillRect(0, i + 2, N, 1); }
  }
  else if (kind === 'plaster') { // barely-there unevenness for a painted wall: fine speckle plus a few broad roller bands
    x.fillStyle = '#f1f1f1'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 26; i++) { const u = R(0, N); x.fillStyle = 'rgba(' + (rnd() < 0.5 ? '255,255,255' : '190,190,190') + ',' + R(0.04, 0.1).toFixed(3) + ')'; x.fillRect(u, 0, R(18, 60), N); }
    for (let i = 0; i < 5200; i++) { x.fillStyle = 'rgba(' + (rnd() < 0.5 ? '255,255,255' : '150,150,150') + ',' + R(0.04, 0.12).toFixed(3) + ')'; const r = R(1, 4); x.fillRect(R(0, N), R(0, N), r, r); }
  }
  else if (kind === 'dimple') { x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, N, N); for (const [cx, cy] of [[16, 16], [48, 16], [0, 48], [32, 48], [64, 48]]) soft(cx, cy, 11, '0,0,0', 0.5); }
  else if (kind === 'brushed') { x.fillStyle = '#f0f0f0'; x.fillRect(0, 0, N, N); for (let i = 0; i < 1100; i++) { const y = R(0, N), u = R(-60, N); stroke(u, y, u + R(60, N), y, 'rgba(' + (rnd() < 0.5 ? '255,255,255' : '105,105,105') + ',' + R(0.04, 0.15).toFixed(3) + ')', 1); } }
  return (texCanvas[kind] = c);
}
// From a pattern's relief (its own height drawing, or else its brightness) work out a normal map, so light catches grooves, chips and
// grain properly, and a roughness map, so the low or scuffed spots are duller than the clean paint around them.
function derivedMaps(kind) {
  if (kind in texDerived) return texDerived[kind];
  try { return (texDerived[kind] = buildDerived(kind)); } catch (e) { console.warn('No relief maps for ' + kind + ':', e && e.message); return (texDerived[kind] = null); } // colour still works without them
}
function buildDerived(kind) {
  const src = procCanvas(kind), hsrc = texHeight[kind] || src, N = src.width; let px;
  try { px = hsrc.getContext('2d').getImageData(0, 0, N, N).data; } catch (e) { px = null; }
  if (!px || typeof px.length !== 'number' || px.length < N * N * 4) return null;
  const h = new Float32Array(N * N); for (let i = 0; i < N * N; i++) h[i] = (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255;
  const mkc = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; }, nc = mkc(), rc = mkc(), nx = nc.getContext('2d'), rx = rc.getContext('2d');
  const ni = nx.createImageData(N, N), ri = rx.createImageData(N, N), k = 3.2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const xl = (x + N - 1) % N, xr = (x + 1) % N, yu = (y + N - 1) % N, yd = (y + 1) % N, i = (y * N + x) * 4;
    let dx = (h[y * N + xl] - h[y * N + xr]) * k, dy = (h[yd * N + x] - h[yu * N + x]) * k; const l = 1 / Math.sqrt(dx * dx + dy * dy + 1);
    ni.data[i] = (dx * l * 0.5 + 0.5) * 255; ni.data[i + 1] = (dy * l * 0.5 + 0.5) * 255; ni.data[i + 2] = (l * 0.5 + 0.5) * 255; ni.data[i + 3] = 255;
    const r = (0.55 + 0.45 * (1 - h[y * N + x])) * 255; ri.data[i] = r; ri.data[i + 1] = r; ri.data[i + 2] = r; ri.data[i + 3] = 255; // clean = 0.55 of the material's roughness, low spots up to all of it
  }
  nx.putImageData(ni, 0, 0); rx.putImageData(ri, 0, 0);
  return { normal: nc, rough: rc };
}
// Photographed surfaces (ambientCG, public domain; see textures/CREDITS.txt). span = inches one photo covers. Where color is set the photo
// replaces the generated colour too; otherwise the generated colour, with its room-sized wear that never repeats, stays and the photo
// supplies only the fine relief (and the sheen, where rough is set). ns = relief strength.
const REAL = {
  leather: { set: 'leather', span: 14, color: 1, rough: 1, ns: 3 }, brushed: { set: 'steel', span: 22, color: 1, rough: 1, ns: 1.6 }, wood: { set: 'wood', span: 30, color: 1, rough: 1, ns: 1.8 },
  plaster: { set: 'plaster', span: 56, rough: 1, ns: 2 }, fabric: { set: 'fabric', span: 12, ns: 2 },
  whitewash: { set: 'paintwood', span: 30, ns: 1.6 }, whitewash_worn: { set: 'paintwood', span: 30, ns: 1.8 }, whitewash_bad: { set: 'paintwood', span: 30, ns: 2.2 },
};
const realImg = {}; let realGen = 0; // realGen goes up once the photos are in, so everything is rebuilt with them
const realFor = kind => { const rc = REAL[kind]; if (!rc || !realGen) return null; return realImg[rc.set + '_normal'] && (!rc.color || realImg[rc.set + '_color']) && (!rc.rough || realImg[rc.set + '_rough']) ? rc : null; };
function loadRealTextures() {
  let base = 'textures/'; try { const u = new URL('../textures/', import.meta.url); if (/^https?:$/.test(u.protocol)) base = u.href; } catch (e) {}
  const files = new Set(); for (const rc of Object.values(REAL)) { files.add(rc.set + '_normal'); if (rc.color) files.add(rc.set + '_color'); if (rc.rough) files.add(rc.set + '_rough'); }
  let left = files.size; const done = () => { if (--left) return; if (!Object.keys(realImg).length) return; realGen++; texCache.clear(); syncAllObjects(); applyAllNodeMats(); };
  for (const f of files) { try { new THREE.ImageLoader().load(base + f + '.jpg', img => { realImg[f] = img; done(); }, undefined, () => done()); } catch (e) { done(); } } // a photo that fails to load just leaves that surface on its generated texture
}
// colour, normal and roughness textures for a pattern at a given turn and shift; shared by every piece that uses the same combination
function texSet(kind, rot = 0, ox = 0, oy = 0) {
  const key = [kind, rot, ox, oy].join('|'); if (texCache.has(key)) return texCache.get(key);
  const dress = (t, srgbSpace, rp = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = srgbSpace ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.rotation = rot * D2R; t.offset.set(ox, oy); t.repeat.set(rp, rp); t.userData.shared = true; return t; };
  const mkT = (canvas, srgbSpace) => dress(new THREE.CanvasTexture(canvas), srgbSpace);
  const mkI = (name, srgbSpace, rp) => { const t = dress(new THREE.Texture(realImg[name]), srgbSpace, rp); try { t.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy()); } catch (e) {} t.needsUpdate = true; return t; };
  const rc = realFor(kind), d = TEX[kind][2] && !(rc && rc.rough) ? derivedMaps(kind) : null, set = { real: rc };
  const rp = rc ? (rc.color ? 1 : TEX[kind][1] / rc.span) : 1; // photo maps repeat more often than a room-sized generated colour under them
  set.map = rc && rc.color ? mkI(rc.set + '_color', true, 1) : mkT(procCanvas(kind), true);
  set.normalMap = rc ? mkI(rc.set + '_normal', false, rp) : d ? mkT(d.normal, false) : null;
  set.roughnessMap = rc && rc.rough ? mkI(rc.set + '_rough', false, rp) : d ? mkT(d.rough, false) : null;
  texCache.set(key, set); return set;
}
// hang a texture set on a material. With a roughness map the material's own roughness is raised so clean areas keep the finish asked for.
function applyTex(mat, kind, rot, ox, oy, strength = 1) {
  const set = texSet(kind, rot, ox, oy); mat.map = set.map; mat.bumpMap = null;
  const ns = set.real ? set.real.ns * strength : TEX[kind][2] * 1.5 * strength;
  mat.normalMap = set.normalMap; if (set.normalMap) mat.normalScale.set(ns, ns);
  mat.roughnessMap = set.roughnessMap; mat.userData.rough = mat.roughness; if (set.roughnessMap) mat.roughness = Math.min(1, mat.roughness / 0.55);
  mat.userData.texInches = set.real && set.real.color ? set.real.span : TEX[kind][1];
}
function clearTex(mat) { if (mat.userData.rough !== undefined) { if (mat.roughnessMap) mat.roughness = mat.userData.rough; delete mat.userData.rough; } mat.map = null; mat.bumpMap = null; mat.normalMap = null; mat.roughnessMap = null; }
// put one of the procedural textures on a material a builder is making; rot turns the pattern, bump scales its relief
function texMat(mat, kind, opt = {}) {
  if (!state.texOn || !TEX[kind] || (opt.realOnly && !realFor(kind))) return mat;
  applyTex(mat, kind, opt.rot || 0, 0, 0, opt.bump ?? 1);
  if (opt.inches) mat.userData.texInches = opt.inches;
  return mat;
}
function makeTexture(id) { // a picture the user supplied: one fresh colour texture per use
  let t = null;
  if (id && id.startsWith('img:') && state.textures[id.slice(4)]) t = new THREE.TextureLoader().load(state.textures[id.slice(4)]);
  if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; }
  return t;
}
// box-projected UVs in inches so a texture tiles at a real size on any piece
function boxUV(geo, inches) {
  const pos = geo.attributes.position; if (!geo.attributes.normal) geo.computeVertexNormals();
  const nor = geo.attributes.normal, uv = new Float32Array(pos.count * 2), k = 1 / (K * Math.max(0.25, inches));
  for (let i = 0; i < pos.count; i++) {
    const ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i)), az = Math.abs(nor.getZ(i)), x = pos.getX(i) * k, y = pos.getY(i) * k, z = pos.getZ(i) * k;
    if (ax >= ay && ax >= az) { uv[i * 2] = z; uv[i * 2 + 1] = y; } else if (ay >= az) { uv[i * 2] = x; uv[i * 2 + 1] = z; } else { uv[i * 2] = x; uv[i * 2 + 1] = y; }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
function styleMat(mat, sp) {
  const P = MAT_PRESETS[sp.preset], had = mat.roughnessMap;
  if (had && mat.userData.rough !== undefined) mat.roughness = mat.userData.rough; // work on the finish itself, not the value raised for the roughness map
  if (P) {
    mat.roughness = P.rough; mat.metalness = P.metal;
    if (P.opacity !== undefined) { mat.transparent = true; mat.opacity = P.opacity; mat.depthWrite = P.opacity > 0.5; } else { mat.transparent = false; mat.opacity = 1; mat.depthWrite = true; }
    if (P.color && !sp.color) mat.color.copy(srgb(P.color));
  }
  if (sp.color) mat.color.copy(srgb(sp.color));
  if (sp.gloss !== undefined && isFinite(sp.gloss)) mat.roughness = 1 - 0.95 * Math.max(0, Math.min(1, sp.gloss));
  if (sp.dirt > 0) { mat.color.lerp(srgb('#3b3228'), Math.min(1, sp.dirt) * 0.55); mat.roughness = Math.min(1, mat.roughness + sp.dirt * 0.3); if (mat.transparent) { mat.opacity = Math.min(0.97, mat.opacity + sp.dirt * 0.6); mat.depthWrite = mat.opacity > 0.5; } }
  const tx = sp.tex ?? (P && P.tex);
  if (tx !== undefined || !state.texOn) { // a texture choice replaces whatever the piece was built with; no choice keeps it
    const r0 = mat.roughness; clearTex(mat); mat.roughness = r0;
    if (tx && tx !== 'none' && state.texOn) {
      if (TEX[tx]) applyTex(mat, tx, sp.rot || 0, sp.ox || 0, sp.oy || 0);
      else { const t = makeTexture(tx); if (t) { t.offset.set(sp.ox || 0, sp.oy || 0); t.rotation = (sp.rot || 0) * D2R; mat.map = t; mat.userData.texInches = 12; } }
    }
  } else if (had) { mat.userData.rough = mat.roughness; mat.roughness = Math.min(1, mat.roughness / 0.55); } // kept the built-in texture: raise for its roughness map again
  mat.needsUpdate = true;
}
const texInches = (sp, mat) => sp.scale > 0 ? sp.scale : TEX_SIZE[sp.tex ?? MAT_PRESETS[sp.preset]?.tex] || (mat && mat.userData.texInches) || 12;
// o.mat styles the whole object; o.parts[meshName] styles one named piece on top of that
const pkey = (o, meshName) => { const pre = slug(o.name) + '_'; return meshName.startsWith(pre) ? meshName.slice(pre.length) : meshName; };
function applyMats(o, g) {
  if (!o.mat && !o.parts) return;
  const made = new Map();
  g.traverse(m => {
    if (!m.isMesh || !m.material || !m.material.isMeshStandardMaterial) return;
    const ps = o.parts && (o.parts[pkey(o, m.name)] || o.parts[m.name]), sp = ps ? { ...(o.mat || {}), ...ps } : o.mat;
    if (!sp || !Object.keys(sp).length) return;
    const key = m.material.uuid + '|' + (ps ? m.name : '');
    let mat = made.get(key);
    if (!mat) { mat = m.material.clone(); mat.clippingPlanes = CLIP; mat.name = m.material.name; styleMat(mat, sp); made.set(key, mat); }
    m.material = mat;
    if (mat.map) boxUV(m.geometry, texInches(sp, mat));
    if (mat.transparent && mat.opacity < 0.5) { m.userData.noShadow = true; m.renderOrder = 2; }
  });
}
// Materials on the room itself (walls, floor, ceiling, molding, flue, fixtures): one spec per tree row, kept in state.shellMats
function applyNodeMat(id) {
  sceneRev++;
  const n = nodes.get(id); if (!n) return;
  const sp = state.shellMats[id], made = new Map(), on = sp && Object.keys(sp).length;
  n.obj.traverse(m => {
    if (!m.isMesh || !m.material) return;
    if (!m.userData.baseMat) m.userData.baseMat = m.material;
    else if (m.material !== m.userData.baseMat) { if (m.material.map && !m.material.map.userData.shared) m.material.map.dispose(); m.material.dispose(); m.material = m.userData.baseMat; }
    if (!on || !m.material.isMeshStandardMaterial) return;
    let mat = made.get(m.userData.baseMat.uuid);
    if (!mat) { mat = m.userData.baseMat.clone(); mat.clippingPlanes = CLIP; mat.name = m.userData.baseMat.name; styleMat(mat, sp); made.set(m.userData.baseMat.uuid, mat); }
    m.material = mat;
    if (mat.map) boxUV(m.geometry, texInches(sp, mat));
  });
}
const applyAllNodeMats = () => { for (const id of nodes.keys()) if (state.shellMats[id] || nodes.get(id).styled) { applyNodeMat(id); nodes.get(id).styled = !!state.shellMats[id]; } };
// what the Material panel is editing right now: an object (or one picked piece of it), or a shell / fixture row
function matTarget(create) {
  const S = state.sel; if (!S) return null;
  if (S.kind === 'object') { const o = sel(); if (!o) return null; const pn = curPart(); return { sp: create ? matSpec(o) : (pn ? o.parts && o.parts[pn] : o.mat) || {}, apply: () => syncObj(o) }; }
  if (S.kind === 'shell' || S.kind === 'fixture') return { sp: state.shellMats[S.id] || (create ? (state.shellMats[S.id] = {}) : {}), apply: () => { applyNodeMat(S.id); nodes.get(S.id).styled = true; } };
  return null;
}
const curPart = () => state.partSel && state.sel?.kind === 'object' && state.partSel.id === state.sel.id ? state.partSel.name : null;
const curParts = () => state.partSel && state.sel?.kind === 'object' && state.partSel.id === state.sel.id && state.partSel.names ? state.partSel.names : null;
function matSpec(o) {
  const pns = curParts(), pn = curPart();
  if (pns && pns.length > 1) { if (!o.parts) o.parts = {}; const first = o.parts[pns[0]] || (o.parts[pns[0]] = {}); return new Proxy(first, { set(t, k, v) { for (const n of pns) { if (!o.parts[n]) o.parts[n] = {}; o.parts[n][k] = v; } return true; } }); }
  if (pn) { if (!o.parts) o.parts = {}; return o.parts[pn] || (o.parts[pn] = {}); }
  return o.mat || (o.mat = {});
}
function setTexFromFile(file) { // shrink the picture, keep it with the layout, and tile it on the selected object or piece
  if (!matTarget(false)) { toast('Select an object or a wall first, then add the image'); return; }
  const rd = new FileReader();
  rd.onload = () => { const im = new Image(); im.onload = () => {
    const k = Math.min(1, 512 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const id = uid('t'); state.textures[id] = c.toDataURL('image/jpeg', 0.82);
    const t = matTarget(true); if (!t) return;
    t.sp.tex = 'img:' + id; if (!(t.sp.scale > 0)) t.sp.scale = 12;
    if (!state.texOn) { state.texOn = true; const b = document.querySelector('#tTex'); if (b) b.classList.add('on'); syncAllObjects(); applyAllNodeMats(); }
    t.apply(); commit(); renderAll(); toast('Texture applied. Set its tile size in the inspector.');
  }; im.src = rd.result; };
  rd.readAsDataURL(file);
}
const objGroups = new Map();
const buildKey = o => [o.type, o.svc, o.sockets, o.w, o.d, o.h, o.tiers, o.color, o.name, o.frameH, o.frameD, o.cols, o.rows, o.inS, o.inB, o.inT, o.gap, o.frosted, o.panel, (o.decks || []).join(','), o.plumbed, o.wheels, o.noDoors, o.left, o.right, o.tension, o.glassColor, o.glassDirt, o.open, o.type === 'pendant' ? o.z : '', o.mat || o.parts ? JSON.stringify([o.mat, o.parts]) : '', state.texOn, realGen, o.paintedGlass, o.worn, o.src ? o.src + (modelTpl.has(o.src) ? ':ready' : ':wait') + (o.up || 0) : '', o.rep ? o.rep + (modelTpl.has(o.rep) ? ':ready' : ':wait') + (o.repUp || 0) + '/' + (o.repRot || 0) : ''].join('|');
function disposeTree(g) { g.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) [].concat(m.material).forEach(x => { if (x.map && !x.map.userData.shared) x.map.dispose(); x.dispose(); }); }); }
function syncObj(o) {
  sceneRev++;
  let g = objGroups.get(o.id);
  if (!g || g.userData.key !== buildKey(o)) {
    if (g) { objRoot.remove(g); disposeTree(g); }
    g = new THREE.Group(); const s = slug(o.name); g.name = s;
    if (o.rep && modelTpl.has(o.rep)) modelInto(g, s, modelTpl.get(o.rep), o, o.repUp || 0, o.repRot || 0, true); // drawn as its assigned model
    else { BUILD[o.type](o, g, s); if (o.rep) ensureModel(o.rep).catch(() => {}); }
    g.traverse(m => { if (m.isMesh && m.material && m.material.map && !m.userData.keepUV) boxUV(m.geometry, m.material.userData.texInches || 12); });
    applyMats(o, g);
    g.traverse(m => { if (m.isMesh) { m.castShadow = !m.userData.noShadow; m.receiveShadow = true; if (m.userData.knob) m.visible = !state.hidden.knobs; } });
    g.userData = { objId: o.id, key: buildKey(o) };
    objRoot.add(g); objGroups.set(o.id, g);
  }
  g.position.copy(toW(o.x, o.y, o.z)); g.rotation.y = o.rot * D2R;
  if (o.type === 'pendant') placeBulb();
  if (o.type === 'light') lightSync(o, g);
  return g;
}
function lightSync(o, g) { // colour, strength, on/off and cone of a placed light, without rebuilding it
  g = g || objGroups.get(o.id); if (!g) return; const on = o.lon !== false, k = Math.max(0, +o.lk || 0), col = srgb(o.lcolor || '#ffffff');
  g.traverse(q => { if (q.isLight && q.userData.placed) { q.visible = on && k > 0; q.color.copy(col); q.intensity = ({ spot: 60, recessed: 45, strip: 14, sconce: 18 }[o.kind] || 30) * k; if (q.isSpotLight) q.angle = Math.min(85, Math.max(5, +o.cone || 40)) * D2R; }
    if (q.isMesh && q.userData.lightBulb) { q.material.emissive.copy(col); q.material.emissiveIntensity = on ? 0.4 + 1.2 * Math.min(1.5, k) : 0.02; } });
  sceneRev++;
}
// the room's lamp light sits inside the first pendant lamp, wherever that hangs
function placeBulb() { const p = state.objects.find(o => o.type === 'pendant'); bulb.position.copy(p ? toW(p.x, p.y, (p.z || 0) + p.h * 0.35) : toW(60, 76, 116)); }
function syncAllObjects() {
  sceneRev++;
  const ids = new Set(state.objects.map(o => o.id));
  for (const [id, g] of objGroups) if (!ids.has(id)) { objRoot.remove(g); disposeTree(g); objGroups.delete(id); }
  state.objects.forEach(syncObj); placeBulb(); applyVisibility();
}

// ---------- adaptive 3D grid ----------
const gridU = { uMinor: { value: 1 }, uMajor: { value: 12 }, uMinorA: { value: 1 }, uC1: { value: raw('#75798c') }, uC2: { value: raw('#a79cf0') }, uOp: { value: 1 }, uReach: { value: 110 } };
const gridVS = `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`;
const gridFS = `uniform float uMinor, uMajor, uMinorA, uOp, uReach; uniform vec3 uC1, uC2; uniform int uPlane; varying vec3 vW;
float ln(vec2 p, float s, float w){ vec2 c = p/s; vec2 d = fwidth(c); vec2 g = abs(fract(c-0.5)-0.5)/(d*w); return 1.0-min(min(g.x,g.y),1.0); }
void main(){
  vec3 p = vec3(vW.x/${K}+${CX}.0, -vW.z/${K}+${CY}.0, vW.y/${K});
  vec2 q = uPlane==0 ? p.xy : (uPlane==1 ? p.yz : p.xz);
  float mi = ln(q, uMinor, 1.0)*uMinorA*0.42, ma = ln(q, uMajor, 1.4)*0.75;
  float f = 1.0;
  if (uPlane==0) { vec2 r = max(vec2(0.0), max(-p.xy, p.xy-vec2(${ROOM.w}.0, ${ROOM.d}.0))); f = 1.0-smoothstep(0.0, uReach, length(r)); }
  float a = max(mi, ma)*f*uOp; if (a < 0.01) discard;
  gl_FragColor = vec4(ma >= mi ? uC2 : uC1, a);
}`;
function gridPlane(w, h, plane, name) {
  const mat = new THREE.ShaderMaterial({ uniforms: { ...gridU, uPlane: { value: plane } }, vertexShader: gridVS, fragmentShader: gridFS, transparent: true, depthWrite: false,
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, toneMapped: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * K, h * K), mat); m.name = name; m.renderOrder = 1; overlay.add(m); return m;
}
const E = 0.0015;
const gFloor = gridPlane(ROOM.w + 240, ROOM.d + 240, 0, 'grid_floor'); gFloor.rotation.x = -Math.PI / 2; gFloor.position.set(0, E, 0);
const gWalls = {
  4: Object.assign(gridPlane(ROOM.d, ROOM.h, 1, 'grid_w4'), {}),
  2: gridPlane(ROOM.d, ROOM.h, 1, 'grid_w2'),
  3: gridPlane(ROOM.w, ROOM.h, 2, 'grid_w3'),
  1: gridPlane(ROOM.w, ROOM.h, 2, 'grid_w1'),
};
gWalls[4].rotation.y = Math.PI / 2; gWalls[4].position.set(-CX * K + E, ROOM.h / 2 * K, 0);
gWalls[2].rotation.y = Math.PI / 2; gWalls[2].position.set((ROOM.w - CX) * K - E, ROOM.h / 2 * K, 0);
gWalls[3].position.set(0, ROOM.h / 2 * K, CY * K - E);
gWalls[1].position.set(0, ROOM.h / 2 * K, -(ROOM.d - CY) * K + E);
const LEVELS = [[1, 12], [3, 12], [6, 12], [12, 60], [60, 240]];

// side is "in front" (between camera and room) when the camera is outside it
function outside(side, p) {
  return side === 1 ? p.y > ROOM.d : side === 2 ? p.x > ROOM.w : side === 3 ? p.y < 0 : side === 4 ? p.x < 0 : side === 5 ? p.z > ROOM.h - 1 : false;
}

// ---------- overlays: selection, ring, clearance, measures ----------
const ACC = srgb('#9184d9'), ACC_L = srgb('#d2cefd');
const selBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: ACC, depthTest: false, transparent: true, opacity: 0.9 }));
selBox.renderOrder = 10; selBox.visible = false; overlay.add(selBox);
const ringMat = new THREE.MeshBasicMaterial({ color: ACC, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthTest: false });
const ring = new THREE.Mesh(new THREE.RingGeometry(1, 1.1, 96), ringMat); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 11; ring.visible = false; overlay.add(ring);
const knob = new THREE.Mesh(new THREE.CircleGeometry(2.2 * K, 24), new THREE.MeshBasicMaterial({ color: ACC_L, depthTest: false, side: THREE.DoubleSide })); knob.rotation.x = -Math.PI / 2; knob.renderOrder = 12; overlay.add(knob);
const clrLines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: srgb('#cfd3e5'), dashSize: 0.04, gapSize: 0.03, depthTest: false, transparent: true, opacity: 0.8 }));
clrLines.renderOrder = 10; overlay.add(clrLines);
const measGroup = new THREE.Group(); overlay.add(measGroup);
const cursorPt = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)),
  new THREE.PointsMaterial({ color: ACC_L, size: 9, sizeAttenuation: false, depthTest: false })); cursorPt.renderOrder = 13; cursorPt.visible = false; overlay.add(cursorPt);
const pendLine = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Array(6).fill(0), 3)),
  new THREE.LineBasicMaterial({ color: ACC_L, depthTest: false })); pendLine.renderOrder = 12; pendLine.visible = false; overlay.add(pendLine);
let shellBox = null;

function rebuildMeasures() {
  while (measGroup.children.length) { const c = measGroup.children.pop(); c.geometry.dispose(); }
  for (const m of state.measures) {
    const sel = state.sel?.kind === 'measure' && state.sel.id === m.id;
    const a = toW(m.a.x, m.a.y, m.a.z), b = toW(m.b.x, m.b.y, m.b.z);
    const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
    const l = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: sel ? ACC_L : ACC, depthTest: false })); l.renderOrder = 12; l.visible = m.visible !== false;
    const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: sel ? ACC_L : ACC, size: 7, sizeAttenuation: false, depthTest: false })); p.renderOrder = 12; p.visible = l.visible;
    measGroup.add(l, p);
  }
}

// ---------- helpers ----------
const sel = () => state.sel?.kind === 'object' ? state.objects.find(o => o.id === state.sel.id) : null;
function footprint(o) {
  const c = Math.abs(Math.cos(o.rot * D2R)), s = Math.abs(Math.sin(o.rot * D2R));
  const hx = c * o.w / 2 + s * o.d / 2, hy = s * o.w / 2 + c * o.d / 2;
  return { minX: o.x - hx, maxX: o.x + hx, minY: o.y - hy, maxY: o.y + hy, hx, hy };
}
// The 3/4 in band molding runs round the walls and the flue from 45 to 49 in up. Anything that reaches that height stops at the molding, not the wall.
const MOLD = 0.75;
const moldInset = ms => ms.some(m => (m.z || 0) < 49 && (m.z || 0) + m.h > 45) ? MOLD : 0;
const fixedObst = m => [{ minX: 0, maxX: 19.5 + m, minY: 48 - m, maxY: 68.5 + m, name: 'flue' }];
// pieces that move with o: its whole group while "move as group" is on, otherwise just o
const gTop = p => p.split(SEP)[0], gLast = p => p.split(SEP).pop(), gParent = p => p.includes(SEP) ? p.slice(0, p.lastIndexOf(SEP)) : '';
const inGroup = (o, key) => !!o.group && (o.group === key || o.group.startsWith(key + SEP));
const gPrefixes = p => p.split(SEP).map((_, i, a) => a.slice(0, i + 1).join(SEP));
// state.groupMove: true = the whole outer group moves, 'inner' = only the selection's own (innermost) group, false = just the piece
const members = o => !state.groupMove || !o.group ? [o] : state.objects.filter(m => inGroup(m, state.groupMove === 'inner' ? o.group : gTop(o.group)));
function unionFoot(ms, dx = 0, dy = 0) {
  const u = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity, z0: Infinity, z1: -Infinity };
  for (const m of ms) {
    const f = footprint(dx || dy ? { ...m, x: m.x + dx, y: m.y + dy } : m);
    u.minX = Math.min(u.minX, f.minX); u.maxX = Math.max(u.maxX, f.maxX); u.minY = Math.min(u.minY, f.minY); u.maxY = Math.max(u.maxY, f.maxY);
    u.z0 = Math.min(u.z0, m.z || 0); u.z1 = Math.max(u.z1, (m.z || 0) + m.h);
  }
  u.cx = (u.minX + u.maxX) / 2; u.cy = (u.minY + u.maxY) / 2;
  return u;
}
function selInfo(o) {
  const ms = members(o), u = unionFoot(ms);
  u.ms = ms; u.multi = ms.length > 1;
  u.stack = ms.every(m => m.x === o.x && m.y === o.y && m.rot === o.rot && m.w === o.w && m.d === o.d); // same footprint, so one oriented box fits
  return u;
}
// the wall a door is standing in (its centre lies outside the room on that side), so it can hide with that wall
const IN_WALL = 16; // how far past the room's edge still counts as sitting in the wall; beyond that a door is just a loose object and stays visible
const doorWall = o => o.type !== 'door' && o.type !== 'curtain' && o.type !== 'window' ? 0 : o.y > ROOM.d && o.y < ROOM.d + IN_WALL && o.x > -IN_WALL && o.x < ROOM.w + IN_WALL ? 1 : o.x > ROOM.w && o.x < ROOM.w + IN_WALL && o.y > -IN_WALL && o.y < ROOM.d + IN_WALL ? 2 : o.y < 0 && o.y > -IN_WALL && o.x > -IN_WALL && o.x < ROOM.w + IN_WALL ? 3 : o.x < 0 && o.x > -IN_WALL && o.y > -IN_WALL && o.y < ROOM.d + IN_WALL ? 4 : 0;
const norm360 = r => ((r % 360) + 360) % 360;
function rotGroup(o, deg, from) {
  const ms = from || members(o).map(m => ({ m, x: m.x, y: m.y, rot: m.rot }));
  const u = unionFoot(ms.map(q => ({ ...q.m, x: q.x, y: q.y, rot: q.rot }))), c = Math.cos(deg * D2R), s = Math.sin(deg * D2R);
  for (const q of ms) {
    const dx = q.x - u.cx, dy = q.y - u.cy;
    q.m.x = +(u.cx + dx * c - dy * s).toFixed(3); q.m.y = +(u.cy + dx * s + dy * c).toFixed(3); q.m.rot = norm360(q.rot + deg); syncObj(q.m);
  }
}
// where a single shelf piece comes to rest: on top of a shelf under its centre, otherwise the floor
// screen pixels per inch at an object, for turning a vertical mouse drag into inches of lift
function pxPerInch(o) {
  const c = cam(), H = R.domElement.clientHeight || 1;
  return (c.isOrthographicCamera ? H * c.zoom / (c.top - c.bottom) : H / (2 * Math.tan(c.fov * D2R / 2) * Math.max(0.2, c.position.distanceTo(toW(o.x, o.y, (o.z || 0) + o.h / 2))))) * K;
}
// lift the selection (its whole group) onto the tallest thing its footprint overlaps
function setOnTop(o) {
  const ms = members(o), ids = new Set(ms.map(m => m.id)), u = unionFoot(ms); let top = null, on = null;
  for (const b of state.objects) {
    if (ids.has(b.id) || b.type === 'clearance' || b.type === 'person' || b.type === 'curtain' || b.type === 'pendant' || !objVisible(b)) continue;
    const f = footprint(b);
    if (f.minX < u.maxX - 0.05 && f.maxX > u.minX + 0.05 && f.minY < u.maxY - 0.05 && f.maxY > u.minY + 0.05 && (top === null || (b.z || 0) + b.h > top)) { top = (b.z || 0) + b.h; on = b; }
  }
  if (!on) { toast('Nothing under it to sit on. Move it over something first.'); return; }
  const dz = top - u.z0;
  for (const m of ms) { m.z = +((m.z || 0) + dz).toFixed(3); syncObj(m); }
  commit(); renderAll(); toast('Set on ' + on.name + ' at ' + fmt(top));
}
function restZ(o) {
  let z = 0;
  for (const b of state.objects) {
    if (b.id === o.id || b.type !== 'shelf' || !objVisible(b)) continue;
    const f = footprint(b);
    if (o.x > f.minX && o.x < f.maxX && o.y > f.minY && o.y < f.maxY && (b.z || 0) + b.h + o.h <= ROOM.h) z = Math.max(z, (b.z || 0) + b.h);
  }
  return z;
}
function obstacles(exceptId) {
  const me = state.objects.find(o => o.id === exceptId), mine = me ? members(me) : [], list = fixedObst(moldInset(mine)), skip = new Set(me ? mine.map(m => m.id) : [exceptId]);
  for (const o of state.objects) if (!skip.has(o.id) && o.type !== 'clearance' && o.type !== 'service' && o.type !== 'powerstrip' && o.type !== 'person' && o.type !== 'curtain' && o.type !== 'pendant' && !doorWall(o) && objVisible(o)) list.push(footprint(o));
  return list;
}
function fmt(inch) {
  const u = state.units;
  if (u === 'cm') return (inch * 2.54).toFixed(1) + ' cm';
  if (u === 'in') return (Math.round(inch * 100) / 100) + '″';
  const neg = inch < 0, t = Math.round(Math.abs(inch) * 4) / 4, f = Math.floor(t / 12), r = t - f * 12, wh = Math.floor(r), fr = { 0: '', 0.25: '¼', 0.5: '½', 0.75: '¾' }[r - wh];
  const ins = (wh || !f ? wh : '') + fr;
  return (neg ? '−' : '') + (f ? f + '′' + (ins && ins !== '0' ? ' ' + ins + '″' : '') : (ins || '0') + '″');
}
const cam = () => state.view === 'persp' ? persp : ortho;
let toastT; function toast(t) { $('#toast').textContent = t; clearTimeout(toastT); toastT = setTimeout(() => $('#toast').textContent = '', 3500); }

// ---------- visibility ----------
const modeAllows = kind => state.viewMode === 'all' || kind === 'measure' || kind === 'shell' || (state.viewMode === 'layout' && kind === 'object');
const EQUIP = new Set(['fridge', 'water_heater', 'tankless', 'tankless_c', 'range_hood', 'hood_island', 'dishwasher', 'service', 'powerstrip']);
const objFolder = o => o.type === 'light' || o.type === 'pendant' ? 'f-fix' : EQUIP.has(o.type) ? 'f-equip' : 'f-obj'; // the Staging folder a thing sits in
const objVisible = o => !state.hidden[o.id] && !(o.group && gPrefixes(o.group).some(q => state.hidden['grp:' + q])) && !state.hidden[objFolder(o)] && modeAllows('object');
function applyVisibility() {
  for (const n of nodes.values()) n.obj.visible = !state.hidden[n.id] && !state.hidden[n.parent] && modeAllows(n.kind);
  for (const o of state.objects) { const g = objGroups.get(o.id); if (g) g.visible = objVisible(o); }
  objRoot.traverse(m => { if (m.userData.knob) m.visible = !state.hidden.knobs; }); // one switch for every doorknob
  scanRoot.visible = !!scan && !state.hidden['scan'] && !state.hidden['f-scan'] && modeAllows('scan');
  sketchRoot.visible = !!sk.img && !state.hidden['sketch'] && !state.hidden['f-sketch'];
  state.measures.forEach((m, i) => { const v = !state.hidden['f-meas'] && m.visible !== false; measGroup.children[i * 2] && (measGroup.children[i * 2].visible = v, measGroup.children[i * 2 + 1].visible = v); });
}

// ---------- history + autosave ----------
const LS_AUTO = 'reno-layout-editor:autosave', LS_SAVES = 'reno-layout-editor:saves';
let hist = [], hi = -1;
const snapStr = () => JSON.stringify({ objects: state.objects, measures: state.measures, hidden: state.hidden, shellMats: state.shellMats, trunk: state.trunk, views: state.views });
function commit() {
  sceneRev++; gridReach();
  const s = snapStr(); if (hist[hi] === s) return;
  hist = hist.slice(0, hi + 1); hist.push(s); if (hist.length > 200) hist.shift(); hi = hist.length - 1;
  try { localStorage.setItem(LS_AUTO, JSON.stringify(serialize())); } catch (e) { if (!commit.warned) { commit.warned = true; toast('Could not autosave: browser storage is full. Export the layout JSON to keep it.'); } }
  updUndo();
}
function restoreSnap(s) {
  const d = JSON.parse(s); state.objects = d.objects; state.trunk = d.trunk || []; state.views = d.views || null; if (cam_.viewsUI) cam_.viewsUI(); state.measures = d.measures; state.hidden = d.hidden; state.shellMats = d.shellMats || {}; applyAllNodeMats();
  if (state.sel?.kind === 'object' && !sel()) state.sel = null;
  syncAllObjects(); rebuildMeasures(); applyVisibility(); renderAll();
}
function undo() { if (hi > 0) { hi--; restoreSnap(hist[hi]); toast('Undo'); updUndo(); } }
function redo() { if (hi < hist.length - 1) { hi++; restoreSnap(hist[hi]); toast('Redo'); updUndo(); } }
function updUndo() { $('#bUndo').disabled = hi <= 0; $('#bRedo').disabled = hi >= hist.length - 1; }

function serialize(full) {
  return { ...(full && sk.img ? { sketchImg: sk.img, sketch: clone(sk.xf) } : {}), app: 'reno-layout-editor', version: 1, savedAt: new Date().toISOString(), room: 'kitchen',
    objects: state.objects, trunk: state.trunk, views: state.views, measures: state.measures, hidden: state.hidden, viewMode: state.viewMode, textures: state.textures, shellMats: state.shellMats, scan: scan ? clone(scan.xf) : null };
}
function applyLayout(d, msg) {
  if (!d || !Array.isArray(d.objects)) { toast('That file is not a layout'); return; }
  state.objects = d.objects.filter(o => BUILD[o.type]); state.trunk = Array.isArray(d.trunk) ? d.trunk : []; state.views = Array.isArray(d.views) ? d.views : null; if (cam_.viewsUI) cam_.viewsUI(); state.measures = d.measures || []; state.hidden = d.hidden || {}; if (d.textures) state.textures = d.textures; state.shellMats = d.shellMats || {}; applyAllNodeMats(); state.partSel = null;
  setViewMode(d.viewMode || 'all');
  if (d.scan && scan) { scan.xf = d.scan; applyScanXf(); }
  pendingScanXf = d.scan || null;
  if (d.sketchImg) setSketch(d.sketchImg, d.sketch);
  state.sel = null; syncAllObjects(); rebuildMeasures(); applyVisibility(); commit(); renderAll(); if (msg) toast(msg);
}

// ---------- views / camera ----------
let tween = null;
function orthoFrame(half) {
  const r = stage.getBoundingClientRect(), a = (r.width || 1) / (r.height || 1);
  ortho.left = -half * a; ortho.right = half * a; ortho.top = half; ortho.bottom = -half; ortho.updateProjectionMatrix();
}
let orthoHalf = 2.3;
stage.onResize = () => orthoFrame(orthoHalf);
const ROOM_C = new THREE.Vector3(0, 1.1, 0);
const FLAT_V = ['plan', 'under', 'front', 'back', 'side', 'left']; let lastFlat = 'plan', isoDir = [20, 17, 24];
function flatName(v) { // where the camera stands: above, underneath, or the compass side it looks in from
  if (v === 'plan') return 'Above'; if (v === 'under') return 'Under';
  const c = { front: [0, -1], back: [0, 1], side: [1, 0], left: [-1, 0] }[v]; if (!c) return v; let n = null; try { n = NORTH[study.north]; } catch (e) {}
  if (!n) return { front: 'Front', back: 'Back', side: 'Side', left: 'Other side' }[v];
  const e = [-n[1], n[0]], d = { North: c[0] * n[0] + c[1] * n[1], East: c[0] * e[0] + c[1] * e[1] }; d.South = -d.North; d.West = -d.East;
  return Object.keys(d).reduce((a, b) => d[a] >= d[b] ? a : b);
}
var barFit = null; // set once the top bar is built; read earlier by uiApply
let focusMode = false, focusKey = '';
const cam_ = { dof: { on: false, stop: 2, blades: 0, to: 'centre', dist: 60 }, fstop: () => 2.8, dirty: false, viewsUI: null };
function dofFocus(c) { // metres from the camera to what is in focus, or 0 when depth of field is off
  const dd = cam_.dof; if (!dd.on || c !== persp) return 0;
  if (dd.to === 'dist') return dd.dist * K;
  if (dd.to === 'sel' && sel()) { const bx = new THREE.Box3(); for (const m of members(sel())) { const g = objGroups.get(m.id); if (g) bx.expandByObject(g); } if (!bx.isEmpty()) return c.position.distanceTo(bx.getCenter(new THREE.Vector3())); }
  return c.position.distanceTo(controls.target);
}
function goView(v) { // travel to a saved view
  if (!v) return; if (focusMode) focusSet(false); const P = new THREE.Vector3().fromArray(v.pos), T = new THREE.Vector3().fromArray(v.tgt);
  if (v.view !== 'persp') { setView(v.view, true); const c = cam(); c.position.copy(P); controls.target.copy(T); if (v.zoom) { c.zoom = v.zoom; c.updateProjectionMatrix(); } controls.update(); return; }
  if (state.view !== 'persp') setView('persp', true); if (isFinite(v.fov)) { persp.fov = v.fov; persp.updateProjectionMatrix(); const l = $('#lens'); if (l) { l.value = v.fov; const lv = $('#lensV'); if (lv) lv.textContent = '· ' + Math.round(v.fov) + '°'; } }
  if (controls.lookAt) { tween = null; controls.lookAt(P, T, true); return; }
  const d0 = persp.position.clone().sub(controls.target), d1 = P.clone().sub(T); tween = { arc: true, t0: performance.now(), dur: 800, q0: controls.target.clone(), q1: T, u0: d0.clone().normalize(), u1: d1.clone().normalize(), r0: d0.length(), r1: d1.length(), p1: P };
}
const selKey = () => state.sel ? state.sel.kind + ':' + state.sel.id : '';
function focusSet(on) { focusMode = on; const b = $('#tFrame'); if (b) b.classList.toggle('on', on); if (on) { document.querySelectorAll('[data-view]').forEach(x => x.classList.remove('on')); const vt = $('#viewtag'); if (vt) vt.innerHTML = '<span class="tag tag-neutral" title="The camera frames each thing you select. Drag to look round it; pick Free, Fixed or Flat to stop.">Focus</span>'; } }
function setView(v, instant, keepFocus) {
  if (!keepFocus && focusMode) focusSet(false);
  state.view = v; if (FLAT_V.includes(v)) lastFlat = v;
  document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === v)); { const bf = $('#bFlat'); if (bf) bf.classList.toggle('on', FLAT_V.includes(v)); }
  const t = new THREE.Vector3(0, v === 'plan' || v === 'under' ? 0 : ROOM.h / 2 * K, 0);
  if (v === 'persp') {
    stage._camera = persp; controls.object = persp; controls.enableRotate = true;
    const to = ROOM_C.clone().add(new THREE.Vector3(0.82, 0.78, 1).normalize().multiplyScalar(7.4));
    if (instant) { persp.position.copy(to); controls.target.copy(ROOM_C); }
    else if (controls.lookAt) { tween = null; controls.lookAt(to, ROOM_C.clone(), true); }
    else tween = { t0: performance.now(), p0: persp.position.clone(), p1: to, q0: controls.target.clone(), q1: ROOM_C.clone() };
  } else {
    stage._camera = ortho; controls.object = ortho; controls.enableRotate = v === 'iso'; ortho.zoom = 1; // Fixed is the one flat-lens view you can roll
    orthoHalf = v === 'plan' || v === 'under' ? 2.35 : v === 'iso' ? 2.9 : 1.95; orthoFrame(orthoHalf);
    const off = new THREE.Vector3(...({ plan: [0, 30, 0.0001], under: [0, -30, 0.0001], front: [0, 0, 30], back: [0, 0, -30], side: [30, 0, 0], left: [-30, 0, 0], iso: isoDir }[v] || [0, 30, 0.0001]));
    ortho.position.copy(t).add(off); controls.target.copy(t); ortho.lookAt(t);
  }
  controls.update();
  $('#viewtag').innerHTML = `<span class="tag tag-neutral">${v === 'persp' ? 'Free' : v === 'iso' ? 'Fixed · three-quarter, drag to roll' : 'Flat · from ' + flatName(v).toLowerCase()}</span>`;
}
function frameSelection() {
  let box;
  const o = sel();
  if (o) { box = new THREE.Box3(); for (const m of members(o)) { const g = objGroups.get(m.id); if (g) box.expandByObject(g); } }
  else if (state.sel?.kind === 'hookup') { const r = hk.runs.find(q => q.id === state.sel.id); box = new THREE.Box3(); if (r) for (const p of r.pts) box.expandByPoint(toW(p.x, p.y, p.z)); if (box.isEmpty()) box.setFromObject(shellRoot); }
  else if ((state.sel?.kind === 'shell' || state.sel?.kind === 'fixture') && nodes.get(state.sel.id)) box = new THREE.Box3().setFromObject(nodes.get(state.sel.id).obj);
  else box = new THREE.Box3().setFromObject(shellRoot);
  if (box.isEmpty()) return; focusKey = selKey();
  if (state.view !== 'persp') { // Focus works with the 3D camera: carry on from the direction the flat view was looking
    const od = ortho.position.clone().sub(controls.target).normalize(); setView('persp', true, true); persp.position.copy(controls.target).addScaledVector(od, 7.4); controls.update();  if (focusMode) focusSet(true); }
  const c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3()), r = Math.max(0.05, box.getBoundingSphere(new THREE.Sphere()).radius);
  // fit the whole thing: whichever of the two lens angles is tighter decides the distance
  const vf = persp.fov * D2R, hf = 2 * Math.atan(Math.tan(vf / 2) * persp.aspect), dist = r / Math.sin(Math.min(vf, hf) / 2) * 1.05 + persp.near * 2;
  const now = persp.position.clone().sub(controls.target).normalize();
  // what could be in the way: furniture and placed things, not the thing itself (walls fold away with Cut)
  const own = new Set(); if (o) for (const m of members(o)) objGroups.get(m.id)?.traverse(q => own.add(q));
  const blockers = []; objRoot.traverse(q => { if (q.isMesh && !own.has(q) && shown(q) && !q.userData.lightBulb) blockers.push(q); });
  const pts = [c]; for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz2 of [-1, 1]) pts.push(c.clone().add(new THREE.Vector3(sx * sz.x * 0.4, sy * sz.y * 0.4, sz2 * sz.z * 0.4)));
  const rc = new THREE.Raycaster(), seen = dir => { const eye = c.clone().addScaledVector(dir, dist); let v = 0; for (const p of pts) { const d = p.clone().sub(eye), L = d.length(); rc.set(eye, d.normalize()); rc.far = L - 0.01; if (!rc.intersectObjects(blockers, false).length) v++; } return v / pts.length; };
  const floorY = 0.12; let dir = now.clone();
  const nowOk = now.y * dist + c.y > floorY && seen(now) >= 0.999;
  if (!nowOk) { // try round the thing: prefer a clear view, then a gentle look-down, then staying near where you were
    let best = -1e9;
    const cands = [now.clone()]; for (const el of [0.25, 0.5, 0.8, 1.15]) for (let k = 0; k < 12; k++) { const az = k * Math.PI / 6; cands.push(new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el))); }
    cands.push(new THREE.Vector3(0, 1, 0.001).normalize());
    for (const d of cands) { if (d.y * dist + c.y < floorY) continue; const el = Math.asin(Math.max(-1, Math.min(1, d.y))), s = seen(d) * 4 + d.dot(now) * 1.2 - Math.abs(el - 0.55) * 0.8; if (s > best) { best = s; dir = d; } } }
  const p1 = c.clone().addScaledVector(dir, dist);
  // swing round the thing rather than sliding through what is in between
  const ang = now.angleTo(dir), d0 = persp.position.distanceTo(controls.target);
  if (controls.lookAt) { tween = null; controls.lookAt(p1, c, true); return; }
  tween = { arc: true, t0: performance.now(), dur: Math.min(1100, 520 + ang * 260 + Math.abs(Math.log(dist / Math.max(1e-3, d0))) * 120), q0: controls.target.clone(), q1: c, u0: now, u1: dir.clone(), r0: d0, r1: dist, p1 };
}

// ---------- lighting ----------
// Three light sets that can be on together, each with its own colour and strength. The preset buttons just flip them.
function applyLight(name) {
  state.light = name;
  const on = { studio: ['studio'], room: ['lamp'], day: ['sun'] }[name] || ['studio'];
  for (const k in state.lights) state.lights[k].on = on.includes(k);
  applyLights(); syncLightUI();
}
function applyLights() {
  sceneRev++;
  const L = state.lights, st = L.studio.on ? L.studio.k : 0, lp = L.lamp.on ? L.lamp.k : 0, sn = L.sun.on ? L.sun.k : 0, inside = (lp > 0 || sn > 0) && !st;
  const env = scene.environment ? 1 : 0; // with reflections on, part of the fill light comes from them instead of the flat sky light
  hemi.intensity = Math.max(1.0 * st, 0.35 * lp, 0.6 * sn, 0.1) * (env ? 0.6 : 1);
  if (env) scene.environmentIntensity = 0.18 + 0.62 * Math.min(1, Math.max(st, lp * 0.6, sn * 0.8)); // reflections dim with the lights
  key.intensity = 2.2 * st; key.castShadow = st > 0; key.color.copy(srgb(L.studio.color));
  fill.intensity = Math.max(0.5 * st, 0.15 * lp, 0.25 * sn);
  bulb.intensity = 22 * lp; bulb.visible = lp > 0; bulb.color.copy(srgb(L.lamp.color));
  sun.intensity = 3.2 * sn; sun.visible = sn > 0; sun.color.copy(srgb(L.sun.color));
  // walls cast shadows only when the light is coming from inside the room or through the window
  for (const n of nodes.values()) n.obj.traverse(m => { if (m.isMesh) m.castShadow = inside && n.id !== 'ceiling_light' && n.id !== 'transom_glass' && !(sn > 0 && n.id === 'walls_1'); });
  objRoot.traverse(m => { if (m.userData.diffuser && m.material) m.material.emissiveIntensity = lp > 0 ? 0.9 * Math.min(1.5, lp) : 0.03; });
  placeSun();
  styleLights();
}
let sunOpen = false;
const lightRow = (ic, name, on, col, k, max, attrs, extra) => `<div class="lrow"><i class="ph ${ic}"></i><label class="chk" title="On or off"><input type="checkbox" ${attrs('on')}${on ? ' checked' : ''}><span>${esc(name)}</span></label><input type="color" ${attrs('color')} value="${col}" title="Colour"><input type="range" ${attrs('k')} min="0" max="${max}" step="0.05" value="${k}" title="Strength">${extra || ''}</div>`;
function lightListUI() {
  // Fixtures panel: physical placed lights only
  const box = $('#lightRows'), ae = document.activeElement; if (!box || ae && box.contains(ae) && ae.type === 'range') return;
  const placed = state.objects.filter(o => o.type === 'light');
  box.innerHTML = '<div class="lhead"><label>Fixtures</label><span class="spacer"></span>' + LIB.filter(l => l.type === 'light').map(l => `<button class="hbtn" data-addl="${l.kind}" title="Add a ${esc(l.name.toLowerCase())} at the centre of the view. Drag it into place; Shift-drag raises it."><i class="ph ${l.icon}"></i></button>`).join('') + '</div>'
    + lightRow('ph-lamp-pendant', 'Ceiling Lamp', state.lights.lamp.on, state.lights.lamp.color, state.lights.lamp.k, 2, f => `data-l="lamp" data-f="${f}"`, '')
    + (placed.length ? placed.map(o => lightRow((LIB.find(l => l.type === 'light' && l.kind === o.kind) || {}).icon || 'ph-lightbulb', o.name, o.lon !== false, o.lcolor || '#ffffff', o.lk ?? 1, 4, f => `data-lo="${o.id}" data-f="${{ on: 'lon', color: 'lcolor', k: 'lk' }[f]}"`, `<button class="hbtn" data-gol="${o.id}" title="Select and frame it"><i class="ph ph-crosshair"></i></button>`)).join('') : '<p class="note keep" style="opacity:.5">No fixtures placed yet</p>');
  // Style panel: non-physical room lights
  styLightListUI();
}
function styLightListUI() {
  const box = $('#styLightRows'); if (!box) return;
  const ae = document.activeElement; if (ae && box.contains(ae) && ae.type === 'range') return;
  const room = [['studio', 'Studio', 'ph-sun-dim'], ['sun', 'Sunlight', 'ph-sun']];
  box.innerHTML = room.map(([k, nm, ic]) => lightRow(ic, nm, state.lights[k].on, state.lights[k].color, state.lights[k].k, 2, f => `data-l="${k}" data-f="${f}"`, '')).join('') || '<p class="note keep" style="opacity:.5">No style lights</p>';
}
function syncLightUI() { lightListUI(); return;
  for (const k in state.lights) for (const f of ['on', 'color', 'k']) { const el = document.querySelector(`#lightRows [data-l="${k}"][data-f="${f}"]`); if (!el) continue; if (f === 'on') el.checked = state.lights[k].on; else el.value = state.lights[k][f]; }
}

// ---------- scan import ----------
let scan = null, pendingScanXf = null;
function parsePLY(buf) {
  const u8 = new Uint8Array(buf); let hdr = '', end = -1;
  for (let i = 0; i < Math.min(u8.length, 100000); i++) { hdr += String.fromCharCode(u8[i]); if (u8[i] === 10 && /end_header\r?\n$/.test(hdr)) { end = i + 1; break; } }
  if (end < 0) throw new Error('Not a PLY file');
  const lines = hdr.split(/\r?\n/), els = []; let fmtS = 'ascii';
  for (const l of lines) {
    const t = l.trim().split(/\s+/);
    if (t[0] === 'format') fmtS = t[1];
    else if (t[0] === 'element') els.push({ name: t[1], count: +t[2], props: [] });
    else if (t[0] === 'property') els[els.length - 1].props.push(t[1] === 'list' ? { list: true, ct: t[2], it: t[3], name: t[4] } : { type: t[1], name: t[2] });
  }
  const SZ = { char: 1, int8: 1, uchar: 1, uint8: 1, short: 2, int16: 2, ushort: 2, uint16: 2, int: 4, int32: 4, uint: 4, uint32: 4, float: 4, float32: 4, double: 8, float64: 8 };
  const out = { pos: null, col: null, idx: [] };
  if (fmtS === 'ascii') {
    const tok = new TextDecoder().decode(u8.subarray(end)).split(/\s+/).filter(Boolean); let k = 0;
    for (const el of els) {
      if (el.name === 'vertex') { out.pos = new Float32Array(el.count * 3); }
      for (let i = 0; i < el.count; i++) for (const p of el.props) {
        if (p.list) { const n = +tok[k++]; const ids = []; for (let j = 0; j < n; j++) ids.push(+tok[k++]); if (el.name === 'face') for (let j = 1; j < n - 1; j++) out.idx.push(ids[0], ids[j], ids[j + 1]); }
        else { const v = +tok[k++]; if (el.name === 'vertex') setV(out, el, i, p.name, v); }
      }
    }
  } else {
    const dv = new DataView(buf), le = fmtS === 'binary_little_endian'; let off = end;
    const rd = t => { let v; switch (t) { case 'char': case 'int8': v = dv.getInt8(off); break; case 'uchar': case 'uint8': v = dv.getUint8(off); break; case 'short': case 'int16': v = dv.getInt16(off, le); break; case 'ushort': case 'uint16': v = dv.getUint16(off, le); break; case 'int': case 'int32': v = dv.getInt32(off, le); break; case 'uint': case 'uint32': v = dv.getUint32(off, le); break; case 'float': case 'float32': v = dv.getFloat32(off, le); break; default: v = dv.getFloat64(off, le); } off += SZ[t]; return v; };
    for (const el of els) {
      if (el.name === 'vertex') out.pos = new Float32Array(el.count * 3);
      for (let i = 0; i < el.count; i++) for (const p of el.props) {
        if (p.list) { const n = rd(p.ct); const ids = []; for (let j = 0; j < n; j++) ids.push(rd(p.it)); if (el.name === 'face') for (let j = 1; j < n - 1; j++) out.idx.push(ids[0], ids[j], ids[j + 1]); }
        else { const v = rd(p.type); if (el.name === 'vertex') setV(out, el, i, p.name, v); }
      }
    }
  }
  return out;
}
function setV(out, el, i, name, v) {
  const ax = { x: 0, y: 1, z: 2 }[name];
  if (ax !== undefined) { out.pos[i * 3 + ax] = v; return; }
  if (name === 'segment') { (out.seg ||= new Uint16Array(el.count))[i] = v; return; }
  if (name === 'confidence') { (out.conf ||= new Uint8Array(el.count))[i] = v; return; }
  const ci = { red: 0, green: 1, blue: 2, r: 0, g: 1, b: 2, diffuse_red: 0, diffuse_green: 1, diffuse_blue: 2 }[name];
  if (ci !== undefined) { if (!out.col) out.col = new Float32Array(el.count * 3); out.col[i * 3 + ci] = v > 1 ? v / 255 : v; }
}
function parseOBJ(text) {
  const P = [], Cc = [], idx = [];
  for (const l of text.split('\n')) {
    const t = l.trim().split(/\s+/);
    if (t[0] === 'v') { P.push(+t[1], +t[2], +t[3]); if (t.length >= 7) Cc.push(+t[4], +t[5], +t[6]); }
    else if (t[0] === 'f') { const n = P.length / 3, ids = t.slice(1).map(s => { const k = parseInt(s, 10); return k < 0 ? n + k : k - 1; }); for (let j = 1; j < ids.length - 1; j++) idx.push(ids[0], ids[j], ids[j + 1]); }
  }
  return { pos: new Float32Array(P), col: Cc.length === P.length ? new Float32Array(Cc) : null, idx };
}
function makeScan(d, name) {
  if (scan) { scanRoot.remove(scan.obj); disposeTree(scan.obj); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(d.pos, 3));
  if (d.col) { const c = d.col; for (let i = 0; i < c.length; i++) c[i] = c[i] <= 0.04045 ? c[i] / 12.92 : Math.pow((c[i] + 0.055) / 1.055, 2.4); geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  let obj;
  if (d.idx.length) {
    geo.setIndex(d.idx.length > 65535 * 3 || d.pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(d.idx, 1) : d.idx); geo.computeVertexNormals();
    obj = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ name: 'scan_surface', vertexColors: !!d.col, color: d.col ? 0xffffff : 0xb2b6ca, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 1, clippingPlanes: CLIP }));
    obj.receiveShadow = true;
  } else {
    obj = new THREE.Points(geo, new THREE.PointsMaterial({ name: 'scan_points', vertexColors: !!d.col, color: d.col ? 0xffffff : 0xb2b6ca, size: 2, sizeAttenuation: false, transparent: true, opacity: 1, clippingPlanes: CLIP }));
  }
  obj.name = 'scan_' + slug(name);
  const wrap = new THREE.Group(); wrap.name = 'scan_alignment'; wrap.add(obj); scanRoot.add(wrap);
  // guess up-axis: a room is wider than it is tall, so the shortest robust extent is "up" (Scaniverse exports Z-up)
  const pc = (ax, q) => { const a = []; for (let i = ax; i < d.pos.length; i += 3 * 97) a.push(d.pos[i]); a.sort((p, q2) => p - q2); return a[Math.floor(a.length * q)] || 0; };
  const ext = ax => pc(ax, 0.98) - pc(ax, 0.02), zUp = !d.yUp && ext(2) < ext(1);
  scan = { obj: wrap, inner: obj, name, count: d.pos.length / 3, mesh: d.idx.length > 0, seg: d.seg, conf: d.conf, segs: d.segs, recon: d.recon, rgb: d.col && d.col.slice(), colorBy: 'photo', hl: 0, xf: { x: CX, y: CY, z: 0, rx: zUp ? -90 : 0, ry: 0, rz: 0, s: 1, op: 1, pt: 2 } };
  if (pendingScanXf) { scan.xf = { ...scan.xf, ...pendingScanXf }; applyScanXf(); } else centerScan();
  state.hidden.scan = false; applyVisibility(); state.sel = { kind: 'scan', id: 'scan' }; renderAll();
  toast(`Loaded ${name} · ${scan.count.toLocaleString()} ${scan.mesh ? 'vertices' : 'points'}`);
}
// ---------- auto-align: fit the scan cloud to the shell surfaces ----------
// ponytail: point-to-plane ICP over 4 cardinal rotations, uniform scale; enough for a room
function alignScan() {
  if (!scan) return;
  // 1. shell surface samples with normals, in world space (three.js metres, y-up)
  const shellPts = [], shellNrm = [], v = new THREE.Vector3(), n = new THREE.Vector3(), mw = new THREE.Matrix4(), mn = new THREE.Matrix3();
  shellRoot.updateMatrixWorld(true);
  shellRoot.traverse(m => { if (!m.isMesh || !m.geometry) return;
    const g = m.geometry, pos = g.attributes.position; if (!pos) return;
    g.computeVertexNormals(); const nrm = g.attributes.normal; if (!nrm) return;
    mw.copy(m.matrixWorld); mn.getNormalMatrix(mw);
    const idx = g.index, N = idx ? idx.count : pos.count;
    const step = Math.max(1, Math.floor(N / 600));
    for (let i = 0; i < N; i += step) { const j = idx ? idx.getX(i) : i;
      v.fromBufferAttribute(pos, j).applyMatrix4(mw); n.fromBufferAttribute(nrm, j).applyMatrix3(mn).normalize();
      shellPts.push(v.x, v.y, v.z); shellNrm.push(n.x, n.y, n.z); }
  });
  const NS = shellPts.length / 3; if (NS < 50) { toast('Not enough shell geometry to align to'); return; }
  // 2. scan samples in local geometry space
  const sp = scan.inner.geometry.attributes.position, NC = sp.count;
  const step = Math.max(1, Math.floor(NC / 8000)), raw = [];
  for (let i = 0; i < NC; i += step) raw.push(sp.getX(i), sp.getY(i), sp.getZ(i));
  const NP = raw.length / 3;
  // shell bbox for outlier threshold
  let shYL = 1e9, shYH = -1e9; for (let i = 0; i < NS; i++) { const y = shellPts[i * 3 + 1]; if (y < shYL) shYL = y; if (y > shYH) shYH = y; }
  // shell centroid
  let scx = 0, scy = 0, scz = 0; for (let i = 0; i < NS; i++) { scx += shellPts[i * 3]; scy += shellPts[i * 3 + 1]; scz += shellPts[i * 3 + 2]; }
  scx /= NS; scy /= NS; scz /= NS;
  const best = { rms: Infinity, ry: 0, tx: 0, ty: 0, tz: 0, s: 1 };
  for (const ry of [0, 90, 180, 270]) {
    const ca = Math.cos(ry * D2R), sa = Math.sin(ry * D2R);
    // rotate scan points around y
    const rp = new Float64Array(NP * 3);
    for (let i = 0; i < NP; i++) { const x = raw[i * 3], y = raw[i * 3 + 1], z = raw[i * 3 + 2];
      rp[i * 3] = x * ca + z * sa; rp[i * 3 + 1] = y; rp[i * 3 + 2] = -x * sa + z * ca; }
    // initial scale: robust height ratio (10th-90th percentile)
    const scanY = []; for (let i = 0; i < NP; i++) scanY.push(rp[i * 3 + 1]);
    scanY.sort((a, b) => a - b);
    const q = (a, t) => a[Math.floor((a.length - 1) * t)];
    const scanH = q(scanY, 0.95) - q(scanY, 0.05), shellH = shYH - shYL;
    let s = scanH > 0.01 ? shellH / scanH : 1;
    // initial translation: align floor (5th percentile y) and horizontal centroids
    const scanFloor = q(scanY, 0.05);
    let rcx = 0, rcz = 0; for (let i = 0; i < NP; i++) { rcx += rp[i * 3]; rcz += rp[i * 3 + 2]; }
    rcx /= NP; rcz /= NP;
    let tx = scx - rcx * s, ty = shYL - scanFloor * s, tz = scz - rcz * s;
    // ICP: translate only (scale is set from height; rooms are rigid)
    const outlierD2 = (shellH * 0.6) ** 2; // reject matches farther than 60% of room height
    for (let it = 0; it < 30; it++) {
      let dtx = 0, dty = 0, dtz = 0, sw = 0;
      for (let i = 0; i < NP; i++) {
        const px = rp[i * 3] * s + tx, py = rp[i * 3 + 1] * s + ty, pz = rp[i * 3 + 2] * s + tz;
        let bd = Infinity, bi = 0;
        for (let j = 0; j < NS; j++) { const dx = px - shellPts[j * 3], dy = py - shellPts[j * 3 + 1], dz = pz - shellPts[j * 3 + 2], d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < bd) { bd = d2; bi = j; } }
        if (bd > outlierD2) continue;
        const nx = shellNrm[bi * 3], ny = shellNrm[bi * 3 + 1], nz = shellNrm[bi * 3 + 2];
        const dot = (px - shellPts[bi * 3]) * nx + (py - shellPts[bi * 3 + 1]) * ny + (pz - shellPts[bi * 3 + 2]) * nz;
        dtx += nx * dot; dty += ny * dot; dtz += nz * dot; sw++;
      }
      if (sw < 20) break;
      const lr = 0.6; tx -= lr * dtx / sw; ty -= lr * dty / sw; tz -= lr * dtz / sw;
    }
    // residual: median point-to-nearest distance (robust to scan content outside the shell like furniture)
    const dists = [];
    for (let i = 0; i < NP; i++) {
      const px = rp[i * 3] * s + tx, py = rp[i * 3 + 1] * s + ty, pz = rp[i * 3 + 2] * s + tz;
      let bd = Infinity;
      for (let j = 0; j < NS; j++) { const dx = px - shellPts[j * 3], dy = py - shellPts[j * 3 + 1], dz = pz - shellPts[j * 3 + 2], d2 = dx * dx + dy * dy + dz * dz; if (d2 < bd) bd = d2; }
      dists.push(bd);
    }
    dists.sort((a, b) => a - b);
    const rms = Math.sqrt(q(dists, 0.5)); // median distance as the metric
    if (rms < best.rms) { best.rms = rms; best.ry = ry; best.tx = tx; best.ty = ty; best.tz = tz; best.s = s; }
  }
  // decompose back into scan.xf: applyScanXf does pos=toW(x,y,z), rot=(rx,ry,rz)°, scale=s
  const pp = toP(new THREE.Vector3(best.tx, best.ty, best.tz));
  scan.xf.x = pp.x; scan.xf.y = pp.y; scan.xf.z = pp.z;
  scan.xf.ry = best.ry; scan.xf.rx = 0; scan.xf.rz = 0; scan.xf.s = best.s;
  applyScanXf(); commit(); renderInspector();
  toast(`Aligned: turn ${best.ry}°, scale ${best.s.toFixed(3)}, RMS ${(best.rms / K).toFixed(1)} in`);
}
function applyScanXf() {
  const x = scan.xf; scan.obj.position.copy(toW(x.x, x.y, x.z)); scan.obj.rotation.set(x.rx * D2R, x.ry * D2R, x.rz * D2R, 'YXZ'); scan.obj.scale.setScalar(x.s);
  scan.inner.material.opacity = x.op; scan.inner.material.depthWrite = x.op > 0.98; if (scan.inner.isPoints) scan.inner.material.size = x.pt;
}
function centerScan() {
  scan.xf.x = CX; scan.xf.y = CY; scan.xf.z = 0; applyScanXf(); scan.obj.updateMatrixWorld(true);
  // robust centre: percentiles of a point sample, so stray far-off points don't skew it
  const pos = scan.inner.geometry.attributes.position, mw = scan.inner.matrixWorld, v = new THREE.Vector3(), xs = [], ys = [], zs = [];
  const step = Math.max(1, Math.floor(pos.count / 20000));
  for (let i = 0; i < pos.count; i += step) { v.fromBufferAttribute(pos, i).applyMatrix4(mw); xs.push(v.x); ys.push(v.y); zs.push(v.z); }
  [xs, ys, zs].forEach(a => a.sort((p, q) => p - q));
  const q = (a, t) => a[Math.floor((a.length - 1) * t)];
  const shift = new THREE.Vector3(-(q(xs, 0.05) + q(xs, 0.95)) / 2, -q(ys, 0.01), -(q(zs, 0.05) + q(zs, 0.95)) / 2);
  shift.add(toW(CX, CY, 0));
  const pp = toP(shift); scan.xf.x = pp.x; scan.xf.y = pp.y; scan.xf.z = pp.z; applyScanXf();
}
async function loadFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  try {
    if (['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(ext)) setTexFromFile(file);
    else if (ext === 'json') applyLayout(JSON.parse(await file.text()), 'Loaded ' + file.name);
    else if (ext === 'ply') { toast('Reading ' + file.name + '…'); makeScan(parsePLY(await file.arrayBuffer()), file.name); }
    else if (ext === 'obj') makeScan(parseOBJ(await file.text()), file.name);
    else toast(ext.toUpperCase() + ' cannot be read here. Export the scan as PLY or OBJ.');
  } catch (e) { console.error(e); toast('Could not read ' + file.name + ': ' + e.message); }
}

// ---------- picking ----------
const ray = new THREE.Raycaster(); ray.params.Points.threshold = 0.015; ray.params.Line.threshold = 0.03;
const ndc = new THREE.Vector2();
function setRay(e) { const r = stage.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, cam()); }
const shown = o => { while (o) { if (!o.visible) return false; o = o.parent; } return true; };
function pickObject() {
  const hits = ray.intersectObjects(objRoot.children, true).filter(h => h.object.isMesh && shown(h.object));
  for (const h of hits) { let g = h.object; while (g && !g.userData.objId) g = g.parent; if (g) return state.objects.find(o => o.id === g.userData.objId); }
  return null;
}
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function planeHit(e, yIn = 0) { setRay(e); plane.constant = -yIn * K; const p = new THREE.Vector3(); return ray.ray.intersectPlane(plane, p) ? toP(p) : null; }
function pickSurface(e, withScan) {
  setRay(e);
  const targets = [shellRoot, fixRoot, objRoot]; if (withScan && scan && scanRoot.visible) targets.push(scanRoot);
  const hits = ray.intersectObjects(targets, true).filter(h => (h.object.isMesh || h.object.isPoints) && shown(h.object) && !(h.object.material.opacity < 0.3));
  const h = hits.find(h => CLIP.every(c => c.distanceToPoint(h.point) >= -1e-4));
  if (!h) { const p = planeHit(e, 0); return p ? { p: toW(p.x, p.y, 0), snapped: false } : null; }
  if (h.object.isPoints) { const v = new THREE.Vector3().fromBufferAttribute(h.object.geometry.attributes.position, h.index).applyMatrix4(h.object.matrixWorld); return { p: v, snapped: true }; }
  const pos = h.object.geometry.attributes.position;
  if (pos.count < 5000) {
    let best = null, bd = Infinity; const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(h.object.matrixWorld); const d = v.distanceToSquared(h.point); if (d < bd) { bd = d; best = v.clone(); } }
    const r = stage.getBoundingClientRect(), a = best.clone().project(cam()), b = h.point.clone().project(cam());
    if (Math.hypot((a.x - b.x) * r.width / 2, (a.y - b.y) * r.height / 2) < 12) return { p: best, snapped: true };
  }
  return { p: h.point.clone(), snapped: false };
}

// ---------- move / rotate / snap ----------
const snapStep = v => state.snap ? Math.round(v / state.snap) * state.snap : v;
function magnet(o, nx, ny) {
  const mi = moldInset(members(o)), f = unionFoot(members(o), nx - o.x, ny - o.y), thr = 2.5, xs = [mi, ROOM.w - mi], ys = [mi, ROOM.d - mi];
  if (!state.objects.includes(o)) for (const b of fixedObst(mi)) { xs.push(b.minX, b.maxX); ys.push(b.minY, b.maxY); }
  for (const b of obstacles(o.id)) { xs.push(b.minX, b.maxX); ys.push(b.minY, b.maxY); }
  let bx = null, by = null, dx = thr, dy = thr;
  for (const x of xs) { for (const e of [f.minX, f.maxX]) { const d = Math.abs(e - x); if (d < dx) { dx = d; bx = nx + (x - e); } } }
  for (const y of ys) { for (const e of [f.minY, f.maxY]) { const d = Math.abs(e - y); if (d < dy) { dy = d; by = ny + (y - e); } } }
  return { x: bx ?? nx, y: by ?? ny, sx: bx !== null, sy: by !== null };
}
let drag = null, down = null, tabDown = false, partBox = null;
window.addEventListener('keydown', e => { if (e.key === 'Tab' && !(e.target.closest && e.target.closest('input, select, textarea'))) { tabDown = true; e.preventDefault(); } }, true);
window.addEventListener('keyup', e => { if (e.key === 'Tab') tabDown = false; });
window.addEventListener('blur', () => { tabDown = false; });
function startMove(e, o) {
  const p = planeHit(e, o.z); if (!p) return;
  drag = { kind: 'move', o, z0: o.z, auto: o.type === 'shelf' && Math.abs((o.z || 0) - restZ(o)) < 0.01, ms: members(o).map(m => ({ m, x: m.x, y: m.y, rot: m.rot })), off: { x: o.x - p.x, y: o.y - p.y }, start: { x: o.x, y: o.y }, moved: false };
  controls.enabled = false;
}
function startRotate(e, o) {
  const p = planeHit(e, o.z); if (!p) return;
  const u = unionFoot(members(o));
  drag = { kind: 'rot', o, z0: o.z, ms: members(o).map(m => ({ m, x: m.x, y: m.y, rot: m.rot })), px: u.cx, py: u.cy, a0: Math.atan2(p.y - u.cy, p.x - u.cx), r0: o.rot, moved: false }; controls.enabled = false;
}
function onDrag(e) {
  const o = drag.o, p = planeHit(e, drag.z0); if (!p) return; drag.moved = true;
  if (drag.kind === 'move' && e.shiftKey) { // Shift: the drag raises or lowers instead of sliding
    if (!drag.lift) drag.lift = { y: e.clientY, zs: drag.ms.map(q => q.m.z || 0), ppi: pxPerInch(o) };
    const lo = Math.min(...drag.lift.zs), dz = Math.max(snapStep((drag.lift.y - e.clientY) / drag.lift.ppi), -lo);
    drag.ms.forEach((q, i) => { q.m.z = +(drag.lift.zs[i] + dz).toFixed(3); syncObj(q.m); });
    drag.auto = false; renderInspector(true); return;
  }
  if (drag.kind === 'move' && drag.lift) { drag.lift = null; drag.off = { x: o.x - p.x, y: o.y - p.y }; drag.start = { x: o.x, y: o.y }; drag.ms.forEach(q => { q.x = q.m.x; q.y = q.m.y; }); }
  if (drag.kind === 'move') {
    let nx = p.x + drag.off.x, ny = p.y + drag.off.y;
    if (e.shiftKey) { if (Math.abs(nx - drag.start.x) > Math.abs(ny - drag.start.y)) ny = drag.start.y; else nx = drag.start.x; }
    nx = snapStep(nx); ny = snapStep(ny);
    if (state.magnet && state.snap && !e.altKey) { const m = magnet(o, nx, ny); if (!e.shiftKey || ny === drag.start.y) nx = m.x; if (!e.shiftKey || nx === drag.start.x) ny = m.y; }
    const ddx = nx - drag.start.x, ddy = ny - drag.start.y;
    for (const q of drag.ms) { q.m.x = +(q.x + ddx).toFixed(3); q.m.y = +(q.y + ddy).toFixed(3); }
    if (drag.ms.length === 1 && drag.auto && !e.altKey) o.z = restZ(o); // a lone shelf piece stacks on a shelf under it, or drops to the floor
    drag.ms.forEach(q => syncObj(q.m));
  } else {
    let r = drag.r0 + (Math.atan2(p.y - drag.py, p.x - drag.px) - drag.a0) / D2R;
    if (state.ang && !e.altKey) r = Math.round(r / state.ang) * state.ang;
    rotGroup(o, r - drag.r0, drag.ms);
  }
  renderInspector(true);
}
function endDrag() {
  if (drag && drag.kind === 'move' && drag.moved && overTrunk(drag.o)) { // dropped on the trunk: store it, remembering where it was picked up from
    const home = new Map(drag.ms.map(q => [q.m.id, { x: q.x, y: q.y, rot: q.rot }])); if (home.has(drag.o.id)) home.get(drag.o.id).z = drag.z0;
    const list = drag.ms.map(q => q.m); drag = null; controls.enabled = true; trunkStash(list, home); return; }
  if (drag?.moved) commit(); drag = null; controls.enabled = true;
}

// ---------- measure ----------
let mA = null, mHover = null, lastHover = 0;
function constrain(a, b, e) {
  if (!e.shiftKey || !a) return b;
  const d = b.clone().sub(a), ax = ['x', 'y', 'z'].reduce((m, k) => Math.abs(d[k]) > Math.abs(d[m]) ? k : m, 'x');
  const out = a.clone(); out[ax] = b[ax]; return out;
}
function measureClick(e) {
  const h = pickSurface(e, true); if (!h) return;
  const p = constrain(mA, h.p, e);
  if (!mA) { mA = p; return; }
  const a = toP(mA), b = toP(p);
  const m = { id: uid('m'), name: 'Measure ' + (state.measures.length + 1), a, b };
  state.measures.push(m); mA = null; pendLine.visible = false; rebuildMeasures(); applyVisibility(); commit();
  state.sel = { kind: 'measure', id: m.id }; rebuildMeasures(); renderAll();
}
// Curtain tool: click the point the rod hangs from. The curtain drops from there to the floor, turned to face out of the nearest wall.
function curtainClick(e) {
  const h = pickSurface(e, false); if (!h) return;
  const p = toP(h.p);
  if (p.z < 6) { toast('Click up where the top of the curtain hangs, on a wall or frame'); return; }
  const near = [[p.y, 0, 0, 2.5], [ROOM.d - p.y, 180, 0, -2.5], [p.x, 270, 2.5, 0], [ROOM.w - p.x, 90, -2.5, 0]].sort((a, b) => a[0] - b[0])[0];
  const wall = near[0] < 14, n = state.objects.filter(q => q.type === 'curtain').length;
  const o = { id: uid('o'), type: 'curtain', name: 'Curtain ' + (n + 1), x: +(p.x + (wall ? near[2] : 0)).toFixed(2), y: +(p.y + (wall ? near[3] : 0)).toFixed(2), z: 0, rot: wall ? near[1] : 0, w: +ui.curW || 36, d: 3, h: +p.z.toFixed(2), left: ui.curP || 'closed', right: ui.curP || 'closed', tension: !!ui.curRod };
  state.objects.push(o); syncObj(o); applyVisibility(); state.sel = { kind: 'object', id: o.id }; state.partSel = null; commit(); setTool('select'); renderAll();
  toast('Curtain hung from ' + fmt(p.z) + '. Set its width and panels in the inspector.');
}
const mLen = m => Math.hypot(m.b.x - m.a.x, m.b.y - m.a.y, m.b.z - m.a.z);

// ---------- pointer wiring ----------
stage.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  if (trunkPress(e)) return;
  down = { x: e.clientX, y: e.clientY };
  if (state.tool !== 'select') return;
  setRay(e);
  if (tabDown) { // Tab-click picks one piece of an object, for its own material
    const h0 = ray.intersectObjects(objRoot.children, true).find(h => h.object.isMesh && shown(h.object));
    let gg = h0 && h0.object; while (gg && !gg.userData.objId) gg = gg.parent;
    if (gg) { const oid = gg.userData.objId, pn = pkey(state.objects.find(q => q.id === oid), h0.object.name);
      state.sel = { kind: 'object', id: oid };
      if (state.partSel && state.partSel.id === oid) {
        if (!state.partSel.names) state.partSel.names = [state.partSel.name];
        const idx = state.partSel.names.indexOf(pn);
        if (idx >= 0) state.partSel.names.splice(idx, 1); else state.partSel.names.push(pn);
        state.partSel.name = state.partSel.names[state.partSel.names.length - 1] || pn;
      } else { state.partSel = { id: oid, name: pn }; }
      renderAll(); }
    e.stopPropagation(); return;
  }
  const o = sel();
  if (o && ring.visible && !o.locked && ray.intersectObject(ring).length) { startRotate(e, o); e.stopPropagation(); return; }
  const hit = pickObject();
  if (!hit && skGrab(e)) { e.stopPropagation(); return; }
  if (hit) {
    if (state.sel?.id !== hit.id || state.partSel) { state.sel = { kind: 'object', id: hit.id }; state.partSel = null; renderAll(); }
    if (!hit.locked) { startMove(e, hit); e.stopPropagation(); }
  }
}, true);
window.addEventListener('pointermove', e => {
  if (sk.drag) { skDragMove(e); return; }
  if (drag) { onDrag(e); return; }
  if (!e.target.closest || e.target !== stage) return;
  const p = planeHit(e, 0);
  $('#sCursor').textContent = p ? `x ${fmt(p.x)}   y ${fmt(p.y)}` : '';
  if (SK_TOOLS.includes(state.tool)) { const q = skPoint(e); sk.hover = q; }
  if (state.tool === 'measure' && performance.now() - lastHover > 40) {
    lastHover = performance.now();
    const h = pickSurface(e, true);
    mHover = h ? { p: constrain(mA, h.p, e), snapped: h.snapped } : null;
  } else if (state.tool === 'select' && performance.now() - lastHover > 60) {
    lastHover = performance.now(); setRay(e);
    const o = sel(); const onRing = o && ring.visible && ray.intersectObject(ring).length;
    const ob = pickObject(); stage.style.cursor = onRing ? 'alias' : ob ? (ob.locked ? 'pointer' : 'move') : ''; hl.hover = ob ? ob.id : null; hl.hx = e.clientX; hl.hy = e.clientY; hudShow();
  }
});
window.addEventListener('pointerup', e => {
  if (sk.drag) { sk.drag = null; down = null; skSave(); renderInspector(); return; }
  if (drag) { endDrag(); down = null; return; }
  if (!down || e.target !== stage) { down = null; return; }
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4; down = null;
  if (moved) return;
  if (state.tool === 'measure') measureClick(e);
  else if (SK_TOOLS.includes(state.tool)) skClick(e);
  else if (state.tool === 'curtain') curtainClick(e);
  else if (state.tool === 'hookup') hookClick(e);
  else { setRay(e); if (trunkG.visible && ray.intersectObject(trunkG, true).length) { trunkOpen(); return; } if (!pickObject()) { const on = skOver(e); if (on && state.sel?.kind !== 'sketch') { state.sel = { kind: 'sketch', id: 'sketch' }; rebuildMeasures(); renderAll(); } else if (!on && state.sel) { state.sel = null; rebuildMeasures(); renderAll(); } } }
});
stage.addEventListener('dblclick', () => { if (state.tool === 'wall') skFinish(); else if (state.tool === 'select' && sel()) frameSelection(); });

// library drag/drop + file drop
stage.addEventListener('dragover', e => { e.preventDefault(); $('#drophint').classList.add('on'); });
stage.addEventListener('dragleave', () => $('#drophint').classList.remove('on'));
stage.addEventListener('drop', e => {
  e.preventDefault(); $('#drophint').classList.remove('on');
  const tk = e.dataTransfer.getData('text/x-reno-trunk'); if (tk !== '') { trunkUnpack(+tk, planeHit(e, 0)); return; }
  const mid = e.dataTransfer.getData('text/x-reno-model'); if (mid) { addModel(mid, planeHit(e, 0)); return; }
  const t = e.dataTransfer.getData('text/x-reno-lib');
  if (t) { const p = planeHit(e, 0); addFromLib(/^\d+$/.test(t) ? LIB[+t] : LIB.find(l => l.type === t), p); return; } // by card index: two cards can share a type (power strip, extension cord)
  const f0 = e.dataTransfer.files[0];
  if (f0 && /^image\//.test(f0.type || '')) { setRay(e); const hit = pickObject(); if (!hit && !['shell', 'fixture'].includes(state.sel?.kind)) { loadSketchFile(f0, planeHit(e, 0)); return; } if (hit) { state.sel = { kind: 'object', id: hit.id }; state.partSel = null; } else if (state.sel?.kind === 'object') state.sel = null; setTexFromFile(f0); return; }
  if (f0 && modelBrowser && ['stl', 'glb', 'gltf', 'fbx', '3mf', 'zip'].includes(extOf(f0.name))) { const p = planeHit(e, 0); modelBrowser.take([...e.dataTransfer.files].map(f => ({ path: f.name, file: f })), 'Dropped').then(list => { if (list[0]) addModel(list[0].id, p); }); return; }
  if (f0) loadFile(f0);
});
function addFromLib(L, p) {
  if (!L) return; setTimeout(() => { try { lightListUI(); } catch (e) {} }, 0);
  const base = { ...L }; delete base.icon;
  const n = state.objects.filter(o => o.type === L.type && (o.name || '').startsWith(L.name)).length;
  const at = p || toP(controls.target);
  const o = { ...base, id: uid('o'), name: L.name + (n ? ' ' + (n + 1) : ''), x: snapStep(at.x), y: snapStep(at.y), z: base.z0 || 0, rot: 0 }; delete o.z0;
  if (state.magnet) { const m = magnet(o, o.x, o.y); o.x = m.x; o.y = m.y; }
  state.objects.push(o); syncObj(o); applyVisibility(); state.sel = { kind: 'object', id: o.id }; commit(); renderAll();
}

// ---------- per-frame ----------
const labels = $('#labels'), lpool = new Map(); let lused = new Set();
function lbl(key, v, text, cls) {
  const r = stage.getBoundingClientRect(), p = v.clone().project(cam());
  let el = lpool.get(key); if (!el) { el = document.createElement('div'); labels.appendChild(el); lpool.set(key, el); }
  lused.add(key);
  if (p.z > 1 || p.z < -1) { el.style.display = 'none'; return; }
  el.className = 'ml ' + (cls || ''); el.textContent = text; el.style.display = '';
  el.style.transform = `translate(${((p.x + 1) / 2 * r.width).toFixed(1)}px, ${((1 - p.y) / 2 * r.height).toFixed(1)}px) translate(-50%, -50%)`;
}
stage.onBeforeRender = () => {
  if (focusMode && !drag && selKey() && selKey() !== focusKey) frameSelection(); // Focus follows each new selection
  if (tween) {
    if (tween.arc) { const k = Math.min(1, (performance.now() - tween.t0) / tween.dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      controls.target.lerpVectors(tween.q0, tween.q1, e); const qd = new THREE.Quaternion().setFromUnitVectors(tween.u0, tween.u1), u = tween.u0.clone().applyQuaternion(new THREE.Quaternion().slerp(qd, e));
      persp.position.copy(controls.target).addScaledVector(u, tween.r0 * Math.pow(tween.r1 / tween.r0, e)); if (k >= 1) { persp.position.copy(tween.p1); tween = null; } }
    else { const k = Math.min(1, (performance.now() - tween.t0) / 450), e = 1 - Math.pow(1 - k, 3);
    persp.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.q0, tween.q1, e); if (k >= 1) tween = null; }
  }
  const c = cam(), cp = toP(c.position);
  // auto-hide walls in front of the camera
  for (const n of nodes.values()) n.obj.children.forEach(m => { m.visible = !state.autoCut || !outside(m.userData.side, cp); });
  // doors set in a wall hide with that wall
  for (const o of state.objects) if (o.type === 'door' || o.type === 'curtain' || o.type === 'window') { const dg = objGroups.get(o.id), dw = doorWall(o); if (dg) dg.visible = objVisible(o) && !(dw && state.autoCut && outside(dw, cp)); }
  // grid: planes in front of the content vanish so the grid always sits behind
  gFloor.visible = state.grid && cp.z > 0;
  for (const s in gWalls) gWalls[s].visible = state.grid && state.gridWalls && !outside(+s, cp) && !(state.view === 'plan');
  // adaptive spacing from pixels per inch at the orbit target
  const H = R.domElement.clientHeight || 1;
  const ppi = (c.isOrthographicCamera ? H * c.zoom / (c.top - c.bottom) : H / (2 * Math.tan(c.fov * D2R / 2) * c.position.distanceTo(controls.target))) * K;
  let L = LEVELS[LEVELS.length - 1];
  for (const lv of LEVELS) if (lv[0] * ppi >= 7) { L = lv; break; }
  gridU.uMinor.value = L[0]; gridU.uMajor.value = L[1]; gridU.uMinorA.value = THREE.MathUtils.smoothstep(L[0] * ppi, 7, 16);
  $('#sGrid').textContent = `grid ${fmt(L[0])} · ${fmt(L[1])}`;
  // selection overlays
  const o = sel(), g = o && objGroups.get(o.id);
  if (o && g && g.visible) {
    const si = selInfo(o), box = si.multi && !si.stack, zh = Math.max(si.z1 - si.z0, 0.3);
    selBox.visible = hl.box; selBox.position.copy(toW(box ? si.cx : o.x, box ? si.cy : o.y, si.z0 + (si.z1 - si.z0) / 2)); selBox.rotation.y = box ? 0 : o.rot * D2R;
    selBox.scale.set((box ? si.maxX - si.minX : o.w) * K, zh * K, (box ? si.maxY - si.minY : o.d) * K); // exactly the object's size, so the outline can be read as its true edge
    ring.visible = !o.locked; knob.visible = !o.locked;
    const rr = (box ? Math.hypot(si.maxX - si.minX, si.maxY - si.minY) : Math.hypot(o.w, o.d)) / 2 + 5;
    if (ring.userData.r !== rr) { ring.geometry.dispose(); ring.geometry = new THREE.RingGeometry(rr * K, (rr + 2.2) * K, 128); ring.userData.r = rr; }
    ring.position.copy(toW(si.cx, si.cy, si.z0 + 0.3));
    const fa = (o.rot + (FRONT_OFF[o.type] || 0)) * D2R; knob.position.copy(toW(si.cx - Math.sin(fa) * (rr + 1.1), si.cy + Math.cos(fa) * (rr + 1.1), si.z0 + 0.35));
    ringMat.opacity = drag?.kind === 'rot' ? 0.9 : 0.5;
  } else { selBox.visible = ring.visible = knob.visible = false; }
  const pn = curPart();
  if (pn && g) {
    if (!partBox) { partBox = new THREE.Box3Helper(new THREE.Box3(), ACC_L); partBox.material.depthTest = false; partBox.renderOrder = 11; overlay.add(partBox); }
    partBox.box.makeEmpty(); g.updateWorldMatrix(true, true); const pns = curParts(); g.traverse(m => { if (!m.isMesh) return; const mn = pkey(o, m.name); if (mn === pn || m.name === pn || (pns && pns.includes(mn))) partBox.box.expandByObject(m); });
    partBox.visible = !partBox.box.isEmpty();
  } else if (partBox) partBox.visible = false;
  if (state.sel && (state.sel.kind === 'shell' || state.sel.kind === 'fixture')) {
    if (!shellBox) { shellBox = new THREE.Box3Helper(new THREE.Box3(), ACC); shellBox.material.depthTest = false; shellBox.renderOrder = 10; overlay.add(shellBox); }
    shellBox.box.setFromObject(nodes.get(state.sel.id).obj); shellBox.visible = true;
  } else if (shellBox) shellBox.visible = false;
};
stage.onAfterRender = () => {
  lused = new Set();
  inkPass();
  hlPass();
  trunkFrame();
  if (shd.rev !== sceneRev && shdBusy()) { shaderUndo(); if (sty.name !== 'real') styleSweep(); shaderSweep(); }
  { const t = performance.now() / 1000; for (const r of shd.run.values()) if (r.holo) r.holo.uniforms.t.value = t; } pen.u.px.value = R.getPixelRatio();
  if (sty.name !== 'real') { if (sty.rev !== sceneRev) styleSweep(); styleLabels(); }
  if (sty.name === 'blueprint' || bp.box) bpNotes();
  // measures
  state.measures.forEach(m => {
    if (m.visible === false || state.hidden['f-meas']) return;
    const s = state.sel?.kind === 'measure' && state.sel.id === m.id;
    lbl(m.id, toW((m.a.x + m.b.x) / 2, (m.a.y + m.b.y) / 2, (m.a.z + m.b.z) / 2), fmt(mLen(m)), s ? 'acc' : '');
  });
  skFrame(); hookFrame(); hookReach(); pinFrame();
  // pending measure
  if (state.tool === 'measure' && mHover) {
    cursorPt.visible = true; cursorPt.position.copy(mHover.p); cursorPt.material.color.copy(mHover.snapped ? ACC_L : ACC);
    if (mA) {
      const a = pendLine.geometry.attributes.position; a.setXYZ(0, mA.x, mA.y, mA.z); a.setXYZ(1, mHover.p.x, mHover.p.y, mHover.p.z); a.needsUpdate = true; pendLine.visible = true;
      lbl('pending', mA.clone().lerp(mHover.p, 0.5), fmt(mA.distanceTo(mHover.p) / K), 'acc');
    }
  } else { if (!(SK_TOOLS.includes(state.tool) && sk.hover)) cursorPt.visible = false; pendLine.visible = false; }
  // clearance dims
  const o = sel(); const pts = [];
  if (o && state.clearDims && objGroups.get(o.id)?.visible) {
    const f = selInfo(o), ob = obstacles(o.id), y0 = f.z0 + 1;
    const dirs = [
      ['+x', ROOM.w - f.maxX, b => b.minX >= f.maxX - 0.01 && b.minY < f.maxY && b.maxY > f.minY ? b.minX - f.maxX : null, d => [[f.maxX, f.cy], [f.maxX + d, f.cy]]],
      ['-x', f.minX, b => b.maxX <= f.minX + 0.01 && b.minY < f.maxY && b.maxY > f.minY ? f.minX - b.maxX : null, d => [[f.minX, f.cy], [f.minX - d, f.cy]]],
      ['+y', ROOM.d - f.maxY, b => b.minY >= f.maxY - 0.01 && b.minX < f.maxX && b.maxX > f.minX ? b.minY - f.maxY : null, d => [[f.cx, f.maxY], [f.cx, f.maxY + d]]],
      ['-y', f.minY, b => b.maxY <= f.minY + 0.01 && b.minX < f.maxX && b.maxX > f.minX ? f.minY - b.maxY : null, d => [[f.cx, f.minY], [f.cx, f.minY - d]]],
    ];
    for (const [k, wall, test, seg] of dirs) {
      let d = wall; for (const b of ob) { const v = test(b); if (v !== null && v < d) d = v; }
      if (d < 0.2 || d > 400) continue;
      const [a, b] = seg(d), A = toW(a[0], a[1], y0), Bv = toW(b[0], b[1], y0);
      pts.push(A, Bv); lbl('c' + k, A.clone().lerp(Bv, 0.5), fmt(d), 'clr');
    }
  }
  clrLines.geometry.dispose(); clrLines.geometry = new THREE.BufferGeometry().setFromPoints(pts); clrLines.computeLineDistances(); clrLines.visible = pts.length > 0;
  for (const [k, el] of lpool) if (!lused.has(k)) el.style.display = 'none';
};

// ---------- UI: hierarchy ----------
const TREE = $('#tree');
// The three controls on every tree row are drawn as inline SVG so they never depend on the icon font loading.
const SVG = (d, extra = '') => `<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}${extra}</svg>`;
const ICO = {
  eye: SVG('<path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>'),
  eyeOff: SVG('<path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8s-2.4 4.5-6.5 4.5S1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>', '<path d="M2.5 2.5l11 11"/>'),
  lock: SVG('<rect x="3.5" y="7" width="9" height="6.5" rx="1.2"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>'),
  lockOpen: SVG('<rect x="3.5" y="7" width="9" height="6.5" rx="1.2"/><path d="M5.5 7V5a2.5 2.5 0 0 1 4.6-1.3"/>'),
  right: SVG('<path d="M6 3.5l4.5 4.5L6 12.5"/>'), down: SVG('<path d="M3.5 6l4.5 4.5L12.5 6"/>'),
  boxOpen: SVG('<path d="M3 7h10v6.5H3z"/><path d="M3 7L1.4 4.2M13 7l1.6-2.8"/><path d="M6.5 9.5h3"/>'), // on the board
  boxShut: SVG('<path d="M2.8 6h10.4v7.5H2.8z"/><path d="M2 3.2h12V6H2z"/><path d="M6.5 8.6h3"/>'), // in the trunk
};
document.head.insertAdjacentHTML('beforeend', '<style>.tr .x svg{display:block;flex:none}.tr .x.off{color:var(--color-neutral-600)}.tr .car svg{width:11px;height:11px}</style>');
function row(depth, id, icon, name, meta, { caret, eye, lock, selected, dim, kind, trunk, box, fold } = {}) {
  return `<div class="tr${selected ? ' sel' : ''}${dim ? ' dim' : ''}${trunk ? ' trk' : ''}" data-id="${id}" data-kind="${kind || ''}" style="padding-left:${4 + depth * 14}px">
    ${trunk ? '<span class="x trkmark" title="In the lockbox"><i class="ph ph-lock-key"></i></span>' : `<button class="x car${caret === undefined ? ' ghost' : ''}" data-act="car" aria-label="${caret ? 'Expand' : 'Collapse'}">${caret ? ICO.right : ICO.down}</button>`}
    <i class="ph ${icon}"></i><span class="nm">${name}</span>${meta ? `<span class="meta">${meta}</span>` : ''}
    ${fold ? `<button class="x" data-act="foldall" title="${fold === 'in' ? 'Unfold every stage under this' : 'Fold every stage under this'}" aria-label="${fold === 'in' ? 'Unfold all under this' : 'Fold all under this'}"><i class="ph ${fold === 'in' ? 'ph-arrows-out-line-vertical' : 'ph-arrows-in-line-vertical'}"></i></button>` : ''}
    ${['object', 'shell', 'fixture', 'group', 'hookup', 'trunked'].includes(kind) ? `<button class="x foc" data-act="focus" title="Focus: move the camera to frame this" aria-label="Focus on this"><i class="ph ph-crosshair-simple"></i></button>` : ''}
    ${kind === 'object' || kind === 'group' ? `<button class="x foc" data-act="magnet" title="Bring it to the pointer: it follows the pointer into the room until you click" aria-label="Bring it to the pointer"><i class="ph ph-magnet"></i></button>` : ''}
    ${box ? `<button class="x${box === 'in' ? ' boxin' : ' foc'}" data-act="box" title="${box === 'in' ? 'In the lockbox: click to put it back on the board' : 'On the board: click to put it in the lockbox'}" aria-label="${box === 'in' ? 'Take out of the lockbox' : 'Put in the lockbox'}">${box === 'in' ? ICO.boxShut : ICO.boxOpen}</button>` : ''}
    ${lock === undefined ? '<span class="x ghost"></span>' : `<button class="x${lock ? '' : ' off'}" data-act="lock" title="${lock ? 'Unlock' : 'Lock'}" aria-label="${lock ? 'Unlock' : 'Lock'}">${lock ? ICO.lock : ICO.lockOpen}</button>`}
    ${eye === undefined ? '<span class="x ghost"></span>' : `<button class="x${eye ? '' : ' off'}" data-act="eye" title="${eye ? 'Hide' : 'Show'}" aria-label="${eye ? 'Hide' : 'Show'}">${eye ? ICO.eye : ICO.eyeOff}</button>`}
  </div>`;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function objPartNames(o) {
  const g = objGroups.get(o.id); if (!g) return [];
  const names = [], seen = new Set();
  g.traverse(m => { if (!m.isMesh) return; let n = pkey(o, m.name); if (!seen.has(n)) { seen.add(n); names.push(n); } });
  return names;
}
// Staging: every stage (the room, a folder, a group) can fold or unfold every stage under it at once
const FOLDERS = ['f-shell', 'f-fix', 'f-obj', 'f-equip', 'f-scan', 'f-sketch', 'f-hook', 'f-meas'];
function foldKeys(id) {
  const grps = o => { if (!o.group) return []; const p = o.group.split(SEP); return p.map((_, i) => 'grp:' + p.slice(0, i + 1).join(SEP)); };
  const parts = list => list.filter(o => objGroups.has(o.id)).map(o => 'p:' + o.id);
  if (id === 'room') return [...new Set([...FOLDERS, ...state.objects.flatMap(grps), ...parts(state.objects)])];
  if (id.startsWith('f-')) { const l = state.objects.filter(o => objFolder(o) === id); return [...new Set([...l.flatMap(grps), ...parts(l)])]; }
  if (!id.startsWith('grp:')) return [];
  const path = id.slice(4), all = state.objects.filter(o => inGroup(o, path));
  return [...new Set(all.flatMap(grps).filter(k => k.startsWith(id + SEP)))].concat(parts(all));
}
const foldState = id => { const ks = foldKeys(id); return ks.length ? (ks.every(k => state.collapsed[k]) ? 'in' : 'out') : undefined; };
function foldAll(id) { const ks = foldKeys(id), unfold = ks.every(k => state.collapsed[k]); for (const k of ks) { if (unfold) delete state.collapsed[k]; else state.collapsed[k] = true; } delete state.collapsed[id]; renderTree(); }
function renderTree() {
  const S = state.sel, h = state.hidden, cl = state.collapsed;
  const isSel = (k, id) => S && S.kind === k && S.id === id;
  let out = row(0, 'room', 'ph-house-line', 'Kitchen', `${fmt(ROOM.w)} × ${fmt(ROOM.d)}`, { fold: foldState('room') });
  const folder = (id, icon, name, kind, items) => {
    const allowed = modeAllows(kind);
    out += row(1, id, icon, name, items.length || '', { caret: !!cl[id], eye: !h[id], dim: !allowed, kind: 'folder', fold: foldState(id) });
    if (!cl[id]) out += items.join('');
  };
  const kids = k => [...nodes.values()].filter(n => n.kind === k);
  folder('f-shell', 'ph-wall', 'Shell', 'shell', kids('shell').map(n => row(2, n.id, n.id.startsWith('walls') ? 'ph-wall' : 'ph-cube-transparent', esc(n.name), '', { eye: !h[n.id], selected: isSel('shell', n.id), kind: 'shell', dim: !!h['f-shell'] })));
  const objRow = (o, depth, dim) => {
    const pk = 'p:' + o.id, expanded = !cl[pk], hasParts = objGroups.has(o.id);
    let r = row(depth, o.id, ICON[o.type], esc(o.name), '', { caret: hasParts ? !expanded : undefined, eye: !h[o.id], lock: !!o.locked, selected: isSel('object', o.id) && !state.partSel, kind: 'object', dim: !!h[objFolder(o)] || dim, box: 'out' });
    if (expanded && hasParts) for (const pn of objPartNames(o)) {
      const psel = state.partSel && state.partSel.id === o.id && (state.partSel.name === pn || (state.partSel.names && state.partSel.names.includes(pn)));
      r += '<div class="tr' + (psel ? ' sel' : '') + (dim ? ' dim' : '') + '" data-id="' + esc(o.id + '::' + pn) + '" data-kind="part" style="padding-left:' + (4 + (depth + 1) * 14) + 'px"><span class="x ghost"></span><i class="ph ph-puzzle-piece" style="font-size:11px;opacity:.55"></i><span class="nm" style="font-size:11px;opacity:.8">' + esc(pn.replace(/_/g, ' ')) + '</span></div>';
    }
    return r;
  };
  const seenGroups = new Set(), byF = { 'f-fix': [], 'f-obj': [], 'f-equip': [] }, objItems = byF['f-obj'];
  const groupRows = (path, depth, dim) => {
    const gid = 'grp:' + path, all = state.objects.filter(m => inGroup(m, path)), direct = all.filter(m => m.group === path), off = dim || !!h[gid];
    const subs = [...new Set(all.filter(m => m.group !== path).map(m => path + SEP + m.group.slice(path.length + SEP.length).split(SEP)[0]))];
    return row(depth, esc(gid), 'ph-stack', esc(gLast(path)), all.length, { caret: !!cl[gid], eye: !h[gid], kind: 'group', dim: !!(all[0] && h[objFolder(all[0])]) || dim, box: 'out', fold: foldState(gid) })
      + (cl[gid] ? '' : direct.map(m => objRow(m, depth + 1, off)).join('') + subs.map(q => groupRows(q, depth + 1, off)).join(''));
  };
  for (const o of state.objects) {
    if (!o.group) { byF[objFolder(o)].push(objRow(o, 2)); continue; }
    const top = gTop(o.group);
    if (seenGroups.has(top)) continue;
    seenGroups.add(top);
    byF[objFolder(o)].push(groupRows(top, 2, false)); // a group sits in its first member's folder
  }
  state.trunk.forEach((t, bi) => t.items.forEach(it => byF[objFolder(it)].push(row(2, 'trk:' + bi + ':' + it.id, ICON[it.type] || 'ph-cube', esc(it.name), t.items.length > 1 ? esc(t.name) : 'stored', { kind: 'trunked', trunk: true, dim: true, box: 'in' }))));
  folder('f-fix', 'ph-lightbulb', 'Fixtures', 'fixture', kids('fixture').map(n => row(2, n.id, n.id.includes('light') ? 'ph-lightbulb' : n.id.includes('pipe') || n.id.includes('flue') ? 'ph-pipe' : 'ph-plug', esc(n.name), '', { eye: !h[n.id], selected: isSel('fixture', n.id), kind: 'fixture', dim: !!h['f-fix'] })).concat(byF['f-fix']));
  folder('f-obj', 'ph-armchair', 'Furniture', 'object', byF['f-obj']);
  folder('f-equip', 'ph-plug', 'Equipment', 'object', byF['f-equip']);
  folder('f-scan', 'ph-scan', 'Scan', 'scan', scan ? [row(2, 'scan', 'ph-scan', esc(scan.name), (scan.count / 1000).toFixed(0) + 'k', { eye: !h.scan, selected: isSel('scan', 'scan'), kind: 'scan' })] : []);
  folder('f-sketch', 'ph-binoculars', 'Scout', 'measure', sk.img ? [row(2, 'sketch', 'ph-pencil-simple', esc(sk.xf.name || 'Sketch'), sk.xf.scaled ? fmt(sk.px[0] * sk.xf.s) : 'no scale', { eye: !h.sketch, selected: isSel('sketch', 'sketch'), kind: 'sketch' })] : []);
  if (hk.on) folder('f-hook', 'ph-plugs-connected', 'Hookups', 'measure', hk.runs.map(r => row(2, r.id, HK_ICON[r.kind], esc(HK[r.kind].name + ' · ' + r.from), fmt(r.len), { eye: !h[r.id], selected: isSel('hookup', r.id), kind: 'hookup', dim: !!r.flags.length })));
  folder('f-meas', 'ph-ruler', 'Measurements', 'measure', state.measures.map(m => row(2, m.id, 'ph-ruler', esc(m.name), fmt(mLen(m)), { eye: m.visible !== false, selected: isSel('measure', m.id), kind: 'measure' })));
  TREE.innerHTML = out;
}
TREE.addEventListener('click', e => {
  const r = e.target.closest('.tr'); if (!r) return;
  const id = r.dataset.id, kind = r.dataset.kind, act = e.target.closest('[data-act]')?.dataset.act;
  if (act === 'foldall') { foldAll(id); return; }
  if (kind === 'trunked') { const bi = +id.split(':')[1]; if (act === 'focus') { trunkFocus(); return; } if (act === 'box') { trunkUnpack(bi); return; } trunkOpen(bi); return; }
  if (act === 'box' || act === 'magnet') { const list = kind === 'group' ? state.objects.filter(o => inGroup(o, id.slice(4))) : state.objects.filter(o => o.id === id); if (!list.length) return;
    if (list.some(o => o.locked)) { toast('Unlock it first'); return; } if (act === 'box') trunkStash(list); else carryStart(list); return; }
  if (act === 'focus') { // select it, then frame it
    if (kind === 'group') { const path = id.slice(4), first = state.objects.find(o => o.group === path) || state.objects.find(o => inGroup(o, path)); if (!first) return; state.groupMove = path.includes(SEP) ? 'inner' : true; state.sel = { kind: 'object', id: first.id }; }
    else if (kind === 'part') {
      const sep = id.indexOf('::'), oid = id.slice(0, sep), pname = id.slice(sep + 2);
      state.sel = { kind: 'object', id: oid };
      if (tabDown && state.partSel && state.partSel.id === oid) {
        if (!state.partSel.names) state.partSel.names = [state.partSel.name];
        const idx = state.partSel.names.indexOf(pname);
        if (idx >= 0) state.partSel.names.splice(idx, 1); else state.partSel.names.push(pname);
        state.partSel.name = state.partSel.names[state.partSel.names.length - 1] || pname;
      } else { state.partSel = { id: oid, name: pname }; }
    }
    else { state.sel = { kind, id }; if (kind === 'object') state.partSel = null; }
    if (state.hidden[id]) { state.hidden[id] = false; applyVisibility(); commit(); }
    rebuildMeasures(); applyVisibility(); renderAll(); frameSelection(); return;
  }
  if (act === 'car' && kind === 'folder') { state.collapsed[id] = !state.collapsed[id]; renderTree(); return; }
  if (kind === 'group' && act === 'car') { state.collapsed[id] = !state.collapsed[id]; renderTree(); return; }
  if (kind === 'object' && act === 'car') { const pk = 'p:' + id; state.collapsed[pk] = !state.collapsed[pk]; renderTree(); return; }
  if (kind === 'group' && !act) { // a group row selects the group through its first piece
    const path = id.slice(4), first = state.objects.find(o => o.group === path) || state.objects.find(o => inGroup(o, path));
    if (first) { state.groupMove = path.includes(SEP) ? 'inner' : true; state.sel = { kind: 'object', id: first.id }; rebuildMeasures(); applyVisibility(); renderAll(); }
    return;
  }
  if (act === 'eye') {
    if (kind === 'measure') { const m = state.measures.find(m => m.id === id); m.visible = m.visible === false; }
    else state.hidden[id] = !state.hidden[id];
    applyVisibility(); commit(); renderTree(); return;
  }
  if (act === 'lock') { const o = state.objects.find(o => o.id === id); o.locked = !o.locked; commit(); renderAll(); return; }
  if (kind === 'folder') { state.collapsed[id] = !state.collapsed[id]; renderTree(); return; }
  if (!kind) { state.sel = null; } else state.sel = { kind, id };
  rebuildMeasures(); applyVisibility(); renderAll();
});
TREE.addEventListener('dblclick', e => {
  const r = e.target.closest('.tr'); if (!r || e.target.closest('[data-act]')) return;
  if (r.dataset.kind === 'trunked') { trunkUnpack(+r.dataset.id.split(':')[1]); return; }
  const { id, kind } = r.dataset;
  const item = kind === 'object' ? state.objects.find(o => o.id === id) : kind === 'measure' ? state.measures.find(m => m.id === id) : null;
  if (!item) { if (kind === 'shell' || kind === 'fixture') frameSelection(); return; }
  const nm = r.querySelector('.nm'); nm.innerHTML = `<input value="${esc(item.name)}">`; const inp = nm.querySelector('input'); inp.focus(); inp.select();
  const done = ok => { if (ok && inp.value.trim()) { item.name = inp.value.trim(); if (kind === 'object') syncObj(item); commit(); } renderAll(); };
  inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') done(true); if (ev.key === 'Escape') done(false); ev.stopPropagation(); });
  inp.addEventListener('blur', () => done(true));
});

// ---------- UI: library ----------
$('#lib').innerHTML = LIB.map((L, i) => `<div class="card lib elev-sm" draggable="true" data-type="${L.type}" data-li="${i}" title="Drag into the room, or click to add at the view centre">
  <i class="ph ${L.icon}"></i><div class="t">${L.name}</div><div class="card-meta mono">${L.type === 'clearance' ? fmt(L.w) + ' × ' + fmt(L.d) : `${L.w}×${L.d}×${L.h}″`}</div></div>`).join('');
$('#lib').addEventListener('dragstart', e => { const c = e.target.closest('.lib'); e.dataTransfer.setData('text/x-reno-lib', c.dataset.li); e.dataTransfer.effectAllowed = 'copy'; });
$('#lib').addEventListener('click', e => { const c = e.target.closest('.lib'); if (c) addFromLib(LIB[+c.dataset.li], null); });

// ---------- UI: inspector ----------
const INS = $('#inspector');
const num = (k, label, v, step = 0.25, extra = '') => `<div class="field"><label for="i_${k}">${label}</label><input class="input" id="i_${k}" data-k="${k}" type="number" step="${step}" value="${+(+v).toFixed(3)}" ${extra}></div>`;
function renderInspector(live) {
  const S = state.sel;
  if (live && S?.kind === 'object') { // update numbers in place while dragging
    const o = sel(); if (!o) return;
    for (const k of ['x', 'y', 'z', 'rot']) { const el = INS.querySelector(`[data-k="${k}"]`); if (el && document.activeElement !== el) el.value = +(o[k] || 0).toFixed(3); }
    return;
  }
  let h = '';
  if (!S && toolPanel()) h = toolPanel();
  else if (!S) {
    h = '<p class="note keep" style="opacity:.55;margin:8px 0">Select something to see its details here. The room itself is under Site.</p>';
  } else if (S.kind === 'object') {
    const o = sel(); if (!o) { state.sel = null; return renderInspector(); }
    const f = footprint(o);
    const typeName = esc(o.type.replace(/_/g, ' ')), sub = (t, body) => body.trim() ? `<div class="sec sub"><div class="sec-h">${t}</div>${body}</div>` : '';
    const tiersF = o.type === 'shelf' ? num('tiers', 'Shelves', deckList(o).length, 1, 'min="1" max="12"') : o.type === 'island' || o.type === 'hood_island' ? num('tiers', 'Shelves', o.tiers ?? (o.type === 'island' ? 2 : 1), 1, 'min="1" max="3"') : '';
    const dims = `<div class="kv c3">${num('x', 'X', o.x)}${num('y', 'Y', o.y)}${num('z', o.type === 'curtain' ? 'Hem height' : 'Elevation', o.z)}</div>
      <div class="kv c3">${num('w', o.type === 'water_heater' ? 'Diameter' : 'Width', o.w)}${o.type === 'water_heater' ? '<div></div>' : num('d', 'Depth', o.d)}${num('h', 'Height', o.h)}</div>
      <div class="kv c3">${num('rot', 'Rotation °', o.rot, 1)}<div class="field"><label>Turn</label><div class="btnrow" style="margin:0;flex-wrap:nowrap"><button class="btn btn-secondary" data-a="rotL" title="Shift R"><i class="ph ph-arrow-counter-clockwise"></i>90°</button><button class="btn btn-secondary" data-a="rotR" title="R"><i class="ph ph-arrow-clockwise"></i>90°</button></div></div><div></div></div>
      <dl class="readout"><dt>Footprint</dt><dd>${fmt(f.maxX - f.minX)} × ${fmt(f.maxY - f.minY)}</dd></dl>`;
    const ctl = `${o.type === 'light' ? `<label class="chk"><input type="checkbox" data-k="lon"${o.lon !== false ? ' checked' : ''}>On</label><div class="kv c2"><div class="field"><label>Colour</label><input class="input" type="color" data-k="lcolor" value="${o.lcolor || '#ffffff'}"></div><div class="field"><label>Strength</label><input type="range" data-k="lk" min="0" max="4" step="0.05" value="${o.lk ?? 1}"></div></div>${o.kind === 'spot' ? `<div class="field"><label>Cone °</label><input type="range" data-k="cone" min="5" max="85" step="1" value="${o.cone || 40}"></div>` : ''}` : ''}${tiersF ? `<div class="kv c3">${tiersF}<div></div><div></div></div>` : ''}
      ${o.type === 'hood_island' ? `<div class="kv c3">${num('frameH', 'Hood frame H', o.frameH ?? 30)}${num('frameD', 'Hood frame D', o.frameD ?? 17.5)}<div class="field"><label>Counter H</label><div class="input" style="opacity:.7">${fmt(o.h - Math.min(o.frameH ?? 30, o.h - 6))}</div></div></div>` : ''}
      ${o.type === 'door' ? `<div class="kv c3">${num('cols', 'Lites across', o.cols ?? 3, 1, 'min="1" max="8"')}${num('rows', 'Lites high', o.rows ?? 5, 1, 'min="1" max="12"')}${num('gap', 'Between', o.gap ?? 1)}</div>
      <div class="kv c3">${num('inS', 'Side inset', o.inS ?? 5)}${num('inB', 'From bottom', o.inB ?? 11)}${num('inT', 'From top', o.inT ?? 4)}</div>
      <label class="chk"><input type="checkbox" data-k="frosted"${o.frosted ? ' checked' : ''}>Frosted glass</label>
      <label class="chk"><input type="checkbox" data-k="paintedGlass"${o.paintedGlass ? ' checked' : ''}>Glass painted over</label>
      <label class="chk"><input type="checkbox" data-k="worn"${o.worn ? ' checked' : ''}>Badly worn finish</label>
      ${glassRow(o)}
      <label class="chk"><input type="checkbox" data-k="panel"${o.panel ? ' checked' : ''}>Inset wood panels instead of glass</label>` : ''}
      ${o.type === 'shelf' ? `<div class="kv c3">${deckList(o).map((v, i) => num('deck_' + i, 'Shelf ' + (i + 1) + ' top', v)).join('')}</div>
      <p class="note">Each number is the height of that shelf's top above the bottom of this piece. Change "Shelves" to add or remove one.</p>
      <div class="btnrow"><button class="btn btn-secondary" data-a="deckeven"><i class="ph ph-rows"></i>Space evenly</button>
        <button class="btn btn-secondary" data-a="decktop" title="Put the highest shelf level with the top of the posts"><i class="ph ph-arrow-line-up"></i>Top shelf to post tops</button></div>` : ''}
      ${o.type === 'model' ? `<div class="btnrow"><button class="btn btn-secondary" data-a="modelup" title="For a model that came in lying on its side"><i class="ph ph-arrows-clockwise"></i>Tip upright</button></div><p class="note keep">${esc(o.src)} · width, depth and height change together.</p>` : ''}
      ${o.type === 'sink_cabinet' ? `<label class="chk"><input type="checkbox" data-k="noDoors"${o.noDoors ? ' checked' : ''}>Hide the cabinet doors</label>` : ''}
      ${o.type === 'curtain' ? `<div class="kv c3">${[['left', 'Left panel'], ['right', 'Right panel'], ['both', 'Both']].map(([k, lab]) => `<div class="field"><label for="i_${k}">${lab}</label><select class="input" id="i_${k}" data-k="${k}">
        ${k === 'both' ? '<option value="">Set both…</option>' : ''}${[['closed', 'Closed'], ['tied', 'Pulled back'], ['open', 'Fully open'], ['none', 'No panel']].map(([v, t]) => `<option value="${v}"${k !== 'both' && (o[k] ?? 'tied') === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>`).join('')}</div>
      <div class="kv c3">${num('rodz', 'Rod height', (o.z || 0) + o.h)}<div></div><div></div></div>
      <label class="chk"><input type="checkbox" data-k="tension"${o.tension ? ' checked' : ''}>Tension rod (fits inside the opening, no finials)</label>
      <p class="note">Width is the rod length. Height is the drop: changing it, or the hem height, moves the bottom and leaves the rod where it is. Rod height moves the whole curtain. Left and right are as seen from the front.</p>` : ''}
      ${o.type === 'window' ? `<div class="field"><label for="i_open">Lower sash raised</label><input type="range" id="i_open" data-k="open" min="0" max="1" step="0.05" value="${o.open || 0}"></div>${glassRow(o)}
      <p class="note">The lower sash is the inner one and slides up; the upper sash sits 1.5 in behind it.</p>` : ''}
      ${o.type === 'pendant' ? '<p class="note">Elevation is the bottom of the diffuser. Shift-drag it up or down, or type a number; the pipe always reaches the ceiling and the lamp light moves with it.</p>' : ''}
      ${o.type === 'door' ? `<label class="chk"><input type="checkbox" data-k="hideKnobs"${state.hidden.knobs ? ' checked' : ''}>Hide all doorknobs</label>` : ''}
      ${o.type === 'hood_island' || (o.type === 'shelf' && !o.half) ? `<div class="btnrow">${o.type === 'hood_island' ? '<button class="btn btn-secondary" data-a="splithood" title="Separate the base, the hood frame and the range hood"><i class="ph ph-split-vertical"></i>Split apart</button>' : '<button class="btn btn-secondary" data-a="split" title="Split into two half-height units"><i class="ph ph-split-vertical"></i>Split in half</button>'}</div>` : ''}
      ${o.type === 'water_heater' && o.id === 'heater' ? '<p class="note">Its vent arm and water lines are part of it: they hide and move with it. The flue hole, gas valve and water valves belong to the building, under Shell.</p>' : ''}`;
    const swap = `<div class="field"><label for="i_swapDeck">A card from the Laydown</label><select class="input" id="i_swapDeck" data-k="swapDeck"><option value="">Keep this ${typeName}</option>${LIB.map((q, i) => `<option value="${i}">${esc(q.name)}</option>`).join('')}${o.type === 'model' || o.type === 'curtain' || o.type === 'clearance' ? '' : [...new Set(deckModels.map(m => m.folder))].map(f => `<optgroup label="${esc(f)}">${deckModels.filter(m => m.folder === f).map(m => `<option value="m:${esc(m.id)}"${o.rep === m.id ? ' selected' : ''}>${esc(baseOf(m.name))}</option>`).join('')}</optgroup>`).join('')}</select></div>
      ${o.type !== 'model' && o.type !== 'curtain' && o.type !== 'clearance' ? `<div class="btnrow"><button class="btn btn-secondary" data-a="repPick" title="Draw this object as a model from your folders. It keeps its name, place and height."><i class="ph ph-cube"></i>${o.rep ? 'Change model' : 'Use a model…'}</button>${o.rep ? `<button class="btn btn-secondary" data-a="repTurn" title="Turn the model a quarter turn inside the object"><i class="ph ph-arrow-clockwise"></i>Turn</button><button class="btn btn-secondary" data-a="repUp" title="For a model that came in lying on its side"><i class="ph ph-arrows-clockwise"></i>Tip</button><button class="btn btn-secondary" data-a="repClear"><i class="ph ph-arrow-u-up-left"></i>Built-in shape</button>` : ''}</div>${o.rep ? `<p class="note keep">${esc(o.rep)}</p>` : ''}` : ''}
      <p class="note">Swapping keeps the name, the place, the turn, the group and the notes, and takes the new card's shape and size. A 3D model card keeps the height and takes the model's proportions.</p>`;
    h = `<div class="sec"><div class="sec-h"><i class="ph ${ICON[o.type] || 'ph-cube'}"></i>Details<span class="spacer"></span>${o.locked ? '<span class="tag tag-neutral">Locked</span>' : ''}</div>
      <div class="field"><label for="i_name">Name</label><input class="input cardname" id="i_name" data-k="name" aria-label="Name" value="${esc(o.name)}"></div>
      <div class="btnrow"><button class="btn btn-secondary" data-a="dup" title="Ctrl D"><i class="ph ph-copy"></i>Duplicate</button>
        <button class="btn btn-secondary" data-a="lock"><i class="ph ${o.locked ? 'ph-lock-simple-open' : 'ph-lock-simple'}"></i>${o.locked ? 'Unlock' : 'Lock'}</button>
        <button class="btn btn-secondary" data-a="del" title="Delete"><i class="ph ph-trash"></i>Delete</button></div></div>
      <div class="sec"><div class="sec-h"><i class="ph ph-stack"></i>Group</div>
      <div class="kv c2"><div class="field"><label for="i_group">Group</label><select class="input" id="i_group" data-k="group">
        <option value="">None</option>${groupNames().map(n => `<option value="${esc(n)}"${n === o.group ? ' selected' : ''}>${esc(n)}</option>`).join('')}<option value="__new">New group…</option></select></div>
        ${o.group ? `<div class="field"><label for="i_gname">Group name (" / " nests)</label><input class="input" id="i_gname" data-k="gname" value="${esc(o.group)}"></div>` : '<div></div>'}</div>
      ${o.group ? `<div class="field"><label for="i_groupMove">Moves and rotates with</label><select class="input" id="i_groupMove" data-k="groupMove">
        <option value="off"${!state.groupMove ? ' selected' : ''}>This piece only</option>
        ${o.group.includes(SEP) ? `<option value="inner"${state.groupMove === 'inner' ? ' selected' : ''}>${esc(gLast(o.group))} (${state.objects.filter(m => inGroup(m, o.group)).length} pieces)</option>` : ''}
        <option value="top"${state.groupMove === true || (state.groupMove === 'inner' && !o.group.includes(SEP)) ? ' selected' : ''}>All of ${esc(gTop(o.group))} (${state.objects.filter(m => inGroup(m, gTop(o.group))).length} pieces)</option></select></div>` : ''}
      <div class="btnrow"><button class="btn btn-secondary" data-a="ontop" title="Lift it onto the tallest object its footprint overlaps"><i class="ph ph-stack"></i>Set on top</button>
        ${o.z > 0 ? '<button class="btn btn-secondary" data-a="floor"><i class="ph ph-arrow-line-down"></i>Drop to floor</button>' : ''}
        <button class="btn btn-secondary" data-a="wall" title="Slide backwards until it meets a wall or object"><i class="ph ph-arrow-line-up"></i>Back to wall</button>
        ${o.group ? '<button class="btn btn-secondary" data-a="ungroup"><i class="ph ph-link-break"></i>Ungroup all</button>' : ''}</div></div>
      <div class="sec"><div class="sec-h"><i class="ph ${ICON[o.type]}"></i>${typeName}</div>${sub('Dimensions', dims)}${ctl.trim() ? sub('Controls', ctl) : ''}${sub('Swap', swap)}</div>`
      + hookPanel() + matPanel(o).replace('</div>', `</div><div class="field"><label for="i_color">Base color</label><input class="input" type="color" id="i_color" data-k="color" value="${o.color || defaultColor(o.type) || '#c9c5bc'}"></div>
      <div class="btnrow"><button class="btn btn-secondary" data-a="matcopy" title="Copy material settings"><i class="ph ph-copy"></i>Copy</button><button class="btn btn-secondary" data-a="matpaste" title="Paste material"><i class="ph ph-clipboard-text"></i>Paste</button><button class="btn btn-secondary" data-a="matreset" title="Reset to default"><i class="ph ph-arrow-counter-clockwise"></i>Reset</button></div>`) + detailPanel();
  } else if (S.kind === 'shell' || S.kind === 'fixture') {
    const n = nodes.get(S.id), b = new THREE.Box3().setFromObject(n.obj), sz = b.getSize(new THREE.Vector3());
    h = `<div class="sec"><div class="sec-h"><i class="ph ph-cube-transparent"></i>${S.kind === 'shell' ? 'Room shell' : 'Fixture'} · measured</div>
      <div class="card-title" style="font-size:15px">${esc(n.name)}</div>
      <dl class="readout"><dt>Extent</dt><dd>${fmt(sz.x / K)} × ${fmt(sz.z / K)} × ${fmt(sz.y / K)}</dd><dt>From floor</dt><dd>${fmt(b.min.y / K)} to ${fmt(b.max.y / K)}</dd></dl>
      <div class="btnrow"><button class="btn btn-secondary" data-a="hide"><i class="ph ${state.hidden[n.id] ? 'ph-eye' : 'ph-eye-slash'}"></i>${state.hidden[n.id] ? 'Show' : 'Hide'}</button>
      <button class="btn btn-secondary" data-a="frame"><i class="ph ph-frame-corners"></i>Frame</button></div>
      <p class="note">Shell and fixtures come from the measured model and don't move.</p></div>` + matPanel(null, state.shellMats[S.id] || {});
  } else if (S.kind === 'measure') {
    const m = state.measures.find(m => m.id === S.id); if (!m) { state.sel = null; return renderInspector(); }
    h = `<div class="sec"><div class="sec-h"><i class="ph ph-ruler"></i>Measurement</div>
      <div class="field"><label for="i_mname">Name</label><input class="input" id="i_mname" data-k="mname" value="${esc(m.name)}"></div>
      <dl class="readout"><dt>Length</dt><dd style="color:var(--color-accent-300)">${fmt(mLen(m))}</dd><dt>Across (x)</dt><dd>${fmt(Math.abs(m.b.x - m.a.x))}</dd><dt>Along (y)</dt><dd>${fmt(Math.abs(m.b.y - m.a.y))}</dd><dt>Vertical</dt><dd>${fmt(Math.abs(m.b.z - m.a.z))}</dd>
      <dt>Start</dt><dd>${fmt(m.a.x)}, ${fmt(m.a.y)}, ${fmt(m.a.z)}</dd><dt>End</dt><dd>${fmt(m.b.x)}, ${fmt(m.b.y)}, ${fmt(m.b.z)}</dd></dl>
      <div class="btnrow"><button class="btn btn-secondary" data-a="mdel"><i class="ph ph-trash"></i>Delete</button><button class="btn btn-secondary" data-a="mclear">Clear all</button></div></div>`;
  } else if (S.kind === 'sketch' && sk.img) {
    h = sketchPanel();
  } else if (S.kind === 'scan' && scan) {
    const x = scan.xf;
    h = `<div class="sec"><div class="sec-h"><i class="ph ph-scan"></i>Scan alignment</div>
      <div class="card-title" style="font-size:14px;overflow-wrap:anywhere">${esc(scan.name)}</div>
      <dl class="readout"><dt>${scan.mesh ? 'Vertices' : 'Points'}</dt><dd>${scan.count.toLocaleString()}</dd></dl>
      <div class="kv c3">${num('sx', 'X in', x.x, 0.5)}${num('sy', 'Y in', x.y, 0.5)}${num('sz', 'Z in', x.z, 0.25)}</div>
      <div class="kv c3">${num('srx', 'Tilt X°', x.rx, 0.5)}${num('sry', 'Turn°', x.ry, 0.5)}${num('srz', 'Tilt Z°', x.rz, 0.5)}</div>
      <div class="kv c3">${num('ss', 'Scale', x.s, 0.01)}${scan.mesh ? '' : num('spt', 'Point px', x.pt, 0.5, 'min="1" max="8"')}${num('sop', 'Opacity', x.op, 0.05, 'min="0.05" max="1"')}</div>
      <div class="btnrow">
        <button class="btn btn-secondary" data-a="sXm"><i class="ph ph-arrow-bend-up-left"></i>Z-up → Y-up</button>
        <button class="btn btn-secondary" data-a="sT"><i class="ph ph-arrow-clockwise"></i>Turn 90°</button>
        <button class="btn btn-secondary" data-a="sC"><i class="ph ph-crosshair"></i>Centre in room</button>
        <button class="btn btn-secondary" data-a="sAlign"><i class="ph ph-git-merge"></i>Align to room</button>
        <button class="btn btn-secondary" data-a="sIn"><i class="ph ph-ruler"></i>Units ÷ 39.37</button>
        <button class="btn btn-secondary" data-a="sDel"><i class="ph ph-trash"></i>Remove</button>
      </div>
      <p class="note">Measure two features you know (a wall length) and adjust Scale until they match. Turn rotates around the vertical.</p></div>${scanSegHTML()}`;
  }
  INS.innerHTML = S?.kind === 'object' ? h : h + detailPanel() + hookPanel();
}
// Material controls for the selected object, or for one Tab-picked piece of it
function swapFromDeck(i) { // the same thing, as another card: it keeps who and where it is and takes the new card's shape
  const o = sel(), C = LIB[i]; if (!o || !C) return; const base = { ...C }; delete base.icon; delete base.name; delete base.z0;
  const n = { ...base, id: o.id, name: o.name, x: o.x, y: o.y, z: o.z || 0, rot: o.rot || 0 }; for (const k of ['group', 'locked', 'price', 'source', 'materials', 'notes']) if (o[k] != null) n[k] = o[k];
  state.objects.splice(state.objects.indexOf(o), 1, n); syncAllObjects(); applyVisibility(); commit(); renderAll(); toast(`${n.name} is now a ${C.name.toLowerCase()}`);
}
// ---------- the Hookup tool: pick a thing, pick what it connects to, with points between if you want them, then Generate ----------
const hp = { a: null, pts: [], b: null, kinds: {} }; let hpLine = null;
function hpReset(quiet) { hp.a = null; hp.pts = []; hp.b = null; hp.kinds = {}; if (hpLine) hpLine.visible = false; if (!quiet && !state.sel) renderInspector(); }
function hookKinds(A, B) { // which of A's connections B can feed
  const out = []; if (!A || !B || A === B) return out;
  (PORTS[A.type] || []).forEach((pt, i) => { if (pt.src) return; let ok;
    if (pt.hose && !A.builtIn) ok = pt.hose === 'cordLen' ? ((B.type === 'service' && B.outlet) || (B.type === 'powerstrip' && !stripLoops(A.id, B.id))) : B.type === 'sink_cabinet';
    else ok = (B.type === 'service' && B.svc === pt.k) || (PORTS[B.type] || []).some(q => q.src && q.k === pt.k);
    if (ok) out.push({ k: pt.k, key: pt.k + i, cord: !!pt.hose && !A.builtIn && pt.hose === 'cordLen', opt: !!pt.opt }); });
  return out;
}
function hookClick(e) {
  setRay(e); const o = pickObject(), A = hp.a && state.objects.find(q => q.id === hp.a);
  if (!A) { if (!o) { toast('Click the thing you want to connect'); return; } if (!(PORTS[o.type] || []).some(p => !p.src)) { toast(`${o.name} has nothing to connect`); return; } hp.a = o.id; hp.pts = []; hp.b = null; hp.kinds = {}; }
  else if (o && o.id !== A.id && hookKinds(A, o).length) { hp.b = o.id; hp.kinds = Object.fromEntries(hookKinds(A, o).map(q => [q.key, true])); }
  else if (o && o.id !== A.id && (o.type === 'service' || o.type === 'powerstrip' || o.type === 'sink_cabinet')) { toast(`${o.name} gives nothing ${A.name} needs`); return; }
  else { const s = pickSurface(e); if (!s) return; const q = toP(s.p); hp.pts.push({ x: +q.x.toFixed(2), y: +q.y.toFixed(2), z: +Math.max(0.5, q.z).toFixed(2) }); }
  hpDraw(); if (!state.sel) renderInspector(); else { state.sel = null; renderAll(); }
}
function hpDraw() {
  const A = hp.a && state.objects.find(q => q.id === hp.a), B = hp.b && state.objects.find(q => q.id === hp.b); if (!A) { if (hpLine) hpLine.visible = false; return; }
  const mid = o => toW(o.x, o.y, (o.z || 0) + o.h / 2), pts = [mid(A), ...hp.pts.map(q => toW(q.x, q.y, q.z))]; if (B) pts.push(mid(B));
  if (!hpLine) { hpLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: 0xb9aeff, dashSize: 0.06, gapSize: 0.04, depthTest: false, transparent: true })); hpLine.renderOrder = 20; hpLine.raycast = () => {}; scene.add(hpLine); }
  hpLine.geometry.dispose(); hpLine.geometry = new THREE.BufferGeometry().setFromPoints(pts.length > 1 ? pts : [pts[0], pts[0]]); hpLine.computeLineDistances(); hpLine.visible = true;
}
function hookGenerate() {
  const A = state.objects.find(q => q.id === hp.a), B = state.objects.find(q => q.id === hp.b); if (!A || !B) return; const ks = hookKinds(A, B).filter(q => hp.kinds[q.key]); if (!ks.length) { toast('Tick at least one connection'); return; }
  for (const q of ks) { if (q.cord) A.plugTo = B.id; else (A.hookTo = A.hookTo || {})[q.key] = B.id;
    if (hp.pts.length) (A.pins = A.pins || {})[q.key] = hp.pts.map(v => ({ ...v })); else if (A.pins) { delete A.pins[q.key]; if (!Object.keys(A.pins).length) delete A.pins; }
    if (A.noHook) { A.noHook = A.noHook.filter(k => k !== q.k); if (!A.noHook.length) delete A.noHook; } else if (q.opt && !(A.hook || []).includes(q.k)) A.hook = [...(A.hook || []), q.k]; }
  const id = 'hk:' + A.id + ':' + ks[0].key; hpReset(true); hk.rev = -1; commit(); toast(`${A.name} → ${B.name}: ${ks.map(q => HK[q.k].name.toLowerCase()).join(', ')}`);
  setTimeout(() => { if (hk.runs.some(r => r.id === id)) state.sel = { kind: 'hookup', id }; renderAll(); }, 160);
}
function toolPanel() { // what the details pane shows for the tool in hand, when nothing is selected
  const t = state.tool;
  if (t === 'hookup') { const A = hp.a && state.objects.find(q => q.id === hp.a), B = hp.b && state.objects.find(q => q.id === hp.b), ks = A && B ? hookKinds(A, B) : [];
    return `<div class="sec"><div class="sec-h"><i class="ph ph-plugs-connected"></i>Hookup</div>
      <dl class="readout"><dt>From</dt><dd>${A ? esc(A.name) : '<span style="opacity:.6">click a thing</span>'}</dd><dt>Points between</dt><dd>${hp.pts.length || 'none'}</dd><dt>To</dt><dd>${B ? esc(B.name) : '<span style="opacity:.6">' + (A ? 'click what it connects to' : '') + '</span>'}</dd></dl>
      ${ks.map(q => `<label class="chk"><input type="checkbox" data-k="hp_kind_${q.key}"${hp.kinds[q.key] ? ' checked' : ''}>${HK[q.k].name}</label>`).join('')}
      <div class="btnrow"><button class="btn btn-primary" data-a="hpGo"${B ? '' : ' disabled'}><i class="ph ph-magic-wand"></i>Generate</button>${hp.pts.length ? '<button class="btn btn-secondary" data-a="hpBack"><i class="ph ph-arrow-u-up-left"></i>Remove last point</button>' : ''}<button class="btn btn-secondary" data-a="hpClear"${A ? '' : ' disabled'}>Start over</button></div>
      <p class="note">Click the thing to connect. Click anywhere on the way to drop points the run must pass through. Click what it connects to: a supply point, an outlet, a strip, a sink. Then Generate, or press Enter. Anything you do not connect by hand still finds its nearest point.</p></div>` + hookOptsHTML(); }
  if (t === 'wall') return `<div class="sec"><div class="sec-h"><i class="ph ph-highlighter"></i>Draw · walls</div><dl class="readout"><dt>Corners placed</dt><dd>${sk.pts.length}</dd></dl>
      <div class="btnrow"><button class="btn btn-primary" data-a="twFinish"><i class="ph ph-check"></i>Finish the run</button><button class="btn btn-secondary" data-a="twStop">Put the pen down</button></div>
      <p class="note">Click each corner in turn. Shift keeps it square. Double-click, Enter or Esc ends the run; clicking the first corner closes it.</p></div>`;
  if (t === 'measure') return `<div class="sec"><div class="sec-h"><i class="ph ph-ruler"></i>Measure</div><dl class="readout"><dt>Measurements</dt><dd>${state.measures.length}</dd><dt>Units</dt><dd>${{ ftin: 'feet and inches', in: 'inches', cm: 'centimetres' }[state.units] || ''}</dd></dl>
      <div class="btnrow"><button class="btn btn-secondary" data-a="tmClear"${state.measures.length ? '' : ' disabled'}><i class="ph ph-trash"></i>Remove all measurements</button></div>
      <p class="note">Click two points; corners snap. Shift locks an axis. Esc cancels. The grid and the units are behind the arrow beside Measure.</p></div>`;
  if (t === 'curtain') return `<div class="sec"><div class="sec-h"><i class="ph ph-coat-hanger"></i>Hang</div><p class="note keep">Click the point the top of the curtain hangs from.</p></div>`;
  return '';
}
function toolAct(a) {
  if (a === 'hpGo') hookGenerate(); else if (a === 'hpClear') hpReset(); else if (a === 'hpBack') { hp.pts.pop(); hpDraw(); renderInspector(); }
  else if (a === 'twFinish') { skFinish(); } else if (a === 'twStop') setTool('select');
  else if (a === 'tmClear') { state.measures = []; rebuildMeasures(); commit(); renderAll(); }
  else return false; return true;
}
function matPanel(o, nodeSpec) { // o = a selected object; or o = null with the spec of a shell / fixture row
  const pn = o ? curPart() : null, sp = (o ? (pn ? o.parts && o.parts[pn] : o.mat) : nodeSpec) || {}, tx = sp.tex ?? '', label = pn ? pn.replace(/_/g, ' ') : '';
  const opt = (v, t, cur) => `<option value="${v}"${v === cur ? ' selected' : ''}>${t}</option>`;
  const rng = (k, lab, v, title) => `<div class="field"><label for="i_${k}">${lab}</label><input type="range" id="i_${k}" data-k="${k}" min="0" max="1" step="0.05" value="${v}" title="${title}"></div>`;
  return `<div class="sec"><div class="sec-h"><i class="ph ph-paint-bucket"></i>Material${!o ? ' · this surface' : pn ? ' · one piece' : ''}</div>
    ${!o ? '' : pn ? `<p class="note keep">${(() => { const pns = curParts(); return pns && pns.length > 1 ? 'Pieces: <b>' + pns.map(n => esc(n.replace(/_/g, ' '))).join('</b>, <b>') + '</b>' : 'Piece: <b>' + esc(label) + '</b>'; })() } (Tab-click more to style them together).</p>` : '<p class="note">Hold Tab and click a piece to style just that piece, or click its name in the hierarchy.</p>'}
    <div class="kv c2"><div class="field"><label for="i_m_preset">Preset</label><select class="input" id="i_m_preset" data-k="m_preset">${opt('', 'As built', sp.preset || '')}${Object.entries(MAT_PRESETS).map(([k, P]) => opt(k, P.label, sp.preset || '')).join('')}</select></div>
      <div class="field"><label for="i_m_color">${!o ? 'Colour' : pn ? 'Piece colour' : 'Tint all pieces'}</label><input class="input" type="color" id="i_m_color" data-k="m_color" value="${sp.color || '#cccccc'}"></div></div>
    <div class="kv c2">${rng('m_gloss', 'Gloss', sp.gloss ?? 0.4, 'Matte to glossy')}${rng('m_dirt', 'Dirt', sp.dirt ?? 0, 'Clean to grimy')}</div>
    <div class="kv c2"><div class="field"><label for="i_m_tex">Texture</label><select class="input" id="i_m_tex" data-k="m_tex">${opt('', 'From preset', tx)}${opt('none', 'None', tx)}${Object.keys(TEX).map(k => opt(k, TEX_LABEL[k] || k, tx)).join('')}${tx.startsWith('img:') ? opt(tx, 'Your image', tx) : ''}</select></div>
      ${num('m_scale', 'Repeat every (in)', sp.scale ?? texInches(sp), 0.5, 'min="0.25"')}</div>
    <div class="kv c3">${num('m_ox', 'Shift X (0–1)', sp.ox ?? 0, 0.05)}${num('m_oy', 'Shift Y (0–1)', sp.oy ?? 0, 0.05)}${num('m_rot', 'Turn °', sp.rot ?? 0, 5)}</div>
    <div class="btnrow"><label class="btn btn-secondary" title="Use a picture as a tiling texture"><i class="ph ph-image"></i>Image…<input type="file" data-k="m_file" accept="image/*" hidden></label>
      <button class="btn btn-secondary" data-a="matclear"><i class="ph ph-eraser"></i>Reset material</button>
      ${pn ? '<button class="btn btn-secondary" data-a="partclear"><i class="ph ph-cube"></i>Whole object</button>' : ''}</div>
    <p class="note">${o ? 'Or drop a picture onto an object in the 3D view.' : 'Or drop a picture onto the 3D view with this selected.'} It tiles at the size above.${state.texOn ? '' : ' Textures are switched off in the top bar.'}</p></div>`;
}
const glassRow = o => `<div class="kv c2"><div class="field"><label for="i_glassColor">Glass colour</label><input class="input" type="color" id="i_glassColor" data-k="glassColor" value="${o.glassColor || (o.frosted ? '#eef3f4' : '#bcd6de')}"></div>
  <div class="field"><label for="i_glassDirt">Glass dirt</label><input type="range" id="i_glassDirt" data-k="glassDirt" min="0" max="1" step="0.05" value="${o.glassDirt || 0}" title="Clean to filthy"></div></div>`;
const groupNames = () => [...new Set(state.objects.map(o => o.group).filter(Boolean))];
// shelf tops for a shelf piece: the measured list, or the evenly spaced default when none is set
const deckList = o => Array.isArray(o.decks) && o.decks.length ? o.decks : (() => { const n = Math.max(2, Math.round(o.tiers || 5)); return Array.from({ length: n }, (_, i) => +(3.25 + i * (o.h - 4.5) / (n - 1)).toFixed(2)); })();
const ensureDecks = o => { o.decks = deckList(o).slice(); return o.decks; };
const defaultColor = t => ({ fridge: '#b4b8bd', shelf: '#17181b', water_heater: '#e4e3df', base_cabinet: '#e7e3da', box: '#8a8fa6', clearance: '#9184d9', sink_cabinet: '#f5f5f5', person: '#c9ccd3', island: '#c9a26b', hood_island: '#c9a26b', door: '#f8f6f1', window: '#f8f6f1', tankless: '#eceef0', tankless_c: '#eceef0', hood_frame: '#c9a26b', range_hood: '#b9bec6', dishwasher: '#b4b8bd', pendant: '#151517', curtain: '#86c9c8', chair: '#5c351d', footstool: '#5c351d' }[t]);
INS.addEventListener('input', e => {
  const k = e.target.dataset.k; if (!k) return;
  const S = state.sel, v = e.target.type === 'number' ? parseFloat(e.target.value) : e.target.value;
  if (k === 'hideKnobs') { state.hidden.knobs = e.target.checked; applyVisibility(); commit(); return; }
  if (k === 'swapDeck') return;
  if (k.startsWith('hp_kind_')) { hp.kinds[k.slice(8)] = e.target.checked; return; }
  if (k.startsWith('hk_')) { hookField(k, e.target); return; }
  if (e.target.type === 'number' && !isFinite(v)) return;
  if (!S) return;
  if (S.kind === 'object') {
    const o = sel(); if (k === 'name') { o.name = v; return; }
    if (k.startsWith('note_')) { if (o._notes) { const p = k.slice(5), us = p.indexOf('_'), ni = +p.slice(0, us), fk = p.slice(us + 1); if (o._notes[ni]) { o._notes[ni][fk] = v; } } return; }
    if (k.startsWith('info_')) { const f = k.slice(5); if (v === '') delete o[f]; else o[f] = v; return; }
    if (k === 'm_file') return;
    if (k.startsWith('m_')) {
      const sp = matSpec(o), f = k.slice(2);
      if (f === 'preset' || f === 'tex') { if (v === '') delete sp[f]; else sp[f] = v; } else if (f === 'color') sp.color = v; else { const n = parseFloat(v); if (isFinite(n)) sp[f] = n; }
      syncObj(o); return;
    }
    if (o.type === 'model' && (k === 'w' || k === 'd' || k === 'h')) { if (!(v > 0)) return; const r = v / o[k]; for (const a of ['w', 'd', 'h']) { o[a] = a === k ? v : +(o[a] * r).toFixed(2); const el = INS.querySelector(`[data-k="${a}"]`); if (el && a !== k) el.value = o[a]; } syncObj(o); return; } // a model keeps its proportions
    if (k === 'both') { if (v) { o.left = v; o.right = v; syncObj(o); } return; }
    if (k === 'glassDirt' || k === 'open') { const n = parseFloat(v); if (isFinite(n)) { o[k] = n; syncObj(o); } return; }
    if (o.type === 'curtain' && (k === 'h' || k === 'z' || k === 'rodz')) { // a curtain hangs from its rod: length and hem change from the bottom, the rod stays put
      const top = (o.z || 0) + o.h;
      if (k === 'h') { if (!(v > 0)) return; o.h = Math.min(v, top); o.z = +(top - o.h).toFixed(3); }
      else if (k === 'z') { if (v < 0 || v >= top) return; o.z = v; o.h = +(top - v).toFixed(3); }
      else { if (!(v > 0)) return; o.z = Math.max(0, +(v - o.h).toFixed(3)); if (o.z === 0) o.h = v; }
      syncObj(o); renderInspector(true); return;
    }
    if (k === 'groupMove') { state.groupMove = v === 'off' ? false : v === 'inner' ? 'inner' : true; return; }
    if (['frosted', 'panel', 'noDoors', 'tension', 'paintedGlass', 'worn'].includes(k)) { o[k] = e.target.checked; syncObj(o); return; }
    if (o.type === 'light' && ['lon', 'lk', 'lcolor', 'cone'].includes(k)) { o[k] = k === 'lon' ? e.target.checked : k === 'lcolor' ? v : +v; lightSync(o); lightListUI(); return; }
    if (k === 'decks') { const a = String(v).split(/[\s,]+/).map(Number).filter(n => isFinite(n) && n > 0).sort((p, q) => p - q); if (a.length) { o.decks = a; o.tiers = a.length; } else delete o.decks; syncObj(o); return; }
    if (k.startsWith('deck_')) { const d = ensureDecks(o), i = +k.slice(5); if (i < d.length) { d[i] = Math.max(0.5, Math.min(v, o.h)); syncObj(o); } return; }
    if (k === 'tiers' && o.type === 'shelf') { // add a shelf in the widest gap, or take out the one just under the top
      const n = Math.max(1, Math.min(12, Math.round(v))), d = ensureDecks(o);
      while (d.length > n) d.splice(d.length > 2 ? d.length - 2 : d.length - 1, 1);
      while (d.length < n) { let gi = 0, gap = d[0] || o.h; for (let i = 1; i < d.length; i++) if (d[i] - d[i - 1] > gap) { gap = d[i] - d[i - 1]; gi = i; } d.splice(gi, 0, +((gi ? d[gi - 1] : 0) + gap / 2).toFixed(2)); }
      o.tiers = d.length; syncObj(o); return;
    }
    if (k === 'group') {
      if (v === '') delete o.group;
      else if (v === '__new') { let i = 1; while (groupNames().includes('Group ' + i)) i++; o.group = 'Group ' + i; }
      else o.group = v;
      return;
    }
    if (k === 'gname') {
      const old = o.group, nv = String(v).trim();
      if (nv && nv !== old && !groupNames().includes(nv)) {
        state.objects.forEach(m => { if (inGroup(m, old)) m.group = nv + m.group.slice(old.length); });
        for (const t of [state.hidden, state.collapsed]) if (t['grp:' + old]) { t['grp:' + nv] = true; delete t['grp:' + old]; }
      }
      return;
    }
    if (['w', 'd', 'h', 'tiers', 'frameH', 'frameD', 'cols', 'rows', 'inS', 'inB', 'inT'].includes(k) && v <= 0) return;
    o[k] = k === 'rot' ? ((v % 360) + 360) % 360 : v; if (o.type === 'water_heater' && k === 'w') o.d = v;
    if (k !== 'color') syncObj(o);
  } else if ((S.kind === 'shell' || S.kind === 'fixture') && k.startsWith('m_') && k !== 'm_file') {
    const t = matTarget(true), f = k.slice(2);
    if (f === 'preset' || f === 'tex') { if (v === '') delete t.sp[f]; else t.sp[f] = v; } else if (f === 'color') t.sp.color = v; else { const n = parseFloat(v); if (isFinite(n)) t.sp[f] = n; }
    t.apply();
  } else if (S.kind === 'sketch') { sketchField(k, v);
  } else if (S.kind === 'scan') {
    const map = { sx: 'x', sy: 'y', sz: 'z', srx: 'rx', sry: 'ry', srz: 'rz', ss: 's', spt: 'pt', sop: 'op' }; scan.xf[map[k]] = v; applyScanXf();
  } else if (S.kind === 'measure' && k === 'mname') { state.measures.find(m => m.id === S.id).name = v; }
});
INS.addEventListener('change', e => {
  const k = e.target.dataset.k; if (!k) return;
  if (k === 'addNote') { const o = sel(); if (o) { migrateNotes(o); const tid = e.target.value; if (tid) { const nt = NOTE_TYPES.find(t => t.id === tid); const n = { type: tid }; for (const [fk] of nt.fields) n[fk] = ''; o._notes.push(n); commit(); renderInspector(); } e.target.value = ''; } return; }
  if (k.startsWith('note_') && e.target.type === 'checkbox') { const o = sel(); if (o && o._notes) { const p = k.slice(5), us = p.indexOf('_'), ni = +p.slice(0, us), fk = p.slice(us + 1); if (o._notes[ni]) { o._notes[ni][fk] = e.target.checked; commit(); } } return; }
  if (k === 'm_file') { const f = e.target.files && e.target.files[0]; if (f) setTexFromFile(f); return; }
  if (k === 'swapDeck') { const v = e.target.value, o = sel(); if (v.startsWith('m:')) { if (o) assignRep(o, v.slice(2)); } else if (v !== '') swapFromDeck(+v); return; }
  const o = sel(); if (o) { if (k === 'name' || k === 'color') syncObj(o); if (k.startsWith('deck_') && o.decks) { o.decks.sort((p, q) => p - q); syncObj(o); } commit();
    // redraw once the focus has moved on, then give it back to the field it moved to, so tabbing from one field to the next keeps what you type
    setTimeout(() => { const ae = document.activeElement, k2 = ae && INS.contains(ae) ? ae.dataset.k : null; renderAll(); if (k2) { const el = INS.querySelector(`[data-k="${k2}"]`); if (el) { el.focus(); if (el.select) el.select(); } } }, 0); }
  else if (state.sel?.kind === 'measure') { commit(); renderTree(); }
  else if (state.sel?.kind === 'scan') commit();
  else if ((state.sel?.kind === 'shell' || state.sel?.kind === 'fixture') && k.startsWith('m_')) { commit(); renderInspector(); }
});
INS.addEventListener('click', e => {
  const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
  if (toolAct(a)) return;
  const o = sel();
  if (a === 'rotL' || a === 'rotR') rotateSel(a === 'rotR' ? 90 : -90);
  else if (a === 'dup') duplicate();
  else if (a === 'rmNote') { if (o && o._notes) { const ni = +e.target.closest('[data-ni]').dataset.ni; o._notes.splice(ni, 1); commit(); renderInspector(); } }
  else if (a === 'del') del();
  else if (a === 'lock') { o.locked = !o.locked; commit(); renderAll(); }
  else if (a === 'wall') backToWall(o);
  else if (a === 'repPick' && o) modelBrowser && modelBrowser.open(o.id);
  else if (a === 'repClear' && o) clearRep(o);
  else if ((a === 'repTurn' || a === 'repUp') && o && modelTpl.has(o.rep)) { if (a === 'repTurn') o.repRot = ((o.repRot || 0) + 90) % 360; else o.repUp = ((o.repUp || 0) + 1) % 3; fitRep(o, modelTpl.get(o.rep)); syncObj(o); commit(); renderAll(); }
  else if (a === 'modelup' && o) { o.up = ((o.up || 0) + 1) % 3; const t = o.h; o.h = o.d; o.d = t; syncObj(o); commit(); renderAll(); }
  else if (a === 'matcopy' && o) { state._matClip = { color: o.color, mat: o.mat ? JSON.parse(JSON.stringify(o.mat)) : null, parts: o.parts ? JSON.parse(JSON.stringify(o.parts)) : null }; toast('Material copied'); }
  else if (a === 'matpaste' && o && state._matClip) { const c = state._matClip; if (c.color) o.color = c.color; if (c.mat) o.mat = JSON.parse(JSON.stringify(c.mat)); if (c.parts) o.parts = JSON.parse(JSON.stringify(c.parts)); syncObj(o); commit(); renderInspector(); toast('Material pasted'); }
  else if (a === 'matreset' && o) { delete o.color; delete o.mat; delete o.parts; syncObj(o); commit(); renderInspector(); toast('Material reset'); }
  else if (a === 'matclear' && !o) { const id = state.sel && state.sel.id; if (id && state.shellMats[id]) { delete state.shellMats[id]; applyNodeMat(id); commit(); renderInspector(); } }
  else if (a === 'matclear') { const pn = curPart(); if (pn) { if (o.parts) { delete o.parts[pn]; if (!Object.keys(o.parts).length) delete o.parts; } } else delete o.mat; syncObj(o); commit(); renderAll(); }
  else if (a === 'partclear') { state.partSel = null; renderAll(); }
  else if (a === 'split') { const parts = splitShelf(o); state.objects.splice(state.objects.indexOf(o), 1, ...parts); syncAllObjects(); state.sel = { kind: 'object', id: parts[0].id }; commit(); renderAll(); }
  else if (a === 'ontop') setOnTop(o);
  else if (a === 'floor') { o.z = 0; syncObj(o); commit(); renderAll(); }
  else if (a === 'ungroup') { // dissolve this piece's own group; anything nested inside moves up a level
    const gn = o.group, par = gParent(gn);
    state.objects.forEach(m => { if (!inGroup(m, gn)) return; const rest = m.group.slice(gn.length); const ng = par + (par ? rest : rest.slice(SEP.length)); if (ng) m.group = ng; else delete m.group; });
    commit(); renderAll();
  }
  else if (a === 'splithood') { const parts = splitHoodIsland(o); state.objects.splice(state.objects.indexOf(o), 1, ...parts); syncAllObjects(); state.groupMove = true; state.sel = { kind: 'object', id: parts[0].id }; commit(); renderAll(); }
  else if (a === 'deckeven') { const d = ensureDecks(o), n = d.length; o.decks = n === 1 ? [o.h] : d.map((_, i) => +(2 + i * (o.h - 2) / (n - 1)).toFixed(2)); syncObj(o); commit(); renderAll(); }
  else if (a === 'decktop') { const d = ensureDecks(o); d[d.length - 1] = o.h; syncObj(o); commit(); renderAll(); }
  else if (a === 'hide') { state.hidden[state.sel.id] = !state.hidden[state.sel.id]; applyVisibility(); commit(); renderAll(); }
  else if (a === 'frame') frameSelection();
  else if (a === 'mdel') del();
  else if (a === 'mclear') { state.measures = []; state.sel = null; rebuildMeasures(); commit(); renderAll(); }
  else if (a === 'sXm') { scan.xf.rx = ((scan.xf.rx - 90 + 180) % 360) - 180; applyScanXf(); centerScan(); commit(); renderInspector(); }
  else if (a === 'sT') { scan.xf.ry = (scan.xf.ry + 90) % 360; applyScanXf(); centerScan(); renderInspector(); }
  else if (a === 'sC') { centerScan(); renderInspector(); }
  else if (a === 'sAlign') { alignScan(); }
  else if (a === 'sIn') { scan.xf.s = +(scan.xf.s / 39.3701).toFixed(5); applyScanXf(); centerScan(); renderInspector(); }
  else if (a[0] === 'k' && sketchAct(a)) {}
  else if (a === 'hkCsv') hookCsv();
  else if (a === 'hkSuggest' && o) hookSuggest(o);
  else if (a === 'hkUnpin') { const r = hk.runs.find(q => q.id === state.sel?.id), ob = r && state.objects.find(q => q.id === r.objId); if (ob && ob.pins) { delete ob.pins[r.key]; if (!Object.keys(ob.pins).length) delete ob.pins; commit(); hk.rev = -1; } }
  else if (a === 'hkSeed') hookSeed(true);
  else if (a === 'hkNearest') { const r = hk.runs.find(q => q.id === state.sel?.id), ob = r && state.objects.find(q => q.id === r.objId); if (ob) { if (ob.hookTo) { delete ob.hookTo[r.key]; if (!Object.keys(ob.hookTo).length) delete ob.hookTo; } if (r.kind === 'power') delete ob.plugTo; hk.rev = -1; commit(); setTimeout(renderAll, 120); } }
  else if (a.startsWith('sSeg:')) { const id = +a.slice(5); scan.hl = scan.hl === id ? 0 : id; scanColor(scan.hl ? 'object' : scan.colorBy); renderInspector(); }
  else if (a === 'sDel') { scanRoot.remove(scan.obj); disposeTree(scan.obj); scan = null; state.sel = null; applyVisibility(); renderAll(); }
});

// ---------- actions ----------
function rotateSel(d) { const o = sel(); if (!o || o.locked) return; rotGroup(o, d); commit(); renderInspector(); }
function duplicate() {
  const o = sel(); if (!o) return;
  const c = { ...clone(o), id: uid('o'), name: o.name + ' copy', locked: false }; delete c.group;
  const f = footprint(o); c.x = o.x + (f.maxX - f.minX) + 2 <= ROOM.w ? o.x + (f.maxX - f.minX) : o.x - (f.maxX - f.minX);
  state.objects.push(c); syncObj(c); applyVisibility(); state.sel = { kind: 'object', id: c.id }; commit(); renderAll();
}
function del() {
  const S = state.sel; if (!S) return;
  if (S.kind === 'object') { const o = sel(); if (o.locked) { toast('Unlock it first'); return; } state.objects = state.objects.filter(x => x.id !== o.id); syncAllObjects(); }
  else if (S.kind === 'measure') { state.measures = state.measures.filter(m => m.id !== S.id); }
  else return;
  state.sel = null; rebuildMeasures(); applyVisibility(); commit(); renderAll();
}
function backToWall(o) {
  const fa = (o.rot + (FRONT_OFF[o.type] || 0)) * D2R, bx = Math.sin(fa), by = -Math.cos(fa); // back = -front
  const ms = members(o), f = unionFoot(ms), ob = obstacles(o.id), x0 = o.x, y0 = o.y, mi = moldInset(ms); let d = Infinity;
  if (Math.abs(bx) > 0.7) {
    if (bx > 0) { d = ROOM.w - mi - f.maxX; for (const b of ob) if (b.minX >= f.maxX - 0.01 && b.minY < f.maxY && b.maxY > f.minY) d = Math.min(d, b.minX - f.maxX); o.x += d; }
    else { d = f.minX - mi; for (const b of ob) if (b.maxX <= f.minX + 0.01 && b.minY < f.maxY && b.maxY > f.minY) d = Math.min(d, f.minX - b.maxX); o.x -= d; }
  } else if (Math.abs(by) > 0.7) {
    if (by > 0) { d = ROOM.d - mi - f.maxY; for (const b of ob) if (b.minY >= f.maxY - 0.01 && b.minX < f.maxX && b.maxX > f.minX) d = Math.min(d, b.minY - f.maxY); o.y += d; }
    else { d = f.minY - mi; for (const b of ob) if (b.maxY <= f.minY + 0.01 && b.minX < f.maxX && b.maxX > f.minX) d = Math.min(d, f.minY - b.maxY); o.y -= d; }
  } else { toast('Square the rotation to a wall first'); return; }
  for (const m of ms) { if (m !== o) { m.x += o.x - x0; m.y += o.y - y0; } syncObj(m); }
  commit(); renderInspector();
}
function nudge(dx, dy) {
  const o = sel(); if (!o || o.locked) return;
  const f = toP(persp.position.clone().sub(controls.target).add(toW(CX, CY, 0))); // camera direction in plan
  let fx = CX - f.x, fy = CY - f.y; // forward (toward target)
  if (state.view !== 'persp') { fx = 0; fy = 1; }
  let ax, ay; if (Math.abs(fx) > Math.abs(fy)) { ax = [0, -Math.sign(fx)]; ay = [Math.sign(fx), 0]; } else { ax = [Math.sign(fy), 0]; ay = [0, Math.sign(fy)]; }
  for (const m of members(o)) { m.x += dx * ax[0] + dy * ay[0]; m.y += dx * ax[1] + dy * ay[1]; syncObj(m); } renderInspector(true); clearTimeout(nudge.t); nudge.t = setTimeout(commit, 400);
}
function setTool(t) {
  state.tool = t; mA = null; mHover = null; sk.pts = []; sk.hover = null; skLine.visible = false; skAsk(false);
  document.querySelectorAll('#tools .tb[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === t)); { const hb = $('#bHook'); if (hb) hb.classList.toggle('tooling', t === 'hookup'); }
  if (t !== 'hookup') hpReset(true);
  stage.style.cursor = t === 'measure' || t === 'curtain' || t === 'hookup' ? 'crosshair' : '';
  $('#sTool').textContent = t === 'measure' ? 'Measure · click two points; corners snap. Shift locks an axis. Esc cancels' : t === 'curtain' ? 'Curtain · click the point the top of the curtain hangs from. Esc cancels' : 'Select · drag objects to move, Shift-drag to raise or lower, drag the ring to rotate';
  if (t === 'hookup') $('#sTool').textContent = 'Hookup · click the thing to connect, click points on the way if you want them, click what it connects to, then Generate. Esc starts over';
  skToolText(t); if (!state.sel) renderInspector();
}
function setViewMode(v) { state.viewMode = v; document.querySelectorAll('#viewMode input').forEach(i => i.checked = i.value === v); applyVisibility(); renderTree(); }
function siteHTML() {
  return `<div class="sec"><div class="sec-h"><i class="ph ph-ruler"></i>Specs</div>
      <dl class="readout"><dt>Floor</dt><dd>${fmt(ROOM.w)} × ${fmt(ROOM.d)}</dd><dt>Ceiling</dt><dd>${fmt(126)} · ${fmt(121)} at walls</dd><dt>Area</dt><dd>${(ROOM.w * ROOM.d / 144).toFixed(1)} sq ft</dd><dt>Objects</dt><dd>${state.objects.length}</dd></dl></div>
    <div class="sec"><div class="sec-h" data-tt="Rules for the whole site, over every thing in it"><i class="ph ph-clipboard-text"></i>Orders</div>
      <label class="chk"><input type="checkbox" data-site="knobs"${state.hidden.knobs ? ' checked' : ''}>Hide all doorknobs</label></div>`;
}
function renderSite() { const el = document.getElementById('site'); if (el && !el.contains(document.activeElement)) el.innerHTML = siteHTML(); }
function renderAll() { renderTree(); renderInspector(); renderSite(); }

// ---------- top bar + panels wiring ----------
$('#tools').insertAdjacentHTML('beforeend', '<button class="tb" data-tool="curtain" title="Hang a curtain from a point you click (C)"><i class="ph ph-columns"></i><span class="tl">Curtain</span></button>');
$('#tools').addEventListener('click', e => { const b = e.target.closest('[data-tool]'); if (b) setTool(b.dataset.tool); });
$('#views').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });
const toggle = (id, k, after) => $(id).addEventListener('click', () => { state[k] = !state[k]; $(id).classList.toggle('on', state[k]); after && after(); });
toggle('#tGrid', 'grid'); toggle('#tCut', 'autoCut'); toggle('#tSnap', 'magnet');
$('#tSnap').insertAdjacentHTML('afterend', '<button class="tb on" id="tTex" title="Textures on or off, everywhere"><i class="ph ph-checkerboard"></i><span class="tl">Textures</span></button>');
// Ray tracing: a path tracer that follows light as it bounces round the room, so lamps, windows, reflections and soft shadows are worked out
// rather than faked. It draws over the normal view and sharpens while you leave it alone; the normal view comes back while you move or edit.
const rt = { on: false, pt: null, built: -1, vis: '', down: false, hold: 0, camSig: '', camObj: null, sky: null, tag: null };
function rayBuild(vis) {
  const L = state.lights, st = L.studio.on ? L.studio.k : 0, lp = L.lamp.on ? L.lamp.k : 0, sn = L.sun.on ? L.sun.k : 0;
  const hid = []; for (const c of scene.children) if (c !== root && !c.isLight && c.visible) { c.visible = false; hid.push(c); } // helpers, grid and gizmos stay out of the picture
  studyCtx.visible = study.on && study.outside === 'built';
  if (scanRoot.visible) { scanRoot.visible = false; hid.push(scanRoot); }
  const env = scene.environment, envI = scene.environmentIntensity, glow = [];
  objRoot.traverse(m => { if (m.userData.diffuser && m.material) { glow.push([m.material, m.material.emissiveIntensity]); m.material.emissiveIntensity = lp > 0 ? 38 * lp : 0; } }); // the lamp's fabric face is the real light source here
  scene.environment = rt.sky; scene.environmentIntensity = study.on ? 0.6 * skyLevel() : Math.max(2.4 * st, 1.6 * sn, 0.06); // open sky outside the windows and any wall that is cut away
  const shown = []; if (study.on) for (const n of nodes.values()) if (n.kind === 'shell' && !n.obj.visible) { n.obj.visible = true; shown.push(n.obj); } // a light study always has its walls and ceiling
  const sunI = sun.intensity; if (study.on) sun.intensity = sunI * 3; // direct sun is several times stronger than the sky; the normal view cannot show that range, the tracer can
  try { rt.pt.setScene(scene, cam()); } finally { studyCtx.visible = false; sun.intensity = sunI; shown.forEach(c => { c.visible = false; }); hid.forEach(c => { c.visible = true; }); glow.forEach(([m, v]) => { m.emissiveIntensity = v; }); scene.environment = env; scene.environmentIntensity = envI; }
  rt.built = sceneRev; rt.vis = vis; rt.camObj = cam(); rt.camSig = '';
}
// ---- live ray tracing on WebGPU (Rayzee): a real-time path tracer with motion-aware denoising, drawn on its own canvas over the 3D view ----
const rz = { owned: [], app: null, box: null, canvas: null, sig: '', dirtyAt: 0, loading: false, shown: false, camSig: '', sky: false, failed: false };
function rzExport(merge) { // a merged copy of what is visible in the room: one mesh per finish, positions baked in, no helpers; nothing here is shared with the normal view except textures
  const L = state.lights, lp = L.lamp.on ? L.lamp.k : 0, sn = L.sun.on ? L.sun.k : 0, out = new THREE.Group(); out.name = 'kitchen';
  const seen = o => { for (let q = o; q; q = q.parent) if (!q.visible || q === scanRoot) return false; return true; };
  const byMat = new Map(); root.updateMatrixWorld(true);
  root.traverse(m => { if (!m.isMesh || !m.geometry || !m.geometry.attributes.position || !seen(m) || Array.isArray(m.material) || !m.material) return;
    const src = m.geometry, g = new THREE.BufferGeometry(), n = src.attributes.position.count; if (!src.attributes.normal) src.computeVertexNormals();
    g.setAttribute('position', src.attributes.position.clone()); g.setAttribute('normal', src.attributes.normal.clone()); g.setAttribute('uv', src.attributes.uv ? src.attributes.uv.clone() : new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    if (src.index) g.setIndex(src.index.clone()); g.applyMatrix4(m.matrixWorld);
    const key = m.material.uuid + (m.userData.diffuser ? ':glow' : ''); if (!byMat.has(key)) byMat.set(key, { mat: m.material, glow: !!m.userData.diffuser, name: m.material.name || m.name, geos: [] }); byMat.get(key).geos.push(g); });
  rz.owned.forEach(x => x.dispose()); rz.owned = [];
  for (const e of byMat.values()) { const geo = merge(e.geos.map(g => g.index ? g.toNonIndexed() : g)); e.geos.forEach(g => g.dispose()); if (!geo) continue;
    const mat = e.mat.clone(); mat.clippingPlanes = null; if (e.glow) mat.emissiveIntensity = lp > 0 ? 38 * lp : 0; // the lamp's fabric face is the light
    rz.owned.push(geo, mat); const c = new THREE.Mesh(geo, mat); c.name = e.name; out.add(c); }
  if (sn > 0) { const d = new THREE.DirectionalLight(sun.color, sun.intensity); sun.getWorldPosition(d.position); sun.target.getWorldPosition(d.target.position); out.add(d, d.target); }
  return out;
}
async function rzStart() {
  if (!navigator.gpu || !(await navigator.gpu.requestAdapter())) throw new Error('this browser has no WebGPU');
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;opacity:0;transition:opacity .15s';
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; box.appendChild(cv); stage.insertAdjacentElement('afterend', box);
  const size = () => { const r = stage.getBoundingClientRect(), k = Math.min(window.devicePixelRatio || 1, 1.25); return [Math.max(64, Math.round(r.width * k)), Math.max(64, Math.round(r.height * k))]; };
  const [w, h] = size(); cv.width = w; cv.height = h;
  const lib = await import(new URL('../vendor/rayzee/rayzee.es.js', import.meta.url).href);
  const app = new lib.PathTracerApp(cv, { container: box }); await app.init();
  try { app.cameraManager.controls.enabled = false; } catch (e) {}
  try { app.settings.set('enableOIDN', false); } catch (e) {} // the neural clean-up pass downloads its weights from elsewhere; the built-in filter needs nothing
  rz.app = app; rz.box = box; rz.canvas = cv; app.animate();
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (!rz.app) return; const [a, b] = size(); try { rz.app.setCanvasSize(a, b); } catch (e) {} rz.camSig = ''; }).observe(stage);
}
async function rzLoad() {
  const L = state.lights, st = L.studio.on ? L.studio.k : 0, lp = L.lamp.on ? L.lamp.k : 0, sn = L.sun.on ? L.sun.k : 0;
  const { mergeGeometries } = await jsm('utils/BufferGeometryUtils.js');
  await rz.app.loadObject3D(rzExport(mergeGeometries), 'kitchen');
  if (!rz.sky) { try { await rz.app.environmentManager.setMode('procedural'); rz.sky = true; } catch (e) { console.warn('Sky unavailable:', e && e.message); } }
  try { rz.app.settings.set('environmentIntensity', Math.max(st, 0.8 * sn, lp > 0 ? 0.02 : 0.1)); rz.app.settings.set('exposure', R.toneMappingExposure); } catch (e) {}
  rz.camSig = '';
}
function rzFrame() {
  const now = performance.now(), show = v => { if (rz.shown !== v) { rz.shown = v; rz.box.style.opacity = v ? 1 : 0; } };
  if (state.view !== 'persp') { show(false); rt.tag.textContent = 'Live ray tracing · 3D view only'; return; }
  let h = 0; for (const g of objGroups.values()) h += g.position.x * 1.37 + g.position.y * 2.11 + g.position.z * 3.07 + g.rotation.y * 5.3 + (g.visible ? 0.5 : 0);
  const sig = sceneRev + '|' + [...nodes.values()].map(n => n.obj.visible ? 1 : 0).join('') + '|' + h.toFixed(4);
  if (sig !== rz.sig) { rz.sig = sig; rz.dirtyAt = now; } // something in the room changed: show the normal view until it settles, then re-read the room
  if (rz.dirtyAt) { show(false); rt.tag.textContent = 'Live ray tracing · reading the room…';
    if (!rz.loading && now - rz.dirtyAt > 350) { rz.loading = true; const at = rz.dirtyAt; rzLoad().then(() => { if (rz.dirtyAt === at) rz.dirtyAt = 0; }, e => { console.warn('Live ray tracing stopped:', e); rz.failed = true; toast('Live ray tracing stopped: ' + (e && e.message || e)); }).finally(() => { rz.loading = false; }); }
    return; }
  const c = persp, a = rz.app; c.updateMatrixWorld();
  const fd = dofFocus(c), cs = c.matrixWorld.elements.map(v => v.toFixed(5)).join() + '|' + c.fov.toFixed(3) + '|' + c.aspect.toFixed(4) + '|' + (fd ? fd.toFixed(3) + cam_.fstop() : 'nodof');
  if (cs !== rz.camSig) { rz.camSig = cs;
    try { const S = a.settings, fl = c.getFocalLength(); S.set('enableDOF', fd > 0); if (fd > 0) { S.set('focusDistance', fd); S.set('focalLength', fl); S.set('aperture', fl * 0.001 / (2 * cam_.fstop())); S.set('apertureScale', 1); } } catch (e) {} a.camera.position.copy(c.position); a.camera.quaternion.copy(c.quaternion); a.camera.fov = c.fov; a.camera.aspect = c.aspect; a.camera.updateProjectionMatrix(); a.camera.updateMatrixWorld();
    try { a.cameraManager.controls.target.copy(controls.target); } catch (e) {}
    a.needsReset = true; try { a.stages.pathTracer && a.stages.pathTracer.enterInteractionMode(); } catch (e) {} a.wake(); }
  show(true); rt.tag.textContent = 'Live ray tracing';
}
// ---------- render styles: the same room drawn as a blueprint, a white architectural model, or a flat technical drawing ----------
const STYLES = { real: 'Photoreal', blueprint: 'Blueprint', arch: 'Architectural', tech: 'Technical', sketchpad: 'Sketchpad', journal: 'Journal' };
const STYLE_ICONS = { real: 'ph-paint-brush-broad', blueprint: 'ph-blueprint', arch: 'ph-buildings', tech: 'ph-ruler', sketchpad: 'ph-notepad', journal: 'ph-book-open-text' };
const STYLE_ORDER = ['real', 'blueprint', 'arch', 'tech', 'sketchpad', 'journal'];
const PEN = ['sketchpad', 'journal'];
const sty = { name: 'real', rev: -1, edges: new WeakMap(), mats: new Map(), lineMat: {}, rim: null, bg: null, fillColor: fill ? fill.color.clone() : null };
try { const v = localStorage.getItem('reno-layout-editor:style'); if (STYLES[v]) sty.name = v; } catch (e) {}
function styleStandIn(src) { // the stand-in finish for one real finish, shared by everything that uses it
  const n = sty.name, glass = src.transparent && src.opacity < 0.9, key = n + '|' + (n === 'tech' || PEN.includes(n) ? src.color.getHexString() : '') + '|' + (glass ? src.opacity.toFixed(2) : 'o') + '|' + src.side;
  if (sty.mats.has(key)) return sty.mats.get(key);
  const base = { side: src.side, clippingPlanes: CLIP, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, transparent: glass, opacity: glass ? Math.min(0.35, src.opacity) : 1, depthWrite: !glass };
  const m = PEN.includes(n) ? penMat(src, glass) : n === 'arch' ? new THREE.MeshStandardMaterial({ ...base, color: 0xffffff, roughness: 0.92, metalness: 0 })
    : n === 'blueprint' ? new THREE.MeshBasicMaterial({ ...base, color: glass ? 0x6f9fd6 : 0x1b4f95, opacity: glass ? 0.18 : 1 })
    : new THREE.MeshBasicMaterial({ ...base, color: src.color.clone().lerp(new THREE.Color(0xffffff), 0.25) }); // technical: its own colour, unlit
  m.name = 'style_' + n; sty.mats.set(key, m); return m;
}
function styleSweep() { // idempotent: anything rebuilt or re-finished since the last sweep gets the stand-in again
  const n = sty.name, lines = n === 'blueprint' || n === 'tech' || PEN.includes(n);
  if (lines && !sty.lineMat[n]) sty.lineMat[n] = PEN.includes(n) ? penLine() : new THREE.LineBasicMaterial({ color: n === 'tech' ? 0x111111 : 0xffffff, clippingPlanes: CLIP, transparent: n === 'blueprint', opacity: n === 'blueprint' ? 0.92 : 1 });
  const tops = [shellRoot, fixRoot, objRoot]; try { tops.push(trunkG); } catch (e) {} // the chest is drawn in the same style as the room, once it exists
  for (const top of tops) top.traverse(m => {
    if (!m.isMesh || m.userData.styleLine || m.userData.shLayer || !m.material || Array.isArray(m.material) || (!m.material.color && !m.userData.styleMat)) return;
    if (n === 'real') { if (m.userData.styleMat) { if (m.material === m.userData.styleMat) m.material = m.userData.styleOrig; delete m.userData.styleMat; delete m.userData.styleOrig; } }
    else if (m.material !== m.userData.styleMat || m.userData.styleName !== n) { if (m.material !== m.userData.styleMat) m.userData.styleOrig = m.material; m.userData.styleMat = styleStandIn(m.userData.styleOrig); m.userData.styleName = n; m.material = m.userData.styleMat; m.castShadow = m.castShadow && n === 'arch'; }
    let ln = m.children.find(c => c.userData.styleLine);
    if (lines) { if (!ln) { let eg = sty.edges.get(m.geometry); if (!eg) { eg = new THREE.EdgesGeometry(m.geometry, 38); sty.edges.set(m.geometry, eg); } if (isRound(m.geometry, eg)) m.layers.enable(2); ln = new THREE.LineSegments(eg, sty.lineMat[n]); ln.userData.styleLine = true; ln.raycast = () => {}; m.add(ln); } ln.material = sty.lineMat[n]; ln.visible = true; }
    else if (ln) ln.visible = false;
  });
  sty.rev = sceneRev;
}
// Shaders stack as layers on a preset, bottom to top. A base (Standard, Blueprint, Architectural, Technical, Sketchpad, Journal) is the finish underneath:
// the last one listed wins, and with none the surfaces only hide what is behind them. Toon and X-ray change the finish; Wireframe, Point cloud and
// Holograph draw over it; a Picture lies over the whole view with a blend; a Background fills behind the room. Each layer keeps its own options.
const SHADERS = { standard: ['Standard PBR', 'base'], blueprint: ['Blueprint', 'base'], arch: ['Architectural', 'base'], tech: ['Technical', 'base'], sketchpad: ['Sketchpad', 'base'], journal: ['Journal', 'base'],
  toon: ['Toon', 'mat'], xray: ['X-ray', 'mat'], wireframe: ['Wireframe', 'over'], pointcloud: ['Point cloud', 'over'], holograph: ['Holograph', 'over'],
  image: ['Picture', 'screen'], background: ['Background', 'bg'] };
const SH_ICON = { base: 'ph-square', mat: 'ph-drop-half', over: 'ph-stack', screen: 'ph-image', bg: 'ph-gradient' };
const BLEND3 = [['normal', 'Normal'], ['add', 'Add'], ['subtract', 'Subtract'], ['multiply', 'Multiply']];
const BLENDCSS = ['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge', 'color-burn', 'hard-light', 'soft-light', 'difference', 'exclusion', 'hue', 'saturation', 'color', 'luminosity'].map(b => [b, b[0].toUpperCase() + b.slice(1).replace('-', ' ')]);
// each layer's options: [key, label, kind, default, then min, max, step for a range, or the choices for a select]
const LOPT = {
  toon: [['steps', 'Steps', 'range', 3, 2, 8, 1]],
  xray: [['color', 'Colour', 'color', '#8fd3ff'], ['opacity', 'Strength', 'range', 0.09, 0.01, 0.6, 0.01], ['blend', 'Blend', 'sel', 'add', BLEND3]],
  wireframe: [['color', 'Colour', 'color', '#7fe3ff'], ['opacity', 'Opacity', 'range', 0.55, 0.05, 1, 0.05], ['blend', 'Blend', 'sel', 'normal', BLEND3], ['hard', 'Hard edges only', 'check', false]],
  pointcloud: [['tint', 'One colour', 'check', false], ['color', 'Colour', 'color', '#ffffff'], ['size', 'Point size', 'range', 2, 1, 8, 0.5], ['density', 'Density', 'range', 1, 0.1, 3, 0.1], ['opacity', 'Opacity', 'range', 1, 0.05, 1, 0.05], ['blend', 'Blend', 'sel', 'normal', BLEND3]],
  holograph: [['color', 'Colour', 'color', '#45d8ff'], ['power', 'Edge glow', 'range', 2, 0.5, 6, 0.1], ['lines', 'Scan lines', 'range', 160, 0, 600, 10], ['speed', 'Speed', 'range', 3, 0, 12, 0.5], ['opacity', 'Strength', 'range', 1, 0.1, 2, 0.05], ['blend', 'Blend', 'sel', 'add', BLEND3]],
  sketchpad: [['ink', 'Pen', 'color', '#1d3c9c'], ['paper', 'Paper', 'color', '#fbf1a9'], ['rule', 'Rules', 'color', '#86ade0'], ['margin', 'Margin', 'color', '#e0605e'], ['hatch', 'Hatching', 'range', 1, 0, 2, 0.05], ['wobble', 'Wobble', 'range', 1, 0, 3, 0.1]],
  journal: [['ink', 'Ink', 'color', '#2a1f17'], ['paper', 'Paper', 'color', '#f1e6cc'], ['hatch', 'Hatching', 'range', 1.15, 0, 2, 0.05], ['wobble', 'Wobble', 'range', 0.6, 0, 3, 0.1], ['grain', 'Grain', 'range', 0.6, 0, 1, 0.05]],
  image: [['src', 'Picture', 'file'], ['fit', 'Fit', 'sel', 'cover', [['cover', 'Fill'], ['contain', 'Fit'], ['repeat', 'Tile'], ['stretch', 'Stretch']]], ['opacity', 'Opacity', 'range', 0.5, 0, 1, 0.01], ['blend', 'Blend', 'sel', 'multiply', BLENDCSS]],
  background: [['mode', 'Kind', 'sel', 'linear', [['solid', 'Solid'], ['linear', 'Linear gradient'], ['radial', 'Radial gradient']]], ['c1', 'Colour', 'color', '#2a2f45'], ['c2', 'Second colour', 'color', '#0e1018'], ['angle', 'Angle °', 'range', 180, 0, 360, 5]],
};
const REBUILD = new Set(['hard', 'density', 'tint']); // these change the shapes drawn, so the layer is drawn again
const lv = (l, k) => { if (l[k] !== undefined) return l[k]; const o = (LOPT[l.t] || []).find(q => q[0] === k); return o ? o[3] : undefined; };
const layerOf = l => typeof l === 'string' ? { t: l, id: uid('ly'), on: true } : (l.id ? l : Object.assign(l, { id: uid('ly') }));
const shd = { layers: [], rev: -1, geo: { wireframe: new WeakMap(), hard: new WeakMap(), pointcloud: new WeakMap() }, run: new Map(), none: null, bgSaved: undefined, bgTex: null };
const shOn = () => shd.layers.filter(l => l.on !== false && SHADERS[l.t]);
const shdBusy = () => { const L = shOn(); return L.some(l => ['mat', 'over'].includes(SHADERS[l.t][1])) || !L.some(l => SHADERS[l.t][1] === 'base'); };
const shdTops = () => { const t = [shellRoot, fixRoot, objRoot]; try { t.push(trunkG); } catch (e) {} return t; };
const shRun = l => { let r = shd.run.get(l.id); if (!r) { r = { pts: new Map() }; shd.run.set(l.id, r); } return r; };
const blendOf = b => ({ add: THREE.AdditiveBlending, subtract: THREE.SubtractiveBlending, multiply: THREE.MultiplyBlending }[b] ?? THREE.NormalBlending);
function setBlend(m, b) { const bl = blendOf(b); if (m.blending !== bl || !m.transparent) { m.blending = bl; m.premultipliedAlpha = b === 'multiply'; m.transparent = true; m.needsUpdate = true; } }
const sv3 = hex => { const o = {}; new THREE.Color(hex).getRGB(o, THREE.SRGBColorSpace); return new THREE.Vector3(o.r, o.g, o.b); }; // a colour as the screen shows it, for shaders that write straight to it

// --- pen on paper: Sketchpad is a blue pen on a yellow legal pad, Journal is ink cross-hatching on cream paper.
// Surfaces are shaded by hatching in screen space: the darker the surface, the more sets of lines cross it. The paper (with its rules) is the same
// function behind the room and on every surface, so the drawing sits on the page. The edges are inked with a little wobble.
const pen = { u: { ink: { value: sv3('#1d3c9c') }, paper: { value: sv3('#fbf1a9') }, rule: { value: sv3('#86ade0') }, margin: { value: sv3('#e0605e') }, hatch: { value: 1 }, wobble: { value: 1 }, grain: { value: 0.5 }, mode: { value: 0 }, px: { value: 1 } }, quad: null };
const PEN_GLSL = `uniform vec3 ink; uniform vec3 paper; uniform vec3 rule; uniform vec3 margin; uniform float hatch; uniform float wobble; uniform float grain; uniform float mode; uniform float px;
  float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
  vec3 paperAt(vec2 f) { vec3 c = paper;
    if (mode < 0.5) { float y = mod(f.y, 27.0); c = mix(c, rule, (1.0 - smoothstep(0.4, 1.3, abs(y - 13.5))) * 0.75);
      float mx = min(abs(f.x - 74.0), abs(f.x - 78.0)); c = mix(c, margin, (1.0 - smoothstep(0.4, 1.2, mx)) * 0.8); }
    else c *= 1.0 - grain * (0.07 * vn(f * 0.8) + 0.06 * vn(f * 0.04));
    return c; }
  float strokes(vec2 f, vec2 d, float sp, float w) { float t = dot(f, d) + wobble * 3.0 * (vn(f * 0.025 + d * 7.0) - 0.5); float e = abs(fract(t / sp) - 0.5) * sp;
    float broken = smoothstep(0.15, 0.35, vn(f * vec2(0.08, 0.02) + d * 3.0)); return (1.0 - smoothstep(w - 0.6, w + 0.6, e)) * mix(0.55, 1.0, broken); }
`;
function penInit() {
  if (pen.quad) return;
  pen.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: pen.u, depthWrite: false, depthTest: false,
    vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.9999, 1.0); }', fragmentShader: PEN_GLSL + 'void main() { gl_FragColor = vec4(paperAt(gl_FragCoord.xy / px), 1.0); }' }));
  pen.quad.frustumCulled = false; pen.quad.renderOrder = -1e9; pen.quad.raycast = () => {}; pen.quad.name = 'paper';
}
function penMat(src, glass) {
  penInit();
  return new THREE.ShaderMaterial({ uniforms: { ...pen.u, base: { value: sv3('#' + src.color.getHexString()) }, alpha: { value: glass ? 0.25 : 1 } }, side: src.side, clipping: true, clippingPlanes: CLIP,
    transparent: glass, depthWrite: !glass, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
    vertexShader: `varying vec3 vN;
      #include <clipping_planes_pars_vertex>
      void main() { vN = normalize(mat3(modelMatrix) * normal); vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
      #include <clipping_planes_vertex>
      }`,
    fragmentShader: PEN_GLSL + `uniform vec3 base; uniform float alpha; varying vec3 vN;
      #include <clipping_planes_pars_fragment>
      void main() {
      #include <clipping_planes_fragment>
        vec2 f = gl_FragCoord.xy / px; vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        float lit = 0.4 + 0.5 * max(dot(n, normalize(vec3(0.42, 0.82, 0.38))), 0.0) + 0.2 * max(dot(n, normalize(vec3(-0.6, 0.3, -0.5))), 0.0);
        float tone = clamp(lit * (0.55 + 0.6 * dot(base, vec3(0.3, 0.59, 0.11))), 0.0, 1.0), t = (1.0 - tone) * hatch, j = mode > 0.5 ? 1.0 : 0.0, sp = mix(8.0, 5.5, j);
        float k = strokes(f, normalize(vec2(1.0, 1.15)), sp, 0.55) * smoothstep(0.3, 0.36, t);
        k = max(k, strokes(f, normalize(vec2(1.0, -0.9)), sp, 0.55) * smoothstep(0.5, 0.56, t));
        k = max(k, strokes(f, normalize(vec2(0.15, 1.0)), sp * 0.8, 0.5) * smoothstep(0.66, 0.72, t));
        k = max(k, j * strokes(f, normalize(vec2(1.0, 0.1)), sp * 0.7, 0.5) * smoothstep(0.78, 0.84, t));
        gl_FragColor = vec4(mix(paperAt(f), ink, clamp(k, 0.0, 1.0) * 0.92), alpha); }` });
}
function penLine() { // edges in ink: each corner shifted a hair, the same way wherever it is shared, so lines still meet
  return new THREE.ShaderMaterial({ uniforms: { ink: pen.u.ink, wobble: pen.u.wobble }, clipping: true, clippingPlanes: CLIP, transparent: true,
    vertexShader: `uniform float wobble;
      #include <clipping_planes_pars_vertex>
      float h31(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      void main() { vec3 p = position + (vec3(h31(position), h31(position + 3.1), h31(position + 7.7)) - 0.5) * 0.006 * wobble; vec4 mvPosition = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
      #include <clipping_planes_vertex>
      }`,
    fragmentShader: `uniform vec3 ink;
      #include <clipping_planes_pars_fragment>
      void main() {
      #include <clipping_planes_fragment>
      gl_FragColor = vec4(ink, 0.9); }` });
}
function penTune(l) { const u = pen.u; u.ink.value.copy(sv3(lv(l, 'ink'))); u.paper.value.copy(sv3(lv(l, 'paper'))); if (l.t === 'sketchpad') { u.rule.value.copy(sv3(lv(l, 'rule'))); u.margin.value.copy(sv3(lv(l, 'margin'))); }
  u.hatch.value = +lv(l, 'hatch'); u.wobble.value = +lv(l, 'wobble'); u.grain.value = +(lv(l, 'grain') ?? 0); u.mode.value = l.t === 'journal' ? 1 : 0; }

// --- finishes and overlays, one set per layer so two layers of one kind can differ
function toonRamp(l, r) { const n = Math.round(+lv(l, 'steps')), d = new Uint8Array(n).map((_, i) => Math.round(40 + 215 * i / (n - 1)));
  if (r.ramp) r.ramp.dispose(); r.ramp = new THREE.DataTexture(d, n, 1, THREE.RedFormat); r.ramp.minFilter = r.ramp.magFilter = THREE.NearestFilter; r.ramp.needsUpdate = true;
  for (const m of r.toon.values()) { m.gradientMap = r.ramp; m.needsUpdate = true; } }
function shdMat(src, l) {
  if (l === 'none') return shd.none || (shd.none = new THREE.MeshBasicMaterial({ colorWrite: false, clippingPlanes: CLIP, name: 'shader_none' })); // no base: it only hides what is behind it
  const r = shRun(l);
  if (l.t === 'xray') { if (!r.xray) { r.xray = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, depthWrite: false, clippingPlanes: CLIP, name: 'shader_xray' }); layerTune(l); } return r.xray; }
  if (!r.toon) { r.toon = new Map(); toonRamp(l, r); }
  let m = r.toon.get(src); if (m) return m;
  m = new THREE.MeshToonMaterial({ side: src.side, clippingPlanes: CLIP, color: src.color ? src.color.clone() : 0xffffff, map: src.map || null, gradientMap: r.ramp, transparent: src.transparent, opacity: src.opacity, name: 'shader_toon' });
  r.toon.set(src, m); return m;
}
function shdOverlay(m, l) { // one layer drawn over one mesh, as a child that moves with it
  const g = m.geometry, r = shRun(l); let q;
  if (l.t === 'wireframe') { const hard = !!lv(l, 'hard'), cache = hard ? shd.geo.hard : shd.geo.wireframe; let w = cache.get(g); if (!w) { w = hard ? new THREE.EdgesGeometry(g, 20) : new THREE.WireframeGeometry(g); cache.set(g, w); }
    if (!r.wire) { r.wire = new THREE.LineBasicMaterial({ clippingPlanes: CLIP }); layerTune(l); } q = new THREE.LineSegments(w, r.wire); }
  else if (l.t === 'pointcloud') { const dk = +lv(l, 'density'); let per = shd.geo.pointcloud.get(g); if (!per) { per = {}; shd.geo.pointcloud.set(g, per); } const pg = per[dk] || (per[dk] = samplePoints(g, dk));
    const src = m.userData.shIn || m.userData.styleOrig || m.material, key = lv(l, 'tint') ? 'tint' : src.color ? src.color.getHexString() : 'ffffff';
    let pm = r.pts.get(key); if (!pm) { pm = new THREE.PointsMaterial({ sizeAttenuation: false, clippingPlanes: CLIP }); if (key !== 'tint') pm.color.set('#' + key); r.pts.set(key, pm); layerTune(l); } q = new THREE.Points(pg, pm); }
  else { if (!r.holo) { r.holo = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, c: { value: new THREE.Color() }, power: { value: 2 }, lines: { value: 160 }, speed: { value: 3 }, k: { value: 1 } }, clipping: true, clippingPlanes: CLIP, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `varying vec3 vN; varying vec3 vV; varying float vY;
        #include <clipping_planes_pars_vertex>
        void main() { vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mvPosition.xyz); vY = (modelMatrix * vec4(position, 1.0)).y; gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
        }`,
      fragmentShader: `uniform float t; uniform vec3 c; uniform float power; uniform float lines; uniform float speed; uniform float k; varying vec3 vN; varying vec3 vV; varying float vY;
        #include <clipping_planes_pars_fragment>
        void main() {
        #include <clipping_planes_fragment>
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), power); float s = lines > 0.0 ? 0.65 + 0.35 * sin(vY * lines - t * speed) : 1.0; gl_FragColor = vec4(c * (0.06 + 1.1 * f) * s * k, 1.0); }` }); layerTune(l); }
    q = new THREE.Mesh(g, r.holo); }
  q.userData.shLayer = l.t; q.raycast = () => {}; q.castShadow = q.receiveShadow = false; m.add(q);
}
function samplePoints(g, density = 1) { // ponytail: points spread over the surface by area, about 9000 a square metre, capped at 12000 a shape; a real scan's points come with the scan
  const pos = g.attributes.position, idx = g.index, n = idx ? idx.count : pos.count, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), tris = []; let total = 0;
  for (let i = 0; i + 2 < n; i += 3) { const ia = idx ? idx.getX(i) : i, ib = idx ? idx.getX(i + 1) : i + 1, ic = idx ? idx.getX(i + 2) : i + 2; a.fromBufferAttribute(pos, ia); b.fromBufferAttribute(pos, ib); c.fromBufferAttribute(pos, ic);
    total += b.clone().sub(a).cross(c.clone().sub(a)).length() / 2; tris.push([ia, ib, ic, total]); }
  const N = Math.min(12000 * density, Math.max(24, Math.round(total * 9000 * density))), out = new Float32Array(N * 3);
  for (let k = 0; k < N; k++) { const r = Math.random() * total; let lo = 0, hi = tris.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (tris[mid][3] < r) lo = mid + 1; else hi = mid; }
    const [ia, ib, ic] = tris[lo] || [0, 0, 0]; a.fromBufferAttribute(pos, ia); b.fromBufferAttribute(pos, ib); c.fromBufferAttribute(pos, ic); let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    b.sub(a); c.sub(a); a.addScaledVector(b, u).addScaledVector(c, v); out.set([a.x, a.y, a.z], k * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(out, 3)); return pg;
}
function layerTune(l) { // a layer's options, applied where it is already drawn
  const r = shd.run.get(l.id);
  if (r) { const col = new THREE.Color(lv(l, 'color') || '#ffffff'), op = +(lv(l, 'opacity') ?? 1), b = lv(l, 'blend');
    if (r.xray) { r.xray.color.copy(col); r.xray.opacity = op; setBlend(r.xray, b); }
    if (r.wire) { r.wire.color.copy(col); r.wire.opacity = op; setBlend(r.wire, b); }
    for (const [k, pm] of r.pts) { if (k === 'tint') pm.color.copy(col); pm.size = +lv(l, 'size'); pm.opacity = op; setBlend(pm, b); }
    if (r.holo) { const u = r.holo.uniforms; u.c.value.copy(col); u.power.value = +lv(l, 'power'); u.lines.value = +lv(l, 'lines'); u.speed.value = +lv(l, 'speed'); u.k.value = op; setBlend(r.holo, b); }
    if (l.t === 'toon' && r.toon) toonRamp(l, r); }
  if (PEN.includes(l.t)) penTune(l);
  if (l.t === 'image' || l.t === 'background') screenApply();
}
function shaderUndo() { // every mesh back to the finish it had before the layers
  const gone = []; for (const top of shdTops()) top.traverse(m => { if (m.userData.shLayer) { gone.push(m); return; } if (m.userData.shOut) { if (m.material === m.userData.shOut) m.material = m.userData.shIn; delete m.userData.shOut; delete m.userData.shIn; } });
  for (const q of gone) q.parent && q.parent.remove(q); shd.rev = -1;
}
function shaderSweep() {
  const L = shOn(), mods = L.filter(l => SHADERS[l.t][1] === 'mat'), overs = L.filter(l => SHADERS[l.t][1] === 'over'); if (!L.some(l => ['base', 'mat'].includes(SHADERS[l.t][1]))) mods.unshift('none');
  const meshes = []; for (const top of shdTops()) top.traverse(m => { if (m.isMesh && !m.userData.shLayer && !m.userData.styleLine && m.material && !Array.isArray(m.material) && m.geometry && m.geometry.attributes.position) meshes.push(m); });
  for (const m of meshes) { if (mods.length) { const src = m.material; let out = src; for (const l of mods) out = shdMat(l === 'none' || l.t === 'xray' ? src : out, l); if (out !== src) { m.userData.shIn = src; m.userData.shOut = out; m.material = out; } }
    for (const l of overs) shdOverlay(m, l); }
  shd.rev = sceneRev;
}
// --- the layers that are not on the room: pictures over the view (blended by the browser) and the background behind it
function bgTex(l) { const m = lv(l, 'mode'); if (m === 'solid') return new THREE.Color(lv(l, 'c1'));
  const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'), a = (+lv(l, 'angle') - 90) * Math.PI / 180;
  const g = m === 'radial' ? x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S * 0.71) : x.createLinearGradient(S / 2 - Math.cos(a) * S / 2, S / 2 - Math.sin(a) * S / 2, S / 2 + Math.cos(a) * S / 2, S / 2 + Math.sin(a) * S / 2);
  g.addColorStop(0, lv(l, 'c1')); g.addColorStop(1, lv(l, 'c2')); x.fillStyle = g; x.fillRect(0, 0, S, S);
  if (shd.bgTex) shd.bgTex.dispose(); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return shd.bgTex = t; }
function screenApply() {
  const wrap = $('#stagewrap'), st = wrap.querySelector('three-d-stage'); wrap.querySelectorAll('.scrL').forEach(e => e.remove()); wrap.style.isolation = 'isolate'; let after = st;
  for (const l of shOn().filter(l => l.t === 'image' && l.src)) { const d = document.createElement('div'), fit = lv(l, 'fit'); d.className = 'scrL';
    Object.assign(d.style, { position: 'absolute', inset: '0', pointerEvents: 'none', backgroundImage: `url("${l.src}")`, backgroundPosition: 'center', backgroundRepeat: fit === 'repeat' ? 'repeat' : 'no-repeat', backgroundSize: fit === 'stretch' ? '100% 100%' : fit === 'repeat' ? 'auto' : fit, opacity: lv(l, 'opacity'), mixBlendMode: lv(l, 'blend') });
    after.after(d); after = d; }
  const bg = shOn().filter(l => l.t === 'background').pop();
  if (bg) { if (shd.bgSaved === undefined) shd.bgSaved = scene.background; scene.background = bgTex(bg); } else if (shd.bgSaved !== undefined) { scene.background = shd.bgSaved; shd.bgSaved = undefined; }
}
// Presets: a name, an icon, ray (trace or march) and textures, the style lights, and the layers. A locked preset cannot be deleted; the built-in ones are always locked.
const PRESET_ICONS = ['ph-paint-brush-broad', 'ph-blueprint', 'ph-buildings', 'ph-ruler', 'ph-notepad', 'ph-book-open-text', 'ph-palette', 'ph-paint-brush', 'ph-sparkle', 'ph-moon', 'ph-ghost', 'ph-cube', 'ph-lightning', 'ph-planet'];
const pre = { list: [], cur: 'real', open: new Set() };
function presetsLoad() {
  try { pre.list = JSON.parse(localStorage.getItem('reno-layout-editor:presets') || '[]'); pre.cur = localStorage.getItem('reno-layout-editor:preset') || sty.name; } catch (e) {}
  const lights = () => ({ studio: { ...state.lights.studio }, sun: { ...state.lights.sun } });
  STYLE_ORDER.forEach((k, i) => { if (!pre.list.some(p => p.id === k)) pre.list.splice(i, 0, { id: k, name: STYLES[k], icon: STYLE_ICONS[k], built: true, ray: false, mode: 'trace', tex: !!state.texOn, lights: lights(), layers: [k === 'real' ? 'standard' : k] }); });
  for (const p of pre.list) p.layers = (p.layers || []).map(layerOf);
  if (!pre.list.some(p => p.id === pre.cur)) pre.cur = 'real';
}
const presetsSave = () => { try { localStorage.setItem('reno-layout-editor:presets', JSON.stringify(pre.list)); localStorage.setItem('reno-layout-editor:preset', pre.cur); return true; } catch (e) { toast('Could not keep the presets: a picture in one may be too big for this browser'); return false; } };
const presetNow = () => pre.list.find(p => p.id === pre.cur) || pre.list[0];
function presetApply(p, boot) {
  pre.cur = p.id; p.layers = p.layers.map(layerOf); presetsSave();
  const base = [...p.layers].reverse().find(l => l.on !== false && SHADERS[l.t] && SHADERS[l.t][1] === 'base');
  shaderUndo(); shd.layers = p.layers; shd.bgSaved = undefined; setStyle(!base || base.t === 'standard' ? 'real' : base.t); if (base) layerTune(base);
  screenApply();
  if (!boot) rayWant(!!p.ray, p.mode || 'trace'); // ponytail: not on load, so opening the editor never starts a ray tracer by itself
  if (!!p.tex !== !!state.texOn) $('#tTex').click();
  for (const k of ['studio', 'sun']) if (p.lights && p.lights[k]) Object.assign(state.lights[k], p.lights[k]); applyLights(); styLightListUI();
  const bi = document.querySelector('#bStyle i'); if (bi) bi.className = 'ph ' + (p.icon || 'ph-palette');
  if (pre.ui) pre.ui();
}
function cycleStyle() { const i = pre.list.findIndex(p => p.id === pre.cur); presetApply(pre.list[(i + 1) % pre.list.length]); toast(presetNow().name); }
function setStyle(n) {
  sty.name = STYLES[n] ? n : 'real'; try { localStorage.setItem('reno-layout-editor:style', sty.name); } catch (e) {}
  if (sty.bg === null) sty.bg = scene.background || false;
  scene.background = sty.name === 'blueprint' ? new THREE.Color(0x143f7c) : sty.name === 'tech' ? new THREE.Color(0xffffff) : sty.name === 'arch' ? new THREE.Color(0x202126) : PEN.includes(sty.name) ? new THREE.Color(0xf4efd8) : (sty.bg || null);
  $('#labels').classList.toggle('bp', sty.name === 'blueprint'); $('#labels').classList.toggle('tech', sty.name === 'tech'); $('#labels').classList.toggle('pad', PEN.includes(sty.name));
  if (PEN.includes(sty.name)) { penInit(); pen.u.mode.value = sty.name === 'journal' ? 1 : 0; if (!pen.quad.parent) scene.add(pen.quad); } else if (pen.quad && pen.quad.parent) scene.remove(pen.quad);
  styleSweep(); applyLights(); syncAllObjects(); styleSweep(); const el = $('#styleSeg'); if (el) el.value = sty.name;
}
function styleLights() { // architectural: a white model under three coloured lights; every other style leaves the lights as they are
  if (!sty.rim) { sty.rim = new THREE.DirectionalLight(0x35e06a, 0); sty.rim.position.set(-3, 2.2, -4); scene.add(sty.rim); }
  if (!sty.home) sty.home = { key: key.position.clone(), fill: fill ? fill.position.clone() : null };
  const a = sty.name === 'arch'; sty.rim.intensity = a ? 2.2 : 0;
  if (a) { // magenta from the front left, orange from the right, green from behind and above; a little white so the model still reads as white
    hemi.intensity = 0.3; if (scene.environment) scene.environmentIntensity = 0.04; bulb.intensity = 0; sun.intensity = 0;
    key.intensity = 1.5; key.color.set(0xff2bd0); key.castShadow = true; key.position.set(-4, 3.2, 4.5);
    if (fill) { fill.intensity = 1.9; fill.color.set(0xff8a1f); fill.position.set(5, 2.2, 2.5); }
    sty.rim.position.set(1.5, 5, -5);
  } else { key.position.copy(sty.home.key); if (fill) { fill.position.copy(sty.home.fill); if (sty.fillColor) fill.color.copy(sty.fillColor); } }
}
function styleLabels() { // blueprint: every object named, the selected one dimensioned, and the room's overall size along its edges
  if (sty.name !== 'blueprint' && sty.name !== 'sketchpad') return;
  lbl('sty_room_w', toW(ROOM.w / 2, -8, 0), fmt(ROOM.w), 'ann dim'); lbl('sty_room_d', toW(-8, ROOM.d / 2, 0), fmt(ROOM.d), 'ann dim'); lbl('sty_room_h', toW(-4, -4, ROOM.h / 2), fmt(ROOM.h) + ' ceiling', 'ann dim');
}
// Outlines for round things only. The edge lines above exist where two flat faces meet, so a cylinder or a rounded cushion had no outline along
// its side. This finds where a round surface ends in front of something else and inks just that; everything with real edges is left alone.
const ROUND_TYPES = ['CylinderGeometry', 'SphereGeometry', 'LatheGeometry', 'TubeGeometry', 'CapsuleGeometry', 'TorusGeometry', 'ConeGeometry'];
function isRound(geo, edges) { // a named round shape, or a smooth one: lots of faces and hardly any hard edges
  if (ROUND_TYPES.includes(geo.type)) return true; const tris = (geo.index ? geo.index.count : geo.attributes.position.count) / 3, hard = edges.attributes.position.count / 2; return tris > 40 && hard < tris * 0.35;
}
const ink = { rt: null, quad: null, cam: null, norm: null, w: 0, h: 0 };
function inkPass() {
  const n = sty.name; if (n !== 'blueprint' && n !== 'tech' && !PEN.includes(n)) return;
  const size = R.getDrawingBufferSize(new THREE.Vector2()), w = size.x, h = size.y; if (w < 2 || h < 2) return;
  if (!ink.rt || ink.w !== w || ink.h !== h) { if (ink.rt) { ink.rt.depthTexture.dispose(); ink.rt.dispose(); }
    ink.rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); ink.rt.depthTexture = new THREE.DepthTexture(w, h); ink.w = w; ink.h = h; }
  if (!ink.quad) { ink.norm = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, clippingPlanes: CLIP }); ink.blank = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, clippingPlanes: CLIP, colorWrite: false }); ink.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    ink.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
      uniforms: { tN: { value: null }, tD: { value: null }, texel: { value: new THREE.Vector2() }, near: { value: 0.02 }, far: { value: 200 }, ortho: { value: 0 }, color: { value: new THREE.Color() }, px: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `varying vec2 vUv; uniform sampler2D tN; uniform sampler2D tD; uniform vec2 texel; uniform float near; uniform float far; uniform float ortho; uniform vec3 color; uniform float px;
        float lin(float d) { return ortho > 0.5 ? near + d * (far - near) : (near * far) / (far - d * (far - near)); }
        void main() { vec4 c = texture2D(tN, vUv); float z = lin(texture2D(tD, vUv).x); vec3 n = c.xyz * 2.0 - 1.0; float e = 0.0;
          for (int i = 0; i < 4; i++) { vec2 o = (i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0)) * texel * px;
            vec4 c2 = texture2D(tN, vUv + o); float z2 = lin(texture2D(tD, vUv + o).x);
            e = max(e, step(0.02 * min(z, z2) + 0.012, abs(z - z2)) * step(z, z2) * step(0.5, c.a)); }   // a round surface ending in front of something further away
          gl_FragColor = vec4(color, e); }` })); ink.quad.frustumCulled = false; }
  const c = cam(), hid = [], bg = scene.background, om = scene.overrideMaterial, col = R.getClearColor(new THREE.Color()), al = R.getClearAlpha(), ac = R.autoClear, lm = sty.lineMat[n];
  for (const k of scene.children) if (k !== root && !k.isLight && k.visible) { k.visible = false; hid.push(k); } if (scanRoot.visible) { scanRoot.visible = false; hid.push(scanRoot); }
  if (lm) lm.visible = false; scene.background = null; R.setClearColor(0x000000, 0); R.setRenderTarget(ink.rt); R.clear(); scene.overrideMaterial = ink.blank; R.render(scene, c); // depth of everything, so round things are still hidden behind what is in front of them
  const lay = c.layers.mask; c.layers.set(2); R.autoClear = false; scene.overrideMaterial = ink.norm; R.render(scene, c); R.autoClear = ac; c.layers.mask = lay; // then mark the round surfaces that can actually be seen
  R.setRenderTarget(null); scene.overrideMaterial = om; scene.background = bg; R.setClearColor(col, al); if (lm) lm.visible = true; hid.forEach(k => { k.visible = true; });
  const u = ink.quad.material.uniforms; u.tN.value = ink.rt.texture; u.tD.value = ink.rt.depthTexture; u.texel.value.set(1 / w, 1 / h); u.near.value = c.near; u.far.value = c.far; u.ortho.value = c.isOrthographicCamera ? 1 : 0; if (PEN.includes(n)) u.color.value.setRGB(pen.u.ink.value.x, pen.u.ink.value.y, pen.u.ink.value.z); else u.color.value.set(n === 'tech' ? 0x111111 : 0xffffff); u.px.value = Math.max(1, R.getPixelRatio());
  R.autoClear = false; R.render(ink.quad, ink.cam); R.autoClear = ac;
}

const bp = { box: null, svg: null, notes: new Map(), lines: new Map() };
function bpNotes() {
  if (!bp.box) { bp.box = document.createElement('div'); bp.box.id = 'bpNotes'; bp.box.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg"><defs><marker id="bpArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 L9 5 L1 9" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></marker></defs></svg>'; bp.svg = bp.box.firstChild; $('#stagewrap').appendChild(bp.box); }
  const on = sty.name === 'blueprint'; bp.box.style.display = on ? '' : 'none'; if (!on) return;
  const r = stage.getBoundingClientRect(), W = r.width, H = r.height, c = cam(), items = [], done = new Set(), pick = state.sel && state.sel.kind === 'object' ? state.sel.id : null;
  for (const o of state.objects) { const g = objGroups.get(o.id); if (!g || !g.visible || o.type === 'curtain' || o.type === 'clearance') continue;
    let key = o.id, name = o.name, at = [o.x, o.y, (o.z || 0) + o.h * 0.62];
    if (o.group) { const top = o.group.split(SEP)[0]; if (done.has(top)) continue; done.add(top); const ms = state.objects.filter(m => m.group && m.group.split(SEP)[0] === top); key = 'g:' + top; name = top; at = [0, 1, 2].map(i => ms.reduce((a, m) => a + [m.x, m.y, (m.z || 0) + m.h * 0.62][i], 0) / ms.length); } // one note for a whole group
    else if (o.id === pick) name += '  ' + fmt(o.w) + ' × ' + fmt(o.d) + ' × ' + fmt(o.h);
    const q = toW(at[0], at[1], at[2]).project(c); if (q.z > 1 || q.z < -1) continue; const sx = (q.x + 1) / 2 * W, sy = (1 - q.y) / 2 * H; if (sx < 4 || sx > W - 4 || sy < 4 || sy > H - 4) continue;
    items.push({ key, name, sx, sy }); }
  const used = new Set();
  for (const left of [true, false]) { const col = items.filter(i => (i.sx < W / 2) === left).sort((a, b) => a.sy - b.sy), gap = Math.max(15, Math.min(26, (H - 96) / Math.max(1, col.length)));
    let y = 58; for (const it of col) { it.ly = Math.max(y, Math.min(it.sy, H - 34 - gap * (col.length - 1 - col.indexOf(it)))); y = it.ly + gap; }
    for (const it of col) { used.add(it.key);
      let el = bp.notes.get(it.key); if (!el) { el = document.createElement('div'); el.className = 'bpn'; let h = 0; for (const ch of it.key) h = (h * 31 + ch.charCodeAt(0)) % 997; el.dataset.tilt = ((h % 7) - 3) * 0.5; bp.box.appendChild(el); bp.notes.set(it.key, el); }
      if (el.textContent !== it.name) el.textContent = it.name; el.style.display = '';
      const tw = el.offsetWidth, lx = left ? 16 : W - 16 - tw; el.style.transform = `translate(${lx.toFixed(1)}px, ${(it.ly - 9).toFixed(1)}px) rotate(${el.dataset.tilt}deg)`;
      let ln = bp.lines.get(it.key); if (!ln) { ln = document.createElementNS('http://www.w3.org/2000/svg', 'path'); ln.setAttribute('fill', 'none'); ln.setAttribute('stroke', '#fff'); ln.setAttribute('stroke-width', '1.1'); ln.setAttribute('stroke-linecap', 'round'); ln.setAttribute('opacity', '0.9'); ln.setAttribute('marker-end', 'url(#bpArrow)'); bp.svg.appendChild(ln); bp.lines.set(it.key, ln); }
      const x0 = left ? lx + tw + 6 : lx - 6, x1 = x0 + (left ? 16 : -16), bow = (it.sy - it.ly) * 0.12; ln.style.display = '';
      ln.setAttribute('d', `M${x0.toFixed(1)} ${it.ly.toFixed(1)} L${x1.toFixed(1)} ${it.ly.toFixed(1)} Q${((x1 + it.sx) / 2).toFixed(1)} ${((it.ly + it.sy) / 2 - bow).toFixed(1)} ${it.sx.toFixed(1)} ${it.sy.toFixed(1)}`); } }
  for (const [k, el] of bp.notes) if (!used.has(k)) { el.style.display = 'none'; const ln = bp.lines.get(k); if (ln) ln.style.display = 'none'; }
}

function initStyles() {
  let hand = ''; try { hand = new URL('../vendor/fonts/architects-daughter-latin-400-normal.woff2', import.meta.url).href; } catch (e) {}
  const css = document.createElement('style'); css.textContent = `@font-face { font-family: 'RenoHand'; src: url('${hand}') format('woff2'); font-display: swap; }
    #bpNotes { position: absolute; inset: 0; pointer-events: none; overflow: hidden; } #bpNotes svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .bpn { position: absolute; left: 0; top: 0; white-space: nowrap; color: #fff; font: 15px/18px 'RenoHand', 'Segoe Print', 'Bradley Hand', 'Chalkboard SE', 'Comic Sans MS', cursive; transform-origin: left center; text-shadow: 0 0 4px #143f7c; }
    #labels.bp .ml.ann.dim { font-family: 'RenoHand', 'Segoe Print', 'Bradley Hand', cursive; font-size: 14px; }
    .ml.ann { background: none; box-shadow: none; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 10.5px; letter-spacing: .02em; pointer-events: none; }
    #labels.bp .ml { color: #fff; background: rgba(20,63,124,.55); box-shadow: 0 0 0 1px rgba(255,255,255,.55); } #labels.bp .ml.ann { background: none; box-shadow: none; text-shadow: 0 0 3px #143f7c, 0 0 3px #143f7c; } #labels.bp .ml.ann.dim { box-shadow: 0 1px 0 0 #fff; }
    #labels.pad .ml { color: #1d3c9c; background: rgba(251,241,169,.8); box-shadow: 0 0 0 1px rgba(29,60,156,.45); font-family: 'RenoHand', 'Segoe Print', cursive; font-size: 13px; } #labels.pad .ml.ann { background: none; box-shadow: none; }
    #labels.tech .ml { color: #111; background: rgba(255,255,255,.8); box-shadow: 0 0 0 1px #111; } #labels.tech .ml.ann { background: none; box-shadow: none; text-shadow: 0 0 3px #fff, 0 0 3px #fff; } #labels.tech .ml.ann.dim { box-shadow: 0 1px 0 0 #111; }`; document.head.appendChild(css);
  const f = $('#lightSeg') && $('#lightSeg').closest('.field');
  if (f) { f.insertAdjacentHTML('beforebegin', '<div class="field"><label>Style</label><select class="input" id="styleSeg">' + STYLE_ORDER.map(k => `<option value="${k}">${STYLES[k]}</option>`).join('') + '</select></div>');
    $('#styleSeg').value = sty.name; $('#styleSeg').addEventListener('change', e => setStyle(e.target.value)); }
  if (sty.name !== 'real') setStyle(sty.name);
}

// ---------- light study: where daylight really lands, seen from inside the room ----------
// Sun position for San Francisco from the hour (solar time) and the season; north is a setting because the plan has no compass on it.
const study = { on: false, hour: 14, season: 'equinox', north: 'map', outside: 'built', spot: 'hall', A: null, showA: false, cur: null, saved: null, pick: false,
  mode: 'simple', lat: 37.77, lon: -122.42, date: new Date().toISOString().slice(0, 10), off: -8, moments: [] }; // exact mode: a place, a date and a clock time (hour is then clock time at that place)
try { const d = JSON.parse(localStorage.getItem('reno-layout-editor:study') || 'null'); if (d) for (const k of ['mode', 'lat', 'lon', 'date', 'off', 'moments', 'hour']) if (d[k] != null) study[k] = d[k]; } catch (e) {}
const studySave = () => { try { localStorage.setItem('reno-layout-editor:study', JSON.stringify({ mode: study.mode, lat: study.lat, lon: study.lon, date: study.date, off: study.off, moments: study.moments, hour: study.hour })); } catch (e) {} };
// From the three map points: the lightwell is about 3.3 m north of the flat's centre and the gap outside the sink window about 4.2 m south-south-east,
// so the line from the lightwell window to the sink window runs at a bearing of about 172 degrees. North is therefore the lightwell wall, a touch toward the flue.
const PLAN_Y_BEARING = 172, NORTH = { map: [Math.sin(-PLAN_Y_BEARING * D2R), Math.cos(-PLAN_Y_BEARING * D2R)], flue: [-1, 0], hall: [1, 0], window: [0, -1], sink: [0, 1] };
const NORTH_LABEL = { map: 'the lightwell wall (from your map points)', flue: 'the flue wall', hall: 'the hall-door wall', window: 'the lightwell-window wall', sink: 'the sink wall' };
// What is outside, for the light study only: a lightwell shaft outside the lightwell window, the neighbouring house across a narrow gap outside the sink
// window, and the rest of the flat behind every other wall, so no daylight sneaks in through a door's glass. Sizes are estimates until measured.
const studyCtx = new THREE.Group(); studyCtx.name = 'outside_for_light_study'; studyCtx.visible = false; scene.add(studyCtx);
{ const pale = new THREE.MeshStandardMaterial({ color: 0xb9b6ae, roughness: 0.95, side: THREE.DoubleSide }), dark = new THREE.MeshStandardMaterial({ color: 0x4a4844, roughness: 0.95, side: THREE.DoubleSide });
  const bx = (x0, x1, y0, y1, z0, z1, m) => { const q = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) * K, (z1 - z0) * K, (y1 - y0) * K), m); q.position.copy(toW((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); studyCtx.add(q); };
  const TOP = 360; // about three storeys of wall above the ground-floor windows
  bx(-10, 64, -58, -56, 0, TOP, pale); bx(-12, -10, -58, -8, 0, TOP, pale); bx(64, 66, -58, -8, 0, TOP, pale); bx(-12, 66, -10, -8, 126, TOP, pale); bx(-12, 66, -58, -8, -2, 0, dark); // lightwell: 4 ft deep, about 6 ft wide, open to the sky
  bx(-240, 372, 206, 208, -24, TOP, pale); bx(-240, 372, 164, 166, 126, TOP, pale); bx(-240, 0, 164, 166, -24, 126, pale); bx(132, 372, 171, 173, -24, 126, pale); bx(-240, 372, 164, 208, -26, -24, dark); // the gap to the next house: about 3 ft 6 wide, open above and at both ends
  bx(66, 146, -14, -12, 0, 130, dark); bx(142, 144, -14, 180, 0, 130, dark); bx(-14, -12, -14, 180, 0, 130, dark); bx(44, 146, 176, 178, 0, 130, dark); // rooms behind the other walls
  bx(-14, 146, -8, 164, 128, 130, dark); bx(66, 146, -14, -8, 128, 130, dark); bx(44, 146, 164, 180, 128, 130, dark); // the floor above
}
const SPOTS = { hall: ['In the hall doorway', 126, 45, 60, 96], bed: ['In the bed-room doorway', 88, 6, 60, 110], sink: ['At the sink', 30, 126, 100, 40], chair: ['Sitting, middle of the room', 66, 78, 110, 30], back: ['By the back-room door', 110, 150, 40, 40] };
function sunExact() { // declination and hour angle (radians) for the place, date and clock time, by the Astronomical Almanac's low-precision formulae
  const [Y, M, Dd] = String(study.date).split('-').map(Number), ut = study.hour - study.off, jd0 = Date.UTC(Y || 2000, (M || 1) - 1, Dd || 1) / 86400000 + 2440587.5, n = jd0 + ut / 24 - 2451545;
  const L = (280.46 + 0.9856474 * n) * D2R, g = (357.528 + 0.9856003 * n) * D2R, lam = L + (1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D2R, eps = (23.439 - 4e-7 * n) * D2R;
  const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)), dec = Math.asin(Math.sin(eps) * Math.sin(lam)), gmst = 6.697375 + 0.0657098242 * n + ut;
  return { dec, H: ((gmst * 15 + study.lon) * D2R - ra) };
}
function sunAngles() { // elevation and compass bearing (from north, clockwise), degrees
  const ex = study.mode === 'exact' ? sunExact() : null;
  const lat = (ex ? study.lat : 37.77) * D2R, dec = ex ? ex.dec : { summer: 23.44, equinox: 0, winter: -23.44 }[study.season] * D2R, H = ex ? ex.H : (study.hour - 12) * 15 * D2R;
  const el = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) + Math.PI;
  return { el: el / D2R, az: ((az / D2R) % 360 + 360) % 360 };
}
const skyLevel = () => { const e = sunAngles().el; return e <= -6 ? 0.02 : e <= 0 ? 0.02 + (e + 6) / 6 * 0.25 : 0.27 + 1.9 * Math.sin(e * D2R); }; // brightness of the open sky outside
function placeSun() { // called whenever the lights are applied
  if (!study.on) return;
  const { el, az } = sunAngles(), n = NORTH[study.north], e = [-n[1], n[0]]; // east is north turned a quarter clockwise on the plan
  const a = az * D2R, c = Math.cos(el * D2R), px = (Math.cos(a) * n[0] + Math.sin(a) * e[0]) * c, py = (Math.cos(a) * n[1] + Math.sin(a) * e[1]) * c;
  sun.target.position.copy(toW(ROOM.w / 2, ROOM.d / 2, 40)); sun.position.copy(sun.target.position).add(new THREE.Vector3(px, Math.sin(el * D2R), -py).multiplyScalar(9)); sun.target.updateMatrixWorld();
  const up = Math.max(0, Math.sin(el * D2R)); sun.visible = el > 0.5; sun.intensity = el > 0.5 ? 1.2 + 4.2 * up : 0; sun.castShadow = sun.visible;
  sun.color.set(0xffffff).lerp(new THREE.Color(0xff9a4a), Math.max(0, 1 - up * 3)); // low sun is warmer
  hemi.intensity = 0.12 + 0.5 * Math.min(1, skyLevel()); key.intensity = 0; if (fill) fill.intensity = 0; if (scene.environment) scene.environmentIntensity = 0.1 + 0.4 * Math.min(1, skyLevel());
}
function standAt(x, y, lx, ly, eye = 64) { // eye-height camera inside the room, looking toward a point
  const from = toW(x, y, eye), to = toW(lx, ly, eye - 8), dir = to.clone().sub(from).normalize();
  tween = null; persp.position.copy(from); controls.target.copy(from).addScaledVector(dir, 0.35); controls.update();
}
function studyUI() {
  const el = $('#studyBox'); if (!el) return; const a = sunAngles(), hh = Math.floor(study.hour), mm = Math.round((study.hour - hh) * 60);
  el.querySelector('#stRead').textContent = (a.el > 0.5 ? 'Sun ' + a.el.toFixed(0) + '° up, bearing ' + a.az.toFixed(0) + '°' : 'Sun is down') + ' · ' + (hh % 12 || 12) + ':' + String(mm).padStart(2, '0') + (hh < 12 ? ' am' : ' pm') + (study.mode === 'exact' ? ' on ' + study.date + ' at ' + study.lat.toFixed(2) + ', ' + study.lon.toFixed(2) : ' solar time');
  const xb = el.querySelector('#stExact'); if (xb) { xb.style.display = study.mode === 'exact' ? '' : 'none'; el.querySelector('#stSeason').closest('.field').style.visibility = study.mode === 'exact' ? 'hidden' : ''; }
  el.querySelector('#stOn').title = study.on ? 'Leave the daylight view' : 'Look from inside by daylight only'; el.querySelector('#stOn').classList.toggle('on', study.on);
  el.querySelector('#stAB').title = study.A && study.showA ? 'Showing layout A: back to the current one' : 'Compare: show layout A'; el.querySelector('#stAB').classList.toggle('on', !!study.showA); el.querySelector('#stAB').disabled = !study.A;
}
function setStudy(on) {
  if (on === study.on) return;
  if (on) {
    study.saved = { lights: clone(state.lights), fov: persp.fov, pos: persp.position.clone(), tgt: controls.target.clone(), min: controls.minDistance, cut: state.autoCut, ray: rt.on, expo: R.toneMappingExposure };
    { const ex = $('#expo'); if (ex) { ex.max = 16; ex.value = 7; } R.toneMappingExposure = 7; } // indoors by window light is far dimmer than outdoors, so the eye (and the exposure) opens up
    if (state.view !== 'persp') setView('persp', true);
    state.lights.studio.on = false; state.lights.sun.on = true; study.on = true; state.autoCut = true;
    persp.fov = 68; persp.updateProjectionMatrix(); controls.minDistance = 0.05; { const cp = toP(persp.position); if (!(cp.x > 0 && cp.x < ROOM.w && cp.y > 0 && cp.y < ROOM.d && cp.z > 0 && cp.z < ROOM.h)) { const sp = SPOTS[study.spot] || SPOTS.hall; standAt(sp[1], sp[2], sp[3], sp[4]); } }
    syncLightUI(); applyLights(); toast('Daylight view: inside the room by window light. Saved views in Focus take you to other spots.');
    rt.noLive = true; if (rt.on && rt.live) $('#tRay').click(); if (!rt.on) $('#tRay').click(); // the slower tracer: it is the one whose light I have checked
  } else {
    if (study.showA) studySwap(false);
    study.on = false; const sv = study.saved; state.lights = sv.lights; state.autoCut = sv.cut; persp.fov = sv.fov; persp.updateProjectionMatrix(); controls.minDistance = sv.min; persp.position.copy(sv.pos); controls.target.copy(sv.tgt); controls.update();
    rt.noLive = false; if (rt.on && !sv.ray) $('#tRay').click();
    { const ex = $('#expo'); R.toneMappingExposure = sv.expo; if (ex) { ex.max = 2; ex.value = sv.expo; } }
    sun.position.copy(toW(40, 330, 210)); sun.target.position.copy(toW(80, 60, 0)); sun.target.updateMatrixWorld(); sun.color.copy(srgb(state.lights.sun.color));
    syncLightUI(); applyLights();
  }
  studyUI();
}
function studySwap(showA) { // look at the same view with an earlier layout, without touching the current one
  if (showA === study.showA || !study.A) return;
  if (showA) { study.cur = state.objects; state.objects = clone(study.A); state.sel = null; } else { state.objects = study.cur; study.cur = null; }
  study.showA = showA; syncAllObjects(); renderAll(); studyUI();
}
function initStudy() {
  const f = $('#lightSeg') && $('#lightSeg').closest('.field'); if (!f) return;
  const opt = (o, cur) => Object.entries(o).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${Array.isArray(v) ? v[0] : v}</option>`).join('');
  f.insertAdjacentHTML('beforebegin', `<div class="field" id="studyBox" style="display:none" data-hint="Every wall and the ceiling are in place, so the only daylight is what comes through the windows. Move things, then compare against layout A from the same view and time. The lightwell and the gap to the next house are drawn at estimated sizes.">
    <div class="btnrow"><button class="btn btn-secondary" id="stOn" title="Look from inside by daylight only"><i class="ph ph-sun-horizon"></i></button><button class="btn btn-secondary" id="stMark" title="Keep the layout as it is now as A, to compare against later"><i class="ph ph-bookmark-simple"></i>A</button><button class="btn btn-secondary" id="stAB" disabled title="Compare: show layout A"><i class="ph ph-swap"></i></button></div>
    <div id="stBody">
      <div class="field"><label for="stMode">Sun from</label><select class="input" id="stMode">${opt({ simple: 'An hour and a season', exact: 'A place, a date and a clock time' }, study.mode)}</select></div>
      <div id="stExact" style="display:none">
        <div class="kv c2"><div class="field"><label for="stLat">Latitude</label><input class="input" type="number" step="0.01" id="stLat" value="${study.lat}"></div><div class="field"><label for="stLon">Longitude</label><input class="input" type="number" step="0.01" id="stLon" value="${study.lon}"></div></div>
        <div class="kv c2"><div class="field"><label for="stDate">Date</label><input class="input" type="date" id="stDate" value="${study.date}"></div><div class="field"><label for="stOff" title="Hours ahead of UTC at that place on that date. Pacific time is -8 in winter and -7 in summer.">Hours from UTC</label><input class="input" type="number" step="0.5" id="stOff" value="${study.off}"></div></div>
        <div class="btnrow"><button class="btn btn-secondary" id="stPhoto" title="Read where and when a photo was taken, and put the sun there"><i class="ph ph-image"></i>From a photo…</button><button class="btn btn-secondary" id="stKeep" title="Remember this place, date and time"><i class="ph ph-bookmark-simple"></i>Keep moment</button></div>
        <div class="field"><label for="stMoments">Kept moments</label><select class="input" id="stMoments"></select></div>
      </div>
      <div class="field"><label for="stHour">Time of day</label><input type="range" id="stHour" min="5" max="20.5" step="0.25" value="${study.hour}"></div>
      <div class="kv c2"><div class="field"><label for="stSeason">Season</label><select class="input" id="stSeason">${opt({ summer: 'Midsummer', equinox: 'Spring / autumn', winter: 'Midwinter' }, study.season)}</select></div>
        <div class="field"><label for="stNorth">North is toward</label><select class="input" id="stNorth">${opt(NORTH_LABEL, study.north)}</select></div></div>
      <div class="field"><label for="stOut">Outside the windows</label><select class="input" id="stOut">${opt({ built: 'Lightwell and the next house', open: 'Open sky (brightest case)' }, study.outside)}</select></div>
      <p class="note" id="stRead"></p>
    </div></div>`);
  const q = id => $('#' + id), relight = () => { applyLights(); studyUI(); };
  q('stOn').addEventListener('click', () => setStudy(!study.on));
  const moments = () => { q('stMoments').innerHTML = '<option value="">' + (study.moments.length ? 'Choose…' : 'None kept yet') + '</option>' + study.moments.map((m, i) => `<option value="${i}">${esc(m.name)}</option>`).join('') + (study.moments.length ? '<option value="clear">Forget them all</option>' : ''); };
  const fill = () => { q('stLat').value = study.lat; q('stLon').value = study.lon; q('stDate').value = study.date; q('stOff').value = study.off; q('stHour').value = study.hour; q('stMode').value = study.mode; };
  study.use = m => { study.mode = 'exact'; if (isFinite(m.lat) && isFinite(m.lon)) { study.lat = m.lat; study.lon = m.lon; } if (m.date) study.date = m.date; if (isFinite(m.hour)) study.hour = m.hour; if (isFinite(m.off)) study.off = m.off; fill(); studySave(); relight(); };
  q('stMode').addEventListener('change', e => { study.mode = e.target.value; studySave(); relight(); });
  for (const [id, k] of [['stLat', 'lat'], ['stLon', 'lon'], ['stOff', 'off']]) q(id).addEventListener('input', e => { const v = parseFloat(e.target.value); if (isFinite(v)) { study[k] = v; studySave(); relight(); } });
  q('stDate').addEventListener('input', e => { if (e.target.value) { study.date = e.target.value; studySave(); relight(); } });
  q('stKeep').addEventListener('click', () => { const hh = Math.floor(study.hour), mm = Math.round((study.hour - hh) * 60); study.moments.push({ name: `${study.date} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')} · ${study.lat.toFixed(2)}, ${study.lon.toFixed(2)}`, lat: study.lat, lon: study.lon, date: study.date, hour: study.hour, off: study.off }); studySave(); moments(); toast('Moment kept'); });
  q('stMoments').addEventListener('change', e => { const v = e.target.value; if (v === 'clear') { study.moments = []; studySave(); moments(); } else if (v !== '') study.use(study.moments[+v]); e.target.value = ''; });
  q('stPhoto').addEventListener('click', () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/jpeg,image/*'; i.onchange = async () => { const f = i.files[0]; if (!f) return; const x = parseExif(await f.arrayBuffer());
    if (!x.date && !isFinite(x.lat)) { toast('That photo carries no place or time. Many apps strip them when a picture is shared.'); return; } study.use(x); toast('Sun set from the photo' + (isFinite(x.lat) ? '' : ' (it had a time but no place)') + (x.date ? '' : ' (it had a place but no time)')); }; i.click(); });
  moments();
  q('stHour').addEventListener('input', e => { study.hour = +e.target.value; studySave(); relight(); }); q('stSeason').addEventListener('change', e => { study.season = e.target.value; relight(); }); q('stNorth').addEventListener('change', e => { study.north = e.target.value; relight(); }); q('stOut').addEventListener('change', e => { study.outside = e.target.value; relight(); });
  q('stMark').addEventListener('click', () => { study.A = clone(study.showA ? study.A : state.objects); toast('Layout A kept'); studyUI(); }); q('stAB').addEventListener('click', () => studySwap(!study.showA));
  stage.addEventListener('pointerdown', e => { if (!study.on || !study.pick) return; const p = planeHit(e, 0); study.pick = false; if (p) { e.stopPropagation(); e.preventDefault(); standAt(Math.max(4, Math.min(ROOM.w - 4, p.x)), Math.max(4, Math.min(ROOM.d - 4, p.y)), ROOM.w / 2, ROOM.d / 2); } }, true);
  studyUI();
}

// ---------- trunk: a chest beside the room that holds things you have taken out of the layout ----------
// Drop an object (or a group) on it to store it; open it to put things back exactly where they were. It is not part of the room: it never exports, ray traces or snaps.
const TRUNK = { x: ROOM.w + 44, y: 104, w: 40, d: 22, h: 22 };
const trunkG = new THREE.Group(); trunkG.name = 'trunk'; trunkG.position.copy(toW(TRUNK.x, TRUNK.y, 0)); scene.add(trunkG);
let trunkLid = null, trunkHot = false, trunkDlg = null, trunkGulp = 0; // trunkGulp: things shrinking in, so the lid stays open
{ // the lockbox: a yellow rotomolded case, rounded all round, with black latches and handles and foam inside
  const yel = new THREE.MeshStandardMaterial({ color: srgb('#f3b80c'), roughness: 0.58 }), blk = new THREE.MeshStandardMaterial({ color: srgb('#1b1c1f'), roughness: 0.62 }), foam = new THREE.MeshStandardMaterial({ color: srgb('#2c2d31'), roughness: 1 });
  const fin = (par, q, x, y, z) => { q.position.set(x * K, y * K, z * K); q.castShadow = true; q.receiveShadow = true; par.add(q); return q; };
  const bx = (par, w, h, d, x, y, z, m) => fin(par, new THREE.Mesh(new THREE.BoxGeometry(w * K, h * K, d * K), m), x, y, z);
  const rb = (par, w, h, d, r, x, y, z, m) => { // a box with round corners in plan and softened top and bottom edges; y is its bottom
    const b = Math.min(0.9, h / 4), s = new THREE.Shape(), hw = w / 2 - r - b * 0.6, hd = d / 2 - r - b * 0.6;
    s.absarc(hw, hd, r, 0, Math.PI / 2); s.absarc(-hw, hd, r, Math.PI / 2, Math.PI); s.absarc(-hw, -hd, r, Math.PI, 1.5 * Math.PI); s.absarc(hw, -hd, r, 1.5 * Math.PI, 2 * Math.PI);
    const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b * 0.6, bevelThickness: b, bevelSegments: 3, curveSegments: 6 });
    g.rotateX(-Math.PI / 2); g.translate(0, b, 0); g.scale(K, K, K); return fin(par, new THREE.Mesh(g, m), x, y, z); };
  const { w, d } = TRUNK, bh = 15, lh = 6;
  rb(trunkG, w, bh, d, 2.6, 0, 0, 0, yel); bx(trunkG, w - 3, 0.5, d - 3, 0, bh - 0.2, 0, foam); // body, and the foam seen when the lid is up
  for (const sx of [-1, 1]) { bx(trunkG, 4.2, 4.6, 1.3, sx * w / 4, bh - 1.6, d / 2 + 0.3, blk); bx(trunkG, 1.2, 5, 5, sx * (w / 2 + 0.3), bh - 4, 0, blk); } // latches over the seam, side handles
  for (const sx of [-w / 2 + 4, w / 2 - 4]) bx(trunkG, 2.4, 1.2, d + 0.8, sx, 0.6, 0, blk); // feet
  fin(trunkG, new THREE.Mesh(new THREE.CylinderGeometry(1 * K, 1 * K, 0.6 * K, 16).rotateX(Math.PI / 2), blk), -w / 2 + 6, bh / 2, d / 2 + 0.2); // pressure valve
  trunkLid = new THREE.Group(); trunkLid.position.set(0, bh * K, -d / 2 * K); trunkG.add(trunkLid); // hinged along the back edge
  rb(trunkLid, w, lh, d, 2.6, 0, 0, d / 2, yel);
  for (const sz of [-4.5, 4.5]) rb(trunkLid, w - 9, 0.7, 2.2, 0.9, 0, lh - 0.1, d / 2 + sz, yel); // ribs across the lid
  bx(trunkLid, 9, 1.3, 1.6, 0, lh / 2, d + 0.7, blk); // carry handle on the front
}
let trunkPtr = null; window.addEventListener('pointermove', e => { trunkPtr = e; }, true);
// on the trunk = the object's centre has been moved over it, or the pointer itself is on the chest
// on the trunk = the object's centre is over the chest, the pointer is on the chest, or the pointer is on the trunk button in the top bar
const onTrunkButton = () => { const b = $('#bTrunk'); if (!b || !trunkPtr) return false; const r = b.getBoundingClientRect(); return trunkPtr.clientX >= r.left - 6 && trunkPtr.clientX <= r.right + 6 && trunkPtr.clientY >= r.top - 6 && trunkPtr.clientY <= r.bottom + 10; };
const overTrunk = o => onTrunkButton() || (trunkG.visible && ((Math.abs(o.x - TRUNK.x) < TRUNK.w / 2 + 14 && Math.abs(o.y - TRUNK.y) < TRUNK.d / 2 + 14) || (!!trunkPtr && (setRay(trunkPtr), ray.intersectObject(trunkG, true).length > 0))));
const trunkCount = () => state.trunk.reduce((a, b) => a + b.items.length, 0);
const trunkPref = { hidden: false }; try { const v = JSON.parse(localStorage.getItem('reno-layout-editor:trunk') || 'null'); if (v) { if (isFinite(v.x) && isFinite(v.y)) { TRUNK.x = v.x; TRUNK.y = v.y; } trunkPref.hidden = !!v.hidden; } } catch (e) {}
const trunkSave = () => { try { localStorage.setItem('reno-layout-editor:trunk', JSON.stringify({ x: TRUNK.x, y: TRUNK.y, hidden: trunkPref.hidden })); } catch (e) {} };
function trunkPlace(x, y) { // the chest lives outside the floor plan: a spot inside the room is pushed out through the nearest wall
  const m = Math.max(TRUNK.w, TRUNK.d) / 2 + 14;
  if (x > -m && x < ROOM.w + m && y > -m && y < ROOM.d + m) { const dl = x + m, dr = ROOM.w + m - x, db = y + m, dt = ROOM.d + m - y, k = Math.min(dl, dr, db, dt); if (k === dl) x = -m; else if (k === dr) x = ROOM.w + m; else if (k === db) y = -m; else y = ROOM.d + m; }
  TRUNK.x = Math.round(x); TRUNK.y = Math.round(y); trunkG.position.copy(toW(TRUNK.x, TRUNK.y, 0));
}
trunkPlace(TRUNK.x, TRUNK.y);
let trunkGrab = null; // a press on the lockbox: pulled, it moves; held still, it dumps everything; a click takes out the last thing put in
function trunkPress(e) {
  if (state.tool !== 'select' || !trunkG.visible) return false; setRay(e); if (!ray.intersectObject(trunkG, true).length) return false;
  const p = planeHit(e, 0) || { x: TRUNK.x, y: TRUNK.y }; trunkGrab = { x: e.clientX, y: e.clientY, off: { x: TRUNK.x - p.x, y: TRUNK.y - p.y }, moving: false, t: setTimeout(() => { if (trunkGrab && !trunkGrab.moving) { trunkGrab.dumped = true; lockboxDump(); } }, 700) };
  controls.enabled = false; return true;
}
window.addEventListener('pointermove', e => { if (!trunkGrab || trunkGrab.dumped) return; if (!trunkGrab.moving && Math.hypot(e.clientX - trunkGrab.x, e.clientY - trunkGrab.y) > 5) { trunkGrab.moving = true; clearTimeout(trunkGrab.t); stage.style.cursor = 'grabbing'; } if (trunkGrab.moving) { const p = planeHit(e, 0); if (p) trunkPlace(p.x + trunkGrab.off.x, p.y + trunkGrab.off.y); } });
window.addEventListener('pointerup', () => { if (!trunkGrab) return; const g = trunkGrab; trunkGrab = null; clearTimeout(g.t); controls.enabled = true; stage.style.cursor = '';
  if (g.moving) trunkSave(); else if (!g.dumped) { if (state.trunk.length) trunkUnpack(state.trunk.length - 1); else toast('The lockbox is empty'); } });
// a small picture of some objects, built loose (not in the room) and drawn off-screen
function looseThumb(items) {
  const S = 144; if (!thumbKit) { const sc = new THREE.Scene(); sc.background = new THREE.Color(0x2a2b33); sc.add(new THREE.HemisphereLight(0xffffff, 0x555560, 1.6)); const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(2, 3, 2.5); sc.add(dl);
    thumbKit = { sc, cam: new THREE.PerspectiveCamera(28, 1, 0.001, 1e6), rt: new THREE.WebGLRenderTarget(S, S), grp: new THREE.Group(), cv: document.createElement('canvas'), lut: Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * Math.pow(i / 255, 1 / 2.2))) }; sc.add(thumbKit.grp); thumbKit.cv.width = thumbKit.cv.height = S; }
  const T = thumbKit, hold = new THREE.Group(); T.grp.clear(); T.grp.add(hold); T.sc.environment = scene.environment; T.sc.environmentIntensity = 0.9; // so steel and gloss have something to reflect
  for (const o of items) { if (!BUILD[o.type]) continue; const g = new THREE.Group(), sl = slug(o.name);
    try { if (o.rep && modelTpl.has(o.rep)) modelInto(g, sl, modelTpl.get(o.rep), o, o.repUp || 0, o.repRot || 0, true); else BUILD[o.type](o, g, sl); } catch (e) { continue; }
    g.traverse(m => { if (m.isMesh && m.material && m.material.map && !m.userData.keepUV) boxUV(m.geometry, m.material.userData.texInches || 12); });
    g.position.copy(toW(o.x, o.y, o.z)); g.rotation.y = o.rot * D2R; hold.add(g); }
  const box = new THREE.Box3().setFromObject(hold); if (box.isEmpty()) { T.grp.clear(); return ''; }
  const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2, dist = r / Math.sin(14 * D2R) * 1.05;
  T.cam.near = dist / 100; T.cam.far = dist * 10; T.cam.position.set(c.x + dist * 0.55, c.y + dist * 0.3, c.z + dist * 0.78); T.cam.lookAt(c); T.cam.updateProjectionMatrix();
  const prev = R.getRenderTarget(), clip = R.localClippingEnabled, px = new Uint8Array(S * S * 4); R.localClippingEnabled = false; R.setRenderTarget(T.rt); R.render(T.sc, T.cam); R.readRenderTargetPixels(T.rt, 0, 0, S, S, px); R.setRenderTarget(prev); R.localClippingEnabled = clip;
  disposeTree(hold); T.grp.clear();
  const ctx = T.cv.getContext('2d'), im = ctx.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = ((S - 1 - y) * S + x) * 4, b = (y * S + x) * 4; im.data[b] = T.lut[px[a]]; im.data[b + 1] = T.lut[px[a + 1]]; im.data[b + 2] = T.lut[px[a + 2]]; im.data[b + 3] = 255; }
  ctx.putImageData(im, 0, 0); return T.cv.toDataURL('image/jpeg', 0.82);
}
function shrinkInto(list, then) { // what goes in the lockbox shrinks into it before it is gone
  const gs = list.map(o => objGroups.get(o.id)).filter(Boolean); if (!gs.length) return then();
  const to = objRoot.worldToLocal(trunkG.localToWorld(new THREE.Vector3(0, 12 * K, 0))), from = gs.map(g => [g.position.clone(), g.scale.clone()]), t0 = performance.now(), T = 380;
  trunkGulp++;
  (function step(now) { const k = Math.min(1, (now - t0) / T), e = k * k;
    gs.forEach((g, i) => { g.position.lerpVectors(from[i][0], to, e); g.scale.copy(from[i][1]).multiplyScalar(Math.max(0.02, 1 - e)); });
    if (k < 1) requestAnimationFrame(step); else { trunkGulp--; then(); } })(t0);
}
function trunkStash(list, home) { // list: the objects going in; home: where each was before it was picked up
  { const fixed = list.filter(o => ['wall', 'service'].includes(o.type)); if (fixed.length) { toast('Walls and hookup points are part of the room, so they stay out of the lockbox'); list = list.filter(o => !fixed.includes(o)); } }
  if (!list.length) return; shrinkInto(list, () => trunkStashNow(list, home));
}
function trunkStashNow(list, home) {
  const ids = new Set(list.map(o => o.id));
  const items = list.map(o => { const c = clone(o), h = home && home.get(o.id); if (h) { c.x = h.x; c.y = h.y; c.rot = h.rot; if (h.z !== undefined) c.z = h.z; } return c; });
  state.trunk.push(bundleOf(list, items));
  if (!trunkIsOpen() && onTrunkButton()) trunkOpen(); // thrown at the button: show it landing
  state.objects = state.objects.filter(o => !ids.has(o.id)); state.sel = null; state.partSel = null;
  syncAllObjects(); rebuildMeasures(); applyVisibility(); commit(); renderAll(); trunkUI(); toast(items.length === 1 ? items[0].name + ' is in the lockbox' : items.length + ' things are in the lockbox');
}
const bundleOf = (list, items = list.map(clone)) => ({ name: list.length > 1 && list[0].group ? list[0].group.split(SEP)[0] : list[0].name + (list.length > 1 ? ' + ' + (list.length - 1) + ' more' : ''), items });
// Pack and Dump: everything outside the Shell goes in the lockbox; everything in it comes out in groups beside it, outside the Shell
let lbOut = false; // true once dumped, so the button offers Pack next
const IN_SHELL = 12; // ponytail: a footprint centre within 12″ of the walls counts as in, so what sits in the wall stays; use the real wall outline if rooms stop being boxes
const inShell = o => o.x > -IN_SHELL && o.x < ROOM.w + IN_SHELL && o.y > -IN_SHELL && o.y < ROOM.d + IN_SHELL;
function lockboxPack() {
  const out = state.objects.filter(o => !o.locked && !['wall', 'service'].includes(o.type) && !inShell(o));
  lbOut = false; if (!out.length) { trunkUI(); toast('Everything is inside the Shell'); return; }
  shrinkInto(out, () => lockboxPackNow(out));
}
function lockboxPackNow(out) {
  const units = new Map(); for (const o of out) { const k = o.group ? gTop(o.group) : o.id; if (!units.has(k)) units.set(k, []); units.get(k).push(o); }
  for (const list of units.values()) state.trunk.push(bundleOf(list));
  const ids = new Set(out.map(o => o.id)); state.objects = state.objects.filter(o => !ids.has(o.id)); state.sel = null; state.partSel = null;
  syncAllObjects(); rebuildMeasures(); applyVisibility(); commit(); renderAll(); trunkUI(); toast(out.length === 1 ? out[0].name + ' is packed' : out.length + ' things are packed in the lockbox');
}
function lockboxDump() {
  if (!state.trunk.length) { toast('The lockbox is empty'); return; }
  // rows run along the wall the lockbox sits beyond, each row further out from the room, centred on the lockbox
  const ns = Math.abs((TRUNK.y - ROOM.d / 2) / ROOM.d) > Math.abs((TRUNK.x - ROOM.w / 2) / ROOM.w), s = Math.sign(ns ? TRUNK.y - ROOM.d / 2 : TRUNK.x - ROOM.w / 2) || 1;
  const G = 18, L = (ns ? ROOM.w : ROOM.d) + 96, rows = [], back = []; let row = null;
  for (const b of state.trunk.splice(0)) { const items = b.items.filter(o => BUILD[o.type]); if (!items.length) continue;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const o of items) { const r = (o.rot || 0) * D2R, c = Math.abs(Math.cos(r)), sn = Math.abs(Math.sin(r)), w = o.w || 12, d = o.d || 12, ex = (w * c + d * sn) / 2, ey = (w * sn + d * c) / 2; x0 = Math.min(x0, o.x - ex); x1 = Math.max(x1, o.x + ex); y0 = Math.min(y0, o.y - ey); y1 = Math.max(y1, o.y + ey); }
    const st = ns ? x1 - x0 : y1 - y0, sd = ns ? y1 - y0 : x1 - x0, u = { items, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, st };
    if (!row || (row.len + st > L && row.list.length)) rows.push(row = { len: 0, dep: 0, list: [] }); row.list.push(u); row.len += st + G; row.dep = Math.max(row.dep, sd); }
  let off = Math.max(TRUNK.w, TRUNK.d) / 2 + G; const tc = ns ? TRUNK.x : TRUNK.y, nc = ns ? TRUNK.y : TRUNK.x;
  for (const r of rows) { let a = tc - (r.len - G) / 2; const nm = nc + s * (off + r.dep / 2);
    for (const u of r.list) { const ct = a + u.st / 2, px = ns ? ct : nm, py = ns ? nm : ct;
      for (const o of u.items) { o.x = snapStep(o.x - u.cx + px); o.y = snapStep(o.y - u.cy + py); if (state.objects.some(x => x.id === o.id)) o.id = uid('o'); state.objects.push(o); back.push(o); }
      a += u.st + G; }
    off += r.dep + G; }
  lbOut = true; syncAllObjects(); applyVisibility(); commit(); renderAll(); trunkUI();
  const box = new THREE.Box3().expandByPoint(toW(0, 0, 0)).expandByPoint(toW(ROOM.w, ROOM.d, ROOM.h)); for (const o of back) { const g = objGroups.get(o.id); if (g) box.expandByObject(g); }
  flyTo(box, 1.05, 0); toast(back.length + ' things are out of the lockbox');
}
function gridReach() { // the floor grid fades out past the walls: far enough to take in anything standing outside
  let r = 110; for (const o of state.objects) { const e = Math.max(-o.x, o.x - ROOM.w, -o.y, o.y - ROOM.d) + Math.max(o.w || 0, o.d || 0) / 2 + 36; if (e > r) r = e; }
  r = Math.min(r, 1200); gridU.uReach.value = r; gFloor.scale.set((ROOM.w + 2 * r + 20) / (ROOM.w + 240), (ROOM.d + 2 * r + 20) / (ROOM.d + 240), 1);
}
function trunkUnpack(i, at) { // i: one bundle, or -1 for everything; at: put it here instead of where it was
  const out = i < 0 ? state.trunk.splice(0) : state.trunk.splice(i, 1), back = [];
  for (const b of out) { if (at && b.items.length) { const cx = b.items.reduce((a, o) => a + o.x, 0) / b.items.length, cy = b.items.reduce((a, o) => a + o.y, 0) / b.items.length; for (const o of b.items) { o.x = snapStep(o.x - cx + at.x); o.y = snapStep(o.y - cy + at.y); } }
    for (const o of b.items) { if (!BUILD[o.type]) continue; if (state.objects.some(x => x.id === o.id)) o.id = uid('o'); state.objects.push(o); back.push(o); } }
  if (!back.length) return; syncAllObjects(); applyVisibility(); state.sel = { kind: 'object', id: back[0].id }; commit(); renderAll(); trunkUI(); toast(at ? back[0].name + ' is out of the lockbox' : back.length === 1 ? back[0].name + ' is back where it was' : back.length + ' things are back where they were');
}
// The Deck and the Trunk are two panels: the Deck holds every kind of thing you can add, the Trunk holds what you put away.
// Both are made by cardPanel() and show the same card (trTile); each keeps its own view settings.
const cardP = { deck: null, trunk: null };
const cardShowKeys = kind => kind === 'deck' ? ['name', 'size', 'type', 'price', 'source'] : TR_INFO.map(q => q[0]);
function cardPanel(kind) {
  if (cardP[kind]) return cardP[kind];
  const deck = kind === 'deck', P = document.createElement('div'); P.id = deck ? 'dkPanel' : 'trPanel'; P.className = 'cardp elev-sm'; P.dataset.kind = kind; P.style.display = 'none';
  const pf = deck ? dkPref : trPref;
  P.innerHTML = `<div class="cph"><i class="ph ${deck ? 'ph-cards' : 'ph-lock-key'}"></i><b>${deck ? 'Laydown' : 'Lockbox'}</b><span class="spacer"></span><button class="hbtn cclose" title="Close"><i class="ph ph-x"></i></button></div>
    ${deck ? '<div class="cpbar"><input class="input cfind" placeholder="Find a card" autocomplete="off"></div>' : ''}
    <div class="trv"><label>View <select class="input cview"><option value="grid">Grid</option><option value="list">List</option></select></label><label class="csizel">Size <input type="range" class="csize" min="48" max="150" step="2"></label>
      <span class="cshow">Show ${TR_INFO.filter(([k]) => cardShowKeys(kind).includes(k)).map(([k, t]) => `<label><input type="checkbox" data-ti="${k}">${t}</label>`).join('')}</span></div><div class="clist"></div>
    ${deck ? '' : '<div class="cfoot"><button class="btn btn-secondary cstash" style="flex:1"><i class="ph ph-tray-arrow-down"></i><span>Store</span></button><button class="btn btn-secondary call" title="Unpack everything back where it was"><i class="ph ph-tray-arrow-up"></i></button></div>'}`;
  document.body.appendChild(P); cardP[kind] = P;
  if (deck) { const bm = $('#bModels'); if (bm) P.querySelector('.cpbar').appendChild(bm); }
  P.addEventListener('click', e => { if (e.target.closest('.cclose')) { cardClose(kind); return; }
    const li = e.target.closest('[data-li]'); if (li) { addFromLib(LIB[+li.dataset.li], null); return; }
    const mi = e.target.closest('[data-mi]'); if (mi) { addModel(mi.dataset.mi); return; }
    const u = e.target.closest('[data-un]'); if (u) { trunkUnpack(+u.dataset.un); return; }
    if (e.target.closest('.call')) trunkUnpack(-1); else if (e.target.closest('.cstash')) { const o = sel(); if (o && !o.locked) trunkStash(members(o)); } });
  P.addEventListener('input', e => { const t = e.target; if (t.classList.contains('cfind')) { trunkUI(); return; }
    if (t.classList.contains('cview')) pf.view = t.value; else if (t.classList.contains('csize')) pf.size = +t.value; else if (t.dataset.ti) pf.show[t.dataset.ti] = t.checked; else return; trPrefSave(); trunkUI(); });
  P.addEventListener('dragstart', e => { const li = e.target.closest('[data-li]'); if (li) { e.dataTransfer.setData('text/x-reno-lib', li.dataset.li); e.dataTransfer.effectAllowed = 'copy'; return; }
    const mi = e.target.closest('[data-mi]'); if (mi) { e.dataTransfer.setData('text/x-reno-model', mi.dataset.mi); e.dataTransfer.effectAllowed = 'copy'; return; }
    const u = e.target.closest('[data-un]'); if (!u) return; e.dataTransfer.setData('text/x-reno-trunk', u.dataset.un); e.dataTransfer.effectAllowed = 'move'; });
  return P;
}
// the Laydown (deck) and the Lockbox (trunk) live as cells in the right-hand dock
const CELL_OF = { deck: 'laydown', trunk: 'lockbox' };
const cardIsOpen = kind => cellOn(CELL_OF[kind]);
function cardClose(kind) { cellShow(CELL_OF[kind], false); }
function cardOpen(kind) { cardPanel(kind); cellShow(CELL_OF[kind], true); trunkUI(); }
let cardShow = null; // which lines the card being drawn shows: the drawing panel's own choice
function cardViewSync(P, pf) {
  const L = P.querySelector('.clist'); L.classList.toggle('list', pf.view === 'list'); L.style.setProperty('--ts', pf.size + 'px');
  P.querySelector('.cview').value = pf.view; P.querySelector('.csize').value = pf.size; P.querySelector('.csizel').style.display = pf.view === 'list' ? 'none' : '';
  P.querySelectorAll('[data-ti]').forEach(c => { c.checked = !!pf.show[c.dataset.ti]; }); cardShow = pf.show; return L;
}
function trunkUI() {
  const b = $('#bTrunk'); if (b) { const n = trunkCount(); b.querySelector('.cnt').textContent = n || ''; b.querySelector('.cnt').style.display = n ? '' : 'none'; b.classList.toggle('on', trunkIsOpen()); }
  const pd = $('#lbPD'); if (pd) { const dump = !!state.trunk.length && !lbOut; pd.innerHTML = `<i class="ph ${dump ? 'ph-tray-arrow-up' : 'ph-tray-arrow-down'}"></i>${dump ? 'Dump' : 'Pack'}`; pd.dataset.pd = dump ? 'dump' : 'pack'; pd.title = dump ? 'Dump: take everything out of the lockbox and lay it out in groups beside it, outside the Shell' : 'Pack: put everything outside the Shell into the lockbox'; }
  const bd = $('#bDeck'); if (bd) bd.classList.toggle('on', cardIsOpen('deck'));
  if (cardIsOpen('deck')) { const P = cardP.deck, L = cardViewSync(P, dkPref);
    const term = (P.querySelector('.cfind').value || '').trim().toLowerCase(), hit = n => !term || n.toLowerCase().includes(term), folders = [...new Set(deckModels.map(m => m.folder))];
    const part = isL => LIB.map((c, i) => hit(c.name) && (c.type === 'light') === isL ? deckCard(c, i) : '').join(''), cnt = isL => LIB.filter(c => hit(c.name) && (c.type === 'light') === isL).length, built = part(false), lit = part(true);
    L.innerHTML = (built ? `<div class="dhead">Built in · ${cnt(false)}</div>` + built : '') + (lit ? `<div class="dhead">Lights · ${cnt(true)}</div>` + lit : '') + folders.map(f => { const ms = deckModels.filter(m => m.folder === f && hit(m.name)); return ms.length ? `<div class="dhead">${esc(f)} · ${ms.length}</div>` + ms.map(deckModelCard).join('') : ''; }).join('') || '<p class="note" style="grid-column:1/-1">No card matches.</p>';
    if (!deckIO && 'IntersectionObserver' in window) deckIO = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { deckIO.unobserve(e.target); deckQ.push(e.target); deckPump(); } }, { root: null, rootMargin: '80px' });
    L.querySelectorAll('[data-mi]').forEach(t => { if (!deckPics.has('m:' + t.dataset.mi)) { if (deckIO) deckIO.observe(t); else { deckQ.push(t); deckPump(); } } }); }
  if (cardIsOpen('trunk')) { const P = cardP.trunk, L = cardViewSync(P, trPref), o = sel(), n = o ? members(o).length : 0;
    L.innerHTML = state.trunk.length ? state.trunk.map((t, i) => { let pic = trunkPics.get(t); if (pic === undefined) { try { pic = bpThumb(t.items); } catch (e) { console.warn(e); pic = ''; } trunkPics.set(t, pic); } return trTile(t, i, pic); }).join('')
      : '<p class="note" style="grid-column:1/-1;opacity:.5" title="Drag something onto the chest or onto the Lockbox button, or select something and press Store">Empty</p>';
    P.querySelector('.call').disabled = !state.trunk.length; const st = P.querySelector('.cstash'); st.disabled = !o || o.locked; st.querySelector('span').textContent = o ? o.name + (n > 1 ? ' +' + (n - 1) : '') : 'Store'; st.title = o ? 'Store ' + (n > 1 ? o.name + ' and its group' : o.name) + ' in the lockbox' : 'Select something to store it'; }
  cardShow = null;
}
function trunkOpen(mark) { trunkMark = Number.isInteger(mark) ? mark : -1; cardOpen('trunk'); }
const trunkPics = new WeakMap(); // pictures of what is stored, kept out of the saved layout
const deckPics = new Map(), deckDims = new Map(); let deckModels = [], deckIO = null, deckBusy = false; const deckQ = [];
async function deckRefresh() { try { deckModels = await modelIndex(); } catch (e) { deckModels = []; } if (cardIsOpen('deck')) trunkUI(); if (state.sel?.kind === 'object' && !INS.contains(document.activeElement)) renderInspector(); }
async function deckPump() { // blueprint pictures for model cards, a few at a time, only for cards that are on screen
  if (deckBusy) return; deckBusy = true;
  while (deckQ.length) { const t = deckQ.shift(), id = t.dataset.mi; if (!t.isConnected || deckPics.has('m:' + id)) continue;
    try { const tpl = await ensureModel(id), dm = modelInches(tpl, id); deckDims.set(id, dm); const pic = bpThumb([{ type: 'model', id: 'deckm', name: baseOf(id), src: id, x: 0, y: 0, z: 0, rot: 0, ...dm }]); deckPics.set('m:' + id, pic);
      if (t.isConnected) { const pc = t.querySelector('.pic'); pc.style.backgroundImage = `url(${pic})`; pc.textContent = ''; const inf = t.querySelector('.inf.sz'); if (inf) inf.textContent = `${fmt(dm.w)} × ${fmt(dm.d)} × ${fmt(dm.h)}`; } }
    catch (e) { deckPics.set('m:' + id, ''); if (t.isConnected) { t.querySelector('.pic').textContent = '?'; t.title = String(e && e.message || e); } }
    await new Promise(r => setTimeout(r, 0)); }
  deckBusy = false;
}
function deckModelCard(m) { const sh = cardShow || dkPref.show, pic = deckPics.get('m:' + m.id) || m.thumb || '', dm = deckDims.get(m.id), lines = [];
  if (sh.size) lines.push(`<span class="inf sz">${dm ? esc(`${fmt(dm.w)} × ${fmt(dm.d)} × ${fmt(dm.h)}`) : ''}</span>`); if (sh.type) lines.push('<span class="inf">3D model</span>'); if (sh.source) lines.push(`<span class="inf">${esc(m.folder)}</span>`);
  return `<button class="mtile" draggable="true" data-mi="${esc(m.id)}" title="${esc(m.name)} · click to add it at the centre of the view, or drag it into the room"><div class="pic"${pic ? ` style="background-image:url(${pic})"` : ''}>${pic ? '' : '…'}<i class="ph ph-cube ico"></i></div><div class="tx">${sh.name ? `<span>${esc(baseOf(m.name))}</span>` : ''}${lines.join('')}</div></button>`; }
function deckOpen() { cardOpen('deck'); deckRefresh(); }
const deckCard = (L, i) => { let pic = deckPics.get(i); if (pic === undefined) { try { const o = { ...L, id: 'deck' + i, x: 0, y: 0, z: 0, rot: 0 }; delete o.icon; pic = bpThumb([o]); } catch (e) { pic = ''; } deckPics.set(i, pic); } return trTile({ name: L.name, items: [L] }, i, pic, true); };
let trunkMark = -1;
const TR_INFO = [['name', 'Name'], ['size', 'Size'], ['type', 'Type'], ['count', 'Pieces'], ['price', 'Price'], ['source', 'Source']];
const trPref = { view: 'grid', size: 76, show: { name: true, size: true } }, dkPref = { view: 'grid', size: 76, show: { name: true, size: true } };
try { const v = JSON.parse(localStorage.getItem('reno-layout-editor:deck-view') || 'null'); if (v) Object.assign(dkPref, v); } catch (e) {}
try { const v = JSON.parse(localStorage.getItem('reno-layout-editor:trunk-view') || 'null'); if (v) Object.assign(trPref, v); } catch (e) {}
const trPrefSave = () => { try { localStorage.setItem('reno-layout-editor:trunk-view', JSON.stringify(trPref)); localStorage.setItem('reno-layout-editor:deck-view', JSON.stringify(dkPref)); } catch (e) {} };
function trTile(t, i, pic, deck) { // one card: a stored bundle, or a kind of thing from the deck; its picture and the lines chosen in Show
  const it = t.items, f = it[0] || {}, sh = cardShow || trPref.show, lines = [];
  if (sh.size && it.length === 1) lines.push(`${fmt(f.w)} × ${fmt(f.d)} × ${fmt(f.h)}`);
  if (sh.type) lines.push((LIB.find(l => l.type === f.type) || {}).name || f.type);
  if (sh.count && it.length > 1) lines.push(it.length + ' pieces');
  if (sh.price) { const ps = it.map(o => { migrateNotes(o); const bp = (o._notes || []).find(n => n.type === 'budget'); return bp?.price; }).filter(Boolean); if (ps.length) lines.push(ps.join(' + ')); }
  if (sh.source) { const so = it.map(o => { const bp = (o._notes || []).find(n => n.type === 'budget'); return bp?.source; }).filter(Boolean); if (so.length) lines.push(so[0] + (so.length > 1 ? ' …' : '')); }
  if (deck) { const ic = f.icon || ''; return `<button class="mtile" draggable="true" data-li="${i}" title="${esc(t.name)} · click to add one at the centre of the view, or drag it into the room"><div class="pic" style="background-image:url(${pic})">${ic ? `<i class="ph ${ic} ico"></i>` : ''}</div><div class="tx">${sh.name ? `<span>${esc(t.name)}</span>` : ''}${lines.map(l => `<span class="inf">${esc(l)}</span>`).join('')}</div></button>`; }
  const ic = f.icon || (LIB.find(l => l.type === f.type && (!l.svc || l.svc === f.svc)) || {}).icon || (f.type === 'model' ? 'ph-cube' : ''); return `<button class="mtile${i === trunkMark ? ' hl' : ''}" draggable="true" data-un="${i}" title="${esc(t.name)} · click to put it back where it was, or drag it into the room"><div class="pic" style="background-image:url(${pic})">${ic ? `<i class="ph ${ic} ico"></i>` : ''}</div><div class="tx">${sh.name ? `<span>${esc(t.name)}</span>` : ''}${lines.map(l => `<span class="inf">${esc(l)}</span>`).join('')}</div></button>`;
}
function trunkFocus() { flyTo(new THREE.Box3().setFromObject(trunkG), 1.6, 0.3); trunkOpen(); } // frame the chest itself
function flyTo(box, k, pad) { // swing the free camera round to frame a box, from the current side and a little above
  const c = box.getCenter(new THREE.Vector3()), r = box.getBoundingSphere(new THREE.Sphere()).radius;
  if (state.view !== 'persp') setView('persp'); const dir = persp.position.clone().sub(controls.target).normalize(); dir.y = Math.max(dir.y, 0.45); dir.normalize();
  tween = { t0: performance.now(), p0: persp.position.clone(), p1: c.clone().add(dir.multiplyScalar(r / Math.tan(persp.fov * D2R / 2) * k + pad)), q0: controls.target.clone(), q1: c };
}
let bpKit = null;
function bpThumb(items) { // a small blueprint of what is stored: blue fill, white edges, seen from its front and a little above. Plain rasterised, never traced.
  const S = 160; if (!bpKit) { const sc = new THREE.Scene(); sc.background = new THREE.Color(0x0f3466); bpKit = { sc, cam: new THREE.PerspectiveCamera(22, 1, 0.001, 1e6), rt: new THREE.WebGLRenderTarget(S, S, { samples: 4 }), cv: document.createElement('canvas'),
    fill: new THREE.MeshBasicMaterial({ color: 0x2360b0, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide }), glass: new THREE.MeshBasicMaterial({ color: 0x6f9fd6, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }), ink: new THREE.LineBasicMaterial({ color: 0xffffff }) }; bpKit.cv.width = bpKit.cv.height = S; }
  const T = bpKit, hold = new THREE.Group(), first = items[0]; if (!first) return '';
  for (const o of items) { if (!BUILD[o.type]) continue; const g = new THREE.Group(), sl = slug(o.name);
    try { if (o.rep && modelTpl.has(o.rep)) modelInto(g, sl, modelTpl.get(o.rep), o, o.repUp || 0, o.repRot || 0, true); else BUILD[o.type](o, g, sl); } catch (e) { continue; }
    g.position.copy(toW(o.x - first.x, o.y - first.y, (o.z || 0) - (first.z || 0))); g.rotation.y = (o.rot - first.rot) * D2R; hold.add(g); }
  const lines = []; hold.updateMatrixWorld(true);
  hold.traverse(m => { if (!m.isMesh || !m.geometry) return; const src = Array.isArray(m.material) ? m.material[0] : m.material; m.material = src && src.transparent && src.opacity < 0.9 ? T.glass : T.fill;
    const ln = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 38), T.ink); m.add(ln); lines.push(ln); });
  T.sc.add(hold); hold.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(hold); if (box.isEmpty()) { T.sc.remove(hold); return ''; }
  const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2, dist = r / Math.sin(11 * D2R) * 1.04;
  const fa = (FRONT_OFF[first.type] || 0) * D2R, front = new THREE.Vector3(-Math.sin(fa), 0, -Math.cos(fa)), side = new THREE.Vector3(front.z, 0, -front.x); // the front of the first piece; a touch to one side and from above so depth reads
  const dir = front.clone().multiplyScalar(Math.cos(14 * D2R)).add(side.multiplyScalar(0.26)).setY(Math.sin(14 * D2R)).normalize();
  T.cam.near = dist / 100; T.cam.far = dist * 10; T.cam.position.copy(c).addScaledVector(dir, dist); T.cam.lookAt(c); T.cam.updateProjectionMatrix();
  const prev = R.getRenderTarget(), clip = R.localClippingEnabled, px = new Uint8Array(S * S * 4); R.localClippingEnabled = false; R.setRenderTarget(T.rt); R.render(T.sc, T.cam); R.readRenderTargetPixels(T.rt, 0, 0, S, S, px); R.setRenderTarget(prev); R.localClippingEnabled = clip;
  T.sc.remove(hold); for (const l of lines) l.geometry.dispose(); hold.traverse(m => { if (m.isMesh && m.geometry) m.geometry.dispose(); });
  const ctx = T.cv.getContext('2d'), im = ctx.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = ((S - 1 - y) * S + x) * 4, b = (y * S + x) * 4; im.data[b] = px[a]; im.data[b + 1] = px[a + 1]; im.data[b + 2] = px[a + 2]; im.data[b + 3] = 255; }
  ctx.putImageData(im, 0, 0); return T.cv.toDataURL('image/png');
}
const trunkClose = () => cardClose('trunk');
const trunkIsOpen = () => cardIsOpen('trunk');
function trunkFrame() { // lid: wide open while something is held over it or the list is open, ajar when it holds something, shut when empty
  trunkG.visible = !trunkPref.hidden && state.view !== 'front' && state.view !== 'side';
  trunkHot = !!(drag && drag.kind === 'move' && overTrunk(drag.o)); const b = $('#bTrunk'); if (b) b.classList.toggle('hot', trunkHot && onTrunkButton());
  const want = trunkHot || trunkGulp || trunkIsOpen() ? -1.25 : trunkCount() ? -0.3 : 0; trunkLid.rotation.x += (want - trunkLid.rotation.x) * 0.2;
  if (trunkG.visible) lbl('trunk', toW(TRUNK.x, TRUNK.y, TRUNK.h + 12), trunkGrab && trunkGrab.moving ? 'Moving the lockbox' : trunkHot ? 'Drop to store' : trunkCount() ? 'Lockbox · ' + trunkCount() : 'Lockbox', trunkHot ? 'acc' : 'clr');
}
function initTheme() { // every control in the app drawn in the app's own colours: scrollbars like the sliders, dark checks, themed dropdowns
  if (document.getElementById('m00vTheme')) return; const css = document.createElement('style'); css.id = 'm00vTheme';
  const caret = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 256 256'%3E%3Cpath fill='%23a7a1db' d='M213.66 101.66l-80 80a8 8 0 0 1-11.32 0l-80-80a8 8 0 0 1 11.32-11.32L128 164.69l74.34-74.35a8 8 0 0 1 11.32 11.32Z'/%3E%3C/svg%3E")`;
  const tick = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 256 256'%3E%3Cpath fill='%23161826' d='M229.66 77.66l-128 128a8 8 0 0 1-11.32 0l-56-56a8 8 0 0 1 11.32-11.32L96 188.69 218.34 66.34a8 8 0 0 1 11.32 11.32Z'/%3E%3C/svg%3E")`;
  css.textContent = `
    :root { color-scheme: dark; --m-line: color-mix(in srgb, var(--color-text, #e9e9ed) 16%, transparent); --m-well: color-mix(in srgb, var(--color-bg, #161826) 70%, black); }
    /* scrollbars: a thin slider track with the accent thumb */
    * { scrollbar-width: thin; scrollbar-color: var(--color-accent-700, #5d5294) transparent; }
    ::-webkit-scrollbar { width: 8px; height: 8px; } ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-track:vertical { background: linear-gradient(90deg, transparent 3px, var(--m-line) 3px, var(--m-line) 5px, transparent 5px); }
    ::-webkit-scrollbar-track:horizontal { background: linear-gradient(0deg, transparent 3px, var(--m-line) 3px, var(--m-line) 5px, transparent 5px); }
    ::-webkit-scrollbar-thumb { background: var(--color-accent-700, #5d5294); border-radius: 8px; border: 1px solid var(--color-bg, #161826); }
    ::-webkit-scrollbar-thumb:hover { background: var(--color-accent, #9184d9); } ::-webkit-scrollbar-corner { background: transparent; }
    /* sliders: same track and thumb everywhere */
    input[type=range] { -webkit-appearance: none; appearance: none; background: transparent; height: 16px; cursor: pointer; --p: 50%; }
    input[type=range]::-webkit-slider-runnable-track { height: 4px; border-radius: 4px; background: linear-gradient(90deg, var(--color-accent, #9184d9) var(--p), var(--m-line) var(--p)); }
    input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; margin-top: -5px; border-radius: 50%; background: var(--color-accent, #9184d9); border: 2px solid var(--color-bg, #161826); box-shadow: 0 0 0 1px var(--color-accent, #9184d9); }
    input[type=range]::-moz-range-track { height: 4px; border-radius: 4px; background: var(--m-line); } input[type=range]::-moz-range-progress { height: 4px; border-radius: 4px; background: var(--color-accent, #9184d9); }
    input[type=range]::-moz-range-thumb { width: 12px; height: 12px; border-radius: 50%; background: var(--color-accent, #9184d9); border: 2px solid var(--color-bg, #161826); }
    /* checkboxes and radios: dark wells, accent when on */
    input[type=checkbox], input[type=radio] { -webkit-appearance: none; appearance: none; flex: none; width: 14px; height: 14px; margin: 0; border: 1.5px solid color-mix(in srgb, var(--color-text, #e9e9ed) 35%, transparent); background: var(--m-well); border-radius: 3px; cursor: pointer; display: inline-grid; place-content: center; vertical-align: -2px; transition: background .12s, border-color .12s; }
    input[type=radio] { border-radius: 50%; }
    input[type=checkbox]:hover, input[type=radio]:hover { border-color: var(--color-accent, #9184d9); }
    input[type=checkbox]:checked { background: var(--color-accent, #9184d9) ${tick} center / 11px no-repeat; border-color: var(--color-accent, #9184d9); }
    input[type=radio]:checked { border-color: var(--color-accent, #9184d9); box-shadow: inset 0 0 0 3px var(--m-well), inset 0 0 0 8px var(--color-accent, #9184d9); }
    input[type=checkbox]:disabled, input[type=radio]:disabled { opacity: .4; cursor: default; }
    /* dropdowns */
    select, select.input { -webkit-appearance: none; appearance: none; background: var(--color-surface, #232532) ${caret} right 6px center / 12px no-repeat; color: var(--color-text, #e9e9ed); border: 1px solid var(--m-line); border-radius: 6px; padding: 3px 22px 3px 8px; font: inherit; cursor: pointer; }
    select:hover { border-color: color-mix(in srgb, var(--color-accent, #9184d9) 60%, transparent); } select:focus-visible { border-color: var(--color-accent, #9184d9); outline: none; }
    select option, select optgroup { background: var(--color-surface, #232532); color: var(--color-text, #e9e9ed); }
    /* colour wells and file pickers */
    input[type=color] { -webkit-appearance: none; appearance: none; padding: 2px; border: 1px solid var(--m-line); border-radius: 6px; background: var(--m-well); cursor: pointer; min-height: 24px; }
    input[type=color]::-webkit-color-swatch-wrapper { padding: 0; } input[type=color]::-webkit-color-swatch { border: none; border-radius: 4px; } input[type=color]::-moz-color-swatch { border: none; border-radius: 4px; }
    input[type=file]::file-selector-button { font: inherit; color: var(--color-text, #e9e9ed); background: var(--color-surface, #232532); border: 1px solid var(--m-line); border-radius: 6px; padding: 3px 10px; margin-right: 8px; cursor: pointer; }
    /* small icon buttons anywhere (close, remove, header actions) */
    .hbtn { all: unset; display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 5px; cursor: pointer; color: color-mix(in srgb, var(--color-text, #e9e9ed) 70%, transparent); }
    .hbtn:hover { background: color-mix(in srgb, var(--color-accent, #9184d9) 16%, transparent); color: var(--color-accent-300, #d2cefd); } .hbtn:focus-visible { outline: 2px solid var(--color-accent, #9184d9); }
    /* the card panels */
    .cardp .cph { display: flex; align-items: center; gap: 8px; margin: 0 0 8px; font-size: 13px; } .cardp .cph > i { font-size: 16px; color: var(--color-accent-300, #d2cefd); }
    .cardp .cpsub { font-size: 11px; opacity: .5; } .cardp .cpbar { display: flex; gap: 6px; margin: 0 0 8px; } .cardp .cpbar .input { flex: 1; min-width: 0; }
    .cardp .cshow { flex-basis: 100%; display: flex; flex-wrap: wrap; gap: 4px 10px; } .cardp .cfoot { display: flex; gap: 6px; margin-top: 10px; }
    #dkPanel { width: 440px; } #dkPanel .clist { max-height: 62vh; }
    #lightRows .lhead, #styLights .lhead { display: flex; align-items: center; gap: 2px; } #lightRows .lhead .hbtn, #styLights .lhead .hbtn { width: auto; padding: 0 4px; }
    #lightRows .lrow, #styLightRows .lrow { display: grid; grid-template-columns: 16px minmax(0, 1fr) 26px 72px auto; gap: 6px; align-items: center; margin-top: 5px; } #lightRows .lrow > i, #styLightRows .lrow > i { opacity: .7; }
    #lightRows .lrow .chk, #styLightRows .lrow .chk { min-width: 0; } #lightRows .lrow .chk span, #styLightRows .lrow .chk span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } #lightRows input[type=color], #styLightRows input[type=color] { width: 26px; height: 22px; min-height: 0; }
    #vList .vrow { display: grid; grid-template-columns: 22px minmax(0, 1fr) 22px; gap: 4px; align-items: center; margin-top: 4px; } #vList .vrow .input { padding: 3px 6px; font-size: 12px; }
    #studyBox { border-left: 2px solid color-mix(in srgb, var(--color-accent, #9184d9) 40%, transparent); padding-left: 8px; margin-left: 6px; } #studyBox .btnrow .btn.on, .hbtn.on { color: var(--color-accent-300, #d2cefd); background: color-mix(in srgb, var(--color-accent, #9184d9) 18%, transparent); }
    #dofBox .lhead { display: flex; align-items: center; }
    /* type icon on every card: a chip in the corner of the picture */
    .mtile .pic .ico { position: absolute; top: 4px; left: 4px; right: auto; bottom: auto; width: 20px; height: 20px; display: grid; place-items: center; font-size: 13px; opacity: 1; border-radius: 5px; color: var(--color-accent-200, #e7e5fe); background: color-mix(in srgb, var(--color-bg, #161826) 72%, transparent); border: 1px solid color-mix(in srgb, var(--color-accent, #9184d9) 45%, transparent); text-shadow: none; }
    .cardp .clist.list .mtile .pic .ico { top: 50%; left: 50%; transform: translate(-50%, -50%); width: 18px; height: 18px; font-size: 12px; }
  `; document.head.appendChild(css);
  const fill = r => { const lo = +r.min || 0, hi = +r.max || 100, v = +r.value; r.style.setProperty('--p', ((v - lo) / ((hi - lo) || 1) * 100) + '%'); };
  document.addEventListener('input', e => { if (e.target.type === 'range') fill(e.target); }, true);
  const all = () => document.querySelectorAll('input[type=range]').forEach(fill); all();
  setInterval(all, 1500); // values set from code don't fire input
}
try { initTheme(); document.querySelectorAll('button').forEach(bt => { if (bt.textContent.trim() === 'Close' && !bt.querySelector('i')) { bt.className = 'hbtn'; bt.title = 'Close'; bt.innerHTML = '<i class="ph ph-x"></i>'; } }); } catch (e) { console.warn('Theme unavailable:', e); }
function initTrunk() {
  sceneRev++;
  const css = document.createElement('style'); css.textContent = `#bTrunk { position: relative; } #bTrunk .cnt { position: absolute; right: -4px; top: -4px; min-width: 15px; height: 15px; padding: 0 3px; border-radius: 8px; background: var(--color-accent, #8f7cf6); color: #fff; font-size: 10px; line-height: 15px; text-align: center; }
    #bTrunk.hot { outline: 2px solid var(--color-accent, #8f7cf6); outline-offset: 2px; transform: scale(1.15); }
    .cardp { position: fixed; z-index: 30; width: 372px; max-width: 92vw; padding: 12px; border-radius: 12px; background: var(--color-surface, #23242c); border: 1px solid var(--color-border, #3a3b46); color: inherit; font-size: 12px; }
    .cardp .clist { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--ts, 76px), 1fr)); gap: 6px; max-height: 52vh; overflow: auto; }
    .cardp .clist.list { grid-template-columns: 1fr; gap: 2px; } .cardp .mtile.hl { border-color: var(--color-accent, #8f7cf6); box-shadow: 0 0 0 2px var(--color-accent, #8f7cf6); }
    .cardp .clist.list .mtile { flex-direction: row; align-items: center; text-align: left; padding: 3px 6px; gap: 8px; } .cardp .clist.list .pic { width: 34px; flex: none; }
    .note-entry { border: 1px solid var(--color-border, #3a3b46); border-radius: 6px; padding: 6px 8px; margin: 4px 0; }
    .note-h { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; margin-bottom: 4px; } .note-h .hbtn { margin-left: auto; opacity: .5; } .note-h .hbtn:hover { opacity: 1; color: #f66; }
    .cnt-badge { display: inline-block; min-width: 16px; height: 16px; line-height: 16px; text-align: center; font-size: 10px; border-radius: 8px; background: var(--color-accent, #8f7cf6); color: #fff; padding: 0 4px; vertical-align: middle; }
    .note-add { border-radius: 4px; background: transparent; border: 1px solid var(--color-border, #3a3b46); color: inherit; cursor: pointer; }
    .cardp .mtile .pic { background-color: #0f3466; position: relative; } .cardp .clist.list .cardp [data-tab] { flex: 1; justify-content: center; } .cardp .dhead { grid-column: 1 / -1; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; opacity: .6; margin: 8px 0 0; } .cardp .clist.list .dhead { margin: 6px 0 2px; } .cardp [data-tab].on { border-color: var(--color-accent); color: var(--color-accent-300); } .cardp .mtile .inf { opacity: .62; font-size: 10px; } .cardp .mtile > div.tx { display: flex; flex-direction: column; min-width: 0; } .cardp .mtile > div.tx span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .cardp .trv { display: flex; flex-wrap: wrap; gap: 6px 10px; align-items: center; margin: 0 0 8px; font-size: 11px; } .cardp .trv label { display: inline-flex; gap: 4px; align-items: center; }
    .cardp .trv select, .cardp .trv input[type=range] { font: inherit; } .cardp .trv input[type=range] { width: 84px; }
    #trMenu { position: fixed; z-index: 40; padding: 4px; border-radius: 8px; background: var(--color-surface, #23242c); border: 1px solid var(--color-border, #3a3b46); display: flex; flex-direction: column; min-width: 200px; }
    #trMenu button { all: unset; padding: 6px 10px; border-radius: 5px; cursor: pointer; font-size: 12px; color: inherit; } #trMenu button:hover { background: rgba(255,255,255,.08); }`; document.head.appendChild(css);
  $('#bLayouts').insertAdjacentHTML('beforebegin', '<button class="tb icon" id="bTrunk" title="Lockbox: click to see what is stored, drag objects onto it to store them. Right-click for show and hide."><i class="ph ph-lock-key"></i><span class="cnt" style="display:none"></span></button>');
  const b = $('#bTrunk'); b.addEventListener('click', () => trunkIsOpen() ? trunkClose() : trunkOpen());
  b.addEventListener('contextmenu', e => { e.preventDefault(); const old = $('#trMenu'); if (old) old.remove(); const m = document.createElement('div'); m.id = 'trMenu';
    m.innerHTML = `<button data-m="vis">${trunkPref.hidden ? 'Show the lockbox beside the room' : 'Hide the lockbox beside the room'}</button><button data-m="home">Put the lockbox back by the hall wall</button><button data-m="open">${trunkIsOpen() ? 'Hide the contents' : 'Show the contents'}</button>`;
    m.style.top = (e.clientY + 6) + 'px'; m.style.left = Math.min(e.clientX, window.innerWidth - 220) + 'px'; document.body.appendChild(m);
    const off = ev => { if (!m.contains(ev.target)) { m.remove(); window.removeEventListener('pointerdown', off, true); } }; setTimeout(() => window.addEventListener('pointerdown', off, true), 0);
    m.addEventListener('click', ev => { const k = ev.target.dataset.m; if (k === 'vis') { trunkPref.hidden = !trunkPref.hidden; trunkSave(); } else if (k === 'home') { trunkPref.hidden = false; trunkPlace(ROOM.w + 44, 104); trunkSave(); } else if (k === 'open') { trunkIsOpen() ? trunkClose() : trunkOpen(); } m.remove(); window.removeEventListener('pointerdown', off, true); }); });
  trunkUI();
}

function rayFrame() {
  if (rt.on && rt.live && rz.app && !rz.failed) { try { rzFrame(); } catch (e) { console.warn('Live ray tracing stopped:', e); rz.failed = true; } return; }
  if (rt.on && rt.live && rz.failed) { rt.live = false; if (rz.box) rz.box.style.opacity = 0; rz.shown = false; toast('Falling back to the slower ray tracer'); $('#tRay').click(); $('#tRay').click(); return; }
  if (!rt.on || !rt.pt) return;
  try {
    // moving or editing something in the room drops back to the normal view until it has been still for a moment; then the room is read again
    let hsh = 0; for (const g of objGroups.values()) hsh += g.position.x * 1.37 + g.position.y * 2.11 + g.position.z * 3.07 + g.rotation.y * 5.3 + (g.visible ? 0.5 : 0);
    if (rt.hsh !== undefined && Math.abs(hsh - rt.hsh) > 1e-7) { rt.hold = performance.now() + 350; rt.built = -1; } rt.hsh = hsh;
    if (performance.now() < rt.hold) { rt.tag.textContent = 'Ray tracing · waiting for the room to settle'; return; }
    const vis = [...nodes.values()].map(n => n.obj.visible ? 1 : 0).join('');
    if (rt.built !== sceneRev || vis !== rt.vis) { rt.tag.textContent = 'Ray tracing · reading the room…'; rayBuild(vis); return; }
    const c = cam(); if (c !== rt.camObj) { rt.pt.setCamera(c); rt.camObj = c; }
    c.updateMatrixWorld(); const sig = c.matrixWorld.elements.map(v => v.toFixed(5)).join() + '|' + c.projectionMatrix.elements[0].toFixed(5) + '|' + c.projectionMatrix.elements[5].toFixed(5) + '|' + R.domElement.width + 'x' + R.domElement.height;
    const dd = cam_.dof, fd = dofFocus(c);
    const dsig = dd.on ? [fd.toFixed(4), cam_.fstop(), dd.blades].join() : 'off';
    if (sig !== rt.camSig || dsig !== rt.dofSig) { rt.camSig = sig; rt.dofSig = dsig; rt.pt.updateCamera();
      for (const ptr of [rt.pt._pathTracer, rt.pt._lowResPathTracer]) { const pc = ptr && ptr.material && ptr.material.physicalCamera; if (!pc) continue; if (dd.on && fd > 0) { pc.bokehSize = c.getFocalLength() / cam_.fstop(); pc.focusDistance = fd; pc.apertureBlades = dd.blades; pc.apertureRotation = 0; pc.anamorphicRatio = 1; } else pc.bokehSize = 0; }
      rt.still = performance.now() + 220; }
    if (performance.now() < rt.still) { rt.tag.textContent = 'Ray tracing · resumes when the view is still'; return; } // one pass per frame is speckle, so the normal view shows while the camera moves
    rt.pt.renderSample(); rt.tag.textContent = 'Ray tracing · ' + Math.floor(rt.pt.samples) + ' passes';
  } catch (e) { console.warn('Ray tracing stopped:', e); rt.on = false; $('#tRay').classList.remove('on'); rt.tag.style.display = 'none'; toast('Ray tracing stopped: ' + (e && e.message || e)); }
}
$('#tSnap').insertAdjacentHTML('afterend', '<button class="tb" id="tRay" title="Ray-traced view: real bounced light, reflections and soft shadows. Sharpens while the view is still."><i class="ph ph-aperture"></i><span class="tl">Ray trace</span></button>');
$('#tRay').addEventListener('click', async () => {
  if (rt.on) { rt.on = false; $('#tRay').classList.remove('on'); rt.tag.style.display = 'none'; if (rz.box) { rz.box.style.opacity = 0; rz.shown = false; } if (rz.app) { try { rz.app.pause(); } catch (e) {} } return; }
  if (!rt.tag) { rt.tag = document.createElement('div'); rt.tag.style.cssText = 'position:absolute;right:12px;top:10px;padding:3px 10px;border-radius:999px;font-size:11px;background:rgba(20,20,26,.72);color:#fff;pointer-events:none'; $('#stagewrap').appendChild(rt.tag);
  }
  rt.tag.style.display = ''; rt.tag.textContent = 'Ray tracing · starting…';
  if (!rz.failed && !rt.noLive) { // the real-time tracer first; the slower one below is the fallback where WebGPU is missing
    try { if (!rz.app) await rzStart(); else { try { rz.app.resume(); } catch (e) {} } rz.sig = ''; rt.live = true; rt.on = true; $('#tRay').classList.add('on'); return; }
    catch (e) { console.warn('Live ray tracing unavailable:', e); rz.failed = true; rt.live = false; toast('No real-time ray tracing here (' + (e && e.message || e) + '); using the slower one'); }
  }
  try {
    if (!rt.pt) { const lib = await import(new URL('../vendor/pathtracer/pathtracer.js', import.meta.url).href);
      const pt = new lib.WebGLPathTracer(R); pt.rasterizeScene = false; pt.bounces = 6; pt.filterGlossyFactor = 0.5; pt.minSamples = 1; pt.renderDelay = 0; pt.fadeDuration = 0; pt.tiles.set(1, 1);
      // an edge-keeping blur over the first few dozen passes, strongest on the very first, so a moving view reads as a soft picture instead of speckle; it fades out as real detail arrives
      const dn = new lib.DenoiseMaterial(); let dq = null;
      pt.renderToCanvasCallback = (target, renderer, quad) => { const n = pt.samples, ac = renderer.autoClear; renderer.autoClear = false;
        if (n < 40) { if (!dq) dq = new quad.constructor(dn); const k = Math.max(0, 1 - n / 40); dn.map = target.texture; dn.sigma = 2 + 6 * k; dn.kSigma = 1.3; dn.threshold = 0.05 + 0.6 * k * k; dn.opacity = quad.material.opacity; dq.render(renderer); }
        else quad.render(renderer);
        renderer.autoClear = ac; }; pt.renderScale = Math.min(1, 1.25 / R.getPixelRatio());
      const sky = new lib.GradientEquirectTexture(); sky.topColor.set(0xe9f1fb); sky.bottomColor.set(0x9da2a8); sky.update(); rt.sky = sky; rt.pt = pt; }
    rt.built = -1; rt.on = true; $('#tRay').classList.add('on');
  } catch (e) { console.warn('Ray tracing unavailable:', e); rt.tag.style.display = 'none'; toast('Ray tracing could not start here: ' + (e && e.message || e)); }
});
{ const after = stage.onAfterRender; stage.onAfterRender = () => { if (after) after(); rayFrame(); }; }

// ---------- ray marching: the room as signed distance shapes ----------
// Every visible piece becomes a box, cylinder or ball the size of its bounds, turned the way it is turned. Each thing's pieces are fenced by one box,
// so a ray only looks among the pieces of things it comes near. The section cuts slice the shapes, so cut faces come out solid instead of hollow.
// Sun or key light with soft shadows, ambient occlusion, and glass that tints and reflects what is behind it. It is an approximation: a model
// loaded from a file becomes one box. Drawn at half size while the view moves, full size once it is still.
const mar = { on: false, built: -1, n: 0, g: 0, P: null, G: null, rt: null, quad: null, blit: null, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tag: null, sig: '', full: '', still: 0, pass: false };
function marchBuild() {
  const P = [], Gs = [], v = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), M = new THREE.Matrix4(), F = new THREE.Matrix4(), T = new THREE.Matrix4(), c = new THREE.Vector3(), sz = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), corner = new THREE.Vector3();
  const shown = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  const tops = shdTops(); for (const t of tops) t.updateMatrixWorld(true);
  for (const top of tops) for (const unit of (top === trunkG ? [top] : top.children)) {
    const start = P.length / 20, lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = new THREE.Vector3(-1e9, -1e9, -1e9), shell = top === shellRoot ? 1 : 0;
    unit.traverse(m => { if (!m.isMesh || m.userData.shLayer || m.userData.styleLine || !m.geometry || !shown(m)) return;
      const mat = m.userData.shIn || m.userData.styleOrig || m.material; if (Array.isArray(mat) || mat.colorWrite === false || (mat.transparent && mat.opacity < 0.04)) return;
      const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const bb = g.boundingBox; if (bb.isEmpty()) return;
      bb.getCenter(c); bb.getSize(sz); M.copy(m.matrixWorld).multiply(T.makeTranslation(c.x, c.y, c.z)); M.decompose(v, q, s);
      const h = [Math.max(sz.x * Math.abs(s.x) / 2, 0.002), Math.max(sz.y * Math.abs(s.y) / 2, 0.002), Math.max(sz.z * Math.abs(s.z) / 2, 0.002)];
      F.compose(v, q, one); const e = F.clone().invert().elements; // world to the piece's own frame, without its scale: that is in the half sizes
      const type = /Cylinder|Cone|Lathe|Capsule/.test(g.type) ? 1 : /Sphere/.test(g.type) ? 2 : 0, col = mat.color || new THREE.Color(0.8, 0.8, 0.8), glass = mat.transparent && mat.opacity < 0.6 ? 1 : 0;
      P.push(e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13], e[2], e[6], e[10], e[14], h[0], h[1], h[2], type, col.r, col.g, col.b, glass);
      for (let i = 0; i < 8; i++) { corner.set(i & 1 ? h[0] : -h[0], i & 2 ? h[1] : -h[1], i & 4 ? h[2] : -h[2]).applyMatrix4(F); lo.min(corner); hi.max(corner); } });
    const n = P.length / 20 - start; if (!n) continue;
    Gs.push(lo.x - 0.01, lo.y - 0.01, lo.z - 0.01, start, hi.x + 0.01, hi.y + 0.01, hi.z + 0.01, shell ? -n : n); // a shell part's count is negative: shadows go through walls and ceiling
  }
  const tex = (a, w) => { const rows = Math.max(1, a.length / (w * 4)), d = new Float32Array(w * 4 * rows); d.set(a); const t = new THREE.DataTexture(d, w, rows, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
  if (mar.P) mar.P.dispose(); if (mar.G) mar.G.dispose(); mar.P = tex(P, 5); mar.G = tex(Gs, 2); mar.n = P.length / 20; mar.g = Gs.length / 8; mar.built = sceneRev;
}
function marchInit() {
  mar.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, // compiled as WebGL2 GLSL by three, so texelFetch is there
   
    uniforms: { P: { value: null }, G: { value: null }, nG: { value: 0 }, camW: { value: new THREE.Matrix4() }, projI: { value: new THREE.Matrix4() }, sunD: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Vector3(1, 1, 1) },
      skyC: { value: new THREE.Vector3(0.3, 0.32, 0.36) }, gndC: { value: new THREE.Vector3(0.18, 0.18, 0.2) }, bgA: { value: new THREE.Vector3() }, bgB: { value: new THREE.Vector3() }, cut: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, expo: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D P; uniform sampler2D G; uniform int nG; uniform mat4 camW; uniform mat4 projI; uniform vec3 sunD; uniform vec3 sunC; uniform vec3 skyC; uniform vec3 gndC; uniform vec3 bgA; uniform vec3 bgB; uniform vec4 cut[3]; uniform float expo;
      varying vec2 vUv; int hitId;
      float sdBox(vec3 p, vec3 b, float r) { vec3 q = abs(p) - (b - r); return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }
      float sdCyl(vec3 p, vec3 b) { vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(max(b.x, b.z), b.y); return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)); }
      float sdEll(vec3 p, vec3 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / max(k1, 1e-6); }
      float prim(int k, vec3 p) { vec4 a = texelFetch(P, ivec2(0, k), 0), b = texelFetch(P, ivec2(1, k), 0), c = texelFetch(P, ivec2(2, k), 0), h = texelFetch(P, ivec2(3, k), 0);
        vec3 q = vec3(dot(a.xyz, p) + a.w, dot(b.xyz, p) + b.w, dot(c.xyz, p) + c.w);
        return h.w < 0.5 ? sdBox(q, h.xyz, min(0.006, min(h.x, min(h.y, h.z)) * 0.5)) : h.w < 1.5 ? sdCyl(q, h.xyz) : sdEll(q, h.xyz); }
      // mode 0: everything; 1: not glass; 2: not glass and not the shell (for shadows)
      float map(vec3 p, int mode) { float d = 1e9; hitId = -2;
        for (int g = 0; g < 4096; g++) { if (g >= nG) break; vec4 lo = texelFetch(G, ivec2(0, g), 0), hi = texelFetch(G, ivec2(1, g), 0);
          if (mode == 2 && hi.w < 0.0) continue; float bd = length(max(max(lo.xyz - p, p - hi.xyz), 0.0)); if (bd > d) continue;
          int s = int(lo.w), n = int(abs(hi.w));
          for (int i = 0; i < 8192; i++) { if (i >= n) break; int k = s + i; if (mode > 0 && texelFetch(P, ivec2(4, k), 0).w > 0.5) continue; float pd = prim(k, p); if (pd < d) { d = pd; hitId = k; } } }
        for (int i = 0; i < 3; i++) d = max(d, -(dot(cut[i].xyz, p) + cut[i].w));
        float gd = p.y + 0.0005; if (gd < d) { d = gd; hitId = -1; } return d; }
      vec3 nrm(vec3 p, int mode) { const vec2 e = vec2(0.0007, -0.0007); return normalize(e.xyy * map(p + e.xyy, mode) + e.yyx * map(p + e.yyx, mode) + e.yxy * map(p + e.yxy, mode) + e.xxx * map(p + e.xxx, mode)); }
      float march(vec3 ro, vec3 rd, int mode, out int id) { float t = 0.0; id = -2;
        for (int i = 0; i < 140; i++) { float d = map(ro + rd * t, mode); if (d < 0.0004 * (1.0 + t)) { id = hitId; return t; } t += d; if (t > 60.0) break; } return -1.0; }
      float shadow(vec3 ro, vec3 rd) { float r = 1.0, t = 0.01; for (int i = 0; i < 40; i++) { float h = map(ro + rd * t, 2); r = min(r, 10.0 * h / t); t += clamp(h, 0.01, 0.4); if (r < 0.002 || t > 12.0) break; } return clamp(r, 0.0, 1.0); }
      float ao(vec3 p, vec3 n) { float o = 0.0, s = 1.0; for (int i = 1; i <= 5; i++) { float h = 0.012 * float(i * i); o += (h - map(p + n * h, 1)) * s; s *= 0.6; } return clamp(1.0 - 3.0 * o, 0.0, 1.0); }
      vec3 shade(vec3 p, vec3 rd, int id, vec3 n) { vec3 base = id < 0 ? gndC : texelFetch(P, ivec2(4, id), 0).rgb;
        float dif = max(dot(n, sunD), 0.0), sh = dif > 0.0 ? shadow(p + n * 0.002, sunD) : 0.0, oc = ao(p, n);
        vec3 hv = normalize(sunD - rd); float sp = pow(max(dot(n, hv), 0.0), 48.0) * 0.25;
        return base * (sunC * dif * sh + skyC * (0.55 + 0.45 * n.y) * oc + gndC * 0.2 * oc) + sunC * sp * sh; }
      void main() { vec2 ndc = vUv * 2.0 - 1.0; vec4 a = projI * vec4(ndc, -1.0, 1.0), b = projI * vec4(ndc, 1.0, 1.0); a /= a.w; b /= b.w;
        vec3 ro = (camW * vec4(a.xyz, 1.0)).xyz, rd = normalize((camW * vec4(b.xyz, 1.0)).xyz - ro), bg = mix(bgB, bgA, vUv.y), col = bg;
        int id; float t = march(ro, rd, 0, id);
        if (t >= 0.0) { vec3 p = ro + rd * t, n = nrm(p, 0);
          if (id >= 0 && texelFetch(P, ivec2(4, id), 0).w > 0.5) { // glass: what is behind it, tinted, with the sky in it at a glancing angle
            vec3 tint = texelFetch(P, ivec2(4, id), 0).rgb; float fr = 0.04 + 0.96 * pow(1.0 - abs(dot(n, rd)), 5.0); int id2; vec3 behind = bg;
            float t2 = march(p + rd * 0.004, rd, 1, id2); if (t2 >= 0.0) { vec3 p2 = p + rd * (0.004 + t2); behind = shade(p2, rd, id2, nrm(p2, 1)); }
            col = mix(behind * mix(vec3(1.0), tint, 0.3), skyC * 2.0, fr); }
          else col = shade(p, rd, id, n);
          col = mix(col, bg, smoothstep(25.0, 60.0, t)); }
        col *= expo; col = clamp(col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
        gl_FragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0); }` }));
  mar.quad.frustumCulled = false;
  mar.blit = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main() { gl_FragColor = texture2D(t, vUv); }' }));
  mar.blit.frustumCulled = false;
}
function marchFrame() {
  if (!mar.on) return;
  if (!mar.quad) marchInit(); if (mar.built !== sceneRev) marchBuild();
  const c = cam(); c.updateMatrixWorld(); const L = sun.visible && sun.intensity > 0 ? sun : key, u = mar.quad.material.uniforms;
  u.P.value = mar.P; u.G.value = mar.G; u.nG.value = mar.g; u.camW.value.copy(c.matrixWorld); u.projI.value.copy(c.projectionMatrixInverse);
  u.sunD.value.copy(L.position).sub(L.target.position).normalize(); u.sunC.value.set(L.color.r, L.color.g, L.color.b).multiplyScalar(Math.min(3, 0.9 * L.intensity));
  const bg = scene.background && scene.background.isColor ? scene.background : new THREE.Color(0x0f1020); u.bgA.value.set(bg.r, bg.g, bg.b).multiplyScalar(1.15); u.bgB.value.set(bg.r, bg.g, bg.b).multiplyScalar(0.8);
  CLIP.forEach((p, i) => u.cut.value[i].set(p.normal.x, p.normal.y, p.normal.z, Math.min(p.constant, 1e5))); u.expo.value = R.toneMappingExposure;
  const sig = c.matrixWorld.elements.map(x => x.toFixed(4)).join() + c.projectionMatrix.elements[0].toFixed(4) + '|' + sceneRev + '|' + CLIP.map(p => p.constant.toFixed(4)).join() + u.sunD.value.toArray().join(), now = performance.now();
  if (sig !== mar.sig) { mar.sig = sig; mar.still = now + 250; }
  const moving = now < mar.still, size = R.getDrawingBufferSize(new THREE.Vector2()), k = moving ? 0.5 : 1, w = Math.max(2, Math.round(size.x * k)), h = Math.max(2, Math.round(size.y * k));
  if (!(sig === mar.full && !moving)) { // still and already drawn at full size: just show it again
    if (!mar.rt || mar.rt.width !== w || mar.rt.height !== h) { if (mar.rt) mar.rt.dispose(); mar.rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); }
    R.setRenderTarget(mar.rt); R.render(mar.quad, mar.cam); R.setRenderTarget(null); mar.full = moving ? '' : sig; }
  const ac = R.autoClear; R.autoClear = false; mar.blit.material.uniforms.t.value = mar.rt.texture; R.render(mar.blit, mar.cam); R.autoClear = ac;
  mar.tag.textContent = 'Ray marching · ' + mar.n + ' shapes' + (moving ? '' : ' · sharp');
}
function marchSet(on) {
  mar.on = !!on; if (!mar.tag) { mar.tag = document.createElement('div'); mar.tag.style.cssText = 'position:absolute;right:12px;top:36px;padding:3px 10px;border-radius:999px;font-size:11px;background:rgba(20,20,26,.72);color:#fff;pointer-events:none'; $('#stagewrap').appendChild(mar.tag); }
  mar.tag.style.display = mar.on ? '' : 'none'; mar.sig = mar.full = ''; $('#tRay').classList.toggle('on', mar.on || !!rt.on);
}
function rayTraceToggle() { mar.pass = true; try { $('#tRay').click(); } finally { mar.pass = false; } } // the path tracer's own switch, past the March intercept
function rayWant(on, mode) { if (mode === 'march') { if (rt.on) rayTraceToggle(); marchSet(on); } else { marchSet(false); if (!!on !== !!rt.on) rayTraceToggle(); } }
{ const after = stage.onAfterRender; stage.onAfterRender = () => { if (after) after(); marchFrame(); }; }
toggle('#tTex', 'texOn', () => { syncAllObjects(); for (const id of Object.keys(state.shellMats)) applyNodeMat(id); renderInspector(); toast(state.texOn ? 'Textures on' : 'Textures off: colours and finishes only'); });
$('#tFrame').addEventListener('click', () => { focusSet(true); frameSelection(); });
$('#bUndo').addEventListener('click', undo); $('#bRedo').addEventListener('click', redo);
$('#viewMode').addEventListener('change', e => setViewMode(e.target.value));
$('#lightSeg').addEventListener('change', e => applyLight(e.target.value));
{ // one list of every light: the room's own three, then each light you placed; add more with the buttons
  const host = $('#lightSeg').closest('.field') || $('#lightSeg'); host.style.display = 'none';
  host.insertAdjacentHTML('afterend', '<div class="field" id="lightRows"></div>');
  $('#lightRows').addEventListener('input', e => {
    const l = e.target.dataset.l, f = e.target.dataset.f, id = e.target.dataset.lo;
    if (id) { const o = state.objects.find(q => q.id === id); if (!o) return; o[f] = f === 'lon' ? e.target.checked : f === 'lk' ? +e.target.value : e.target.value; lightSync(o); if (sel() === o) renderInspector(); return; }
    if (!l || !state.lights[l]) return;
    state.lights[l][f] = f === 'on' ? e.target.checked : f === 'k' ? parseFloat(e.target.value) : e.target.value;
    applyLights();
  });
  $('#lightRows').addEventListener('change', e => { if (e.target.dataset.lo) commit(); });
  $('#lightRows').addEventListener('click', e => { const ad = e.target.closest('[data-addl]'); if (ad) { const L = LIB.find(x => x.type === 'light' && x.kind === ad.dataset.addl); addFromLib(L, null); lightListUI(); return; }
    const go = e.target.closest('[data-gol]'); if (go) { state.sel = { kind: 'object', id: go.dataset.gol }; renderAll(); frameSelection(); } });
  // Style lights panel: event delegation wired up once the DOM exists
  document.addEventListener('input', e => { if (!e.target.closest('#styLightRows')) return;
    const l = e.target.dataset.l, f = e.target.dataset.f; if (!l || !state.lights[l]) return;
    state.lights[l][f] = f === 'on' ? e.target.checked : f === 'k' ? parseFloat(e.target.value) : e.target.value; applyLights();
  });
  lightListUI();
}
$('#unitSeg').addEventListener('change', e => { state.units = e.target.value; renderAll(); updCut(); });
$('#expo').addEventListener('input', e => R.toneMappingExposure = +e.target.value);
$('#snapStep').addEventListener('change', e => state.snap = +e.target.value);
$('#angStep').addEventListener('change', e => state.ang = +e.target.value);
$('#gridWalls').addEventListener('change', e => state.gridWalls = e.target.checked);
$('#clearDims').addEventListener('change', e => state.clearDims = e.target.checked);
function updCut() { // each cut keeps one side of a plane: below a height, or to one side across (X) or along (Y) the room; Flip keeps the other side
  let C; try { C = ui.cut; } catch (e) { return; } if (!C) return;
  const { x, y, z } = C;
  CUT.normal.set(0, z.f ? 1 : -1, 0); CUT.constant = !z.on ? 1e6 : (z.f ? -1 : 1) * z.v * K;
  CUTX.normal.set(x.f ? 1 : -1, 0, 0); CUTX.constant = !x.on ? 1e6 : (x.f ? -1 : 1) * (x.v - CX) * K;
  CUTY.normal.set(0, 0, y.f ? -1 : 1); CUTY.constant = !y.on ? 1e6 : (y.f ? -1 : 1) * (y.v - CY) * K;
  sceneRev++; if (updCut.ui) updCut.ui();
}
$('#cutH').addEventListener('input', updCut);
$('#bImport').addEventListener('click', () => $('#file').click());
$('#file').addEventListener('change', e => { if (e.target.files[0]) loadFile(e.target.files[0]); e.target.value = ''; });
// ---------- spike: photos -> MapAnything point cloud + SAM 3 objects, from the model server ----------
// ponytail: throwaway spike; per-view objects are merged on the server by label + box overlap only
function scanColor(by) {
  if (!scan || scan.inner.isMesh) return; const ca = scan.inner.geometry.attributes.color; if (!ca) return;
  const c = ca.array, n = scan.count, S = scan.seg, F = scan.conf; if (by !== 'object' || !scan.hl) scan.colorBy = by;
  const hue = id => { const h = (id * 0.618034) % 1, k = t => Math.max(0, Math.min(1, Math.abs(((h * 6 + t) % 6) - 3) - 1)); return [k(0), k(4), k(2)]; };
  for (let i = 0; i < n; i++) {
    let r, g, b; const o = i * 3;
    if (by === 'confidence' && F) { const t = F[i] / 255; r = (1 - t) ** 2; g = t * t; b = 0.02; }
    else if (by === 'object' && S) { const id = S[i]; if (!id || (scan.hl && id !== scan.hl)) { const m = scan.hl ? 0.06 : 0.03; r = g = b = m; if (scan.hl && scan.rgb) { r = scan.rgb[o] * 0.15; g = scan.rgb[o + 1] * 0.15; b = scan.rgb[o + 2] * 0.15; } } else [r, g, b] = hue(id); }
    else { r = scan.rgb[o]; g = scan.rgb[o + 1]; b = scan.rgb[o + 2]; }
    c[o] = r; c[o + 1] = g; c[o + 2] = b;
  }
  ca.needsUpdate = true;
}
function scanSegSizes() { // each object's extent along the room's axes, in inches, as the scan sits now (2nd to 98th percentile)
  const S = scan.seg, pos = scan.inner.geometry.attributes.position, mw = scan.inner.matrixWorld, v = new THREE.Vector3(), acc = new Map();
  scan.obj.updateMatrixWorld(true);
  for (const s of scan.segs) acc.set(s.id, { x: [], y: [], z: [], every: Math.max(1, Math.floor(s.points / 4000)), k: 0 });
  for (let i = 0; i < S.length; i++) { const a = acc.get(S[i]); if (!a || (a.k++ % a.every)) continue; const p = toP(v.fromBufferAttribute(pos, i).applyMatrix4(mw)); a.x.push(p.x); a.y.push(p.y); a.z.push(p.z); }
  const ext = l => { if (l.length < 10) return 0; l.sort((p, q) => p - q); return l[Math.floor(l.length * 0.98)] - l[Math.floor(l.length * 0.02)]; };
  const out = new Map(); for (const [id, a] of acc) out.set(id, [ext(a.x), ext(a.y), ext(a.z)]); return out;
}
function scanSegHTML() {
  if (!scan || !scan.segs) return '';
  const r = scan.recon || {}, sz = scan.segs.length ? scanSegSizes() : new Map(), f = n => n ? n.toFixed(1) : '–';
  const rows = scan.segs.slice().sort((p, q) => q.points - p.points).map(s => { const [w, d, h] = sz.get(s.id) || [];
    return `<tr data-a="sSeg:${s.id}" style="cursor:pointer${scan.hl === s.id ? ';background:var(--accent-soft,rgba(120,140,255,.18))' : ''}" title="Show only this; click again for all"><td>${esc(s.label)}</td><td class="mono">${Math.round(s.score * 100)}%</td><td class="mono">${f(w)} × ${f(d)} × ${f(h)}</td><td class="mono" style="opacity:.6">${s.views.map(v => v + 1).join(',')}</td></tr>`; }).join('');
  return `<div class="sec"><div class="sec-h"><i class="ph ph-shapes"></i>Objects in the photos</div>
    <dl class="readout"><dt>Photos</dt><dd>${(r.cameras || []).length}</dd><dt>Time</dt><dd>${r.seconds ?? '–'} s (shape ${r.geometrySeconds ?? '–'} s)</dd><dt>Found</dt><dd>${scan.segs.length} objects</dd></dl>
    ${r.segError ? `<p class="note" style="color:var(--warn,#d98a3a)">No objects: ${esc(r.segError)}</p>` : ''}
    <div class="seg" style="margin:6px 0">${['photo', 'object', 'confidence'].map(k => `<label class="seg-opt"><input type="radio" name="scanColor" value="${k}"${scan.colorBy === k ? ' checked' : ''}>${k[0].toUpperCase() + k.slice(1)}</label>`).join('')}</div>
    ${rows ? `<table class="mono" style="width:100%;font-size:11px;border-collapse:collapse"><tr style="opacity:.6"><td>Thing</td><td>Sure</td><td>W × D × H in</td><td>Photo</td></tr>${rows}</table>` : ''}
    <p class="note">Sizes are along the room's axes as the scan sits now: line the scan up with the room first, then compare against the measured pieces. The model gives metres, so Scale should stay near 1.</p></div>`;
}
INS.addEventListener('change', e => { if (e.target.name === 'scanColor') { scan.hl = 0; scanColor(e.target.value); renderInspector(); } });
async function scanFromPhotos(files) {
  files = [...files].filter(f => /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp)$/i.test(f.name)); if (!files.length) return;
  if (files.length > 64) { toast('64 photos at most; using the first 64'); files = files.slice(0, 64); }
  const fd = new FormData(); for (const f of files) fd.append('images', f, f.name);
  const pr = ($('#reconPrompts')?.value || '').trim(); if (pr) fd.append('prompts', pr);
  const b = $('#bPhotos'); if (b) b.disabled = true; toast(`Reconstructing ${files.length} photo${files.length > 1 ? 's' : ''} on the model server… (the first run loads the models)`);
  try {
    const r = await fetch(SHACK_URL + '/reconstruct', { method: 'POST', body: fd }); if (!r.ok) throw new Error((await r.text()).slice(0, 300));
    const j = await r.json(), pr2 = await fetch(SHACK_URL + j.ply); if (!pr2.ok) throw new Error('point cloud ' + pr2.status);
    const d = parsePLY(await pr2.arrayBuffer()); d.yUp = true; d.segs = j.segments; d.recon = j;
    pendingScanXf = null; makeScan(d, `${files.length} photos · MapAnything${j.segError ? '' : ' + SAM 3'}`);
    alignScan(); // auto-fit the cloud to the room shell
    if (j.segError) toast('Point cloud only. ' + j.segError);
  } catch (e) { console.error(e); toast('Reconstruction failed: ' + e.message + (/Failed to fetch/.test(e.message) ? ' (is the model server running? Start it with server/run.sh)' : '')); }
  if (b) b.disabled = false;
}
{ const row = $('#bLoadScan').parentElement;
  row.insertAdjacentHTML('beforeend', '<button class="btn btn-secondary" id="bPhotos" title="Photos of a place -> a point cloud in metres, split into labelled objects, on the model server"><i class="ph ph-images"></i>From photos…</button><input type="file" id="photoIn" accept="image/*,.heic,.heif" multiple hidden>');
  row.insertAdjacentHTML('afterend', '<label class="field" style="display:block;margin-top:6px"><span style="opacity:.7;font-size:11px">Look for (comma separated; empty = a general list)</span><input class="input" id="reconPrompts" placeholder="microwave, outlet, cabinet…" style="width:100%"></label>');
  $('#bPhotos').addEventListener('click', () => $('#photoIn').click());
  $('#photoIn').addEventListener('change', e => { scanFromPhotos(e.target.files); e.target.value = ''; }); }
// ponytail: hook for loading a pre-computed reconstruction from DevTools or another script
window.__loadRecon = async (plyUrl, meta) => { const d = parsePLY(await (await fetch(plyUrl)).arrayBuffer()); d.yUp = true; d.segs = meta.segments; d.recon = meta; pendingScanXf = null; makeScan(d, `${(meta.cameras||[]).length} photos · MapAnything${meta.segError ? '' : ' + SAM 3'}`); alignScan(); };
$('#bLoadScan').addEventListener('click', async () => {
  const b = $('#bLoadScan'); b.disabled = true; toast('Loading the Scaniverse scan (6.9 MB)…');
  try { const r = await fetch(window.__resources?.scanPly || 'uploads/RENO/Scaniverse 2026-11-29 053051.ply'); if (!r.ok) throw new Error(r.status); makeScan(parsePLY(await r.arrayBuffer()), 'Scaniverse 2026-11-29 053051.ply'); }
  catch (e) { toast('Could not load the scan: ' + e.message); } b.disabled = false;
});

// export
const menu = $('#exportMenu');
$('#bExport').addEventListener('click', e => { e.stopPropagation(); menu.classList.toggle('open'); });
document.addEventListener('click', () => menu.classList.remove('open'));
function dl(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
menu.addEventListener('click', async e => {
  const t = e.target.closest('[data-exp]')?.dataset.exp; if (!t) return;
  if (t === 'json') dl(new Blob([JSON.stringify(serialize(true), null, 1)], { type: 'application/json' }), 'reno-kitchen-layout.json');
  else if (t === 'png' || t === 'plan') {
    const prev = state.view; if (t === 'plan') setView('plan');
    stage.onBeforeRender(); R.render(scene, cam());
    R.domElement.toBlob(b => { dl(b, t === 'plan' ? 'reno-kitchen-plan.png' : 'reno-kitchen-view.png'); if (t === 'plan' && prev !== 'plan') setView(prev, true); }, 'image/png');
  } else {
    // export everything the user has visible, including walls the auto-cut is hiding
    const cut = state.autoCut; state.autoCut = false; stage.onBeforeRender();
    try { await stage._runExport(t); toast('Exported ' + t.toUpperCase()); } catch (err) { toast('Export failed: ' + err.message); }
    state.autoCut = cut;
  }
});

// layouts dialog
const dlg = $('#dlg');
const saves = () => { try { return JSON.parse(localStorage.getItem(LS_SAVES) || '{}'); } catch (e) { return {}; } };
function renderSaves() {
  const s = saves(), names = Object.keys(s).sort((a, b) => (s[b].savedAt || '').localeCompare(s[a].savedAt || ''));
  $('#saves').innerHTML = names.length ? names.map(n => `<div class="save"><i class="ph ph-floppy-disk muted"></i><span class="nm">${esc(n)}</span>
    <span class="muted mono" style="font-size:11px">${new Date(s[n].savedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
    <button class="btn btn-primary" data-load="${esc(n)}">Load</button><button class="btn btn-secondary" data-delsave="${esc(n)}" title="Delete"><i class="ph ph-trash"></i></button></div>`).join('')
    : '<p class="note">No saved layouts yet.</p>';
}
function openDlg() { renderSaves(); dlg.classList.add('open'); $('#saveName').focus(); }
$('#bLayouts').addEventListener('click', openDlg);
$('#bClose').addEventListener('click', () => dlg.classList.remove('open'));
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.classList.remove('open'); });
$('#bSave').addEventListener('click', () => {
  const n = $('#saveName').value.trim() || 'Layout ' + new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const s = saves(); s[n] = serialize(); localStorage.setItem(LS_SAVES, JSON.stringify(s)); $('#saveName').value = ''; renderSaves(); toast('Saved “' + n + '”');
});
$('#saveName').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') $('#bSave').click(); });
$('#saves').addEventListener('click', e => {
  const l = e.target.closest('[data-load]')?.dataset.load, d = e.target.closest('[data-delsave]')?.dataset.delsave;
  if (l) { applyLayout(saves()[l], 'Loaded “' + l + '”'); dlg.classList.remove('open'); }
  if (d) { const s = saves(); delete s[d]; localStorage.setItem(LS_SAVES, JSON.stringify(s)); renderSaves(); }
});
$('#bReset').addEventListener('click', () => { applyLayout({ objects: clone(DEFAULT_OBJECTS), measures: [], hidden: {}, shellMats: clone(DEFAULT_SHELL_MATS) }, 'Reset to the measured layout'); dlg.classList.remove('open'); });

// keyboard
window.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input, select, textarea')) return;
  const k = e.key, mod = e.metaKey || e.ctrlKey;
  if (mod && k.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && k.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
  if (mod && k.toLowerCase() === 's') { e.preventDefault(); openDlg(); return; }
  if (mod && k.toLowerCase() === 'd') { e.preventDefault(); duplicate(); return; }
  if (mod) return;
  const step = (state.snap || 1) * (e.shiftKey ? 12 : 1);
  switch (k) {
    case 'v': case 'V': setTool('select'); break;
    case 'm': case 'M': setTool('measure'); break;
    case 'c': case 'C': setTool('curtain'); break;
    case 'r': rotateSel(90); break; case 'R': rotateSel(-90); break;
    case '[': rotateSel(-(state.ang || 15)); break; case ']': rotateSel(state.ang || 15); break;
    case 'Delete': case 'Backspace': del(); break;
    case 'Enter': if (state.tool === 'wall') skFinish(); else if (state.tool === 'hookup' && hp.b) hookGenerate(); break;
    case 'Escape': if (SK_TOOLS.includes(state.tool)) { if (state.tool === 'wall' && sk.pts.length > 1) skFinish(); else setTool('select'); } else if (state.tool === 'curtain') setTool('select'); else if (state.tool === 'hookup') { if (hp.a) hpReset(); else setTool('select'); } else if (mA) { mA = null; } else if (dlg.classList.contains('open')) dlg.classList.remove('open'); else { state.sel = null; rebuildMeasures(); renderAll(); } break;
    case 'f': case 'F': frameSelection(); break;
    case 'g': case 'G': $('#tGrid').click(); break;
    case 'h': case 'H': if (state.sel && state.sel.kind !== 'measure') { state.hidden[state.sel.id] = !state.hidden[state.sel.id]; applyVisibility(); commit(); renderTree(); } break;
    case '1': setView('persp'); break; case '5': setView('iso'); break; case '2': setView('plan'); break; case '3': setView('front'); break; case '4': setView('side'); break;
    case 'ArrowLeft': e.preventDefault(); nudge(-step, 0); break; case 'ArrowRight': e.preventDefault(); nudge(step, 0); break;
    case 'ArrowUp': e.preventDefault(); nudge(0, step); break; case 'ArrowDown': e.preventDefault(); nudge(0, -step); break;
  }
});


// ---------- sketch: a photo of a hand drawing, laid on the floor at true size, to trace walls and blocks over ----------
// The picture lies flat at floor level. One measured line sets its scale: click both ends, type the real length. Tracing makes ordinary
// objects (walls, blocks), so everything after that is the normal editor. The picture is kept in this browser, apart from saved layouts,
// and travels inside an exported layout file.
const SK_TOOLS = ['scale', 'wall', 'block'], LS_SKETCH = 'reno-layout-editor:sketch';
const skLine = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Array(3 * 66).fill(0), 3)),
  new THREE.LineBasicMaterial({ color: srgb('#3d52ff'), depthTest: false })); skLine.renderOrder = 12; skLine.visible = false; skLine.frustumCulled = false; overlay.add(skLine);
function parseLen(str) { // inches from: 136 · 136in · 11' 4" · 11ft 4 1/2in · 3.45m · 345cm · 3450mm
  const t = String(str).trim().toLowerCase().replace(/[′’]/g, "'").replace(/[″”]/g, '"'); if (!t) return NaN;
  const frac = q => { q = q.trim(); if (!q) return 0; let n = 0; for (const part of q.split(/\s+/)) { const f = part.split('/'); n += f.length === 2 ? parseFloat(f[0]) / parseFloat(f[1]) : parseFloat(part); } return n; };
  let m = t.match(/^([\d.]+)\s*(mm|cm|m)$/); if (m) return parseFloat(m[1]) * { mm: 1 / 25.4, cm: 1 / 2.54, m: 39.3701 }[m[2]];
  m = t.match(/^([\d.]+)\s*(?:'|ft|feet|foot)\s*(.*)$/); if (m) return parseFloat(m[1]) * 12 + frac(m[2].replace(/"|in(ch(es)?)?$/g, ''));
  return frac(t.replace(/"|in(ch(es)?)?$/g, ''));
}
function skSave() { if (!sk.img) { try { localStorage.removeItem(LS_SKETCH); } catch (e) {} return; }
  try { localStorage.setItem(LS_SKETCH, JSON.stringify({ img: sk.img, xf: sk.xf })); } catch (e) { if (!skSave.warned) { skSave.warned = true; toast('The sketch is too big to keep in this browser. It stays until you reload; export the layout to keep it.'); } } }
function applySketch() {
  if (!sk.mesh) return; const x = sk.xf;
  sketchRoot.position.copy(toW(x.x, x.y, 0.12)); sketchRoot.rotation.y = x.rot * D2R; sk.mesh.scale.set(sk.px[0] * x.s * K, sk.px[1] * x.s * K, 1);
  sk.mesh.material.opacity = x.op; sceneRev++;
}
function setSketch(dataUrl, xf, at) {
  const im = new Image();
  im.onload = () => {
    if (sk.mesh) { sketchRoot.remove(sk.mesh); sk.mesh.material.map.dispose(); sk.mesh.material.dispose(); sk.mesh.geometry.dispose(); }
    const tex = new THREE.Texture(im); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
    sk.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ name: 'sketch_paper', map: tex, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    sk.mesh.name = 'sketch_paper'; sk.mesh.rotation.x = -Math.PI / 2; sk.mesh.renderOrder = 1; sketchRoot.add(sk.mesh);
    sk.img = dataUrl; sk.px = [im.width, im.height];
    // no scale yet: lay it out so the longer side of the page is a bit bigger than the room, centred where it was dropped
    sk.xf = xf ? { op: 0.9, rot: 0, ...xf } : { name: 'Sketch', x: at ? at.x : CX, y: at ? at.y : CY, rot: 0, s: 1.15 * Math.max(ROOM.w, ROOM.d) / Math.max(im.width, im.height), op: 0.9, scaled: false, locked: false };
    applySketch(); state.hidden.sketch = false; applyVisibility(); skSave();
    if (!xf) { state.sel = { kind: 'sketch', id: 'sketch' }; if (state.view !== 'plan') setView('plan'); setTool('scale'); toast('Sketch in. Click the two ends of a line you measured, then type its length.'); }
    renderAll();
  };
  im.onerror = () => toast('That picture could not be read');
  im.src = dataUrl;
}
function parseExif(buf) { // where and when a JPEG was taken, if it says: { lat, lon, date 'YYYY-MM-DD', hour (clock, decimal), off (hours from UTC) }
  const out = {}; try {
    const v = new DataView(buf); if (v.getUint16(0) !== 0xffd8) return out; let p = 2;
    while (p + 4 < v.byteLength) { const mk = v.getUint16(p), len = v.getUint16(p + 2); if (mk === 0xffe1 && v.getUint32(p + 4) === 0x45786966) { p += 10; break; } if ((mk & 0xff00) !== 0xff00 || mk === 0xffda) return out; p += 2 + len; }
    if (p + 8 >= v.byteLength) return out; const le = v.getUint16(p) === 0x4949, u16 = o => v.getUint16(p + o, le), u32 = o => v.getUint32(p + o, le);
    const ifd = o => { const m = new Map(), n = u16(o); for (let i = 0; i < n; i++) { const e = o + 2 + i * 12; m.set(u16(e), { type: u16(e + 2), count: u32(e + 4), at: e + 8 }); } return m; };
    const str = t => { if (!t) return ''; const o = t.count > 4 ? u32(t.at) : t.at; let r = ''; for (let i = 0; i < t.count - 1; i++) r += String.fromCharCode(v.getUint8(p + o + i)); return r; };
    const rats = t => { const o = u32(t.at), r = []; for (let i = 0; i < t.count; i++) r.push(u32(o + i * 8) / (u32(o + i * 8 + 4) || 1)); return r; };
    const i0 = ifd(u32(4)), gpsT = i0.get(0x8825), exT = i0.get(0x8769);
    if (gpsT) { const g = ifd(u32(gpsT.at)), la = g.get(2), lo = g.get(4); if (la && lo) { const a = rats(la), b = rats(lo); out.lat = (a[0] + a[1] / 60 + a[2] / 3600) * (str(g.get(1)) === 'S' ? -1 : 1); out.lon = (b[0] + b[1] / 60 + b[2] / 3600) * (str(g.get(3)) === 'W' ? -1 : 1); } }
    const ex = exT ? ifd(u32(exT.at)) : new Map(), dt = str(ex.get(0x9003)) || str(i0.get(0x0132)), m = dt.match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/);
    if (m) { out.date = `${m[1]}-${m[2]}-${m[3]}`; out.hour = +m[4] + +m[5] / 60; }
    const of = str(ex.get(0x9011)).match(/^([+-])(\d\d):(\d\d)/); if (of) out.off = (of[1] === '-' ? -1 : 1) * (+of[2] + +of[3] / 60);
  } catch (e) {} return out;
}
let skNextMode = 'pad';
function loadSketchFile(file, at) {
  file.arrayBuffer().then(b => { const x = parseExif(b); sk.exif = x.date || isFinite(x.lat) ? x : null; if (sk.xf && sk.exif) { sk.xf.exif = sk.exif; skSave(); renderInspector(); } }).catch(() => {});
  const rd = new FileReader();
  rd.onload = () => { const im = new Image(); im.onload = () => {
    const k = Math.min(1, 1800 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    setSketch(c.toDataURL('image/jpeg', 0.8), null, at); if (sk.xf) { sk.xf.mode = skNextMode; sk.xf.name = file.name.replace(/\.[^.]+$/, ''); if (sk.exif) sk.xf.exif = sk.exif; }
  }; im.onerror = () => toast('That picture could not be read'); im.src = rd.result; };
  rd.readAsDataURL(file);
}
function pickSketchFile() { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = () => { if (i.files[0]) loadSketchFile(i.files[0]); }; i.click(); }
function removeSketch() { if (sk.mesh) { sketchRoot.remove(sk.mesh); sk.mesh.material.map.dispose(); sk.mesh.material.dispose(); sk.mesh.geometry.dispose(); } sk.mesh = null; sk.img = null; sk.xf = null; skSave(); if (SK_TOOLS.includes(state.tool)) setTool('select'); state.sel = null; applyVisibility(); sceneRev++; renderAll(); }
// where a plan point falls on the page, in page inches from its centre (u right, v up)
const skLocal = p => { const x = sk.xf, c = Math.cos(x.rot * D2R), s = Math.sin(x.rot * D2R), dx = p.x - x.x, dy = p.y - x.y; return { u: dx * c + dy * s, v: -dx * s + dy * c }; };
function skOver(e) { if (!sk.img || !sketchRoot.visible || sk.xf.locked) return false; const p = planeHit(e, 0); if (!p) return false; const q = skLocal(p); return Math.abs(q.u) <= sk.px[0] * sk.xf.s / 2 && Math.abs(q.v) <= sk.px[1] * sk.xf.s / 2; }
function skGrab(e) { if (state.sel?.kind !== 'sketch' || !skOver(e)) return false; const p = planeHit(e, 0); sk.drag = { dx: sk.xf.x - p.x, dy: sk.xf.y - p.y }; return true; }
function skDragMove(e) { const p = planeHit(e, 0); if (!p) return; sk.xf.x = +(p.x + sk.drag.dx).toFixed(2); sk.xf.y = +(p.y + sk.drag.dy).toFixed(2); applySketch(); }
// a traced point: on the floor, on the grid step unless the scale is still being set, pulled onto a corner already placed, Shift keeps it square to the last one
function skPoint(e) {
  let p = planeHit(e, 0); if (!p) return null; p = { x: p.x, y: p.y };
  const last = sk.pts[sk.pts.length - 1];
  if (state.tool !== 'scale') { p.x = snapStep(p.x); p.y = snapStep(p.y); }
  if (e.shiftKey && last) { if (Math.abs(p.x - last.x) > Math.abs(p.y - last.y)) p.y = last.y; else p.x = last.x; }
  if (state.tool === 'wall') { const grab = 5 / Math.max(0.2, pxPerInchAt()); for (const q of [...sk.pts.slice(0, -1), ...sk.made]) if (Math.hypot(q.x - p.x, q.y - p.y) < Math.max(3, grab)) { p = { x: q.x, y: q.y }; break; } }
  return p;
}
function pxPerInchAt() { const r = stage.getBoundingClientRect(), a = toW(CX, CY, 0).project(cam()), b = toW(CX + 12, CY, 0).project(cam()); return Math.hypot((a.x - b.x) * r.width / 2, (a.y - b.y) * r.height / 2) / 12; }
function skClick(e) {
  const p = skPoint(e); if (!p) return;
  if (state.tool === 'scale') {
    if (!sk.img) { setTool('select'); return; }
    if (sk.pts.length >= 2) sk.pts = [];
    sk.pts.push(p); if (sk.pts.length === 2) { if (Math.hypot(sk.pts[1].x - sk.pts[0].x, sk.pts[1].y - sk.pts[0].y) < 0.5) sk.pts.pop(); else skAsk(true); }
  } else if (state.tool === 'block') {
    sk.pts.push(p); if (sk.pts.length < 2) return;
    const [a, b] = sk.pts; sk.pts = []; const w = Math.abs(b.x - a.x), d = Math.abs(b.y - a.y); if (w < 1 || d < 1) return;
    const n = state.objects.filter(o => o.type === 'box').length;
    const o = { id: uid('o'), type: 'box', name: 'Block ' + (n + 1), x: +((a.x + b.x) / 2).toFixed(2), y: +((a.y + b.y) / 2).toFixed(2), z: 0, rot: 0, w: +w.toFixed(2), d: +d.toFixed(2), h: 30 };
    state.objects.push(o); syncObj(o); applyVisibility(); state.sel = { kind: 'object', id: o.id }; state.partSel = null; commit(); renderAll();
  } else if (state.tool === 'wall') {
    const last = sk.pts[sk.pts.length - 1]; if (last && Math.hypot(p.x - last.x, p.y - last.y) < 0.5) return;
    sk.pts.push(p); if (sk.pts.length > 2 && p.x === sk.pts[0].x && p.y === sk.pts[0].y) skFinish(); else if (sk.pts.length > 64) skFinish();
  }
}
function skFinish() { // turn the clicked run of points into wall pieces, one per straight length, in one group
  const pts = sk.pts; sk.pts = []; if (pts.length < 2) return;
  const T = +ui.wallT || 4.5, WH = +ui.wallH || 96, n0 = state.objects.filter(o => o.type === 'wall').length; let made = 0, first = null;
  const runs = new Set(state.objects.map(o => o.group).filter(g => g && g.startsWith('Traced walls'))), grp = 'Traced walls' + (runs.size ? ' ' + (runs.size + 1) : '');
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], len = Math.hypot(b.x - a.x, b.y - a.y); if (len < 0.5) continue;
    const o = { id: uid('o'), type: 'wall', name: 'Wall ' + (n0 + ++made), group: grp, x: +((a.x + b.x) / 2).toFixed(2), y: +((a.y + b.y) / 2).toFixed(2), z: 0, rot: +(((Math.atan2(b.y - a.y, b.x - a.x) / D2R) % 360 + 360) % 360).toFixed(2), w: +(len + T).toFixed(2), d: T, h: WH };
    state.objects.push(o); syncObj(o); first = first || o;
  }
  sk.made.push(...pts); if (sk.made.length > 200) sk.made.splice(0, sk.made.length - 200);
  if (first) { applyVisibility(); state.groupMove = true; state.sel = { kind: 'object', id: first.id }; state.partSel = null; commit(); renderAll(); toast(made + (made === 1 ? ' wall' : ' walls') + ' traced. They are ordinary objects now: move, resize or delete them.'); }
}
function skFrame() { // the run being drawn, with the length of the piece under the pointer
  const tool = state.tool; if (!SK_TOOLS.includes(tool)) { if (skLine.visible) skLine.visible = false; return; }
  let pts = sk.pts.slice(); const hov = sk.hover && !(tool === 'scale' && pts.length >= 2) ? sk.hover : null; if (hov) pts.push(hov);
  if (tool === 'block' && pts.length === 2) { const [a, b] = pts; pts = [a, { x: b.x, y: a.y }, b, { x: a.x, y: b.y }, a]; }
  if (hov) { cursorPt.visible = true; cursorPt.position.copy(toW(hov.x, hov.y, 0.3)); cursorPt.material.color.copy(ACC_L); }
  if (pts.length < 2) { skLine.visible = false; return; }
  const g = skLine.geometry.attributes.position; pts.slice(0, 66).forEach((p, i) => { const w = toW(p.x, p.y, 0.3); g.setXYZ(i, w.x, w.y, w.z); }); g.needsUpdate = true; skLine.geometry.setDrawRange(0, Math.min(66, pts.length)); skLine.visible = true;
  if (tool === 'block') { const a = pts[0], b = pts[2]; lbl('skw', toW((a.x + b.x) / 2, a.y, 0.3), fmt(Math.abs(b.x - a.x)), 'acc'); lbl('skd', toW(b.x, (a.y + b.y) / 2, 0.3), fmt(Math.abs(b.y - a.y)), 'acc'); }
  else { const a = pts[pts.length - 2], b = pts[pts.length - 1], d = Math.hypot(b.x - a.x, b.y - a.y); lbl('skw', toW((a.x + b.x) / 2, (a.y + b.y) / 2, 0.3), tool === 'scale' && !sk.xf?.scaled ? '?' : fmt(d), 'acc'); }
}
// the little box that asks how long the clicked line really is
let skBox = null;
function skAsk(on) {
  if (!on) { if (skBox) skBox.style.display = 'none'; return; }
  if (!skBox) {
    skBox = document.createElement('div'); skBox.id = 'skAsk';
    skBox.style.cssText = 'position:absolute;left:50%;bottom:44px;transform:translateX(-50%);z-index:30;display:flex;gap:8px;align-items:center;padding:10px 12px;border-radius:10px;background:var(--color-surface-2,#1b1c2b);border:1px solid var(--color-accent,#8f84ff);box-shadow:0 8px 30px rgba(0,0,0,.45);font-size:13px';
    skBox.innerHTML = '<span>This line is really</span><input class="input" id="skLen" style="width:120px" placeholder="11\' 4&quot; or 136" autocomplete="off"><button class="btn btn-primary" id="skOk">Set scale</button><button class="btn btn-secondary" id="skNo">Cancel</button>';
    (stage.parentElement || document.body).appendChild(skBox);
    const go = () => { const L = parseLen(skBox.querySelector('#skLen').value); if (!(L > 0)) { toast('Type a length, like 11\' 4" or 136 or 3.4m'); return; } skScale(L); };
    skBox.querySelector('#skOk').addEventListener('click', go); skBox.querySelector('#skNo').addEventListener('click', () => { sk.pts = []; skAsk(false); });
    skBox.querySelector('#skLen').addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') go(); if (ev.key === 'Escape') { sk.pts = []; skAsk(false); } });
    ['pointerdown', 'pointerup', 'click', 'dblclick'].forEach(t => skBox.addEventListener(t, ev => ev.stopPropagation()));
  }
  skBox.style.display = 'flex'; const inp = skBox.querySelector('#skLen'); inp.value = ''; setTimeout(() => inp.focus(), 0);
}
function skScale(L) { // stretch the page about the first point so the clicked line is L inches, then square it up if the line is nearly level or upright
  const [a, b] = sk.pts, x = sk.xf, f = L / Math.hypot(b.x - a.x, b.y - a.y);
  let cx = a.x + (x.x - a.x) * f, cy = a.y + (x.y - a.y) * f; x.s *= f;
  const ang = Math.atan2(b.y - a.y, b.x - a.x) / D2R, to = Math.round(ang / 90) * 90, dlt = to - ang; let squared = false;
  if (Math.abs(dlt) > 0.05 && Math.abs(dlt) <= 15) { const c = Math.cos(dlt * D2R), s = Math.sin(dlt * D2R), dx = cx - a.x, dy = cy - a.y; cx = a.x + dx * c - dy * s; cy = a.y + dx * s + dy * c; x.rot = +(x.rot + dlt).toFixed(2); squared = true; }
  x.x = +cx.toFixed(2); x.y = +cy.toFixed(2); x.scaled = true; sk.pts = []; skAsk(false); applySketch(); skSave(); setTool('select'); state.sel = { kind: 'sketch', id: 'sketch' }; renderAll();
  toast('Scale set: the page is ' + fmt(sk.px[0] * x.s) + ' × ' + fmt(sk.px[1] * x.s) + (squared ? ', turned ' + Math.abs(dlt).toFixed(1) + '° to square that line up.' : '.') + ' Now trace walls or blocks over it.');
}
function skToolText(t) {
  if (!SK_TOOLS.includes(t)) return; stage.style.cursor = 'crosshair';
  $('#sTool').textContent = t === 'scale' ? 'Set scale · click the two ends of a line you measured, then type its real length. Esc cancels'
    : t === 'wall' ? 'Trace walls · click each corner in turn. Shift keeps it square. Double-click, Enter or Esc ends the run; clicking the first corner closes it'
    : 'Trace block · click two opposite corners of the thing. Esc when done';
}
function sketchPanel() {
  const x = sk.xf, W = sk.px[0] * x.s, H = sk.px[1] * x.s;
  return `<div class="sec"><div class="sec-h"><i class="ph ph-binoculars"></i>Scout · ${x.mode === 'photo' ? 'Shoot' : 'Sketch'}</div>${x.mode === 'photo' ? '<p class="note">A shoot traces true only where it was taken square-on to the floor or a wall. Set the scale from one line you measured in the picture.</p>' : ''}
    <div class="card-title" style="font-size:14px;overflow-wrap:anywhere">${esc(x.name || 'Sketch')}</div>
    <dl class="readout"><dt>Scale</dt><dd${x.scaled ? '' : ' style="color:var(--color-accent-300)"'}>${x.scaled ? 'set' : 'not set yet'}</dd><dt>Page size</dt><dd>${x.scaled ? fmt(W) + ' × ' + fmt(H) : 'unknown'}</dd></dl>
    <div class="btnrow"><button class="btn btn-primary" data-a="kScale"><i class="ph ph-ruler"></i>Set scale</button></div>
    <div class="btnrow"><button class="btn btn-secondary" data-a="kWall"><i class="ph ph-wall"></i>Trace walls</button><button class="btn btn-secondary" data-a="kBlock"><i class="ph ph-cube"></i>Trace block</button></div>
    <div class="kv c3">${num('kx', 'X in', x.x, 0.5)}${num('ky', 'Y in', x.y, 0.5)}${num('krot', 'Turn°', x.rot, 0.5)}</div>
    <div class="kv c3">${num('kw', 'Width in', +W.toFixed(2), 1, 'min="1"')}${num('kop', 'Opacity', x.op, 0.05, 'min="0.1" max="1"')}</div>
    <div class="btnrow"><button class="btn btn-secondary" data-a="kTurn"><i class="ph ph-arrow-clockwise"></i>Turn 90°</button><button class="btn btn-secondary" data-a="kLock"><i class="ph ph-lock"></i>${x.locked ? 'Unlock' : 'Lock in place'}</button></div>
    ${x.exif ? `<dl class="readout"><dt>Photo taken</dt><dd>${esc((x.exif.date || 'no date') + (isFinite(x.exif.hour) ? ' ' + String(Math.floor(x.exif.hour)).padStart(2, '0') + ':' + String(Math.round((x.exif.hour % 1) * 60)).padStart(2, '0') : ''))}</dd><dt>Where</dt><dd>${isFinite(x.exif.lat) ? x.exif.lat.toFixed(3) + ', ' + x.exif.lon.toFixed(3) : 'not recorded'}</dd></dl><div class="btnrow"><button class="btn btn-secondary" data-a="kSun"><i class="ph ph-sun"></i>Put the sun where it was</button></div>` : ''}
    <div class="btnrow"><button class="btn btn-secondary" data-a="kNew"><i class="ph ph-image"></i>Replace picture</button><button class="btn btn-secondary" data-a="kDel"><i class="ph ph-trash"></i>Remove</button></div>
    <p class="hint" style="font-size:12px;opacity:.7;margin:8px 0 0">Drag the page to slide it under the room. Lock it once it sits right, so clicks go to what you trace.</p></div>`;
}
function sketchField(k, v) {
  const x = sk.xf; if (!x || !isFinite(v)) return;
  if (k === 'kx') x.x = v; else if (k === 'ky') x.y = v; else if (k === 'krot') x.rot = v; else if (k === 'kop') x.op = Math.min(1, Math.max(0.1, v)); else if (k === 'kw' && v > 0) { x.s = v / sk.px[0]; x.scaled = true; }
  applySketch(); skSave();
}
function sketchAct(a) {
  const x = sk.xf; if (!x) return false;
  if (a === 'kScale') { if (state.view !== 'plan') setView('plan'); setTool('scale'); }
  else if (a === 'kWall' || a === 'kBlock') { if (!x.scaled) toast('The scale is not set yet, so sizes will be off. Set the scale first if you can.'); if (state.view !== 'plan') setView('plan'); setTool(a === 'kWall' ? 'wall' : 'block'); }
  else if (a === 'kTurn') { x.rot = (x.rot + 90) % 360; applySketch(); skSave(); renderInspector(); }
  else if (a === 'kLock') { x.locked = !x.locked; skSave(); renderInspector(); }
  else if (a === 'kSun') { if (x.exif && study.use) { study.use(x.exif); toast('Light study set to when and where that photo was taken. Start the light study to see it.'); } }
  else if (a === 'kNew') pickSketchFile();
  else if (a === 'kDel') removeSketch();
  else return false;
  return true;
}
function initSketch() {
  $('#tools').insertAdjacentHTML('beforeend', '<button class="tb" id="bSketch" title="Scout: bring in a sketch or a shoot of the room, set its scale from one measured line, and trace walls and blocks over it"><i class="ph ph-binoculars"></i><span class="tl">Scout</span></button>');
  $('#bSketch').addEventListener('click', e => { e.stopPropagation(); if (!sk.img) pickSketchFile(); else { state.hidden.sketch = false; applyVisibility(); state.sel = { kind: 'sketch', id: 'sketch' }; renderAll(); } });
  try { const d = JSON.parse(localStorage.getItem(LS_SKETCH) || 'null'); if (d && d.img && d.xf) setSketch(d.img, d.xf); } catch (e) {}
}
initSketch();


// ---------- hookups: every appliance connected to the building, worked out from where things stand ----------
// Each kind of object has ports (cold in, hot in, drain, gas, power, flue). The building offers service points (objects of type 'service').
// A run goes from a port to the nearest service of its kind: out to the wall, round the walls at that trade's usual height, and in again.
// It goes over doorways and under or over windows, drains fall a quarter inch a foot, and heaters feed the hot side.
// Sizes come from ordinary rule-of-thumb tables. They are for planning and pricing, and a licensed trade checks them against the code.
const HK_ICON = { cold: 'ph-drop', hot: 'ph-drop', drain: 'ph-pipe', gas: 'ph-flame', power: 'ph-lightning', vent: 'ph-fan' };
// u: across the object (-0.5 left … 0.5 right, seen from the front); b: toward its back (0 centre, 0.5 back face); z: inches above its base, or t: fraction of its height
const PORTS = {
  sink_cabinet: [{ k: 'cold', u: 0.06, b: 0.45, z: 18, size: '1/2' }, { k: 'hot', u: -0.06, b: 0.45, z: 18, size: '1/2' }, { k: 'drain', u: 0, b: 0.45, z: 16, size: '1-1/2' }],
  // a portable dishwasher lives on hoses: supply and drain both go to the sink tap, and it plugs in. Tick 'built in' on the object for fixed pipework instead.
  dishwasher: [{ k: 'hot', u: -0.3, b: 0.45, z: 3, size: '3/8', hose: 'hoseLen' }, { k: 'drain', u: 0.3, b: 0.45, z: 3, size: '1-1/2', note: '5/8 in hose to the sink tailpiece or a standpipe', hose: 'hoseLen' }, { k: 'power', u: 0, b: 0.45, z: 3, amps: 10, hose: 'cordLen' }],
  fridge: [{ k: 'power', u: 0, b: 0.5, z: 6, amps: 6, hose: 'cordLen' }, { k: 'cold', u: 0.3, b: 0.5, z: 6, size: '1/4', opt: true, note: 'ice maker line' }],
  water_heater: [{ k: 'cold', u: -0.25, b: 0, t: 1, size: '3/4' }, { k: 'hot', u: 0.25, b: 0, t: 1, size: '3/4', src: true }, { k: 'gas', u: 0, b: -0.5, z: 10, btu: 40000 }, { k: 'vent', u: 0, b: 0, t: 1, dia: 3, draft: 'natural' }],
  tankless: [{ k: 'cold', u: 0.25, b: 0.2, z: 0, size: '3/4' }, { k: 'hot', u: -0.25, b: 0.2, z: 0, size: '3/4', src: true }, { k: 'gas', u: 0, b: 0.2, z: 0, btu: 160000 }, { k: 'power', u: 0.4, b: 0.3, z: 2, amps: 1 }, { k: 'vent', u: 0, b: 0.15, t: 1, dia: 4, note: 'Category III stainless vent' }],
  tankless_c: [{ k: 'cold', u: 0.25, b: 0.2, z: 0, size: '3/4' }, { k: 'hot', u: -0.25, b: 0.2, z: 0, size: '3/4', src: true }, { k: 'gas', u: 0, b: 0.2, z: 0, btu: 160000 }, { k: 'power', u: 0.4, b: 0.3, z: 2, amps: 1 }, { k: 'vent', u: 0, b: 0.15, t: 1, dia: 2, note: 'PVC vent, condensing' }, { k: 'drain', u: -0.4, b: 0.2, z: 0, size: '1/2', note: 'condensate, needs a neutraliser' }],
  range_hood: [{ k: 'power', u: 0.3, b: 0.3, t: 1, amps: 3 }, { k: 'vent', u: 0, b: 0, t: 1, dia: 6 }],
  hood_island: [{ k: 'power', u: 0.3, b: 0.2, t: 1, amps: 3 }, { k: 'vent', u: 0, b: 0, t: 1, dia: 6 }],
  pendant: [{ k: 'power', u: 0, b: 0, t: 1, amps: 1 }],
  powerstrip: [{ k: 'power', u: -0.5, b: 0, t: 0.5, amps: 0, hose: 'cordLen', strip: true }], // its own cord goes to a wall outlet; things with cords plug into it
};
const HOSE_DEF = { hoseLen: 60, cordLen: 72 }; // inches, until the real ones are measured
const GAS_CFH = { '1/2': [172, 118, 95, 81, 72, 65, 60, 56, 52, 50], '3/4': [360, 247, 199, 170, 151, 137, 126, 117, 110, 104], '1': [678, 466, 374, 320, 284, 257, 237, 220, 207, 195], '1-1/4': [1390, 957, 768, 657, 583, 528, 486, 452, 424, 400] }; // thousand BTU/h by 10 ft steps of run, low-pressure natural gas, steel pipe
const WIRE = { 15: [14, 3.14], 20: [12, 1.98], 30: [10, 1.24] }; // breaker: [copper gauge, ohms per 1000 ft]
// the room's inside face, anticlockwise, with the flue as a notch in the left wall
const PERIM = [[0, 0], [ROOM.w, 0], [ROOM.w, ROOM.d], [0, ROOM.d], [0, 68.5], [19.5, 68.5], [19.5, 48], [0, 48]];
const PE = []; let PL = 0;
PERIM.forEach((a, i) => { const b = PERIM[(i + 1) % PERIM.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len; PE.push({ a, b, len, s0: PL, dx, dy, nx: -dy, ny: dx }); PL += len; });
const pmod = s => ((s % PL) + PL) % PL;
function perimAt(s) { s = pmod(s); let e = PE[PE.length - 1]; for (const q of PE) if (s >= q.s0 && s <= q.s0 + q.len) { e = q; break; } const t = s - e.s0; return { x: e.a[0] + e.dx * t, y: e.a[1] + e.dy * t, nx: e.nx, ny: e.ny }; }
function perimNear(p) { let best = null; for (const e of PE) { const t = Math.max(0, Math.min(e.len, (p.x - e.a[0]) * e.dx + (p.y - e.a[1]) * e.dy)), x = e.a[0] + e.dx * t, y = e.a[1] + e.dy * t, d = Math.hypot(p.x - x, p.y - y); if (!best || d < best.dist) best = { s: e.s0 + t, dist: d }; } return best; }
function hookOpenings() { // doors and windows standing in the walls: where on the wall, and from what height to what height
  const out = [];
  for (const o of state.objects) { if (o.type !== 'door' && o.type !== 'window') continue; const n = perimNear(o); if (n.dist > IN_WALL) continue;
    out.push({ s0: n.s - o.w / 2, s1: n.s + o.w / 2, z0: o.type === 'door' ? 0 : (o.z || 0), z1: (o.z || 0) + o.h + (o.type === 'door' ? 2 : 0), door: o.type === 'door', name: o.name }); }
  return out;
}
function portPos(o, pt) { // a port's place in the room
  const fa = (o.rot + (FRONT_OFF[o.type] || 0)) * D2R, bx = Math.sin(fa), by = -Math.cos(fa), sx = -by, sy = bx;
  return { x: o.x + sx * pt.u * o.w + bx * pt.b * o.d, y: o.y + sy * pt.u * o.w + by * pt.b * o.d, z: (o.z || 0) + (pt.t != null ? pt.t * o.h : pt.z) };
}
function hookRoute(P, Q, kind, opens) {
  const off = hk.wall === 'inwall' ? -2.25 : HK[kind].r + 0.6, na = perimNear(P), nb = perimNear(Q), overhead = kind === 'power' || kind === 'vent';
  let best = null;
  // each way round the room, and for pressure lines either low along the wall (hopping each doorway) or high above the door heads all the way
  for (const dir of [1, -1]) for (const high of (kind === 'cold' || kind === 'hot' || kind === 'gas' ? [0, 1] : [0])) {
    const D = dir > 0 ? pmod(nb.s - na.s) : pmod(na.s - nb.s), dOf = s => dir > 0 ? pmod(s - na.s) : pmod(na.s - s), flags = [];
    const z0 = kind === 'drain' ? Math.max(2, P.z - 2) : high ? 86 + HK[kind].h / 4 : Math.max(HK[kind].h, kind === 'vent' ? P.z + 6 : 0);
    let fall = kind === 'drain' ? 0.25 / 12 : 0;
    if (kind === 'drain') { const need = z0 - D * fall; if (need < Math.max(1, Q.z)) { const lim = Math.max(1, Q.z); if (z0 <= lim) { flags.push('no fall at all: the outlet is at or below the stack inlet'); fall = 0; } else { fall = (z0 - lim) / Math.max(D, 1); flags.push('not enough fall: ' + (fall * 12).toFixed(2) + ' in per ft where 1/4 is wanted'); } } }
    const zb = d => z0 - d * fall;
    const xy = d => { const q = perimAt(na.s + dir * d); return { x: q.x + q.nx * off, y: q.y + q.ny * off }; };
    const st = [{ d: 0, ...xy(0) }];
    PE.forEach((e, i) => { const d = dOf(e.s0); if (d > 0.01 && d < D - 0.01) { const pv = PE[(i + PE.length - 1) % PE.length]; st.push({ d, x: e.a[0] + (e.nx + pv.nx) * off, y: e.a[1] + (e.ny + pv.ny) * off }); } });
    st.push({ d: D, ...xy(D) });
    const hops = [];
    for (const op of opens) {
      let a = dir > 0 ? dOf(op.s0) : dOf(op.s1), b = dir > 0 ? dOf(op.s1) : dOf(op.s0); if (a > b) continue; a -= 3; b += 3; if (a >= D - 0.5 || b <= 0.5) continue; a = Math.max(0.5, a); b = Math.min(D - 0.5, b);
      const h = zb((a + b) / 2); if (!(h > op.z0 - 1 && h < op.z1 + 1)) continue;
      if (kind === 'drain') { flags.push('crosses ' + op.name + ': a drain cannot hop it, so this length goes under the floor'); continue; }
      const H = op.door || op.z0 - 4 < 3 ? op.z1 + 4 : op.z0 - 4; hops.push({ a, b, H }); st.push({ d: a, ...xy(a) }, { d: b, ...xy(b) });
    }
    st.sort((p, q) => p.d - q.d);
    const pts = [];
    for (const v of st) { const hp = hops.find(q => v.d >= q.a - 1e-6 && v.d <= q.b + 1e-6);
      if (hp && Math.abs(v.d - hp.a) < 1e-6) pts.push({ x: v.x, y: v.y, z: zb(v.d) }, { x: v.x, y: v.y, z: hp.H });
      else if (hp && Math.abs(v.d - hp.b) < 1e-6) pts.push({ x: v.x, y: v.y, z: hp.H }, { x: v.x, y: v.y, z: zb(v.d) });
      else pts.push({ x: v.x, y: v.y, z: hp ? hp.H : zb(v.d) }); }
    const stub = (R, W, zr, near) => { // from a port to the wall run: straight in if it is at the wall, otherwise along the ceiling or the floor
      if (near.dist <= 24) return [R, { x: W.x, y: W.y, z: R.z }];
      const zs = overhead ? 119 : 1.5; if (!overhead && !flags.includes('crosses open floor: that length goes under the floor')) flags.push('crosses open floor: that length goes under the floor');
      return [R, { x: R.x, y: R.y, z: zs }, { x: W.x, y: W.y, z: zs }];
    };
    const all = [...stub(P, pts[0], zb(0), na), ...pts, ...stub(Q, pts[pts.length - 1], zb(D), nb).reverse()].filter((p, i, a) => !i || Math.hypot(p.x - a[i - 1].x, p.y - a[i - 1].y, p.z - a[i - 1].z) > 0.3);
    let len = 0, bends = 0; for (let i = 1; i < all.length; i++) { const a = all[i - 1], b = all[i]; len += Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      if (i > 1) { const c = all[i - 2], u = [a.x - c.x, a.y - c.y, a.z - c.z], w = [b.x - a.x, b.y - a.y, b.z - a.z], lu = Math.hypot(...u), lw = Math.hypot(...w); if (lu && lw && (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (lu * lw) < 0.985) bends++; } }
    const cost = len + bends * 6 + flags.filter(f => f.includes('floor') || f.includes('fall')).length * 400;
    if (!best || cost < best.cost) best = { pts: all, len, bends, flags, cost, fall };
  }
  return best;
}
function hookSize(r, pt) { // what to buy, by rule of thumb
  const ft = r.len / 12;
  if (r.kind === 'gas') { const col = Math.min(9, Math.max(0, Math.ceil(ft / 10) - 1)), need = pt.btu / 1000, size = ['1/2', '3/4', '1', '1-1/4'].find(k => GAS_CFH[k][col] >= need) || 'over 1-1/4'; return { size: size + ' in', detail: `${(pt.btu / 1000).toFixed(0)}k BTU/h over ${Math.ceil(ft)} ft` }; }
  if (r.kind === 'power') { const br = pt.amps <= 12 ? 15 : pt.amps <= 16 ? 20 : 30, [awg, ohm] = WIRE[br], drop = 2 * ft * pt.amps * ohm / 1000 / 120 * 100; if (drop > 3) r.flags.push('voltage drop ' + drop.toFixed(1) + '%: go up a wire size'); return { size: `${awg} AWG`, detail: `${pt.amps} A load on a ${br} A circuit, ${drop.toFixed(1)}% drop` }; }
  if (r.kind === 'vent') { let rise = 0, run = 0; for (let i = 1; i < r.pts.length; i++) { rise += Math.max(0, r.pts[i].z - r.pts[i - 1].z); run += Math.hypot(r.pts[i].x - r.pts[i - 1].x, r.pts[i].y - r.pts[i - 1].y); }
    if (pt.draft === 'natural') { if (run > rise * 0.75) r.flags.push(`natural-draft flue: ${fmt(run)} sideways on ${fmt(rise)} of rise. Past three quarters of the rise it may not draw, so move it nearer the flue or fit a power vent`); }
    else if (ft + r.bends * 5 > 40) r.flags.push(`long vent: ${Math.round(ft + r.bends * 5)} ft counting 5 ft a bend. Check the maker's longest allowed vent`);
    return { size: pt.dia + ' in', detail: `${fmt(rise)} rise, ${fmt(run)} sideways, ${r.bends} bends` + (pt.note ? ', ' + pt.note : '') }; }
  if (r.kind === 'drain') return { size: pt.size + ' in', detail: `falls ${(r.fall * 12).toFixed(2)} in per ft` + (pt.note ? ', ' + pt.note : '') };
  return { size: pt.size + ' in', detail: pt.note || '' };
}
const HK_TIE = new THREE.BoxGeometry(1.4, 1.4, 1.4), hookMats = {}, HK_CYL = new THREE.CylinderGeometry(1, 1, 1, 10), HK_BALL = new THREE.SphereGeometry(1, 10, 8);
function hookMat(kind, on) { const key = kind + (on ? '+' : '') + hk.wall; if (!hookMats[key]) { const c = srgb(kind === 'short' ? '#ff2d55' : kind === 'tie' ? '#f4f4f0' : HK[kind].color); hookMats[key] = new THREE.MeshStandardMaterial({ name: 'hookup_' + kind, color: c, roughness: 0.45, metalness: kind === 'vent' || kind === 'gas' ? 0.6 : 0.15, ...(kind === 'tie' ? { emissiveIntensity: 0.5 } : {}), emissive: c, emissiveIntensity: kind === 'short' ? 1 : on ? 0.9 : 0.18, transparent: hk.wall === 'inwall', opacity: hk.wall === 'inwall' ? 0.85 : 1, depthTest: hk.wall !== 'inwall' }); } return hookMats[key]; }
function hookBuild() {
  hk.rev = sceneRev; hk.runs = []; hk.notes = []; while (hookRoot.children.length) hookRoot.remove(hookRoot.children[0]);
  if (!hk.on) { hookRoot.visible = false; hk.sig = ''; renderTree(); return; } hookRoot.visible = true;
  let flexG = null; const live = state.objects.filter(o => objVisible(o)), opens = hookOpenings(), src = { cold: [], hot: [], drain: [], gas: [], power: [], vent: [] };
  for (const o of live) { if (o.type === 'service' && src[o.svc]) src[o.svc].push({ o, p: { x: o.x, y: o.y, z: (o.z || 0) + o.h / 2 }, name: o.name }); for (const pt of PORTS[o.type] || []) if (pt.src) src[pt.k].push({ o, p: portPos(o, pt), name: o.name }); }
  const missing = new Set();
  for (const o of live) (PORTS[o.type] || []).forEach((pt, i) => {
    if (pt.src) return; if (o.noHook ? o.noHook.includes(pt.k) : pt.opt && !(o.hook || []).includes(pt.k)) return;
    const P = portPos(o, pt);
    if (pt.hose && !o.builtIn) { // a hose or cord: a set length, run the way a person would run it
      const cord = pt.hose === 'cordLen', max = o[pt.hose] > 0 ? o[pt.hose] : HOSE_DEF[pt.hose], F = FLEX[cord ? 'cord' : 'hose'];
      let ends = cord ? live.filter(q => q !== o && ((q.type === 'service' && q.outlet) || q.type === 'powerstrip')).map(q => ({ id: q.id, name: q.name, wall: q.type === 'service', p: { x: q.x, y: q.y, z: (q.z || 0) + q.h / 2 } }))
        : live.filter(q => q.type === 'sink_cabinet').map(q => ({ id: q.id, name: q.name + ' tap', p: (() => { const t = portPos(q, { u: 0, b: 0.3, t: 1 }); t.z += 6; return t; })() }));
      if (cord && pt.strip) ends = ends.filter(e => e.wall || (e.id === o.plugTo && !stripLoops(o.id, e.id))); // a strip goes to the wall unless it is told to plug into another strip or cord
      if (cord && o.plugTo) { const f = ends.find(e => e.id === o.plugTo); if (f) ends = [f]; }
      if (!cord && o.hookTo && o.hookTo[pt.k + i]) { const f = ends.find(e => e.id === o.hookTo[pt.k + i]); if (f) ends = [f]; }
      if (!ends.length) { hk.notes.push(cord ? `${o.name} plugs in, and there is no outlet${pt.strip ? '' : ' or power strip'} in the room. Add one from the library.` : `${o.name} runs on hoses to a sink tap, and there is no sink.`); return; }
      const d3 = q => Math.hypot(q.p.x - P.x, q.p.y - P.y, q.p.z - P.z), to = ends.reduce((a, b) => d3(a) <= d3(b) ? a : b);
      let rt;
      const pins = o.pins && o.pins[pt.k + i];
      if (pins && pins.length) rt = pinRoute(P, pins, to.p, F);
      else if (hk.flex === 'straight') { const dist = d3(to), sp = max - dist; rt = { pts: [P, { x: (P.x + to.p.x) / 2, y: (P.y + to.p.y) / 2, z: Math.max(1, Math.min(P.z, to.p.z) - Math.max(0, Math.min(10, sp / 2))) }, to.p], len: dist, steps: [{ kind: 'straight across', len: dist }], bends: 0, ties: [] }; }
      else { flexG = flexG || flexGraph(live, opens, hk.flex === 'hug'); rt = flexRoute(flexG, P, to.p, F); }
      const spare = max - rt.len, what = cord ? 'cord' : 'hose', turns = spare / (Math.PI * F.coil);
      const r = { id: 'hk:' + o.id + ':' + pt.k + i, kind: pt.k, from: o.name, to: to.name, toId: to.id, amps: pt.amps || 0, objId: o.id, key: pt.k + i, pinned: !!(pins && pins.length), pts: rt.pts, len: rt.len, bends: rt.bends, fall: 0, hose: true, size: what, lenKey: pt.hose, max, spare, ties: rt.ties, flex: F,
        flags: spare < 0 ? [`The ${what} is ${fmt(max)} and this route needs ${fmt(rt.len)}: ${fmt(-spare)} short`] : [],
        path: rt.steps.map(q => `${q.kind}${q.name ? ' of ' + q.name : ''} ${fmt(q.len)}`).join(' → ') };
      r.coil = spare > 2 && hk.spare !== 'none' ? { at: hk.spare === 'coilS' ? 'S' : 'A', dia: F.coil, turns } : null;
      const wallT = rt.ties.filter(t => t.wall).length;
      r.detail = `${what} ${fmt(max)}, ${spare >= 0 ? fmt(spare) + ' spare' : 'does not reach'}` + (rt.ties.length ? ` · ${rt.ties.length} fixings (${wallT} wall clips, ${rt.ties.length - wallT} ties or stick-on clips)` : '')
        + (spare > 2 ? hk.spare === 'none' ? ' · spare left loose' : turns >= 1 ? ` · spare coiled in ${turns.toFixed(1)} turns of ${fmt(F.coil)}, strapped at the ${r.coil.at === 'A' ? o.name : to.name} end` : ` · spare taken up as one slack loop at the ${r.coil.at === 'A' ? o.name : to.name} end` : '');
      hk.runs.push(r); return;
    }
    const cands = src[pt.k].filter(q => q.o !== o && !(pt.k === 'power' && q.o.outlet && pt.amps > 12)); if (!cands.length) { missing.add(pt.k); return; }
    const want = o.hookTo && o.hookTo[pt.k + i], to = (want && cands.find(q => q.o.id === want)) || cands.reduce((a, b) => Math.hypot(a.p.x - P.x, a.p.y - P.y) <= Math.hypot(b.p.x - P.x, b.p.y - P.y) ? a : b);
    const rt = hookRoute(P, to.p, pt.k, opens), r = { id: 'hk:' + o.id + ':' + pt.k + i, key: pt.k + i, kind: pt.k, from: o.name, to: to.name, objId: o.id, pts: rt.pts, len: rt.len, bends: rt.bends, flags: rt.flags, fall: rt.fall };
    const pins = o.pins && o.pins[pt.k + i]; if (pins && pins.length) { const pr = pinRoute(P, pins, to.p, null); r.pts = pr.pts; r.len = pr.len; r.bends = pr.bends; r.flags = r.flags.filter(f => !/floor|doorway|fall/.test(f)); r.pinned = true; }
    Object.assign(r, hookSize(r, pt)); hk.runs.push(r);
  });
  const isStrip = id => { const q = state.objects.find(x => x.id === id); return !!q && q.type === 'powerstrip'; };
  const loadOf = (id, d = 0) => d > 8 ? 0 : hk.runs.filter(r => r.toId === id && r.kind === 'power').reduce((a, r) => a + (isStrip(r.objId) ? loadOf(r.objId, d + 1) : r.amps), 0);
  for (const st of live.filter(q => q.type === 'powerstrip')) { const load = loadOf(st.id), own = hk.runs.find(r => r.objId === st.id); if (own) { own.detail += ` · carries ${load} A`; if (load > 12) own.flags.push(`${load} A through ${st.name}: over the 12 A a 15 A strip or cord carries all day`); if (isStrip(own.toId)) own.flags.push(`plugged into ${own.to}: that one carries everything on both. Fire codes and strip makers ask for each strip to go straight to the wall`); } }
  for (const k of missing) hk.notes.push(`No ${HK[k].name.toLowerCase()} point in the room, so nothing that needs it is connected. Add one from the library.`);
  for (const r of hk.runs) {
    if (state.hidden[r.id] || state.hidden['f-hook'] || !hk.show[r.kind]) continue;
    const on = state.sel?.kind === 'hookup' && state.sel.id === r.id, mat = r.hose && r.flags.length ? hookMat('short', on) : hookMat(r.kind, on), rad = (r.hose ? r.flex.dia / 2 + 0.08 : HK[r.kind].r) * (on ? 1.35 : 1) * K, g = new THREE.Group(); g.name = r.id; g.renderOrder = 3;
    r.pts.forEach((p, i) => { const w = toW(p.x, p.y, p.z), b = new THREE.Mesh(HK_BALL, mat); b.position.copy(w); b.scale.setScalar(rad * 1.12); b.raycast = () => {}; g.add(b);
      if (!i) return; const a = toW(r.pts[i - 1].x, r.pts[i - 1].y, r.pts[i - 1].z), dir = w.clone().sub(a), L = dir.length(); if (L < 1e-5) return;
      const c = new THREE.Mesh(HK_CYL, mat); c.position.copy(a).add(w).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); c.scale.set(rad, L, rad); c.raycast = () => {}; g.add(c); });
    if (r.hose) { // the spare coiled at one end, and the points where the run is fixed
      if (r.coil) { const E = r.coil.at === 'A' ? r.pts[0] : r.pts[r.pts.length - 1], t = new THREE.Mesh(new THREE.TorusGeometry(r.coil.dia / 2 * K, r.flex.dia / 2 * K * Math.min(3, Math.max(1, r.coil.turns)), 8, 28), mat); t.position.copy(toW(E.x, E.y, Math.max(r.coil.dia / 2 + 1, E.z - r.coil.dia / 2 - 1))); t.raycast = () => {}; g.add(t); }
      if (hk.ties) for (const t of r.ties) { const m = new THREE.Mesh(HK_TIE, hookMat('tie', false)); m.position.copy(toW(t.x, t.y, t.z)); m.scale.setScalar((t.wall ? 0.9 : 0.7) * K); m.raycast = () => {}; g.add(m); }
    }
    hookRoot.add(g);
  }
  const sig = hk.wall + hk.flex + hk.spare + hk.ties + JSON.stringify(hk.show) + hk.notes.length + hk.runs.map(r => r.id + Math.round(r.len) + r.bends + r.size + r.flags.length + (state.hidden[r.id] ? 'h' : '')).join('|');
  if (sig !== hk.sig) { hk.sig = sig; renderTree(); if (!state.sel || state.sel.kind === 'hookup') renderInspector(); hookPopRender(); }
}
let hkSelWas = null;
function hookFrame() {
  const selId = state.sel?.kind === 'hookup' ? state.sel.id : null;
  if (hk.rev !== sceneRev || selId !== hkSelWas) { hkSelWas = selId; if (hk.on || hookRoot.children.length) hookBuild(); else hk.rev = sceneRev; }
  if (!hk.on || !selId) return; const r = hk.runs.find(q => q.id === selId); if (!r) return;
  let best = 0, at = null; for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); if (L > best) { best = L; at = toW((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); } }
  if (at) lbl('hook', at, `${HK[r.kind].name} · ${r.size} · ${fmt(r.len)}`, 'acc');
}
function hookReach() { // while a thing on hoses is selected or being moved, say whether each hose still reaches
  if (!hk.on) return; const o = sel(); if (!o) return;
  hk.runs.forEach((r, i) => { if (r.hose && r.objId === o.id && !state.hidden[r.id]) { const m = r.pts[Math.floor(r.pts.length / 2)]; lbl('reach' + i, toW(m.x, m.y, m.z), r.spare < 0 ? (r.size === 'cord' ? 'Cord ' : 'Hose ') + fmt(-r.spare) + ' short' : fmt(r.spare) + ' spare', r.spare < 0 ? '' : 'acc'); } });
}
function hookSeed(force) { // a starter set of service points, so there is something to connect to; they are ordinary objects to drag to where the real ones are
  if (!force && state.objects.some(o => o.type === 'service')) return false;
  const mk = (name, at) => { const L = LIB.find(l => l.type === 'service' && l.name === name), o = { ...L, id: uid('o'), ...at, rot: at.rot || 0 }; delete o.icon; delete o.z0; o.z = at.z ?? L.z0; if (force || !state.objects.some(q => q.type === 'service' && q.name === name)) state.objects.push(o); };
  mk('Cold water supply', { x: 8, y: ROOM.d - 2 }); mk('Drain stack', { x: 46, y: ROOM.d - 2.5 }); mk('Gas supply', { x: 2, y: 40, rot: 90 }); mk('Outlet', { x: 36, y: ROOM.d - 1, z: 44 });
  syncAllObjects(); applyVisibility(); commit(); return true;
}
function hookToggle(on) {
  if (!on && state.tool === 'hookup') setTool('select');
  hk.on = on; const b = $('#bHook'); if (b) b.classList.toggle('on', on); try { localStorage.setItem('reno-layout-editor:hookups', JSON.stringify({ on, wall: hk.wall, show: hk.show })); } catch (e) {}
  if (on && hookSeed(false)) toast('Hookups on. Starter points are on the walls: cold water, the drain, gas and an outlet. Drag them to where yours are; add more outlets, a panel or a vent exit from the library.');
  hk.rev = -1; renderAll();
}
function hookPanel() { // extra inspector sections: a summary when nothing is selected, a run's details, an object's connections
  const S = state.sel;
  if (S?.kind === 'hookup') { const r = hk.runs.find(q => q.id === S.id); if (!r) return '';
    return `<div class="sec"><div class="sec-h"><i class="ph ${HK_ICON[r.kind]}"></i>${HK[r.kind].name} run</div>
      <dl class="readout"><dt>From</dt><dd>${esc(r.from)}</dd><dt>To</dt><dd>${esc(r.to)}</dd><dt>Length</dt><dd style="color:var(--color-accent-300)">${fmt(r.len)}</dd><dt>Bends</dt><dd>${r.bends}</dd><dt>Size</dt><dd>${esc(r.size)}</dd>${r.detail ? `<dt>Basis</dt><dd>${esc(r.detail)}</dd>` : ''}</dl>${r.path ? `<p class="hint" style="font-size:12px;margin:6px 0 0"><b>How to run it:</b> ${esc(r.path)}</p>` : ''}
      ${r.flags.map(f => `<p class="hint" style="font-size:12px;margin:6px 0 0;color:var(--color-warning-300,#ffcf70)"><i class="ph ph-warning"></i> ${esc(f)}</p>`).join('')}
      <p class="hint" style="font-size:12px;opacity:.7;margin:8px 0 0">${r.pinned ? 'The route runs through your points.' : 'The route is worked out and redraws when anything moves.'} Drag a point to move it, Shift-drag to move it up or down, drag a + to add one, double-click a point to remove it. Sizes are rule-of-thumb figures for planning.</p>
      ${(() => { const ob = state.objects.find(q => q.id === r.objId); return ob && ((ob.hookTo && ob.hookTo[r.key]) || (r.kind === 'power' && ob.plugTo)) ? '<div class="btnrow"><button class="btn btn-secondary" data-a="hkNearest"><i class="ph ph-map-pin"></i>Back to the nearest point</button></div>' : ''; })()}
      ${r.pinned ? '<div class="btnrow"><button class="btn btn-secondary" data-a="hkUnpin"><i class="ph ph-arrow-counter-clockwise"></i>Back to the worked-out route</button></div>' : ''}</div>`; }
  if (S?.kind === 'object') { const o = sel(), ps = o && (PORTS[o.type] || []).filter(p => !p.src); if (!ps || !ps.length) return '';
    return `<div class="sec"><div class="sec-h"><i class="ph ph-plugs-connected"></i>Hookups</div>${ps.map(p => { const onNow = o.noHook ? !o.noHook.includes(p.k) : !p.opt || (o.hook || []).includes(p.k); return `<label class="chk"><input type="checkbox" data-k="hk_port_${p.k}"${onNow ? ' checked' : ''}>${HK[p.k].name}${p.note ? ' · ' + esc(p.note) : ''}</label>`; }).join('')}${ps.some(p => p.hose) ? `<label class="chk"><input type="checkbox" data-k="hk_built"${o.builtIn ? ' checked' : ''}>Built in (fixed pipework, not hoses)</label>${o.builtIn ? '' : `<div class="kv c2">${ps.some(p => p.hose === 'hoseLen') ? num('hk_len_hoseLen', 'Hose length', o.hoseLen > 0 ? o.hoseLen : HOSE_DEF.hoseLen, 1) : ''}${ps.some(p => p.hose === 'cordLen') ? num('hk_len_cordLen', 'Cord length', o.cordLen > 0 ? o.cordLen : HOSE_DEF.cordLen, 1) : ''}</div>${ps.some(p => p.hose === 'cordLen') ? plugField(o, ps.some(p => p.strip)) : ''}${o.type === 'powerstrip' ? '<div class="btnrow"><button class="btn btn-secondary" data-a="hkSuggest"><i class="ph ph-magic-wand"></i>Find the best spot for it</button></div>' : ''}<p class="hint" style="font-size:12px;opacity:.7;margin:6px 0 0">Lengths are guesses until you measure yours. A hose turns red where it no longer reaches.</p>`}` : ''}${hk.on ? '' : '<p class="hint" style="font-size:12px;opacity:.7;margin:6px 0 0">Turn on Hookups in the top bar to see the runs.</p>'}</div>`; }
  return '';
}
function hookOptsHTML() {
  const tot = {}; for (const r of hk.runs) { const t = tot[r.kind] || (tot[r.kind] = { n: 0, len: 0, bends: 0 }); t.n++; t.len += r.len; t.bends += r.bends; }
  const warn = hk.runs.filter(r => r.flags.length).length;
  return `<div class="sec"><div class="sec-h"><i class="ph ph-plugs-connected"></i>Hookups</div>
    <dl class="readout">${Object.keys(HK).map(k => `<dt><label class="chk" style="margin:0"><input type="checkbox" data-k="hk_show_${k}"${hk.show[k] ? ' checked' : ''}><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${HK[k].color};margin-right:6px"></span>${HK[k].name}</label></dt><dd>${tot[k] ? tot[k].n + ' · ' + fmt(tot[k].len) : 'none'}</dd>`).join('')}</dl>
    <div class="field"><label for="i_hkwall">Runs go</label><select class="input" id="i_hkwall" data-k="hk_wall"><option value="surface"${hk.wall === 'surface' ? ' selected' : ''}>On the wall surface (exposed)</option><option value="inwall"${hk.wall === 'inwall' ? ' selected' : ''}>Inside the walls</option></select></div>
    <div class="field"><label for="i_hkflex">Cords and hoses run</label><select class="input" id="i_hkflex" data-k="hk_flex">${[['hug', 'Hugging edges, least in view'], ['walls', 'Along the walls and trim'], ['straight', 'Straight across (shortest)']].map(([v, t]) => `<option value="${v}"${hk.flex === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
    <div class="field"><label for="i_hkspare">Spare length</label><select class="input" id="i_hkspare" data-k="hk_spare">${[['coilA', 'Coiled and strapped at the appliance'], ['coilS', 'Coiled and strapped at the outlet or tap'], ['none', 'Left loose']].map(([v, t]) => `<option value="${v}"${hk.spare === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
    <label class="chk"><input type="checkbox" data-k="hk_ties"${hk.ties ? ' checked' : ''}>Show where to fix them</label>
    ${warn ? `<p class="hint" style="font-size:12px;margin:6px 0 0;color:var(--color-warning-300,#ffcf70)"><i class="ph ph-warning"></i> ${warn} run${warn === 1 ? ' has' : 's have'} a problem. They are dimmed in the list.</p>` : ''}
    ${hk.notes.map(n => `<p class="hint" style="font-size:12px;margin:6px 0 0;opacity:.8">${esc(n)}</p>`).join('')}
    <div class="btnrow"><button class="btn btn-secondary" data-a="hkCsv"><i class="ph ph-table"></i>Schedule (CSV)</button><button class="btn btn-secondary" data-a="hkSeed"><i class="ph ph-plus"></i>Starter points</button></div></div>`;
}
function hookField(k, el) {
  if (k === 'hk_plug') { const o = sel(); if (o) { if (el.value) o.plugTo = el.value; else delete o.plugTo; commit(); hk.rev = -1; } return; }
  if (k === 'hk_built') { const o = sel(); if (o) { o.builtIn = el.checked; commit(); renderInspector(); } return; }
  if (k.startsWith('hk_len_')) { const o = sel(), v = parseFloat(el.value); if (o && v > 0) { o[k.slice(7)] = v; sceneRev++; el.addEventListener('change', () => commit(), { once: true }); } return; }
  if (k === 'hk_wall') hk.wall = el.value; else if (k === 'hk_flex') hk.flex = el.value; else if (k === 'hk_spare') hk.spare = el.value; else if (k === 'hk_ties') hk.ties = el.checked; else if (k.startsWith('hk_show_')) hk.show[k.slice(8)] = el.checked;
  else if (k.startsWith('hk_port_')) { const o = sel(), kind = k.slice(8); if (!o) return; const ps = (PORTS[o.type] || []).filter(p => !p.src);
    const offNow = new Set(o.noHook || ps.filter(p => p.opt && !(o.hook || []).includes(p.k)).map(p => p.k)); if (el.checked) offNow.delete(kind); else offNow.add(kind); o.noHook = [...offNow]; delete o.hook; commit(); return; }
  try { localStorage.setItem('reno-layout-editor:hookups', JSON.stringify({ on: hk.on, wall: hk.wall, show: hk.show, flex: hk.flex, spare: hk.spare, ties: hk.ties })); } catch (e) {}
  hk.rev = -1; hk.sig = '';
}
function hookCsv() {
  const q = v => '"' + String(v).replace(/"/g, '""') + '"', rows = [['Trade', 'From', 'To', 'Length (in)', 'Length (ft)', 'Bends', 'Size', 'Basis', 'Notes']];
  for (const r of hk.runs) rows.push([HK[r.kind].name, r.from, r.to, r.len.toFixed(1), (r.len / 12).toFixed(1), r.bends, r.size, (r.detail || '') + (r.path ? ' | ' + r.path : ''), r.flags.join('; ')]);
  dl(new Blob([rows.map(r => r.map(q).join(',')).join('\n')], { type: 'text/csv' }), 'm00v-hookup-schedule.csv'); toast('Saved the hookup schedule: ' + hk.runs.length + ' runs');
}
function initHooks() {
  $('#tSnap').insertAdjacentHTML('beforebegin', '<button class="tb" id="bHook" title="Hookups: connect every appliance to water, drain, gas, power and flue, routed round the walls"><i class="ph ph-plugs-connected"></i><span class="tl">Hookups</span></button>');
  $('#bHook').addEventListener('click', e => { e.stopPropagation(); if (!hk.on) { hookToggle(true); state.sel = null; setTool('hookup'); renderAll(); } else if (state.tool === 'hookup') setTool('select'); else { state.sel = null; setTool('hookup'); renderAll(); } hookPopRender(); });
  $('#bHook').insertAdjacentHTML('afterend', '<button class="tb icon" id="bHookOpt" title="Hookup options: what to show, how runs go, the schedule" style="width:18px;margin-left:-2px"><i class="ph ph-caret-down" style="font-size:12px"></i></button>');
  $('#bHookOpt').addEventListener('click', e => { e.stopPropagation(); hookPopOpen(); });
  try { const d = JSON.parse(localStorage.getItem('reno-layout-editor:hookups') || 'null'); if (d) { if (d.flex) hk.flex = d.flex; if (d.spare) hk.spare = d.spare; if (d.ties === false) hk.ties = false; hk.wall = d.wall === 'inwall' ? 'inwall' : 'surface'; Object.assign(hk.show, d.show || {}); if (d.on) { hk.on = true; $('#bHook').classList.add('on'); } } } catch (e) {}
}
initHooks();


// ---------- flexible runs: cords and hoses, run the way a person would run them ----------
// A cord or hose has a set length. It follows edges that are already there: the foot of the wall, the trim, the ceiling line, room
// corners, and the legs and rims of furniture. Each kind of edge has a price for how much it shows; the run takes the cheapest way,
// then says where to fix it, and what to do with the length left over. Doorways are crossed overhead, never along the floor.
const FLEX = { cord: { dia: 0.35, bend: 1.4, clip: 16, coil: 5 }, hose: { dia: 0.8, bend: 4.5, clip: 26, coil: 10 } }; // inches: thickness, tightest bend, spacing of fixings, coil across
const FLEX_SKIP = new Set(['service', 'door', 'window', 'curtain', 'clearance', 'person', 'pendant', 'powerstrip']);
function flexGraph(live, opens, withObjects) {
  const N = [], A = [], d3 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  const add = (x, y, z, wall) => { N.push({ x, y, z, wall: !!wall }); A.push([]); return N.length - 1; };
  const link = (a, b, f, kind, name) => { const d = d3(N[a], N[b]); if (d < 1e-4) return; A[a].push([b, d * f, d, kind, name]); A[b].push([a, d * f, d, kind, name]); };
  const solid = live.filter(o => !FLEX_SKIP.has(o.type)), feet = solid.map(o => ({ o, f: footprint(o) }));
  const st = new Set(); PE.forEach(e => st.add(+e.s0.toFixed(2))); for (let q = 0; q < PL; q += 12) st.add(q); for (const op of opens) if (op.door) { st.add(+pmod(op.s0 - 2).toFixed(2)); st.add(+pmod(op.s1 + 2).toFixed(2)); }
  const ss = [...st].sort((a, b) => a - b), corner = q => PE.some(e => Math.abs(e.s0 - q) < 0.02), inDoor = q => opens.some(op => op.door && pmod(q - op.s0 + 1) <= op.s1 - op.s0 + 2);
  const LV = [[0.6, 1, 'along the foot of the wall'], [49.6, 1.6, 'along the top of the trim'], [119, 1.9, 'along the ceiling line']], idx = [];
  ss.forEach((q, i) => { const p = perimAt(q), x = p.x + p.nx * 0.6, y = p.y + p.ny * 0.6, hid = feet.some(({ f }) => x > f.minX - 4 && x < f.maxX + 4 && y > f.minY - 4 && y < f.maxY + 4);
    idx[i] = LV.map(l => add(x, y, l[0], true)); N[idx[i][0]].hid = hid; N[idx[i][0]].floor = true;
    for (let l = 0; l < 2; l++) link(idx[i][l], idx[i][l + 1], corner(q) ? 1.15 : inDoor(q) ? 9 : hid && l === 0 ? 1 : 2.3, corner(q) ? 'up the corner' : hid ? 'up the wall behind the furniture' : 'up the open wall'); });
  ss.forEach((q, i) => { const j = (i + 1) % ss.length, mid = pmod(q + pmod(ss[j] - q) / 2), door = inDoor(mid);
    LV.forEach((l, k) => { if (door && k < 2) return; link(idx[i][k], idx[j][k], l[1] * (k === 0 && N[idx[i][0]].hid && N[idx[j][0]].hid ? 0.6 : 1), door ? 'over the doorway at the ceiling line' : l[2]); }); });
  const floorIdx = idx.map(r => r[0]), tops = [];
  if (withObjects) for (const o of solid) { const z0 = (o.z || 0) + 0.4, z1 = (o.z || 0) + o.h, c = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([u, b]) => portPos(o, { u, b, z: 0 }));
    const bot = c.map(p => add(p.x, p.y, z0)), top = c.map(p => add(p.x, p.y, z1));
    for (let i = 0; i < 4; i++) { link(bot[i], bot[(i + 1) % 4], 1.1, 'round the foot', o.name); link(top[i], top[(i + 1) % 4], 2, 'along the top edge', o.name); link(bot[i], top[i], 1.15, 'down the leg', o.name); tops.push({ i: top[i], o }); }
    if ((o.z || 0) < 2) for (const b of bot) { let best = -1, bd = 1e9; for (const f of floorIdx) { const d = d3(N[b], N[f]); if (d < bd) { bd = d; best = f; } } if (bd <= 60) link(b, best, bd <= 6 ? 1 : 3, bd <= 6 ? 'to the wall' : 'across the floor (tape it down or cover it)'); }
    o._bot = bot; }
  if (withObjects) for (const o of solid) if ((o.z || 0) >= 2) for (const b of o._bot) { let best = null, bd = 30; for (const t of tops) if (t.o !== o && Math.abs(N[t.i].z - (o.z || 0)) < 2.5) { const d = d3(N[b], N[t.i]); if (d < bd) { bd = d; best = t; } } if (best) link(b, best.i, 1.3, 'across the top', best.o.name); }
  for (const o of solid) delete o._bot;
  return { N, A, add, link, d3, floorIdx };
}
function flexAttach(g, P) { const i = g.add(P.x, P.y, P.z), near = g.N.map((n, j) => [g.d3(n, P), j]).filter(q => q[1] !== i).sort((a, b) => a[0] - b[0]).slice(0, 6); for (const [, j] of near) g.link(i, j, 2.4, 'free through the air'); return i; }
function flexDijkstra(g, src) { const n = g.N.length, cost = new Float64Array(n).fill(Infinity), len = new Float64Array(n), prev = new Int32Array(n).fill(-1), pe = new Array(n), done = new Uint8Array(n); cost[src] = 0;
  for (;;) { let u = -1, b = Infinity; for (let i = 0; i < n; i++) if (!done[i] && cost[i] < b) { b = cost[i]; u = i; } if (u < 0) break; done[u] = 1;
    for (const e of g.A[u]) if (cost[u] + e[1] < cost[e[0]]) { cost[e[0]] = cost[u] + e[1]; len[e[0]] = len[u] + e[2]; prev[e[0]] = u; pe[e[0]] = e; } }
  return { cost, len, prev, pe }; }
function flexRoute(g, P, Q, F) {
  const a = flexAttach(g, P), b = flexAttach(g, Q); g.link(a, b, 9, 'straight through the air');
  const r = flexDijkstra(g, a), ids = [], steps = [], ties = []; for (let u = b; u >= 0; u = r.prev[u]) ids.unshift(u);
  for (let i = 1; i < ids.length; i++) { const e = r.pe[ids[i]], last = steps[steps.length - 1]; if (last && last.kind === e[3] && last.name === e[4]) last.len += e[2]; else steps.push({ kind: e[3], name: e[4], len: e[2] });
    const p0 = g.N[ids[i - 1]], p1 = g.N[ids[i]], free = e[3].includes('air'), wall = p0.wall && p1.wall;
    if (!free) { const n = Math.max(1, Math.round(e[2] / F.clip)); for (let k = (i === 1 ? 1 : 0); k < n; k++) { const t = k / n; ties.push({ x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t, z: p0.z + (p1.z - p0.z) * t, wall }); } } }
  const pts = ids.map(i => ({ x: g.N[i].x, y: g.N[i].y, z: g.N[i].z })); let bends = 0;
  for (let i = 2; i < pts.length; i++) { const u = [pts[i - 1].x - pts[i - 2].x, pts[i - 1].y - pts[i - 2].y, pts[i - 1].z - pts[i - 2].z], w = [pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y, pts[i].z - pts[i - 1].z], lu = Math.hypot(...u), lw = Math.hypot(...w); if (lu && lw && (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (lu * lw) < 0.985) bends++; }
  return { pts, len: r.len[b] + bends * F.bend * 0.43, steps, bends, ties }; // a bend of radius r uses a little more than the square corner drawn
}
function hookSuggest(o) { // try the strip at every wall foot and every furniture corner; keep the spot where the most cords reach and the least shows
  const live = state.objects.filter(q => objVisible(q)), opens = hookOpenings(), g = flexGraph(live.filter(q => q !== o), opens, true), cands = g.N.map((n, i) => i);
  const users = []; for (const q of live) if (q !== o && !q.builtIn) for (const pt of PORTS[q.type] || []) if (pt.hose === 'cordLen' && !pt.strip) users.push({ q, p: portPos(q, pt), max: q.cordLen > 0 ? q.cordLen : HOSE_DEF.cordLen });
  const outs = live.filter(q => q.type === 'service' && q.outlet); if (!outs.length) { toast('There is no wall outlet to plug the strip into. Add an Outlet first.'); return; } if (!users.length) { toast('Nothing in the room has a cord to plug in.'); return; }
  const own = o.cordLen > 0 ? o.cordLen : HOSE_DEF.cordLen, dU = users.map(u => flexDijkstra(g, flexAttach(g, u.p))), dO = outs.map(q => flexDijkstra(g, flexAttach(g, { x: q.x, y: q.y, z: (q.z || 0) + q.h / 2 })));
  let best = null; for (const i of cands) { let oc = Infinity, ol = Infinity; for (const d of dO) if (d.cost[i] < oc) { oc = d.cost[i]; ol = d.len[i]; } if (ol > own) continue;
    let reach = 0, cost = oc; dU.forEach((d, k) => { if (d.len[i] <= users[k].max) { reach++; cost += d.cost[i]; } }); if (!best || reach > best.reach || (reach === best.reach && cost < best.cost)) best = { i, reach, cost }; }
  if (!best || !best.reach) { toast('No spot lets the strip reach an outlet and anything with a cord. A longer cord or another outlet is needed.'); return; }
  const n = g.N[best.i]; o.x = +n.x.toFixed(1); o.y = +n.y.toFixed(1); o.z = n.z < 2 ? 0 : +n.z.toFixed(1); syncObj(o); commit(); renderAll();
  toast(`Strip placed: ${best.reach} of ${users.length} cord${users.length === 1 ? '' : 's'} reach it from here${best.reach < users.length ? '. The rest need a longer cord or a second strip' : ''}.`);
}


// ---------- HUD: what shows when you point at something, and how pointed-at and selected things are highlighted ----------
const NOTE_TYPES = [
  { id: 'budget', name: 'Budget', icon: 'ph-coin', fields: [['price', 'Price', '$'], ['source', 'Source', 'shop, link, maker'], ['link', 'Link', 'URL']] },
  { id: 'specs', name: 'Specs', icon: 'ph-wrench', fields: [['materials', 'Made of', 'steel, oak, …'], ['weight', 'Weight', 'lbs'], ['finish', 'Finish', 'matte, gloss, …']] },
  { id: 'general', name: 'Note', icon: 'ph-note', fields: [['text', 'Note', '']] },
  { id: 'todo', name: 'To-do', icon: 'ph-check-square', fields: [['text', 'Task', ''], ['done', 'Done', 'checkbox']] },
  { id: 'measure', name: 'Measurement', icon: 'ph-ruler', fields: [['label', 'What', ''], ['value', 'Value', '0'], ['unit', 'Unit', 'in']] },
];
const HUD_F = [['name', 'Name'], ['type', 'Type'], ['size', 'Size'], ['pos', 'Position'], ['elev', 'Elevation'], ['rot', 'Turned'], ['group', 'Group'], ['material', 'Material'], ['model', 'Shown as'], ['price', 'Price'], ['source', 'Source'], ['notes', 'Notes'], ['hookups', 'Hookups'], ['locked', 'Locked']];
const HL_MODES = [['none', 'Nothing'], ['outline', 'Outline'], ['glow', 'Glow'], ['spot', 'Spotlight']];
const hl = { on: true, f: { name: true, type: true, size: true, price: true, source: true }, hoverStyle: 'outline', selStyle: 'outline', box: true, hoverColor: '#ffd166', selColor: '#b9aeff', dim: 0.55, hover: null, hx: 0, hy: 0, row: null };
try { const v = JSON.parse(localStorage.getItem('reno-layout-editor:hud') || 'null'); if (v) for (const k of ['on', 'f', 'hoverStyle', 'selStyle', 'box', 'hoverColor', 'selColor', 'dim']) if (v[k] !== undefined) hl[k] = v[k]; } catch (e) {}
const peekSync = () => document.body.classList.toggle('peek', !!hl.on);
const hlSave = () => { peekSync(); try { localStorage.setItem('reno-layout-editor:hud', JSON.stringify({ on: hl.on, f: hl.f, hoverStyle: hl.hoverStyle, selStyle: hl.selStyle, box: hl.box, hoverColor: hl.hoverColor, selColor: hl.selColor, dim: hl.dim })); } catch (e) {} };
function hudLines(o) {
  const F = hl.f, out = [], L = (k, v) => { if (F[k] && v !== '' && v != null) out.push([HUD_F.find(q => q[0] === k)[1], v]); };
  L('type', (LIB.find(l => l.type === o.type) || {}).name || o.type); L('size', `${fmt(o.w)} × ${fmt(o.d)} × ${fmt(o.h)}`); L('pos', `${fmt(o.x)}, ${fmt(o.y)}`); L('elev', o.z ? fmt(o.z) : 'on the floor'); L('rot', o.rot ? o.rot + '°' : '');
  L('group', o.group ? o.group.split(SEP).join(' › ') : ''); L('material', o.materials || (o.mat && (o.mat.preset || o.mat.tex)) || ''); L('model', o.rep ? 'a model' : '');
  { migrateNotes(o); const ns = o._notes || []; const bp = ns.find(n => n.type === 'budget'); if (bp) { L('price', bp.price || ''); L('source', bp.source || ''); } const gn = ns.find(n => n.type === 'general'); if (gn) L('notes', gn.text || ''); } L('locked', o.locked ? 'yes' : '');
  if (F.hookups && hk.on) { const rs = hk.runs.filter(r => r.objId === o.id); if (rs.length) out.push(['Hookups', rs.map(r => `${HK[r.kind].name} ${fmt(r.len)}${r.flags.length ? ' (!)' : ''}`).join(' · ')]); }
  return out;
}
let hudEl = null;
function hudShow() {
  if (!hudEl) { hudEl = document.createElement('div'); hudEl.id = 'hudTip'; document.body.appendChild(hudEl); }
  const o = hl.on && !drag && hl.hover && state.objects.find(q => q.id === hl.hover);
  if (!o) { hudEl.style.display = 'none'; return; }
  const ls = hudLines(o); if (!hl.f.name && !ls.length) { hudEl.style.display = 'none'; return; }
  hudEl.innerHTML = (hl.f.name ? `<b>${esc(o.name)}</b>` : '') + ls.map(([k, v]) => `<div><span>${esc(k)}</span>${esc(v)}</div>`).join('');
  hudEl.style.display = 'block'; const w = hudEl.offsetWidth, h = hudEl.offsetHeight, x = hl.row ? hl.row.right + 10 : hl.hx + 16, y = hl.row ? hl.row.top : hl.hy + 18;
  hudEl.style.left = Math.min(window.innerWidth - w - 8, x) + 'px'; hudEl.style.top = Math.min(window.innerHeight - h - 8, y) + 'px';
}
function migrateNotes(o) {
  if (o._notes) return;
  o._notes = [];
  if (typeof o.notes === 'string' && o.notes) { o._notes.push({ type: 'general', text: o.notes }); }
  if (o.price || o.source) { o._notes.push({ type: 'budget', price: o.price || '', source: o.source || '', link: '' }); }
  if (o.materials) { o._notes.push({ type: 'specs', materials: o.materials, weight: '', finish: '' }); }
}
function noteHtml(n, ni) {
  const nt = NOTE_TYPES.find(t => t.id === n.type) || NOTE_TYPES[2];
  let h = '<div class="note-entry" data-ni="' + ni + '"><div class="note-h"><i class="ph ' + nt.icon + '"></i>' + nt.name + '<button class="hbtn" data-a="rmNote" data-ni="' + ni + '" title="Remove"><i class="ph ph-x"></i></button></div>';
  for (const [k, label, ph] of nt.fields) {
    if (ph === 'checkbox') {
      h += '<div class="field"><label><input type="checkbox" data-k="note_' + ni + '_' + k + '"' + (n[k] ? ' checked' : '') + '> ' + label + '</label></div>';
    } else {
      h += '<div class="field"><label for="i_n' + ni + k + '">' + label + '</label><input class="input" id="i_n' + ni + k + '" data-k="note_' + ni + '_' + k + '" value="' + esc(n[k] || '') + '" placeholder="' + ph + '" autocomplete="off"></div>';
    }
  }
  return h + '</div>';
}
function detailPanel() { // typed notes: budget, specs, general, todo, measure
  const o = state.sel?.kind === 'object' && sel(); if (!o) return '';
  migrateNotes(o);
  const ns = o._notes;
  let h = '<div class="sec"><div class="sec-h"><i class="ph ph-note-pencil"></i>Notes <span class="cnt-badge">' + ns.length + '</span></div><select class="input note-add" data-k="addNote" style="width:auto;align-self:flex-start;font-size:11px;padding:1px 4px"><option value="">+ Add…</option>' + NOTE_TYPES.map(t => '<option value="' + t.id + '">' + t.name + '</option>').join('') + '</select>';
  h += ns.map((n, i) => noteHtml(n, i)).join('');

  return h + '</div>';
}
// the highlight itself: the pointed-at and selected things are drawn into a mask, then outlined, haloed or spotlit on top of the picture
const hlK = { rt: null, w: 0, h: 0 }, HL_MODE = { none: 0, outline: 1, glow: 2, spot: 3 };
function hlIds(id) { const o = state.objects.find(q => q.id === id); return o ? members(o).map(m => m.id) : []; }
function hlPass() {
  const o = sel(), selIds = o && hl.selStyle !== 'none' ? members(o).map(m => m.id) : [];
  const hovIds = hl.hover && hl.hoverStyle !== 'none' ? hlIds(hl.hover).filter(id => !selIds.includes(id)) : [];
  if (!hovIds.length && !selIds.length) return;
  const size = R.getDrawingBufferSize(new THREE.Vector2()), w = size.x, h = size.y; if (w < 2 || h < 2) return;
  if (!hlK.rt || hlK.w !== w || hlK.h !== h) { if (hlK.rt) hlK.rt.dispose(); hlK.rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); hlK.w = w; hlK.h = h; }
  if (!hlK.quad) {
    hlK.mat = new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide, clippingPlanes: CLIP, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
    hlK.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    hlK.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
      uniforms: { tM: { value: null }, texel: { value: new THREE.Vector2() }, px: { value: 1 }, mH: { value: 1 }, mS: { value: 1 }, cH: { value: new THREE.Color() }, cS: { value: new THREE.Color() }, dim: { value: 0.55 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `varying vec2 vUv; uniform sampler2D tM; uniform vec2 texel; uniform float px; uniform int mH; uniform int mS; uniform vec3 cH; uniform vec3 cS; uniform float dim;
        vec2 at(vec2 o) { return texture2D(tM, vUv + o * texel).rg; }
        void main() {
          vec2 m0 = at(vec2(0.0)), mx = vec2(0.0), bl = vec2(0.0);
          for (int i = 0; i < 16; i++) { float a = float(i) * 0.3927; vec2 d = vec2(cos(a), sin(a)); mx = max(mx, max(at(d * 1.2 * px), at(d * 2.6 * px))); }
          for (int r = 1; r <= 3; r++) for (int i = 0; i < 12; i++) { float a = float(i) * 0.5236 + float(r) * 0.3; bl += at(vec2(cos(a), sin(a)) * float(r) * 5.0 * px); }
          bl /= 36.0;
          vec2 outl = clamp(mx - m0, 0.0, 1.0), halo = clamp(bl * 2.4, 0.0, 1.0) * (1.0 - m0), soft = clamp(bl * 1.6 + m0, 0.0, 1.0);
          float lit = 0.0, any = 0.0; if (mH == 3) { lit = max(lit, soft.x); any = 1.0; } if (mS == 3) { lit = max(lit, soft.y); any = 1.0; }
          float a = any * dim * (1.0 - lit); vec3 col = vec3(0.0);
          float eH = mH == 1 ? outl.x : mH == 2 ? max(halo.x * 0.85, outl.x * 0.7) : mH == 3 ? outl.x * 0.45 : 0.0;
          float eS = mS == 1 ? outl.y : mS == 2 ? max(halo.y * 0.85, outl.y * 0.7) : mS == 3 ? outl.y * 0.45 : 0.0;
          col = col * (1.0 - eH) + cH * eH; a = a * (1.0 - eH) + eH;
          col = col * (1.0 - eS) + cS * eS; a = a * (1.0 - eS) + eS;
          gl_FragColor = vec4(a > 0.0001 ? col / a : vec3(0.0), a); }` }));
    hlK.quad.frustumCulled = false; }
  const mark = (ids, layer, on) => { for (const id of ids) { const g = objGroups.get(id); if (g && g.visible) g.traverse(m => { if (m.isMesh) on ? m.layers.enable(layer) : m.layers.disable(layer); }); } };
  mark(hovIds, 6, true); mark(selIds, 7, true);
  const c = cam(), bg = scene.background, om = scene.overrideMaterial, col = R.getClearColor(new THREE.Color()), al = R.getClearAlpha(), ac = R.autoClear, lay = c.layers.mask;
  scene.background = null; R.setClearColor(0x000000, 0); R.setRenderTarget(hlK.rt); R.clear(); scene.overrideMaterial = hlK.mat; R.autoClear = false;
  if (hovIds.length) { c.layers.set(6); hlK.mat.color.setRGB(1, 0, 0); R.render(scene, c); }
  if (selIds.length) { c.layers.set(7); hlK.mat.color.setRGB(0, 1, 0); R.render(scene, c); }
  c.layers.mask = lay; R.setRenderTarget(null); scene.overrideMaterial = om; scene.background = bg; R.setClearColor(col, al);
  mark(hovIds, 6, false); mark(selIds, 7, false);
  const u = hlK.quad.material.uniforms; u.tM.value = hlK.rt.texture; u.texel.value.set(1 / w, 1 / h); u.px.value = R.getPixelRatio();
  u.mH.value = hovIds.length ? HL_MODE[hl.hoverStyle] : 0; u.mS.value = selIds.length ? HL_MODE[hl.selStyle] : 0; u.cH.value.set(hl.hoverColor); u.cS.value.set(hl.selColor); u.dim.value = hl.dim;
  R.render(hlK.quad, hlK.cam); R.autoClear = ac;
}
let hudPanel = null;
function hudPanelUI() {
  if (!hudPanel) return; const q = id => hudPanel.querySelector('#' + id);
  q('hdOn').checked = hl.on; hudPanel.querySelectorAll('[data-hf]').forEach(c => { c.checked = !!hl.f[c.dataset.hf]; c.disabled = !hl.on; });
  q('hdHov').value = hl.hoverStyle; q('hdSel').value = hl.selStyle; q('hdHovC').value = hl.hoverColor; q('hdSelC').value = hl.selColor; q('hdBox').checked = hl.box; q('hdDim').value = hl.dim;
  q('hdDimL').style.display = hl.hoverStyle === 'spot' || hl.selStyle === 'spot' ? '' : 'none';
  $('#bHud').classList.toggle('on', hl.on);
}
function hudOpen() {
  if (!hudPanel) { hudPanel = document.createElement('div'); hudPanel.id = 'hudPanel'; hudPanel.className = 'elev-sm';
    const sel = (id, v) => `<select id="${id}">${HL_MODES.map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select>`;
    hudPanel.innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px"><b style="flex:1">Peek</b><button class="hbtn" id="hdClose" title="Close"><i class="ph ph-x"></i></button></div>
      <label class="hrow"><input type="checkbox" id="hdOn"> Show what a thing is when you point at it</label>
      <div class="hgrid">${HUD_F.map(([k, t]) => `<label><input type="checkbox" data-hf="${k}">${t}</label>`).join('')}</div>
      <div class="hsub">Highlight</div>
      <div class="hpair"><span>When pointed at</span>${sel('hdHov')}<input type="color" id="hdHovC" title="Colour"></div>
      <div class="hpair"><span>When selected</span>${sel('hdSel')}<input type="color" id="hdSelC" title="Colour"></div>
      <label class="hrow"><input type="checkbox" id="hdBox"> Measured box round the selection</label>
      <label class="hrow" id="hdDimL">Spotlight darkness <input type="range" id="hdDim" min="0.2" max="0.85" step="0.05"></label>
      <p class="note" style="margin:8px 0 0;opacity:.65">Price, source, what it is made of and notes are typed in on a thing's Notes. Pointing at a row in the hierarchy highlights it too.</p>`;
    document.body.appendChild(hudPanel);
    hudPanel.addEventListener('input', e => { const t = e.target; if (t.id === 'hdOn') hl.on = t.checked; else if (t.dataset.hf) hl.f[t.dataset.hf] = t.checked; else if (t.id === 'hdHov') hl.hoverStyle = t.value; else if (t.id === 'hdSel') hl.selStyle = t.value;
      else if (t.id === 'hdHovC') hl.hoverColor = t.value; else if (t.id === 'hdSelC') hl.selColor = t.value; else if (t.id === 'hdBox') hl.box = t.checked; else if (t.id === 'hdDim') hl.dim = +t.value; else return; hlSave(); hudPanelUI(); });
    hudPanel.addEventListener('click', e => { if (e.target.id === 'hdClose') hudPanel.style.display = 'none'; }); }
  const r = $('#bHud').getBoundingClientRect(); hudPanel.style.display = ''; hudPanel.style.top = (r.bottom + 8) + 'px'; hudPanel.style.right = Math.max(8, window.innerWidth - r.right - 80) + 'px'; hudPanelUI();
}
function initHud() {
  const css = document.createElement('style'); css.textContent = `
    #hudTip { position: fixed; z-index: 35; pointer-events: none; display: none; max-width: 280px; padding: 7px 9px; border-radius: 8px; background: color-mix(in srgb, var(--color-surface, #23242c) 94%, transparent); border: 1px solid var(--color-border, #3a3b46); font-size: 11.5px; line-height: 1.45; box-shadow: 0 6px 22px rgba(0,0,0,.35); }
    #hudTip b { display: block; font-size: 12px; margin-bottom: 2px; } #hudTip div { display: flex; gap: 8px; } #hudTip span { opacity: .6; min-width: 62px; flex: none; }
    #hudPanel { position: fixed; z-index: 30; width: 330px; max-width: 92vw; padding: 12px; border-radius: 12px; background: var(--color-surface, #23242c); border: 1px solid var(--color-border, #3a3b46); color: inherit; font-size: 12px; }
    #hudPanel .hrow { display: flex; gap: 6px; align-items: center; margin: 4px 0; } #hudPanel .hgrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3px 8px; margin: 6px 0 4px 20px; font-size: 11.5px; }
    #hudPanel .hgrid label { display: flex; gap: 4px; align-items: center; } #hudPanel .hsub { margin: 10px 0 4px; font-weight: 600; opacity: .8; }
    #hudPanel .hpair { display: grid; grid-template-columns: 1fr 112px 34px; gap: 6px; align-items: center; margin: 4px 0; } #hudPanel select { font: inherit; } #hudPanel input[type=color] { width: 32px; height: 22px; padding: 0; border: 0; background: none; }
    .tr.trk .nm { font-style: italic; } .tr .x.trkmark, .tr .x.boxin { color: var(--color-accent-300, #b9aeff); }`; document.head.appendChild(css);
  $('#bLayouts').insertAdjacentHTML('beforebegin', '<button class="tb icon" id="bHud" title="HUD: what shows when you point at something, and how things are highlighted. Right-click to turn the pointer info on or off."><i class="ph ph-info"></i></button>');
  const peekFlip = () => { hl.on = !hl.on; hlSave(); hudPanelUI(); $('#bHud').classList.toggle('on', hl.on); toast(hl.on ? 'Peek on: point at anything' : 'Peek off'); };
  $('#bHud').addEventListener('click', e => { e.stopPropagation(); peekFlip(); });
  $('#bHud').addEventListener('contextmenu', e => { e.preventDefault(); if (hudPanel && hudPanel.style.display !== 'none') hudPanel.style.display = 'none'; else hudOpen(); });
  peekSync();
  $('#bHud').classList.toggle('on', hl.on);
  stage.addEventListener('pointerleave', () => { hl.hover = null; hudShow(); });
  TREE.addEventListener('mouseover', e => { const r = e.target.closest('.tr'); let id = null;
    if (r && r.dataset.kind === 'object') id = r.dataset.id; else if (r && r.dataset.kind === 'group') { const path = r.dataset.id.slice(4), f = state.objects.find(o => inGroup(o, path)); id = f ? f.id : null; }
    hl.hover = id; hl.row = id ? r.getBoundingClientRect() : null; hudShow(); });
  TREE.addEventListener('mouseleave', () => { hl.hover = null; hl.row = null; hudShow(); });
  stage.addEventListener('pointermove', () => { hl.row = null; }, true);
}
initHud();


// ---------- bring it here: the picked thing follows the pointer until a click puts it down (for things lost somewhere in the scene) ----------
let carry = null;
function carryStart(list) {
  if (state.view === 'front' || state.view === 'side') setView('persp');
  for (const o of list) if (state.hidden[o.id]) { state.hidden[o.id] = false; } applyVisibility();
  carry = { list, home: list.map(o => ({ o, x: o.x, y: o.y, z: o.z })), ax: list[0].x, ay: list[0].y };
  state.sel = { kind: 'object', id: list[0].id }; state.partSel = null; renderAll(); stage.style.cursor = 'grabbing';
  toast(`${list.length > 1 ? list.length + ' things follow' : list[0].name + ' follows'} the pointer. Click in the room to put ${list.length > 1 ? 'them' : 'it'} down; Esc puts ${list.length > 1 ? 'them' : 'it'} back.`);
}
window.addEventListener('pointermove', e => { if (!carry || e.target !== stage) return; const p = planeHit(e, 0); if (!p) return;
  const dx = snapStep(p.x) - carry.ax, dy = snapStep(p.y) - carry.ay; carry.home.forEach(h => { h.o.x = +(h.x + dx).toFixed(2); h.o.y = +(h.y + dy).toFixed(2); syncObj(h.o); }); }, true);
window.addEventListener('pointerdown', e => { if (!carry || e.target !== stage) return; e.stopPropagation(); e.preventDefault(); carry = null; stage.style.cursor = ''; commit(); renderAll(); }, true);
window.addEventListener('keydown', e => { if (!carry || e.key !== 'Escape') return; e.stopPropagation(); carry.home.forEach(h => { h.o.x = h.x; h.o.y = h.y; h.o.z = h.z; syncObj(h.o); }); carry = null; stage.style.cursor = ''; renderAll(); }, true);


// ---------- hookups: a run through points of your own ----------
function pinRoute(P, pins, Q, F) {
  const pts = [P, ...pins.map(p => ({ x: p.x, y: p.y, z: p.z })), Q], ties = []; let len = 0, bends = 0;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); len += d;
    if (F) { const n = Math.max(1, Math.round(d / F.clip)); for (let k = 1; k < n; k++) { const t = k / n; ties.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, wall: false }); } if (i < pts.length - 1) ties.push({ ...b, wall: false }); } }
  for (let i = 2; i < pts.length; i++) { const a = pts[i - 2], b = pts[i - 1], c = pts[i], u = [b.x - a.x, b.y - a.y, b.z - a.z], w = [c.x - b.x, c.y - b.y, c.z - b.z], lu = Math.hypot(...u), lw = Math.hypot(...w); if (lu && lw && (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (lu * lw) < 0.985) bends++; }
  return { pts, len: len + (F ? bends * F.bend * 0.43 : 0), bends, ties, steps: [{ kind: 'through your points', len }] };
}
function stripLoops(self, start) { let cur = state.objects.find(q => q.id === start); for (let n = 0; cur && n < 20; n++) { if (cur.id === self) return true; if (cur.type !== 'powerstrip' || !cur.plugTo) return false; cur = state.objects.find(q => q.id === cur.plugTo); } return !!cur; }
function plugField(o, strip) { // what this cord plugs into: the nearest, or one you choose; a strip or cord can be chained to another
  const opts = state.objects.filter(q => q !== o && ((q.type === 'service' && q.outlet) || (q.type === 'powerstrip' && !stripLoops(o.id, q.id))));
  return `<div class="field"><label for="i_hk_plug">Plugs into</label><select class="input" id="i_hk_plug" data-k="hk_plug"><option value="">The nearest ${strip ? 'wall outlet' : 'outlet or strip'}</option>${opts.map(q => `<option value="${q.id}"${o.plugTo === q.id ? ' selected' : ''}>${esc(q.name)}${q.type === 'powerstrip' ? ' (chained)' : ''}</option>`).join('')}</select></div>`;
}
// the points you drag: every corner of the selected run, and a + halfway along each stretch to make a new one
const pinRoot = new THREE.Group(); pinRoot.renderOrder = 14; overlay.add(pinRoot);
const pinMat = new THREE.MeshBasicMaterial({ color: srgb('#ffffff'), depthTest: false, transparent: true, opacity: 0.95 }), pinMidMat = new THREE.MeshBasicMaterial({ color: srgb('#b9aeff'), depthTest: false, transparent: true, opacity: 0.6 }), PIN_G = new THREE.SphereGeometry(1, 14, 10);
let pinSig = '', pinDrag = null;
const simplify = pts => pts.filter((p, i) => { if (i === 0 || i === pts.length - 1) return true; const a = pts[i - 1], c = pts[i + 1], u = [p.x - a.x, p.y - a.y, p.z - a.z], w = [c.x - p.x, c.y - p.y, c.z - p.z], lu = Math.hypot(...u), lw = Math.hypot(...w); return !(lu < 0.3 || (lu && lw && (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (lu * lw) > 0.999)); });
function pinFrame() {
  const r = hk.on && state.sel?.kind === 'hookup' && hk.runs.find(q => q.id === state.sel.id), o = r && state.objects.find(q => q.id === r.objId);
  if (!r || !o) { if (pinRoot.children.length) { pinRoot.clear(); pinSig = ''; } hk.edit = null; return; }
  const base = r.pinned ? r.pts : simplify(r.pts), sig = r.id + JSON.stringify(base.map(p => [+p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1)]));
  hk.edit = { r, o, base }; if (sig !== pinSig) { pinSig = sig; pinRoot.clear(); pinBuild(base); }
  const ppi = Math.max(0.05, pxPerInchAt()); for (const m of pinRoot.children) m.scale.setScalar((m.userData.kind === 'pin' ? 7 : 5) / ppi * K); // the same size on screen however close you are
}
function pinBuild(base) {
  for (let i = 1; i < base.length - 1; i++) { const m = new THREE.Mesh(PIN_G, pinMat); m.position.copy(toW(base[i].x, base[i].y, base[i].z)); m.scale.setScalar(1.5 * K); m.userData = { kind: 'pin', idx: i - 1 }; m.renderOrder = 15; pinRoot.add(m); }
  for (let i = 1; i < base.length; i++) { const a = base[i - 1], b = base[i]; if (Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) < 6) continue; const m = new THREE.Mesh(PIN_G, pinMidMat); m.position.copy(toW((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2)); m.scale.setScalar(1.05 * K); m.userData = { kind: 'mid', idx: i - 1 }; m.renderOrder = 15; pinRoot.add(m); }
}
const pinHit = e => { if (!hk.edit || e.target !== stage) return null; setRay(e); const h = ray.intersectObjects(pinRoot.children, false)[0]; return h ? h.object.userData : null; };
window.addEventListener('pointerdown', e => {
  if (e.button !== 0) return; const u = pinHit(e); if (!u) return; e.stopPropagation(); e.preventDefault();
  const { o, r, base } = hk.edit, pins = base.slice(1, -1).map(p => ({ x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) })); let idx = u.idx;
  if (u.kind === 'mid') { const a = base[u.idx], b = base[u.idx + 1]; pins.splice(u.idx, 0, { x: +((a.x + b.x) / 2).toFixed(2), y: +((a.y + b.y) / 2).toFixed(2), z: +((a.z + b.z) / 2).toFixed(2) }); idx = u.idx; }
  o.pins = o.pins || {}; o.pins[r.key] = pins; hk.rev = -1;
  pinDrag = { o, key: r.key, idx, z0: pins[idx].z, y0: e.clientY, ppi: Math.max(0.2, pxPerInchAt()) }; controls.enabled = false; stage.style.cursor = 'grabbing';
}, true);
window.addEventListener('pointermove', e => { if (!pinDrag) return; const pins = pinDrag.o.pins && pinDrag.o.pins[pinDrag.key], p = pins && pins[pinDrag.idx]; if (!p) return;
  if (e.shiftKey) p.z = +Math.max(0, Math.min(ROOM.h, pinDrag.z0 + (pinDrag.y0 - e.clientY) / pinDrag.ppi)).toFixed(2);
  else { const h = planeHit(e, p.z); if (h) { p.x = +snapStep(h.x).toFixed(2); p.y = +snapStep(h.y).toFixed(2); } pinDrag.z0 = p.z; pinDrag.y0 = e.clientY; }
  hk.rev = -1; }, true);
window.addEventListener('pointerup', () => { if (!pinDrag) return; pinDrag = null; controls.enabled = true; stage.style.cursor = ''; commit(); renderInspector(); }, true);
window.addEventListener('dblclick', e => { const u = pinHit(e); if (!u || u.kind !== 'pin') return; e.stopPropagation(); const { o, r } = hk.edit, pins = o.pins && o.pins[r.key]; if (!pins) return; pins.splice(u.idx, 1); if (!pins.length) { delete o.pins[r.key]; if (!Object.keys(o.pins).length) delete o.pins; } hk.rev = -1; commit(); renderInspector(); }, true);
// the hookup options, in a panel of their own beside the Hookups button
let hookPop = null;
function hookPopRender() { if (!hookPop || hookPop.style.display === 'none') return; hookPop.querySelector('.tpb').innerHTML = `<div class="pbody"><label class="chk"><input type="checkbox" id="hkPower"${hk.on ? ' checked' : ''}>Hookups on</label></div>` + (hk.on ? hookOptsHTML() : ''); }
function hookPopOpen() {
  if (!hookPop) { hookPop = uiPop('hookPop', 'Hookups'); hookPop.addEventListener('input', e => { const k = e.target.dataset.k; if (k && k.startsWith('hk_')) hookField(k, e.target); });
    hookPop.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'hkCsv') hookCsv(); else if (a === 'hkSeed') { hookSeed(true); hk.rev = -1; renderAll(); toast('Starter points added again: cold water, the drain, gas and an outlet'); } }); }
  uiPopToggle(hookPop, $('#bHookOpt')); hookPopRender();
}

// ---------- boot ----------
state.objects.forEach(syncObj);
stage.setObject(root);
persp.near = 0.02; persp.far = 200; persp.updateProjectionMatrix();
applyLight('studio');
applyAllNodeMats();
let restored = false;
try { const a = JSON.parse(localStorage.getItem(LS_AUTO) || 'null'); if (a && a.objects) { applyLayout(a); restored = true; } } catch (e) {}
// one-time: add the divider shelves to a restored session saved before they existed
try {
  const LS_SEED = 'reno-layout-editor:seed-divider-shelves';
  if (restored && !localStorage.getItem(LS_SEED)) {
    const add = DEFAULT_OBJECTS.filter(o => o.id.startsWith('divider') && !state.objects.some(p => p.id === o.id));
    if (add.length) { state.objects.push(...clone(add)); syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED, '1');
} catch (e) {}
// one-time: split every whole shelf in a restored session into its two halves, and add the scale figure
try {
  const LS_SEED3 = 'reno-layout-editor:seed-split-shelves-person';
  if (restored && !localStorage.getItem(LS_SEED3)) {
    let ch = false;
    state.objects = state.objects.flatMap(o => o.type === 'shelf' && !o.half && !o.group ? (ch = true, splitShelf(o)) : [o]);
    if (!state.objects.some(o => o.type === 'person')) { state.objects.push(clone(DEFAULT_OBJECTS.find(o => o.type === 'person'))); ch = true; }
    if (ch) { syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED3, '1');
} catch (e) {}
// one-time: add the two kitchen islands to a restored session saved before they existed
try {
  const LS_SEED4 = 'reno-layout-editor:seed-kitchen-islands';
  if (restored && !localStorage.getItem(LS_SEED4) && !state.objects.some(o => o.type === 'island')) {
    state.objects.push(...clone(DEFAULT_OBJECTS.filter(o => o.type === 'island' && o.id.startsWith('island')))); syncAllObjects(); commit();
  }
  localStorage.setItem(LS_SEED4, '1');
} catch (e) {}
// one-time: add the hood island to a restored session saved before it existed
try {
  const LS_SEED5 = 'reno-layout-editor:seed-hood-island';
  if (restored && !localStorage.getItem(LS_SEED5) && !state.objects.some(o => o.type === 'hood_island')) {
    state.objects.push(...clone(DEFAULT_OBJECTS.filter(o => o.type === 'hood_island'))); syncAllObjects(); commit();
  }
  localStorage.setItem(LS_SEED5, '1');
} catch (e) {}
// one-time: correct a restored hood island still at its first guessed size (19.5 x 20.5) to the measured 39.5 x 19.5
try {
  const LS_SEED6 = 'reno-layout-editor:seed-hood-island-size';
  if (restored && !localStorage.getItem(LS_SEED6)) {
    let ch = false;
    for (const o of state.objects) if (o.type === 'hood_island' && o.w === 19.5 && o.d === 20.5) { o.w = 39.5; o.d = 19.5; ch = true; }
    if (ch) { syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED6, '1');
} catch (e) {}
// one-time: a restored hood island still at 39.5 x 19.5 gets its measured 23.5 depth
try {
  const LS_SEED7 = 'reno-layout-editor:seed-hood-island-depth';
  if (restored && !localStorage.getItem(LS_SEED7)) {
    let ch = false;
    for (const o of state.objects) if (o.type === 'hood_island' && o.w === 39.5 && o.d === 19.5) { o.d = 23.5; ch = true; }
    if (ch) { syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED7, '1');
} catch (e) {}
// one-time: add the three glazed doors to a restored session saved before they existed
try {
  const LS_SEED8 = 'reno-layout-editor:seed-doors';
  if (restored && !localStorage.getItem(LS_SEED8) && !state.objects.some(o => o.type === 'door')) {
    state.objects.push(...clone(DEFAULT_OBJECTS.filter(o => o.type === 'door'))); syncAllObjects(); commit();
  }
  localStorage.setItem(LS_SEED8, '1');
} catch (e) {}
// one-time: add the bath door to a restored session saved before it existed
try {
  const LS_SEED9 = 'reno-layout-editor:seed-bath-door';
  if (restored && !localStorage.getItem(LS_SEED9) && !state.objects.some(o => o.id === 'doorBath')) {
    state.objects.push(...clone(DEFAULT_OBJECTS.filter(o => o.id === 'doorBath'))); syncAllObjects(); commit();
  }
  localStorage.setItem(LS_SEED9, '1');
} catch (e) {}
// one-time: unlock the doors in a restored session and set the bath door to its measured 29.75 in width
try {
  const LS_SEED10 = 'reno-layout-editor:seed-doors-movable';
  if (restored && !localStorage.getItem(LS_SEED10)) {
    let ch = false;
    for (const o of state.objects) if (o.type === 'door') {
      if (o.locked) { o.locked = false; ch = true; }
      if (o.id === 'doorBath' && o.w === 30) { o.w = 29.75; ch = true; }
    }
    if (ch) { syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED10, '1');
} catch (e) {}
// one-time: add the pantry and hallway doors to a restored session saved before they existed
try {
  const LS_SEED11 = 'reno-layout-editor:seed-pantry-hallway-doors';
  if (restored && !localStorage.getItem(LS_SEED11)) {
    const add = DEFAULT_OBJECTS.filter(o => (o.id === 'doorPantry' || o.id === 'doorHallway') && !state.objects.some(q => q.id === o.id));
    if (add.length) { state.objects.push(...clone(add)); syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED11, '1');
} catch (e) {}
// one-time: add the tankless heater, leather chair and footstool to a restored session saved before they existed
try {
  const LS_SEED12 = 'reno-layout-editor:seed-tankless-chair';
  if (restored && !localStorage.getItem(LS_SEED12)) {
    const add = DEFAULT_OBJECTS.filter(o => ['tankless', 'chair', 'footstool'].includes(o.id) && !state.objects.some(q => q.type === o.type));
    if (add.length) { state.objects.push(...clone(add)); syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED12, '1');
} catch (e) {}
// one-time: measured shelf heights and split points, chair and footstool heights, for a restored session
try {
  const LS_SEED13 = 'reno-layout-editor:seed-shelf-decks-chair-heights';
  if (restored && !localStorage.getItem(LS_SEED13)) {
    let ch = false;
    const SPEC = [{ w: 45.5, d: 20.25, h: 81, sp: 39.5, decks: [19, 26.25, 41.5, 69.5] }, { w: 39.5, d: 14, h: 71, sp: 30.5, decks: [2, 28.5, 32.5, 63.5] }];
    for (const o of state.objects) {
      if (o.type === 'chair' && o.h === 32) { o.h = 35.5; ch = true; }
      if (o.type === 'footstool' && o.h === 15) { o.h = 17.5; ch = true; }
      if (o.type !== 'shelf' || o.decks) continue;
      const S = SPEC.find(q => q.w === o.w && q.d === o.d); if (!S) continue;
      if (o.h === S.h) { o.decks = S.decks.slice(); o.splitAt = S.sp; o.tiers = S.decks.length; ch = true; }
      else if (o.h === S.h / 2 && o.half === 'lower') { o.h = S.sp; o.decks = S.decks.filter(v => v <= S.sp); o.tiers = o.decks.length; ch = true; }
      else if (o.h === S.h / 2 && o.half === 'upper') { if (Math.abs((o.z || 0) - S.h / 2) < 0.01) o.z = S.sp; o.h = S.h - S.sp; o.decks = S.decks.filter(v => v > S.sp).map(v => +(v - S.sp).toFixed(3)); o.tiers = o.decks.length; ch = true; }
    }
    if (ch) { syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED13, '1');
} catch (e) {}
// one-time: shelves split exactly in half again, each with a top shelf; the small ones get their second shelf 6 in lower
try {
  const LS_SEED14 = 'reno-layout-editor:seed-shelf-decks-v2';
  if (restored && !localStorage.getItem(LS_SEED14)) {
    let ch = false;
    const SPEC = [{ w: 45.5, d: 20.25, h: 81, old: 39.5, decks: [19, 26.25, 41.5, 69.5, 81] }, { w: 39.5, d: 14, h: 71, old: 30.5, decks: [2, 22.5, 32.5, 63.5, 71] }];
    for (const o of state.objects) {
      if (o.type !== 'shelf') continue;
      const S = SPEC.find(q => q.w === o.w && q.d === o.d); if (!S) continue;
      const sp = S.h / 2;
      if (o.h === S.h) { o.decks = S.decks.slice(); delete o.splitAt; o.tiers = S.decks.length; ch = true; }
      else if (o.half === 'lower' && (o.h === S.old || o.h === sp)) { o.h = sp; o.decks = S.decks.filter(v => v <= sp); o.tiers = o.decks.length; ch = true; }
      else if (o.half === 'upper' && (o.h === S.h - S.old || o.h === sp)) { if (Math.abs((o.z || 0) - S.old) < 0.01) o.z = sp; o.h = sp; o.decks = S.decks.filter(v => v > sp).map(v => +(v - sp).toFixed(3)); o.tiers = o.decks.length; ch = true; }
    }
    if (ch) { syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED14, '1');
} catch (e) {}
// one-time: the old tank's measured size and place in a restored session, with its vent arm and water lines attached
try {
  const LS_SEED15 = 'reno-layout-editor:seed-old-heater';
  if (restored && !localStorage.getItem(LS_SEED15)) {
    const o = state.objects.find(q => q.id === 'heater' && q.type === 'water_heater');
    if (o && !o.plumbed) {
      if (o.x === 12 && o.y === 31) { o.x = 10.5; o.y = 29.5; }
      if (o.w === 24) { o.w = 15; o.d = 15; }
      if (o.h === 60) o.h = 48;
      if (o.name === 'Water heater') o.name = 'Old water heater';
      o.plumbed = true; syncAllObjects(); commit();
    }
  }
  localStorage.setItem(LS_SEED15, '1');
} catch (e) {}
// one-time: the old tank's measured 56 in height in a restored session
try {
  const LS_SEED16 = 'reno-layout-editor:seed-old-heater-height';
  if (restored && !localStorage.getItem(LS_SEED16)) {
    const o = state.objects.find(q => q.id === 'heater' && q.plumbed && q.h === 48);
    if (o) { o.h = 56; syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED16, '1');
} catch (e) {}
// one-time: name the tankless heater for the unit it is sized on, and add the condensing alternative
try {
  const LS_SEED17 = 'reno-layout-editor:seed-tankless-names';
  if (restored && !localStorage.getItem(LS_SEED17)) {
    let ch = false;
    for (const o of state.objects) if (o.type === 'tankless' && (o.name === 'Tankless water heater (gas)' || o.name === 'Tankless heater')) { o.name = 'Rinnai RE160iN (tankless, non-condensing)'; ch = true; }
    if (!state.objects.some(o => o.type === 'tankless_c')) { state.objects.push(clone(DEFAULT_OBJECTS.find(o => o.id === 'tanklessRX'))); ch = true; }
    if (ch) { syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED17, '1');
} catch (e) {}
// one-time: lower shelf units get their top shelf level with the post tops, and the hood island comes apart into base, frame and hood
try {
  const LS_SEED19 = 'reno-layout-editor:seed-flush-decks-hood-split';
  if (restored && !localStorage.getItem(LS_SEED19)) {
    let ch = false;
    const same = (a, b) => Array.isArray(a) && a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) < 0.01);
    for (const o of state.objects) {
      if (o.type !== 'shelf') continue;
      if (o.half === 'lower' && same(o.decks, [2, 22.5, 32.5])) { o.decks = [2, 22.5, 35.5]; ch = true; }
      if (o.half === 'lower' && same(o.decks, [19, 26.25])) { o.decks = [19, 26.25, 40.5]; o.tiers = 3; ch = true; }
      if (o.half === 'upper' && same(o.decks, [1, 29, 40.5])) { o.decks = [29, 40.5]; o.tiers = 2; ch = true; }
      if (same(o.decks, [2, 22.5, 32.5, 63.5, 71])) { o.decks = [2, 22.5, 35.5, 63.5, 71]; ch = true; }
      if (same(o.decks, [19, 26.25, 41.5, 69.5, 81])) { o.decks = [19, 26.25, 40.5, 69.5, 81]; ch = true; }
    }
    if (state.objects.some(o => o.type === 'hood_island')) { state.objects = state.objects.flatMap(o => o.type === 'hood_island' ? splitHoodIsland(o) : [o]); ch = true; }
    if (ch) { syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED19, '1');
} catch (e) {}
// one-time: add the dishwasher, the kitchen lamp and the curtains to a restored session saved before they existed
try {
  const LS_SEED20 = 'reno-layout-editor:seed-dishwasher-lamp-curtains';
  if (restored && !localStorage.getItem(LS_SEED20)) {
    const add = DEFAULT_OBJECTS.filter(o => ['dishwasher', 'pendant', 'curtain'].includes(o.type) && !state.objects.some(q => q.type === o.type));
    if (add.length) { state.objects.push(...clone(add)); syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED20, '1');
} catch (e) {}
// one-time: move the six curtains onto tension rods inside their openings, unless they have already been moved or resized
try {
  const LS_SEED21 = 'reno-layout-editor:seed-tension-curtains';
  if (restored && !localStorage.getItem(LS_SEED21)) {
    const OLD = {"curtainBigWindow": [32.5, 3.5, 53], "curtainSinkWindow": [23, 153.5, 46], "curtainBedDoor": [88, 2.5, 40], "curtainBackDoor": [111, 160.5, 41], "curtainHallDoor": [129.5, 45, 48], "curtainPantryDoor": [66.5, 153.5, 40]}; let ch = false;
    for (const o of state.objects) { const was = OLD[o.id], now = DEFAULT_OBJECTS.find(q => q.id === o.id);
      if (o.type === 'curtain' && was && now && o.x === was[0] && o.y === was[1] && o.w === was[2]) { Object.assign(o, { x: now.x, y: now.y, z: now.z, w: now.w, h: now.h, tension: true }); ch = true; } }
    if (ch) { syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED21, '1');
} catch (e) {}
// one-time: centre the door curtains in the thickness of their openings, unless they have been moved since
try {
  const LS_SEED22 = 'reno-layout-editor:seed-curtains-centred';
  if (restored && !localStorage.getItem(LS_SEED22)) {
    const WAS = { curtainBedDoor: [88, -4], curtainBackDoor: [111, 167], curtainHallDoor: [135.5, 45], curtainPantryDoor: [66.5, 160] }; let ch = false;
    for (const o of state.objects) { const was = WAS[o.id], now = DEFAULT_OBJECTS.find(q => q.id === o.id); if (was && now && o.x === was[0] && o.y === was[1]) { o.x = now.x; o.y = now.y; ch = true; } }
    if (ch) { syncAllObjects(); commit(); }
  }
  localStorage.setItem(LS_SEED22, '1');
} catch (e) {}
// one-time: add the two sash windows to a restored session saved before they existed
try {
  const LS_SEED25 = 'reno-layout-editor:seed-sash-windows';
  if (restored && !localStorage.getItem(LS_SEED25) && !state.objects.some(o => o.type === 'window')) { state.objects.push(...clone(DEFAULT_OBJECTS.filter(o => o.type === 'window'))); syncAllObjects(); commit(); }
  localStorage.setItem(LS_SEED25, '1');
} catch (e) {}
// one-time: give a restored session the room's finishes on any surface that has not been styled by hand
try {
  const LS_SEED26 = 'reno-layout-editor:seed-room-finishes';
  if (restored && !localStorage.getItem(LS_SEED26)) {
    let ch = false;
    for (const id in DEFAULT_SHELL_MATS) if (!state.shellMats[id]) { state.shellMats[id] = clone(DEFAULT_SHELL_MATS[id]); ch = true; }
    if (ch) { applyAllNodeMats(); commit(); }
  }
  localStorage.setItem(LS_SEED26, '1');
} catch (e) {}
// one-time: second pass of the room's finishes for a restored session. Surfaces still on the first-pass finish move to the new one;
// anything restyled by hand is left alone. Also the bigger rectangular lamp tent and the bed-room door's painted-over glass.
try {
  const LS_SEED27 = 'reno-layout-editor:seed-room-finishes-2';
  if (restored && !localStorage.getItem(LS_SEED27)) {
    const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), was = id => id === 'wainscot' ? OLD_SHELL_MATS.wainscot : id.includes('molding') || id.includes('band') || id.includes('lip') ? OLD_SHELL_MATS.trim : OLD_SHELL_MATS.grey;
    for (const id in DEFAULT_SHELL_MATS) if (!state.shellMats[id] || eq(state.shellMats[id], was(id))) state.shellMats[id] = clone(DEFAULT_SHELL_MATS[id]);
    for (const o of state.objects) {
      if (o.type === 'pendant' && o.w === 24 && o.d === 24 && o.h === 14) { o.z = Math.max(0, (o.z || 0) - 2); o.w = 36; o.d = 24; o.h = 16; if (o.name === 'Kitchen lamp (diffuser)') o.name = 'Kitchen lamp (flash tent)'; }
      if (o.id === 'doorBedRoom') { o.paintedGlass = true; o.worn = true; }
    }
    applyAllNodeMats(); syncAllObjects(); commit();
  }
  localStorage.setItem(LS_SEED27, '1');
} catch (e) {}
// one-time: third pass for a restored session. The wainscot goes back to the plain slats and the floor gets its glossier finish, unless restyled by hand
try {
  const LS_SEED28 = 'reno-layout-editor:seed-room-finishes-3';
  if (restored && !localStorage.getItem(LS_SEED28)) {
    let ch = false;
    for (const id of ['wainscot', 'floor']) if (!state.shellMats[id] || JSON.stringify(state.shellMats[id]) === JSON.stringify(PREV_SHELL_MATS[id])) { state.shellMats[id] = clone(DEFAULT_SHELL_MATS[id]); ch = true; }
    if (ch) { applyAllNodeMats(); commit(); }
  }
  localStorage.setItem(LS_SEED28, '1');
} catch (e) {}
// one-time: put every room surface back on the described finishes, replacing any hand restyling (asked for)
try {
  const LS_SEED29 = 'reno-layout-editor:seed-room-finishes-4';
  if (restored && !localStorage.getItem(LS_SEED29)) { state.shellMats = clone(DEFAULT_SHELL_MATS); applyAllNodeMats(); syncAllObjects(); commit(); }
  localStorage.setItem(LS_SEED29, '1');
} catch (e) {}
// one-time: the glossier grey for walls still on the previous grey in a restored session
try {
  const LS_SEED30 = 'reno-layout-editor:seed-room-finishes-5';
  if (restored && !localStorage.getItem(LS_SEED30)) {
    let ch = false;
    for (const id in state.shellMats) if (JSON.stringify(state.shellMats[id]) === JSON.stringify(PREV_GREY_WALL)) { state.shellMats[id] = clone(GREY_WALL); ch = true; }
    if (ch) { applyAllNodeMats(); commit(); }
  }
  localStorage.setItem(LS_SEED30, '1');
} catch (e) {}
try { const F = 'reno-layout-editor:seed-flue-brick'; if (!localStorage.getItem(F)) { if (!state.shellMats.flue_brick) { state.shellMats.flue_brick = clone(DEFAULT_SHELL_MATS.flue_brick); applyAllNodeMats(); } localStorage.setItem(F, '1'); } } catch (e) {}
try { const F = 'reno-layout-editor:seed-lightwell-name'; if (!localStorage.getItem(F)) { let ch = false; for (const o of state.objects) if (/big window/i.test(o.name || '')) { o.name = o.name.replace(/Big window/, 'Lightwell window').replace(/big window/, 'lightwell window'); ch = true; } if (ch) { commit(); renderAll(); } localStorage.setItem(F, '1'); } } catch (e) {}
loadRealTextures();
try { initTrunk(); } catch (e) { console.warn('Lockbox unavailable:', e && e.message); }
try { initStudy(); } catch (e) { console.warn('Light study unavailable:', e && e.message); }
try { initStyles(); } catch (e) { console.warn('Render styles unavailable:', e && e.message); }
try { modelBrowser = initModelBrowser(); } catch (e) { console.warn('Model browser unavailable:', e && e.message); }
try { deckRefresh(); const md = document.getElementById('mdlg'); if (md) new MutationObserver(() => { if (!md.classList.contains('open')) deckRefresh(); }).observe(md, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
{ // safety net after the one-time upgrades above: never keep two objects with the same id
  const seen = new Set(), n = state.objects.length;
  state.objects = state.objects.filter(o => !seen.has(o.id) && seen.add(o.id));
  if (state.objects.length !== n) { syncAllObjects(); commit(); }
}
if (!restored) { syncAllObjects(); commit(); }
hist = [hist[hist.length - 1]]; hi = 0; updUndo();
applyVisibility(); rebuildMeasures(); applyVisibility(); setView('persp', true); updCut(); renderAll();
if (restored) toast('Restored your last session');

// ---------- the frame: panels off the top bar, resizable panes that scale what is in them, and folding ----------
// The right pane is the card for what is selected. Settings that belong to the whole view (View, Snapping, Scan, Hookups) open from the top bar.
// Dragging a pane's edge resizes the pane and scales what is in it; Shift-dragging resizes it and keeps the size of what is in it (it scrolls).
// Each pane folds from the button on its edge, and every section folds from its heading. All of it is remembered in this browser.
function uiPop(id, title) {
  const d = document.createElement('div'); d.id = id; d.className = 'tpop elev-sm'; d.style.display = 'none';
  d.innerHTML = `<div class="tph"><b>${title}</b><button class="hbtn tpx" title="Close"><i class="ph ph-x"></i></button></div><div class="tpb"></div>`;
  d.querySelector('.tpx').addEventListener('click', () => { d.style.display = 'none'; }); document.body.appendChild(d); uiObserve(d); return d;
}
function uiPopToggle(d, btn) {
  if (d.style.display !== 'none') { d.style.display = 'none'; return; }
  document.querySelectorAll('.tpop, #hudPanel').forEach(q => { if (q !== d) q.style.display = 'none'; });
  d.style.display = ''; if (d.dataset.moved) return; const r = btn.getBoundingClientRect(); d.style.top = (r.bottom + 8) + 'px'; d.style.left = Math.max(8, Math.min(window.innerWidth - d.offsetWidth - 8, r.left - 8)) + 'px';
}
document.addEventListener('pointerdown', e => { const h = e.target.closest && e.target.closest('.tpop .tph'); if (!h || e.button !== 0 || e.target.closest('button')) return; const d = h.closest('.tpop'), r = d.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top; e.preventDefault();
  const mv = ev => { d.dataset.moved = 1; d.style.left = Math.max(0, Math.min(innerWidth - 60, ev.clientX - ox)) + 'px'; d.style.top = Math.max(0, Math.min(innerHeight - 30, ev.clientY - oy)) + 'px'; };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); });
const UI_DEF = { lw: 264, rw: 288, th: 46, lz: 1, rz: 1, tz: 1, fL: false, fR: false, fT: false, secs: {} };
const ui = { ...UI_DEF, secs: {} }; try { Object.assign(ui, JSON.parse(localStorage.getItem('reno-layout-editor:ui') || '{}')); } catch (e) {}
const uiSave = () => { try { localStorage.setItem('reno-layout-editor:ui', JSON.stringify(ui)); } catch (e) {} };
function uiApply() {
  const st = document.documentElement.style; st.setProperty('--lw', ui.lw + 'px'); st.setProperty('--rw', ui.rw + 'px'); st.setProperty('--th', ui.th + 'px');
  st.setProperty('--lz', ui.lz); st.setProperty('--rz', ui.rz); st.setProperty('--tz', ui.tz);
  document.body.classList.toggle('foldL', ui.fL); document.body.classList.toggle('foldR', ui.fR); document.body.classList.toggle('foldT', ui.fT);
  document.querySelector('#hL button i').className = 'ph ' + (ui.fL ? 'ph-caret-right' : 'ph-caret-left');
  document.querySelector('#hR button i').className = 'ph ' + (ui.fR ? 'ph-caret-left' : 'ph-caret-right');
  document.querySelector('#hT button i').className = 'ph ' + (ui.fT ? 'ph-caret-down' : 'ph-caret-up');
  if (barFit) barFit();
}
function uiSecKey(sec) { const h = sec.querySelector(':scope > .sec-h'); if (!h) return ''; if (sec.parentElement && sec.parentElement.id === 'inspector' && sec === sec.parentElement.firstElementChild) return 'card'; return h.textContent.split('·')[0].trim().toLowerCase(); }
const NOTE_Q = 'p.note:not(.keep):not([id]), p.hint[style*="opacity:.7"]';
function uiDecorate(root) {
  root.querySelectorAll('.sec').forEach(sec => { const h = sec.querySelector(':scope > .sec-h'); if (!h) return; const k = uiSecKey(sec);
    if (!h.querySelector('.sfold')) h.insertAdjacentHTML('afterbegin', '<i class="ph ph-caret-down sfold"></i>');
    sec.classList.toggle('sfolded', !!ui.secs[k]); sec.dataset.sk = k; });
  // written instructions are not shown in place: they become what you read when you point at the section's ? (or anywhere on it with Peek on)
  root.querySelectorAll('.sec, .pbody').forEach(box => { const txt = [...box.querySelectorAll(NOTE_Q)].filter(p => p.closest('.sec, .pbody') === box).map(p => p.textContent.trim()).join(' ');
    const h = box.matches('.sec') ? box.querySelector(':scope > .sec-h') : box.closest('.tpop')?.querySelector('.tph b'); let m = h && h.querySelector('.shint');
    if (m) m.remove(); if (txt) { box.dataset.hint = txt; if (h) h.dataset.tt = txt; } else { if (h && box.dataset.hint && h.dataset.tt === box.dataset.hint) delete h.dataset.tt; delete box.dataset.hint; } });
}
function uiObserve(el) { new MutationObserver(() => uiDecorate(el)).observe(el, { childList: true, subtree: true }); uiDecorate(el); }
function initFrame() {
  const css = document.createElement('style'); css.textContent = `
    :root { --lw: 264px; --rw: 288px; --th: 46px; --lz: 1; --rz: 1; --tz: 1; }
    body { grid-template-columns: var(--lw) minmax(0, 1fr) var(--rw) !important; grid-template-rows: var(--th) minmax(0, 1fr) 26px !important; }
    body.foldL { --lw: 16px !important; } body.foldR { --rw: 16px !important; } body.foldT { --th: 10px !important; }
    #top { display: block !important; padding: 0 !important; overflow: hidden; }
    #top > .zm { display: flex; align-items: center; gap: var(--space-3); padding: 0 var(--space-4); height: calc(var(--th) / var(--tz)); zoom: var(--tz); overflow-x: auto; overflow-y: hidden; scrollbar-width: thin; }
    #left > .zm { zoom: var(--lz); } #right > .zm { zoom: var(--rz); }
    body.foldL #left > .zm, body.foldR #right > .zm, body.foldT #top > .zm { display: none; }
    body.foldL #left, body.foldR #right, body.foldT #top { cursor: pointer; overflow: hidden; }
    .uih { position: fixed; z-index: 16; } .uih:hover, .uih.drag { background: color-mix(in srgb, var(--color-accent) 30%, transparent); }
    #hL { top: var(--th); bottom: 26px; left: calc(var(--lw) - 4px); width: 8px; cursor: col-resize; }
    #hR { top: var(--th); bottom: 26px; right: calc(var(--rw) - 4px); width: 8px; cursor: col-resize; }
    #hT { left: 0; right: 0; top: calc(var(--th) - 4px); height: 8px; cursor: row-resize; }
    .uih button { position: absolute; display: grid; place-items: center; border: 1px solid var(--color-border, #3a3b46); background: var(--color-surface); color: var(--color-text); border-radius: 6px; padding: 0; cursor: pointer; opacity: .55; font-size: 11px; }
    .uih button:hover { opacity: 1; } #hL button, #hR button { width: 14px; height: 30px; top: 50%; left: -3px; transform: translateY(-50%); } #hT button { width: 30px; height: 14px; left: 50%; top: -3px; transform: translateX(-50%); }
    .sec-h { cursor: pointer; } .sec-h .sfold { font-size: 10px; margin-left: -2px; transition: transform .12s; } .sec.sfolded > :not(.sec-h) { display: none !important; } .sec.sfolded .sfold { transform: rotate(-90deg); }
    .tpop { position: fixed; z-index: 30; width: 320px; max-width: 92vw; max-height: 78vh; overflow: auto; padding: 10px 2px 6px; border-radius: 12px; background: var(--color-surface, #23242c); border: 1px solid var(--color-border, #3a3b46); color: inherit; font-size: 12px; }
    .tpop .tph { display: flex; align-items: center; gap: 8px; padding: 0 12px 4px; cursor: move; user-select: none; } .tpop .tph b { flex: 1; } .tpop .sec { padding-left: 12px; padding-right: 12px; } .tpop { resize: both; min-width: 200px; min-height: 80px; }`;
  document.head.appendChild(css);
  // wrap each pane's contents so it can be scaled on its own
  for (const id of ['top', 'left', 'right']) { const el = document.getElementById(id), zm = document.createElement('div'); zm.className = 'zm'; while (el.firstChild) zm.appendChild(el.firstChild); el.appendChild(zm); }
  // View (with snapping) and Scan open from the top bar
  $('#views').insertAdjacentHTML('afterend', '<button class="tb" id="bView" title="View: lighting, render style, light study, exposure, section cut, units, snapping"><i class="ph ph-sliders-horizontal"></i><span class="tl">View</span></button><button class="tb icon" id="bScan" title="Scan: load a scan or import a file"><i class="ph ph-scan"></i></button>');
  const viewPop = uiPop('viewPop', 'View'), scanPop = uiPop('scanPop', 'Scan');
  for (const q of ['#lightSeg', '#snapStep']) { const sec = $(q) && $(q).closest('.sec'); if (sec) viewPop.querySelector('.tpb').appendChild(sec); }
  { const sec = $('#bLoadScan') && $('#bLoadScan').closest('.sec'); if (sec) scanPop.querySelector('.tpb').appendChild(sec); }
  $('#bView').addEventListener('click', e => { e.stopPropagation(); uiPopToggle(viewPop, $('#bView')); });
  $('#bScan').addEventListener('click', e => { e.stopPropagation(); uiPopToggle(scanPop, $('#bScan')); });
  // edges: drag to resize and scale, Shift-drag to resize only, the button folds, double-click goes back to the first size
  document.body.insertAdjacentHTML('beforeend', '<div class="uih" id="hL" title="Drag: resize and scale · Shift-drag: resize only · double-click: reset"><button title="Fold or unfold the hierarchy"><i class="ph ph-caret-left"></i></button></div><div class="uih" id="hR" title="Drag: resize and scale · Shift-drag: resize only · double-click: reset"><button title="Fold or unfold the card"><i class="ph ph-caret-right"></i></button></div><div class="uih" id="hT" title="Drag: resize and scale · Shift-drag: resize only · double-click: reset"><button title="Fold or unfold the top bar"><i class="ph ph-caret-up"></i></button></div>');
  const edges = { hL: ['lw', 'lz', 'fL', 1, 0, 160, 620], hR: ['rw', 'rz', 'fR', -1, 0, 190, 680], hT: ['th', 'tz', 'fT', 0, 1, 26, 96] };
  for (const [id, [sz, zk, fk, sx, sy, min, max]] of Object.entries(edges)) {
    const el = document.getElementById(id);
    el.querySelector('button').addEventListener('click', e => { e.stopPropagation(); ui[fk] = !ui[fk]; uiApply(); uiSave(); });
    el.addEventListener('dblclick', e => { if (e.target.closest('button')) return; ui[sz] = UI_DEF[sz]; ui[zk] = 1; ui[fk] = false; uiApply(); uiSave(); });
    el.addEventListener('pointerdown', e => { if (e.target.closest('button') || e.button !== 0) return; e.preventDefault(); if (ui[fk]) { ui[fk] = false; uiApply(); }
      const d0 = { x: e.clientX, y: e.clientY, s: ui[sz], z: ui[zk], keep: e.shiftKey }; el.classList.add('drag'); el.setPointerCapture(e.pointerId);
      const mv = ev => { const s = Math.round(Math.max(min, Math.min(max, d0.s + (ev.clientX - d0.x) * (id === 'hR' && document.body.classList.contains('rleft') ? -sx : sx) + (ev.clientY - d0.y) * sy))); ui[sz] = s; if (!d0.keep && !ev.shiftKey) ui[zk] = +Math.max(0.55, Math.min(1.6, d0.z * s / d0.s)).toFixed(3); uiApply(); };
      const up = () => { el.classList.remove('drag'); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); uiSave(); };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); });
  }
  for (const [id, fk] of [['left', 'fL'], ['right', 'fR'], ['top', 'fT']]) document.getElementById(id).addEventListener('click', e => { if (ui[fk]) { ui[fk] = false; uiApply(); uiSave(); } });
  // every section folds from its heading
  const fold = e => { const h = e.target.closest('.sec-h'); if (!h || e.target.closest('button, input, select, a, label')) return; const sec = h.closest('.sec'), k = sec && sec.dataset.sk; if (!k) return; if (sec.classList.contains('sfolded')) delete ui.secs[k]; else ui.secs[k] = 1; sec.classList.toggle('sfolded', !!ui.secs[k]); uiSave(); };
  document.addEventListener('click', fold);
  for (const id of ['left', 'right']) uiObserve(document.getElementById(id));
  uiApply();
}
try { initFrame(); } catch (e) { console.warn('Frame controls unavailable:', e); }

// ---------- the top bar: Act | Tool | Show | See ----------
// Every button is an icon. Click does the thing; the small arrow beside it opens its options. Pointing at a button shows its name and key,
// and with Peek on, how to use it. The buttons themselves are the ones made above, moved into place, so their wiring is untouched.
const HINTS = [
  ['#bLayouts', 'Save / Load', 'Ctrl S', 'Keep this layout under a name in this browser, or bring a saved one back.'],
  ['#bExport', 'Share', '', 'Send the room out as a 3D model, a picture, a plan or a layout file.'],
  ['#bSketch', 'Sketch', '', 'Bring in a drawing on paper to trace over. It lies flat at floor level; set its scale from one line you measured.'],
  ['#bScout', 'Scout', '', 'Bring in a picture of the room to trace over. Set its scale from one line you measured. The arrow shows the one in use.'],
  ['#bSurvey', 'Survey', '', 'Bring in a scan of the room (a point cloud or mesh) or a layout file. Files can also be dropped onto the view. The arrow has the kitchen scan and the scan settings.'],
  ['#bSite', 'Site', '', 'The room itself: its specs, and Orders, the rules over everything in it.'],
  ['#bDetails', 'Details', '', 'The card for what is selected: its size, controls, material and notes.'],
  ['#bUndo', 'Undo', 'Ctrl Z', ''], ['#bRedo', 'Redo', 'Ctrl Shift Z', ''],
  ['#bShack', 'Shack', '', 'The site office. Hire a model on a Channel, give the Lead a Job, and it runs a Crew of Hands: it hires them, gives each a Job, calls them and fires them. Click a Hand to read or call it yourself.'],
  ['#bStaging', 'Staging', '', 'Everything in the room, stage by stage. The arrows on a stage fold or unfold every stage under it.'],
  ['#bDeck', 'Laydown', '', 'Every kind of thing you can put in the room, as cards. Click a card to add it at the centre of the view, or drag it in. Models opens your own folders of 3D models.'],
  ['#bTrunk', 'Lockbox', '', 'Storage for things you want out of the room for now. Click a card to put it back; drag a thing onto the lockbox or this button to put it away. Pack puts everything outside the Shell in; Dump lays it all out beside the lockbox. Click the lockbox in the room to take out the last thing put in; press and hold it to dump. Walls and hookup points stay in the room.'],
  ['#tools [data-tool="select"]', 'Select / Move', 'V', 'Click a thing to select it. Drag to move it, Shift-drag to raise or lower it, drag the ring to turn it. Alt-drag moves without snapping. Arrows nudge, Shift-arrows by a foot. R turns 90°, [ and ] turn by the step. Ctrl D duplicates, Del deletes. Hold Tab and click to pick one piece of a thing.'],
  ['#bHud', 'Peek', '', 'Point at anything, in the room or on the screen, to see what it is and how to use it. Right-click or the arrow sets what shows and how things are highlighted.'],
  ['#tools [data-tool="measure"]', 'Measure', 'M', 'Click two points; corners snap. Shift locks an axis. Esc cancels. The arrow has the grid and the units.'],
  ['#tSnap', 'Snap', '', 'Things snap to walls and to each other as you drag. Hold Alt to drag freely. The arrow sets the grid step and the turning step.'],
  ['#bDraw', 'Draw', '', 'Draw walls from above: click each corner in turn. Shift keeps it square. Double-click, Enter or Esc ends the run; clicking the first corner closes it.'],
  ['#tools [data-tool="curtain"]', 'Hang', 'C', 'Click the point the top of a curtain hangs from. Esc cancels.'],
  ['#bHook', 'Hookup', '', 'Turns hookups on and picks up the tool. Click a thing, click points on the way if you want them, click what it connects to, then Generate. Everything else connects to its nearest point by itself. The arrow chooses what shows and how runs go, and turns hookups off.'],
  ['#views [data-view="persp"]', 'Free', '1', 'Look round freely: drag to turn, right-drag to slide, wheel to zoom. The arrow has the camera: lens, exposure, depth of field.'],
  ['#tFrame', 'Focus', 'F', 'Swing the camera round to frame what is selected, from the side where the least is in the way. Stays on and follows each new selection. The arrow keeps saved views: add one, name it, go back to it.'],
  ['#bFixed', 'Fixed', '5', 'A three-quarter view with no perspective. Drag to roll it.'],
  ['#bFlat', 'Flat', '2 3 4', 'Straight-on views with no perspective. The arrow picks the face: above, front, back, either side or underneath.'],
  ['#bHide', 'Hide', 'H', 'Hide what is selected, or show it again. The arrow chooses how much of the room shows.'],
  ['#tCut', 'Cut', '', 'Walls between you and the room fold away. The arrow cuts the room across (X), along (Y) or at a height (Z); Flip keeps the other side. With March on, cut faces come out solid.'],
  ['#bStyle', 'Style', '', 'Click to cycle through style presets. The arrow opens the Style panel: lights, shader, textures, and custom presets.'],
  ['#bFixtures', 'Fixtures', '', 'Physical lights in the room: switch, colour, strength. Add bulbs and spots and move them like anything else.'],
  ['#bSun', 'Sun', '', 'Daylight study: place, date, time, north, and looking from inside. Compare layouts under window light.'],
  ['#tRay', 'Ray', '', 'Real bounced light, reflections and soft shadows. Sharpens while the view is still. Free view only. The arrow picks Trace (path tracer) or March (signed distance).'],
  ['#bRefresh', 'Refresh', '', 'Reload the editor. Use this after code changes to pick up the new version without leaving the page.'],
];
/* Shack: talk bubbles and the crew list */
const shackCSS = document.createElement('style'); shackCSS.textContent = `
  .cm { padding: 4px 6px; border-radius: 6px; margin: 2px 0; white-space: pre-wrap; word-break: break-word; }
  .cm-u { background: color-mix(in srgb, var(--color-accent) 18%, transparent); text-align: right; margin-left: 20%; }
  .cm-a { background: color-mix(in srgb, var(--color-text) 8%, transparent); margin-right: 20%; }
  .cm-c { border-left: 2px solid color-mix(in srgb, var(--color-accent) 50%, transparent); font-size: 11px; opacity: .85; margin-right: 10%; border-radius: 0; }
  .shk { display: flex; flex-direction: column; gap: 6px; flex: 1; min-height: 0; font-size: 12px; }
  .shk .shrow { display: flex; gap: 4px; align-items: center; font-size: 11px; } .shk .shrow .input { padding: 3px 6px; font-size: 12px; }
  .shk .shrow .btn { flex: 1; justify-content: center; padding: 3px 6px; font-size: 11px; }
  #shCrew .tr { height: 24px; cursor: pointer; } #shCrew .tr .meta { max-width: 55%; overflow: hidden; text-overflow: ellipsis; }
  #shMsgs { flex: 1; min-height: 60px; overflow-y: auto; padding: 2px; line-height: 1.4; }
  #shMsgs:empty::before { content: 'Hire a model, then give the Lead a Job or call it.'; opacity: .4; font-size: 11px; display: block; text-align: center; padding: 20px 0; }
`; document.head.appendChild(shackCSS);

function hintsApply() { for (const [q, nm, key, hint] of HINTS) { const el = document.querySelector(q); if (!el) continue; el.dataset.nm = nm; if (key) el.dataset.key = key; if (hint) el.dataset.hint = hint; el.removeAttribute('title'); el.setAttribute('aria-label', nm); } }
// ---------- Shack: the site office. A model on the local server is hired here, and a Lead with a Job runs a Crew of Hands ----------
// Every thread (the Lead, each Hand) is its own talk with the hired model. The Lead manages the crew by writing HIRE, CALL and FIRE lines.
let SHACK_URL = typeof location !== 'undefined' && (location.hostname === 'localhost' || location.hostname === '127.0.0.1') ? `${location.protocol}//${location.hostname}:8777` : 'http://127.0.0.1:8777';
const shack = { models: [], active: null, serverUp: false, el: null, busy: false, stop: false, abort: null, polling: null, lead: { name: ui.leadName || 'Lead', job: '', msgs: [] }, hands: [], view: '@lead' }; // view: '@lead' or a Hand's name
const shThread = nm => nm === '@lead' ? shack.lead : shack.hands.find(h => h.name === nm);
const shPost = async (path, body) => { const r = await fetch(SHACK_URL + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); if (!r.ok) throw new Error((await r.text()).slice(0, 200)); return r; };
const shReady = () => !!shack.active || (toast('Hire a model first'), false);
async function shackCheck() { try { shack.serverUp = (await (await fetch(SHACK_URL + '/health')).json()).server === 'm00v'; } catch { shack.serverUp = false; } shStatus(); }
async function shackRoll() { // Roll: check the channel and list the models again
  await shackCheck(); try { shack.models = (await (await fetch(SHACK_URL + '/comm/models')).json()).models || []; } catch { shack.models = []; }
  if (!shack.active) shack.active = shack.models.find(m => m.status === 'loaded')?.id || null; shSelect();
}
function shackChannel(port) { const p = parseInt(port, 10); if (!p || p < 1 || p > 65535) return; SHACK_URL = SHACK_URL.replace(/:\d+$/, ':' + p); shack.active = null; shackRoll(); }
async function shackHire(id) { // the server answers before the model is on the GPU, so keep rolling until it has arrived
  if (!id) return; if (shack.active && shack.active !== id) await shackFire();
  try { await shPost('/comm/load', { model: id }); shack.active = id; } catch (e) { toast('Could not hire ' + id + ': ' + e.message); }
  for (let i = 0; i < 90; i++) { await shackRoll(); if (shack.models.find(m => m.id === id)?.status !== 'loading') break; await new Promise(r => setTimeout(r, 2000)); }
}
async function shackFire() { if (!shack.active) return; try { await shPost('/comm/unload', { model: shack.active }); } catch (e) {} shack.active = null; await shackRoll(); }
const shScene = () => { // what the crew knows of the room: every thing, where it stands and how big it is
  const r = Math.round, n = state.objects.length;
  return `The room is ${r(ROOM.w)} by ${r(ROOM.d)} inches, ${r(ROOM.h)} high. Positions are the centre of each thing in inches from one corner of the floor: x along the ${r(ROOM.w)}-inch side, y along the ${r(ROOM.d)}-inch side; size is width × depth × height; rot is its turn in degrees. Anything outside 0 to ${r(ROOM.w)} or 0 to ${r(ROOM.d)} is outside the room. ${n} things:\n`
    + state.objects.slice(0, 60).map(o => `- ${o.name} (${o.type}) at x ${r(o.x)}, y ${r(o.y)}${o.z ? ', up ' + r(o.z) : ''}; ${r(o.w || 0)} × ${r(o.d || 0)} × ${r(o.h || 0)}${o.rot ? ', rot ' + r(o.rot) : ''}`).join('\n') + (n > 60 ? '\n…' : '');
};
function leadBrief() {
  const crew = shack.hands.length ? shack.hands.map(h => `${h.name} (job: ${h.job})`).join('; ') : 'nobody yet';
  return `You are ${shack.lead.name}, the Lead on a job site in MØØV, a 3D room editor. ${shScene()}
Your Job: ${shack.lead.job || 'none given yet. Ask what it is.'}
You run a Crew of Hands. Each Hand is a helper that knows only what you tell it. To manage them, write commands on lines of their own:
HIRE name: the job you give them
CALL name: what you tell or ask them
FIRE name
Names are one word. For example:
HIRE Ada: list the windows and where daylight falls
CALL Ada: which wall gets the most light?
Their answers come back to you. Your crew now: ${crew}.
HIRE only someone new; CALL anyone already on the crew. Split the Job into jobs for Hands where that helps. When the Job is done, write DONE: and a short report. Be brief.`;
}
const handBrief = h => `You are ${h.name}, a Hand on a crew in MØØV, a 3D room editor. ${shScene()} The Lead gave you this job: ${h.job}. Do it and report back plainly and briefly.`;
async function shackAsk(t) { // one turn of a thread: its talk so far goes to the hired model, and the answer streams in. Thinking is off: thinking models otherwise spend every token thinking and say nothing
  const m = { role: 'assistant', content: '' }, ctrl = new AbortController(); shack.abort = ctrl;
  try {
    const r = await fetch(SHACK_URL + '/comm/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ model: shack.active, stream: true, max_tokens: 800, chat_template_kwargs: { enable_thinking: false }, messages: [{ role: 'system', content: t === shack.lead ? leadBrief() : handBrief(t) }, ...t.msgs.slice(-20).map(({ role, content }) => ({ role, content }))] }) });
    if (!r.ok) throw new Error((await r.text()).slice(0, 200));
    t.msgs.push(m); const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '';
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); const lines = buf.split('\n'); buf = lines.pop(); // a line can arrive split across two chunks
      for (const ln of lines) { if (!ln.startsWith('data: ')) continue; const p = ln.slice(6).trim(); if (p === '[DONE]') continue; let j; try { j = JSON.parse(p); } catch (e) { continue; }
        if (j.error) throw new Error(typeof j.error === 'string' ? j.error : JSON.stringify(j.error));
        const d = j.choices?.[0]?.delta?.content; if (d) { m.content += d; if (shack.view === t.name) shMsgs(); } } }
  } finally { if (!m.content) { const i = t.msgs.indexOf(m); if (i >= 0) t.msgs.splice(i, 1); } shack.abort = null; }
  return m.content;
}
const CMD = /^[ \t>*-]*(HIRE|CALL|FIRE)\s+([\w.-]+)\s*:?[ \t]*(.*)$/i;
function leadOrders(say) { // the first block of HIRE / CALL / FIRE lines, and the message cut after it: small models go on to make up the Hands' answers themselves
  const ls = say.split('\n'), a = ls.findIndex(l => CMD.test(l)); if (a < 0) return { cmds: [], say };
  let b = a; while (b < ls.length && (CMD.test(ls[b]) || !ls[b].trim())) b++;
  return { cmds: ls.slice(a, b).filter(l => CMD.test(l)).map(l => l.match(CMD)), say: ls.slice(0, b).join('\n').trimEnd() };
}
async function leadRun() { // the Lead talks; each HIRE, CALL and FIRE it writes is carried out, and what the Hands say goes back to it. No orders (a question, or DONE) ends the run.
  for (let round = 0; round < 6 && !shack.stop; round++) { // ponytail: six rounds a go keeps a confused model from looping; raise it if real jobs need more
    const said = await shackAsk(shack.lead), { cmds, say } = leadOrders(said); if (!cmds.length) return;
    if (say !== said) { shack.lead.msgs[shack.lead.msgs.length - 1].content = say; if (shack.view === '@lead') shMsgs(); }
    const notes = [];
    for (const [, verb, name, text] of cmds) { if (shack.stop) return;
      const V = verb.toUpperCase(); let h = shack.hands.find(x => x.name.toLowerCase() === name.toLowerCase());
      if (V === 'FIRE') { if (h) { shack.hands.splice(shack.hands.indexOf(h), 1); if (shack.view === h.name) shack.view = '@lead'; } notes.push(h ? name + ' is fired.' : 'There is no ' + name + ' on the crew.'); shCrew(); continue; }
      if (V === 'HIRE') { if (h) { notes.push(h.name + ' is already on the crew. CALL them instead.'); continue; } shack.hands.push(h = { name, job: text, msgs: [] }); h.msgs.push({ role: 'user', content: 'Your job: ' + text, tag: shack.lead.name }); }
      else if (!h) { notes.push('There is no ' + name + ' on the crew. HIRE them first.'); continue; }
      else h.msgs.push({ role: 'user', content: text, tag: shack.lead.name });
      shCrew(); if (shack.view === h.name) shMsgs(); notes.push(`${h.name} says: ${(await shackAsk(h)) || '(nothing)'}`);
    }
    shack.lead.msgs.push({ role: 'user', content: notes.join('\n\n'), tag: 'Crew' }); if (shack.view === '@lead') shMsgs();
  }
}
async function shackGo(fn) { // one run at a time; while it runs, the send button stops it
  shack.busy = true; shack.stop = false; shInput();
  try { await fn(); } catch (e) { if (e.name !== 'AbortError') toast('Shack: ' + e.message); }
  shack.busy = false; shInput(); shCrew(); shMsgs();
}
function shackSend(text) { text = text.trim(); if (!text || shack.busy || !shReady()) return; const t = shThread(shack.view) || shack.lead; t.msgs.push({ role: 'user', content: text }); shMsgs(); shackGo(() => t === shack.lead ? leadRun() : shackAsk(t)); }
function shackJob(text) { // a new Job starts a fresh crew
  text = text.trim(); if (!text || shack.busy || !shReady()) return;
  Object.assign(shack.lead, { job: text, msgs: [{ role: 'user', content: 'Here is the Job: ' + text }] }); shack.hands = []; shack.view = '@lead'; shCrew(); shMsgs(); shackGo(leadRun);
}
const shq = s => shack.el?.querySelector(s);
function shStatus() { const d = shq('#shDot'); if (d) { d.style.background = shack.serverUp ? '#4ade80' : '#f87171'; d.title = shack.serverUp ? 'The model server answers on this channel' : 'Nothing answers on this channel'; } }
function shSelect() { shCrew(); const s = shq('#shModel'); if (s) s.innerHTML = '<option value="">— pick a model —</option>' + shack.models.map(m => `<option value="${esc(m.id)}"${m.id === shack.active ? ' selected' : ''}>${esc(m.id)}${m.status === 'loaded' ? ' · hired' : m.status === 'loading' ? ' · on the way' : ''}${m.preset ? ' ★' : ''}${m.vision ? ' 👁' : ''}</option>`).join(''); }
function shCrew() {
  const c = shq('#shCrew'); if (!c) return;
  const r = (t, icon, pad, fire) => { const k = t === shack.lead ? '@lead' : t.name; return `<div class="tr${shack.view === k ? ' sel' : ''}" data-th="${esc(k)}" style="padding-left:${pad}px" title="${esc(t.job || 'No job yet')}${t === shack.lead ? ' · double-click to rename' : ''}"><i class="ph ${icon}"></i><span class="nm">${esc(t.name)}</span><span class="meta">${esc(t === shack.lead ? shack.active || 'no model hired' : t.job || 'no job')}</span>${fire ? `<button class="x" data-fire="${esc(t.name)}" title="Fire ${esc(t.name)}"><i class="ph ph-x"></i></button>` : ''}</div>`; };
  c.innerHTML = r(shack.lead, 'ph-clipboard-text', 4, false) + shack.hands.map(h => r(h, 'ph-hand', 22, true)).join('');
}
function shMsgs() {
  const b = shq('#shMsgs'), t = shThread(shack.view) || shack.lead; if (!b) return;
  b.innerHTML = t.msgs.map(m => m.tag ? `<div class="cm cm-c"><b>${m.tag}</b> ${esc(m.content)}</div>` : `<div class="cm cm-${m.role === 'user' ? 'u' : 'a'}">${esc(m.content)}</div>`).join(''); b.scrollTop = b.scrollHeight;
  const i = shq('#shIn'); if (i) i.placeholder = 'Call ' + t.name + '…';
}
function shInput() { const i = shq('#shIn'), b = shq('#shSend'); if (i) i.disabled = shack.busy; if (b) b.innerHTML = `<i class="ph ${shack.busy ? 'ph-stop-circle' : 'ph-paper-plane-tilt'}"></i>`; }
function shackPanel() {
  const d = document.createElement('div'); d.className = 'shk'; d.innerHTML = `
    <div class="shrow"><span id="shDot" style="width:8px;height:8px;border-radius:50%;background:#f87171;flex:none"></span>
      <label for="shPort" style="flex:none;opacity:.6">Channel</label><input id="shPort" class="input" type="number" min="1" max="65535" value="${SHACK_URL.split(':').pop()}" style="width:62px;flex:none" title="Channel: the port the model server listens on">
      <select id="shModel" class="input" style="flex:1;min-width:0"></select></div>
    <div class="shrow"><button class="btn btn-secondary" id="shHire" title="Hire: load the picked model onto the GPU"><i class="ph ph-user-plus"></i>Hire</button><button class="btn btn-secondary" id="shFire" title="Fire: unload the hired model and free the GPU"><i class="ph ph-user-minus"></i>Fire</button><button class="btn btn-secondary" id="shRoll" title="Roll: check the channel and list the models again"><i class="ph ph-arrows-clockwise"></i>Roll</button></div>
    <div class="shrow"><i class="ph ph-clipboard-text" style="opacity:.6"></i><input id="shJob" class="input" placeholder="Job for the Lead" style="flex:1;min-width:0" title="Give the Lead a Job: it starts a fresh crew and goes to work"><button class="hbtn" id="shJobGo" title="Give the Lead this Job"><i class="ph ph-play"></i></button></div>
    <div id="shCrew"></div>
    <div id="shMsgs"></div>
    <div class="shrow"><input id="shIn" class="input" placeholder="Call Lead…" style="flex:1;min-width:0"><button class="hbtn" id="shSend" title="Send, or stop the crew while it works"><i class="ph ph-paper-plane-tilt"></i></button></div>`;
  shack.el = d; const q = s => d.querySelector(s);
  q('#shHire').addEventListener('click', () => shackHire(q('#shModel').value));
  q('#shFire').addEventListener('click', shackFire);
  q('#shRoll').addEventListener('click', shackRoll);
  q('#shPort').addEventListener('change', e => shackChannel(e.target.value));
  q('#shJobGo').addEventListener('click', () => shackJob(q('#shJob').value));
  q('#shJob').addEventListener('keydown', e => { if (e.key === 'Enter') shackJob(q('#shJob').value); });
  q('#shSend').addEventListener('click', () => { if (shack.busy) { shack.stop = true; shack.abort?.abort(); return; } shackSend(q('#shIn').value); q('#shIn').value = ''; });
  q('#shIn').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); q('#shSend').click(); } });
  q('#shCrew').addEventListener('click', e => {
    const f = e.target.closest('[data-fire]'); if (f) { if (!shack.busy) { shack.hands = shack.hands.filter(h => h.name !== f.dataset.fire); if (shack.view === f.dataset.fire) shack.view = '@lead'; shCrew(); shMsgs(); } return; }
    const r = e.target.closest('[data-th]'); if (r && shack.view !== r.dataset.th) { shack.view = r.dataset.th; shCrew(); shMsgs(); } });
  q('#shCrew').addEventListener('dblclick', e => { const r = e.target.closest('[data-th="@lead"]'); if (!r) return; const nm = r.querySelector('.nm'), inp = document.createElement('input'); inp.className = 'input'; inp.value = shack.lead.name; inp.style.cssText = 'flex:1;min-width:0;padding:1px 4px;font-size:12px'; nm.replaceWith(inp); inp.focus(); inp.select();
    const done = ok => { if (ok) { shack.lead.name = inp.value.trim() || 'Lead'; ui.leadName = shack.lead.name; uiSave(); } shCrew(); }; inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') inp.blur(); if (ev.key === 'Escape') { inp.onblur = null; done(false); } ev.stopPropagation(); }); inp.onblur = () => done(true); });
  shCrew(); shMsgs(); shackRoll();
  clearInterval(shack.polling); shack.polling = setInterval(shackCheck, 15000);
  return d;
}

// ---------- the dock: icons along the top of the right-hand panel, each showing or hiding its cell; drag a cell's bottom edge to size it ----------
// Drag an icon along the bar to reorder the cells. Each cell docks and undocks from the button on its heading; dragging its name undocks it,
// and dropping a loose cell back on the panel docks it there. The panel itself undocks from the end of the bar and docks to whichever edge it is dropped on.
const CELLS = [['shack', 'Shack', 'ph-hard-hat', 'bShack'], ['staging', 'Staging', 'ph-tree-structure', 'bStaging'], ['laydown', 'Laydown', 'ph-cards', 'bDeck'], ['lockbox', 'Lockbox', 'ph-lock-key', 'bTrunk'], ['site', 'Site', 'ph-map-trifold', 'bSite'], ['details', 'Details', 'ph-info', 'bDetails']];
function cellOn(name) { const c = document.getElementById('cell-' + name); return !!c && !c.hidden; }
function cellShow(name, on) { const c = document.getElementById('cell-' + name); if (!c) return; c.hidden = !on; ui.cells[name].on = on; uiSave(); document.getElementById(CELLS.find(x => x[0] === name)[3])?.classList.toggle('on', on); if (on && c.classList.contains('float')) cellFront(c); }
const dockOrder = () => { const o = (ui.cellOrder || []).filter(n => CELLS.some(c => c[0] === n)); for (const [n] of CELLS) if (!o.includes(n)) o.push(n); return o; };
function dockLayout() { // the icons and the docked cells, in order
  const dock = document.getElementById('dock'), bar = dock.querySelector('.dkbar'), end = bar.querySelector('.dkend');
  for (const n of dockOrder()) { bar.insertBefore(document.getElementById(CELLS.find(c => c[0] === n)[3]), end); const c = document.getElementById('cell-' + n); if (!c.classList.contains('float')) dock.appendChild(c); }
}
let cellZ = 35; const cellFront = c => { c.style.zIndex = ++cellZ; };
function cellFloat(name, on, at) { // undock a cell to a window of its own, or dock it back
  const c = document.getElementById('cell-' + name), u = ui.cells[name]; u.fl = on; c.classList.toggle('float', on);
  c.querySelector('.cdock i').className = 'ph ' + (on ? 'ph-arrow-square-in' : 'ph-arrow-square-out'); c.querySelector('.cdock').dataset.tt = on ? 'Dock it back in the panel' : 'Undock it to a window of its own';
  if (on) { const r = c.getBoundingClientRect(); u.f = at || u.f || { x: Math.max(8, r.left - 340), y: Math.max(56, r.top), w: Math.max(260, r.width), h: Math.min(innerHeight - 80, Math.max(220, r.height)) };
    u.f.x = Math.max(0, Math.min(innerWidth - 120, u.f.x)); u.f.y = Math.max(0, Math.min(innerHeight - 120, u.f.y)); u.f.h = Math.min(u.f.h, innerHeight - u.f.y - 8); // kept on screen
    Object.assign(c.style, { left: u.f.x + 'px', top: u.f.y + 'px', width: u.f.w + 'px', height: u.f.h + 'px' }); document.body.appendChild(c); cellFront(c); if (!c.dataset.obs) { c.dataset.obs = 1; uiObserve(c); } }
  else { for (const k of ['left', 'top', 'width', 'height', 'zIndex']) c.style[k] = ''; dockLayout(); }
  uiSave();
}
function initDock(bodies) {
  ui.cells = Object.assign({ shack: { on: true, h: 380 }, staging: { on: true, h: 320 }, laydown: { on: false, h: 360 }, lockbox: { on: false, h: 300 }, site: { on: false, h: 220 }, details: { on: true, h: 460 } }, ui.cells);
  for (const [n] of CELLS) ui.cells[n] = Object.assign({ on: false, h: 300 }, ui.cells[n]);
  const css = document.createElement('style'); css.textContent = `
    body, body.foldL { --lw: 0px !important; } #left, #hL { display: none !important; }
    #dock .dkbar { position: sticky; top: 0; z-index: 3; display: flex; gap: 2px; padding: 6px 10px; background: var(--color-bg); box-shadow: 0 1px 0 var(--color-neutral-800); cursor: grab; }
    #dock .dkbar .tb { width: 30px; padding: 0; justify-content: center; cursor: pointer; } #dock .dkbar .tl { display: none; } #dock .dkbar .tb.dragging { opacity: .5; } #dock .dkend { flex: 1; }
    .cell { display: flex; flex-direction: column; box-shadow: 0 1px 0 var(--color-neutral-800); } .cell[hidden] { display: none !important; }
    .cell .cellh { display: flex; align-items: center; gap: 6px; padding: 10px 14px 4px; font-size: 10.5px; letter-spacing: .09em; text-transform: uppercase; color: color-mix(in srgb, var(--color-text) 58%, transparent); cursor: grab; user-select: none; }
    .cell .cellh .btn { text-transform: none; letter-spacing: 0; font-size: 11px; padding: 2px 8px; height: auto; gap: 4px; }
    .cell .cellh .hbtn { border: 0; background: none; color: inherit; padding: 2px 4px; border-radius: 6px; cursor: pointer; font-size: 13px; } .cell .cellh .hbtn:hover { background: color-mix(in srgb, var(--color-text) 9%, transparent); }
    .cell .cb { display: flex; flex-direction: column; overflow: auto; padding: 2px 12px 6px; box-sizing: border-box; }
    .cell .cgrip { height: 7px; flex: none; cursor: row-resize; } .cell .cgrip:hover, .cell .cgrip.drag { background: color-mix(in srgb, var(--color-accent) 30%, transparent); }
    .cell.float { position: fixed; z-index: 35; background: var(--color-bg); border: 1px solid var(--color-border, #3a3b46); border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,.45); resize: both; overflow: hidden; min-width: 220px; min-height: 120px; }
    .cell.float .cb { height: auto !important; flex: 1; min-height: 0; } .cell.float .cgrip { display: none; } .cell.float p.note:not(.keep):not([id]) { display: none !important; }
    .cell .cardp { position: static; width: auto; max-width: none; padding: 0; border: 0; border-radius: 0; background: none; box-shadow: none; display: block !important; } .cell .cardp .cph { display: none; } .cell .cardp .clist { max-height: none; overflow: visible; }
    #cell-details #inspector { padding: 0; } #site .sec { padding-left: 0; padding-right: 0; }
    body.rleft { grid-template-columns: var(--rw) minmax(0, 1fr) 0px !important; grid-template-areas: "top top top" "right stage left" "status status status" !important; } body.rleft #right { box-shadow: 1px 0 0 var(--color-neutral-800); }
    body.rleft #hR { right: auto; left: calc(var(--rw) - 4px); }
    body.rfloat { --rw: 0px !important; } body.rfloat #hR { display: none; } body.rfloat #right { position: fixed; z-index: 34; border: 1px solid var(--color-border, #3a3b46); border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,.45); resize: both; overflow: auto; min-width: 220px; min-height: 160px; }
    #dockHint { position: fixed; top: var(--th); bottom: 26px; width: 10px; z-index: 33; background: color-mix(in srgb, var(--color-accent) 45%, transparent); display: none; pointer-events: none; }`;
  document.head.appendChild(css);
  const dock = document.createElement('div'); dock.id = 'dock'; const bar = document.createElement('div'); bar.className = 'dkbar'; dock.appendChild(bar);
  bar.insertAdjacentHTML('beforeend', '<span class="dkend"></span><button class="tb icon" id="bSide" data-nm="Undock the panel" data-hint="Lift the whole panel off its edge. Drag it by the bar; drop it on the left or right edge of the window to dock it there."><i class="ph ph-sidebar-simple"></i></button>');
  for (const [name, label, icon, bid] of CELLS) {
    let b = document.getElementById(bid); if (!b) { b = document.createElement('button'); b.className = 'tb icon'; b.id = bid; b.innerHTML = `<i class="ph ${icon}"></i>`; b.addEventListener('click', () => cellShow(name, !cellOn(name))); }
    b.style.display = ''; b.dataset.cell = name; bar.appendChild(b);
    const c = document.createElement('div'); c.className = 'cell'; c.id = 'cell-' + name; c.hidden = !ui.cells[name].on;
    c.innerHTML = `<div class="cellh"><i class="ph ${icon}"></i><span class="cname" data-tt="Drag to undock">${label}</span><span class="spacer"></span><button class="hbtn cdock"><i class="ph ph-arrow-square-out"></i></button></div><div class="cb" style="height:${ui.cells[name].h}px"></div><div class="cgrip" title="Drag to make it taller or shorter"></div>`;
    const cb = c.querySelector('.cb'), g = c.querySelector('.cgrip'); if (bodies[name]) cb.appendChild(bodies[name]); dock.appendChild(c); b.classList.toggle('on', !c.hidden);
    c.querySelector('.cdock').addEventListener('click', e => { e.stopPropagation(); cellFloat(name, !c.classList.contains('float')); });
    g.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); const y0 = e.clientY, h0 = parseFloat(cb.style.height); g.classList.add('drag'); g.setPointerCapture(e.pointerId);
      const mv = ev => { cb.style.height = Math.round(Math.max(60, Math.min(1400, h0 + (ev.clientY - y0) / (ui.rz || 1)))) + 'px'; };
      const up = () => { g.classList.remove('drag'); g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); ui.cells[name].h = parseFloat(cb.style.height); uiSave(); };
      g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up); });
    // the heading: pulled, a docked cell comes loose; a loose one moves, and docks again where it is dropped on the panel
    c.querySelector('.cellh').addEventListener('pointerdown', e => { if (e.button !== 0 || e.target.closest('button, input, select')) return; const d0 = { x: e.clientX, y: e.clientY, live: false, dx: 0, dy: 0 };
      if (c.classList.contains('float')) cellFront(c);
      const mv = ev => { if (!d0.live) { if (Math.hypot(ev.clientX - d0.x, ev.clientY - d0.y) < 6) return; d0.live = true;
          if (!c.classList.contains('float')) { const r = c.getBoundingClientRect(); cellFloat(name, true, { x: r.left, y: r.top, w: Math.max(260, r.width), h: Math.min(innerHeight - 80, Math.max(220, r.height)) }); }
          const r = c.getBoundingClientRect(); d0.dx = d0.x - r.left; d0.dy = d0.y - r.top; }
        const u = ui.cells[name]; u.f.x = Math.max(0, Math.min(innerWidth - 80, ev.clientX - d0.dx)); u.f.y = Math.max(0, Math.min(innerHeight - 40, ev.clientY - d0.dy)); c.style.left = u.f.x + 'px'; c.style.top = u.f.y + 'px'; };
      const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (!d0.live) return;
        const rr = document.getElementById('right').getBoundingClientRect(); // dropped on the panel: dock it before the first cell below the pointer
        if (ev.clientX > rr.left && ev.clientX < rr.right && ev.clientY > rr.top && ev.clientY < rr.bottom) {
          const o = dockOrder().filter(n => n !== name), below = o.find(n => { const x = document.getElementById('cell-' + n); if (x.hidden || x.classList.contains('float')) return false; const r = x.getBoundingClientRect(); return r.top + r.height / 2 > ev.clientY; });
          o.splice(below ? o.indexOf(below) : o.length, 0, name); ui.cellOrder = o; cellFloat(name, false); return; }
        uiSave(); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); });
    new ResizeObserver(() => { if (!c.classList.contains('float') || c.hidden) return; const u = ui.cells[name]; if (!u.f) return; u.f.w = c.offsetWidth; u.f.h = c.offsetHeight; uiSave(); }).observe(c);
  }
  // the icons reorder by dragging along the bar; a click still shows or hides the cell
  let iconDrag = null;
  bar.addEventListener('pointerdown', e => { const b = e.target.closest('[data-cell]'); if (e.button !== 0) return;
    if (b) { iconDrag = { b, x: e.clientX, live: false }; return; }
    if (e.target.closest('button')) return; sideDrag(e); });
  addEventListener('pointermove', e => { if (!iconDrag) return; if (!iconDrag.live && Math.abs(e.clientX - iconDrag.x) < 6) return; iconDrag.live = true; iconDrag.b.classList.add('dragging');
    const o = dockOrder(), me = iconDrag.b.dataset.cell, over = [...bar.querySelectorAll('[data-cell]')].find(x => { const r = x.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right; });
    if (over && over !== iconDrag.b) { o.splice(o.indexOf(me), 1); o.splice(o.indexOf(over.dataset.cell) + (over.getBoundingClientRect().left > iconDrag.b.getBoundingClientRect().left ? 1 : 0), 0, me); ui.cellOrder = o; dockLayout(); } });
  addEventListener('pointerup', () => { if (!iconDrag) return; const d = iconDrag; iconDrag = null; d.b.classList.remove('dragging'); if (d.live) { uiSave(); const eat = ev => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true)); } }); // only the click that ends the drag
  const rz = document.querySelector('#right > .zm') || document.getElementById('right'); rz.insertBefore(dock, rz.firstChild);
  dockLayout();
  for (const [n] of CELLS) if (ui.cells[n].fl) cellFloat(n, true);
  // the whole panel
  document.body.insertAdjacentHTML('beforeend', '<div id="dockHint"></div>');
  const R_ = document.getElementById('right');
  const sidePlace = () => { const f = ui.rf; document.body.classList.toggle('rfloat', !!ui.rfl); document.body.classList.toggle('rleft', !ui.rfl && ui.side === 'left');
    if (ui.rfl) Object.assign(R_.style, { left: f.x + 'px', top: f.y + 'px', width: f.w + 'px', height: f.h + 'px' }); else for (const k of ['left', 'top', 'width', 'height']) R_.style[k] = '';
    document.getElementById('bSide').querySelector('i').className = 'ph ' + (ui.rfl ? 'ph-arrow-square-in' : 'ph-sidebar-simple'); document.getElementById('bSide').dataset.nm = ui.rfl ? 'Dock the panel' : 'Undock the panel'; };
  const sideFloat = on => { if (on) { const r = R_.getBoundingClientRect(); ui.rf = ui.rf || { x: Math.max(8, r.left - 40), y: r.top + 20, w: r.width, h: Math.min(r.height - 40, innerHeight - 120) }; } ui.rfl = on; sidePlace(); uiSave(); };
  document.getElementById('bSide').addEventListener('click', e => { e.stopPropagation(); sideFloat(!ui.rfl); });
  const hint = document.getElementById('dockHint');
  function sideDrag(e) { // drag the panel by its bar; near an edge, it docks there
    const d0 = { x: e.clientX, y: e.clientY, live: false }; const edge = x => x < 70 ? 'left' : x > innerWidth - 70 ? 'right' : '';
    const mv = ev => { if (!d0.live) { if (Math.hypot(ev.clientX - d0.x, ev.clientY - d0.y) < 6) return; d0.live = true; if (!ui.rfl) { const r = R_.getBoundingClientRect(); ui.rf = { x: r.left, y: r.top, w: r.width, h: r.height }; sideFloat(true); } d0.ox = d0.x - ui.rf.x; d0.oy = d0.y - ui.rf.y; }
      ui.rf.x = ev.clientX - d0.ox; ui.rf.y = Math.max(0, ev.clientY - d0.oy); sidePlace(); const s = edge(ev.clientX); hint.style.display = s ? 'block' : 'none'; if (s) { hint.style.left = s === 'left' ? '0' : ''; hint.style.right = s === 'right' ? '0' : ''; } };
    const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); hint.style.display = 'none'; if (!d0.live) return; const s = edge(ev.clientX); if (s) { ui.side = s; ui.rfl = false; ui.rf.w = R_.offsetWidth; ui.rf.h = R_.offsetHeight; sidePlace(); } uiSave(); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); }
  new ResizeObserver(() => { if (ui.rfl && ui.rf) { ui.rf.w = R_.offsetWidth; ui.rf.h = R_.offsetHeight; uiSave(); } }).observe(R_);
  sidePlace();
}

function initBar() {
  const q = x => document.querySelector(x), zm = q('#top > .zm'), brand = zm.querySelector('.brand');
  const css = document.createElement('style'); css.textContent = `
    #top .tb .tl { display: none; } #top .tb { width: 30px; padding: 0; justify-content: center; flex: none; }
    #top .tb.cv { width: 13px; margin-left: -3px; opacity: .6; border-color: transparent !important; background: none !important; } #top .tb.cv i { font-size: 10px; } #top .tb.cv:hover { opacity: 1; }
    .bg { gap: 2px; flex: none; } .bgrow { display: flex; align-items: center; gap: 2px; }
    #top.narrow .bgrow { display: none; } #top.narrow .bgl { writing-mode: horizontal-tb; transform: none; font-size: 11px; opacity: .9; padding: 6px 10px; margin: 0; border-radius: 8px; cursor: pointer; border: 1px solid var(--color-border, #3a3b46); }
    #top.narrow .bg.open .bgl { border-color: var(--color-accent); color: var(--color-accent-300); }
    #top.narrow .bg.open .bgrow { display: flex; position: fixed; z-index: 45; padding: 6px; border-radius: 10px; background: var(--color-surface, #23242c); border: 1px solid var(--color-border, #3a3b46); box-shadow: 0 8px 26px rgba(0,0,0,.4); }
    #top .tb.tooling { box-shadow: 0 0 0 2px var(--color-accent); } .bgl { font-size: 8.5px; letter-spacing: .1em; text-transform: uppercase; opacity: .42; writing-mode: vertical-rl; transform: rotate(180deg); margin-right: 3px; user-select: none; }
    #top .brand > span { display: none; } #top .brand { margin-right: var(--space-2); }
    .tpop .pbody { padding: 2px 12px 8px; display: flex; flex-direction: column; gap: var(--space-2); } .tpop .prow { display: flex; align-items: center; gap: 8px; }
    #stylePop .tb .tl { display: none; } #stylePop .tb { width: 30px; height: 28px; padding: 0; justify-content: center; flex: none; }
    .lyr { margin-top: 3px; border-radius: 6px; } .lyr.off > .prow > span { opacity: .45; text-decoration: line-through; } .lyr .hbtn.on { color: var(--color-accent-300); }
    .lopts { display: grid; gap: 4px; margin: 4px 0 8px 28px; padding-left: 8px; border-left: 1px solid var(--color-neutral-800); }
    .lopt { display: grid; grid-template-columns: 92px minmax(0, 1fr) 32px; align-items: center; gap: 6px; font-size: 11.5px; } .lopt > span:first-child { opacity: .75; }
    .lopt input[type=color] { width: 36px; height: 20px; padding: 0; border: 0; background: none; } .lopt input[type=checkbox] { justify-self: start; } .lopt .lov { font-size: 10.5px; opacity: .7; text-align: right; } .lopt .btn { justify-self: start; font-size: 11px; padding: 2px 8px; height: auto; }
    .tpop .pgrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; } .tpop .btn.on { border-color: var(--color-accent); color: var(--color-accent-300); }
    #right p.note:not(.keep):not([id]), .tpop p.note:not(.keep):not([id]), #right p.hint[style*="opacity:.7"], .tpop p.hint[style*="opacity:.7"] { display: none !important; }
    .shint { margin-left: 6px; opacity: .45; font-size: 12px; cursor: help; } .shint:hover { opacity: 1; }
    .sec.sub { padding: 0 !important; gap: var(--space-2); } .sec.sub > .sec-h { font-size: 9.5px; opacity: .8; margin-top: 4px; }
    .cardname { font-size: 15px; font-weight: 500; }
    .sec-h .hbtn { border: 0; background: none; color: inherit; padding: 2px 4px; border-radius: 6px; cursor: pointer; font-size: 14px; opacity: .7; } .sec-h .hbtn:hover { opacity: 1; background: color-mix(in srgb, var(--color-text) 9%, transparent); }
    body:not(.peek) #sTool { visibility: hidden; }
    #uiTip { position: fixed; z-index: 60; display: none; pointer-events: none; max-width: 300px; padding: 7px 10px; border-radius: 8px; background: color-mix(in srgb, var(--color-surface, #23242c) 96%, transparent); border: 1px solid var(--color-border, #3a3b46); font-size: 11.5px; line-height: 1.45; box-shadow: 0 6px 22px rgba(0,0,0,.35); }
    #uiTip b { font-size: 12px; } #uiTip kbd { margin-left: 8px; font: 10.5px ui-monospace, Menlo, monospace; padding: 1px 5px; border-radius: 4px; border: 1px solid var(--color-border, #3a3b46); opacity: .8; } #uiTip p { margin: 4px 0 0; opacity: .82; } #uiTip b + p, #uiTip kbd + p { margin-top: 5px; } #uiTip p:first-child { margin: 0; }`;
  document.head.appendChild(css);
  const mk = (id, icon) => { const b = document.createElement('button'); b.className = 'tb icon'; b.id = id; b.innerHTML = `<i class="ph ${icon}"></i>`; return b; };
  const ico = (el, icon) => { if (!el) return el; let i = el.querySelector('i'); if (!i) { el.textContent = ''; i = document.createElement('i'); el.appendChild(i); } i.className = 'ph ' + icon; el.classList.add('icon'); return el; };
  const caret = (btn, open, nm) => { const c = document.createElement('button'); c.className = 'tb icon cv'; c.innerHTML = '<i class="ph ph-caret-down"></i>'; c.dataset.nm = nm + ' options'; c.setAttribute('aria-label', nm + ' options'); c.addEventListener('click', e => { e.stopPropagation(); open(btn); }); return c; };
  const pop = (id, title, parts) => { const d = uiPop(id, title), body = document.createElement('div'); body.className = 'pbody'; d.querySelector('.tpb').appendChild(body); for (const x of parts) if (x) body.appendChild(x); uiDecorate(d); return d; };
  const fieldOf = x => { const el = q(x); return el && (el.closest('.field') || el.closest('label') || el); };
  const html = h => { const t = document.createElement('div'); t.innerHTML = h; return t.firstElementChild; };
  const opens = d => b => uiPopToggle(d, b);

  // the option panels, filled with the controls that already exist
  const gridRow = html('<div class="prow"></div>'); gridRow.append(q('#tGrid'), html('<span>Grid on the floor <kbd style="opacity:.6">G</kbd></span>'));
  const measPop = pop('measPop', 'Measure', [gridRow, q('#gridWalls') && q('#gridWalls').closest('label'), fieldOf('#unitSeg'), q('#clearDims') && q('#clearDims').closest('label')]);
  const snapPop = pop('snapPop', 'Snap', [q('#snapStep') && q('#snapStep').closest('.kv')]);
  // Cut: across (X), along (Y) and at a height (Z), each on its own; Flip keeps the other side
  ui.cut = Object.assign({ x: { on: false, v: Math.round(ROOM.w / 2), f: false }, y: { on: false, v: Math.round(ROOM.d / 2), f: false }, z: { on: false, v: 60, f: false } }, ui.cut);
  const cutRow = (a, name, max) => `<div class="field" data-cax="${a}"><div class="prow"><label class="chk" style="flex:1"><input type="checkbox" data-c="on">${name} <span class="mono" data-c="lab" style="opacity:.7"></span></label><label class="chk" title="Keep the other side"><input type="checkbox" data-c="f">Flip</label></div><input type="range" data-c="v" min="0" max="${max}" step="1"></div>`;
  const cutBox = html(`<div>${cutRow('x', 'Across · X', ROOM.w)}${cutRow('y', 'Along · Y', ROOM.d)}${cutRow('z', 'Height · Z', ROOM.h)}</div>`);
  const cutPop = pop('cutPop', 'Cut', [cutBox]); { const old = fieldOf('#cutH'); if (old) old.remove(); }
  updCut.ui = () => cutBox.querySelectorAll('[data-cax]').forEach(f => { const c = ui.cut[f.dataset.cax]; f.querySelector('[data-c="on"]').checked = c.on; f.querySelector('[data-c="f"]').checked = c.f; f.querySelector('[data-c="v"]').value = c.v;
    f.querySelector('[data-c="lab"]').textContent = c.on ? '· ' + (c.f ? 'from ' : 'to ') + fmt(c.v) : '· off'; f.querySelector('[data-c="v"]').style.opacity = c.on ? '' : '.45'; });
  cutBox.addEventListener('input', e => { const f = e.target.closest('[data-cax]'); if (!f) return; const c = ui.cut[f.dataset.cax], k = e.target.dataset.c; if (k === 'on' || k === 'f') c[k] = e.target.checked; else if (k === 'v') { c.v = +e.target.value; c.on = true; } uiSave(); updCut(); });
  updCut();
  const lens = html('<div class="field"><label for="lens">Lens <span id="lensV" class="mono"></span></label><input type="range" id="lens" min="18" max="80" step="1"><p class="note">A low number is a long lens: flatter, closer. A high number is a wide lens: more of the room, more stretch at the edges.</p></div>');
  const dof = html(`<div class="field" id="dofBox" data-hint="Depth of field is worked out by the ray tracer: turn on Ray to see it. Focus on what is centred follows the point the camera turns round; on the selection follows what is picked.">
      <div class="lhead"><label class="chk"><input type="checkbox" id="dofOn">Depth of field</label></div>
      <div class="kv c2"><div class="field"><label for="dofF">Aperture <span id="dofFv" class="mono"></span></label><input type="range" id="dofF" min="0" max="8" step="1"></div>
      <div class="field"><label for="dofBl">Blades</label><select class="input" id="dofBl"><option value="0">Round</option><option value="5">5</option><option value="6">6</option><option value="8">8</option></select></div></div>
      <div class="kv c2"><div class="field"><label for="dofOnTo">Focus on</label><select class="input" id="dofOnTo"><option value="centre">What is centred</option><option value="sel">The selection</option><option value="dist">A distance</option></select></div>
      <div class="field"><label for="dofD">Distance (in)</label><input class="input" type="number" id="dofD" min="2" step="1"></div></div></div>`);
  const freePop = pop('freePop', 'Camera', [lens, fieldOf('#expo'), dof]);
  const views = html('<div class="field" id="viewsBox"><div class="lhead"><label>Saved views</label><span class="spacer"></span><button class="hbtn" id="vAdd" title="Keep the view as it is now"><i class="ph ph-plus"></i></button></div><div id="vList"></div></div>');
  const focusPop = pop('focusPop', 'Focus', [views]);
  { // depth of field: f-stops, fed to the ray tracer's camera
    const STOPS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22]; cam_.dof = Object.assign({ on: false, stop: 2, blades: 0, to: 'centre', dist: 60 }, ui.dof || {});
    const sync = () => { const d = cam_.dof; q('#dofOn').checked = d.on; q('#dofF').value = d.stop; q('#dofFv').textContent = '· f/' + STOPS[d.stop]; q('#dofBl').value = d.blades; q('#dofOnTo').value = d.to; q('#dofD').value = d.dist; q('#dofD').disabled = d.to !== 'dist'; dof.querySelectorAll('.kv').forEach(k => { k.style.opacity = d.on ? '' : '.45'; }); };
    cam_.fstop = () => STOPS[cam_.dof.stop] || 2.8; sync();
    dof.addEventListener('input', e => { const d = cam_.dof, t = e.target; if (t.id === 'dofOn') d.on = t.checked; else if (t.id === 'dofF') d.stop = +t.value; else if (t.id === 'dofBl') d.blades = +t.value; else if (t.id === 'dofOnTo') d.to = t.value; else if (t.id === 'dofD') d.dist = Math.max(2, +t.value || 60); ui.dof = d; uiSave(); sync(); cam_.dirty = true; if (d.on && !rt.on) toast('Depth of field shows in the ray-traced view: turn on Ray'); rt.dofSig = null; rz.camSig = ''; });
  }
  { // saved views: keep the view, name it, go back to it. The old standing spots are the first ones.
    const seed = () => { if (Array.isArray(state.views)) return; state.views = Object.values(SPOTS).map(([name, x, y, lx, ly]) => { const from = toW(x, y, 64), to = toW(lx, ly, 56), dir = to.clone().sub(from).normalize(), t = from.clone().addScaledVector(dir, 0.35); return { name, view: 'persp', pos: from.toArray(), tgt: t.toArray(), fov: 68 }; }); };
    const list = () => { seed(); q('#vList').innerHTML = state.views.length ? state.views.map((v, i) => `<div class="vrow" data-vi="${i}"><button class="hbtn" data-vgo title="Go there"><i class="ph ${v.view === 'persp' ? 'ph-eye' : 'ph-cube'}"></i></button><input class="input" data-vname value="${esc(v.name)}" title="Rename"><button class="hbtn" data-vdel title="Forget this view"><i class="ph ph-x"></i></button></div>`).join('') : '<p class="note" style="opacity:.5">None yet</p>'; };
    cam_.viewsUI = list;
    q('#vAdd').addEventListener('click', () => { seed(); const c = cam(); state.views.push({ name: (sel() ? sel().name : 'View') + ' ' + (state.views.length + 1), view: state.view, pos: c.position.toArray(), tgt: controls.target.toArray(), fov: persp.fov, zoom: c.zoom }); commit(); list(); const ins = q('#vList').querySelectorAll('[data-vname]'); const last = ins[ins.length - 1]; if (last) { last.focus(); last.select(); } });
    views.addEventListener('click', e => { const r = e.target.closest('[data-vi]'); if (!r) return; const v = state.views[+r.dataset.vi];
      if (e.target.closest('[data-vdel]')) { state.views.splice(+r.dataset.vi, 1); commit(); list(); return; }
      if (e.target.closest('[data-vgo]')) goView(v); });
    views.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.vname !== undefined) e.target.blur(); });
    views.addEventListener('change', e => { const r = e.target.closest('[data-vi]'); if (r && e.target.dataset.vname !== undefined) { state.views[+r.dataset.vi].name = e.target.value.trim() || 'View'; commit(); } });
    list();
  }
  const setLens = v => { persp.fov = v; persp.updateProjectionMatrix(); q('#lens').value = v; q('#lensV').textContent = '· ' + Math.round(v) + '°'; };
  setLens(isFinite(ui.fov) ? ui.fov : persp.fov); q('#lens').addEventListener('input', e => { setLens(+e.target.value); ui.fov = +e.target.value; uiSave(); });
  const faces = html('<div class="pgrid">' + ['plan', 'back', 'side', 'under', 'front', 'left'].map(v => `<button class="btn btn-secondary" data-view="${v}"></button>`).join('') + '</div>');
  const faceNames = () => { faces.querySelectorAll('[data-view]').forEach(b => { b.textContent = flatName(b.dataset.view); }); if (FLAT_V.includes(state.view)) setView(state.view, true); }; faceNames();
  document.addEventListener('change', e => { if (e.target && e.target.id === 'stNorth') setTimeout(faceNames, 0); if (e.target && e.target.id === 'hkPower') { hookToggle(e.target.checked); hookPopRender(); renderAll(); } });
  faces.addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });
  const flatPop = pop('flatPop', 'Flat', [faces]);
  const showSec = q('#viewMode') && q('#viewMode').closest('.sec');
  const hidePop = pop('hidePop', 'Hide', [html('<div class="field"><label>How much of the room shows</label></div>'), q('#viewMode')]); if (showSec) showSec.remove();
  // --- Style options: the preset (name, icon, + ++ lock −), then Ray, the style lights, and the layers (with Textures beside the add list) ---
  presetsLoad(); { const f = fieldOf('#styleSeg'); if (f) f.remove(); }
  const pHead = html(`<div class="field"><label data-tt="A preset is a look: ray, textures, the style lights and the layers, under a name and an icon. The Style button steps through them; Create new… in the list starts another. Lock one to keep it from being deleted.">Preset</label>
    <div class="prow"><i class="ph" id="pIco" style="font-size:16px"></i><select class="input" id="presetSel" style="flex:1;min-width:0"></select><button class="btn btn-secondary" id="pNew" title="Create a new preset">+</button><button class="btn btn-secondary" id="pDup" title="Duplicate this preset">++</button><button class="btn btn-secondary" id="pLock"><i class="ph ph-lock-simple"></i></button><button class="btn btn-secondary" id="pDel" title="Delete this preset">−</button></div>
    <div class="prow"><input class="input" id="pName" style="flex:1;min-width:0" placeholder="Name" title="Rename this preset"><select class="input" id="pIcon" style="width:auto" title="Its icon on the Style button">${PRESET_ICONS.map(i => `<option value="${i}">${i.slice(3).replace(/-/g, ' ')}</option>`).join('')}</select></div></div>`);
  const rayField = html('<div class="field"><label data-tt="Trace: real bounced light, reflections and soft shadows, worked out by tracing rays; sharpens while the view is still. March: the room as signed distance shapes, marched on the graphics card, with solid section cuts, soft shadows and glass; each piece becomes a box, cylinder or ball, so it is an approximation.">Ray</label><div class="prow"><div class="seg" style="flex:1"><label class="seg-opt"><input type="radio" name="raym" value="trace" checked>Trace</label><label class="seg-opt"><input type="radio" name="raym" value="march">March</label></div></div></div>');
  const styLights = html('<div class="field" id="styLights"><label data-tt="Lights that belong to this preset and are not things in the room. The ceiling lamp and placed lights are under Fixtures.">Lights</label><div id="styLightRows"></div></div>');
  const groups = [['base', 'Base'], ['mat', 'Finish'], ['over', 'On top'], ['screen', 'Over the view'], ['bg', 'Behind']];
  const shaderF = html(`<div class="field"><div class="prow"><label data-tt="Layers stack bottom to top. A base (Standard, Blueprint, Architectural, Technical, Sketchpad, Journal) is the finish underneath; with none, only the layers on top show. Toon and X-ray change the finish; Wireframe, Point cloud and Holograph draw over it; a Picture lies over the whole view with a blend; a Background fills behind. The sliders button opens a layer's options; the eye hides it.">Shader</label><span class="spacer"></span><select class="input" id="shAdd" style="width:150px"><option value="">+ Layer…</option>${groups.map(([g, n]) => `<optgroup label="${n}">${Object.entries(SHADERS).filter(([, v]) => v[1] === g).map(([k, [nm]]) => `<option value="${k}">${nm}</option>`).join('')}</optgroup>`).join('')}</select><span id="texSlot"></span></div><div id="shList"></div></div>`);
  { const tb = q('#tTex'); if (tb) shaderF.querySelector('#texSlot').replaceWith(tb); }
  const stylePop = pop('stylePop', 'Style', [pHead, styLights, shaderF]);
  const rayPop = pop('rayPop', 'Ray', [rayField]);
  stylePop.style.width = '340px';
  { // the panel follows the preset; every change in it is kept in the preset
    const P = () => presetNow(), keep = () => presetsSave();
    const optHTML = l => (LOPT[l.t] || []).map(([k, lab, kind, , a, b, c]) => { const v = lv(l, k), at = `data-lo="${k}" data-kind="${kind}"`;
      const ctl = kind === 'color' ? `<input type="color" ${at} value="${v}"><span></span>` : kind === 'range' ? `<input type="range" ${at} min="${a}" max="${b}" step="${c}" value="${v}"><span class="mono lov">${+(+v).toFixed(2)}</span>`
        : kind === 'check' ? `<input type="checkbox" ${at}${v ? ' checked' : ''}><span></span>` : kind === 'sel' ? `<select class="input" ${at}>${a.map(([o, n]) => `<option value="${o}"${o === v ? ' selected' : ''}>${n}</option>`).join('')}</select><span></span>`
        : `<button class="btn btn-secondary" data-lfile><i class="ph ph-image"></i>${l.src ? 'Change…' : 'Choose…'}</button><span></span>`;
      return `<label class="lopt"><span>${lab}</span>${ctl}</label>`; }).join('');
    pre.ui = () => { const p = P();
      q('#presetSel').innerHTML = pre.list.map(x => `<option value="${x.id}">${esc(x.name)}${x.built || x.locked ? '  ▪' : ''}</option>`).join('') + '<option value="__new">Create new…</option>'; q('#presetSel').value = p.id;
      if (document.activeElement !== q('#pName')) q('#pName').value = p.name; q('#pIcon').value = p.icon; q('#pIco').className = 'ph ' + p.icon;
      const locked = !!(p.built || p.locked); q('#pDel').disabled = locked; q('#pLock').classList.toggle('on', locked); q('#pLock').querySelector('i').className = 'ph ' + (locked ? 'ph-lock-simple' : 'ph-lock-simple-open');
      q('#pLock').dataset.tt = p.built ? 'Built in: always kept' : locked ? 'Locked: it cannot be deleted. Click to unlock.' : 'Lock it, so it cannot be deleted';
      const m = rayField.querySelector(`[name="raym"][value="${p.mode || 'trace'}"]`); if (m) m.checked = true;
      q('#shList').innerHTML = p.layers.length ? p.layers.map((l, i) => ({ l, i })).reverse().map(({ l, i }) => { const S = SHADERS[l.t] || [l.t, 'over'], open = pre.open.has(l.id);
        return `<div class="lyr${l.on === false ? ' off' : ''}" data-li="${i}"><div class="prow"><button class="hbtn" data-leye title="Show or hide this layer"><i class="ph ${l.on === false ? 'ph-eye-slash' : 'ph-eye'}"></i></button><i class="ph ${SH_ICON[S[1]]}" style="opacity:.6"></i><span style="flex:1">${esc(S[0])}</span>`
          + `${LOPT[l.t] ? `<button class="hbtn${open ? ' on' : ''}" data-lopt title="Options"><i class="ph ph-sliders-horizontal"></i></button>` : ''}<button class="hbtn" data-lup title="Move it up the stack"><i class="ph ph-arrow-up"></i></button><button class="hbtn" data-ldel title="Take this layer off"><i class="ph ph-x"></i></button></div>`
          + (open && LOPT[l.t] ? `<div class="lopts">${optHTML(l)}</div>` : '') + '</div>'; }).join('') : '<div class="prow" style="opacity:.5;margin-top:4px">No layers</div>'; };
    const make = from => { const p = from ? JSON.parse(JSON.stringify(from)) : { icon: 'ph-palette', ray: false, mode: 'trace', tex: true, lights: { studio: { ...state.lights.studio }, sun: { ...state.lights.sun } }, layers: ['standard'] };
      p.id = uid('ps'); p.name = from ? from.name + ' copy' : 'New preset'; delete p.built; delete p.locked; p.layers = p.layers.map(l => typeof l === 'string' ? l : { ...l, id: uid('ly') }); pre.list.push(p); presetApply(p); const n = q('#pName'); n.focus(); n.select(); };
    q('#presetSel').addEventListener('change', e => { if (e.target.value === '__new') make(); else presetApply(pre.list.find(x => x.id === e.target.value)); });
    q('#pNew').addEventListener('click', () => make()); q('#pDup').addEventListener('click', () => make(P()));
    q('#pLock').addEventListener('click', () => { const p = P(); if (p.built) { toast('The built-in presets are always kept'); return; } p.locked = !p.locked; keep(); pre.ui(); toast(p.name + (p.locked ? ' is locked' : ' is unlocked')); });
    q('#pDel').addEventListener('click', () => { const p = P(); if (p.built || p.locked) return; const i = pre.list.indexOf(p); pre.list.splice(i, 1); presetApply(pre.list[Math.max(0, i - 1)]); toast(p.name + ' is deleted'); });
    q('#pName').addEventListener('input', e => { P().name = e.target.value.trim() || 'Preset'; keep(); const o = q('#presetSel').selectedOptions[0]; if (o) o.textContent = P().name + (P().locked ? '  ▪' : ''); });
    q('#pIcon').addEventListener('change', e => { P().icon = e.target.value; keep(); q('#pIco').className = 'ph ' + P().icon; const bi = q('#bStyle i'); if (bi) bi.className = 'ph ' + P().icon; });
    // Ray: the toggle runs the tracer the preset asks for; Trace or March picks which
    q('#tRay').addEventListener('click', e => { if (mar.pass) return; const p = P(); if ((p.mode || 'trace') === 'march') { e.stopImmediatePropagation(); marchSet(!mar.on); p.ray = mar.on; } else p.ray = !rt.on; keep(); }, true);
    rayField.addEventListener('change', e => { if (e.target.name !== 'raym') return; const p = P(), was = mar.on || !!rt.on; p.mode = e.target.value; keep(); if (was) rayWant(true, p.mode); });
    q('#tTex').addEventListener('click', () => { P().tex = !state.texOn; keep(); }, true);
    styLights.addEventListener('input', () => setTimeout(() => { P().lights = { studio: { ...state.lights.studio }, sun: { ...state.lights.sun } }; keep(); }));
    q('#shAdd').addEventListener('change', e => { if (!e.target.value) return; const l = layerOf(e.target.value); P().layers.push(l); if (LOPT[l.t]) pre.open.add(l.id); e.target.value = ''; presetApply(P()); });
    const layerAt = el => { const r = el.closest('[data-li]'); return r ? P().layers[+r.dataset.li] : null; };
    q('#shList').addEventListener('click', e => { const r = e.target.closest('[data-li]'); if (!r) return; const L = P().layers, i = +r.dataset.li, l = L[i];
      if (e.target.closest('[data-ldel]')) L.splice(i, 1);
      else if (e.target.closest('[data-lup]')) { if (i >= L.length - 1) return; [L[i], L[i + 1]] = [L[i + 1], L[i]]; }
      else if (e.target.closest('[data-leye]')) l.on = l.on === false;
      else if (e.target.closest('[data-lopt]')) { if (pre.open.has(l.id)) pre.open.delete(l.id); else pre.open.add(l.id); pre.ui(); return; }
      else if (e.target.closest('[data-lfile]')) { e.preventDefault(); const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
        f.onchange = () => { const file = f.files[0]; if (!file) return; const img = new Image(), url = URL.createObjectURL(file); img.onload = () => { // kept in the preset, so it is made no bigger than it needs to be
          const s = Math.min(1, 1600 / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          l.src = cv.toDataURL('image/jpeg', 0.85); URL.revokeObjectURL(url); keep(); layerTune(l); pre.ui(); }; img.src = url; }; f.click(); return; }
      else return;
      presetApply(P()); });
    const optSet = (e, final) => { const t = e.target, k = t.dataset.lo; if (!k) return; const l = layerAt(t); if (!l) return;
      l[k] = t.dataset.kind === 'check' ? t.checked : t.dataset.kind === 'range' ? +t.value : t.value; const sp = t.nextElementSibling; if (sp && sp.classList.contains('lov')) sp.textContent = +(+t.value).toFixed(2);
      if (REBUILD.has(k)) { if (final) { shaderUndo(); keep(); } return; } layerTune(l); if (final) keep(); };
    q('#shList').addEventListener('input', e => optSet(e, false)); q('#shList').addEventListener('change', e => optSet(e, true));
  }
  const fixPop = pop('fixPop', 'Fixtures', [q('#lightRows')]);
  const studyEl = q('#studyBox'); if (studyEl) studyEl.style.display = '';
  const sunPop = pop('sunPop', 'Sun', [studyEl]);
  { const libSec = q('#lib') && q('#lib').closest('.sec'); if (libSec) { libSec.style.display = 'none'; document.body.appendChild(libSec); } }
  if (q('#bView')) q('#bView').remove(); if (q('#viewPop')) q('#viewPop').remove();
  { const em = q('#exportMenu'); if (em) { document.body.appendChild(em); Object.assign(em.style, { position: 'fixed', zIndex: 40, right: 'auto' }); q('#bExport').addEventListener('click', () => { const r = q('#bExport').getBoundingClientRect(); em.style.top = (r.bottom + 6) + 'px'; em.style.left = r.left + 'px'; }); } }

  // the buttons
  const bDeck = mk('bDeck', 'ph-cards');
  bDeck.addEventListener('click', e => { e.stopPropagation(); if (cardIsOpen('deck')) { cardClose('deck'); trunkUI(); } else deckOpen(); });
  // the dock: Shack, Staging, Laydown and Lockbox as cells in the right-hand panel; the Laydown and Lockbox icons are the Deck and Trunk buttons
  { const treeSec = q('#tree') && q('#tree').closest('.sec'), siteEl = html('<div id="site"></div>');
    siteEl.addEventListener('change', e => { if (e.target.dataset.site === 'knobs') { state.hidden.knobs = e.target.checked; applyVisibility(); commit(); renderInspector(); } });
    initDock({ shack: shackPanel(), staging: q('#tree'), laydown: cardPanel('deck'), lockbox: cardPanel('trunk'), site: siteEl, details: q('#inspector') }); if (treeSec) treeSec.remove(); renderSite();
    q('#cell-lockbox .cellh').insertAdjacentHTML('beforeend', '<button class="btn btn-secondary" id="lbPD"></button>');
    q('#lbPD').addEventListener('click', e => { e.stopPropagation(); if (e.currentTarget.dataset.pd === 'dump') lockboxDump(); else lockboxPack(); });
    trunkUI(); if (cellOn('laydown')) deckRefresh(); }
  const bDraw = mk('bDraw', 'ph-highlighter'); bDraw.dataset.tool = 'wall'; bDraw.addEventListener('click', () => { if (state.view !== 'plan') setView('plan'); }, true);
  const bFixed = mk('bFixed', 'ph-cube'); bFixed.dataset.view = 'iso';
  const bFlat = mk('bFlat', 'ph-square'); bFlat.addEventListener('click', e => { e.stopPropagation(); setView(lastFlat); });
  const bHide = mk('bHide', 'ph-eye-slash'); bHide.addEventListener('click', e => { e.stopPropagation(); if (state.sel && state.sel.kind !== 'measure') { state.hidden[state.sel.id] = !state.hidden[state.sel.id]; applyVisibility(); commit(); renderTree(); } else uiPopToggle(hidePop, bHide); });
  const bStyle = mk('bStyle', presetNow().icon || 'ph-palette'); bStyle.addEventListener('click', e => { e.stopPropagation(); cycleStyle(); });
  const bFixtures = mk('bFixtures', 'ph-lightbulb'); bFixtures.addEventListener('click', e => { e.stopPropagation(); uiPopToggle(fixPop, bFixtures); });
  const bSun = mk('bSun', 'ph-sun-horizon'); bSun.addEventListener('click', e => { e.stopPropagation(); uiPopToggle(sunPop, bSun); });
  const T = x => q('#tools [data-tool="' + x + '"]'), free = q('#views [data-view="persp"]');
  ico(q('#bExport'), 'ph-share-network'); ico(q('#bHud'), 'ph-broadcast'); ico(T('curtain'), 'ph-coat-hanger'); ico(free, 'ph-planet'); ico(q('#tFrame'), 'ph-crosshair'); ico(q('#tCut'), 'ph-knife'); ico(q('#bLayouts'), 'ph-floppy-disk'); ico(q('#bHook'), 'ph-plugs-connected'); ico(q('#tRay'), 'ph-aperture');
  const hudFlip = () => { const hp = document.getElementById('hudPanel'); if (hp && hp.style.display !== 'none') hp.style.display = 'none'; else { document.querySelectorAll('.tpop').forEach(d => { d.style.display = 'none'; }); hudOpen(); } };
  const sel_ = T('select'), meas = T('measure'), cur = T('curtain');
  const G = (label, id, els) => { let g = document.getElementById(id); if (!g) { g = document.createElement('div'); g.id = id; } g.className = 'grp bg'; const lab = document.createElement('span'); lab.className = 'bgl'; lab.textContent = label; const row = document.createElement('div'); row.className = 'bgrow'; row.append(...els.filter(Boolean)); g.replaceChildren(lab, row); return g; };
  const sep = () => html('<div class="sep"></div>');
  // Sketch (a drawing on paper) stays in Act; Scout (a picture of the room) and Survey (a scan) are tools
  const pickPic = mode => { skNextMode = mode; if (sk.img && sk.xf && sk.xf.mode === mode) { state.hidden.sketch = false; applyVisibility(); state.sel = { kind: 'sketch', id: 'sketch' }; renderAll(); } else pickSketchFile(); };
  { const o = q('#bSketch'), n = o.cloneNode(true); o.replaceWith(n); n.removeAttribute('title'); ico(n, 'ph-pencil-simple-line'); n.addEventListener('click', e => { e.stopPropagation(); pickPic('pad'); }); }
  const bScout = mk('bScout', 'ph-binoculars'); bScout.addEventListener('click', e => { e.stopPropagation(); pickPic('photo'); });
  const scoutPop = pop('scoutPop', 'Scout', [html('<div class="btnrow"><button class="btn btn-secondary" data-sc="new"><i class="ph ph-camera"></i>Bring in a picture</button><button class="btn btn-secondary" data-sc="show"><i class="ph ph-eye"></i>Show the one in use</button></div>'), html('<p class="note">The picture lies flat at floor level. Set its scale from one line you measured, then trace walls and blocks over it. It is true only where it was taken square-on.</p>')]);
  scoutPop.addEventListener('click', e => { const b = e.target.closest('[data-sc]'); if (!b) return; scoutPop.style.display = 'none'; if (b.dataset.sc === 'new') { skNextMode = 'photo'; pickSketchFile(); } else if (sk.img) { state.hidden.sketch = false; applyVisibility(); state.sel = { kind: 'sketch', id: 'sketch' }; renderAll(); } else toast('Nothing has been scouted yet'); });
  const bSurvey = mk('bSurvey', 'ph-scan'); bSurvey.addEventListener('click', e => { e.stopPropagation(); q('#bImport').click(); }); if (q('#bScan')) q('#bScan').remove();
  const scanPop = q('#scanPop');
  const selPop = pop('selPop', 'Select', [html('<div class="pgrid" style="grid-template-columns:1fr 1fr"><button class="btn btn-secondary" data-so="lock"><i class="ph ph-lock"></i>Lock all</button><button class="btn btn-secondary" data-so="unlock"><i class="ph ph-lock-open"></i>Unlock all</button><button class="btn btn-secondary" data-so="show" style="grid-column:span 2"><i class="ph ph-eye"></i>Show everything hidden</button></div>')]);
  selPop.addEventListener('click', e => { const b = e.target.closest('[data-so]'); if (!b) return; const k = b.dataset.so;
    if (k === 'show') { for (const id of Object.keys(state.hidden)) if (id !== 'knobs' && state.hidden[id]) state.hidden[id] = false; applyVisibility(); } else for (const o of state.objects) o.locked = k === 'lock';
    commit(); renderAll(); toast(k === 'show' ? 'Everything hidden is showing' : k === 'lock' ? 'Everything is locked' : 'Everything is unlocked'); });
  const drawPop = pop('drawPop', 'Draw', [html(`<div class="kv c2"><div class="field"><label for="wallT">Wall thickness (in)</label><input class="input" type="number" id="wallT" min="1" max="24" step="0.5" value="${+ui.wallT || 4.5}"></div><div class="field"><label for="wallH">Wall height (in)</label><input class="input" type="number" id="wallH" min="12" max="240" step="1" value="${+ui.wallH || 96}"></div></div>`)]);
  drawPop.addEventListener('change', e => { if (e.target.id === 'wallT') ui.wallT = Math.max(1, +e.target.value || 4.5); if (e.target.id === 'wallH') ui.wallH = Math.max(12, +e.target.value || 96); uiSave(); });
  const hangPop = pop('hangPop', 'Hang', [html(`<div class="kv c2"><div class="field"><label for="curW">Width (in)</label><input class="input" type="number" id="curW" min="6" max="240" step="1" value="${+ui.curW || 36}"></div><div class="field"><label for="curP">Panels</label><select class="input" id="curP"><option value="closed">Closed</option><option value="tied">Tied back</option></select></div></div>`), html(`<label class="chk"><input type="checkbox" id="curRod"${ui.curRod ? ' checked' : ''}>On a tension rod</label>`)]);
  q('#curP').value = ui.curP || 'closed';
  hangPop.addEventListener('change', e => { const t = e.target; if (t.id === 'curW') ui.curW = Math.max(6, +t.value || 36); if (t.id === 'curP') ui.curP = t.value; if (t.id === 'curRod') ui.curRod = t.checked; uiSave(); });
  const fixedPop = pop('fixedPop', 'Fixed', [html('<div class="pgrid" style="grid-template-columns:1fr 1fr">' + [[-1, -1, 'Back left'], [1, -1, 'Back right'], [-1, 1, 'Front left'], [1, 1, 'Front right']].map(([x, z, n]) => `<button class="btn btn-secondary" data-cx="${x}" data-cz="${z}">${n}</button>`).join('') + '</div>')]);
  fixedPop.addEventListener('click', e => { const b = e.target.closest('[data-cx]'); if (!b) return; isoDir = [+b.dataset.cx * 22, 17, +b.dataset.cz * 22]; setView('iso'); });
  const bRefresh = mk('bRefresh', 'ph-arrow-clockwise'); bRefresh.addEventListener('click', () => location.reload());
  const act = [q('#bLayouts'), q('#bExport') && q('#bExport').closest('.menu'), q('#bSketch'), q('#bUndo'), q('#bRedo'), bRefresh];
  const tool = [sel_, caret(sel_, opens(selPop), 'Select'), q('#bHud'), caret(q('#bHud'), hudFlip, 'Peek'), meas, caret(meas, opens(measPop), 'Measure'), q('#tSnap'), caret(q('#tSnap'), opens(snapPop), 'Snap'), bDraw, caret(bDraw, opens(drawPop), 'Draw'), cur, caret(cur, opens(hangPop), 'Hang'), q('#bHook'), q('#bHookOpt'), bFixtures, caret(bFixtures, opens(fixPop), 'Fixtures'), bScout, caret(bScout, opens(scoutPop), 'Scout'), bSurvey, scanPop && caret(bSurvey, opens(scanPop), 'Survey')];
  const look = [free, caret(free, opens(freePop), 'Camera'), q('#tFrame'), caret(q('#tFrame'), opens(focusPop), 'Focus'), bFixed, caret(bFixed, opens(fixedPop), 'Fixed'), bFlat, caret(bFlat, opens(flatPop), 'Flat'), bHide, caret(bHide, opens(hidePop), 'Hide'), q('#tCut'), caret(q('#tCut'), opens(cutPop), 'Cut'), bStyle, caret(bStyle, opens(stylePop), 'Style'), bSun, caret(bSun, opens(sunPop), 'Sun'), q('#tRay'), caret(q('#tRay'), opens(rayPop), 'Ray')];
  if (q('#bHookOpt')) { q('#bHookOpt').classList.add('cv'); q('#bHookOpt').dataset.nm = 'Hookup options'; q('#bHookOpt').removeAttribute('title'); }
  zm.replaceChildren(brand, G('Act', 'actG', act), sep(), G('Tool', 'tools', tool), sep(), G('Look', 'views', look), html('<div class="spacer"></div>'));
  // a narrow window: each group folds to its name, and opens as a row under the bar
  const top = q('#top'), fit = () => { top.classList.remove('narrow'); zm.querySelectorAll('.bg.open').forEach(g => g.classList.remove('open')); if (zm.scrollWidth > zm.clientWidth + 2) top.classList.add('narrow'); };
  zm.addEventListener('click', e => { const lab = e.target.closest('.bgl'); if (!lab || !top.classList.contains('narrow')) return; e.stopPropagation(); const g = lab.parentElement, was = g.classList.contains('open'); zm.querySelectorAll('.bg.open').forEach(x => x.classList.remove('open'));
    if (!was) { g.classList.add('open'); const r = lab.getBoundingClientRect(), z = ui.tz || 1, row = g.querySelector('.bgrow'); row.style.top = ((r.bottom + 6) / z) + 'px'; row.style.left = (Math.max(6, r.left) / z) + 'px'; const rr = row.getBoundingClientRect(); if (rr.right > innerWidth - 6) row.style.left = (Math.max(6, innerWidth - 6 - rr.width) / z) + 'px'; } });
  document.addEventListener('pointerdown', e => { if (top.classList.contains('narrow') && !e.target.closest('.bg, .tpop, #hudPanel, .cardp')) zm.querySelectorAll('.bg.open').forEach(x => x.classList.remove('open')); }, true);
  new ResizeObserver(fit).observe(top); barFit = fit;
  hintsApply(); setView(state.view, true); setTool(state.tool); fit(); presetApply(presetNow(), true);
  top.style.opacity = ''; // reveal — the HTML starts hidden to avoid flashing the old toolbar
}
function initTip() {
  const tip = document.createElement('div'); tip.id = 'uiTip'; document.body.appendChild(tip); let cur = null, tm = 0;
  const ZONE = '#top, #left, #right, .tpop, #hudPanel, .uih, #status, #exportMenu, .cell';
  const hide = () => { tip.style.display = 'none'; };
  const find = t => { if (!t || !t.closest || !t.closest(ZONE)) return null; return t.closest('[data-nm], [title], [data-tt], .shint') || (hl.on ? t.closest('.sec[data-hint], .pbody[data-hint]') : null); };
  const show = el => { if (!el.isConnected) return; if (el.title) { el.dataset.tt = el.title; if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.title); el.removeAttribute('title'); }
    const nm = el.dataset.nm || '', key = el.dataset.key || ''; let body = '', anchor = el;
    if (el.classList.contains('shint')) { const box = el.closest('.sec') || el.closest('.tpop')?.querySelector('.pbody'); body = box ? box.dataset.hint || '' : ''; }
    else if (el.matches('.sec, .pbody')) { body = el.dataset.hint || ''; anchor = el.querySelector(':scope > .sec-h') || el.closest('.tpop')?.querySelector('.tph') || el; }
    else if (nm) body = hl.on ? el.dataset.hint || el.dataset.tt || '' : ''; else body = el.dataset.tt || '';
    if (!nm && !body) return hide();
    tip.innerHTML = (nm ? `<b>${esc(nm)}</b>${key ? `<kbd>${esc(key)}</kbd>` : ''}` : '') + (body ? `<p>${esc(body)}</p>` : ''); tip.style.display = 'block';
    const r = anchor.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight, pane = anchor.closest('#right, #left, .tpop, #hudPanel'); let x, y;
    if (!pane || anchor.closest('.tpop .tph')) { x = r.left; y = r.bottom + 8; if (anchor.closest('#status')) y = r.top - th - 8; }
    else { const pr = pane.getBoundingClientRect(); y = r.top; x = pr.left + pr.width / 2 > innerWidth / 2 ? pr.left - tw - 8 : pr.right + 8; if (x < 8 || x + tw > innerWidth - 8) { x = r.left; y = r.bottom + 8; } }
    tip.style.left = Math.max(8, Math.min(innerWidth - tw - 8, x)) + 'px'; tip.style.top = Math.max(8, Math.min(innerHeight - th - 8, y)) + 'px'; };
  document.addEventListener('mouseover', e => { const el = find(e.target); if (el === cur) return; cur = el; clearTimeout(tm); hide(); if (el) tm = setTimeout(() => show(el), 300); });
  document.addEventListener('pointerdown', () => { clearTimeout(tm); hide(); cur = null; }, true);
  document.addEventListener('mouseleave', () => { clearTimeout(tm); hide(); cur = null; });
}
try { initBar(); initTip(); } catch (e) { console.warn('Top bar unavailable:', e); }

// ---------- the view cube: a small cube in the corner that turns with the camera ----------
// Click a face for that Flat view, click a top corner for Fixed from that corner, drag the cube to roll the view (a Flat view becomes Fixed as it rolls).
function initCube() {
  const wrap = document.getElementById('stagewrap'); if (!wrap) return;
  const css = document.createElement('style'); css.textContent = `
    #vcube { position: absolute; right: 18px; bottom: 18px; width: 84px; height: 84px; z-index: 6; cursor: grab; user-select: none; touch-action: none; } #vcube.drag { cursor: grabbing; }
    #vcube .ball { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--color-text) 14%, transparent), color-mix(in srgb, var(--color-text) 4%, transparent)); box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-text) 14%, transparent); }
    #vcube .cube { position: absolute; left: 50%; top: 50%; width: 0; height: 0; transform-style: preserve-3d; }
    #vcube .f { position: absolute; width: 44px; height: 44px; margin: -22px 0 0 -22px; display: grid; place-items: center; font-size: 9px; letter-spacing: .04em; text-transform: uppercase; color: var(--color-text); background: color-mix(in srgb, var(--color-surface, #23242c) 88%, transparent); border: 1px solid color-mix(in srgb, var(--color-text) 30%, transparent); cursor: pointer; backface-visibility: hidden; }
    #vcube .f:hover { background: color-mix(in srgb, var(--color-accent) 40%, var(--color-surface, #23242c)); } #vcube .f.on { border-color: var(--color-accent); color: var(--color-accent-300); }
    #vcube .k { position: absolute; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%; background: var(--color-accent-300, #b9aeff); border: 1px solid var(--color-surface, #23242c); cursor: pointer; opacity: .75; } #vcube .k:hover { opacity: 1; transform-origin: center; box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-accent) 45%, transparent); }`;
  document.head.appendChild(css);
  const H = 22, F = [['plan', 'rotateX(90deg)'], ['under', 'rotateX(-90deg)'], ['front', ''], ['back', 'rotateY(180deg)'], ['side', 'rotateY(90deg)'], ['left', 'rotateY(-90deg)']];
  const el = document.createElement('div'); el.id = 'vcube'; el.dataset.nm = 'View cube'; el.dataset.hint = 'It turns with the camera. Click a face for that Flat view. Click a dot on a top corner for the Fixed view from that corner. Drag the cube to roll the view; a Flat view becomes Fixed as it rolls.';
  el.innerHTML = '<div class="ball"></div><div class="cube">' + F.map(([v, t]) => `<div class="f" data-view="${v}" style="transform:${t} translateZ(${H}px)"></div>`).join('')
    + [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => `<div class="k" data-cx="${x}" data-cz="${z}" style="transform:translate3d(${x * H}px,${-H}px,${z * H}px)"></div>`).join('') + '</div>';
  wrap.appendChild(el); const cube = el.querySelector('.cube'); let sig = '', names = '';
  const label = () => { const n = FLAT_V.map(flatName).join(); if (n === names) return; names = n; el.querySelectorAll('.f').forEach(f => { f.textContent = flatName(f.dataset.view); }); };
  const tick = () => { requestAnimationFrame(tick); const c = cam(); if (!c) return; c.updateMatrixWorld(); const e = c.matrixWorld.elements, f = [1, -1, 1];
    // the cube shows the world as the camera sees it: the camera's rotation undone, with the screen's y pointing down
    const m = []; for (let col = 0; col < 3; col++) { for (let row = 0; row < 3; row++) m.push((f[row] * e[row * 4 + col] * f[col]).toFixed(5)); m.push(0); }
    const k = m.join() + state.view; if (k !== sig) { sig = k; cube.style.transform = `matrix3d(${m.join(',')},0,0,0,1)`; el.querySelectorAll('.f').forEach(q => q.classList.toggle('on', q.dataset.view === state.view)); } label(); };
  let d = null;
  const roll = (dx, dy) => { if (FLAT_V.includes(state.view)) { const o = ortho.position.clone().sub(controls.target); isoDir = [o.x, o.y, o.z]; setView('iso', true); }
    const c = cam(), off = c.position.clone().sub(controls.target), sp = new THREE.Spherical().setFromVector3(off); sp.theta -= dx * 0.012; sp.phi = Math.max(0.05, Math.min(Math.PI - 0.05, sp.phi - dy * 0.012)); off.setFromSpherical(sp); c.position.copy(controls.target).add(off); c.lookAt(controls.target); controls.update(); };
  el.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); e.stopPropagation(); d = { x: e.clientX, y: e.clientY, moved: false, t: e.target }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (!d.moved && Math.hypot(dx, dy) < 4) return; d.moved = true; el.classList.add('drag'); roll(dx, dy); d.x = e.clientX; d.y = e.clientY; });
  el.addEventListener('pointerup', e => { const was = d; d = null; el.classList.remove('drag'); if (!was || was.moved) return;
    const k = was.t.closest('.k'), f = was.t.closest('.f'); if (k) { isoDir = [+k.dataset.cx * 22, 17, +k.dataset.cz * 22]; setView('iso'); } else if (f) setView(f.dataset.view); });
  tick();
}
try { initCube(); } catch (e) { console.warn('View cube unavailable:', e); }
