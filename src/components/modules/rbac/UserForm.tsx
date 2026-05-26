import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, User, Mail, Shield, Building, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const userSchema = z.object({
  name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  role_id: z.string().min(1, 'Role is required'),
  branch_id: z.string().min(1, 'Branch assignment is required'),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  is_active: z.boolean().default(true),
});

type UserFormValues = z.infer<typeof userSchema>;

interface UserFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: UserFormValues) => void;
  roles: { id: string; name: string }[];
  branches: { id: string; name: string }[];
  isReadOnly?: boolean;
}

export function UserForm({ isOpen, onClose, initialData, onSubmit, roles, branches, isReadOnly }: UserFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema) as any,
    defaultValues: initialData || { is_active: true }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset();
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
            className="relative bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <h3 className="text-lg font-bold">
                {isReadOnly ? 'View User Profile' : initialData ? 'Update User Account' : 'Provision New System User'}
              </h3>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              <fieldset disabled={isReadOnly} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5 col-span-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Full Name *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('name')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm disabled:opacity-75 disabled:cursor-not-allowed" placeholder="John Doe" />
                  </div>
                  {errors.name && <p className="text-[10px] text-danger mt-1 font-bold">{errors.name.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">Business Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('email')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm disabled:opacity-75 disabled:cursor-not-allowed" placeholder="john@company.com" />
                  </div>
                  {errors.email && <p className="text-[10px] text-danger mt-1 font-bold">{errors.email.message}</p>}
                </div>

                {!isReadOnly && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">{initialData ? 'Update Password' : 'Initial Password *'}</label>
                    <div className="relative">
                      <Key className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input type="password" {...register('password')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm" placeholder="••••••••" />
                    </div>
                    {errors.password && <p className="text-[10px] text-danger mt-1 font-bold">{errors.password.message}</p>}
                  </div>
                )}

                <div className="space-y-1.5 font-bold uppercase tracking-wide">
                  <label className="text-xs text-slate-700 dark:text-slate-300">Authorization Role *</label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <select {...register('role_id')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm appearance-none disabled:opacity-75 disabled:cursor-not-allowed">
                      <option value="">Choose Role...</option>
                      {roles.map(role => (
                        <option key={role.id} value={role.id}>{role.name}</option>
                      ))}
                    </select>
                  </div>
                  {errors.role_id && <p className="text-[10px] text-danger mt-1 font-bold">{errors.role_id.message}</p>}
                </div>

                <div className="space-y-1.5 font-bold uppercase tracking-wide">
                  <label className="text-xs text-slate-700 dark:text-slate-300">Assigned Branch *</label>
                  <div className="relative">
                    <Building className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <select {...register('branch_id')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm appearance-none disabled:opacity-75 disabled:cursor-not-allowed">
                      <option value="">Select Branch...</option>
                      {branches.map(branch => (
                        <option key={branch.id} value={branch.id}>{branch.name}</option>
                      ))}
                    </select>
                  </div>
                  {errors.branch_id && <p className="text-[10px] text-danger mt-1 font-bold">{errors.branch_id.message}</p>}
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-xl flex items-center justify-center text-primary shadow-sm">
                  <Shield size={24} />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold">Profile Visibility</h4>
                  <p className="text-[11px] text-slate-500 font-bold uppercase">When disabled, this user will lose all system access immediately</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" {...register('is_active')} className="sr-only peer" disabled={isReadOnly} />
                  <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
              </fieldset>
            </form>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50 dark:bg-slate-800/50">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors"
              >
                {isReadOnly ? 'Close' : 'Cancel'}
              </button>
              {!isReadOnly && (
                <button 
                  type="submit" 
                  onClick={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                  className="px-8 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-bold rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Save size={18} />
                  {isSubmitting ? 'Provisioning...' : 'Save User Profile'}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
