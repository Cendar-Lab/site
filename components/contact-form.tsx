"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { FieldError, isSubmissionId, parseLead } from "@/lib/intake";
import { getInquiryCopy, type InquiryEntryPoint } from "@/lib/inquiry-copy";
import { track } from "./interaction";
import { Icon } from "./icon";

export function ContactForm({ entryPoint = "home", serviceSlug }: { entryPoint?: InquiryEntryPoint; serviceSlug?: string }) {
  const copy = getInquiryCopy(entryPoint, serviceSlug);
  const prefix = useId();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "uncertain" | "error">("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const pending = useRef<{ submissionId: string; body: string } | null>(null);
  const busy = useRef(false);
  const started = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const fieldId = (name: string) => `${prefix}-${name}`;
  const describedBy = (name: string) => `${fieldId(name)}-help ${fieldId(name)}-error`;
  const focusField = (name: string) => {
    const field = formRef.current?.elements.namedItem(name) as HTMLElement | null;
    const details = field?.closest("details");
    if (details) details.open = true;
    field?.focus();
  };
  function invalid(field: string, text: string) {
    setErrors({ [field]: text }); setState("error");
    setMessage("Please check the highlighted field.");
    // Wait until the error description is rendered before moving focus.
    requestAnimationFrame(() => focusField(field));
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || state === "sent") return;
    setErrors({}); setMessage("");
    if (!pending.current) {
      const values = Object.fromEntries(new FormData(event.currentTarget));
      const payload = { ...values, entryPoint, consent: values.consent === "on", source: new URLSearchParams(location.search).get("utm_source") || "direct" };
      try { parseLead(payload); }
      catch (error) {
        if (error instanceof FieldError) invalid(error.field, error.message);
        else { setState("error"); setMessage("Unable to accept this submission. Please check the form."); }
        return;
      }
      const submissionId = crypto.randomUUID();
      pending.current = { submissionId, body: JSON.stringify({ ...payload, submissionId }) };
    }
    busy.current = true; setState("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: pending.current.body, signal: AbortSignal.timeout(15000),
      });
      const result = await response.json().catch(() => null);
      if (response.status === 400 && result && typeof result.field === "string") {
        pending.current = null; invalid(result.field, result.error); return;
      }
      if (![200, 201].includes(response.status) || result?.ok !== true || result?.status !== "received" || !isSubmissionId(result?.receiptId) || result.receiptId !== pending.current.submissionId) throw new Error("unconfirmed");
      setState("sent");
      setMessage("Thanks — your project inquiry has been received. We will review it and contact you using the details you provided.");
      pending.current = null;
      track("lead_sent");
    } catch {
      setState("uncertain");
      setMessage("We could not confirm receipt. Your message is still here. Retry to confirm the same inquiry without creating a second submission. Keep this page open while we confirm receipt.");
    } finally { busy.current = false; }
  }
  const fields = [
    { name: "name", label: "Your name", max: 100, autoComplete: "name", type: "text" },
    { name: "email", label: "Work email", max: 254, autoComplete: "email", type: "email" },
    { name: "company", label: "Company name", max: 140, autoComplete: "organization", type: "text" },
  ];
  return (
    <form ref={formRef} className="contact-form inquiry-form" onSubmit={submit} noValidate aria-busy={state === "sending"}
      onChange={() => { if (!started.current) { track("form_start"); started.current = true; } }}>
      {Object.keys(errors).length > 0 && <div ref={summaryRef} className="error-summary" role="alert" tabIndex={-1}>
        <p>Please check the following:</p>
        {Object.entries(errors).map(([field, text]) => <button key={field} type="button" onClick={() => focusField(field)}>{text}</button>)}
      </div>}
      <fieldset disabled={state === "sending" || state === "uncertain" || state === "sent"}>
        <legend className="sr-only">Your project inquiry</legend>
        {fields.map(field => <div key={field.name}>
          <label htmlFor={fieldId(field.name)}>{field.label}</label>
          <input id={fieldId(field.name)} name={field.name} type={field.type} required maxLength={field.max} autoComplete={field.autoComplete}
            aria-invalid={!!errors[field.name]} aria-describedby={describedBy(field.name)} />
          <span id={`${fieldId(field.name)}-help`} className="sr-only">Required</span>
          <span id={`${fieldId(field.name)}-error`} className="field-error">{errors[field.name]}</span>
        </div>)}
        <div>
          <label htmlFor={fieldId("message")}>{copy.label}</label>
          <textarea id={fieldId("message")} name="message" required minLength={10} maxLength={3000} rows={4}
            aria-invalid={!!errors.message} aria-describedby={describedBy("message")} />
          <p id={`${fieldId("message")}-help`} className="field-help">{copy.help}</p>
          <span id={`${fieldId("message")}-error`} className="field-error">{errors.message}</span>
        </div>
        <details className="project-details">
          <summary>Add project details (optional)</summary>
          {[{ name: "companyWebsite", label: "Company website", max: 500 }, { name: "tools", label: "Tools you use today", max: 500 }, { name: "timeline", label: "Timing or deadline", max: 200 }].map(field => <div key={field.name}>
            <label htmlFor={fieldId(field.name)}>{field.label}</label>
            <input id={fieldId(field.name)} name={field.name} maxLength={field.max} aria-invalid={!!errors[field.name]} aria-describedby={describedBy(field.name)} />
            <span id={`${fieldId(field.name)}-help`} className="sr-only">Optional</span>
            <span id={`${fieldId(field.name)}-error`} className="field-error">{errors[field.name]}</span>
          </div>)}
          <label htmlFor={fieldId("budgetRange")}>Budget range (USD, optional)</label>
          <select id={fieldId("budgetRange")} name="budgetRange" defaultValue="" aria-invalid={!!errors.budgetRange} aria-describedby={`${fieldId("budgetRange")}-error`}>
            <option value="">Select an option</option><option value="under-3000">Under $3,000</option>
            <option value="3000-10000">$3,000–$10,000</option><option value="over-10000">Over $10,000</option><option value="not-sure">Not sure yet</option>
          </select>
          <span id={`${fieldId("budgetRange")}-error`} className="field-error">{errors.budgetRange}</span>
        </details>
        <div hidden aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <p className="field-help">Please do not send passwords, API keys, confidential documents, or sensitive personal information.</p>
        <label className="consent" htmlFor={fieldId("consent")}>
          <input id={fieldId("consent")} name="consent" type="checkbox" required aria-invalid={!!errors.consent} aria-describedby={`${fieldId("consent")}-error`} />
          <span>You may use these details to respond to my project inquiry. <Link href="/privacy">Privacy notice</Link>.</span>
        </label>
        <span id={`${fieldId("consent")}-error`} className="field-error">{errors.consent}</span>
      </fieldset>
      {state !== "sent" && <button className="button" type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Sending..." : state === "uncertain" ? "Retry this inquiry" : "Send my project request"}<Icon />
      </button>}
      <p role="status" aria-live="polite" className={`form-status ${state === "error" || state === "uncertain" ? "form-error" : "form-success"}`}>{message}</p>
      {state === "sent" && <button className="text-link" type="button" onClick={() => {
        formRef.current?.reset(); setState("idle"); setMessage(""); started.current = false;
        requestAnimationFrame(() => focusField("name"));
      }}>Discuss another project</button>}
    </form>
  );
}
