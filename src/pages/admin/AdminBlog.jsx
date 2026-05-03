import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { fetchArticles, deleteArticle } from '../../features/blog/blogSlice';
import api from '../../services/api';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import { toast } from 'react-toastify';

const EMPTY_FORM = { title: '', content: '', excerpt: '', tags: '', isPublished: false };

const AdminBlog = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { list: articles, loading } = useSelector((s) => s.blog);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    dispatch(fetchArticles({ limit: 50 }));
  }, [dispatch]);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit = (article) => {
    setEditing(article._id);
    setForm({ title: article.title, content: article.content, excerpt: article.excerpt || '', tags: article.tags?.join(', ') || '', isPublished: article.isPublished });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    try {
      if (editing) {
        await api.put(`/blog/${editing}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Article updated!');
      } else {
        await api.post('/blog', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Article created!');
      }
      setModal(false);
      dispatch(fetchArticles({ limit: 50 }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this article?')) return;
    dispatch(deleteArticle(id));
  };

  return (
    <>
      <Helmet><title>Blog – TOPEX Admin</title></Helmet>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-surface">{t('admin.blog')}</h1>
          <Button onClick={openCreate} size="sm"><Plus size={16} /> {t('admin.create')}</Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : (
          <div className="glass-card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  {['Title', 'Author', 'Status', 'Views', t('admin.actions')].map((h) => (
                    <th key={h} className="text-left text-accent text-xs font-medium uppercase px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {articles.map((article) => (
                  <tr key={article._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-surface text-sm font-medium">{article.title}</p>
                    </td>
                    <td className="px-4 py-3 text-accent text-sm">{article.author?.name}</td>
                    <td className="px-4 py-3">
                      <Badge variant={article.isPublished ? 'success' : 'neutral'}>
                        {article.isPublished ? 'Published' : 'Draft'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-accent text-sm">{article.viewCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(article)} className="p-1.5 rounded-lg text-accent hover:bg-white/10 transition-colors">
                          <Edit size={15} />
                        </button>
                        <button onClick={() => handleDelete(article._id)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors">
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

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Edit Article' : 'Write Article'} size="xl">
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required minLength={5} />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-accent">Content</label>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={8} className="input-field resize-none" required minLength={50} />
          </div>
          <Input label="Excerpt (optional)" value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} maxLength={500} />
          <Input label="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="javascript, react, tutorial" />
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} className="rounded" />
            <span className="text-accent text-sm">Publish immediately</span>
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

export default AdminBlog;
