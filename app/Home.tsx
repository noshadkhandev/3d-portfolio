"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  Download,
  Menu,
  X,
  Mail,
} from "lucide-react";
import {
  FaGithub,
  FaLinkedinIn,
  FaFacebookF,
  FaWhatsapp,
} from "react-icons/fa6";
import { Headline, Clock, Cursor, Theme, Process, Diagram } from "./Experience";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { person, projects } from "./data";
import { Skills, Gallery, Credentials, Services, Contact } from "./sections";
import { paintPortrait } from "./portrait";
import { paint } from "./wall";
const Scene = dynamic(() => import("./Scene"), { ssr: false });
const links = [
  "Home",
  "About",
  "Skills",
  "Projects",
  "Certificates",
  "Services",
  "Process",
  "Contact",
];
import AnimatedNALogo from "./AnimatedNALogo";
import FooterName from "./FooterName";
import social from "./social.module.css";
const icons = [FaGithub, FaLinkedinIn, FaFacebookF, FaWhatsapp];
const SocialBadges = dynamic(() => import("./SocialBadges"), { ssr: false });
function tiltSocial(event: React.PointerEvent<HTMLAnchorElement>) {
  if (
    event.pointerType === "touch" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const link = event.currentTarget;
  const rect = link.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  link.style.setProperty("--pitch", -y * 24 + "deg");
  link.style.setProperty("--yaw", x * 24 + "deg");
}
export function Socials() {
  const row = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [rendered, setRendered] = useState(false);
  const reveal = useCallback(() => setRendered(true), []);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const sync = () => {
      const active =
        inView && !motion.matches && !!window.WebGL2RenderingContext;
      setVisible(active);
      if (!active) setRendered(false);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(row.current!);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
    };
  }, []);
  return (
    <div ref={row} className={"socials " + social.row} data-rendered={rendered}>
      {Object.entries(person.socials).map(([name, url], i) => {
        const Icon = icons[i];
        return (
          <a
            key={name}
            aria-label={name}
            target="_blank"
            rel="noopener noreferrer"
            href={url}
            onPointerDown={({ pointerType, currentTarget }) => {
              if (pointerType === "touch")
                currentTarget.dataset.pressed = "true";
            }}
            onPointerUp={({ currentTarget }) =>
              delete currentTarget.dataset.pressed
            }
            onPointerCancel={({ currentTarget }) =>
              delete currentTarget.dataset.pressed
            }
            onPointerMove={tiltSocial}
            onPointerLeave={({ currentTarget }) => {
              delete currentTarget.dataset.pressed;
              currentTarget.style.removeProperty("--pitch");
              currentTarget.style.removeProperty("--yaw");
            }}
          >
            <span className={social.disc} aria-hidden="true">
              <Icon />
            </span>
          </a>
        );
      })}
      {visible && row.current && (
        <SocialBadges row={row.current} reveal={reveal} />
      )}
    </div>
  );
}
function CV() {
  return (
    <a className="btn" download href={person.cv}>
      Download CV <Download size={17} />
    </a>
  );
}
export function Visual({
  mode = "devices",
  index = -1,
  progress = 0,
}: {
  mode?: string;
  index?: number;
  progress?: number;
}) {
  const hero = mode === "devices" && index < 0;
  const ref = useRef<HTMLDivElement>(null),
    [visible, set] = useState(false),
    [ready, show] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    if (!document.createElement("canvas").getContext("webgl2")) {
      return;
    }
    const observer = new IntersectionObserver(
      ([e]) => {
        set(e.isIntersecting);
        if (!e.isIntersecting) show(false);
      },
      { rootMargin: "160px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mode]);
  const paintFallback = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      if (!canvas) return;
      const phone = canvas.dataset.device === "phone";
      if (hero) paintPortrait(canvas, phone);
      else paint(canvas, phone);
    },
    [hero],
  );
  return (
    <div className={"visual " + mode} ref={ref} aria-hidden>
      {!ready &&
        (mode === "devices" ? (
          <div className="fallback">
            <canvas ref={paintFallback} data-device="laptop" />
            <canvas ref={paintFallback} data-device="phone" />
            {index >= 0 && <img src={projects[index].img} alt="" />}
          </div>
        ) : (
          <div className="orb" />
        ))}
      {visible && (
        <Scene
          mode={mode}
          index={index}
          progress={progress}
          ready={() => {
            show(true);
          }}
        />
      )}
    </div>
  );
}
export default function Home() {
  const scroller = useRef<Lenis | null>(null);
  const [active, mark] = useState("Home"),
    [open, toggle] = useState(false),
    [progress, set] = useState(0);
  useEffect(() => {
    let timer: number;
    const resize = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    });
    document
      .querySelectorAll("main section")
      .forEach((el) => resize.observe(el));
    return () => {
      clearTimeout(timer);
      resize.disconnect();
    };
  }, []);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = reduced
      ? null
      : new Lenis({ autoRaf: true, anchors: true, lerp: 0.13 });
    scroller.current = lenis;
    lenis?.on("scroll", ScrollTrigger.update);
    const ctx = gsap.context(() => {
      links.forEach((id) =>
        ScrollTrigger.create({
          trigger: "#" + id,
          start: "top 40%",
          end: "bottom 40%",
          onToggle: (s) => {
            if (s.isActive) mark(id);
          },
        }),
      );
      if (!reduced) {
        ScrollTrigger.create({
          trigger: "#Home",
          start: "top top",
          end: "bottom top",
          onUpdate: (s) => set(Math.round(s.progress * 100) / 100),
        });
        gsap.to(".intro", {
          y: -85,
          scrollTrigger: {
            trigger: "#Home",
            start: "top top",
            end: "bottom top",
            scrub: 0.5,
          },
        });
        gsap.to("#Home", {
          "--fade": 1,
          scrollTrigger: {
            trigger: "#Home",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        gsap.from("#About .about-copy", {
          scrollTrigger: {
            trigger: "#About",
            start: "top 85%",
            end: "top 40%",
            scrub: 0.4,
          },
          opacity: 0,
          y: 36,
          duration: 0.95,
          ease: "power3.out",
        });
        gsap.utils.toArray<HTMLElement>("h2").forEach((el, i) =>
          gsap.from(el, {
            scrollTrigger: {
              trigger: el,
              start: "top 99%",
              end: "top 76%",
              scrub: 0.25,
            },
            clipPath: "inset(0 0 100% 0)",
            y: 30,
            opacity: 0,

            duration: 0.9,
          }),
        );
      }
      gsap.to(".progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { scrub: true, start: 0, end: "max" },
      });
    });
    function pointer(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      const el = (e.target as Element).closest<HTMLElement>(
        ".tilt,.magnetic,.btn",
      );
      if (el) {
        const r = el.getBoundingClientRect(),
          x = (e.clientX - r.left) / r.width - 0.5,
          y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ry", x * 14 + "deg");
        el.style.setProperty("--rx", -y * 14 + "deg");
        if (el.matches(".magnetic,.btn")) {
          el.style.transform = "translate(" + x * 10 + "px," + y * 10 + "px)";
          el.onpointerleave = () => (el.style.transform = "");
        }
      }
      const root = document.documentElement.style;
      root.setProperty("--mx", (e.clientX / innerWidth - 0.5).toString());
      root.setProperty("--my", (e.clientY / innerHeight - 0.5).toString());
    }
    if (!reduced) window.addEventListener("pointermove", pointer);
    return () => {
      scroller.current = null;
      lenis?.destroy();
      ctx.revert();
      window.removeEventListener("pointermove", pointer);
    };
  }, []);
  return (
    <>
      <div className="progress" />
      <Cursor />
      <header data-zone={active} className={progress > 0.05 ? "scrolled" : ""}>
        <AnimatedNALogo onHome={() => toggle(false)} />
        <nav
          className={open ? "open" : ""}
          data-lenis-prevent={open || undefined}
        >
          {links.map((l) => (
            <a
              key={l}
              aria-current={active === l ? "location" : undefined}
              href={"#" + l}
              onClick={() => toggle(false)}
            >
              {l}
            </a>
          ))}
          <a
            href="#footer"
            className="footer-link"
            onClick={(event) => {
              event.preventDefault();
              // Keep Lenis from starting a second anchor scroll before the menu closes.
              event.stopPropagation();
              toggle(false);
              requestAnimationFrame(() => {
                const footer = document.getElementById("footer");
                if (!footer) return;
                const finish = () => {
                  // Late layout changes can move the footer during the long scroll.
                  footer.scrollIntoView({
                    block: "start",
                    behavior: "instant",
                  });
                  footer.focus({ preventScroll: true });
                };
                const lenis = scroller.current;
                if (
                  !lenis ||
                  matchMedia("(prefers-reduced-motion: reduce)").matches
                )
                  return finish();
                lenis.resize();
                lenis.scrollTo(footer, { duration: 1.1, onComplete: finish });
              });
            }}
          >
            Footer
          </a>
        </nav>
        <Theme />
        <a
          href="#Contact"
          className="btn talk magnetic"
          onClick={() => toggle(false)}
        >
          Let’s Talk <ArrowUpRight size={17} />
        </a>
        <button
          aria-label="Toggle navigation"
          aria-expanded={open}
          className="menu"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <main>
        <section id="Home">
          <div className="blueprint" />
          <div className="stars">
            {Array.from({ length: 145 }, (_, i) => (
              <i
                key={i}
                style={{
                  left: ((i * 73.336) % 100) + "%",
                  top: ((i * i * 1.347) % 100) + "%",
                  opacity: (i % 7) / 9,
                  animationDelay: -i * 0.23 + "s",
                }}
              />
            ))}
          </div>
          <div className="intro">
            <h1>{person.name.toUpperCase()}</h1>
            <Headline />
            <div className="actions">
              <a className="btn primary" href="#Projects">
                View My Work <ArrowRight size={18} />
              </a>
              <CV />
            </div>
          </div>
          <div
            className="stage"
            role="img"
            aria-label={person.name + " on laptop and phone screens"}
          >
            <div className="orbit" />
            <div className="orbit second" />
            <Visual progress={progress} />
          </div>
          <div className="controls">
            <a href="#About">
              <ArrowDown size={17} /> Scroll down
            </a>
            <Clock />
          </div>
        </section>
        <section id="About" className="split">
          <div>
            <h2>About me</h2>
            <Diagram />
          </div>
          <div className="about-copy">
            <h3>Turning Ideas Into Digital Reality.</h3>
            <p>
              I'm {person.name}, a passionate Web and Mobile App Developer who
              enjoys transforming creative ideas into functional, scalable and
              visually engaging digital products.
            </p>
            <p>
              My work spans timed quizzes, weather forecasts and asset tracking.
              I start with the task someone needs to finish, then build the
              interface around that journey.
            </p>
          </div>
        </section>
        <Skills />
        <Gallery />
        <Credentials />
        <Services />
        <Process />
        <Contact />
      </main>
      <footer id="footer" tabIndex={-1}>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <AnimatedNALogo />
          <Socials />
          <a href={"mailto:" + person.email}>
            <Mail size={18} /> Email
          </a>
          <a href="#Home">
            Back to top <ArrowUp />
          </a>
        </div>
        <FooterName name={person.name.split(" ")[0].toUpperCase()} />©{" "}
        {new Date().getFullYear()} {person.name}
      </footer>
      <a
        className="whatsapp magnetic"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with me"
        href={
          person.socials.WhatsApp +
          "?text=" +
          encodeURIComponent(
            "Hi Nowshad, I visited your portfolio and would like to discuss a project with you.",
          )
        }
      >
        <FaWhatsapp />
      </a>
    </>
  );
}
