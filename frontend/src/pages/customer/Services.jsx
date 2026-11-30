
import { useState, useEffect } from "react";

import { useParams, Link, useSearchParams } from "react-router-dom";

import { services } from "../../data/services";
import { categories } from "../../data/categories";

import ServiceListingCard from "../../components/ServiceListingCard";

function Services() {

  // Get category from URL, if available

  const { categorySlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // Search state

  const searchTerm = searchParams.get("search") || "";

  // Category filter state

  const [selectedCategory, setSelectedCategory] = useState(
    categorySlug || "all"                                                                                        
  );
                                                                                                                                                                                                                                     
  useEffect(() => {

  setSelectedCategory(categorySlug || "all");
                                                                                                                                                                          
}, [categorySlug]);

  // Filter services

  const filteredServices = services.filter((service) => {

    const matchesSearch =
      service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" ||
      service.categorySlug === selectedCategory;

    return (
      service.active &&
      matchesSearch &&
      matchesCategory
    );

  });

  // Clear filters

  function clearFilters() {

    setSelectedCategory("all");
    setSearchParams({});

  }

  return (

    <div className="services-page">

      {/* PAGE HEADER */}

      <section className="services-page-header">

        <div className="container">

          <h1>Explore Our Services</h1>

          <p>
            Find trusted professionals for your home needs.
          </p>

          <div className="breadcrumb-area">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Services</span>
          </div>

        </div>

      </section>


      {/* SEARCH AND FILTER */}

      <section className="service-filter-section">

        <div className="container">

          <div className="filter-panel">

            <div className="row g-3 align-items-end">

              {/* SEARCH */}

              <div className="col-12 col-md-6">

                <label className="form-label">
                  Search Services
                </label>

                <input
                  type="text"
                  className="form-control filter-input"
                  placeholder="Search AC repair, cleaning..."
                  value={searchTerm}
                  onChange={(event) => {
                    const query = event.target.value;
                    setSearchParams(
                      query ? { search: query } : {},
                      { replace: true }
                    );
                  }}
                />

              </div>


              {/* CATEGORY FILTER */}

              <div className="col-12 col-md-4">

                <label className="form-label">
                  Select Category
                </label>

                <select
                  className="form-select filter-input"
                  value={selectedCategory}
                  onChange={(event) =>
                    setSelectedCategory(event.target.value)
                  }
                >

                  <option value="all">
                    All Categories
                  </option>

                  {categories.map((category) => (

                    <option
                      key={category.id}
                      value={category.slug}
                    >
                      {category.name}
                    </option>

                  ))}

                </select>

              </div>


              {/* CLEAR FILTER */}

              <div className="col-12 col-md-2">

                <button
                  className="btn btn-outline-secondary w-100"
                  onClick={clearFilters}
                >
                  Clear
                </button>

              </div>

            </div>

          </div>

        </div>

      </section>


      {/* SERVICE RESULTS */}

      <section className="service-results-section">

        <div className="container">

          <div className="results-heading">

            <div>

              <h2>Available Services</h2>

              <p>
                Showing {filteredServices.length} services
              </p>

            </div>

          </div>


          {/* SERVICE CARDS */}

          {filteredServices.length > 0 ? (

            <div className="row g-4">

              {filteredServices.map((service) => (

                <ServiceListingCard
                  key={service.id}
                  service={service}
                />

              ))}

            </div>

          ) : (

            <div className="empty-results">

              <h4>No Services Found</h4>

              <p>
                Try another search term or select a different category.
              </p>

              <button
                className="btn btn-primary"
                onClick={clearFilters}
              >
                Clear Filters
              </button>

            </div>

          )}

        </div>

      </section>

    </div>

  );

}

export default Services;
