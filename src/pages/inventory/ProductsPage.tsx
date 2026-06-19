import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ProductForm } from '../../components/modules/inventory/ProductForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Eye, Plus, Download, Package, Barcode, DollarSign, Layers, Search, Filter, ArrowUpRight, ArrowDownRight, TrendingUp, CheckSquare } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface Product {
  id: number;
  name: string;
  sku: string;
  barcode: string;
  category_name: string;
  brand_name?: string;
  variations?: number[];
  images?: string[];
  unit: string;
  purchase_price: number;
  sale_price: number;
  stock_quantity: number;
  min_stock_level: number;
  is_active: boolean;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [brandModels, setBrandModels] = useState<any[]>([]);
  const [taxes, setTaxes] = useState<any[]>([]);
  const [units, setUnits] = useState<any[]>([]);
  const [variations, setVariations] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<Product[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [prodRes, catRes, brandRes, taxRes, unitRes, varRes] = await Promise.all([
        api.get('/products'),
        api.get('/categories'),
        api.get('/brands'),
        api.get('/taxes'),
        api.get('/units'),
        api.get('/variations')
      ]);
      setProducts(prodRes.data.data || prodRes.data || []);
      setCategories(catRes.data.data || catRes.data || []);
      setBrands(brandRes.data.data || brandRes.data || []);
      setBrandModels([]); // Fetch conditionally when a brand is selected, or remove if unused in the list view
      setTaxes(taxRes.data.data || taxRes.data || []);
      setUnits(unitRes.data.data || unitRes.data || []);
      setVariations(varRes.data.data || varRes.data || []);
    } catch (error) {
      console.error('Failed to fetch data', error);
      toast.error('Failed to load products and dependencies');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
       const response = await api.get('/products');
       setProducts(response.data.data || response.data || []);
    } catch (error) {
       console.error('Failed to fetch products', error);
       toast.error('Failed to load products');
    }
  };

  useEffect(() => {
     fetchData();
  }, []);

  const handleExport = () => {
    const csvContent = [
      ['Name', 'SKU', 'Barcode', 'Category', 'Brand', 'Unit', 'Purchase Price', 'Sale Price', 'Stock', 'Min Stock', 'Status'].join(','),
      ...products.map(p => [
        `"${p.name}"`,
        p.sku,
        p.barcode || '',
        p.category_name || '',
        p.brand_name || '',
        p.unit || '',
        p.purchase_price,
        p.sale_price,
        p.stock_quantity,
        p.min_stock_level,
        p.is_active ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `products_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Catalog exported successfully');
  };

  const handleCreate = () => {
    setSelectedProduct(undefined);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleView = (product: Product) => {
    setSelectedProduct(product);
    setIsReadOnly(true);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (product: Product) => {
    setSelectedProduct(product);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedProduct) return;
    try {
      await api.delete(`/products/${selectedProduct.id}`);
      toast.success('Item removed from catalog');
      fetchProducts();
    } catch (error) {
       console.error('Delete product failed:', error);
       toast.error('Failed to remove item');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/products/${r.id}`)));
      toast.success(`${selectedRows.length} items removed from catalog`);
      fetchProducts();
    } catch (error) {
       console.error('Bulk delete failed:', error);
       toast.error('Some items might not have been removed');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedProduct) {
        await api.put(`/products/${selectedProduct.id}`, data);
        toast.success('Product details updated');
      } else {
        await api.post('/products', data);
        toast.success('Product added to catalog');
      }
      fetchProducts();
      setIsFormOpen(false);
    } catch (error: any) {
       
       if (error.response?.data?.errors) {
        const errorMessages = Object.values(error.response.data.errors).flat().join(', ');
        toast.error(errorMessages || 'Failed to save');
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to save. Please check inputs.');
      }
    }
  };

  const columns: ColumnDef<Product>[] = [
    {
      accessorKey: 'name',
      header: 'Product Details',
      cell: ({ row }) => (
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden p-1">
             <div className="w-full h-full rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center overflow-hidden">
                {row.original.images && row.original.images.length > 0 ? (
                  <img src={row.original.images[0]} alt={row.original.name} className="w-full h-full object-cover" />
                ) : (
                  <Package size={20} className="text-slate-400" />
                )}
             </div>
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.name}</div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">SKU: {row.original.sku}</span>
              <span className="text-[9px] font-black uppercase text-primary tracking-widest">{row.original.category_name}</span>
              {row.original.brand_name && (
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">{row.original.brand_name}</span>
              )}
            </div>
            {row.original.variations && row.original.variations.length > 0 && (
              <div className="mt-1">
                <span className="text-[9px] font-bold text-slate-400 border border-slate-200 dark:border-slate-800 rounded px-1.5 py-0.5">{row.original.variations.length} Variations</span>
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'stock_quantity',
      header: 'Inventory',
      cell: ({ row }) => (
        <div className="space-y-1">
          <div className={cn(
            "text-base font-black font-mono",
            row.original.stock_quantity <= row.original.min_stock_level ? "text-rose-500" : "text-slate-900 dark:text-white"
          )}>
            {row.original.stock_quantity?.toLocaleString()} <span className="text-[10px] font-bold uppercase text-slate-400">{row.original.unit}</span>
          </div>
          {row.original.stock_quantity <= row.original.min_stock_level ? (
            <div className="text-[9px] font-black text-rose-500 uppercase flex items-center gap-1.5 tracking-tighter">
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
              Critical Shortage
            </div>
          ) : (
             <div className="text-[9px] font-black text-emerald-500 uppercase flex items-center gap-1.5 tracking-tighter">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              In Stock
            </div>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'sale_price',
      header: 'Retail Price',
      cell: ({ row }) => (
        <div className="space-y-1">
           <div className="font-mono font-black text-slate-900 dark:text-white text-base">
             ${row.original.sale_price.toFixed(2)}
           </div>
           <div className="text-[10px] font-bold text-slate-400">
             Cost: ${row.original.purchase_price.toFixed(2)}
           </div>
        </div>
      ),
    },
    {
      accessorKey: 'is_active',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.is_active} />,
    },
    {
      id: 'actions',
      header: 'Control',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            title="Inspect"
            onClick={() => handleView(row.original)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all"
          >
            <Eye size={16} />
          </button>
          <button 
            onClick={() => handleEdit(row.original)}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all"
          >
            <Edit2 size={16} />
          </button>
          <button 
            onClick={() => handleDeleteTrigger(row.original)}
            className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-500 rounded-xl transition-all"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter.length > 0 ? categoryFilter.includes(p.category_name) : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Command Catalog" 
        description="The nexus of your goods. Curate, price, and monitor your enterprise-wide product ecosystem."
        breadcrumbs={[
          { label: 'Inventory', href: '/inventory' },
          { label: 'Products' }
        ]}
        actions={
          <div className="flex items-center gap-3">
             <div className="hidden lg:flex items-center gap-3 px-4 h-11 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl mr-2">
                <div className="flex flex-col items-end">
                   <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest leading-none">Catalog Value</span>
                   <span className="text-sm font-black font-mono">$1.2M</span>
                </div>
                <div className="w-px h-6 bg-slate-200 dark:bg-slate-800" />
                <TrendingUp size={16} className="text-emerald-500" />
             </div>
             
             <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-600 dark:text-slate-300 hover:text-primary transition-all shadow-sm text-xs font-black uppercase tracking-widest">
                <Download size={16} className="text-primary hidden sm:block" /> 
                <span>Export</span>
             </button>
             <button 
                onClick={handleCreate}
                className="bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white px-6 py-2.5 rounded-2xl text-sm font-black shadow-xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
             >
                <Plus size={20} /> Deploy Product
             </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Marketable Assets', val: products.length, icon: Package, change: '+4', color: 'text-blue-500' },
          { label: 'Shortfall Assets', val: products.filter(p => p.stock_quantity <= p.min_stock_level).length, icon: Layers, change: 'Critical', color: 'text-rose-500' },
          { label: 'Total Volume', val: products.reduce((acc, p) => acc + p.stock_quantity, 0)?.toLocaleString(), icon: Barcode, change: '12%', color: 'text-emerald-500' },
          { label: 'Avg Margin', val: '28%', icon: DollarSign, change: '+1.5%', color: 'text-amber-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm group hover:border-primary/20 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
               <div className={`w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center ${stat.color} group-hover:scale-110 transition-transform`}>
                  <stat.icon size={20} />
               </div>
               <span className={cn(
                 "text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter",
                 stat.color === 'text-rose-500' ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"
               )}>
                 {stat.change}
               </span>
            </div>
            <div className="text-3xl font-black font-mono leading-none mb-1 tracking-tighter">{stat.val}</div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="relative w-full sm:max-w-md group">
          <Search className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Scan Barcode or Search Catalog..." 
            className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 text-sm font-medium transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
           <div className="relative group">
             <Filter className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
             <select 
               multiple
               value={categoryFilter}
               onChange={(e) => {
                 const values = Array.from(e.target.selectedOptions, (option: any) => option.value);
                 if (values.includes("")) {
                   setCategoryFilter([]);
                 } else {
                   setCategoryFilter(values);
                 }
               }}
               className="pl-10 pr-8 py-2 h-11 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:text-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all cursor-pointer"
               style={{ scrollbarWidth: 'none' }}
             >
               <option value="" className="py-1 px-2 checked:bg-primary/10">All Categories</option>
               {categories.map(c => (
                 <option key={c.id} value={c.name} className="py-1 px-2 checked:bg-primary/10">{c.name}</option>
               ))}
             </select>
           </div>
           <button className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 rounded-2xl text-xs font-black uppercase tracking-widest shadow-lg shadow-slate-900/10 hover:scale-105 transition-all">
              Run Audit
           </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden">
        <DataTable 
          columns={columns} 
          data={filteredProducts} 
          enableSelection
          onSelectionChange={setSelectedRows}
          bulkActions={
            <button 
              onClick={() => setIsBulkDeleteOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-900/50 rounded-xl text-xs font-bold transition-all"
            >
              <Trash2 size={14} />
              Delete Selected ({selectedRows.length})
            </button>
          }
        />
      </div>

      <ProductForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedProduct ? { 
          ...selectedProduct, 
          category_id: categories.find(c => c.name === selectedProduct.category_name)?.id,
          brand_id: brands.find(b => b.name === selectedProduct.brand_name)?.id || undefined
        } : undefined}
        onSubmit={handleFormSubmit}
        categories={categories}
        brands={brands}
        brandModels={brandModels}
        taxes={taxes}
        units={units}
        variations={variations}
        isReadOnly={isReadOnly}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Discontinue Product?"
        message={`Are you sure you want to remove '${selectedProduct?.name}'? This will archive the item but inventory history will be preserved.`}
        confirmText="Confirm"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Delete Multiple Items"
        message={`Are you sure you want to remove ${selectedRows.length} selected items from the catalog? This action cannot be undone.`}
        confirmText="Delete Selected"
        variant="danger"
      />
    </div>
  );
}

