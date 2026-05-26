import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Copy, List } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const variationSchema = z.object({
  name: z.string().min(2, 'Variation name is required'),
  type: z.enum(['COLOR', 'SIZE', 'MATERIAL', 'STYLE', 'OTHER']).default('SIZE'),
  values: z.string().min(1, 'At least one value is required'),
  is_active: z.boolean().default(true),
});

type VariationFormValues = z.infer<typeof variationSchema>;

interface VariationFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: VariationFormValues) => void;
}

export function VariationForm({ isOpen, onClose, initialData, onSubmit }: VariationFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<VariationFormValues>({
    resolver: zodResolver(variationSchema) as any,
    defaultValues: initialData || { is_active: true, type: 'SIZE' }
  });

  React.useEffect(() => {
    if (isOpen) {
      reset(initialData || { is_active: true, name: '', type: 'SIZE', values: '' });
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
                {initialData ? 'Update Attribute' : 'Define Product Attribute'}
              </h3>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Attribute Group Name *</label>
                <div className="relative">
                  <Copy className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input {...register('name')} placeholder="e.g. T-Shirt Sizes, Box Colors" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" />
                </div>
                {errors.name && <p className="text-[10px] text-danger font-bold mt-1">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Variation Type</label>
                <select {...register('type')} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold">
                  <option value="SIZE">Size</option>
                  <option value="COLOR">Color</option>
                  <option value="MATERIAL">Material</option>
                  <option value="STYLE">Style</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Variation Values (Comma Separated) *</label>
                <div className="relative">
                  <List className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <textarea {...register('values')} rows={3} placeholder="S, M, L, XL, XXL" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none" />
                </div>
                {errors.values && <p className="text-[10px] text-danger font-bold mt-1">{errors.values.message}</p>}
                <p className="text-[9px] text-slate-400 font-medium">Use commas to separate multiple possible values for this attribute.</p>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-bold text-slate-500">Enable Variation</h4>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" {...register('is_active')} className="sr-only peer" />
                  <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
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
                className="px-6 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-bold rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={18} />
                {isSubmitting ? 'Syncing...' : 'Save Variation'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
