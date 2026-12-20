"use client";

import { FormEvent, useEffect, useId, useRef, useState } from "react";
import { uiCopy } from "@/content/conversation";
import * as offerModule from "@/content/offer";
import { track } from "@/lib/tracking";

// Contact pair and prices, single-sourced from content/offer.ts (either a
// `foundingOffer` or an `offer` export). Fallbacks are the canonical
// Serrano Signal inbox and Calendly if a field is absent.
type OfferData = {
  foundingPrice?: string | number;
  discoveryPrice?: string | number;
  designPrice?: string | number;
  launchPrice?: string | number;
  foundingSpots?: string | number;
  discoveryTimeline?: string;
  email?: string;
  contactEmail?: string;
  studioEmail?: string;
  calendly?: string;
  calendlyUrl?: string;
  bookingUrl?: string;
};
const offerRecord = offerModule as unknown as Record<string, unknown>;
// Merge every shape content/offer.ts may export: `offer` (brand, email,
// calendlyUrl), `foundingOffer` (priceLabel, regularPriceLabel,
// timelineLabel), `founding` (spots, price), and `sprints` (Design and
// Launch prices). The flat contract fields (foundingPrice, discoveryPrice,
// designPrice, launchPrice, foundingSpots, discoveryTimeline) win when
// present, so this stays correct if the content shape is simplified later.
const offerMerged = {
  ...((offerRecord.offer as Record<string, unknown> | undefined) ?? {}),
  ...((offerRecord.founding as Record<string, unknown> | undefined) ?? {}),
  ...((offerRecord.foundingOffer as Record<string, unknown> | undefined) ?? {}),
  ...((offerRecord.default as Record<string, unknown> | undefined) ?? {}),
} as Record<string, unknown>;
const sprintPrice = (id: string) =>
  (offerRecord.sprints as { id: string; priceLabel?: string; price?: number }[] | undefined)?.find(
    (sprint) => sprint.id === id,
  )?.priceLabel;
const foundingOffer: OfferData = {
  foundingPrice:
    (offerMerged.foundingPrice as string | number | undefined) ??
    (offerMerged.priceLabel as string | undefined) ??
    (offerMerged.price as number | undefined),
  discoveryPrice:
    (offerMerged.discoveryPrice as string | number | undefined) ??
    (offerMerged.regularPriceLabel as string | undefined) ??
    (offerMerged.regularPrice as number | undefined),
  designPrice: (offerMerged.designPrice as string | number | undefined) ?? sprintPrice("design"),
  launchPrice: (offerMerged.launchPrice as string | number | undefined) ?? sprintPrice("launch"),
  foundingSpots:
    (offerMerged.foundingSpots as string | number | undefined) ?? (offerMerged.spots as number | undefined),
  discoveryTimeline:
    (offerMerged.discoveryTimeline as string | undefined) ?? (offerMerged.timelineLabel as string | undefined),
  email: offerMerged.email as string | undefined,
  contactEmail: offerMerged.contactEmail as string | undefined,
  studioEmail: offerMerged.studioEmail as string | undefined,
  calendly: offerMerged.calendly as string | undefined,
  calendlyUrl: offerMerged.calendlyUrl as string | undefined,
  bookingUrl: offerMerged.bookingUrl as string | undefined,
};
const contactEmail =
  foundingOffer.email ?? foundingOffer.contactEmail ?? foundingOffer.studioEmail ?? "hello@serranosignal.com";
const calendlyUrl =
  foundingOffer.calendly ?? foundingOffer.calendlyUrl ?? foundingOffer.bookingUrl ?? "https://calendly.com/mhmjay15/30min";

function formatPrice(value: string | number | undefined, fallback: string): string {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "number") return `$${value.toLocaleString("en-US")}`;
  const trimmed = value.trim();
  return trimmed.startsWith("$") ? trimmed : `$${trimmed}`;
}

type Fields = {
  name: string;
  email: string;
  startingPoint: string;
  timeline: string;
  link: string;
  problem: string;
};

const emptyFields: Fields = {
  name: "",
  email: "",
  startingPoint: "",
  timeline: "",
  link: "",
  problem: "",
};

const startingPointLabels: Record<string, string> = {
  discovery: "Discovery",
  design: "Design",
  launch: "Launch",
  "not-sure": "Not sure",
};

