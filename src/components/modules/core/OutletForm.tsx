import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Building2, MapPin, Phone, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const outletSchema = z.object({
  name: z.string().min(2, 'Outlet name is required'),
  code: z.string().min(2, 'Unique code is required'),
  type: z.enum(['WAREHOUSE', 'RETAIL', 'POPUP', 'VIRTUAL']).default('RETAIL'),
  address: z.string().min(5, 'Location address is required'),
  phone: z.string().optional(),
  is_active: z.boolean().default(true),
});

type OutletFormValues = z.infer<typeof outletSchema>;

interface OutletFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: OutletFormValues) => void;
}

export function OutletForm({ isOpen, onClose, initialData, onSubmit }: OutletFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<OutletFormValues>({
    resolver: zodResolver(outletSchema) as any,
    defaultValues: initialData || { is_active: true, type: 'RETAIL' }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ is_active: true, type: 'RETAIL', name: '', code: '', phone: '', address: '' });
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
            className="relative bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <h3 className="text-lg font-bold">
                {initialData ? 'Update Business Outlet' : 'Define New Outlet'}
              </h3>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Branch Title *</label>
                  <input {...register('name')} placeholder="e.g. Karachi HQ" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold" />
                  {errors.name && <p className="text-[10px] text-danger font-bold">{errors.name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Unique Code *</label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('code')} placeholder="KHI-01" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-mono font-bold" />
                  </div>
                  {errors.code && <p className="text-[10px] text-danger font-bold">{errors.code.message}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Functional Classification</label>
                <div className="grid grid-cols-2 gap-2">
                  {['WAREHOUSE', 'RETAIL', 'POPUP', 'VIRTUAL'].map(t => (
                    <label key={t} className="relative flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                      <input type="radio" value={t} {...register('type')} className="sr-only peer" />
                      <div className="w-4 h-4 rounded-full border-2 border-slate-300 dark:border-slate-700 peer-checked:border-primary peer-checked:bg-primary transition-all"></div>
                      <span className="text-[10px] font-black uppercase text-slate-500">{t}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Physical Address *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <textarea {...register('address')} rows={2} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none" />
                </div>
                {errors.address && <p className="text-[10px] text-danger font-bold">{errors.address.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Direct Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('phone')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Operation State</label>
                  <label className="relative inline-flex items-center cursor-pointer mt-1">
                    <input type="checkbox" {...register('is_active')} className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>
            </form>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50 dark:bg-slate-800/50">
              <button onClick={onClose} className="px-4 py-2 text-sm font-bold text-slate-500">Cancel</button>
              <button 
                type="submit" 
                onClick={handleSubmit(onSubmit)}
                disabled={isSubmitting}
                className="px-8 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-bold rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={18} />
                {isSubmitting ? 'Syncing...' : 'Save Outlet'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
