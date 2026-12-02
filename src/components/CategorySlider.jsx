import CategoryIcon from './CategoryIcon';

// Horizontally scrollable pills. `active` is a category id or null; clicking the
// active pill again clears the filter.
export default function CategorySlider({ categories, active, onSelect }) {
  return (
    <div className="category-strip" role="tablist" aria-label="Food categories">
      {categories.map((c) => {
        const isActive = active === c.id;
        return (
          <button
            key={c.id}
            role="tab"
            aria-selected={isActive}
            className={`pill${isActive ? ' active' : ''}`}
            onClick={() => onSelect(isActive ? null : c.id)}
          >
            <CategoryIcon name={c.icon} /> {c.label}
          </button>
        );
      })}
    </div>
  );
}
