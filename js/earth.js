/* Realistic Earth: NASA Blue Marble textures (from the three.js examples), with clouds and an atmosphere glow */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const hero = document.querySelector('.hero'), box = document.getElementById('globe');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
try {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  box.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const R = 6;
  const tl = new THREE.TextureLoader();
  const load = (f, srgb) => new Promise((res, rej) => tl.load('assets/earth/' + f, tx => {
    if (srgb) tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = renderer.capabilities.getMaxAnisotropy(); res(tx);
  }, undefined, rej));
  const [day, spec, norm, clouds] = await Promise.all([
    load('earth_atmos_2048.jpg', true), load('earth_specular_2048.jpg'), load('earth_normal_2048.jpg'), load('earth_clouds_1024.png', true)]);

  const globe = new THREE.Group(); scene.add(globe);
  const tilt = new THREE.Group(); tilt.rotation.x = -0.5; globe.add(tilt);
  const spin = new THREE.Group(); tilt.add(spin);
  const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 160), new THREE.MeshPhongMaterial({
    map: day, specularMap: spec, specular: new THREE.Color(0x3a5a9a), shininess: 16,
    normalMap: norm, normalScale: new THREE.Vector2(0.9, 0.9) }));
  const cloud = new THREE.Mesh(new THREE.SphereGeometry(R * 1.007, 128, 128),
    new THREE.MeshLambertMaterial({ map: clouds, transparent: true, opacity: 0.8, depthWrite: false }));
  spin.add(earth, cloud);
  // Turn the Indonesian archipelago (~118°E) towards the camera
  const phi = ((118 + 180) / 360) * Math.PI * 2;
  spin.rotation.y = Math.atan2(Math.cos(phi), Math.sin(phi));

  const atmo = /* glsl */`
    vec3 atmo(vec3 n){
      float sun = smoothstep(0.55, 1.0, n.y) * (1.0 - smoothstep(0.0, 0.5, abs(n.x)));
      return mix(vec3(0.32, 0.56, 1.0), vec3(1.0, 0.58, 0.25), sun);
    }`;
  const vert = /* glsl */`varying vec3 vN; varying vec3 vV;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`;
  // Sky glow beyond the horizon: soft, fades out to space
  const halo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 128, 128), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: vert,
    fragmentShader: atmo + /* glsl */`varying vec3 vN; varying vec3 vV;
      void main(){
        float d = clamp(-dot(vN, vV), 0.0, 1.0);          // 0 at the outer edge, larger toward the limb
        float g = pow(smoothstep(0.0, 0.36, d), 2.2);
        gl_FragColor = vec4(atmo(vN) * g * 1.5, 1.0);
      }` }));
  // Haze over the surface near the horizon
  const haze = new THREE.Mesh(new THREE.SphereGeometry(R * 1.014, 128, 128), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, vertexShader: vert,
    fragmentShader: atmo + /* glsl */`varying vec3 vN; varying vec3 vV;
      void main(){
        float f = pow(1.0 - clamp(dot(vN, vV), 0.0, 1.0), 2.6);
        gl_FragColor = vec4(atmo(vN), f * 0.95);
      }` }));
  globe.add(halo, haze);

  scene.add(new THREE.AmbientLight(0x8899cc, 0.55));
  const sun = new THREE.DirectionalLight(0xfff1e0, 3.2); sun.position.set(-2, 5, 10); scene.add(sun);

  let mx = 0, tmx = 0;
  addEventListener('pointermove', e => { tmx = e.clientX / innerWidth - 0.5; }, { passive: true });
  function size() {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const narrow = camera.aspect < 1;
    globe.position.set(0, -R - (narrow ? 0.7 : 0.3), 0);
    camera.position.set(0, 0, narrow ? 6.4 : 9); camera.lookAt(0, -0.35, 0);
    camera.updateProjectionMatrix(); renderer.render(scene, camera);
  }
  new ResizeObserver(size).observe(box); size();
  hero.classList.add('has-globe');

  let visible = true, last = performance.now();
  const start = () => { last = performance.now(); requestAnimationFrame(tick); };
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    spin.rotation.y += dt * 0.012; cloud.rotation.y += dt * 0.006;
    mx += (tmx - mx) * 0.04; globe.rotation.z = mx * -0.04; globe.rotation.y = mx * 0.06;
    renderer.render(scene, camera);
    if (visible && !document.hidden) requestAnimationFrame(tick);
  }
  if (!reduce) {
    new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) start(); }).observe(hero);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });
    start();
  }
} catch (err) { console.warn('3D Earth unavailable, using the fallback planet', err); }
