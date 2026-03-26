import { useState, useEffect, useCallback } from 'react';
import { PlusIcon, MagnifyingGlassIcon, PencilIcon, TrashIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useLang } from '../contexts/LangContext';
import { useAuth } from '../contexts/AuthContext';
import { i18n } from '../lib/i18n';
import api from '../lib/api';
import SlidePanel from '../components/SlidePanel';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { SkeletonRow } from '../components/Skeleton';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUS_BADGE = {
  active: 'badge-green',
  inactive: 'badge-gray',
  graduated: 'badge-blue',
  suspended: 'badge-red'
};

const STATUS_LABELS = {
  en: { active: 'Active', inactive: 'Inactive', graduated: 'Graduated', suspended: 'Suspended' },
  vi: { active: 'Đang học', inactive: 'Nghỉ học', graduated: 'Tốt nghiệp', suspended: 'Đình chỉ' }
};

const GENDER_LABELS = { en: { male: 'Male', female: 'Female', other: 'Other' }, vi: { male: 'Nam', female: 'Nữ', other: 'Khác' } };

const INIT_FORM = { name: '', dob: '', gender: 'other', phone: '', email: '', address: '', status: 'active', parentContact: { name: '', phone: '', relationship: '' }, notes: '' };

export default function StudentsPage() {
  const { lang } = useLang();
  const { hasRole } = useAuth();
  const t = i18n[lang];
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INIT_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchStudents = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await api.get(`/students?${params}`);
      if (data.success) { setStudents(data.data); setPagination(data.pagination); }
    } catch { toast.error('Failed to load students'); }
    finally { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => { fetchStudents(1); }, [fetchStudents]);

  const openAdd = () => { setEditing(null); setForm(INIT_FORM); setPanelOpen(true); };
  const openEdit = (s) => {
    setEditing(s);
    setForm({ ...INIT_FORM, ...s, dob: s.dob ? format(new Date(s.dob), 'yyyy-MM-dd') : '', parentContact: s.parentContact || INIT_FORM.parentContact });
    setPanelOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/students/${editing._id}`, form);
        toast.success(lang === 'vi' ? 'Cập nhật thành công' : 'Updated successfully');
      } else {
        await api.post('/students', form);
        toast.success(lang === 'vi' ? 'Thêm học sinh thành công' : 'Student added');
      }
      setPanelOpen(false); fetchStudents(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/students/${deleteTarget._id}`);
      toast.success(lang === 'vi' ? 'Đã xóa học sinh' : 'Student deleted');
      setDeleteTarget(null); fetchStudents(1);
    } catch (err) { toast.error('Delete failed'); }
  };

  const setField = (field, value) => setForm(f => ({ ...f, [field]: value }));
  const setParent = (field, value) => setForm(f => ({ ...f, parentContact: { ...f.parentContact, [field]: value } }));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.students}</h1>
          <p className="text-slate-500 text-sm">{pagination.total} {lang === 'vi' ? 'học sinh' : 'students'}</p>
        </div>
        {hasRole('admin', 'staff') && (
          <button onClick={openAdd} className="btn-primary">
            <PlusIcon className="w-5 h-5" /> {t.addStudent}
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text" className="input pl-9"
              placeholder={t.searchStudents}
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input w-full sm:w-48"
            value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="">{t.all} {t.status}</option>
            {Object.keys(STATUS_LABELS.en).map(s => (
              <option key={s} value={s}>{STATUS_LABELS[lang][s]}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>{t.studentCode}</th>
                <th>{t.studentName}</th>
                <th>{t.gender}</th>
                <th>{t.phone}</th>
                <th>{t.enrolledClasses}</th>
                <th>{t.status}</th>
                <th>{t.actions}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}><td colSpan={7}><SkeletonRow cols={7} /></td></tr>
              )) : students.length === 0 ? (
                <tr><td colSpan={7}><EmptyState /></td></tr>
              ) : students.map(s => (
                <tr key={s._id}>
                  <td><span className="font-mono text-xs text-primary-600 dark:text-primary-400 font-semibold">{s.code}</span></td>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {s.name[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{s.name}</p>
                        <p className="text-xs text-slate-400">{s.email}</p>
                      </div>
                    </div>
                  </td>
                  <td><span className="text-sm">{GENDER_LABELS[lang][s.gender]}</span></td>
                  <td><span className="text-sm">{s.phone || '-'}</span></td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {s.enrolledClasses?.slice(0, 2).map(c => (
                        <span key={c._id} className="badge badge-blue">{c.name}</span>
                      ))}
                      {s.enrolledClasses?.length > 2 && <span className="badge badge-gray">+{s.enrolledClasses.length - 2}</span>}
                    </div>
                  </td>
                  <td><span className={`badge ${STATUS_BADGE[s.status]}`}>{STATUS_LABELS[lang][s.status]}</span></td>
                  <td>
                    <div className="flex items-center gap-1">
                      {hasRole('admin', 'staff') && (
                        <button onClick={() => openEdit(s)} className="btn-icon" title={t.edit}>
                          <PencilIcon className="w-4 h-4" />
                        </button>
                      )}
                      {hasRole('admin') && (
                        <button onClick={() => setDeleteTarget(s)} className="btn-icon text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20" title={t.delete}>
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination {...pagination} onPageChange={fetchStudents} />
      </div>

      {/* Slide-over panel */}
      <SlidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title={editing ? t.editStudent : t.addStudent}
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="form-group">
            <label className="label">{t.studentName} *</label>
            <input className="input" value={form.name} onChange={e => setField('name', e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">{t.dateOfBirth}</label>
              <input type="date" className="input" value={form.dob} onChange={e => setField('dob', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">{t.gender}</label>
              <select className="input" value={form.gender} onChange={e => setField('gender', e.target.value)}>
                <option value="male">{t.male}</option>
                <option value="female">{t.female}</option>
                <option value="other">{t.other}</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">{t.phone}</label>
              <input className="input" value={form.phone} onChange={e => setField('phone', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="label">Email</label>
              <input type="email" className="input" value={form.email} onChange={e => setField('email', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="label">{t.address}</label>
            <input className="input" value={form.address} onChange={e => setField('address', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="label">{t.status}</label>
            <select className="input" value={form.status} onChange={e => setField('status', e.target.value)}>
              {Object.keys(STATUS_LABELS.en).map(s => (
                <option key={s} value={s}>{STATUS_LABELS[lang][s]}</option>
              ))}
            </select>
          </div>
          {/* Parent contact */}
          <div className="rounded-xl border border-slate-100 dark:border-slate-700 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300">{t.parentContact}</h3>
            <div className="form-group">
              <label className="label">{t.name}</label>
              <input className="input" value={form.parentContact?.name || ''} onChange={e => setParent('name', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="form-group">
                <label className="label">{t.phone}</label>
                <input className="input" value={form.parentContact?.phone || ''} onChange={e => setParent('phone', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="label">{lang === 'vi' ? 'Quan hệ' : 'Relation'}</label>
                <input className="input" value={form.parentContact?.relationship || ''} onChange={e => setParent('relationship', e.target.value)} />
              </div>
            </div>
          </div>
          <div className="form-group">
            <label className="label">{t.notes}</label>
            <textarea className="input h-20 resize-none" value={form.notes} onChange={e => setField('notes', e.target.value)} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setPanelOpen(false)} className="btn-secondary flex-1">{t.cancel}</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">
              {saving ? t.loading : t.save}
            </button>
          </div>
        </form>
      </SlidePanel>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={t.deleteStudent}
        message={lang === 'vi' ? `Bạn có chắc muốn xóa học sinh "${deleteTarget?.name}"?` : `Delete student "${deleteTarget?.name}"?`}
        confirmText={t.delete}
      />
    </div>
  );
}
