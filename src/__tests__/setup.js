import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// No test may hit the real network (weather API etc.): every fetch fails like an offline browser.
vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('offline'))));

window.scrollTo = vi.fn();
Element.prototype.scrollIntoView = vi.fn();

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});
