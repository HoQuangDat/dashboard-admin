import { useState, useEffect, useCallback } from 'react';
import { PlusIcon, CheckIcon } from '@heroicons/react/24/outline';
import { useLang } from '../contexts/LangContext';
import { useAuth } from '../contexts/AuthContext';
import { i18n } from '../lib/i18n';
import api from '../lib/api';
import SlidePanel from '../components/SlidePanel';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { SkeletonRow } from '../components/Skeleton';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '../contexts/ThemeContext';

const STATUS_BADGE = { pending: 'badge-yellow', paid: 'badge-green', overdue: 'badge-red', waived: 'badge-gray' };
const STATUS_LABELS = { en: { pending: 'Pending', paid: 'Paid', overdue: 'Overdue', waived: 'Waived' }, vi: { pending: 'Chờ nộp', paid: 'Đã nộp', overdue: 'Quá hạn', waived: 'Miễn giảm' } };
const TYPE_LABELS = { en: { tuition: 'Tuition', material: 'Material', exam: 'Exam', other: 'Other' }, vi: { tuition: 'Học phí', material: 'Tài liệu', exam: 'Thi cử', other: 'Khác' } };

function formatCurrency(n, lang) {
  return lang === 'vi'
    ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
    : `$${(n / 23000).toFixed(0)}`;
}

const INIT_FORM = { student: '', class: '', amount: '', type: 'tuition', dueDate: '', status: 'pending', method: 'cash', note: '' };

