import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client.js";
import EventForm from "../components/EventForm.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { errorMessage, formatDateTime, formatMoney } from "../lib/format.js";

/** Admin console: add, edit, delete events and add seats. */
export default function AdminPage() {
  const [events, setEvents] = useState(null);
  const [form, setForm] = useState(null); // null = closed, {} = new, {event} = edit
  const [deletingId, setDeletingId] = useState(null);
  const [seatInputs, setSeatInputs] = useState({});
  const notify = useToast();

  const load = useCallback(async () => {
    try { setEvents((await api.get("/api/events")).data); }
    catch (err) { notify(errorMessage(err), "error"); }
  }, [notify]);
  useEffect(() => { load(); }, [load]);

  async function run(promise, okMessage) {
    try { await promise; notify(okMessage); }
    catch (err) { notify(errorMessage(err), "error"); }
    setDeletingId(null);
    load();
  }

  const addSeats = (id) => {
    const seats = Number(seatInputs[id]);
    run(api.post(`/api/events/${id}/add-seats`, { seats }), `Added ${seats} seats.`)
      .then(() => setSeatInputs((s) => ({ ...s, [id]: "" })));
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl font-extrabold">Manage events</h1>
          <p className="mt-1 text-sm text-mute">Showing upcoming events. Events with bookings cannot be deleted.</p>
        </div>
        <button onClick={() => setForm({})} className="rounded-lg bg-violet px-5 py-3 font-semibold text-white hover:bg-violet-dark">Add event</button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="border-b border-ink/10 text-mute">
            <tr>{["Code", "Event", "Starts", "Price", "Seats", "Add seats", "Actions"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {events?.map((e) => (
              <tr key={e.id} className="border-b border-ink/5 last:border-0">
                <td className="px-4 py-3 font-mono text-xs">{e.code}</td>
                <td className="px-4 py-3"><p className="font-semibold">{e.name}</p><p className="text-xs text-mute">{e.venue} · {e.category}</p></td>
                <td className="px-4 py-3">{formatDateTime(e.starts_at)}</td>
                <td className="px-4 py-3">{formatMoney(e.ticket_price)}</td>
                <td className="px-4 py-3 font-semibold">{e.seats_available}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <input type="number" min="1" aria-label={`Seats to add to ${e.name}`} value={seatInputs[e.id] ?? ""}
                      onChange={(ev) => setSeatInputs({ ...seatInputs, [e.id]: ev.target.value })}
                      className="w-20 rounded-lg border border-ink/15 px-2 py-1.5" />
                    <button onClick={() => addSeats(e.id)} disabled={!seatInputs[e.id]}
                      className="rounded-lg bg-ink px-3 py-1.5 font-semibold text-white disabled:opacity-40">Add</button>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {deletingId === e.id ? (
                    <div className="flex gap-2">
                      <button onClick={() => run(api.delete(`/api/events/${e.id}`), "Event deleted.")} className="rounded-lg bg-rose px-3 py-1.5 font-semibold text-white">Delete</button>
                      <button onClick={() => setDeletingId(null)} className="rounded-lg border border-ink/20 px-3 py-1.5 font-semibold">Keep</button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <button onClick={() => setForm({ event: e })} className="rounded-lg border border-ink/20 px-3 py-1.5 font-semibold hover:bg-ink/5">Edit</button>
                      <button onClick={() => setDeletingId(e.id)} className="rounded-lg border border-rose px-3 py-1.5 font-semibold text-rose hover:bg-rose hover:text-white">Delete</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {events?.length === 0 && <p className="p-6 text-mute">No upcoming events yet. Add the first one.</p>}
      </div>

      {form && (
        <EventForm event={form.event} onClose={() => setForm(null)}
          onSaved={(msg) => { setForm(null); notify(msg); load(); }} />
      )}
    </>
  );
}
