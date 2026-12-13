import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="empty card empty--page">
      <h1 className="display display--md">Page not found</h1>
      <p>That link doesn't lead anywhere in this store.</p>
      <Link className="btn btn--primary" to="/">
        Back to the shop
      </Link>
    </div>
  );
}
