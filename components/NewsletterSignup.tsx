"use client";

import { useState } from "react";
import { track } from "@/lib/tracking";

// Honest capture: Netlify Forms stores the signup with explicit consent.
// No email is sent until Marco approves a sending provider and the first
// issue; the copy below says exactly that. No fake success, no list sale.
export function NewsletterSignup() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("bot-field")) return;
    setState("sending");
    try {
      const response = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(data as unknown as Record<string, string>).toString(),
      });
      if (!response.ok) throw new Error("signup failed");
      track("newsletter_signup", { source: "blog" });
      setState("done");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p className="blog-signup-done" role="status">
        You are on the list. First issue lands only after Marco approves it, and every email
        will carry a one-click unsubscribe.
      </p>
    );
  }

  return (
    <form
      className="blog-signup"
      name="serrano-newsletter"
      method="POST"
      data-netlify="true"
      {...{ "netlify-honeypot": "bot-field" }}
      onSubmit={onSubmit}
    >
      <input type="hidden" name="form-name" value="serrano-newsletter" />
      <p hidden>
        <label>
          Leave this empty <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <label className="blog-signup-label" htmlFor="newsletter-email">
        Email for Signal Notes, 2 to 3 times a week
      </label>
      <div className="blog-signup-row">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder="you@example.com"
        />
        <button type="submit" disabled={state === "sending"}>
          {state === "sending" ? "Joining" : "Join free"}
        </button>
      </div>
      <label className="blog-consent">
        <input type="checkbox" name="consent" value="yes" required />
        <span>
          Yes, email me Signal Notes. Purpose: Marco&apos;s journey, design and marketing
          notes. No spam, no list selling, unsubscribe anytime. See{" "}
          <a href="/privacy/">privacy</a>.
        </span>
      </label>
      {state === "error" ? (
        <p className="blog-signup-error" role="alert">
          That did not go through. Try again, or read via RSS instead.
        </p>
      ) : null}
    </form>
  );
}
