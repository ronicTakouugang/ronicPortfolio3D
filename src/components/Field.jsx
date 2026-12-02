// A form field: label, optional hint, control and inline error, wired together for assistive tech.
export function Field({ id, label, hint, error, area = false, onBlur, onInput, ...control }) {
  const describedBy = [hint && `f-${id}-hint`, `f-${id}-error`].filter(Boolean).join(' ')
  const props = {
    id: `f-${id}`,
    name: id,
    required: true,
    'aria-describedby': describedBy,
    'aria-invalid': error ? true : undefined,
    onBlur,
    onInput,
    ...control,
  }
  return (
    <div className="field">
      <label htmlFor={`f-${id}`}>{label}</label>
      {hint && (
        <p className="hint" id={`f-${id}-hint`}>
          {hint}
        </p>
      )}
      {area ? <textarea rows={6} {...props} /> : <input {...props} />}
      <p className="error" id={`f-${id}-error`}>
        {error}
      </p>
    </div>
  )
}
