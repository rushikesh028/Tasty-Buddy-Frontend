import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Instagram, Twitter, Facebook } from 'lucide-react';

// Footer pages that do not exist as full pages yet route to /info/:slug (a real
// page, not a dead link) - see pages/InfoPage.jsx.
const LINKS = [
  ['About Us', '/info/about'],
  ['Careers', '/info/careers'],
  ['Partner with Us', '/info/partner'],
  ['Help Center', '/info/help'],
  ['Privacy Policy', '/info/privacy'],
  ['Terms of Service', '/info/terms'],
];

const SOCIAL = [
  { label: 'Instagram', icon: Instagram, href: 'https://instagram.com' },
  { label: 'Twitter', icon: Twitter, href: 'https://twitter.com' },
  { label: 'Facebook', icon: Facebook, href: 'https://facebook.com' },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <div className="footer-logo">
            TASTY<span>BUDDY</span>
          </div>
          <p className="footer-tagline">Delivering happiness, one bite at a time.</p>
          <div className="social">
            {SOCIAL.map(({ label, icon: Icon, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                <Icon size={18} />
              </a>
            ))}
          </div>
        </div>
        <div className="footer-links">
          {LINKS.map(([label, to]) => (
            <Link key={to} to={to}>
              {label}
            </Link>
          ))}
        </div>
        <div className="footer-contact">
          <h4>Contact</h4>
          <a href="mailto:support@tastybuddy.in"><Mail size={14} /> support@tastybuddy.in</a>
          <a href="tel:+911800000000"><Phone size={14} /> 1800 000 000</a>
          <span><MapPin size={14} /> Mumbai, India</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} TastyBuddy. All rights reserved.</span>
        <span>Made in India</span>
      </div>
    </footer>
  );
}
