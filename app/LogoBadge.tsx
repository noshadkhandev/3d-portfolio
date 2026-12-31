"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import { useEffect, useMemo, useRef, Suspense } from "react";
import * as T from "three";

type Props = { reveal: () => void };
function Face({ reveal }: Props) {
  const texture = useTexture("/na.png");
  texture.colorSpace = T.SRGBColorSpace;
  // The blue channel carries the lettering relief. The front color map stays untouched.
  const relief = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 384;
    canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(texture.image as HTMLImageElement, 0, 0, 384, 256);
    const data = ctx.getImageData(0, 0, 384, 256).data;
    const heights = new Uint8Array(384 * 256);
    for (let i = 0; i < heights.length; i++) heights[i] = data[4 * i + 2];
    const map = new T.DataTexture(heights, 384, 256, T.RedFormat);
    map.flipY = true;
    map.magFilter = T.LinearFilter;
    map.needsUpdate = true;
    return map;
  }, [texture]);
  useEffect(() => () => relief.dispose(), [relief]);
  const group = useRef<T.Group>(null!),
    light = useRef<T.PointLight>(null!);
  const hover = useRef(false),
    spring = useRef({ value: 0, speed: 0 });
  useEffect(() => {
    const frame = requestAnimationFrame(reveal);
    return () => cancelAnimationFrame(frame);
  }, [reveal]);
  useFrame(({ pointer, clock }, delta) => {
    const t = clock.elapsedTime,
      dt = Math.min(delta, 0.04),
      g = group.current,
      s = spring.current;
    s.speed += ((Number(hover.current) - s.value) * 125 - 18 * s.speed) * dt;
    s.value += s.speed * dt;
    const x = pointer.x * s.value,
      y = pointer.y * s.value;
    const ease = (v: number, to: number) => T.MathUtils.damp(v, to, 10, dt);
    g.rotation.x = ease(g.rotation.x, 0.075 * Math.cos(t * 1.1) - y * 0.27);
    g.rotation.y = ease(
      g.rotation.y,
      0.115 * Math.sin(t * 0.83) + x * 0.32 + s.value * 0.1,
    );
    g.position.set(
      ease(g.position.x, x * 0.09),
      ease(g.position.y, 0.042 * Math.sin(t * 1.55) + y * 0.08),
      0,
    );
    g.scale.setScalar(1 + s.value * 0.06);
    light.current.position.set(Math.sin(t) * 1.7 + x, 1.55 + y, 1.55);
  });
  return (
    <>
      <ambientLight intensity={0.9} />
      <pointLight ref={light} intensity={7} color="#ddedff" />
      <pointLight position={[-1.4, 0.65, 0.6]} color="#a75eff" intensity={6} />
      <pointLight position={[1.3, -0.9, 0.55]} color="#32e7ff" intensity={5} />
      <group
        ref={group}
        onPointerOver={() => (hover.current = true)}
        onPointerOut={() => (hover.current = false)}
      >
        <RoundedBox args={[2, 2, 0.31]} radius={0.15} smoothness={4}>
          <meshStandardMaterial
            color="#a292cf"
            roughness={0.29}
            metalness={0.72}
          />
        </RoundedBox>
        <RoundedBox
          args={[1.92, 1.92, 0.18]}
          position={[0, 0, 0.09]}
          radius={0.09}
        >
          <meshPhysicalMaterial
            color="#070915"
            metalness={0.65}
            roughness={0.32}
            clearcoat={0.6}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.185]}>
          <planeGeometry args={[1.8, 1.2]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.189]}>
          <planeGeometry args={[1.8, 1.2, 96, 64]} />
          <meshStandardMaterial
            displacementMap={relief}
            displacementScale={0.065}
            bumpMap={relief}
            bumpScale={0.8}
            transparent
            opacity={0.12}
            color="#8baaff"
            roughness={0.24}
            metalness={0.6}
          />
        </mesh>
        <RoundedBox
          args={[1.87, 1.87, 0.05]}
          position={[0, 0, 0.24]}
          radius={0.025}
          smoothness={2}
        >
          <meshPhysicalMaterial
            transparent
            opacity={0.035}
            depthWrite={false}
            roughness={0.25}
            clearcoat={1}
          />
        </RoundedBox>
      </group>
    </>
  );
}
export default function LogoBadge({ reveal }: Props) {
  return (
    <Canvas
      dpr={[1, 2]}
      resize={{ offsetSize: true }}
      camera={{ position: [0, 0, 5], fov: 27 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      fallback={null}
    >
      <Suspense fallback={null}>
        <Face reveal={reveal} />
      </Suspense>
    </Canvas>
  );
}
