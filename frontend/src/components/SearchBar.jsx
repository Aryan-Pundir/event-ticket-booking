import { useState } from "react";

const CATEGORIES = ["concert", "conference", "sports", "theatre"];
const field = "w-full rounded-lg border border-ink/15 bg-white px-3 py-2.5 text-sm";

/** Controlled filter bar: name, venue, category chips, plus date and price ranges. */
export default function SearchBar({ filters, onChange, onReset }) {
  const [more, setMore] = useState(false);
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });

  return (
    <section aria-label="Search and filter events" className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={field} placeholder="Search by event name" aria-label="Event name" value={filters.name} onChange={set("name")} />
        <input className={field} placeholder="Search by venue" aria-label="Venue" value={filters.venue} onChange={set("venue")} />
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Category">
        {["", ...CATEGORIES].map((c) => (
          <button key={c || "all"} type="button" aria-pressed={filters.category === c}
            onClick={() => onChange({ ...filters, category: c })}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition-colors ${
              filters.category === c ? "bg-ink text-white" : "bg-white text-ink hover:bg-ink/10"
            }`}>
            {c || "All"}
          </button>
        ))}
        <button type="button" onClick={() => setMore(!more)} aria-expanded={more}
          className="ml-auto text-sm font-semibold text-violet-dark underline-offset-2 hover:underline">
          {more ? "Hide date and price" : "Date and price"}
        </button>
        <button type="button" onClick={onReset} className="text-sm font-semibold text-mute underline-offset-2 hover:underline">Clear all</button>
      </div>

      {more && (
        <div className="grid gap-3 rounded-xl bg-white/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-semibold text-mute">From date
            <input type="date" className={`${field} mt-1`} value={filters.date_from} onChange={set("date_from")} /></label>
          <label className="text-xs font-semibold text-mute">To date
            <input type="date" className={`${field} mt-1`} value={filters.date_to} onChange={set("date_to")} /></label>
          <label className="text-xs font-semibold text-mute">Lowest price
            <input type="number" min="0" step="0.01" className={`${field} mt-1`} value={filters.min_price} onChange={set("min_price")} /></label>
          <label className="text-xs font-semibold text-mute">Highest price
            <input type="number" min="0" step="0.01" className={`${field} mt-1`} value={filters.max_price} onChange={set("max_price")} /></label>
        </div>
      )}
    </section>
  );
}
