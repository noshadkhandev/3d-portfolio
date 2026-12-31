"use client";
import { useEffect, useState, useRef } from "react";
import { services } from "./data";
import { ArrowUpRight, Headphones, Watch, Keyboard, Check } from "lucide-react";
const items = [
  ["Studio headphones", 89],
  ["Orbit watch", 129],
  ["Compact keyboard", 69],
] as const;
function Product({ i }: { i: number }) {
  const Icon = [Headphones, Watch, Keyboard][i];
  return <Icon size={54} strokeWidth={1.25} />;
}
function Shop() {
  const [item, select] = useState(0),
    [counts, change] = useState([0, 0, 0]),
    [paid, pay] = useState(false);
  const total = counts.reduce((n, c, i) => n + c * items[i][1], 0);
  function add(i: number, n: number) {
    change((old) => old.map((c, j) => (i === j ? Math.max(0, c + n) : c)));
  }
  if (paid)
    return (
      <>
        <Check />
        <h3>Demo order placed</h3>
        <p>No payment was taken.</p>
        <button
          onClick={() => {
            change([0, 0, 0]);
            pay(false);
          }}
        >
          Shop again
        </button>
      </>
    );
  return (
    <>
      <div className="choices">
        {items.map(([name], i) => (
          <button
            key={name}
            aria-pressed={item === i}
            onClick={() => select(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <Product i={item} />
      <button onClick={() => add(item, 1)}>
        Add to cart · ${items[item][1]}
      </button>
      {counts.map(
        (n, i) =>
          n > 0 && (
            <div className="quantity" key={i}>
              {items[i][0]}{" "}
              <button
                aria-label={"Remove " + items[i][0]}
                onClick={() => add(i, -1)}
              >
                −
              </button>
              {n}
              <button
                aria-label={"Add " + items[i][0]}
                onClick={() => add(i, 1)}
              >
                +
              </button>
            </div>
          ),
      )}
      <button disabled={!total} onClick={() => pay(true)}>
        Demo checkout · ${total}
      </button>
    </>
  );
}
function Phone() {
  const [screen, set] = useState(0),
    [done, mark] = useState(false),
    start = useRef(0);
  return (
    <div
      className="sim"
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (Math.abs(e.changedTouches[0].clientX - start.current) > 35)
          set(1 - screen);
      }}
    >
      <small>DAYBOOK</small>
      <div key={screen}>
        <h3>{screen ? "Progress" : "Today"}</h3>
        <p>
          {screen
            ? done
              ? "1 of 1 tasks complete"
              : "0 of 1 tasks complete"
            : "Review the mobile prototype"}
        </p>
        {screen ? (
          <progress value={+done} max={1} />
        ) : (
          <button onClick={() => mark(!done)}>
            {done ? "Undo" : "Mark complete"}
          </button>
        )}
      </div>
      <div className="choices">
        {["Tasks", "Stats"].map((s, i) => (
          <button aria-pressed={screen === i} key={s} onClick={() => set(i)}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
function Web({ responsive }: { responsive: boolean }) {
  const [built, build] = useState(responsive),
    [size, set] = useState(0),
    [page, go] = useState(false);
  return (
    <>
      <div className="choices">
        {["Desktop", "Tablet", "Mobile"].map((name, i) => (
          <button key={name} aria-pressed={i === size} onClick={() => set(i)}>
            {name}
          </button>
        ))}
      </div>
      <div
        className={"siteDemo " + (built ? "built" : "")}
        style={{ width: ["100%", "74%", "49%"][size] }}
      >
        <div>
          <small>Orbit / 01</small>
          <h3>{page ? "Studio sound" : "Listen closer"}</h3>
          <button disabled={!built} onClick={() => go(!page)}>
            {page ? "Back" : "Explore"}
          </button>
        </div>
        <Product i={0} />
      </div>
      <button onClick={() => build(!built)}>
        {built ? "Show wireframe" : "Build website"}
      </button>
    </>
  );
}
function Compare() {
  const [v, set] = useState(48);
  return (
    <>
      <div className="compare">
        {[false, true].map((b) => (
          <div
            key={String(b)}
            style={{ clipPath: b ? "inset(0 0 0 " + v + "%)" : "" }}
          >
            <Product i={1} />
            <h3>Orbit watch</h3>
            <span>$129 · In stock</span>
          </div>
        ))}
        <i style={{ left: v + "%" }} />
      </div>
      <input
        type="range"
        aria-label="Before and after"
        value={v}
        onChange={(e) => set(+e.target.value)}
      />
      <div className="flex justify-between w-full">
        <span>Before</span>
        <span>After</span>
      </div>
    </>
  );
}
function Request({ maintenance }: { maintenance: boolean }) {
  const [i, select] = useState(0),
    [state, set] = useState(0);
  useEffect(() => {
    if (state === 1) {
      const id = setTimeout(() => set(2), 900);
      return () => clearTimeout(id);
    }
  }, [state]);
  return (
    <>
      <select
        aria-label="Demo request"
        disabled={state === 1}
        value={i}
        onChange={(e) => {
          select(+e.target.value);
          set(0);
        }}
      >
        {(maintenance
          ? ["Check image sizes", "Check broken links"]
          : ["GET /products/1", "GET /products/2", "GET /products/404"]
        ).map((name, i) => (
          <option key={name} value={i}>
            {name}
          </option>
        ))}
      </select>
      <div className="flow" data-run={state === 1}>
        Client
        <i />
        Server
      </div>
      <pre aria-live="polite">
        {state === 0
          ? "Ready"
          : state === 1
            ? "Working…"
            : maintenance
              ? i
                ? "1 broken link · /old-shop"
                : "2 large images · 3.2 MB"
              : i === 2
                ? "404 · Product not found"
                : "200 OK\n" +
                  JSON.stringify(
                    { name: items[i][0], price: items[i][1] },
                    null,
                    2,
                  )}
      </pre>
      <button disabled={state === 1} onClick={() => set(1)}>
        {maintenance ? "Run sample audit" : "Send request"}
      </button>
    </>
  );
}
export function Services() {
  const [i, set] = useState(0);
  return (
    <section id="Services">
      <h2>What I build</h2>
      <div className="split">
        <div className="rows">
          {services.map(([title, desc], n) => (
            <div key={title}>
              <button
                aria-expanded={i === n}
                onClick={() => {
                  set(n);
                  if (matchMedia("(max-width:800px)").matches)
                    requestAnimationFrame(() =>
                      document.querySelector(".demoArea")?.scrollIntoView({
                        behavior: matchMedia("(prefers-reduced-motion:reduce)")
                          .matches
                          ? "instant"
                          : "smooth",
                      }),
                    );
                }}
              >
                <small>0{n + 1}</small>
                {title}
                <ArrowUpRight />
              </button>
              <div className="answer" aria-hidden={i !== n} data-open={i === n}>
                <div>
                  <p>{desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="demoArea">
          <small>INTERACTIVE DEMO · {services[i][0]}</small>
          <div className="demo" key={i}>
            {i === 0 || i === 7 ? (
              <Web responsive={i === 7} />
            ) : i === 1 ? (
              <Phone />
            ) : i === 3 ? (
              <Compare />
            ) : i === 4 ? (
              <Shop />
            ) : (
              <Request maintenance={i === 6} />
            )}
          </div>
          <p>{services[i][2]}</p>
          <a
            className="btn primary"
            href="#Contact"
            onClick={() => {
              const select = document.querySelector<HTMLSelectElement>(
                "#Contact select[name=project]",
              );
              if (select) select.value = services[i][0];
            }}
          >
            Discuss This Project <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
