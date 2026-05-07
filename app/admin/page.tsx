import { cookies } from "next/headers";

import { ADMIN_COOKIE_NAME, isValidAdminSession } from "@/lib/admin-session";
import { defaultPricingConfig } from "@/lib/default-pricing";
import { db } from "@/lib/firebase-admin";

import AdminDashboard from "./AdminDashboard";
import AdminLogin from "./AdminLogin";

export const dynamic = "force-dynamic";

type RawRecord = {
  id: string;
  customer?: {
    fullName?: string;
    email?: string;
    phone?: string;
  };
  fullName?: string;
  email?: string;
  phone?: string;
  service?: string;
  message?: string;
  status?: string;
  emailStatus?: string;
  quote?: {
    moveType?: string;
    total?: number;
    subtotal?: number;
    vat?: number;
    date?: string;
    time?: string;
    extrasTotal?: number;
    fuelTotal?: number;
    basePrice?: number;
    breakdown?: {
      label?: string;
      detail?: string;
      amount?: number;
    }[];
    selectedOptions?: {
      moveType?: string;
      moveSize?: string;
      moveDetail?: string;
      homeSize?: string;
      officeSize?: string;
      officeEquipment?: string[];
      smallItems?: string[];
      extras?: string[];
      boxQty?: number;
      bubbleWrapRollQty?: number;
      extraLabourerQty?: number;
      extraQuantities?: Record<string, number>;
      extraDetails?: {
        id?: string;
        title?: string;
        subtitle?: string;
        quantity?: number;
        unitLabel?: string;
        unitPrice?: number;
        total?: number;
        kind?: "toggle" | "quantity";
      }[];
    };
    extras?: string[];
  };
  route?: {
    from?: string;
    to?: string;
    distance?: string;
    distanceText?: string;
    distanceKm?: number;
    durationText?: string;
    duration?: string;
    fuelEstimate?: number;
  };
  vehicle?: {
    id?: string;
    name?: string;
    registration?: string;
  } | null;
  vehicleId?: string;
  bookingDate?: string;
  bookingTime?: string;
  invoiceId?: string;
  invoiceNumber?: string;
  confirmationEmailStatus?: string;
  currentStep?: string;
  currentStepNumber?: number;
  furthestStep?: string;
  furthestStepNumber?: number;
  sessionId?: string;
  source?: string;
  createdAt?: {
    toDate?: () => Date;
  };
  updatedAt?: {
    toDate?: () => Date;
  };
};
type RawSelectedOptions = NonNullable<NonNullable<RawRecord["quote"]>["selectedOptions"]>;

function recordDate(record: RawRecord) {
  return record.updatedAt?.toDate?.() || record.createdAt?.toDate?.() || null;
}

function formatDate(record: RawRecord) {
  const date = recordDate(record);
  return date ? date.toLocaleDateString("en-ZA", { day: "2-digit", month: "short", year: "numeric" }) : "-";
}

function money(value?: number) {
  return typeof value === "number" && value > 0 ? `R${value.toLocaleString("en-ZA")}` : "";
}

function detail(label: string, value?: string | number | null) {
  const safeValue = typeof value === "number" ? String(value) : String(value || "").trim();
  return safeValue ? { label, value: safeValue } : null;
}

function isDetail(item: ReturnType<typeof detail>): item is { label: string; value: string } {
  return Boolean(item);
}

function listDetail(label: string, values?: string[]) {
  return values && values.length ? detail(label, values.join(", ")) : null;
}

function normalizeExtras(values?: string[]) {
  return (values || []).map((value) => String(value || "").trim()).filter(Boolean);
}

const pricingExtrasById = new Map(defaultPricingConfig.extras.map((extra) => [extra.id, extra]));
const pricingExtrasByTitle = new Map(defaultPricingConfig.extras.map((extra) => [extra.title.toLowerCase(), extra]));

function pluralizeUnit(unit: string, quantity: number) {
  if (quantity === 1) return unit;
  if (unit.endsWith("s")) return unit;
  if (unit.endsWith("x")) return `${unit}es`;
  return `${unit}s`;
}

function quantityText(quantity: number, unitLabel: string) {
  return `${quantity} ${pluralizeUnit(unitLabel || "item", quantity)}`;
}

