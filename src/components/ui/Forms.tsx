"use client";

import { useId, useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import clsx from "clsx";
import { MagneticButton } from "./Magnetic";

type Status = "idle" | "loading" | "done" | "error";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

export function NewsletterForm({ dark = false, list = "newsletter", cta = "Subscribe" }: { dark?: boolean; list?: "newsletter" | "journals" | "resource"; cta?: string }) {
  const inputId = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [download, setDownload] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const data = await post("/api/newsletter", { email, list });
      if (data?.download) setDownload(data.download);
      setStatus("done");
    } catch (err) {
      setError((err as Error).message);
      setStatus("error");
    }
  };

  if (status === "done" && download) {
    return (
      <div>
        <p className={clsx("flex items-center gap-2 font-semibold", dark ? "text-sage" : "text-sage-deep")}>
          <Check size={18} /> Thank you! We&apos;ve also emailed you the link.
        </p>
        <a href={download} download className="btn btn-primary mt-4 inline-flex">
          Download the journal (PDF) <ArrowRight size={16} aria-hidden />
        </a>
      </div>
    );
  }

  if (status === "done") {
    return (
      <p className={clsx("flex items-center gap-2 font-semibold", dark ? "text-sage" : "text-sage-deep")}>
        <Check size={18} /> {list === "journals" ? "You're on the list. We'll write when the journals launch." : list === "resource" ? "Thank you! The pages are on their way to your inbox." : "You're in. See you in your inbox."}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div className={clsx("flex flex-col gap-1.5 rounded-[26px] border p-1.5 transition-colors focus-within:border-terracotta focus-within:ring-2 focus-within:ring-terracotta/25 min-[420px]:flex-row min-[420px]:items-center min-[420px]:rounded-full", dark ? "border-sand/20 bg-sand/5" : "border-indigo/15 bg-white/70")}>
        <label htmlFor={inputId} className="sr-only">Email address</label>
        <input
          id={inputId}
          autoComplete="email"
          aria-invalid={status === "error" || undefined}
          aria-describedby={status === "error" ? `${inputId}-err` : undefined}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className={clsx("min-w-0 flex-1 bg-transparent px-4 py-2.5 text-[15px] outline-none", dark ? "placeholder:text-text-inverse-subtle" : "placeholder:text-text-subtle")}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="btn btn-sm btn-primary shrink-0 max-[419px]:w-full"
        >
          {status === "loading" ? <Loader2 size={16} className="animate-spin" aria-label="Sending" /> : <>{cta} <ArrowRight size={15} aria-hidden /></>}
        </button>
      </div>
      {status === "error" && (
        <p id={`${inputId}-err`} role="alert" className={clsx("mt-2 text-sm font-semibold", dark ? "text-peach" : "text-terracotta-deep")}>
          {error}
        </p>
      )}
    </form>
  );
}

export function Field({
  label,
  name,
  type = "text",
  required,
  textarea,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  textarea?: boolean;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const cls =
    "peer w-full rounded-2xl border border-indigo/15 bg-white/80 px-4 pb-3 pt-6 text-[15px] text-ink outline-none transition-[border-color,box-shadow] focus:border-terracotta focus:ring-2 focus:ring-terracotta/25";
  return (
    <label className="relative block">
      {textarea ? (
        <textarea name={name} required={required} rows={5} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? " "} className={clsx(cls, "resize-none")} />
      ) : (
        <input name={name} type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? " "} className={cls} />
      )}
      <span className="pointer-events-none absolute left-4 top-2 type-label text-text-subtle">
        {label}
        {required && <span className="text-terracotta"> *</span>}
      </span>
    </label>
  );
}

export function EnquiryForm({ type = "general" }: { type?: "general" | "corporate" }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", quantity: "", message: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      await post("/api/enquiry", { ...form, type });
      setStatus("done");
    } catch (err) {
      setError((err as Error).message);
      setStatus("error");
    }
  };

  if (status === "done") {
    return (
      <div className="rounded-3xl bg-sage/15 p-8 text-center">
        <Check className="mx-auto mb-3 text-sage-deep" size={32} />
        <p className="font-display text-2xl">Thank you, {form.name.split(" ")[0]}.</p>
        <p className="mt-2 text-text-muted">We&apos;ve received your message and will reply within one working day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Your name" name="name" required value={form.name} onChange={set("name")} />
      <Field label="Email" name="email" type="email" required value={form.email} onChange={set("email")} />
      <Field label="Phone / WhatsApp" name="phone" type="tel" value={form.phone} onChange={set("phone")} />
      {type === "corporate" ? (
        <Field label="Company / institution" name="company" value={form.company} onChange={set("company")} />
      ) : (
        <div className="hidden sm:block" />
      )}
      {type === "corporate" && (
        <div className="sm:col-span-2">
          <Field label="Team size or gifting quantity" name="quantity" value={form.quantity} onChange={set("quantity")} />
        </div>
      )}
      <div className="sm:col-span-2">
        <Field label={type === "corporate" ? "What are you looking for?" : "Your message"} name="message" textarea required value={form.message} onChange={set("message")} />
      </div>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <MagneticButton type="submit" disabled={status === "loading"}>
          {status === "loading" ? <Loader2 size={18} className="animate-spin" /> : <>Send enquiry <ArrowRight size={17} /></>}
        </MagneticButton>
        {status === "error" && (
          <p role="alert" className="text-sm font-semibold text-terracotta-deep">
            {error}
          </p>
        )}
      </div>
    </form>
  );
}
