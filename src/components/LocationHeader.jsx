import { useDeliveryLocation } from '../context/LocationContext';

// The orange "Chatora AF" banner shown at the top of most pages.
export default function LocationHeader({ title = '🍽️ Chatora AF', subtitle }) {
  const { location } = useDeliveryLocation();
  return (
    <header>
      <h1>{title}</h1>
      <p>{subtitle ?? `${location} 📍`}</p>
    </header>
  );
}
