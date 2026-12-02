import { useNavigate } from 'react-router-dom';
import { PartyPopper, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import { useCart } from '../hooks/useCart';

export default function PromoBanner() {
  const { applyCoupon } = useCart();
  const navigate = useNavigate();

  const claim = () => {
    const res = applyCoupon('TASTY50');
    if (res.ok) {
      toast.success('TASTY50 saved. It will be applied at checkout.');
      navigate('/offers');
    } else {
      toast.info(res.message);
    }
  };

  return (
    <div className="banner">
      <div className="banner-left">
        <h2>
          <PartyPopper size={28} aria-hidden="true" /> 50% OFF YOUR FIRST ORDER
        </h2>
        <p>
          Use code <strong>TASTY50</strong> at checkout. Up to ₹150 off.
        </p>
      </div>
      <button className="btn btn-primary" onClick={claim}>
        Claim Offer <ArrowRight size={16} />
      </button>
    </div>
  );
}
