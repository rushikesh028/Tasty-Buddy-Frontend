export default function SkeletonCard({ wide = false }) {
  return (
    <div className={`skeleton-card${wide ? ' wide' : ''}`} aria-hidden="true">
      <div className="skeleton skeleton-img" />
      <div className="skeleton-body">
        <div className="skeleton skeleton-line" style={{ width: '70%' }} />
        <div className="skeleton skeleton-line" style={{ width: '45%' }} />
        <div className="skeleton skeleton-line" style={{ width: '60%' }} />
      </div>
    </div>
  );
}
