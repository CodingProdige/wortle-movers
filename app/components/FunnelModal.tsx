"use client";

import Image from "next/image";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import * as LucideIcons from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, Stripe } from "@stripe/stripe-js";

import { PHONE_COUNTRY_CODES, sanitizeEmailInput, sanitizePhoneInput } from "@/lib/customer-input";
import { defaultPricingConfig, PricingConfig, PricingOption } from "@/lib/default-pricing";

type MoveType = "home" | "office" | "small" | string;
type Step = "move" | "locations" | "details" | "extras" | "datetime" | "review" | "price" | "payment" | "confirmed" | "quoteSent" | "emailPreview" | "enterpriseForm" | "enterpriseSuccess";
type AddressField = "from" | "to";
type PlaceSuggestion = {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
};
type DistanceEstimate = {
  distanceText: string;
  durationText: string;
  distanceKm: number;
  fuel: {
    estimatedLitres: number;
    estimatedCost: number;
    dieselPricePerLitre: number;
    litresPer100Km: number;
    source: string;
  };
};
type ServiceAreaStatus = {
  supported: boolean;
  serviceArea: string;
  locations: {
    from: {
      supported: boolean;
      formattedAddress: string;
    };
    to: {
      supported: boolean;
      formattedAddress: string;
    };
  };
};
type VehicleAvailability = {
  available: boolean;
  availableVehicles: {
    id: string;
    name: string;
    registration: string;
    remainingMoves: number;
  }[];
  checkedVehicles: number;
  error?: string;
};
type DateAvailability = {
  date: string;
  available: boolean;
  checkedVehicles: number;
  totalRemainingMoves: number;
};
type StripeConfig = {
  mode: "live" | "sandbox";
  publishableKey: string;
};
type StripePaymentState = {
  clientSecret: string;
  paymentIntentId: string;
  publishableKey: string;
  mode: "live" | "sandbox";
  amount: number;
};
type PersistedFunnelState = {
  step: Step;
  moveType: MoveType | null;
  from: string;
  to: string;
  fromPlaceId: string;
  toPlaceId: string;
  homeSize: number | null;
  officeSize: number | null;
  officeEquipmentTypes: number[];
  smallSelected: string[];
  smallItemQuantities: Record<string, number>;
  extraQuantities: Record<string, number>;
  selectedExtras: string[];
  date: string;
  time: string;
  calendarMonth: string;
  customerName: string;
  customerPhoneCountryCode: string;
  customerPhone: string;
  customerEmail: string;
  furthestStepNumberReached: number;
  funnelSessionId: string;
  pricingDisclosureAccepted: boolean;
};
type SelectedAddOn = {
  id: string;
  title: string;
  subtitle: string;
  quantity: number;
  unitLabel: string;
  unitPrice: number;
  total: number;
  kind: "toggle" | "quantity";
};

const VAT_RATE = 0.15;
const SMALL_MOVE_BASE_PRICE = 950;
const WEEKEND_MOVE_SURCHARGE = 1500;
const FUNNEL_SESSION_STORAGE_KEY = "wortel:funnel-session";

const times = ["Morning", "Afternoon", "Evening"];

const stepOrder: Step[] = ["move", "locations", "details", "extras", "datetime", "review", "price"];
const stepLabels: Record<Step, string> = {
  move: "Move type",
  locations: "Locations",
  details: "Details",
  extras: "Extras",
  datetime: "Date & time",
  review: "Review",
  price: "Price",
  payment: "Payment",
  confirmed: "Confirmed",
  quoteSent: "Quote sent",
  emailPreview: "Email preview",
  enterpriseForm: "Enterprise form",
  enterpriseSuccess: "Enterprise request received",
};

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const legacyIconAliases: Record<string, string> = {
  home: "Home",
  building: "Building2",
  box: "Package",
  couch: "Sofa",
  appliance: "Refrigerator",
  desk: "Armchair",
  chair: "Armchair",
  team: "Users",
  pin: "MapPin",
};

const lucideIconMap = LucideIcons as unknown as Record<string, IconComponent | undefined>;

