/**
 * scene.js — JMD Solutions & Beyond
 * Three.js renderer, scene, camera, lights, and card meshes.
 */

(function () {
  const canvas  = document.getElementById('threeCanvas');
  const section = document.getElementById('animSection');
  const W = section.clientWidth;
  const H = section.clientHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 1000);
  camera.position.set(0, 0, 5.5);

  /* Lights */
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));

  const pointMain = new THREE.PointLight(0x6366f1, 2.5, 20);
  pointMain.position.set(0, 0, 4);
  scene.add(pointMain);

  const pointLeft = new THREE.PointLight(0x10b981, 1.2, 15);
  pointLeft.position.set(-6, 3, 2);
  scene.add(pointLeft);

  const pointRight = new THREE.PointLight(0xec4899, 1.2, 15);
  pointRight.position.set(6, -3, 2);
  scene.add(pointRight);

  /* Card meshes */
  const CARD_W = 0.72, CARD_H = 0.72, CARD_D = 0.08;

  const meshes = SERVICES.map((svc) => {
    const geo = new THREE.BoxGeometry(CARD_W, CARD_H, CARD_D, 1, 1, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: svc.color, metalness: 0.3, roughness: 0.5,
      transparent: true, opacity: 0.0,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.svcId = svc.id;
    mesh.userData.color = svc.color;

    const edgesGeo = new THREE.EdgesGeometry(geo);
    const edgesMat = new THREE.LineBasicMaterial({ color: svc.color, transparent: true, opacity: 0.0 });
    const edges = new THREE.LineSegments(edgesGeo, edgesMat);
    mesh.add(edges);
    mesh.userData.edges = edges;
    scene.add(mesh);
    return mesh;
  });

  /* Particle field */
  const PARTICLE_COUNT = 420;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    pPos[i * 3]     = (Math.random() - 0.5) * 28;
    pPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0x6366f1, size: 0.022, transparent: true, opacity: 0.35, sizeAttenuation: true });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* Orbit torus */
  const torusGeo = new THREE.TorusGeometry(2.2, 0.005, 8, 120);
  const torusMat = new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.0 });
  const orbitTorus = new THREE.Mesh(torusGeo, torusMat);
  orbitTorus.rotation.x = Math.PI / 2.4;
  scene.add(orbitTorus);

  window.addEventListener('resize', () => {
    const w = section.clientWidth, h = section.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  (function renderLoop() {
    requestAnimationFrame(renderLoop);
    particles.rotation.y += 0.00015;
    particles.rotation.x += 0.00008;
    renderer.render(scene, camera);
  })();

  window.SceneManager = { renderer, scene, camera, meshes, particles, orbitTorus, torusMat, CARD_W, CARD_H };
})();