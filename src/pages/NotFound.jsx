import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="not-found">
      <h1>404</h1>
      <p>😕 We couldn&apos;t find that page.</p>
      <Link to="/home" className="view-cart-btn">Back to Home</Link>
    </div>
  );
}
