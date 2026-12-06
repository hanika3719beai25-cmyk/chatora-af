import { Link } from 'react-router-dom';
import useAsync from '../hooks/useAsync';
import { useDeliveryLocation } from '../context/LocationContext';
import { describeWeather, fetchWeather, foodSuggestion } from '../utils/weather';

// Live weather (third-party REST API) with loading, error + retry states and a food idea.
export default function WeatherStrip() {
  const { location } = useDeliveryLocation();
  const { data, loading, error, reload } = useAsync((signal) => fetchWeather(location, signal), [location]);

  if (loading) return <div className="weather-strip" role="status">Checking the weather…</div>;
  if (error) {
    return (
      <div className="weather-strip" role="status">
        Weather is unavailable right now.{' '}
        <button type="button" className="link-btn" onClick={reload}>Retry</button>
      </div>
    );
  }
  const { label, emoji } = describeWeather(data.code);
  const idea = foodSuggestion(data.temp, data.code);
  return (
    <div className="weather-strip" role="status">
      <span>{emoji} {data.temp}°C, {label}</span>
      <span className="weather-idea">{idea.text} · <Link to={`/restaurants?q=${idea.query}`}>See options</Link></span>
    </div>
  );
}
