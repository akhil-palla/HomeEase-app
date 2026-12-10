import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Footer from "../../components/Footer";
import ServiceCard from "../../components/ServiceCard";
import HomeServiceCard from "../../components/HomeServiceCard";
import Categories from "../../data/categories";
import { useCatalog } from "../../context/CatalogContext";
import { useServiceArea } from "../../context/ServiceAreaContext";
import { formatINRWithCode, IST_SERVICE_HOURS } from "../../utils/formatters";

const serviceCategories = [
  {
    id: "bathroom",
    name: "Bathroom Cleaning",
    description: "A fresh clean for bathroom surfaces and fittings.",
    image: "/images/subcategories/bathroom-cleaning.jpg",
    to: "/services/home-cleaning/bathroom-cleaning",
  },
  {
    id: "kitchen",
    name: "Kitchen Cleaning",
    description: "Cleaning for counters, cabinets and cooking areas.",
    image: "/images/subcategories/kitchen-cleaning.jpg",
    to: "/services/home-cleaning/kitchen-cleaning",
  },
  {
    id: "sofa",
    name: "Sofa Cleaning",
    description: "Care for sofas, carpets and household upholstery.",
    image: "/images/subcategories/sofa-cleaning.jpg",
    to: "/services/home-cleaning/sofa-cleaning",
  },
  {
    id: "full-home",
    name: "Full Home Cleaning",
    description: "A clean sweep for your everyday living spaces.",
    image: "/images/subcategories/full-home-cleaning.jpg",
    to: "/services/home-cleaning/full-home-cleaning",
  },
  {
    id: "ac",
    name: "AC Service",
    description: "Inspection and repair for home air conditioners.",
    image: "/images/subcategories/ac-repair.jpg",
    to: "/services/appliance-repair/ac-repair",
  },
  {
    id: "plumbing",
    name: "Plumbing",
    description: "Help with taps, fittings and household leaks.",
    image: "/images/subcategories/tap-repair.jpg",
    to: "/services/plumbing",
  },
];

const serviceRatings = {
  "full-home-cleaning": "4.8",
  "kitchen-cleaning": "4.7",
  "bathroom-cleaning": "4.8",
  "sofa-carpet-cleaning": "4.7",
  "ac-repair": "4.6",
  "tap-repair": "4.6",
};

function buildFeaturedServices(services) {
  return services
    .filter((service) => service.active && serviceRatings[service.slug])
    .map((service) => ({
      ...service,
      rating: serviceRatings[service.slug],
      price: formatINRWithCode(service.priceInr),
    }));
}

const whyChooseFeatures = [
  {
    title: "✓ Trusted Professionals",
    description: "Verified uniformed home service specialists across major Indian cities.",
    image: "/images/feature-professionals.jpg",
  },
  {
    title: "✓ Easy IST Slot Booking",
    description: `Schedule doorstep visits smoothly between ${IST_SERVICE_HOURS}.`,
    image: "/images/feature-booking.jpg",
  },
  {
    title: "✓ Transparent INR Pricing",
    description: "Upfront rates in Indian Rupees (INR) with spotless service quality.",
    image: "/images/feature-quality.jpg",
  },
];

function Home() {
  const { selectedLocation } = useServiceArea();
  const { services } = useCatalog();
  const featuredServices = buildFeaturedServices(services);
  const location = useLocation();

  useEffect(() => {
    const sectionId = location.hash.slice(1);

    if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView();
    }
  }, [location.hash]);

  return (
    <>
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="hero-copy">
                <span className="hero-label">HOME SERVICES, MADE SIMPLE</span>
                <h1>
                  A happier home
                  <br />
                  starts with <span>HomeEase.</span>
                </h1>
                <p>
                  Book verified cleaning, appliance repairs and everyday home
                  care across India with transparent INR pricing and IST slots.
                </p>
                <form
                  method="get"
                  action="/services"
                  className="hero-search"
                  role="search"
                >
                  <label className="visually-hidden" htmlFor="home-service-search">
                    Search home services
                  </label>
                  <input
                    id="home-service-search"
                    type="search"
                    name="search"
                    placeholder="Try cleaning, AC repair, plumbing..."
                  />
                  <button type="submit">Search</button>
                </form>
                <div className="hero-actions">
                  <Link to="/services" className="home-primary-button">
                    Explore Services
                  </Link>
                  <Link to="/#services" className="hero-secondary-link">
                    Book a Service
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <div className="hero-service-note">
                  Transparent INR (₹) <span>·</span> {IST_SERVICE_HOURS} <span>·</span> Verified Pros
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero-visual">
                <img
                  src="/images/hero-homeease.jpg"
                  alt="HomeEase verified specialist ready to care for your home"
                  className="hero-photo"
                />
                <div className="hero-photo-caption">
                  <span className="hero-caption-mark" aria-hidden="true">✦</span>
                  <span>
                    <strong>Starting from ₹299 INR</strong>
                    <small>Daily slots · {IST_SERVICE_HOURS}</small>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICE CATEGORIES */}
      <section id="services" className="services-section home-categories-section">
        <div className="container">
          <div className="home-section-heading">
            <div>
              <span className="home-section-kicker">WHAT CAN WE HELP WITH?</span>
              <h2>Services for every corner</h2>
              <p>Find the right care for your home.</p>
            </div>
            <Link to="/services" className="home-section-link">
              View all services <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="row g-3 g-lg-4">
            {serviceCategories.map((category) => (
              <ServiceCard key={category.id} category={category} />
            ))}
          </div>
        </div>
      </section>

      {/* BROWSE BY CATEGORY & SUBCATEGORY */}
      <section id="categories" className="home-all-categories-section">
        <Categories />
      </section>

      <section className="home-popular-section">
        <div className="container">
          <div className="home-section-heading">
            <div>
              <span className="home-section-kicker">A GOOD PLACE TO START</span>
              <h2>Popular home services</h2>
              <p>Explore top-booked services in INR with guaranteed IST time slots.</p>
            </div>
            <Link to="/services" className="home-section-link">
              Explore catalogue <span aria-hidden="true">→</span>
            </Link>
          </div>

          <p className="home-catalogue-disclaimer">
            All listed prices are in Indian Rupees (INR) and all booking slots operate in Indian Standard Time (IST).
          </p>
          {selectedLocation && (
            <p className="home-location-note" role="status">
              Selected service area: <strong>{selectedLocation}</strong> · Service hours: <strong>{IST_SERVICE_HOURS}</strong>
            </p>
          )}

          <div className="row g-4">
            {featuredServices.map((service) => (
              <HomeServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section id="about" className="about-section">
        <div className="container text-center">
          <span className="home-section-kicker">WHY CHOOSE US</span>
          <h2>Why Choose HomeEase?</h2>
          <p>
            We connect you with trusted home service professionals across India
            with upfront INR pricing and reliable IST scheduling.
          </p>

          <div className="row mt-4 g-4 text-start">
            {whyChooseFeatures.map((feature) => (
              <div className="col-md-4" key={feature.title}>
                <div className="about-feature-card h-100">
                  <div className="about-feature-image-wrap">
                    <img
                      src={feature.image}
                      alt={feature.title}
                      className="about-feature-image"
                      loading="lazy"
                    />
                  </div>
                  <div className="about-feature-body">
                    <h5>{feature.title}</h5>
                    <p>{feature.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Home;
