
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchBookings = async () => {
    try {
      const response = await api.get("/bookings/me");
      setBookings(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const cancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      setMessage("Booking cancelled successfully.");
      await fetchBookings();
    } catch (err) {
      setError(err.response?.data?.detail || "Cancellation failed.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={() => navigate("/events")}
          className="text-indigo-600 font-semibold mb-6"
        >
          ← Back to Events
        </button>

        <h1 className="text-3xl font-bold mb-6">My Bookings</h1>

        {message && (
          <p className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">
            {message}
          </p>
        )}

        {error && (
          <p className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        {loading && <p>Loading bookings...</p>}

        {!loading && bookings.length === 0 && (
          <p className="text-gray-500">You haven't booked any events yet.</p>
        )}

        <div className="grid gap-5">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <h2 className="text-xl font-bold">
                Booking #{booking.id}
              </h2>

              <p className="text-gray-600 mt-2">
                Event ID: {booking.event_id}
              </p>

              <p className="text-gray-600">
                Tickets: {booking.tickets}
              </p>

              <p className="text-gray-600">
                Total price: ₹{booking.total_price}
              </p>

              <p className="text-gray-600">
                Booking date:{" "}
                {booking.booking_date
                  ? new Date(booking.booking_date).toLocaleString()
                  : "Not available"}
              </p>

              <p className="mt-2 font-semibold">
                Status:{" "}
                <span
                  className={
                    booking.status === "confirmed"
                      ? "text-green-600"
                      : "text-gray-500"
                  }
                >
                  {booking.status}
                </span>
              </p>

              {booking.status === "confirmed" && (
                <button
                  onClick={() => cancelBooking(booking.id)}
                  className="mt-4 bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-600"
                >
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

export default MyBookings;
