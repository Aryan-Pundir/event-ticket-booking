import { useState } from "react";
import { api } from "../api/client.js";
import { useToast } from "../context/ToastContext.jsx";
import { errorMessage, formatDateTime, formatMoney } from "../lib/format.js";
import Modal from "./Modal.jsx";

/** Lets the user choose how many tickets to book (1..seats available). */
export default function BookModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const notify = useToast();

  const max = event.seats_available;
  const clamp = (n) => Math.min(max, Math.max(1, Number.isFinite(n) ? n : 1));
  const total = Number(event.ticket_price) * tickets;

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await api.post(`/api/events/${event.id}/book`, { tickets });
      notify(`Booked ${tickets} ticket${tickets > 1 ? "s" : ""} for ${event.name}.`);
      onBooked();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Modal title={`Book ${event.name}`} onClose={onClose}>
      <p className="mt-1 text-sm text-mute">{event.venue} · {formatDateTime(event.starts_at)}</p>

      <label htmlFor="tickets" className="mt-6 block text-sm font-semibold">How many tickets?</label>
      <div className="mt-2 flex items-center gap-3">
        <button type="button" aria-label="Fewer tickets" onClick={() => setTickets(clamp(tickets - 1))}
          disabled={tickets <= 1} className="h-11 w-11 rounded-lg border border-ink/20 text-xl font-bold disabled:opacity-40">−</button>
        <input id="tickets" type="number" min={1} max={max} value={tickets}
          onChange={(e) => setTickets(clamp(parseInt(e.target.value, 10)))}
          className="h-11 w-20 rounded-lg border border-ink/20 text-center text-lg font-semibold" />
        <button type="button" aria-label="More tickets" onClick={() => setTickets(clamp(tickets + 1))}
          disabled={tickets >= max} className="h-11 w-11 rounded-lg border border-ink/20 text-xl font-bold disabled:opacity-40">+</button>
        <span className="text-sm text-mute">{max} available</span>
      </div>

      <div className="mt-6 flex items-baseline justify-between border-t-2 border-dashed border-ink/15 pt-4">
        <span className="text-sm text-mute">{tickets} × {formatMoney(event.ticket_price)}</span>
        <span className="font-display text-3xl font-extrabold" data-testid="total">{formatMoney(total)}</span>
      </div>

      {error && <p role="alert" className="mt-4 rounded-lg bg-rose/10 p-3 text-sm font-medium text-rose">{error}</p>}

      <div className="mt-6 flex gap-3">
        <button onClick={onClose} className="flex-1 rounded-lg border border-ink/20 py-3 font-semibold hover:bg-ink/5">Not now</button>
        <button onClick={confirm} disabled={busy}
          className="flex-1 rounded-lg bg-violet py-3 font-semibold text-white hover:bg-violet-dark disabled:opacity-60">
          {busy ? "Booking…" : "Confirm booking"}
        </button>
      </div>
    </Modal>
  );
}
