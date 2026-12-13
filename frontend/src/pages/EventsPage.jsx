import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client.js";
import BookModal from "../components/BookModal.jsx";
import EventCard from "../components/EventCard.jsx";
import SearchBar from "../components/SearchBar.jsx";
import { errorMessage } from "../lib/format.js";

const EMPTY = { name: "", venue: "", category: "", date_from: "", date_to: "", min_price: "", max_price: "" };

export default function EventsPage() {
  const [filters, setFilters] = useState(EMPTY);
  const [events, setEvents] = useState(null);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);

  const load = useCallback(async () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ""));
    const searching = Object.keys(params).length > 0;
    try {
      const { data } = await api.get(searching ? "/api/events/search" : "/api/events", { params });
      setEvents(data);
      setError("");
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [filters]);

  // Debounce so typing in the search boxes does not fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <>
      <h1 className="text-4xl font-extrabold sm:text-5xl">What’s on</h1>
      <p className="mt-2 max-w-prose text-mute">Upcoming events, soonest first. Pick one and choose how many tickets you need.</p>

      <div className="mt-6">
        <SearchBar filters={filters} onChange={setFilters} onReset={() => setFilters(EMPTY)} />
      </div>

      {error && <p role="alert" className="mt-6 rounded-lg bg-rose/10 p-3 text-sm font-medium text-rose">{error}</p>}

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        {events?.map((e) => <EventCard key={e.id} event={e} onBook={setBooking} />)}
      </div>

      {events === null && !error && <p className="mt-10 text-mute">Loading events…</p>}
      {events?.length === 0 && (
        <p className="mt-10 text-mute">No upcoming events match these filters. Try clearing a filter or widening the dates.</p>
      )}

      {booking && (
        <BookModal event={booking} onClose={() => setBooking(null)}
          onBooked={() => { setBooking(null); load(); }} />
      )}
    </>
  );
}
