"use client";

import { useId, useState } from "react";
import { track } from "@/lib/tracking";

const rawKitFormId = (process.env.NEXT_PUBLIC_KIT_FORM_ID ?? "").trim();
const kitFormId = /^[A-Za-z0-9_-]+$/.test(rawKitFormId) ? rawKitFormId : "";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type FieldErrors = {
  email?: string;
  consent?: string;
};

// Config-driven Kit signup. When NEXT_PUBLIC_KIT_FORM_ID is unset, render an
// honest non-capturing state with RSS instead of a fake form or silent drop.
export function NewsletterSignup() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const emailId = `sn-email-${uid}`;
  const emailHelpId = `sn-email-help-${uid}`;
  const emailErrorId = `sn-email-error-${uid}`;
  const consentId = `sn-consent-${uid}`;
  const consentPurposeId = `sn-consent-purpose-${uid}`;
  const consentErrorId = `sn-consent-error-${uid}`;
  const honeypotId = `sn-hp-${uid}`;

  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  if (!kitFormId) {
    return (
      <section
        className="blog-signup blog-signup-pending"
        aria-label="Signal Notes email list"
      >
        <p className="blog-signup-eyebrow">Email list</p>
        <h2 className="blog-signup-heading">
          The email list opens soon. RSS works today.
        </h2>
        <p className="blog-signup-help">
          No fake signup box while email delivery is being connected. Follow new
          notes in any feed reader today.
        </p>
        <div className="blog-signup-actions">
          <a className="blog-cta-btn" href="/blog/rss.xml">
            Subscribe by RSS
          </a>
        </div>
      </section>
    );
  }

  const endpoint = `https://app.kit.com/forms/${encodeURIComponent(kitFormId)}/subscriptions`;

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    const trimmed = email.trim();
    if (!trimmed || trimmed.length > 254 || !EMAIL_RE.test(trimmed)) {
      next.email = "Enter a valid email address so Signal Notes can reach you.";
    }
    if (!consent) {
      next.consent = "Check the consent box before joining the email list.";
    }
    return next;
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (honeypot.trim()) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (nextErrors.email) {
      document.getElementById(emailId)?.focus();
      return;
    }
    if (nextErrors.consent) {
      document.getElementById(consentId)?.focus();
      return;
    }

    setState("sending");
    try {
      const body = new FormData();
      body.set("email_address", email.trim());
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
      });
      if (!response.ok) throw new Error("signup failed");
      setState("done");
      track("newsletter_signup", { source: "blog" });
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="blog-signup blog-signup-done" role="status">
        <p className="blog-signup-eyebrow">Check your inbox</p>
        <p className="blog-signup-help">
          Confirm your Signal Notes subscription using the link in your email.
          Every email carries a one-click unsubscribe.
        </p>
      </div>
    );
  }

  return (
    <form
      className="blog-signup"
      method="POST"
      action={endpoint}
      onSubmit={onSubmit}
      noValidate
    >
      <p className="blog-signup-eyebrow">Email list</p>
      <label className="blog-signup-label" htmlFor={emailId}>
        Get Signal Notes by email, 2 to 3 times a week
      </label>
      <p id={emailHelpId} className="blog-signup-help">
        Honest numbers, short essays, and a link to each new note. Or follow via{" "}
        <a className="blog-inline-link" href="/blog/rss.xml">
          RSS
        </a>
        .
      </p>

      <div className="blog-hp" aria-hidden="true">
        <label htmlFor={honeypotId}>
          Leave this empty
          <input
            id={honeypotId}
            name="company_website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </label>
      </div>

      <div className="blog-signup-row">
        <input
          id={emailId}
          name="email_address"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            if (state === "error") setState("idle");
          }}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? emailErrorId : emailHelpId}
        />
      </div>
      {errors.email ? (
        <p id={emailErrorId} className="blog-signup-error" role="alert">
          {errors.email}
        </p>
      ) : null}

      <div className="blog-consent-block">
        <label className="blog-consent" htmlFor={consentId}>
          <input
            id={consentId}
            type="checkbox"
            name="consent"
            value="yes"
            required
            checked={consent}
            onChange={(event) => {
              setConsent(event.target.checked);
              if (errors.consent) setErrors((prev) => ({ ...prev, consent: undefined }));
              if (state === "error") setState("idle");
            }}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={
              errors.consent ? `${consentPurposeId} ${consentErrorId}` : consentPurposeId
            }
          />
          <span id={consentPurposeId}>
            Yes, email me Signal Notes. Purpose: Marco&apos;s journey, design and
            marketing notes. No spam, no list selling, unsubscribe anytime. See{" "}
            <a className="blog-inline-link" href="/privacy/">
              privacy
            </a>
            .
          </span>
        </label>
        {errors.consent ? (
          <p id={consentErrorId} className="blog-signup-error" role="alert">
            {errors.consent}
          </p>
        ) : null}
      </div>

      {state === "error" ? (
        <p className="blog-signup-error" role="alert">
          That did not go through. Try again, or read via{" "}
          <a className="blog-inline-link" href="/blog/rss.xml">
            RSS
          </a>{" "}
          instead.
        </p>
      ) : null}

      <div className="blog-signup-actions">
        <button className="blog-cta-btn" type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Joining" : "Join free"}
        </button>
      </div>
    </form>
  );
}
