const money = new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" });
const dateTime = new Intl.DateTimeFormat(undefined, {
  weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
});

export const formatMoney = (value) => money.format(Number(value));
export const formatDateTime = (iso) => dateTime.format(new Date(iso));

/** ISO string -> value for <input type="datetime-local"> (local time). */
export function toLocalInput(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Turn any DRF error response into one readable sentence. */
export function errorMessage(err) {
  const data = err?.response?.data;
  if (!data) return err?.message === "Network Error" ? "Cannot reach the server. Is the backend running?" : "Something went wrong.";
  if (typeof data === "string") return data;
  if (data.detail) return String(data.detail);
  if (Array.isArray(data)) return data.join(" ");
  return Object.entries(data)
    .map(([field, msgs]) => `${field}: ${[].concat(msgs).join(" ")}`)
    .join(" ");
}
