import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Building2, Globe, FileText, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import toast from 'react-hot-toast';

const organizationSchema = z.object({
  name: z.string().min(2, 'Organization name is required'),
  short_name: z.string().min(2, 'Short name is required').max(10),
  registration_number: z.string().min(1, 'Registration number is required'),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  description: z.string().max(500).optional(),
  is_active: z.boolean().default(true),
});

type OrganizationFormValues = z.infer<typeof organizationSchema>;

interface OrganizationFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: OrganizationFormValues) => void;
}

export function OrganizationForm({ isOpen, onClose, initialData, onSubmit }: OrganizationFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<OrganizationFormValues>({
    resolver: zodResolver(organizationSchema) as any,
    defaultValues: initialData || { is_active: true }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ is_active: true, name: '', short_name: '', registration_number: '', website: '', description: '' });
    }
  }, [isOpen, initialData, reset]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <h3 className="text-lg font-bold">
                {initialData ? 'Update Organization' : 'Configure New Organization'}
              </h3>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Org Full Name *</label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('name')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-medium" placeholder="Acme Corporation" />
                  </div>
                  {errors.name && <p className="text-[10px] text-danger mt-1 font-bold">{errors.name.message}</p>}
                </div>

                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Short Name *</label>
                  <input {...register('short_name')} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-bold tracking-wider" placeholder="ACME" />
                  {errors.short_name && <p className="text-[10px] text-danger mt-1 font-bold">{errors.short_name.message}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Registration No. *</label>
                <div className="relative">
                  <FileText className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input {...register('registration_number')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm" placeholder="CERT-123-45678" />
                </div>
                {errors.registration_number && <p className="text-[10px] text-danger mt-1 font-bold">{errors.registration_number.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Corporate Website</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input {...register('website')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm" placeholder="https://www.acme.com" />
                </div>
                {errors.website && <p className="text-[10px] text-danger mt-1 font-bold">{errors.website.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Brief Description</label>
                <textarea {...register('description')} rows={3} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm resize-none" placeholder="Primary logistics and distribution entity..." />
              </div>

              <div className="flex items-center gap-3 p-4 bg-primary/5 dark:bg-primary/10 rounded-2xl border border-primary/10">
                <div className="flex-1">
                  <h4 className="text-sm font-bold">Active Operation</h4>
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Manage system-wide access for this entity</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" {...register('is_active')} className="sr-only peer" />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </form>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50 dark:bg-slate-800/50">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                onClick={handleSubmit(onSubmit)}
                disabled={isSubmitting}
                className="px-8 py-2.5 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20 hover:bg-primary-dark transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
              >
                <Save size={18} />
                {isSubmitting ? 'Syncing...' : 'Confirm Details'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
