export const PHONE_COUNTRY_CODES = [
  { value: "+27", label: "ZA +27" },
  { value: "+264", label: "NA +264" },
  { value: "+267", label: "BW +267" },
  { value: "+263", label: "ZW +263" },
  { value: "+1", label: "US +1" },
  { value: "+44", label: "UK +44" },
];

export function sanitizeEmailInput(value: unknown) {
  return typeof value === "string" ? value.trim().toLowerCase().slice(0, 180) : "";
}

export function sanitizePhoneInput(countryCode: string, value: unknown) {
  if (typeof value !== "string") return "";

  const raw = value.trim();
  if (!raw) return "";

  if (raw.startsWith("+")) {
    const digits = raw.replace(/\D/g, "");
    return digits ? `+${digits}` : "";
  }

  const callingCode = countryCode.replace(/\D/g, "") || "27";
  const localNumber = raw.replace(/\D/g, "").replace(/^0+/, "");

  return localNumber ? `+${callingCode}${localNumber}` : "";
}
