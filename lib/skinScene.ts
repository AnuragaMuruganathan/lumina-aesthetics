import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const W = 3.6;
const D = 2.7;

/* Small seeded generator so the model looks the same on every visit. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

const wave = (x: number, z: number, f: number, s: number) =>
  Math.sin(x * f + s) * Math.cos(z * f * 0.83 + s * 1.7) * 0.6 + Math.sin((x + z) * f * 1.9 + s * 2.3) * 0.4;

type Fn = (x: number, z: number) => number;

/* A cut block with a free-form top and bottom. Groups: 0 top, 1 bottom, 2 cut faces. */
function slab(top: Fn, bottom: Fn, nx = 120, nz = 90) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const g = new THREE.BufferGeometry();
  const sheet = (fn: Fn, flip: boolean) => {
    const base = pos.length / 3;
    const start = idx.length;
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        const x = (i / nx - 0.5) * W;
        const z = (j / nz - 0.5) * D;
        pos.push(x, fn(x, z), z);
        uv.push(i / nx, j / nz);
      }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const a = base + j * (nx + 1) + i;
        const b = a + 1;
        const c = a + nx + 1;
        const d = c + 1;
        if (flip) idx.push(a, b, c, b, d, c);
        else idx.push(a, c, b, b, c, d);
      }
    return [start, idx.length - start] as const;
  };
  const t = sheet(top, false);
  const b = sheet(bottom, true);
  const start = idx.length;
  const wall = (n: number, at: (k: number) => [number, number]) => {
    const base = pos.length / 3;
    const rows = 5;
    for (let r = 0; r <= rows; r++)
      for (let i = 0; i <= n; i++) {
        const [x, z] = at(i / n);
        const y0 = bottom(x, z);
        const y1 = top(x, z);
        pos.push(x, y0 + ((y1 - y0) * r) / rows, z);
        uv.push(i / n, r / rows);
      }
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < n; i++) {
        const a = base + r * (n + 1) + i;
        idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1);
      }
  };
  const hw = W / 2;
  const hd = D / 2;
  wall(nx, (k) => [-hw + k * W, hd]);
  wall(nx, (k) => [hw - k * W, -hd]);
  wall(nz, (k) => [hw, hd - k * D]);
  wall(nz, (k) => [-hw, -hd + k * D]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.addGroup(t[0], t[1], 0);
  g.addGroup(b[0], b[1], 1);
  g.addGroup(start, idx.length - start, 2);
  g.computeVertexNormals();
  return g;
}

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/* Layered fibre strokes: collagen in the dermis, fascia, muscle striation. */
function fibres(base: string[], strokes: string[], n: number, len: number, spread: number, width: number, seed: number) {
  const r = rng(seed);
  return (c: CanvasRenderingContext2D, w: number, h: number) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    base.forEach((b, i) => g.addColorStop(i / Math.max(1, base.length - 1), b));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const x = r() * w;
      const y = r() * h;
      const a = (r() - 0.5) * spread;
      const l = len * (0.4 + r());
      c.strokeStyle = strokes[(r() * strokes.length) | 0];
      c.globalAlpha = 0.08 + r() * 0.28;
      c.lineWidth = width * (0.4 + r());
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(
        x + Math.cos(a) * l * 0.3,
        y + Math.sin(a) * l * 0.3 + (r() - 0.5) * 22,
        x + Math.cos(a) * l * 0.7,
        y + Math.sin(a) * l * 0.7 + (r() - 0.5) * 22,
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
      );
      c.stroke();
    }
    c.globalAlpha = 1;
  };
}

/* Hands the main thread back between heavy steps so scrolling stays smooth while the model is built. */
const breathe = () => new Promise<void>((r) => setTimeout(r));

export type SkinScene = { set(step: number): void; point(x: number, y: number): void; run(on: boolean): void; dispose(): void };

