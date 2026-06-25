// threeDViewer.js - Basic Three.js scene for Sartaroshxona planner
// This script creates a simple 3D representation of the floor plan and
// highlights the shower (small size) when `state.hasShower` is true.
// It is loaded via a script tag in `sartaroshona_planner.html`.

// Ensure Three.js is available via CDN (included in HTML head).

(function () {
  // Cache DOM elements
  const btn3D = document.getElementById('btn-3d-view');
  const modal = document.getElementById('three-viewer');
  const closeBtn = document.getElementById('three-close');
  const canvas = document.getElementById('three-canvas');

  let renderer, scene, camera, controls;
  let initialized = false;

  function initThree() {
    // Renderer
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    // Camera
    const aspect = canvas.clientWidth / canvas.clientHeight;
    camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    camera.position.set(0, 30, 40);
    camera.lookAt(0, 0, 0);

    // Light
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 10);
    scene.add(dirLight);

    // Helpers (optional)
    const gridHelper = new THREE.GridHelper(30, 30);
    scene.add(gridHelper);

    // Build floor plan boxes (simple cuboids)
    // Constants matching planner.js dimensions (meters)
    const TOTAL_LENGTH = 15; // x-axis
    const TOTAL_WIDTH = 6;   // z-axis
    const HEIGHT = 3;        // y-axis (room height)

    // Materials for visual distinction
    const matBarber = new THREE.MeshStandardMaterial({ color: 0x1565c0, opacity: 0.8, transparent: true });
    const matBath = new THREE.MeshStandardMaterial({ color: 0x4e342e, opacity: 0.8, transparent: true });
    const matBakery = new THREE.MeshStandardMaterial({ color: 0x2e7d32, opacity: 0.8, transparent: true });
    const matShower = new THREE.MeshStandardMaterial({ color: 0x00bcd4, opacity: 0.9, transparent: true });

    // Helper to create a box centered at (x, y, z)
    function createBox(width, depth, height, material, name) {
      const geometry = new THREE.BoxGeometry(width, height, depth);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      // Position will be set later
      return mesh;
    }

    // Barber (left side, 5m x width)
    const barberBox = createBox(5, TOTAL_WIDTH, HEIGHT, matBarber, 'Barber');
    barberBox.position.set(- (TOTAL_LENGTH / 2) + 2.5, HEIGHT / 2, 0);
    scene.add(barberBox);

    // Bath (middle, 5m x width)
    const bathBox = createBox(5, TOTAL_WIDTH, HEIGHT, matBath, 'Bath');
    bathBox.position.set(0, HEIGHT / 2, 0);
    scene.add(bathBox);

    // Bakery / Novvoyxona (right side, 5m x width)
    const bakeryBox = createBox(5, TOTAL_WIDTH, HEIGHT, matBakery, 'Bakery');
    bakeryBox.position.set((TOTAL_LENGTH / 2) - 2.5, HEIGHT / 2, 0);
    scene.add(bakeryBox);

    // Small shower – we model it as a smaller cube inside the bath area.
    // Desired small shower size: 1m x 1.5m footprint (example).
    if (window.state && window.state.hasShower) {
      const showerWidth = 1;   // meters
      const showerDepth = 1.5; // meters
      const showerHeight = 2.2; // meters (slightly lower than ceiling)
      const showerBox = createBox(showerWidth, showerDepth, showerHeight, matShower, 'Shower');
      // Position it near the back wall of the bath room.
      showerBox.position.set(0, showerHeight / 2, - (TOTAL_WIDTH / 2) + (showerDepth / 2) + 0.5);
      scene.add(showerBox);
    }

    // Controls (OrbitControls – assumed loaded via CDN in HTML)
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    initialized = true;
  }

  function animate() {
    if (!initialized) return;
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }

  function openModal() {
    modal.style.display = 'flex';
    if (!initialized) {
      initThree();
      animate();
    }
  }

  function closeModal() {
    modal.style.display = 'none';
  }

  // Event listeners
  if (btn3D) btn3D.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  // Close when clicking outside the canvas area
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
})();
