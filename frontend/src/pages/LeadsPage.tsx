import React, { useState } from 'react';
import {
  Search,
  Plus,
  Download,
  Pencil,
  Trash2,
  Users,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useLeads } from '../hooks/useLeads';
import { Lead, LeadStatus, LeadSource } from '../types';
import { LeadFormModal } from '../components/leads/LeadFormModal';
import {
  StatusBadge,
  SourceBadge,
  TableSkeleton,
  EmptyState,
  ConfirmDialog,
} from '../components/ui';
import { useAuthStore } from '../store/authStore';

export const LeadsPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const {
    leads,
    meta,
    isLoading,
    isExporting,
    filters,
    updateFilter,
    refetch,
    deleteLead,
    exportCSV,
  } = useLeads();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreate = () => { setEditingLead(null); setIsFormOpen(true); };
  const openEdit = (lead: Lead) => { setEditingLead(lead); setIsFormOpen(true); };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsDeleting(true);
    await deleteLead(deletingId);
    setDeletingId(null);
    setIsDeleting(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5 animate-fade-in">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-700" style={{ color: 'var(--text-primary)' }}>Leads</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {meta ? `${meta.total} total leads` : 'Loading…'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            disabled={isExporting}
            className="btn-secondary"
          >
            <Download size={15} />
            {isExporting ? 'Exporting…' : 'Export CSV'}
          </button>
          <button onClick={openCreate} className="btn-primary">
            <Plus size={15} />
            New Lead
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input pl-9"
              placeholder="Search by name or email…"
              value={filters.search || ''}
              onChange={(e) => updateFilter('search', e.target.value)}
            />
          </div>

          {/* Status filter */}
          <select
            className="input w-auto min-w-32"
            value={filters.status || ''}
            onChange={(e) => updateFilter('status', e.target.value)}
          >
            <option value="">All Status</option>
            {(['New', 'Contacted', 'Qualified', 'Lost'] as LeadStatus[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Source filter */}
          <select
            className="input w-auto min-w-32"
            value={filters.source || ''}
            onChange={(e) => updateFilter('source', e.target.value)}
          >
            <option value="">All Sources</option>
            {(['Website', 'Instagram', 'Referral'] as LeadSource[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Sort */}
          <select
            className="input w-auto min-w-32"
            value={filters.sort || 'latest'}
            onChange={(e) => updateFilter('sort', e.target.value)}
          >
            <option value="latest">Latest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        {/* Active filter chips */}
        {(filters.status || filters.source || filters.search) && (
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Active:</span>
            {filters.status && (
              <FilterChip label={`Status: ${filters.status}`} onRemove={() => updateFilter('status', '')} />
            )}
            {filters.source && (
              <FilterChip label={`Source: ${filters.source}`} onRemove={() => updateFilter('source', '')} />
            )}
            {filters.search && (
              <FilterChip label={`Search: "${filters.search}"`} onRemove={() => updateFilter('search', '')} />
            )}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-4"><TableSkeleton /></div>
        ) : leads.length === 0 ? (
          <EmptyState
            icon={<Users size={24} />}
            title="No leads found"
            description="Try adjusting your filters or create a new lead to get started."
            action={
              <button onClick={openCreate} className="btn-primary">
                <Plus size={15} />
                New Lead
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--bg-border)' }}>
                  {['Name', 'Email', 'Status', 'Source', 'Created', 'Actions'].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-medium"
                      style={{ color: 'var(--text-muted)', background: 'var(--bg-secondary)' }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {leads.map((lead, i) => (
                  <tr
                    key={lead._id}
                    className="transition-colors"
                    style={{
                      borderBottom: i < leads.length - 1 ? '1px solid var(--bg-border)' : undefined,
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.background = '';
                    }}
                  >
                    <td className="px-4 py-3.5">
                      <div>
                        <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{lead.name}</p>
                        {lead.company && (
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{lead.company}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>{lead.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={lead.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <SourceBadge source={lead.source} />
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric'
                        })}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(lead)}
                          className="p-1.5 rounded-lg transition-colors hover:bg-brand-500/10 hover:text-brand-400"
                          style={{ color: 'var(--text-muted)' }}
                          title="Edit"
                        >
                          <Pencil size={14} />
                        </button>
                        {user?.role === 'admin' && (
                          <button
                            onClick={() => setDeletingId(lead._id)}
                            className="p-1.5 rounded-lg transition-colors hover:bg-red-500/10 hover:text-red-400"
                            style={{ color: 'var(--text-muted)' }}
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div
            className="flex items-center justify-between px-4 py-3 border-t"
            style={{ borderColor: 'var(--bg-border)' }}
          >
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Page {meta.page} of {meta.totalPages} · {meta.total} results
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => updateFilter('page', meta.page - 1)}
                disabled={!meta.hasPrevPage}
                className="p-1.5 rounded-lg disabled:opacity-40 transition-colors hover:bg-[var(--bg-hover)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: Math.min(meta.totalPages, 5) }, (_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => updateFilter('page', page)}
                    className="w-7 h-7 rounded-lg text-xs font-medium transition-colors"
                    style={{
                      background: meta.page === page ? 'var(--brand)' : 'transparent',
                      color: meta.page === page ? 'white' : 'var(--text-secondary)',
                    }}
                  >
                    {page}
                  </button>
                );
              })}
              <button
                onClick={() => updateFilter('page', meta.page + 1)}
                disabled={!meta.hasNextPage}
                className="p-1.5 rounded-lg disabled:opacity-40 transition-colors hover:bg-[var(--bg-hover)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <LeadFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={refetch}
        lead={editingLead}
      />

      <ConfirmDialog
        isOpen={!!deletingId}
        title="Delete Lead"
        description="Are you sure you want to delete this lead? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
        isLoading={isDeleting}
      />
    </div>
  );
};

// Filter chip helper
const FilterChip: React.FC<{ label: string; onRemove: () => void }> = ({ label, onRemove }) => (
  <span
    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium cursor-pointer"
    style={{ background: 'var(--bg-border)', color: 'var(--text-secondary)' }}
    onClick={onRemove}
  >
    {label}
    <span className="hover:text-red-400 transition-colors">×</span>
  </span>
);
