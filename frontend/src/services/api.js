// One place for every call to the HomeEase backend.
//
// Usage:
//   const data = await api.get("/api/services");
//   const data = await api.post("/api/bookings", { ...body });
//
// - Adds the login token (JWT) to every request automatically.
// - Turns backend errors into a normal JavaScript Error with a readable message,
//   so pages can simply do: try { ... } catch (error) { setError(error.message) }

import { API_BASE_URL } from "./apiConfig";

const TOKEN_KEY = "homeease_token";

// Pages listen for this event to log the user out when the token stops working
export const LOGOUT_EVENT = "homeease:logout";

const SERVER_DOWN_MESSAGE =
  "Cannot reach the HomeEase server. Make sure the backend is running (npm run dev in the backend folder).";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage issues (private mode etc.)
  }
}

export class ApiError extends Error {
  constructor(message, status, fieldErrors = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors; // [{ field, message }] from the backend's validator
  }
}

async function request(path, { method = "GET", body } = {}) {
  const token = getToken();
  const headers = { Accept: "application/json" };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(SERVER_DOWN_MESSAGE, 0);
  }

  const data = await response.json().catch(() => ({}));

  // Through the Vite proxy a stopped backend shows up as 502/503/504 with no JSON body
  if ([502, 503, 504].includes(response.status) && !data.message) {
    throw new ApiError(SERVER_DOWN_MESSAGE, response.status);
  }

  if (!response.ok) {
    // The token expired or the account was deactivated: log out everywhere
    if (response.status === 401 && token) {
      setToken(null);
      window.dispatchEvent(new Event(LOGOUT_EVENT));
    }

    const fieldErrors = Array.isArray(data.errors) ? data.errors : [];
    // "Validation failed" alone is not helpful, so show the first real reason
    const message =
      fieldErrors[0]?.message ||
      data.message ||
      `Request failed (${response.status})`;

    throw new ApiError(message, response.status, fieldErrors);
  }

  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body = {}) => request(path, { method: "POST", body }),
  patch: (path, body = {}) => request(path, { method: "PATCH", body }),
  put: (path, body = {}) => request(path, { method: "PUT", body }),
  delete: (path) => request(path, { method: "DELETE" }),
};
