import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

// Labelled input with inline error. type="password" gets a show/hide toggle.
export default function Field({ label, error, type = 'text', id, ...rest }) {
  const [show, setShow] = useState(false);
  const inputId = id || `f-${label.toLowerCase().replace(/\W+/g, '-')}`;
  const isPassword = type === 'password';

  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={inputId}>{label}</label>
      <div className="field-control">
        <input id={inputId} type={isPassword && show ? 'text' : type} aria-invalid={Boolean(error)} aria-describedby={error ? `${inputId}-err` : undefined} {...rest} />
        {isPassword && (
          <button type="button" className="field-toggle" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </div>
      {error && <span className="field-error" id={`${inputId}-err`} role="alert">{error}</span>}
    </div>
  );
}
