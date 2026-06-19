import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, UserCheck, Shield, Building2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const assignmentSchema = z.object({
  user_id: z.string().min(1, 'Target user is required'),
  role_id: z.string().min(1, 'Privilege role is required'),
  assignable_type: z.string().min(1, 'Context type is required'),
  assignable_id: z.string().min(1, 'Context scope is required'),
});

type AssignmentFormValues = z.infer<typeof assignmentSchema>;

interface RoleAssignmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: AssignmentFormValues) => void;
  users: { id: string; name: string }[];
  roles: { id: string; name: string }[];
  branches: { id: string; name: string }[];
  organizations?: { id: string; name: string }[];
}

export function RoleAssignmentForm({ isOpen, onClose, initialData, onSubmit, users, roles, branches, organizations = [] }: RoleAssignmentFormProps) {
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentSchema) as any,
    defaultValues: initialData || {}
  });

  const assignableType = watch('assignable_type');

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({});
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
                {initialData ? 'Update Assignment' : 'Assign User Role'}
              </h3>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Select Person *</label>
                <div className="relative">
                  <UserCheck className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <select {...register('user_id')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none">
                    <option value="">Choose User</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                </div>
                {errors.user_id && <p className="text-[10px] text-danger font-bold mt-1">{errors.user_id.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Security Profile *</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <select {...register('role_id')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none">
                    <option value="">Grant Access Role</option>
                    {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </div>
                {errors.role_id && <p className="text-[10px] text-danger font-bold mt-1">{errors.role_id.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Context Level *</label>
                <div className="relative">
                  <select {...register('assignable_type')} className="w-full pl-4 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none">
                    <option value="">Select Level</option>
                    <option value="organization">Organization</option>
                    <option value="branch">Branch</option>
                  </select>
                </div>
                {errors.assignable_type && <p className="text-[10px] text-danger font-bold mt-1">{errors.assignable_type.message}</p>}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Operational Scope *</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <select {...register('assignable_id')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none">
                    <option value="">Select Scope</option>
                    {assignableType === 'organization' ? organizations.map(o => (
                      <option key={o.id} value={o.id}>{o.name}</option>
                    )) : branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                {errors.assignable_id && <p className="text-[10px] text-danger font-bold mt-1">{errors.assignable_id.message}</p>}
                <p className="text-[9px] text-slate-400 font-medium">The user will only have this role's powers within the selected scope.</p>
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
                {isSubmitting ? 'Syncing...' : 'Save Assignment'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
