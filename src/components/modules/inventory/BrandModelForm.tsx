import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Tags, Tag, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const brandModelSchema = z.object({
  brand_id: z.string().min(1, 'Brand is required'),
  models: z.array(z.object({
    id: z.number().optional(),
    name: z.string().min(1, 'Model name is required'),
    slug: z.string().min(1, 'Slug is required'),
    series: z.string().optional().nullable(),
    is_active: z.boolean().default(true),
  })).min(1, 'At least one model is required'),
});

type BrandModelFormValues = z.infer<typeof brandModelSchema>;

interface BrandModelFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: BrandModelFormValues) => void;
  brands: { id: string | number; name: string }[];
}

export function BrandModelForm({ isOpen, onClose, initialData, onSubmit, brands }: BrandModelFormProps) {
  const { register, control, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm<BrandModelFormValues>({
    resolver: zodResolver(brandModelSchema) as any,
    defaultValues: initialData 
      ? { brand_id: String(initialData.brand_id), models: [{ id: initialData.id, name: initialData.name, slug: initialData.slug || '', series: initialData.series || '', is_active: initialData.is_active !== false }] } 
      : { brand_id: '', models: [{ name: '', slug: '', series: '', is_active: true }] }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "models"
  });

  const watchModels = watch('models');

  React.useEffect(() => {
    const subscription = watch((value, { name, type }) => {
      if (type === 'change' && name?.startsWith('models.') && name?.endsWith('.name')) {
        const index = parseInt(name.split('.')[1]);
        const nameValue = value.models?.[index]?.name;
        if (nameValue) {
          const generatedSlug = nameValue.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
          setValue(`models.${index}.slug`, generatedSlug, { shouldValidate: true });
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, setValue]);

  React.useEffect(() => {
    if (isOpen) {
      reset(initialData 
        ? { brand_id: String(initialData.brand_id), models: [{ id: initialData.id, name: initialData.name, slug: initialData.slug || '', series: initialData.series || '', is_active: initialData.is_active !== false }] } 
        : { brand_id: '', models: [{ name: '', slug: '', series: '', is_active: true }] }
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
            className="relative bg-white dark:bg-slate-900 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl flex flex-col"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 sticky top-0 z-10">
              <h3 className="text-lg font-bold">
                {initialData ? 'Update Brand Model' : 'Create New Brand Models'}
              </h3>
              <button type="button" onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Parent Brand *</label>
                <div className="relative">
                  <Tag className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <select {...register('brand_id')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none">
                    <option value="">Select Brand</option>
                    {brands.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                {errors.brand_id && <p className="text-[10px] text-danger font-bold mt-1">{errors.brand_id.message}</p>}
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Models</label>
                  {!initialData && (
                    <button
                      type="button"
                      onClick={() => append({ name: '', slug: '', is_active: true })}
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
                          <Tags className="absolute left-3 top-2.5 text-slate-400" size={16} />
                          <input 
                            {...register(`models.${index}.name` as const)} 
                            placeholder="e.g. Galaxy S23" 
                            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" 
                          />
                        </div>
                        {errors.models?.[index]?.name && (
                          <p className="text-[10px] text-danger font-bold mt-1">{errors.models[index]?.name?.message}</p>
                        )}
                      </div>

                      <div className="flex-1 space-y-1.5">
                        <label className="sr-only">Slug</label>
                        <input 
                          {...register(`models.${index}.slug` as const)} 
                          placeholder="e.g. galaxy-s23" 
                          className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm" 
                        />
                        {errors.models?.[index]?.slug && (
                          <p className="text-[10px] text-danger font-bold mt-1">{errors.models[index]?.slug?.message}</p>
                        )}
                      </div>

                      <div className="flex-1 space-y-1.5">
                        <label className="sr-only">Series</label>
                        <input 
                          {...register(`models.${index}.series` as const)} 
                          placeholder="e.g. S Series" 
                          className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm" 
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                         <label className="relative inline-flex items-center cursor-pointer mr-2" title="Is Active">
                           <input type="checkbox" {...register(`models.${index}.is_active` as const)} className="sr-only peer" />
                           <div className="w-8 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-primary"></div>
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
                    onClick={() => append({ name: '', slug: '', is_active: true })}
                    className="flex items-center justify-center gap-2 w-full py-3 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-500 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all"
                  >
                    <Plus size={16} /> Add Another Model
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
                {isSubmitting ? 'Syncing...' : 'Save Brand Models'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