export function ContactForm({ onSuccess }: { onSuccess?: () => void }) {
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "success">("idle");
  const [fields, setFields] = useState<Fields>(emptyFields);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const startedRef = useRef(false);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const endpoint = process.env.NEXT_PUBLIC_FORMSPREE_ID;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fieldId = (name: keyof Fields) => `brief-${uid}-${name}`;
  const errorId = (name: keyof Fields) => `brief-${uid}-${name}-error`;
  const hintId = (name: keyof Fields) => `brief-${uid}-${name}-hint`;

  useEffect(() => {
    if (status === "error") statusRef.current?.focus({ preventScroll: false });
  }, [status]);

  function markStarted() {
    if (startedRef.current) return;
    startedRef.current = true;
    track("form_start");
  }

  function update(name: keyof Fields, value: string) {
    setFields((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
    if (status === "error") setStatus("idle");
  }

  function validate(): Partial<Record<keyof Fields, string>> {
    const next: Partial<Record<keyof Fields, string>> = {};
    if (!fields.name.trim()) next.name = "Add your name so Marco knows who to reply to.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()))
      next.email = "Add a valid email. The reply goes there first.";
    if (!fields.startingPoint) next.startingPoint = "Pick a starting point. Not sure is a fine answer.";
    if (!fields.timeline.trim()) next.timeline = "Add a rough timeline, even if it is flexible.";
    if (fields.link.trim() && !/^(https?:\/\/)?[^\s]+\.[^\s]+$/.test(fields.link.trim()))
      next.link = "That link looks incomplete. Check it or leave the field empty.";
    if (fields.problem.trim().length < 10)
      next.problem = "Name the problem in a sentence or two. Specific briefs get faster answers.";
    return next;
  }

  const mailtoHref = () => {
    const subject = `Serrano Signal brief: ${startingPointLabels[fields.startingPoint] ?? "New project"}`;
    const body = [
      `Name: ${fields.name}`,
      `Email: ${fields.email}`,
      `Starting point: ${startingPointLabels[fields.startingPoint] ?? fields.startingPoint}`,
      `Timeline: ${fields.timeline}`,
      fields.link.trim() ? `Link: ${fields.link.trim()}` : null,
      "",
      fields.problem,
    ]
      .filter((line) => line !== null)
      .join("\n");
    return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    const firstInvalid = (Object.keys(nextErrors) as (keyof Fields)[])[0];
    if (firstInvalid) {
      document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }
    track("form_submit");
    setStatus("sending");
    try {
      if (endpoint) {
        // Formspree path, kept for when NEXT_PUBLIC_FORMSPREE_ID is set.
        const data = new FormData();
        data.set("name", fields.name.trim());
        data.set("email", fields.email.trim());
        data.set("starting_point", startingPointLabels[fields.startingPoint] ?? fields.startingPoint);
        data.set("timeline", fields.timeline.trim());
        if (fields.link.trim()) data.set("link", fields.link.trim());
        data.set("message", fields.problem.trim());
        data.set("_gotcha", "");
        data.set("_subject", `Serrano Signal brief: ${startingPointLabels[fields.startingPoint] ?? "New project"}`);
        const response = await fetch(`https://formspree.io/f/${endpoint}`, {
          method: "POST",
          body: data,
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error();
      } else {
        // Netlify Forms capture. The hidden static form in app/layout.tsx
        // registers "serrano-brief" at deploy time; this posts the same
        // fields urlencoded to the site root, per Netlify's AJAX pattern.
        const body = new URLSearchParams();
        body.set("form-name", "serrano-brief");
        body.set("name", fields.name.trim());
        body.set("email", fields.email.trim());
        body.set("starting_point", startingPointLabels[fields.startingPoint] ?? fields.startingPoint);
        body.set("timeline", fields.timeline.trim());
        if (fields.link.trim()) body.set("link", fields.link.trim());
        body.set("message", fields.problem.trim());
        body.set("bot-field", "");
        const response = await fetch("/", {
          method: "POST",
          body: body.toString(),
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        });
        if (!response.ok) throw new Error();
      }
      setFields(emptyFields);
      setErrors({});
      setStatus("success");
      // brief_submit means a brief actually landed, so it fires only
      // after the server accepted the submission, never on attempt.
      track("brief_submit");
      track("form_success");
      onSuccess?.();
    } catch {
      // Fields stay exactly as typed so nothing has to be rewritten, and
      // the error state offers a prefilled email with the same text.
      setStatus("error");
    }
  }

  const describedBy = (name: keyof Fields, hasHint = false) =>
    [hasHint ? hintId(name) : null, errors[name] ? errorId(name) : null].filter(Boolean).join(" ") || undefined;

  const fieldError = (name: keyof Fields) =>
    errors[name] ? (
      <span id={errorId(name)} className="lime-field-error">
        {errors[name]}
      </span>
    ) : null;

  return (
    <form
      onSubmit={submit}
      onFocus={markStarted}
      className="lime-form"
      aria-label="Message Marco"
      noValidate
      name="serrano-brief"
      method="POST"
      data-netlify="true"
      {...{ "netlify-honeypot": "bot-field" }}
    >
      <input type="hidden" name="form-name" value="serrano-brief" />
      <div className="lime-form-callout">
        <div>
          <p className="lime-form-eyebrow">{uiCopy.form.skipForm}</p>
          <p className="lime-form-callout-text">{uiCopy.form.bookDirect}</p>
        </div>
        <a className="lime-btn lime-btn-outline" href={calendlyUrl} target="_blank" rel="noopener noreferrer">
          {uiCopy.form.bookCall} ↗
        </a>
      </div>

      <label className="lime-field" htmlFor={fieldId("name")}>
        <span>{uiCopy.form.name}</span>
        <input
          id={fieldId("name")}
          required
          name="name"
          autoComplete="name"
          placeholder="Your name"
          value={fields.name}
          onChange={(event) => update("name", event.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={describedBy("name")}
        />
        {fieldError("name")}
      </label>

      <label className="lime-field" htmlFor={fieldId("email")}>
        <span>{uiCopy.form.email}</span>
        <input
          id={fieldId("email")}
          required
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Your work email"
          value={fields.email}
          onChange={(event) => update("email", event.target.value)}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={describedBy("email")}
        />
        {fieldError("email")}
      </label>

      <label className="lime-field" htmlFor={fieldId("startingPoint")}>
        <span>Starting point</span>
        <select
          id={fieldId("startingPoint")}
          required
          name="starting_point"
          value={fields.startingPoint}
          onChange={(event) => update("startingPoint", event.target.value)}
          aria-invalid={errors.startingPoint ? true : undefined}
          aria-describedby={describedBy("startingPoint")}
        >
          <option value="">Pick a starting point</option>
          <option value="discovery">
            Founding Client Discovery: {formatPrice(foundingOffer.foundingPrice, "$500")} (regular{" "}
            {formatPrice(foundingOffer.discoveryPrice, "$750")}, first {foundingOffer.foundingSpots ?? 3} clients)
          </option>
          <option value="design">Design ({formatPrice(foundingOffer.designPrice, "$2,500")})</option>
          <option value="launch">Launch ({formatPrice(foundingOffer.launchPrice, "$1,500")})</option>
          <option value="not-sure">Not sure</option>
        </select>
        {fieldError("startingPoint")}
      </label>

      <label className="lime-field" htmlFor={fieldId("timeline")}>
        <span>Timeline</span>
        <input
          id={fieldId("timeline")}
          required
          name="timeline"
          placeholder="When do you want this live?"
          value={fields.timeline}
          onChange={(event) => update("timeline", event.target.value)}
          aria-invalid={errors.timeline ? true : undefined}
          aria-describedby={describedBy("timeline")}
        />
        {fieldError("timeline")}
      </label>

      <label className="lime-field" htmlFor={fieldId("link")}>
        <span>Link (optional)</span>
        <input
          id={fieldId("link")}
          type="url"
          name="link"
          inputMode="url"
          placeholder="Current site, doc, or example"
          value={fields.link}
          onChange={(event) => update("link", event.target.value)}
          aria-invalid={errors.link ? true : undefined}
          aria-describedby={describedBy("link", true)}
        />
        <span id={hintId("link")} className="lime-field-hint">
          Optional. Anything that shows the current flow helps.
        </span>
        {fieldError("link")}
      </label>

      <label className="lime-field" htmlFor={fieldId("problem")}>
        <span>The problem</span>
        <textarea
          id={fieldId("problem")}
          required
          name="message"
          rows={4}
          placeholder="Where does the current flow waste time, lose people, or break down?"
          value={fields.problem}
          onChange={(event) => update("problem", event.target.value)}
          aria-invalid={errors.problem ? true : undefined}
          aria-describedby={describedBy("problem")}
        />
        {fieldError("problem")}
      </label>

      <label className="hidden" aria-hidden="true">
        Do not fill this out if you are human
        <input name="bot-field" tabIndex={-1} autoComplete="off" />
      </label>

      <p className="lime-form-hint">
        {uiCopy.form.cleanBriefs} Prefer email?{" "}
        <a className="underline" href={`mailto:${contactEmail}`}>
          {contactEmail}
        </a>
        {" Sending delivers this brief to Marco directly."}
      </p>

      {status === "error" && (
        <p ref={statusRef} tabIndex={-1} role="alert" className="lime-form-status">
          That did not go through, and nothing you typed was cleared.{" "}
          <a className="underline" href={mailtoHref()}>
            Open a prefilled email to {contactEmail}
          </a>{" "}
          or{" "}
          <a className="underline" href={calendlyUrl} target="_blank" rel="noopener noreferrer">
            book 30 minutes
          </a>
          .
        </p>
      )}
      {status === "success" && (
        <p role="status" className="lime-form-status">
          Brief received. Marco replies by email first, or you can{" "}
          <a className="underline" href={calendlyUrl} target="_blank" rel="noopener noreferrer">
            book 30 minutes directly
          </a>
          .
        </p>
      )}

      <button type="submit" disabled={status === "sending"} className="lime-btn lime-btn-primary lime-form-submit">
        {status === "sending" ? uiCopy.form.sending : uiCopy.form.send}
      </button>
    </form>
  );
}
