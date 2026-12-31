"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox, Environment, Lightformer } from "@react-three/drei";
import { useMemo, useRef, useEffect, useState } from "react";
import * as T from "three";
import { portraitMotion } from "./heroMotion";
import { paintPortrait } from "./portrait";
import { paint } from "./wall";
import { projects } from "./data";

function Box({
  size,
  pos,
  color = "#888899",
  r = 0.035,
}: {
  size: [number, number, number];
  pos: [number, number, number];
  color?: string;
  r?: number;
}) {
  return (
    <RoundedBox args={size} position={pos} radius={r} smoothness={3}>
      <meshStandardMaterial color={color} metalness={0.78} roughness={0.31} />
    </RoundedBox>
  );
}
function Keys() {
  const labels = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1400;
    c.height = 600;
    const x = c.getContext("2d")!;
    x.fillStyle = "#dadbea";
    x.textAlign = "center";
    x.font = "34px monospace";
    [
      "◉ ☀ ☼ ▣ ▤ ◉ ☾ ◀ ▷ ▶ ◁ − + ●",
      "~ 1 2 3 4 5 6 7 8 9 0 - = ←",
      "⇥ Q W E R T Y U I O P [ ] |",
      "◆ A S D F G H J K L : ' ↵ ↵",
      "⇧ Z X C V B N M , . / ⇧ ↑ ⇧",
      "◎ ⌥ ⌘        ⌘ ← ↓ →",
    ].forEach((s, i) =>
      s.split(" ").forEach((k, j) => x.fillText(k, j * 100 + 50, i * 100 + 62)),
    );
    return new T.CanvasTexture(c);
  }, []);
  const mesh = useRef<T.InstancedMesh>(null!);
  useEffect(() => {
    let i = 0;
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 14; col++) {
        if (row === 5 && col > 3 && col < 10) continue;
        let space = row === 5 && col === 3;
        mesh.current.setMatrixAt(
          i++,
          new T.Matrix4()
            .makeScale(space ? 1.87 : 0.238, 0.04, 0.193)
            .setPosition(
              space ? -0.136 : (col - 6.5) * 0.272,
              0.09,
              -1.04 + row * 0.232,
            ),
        );
      }
    }
    mesh.current.count = i;
    mesh.current.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <>
      <mesh position={[0, 0.111, -0.46]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.808, 1.392]} />
        <meshBasicMaterial map={labels} transparent />
      </mesh>
      <instancedMesh ref={mesh} args={[undefined, undefined, 84]}>
        <boxGeometry />
        <meshStandardMaterial color="#0c0b14" />
      </instancedMesh>
    </>
  );
}
function PortraitScreen({ phone }: { phone: boolean }) {
  const invalidate = useThree((s) => s.invalidate);
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    paintPortrait(canvas, phone, () => {
      map.needsUpdate = true;
      invalidate();
    });
    return map;
  }, [phone, invalidate]);
  useEffect(() => () => texture.dispose(), [texture]);
  const width = phone ? 0.94 : 4.36,
    height = phone ? 1.99 : 2.7;
  const geometry = useMemo(() => {
    const shape = new T.Shape();
    const x = width / 2,
      y = height / 2,
      r = phone ? 0.075 : 0.018;
    shape.moveTo(-x + r, -y);
    shape.lineTo(x - r, -y);
    shape.quadraticCurveTo(x, -y, x, -y + r);
    shape.lineTo(x, y - r);
    shape.quadraticCurveTo(x, y, x - r, y);
    shape.lineTo(-x + r, y);
    shape.quadraticCurveTo(-x, y, -x, y - r);
    shape.lineTo(-x, -y + r);
    shape.quadraticCurveTo(-x, -y, -x + r, -y);
    const geo = new T.ShapeGeometry(shape);
    const { position, uv } = geo.attributes;
    for (let i = 0; i < position.count; i++)
      uv.setXY(
        i,
        position.getX(i) / width + 0.5,
        position.getY(i) / height + 0.5,
      );
    return geo;
  }, [phone, width, height]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group position={[0, 0, phone ? 0.083 : 0.063]}>
      <mesh geometry={geometry}>
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh geometry={geometry} position-z={0.001}>
        <meshStandardMaterial
          transparent
          opacity={0.038}
          metalness={0.75}
          roughness={0.32}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
function Display({ phone, index }: { phone: boolean; index: number }) {
  const invalidate = useThree((s) => s.invalidate);
  const [wall, ...maps] = useMemo<T.Texture[]>(
    () =>
      [
        new T.CanvasTexture(
          paint(document.createElement("canvas"), phone, () => {
            wall.needsUpdate = true;
            invalidate();
          }),
        ),
        ...projects.map((p) =>
          new T.TextureLoader().load(p.img, (t) => {
            const ratio = t.image.width / t.image.height / (phone ? 0.48 : 1.6);
            t.repeat.set(Math.min(1, 1 / ratio), Math.min(1, ratio));
            t.offset.set((1 - t.repeat.x) / 2, (1 - t.repeat.y) / 2);
            invalidate();
          }),
        ),
      ].map((t) => {
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 4;
        return t;
      }),
    [phone],
  );
  const mat = useRef<T.MeshBasicMaterial>(null!);
  useEffect(
    () => () => {
      wall.dispose();
      maps.forEach((t) => t.dispose());
    },
    [wall],
  );
  useFrame(({ pointer, frameloop }, dt) => {
    const m = mat.current,
      target = maps[index]?.image ? maps[index] : wall;
    if (frameloop === "demand") {
      m.map = target;
      m.opacity = 1;
      return;
    }
    m.opacity = T.MathUtils.damp(m.opacity, m.map === target ? 1 : 0, 15, dt);
    if (m.opacity < 0.1) m.map = target;
    m.color.setScalar(0.96 + pointer.x * 0.045);
  });
  return (
    <mesh position={[0, 0, phone ? 0.083 : 0.063]}>
      <planeGeometry args={phone ? [0.94, 1.99] : [4.36, 2.7]} />
      <meshBasicMaterial ref={mat} transparent map={wall} toneMapped={false} />
    </mesh>
  );
}
export function Devices({
  index,
  progress,
  reduced,
}: {
  index: number;
  progress: number;
  reduced: boolean;
}) {
  const updatePortrait = useMemo(portraitMotion, []);
  const group = useRef<T.Group>(null!),
    lid = useRef<T.Group>(null!),
    cell = useRef<T.Group>(null!);
  useFrame(({ clock, pointer, camera, size }, dt) => {
    const t = reduced ? 5 : clock.elapsedTime;
    let u = reduced ? 0 : pointer.x,
      v = reduced ? 0 : pointer.y;
    if (index < 0) {
      u = T.MathUtils.clamp(u, -1, 1);
      v = T.MathUtils.clamp(v, -1, 1);
    }
    const damp = (a: number, b: number) => T.MathUtils.damp(a, b, 5, dt);
    let g = group.current;
    g.rotation.y = damp(g.rotation.y, -0.44 + u * 0.21 + progress * 0.66);
    g.rotation.x = damp(g.rotation.x, 0.29 - v * 0.12);
    g.rotation.z = 0.075 + 0.025 * Math.sin(t * 0.62);
    g.position.y = -0.74 + 0.065 * Math.sin(t * 1.3);
    camera.position.z =
      (9.6 - progress * 0.48) * Math.max(1, (1.22 * size.height) / size.width);
    if (index < 0)
      updatePortrait(
        g,
        lid.current,
        cell.current,
        camera,
        t,
        u,
        v,
        progress,
        dt,
        size.width < 500,
      );
    else {
      lid.current.rotation.x =
        -1.54 + 1.73 * (1 - Math.pow(1 - Math.min(1, t / 1.45), 4));
      cell.current.position.set(
        1.75 - progress * 0.38,
        -0.58 + 0.12 * Math.cos(t * 1.25),
        2.34,
      );
      cell.current.rotation.set(
        0.05 + v * 0.12,
        -0.32 + u * 0.34,
        -0.15 + 0.035 * Math.sin(t),
      );
    }
  });
  return (
    <>
      <ambientLight intensity={1.4} />
      <directionalLight position={[0, 5, 4]} intensity={3} />
      <Environment resolution={64}>
        {["#fff", "#7854ff", "#639aff", "#fff"].map((color, i) => (
          <Lightformer
            key={i}
            color={color}
            intensity={5}
            position={
              [
                [0, 4, 2],
                [-4, 1, 0],
                [5, 1, 0],
                [0, -3, 3],
              ][i] as [number, number, number]
            }
            scale={[7, 3, 1]}
            onUpdate={(s) => s.lookAt(0, 0, 0)}
          />
        ))}
      </Environment>
      <group
        ref={group}
        position={[-0.34, -0.55, 0]}
        rotation={[0.29, -0.44, 0.08]}
      >
        <Box size={[4.6, 0.15, 2.94]} pos={[0, 0, 0]} r={0.07} />
        <Keys />
        <Box
          size={[1.63, 0.008, 0.91]}
          pos={[0, 0.078, 0.84]}
          color="#585868"
          r={0.003}
        />
        {[-1.86, -1.49].map((x) => (
          <Box
            key={x}
            size={[0.25, 0.047, 0.01]}
            pos={[x, -0.005, 1.47]}
            color="#111"
          />
        ))}
        <group ref={lid} position={[0, 0.08, -1.4]}>
          <group position={[0, 1.46, 0]}>
            <Box size={[4.59, 2.92, 0.096]} pos={[0, 0, 0]} r={0.048} />
            <Box
              size={[4.54, 2.87, 0.02]}
              pos={[0, 0, 0.05]}
              color="#08080b"
              r={0.009}
            />
            {index < 0 ? (
              <PortraitScreen phone={false} />
            ) : (
              <Display phone={false} index={index} />
            )}
            <Box
              size={[0.38, 0.08, 0.012]}
              pos={[0, 1.33, 0.068]}
              color="#030306"
            />
          </group>
        </group>
      </group>
      <group ref={cell}>
        <Box size={[1.08, 2.15, 0.146]} pos={[0, 0, 0]} r={0.07} />
        <Box size={[1.03, 2.11, 0.04]} pos={[0, 0, 0.061]} color="#050507" />
        {index < 0 ? <PortraitScreen phone /> : <Display phone index={index} />}
        <Box
          size={[0.31, 0.074, 0.025]}
          pos={[0, 0.916, 0.09]}
          color="#030305"
        />
        <Box size={[0.02, 0.27, 0.07]} pos={[0.544, 0.29, 0]} />
      </group>
    </>
  );
}
function Core({ globe }: { globe: boolean }) {
  const group = useRef<T.Group>(null!);
  useFrame(({ pointer, clock }) => {
    group.current.rotation.set(
      pointer.y * 0.55,
      clock.elapsedTime * 0.17 + pointer.x,
      0.3,
    );
  });
  return (
    <group ref={group}>
      <mesh>
        {globe ? (
          <sphereGeometry args={[2, 42, 30]} />
        ) : (
          <icosahedronGeometry args={[0.86, 1]} />
        )}
        <shaderMaterial
          wireframe
          vertexShader="varying vec3 n; void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
          fragmentShader="varying vec3 n; void main(){gl_FragColor=vec4(mix(vec3(.15,.72,1.),vec3(.55,.28,1.),n.y*.5+.5)*(.4+.6*abs(n.z)),1.);}"
        />
      </mesh>
      <points>
        <icosahedronGeometry args={[globe ? 2.02 : 0.9, globe ? 3 : 1]} />
        <pointsMaterial size={0.045} color="#befcff" />
      </points>
    </group>
  );
}
export default function Scene({
  index = -1,
  progress = 0,
  mode = "devices",
  ready,
}: {
  index?: number;
  progress?: number;
  mode?: string;
  ready?: () => void;
}) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 9.6], fov: 35.5 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={() => requestAnimationFrame(() => ready?.())}
      frameloop={reduced ? "demand" : "always"}
    >
      {mode === "devices" ? (
        <Devices index={index} progress={progress} reduced={reduced} />
      ) : (
        <Core globe={mode === "globe"} />
      )}
    </Canvas>
  );
}
