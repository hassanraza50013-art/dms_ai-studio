import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { CategoryForm } from '../../components/modules/inventory/CategoryForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Download } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface Category {
  id: number;
  name: string;
  slug: string;
  parent_name: string | null;
  items_count: number;
  is_active: boolean;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<Category[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  // Fetch categories from API
  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/categories');
      const fetchedData = response.data.data || response.data;
      
      const mappedData = fetchedData.map((cat: any) => {
        if (cat.parent_id) {
          const parent = fetchedData.find((p: any) => p.id === cat.parent_id);
          return { ...cat, parent_name: parent ? parent.name : null };
        }
        return { ...cat, parent_name: null };
      });
      
      setCategories(mappedData);
    } catch (error) {
      console.error('Failed to fetch categories', error);
      toast.error('Failed to load categories');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleEdit = (category: Category) => {
    setSelectedCategory(category);
    setIsFormOpen(true);
  };

  const handleDelete = (category: Category) => {
    setSelectedCategory(category);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedCategory) return;
    try {
      await api.delete(`/categories/${selectedCategory.id}`);
      toast.success('Category deleted successfully');
      fetchCategories();
    } catch (error) {
       console.error('Delete category failed:', error);
       toast.error('Failed to delete category');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const confirmBulkDelete = async () => {
    try {
       // Typically bulk deletes are handled with customized endpoints or looping, wait there doesn't seem to be a specific bulk delete category in the routes, 
       // but we will do Promise.all
       await Promise.all(selectedRows.map(r => api.delete(`/categories/${r.id}`)));
       toast.success(`${selectedRows.length} categories deleted successfully`);
       fetchCategories();
    } catch (error) {
       console.error('Bulk delete failed:', error);
       toast.error('Some categories might not have been deleted');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleCreate = () => {
    setSelectedCategory(undefined);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (data: any) => {
    try {
      const payload = { ...data };
      if (!payload.parent_id) {
        payload.parent_id = null;
      }
      
      if (selectedCategory) {
        await api.put(`/categories/${selectedCategory.id}`, payload);
        toast.success('Category updated successfully');
      } else {
        await api.post('/categories', payload);
        toast.success('Category created successfully');
      }
      fetchCategories();
      setIsFormOpen(false);
    } catch (error: any) {
       
       
       if (error.response?.data?.errors) {
         const errorMessages = Object.values(error.response.data.errors).flat().join(', ');
         toast.error(errorMessages || 'Failed to save category');
       } else if (error.response?.data?.message) {
         toast.error(error.response.data.message);
       } else {
         toast.error('Failed to save category. Please try again.');
       }
    }
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Name,Slug,Parent,Status\n" 
      + categories.map(c => `"${c.name}","${c.slug}","${c.parent_name || ''}","${c.is_active ? 'Active' : 'Inactive'}"`).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "categories.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              <Download size={16} /> Export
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
        categories={categories}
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
