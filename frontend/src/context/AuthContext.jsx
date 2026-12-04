import { createContext, useContext, useState } from "react";

const STORAGE_KEY = "homeease_current_user";

const INITIAL_DEMO_USERS = [
  {
    id: "demo-customer",
    fullName: "Rahul Sharma",
    email: "customer@homeease.demo",
    phone: "9876501234",
    role: "Customer",
    city: "Hyderabad",
    avatar: "/images/avatars/customer.jpg",
    demoPassword: "Customer@123",
  },
  {
    id: "demo-provider",
    fullName: "Arjun Kumar",
    email: "provider@homeease.demo",
    phone: "9876543210",
    role: "Provider",
    city: "Hyderabad",
    specialty: "Home Cleaning & Appliance Care",
    avatar: "/images/avatars/provider.jpg",
    demoPassword: "Provider@123",
  },
  {
    id: "demo-admin",
    fullName: "HomeEase Admin",
    email: "admin@homeease.demo",
    phone: "9999999999",
    role: "Admin",
    city: "Hyderabad",
    avatar: "/images/avatars/admin.svg",
    demoPassword: "Admin@123",
  },
];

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

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => loadStoredUser());
  const [demoUsers, setDemoUsers] = useState(INITIAL_DEMO_USERS);

  function setAuthenticatedUser(user) {
    const safeUser = { ...user };
    delete safeUser.demoPassword;
    setCurrentUser(safeUser);
    saveStoredUser(safeUser);
    return safeUser;
  }

  function registerUser(userData) {
    const normalizedEmail = userData.email.trim().toLowerCase();

    const existingUser = demoUsers.find(
      (user) => user.email === normalizedEmail
    );

    if (existingUser) {
      return {
        success: false,
        message: "An account with this email already exists.",
      };
    }

    const assignedRole =
      userData.role === "Provider" ? "Provider" : "Customer";

    const newUser = {
      id: `user-${Date.now()}`,
      fullName: userData.fullName.trim(),
      email: normalizedEmail,
      phone: userData.phone,
      role: assignedRole,
      city: userData.city || "Hyderabad",
      avatar: ROLE_AVATARS[assignedRole],
    };

    setDemoUsers((previousUsers) => [
      ...previousUsers,
      {
        ...newUser,
        demoPassword: userData.password,
      },
    ]);

    const safeUser = setAuthenticatedUser(newUser);

    return {
      success: true,
      user: safeUser,
      message: "Registration successful.",
    };
  }

  function loginUser(email, password, expectedRole = null) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = demoUsers.find(
      (item) =>
        item.email === normalizedEmail &&
        item.demoPassword === password
    );

    if (!user) {
      return {
        success: false,
        message: "Invalid email or password.",
      };
    }

    if (expectedRole && user.role !== expectedRole) {
      return {
        success: false,
        message: `This account belongs to ${user.role}. Please select the ${user.role} login tab.`,
      };
    }

    const safeUser = setAuthenticatedUser(user);

    return {
      success: true,
      user: safeUser,
      message: "Login successful.",
    };
  }

  function loginAsDemoRole(role) {
    const preset = DEMO_LOGIN_PRESETS[role];
    if (!preset) {
      return { success: false, message: "Unknown role." };
    }
    return loginUser(preset.email, preset.password, preset.role);
  }

  function logoutUser() {
    setCurrentUser(null);
    saveStoredUser(null);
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
