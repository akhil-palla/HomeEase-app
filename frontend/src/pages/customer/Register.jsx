import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DEMO_LOGIN_PRESETS, useAuth } from "../../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const { registerUser } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: "Customer",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  }

  function validateForm() {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number";
    }

    if (formData.password.length < 8) {
      newErrors.password = "Password must contain at least 8 characters";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    const result = await registerUser(formData);
    setSubmitting(false);

    if (!result.success) {
      setMessage(result.message);
      return;
    }

    const nextPath =
      DEMO_LOGIN_PRESETS[result.user.role]?.dashboardPath || "/";
    navigate(nextPath);
  }

  return (
    <div className="auth-page auth-split-page">
      <div className="auth-shell">
        <div className="auth-visual-panel">
          <img
            src="/images/hero-homeease.jpg"
            alt="HomeEase trusted professionals"
            className="auth-visual-banner"
          />
          <div className="auth-visual-overlay">
            <div className="auth-visual-badge">
              <img
                src={
                  formData.role === "Provider"
                    ? "/images/avatars/provider.jpg"
                    : "/images/avatars/customer.jpg"
                }
                alt={formData.role}
                className="auth-portal-avatar"
              />
              <div>
                <span className="auth-portal-role">Join as {formData.role}</span>
                <small>All prices in INR (₹) · Timings in IST</small>
              </div>
            </div>
            <h2>Welcome to HomeEase</h2>
            <p>
              Register as a Customer to book verified home care, or join as a
              Service Provider to grow your local bookings across India.
            </p>
            <ul className="auth-highlight-list">
              <li>✓ Transparent INR pricing with no surprises</li>
              <li>✓ Instant IST appointment scheduling</li>
              <li>✓ Frontend-only session ready to explore</li>
            </ul>
          </div>
        </div>

        <div className="auth-card auth-card-elevated">
          <div className="auth-heading">
            <p className="auth-eyebrow">WELCOME TO HOMEEASE</p>
            <h1>Create Account</h1>
            <p>Register to book or deliver trusted home services.</p>
          </div>

          {message && <p className="auth-error">{message}</p>}

          <form onSubmit={handleSubmit}>
            <label>Account Type *</label>
            <div className="role-tabs role-tabs-two" role="group" aria-label="Account role">
              {["Customer", "Provider"].map((roleOption) => (
                <button
                  key={roleOption}
                  type="button"
                  className={`role-tab-btn${formData.role === roleOption ? " active" : ""}`}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, role: roleOption }))
                  }
                >
                  <img
                    src={
                      roleOption === "Provider"
                        ? "/images/avatars/provider.jpg"
                        : "/images/avatars/customer.jpg"
                    }
                    alt=""
                    className="role-tab-avatar"
                  />
                  <span>{roleOption}</span>
                </button>
              ))}
            </div>

            <label>Full Name *</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
            />
            {errors.fullName && (
              <p className="error">{errors.fullName}</p>
            )}

            <label>Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="example@email.com"
            />
            {errors.email && (
              <p className="error">{errors.email}</p>
            )}

            <label>Mobile Number (+91) *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              maxLength="10"
              placeholder="10-digit Indian mobile number"
            />
            {errors.phone && (
              <p className="error">{errors.phone}</p>
            )}

            <label>Password *</label>
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="password-toggle"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && (
              <p className="error">{errors.password}</p>
            )}

            <label>Confirm Password *</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter password"
            />
            {errors.confirmPassword && (
              <p className="error">{errors.confirmPassword}</p>
            )}

            <button type="submit" className="auth-button" disabled={submitting}>
              {submitting ? "Creating account..." : `Create ${formData.role} Account`}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account?{" "}
            <Link to="/login/customer">Customer</Link> ·{" "}
            <Link to="/login/provider">Provider</Link> ·{" "}
            <Link to="/login/admin">Admin</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
