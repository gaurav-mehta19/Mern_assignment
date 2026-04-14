import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Badge from '../common/Badge';

const Navbar = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard" className="navbar-logo">
          UserHub
        </Link>
      </div>
      <div className="navbar-right">
        {user && (
          <>
            <div className="navbar-user">
              <div className="navbar-avatar">{user.name?.charAt(0).toUpperCase()}</div>
              <div className="navbar-user-info">
                <span className="navbar-user-name">{user.name}</span>
                <Badge type="role" value={user.role} />
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default Navbar;
