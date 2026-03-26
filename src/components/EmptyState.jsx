import { useLang } from '../contexts/LangContext';
import { i18n } from '../lib/i18n';
import { InboxIcon } from '@heroicons/react/24/outline';

export function EmptyState({ message, icon: Icon = InboxIcon, action }) {
  const { lang } = useLang();
  const t = i18n[lang];
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 bg-slate-100 dark:bg-dark-700 rounded-2xl flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-slate-400" />
      </div>
      <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{message || t.noData}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export default EmptyState;
