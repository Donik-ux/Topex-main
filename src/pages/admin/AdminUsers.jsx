import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Search, UserCheck, UserX } from 'lucide-react';
import { fetchAdminUsers } from '../../features/admin/adminSlice';
import api from '../../services/api';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { toast } from 'react-toastify';

const AdminUsers = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { users, usersMeta, loading } = useSelector((s) => s.admin);
  const { user: me } = useSelector((s) => s.auth);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dispatch(fetchAdminUsers());
  }, [dispatch]);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(fetchAdminUsers({ search }));
  };

  const handleToggleActive = async (userId) => {
    try {
      await api.patch(`/users/${userId}/toggle-active`);
      dispatch(fetchAdminUsers());
      toast.success('User status updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await api.patch(`/users/${userId}/role`, { role });
      dispatch(fetchAdminUsers());
      toast.success('Role updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <>
      <Helmet><title>Users – TOPEX Admin</title></Helmet>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-surface">{t('admin.users')}</h1>
          <span className="text-accent text-sm">{usersMeta?.total} total</span>
        </div>

        <form onSubmit={handleSearch} className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-accent" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-9 text-sm" placeholder={t('common.search')} />
        </form>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : (
          <div className="glass-card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  {['User', 'Email', 'Role', 'Status', 'Joined', t('admin.actions')].map((h) => (
                    <th key={h} className="text-left text-accent text-xs font-medium uppercase px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-secondary/50 flex items-center justify-center text-white text-xs">
                          {user.name?.[0]}
                        </div>
                        <span className="text-surface text-sm">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-accent text-sm">{user.email}</td>
                    <td className="px-4 py-3">
                      <Badge variant={user.role === 'SUPER_ADMIN' ? 'danger' : user.role === 'ADMIN' ? 'warning' : 'primary'}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={user.isActive ? 'success' : 'neutral'}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-accent text-xs">{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      {me?._id !== user._id && user.role !== 'SUPER_ADMIN' && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleActive(user._id)}
                            className={`p-1.5 rounded-lg transition-colors ${user.isActive ? 'text-red-400 hover:bg-red-500/10' : 'text-green-400 hover:bg-green-500/10'}`}
                          >
                            {user.isActive ? <UserX size={15} /> : <UserCheck size={15} />}
                          </button>
                          {me?.role === 'SUPER_ADMIN' && (
                            <select
                              value={user.role}
                              onChange={(e) => handleRoleChange(user._id, e.target.value)}
                              className="bg-white/5 border border-white/20 text-accent text-xs rounded-lg px-2 py-1 focus:outline-none"
                            >
                              <option value="USER">USER</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminUsers;
