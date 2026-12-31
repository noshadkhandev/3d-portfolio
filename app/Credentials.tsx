"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  X,
  Download,
  ExternalLink,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { certificates } from "./data";
const Frame = dynamic(() => import("./CertificateFrame"), { ssr: false });
function Art({
  i,
  hover,
  selected,
}: {
  i: number;
  hover: number;
  selected: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false),
    [loaded, setLoaded] = useState(false),
    [ready, setReady] = useState(false);
  const reveal = useCallback(() => setReady(true), []);
  useEffect(() => {
    const el = ref.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      ([entry]) => {
        setActive(entry.isIntersecting);
        if (entry.isIntersecting) setLoaded(true);
      },
      { rootMargin: "850px 0px" },
    );
    function sync() {
      observer.disconnect();
      if (motion.matches) {
        setActive(false);
        setLoaded(false);
        setReady(false);
      } else if (document.createElement("canvas").getContext("webgl2")) {
        observer.observe(el);
      }
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, []);
  return (
    <div className="cert-art" data-ready={ready} ref={ref}>
      <img src={certificates[i].src} alt="" loading="eager" decoding="async" />
      {loaded && (
        <Frame
          active={active}
          i={i}
          hover={hover}
          selected={selected}
          ready={reveal}
        />
      )}
    </div>
  );
}
function Links({ i }: { i: number }) {
  const c = certificates[i];
  return (
    <div className="cert-links">
      <a download href={c.original}>
        <Download size={16} />
        Download {i ? "PDF" : "JPEG"}
      </a>
      {c.verify && (
        <>
          <a target="_blank" rel="noopener" href={c.original}>
            View PDF
          </a>
          <a target="_blank" rel="noopener" href={c.verify}>
            Verify on Coursera <ExternalLink size={15} />
          </a>
        </>
      )}
    </div>
  );
}
export function Credentials() {
  const area = useRef<HTMLElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    preview = useRef<HTMLImageElement>(null),
    start = useRef([0, 0]);
  const [hover, focus] = useState(-1),
    [index, set] = useState(-1),
    [zoom, scale] = useState(1);
  const current = certificates[index];
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const section = area.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let trigger: ScrollTrigger | undefined;
    function reveal() {
      section.dataset.entered = "true";
    }
    function sync() {
      trigger?.kill();
      if (motion.matches) reveal();
      if (!section.dataset.entered) {
        trigger = ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          once: true,
          onEnter: reveal,
        });
      }
    }
    sync();
    motion.addEventListener("change", sync);
    let disposed = false;
    const images = Array.from(
      section.querySelectorAll<HTMLImageElement>(".cert-art img"),
    );
    Promise.allSettled([
      document.fonts.ready,
      ...images.map((img) => img.decode()),
    ]).then(() => {
      if (!disposed) ScrollTrigger.refresh(true);
    });
    return () => {
      disposed = true;
      motion.removeEventListener("change", sync);
      trigger?.kill();
    };
  }, []);
  const bounds = () =>
    area.current!.querySelectorAll(".frame")[index].getBoundingClientRect();
  function offset() {
    const b = bounds(),
      p = preview.current!.getBoundingClientRect();
    return {
      x: b.left + b.width / 2 - p.left - p.width / 2,
      y: b.top + b.height / 2 - p.top - p.height / 2,
      scale: (b.width * 0.85) / p.width,
      opacity: 0,
      rotationY: index ? -10 : 10,
    };
  }
  useEffect(() => {
    if (index < 0) return;
    const d = dialog.current!;
    if (!d.open) d.showModal();
    const img = preview.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tween = gsap.from(img, {
      ...offset(),
      duration: 0.48,
      ease: "power3.out",
      clearProps: "transform,opacity",
    });
    return () => {
      tween.kill();
    };
  }, [index]);
  function close() {
    const finish = () => {
      dialog.current?.close();
      set(-1);
      scale(1);
      focus(-1);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    gsap.to(preview.current, {
      ...offset(),
      duration: 0.32,
      ease: "power2.in",
      overwrite: true,
      onComplete: finish,
    });
  }
  function change() {
    scale(1);
    set(1 - index);
  }
  function adjust(n: number) {
    scale((z) => Math.min(4, Math.max(1, z + n)));
  }
  return (
    <section id="Certificates" ref={area}>
      <h2>Certifications &amp; Achievements.</h2>
      <p>Continuous learning. Constant growth.</p>
      <div className="frames">
        {certificates.map((c, i) => (
          <article key={c.id}>
            <div className="cert-entry">
              <button
                className="frame"
                aria-label={"Preview " + c.title}
                aria-haspopup="dialog"
                onPointerEnter={() => focus(i)}
                onPointerLeave={() => focus(-1)}
                onFocus={() => focus(i)}
                onBlur={() => focus(-1)}
                onClick={() => set(i)}
              >
                <Art i={i} hover={hover} selected={index === i} />
              </button>
            </div>
            <h3>{c.title}</h3>
            <div className="cert-meta">
              <b>{c.issuer}</b>
              <span>Nowshad Ahmad · {c.info}</span>
              <span>{c.date}</span>
              <small>{c.id}</small>
            </div>
            <Links i={i} />
            {c.courses && (
              <details onToggle={() => ScrollTrigger.refresh()}>
                <summary>View all 8 courses</summary>
                <ol>
                  {c.courses.map((title) => (
                    <li key={title}>{title}</li>
                  ))}
                </ol>
              </details>
            )}
          </article>
        ))}
      </div>
      {current && (
        <dialog
          className="cert-dialog"
          data-lenis-prevent
          ref={dialog}
          aria-label={current.title}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight"].includes(e.key)) change();
            if (["+", "="].includes(e.key)) adjust(0.5);
            if (e.key === "-") adjust(-0.5);
          }}
        >
          <div className="cert-head">
            <span aria-live="polite">
              {index + 1} / 2 · {current.title}
            </span>
            <button className="close" onClick={close} aria-label="Close">
              <X />
            </button>
          </div>
          <div
            key={index}
            onPointerDown={(e) => {
              if (zoom === 1 || e.pointerType !== "mouse") return;
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (
                e.pointerType === "mouse" &&
                e.currentTarget.hasPointerCapture(e.pointerId)
              )
                e.currentTarget.scrollBy(-e.movementX, -e.movementY);
            }}
            className="cert-view"
            onTouchStart={(e) => {
              start.current = [e.touches[0].clientX, e.touches[0].clientY];
            }}
            onTouchEnd={(e) => {
              const dx = e.changedTouches[0].clientX - start.current[0],
                dy = e.changedTouches[0].clientY - start.current[1];
              if (zoom === 1 && Math.abs(dx) > Math.max(50, Math.abs(dy)))
                change();
            }}
          >
            <img
              ref={preview}
              alt={current.title}
              src={current.src}
              style={{
                aspectRatio: current.ratio,
                width:
                  "min(" +
                  zoom * 100 +
                  "cqw," +
                  zoom * 100 * current.ratio +
                  "cqh)",
              }}
            />
          </div>
          <div className="tools">
            <button aria-label="Previous" onClick={change}>
              <ChevronLeft />
            </button>
            <button
              aria-label="Zoom out"
              disabled={zoom === 1}
              onClick={() => adjust(-0.5)}
            >
              <ZoomOut />
            </button>
            {zoom * 100}%
            <button
              aria-label="Zoom in"
              disabled={zoom === 4}
              onClick={() => adjust(0.5)}
            >
              <ZoomIn />
            </button>
            <button aria-label="Next" onClick={change}>
              <ChevronRight />
            </button>
          </div>
          <Links i={index} />
        </dialog>
      )}
    </section>
  );
}
