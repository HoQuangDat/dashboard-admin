import { useState, useEffect, useCallback } from 'react';
import { PlusIcon, MagnifyingGlassIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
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

const STATUS_BADGE = { upcoming: 'badge-yellow', active: 'badge-green', completed: 'badge-gray', cancelled: 'badge-red' };
const STATUS_LABELS = {
  en: { upcoming: 'Upcoming', active: 'Active', completed: 'Completed', cancelled: 'Cancelled' },
  vi: { upcoming: 'Sắp mở', active: 'Đang dạy', completed: 'Kết thúc', cancelled: 'Đã hủy' }
};
const DAYS = { en: ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'], vi: ['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','Chủ Nhật'] };
const INIT_FORM = { name: '', subject: '', teacher: '', capacity: 30, fee: 0, status: 'upcoming', startDate: '', endDate: '', description: '', schedule: [{ day: 'monday', startTime: '08:00', endTime: '10:00', room: '' }] };

export default function ClassesPage() {
  const { lang } = useLang();
  const { hasRole } = useAuth();
  const t = i18n[lang];
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [panelOpen, setPanelOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(INIT_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchClasses = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await api.get(`/classes?${params}`);
      if (data.success) { setClasses(data.data); setPagination(data.pagination); }
    } catch { toast.error('Failed to load classes'); }
    finally { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => { fetchClasses(1); }, [fetchClasses]);
  useEffect(() => {
    api.get('/teachers?limit=100').then(({ data }) => { if (data.success) setTeachers(data.data); });
  }, []);

  const openAdd = () => { setEditing(null); setForm(INIT_FORM); setPanelOpen(true); };
  const openEdit = (c) => {
    setEditing(c);
    setForm({
      ...INIT_FORM, ...c,
      teacher: c.teacher?._id || c.teacher || '',
      startDate: c.startDate ? c.startDate.slice(0, 10) : '',
      endDate: c.endDate ? c.endDate.slice(0, 10) : '',
      schedule: c.schedule?.length ? c.schedule : INIT_FORM.schedule
    });
    setPanelOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) { await api.put(`/classes/${editing._id}`, form); toast.success(lang === 'vi' ? 'Cập nhật thành công' : 'Updated'); }
      else { await api.post('/classes', form); toast.success(lang === 'vi' ? 'Thêm lớp thành công' : 'Class added'); }
      setPanelOpen(false); fetchClasses(pagination.page);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/classes/${deleteTarget._id}`);
      toast.success(lang === 'vi' ? 'Đã xóa lớp' : 'Class deleted');
      setDeleteTarget(null); fetchClasses(1);
    } catch { toast.error('Delete failed'); }
  };

  const setField = (f, v) => setForm(prev => ({ ...prev, [f]: v }));
  const addSchedule = () => setForm(f => ({ ...f, schedule: [...f.schedule, { day: 'monday', startTime: '08:00', endTime: '10:00', room: '' }] }));
  const removeSchedule = (i) => setForm(f => ({ ...f, schedule: f.schedule.filter((_, idx) => idx !== i) }));
  const setSchedule = (i, field, val) => setForm(f => ({ ...f, schedule: f.schedule.map((s, idx) => idx === i ? { ...s, [field]: val } : s) }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.classes}</h1>
          <p className="text-slate-500 text-sm">{pagination.total} {lang === 'vi' ? 'lớp học' : 'classes'}</p>
        </div>
        {hasRole('admin', 'staff') && (
          <button onClick={openAdd} className="btn-primary"><PlusIcon className="w-5 h-5" /> {t.addClass}</button>
        )}
      </div>

      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" className="input pl-9" placeholder={lang === 'vi' ? 'Tìm lớp học...' : 'Search classes...'} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="input w-full sm:w-44" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">{t.all} {t.status}</option>
            {Object.keys(STATUS_LABELS.en).map(s => <option key={s} value={s}>{STATUS_LABELS[lang][s]}</option>)}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>{t.className}</th>
                <th>{t.subject}</th>
                <th>{t.teacher}</th>
                <th>{t.schedule}</th>
                <th>{t.enrolled}/{t.capacity}</th>
                <th>{t.status}</th>
                <th>{t.actions}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={7}><SkeletonRow cols={7} /></td></tr>)
                : classes.length === 0 ? <tr><td colSpan={7}><EmptyState /></td></tr>
                : classes.map(c => (
                  <tr key={c._id}>
                    <td>
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{c.name}</p>
                        <p className="text-xs font-mono text-primary-600 dark:text-primary-400">{c.code}</p>
                      </div>
                    </td>
                    <td><span className="text-sm">{c.subject}</span></td>
                    <td>
                      {c.teacher ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center text-emerald-700 text-xs font-bold">
                            {c.teacher.name?.[0]}
                          </div>
                          <span className="text-sm">{c.teacher.name}</span>
                        </div>
                      ) : <span className="text-slate-400 text-xs">—</span>}
                    </td>
                    <td>
                      <div className="space-y-0.5">
                        {c.schedule?.slice(0, 2).map((s, i) => (
                          <p key={i} className="text-xs text-slate-500">{lang === 'vi' ? DAYS.vi[DAYS.en.indexOf(s.day)] : s.day?.slice(0,3)} {s.startTime}-{s.endTime}</p>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-primary-500 rounded-full" style={{ width: `${Math.min(100, (c.enrolled / c.capacity) * 100)}%` }} />
                        </div>
                        <span className="text-xs text-slate-500">{c.enrolled}/{c.capacity}</span>
                      </div>
                    </td>
                    <td><span className={`badge ${STATUS_BADGE[c.status]}`}>{STATUS_LABELS[lang][c.status]}</span></td>
                    <td>
                      <div className="flex gap-1">
                        {hasRole('admin', 'staff') && <button onClick={() => openEdit(c)} className="btn-icon"><PencilIcon className="w-4 h-4" /></button>}
                        {hasRole('admin') && <button onClick={() => setDeleteTarget(c)} className="btn-icon text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"><TrashIcon className="w-4 h-4" /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <Pagination {...pagination} onPageChange={fetchClasses} />
      </div>

      <SlidePanel open={panelOpen} onClose={() => setPanelOpen(false)} title={editing ? t.editClass : t.addClass}>
        <form onSubmit={handleSave} className="space-y-5">
          <div className="form-group"><label className="label">{t.className} *</label><input className="input" value={form.name} onChange={e => setField('name', e.target.value)} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group"><label className="label">{t.subject}</label><input className="input" value={form.subject} onChange={e => setField('subject', e.target.value)} /></div>
            <div className="form-group">
              <label className="label">{t.teacher}</label>
              <select className="input" value={form.teacher} onChange={e => setField('teacher', e.target.value)}>
                <option value="">{lang === 'vi' ? 'Chọn giáo viên' : 'Select teacher'}</option>
                {teachers.map(tc => <option key={tc._id} value={tc._id}>{tc.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group"><label className="label">{t.capacity}</label><input type="number" className="input" value={form.capacity} onChange={e => setField('capacity', +e.target.value)} /></div>
            <div className="form-group"><label className="label">{t.fee} (VND)</label><input type="number" className="input" value={form.fee} onChange={e => setField('fee', +e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group"><label className="label">{lang === 'vi' ? 'Ngày bắt đầu' : 'Start Date'}</label><input type="date" className="input" value={form.startDate} onChange={e => setField('startDate', e.target.value)} /></div>
            <div className="form-group"><label className="label">{lang === 'vi' ? 'Ngày kết thúc' : 'End Date'}</label><input type="date" className="input" value={form.endDate} onChange={e => setField('endDate', e.target.value)} /></div>
          </div>
          <div className="form-group"><label className="label">{t.status}</label>
            <select className="input" value={form.status} onChange={e => setField('status', e.target.value)}>
              {Object.keys(STATUS_LABELS.en).map(s => <option key={s} value={s}>{STATUS_LABELS[lang][s]}</option>)}
            </select>
          </div>
          {/* Schedule */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="label mb-0">{t.schedule}</label>
              <button type="button" onClick={addSchedule} className="btn-ghost btn-sm text-primary-600"><PlusIcon className="w-4 h-4" /></button>
            </div>
            {form.schedule.map((s, i) => (
              <div key={i} className="grid grid-cols-4 gap-2 p-3 bg-slate-50 dark:bg-dark-900/40 rounded-xl">
                <select className="input text-xs col-span-1" value={s.day} onChange={e => setSchedule(i, 'day', e.target.value)}>
                  {DAYS.en.map((d, di) => <option key={d} value={d}>{lang === 'vi' ? DAYS.vi[di] : d.slice(0,3)}</option>)}
                </select>
                <input type="time" className="input text-xs" value={s.startTime} onChange={e => setSchedule(i, 'startTime', e.target.value)} />
                <input type="time" className="input text-xs" value={s.endTime} onChange={e => setSchedule(i, 'endTime', e.target.value)} />
                <div className="flex gap-1">
                  <input className="input text-xs flex-1" placeholder={lang === 'vi' ? 'Phòng' : 'Room'} value={s.room} onChange={e => setSchedule(i, 'room', e.target.value)} />
                  {form.schedule.length > 1 && <button type="button" onClick={() => removeSchedule(i)} className="btn-icon text-red-500 w-8 h-9"><TrashIcon className="w-3.5 h-3.5" /></button>}
                </div>
              </div>
            ))}
          </div>
          <div className="form-group"><label className="label">{lang === 'vi' ? 'Mô tả' : 'Description'}</label><textarea className="input h-20 resize-none" value={form.description} onChange={e => setField('description', e.target.value)} /></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setPanelOpen(false)} className="btn-secondary flex-1">{t.cancel}</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? t.loading : t.save}</button>
          </div>
        </form>
      </SlidePanel>

      <ConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete}
        title={t.editClass} message={lang === 'vi' ? `Xóa lớp "${deleteTarget?.name}"?` : `Delete class "${deleteTarget?.name}"?`} confirmText={t.delete} />
    </div>
  );
}
