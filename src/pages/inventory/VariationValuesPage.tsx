import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, ListTree } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { VariationValueForm } from '../../components/modules/inventory/VariationValueForm';

interface VariationValue {
  id: number;
  variation_id: number;
  variation_name: string;
  value: string;
  is_active: boolean;
}

const DUMMY_VALUES: VariationValue[] = [
  { id: 1, variation_id: 1, variation_name: 'Standard Sizes', value: 'S', is_active: true },
  { id: 2, variation_id: 1, variation_name: 'Standard Sizes', value: 'M', is_active: true },
  { id: 3, variation_id: 2, variation_name: 'Basic Colors', value: 'Black', is_active: true },
];

const VARIATIONS = [
  { id: 1, name: 'Standard Sizes' },
  { id: 2, name: 'Basic Colors' },
  { id: 3, name: 'Phone Storage' },
  { id: 4, name: 'Fabric Type' },
];

export default function VariationValuesPage() {
  const [values, setValues] = useState<VariationValue[]>(DUMMY_VALUES);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState<VariationValue | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<VariationValue[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const handleCreate = () => {
    setSelectedValue(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (val: VariationValue) => {
    setSelectedValue(val);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (val: VariationValue) => {
    setSelectedValue(val);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    setValues(prev => prev.filter(v => v.id !== selectedValue?.id));
    toast.success('Variation value removed');
    setIsDeleteOpen(false);
  };

  const confirmBulkDelete = () => {
    const idsToDelete = selectedRows.map(r => r.id);
    setValues(prev => prev.filter(v => !idsToDelete.includes(v.id)));
    toast.success(`${selectedRows.length} variation values removed`);
    setSelectedRows([]);
    setIsBulkDeleteOpen(false);
  };

  const handleFormSubmit = (data: any) => {
    const varName = VARIATIONS.find(v => v.id === Number(data.variation_id))?.name || '';
    if (selectedValue) {
      const updatedValue = data.values[0];
      setValues(prev => prev.map(v => v.id === selectedValue.id ? { ...v, ...updatedValue, variation_name: varName, variation_id: Number(data.variation_id) } : v));
      toast.success('Variation value updated');
    } else {
      const newValues = data.values.map((val: any, idx: number) => ({
        ...val,
        id: Math.max(0, ...values.map(v => v.id)) + idx + 1,
        variation_name: varName,
        variation_id: Number(data.variation_id),
      }));
      setValues(prev => [...newValues, ...prev]);
      toast.success(`${newValues.length} variation value${newValues.length > 1 ? 's' : ''} added`);
    }
    setIsFormOpen(false);
  };

  const columns: ColumnDef<VariationValue>[] = [
    {
      accessorKey: 'value',
      header: 'Value',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-primary border border-slate-200 dark:border-slate-800">
            <ListTree size={20} />
          </div>
          <div className="font-bold text-slate-900 dark:text-white">{row.original.value}</div>
        </div>
      ),
    },
    {
      accessorKey: 'variation_name',
      header: 'Variation Parent',
      cell: ({ row }) => <span className="font-medium text-slate-600 dark:text-slate-300">{row.original.variation_name}</span>,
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
        title="Variation Values" 
        description="Manage the specific values/options available for product variations."
        breadcrumbs={[
          { label: 'Inventory', href: '/inventory' },
          { label: 'Variation Values' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Add Value
          </button>
        }
      />

      <DataTable 
        columns={columns} 
        data={values} 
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

      <VariationValueForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedValue}
        onSubmit={handleFormSubmit}
        variations={VARIATIONS}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Variation Value?"
        message={`Are you sure you want to remove '${selectedValue?.value}'?`}
        confirmText="Confirm"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Delete Multiple Values"
        message={`Are you sure you want to remove ${selectedRows.length} selected values?`}
        confirmText="Delete Selected"
        variant="danger"
      />
    </div>
  );
}
