import { createContext, useContext, useState, type ReactNode } from "react";
import type { Activity, Sensitivity } from "@/lib/air-quality";
import type { Coordinates } from "@/lib/geo";

type AirContextValue = {
  city: string;
  coordinates: Coordinates | null;
  setCity: (city: string) => void;
  setGpsLocation: (coordinates: Coordinates) => void;
  activity: Activity;
  setActivity: (activity: Activity) => void;
  sensitivity: Sensitivity;
  setSensitivity: (sensitivity: Sensitivity) => void;
};

const AirContext = createContext<AirContextValue | null>(null);

export function AirContextProvider({ children }: { children: ReactNode }) {
  const [city, setCityState] = useState("Bengaluru");
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [activity, setActivity] = useState<Activity>("Outdoor exercise");
  const [sensitivity, setSensitivity] = useState<Sensitivity>("No particular concerns");

  function setCity(value: string) {
    setCityState(value);
    setCoordinates(null);
  }

  function setGpsLocation(value: Coordinates) {
    setCoordinates(value);
    setCityState("Current location");
  }

  return (
    <AirContext.Provider
      value={{
        city,
        coordinates,
        setCity,
        setGpsLocation,
        activity,
        setActivity,
        sensitivity,
        setSensitivity,
      }}
    >
      {children}
    </AirContext.Provider>
  );
}

export function useAirContext() {
  const context = useContext(AirContext);
  if (!context) throw new Error("Air context is missing");
  return context;
}
