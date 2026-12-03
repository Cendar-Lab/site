"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { FieldError, isSubmissionId, parseLead } from "@/lib/intake";
import { track } from "./interaction";
import { Icon } from "./icon";

export function NewsletterCapture({
  title = "Get the Cendar Field Notes by Email",
  subtitle = "Direct engineering field notes on AEO, MCP in production, inference economics and autonomous agent architectures. Unfiltered findings, primary sources, zero fluff.",
  source = "field-notes-dispatch",
}: {
  title?: string;
  subtitle?: string;
  source?: string;
}) {
  const prefix = useId();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<{ submissionId: string; body: string } | null>(null);
  const busy = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || state === "sent") return;
    setError(null);
    setMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const company = String(formData.get("company") || "").trim() || "Independent / Research";
    const consent = formData.get("consent") === "on";

    const payload = {
      name,
      email,
      company,
      message: `Newsletter Dispatch subscription via ${source}. Reader requested technical field notes on AEO, MCP and AI engineering.`,
      consent,
      entryPoint: "blog" as const,
      source: "direct",
    };

    try {
      parseLead(payload);
    } catch (err) {
      if (err instanceof FieldError) {
        setError(err.message);
      } else {
        setError("Please check your email and name.");
      }
      setState("error");
      return;
    }

    const submissionId = crypto.randomUUID();
    pending.current = { submissionId, body: JSON.stringify({ ...payload, submissionId }) };

    busy.current = true;
    setState("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: pending.current.body,
        signal: AbortSignal.timeout(15000),
      });

      const result = await response.json().catch(() => null);

      if (response.status === 400 && result?.field) {
        setError(result.error || "Please review the form fields.");
        setState("error");
        return;
      }

      if (![200, 201].includes(response.status) || result?.ok !== true || !isSubmissionId(result?.receiptId)) {
        throw new Error("unconfirmed");
      }

      setState("sent");
      setMessage("You are subscribed to the Cendar Field Notes Dispatch. We will notify you when new architectural breakdowns or benchmarks are published.");
      track("lead_sent");
      form.reset();
    } catch {
      setState("error");
      setError("We could not confirm receipt. Please check your connection and try again.");
    } finally {
      busy.current = false;
    }
  }

  return (
    <section className="newsletter-box my-10 p-6 md:p-8 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/60 transition-all">
      <div className="max-w-2xl mx-auto text-left">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Engineering Dispatch</span>
        </div>
        <h3 className="text-xl md:text-2xl font-semibold tracking-tight text-stone-900 dark:text-stone-100 mb-2">
          {title}
        </h3>
        <p className="text-sm md:text-base text-stone-600 dark:text-stone-400 mb-6 leading-relaxed">
          {subtitle}
        </p>

        {state === "sent" ? (
          <div className="p-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 text-sm">
            <p className="font-medium">{message}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor={`${prefix}-name`} className="sr-only">Your name</label>
                <input
                  id={`${prefix}-name`}
                  name="name"
                  type="text"
                  required
                  placeholder="Your name"
                  maxLength={100}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-400"
                />
              </div>
              <div>
                <label htmlFor={`${prefix}-email`} className="sr-only">Work email</label>
                <input
                  id={`${prefix}-email`}
                  name="email"
                  type="email"
                  required
                  placeholder="Work email"
                  maxLength={254}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-400"
                />
              </div>
              <div>
                <label htmlFor={`${prefix}-company`} className="sr-only">Company / Team</label>
                <input
                  id={`${prefix}-company`}
                  name="company"
                  type="text"
                  placeholder="Company (or Independent)"
                  maxLength={140}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:focus:ring-emerald-400"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <label htmlFor={`${prefix}-consent`} className="flex items-center gap-2 text-xs text-stone-600 dark:text-stone-400 cursor-pointer">
                <input
                  id={`${prefix}-consent`}
                  name="consent"
                  type="checkbox"
                  required
                  className="rounded border-stone-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>
                  I agree to receive engineering updates and field notes. <Link href="/privacy" className="underline hover:text-stone-900 dark:hover:text-stone-200">Privacy notice</Link>.
                </span>
              </label>

              <button
                type="submit"
                disabled={state === "sending"}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white dark:bg-emerald-600 dark:hover:bg-emerald-500 text-sm font-medium transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed shrink-0"
              >
                {state === "sending" ? "Subscribing..." : "Subscribe to Dispatch"}
                <Icon name="arrow" />
              </button>
            </div>

            {error && (
              <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
