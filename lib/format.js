function toDate(dateString) {
  return new Date(`${dateString}T00:00:00`);
}

export function formatCampDateLabel(dateString) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(toDate(dateString));
}

export function formatCampTimeRange(startTime, endTime) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "2-digit"
  });

  const baseDate = "2026-01-01";
  const start = new Date(`${baseDate}T${startTime}`);
  const end = new Date(`${baseDate}T${endTime}`);

  return `${formatter.format(start)} - ${formatter.format(end)}`;
}

export function formatMoney(value) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP"
  }).format(Number(value || 0));
}

export function formatDateTime(value) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function getCampDateStatus(dateString) {
  const today = new Date();
  const currentDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return toDate(dateString) < currentDate ? "past" : "upcoming";
}
