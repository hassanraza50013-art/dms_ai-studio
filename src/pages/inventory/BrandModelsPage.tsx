import React, { useState } from 'react';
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

const DUMMY_MODELS: BrandModel[] = [
  { id: 1, name: 'Galaxy S23', brand_id: 1, brand_name: 'Samsung', products_count: 5, is_active: true },
  { id: 2, name: 'MX Master 3', brand_id: 2, brand_name: 'Logitech', products_count: 2, is_active: true },
];

const BRANDS = [
  { id: 1, name: 'Samsung' },
  { id: 2, name: 'Logitech' },
  { id: 3, name: 'HP' },
];

export default function BrandModelsPage() {
  const [models, setModels] = useState<BrandModel[]>(DUMMY_MODELS);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState<BrandModel | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<BrandModel[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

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

  const confirmDelete = () => {
    setModels(prev => prev.filter(m => m.id !== selectedModel?.id));
    toast.success('Brand model removed from catalog');
    setIsDeleteOpen(false);
  };

  const confirmBulkDelete = () => {
    const idsToDelete = selectedRows.map(r => r.id);
    setModels(prev => prev.filter(m => !idsToDelete.includes(m.id)));
    toast.success(`${selectedRows.length} brand models removed from catalog`);
    setSelectedRows([]);
    setIsBulkDeleteOpen(false);
  };

  const handleFormSubmit = (data: any) => {
    const brandName = BRANDS.find(b => b.id === Number(data.brand_id))?.name || '';
    if (selectedModel) {
      const updatedModel = data.models[0];
      setModels(prev => prev.map(m => m.id === selectedModel.id ? { ...m, ...updatedModel, brand_name: brandName, brand_id: Number(data.brand_id) } : m));
      toast.success('Brand model details updated');
    } else {
      const newModels = data.models.map((model: any, index: number) => ({
        ...model,
        id: Math.max(0, ...models.map(m => m.id)) + index + 1,
        brand_name: brandName,
        brand_id: Number(data.brand_id),
        products_count: 0
      }));
      setModels(prev => [...newModels, ...prev]);
      toast.success(`${newModels.length} brand model${newModels.length > 1 ? 's' : ''} added successfully`);
    }
    setIsFormOpen(false);
  };

  const columns: ColumnDef<BrandModel>[] = [
    {
      accessorKey: 'name',
      header: 'Model Name',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-primary border border-slate-200 dark:border-slate-800">
            <Tags size={20} />
          </div>
          <div className="font-bold text-slate-900 dark:text-white">{row.original.name}</div>
        </div>
      ),
    },
    {
      accessorKey: 'brand_name',
      header: 'Brand',
      cell: ({ row }) => <span className="font-medium text-slate-600 dark:text-slate-300">{row.original.brand_name}</span>,
    },
    {
      accessorKey: 'products_count',
      header: 'Catalog Scale',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono font-bold text-xs">
            {row.original.products_count}
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Items</span>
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
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            title="View Related Products"
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-lg transition-all"
          >
            <Package size={16} />
          </button>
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
        brands={BRANDS}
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
