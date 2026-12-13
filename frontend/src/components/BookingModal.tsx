
import { useState, type FormEvent } from "react";
import api from "../services/api";
import type { Event } from "../types";

interface BookingModalProps {
  event: Event;
  onClose: () => void;
  onSuccess: () => void;
}

const BookingModal = ({ event, onClose, onSuccess }: BookingModalProps) => {
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const total = Number(event.ticketPrice) * tickets;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!Number.isInteger(tickets) || tickets < 1 || tickets > event.seatsAvailable) {
      setError("Please enter a valid ticket quantity.");
      return;
    }

    try {
      setLoading(true);
      await api.post("/bookings", {
        eventId: event.id,
        tickets
      });
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || "Booking failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="w-full max-w-md rounded-2xl border border-charcoal-800 bg-charcoal-900 p-7 shadow-[0_0_30px_var(--color-aurora-glow)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="booking-title" className="text-2xl font-bold text-aurora-400">
              Book Tickets
            </h2>
            <p className="mt-1 text-sm text-gray-300">{event.name}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="text-2xl text-gray-300 hover:text-aurora-400"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="tickets" className="mb-2 block text-sm font-medium text-white">
              Number of tickets
            </label>
            <input
              id="tickets"
              type="number"
              min={1}
              max={event.seatsAvailable}
              value={tickets}
              onChange={(e) => setTickets(Number(e.target.value))}
              required
              className="w-full rounded-lg border border-charcoal-800 bg-charcoal-800 px-4 py-3 text-white outline-none focus:border-aurora-400 focus:ring-2 focus:ring-aurora-400/30"
            />
            <p className="mt-2 text-xs text-gray-400">
              {event.seatsAvailable} seats available
            </p>
          </div>

          <div className="rounded-lg border border-charcoal-800 bg-charcoal-800 p-4">
            <div className="flex justify-between text-sm text-gray-300">
              <span>Price per ticket</span>
              <span>₹{Number(event.ticketPrice).toFixed(2)}</span>
            </div>
            <div className="mt-3 flex justify-between text-lg font-bold">
              <span className="text-white">Total</span>
              <span className="text-aurora-400">₹{total.toFixed(2)}</span>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-red-500/50 bg-red-950/40 p-3 text-sm text-red-300">
              {error}
            </p>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-charcoal-800 px-4 py-3 font-semibold text-white transition hover:bg-charcoal-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || tickets < 1 || tickets > event.seatsAvailable}
              className="flex-1 rounded-lg bg-aurora-400 px-4 py-3 font-bold text-charcoal-950 transition hover:bg-aurora-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Booking..." : "Confirm Booking"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default BookingModal;
