"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { person } from "./data";
import styles from "./logo.module.css";
const Badge = dynamic(() => import("./LogoBadge"), { ssr: false });
export default function AnimatedNALogo({
  loading = false,
  onHome,
}: {
  loading?: boolean;
  onHome?: () => void;
}) {
  const host = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(false),
    [ready, setReady] = useState(false);
  const reveal = useCallback(() => setReady(true), []);
  const spin = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = host.current!,
      turn = spin.current!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      if (!document.createElement("canvas").getContext("webgl2")) return;
      gsap.from(el, {
        autoAlpha: 0,
        rotateY: -65,
        scale: 0.58,
        y: 5,
        duration: loading ? 0.55 : 1.1,
        ease: "power3.out",
      });
      const observer = new IntersectionObserver(([entry]) => {
        const visible = entry.isIntersecting;
        setActive(visible);
        if (!visible) setReady(false);
      });
      observer.observe(el);
      return () => {
        observer.disconnect();
        setActive(false);
        setReady(false);
      };
    });
    return () => {
      media.revert();
      gsap.killTweensOf(turn);
    };
  }, [loading]);
  const art = (
    <span ref={host} className={styles.host}>
      <span ref={spin} className={styles.spin}>
        {!ready && <img className={styles.static} src="/icon.svg" alt="" />}
        {active && <Badge reveal={reveal} />}
      </span>
    </span>
  );
  if (loading)
    return (
      <span className={styles.loading} aria-hidden>
        {art}
      </span>
    );
  return (
    <a
      href="#Home"
      className={styles.link}
      aria-label={person.name + " home"}
      onClick={() => {
        onHome?.();
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
          gsap.to(spin.current, {
            rotationY: "+=360",
            duration: 1.05,
            ease: "power2.inOut",
            overwrite: true,
          });
      }}
    >
      {art}
    </a>
  );
}
