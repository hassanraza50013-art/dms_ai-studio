import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, DollarSign, User, FileText, CreditCard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import CreatableSelect from 'react-select/creatable';

const voucherSchema = z.object({
  partner_id: z.string().min(1, 'Partner is required'),
  amount: z.number().min(1, 'Amount must be greater than 0'),
  payment_method: z.enum(['CASH', 'BANK_TRANSFER', 'CHEQUE', 'OTHER']).default('CASH'),
  date: z.string().min(1, 'Date is required'),
  reference: z.string().optional(),
  description: z.string().max(200).optional(),
});

type VoucherFormValues = z.infer<typeof voucherSchema>;

interface PaymentVoucherFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: VoucherFormValues) => void;
  partners: { id: string; name: string }[];
}

export function PaymentVoucherForm({ isOpen, onClose, initialData, onSubmit, partners }: PaymentVoucherFormProps) {
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<VoucherFormValues>({
    resolver: zodResolver(voucherSchema) as any,
    defaultValues: initialData || { date: new Date().toISOString().split('T')[0], payment_method: 'CASH' }
  });

  const partnerOptions = partners.map(p => ({ value: p.id, label: p.name }));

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
            className="relative bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <h3 className="text-lg font-bold">
                {initialData ? 'Update Payment Voucher' : 'Outgoing Payment Voucher'}
              </h3>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Paid To *</label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 text-slate-400 z-10" size={16} />
                  <Controller
                    name="partner_id"
                    control={control}
                    render={({ field }) => (
                      <CreatableSelect
                        {...field}
                        options={partnerOptions}
                        value={partnerOptions.find(c => c.value === field.value) || (field.value ? { label: field.value, value: field.value } : null)}
                        onChange={(val) => field.onChange(val?.value || '')}
                        placeholder="Select Vendor / Partner"
                        className="text-sm font-bold"
                        styles={{
                          control: (base) => ({
                            ...base,
                            paddingLeft: '24px',
                            borderRadius: '0.75rem',
                            border: '1px solid #e2e8f0',
                            backgroundColor: '#f8fafc',
                            minHeight: '40px',
                            boxShadow: 'none',
                            '&:hover': {
                              borderColor: '#cbd5e1'
                            }
                          }),
                          menu: (base) => ({
                            ...base,
                            zIndex: 100
                          })
                        }}
                      />
                    )}
                  />
                </div>
                {errors.partner_id && <p className="text-[10px] text-danger font-bold mt-1">{errors.partner_id.message}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Amount Paid *</label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input type="number" {...register('amount', { valueAsNumber: true })} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold" />
                  </div>
                  {errors.amount && <p className="text-[10px] text-danger font-bold mt-1">{errors.amount.message}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Payment Mode</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <select {...register('payment_method')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none">
                      <option value="CASH">Cash</option>
                      <option value="BANK_TRANSFER">Bank Transfer</option>
                      <option value="CHEQUE">Cheque</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Voucher Date *</label>
                  <input type="date" {...register('date')} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Ext. Reference</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-2.5 text-slate-400" size={16} />
                    <input {...register('reference')} placeholder="e.g. CHQ-5541" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Transaction Summary</label>
                <textarea {...register('description')} rows={2} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none" placeholder="Context for this payment..." />
              </div>
            </form>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 bg-slate-50 dark:bg-slate-800/50">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                onClick={handleSubmit(onSubmit)}
                disabled={isSubmitting}
                className="px-8 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-bold rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={18} />
                {isSubmitting ? 'Recording...' : 'Post Voucher'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
