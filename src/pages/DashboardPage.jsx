import { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, AreaChart, Area
} from 'recharts';
import {
  UsersIcon, AcademicCapIcon, CurrencyDollarIcon, ChartBarIcon,
  ArrowUpIcon, ArrowDownIcon, ExclamationCircleIcon, CheckCircleIcon
} from '@heroicons/react/24/outline';
import { useLang } from '../contexts/LangContext';
import { useTheme } from '../contexts/ThemeContext';
import { i18n } from '../lib/i18n';
import api from '../lib/api';
import { SkeletonCard } from '../components/Skeleton';

function formatCurrency(amount, lang) {
  if (lang === 'vi') return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(amount / 23000);
}

function StatCard({ icon: Icon, label, value, sub, trend, color, bg }) {
  const positive = trend > 0;
  return (
    <div className="stat-card animate-slide-up">
      <div className={`stat-icon ${bg}`}>
        <Icon className={`w-6 h-6 ${color}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">{label}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        {trend !== undefined && (
          <div className={`flex items-center gap-1 mt-1.5 text-xs font-medium ${positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
            {positive ? <ArrowUpIcon className="w-3 h-3" /> : <ArrowDownIcon className="w-3 h-3" />}
            <span>{Math.abs(trend)}% vs last month</span>
          </div>
        )}
      </div>
    </div>
  );
}

const CHART_COLORS = { revenue: '#6366f1', students: '#34d399', sessions: '#fb923c' };

export default function DashboardPage() {
  const { lang } = useLang();
  const { dark } = useTheme();
  const t = i18n[lang];
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then(({ data }) => {
      if (data.success) setStats(data.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const kpis = stats?.kpis || {};
  const revenueTrend = kpis.lastMonthRevenue > 0
    ? Math.round(((kpis.monthlyRevenue - kpis.lastMonthRevenue) / kpis.lastMonthRevenue) * 100)
    : 0;

  const axisStyle = { fill: dark ? '#94a3b8' : '#64748b', fontSize: 11 };
  const gridColor = dark ? '#334155' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: dark ? '#1e293b' : '#fff',
    border: `1px solid ${dark ? '#334155' : '#e2e8f0'}`,
    borderRadius: 12, fontSize: 12,
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="card p-3 shadow-xl">
        <p className="text-xs font-semibold text-slate-500 mb-2">{label}</p>
        {payload.map(p => (
          <div key={p.dataKey} className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="text-slate-600 dark:text-slate-300">{p.name}:</span>
            <span className="font-semibold text-slate-800 dark:text-white">
              {p.dataKey === 'revenue' ? formatCurrency(p.value, lang) : p.value}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.dashboard}</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          {lang === 'vi' ? 'Tổng quan hoạt động trung tâm' : 'Overview of center activities'}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />) : (
          <>
            <StatCard
              icon={UsersIcon} label={t.activeStudents}
              value={kpis.activeStudents || 0} sub={`${lang === 'vi' ? 'Tổng' : 'Total'}: ${kpis.totalStudents || 0}`}
              color="text-primary-600 dark:text-primary-400" bg="bg-primary-50 dark:bg-primary-900/30"
            />
            <StatCard
              icon={AcademicCapIcon} label={t.activeClasses}
              value={kpis.activeClasses || 0} sub={`${lang === 'vi' ? 'Tổng' : 'Total'}: ${kpis.totalClasses || 0}`}
              color="text-emerald-600 dark:text-emerald-400" bg="bg-emerald-50 dark:bg-emerald-900/30"
            />
            <StatCard
              icon={CurrencyDollarIcon} label={t.monthlyRevenue}
              value={formatCurrency(kpis.monthlyRevenue || 0, lang)}
              trend={revenueTrend}
              color="text-amber-600 dark:text-amber-400" bg="bg-amber-50 dark:bg-amber-900/30"
            />
            <StatCard
              icon={ChartBarIcon} label={t.attendanceRate}
              value={`${kpis.attendanceRate || 0}%`}
              sub={kpis.overdueCount ? `⚠ ${kpis.overdueCount} ${lang === 'vi' ? 'học phí quá hạn' : 'overdue payments'}` : undefined}
              color={kpis.attendanceRate >= 80 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}
              bg={kpis.attendanceRate >= 80 ? 'bg-emerald-50 dark:bg-emerald-900/30' : 'bg-red-50 dark:bg-red-900/30'}
            />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Revenue chart */}
        <div className="xl:col-span-2 card p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">{t.revenueChart}</h2>
          <p className="text-xs text-slate-400 mb-5">{lang === 'vi' ? '6 tháng gần nhất' : 'Last 6 months'}</p>
          {loading ? <div className="skeleton h-64 rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={stats?.monthlyStats || []} margin={{ top: 5, right: 10, bottom: 0, left: 10 }}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" tick={axisStyle} axisLine={false} tickLine={false} />
                <YAxis tick={axisStyle} axisLine={false} tickLine={false} tickFormatter={v => lang === 'vi' ? `${(v/1000000).toFixed(0)}M` : `$${(v/23000).toFixed(0)}`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" name={t.revenue} stroke="#6366f1" fill="url(#revenueGrad)" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Student + Sessions bar chart */}
        <div className="card p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">{t.studentChart}</h2>
          <p className="text-xs text-slate-400 mb-5">{lang === 'vi' ? '6 tháng gần nhất' : 'Last 6 months'}</p>
          {loading ? <div className="skeleton h-64 rounded-xl" /> : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats?.monthlyStats || []} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="month" tick={{ ...axisStyle, fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="newStudents" name={lang === 'vi' ? 'Học sinh mới' : 'New Students'} fill="#34d399" radius={[4, 4, 0, 0]} />
                <Bar dataKey="sessions" name={lang === 'vi' ? 'Buổi học' : 'Sessions'} fill="#fb923c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Quick alerts */}
      {!loading && (kpis.overdueCount > 0 || kpis.attendanceRate < 70) && (
        <div className="card p-5">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3">
            {lang === 'vi' ? '⚠ Cần chú ý' : '⚠ Attention Required'}
          </h3>
          <div className="space-y-2">
            {kpis.overdueCount > 0 && (
              <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-100 dark:border-amber-800">
                <ExclamationCircleIcon className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  {lang === 'vi'
                    ? `${kpis.overdueCount} học sinh có học phí quá hạn`
                    : `${kpis.overdueCount} students have overdue payments`}
                </p>
              </div>
            )}
            {kpis.attendanceRate < 70 && (
              <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-100 dark:border-red-800">
                <ExclamationCircleIcon className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                <p className="text-sm text-red-700 dark:text-red-300">
                  {lang === 'vi'
                    ? `Tỷ lệ điểm danh thấp: ${kpis.attendanceRate}%`
                    : `Low attendance rate: ${kpis.attendanceRate}%`}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
