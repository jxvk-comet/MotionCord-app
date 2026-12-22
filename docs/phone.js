// The phone of the first part of the page: a real 3D model that turns while the page scrolls.
{
const stage = document.getElementById('top'), canvas = document.getElementById('model');
const start = () => {
  const T = THREE, calm = matchMedia('(prefers-reduced-motion:reduce)');
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, .1, 40);
  camera.position.z = 6;
  const css = name => new T.Color(getComputedStyle(document.documentElement).getPropertyValue(name).trim());

  // Light: a dark room with a few bright panels, which slide along the metal and the glass as the phone turns.
  const pmrem = new T.PMREMGenerator(renderer);
  let room;
  const lightRoom = () => {
    const s = new T.Scene(); s.background = new T.Color(0x0b0b0d);
    const panel = (x, y, z, w, h, colour, power) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(colour).multiplyScalar(power), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    panel(-5, 3, 3, 1.6, 7, 0xffffff, 7); panel(5, 1, 2, 1, 6, 0xffffff, 4); panel(0, 6, 0, 7, 2, 0xffffff, 5); panel(0, -5, 2, 8, 2, css('--sun'), 4); panel(3, 1, -6, 6, 5, css('--sun2'), 3); panel(-4, -1, -5, 1.4, 6, 0xffffff, 4);
    room?.dispose(); room = pmrem.fromScene(s, .03); scene.environment = room.texture;
  };
  const key = new T.DirectionalLight(0xffffff, 1.6); key.position.set(-2, 3, 4); scene.add(key);

  // Shapes
  const rounded = (w, h, r) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const swallow = document.querySelector('#m path').getAttribute('d').split('M').filter(Boolean).map(part => { const s = new T.Shape(); part.replace(/Z/gi, '').split('L').forEach((p, i) => { const [x, y] = p.split(',').map(Number); s[i ? 'lineTo' : 'moveTo']((x - 50) / 72, (50 - y) / 72); }); return s; });
  const add = (to, geometry, material, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geometry, material); m.position.set(x, y, z); to.add(m); return m; };

  // The phone: 0.74 wide, 1.6 tall
  const W = .74, H = 1.6, D = .07, R = .125, B = .016;
  const phone = new T.Group(); scene.add(phone);
  const metal = new T.MeshStandardMaterial({ color: 0x8d8d95, metalness: 1, roughness: .24 }), black = new T.MeshStandardMaterial({ color: 0x050506, metalness: .2, roughness: .35 });
  const body = new T.ExtrudeGeometry(rounded(W - B * 2, H - B * 2, R - B), { depth: D - B * 2, bevelThickness: B, bevelSize: B, bevelSegments: 5, curveSegments: 20 }); body.translate(0, 0, -D / 2 + B);
  add(phone, body, metal);
  add(phone, new T.ShapeGeometry(rounded(W - .02, H - .02, R - .01), 24), black, 0, 0, D / 2 + .0006);
  const back = new T.MeshPhysicalMaterial({ metalness: .35, roughness: .38, clearcoat: 1, clearcoatRoughness: .08 });
  const flip = m => { m.rotation.y = Math.PI; return m; };
  flip(add(phone, new T.ShapeGeometry(rounded(W - .03, H - .03, R - .015), 24), back, 0, 0, -D / 2 - .0006));
  const logo = new T.MeshStandardMaterial({ color: 0xffffff, metalness: .9, roughness: .2 });
  const emblem = flip(add(phone, new T.ExtrudeGeometry(swallow, { depth: .012, bevelThickness: .004, bevelSize: .003, bevelSegments: 2 }), logo, 0, -.08, -D / 2)); emblem.scale.set(.34, .34, 1);
  // Camera, flash and side keys
  const island = flip(add(phone, new T.ExtrudeGeometry(rounded(.19, .4, .095), { depth: .018, bevelThickness: .008, bevelSize: .008, bevelSegments: 4, curveSegments: 20 }), metal, W / 2 - .15, H / 2 - .26, -D / 2));
  const glass = new T.MeshPhysicalMaterial({ color: 0x07070c, metalness: 0, roughness: .05, clearcoat: 1 });
  for (const y of [.1, -.1]) { const lens = add(island, new T.CylinderGeometry(.075, .075, .02, 40), black, 0, y, .032); lens.rotation.x = Math.PI / 2; const eye = add(island, new T.SphereGeometry(.05, 28, 14), glass, 0, y, .034); eye.scale.z = .35; }
  const flash = add(phone, new T.CylinderGeometry(.02, .02, .006, 24), new T.MeshStandardMaterial({ color: 0xfff3dc, roughness: .5 }), W / 2 - .31, H / 2 - .13, -D / 2 - .002); flash.rotation.x = Math.PI / 2;
  for (const [y, h] of [[.3, .13], [.05, .25]]) add(phone, new T.ExtrudeGeometry(rounded(.016, h, .008), { depth: .026, bevelEnabled: false }), metal, W / 2 + .003, y, -.013);

  // Screens, one over the other; only their opacity changes.
  const SW = W - .05, SH = H - .05, face = new T.ShapeGeometry(rounded(SW, SH, R - .025), 24), at = face.attributes.position, uv = face.attributes.uv;
  for (let i = 0; i < at.count; i++) uv.setXY(i, at.getX(i) / SW + .5, at.getY(i) / SH + .5);
  const loader = new T.TextureLoader();
  const screens = [...document.querySelectorAll('#screens img')].map((img, i) => {
    const map = loader.load(img.src, () => dirty = true); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    return add(phone, face, new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false }), 0, 0, D / 2 + .0012 + i * .0002);
  });
  screens.forEach((s, i) => s.renderOrder = i + 1);
  // The glass on top: invisible but for its reflections
  const shine = add(phone, face, new T.MeshPhysicalMaterial({ color: 0, transparent: true, opacity: .1, roughness: .04, metalness: 0, clearcoat: 1, depthWrite: false, blending: 2 }), 0, 0, D / 2 + .003); shine.renderOrder = 9;

  // Swallows flying around it
  const bird = new T.ExtrudeGeometry(swallow, { depth: .03, bevelThickness: .012, bevelSize: .006, bevelSegments: 2 }); bird.translate(0, 0, -.015);
  const light = new T.MeshStandardMaterial({ color: 0xf6f4f4, roughness: .45 }), dark = new T.MeshStandardMaterial({ roughness: .6 });
  // turn, radius, height, size, tilt
  const flock = [[-.75, 1.05, .22, .36, light], [.75, 1.2, .1, .27, dark], [2.3, 1.45, .55, .2, dark], [3.9, 1.5, -.35, .17, light], [5.2, 1.3, -.6, .15, dark]].map(f => { const m = add(scene, bird, f[4]); m.scale.setScalar(f[3]); return { m, f }; });

  const paint = () => { back.color.copy(css('--sun2')).multiplyScalar(.5); dark.color.copy(css('--bird')).multiplyScalar(1.6); lightRoom(); dirty = true; };

  // One pose for each part. Wide: text beside the phone. Tall: text below it.
  // The last two: screen, and when to change it (hidden behind the back, or a quick fade).
  const P = Math.PI * 2;
  //            x     y     z    rx    ry                 rz
  const wide = [[0, -.86, .9, -.16, -.34, .03, 0], [.78, 0, 1.2, .05, -P - .5, .05, 0], [-.78, 0, 1.2, .1, -P * 1.5 - .5, -.08, 0], [.78, 0, 1.2, .1, -P * 2 + .5, -.05, 1, .25], [-.72, 0, 1.25, -.9, -P * 2 - .2, .5, 1]];
  const tall = [[0, -.95, 0, -.14, -.3, .03, 0], [0, .56, -1, .06, -P - .45, .04, 0], [0, .46, -.4, .1, -P * 1.5 - .45, -.08, 0], [0, .56, -1, .1, -P * 2 + .45, -.05, 1, .25], [0, .46, -.1, -.85, -P * 2 - .2, .45, 1]];
  const parts = [...stage.querySelectorAll('.part')], last = parts.length - 1;
  const sky = stage.querySelector('#sky'), front = stage.querySelector('.front'), night = stage.querySelector('.night');
  const ease = t => t * t * t * (t * (t * 6 - 15) + 10), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let now = 0, dirty = true, px = 0, py = 0, tx = 0, ty = 0, poses = wide, seen = true, before = 0;

  // On phones the text decides how much room is left: the 3D phone takes the space between the bar and the text.
  const fit = h => parts.forEach((part, n) => {
    const unit = 12 * Math.tan(Math.PI / 12);
    if (!n) { const cta = part.querySelector('.cta'); tall[0][1] = Math.min(-.95, (.5 - (cta.offsetTop + cta.offsetHeight + 16) / h) * unit - .84); return; }
    const top = 78, room = () => part.querySelector('h2').offsetTop - top - 14;
    part.classList.remove('tight'); if (room() < h * .4) part.classList.add('tight');
    const space = Math.max(120, Math.min(room(), h * .56)), tallness = n === last ? 1.45 : 1.72;
    part.style.setProperty('--cut', `${part.querySelector('h2').offsetTop - 34}px`);
    const far = tallness * h / unit * 6 / space;
    tall[n][2] = 6 - far; tall[n][1] = (.5 - (top + room() / 2) / h) * unit * far / 6;
  });
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
    camera.aspect = w / h; poses = w < 820 ? tall : wide;
    // Narrow windows step back until the phone and its text fit beside each other.
    camera.position.z = poses === tall ? 6 : Math.max(6, 6 * 1.35 / camera.aspect); camera.updateProjectionMatrix(); if (poses === tall) fit(h); dirty = true;
  };
  const place = time => {
    const i = Math.min(last - 1, Math.floor(now)), t = ease(clamp((now - i - .22) / .56, 0, 1)), a = poses[i], b = poses[i + 1], v = k => a[k] + (b[k] - a[k]) * t;
    const s = calm.matches ? 0 : time / 1000, lift = Math.sin(t * Math.PI);
    phone.position.set(v(0), v(1) + Math.sin(s * .9) * .018, v(2) - lift * .7);
    phone.rotation.set(v(3) + py * .12 + Math.sin(s * .7) * .025, v(4) + px * .22 + Math.sin(s * .5) * .05, v(5));
    const mix = b[7] ? +(t > b[7]) : clamp((t - .4) / .2, 0, 1);
    screens.forEach((m, n) => { const o = a[6] === b[6] ? +(n === a[6]) : n === b[6] ? mix : n === a[6] ? 1 - mix * (n > b[6]) : 0; m.material.opacity = o; m.visible = o > .002 && (n !== a[6] || n === b[6] || mix < 1); });
    flock.forEach(({ m, f }, n) => {
      const turn = f[0] + now * 1.5 + s * .07 * (n % 2 ? 1 : -1), flat = poses === tall ? .62 : 1.05 - .35 * Math.min(1, now);
      m.position.set(phone.position.x * .9 + Math.sin(turn) * f[1] * flat, Math.max(0, phone.position.y) + (poses === tall && now > .5 ? f[2] * .55 + .12 : f[2]) + Math.sin(s * 1.1 + n * 2) * .04 + (i ? .1 : t * .1) + (poses === tall ? .15 : 0), Math.cos(turn) * f[1] * .5 - 1 + Math.min(0, phone.position.z));
      m.rotation.set(.25 + Math.sin(s * 2 + n) * .12, Math.cos(turn) * .7, Math.sin(s * 1.3 + n) * .1);
    });
    parts.forEach((p, n) => { const o = clamp(1 - (Math.abs(now - n) - .2) * 4.5, 0, 1); p.style.opacity = o; p.style.visibility = o ? 'visible' : 'hidden'; p.style.transform = `translateY(${(n - now) * 50}px)`; });
    const away = clamp(now, 0, 1);
    front.style.transform = `translateY(${away * 105}%)`; sky.style.transform = `scale(${1 + now * .06}) translateY(${away * 4}%)`; night.style.opacity = away * .72;
  };
  const frame = time => {
    if (!seen) return; requestAnimationFrame(frame);
    const box = stage.getBoundingClientRect(), goal = clamp(-box.top / (box.height - innerHeight), 0, 1) * last, step = 1 - Math.exp(-Math.min(60, time - before) / 110);
    before = time;
    if (calm.matches && !dirty && Math.abs(goal - now) < .0005) return;
    now += (goal - now) * (calm.matches ? 1 : step); px += (tx - px) * .06; py += (ty - py) * .06;
    place(time); renderer.render(scene, camera); dirty = false;
    if (!stage.classList.contains('ready')) stage.classList.add('ready');
  };
  stage.classList.add('live'); paint(); size();
  const watch = new ResizeObserver(size); watch.observe(canvas); parts.forEach(p => watch.observe(p.querySelector('h1,h2')));
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  // Nothing is drawn while the phone is out of sight.
  seen = false; new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { before = performance.now(); requestAnimationFrame(frame); } }).observe(stage);
  canvas.addEventListener('webglcontextlost', () => { seen = false; stage.classList.remove('live', 'ready'); });
};
try { if (window.THREE) start(); } catch (e) { stage.classList.remove('live', 'ready'); console.warn('3D is not available here', e); }
}
