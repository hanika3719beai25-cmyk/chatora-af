// Resolves a file in /public/images respecting Vite's configured base path.
export const img = (file) => `${import.meta.env.BASE_URL}images/${file}`;
