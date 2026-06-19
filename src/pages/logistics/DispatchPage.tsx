import React, { useState } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, Truck, Package, User, Clock, CheckCircle2, AlertTriangle, Printer } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface Dispatch {
  id: number;
  dispatch_number: string;
  order_reference: string;
  customer: string;
  carrier: string;
  delivery_date: string;
  status: 'PENDING' | 'PACKED' | 'SHIPPED' | 'DELIVERED' | 'FAILED';
}

const DUMMY_DISPATCHES: Dispatch[] = [
  { id: 1, dispatch_number: 'DSP-24-001', order_reference: 'SO-2024-009', customer: 'Zeeshan Traders', carrier: 'TCS Express', delivery_date: '2024-05-26', status: 'SHIPPED' },
  { id: 2, dispatch_number: 'DSP-24-002', order_reference: 'SO-2024-010', customer: 'Ayesha Bibi', carrier: 'Leopard', delivery_date: '2024-05-26', status: 'PACKED' },
  { id: 3, dispatch_number: 'DSP-24-003', order_reference: 'SO-2024-011', customer: 'Urban Mart', carrier: 'Self Pickup', delivery_date: '2024-05-27', status: 'PENDING' },
];

import { DispatchForm } from '../../components/modules/logistics/DispatchForm';

export default function DispatchPage() {
  const [dispatches, setDispatches] = useState<Dispatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [selectedDispatch, setSelectedDispatch] = useState<Dispatch | undefined>(undefined);

  const fetchDispatches = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/delivery-notes');
      setDispatches(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch dispatches:', error);
      toast.error('Failed to load dispatches');
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    fetchDispatches();
  }, []);

  const handleCreate = () => {
    setSelectedDispatch(undefined);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleEdit = (dispatch: Dispatch) => {
    setSelectedDispatch(dispatch);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleView = (dispatch: Dispatch) => {
    setSelectedDispatch(dispatch);
    setIsReadOnly(true);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (dispatch: Dispatch) => {
    setSelectedDispatch(dispatch);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedDispatch) return;
    try {
      await api.delete(`/delivery-notes/${selectedDispatch.id}`);
      toast.success('Shipment manifest voided');
      fetchDispatches();
    } catch (error) {
      console.error('Delete dispatch failed:', error);
      toast.error('Failed to remove dispatch record');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedDispatch) {
        await api.put(`/delivery-notes/${selectedDispatch.id}`, data);
        toast.success('Dispatch record updated');
      } else {
        await api.post('/delivery-notes', data);
        toast.success('New dispatch planned');
      }
      fetchDispatches();
      setIsFormOpen(false);
    } catch (error) {
      
      toast.error('Failed to save dispatch');
    }
  };

  const columns: ColumnDef<Dispatch>[] = [
    {
      accessorKey: 'dispatch_number',
      header: 'Manifest / Ref',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 border border-slate-200 dark:border-slate-800">
            <Truck size={18} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.dispatch_number}</div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">ORDER: {row.original.order_reference}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'customer',
      header: 'Consignee',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400">
          <User size={12} className="text-slate-400" />
          {row.original.customer}
        </div>
      ),
    },
    {
      accessorKey: 'carrier',
      header: 'Logistics Partner',
      cell: ({ row }) => (
        <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-bold text-[10px] uppercase text-slate-500 tracking-wider inline-block">
          {row.original.carrier}
        </div>
      ),
    },
    {
      accessorKey: 'delivery_date',
      header: 'Est. Arrival',
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-500">
          <Clock size={12} />
          {row.original.delivery_date}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const statusMap: any = {
          PENDING: { label: 'Queued', color: 'bg-slate-100 text-slate-600', icon: Clock },
          PACKED: { label: 'In Packing', color: 'bg-blue-100 text-blue-600', icon: Package },
          SHIPPED: { label: 'On Way', color: 'bg-amber-100 text-amber-600', icon: Truck },
          DELIVERED: { label: 'Delivered', color: 'bg-emerald-100 text-emerald-600', icon: CheckCircle2 },
          FAILED: { label: 'RTO / Failed', color: 'bg-red-100 text-red-600', icon: AlertTriangle },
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
            title="Print Airway Bill"
            onClick={() => window.print()}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-secondary rounded-lg transition-all"
          >
            <Printer size={16} />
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
        title="Outgoing Dispatch" 
        description="Monitor delivery schedules, carrier assignments, and real-time shipment statuses for all customer orders."
        breadcrumbs={[
          { label: 'Logistics', href: '/logistics' },
          { label: 'Dispatch' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Plan Shipment
          </button>
        }
      />

      <DataTable 
        columns={columns} 
        data={dispatches} 
      />

      <DispatchForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedDispatch}
        onSubmit={handleFormSubmit}
        isReadOnly={isReadOnly}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Cancel Delivery?"
        message={`Warning: cancelling dispatch '${selectedDispatch?.dispatch_number}' will notify the carrier and reset the items to "Ready for Shipping" state.`}
      />
    </div>
  );
}
