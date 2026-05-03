import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Users, BookOpen, FileText, TrendingUp, Calendar } from 'lucide-react';
import { fetchDashboard } from '../../features/admin/adminSlice';
import StatCard from '../../components/common/StatCard';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';

const AdminDashboard = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { dashboard, loading } = useSelector((s) => s.admin);

  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const counts = dashboard?.counts || {};
  const recent = dashboard?.recent || {};

  return (
    <>
      <Helmet><title>Dashboard – TOPEX Admin</title></Helmet>

      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-surface">{t('admin.dashboard')}</h1>
          <p className="text-accent text-sm mt-1">Platform overview & activity</p>
        </div>

        <motion.div
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
        >
          {[
            { icon: Users, label: t('admin.totalUsers'), value: counts.totalUsers, color: 'text-blue-400' },
            { icon: BookOpen, label: t('admin.totalCourses'), value: counts.publishedCourses, color: 'text-green-400' },
            { icon: FileText, label: t('admin.totalArticles'), value: counts.publishedArticles, color: 'text-purple-400' },
            { icon: TrendingUp, label: t('admin.newThisMonth'), value: counts.newUsersThisMonth, color: 'text-secondary' },
          ].map((stat) => (
            <motion.div key={stat.label} variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}>
              <StatCard {...stat} />
            </motion.div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="glass-card p-6">
            <h2 className="text-surface font-semibold mb-4">{t('admin.recentUsers')}</h2>
            <div className="space-y-3">
              {recent.users?.map((user) => (
                <div key={user._id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-white text-sm font-semibold">
                    {user.avatar ? <img src={user.avatar} className="w-8 h-8 rounded-full object-cover" alt="" /> : user.name?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-surface text-sm font-medium truncate">{user.name}</p>
                    <p className="text-accent text-xs truncate">{user.email}</p>
                  </div>
                  <Badge variant={user.role === 'SUPER_ADMIN' ? 'danger' : user.role === 'ADMIN' ? 'warning' : 'primary'}>
                    {user.role}
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-6">
            <h2 className="text-surface font-semibold mb-4">{t('admin.recentCourses')}</h2>
            <div className="space-y-3">
              {recent.courses?.map((course) => (
                <div key={course._id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center">
                    <BookOpen size={16} className="text-secondary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-surface text-sm font-medium truncate">{course.title}</p>
                    <p className="text-accent text-xs">{course.instructor?.name} · {course.enrollmentCount} students</p>
                  </div>
                  <Badge variant={course.isPublished ? 'success' : 'neutral'}>
                    {course.isPublished ? 'Live' : 'Draft'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
