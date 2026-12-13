
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import EventCard from "../components/EventCard";
import BookingModal from "../components/BookingModal";
import type { Event } from "../types";

const Dashboard = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/events");
      const data = response.data;
      setEvents(Array.isArray(data) ? data : data.events || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const categories = useMemo(
    () => [...new Set(events.map((event) => event.category))],
    [events]
  );

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const query = search.toLowerCase();
      const matchesSearch =
        event.name.toLowerCase().includes(query) ||
        event.venue.toLowerCase().includes(query) ||
        event.category.toLowerCase().includes(query);

      const price = Number(event.ticketPrice);
      const eventDate = new Date(event.dateTime).getTime();

      return (
        matchesSearch &&
        (!category || event.category === category) &&
        (!startDate || eventDate >= new Date(startDate).getTime()) &&
        (!endDate ||
          eventDate <= new Date(`${endDate}T23:59:59`).getTime()) &&
        (minPrice === "" || price >= Number(minPrice)) &&
        (maxPrice === "" || price <= Number(maxPrice))
      );
    });
  }, [events, search, category, startDate, endDate, minPrice, maxPrice]);

  const handleBookingSuccess = () => {
    setSelectedEvent(null);
    setSuccess("Your tickets have been booked successfully!");
    fetchEvents();
  };

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setStartDate("");
    setEndDate("");
    setMinPrice("");
    setMaxPrice("");
  };

  return (
    <main className="min-h-screen bg-charcoal-950 px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="mb-10 rounded-2xl border border-charcoal-800 bg-gradient-to-br from-charcoal-950 via-charcoal-900 to-charcoal-800 p-8 shadow-[0_0_25px_var(--color-aurora-glow)] sm:p-12">
          <p className="font-semibold uppercase tracking-[0.25em] text-aurora-400">
            Discover Experiences
          </p>
          <h1 className="mt-4 text-3xl font-extrabold sm:text-5xl">
            Find Your Next <span className="text-aurora-400">Experience</span>
          </h1>
          <p className="mt-4 max-w-2xl text-gray-300">
            Explore exciting events and reserve your tickets in just a few clicks.
          </p>
        </section>

        <section className="mb-8 rounded-xl border border-charcoal-800 bg-charcoal-900 p-5">
          <h2 className="mb-5 text-lg font-bold text-aurora-400">
            Find Your Event
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events, venues..."
              aria-label="Search events"
              className="rounded-lg border border-charcoal-800 bg-charcoal-800 px-4 py-3 text-white outline-none placeholder:text-gray-400 focus:border-aurora-400"
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="rounded-lg border border-charcoal-800 bg-charcoal-800 px-4 py-3 text-white outline-none focus:border-aurora-400"
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              aria-label="Start date"
              className="rounded-lg border border-charcoal-800 bg-charcoal-800 px-4 py-3 text-white outline-none focus:border-aurora-400"
            />

            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-label="End date"
              className="rounded-lg border border-charcoal-800 bg-charcoal-800 px-4 py-3 text-white outline-none focus:border-aurora-400"
            />

            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Minimum price (₹)"
              aria-label="Minimum price"
              className="rounded-lg border border-charcoal-800 bg-charcoal-800 px-4 py-3 text-white outline-none placeholder:text-gray-400 focus:border-aurora-400"
            />

            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Maximum price (₹)"
              aria-label="Maximum price"
              className="rounded-lg border border-charcoal-800 bg-charcoal-800 px-4 py-3 text-white outline-none placeholder:text-gray-400 focus:border-aurora-400"
            />
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-lg border border-aurora-400 px-4 py-2 text-sm font-semibold text-aurora-400 transition hover:bg-aurora-400 hover:text-charcoal-950"
          >
            Clear Filters
          </button>
        </section>

        {success && (
          <p role="status" className="mb-5 rounded-lg border border-aurora-400/40 bg-charcoal-900 p-4 text-aurora-400">
            {success}
          </p>
        )}

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold">Upcoming Events</h2>
          <span className="text-sm text-aurora-400">
            {filteredEvents.length} events found
          </span>
        </div>

        {loading ? (
          <p className="py-12 text-center text-aurora-400">Loading events...</p>
        ) : error ? (
          <div className="rounded-xl border border-red-500/40 bg-charcoal-900 p-6 text-center">
            <p className="text-red-300">{error}</p>
            <button
              onClick={fetchEvents}
              className="mt-4 rounded-lg bg-aurora-400 px-5 py-2 font-bold text-charcoal-950"
            >
              Try Again
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-xl border border-charcoal-800 bg-charcoal-900 px-6 py-16 text-center">
            <h3 className="text-xl font-bold text-aurora-400">
              No Events Found
            </h3>
            <p className="mt-2 text-gray-300">
              Try changing your search or filters, or check back later for new events.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBook={(item) => {
                  setSuccess("");
                  setSelectedEvent(item);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </main>
  );
};

export default Dashboard;
