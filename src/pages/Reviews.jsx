import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { restaurants } from '../data/restaurants';
import { getRestaurant } from '../data/foodDatabase';
import { createReview, deleteReview, fetchReviews, saveReview } from '../store/reviewsSlice';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import LocationHeader from '../components/LocationHeader';
import FormField from '../components/FormField';
import StarRating from '../components/StarRating';
import useDocumentTitle from '../hooks/useDocumentTitle';
import useDebounce from '../hooks/useDebounce';
import useInfiniteList from '../hooks/useInfiniteList';
import { formatDate } from '../utils/format';

const EMPTY_FORM = { restaurantId: '', rating: 0, comment: '' };
const MAX_COMMENT = 300;

// Returns an object of field -> message (empty object = valid).
export function validateReview({ restaurantId, rating, comment }) {
  const errors = {};
  if (!restaurantId) errors.restaurantId = 'Please choose a restaurant.';
  if (!rating) errors.rating = 'Please pick a star rating.';
  const length = comment.trim().length;
  if (length < 10) errors.comment = 'Write at least 10 characters.';
  else if (length > MAX_COMMENT) errors.comment = `Keep it under ${MAX_COMMENT} characters.`;
  return errors;
}

const SORTS = {
  newest: (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  highest: (a, b) => b.rating - a.rating || Date.parse(b.createdAt) - Date.parse(a.createdAt),
  lowest: (a, b) => a.rating - b.rating || Date.parse(b.createdAt) - Date.parse(a.createdAt),
};

export default function Reviews() {
  useDocumentTitle('Reviews & Ratings');
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { showToast } = useToast();
  const { items, status, error, saving } = useSelector((s) => s.reviews);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const formRef = useRef(null);

  const [search, setSearch] = useState('');
  const [restaurantFilter, setRestaurantFilter] = useState('all');
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState('newest');
  const [mineOnly, setMineOnly] = useState(false);
  const debouncedSearch = useDebounce(search, 250);

  // First visit: load the list from the (mock) REST API.
  useEffect(() => {
    if (status === 'idle') dispatch(fetchReviews());
  }, [status, dispatch]);

  const nameOf = (id) => getRestaurant(id)?.name ?? 'Unknown restaurant';

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return items
      .filter((r) => (restaurantFilter === 'all' || r.restaurantId === restaurantFilter))
      .filter((r) => r.rating >= minRating)
      .filter((r) => !mineOnly || r.userEmail === user?.email)
      .filter((r) => !q || `${r.comment} ${r.author} ${getRestaurant(r.restaurantId)?.name ?? ''}`.toLowerCase().includes(q))
      .sort(SORTS[sort]);
  }, [items, debouncedSearch, restaurantFilter, minRating, mineOnly, sort, user]);

  const { visible, hasMore, loadMore, sentinelRef } = useInfiniteList(filtered, 5);

  const average = useMemo(
    () => (items.length ? (items.reduce((sum, r) => sum + r.rating, 0) / items.length).toFixed(1) : '–'),
    [items]
  );

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setEditingId(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    const problems = validateReview(form);
    setErrors(problems);
    if (Object.keys(problems).length) return;

    const action = editingId
      ? await dispatch(saveReview({ id: editingId, patch: form, userEmail: user.email }))
      : await dispatch(createReview({ ...form, author: user.name, userEmail: user.email }));

    if (action.meta.requestStatus === 'fulfilled') {
      showToast(editingId ? 'Review updated!' : 'Thanks! Your review is live.', 'success');
      resetForm();
    } else {
      showToast(action.payload || 'Could not save your review.', 'error');
    }
  };

  const startEdit = (review) => {
    setEditingId(review.id);
    setForm({ restaurantId: review.restaurantId, rating: review.rating, comment: review.comment });
    setErrors({});
    formRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  };

  const remove = async (id) => {
    setConfirmId(null);
    const action = await dispatch(deleteReview({ id, userEmail: user.email }));
    if (action.meta.requestStatus === 'fulfilled') {
      if (editingId === id) resetForm();
      showToast('Review deleted.', 'success');
    } else {
      showToast(action.payload || 'Could not delete the review.', 'error');
    }
  };

  return (
    <div className="themed reviews-page">
      <LocationHeader title="⭐ Reviews & Ratings" subtitle="Share what you ate and help your peers choose better" />

      <div className="rv-layout">
        <form className="rv-card rv-form" onSubmit={submit} noValidate ref={formRef} aria-label={editingId ? 'Edit review' : 'Write a review'}>
          <h2>{editingId ? 'Edit your review' : 'Write a review'}</h2>

          <FormField as="select" id="rv-restaurant" label="Restaurant" value={form.restaurantId} onChange={update('restaurantId')} error={errors.restaurantId}>
            <option value="">Choose a restaurant…</option>
            {restaurants.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </FormField>

          <div className="form-group">
            <span className="rv-label">Your rating</span>
            <StarRating value={form.rating} label="Your rating" onChange={(n) => { setForm((f) => ({ ...f, rating: n })); setErrors((er) => ({ ...er, rating: undefined })); }} />
            {errors.rating && <p className="form-error" role="alert">{errors.rating}</p>}
          </div>

          <FormField
            as="textarea"
            id="rv-comment"
            label="Your review"
            rows={4}
            maxLength={MAX_COMMENT}
            placeholder="What did you order? How was the taste and delivery?"
            value={form.comment}
            onChange={update('comment')}
            error={errors.comment}
            hint={`${form.comment.length}/${MAX_COMMENT}`}
          />

          <div className="rv-actions">
            <button type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Post review'}</button>
            {editingId && <button type="button" className="rv-secondary" onClick={resetForm}>Cancel</button>}
          </div>
        </form>

        <section className="rv-list-col" aria-label="Reviews">
          <div className="rv-summary">
            <div><span className="rv-big">{average}</span><span className="rv-sub">average rating</span></div>
            <div><span className="rv-big">{items.length}</span><span className="rv-sub">reviews</span></div>
          </div>

          <div className="list-toolbar rv-toolbar">
            <input type="search" className="toolbar-input" aria-label="Search reviews" placeholder="Search reviews" value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className="toolbar-select" aria-label="Filter by restaurant" value={restaurantFilter} onChange={(e) => setRestaurantFilter(e.target.value)}>
              <option value="all">All restaurants</option>
              {restaurants.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
            <select className="toolbar-select" aria-label="Minimum rating" value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
              <option value={0}>Any rating</option>
              {[5, 4, 3].map((n) => <option key={n} value={n}>{n}★ & up</option>)}
            </select>
            <select className="toolbar-select" aria-label="Sort reviews" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest first</option>
              <option value="highest">Highest rated</option>
              <option value="lowest">Lowest rated</option>
            </select>
            <label className="rv-check">
              <input type="checkbox" checked={mineOnly} onChange={(e) => setMineOnly(e.target.checked)} /> My reviews
            </label>
          </div>

          {(status === 'idle' || status === 'loading') && <p className="rv-state" role="status">Loading reviews…</p>}

          {status === 'failed' && (
            <div className="rv-state" role="alert">
              <p>😕 {error}</p>
              <button type="button" onClick={() => dispatch(fetchReviews())}>Try again</button>
            </div>
          )}

          {status === 'succeeded' && filtered.length === 0 && (
            <p className="rv-state">{items.length ? 'No reviews match your filters.' : 'No reviews yet - be the first!'}</p>
          )}

          <ul className="rv-list">
            {visible.map((r) => {
              const mine = r.userEmail === user?.email;
              return (
                <li className="rv-card rv-item" key={r.id}>
                  <div className="rv-item-head">
                    <div>
                      <h3>{nameOf(r.restaurantId)}</h3>
                      <StarRating value={r.rating} />
                    </div>
                    <span className="rv-date">{formatDate(r.createdAt)}</span>
                  </div>
                  <p className="rv-comment">{r.comment}</p>
                  <div className="rv-item-foot">
                    <span className="rv-author">{mine ? 'You' : r.author}{r.updatedAt ? ' · edited' : ''}</span>
                    {mine && (confirmId === r.id ? (
                      <span className="rv-confirm" role="alertdialog" aria-label="Confirm delete">
                        Delete this review?{' '}
                        <button type="button" className="rv-danger" disabled={saving} onClick={() => remove(r.id)}>Yes, delete</button>{' '}
                        <button type="button" className="rv-secondary" onClick={() => setConfirmId(null)}>Keep</button>
                      </span>
                    ) : (
                      <span className="rv-row-actions">
                        <button type="button" className="rv-secondary" aria-label={`Edit review of ${nameOf(r.restaurantId)}`} onClick={() => startEdit(r)}>Edit</button>
                        <button type="button" className="rv-danger" aria-label={`Delete review of ${nameOf(r.restaurantId)}`} onClick={() => setConfirmId(r.id)}>Delete</button>
                      </span>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>

          {hasMore && (
            <div ref={sentinelRef} className="load-more-row">
              <button type="button" onClick={loadMore}>Load more reviews</button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
