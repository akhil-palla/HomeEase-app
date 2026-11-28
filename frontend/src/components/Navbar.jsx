
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {

  // Get logged-in user and logout function
  const { currentUser, logoutUser } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">

      <div className="container">

        {/* Logo */}
        <Link className="navbar-brand fw-bold fs-3" to="/">
          Home<span className="brand-highlight">Ease</span>
        </Link>

        {/* Mobile Menu Button */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#homeNavbar"
          aria-controls="homeNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Navigation Links */}
        <div
          className="collapse navbar-collapse"
          id="homeNavbar"
        >

          <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-3">

            <li className="nav-item">
              <Link className="nav-link" to="/">
                Home
              </Link>
            </li>

            <li className="nav-item">
              <Link className="nav-link" to="/services">
                Services
              </Link>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#about">
                About Us
              </a>
            </li>

            <li className="nav-item">
              <a className="nav-link" href="#contact">
                Contact
              </a>
            </li>

            {/* Authentication Links */}
            {currentUser ? (
              <li className="nav-item">
                <div className="nav-auth d-flex align-items-center gap-3">
                  <span>
                    Hi, {currentUser.fullName}
                  </span>

                  <button
                    onClick={logoutUser}
                    className="btn btn-outline-danger nav-logout"
                  >
                    Logout
                  </button>
                </div>
              </li>
            ) : (
              <>
                <li className="nav-item">
                  <Link to="/login" className="btn btn-outline-primary">
                    Login
                  </Link>
                </li>

                <li className="nav-item">
                  <Link to="/register" className="btn btn-primary">
                    Get Started
                  </Link>
                </li>
              </>
            )}

          </ul>

        </div>

      </div>

    </nav>
  );
}

export default Navbar;
