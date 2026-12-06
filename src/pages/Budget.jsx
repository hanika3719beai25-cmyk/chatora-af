import { useMemo, useState } from 'react';
import { foodDatabase } from '../data/foodDatabase';
import { useBudget } from '../context/BudgetContext';
import MenuCard from '../components/MenuCard';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useInfiniteList from '../hooks/useInfiniteList';
import { DISH_SORTS, sortDishes } from '../utils/listTools';

export function filterByBudget(items, budget) {
  return items.filter((i) => i.price <= budget).sort((a, b) => b.price - a.price);
}

export default function Budget() {
  useDocumentTitle('Budget Finder');
  const { budgetLimit, setBudgetLimit } = useBudget();
  const [input, setInput] = useState(budgetLimit > 0 ? String(budgetLimit) : '');
  const [invalid, setInvalid] = useState(false);
  const [sort, setSort] = useState('price-desc');

  // Cheapest-first would hide the best deals; show the items closest to the budget first.
  const results = useMemo(
    () => (budgetLimit > 0 ? sortDishes(filterByBudget(foodDatabase, budgetLimit), sort) : []),
    [budgetLimit, sort]
  );
  // Long result lists are revealed 12 at a time (infinite scroll + "Load more" button).
  const { visible, hasMore, loadMore, sentinelRef } = useInfiniteList(results, 12);

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = parseInt(input, 10);
    if (!value || value <= 0) {
      setInvalid(true);
      setBudgetLimit(0);
      return;
    }
    setInvalid(false);
    setBudgetLimit(value);
  };

  return (
    <div className="themed budget-page">
      <header>
        <h1><span className="emoji-fill">💸</span> Chatora AF</h1>
        <p>Find Food Within Your Budget</p>
      </header>

      <form className="container" onSubmit={handleSubmit}>
        <div className="budget-input-wrapper">
          <i className="fas fa-wallet" aria-hidden="true"></i>
          <input
            type="number"
            min="1"
            placeholder="Enter Maximum Budget (₹)"
            aria-label="Maximum budget in rupees"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
        <button type="submit" className="search-btn">Find Food</button>
      </form>

      <section className="restaurant-container" aria-live="polite">
        {invalid && (
          <div className="no-results">
            <i className="fas fa-exclamation-circle"></i>
            <p>Please enter a valid budget amount.</p>
          </div>
        )}
        {!invalid && budgetLimit > 0 && results.length === 0 && (
          <div className="no-results">
            <i className="fas fa-search-minus"></i>
            <p>No food items found under ₹{budgetLimit}. Try increasing your budget!</p>
          </div>
        )}
        {!invalid && results.length > 0 && (
          <>
            <p className="results-count">{results.length} dishes found under ₹{budgetLimit}</p>
            <div className="list-toolbar" style={{ width: '100%' }}>
              <select className="toolbar-select" aria-label="Sort dishes" value={sort} onChange={(e) => setSort(e.target.value)}>
                {DISH_SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
            {visible.map((item) => (
              <MenuCard key={item.id} item={item} showRestaurant />
            ))}
            {hasMore && (
              <div ref={sentinelRef} className="load-more-row">
                <button type="button" onClick={loadMore}>Load more dishes</button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
