import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, DollarSign, User, Calendar, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const payrollSchema = z.object({
  employee: z.string().min(2, 'Employee name is required'),
  month: z.string().min(2, 'Month is required'),
  basic: z.number().min(0, 'Basic salary must be greater than or equal to 0'),
  allowances: z.number().min(0, 'Allowances must be equal or greater than 0'),
  deductions: z.number().min(0, 'Deductions must be equal or greater than 0'),
  status: z.enum(['PAID', 'PENDING', 'VOID']).default('PENDING'),
});

type PayrollFormValues = z.infer<typeof payrollSchema>;

interface PayrollFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: PayrollFormValues) => void;
}

export function PayrollForm({ isOpen, onClose, initialData, onSubmit }: PayrollFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting }, watch } = useForm<PayrollFormValues>({
    resolver: zodResolver(payrollSchema) as any,
    defaultValues: initialData || { basic: 0, allowances: 0, deductions: 0, status: 'PENDING', month: 'May 2024' }
  });

  const basic = watch('basic') || 0;
  const allowances = watch('allowances') || 0;
  const deductions = watch('deductions') || 0;
  const net = basic + allowances - deductions;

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
                {initialData ? 'Update Payroll Record' : 'New Payroll Record'}
              </h3>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Employee Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('employee')} placeholder="e.g. John Doe" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" />
                  </div>
                  {errors.employee && <p className="text-[10px] text-danger font-bold mt-1">{errors.employee.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Payroll Month</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('month')} placeholder="e.g. May 2024" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" />
                  </div>
                  {errors.month && <p className="text-[10px] text-danger font-bold mt-1">{errors.month.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Basic</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input type="number" {...register('basic', { valueAsNumber: true })} className="w-full pl-8 pr-2 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" />
                  </div>
                  {errors.basic && <p className="text-[10px] text-danger font-bold mt-1">{errors.basic.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Allowances</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input type="number" {...register('allowances', { valueAsNumber: true })} className="w-full pl-8 pr-2 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" />
                  </div>
                  {errors.allowances && <p className="text-[10px] text-danger font-bold mt-1">{errors.allowances.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Deductions</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input type="number" {...register('deductions', { valueAsNumber: true })} className="w-full pl-8 pr-2 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" />
                  </div>
                  {errors.deductions && <p className="text-[10px] text-danger font-bold mt-1">{errors.deductions.message}</p>}
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-100 dark:bg-slate-800 rounded-xl mb-4">
                <span className="text-sm font-bold uppercase">Net Payable</span>
                <span className="text-xl font-black font-mono">${net?.toLocaleString()}</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Status</label>
                <div className="relative">
                  <CreditCard className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <select {...register('status')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold">
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID</option>
                    <option value="VOID">VOID</option>
                  </select>
                </div>
              </div>

            </form>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50 dark:bg-slate-800/50">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-4 py-2 text-sm font-black uppercase tracking-widest text-slate-500 hover:text-slate-800"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                onClick={handleSubmit(onSubmit)}
                disabled={isSubmitting}
                className="px-8 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-black rounded-xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={18} />
                {isSubmitting ? 'Saving...' : 'Save Record'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
