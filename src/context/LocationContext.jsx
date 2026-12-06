import { createContext, useContext, useMemo } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

export const LOCATIONS = ['Chitkara University, Patiala', 'Banur', 'Rajpura', 'Jhansla'];

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const [stored, setLocation] = useLocalStorage('chatora_location', LOCATIONS[0]);
  const location = LOCATIONS.includes(stored) ? stored : LOCATIONS[0];
  const value = useMemo(() => ({ location, setLocation, locations: LOCATIONS }), [location, setLocation]);
  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useDeliveryLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useDeliveryLocation must be used inside <LocationProvider>');
  return ctx;
}
