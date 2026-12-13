
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchEvent = async () => {
    try {
      const response = await api.get("/events");
      const selectedEvent = response.data.find(
        (item) => String(item.id) === id
      );

      if (!selectedEvent) {
        setError("Event not found.");
      } else {
        setEvent(selectedEvent);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load event.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
  }, [id]);

  const handleBooking = async () => {
    setError("");
    setMessage("");
    setBooking(true);

    try {
      const response = await api.post(`/events/${id}/book`, {
        tickets: Number(tickets),
      });

      setMessage(
        `Booking confirmed! Your Booking ID is ${response.data.id}.`
      );

      await fetchEvent();
    } catch (err) {
      setError(err.response?.data?.detail || "Booking failed.");
    } finally {
      setBooking(false);
    }
  };

  if (loading) {
    return (
      <p className="text-center py-20 text-slate-500">
        Loading event details...
      </p>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-5">
        <h2 className="text-2xl font-bold">{error || "Event not found."}</h2>
        <Link to="/events" className="text-violet-700 font-bold">
          ← Back to events
        </Link>
      </div>
    );
  }

  const isPast = new Date(event.event_date) <= new Date();
  const isSoldOut = event.available_seats === 0;
  const unavailable = isPast || isSoldOut;
  const validTickets =
    Number.isInteger(Number(tickets)) &&
    Number(tickets) >= 1 &&
    Number(tickets) <= event.available_seats;

  return (
    <div className="min-h-screen bg-[#f7f7fc] text-slate-800">
      <nav className="bg-white border-b border-slate-100 px-6 py-5">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <Link to="/events" className="text-2xl font-extrabold">
            <span className="text-violet-700">Event</span>Ease.
          </Link>

          <Link
            to="/bookings"
            className="font-semibold text-slate-600 hover:text-violet-700"
          >
            My Bookings
          </Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-5 py-10">
        <Link
          to="/events"
          className="text-violet-700 font-semibold hover:underline"
        >
          ← Back to all events
        </Link>

        <section className="mt-6 overflow-hidden rounded-3xl bg-white shadow-sm border border-slate-100">
          <div className="relative min-h-[360px] md:min-h-[460px] bg-gradient-to-br from-[#21134b] via-[#45218a] to-[#7652d6] overflow-hidden">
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

            <div className="absolute inset-0 bg-gradient-to-r from-[#160d32]/90 via-[#28164f]/65 to-transparent" />

            <div className="relative z-10 min-h-[360px] md:min-h-[460px] flex flex-col justify-end p-8 md:p-14 text-white">
              <span className="inline-block bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold w-fit">
                {event.category}
              </span>

              <h1 className="text-3xl md:text-5xl font-extrabold mt-6 max-w-3xl">
                {event.name}
              </h1>

              <p className="text-violet-100 mt-4 text-lg">
                📍 {event.venue}
              </p>

              <p className="text-violet-100 mt-2">
                📅{" "}
                {new Date(event.event_date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
                {" · "}
                {new Date(event.event_date).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          <div className="p-6 md:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10">
              <div>
                <p className="text-violet-700 font-bold text-sm uppercase tracking-widest">
                  Get to know the event
                </p>

                <h2 className="text-2xl font-extrabold mt-2">
                  About this event
                </h2>

                <p className="text-slate-600 mt-4 leading-8 whitespace-pre-line">
                  {event.description ||
                    "More information about this event will be provided by the event organizer."}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-10">
                  <div className="bg-violet-50 rounded-2xl p-5">
                    <p className="text-sm text-slate-500">DATE</p>
                    <p className="font-bold text-lg mt-2">
                      {new Date(event.event_date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="bg-violet-50 rounded-2xl p-5">
                    <p className="text-sm text-slate-500">TIME</p>
                    <p className="font-bold text-lg mt-2">
                      {new Date(event.event_date).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>

                  <div className="bg-violet-50 rounded-2xl p-5">
                    <p className="text-sm text-slate-500">VENUE</p>
                    <p className="font-bold text-lg mt-2">{event.venue}</p>
                  </div>

                  <div className="bg-violet-50 rounded-2xl p-5">
                    <p className="text-sm text-slate-500">AVAILABLE SEATS</p>
                    <p className="font-bold text-lg mt-2">
                      {isSoldOut ? "Sold Out" : event.available_seats}
                    </p>
                  </div>
                </div>
              </div>

              <aside className="bg-[#faf9ff] border border-violet-100 rounded-2xl p-6 h-fit">
                <p className="text-sm text-slate-500 font-semibold">
                  TICKET PRICE
                </p>

                <p className="text-3xl font-extrabold text-violet-700 mt-2">
                  ₹{event.ticket_price}
                </p>

                <div className="border-t border-violet-100 my-5" />

                <p className="text-sm text-slate-500">Tickets available</p>
                <p className="font-bold text-lg mt-1">
                  {isSoldOut ? "Sold Out" : event.available_seats}
                </p>

                <label className="block font-semibold mt-6 mb-2">
                  Number of tickets
                </label>

                <input
                  type="number"
                  min="1"
                  max={event.available_seats}
                  value={tickets}
                  onChange={(e) => setTickets(e.target.value)}
                  disabled={unavailable}
                  className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:border-violet-500 disabled:bg-slate-100"
                />

                <div className="flex justify-between items-center mt-5">
                  <span className="text-slate-500">Total amount</span>
                  <span className="text-xl font-extrabold text-violet-700">
                    ₹{event.ticket_price * Number(tickets || 0)}
                  </span>
                </div>

                <button
                  onClick={handleBooking}
                  disabled={unavailable || booking || !validTickets}
                  className="w-full mt-6 bg-violet-700 hover:bg-violet-800 text-white font-bold py-4 rounded-xl transition disabled:bg-slate-300"
                >
                  {isPast
                    ? "Event Started"
                    : isSoldOut
                    ? "Sold Out"
                    : booking
                    ? "Booking..."
                    : "Confirm Booking →"}
                </button>
              </aside>
            </div>

            {message && (
              <div className="mt-8 bg-green-50 text-green-700 p-4 rounded-xl">
                🎉 {message}
                <button
                  onClick={() => navigate("/bookings")}
                  className="ml-2 underline font-bold"
                >
                  View bookings
                </button>
              </div>
            )}

            {error && (
              <p className="mt-8 bg-red-50 text-red-700 p-4 rounded-xl">
                {error}
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default EventDetails;
