// HomeEase API configuration
//
// During development the frontend calls "/api/..." and Vite forwards those
// requests to the backend (see the proxy in vite.config.js), so no base URL
// is needed. To point the app at a backend somewhere else, create
// frontend/.env with:  VITE_API_BASE_URL=https://your-backend.example.com

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
