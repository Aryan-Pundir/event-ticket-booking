import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { api } from "../api/client.js";
import { ToastProvider } from "../context/ToastContext.jsx";
import BookModal from "./BookModal.jsx";

const event = { id: "abc", name: "Rock Night", venue: "Arena", starts_at: "2030-01-01T20:00:00Z",
  ticket_price: "50.00", seats_available: 3 };

const setup = (props = {}) =>
  render(<ToastProvider><BookModal event={event} onClose={vi.fn()} onBooked={vi.fn()} {...props} /></ToastProvider>);

afterEach(() => vi.restoreAllMocks());

it("starts at 1 ticket and cannot go below 1", () => {
  setup();
  expect(screen.getByLabelText(/how many tickets/i)).toHaveValue(1);
  expect(screen.getByRole("button", { name: /fewer tickets/i })).toBeDisabled();
});

it("cannot exceed the seats available", async () => {
  setup();
  const more = screen.getByRole("button", { name: /more tickets/i });
  await userEvent.click(more);
  await userEvent.click(more);
  expect(screen.getByLabelText(/how many tickets/i)).toHaveValue(3);
  expect(more).toBeDisabled();
});

it("shows the running total", async () => {
  setup();
  await userEvent.click(screen.getByRole("button", { name: /more tickets/i }));
  expect(screen.getByTestId("total")).toHaveTextContent("100");
});

it("posts the chosen quantity to the API", async () => {
  const post = vi.spyOn(api, "post").mockResolvedValue({ data: {} });
  const onBooked = vi.fn();
  setup({ onBooked });
  await userEvent.click(screen.getByRole("button", { name: /more tickets/i }));
  await userEvent.click(screen.getByRole("button", { name: /confirm booking/i }));
  expect(post).toHaveBeenCalledWith("/api/events/abc/book", { tickets: 2 });
  expect(onBooked).toHaveBeenCalled();
});

it("shows the server's error message when booking fails", async () => {
  vi.spyOn(api, "post").mockRejectedValue({ response: { data: { tickets: ["Only 1 seat(s) available."] } } });
  setup();
  await userEvent.click(screen.getByRole("button", { name: /confirm booking/i }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Only 1 seat(s) available.");
});
