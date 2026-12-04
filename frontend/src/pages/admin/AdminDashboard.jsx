import { useState } from "react";
import { ROLE_AVATARS, useAuth } from "../../context/AuthContext";
import { useBookings } from "../../context/BookingContext";
import { services as catalogServices } from "../../data/services";
import {
  ensureISTLabel,
  formatINRWithCode,
  formatISTDate,
  formatISTTime,
  IST_SERVICE_HOURS,
} from "../../utils/formatters";

const initialProviders = [
  {
    id: 1,
    name: "Arjun Kumar",
    avatar: "/images/avatars/provider.jpg",
    service: "Home Cleaning",
    serviceImage: "/images/home-cleaning.jpg",
    city: "Hyderabad",
    status: "Pending",
  },
  {
    id: 2,
    name: "Ravi Kumar",
    avatar: "/images/avatars/provider.jpg",
    service: "Plumbing",
    serviceImage: "/images/plumbing.jpg",
    city: "Bengaluru",
    status: "Approved",
  },
  {
    id: 3,
    name: "Suresh Reddy",
    avatar: "/images/avatars/provider.jpg",
    service: "Electrician",
    serviceImage: "/images/Electrician.jpg",
    city: "Pune",
    status: "Pending",
  },
];

const demoCustomers = [
  {
    name: "Rahul Sharma",
    email: "customer@homeease.demo",
    city: "Hyderabad",
    totalSpentInr: 1998,
    lastActiveIST: "Today, 01:10 PM IST",
    avatar: "/images/avatars/customer.jpg",
  },
  {
    name: "Priya Reddy",
    email: "priya@example.com",
    city: "Hyderabad",
    totalSpentInr: 599,
    lastActiveIST: "Today, 10:30 AM IST",
    avatar: "/images/avatars/customer.jpg",
  },
  {
    name: "Kiran Kumar",
    email: "kiran@example.com",
    city: "Hyderabad",
    totalSpentInr: 799,
    lastActiveIST: "02 Dec 2026, 04:45 PM IST",
    avatar: "/images/avatars/customer.jpg",
  },
];

