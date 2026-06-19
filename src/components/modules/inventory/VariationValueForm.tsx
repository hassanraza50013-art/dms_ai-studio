import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Type, Pointer, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const valueSchema = z.object({
  variation_id: z.string().min(1, 'Parent variation is required'),
  values: z.array(z.object({
    id: z.number().optional(),
    value: z.string().min(1, 'Value name is required'),
    color_code: z.string().optional().nullable(),
    is_active: z.boolean().default(true),
  })).min(1, 'At least one value is required'),
});

type ValueFormValues = z.infer<typeof valueSchema>;

interface ValueFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: ValueFormValues) => void;
  variations: { id: number | string; name: string }[];
}

export function VariationValueForm({ isOpen, onClose, initialData, onSubmit, variations }: ValueFormProps) {
  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ValueFormValues>({
    resolver: zodResolver(valueSchema) as any,
    defaultValues: initialData 
      ? { variation_id: String(initialData.variation_id), values: [{...initialData}] } 
      : { variation_id: '', values: [{ value: '', color_code: '', is_active: true }] }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "values"
  });

  React.useEffect(() => {
    if (isOpen) {
      reset(initialData 
        ? { variation_id: String(initialData.variation_id), values: [{...initialData}] } 
        : { variation_id: '', values: [{ value: '', color_code: '', is_active: true }] }
      );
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
            className="relative bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl flex flex-col"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 sticky top-0 z-10">
              <h3 className="text-lg font-bold">
                {initialData ? 'Update Variation Value' : 'Add New Values'}
              </h3>
              <button type="button" onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Parent Variation *</label>
                <div className="relative">
                  <Pointer className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <select {...register('variation_id')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none">
                    <option value="">Select Variation</option>
                    {variations.map(v => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
                {errors.variation_id && <p className="text-[10px] text-danger font-bold mt-1">{errors.variation_id.message}</p>}
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Values</label>
                  {!initialData && (
                    <button
                      type="button"
                      onClick={() => append({ value: '', is_active: true })}
                      className="text-xs font-bold text-primary flex items-center gap-1 hover:text-primary/80 transition-colors"
                    >
                      <Plus size={14} /> Add Row
                    </button>
                  )}
                </div>

                {fields.map((field, index) => (
                  <div key={field.id} className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                    <div className="flex items-start gap-4">
                      <div className="flex-1 space-y-1.5">
                        <div className="relative">
                          <Type className="absolute left-3 top-2.5 text-slate-400" size={16} />
                          <input 
                            {...register(`values.${index}.value` as const)} 
                            placeholder="e.g. XL, Red, 256GB" 
                            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" 
                          />
                        </div>
                        {errors.values?.[index]?.value && (
                          <p className="text-[10px] text-danger font-bold mt-1">{errors.values[index]?.value?.message}</p>
                        )}
                      </div>

                      <div className="flex-1 space-y-1.5">
                        <label className="sr-only">Color Code</label>
                        <div className="relative flex items-center">
                          <input 
                            type="color" 
                            {...register(`values.${index}.color_code` as const)} 
                            className="w-8 h-8 rounded border-none appearance-none cursor-pointer bg-transparent absolute left-2" 
                          />
                          <input 
                            {...register(`values.${index}.color_code` as const)} 
                            placeholder="#000000" 
                            className="w-full pl-12 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-mono uppercase" 
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-3 pt-2">
                        <label className="relative inline-flex items-center cursor-pointer" title="Active Status">
                          <input type="checkbox" {...register(`values.${index}.is_active` as const)} className="sr-only peer" />
                          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                        </label>

                        {!initialData && fields.length > 1 && (
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            className="p-1.5 text-slate-400 hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Row Button */}
              {!initialData && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => append({ value: '', is_active: true })}
                    className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-500 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all"
                  >
                    <Plus size={16} /> Add Another Value
                  </button>
                </div>
              )}
            </form>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50 dark:bg-slate-800/50 sticky bottom-0 z-10">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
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
                {isSubmitting ? 'Saving...' : 'Save Values'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
