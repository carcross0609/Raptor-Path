import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="text-2xl font-semibold text-ink">Page not found</h1>
      <Link to="/" className="mt-3 inline-block text-accent underline">
        Back to the dashboard
      </Link>
    </div>
  );
}
