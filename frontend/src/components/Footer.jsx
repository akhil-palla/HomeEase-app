import { Link } from "react-router-dom";
import { IST_SERVICE_HOURS } from "../utils/formatters";

function Footer() {
  return (
    <footer id="contact" className="footer-section">
      <div className="container text-center">
        <h4>
          Home<span className="brand-highlight">Ease</span>
        </h4>

        <p>Your Home, Our Care.</p>

        <p>
          Professional home services at your doorstep · Prices in INR (₹) · Service Hours: {IST_SERVICE_HOURS}
        </p>

        <div className="d-flex justify-content-center gap-3 flex-wrap my-2">
          <Link to="/login/customer" className="footer-portal-link">Customer Login</Link>
          <Link to="/login/provider" className="footer-portal-link">Provider Login</Link>
          <Link to="/login/admin" className="footer-portal-link">Admin Login</Link>
        </div>

        <hr />

        <p className="mb-0">
          © 2026 HomeEase India. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
