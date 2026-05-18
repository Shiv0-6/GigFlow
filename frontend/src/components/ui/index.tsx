import React from 'react';
import { LeadStatus, LeadSource } from '../../types';
import clsx from 'clsx';

// ─── Status Badge ─────────────────────────────────────────────────────────────

const statusConfig: Record<LeadStatus, { label: string; className: string }> = {
  New: { label: 'New', className: 'status-new' },
  Contacted: { label: 'Contacted', className: 'status-contacted' },
  Qualified: { label: 'Qualified', className: 'status-qualified' },
  Lost: { label: 'Lost', className: 'status-lost' },
};

export const StatusBadge: React.FC<{ status: LeadStatus }> = ({ status }) => {
  const cfg = statusConfig[status];
  return <span className={cfg.className}>{cfg.label}</span>;
};

// ─── Source Badge ─────────────────────────────────────────────────────────────

const sourceEmoji: Record<LeadSource, string> = {
  Website: '🌐',
  Instagram: '📱',
  Referral: '🤝',
};

export const SourceBadge: React.FC<{ source: LeadSource }> = ({ source }) => (
  <span
    className="inline-flex items-center gap-1 text-xs"
    style={{ color: 'var(--text-muted)' }}
  >
    <span>{sourceEmoji[source]}</span>
    {source}
  </span>
);

// ─── Skeleton ─────────────────────────────────────────────────────────────────

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={clsx('skeleton', className)} />
);

export const TableSkeleton: React.FC = () => (
  <div className="space-y-3">
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="flex items-center gap-4 p-4 card">
        <Skeleton className="w-8 h-8 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-1/4" />
          <Skeleton className="h-3 w-1/3" />
        </div>
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
    ))}
  </div>
);

// ─── Empty State ──────────────────────────────────────────────────────────────

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    {icon && (
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: 'var(--bg-border)', color: 'var(--text-muted)' }}
      >
        {icon}
      </div>
    )}
    <h3 className="text-base font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
      {title}
    </h3>
    {description && (
      <p className="text-sm mb-4 max-w-xs" style={{ color: 'var(--text-muted)' }}>
        {description}
      </p>
    )}
    {action}
  </div>
);

// ─── Stat Card ────────────────────────────────────────────────────────────────

export const StatCard: React.FC<{
  label: string;
  value: number | string;
  icon?: React.ReactNode;
  color?: string;
  loading?: boolean;
}> = ({ label, value, icon, color = 'var(--brand)', loading = false }) => (
  <div className="card p-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-muted)' }}>
          {label}
        </p>
        {loading ? (
          <Skeleton className="h-7 w-16" />
        ) : (
          <p className="text-2xl font-display font-700" style={{ color: 'var(--text-primary)' }}>
            {value}
          </p>
        )}
      </div>
      {icon && (
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}18`, color }}
        >
          {icon}
        </div>
      )}
    </div>
  </div>
);

// ─── Confirm Dialog ───────────────────────────────────────────────────────────

export const ConfirmDialog: React.FC<{
  isOpen: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}> = ({ isOpen, title, description, onConfirm, onCancel, isLoading }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
      <div className="card p-6 w-full max-w-sm relative z-10 animate-slide-up">
        <h2 className="text-base font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>{title}</h2>
        <p className="text-sm mb-5" style={{ color: 'var(--text-muted)' }}>{description}</p>
        <div className="flex gap-3 justify-end">
          <button className="btn-secondary" onClick={onCancel} disabled={isLoading}>Cancel</button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};
