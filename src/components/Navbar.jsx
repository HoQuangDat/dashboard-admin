import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bars3Icon, SunIcon, MoonIcon, BellIcon,
  ChevronDownIcon, UserCircleIcon, ArrowRightOnRectangleIcon,
  LanguageIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLang } from '../contexts/LangContext';
import { i18n } from '../lib/i18n';
import api from '../lib/api';

const ROLE_COLORS = {
  admin: 'badge-purple',
  staff: 'badge-blue',
  teacher: 'badge-green'
};

export default function Navbar({ onMenuToggle, sidebarCollapsed }) {
  const { user, logout } = useAuth();
  const { dark, toggleTheme } = useTheme();
  const { lang, toggleLang } = useLang();
  const t = i18n[lang];
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const dropRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropdownOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    api.get('/notifications').then(({ data }) => {
      if (data.success) {
        setNotifications(data.data.slice(0, 5));
        setUnread(data.unreadCount || 0);
      }
    }).catch(() => {});
  }, []);

  const handleMarkRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    setNotifications(n => n.map(x => x._id === id ? { ...x, readByMe: true } : x));
    setUnread(u => Math.max(0, u - 1));
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const notifType = { info: 'text-blue-500', warning: 'text-amber-500', error: 'text-red-500', success: 'text-emerald-500' };

  return (
    <header className="sticky top-0 z-10 flex items-center gap-3 px-4 sm:px-6 h-16 bg-white/80 dark:bg-dark-800/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-700">
      {/* Menu toggle */}
      <button onClick={onMenuToggle} className="btn-icon lg:hidden">
        <Bars3Icon className="w-5 h-5" />
      </button>
      <button onClick={onMenuToggle} className="btn-icon hidden lg:flex">
        <Bars3Icon className="w-5 h-5" />
      </button>

      <div className="flex-1" />

      <div className="flex items-center gap-1">
        {/* Language toggle */}
        <button onClick={toggleLang} className="btn-icon text-xs font-bold" title="Toggle Language">
          <span className="text-xs font-bold">{lang === 'vi' ? 'EN' : 'VI'}</span>
        </button>

        {/* Theme toggle */}
        <button onClick={toggleTheme} className="btn-icon" title={dark ? t.lightMode : t.darkMode}>
          {dark ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button onClick={() => setNotifOpen(o => !o)} className="btn-icon relative">
            <BellIcon className="w-5 h-5" />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="dropdown w-80 animate-fade-in">
              <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">{t.notifications}</span>
                {unread > 0 && <span className="badge badge-blue">{unread} {lang === 'vi' ? 'chưa đọc' : 'unread'}</span>}
              </div>
              {notifications.length === 0 ? (
                <p className="px-4 py-6 text-center text-sm text-slate-400">{t.noData}</p>
              ) : (
                notifications.map(n => (
                  <div
                    key={n._id}
                    onClick={() => handleMarkRead(n._id)}
                    className={`dropdown-item flex-col items-start gap-1 cursor-pointer ${!n.readByMe && n.readBy?.length === 0 ? 'bg-primary-50/50 dark:bg-primary-900/10' : ''}`}
                  >
                    <div className="flex items-center gap-2 w-full">
                      <span className={`w-2 h-2 rounded-full flex-shrink-0 bg-current ${notifType[n.type]}`} />
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 flex-1">{lang === 'vi' && n.titleVi ? n.titleVi : n.title}</p>
                    </div>
                    <p className="text-xs text-slate-400 pl-4 line-clamp-2">{lang === 'vi' && n.messageVi ? n.messageVi : n.message}</p>
                  </div>
                ))
              )}
              <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-700">
                <button onClick={() => { navigate('/notifications'); setNotifOpen(false); }} className="text-xs text-primary-600 dark:text-primary-400 hover:underline font-medium">
                  {lang === 'vi' ? 'Xem tất cả' : 'View all'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User dropdown */}
        <div className="relative" ref={dropRef}>
          <button
            onClick={() => setDropdownOpen(o => !o)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-700 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-tight">{user?.name}</p>
              <span className={`badge text-[10px] ${ROLE_COLORS[user?.role] || 'badge-gray'}`}>{t[user?.role] || user?.role}</span>
            </div>
            <ChevronDownIcon className={`w-4 h-4 text-slate-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          {dropdownOpen && (
            <div className="dropdown animate-fade-in">
              <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-700">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user?.name}</p>
                <p className="text-xs text-slate-400">{user?.email}</p>
              </div>
              <button onClick={() => { navigate('/profile'); setDropdownOpen(false); }} className="dropdown-item w-full">
                <UserCircleIcon className="w-4 h-4" /> {t.profile}
              </button>
              <button onClick={handleLogout} className="dropdown-item w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10">
                <ArrowRightOnRectangleIcon className="w-4 h-4" /> {t.logout}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
