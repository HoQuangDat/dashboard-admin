import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useLang } from '../contexts/LangContext';
import { useTheme } from '../contexts/ThemeContext';
import { i18n } from '../lib/i18n';
import { EyeIcon, EyeSlashIcon, SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { user, login, loading } = useAuth();
  const { lang, toggleLang } = useLang();
  const { dark, toggleTheme } = useTheme();
  const t = i18n[lang];
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(form.email, form.password);
    if (!result.success) {
      setError(result.message);
      toast.error(result.message);
    }
  };

  const fillDemo = (role) => {
    const creds = {
      admin: { email: 'admin@center.vn', password: 'admin123' },
      staff: { email: 'staff@center.vn', password: 'staff123' },
      teacher: { email: 'teacher1@center.vn', password: 'teacher123' }
    };
    setForm(creds[role]);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-dark-900">
      {/* Left panel - branding */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-primary-700 via-primary-600 to-indigo-700 p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.05%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
              <span className="text-white font-black text-xl">EC</span>
            </div>
            <div>
              <p className="text-white font-bold text-xl">{t.centerName}</p>
              <p className="text-primary-200 text-sm">{t.centerTagline}</p>
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-white leading-tight mb-4">
            {lang === 'vi' ? 'Quản lý trung tâm\ngiáo dục hiệu quả' : 'Manage your education\ncenter efficiently'}
          </h1>
          <p className="text-primary-200 text-lg">
            {lang === 'vi' ? 'Theo dõi học sinh, lớp học, điểm danh và tài chính trong một nền tảng duy nhất.' : 'Track students, classes, attendance and finances in one unified platform.'}
          </p>
        </div>
        {/* Feature list */}
        <div className="relative z-10 space-y-3">
          {[
            { icon: '🎓', en: 'Student Management', vi: 'Quản lý học sinh' },
            { icon: '📋', en: 'Attendance Tracking', vi: 'Theo dõi điểm danh' },
            { icon: '💰', en: 'Financial Overview', vi: 'Tổng quan tài chính' },
            { icon: '📊', en: 'Analytics & Reports', vi: 'Phân tích & Báo cáo' },
          ].map(f => (
            <div key={f.icon} className="flex items-center gap-3">
              <span className="text-2xl">{f.icon}</span>
              <p className="text-white/90 text-sm font-medium">{lang === 'vi' ? f.vi : f.en}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Top controls */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3 lg:hidden">
              <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-sm">EC</span>
              </div>
              <span className="font-bold text-slate-900 dark:text-white">{t.centerName}</span>
            </div>
            <div className="flex gap-2 ml-auto">
              <button onClick={toggleLang} className="btn-ghost text-xs px-3 py-1.5 border border-slate-200 dark:border-slate-600 rounded-lg font-semibold">
                {lang === 'vi' ? 'EN' : 'VI'}
              </button>
              <button onClick={toggleTheme} className="btn-icon border border-slate-200 dark:border-slate-600">
                {dark ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">{t.loginTitle}</h2>
            <p className="text-slate-500 dark:text-slate-400">{t.loginSubtitle}</p>
          </div>

          {error && (
            <div className="mb-4 p-3.5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="form-group">
              <label className="label">{t.email}</label>
              <input
                type="email" name="email" id="login-email"
                className="input"
                placeholder="admin@center.vn"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="label">{t.password}</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  name="password" id="login-password"
                  className="input pr-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPwd ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <button type="submit" id="login-btn" disabled={loading} className="btn-primary w-full py-3 text-base">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeDasharray="30 10" />
                  </svg>
                  {t.loading}
                </span>
              ) : t.login}
            </button>
          </form>

          {/* Demo login buttons */}
          <div className="mt-6">
            <p className="text-xs text-center text-slate-400 mb-3">{lang === 'vi' ? 'Đăng nhập demo:' : 'Demo logins:'}</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { role: 'admin', label: 'Admin', color: 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 hover:bg-violet-200' },
                { role: 'staff', label: 'Staff', color: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 hover:bg-blue-200' },
                { role: 'teacher', label: lang === 'vi' ? 'Giáo Viên' : 'Teacher', color: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200' },
              ].map(b => (
                <button key={b.role} onClick={() => fillDemo(b.role)} className={`text-xs py-2 px-3 rounded-lg font-medium transition-colors cursor-pointer ${b.color}`}>
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
