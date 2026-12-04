import { useState } from "react";
import { ROLE_AVATARS, useAuth } from "../../context/AuthContext";
import { useBookings } from "../../context/BookingContext";
import { services as catalogServices } from "../../data/services";
import {
  ensureISTLabel,
  formatINRWithCode,
  formatISTDate,
  formatISTTime,
  IST_TIME_SLOTS,
} from "../../utils/formatters";

const initialProviderServices = [
  {
    name: "Full Home Cleaning",
    image: "/images/subcategories/full-home-cleaning.jpg",
    priceInr: 1499,
    duration: "3–5 hrs",
  },
  {
    name: "Bathroom Cleaning",
    image: "/images/subcategories/bathroom-cleaning.jpg",
    priceInr: 599,
    duration: "1–2 hrs",
  },
  {
    name: "Kitchen Cleaning",
    image: "/images/subcategories/kitchen-cleaning.jpg",
    priceInr: 799,
    duration: "2–3 hrs",
  },
  {
    name: "AC Repair",
    image: "/images/subcategories/ac-repair.jpg",
    priceInr: 499,
    duration: "1–2 hrs",
  },
];

function ProviderDashboard() {
  const { currentUser } = useAuth();
  const { bookings, updateBookingStatus } = useBookings();

  const [activeTab, setActiveTab] = useState("overview");
  const [available, setAvailable] = useState(true);
  const [providerServices, setProviderServices] = useState(
    initialProviderServices
  );
  const [newService, setNewService] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("599");

  function addService() {
    const serviceName = newService.trim();
    if (
      !serviceName ||
      providerServices.some(
        (item) => item.name.toLowerCase() === serviceName.toLowerCase()
      )
    ) {
      return;
    }

    const catalogMatch = catalogServices.find(
      (item) => item.name.toLowerCase() === serviceName.toLowerCase()
    );

    setProviderServices((previous) => [
      ...previous,
      {
        name: serviceName,
        image: catalogMatch?.image || "/images/home-cleaning.jpg",
        priceInr: Number(newServicePrice) > 0 ? Number(newServicePrice) : 499,
        duration: catalogMatch?.duration || "1–2 hrs",
      },
    ]);
    setNewService("");
    setNewServicePrice("599");
  }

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
          Verification: Approved Partner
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
                    onClick={() => setAvailable(!available)}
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
                                onClick={() =>
                                  updateBookingStatus(booking.id, "Accepted")
                                }
                              >
                                Accept
                              </button>

                              <button
                                className="small-action reject"
                                onClick={() =>
                                  updateBookingStatus(booking.id, "Rejected")
                                }
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {booking.status === "Accepted" && (
                            <button
                              className="small-action accept"
                              onClick={() =>
                                updateBookingStatus(booking.id, "In Progress")
                              }
                            >
                              Start Job
                            </button>
                          )}

                          {booking.status === "In Progress" && (
                            <button
                              className="small-action accept"
                              onClick={() =>
                                updateBookingStatus(booking.id, "Completed")
                              }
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

                {providerServices.map((service) => (
                  <div className="service-row" key={service.name}>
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
                  <input
                    value={newService}
                    onChange={(event) => setNewService(event.target.value)}
                    placeholder="Enter a service name"
                  />
                  <input
                    type="number"
                    min="99"
                    value={newServicePrice}
                    onChange={(event) => setNewServicePrice(event.target.value)}
                    placeholder="Price (INR)"
                    style={{ maxWidth: "150px" }}
                  />

                  <button
                    className="dashboard-primary-btn"
                    onClick={addService}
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
                  onClick={() => setAvailable(!available)}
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
                    <p><strong>Verification:</strong> Approved Partner</p>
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
