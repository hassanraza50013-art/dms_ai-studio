import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, User, Phone, Mail, MapPin, CreditCard, Building2, UserCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../../lib/utils';

const customerSchema = z.object({
  name: z.string().min(2, 'Customer name is required'),
  contact_person: z.string().optional().or(z.literal('')),
  contact_no: z.string().min(10, 'Valid contact number is required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  address: z.string().min(5, 'Full address is required'),
  ntn_cnic: z.string().optional(),
  credit_limit: z.number().min(0).default(0),
  payment_terms_days: z.number().min(0).default(0),
  category_id: z.string().min(1, 'Customer category is required'),
  is_active: z.boolean().default(true),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

interface CustomerFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: CustomerFormValues) => void;
  categories: { id: string; name: string }[];
}

export function CustomerForm({ isOpen, onClose, initialData, onSubmit, categories }: CustomerFormProps) {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema) as any,
    defaultValues: initialData || { 
      is_active: true, 
      credit_limit: 0, 
      payment_terms_days: 0,
      category_id: '1' // Default to standard
    }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ 
        is_active: true, 
        credit_limit: 0, 
        payment_terms_days: 0,
        category_id: '1',
        name: '', email: '', contact_no: '', address: '', ntn_cnic: '', contact_person: ''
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
              <div>
                <h3 className="text-lg font-bold">
                  {initialData ? 'Update Customer Profile' : 'Enroll New Customer'}
                </h3>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Customer Lifecycle Management</p>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Identity */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase text-secondary tracking-widest flex items-center gap-2">
                    <UserCheck size={14} /> Identity Details
                  </h4>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Customer / Entity Name *</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('name')} placeholder="e.g. Metro Mart" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm" />
                    </div>
                    {errors.name && <p className="text-[10px] text-danger font-bold mt-1">{errors.name.message}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Category Tag *</label>
                    <select {...register('category_id')} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm font-bold appearance-none">
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    {errors.category_id && <p className="text-[10px] text-danger font-bold mt-1">{errors.category_id.message}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Tax / CNIC ID</label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('ntn_cnic')} placeholder="12345-1234567-1" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm" />
                    </div>
                  </div>
                </div>

                {/* Contact */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase text-secondary tracking-widest flex items-center gap-2">
                    <Phone size={14} /> Communication
                  </h4>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Primary Mobile *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('contact_no')} placeholder="+92 3XX XXXXXXX" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm font-number" />
                    </div>
                    {errors.contact_no && <p className="text-[10px] text-danger font-bold mt-1">{errors.contact_no.message}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Email (Optional)</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('email')} type="email" placeholder="customer@retail.com" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Contact Person Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('contact_person')} placeholder="Mr. Ahmed Ali" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm" />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2 space-y-6">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Shipment / Billing Address *</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-2 text-slate-400" size={16} />
                      <textarea {...register('address')} rows={2} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-secondary/20 focus:border-secondary text-sm resize-none" placeholder="Enter physical location for distribution..." />
                    </div>
                    {errors.address && <p className="text-[10px] text-danger font-bold mt-1">{errors.address.message}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-4">
                      <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">Finance & Credit Control</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Limit ($)</label>
                          <input type="number" {...register('credit_limit', { valueAsNumber: true })} className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-mono font-bold outline-none focus:ring-2 focus:ring-secondary/20" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Terms (Days)</label>
                          <input type="number" {...register('payment_terms_days', { valueAsNumber: true })} className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-secondary/20" />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div>
                        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-tighter mb-1">Active Status</h4>
                        <p className="text-[10px] text-slate-500 font-medium">Control ordering permissions</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" {...register('is_active')} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-secondary"></div>
                      </label>
                    </div>
                  </div>
                </div>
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
                className="px-10 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-bold rounded-xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Save size={18} />
                {isSubmitting ? 'Processing...' : 'Enroll Customer'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