export async function createSkinScene(host: HTMLElement, reduce: boolean): Promise<SkinScene> {
  const small = matchMedia('(max-width: 900px)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.42;
  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60);

  const key = new THREE.DirectionalLight('#fff1df', 2.9);
  key.position.set(-4.5, 7.5, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -4, near: 1, far: 22 });
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight('#bfe0d8', 1.5);
  rim.position.set(5, 3, -5);
  scene.add(key, rim);

  const skinTex = await new THREE.TextureLoader().loadAsync('/img/skin.webp');
  skinTex.colorSpace = THREE.SRGBColorSpace;
  skinTex.wrapS = skinTex.wrapT = THREE.RepeatWrapping;
  skinTex.anisotropy = 8;
  const skinBump = skinTex.clone();
  skinBump.colorSpace = THREE.NoColorSpace;

  const phys = (o: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);

  const root = new THREE.Group();
  scene.add(root);

  // Interfaces between the layers, measured from the middle of the stack.
  const yEpi: Fn = (x, z) => 1.36 + wave(x, z, 0.9, 1) * 0.035;
  const yDerm: Fn = (x, z) => 1.2 + wave(x, z, 0.9, 1) * 0.035 + wave(x, z, 11, 2) * 0.028;
  const yFat: Fn = (x, z) => 0.38 + wave(x, z, 2.2, 4) * 0.06;
  const ySmas: Fn = (x, z) => -0.56 + wave(x, z, 1.7, 5) * 0.045;
  const ySmasB: Fn = (x, z) => ySmas(x, z) - 0.085;
  const strand: Fn = (x, z) => Math.abs(Math.sin(z * 6.4 + Math.sin(x * 1.1) * 0.35)) ** 0.6;
  const yMus: Fn = (x, z) => -0.86 + strand(x, z) * 0.17 + wave(x, z, 1.7, 5) * 0.03;
  const yMusB: Fn = () => -1.36;

  const layers: THREE.Group[] = [0, 1, 2, 3, 4].map(() => new THREE.Group());
  root.add(...layers);
  const add = (i: number, g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[]) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = mesh.receiveShadow = true;
    layers[i].add(mesh);
    return mesh;
  };

  await breathe();
  // 1. Epidermis, textured with skin sampled from the clinic's own photography.
  const epiSide = paint(1024, 64, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    ['#f3d6c2', '#eab79d', '#cf8a72', '#a95a4c'].forEach((s, i) => g.addColorStop(i / 3, s));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  add(0, slab(yEpi, yDerm, 200, 150), [
    phys({ map: skinTex, bumpMap: skinBump, bumpScale: 5, roughness: 0.5, sheen: 0.35, sheenColor: new THREE.Color('#ffb59b'), sheenRoughness: 0.5, color: '#eccdbd' }),
    phys({ color: '#c77d69', roughness: 0.55, clearcoat: 0.25 }),
    phys({ map: epiSide, roughness: 0.5, clearcoat: 0.2 }),
  ]);

  await breathe();
  // 2. Dermis.
  const derm = paint(1024, 512, fibres(['#e39c8c', '#d98577', '#cb6f63'], ['#ffd9c9', '#f6bfae', '#b24e48', '#fbe6da'], 1500, 190, 0.9, 2.6, 11));
  const dermBump = derm.clone();
  dermBump.colorSpace = THREE.NoColorSpace;
  add(1, slab(yDerm, yFat, 160, 120), [
    phys({ map: derm, bumpMap: dermBump, bumpScale: 2, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.35 }),
    phys({ color: '#c96f62', roughness: 0.45, clearcoat: 0.3 }),
    phys({ map: derm, bumpMap: dermBump, bumpScale: 3, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.4 }),
  ]);

  await breathe();
  // 3. Fat: packed lobules around a solid core, with vessels running over them.
  const r = rng(77);
  add(2, slab((x, z) => yFat(x, z) - 0.17, (x, z) => ySmas(x, z) + 0.1, 40, 30), phys({ color: '#a8641c', roughness: 0.6 }));
  const lobe = new THREE.IcosahedronGeometry(1, 3);
  const lp = lobe.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(lp, i);
    v.multiplyScalar(1 + 0.06 * Math.sin(v.x * 5 + 1) * Math.cos(v.y * 4) + 0.04 * Math.sin(v.z * 7));
    lp.setXYZ(i, v.x, v.y, v.z);
  }
  lobe.computeVertexNormals();
  const m4 = new THREE.Matrix4();
  const spots: [THREE.Matrix4, THREE.Color][] = [];
  const s = 0.235;
  for (let iy = 0; iy < 5; iy++)
    for (let ix = 0; ix < 17; ix++)
      for (let iz = 0; iz < 13; iz++) {
        const edge = ix === 0 || ix === 16 || iz === 0 || iz === 12 || iy === 4 || iy === 0;
        if (!edge) continue;
        const rad = 0.148 + r() * 0.05;
        const x = THREE.MathUtils.clamp((ix - 8) * 0.212 + (iy % 2) * 0.09 + (r() - 0.5) * 0.07, -W / 2 + rad * 0.82, W / 2 - rad * 0.82);
        const z = THREE.MathUtils.clamp((iz - 6) * 0.21 + (iy % 2) * 0.08 + (r() - 0.5) * 0.07, -D / 2 + rad * 0.82, D / 2 - rad * 0.82);
        const lo = ySmas(x, z) + rad;
        const hi = yFat(x, z) - rad;
        const y = lo + (hi - lo) * (iy / 4) + (r() - 0.5) * 0.03;
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6));
        spots.push([
          m4.clone().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(rad * (0.95 + r() * 0.2), rad, rad * (0.95 + r() * 0.2))),
          new THREE.Color().setHSL(0.084 + r() * 0.016, 0.66 + r() * 0.12, 0.43 + r() * 0.1),
        ]);
      }
  const fat = new THREE.InstancedMesh(lobe, phys({ roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.28, sheen: 0.15, sheenColor: new THREE.Color('#ffd070') }), spots.length);
  spots.forEach(([m, c], i) => {
    fat.setMatrixAt(i, m);
    fat.setColorAt(i, c);
  });
  fat.castShadow = fat.receiveShadow = true;
  layers[2].add(fat);
  const vessel = (pts: [number, number][], rad: number, color: string, lift: number) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, yFat(x, z) + lift, z)));
    add(2, new THREE.TubeGeometry(curve, 90, rad, 12), phys({ color, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2 }));
  };
  vessel([[-1.78, 0.5], [-1, 0.75], [-0.2, 0.35], [0.6, 0.62], [1.2, 0.2], [1.78, 0.42]], 0.05, '#9c1f1f', 0.0);
  vessel([[-1.78, 0.24], [-0.9, 0.42], [-0.1, 0.05], [0.7, 0.3], [1.3, -0.1], [1.78, 0.08]], 0.058, '#37507d', -0.01);
  vessel([[-0.2, 0.35], [0.15, -0.2], [-0.1, -0.7], [0.2, -1.33]], 0.03, '#a52a25', 0.0);
  vessel([[-0.1, 0.05], [-0.55, -0.4], [-0.5, -0.9], [-0.9, -1.33]], 0.034, '#3d5884', 0.0);

  await breathe();
  // 4. SMAS: a thin pearly sheet of fibrous tissue.
  const fascia = paint(1024, 512, fibres(['#d9b5a8', '#cda395'], ['#f4ded4', '#ecd0c4', '#b57f72', '#a86d60'], 1700, 320, 0.55, 2.2, 23));
  const fasciaBump = fascia.clone();
  fasciaBump.colorSpace = THREE.NoColorSpace;
  add(3, slab(ySmas, ySmasB, 120, 90), phys({ map: fascia, bumpMap: fasciaBump, bumpScale: 2, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.3, sheen: 0.2, sheenColor: new THREE.Color('#ffe8de') }));

  await breathe();
  // 5. Muscle: parallel bundles with fine striation.
  const mus = paint(1024, 1024, fibres(['#7d2624', '#8c2f2a'], ['#c06a60', '#5a1817', '#a5463e', '#481012', '#d39282'], 3000, 420, 0.05, 1.8, 41));
  const musBump = mus.clone();
  musBump.colorSpace = THREE.NoColorSpace;
  add(4, slab(yMus, yMusB, 140, 220), phys({ map: mus, bumpMap: musBump, bumpScale: 3, roughness: 0.36, clearcoat: 0.5, clearcoatRoughness: 0.3 }));

  await breathe();
  // Where each treatment is placed: clear gel deposits or focal points in the layer it works on.
  const gel = phys({ color: '#fff3e2', roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.72, emissive: '#ffcf94', emissiveIntensity: 0.12 });
  const focus = phys({ color: '#ffe3c0', emissive: '#ffb061', emissiveIntensity: 1.5, roughness: 0.4 });
  const ball = new THREE.SphereGeometry(1, 24, 18);
  const marks: THREE.InstancedMesh[] = [];
  const mark = (layer: number, mat: THREE.Material, pts: [number, number, number, number, number][], y: Fn) => {
    const im = new THREE.InstancedMesh(ball, mat, pts.length);
    pts.forEach(([x, z, sx, sy, dy], i) => im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y(x, z) + dy, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sx))));
    layers[layer].add(im);
    marks.push(im);
  };
  const grid = (nx: number, nz: number, gx: number, gz: number, f: (x: number, z: number) => [number, number, number, number, number]) => {
    const out: [number, number, number, number, number][] = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) out.push(f((i - (nx - 1) / 2) * gx, (j - (nz - 1) / 2) * gz + 0.2));
    return out;
  };
  mark(0, focus, grid(9, 7, 0.15, 0.15, (x, z) => [x, z, 0.015, 0.012, 0.004]), yEpi);
  mark(1, gel, grid(6, 4, 0.36, 0.36, (x, z) => [x + (r() - 0.5) * 0.1, z + (r() - 0.5) * 0.1, 0.058, 0.04, 0.012]), yDerm);
  mark(2, gel, [[-0.42, 0.35, 0.3, 0.16, 0.05], [0.05, 0.12, 0.36, 0.19, 0.05], [0.5, 0.42, 0.27, 0.14, 0.05]], yFat);
  mark(3, focus, grid(11, 3, 0.2, 0.42, (x, z) => [x, z, 0.034, 0.02, 0.008]), ySmas);
  mark(4, gel, [[-0.85, 0.5, 0.105, 0.07, 0.03], [0, 0.1, 0.115, 0.075, 0.03], [0.85, 0.5, 0.105, 0.07, 0.03], [-0.42, -0.35, 0.09, 0.06, 0.03], [0.42, -0.35, 0.09, 0.06, 0.03]], yMus);

  // The lamp that travels down through the block.
  const lamp = new THREE.PointLight('#ffd3a0', 0, 3.4, 1.8);
  root.add(lamp);

  // Soft contact shadow under the block.
  const shade = paint(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 10, 128, 128, 126);
    g.addColorStop(0, 'rgba(2,16,14,.75)');
    g.addColorStop(0.55, 'rgba(2,16,14,.38)');
    g.addColorStop(1, 'rgba(2,16,14,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 5.2), new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false, toneMapped: false }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.42;
  root.add(ground);

  const tops = [1.36, 1.2, 0.38, -0.56, -0.75];
  const want = { step: 0, px: 0, py: 0 };
  const now = { step: 0, px: 0, py: 0 };
  const look = new THREE.Vector3();
  let aspect = 1;
  let on = false;
  let raf = 0;

  const pose = () => {
    const st = now.step;
    layers.forEach((g, i) => {
      // Everything above the active layer lifts away; the nearest one opens widest.
      const above = THREE.MathUtils.clamp(st - i, 0, 4);
      const lift = above === 0 ? 0 : Math.min(above, 1) * 0.86 + Math.max(above - 1, 0) * 0.3;
      g.position.y = lift;
      g.position.x = -Math.min(above, 1) * 0.12 * (4 - i) * 0.4;
      g.rotation.y = above * 0.022;
    });
    const i0 = Math.floor(st);
    const i1 = Math.min(4, i0 + 1);
    const y = THREE.MathUtils.lerp(tops[i0], tops[i1], st - i0);
    lamp.position.set(0, y + 0.42, 0.45);
    lamp.intensity = 1.9 + Math.min(st, 1) * 1.1;
    marks.forEach((m, i) => {
      const k = THREE.MathUtils.smoothstep(1 - Math.abs(st - i), 0.45, 1);
      m.visible = k > 0.01;
      (m.material as THREE.Material).needsUpdate = false;
      m.scale.setScalar(1);
      m.position.y = (1 - k) * -0.06;
    });
    root.rotation.y = -0.62 + st * 0.16 + now.px * 0.22;
    const fit = aspect < 1.05 ? 1.05 / aspect : 1;
    const dist = (11.4 + st * 0.75) * Math.min(fit, 1.55);
    const el = 0.46 + now.py * 0.07;
    look.set(0, 0.06 + st * 0.24, 0);
    cam.position.set(0, look.y + Math.sin(el) * dist, Math.cos(el) * dist);
    cam.lookAt(look);
  };

  const tick = () => {
    raf = 0;
    const k = reduce ? 1 : 0.1;
    now.step += (want.step - now.step) * k;
    now.px += (want.px - now.px) * k * 0.6;
    now.py += (want.py - now.py) * k * 0.6;
    pose();
    renderer.render(scene, cam);
    if (on && Math.abs(want.step - now.step) + Math.abs(want.px - now.px) + Math.abs(want.py - now.py) > 0.002) raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (on && !raf) raf = requestAnimationFrame(tick);
  };
  const size = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    aspect = width / height;
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    pose();
    renderer.render(scene, cam);
  };
  const ro = new ResizeObserver(size);
  host.appendChild(renderer.domElement);
  await renderer.compileAsync(scene, cam).catch(() => {});
  ro.observe(host);
  size();

  return {
    set(step) {
      want.step = step;
      wake();
    },
    point(x, y) {
      if (reduce) return;
      want.px = x;
      want.py = y;
      wake();
    },
    run(v) {
      on = v;
      wake();
    },
    dispose() {
      on = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const ms = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        ms.forEach((x) => {
          const p = x as THREE.MeshPhysicalMaterial;
          p.map?.dispose();
          p.bumpMap?.dispose();
          x.dispose();
        });
      });
      env.dispose();
      pm.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
