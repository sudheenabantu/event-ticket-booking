
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const emptyForm = {
  event_code: "",
  name: "",
  venue: "",
  category: "",
  event_date: "",
  ticket_price: "",
  available_seats: "",
  description: "",
  image_url: "",
};

function Admin() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [seatInputs, setSeatInputs] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    try {
      const response = await api.get("/events");
      setEvents(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    let eventDate;

    try {
      eventDate = new Date(form.event_date).toISOString();
    } catch {
      setError("Please enter a valid event date and time.");
      return;
    }

    const payload = {
      ...form,
      event_code: form.event_code.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      image_url: form.image_url.trim() || null,
      event_date: eventDate,
      ticket_price: Number(form.ticket_price),
      available_seats: Number(form.available_seats),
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
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to save event.");
    }
  };

  const editEvent = (event) => {
    setEditingId(event.id);

    setForm({
      event_code: event.event_code || "",
      name: event.name || "",
      venue: event.venue || "",
      category: event.category || "",
      event_date: new Date(event.event_date)
        .toISOString()
        .slice(0, 16),
      ticket_price: event.ticket_price,
      available_seats: event.available_seats,
      description: event.description || "",
      image_url: event.image_url || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    setMessage("");
    setError("");

    try {
      await api.delete(`/events/${eventId}`);
      setMessage("Event deleted successfully.");
      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to delete event.");
    }
  };

  const addSeats = async (eventId) => {
    const seats = Number(seatInputs[eventId]);

    if (!Number.isInteger(seats) || seats <= 0) {
      setError("Enter a valid positive number of seats.");
      return;
    }

    setMessage("");
    setError("");

    try {
      await api.post(`/events/${eventId}/add-seats`, { seats });
      setMessage("Seats added successfully.");

      setSeatInputs((previous) => ({
        ...previous,
        [eventId]: "",
      }));

      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to add seats.");
    }
  };

  const inputClass =
    "w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400";

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">

        <button
          onClick={() => navigate("/events")}
          className="text-indigo-600 font-semibold mb-6 hover:text-indigo-800"
        >
          ← Back to Events
        </button>

        <div className="mb-8">
          <p className="text-indigo-600 font-semibold text-sm">
            EVENTEASE MANAGEMENT
          </p>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2">
            Admin Dashboard
          </h1>
          <p className="text-slate-500 mt-2">
            Create events, add descriptions and manage your event listings.
          </p>
        </div>

        {message && (
          <p className="bg-green-100 text-green-700 p-4 rounded-xl mb-5">
            {message}
          </p>
        )}

        {error && (
          <p className="bg-red-100 text-red-700 p-4 rounded-xl mb-5">
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-sm p-5 md:p-8 mb-10"
        >
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            {editingId ? "Edit Event" : "Create New Event"}
          </h2>

          <p className="text-slate-500 text-sm mb-6">
            Add the event information, a description and an attractive cover image.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <input
              name="event_code"
              placeholder="Event code"
              value={form.event_code}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <input
              name="name"
              placeholder="Event name"
              value={form.name}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <input
              name="venue"
              placeholder="Venue"
              value={form.venue}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <input
              name="category"
              placeholder="Category (Music, Technology, Sports...)"
              value={form.category}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <input
              type="datetime-local"
              name="event_date"
              value={form.event_date}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <input
              type="number"
              name="ticket_price"
              placeholder="Ticket price (₹)"
              min="0.01"
              step="0.01"
              value={form.ticket_price}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <input
              type="number"
              name="available_seats"
              placeholder="Available seats"
              min="0"
              value={form.available_seats}
              onChange={handleChange}
              required
              className={inputClass}
            />

            <div>
              <input
                type="url"
                name="image_url"
                placeholder="Event image URL (https://...)"
                value={form.image_url}
                onChange={handleChange}
                className={inputClass}
              />
              <p className="text-xs text-slate-400 mt-2">
                Paste a direct image link ending in an image format or a publicly accessible image URL.
              </p>
            </div>
          </div>

          <div className="mt-5">
            <label className="block font-semibold text-slate-700 mb-2">
              Event Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="5"
              maxLength="3000"
              placeholder="Tell visitors what this event is about, what they can experience, and other important details..."
              className={`${inputClass} resize-y`}
            />

            <p className="text-xs text-slate-400 text-right mt-1">
              {form.description.length}/3000 characters
            </p>
          </div>

          {form.image_url && (
            <div className="mt-5">
              <p className="font-semibold text-slate-700 mb-2">
                Image Preview
              </p>

              <img
                src={form.image_url}
                alt="Event preview"
                className="w-full max-w-xl h-56 object-cover rounded-xl border border-slate-200"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                onLoad={(e) => {
                  e.currentTarget.style.display = "block";
                }}
              />
            </div>
          )}

          <div className="flex flex-wrap gap-3 mt-7">
            <button
              type="submit"
              className="bg-indigo-600 text-white px-7 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
            >
              {editingId ? "Update Event" : "Create Event"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-slate-200 text-slate-700 px-6 py-3 rounded-xl font-semibold hover:bg-slate-300"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        <div className="flex items-center justify-between mb-5">
          <h2 className="text-2xl font-bold text-slate-900">
            Manage Events
          </h2>
          <span className="text-sm text-slate-500">
            {events.length} events
          </span>
        </div>

        {loading && <p className="text-slate-500">Loading events...</p>}

        {!loading && events.length === 0 && (
          <div className="bg-white rounded-xl p-8 text-center text-slate-500">
            No upcoming events found. Create your first event above.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((event) => (
            <div
              key={event.id}
              className="bg-white rounded-2xl shadow-sm overflow-hidden"
            >
              {event.image_url ? (
                <img
                  src={event.image_url}
                  alt={event.name}
                  className="w-full h-48 object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div className="w-full h-32 bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white text-4xl">
                  🎟️
                </div>
              )}

              <div className="p-6">
                <p className="text-sm text-indigo-600 font-semibold">
                  {event.category}
                </p>

                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  {event.name}
                </h3>

                <p className="text-sm text-slate-400 mt-1">
                  {event.event_code}
                </p>

                <p className="text-slate-600 mt-3">
                  📍 {event.venue}
                </p>

                <p className="text-slate-600 mt-1">
                  Available seats: {event.available_seats}
                </p>

                <p className="text-slate-500 text-sm mt-3 line-clamp-3">
                  {event.description || "No description added yet."}
                </p>

                <div className="flex flex-wrap gap-3 mt-5">
                  <button
                    onClick={() => editEvent(event)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteEvent(event.id)}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>

                <div className="flex gap-2 mt-5">
                  <input
                    type="number"
                    min="1"
                    placeholder="Seats to add"
                    value={seatInputs[event.id] ?? ""}
                    onChange={(e) =>
                      setSeatInputs((previous) => ({
                        ...previous,
                        [event.id]: e.target.value,
                      }))
                    }
                    className="border border-slate-200 rounded-lg p-2 w-40"
                  />

                  <button
                    onClick={() => addSeats(event.id)}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                  >
                    Add Seats
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default Admin;
