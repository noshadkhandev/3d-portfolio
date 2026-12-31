"use client";
import { useState } from "react";
import { Visual, Socials } from "./Home";
import { person, services } from "./data";
import { Mail, ArrowUpRight, LoaderCircle } from "lucide-react";
export { Services } from "./Demos";
export { Skills, Gallery } from "./Showcase";
export { Credentials } from "./Credentials";
export function Contact() {
  const [state, set] = useState("");
  const [draft, setDraft] = useState("");
  return (
    <section id="Contact" className="split">
      <div>
        <h2>
          Let's build
          <br />
          something great.
        </h2>
        <p>Have a project in mind? Let's turn your vision into reality.</p>
        <a href={"mailto:" + person.email}>
          <Mail size={18} />
          {person.email}
        </a>
        <a href={person.socials.WhatsApp}>WhatsApp · {person.phone}</a>
        <Socials />
        <Visual mode="globe" />
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fields = Object.fromEntries(new FormData(form));
          setDraft("");
          set("Sending");
          let activation = false;
          try {
            const r = await fetch("/api/contact", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(fields),
            });
            if (r.status === 422) {
              set(
                "Check your email and enter at least 10 characters in the description.",
              );
              return;
            }
            const result = await r.json();
            activation = result.activation === true;
            if (!r.ok || !result.ok) throw Error();
            form.reset();
            set("Thank you! Your message was submitted.");
          } catch {
            const subject = encodeURIComponent(
              "Portfolio inquiry • " + fields.project,
            );
            const body = encodeURIComponent(
              [
                fields.name,
                fields.email,
                fields.project,
                fields.budget,
                fields.message,
              ].join("\r\n\r\n"),
            );
            setDraft(`mailto:${person.email}?subject=${subject}&body=${body}`);
            set(
              activation
                ? "Email delivery is awaiting activation. Please send the draft from your email app."
                : "Sending couldn’t be confirmed. Open the draft below and press Send in your email app.",
            );
          }
        }}
      >
        <label>
          Full Name
          <input
            name="name"
            autoComplete="name"
            minLength={2}
            maxLength={140}
            required
          />
        </label>
        <label>
          Email Address
          <input
            name="email"
            autoComplete="email"
            type="email"
            maxLength={254}
            required
          />
        </label>
        <label>
          Project Type
          <select name="project" required defaultValue="">
            <option value="" disabled>
              Choose a service
            </option>
            {services.map(([s]) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Estimated Budget
          <input
            name="budget"
            list="budgets"
            placeholder="Amount and currency, or open to discussion"
            minLength={2}
            maxLength={140}
            required
          />
        </label>
        <label>
          <datalist id="budgets">
            {[
              "Under $500",
              "$500 - $1,500",
              "$1,500 - $5,000",
              "$5,000+",
              "Open to discussion",
            ].map((v) => (
              <option key={v} value={v} />
            ))}
          </datalist>
          Project Description
          <textarea
            name="message"
            minLength={10}
            maxLength={4000}
            required
            rows={4}
          />
        </label>
        <button className="btn primary magnetic" disabled={state === "Sending"}>
          Send Message{" "}
          {state === "Sending" ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            <ArrowUpRight />
          )}
        </button>
        <div role="status">
          {state}
          {draft && (
            <a href={draft} className="underline">
              <Mail size={18} /> Open email draft
            </a>
          )}
        </div>
      </form>
    </section>
  );
}
