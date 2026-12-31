"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaReact,
  FaGithub,
  FaNodeJs,
  FaBootstrap,
  FaGitAlt,
  FaMobileScreen,
} from "react-icons/fa6";
import {
  SiTailwindcss,
  SiTypescript,
  SiNextdotjs,
  SiThreedotjs,
  SiMongodb,
  SiFigma,
  SiVercel,
  SiFirebase,
  SiExpress,
} from "react-icons/si";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { skills, projects, categories, person } from "./data";
import { Visual } from "./Home";
const Scene = dynamic(() => import("./ShowScene"), { ssr: false });
const icons = [
  FaHtml5,
  FaCss3Alt,
  FaJs,
  FaReact,
  SiTailwindcss,
  FaGithub,
  SiTypescript,
  SiNextdotjs,
  SiThreedotjs,
  FaNodeJs,
  FaBootstrap,
  SiExpress,
  FaMobileScreen,
  SiMongodb,
  SiFigma,
  FaGitAlt,
  SiFirebase,
  SiVercel,
];
const groups = [
  "Frontend Development",
  "Backend Development",
  "Mobile Development",
  "Databases",
  "UI/UX Tools",
  "Development Tools",
  "Deployment",
];
const membership = [0, 0, 0, 0, 0, 5, 0, 0, 0, 1, 0, 1, 2, 3, 4, 5, 6, 6];
const number = (i: number) => String(i).padStart(2, "0");
function Arrows({ move, kind }: { move: (n: number) => void; kind: string }) {
  return (
    <div className="arrows">
      {[-1, 1].map((d) => (
        <button
          key={d}
          aria-label={(d < 0 ? "Previous " : "Next ") + kind}
          onClick={() => move(d)}
        >
          {d < 0 ? <ArrowLeft /> : <ArrowRight />}
        </button>
      ))}
    </div>
  );
}
function Stage({
  step,
  sources,
  children,
  move,
  open,
}: {
  step: number;
  sources?: string[];
  children: React.ReactNode;
  move: (n: number) => void;
  open?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null),
    start = useRef<number | null>(null);
  const [active, set] = useState(false),
    [ready, reveal] = useState(false),
    [svg, update] = useState("");
  const show = useCallback(() => reveal(true), []);
  useEffect(() => {
    const el = ref.current!;
    if (!sources)
      update(el.querySelector(".fallbackMark svg")?.outerHTML || "");
  }, [step, sources]);
  useEffect(() => {
    const el = ref.current!,
      motion = matchMedia("(prefers-reduced-motion:reduce)");
    if (!document.createElement("canvas").getContext("webgl2")) return;
    let visible = false;
    function sync() {
      const on = visible && !motion.matches;
      set(on);
      if (!on) reveal(false);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { rootMargin: "90px" },
    );
    observer.observe(el);
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      observer.disconnect();
    };
  }, []);
  return (
    <div
      className={"show-stage " + (sources ? "ribbon" : "holo")}
      ref={ref}
      data-tip="DRAG"
      tabIndex={0}
      role="group"
      aria-label="Drag or use left and right arrow keys"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
        if (e.key === "Enter") {
          if (open) open();
          else move(1);
        }
      }}
      onPointerDown={(e) => {
        start.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerCancel={() => (start.current = null)}
      onPointerUp={(e) => {
        if (start.current === null) return;
        const delta = e.clientX - start.current;
        start.current = null;
        if (Math.abs(delta) > 24) move(delta < 0 ? 1 : -1);
        else if (open) {
          const r = e.currentTarget.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          if (x < 0.18) move(-1);
          else if (x > 0.82) move(1);
          else open();
        } else move(1);
      }}
    >
      <div className="fallbackMark" style={{ opacity: ready ? 0 : 1 }}>
        {children}
      </div>
      {active && <Scene step={step} sources={sources} svg={svg} show={show} />}
      {!sources && <span key={step} className="pulseRing" />}
    </div>
  );
}
export function Skills() {
  const [skill, select] = useState(3),
    [all, expand] = useState(false);
  const Icon = icons[skill],
    group = membership[skill];
  const move = (d: number) =>
    select((s) => (s + d + skills.length) % skills.length);
  return (
    <section id="Skills">
      <div className="titleRow">
        <h2>Tech stack</h2>
        <Arrows move={move} kind="skill" />
      </div>
      <div className="groupTabs">
        {groups.map((name, i) => (
          <button
            key={name}
            aria-pressed={i === group}
            onClick={() => {
              select(membership.indexOf(i));
              expand(false);
            }}
          >
            <small>{number(i + 1)}</small>
            {name}
          </button>
        ))}
      </div>
      <div className="split">
        <div>
          <small key={"counter-" + skill} className="skillCount">
            {number(skill + 1)} / {skills.length}
          </small>
          <div className="meter">
            <i style={{ width: (100 * (skill + 1)) / skills.length + "%" }} />
          </div>
          <div aria-live="polite" key={skill} className="swap">
            <h3>{skills[skill][0]}</h3>
            <p>{skills[skill][1]}</p>
          </div>
          <div className="choices">
            {skills.map(([name], i) => {
              const Mark = icons[i];
              return (
                (all || membership[i] === group) && (
                  <button
                    key={name}
                    aria-pressed={skill === i}
                    onClick={() => select(i)}
                  >
                    <Mark />
                    {name}
                  </button>
                )
              );
            })}
          </div>
          <button
            className="btn"
            aria-expanded={all}
            onClick={() => expand(!all)}
          >
            {all ? "Current category" : "All Skills"} · {skills.length}
          </button>
        </div>
        <Stage step={skill} move={move}>
          <Icon />
        </Stage>
      </div>
    </section>
  );
}
export function Gallery() {
  const [filter, set] = useState(0),
    [step, select] = useState(0),
    [detail, open] = useState(false);
  const list = projects.filter((p) => !filter || p.categories.includes(filter)),
    count = list.length;
  const i = count ? ((step % count) + count) % count : 0,
    p = list[i];
  const move = (n: number) => select((old) => old + n);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!detail) return;
    const d = modal.current!;
    d.showModal();
    return () => d.close();
  }, [detail]);
  return (
    <section
      id="Projects"
      style={
        {
          "--glow":
            ["#7545f7", "#168be8", "#d75a44"][projects.indexOf(p)] || "#7545f7",
        } as React.CSSProperties
      }
    >
      <div className="titleRow">
        <h2>Selected works</h2>
        {count > 1 && <Arrows move={move} kind="project" />}
      </div>
      <div className="filters">
        {categories.map((c, n) => (
          <button
            key={c}
            aria-pressed={filter === n}
            onClick={() => {
              set(n);
              select(0);
            }}
          >
            {c}
          </button>
        ))}
      </div>
      {p ? (
        <>
          <Stage
            key={filter}
            step={step}
            sources={list.map((item) => item.img)}
            move={move}
            open={() => open(true)}
          >
            <img src={p.img} alt={p.name} draggable={false} />
          </Stage>
          <div className="meter">
            <i style={{ width: ((i + 1) * 100) / count + "%" }} />
          </div>
          <article className="projectInfo">
            <div className="swap" key={step} aria-live="polite">
              <small>
                {number(i + 1)} / {number(count)}
              </small>
              <h3>{p.name}</h3>
              <p>{p.intro}</p>
              <small>{p.tags}</small>
            </div>
            <div className="actions">
              <button
                className="btn primary"
                data-tip="OPEN"
                onClick={() => open(true)}
              >
                Case study
              </button>
              <a
                href={"https://noshadkhandev.github.io/" + p.repo + "/"}
                target="_blank"
                rel="noopener"
              >
                Live Preview <ArrowUpRight size={16} />
              </a>
              <a
                aria-label="GitHub Repository"
                href={person.socials.GitHub + "/" + p.repo}
                target="_blank"
                rel="noopener"
              >
                <FaGithub size={23} />
              </a>
            </div>
          </article>
          {detail && (
            <dialog
              ref={modal}
              data-lenis-prevent
              aria-label={p.name}
              onCancel={() => open(false)}
            >
              <button
                className="close"
                aria-label="Close"
                onClick={() => open(false)}
              >
                <X />
              </button>
              <div className="study">
                <h2>{p.name}</h2>
                <img src={p.img} alt={p.name} />
                <h3>{p.intro}</h3>
                <p>{p.detail}</p>
                <small>{p.tags}</small>
                <div className="deviceStudy">
                  <Visual index={projects.indexOf(p)} />
                </div>
              </div>
            </dialog>
          )}
        </>
      ) : (
        <p>No published projects in this category yet.</p>
      )}
    </section>
  );
}
