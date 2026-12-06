import { HttpError } from './httpClient';
import { loadJSON, saveJSON } from './storage';

// A tiny REST-style API (GET / POST / PUT / DELETE) backed by localStorage, with
// simulated network latency. Every function returns a Promise, so swapping this file for
// real fetch() calls to a backend later needs no changes in the Redux slice or the UI.
const DB_KEY = 'chatora_reviews_db';
const LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 350;
const delay = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

export const SEED_REVIEWS = [
  { id: 'rv-1', restaurantId: 'la-pinoz-pizza', rating: 5, comment: 'Giant slices, perfect for sharing in the hostel after lectures.', author: 'Ananya', userEmail: 'seed', createdAt: '2026-11-02T10:00:00.000Z' },
  { id: 'rv-2', restaurantId: 'chai-nagri', rating: 4, comment: 'Kulhad chai is great and the delivery was quick on a rainy evening.', author: 'Rohan', userEmail: 'seed', createdAt: '2026-11-09T15:30:00.000Z' },
  { id: 'rv-3', restaurantId: 'blue-tokai', rating: 4, comment: 'Cold coffee was well made. Slightly pricey but worth it for exam week.', author: 'Simran', userEmail: 'seed', createdAt: '2026-11-15T18:10:00.000Z' },
  { id: 'rv-4', restaurantId: 'sher-e-punjab', rating: 3, comment: 'Curries are tasty, but the naan arrived a little cold this time.', author: 'Kabir', userEmail: 'seed', createdAt: '2026-11-21T20:45:00.000Z' },
];

function read() {
  const stored = loadJSON(DB_KEY, null);
  return Array.isArray(stored) ? stored : SEED_REVIEWS;
}

function write(list) {
  saveJSON(DB_KEY, list);
  return list;
}

const byNewest = (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt);

// GET /reviews
export async function listReviews() {
  await delay();
  return [...read()].sort(byNewest);
}

// POST /reviews
export async function createReview({ restaurantId, rating, comment, author, userEmail }) {
  await delay();
  const review = {
    id: `rv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    restaurantId,
    rating,
    comment: comment.trim(),
    author,
    userEmail,
    createdAt: new Date().toISOString(),
  };
  write([review, ...read()]);
  return review;
}

// PUT /reviews/:id - only the author may edit
export async function updateReview(id, patch, userEmail) {
  await delay();
  const list = read();
  const existing = list.find((r) => r.id === id);
  if (!existing) throw new HttpError('Review not found', { status: 404 });
  if (existing.userEmail !== userEmail) throw new HttpError('You can only edit your own reviews', { status: 403 });
  const updated = { ...existing, ...patch, comment: (patch.comment ?? existing.comment).trim(), updatedAt: new Date().toISOString() };
  write(list.map((r) => (r.id === id ? updated : r)));
  return updated;
}

// DELETE /reviews/:id - only the author may delete
export async function deleteReview(id, userEmail) {
  await delay();
  const list = read();
  const existing = list.find((r) => r.id === id);
  if (!existing) throw new HttpError('Review not found', { status: 404 });
  if (existing.userEmail !== userEmail) throw new HttpError('You can only delete your own reviews', { status: 403 });
  write(list.filter((r) => r.id !== id));
  return id;
}
