"use client";

import Image from "next/image";
import { FormEvent, useState } from "react";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error || "Could not sign in.");
      setIsSubmitting(false);
      return;
    }

    window.location.reload();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8F8F5] px-4 py-10">
      <form onSubmit={handleSubmit} className="w-full max-w-[26rem] rounded-[1.2rem] border border-[#E6DED2] bg-white p-7 shadow-[0_24px_80px_rgba(15,23,42,0.10)]">
        <Image src="/logo/clipped-logo.png" alt="Wortel Movers" width={180} height={90} className="h-12 w-auto object-contain" priority />
        <h1 className="mt-8 text-[1.75rem] font-black leading-tight text-[#071226]">Admin dashboard</h1>
        <p className="mt-2 text-[0.95rem] font-medium leading-6 text-[#586174]">Enter the dashboard password to manage bookings, quotes, pricing, and customers.</p>
        <label className="mt-6 block">
          <span className="text-[0.82rem] font-black text-[#071226]">Password</span>
          <input
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type="password"
            className="mt-2 h-12 w-full rounded-[0.7rem] border border-[#E6DED2] bg-white px-4 text-[0.95rem] font-semibold text-[#071226] outline-none focus:border-[#FF7900]"
            autoFocus
          />
        </label>
        {error ? <p className="mt-3 rounded-[0.65rem] bg-[#FFF1F2] px-3 py-2 text-[0.84rem] font-bold text-[#BE123C]">{error}</p> : null}
        <button type="submit" disabled={isSubmitting} className="mt-6 h-12 w-full rounded-[0.75rem] bg-[#FF7900] text-[0.95rem] font-black text-white shadow-[0_14px_28px_rgba(255,121,0,0.24)] disabled:opacity-60">
          {isSubmitting ? "Checking..." : "Open Dashboard"}
        </button>
      </form>
    </main>
  );
}
