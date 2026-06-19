import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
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

export default function VariationValuesPage() {
  const [values, setValues] = useState<VariationValue[]>([]);
  const [variations, setVariations] = useState<{id: number, name: string}[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState<VariationValue | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<VariationValue[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchValues = async () => {
    setIsLoading(true);
    try {
      const vRes = await api.get('/variations');
      const allVariations = vRes.data.data || vRes.data;
      setVariations(allVariations);

      // Fetch values for all variations
      const allValues = [];
      for (const v of allVariations) {
        try {
          const r = await api.get(`/variations/${v.id}/values`);
          const _vals = r.data.data || r.data;
          allValues.push(..._vals.map((val: any) => ({ ...val, variation_name: v.name, variation_id: v.id })));
        } catch (e) {}
      }
      setValues(allValues);
    } catch (error) {
       console.error('Failed to fetch variation values:', error);
       toast.error('Failed to load values');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchValues();
  }, []);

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

  const confirmDelete = async () => {
    if (!selectedValue) return;
    try {
      await api.delete(`/variation-values/${selectedValue.id}`);
      toast.success('Variation value removed');
      fetchValues();
    } catch (error) {
      console.error('Delete value failed:', error);
      toast.error('Failed to remove value');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/variation-values/${r.id}`)));
      toast.success(`${selectedRows.length} variation values removed`);
      fetchValues();
    } catch (error) {
      console.error('Bulk delete failed:', error);
      toast.error('Some values might not have been removed');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      const variationId = data.variation_id;
      if (selectedValue) {
        // Make sure to send the right payload format for update
        const payload = data.values && data.values[0] ? data.values[0] : data;
        await api.put(`/variations/${variationId}/values/${selectedValue.id}`, payload);
        toast.success('Variation value updated');
      } else {
        await api.post(`/variations/${variationId}/values`, data);
        toast.success('Variation values added');
      }
      fetchValues();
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
        variations={variations}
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
