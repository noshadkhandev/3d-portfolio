"use client";
import { useEffect, useRef } from "react";
import * as T from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import gsap from "gsap";
import social from "./social.module.css";

// All four badges share one transparent surface. The anchors remain the hit targets.
export default function SocialBadges({
  row,
  reveal,
}: {
  row: HTMLDivElement;
  reveal: () => void;
}) {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = layer.current!;
    const canvas = document.createElement("canvas");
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
    renderer.setPixelRatio(Math.min(2.5, Math.max(2, devicePixelRatio)));
    host.append(canvas);
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 500);
    camera.position.z = 200;
    const rim = new T.MeshStandardMaterial({
      color: 0x9494be,
      metalness: 0.78,
      roughness: 0.24,
    });
    const shell = new T.CylinderGeometry(0.473, 0.47, 0.19, 64).rotateX(
      Math.PI / 2,
    );
    const lip = new T.TorusGeometry(0.466, 0.031, 12, 64);
    const glass = new T.CylinderGeometry(0.44, 0.44, 0.025, 64).rotateX(
      Math.PI / 2,
    );
    const rest = new T.Color("#c7c9e4"),
      ink = new T.Color("#131329"),
      white = new T.Color("white");
    const listeners = new AbortController(),
      options = { signal: listeners.signal };
    const loader = new SVGLoader();
    const badges = Array.from(row.querySelectorAll("a")).map((link, i) => {
      const group = new T.Group();
      scene.add(group);
      const brand = new T.Color(
        getComputedStyle(link).getPropertyValue("--brand").trim(),
      );
      const face = new T.MeshBasicMaterial({ color: rest });
      const logo = new T.MeshBasicMaterial({ color: ink, side: T.DoubleSide });
      const paths = loader.parse(link.querySelector("svg")!.outerHTML).paths;
      const shapes = paths.flatMap((p) => SVGLoader.createShapes(p));
      const emblem = new T.ExtrudeGeometry(shapes, {
        depth: 1,
        bevelEnabled: false,
        curveSegments: 8,
      });
      emblem.center();
      emblem.computeBoundingBox();
      const size = emblem.boundingBox!.getSize(new T.Vector3());
      const ratio = 0.44 / Math.max(size.x, size.y);
      emblem.scale(ratio, -ratio, 0.045);
      const gloss = new T.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.075,
        metalness: 0.6,
        roughness: 0.28,
        clearcoat: 1,
        depthWrite: false,
      });
      group.add(new T.Mesh(shell, rim));
      for (const side of [-1, 1]) {
        const cover = new T.Group();
        cover.rotation.y = side === 1 ? 0 : Math.PI;
        group.add(cover);
        const trim = new T.Mesh(lip, rim),
          surface = new T.Mesh(glass, face),
          highlight = new T.Mesh(glass, gloss);
        trim.position.z = 0.087;
        surface.position.z = 0.095;
        highlight.position.z = 0.11;
        cover.add(trim, surface, highlight);
      }
      const mark = new T.Mesh(emblem, [logo, rim]);
      group.add(mark);
      const state = {
        x: 0,
        y: 0,
        hover: 0,
        velocity: 0,
        down: 0,
        press: 0,
        rotation: 0,
        focus: false,
        over: false,
      };
      const reset = () => {
        state.over = false;
        state.down = state.x = state.y = 0;
      };
      link.addEventListener(
        "pointerenter",
        (e) => {
          state.over = e.pointerType !== "touch";
        },
        options,
      );
      link.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType === "touch") return;
          const rect = link.getBoundingClientRect();
          state.x = (e.clientX - rect.left) / rect.width - 0.5;
          state.y = (e.clientY - rect.top) / rect.height - 0.5;
        },
        options,
      );
      link.addEventListener("pointerleave", reset, options);
      link.addEventListener("pointercancel", reset, options);
      link.addEventListener("pointerdown", () => (state.down = 1), options);
      link.addEventListener("pointerup", () => (state.down = 0), options);
      link.addEventListener(
        "focus",
        () => (state.focus = link.matches(":focus-visible")),
        options,
      );
      link.addEventListener(
        "blur",
        () => {
          state.focus = false;
          reset();
        },
        options,
      );
      link.addEventListener(
        "click",
        () =>
          gsap.to(state, {
            rotation:
              Math.PI *
              2 *
              (Math.floor(state.rotation / (Math.PI * 2) + 0.5) + 1),
            duration: 0.95,
            ease: "power2.inOut",
            overwrite: true,
          }),
        options,
      );
      return {
        group,
        link,
        face,
        logo,
        brand,
        state,
        mark,
        emblem,
        gloss,
        baseY: 0,
        width: 0,
        phase: i * 0.83,
      };
    });
    const key = new T.DirectionalLight(0xffffff, 2.4);
    key.position.set(1, 3, 4);
    const violet = new T.DirectionalLight(0x9970ff, 4),
      cyan = new T.DirectionalLight(0x46ddff, 3.8);
    scene.add(key, violet, cyan, new T.AmbientLight(0xffffff, 1.05));
    function layout() {
      const r = host.getBoundingClientRect();
      renderer.setSize(r.width, r.height);
      Object.assign(camera, {
        left: -r.width / 2,
        right: r.width / 2,
        top: r.height / 2,
        bottom: -r.height / 2,
      });
      camera.updateProjectionMatrix();
      for (const b of badges) {
        const bounds = b.link.getBoundingClientRect();
        b.width = bounds.width;
        b.group.position.x = bounds.left + b.width / 2 - r.left - r.width / 2;
        b.baseY = r.top + r.height / 2 - bounds.top - bounds.height / 2;
      }
    }
    const observer = new ResizeObserver(layout);
    observer.observe(host);
    layout();
    let previous = performance.now(),
      frame = 0,
      first = true;
    const begin = previous;
    function render(now: number) {
      const t = (now - begin) / 1000,
        dt = Math.min(0.033, (now - previous) / 1000);
      previous = now;
      violet.position.set(-3, 2 * Math.sin(t), 1);
      cyan.position.set(3, 2 * Math.cos(t), 1);
      key.position.x = 2.6 * Math.sin(t * 0.95);
      for (const b of badges) {
        const { state: s, phase, group, mark } = b;
        const target = Number(s.over || s.focus || s.down);
        s.velocity += ((target - s.hover) * 190 - 20 * s.velocity) * dt;
        s.hover += s.velocity * dt;
        s.press = T.MathUtils.damp(s.press, s.down, 31, dt);
        const h = s.hover,
          a = t * 1.55 + phase,
          k = T.MathUtils.clamp(h, 0, 1);
        group.position.y =
          b.baseY + 1.8 * Math.sin(a) * (1 - k) + 8 * h - 9 * s.press;
        group.scale.setScalar(b.width * (1 + 0.15 * h - 0.2 * s.press));
        group.rotation.x = T.MathUtils.damp(
          group.rotation.x,
          0.15 * Math.cos(a) * (1 - k) - s.y * 0.57,
          12,
          dt,
        );
        const tilt = 0.24 * Math.sin(a * 0.86) * (1 - k) + s.x * 0.65;
        group.rotation.y =
          s.rotation + tilt - 0.65 * Math.pow(Math.max(0, 1 - t / 0.85), 3);
        mark.position.z = 0.155 + 0.083 * h - 0.038 * s.press;
        b.face.color.copy(rest).lerp(b.brand, k);
        b.logo.color.copy(ink).lerp(white, k);
        b.gloss.opacity = 0.075 - 0.055 * k;
      }
      renderer.render(scene, camera);
      if (first) {
        first = false;
        reveal();
      }
      frame = requestAnimationFrame(render);
    }
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      listeners.abort();
      for (const b of badges) {
        gsap.killTweensOf(b.state);
        b.emblem.dispose();
        b.logo.dispose();
        b.face.dispose();
        b.gloss.dispose();
      }
      shell.dispose();
      lip.dispose();
      glass.dispose();
      rim.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [row, reveal]);
  return <div ref={layer} className={social.layer} aria-hidden="true" />;
}
