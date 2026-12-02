import { Link, useParams } from 'react-router-dom';
import NotFound from './NotFound';

const PAGES = {
  about: ['About Us', 'TastyBuddy brings the best local kitchens to your door with fast delivery and honest prices.'],
  careers: ['Careers', 'We are always looking for engineers, designers and operations people. Write to careers@tastybuddy.in.'],
  partner: ['Partner with Us', 'Run a restaurant? Reach out to partners@tastybuddy.in to list your kitchen on TastyBuddy.'],
  help: ['Help Center', 'Need help with an order? Email support@tastybuddy.in or call 1800 000 000.'],
  privacy: ['Privacy Policy', 'Placeholder: replace with your legal privacy policy before launch.'],
  terms: ['Terms of Service', 'Placeholder: replace with your legal terms of service before launch.'],
};

export default function InfoPage() {
  const { slug } = useParams();
  const page = PAGES[slug];
  if (!page) return <NotFound />;
  return (
    <div className="page container narrow">
      <h1>{page[0]}</h1>
      <p className="muted">{page[1]}</p>
      <Link className="btn btn-secondary" to="/">Back to home</Link>
    </div>
  );
}
