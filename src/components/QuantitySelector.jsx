import { Minus, Plus } from 'lucide-react';
import { MAX_QTY } from '../utils/constants';

export default function QuantitySelector({ value, onChange, min = 1, max = MAX_QTY, size = 'md' }) {
  return (
    <div className={`qty-ctrl ${size}`}>
      <button type="button" aria-label="Decrease quantity" onClick={() => onChange(value - 1)} disabled={value <= min && min > 0}>
        <Minus size={14} />
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label="Increase quantity" onClick={() => onChange(value + 1)} disabled={value >= max}>
        <Plus size={14} />
      </button>
    </div>
  );
}
