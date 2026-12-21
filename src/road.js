/* NH-52 before dawn. The festival name is the thing coming up over the Satpura ridge. */
import * as THREE from "three";

/* night, then what the sky turns into while you hold */
const NIGHT = { top: "#0a1626", mid: "#1d3a4f", low: "#d98a45", haze: "#26333b" };
const DAWN = { top: "#2a5f80", mid: "#4f8698", low: "#e0703a", haze: "#94705a" };

function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

/* Hand-painted face of a milestone */
function paintFace(cv, big, unit, seed) {
  const W = cv.width = 512, H = cv.height = 704, c = cv.getContext("2d"), r = rng(seed);
  const cap = 262;
  c.fillStyle = "#f4f3ec"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#ffc20e"; c.fillRect(0, 0, W, cap);
  c.fillStyle = "#17191b"; c.textAlign = "center"; c.textBaseline = "alphabetic";
  c.font = "700 104px Mukta"; c.fillText("शिरपूर", W / 2, 206);
  c.font = "700 66px 'Overpass Variable'"; c.fillText("SHIRPUR", W / 2, 346);
  let s = 236; c.font = `700 ${s}px 'Overpass Variable'`;
  while (c.measureText(big).width > W - 76) c.font = `700 ${(s -= 6)}px 'Overpass Variable'`;
  c.fillText(big, W / 2, 448 + s * 0.36 + 18);
  c.font = "600 58px 'Overpass Variable'"; c.fillText(unit, W / 2, 634);
  // chips and road dust
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(120,96,66,${r() * 0.1})`; c.fillRect(r() * W, r() * H, 1 + r() * 4, 1 + r() * 3); }
  for (let i = 0; i < 26; i++) { c.fillStyle = r() > 0.5 ? "rgba(244,243,236,.75)" : "rgba(150,140,124,.5)"; c.beginPath(); c.ellipse(r() * W, r() * H, 1 + r() * 7, 1 + r() * 4, r() * 3, 0, 7); c.fill(); }
  const g = c.createLinearGradient(0, H - 190, 0, H); g.addColorStop(0, "rgba(168,118,74,0)"); g.addColorStop(1, "rgba(168,118,74,.62)");
  c.fillStyle = g; c.fillRect(0, H - 190, W, 190);
}

function stoneParts() {
  const w = 0.6, h = 1.05, d = 0.34;
  const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h); s.absarc(0, h, w, 0, Math.PI); s.lineTo(-w, 0);
  const body = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 40 });
  const p = body.attributes.position, col = new Float32Array(p.count * 3), y = new THREE.Color("#ffc20e"), wh = new THREE.Color("#efeee6"), du = new THREE.Color("#c9a479"), t = new THREE.Color();
  const capY = (h + w) * (1 - 262 / 704);
  for (let i = 0; i < p.count; i++) { const yy = p.getY(i); t.copy(yy > capY - 0.02 ? y : wh); if (yy < 0.35) t.lerp(du, 0.6 * (1 - yy / 0.35)); t.toArray(col, i * 3); }
  body.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const face = new THREE.ShapeGeometry(s, 40), q = face.attributes.position, uv = face.attributes.uv;
  for (let i = 0; i < q.count; i++) uv.setXY(i, (q.getX(i) + w) / (2 * w), q.getY(i) / (h + w));
  face.translate(0, 0, d + 0.036);
  return { body, face };
}

/* Painted on the tarmac, stretched like real road lettering */
function paintClock(cv, { big, unit, small }) {
  const c = cv.getContext("2d"), W = cv.width, H = cv.height; c.clearRect(0, 0, W, H);
  c.fillStyle = "#f4f1e4"; c.textAlign = "center"; c.textBaseline = "alphabetic";
  const put = (s, y, h, w, x = W / 2) => { c.save(); c.font = "800 200px 'Overpass Variable'"; c.fontVariantNumeric = "tabular-nums"; const m = c.measureText(s); c.translate(x, y); c.scale(w / m.width, h / 143); c.fillText(s, 0, 0); c.restore(); };
  if (big && small) { put(big, H * 0.6, H * 0.57, W * 0.6, W * 0.32); put(unit, H * 0.6, H * 0.34, W * 0.32, W * 0.82); }
  else if (big) put(big, H * 0.8, H * 0.6, W * 0.9);
  if (small) { // fixed slots, so digits do not shift as they change
    const y = big ? H * 0.95 : H * 0.8, h = big ? H * 0.24 : H * 0.6; let x = W * 0.03;
    for (const ch of small) { const w = ch === ":" ? W * 0.05 : W * 0.14; put(ch, y, h, ch === ":" ? w * 0.6 : ch === "1" ? w * 0.5 : w * 0.88, x + w / 2); x += w; }
  }
  // worn by tyres
  const r = rng(77); c.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 5200; i++) { c.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.6})`; c.fillRect(r() * W, r() * H, 1 + r() * 4, 1 + r() * 9); }
  c.globalCompositeOperation = "source-over";
}