function AdminDashboard() {
  const { currentUser } = useAuth();
  const { bookings, updateBookingStatus } = useBookings();

  const [activeTab, setActiveTab] = useState("overview");
  const [providers, setProviders] = useState(initialProviders);
  const [servicesList, setServicesList] = useState(
    catalogServices.slice(0, 8).map((item) => ({
      name: item.name,
      image: item.image,
      priceInr: item.priceInr,
      duration: item.duration,
    }))
  );
  const [newService, setNewService] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("699");

  function updateProvider(id, newStatus) {
    setProviders((previous) =>
      previous.map((provider) =>
        provider.id === id
          ? { ...provider, status: newStatus }
          : provider
      )
    );
  }

  function addService() {
    const serviceName = newService.trim();
    if (
      !serviceName ||
      servicesList.some(
        (item) => item.name.toLowerCase() === serviceName.toLowerCase()
      )
    ) {
      return;
    }

    setServicesList((previous) => [
      ...previous,
      {
        name: serviceName,
        image: "/images/feature-quality.jpg",
        priceInr: Number(newServicePrice) > 0 ? Number(newServicePrice) : 699,
        duration: "1–2 hrs",
      },
    ]);
    setNewService("");
    setNewServicePrice("699");
  }

  const pendingProviders = providers.filter(
    (provider) => provider.status === "Pending"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "Completed"
  ).length;

  const paidBookings = bookings.filter(
    (booking) => booking.payment === "Paid"
  );

  const totalPaidInr = paidBookings.reduce(
    (sum, item) => sum + (Number(item.amountInr) || 0),
    0
  );

  const totalBookingValueInr = bookings.reduce(
    (sum, item) => sum + (Number(item.amountInr) || 0),
    0
  );

  const adminAvatar = currentUser?.avatar || ROLE_AVATARS.Admin;

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div className="dashboard-heading-profile">
          <img
            src={adminAvatar}
            alt={currentUser?.fullName || "Admin"}
            className="dashboard-avatar-lg"
          />
          <div>
            <p className="dashboard-eyebrow">ADMINISTRATION PORTAL · INR &amp; IST</p>
            <h1>Admin Dashboard</h1>
            <p>
              Manage HomeEase India operations · Current IST:{" "}
              <strong>{formatISTTime()}</strong>
            </p>
          </div>
        </div>

        <span className="verification-badge">Administrator</span>
      </div>

      <div className="dashboard-layout">
        <aside className="dashboard-sidebar">
          {[
            ["overview", "Overview"],
            ["customers", "Customers"],
            ["providers", "Providers"],
            ["services", "Services (INR)"],
            ["bookings", "Bookings (IST)"],
            ["payments", "Payments (INR)"],
            ["reviews", "Reviews & Complaints"],
            ["reports", "Reports (INR / IST)"],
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

              <div className="dashboard-stats customer-stats-grid">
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
                  <span>Collected Revenue (INR)</span>
                  <strong>{formatINRWithCode(totalPaidInr)}</strong>
                </div>
              </div>

              <div className="dashboard-panel dashboard-banner-panel">
                <img
                  src="/images/feature-quality.jpg"
                  alt="Platform operations overview"
                  className="dashboard-panel-feature-img"
                />
                <div>
                  <h3>Booking &amp; Operations Summary</h3>
                  <p>Total bookings: <strong>{bookings.length}</strong></p>
                  <p>Completed bookings: <strong>{completedBookings}</strong></p>
                  <p>Total booking value: <strong>{formatINRWithCode(totalBookingValueInr)}</strong></p>
                  <p>Operating hours: <strong>{IST_SERVICE_HOURS}</strong></p>
                </div>
              </div>
            </>
          )}

          {activeTab === "customers" && (
            <>
              <h2>Customer Management</h2>

              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>City</th>
                      <th>Total Spent (INR)</th>
                      <th>Last Active (IST)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {demoCustomers.map((customer) => (
                      <tr key={customer.email}>
                        <td>
                          <div className="table-entity-cell">
                            <img
                              src={customer.avatar}
                              alt={customer.name}
                              className="table-avatar"
                            />
                            <div>
                              <strong>{customer.name}</strong>
                              <small>{customer.email}</small>
                            </div>
                          </div>
                        </td>
                        <td>{customer.city}</td>
                        <td><strong>{formatINRWithCode(customer.totalSpentInr)}</strong></td>
                        <td>{customer.lastActiveIST}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
                      <th>City</th>
                      <th>Verification</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {providers.map((provider) => (
                      <tr key={provider.id}>
                        <td>
                          <div className="table-entity-cell">
                            <img
                              src={provider.avatar}
                              alt={provider.name}
                              className="table-avatar"
                            />
                            <strong>{provider.name}</strong>
                          </div>
                        </td>
                        <td>
                          <div className="table-entity-cell">
                            <img
                              src={provider.serviceImage}
                              alt={provider.service}
                              className="table-service-thumb"
                            />
                            <span>{provider.service}</span>
                          </div>
                        </td>
                        <td>{provider.city}</td>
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
              <h2>Service Management (INR)</h2>

              <div className="dashboard-panel">
                <h3>Configured Services</h3>

                {servicesList.map((service) => (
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
                          {service.duration} · {IST_SERVICE_HOURS}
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
                    placeholder="Enter new service"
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

          {activeTab === "bookings" && (
            <>
              <h2>Booking Management (IST)</h2>

              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Provider</th>
                      <th>Service</th>
                      <th>Schedule (IST)</th>
                      <th>Amount (INR)</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>{booking.id}</td>
                        <td>{booking.customer}</td>
                        <td>{booking.provider}</td>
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
                          <select
                            value={booking.status}
                            onChange={(event) =>
                              updateBookingStatus(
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
            </>
          )}

          {activeTab === "payments" && (
            <>
              <h2>Payment Monitoring (INR &amp; IST)</h2>

              <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th>Booking</th>
                      <th>Service</th>
                      <th>Customer</th>
                      <th>Amount (INR)</th>
                      <th>Timestamp (IST)</th>
                      <th>Payment Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id}>
                        <td>{booking.id}</td>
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
                        <td>{booking.customer}</td>
                        <td>
                          <strong>{formatINRWithCode(booking.amountInr)}</strong>
                        </td>
                        <td>{booking.createdAtIST || ensureISTLabel(booking.time)}</td>
                        <td>
                          <span className="status-label">{booking.payment}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === "reviews" && (
            <>
              <h2>Reviews &amp; Complaints</h2>

              <div className="dashboard-panel dashboard-banner-panel">
                <img
                  src="/images/subcategories/full-home-cleaning.jpg"
                  alt="Full Home Cleaning review"
                  className="dashboard-panel-feature-img"
                />
                <div>
                  <h3>Customer Review · HE-1001</h3>
                  <p><strong>Customer:</strong> Rahul Sharma</p>
                  <p><strong>Service:</strong> Full Home Cleaning ({formatINRWithCode(1499)})</p>
                  <p><strong>Rating:</strong> 5 / 5 · <strong>Submitted:</strong> 03 Dec 2026, 12:15 PM IST</p>
                  <p><strong>Feedback:</strong> Punctual IST arrival and spotless work.</p>
                </div>
              </div>

              <div className="dashboard-panel dashboard-banner-panel">
                <img
                  src="/images/subcategories/bathroom-cleaning.jpg"
                  alt="Bathroom Cleaning complaint"
                  className="dashboard-panel-feature-img"
                />
                <div>
                  <h3>Support Follow-up · HE-1002</h3>
                  <p><strong>Booking:</strong> HE-1002 ({formatINRWithCode(599)})</p>
                  <p><strong>Logged:</strong> 03 Dec 2026, 02:40 PM IST</p>
                  <p><strong>Issue:</strong> Customer requested a follow-up inspection.</p>
                  <p><strong>Status:</strong> Open</p>
                </div>
              </div>
            </>
          )}

          {activeTab === "reports" && (
            <>
              <h2>Operational Reports (INR &amp; IST)</h2>

              <div className="dashboard-stats customer-stats-grid">
                <div className="dashboard-stat">
                  <span>Total Bookings</span>
                  <strong>{bookings.length}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Completed</span>
                  <strong>{completedBookings}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Paid Records</span>
                  <strong>{paidBookings.length}</strong>
                </div>

                <div className="dashboard-stat">
                  <span>Paid Total (INR)</span>
                  <strong>{formatINRWithCode(totalPaidInr)}</strong>
                </div>
              </div>

              <div className="dashboard-panel">
                <h3>Report Summary</h3>
                <p>
                  Generated at <strong>{formatISTTime()}</strong>. Total gross
                  booking value is <strong>{formatINRWithCode(totalBookingValueInr)}</strong>{" "}
                  with <strong>{formatINRWithCode(totalPaidInr)}</strong> settled in INR.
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
