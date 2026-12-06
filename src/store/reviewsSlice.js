import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import * as api from '../utils/reviewsApi';

// Async CRUD with Redux Toolkit thunks. `status` drives the loading / error UI.
const message = (error) => error?.message || 'Something went wrong. Please try again.';

export const fetchReviews = createAsyncThunk('reviews/fetch', async (_, { rejectWithValue }) => {
  try {
    return await api.listReviews();
  } catch (e) {
    return rejectWithValue(message(e));
  }
});

export const createReview = createAsyncThunk('reviews/create', async (payload, { rejectWithValue }) => {
  try {
    return await api.createReview(payload);
  } catch (e) {
    return rejectWithValue(message(e));
  }
});

export const saveReview = createAsyncThunk('reviews/save', async ({ id, patch, userEmail }, { rejectWithValue }) => {
  try {
    return await api.updateReview(id, patch, userEmail);
  } catch (e) {
    return rejectWithValue(message(e));
  }
});

export const deleteReview = createAsyncThunk('reviews/delete', async ({ id, userEmail }, { rejectWithValue }) => {
  try {
    return await api.deleteReview(id, userEmail);
  } catch (e) {
    return rejectWithValue(message(e));
  }
});

export const initialReviewsState = { items: [], status: 'idle', error: null, saving: false };

const reviewsSlice = createSlice({
  name: 'reviews',
  initialState: initialReviewsState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchReviews.pending, (s) => {
        s.status = 'loading';
        s.error = null;
      })
      .addCase(fetchReviews.fulfilled, (s, { payload }) => {
        s.status = 'succeeded';
        s.items = payload;
      })
      .addCase(fetchReviews.rejected, (s, { payload, error }) => {
        s.status = 'failed';
        s.error = payload ?? error.message;
      })
      .addCase(createReview.fulfilled, (s, { payload }) => {
        s.items.unshift(payload);
      })
      .addCase(saveReview.fulfilled, (s, { payload }) => {
        s.items = s.items.map((r) => (r.id === payload.id ? payload : r));
      })
      .addCase(deleteReview.fulfilled, (s, { payload: id }) => {
        s.items = s.items.filter((r) => r.id !== id);
      })
      // one "saving" flag for every mutation (disables buttons while a request is in flight)
      .addMatcher(
        (a) => /^reviews\/(create|save|delete)\/pending$/.test(a.type),
        (s) => {
          s.saving = true;
        }
      )
      .addMatcher(
        (a) => /^reviews\/(create|save|delete)\/(fulfilled|rejected)$/.test(a.type),
        (s) => {
          s.saving = false;
        }
      );
  },
});

export default reviewsSlice.reducer;
export const selectReviews = (s) => s.reviews.items;
