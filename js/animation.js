/**
 * animation.js — JMD Solutions & Beyond
 * Drives all animation phases using GSAP (time-based, auto-play).
 */

(function () {
  const { meshes, camera, torusMat } = window.SceneManager;
  const section     = document.getElementById('animSection');
  const labelsLayer = document.getElementById('labelsLayer');
  const hubOverlay  = document.getElementById('hubOverlay');
  const hubInner    = hubOverlay.querySelector('.hub-inner');
  const phaseDots   = document.querySelectorAll('.phase-dot');
  const N = SERVICES.length;

  /* Build label cards */
  const labelEls = SERVICES.map((svc) => {
    const div = document.createElement('div');
    div.className = 'service-label';
    div.id = `label-${svc.id}`;
    div.style.background  = svc.cssColor;
    div.style.borderColor = svc.cssBorder;
    div.innerHTML = `<span class="svc-icon">${svc.icon}</span><span class="svc-name" style="color:${svc.textColor}">${svc.name}</span>`;
    labelsLayer.appendChild(div);
    return div;
  });

  function worldToScreen(vec3) {
    const w = section.clientWidth, h = section.clientHeight;
    const v = vec3.clone().project(camera);
    return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
  }

  function syncLabels() {
    meshes.forEach((mesh, i) => {
      const pos = worldToScreen(mesh.position);
      labelEls[i].style.left = pos.x + 'px';
      labelEls[i].style.top  = pos.y + 'px';
    });
  }
  gsap.ticker.add(syncLabels);

  function scatterPos(i) {
    const angle = (i / N) * Math.PI * 2 + (Math.random() - 0.5) * 1.4;
    const r = 2.8 + Math.random() * 1.6;
    return { x: Math.cos(angle) * r + (Math.random() - 0.5) * 1.0, y: Math.sin(angle) * r + (Math.random() - 0.5) * 1.0, z: (Math.random() - 0.5) * 3 };
  }

  const ORBIT_R = 2.2, TILT = Math.PI / 2.4;
  function orbitPos(angleDeg) {
    const a = (angleDeg * Math.PI) / 180;
    return { x: Math.cos(a) * ORBIT_R, y: Math.sin(a) * ORBIT_R * Math.cos(TILT), z: Math.sin(a) * ORBIT_R * Math.sin(TILT) };
  }

  const ASSEMBLE_R = 2.0;
  function assembledPos(i) {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(a) * ASSEMBLE_R, y: Math.sin(a) * ASSEMBLE_R, z: 0 };
  }

  const scatterPositions = SERVICES.map((_, i) => scatterPos(i));
  const orbitStartAngles = SERVICES.map((_, i) => (i / N) * 360);

  function setPhase(n) {
    phaseDots.forEach((d, i) => d.classList.toggle('active', i === n));
  }

  let idleTween = null;
  const idleProxy = { angle: 0 };

  function startIdleLoop() {
    idleTween = gsap.to(idleProxy, {
      angle: 360, duration: 22, ease: 'none', repeat: -1,
      onUpdate() {
        meshes.forEach((mesh, i) => {
          const a = ((i / N) * 360 + idleProxy.angle - 90) * Math.PI / 180;
          mesh.position.set(Math.cos(a) * ASSEMBLE_R, Math.sin(a) * ASSEMBLE_R, 0);
        });
      },
    });
  }

  function stopIdleLoop() {
    if (idleTween) { idleTween.kill(); idleTween = null; }
    idleProxy.angle = 0;
  }

  function buildTimeline() {
    stopIdleLoop();

    meshes.forEach((mesh, i) => {
      const p = scatterPositions[i];
      mesh.position.set(p.x, p.y, p.z);
      mesh.material.opacity = 0;
      mesh.userData.edges.material.opacity = 0;
      mesh.rotation.set((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 0.6);
    });
    labelEls.forEach(el => gsap.set(el, { opacity: 0 }));
    gsap.set(hubOverlay, { opacity: 0 });
    torusMat.opacity = 0;
    hubInner.classList.remove('glowing');
    setPhase(0);

    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    meshes.forEach((mesh, i) => {
      const t = i * 0.12;
      tl.to(mesh.material,                { opacity: 0.85, duration: 0.6 }, t)
        .to(mesh.userData.edges.material, { opacity: 0.6,  duration: 0.6 }, t)
        .to(mesh.rotation, { x: 0, y: 0, z: 0, duration: 0.8, ease: 'power2.out' }, t);
    });
    labelEls.forEach((el, i) => tl.to(el, { opacity: 1, duration: 0.4 }, i * 0.12 + 0.2));

    tl.addLabel('orbitStart', 2.2);
    tl.call(() => setPhase(1), [], 'orbitStart');
    tl.to(torusMat, { opacity: 0.5, duration: 0.5 }, 'orbitStart');

    meshes.forEach((mesh, i) => {
      const op = orbitPos(orbitStartAngles[i]);
      tl.to(mesh.position, { x: op.x, y: op.y, z: op.z, duration: 1.2, ease: 'power3.inOut' }, 'orbitStart+=0.1');
    });

    const orbitProxy = { deg: 0 };
    tl.to(orbitProxy, {
      deg: 180, duration: 2.2, ease: 'power1.inOut',
      onUpdate() {
        meshes.forEach((mesh, i) => {
          const op = orbitPos(orbitStartAngles[i] + orbitProxy.deg);
          mesh.position.set(op.x, op.y, op.z);
        });
      },
    }, 'orbitStart+=1.1');

    tl.addLabel('assembleStart', 'orbitStart+=3.5');
    tl.call(() => setPhase(2), [], 'assembleStart');
    tl.to(torusMat, { opacity: 0, duration: 0.4 }, 'assembleStart');
    tl.to(hubOverlay, { opacity: 1, duration: 0.5 }, 'assembleStart+=0.1');

    meshes.forEach((mesh, i) => {
      const ap = assembledPos(i);
      tl.to(mesh.position, { x: ap.x, y: ap.y, z: ap.z, duration: 0.9, ease: 'back.out(1.7)' }, `assembleStart+=${0.1 + i * 0.06}`);
      tl.to(mesh.rotation, { x: 0, y: 0, z: 0, duration: 0.7, ease: 'power2.out' }, `assembleStart+=${0.1 + i * 0.06}`);
    });

    tl.call(() => {
      hubInner.classList.add('glowing');
      const rb = document.getElementById('replayBtn');
      if (rb) gsap.to(rb, { opacity: 1, duration: 0.5 });
      const stageCta = document.getElementById('stageCta');
      if (stageCta) stageCta.classList.add('visible');
      startIdleLoop();
    }, [], 'assembleStart+=1.2');

    return tl;
  }

  window.replayAnimation = function () {
    const rb = document.getElementById('replayBtn');
    const stageCta = document.getElementById('stageCta');
    if (rb) gsap.to(rb, { opacity: 0, duration: 0.3 });
    if (stageCta) stageCta.classList.remove('visible');
    setTimeout(() => buildTimeline(), 350);
  };

  window.addEventListener('load', () => setTimeout(() => buildTimeline(), 300));
  window.AnimController = { buildTimeline };
})();