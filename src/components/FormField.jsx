import { useId } from 'react';

// Reusable labelled control (input / textarea / select) with accessible error text.
// Usage: <FormField label="Email" type="email" value={v} onChange={...} error={msg} />
export default function FormField({ id, label, as = 'input', error, hint, className = 'form-group', children, ...controlProps }) {
  const generated = useId();
  const fieldId = id ?? generated;
  const describedBy = error ? `${fieldId}-error` : hint ? `${fieldId}-hint` : undefined;
  const Control = as;
  return (
    <div className={className}>
      <label htmlFor={fieldId}>{label}</label>
      <Control id={fieldId} aria-invalid={error ? 'true' : undefined} aria-describedby={describedBy} {...controlProps}>
        {children}
      </Control>
      {hint && !error && <small id={`${fieldId}-hint`} className="field-hint">{hint}</small>}
      {error && <p id={`${fieldId}-error`} className="form-error" role="alert">{error}</p>}
    </div>
  );
}
