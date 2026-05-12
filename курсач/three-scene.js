(function () {
  const host = document.getElementById("threeHost");
  if (!host || typeof THREE === "undefined") return;

  const w = host.clientWidth || 320;
  const h = Math.min(220, Math.max(160, host.clientHeight || 200));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4f8fb);

  const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
  camera.position.set(0, 0.4, 4.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  host.appendChild(renderer.domElement);

  const light1 = new THREE.DirectionalLight(0xffffff, 0.9);
  light1.position.set(2, 3, 4);
  scene.add(light1);
  scene.add(new THREE.AmbientLight(0xbfd4e4, 0.55));

  const geo = new THREE.TorusKnotGeometry(0.65, 0.22, 120, 16);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x75b3d0,
    metalness: 0.35,
    roughness: 0.35,
  });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  let raf = 0;
  let running = true;

  function tick() {
    if (!running) return;
    mesh.rotation.x += 0.006;
    mesh.rotation.y += 0.01;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  }
  tick();

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => {
      const nw = host.clientWidth || 320;
      const nh = Math.min(220, Math.max(160, host.clientHeight || 200));
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(host);
  }

  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) tick();
    else cancelAnimationFrame(raf);
  });
})();
