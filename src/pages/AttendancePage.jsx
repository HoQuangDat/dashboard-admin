import { useState, useEffect, useCallback } from 'react';
import { ClipboardDocumentListIcon, CheckIcon } from '@heroicons/react/24/outline';
import { useLang } from '../contexts/LangContext';
import { useAuth } from '../contexts/AuthContext';
import { i18n } from '../lib/i18n';
import api from '../lib/api';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const STATUS_CFG = {
  present: { en: 'Present', vi: 'Có mặt', badge: 'badge-green', emoji: '✅' },
  absent: { en: 'Absent', vi: 'Vắng mặt', badge: 'badge-red', emoji: '❌' },
  late: { en: 'Late', vi: 'Đến muộn', badge: 'badge-yellow', emoji: '⏰' },
  excused: { en: 'Excused', vi: 'Có phép', badge: 'badge-blue', emoji: '📝' }
};

export default function AttendancePage() {
  const { lang } = useLang();
  const { hasRole } = useAuth();
  const t = i18n[lang];
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState({});
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('mark'); // 'mark' | 'history'

  useEffect(() => {
    api.get('/classes?limit=100').then(({ data }) => { if (data.success) setClasses(data.data); });
  }, []);

  useEffect(() => {
    if (!selectedClass) return;
    // Load students in class
    api.get(`/students?classId=${selectedClass}&limit=100`).then(({ data }) => {
      if (data.success) {
        setStudents(data.data);
        setRecords(Object.fromEntries(data.data.map(s => [s._id, 'present'])));
      }
    });
    // Load existing attendance for this date
    api.get(`/attendance?classId=${selectedClass}&date=${selectedDate}`).then(({ data }) => {
      if (data.success && data.data.length > 0) {
        const existing = data.data[0];
        const map = {};
        existing.records.forEach(r => { map[r.student?._id || r.student] = r.status; });
        setRecords(prev => ({ ...prev, ...map }));
      }
    });
  }, [selectedClass, selectedDate]);

  useEffect(() => {
    if (!selectedClass) return;
    api.get(`/attendance?classId=${selectedClass}&limit=20`).then(({ data }) => {
      if (data.success) setHistory(data.data);
    });
  }, [selectedClass]);

  const handleSave = async () => {
    if (!selectedClass) { toast.error(lang === 'vi' ? 'Vui lòng chọn lớp' : 'Please select a class'); return; }
    setSaving(true);
    try {
      const recList = students.map(s => ({ student: s._id, status: records[s._id] || 'absent' }));
      await api.post('/attendance', { classId: selectedClass, date: selectedDate, records: recList });
      toast.success(lang === 'vi' ? 'Điểm danh đã lưu' : 'Attendance saved');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const presentCount = Object.values(records).filter(s => s === 'present').length;
  const lateCount = Object.values(records).filter(s => s === 'late').length;
  const absentCount = Object.values(records).filter(s => s === 'absent').length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.attendance}</h1>
        <p className="text-slate-500 text-sm">{lang === 'vi' ? 'Theo dõi điểm danh từng buổi học' : 'Track attendance per class session'}</p>
      </div>

      {/* Controls */}
      <div className="card p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="form-group">
            <label className="label">{t.classes}</label>
            <select className="input" value={selectedClass} onChange={e => setSelectedClass(e.target.value)}>
              <option value="">{lang === 'vi' ? 'Chọn lớp học' : 'Select class'}</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="label">{t.date}</label>
            <input type="date" className="input" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} />
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={() => setTab('mark')}
              className={`flex-1 btn ${tab === 'mark' ? 'btn-primary' : 'btn-secondary'}`}
            >
              {t.markAttendance}
            </button>
            <button
              onClick={() => setTab('history')}
              className={`flex-1 btn ${tab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
            >
              {t.attendanceHistory}
            </button>
          </div>
        </div>
      </div>

      {tab === 'mark' && (
        <>
          {/* Status summary */}
          {selectedClass && students.length > 0 && (
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: t.present, count: presentCount, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' },
                { label: t.late, count: lateCount, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20' },
                { label: t.absent, count: absentCount, color: 'text-red-500 bg-red-50 dark:bg-red-900/20' },
              ].map(s => (
                <div key={s.label} className={`card p-4 text-center ${s.color}`}>
                  <p className="text-2xl font-bold">{s.count}</p>
                  <p className="text-xs font-medium mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Student list */}
          <div className="card overflow-hidden">
            {!selectedClass ? (
              <EmptyState icon={ClipboardDocumentListIcon} message={lang === 'vi' ? 'Chọn lớp học để bắt đầu điểm danh' : 'Select a class to start marking attendance'} />
            ) : students.length === 0 ? (
              <EmptyState message={lang === 'vi' ? 'Không có học sinh nào trong lớp' : 'No students in this class'} />
            ) : (
              <>
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {students.length} {lang === 'vi' ? 'học sinh' : 'students'}
                  </p>
                  <div className="flex gap-2">
                    <button onClick={() => setRecords(Object.fromEntries(students.map(s => [s._id, 'present'])))} className="btn-sm btn-secondary">
                      {lang === 'vi' ? 'Tất cả có mặt' : 'All Present'}
                    </button>
                  </div>
                </div>
                <div className="divide-y divide-slate-50 dark:divide-slate-700/50">
                  {students.map((s, idx) => (
                    <div key={s._id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50/50 dark:hover:bg-dark-700/30 transition-colors">
                      <span className="text-xs text-slate-400 w-6 text-center">{idx + 1}</span>
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {s.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-800 dark:text-slate-200 text-sm">{s.name}</p>
                        <p className="text-xs text-slate-400 font-mono">{s.code}</p>
                      </div>
                      <div className="flex gap-1.5">
                        {Object.entries(STATUS_CFG).map(([status, cfg]) => (
                          <button
                            key={status}
                            onClick={() => setRecords(r => ({ ...r, [s._id]: status }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                              records[s._id] === status
                                ? `${cfg.badge.replace('badge-', 'bg-').replace('badge-green', 'bg-emerald-500 text-white border-emerald-500').replace('badge-red', 'bg-red-500 text-white border-red-500').replace('badge-yellow', 'bg-amber-500 text-white border-amber-500').replace('badge-blue', 'bg-blue-500 text-white border-blue-500')} shadow-sm`
                                : 'bg-white dark:bg-dark-700 border-slate-200 dark:border-slate-600 text-slate-500 hover:border-slate-300'
                            }`}
                            title={cfg[lang]}
                          >
                            <span className="hidden sm:inline">{cfg[lang]}</span>
                            <span className="sm:hidden">{cfg.emoji}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                {hasRole('admin', 'staff', 'teacher') && (
                  <div className="p-4 border-t border-slate-100 dark:border-slate-700 flex justify-end">
                    <button onClick={handleSave} disabled={saving} className="btn-primary">
                      <CheckIcon className="w-4 h-4" /> {saving ? t.loading : (lang === 'vi' ? 'Lưu điểm danh' : 'Save Attendance')}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}

      {tab === 'history' && (
        <div className="card overflow-hidden">
          {history.length === 0 ? <EmptyState /> : (
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>{t.date}</th>
                    <th>{lang === 'vi' ? 'Lớp' : 'Class'}</th>
                    <th>{t.present}</th>
                    <th>{t.absent}</th>
                    <th>{t.late}</th>
                    <th>{lang === 'vi' ? 'Tỷ lệ' : 'Rate'}</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(h => {
                    const p = h.records.filter(r => r.status === 'present').length;
                    const a = h.records.filter(r => r.status === 'absent').length;
                    const l = h.records.filter(r => r.status === 'late').length;
                    const rate = h.records.length ? Math.round(((p + l) / h.records.length) * 100) : 0;
                    return (
                      <tr key={h._id}>
                        <td className="font-medium">{format(new Date(h.date), 'dd/MM/yyyy')}</td>
                        <td>{h.class?.name}</td>
                        <td><span className="badge badge-green">{p}</span></td>
                        <td><span className="badge badge-red">{a}</span></td>
                        <td><span className="badge badge-yellow">{l}</span></td>
                        <td>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${rate >= 80 ? 'bg-emerald-500' : rate >= 60 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${rate}%` }} />
                            </div>
                            <span className="text-xs font-semibold">{rate}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
