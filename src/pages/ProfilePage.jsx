import { useAuth } from '../contexts/AuthContext';
import { useLang } from '../contexts/LangContext';
import { i18n } from '../lib/i18n';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';

const ROLE_BADGE = { admin: 'badge-purple', staff: 'badge-blue', teacher: 'badge-green' };

export default function ProfilePage() {
  const { user } = useAuth();
  const { lang } = useLang();
  const t = i18n[lang];

  return (
    <div className="max-w-lg space-y-5">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.profile}</h1>
      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-primary-500/30">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user?.name}</h2>
            <p className="text-slate-500 text-sm">{user?.email}</p>
            <span className={`badge mt-1 ${ROLE_BADGE[user?.role]}`}>
              <ShieldCheckIcon className="w-3 h-3" />
              {t[user?.role] || user?.role}
            </span>
          </div>
        </div>
        <div className="space-y-3">
          {[
            { label: t.name, value: user?.name },
            { label: 'Email', value: user?.email },
            { label: t.phone, value: user?.phone || '—' },
            { label: t.role, value: t[user?.role] || user?.role },
          ].map(item => (
            <div key={item.label} className="flex justify-between py-2.5 border-b border-slate-50 dark:border-slate-700/50">
              <span className="text-sm text-slate-500">{item.label}</span>
              <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
