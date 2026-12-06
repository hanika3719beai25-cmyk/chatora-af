import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import AppProviders from '../context/AppProviders';
import FormField from '../components/FormField';
import { createAppStore, loadPersistedState } from '../store';
import { fetchReviews, createReview, saveReview, deleteReview } from '../store/reviewsSlice';
import { fetchJSON, HttpError } from '../utils/httpClient';
import { parseDeliveryMinutes, sortRestaurants, sortDishes, uniqueCuisines } from '../utils/listTools';
import { describeWeather, foodSuggestion } from '../utils/weather';
import { restaurants } from '../data/restaurants';
import { foodDatabase } from '../data/foodDatabase';
import { matchesQuery } from '../pages/Restaurants';
import { validateReview } from '../pages/Reviews';
import useDebounce from '../hooks/useDebounce';
import useInfiniteList from '../hooks/useInfiniteList';
import * as reviewsApi from '../utils/reviewsApi';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });

async function renderApp(route, { login = true } = {}) {
  if (login) localStorage.setItem('chatora_session', JSON.stringify('yashika@example.com'));
  const store = createAppStore(loadPersistedState());
  render(
    <AppProviders store={store}>
      <MemoryRouter initialEntries={[route]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App />
      </MemoryRouter>
    </AppProviders>
  );
  await waitFor(() => expect(document.querySelector('[data-route-loading]')).toBeNull());
  return { store };
}

afterEach(() => vi.useRealTimers());

describe('fetchJSON', () => {
  it('retries server errors and then succeeds', async () => {
    fetch.mockResolvedValueOnce(json({}, 500)).mockResolvedValueOnce(json({ ok: true }));
    await expect(fetchJSON('/x', { retryDelay: 1 })).resolves.toEqual({ ok: true });
    expect(fetch).toHaveBeenCalledTimes(2);
  });
  it('does not retry a 404', async () => {
    fetch.mockClear();
    fetch.mockResolvedValueOnce(json({}, 404));
    await expect(fetchJSON('/x', { retryDelay: 1 })).rejects.toMatchObject({ status: 404 });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it('gives up after the retry limit with a friendly message', async () => {
    fetch.mockClear();
    fetch.mockRejectedValue(new TypeError('offline'));
    const error = await fetchJSON('/x', { retries: 1, retryDelay: 1 }).catch((e) => e);
    expect(error).toBeInstanceOf(HttpError);
    expect(error.message).toMatch(/Network error/);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
  it('stops immediately when the caller aborts', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(fetchJSON('/x', { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' });
  });
});

describe('list helpers', () => {
  it('parses delivery minutes and sorts restaurants', () => {
    expect(parseDeliveryMinutes('25–35 min')).toBe(25);
    expect(parseDeliveryMinutes('')).toBe(Infinity);
    const fastest = sortRestaurants(restaurants, 'fastest');
    expect(parseDeliveryMinutes(fastest[0].time)).toBeLessThanOrEqual(parseDeliveryMinutes(fastest.at(-1).time));
    const top = sortRestaurants(restaurants, 'rating');
    expect(top[0].rating).toBeGreaterThanOrEqual(top.at(-1).rating);
    expect(sortRestaurants(restaurants, 'recommended')[0].id).toBe(restaurants[0].id);
    expect(restaurants).toHaveLength(18); // the input is never mutated
  });
  it('lists unique cuisines and sorts dishes', () => {
    const cuisines = uniqueCuisines(restaurants);
    expect(new Set(cuisines).size).toBe(cuisines.length);
    const asc = sortDishes(foodDatabase, 'price-asc');
    expect(asc[0].price).toBeLessThanOrEqual(asc.at(-1).price);
  });
});

describe('weather helpers', () => {
  it('describes codes and suggests food', () => {
    expect(describeWeather(0).label).toBe('Clear sky');
    expect(describeWeather(63).wet).toBe(true);
    expect(foodSuggestion(20, 61).query).toBe('chai');
    expect(foodSuggestion(38, 0).query).toBe('coffee');
    expect(foodSuggestion(8, 3).query).toBe('parantha');
  });
  it('every food suggestion leads to at least one restaurant', () => {
    ['chai', 'coffee', 'parantha', 'pizza'].forEach((q) => {
      expect(restaurants.some((r) => matchesQuery(r, q))).toBe(true);
    });
  });
});

describe('hooks', () => {
  it('useDebounce waits for the value to settle', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), { initialProps: { v: 'a' } });
    rerender({ v: 'ab' });
    expect(result.current).toBe('a');
    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe('ab');
  });
  it('useInfiniteList reveals one page at a time and resets with a new list', () => {
    const items = Array.from({ length: 30 }, (_, i) => i);
    const { result, rerender } = renderHook(({ list }) => useInfiniteList(list, 12), { initialProps: { list: items } });
    expect(result.current.visible).toHaveLength(12);
    act(() => result.current.loadMore());
    expect(result.current.visible).toHaveLength(24);
    act(() => result.current.loadMore());
    expect(result.current.visible).toHaveLength(30);
    expect(result.current.hasMore).toBe(false);
    rerender({ list: items.slice(0, 20) });
    expect(result.current.visible).toHaveLength(12);
  });
});

describe('reviews API + slice', () => {
  it('validates the form', () => {
    expect(Object.keys(validateReview({ restaurantId: '', rating: 0, comment: 'x' }))).toEqual(['restaurantId', 'rating', 'comment']);
    expect(validateReview({ restaurantId: 'a', rating: 4, comment: 'Really tasty food' })).toEqual({});
  });
  it('create / update / delete through thunks, owner-only', async () => {
    const store = createAppStore();
    await store.dispatch(fetchReviews());
    expect(store.getState().reviews.status).toBe('succeeded');
    const seeded = store.getState().reviews.items.length;

    const created = await store.dispatch(createReview({ restaurantId: 'chai-nagri', rating: 5, comment: '  Great chai!  ', author: 'Asha', userEmail: 'asha@x.com' }));
    const id = created.payload.id;
    expect(created.payload.comment).toBe('Great chai!');
    expect(store.getState().reviews.items).toHaveLength(seeded + 1);

    const edited = await store.dispatch(saveReview({ id, patch: { rating: 3, comment: 'Okay chai today' }, userEmail: 'asha@x.com' }));
    expect(edited.payload.rating).toBe(3);

    const forbidden = await store.dispatch(deleteReview({ id, userEmail: 'someone@else.com' }));
    expect(forbidden.payload).toMatch(/only delete your own/);
    expect(store.getState().reviews.items).toHaveLength(seeded + 1);

    await store.dispatch(deleteReview({ id, userEmail: 'asha@x.com' }));
    expect(store.getState().reviews.items).toHaveLength(seeded);
    expect(store.getState().reviews.saving).toBe(false);
  });
  it('reports a failed load', async () => {
    const spy = vi.spyOn(reviewsApi, 'listReviews').mockRejectedValueOnce(new Error('Server down'));
    const store = createAppStore();
    await store.dispatch(fetchReviews());
    expect(store.getState().reviews).toMatchObject({ status: 'failed', error: 'Server down' });
    spy.mockRestore();
  });
});

describe('FormField', () => {
  it('links label, control and error message', () => {
    render(<FormField label="Email" type="email" value="" onChange={() => {}} error="Bad email" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Bad email');
    expect(input.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id);
  });
});

describe('new page flows', () => {
  it('restaurants: cuisine filter, sort and clear', async () => {
    await renderApp('/restaurants');
    const cuisine = screen.getByLabelText('Cuisine');
    const target = uniqueCuisines(restaurants)[0];
    fireEvent.change(cuisine, { target: { value: target } });
    const expected = restaurants.filter((r) => r.cuisine === target).length;
    expect(screen.getAllByText('Order Now')).toHaveLength(expected);
    fireEvent.change(screen.getByLabelText('Sort restaurants'), { target: { value: 'rating' } });
    fireEvent.click(screen.getByText('Clear filters'));
    expect(screen.getAllByText('Order Now')).toHaveLength(18);
  });
  it('restaurants: the debounced box filters the list', async () => {
    await renderApp('/restaurants');
    fireEvent.change(screen.getByLabelText('Filter restaurants', { selector: 'input' }), { target: { value: 'dosa' } });
    await waitFor(() => expect(screen.getAllByText('Order Now')).toHaveLength(1));
  });
  it('restaurants: weather failure is handled with a retry button', async () => {
    await renderApp('/restaurants');
    expect(await screen.findByText(/Weather is unavailable/)).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });
  it('restaurants: weather success shows a food suggestion', async () => {
    fetch.mockResolvedValueOnce(json({ current: { temperature_2m: 36.4, weather_code: 0 } }));
    await renderApp('/restaurants');
    expect(await screen.findByText(/36°C, Clear sky/)).toBeInTheDocument();
    expect(screen.getByText(/cold coffee/)).toBeInTheDocument();
  });
  it('budget: sorts and loads more dishes', async () => {
    await renderApp('/budget');
    fireEvent.change(screen.getByLabelText('Maximum budget in rupees'), { target: { value: '500' } });
    fireEvent.click(screen.getByText('Find Food'));
    expect(document.querySelectorAll('.restaurant-container .card')).toHaveLength(12);
    fireEvent.click(screen.getByText('Load more dishes'));
    expect(document.querySelectorAll('.restaurant-container .card')).toHaveLength(24);
    fireEvent.change(screen.getByLabelText('Sort dishes'), { target: { value: 'price-asc' } });
    expect(document.querySelectorAll('.restaurant-container .card')).toHaveLength(12);
  });
  it('reviews: validate, post, edit and delete', async () => {
    await renderApp('/reviews');
    expect(await screen.findByText(/Giant slices/)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Post review'));
    expect(screen.getByText('Please choose a restaurant.')).toBeInTheDocument();
    expect(screen.getByText('Please pick a star rating.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Restaurant'), { target: { value: 'blue-tokai' } });
    fireEvent.click(screen.getByLabelText('5 stars'));
    fireEvent.change(screen.getByLabelText('Your review'), { target: { value: 'Best cappuccino near campus' } });
    fireEvent.click(screen.getByText('Post review'));
    expect(await screen.findByText('Best cappuccino near campus')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Edit review of Blue Tokai'));
    fireEvent.change(screen.getByLabelText('Your review'), { target: { value: 'Best cappuccino, edited' } });
    fireEvent.click(screen.getByText('Save changes'));
    expect(await screen.findByText('Best cappuccino, edited')).toBeInTheDocument();
    expect(screen.getByText(/· edited/)).toBeInTheDocument();

    // other people's reviews cannot be edited
    const seeded = screen.getByText(/Giant slices/).closest('li');
    expect(within(seeded).queryByText('Edit')).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Delete review of Blue Tokai'));
    fireEvent.click(screen.getByText('Yes, delete'));
    await waitFor(() => expect(screen.queryByText('Best cappuccino, edited')).not.toBeInTheDocument());
  });
  it('reviews: search and "my reviews" filters', async () => {
    await renderApp('/reviews');
    await screen.findByText(/Giant slices/);
    fireEvent.change(screen.getByLabelText('Filter by restaurant'), { target: { value: 'chai-nagri' } });
    expect(screen.queryByText(/Giant slices/)).not.toBeInTheDocument();
    expect(screen.getByText(/Kulhad chai/)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('My reviews'));
    expect(screen.getByText('No reviews match your filters.')).toBeInTheDocument();
  });
  it('orders and tiffin plans belong to the account that made them', async () => {
    const { store } = await renderApp('/tiffin');
    fireEvent.click(screen.getAllByText('Subscribe →')[0]);
    fireEvent.click(screen.getByText('1 Week'));
    fireEvent.click(screen.getByText('🌤️ Lunch Only'));
    fireEvent.click(screen.getByText('Confirm Subscription 🚀'));
    expect(store.getState().tiffin.subs[0].userEmail).toBe('yashika@example.com');
  });
});
