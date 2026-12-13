import { useState } from "react";
import { api } from "../api/client.js";
import { errorMessage, toLocalInput } from "../lib/format.js";
import Modal from "./Modal.jsx";

const input = "mt-1 w-full rounded-lg border border-ink/15 px-3 py-2.5";
const BLANK = { code: "", name: "", venue: "", category: "concert", starts_at: "", ticket_price: "", seats_available: "" };

/** Create (no `event`) or edit (with `event`) form for admins. */
export default function EventForm({ event, onClose, onSaved }) {
  const editing = !!event;
  const [form, setForm] = useState(editing ? { ...event, starts_at: toLocalInput(event.starts_at) } : BLANK);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body = {
      code: form.code.trim(), name: form.name, venue: form.venue, category: form.category,
      starts_at: new Date(form.starts_at).toISOString(),
      ticket_price: form.ticket_price, seats_available: Number(form.seats_available),
    };
    try {
      if (editing) await api.put(`/api/events/${event.id}`, body);
      else await api.post("/api/events", body);
      onSaved(editing ? "Event updated." : "Event created.");
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Modal title={editing ? "Edit event" : "Add an event"} onClose={onClose}>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <label className="block text-sm font-semibold">Event code (must be unique)
          <input className={input} value={form.code} onChange={set("code")} required maxLength={30} /></label>
        <label className="block text-sm font-semibold">Name
          <input className={input} value={form.name} onChange={set("name")} required /></label>
        <label className="block text-sm font-semibold">Venue
          <input className={input} value={form.venue} onChange={set("venue")} required /></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm font-semibold">Category
            <select className={input} value={form.category} onChange={set("category")}>
              {["concert", "conference", "sports", "theatre"].map((c) => <option key={c}>{c}</option>)}
            </select></label>
          <label className="block text-sm font-semibold">Starts
            <input type="datetime-local" className={input} value={form.starts_at} onChange={set("starts_at")} required /></label>
          <label className="block text-sm font-semibold">Ticket price
            <input type="number" min="0" step="0.01" className={input} value={form.ticket_price} onChange={set("ticket_price")} required /></label>
          <label className="block text-sm font-semibold">Seats available
            <input type="number" min="0" step="1" className={input} value={form.seats_available} onChange={set("seats_available")} required /></label>
        </div>
        {error && <p role="alert" className="rounded-lg bg-rose/10 p-3 text-sm font-medium text-rose">{error}</p>}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-ink/20 py-3 font-semibold">Cancel</button>
          <button disabled={busy} className="flex-1 rounded-lg bg-violet py-3 font-semibold text-white hover:bg-violet-dark disabled:opacity-60">
            {busy ? "Saving…" : "Save event"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
