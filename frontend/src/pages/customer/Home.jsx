
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Footer from "../../components/Footer";
import ServiceCard from "../../components/ServiceCard";
import HomeServiceCard from "../../components/HomeServiceCard";
import { services } from "../../data/services";
import { useServiceArea } from "../../context/ServiceAreaContext";

const serviceCategories = [
  {
    id: "bathroom",
    name: "Bathroom Cleaning",
    description: "A fresh clean for bathroom surfaces and fittings.",
    image: "https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=700&q=85",
    to: "/services/home-cleaning",
  },
  {
    id: "kitchen",
    name: "Kitchen Cleaning",
    description: "Cleaning for counters, cabinets and cooking areas.",
    image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=700&q=85",
    to: "/services/home-cleaning",
  },
  {
    id: "sofa",
    name: "Sofa Cleaning",
    description: "Care for sofas, carpets and household upholstery.",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=85",
    to: "/services/home-cleaning",
  },
  {
    id: "full-home",
    name: "Full Home Cleaning",
    description: "A clean sweep for your everyday living spaces.",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=85",
    to: "/services/home-cleaning",
  },
  {
    id: "ac",
    name: "AC Service",
    description: "Inspection and repair for home air conditioners.",
    image: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=700&q=85",
    to: "/services/appliance-repair",
  },
  {
    id: "plumbing",
    name: "Plumbing",
    description: "Help with taps, fittings and household leaks.",
    image: "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=700&q=85",
    to: "/services/plumbing",
  },
];

const serviceHighlights = {
  "full-home-cleaning": {
    image: serviceCategories[3].image,
    rating: "4.8",
    price: "₹1,499",
    duration: "3–5 hrs",
  },
  "kitchen-cleaning": {
    image: serviceCategories[1].image,
    rating: "4.7",
    price: "₹799",
    duration: "2–3 hrs",
  },
  "bathroom-cleaning": {
    image: serviceCategories[0].image,
    rating: "4.8",
    price: "₹599",
    duration: "1–2 hrs",
  },
  "sofa-carpet-cleaning": {
    image: serviceCategories[2].image,
    rating: "4.7",
    price: "₹899",
    duration: "1–2 hrs",
  },
  "ac-repair": {
    image: serviceCategories[4].image,
    rating: "4.6",
    price: "₹499",
    duration: "1–2 hrs",
  },
  "tap-repair": {
    image: serviceCategories[5].image,
    rating: "4.6",
    price: "₹399",
    duration: "1–2 hrs",
  },
};

const featuredServices = services
  .filter((service) => service.active && serviceHighlights[service.slug])
  .map((service) => ({
    ...service,
    ...serviceHighlights[service.slug],
  }));

function Home() {
  const { selectedLocation } = useServiceArea();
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
                  Find cleaning, repairs and everyday home services in one
                  place. Search the catalogue to get started.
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
                  Cleaning <span>·</span> Repairs <span>·</span> Everyday care
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero-visual">
                <img
                  src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1400&q=90"
                  alt="Home cleaning professional caring for a bright living space"
                  className="hero-photo"
                />
                <div className="hero-photo-caption">
                  <span className="hero-caption-mark" aria-hidden="true">✦</span>
                  <span>
                    <strong>A little more ease</strong>
                    <small>For the place you call home</small>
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

      <section className="home-popular-section">
        <div className="container">
          <div className="home-section-heading">
            <div>
              <span className="home-section-kicker">A GOOD PLACE TO START</span>
              <h2>Popular home services</h2>
              <p>Explore cleaning and home care services available on HomeEase.</p>
            </div>
            <Link to="/services" className="home-section-link">
              Explore catalogue <span aria-hidden="true">→</span>
            </Link>
          </div>

          <p className="home-catalogue-disclaimer">
            Sample ratings, prices and durations are shown for preview; actual listing details may vary.
          </p>
          {selectedLocation && (
            <p className="home-location-note" role="status">
              Selected service area: <strong>{selectedLocation}</strong>.
              The demo catalogue is not filtered by city availability.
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

          <h2>Why Choose HomeEase?</h2>

          <p>
            We connect you with trusted home service
            professionals to make your everyday life easier.
          </p>

          <div className="row mt-4 g-4">

            <div className="col-md-4">

              <h5>✓ Trusted Professionals</h5>

              <p>
                Find reliable service providers.
              </p>

            </div>

            <div className="col-md-4">

              <h5>✓ Easy Booking</h5>

              <p>
                Book services at your convenience.
              </p>

            </div>

            <div className="col-md-4">

              <h5>✓ Quality Service</h5>

              <p>
                Enjoy transparent service information.
              </p>

            </div>

          </div>

        </div>

      </section>

     <Footer />
    </>

  );

}

export default Home;
