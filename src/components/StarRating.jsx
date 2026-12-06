// Read-only stars, or an accessible 1-5 radio group when `onChange` is given.
export default function StarRating({ value = 0, onChange, label = 'Rating' }) {
  if (!onChange) {
    return (
      <span className="rv-stars" role="img" aria-label={`${value} out of 5 stars`}>
        {'★'.repeat(value)}
        <span className="rv-stars-off">{'★'.repeat(5 - value)}</span>
      </span>
    );
  }
  return (
    <div className="rv-star-input" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={`rv-star${n <= value ? ' on' : ''}`}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}
