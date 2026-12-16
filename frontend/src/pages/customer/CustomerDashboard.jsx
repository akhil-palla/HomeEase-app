import { useState } from "react";
import { Link } from "react-router-dom";
import FeedbackState from "../../components/FeedbackState";
import { ROLE_AVATARS, useAuth } from "../../context/AuthContext";
import { useBookings } from "../../context/BookingContext";
import { useCatalog } from "../../context/CatalogContext";
import {
  ensureISTLabel,
  formatINRWithCode,
  formatISTDate,
  formatISTTime,
} from "../../utils/formatters";

function CustomerDashboard() {
  const { currentUser } = useAuth();
  const {
    bookings,
    loading,
    error,
    refreshBookings,
    cancelBooking,
    payForBooking,
  } = useBookings();
  const { services } = useCatalog();
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");

  // GET /api/bookings/my already returns only this customer's bookings
  const visibleBookings = bookings;

  async function runAction(booking, action) {
    setActionError("");
    setBusyId(booking.bookingId);
    try {
      await action();
    } catch (err) {
      setActionError(`${booking.id}: ${err.message}`);
    } finally {
      setBusyId(null);
    }
  }

  function handleCancel(booking) {
    if (!window.confirm(`Cancel booking ${booking.id}?`)) return;
    runAction(booking, () => cancelBooking(booking.bookingId));
  }

  function handlePay(booking) {
    runAction(booking, () => payForBooking(booking.bookingId, "UPI"));
  }

  // Cancelled and rejected bookings are not counted in the total
  const totalSpentInr = visibleBookings
    .filter((item) => !["Cancelled", "Rejected"].includes(item.status))
    .reduce(
    (sum, item) => sum + (Number(item.amountInr) || 0),
    0
  );
  const completedCount = visibleBookings.filter(
    (item) => item.status === "Completed"
  ).length;
  const activeCount = visibleBookings.filter((item) =>
    ["Pending", "Accepted", "In Progress"].includes(item.status)
  ).length;

  const recommendedServices = services.slice(0, 3);
  const avatarSrc = currentUser.avatar || ROLE_AVATARS.Customer;

  return (
    <main className="dashboard-page customer-dashboard-page">
      <div className="dashboard-heading">
        <div className="dashboard-heading-profile">
          <img
            src={avatarSrc}
            alt={currentUser.fullName}
            className="dashboard-avatar-lg"
          />
          <div>
            <p className="dashboard-eyebrow">CUSTOMER PORTAL · INR &amp; IST</p>
            <h1>My Dashboard</h1>
            <p>
              Welcome back, <strong>{currentUser.fullName}</strong> · Current IST:{" "}
              <strong>{formatISTTime()}</strong>
            </p>
          </div>
        </div>
        <Link to="/services" className="home-primary-button">
          Browse Services
        </Link>
      </div>

      <div className="dashboard-stats customer-stats-grid">
        <div className="dashboard-stat">
          <span>My Bookings</span>
          <strong>{visibleBookings.length}</strong>
        </div>
        <div className="dashboard-stat">
          <span>Active / Upcoming</span>
          <strong>{activeCount}</strong>
        </div>
        <div className="dashboard-stat">
          <span>Completed Services</span>
          <strong>{completedCount}</strong>
        </div>
        <div className="dashboard-stat">
          <span>Total Value (INR)</span>
          <strong>{formatINRWithCode(totalSpentInr)}</strong>
        </div>
      </div>

      <section className="dashboard-panel">
        <h3>Account Details</h3>
        <div className="dashboard-profile-grid">
          <img
            src={avatarSrc}
            alt={currentUser.fullName}
            className="dashboard-avatar-md"
          />
          <div>
            <p><strong>Name:</strong> {currentUser.fullName}</p>
            <p><strong>Role:</strong> {currentUser.role}</p>
            <p><strong>Email:</strong> {currentUser.email}</p>
            <p><strong>Phone:</strong> +91 {currentUser.phone}</p>
            <p><strong>Currency &amp; Timezone:</strong> Indian Rupee (INR) · IST (UTC+05:30)</p>
          </div>
        </div>
      </section>

      <section className="dashboard-panel">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <h3 className="mb-0">My Service Bookings (IST &amp; INR)</h3>
          <Link to="/services" className="dashboard-secondary-btn mt-0">
            + Book Another Service
          </Link>
        </div>

        {actionError && <p className="error">{actionError}</p>}

        {loading && bookings.length === 0 && (
          <FeedbackState type="loading" title="Loading your bookings..." message="Fetching your bookings." />
        )}

        {error && (
          <FeedbackState
            type="error"
            title="Could not load your bookings"
            message={error}
            actionLabel="Try again"
            onAction={refreshBookings}
          />
        )}

        {!loading && !error && visibleBookings.length === 0 && (
          <FeedbackState
            type="empty"
            title="No bookings yet"
            message="Book your first home service and it will show up here."
          />
        )}

        <div className="customer-bookings-grid">
          {visibleBookings.map((booking) => (
            <article className="customer-booking-card" key={booking.id}>
              <img
                src={booking.image || "/images/subcategories/full-home-cleaning.jpg"}
                alt={booking.service}
                className="customer-booking-thumb"
              />
              <div className="customer-booking-body">
                <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                  <div>
                    <span className="booking-id-chip">{booking.id}</span>
                    <h4>{booking.service}</h4>
                  </div>
                  <span className="status-label">{booking.status}</span>
                </div>
                <p className="customer-booking-meta">
                  <strong>Amount:</strong> {formatINRWithCode(booking.amountInr)} ·{" "}
                  <strong>Payment:</strong> {booking.payment}
                </p>
                <p className="customer-booking-meta">
                  <strong>Appointment (IST):</strong> {formatISTDate(booking.date)} ·{" "}
                  {ensureISTLabel(booking.time)}
                </p>
                <p className="customer-booking-meta">
                  <strong>Provider:</strong> {booking.provider} · {booking.address}
                </p>

                <div className="d-flex flex-wrap gap-2 mt-2">
                  {["Accepted", "In Progress", "Completed"].includes(booking.status) &&
                    booking.payment === "Pending" && (
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        disabled={busyId === booking.bookingId}
                        onClick={() => handlePay(booking)}
                      >
                        Pay {formatINRWithCode(booking.amountInr)} (UPI)
                      </button>
                    )}
                  {["Pending", "Accepted"].includes(booking.status) && (
                    <button
                      type="button"
                      className="btn btn-outline-danger btn-sm"
                      disabled={busyId === booking.bookingId}
                      onClick={() => handleCancel(booking)}
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-panel">
        <h3>Recommended Home Services</h3>
        <div className="row g-3 mt-1">
          {recommendedServices.map((service) => (
            <div className="col-md-4" key={service.id}>
              <div className="dashboard-mini-service-card">
                <img src={service.image} alt={service.name} />
                <div className="p-3">
                  <h5>{service.name}</h5>
                  <p className="mb-2 text-muted small">
                    {service.priceBasis} · {service.duration}
                  </p>
                  <Link
                    to={`/booking/${service.slug}`}
                    className="btn btn-primary btn-sm w-100"
                  >
                    Book in IST
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default CustomerDashboard;
