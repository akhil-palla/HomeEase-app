import { useCallback, useEffect, useState } from "react";
import { ROLE_AVATARS, useAuth } from "../../context/AuthContext";
import { useBookings } from "../../context/BookingContext";
import { useCatalog } from "../../context/CatalogContext";
import FeedbackState from "../../components/FeedbackState";
import { api } from "../../services/api";
import {
  ensureISTLabel,
  formatINRWithCode,
  formatISTDate,
  formatISTTime,
  IST_TIME_SLOTS,
} from "../../utils/formatters";

const VERIFICATION_LABELS = {
  approved: "Approved Partner",
  pending: "Pending Approval",
  rejected: "Rejected",
};

function ProviderDashboard() {
  const { currentUser } = useAuth();
  const {
    bookings,
    loading: bookingsLoading,
    error: bookingsError,
    refreshBookings,
    updateBookingStatus,
  } = useBookings();
  const { services: catalogServices } = useCatalog();

  const [activeTab, setActiveTab] = useState("overview");
  const [profile, setProfile] = useState(null);
  const [providerServices, setProviderServices] = useState([]);
  const [newServiceId, setNewServiceId] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  const available = profile?.is_available ?? false;

  // GET /api/providers/profile and GET /api/providers/services
  const loadProviderData = useCallback(async () => {
    try {
      const [profileData, servicesData] = await Promise.all([
        api.get("/api/providers/profile"),
        api.get("/api/providers/services"),
      ]);
      setProfile(profileData.provider);
      setProviderServices(servicesData.services);
    } catch (error) {
      setActionError(error.message);
    }
  }, []);

  useEffect(() => {
    loadProviderData();
  }, [loadProviderData]);

  // Runs a backend call, shows its error message if it fails
  async function runAction(action) {
    setActionError("");
    setBusy(true);
    try {
      await action();
    } catch (error) {
      setActionError(error.message);
    } finally {
      setBusy(false);
    }
  }

  // PUT /api/providers/profile { is_available }
  function toggleAvailability() {
    runAction(async () => {
      const data = await api.put("/api/providers/profile", {
        is_available: !available,
      });
      setProfile((previous) => ({ ...previous, ...data.provider }));
      await refreshBookings(); // open requests only show while available
    });
  }

  function changeBookingStatus(booking, newStatus) {
    runAction(() => updateBookingStatus(booking.bookingId, newStatus));
  }

  // POST /api/providers/services { service_id, price }
  function addService() {
    if (!newServiceId) return;
    runAction(async () => {
      await api.post("/api/providers/services", {
        service_id: Number(newServiceId),
        price: Number(newServicePrice) > 0 ? Number(newServicePrice) : null,
      });
      setNewServiceId("");
      setNewServicePrice("");
      await loadProviderData();
    });
  }

  // Show the provider's services with the catalog's image and duration
  const offeredServices = providerServices.map((item) => {
    const catalogMatch = catalogServices.find((service) => service.id === item.service_id);
    return {
      id: item.provider_service_id,
      name: item.service_name,
      image: catalogMatch?.image || "/images/home-cleaning.jpg",
      priceInr: Number(item.price ?? item.base_price) || 0,
      duration: catalogMatch?.duration || "",
    };
  });

  const servicesNotOffered = catalogServices.filter(
    (service) => !providerServices.some((item) => item.service_id === service.id)
  );

  const verificationLabel =
    VERIFICATION_LABELS[profile?.verification_status] || "Checking...";

  const pendingCount = bookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const acceptedCount = bookings.filter((booking) =>
    ["Accepted", "In Progress"].includes(booking.status)
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status === "Completed"
  ).length;

  const totalEarningsInr = bookings
    .filter((booking) => booking.status === "Completed")
    .reduce((sum, booking) => sum + (Number(booking.amountInr) || 0), 0);

  const avatarSrc = currentUser?.avatar || ROLE_AVATARS.Provider;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div className="dashboard-heading-profile">
          <img
            src={avatarSrc}
            alt={currentUser?.fullName || "Provider"}
            className="dashboard-avatar-lg"
          />
          <div>
            <p className="dashboard-eyebrow">PROVIDER PORTAL · INR &amp; IST</p>
            <h1>Provider Dashboard</h1>
            <p>
              Welcome, <strong>{currentUser?.fullName}</strong> · Current IST:{" "}
              <strong>{formatISTTime()}</strong>
            </p>
          </div>
        </div>

        <span className="verification-badge">
          Verification: {verificationLabel}
        </span>
      </div>

      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          <button
            onClick={() => setActiveTab("overview")}
            className={activeTab === "overview" ? "active" : ""}
          >
            Overview
          </button>

          <button
            onClick={() => setActiveTab("bookings")}
            className={activeTab === "bookings" ? "active" : ""}
          >
            Booking Requests
          </button>

          <button
            onClick={() => setActiveTab("services")}
            className={activeTab === "services" ? "active" : ""}
          >
            My Services (INR)
          </button>

          <button
            onClick={() => setActiveTab("availability")}
            className={activeTab === "availability" ? "active" : ""}
          >
            Availability (IST)
          </button>

          <button
            onClick={() => setActiveTab("profile")}
            className={activeTab === "profile" ? "active" : ""}
          >
            My Profile
          </button>
        </aside>

        <main className="dashboard-content">
          {actionError && <p className="error">{actionError}</p>}
          {bookingsError && (
            <FeedbackState
              type="error"
              title="Could not load bookings"
              message={bookingsError}
              actionLabel="Try again"
              onAction={refreshBookings}
            />
          )}
          {activeTab === "overview" && (
            <>
              <h2>Overview</h2>

              <div className="dashboard-stats customer-stats-grid">
                <div className="dashboard-stat">
                  <span>Pending Requests</span>
                  <strong>{pendingCount}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Active / Accepted Jobs</span>
                  <strong>{acceptedCount}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Completed Jobs</span>
                  <strong>{completedCount}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Earned Payout (INR)</span>
                  <strong>{formatINRWithCode(totalEarningsInr)}</strong>
                </div>
              </div>

              <div className="dashboard-panel dashboard-banner-panel">
                <img
                  src="/images/feature-professionals.jpg"
                  alt="Service partner readiness"
                  className="dashboard-panel-feature-img"
                />
                <div>
                  <h3>Availability Status (IST)</h3>
                  <p>
                    You are currently{" "}
                    <strong>{available ? "Available (09:00 AM – 08:00 PM IST)" : "Unavailable"}</strong>
                  </p>
                  <button
                    className="dashboard-primary-btn"
                    onClick={toggleAvailability}
                    disabled={busy || !profile}
                  >
                    {available ? "Go Unavailable" : "Go Available"}
                  </button>
                </div>
              </div>

              <div className="dashboard-panel">
                <h3>Recent Booking Requests</h3>
                <p>
                  You have {pendingCount} pending request(s) awaiting review in IST.
                </p>

                <button
                  className="dashboard-secondary-btn"
                  onClick={() => setActiveTab("bookings")}
                >
                  View Booking Requests
                </button>
              </div>
            </>
          )}

          {activeTab === "bookings" && (
            <>
              <h2>Booking Requests (IST &amp; INR)</h2>

              {!bookingsLoading && bookings.length === 0 && (
                <FeedbackState
                  type="empty"
                  title="No booking requests right now"
                  message={
                    available
                      ? "New requests for the services you offer in your city will appear here."
                      : "You are unavailable, so new requests are hidden. Go Available to receive them."
                  }
                />
              )}

              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Booking</th>
                      <th>Customer</th>
                      <th>Service</th>
                      <th>Appointment (IST)</th>
                      <th>Payout (INR)</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>{booking.id}</td>
                        <td>
                          <div className="table-entity-cell">
                            <img
                              src={booking.customerAvatar || "/images/avatars/customer.jpg"}
                              alt={booking.customer}
                              className="table-avatar"
                            />
                            <div>
                              <strong>{booking.customer}</strong>
                              <small>{booking.address}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="table-entity-cell">
                            <img
                              src={booking.image || "/images/home-cleaning.jpg"}
                              alt={booking.service}
                              className="table-service-thumb"
                            />
                            <span>{booking.service}</span>
                          </div>
                        </td>
                        <td>
                          {formatISTDate(booking.date)}
                          <small>{ensureISTLabel(booking.time)}</small>
                        </td>
                        <td>
                          <strong>{formatINRWithCode(booking.amountInr)}</strong>
                        </td>
                        <td>
                          <span className="status-label">{booking.status}</span>
                        </td>
                        <td>
                          {booking.status === "Pending" && (
                            <>
                              <button
                                className="small-action accept"
                                disabled={busy}
                                onClick={() => changeBookingStatus(booking, "Accepted")}
                              >
                                Accept
                              </button>

                              <button
                                className="small-action reject"
                                disabled={busy}
                                onClick={() => changeBookingStatus(booking, "Rejected")}
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {booking.status === "Accepted" && (
                            <button
                              className="small-action accept"
                              disabled={busy}
                              onClick={() => changeBookingStatus(booking, "In Progress")}
                            >
                              Start Job
                            </button>
                          )}

                          {booking.status === "In Progress" && (
                            <button
                              className="small-action accept"
                              disabled={busy}
                              onClick={() => changeBookingStatus(booking, "Completed")}
                            >
                              Complete
                            </button>
                          )}

                          {["Completed", "Rejected", "Cancelled"].includes(
                            booking.status
                          ) && "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === "services" && (
            <>
              <h2>My Services (INR)</h2>

              <div className="dashboard-panel">
                <h3>Offered Services</h3>

                {offeredServices.length === 0 && (
                  <p className="text-muted">You have not added any services yet.</p>
                )}

                {offeredServices.map((service) => (
                  <div className="service-row" key={service.id}>
                    <div className="table-entity-cell">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="table-service-thumb"
                      />
                      <div>
                        <strong>{service.name}</strong>
                        <small className="d-block text-muted">
                          {service.duration} · {formatINRWithCode(service.priceInr)}
                        </small>
                      </div>
                    </div>
                    <span>Active · {formatINRWithCode(service.priceInr)}</span>
                  </div>
                ))}

                <div className="dashboard-form-row">
                  <select
                    value={newServiceId}
                    onChange={(event) => setNewServiceId(event.target.value)}
                  >
                    <option value="">Choose a service to offer</option>
                    {servicesNotOffered.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} ({service.priceBasis})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0"
                    value={newServicePrice}
                    onChange={(event) => setNewServicePrice(event.target.value)}
                    placeholder="Your price (optional)"
                    style={{ maxWidth: "180px" }}
                  />

                  <button
                    className="dashboard-primary-btn"
                    onClick={addService}
                    disabled={busy || !newServiceId}
                  >
                    Add Service
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === "availability" && (
            <>
              <h2>Availability (IST)</h2>

              <div className="dashboard-panel">
                <h3>Manage IST Schedule</h3>

                <p>
                  Current status:{" "}
                  <strong>{available ? "Available" : "Unavailable"}</strong> · Working Hours:{" "}
                  <strong>09:00 AM – 08:00 PM IST</strong>
                </p>

                <button
                  className="dashboard-primary-btn"
                  onClick={toggleAvailability}
                  disabled={busy || !profile}
                >
                  Change Availability
                </button>

                <div className="mt-4">
                  <h4 className="fs-6 fw-bold mb-2">Daily Active Slots (IST)</h4>
                  <div className="time-slot-grid">
                    {IST_TIME_SLOTS.slice(0, 6).map((slot) => (
                      <div key={slot} className="time-slot selected text-center">
                        {slot}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === "profile" && (
            <>
              <h2>My Profile</h2>

              <div className="dashboard-panel">
                <div className="dashboard-profile-grid">
                  <img
                    src={avatarSrc}
                    alt={currentUser?.fullName || "Provider"}
                    className="dashboard-avatar-md"
                  />
                  <div>
                    <p><strong>Name:</strong> {currentUser?.fullName}</p>
                    <p><strong>Email:</strong> {currentUser?.email}</p>
                    <p><strong>Phone:</strong> +91 {currentUser?.phone}</p>
                    <p><strong>Role:</strong> {currentUser?.role}</p>
                    <p><strong>Settlement Currency:</strong> Indian Rupee (INR)</p>
                    <p><strong>Operating Timezone:</strong> IST (UTC+05:30)</p>
                    <p><strong>Specialty:</strong> {profile?.specialty || "—"}</p>
                    <p><strong>Experience:</strong> {profile?.experience_years ?? 0} years</p>
                    <p><strong>City:</strong> {profile?.city || currentUser?.city}</p>
                    <p><strong>Verification:</strong> {verificationLabel}</p>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default ProviderDashboard;
