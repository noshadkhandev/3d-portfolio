"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { useRef, useMemo, useEffect, useState, Suspense } from "react";
import * as T from "three";
import { projects } from "./data";

function Emblem({ svg, leaving = false }: { svg: string; leaving?: boolean }) {
  const surface = useRef<T.MeshStandardMaterial>(null!),
    exitTime = useRef(-1);
  const g = useRef<T.Group>(null!),
    start = useRef(-1);
  const geometry = useMemo(() => {
    const paths = new SVGLoader().parse(svg).paths;
    const shapes = paths.flatMap((p) => SVGLoader.createShapes(p));
    const geo = new T.ExtrudeGeometry(shapes, {
      depth: 1,
      bevelEnabled: false,
      curveSegments: 8,
    });
    geo.center();
    geo.computeBoundingBox();
    const size = geo.boundingBox!.getSize(new T.Vector3()),
      scale = 2.2 / Math.max(size.x, size.y);
    geo.scale(scale, -scale, 0.18);
    return geo;
  }, [svg]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock, pointer, camera }) => {
    const t = clock.elapsedTime;
    if (start.current < 0) start.current = t;
    if (leaving && exitTime.current < 0) exitTime.current = t;
    const fade = leaving ? Math.min(1, (t - exitTime.current) / 0.46) : 0;
    surface.current.opacity = 1 - fade;
    const k = Math.pow(1 - Math.min(1, (t - start.current) / 1.05), 3);
    const obj = g.current;
    obj.position.y = 0.57 + 0.09 * Math.sin(t * 1.7) - k * 1.45;
    obj.rotation.set(
      0.09 + pointer.y * 0.36,
      0.26 * Math.sin(t) + pointer.x * 0.58 - k * 2 + fade * 2,
      0,
    );
    obj.scale.setScalar(1 - k * 0.93);
    if (!leaving) camera.position.z = 6.8 + k * 0.8;
  });
  return (
    <group ref={g}>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          transparent
          ref={surface}
          side={T.DoubleSide}
          color="#9ceaff"
          metalness={0.43}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}
