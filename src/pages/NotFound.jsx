import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page container not-found">
      <h1>404</h1>
      <p className="muted">This page is off the menu.</p>
      <Link className="btn btn-primary" to="/">Back to home</Link>
    </div>
  );
}
