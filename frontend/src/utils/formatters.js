const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/**
 * Format a numeric amount in Indian Rupees (e.g. ₹1,499).
 */
export function formatINR(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) {
    return "₹0";
  }
  return inrFormatter.format(Math.round(numeric));
}

/**
 * Format a numeric amount with explicit INR code (e.g. ₹1,499 INR).
 */
export function formatINRWithCode(amount) {
  return `${formatINR(amount)} INR`;
}

export const IST_TIMEZONE = "Asia/Kolkata";

export const IST_SERVICE_HOURS = "08:00 AM – 09:00 PM IST";

export const IST_TIME_SLOTS = [
  "09:00 AM – 10:00 AM IST",
  "10:00 AM – 11:00 AM IST",
  "11:00 AM – 12:00 PM IST",
  "12:00 PM – 01:00 PM IST",
  "02:00 PM – 03:00 PM IST",
  "03:00 PM – 04:00 PM IST",
  "04:00 PM – 05:00 PM IST",
  "05:00 PM – 06:00 PM IST",
  "06:00 PM – 07:00 PM IST",
];

/**
 * Return current calendar date in IST as YYYY-MM-DD for <input type="date" />.
 */
export function getISTDateISO(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;
  return `${year}-${month}-${day}`;
}

/**
 * Format a Date or timestamp into a readable IST clock string (e.g. "01:48 PM IST").
 */
export function formatISTTime(date = new Date()) {
  const formatted = new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);

  return `${formatted.toUpperCase()} IST`;
}

/**
 * Format a Date or ISO date string into an Indian-style date + IST label.
 */
export function formatISTDate(dateInput = new Date()) {
  const date = typeof dateInput === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
    ? new Date(`${dateInput}T00:00:00+05:30`)
    : new Date(dateInput);

  if (Number.isNaN(date.getTime())) {
    return String(dateInput);
  }

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Format full date and time in IST (e.g. "03 Dec 2026, 01:48 PM IST").
 */
export function formatISTDateTime(dateInput = new Date()) {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return String(dateInput);
  }

  return `${formatISTDate(date)}, ${formatISTTime(date)}`;
}

/**
 * Ensure any time string explicitly ends with IST.
 */
export function ensureISTLabel(timeStr) {
  if (!timeStr) return "";
  return /\bIST\b/i.test(timeStr) ? timeStr : `${timeStr} IST`;
}
