
import { useCallback, useEffect, useState, type FormEvent } from "react";
import api from "../services/api";
import type { Event } from "../types";

interface EventForm {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: string;
  seatsAvailable: string;
}

const emptyForm: EventForm = {
  eventCode: "",
  name: "",
  venue: "",
  category: "",
  dateTime: "",
  ticketPrice: "",
  seatsAvailable: ""
};

const inputClass =
  "w-full rounded-lg border border-charcoal-800 bg-charcoal-800 p-3 text-white outline-none placeholder:text-gray-400 focus:border-aurora-400 focus:ring-2 focus:ring-aurora-400/20";

const AdminPanel = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [seatValues, setSeatValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/events");
      setEvents(response.data.events ?? []);
    } catch {
      setError("Unable to load events. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  const updateField = (field: keyof EventForm, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    const payload = {
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category.trim(),
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable)
    };

    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, payload);
        setMessage("Event updated successfully.");
      } else {
        await api.post("/events", payload);
        setMessage("Event created successfully.");
      }

      resetForm();
      await fetchEvents();
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const response = (err as {
          response?: { data?: { message?: string } }
        }).response;
        setError(response?.data?.message || "Unable to save event.");
      } else {
        setError("Unable to save event. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (event: Event) => {
    setEditingId(event.id);
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: new Date(event.dateTime).toISOString().slice(0, 16),
      ticketPrice: String(event.ticketPrice),
      seatsAvailable: String(event.seatsAvailable)
    });
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (event: Event) => {
    if (!window.confirm(`Delete "${event.name}"?`)) return;

    setError("");
    setMessage("");

    try {
      await api.delete(`/events/${event.id}`);
      setMessage("Event deleted successfully.");
      if (editingId === event.id) resetForm();
      await fetchEvents();
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const response = (err as {
          response?: { data?: { message?: string } }
        }).response;
        setError(response?.data?.message || "Unable to delete event.");
      } else {
        setError("Unable to delete event. Please try again.");
      }
    }
  };

  const handleAddSeats = async (eventId: string) => {
    const seats = Number(seatValues[eventId]);

    if (!Number.isInteger(seats) || seats <= 0) {
      setError("Enter a valid positive number of seats.");
      return;
    }

    setError("");
    setMessage("");

    try {
      await api.post(`/events/${eventId}/seats`, { seats });
      setMessage("Seats added successfully.");
      setSeatValues((previous) => ({ ...previous, [eventId]: "" }));
      await fetchEvents();
    } catch (err: unknown) {
      if (typeof err === "object" && err !== null && "response" in err) {
        const response = (err as {
          response?: { data?: { message?: string } }
        }).response;
        setError(response?.data?.message || "Unable to add seats.");
      } else {
        setError("Unable to add seats. Please try again.");
      }
    }
  };

  return (
    <main className="min-h-screen bg-charcoal-950 px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8">
          <p className="font-semibold uppercase tracking-widest text-aurora-400">
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-bold">Admin Panel</h1>
          <p className="mt-2 text-gray-300">
            Manage events, update event details and add available seats.
          </p>
        </header>

        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-red-500/40 bg-charcoal-900 p-3 text-red-300">
            {error}
          </div>
        )}

        {message && (
          <div role="status" className="mb-4 rounded-lg border border-aurora-400/40 bg-charcoal-900 p-3 text-aurora-400">
            {message}
          </div>
        )}

        <section className="mb-10 rounded-xl border border-charcoal-800 bg-charcoal-900 p-6 shadow-[0_0_20px_var(--color-aurora-glow)]">
          <h2 className="mb-5 text-xl font-semibold text-aurora-400">
            {editingId ? "Edit Event" : "Create New Event"}
          </h2>

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            <input required minLength={2} maxLength={50} placeholder="Event Code"
              value={form.eventCode} onChange={(e) => updateField("eventCode", e.target.value)}
              className={inputClass} />

            <input required minLength={2} maxLength={150} placeholder="Event Name"
              value={form.name} onChange={(e) => updateField("name", e.target.value)}
              className={inputClass} />

            <input required minLength={2} maxLength={150} placeholder="Venue"
              value={form.venue} onChange={(e) => updateField("venue", e.target.value)}
              className={inputClass} />

            <input required minLength={2} maxLength={100} placeholder="Category"
              value={form.category} onChange={(e) => updateField("category", e.target.value)}
              className={inputClass} />

            <label className="text-sm text-gray-300">
              Event Date and Time
              <input required type="datetime-local" value={form.dateTime}
                onChange={(e) => updateField("dateTime", e.target.value)}
                className={`${inputClass} mt-1`} />
            </label>

            <label className="text-sm text-gray-300">
              Ticket Price (₹)
              <input required type="number" min="0.01" step="0.01"
                value={form.ticketPrice}
                onChange={(e) => updateField("ticketPrice", e.target.value)}
                className={`${inputClass} mt-1`} />
            </label>

            <label className="text-sm text-gray-300">
              Available Seats
              <input required type="number" min="0" step="1"
                value={form.seatsAvailable}
                onChange={(e) => updateField("seatsAvailable", e.target.value)}
                className={`${inputClass} mt-1`} />
            </label>

            <div className="flex flex-wrap items-end gap-3">
              <button disabled={saving} type="submit"
                className="rounded-lg bg-aurora-400 px-5 py-3 font-semibold text-charcoal-950 transition hover:bg-aurora-500 disabled:opacity-50">
                {saving ? "Saving..." : editingId ? "Update Event" : "Create Event"}
              </button>

              {editingId && (
                <button type="button" onClick={resetForm}
                  className="rounded-lg border border-charcoal-800 px-5 py-3 text-white transition hover:border-aurora-400 hover:text-aurora-400">
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section>
          <h2 className="mb-5 text-xl font-semibold text-aurora-400">
            Manage Events
          </h2>

          {loading ? (
            <p className="py-8 text-center text-aurora-400">Loading events...</p>
          ) : events.length === 0 ? (
            <p className="rounded-xl border border-charcoal-800 bg-charcoal-900 p-6 text-gray-300">
              No events found. Create your first event above.
            </p>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {events.map((event) => (
                <article key={event.id}
                  className="rounded-xl border border-charcoal-800 bg-charcoal-900 p-5 transition hover:border-aurora-400/60">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-aurora-400">
                        {event.eventCode} · {event.category}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-white">
                        {event.name}
                      </h3>
                      <p className="text-sm text-gray-300">{event.venue}</p>
                    </div>
                    <p className="font-semibold text-aurora-400">
                      ₹{Number(event.ticketPrice).toFixed(2)}
                    </p>
                  </div>

                  <p className="mb-1 text-sm text-gray-300">
                    {new Date(event.dateTime).toLocaleString()}
                  </p>
                  <p className="mb-4 text-sm text-gray-300">
                    Available seats: <span className="font-semibold text-aurora-400">{event.seatsAvailable}</span>
                  </p>

                  <div className="mb-4 flex flex-wrap gap-2">
                    <input type="number" min="1" step="1"
                      aria-label={`Seats to add for ${event.name}`}
                      placeholder="Seats to add"
                      value={seatValues[event.id] ?? ""}
                      onChange={(e) => setSeatValues((previous) => ({
                        ...previous, [event.id]: e.target.value
                      }))}
                      className={`min-w-0 flex-1 ${inputClass}`} />
                    <button type="button" onClick={() => void handleAddSeats(event.id)}
                      className="rounded-lg bg-aurora-400 px-4 py-2 font-semibold text-charcoal-950 transition hover:bg-aurora-500">
                      Add Seats
                    </button>
                  </div>

                  <div className="flex gap-3 border-t border-charcoal-800 pt-4">
                    <button type="button" onClick={() => handleEdit(event)}
                      className="rounded-lg border border-aurora-400 px-4 py-2 font-medium text-aurora-400 transition hover:bg-aurora-400 hover:text-charcoal-950">
                      Edit
                    </button>
                    <button type="button" onClick={() => void handleDelete(event)}
                      className="rounded-lg border border-red-400/60 px-4 py-2 font-medium text-red-300 transition hover:bg-red-500/10">
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default AdminPanel;
