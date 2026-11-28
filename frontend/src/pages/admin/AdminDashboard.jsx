import { useState } from "react";

const initialProviders = [
  {
    id: 1,
    name: "Arjun Kumar",
    service: "Home Cleaning",
    status: "Pending",
  },
  {
    id: 2,
    name: "Ravi Kumar",
    service: "Plumbing",
    status: "Approved",
  },
  {
    id: 3,
    name: "Suresh Reddy",
    service: "Electrician",
    status: "Pending",
  },
];

const initialBookings = [
  {
    id: "HE-1001",
    customer: "Rahul Sharma",
    provider: "Arjun Kumar",
    service: "Full Home Cleaning",
    amount: "₹1,500",
    status: "Pending",
    payment: "Pending",
  },
  {
    id: "HE-1002",
    customer: "Priya Reddy",
    provider: "Ravi Kumar",
    service: "Bathroom Cleaning",
    amount: "₹800",
    status: "Accepted",
    payment: "Paid",
  },
  {
    id: "HE-1003",
    customer: "Kiran Kumar",
    provider: "Suresh Reddy",
    service: "Kitchen Cleaning",
    amount: "₹1,000",
    status: "Completed",
    payment: "Paid",
  },
];

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [providers, setProviders] = useState(initialProviders);
  const [bookings, setBookings] = useState(initialBookings);

  const [services, setServices] = useState([
    "Full Home Cleaning",
    "AC Repair",
    "Tap Repair",
    "Fan Installation",
    "Interior Painting",
  ]);

  const [newService, setNewService] = useState("");

  function updateProvider(id, newStatus) {
    setProviders((previous) =>
      previous.map((provider) =>
        provider.id === id
          ? { ...provider, status: newStatus }
          : provider
      )
    );
  }

  function updateAdminBooking(id, newStatus) {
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

  const pendingProviders = providers.filter(
    (provider) => provider.status === "Pending"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "Completed"
  ).length;

  const paidBookings = bookings.filter(
    (booking) => booking.payment === "Paid"
  ).length;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">ADMINISTRATION PORTAL</p>
          <h1>Admin Dashboard</h1>
          <p>Manage HomeEase platform operations</p>
        </div>

        <span className="verification-badge">
          Administrator
        </span>
      </div>

      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          {[
            ["overview", "Overview"],
            ["customers", "Customers"],
            ["providers", "Providers"],
            ["services", "Services"],
            ["bookings", "Bookings"],
            ["payments", "Payments"],
            ["reviews", "Reviews & Complaints"],
            ["reports", "Reports"],
          ].map(([tab, label]) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={activeTab === tab ? "active" : ""}
            >
              {label}
            </button>
          ))}
        </aside>

        <main className="dashboard-content">
          {activeTab === "overview" && (
            <>
              <h2>Platform Overview</h2>

              <div className="dashboard-stats">
                <div className="dashboard-stat">
                  <span>Total Customers</span>
                  <strong>120</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Total Providers</span>
                  <strong>{providers.length}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Pending Verification</span>
                  <strong>{pendingProviders}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Completed Bookings</span>
                  <strong>{completedBookings}</strong>
                </div>
              </div>

              <div className="dashboard-panel">
                <h3>Booking Summary</h3>

                <p>Total demo bookings: {bookings.length}</p>
                <p>Paid demo bookings: {paidBookings}</p>
                <p>
                  Pending provider verifications: {pendingProviders}
                </p>
              </div>
            </>
          )}

          {activeTab === "customers" && (
            <>
              <h2>Customer Management</h2>

              <div className="dashboard-panel">
                <p><strong>Demo customer records</strong></p>
                <p>Rahul Sharma — rahul@example.com</p>
                <p>Priya Reddy — priya@example.com</p>
                <p>Kiran Kumar — kiran@example.com</p>
                <p className="dashboard-note">
                  These are sample records for the frontend demonstration.
                  Live customer data will come from the backend.
                </p>
              </div>
            </>
          )}

          {activeTab === "providers" && (
            <>
              <h2>Provider Management</h2>

              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Provider</th>
                      <th>Service</th>
                      <th>Verification</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {providers.map((provider) => (
                      <tr key={provider.id}>
                        <td>{provider.name}</td>
                        <td>{provider.service}</td>
                        <td>
                          <span className="status-label">
                            {provider.status}
                          </span>
                        </td>
                        <td>
                          {provider.status === "Pending" ? (
                            <>
                              <button
                                className="small-action accept"
                                onClick={() =>
                                  updateProvider(provider.id, "Approved")
                                }
                              >
                                Approve
                              </button>

                              <button
                                className="small-action reject"
                                onClick={() =>
                                  updateProvider(provider.id, "Rejected")
                                }
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            provider.status
                          )}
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
              <h2>Service Management</h2>

              <div className="dashboard-panel">
                <h3>Configured Services</h3>

                {services.map((service) => (
                  <p className="service-row" key={service}>
                    {service}
                    <span>Active</span>
                  </p>
                ))}

                <div className="dashboard-form-row">
                  <input
                    value={newService}
                    onChange={(event) =>
                      setNewService(event.target.value)
                    }
                    placeholder="Enter new service"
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

          {activeTab === "bookings" && (
            <>
              <h2>Booking Management</h2>

              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Provider</th>
                      <th>Service</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>{booking.id}</td>
                        <td>{booking.customer}</td>
                        <td>{booking.provider}</td>
                        <td>{booking.service}</td>
                        <td>{booking.amount}</td>
                        <td>
                          <select
                            value={booking.status}
                            onChange={(event) =>
                              updateAdminBooking(
                                booking.id,
                                event.target.value
                              )
                            }
                          >
                            <option>Pending</option>
                            <option>Accepted</option>
                            <option>Rejected</option>
                            <option>In Progress</option>
                            <option>Completed</option>
                            <option>Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="dashboard-note">
                Status changes here are demo-only. The production backend
                must enforce valid booking transitions and record who
                changed the status.
              </p>
            </>
          )}

          {activeTab === "payments" && (
            <>
              <h2>Payment Monitoring</h2>

              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Booking</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Payment Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>{booking.id}</td>
                        <td>{booking.customer}</td>
                        <td>{booking.amount}</td>
                        <td>{booking.payment}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="dashboard-note">
                Payment records are illustrative only. A successful
                payment must be verified by the server, not trusted
                from a browser screen.
              </p>
            </>
          )}

          {activeTab === "reviews" && (
            <>
              <h2>Reviews & Complaints</h2>

              <div className="dashboard-panel">
                <h3>Demo Review</h3>
                <p>Customer: Rahul Sharma</p>
                <p>Service: Full Home Cleaning</p>
                <p>Rating: 5 / 5</p>
                <p>Feedback: Good service and professional work.</p>
              </div>

              <div className="dashboard-panel">
                <h3>Demo Complaint</h3>
                <p>Booking: HE-1002</p>
                <p>Issue: Customer requested a follow-up.</p>
                <p>Status: Open</p>
              </div>
            </>
          )}

          {activeTab === "reports" && (
            <>
              <h2>Basic Operational Reports</h2>

              <div className="dashboard-stats">
                <div className="dashboard-stat">
                  <span>Total Demo Bookings</span>
                  <strong>{bookings.length}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Completed</span>
                  <strong>{completedBookings}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Paid Records</span>
                  <strong>{paidBookings}</strong>
                </div>
              </div>

              <div className="dashboard-panel">
                <h3>Report Note</h3>
                <p>
                  These figures are calculated from the sample booking
                  data in this frontend. Real reports will use database
                  records and backend calculations.
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;