import { bookingState } from "./eventState.js";

const NOW = new Date("2030-06-01T12:00:00Z");
const base = { seats_available: 5, starts_at: "2030-06-10T18:00:00Z" };

describe("bookingState", () => {
  it("allows booking an upcoming event with seats", () => {
    expect(bookingState(base, NOW)).toEqual({ disabled: false, label: "Book" });
  });
  it("disables a sold-out event", () => {
    expect(bookingState({ ...base, seats_available: 0 }, NOW)).toEqual({ disabled: true, label: "Sold out" });
  });
  it("disables an event that has already started", () => {
    expect(bookingState({ ...base, starts_at: "2030-06-01T11:59:00Z" }, NOW)).toEqual({ disabled: true, label: "Started" });
  });
  it("treats the exact start time as started", () => {
    expect(bookingState({ ...base, starts_at: NOW.toISOString() }, NOW).disabled).toBe(true);
  });
});
