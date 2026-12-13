
import { useEffect, useState } from "react";
import api from "../services/api";
import type { Booking } from "../types";

const MyBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/bookings/me");
      const data = response.data;
      setBookings(Array.isArray(data) ? data : data.bookings || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const cancelBooking = async (booking: Booking) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );
    if (!confirmed) return;

    try {
      setCancellingId(booking.id);
      setMessage("");
      await api.delete(`/bookings/${booking.id}`);
      setMessage("Booking cancelled successfully.");
      await fetchBookings();
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  const canCancel = (booking: Booking) =>
    booking.status === "CONFIRMED" &&
    new Date(booking.event.dateTime).getTime() > Date.now();

  return (
    <main className="min-h-screen bg-charcoal-950 px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="font-semibold uppercase tracking-widest text-aurora-400">
            Your Tickets
          </p>
          <h1 className="mt-2 text-3xl font-extrabold">My Bookings</h1>
          <p className="mt-2 text-gray-300">
            View and manage all your event reservations.
          </p>
        </header>

        {message && (
          <p role="status" className="mb-5 rounded-lg border border-aurora-400/40 bg-charcoal-900 p-4 text-aurora-400">
            {message}
          </p>
        )}

        {loading ? (
          <p className="py-12 text-center text-aurora-400">
            Loading your bookings...
          </p>
        ) : error ? (
          <div className="rounded-xl border border-red-500/40 bg-charcoal-900 p-6 text-center">
            <p className="text-red-300">{error}</p>
            <button
              onClick={fetchBookings}
              className="mt-4 rounded-lg bg-aurora-400 px-5 py-2 font-bold text-charcoal-950"
            >
              Try Again
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-xl border border-charcoal-800 bg-charcoal-900 px-6 py-16 text-center">
            <h2 className="text-xl font-bold text-aurora-400">
              No Bookings Yet
            </h2>
            <p className="mt-2 text-gray-300">
              Your booked tickets will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => (
              <article
                key={booking.id}
                className="rounded-xl border border-charcoal-800 bg-charcoal-900 p-6 transition hover:border-aurora-400/60"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-aurora-400">
                      {booking.event.category}
                    </span>
                    <h2 className="mt-2 text-xl font-bold">
                      {booking.event.name}
                    </h2>
                    <p className="mt-2 text-sm text-gray-300">
                      {booking.event.venue}
                    </p>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                      booking.status === "CONFIRMED"
                        ? "border-aurora-400/40 bg-aurora-400/10 text-aurora-400"
                        : "border-charcoal-800 bg-charcoal-800 text-gray-400"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-charcoal-800 pt-5 sm:grid-cols-4">
                  <div>
                    <p className="text-xs text-gray-400">Event date</p>
                    <p className="mt-1 text-sm font-medium">
                      {new Date(booking.event.dateTime).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Tickets</p>
                    <p className="mt-1 text-sm font-medium">{booking.tickets}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Total price</p>
                    <p className="mt-1 text-sm font-bold text-aurora-400">
                      ₹{Number(booking.totalPrice).toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Booked on</p>
                    <p className="mt-1 text-sm font-medium">
                      {new Date(booking.bookedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {canCancel(booking) && (
                  <div className="mt-5 border-t border-charcoal-800 pt-4">
                    <button
                      type="button"
                      onClick={() => cancelBooking(booking)}
                      disabled={cancellingId === booking.id}
                      className="rounded-lg border border-red-400/60 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {cancellingId === booking.id
                        ? "Cancelling..."
                        : "Cancel Booking"}
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default MyBookings;
