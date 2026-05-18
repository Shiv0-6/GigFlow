import React, { useEffect, useState } from 'react';
import { Users, TrendingUp, Target, XCircle, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { leadService } from '../services/leadService';
import { LeadStats } from '../types';
import { StatCard } from '../components/ui';
import { useAuthStore } from '../store/authStore';
import { getErrorMessage } from '../services/api';
import toast from 'react-hot-toast';

export const DashboardPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await leadService.getStats();
        if (res.success && res.data) {
          setStats(res.data.stats);
        }
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-700" style={{ color: 'var(--text-primary)' }}>
            {greeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Here's what's happening with your leads today.
          </p>
        </div>
        <button onClick={() => navigate('/leads')} className="btn-primary">
          <Plus size={15} />
          New Lead
        </button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Leads"
          value={stats?.total ?? 0}
          icon={<Users size={18} />}
          color="#14b8a6"
          loading={isLoading}
        />
        <StatCard
          label="Qualified"
          value={stats?.byStatus?.Qualified ?? 0}
          icon={<Target size={18} />}
          color="#22c55e"
          loading={isLoading}
        />
        <StatCard
          label="Contacted"
          value={stats?.byStatus?.Contacted ?? 0}
          icon={<TrendingUp size={18} />}
          color="#f59e0b"
          loading={isLoading}
        />
        <StatCard
          label="Lost"
          value={stats?.byStatus?.Lost ?? 0}
          icon={<XCircle size={18} />}
          color="#ef4444"
          loading={isLoading}
        />
      </div>

      {/* Source breakdown & Status breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* By Source */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
            Leads by Source
          </h2>
          {isLoading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="flex items-center gap-3">
                  <div className="skeleton h-3 w-20 rounded" />
                  <div className="flex-1 skeleton h-2 rounded-full" />
                  <div className="skeleton h-3 w-8 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {(['Website', 'Instagram', 'Referral'] as const).map((source) => {
                const count = stats?.bySource?.[source] ?? 0;
                const pct = stats?.total ? Math.round((count / stats.total) * 100) : 0;
                const colors: Record<string, string> = {
                  Website: '#14b8a6',
                  Instagram: '#a855f7',
                  Referral: '#f59e0b',
                };
                return (
                  <div key={source} className="flex items-center gap-3">
                    <span className="text-xs w-20 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                      {source}
                    </span>
                    <div className="flex-1 rounded-full h-2" style={{ background: 'var(--bg-border)' }}>
                      <div
                        className="h-2 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: colors[source] }}
                      />
                    </div>
                    <span className="text-xs w-8 text-right font-mono" style={{ color: 'var(--text-muted)' }}>
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* By Status */}
        <div className="card p-5">
          <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
            Pipeline Overview
          </h2>
          {isLoading ? (
            <div className="space-y-3">
              {[1,2,3,4].map(i => (
                <div key={i} className="flex items-center gap-3">
                  <div className="skeleton h-3 w-20 rounded" />
                  <div className="flex-1 skeleton h-2 rounded-full" />
                  <div className="skeleton h-3 w-8 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {(['New', 'Contacted', 'Qualified', 'Lost'] as const).map((status) => {
                const count = stats?.byStatus?.[status] ?? 0;
                const pct = stats?.total ? Math.round((count / stats.total) * 100) : 0;
                const colors: Record<string, string> = {
                  New: '#3b82f6',
                  Contacted: '#f59e0b',
                  Qualified: '#22c55e',
                  Lost: '#ef4444',
                };
                return (
                  <div key={status} className="flex items-center gap-3">
                    <span className="text-xs w-20 shrink-0" style={{ color: 'var(--text-secondary)' }}>
                      {status}
                    </span>
                    <div className="flex-1 rounded-full h-2" style={{ background: 'var(--bg-border)' }}>
                      <div
                        className="h-2 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, background: colors[status] }}
                      />
                    </div>
                    <span className="text-xs w-8 text-right font-mono" style={{ color: 'var(--text-muted)' }}>
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="card p-5">
        <h2 className="text-sm font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <button onClick={() => navigate('/leads')} className="btn-secondary">
            <Users size={15} />
            View all leads
          </button>
          <button onClick={() => navigate('/leads')} className="btn-secondary">
            <Plus size={15} />
            Add new lead
          </button>
        </div>
      </div>
    </div>
  );
};
