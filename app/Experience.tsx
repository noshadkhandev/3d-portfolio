"use client";
import { useEffect, useState, useRef } from "react";
import { Sun, Moon, Plus, Minus } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const words = [
  "WEBSITES.",
  "MOBILE APPS.",
  "WEB APPS.",
  "DIGITAL PRODUCTS.",
  "EXPERIENCES.",
];
export function Headline() {
  const [visible, observe] = useState(true),
    target = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      observe(entry.isIntersecting),
    );
    observer.observe(target.current!);
    return () => observer.disconnect();
  }, []);
  const [index, set] = useState(0),
    reduce = useReducedMotion();
  function next() {
    set((i) => (i + 1) % words.length);
  }
  useEffect(() => {
    if (reduce || !visible) return;
    const timer = setTimeout(next, 3600);
    return () => clearTimeout(timer);
  }, [reduce, index, visible]);
  return (
    <div className="headline">
      I BUILD
      <button
        type="button"
        ref={target}
        data-tip="NEXT"
        onClick={next}
        aria-label={"Show next headline. " + words[index]}
      >
        <AnimatePresence initial={false}>
          <span key={index} className={index === 3 ? "long" : ""}>
            {[...words[index]].map((c, i) => (
              <motion.b
                key={i}
                initial={{ y: "140%", rotateX: -70 }}
                animate={{ y: 0, rotateX: 0 }}
                exit={{ y: "-145%", rotateX: 65 }}
                transition={{
                  duration: reduce ? 0 : 0.45,
                  delay: reduce ? 0 : i * 0.015,
                  ease: [0.2, 0.65, 0.25, 1],
                }}
              >
                {c === " " ? "\u00a0" : c}
              </motion.b>
            ))}
          </span>
        </AnimatePresence>
      </button>
    </div>
  );
}
export function Clock() {
  const [time, set] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Karachi",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const tick = () => set(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <time>PKT &nbsp; {time || "--:--:--"}</time>;
}
export function Theme() {
  const [light, set] = useState(false);
  function change(value: boolean) {
    document.documentElement.dataset.theme = value ? "light" : "dark";
    set(value);
  }
  useEffect(() => {
    change(localStorage.getItem("na-theme") === "light");
  }, []);
  return (
    <button
      className="theme"
      aria-label="Light theme"
      aria-pressed={light}
      onClick={() => {
        change(!light);
        localStorage.setItem("na-theme", light ? "dark" : "light");
      }}
    >
      {light ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (
      !matchMedia("(pointer:fine) and (prefers-reduced-motion:no-preference)")
        .matches
    )
      return;
    const el = ref.current!,
      dot = el.nextElementSibling as HTMLElement;
    const x = gsap.quickTo(el, "x", { duration: 0.23, ease: "power3.out" }),
      y = gsap.quickTo(el, "y", { duration: 0.23, ease: "power3.out" });
    const point = { x: 0, y: 0 };
    const update = (target: Element | null) => {
      const item = target?.closest(
        "button,a,summary,[data-tip],input,textarea,select",
      );
      const hide =
        !target ||
        target.closest("input,textarea,select") ||
        document.querySelector("dialog[open]");
      dot.hidden = el.hidden = !!hide;
      el.classList.toggle("hot", !!item);
      el.dataset.text =
        item?.getAttribute("data-tip") ||
        (item?.matches(".frame")
          ? "OPEN"
          : item?.matches("a[target]")
            ? "VIEW"
            : "");
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        update(null);
        return;
      }
      point.x = e.clientX;
      point.y = e.clientY;
      x(point.x);
      y(point.y);
      dot.style.transform = "translate(" + point.x + "px," + point.y + "px)";
      update(e.target as Element);
    };
    const scroll = () => {
      if (point.x || point.y)
        update(document.elementFromPoint(point.x, point.y));
    };
    const leave = () => {
      point.x = point.y = 0;
      update(null);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    const click = () =>
      dot.animate(
        [
          { scale: "1", opacity: 1 },
          { scale: "7", opacity: 0 },
        ],
        { duration: 400 },
      );
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", click);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", click);
      window.removeEventListener("scroll", scroll);
      document.documentElement.removeEventListener("pointerleave", leave);
      x.tween.kill();
      y.tween.kill();
    };
  }, []);
  return (
    <>
      <div hidden aria-hidden ref={ref} className="reticle" />
      <div aria-hidden hidden className="cursorDot" />
    </>
  );
}
const stages = [
  [
    "Understand",
    "We define the audience, the problem to solve and what a successful first release should do.",
  ],
  [
    "Research",
    "I map the main user journeys and check the technical constraints before choosing a stack.",
  ],
  [
    "Design",
    "I sketch key screens, test the navigation and turn the strongest layout into a responsive prototype.",
  ],
  [
    "Develop",
    "I build reusable components, connect data and share working previews along the way.",
  ],
  [
    "Test",
    "I check accessibility, touch interactions, loading states and failure cases across screen sizes.",
  ],
  [
    "Launch",
    "I deploy the release, verify the live flows and hand over the documentation for future updates.",
  ],
];
export function Diagram({ step = -1 }: { step?: number }) {
  const node = useRef<SVGSVGElement>(null);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        node.current,
        { y: 18 },
        {
          y: -18,
          scrollTrigger: {
            trigger: node.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
    });
    return () => ctx.revert();
  }, []);
  return (
    <svg className="diagram" viewBox="0 0 540 340" aria-hidden ref={node}>
      <g
        stroke="currentColor"
        strokeWidth="1.8"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path
          className="signal"
          d="M8 90H55V40H195V12H375V69H523M42 312H260V326H484V246H535"
        />
        <g className="workstation">
          <rect
            x="74"
            y="62"
            width="323"
            height="207"
            rx="13"
            fill="var(--panel)"
          />
          <path d="M74 94H397M74 268L34 294Q35 302 55 302H410L396 268M202 268L190 278H272L263 268" />
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={94 + 14 * i} cy="78" r="3" fill="var(--warm)" />
          ))}
          <g key={step} className="draw">
            {step === 0 ? (
              <>
                <path d="M135 125H315V209H192L151 239V209H135Z" />
                <path d="M174 150H274M174 174H245" />
              </>
            ) : step === 1 ? (
              <>
                <circle cx="218" cy="163" r="45" />
                <path d="M250 196L289 232M202 162H234M218 146V178" />
              </>
            ) : step === 2 ? (
              <path d="M104 119H358V148H104ZM104 166H220V242H104ZM104 166L220 242M220 166L104 242M243 173H358M243 199H321M243 225H346" />
            ) : step === 4 ? (
              [0, 1, 2].map((i) => (
                <path
                  key={i}
                  transform={"translate(0 " + i * 44 + ")"}
                  d="M145 139L154 148L173 124M200 137H316"
                />
              ))
            ) : step === 5 ? (
              <path d="M231 222V126L197 160M231 126L266 160M154 200V232H311V200M150 113H315" />
            ) : (
              <>
                {[90, 157, 112, 143, 86, 121].map((w, i) => (
                  <path
                    className="codeLine"
                    style={{ animationDelay: i * 0.18 + "s" }}
                    key={i}
                    d={
                      "M" + (i % 3 ? 130 : 108) + " " + (125 + i * 21) + "h" + w
                    }
                    stroke={i % 2 ? "var(--warm)" : "currentColor"}
                  />
                ))}
                <path d="M304 166L285 183L304 200M340 166L359 183L340 200M330 152L314 214" />
              </>
            )}
          </g>
        </g>
        <g className="floatPanel" fill="var(--panel)">
          <rect x="375" y="135" width="104" height="175" rx="15" />
          <path d="M409 147H445M391 168H463V213H391ZM391 230H458M391 245H433M406 296H446" />
          <rect
            x="391"
            y="261"
            width="72"
            height="18"
            rx="6"
            stroke="var(--warm)"
          />
        </g>
        <path className="signal" d="M44 204H12V117H64M438 118V89H518V195H490" />
        <circle cx="44" cy="204" r="5" fill="var(--warm)" />
        <circle cx="490" cy="195" r="5" fill="var(--warm)" />
      </g>
    </svg>
  );
}
export function Process() {
  const [step, select] = useState(0);
  return (
    <section id="Process" className="split">
      <div>
        <h2>How I work</h2>
        <Diagram step={step} />
      </div>
      <div
        className="rows"
        style={{ "--fraction": (step + 1) / 6 } as React.CSSProperties}
      >
        {stages.map(([name, desc], i) => (
          <div key={name}>
            <button
              aria-expanded={step === i}
              onClick={() => select(step === i ? -1 : i)}
            >
              <small>0{i + 1}</small>
              {name}
              {step === i ? <Minus /> : <Plus />}
            </button>
            <div
              className="answer"
              aria-hidden={step !== i}
              data-open={step === i}
            >
              <div>
                <p>{desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
