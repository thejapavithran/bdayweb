import { useEffect, useRef } from "react";
import * as THREE from "three";
import heroStyles from "../styles/pendulumHero.css?raw";

function stepPendulum(state, deltaTime, reducedMotion) {
  if (state.dragging || reducedMotion) return;
  const gravity = 3.8;
  const damping = 0.16;
  state.omega += (-gravity / state.length * Math.sin(state.theta) - damping * state.omega) * deltaTime;
  state.theta += state.omega * deltaTime;
  if (Math.abs(state.theta) < 0.002 && Math.abs(state.omega) < 0.004) {
    state.theta = 0;
    state.omega = 0;
  }
}

function makePendant() {
  const heart = new THREE.Shape();
  heart.moveTo(0, -0.76);
  heart.bezierCurveTo(-0.14, -0.62, -0.94, -0.1, -0.92, 0.42);
  heart.bezierCurveTo(-0.9, 1.08, -0.08, 1.12, 0, 0.55);
  heart.bezierCurveTo(0.08, 1.12, 0.9, 1.08, 0.92, 0.42);
  heart.bezierCurveTo(0.94, -0.1, 0.14, -0.62, 0, -0.76);
  const geometry = new THREE.ExtrudeGeometry(heart, {
    depth: 0.34,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: 0.09,
    bevelThickness: 0.09,
    curveSegments: 20
  });
  geometry.computeVertexNormals();
  geometry.center();
  const material = new THREE.MeshPhysicalMaterial({
    color: "#e78ca9",
    metalness: 0.28,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.14
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export default function PendulumHero() {
  const heroRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const hero = heroRef.current;
    const canvasHost = canvasRef.current;
    if (!hero || !canvasHost) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      hero.classList.add("swayline-no-webgl");
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    canvasHost.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 50);
    camera.position.set(0, 0, 18);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight(0xfff4e6, 0x43566e, 2.1));
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 4.2);
    keyLight.position.set(-4, 8, 8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 9;
    keyLight.shadow.camera.bottom = -7;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x81c8ff, 34, 15, 2);
    rimLight.position.set(4, 1, 5);
    scene.add(rimLight);
    const warmLight = new THREE.PointLight(0xffcf69, 26, 12, 2);
    warmLight.position.set(-4, -2, 4);
    scene.add(warmLight);

    const pivot = new THREE.Group();
    scene.add(pivot);
    const ropeLength = 5.6;
    const ropePositions = new Float32Array(6);
    const ropeGeometry = new THREE.BufferGeometry();
    ropeGeometry.setAttribute("position", new THREE.BufferAttribute(ropePositions, 3));
    const rope = new THREE.Line(ropeGeometry, new THREE.LineBasicMaterial({ color: "#d7b779", linewidth: 2 }));
    rope.frustumCulled = false;
    scene.add(rope);

    const pendant = new THREE.Group();
    const heartMesh = makePendant();
    pendant.add(heartMesh);
    const setting = new THREE.Mesh(
      new THREE.TorusGeometry(0.17, 0.055, 12, 28),
      new THREE.MeshStandardMaterial({ color: "#ffe6a7", metalness: 0.84, roughness: 0.18 })
    );
    setting.position.set(0, 0.64, 0.08);
    setting.castShadow = true;
    pendant.add(setting);
    const jewel = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 20, 16),
      new THREE.MeshPhysicalMaterial({ color: "#fff5d7", metalness: 0.1, roughness: 0.08, transmission: 0.25, clearcoat: 1 })
    );
    jewel.position.set(0, 0.64, 0.14);
    pendant.add(jewel);
    pivot.add(pendant);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.13 }));
    ground.position.set(0, -5, -1.2);
    ground.receiveShadow = true;
    scene.add(ground);

    const raycaster = new THREE.Raycaster();
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const dragPoint = new THREE.Vector3();
    const pointer = new THREE.Vector2();
    const state = { theta: -0.4, omega: 0, pivotX: 0, pivotY: 0, length: ropeLength, maxAngle: 1, dragging: false, lastTheta: 0, lastTime: 0, visible: true, initialized: false };
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const backgroundVideo = hero.querySelector(".swayline-video");
    const syncBackgroundVideo = () => {
      if (!backgroundVideo) return;
      if (document.hidden || reducedMotion.matches) backgroundVideo.pause();
      else backgroundVideo.play().catch(() => {});
    };
    syncBackgroundVideo();
    reducedMotion.addEventListener("change", syncBackgroundVideo);
    if (reducedMotion.matches) state.theta = 0;
    const cta = hero.querySelector(".swayline-cta");

    function resize() {
      const width = Math.max(1, hero.clientWidth);
      const height = Math.max(1, hero.clientHeight);
      const aspect = width / height;
      const viewHeight = width < 700 ? 8.1 : 8.5;
      const viewWidth = viewHeight * aspect;
      camera.left = -viewWidth / 2;
      camera.right = viewWidth / 2;
      camera.top = viewHeight / 2;
      camera.bottom = -viewHeight / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      state.pivotX = 0;
      state.pivotY = viewHeight * 0.46;
      state.length = Math.min(ropeLength, viewHeight * 0.72);
      state.maxAngle = Math.asin(Math.min(0.97, (viewWidth * 0.47) / state.length));
      if (!state.initialized) {
        state.theta = reducedMotion.matches ? 0 : -state.maxAngle * 0.88;
        state.initialized = true;
      }
      pivot.position.set(state.pivotX, state.pivotY, 0);
      if (!state.dragging && !reducedMotion.matches && Math.abs(state.omega) < 0.035) {
        state.theta = Math.max(-state.maxAngle, Math.min(state.maxAngle, state.theta));
      }
    }
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(hero);

    function updatePointer(event) {
      const rect = hero.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
    }

    function onPointerDown(event) {
      if (event.target.closest("a, button, input, select, textarea")) return;
      updatePointer(event);
      if (!raycaster.intersectObject(heartMesh, false).length) return;
      event.preventDefault();
      hero.setPointerCapture?.(event.pointerId);
      state.dragging = true;
      state.omega = 0;
      state.lastTheta = state.theta;
      state.lastTime = performance.now();
      hero.classList.add("is-grabbing");
    }

    function onPointerMove(event) {
      if (!state.dragging) return;
      updatePointer(event);
      if (!raycaster.ray.intersectPlane(dragPlane, dragPoint)) return;
      const angle = Math.atan2(dragPoint.x - state.pivotX, state.pivotY - dragPoint.y);
      const nextTheta = Math.max(-state.maxAngle, Math.min(state.maxAngle, angle));
      const now = performance.now();
      const delta = Math.max(0.008, (now - state.lastTime) / 1000);
      state.omega = THREE.MathUtils.clamp((nextTheta - state.lastTheta) / delta, -4.2, 4.2);
      state.theta = nextTheta;
      state.lastTheta = nextTheta;
      state.lastTime = now;
    }

    function onPointerUp(event) {
      if (!state.dragging) return;
      state.dragging = false;
      hero.classList.remove("is-grabbing");
      if (reducedMotion.matches) state.omega = 0;
      else state.omega = THREE.MathUtils.clamp(state.omega * 0.82, -3.8, 3.8);
      if (hero.hasPointerCapture?.(event.pointerId)) hero.releasePointerCapture(event.pointerId);
    }

    hero.addEventListener("pointerdown", onPointerDown);
    hero.addEventListener("pointermove", onPointerMove);
    hero.addEventListener("pointerup", onPointerUp);
    hero.addEventListener("pointercancel", onPointerUp);

    let animationFrame = 0;
    let previousTime = 0;
    function animate(time) {
      if (!state.visible || document.hidden) return;
      animationFrame = requestAnimationFrame(animate);
      const dt = previousTime ? Math.min((time - previousTime) / 1000, 0.032) : 0.016;
      previousTime = time;
      stepPendulum(state, dt, reducedMotion.matches);

      pivot.rotation.z = state.theta;
      const secondaryTwist = state.dragging ? 0 : Math.sin(time * 0.0017) * Math.min(0.055, Math.abs(state.omega) * 0.018);
      pendant.rotation.set(Math.sin(time * 0.0012) * 0.035 + secondaryTwist, Math.sin(time * 0.0015) * 0.045, state.dragging ? 0 : -state.theta * 0.11);
      pendant.position.set(0, -state.length - 0.47, 0);
      heartMesh.userData.radius = 1.05;

      const ropeEndLength = state.length - 0.34;
      const endpointX = state.pivotX + Math.sin(state.theta) * ropeEndLength;
      const endpointY = state.pivotY - Math.cos(state.theta) * ropeEndLength;
      ropePositions[0] = state.pivotX;
      ropePositions[1] = state.pivotY;
      ropePositions[2] = 0;
      ropePositions[3] = endpointX;
      ropePositions[4] = endpointY;
      ropePositions[5] = 0;
      ropeGeometry.attributes.position.needsUpdate = true;
      ropeGeometry.computeBoundingSphere();
      const wipe = reducedMotion.matches ? 0 : THREE.MathUtils.clamp((endpointX + camera.right) / (camera.right - camera.left), 0.015, 0.985);
      hero.style.setProperty("--swayline-wipe", `${wipe * 100}%`);
      const nextMode = wipe > 0.5;
      hero.classList.toggle("is-reminder", nextMode);
      if (cta && cta.dataset.mode !== String(nextMode)) {
        cta.dataset.mode = String(nextMode);
        cta.querySelector("span").textContent = nextMode ? "Visit our memories" : "Explore our memories";
      }
      renderer.render(scene, camera);
    }

    function onVisibilityChange() {
      state.visible = !document.hidden;
      if (!state.visible) { cancelAnimationFrame(animationFrame); animationFrame = 0; }
      else if (!animationFrame) { previousTime = 0; animationFrame = requestAnimationFrame(animate); }
    }
    const viewObserver = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting && !document.hidden;
      if (!state.visible) { cancelAnimationFrame(animationFrame); animationFrame = 0; }
      else if (!animationFrame) { previousTime = 0; animationFrame = requestAnimationFrame(animate); }
    });
    viewObserver.observe(hero);
    document.addEventListener("visibilitychange", onVisibilityChange);
    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedMotion.removeEventListener("change", syncBackgroundVideo);
      hero.removeEventListener("pointerdown", onPointerDown);
      hero.removeEventListener("pointermove", onPointerMove);
      hero.removeEventListener("pointerup", onPointerUp);
      hero.removeEventListener("pointercancel", onPointerUp);
      scene.traverse(object => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) object.material.forEach(material => material.dispose());
        else object.material?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <><style>{heroStyles}</style>
    <section className="hero swayline-hero" id="top" aria-label="A birthday message for you">
      <video className="swayline-video" autoPlay muted loop playsInline preload="metadata" aria-hidden="true">
        <source src="/videos/gemini_generated_video_5afc9f49.mp4" type="video/mp4" />
      </video>
      <div className="swayline-video-wash" aria-hidden="true" />
      <div className="swayline-canvas" ref={canvasRef} aria-hidden="true" />
      <div className="swayline-rope-glow" aria-hidden="true" />
      <div className="swayline-content">
        <div className="swayline-state swayline-state-a">
          <p className="swayline-kicker">A little birthday magic</p>
          <h1>Happy birthday,<br /><em>my favorite person.</em></h1>
          <p className="swayline-description">A whole little world of our memories, wishes, and all the reasons I love you.</p>
        </div>
        <div className="swayline-state swayline-state-b">
          <p className="swayline-kicker">Whenever you need a reminder</p>
          <h2>You are so loved.<br /><em>Always yours.</em></h2>
          <p className="swayline-description">Every ordinary day feels brighter because you're in it. Come see our favorite moments.</p>
        </div>
        <a className="swayline-cta" href="#photocards"><span>Explore our memories</span><b aria-hidden="true">↓</b></a>
      </div>
      <div className="swayline-hint" aria-hidden="true">GRAB THE HEART · GIVE IT A SWING</div>
      <div className="ribbon" aria-hidden="true"><p>you are so loved <span>✦</span> today and every day <span>✦</span> you are so loved</p></div>
    </section>
  </>;
}
