import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Tags, Package } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { BrandModelForm } from '../../components/modules/inventory/BrandModelForm';

interface BrandModel {
  id: number;
  name: string;
  brand_id: number;
  brand_name: string;
  products_count: number;
  is_active: boolean;
}

export default function BrandModelsPage() {
  const [models, setModels] = useState<BrandModel[]>([]);
  const [brands, setBrands] = useState<{ id: number, name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState<BrandModel | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<BrandModel[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchDependencies = async () => {
    try {
      const bRes = await api.get('/brands');
      setBrands(bRes.data.data || bRes.data);
    } catch (error) {
      console.error('Failed to load brands', error);
    }
  };

  const fetchModels = async () => {
    setIsLoading(true);
    try {
      const bRes = await api.get('/brands');
      const allBrands = bRes.data.data || bRes.data;
      setBrands(allBrands);
      
      const allModels = [];
      for (const brand of allBrands) {
         try {
           const mr = await api.get(`/brands/${brand.id}/models`);
           const _m = mr.data.data || mr.data;
           allModels.push(..._m.map((m: any) => ({...m, brand_name: brand.name})));
         } catch(e) {}
      }
      setModels(allModels);
    } catch (error) {
       console.error('Failed to fetch brand models:', error);
       toast.error('Failed to load models');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchModels();
  }, []);

  const handleCreate = () => {
    setSelectedModel(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (model: BrandModel) => {
    setSelectedModel(model);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (model: BrandModel) => {
    setSelectedModel(model);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedModel) return;
    try {
      await api.delete(`/brand_models/${selectedModel.id}`);
      toast.success('Brand model removed from catalog');
      fetchModels();
    } catch (error) {
       console.error('Delete model failed:', error);
       toast.error('Failed to remove model');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const confirmBulkDelete = async () => {
    try {
       await Promise.all(selectedRows.map(r => api.delete(`/brand_models/${r.id}`)));
       toast.success(`${selectedRows.length} brand models removed from catalog`);
       fetchModels();
    } catch (error) {
       console.error('Bulk delete failed:', error);
       toast.error('Some models might not have been removed');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      const brandId = data.brand_id;
      if (selectedModel) {
        // Form sends data wrapped in models[] or direct? 
        // Based on insomnia, it might be { name, slug, series, etc } for update
        const payload = data.models ? data.models[0] : data;
        await api.put(`/brands/${selectedModel.brand_id}/models/${selectedModel.id}`, payload);
        toast.success('Brand model details updated');
      } else {
        // Store models using the multiple models format
        await api.post(`/brands/${brandId}/models`, data);
        toast.success('Brand models added successfully');
      }
      fetchModels();
      setIsFormOpen(false);
    } catch (error: any) {
      
      if (error.response?.data?.errors) {
        const errorMessages = Object.values(error.response.data.errors).flat().join(', ');
        toast.error(errorMessages || 'Failed to save brand models');
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to save brand models. Please check inputs.');
      }
    }
  };

  const columns: ColumnDef<BrandModel>[] = [
    {
      accessorKey: 'name',
      header: 'Model Name',
      cell: ({ row }) => (
        <div className="font-bold text-slate-900 dark:text-white">{row.original.name}</div>
      ),
    },
    {
      accessorKey: 'brand_name',
      header: 'Brand',
      cell: ({ row }) => <span className="font-medium text-slate-600 dark:text-slate-300">{row.original.brand_name}</span>,
    },
    {
      accessorKey: 'is_active',
      header: 'Status',
      cell: ({ row }) => {
        const isActive = row.original.is_active !== false; 
        return (
          <span className={`text-xs font-bold ${isActive ? 'text-green-600' : 'text-red-600'}`}>
            {isActive ? 'Active' : 'Inactive'}
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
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

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Brand Models" 
        description="Maintain specific models tied to manufacturer brands for detailed product structuring."
        breadcrumbs={[
          { label: 'Inventory', href: '/inventory' },
          { label: 'Brand Models' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Add Brand Model
          </button>
        }
      />

      <DataTable 
        columns={columns} 
        data={models} 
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

      <BrandModelForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedModel}
        onSubmit={handleFormSubmit}
        brands={brands}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Brand Model?"
        message={`Are you sure you want to remove '${selectedModel?.name}'? This will disconnect it from all catalog items.`}
        confirmText="Confirm"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Delete Multiple Brand Models"
        message={`Are you sure you want to remove ${selectedRows.length} selected brand models? Products associated with them will lose their classification.`}
        confirmText="Delete Selected"
        variant="danger"
      />
    </div>
  );
}
