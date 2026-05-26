import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Warehouse, MapPin, Building, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const warehouseSchema = z.object({
  name: z.string().min(2, 'Warehouse name is required'),
  code: z.string().min(2, 'Warehouse code is required').max(10),
  branch_id: z.string().min(1, 'Branch assignment is required'),
  address: z.string().min(5, 'Physical address is required'),
  is_active: z.boolean().default(true),
});

type WarehouseFormValues = z.infer<typeof warehouseSchema>;

interface WarehouseFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: WarehouseFormValues) => void;
  branches: { id: number; name: string }[];
}

export function WarehouseForm({ isOpen, onClose, initialData, onSubmit, branches }: WarehouseFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<WarehouseFormValues>({
    resolver: zodResolver(warehouseSchema) as any,
    defaultValues: initialData || { is_active: true }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ is_active: true, name: '', code: '', branch_id: '', address: '' });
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
                {initialData ? 'Update Warehouse' : 'Provision New Warehouse'}
              </h3>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase underline decoration-primary/30 underline-offset-4">Assigned Branch *</label>
                <div className="relative text-xs">
                  <Building className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <select {...register('branch_id')} className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary appearance-none font-bold">
                    <option value="">Select Operational Branch...</option>
                    {branches.map(branch => (
                      <option key={branch.id} value={branch.id}>{branch.name}</option>
                    ))}
                  </select>
                </div>
                {errors.branch_id && <p className="text-[10px] text-danger mt-1 font-bold">{errors.branch_id.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Warehouse Name *</label>
                  <div className="relative">
                    <Warehouse className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('name')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-medium" placeholder="Main Cold Storage" />
                  </div>
                  {errors.name && <p className="text-[10px] text-danger mt-1 font-bold">{errors.name.message}</p>}
                </div>

                <div className="space-y-1.5 col-span-2 sm:col-span-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Internal Code *</label>
                  <input {...register('code')} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm font-black tracking-widest text-center" placeholder="WH-001" />
                  {errors.code && <p className="text-[10px] text-danger mt-1 font-bold">{errors.code.message}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Location Address *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <textarea {...register('address')} rows={3} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm resize-none" placeholder="Sector G-10/4, Khayaban-e-Iqbal, Islamabad" />
                </div>
                {errors.address && <p className="text-[10px] text-danger mt-1 font-bold">{errors.address.message}</p>}
              </div>

              <div className="flex items-center gap-4 p-4 bg-primary/5 dark:bg-primary/10 rounded-2xl border border-primary/20">
                <div className="flex-1">
                  <h4 className="text-sm font-black tracking-tight">Active Status</h4>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Control inventory movement capabilities</p>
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
                className="px-8 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-bold rounded-xl shadow-lg ring-offset-2 focus:ring-2 focus:ring-primary transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
              >
                <Save size={18} />
                {isSubmitting ? 'Syncing...' : 'Confirm Storage'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
