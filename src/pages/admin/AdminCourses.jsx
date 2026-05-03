import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Plus, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import api from '../../services/api';
import { fetchCourses } from '../../features/courses/coursesSlice';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import { toast } from 'react-toastify';

const EMPTY_FORM = { title: '', description: '', shortDescription: '', level: 'beginner', price: 0, isFree: true, category: '' };

const AdminCourses = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { list: courses, loading } = useSelector((s) => s.courses);
  const { user } = useSelector((s) => s.auth);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    dispatch(fetchCourses({ limit: 50 }));
    api.get('/courses').then(() => {}).catch(() => {});
  }, [dispatch]);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit = (course) => {
    setEditing(course._id);
    setForm({
      title: course.title, description: course.description,
      shortDescription: course.shortDescription || '',
      level: course.level, price: course.price, isFree: course.isFree,
      category: course.category?._id || '',
    });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (editing) {
        await api.put(`/courses/${editing}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Course updated!');
      } else {
        await api.post('/courses', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Course created!');
      }
      setModal(false);
      dispatch(fetchCourses({ limit: 50 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await api.delete(`/courses/${id}`);
      toast.success('Deleted!');
      dispatch(fetchCourses({ limit: 50 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handlePublish = async (id) => {
    try {
      await api.patch(`/courses/${id}/publish`);
      dispatch(fetchCourses({ limit: 50 }));
    } catch (err) {
      toast.error('Failed');
    }
  };

  return (
    <>
      <Helmet><title>Courses – TOPEX Admin</title></Helmet>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-surface">{t('admin.courses')}</h1>
          <Button onClick={openCreate} size="sm">
            <Plus size={16} /> {t('admin.create')}
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : (
          <div className="glass-card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  {['Title', 'Level', 'Status', 'Students', t('admin.actions')].map((h) => (
                    <th key={h} className="text-left text-accent text-xs font-medium uppercase px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {courses.map((course) => (
                  <tr key={course._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-surface text-sm font-medium">{course.title}</p>
                      <p className="text-accent text-xs mt-0.5">{course.category?.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="neutral">{t(`courses.level.${course.level}`)}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={course.isPublished ? 'success' : 'neutral'}>
                        {course.isPublished ? 'Published' : 'Draft'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-accent text-sm">{course.enrollmentCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handlePublish(course._id)} className={`p-1.5 rounded-lg transition-colors ${course.isPublished ? 'text-yellow-400 hover:bg-yellow-500/10' : 'text-green-400 hover:bg-green-500/10'}`}>
                          {course.isPublished ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                        <button onClick={() => openEdit(course)} className="p-1.5 rounded-lg text-accent hover:bg-white/10 transition-colors">
                          <Edit size={15} />
                        </button>
                        <button onClick={() => handleDelete(course._id)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Edit Course' : 'Create Course'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required minLength={5} />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-accent">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="input-field resize-none" required minLength={20} />
          </div>
          <Input label="Short Description" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} maxLength={300} />
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-accent">Level</label>
              <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })} className="input-field">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="block text-sm font-medium text-accent">Price ($)</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: +e.target.value })} min={0} className="input-field" />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isFree} onChange={(e) => setForm({ ...form, isFree: e.target.checked })} className="rounded" />
            <span className="text-accent text-sm">Free course</span>
          </label>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setModal(false)}>{t('common.cancel')}</Button>
            <Button type="submit" loading={saving}>{t('common.save')}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default AdminCourses;
