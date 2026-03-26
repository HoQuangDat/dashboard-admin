import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { useLang } from '../contexts/LangContext';
import { i18n } from '../lib/i18n';

export default function Pagination({ page, pages, total, limit, onPageChange }) {
  const { lang } = useLang();
  const t = i18n[lang];
  if (pages <= 1) return null;

  const visiblePages = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(pages, page + 2); i++) {
    visiblePages.push(i);
  }

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 dark:border-slate-700">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        {t.total}: <span className="font-semibold text-slate-700 dark:text-slate-200">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1}
          className="btn-icon text-xs"
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </button>
        {visiblePages[0] > 1 && (
          <>
            <button onClick={() => onPageChange(1)} className="btn-icon text-xs">1</button>
            {visiblePages[0] > 2 && <span className="text-slate-400 px-1">…</span>}
          </>
        )}
        {visiblePages.map(p => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
              p === page ? 'bg-primary-600 text-white shadow-sm' : 'btn-icon'
            }`}
          >
            {p}
          </button>
        ))}
        {visiblePages[visiblePages.length - 1] < pages && (
          <>
            {visiblePages[visiblePages.length - 1] < pages - 1 && <span className="text-slate-400 px-1">…</span>}
            <button onClick={() => onPageChange(pages)} className="btn-icon text-xs">{pages}</button>
          </>
        )}
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page === pages}
          className="btn-icon text-xs"
        >
          <ChevronRightIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
