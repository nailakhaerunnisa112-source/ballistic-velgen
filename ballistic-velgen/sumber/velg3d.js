// Velg 3D interaktif Ballistic Velgen. Seluruh bentuk dibuat lewat kode, tanpa berkas model.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, LatheGeometry, ExtrudeGeometry, CylinderGeometry,
  PlaneGeometry, Shape, Path, Vector2, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, DirectionalLight,
  PMREMGenerator, SRGBColorSpace, ACESFilmicToneMapping, DoubleSide, RepeatWrapping, InstancedMesh, Object3D, BufferGeometry, Float32BufferAttribute
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const TAU = Math.PI * 2;
const FINISH = {
  silver:   { face: 0xd3d7dc, side: 0xb4b9c0, rough: .24, sideRough: .3 },
  polish:   { face: 0xe4e7ea, side: 0x0c0d10, rough: .16, sideRough: .22 },
  emas:     { face: 0xc8962e, side: 0xb08022, rough: .34, sideRough: .38 },
  gunmetal: { face: 0x545a63, side: 0x454a52, rough: .32, sideRough: .36 },
  hitam:    { face: 0x34363c, side: 0x1d1f23, rough: .5, sideRough: .6 }
};

export function init(canvas, opt = {}) {
  const ringan = !!opt.light;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: !!opt.capture, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ringan ? 1.5 : 1.8));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const pm = new PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture;
  const camera = new PerspectiveCamera(26, 1, .1, 30);
  const key = new DirectionalLight(0xffffff, 2.2); key.position.set(-2.5, 3.5, 4); scene.add(key);
  const rim = new DirectionalLight(0xbcd0ff, 1.1); rim.position.set(3, 1, 2); scene.add(rim);

  const seg = ringan ? 72 : 120;
  const yaw = new Group(); scene.add(yaw);
  const spin = new Group(); yaw.add(spin);

  const lathe = (pts, mat, s = seg) => {
    const m = new Mesh(new LatheGeometry(pts.map(p => new Vector2(p[0], p[1])), s), mat);
    m.rotation.x = Math.PI / 2; return m;
  };

  // --- Ban ---
  const karet = new MeshStandardMaterial({ color: 0x17181b, roughness: .82, metalness: 0, envMapIntensity: .55, side: DoubleSide });
  const cB = document.createElement('canvas'); cB.width = 256; cB.height = 64;
  let g = cB.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 64);
  g.strokeStyle = '#000'; g.lineWidth = 7;
  for (let i = -1; i < 5; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 38, 64); g.stroke(); }
  const tB = new CanvasTexture(cB); tB.wrapS = tB.wrapT = RepeatWrapping; tB.repeat.set(16, 1); tB.anisotropy = 4;
  const tapak = new MeshStandardMaterial({ color: 0x1b1c1f, roughness: .9, metalness: 0, bumpMap: tB, bumpScale: 3, envMapIntensity: .5 });
  const alur = [[.962, -.285], [.985, -.262], [.994, -.2]];
  [-.135, -.045, .045, .135].forEach(z => alur.push([.998, z - .017], [.968, z - .012], [.968, z + .012], [.998, z + .017]));
  alur.push([.994, .2], [.985, .262], [.962, .285]);
  spin.add(lathe(alur, tapak, seg));
  const dinding = [[.735, .235], [.752, .268], [.785, .296], [.83, .308], [.88, .308], [.925, .3], [.962, .285]];
  spin.add(lathe(dinding.map(p => [p[0], -p[1]]), karet));
  const cT = document.createElement('canvas'); cT.width = ringan ? 2048 : 4096; cT.height = cT.width / 32;
  const tT = new CanvasTexture(cT); tT.colorSpace = SRGBColorSpace; tT.anisotropy = 8; tT.wrapS = tT.wrapT = RepeatWrapping; tT.repeat.y = -1;
  const gambarTeks = () => {
    const c = cT.getContext('2d'), W = cT.width, H = cT.height;
    c.fillStyle = '#1b1c20'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#2c2e34'; c.lineWidth = H * .02;
    [.16, .92].forEach(y => { c.beginPath(); c.moveTo(0, H * y); c.lineTo(W, H * y); c.stroke(); });
    c.textBaseline = 'middle'; c.textAlign = 'center';
    for (let i = 0; i < 2; i++) {
      c.fillStyle = '#e9ebee'; c.font = `800 ${H * .5}px "Saira", Arial, sans-serif`;
      c.fillText('BALLISTIC VELGEN', W * (.16 + i * .5), H * .53);
      c.fillStyle = '#9ba0a8'; c.font = `600 ${H * .34}px "Saira", Arial, sans-serif`;
      c.fillText('195/50 R16 84V', W * (.39 + i * .5), H * .53);
    }
    tT.needsUpdate = true;
  };
  gambarTeks();
  const matTeks = new MeshStandardMaterial({ map: tT, roughness: .78, metalness: 0, envMapIntensity: .55, side: DoubleSide });
  spin.add(lathe(dinding, matTeks));

  // --- Bahan velg ---
  const mFace = new MeshStandardMaterial({ metalness: 1, envMapIntensity: 1.25 });
  const mSide = new MeshStandardMaterial({ metalness: 1 });
  const mLip = new MeshStandardMaterial({ metalness: 1, color: 0xdfe2e6, roughness: .16, side: DoubleSide });
  const mBarrel = new MeshStandardMaterial({ metalness: 1, roughness: .4, side: DoubleSide });
  const mBaut = new MeshStandardMaterial({ metalness: 1, color: 0xd8a437, roughness: .25 });
  const mGelap = new MeshStandardMaterial({ metalness: .8, color: 0x24262b, roughness: .45 });

  spin.add(lathe([[.745, .238], [.757, .262], [.748, .28], [.728, .276], [.712, .25], [.7, .205]], mLip));
  spin.add(lathe([[.7, .205], [.682, .12], [.672, -.05], [.68, -.2], [.735, -.25]], mBarrel));

  // --- Rem (tidak ikut berputar) ---
  const rem = new Group(); yaw.add(rem);
  const cak = new Mesh(new CylinderGeometry(.58, .58, .035, seg), new MeshStandardMaterial({ metalness: 1, color: 0xa9adb3, roughness: .38 }));
  cak.rotation.x = Math.PI / 2; cak.position.z = -.07; rem.add(cak);
  const topi = new Mesh(new CylinderGeometry(.25, .25, .07, 48), mGelap); topi.rotation.x = Math.PI / 2; topi.position.z = -.045; rem.add(topi);
  const sc = new Shape(); sc.absarc(0, 0, .6, -.42, .42, false); sc.absarc(0, 0, .37, .42, -.42, true);
  const kal = new Mesh(new ExtrudeGeometry(sc, { depth: .13, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 16 }),
    new MeshStandardMaterial({ color: 0xd81e2a, roughness: .35, metalness: .15 }));
  kal.position.z = -.13; kal.rotation.z = 2.5; rem.add(kal);

  // --- Muka velg ---
  const Z = r => .075 + .1 * Math.pow(Math.max(0, (r - .16) / .54), 1.6); // cekung ke tengah
  const bilah = (r0, r1, lebar, miring = 0, tebal = .05) => {
    const n = 22, bv = .009, pos = [], muka = [], sisi = [];
    const ring = i => {
      const t = i / n, r = r0 + (r1 - r0) * t, w = lebar(t) / 2, y = miring * t, z = Z(Math.hypot(r, y));
      return [[-w, -tebal], [-w, -bv], [-w + bv, 0], [w - bv, 0], [w, -bv], [w, -tebal]].map(q => [r, y + q[0], z + q[1]]);
    };
    for (let i = 0; i < n; i++) {
      const A = ring(i), B = ring(i + 1);
      for (let k = 0; k < 5; k++) {
        const o = pos.length / 3; [A[k], B[k], B[k + 1], A[k + 1]].forEach(v => pos.push(...v));
        (k >= 1 && k <= 3 ? muka : sisi).push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setIndex(muka.concat(sisi));
    geo.addGroup(0, muka.length, 0); geo.addGroup(muka.length, sisi.length, 1); geo.computeVertexNormals(); return geo;
  };
  const susun = (grup, geo, n, off = 0) => {
    for (let i = 0; i < n; i++) { const m = new Mesh(geo, [mFace, mSide]); m.rotation.z = off + i / n * TAU; grup.add(m); }
  };
  const pusat = grup => {
    const s = new Shape(); s.absarc(0, 0, .19, 0, TAU, false);
    for (let i = 0; i < 5; i++) { const p = new Path(), a = i / 5 * TAU + .3; p.absarc(Math.cos(a) * .132, Math.sin(a) * .132, .024, 0, TAU, true); s.holes.push(p); }
    const hub = new Mesh(new ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 40 }), [mFace, mSide]);
    hub.position.z = .012; grup.add(hub);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU + .3, b = new Mesh(new CylinderGeometry(.017, .017, .06, 6), mGelap);
      b.rotation.x = Math.PI / 2; b.position.set(Math.cos(a) * .132, Math.sin(a) * .132, .045); grup.add(b);
    }
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.fillStyle = '#14161b'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '800 120px "Saira", Arial, sans-serif'; x.fillText('BV', 128, 122); x.fillStyle = '#d81e2a'; x.fillRect(64, 184, 128, 12);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.center.set(.5, .5); t.rotation = Math.PI / 2;
    const tutup = new Mesh(new CylinderGeometry(.078, .082, .03, 48), [mLip, new MeshStandardMaterial({ map: t, roughness: .35, metalness: .3 }), mGelap]);
    tutup.rotation.x = Math.PI / 2; tutup.position.z = .1; grup.add(tutup);
  };
  const MODEL = {
    bintang(gr) { // lima palang ganda
      const geo = bilah(.15, .706, t => .062 + .012 * t);
      [-.052, .052].forEach(o => { const q = geo.clone(); q.translate(0, o, 0); susun(gr, q, 5, Math.PI / 2); });
    },
    mesh(gr) { // jari-jari menyilang
      susun(gr, bilah(.16, .704, t => .042 - .008 * t, .15), 10);
      susun(gr, bilah(.16, .704, t => .042 - .008 * t, -.15), 10);
    },
    tujuh(gr) { // tujuh palang
      susun(gr, bilah(.14, .706, t => .098 - .07 * Math.sin(t * Math.PI) * .6 + .05 * t * t, 0, .06), 7, Math.PI / 2);
    },
    klasik(gr) { // palang lima lip lebar dengan baut
      const s = new Shape(); s.absarc(0, 0, .5, 0, TAU, false);
      for (let i = 0; i < 5; i++) {
        const p = new Path(), a = i / 5 * TAU + Math.PI / 2 + Math.PI / 5, n = 40;
        for (let k = 0; k <= n; k++) {
          const th = -k / n * TAU, rr = .115 * (1 + .16 * Math.cos(3 * th)), px = .325 + rr * Math.cos(th), py = rr * 1.12 * Math.sin(th);
          const X = px * Math.cos(a) - py * Math.sin(a), Y = px * Math.sin(a) + py * Math.cos(a);
          k ? p.lineTo(X, Y) : p.moveTo(X, Y);
        }
        s.holes.push(p);
      }
      const m = new Mesh(new ExtrudeGeometry(s, { depth: .045, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3, curveSegments: 72 }), [mFace, mSide]);
      m.position.z = .025; gr.add(m);
      gr.add(lathe([[.49, .062], [.56, .066], [.585, .08], [.66, .14], [.704, .215]], mLip));
      const o = new Object3D(), N = 30, im = new InstancedMesh(new CylinderGeometry(.0125, .0145, .032, 8), mBaut, N);
      for (let i = 0; i < N; i++) { const a = i / N * TAU; o.position.set(Math.cos(a) * .538, Math.sin(a) * .538, .078); o.rotation.set(Math.PI / 2, 0, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
      gr.add(im);
    }
  };
  const simpanan = {}; let aktif = null;
  const setModel = n => {
    if (!MODEL[n]) return;
    if (!simpanan[n]) { const gr = new Group(); MODEL[n](gr); pusat(gr); simpanan[n] = gr; spin.add(gr); }
    if (aktif) aktif.visible = false;
    aktif = simpanan[n]; aktif.visible = true; dorong += .16; minta();
  };
  const setFinish = n => {
    const f = FINISH[n]; if (!f) return;
    mFace.color.setHex(f.face); mFace.roughness = f.rough; mSide.color.setHex(f.side); mSide.roughness = f.sideRough; mBarrel.color.setHex(f.side); minta();
  };

  // --- Bayangan lantai ---
  const cS = document.createElement('canvas'); cS.width = cS.height = 256; g = cS.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(14,22,48,.62)'); gr.addColorStop(.35, 'rgba(14,22,48,.25)'); gr.addColorStop(1, 'rgba(14,22,48,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const bay = new Mesh(new PlaneGeometry(2.3, 1.15), new MeshBasicMaterial({ map: new CanvasTexture(cS), transparent: true, depthWrite: false }));
  bay.rotation.x = -Math.PI / 2; bay.position.y = -1.002; scene.add(bay);

  // --- Gerak ---
  const tenang = !!opt.still;
  const YAW = opt.yaw ?? -.56;
  let dorong = 0, seret = 0, seretT = 0, px = 0, pxT = 0, jalan = false, tampak = true, raf = 0, last = 0, masuk = tenang ? 1 : 0, perlu = true;
  const ukur = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const d = 2.28 / (2 * Math.tan(camera.fov * Math.PI / 360)) / Math.min(1, camera.aspect);
    camera.position.set(0, .34, d + .3); camera.lookAt(0, -.02, 0); camera.updateProjectionMatrix(); minta();
  };
  const gambar = () => {
    const e = 1 - Math.pow(1 - masuk, 3);
    yaw.rotation.y = YAW + seret + px * .22 - (1 - e) * 1.1;
    yaw.position.x = (1 - e) * .9;
    bay.position.x = yaw.position.x; bay.rotation.z = yaw.rotation.y;
    renderer.render(scene, camera);
  };
  const langkah = t => {
    raf = 0; if (!jalan || !tampak) return;
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    if (masuk < 1) { masuk = Math.min(1, masuk + dt / 1.5); spin.rotation.z += (1 - masuk) * dt * 5; }
    spin.rotation.z -= dt * .22 + dorong * Math.min(1, dt * 7); dorong *= Math.max(0, 1 - dt * 7);
    if (!tarik) seretT *= Math.max(0, 1 - dt * 1.1);
    seret += (seretT - seret) * Math.min(1, dt * 9); px += (pxT - px) * Math.min(1, dt * 4);
    gambar(); raf = requestAnimationFrame(langkah);
  };
  function minta() { if (tenang || !jalan) { if (perlu) { perlu = false; requestAnimationFrame(() => { perlu = true; gambar(); }); } } else if (!raf && tampak) { last = performance.now(); raf = requestAnimationFrame(langkah); } }

  let tarik = false, x0 = 0, s0 = 0;
  canvas.addEventListener('pointerdown', e => { tarik = true; x0 = e.clientX; s0 = seretT; canvas.setPointerCapture(e.pointerId); canvas.classList.add('tarik'); });
  canvas.addEventListener('pointermove', e => { if (!tarik) return; seretT = Math.max(-1.1, Math.min(1.5, s0 + (e.clientX - x0) / 190)); if (tenang) { seret = seretT; minta(); } });
  const lepas = () => { tarik = false; canvas.classList.remove('tarik'); };
  canvas.addEventListener('pointerup', lepas); canvas.addEventListener('pointercancel', lepas);
  new ResizeObserver(ukur).observe(canvas);
  if ('IntersectionObserver' in window) new IntersectionObserver(r => { tampak = r[0].isIntersecting; if (tampak) minta(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { tampak = !document.hidden; if (tampak) minta(); });

  setFinish(opt.finish || 'silver'); setModel(opt.model || 'klasik'); dorong = 0;
  if (document.fonts && document.fonts.load) document.fonts.load('800 40px Saira').then(() => { gambarTeks(); minta(); }).catch(() => {});
  ukur(); gambar(); jalan = !tenang; minta();
  return {
    setModel, setFinish, gambar,
    gulir: d => { dorong += d / 420; },
    pointer: v => { pxT = v; },
    sudut: (y, z) => { seret = y; if (z != null) spin.rotation.z = z; gambar(); }
  };
}
