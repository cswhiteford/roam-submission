import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b border-line bg-fog/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link to="/" className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight text-ink">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full bg-ink font-mono text-sm font-medium text-fog"
            aria-hidden="true"
          >
            ✈
          </span>
          Roam
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-6">
          <Link to="/" className="hidden text-sm font-medium text-ink-light hover:text-ink sm:inline">
            Browse stays
          </Link>
          {user ? (
            <>
              <Link to="/my-trips" className="text-sm font-medium text-ink-light hover:text-ink">
                My trips
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="rounded-card border border-ink px-3 py-1.5 text-sm font-medium text-ink transition hover:bg-ink hover:text-fog"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-ink-light hover:text-ink">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-card bg-ink px-3 py-1.5 text-sm font-medium text-fog transition hover:bg-ink-light"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
