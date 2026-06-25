// threeDViewer.js - Basic Three.js scene for Sartaroshxona planner
// Dynamically renders the 3D scene based on the application state when opened.

(function () {
  const btn3D = document.getElementById('btn-3d-view');
  const modal = document.getElementById('three-viewer');
  const closeBtn = document.getElementById('three-close');
  const canvas = document.getElementById('three-canvas');

  let renderer, scene, camera, controls;
  let initialized = false;
  let meshGroup = null;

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
    camera.position.set(0, 15, 20); // Zoomed in slightly more for better overview
    camera.lookAt(0, 0, 0);

    // Light
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(10, 20, 10);
    scene.add(dirLight);

    // Grid helper matching dimensions
    const gridHelper = new THREE.GridHelper(30, 30, 0x8b5cf6, 0x444444);
    scene.add(gridHelper);

    // Controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    
    // Initial build
    rebuildScene();
    initialized = true;
  }

  function rebuildScene() {
    if (meshGroup) {
      scene.remove(meshGroup);
    }
    meshGroup = new THREE.Group();

    const TOTAL_LENGTH = 15; // x-axis
    const TOTAL_WIDTH = 6;   // z-axis
    const HEIGHT = 3;        // y-axis (room height)

    // Materials with opacity so partitions are visible
    const matBarber = new THREE.MeshStandardMaterial({ color: 0x1565c0, opacity: 0.6, transparent: true });
    const matBath = new THREE.MeshStandardMaterial({ color: 0x4e342e, opacity: 0.6, transparent: true });
    const matBakery = new THREE.MeshStandardMaterial({ color: 0x2e7d32, opacity: 0.6, transparent: true });
    const matShower = new THREE.MeshStandardMaterial({ color: 0x00bcd4, opacity: 0.8, transparent: true });

    function createBox(width, depth, height, material, name) {
      const geometry = new THREE.BoxGeometry(width, height, depth);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      return mesh;
    }

    // Barber (left side, 5m x width)
    const barberBox = createBox(5, TOTAL_WIDTH, HEIGHT, matBarber, 'Barber');
    barberBox.position.set(- (TOTAL_LENGTH / 2) + 2.5, HEIGHT / 2, 0);
    meshGroup.add(barberBox);

    // Bath (middle, 5m x width)
    const bathBox = createBox(5, TOTAL_WIDTH, HEIGHT, matBath, 'Bath');
    bathBox.position.set(0, HEIGHT / 2, 0);
    meshGroup.add(bathBox);

    // Bakery / Novvoyxona (right side, 5m x width)
    const bakeryBox = createBox(5, TOTAL_WIDTH, HEIGHT, matBakery, 'Bakery');
    bakeryBox.position.set((TOTAL_LENGTH / 2) - 2.5, HEIGHT / 2, 0);
    meshGroup.add(bakeryBox);

    // Small shower - 1m x 1.5m footprint
    const currentState = window.state || (typeof state !== 'undefined' ? state : null);
    if (currentState && currentState.hasShower) {
      const showerWidth = 1;   // meters
      const showerDepth = 1.5; // meters
      const showerHeight = 2.2; // meters (lower than ceiling)
      const showerBox = createBox(showerWidth, showerDepth, showerHeight, matShower, 'Shower');
      // Positioned in the bath room back wall
      showerBox.position.set(0, showerHeight / 2, - (TOTAL_WIDTH / 2) + (showerDepth / 2) + 0.5);
      meshGroup.add(showerBox);
    }

    scene.add(meshGroup);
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
    } else {
      rebuildScene();
      // Adjust size in case modal display changed
      renderer.setSize(canvas.clientWidth, canvas.clientHeight);
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
    }
  }

  function closeModal() {
    modal.style.display = 'none';
  }

  if (btn3D) btn3D.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
})();
