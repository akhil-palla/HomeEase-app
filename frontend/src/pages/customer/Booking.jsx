
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { services } from "../../data/services";

function Booking() {
  const { serviceSlug } = useParams();

  const service = services.find(
    (item) => item.slug === serviceSlug
  );

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    instructions: "",
    appointmentDate: "",
    appointmentTime: "",
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const timeSlots = [
    "09:00 AM - 10:00 AM",
    "10:00 AM - 11:00 AM",
    "11:00 AM - 12:00 PM",
    "12:00 PM - 01:00 PM",
    "02:00 PM - 03:00 PM",
    "03:00 PM - 04:00 PM",
    "04:00 PM - 05:00 PM",
  ];

  if (!service || !service.active) {
    return (
      <div className="booking-message">
        <h2>Service not available</h2>
        <p>Please choose another active service.</p>
        <Link to="/services">Browse Services</Link>
      </div>
    );
  }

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

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Address is required";
    }

    if (!formData.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!formData.state.trim()) {
      newErrors.state = "State is required";
    }

    if (!/^\d{6}$/.test(formData.postalCode)) {
      newErrors.postalCode = "Enter a valid 6-digit PIN code";
    }

    if (!formData.appointmentDate) {
      newErrors.appointmentDate = "Please select a date";
    }

    if (formData.appointmentDate && formData.appointmentDate < today) {
      newErrors.appointmentDate = "Choose today or a future date";
    }

    if (!formData.appointmentTime) {
      newErrors.appointmentTime = "Please select a time slot";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!validateForm()) {
      setSubmitted(false);
      return;
    }

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="booking-success">
        <div className="success-icon">✓</div>

        <h1>Booking Request Ready!</h1>

        <p>
          Your demo booking request has been prepared successfully.
        </p>

        <div className="success-details">
          <p><strong>Service:</strong> {service.name}</p>
          <p><strong>Name:</strong> {formData.fullName}</p>
          <p><strong>Date:</strong> {formData.appointmentDate}</p>
          <p><strong>Time:</strong> {formData.appointmentTime}</p>
          <p><strong>City:</strong> {formData.city}</p>
        </div>

        <p className="demo-note">
          Demo only: This request has not been saved to a server
          or confirmed by a service provider.
        </p>

        <Link to="/services" className="booking-button">
          Browse More Services
        </Link>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="booking-heading">
        <p className="booking-eyebrow">HOME SERVICE BOOKING</p>
        <h1>Book Your Service</h1>
        <p>Enter your details and choose your preferred appointment.</p>
      </div>

      <div className="booking-layout">

        <form className="booking-form" onSubmit={handleSubmit}>

          <section className="form-section">
            <h2>1. Contact Information</h2>

            <label>Full Name *</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
            />
            {errors.fullName && <p className="error">{errors.fullName}</p>}

            <label>Mobile Number *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter 10-digit mobile number"
              maxLength="10"
            />
            {errors.phone && <p className="error">{errors.phone}</p>}
          </section>

          <section className="form-section">
            <h2>2. Service Address</h2>

            <label>House / Street Address *</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter house number, street and area"
              rows="3"
            />
            {errors.address && <p className="error">{errors.address}</p>}

            <div className="form-row">
              <div>
                <label>City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="City"
                />
                {errors.city && <p className="error">{errors.city}</p>}
              </div>

              <div>
                <label>State *</label>
                <input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="State"
                />
                {errors.state && <p className="error">{errors.state}</p>}
              </div>
            </div>

            <label>PIN Code *</label>
            <input
              type="text"
              name="postalCode"
              value={formData.postalCode}
              onChange={handleChange}
              placeholder="6-digit PIN code"
              maxLength="6"
            />
            {errors.postalCode && <p className="error">{errors.postalCode}</p>}

            <label>Additional Instructions</label>
            <textarea
              name="instructions"
              value={formData.instructions}
              onChange={handleChange}
              placeholder="Landmark or special instructions (optional)"
              rows="2"
            />
          </section>

          <section className="form-section">
            <h2>3. Appointment Details</h2>

            <label>Preferred Date *</label>
            <input
              type="date"
              name="appointmentDate"
              value={formData.appointmentDate}
              onChange={handleChange}
              min={today}
            />
            {errors.appointmentDate && (
              <p className="error">{errors.appointmentDate}</p>
            )}

            <label>Choose Time Slot *</label>

            <div className="time-slot-grid">
              {timeSlots.map((slot) => (
                <button
                  type="button"
                  key={slot}
                  className={
                    formData.appointmentTime === slot
                      ? "time-slot selected"
                      : "time-slot"
                  }
                  onClick={() =>
                    setFormData((previousData) => ({
                      ...previousData,
                      appointmentTime: slot,
                    }))
                  }
                >
                  {slot}
                </button>
              ))}
            </div>

            {errors.appointmentTime && (
              <p className="error">{errors.appointmentTime}</p>
            )}

            <p className="demo-note">
              These are sample time slots for the frontend demo.
              Actual availability will be checked by the backend.
            </p>
          </section>

          <button type="submit" className="booking-button">
            Submit Booking Request
          </button>

        </form>

        <aside className="booking-summary">
          <h2>Booking Summary</h2>

          <div className="summary-item">
            <span>Selected Service</span>
            <strong>{service.name}</strong>
          </div>

          <div className="summary-item">
            <span>Category</span>
            <strong>{service.categorySlug}</strong>
          </div>

          <div className="summary-item">
            <span>Pricing Basis</span>
            <strong>{service.priceBasis}</strong>
          </div>

          <div className="summary-item">
            <span>Estimated Duration</span>
            <strong>{service.duration}</strong>
          </div>

          <hr />

          <p className="summary-note">
            Final pricing and appointment confirmation will
            follow the service and provider rules configured
            by the HomeEase platform.
          </p>
        </aside>

      </div>
    </div>
  );
}

export default Booking;
