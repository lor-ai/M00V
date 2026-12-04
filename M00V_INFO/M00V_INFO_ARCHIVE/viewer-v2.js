import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const canvas = document.getElementById('viewport');
const svg = document.getElementById('callout-svg');
const drawer = document.getElementById('card-drawer');
const statusPill = document.getElementById('status-pill');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f1115);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.05, 50);
camera.position.set(1.6, 1.3, 4.2);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.target.set(0.0, 0.1, 2.2);

scene.add(new THREE.AmbientLight(0xffffff, 0.72));
const dirLight = new THREE.DirectionalLight(0xffffff, 1.15);
dirLight.position.set(3, 5, 4);
scene.add(dirLight);
scene.add(new THREE.GridHelper(8, 16, 0x334155, 0x1e293b));

const pickableMeshes = [];
const tierGroups = { room: new THREE.Group(), furniture: new THREE.Group(), prop: new THREE.Group() };
Object.values(tierGroups).forEach((g) => scene.add(g));

let selectedTarget = null;
const gltfLoader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();

// Embedded fallback manifest matching run_real_video_pipeline-v4.py --dry-run
const FALLBACK_MANIFEST = {
  schema_version: "1.0",
  coordinate_system: "Y_UP_METERS",
  nodes: [
    {
      id: "card_obj_001",
      tier: "furniture",
      transform: { position: [-0.45, 0.0, 2.2], quaternion: [0, 0, 0, 1] },
      dimensions_m: [0.85, 1.40, 0.35],
      card_metadata: {
        label: "Victorian Oak Bookshelf",
        confidence: 0.94,
        iou_verified: 0.96,
        mynd_score: 81,
        provenance_notes: "Open-vocab detection (score=0.94) + SAM 2 & MASt3R (Mask IoU=0.960)."
      }
    },
    {
      id: "card_obj_003",
      tier: "furniture",
      transform: { position: [0.55, -0.25, 2.5], quaternion: [0, 0, 0, 1] },
      dimensions_m: [0.25, 0.21, 0.25],
      card_metadata: {
        label: "Occluded Brass Reading Lamp",
        confidence: 0.62,
        iou_verified: 0.332,
        mynd_score: 37,
        provenance_notes: "Partial occlusion detected (Mask IoU=0.332). Queued acx-rescan-card-obj-003."
      }
    }
  ],
  instanced_groups: [
    {
      group_id: "group_props",
      base_mesh_uri: "./unit_box.glb",
      instances: [
        {
          card_id: "card_obj_002",
          position: [-0.40, 0.25, 2.05],
          quaternion: [0, 0, 0, 1],
          scale: [0.28, 0.24, 0.18],
          uv_rect: [0, 0, 1, 1],
          card_metadata: {
            label: "Hardcover Reference Stack",
            confidence: 0.91,
            iou_verified: 0.94,
            mynd_score: 81,
            provenance_notes: "Open-vocab detection (score=0.91) + SAM 2 & MASt3R (Mask IoU=0.940)."
          }
        }
      ]
    }
  ]
};

function defaultColorForCard(meta = {}, tier = 'furniture') {
  const iou = meta.iou_verified ?? 1.0;
  if (iou > 0 && iou < 0.80) return 0xef4444; // Highlight low-IoU Cards needing rescan
  if (tier === 'room') return 0x475569;
  if (tier === 'prop') return 0x38bdf8;
  return 0xb45309;
}

async function buildSceneFromManifest(manifest, sourceLabel) {
  for (const node of (manifest.nodes || [])) {
    const [w, h, d] = node.dimensions_m || [0.5, 0.5, 0.5];
    const geom = new THREE.BoxGeometry(w, h, d);
    const baseHex = defaultColorForCard(node.card_metadata, node.tier);
    const mat = new THREE.MeshStandardMaterial({ color: baseHex, roughness: 0.65 });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(...node.transform.position);
    if (node.transform.quaternion) mesh.quaternion.set(...node.transform.quaternion);
    mesh.userData.nodeRecord = node;
    mesh.userData.defaultHex = baseHex;
    (tierGroups[node.tier] || tierGroups.furniture).add(mesh);
    pickableMeshes.push(mesh);
  }

  for (const group of (manifest.instanced_groups || [])) {
    const instances = group.instances || [];
    if (!instances.length) continue;

    let baseGeom = new THREE.BoxGeometry(1, 1, 1);
    try {
      const gltf = await gltfLoader.loadAsync(group.base_mesh_uri);
      gltf.scene.traverse((c) => { if (c.isMesh) baseGeom = c.geometry; });
    } catch (_) {}

    const matParams = { color: 0xffffff, roughness: 0.6 };
    if (group.atlas_texture_uri) {
      const tex = texLoader.load(group.atlas_texture_uri);
      tex.colorSpace = THREE.SRGBColorSpace;
      matParams.map = tex;
    }

    const instMesh = new THREE.InstancedMesh(baseGeom, new THREE.MeshStandardMaterial(matParams), instances.length);
    instMesh.userData.instances = instances;
    const uvAttr = new Float32Array(instances.length * 4);
    const dummy = new THREE.Object3D();

    instances.forEach((inst, i) => {
      dummy.position.set(...inst.position);
      if (inst.quaternion) dummy.quaternion.set(...inst.quaternion);
      dummy.scale.set(...inst.scale);
      dummy.updateMatrix();
      instMesh.setMatrixAt(i, dummy.matrix);
      instMesh.setColorAt(i, new THREE.Color(defaultColorForCard(inst.card_metadata, 'prop')));
      uvAttr.set(inst.uv_rect || [0, 0, 1, 1], i * 4);
    });

    instMesh.geometry.setAttribute('aInstanceUvRect', new THREE.InstancedBufferAttribute(uvAttr, 4));
    instMesh.instanceMatrix.needsUpdate = true;
    if (instMesh.instanceColor) instMesh.instanceColor.needsUpdate = true;

    tierGroups.prop.add(instMesh);
    pickableMeshes.push(instMesh);
  }

  statusPill.textContent = `${sourceLabel}: ${(manifest.nodes||[]).length} nodes, ${(manifest.instanced_groups||[]).length} prop groups`;
}

