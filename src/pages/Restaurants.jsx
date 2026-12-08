import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { restaurants } from '../data/restaurants';
import LocationHeader from '../components/LocationHeader';
import WeatherStrip from '../components/WeatherStrip';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useDebounce from '../hooks/useDebounce';
import { useDeliveryLocation } from '../context/LocationContext';
import { img } from '../utils/assets';
import { RESTAURANT_SORTS, sortRestaurants, uniqueCuisines } from '../utils/listTools';

// A restaurant matches if the query is in its name, cuisine or any dish name.
export function matchesQuery(restaurant, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (`${restaurant.name} ${restaurant.fullName} ${restaurant.cuisine}`.toLowerCase().includes(q)) return true;
  return restaurant.sections.some((s) => s.items.some((i) => i.name.toLowerCase().includes(q)));
}

const CUISINES = uniqueCuisines(restaurants);

export default function Restaurants() {
  useDocumentTitle('Restaurants');
  const navigate = useNavigate();
  const { location } = useDeliveryLocation();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const [text, setText] = useState(query);
  const [cuisine, setCuisine] = useState('all');
  const [sort, setSort] = useState('recommended');

  // The search box is debounced: the URL (and the list) update 300 ms after typing stops.
  const debouncedText = useDebounce(text, 300);
  useEffect(() => {
    if (debouncedText.trim() !== query.trim()) {
      setParams(debouncedText.trim() ? { q: debouncedText.trim() } : {}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedText]);
  // ...and a search made from the navbar updates the box.
  useEffect(() => setText(query), [query]);
/**
 * Filters restaurants using the search query and selected cuisine.
 * Sorts the filtered restaurant list according to the selected option.
 */
  const list = useMemo(() => {
    const filtered = restaurants.filter((r) => matchesQuery(r, query) && (cuisine === 'all' || r.cuisine === cuisine));
    return sortRestaurants(filtered, sort);
  }, [query, cuisine, sort]);

  const filtersActive = Boolean(query) || cuisine !== 'all';
  const clearAll = () => {
    setCuisine('all');
    setSort('recommended');
    setText('');
    setParams({}, { replace: true });
  };

  return (
    <div className="themed restaurants-page">
      <LocationHeader subtitle={`Nearby Restaurants - ${location} 📍`} />
      <WeatherStrip />

      <form className="list-toolbar" role="search" aria-label="Filter restaurants" onSubmit={(e) => e.preventDefault()}>
        <input
          type="search"
          className="toolbar-input"
          placeholder="Filter by name, cuisine or dish"
          aria-label="Filter restaurants"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <select className="toolbar-select" aria-label="Cuisine" value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
          <option value="all">All cuisines</option>
          {CUISINES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="toolbar-select" aria-label="Sort restaurants" value={sort} onChange={(e) => setSort(e.target.value)}>
          {RESTAURANT_SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </form>

      {filtersActive && (
        <p className="search-note" aria-live="polite">
          {list.length} result{list.length !== 1 ? 's' : ''}
          {query && <> for “{query}”</>} · <button type="button" className="link-btn" onClick={clearAll}>Clear filters</button>
        </p>
      )}

      <section className="restaurant-container">
        {list.length === 0 && <p className="no-results">😕 No restaurants or dishes match your filters.</p>}
        {list.map((r) => (
          <div className="card" key={r.id}>
            <img src={img(r.image)} alt={`${r.name} logo`} loading="lazy" />
            <h2>{r.name}</h2>
            <p>{r.cuisine}</p>
            <p>⭐ {r.rating} · ⏱ {r.time}</p>
            <button type="button" onClick={() => navigate(`/restaurants/${r.id}`)}>Order Now</button>
          </div>
        ))}
      </section>
      {!filtersActive && <p className="search-note"><Link to="/budget">On a budget? Try the Budget Finder</Link></p>}
    </div>
  );
}
