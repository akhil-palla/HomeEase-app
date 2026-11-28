import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

const initialBookings = [
  {
    id: "HE-1001",
    customer: "Rahul Sharma",
    service: "Full Home Cleaning",
    date: "2026-11-29",
    time: "10:00 AM",
    address: "Madhapur, Hyderabad",
    status: "Pending",
  },
  {
    id: "HE-1002",
    customer: "Priya Reddy",
    service: "Bathroom Cleaning",
    date: "2026-11-30",
    time: "02:00 PM",
    address: "Kondapur, Hyderabad",
    status: "Accepted",
  },
  {
    id: "HE-1003",
    customer: "Kiran Kumar",
    service: "Kitchen Cleaning",
    date: "2026-12-01",
    time: "11:00 AM",
    address: "Gachibowli, Hyderabad",
    status: "Completed",
  },
];

function ProviderDashboard() {
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState("overview");
  const [available, setAvailable] = useState(true);
  const [bookings, setBookings] = useState(initialBookings);

  const [services, setServices] = useState([
    "Full Home Cleaning",
    "Bathroom Cleaning",
    "Kitchen Cleaning",
  ]);

  const [newService, setNewService] = useState("");

  function updateBooking(id, newStatus) {
    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === id
          ? { ...booking, status: newStatus }
          : booking
      )
    );
  }

  function addService() {
    const service = newService.trim();

    if (!service || services.includes(service)) return;

    setServices((previous) => [...previous, service]);
    setNewService("");
  }

  const pendingCount = bookings.filter(
    (booking) => booking.status === "Pending"
  ).length;

  const acceptedCount = bookings.filter(
    (booking) => booking.status === "Accepted"
  ).length;

  const completedCount = bookings.filter(
    (booking) => booking.status === "Completed"
  ).length;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">PROVIDER PORTAL</p>
          <h1>Provider Dashboard</h1>
          <p>Welcome, {currentUser?.fullName}</p>
        </div>

        <span className="verification-badge">
          Verification: Demo Approved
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
            My Services
          </button>

          <button
            onClick={() => setActiveTab("availability")}
            className={activeTab === "availability" ? "active" : ""}
          >
            Availability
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

              <div className="dashboard-stats">
                <div className="dashboard-stat">
                  <span>Pending Requests</span>
                  <strong>{pendingCount}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Accepted Jobs</span>
                  <strong>{acceptedCount}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Completed Jobs</span>
                  <strong>{completedCount}</strong>
                </div>
              </div>

              <div className="dashboard-panel">
                <h3>Availability Status</h3>

                <p>
                  You are currently{" "}
                  <strong>{available ? "Available" : "Unavailable"}</strong>
                </p>

                <button
                  className="dashboard-primary-btn"
                  onClick={() => setAvailable(!available)}
                >
                  {available ? "Go Unavailable" : "Go Available"}
                </button>
              </div>

              <div className="dashboard-panel">
                <h3>Recent Booking Requests</h3>
                <p>
                  You have {pendingCount} pending request(s) to review.
                </p>

                <button
                  className="dashboard-secondary-btn"
                  onClick={() => setActiveTab("bookings")}
                >
                  View Bookings
                </button>
              </div>
            </>
          )}

          {activeTab === "bookings" && (
            <>
              <h2>Booking Requests</h2>

              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Booking</th>
                      <th>Customer</th>
                      <th>Service</th>
                      <th>Appointment</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>{booking.id}</td>
                        <td>
                          {booking.customer}
                          <small>{booking.address}</small>
                        </td>
                        <td>{booking.service}</td>
                        <td>
                          {booking.date}
                          <small>{booking.time}</small>
                        </td>
                        <td>
                          <span className="status-label">
                            {booking.status}
                          </span>
                        </td>
                        <td>
                          {booking.status === "Pending" && (
                            <>
                              <button
                                className="small-action accept"
                                onClick={() =>
                                  updateBooking(booking.id, "Accepted")
                                }
                              >
                                Accept
                              </button>

                              <button
                                className="small-action reject"
                                onClick={() =>
                                  updateBooking(booking.id, "Rejected")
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
                                updateBooking(booking.id, "In Progress")
                              }
                            >
                              Start Job
                            </button>
                          )}

                          {booking.status === "In Progress" && (
                            <button
                              className="small-action accept"
                              onClick={() =>
                                updateBooking(booking.id, "Completed")
                              }
                            >
                              Complete
                            </button>
                          )}

                          {["Completed", "Rejected"].includes(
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
              <h2>My Services</h2>

              <div className="dashboard-panel">
                <h3>Offered Services</h3>

                {services.map((service) => (
                  <p className="service-row" key={service}>
                    <span>{service}</span>
                    <span>Active</span>
                  </p>
                ))}

                <div className="dashboard-form-row">
                  <input
                    value={newService}
                    onChange={(event) =>
                      setNewService(event.target.value)
                    }
                    placeholder="Enter a service name"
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
              <h2>Availability</h2>

              <div className="dashboard-panel">
                <h3>Manage Availability</h3>

                <p>
                  Current status:{" "}
                  <strong>{available ? "Available" : "Unavailable"}</strong>
                </p>

                <button
                  className="dashboard-primary-btn"
                  onClick={() => setAvailable(!available)}
                >
                  Change Availability
                </button>

                <p className="dashboard-note">
                  Demo version: this switch changes the screen state only.
                  Weekly schedules and time-slot storage will be connected
                  later.
                </p>
              </div>
            </>
          )}

          {activeTab === "profile" && (
            <>
              <h2>My Profile</h2>

              <div className="dashboard-panel">
                <p><strong>Name:</strong> {currentUser?.fullName}</p>
                <p><strong>Email:</strong> {currentUser?.email}</p>
                <p><strong>Phone:</strong> {currentUser?.phone}</p>
                <p><strong>Role:</strong> {currentUser?.role}</p>
                <p><strong>Verification:</strong> Demo Approved</p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default ProviderDashboard;