import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Shield, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const roleSchema = z.object({
  name: z.string().min(2, 'Role name is required'),
  description: z.string().max(200).optional(),
  permissions: z.array(z.string()).min(1, 'At least one permission is required'),
  is_active: z.boolean().default(true),
});

type RoleFormValues = z.infer<typeof roleSchema>;

interface RoleFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: RoleFormValues) => void;
  availablePermissions: { id: string; name: string; module: string }[];
}

export function RoleForm({ isOpen, onClose, initialData, onSubmit, availablePermissions }: RoleFormProps) {
  const { register, handleSubmit, setValue, watch, reset, formState: { errors, isSubmitting } } = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema) as any,
    defaultValues: initialData || { is_active: true, permissions: [] }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ is_active: true, permissions: [] });
    }
  }, [isOpen, initialData, reset]);

  const selectedPermissions = watch('permissions') || [];

  const togglePermission = (id: string) => {
    const current = [...selectedPermissions];
    const index = current.indexOf(id);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(id);
    }
    setValue('permissions', current, { shouldValidate: true });
  };

  const modules = Array.from(new Set(availablePermissions.map(p => p.module)));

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
            className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div>
                <h3 className="text-lg font-bold">
                  {initialData ? 'Update Privileges' : 'Define System Role'}
                </h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Access Control Policy</p>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Role Title *</label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('name')} placeholder="e.g. Warehouse Manager" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold" />
                  </div>
                  {errors.name && <p className="text-[10px] text-danger font-bold mt-1">{errors.name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Security Description</label>
                  <input {...register('description')} placeholder="Summarize role scope..." className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-tighter flex items-center gap-2">
                    <ShieldCheck size={14} /> Permission Matrix *
                  </h4>
                  {errors.permissions && <p className="text-[10px] text-danger font-bold">{errors.permissions.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {modules.map(module => (
                    <div key={module} className="space-y-2">
                      <h5 className="text-[10px] font-black text-slate-900 dark:text-white uppercase tracking-widest px-2 py-1 bg-slate-100 dark:bg-slate-800 inline-block rounded">
                        {module}
                      </h5>
                      <div className="space-y-1.5">
                        {availablePermissions.filter(p => p.module === module).map(permission => {
                          const isActive = selectedPermissions.includes(permission.id);
                          return (
                            <div 
                              key={permission.id} 
                              onClick={() => togglePermission(permission.id)}
                              className={`
                                group flex items-center justify-between px-3 py-2 rounded-xl border cursor-pointer transition-all
                                ${isActive 
                                  ? 'bg-primary/5 border-primary shadow-sm' 
                                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'}
                              `}
                            >
                              <span className={`text-[11px] font-bold ${isActive ? 'text-primary' : 'text-slate-600 dark:text-slate-400'}`}>
                                {permission.name}
                              </span>
                              <div className={`
                                w-4 h-4 rounded-md border flex items-center justify-center transition-all
                                ${isActive ? 'bg-primary border-primary' : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 group-hover:border-slate-400'}
                              `}>
                                {isActive && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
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
                {isSubmitting ? 'Securing...' : 'Commit Role'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
