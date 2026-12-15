"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { FieldError, isSubmissionId, parseLead } from "@/lib/intake";
import { formCopy, inquiryCopy, inquiryCopyPt, legalInquiryCopy, type InquiryEntryPoint, type Locale } from "@/lib/inquiry-copy";
import { track } from "./interaction";
import { Icon } from "./icon";

export function ContactForm({ entryPoint = "home", locale = "en" }: { entryPoint?: InquiryEntryPoint; locale?: Locale }) {
  const t = formCopy[locale];
  const legal = entryPoint === "legal" ? legalInquiryCopy[locale] : undefined;
  const copy = legal ?? (locale === "pt" ? inquiryCopyPt : inquiryCopy);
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
    setErrors({ [field]: (field === "message" && legal?.messageError) || (t.errors[field] ?? text) }); setState("error");
    setMessage(t.checkField);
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
        else { setState("error"); setMessage(t.invalid); }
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
      setMessage(t.sent);
      pending.current = null;
      track("lead_sent");
    } catch {
      setState("uncertain");
      setMessage(t.uncertain);
    } finally { busy.current = false; }
  }
  const fields = [
    { name: "name", label: t.name, max: 100, autoComplete: "name", type: "text" },
    { name: "email", label: t.email, max: 254, autoComplete: "email", type: "email" },
    { name: "company", label: t.company, max: 140, autoComplete: "organization", type: "text" },
  ];
  const budgetValues = ["", "under-3000", "3000-10000", "over-10000", "not-sure"];
  return (
    <form ref={formRef} className="contact-form inquiry-form" onSubmit={submit} noValidate aria-busy={state === "sending"}
      onChange={() => { if (!started.current) { track("form_start"); started.current = true; } }}>
      {Object.keys(errors).length > 0 && <div ref={summaryRef} className="error-summary" role="alert" tabIndex={-1}>
        <p>{t.checkList}</p>
        {Object.entries(errors).map(([field, text]) => <button key={field} type="button" onClick={() => focusField(field)}>{text}</button>)}
      </div>}
      <fieldset disabled={state === "sending" || state === "uncertain" || state === "sent"}>
        <legend className="sr-only">{t.legend}</legend>
        {fields.map(field => <div key={field.name}>
          <label htmlFor={fieldId(field.name)}>{field.label}</label>
          <input id={fieldId(field.name)} name={field.name} type={field.type} required maxLength={field.max} autoComplete={field.autoComplete}
            aria-invalid={!!errors[field.name]} aria-describedby={describedBy(field.name)} />
          <span id={`${fieldId(field.name)}-help`} className="sr-only">{t.required}</span>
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
          <summary>{t.details}</summary>
          {[{ name: "companyWebsite", label: t.website, max: 500 }, { name: "tools", label: t.tools, max: 500 }, { name: "timeline", label: t.timeline, max: 200 }].map(field => <div key={field.name}>
            <label htmlFor={fieldId(field.name)}>{field.label}</label>
            <input id={fieldId(field.name)} name={field.name} maxLength={field.max} aria-invalid={!!errors[field.name]} aria-describedby={describedBy(field.name)} />
            <span id={`${fieldId(field.name)}-help`} className="sr-only">{t.optional}</span>
            <span id={`${fieldId(field.name)}-error`} className="field-error">{errors[field.name]}</span>
          </div>)}
          <label htmlFor={fieldId("budgetRange")}>{t.budget}</label>
          <select id={fieldId("budgetRange")} name="budgetRange" defaultValue="" aria-invalid={!!errors.budgetRange} aria-describedby={`${fieldId("budgetRange")}-error`}>
            {budgetValues.map((value, i) => <option key={value} value={value}>{t.budgetOptions[i]}</option>)}
          </select>
          <span id={`${fieldId("budgetRange")}-error`} className="field-error">{errors.budgetRange}</span>
        </details>
        <div hidden aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <p className="field-help">{t.noSecrets}</p>
        <label className="consent" htmlFor={fieldId("consent")}>
          <input id={fieldId("consent")} name="consent" type="checkbox" required aria-invalid={!!errors.consent} aria-describedby={`${fieldId("consent")}-error`} />
          <span>{t.consent} <Link href="/privacy">{t.privacy}</Link>.</span>
        </label>
        <span id={`${fieldId("consent")}-error`} className="field-error">{errors.consent}</span>
      </fieldset>
      {state !== "sent" && <button className="button" type="submit" disabled={state === "sending"}>
        {state === "sending" ? t.sending : state === "uncertain" ? t.retry : legal?.submit ?? t.submit}<Icon />
      </button>}
      <p role="status" aria-live="polite" className={`form-status ${state === "error" || state === "uncertain" ? "form-error" : "form-success"}`}>{message}</p>
      {state === "sent" && <button className="text-link" type="button" onClick={() => {
        formRef.current?.reset(); setState("idle"); setMessage(""); started.current = false;
        requestAnimationFrame(() => focusField("name"));
      }}>{t.another}</button>}
    </form>
  );
}
