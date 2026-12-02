import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../hooks/useAuth';
import { getLocalOrders } from '../services/orderService';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const orderCount = getLocalOrders().length;
  const letter = (user?.name || user?.email || '?')[0].toUpperCase();

  return (
    <div className="page container narrow">
      <PageHeader title="Profile" />
      <section className="panel profile-card">
        <span className="avatar xl">{letter}</span>
        <dl className="details">
          {user?.name && <div><dt>Name</dt><dd>{user.name}</dd></div>}
          <div><dt>Email</dt><dd>{user?.email || 'Not available'}</dd></div>
          <div><dt>Orders on this device</dt><dd>{orderCount}</dd></div>
        </dl>
        <div className="profile-actions">
          <Link to="/orders" className="btn btn-secondary"><Package size={16} /> My orders</Link>
          <button className="btn btn-primary" onClick={() => setConfirm(true)}><LogOut size={16} /> Log out</button>
        </div>
      </section>
      <ConfirmDialog
        open={confirm}
        title="Log out?"
        message="You will need to log in again to place orders."
        confirmLabel="Log out"
        onConfirm={() => { setConfirm(false); logout(); navigate('/'); }}
        onCancel={() => setConfirm(false)}
      />
    </div>
  );
}
