/**
 * Whether the "Book" button is usable. Sold-out or already-started events are disabled.
 * `now` is injectable so the rule is easy to test.
 */
export function bookingState(event, now = new Date()) {
  if (new Date(event.starts_at) <= now) return { disabled: true, label: "Started" };
  if (event.seats_available <= 0) return { disabled: true, label: "Sold out" };
  return { disabled: false, label: "Book" };
}
