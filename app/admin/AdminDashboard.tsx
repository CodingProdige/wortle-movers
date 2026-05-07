"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import PricingManager from "./PricingManager";
import SettingsManager from "./SettingsManager";
import VehicleManager from "./VehicleManager";

type AdminRecord = {
  id: string;
  customer: string;
  email: string;
  phone: string;
  moveType: string;
  amount: number;
  status: string;
  createdAt: string;
  createdAtMs: number;
  bookingDate: string;
  bookingTime: string;
  vehicleId: string;
  vehicleName: string;
  invoiceId: string;
  invoiceNumber: string;
  confirmationEmailStatus: string;
  moveFlowId: string;
  sessionId: string;
  progress: string;
  message: string;
  details: {
    label: string;
    value: string;
  }[];
  selectionDetails: {
    label: string;
    value: string;
  }[];
  costItems: {
    label: string;
    detail: string;
    amount: number;
  }[];
};

type BookingPatch = Partial<Pick<AdminRecord, "status" | "bookingDate" | "bookingTime" | "vehicleId" | "vehicleName" | "invoiceId" | "invoiceNumber">>;
type AvailabilityVehicle = {
  id: string;
  name: string;
  registration: string;
  remainingMoves: number;
};
type DateAvailability = {
  date: string;
  available: boolean;
  checkedVehicles: number;
  totalRemainingMoves: number;
};
type DateRangeValue = "7d" | "30d" | "month" | "year" | "all";

type AdminData = {
  bookings: AdminRecord[];
  quotes: AdminRecord[];
  enquiries: AdminRecord[];
  contactSubmissions: AdminRecord[];
  customers: AdminRecord[];
  invoices: AdminRecord[];
};

const navGroups = [
  {
    label: "Overview",
    items: ["Dashboard"],
  },
  {
    label: "Operations",
    items: ["Bookings", "Vehicles", "Invoices"],
  },
  {
    label: "Sales",
    items: ["Quotes", "Customers", "Enquiries", "Contact Forms"],
  },
  {
    label: "Admin",
    items: ["Pricing", "Settings"],
  },
];
const adminNavItems = navGroups.flatMap((group) => group.items);

function tabSlug(tab: string) {
  return tab.toLowerCase().replace(/\s+/g, "-");
}

function tabFromSlug(slug: string | null) {
  return adminNavItems.find((item) => tabSlug(item) === slug) || "Dashboard";
}

function money(value: number) {
  return `R${value.toLocaleString("en-ZA")}`;
}

function todayDateText() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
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
  return new Date(`${monthText}-01T00:00:00`).toLocaleDateString("en-ZA", { month: "long", year: "numeric" });
}

function calendarCells(monthText: string) {
  const [year, month] = monthText.split("-").map(Number);
  const first = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const blanks = first.getDay();
  return [...Array.from({ length: blanks }, () => ""), ...Array.from({ length: daysInMonth }, (_, index) => `${monthText}-${String(index + 1).padStart(2, "0")}`)];
}

