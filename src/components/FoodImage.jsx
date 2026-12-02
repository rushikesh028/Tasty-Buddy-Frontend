import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

// <img> with a graceful placeholder if the remote photo fails to load.
export default function FoodImage({ src, alt, className = '', ...rest }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className={`img-fallback ${className}`} role="img" aria-label={alt}>
        <UtensilsCrossed size={28} />
      </div>
    );
  }
  return <img className={className} src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} {...rest} />;
}
