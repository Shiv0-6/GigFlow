import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import { Lead, CreateLeadDto, LeadStatus, LeadSource } from '../../types';
import { leadService } from '../../services/leadService';
import { getErrorMessage } from '../../services/api';
import toast from 'react-hot-toast';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional().or(z.literal('')),
  company: z.string().optional().or(z.literal('')),
  status: z.enum(['New', 'Contacted', 'Qualified', 'Lost']).default('New'),
  source: z.enum(['Website', 'Instagram', 'Referral']),
  notes: z.string().max(1000).optional().or(z.literal('')),
});

type FormData = z.infer<typeof schema>;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  lead?: Lead | null;
}

export const LeadFormModal: React.FC<Props> = ({ isOpen, onClose, onSuccess, lead }) => {
  const isEditing = !!lead;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'New', source: 'Website' },
  });

  useEffect(() => {
    if (lead) {
      reset({
        name: lead.name,
        email: lead.email,
        phone: lead.phone || '',
        company: lead.company || '',
        status: lead.status,
        source: lead.source,
        notes: lead.notes || '',
      });
    } else {
      reset({ status: 'New', source: 'Website' });
    }
  }, [lead, reset]);

  if (!isOpen) return null;

  const onSubmit = async (data: FormData) => {
    try {
      const dto: CreateLeadDto = {
        ...data,
        phone: data.phone || undefined,
        company: data.company || undefined,
        notes: data.notes || undefined,
      };

      if (isEditing && lead) {
        await leadService.updateLead(lead._id, dto);
        toast.success('Lead updated');
      } else {
        await leadService.createLead(dto);
        toast.success('Lead created');
      }

      onSuccess();
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="card w-full max-w-lg relative z-10 animate-slide-up overflow-y-auto max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: 'var(--bg-border)' }}>
          <h2 className="font-display text-lg font-700" style={{ color: 'var(--text-primary)' }}>
            {isEditing ? 'Edit Lead' : 'New Lead'}
          </h2>
          <button onClick={onClose} style={{ color: 'var(--text-muted)' }} className="hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="label">Full Name *</label>
              <input {...register('name')} className="input" placeholder="John Smith" />
              {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="label">Email *</label>
              <input {...register('email')} type="email" className="input" placeholder="john@company.com" />
              {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="label">Phone</label>
              <input {...register('phone')} className="input" placeholder="+91 98765 43210" />
              {errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone.message}</p>}
            </div>

            <div className="col-span-2 sm:col-span-1">
              <label className="label">Company</label>
              <input {...register('company')} className="input" placeholder="Acme Inc." />
            </div>

            <div>
              <label className="label">Status *</label>
              <select {...register('status')} className="input">
                {(['New', 'Contacted', 'Qualified', 'Lost'] as LeadStatus[]).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Source *</label>
              <select {...register('source')} className="input">
                {(['Website', 'Instagram', 'Referral'] as LeadSource[]).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {errors.source && <p className="mt-1 text-xs text-red-400">{errors.source.message}</p>}
            </div>

            <div className="col-span-2">
              <label className="label">Notes</label>
              <textarea
                {...register('notes')}
                className="input resize-none"
                rows={3}
                placeholder="Any additional notes..."
              />
              {errors.notes && <p className="mt-1 text-xs text-red-400">{errors.notes.message}</p>}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center">
              {isSubmitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
