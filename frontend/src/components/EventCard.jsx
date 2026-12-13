import { bookingState } from "../lib/eventState.js";
import { formatDateTime, formatMoney } from "../lib/format.js";

const CATEGORY_STYLE = {
  concert: "bg-violet/10 text-violet-dark",
  conference: "bg-mint/15 text-mint",
  sports: "bg-amber/40 text-ink",
  theatre: "bg-rose/10 text-rose",
};

/** One event, drawn as a ticket. The stub on the right carries price + the Book button. */
export default function EventCard({ event, onBook }) {
  const { disabled, label } = bookingState(event);
  const low = !disabled && event.seats_available <= 10;

  return (
    <div className={`ticket-wrap ${disabled ? "ticket-sold" : ""}`}>
      <article className="ticket" aria-label={event.name}>
        <div className="flex-1 p-5">
          <span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold capitalize ${CATEGORY_STYLE[event.category] ?? ""}`}>
            {event.category}
          </span>
          <h3 className="mt-2 text-xl font-bold leading-tight">{event.name}</h3>
          <p className="mt-1 text-sm text-mute">{event.venue}</p>
          <p className="mt-3 text-sm font-semibold">{formatDateTime(event.starts_at)}</p>
          <p className="mt-1 text-xs text-mute">Code {event.code}</p>
        </div>

        <div className="ticket-stub flex flex-row items-center justify-between gap-3 p-5 sm:flex-col sm:items-stretch sm:justify-center">
          <div className="sm:text-center">
            <p className="font-display text-2xl font-extrabold">{formatMoney(event.ticket_price)}</p>
            <p className={`text-xs ${low ? "font-semibold text-rose" : "text-mute"}`}>
              {event.seats_available === 0 ? "No seats left" : `${event.seats_available} seats left`}
            </p>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onBook(event)}
            className="rounded-lg bg-violet px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-dark disabled:cursor-not-allowed disabled:bg-ink/25 disabled:text-ink/60"
          >
            {label}
          </button>
        </div>
      </article>
    </div>
  );
}
