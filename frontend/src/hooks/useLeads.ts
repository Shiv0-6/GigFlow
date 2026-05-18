import { useState, useEffect, useCallback } from 'react';
import { leadService } from '../services/leadService';
import { Lead, LeadFilters, PaginationMeta } from '../types';
import { useDebounce } from './useDebounce';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../services/api';

export const useLeads = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const [filters, setFilters] = useState<LeadFilters>({
    status: '',
    source: '',
    search: '',
    sort: 'latest',
    page: 1,
  });

  const debouncedSearch = useDebounce(filters.search, 400);

  const fetchLeads = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await leadService.getLeads({
        ...filters,
        search: debouncedSearch,
      });
      if (res.success && res.data) {
        setLeads(res.data.leads);
        if (res.meta) setMeta(res.meta);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [filters, debouncedSearch]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const updateFilter = useCallback((key: keyof LeadFilters, value: string | number) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      // Reset to page 1 on filter change (except page itself)
      ...(key !== 'page' ? { page: 1 } : {}),
    }));
  }, []);

  const deleteLead = useCallback(async (id: string) => {
    try {
      await leadService.deleteLead(id);
      toast.success('Lead deleted');
      fetchLeads();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }, [fetchLeads]);

  const exportCSV = useCallback(async () => {
    setIsExporting(true);
    try {
      await leadService.exportCSV({ ...filters, search: debouncedSearch });
      toast.success('CSV exported successfully');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsExporting(false);
    }
  }, [filters, debouncedSearch]);

  return {
    leads,
    meta,
    isLoading,
    isExporting,
    filters,
    updateFilter,
    refetch: fetchLeads,
    deleteLead,
    exportCSV,
  };
};
