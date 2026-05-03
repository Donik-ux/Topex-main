import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { LayoutDashboard, Users, BookOpen, FileText, LogOut, BookMarked, ChevronRight } from 'lucide-react';
import { logout, selectUser } from '../features/auth/authSlice';

const NAV_ITEMS = [
  { to: '/admin', label: 'admin.dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'admin.users', icon: Users },
  { to: '/admin/courses', label: 'admin.courses', icon: BookOpen },
  { to: '/admin/blog', label: 'admin.blog', icon: FileText },
];

const AdminLayout = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectUser);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-primary-dark/80 backdrop-blur-sm border-r border-white/10 flex flex-col">
        <div className="p-5 border-b border-white/10">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-secondary rounded-lg flex items-center justify-center">
              <BookMarked size={15} className="text-white" />
            </div>
            <span className="text-surface font-bold">TOPEX</span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-secondary/20 text-surface border border-secondary/30'
                    : 'text-accent hover:text-surface hover:bg-white/5'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive ? 'text-secondary' : ''} />
                  {t(label)}
                  {isActive && <ChevronRight size={14} className="ml-auto text-secondary" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center text-white text-sm font-semibold">
              {user?.name?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-surface text-sm font-medium truncate">{user?.name}</p>
              <p className="text-accent text-xs">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 w-full px-3 py-2 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors text-sm"
          >
            <LogOut size={16} /> {t('nav.logout')}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-h-screen overflow-auto">
        <div className="flex-1 p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
