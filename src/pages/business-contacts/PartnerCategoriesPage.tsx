import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PartnerCategoryForm } from '../../components/modules/business-contacts/PartnerCategoryForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { ImportWizard } from '../../components/shared/ImportWizard';
import { Search, Filter, Download, Upload, Edit2, Trash2, Plus, Layers, UserCircle2, Truck } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface PartnerCategory {
  id: number;
  name: string;
  type: string;
  color: string;
  partners_count: number;
  is_active: boolean;
}

const DUMMY_PARTER_CATEGORIES: PartnerCategory[] = [
  { id: 1, name: 'Key Accounts', type: 'CUSTOMER', color: '#10b981', partners_count: 12, is_active: true },
  { id: 2, name: 'Standard Retailers', type: 'CUSTOMER', color: '#3b82f6', partners_count: 85, is_active: true },
  { id: 3, name: 'Material Suppliers', type: 'SUPPLIER', color: '#f59e0b', partners_count: 8, is_active: true },
  { id: 4, name: 'Logistics Partners', type: 'BOTH', color: '#8b5cf6', partners_count: 4, is_active: true },
  { id: 5, name: 'Terminated', type: 'BOTH', color: '#ef4444', partners_count: 3, is_active: false },
];

export default function PartnerCategoriesPage() {
  const [categories, setCategories] = useState<PartnerCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<PartnerCategory | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string[]>([]);
  const [selectedRows, setSelectedRows] = useState<PartnerCategory[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/partner_categories');
      setCategories(response.data.data || response.data);
    } catch (error) {
       console.error('Failed to fetch partner categories:', error);
       toast.error('Failed to load categories');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const categoryTemplateCsv = 'data:text/csv;charset=utf-8,Name,Type,Color,Status\nTest Category,CUSTOMER,#ff0000,Active';

  const handleExport = () => {
    const csvContent = [
      ['Name', 'Type', 'Color', 'Partners Count', 'Status'].join(','),
      ...categories.map(c => [
        `"${c.name}"`,
        c.type,
        c.color,
        c.partners_count,
        c.is_active ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `partner_categories_export_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Categories exported successfully');
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/partner_categories/${r.id}`)));
      toast.success(`${selectedRows.length} categories removed`);
      fetchCategories();
    } catch (error) {
      console.error('Bulk delete failed:', error);
      toast.error('Some categories might not have been deleted');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleImport = async (data: any[]) => {
    try {
      await api.post('/partner_categories/import', { data });
      toast.success(`${data.length} categories imported`);
      fetchCategories();
      setIsImportOpen(false);
    } catch (error) {
      console.error('Import failed:', error);
      toast.error('Failed to import categories');
    }
  };

  const handleCreate = () => {
    setSelectedCategory(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (category: PartnerCategory) => {
    setSelectedCategory(category);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (category: PartnerCategory) => {
    setSelectedCategory(category);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedCategory) return;
    try {
      await api.delete(`/partner_categories/${selectedCategory.id}`);
      toast.success('Category removed');
      fetchCategories();
    } catch (error) {
       console.error('Delete category failed:', error);
       toast.error('Failed to remove category');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedCategory) {
        await api.put(`/partner_categories/${selectedCategory.id}`, data);
        toast.success('Category classification synced');
      } else {
        await api.post('/partner_categories', data);
        toast.success('Registration successful');
      }
      fetchCategories();
      setIsFormOpen(false);
    } catch (error) {
       
       toast.error('Failed to save category');
    }
  };

  const columns: ColumnDef<PartnerCategory>[] = [
    {
      accessorKey: 'name',
      header: 'Partner Segmentation',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black shadow-sm"
            style={{ backgroundColor: row.original.color }}
          >
            {row.original.name.charAt(0)}
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.name}</div>
            <div className="flex items-center gap-4 mt-0.5">
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">ID: PT-CAT-{row.original.id.toString().padStart(3, '0')}</span>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: row.original.color }}></div>
                <span className="text-[9px] font-mono text-slate-500 font-bold uppercase">{row.original.color}</span>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'type',
      header: 'Association Type',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5">
          {row.original.type === 'CUSTOMER' && <UserCircle2 size={12} className="text-blue-500" />}
          {row.original.type === 'SUPPLIER' && <Truck size={12} className="text-orange-500" />}
          {row.original.type === 'BOTH' && <Layers size={12} className="text-purple-500" />}
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400">
            {row.original.type}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'partners_count',
      header: 'Network Size',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg font-mono font-bold text-xs">
            {row.original.partners_count}
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Active Partners</span>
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
            onClick={() => handleEdit(row.original)}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-lg transition-all"
          >
            <Edit2 size={16} />
          </button>
          <button 
            onClick={() => handleDeleteTrigger(row.original)}
            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-danger rounded-lg transition-all"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  const filteredCategories = categories.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter.length > 0 ? typeFilter.includes(c.type) : true;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Partner Classifications" 
        description="Define segmentation rules for customers and suppliers to manage credit limits, discounts, and reporting cohorts."
        breadcrumbs={[
          { label: 'Business Contacts', href: '/business-contacts' },
          { label: 'Classifications' }
        ]}
        actions={
          <div className="flex items-center gap-3">
            <button onClick={handleExport} className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm">
              <Download size={16} className="text-secondary" /> Export Data
            </button>
            <button 
              onClick={() => setIsImportOpen(true)}
              className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <Upload size={16} className="text-secondary" /> Mass Import
            </button>
            <button 
              onClick={handleCreate}
              className="flex items-center gap-3 px-6 py-3 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-2xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={20} /> Create Segment
            </button>
          </div>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="relative w-full sm:max-w-md group flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search Clusters..." 
              className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 text-sm font-medium transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
             <Filter className="absolute left-3 top-3.5 text-slate-400 group-focus-within:text-primary transition-colors" size={16} />
             <select 
               multiple
               value={typeFilter}
               onChange={(e) => {
                 const values = Array.from(e.target.selectedOptions, (option: any) => option.value);
                 if (values.includes("")) setTypeFilter([]);
                 else setTypeFilter(values);
               }}
               className="pl-10 pr-8 py-2 h-11 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest text-slate-600 dark:text-slate-300 hover:text-primary focus:ring-4 focus:ring-primary/5 outline-none transition-all cursor-pointer"
               style={{ scrollbarWidth: 'none' }}
             >
               <option value="" className="py-1 px-2 checked:bg-primary/10">All Types</option>
               <option value="CUSTOMER" className="py-1 px-2 checked:bg-primary/10">Customer</option>
               <option value="SUPPLIER" className="py-1 px-2 checked:bg-primary/10">Supplier</option>
               <option value="BOTH" className="py-1 px-2 checked:bg-primary/10">Both</option>
             </select>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4">
        <DataTable 
          columns={columns} 
          data={filteredCategories}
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

      <PartnerCategoryForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedCategory}
        onSubmit={handleFormSubmit}
      />

      <ImportWizard 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Categories"
        onImport={handleImport}
        templateUrl={categoryTemplateCsv}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Segment?"
        message={`Warning: removing '${selectedCategory?.name}' will orphan all associated partners. Please re-assign them before removal.`}
        confirmText="Remove Segment"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Delete Multiple Segments"
        message={`Are you sure you want to remove ${selectedRows.length} selected segments? Partners associated with these will be orphaned.`}
        confirmText="Delete Selected"
        variant="danger"
      />
    </div>
  );
}