export default function FinancePage() {
  const { lang } = useLang();
  const { dark } = useTheme();
  const { hasRole } = useAuth();
  const t = i18n[lang];
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [monthlyRevenue, setMonthlyRevenue] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [summary, setSummary] = useState({ totalRevenue: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [panelOpen, setPanelOpen] = useState(false);
  const [form, setForm] = useState(INIT_FORM);
  const [saving, setSaving] = useState(false);

  const fetchPayments = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await api.get(`/payments?${params}`);
      if (data.success) { setPayments(data.data); setPagination(data.pagination); setSummary(data.summary || {}); }
    } catch { } finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { fetchPayments(1); }, [fetchPayments]);
  useEffect(() => {
    api.get('/students?limit=200').then(({ data }) => { if (data.success) setStudents(data.data); });
    api.get('/classes?limit=100').then(({ data }) => { if (data.success) setClasses(data.data); });
    api.get(`/payments/monthly-revenue?year=${new Date().getFullYear()}`).then(({ data }) => {
      if (data.success) {
        const months = Array.from({ length: 12 }, (_, i) => {
          const found = data.data.find(d => d._id.month === i + 1);
          return { month: new Date(2024, i).toLocaleString('default', { month: 'short' }), revenue: found?.revenue || 0 };
        });
        setMonthlyRevenue(months);
      }
    });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/payments', form);
      toast.success(lang === 'vi' ? 'Thêm khoản thu thành công' : 'Payment added');
      setPanelOpen(false); fetchPayments(1);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const markPaid = async (id) => {
    try {
      await api.put(`/payments/${id}`, { status: 'paid', paidDate: new Date().toISOString() });
      toast.success(lang === 'vi' ? 'Đã đánh dấu thu tiền' : 'Marked as paid');
      fetchPayments(pagination.page);
    } catch { toast.error('Failed'); }
  };

  const axisStyle = { fill: dark ? '#94a3b8' : '#64748b', fontSize: 11 };
  const gridColor = dark ? '#334155' : '#e2e8f0';
  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.finance}</h1>
          <p className="text-slate-500 text-sm">{lang === 'vi' ? 'Quản lý thu chi và học phí' : 'Manage revenue and payments'}</p>
        </div>
        {hasRole('admin', 'staff') && (
          <button onClick={() => { setForm(INIT_FORM); setPanelOpen(true); }} className="btn-primary">
            <PlusIcon className="w-5 h-5" /> {t.addPayment}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5"><p className="text-sm text-slate-500 mb-1">{lang === 'vi' ? 'Tổng doanh thu' : 'Total Revenue'}</p><p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(summary.totalRevenue || 0, lang)}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500 mb-1">{lang === 'vi' ? 'Tổng hóa đơn' : 'Total Records'}</p><p className="text-2xl font-bold text-slate-900 dark:text-white">{pagination.total}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500 mb-1">{lang === 'vi' ? 'Chờ / Quá hạn' : 'Pending / Overdue'}</p><p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{payments.filter(p => ['pending','overdue'].includes(p.status)).length}</p></div>
      </div>

      <div className="card p-6">
        <h2 className="text-base font-bold text-slate-800 dark:text-white mb-4">{lang === 'vi' ? `Doanh thu ${new Date().getFullYear()}` : `Revenue ${new Date().getFullYear()}`}</h2>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={monthlyRevenue} margin={{ top: 5, right: 10, bottom: 0, left: 10 }}>
            <defs><linearGradient id="rg2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
            <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
            <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={v => lang === 'vi' ? `${(v/1000000).toFixed(0)}M` : `$${(v/23000).toFixed(0)}`} />
            <Tooltip formatter={(v) => [formatCurrency(v, lang), lang === 'vi' ? 'Doanh thu' : 'Revenue']} contentStyle={{ backgroundColor: dark ? '#1e293b' : '#fff', border: `1px solid ${gridColor}`, borderRadius: 12, fontSize: 12 }} />
            <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="url(#rg2)" strokeWidth={2.5} dot={{ r: 3, fill: '#10b981' }} activeDot={{ r: 5 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="card p-4">
        <select className="input w-full sm:w-44" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">{t.all} {t.status}</option>
          {Object.keys(STATUS_LABELS.en).map(s => <option key={s} value={s}>{STATUS_LABELS[lang][s]}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="table-wrapper">
          <table className="table">
            <thead><tr><th>{lang === 'vi' ? 'Mã phiếu' : 'Receipt'}</th><th>{lang === 'vi' ? 'Học sinh' : 'Student'}</th><th>{lang === 'vi' ? 'Loại' : 'Type'}</th><th>{t.amount}</th><th>{t.dueDate}</th><th>{t.paymentStatus}</th><th>{t.actions}</th></tr></thead>
            <tbody>
              {loading ? Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={7}><SkeletonRow cols={7} /></td></tr>)
                : payments.length === 0 ? <tr><td colSpan={7}><EmptyState /></td></tr>
                : payments.map(p => (
                  <tr key={p._id}>
                    <td><span className="font-mono text-xs text-slate-500">{p.receiptNo}</span></td>
                    <td><div><p className="font-medium text-sm">{p.student?.name}</p><p className="text-xs font-mono text-slate-400">{p.student?.code}</p></div></td>
                    <td><span className="text-sm">{TYPE_LABELS[lang][p.type]}</span></td>
                    <td><span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(p.amount, lang)}</span></td>
                    <td><span className={`text-sm ${(new Date(p.dueDate) < new Date() && p.status !== 'paid') ? 'text-red-500 font-medium' : 'text-slate-500'}`}>{format(new Date(p.dueDate), 'dd/MM/yyyy')}</span></td>
                    <td><span className={`badge ${STATUS_BADGE[p.status]}`}>{STATUS_LABELS[lang][p.status]}</span></td>
                    <td>{p.status !== 'paid' && hasRole('admin','staff') && <button onClick={() => markPaid(p._id)} className="btn-sm btn-secondary"><CheckIcon className="w-3.5 h-3.5" /> {t.markAsPaid}</button>}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <Pagination {...pagination} onPageChange={fetchPayments} />
      </div>

      <SlidePanel open={panelOpen} onClose={() => setPanelOpen(false)} title={t.addPayment}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="form-group"><label className="label">{lang === 'vi' ? 'Học sinh' : 'Student'} *</label>
            <select className="input" value={form.student} onChange={e => f('student', e.target.value)} required>
              <option value="">{lang === 'vi' ? 'Chọn học sinh' : 'Select student'}</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group"><label className="label">{t.amount} (VND) *</label><input type="number" className="input" value={form.amount} onChange={e => f('amount', +e.target.value)} required /></div>
            <div className="form-group"><label className="label">{lang === 'vi' ? 'Loại' : 'Type'}</label>
              <select className="input" value={form.type} onChange={e => f('type', e.target.value)}>
                {Object.keys(TYPE_LABELS.en).map(tp => <option key={tp} value={tp}>{TYPE_LABELS[lang][tp]}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label className="label">{t.dueDate} *</label><input type="date" className="input" value={form.dueDate} onChange={e => f('dueDate', e.target.value)} required /></div>
          <div className="form-group"><label className="label">{t.notes}</label><textarea className="input h-20 resize-none" value={form.note} onChange={e => f('note', e.target.value)} /></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setPanelOpen(false)} className="btn-secondary flex-1">{t.cancel}</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? t.loading : t.save}</button>
          </div>
        </form>
      </SlidePanel>
    </div>
  );
}