/* A highway board, both scripts, like the real ones */
function paintSign(cv, { name, local, km }) {
  const W = cv.width = 1024, H = cv.height = 560, c = cv.getContext("2d");
  c.fillStyle = "#0b6239"; c.fillRect(0, 0, W, H); c.strokeStyle = "#f6f6f1"; c.lineWidth = 12; c.beginPath(); c.roundRect(20, 20, W - 40, H - 40, 34); c.stroke();
  c.fillStyle = "#f6f6f1"; c.textBaseline = "alphabetic"; c.textAlign = "left";
  c.font = "700 104px Mukta"; c.fillText(local, 72, 176);
  let s = 150; c.font = `700 ${s}px 'Overpass Variable'`; while (c.measureText(name).width > W - 144) c.font = `700 ${(s -= 4)}px 'Overpass Variable'`; c.fillText(name, 72, 330);
  c.font = "700 150px 'Overpass Variable'"; c.fillText(km.toLocaleString("en-IN"), 72, 492); const w = c.measureText(km.toLocaleString("en-IN")).width; c.font = "600 84px 'Overpass Variable'"; c.fillText("km", 100 + w, 492);
}

const STEP = 34; // metres of road per step of the scroll

export function createRoad(canvas, { day, month, signs }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const aniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(NIGHT.haze, 40, 380);
  const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 1600);
  const r = rng(52), portrait = () => cam.aspect < 0.8;

  // your headlights, and the little that comes over the hill
  const beam = new THREE.SpotLight("#ffeccb", 1500, 95, 0.52, 0.85, 1.55); beam.castShadow = true; beam.shadow.mapSize.set(1024, 1024); beam.shadow.bias = -0.002; beam.shadow.camera.near = 2;
  beam.position.set(-1.2, 3.4, 12); beam.target.position.set(0.9, 0.2, -16);
  const hemi = new THREE.HemisphereLight("#6f93ad", "#3a3028", 0.75);
  const rim = new THREE.DirectionalLight("#ffb060", 0.8); rim.position.set(0, 14, -60);
  scene.add(beam, beam.target, hemi, rim, rim.target);

  // sky
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, g: { value: 0 } },
    vertexShader: "varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform vec3 a,b,c;uniform float g;varying vec3 v;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*n(p);p=p*2.03+7.;w*=.5;}return s;}
      void main(){float y=max(v.y,0.);
      float side=exp(-v.x*v.x*mix(5.,1.6,g));
      vec3 k=mix(c,b,smoothstep(0.,mix(.2,.34,g),y+(1.-side)*mix(.12,.06,g)));k=mix(k,a,smoothstep(.08,.46,y));
      vec2 p=v.xz/(y+.12);float q=fb(p*vec2(.5,1.6)+3.);q=smoothstep(.5,.8,q)*smoothstep(.03,.14,y);
      k=mix(k,mix(b*1.25,vec3(1.,.9,.74),g*.8+.08*side),q*.5);
      vec2 s=v.xy/(-v.z+.2)*150.;vec2 id=floor(s);float st=step(.985,h(id))*smoothstep(.24,.02,length(fract(s)-.5))*h(id+3.);
      k+=vec3(.9,.95,1.)*st*smoothstep(.1,.3,y)*(1.-q)*(1.-smoothstep(0.,.5,g));
      gl_FragColor=vec4(k,1.);
      #include <colorspace_fragment>
      }` }));
  scene.add(sky);

  // Satpura ridge, three layers of haze
  const ridges = new THREE.Group();
  [["#54483f", 640, 34, 11, "#c0a987"], ["#22323a", 500, 17, 23, "#7d8f87"], ["#14222a", 400, 11, 37, "#55705f"]].forEach(([c, dist, hgt, sd, c2], li) => {
    const n = 220, pts = [], rr = rng(sd), ph = Array.from({ length: 6 }, () => rr() * 9);
    const sh = new THREE.Shape(); sh.moveTo(-900, -40);
    for (let i = 0; i <= n; i++) { const x = -900 + 1800 * i / n, u = x / 1800 * 9;
      let y = 0.5 + 0.32 * Math.sin(u * 1.1 + ph[0]) + 0.2 * Math.sin(u * 2.7 + ph[1]) + 0.1 * Math.sin(u * 6.1 + ph[2]) + 0.045 * Math.sin(u * 15 + ph[3]) + 0.02 * Math.sin(u * 37 + ph[4]);
      sh.lineTo(x, 6 + Math.max(0.04, y) * hgt); }
    sh.lineTo(900, -40);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: c, fog: false })); m.position.z = -dist; m.userData = { c: new THREE.Color(c), d: new THREE.Color(c2) }; ridges.add(m);
  });
  scene.add(ridges);

  // the name, standing behind the second ridge
  const word = new THREE.Group(); ridges.add(word);
  const line = (s) => { const cv = document.createElement("canvas"); cv.width = 2048; cv.height = 512; const c = cv.getContext("2d"); c.font = "800 400px 'Overpass Variable'"; c.letterSpacing = "8px"; const m = c.measureText(s), w = Math.ceil(m.width) + 8; cv.width = w; cv.height = 300; c.font = "800 400px 'Overpass Variable'"; c.letterSpacing = "8px"; c.fillStyle = "#fff"; c.fillText(s, 4, 293);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; const k = new THREE.Mesh(new THREE.PlaneGeometry(w / 300, 1), new THREE.MeshBasicMaterial({ map: t, color: "#ffc20e", transparent: true, alphaTest: 0.02, fog: false })); k.userData.w = w / 300; word.add(k); return k; };
  const whole = line("TECHFIESTA"), upper = line("TECH"), lower = line("FIESTA");

  const tex = (w, h, f, rx, ry) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; f(cv.getContext("2d"), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = aniso; return t; };
  const flat = (w, l, t, x, y, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), new THREE.MeshLambertMaterial({ map: t, ...o })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, -l / 2 + 60); m.receiveShadow = true; scene.add(m); return m; };

  // ground, shoulders, tarmac
  flat(900, 1100, tex(512, 512, (c, w, h) => { c.fillStyle = "#b98f5c"; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { c.fillStyle = r() > 0.5 ? `rgba(120,132,70,${r() * 0.35})` : `rgba(140,92,52,${r() * 0.3})`; c.fillRect(r() * w, r() * h, 2 + r() * 5, 1 + r() * 3); } }, 60, 74), 0, -0.06);
  flat(15.5, 1100, tex(256, 512, (c, w, h) => { c.fillStyle = "#c79563"; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${r() > 0.5 ? "236,196,146" : "120,76,44"},${r() * 0.35})`; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); } }, 2, 140), 0, -0.02);
  flat(8.2, 1100, tex(512, 1024, (c, w, h) => {
    c.fillStyle = "#55565a"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 15000; i++) { const v = 60 + r() * 70; c.fillStyle = `rgba(${v},${v},${v + 4},.5)`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
    for (const x of [0.17, 0.35, 0.65, 0.83]) { const g = c.createLinearGradient((x - 0.07) * w, 0, (x + 0.07) * w, 0); g.addColorStop(0, "rgba(30,30,34,0)"); g.addColorStop(0.5, "rgba(30,30,34,.26)"); g.addColorStop(1, "rgba(30,30,34,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    c.fillStyle = "#eceadf"; c.fillRect(w * 0.492, h * 0.1, w * 0.018, h * 0.42);
    c.fillRect(w * 0.035, 0, w * 0.013, h); c.fillRect(w * 0.952, 0, w * 0.013, h);
    for (let i = 0; i < 1400; i++) { c.fillStyle = "rgba(85,86,90,.6)"; const x = [0.035, 0.492, 0.952][i % 3]; c.fillRect((x + r() * 0.018) * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
  }, 1, 122), 0, 0);

  const SX = 5.5, STONE_Z = innerWidth / innerHeight < 0.8 ? -17 : -5.5;
  const dummy = new THREE.Object3D(), tint = new THREE.Color();
  const inst = (geo, mat, list, shadow = true) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((o, i) => { dummy.position.set(...o.p); dummy.scale.set(...o.s); dummy.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); if (o.c) m.setColorAt(i, tint.set(o.c)); }); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
  const lump = (seed, det, amp) => { const g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + amp * (Math.sin(x * 5.1 + seed) * Math.sin(y * 4.7 + seed * 2) + 0.6 * Math.sin(z * 8.3 + x * 6 + seed)); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; };

  // cotton in rows, in pod
  const greens = ["#6f7f3d", "#7d8a45", "#62733a", "#8a8d4d"], crop = [], far = [], bolls = [], rows = innerWidth < 700 ? 6 : 13;
  for (let z = 8; z > -620; z -= 1.25) for (const side of [-1, 1]) for (let j = 0; j < rows; j++) {
    const x = side * (11.2 + j * 1.7), sz = 0.42 + r() * 0.24; if (r() < 0.06) continue;
    const px = x + (r() - 0.5) * 0.3, pz = z + (r() - 0.5) * 0.4;
    (j < 5 ? crop : far).push({ p: [px, sz * 0.75, pz], s: [sz, sz * 1.05, sz], ry: r() * 6, c: greens[(r() * 4) | 0] });
    if (j < 5) for (let b = 0; b < 3; b++) { const a = r() * 6.28; bolls.push({ p: [px + Math.cos(a) * sz * 0.85, sz * (0.8 + r() * 0.85), pz + Math.sin(a) * sz * 0.85], s: [0.07, 0.065, 0.07] }); }
  }
  inst(lump(3, 1, 0.16), new THREE.MeshLambertMaterial({ flatShading: true }), crop, false);
  inst(lump(3, 0, 0.16), new THREE.MeshLambertMaterial({ flatShading: true }), far, false);
  inst(new THREE.OctahedronGeometry(1.1, 0), new THREE.MeshLambertMaterial({ color: "#fffdf4", emissive: "#4a4436" }), bolls, false);

  // dry grass at the edge of the shoulder
  const blade = new THREE.ConeGeometry(0.05, 1, 3), grass = [];
  for (let i = 0; i < 5200; i++) { const side = r() > 0.5 ? 1 : -1, hh = 0.16 + r() * 0.42; grass.push({ p: [side * (7.2 + r() * 2.8), hh / 2 - 0.04, 6 - r() * 520], s: [0.7, hh, 0.7], rz: (r() - 0.5) * 0.7, rx: (r() - 0.5) * 0.5, c: ["#c9ab63", "#b99a55", "#a9a055"][(r() * 3) | 0] }); }
  for (const z of [STONE_Z]) for (let i = 0; i < 60; i++) { const hh = 0.1 + r() * 0.24, a = r() * 6.28; grass.push({ p: [SX + Math.cos(a) * (0.72 + r() * 0.25), hh / 2 - 0.03, z + 0.12 + Math.sin(a) * (0.36 + r() * 0.3)], s: [0.5, hh * (Math.sin(a) > 0 ? 0.45 : 1), 0.5], rz: (r() - 0.5) * 0.8, rx: (r() - 0.5) * 0.6, c: ["#b7a45a", "#8f9a4c", "#c9ab63"][(r() * 3) | 0] }); }
  inst(blade, new THREE.MeshLambertMaterial(), grass, false);

  // neem trees
  const trunks = [], leaves = [];
  const tree = (x, z, s) => { trunks.push({ p: [x, 2.1 * s, z], s: [0.17 * s, 4.2 * s, 0.17 * s], rz: (r() - 0.5) * 0.12, c: "#6b5138" }); for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 1.95 * s; leaves.push({ p: [x + Math.cos(a) * q, (4.6 + (r() - 0.45) * 2.7 * Math.sqrt(Math.max(0.1, 1 - (q / (2.05 * s)) ** 2))) * s, z + Math.sin(a) * q], s: [0.62 * s * (0.7 + r() * 0.6), 0.5 * s * (0.7 + r() * 0.6), 0.62 * s * (0.7 + r() * 0.6)], ry: r() * 6, c: ["#5d7238", "#6b7f3f", "#4f6534", "#788746"][(r() * 4) | 0] }); } };
  for (let z = -34; z > -760; z -= 26 + r() * 26) { if (z < -110) tree(-(46 + r() * 30), z, 1 + r() * 0.5); if (z < -80 && r() > 0.35) tree(48 + r() * 30, z - 9, 1 + r() * 0.5); }
  tree(-46, -52, 1.7);
  for (let i = 0; i < 60; i++) { const x = (r() - 0.5) * 420; if (Math.abs(x) > 18) tree(x, -640 - r() * 60, 1.6 + r()); }
  inst(new THREE.CylinderGeometry(0.75, 1.15, 1, 7), new THREE.MeshLambertMaterial(), trunks);
  inst(lump(1, 1, 0.15), new THREE.MeshLambertMaterial({ flatShading: true }), leaves);

  // power line
  const poles = [], arms = [], wire = [];
  const PX = 10.2, PH = 8.4; let prev = null;
  for (let z = -14; z > -800; z -= 46) { poles.push({ p: [PX, PH / 2, z], s: [0.13, PH, 0.13], c: "#8d8579" }); arms.push({ p: [PX, PH - 0.35, z], s: [1.9, 0.1, 0.1], c: "#6f6a62" });
    if (prev !== null) for (const o of [-0.85, 0, 0.85]) { let a = null; for (let i = 0; i <= 12; i++) { const t = i / 12, v = [PX + o, PH - 0.2 - Math.sin(Math.PI * t) * 1.0, prev + (z - prev) * t]; if (a) wire.push(...a, ...v); a = v; } } prev = z; }
  inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), [...poles, ...arms]);
  const wg = new THREE.BufferGeometry(); wg.setAttribute("position", new THREE.Float32BufferAttribute(wire, 3)); scene.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: "#5c6063", transparent: true, opacity: 0.7 })));

  // the milestone carries the date
  const parts = stoneParts(), cv = document.createElement("canvas"); paintFace(cv, day, month, 91);
  const ft = new THREE.CanvasTexture(cv); ft.colorSpace = THREE.SRGBColorSpace; ft.anisotropy = aniso;
  const stone = new THREE.Group(), body = new THREE.Mesh(parts.body, new THREE.MeshLambertMaterial({ vertexColors: true })); body.castShadow = true;
  stone.add(body, new THREE.Mesh(parts.face, new THREE.MeshLambertMaterial({ map: ft }))); stone.position.set(SX, -0.05, STONE_Z); scene.add(stone);

  // one board per campus, on the left shoulder where Indian traffic reads them
  const boards = new THREE.Group(); scene.add(boards);
  const plate = new THREE.BoxGeometry(4.4, 2.4, 0.08), leg = new THREE.BoxGeometry(0.13, 12, 0.13), steel = new THREE.MeshLambertMaterial({ color: "#9a9c9a" });
  signs.forEach((s, i) => { const g = new THREE.Group(), scv = document.createElement("canvas"); paintSign(scv, s); const t = new THREE.CanvasTexture(scv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    const back = new THREE.Mesh(plate, steel), front = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.4), new THREE.MeshBasicMaterial({ map: t })); back.position.y = front.position.y = 3.1; front.position.z = 0.05; g.add(back, front);
    for (const x of [-1.5, 1.5]) { const l = new THREE.Mesh(leg, steel); l.position.set(x, -1.8, -0.1); g.add(l); } g.userData.i = i; boards.add(g); });

  // the clock, painted on a fresh patch of tar
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshLambertMaterial({ color: "#47484c" })); patch.rotation.x = -Math.PI / 2; scene.add(patch);
  const kcv = document.createElement("canvas"); kcv.width = 1024; kcv.height = 1400;
  const kt = new THREE.CanvasTexture(kcv); kt.colorSpace = THREE.SRGBColorSpace; kt.anisotropy = aniso;
  const clock = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: kt, transparent: true, fog: false })); clock.rotation.x = -Math.PI / 2; scene.add(clock);

  const st = { at: 0, rise: 0.5, lift: 0, intro: 1, px: 0, py: 0 }, A = {}, B = {}, look = new THREE.Vector3();
  for (const k in NIGHT) { A[k] = new THREE.Color(NIGHT[k]); B[k] = new THREE.Color(DAWN[k]); }
  function pose() {
    const tall = portrait(), g = st.lift, up = (st.rise + (1 - st.rise) * g) * st.intro, u = sky.material.uniforms;
    const f = st.at % 1, eased = Math.floor(st.at) + (f < 0.5 ? 4 * f ** 3 : 1 - (2 - 2 * f) ** 3 / 2), gone = THREE.MathUtils.lerp(st.at, eased, 0.55) * STEP; // eases off at each board
    cam.position.set(st.px * 0.25, (tall ? 4.6 : 2.7) - st.py * 0.12, 7 - gone);
    for (const b of boards.children) { const s = tall ? 0.8 : 1; b.scale.setScalar(s); b.position.set(tall ? -5.6 : -6.6, tall ? 4.3 : 0, 7 - (b.userData.i + 2) * STEP - (tall ? 42 : 16)); }
    beam.position.z = cam.position.z + 5; beam.target.position.z = cam.position.z - 23; rim.position.z = cam.position.z - 60; rim.target.position.z = cam.position.z; beam.target.updateMatrixWorld(); rim.target.updateMatrixWorld();
    look.set(cam.position.x * 0.4, cam.position.y + (tall ? 0.1 : 0.12), cam.position.z - 47); cam.lookAt(look);
    sky.position.copy(cam.position); ridges.position.set(cam.position.x * 0.9, 0, cam.position.z);
    u.a.value.lerpColors(A.top, B.top, g); u.b.value.lerpColors(A.mid, B.mid, g); u.c.value.lerpColors(A.low, B.low, g).multiplyScalar(0.35 + 0.65 * st.intro); u.g.value = g;
    scene.fog.color.lerpColors(A.haze, B.haze, g);
    for (const m of ridges.children) if (m.userData.c) m.material.color.lerpColors(m.userData.c, m.userData.d, g);
    hemi.intensity = 0.75 + g * 1.7; rim.intensity = 0.8 + g * 1.6; beam.intensity = 1500 * st.intro * (1 - g * 0.55);
    // letters sized to the view at their distance
    const D = 560, wide = 2 * D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect * (tall ? 0.86 : 0.84);
    whole.visible = !tall; upper.visible = lower.visible = tall; word.position.set(0, 0, -D);
    const tallest = 2 * D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const over = (THREE.MathUtils.smoothstep(st.at, 0.4, 2) * (tall ? 0.1 : 0.12) + THREE.MathUtils.smoothstep(st.at, signs.length, signs.length + 2) * 0.05) * tallest; // it leaves the ground as you drive
    const seat = (m, w, h, y) => { m.scale.set(w / m.userData.w, h, 1); m.position.y = y + over + h / 2; };
        if (tall) { const fit = Math.min(1, 0.1 * tallest / (wide / lower.userData.w * 1.12)), s = fit * wide / lower.userData.w * 1.12, h = 2 * s + 0.2 * s, base = 20 - h * (1 - up) * 0.3; seat(lower, wide * fit, s, base); seat(upper, wide * fit, s, base + 1.2 * s); }
    else { const h = Math.min(0.125 * tallest, wide / whole.userData.w * 1.08); seat(whole, wide, h, 20 - h * (1 - up) * 0.62); }
    // clock footprint
    const w = tall ? 6.2 : 5.9, near = tall ? -8.6 : -1.3, len = tall ? 17 : 15;
    clock.scale.set(w, len, 1); clock.position.set(0, 0.02, near - len / 2); patch.scale.set(7.3, len + 1.6, 1); patch.position.set(0, 0.008, near - len / 2);
  }
  const api = {
    set(v) { Object.assign(st, v); },
    clock(c) { paintClock(kcv, c); kt.needsUpdate = true; },
    resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 2 : 1.5)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 46 : 38; cam.updateProjectionMatrix(); },
    render() { pose(); renderer.render(scene, cam); },
    info: renderer.info,
  };
  renderer.shadowMap.needsUpdate = true;
  api.resize();
  return api;
}
