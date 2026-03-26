import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { useLang } from '../contexts/LangContext';
import { i18n } from '../lib/i18n';

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmText, danger = true }) {
  const { lang } = useLang();
  const t = i18n[lang];
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative card p-6 w-full max-w-sm animate-slide-up shadow-2xl">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${danger ? 'bg-red-100 dark:bg-red-900/30' : 'bg-primary-100 dark:bg-primary-900/30'}`}>
          <ExclamationTriangleIcon className={`w-6 h-6 ${danger ? 'text-red-600 dark:text-red-400' : 'text-primary-600'}`} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">{t.cancel}</button>
          <button onClick={onConfirm} className={`flex-1 btn ${danger ? 'btn-danger' : 'btn-primary'}`}>
            {confirmText || t.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
