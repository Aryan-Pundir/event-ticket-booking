import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EventCard from "./EventCard.jsx";

const future = new Date(Date.now() + 5 * 864e5).toISOString();
const past = new Date(Date.now() - 864e5).toISOString();
const event = { id: "1", code: "E1", name: "Rock Night", venue: "Arena", category: "concert",
  starts_at: future, ticket_price: "50.00", seats_available: 4 };

it("enables the Book button and calls onBook with the event", async () => {
  const onBook = vi.fn();
  render(<EventCard event={event} onBook={onBook} />);
  await userEvent.click(screen.getByRole("button", { name: "Book" }));
  expect(onBook).toHaveBeenCalledWith(event);
});

it("disables the button when sold out", () => {
  render(<EventCard event={{ ...event, seats_available: 0 }} onBook={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled();
});

it("disables the button when the event has started", () => {
  render(<EventCard event={{ ...event, starts_at: past }} onBook={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Started" })).toBeDisabled();
});
