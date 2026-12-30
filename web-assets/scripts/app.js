// App shell — navigation SPA + background Three.js + animations GSAP

const views = {
  home: () => `
    <div class="kpi-grid">
      <div class="kpi-card glass"><div class="label">Calories restantes</div><div class="value">620 kcal</div><div class="delta up">1 380 / 2 000 consommées</div></div>
      <div class="kpi-card glass"><div class="label">Portefeuille crypto</div><div class="value">$42 850</div><div class="delta up">+2.4% 24h</div></div>
      <div class="kpi-card glass"><div class="label">Solde du mois</div><div class="value">$3 120</div><div class="delta down">-$180 vs Nov</div></div>
      <div class="kpi-card glass"><div class="label">Prochain cours</div><div class="value">Maths</div><div class="delta">Salle B12 · 14h00</div></div>
      <div class="kpi-card glass"><div class="label">Tâches du jour</div><div class="value">4/9</div><div class="delta up">5 restantes</div></div>
    </div>
  `,
  tasks: () => `
    <div class="kpi-card glass"><div class="label">Tâches</div><div class="value">9</div><div class="delta">4 complétées · 5 en cours</div></div>
  `,
  calories: () => `
    <div class="kpi-card glass"><div class="label">Calories</div><div class="value">1 380</div><div class="delta up">620 restantes</div></div>
  `,
  crypto: () => `
    <div class="kpi-card glass"><div class="label">Crypto</div><div class="value">$42 850</div><div class="delta up">+2.4% 24h</div></div>
  `,
  pronote: () => `
    <div class="kpi-card glass"><div class="label">Pronote</div><div class="value">Maths</div><div class="delta">Salle B12 · 14h00</div></div>
  `,
  finance: () => `
    <div class="kpi-card glass"><div class="label">Finance</div><div class="value">$3 120</div><div class="delta down">-$180 vs Nov</div></div>
  `,
};

function render(view) {
  const root = document.getElementById('view-root');
  const html = views[view] ? views[view]() : views.home();
  root.innerHTML = html;
  gsap.fromTo(root.children, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' });
}

// Router par hash
window.addEventListener('hashchange', () => {
  const view = location.hash.replace('#/', '') || 'home';
  render(view);
  document.querySelectorAll('.nav-item').forEach(a =>
    a.classList.toggle('active', a.dataset.view === view));
});

// Premier rendu
render(location.hash.replace('#/', '') || 'home');

// Fond Three.js — blob organique réactif (léger)
const canvas = document.getElementById('bg-canvas');
if (window.THREE) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
  camera.position.z = 5;

  const geo = new THREE.IcosahedronGeometry(2, 64);
  const mat = new THREE.MeshBasicMaterial({ color: 0x7c3aed, wireframe: true, transparent: true, opacity: 0.12 });
  const blob = new THREE.Mesh(geo, mat);
  scene.add(blob);

  const mouse = { x: 0, y: 0 };
  addEventListener('mousemove', e => {
    mouse.x = (e.clientX / innerWidth - 0.5) * 2;
    mouse.y = (e.clientY / innerHeight - 0.5) * 2;
  });

  function tick(t) {
    blob.rotation.y = t * 0.0001 + mouse.x * 0.3;
    blob.rotation.x = mouse.y * 0.3;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  addEventListener('resize', () => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  });
}

// Salutation contextuelle
const h = new Date().getHours();
document.getElementById('greeting').textContent =
  h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
