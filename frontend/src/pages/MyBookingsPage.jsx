import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { useToast } from "../context/ToastContext.jsx";
import { errorMessage, formatDateTime, formatMoney } from "../lib/format.js";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);
  const notify = useToast();

  const load = useCallback(async () => {
    try {
      setBookings((await api.get("/api/bookings/me")).data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function cancel(id) {
    try {
      await api.post(`/api/bookings/${id}/cancel`);
      notify("Booking cancelled. Your seats were released.");
    } catch (err) {
      notify(errorMessage(err), "error");
    }
    setConfirmingId(null);
    load();
  }

  return (
    <>
      <h1 className="text-4xl font-extrabold">My bookings</h1>
      {error && <p role="alert" className="mt-4 text-rose">{error}</p>}
      {bookings === null && !error && <p className="mt-6 text-mute">Loading your bookings…</p>}
      {bookings?.length === 0 && (
        <p className="mt-6 text-mute">You have no bookings yet. <Link className="font-semibold text-violet-dark underline" to="/">Browse events</Link> to book your first tickets.</p>
      )}

      <ul className="mt-8 space-y-4">
        {bookings?.map((b) => {
          const cancelled = b.status === "cancelled";
          return (
            <li key={b.id} className={`ticket-wrap ${cancelled ? "ticket-sold" : ""}`}>
              <div className="ticket">
                <div className="flex-1 p-5">
                  <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${cancelled ? "bg-ink/10 text-mute" : "bg-mint/15 text-mint"}`}>
                    {cancelled ? "Cancelled" : "Confirmed"}
                  </span>
                  <h2 className="mt-2 text-xl font-bold">{b.event_name}</h2>
                  <p className="text-sm text-mute">{b.event_venue} · {formatDateTime(b.event_starts_at)}</p>
                  <p className="mt-2 text-xs text-mute">Booked {formatDateTime(b.booked_at)}</p>
                </div>
                <div className="ticket-stub flex flex-row items-center justify-between gap-3 p-5 sm:flex-col sm:items-stretch sm:justify-center">
                  <div className="sm:text-center">
                    <p className="font-display text-2xl font-extrabold">{formatMoney(b.total_price)}</p>
                    <p className="text-xs text-mute">{b.tickets} ticket{b.tickets > 1 ? "s" : ""}</p>
                  </div>
                  {b.can_cancel && (confirmingId === b.id ? (
                    <div className="flex gap-2">
                      <button onClick={() => cancel(b.id)} className="flex-1 rounded-lg bg-rose px-3 py-2 text-sm font-semibold text-white">Yes, cancel</button>
                      <button onClick={() => setConfirmingId(null)} className="flex-1 rounded-lg border border-ink/20 px-3 py-2 text-sm font-semibold">Keep</button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmingId(b.id)}
                      className="rounded-lg border border-rose px-4 py-2.5 text-sm font-semibold text-rose hover:bg-rose hover:text-white">Cancel</button>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
