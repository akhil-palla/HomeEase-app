import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useCatalog } from "../../context/CatalogContext";
import FeedbackState from "../../components/FeedbackState";
import { useAuth } from "../../context/AuthContext";
import { useBookings } from "../../context/BookingContext";
import { useServiceArea } from "../../context/ServiceAreaContext";
import {
  formatINRWithCode,
  formatISTDate,
  formatISTTime,
  getISTDateISO,
  IST_TIME_SLOTS,
} from "../../utils/formatters";

function Booking() {
  const { serviceSlug } = useParams();
  const { currentUser } = useAuth();
  const { addBooking } = useBookings();
  const { selectedLocation } = useServiceArea();

  const { services, loading: catalogLoading, error: catalogError, reloadCatalog } = useCatalog();

  const service = services.find(
    (item) => item.slug === serviceSlug
  );

  const [today] = useState(() => getISTDateISO());

  const [formData, setFormData] = useState({
    fullName: currentUser?.fullName || "",
    phone: currentUser?.phone || "",
    address: "",
    city: selectedLocation || currentUser?.city || "Hyderabad",
    state: "Telangana",
    postalCode: "",
    instructions: "",
    appointmentDate: today,
    appointmentTime: "",
  });

  const [errors, setErrors] = useState({});
  const [createdBooking, setCreatedBooking] = useState(null);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (catalogLoading || catalogError) {
    return (
      <div className="container py-5">
        <FeedbackState
          type={catalogLoading ? "loading" : "error"}
          title={catalogLoading ? "Loading service..." : "Could not load this service"}
          message={catalogLoading ? "Fetching service details." : catalogError}
          actionLabel={catalogError ? "Try again" : undefined}
          onAction={catalogError ? reloadCatalog : undefined}
        />
      </div>
    );
  }

  if (!service || !service.active) {
    return (
      <div className="booking-message">
        <img
          src="/images/not-found.svg"
          alt="Service unavailable"
          className="not-found-illustration"
        />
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
      newErrors.appointmentDate = "Choose today or a future date (IST)";
    }

    if (!formData.appointmentTime) {
      newErrors.appointmentTime = "Please select an IST time slot";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    if (!validateForm()) {
      setCreatedBooking(null);
      return;
    }

    // Only customers can book (providers and admins get a clear message)
    if (currentUser?.role !== "Customer") {
      setSubmitError("Please log in with a Customer account to book a service.");
      return;
    }

    setSubmitting(true);
    try {
      const bookingRecord = await addBooking({
        ...formData,
        serviceSlug: service.slug,
      });
      setCreatedBooking(bookingRecord);
    } catch (error) {
      // e.g. "This time slot has already passed" or "Service not found"
      setSubmitError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (createdBooking) {
    return (
      <div className="booking-success">
        <img
          src={service.image}
          alt={service.name}
          className="booking-success-image"
        />

        <div className="success-icon">✓</div>

        <h1>Booking Request Confirmed!</h1>

        <p>
          Your booking <strong>{createdBooking.id}</strong> has been created for{" "}
          <strong>{formatINRWithCode(createdBooking.amountInr)}</strong>.
        </p>

        <div className="success-details">
          <p><strong>Booking ID:</strong> {createdBooking.id}</p>
          <p><strong>Service:</strong> {createdBooking.service}</p>
          <p><strong>Amount (INR):</strong> {formatINRWithCode(createdBooking.amountInr)}</p>
          <p><strong>Customer:</strong> {createdBooking.customer}</p>
          <p><strong>Date (IST):</strong> {formatISTDate(createdBooking.date)}</p>
          <p><strong>Time Slot:</strong> {createdBooking.time}</p>
          <p><strong>Booked At:</strong> {createdBooking.createdAtIST}</p>
          <p><strong>City:</strong> {createdBooking.city}</p>
        </div>

        <p className="demo-note">
          Saved to HomeEase. You can track it in your dashboard, and providers can
          now see and accept it.
        </p>

        <div className="d-flex flex-wrap justify-content-center gap-3">
          {currentUser?.role === "Customer" && (
            <Link to="/customer/dashboard" className="booking-button">
              View in My Dashboard
            </Link>
          )}
          <Link to="/services" className="btn btn-outline-primary px-4 py-2">
            Browse More Services
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="booking-heading">
        <p className="booking-eyebrow">HOME SERVICE BOOKING · INR & IST</p>
        <h1>Book {service.name}</h1>
        <p>
          Enter your address and select an Indian Standard Time (IST) slot. Current time:{" "}
          <strong>{formatISTTime()}</strong>.
        </p>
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

            <label>Mobile Number (+91) *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter 10-digit Indian mobile number"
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
            <h2>3. Appointment Details (IST)</h2>

            <label>Preferred Date (IST) *</label>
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

            <label>Choose Time Slot (Indian Standard Time) *</label>

            <div className="time-slot-grid">
              {IST_TIME_SLOTS.map((slot) => (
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
              All slots are displayed in Indian Standard Time (IST, UTC+05:30).
            </p>
          </section>

          {submitError && <p className="error">{submitError}</p>}

          <button type="submit" className="booking-button" disabled={submitting}>
            {submitting
              ? "Booking..."
              : `Confirm Booking (${formatINRWithCode(service.priceInr)})`}
          </button>
        </form>

        <aside className="booking-summary">
          {service.image && (
            <div className="booking-summary-image-wrap">
              <img
                src={service.image}
                alt={service.name}
                className="booking-summary-image"
              />
            </div>
          )}

          <h2>Booking Summary</h2>

          <div className="summary-item">
            <span>Selected Service</span>
            <strong>{service.name}</strong>
          </div>

          <div className="summary-item">
            <span>Category</span>
            <strong>{service.categoryName || service.categorySlug}</strong>
          </div>

          <div className="summary-item">
            <span>Service Charge</span>
            <strong>{formatINRWithCode(service.priceInr)}</strong>
          </div>

          <div className="summary-item">
            <span>Visit &amp; Inspection</span>
            <strong>Included (₹0 INR)</strong>
          </div>

          <div className="summary-item">
            <span>Estimated Duration</span>
            <strong>{service.duration}</strong>
          </div>

          <div className="summary-item">
            <span>Time Zone</span>
            <strong>IST (UTC+05:30)</strong>
          </div>

          <hr />

          <div className="summary-item summary-total">
            <span>Estimated Total (INR)</span>
            <strong>{formatINRWithCode(service.priceInr)}</strong>
          </div>

          <p className="summary-note">
            Pay in INR after service completion. Final appointment timing is
            confirmed in IST.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default Booking;
