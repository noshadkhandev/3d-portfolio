"use client";
import { useEffect, useRef, useState } from "react";
import styles from "./footerName.module.css";

export default function FooterName({ name }: { name: string }) {
  const host = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const element = host.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false,
      version = 0,
      dispose: (() => void) | undefined;
    async function sync() {
      const token = ++version;
      dispose?.();
      dispose = undefined;
      setLive(false);
      if (
        !visible ||
        motion.matches ||
        document.hidden ||
        !window.WebGL2RenderingContext
      )
        return;
      const [module] = await Promise.all([
        import("./footerMotion"),
        document.fonts.ready,
      ]);
      if (token !== version) return;
      dispose = module.mountName(element);
      setLive(!!dispose);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        void sync();
      },
      { rootMargin: "80px" },
    );
    observer.observe(element);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      version++;
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      dispose?.();
    };
  }, []);
  return (
    <strong
      className={styles.name}
      ref={host}
      data-live={live}
      aria-label={name}
    >
      {[...name].map((letter, i) => (
        <button key={i} disabled={!live} aria-label={"Spin " + letter}>
          {letter}
        </button>
      ))}
      <canvas aria-hidden="true" />
    </strong>
  );
}
