// Penampil satu kamar. Cahaya tiap lampu dihitung terpisah di Blender lalu dijumlah di sini, jadi lampu bisa dinyalakan
// dan dimatikan langsung. Data: tools/pack_studio.py. Uji: ?cam=x,y,d,yaw,pitch,fov&mode=ideal&lampu=0,1
import * as THREE from 'three';
const P = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), V = new URL(import.meta.url).searchParams.get('v') || '1';
const root = $('#tur'), STILL = P.has('cam'), coarse = matchMedia('(pointer:coarse)').matches, FLOOR = 3.4, EYE = 1.55;
window.__errors = []; addEventListener('error', (e) => __errors.push(e.message)); addEventListener('unhandledrejection', (e) => __errors.push(String(e.reason)));
const lin = (h) => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
const TINT = { hangat: lin('#ffb765'), biru: lin('#6f9dff'), ungu: lin('#c583ff'), putih: new THREE.Vector3(1, 1, 1) };
// lampu per keadaan kamar: slot = urutan data
const MODE = {
  ideal: { lampu: [{ id: 'utama', slot: 0, nama: 'Lampu utama', on: true }, { id: 'latar', slot: 1, nama: 'Lampu latar', on: true, warna: 'hangat' }, { id: 'plafon', slot: 2, nama: 'Lampu plafon', on: false }] },
  t1: { lampu: [{ id: 'utama', slot: 0, nama: 'Lampu utama', on: true }, { id: 'latar', slot: 1, nama: 'Lampu latar', on: true, warna: 'putih' }, { id: 'plafon', slot: 2, nama: 'Lampu plafon', on: false }] },
  t2: { lampu: [{ id: 'utama', slot: 0, nama: 'Lampu utama', on: true }, { id: 'latar', slot: 1, nama: 'Lampu neon', on: true, warna: 'ungu' }, { id: 'plafon', slot: 2, nama: 'Lampu plafon', on: false }] },
  t3: { lampu: [{ id: 'utama', slot: 0, nama: 'Lampu utama', on: true }, { id: 'latar', slot: 1, nama: 'Lampu hangat', on: true }, { id: 'plafon', slot: 2, nama: 'Lampu plafon', on: false }] },
  t4: { lampu: [{ id: 'utama', slot: 0, nama: 'Lampu utama', on: true }, { id: 'latar', slot: 1, nama: 'LED latar', on: true, warna: 'hangat' }, { id: 'sorot', slot: 2, nama: 'Lampu hangat', on: true }] },
  t5: { lampu: [{ id: 'utama', slot: 0, nama: 'Lampu utama', on: true }, { id: 'latar', slot: 1, nama: 'LED latar', on: true, warna: 'hangat' }, { id: 'sorot', slot: 2, nama: 'Lampu hangat', on: true }] },
  now: { lampu: [{ id: 'jendela', slot: 0, nama: 'Cahaya jendela', on: true }, { id: 'plafon', slot: 1, nama: 'Lampu plafon', on: false }] },
};
// x = dari dinding meja ke dinding lemari, d = dari jendela ke pintu
const VIEW = { pintu: [2.55, 1.55, 2.72, 178, -10], kamera: [1.37, 1.405, 0.93, 88, -5], kursi: [2.95, 1.45, 0.98, -82, -8], jendela: [2.75, 1.55, 0.45, 28, -14], atas: [2.72, 6.0, 1.55, 180, -89.9] };
const rombak = (m = mode) => /^t\d$/.test(m);
const VIEW_TOTAL = { pintu: [1.95, 1.55, 2.6, 152, -10], kamera: [1.35, 1.412, 1.2, 90, -4], kursi: [3.35, 1.45, 1.75, -72, -6], jendela: [2.45, 1.55, 0.45, 38, -12] };
// t1 sampai t3: webcam diputar 3 derajat supaya dinding jendela hampir tidak ikut
const sudut = (v) => rombak() && (v === 'kamera' && mode < 't4' ? [1.35, 1.412, 1.2, 87, -4] : VIEW_TOTAL[v]) || VIEW[v];
const INFO = {
  t1: [['t1-latar', 4.28, 1.9, 1.2], ['t1-lampu', 3.72, 0.2, 0.5], ['t1-pohon', 4.0, 1.1, 2.02], ['t-tirai', 2.5, 1.7, 0.15], ['t-stand', 1.65, 2.0, 0.5], ['t-webcam', 1.33, 1.45, 1.2]],
  t2: [['t2-latar', 4.28, 2.5, 2.1], ['t2-busa', 4.2, 1.7, 0.8], ['t2-neon', 4.15, 0.7, 1.78], ['t2-hexagon', 4.28, 1.68, 2.1], ['t-tirai', 2.5, 1.7, 0.15], ['t-stand', 1.65, 2.0, 0.5], ['t-webcam', 1.33, 1.45, 1.2], ['t-karpet', 2.9, 0.03, 2.1]],
  t3: [['t3-latar', 4.28, 2.2, 1.1], ['t3-lampu', 4.05, 1.55, 2.12], ['t3-rak', 4.2, 1.45, 1.6], ['t-rendah', 3.9, 0.35, 0.7], ['t-tirai', 2.5, 1.7, 0.15], ['t-stand', 1.65, 2.0, 0.5], ['t-webcam', 1.33, 1.45, 1.2], ['t-karpet', 2.8, 0.03, 1.85]],
  t4: [['t4-latar', 4.28, 2.3, 1.2], ['t4-rak', 4.05, 1.0, 0.7], ['t4-led', 4.25, 1.6, 1.1], ['t-lemari', 3.6, 1.3, 2.48], ['t-softbox', 1.65, 2.0, 0.5], ['t-tirai', 2.5, 1.7, 0.15], ['t-webcam', 1.33, 1.45, 1.2], ['t-sorot', 3.62, 2.75, 2.18], ['t-karpet', 2.9, 0.03, 2.1]],
  t5: [['t-latar', 4.28, 2.2, 1.35], ['t-panel', 4.28, 1.9, 0.5], ['t-rak', 4.2, 1.45, 1.75], ['t-rendah', 3.95, 0.35, 1.0], ['t-lemari', 3.6, 1.6, 2.48], ['t-softbox', 1.65, 2.0, 0.5], ['t-tirai', 2.5, 1.7, 0.15], ['t-peredam', 1.18, 1.95, 1.6], ['t-webcam', 1.33, 1.45, 1.2], ['t-sorot', 3.62, 2.75, 2.18], ['t-karpet', 2.9, 0.03, 2.1]],
  ideal: [['utama', 1.62, 1.95, 1.95], ['papan', 2.2, 1.4, 0.27], ['latar', 3.36, 0.2, 0.5], ['kain', 3.72, 1.75, 1.25], ['tirai', 2.3, 1.95, 0.17], ['kamera', 1.34, 1.47, 0.93], ['karpet', 2.95, 0.03, 1.5]],
  now: [['jendela', 2.2, 1.5, 0.1], ['cermin', 3.05, 1.55, 0.1], ['kardus', 3.86, 2.2, 0.75], ['plastik', 3.9, 1.1, 0.7], ['softbox', 1.55, 2.05, 1.95], ['lantai', 3.1, 0.03, 1.3]],
};
let mode = MODE[P.get('mode')] ? P.get('mode') : 'ideal', view = 'pintu', dirty = true, recap = false;
if (P.has('lampu')) { const s = P.get('lampu').split(','); for (const l of MODE[mode].lampu) l.on = s.includes(String(l.slot)); }

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: STILL, powerPreference: 'high-performance' });
let ratio = STILL ? 1 : Math.min(devicePixelRatio, 2); renderer.setPixelRatio(ratio); renderer.toneMapping = THREE.ACESFilmicToneMapping; $('#layar').append(renderer.domElement);
const cv = renderer.domElement; cv.tabIndex = 0; cv.setAttribute('aria-label', 'Tur 3D kamar studio. Seret untuk menoleh, panah atau W A S D untuk jalan.');
const scene = new THREE.Scene(); scene.background = new THREE.Color('#0a0a0a'); const camera = new THREE.PerspectiveCamera(66, 1, 0.03, 60); camera.rotation.order = 'YXZ';
const spec = { value: 1 }, cutY = { value: 1e3 }, W = { value: [0, 1, 2].map(() => new THREE.Vector3()) };
const BOX = { lo: new THREE.Vector3(1.13, FLOOR, -2.94), hi: new THREE.Vector3(4.325, 6.4, -0.075), c: new THREE.Vector3(2.75, 4.9, -1.35) };
const VS = `attribute vec4 aCol, aMat, aLit0, aLit1, aLit2; attribute vec2 aUv, aLm; uniform vec3 lo, hi; uniform vec2 ul, uh;
varying vec4 vCol; varying vec3 vP, vN, vA, vB, vC; varying vec2 vUv, vLm; flat varying vec4 vMat; flat varying vec2 vF;
void main(){ vP = mix(lo, hi, position); vN = normal; vCol = aCol; vA = aLit0.rgb; vB = aLit1.rgb; vC = aLit2.rgb; vF = vec2(aLit0.a, floor(aLit1.a * 255. / 60. + .5)); vMat = aMat; vUv = mix(ul, uh, aUv); vLm = aLm; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }`;
const FS = `varying vec4 vCol; varying vec3 vP, vN, vA, vB, vC; varying vec2 vUv, vLm; flat varying vec4 vMat; flat varying vec2 vF;
uniform sampler2D lm0, lm1, lm2; uniform mediump sampler2DArray t256, t512, t1024; uniform samplerCube env; uniform vec3 envC, boxLo, boxHi, S, W[3]; uniform float spec, cutY;
void main(){
  if (vP.y > cutY) discard;
  vec4 a = vec4(vCol.rgb * vCol.rgb, vCol.a); int z = int(vMat.z + .5); bool metal = z > 127; int cls = z & 127; float L = vMat.w; vec2 dx = dFdx(vUv), dy = dFdy(vUv);
  if (cls > 0) { vec4 t = cls == 1 ? textureGrad(t256, vec3(vUv, L), dx, dy) : cls == 2 ? textureGrad(t512, vec3(vUv, L), dx, dy) : textureGrad(t1024, vec3(vUv, L), dx, dy); t.rgb /= max(t.a, .25); a *= t; }
  #ifdef CUTOUT
    a.a = clamp((a.a - .5) / max(fwidth(a.a), 1e-3) + .5, 0., 1.); if (a.a < .04) discard;
  #endif
  vec3 E = vF.x > .5 ? texture2D(lm0, vLm).rgb * W[0] * S.x + texture2D(lm1, vLm).rgb * W[1] * S.y + texture2D(lm2, vLm).rgb * W[2] * S.z
    : pow(vA, vec3(2.2)) * W[0] * S.x + pow(vB, vec3(2.2)) * W[1] * S.y + pow(vC, vec3(2.2)) * W[2] * S.z;
  float emit = vMat.y / 100.; vec3 c;
  if (emit > 0.) { vec3 g = vF.y < .5 ? W[0] : vF.y < 1.5 ? W[1] : vec3(.45); c = a.rgb * emit * g + vec3(.25) * E * (vF.y < 1.5 ? 1. : 0.); }
  else c = a.rgb * E;
  if (spec > 0. && emit == 0.) { vec3 I = normalize(vP - cameraPosition), N = normalize(vN); if (dot(I, N) > 0.) N = -N; vec3 r = reflect(I, N); float ro = metal ? vMat.x / 255. : max(vMat.x / 255., .24), nv = clamp(-dot(I, N), 0., 1.);
    vec3 q = (mix(boxLo, boxHi, step(0., r)) - vP) / r; float k = max(min(min(q.x, q.y), q.z), 0.); vec3 e = textureLod(env, vP + r * k - envC, ro * 6.5).rgb;
    vec3 f0 = metal ? max(a.rgb, .25) : vec3(.04); vec3 F = f0 + (max(vec3(1. - ro), f0) - f0) * pow(1. - nv, 5.); float occ = metal ? 1. : clamp(dot(E, vec3(.33)) * 2.5, 0., 1.);
    if (metal) c *= .35; c = c * (1. - F * .6) + min(e, vec3(3.)) * F * occ * spec; }
  #ifdef GLASS
    gl_FragColor = vec4(c + .02, a.a * .8);
  #else
    gl_FragColor = vec4(c, a.a);
  #endif
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const blankArr = new THREE.DataArrayTexture(new Uint8Array(4), 1, 1, 1); blankArr.needsUpdate = true; const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1); blank.needsUpdate = true;
const envRT = () => new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), noEnv = envRT();
const asImage = async (u) => createImageBitmap(await (await fetch(u)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
async function sheet(m, s, n) { const im = await asImage(`data/${m}-${s}.webp?v=${V}`), c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d', { willReadFrequently: true }), cols = im.width / s, D = new Uint8Array(s * s * 4 * n);
  for (let i = 0; i < n; i++) { g.clearRect(0, 0, s, s); g.drawImage(im, -(i % cols) * s, -Math.floor(i / cols) * s); D.set(g.getImageData(0, 0, s, s).data, i * s * s * 4); }
  const t = new THREE.DataArrayTexture(D, s, s, n); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(coarse ? 4 : 8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; }
async function geometry(name, m) { const b = new Uint8Array(await new Response((await fetch(`data/${name}.bin?v=${V}`)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), g = new THREE.BufferGeometry(); let o = 0;
  const read = (T, k, n) => { const w = T.BYTES_PER_ELEMENT, st = k === 3 ? 4 : k, A = new T(n * st); for (let c = 0; c < k; c++) { let v = 0; for (let i = 0; i < n; i++) { let d = 0; for (let q = 0; q < w; q++) d |= b[o + q * n + i] << (8 * q); v = (v + d) | 0; A[i * st + c] = v; } o += w * n; } return [A, st]; };
  for (const [nm, T, k] of [['position', Uint16Array, 3], ['normal', Int8Array, 3], ['aCol', Uint8Array, 4], ['aMat', Uint8Array, 4], ['aUv', Uint16Array, 2], ['aLm', Uint16Array, 2], ...m.g.map((_, i) => ['aLit' + i, Uint8Array, 4])]) { const [A, st] = read(T, k, m.nv); g.setAttribute(nm, st === k ? new THREE.BufferAttribute(A, k, nm !== 'aMat') : new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(A, st), k, 0, true)); }
  if (m.g.length < 3) g.setAttribute('aLit2', new THREE.BufferAttribute(new Uint8Array(m.nv * 4), 4, true));
  g.setIndex(new THREE.BufferAttribute(read(Uint32Array, 1, m.ni)[0], 1)); g.boundingBox = new THREE.Box3(new THREE.Vector3(...m.lo), new THREE.Vector3(...m.hi)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g; }
const kamar = {}, muat = {};
const load = (name) => muat[name] ||= (async () => { const m = await (await fetch(`data/${name}.json?v=${V}`)).json();
  const [geo, lms, ...sh] = await Promise.all([geometry(name, m), Promise.all(m.g.map((g) => asImage(`data/${name}-l${g}.webp?v=${V}`))), ...[256, 512, 1024].map((s) => m.sheets[s] ? sheet(name, s, m.sheets[s]) : blankArr)]);
  const lm = lms.map((im) => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }), rt = envRT();
  const u = { lo: { value: geo.boundingBox.min }, hi: { value: geo.boundingBox.max }, ul: { value: new THREE.Vector2(...m.ul) }, uh: { value: new THREE.Vector2(...m.uh) }, lm0: { value: lm[0] }, lm1: { value: lm[1] }, lm2: { value: lm[2] || blank }, t256: { value: sh[0] }, t512: { value: sh[1] }, t1024: { value: sh[2] }, env: { value: noEnv.texture }, envC: { value: BOX.c }, boxLo: { value: BOX.lo }, boxHi: { value: BOX.hi }, S: { value: new THREE.Vector3(m.S[0], m.S[1], m.S[2] || 0) }, W, spec, cutY };
  const mk = (defines, o) => { const x = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, defines, side: THREE.DoubleSide, ...o }); x.uniforms = u; return x; };
  let o = 0; m.groups.forEach((n, i) => { if (n) geo.addGroup(o, n, i); o += n; });
  const mesh = new THREE.Mesh(geo, [mk({}, {}), mk({ CUTOUT: 1 }, { alphaToCoverage: true }), mk({ GLASS: 1 }, { transparent: true, depthWrite: false })]); mesh.matrixAutoUpdate = false; mesh.visible = false; scene.add(mesh); kamar[name] = { mesh, u, rt, col: m.col }; })();
function capture() { const k = kamar[mode], cut = cutY.value; spec.value = 0; cutY.value = 1e3; renderer.toneMapping = THREE.NoToneMapping; const cc = new THREE.CubeCamera(0.05, 60, k.rt); cc.position.copy(BOX.c); cc.update(renderer, scene); renderer.toneMapping = THREE.ACESFilmicToneMapping; spec.value = 1; cutY.value = cut; k.u.env.value = k.rt.texture; }
let expo = 1, wantExpo = 1;
function lampu() { const on = {}; for (const v of W.value) v.set(0, 0, 0); for (const l of MODE[mode].lampu) if (l.on) { on[l.id] = 1; W.value[l.slot].copy(l.warna ? TINT[l.warna] : TINT.putih); }
  // kamera menyesuaikan terang seperti mata
  wantExpo = rombak() ? (on.utama ? 1.35 : on.plafon ? 1.4 : on.latar ? 2.2 : on.sorot ? 2.6 : 1) : mode === 'now' ? (on.jendela ? (on.plafon ? 1.3 : 1.7) : 1.5) : on.utama ? (on.plafon ? 0.95 : 1.35) : on.plafon ? 1.4 : on.latar ? 2.6 : 1; recap = dirty = true; }
const look = (x, y, d, yaw, pitch) => { camera.position.set(x, y + FLOOR, -d); camera.rotation.set(pitch * Math.PI / 180, -yaw * Math.PI / 180, 0); };
const feet = { x: 1.75, d: 2.6 }; let yaw = 0, pitch = 0, goal = null, fixed = null;   // fixed = sudut pandang diam
// hasil video: bingkai 16:9 di ruang kosong antara panel dan tombol. Webcam umum 78 derajat = tan 0.394 ke atas.
let zoom = 1.5; const rekam = () => view === 'kamera' && !!fixed;
function frame169() { const w = root.clientWidth, h = root.clientHeight, a = $('#atas'), kecil = w < 760, x0 = kecil ? 0 : a.offsetLeft + Math.min(a.offsetWidth, 250) + 14, y0 = kecil ? a.offsetTop + a.offsetHeight + 10 : 14, aw = w - x0 - (kecil ? 0 : 14), ah = h - y0 - 78, fw = Math.min(aw, ah * 16 / 9), fh = fw * 9 / 16; return { w, h, fw, fh, x: x0 + (aw - fw) / 2, y: y0 + (ah - fh) / 2 }; }
function lens() { const w = root.clientWidth, h = root.clientHeight; camera.aspect = w / h; camera.clearViewOffset();
  if (rekam()) { const q = frame169(), b = $('#bingkai').style; camera.fov = 2 * Math.atan(0.394 / zoom * h / q.fh) * 180 / Math.PI; camera.setViewOffset(w, h, w / 2 - q.x - q.fw / 2, h / 2 - q.y - q.fh / 2, w, h); b.left = q.x + 'px'; b.top = q.y + 'px'; b.width = q.fw + 'px'; b.height = q.fh + 'px'; renderer.setPixelRatio(Math.min(ratio, 1920 / zoom / q.fw)); }
  else { camera.fov = view === 'atas' && fixed ? (w > h * 1.15 ? 46 : Math.min(78, 2 * Math.atan(0.47 * h / w) * 180 / Math.PI)) : w > h ? 66 : 80; if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio); } camera.updateProjectionMatrix(); }
function size() { renderer.setSize(root.clientWidth, root.clientHeight); lens(); dirty = true; }
function setView(v) { view = v; const [x, y, d, a, p] = sudut(v); goal = null; yaw = -a * Math.PI / 180; pitch = p * Math.PI / 180; fixed = v === 'kamera' || v === 'atas' ? sudut(v) : null; if (!fixed) { feet.x = x; feet.d = d; } cutY.value = v === 'atas' ? FLOOR + 2.9 : 1e3; root.dataset.view = v; for (const b of document.querySelectorAll('[data-lihat]')) b.setAttribute('aria-pressed', b.dataset.lihat === v); tutup(); lens(); dirty = true; }
let alt = 't1';
async function setMode(m) { if (m === 'total') m = alt; if (rombak(m)) alt = m; mode = m; root.dataset.alt = m; root.dataset.mode = rombak() ? 'total' : m; $('#alt').hidden = !rombak(); $('#alt').value = alt; for (const b of document.querySelectorAll('[data-mode-ke]')) b.setAttribute('aria-pressed', b.dataset.modeKe === root.dataset.mode); tutup(); if (!kamar[m]) { $('#tunggu').hidden = false; await load(m); $('#tunggu').hidden = true; if (mode !== m) return; } for (const k in kamar) kamar[k].mesh.visible = k === m; panelLampu(); titik(); if (sudut(view)) setView(view); else step(0, 0); lampu(); expo = wantExpo; }
function panelLampu() { const w = $('#lampu'); w.replaceChildren(); for (const l of MODE[mode].lampu) { const b = document.createElement('button'); b.type = 'button'; b.className = 'saklar'; b.setAttribute('aria-pressed', l.on); b.innerHTML = '<i></i>' + l.nama; b.onclick = () => { l.on = !l.on; b.setAttribute('aria-pressed', l.on); lampu(); }; w.append(b);
    if (l.warna) { const g = document.createElement('div'); g.className = 'warna'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Warna lampu latar'); for (const [k, c] of [['hangat', '#ff9d3a'], ['biru', '#4d84ff'], ['ungu', '#b25cff'], ['putih', '#ffffff']]) { const s = document.createElement('button'); s.type = 'button'; s.title = 'Warna ' + k; s.setAttribute('aria-label', 'Warna ' + k); s.style.setProperty('--w', c); s.setAttribute('aria-pressed', l.warna === k); s.onclick = () => { l.warna = k; l.on = true; b.setAttribute('aria-pressed', true); for (const q of g.children) q.setAttribute('aria-pressed', q === s); lampu(); }; g.append(s); } w.append(g); } } }
// titik info
let pins = []; const kartu = $('#kartu');
function tutup() { kartu.hidden = true; for (const p of pins) p.el.setAttribute('aria-expanded', 'false'); }
function titik() { for (const p of pins) p.el.remove(); pins = INFO[mode].map(([id, x, y, d]) => { const t = document.querySelector(`template[data-info="${id}"]`), el = document.createElement('button'); el.type = 'button'; el.className = 'titik'; el.textContent = t.dataset.nama; el.setAttribute('aria-expanded', 'false'); el.onclick = () => { const buka = el.getAttribute('aria-expanded') !== 'true'; tutup(); if (buka) { $('#isi-kartu').replaceChildren(t.content.cloneNode(true)); kartu.hidden = false; el.setAttribute('aria-expanded', 'true'); } }; $('#titik').append(el); return { el, p: new THREE.Vector3(x, y + FLOOR, -d) }; }); dirty = true; }
const tmp = new THREE.Vector3();
function letakTitik() { const w = root.clientWidth, h = root.clientHeight, taken = [], o = root.getBoundingClientRect(), halang = [...$('#atas').children].map((e) => e.getBoundingClientRect()); for (const { el, p } of pins) { tmp.copy(p).project(camera); const sx = (tmp.x + 1) / 2 * w, sy = (1 - tmp.y) / 2 * h; let ok = view !== 'kamera' && tmp.z < 1 && sx > 50 && sx < w - 50 && sy > 60 && sy < h - 70 && !halang.some((b) => sx - 62 < b.right - o.left && sy - 20 < b.bottom - o.top); let y = sy; if (ok) for (const [a, b] of taken) if (Math.abs(a - sx) < 96 && Math.abs(b - y) < 34) y = b + 36; if (y - sy > 45) ok = false; el.style.visibility = ok ? '' : 'hidden'; if (ok) { taken.push([sx, y]); el.style.transform = `translate(${sx}px,${y}px) translate(-50%,-50%)`; } } }
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), R = 0.2;
function step(dx, dd) { let x = clamp(feet.x + dx, 1.13 + R, 4.32 - R), d = clamp(feet.d + dd, 0.08 + R, 2.94 - R); const cols = kamar[mode]?.col || []; for (let k = 0; k < 2; k++) for (const c of [...cols, ...(mode === 'ideal' ? [[3.72, 3.4, -1.98, 4.4, 5, 0], [2.3, 3.4, -1.15, 2.85, 5, -0.7], [1.3, 3.4, -2.3, 1.5, 5, -2.1]] : rombak() ? [[2.3, 3.4, -1.45, 2.85, 5, -0.95], [1.13, 3.4, -1.95, 1.97, 5, -0.45]] : [])]) { const qx = clamp(x, c[0], c[3]), qd = clamp(d, -c[5], -c[2]), ex = x - qx, ed = d - qd, l = Math.hypot(ex, ed); if (l < R) { if (l > 1e-5) { x += ex / l * (R - l); d += ed / l * (R - l); } else { x = feet.x; d = feet.d; } } } feet.x = clamp(x, 1.33, 4.12); feet.d = clamp(d, 0.28, 2.74); }

const keys = {}; cv.addEventListener('keydown', (e) => { if (/^Arrow|^Key[WASD]$/.test(e.code)) { e.preventDefault(); keys[e.code] = true; goal = null; lepas(); } }); addEventListener('keyup', (e) => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
function lepas() { if (fixed) { const [x, , d] = fixed; if (view === 'atas') setView('pintu'); else { feet.x = clamp(x + 0.75, 1.33, 4.12); feet.d = d; fixed = null; root.dataset.view = view = 'bebas'; } lens(); } else if (view !== 'bebas') root.dataset.view = view = 'bebas'; for (const b of document.querySelectorAll('[data-lihat]')) b.setAttribute('aria-pressed', 'false'); $('#petunjuk').hidden = true; }
const ptr = new Map(); cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); cv.focus({ preventScroll: true }); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() }); });
cv.addEventListener('pointermove', (e) => { const p = ptr.get(e.pointerId); if (!p) return; const k = coarse ? 0.0052 : 0.0036; if (view === 'atas') return; if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 6 && view === 'kamera') lepas(); if (view !== 'kamera') { yaw += (e.clientX - p.x) * k; pitch = clamp(pitch + (e.clientY - p.y) * k, -1.35, 1.35); $('#petunjuk').hidden = true; dirty = true; } p.x = e.clientX; p.y = e.clientY; });
cv.addEventListener('pointerup', (e) => { const p = ptr.get(e.pointerId); ptr.delete(e.pointerId); if (!p || Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 6 || performance.now() - p.t > 400) return; tutup(); if (fixed) return; const r = cv.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); const h = rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR), new THREE.Vector3()); if (h && h.x > 1 && h.x < 4.4 && h.z < 0 && h.z > -3) { goal = { x: h.x, d: -h.z, n: 0 }; dirty = true; } });
cv.addEventListener('pointercancel', (e) => ptr.delete(e.pointerId));

if (STILL) { root.classList.add('diam'); await load(mode); kamar[mode].mesh.visible = true; lampu(); const [x, y, d, a, p, f] = P.get('cam').split(',').map(Number); renderer.setSize(innerWidth, innerHeight); if (P.get('potong')) cutY.value = FLOOR + 2.9; capture(); look(x, y, d, a, p); camera.fov = f; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.toneMappingExposure = +P.get('expo') || wantExpo; renderer.render(scene, camera); window.__siap = true; }
else {
  let last = 0, slow = 16, n = 0; new ResizeObserver(size).observe(root); let tampak = true; new IntersectionObserver((e) => { tampak = e[0].isIntersecting; }).observe(root);
  function frame(now) { requestAnimationFrame(frame); const raw = now - last, dt = Math.min(0.05, raw / 1000); last = now; if (!tampak || !kamar[mode]?.mesh.visible) return;
    if (recap) { recap = false; capture(); dirty = true; }
    const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), t = (keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0); if (t) { yaw += t * 1.7 * dt; dirty = true; }
    if (f || s) { const v = 1.5 * dt; step((-Math.sin(yaw) * f + Math.cos(yaw) * s) * v, (Math.cos(yaw) * f + Math.sin(yaw) * s) * v); dirty = true; } else if (goal) { const gx = goal.x - feet.x, gd = goal.d - feet.d, l = Math.hypot(gx, gd); if (l < 0.05 || ++goal.n > 150) goal = null; else { const k = Math.min(1, 1.9 * dt / l); step(gx * k, gd * k); } dirty = true; }
    if (Math.abs(wantExpo - expo) > 0.004) { expo += (wantExpo - expo) * Math.min(1, dt * 5); dirty = true; } if (!dirty) return; dirty = false;
    if (fixed) look(...fixed); else { camera.position.set(feet.x, FLOOR + EYE, -feet.d); camera.rotation.set(pitch, yaw, 0); } renderer.toneMappingExposure = expo; renderer.render(scene, camera); letakTitik();
    if (raw < 200) { slow = slow * 0.95 + raw * 0.05; if (++n > 60 && slow > 26 && ratio > 0.8) { ratio = Math.max(0.75, ratio * 0.8); renderer.setPixelRatio(ratio); n = 0; slow = 16; } } }
  for (const b of document.querySelectorAll('[data-lihat]')) b.onclick = () => { setView(b.dataset.lihat); if (!root.contains(b)) root.scrollIntoView({ behavior: 'smooth' }); };
  for (const b of document.querySelectorAll('[data-mode-ke]')) b.onclick = () => setMode(b.dataset.modeKe); $('#tutup').onclick = tutup; $('#alt').onchange = (e) => setMode(e.target.value); for (const b of document.querySelectorAll('[data-zoom]')) b.onclick = () => { zoom = +b.dataset.zoom; for (const q of document.querySelectorAll('[data-zoom]')) q.setAttribute('aria-pressed', q === b); lens(); dirty = true; }; addEventListener('keydown', (e) => { if (e.key === 'Escape') tutup(); });
  if (coarse) $('#petunjuk').textContent = 'Geser untuk menoleh, ketuk lantai untuk jalan';
  try { if (!('DecompressionStream' in window)) throw 0; await setMode(mode); size(); setView('pintu'); requestAnimationFrame(frame); window.__tur = { setView, setMode, feet }; load('now'); } catch (e) { $('#tunggu').textContent = 'Tur 3D tidak bisa dibuka di browser ini. Coba Chrome atau Safari terbaru.'; $('#tunggu').hidden = false; if (e) throw e; }
}
