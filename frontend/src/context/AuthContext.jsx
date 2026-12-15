import { createContext, useContext, useEffect, useState } from "react";
import { api, getToken, LOGOUT_EVENT, setToken } from "../services/api";

const STORAGE_KEY = "homeease_current_user";

export const ROLE_AVATARS = {
  Customer: "/images/avatars/customer.jpg",
  Provider: "/images/avatars/provider.jpg",
  Admin: "/images/avatars/admin.svg",
};

export const DEMO_LOGIN_PRESETS = {
  Customer: {
    role: "Customer",
    label: "Customer",
    email: "customer@homeease.demo",
    password: "Customer@123",
    name: "Rahul Sharma",
    avatar: "/images/avatars/customer.jpg",
    dashboardPath: "/customer/dashboard",
  },
  Provider: {
    role: "Provider",
    label: "Provider",
    email: "provider@homeease.demo",
    password: "Provider@123",
    name: "Arjun Kumar",
    avatar: "/images/avatars/provider.jpg",
    dashboardPath: "/provider/dashboard",
  },
  Admin: {
    role: "Admin",
    label: "Admin",
    email: "admin@homeease.demo",
    password: "Admin@123",
    name: "HomeEase Admin",
    avatar: "/images/avatars/admin.svg",
    dashboardPath: "/admin/dashboard",
  },
};

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveStoredUser(user) {
  try {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private mode issues
  }
}

// The backend uses snake_case and lowercase roles ("customer");
// the pages use camelCase and capitalised roles ("Customer").
function capitalise(word = "") {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function toFrontendUser(apiUser) {
  const role = capitalise(apiUser.role);
  return {
    id: apiUser.user_id,
    fullName: apiUser.full_name,
    email: apiUser.email,
    phone: apiUser.phone,
    role,
    city: apiUser.city || "Hyderabad",
    avatar: apiUser.avatar_url || ROLE_AVATARS[role],
  };
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Show the saved user straight away (no flicker), then confirm the token below
  const [currentUser, setCurrentUser] = useState(() =>
    getToken() ? loadStoredUser() : null
  );

  function setAuthenticatedUser(apiUser, token) {
    const user = toFrontendUser(apiUser);
    if (token) setToken(token);
    setCurrentUser(user);
    saveStoredUser(user);
    return user;
  }

  function logoutUser() {
    setToken(null);
    setCurrentUser(null);
    saveStoredUser(null);
  }

  // On page load: ask the backend who the token belongs to (GET /api/auth/me).
  // If the token expired or the account was deactivated, this logs the user out.
  useEffect(() => {
    if (!getToken()) return;
    api
      .get("/api/auth/me")
      .then((data) => setAuthenticatedUser(data.user))
      .catch(() => {
        // a 401 already fired LOGOUT_EVENT; other errors (server down) keep the saved user
      });
  }, []);

  // api.js fires this event whenever the backend answers 401
  useEffect(() => {
    window.addEventListener(LOGOUT_EVENT, logoutUser);
    return () => window.removeEventListener(LOGOUT_EVENT, logoutUser);
  }, []);

  // POST /api/auth/register
  async function registerUser(userData) {
    try {
      const data = await api.post("/api/auth/register", {
        full_name: userData.fullName.trim(),
        email: userData.email.trim().toLowerCase(),
        phone: userData.phone,
        password: userData.password,
        role: userData.role === "Provider" ? "provider" : "customer",
      });
      const user = setAuthenticatedUser(data.user, data.token);
      return { success: true, user, message: data.message };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  // POST /api/auth/login
  async function loginUser(email, password, expectedRole = null) {
    try {
      const data = await api.post("/api/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const role = capitalise(data.user.role);
      if (expectedRole && role !== expectedRole) {
        return {
          success: false,
          message: `This account belongs to ${role}. Please select the ${role} login tab.`,
        };
      }

      const user = setAuthenticatedUser(data.user, data.token);
      return { success: true, user, message: data.message };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  function loginAsDemoRole(role) {
    const preset = DEMO_LOGIN_PRESETS[role];
    if (!preset) {
      return Promise.resolve({ success: false, message: "Unknown role." });
    }
    return loginUser(preset.email, preset.password, preset.role);
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        registerUser,
        loginUser,
        loginAsDemoRole,
        logoutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
