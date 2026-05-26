import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, MapPin, Phone, Building, Briefcase } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const branchSchema = z.object({
  name: z.string().min(2, 'Branch name is required'),
  code: z.string().min(2, 'Branch code is required').max(10),
  organization_id: z.string().min(1, 'Organization is required'),
  contact_number: z.string().min(10, 'Valid contact number is required'),
  address: z.string().min(5, 'Branch address is required'),
  is_active: z.boolean().default(true),
});

type BranchFormValues = z.infer<typeof branchSchema>;

interface BranchFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: BranchFormValues) => void;
  organizations: { id: number; name: string }[];
}

export function BranchForm({ isOpen, onClose, initialData, onSubmit, organizations }: BranchFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<BranchFormValues>({
    resolver: zodResolver(branchSchema) as any,
    defaultValues: initialData || { is_active: true }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ is_active: true, name: '', code: '', organization_id: '', contact_number: '', address: '' });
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
                {initialData ? 'Edit Branch Location' : 'Register New Branch'}
              </h3>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Parent Organization *</label>
                <div className="relative">
                  <Building className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <select {...register('organization_id')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm appearance-none">
                    <option value="">Select Organization...</option>
                    {organizations.map(org => (
                      <option key={org.id} value={org.id}>{org.name}</option>
                    ))}
                  </select>
                </div>
                {errors.organization_id && <p className="text-[10px] text-danger mt-1 font-bold">{errors.organization_id.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Branch Name *</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('name')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm" placeholder="North Region Hub" />
                  </div>
                  {errors.name && <p className="text-[10px] text-danger mt-1 font-bold">{errors.name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Branch Code *</label>
                  <input {...register('code')} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-bold tracking-widest text-center" placeholder="BR-01" />
                  {errors.code && <p className="text-[10px] text-danger mt-1 font-bold">{errors.code.message}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Contact Number *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input {...register('contact_number')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm" placeholder="+92-XXX-XXXXXXX" />
                </div>
                {errors.contact_number && <p className="text-[10px] text-danger mt-1 font-bold">{errors.contact_number.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Physical Address *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <textarea {...register('address')} rows={3} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm resize-none" placeholder="123 Logistics St, Industrial Area..." />
                </div>
                {errors.address && <p className="text-[10px] text-danger mt-1 font-bold">{errors.address.message}</p>}
              </div>

              <div className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="flex-1">
                  <h4 className="text-sm font-bold">Operation Status</h4>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Toggle active status for this location</p>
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
                className="px-8 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-bold rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={18} />
                {isSubmitting ? 'Saving...' : 'Sync Branch'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
