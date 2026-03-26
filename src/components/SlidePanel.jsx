import { XMarkIcon } from '@heroicons/react/24/outline';
import { useEffect } from 'react';

export default function SlidePanel({ open, onClose, title, children, width = 'sm:w-[520px]' }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <>
      <div className="slide-panel-overlay animate-fade-in" onClick={onClose} />
      <div className={`slide-panel ${width} animate-slide-in`}>
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white dark:bg-dark-800 border-b border-slate-100 dark:border-slate-700">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="btn-icon">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </>
  );
}
