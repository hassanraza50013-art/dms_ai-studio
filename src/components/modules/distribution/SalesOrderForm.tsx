import React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, ShoppingBag, Calendar, User, MapPin, Package, Plus, Trash2, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const soItemSchema = z.object({
  product_id: z.string().min(1, 'Product is required'),
  quantity: z.number().min(1, 'Min 1 unit'),
  price: z.number().min(0),
});

const soSchema = z.object({
  so_number: z.string().min(2, 'SO Number is required'),
  customer_name: z.string().min(2, 'Customer name is required'),
  date: z.string().min(10, 'Date is required'),
  outlet: z.string().min(2, 'Sale point is required'),
  items: z.array(soItemSchema).min(1, 'At least one item required'),
});

type SOFormValues = z.infer<typeof soSchema>;

interface SalesOrderFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: SOFormValues) => void;
  isReadOnly?: boolean;
}

export function SalesOrderForm({ isOpen, onClose, initialData, onSubmit, isReadOnly = false }: SalesOrderFormProps) {
  const { register, control, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm<SOFormValues>({
    resolver: zodResolver(soSchema) as any,
    defaultValues: initialData || { 
      so_number: `SO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      items: [{ product_id: '', quantity: 1, price: 0 }]
    }
  });

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ 
        so_number: `SO-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().split('T')[0],
        items: [{ product_id: '', quantity: 1, price: 0 }]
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
                <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black">SO</div>
                <div>
                  <h3 className="text-lg font-bold">
                    {isReadOnly ? 'Analyze Strategic Booking' : initialData ? 'Modify Sales Order' : 'Initiate Distribution Log'}
                  </h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Demand Fulfillment Protocol</p>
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
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Order Identifier</label>
                    <div className="relative">
                      <Tag className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('so_number')} disabled={isReadOnly} className="w-full pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-950 border-none rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-black font-mono disabled:opacity-70" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Client Identity</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('customer_name')} disabled={isReadOnly} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold disabled:opacity-[0.65]" />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Logistics Hub</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <select {...register('outlet')} disabled={isReadOnly} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-[0.65]">
                        <option value="Main Distribution Center">Main Distribution Center</option>
                        <option value="DHA Kiosk">DHA Kiosk</option>
                        <option value="Gulshan Branch">Gulshan Branch</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-black uppercase text-slate-400 tracking-widest">Booking Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-2.5 text-slate-400" size={16} />
                      <input {...register('date')} type="date" disabled={isReadOnly} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-medium disabled:opacity-[0.65]" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                   <h4 className="text-xs font-black uppercase tracking-widest text-emerald-500 flex items-center gap-2">
                     <Package size={14} /> Unit Allocation Manifest
                   </h4>
                   {!isReadOnly && (
                     <button 
                      type="button"
                      onClick={() => append({ product_id: '', quantity: 1, price: 0 })}
                      className="text-[10px] font-black uppercase bg-emerald-500/10 text-emerald-600 px-3 py-1 rounded-full hover:bg-emerald-500 hover:text-white transition-all flex items-center gap-1.5"
                     >
                       <Plus size={12} /> Add Allocation
                     </button>
                   )}
                </div>

                <div className="space-y-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="flex gap-3 items-end bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 group transition-all hover:shadow-md">
                      <div className="flex-1 space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-400 px-1 italic">SKU Reference</label>
                        <select {...register(`items.${index}.product_id`)} disabled={isReadOnly} className="w-full px-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-[0.65]">
                          <option value="">Select Resource</option>
                          <option value="1">Samsung OLED 55"</option>
                          <option value="2">Dell Precision 5000</option>
                        </select>
                      </div>
                      <div className="w-24 space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-400 px-1 italic">Units</label>
                        <input type="number" {...register(`items.${index}.quantity`, { valueAsNumber: true })} disabled={isReadOnly} className="w-full px-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-black font-mono text-center disabled:opacity-[0.65]" />
                      </div>
                      <div className="w-32 space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-400 px-1 italic">Per Unit</label>
                        <input type="number" {...register(`items.${index}.price`, { valueAsNumber: true })} disabled={isReadOnly} className="w-full px-4 py-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-black font-mono text-right disabled:opacity-[0.65]" />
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
                 <span className="text-[10px] font-black uppercase text-slate-400 leading-none mb-1">Gross Conversion Value</span>
                 <span className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">${total?.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  type="button" 
                  onClick={onClose} 
                  className="px-4 py-2 text-sm font-black uppercase tracking-widest text-slate-500 hover:text-slate-800"
                >
                  {isReadOnly ? 'Dismiss' : 'Abort'}
                </button>
                {!isReadOnly && (
                  <button 
                    type="submit" 
                    onClick={handleSubmit(onSubmit)}
                    disabled={isSubmitting}
                    className="px-8 py-2.5 bg-emerald-600 dark:bg-emerald-500 text-white font-black rounded-xl shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    <Save size={18} />
                    {isSubmitting ? 'Syncing...' : 'Deploy Order'}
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
