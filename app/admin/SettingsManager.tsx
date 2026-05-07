"use client";

import { FormEvent, useEffect, useState } from "react";

type StripeSettingsForm = {
  mode: "live" | "sandbox";
  livePublishableKey: string;
  liveSecretKey: string;
  liveSecretKeyMasked: string;
  liveWebhookSecret: string;
  liveWebhookSecretMasked: string;
  sandboxPublishableKey: string;
  sandboxSecretKey: string;
  sandboxSecretKeyMasked: string;
  sandboxWebhookSecret: string;
  sandboxWebhookSecretMasked: string;
};

type NotificationSettingsForm = {
  bookingCreatedBcc: string;
  bookingUpdatedBcc: string;
  quoteCreatedBcc: string;
  contactSubmissionBcc: string;
};

export default function SettingsManager() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [stripeStatus, setStripeStatus] = useState("");
  const [notificationStatus, setNotificationStatus] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingStripe, setIsSavingStripe] = useState(false);
  const [isSavingNotifications, setIsSavingNotifications] = useState(false);
  const [stripeSettings, setStripeSettings] = useState<StripeSettingsForm>({
    mode: "live",
    livePublishableKey: "",
    liveSecretKey: "",
    liveSecretKeyMasked: "",
    liveWebhookSecret: "",
    liveWebhookSecretMasked: "",
    sandboxPublishableKey: "",
    sandboxSecretKey: "",
    sandboxSecretKeyMasked: "",
    sandboxWebhookSecret: "",
    sandboxWebhookSecretMasked: "",
  });
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettingsForm>({
    bookingCreatedBcc: "",
    bookingUpdatedBcc: "",
    quoteCreatedBcc: "",
    contactSubmissionBcc: "",
  });

  useEffect(() => {
    let isCancelled = false;

    async function loadSettings() {
      const response = await fetch("/api/admin/settings", { cache: "no-store" });
      const data = (await response.json().catch(() => null)) as {
        passwordUpdatedAt?: string | null;
        stripe?: Partial<StripeSettingsForm>;
        notifications?: Partial<NotificationSettingsForm>;
      } | null;

      if (!isCancelled && response.ok) {
        setUpdatedAt(data?.passwordUpdatedAt || null);
        setStripeSettings((current) => ({
          ...current,
          mode: data?.stripe?.mode === "sandbox" ? "sandbox" : "live",
          livePublishableKey: data?.stripe?.livePublishableKey || "",
          liveSecretKeyMasked: data?.stripe?.liveSecretKeyMasked || "",
          liveWebhookSecretMasked: data?.stripe?.liveWebhookSecretMasked || "",
          sandboxPublishableKey: data?.stripe?.sandboxPublishableKey || "",
          sandboxSecretKeyMasked: data?.stripe?.sandboxSecretKeyMasked || "",
          sandboxWebhookSecretMasked: data?.stripe?.sandboxWebhookSecretMasked || "",
        }));
        setNotificationSettings({
          bookingCreatedBcc: data?.notifications?.bookingCreatedBcc || "",
          bookingUpdatedBcc: data?.notifications?.bookingUpdatedBcc || "",
          quoteCreatedBcc: data?.notifications?.quoteCreatedBcc || "",
          contactSubmissionBcc: data?.notifications?.contactSubmissionBcc || "",
        });
      }
    }

    loadSettings();

    return () => {
      isCancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setStatus("");

    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, confirmPassword }),
    });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    if (response.ok) {
      setPassword("");
      setConfirmPassword("");
      setStatus("Password updated");
      setUpdatedAt(new Date().toISOString());
    } else {
      setStatus(data?.error || "Could not update password");
    }

    setIsSaving(false);
  }

  async function handleStripeSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSavingStripe(true);
    setStripeStatus("");

    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stripe: {
          mode: stripeSettings.mode,
          livePublishableKey: stripeSettings.livePublishableKey,
          liveSecretKey: stripeSettings.liveSecretKey,
          liveWebhookSecret: stripeSettings.liveWebhookSecret,
          sandboxPublishableKey: stripeSettings.sandboxPublishableKey,
          sandboxSecretKey: stripeSettings.sandboxSecretKey,
          sandboxWebhookSecret: stripeSettings.sandboxWebhookSecret,
        },
      }),
    });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    if (response.ok) {
      setStripeStatus("Stripe settings saved");
      setStripeSettings((current) => ({
        ...current,
        liveSecretKey: "",
        liveWebhookSecret: "",
        sandboxSecretKey: "",
        sandboxWebhookSecret: "",
        liveSecretKeyMasked: current.liveSecretKey ? `${current.liveSecretKey.slice(0, 7)}...${current.liveSecretKey.slice(-4)}` : current.liveSecretKeyMasked,
        liveWebhookSecretMasked: current.liveWebhookSecret ? `${current.liveWebhookSecret.slice(0, 7)}...${current.liveWebhookSecret.slice(-4)}` : current.liveWebhookSecretMasked,
        sandboxSecretKeyMasked: current.sandboxSecretKey ? `${current.sandboxSecretKey.slice(0, 7)}...${current.sandboxSecretKey.slice(-4)}` : current.sandboxSecretKeyMasked,
        sandboxWebhookSecretMasked: current.sandboxWebhookSecret ? `${current.sandboxWebhookSecret.slice(0, 7)}...${current.sandboxWebhookSecret.slice(-4)}` : current.sandboxWebhookSecretMasked,
      }));
    } else {
      setStripeStatus(data?.error || "Could not save Stripe settings");
    }

    setIsSavingStripe(false);
  }

  async function handleNotificationSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSavingNotifications(true);
    setNotificationStatus("");

    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notifications: notificationSettings }),
    });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    setNotificationStatus(response.ok ? "Notification settings saved" : data?.error || "Could not save notification settings");
    setIsSavingNotifications(false);
  }

  return (
    <div className="grid max-w-[58rem] gap-5">
      <section className="rounded-[0.75rem] border border-[#E5E7EB] bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
        <h2 className="text-[1.05rem] font-black text-[#071226]">Internal email notifications</h2>
        <p className="mt-2 text-[0.86rem] font-medium leading-6 text-[#586174]">
          Add internal BCC recipients for operational notifications. Use commas, semicolons, or new lines for multiple email addresses.
        </p>

        <form onSubmit={handleNotificationSubmit} className="mt-6 grid gap-4 lg:grid-cols-2">
          {[
            ["bookingCreatedBcc", "New booking created", "BCC these addresses when a paid booking confirmation is sent."],
            ["bookingUpdatedBcc", "Booking updated", "BCC these addresses when a status update email is sent."],
            ["quoteCreatedBcc", "Quote sent", "BCC these addresses when a customer emails themselves a quote."],
            ["contactSubmissionBcc", "Contact form submitted", "BCC these addresses on website contact form submissions."],
          ].map(([key, label, helper]) => (
            <label key={key} className="block">
              <span className="text-[0.82rem] font-black text-[#071226]">{label}</span>
              <textarea
                value={notificationSettings[key as keyof NotificationSettingsForm]}
                onChange={(event) => setNotificationSettings((current) => ({ ...current, [key]: event.target.value }))}
                className="mt-2 h-24 w-full resize-none rounded-[0.6rem] border border-[#E5E7EB] bg-white px-3 py-3 text-[0.86rem] font-semibold text-[#071226] outline-none focus:border-[#FF7900]"
                placeholder="ops@wortelmovers.com, owner@wortelmovers.com"
              />
              <span className="mt-1 block text-[0.74rem] font-medium leading-5 text-[#586174]">{helper}</span>
            </label>
          ))}

          <div className="lg:col-span-2">
            {notificationStatus ? <p className={`mb-3 text-[0.82rem] font-black ${notificationStatus === "Notification settings saved" ? "text-[#16A34A]" : "text-[#BE123C]"}`}>{notificationStatus}</p> : null}
            <button type="submit" disabled={isSavingNotifications} className="h-11 rounded-[0.6rem] bg-[#FF7900] px-5 text-[0.9rem] font-black text-white disabled:opacity-60">
              {isSavingNotifications ? "Saving..." : "Save notification settings"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-[0.75rem] border border-[#E5E7EB] bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
        <h2 className="text-[1.05rem] font-black text-[#071226]">Stripe payments</h2>
        <p className="mt-2 text-[0.86rem] font-medium leading-6 text-[#586174]">
          Switch the integrated card form between live and sandbox credentials. Secret keys are only used server-side.
        </p>

        <form onSubmit={handleStripeSubmit} className="mt-6 grid gap-5">
          <div className="inline-grid w-fit grid-cols-2 rounded-[0.65rem] border border-[#E5E7EB] bg-[#F8FAFC] p-1">
            {(["live", "sandbox"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setStripeSettings((current) => ({ ...current, mode }))}
                className={`h-10 rounded-[0.5rem] px-5 text-[0.82rem] font-black capitalize transition ${stripeSettings.mode === mode ? "bg-[#071226] text-white" : "text-[#586174] hover:bg-white"}`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[0.7rem] border border-[#E5E7EB] bg-[#FBFCFD] p-4">
              <h3 className="text-[0.9rem] font-black text-[#071226]">Live credentials</h3>
              <label className="mt-4 block">
                <span className="text-[0.78rem] font-black text-[#071226]">Publishable key</span>
                <input
                  value={stripeSettings.livePublishableKey}
                  onChange={(event) => setStripeSettings((current) => ({ ...current, livePublishableKey: event.target.value }))}
                  className="mt-2 h-11 w-full rounded-[0.6rem] border border-[#E5E7EB] bg-white px-3 text-[0.84rem] font-semibold text-[#071226] outline-none focus:border-[#FF7900]"
                  placeholder="pk_live_..."
                />
              </label>
              <label className="mt-4 block">
                <span className="text-[0.78rem] font-black text-[#071226]">Secret key</span>
                <input
                  value={stripeSettings.liveSecretKey}
                  onChange={(event) => setStripeSettings((current) => ({ ...current, liveSecretKey: event.target.value }))}
                  type="password"
                  className="mt-2 h-11 w-full rounded-[0.6rem] border border-[#E5E7EB] bg-white px-3 text-[0.84rem] font-semibold text-[#071226] outline-none focus:border-[#FF7900]"
                  placeholder={stripeSettings.liveSecretKeyMasked || "sk_live_..."}
                />
              </label>
              <label className="mt-4 block">
                <span className="text-[0.78rem] font-black text-[#071226]">Webhook signing secret</span>
                <input
                  value={stripeSettings.liveWebhookSecret}
                  onChange={(event) => setStripeSettings((current) => ({ ...current, liveWebhookSecret: event.target.value }))}
                  type="password"
                  className="mt-2 h-11 w-full rounded-[0.6rem] border border-[#E5E7EB] bg-white px-3 text-[0.84rem] font-semibold text-[#071226] outline-none focus:border-[#FF7900]"
                  placeholder={stripeSettings.liveWebhookSecretMasked || "whsec_..."}
                />
              </label>
            </div>

            <div className="rounded-[0.7rem] border border-[#FFB46E] bg-[#FFF7ED] p-4">
              <h3 className="text-[0.9rem] font-black text-[#071226]">Sandbox credentials</h3>
              <label className="mt-4 block">
                <span className="text-[0.78rem] font-black text-[#071226]">Publishable key</span>
                <input
                  value={stripeSettings.sandboxPublishableKey}
                  onChange={(event) => setStripeSettings((current) => ({ ...current, sandboxPublishableKey: event.target.value }))}
                  className="mt-2 h-11 w-full rounded-[0.6rem] border border-[#E5E7EB] bg-white px-3 text-[0.84rem] font-semibold text-[#071226] outline-none focus:border-[#FF7900]"
                  placeholder="pk_test_..."
                />
              </label>
              <label className="mt-4 block">
                <span className="text-[0.78rem] font-black text-[#071226]">Secret key</span>
                <input
                  value={stripeSettings.sandboxSecretKey}
                  onChange={(event) => setStripeSettings((current) => ({ ...current, sandboxSecretKey: event.target.value }))}
                  type="password"
                  className="mt-2 h-11 w-full rounded-[0.6rem] border border-[#E5E7EB] bg-white px-3 text-[0.84rem] font-semibold text-[#071226] outline-none focus:border-[#FF7900]"
                  placeholder={stripeSettings.sandboxSecretKeyMasked || "sk_test_..."}
                />
              </label>
              <label className="mt-4 block">
                <span className="text-[0.78rem] font-black text-[#071226]">Webhook signing secret</span>
                <input
                  value={stripeSettings.sandboxWebhookSecret}
                  onChange={(event) => setStripeSettings((current) => ({ ...current, sandboxWebhookSecret: event.target.value }))}
                  type="password"
                  className="mt-2 h-11 w-full rounded-[0.6rem] border border-[#E5E7EB] bg-white px-3 text-[0.84rem] font-semibold text-[#071226] outline-none focus:border-[#FF7900]"
                  placeholder={stripeSettings.sandboxWebhookSecretMasked || "whsec_..."}
                />
              </label>
            </div>
          </div>

          {stripeStatus ? <p className={`text-[0.82rem] font-black ${stripeStatus === "Stripe settings saved" ? "text-[#16A34A]" : "text-[#BE123C]"}`}>{stripeStatus}</p> : null}
          <button type="submit" disabled={isSavingStripe} className="h-11 w-fit rounded-[0.6rem] bg-[#FF7900] px-5 text-[0.9rem] font-black text-white disabled:opacity-60">
            {isSavingStripe ? "Saving..." : "Save Stripe settings"}
          </button>
        </form>
      </section>

      <section className="max-w-[34rem] rounded-[0.75rem] border border-[#E5E7EB] bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
        <h2 className="text-[1.05rem] font-black text-[#071226]">Dashboard password</h2>
        <p className="mt-2 text-[0.86rem] font-medium leading-6 text-[#586174]">
          Update the password used to access this dashboard. The change applies immediately.
        </p>
        {updatedAt ? <p className="mt-3 text-[0.78rem] font-bold text-[#586174]">Last updated: {new Date(updatedAt).toLocaleString("en-ZA")}</p> : null}

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
          <label className="block">
            <span className="text-[0.82rem] font-black text-[#071226]">New password</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              className="mt-2 h-11 w-full rounded-[0.6rem] border border-[#E5E7EB] bg-white px-3 text-[0.9rem] font-semibold text-[#071226] outline-none focus:border-[#FF7900]"
              autoComplete="new-password"
            />
          </label>
          <label className="block">
            <span className="text-[0.82rem] font-black text-[#071226]">Confirm password</span>
            <input
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              type="password"
              className="mt-2 h-11 w-full rounded-[0.6rem] border border-[#E5E7EB] bg-white px-3 text-[0.9rem] font-semibold text-[#071226] outline-none focus:border-[#FF7900]"
              autoComplete="new-password"
            />
          </label>
          {status ? <p className={`text-[0.82rem] font-black ${status === "Password updated" ? "text-[#16A34A]" : "text-[#BE123C]"}`}>{status}</p> : null}
          <button type="submit" disabled={isSaving} className="h-11 rounded-[0.6rem] bg-[#FF7900] px-4 text-[0.9rem] font-black text-white disabled:opacity-60">
            {isSaving ? "Saving..." : "Update password"}
          </button>
        </form>
      </section>
    </div>
  );
}
