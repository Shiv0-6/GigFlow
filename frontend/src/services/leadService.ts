import { api } from './api';
import { ApiResponse, Lead, LeadFilters, CreateLeadDto, UpdateLeadDto, LeadStats } from '../types';

export const leadService = {
  getLeads: async (filters: LeadFilters = {}): Promise<ApiResponse<{ leads: Lead[] }>> => {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.source) params.set('source', filters.source);
    if (filters.search) params.set('search', filters.search);
    if (filters.sort) params.set('sort', filters.sort);
    if (filters.page) params.set('page', String(filters.page));
    params.set('limit', '10');

    const res = await api.get<ApiResponse<{ leads: Lead[] }>>(`/leads?${params.toString()}`);
    return res.data;
  },

  getLead: async (id: string): Promise<ApiResponse<{ lead: Lead }>> => {
    const res = await api.get<ApiResponse<{ lead: Lead }>>(`/leads/${id}`);
    return res.data;
  },

  createLead: async (data: CreateLeadDto): Promise<ApiResponse<{ lead: Lead }>> => {
    const res = await api.post<ApiResponse<{ lead: Lead }>>('/leads', data);
    return res.data;
  },

  updateLead: async (id: string, data: UpdateLeadDto): Promise<ApiResponse<{ lead: Lead }>> => {
    const res = await api.put<ApiResponse<{ lead: Lead }>>(`/leads/${id}`, data);
    return res.data;
  },

  deleteLead: async (id: string): Promise<ApiResponse<null>> => {
    const res = await api.delete<ApiResponse<null>>(`/leads/${id}`);
    return res.data;
  },

  getStats: async (): Promise<ApiResponse<{ stats: LeadStats }>> => {
    const res = await api.get<ApiResponse<{ stats: LeadStats }>>('/leads/stats');
    return res.data;
  },

  exportCSV: async (filters: LeadFilters = {}): Promise<void> => {
    const params = new URLSearchParams();
    if (filters.status) params.set('status', filters.status);
    if (filters.source) params.set('source', filters.source);
    if (filters.search) params.set('search', filters.search);
    if (filters.sort) params.set('sort', filters.sort);

    const res = await api.get(`/leads/export?${params.toString()}`, {
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `leads-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
