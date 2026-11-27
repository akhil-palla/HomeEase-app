
import { useParams, Link } from "react-router-dom";

import { services } from "../../data/services";
import { categories } from "../../data/categories";

function ServiceDetails() {

  // Get service slug from URL

  const { serviceSlug } = useParams();

  // Find selected service

  const service = services.find(
    (item) => item.slug === serviceSlug
  );

  // Handle invalid service URL

  if (!service || !service.active) {

    return (

      <div className="container not-found-section">

        <h2>Service Not Found</h2>

        <p>
          The requested service is unavailable.
        </p>

        <Link
          to="/services"
          className="btn btn-primary"
        >
          Browse Services
        </Link>

      </div>

    );

  }

  // Find related category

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

          <span className="detail-category">
            {category?.name}
          </span>

          <h1>{service.name}</h1>

          <p>
            {service.description}
          </p>

        </div>

      </section>


      <section className="service-details-content">

        <div className="container">

          <div className="row g-4">

            {/* LEFT SIDE */}

            <div className="col-lg-8">

              <div className="details-card">

                <h3>About This Service</h3>

                <p>
                  {service.description}
                </p>

                <hr />

                <h5>Service Information</h5>

                <div className="row g-3 mt-2">

                  <div className="col-md-6">

                    <div className="information-box">

                      <small>Service Category</small>

                      <strong>
                        {category?.name}
                      </strong>

                    </div>

                  </div>

                  <div className="col-md-6">

                    <div className="information-box">

                      <small>Availability</small>

                      <strong>
                        {service.active
                          ? "Active Service"
                          : "Inactive Service"}
                      </strong>

                    </div>

                  </div>

                  <div className="col-md-6">

                    <div className="information-box">

                      <small>Estimated Duration</small>

                      <strong>
                        {service.duration}
                      </strong>

                    </div>

                  </div>

                  <div className="col-md-6">

                    <div className="information-box">

                      <small>Pricing Basis</small>

                      <strong>
                        {service.priceBasis}
                      </strong>

                    </div>

                  </div>

                </div>

              </div>

            </div>


            {/* RIGHT SIDE */}

            <div className="col-lg-4">

              <div className="booking-information-card">

                <h4>{service.name}</h4>

                <p>
                  Review the service information before
                  continuing to booking.
                </p>

                <div className="booking-info-row">

                  <span>Category</span>

                  <strong>
                    {category?.name}
                  </strong>

                </div>

                <div className="booking-info-row">

                  <span>Pricing</span>

                  <strong>
                    {service.priceBasis}
                  </strong>

                </div>

                <div className="booking-info-row">

                  <span>Duration</span>

                  <strong>
                    {service.duration}
                  </strong>

                </div>

                <Link
                 to={`/booking/${service.slug}`}
                 className="booking-button"
                >
                  Book Now
                 </Link>

                <Link
                  to="/services"
                  className="btn btn-outline-primary w-100 mt-3"
                >
                  Explore More Services
                </Link>

                <p className="booking-note">
                  Booking functionality will be implemented
                  in the next development phase.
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
