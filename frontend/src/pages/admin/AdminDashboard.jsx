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
  formatISTDateTime,
  formatISTTime,
  IST_SERVICE_HOURS,
} from "../../utils/formatters";

const VERIFICATION_LABELS = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

function AdminDashboard() {
  const { currentUser } = useAuth();
  const { bookings, error: bookingsError, refreshBookings } = useBookings();
  const { services: catalogServices, categories, reloadCatalog } = useCatalog();

  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [providerRows, setProviderRows] = useState([]);
  const [customerRows, setCustomerRows] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [newService, setNewService] = useState("");
  const [newServicePrice, setNewServicePrice] = useState("699");
  const [newServiceCategory, setNewServiceCategory] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  // GET dashboard stats, providers, customers and complaints in one go
  const loadAdminData = useCallback(async () => {
    try {
      const [statsData, providerData, customerData, complaintData] = await Promise.all([
        api.get("/api/admin/dashboard"),
        api.get("/api/admin/providers?limit=100"),
        api.get("/api/admin/users?role=customer&limit=100"),
        api.get("/api/complaints?limit=100"),
      ]);
      setStats(statsData.stats);
      setProviderRows(providerData.providers);
      setCustomerRows(customerData.users);
      setComplaints(complaintData.complaints);
    } catch (error) {
      setActionError(error.message);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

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

  // PATCH /api/admin/providers/:id/verification { verification_status }
  function updateProvider(providerId, newStatus) {
    runAction(async () => {
      await api.patch(`/api/admin/providers/${providerId}/verification`, {
        verification_status: newStatus.toLowerCase(),
      });
      await loadAdminData();
    });
  }

  // POST /api/admin/services { category_slug, service_name, base_price }
  function addService() {
    const serviceName = newService.trim();
    if (!serviceName || !newServiceCategory) return;
    runAction(async () => {
      await api.post("/api/admin/services", {
        category_slug: newServiceCategory,
        service_name: serviceName,
        base_price: Number(newServicePrice) > 0 ? Number(newServicePrice) : 0,
      });
      setNewService("");
      setNewServicePrice("699");
      await reloadCatalog();
    });
  }

  const providers = providerRows.map((provider) => {
    const category = categories.find((item) =>
      item.name.toLowerCase().includes((provider.specialty || "").split(" ")[0].toLowerCase())
    );
    return {
      id: provider.provider_id,
      name: provider.full_name,
      email: provider.email,
      avatar: provider.avatar_url || "/images/avatars/provider.jpg",
      service: provider.specialty || `${provider.services_offered} service(s)`,
      serviceImage: category?.image || "/images/home-cleaning.jpg",
      city: provider.city,
      status: VERIFICATION_LABELS[provider.verification_status] || provider.verification_status,
    };
  });

  const paidBookings = bookings.filter((booking) => booking.payment === "Paid");

  const customers = customerRows.map((customer) => ({
    name: customer.full_name,
    email: customer.email,
    city: customer.city || "—",
    avatar: customer.avatar_url || "/images/avatars/customer.jpg",
    totalSpentInr: paidBookings
      .filter((booking) => booking.customerEmail === customer.email)
      .reduce((sum, booking) => sum + booking.amountInr, 0),
    joinedIST: formatISTDate(customer.created_at),
    isActive: customer.is_active,
  }));

  const servicesList = catalogServices;

  const pendingProviders = providers.filter(
    (provider) => provider.status === "Pending"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "Completed"
  ).length;

  const totalPaidInr = stats
    ? Number(stats.revenue_collected) || 0
    : paidBookings.reduce((sum, item) => sum + item.amountInr, 0);

  const totalBookingValueInr = bookings
    .filter((item) => !["Cancelled", "Rejected"].includes(item.status))
    .reduce(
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
              <h2>Platform Overview</h2>

              <div className="dashboard-stats customer-stats-grid">
                <div className="dashboard-stat">
                  <span>Total Customers</span>
                  <strong>{stats?.total_customers ?? customers.length}</strong>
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
                      <th>Joined (IST)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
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
                        <td>{customer.joinedIST}{!customer.isActive && " · Deactivated"}</td>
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
                            <div>
                              <strong>{provider.name}</strong>
                              <small>{provider.email}</small>
                            </div>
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
                                disabled={busy}
                                onClick={() => updateProvider(provider.id, "Approved")}
                              >
                                Approve
                              </button>

                              <button
                                className="small-action reject"
                                disabled={busy}
                                onClick={() => updateProvider(provider.id, "Rejected")}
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
                          {service.duration} · {IST_SERVICE_HOURS}
                        </small>
                      </div>
                    </div>
                    <span>Active · {formatINRWithCode(service.priceInr)}</span>
                  </div>
                ))}

                <div className="dashboard-form-row">
                  <select
                    value={newServiceCategory}
                    onChange={(event) => setNewServiceCategory(event.target.value)}
                    style={{ maxWidth: "190px" }}
                  >
                    <option value="">Category</option>
                    {categories.map((category) => (
                      <option key={category.slug} value={category.slug}>
                        {category.name}
                      </option>
                    ))}
                  </select>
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
                    disabled={busy || !newService.trim() || !newServiceCategory}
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
                          {/* Status is changed by the customer (cancel) and the provider (accept, start, complete) */}
                          <span className="status-label">{booking.status}</span>
                          <small>{booking.provider}</small>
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

              {complaints.length === 0 && (
                <FeedbackState
                  type="empty"
                  title="No complaints"
                  message="Complaints raised by customers will appear here."
                />
              )}

              {complaints.map((complaint) => (
                <div className="dashboard-panel" key={complaint.complaint_id}>
                  <h3>
                    {complaint.subject}
                    {complaint.booking_code && ` · ${complaint.booking_code}`}
                  </h3>
                  <p><strong>From:</strong> {complaint.user_name} ({complaint.user_email})</p>
                  {complaint.service_name && (
                    <p><strong>Service:</strong> {complaint.service_name}</p>
                  )}
                  <p><strong>Logged:</strong> {formatISTDateTime(complaint.created_at)}</p>
                  <p><strong>Issue:</strong> {complaint.description}</p>
                  <p>
                    <strong>Status:</strong> {complaint.status} · <strong>Priority:</strong>{" "}
                    {complaint.priority}
                  </p>
                  {complaint.admin_response && (
                    <p><strong>Response:</strong> {complaint.admin_response}</p>
                  )}
                </div>
              ))}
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
