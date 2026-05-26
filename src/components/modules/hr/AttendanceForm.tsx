import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Calendar, User, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const attendanceSchema = z.object({
  employee: z.string().min(2, 'Employee name is required'),
  date: z.string().min(10, 'Date is required'),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'ON_LEAVE']).default('PRESENT'),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
});

type AttendanceFormValues = z.infer<typeof attendanceSchema>;

interface AttendanceFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: AttendanceFormValues) => void;
}

export function AttendanceForm({ isOpen, onClose, initialData, onSubmit }: AttendanceFormProps) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AttendanceFormValues>({
    resolver: zodResolver(attendanceSchema) as any,
    defaultValues: initialData || { 
      status: 'PRESENT',
      date: new Date().toISOString().split('T')[0],
      checkIn: '09:00',
      checkOut: '17:00'
    }
  });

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
                {initialData ? 'Update Attendance Record' : 'New Attendance Log'}
              </h3>
              <button type="button" onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Employee</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 text-slate-400" size={16} />
                  <input {...register('employee')} placeholder="e.g. Hassan Raza" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" />
                </div>
                {errors.employee && <p className="text-[10px] text-danger font-bold mt-1">{errors.employee.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Date</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('date')} type="date" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Status</label>
                  <select {...register('status')} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold">
                    <option value="PRESENT">PRESENT</option>
                    <option value="LATE">LATE</option>
                    <option value="ABSENT">ABSENT</option>
                    <option value="ON_LEAVE">ON LEAVE</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Check In Time</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('checkIn')} type="time" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" />
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Check Out Time</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('checkOut')} type="time" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" />
                  </div>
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