function daysInMonth(monthText: string) {
  const [year, month] = monthText.split("-").map(Number);
  return new Date(year, month, 0).getDate();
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

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function dateRangeStart(value: DateRangeValue) {
  const date = startOfToday();

  if (value === "7d") {
    date.setDate(date.getDate() - 6);
    return date.getTime();
  }

  if (value === "30d") {
    date.setDate(date.getDate() - 29);
    return date.getTime();
  }

  if (value === "month") {
    date.setDate(1);
    return date.getTime();
  }

  if (value === "year") {
    date.setMonth(0, 1);
    return date.getTime();
  }

  return 0;
}

function dateRangeLabel(value: DateRangeValue) {
  const labels: Record<DateRangeValue, string> = {
    "7d": "Past 7 days",
    "30d": "Past 30 days",
    month: "This month",
    year: "This year",
    all: "All time",
  };
  return labels[value];
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-[0.75rem] border border-[#E5E7EB] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)] ${className}`}>{children}</section>;
}

function StatCard({ label, value, change, tone }: { label: string; value: string; change: string; tone: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <span className={`flex h-12 w-12 items-center justify-center rounded-full ${tone} text-[1.4rem] font-black`}>●</span>
        <div>
          <p className="text-[0.78rem] font-bold text-[#586174]">{label}</p>
          <p className="mt-1 text-[1.65rem] font-black leading-none text-[#071226]">{value}</p>
          <p className="mt-2 text-[0.76rem] font-bold text-[#16A34A]">{change}</p>
        </div>
      </div>
    </Card>
  );
}

function OverviewMetric({ label, value, helper }: { label: string; value: string; helper: string }) {
  return (
    <Card className="p-5">
      <p className="text-[0.72rem] font-black uppercase tracking-[0.12em] text-[#586174]">{label}</p>
      <p className="mt-3 text-[1.85rem] font-black leading-none text-[#071226]">{value}</p>
      <p className="mt-2 text-[0.78rem] font-bold leading-5 text-[#586174]">{helper}</p>
    </Card>
  );
}

function SimpleRecordList({ title, rows, empty }: { title: string; rows: AdminRecord[]; empty: string }) {
  return (
    <Card>
      <div className="border-b border-[#E5E7EB] px-5 py-4">
        <h2 className="text-[1rem] font-black text-[#071226]">{title}</h2>
      </div>
      <div className="divide-y divide-[#EEF0F3]">
        {rows.length ? (
          rows.map((row) => (
            <div key={row.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] sm:items-center">
              <div className="min-w-0">
                <p className="truncate text-[0.88rem] font-black text-[#071226]" title={row.customer}>{row.customer || "Unknown"}</p>
                <p className="mt-1 truncate text-[0.76rem] font-bold text-[#586174]" title={row.email || row.phone || "-"}>{row.email || row.phone || "-"}</p>
              </div>
              <div className="min-w-0">
                <p className="truncate text-[0.82rem] font-bold text-[#071226]" title={row.moveType}>{row.moveType || "Move"}</p>
                <p className="mt-1 text-[0.76rem] font-bold text-[#586174]">{row.bookingDate ? `${row.bookingDate}${row.bookingTime ? `, ${row.bookingTime}` : ""}` : row.createdAt}</p>
              </div>
              <div className="flex items-center justify-between gap-3 sm:justify-end">
                <span className="rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[0.7rem] font-black text-[#586174]">{row.status || row.progress || "new"}</span>
                <span className="text-[0.84rem] font-black text-[#071226]">{row.amount ? money(row.amount) : "-"}</span>
              </div>
            </div>
          ))
        ) : (
          <p className="px-5 py-8 text-center text-[0.84rem] font-bold text-[#586174]">{empty}</p>
        )}
      </div>
    </Card>
  );
}

function isSuccessfulEnquiry(row: AdminRecord) {
  const status = row.status.toLowerCase();
  const progress = row.progress.toLowerCase();
  return ["paid", "confirmed", "quote_emailed", "emailed", "quote_ready", "payment"].some((value) => status.includes(value) || progress.includes(value));
}

function DateRangeSelect({ value, onChange }: { value: DateRangeValue; onChange: (value: DateRangeValue) => void }) {
  return (
    <select value={value} onChange={(event) => onChange(event.target.value as DateRangeValue)} className="h-10 rounded-[0.55rem] border border-[#E5E7EB] bg-white px-3 text-[0.82rem] font-black text-[#071226] outline-none focus:border-[#FF7900]">
      <option value="7d">Past 7 days</option>
      <option value="30d">Past 30 days</option>
      <option value="month">This month</option>
      <option value="year">This year</option>
      <option value="all">All time</option>
    </select>
  );
}

function EnquiryAnalytics({ rows, range, onRangeChange }: { rows: AdminRecord[]; range: DateRangeValue; onRangeChange: (value: DateRangeValue) => void }) {
  const analytics = useMemo(() => {
    const start = dateRangeStart(range);
    const filtered = rows.filter((row) => row.createdAtMs && row.createdAtMs >= start);
    const successful = filtered.filter(isSuccessfulEnquiry).length;
    const incomplete = Math.max(0, filtered.length - successful);
    const successRate = filtered.length ? Math.round((successful / filtered.length) * 100) : 0;
    const quotedValue = filtered.reduce((total, row) => total + row.amount, 0);
    const knownCustomers = filtered.filter((row) => row.customer !== "Unknown" || row.email || row.phone).length;

    return { total: filtered.length, successful, incomplete, successRate, quotedValue, knownCustomers };
  }, [range, rows]);

  return (
    <Card className="mb-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[1rem] font-black text-[#071226]">Enquiry analytics</h2>
          <p className="mt-1 text-[0.78rem] font-bold text-[#586174]">Showing metrics for {dateRangeLabel(range).toLowerCase()}.</p>
        </div>
        <DateRangeSelect value={range} onChange={onRangeChange} />
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {[
          ["Total enquiries", String(analytics.total), "Captured in range", "bg-[#DBEAFE] text-[#2563EB]"],
          ["Success rate", `${analytics.successRate}%`, `${analytics.successful} successful`, "bg-[#DCFCE7] text-[#16A34A]"],
          ["Incomplete", String(analytics.incomplete), "Not completed yet", "bg-[#FFF7ED] text-[#FF7900]"],
          ["Known customers", String(analytics.knownCustomers), "Name, email, or phone", "bg-[#EFE7FF] text-[#7C3AED]"],
          ["Quoted value", money(analytics.quotedValue), "Estimated total", "bg-[#FEE2E2] text-[#DC2626]"],
        ].map(([label, value, change, tone]) => (
          <StatCard key={label} label={label} value={value} change={change} tone={tone} />
        ))}
      </div>
    </Card>
  );
}

function DataTable({
  title,
  rows,
  empty,
  bookingActions = false,
  hideAmountAndStatus = false,
  invoiceTable = false,
  customerTable = false,
  onBookingUpdate,
}: {
  title: string;
  rows: AdminRecord[];
  empty: string;
  bookingActions?: boolean;
  hideAmountAndStatus?: boolean;
  invoiceTable?: boolean;
  customerTable?: boolean;
  onBookingUpdate?: (id: string, patch: BookingPatch) => void;
}) {
  const [selectedRow, setSelectedRow] = useState<AdminRecord | null>(null);
  const [page, setPage] = useState(1);
  const [statusDraft, setStatusDraft] = useState("");
  const [notifyCustomerOnStatusChange, setNotifyCustomerOnStatusChange] = useState(true);
  const [isSavingStatus, setIsSavingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("Morning");
  const [rescheduleMonth, setRescheduleMonth] = useState(todayDateText().slice(0, 7));
  const [availability, setAvailability] = useState<{ available: boolean; availableVehicles: AvailabilityVehicle[]; error?: string } | null>(null);
  const [dateAvailability, setDateAvailability] = useState<DateAvailability[]>([]);
  const [isLoadingDateAvailability, setIsLoadingDateAvailability] = useState(false);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [rescheduleMessage, setRescheduleMessage] = useState("");
  const [invoiceMessage, setInvoiceMessage] = useState("");
  const times = ["Morning", "Afternoon", "Evening"];
  const pageSize = 50;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const paginatedRows = rows.slice((page - 1) * pageSize, page * pageSize);
  const dateAvailabilityByDate = useMemo(() => new Map(dateAvailability.map((item) => [item.date, item])), [dateAvailability]);
  const hasSelectedTimeAvailability = Boolean(rescheduleDate && rescheduleTime && isTimeSlotAvailableForDate(rescheduleDate, rescheduleTime));
  const selectedDetails = selectedRow?.details || [];
  const selectedSelections = selectedRow?.selectionDetails || [];
  const selectedCosts = selectedRow?.costItems || [];

  useEffect(() => {
    setPage(1);
  }, [rows, title]);

  useEffect(() => {
    if (!selectedRow) return;
    setStatusDraft(selectedRow.status);
    setNotifyCustomerOnStatusChange(true);
    setStatusMessage("");
    setIsRescheduling(false);
    setRescheduleDate(selectedRow.bookingDate || todayDateText());
    setRescheduleTime(selectedRow.bookingTime || "Morning");
    setRescheduleMonth((selectedRow.bookingDate || todayDateText()).slice(0, 7));
    setAvailability(null);
    setDateAvailability([]);
    setRescheduleMessage("");
    setInvoiceMessage("");
  }, [selectedRow]);

  useEffect(() => {
    if (!selectedRow) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedRow(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedRow]);

  useEffect(() => {
    if (!bookingActions || !isRescheduling || !selectedRow) return;

    let isCancelled = false;
    setIsLoadingDateAvailability(true);

    fetch(`/api/availability?start=${monthStartText(rescheduleMonth)}&days=${daysInMonth(rescheduleMonth)}&moveType=${selectedRow.moveFlowId || "home"}&largeHeavy=false`, { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (!isCancelled) setDateAvailability(Array.isArray(data?.dates) ? data.dates : []);
      })
      .catch(() => {
        if (!isCancelled) setDateAvailability([]);
      })
      .finally(() => {
        if (!isCancelled) setIsLoadingDateAvailability(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [bookingActions, isRescheduling, rescheduleMonth, selectedRow]);

  useEffect(() => {
    if (!bookingActions || !isRescheduling || !selectedRow || !rescheduleDate) return;

    let isCancelled = false;
    setIsCheckingAvailability(true);
    setRescheduleMessage("");

    fetch(`/api/availability?date=${rescheduleDate}&moveType=${selectedRow.moveFlowId || "home"}&largeHeavy=false`, { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (isCancelled) return;
        if (data?.error) {
          setAvailability({ available: false, availableVehicles: [], error: data.error });
        } else {
          setAvailability({ available: Boolean(data?.available), availableVehicles: data?.availableVehicles || [] });
        }
      })
      .catch(() => {
        if (!isCancelled) setAvailability({ available: false, availableVehicles: [], error: "Could not check availability." });
      })
      .finally(() => {
        if (!isCancelled) setIsCheckingAvailability(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [bookingActions, isRescheduling, rescheduleDate, selectedRow]);

  async function updateBookingStatus() {
    if (!selectedRow || !onBookingUpdate) return;
    setIsSavingStatus(true);
    setStatusMessage("");

    const response = await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selectedRow.id, status: statusDraft, notifyCustomer: notifyCustomerOnStatusChange }),
    });
    const data = (await response.json().catch(() => null)) as { error?: string; statusEmailStatus?: string } | null;

    if (response.ok) {
      onBookingUpdate(selectedRow.id, { status: statusDraft });
      setSelectedRow((current) => (current ? { ...current, status: statusDraft } : current));
      const emailSuffix =
        notifyCustomerOnStatusChange
          ? data?.statusEmailStatus === "sent"
            ? " Customer email sent."
            : data?.statusEmailStatus === "failed"
              ? " Customer email failed to send."
              : " Customer email was not sent."
          : "";
      setStatusMessage(`Status updated.${emailSuffix}`);
    } else {
      setStatusMessage(data?.error || "Could not update status.");
    }

    setIsSavingStatus(false);
  }

  async function saveReschedule() {
    if (!selectedRow || !onBookingUpdate) return;
    const vehicle = availability?.availableVehicles?.[0];

    if (!availability?.available || !vehicle || !hasSelectedTimeAvailability) {
      setRescheduleMessage(!hasSelectedTimeAvailability ? "Choose a time slot that has not passed." : "Choose a date with an available vehicle.");
      return;
    }

    setRescheduleMessage("");
    const vehicleName = `${vehicle.name}${vehicle.registration ? ` (${vehicle.registration})` : ""}`;
    const response = await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: selectedRow.id,
        bookingDate: rescheduleDate,
        bookingTime: rescheduleTime,
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        vehicleRegistration: vehicle.registration,
      }),
    });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;

    if (response.ok) {
      const patch = { bookingDate: rescheduleDate, bookingTime: rescheduleTime, vehicleId: vehicle.id, vehicleName };
      onBookingUpdate(selectedRow.id, patch);
      setSelectedRow((current) => (current ? { ...current, ...patch } : current));
      setIsRescheduling(false);
      setRescheduleMessage("Booking rescheduled.");
    } else {
      setRescheduleMessage(data?.error || "Could not reschedule booking.");
    }
  }

  async function generateInvoice() {
    if (!selectedRow || !onBookingUpdate) return;
    setInvoiceMessage("Generating invoice...");
    const response = await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selectedRow.id, generateInvoice: true }),
    });
    const data = (await response.json().catch(() => null)) as { error?: string; invoiceId?: string; invoiceNumber?: string } | null;

    if (response.ok && data?.invoiceId) {
      const patch = { invoiceId: data.invoiceId, invoiceNumber: data.invoiceNumber || "" };
      onBookingUpdate(selectedRow.id, patch);
      setSelectedRow((current) => (current ? { ...current, ...patch } : current));
      setInvoiceMessage("Invoice ready.");
    } else {
      setInvoiceMessage(data?.error || "Could not generate invoice.");
    }
  }

  return (
    <>
      <Card>
        <div className="border-b border-[#E5E7EB] px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[1rem] font-black text-[#071226]">{title}</h2>
              <p className="mt-1 text-[0.76rem] font-bold text-[#586174]">
                Showing {rows.length ? (page - 1) * pageSize + 1 : 0}-{Math.min(page * pageSize, rows.length)} of {rows.length}
              </p>
            </div>
            {totalPages > 1 ? (
              <div className="flex items-center gap-2">
                <button type="button" disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-[0.45rem] border border-[#E5E7EB] px-3 py-2 text-[0.74rem] font-black text-[#071226] disabled:cursor-not-allowed disabled:opacity-40">
                  Previous
                </button>
                <span className="text-[0.78rem] font-black text-[#586174]">Page {page} of {totalPages}</span>
                <button type="button" disabled={page === totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))} className="rounded-[0.45rem] border border-[#E5E7EB] px-3 py-2 text-[0.74rem] font-black text-[#071226] disabled:cursor-not-allowed disabled:opacity-40">
                  Next
                </button>
              </div>
            ) : null}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className={`w-full ${customerTable ? "min-w-[42rem]" : hideAmountAndStatus ? "min-w-[76rem]" : invoiceTable ? "min-w-[84rem]" : "min-w-[92rem]"} table-fixed text-left text-[0.82rem]`}>
            <colgroup>
              {customerTable ? (
                <>
                  <col className="w-[14rem]" />
                  <col className="w-[18rem]" />
                  <col className="w-[10rem]" />
                </>
              ) : (
                <>
                  <col className="w-[8rem]" />
                  <col className="w-[12rem]" />
                  <col className="w-[17rem]" />
                  <col className="w-[12rem]" />
                  <col className="w-[12rem]" />
                  {!invoiceTable ? <col className="w-[13rem]" /> : null}
                  <col className="w-[10rem]" />
                  {!hideAmountAndStatus ? <col className="w-[8rem]" /> : null}
                  {!hideAmountAndStatus ? <col className="w-[9rem]" /> : null}
                  <col className="w-[12rem]" />
                </>
              )}
            </colgroup>
            <thead className="text-[#586174]">
              <tr>
                {customerTable
                  ? ["Customer", "Email", "Phone"].map((header) => (
                    <th key={header} className="whitespace-nowrap px-5 py-3 font-black">{header}</th>
                  ))
                  : invoiceTable
                  ? ["Invoice", "Customer", "Email", "Phone", "Move Type", "Date", "Amount", "Status", "Actions"].map((header) => (
                    <th key={header} className="whitespace-nowrap px-5 py-3 font-black">{header}</th>
                  ))
                  : ["ID", "Customer", "Email", "Phone", "Move Type", "Progress", "Date", ...(!hideAmountAndStatus ? ["Amount", "Status"] : []), "Breakdown"].map((header) => (
                  <th key={header} className="whitespace-nowrap px-5 py-3 font-black">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF0F3]">
              {rows.length ? (
                paginatedRows.map((row) => (
                  <tr key={row.id}>
                    {customerTable ? (
                      <>
                        <td className="truncate whitespace-nowrap px-5 py-3 font-bold text-[#071226]" title={row.customer}>{row.customer || "Unknown"}</td>
                        <td className="truncate whitespace-nowrap px-5 py-3 text-[#071226]" title={row.email || "-"}>{row.email || "-"}</td>
                        <td className="whitespace-nowrap px-5 py-3 text-[#071226]">{row.phone || "-"}</td>
                      </>
                    ) : (
                      <>
                        <td className="whitespace-nowrap px-5 py-3 font-bold text-[#586174]">{invoiceTable ? row.invoiceNumber || `#${row.id.slice(0, 7)}` : `#${row.id.slice(0, 7)}`}</td>
                        <td className="truncate whitespace-nowrap px-5 py-3 font-bold text-[#071226]" title={row.customer}>{row.customer}</td>
                        <td className="truncate whitespace-nowrap px-5 py-3 text-[#071226]" title={row.email || "-"}>{row.email || "-"}</td>
                        <td className="whitespace-nowrap px-5 py-3 text-[#071226]">{row.phone || "-"}</td>
                        <td className="truncate whitespace-nowrap px-5 py-3 text-[#071226]" title={row.moveType}>{row.moveType}</td>
                        {!invoiceTable ? <td className="truncate whitespace-nowrap px-5 py-3 font-bold text-[#071226]" title={row.progress || "-"}>{row.progress || "-"}</td> : null}
                        <td className="whitespace-nowrap px-5 py-3 text-[#071226]">{row.createdAt}</td>
                        {!hideAmountAndStatus ? <td className="whitespace-nowrap px-5 py-3 font-black text-[#071226]">{row.amount ? money(row.amount) : "-"}</td> : null}
                        {!hideAmountAndStatus ? (
                          <td className="px-5 py-3">
                            <span className={`rounded-full px-2 py-1 text-[0.72rem] font-black ${row.status.includes("paid") || row.status.includes("confirmed") ? "bg-[#DCFCE7] text-[#15803D]" : row.status.includes("email") ? "bg-[#EFE7FF] text-[#6D28D9]" : "bg-[#FFF7ED] text-[#EA580C]"}`}>
                              {row.status}
                            </span>
                          </td>
                        ) : null}
                        <td className="px-5 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedRow(row)}
                            className="whitespace-nowrap rounded-[0.45rem] border border-[#FF7900] px-3 py-2 text-[0.74rem] font-black text-[#FF7900] hover:bg-[#FFF3E8]"
                          >
                            {invoiceTable ? "View invoice" : "View breakdown"}
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={customerTable ? 3 : hideAmountAndStatus || invoiceTable ? 8 : 10} className="px-5 py-8 text-center font-bold text-[#586174]">{empty}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {selectedRow ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071226]/45 p-4"
          role="dialog"
          aria-modal="true"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedRow(null);
          }}
        >
          <div className="max-h-[86vh] w-full max-w-[46rem] overflow-hidden rounded-[0.75rem] bg-white shadow-[0_24px_80px_rgba(7,18,38,0.22)]">
            <div className="max-h-[86vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] px-6 py-5">
              <div>
                <h3 className="text-[1.15rem] font-black text-[#071226]">{selectedRow.customer}</h3>
                <p className="mt-1 text-[0.82rem] font-bold text-[#586174]">{selectedRow.progress || selectedRow.status}</p>
              </div>
              <button type="button" onClick={() => setSelectedRow(null)} className="rounded-[0.45rem] border border-[#E5E7EB] px-3 py-1.5 text-[0.82rem] font-black text-[#071226]">
                Close
              </button>
            </div>
            <div className="space-y-6 p-6">
              {!bookingActions && selectedRow.invoiceId ? (
                <section className="rounded-[0.65rem] border border-[#E5E7EB] bg-[#FBFCFD] p-4">
                  <h4 className="text-[0.82rem] font-black uppercase tracking-[0.12em] text-[#586174]">Invoice actions</h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a href={`/api/invoices/${selectedRow.invoiceId}`} target="_blank" className="rounded-[0.55rem] border border-[#E5E7EB] bg-white px-4 py-2 text-[0.82rem] font-black text-[#071226] hover:border-[#FF7900]">
                      View invoice
                    </a>
                    <a href={`/api/invoices/${selectedRow.invoiceId}?download=1`} className="rounded-[0.55rem] border border-[#E5E7EB] bg-white px-4 py-2 text-[0.82rem] font-black text-[#071226] hover:border-[#FF7900]">
                      Download invoice
                    </a>
                  </div>
                </section>
              ) : null}

              {bookingActions ? (
                <section className="rounded-[0.65rem] border border-[#E5E7EB] bg-[#FBFCFD] p-4">
                  <h4 className="text-[0.82rem] font-black uppercase tracking-[0.12em] text-[#586174]">Booking actions</h4>
                  <div className="mt-3 rounded-[0.55rem] bg-white px-3 py-3 text-[0.82rem] font-bold text-[#586174]">
                    Confirmation email: <span className="font-black text-[#071226]">{selectedRow.confirmationEmailStatus || "not sent"}</span>
                  </div>
                  <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto]">
                    <select
                      value={statusDraft}
                      onChange={(event) => setStatusDraft(event.target.value)}
                      className="h-11 rounded-[0.55rem] border border-[#E5E7EB] bg-white px-3 text-[0.86rem] font-black text-[#071226] outline-none focus:border-[#FF7900]"
                    >
                      {["paid", "confirmed", "scheduled", "in_progress", "completed", "cancelled", "pending_payment"].map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                    <button type="button" onClick={updateBookingStatus} disabled={isSavingStatus || statusDraft === selectedRow.status} className="h-11 rounded-[0.55rem] bg-[#071226] px-4 text-[0.82rem] font-black text-white disabled:cursor-not-allowed disabled:opacity-45">
                      {isSavingStatus ? "Saving..." : "Update status"}
                    </button>
                  </div>
                  <label className="mt-3 flex items-start gap-3 rounded-[0.55rem] border border-[#E5E7EB] bg-white px-3 py-3 text-[0.78rem] font-bold text-[#586174]">
                    <input
                      type="checkbox"
                      checked={notifyCustomerOnStatusChange}
                      onChange={(event) => setNotifyCustomerOnStatusChange(event.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#FF7900]"
                    />
                    <span>
                      <span className="block font-black text-[#071226]">Email customer this status update</span>
                      <span className="mt-0.5 block">Sends the customer a booking update email after the status changes.</span>
                    </span>
                  </label>
                  {statusMessage ? <p className="mt-2 text-[0.78rem] font-bold text-[#586174]">{statusMessage}</p> : null}
                  <button type="button" onClick={() => setIsRescheduling((value) => !value)} className="mt-4 rounded-[0.55rem] border border-[#FF7900] px-4 py-2 text-[0.82rem] font-black text-[#FF7900] hover:bg-[#FFF3E8]">
                    {isRescheduling ? "Close reschedule" : "Reschedule booking"}
                  </button>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {selectedRow.invoiceId ? (
                      <>
                        <a href={`/api/invoices/${selectedRow.invoiceId}`} target="_blank" className="rounded-[0.55rem] border border-[#E5E7EB] bg-white px-4 py-2 text-[0.82rem] font-black text-[#071226] hover:border-[#FF7900]">
                          View invoice
                        </a>
                        <a href={`/api/invoices/${selectedRow.invoiceId}?download=1`} className="rounded-[0.55rem] border border-[#E5E7EB] bg-white px-4 py-2 text-[0.82rem] font-black text-[#071226] hover:border-[#FF7900]">
                          Download invoice
                        </a>
                      </>
                    ) : (
                      <button type="button" onClick={generateInvoice} className="rounded-[0.55rem] border border-[#E5E7EB] bg-white px-4 py-2 text-[0.82rem] font-black text-[#071226] hover:border-[#FF7900]">
                        Generate invoice
                      </button>
                    )}
                  </div>
                  {invoiceMessage ? <p className="mt-2 text-[0.78rem] font-bold text-[#586174]">{invoiceMessage}</p> : null}

                  {isRescheduling ? (
                    <div className="mt-4 rounded-[0.65rem] border border-[#EBDDCB] bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button type="button" disabled={rescheduleMonth <= todayDateText().slice(0, 7)} onClick={() => setRescheduleMonth((value) => addMonths(value, -1))} className="h-10 rounded-[0.55rem] border border-[#E5E7EB] px-3 text-[0.78rem] font-black text-[#071226] disabled:cursor-not-allowed disabled:opacity-40">
                          Prev
                        </button>
                        <p className="text-[1rem] font-black text-[#071226]">{monthLabel(rescheduleMonth)}</p>
                        <button type="button" onClick={() => setRescheduleMonth((value) => addMonths(value, 1))} className="h-10 rounded-[0.55rem] border border-[#E5E7EB] px-3 text-[0.78rem] font-black text-[#071226]">
                          Next
                        </button>
                      </div>
                      {isLoadingDateAvailability ? <p className="mt-3 text-[0.76rem] font-bold text-[#586174]">Checking month availability...</p> : null}
                      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[0.64rem] font-black uppercase text-[#586174]">
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day}>{day}</span>)}
                      </div>
                      <div className="mt-2 grid grid-cols-7 gap-1">
                        {calendarCells(rescheduleMonth).map((day, index) => {
                          if (!day) return <span key={`blank-${index}`} className="h-12" />;
                          const availabilityForDay = dateAvailabilityByDate.get(day);
                          const isPast = day < todayDateText();
                          const hasOpenTime = times.some((slot) => isTimeSlotAvailableForDate(day, slot));
                          const canSelect = Boolean(!isPast && availabilityForDay?.available && hasOpenTime);
                          const disabled = !canSelect;
                          const selected = day === rescheduleDate;

                          return (
                            <button key={day} type="button" disabled={disabled} onClick={() => setRescheduleDate(day)} className={`min-h-[4.4rem] rounded-[0.55rem] border px-1 py-2 text-center transition disabled:cursor-not-allowed ${selected ? "border-[#FF7900] bg-[#FFF3E7]" : canSelect ? "border-[#D9F2DF] bg-[#F0FDF4] hover:border-[#16A34A]" : "border-[#E5E7EB] bg-[#F8FAFC] opacity-60"}`}>
                              <span className="block text-[0.9rem] font-black text-[#071226]">{Number(day.slice(-2))}</span>
                              <span className={`mt-1 block text-[0.55rem] font-black leading-3 ${canSelect ? "text-[#15803D]" : "text-[#C2410C]"}`}>
                                {isPast ? "Past" : !hasOpenTime ? "No times" : availabilityForDay?.available ? `${availabilityForDay.totalRemainingMoves} slot${availabilityForDay.totalRemainingMoves === 1 ? "" : "s"}` : "Fully booked"}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="mt-4 grid gap-2 sm:grid-cols-3">
                        {times.map((time) => {
                          const isSlotAvailable = Boolean(rescheduleDate && isTimeSlotAvailableForDate(rescheduleDate, time));

                          return (
                            <button key={time} type="button" disabled={!isSlotAvailable} onClick={() => setRescheduleTime(time)} className={`min-h-11 rounded-[0.55rem] border px-2 py-2 text-[0.82rem] font-black disabled:cursor-not-allowed disabled:opacity-45 ${rescheduleTime === time ? "border-[#FF7900] bg-[#FFF3E7] text-[#FF7900]" : "border-[#E5E7EB] bg-white text-[#071226]"}`}>
                              <span className="block">{time}</span>
                              <span className="mt-0.5 block text-[0.66rem] font-bold text-[#586174]">{timeSlotRanges[time].label}</span>
                              {rescheduleDate === todayDateText() && !isSlotAvailable ? <span className="mt-0.5 block text-[0.62rem] font-black text-[#C2410C]">Passed</span> : null}
                            </button>
                          );
                        })}
                      </div>
                      <div className={`mt-4 rounded-[0.65rem] border px-3 py-3 text-[0.82rem] font-bold ${availability?.available ? "border-[#D9F2DF] bg-[#F0FDF4] text-[#15803D]" : "border-[#FDBA74] bg-[#FFF7ED] text-[#C2410C]"}`}>
                        {isCheckingAvailability ? (
                          "Checking vehicle availability..."
                        ) : availability?.error ? (
                          availability.error
                        ) : availability?.available && !hasSelectedTimeAvailability ? (
                          <span>
                            <span className="block text-[0.9rem] font-black">No remaining time slots for this date.</span>
                            <span className="mt-1 block text-[#071226]">Please choose another available time or the next available day.</span>
                          </span>
                        ) : availability?.available ? (
                          <span>
                            <span className="block text-[0.9rem] font-black">Available for this date.</span>
                            <span className="mt-1 block text-[#071226]">
                              {availability.availableVehicles.length} suitable vehicle{availability.availableVehicles.length === 1 ? "" : "s"} available. Assigned: {availability.availableVehicles[0]?.name} ({availability.availableVehicles[0]?.remainingMoves} move{availability.availableVehicles[0]?.remainingMoves === 1 ? "" : "s"} left that day).
                            </span>
                          </span>
                        ) : (
                          <span>
                            <span className="block text-[0.9rem] font-black">No suitable vehicle is available for this date.</span>
                            <span className="mt-1 block text-[#071226]">Choose another available date from the calendar.</span>
                          </span>
                        )}
                      </div>
                      {rescheduleMessage ? <p className="mt-2 text-[0.78rem] font-bold text-[#586174]">{rescheduleMessage}</p> : null}
                      <button type="button" onClick={saveReschedule} disabled={!availability?.available || !hasSelectedTimeAvailability} className="mt-4 h-11 rounded-[0.55rem] bg-[#FF7900] px-4 text-[0.82rem] font-black text-white disabled:cursor-not-allowed disabled:opacity-45">
                        Save new date
                      </button>
                    </div>
                  ) : null}
                </section>
              ) : null}

              <section>
                <h4 className="text-[0.82rem] font-black uppercase tracking-[0.12em] text-[#586174]">Details</h4>
                <div className="mt-3 divide-y divide-[#EEF0F3] rounded-[0.55rem] border border-[#E5E7EB]">
                  {selectedDetails.map((item) => (
                    <div key={`${item.label}-${item.value}`} className="grid gap-2 px-4 py-3 text-[0.84rem] sm:grid-cols-[10rem_1fr]">
                      <span className="font-bold text-[#586174]">{item.label}</span>
                      <span className="break-words font-black text-[#071226]">{item.value}</span>
                    </div>
                  ))}
                </div>
              </section>

              {selectedSelections.length ? (
                <section>
                  <h4 className="text-[0.82rem] font-black uppercase tracking-[0.12em] text-[#586174]">Selected in funnel</h4>
                  <div className="mt-3 divide-y divide-[#EEF0F3] rounded-[0.55rem] border border-[#E5E7EB]">
                    {selectedSelections.map((item) => (
                      <div key={`${item.label}-${item.value}`} className="grid gap-2 px-4 py-3 text-[0.84rem] sm:grid-cols-[10rem_1fr]">
                        <span className="font-bold text-[#586174]">{item.label}</span>
                        <span className="break-words font-black text-[#071226]">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              {selectedCosts.length ? (
                <section>
                  <h4 className="text-[0.82rem] font-black uppercase tracking-[0.12em] text-[#586174]">Costing breakdown</h4>
                  <div className="mt-3 overflow-hidden rounded-[0.55rem] border border-[#E5E7EB]">
                    <table className="w-full text-left text-[0.84rem]">
                      <tbody className="divide-y divide-[#EEF0F3]">
                        {selectedCosts.map((item) => (
                          <tr key={`${item.label}-${item.amount}`}>
                            <td className="px-4 py-3">
                              <p className="font-black text-[#071226]">{item.label}</p>
                              {item.detail ? <p className="mt-0.5 text-[0.76rem] font-bold text-[#586174]">{item.detail}</p> : null}
                            </td>
                            <td className="px-4 py-3 text-right font-black text-[#071226]">{money(item.amount)}</td>
                          </tr>
                        ))}
                        <tr>
                          <td className="px-4 py-3 font-black text-[#071226]">Total</td>
                          <td className="px-4 py-3 text-right font-black text-[#FF7900]">{selectedRow.amount ? money(selectedRow.amount) : "-"}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>
              ) : null}

              {selectedRow.message ? (
                <section>
                  <h4 className="text-[0.82rem] font-black uppercase tracking-[0.12em] text-[#586174]">Message</h4>
                  <p className="mt-3 whitespace-pre-wrap rounded-[0.55rem] border border-[#E5E7EB] px-4 py-3 text-[0.88rem] font-medium leading-relaxed text-[#071226]">{selectedRow.message}</p>
                </section>
              ) : null}
            </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function CalendarCard() {
  const days = ["Sun 27", "Mon 28", "Tue 29", "Wed 30", "Thu 1", "Fri 2", "Sat 3"];
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[1rem] font-black text-[#071226]">Calendar</h2>
        <button className="rounded-[0.45rem] border border-[#E5E7EB] px-3 py-2 text-[0.78rem] font-black text-[#071226]">Week</button>
      </div>
      <div className="mt-5 grid grid-cols-7 gap-px overflow-hidden rounded-[0.65rem] border border-[#E5E7EB] bg-[#E5E7EB] text-[0.74rem]">
        {days.map((day) => (
          <div key={day} className="min-h-[8rem] bg-white p-2">
            <p className="font-black text-[#071226]">{day}</p>
            {day.includes("30") ? <p className="mt-3 rounded bg-[#DCFCE7] p-2 font-bold text-[#15803D]">Home Move<br />8:00 AM</p> : null}
            {day.includes("29") ? <p className="mt-7 rounded bg-[#DBEAFE] p-2 font-bold text-[#1D4ED8]">Office Move<br />9:00 AM</p> : null}
            {day.includes("1") ? <p className="mt-10 rounded bg-[#FEF3C7] p-2 font-bold text-[#B45309]">Small Move<br />10:30 AM</p> : null}
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function AdminDashboard({ data }: { data: AdminData }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(() => tabFromSlug(searchParams.get("tab")));
  const [bookings, setBookings] = useState(data.bookings);
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [bookingMoveFilter, setBookingMoveFilter] = useState("all");
  const [bookingDateFrom, setBookingDateFrom] = useState("");
  const [bookingDateTo, setBookingDateTo] = useState("");
  const [bookingSearch, setBookingSearch] = useState("");
  const [enquiryDateRange, setEnquiryDateRange] = useState<DateRangeValue>("30d");
  const [dashboardDateRange, setDashboardDateRange] = useState<DateRangeValue>("30d");

  useEffect(() => {
    setActive(tabFromSlug(searchParams.get("tab")));
  }, [searchParams]);

  function selectTab(tab: string) {
    setActive(tab);
    const params = new URLSearchParams(searchParams.toString());

    if (tab === "Dashboard") {
      params.delete("tab");
    } else {
      params.set("tab", tabSlug(tab));
    }

    const query = params.toString();
    router.replace(query ? `/admin?${query}` : "/admin", { scroll: false });
  }
  const dashboardOverview = useMemo(() => {
    const start = dateRangeStart(dashboardDateRange);
    const inRange = (row: AdminRecord) => !start || row.createdAtMs >= start;
    const rangeBookings = bookings.filter(inRange);
    const rangeQuotes = data.quotes.filter(inRange);
    const rangeEnquiries = data.enquiries.filter(inRange);
    const rangeContacts = data.contactSubmissions.filter(inRange);
    const paidBookings = rangeBookings.filter((item) => item.status.includes("paid") || item.status.includes("confirmed"));
    const pendingBookings = rangeBookings.filter((item) => item.status.includes("pending"));
    const completedBookings = rangeBookings.filter((item) => item.status.includes("completed"));
    const revenue = paidBookings.reduce((total, item) => total + item.amount, 0);
    const upcomingBookings = bookings
      .filter((item) => item.bookingDate && item.bookingDate >= todayDateText() && !item.status.includes("cancelled"))
      .sort((a, b) => `${a.bookingDate} ${a.bookingTime}`.localeCompare(`${b.bookingDate} ${b.bookingTime}`))
      .slice(0, 5);
    const recentActivity = [...rangeBookings, ...rangeQuotes, ...rangeContacts, ...rangeEnquiries]
      .sort((a, b) => b.createdAtMs - a.createdAtMs)
      .slice(0, 6);

    return {
      totalBookings: rangeBookings.length,
      paidBookings: paidBookings.length,
      pendingBookings: pendingBookings.length,
      completedBookings: completedBookings.length,
      quoteRequests: rangeQuotes.length,
      contactForms: rangeContacts.length,
      enquiries: rangeEnquiries.length,
      revenue,
      upcomingBookings,
      recentActivity,
    };
  }, [bookings, dashboardDateRange, data.contactSubmissions, data.enquiries, data.quotes]);
  const bookingMoveTypes = useMemo(() => Array.from(new Set(bookings.map((item) => item.moveType).filter(Boolean))), [bookings]);
  const filteredBookings = useMemo(() => {
    const search = bookingSearch.trim().toLowerCase();

    return bookings.filter((booking) => {
      if (bookingStatusFilter !== "all" && booking.status !== bookingStatusFilter) return false;
      if (bookingMoveFilter !== "all" && booking.moveType !== bookingMoveFilter) return false;
      if (bookingDateFrom && (!booking.bookingDate || booking.bookingDate < bookingDateFrom)) return false;
      if (bookingDateTo && (!booking.bookingDate || booking.bookingDate > bookingDateTo)) return false;
      if (search && ![booking.customer, booking.email, booking.phone, booking.moveType, booking.status].join(" ").toLowerCase().includes(search)) return false;
      return true;
    });
  }, [bookingDateFrom, bookingDateTo, bookingMoveFilter, bookingSearch, bookingStatusFilter, bookings]);

  function updateBookingRecord(id: string, patch: BookingPatch) {
    setBookings((current) =>
      current.map((booking) => {
        if (booking.id !== id) return booking;
        const nextDetails = booking.details.map((item) => {
          if (patch.status && item.label === "Status") return { ...item, value: patch.status };
          if (patch.bookingDate && item.label === "Move date") return { ...item, value: patch.bookingDate };
          if (patch.bookingTime && item.label === "Preferred time") return { ...item, value: patch.bookingTime };
          if (patch.vehicleName && item.label === "Vehicle") return { ...item, value: patch.vehicleName };
          if (patch.invoiceNumber && item.label === "Invoice") return { ...item, value: patch.invoiceNumber };
          return item;
        });
        const hasInvoiceDetail = nextDetails.some((item) => item.label === "Invoice");
        return { ...booking, ...patch, details: patch.invoiceNumber && !hasInvoiceDetail ? [...nextDetails, { label: "Invoice", value: patch.invoiceNumber }] : nextDetails };
      }),
    );
  }

  const primaryRows =
    active === "Bookings"
      ? filteredBookings
      : active === "Quotes"
        ? data.quotes
        : active === "Customers"
          ? data.customers
          : active === "Enquiries"
            ? data.enquiries
            : active === "Contact Forms"
              ? data.contactSubmissions
              : active === "Invoices"
                ? data.invoices
                : [];

  return (
    <main className="min-h-screen bg-[#F7F8FA] text-[#071226]">
      <aside className="fixed left-0 top-0 hidden h-screen w-[15rem] bg-[#071A2F] text-white lg:block">
        <div className="px-6 py-7">
          <Image src="/logo/clipped-logo.png" alt="Wortel Movers" width={175} height={85} className="h-12 w-auto object-contain brightness-0 invert" />
        </div>
        <nav className="space-y-5 px-3">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 px-4 text-[0.64rem] font-black uppercase tracking-[0.16em] text-white/38">{group.label}</p>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <button key={item} type="button" onClick={() => selectTab(item)} className={`block w-full rounded-[0.55rem] px-4 py-2.5 text-left text-[0.82rem] font-black ${active === item ? "bg-white/12 text-white" : "text-white/68 hover:bg-white/8 hover:text-white"}`}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      <section className="lg:pl-[15rem]">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E7EB] bg-white px-5 py-4 lg:px-8">
          <div>
            <h1 className="text-[1.35rem] font-black text-[#071226]">{active}</h1>
            <p className="text-[0.82rem] font-medium text-[#586174]">{active === "Settings" ? "Dashboard access and basic controls" : "Overview of bookings, quotes and system activity"}</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={async () => {
                await fetch("/api/admin/session", { method: "DELETE" });
                window.location.href = "/";
              }}
              className="rounded-[0.65rem] bg-[#071A2F] px-4 py-2 text-[0.82rem] font-black text-white"
            >
              Exit
            </button>
          </div>
        </header>

        <div className="p-5 lg:p-8">
          {active === "Dashboard" ? (
            <div className="grid gap-5">
              <Card className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[1.05rem] font-black text-[#071226]">Business overview</h2>
                    <p className="mt-1 text-[0.8rem] font-bold text-[#586174]">Showing clean summary data for {dateRangeLabel(dashboardDateRange).toLowerCase()}.</p>
                  </div>
                  <DateRangeSelect value={dashboardDateRange} onChange={setDashboardDateRange} />
                </div>
              </Card>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <OverviewMetric label="Bookings" value={String(dashboardOverview.totalBookings)} helper={`${dashboardOverview.paidBookings} paid, ${dashboardOverview.pendingBookings} pending`} />
                <OverviewMetric label="Booked revenue" value={money(dashboardOverview.revenue)} helper="Paid or confirmed bookings" />
                <OverviewMetric label="Quotes" value={String(dashboardOverview.quoteRequests)} helper="Quotes emailed or captured" />
                <OverviewMetric label="Enquiries" value={String(dashboardOverview.enquiries + dashboardOverview.contactForms)} helper={`${dashboardOverview.contactForms} contact forms`} />
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                <SimpleRecordList title="Upcoming bookings" rows={dashboardOverview.upcomingBookings} empty="No upcoming bookings scheduled." />
                <SimpleRecordList title="Recent activity" rows={dashboardOverview.recentActivity} empty="No activity in this date range." />
              </div>
            </div>
          ) : active === "Pricing" ? (
            <PricingManager />
          ) : active === "Vehicles" ? (
            <VehicleManager />
          ) : active === "Settings" ? (
            <SettingsManager />
          ) : active === "Bookings" ? (
            <>
              <Card className="mb-5 p-5">
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_1.3fr_auto]">
                  <select value={bookingStatusFilter} onChange={(event) => setBookingStatusFilter(event.target.value)} className="h-11 rounded-[0.55rem] border border-[#E5E7EB] bg-white px-3 text-[0.82rem] font-bold text-[#071226] outline-none focus:border-[#FF7900]">
                    <option value="all">All statuses</option>
                    {["paid", "confirmed", "scheduled", "in_progress", "completed", "cancelled", "pending_payment"].map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                  <select value={bookingMoveFilter} onChange={(event) => setBookingMoveFilter(event.target.value)} className="h-11 rounded-[0.55rem] border border-[#E5E7EB] bg-white px-3 text-[0.82rem] font-bold text-[#071226] outline-none focus:border-[#FF7900]">
                    <option value="all">All move types</option>
                    {bookingMoveTypes.map((moveType) => (
                      <option key={moveType} value={moveType}>{moveType}</option>
                    ))}
                  </select>
                  <input type="date" value={bookingDateFrom} onChange={(event) => setBookingDateFrom(event.target.value)} className="h-11 rounded-[0.55rem] border border-[#E5E7EB] bg-white px-3 text-[0.82rem] font-bold text-[#071226] outline-none focus:border-[#FF7900]" />
                  <input type="date" value={bookingDateTo} onChange={(event) => setBookingDateTo(event.target.value)} className="h-11 rounded-[0.55rem] border border-[#E5E7EB] bg-white px-3 text-[0.82rem] font-bold text-[#071226] outline-none focus:border-[#FF7900]" />
                  <input value={bookingSearch} onChange={(event) => setBookingSearch(event.target.value)} placeholder="Search customer, email, phone" className="h-11 rounded-[0.55rem] border border-[#E5E7EB] bg-white px-3 text-[0.82rem] font-bold text-[#071226] outline-none placeholder:text-[#8A93A3] focus:border-[#FF7900]" />
                  <button type="button" onClick={() => { setBookingStatusFilter("all"); setBookingMoveFilter("all"); setBookingDateFrom(""); setBookingDateTo(""); setBookingSearch(""); }} className="h-11 rounded-[0.55rem] border border-[#E5E7EB] bg-white px-4 text-[0.82rem] font-black text-[#071226] hover:border-[#FF7900]">
                    Clear
                  </button>
                </div>
                <p className="mt-3 text-[0.78rem] font-bold text-[#586174]">Showing {filteredBookings.length} of {bookings.length} bookings.</p>
              </Card>
              <DataTable title={active} rows={primaryRows} empty={`No ${active.toLowerCase()} captured yet.`} bookingActions onBookingUpdate={updateBookingRecord} />
            </>
          ) : active === "Enquiries" ? (
            <>
              <EnquiryAnalytics rows={data.enquiries} range={enquiryDateRange} onRangeChange={setEnquiryDateRange} />
              <DataTable title={active} rows={primaryRows} empty={`No ${active.toLowerCase()} captured yet.`} />
            </>
          ) : active === "Invoices" ? (
            <DataTable title={active} rows={primaryRows} empty="No invoices generated yet." invoiceTable />
          ) : active === "Contact Forms" ? (
            <DataTable title="Contact Form Submissions" rows={primaryRows} empty="No contact form submissions captured yet." hideAmountAndStatus />
          ) : active === "Customers" ? (
            <DataTable title={active} rows={primaryRows} empty="No customers captured yet." customerTable />
          ) : (
            <DataTable title={active} rows={primaryRows} empty={`No ${active.toLowerCase()} captured yet.`} />
          )}
        </div>
      </section>
    </main>
  );
}