function Icon({ name }: { name?: string }) {
  if (!name) return null;

  const lucideName = legacyIconAliases[name] || name;
  const LucideIcon = lucideIconMap[lucideName];

  if (LucideIcon) {
    return <LucideIcon className="h-full w-full" aria-hidden="true" />;
  }

  if (name === "team") {
    return (
      <svg viewBox="0 0 54 54" fill="none" className="h-full w-full" aria-hidden="true">
        <circle cx="20" cy="20" r="7" stroke="currentColor" strokeWidth="4" />
        <circle cx="36" cy="22" r="6" stroke="currentColor" strokeWidth="4" />
        <path d="M8 44C10 35.5 15 31.5 21 31.5C27 31.5 32 35.5 34 44" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <path d="M30 34C34.8 33.5 40.5 36.7 43 44" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "pin") {
    return (
      <svg viewBox="0 0 54 54" fill="none" className="h-full w-full" aria-hidden="true">
        <path d="M27 49C27 49 43 34.5 43 20.5C43 11.7 35.8 5 27 5C18.2 5 11 11.7 11 20.5C11 34.5 27 49 27 49Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="27" cy="20.5" r="5.5" stroke="currentColor" strokeWidth="4" />
      </svg>
    );
  }

  if (name === "couch") {
    return (
      <svg viewBox="0 0 54 54" fill="none" className="h-full w-full" aria-hidden="true">
        <path d="M15 28V20C15 15.6 18.6 12 23 12H31C35.4 12 39 15.6 39 20V28" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        <path d="M10 26C13.3 26 16 28.7 16 32V35H38V32C38 28.7 40.7 26 44 26V42H10V26Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === "appliance") {
    return (
      <svg viewBox="0 0 54 54" fill="none" className="h-full w-full" aria-hidden="true">
        <rect x="14" y="7" width="26" height="40" rx="4" stroke="currentColor" strokeWidth="4" />
        <path d="M14 22H40M32 14H35M32 30H35" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "desk" || name === "chair") {
    return (
      <svg viewBox="0 0 54 54" fill="none" className="h-full w-full" aria-hidden="true">
        <path d="M10 20H44V28H10V20Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        <path d="M16 28V45M38 28V45M22 36H32" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "building") {
    return (
      <svg viewBox="0 0 54 54" fill="none" className="h-full w-full" aria-hidden="true">
        <path d="M12 47V10H42V47" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        <path d="M20 18H24M30 18H34M20 27H24M30 27H34M20 36H24M30 36H34" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "box") {
    return (
      <svg viewBox="0 0 54 54" fill="none" className="h-full w-full" aria-hidden="true">
        <path d="M8 18L27 8L46 18V39L27 49L8 39V18Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        <path d="M8 18L27 28L46 18M27 28V49" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
      </svg>
    );
  }

  return null;
}

function Progress({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-2">
      {[1, 2, 3, 4, 5, 6, 7].map((step) => (
        <span
          key={step}
          className={`flex h-5 w-5 items-center justify-center rounded-full text-[0.62rem] font-black ${
            step === current ? "bg-[#FF7900] text-white" : step < current ? "bg-[#FFE4CC] text-[#FF7900]" : "bg-[#EEF0F3] text-[#8A93A3]"
          }`}
        >
          {step}
        </span>
      ))}
    </div>
  );
}

function Money({ value }: { value: number }) {
  return <>R{value.toLocaleString("en-ZA")}</>;
}

function pluralizeUnitLabel(unit: string, quantity: number) {
  if (quantity === 1) return unit;
  if (unit.endsWith("s")) return unit;
  if (unit.endsWith("x")) return `${unit}es`;
  return `${unit}s`;
}

function quantityLabel(quantity: number, unit: string) {
  return `${quantity} ${pluralizeUnitLabel(unit || "item", quantity)}`;
}

function formatCalendarDay(dateText: string) {
  const date = new Date(`${dateText}T00:00:00`);
  return {
    weekday: date.toLocaleDateString("en-ZA", { weekday: "short" }),
    day: date.toLocaleDateString("en-ZA", { day: "2-digit" }),
    month: date.toLocaleDateString("en-ZA", { month: "short" }),
  };
}

function isWeekendDate(dateText: string) {
  if (!dateText) return false;
  const day = new Date(`${dateText}T00:00:00`).getDay();
  return day === 0 || day === 6;
}

function todayDateText() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateTextFromParts(year: number, monthIndex: number, day: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function monthStartText(monthText: string) {
  return `${monthText}-01`;
}

function addMonths(monthText: string, change: number) {
  const [year, month] = monthText.split("-").map(Number);
  const date = new Date(year, month - 1 + change, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(monthText: string) {
  const [year, month] = monthText.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-ZA", { month: "long", year: "numeric" });
}

function calendarCells(monthText: string) {
  const [year, month] = monthText.split("-").map(Number);
  const monthIndex = month - 1;
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingBlankCount = firstDay.getDay();

  return [
    ...Array.from({ length: leadingBlankCount }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => dateTextFromParts(year, monthIndex, index + 1)),
  ];
}

const timeSlotRanges: Record<string, { label: string; start: number; end: number }> = {
  Morning: { label: "8am - 12pm", start: 8 * 60, end: 12 * 60 },
  Afternoon: { label: "12pm - 4pm", start: 12 * 60, end: 16 * 60 },
  Evening: { label: "4pm - 7pm", start: 16 * 60, end: 19 * 60 },
};

function isTimeSlotAvailableForDate(dateText: string, slot: string) {
  if (dateText !== todayDateText()) return true;
  const range = timeSlotRanges[slot];
  if (!range) return true;
  const now = new Date();
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  return minutesNow < range.start;
}

function readPersistedFunnelState() {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(FUNNEL_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedFunnelState>;
    if (!parsed || typeof parsed !== "object" || !parsed.step || ["confirmed", "quoteSent", "enterpriseSuccess"].includes(parsed.step)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function clearPersistedFunnelState() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(FUNNEL_SESSION_STORAGE_KEY);
}

function StripePaymentForm({
  amount,
  mode,
  onPaid,
  disabled,
}: {
  amount: number;
  mode: "live" | "sandbox";
  disabled: boolean;
  onPaid: (paymentIntentId: string) => Promise<void>;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!stripe || !elements) {
      setError("Stripe is still loading. Please try again.");
      return;
    }

    setIsProcessing(true);
    setError("");

    const result = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
    });

    if (result.error) {
      setError(result.error.message || "Payment could not be completed.");
      setIsProcessing(false);
      return;
    }

    if (result.paymentIntent?.status === "succeeded") {
      await onPaid(result.paymentIntent.id);
      setIsProcessing(false);
      return;
    }

    setError(`Payment status: ${result.paymentIntent?.status || "unknown"}.`);
    setIsProcessing(false);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5">
      <div className="rounded-[0.75rem] border border-[#EBDDCB] bg-[#FBFCFD] p-4">
        <PaymentElement />
      </div>
      {mode === "sandbox" ? (
        <p className="mt-3 rounded-[0.65rem] bg-[#FFF7ED] px-3 py-2 text-[0.78rem] font-bold text-[#C2410C]">
          Sandbox mode. You can use Stripe test card 4242 4242 4242 4242 with any future expiry and CVC.
        </p>
      ) : null}
      {error ? <p className="mt-3 rounded-[0.65rem] bg-[#FFF1F2] px-3 py-2 text-[0.78rem] font-bold text-[#BE123C]">{error}</p> : null}
      <button
        type="submit"
        className="mt-5 h-12 w-full rounded-[0.65rem] bg-[#FF7900] px-6 text-[1rem] font-black text-white disabled:cursor-not-allowed disabled:opacity-45"
        disabled={!stripe || !elements || disabled || isProcessing}
      >
        {isProcessing ? "Processing..." : <>Pay <Money value={amount} /></>}
      </button>
    </form>
  );
}

async function readJsonResponse<T>(response: Response, fallbackError: string) {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    throw new Error(fallbackError);
  }

  return (await response.json()) as T & { error?: string };
}

export default function FunnelModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<Step>("move");
  const [moveType, setMoveType] = useState<MoveType | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [fromPlaceId, setFromPlaceId] = useState("");
  const [toPlaceId, setToPlaceId] = useState("");
  const [activeAddressField, setActiveAddressField] = useState<AddressField | null>(null);
  const [placeSuggestions, setPlaceSuggestions] = useState<PlaceSuggestion[]>([]);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [distanceEstimate, setDistanceEstimate] = useState<DistanceEstimate | null>(null);
  const [isLoadingDistance, setIsLoadingDistance] = useState(false);
  const [distanceError, setDistanceError] = useState("");
  const [serviceAreaStatus, setServiceAreaStatus] = useState<ServiceAreaStatus | null>(null);
  const [isCheckingServiceArea, setIsCheckingServiceArea] = useState(false);
  const [serviceAreaError, setServiceAreaError] = useState("");
  const [mapsSessionToken, setMapsSessionToken] = useState("");
  const [homeSize, setHomeSize] = useState<number | null>(null);
  const [officeSize, setOfficeSize] = useState<number | null>(null);
  const [officeEquipmentTypes, setOfficeEquipmentTypes] = useState<number[]>([]);
  const [smallSelected, setSmallSelected] = useState<string[]>([]);
  const [smallItemQuantities, setSmallItemQuantities] = useState<Record<string, number>>({});
  const [extraQuantities, setExtraQuantities] = useState<Record<string, number>>({});
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("Morning");
  const [calendarMonth, setCalendarMonth] = useState(todayDateText().slice(0, 7));
  const [availability, setAvailability] = useState<VehicleAvailability | null>(null);
  const [dateAvailability, setDateAvailability] = useState<DateAvailability[]>([]);
  const [isLoadingDateAvailability, setIsLoadingDateAvailability] = useState(false);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhoneCountryCode, setCustomerPhoneCountryCode] = useState("+27");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [funnelError, setFunnelError] = useState("");
  const [isSavingFunnel, setIsSavingFunnel] = useState(false);
  const [funnelSessionId, setFunnelSessionId] = useState("");
  const [furthestStepNumberReached, setFurthestStepNumberReached] = useState(1);
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(false);
  const [enterpriseName, setEnterpriseName] = useState("");
  const [enterprisePhoneCountryCode, setEnterprisePhoneCountryCode] = useState("+27");
  const [enterprisePhone, setEnterprisePhone] = useState("");
  const [enterpriseEmail, setEnterpriseEmail] = useState("");
  const [enterpriseMessage, setEnterpriseMessage] = useState("Enterprise office move");
  const [pricingConfig, setPricingConfig] = useState<PricingConfig>(defaultPricingConfig);
  const [stripeConfig, setStripeConfig] = useState<StripeConfig | null>(null);
  const [stripePromise, setStripePromise] = useState<Promise<Stripe | null> | null>(null);
  const [stripePayment, setStripePayment] = useState<StripePaymentState | null>(null);
  const [isStartingPayment, setIsStartingPayment] = useState(false);
  const [pricingDisclosureAccepted, setPricingDisclosureAccepted] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    async function loadPricingConfig() {
      const response = await fetch("/api/pricing", { cache: "no-store" }).catch(() => null);
      const data = response && response.ok ? ((await response.json().catch(() => null)) as PricingConfig | null) : null;

      if (!isCancelled && data?.flows) {
        setPricingConfig(data);
      }
    }

    loadPricingConfig();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;

    async function loadStripeConfig() {
      const response = await fetch("/api/stripe/config", { cache: "no-store" }).catch(() => null);
      const data = response && response.ok ? ((await response.json().catch(() => null)) as StripeConfig | null) : null;

      if (!isCancelled && data?.publishableKey) {
        setStripeConfig(data);
        setStripePromise(loadStripe(data.publishableKey));
      }
    }

    loadStripeConfig();

    return () => {
      isCancelled = true;
    };
  }, []);

  function applyPersistedFunnelState(saved: Partial<PersistedFunnelState>) {
    setIsOpen(true);
    setStep(saved.step || "move");
    setMoveType(saved.moveType || null);
    setFrom(saved.from || "");
    setTo(saved.to || "");
    setFromPlaceId(saved.fromPlaceId || "");
    setToPlaceId(saved.toPlaceId || "");
    setHomeSize(typeof saved.homeSize === "number" ? saved.homeSize : null);
    setOfficeSize(typeof saved.officeSize === "number" ? saved.officeSize : null);
    setOfficeEquipmentTypes(Array.isArray(saved.officeEquipmentTypes) ? saved.officeEquipmentTypes : []);
    setSmallSelected(Array.isArray(saved.smallSelected) ? saved.smallSelected : []);
    setSmallItemQuantities(saved.smallItemQuantities || {});
    setExtraQuantities(saved.extraQuantities || {});
    setSelectedExtras(Array.isArray(saved.selectedExtras) ? saved.selectedExtras : []);
    setDate(saved.date || "");
    setTime(saved.time || "Morning");
    setCalendarMonth(saved.calendarMonth || saved.date?.slice(0, 7) || todayDateText().slice(0, 7));
    setAvailability(null);
    setAvailabilityError("");
    setCustomerName(saved.customerName || "");
    setCustomerPhoneCountryCode(saved.customerPhoneCountryCode || "+27");
    setCustomerPhone(saved.customerPhone || "");
    setCustomerEmail(sanitizeEmailInput(saved.customerEmail || ""));
    setFunnelError("");
    setFurthestStepNumberReached(saved.furthestStepNumberReached || 1);
    setStripePayment(null);
    setPricingDisclosureAccepted(Boolean(saved.pricingDisclosureAccepted));
    setFunnelSessionId(saved.funnelSessionId || (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`));
  }

  function startFreshFunnelSession() {
    clearPersistedFunnelState();
    setIsOpen(true);
    setStep("move");
    setMoveType(null);
    setFrom("");
    setTo("");
    setFromPlaceId("");
    setToPlaceId("");
    setHomeSize(null);
    setOfficeSize(null);
    setOfficeEquipmentTypes([]);
    setSmallSelected([]);
    setSmallItemQuantities({});
    setExtraQuantities({});
    setSelectedExtras([]);
    setIsBreakdownOpen(false);
    setDate("");
    setTime("Morning");
    setCalendarMonth(todayDateText().slice(0, 7));
    setAvailability(null);
    setAvailabilityError("");
    setCustomerName("");
    setCustomerPhoneCountryCode("+27");
    setCustomerPhone("");
    setCustomerEmail("");
    setFunnelError("");
    setFurthestStepNumberReached(1);
    setStripePayment(null);
    setPricingDisclosureAccepted(false);
    setFunnelSessionId(typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
  }

  function openFunnelModal() {
    const saved = readPersistedFunnelState();

    if (saved) {
      applyPersistedFunnelState(saved);
      return;
    }

    startFreshFunnelSession();
  }

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      const element = target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
      const trigger = element?.closest("[data-quote-trigger]");

      if (trigger) {
        event.preventDefault();
        openFunnelModal();
      }
    };

    const handleOpenEvent = () => openFunnelModal();

    document.addEventListener("click", handleClick);
    window.addEventListener("wortel:open-quote", handleOpenEvent);

    return () => {
      document.removeEventListener("click", handleClick);
      window.removeEventListener("wortel:open-quote", handleOpenEvent);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("quote") !== "open") {
      return;
    }

    openFunnelModal();
    params.delete("quote");

    const nextQuery = params.toString();
    const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ""}${window.location.hash}`;
    window.history.replaceState({}, "", nextUrl);
  }, []);

  useEffect(() => {
    setMapsSessionToken(typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
    setFunnelSessionId(typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  const homeSizes = useMemo(
    () =>
      (pricingConfig.flows.find((flow) => flow.id === "home")?.steps.find((step) => step.id === "home-size")?.options || []).map((option) => ({
        id: option.id,
        title: option.title,
        subtitle: option.subtitle || option.description || "",
        price: option.price || 0,
        icon: option.icon,
      })),
    [pricingConfig],
  );
  const officeSizes = useMemo(
    () =>
      (pricingConfig.flows.find((flow) => flow.id === "office")?.steps.find((step) => step.id === "office-size")?.options || []).map((option) => ({
        id: option.id,
        title: option.title,
        label: option.subtitle || option.description || "",
        subtitle: option.customQuote ? "Custom quote required" : option.description,
        price: option.customQuote ? null : option.price,
        image: option.image || "/carrots/enterprise-office.png",
        icon: option.icon,
      })),
    [pricingConfig],
  );
  const officeEquipment = useMemo(
    () =>
      (pricingConfig.flows.find((flow) => flow.id === "office")?.steps.find((step) => step.id === "equipment")?.options || []).map((option) => ({
        id: option.id,
        title: option.title,
        description: option.description || option.subtitle || "",
        price: option.price || 0,
        image: option.image || "/carrots/standard-equipment.png",
        icon: option.icon,
        tone: option.tone || "orange",
      })),
    [pricingConfig],
  );
  const smallItemOptions = useMemo(
    () => pricingConfig.flows.find((flow) => flow.id === "small")?.steps.find((step) => step.id === "items")?.options || [],
    [pricingConfig],
  );
  const customFlowOptions = useMemo(() => {
    if (!moveType || ["home", "office", "small"].includes(moveType)) return [];
    return pricingConfig.flows.find((flow) => flow.id === moveType)?.steps[0]?.options || [];
  }, [moveType, pricingConfig]);
  const smallToggleOptions = smallItemOptions.filter((option) => !option.quantity);
  const smallQuantityOptions = smallItemOptions.filter((option) => option.quantity);
  const customToggleOptions = customFlowOptions.filter((option) => !option.quantity);
  const customQuantityOptions = customFlowOptions.filter((option) => option.quantity);
  const smallQuantityTotal = [...smallQuantityOptions, ...customQuantityOptions].reduce((total, item) => total + (smallItemQuantities[item.id] || 0) * (item.price || 0), 0);
  const smallQuantityCount = [...smallQuantityOptions, ...customQuantityOptions].reduce((total, item) => total + (smallItemQuantities[item.id] || 0), 0);
  const smallSelectedCount = smallSelected.length + smallQuantityCount;
  const smallQuantityReview = [...smallQuantityOptions, ...customQuantityOptions]
    .filter((item) => (smallItemQuantities[item.id] || 0) > 0)
    .map((item) => {
      const quantity = smallItemQuantities[item.id] || 0;
      const unitLabel = item.unitLabel || item.title.toLowerCase();
      return `${quantity} ${unitLabel}${quantity === 1 ? "" : "s"}`;
    });
  const smallItems = smallItemOptions.map((option) => option.title);
  const activeExtrasOptions = (pricingConfig.extras?.length ? pricingConfig.extras : defaultPricingConfig.extras) as PricingOption[];
  const quantityExtras = activeExtrasOptions.filter((option) => option.quantity);
  const extras = activeExtrasOptions.filter((option) => !option.quantity).map((option) => ({ id: option.id, title: option.title, price: option.price || 0 }));
  const availableMoveTypes = useMemo(
    () =>
      pricingConfig.flows.map((flow) => {
        return {
          id: flow.id,
          title: flow.title,
          description: flow.description,
          icon: flow.icon,
        };
      }),
    [pricingConfig],
  );

  const currentStepNumber = stepOrder.includes(step) ? stepOrder.indexOf(step) + 1 : step === "enterpriseForm" || step === "enterpriseSuccess" ? 3 : step === "payment" || step === "quoteSent" ? 7 : 7;
  const moveLabel = availableMoveTypes.find((item) => item.id === moveType)?.title || "Not selected";
  const hasMoveType = moveType !== null;
  const hasRequiredDetails =
    moveType === "home"
      ? homeSize !== null
      : moveType === "office"
        ? officeSize !== null && (officeSizes[officeSize]?.price === null || officeEquipmentTypes.length > 0)
        : moveType === "small"
          ? smallSelectedCount > 0
          : customFlowOptions.length > 0 ? smallSelectedCount > 0 : false;
  const isEnterprise = moveType === "office" && officeSize !== null && officeSizes[officeSize]?.price === null;
  const quantityExtrasTotal = quantityExtras.reduce((total, item) => total + (extraQuantities[item.id] || 0) * (item.price || 0), 0);
  const extrasTotal = selectedExtras.reduce((total, title) => total + (extras.find((item) => item.title === title)?.price || 0), 0) + quantityExtrasTotal;
  const selectedExtraDetails: SelectedAddOn[] = [
    ...activeExtrasOptions
      .filter((item) => !item.quantity && selectedExtras.includes(item.title))
      .map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.subtitle || item.description || "",
        quantity: 1,
        unitLabel: "add-on",
        unitPrice: item.price || 0,
        total: item.price || 0,
        kind: "toggle" as const,
      })),
    ...quantityExtras
      .filter((item) => (extraQuantities[item.id] || 0) > 0)
      .map((item) => {
        const quantity = extraQuantities[item.id] || 0;
        const unitLabel = item.unitLabel || "item";
        const unitPrice = item.price || 0;

        return {
          id: item.id,
          title: item.title,
          subtitle: item.subtitle || item.description || "",
          quantity,
          unitLabel,
          unitPrice,
          total: quantity * unitPrice,
          kind: "quantity" as const,
        };
      }),
  ];
  const selectedExtraBreakdownItems = selectedExtraDetails.map((item) => ({
    label: `Extra: ${item.title}`,
    detail:
      item.kind === "quantity"
        ? `${quantityLabel(item.quantity, item.unitLabel)} at R${item.unitPrice.toLocaleString("en-ZA")} each`
        : item.subtitle || "Selected add-on",
    amount: item.total,
  }));
  const extrasBreakdownDetail = selectedExtraDetails
    .map((item) =>
      item.kind === "quantity"
        ? `${item.title}: ${quantityLabel(item.quantity, item.unitLabel)} at R${item.unitPrice.toLocaleString("en-ZA")} each`
        : `${item.title}${item.subtitle ? `: ${item.subtitle}` : ""}`,
    )
    .join("; ");
  const extrasReview = selectedExtraDetails.map((item) =>
    item.kind === "quantity"
      ? `${item.title}: ${quantityLabel(item.quantity, item.unitLabel)}`
      : item.title,
  );
  const extrasSummary = selectedExtraDetails.length
    ? `${selectedExtraDetails.length} extra${selectedExtraDetails.length === 1 ? "" : "s"} selected`
    : "No extras added";
  const moveBasePrice = useMemo(() => {
    if (moveType === "office") {
      if (officeSize === null) {
        return 0;
      }

      const officeBasePrice = officeSizes[officeSize]?.price;

      if (officeBasePrice === null) {
        return 0;
      }

      return officeBasePrice;
    }

    if (moveType === "small") {
      return smallSelectedCount > 0 ? SMALL_MOVE_BASE_PRICE + smallQuantityTotal : 0;
    }

    if (moveType && customFlowOptions.length > 0) {
      const toggleTotal = smallSelected.reduce((total, title) => total + (customToggleOptions.find((item) => item.title === title)?.price || 0), 0);
      return toggleTotal + smallQuantityTotal;
    }

    if (moveType === "home" && homeSize !== null) {
      return homeSizes[homeSize]?.price || 0;
    }

    return 0;
  }, [customFlowOptions.length, customToggleOptions, homeSize, homeSizes, moveType, officeSize, officeSizes, smallQuantityTotal, smallSelected, smallSelectedCount]);
  const equipmentTotal = moveType === "office" ? officeEquipmentTypes.reduce((total, index) => total + (officeEquipment[index]?.price || 0), 0) : 0;
  const basePrice = moveBasePrice + equipmentTotal;
  const fuelTotal = distanceEstimate?.fuel.estimatedCost || 0;
  const weekendSurcharge = isWeekendDate(date) ? WEEKEND_MOVE_SURCHARGE : 0;
  const subtotal = basePrice + extrasTotal + fuelTotal + weekendSurcharge;
  const vatAmount = Math.round(subtotal * VAT_RATE);
  const price = subtotal + vatAmount;
  const livePrice = price;
  const hasLivePrice = livePrice > 0;
  const livePriceLabel = hasLivePrice ? "Estimated incl. VAT" : step === "move" ? "Choose move type" : "Choose details";
  const movePriceLabel = moveType === "home" && homeSize !== null ? homeSizes[homeSize].title : moveType === "office" && officeSize !== null ? officeSizes[officeSize].title : moveType === "small" || (moveType && customFlowOptions.length > 0) ? moveLabel : "Move type";
  const movePriceDetail = moveType === "home" && homeSize !== null ? homeSizes[homeSize].subtitle : moveType === "office" && officeSize !== null ? officeSizes[officeSize].label : moveType === "small" || (moveType && customFlowOptions.length > 0) ? `${smallSelectedCount} selected` : "Not selected";
  const equipmentLabel = moveType === "office" ? `${officeEquipmentTypes.map((index) => officeEquipment[index]?.title).filter(Boolean).join(", ") || "No"} Equipment` : "Standard Items";
  const paidBreakdownItems = [
    ...(moveBasePrice > 0 ? [{ label: movePriceLabel, detail: movePriceDetail, amount: moveBasePrice }] : []),
    ...(moveType === "office" && equipmentTotal > 0 ? [{ label: equipmentLabel, detail: "Equipment", amount: equipmentTotal }] : []),
    ...(fuelTotal > 0 ? [{ label: "Fuel estimate", detail: distanceEstimate?.distanceText || "Route distance", amount: fuelTotal }] : []),
    ...(extrasTotal > 0 ? [{ label: "Extras", detail: extrasBreakdownDetail || extrasSummary, amount: extrasTotal }] : []),
    ...(weekendSurcharge > 0 ? [{ label: "Weekend move fee", detail: "Saturday and Sunday moves incur an extra scheduling fee.", amount: weekendSurcharge }] : []),
    ...(vatAmount > 0 ? [{ label: "VAT", detail: "15%", amount: vatAmount }] : []),
  ];
  const extraBreakdownList = selectedExtraDetails.map((extra) => ({
    id: extra.id,
    title: extra.title,
    detail: extra.kind === "quantity" ? `${quantityLabel(extra.quantity, extra.unitLabel)} at R${extra.unitPrice.toLocaleString("en-ZA")} each` : extra.subtitle || "Selected add-on",
    amount: extra.total,
  }));
  const activeAddressValue = activeAddressField === "from" ? from : activeAddressField === "to" ? to : "";
  const locationsAreFilled = from.trim().length >= 3 && to.trim().length >= 3;
  const locationsHaveSelectedPlaces = Boolean(fromPlaceId && toPlaceId);
  const needsPlaceSelection = locationsAreFilled && !locationsHaveSelectedPlaces;
  const isUnsupportedRoute = locationsHaveSelectedPlaces && serviceAreaStatus?.supported === false;
  const sanitizedCustomerPhone = sanitizePhoneInput(customerPhoneCountryCode, customerPhone);
  const sanitizedCustomerEmail = sanitizeEmailInput(customerEmail);
  const hasCustomerDetails = customerName.trim().length > 1 && sanitizedCustomerPhone.length > 8 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sanitizedCustomerEmail);
  const requiresLargeHeavyVehicle =
    (moveType === "home" && homeSize !== null && homeSize >= 3) ||
    (moveType === "office" && officeSize !== null && officeSize >= 2) ||
    (moveType === "office" && officeEquipmentTypes.includes(2)) ||
    (moveType === "small" &&
      (smallSelected.includes("Heavy") ||
        smallSelected.includes("Oversized or heavy item") ||
        smallItemOptions.some((item) => ["Heavy", "Oversized or heavy item"].includes(item.title) && (smallItemQuantities[item.id] || 0) > 0)));
  const dateAvailabilityByDate = useMemo(() => new Map(dateAvailability.map((item) => [item.date, item])), [dateAvailability]);
  const visibleCalendarCells = useMemo(() => calendarCells(calendarMonth), [calendarMonth]);
  const currentMonthText = todayDateText().slice(0, 7);
  const selectedVehicle = availability?.availableVehicles?.[0] || null;
  const hasSelectedTimeAvailability = Boolean(date && time && isTimeSlotAvailableForDate(date, time));
  const hasVehicleAvailability = Boolean(date && time && availability?.available && selectedVehicle && hasSelectedTimeAvailability);

  const selectedOptions = {
    moveType: moveLabel,
    moveSize: movePriceLabel,
    moveDetail: movePriceDetail,
    homeSize: moveType === "home" && homeSize !== null ? homeSizes[homeSize].title : "",
    officeSize: moveType === "office" && officeSize !== null ? officeSizes[officeSize].title : "",
    officeEquipment: moveType === "office" ? officeEquipmentTypes.map((index) => officeEquipment[index]?.title).filter(Boolean) : [],
    smallItems: moveType === "small" || customFlowOptions.length > 0 ? [...smallSelected, ...smallQuantityReview] : [],
    smallItemQuantities,
    extras: extrasReview,
    extraDetails: selectedExtraDetails,
    extraQuantities,
  };

  function buildFunnelPayload(type: "progress" | "quote" | "booking" | "quote-email", payment?: Record<string, unknown>) {
    return {
      type,
      sessionId: funnelSessionId,
      currentStep: stepLabels[step],
      currentStepNumber,
      furthestStep: stepLabels[stepOrder[Math.min(furthestStepNumberReached, stepOrder.length) - 1] || step] || stepLabels[step],
      furthestStepNumber: furthestStepNumberReached,
      customer: {
        fullName: customerName,
        phone: sanitizedCustomerPhone,
        email: sanitizedCustomerEmail,
      },
      quote: {
        moveType: moveLabel,
        moveSize: movePriceLabel,
        moveDetail: movePriceDetail,
        equipment: selectedOptions.officeEquipment,
        selectedOptions,
        breakdown: paidBreakdownItems,
        extras: extrasReview,
        date,
        time,
        subtotal,
        vat: vatAmount,
        total: price,
        basePrice,
        extrasTotal,
        fuelTotal,
        weekendSurcharge,
      },
      route: {
        from,
        to,
        distanceText: distanceEstimate?.distanceText || "",
        durationText: distanceEstimate?.durationText || "",
        distanceKm: distanceEstimate?.distanceKm || 0,
        fuelEstimate: distanceEstimate?.fuel.estimatedCost || 0,
        fuelIncludedInTotal: fuelTotal,
      },
      vehicle: selectedVehicle
        ? {
            id: selectedVehicle.id,
            name: selectedVehicle.name,
            registration: selectedVehicle.registration,
          }
        : null,
      payment: payment || null,
    };
  }

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setFurthestStepNumberReached((value) => Math.max(value, currentStepNumber));
  }, [currentStepNumber, isOpen]);

  useEffect(() => {
    if (!isOpen || !funnelSessionId) {
      return;
    }

    if (["confirmed", "quoteSent", "enterpriseSuccess"].includes(step)) {
      return;
    }

    const persistedState: PersistedFunnelState = {
      step,
      moveType,
      from,
      to,
      fromPlaceId,
      toPlaceId,
      homeSize,
      officeSize,
      officeEquipmentTypes,
      smallSelected,
      smallItemQuantities,
      extraQuantities,
      selectedExtras,
      date,
      time,
      calendarMonth,
      customerName,
      customerPhoneCountryCode,
      customerPhone,
      customerEmail: sanitizedCustomerEmail,
      furthestStepNumberReached,
      funnelSessionId,
      pricingDisclosureAccepted,
    };

    window.sessionStorage.setItem(FUNNEL_SESSION_STORAGE_KEY, JSON.stringify(persistedState));
  }, [
    calendarMonth,
    customerEmail,
    customerName,
    customerPhone,
    customerPhoneCountryCode,
    date,
    extraQuantities,
    from,
    fromPlaceId,
    funnelSessionId,
    furthestStepNumberReached,
    homeSize,
    isOpen,
    moveType,
    officeEquipmentTypes,
    officeSize,
    pricingDisclosureAccepted,
    selectedExtras,
    smallItemQuantities,
    smallSelected,
    step,
    time,
    to,
    toPlaceId,
  ]);

  useEffect(() => {
    if (!isOpen || !funnelSessionId) {
      return;
    }

    const timeout = window.setTimeout(() => {
      fetch("/api/funnel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildFunnelPayload("progress")),
      }).catch(() => undefined);
    }, 650);

    return () => window.clearTimeout(timeout);
  }, [
    basePrice,
    customerEmail,
    customerName,
    customerPhone,
    customerPhoneCountryCode,
    date,
    distanceEstimate,
    extraQuantities,
    extrasTotal,
    from,
    fuelTotal,
    funnelSessionId,
    furthestStepNumberReached,
    homeSize,
    isOpen,
    moveLabel,
    movePriceDetail,
    movePriceLabel,
    moveType,
    officeEquipmentTypes,
    officeSize,
    price,
    selectedExtras,
    selectedVehicle,
    smallItemQuantities,
    smallSelected,
    step,
    subtotal,
    time,
    to,
    vatAmount,
  ]);

  useEffect(() => {
    if (step === "payment" && hasCustomerDetails && price > 0) {
      startStripePayment();
    }
  }, [step, hasCustomerDetails, price, stripeConfig?.publishableKey]);

  useEffect(() => {
    if (step !== "locations" || !activeAddressField || activeAddressValue.trim().length < 3) {
      setPlaceSuggestions([]);
      setIsLoadingSuggestions(false);
      return;
    }

    let isCancelled = false;
    const timeout = window.setTimeout(async () => {
      setIsLoadingSuggestions(true);

      try {
        const params = new URLSearchParams({
          input: activeAddressValue,
          sessionToken: mapsSessionToken,
        });
        const response = await fetch(`/api/maps/autocomplete?${params.toString()}`);
        const data = (await response.json()) as { suggestions?: PlaceSuggestion[]; error?: string };

        if (!response.ok) {
          throw new Error(data.error || "Could not load address suggestions.");
        }

        if (!isCancelled) {
          setPlaceSuggestions(data.suggestions || []);
        }
      } catch (error) {
        if (!isCancelled) {
          setPlaceSuggestions([]);
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingSuggestions(false);
        }
      }
    }, 260);

    return () => {
      isCancelled = true;
      window.clearTimeout(timeout);
    };
  }, [activeAddressField, activeAddressValue, mapsSessionToken, step]);

  useEffect(() => {
    if (!locationsHaveSelectedPlaces) {
      setDistanceEstimate(null);
      setDistanceError("");
      setIsLoadingDistance(false);
      return;
    }

    let isCancelled = false;

    async function fetchDistance() {
      setIsLoadingDistance(true);
      setDistanceError("");

      try {
        const params = new URLSearchParams({
          originPlaceId: fromPlaceId,
          destinationPlaceId: toPlaceId,
          originText: from,
          destinationText: to,
        });
        const response = await fetch(`/api/maps/distance?${params.toString()}`);
        const data = await readJsonResponse<DistanceEstimate>(response, "Could not calculate distance. Please try again.");

        if (!response.ok) {
          throw new Error(data.error || "Could not calculate distance.");
        }

        if (!isCancelled) {
          setDistanceEstimate(data);
        }
      } catch (error) {
        if (!isCancelled) {
          setDistanceEstimate(null);
          setDistanceError(error instanceof Error ? error.message : "Could not calculate distance.");
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingDistance(false);
        }
      }
    }

    fetchDistance();

    return () => {
      isCancelled = true;
    };
  }, [from, fromPlaceId, locationsHaveSelectedPlaces, to, toPlaceId]);

  useEffect(() => {
    if (step !== "datetime" || !moveType) {
      setDateAvailability([]);
      setIsLoadingDateAvailability(false);
      return;
    }

    let isCancelled = false;

    async function checkDateAvailability() {
      setIsLoadingDateAvailability(true);

      try {
        const [year, month] = calendarMonth.split("-").map(Number);
        const daysInMonth = new Date(year, month, 0).getDate();
        const params = new URLSearchParams({
          start: monthStartText(calendarMonth),
          days: String(daysInMonth),
          moveType: moveType || "",
          largeHeavy: String(requiresLargeHeavyVehicle),
        });
        const response = await fetch(`/api/availability?${params.toString()}`);
        const data = (await response.json()) as { dates?: DateAvailability[]; error?: string };

        if (!response.ok) {
          throw new Error(data.error || "Could not check date availability.");
        }

        if (!isCancelled) {
          setDateAvailability(data.dates || []);
        }
      } catch {
        if (!isCancelled) {
          setDateAvailability([]);
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingDateAvailability(false);
        }
      }
    }

    checkDateAvailability();

    return () => {
      isCancelled = true;
    };
  }, [calendarMonth, moveType, requiresLargeHeavyVehicle, step]);

  useEffect(() => {
    if (step !== "datetime" || !date || !moveType) {
      setAvailability(null);
      setAvailabilityError("");
      setIsCheckingAvailability(false);
      return;
    }

    if (date < todayDateText()) {
      setAvailability(null);
      setAvailabilityError("Past dates cannot be selected.");
      setIsCheckingAvailability(false);
      return;
    }

    let isCancelled = false;

    async function checkAvailability() {
      setIsCheckingAvailability(true);
      setAvailabilityError("");

      try {
        const params = new URLSearchParams({
          date,
          moveType: moveType || "",
          largeHeavy: String(requiresLargeHeavyVehicle),
        });
        const response = await fetch(`/api/availability?${params.toString()}`);
        const data = (await response.json()) as VehicleAvailability;

        if (!response.ok) {
          throw new Error(data.error || "Could not check vehicle availability.");
        }

        if (!isCancelled) {
          setAvailability(data);
        }
      } catch (error) {
        if (!isCancelled) {
          setAvailability(null);
          setAvailabilityError(error instanceof Error ? error.message : "Could not check vehicle availability.");
        }
      } finally {
        if (!isCancelled) {
          setIsCheckingAvailability(false);
        }
      }
    }

    checkAvailability();

    return () => {
      isCancelled = true;
    };
  }, [date, moveType, requiresLargeHeavyVehicle, step]);

  useEffect(() => {
    if (!date || isTimeSlotAvailableForDate(date, time)) {
      return;
    }

    const nextTime = times.find((slot) => isTimeSlotAvailableForDate(date, slot));
    setTime(nextTime || "");
  }, [date, time]);

  useEffect(() => {
    if (!locationsHaveSelectedPlaces) {
      setServiceAreaStatus(null);
      setServiceAreaError("");
      setIsCheckingServiceArea(false);
      return;
    }

    let isCancelled = false;
    const timeout = window.setTimeout(async () => {
      setIsCheckingServiceArea(true);
      setServiceAreaError("");

      try {
        const params = new URLSearchParams({
          originPlaceId: fromPlaceId,
          destinationPlaceId: toPlaceId,
          originText: from,
          destinationText: to,
        });
        const response = await fetch(`/api/maps/service-area?${params.toString()}`);
        const data = (await response.json()) as ServiceAreaStatus & { error?: string };

        if (!response.ok) {
          throw new Error(data.error || "Could not verify our service area.");
        }

        if (!isCancelled) {
          setServiceAreaStatus(data);
        }
      } catch (error) {
        if (!isCancelled) {
          setServiceAreaStatus(null);
          setServiceAreaError(error instanceof Error ? error.message : "Could not verify our service area.");
        }
      } finally {
        if (!isCancelled) {
          setIsCheckingServiceArea(false);
        }
      }
    }, 450);

    return () => {
      isCancelled = true;
      window.clearTimeout(timeout);
    };
  }, [from, fromPlaceId, locationsHaveSelectedPlaces, to, toPlaceId]);

  function closeModal() {
    setIsOpen(false);
  }

  function handleBackdropMouseDown(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) {
      closeModal();
    }
  }

  function goBack() {
    const currentIndex = stepOrder.indexOf(step);

    if (currentIndex > 0) {
      setStep(stepOrder[currentIndex - 1]);
    }
  }

  function goNext() {
    if (step === "move" && !hasMoveType) {
      return;
    }

    if (step === "details" && !hasRequiredDetails) {
      return;
    }

    if (step === "datetime" && !hasVehicleAvailability) {
      return;
    }

    if (step === "details" && isEnterprise) {
      setStep("enterpriseForm");
      return;
    }

    const currentIndex = stepOrder.indexOf(step);

    if (currentIndex < stepOrder.length - 1) {
      setStep(stepOrder[currentIndex + 1]);
    }
  }

  function chooseMoveType(type: MoveType) {
    setMoveType(type);
    setHomeSize(null);
    setOfficeSize(null);
    setOfficeEquipmentTypes([]);
    setSmallSelected([]);
    setSmallItemQuantities({});
    setExtraQuantities({});
    setSelectedExtras([]);
    setIsBreakdownOpen(false);
  }

  function toggleSmallItem(item: string) {
    setSmallSelected((items) => (items.includes(item) ? items.filter((value) => value !== item) : [...items, item]));
  }

  function toggleOfficeEquipment(index: number) {
    setOfficeEquipmentTypes((items) => (items.includes(index) ? items.filter((value) => value !== index) : [...items, index]));
  }

  function toggleExtra(item: string) {
    setSelectedExtras((items) => (items.includes(item) ? items.filter((value) => value !== item) : [...items, item]));
  }

  function handleEnterpriseSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearPersistedFunnelState();
    setStep("enterpriseSuccess");
  }

  async function saveFunnelRecord(type: "quote" | "booking" | "quote-email", payment?: Record<string, unknown>) {
    setIsSavingFunnel(true);
    setFunnelError("");

    try {
      const response = await fetch("/api/funnel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...buildFunnelPayload(type, payment),
        }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;

      if (!response.ok) {
        throw new Error(data?.error || "Could not save this quote.");
      }

      return true;
    } catch (error) {
      setFunnelError(error instanceof Error ? error.message : "Could not save this quote.");
      return false;
    } finally {
      setIsSavingFunnel(false);
    }
  }

  async function startStripePayment() {
    if (!stripeConfig?.publishableKey) {
      setFunnelError("Stripe credentials are not configured.");
      return null;
    }

    if (stripePayment?.amount === price && stripePayment.publishableKey === stripeConfig.publishableKey) {
      return stripePayment;
    }

    setIsStartingPayment(true);
    setFunnelError("");

    try {
      const response = await fetch("/api/stripe/payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildFunnelPayload("booking")),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        clientSecret?: string;
        paymentIntentId?: string;
        publishableKey?: string;
        mode?: "live" | "sandbox";
      } | null;

      if (!response.ok || !data?.clientSecret || !data.paymentIntentId || !data.publishableKey || !data.mode) {
        throw new Error(data?.error || "Could not start Stripe payment.");
      }

      const nextPayment = {
        clientSecret: data.clientSecret,
        paymentIntentId: data.paymentIntentId,
        publishableKey: data.publishableKey,
        mode: data.mode,
        amount: price,
      };

      if (data.publishableKey !== stripeConfig.publishableKey) {
        setStripeConfig({ mode: data.mode, publishableKey: data.publishableKey });
        setStripePromise(loadStripe(data.publishableKey));
      }

      setStripePayment(nextPayment);
      return nextPayment;
    } catch (error) {
      setFunnelError(error instanceof Error ? error.message : "Could not start Stripe payment.");
      return null;
    } finally {
      setIsStartingPayment(false);
    }
  }

  async function handlePaymentSuccess(paymentIntentId: string) {
    const saved = await saveFunnelRecord("booking", {
      provider: "stripe",
      paymentIntentId,
      status: "paid",
      mode: stripePayment?.mode || stripeConfig?.mode || "live",
      amount: price,
      currency: "zar",
      disclosureAccepted: pricingDisclosureAccepted,
      disclosureAcceptedAt: new Date().toISOString(),
    });

    if (saved) {
      clearPersistedFunnelState();
      setStep("confirmed");
    }
  }

  function renderCustomerFields() {
    return (
      <div className="mx-auto mt-6 rounded-[0.9rem] border border-[#EBDDCB] bg-white p-4 text-left">
        <p className="text-[0.9rem] font-black text-[#071226]">Your details</p>
        <p className="mt-1 text-[0.78rem] font-medium text-[#586174]">We need this before sending a quote or booking a move.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} className="h-11 rounded-[0.65rem] border border-[#EBDDCB] bg-white px-4 text-[0.88rem] font-semibold text-[#071226] outline-none placeholder:text-[#6B7280] focus:border-[#FF7900]" placeholder="Full name" autoComplete="name" />
          <div className="grid grid-cols-[7rem_minmax(0,1fr)] gap-2">
            <select
              value={customerPhoneCountryCode}
              onChange={(event) => setCustomerPhoneCountryCode(event.target.value)}
              className="h-11 min-w-0 rounded-[0.65rem] border border-[#EBDDCB] bg-white px-2 text-[0.78rem] font-black text-[#071226] outline-none focus:border-[#FF7900]"
              aria-label="Phone country code"
            >
              {PHONE_COUNTRY_CODES.map((country) => (
                <option key={country.value} value={country.value}>{country.label}</option>
              ))}
            </select>
            <input value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} className="h-11 min-w-0 rounded-[0.65rem] border border-[#EBDDCB] bg-white px-4 text-[0.88rem] font-semibold text-[#071226] outline-none placeholder:text-[#6B7280] focus:border-[#FF7900]" placeholder="Phone number" inputMode="tel" autoComplete="tel-national" />
          </div>
        </div>
        <input value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} onBlur={() => setCustomerEmail(sanitizeEmailInput(customerEmail))} className="mt-3 h-11 w-full rounded-[0.65rem] border border-[#EBDDCB] bg-white px-4 text-[0.88rem] font-semibold text-[#071226] outline-none placeholder:text-[#6B7280] focus:border-[#FF7900]" placeholder="Email address" type="email" autoComplete="email" />
        {funnelError ? <p className="mt-3 rounded-[0.6rem] bg-[#FFF1F2] px-3 py-2 text-[0.78rem] font-bold text-[#BE123C]">{funnelError}</p> : null}
      </div>
    );
  }

  function updateQuantity(setter: (value: number | ((value: number) => number)) => void, change: number) {
    setter((value) => Math.max(0, value + change));
  }

  function normalizeQuantity(value: number) {
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  }

  function renderQuantitySelector(label: string, value: number, setValue: (value: number | ((value: number) => number)) => void) {
    return (
      <div className="grid grid-cols-[2rem_minmax(2.5rem,auto)_2rem] items-center gap-2" aria-label={label}>
        <button type="button" className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EBDDCB] bg-white text-[1.1rem] font-black text-[#071226] disabled:opacity-35" disabled={value === 0} onClick={() => updateQuantity(setValue, -1)}>
          -
        </button>
        <span className="flex h-8 min-w-10 items-center justify-center rounded-[0.55rem] bg-[#FFF3E7] px-2 text-[0.95rem] font-black text-[#071226]">{value}</span>
        <button type="button" className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF7900] text-[1.1rem] font-black text-white" onClick={() => updateQuantity(setValue, 1)}>
          +
        </button>
      </div>
    );
  }

  function setExtraQuantity(extraId: string, value: number | ((value: number) => number)) {
    setExtraQuantities((current) => {
      const currentValue = current[extraId] || 0;
      const nextValue = typeof value === "function" ? value(currentValue) : value;
      return {
        ...current,
        [extraId]: normalizeQuantity(nextValue),
      };
    });
  }

  function setSmallItemQuantity(itemId: string, value: number | ((value: number) => number)) {
    setSmallItemQuantities((current) => {
      const currentValue = current[itemId] || 0;
      const nextValue = typeof value === "function" ? value(currentValue) : value;
      return {
        ...current,
        [itemId]: normalizeQuantity(nextValue),
      };
    });
  }

  function handleAddressChange(field: AddressField, value: string) {
    if (field === "from") {
      setFrom(value);
      setFromPlaceId("");
    } else {
      setTo(value);
      setToPlaceId("");
    }

    setActiveAddressField(field);
  }

  function selectSuggestion(field: AddressField, suggestion: PlaceSuggestion) {
    if (field === "from") {
      setFrom(suggestion.description);
      setFromPlaceId(suggestion.placeId);
    } else {
      setTo(suggestion.description);
      setToPlaceId(suggestion.placeId);
    }

    setPlaceSuggestions([]);
    setActiveAddressField(null);
    setMapsSessionToken(typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
  }

  function closeAddressSuggestions(field: AddressField) {
    window.setTimeout(() => {
      setActiveAddressField((currentField) => (currentField === field ? null : currentField));
      setPlaceSuggestions([]);
      setIsLoadingSuggestions(false);
    }, 120);
  }

  function renderAddressInput(field: AddressField, label: string, value: string) {
    const isActive = activeAddressField === field;

    return (
      <label className="relative block">
        <span className="text-[0.86rem] font-black text-[#071226]">{label}</span>
        <input
          value={value}
          onChange={(event) => handleAddressChange(field, event.target.value)}
          onFocus={() => setActiveAddressField(field)}
          onBlur={() => closeAddressSuggestions(field)}
          className="mt-2 h-12 w-full rounded-[0.7rem] border border-[#EBDDCB] bg-white px-4 pr-11 text-[0.95rem] font-semibold text-[#071226] caret-[#FF7900] outline-none placeholder:text-[#6B7280] focus:border-[#FF7900]"
          placeholder="Enter your suburb or address"
        />
        <span className="pointer-events-none absolute bottom-3 right-4 h-5 w-5 text-[#071226]" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" className="h-full w-full">
            <path d="M12 21S19 14.3 19 8.9C19 5 15.9 2 12 2C8.1 2 5 5 5 8.9C5 14.3 12 21 12 21Z" stroke="currentColor" strokeWidth="2" />
            <circle cx="12" cy="9" r="2.5" stroke="currentColor" strokeWidth="2" />
          </svg>
        </span>

        {isActive && (placeSuggestions.length > 0 || isLoadingSuggestions) ? (
          <div className="absolute left-0 right-0 top-[calc(100%+0.45rem)] z-20 overflow-hidden rounded-[0.85rem] border border-[#EBDDCB] bg-white shadow-[0_18px_42px_rgba(15,23,42,0.12)]">
            {isLoadingSuggestions ? <div className="px-4 py-3 text-[0.86rem] font-medium text-[#071226]">Finding addresses...</div> : null}
            {placeSuggestions.map((suggestion) => (
              <button key={suggestion.placeId} type="button" className="block w-full border-t border-[#F1E7DA] px-4 py-3 text-left first:border-t-0 hover:bg-[#FFF3E7]" onMouseDown={(event) => event.preventDefault()} onClick={() => selectSuggestion(field, suggestion)}>
                <span className="block text-[0.9rem] font-black leading-5 text-[#071226]">{suggestion.mainText}</span>
                {suggestion.secondaryText ? <span className="text-[0.78rem] font-medium leading-5 text-[#586174]">{suggestion.secondaryText}</span> : null}
              </button>
            ))}
            <div className="border-t border-[#F1E7DA] px-4 py-2 text-right text-[0.68rem] font-black tracking-wide text-[#8A93A3]">
              Powered by Google
            </div>
          </div>
        ) : null}
      </label>
    );
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#071226]/55 px-3 py-4 backdrop-blur-sm sm:px-6 sm:py-8" role="dialog" aria-modal="true" aria-label="Instant quote and booking flow" onMouseDown={handleBackdropMouseDown}>
      <div className="mx-auto max-w-[74rem]">
        <div className="mb-3 hidden rounded-[1rem] border border-[#EBDDCB] bg-white/95 p-4 shadow-[0_18px_60px_rgba(15,23,42,0.15)] lg:grid lg:grid-cols-4 lg:gap-4">
          {[
            ["Instant Quote", "Get your price in seconds"],
            ["Book & Pay Online", "Secure your booking instantly"],
            ["No Hidden Fees", "What you see is what you pay"],
            ["Trusted & Insured", "Your move is in safe hands"],
          ].map((item) => (
            <div key={item[0]} className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FFF3E7] text-[#FF7900]">
                <Icon name="box" />
              </span>
              <span>
                <span className="block text-[0.95rem] font-black leading-5 text-[#071226]">{item[0]}</span>
                <span className="text-[0.76rem] font-medium text-[#071226]">{item[1]}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="flex h-[calc(100dvh-2rem)] flex-col overflow-hidden rounded-[1.35rem] border border-[#EBDDCB] bg-[#FFFCF6] shadow-[0_24px_80px_rgba(15,23,42,0.24)] sm:h-[calc(100dvh-4rem)] lg:h-[calc(100dvh-10rem)]">
          <div className="flex flex-wrap items-center justify-between gap-y-3 border-b border-[#EBDDCB] px-4 py-3 sm:flex-nowrap sm:px-6">
            <Image src="/logo/clipped-logo.png" alt="Wortel Movers" width={165} height={80} className="h-10 w-auto object-contain" />
            <div className="order-3 flex basis-full justify-center sm:order-2 sm:basis-auto">
              <Progress current={currentStepNumber} />
            </div>
            <div className="order-4 flex basis-full justify-center sm:order-3 sm:basis-auto">
              <div className="min-w-[8.1rem] rounded-[0.7rem] border border-[#FF7900] bg-[#FFF7ED] px-4 py-2 text-left shadow-[0_10px_24px_rgba(255,121,0,0.08)]">
                <p className="text-[1.15rem] font-black leading-none text-[#071226]">{isEnterprise || step === "enterpriseForm" || step === "enterpriseSuccess" ? "Custom" : hasLivePrice ? <Money value={livePrice} /> : step === "move" ? "Choose move" : "Choose details"}</p>
                <p className="mt-1 flex items-center gap-1 text-[0.72rem] font-bold text-[#586174]">
                  {isEnterprise || step === "enterpriseForm" || step === "enterpriseSuccess" ? "Custom quote" : livePriceLabel}
                </p>
              </div>
            </div>
            <button type="button" className="order-2 flex h-9 w-9 items-center justify-center rounded-full text-[#071226] hover:bg-[#FFF3E7] sm:order-4" aria-label="Close quote modal" onClick={closeModal}>
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
                <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="relative grid min-h-0 flex-1 overflow-hidden lg:grid-cols-[20rem_1fr]">
            <aside className="hidden overflow-y-auto bg-[#FFF3E7] px-6 py-6 lg:block">
              <Image
                src={step === "quoteSent" || step === "emailPreview" ? "/carrots/email-sent.png" : step === "details" && moveType === "office" ? "/carrots/carrot-in-office.png" : "/carrots/carrot-pointing.png"}
                alt=""
                width={650}
                height={650}
                className="mx-auto h-[17rem] w-auto object-contain"
              />
              <div className="mt-5 rounded-[1rem] bg-white p-4 shadow-[0_12px_34px_rgba(15,23,42,0.07)]">
                <p className="text-[0.8rem] font-black uppercase tracking-[0.16em] text-[#FF7900]">Moving made simple</p>
                <h2 className="mt-2 text-[1.35rem] font-black leading-7 text-[#071226]">Instant quote & booking</h2>
                <p className="mt-2 text-[0.9rem] font-medium leading-6 text-[#071226]">
                  Get your price, choose your date, and decide whether to book now or email the quote.
                </p>
              </div>
            </aside>

            <div className="min-h-0 overflow-y-auto px-4 pb-28 pt-5 overscroll-contain sm:px-7 sm:pb-28 sm:pt-7">
              {step === "move" ? (
                <div>
                  <p className="text-[0.78rem] font-black uppercase tracking-[0.18em] text-[#FF7900]">Move type</p>
                  <h2 className="mt-3 text-[1.75rem] font-black leading-8 text-[#071226]">What type of move are you planning?</h2>
                  <p className="mt-2 max-w-[28rem] text-[0.95rem] font-medium leading-6 text-[#071226]">This helps us give you the most accurate price.</p>
                  <div className="mt-6 grid gap-3 md:max-w-[30rem]">
                    {availableMoveTypes.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        className={`grid ${item.icon ? "grid-cols-[3rem_1fr]" : "grid-cols-1"} items-center gap-4 rounded-[0.85rem] border p-4 text-left transition ${
                          moveType === item.id ? "border-[#FF7900] bg-[#FFF3E7]" : "border-[#EBDDCB] bg-white hover:border-[#FFB46E]"
                        }`}
                        onClick={() => chooseMoveType(item.id)}
                      >
                        {item.icon ? (
                          <span className="h-8 w-8 text-[#FF7900]">
                            <Icon name={item.icon} />
                          </span>
                        ) : null}
                          <span>
                          <span className="block text-[1rem] font-black text-[#071226]">{item.title}</span>
                          <span className="text-[0.82rem] font-medium text-[#071226]">{item.description}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {step === "locations" ? (
                <div>
                  <p className="text-[0.78rem] font-black uppercase tracking-[0.18em] text-[#FF7900]">Locations</p>
                  <h2 className="mt-3 text-[1.75rem] font-black leading-8 text-[#071226]">Where are you moving from and to?</h2>
                  <div className="mt-7 grid max-w-[38rem] gap-4">
                    {renderAddressInput("from", "From (Pickup location)", from)}
                    {renderAddressInput("to", "To (Drop-off location)", to)}
                    {locationsAreFilled ? (
                      <div
                        className={`rounded-[0.9rem] border px-4 py-4 ${
                          isUnsupportedRoute || needsPlaceSelection ? "border-[#FDBA74] bg-[#FFF7ED]" : "border-[#D9F2DF] bg-[#F0FDF4]"
                        }`}
                      >
                        {needsPlaceSelection ? (
                          <div>
                            <p className="text-[0.95rem] font-black text-[#C2410C]">Please choose both locations from the address suggestions.</p>
                            <p className="mt-1 text-[0.84rem] font-medium leading-5 text-[#071226]">
                              This lets us confirm your route is in our service area and calculate the distance properly.
                            </p>
                          </div>
                        ) : isCheckingServiceArea ? (
                          <p className="text-[0.9rem] font-black text-[#071226]">Checking if we service these areas...</p>
                        ) : isUnsupportedRoute ? (
                          <div>
                            <p className="text-[0.95rem] font-black text-[#C2410C]">Unfortunately, we cannot assist with this route yet.</p>
                            <p className="mt-1 text-[0.84rem] font-medium leading-5 text-[#071226]">
                              We currently support {serviceAreaStatus.serviceArea} Please choose pickup and drop-off locations within those areas to continue.
                            </p>
                            <div className="mt-3 grid gap-1 text-[0.78rem] font-medium text-[#071226]">
                              {!serviceAreaStatus.locations.from.supported ? <span>Pickup outside service area: {serviceAreaStatus.locations.from.formattedAddress}</span> : null}
                              {!serviceAreaStatus.locations.to.supported ? <span>Drop-off outside service area: {serviceAreaStatus.locations.to.formattedAddress}</span> : null}
                            </div>
                          </div>
                        ) : serviceAreaStatus?.supported ? (
                          <p className="text-[0.9rem] font-black text-[#15803D]">Great, both locations are inside our service area.</p>
                        ) : serviceAreaError ? (
                          <p className="text-[0.86rem] font-bold text-[#C2410C]">{serviceAreaError}</p>
                        ) : null}
                      </div>
                    ) : null}
                    <div className="rounded-[0.9rem] border border-[#EBDDCB] bg-[#FFF3E7] px-4 py-4">
                      {isLoadingDistance ? (
                        <p className="text-[0.9rem] font-black text-[#071226]">Calculating route distance...</p>
                      ) : distanceEstimate ? (
                        <div>
                          <div className="grid gap-3 sm:grid-cols-3">
                            <div>
                              <p className="text-[0.72rem] font-black uppercase tracking-[0.12em] text-[#FF7900]">Travel distance</p>
                              <p className="mt-1 text-[1.1rem] font-black text-[#071226]">{distanceEstimate.distanceText}</p>
                            </div>
                            <div>
                              <p className="text-[0.72rem] font-black uppercase tracking-[0.12em] text-[#FF7900]">Drive time</p>
                              <p className="mt-1 text-[1.1rem] font-black text-[#071226]">{distanceEstimate.durationText}</p>
                            </div>
                            <div>
                              <p className="text-[0.72rem] font-black uppercase tracking-[0.12em] text-[#FF7900]">Fuel estimate</p>
                              <p className="mt-1 text-[1.1rem] font-black text-[#071226]">
                                <Money value={distanceEstimate.fuel.estimatedCost} />
                              </p>
                            </div>
                          </div>
                          <p className="mt-3 text-[0.78rem] font-medium leading-5 text-[#071226]">
                            Estimated {distanceEstimate.fuel.estimatedLitres}L diesel at R{distanceEstimate.fuel.dieselPricePerLitre.toFixed(2)}/L, assuming {distanceEstimate.fuel.litresPer100Km}L/100km.
                          </p>
                        </div>
                      ) : distanceError ? (
                        <p className="text-[0.86rem] font-bold text-[#C2410C]">{distanceError}</p>
                      ) : (
                        <p className="text-[0.86rem] font-medium text-[#071226]">Choose pickup and drop-off suggestions to calculate distance and estimated fuel spend.</p>
                      )}
                    </div>
                  </div>
                </div>
              ) : null}

              {step === "details" ? (
                <div>
                  <p className="text-[0.78rem] font-black uppercase tracking-[0.18em] text-[#FF7900]">Details</p>
                  <h2 className="mt-3 text-[1.75rem] font-black leading-8 text-[#071226]">
                    {moveType === "office" ? "Tell us about your office move" : moveType === "small" || customFlowOptions.length > 0 ? "What options do you need?" : "Tell us more about your home move"}
                  </h2>

                  {moveType === "home" ? (
                    <div className="mt-6 grid max-w-[42rem] gap-3">
                      {homeSizes.map((item, index) => (
                        <button key={item.title} type="button" className={`grid ${item.icon ? "grid-cols-[3.2rem_1fr_auto]" : "grid-cols-[1fr_auto]"} items-center gap-4 rounded-[0.85rem] border p-4 text-left transition ${homeSize === index ? "border-[#FF7900] bg-[#FFF3E7]" : "border-[#EBDDCB] bg-white hover:border-[#FFB46E]"}`} onClick={() => setHomeSize(index)}>
                          {item.icon ? (
                            <span className="flex h-12 w-12 items-center justify-center rounded-[0.75rem] bg-[#FFF3E7] text-[#FF7900]">
                              <Icon name={item.icon} />
                            </span>
                          ) : null}
                          <span>
                            <span className="block text-[1rem] font-black text-[#071226]">{item.title}</span>
                            <span className="mt-1 block text-[0.78rem] font-medium text-[#071226]">{item.subtitle}</span>
                          </span>
                          <span className="text-[1.05rem] font-black text-[#FF7900]">
                            <Money value={item.price} />
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {moveType === "office" ? (
                    <div className="mt-6 max-w-[56rem]">
                      <div>
                        <h3 className="text-[1rem] font-black text-[#071226]">1. What size is your office?</h3>
                        <p className="mt-1 text-[0.86rem] font-medium text-[#071226]">Choose the option that best matches your office.</p>
                        <div className="mt-4 grid gap-3">
                          {officeSizes.map((item, index) => {
                            const isSelected = officeSize === index;

                            return (
                              <button
                                key={item.title}
                                type="button"
                                className={`relative grid ${item.icon ? "grid-cols-[3.2rem_1fr_auto]" : "grid-cols-[1fr_auto]"} items-center gap-4 rounded-[0.9rem] border p-4 text-left transition ${
                                  isSelected ? "border-[#FF7900] bg-[#FFF3E7] shadow-[0_14px_34px_rgba(255,121,0,0.12)]" : "border-[#EBDDCB] bg-white hover:border-[#FFB46E]"
                                }`}
                                onClick={() => setOfficeSize(index)}
                              >
                                {item.icon ? (
                                  <span className="flex h-12 w-12 items-center justify-center rounded-[0.75rem] bg-[#FFF3E7] text-[#FF7900]">
                                    <Icon name={item.icon} />
                                  </span>
                                ) : null}
                                <span>
                                  <span className="block text-[0.98rem] font-black text-[#071226]">{item.title}</span>
                                  <span className="mt-1 block text-[0.78rem] font-medium text-[#071226]">{item.label}</span>
                                </span>
                                <span className="text-right text-[0.96rem] font-black text-[#FF7900]">{item.price === null ? item.subtitle : <Money value={item.price} />}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {!isEnterprise ? (
                      <div className="mt-7 border-t border-[#EBDDCB] pt-6">
                        <h3 className="text-[1rem] font-black text-[#071226]">2. What kind of equipment are you moving?</h3>
                        <p className="mt-1 text-[0.86rem] font-medium text-[#071226]">This helps us match the right team and equipment for your move.</p>
                        <div className="mt-4 grid gap-3">
                          {officeEquipment.map((item, index) => {
                            const isSelected = officeEquipmentTypes.includes(index);
                            const selectedTone = item.tone === "green" ? "border-[#22C55E] bg-[#F0FDF4]" : item.tone === "red" ? "border-[#FB7185] bg-[#FFF1F2]" : "border-[#FFB46E] bg-[#FFF7ED]";

                            return (
                              <button
                                key={item.title}
                                type="button"
                                  className={`relative grid ${item.icon ? "grid-cols-[3.2rem_1fr_auto]" : "grid-cols-[1fr_auto]"} items-center gap-4 rounded-[0.85rem] border p-4 text-left transition ${
                                  isSelected ? selectedTone : "border-[#EBDDCB] bg-white hover:border-[#FFB46E]"
                                }`}
                                onClick={() => toggleOfficeEquipment(index)}
                              >
                                {item.icon ? (
                                  <span className="flex h-12 w-12 items-center justify-center rounded-[0.75rem] bg-white text-[#FF7900]">
                                    <Icon name={item.icon} />
                                  </span>
                                ) : null}
                                <span>
                                  <span className="block text-[0.94rem] font-black text-[#071226]">{item.title}</span>
                                  <span className="mt-1 block text-[0.76rem] font-medium leading-5 text-[#071226]">{item.description}</span>
                                </span>
                                <span className="text-right text-[0.82rem] font-black text-[#FF7900]">{item.price === 0 ? "Included" : `+R${item.price.toLocaleString("en-ZA")}`}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      ) : (
                        <div className="mt-7 rounded-[0.9rem] border border-[#FFB46E] bg-[#FFF7ED] p-4">
                          <p className="text-[0.95rem] font-black text-[#071226]">Custom quote required</p>
                          <p className="mt-1 text-[0.86rem] font-medium leading-6 text-[#071226]">Enterprise office moves need a tailored quote. Continue to send us your details and we&apos;ll get back to you shortly.</p>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {moveType === "small" ? (
                    <div className="mt-6 grid max-w-[42rem] gap-3">
                      {smallItemOptions.map((item) => {
                        const quantity = smallItemQuantities[item.id] || 0;
                        const unitLabel = item.unitLabel || "item";
                        const unitPrice = item.price || 0;

                        if (item.quantity) {
                          return (
                            <div key={item.id} className={`grid ${item.icon ? "grid-cols-[3.2rem_minmax(0,1fr)] sm:grid-cols-[3.2rem_minmax(0,1fr)_auto]" : "grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto]"} items-center gap-3 rounded-[0.85rem] border p-4 text-left transition ${quantity > 0 ? "border-[#16A34A] bg-[#EAF8EF] text-[#0F7A35]" : "border-[#EBDDCB] bg-white text-[#071226]"}`}>
                              {item.icon ? (
                                <span className="flex h-12 w-12 items-center justify-center rounded-[0.75rem] bg-white text-[#FF7900]">
                                  <Icon name={item.icon} />
                                </span>
                              ) : null}
                              <span className="min-w-0">
                                <span className="block text-[0.94rem] font-black">{item.title}</span>
                                <span className="mt-1 block text-[0.78rem] font-medium text-[#071226]">R{unitPrice.toLocaleString("en-ZA")} per {unitLabel}</span>
                                {quantity > 0 ? <span className="mt-1 block text-[0.78rem] font-black text-[#FF7900]">{quantity} {unitLabel}{quantity === 1 ? "" : "s"} = R{(quantity * unitPrice).toLocaleString("en-ZA")}</span> : null}
                              </span>
                              <div className={`${item.icon ? "col-span-2" : ""} justify-self-end sm:col-span-1`}>
                                {renderQuantitySelector(`${item.title} quantity`, quantity, (value) => setSmallItemQuantity(item.id, value))}
                              </div>
                            </div>
                          );
                        }

                        return (
                          <button key={item.id} type="button" className={`grid ${item.icon ? "grid-cols-[3.2rem_1fr_auto]" : "grid-cols-[1fr_auto]"} items-center gap-4 rounded-[0.85rem] border p-4 text-left transition ${smallSelected.includes(item.title) ? "border-[#16A34A] bg-[#EAF8EF] text-[#0F7A35]" : "border-[#EBDDCB] bg-white text-[#071226] hover:border-[#FFB46E]"}`} onClick={() => toggleSmallItem(item.title)}>
                            {item.icon ? (
                              <span className="flex h-12 w-12 items-center justify-center rounded-[0.75rem] bg-white text-[#FF7900]">
                                <Icon name={item.icon} />
                              </span>
                            ) : null}
                            <span>
                              <span className="block text-[0.94rem] font-black">{item.title}</span>
                              {item.subtitle || item.description ? <span className="mt-1 block text-[0.78rem] font-medium text-[#071226]">{item.subtitle || item.description}</span> : null}
                            </span>
                            <span className="text-[0.82rem] font-black text-[#16A34A]">{smallSelected.includes(item.title) ? "Selected" : "No charge"}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}

                  {moveType && !["home", "office", "small"].includes(moveType) ? (
                    <div className="mt-6 grid max-w-[42rem] gap-3">
                      {customFlowOptions.map((item) => {
                        const quantity = smallItemQuantities[item.id] || 0;
                        const unitLabel = item.unitLabel || "item";
                        const unitPrice = item.price || 0;

                        if (item.quantity) {
                          return (
                            <div key={item.id} className={`grid ${item.icon ? "grid-cols-[3.2rem_minmax(0,1fr)] sm:grid-cols-[3.2rem_minmax(0,1fr)_auto]" : "grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto]"} items-center gap-3 rounded-[0.85rem] border p-4 text-left transition ${quantity > 0 ? "border-[#16A34A] bg-[#EAF8EF] text-[#0F7A35]" : "border-[#EBDDCB] bg-white text-[#071226]"}`}>
                              {item.icon ? (
                                <span className="flex h-12 w-12 items-center justify-center rounded-[0.75rem] bg-white text-[#FF7900]">
                                  <Icon name={item.icon} />
                                </span>
                              ) : null}
                              <span className="min-w-0">
                                <span className="block text-[0.94rem] font-black">{item.title}</span>
                                <span className="mt-1 block text-[0.78rem] font-medium text-[#071226]">R{unitPrice.toLocaleString("en-ZA")} per {unitLabel}</span>
                                {quantity > 0 ? <span className="mt-1 block text-[0.78rem] font-black text-[#FF7900]">{quantity} {unitLabel}{quantity === 1 ? "" : "s"} = R{(quantity * unitPrice).toLocaleString("en-ZA")}</span> : null}
                              </span>
                              <div className={`${item.icon ? "col-span-2" : ""} justify-self-end sm:col-span-1`}>
                                {renderQuantitySelector(`${item.title} quantity`, quantity, (value) => setSmallItemQuantity(item.id, value))}
                              </div>
                            </div>
                          );
                        }

                        return (
                          <button key={item.id} type="button" className={`grid ${item.icon ? "grid-cols-[3.2rem_1fr_auto]" : "grid-cols-[1fr_auto]"} items-center gap-4 rounded-[0.85rem] border p-4 text-left transition ${smallSelected.includes(item.title) ? "border-[#16A34A] bg-[#EAF8EF] text-[#0F7A35]" : "border-[#EBDDCB] bg-white text-[#071226] hover:border-[#FFB46E]"}`} onClick={() => toggleSmallItem(item.title)}>
                            {item.icon ? (
                              <span className="flex h-12 w-12 items-center justify-center rounded-[0.75rem] bg-white text-[#FF7900]">
                                <Icon name={item.icon} />
                              </span>
                            ) : null}
                            <span className="text-[0.94rem] font-black">{item.title}</span>
                            <span className="text-[0.82rem] font-black text-[#FF7900]">{item.price === null ? "Custom" : `+R${unitPrice.toLocaleString("en-ZA")}`}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {step === "extras" ? (
                <div>
                  <p className="text-[0.78rem] font-black uppercase tracking-[0.18em] text-[#FF7900]">Extras</p>
                  <h2 className="mt-3 text-[1.75rem] font-black leading-8 text-[#071226]">Anything else you need?</h2>
                  <p className="mt-2 text-[0.95rem] font-medium text-[#071226]">Add extras to make your move even easier.</p>
                  <div className="mt-6 max-w-[42rem] divide-y divide-[#EBDDCB] rounded-[1rem] border border-[#EBDDCB] bg-white">
                    {quantityExtras.map((item) => {
                      const quantity = extraQuantities[item.id] || 0;
                      const unitLabel = item.unitLabel || "item";
                      const unitPrice = item.price || 0;

                      return (
                        <div key={item.id} className="grid w-full grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4">
                          <span className="min-w-0">
                            <span className="block text-[0.96rem] font-black text-[#071226]">{item.title}</span>
                            <span className="text-[0.8rem] font-medium text-[#071226]">R{unitPrice.toLocaleString("en-ZA")} per {unitLabel}</span>
                            {quantity > 0 ? <span className="mt-1 block text-[0.78rem] font-black text-[#FF7900]">{quantity} {unitLabel}{quantity === 1 ? "" : "s"} = R{(quantity * unitPrice).toLocaleString("en-ZA")}</span> : null}
                          </span>
                          <div className="justify-self-end">
                            {renderQuantitySelector(`${item.title} quantity`, quantity, (value) => setExtraQuantity(item.id, value))}
                          </div>
                        </div>
                      );
                    })}
                    {extras.map((item) => {
                      const checked = selectedExtras.includes(item.title);

                      return (
                        <button key={item.title} type="button" className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left" onClick={() => toggleExtra(item.title)}>
                          <span>
                            <span className="block text-[0.96rem] font-black text-[#071226]">{item.title}</span>
                            <span className="text-[0.8rem] font-medium text-[#071226]">From R{item.price}</span>
                          </span>
                          <span className={`relative h-7 w-12 rounded-full transition ${checked ? "bg-[#FF7900]" : "bg-[#D7DDE5]"}`}>
                            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "left-6" : "left-1"}`} />
                          </span>
                        </button>
                      );
                    })}
                    <div className="flex items-center justify-between px-4 py-4 text-[1rem] font-black text-[#071226]">
                      <span>Extras total</span>
                      <span className="text-[#FF7900]">
                        <Money value={extrasTotal} />
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}

              {step === "datetime" ? (
                <div>
                  <p className="text-[0.78rem] font-black uppercase tracking-[0.18em] text-[#FF7900]">Date & Time</p>
                  <h2 className="mt-3 text-[1.75rem] font-black leading-8 text-[#071226]">When would you like to move?</h2>
                  <div className="mt-4 max-w-[38rem] rounded-[0.9rem] border border-[#FDBA74] bg-[#FFF7ED] px-4 py-3 text-left">
                    <p className="text-[0.88rem] font-black text-[#071226]">Weekend move fee</p>
                    <p className="mt-1 text-[0.8rem] font-semibold leading-5 text-[#586174]">
                      Saturday and Sunday moves incur an extra <span className="font-black text-[#FF7900]">R{WEEKEND_MOVE_SURCHARGE.toLocaleString("en-ZA")}</span> fee.
                    </p>
                  </div>
                  <div className="mt-7 max-w-[38rem]">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="text-[0.86rem] font-black text-[#071226]">Select date</span>
                          {date ? <p className="mt-1 text-[0.78rem] font-bold text-[#586174]">Selected: {new Date(`${date}T00:00:00`).toLocaleDateString("en-ZA", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}</p> : null}
                        </div>
                        {isLoadingDateAvailability ? <span className="text-[0.76rem] font-bold text-[#586174]">Checking dates...</span> : null}
                      </div>
                      <div className="mt-3 rounded-[1rem] border border-[#EBDDCB] bg-white p-3">
                        <div className="flex items-center justify-between gap-3">
                          <button type="button" disabled={calendarMonth <= currentMonthText} onClick={() => setCalendarMonth((value) => addMonths(value, -1))} className="h-10 rounded-[0.65rem] border border-[#EBDDCB] bg-white px-3 text-[0.82rem] font-black text-[#071226] disabled:cursor-not-allowed disabled:opacity-35">
                            Prev
                          </button>
                          <p className="text-[1rem] font-black text-[#071226]">{monthLabel(calendarMonth)}</p>
                          <button type="button" onClick={() => setCalendarMonth((value) => addMonths(value, 1))} className="h-10 rounded-[0.65rem] border border-[#EBDDCB] bg-white px-3 text-[0.82rem] font-black text-[#071226]">
                            Next
                          </button>
                        </div>
                        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[0.68rem] font-black uppercase tracking-[0.08em] text-[#586174]">
                          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((item) => (
                            <span key={item} className="py-1">{item}</span>
                          ))}
                        </div>
                        <div className="mt-1 grid grid-cols-7 gap-1">
                          {visibleCalendarCells.map((day, index) => {
                            if (!day) {
                              return <span key={`blank-${index}`} className="min-h-[4.5rem]" />;
                            }

                            const label = formatCalendarDay(day);
                            const availabilityForDay = dateAvailabilityByDate.get(day);
                            const isPast = day < todayDateText();
                            const hasOpenTime = times.some((slot) => isTimeSlotAvailableForDate(day, slot));
                            const canSelect = Boolean(!isPast && availabilityForDay?.available && hasOpenTime);
                            const isSelected = date === day;
                            const isWeekend = isWeekendDate(day);

                            return (
                              <button
                                key={day}
                                type="button"
                                disabled={!canSelect}
                                onClick={() => setDate(day)}
                                className={`min-h-[4.7rem] rounded-[0.65rem] border px-1 py-2 text-center transition disabled:cursor-not-allowed ${
                                  isSelected ? "border-[#FF7900] bg-[#FFF3E7]" : canSelect ? "border-[#D9F2DF] bg-[#F0FDF4] hover:border-[#16A34A]" : "border-[#E5E7EB] bg-[#F8FAFC] opacity-60"
                                }`}
                              >
                                <span className="block text-[1rem] font-black leading-none text-[#071226]">{label.day}</span>
                                {isWeekend && !isPast ? <span className="mt-1 block text-[0.54rem] font-black leading-3 text-[#FF7900]">+R1.5k</span> : null}
                                <span className={`mt-2 block text-[0.58rem] font-black leading-3 ${canSelect ? "text-[#15803D]" : "text-[#C2410C]"}`}>
                                  {isPast ? "Past" : !hasOpenTime ? "No times" : availabilityForDay?.available ? `${availabilityForDay.totalRemainingMoves} slot${availabilityForDay.totalRemainingMoves === 1 ? "" : "s"}` : "Fully booked"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                    <div className="mt-5">
                      <span className="text-[0.86rem] font-black text-[#071226]">Preferred time</span>
                      <div className="mt-2 grid grid-cols-3 gap-3">
                        {times.map((item) => {
                          const isSlotAvailable = Boolean(date && isTimeSlotAvailableForDate(date, item));

                          return (
                            <button key={item} type="button" disabled={!isSlotAvailable} className={`rounded-[0.75rem] border px-3 py-4 text-center disabled:cursor-not-allowed disabled:opacity-45 ${time === item ? "border-[#FF7900] bg-[#FFF3E7]" : "border-[#EBDDCB] bg-white"}`} onClick={() => setTime(item)}>
                              <span className="block text-[0.92rem] font-black text-[#071226]">{item}</span>
                              <span className="text-[0.72rem] font-medium text-[#071226]">{timeSlotRanges[item].label}</span>
                              {date === todayDateText() && !isSlotAvailable ? <span className="mt-1 block text-[0.66rem] font-black text-[#C2410C]">Passed</span> : null}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {weekendSurcharge > 0 ? (
                      <div className="mt-5 rounded-[0.9rem] border border-[#FDBA74] bg-[#FFF7ED] px-4 py-3">
                        <p className="text-[0.9rem] font-black text-[#071226]">Weekend fee added: <span className="text-[#FF7900]">R{WEEKEND_MOVE_SURCHARGE.toLocaleString("en-ZA")}</span></p>
                        <p className="mt-1 text-[0.8rem] font-semibold leading-5 text-[#586174]">This selected date falls on a weekend, so the weekend work fee is included in your estimate.</p>
                      </div>
                    ) : null}
                    <div className={`mt-5 rounded-[0.9rem] border px-4 py-4 ${availability?.available ? "border-[#D9F2DF] bg-[#F0FDF4]" : "border-[#FDBA74] bg-[#FFF7ED]"}`}>
                      {!date ? (
                        <p className="text-[0.9rem] font-black text-[#071226]">Choose a date to check vehicle availability.</p>
                      ) : isCheckingAvailability ? (
                        <p className="text-[0.9rem] font-black text-[#071226]">Checking vehicle availability...</p>
                      ) : availabilityError ? (
                        <p className="text-[0.86rem] font-bold text-[#C2410C]">{availabilityError}</p>
                      ) : availability?.available && !hasSelectedTimeAvailability ? (
                        <div>
                          <p className="text-[0.95rem] font-black text-[#C2410C]">No remaining time slots for this date.</p>
                          <p className="mt-1 text-[0.84rem] font-medium leading-5 text-[#071226]">Please choose the next available day or another available time.</p>
                        </div>
                      ) : availability?.available ? (
                        <div>
                          <p className="text-[0.95rem] font-black text-[#15803D]">Available for this date.</p>
                          <p className="mt-1 text-[0.84rem] font-medium leading-5 text-[#071226]">
                            {availability.availableVehicles.length} suitable vehicle{availability.availableVehicles.length === 1 ? "" : "s"} available. Assigned: {selectedVehicle?.name} ({selectedVehicle?.remainingMoves} move{selectedVehicle?.remainingMoves === 1 ? "" : "s"} left that day).
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-[0.95rem] font-black text-[#C2410C]">No suitable vehicle is available for this date.</p>
                          <p className="mt-1 text-[0.84rem] font-medium leading-5 text-[#071226]">
                            Try a different date. We checked {availability?.checkedVehicles || 0} vehicle{availability?.checkedVehicles === 1 ? "" : "s"} that match this move type.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : null}

              {step === "review" ? (
                <div>
                  <p className="text-[0.78rem] font-black uppercase tracking-[0.18em] text-[#FF7900]">Review</p>
                  <h2 className="mt-3 text-[1.75rem] font-black leading-8 text-[#071226]">Review your move</h2>
                  <p className="mt-2 text-[0.95rem] font-medium text-[#071226]">Please check your details before booking.</p>
                  <div className="mt-6 max-w-[44rem] divide-y divide-[#EBDDCB] rounded-[1rem] border border-[#EBDDCB] bg-white">
                    {[
                      ["Move Type", moveLabel],
                      ["From", from || "Plumstead, Cape Town"],
                      ["To", to || "Paarl, Cape Town"],
                      ["Distance", distanceEstimate ? `${distanceEstimate.distanceText} (${distanceEstimate.durationText})` : "Not calculated"],
                      ["Fuel Estimate", distanceEstimate ? `R${distanceEstimate.fuel.estimatedCost.toLocaleString("en-ZA")} est.` : "Not calculated"],
                      [
                        "Move Size",
                        moveType === "home"
                          ? homeSize !== null
                            ? homeSizes[homeSize].title
                            : "Not selected"
                          : moveType === "office"
                            ? officeSize !== null
                              ? `${officeSizes[officeSize].title}, ${officeEquipmentTypes.map((index) => officeEquipment[index]?.title).filter(Boolean).join(", ") || "No"} equipment`
                              : "Not selected"
                            : `${smallSelectedCount} items`,
                      ],
                      ...(weekendSurcharge > 0 ? [["Weekend Fee", `R${weekendSurcharge.toLocaleString("en-ZA")}`]] : []),
                      ["Subtotal", `R${subtotal.toLocaleString("en-ZA")}`],
                      ["VAT", `R${vatAmount.toLocaleString("en-ZA")}`],
                      ["Extras", extrasSummary],
                      ["Date & Time", `${date}, ${time}`],
                    ].map(([label, value]) => (
                      <div key={label} className="grid gap-3 px-4 py-3 text-[0.9rem] sm:grid-cols-[1fr_1.5fr]">
                        <span className="font-medium text-[#071226]">{label}</span>
                        <span className="font-black text-[#071226]">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {step === "price" ? (
                <div className="mx-auto max-w-[46rem] text-center">
                  <p className="mx-auto inline-flex rounded-full bg-[#EAF8EF] px-4 py-2 text-[0.86rem] font-black text-[#0F7A35]">Your instant quote is ready!</p>
                  <h2 className="mt-5 text-[1rem] font-medium text-[#071226]">Your estimated price</h2>
                  <p className="mt-2 text-[3.4rem] font-black leading-none text-[#071226]">
                    <Money value={price} />
                  </p>
                  <div className="mx-auto mt-6 max-w-[46rem] text-left">
                    <div className="rounded-[1rem] border border-[#EBDDCB] bg-white p-5">
                      <p className="text-[0.78rem] font-black uppercase tracking-[0.14em] text-[#FF7900]">Price breakdown</p>
                      <div className="mt-4 divide-y divide-[#EEF0F3]">
                        {paidBreakdownItems.map((item) => (
                          <div key={`${item.label}-${item.detail}`} className="flex items-start justify-between gap-3 py-3">
                            <span>
                              <span className="block text-[0.86rem] font-black text-[#071226]">{item.label}</span>
                              {item.label === "Extras" && extraBreakdownList.length > 0 ? (
                                <span className="mt-2 block divide-y divide-[#EEF0F3] rounded-[0.65rem] bg-[#FBFCFD]">
                                  {extraBreakdownList.map((extra) => (
                                    <span key={extra.id} className="flex items-start justify-between gap-3 px-3 py-2">
                                      <span className="min-w-0">
                                        <span className="block text-[0.76rem] font-black leading-4 text-[#071226]">{extra.title}</span>
                                        <span className="mt-0.5 block text-[0.7rem] font-semibold leading-4 text-[#586174]">{extra.detail}</span>
                                      </span>
                                      <span className="shrink-0 text-[0.76rem] font-black text-[#071226]"><Money value={extra.amount} /></span>
                                    </span>
                                  ))}
                                </span>
                              ) : (
                                <span className="mt-1 block text-[0.74rem] font-semibold leading-4 text-[#586174]">{item.detail}</span>
                              )}
                            </span>
                            <span className="text-[0.86rem] font-black text-[#071226]"><Money value={item.amount} /></span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-3 rounded-[0.85rem] bg-[#FFF7ED] px-4 py-4">
                        <span className="text-[0.82rem] font-black uppercase tracking-[0.12em] text-[#071226]">Total</span>
                        <span className="text-[1.25rem] font-black text-[#FF7900]"><Money value={price} /></span>
                      </div>
                    </div>
                  </div>
                  {renderCustomerFields()}
                  <div className="mt-8 grid gap-3">
                    <button
                      type="button"
                      className="inline-flex h-14 items-center justify-center rounded-[0.65rem] bg-[#FF7900] px-6 text-[1rem] font-black text-white shadow-[0_16px_34px_rgba(255,121,0,0.24)] disabled:cursor-not-allowed disabled:opacity-45"
                      disabled={!hasCustomerDetails || isSavingFunnel}
                      onClick={() => setStep("payment")}
                    >
                      {isSavingFunnel ? "Saving..." : "Pay Now & Secure My Booking"}
                    </button>
                    <button
                      type="button"
                      className="inline-flex h-14 items-center justify-center rounded-[0.65rem] border border-[#FF7900] bg-white px-6 text-[1rem] font-black text-[#FF7900] disabled:cursor-not-allowed disabled:opacity-45"
                      disabled={!hasCustomerDetails || isSavingFunnel}
                      onClick={async () => {
                        const saved = await saveFunnelRecord("quote-email");
                        if (saved) {
                          clearPersistedFunnelState();
                          setStep("quoteSent");
                        }
                      }}
                    >
                      {isSavingFunnel ? "Saving..." : "Email Me The Quote"}
                    </button>
                  </div>
                </div>
              ) : null}

              {step === "payment" ? (
                <div className="mx-auto max-w-[32rem]">
                  <p className="text-[0.78rem] font-black uppercase tracking-[0.18em] text-[#FF7900]">Secure payment</p>
                  <h2 className="mt-3 text-[1.75rem] font-black leading-8 text-[#071226]">Secure Checkout</h2>
                  <p className="mt-2 text-[0.95rem] font-medium text-[#071226]">Your booking will be confirmed once payment is complete.</p>
                  {renderCustomerFields()}
                  <div className="mt-5 rounded-[1rem] border border-[#EBDDCB] bg-white p-5">
                    <p className="text-[0.82rem] font-medium text-[#071226]">Amount to pay</p>
                    <p className="mt-1 text-[2rem] font-black text-[#071226]">
                      <Money value={price} />
                    </p>
                    <p className="mt-1 text-[0.78rem] font-medium text-[#071226]">Includes <Money value={vatAmount} /> VAT</p>
                    <p className="mt-2 text-[0.78rem] font-medium text-[#071226]">Secure payments powered by Stripe</p>
                    <label className="mt-5 flex cursor-pointer gap-3 rounded-[0.85rem] border border-[#FFD4AE] bg-[#FFF7ED] p-4 text-left">
                      <input
                        type="checkbox"
                        checked={pricingDisclosureAccepted}
                        onChange={(event) => setPricingDisclosureAccepted(event.target.checked)}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#FF7900]"
                      />
                      <span>
                        <span className="block text-[0.86rem] font-black text-[#071226]">I understand and accept this condition.</span>
                        <span className="mt-1 block text-[0.78rem] font-semibold leading-5 text-[#5B6577]">
                          This quote is based on the move size, volume, access details, and inventory I have provided. If those details are inaccurate or incomplete, Wortel Movers may cancel the booking or recover reasonable additional costs incurred, including invoicing me for extra charges required to complete the move.
                        </span>
                        {!pricingDisclosureAccepted ? <span className="mt-2 block text-[0.74rem] font-black uppercase tracking-[0.12em] text-[#C2410C]">Required before payment</span> : null}
                      </span>
                    </label>
                    {funnelError ? <p className="mt-3 rounded-[0.65rem] bg-[#FFF1F2] px-3 py-2 text-[0.78rem] font-bold text-[#BE123C]">{funnelError}</p> : null}
                    {isStartingPayment ? <p className="mt-5 text-[0.86rem] font-black text-[#071226]">Starting secure payment...</p> : null}
                    {stripePromise && stripePayment?.clientSecret ? (
                      <Elements
                        stripe={stripePromise}
                        options={{
                          clientSecret: stripePayment.clientSecret,
                          appearance: {
                            theme: "stripe",
                            variables: {
                              colorPrimary: "#FF7900",
                              colorText: "#071226",
                              borderRadius: "10px",
                            },
                          },
                        }}
                      >
                        <StripePaymentForm amount={price} mode={stripePayment.mode} disabled={!hasCustomerDetails || isSavingFunnel || !pricingDisclosureAccepted} onPaid={handlePaymentSuccess} />
                      </Elements>
                    ) : !isStartingPayment && !funnelError ? (
                      <p className="mt-5 rounded-[0.65rem] bg-[#FFF7ED] px-3 py-2 text-[0.78rem] font-bold text-[#C2410C]">Stripe payment form is not ready yet.</p>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {step === "confirmed" ? (
                <div className="mx-auto max-w-[34rem] text-center">
                  <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#16A34A] text-[#16A34A]">
                    <svg viewBox="0 0 54 54" fill="none" className="h-12 w-12" aria-hidden="true">
                      <path d="M14 28L23 37L41 18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <h2 className="mt-6 text-[1.8rem] font-black text-[#071226]">Your booking is confirmed!</h2>
                  <p className="mt-2 text-[0.95rem] font-medium text-[#071226]">We can't wait to help with your move.</p>
                  <div className="mx-auto mt-6 max-w-[26rem] divide-y divide-[#EBDDCB] rounded-[1rem] border border-[#EBDDCB] bg-white text-left">
                    {[
                      ["Booking Reference", "WM-240524-1001"],
                      ["Date & Time", `${date}, ${time}`],
                      ["From", from || "Plumstead, Cape Town"],
                      ["To", to || "Paarl, Cape Town"],
                      ["Distance", distanceEstimate?.distanceText || "Not calculated"],
                      ["Subtotal", `R${subtotal.toLocaleString("en-ZA")}`],
                      ["VAT", `R${vatAmount.toLocaleString("en-ZA")}`],
                      ["Total Paid", `R${price.toLocaleString("en-ZA")}`],
                    ].map(([label, value]) => (
                      <div key={label} className="grid grid-cols-[1fr_1.4fr] gap-3 px-4 py-3 text-[0.86rem]">
                        <span className="font-medium text-[#071226]">{label}</span>
                        <span className="font-black text-[#071226]">{value}</span>
                      </div>
                    ))}
                  </div>
                  <button type="button" className="mt-6 h-12 w-full max-w-[20rem] rounded-[0.65rem] border border-[#EBDDCB] bg-white text-[0.95rem] font-black text-[#071226]" onClick={closeModal}>
                    Back to Home
                  </button>
                </div>
              ) : null}

              {step === "quoteSent" ? (
                <div className="mx-auto max-w-[32rem] text-center">
                  <Image src="/carrots/email-sent.png" alt="" width={480} height={360} className="mx-auto h-[11rem] w-auto object-contain" />
                  <h2 className="mt-4 text-[1.8rem] font-black text-[#071226]">Your quote has been sent!</h2>
                  <p className="mt-3 text-[0.95rem] font-medium leading-6 text-[#071226]">
                    We've emailed your quote to <span className="font-black">{customerEmail}</span>.
                  </p>
                  <input value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} onBlur={() => setCustomerEmail(sanitizeEmailInput(customerEmail))} className="mx-auto mt-5 h-12 w-full max-w-[24rem] rounded-[0.65rem] border border-[#EBDDCB] bg-white px-4 text-center text-[0.95rem] font-semibold text-[#071226] caret-[#FF7900] placeholder:text-[#6B7280]" />
                  <div className="mt-6 grid gap-3">
                    <button type="button" className="h-12 rounded-[0.65rem] bg-[#FF7900] px-6 text-[0.95rem] font-black text-white" onClick={() => setStep("emailPreview")}>
                      Check Your Email
                    </button>
                    <button type="button" className="h-12 rounded-[0.65rem] border border-[#EBDDCB] bg-white px-6 text-[0.95rem] font-black text-[#071226]" onClick={closeModal}>
                      Back to Home
                    </button>
                  </div>
                </div>
              ) : null}

              {step === "emailPreview" ? (
                <div className="mx-auto max-w-[28rem] rounded-[1rem] border border-[#EBDDCB] bg-white p-5 shadow-[0_16px_44px_rgba(15,23,42,0.08)]">
                  <Image src="/logo/clipped-logo.png" alt="Wortel Movers" width={165} height={80} className="h-10 w-auto object-contain" />
                  <h2 className="mt-5 text-[1.35rem] font-black text-[#071226]">Your moving quote</h2>
                  <p className="mt-3 text-[0.92rem] font-medium text-[#071226]">Hi {customerName || "there"}, thanks for using our instant quote tool. Here's your estimated price.</p>
                  <div className="mt-5 rounded-[0.85rem] bg-[#FFF3E7] p-4">
                    <p className="text-[0.78rem] font-medium text-[#071226]">Your Quote</p>
                    <p className="mt-1 text-[2rem] font-black text-[#071226]">
                      <Money value={price} />
                    </p>
                    <p className="mt-2 text-[0.8rem] font-medium text-[#071226]">Incl. movers, truck & fuel</p>
                    <p className="text-[0.8rem] font-medium text-[#071226]">Incl. VAT: R{vatAmount.toLocaleString("en-ZA")}</p>
                    <p className="text-[0.8rem] font-medium text-[#071226]">No hidden fees</p>
                  </div>
                  <button type="button" className="mt-5 h-12 w-full rounded-[0.65rem] bg-[#FF7900] text-[0.95rem] font-black text-white" onClick={() => setStep("payment")}>
                    View Quote & Book Now
                  </button>
                </div>
              ) : null}

              {step === "enterpriseForm" ? (
                <div className="mx-auto max-w-[34rem]">
                  <p className="text-[0.78rem] font-black uppercase tracking-[0.18em] text-[#FF7900]">Custom quote</p>
                  <h2 className="mt-3 text-[1.8rem] font-black leading-9 text-[#071226]">Request a custom quote</h2>
                  <p className="mt-2 text-[0.95rem] font-medium leading-6 text-[#071226]">Tell us who to contact and we&apos;ll prepare a tailored quote for your enterprise office move.</p>
                  <form id="enterprise-quote-form" className="mt-6 rounded-[1rem] border border-[#EBDDCB] bg-white p-5 shadow-[0_12px_34px_rgba(15,23,42,0.05)]" onSubmit={handleEnterpriseSubmit}>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        className="h-12 rounded-[0.75rem] border border-[#EBDDCB] bg-white px-4 text-[0.95rem] font-semibold text-[#071226] outline-none placeholder:text-[#6B7280] focus:border-[#FF7900]"
                        value={enterpriseName}
                        onChange={(event) => setEnterpriseName(event.target.value)}
                        placeholder="Full Name"
                        autoComplete="name"
                        required
                      />
                      <div className="grid grid-cols-[7.25rem_minmax(0,1fr)] gap-2">
                        <select
                          className="h-12 min-w-0 rounded-[0.75rem] border border-[#EBDDCB] bg-white px-3 text-[0.82rem] font-black text-[#071226] outline-none focus:border-[#FF7900]"
                          value={enterprisePhoneCountryCode}
                          onChange={(event) => setEnterprisePhoneCountryCode(event.target.value)}
                          aria-label="Phone country code"
                        >
                          {PHONE_COUNTRY_CODES.map((country) => (
                            <option key={country.value} value={country.value}>{country.label}</option>
                          ))}
                        </select>
                        <input
                          className="h-12 min-w-0 rounded-[0.75rem] border border-[#EBDDCB] bg-white px-4 text-[0.95rem] font-semibold text-[#071226] outline-none placeholder:text-[#6B7280] focus:border-[#FF7900]"
                          value={enterprisePhone}
                          onChange={(event) => setEnterprisePhone(event.target.value)}
                          onBlur={() => setEnterprisePhone(sanitizePhoneInput(enterprisePhoneCountryCode, enterprisePhone))}
                          placeholder="Phone Number"
                          inputMode="tel"
                          autoComplete="tel-national"
                          required
                        />
                      </div>
                    </div>
                    <input
                      className="mt-3 h-12 w-full rounded-[0.75rem] border border-[#EBDDCB] bg-white px-4 text-[0.95rem] font-semibold text-[#071226] outline-none placeholder:text-[#6B7280] focus:border-[#FF7900]"
                      value={enterpriseEmail}
                      onChange={(event) => setEnterpriseEmail(event.target.value)}
                      onBlur={() => setEnterpriseEmail(sanitizeEmailInput(enterpriseEmail))}
                      placeholder="Email Address"
                      type="email"
                      autoComplete="email"
                      required
                    />
                    <textarea
                      className="mt-3 h-36 w-full resize-none rounded-[0.75rem] border border-[#EBDDCB] bg-white px-4 py-4 text-[0.95rem] font-semibold text-[#071226] outline-none placeholder:text-[#6B7280] focus:border-[#FF7900]"
                      value={enterpriseMessage}
                      onChange={(event) => setEnterpriseMessage(event.target.value)}
                      placeholder="Message"
                    />
                  </form>
                </div>
              ) : null}

              {step === "enterpriseSuccess" ? (
                <div className="mx-auto flex min-h-full max-w-[34rem] flex-col items-center justify-center text-center">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#16A34A] text-[#16A34A]">
                    <svg viewBox="0 0 54 54" fill="none" className="h-12 w-12" aria-hidden="true">
                      <path d="M14 28L23 37L41 18" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <h2 className="mt-6 text-[2rem] font-black text-[#071226]">Request received</h2>
                  <p className="mt-3 text-[1rem] font-medium leading-7 text-[#071226]">We&apos;ve received your details and will be in touch shortly with your quote.</p>
                  <button type="button" className="mt-7 h-12 rounded-[0.65rem] bg-[#FF7900] px-8 text-[0.95rem] font-black text-white shadow-[0_12px_24px_rgba(255,121,0,0.22)]" onClick={closeModal}>
                    Close
                  </button>
                </div>
              ) : null}

            </div>

            {stepOrder.includes(step) || step === "enterpriseForm" ? (
              <div className="absolute bottom-0 left-0 right-0 z-20 border-t border-[#EBDDCB] bg-[#FFFCF6]/95 px-4 py-3 shadow-[0_-16px_34px_rgba(15,23,42,0.06)] backdrop-blur sm:px-7 lg:left-[20rem]">
                {isBreakdownOpen && !isEnterprise && step !== "enterpriseForm" && price > 0 ? (
                  <div className="absolute bottom-[calc(100%+0.6rem)] left-4 right-4 rounded-[1rem] border border-[#EBDDCB] bg-white p-4 shadow-[0_18px_44px_rgba(15,23,42,0.14)] sm:left-7 sm:right-7">
                    <div className="grid gap-3 lg:grid-cols-[repeat(4,minmax(0,1fr))_8rem] lg:items-center">
                      {paidBreakdownItems.map((item, index) => (
                        <div key={`${item.label}-${index}`} className="flex items-center justify-between gap-3 border-b border-[#F1E7DA] pb-2 last:border-b-0 last:pb-0 lg:block lg:border-b-0 lg:border-r lg:pb-0 lg:pr-4 lg:last:border-r-0">
                          <div>
                            <p className="text-[0.75rem] font-black text-[#071226]">{item.label}</p>
                            <p className="text-[0.68rem] font-medium leading-4 text-[#586174]">{item.detail}</p>
                          </div>
                          <p className="text-[0.9rem] font-black text-[#071226]">
                            <Money value={item.amount} />
                          </p>
                        </div>
                      ))}
                      <div className="rounded-[0.85rem] border border-[#FFB46E] bg-[#FFF7ED] p-3 text-right">
                        <p className="text-[0.72rem] font-black text-[#071226]">Estimated Total</p>
                        <p className="mt-1 text-[1.45rem] font-black leading-none text-[#FF7900]">
                          <Money value={price} />
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}

                <div className="grid grid-cols-[minmax(4.4rem,auto)_minmax(0,1fr)_auto_minmax(7.4rem,auto)] items-center gap-2 sm:flex sm:justify-between sm:gap-3">
                  <button type="button" className="h-11 shrink-0 rounded-[0.6rem] border border-[#EBDDCB] bg-white px-3 text-[0.86rem] font-black text-[#071226] disabled:opacity-40 sm:px-4 sm:text-[0.88rem]" disabled={step === "move"} onClick={step === "enterpriseForm" ? () => setStep("details") : goBack}>
                  Back
                  </button>

                  {step !== "enterpriseForm" && !isEnterprise ? (
                    <div className="hidden min-w-0 flex-1 items-center justify-end lg:flex">
                      <div className="text-right">
                        <p className="text-[0.7rem] font-bold text-[#586174]">{livePriceLabel}</p>
                        <p className="text-[1.45rem] font-black leading-none text-[#FF7900]">
                          {hasLivePrice ? <Money value={livePrice} /> : "--"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="hidden flex-1 text-center text-[0.9rem] font-black text-[#071226] lg:block">Custom quote required</div>
                  )}

                  {step !== "enterpriseForm" && !isEnterprise ? (
                    <div className="min-w-0 text-center lg:hidden">
                      <div className="min-w-0">
                        <p className="truncate text-[0.62rem] font-bold leading-4 text-[#586174] sm:text-[0.72rem]">{livePriceLabel}</p>
                        <p className="truncate text-[1.08rem] font-black leading-none text-[#FF7900] sm:text-[1.25rem]">
                          {hasLivePrice ? <Money value={livePrice} /> : "--"}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {step !== "enterpriseForm" && !isEnterprise ? (
                    <button type="button" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EBDDCB] bg-white text-[#071226] disabled:cursor-not-allowed disabled:opacity-40" aria-label="Toggle price breakdown" disabled={price === 0} onClick={() => setIsBreakdownOpen((value) => !value)}>
                      <svg viewBox="0 0 24 24" fill="none" className={`h-5 w-5 transition ${isBreakdownOpen ? "rotate-180" : ""}`} aria-hidden="true">
                        <path d="M7 14L12 9L17 14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  ) : null}

                  <button
                    type={step === "enterpriseForm" ? "submit" : "button"}
                    form={step === "enterpriseForm" ? "enterprise-quote-form" : undefined}
                    className="h-11 shrink-0 rounded-[0.6rem] bg-[#FF7900] px-3 text-[0.86rem] font-black text-white shadow-[0_12px_24px_rgba(255,121,0,0.22)] disabled:cursor-not-allowed disabled:opacity-45 sm:px-7 sm:text-[0.9rem]"
                    disabled={(step === "move" && !hasMoveType) || (step === "details" && !hasRequiredDetails) || (step === "datetime" && !hasVehicleAvailability) || (step === "locations" && (!locationsHaveSelectedPlaces || isUnsupportedRoute || isCheckingServiceArea))}
                    onClick={step === "enterpriseForm" ? undefined : goNext}
                  >
                    {step === "enterpriseForm" ? "Send Request" : step === "review" ? "Get My Price" : "Continue"}
                    <span className="ml-2" aria-hidden="true">
                      →
                    </span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
