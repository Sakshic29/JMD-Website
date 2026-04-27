/**
 * main.js — JMD Solutions & Beyond
 * Entry point: reduced-motion, nav, scroll effects, counters.
 */

(function () {
  /* ── Reduced motion: jump to assembled ── */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('load', () => {
      const { meshes } = window.SceneManager;
      const N = SERVICES.length, R = 2.0;
      meshes.forEach((mesh, i) => {
        const a = (i / N) * Math.PI * 2 - Math.PI / 2;
        mesh.position.set(Math.cos(a) * R, Math.sin(a) * R, 0);
        mesh.material.opacity = 0.85;
        mesh.userData.edges.material.opacity = 0.6;
      });
      document.querySelectorAll('.service-label').forEach(el => el.style.opacity = '1');
      document.getElementById('hubOverlay').style.opacity = '1';
      document.querySelector('.hub-inner').classList.add('glowing');
      document.querySelectorAll('.phase-dot').forEach((d, i) => d.classList.toggle('active', i === 2));
      document.getElementById('stageCta').classList.add('visible');
    });
    return;
  }

  /* ── Mobile nav toggle ── */
  const navToggle = document.getElementById('navToggle');
  const navMenu   = document.getElementById('navMenu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      navToggle.classList.toggle('open');
    });
  }

  /* ── Scroll: sticky nav background ── */
  const nav = document.querySelector('.site-nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  /* ── Smooth scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      if (navMenu) navMenu.classList.remove('open');
    });
  });

  /* ── Intersection Observer: reveal sections ── */
  const revealEls = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('revealed'); observer.unobserve(e.target); } });
  }, { threshold: 0.12 });
  revealEls.forEach(el => observer.observe(el));

  /* ── Animated counters ── */
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 2000;
    const start = performance.now();
    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(ease * target) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { animateCounter(e.target); counterObserver.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));

  /* ── Resize debounce ── */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {}, 250);
  });

})();