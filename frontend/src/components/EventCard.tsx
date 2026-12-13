
import type { Event } from "../types";

interface EventCardProps {
  event: Event;
  onBook: (event: Event) => void;
}

const EventCard = ({ event, onBook }: EventCardProps) => {
  const started = new Date(event.dateTime).getTime() <= Date.now();
  const soldOut = event.seatsAvailable <= 0;
  const disabled = started || soldOut;

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
          {event.category}
        </span>
        <span className="text-sm text-slate-500">
          {soldOut ? "Sold out" : `${event.seatsAvailable} seats left`}
        </span>
      </div>

      <h2 className="text-xl font-bold text-slate-900">
        {event.name}
      </h2>

      <p className="mt-2 text-sm text-slate-600">
        {event.venue}
      </p>

      <p className="mt-2 text-sm text-slate-500">
        {new Date(event.dateTime).toLocaleString()}
      </p>

      <div className="mt-auto flex items-center justify-between gap-3 pt-6">
        <span className="text-lg font-bold text-indigo-700">
          ₹{Number(event.ticketPrice).toFixed(2)}
        </span>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onBook(event)}
          className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
        >
          {started ? "Event Started" : soldOut ? "Sold Out" : "Book"}
        </button>
      </div>
    </article>
  );
};

export default EventCard;
