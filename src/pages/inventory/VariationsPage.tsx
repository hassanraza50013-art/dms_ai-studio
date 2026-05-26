import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { VariationForm } from '../../components/modules/inventory/VariationForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Copy, ListFilter, SlidersHorizontal } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface Variation {
  id: number;
  name: string;
  type: string;
  values: string[];
  is_active: boolean;
}

const DUMMY_VARIATIONS: Variation[] = [
  { id: 1, name: 'Standard Sizes', type: 'SIZE', values: ['S', 'M', 'L', 'XL', 'XXL'], is_active: true },
  { id: 2, name: 'Basic Colors', type: 'COLOR', values: ['Black', 'White', 'Blue', 'Red'], is_active: true },
  { id: 3, name: 'Phone Storage', type: 'OTHER', values: ['64GB', '128GB', '256GB', '512GB'], is_active: true },
  { id: 4, name: 'Fabric Type', type: 'MATERIAL', values: ['Cotton', 'Polyester', 'Silk'], is_active: false },
];

export default function VariationsPage() {
  const [variations, setVariations] = useState<Variation[]>(DUMMY_VARIATIONS);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedVariation, setSelectedVariation] = useState<Variation | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<Variation[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const handleCreate = () => {
    setSelectedVariation(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (variation: Variation) => {
    setSelectedVariation(variation);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (variation: Variation) => {
    setSelectedVariation(variation);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    setVariations(prev => prev.filter(v => v.id !== selectedVariation?.id));
    toast.success('Attribute set removed');
    setIsDeleteOpen(false);
  };

  const confirmBulkDelete = () => {
    const idsToDelete = selectedRows.map(r => r.id);
    setVariations(prev => prev.filter(v => !idsToDelete.includes(v.id)));
    toast.success(`${selectedRows.length} attributes removed`);
    setSelectedRows([]);
    setIsBulkDeleteOpen(false);
  };

  const handleFormSubmit = (data: any) => {
    const processedValues = data.values.split(',').map((v: string) => v.trim()).filter((v: string) => v !== '');
    
    if (selectedVariation) {
      setVariations(prev => prev.map(v => v.id === selectedVariation.id ? { ...v, ...data, values: processedValues } : v));
      toast.success('Variation group updated');
    } else {
      const newVariation = {
        ...data,
        id: Math.max(...variations.map(v => v.id)) + 1,
        values: processedValues
      };
      setVariations(prev => [newVariation, ...prev]);
      toast.success('Attribute group defined successfully');
    }
    setIsFormOpen(false);
  };

  const columns: ColumnDef<Variation>[] = [
    {
      accessorKey: 'name',
      header: 'Attribute Group',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-primary border border-slate-200 dark:border-slate-800">
            <Copy size={18} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.name}</div>
            <div className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-widest">{row.original.type} GROUP</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'values',
      header: 'Permitted Values',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1.5 max-w-[300px]">
          {row.original.values.map((val, idx) => (
            <span key={idx} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-400 rounded border border-slate-200 dark:border-slate-700">
              {val}
            </span>
          ))}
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
        title="Product Variations" 
        description="Define global attributes like size, color, or material groups to build SKU variations for your product catalog."
        breadcrumbs={[
          { label: 'Inventory', href: '/inventory' },
          { label: 'Attributes' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Define Attribute
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
             <SlidersHorizontal size={24} />
          </div>
          <div>
            <div className="text-2xl font-black font-mono">{variations.length}</div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Defined Sets</div>
          </div>
        </div>
        
        <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600">
             <ListFilter size={24} />
          </div>
          <div>
            <div className="text-2xl font-black font-mono">{variations.reduce((acc, curr) => acc + curr.values.length, 0)}</div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Permutations</div>
          </div>
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={variations} 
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

      <VariationForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedVariation ? { ...selectedVariation, values: selectedVariation.values.join(', ') } : undefined}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Attribute Group?"
        message={`Warning: removing '${selectedVariation?.name}' will break the classification for all connected products. Proceed with caution.`}
        confirmText="Confirm"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Delete Multiple Attributes"
        message={`Are you sure you want to remove ${selectedRows.length} attribute groups? Combinations relying on these attributes will be invalidated.`}
        confirmText="Delete Selected"
        variant="danger"
      />
    </div>
  );
}
