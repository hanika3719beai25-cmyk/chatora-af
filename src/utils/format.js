export const formatINR = (n) => `₹${n}`;

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const daysBetween = (a, b) => Math.ceil((b - a) / (1000 * 60 * 60 * 24));
