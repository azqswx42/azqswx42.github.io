// Respecte le réglage « réduire les animations » de l'appareil.
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── CURSOR ──
const cursor = document.querySelector('.cursor');
const dot = document.querySelector('.cursor-dot');
const ring = document.querySelector('.cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
function animCursor() {
  rx += (mx - rx) * 0.15;
  ry += (my - ry) * 0.15;
  dot.style.left = mx + 'px'; dot.style.top = my + 'px';
  ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
  requestAnimationFrame(animCursor);
}
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !calme) {
  document.body.classList.add('curseur');
  animCursor();
}
document.querySelectorAll('a,button,.stag,.project-card,.stat-card').forEach(el => {
  el.addEventListener('mouseenter', () => { ring.style.transform = 'translate(-50%,-50%) scale(1.8)'; ring.style.borderColor = '#c084fc'; });
  el.addEventListener('mouseleave', () => { ring.style.transform = 'translate(-50%,-50%) scale(1)'; ring.style.borderColor = '#a78bfa'; });
});

// ── SCROLL REVEAL ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e, i) => {
    if (e.isIntersecting) {
      setTimeout(() => e.target.classList.add('visible'), 80);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// ── THREE.JS SKILLS SPHERE ──
(function() {
  if (!window.THREE) { document.getElementById('skills-canvas-wrap').hidden = true; return; }  // bibliothèque non chargée
  const canvas = document.getElementById('skills-canvas');
  const wrap = document.getElementById('skills-canvas-wrap');
  const W = wrap.clientWidth, H = wrap.clientHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 100);
  camera.position.z = 5;

  // Ambient + point lights
  scene.add(new THREE.AmbientLight(0x7c3aed, 0.6));
  const ptLight = new THREE.PointLight(0xc084fc, 2, 10);
  ptLight.position.set(3, 3, 3);
  scene.add(ptLight);
  const ptLight2 = new THREE.PointLight(0x6d28d9, 1.5, 8);
  ptLight2.position.set(-3, -2, 2);
  scene.add(ptLight2);

  // Main wireframe sphere
  const sphereGeo = new THREE.SphereGeometry(1.8, 24, 24);
  const sphereMat = new THREE.MeshBasicMaterial({
    color: 0x7c3aed, wireframe: true, transparent: true, opacity: 0.18
  });
  const sphere = new THREE.Mesh(sphereGeo, sphereMat);
  scene.add(sphere);

  // Inner glowing sphere
  const innerGeo = new THREE.SphereGeometry(1.6, 16, 16);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0x4c1d95, wireframe: true, transparent: true, opacity: 0.08
  });
  const inner = new THREE.Mesh(innerGeo, innerMat);
  scene.add(inner);

  // Skill nodes on sphere surface
  const skills = [
    'HTML','CSS','JS','PHP','SQL','Java','React','Next.js',
    'Node.js','Laravel','Spring','Tailwind','MySQL','Postgres',
    'Git','Docker','Figma','Postman','Linux','REST','MVC'
  ];
  const colors = [0xa78bfa, 0xc084fc, 0xe879f9, 0x7c3aed, 0x9333ea];
  const nodes = [];

  skills.forEach((skill, i) => {
    const phi = Math.acos(-1 + (2 * i) / skills.length);
    const theta = Math.sqrt(skills.length * Math.PI) * phi;
    const r = 1.85;
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);

    const geo = new THREE.SphereGeometry(0.07, 8, 8);
    const mat = new THREE.MeshBasicMaterial({ color: colors[i % colors.length] });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    nodes.push({ mesh, ox: x, oy: y, oz: z });

    // Connecting line to center
    const pts = [new THREE.Vector3(0,0,0), new THREE.Vector3(x,y,z)];
    const lineMat = new THREE.LineBasicMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.15 });
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
    scene.add(line);
  });

  // Particles
  const pCount = 200;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const r = 2.5 + Math.random() * 1.5;
    const phi = Math.random() * Math.PI * 2;
    const theta = Math.random() * Math.PI;
    pPos[i*3] = r * Math.sin(theta) * Math.cos(phi);
    pPos[i*3+1] = r * Math.sin(theta) * Math.sin(phi);
    pPos[i*3+2] = r * Math.cos(theta);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0x7c3aed, size: 0.03, transparent: true, opacity: 0.6 });
  scene.add(new THREE.Points(pGeo, pMat));

  // Mouse drag
  let isDragging = false, prevX = 0, prevY = 0, rotX = 0, rotY = 0;
  wrap.addEventListener('mousedown', e => { isDragging = true; prevX = e.clientX; prevY = e.clientY; });
  window.addEventListener('mouseup', () => { isDragging = false; });
  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    rotY += (e.clientX - prevX) * 0.008;
    rotX += (e.clientY - prevY) * 0.008;
    prevX = e.clientX; prevY = e.clientY;
  });

  let t = 0;
  function animate() {
    if (!calme) requestAnimationFrame(animate);
    t += 0.005;
    if (!isDragging) { rotY += 0.003; }
    sphere.rotation.y = rotY;
    sphere.rotation.x = rotX;
    inner.rotation.y = -rotY * 0.7;
    inner.rotation.x = -rotX * 0.7;

    // Pulse nodes
    nodes.forEach(({ mesh }, i) => {
      const s = 1 + 0.25 * Math.sin(t * 2 + i * 0.5);
      mesh.scale.setScalar(s);
      mesh.rotation.y = rotY;
      mesh.rotation.x = rotX;
    });

    // Rotate group
    scene.rotation.y = rotY;
    scene.rotation.x = rotX;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const W2 = wrap.clientWidth, H2 = wrap.clientHeight;
    camera.aspect = W2 / H2; camera.updateProjectionMatrix();
    renderer.setSize(W2, H2);
  });
})();

// ── PAGE TRANSITION ON SECTION CHANGE ──
const pt = document.getElementById('page-transition');
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (href === '#' || calme || link.classList.contains('skip')) return;
    e.preventDefault();
    pt.style.transition = 'transform 0.35s cubic-bezier(0.76,0,0.24,1)';
    pt.style.transformOrigin = 'bottom';
    pt.style.transform = 'scaleY(1)';
    setTimeout(() => {
      const cible = document.querySelector(href);
      cible.scrollIntoView();
      cible.setAttribute('tabindex', '-1');
      cible.focus({ preventScroll: true });
      history.pushState(null, '', href);
      pt.style.transformOrigin = 'top';
      pt.style.transform = 'scaleY(0)';
    }, 380);
  });
});