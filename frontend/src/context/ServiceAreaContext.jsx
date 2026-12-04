import { createContext, useContext, useState } from "react";

const ServiceAreaContext = createContext(undefined);

export function ServiceAreaProvider({ children }) {
  const [selectedLocation, setSelectedLocation] = useState("");

  return (
    <ServiceAreaContext.Provider
      value={{ selectedLocation, setSelectedLocation }}
    >
      {children}
    </ServiceAreaContext.Provider>
  );
}

export function useServiceArea() {
  const context = useContext(ServiceAreaContext);

  if (!context) {
    throw new Error("useServiceArea must be used within a ServiceAreaProvider");
  }

  return context;
}
