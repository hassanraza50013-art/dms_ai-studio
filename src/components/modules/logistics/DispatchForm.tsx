import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Truck, User, Package, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import CreatableSelect from 'react-select/creatable';

const ORDER_OPTIONS = [
  { value: 'SO-2024-009', label: 'SO-2024-009' },
  { value: 'SO-2024-010', label: 'SO-2024-010' },
  { value: 'SO-2024-011', label: 'SO-2024-011' },
  { value: 'SO-2024-012', label: 'SO-2024-012' }
];

const CUSTOMER_OPTIONS = [
  { value: 'Tech Solutions', label: 'Tech Solutions' },
  { value: 'Global Mart', label: 'Global Mart' },
  { value: 'Urban Mart', label: 'Urban Mart' },
  { value: 'Mega Store', label: 'Mega Store' }
];

const CARRIER_OPTIONS = [
  { value: 'TCS', label: 'TCS' },
  { value: 'Leopard Courier', label: 'Leopard Courier' },
  { value: 'Self Pickup', label: 'Self Pickup' },
  { value: 'Company Fleet', label: 'Company Fleet' }
];

const dispatchSchema = z.object({
  dispatch_number: z.string().min(2, 'Manifest number is required'),
  order_reference: z.string().min(2, 'Order reference is required'),
  customer: z.string().min(2, 'Consignee is required'),
  carrier: z.string().min(2, 'Carrier is required'),
  delivery_date: z.string().min(10, 'Delivery date is required'),
  status: z.enum(['PENDING', 'PACKED', 'SHIPPED', 'DELIVERED', 'FAILED'])
});

type DispatchFormValues = z.infer<typeof dispatchSchema>;

interface DispatchFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: any) => void;
  isReadOnly?: boolean;
}

export function DispatchForm({ isOpen, onClose, initialData, onSubmit, isReadOnly = false }: DispatchFormProps) {
  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<DispatchFormValues>({
    resolver: zodResolver(dispatchSchema) as any,
    defaultValues: initialData || { 
      dispatch_number: `DSP-${new Date().getFullYear().toString().substring(2)}-${Math.floor(1000 + Math.random() * 9000)}`,
      delivery_date: new Date().toISOString().split('T')[0],
      status: 'PENDING'
    }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ 
        dispatch_number: `DSP-${new Date().getFullYear().toString().substring(2)}-${Math.floor(1000 + Math.random() * 9000)}`,
        delivery_date: new Date().toISOString().split('T')[0],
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
            className="relative bg-white dark:bg-slate-900 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center font-black">DSP</div>
                <div>
                  <h3 className="text-lg font-bold">
                    {isReadOnly ? 'View Dispatch' : initialData ? 'Modify Dispatch' : 'Plan Shipment'}
                  </h3>
                </div>
              </div>
              <button type="button" onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form id="dispatch-form" onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Manifest Ref</label>
                    <div className="relative">
                      <Truck className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('dispatch_number')} className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-950 border-none rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-black font-mono disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Order Ref</label>
                    <div className="relative">
                      <Package className="absolute left-3 top-2.5 text-slate-400 z-10" size={16} />
                      <Controller
                        name="order_reference"
                        control={control}
                        render={({ field }) => (
                          <CreatableSelect
                            {...field}
                            isDisabled={isReadOnly}
                            options={ORDER_OPTIONS}
                            value={ORDER_OPTIONS.find(c => c.value === field.value) || (field.value ? { label: field.value, value: field.value } : null)}
                            onChange={(val) => field.onChange(val?.value || '')}
                            placeholder="Select Order"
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
                              })
                            }}
                          />
                        )}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Consignee</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 text-slate-400 z-10" size={16} />
                      <Controller
                        name="customer"
                        control={control}
                        render={({ field }) => (
                          <CreatableSelect
                            {...field}
                            isDisabled={isReadOnly}
                            options={CUSTOMER_OPTIONS}
                            value={CUSTOMER_OPTIONS.find(c => c.value === field.value) || (field.value ? { label: field.value, value: field.value } : null)}
                            onChange={(val) => field.onChange(val?.value || '')}
                            placeholder="Select Customer"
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
                              })
                            }}
                          />
                        )}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Carrier</label>
                    <div className="relative">
                      <Truck className="absolute left-3 top-2.5 text-slate-400 z-10" size={16} />
                      <Controller
                        name="carrier"
                        control={control}
                        render={({ field }) => (
                          <CreatableSelect
                            {...field}
                            isDisabled={isReadOnly}
                            options={CARRIER_OPTIONS}
                            value={CARRIER_OPTIONS.find(c => c.value === field.value) || (field.value ? { label: field.value, value: field.value } : null)}
                            onChange={(val) => field.onChange(val?.value || '')}
                            placeholder="Select Carrier"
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
                              })
                            }}
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('delivery_date')} type="date" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Status</label>
                    <select disabled={isReadOnly} {...register('status')} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-75">
                      <option value="PENDING">PENDING</option>
                      <option value="PACKED">PACKED</option>
                      <option value="SHIPPED">SHIPPED</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="FAILED">FAILED</option>
                    </select>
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
                  form="dispatch-form"
                  disabled={isSubmitting}
                  className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Save size={18} />
                  {isSubmitting ? 'Saving...' : 'Dispatch Shipment'}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
