import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function CustomerDashboard() {
  const { currentUser } = useAuth();

  return (
    <main className="dashboard-page customer-dashboard-page">
      <div className="dashboard-heading">
        <div>
          <p className="dashboard-eyebrow">CUSTOMER PORTAL</p>
          <h1>My Dashboard</h1>
          <p>Welcome, {currentUser.fullName}</p>
        </div>
        <Link to="/services" className="home-primary-button">
          Browse services
        </Link>
      </div>

      <section className="dashboard-panel">
        <h2>Account details</h2>
        <p><strong>Name:</strong> {currentUser.fullName}</p>
        <p><strong>Email:</strong> {currentUser.email}</p>
        <p><strong>Phone:</strong> {currentUser.phone}</p>
      </section>

      <section className="dashboard-panel">
        <h2>Booking history</h2>
        <p>
          Booking requests are not saved in this frontend demo yet.
          Browse services to prepare a demo booking.
        </p>
        <Link to="/services" className="dashboard-secondary-btn">
          Explore services
        </Link>
      </section>
    </main>
  );
}

export default CustomerDashboard;
