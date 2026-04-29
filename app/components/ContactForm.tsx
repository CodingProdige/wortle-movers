"use client";

import { FormEvent, useEffect, useState } from "react";

const SUBMITTED_KEY = "wortel-contact-submitted";
const SESSION_ID_KEY = "wortel-contact-session-id";

type SubmitState = "idle" | "submitting" | "success" | "error";

function getCookie(name: string) {
  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith(`${name}=`));

  return cookie ? decodeURIComponent(cookie.split("=").slice(1).join("=")) : "";
}

function setSessionCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; SameSite=Lax`;
}

function markSubmitted() {
  sessionStorage.setItem(SUBMITTED_KEY, "true");
  setSessionCookie(SUBMITTED_KEY, "true");
}

function getSessionId() {
  const existing = getCookie(SESSION_ID_KEY) || sessionStorage.getItem(SESSION_ID_KEY);

  if (existing) {
    sessionStorage.setItem(SESSION_ID_KEY, existing);
    setSessionCookie(SESSION_ID_KEY, existing);
    return existing;
  }

  const sessionId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  sessionStorage.setItem(SESSION_ID_KEY, sessionId);
  setSessionCookie(SESSION_ID_KEY, sessionId);
  return sessionId;
}

export default function ContactForm() {
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    getSessionId();

    if (sessionStorage.getItem(SUBMITTED_KEY) === "true" || getCookie(SUBMITTED_KEY) === "true") {
      setSubmitState("success");
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (sessionStorage.getItem(SUBMITTED_KEY) === "true" || getCookie(SUBMITTED_KEY) === "true") {
      setSubmitState("success");
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const honeypot = String(formData.get("company") || "").trim();

    if (honeypot) {
      markSubmitted();
      setSubmitState("success");
      form.reset();
      return;
    }

    const payload = {
      fullName: String(formData.get("fullName") || "").trim(),
      phone: String(formData.get("phone") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      service: String(formData.get("service") || "").trim(),
      message: String(formData.get("message") || "").trim(),
      sessionId: getSessionId(),
    };

    if (!payload.fullName || !payload.phone || !payload.email || !payload.service) {
      setErrorMessage("Please fill in your name, phone, email, and moving type.");
      setSubmitState("error");
      return;
    }

    setSubmitState("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 409) {
        markSubmitted();
        setSubmitState("success");
        form.reset();
        return;
      }

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || "We could not send your message. Please try again.");
      }

      markSubmitted();
      setSubmitState("success");
      form.reset();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "We could not send your message. Please try again.");
      setSubmitState("error");
    }
  }

  if (submitState === "success") {
    return (
      <div className="mt-6 flex min-h-[29rem] flex-col justify-center rounded-[1.5rem] border border-[#EBDDCB] bg-[#FFFCF6] p-5 text-left shadow-[0_12px_34px_rgba(15,23,42,0.05)] lg:p-8">
        <p className="text-[0.82rem] font-black uppercase tracking-[0.18em] text-[#FF7900]">Message received</p>
        <h3 className="mt-3 text-[1.7rem] font-black leading-8 text-[#071226]">Thank you. We&apos;ll be in touch soon.</h3>
        <p className="mt-4 text-[1rem] font-medium leading-7 text-[#071226]">
          We have your moving request and will get back to you as soon as possible. To keep spam out, this form only accepts one message per browser session.
        </p>
      </div>
    );
  }

  return (
    <form
      className="mt-6 rounded-[1.5rem] border border-[#EBDDCB] bg-[#FFFCF6] p-5 text-left shadow-[0_12px_34px_rgba(15,23,42,0.05)] lg:p-8"
      onSubmit={handleSubmit}
    >
      <h3 className="text-[1.55rem] font-black leading-8 text-[#071226]">Send us a message</h3>
      <p className="mt-2 text-[0.98rem] font-medium leading-6 text-[#071226]">
        Fill out the form and we&apos;ll get back to you as soon as possible.
      </p>

      <input className="hidden" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <input
          className="h-12 rounded-[0.75rem] border border-[#EBDDCB] bg-white px-4 text-[0.95rem] outline-none placeholder:text-[#6B7280]"
          name="fullName"
          placeholder="Full Name"
          autoComplete="name"
        />
        <input
          className="h-12 rounded-[0.75rem] border border-[#EBDDCB] bg-white px-4 text-[0.95rem] outline-none placeholder:text-[#6B7280]"
          name="phone"
          placeholder="Phone Number"
          autoComplete="tel"
        />
      </div>
      <input
        className="mt-3 h-12 w-full rounded-[0.75rem] border border-[#EBDDCB] bg-white px-4 text-[0.95rem] outline-none placeholder:text-[#6B7280]"
        name="email"
        placeholder="Email Address"
        type="email"
        autoComplete="email"
      />
      <select
        className="mt-3 h-12 w-full rounded-[0.75rem] border border-[#EBDDCB] bg-white px-4 text-[0.95rem] text-[#6B7280] outline-none"
        name="service"
        defaultValue=""
      >
        <option value="" disabled>
          What can we help you with?
        </option>
        <option>House Moving</option>
        <option>Office Moving</option>
        <option>Storage Moves</option>
        <option>Furniture Delivery</option>
      </select>
      <textarea
        className="mt-3 h-36 w-full resize-none rounded-[0.75rem] border border-[#EBDDCB] bg-white px-4 py-4 text-[0.95rem] outline-none placeholder:text-[#6B7280]"
        name="message"
        placeholder="Tell us more (optional)"
      />

      {errorMessage ? <p className="mt-3 text-[0.85rem] font-bold text-[#C2410C]">{errorMessage}</p> : null}

      <button
        className="mt-5 inline-flex h-14 w-full items-center justify-center gap-8 rounded-full bg-[#FF7900] px-8 text-[1rem] font-black text-white shadow-[0_16px_34px_rgba(255,121,0,0.24)] transition hover:bg-[#f06f00] disabled:cursor-not-allowed disabled:opacity-70"
        disabled={submitState === "submitting"}
      >
        <span>{submitState === "submitting" ? "Sending..." : "Send Message"}</span>
        <span className="text-[1.8rem] leading-none" aria-hidden="true">
          →
        </span>
      </button>
    </form>
  );
}
