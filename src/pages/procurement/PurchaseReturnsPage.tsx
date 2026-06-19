import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, ArrowUpRight, Truck, Package, DollarSign, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { PurchaseReturnForm } from '../../components/modules/procurement/PurchaseReturnForm';

interface PurchaseReturn {
  id: number;
  return_number: string;
  grn_reference: string;
  supplier: string;
  date: string;
  items_count: number;
  refund_amount: number;
  status: 'PENDING' | 'DISPATCHED' | 'COMPLETED' | 'CANCELLED';
}

export default function PurchaseReturnsPage() {
  const [returns, setReturns] = useState<PurchaseReturn[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState<PurchaseReturn | undefined>(undefined);

  const fetchReturns = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/debit-notes');
      setReturns(response.data.data || response.data);
    } catch (error) {
       console.error('Failed to fetch purchase returns:', error);
       toast.error('Failed to load purchase returns');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  const handleCreate = () => {
    setSelectedReturn(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (ret: PurchaseReturn) => {
    setSelectedReturn(ret);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (ret: PurchaseReturn) => {
    setSelectedReturn(ret);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedReturn) return;
    try {
      await api.delete(`/debit-notes/${selectedReturn.id}`);
      toast.success('Purchase return manifest discarded');
      fetchReturns();
    } catch (error) {
      console.error('Delete return failed:', error);
      toast.error('Failed to discard return manifest');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedReturn) {
        await api.put(`/debit-notes/${selectedReturn.id}`, data);
        toast.success('Purchase Return updated');
      } else {
        await api.post('/debit-notes', data);
        toast.success('New Purchase Return processed');
      }
      fetchReturns();
      setIsFormOpen(false);
    } catch (error) {
       
       toast.error('Failed to process Purchase Return');
    }
  };

  const columns: ColumnDef<PurchaseReturn>[] = [
    {
      accessorKey: 'return_number',
      header: 'Return Ref',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-danger border border-red-100 dark:border-red-900/30">
            <ArrowUpRight size={18} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.return_number}</div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5 whitespace-nowrap">REF: {row.original.grn_reference}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'supplier',
      header: 'To Vendor',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
          <Truck size={12} className="text-slate-400" />
          {row.original.supplier}
        </div>
      ),
    },
    {
      accessorKey: 'impact',
      header: 'Cargo & Credit',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-1 font-mono text-xs font-bold text-slate-500">
            <Package size={12} /> {row.original.items_count} Units
          </div>
          <div className="flex items-center gap-0.5 font-bold text-emerald-600 text-[10px]">
             <DollarSign size={10} /> {row.original.refund_amount?.toLocaleString()} Refund
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Return Flow',
      cell: ({ row }) => {
        const statusMap: any = {
          PENDING: { label: 'Auth Required', color: 'bg-slate-100 text-slate-600', icon: Clock },
          DISPATCHED: { label: 'In Transit', color: 'bg-blue-100 text-blue-600', icon: Truck },
          COMPLETED: { label: 'Credit Applied', color: 'bg-emerald-100 text-emerald-600', icon: CheckCircle2 },
          CANCELLED: { label: 'Aborted', color: 'bg-red-100 text-red-600', icon: XCircle },
        };
        const config = statusMap[row.original.status];
        const Icon = config.icon;
        return (
          <div className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 ${config.color}`}>
            <Icon size={10} />
            {config.label}
          </div>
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
        title="Purchase Returns" 
        description="Process outgoing items back to suppliers for refunds or credit notes. Vital for managing supplier account balances."
        breadcrumbs={[
          { label: 'Procurement', href: '/procurement' },
          { label: 'Returns' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Initiate Return
          </button>
        }
      />

      <DataTable 
        columns={columns} 
        data={returns} 
      />

      <PurchaseReturnForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedReturn}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Stop Return Process?"
        message={`Warning: cancelling return manifestation for '${selectedReturn?.return_number}' will prevent you from claiming vendor credit for these items.`}
      />
    </div>
  );
}
