import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Scale, Ruler } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const unitSchema = z.object({
  name: z.string().min(1, 'Unit name is required'),
  short_name: z.string().min(1, 'Short name is required').max(5),
  allow_decimal: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

type UnitFormValues = z.infer<typeof unitSchema>;

interface UnitFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: UnitFormValues) => void;
}

export function UnitForm({ isOpen, onClose, initialData, onSubmit }: UnitFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<UnitFormValues>({
    resolver: zodResolver(unitSchema) as any,
    defaultValues: initialData || { is_active: true, allow_decimal: false }
  });

  React.useEffect(() => {
    if (isOpen) {
      reset(initialData || { is_active: true, allow_decimal: false, name: '', short_name: '', base_unit_id: '', operator: '*', operator_value: 1 });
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
            className="relative bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <h3 className="text-lg font-bold">
                {initialData ? 'Update Unit' : 'Create Unit of Measure'}
              </h3>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Full Unit Name *</label>
                <div className="relative">
                  <Scale className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input {...register('name')} placeholder="e.g. Kilogram" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
                </div>
                {errors.name && <p className="text-[10px] text-danger font-bold mt-1">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Short Symbol *</label>
                <div className="relative">
                  <Ruler className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input {...register('short_name')} placeholder="kg, pcs, ltr" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold tracking-widest" />
                </div>
                {errors.short_name && <p className="text-[10px] text-danger font-bold mt-1">{errors.short_name.message}</p>}
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-indigo-50 dark:bg-indigo-900/10 rounded-xl border border-indigo-100 dark:border-indigo-900/20">
                  <div className="flex-1">
                    <h4 className="text-xs font-bold font-mono">Allow Decimals</h4>
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">Enable for weighted products (e.g. 1.5kg)</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" {...register('allow_decimal')} className="sr-only peer" />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-800">
                  <div className="flex-1">
                    <h4 className="text-xs font-bold font-mono text-slate-500">Active Status</h4>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" {...register('is_active')} className="sr-only peer" />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>
            </form>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50 dark:bg-slate-800/50">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-900"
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
                {isSubmitting ? 'Syncing...' : 'Save Unit'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
