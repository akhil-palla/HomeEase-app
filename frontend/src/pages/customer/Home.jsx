
import Footer from "../../components/Footer";
import { categories } from "../../data/categories";

import ServiceCard from "../../components/ServiceCard";

function Home() {

  return (

    <>

      {/* HERO SECTION */}

      <section className="hero-section">

        <div className="container text-center">

          <span className="hero-label">
            YOUR HOME, OUR CARE
          </span>

          <h1>
            Professional Home Services
            <br />
            At Your <span>Doorstep</span>
          </h1>

          <p>
            Book trusted professionals for cleaning,
            repairs and everyday home services.
          </p>

          {/* Search Box */}

          <div className="search-box mx-auto">

            <input
              type="text"
              className="form-control"
              placeholder="What service do you need?"
              aria-label="Search home services"
            />

            <button className="btn btn-primary">
              Search
            </button>

          </div>

        </div>

      </section>


      {/* SERVICE CATEGORIES */}

      <section id="services" className="services-section">

        <div className="container">

          <div className="text-center mb-5">

            <h2>Explore Our Services</h2>

            <p>
              Everything your home needs,
              all in one place.
            </p>

          </div>


          <div className="row g-4">

            {categories.map((category) => (

              <ServiceCard
                key={category.id}
                category={category}
              />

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
