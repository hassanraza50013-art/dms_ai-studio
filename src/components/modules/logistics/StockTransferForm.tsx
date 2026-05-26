import React from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Plus, Trash2, MoveHorizontal, MapPin, Package, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import CreatableSelect from 'react-select/creatable';

const WAREHOUSE_OPTIONS = [
  { value: 'Karachi HQ Main', label: 'Karachi HQ Main' },
  { value: 'Lahore Hub', label: 'Lahore Hub' },
  { value: 'Islamabad Center', label: 'Islamabad Center' },
  { value: 'Quetta Hub', label: 'Quetta Hub' }
];

const PRODUCT_OPTIONS = [
  { value: 'Honda Civic 2024', label: 'Honda Civic 2024' },
  { value: 'Toyota Corolla X', label: 'Toyota Corolla X' },
  { value: 'Samsung Galaxy S24', label: 'Samsung Galaxy S24' },
  { value: 'MacBook Pro M3', label: 'MacBook Pro M3' }
];

const transferSchema = z.object({
  transfer_number: z.string().min(2, 'Transfer number is required'),
  from_warehouse: z.string().min(2, 'Origin is required'),
  to_warehouse: z.string().min(2, 'Destination is required'),
  date: z.string().min(10, 'Date is required'),
  status: z.enum(['DRAFT', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED']),
  items: z.array(z.object({
    product_id: z.string().min(1, 'Product is required'),
    quantity: z.number().min(1, 'Quantity must be >= 1'),
  })).min(1, 'At least one item is required')
});

type TransferFormValues = z.infer<typeof transferSchema>;

interface StockTransferFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: any) => void;
  isReadOnly?: boolean;
}

export function StockTransferForm({ isOpen, onClose, initialData, onSubmit, isReadOnly = false }: StockTransferFormProps) {
  const { register, control, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<TransferFormValues>({
    resolver: zodResolver(transferSchema) as any,
    defaultValues: initialData || { 
      transfer_number: `ST-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      status: 'DRAFT',
      items: [{ product_id: '', quantity: 1 }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items'
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ 
        transfer_number: `ST-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().split('T')[0],
        status: 'DRAFT',
        items: [{ product_id: '', quantity: 1 }]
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
            className="relative bg-white dark:bg-slate-900 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500 text-white flex items-center justify-center font-black">ST</div>
                <div>
                  <h3 className="text-lg font-bold">
                    {isReadOnly ? 'View Transfer' : initialData ? 'Modify Transfer' : 'Deploy Transfer'}
                  </h3>
                </div>
              </div>
              <button type="button" onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form id="transfer-form" onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Transfer Number</label>
                    <div className="relative">
                      <MoveHorizontal className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('transfer_number')} className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-950 border-none rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-black font-mono disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Origin Warehouse</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-2.5 text-slate-400 z-10" size={16} />
                      <Controller
                        name="from_warehouse"
                        control={control}
                        render={({ field }) => (
                          <CreatableSelect
                            {...field}
                            isDisabled={isReadOnly}
                            options={WAREHOUSE_OPTIONS}
                            value={WAREHOUSE_OPTIONS.find(c => c.value === field.value) || (field.value ? { label: field.value, value: field.value } : null)}
                            onChange={(val) => field.onChange(val?.value || '')}
                            placeholder="Select Warehouse"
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
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Target Warehouse</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-2.5 text-slate-400 z-10" size={16} />
                      <Controller
                        name="to_warehouse"
                        control={control}
                        render={({ field }) => (
                          <CreatableSelect
                            {...field}
                            isDisabled={isReadOnly}
                            options={WAREHOUSE_OPTIONS}
                            value={WAREHOUSE_OPTIONS.find(c => c.value === field.value) || (field.value ? { label: field.value, value: field.value } : null)}
                            onChange={(val) => field.onChange(val?.value || '')}
                            placeholder="Select Warehouse"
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
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('date')} type="date" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Status</label>
                    <select disabled={isReadOnly} {...register('status')} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-75">
                      <option value="DRAFT">DRAFT</option>
                      <option value="IN_TRANSIT">IN TRANSIT</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-slate-900 dark:text-white">Payload Grid</h4>
                  {!isReadOnly && (
                    <button
                      type="button"
                      onClick={() => append({ product_id: '', quantity: 1 })}
                      className="text-xs font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                    >
                      <Plus size={14} /> Add SKU
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex items-start gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                      <div className="flex-1 space-y-1.5 z-20 relative">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Product ID / Name</label>
                        <Controller
                          name={`items.${index}.product_id`}
                          control={control}
                          render={({ field }) => (
                            <CreatableSelect
                              {...field}
                              isDisabled={isReadOnly}
                              options={PRODUCT_OPTIONS}
                              value={PRODUCT_OPTIONS.find(p => p.value === field.value) || (field.value ? { label: field.value, value: field.value } : null)}
                              onChange={(val) => field.onChange(val?.value || '')}
                              placeholder="Search Product..."
                              className="text-sm font-bold"
                              styles={{
                                control: (base) => ({
                                  ...base,
                                  borderRadius: '0.5rem',
                                  border: '1px solid #e2e8f0',
                                  minHeight: '36px',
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
                      <div className="w-24 space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Quantity</label>
                        <input
                          type="number"
                          disabled={isReadOnly}
                          {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-primary/20 text-sm disabled:opacity-75"
                        />
                      </div>
                      {!isReadOnly && fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="mt-6 p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                  {errors.items && (
                    <p className="text-xs text-rose-500 font-bold">{errors.items.message}</p>
                  )}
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
                  form="transfer-form"
                  disabled={isSubmitting}
                  className="px-8 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Save size={18} />
                  {isSubmitting ? 'Processing...' : 'Confirm Deploy'}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
