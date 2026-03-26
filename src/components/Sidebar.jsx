import { NavLink, useLocation } from 'react-router-dom';
import {
  HomeIcon, UsersIcon, AcademicCapIcon, UserGroupIcon,
  ClipboardDocumentListIcon, CurrencyDollarIcon, BellIcon,
  ChevronLeftIcon, ChevronRightIcon, Cog6ToothIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { useLang } from '../contexts/LangContext';
import { i18n } from '../lib/i18n';
import clsx from 'clsx';

const NAV_ITEMS = [
  { key: 'dashboard', to: '/', icon: HomeIcon, roles: ['admin', 'staff', 'teacher'] },
  { key: 'students', to: '/students', icon: UsersIcon, roles: ['admin', 'staff'] },
  { key: 'classes', to: '/classes', icon: AcademicCapIcon, roles: ['admin', 'staff', 'teacher'] },
  { key: 'teachers', to: '/teachers', icon: UserGroupIcon, roles: ['admin'] },
  { key: 'attendance', to: '/attendance', icon: ClipboardDocumentListIcon, roles: ['admin', 'staff', 'teacher'] },
  { key: 'finance', to: '/finance', icon: CurrencyDollarIcon, roles: ['admin', 'staff'] },
  { key: 'notifications', to: '/notifications', icon: BellIcon, roles: ['admin', 'staff', 'teacher'] },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { user, hasRole } = useAuth();
  const { lang } = useLang();
  const t = i18n[lang];
  const location = useLocation();

  return (
    <>
      {/* Mobile overlay */}
      {!collapsed && (
        <div className="fixed inset-0 z-20 bg-black/30 lg:hidden" onClick={onToggle} />
      )}

      <aside className={clsx(
        'fixed left-0 top-0 z-30 h-screen flex flex-col transition-all duration-300 ease-out',
        'bg-white dark:bg-dark-800 border-r border-slate-100 dark:border-slate-700',
        collapsed ? 'w-[70px]' : 'w-[260px]'
      )}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-100 dark:border-slate-700">
          <div className="flex-shrink-0 w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30">
            <span className="text-white font-bold text-sm">EC</span>
          </div>
          {!collapsed && (
            <div className="animate-fade-in overflow-hidden">
              <p className="font-bold text-slate-900 dark:text-white text-sm leading-tight">{t.centerName}</p>
              <p className="text-xs text-slate-400 leading-tight truncate">{t.centerTagline}</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.filter(item => item.roles.includes(user?.role)).map(({ key, to, icon: Icon }) => {
            const isActive = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
            return (
              <NavLink
                key={key}
                to={to}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-primary-600 text-white shadow-sm shadow-primary-600/30'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-700 hover:text-slate-900 dark:hover:text-slate-200'
                )}
                title={collapsed ? t[key] : undefined}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && <span className="truncate animate-fade-in">{t[key]}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* User & Toggle */}
        <div className="border-t border-slate-100 dark:border-slate-700 p-3">
          {!collapsed && (
            <div className="flex items-center gap-3 px-2 py-1.5 mb-2 animate-fade-in">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{user?.name}</p>
                <p className="text-xs text-slate-400 capitalize">{t[user?.role] || user?.role}</p>
              </div>
            </div>
          )}
          <button
            onClick={onToggle}
            className="w-full flex items-center justify-center p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-700 hover:text-slate-600 transition-all"
          >
            {collapsed
              ? <ChevronRightIcon className="w-4 h-4" />
              : <ChevronLeftIcon className="w-4 h-4" />
            }
          </button>
        </div>
      </aside>
    </>
  );
}
