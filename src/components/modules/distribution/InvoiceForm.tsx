import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, FileText, Calendar, User, DollarSign, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const invoiceSchema = z.object({
  invoice_number: z.string().min(2, 'Invoice Number is required'),
  order_reference: z.string().min(2, 'Order reference is required'),
  customer: z.string().min(2, 'Customer name is required'),
  date: z.string().min(10, 'Date is required'),
  due_date: z.string().min(10, 'Due date is required'),
  total_amount: z.number().min(0, 'Total amount must be >= 0'),
  paid_amount: z.number().min(0, 'Paid amount must be >= 0'),
  status: z.enum(['PAID', 'PARTIAL', 'UNPAID', 'OVERDUE', 'VOID']),
});

type InvoiceFormValues = z.infer<typeof invoiceSchema>;

interface InvoiceFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: InvoiceFormValues) => void;
  isReadOnly?: boolean;
}

export function InvoiceForm({ isOpen, onClose, initialData, onSubmit, isReadOnly = false }: InvoiceFormProps) {
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema) as any,
    defaultValues: initialData || { 
      invoice_number: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      total_amount: 0,
      paid_amount: 0,
      status: 'UNPAID'
    }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ 
        invoice_number: `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        total_amount: 0,
        paid_amount: 0,
        status: 'UNPAID'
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
                <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center font-black">INV</div>
                <div>
                  <h3 className="text-lg font-bold">
                    {isReadOnly ? 'View Invoice' : initialData ? 'Modify Invoice' : 'Generate Invoice'}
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
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Invoice Number</label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('invoice_number')} className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-950 border-none rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-black font-mono disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Order Reference</label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('order_reference')} placeholder="SO-2024..." className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Customer</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('customer')} placeholder="Customer Name" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold disabled:opacity-75" />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Status</label>
                    <select disabled={isReadOnly} {...register('status')} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-75">
                      <option value="UNPAID">UNPAID</option>
                      <option value="PARTIAL">PARTIAL</option>
                      <option value="PAID">PAID</option>
                      <option value="OVERDUE">OVERDUE</option>
                      <option value="VOID">VOID</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Issue Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('date')} type="date" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Due Date</label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('due_date')} type="date" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium disabled:opacity-75" />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Total Amount</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} type="number" {...register('total_amount', { valueAsNumber: true })} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold font-mono disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Paid Amount</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} type="number" {...register('paid_amount', { valueAsNumber: true })} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold font-mono text-emerald-600 disabled:opacity-75" />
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
                  className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Save size={18} />
                  {isSubmitting ? 'Saving...' : 'Deploy Invoice'}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
