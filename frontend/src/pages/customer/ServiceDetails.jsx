import { useParams, Link } from "react-router-dom";

import { useCatalog } from "../../context/CatalogContext";
import FeedbackState from "../../components/FeedbackState";

function ServiceDetails() {
  const { serviceSlug } = useParams();
  const { services, categories, loading, error, reloadCatalog } = useCatalog();

  if (loading || error) {
    return (
      <div className="container py-5">
        <FeedbackState
          type={loading ? "loading" : "error"}
          title={loading ? "Loading service..." : "Could not load this service"}
          message={loading ? "Fetching service details." : error}
          actionLabel={error ? "Try again" : undefined}
          onAction={error ? reloadCatalog : undefined}
        />
      </div>
    );
  }

  const service = services.find(
    (item) => item.slug === serviceSlug
  );

  if (!service || !service.active) {
    return (
      <div className="container not-found-section">
        <img
          src="/images/not-found.svg"
          alt="Service not found"
          className="not-found-illustration"
        />
        <h2>Service Not Found</h2>
        <p>The requested service is unavailable.</p>
        <Link to="/services" className="btn btn-primary">
          Browse Services
        </Link>
      </div>
    );
  }

  const category = categories.find(
    (item) => item.slug === service.categorySlug
  );

  return (
    <div className="service-details-page">
      <section className="service-details-header">
        <div className="container">
          <div className="breadcrumb-area">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/services">Services</Link>
            <span>/</span>
            <span>{service.name}</span>
          </div>

          <span className="detail-category">{category?.name}</span>

          <h1>{service.name}</h1>

          <p>{service.description}</p>
        </div>
      </section>

      <section className="service-details-content">
        <div className="container">
          <div className="row g-4">
            {/* LEFT SIDE */}
            <div className="col-lg-8">
              <div className="details-card">
                {service.image && (
                  <div className="service-details-image-wrap">
                    <img
                      src={service.image}
                      alt={service.name}
                      className="service-details-image"
                    />
                    <span className="service-details-price-pill">
                      Starting at {service.priceBasis}
                    </span>
                  </div>
                )}

                <h3>About This Service</h3>

                <p>{service.description}</p>

                <hr />

                <h5>Service Information</h5>

                <div className="row g-3 mt-2">
                  <div className="col-md-6">
                    <div className="information-box">
                      <small>Service Category</small>
                      <strong>{category?.name}</strong>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="information-box">
                      <small>Service Timing (IST)</small>
                      <strong>{service.serviceHours}</strong>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="information-box">
                      <small>Estimated Duration</small>
                      <strong>{service.duration}</strong>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div className="information-box">
                      <small>Standard Price (INR)</small>
                      <strong>{service.priceBasis}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div className="col-lg-4">
              <div className="booking-information-card">
                {category?.image && (
                  <div className="booking-info-mini-banner">
                    <img src={category.image} alt={category.name} />
                    <div>
                      <small>{category.name}</small>
                      <strong>{service.name}</strong>
                    </div>
                  </div>
                )}

                <p>
                  Review the INR pricing and IST service hours before
                  continuing to booking.
                </p>

                <div className="booking-info-row">
                  <span>Category</span>
                  <strong>{category?.name}</strong>
                </div>

                <div className="booking-info-row">
                  <span>Price (INR)</span>
                  <strong>{service.priceBasis}</strong>
                </div>

                <div className="booking-info-row">
                  <span>Duration</span>
                  <strong>{service.duration}</strong>
                </div>

                <div className="booking-info-row">
                  <span>Available Slots</span>
                  <strong>{service.serviceHours}</strong>
                </div>

                <Link
                  to={`/booking/${service.slug}`}
                  className="booking-button"
                >
                  Book Now ({service.priceBasis})
                </Link>

                <Link
                  to="/services"
                  className="btn btn-outline-primary w-100 mt-3"
                >
                  Explore More Services
                </Link>

                <p className="booking-note">
                  All amounts are billed in Indian Rupees (INR) and appointments
                  are scheduled in Indian Standard Time (IST).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ServiceDetails;
