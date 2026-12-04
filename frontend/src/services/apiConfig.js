// HomeEase API configuration
// Backend developer will provide the actual API base URL later.

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "";

// Endpoint names are planning references only.
// Do not call these until the backend APIs are available.

export const API_ENDPOINTS = {
  auth: {
    register: "/api/auth/register",
    login: "/api/auth/login",
    profile: "/api/auth/profile",
  },

  services: {
    list: "/api/services",
    details: "/api/services/:id",
  },

  bookings: {
    create: "/api/bookings",
    list: "/api/bookings",
    details: "/api/bookings/:id",
  },

  provider: {
    profile: "/api/provider/profile",
    availability: "/api/provider/availability",
    bookings: "/api/provider/bookings",
  },

  admin: {
    dashboard: "/api/admin/dashboard",
    customers: "/api/admin/customers",
    providers: "/api/admin/providers",
    services: "/api/admin/services",
    bookings: "/api/admin/bookings",
  },
};