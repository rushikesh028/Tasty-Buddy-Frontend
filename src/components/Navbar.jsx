import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, Menu, X, Search, User, Package, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { useUI } from '../hooks/useUI';
import SearchBar from './SearchBar';
import ConfirmDialog from './ConfirmDialog';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/restaurants', label: 'Restaurants' },
  { to: '/offers', label: 'Offers' },
  { to: '/orders', label: 'Track Order' },
];

function initials(user) {
  const src = user?.name || user?.email || '?';
  return src.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((s) => s[0].toUpperCase()).join('') || '?';
}

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { itemCount } = useCart();
  const { openCart } = useUI();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const dropRef = useRef(null);

  const isHome = pathname === '/';
  const solid = scrolled || !isHome || menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setDropdown(false);
  }, [pathname]);

  useEffect(() => {
    const onDoc = (e) => dropRef.current && !dropRef.current.contains(e.target) && setDropdown(false);
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const doLogout = () => {
    setConfirmLogout(false);
    logout();
    navigate('/');
  };

  return (
    <>
      <nav className={`navbar${solid ? ' scrolled' : ''}`}>
        <Link to="/" className="logo" aria-label="TastyBuddy home">
          TASTY<span>BUDDY</span>
        </Link>

        <ul className="nav-links">
          {LINKS.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="nav-right">
          <div className={`nav-search${searchOpen ? ' open' : ''}`}>
            {searchOpen ? (
              <SearchBar autoFocus onNavigate={() => setSearchOpen(false)} />
            ) : (
              <button className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Open search">
                <Search size={20} />
              </button>
            )}
          </div>

          <button className="icon-btn cart-btn" onClick={openCart} aria-label={`Open cart, ${itemCount} items`}>
            <ShoppingCart size={21} />
            {itemCount > 0 && <span className="cart-badge">{itemCount > 99 ? '99+' : itemCount}</span>}
          </button>

          {isAuthenticated ? (
            <div className="profile-menu" ref={dropRef}>
              <button className="avatar-btn" onClick={() => setDropdown((o) => !o)} aria-haspopup="menu" aria-expanded={dropdown}>
                <span className="avatar">{initials(user)}</span>
                <ChevronDown size={14} className="hide-sm" />
              </button>
              {dropdown && (
                <div className="dropdown" role="menu">
                  <div className="dropdown-user">
                    <strong>{user?.name || 'My account'}</strong>
                    <span>{user?.email}</span>
                  </div>
                  <Link to="/profile" role="menuitem"><User size={15} /> Profile</Link>
                  <Link to="/orders" role="menuitem"><Package size={15} /> My Orders</Link>
                  <button role="menuitem" onClick={() => { setDropdown(false); setConfirmLogout(true); }}>
                    <LogOut size={15} /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-links hide-sm">
              <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign up</Link>
            </div>
          )}

          <button className="icon-btn hamburger" onClick={() => setMenuOpen((o) => !o)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="mobile-menu">
          <SearchBar onNavigate={() => setMenuOpen(false)} />
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
              {l.label}
            </NavLink>
          ))}
          {!isAuthenticated && (
            <div className="mobile-auth">
              <Link to="/login" className="btn btn-secondary btn-block">Log in</Link>
              <Link to="/register" className="btn btn-primary btn-block">Sign up</Link>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmLogout}
        title="Log out?"
        message="You will need to log in again to place orders."
        confirmLabel="Log out"
        onConfirm={doLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </>
  );
}