function extrasBreakdownItems(selectedOptions: RawSelectedOptions | undefined, selectedExtras: string[], extrasTotal?: number) {
  const total = Number(extrasTotal || 0);
  const savedDetails = Array.isArray(selectedOptions?.extraDetails) ? selectedOptions.extraDetails : [];
  const rows: { label: string; detail: string; amount: number }[] = [];
  const usedExtraLabels = new Set<string>();

  for (const item of savedDetails) {
    const title = String(item.title || "").trim();
    if (!title) continue;

    const quantity = Math.max(1, Number(item.quantity || 1));
    const unitLabel = String(item.unitLabel || (item.kind === "toggle" ? "add-on" : "item")).trim();
    const unitPrice = Number(item.unitPrice || 0);
    const amount = Number(item.total || quantity * unitPrice || pricingExtrasById.get(String(item.id || ""))?.price || 0);

    usedExtraLabels.add(title.toLowerCase());
    rows.push({
      label: `Extra: ${title}`,
      detail: item.kind === "quantity" ? `${quantityText(quantity, unitLabel)} at ${money(unitPrice)} each` : (item.subtitle || "Selected add-on"),
      amount,
    });
  }

  for (const [id, rawQuantity] of Object.entries(selectedOptions?.extraQuantities || {})) {
    const quantity = Number(rawQuantity || 0);
    const option = pricingExtrasById.get(id);

    if (!option || quantity <= 0 || usedExtraLabels.has(option.title.toLowerCase())) continue;

    const unitLabel = option.unitLabel || "item";
    const unitPrice = option.price || 0;
    usedExtraLabels.add(option.title.toLowerCase());
    rows.push({
      label: `Extra: ${option.title}`,
      detail: `${quantityText(quantity, unitLabel)} at ${money(unitPrice)} each`,
      amount: quantity * unitPrice,
    });
  }

  const remainingExtras = selectedExtras.filter((extra) => {
    const normalized = extra.toLowerCase();
    if (usedExtraLabels.has(normalized)) return false;
    return !Array.from(pricingExtrasById.values()).some((option) => {
      const quantity = Number(selectedOptions?.extraQuantities?.[option.id] || 0);
      const unitLabel = option.unitLabel || "item";
      return quantity > 0 && normalized === quantityText(quantity, unitLabel).toLowerCase();
    });
  });
  const knownTotal = rows.reduce((sum, item) => sum + item.amount, 0);
  const remainingTotal = Math.max(0, total - knownTotal);
  const amountPerRemaining = remainingExtras.length && remainingTotal > 0 ? Math.round(remainingTotal / remainingExtras.length) : 0;
  const lastRemainingAmount = remainingTotal > 0 ? Math.max(0, remainingTotal - amountPerRemaining * (remainingExtras.length - 1)) : 0;

  remainingExtras.forEach((extra, index) => {
    const option = pricingExtrasByTitle.get(extra.toLowerCase());
    const amount = option?.price || (index === remainingExtras.length - 1 ? lastRemainingAmount : amountPerRemaining);

    rows.push({
      label: `Extra: ${option?.title || extra}`,
      detail: option?.subtitle || option?.description || "Selected add-on",
      amount: Number(amount || 0),
    });
  });

  return rows;
}

