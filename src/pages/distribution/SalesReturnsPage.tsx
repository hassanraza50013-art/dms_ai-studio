import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, ArrowDownRight, User, Package, DollarSign, Clock, CheckCircle2, AlertTriangle, Boxes, Eye } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { SalesReturnForm } from '../../components/modules/distribution/SalesReturnForm';

interface SalesReturn {
  id: number;
  return_number: string;
  invoice_reference: string;
  customer: string;
  date: string;
  items_count: number;
  credit_value: number;
  status: 'PENDING_AUTH' | 'ITEMS_RECEIVED' | 'CREDITED' | 'REJECTED';
}

export default function SalesReturnsPage() {
  const [returns, setReturns] = useState<SalesReturn[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState<SalesReturn | undefined>(undefined);

  const fetchReturns = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/credit-notes');
      setReturns(response.data.data || response.data);
    } catch (error) {
       console.error('Failed to fetch sales returns:', error);
       toast.error('Failed to load sales returns');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  const handleCreate = () => {
    setSelectedReturn(undefined);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleEdit = (ret: SalesReturn) => {
    setSelectedReturn(ret);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleView = (ret: SalesReturn) => {
    setSelectedReturn(ret);
    setIsReadOnly(true);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (ret: SalesReturn) => {
    setSelectedReturn(ret);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedReturn) return;
    try {
      await api.delete(`/credit-notes/${selectedReturn.id}`);
      toast.success('Return manifest discarded. Stock reservation released.');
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
        await api.put(`/credit-notes/${selectedReturn.id}`, data);
        toast.success('Sales return updated');
      } else {
        await api.post('/credit-notes', data);
        toast.success('New sales return created');
      }
      fetchReturns();
      setIsFormOpen(false);
    } catch (error) {
       
       toast.error('Failed to save sales return');
    }
  };

  const columns: ColumnDef<SalesReturn>[] = [
    {
      accessorKey: 'return_number',
      header: 'RMA / Return',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center text-orange-600 border border-orange-100 dark:border-orange-900/30">
            <ArrowDownRight size={18} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.return_number}</div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5 whitespace-nowrap">INV: {row.original.invoice_reference}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'customer',
      header: 'Requested By',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
          <User size={12} className="text-slate-400" />
          {row.original.customer}
        </div>
      ),
    },
    {
      accessorKey: 'impact',
      header: 'Inventory & Credit',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-1 font-mono text-xs font-bold text-slate-500">
            <Boxes size={12} /> {row.original.items_count} SKUs
          </div>
          <div className="flex items-center gap-0.5 font-bold text-red-500 text-[10px]">
             <DollarSign size={10} /> {row.original.credit_value?.toLocaleString()} Debit Note
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Stage',
      cell: ({ row }) => {
        const statusMap: any = {
          PENDING_AUTH: { label: 'Auth Required', color: 'bg-amber-100 text-amber-600', icon: Clock },
          ITEMS_RECEIVED: { label: 'QA Pending', color: 'bg-blue-100 text-blue-600', icon: Package },
          CREDITED: { label: 'Ledger Updated', color: 'bg-emerald-100 text-emerald-600', icon: CheckCircle2 },
          REJECTED: { label: 'Return Denied', color: 'bg-red-100 text-red-600', icon: AlertTriangle },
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
      header: 'Control',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            title="View Details"
            onClick={() => handleView(row.original)}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-all"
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
        title="Sales Returns (Receivable)" 
        description="Process back-shipments from customers. Manage quality inspections, restock logic, and customer credit memos."
        breadcrumbs={[
          { label: 'Distribution', href: '/distribution' },
          { label: 'Returns' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Direct RMA
          </button>
        }
      />

      <DataTable 
        columns={columns} 
        data={returns} 
      />

      <SalesReturnForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedReturn}
        onSubmit={handleFormSubmit}
        isReadOnly={isReadOnly}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Wipe Return History?"
        message={`Warning: removing '${selectedReturn?.return_number}' will release the items back to customer ownership without credit. This cannot be reversed.`}
      />
    </div>
  );
}
