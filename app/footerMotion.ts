import * as T from "three";
import gsap from "gsap";
import glyphs from "./footer-glyphs.json";

// Vector contours from the site's Space Grotesk Latin, wght 650, 1000 units/em.
function extrude(glyph: typeof glyphs.N) {
  const path = new T.ShapePath();
  for (const [command, ...values] of glyph.outline) {
    const [x, y, u, v] = values as number[];
    switch (command) {
      case "moveTo":
        path.moveTo(x, y);
        break;
      case "lineTo":
        path.lineTo(x, y);
        break;
      case "quadraticCurveTo":
        path.quadraticCurveTo(x, y, u, v);
        break;
      case "closePath":
        path.currentPath?.closePath();
        break;
    }
  }
  const geometry = new T.ExtrudeGeometry(path.toShapes(), {
    depth: 72,
    curveSegments: 16,
    bevelThickness: 5,
    bevelSize: 4,
    bevelSegments: 3,
  });
  geometry.center();
  return geometry;
}

export function mountName(host: HTMLElement) {
  const canvas = host.querySelector("canvas")!;
  const buttons = Array.from(host.querySelectorAll("button"));
  if (buttons.some((b) => !Object.hasOwn(glyphs, b.textContent))) return;
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(0, 1, 1, 0, 0.1, 2000);
  camera.position.z = 1000;
  const metal = new T.MeshStandardMaterial({
    color: "#9794d2",
    roughness: 0.28,
    metalness: 0.62,
  });
  const key = new T.DirectionalLight(0xffffff, 1.8);
  const violet = new T.DirectionalLight(0x9568ff, 4.4),
    cyan = new T.DirectionalLight(0x44dfff, 3.5);
  key.position.set(0, 2, 3);
  scene.add(key, violet, cyan, new T.AmbientLight(0xffffff, 0.8));
  const ink = new T.Color(),
    accent = new T.Color();
  function colors() {
    const style = getComputedStyle(host);
    ink.set(style.color);
    accent.set(style.getPropertyValue("--accent").trim());
  }
  colors();
  const theme = new MutationObserver(() => {
    colors();
    gsap.delayedCall(0.45, colors);
  });
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  const events = new AbortController(),
    options = { signal: events.signal };
  const letters = buttons.map((button, i) => {
    const glyph = glyphs[button.textContent as keyof typeof glyphs];
    const face = new T.MeshBasicMaterial({ color: ink });
    const mesh = new T.Mesh(extrude(glyph), [face, metal]);
    scene.add(mesh);
    const s = {
      over: false,
      focus: false,
      x: 0,
      y: 0,
      turn: 0,
      lift: 0,
      speed: 0,
      pressed: 0,
    };
    function reset() {
      s.over = false;
      s.x = s.y = s.pressed = 0;
    }
    button.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        const r = button.getBoundingClientRect();
        s.over = true;
        s.x = (e.clientX - r.left) / r.width - 0.5;
        s.y = (e.clientY - r.top) / r.height - 0.5;
      },
      options,
    );
    button.addEventListener("pointerleave", reset, options);
    button.addEventListener("pointercancel", reset, options);
    button.addEventListener(
      "pointerdown",
      () => {
        s.pressed = 1;
      },
      options,
    );
    button.addEventListener(
      "pointerup",
      () => {
        s.pressed = 0;
      },
      options,
    );
    button.addEventListener(
      "focus",
      () => {
        s.focus = button.matches(":focus-visible");
      },
      options,
    );
    button.addEventListener(
      "blur",
      () => {
        s.focus = false;
        reset();
      },
      options,
    );
    button.addEventListener(
      "click",
      () => {
        gsap.to(s, {
          turn: Math.PI * 2 * (Math.round(s.turn / (Math.PI * 2)) + 1),
          duration: 1.05,
          ease: "power2.inOut",
          overwrite: true,
          onComplete: () => {
            s.turn = 0;
          },
        });
      },
      options,
    );
    return { mesh, button, face, s, glyph, phase: i * 0.82 };
  });
  let em = 1,
    baseline = 0;
  function layout() {
    const bounds = renderer.domElement.getBoundingClientRect();
    em = parseFloat(getComputedStyle(host).fontSize);
    baseline = bounds.height / 2 + em * 0.004;
    camera.right = bounds.width;
    camera.top = bounds.height;
    camera.updateProjectionMatrix();
    renderer.setSize(bounds.width, bounds.height, false);
    for (const l of letters)
      l.mesh.position.x =
        l.button.getBoundingClientRect().left -
        bounds.left +
        (l.glyph.center * em) / 1000;
  }
  const observer = new ResizeObserver(layout);
  observer.observe(host);
  layout();
  const start = performance.now();
  let last = start,
    frame = 0;
  function draw(now: number) {
    const t = (now - start) / 1000,
      dt = Math.min((now - last) / 1000, 0.034);
    last = now;
    violet.position.set(-2, Math.cos(t) * 1.6, 1);
    cyan.position.set(2, Math.sin(t * 0.86) * 1.6, 1);
    key.position.x = 2 * Math.sin(t * 0.75);
    for (const { mesh, s, face, phase } of letters) {
      const wave = t * 1.55 + phase;
      const entrance = Math.pow(
        1 - T.MathUtils.clamp((t - phase * 0.07) / 1.2, 0, 1),
        3,
      );
      s.speed +=
        ((Number(s.over || s.focus || s.pressed) - s.lift) * 145 -
          17 * s.speed) *
        dt;
      s.lift += s.speed * dt;
      const h = s.lift;
      mesh.position.y =
        baseline + em * (0.023 * Math.sin(wave) + h * 0.045 - 0.054 * entrance);
      mesh.rotation.x = T.MathUtils.damp(
        mesh.rotation.x,
        0.085 * Math.cos(wave) - s.y * 0.58,
        10,
        dt,
      );
      mesh.rotation.y =
        s.turn + Math.sin(wave * 0.79) * 0.15 + 0.065 - entrance * 0.92;
      mesh.rotation.z = 0.018 * Math.cos(wave);
      mesh.scale.setScalar((em / 1000) * (1 + 0.067 * h - 0.055 * s.pressed));
      mesh.rotation.y += s.x * 0.56 * h;
      face.color
        .copy(ink)
        .lerp(
          accent,
          T.MathUtils.clamp(h * 0.97 + Math.sin(s.turn / 2) ** 2 * 0.65, 0, 1),
        );
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(draw);
  }
  draw(start);
  return () => {
    cancelAnimationFrame(frame);
    events.abort();
    observer.disconnect();
    theme.disconnect();
    gsap.killTweensOf(colors);
    for (const l of letters) {
      gsap.killTweensOf(l.s);
      l.mesh.geometry.dispose();
      l.face.dispose();
    }
    metal.dispose();
    renderer.clear();
    renderer.dispose();
  };
}
