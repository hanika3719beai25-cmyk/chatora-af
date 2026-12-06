import { fetchJSON } from './httpClient';

// Approximate coordinates of the delivery areas offered in the navbar.
const COORDS = {
  'Chitkara University, Patiala': { lat: 30.516, lon: 76.659 },
  Banur: { lat: 30.555, lon: 76.718 },
  Rajpura: { lat: 30.484, lon: 76.594 },
  Jhansla: { lat: 30.527, lon: 76.69 },
};

// Open-Meteo is a free third-party REST API that needs no key.
export async function fetchWeather(location, signal) {
  const { lat, lon } = COORDS[location] ?? COORDS['Chitkara University, Patiala'];
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`;
  const data = await fetchJSON(url, { signal, retries: 1, timeout: 6000 });
  const current = data?.current;
  if (typeof current?.temperature_2m !== 'number') throw new Error('Unexpected weather response');
  return { temp: Math.round(current.temperature_2m), code: current.weather_code ?? 0 };
}

// WMO weather codes -> label + emoji.
export function describeWeather(code) {
  if (code === 0) return { label: 'Clear sky', emoji: '☀️', wet: false };
  if (code <= 3) return { label: 'Partly cloudy', emoji: '⛅', wet: false };
  if (code === 45 || code === 48) return { label: 'Foggy', emoji: '🌫️', wet: false };
  if (code >= 51 && code <= 67) return { label: 'Rainy', emoji: '🌧️', wet: true };
  if (code >= 71 && code <= 77) return { label: 'Snowy', emoji: '❄️', wet: false };
  if (code >= 80 && code <= 82) return { label: 'Showers', emoji: '🌦️', wet: true };
  if (code >= 95) return { label: 'Thunderstorm', emoji: '⛈️', wet: true };
  return { label: 'Cloudy', emoji: '☁️', wet: false };
}

// `query` is passed to the restaurant search so the suggestion is one click away.
export function foodSuggestion(temp, code) {
  const { wet } = describeWeather(code);
  if (wet) return { text: 'Rainy day - time for hot chai', query: 'chai' };
  if (temp >= 32) return { text: 'Hot out there - cool down with a cold coffee', query: 'coffee' };
  if (temp <= 15) return { text: 'Chilly - something warm like parantha', query: 'parantha' };
  return { text: 'Lovely weather for a pizza', query: 'pizza' };
}
