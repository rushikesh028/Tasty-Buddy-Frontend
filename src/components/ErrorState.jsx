import { AlertTriangle } from 'lucide-react';

export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="empty-state" role="alert">
      <div className="empty-icon error">
        <AlertTriangle size={42} aria-hidden="true" />
      </div>
      <h3>Oops</h3>
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn-primary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
