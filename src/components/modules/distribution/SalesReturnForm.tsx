import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, ArrowDownRight, Package, User, DollarSign, Calendar, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const returnSchema = z.object({
  return_number: z.string().min(2, 'Return Number is required'),
  invoice_reference: z.string().min(2, 'Invoice reference is required'),
  customer: z.string().min(2, 'Customer name is required'),
  date: z.string().min(10, 'Date is required'),
  items_count: z.number().min(1, 'Items count must be >= 1'),
  credit_value: z.number().min(0, 'Credit value must be >= 0'),
  status: z.enum(['PENDING_AUTH', 'ITEMS_RECEIVED', 'CREDITED', 'REJECTED']),
});

type PRFormValues = z.infer<typeof returnSchema>;

interface SalesReturnFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: PRFormValues) => void;
  isReadOnly?: boolean;
}

export function SalesReturnForm({ isOpen, onClose, initialData, onSubmit, isReadOnly = false }: SalesReturnFormProps) {
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<PRFormValues>({
    resolver: zodResolver(returnSchema) as any,
    defaultValues: initialData || { 
      return_number: `SR-${new Date().getFullYear().toString().substring(2)}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      items_count: 1,
      credit_value: 0,
      status: 'PENDING_AUTH'
    }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ 
        return_number: `SR-${new Date().getFullYear().toString().substring(2)}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().split('T')[0],
        items_count: 1,
        credit_value: 0,
        status: 'PENDING_AUTH'
      });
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
            className="relative bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center font-black">SR</div>
                <div>
                  <h3 className="text-lg font-bold">
                    {isReadOnly ? 'View Sales Return' : initialData ? 'Modify Sales Return' : 'Create Sales Return'}
                  </h3>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Return Number</label>
                    <div className="relative">
                      <ArrowDownRight className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('return_number')} className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-950 border-none rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-black font-mono disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Invoice Reference</label>
                    <div className="relative">
                      <ArrowDownRight className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('invoice_reference')} placeholder="INV-2024..." className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold disabled:opacity-75" />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Customer</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('customer')} placeholder="Customer Name" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold disabled:opacity-75" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('date')} type="date" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Items Count</label>
                    <div className="relative">
                      <Package className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} type="number" {...register('items_count', { valueAsNumber: true })} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold font-mono disabled:opacity-75" />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Credit Value</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} type="number" {...register('credit_value', { valueAsNumber: true })} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold font-mono text-emerald-600 disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Status</label>
                    <div className="relative">
                      <CheckCircle2 className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <select disabled={isReadOnly} {...register('status')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-75">
                        <option value="PENDING_AUTH">PENDING AUTH</option>
                        <option value="ITEMS_RECEIVED">ITEMS RECEIVED</option>
                        <option value="CREDITED">CREDITED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    </div>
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
                {isReadOnly ? 'Close' : 'Cancel'}
              </button>
              {!isReadOnly && (
                <button 
                  type="submit" 
                  onClick={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                  className="px-8 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-black rounded-xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Save size={18} />
                  {isSubmitting ? 'Saving...' : 'Deploy Return'}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
