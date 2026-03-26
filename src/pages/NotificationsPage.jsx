import { useState, useEffect } from 'react';
import { BellIcon, CheckIcon } from '@heroicons/react/24/outline';
import { useLang } from '../contexts/LangContext';
import { i18n } from '../lib/i18n';
import api from '../lib/api';
import EmptyState from '../components/EmptyState';
import { format } from 'date-fns';

const TYPE_COLORS = { info: 'bg-blue-500', warning: 'bg-amber-500', error: 'bg-red-500', success: 'bg-emerald-500' };
const TYPE_BG = { info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800', warning: 'bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800', error: 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800', success: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-100 dark:border-emerald-800' };

export default function NotificationsPage() {
  const { lang } = useLang();
  const t = i18n[lang];
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications?limit=50');
      if (data.success) { setNotifications(data.data); setUnread(data.unreadCount || 0); }
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`).catch(() => {});
    setNotifications(n => n.map(x => x._id === id ? { ...x, _read: true } : x));
    setUnread(u => Math.max(0, u - 1));
  };

  const markAllRead = async () => {
    await api.put('/notifications/read-all').catch(() => {});
    setNotifications(n => n.map(x => ({ ...x, _read: true })));
    setUnread(0);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.notifications}</h1>
          <p className="text-slate-500 text-sm">{unread} {lang === 'vi' ? 'chưa đọc' : 'unread'}</p>
        </div>
        {unread > 0 && (
          <button onClick={markAllRead} className="btn-secondary btn-sm">
            <CheckIcon className="w-4 h-4" /> {lang === 'vi' ? 'Đọc tất cả' : 'Mark all read'}
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="card p-4 skeleton h-20 rounded-2xl" />)}</div>
      ) : notifications.length === 0 ? (
        <div className="card"><EmptyState icon={BellIcon} message={lang === 'vi' ? 'Không có thông báo nào' : 'No notifications'} /></div>
      ) : (
        <div className="space-y-3">
          {notifications.map(n => {
            const isRead = n._read || (n.readBy && n.readBy.length > 0);
            return (
              <div key={n._id} onClick={() => markRead(n._id)} className={`card p-4 border cursor-pointer hover:shadow-md transition-all duration-200 ${TYPE_BG[n.type]} ${!isRead ? 'ring-1 ring-primary-500/20' : ''}`}>
                <div className="flex items-start gap-3">
                  <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1.5 ${TYPE_COLORS[n.type]} ${isRead ? 'opacity-30' : ''}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className={`text-sm font-semibold ${isRead ? 'text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                        {lang === 'vi' && n.titleVi ? n.titleVi : n.title}
                      </h3>
                      <span className="text-xs text-slate-400 flex-shrink-0">{format(new Date(n.createdAt), 'dd/MM HH:mm')}</span>
                    </div>
                    <p className={`text-sm mt-1 ${isRead ? 'text-slate-400' : 'text-slate-600 dark:text-slate-300'}`}>
                      {lang === 'vi' && n.messageVi ? n.messageVi : n.message}
                    </p>
                    {!isRead && <span className="badge badge-blue mt-2">{lang === 'vi' ? 'Chưa đọc' : 'Unread'}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
