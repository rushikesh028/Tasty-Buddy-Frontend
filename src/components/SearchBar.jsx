import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, UtensilsCrossed, Store, Tag } from 'lucide-react';
import { FOODS, RESTAURANTS, CATEGORIES } from '../data/catalog';

const MAX_SUGGESTIONS = 6;

function buildSuggestions(query) {
  const q = query.trim().toLowerCase();
  if (q.length < 1) return [];
  const foods = FOODS.filter((f) => f.name.toLowerCase().includes(q)).map((f) => ({ type: 'food', label: f.name, q: f.name }));
  const restaurants = RESTAURANTS.filter((r) => r.name.toLowerCase().includes(q)).map((r) => ({ type: 'restaurant', label: r.name, q: r.name }));
  const cuisines = CATEGORIES.filter((c) => c.label.toLowerCase().includes(q)).map((c) => ({ type: 'cuisine', label: c.label, q: c.label }));
  return [...foods, ...restaurants, ...cuisines].slice(0, MAX_SUGGESTIONS);
}

const ICONS = { food: UtensilsCrossed, restaurant: Store, cuisine: Tag };

export default function SearchBar({ onNavigate, autoFocus = false, initial = '' }) {
  const [value, setValue] = useState(initial);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef(null);
  const navigate = useNavigate();
  const suggestions = useMemo(() => buildSuggestions(value), [value]);

  useEffect(() => {
    const onDoc = (e) => wrapRef.current && !wrapRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const submit = (q) => {
    const term = q.trim();
    if (!term) return;
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(term)}`);
    onNavigate?.();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      submit(active >= 0 ? suggestions[active].q : value);
    }
  };

  return (
    <div className="search" ref={wrapRef}>
      <Search size={16} className="search-icon" aria-hidden="true" />
      <input
        type="search"
        value={value}
        autoFocus={autoFocus}
        placeholder="Search food, restaurants, cuisines"
        aria-label="Search"
        autoComplete="off"
        onChange={(e) => {
          setValue(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {value && (
        <button className="search-clear" onClick={() => { setValue(''); setOpen(false); }} aria-label="Clear search">
          <X size={14} />
        </button>
      )}
      {open && suggestions.length > 0 && (
        <ul className="suggestions" role="listbox">
          {suggestions.map((s, i) => {
            const Icon = ICONS[s.type];
            return (
              <li key={`${s.type}-${s.label}`} role="option" aria-selected={i === active} className={i === active ? 'active' : ''}>
                <button onMouseDown={(e) => e.preventDefault()} onClick={() => submit(s.q)}>
                  <Icon size={14} aria-hidden="true" /> {s.label}
                  <span className="suggestion-type">{s.type}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
