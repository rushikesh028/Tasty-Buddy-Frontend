import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import FoodCard from './FoodCard';
import SkeletonCard from './SkeletonCard';

// Horizontal Netflix-style row of food cards.
export default function FoodSection({ title, icon: Icon, foods, loading, seeAllTo, emptyText = 'Nothing here yet.' }) {
  const rowRef = useRef(null);
  const scroll = (dir) => rowRef.current?.scrollBy({ left: dir * 480, behavior: 'smooth' });

  return (
    <section className="section">
      <div className="section-header">
        <h2 className="section-title">
          {Icon && <Icon size={22} aria-hidden="true" />} {title}
        </h2>
        <div className="section-actions">
          <button className="scroll-btn" onClick={() => scroll(-1)} aria-label="Scroll left">
            <ChevronLeft size={18} />
          </button>
          <button className="scroll-btn" onClick={() => scroll(1)} aria-label="Scroll right">
            <ChevronRight size={18} />
          </button>
          {seeAllTo && (
            <Link className="section-link" to={seeAllTo}>
              See All <ChevronRight size={14} />
            </Link>
          )}
        </div>
      </div>
      <div className="row-scroll" ref={rowRef}>
        {loading
          ? Array.from({ length: 5 }, (_, i) => <SkeletonCard key={i} />)
          : foods.length === 0
            ? <p className="muted row-empty">{emptyText}</p>
            : foods.map((f) => <FoodCard key={f.id} food={f} />)}
      </div>
    </section>
  );
}
