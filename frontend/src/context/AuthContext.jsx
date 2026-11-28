
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [demoUsers, setDemoUsers] = useState([
  {
    id: "demo-provider",
    fullName: "Arjun Kumar",
    email: "provider@homeease.demo",
    phone: "9876543210",
    role: "Provider",
    demoPassword: "Provider@123",
  },
  {
    id: "demo-admin",
    fullName: "HomeEase Admin",
    email: "admin@homeease.demo",
    phone: "9999999999",
    role: "Admin",
    demoPassword: "Admin@123",
  },
]);

  function registerUser(userData) {
    // Normalize email before checking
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

    // Create new user
    const newUser = {
      id: Date.now(),
      fullName: userData.fullName,
      email: userData.email.trim().toLowerCase(),
      phone: userData.phone,
      role: "Customer",
    };

    setDemoUsers((previousUsers) => [
      ...previousUsers,
      {
        ...newUser,
        demoPassword: userData.password,
      },
    ]);

    setCurrentUser(newUser);

    return {
      success: true,
      message: "Registration successful.",
    };
  }

  function loginUser(email, password) {
    // Normalize email during login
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

    const { demoPassword, ...safeUser } = user;

    setCurrentUser(safeUser);

    return {
      success: true,
      message: "Login successful.",
    };
  }

  function logoutUser() {
    setCurrentUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        registerUser,
        loginUser,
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
