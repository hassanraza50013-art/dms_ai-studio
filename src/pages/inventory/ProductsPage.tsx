import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ProductForm } from '../../components/modules/inventory/ProductForm';
import { ImportWizard } from '../../components/shared/ImportWizard';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Eye, Plus, Download, Upload, Package, Barcode, DollarSign, Layers, Search, Filter, ArrowUpRight, ArrowDownRight, TrendingUp, CheckSquare } from 'lucide-react';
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

const DUMMY_PRODUCTS: Product[] = [
  { id: 1, name: 'Samsung 24" LED Monitor', sku: 'MON-SS-24', barcode: '880123456781', category_name: 'Electronics', brand_name: 'Samsung', variations: [2], images: ['https://images.unsplash.com/photo-1527443154391-507e9dc6c5cc?w=800&q=80'], unit: 'pcs', purchase_price: 120.00, sale_price: 155.50, stock_quantity: 45, min_stock_level: 10, is_active: true },
  { id: 2, name: 'Logitech Wireless Combo MK270', sku: 'KB-LOG-MK27', barcode: '097855088231', category_name: 'Computer Accessories', brand_name: 'Logitech', variations: [2], unit: 'box', purchase_price: 25.40, sale_price: 35.00, stock_quantity: 8, min_stock_level: 15, is_active: true },
  { id: 3, name: 'HP LaserJet Pro M404n', sku: 'PR-HP-M404', barcode: '193424123456', category_name: 'Electronics', brand_name: 'HP', variations: [], unit: 'pcs', purchase_price: 210.00, sale_price: 280.00, stock_quantity: 3, min_stock_level: 5, is_active: false },
  { id: 4, name: 'Dell XPS 13 Laptop', sku: 'LT-DELL-XPS13', barcode: '745231908234', category_name: 'Electronics', variations: [2, 3], images: ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&q=80'], unit: 'pcs', purchase_price: 950.00, sale_price: 1200.00, stock_quantity: 12, min_stock_level: 5, is_active: true },
  { id: 5, name: 'Ergonomic Office Chair', sku: 'FUR-CH-001', barcode: '665432190871', category_name: 'Office Furniture', brand_name: 'Local Master', variations: [2, 4], unit: 'pcs', purchase_price: 85.00, sale_price: 145.00, stock_quantity: 25, min_stock_level: 8, is_active: true },
];

const CATEGORIES = [
  { id: '1', name: 'Electronics' },
  { id: '2', name: 'Computer Accessories' },
  { id: '3', name: 'Office Furniture' },
  { id: '4', name: 'Cleaning Supplies' },
];

const BRANDS = [
  { id: '1', name: 'Samsung' },
  { id: '2', name: 'Logitech' },
  { id: '3', name: 'HP' },
  { id: '4', name: 'Local Master' },
];

const BRAND_MODELS = [
  { id: '1', name: 'Galaxy S23', brand_id: 1 },
  { id: '2', name: 'MX Master 3', brand_id: 2 },
];

const TAXES = [
  { id: '1', name: 'VAT', rate: 20 },
  { id: '2', name: 'GST', rate: 10 },
  { id: '3', name: 'No Tax', rate: 0 },
];

const VARIATIONS = [
  { id: 1, name: 'Standard Sizes' },
  { id: 2, name: 'Basic Colors' },
  { id: 3, name: 'Phone Storage' },
  { id: 4, name: 'Fabric Type' },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(DUMMY_PRODUCTS);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<Product[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const productTemplateCsv = 'data:text/csv;charset=utf-8,Name,SKU,Barcode,Category,Brand,Unit,Purchase_Price,Sale_Price,Stock,Min_Stock\nTest Product,TEST-001,123456789,Electronics,BrandX,pcs,10.00,20.00,100,10';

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

  const confirmDelete = () => {
    setProducts(prev => prev.filter(p => p.id !== selectedProduct?.id));
    toast.success('Item removed from catalog');
    setIsDeleteOpen(false);
  };

  const confirmBulkDelete = () => {
    const idsToDelete = selectedRows.map(r => r.id);
    setProducts(prev => prev.filter(p => !idsToDelete.includes(p.id)));
    toast.success(`${selectedRows.length} items removed from catalog`);
    setSelectedRows([]);
    setIsBulkDeleteOpen(false);
  };

  const handleFormSubmit = (data: any) => {
    const categoryName = CATEGORIES.find(c => c.id === data.category_id)?.name || 'General';
    const brandName = BRANDS.find(b => b.id === data.brand_id)?.name;
    
    if (selectedProduct) {
      setProducts(prev => prev.map(p => p.id === selectedProduct.id ? { ...p, ...data, category_name: categoryName, brand_name: brandName } : p));
      toast.success('Product details updated');
    } else {
      const newProduct = {
        ...data,
        id: Math.max(...products.map(p => p.id)) + 1,
        category_name: categoryName,
        brand_name: brandName,
        stock_quantity: data.stock_quantity ?? 0
      };
      setProducts(prev => [newProduct, ...prev]);
      toast.success('Product added to catalog');
    }
    setIsFormOpen(false);
  };

  const handleImport = async (data: any[]) => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const imported = data.map((item, index) => ({
          id: Math.max(0, ...products.map(p => p.id)) + index + 1,
          name: item.name || item.Name || 'Imported Product',
          sku: item.sku || item.SKU || `SKU-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
          barcode: item.barcode || item.Barcode || '',
          category_name: item.category_name || item.Category || 'General',
          brand_name: item.brand_name || item.Brand || undefined,
          variations: [],
          unit: item.unit || item.Unit || 'pcs',
          purchase_price: parseFloat(item.purchase_price || item.Purchase_Price) || 0,
          sale_price: parseFloat(item.sale_price || item.Sale_Price) || 0,
          stock_quantity: parseInt(item.stock_quantity || item.Stock) || 0,
          min_stock_level: parseInt(item.min_stock_level || item.Min_Stock) || 5,
          is_active: item.Status === 'Inactive' || item.is_active === false ? false : true
        }));
        setProducts(prev => [...imported, ...prev]);
        resolve();
      }, 1500);
    });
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
            {row.original.stock_quantity.toLocaleString()} <span className="text-[10px] font-bold uppercase text-slate-400">{row.original.unit}</span>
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
                onClick={() => setIsImportOpen(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-600 dark:text-slate-300 hover:text-primary transition-all shadow-sm text-xs font-black uppercase tracking-widest"
             >
                <Upload size={16} className="text-primary hidden sm:block" />
                <span>Import</span>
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
          { label: 'Total Volume', val: products.reduce((acc, p) => acc + p.stock_quantity, 0).toLocaleString(), icon: Barcode, change: '12%', color: 'text-emerald-500' },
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
               {CATEGORIES.map(c => (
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
          category_id: CATEGORIES.find(c => c.name === selectedProduct.category_name)?.id,
          brand_id: BRANDS.find(b => b.name === selectedProduct.brand_name)?.id || undefined
        } : undefined}
        onSubmit={handleFormSubmit}
        categories={CATEGORIES}
        brands={BRANDS}
        brandModels={BRAND_MODELS}
        taxes={TAXES}
        variations={VARIATIONS}
        isReadOnly={isReadOnly}
      />

      <ImportWizard 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Products"
        onImport={handleImport}
        templateUrl={productTemplateCsv}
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

