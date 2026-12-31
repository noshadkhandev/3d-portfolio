"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox, useTexture } from "@react-three/drei";
import { useRef, useEffect, Suspense } from "react";
import * as THREE from "three";
import { certificates } from "./data";

type Props = {
  i: number;
  hover: number;
  selected: boolean;
  ready: () => void;
  active: boolean;
};
function Model({ i, hover, selected, ready }: Props) {
  const root = useRef<THREE.Group>(null!),
    shine = useRef<THREE.PointLight>(null!);
  const c = certificates[i],
    texture = useTexture(c.src);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  useEffect(() => {
    const id = requestAnimationFrame(ready);
    return () => cancelAnimationFrame(id);
  }, [ready]);
  const w = 4.25,
    h = w / c.ratio;
  useFrame(({ clock, pointer }, dt) => {
    const t = clock.elapsedTime * 1.18 + i * 2.7,
      g = root.current,
      over = hover === i;
    const ease = (v: number, target: number) =>
      THREE.MathUtils.damp(v, target, 8, dt);
    g.rotation.y = ease(
      g.rotation.y,
      selected
        ? 0
        : over
          ? pointer.x * 0.24
          : (i ? -0.095 : 0.095) + Math.sin(t) * 0.034,
    );
    g.rotation.x = ease(
      g.rotation.x,
      selected ? 0 : over ? -pointer.y * 0.19 : Math.cos(t) * 0.035,
    );
    g.position.y = ease(g.position.y, selected ? 0 : Math.sin(t) * 0.055);
    g.position.z = ease(
      g.position.z,
      selected ? 0.75 : over ? 0.45 : hover >= 0 ? -0.44 : 0,
    );
    shine.current.position.set(
      2.7 * Math.sin(t * 0.55) + pointer.x,
      2 + pointer.y,
      1.7,
    );
  });
  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[2, 4, 4]} intensity={2} />
      <pointLight ref={shine} color="#ffcd80" intensity={26} />
      <pointLight position={[-2, -1, 1]} intensity={17} color="#9463ff" />
      <group ref={root}>
        <RoundedBox
          args={[w + 0.22, h + 0.22, 0.17]}
          radius={0.045}
          smoothness={3}
        >
          <meshStandardMaterial
            metalness={0.76}
            roughness={0.3}
            color="#b9afcb"
          />
        </RoundedBox>
        <RoundedBox
          args={[w + 0.09, h + 0.09, 0.045]}
          position={[0, 0, 0.09]}
          radius={0.018}
        >
          <meshStandardMaterial
            color="#ffda93"
            metalness={0.62}
            roughness={0.2}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.115]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.13]}>
          <planeGeometry args={[w, h]} />
          <meshPhysicalMaterial
            transparent
            opacity={0.045}
            depthWrite={false}
            roughness={0.19}
            clearcoat={1}
          />
        </mesh>
      </group>
    </>
  );
}
export default function CertificateFrame(props: Props) {
  return (
    <Canvas
      resize={{ offsetSize: true }}
      camera={{ position: [0, 0, 8], fov: 29 }}
      dpr={[1, 1.6]}
      frameloop={props.active ? "always" : "never"}
      gl={{ alpha: true, antialias: true }}
    >
      <Suspense fallback={null}>
        <Model {...props} />
      </Suspense>
    </Canvas>
  );
}
