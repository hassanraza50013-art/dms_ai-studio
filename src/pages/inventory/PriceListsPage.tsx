import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PriceListForm } from '../../components/modules/inventory/PriceListForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, DollarSign, Calendar, Eye } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface PriceList {
  id: number;
  name: string;
  currency: string;
  items_count: number;
  valid_from: string;
  valid_to: string;
  is_active: boolean;
}

export default function PriceListsPage() {
  const [priceLists, setPriceLists] = useState<PriceList[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedPriceList, setSelectedPriceList] = useState<PriceList | undefined>(undefined);

  const fetchPriceLists = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/price_lists');
      setPriceLists(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch price lists:', error);
      toast.error('Failed to load price lists');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPriceLists();
  }, []);

  const handleCreate = () => {
    setSelectedPriceList(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (list: PriceList) => {
    setSelectedPriceList(list);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (list: PriceList) => {
    setSelectedPriceList(list);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedPriceList) return;
    try {
      await api.delete(`/price_lists/${selectedPriceList.id}`);
      toast.success('Price list removed');
      fetchPriceLists();
    } catch (error) {
       console.error('Delete price list failed:', error);
       toast.error('Failed to remove price list');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedPriceList) {
        await api.put(`/price_lists/${selectedPriceList.id}`, data);
        toast.success('Price list configuration updated');
      } else {
        await api.post('/price_lists', data);
        toast.success('New price list initialized');
      }
      fetchPriceLists();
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

  const columns: ColumnDef<PriceList>[] = [
    {
      accessorKey: 'name',
      header: 'Pricing Category / Policy',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 border border-blue-100 dark:border-blue-900/30">
            <DollarSign size={20} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.name}</div>
            <div className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-widest">{row.original.currency} LISTING</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'validity',
      header: 'Effective Period',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500">
          <Calendar size={12} />
          {row.original.valid_from} <span className="text-slate-300">|</span> {row.original.valid_to}
        </div>
      ),
    },
    {
      accessorKey: 'items_count',
      header: 'SKU Coverage',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-bold text-[10px]">
            {row.original.items_count}
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase">Items</span>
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
            title="Configure Rates"
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-lg transition-all"
          >
            <Eye size={16} />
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
        title="Price Book Management" 
        description="Standardize pricing hierarchies across different customer segments and promotional periods."
        breadcrumbs={[
          { label: 'Inventory', href: '/inventory' },
          { label: 'Price Lists' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> New Price List
          </button>
        }
      />

      <DataTable 
        columns={columns} 
        data={priceLists} 
      />

      <PriceListForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedPriceList}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Price Book?"
        message={`Are you sure you want to remove '${selectedPriceList?.name}'? Products associated with this list may revert to default pricing.`}
      />
    </div>
  );
}
