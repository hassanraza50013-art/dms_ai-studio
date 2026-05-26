import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, ArrowDownLeft, Calendar, Building2, Package, CheckCircle2, Truck, ArrowUpRight, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const prSchema = z.object({
  return_number: z.string().min(2, 'Return Number is required'),
  grn_reference: z.string().min(2, 'GRN Reference is required'),
  supplier: z.string().min(2, 'Supplier is required'),
  date: z.string().min(10, 'Date is required'),
  items_count: z.number().min(1, 'At least 1 item must be returned'),
  refund_amount: z.number().min(0, 'Refund must be 0 or positive'),
  status: z.enum(['PENDING', 'DISPATCHED', 'COMPLETED', 'CANCELLED']),
});

type PRFormValues = z.infer<typeof prSchema>;

interface PurchaseReturnFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: PRFormValues) => void;
}

export function PurchaseReturnForm({ isOpen, onClose, initialData, onSubmit }: PurchaseReturnFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<PRFormValues>({
    resolver: zodResolver(prSchema) as any,
    defaultValues: initialData || { 
      return_number: `PR-${new Date().getFullYear().toString().substring(2)}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      items_count: 1,
      refund_amount: 0,
      status: 'PENDING'
    }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ 
        return_number: `PR-${new Date().getFullYear().toString().substring(2)}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().split('T')[0],
        items_count: 1,
        refund_amount: 0,
        status: 'PENDING'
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
                <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-black">PR</div>
                <h3 className="text-lg font-bold">
                  {initialData ? 'Update Purchase Return' : 'Initiate Purchase Return'}
                </h3>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                   <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Return Reference</label>
                    <div className="relative">
                      <ArrowUpRight className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('return_number')} className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-950 border-none rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-black font-mono" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">GRN Reference</label>
                    <div className="relative">
                      <ArrowDownLeft className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('grn_reference')} placeholder="e.g. GRN-24-001" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold" />
                    </div>
                    {errors.grn_reference && <p className="text-xs text-rose-500">{errors.grn_reference.message}</p>}
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Status</label>
                    <div className="relative">
                      <CheckCircle2 className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <select {...register('status')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold">
                        <option value="PENDING">PENDING</option>
                        <option value="DISPATCHED">DISPATCHED</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Return Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('date')} type="date" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Supplier</label>
                    <div className="relative">
                      <Truck className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('supplier')} placeholder="Supplier Name" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold" />
                    </div>
                    {errors.supplier && <p className="text-xs text-rose-500">{errors.supplier.message}</p>}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                   <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Total Items</label>
                   <div className="relative">
                     <Package className="absolute left-3 top-2.5 text-slate-400" size={16} />
                     <input type="number" {...register('items_count', { valueAsNumber: true })} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold font-mono" />
                   </div>
                   {errors.items_count && <p className="text-xs text-rose-500">{errors.items_count.message}</p>}
                </div>
                <div className="space-y-1.5">
                   <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Refund Amount</label>
                   <div className="relative">
                     <DollarSign className="absolute left-3 top-2.5 text-slate-400" size={16} />
                     <input type="number" {...register('refund_amount', { valueAsNumber: true })} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold font-mono text-emerald-600" />
                   </div>
                   {errors.refund_amount && <p className="text-xs text-rose-500">{errors.refund_amount.message}</p>}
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
                  className="px-8 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Save size={18} />
                  {isSubmitting ? 'Saving...' : 'Confirm Return'}
                </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
