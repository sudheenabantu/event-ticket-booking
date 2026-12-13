
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

function Events() {
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [ticketCounts, setTicketCounts] = useState({});
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [bookingId, setBookingId] = useState(null);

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

  const categories = [
    "All",
    ...new Set(events.map((event) => event.category)),
  ];

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.name.toLowerCase().includes(search.toLowerCase()) ||
      event.venue.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || event.category === category;

    return matchesSearch && matchesCategory;
  });

  const handleBooking = async (event) => {
    const tickets = Number(ticketCounts[event.id] || 1);

    setMessage("");
    setError("");
    setBookingId(event.id);

    try {
      const response = await api.post(`/events/${event.id}/book`, {
        tickets,
      });

      setMessage(
        `Your booking is confirmed! Booking ID: ${response.data.id}`
      );

      await fetchEvents();
    } catch (err) {
      setError(err.response?.data?.detail || "Booking failed.");
    } finally {
      setBookingId(null);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="min-h-screen bg-[#f7f7fc] text-slate-800">
      <nav className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-5 py-4 flex flex-wrap justify-between items-center gap-4">
          <Link to="/events" className="text-2xl font-extrabold tracking-tight">
            <span className="text-violet-700">Event</span>
            <span className="text-slate-900">Ease.</span>
          </Link>

          <div className="flex flex-wrap items-center gap-5 text-sm font-semibold">
            <Link to="/events" className="text-violet-700">
              Explore
            </Link>

            <Link to="/bookings" className="text-slate-600 hover:text-violet-700">
              My Bookings
            </Link>

            {localStorage.getItem("role") === "admin" && (
              <Link to="/admin" className="text-slate-600 hover:text-violet-700">
                Admin
              </Link>
            )}

            <button
              onClick={logout}
              className="bg-slate-900 text-white px-5 py-2.5 rounded-full hover:bg-violet-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#21134b] via-[#45218a] to-[#7652d6] text-white">
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-24">
          <div className="max-w-2xl">
            <span className="inline-block bg-white/15 px-4 py-2 rounded-full text-sm mb-6">
              ✨ Discover something exciting
            </span>

            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
              Make memories.
              <br />
              <span className="text-violet-200">
                Find your next event.
              </span>
            </h1>

            <p className="text-violet-100 text-lg mt-5 leading-relaxed">
              From live concerts to unforgettable experiences,
              find the events you love and book your tickets with ease.
            </p>

            <a
              href="#explore"
              className="inline-block mt-8 bg-white text-violet-800 font-bold px-7 py-3.5 rounded-full hover:bg-violet-100 transition"
            >
              Explore Events ↓
            </a>
          </div>
        </div>
      </section>

      <main id="explore" className="max-w-7xl mx-auto px-5 py-12">
        <div className="mb-8">
          <p className="text-violet-700 font-bold text-sm uppercase tracking-widest">
            Find your experience
          </p>

          <h2 className="text-3xl font-extrabold mt-2">
            Upcoming Events
          </h2>

          <p className="text-slate-500 mt-2">
            Explore events, discover experiences and reserve your spot.
          </p>
        </div>

        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-3 mb-8">
          <div className="flex-1 flex items-center px-3">
            <span className="text-xl mr-3">🔍</span>

            <input
              type="text"
              placeholder="Search by event name or venue..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full py-3 outline-none bg-transparent"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-slate-50 rounded-xl px-5 py-3 outline-none border border-slate-100"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>
        </div>

        {message && (
          <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-xl mb-6">
            🎉 {message}
            <Link to="/bookings" className="ml-2 underline font-bold">
              View bookings
            </Link>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {loading && (
          <p className="text-center text-slate-500 py-16">
            Finding exciting events for you...
          </p>
        )}

        {!loading && filteredEvents.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
            <div className="text-5xl mb-4">🎟️</div>
            <h3 className="text-xl font-bold">No events found</h3>
            <p className="text-slate-500 mt-2">
              Try another search or category.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredEvents.map((event) => {
            const isPast = new Date(event.event_date) <= new Date();
            const isSoldOut = event.available_seats === 0;
            const tickets = Number(ticketCounts[event.id] ?? 1);
            const unavailable = isPast || isSoldOut;

            return (
              <article
                key={event.id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300"
              >
                <div className="relative h-56 bg-gradient-to-br from-violet-700 via-indigo-600 to-purple-500 overflow-hidden">
                  {event.image_url && (
                    <img
                      src={event.image_url}
                      alt={event.name}
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/20" />

                  <div className="relative z-10 h-full p-5 flex flex-col justify-between text-white">
                    <span className="text-sm font-semibold bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 w-fit">
                      {event.category}
                    </span>

                    <div>
                      <p className="text-white/80 text-sm">EVENT DATE</p>
                      <h3 className="text-2xl font-extrabold">
                        {formatDate(event.event_date)}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <Link
                    to={`/events/${event.id}`}
                    className="text-xl font-extrabold line-clamp-2 hover:text-violet-700 transition"
                  >
                    {event.name}
                  </Link>

                  <p className="text-slate-500 mt-2">
                    📍 {event.venue}
                  </p>

                  <p className="text-slate-500 text-sm mt-2">
                    🕒{" "}
                    {new Date(event.event_date).toLocaleTimeString(
                      "en-IN",
                      { hour: "2-digit", minute: "2-digit" }
                    )}
                  </p>

                  <p className="text-slate-600 text-sm mt-3 line-clamp-3 leading-relaxed">
                    {event.description ||
                      "Discover this event and find out more details."}
                  </p>

                  <div className="border-t border-slate-100 my-5" />

                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs text-slate-400">TICKET PRICE</p>
                      <p className="text-2xl font-extrabold text-violet-700">
                        ₹{event.ticket_price}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-slate-400">AVAILABILITY</p>
                      <p
                        className={`font-bold ${
                          isSoldOut ? "text-red-500" : "text-green-600"
                        }`}
                      >
                        {isSoldOut
                          ? "Sold Out"
                          : `${event.available_seats} seats`}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/events/${event.id}`}
                    className="block text-center mt-5 border border-violet-200 text-violet-700 font-bold py-3 rounded-xl hover:bg-violet-50 transition"
                  >
                    View Full Details →
                  </Link>

                  <label className="block text-sm font-semibold mt-5 mb-2">
                    Number of tickets
                  </label>

                  <input
                    type="number"
                    min="1"
                    max={event.available_seats}
                    value={ticketCounts[event.id] ?? 1}
                    onChange={(e) =>
                      setTicketCounts({
                        ...ticketCounts,
                        [event.id]: e.target.value,
                      })
                    }
                    disabled={unavailable}
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:border-violet-500 disabled:bg-slate-100"
                  />

                  <div className="flex justify-between text-sm mt-3">
                    <span className="text-slate-500">Total amount</span>
                    <span className="font-extrabold text-slate-900">
                      ₹{event.ticket_price * tickets}
                    </span>
                  </div>

                  <button
                    onClick={() => handleBooking(event)}
                    disabled={
                      unavailable ||
                      bookingId === event.id ||
                      !Number.isInteger(tickets) ||
                      tickets < 1 ||
                      tickets > event.available_seats
                    }
                    className="w-full mt-5 bg-violet-700 hover:bg-violet-800 text-white font-bold py-3 rounded-xl transition disabled:bg-slate-300 disabled:cursor-not-allowed"
                  >
                    {isPast
                      ? "Event Started"
                      : isSoldOut
                      ? "Sold Out"
                      : bookingId === event.id
                      ? "Booking..."
                      : "Book Tickets →"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <footer className="bg-[#19132c] text-white mt-16 py-8">
        <div className="max-w-7xl mx-auto px-5 flex flex-col md:flex-row justify-between gap-4">
          <p className="font-extrabold text-xl">EventEase.</p>
          <p className="text-slate-400 text-sm">
            Discover. Book. Experience. © 2026 EventEase
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Events;