function normalizeRecord(record: RawRecord) {
  const customer = record.customer?.fullName || record.fullName || "Unknown";
  const email = record.customer?.email || record.email || "";
  const phone = record.customer?.phone || record.phone || "";
  const moveType = record.quote?.moveType || record.service || "Move";
  const amount = Number(record.quote?.total || 0);
  const status = record.status || record.emailStatus || "new";
  const createdAt = formatDate(record);
  const createdAtMs = recordDate(record)?.getTime() || 0;
  const progress = record.furthestStep || record.currentStep || "";
  const selectedOptions = record.quote?.selectedOptions;
  const selectedExtras = normalizeExtras(selectedOptions?.extras || (Array.isArray(record.quote?.extras) ? record.quote.extras as string[] : []));
  const distance = record.route?.distanceText || record.route?.distance || (record.route?.distanceKm ? `${record.route.distanceKm} km` : "");
  const bookingDate = record.bookingDate || record.quote?.date || "";
  const bookingTime = record.bookingTime || record.quote?.time || "";
  const moveFlowId = /office/i.test(moveType) ? "office" : /small/i.test(moveType) ? "small" : "home";
  const vehicle = record.vehicle?.name
    ? `${record.vehicle.name}${record.vehicle.registration ? ` (${record.vehicle.registration})` : ""}`
    : "";
  const details = [
    detail("Customer", customer),
    detail("Email", email),
    detail("Phone", phone),
    detail("Move type", moveType),
    detail("Status", status),
    detail("Progress", progress),
    detail("Submitted", createdAt),
    detail("Amount", money(amount)),
    detail("From", record.route?.from),
    detail("To", record.route?.to),
    detail("Distance", distance),
    detail("Drive time", record.route?.durationText || record.route?.duration),
    detail("Move date", bookingDate),
    detail("Preferred time", bookingTime),
    detail("Vehicle", vehicle),
    detail("Source", record.source),
  ].filter(isDetail);
  const selectionDetails = [
    detail("Move type", selectedOptions?.moveType),
    detail("Move size", selectedOptions?.moveSize),
    detail("Move detail", selectedOptions?.moveDetail),
    detail("Home size", selectedOptions?.homeSize),
    detail("Office size", selectedOptions?.officeSize),
    listDetail("Office equipment", selectedOptions?.officeEquipment),
    listDetail("Small items", selectedOptions?.smallItems),
    listDetail("Extras selected", selectedExtras),
    detail("Moving boxes", selectedOptions?.boxQty ? `${selectedOptions.boxQty} boxes` : ""),
    detail("Bubble wrap", selectedOptions?.bubbleWrapRollQty ? `${selectedOptions.bubbleWrapRollQty} rolls` : ""),
    detail("Extra labourers", selectedOptions?.extraLabourerQty ? `${selectedOptions.extraLabourerQty}` : ""),
  ].filter(isDetail);
  const costItems = [
    ...(record.quote?.breakdown || []).flatMap((item) => {
      const label = item.label || "Item";
      const isExtrasLine = /extras/i.test(label);

      if (isExtrasLine && selectedExtras.length) {
        return extrasBreakdownItems(selectedOptions, selectedExtras, Number(item.amount || record.quote?.extrasTotal || 0));
      }

      return [{
        label,
        detail: item.detail || (isExtrasLine ? selectedExtras.join(", ") : ""),
        amount: Number(item.amount || 0),
      }];
    }),
    ...(record.quote?.breakdown?.length
      ? []
      : [
          record.quote?.basePrice ? { label: "Base price", detail: "", amount: record.quote.basePrice } : null,
          record.route?.fuelEstimate ? { label: "Fuel estimate", detail: distance, amount: Number(record.route.fuelEstimate) } : null,
          record.quote?.extrasTotal ? extrasBreakdownItems(selectedOptions, selectedExtras, record.quote.extrasTotal) : null,
          record.quote?.vat ? { label: "VAT", detail: "15%", amount: record.quote.vat } : null,
        ].filter(Boolean).flat() as { label: string; detail: string; amount: number }[]),
  ].filter((item) => item.amount > 0 || item.label.startsWith("Extra:"));

  return {
    id: record.id,
    customer,
    email,
    phone,
    moveType,
    amount,
    status,
    createdAt,
    createdAtMs,
    progress,
    bookingDate,
    bookingTime,
    vehicleId: record.vehicleId || record.vehicle?.id || "",
    vehicleName: vehicle,
    invoiceId: record.invoiceId || "",
    invoiceNumber: record.invoiceNumber || "",
    confirmationEmailStatus: record.confirmationEmailStatus || "",
    moveFlowId,
    sessionId: record.sessionId || "",
    message: record.message || "",
    details,
    selectionDetails,
    costItems,
  };
}

