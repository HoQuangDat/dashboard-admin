import { useState, useEffect, useCallback } from 'react';
import { MagnifyingGlassIcon, AcademicCapIcon } from '@heroicons/react/24/outline';
import { useLang } from '../contexts/LangContext';
import { i18n } from '../lib/i18n';
import api from '../lib/api';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { SkeletonCard } from '../components/Skeleton';

export default function TeachersPage() {
  const { lang } = useLang();
  const t = i18n[lang];
  const [teachers, setTeachers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchTeachers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12 });
      if (search) params.set('search', search);
      const { data } = await api.get(`/teachers?${params}`);
      if (data.success) { setTeachers(data.data); setPagination(data.pagination); }
    } catch { } finally { setLoading(false); }
  }, [search]);

  useEffect(() => { fetchTeachers(1); }, [fetchTeachers]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.teachers}</h1>
        <p className="text-slate-500 text-sm">{pagination.total} {lang === 'vi' ? 'giáo viên' : 'teachers'}</p>
      </div>

      <div className="card p-4">
        <div className="relative max-w-sm">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" className="input pl-9" placeholder={lang === 'vi' ? 'Tìm giáo viên...' : 'Search teachers...'} value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : teachers.length === 0 ? (
        <div className="card"><EmptyState icon={AcademicCapIcon} /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {teachers.map(tc => (
            <div key={tc._id} className="card-hover p-5">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white text-2xl font-bold mb-3 shadow-lg shadow-emerald-500/30">
                  {tc.name[0]}
                </div>
                <h3 className="font-bold text-slate-800 dark:text-slate-200 mb-0.5">{tc.name}</h3>
                <p className="text-xs text-slate-400 mb-3">{tc.email}</p>
                <div className="flex items-center gap-3 text-sm">
                  <div className="flex flex-col items-center">
                    <span className="font-bold text-primary-600 dark:text-primary-400 text-lg">{tc.classCount || 0}</span>
                    <span className="text-xs text-slate-400">{lang === 'vi' ? 'Lớp' : 'Classes'}</span>
                  </div>
                  <div className="w-px h-8 bg-slate-100 dark:bg-slate-700" />
                  <div className="flex flex-col items-center">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 text-lg">{tc.phone ? '📞' : '—'}</span>
                    <span className="text-xs text-slate-400">{tc.phone || '—'}</span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 w-full">
                  <span className="badge badge-green w-full justify-center">{lang === 'vi' ? 'Giáo Viên' : 'Teacher'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination {...pagination} onPageChange={fetchTeachers} />
    </div>
  );
}
