import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, ShoppingCart, Calendar, User, Building2, Package, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const poItemSchema = z.object({
  item_id: z.string().min(1, 'Item is required'),
  quantity: z.number().min(1, 'Min 1 unit'),
  price: z.number().min(0),
});

const poSchema = z.object({
  po_number: z.string().min(2, 'PO Number is required'),
  vendor_id: z.string().min(1, 'Vendor is required'),
  date: z.string().min(10, 'Date is required'),
  branch: z.string().min(2, 'Branch is required'),
  items: z.array(poItemSchema).min(1, 'At least one item required'),
});

type POFormValues = z.infer<typeof poSchema>;

interface PurchaseOrderFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: POFormValues) => void;
  isReadOnly?: boolean;
}

export function PurchaseOrderForm({ isOpen, onClose, initialData, onSubmit, isReadOnly }: PurchaseOrderFormProps) {
  const { register, control, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm<POFormValues>({
    resolver: zodResolver(poSchema) as any,
    defaultValues: initialData || { 
      po_number: `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      items: [{ item_id: '', quantity: 1, price: 0 }]
    }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ 
        po_number: `PO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().split('T')[0],
        items: [{ item_id: '', quantity: 1, price: 0 }]
      });
    }
  }, [isOpen, initialData, reset]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items"
  });

  const items = watch('items');
  const total = items.reduce((acc, item) => acc + (item.quantity * item.price), 0);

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
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-black">PO</div>
                <h3 className="text-lg font-bold">
                  {initialData ? (isReadOnly ? 'View Strategic Order' : 'Modify Strategic Order') : 'Deploy Purchase Request'}
                </h3>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                   <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Order Reference</label>
                    <div className="relative">
                      <ShoppingCart className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('po_number')} className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-950 border-none rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-black font-mono disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Execution Branch</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <select disabled={isReadOnly} {...register('branch')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold disabled:opacity-75">
                        <option value="">Select Branch</option>
                        <option value="Karachi HQ">Karachi HQ</option>
                        <option value="Lahore Mini">Lahore Mini</option>
                        <option value="Islamabad Branch">Islamabad Branch</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Scheduled Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input disabled={isReadOnly} {...register('date')} type="date" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium disabled:opacity-75" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Supplying Entity</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <select disabled={isReadOnly} {...register('vendor_id')} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold disabled:opacity-75">
                        <option value="">Select Vendor</option>
                        <option value="1">TechFlow Solutions</option>
                        <option value="2">Global Logics</option>
                        <option value="3">Paper & Co</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                   <h4 className="text-xs font-black uppercase tracking-widest text-primary flex items-center gap-2">
                     <Package size={14} /> Line Items Checklist
                   </h4>
                   {!isReadOnly && (
                     <button 
                      type="button"
                      onClick={() => append({ item_id: '', quantity: 1, price: 0 })}
                      className="text-[10px] font-black uppercase bg-primary/10 text-primary px-3 py-1 rounded-full hover:bg-primary hover:text-white transition-all flex items-center gap-1.5"
                     >
                       <Plus size={12} /> Add SKU
                     </button>
                   )}
                </div>

                <div className="space-y-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex gap-3 items-end bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 group">
                      <div className="flex-1 space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-400 px-1">Item SKU</label>
                        <select disabled={isReadOnly} {...register(`items.${index}.item_id`)} className="w-full px-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold disabled:opacity-75">
                          <option value="">Select Item</option>
                          <option value="1">Samsung 24" LED</option>
                          <option value="2">Logitech Keyboard</option>
                        </select>
                      </div>
                      <div className="w-24 space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-400 px-1">Qty</label>
                        <input disabled={isReadOnly} type="number" {...register(`items.${index}.quantity`, { valueAsNumber: true })} className="w-full px-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-black font-mono text-center disabled:opacity-75" />
                      </div>
                      <div className="w-32 space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-400 px-1">Unit Price</label>
                        <input disabled={isReadOnly} type="number" {...register(`items.${index}.price`, { valueAsNumber: true })} className="w-full px-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-black font-mono text-right disabled:opacity-75" />
                      </div>
                      {!isReadOnly && (
                        <button 
                          type="button" 
                          onClick={() => remove(index)}
                          className="p-2.5 text-rose-300 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </form>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div className="flex flex-col">
                 <span className="text-[10px] font-black uppercase text-slate-400 leading-none mb-1">Estimated Net Total</span>
                 <span className="text-xl font-black font-mono text-slate-900 dark:text-white">${total?.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  type="button" 
                  onClick={onClose} 
                  className="px-4 py-2 text-sm font-black uppercase tracking-widest text-slate-500 hover:text-slate-800"
                >
                  {isReadOnly ? 'Close' : 'Abort'}
                </button>
                {!isReadOnly && (
                  <button 
                    type="submit" 
                    onClick={handleSubmit(onSubmit)}
                    disabled={isSubmitting}
                    className="px-8 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-black rounded-xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save size={18} />
                    {isSubmitting ? 'Syncing...' : 'Deploy PO'}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