function normalizeContactRecord(record: RawRecord) {
  const customer = record.fullName || record.customer?.fullName || "Unknown";
  const email = record.email || record.customer?.email || "";
  const phone = record.phone || record.customer?.phone || "";
  const service = record.service || "Contact form";
  const status = record.emailStatus || record.status || "received";
  const createdAt = formatDate(record);
  const createdAtMs = recordDate(record)?.getTime() || 0;
  const message = record.message || "";

  return {
    id: record.id,
    customer,
    email,
    phone,
    moveType: service,
    amount: 0,
    status,
    createdAt,
    createdAtMs,
    progress: "Contact form",
    bookingDate: "",
    bookingTime: "",
    vehicleId: "",
    vehicleName: "",
    invoiceId: "",
    invoiceNumber: "",
    confirmationEmailStatus: "",
    moveFlowId: "",
    sessionId: record.sessionId || "",
    message,
    details: [
      detail("Customer", customer),
      detail("Email", email),
      detail("Phone", phone),
      detail("Service", service),
      detail("Email status", status),
      detail("Submitted", createdAt),
      detail("Source", record.source),
    ].filter(isDetail),
    selectionDetails: [],
    costItems: [],
  };
}

async function getCollection(name: string, orderField = "createdAt", limit = 50) {
  try {
    const snapshot = await db.collection(name).orderBy(orderField, "desc").limit(limit).get();
    return snapshot.docs.map((doc) => normalizeRecord({ id: doc.id, ...doc.data() } as RawRecord));
  } catch (error) {
    console.warn(`Could not load ${name}:`, error);
    return [];
  }
}

async function getContactSubmissions() {
  try {
    const snapshot = await db.collection("contactMessages").orderBy("createdAt", "desc").limit(500).get();
    return snapshot.docs.map((doc) => normalizeContactRecord({ id: doc.id, ...doc.data() } as RawRecord));
  } catch (error) {
    console.warn("Could not load contactMessages:", error);
    return [];
  }
}

async function getInvoices() {
  try {
    const snapshot = await db.collection("invoices").orderBy("createdAt", "desc").limit(500).get();
    return snapshot.docs.map((doc) => {
      const data = doc.data() as {
        bookingId?: string;
        invoiceNumber?: string;
        customer?: { fullName?: string; email?: string; phone?: string };
        quote?: { moveType?: string };
        total?: number;
        status?: string;
        createdAt?: { toDate?: () => Date };
        issuedAt?: { toDate?: () => Date };
      };
      const date = data.issuedAt?.toDate?.() || data.createdAt?.toDate?.();
      return {
        id: doc.id,
        customer: data.customer?.fullName || "Unknown",
        email: data.customer?.email || "",
        phone: data.customer?.phone || "",
        moveType: data.quote?.moveType || "Invoice",
        amount: Number(data.total || 0),
        status: data.status || "issued",
        createdAt: date ? date.toLocaleDateString("en-ZA", { day: "2-digit", month: "short", year: "numeric" }) : "-",
        createdAtMs: date?.getTime() || 0,
        bookingDate: "",
        bookingTime: "",
        vehicleId: "",
        vehicleName: "",
        invoiceId: doc.id,
        invoiceNumber: data.invoiceNumber || "",
        confirmationEmailStatus: "",
        moveFlowId: "",
        sessionId: "",
        progress: data.invoiceNumber || "Invoice",
        message: data.bookingId ? `Booking ID: ${data.bookingId}` : "",
        details: [
          detail("Invoice", data.invoiceNumber),
          detail("Customer", data.customer?.fullName),
          detail("Email", data.customer?.email),
          detail("Phone", data.customer?.phone),
          detail("Booking ID", data.bookingId),
          detail("Status", data.status || "issued"),
          detail("Total", money(Number(data.total || 0))),
        ].filter(isDetail),
        selectionDetails: [],
        costItems: [],
      };
    });
  } catch (error) {
    console.warn("Could not load invoices:", error);
    return [];
  }
}

function replaceDetailValue(details: { label: string; value: string }[], label: string, value: string) {
  if (!value) return details;
  const exists = details.some((item) => item.label === label);
  return exists ? details.map((item) => (item.label === label ? { ...item, value } : item)) : [...details, { label, value }];
}

function isPaidRecord(record: ReturnType<typeof normalizeRecord>) {
  const status = record.status.toLowerCase();
  return status.includes("paid") || status.includes("confirmed") || Boolean(record.invoiceId);
}