function Platform({ svg }: { svg: string }) {
  const platform = useRef<T.Group>(null!);
  const [logos, set] = useState<string[]>([]);
  useEffect(() => {
    if (!svg) return;
    set((prev) => [...prev.filter((x) => x !== svg).slice(-1), svg]);
    const timer = setTimeout(() => set([svg]), 480);
    return () => clearTimeout(timer);
  }, [svg]);
  const markings = useMemo(() => {
    const dots = [];
    for (let i = 0; i < 48; i++) {
      const theta = (i * Math.PI) / 24;
      for (const r of [1.94, i % 4 ? 2.02 : 2.13])
        dots.push(Math.sin(theta) * r, 0, Math.cos(theta) * r);
    }
    return new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(dots, 3),
    );
  }, []);
  useEffect(() => () => markings.dispose(), [markings]);
  useFrame(({ clock, pointer }) => {
    platform.current.rotation.y = clock.elapsedTime * 0.13;
    platform.current.rotation.x = 0.33 + pointer.y * 0.08;
  });
  return (
    <>
      <ambientLight intensity={1.4} />
      <directionalLight position={[2, 4, 4]} intensity={2.4} />
      <pointLight position={[-2, 0, 2]} color="#9b58ff" intensity={16} />
      <pointLight position={[2, -1, 2]} color="#22d3ee" intensity={13} />
      <group ref={platform} position-y={-0.92} scale={0.82}>
        {[0, 1, 2].map((i) => (
          <group key={i} position-y={-i * 0.185}>
            <mesh>
              <cylinderGeometry args={[1.88, 1.88, 0.06, 8]} />
              <meshStandardMaterial
                color="#5642cd"
                transparent
                opacity={0.26}
                depthWrite={false}
              />
            </mesh>
            <mesh rotation-x={Math.PI / 2}>
              <torusGeometry args={[1.7 - i * 0.11, 0.013, 6, 96]} />
              <meshBasicMaterial color={i === 0 ? "#62eaff" : "#977bff"} />
            </mesh>
          </group>
        ))}
        <lineSegments geometry={markings}>
          <lineBasicMaterial color="#82dfff" />
        </lineSegments>
      </group>
      {logos.map((mark) => (
        <Emblem key={mark} svg={mark} leaving={mark !== svg} />
      ))}
    </>
  );
}
function Panel({
  id,
  src,
  position,
  count,
}: {
  id: number;
  src: string;
  position: React.MutableRefObject<number>;
  count: number;
}) {
  const mesh = useRef<T.Mesh>(null!),
    tex = useTexture(src);
  const map = useMemo(() => {
    const image = tex.image as HTMLImageElement;
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 720;
    const x = c.getContext("2d")!;
    x.fillStyle = ["#30264e", "#123958", "#472740"][
      projects.findIndex((p) => p.img === src)
    ];
    x.fillRect(0, 0, 1200, 720);
    x.save();
    x.globalAlpha = 0.47;
    x.filter = "blur(38px)";
    x.drawImage(image, -70, -110, 1340, 940);
    x.restore();
    const s = Math.min(1200 / image.width, 720 / image.height),
      w = s * image.width,
      h = s * image.height;
    x.drawImage(image, (1200 - w) / 2, (720 - h) / 2, w, h);
    const result = new T.CanvasTexture(c);
    result.colorSpace = T.SRGBColorSpace;
    result.anisotropy = 4;
    return result;
  }, [tex, src]);
  useEffect(() => () => map.dispose(), [map]);
  useFrame(({ viewport }) => {
    const el = mesh.current;
    const d =
      count === 1
        ? 0
        : T.MathUtils.euclideanModulo(
            id - position.current + count / 2,
            count,
          ) -
          count / 2;
    const amount = Math.abs(d),
      w = Math.min(viewport.width * 0.65, viewport.height * 1.53);
    el.position.set(d * w * 1.04, 0, -amount * w * 0.27);
    el.rotation.y = -d * 0.39;
    el.scale.set(w, w * 0.6, 1);
    const mat = el.material as T.MeshBasicMaterial;
    mat.color.setScalar(Math.max(0.15, 1 - amount * 0.63));
    mat.opacity = Math.min(1, (count / 2 - amount) * 5);
    if (el.userData.depth === amount * w) return;
    el.userData.depth = amount * w;
    const pos = el.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++)
      pos.setZ(i, pos.getX(i) ** 2 * w * (0.09 + 0.32 * amount));
    pos.needsUpdate = true;
  });
  return (
    <mesh ref={mesh}>
      <planeGeometry args={[1, 1, 36, 1]} />
      <meshBasicMaterial transparent map={map} toneMapped={false} />
    </mesh>
  );
}
function Ribbon({ sources, step }: { sources: string[]; step: number }) {
  const position = useRef(step);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
  }, [step, invalidate]);
  useFrame((_, dt) => {
    position.current =
      Math.abs(step - position.current) < 0.001
        ? step
        : T.MathUtils.damp(position.current, step, 6, Math.min(dt, 0.06));
    if (position.current !== step) invalidate();
  }, -1);
  return (
    <>
      {sources.map((src, id) => (
        <Panel
          key={src}
          id={id}
          src={src}
          position={position}
          count={sources.length}
        />
      ))}
    </>
  );
}
function Ready({ show }: { show: () => void }) {
  useEffect(() => {
    const id = requestAnimationFrame(show);
    return () => cancelAnimationFrame(id);
  }, [show]);
  return null;
}
export default function ShowScene({
  svg,
  sources,
  step,
  show,
}: {
  svg?: string;
  sources?: string[];
  step: number;
  show: () => void;
}) {
  return (
    <Canvas
      frameloop={sources ? "demand" : "always"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.8], fov: 40 }}
      gl={{ alpha: true, antialias: true }}
    >
      <Suspense fallback={null}>
        {sources ? (
          <Ribbon sources={sources} step={step} />
        ) : (
          <Platform svg={svg || ""} />
        )}
        <Ready show={show} />
      </Suspense>
    </Canvas>
  );
}
