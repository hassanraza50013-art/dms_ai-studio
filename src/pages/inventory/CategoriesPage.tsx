import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { CategoryForm } from '../../components/modules/inventory/CategoryForm';
import { ImportWizard } from '../../components/shared/ImportWizard';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Download, Upload } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface Category {
  id: number;
  name: string;
  slug: string;
  parent_name: string | null;
  items_count: number;
  is_active: boolean;
  description?: string;
}

const DUMMY_CATEGORIES: Category[] = [
  { id: 1, name: 'Mobile Phones', slug: 'mobile-phones', parent_name: 'Electronics', items_count: 124, is_active: true },
  { id: 2, name: 'Laptops', slug: 'laptops', parent_name: 'Electronics', items_count: 85, is_active: true },
  { id: 3, name: 'Electronics', slug: 'electronics', parent_name: null, items_count: 209, is_active: true },
  { id: 4, name: 'Home Appliances', slug: 'home-appliances', parent_name: null, items_count: 156, is_active: true },
  { id: 5, name: 'Accessories', slug: 'accessories', parent_name: 'Electronics', items_count: 320, is_active: false },
  { id: 6, name: 'Kitchenware', slug: 'kitchenware', parent_name: 'Home Appliances', items_count: 45, is_active: true },
];

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>(DUMMY_CATEGORIES);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<Category[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const handleEdit = (category: Category) => {
    setSelectedCategory(category);
    setIsFormOpen(true);
  };

  const handleDelete = (category: Category) => {
    setSelectedCategory(category);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (selectedCategory) {
      setCategories(prev => prev.filter(c => c.id !== selectedCategory.id));
      toast.success('Category deleted successfully');
      setIsDeleteOpen(false);
    }
  };

  const confirmBulkDelete = () => {
    const idsToDelete = selectedRows.map(r => r.id);
    setCategories(prev => prev.filter(c => !idsToDelete.includes(c.id)));
    toast.success(`${selectedRows.length} categories deleted successfully`);
    setSelectedRows([]);
    setIsBulkDeleteOpen(false);
  };

  const handleCreate = () => {
    setSelectedCategory(undefined);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (data: any) => {
    if (selectedCategory) {
      setCategories(prev => prev.map(c => c.id === selectedCategory.id ? { ...c, ...data, parent_name: data.parent_id === '1' ? 'Electronics' : data.parent_id === '2' ? 'Home Appliances' : null } : c));
      toast.success('Category updated successfully');
    } else {
      const newCategory = {
        ...data,
        id: Math.max(...categories.map(c => c.id)) + 1,
        items_count: 0,
        parent_name: data.parent_id === '1' ? 'Electronics' : data.parent_id === '2' ? 'Home Appliances' : null
      };
      setCategories(prev => [newCategory, ...prev]);
      toast.success('Category created successfully');
    }
    setIsFormOpen(false);
  };

  const handleImport = async (data: any[]) => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const imported = data.map((item, index) => ({
          id: Math.max(...categories.map(c => c.id)) + index + 1,
          name: item.name || item.CategoryName || 'Imported Category',
          slug: item.slug || (item.name ? item.name.toLowerCase().replace(/ /g, '-') : `imported-${index}`),
          parent_name: item.parent_name || null,
          items_count: 0,
          is_active: true
        }));
        setCategories(prev => [...imported, ...prev]);
        resolve();
      }, 1500);
    });
  };

  const columns: ColumnDef<Category>[] = [
    {
      accessorKey: 'name',
      header: 'Category Name',
      cell: ({ row }) => (
        <div className="font-bold text-slate-900 dark:text-white">
          {row.original.name}
        </div>
      ),
    },
    {
      accessorKey: 'slug',
      header: 'Slug',
      cell: ({ row }) => (
        <code className="text-[11px] bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800 text-slate-500 italic">
          {row.original.slug}
        </code>
      ),
    },
    {
      accessorKey: 'parent_name',
      header: 'Parent',
      cell: ({ row }) => (
        <span className="text-slate-500 font-medium">
          {row.original.parent_name || '—'}
        </span>
      ),
    },
    {
      accessorKey: 'items_count',
      header: 'Products',
      cell: ({ row }) => (
        <span className="font-mono text-sm text-slate-600 dark:text-slate-400">
          {row.original.items_count.toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: 'is_active',
      header: 'Status',
      cell: ({ row }) => <StatusBadge status={row.original.is_active} />,
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/20 text-slate-400 hover:text-primary rounded-md transition-all"
            onClick={() => handleEdit(row.original)}
          >
            <Edit2 size={16} />
          </button>
          <button 
            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-danger rounded-md transition-all"
            onClick={() => handleDelete(row.original)}
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Product Categories" 
        description="Organize your products into hierarchical categories for better management."
        breadcrumbs={[
          { label: 'Inventory', href: '/inventory' },
          { label: 'Categories' }
        ]}
        actions={
          <>
            <button className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors">
              <Download size={16} /> Export
            </button>
            <button 
              onClick={() => setIsImportOpen(true)}
              className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              <Upload size={16} /> Import
            </button>
            <button 
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-bold hover:bg-primary-dark transition-all shadow-md"
              onClick={handleCreate}
            >
              <Plus size={18} /> New Category
            </button>
          </>
        }
      />

      <DataTable 
        columns={columns} 
        data={categories} 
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

      <CategoryForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedCategory}
        onSubmit={handleFormSubmit}
      />

      <ImportWizard 
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Product Categories"
        onImport={handleImport}
      />

      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Category"
        message={`Are you sure you want to delete ${selectedCategory?.name}? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Delete Multiple Categories"
        message={`Are you sure you want to delete ${selectedRows.length} selected categories? This action cannot be undone.`}
        confirmText="Delete Selected"
        variant="danger"
      />
    </div>
  );
}