function reconcileEnquiriesWithBookings(enquiries: ReturnType<typeof normalizeRecord>[], bookings: ReturnType<typeof normalizeRecord>[]) {
  const paidBookings = bookings.filter(isPaidRecord);
  const bookingBySession = new Map(paidBookings.filter((booking) => booking.sessionId).map((booking) => [booking.sessionId, booking]));

  return enquiries.map((enquiry) => {
    const sessionMatch = enquiry.sessionId ? bookingBySession.get(enquiry.sessionId) : null;
    const bookingMatch =
      sessionMatch ||
      paidBookings.find((booking) => {
        if (!enquiry.email || booking.email !== enquiry.email) return false;
        if (enquiry.amount > 0 && booking.amount > 0 && enquiry.amount !== booking.amount) return false;
        if (enquiry.moveType && booking.moveType && enquiry.moveType !== booking.moveType) return false;
        return true;
      });

    if (!bookingMatch) return enquiry;

    let details = enquiry.details;
    details = replaceDetailValue(details, "Status", "paid");
    details = replaceDetailValue(details, "Progress", "Booked");
    details = replaceDetailValue(details, "Linked booking", `#${bookingMatch.id.slice(0, 7)}`);
    details = replaceDetailValue(details, "Move date", bookingMatch.bookingDate);
    details = replaceDetailValue(details, "Preferred time", bookingMatch.bookingTime);
    details = replaceDetailValue(details, "Vehicle", bookingMatch.vehicleName);
    details = replaceDetailValue(details, "Invoice", bookingMatch.invoiceNumber);

    return {
      ...enquiry,
      status: "paid",
      progress: "Booked",
      amount: bookingMatch.amount || enquiry.amount,
      bookingDate: bookingMatch.bookingDate || enquiry.bookingDate,
      bookingTime: bookingMatch.bookingTime || enquiry.bookingTime,
      vehicleId: bookingMatch.vehicleId || enquiry.vehicleId,
      vehicleName: bookingMatch.vehicleName || enquiry.vehicleName,
      invoiceId: bookingMatch.invoiceId || enquiry.invoiceId,
      invoiceNumber: bookingMatch.invoiceNumber || enquiry.invoiceNumber,
      confirmationEmailStatus: bookingMatch.confirmationEmailStatus || enquiry.confirmationEmailStatus,
      details,
      costItems: bookingMatch.costItems.length ? bookingMatch.costItems : enquiry.costItems,
      selectionDetails: bookingMatch.selectionDetails.length ? bookingMatch.selectionDetails : enquiry.selectionDetails,
    };
  });
}

function removeQuotesThatBecameBookings(quotes: ReturnType<typeof normalizeRecord>[], bookings: ReturnType<typeof normalizeRecord>[]) {
  const paidBookings = bookings.filter(isPaidRecord);
  const paidSessionIds = new Set(paidBookings.map((booking) => booking.sessionId).filter(Boolean));

  return quotes.filter((quote) => {
    if (quote.sessionId && paidSessionIds.has(quote.sessionId)) return false;

    return !paidBookings.some((booking) => {
      if (!quote.email || quote.email !== booking.email) return false;
      if (quote.amount > 0 && booking.amount > 0 && quote.amount !== booking.amount) return false;
      if (quote.moveType && booking.moveType && quote.moveType !== booking.moveType) return false;
      return true;
    });
  });
}

export default async function AdminPage() {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  if (!isValidAdminSession(session)) {
    return <AdminLogin />;
  }

  const [bookings, quotes, contactSubmissions, funnelEnquiries, customers, invoices] = await Promise.all([
    getCollection("funnelBookings", "createdAt", 500),
    getCollection("funnelQuotes"),
    getContactSubmissions(),
    getCollection("funnelEnquiries", "updatedAt", 500),
    getCollection("customers"),
    getInvoices(),
  ]);

  const reconciledEnquiries = reconcileEnquiriesWithBookings(funnelEnquiries, bookings);
  const openQuotes = removeQuotesThatBecameBookings(quotes, bookings);

  return <AdminDashboard data={{ bookings, quotes: openQuotes, enquiries: reconciledEnquiries, contactSubmissions, customers, invoices }} />;
}
