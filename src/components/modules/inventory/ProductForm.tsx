import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Save, Package, Tag, Barcode, DollarSign, Layers, Info, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../../lib/utils';

const productSchema = z.object({
  name: z.string().min(2, 'Product name is required'),
  sku: z.string().min(3, 'SKU is required'),
  barcode: z.string().optional(),
  category_id: z.coerce.number().min(1, 'Category is required'),
  brand_id: z.coerce.number().optional().nullable(),
  brand_model_id: z.coerce.number().optional().nullable(),
  tax_id: z.coerce.number().optional().nullable(),
  unit_id: z.coerce.number().min(1, 'Base unit is required'),
  valuation_method: z.enum(['FIFO', 'LIFO', 'AVCO']).default('FIFO'),
  variations: z.array(z.number()).optional().default([]),
  variants: z.array(z.any()).optional().default([]),
  purchase_price: z.number().min(0, 'Must be positive'),
  sale_price: z.number().min(0, 'Must be positive'),
  stock_quantity: z.number().min(0).default(0),
  min_stock_level: z.number().min(0).default(0),
  images: z.array(z.any()).optional().default([]),
  description: z.string().optional(),
  is_active: z.boolean().default(true),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: any;
  onSubmit: (data: ProductFormValues) => void;
  categories: { id: string | number; name: string }[];
  brands?: { id: string | number; name: string }[];
  brandModels?: { id: string | number; name: string; brand_id?: number }[];
  taxes?: { id: string | number; name: string; rate?: number }[];
  units?: { id: string | number; name: string; short_name: string }[];
  variations?: { id: number; name: string }[];
  isReadOnly?: boolean;
}

export function ProductForm({ isOpen, onClose, initialData, onSubmit, categories, brands = [], brandModels = [], taxes = [], units = [], variations = [], isReadOnly = false }: ProductFormProps) {
  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema) as any,
    defaultValues: initialData || { 
      is_active: true,
      unit_id: Number(units[0]?.id || 1),
      valuation_method: 'FIFO',
      min_stock_level: 5,
      purchase_price: 0,
      sale_price: 0,
      variations: [],
      variants: [],
      images: []
    }
  });

  const selectedVariations = watch('variations') || [];
  const currentImages = watch('images') || [];
  const selectedCategoryId = watch('category_id');
  const selectedBrandId = watch('brand_id');

  const filteredBrands = brands.filter(b => 
    !selectedCategoryId || !(b as any).category_id || String((b as any).category_id) === String(selectedCategoryId)
  );

  const filteredModels = brandModels.filter(m => 
    !selectedBrandId || String(m.brand_id) === String(selectedBrandId)
  );

  const handleVariationToggle = (id: number) => {
    if (isReadOnly) return;
    const current = [...selectedVariations];
    const index = current.indexOf(id);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(id);
    }
    setValue('variations', current, { shouldValidate: true });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesUrl = Array.from(e.target.files).map((file: File) => URL.createObjectURL(file));
      setValue('images', [...currentImages, ...filesUrl], { shouldValidate: true });
    }
  };

  const removeImage = (indexToRemove: number) => {
    setValue('images', currentImages.filter((_, idx) => idx !== indexToRemove), { shouldValidate: true });
  };

  const makePrimaryImage = (index: number) => {
    if (index === 0) return;
    const newImages = [...currentImages];
    const [selectedImage] = newImages.splice(index, 1);
    newImages.unshift(selectedImage);
    setValue('images', newImages, { shouldValidate: true });
  };

  React.useEffect(() => {
    if (isOpen) {
      if (initialData) reset(initialData);
      else reset({ 
        is_active: true,
        unit_id: Number(units[0]?.id || 1),
        valuation_method: 'FIFO',
        stock_quantity: 0,
        min_stock_level: 5,
        purchase_price: 0,
        sale_price: 0,
        variations: [],
        variants: [],
        images: []
      });
    }
  }, [isOpen, initialData, reset, units]);

  // Reset brand and model when category changes
  React.useEffect(() => {
    if (selectedCategoryId) {
      const currentBrandId = watch('brand_id');
      if (currentBrandId && brands.find(b => String(b.id) === String(currentBrandId) && String((b as any).category_id) !== String(selectedCategoryId))) {
        setValue('brand_id', undefined);
        setValue('brand_model_id', undefined);
      }
    }
  }, [selectedCategoryId]);

  // Reset model when brand changes
  React.useEffect(() => {
    if (selectedBrandId) {
      const currentModelId = watch('brand_model_id');
      if (currentModelId && brandModels.find(m => String(m.id) === String(currentModelId) && String(m.brand_id) !== String(selectedBrandId))) {
        setValue('brand_model_id', undefined);
      }
    } else {
      setValue('brand_model_id', undefined);
    }
  }, [selectedBrandId]);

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
            className="relative bg-white dark:bg-slate-900 w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div>
                <h3 className="text-lg font-bold">
                  {isReadOnly ? 'Inspect Inventory Asset' : initialData ? 'Update Inventory Item' : 'Catalog New Product'}
                </h3>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Product Master Data Management</p>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 bg-slate-50/50 dark:bg-slate-900/10">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Main Content Column */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* General Info Card */}
                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h4 className="text-xs font-black uppercase text-primary tracking-widest flex items-center gap-2 mb-4">
                      <Info size={14} /> Basic Identification
                    </h4>
                    
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Product Name *</label>
                      <div className="relative">
                        <Package className="absolute left-3 top-2.5 text-slate-400" size={16} />
                        <input {...register('name')} disabled={isReadOnly} placeholder="e.g. Wireless Mouse G502" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm disabled:opacity-60" />
                      </div>
                      {errors.name && <p className="text-[10px] text-danger font-bold mt-1">{errors.name.message}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">SKU Code *</label>
                        <input {...register('sku')} disabled={isReadOnly} placeholder="MS-001" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-mono font-bold disabled:opacity-60" />
                        {errors.sku && <p className="text-[10px] text-danger font-bold mt-1">{errors.sku.message}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Barcode</label>
                        <div className="relative">
                          <Barcode className="absolute left-3 top-2.5 text-slate-400" size={16} />
                          <input {...register('barcode')} disabled={isReadOnly} placeholder="890123..." className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm disabled:opacity-60" />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Category *</label>
                        <select {...register('category_id')} disabled={isReadOnly} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-60">
                          <option value="">Select Category</option>
                          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        {errors.category_id && <p className="text-[10px] text-danger font-bold mt-1">{errors.category_id.message}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Base Unit *</label>
                        <select {...register('unit_id')} disabled={isReadOnly} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-60">
                          <option value="">Select Unit</option>
                          {units.map(u => <option key={u.id} value={u.id}>{u.name} ({u.short_name})</option>)}
                        </select>
                        {errors.unit_id && <p className="text-[10px] text-danger font-bold mt-1">{errors.unit_id.message}</p>}
                      </div>
                    </div>
                  </div>

                  {/* Images & Description Section */}
                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h4 className="text-xs font-black uppercase text-primary tracking-widest flex items-center gap-2 mb-4">
                      <ImageIcon size={14} /> Media & Content
                    </h4>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Product Images</label>
                      <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col gap-2 bg-slate-50 dark:bg-slate-900/50">
                        <div className="flex flex-wrap gap-4 w-full">
                          {currentImages.map((img: string, idx: number) => (
                            <div key={idx} className={cn("relative w-24 h-24 rounded-lg overflow-hidden border shadow-sm group", idx === 0 ? "border-primary ring-2 ring-primary/20" : "border-slate-200 dark:border-slate-800")}>
                              {idx === 0 && (
                                <div className="absolute top-0 left-0 w-full bg-primary text-white text-[8px] font-black uppercase text-center py-0.5 z-10">
                                  Primary
                                </div>
                              )}
                              <img src={img} alt={`Product ${idx}`} className="w-full h-full object-cover" />
                              {!isReadOnly && (
                                <div className="absolute inset-0 bg-black/50 text-white flex gap-2 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  {idx !== 0 && (
                                    <button
                                      type="button"
                                      onClick={() => makePrimaryImage(idx)}
                                      className="p-1 hover:bg-white/20 rounded-md transition-colors"
                                      title="Set as Primary"
                                    >
                                      <ImageIcon size={14} />
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => removeImage(idx)}
                                    className="p-1 hover:bg-rose-500/80 rounded-md transition-colors"
                                    title="Delete Image"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}
                          {!isReadOnly && (
                            <label className="w-24 h-24 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-slate-500 hover:text-primary hover:border-primary hover:bg-primary/5 transition-all cursor-pointer">
                              <Upload size={20} className="mb-1" />
                              <span className="text-[10px] font-bold">Upload</span>
                              <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                            </label>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Description & Technical Specs</label>
                      <textarea {...register('description')} disabled={isReadOnly} rows={4} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none disabled:opacity-60" placeholder="Enter detailed product information..." />
                    </div>
                  </div>

                </div>

                {/* Sidebar Column */}
                <div className="lg:col-span-1 space-y-6">
                  
                  {/* Pricing Card */}
                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h4 className="text-xs font-black uppercase text-primary tracking-widest flex items-center gap-2 mb-4">
                      <DollarSign size={14} /> Commercial Details
                    </h4>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Retail Price</label>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-slate-400 text-sm font-bold">$</span>
                          <input type="number" step="0.01" {...register('sale_price', { valueAsNumber: true })} disabled={isReadOnly} className="w-full pl-7 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-lg font-mono font-bold text-primary disabled:opacity-60" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Cost Price</label>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-slate-400 text-sm font-bold">$</span>
                          <input type="number" step="0.01" {...register('purchase_price', { valueAsNumber: true })} disabled={isReadOnly} className="w-full pl-7 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-mono font-bold disabled:opacity-60" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Valuation Method</label>
                        <select {...register('valuation_method')} disabled={isReadOnly} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-60">
                          <option value="FIFO">First In, First Out (FIFO)</option>
                          <option value="LIFO">Last In, First Out (LIFO)</option>
                          <option value="AVCO">Average Cost (AVCO)</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Tax Class</label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-2.5 text-slate-400" size={16} />
                          <select {...register('tax_id')} disabled={isReadOnly} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-60">
                            <option value="">Standard Tax</option>
                            {taxes.map(t => <option key={t.id} value={t.id}>{t.name} ({t.rate || 0}%)</option>)}
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Classification Card */}
                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h4 className="text-xs font-black uppercase text-primary tracking-widest flex items-center gap-2 mb-4">
                      <Tag size={14} /> Brand & Taxonomy
                    </h4>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Brand / Manufacturer</label>
                      <div className="relative">
                        <Tag className="absolute left-3 top-2.5 text-slate-400" size={16} />
                        <select {...register('brand_id')} disabled={isReadOnly} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-60">
                          <option value="">Select Brand</option>
                          {filteredBrands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Brand Model</label>
                      <div className="relative">
                        <Tag className="absolute left-3 top-2.5 text-slate-400" size={16} />
                        <select {...register('brand_model_id')} disabled={isReadOnly} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm font-bold appearance-none disabled:opacity-60">
                          <option value="">Select Model</option>
                          {filteredModels.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Inventory & Display Card */}
                  <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h4 className="text-xs font-black uppercase text-primary tracking-widest flex items-center gap-2 mb-4">
                      <Layers size={14} /> Inventory Management
                    </h4>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">In Stock *</label>
                        <div className="relative">
                          <Layers className="absolute left-3 top-2.5 text-slate-400" size={16} />
                          <input type="number" {...register('stock_quantity', { valueAsNumber: true })} disabled={isReadOnly} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm disabled:opacity-60 font-bold" />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Safety Stock Level</label>
                        <div className="relative">
                          <Layers className="absolute left-3 top-2.5 text-slate-400" size={16} />
                          <input type="number" {...register('min_stock_level', { valueAsNumber: true })} disabled={isReadOnly} className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm disabled:opacity-60" />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-800 mt-4">
                      <div className="flex-1">
                        <h4 className="text-sm font-bold">Trading Status</h4>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Availability for sales</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" {...register('is_active')} disabled={isReadOnly} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                      </label>
                    </div>

                    {variations.length > 0 && (
                      <div className="space-y-4 mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                        <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300">Product Variations</h4>
                        <div className="flex flex-wrap gap-2">
                          {variations.map(variation => (
                            <button
                              key={variation.id}
                              type="button"
                              disabled={isReadOnly}
                              onClick={() => handleVariationToggle(variation.id)}
                              className={cn(
                                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all border",
                                selectedVariations.includes(variation.id) 
                                  ? "bg-primary text-primary-foreground border-primary" 
                                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600",
                                isReadOnly && "opacity-60 cursor-not-allowed"
                              )}
                            >
                              {variation.name}
                            </button>
                          ))}
                        </div>

                        {selectedVariations.length > 0 && (
                          <div className="pt-2">
                            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">Generated Variants</h4>
                            <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-3 border border-slate-200 dark:border-slate-800">
                              <p className="text-xs text-slate-500 font-medium">Variants (SKUs) will be automatically generated upon saving.</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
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
                {isReadOnly ? 'Close' : 'Cancel'}
              </button>
              {!isReadOnly && (
                <button 
                  type="submit" 
                  onClick={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                  className="px-8 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white font-bold rounded-xl shadow-lg ring-offset-2 focus:ring-2 focus:ring-primary transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  <Save size={18} />
                  {isSubmitting ? 'Syncing...' : 'Save Product'}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