async function init() {
  try {
    const res = await fetch('./scene_manifest.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const manifest = await res.json();
    await buildSceneFromManifest(manifest, 'Manifest');
  } catch (_) {
    await buildSceneFromManifest(FALLBACK_MANIFEST, 'Embedded Dry-Run Preview');
  }
}

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

window.addEventListener('pointerdown', (e) => {
  if (e.target !== canvas) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickableMeshes, false);
  if (!hits.length) return;

  const hit = hits[0];
  const mesh = hit.object;
  if (mesh.isInstancedMesh && hit.instanceId !== undefined) {
    const inst = mesh.userData.instances[hit.instanceId];
    const m = new THREE.Matrix4();
    mesh.getMatrixAt(hit.instanceId, m);
    openCardDrawer(inst.card_id, inst.scale, inst.card_metadata, new THREE.Vector3().setFromMatrixPosition(m));
  } else if (mesh.userData.nodeRecord) {
    const node = mesh.userData.nodeRecord;
    openCardDrawer(node.id, node.dimensions_m || [0.5, 0.5, 0.5], node.card_metadata, new THREE.Vector3(...node.transform.position));
  }
});

function openCardDrawer(cardId, dims, meta = {}, worldPos) {
  selectedTarget = { worldPos, cardData: meta };
  document.getElementById('card-id-label').textContent = cardId;
  document.getElementById('card-title').textContent = meta.label || 'Unlabeled Entity';
  document.getElementById('card-conf').textContent = `${((meta.confidence || 0) * 100).toFixed(1)}%`;
  document.getElementById('card-iou').textContent = meta.iou_verified ? meta.iou_verified.toFixed(3) : 'N/A';
  document.getElementById('card-dims').textContent = `${(dims[0]*100).toFixed(1)} × ${(dims[1]*100).toFixed(1)} × ${(dims[2]*100).toFixed(1)} cm`;
  document.getElementById('card-notes').textContent = meta.provenance_notes || 'No arbiter notes logged.';

  const badges = document.getElementById('card-badges');
  badges.innerHTML = '';
  const iou = meta.iou_verified || 0;
  if (iou >= 0.80) {
    badges.innerHTML += `<span class="badge verified">IoU Verified</span>`;
  } else if (iou > 0) {
    badges.innerHTML += `<span class="badge" style="background:rgba(239,68,68,0.18);color:#f87171;border-color:rgba(239,68,68,0.4);">Needs Rescan (IoU &lt; 0.80)</span>`;
  }
  if (meta.mynd_score !== undefined && meta.mynd_score !== null) {
    badges.innerHTML += `<span class="badge">MYND Score: ${meta.mynd_score}/100</span>`;
  }
  drawer.classList.add('open');
}

document.getElementById('close-drawer').addEventListener('click', () => {
  drawer.classList.remove('open');
  selectedTarget = null;
  svg.innerHTML = '';
});

document.querySelectorAll('#layer-controls input[data-tier]').forEach((cb) => {
  cb.addEventListener('change', (e) => {
    const tier = e.target.dataset.tier;
    if (tierGroups[tier]) tierGroups[tier].visible = e.target.checked;
  });
});

document.getElementById('toggle-conf-tint').addEventListener('change', (e) => {
  const showHeatmap = e.target.checked;
  pickableMeshes.forEach((mesh) => {
    if (mesh.isInstancedMesh) {
      const cObj = new THREE.Color();
      mesh.userData.instances.forEach((inst, i) => {
        const meta = inst.card_metadata || {};
        const metric = Math.min(meta.confidence ?? 0.5, meta.iou_verified ?? 1.0);
        showHeatmap ? cObj.setHSL(metric * 0.33, 0.85, 0.5) : cObj.setHex(defaultColorForCard(meta, 'prop'));
        mesh.setColorAt(i, cObj);
      });
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    } else if (mesh.material) {
      const node = mesh.userData.nodeRecord || {};
      const meta = node.card_metadata || {};
      const metric = Math.min(meta.confidence ?? 0.5, meta.iou_verified ?? 1.0);
      showHeatmap ? mesh.material.color.setHSL(metric * 0.33, 0.85, 0.5) : mesh.material.color.setHex(mesh.userData.defaultHex);
    }
  });
});

function updateCalloutOverlay() {
  if (!selectedTarget) return;
  const projected = selectedTarget.worldPos.clone().project(camera);
  if (projected.z > 1.0) { svg.innerHTML = ''; return; }
  const x = (projected.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-projected.y * 0.5 + 0.5) * window.innerHeight;
  const rect = drawer.getBoundingClientRect();
  svg.innerHTML = `
    <circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#38bdf8" stroke-width="2" />
    <circle cx="${x}" cy="${y}" r="2" fill="#38bdf8" />
    <polyline points="${x},${y} ${x + 30},${rect.top + 36} ${rect.left},${rect.top + 36}"
              fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 3" />`;
}

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  updateCalloutOverlay();
  renderer.render(scene, camera);
}

init();
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
