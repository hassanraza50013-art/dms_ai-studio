import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, FileText, ShoppingBag, Eye, Printer, PackageCheck, Ship } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { SalesOrderForm } from '../../components/modules/distribution/SalesOrderForm';

interface SalesOrder {
  id: number;
  so_number: string;
  customer_name: string;
  date: string;
  total_amount: number;
  status: 'DRAFT' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  outlet: string;
}

export default function SalesOrdersPage() {
  const [sos, setSos] = useState<SalesOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);
  const [selectedSO, setSelectedSO] = useState<SalesOrder | undefined>(undefined);
  const [selectedRows, setSelectedRows] = useState<SalesOrder[]>([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const fetchSOs = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/sale-orders');
      setSos(response.data.data || response.data);
    } catch (error) {
       console.error('Failed to fetch sales orders:', error);
       toast.error('Failed to load sales orders');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSOs();
  }, []);

  const handleCreate = () => {
    setSelectedSO(undefined);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleEdit = (so: SalesOrder) => {
    setSelectedSO(so);
    setIsReadOnly(false);
    setIsFormOpen(true);
  };

  const handleView = (so: SalesOrder) => {
    setSelectedSO(so);
    setIsReadOnly(true);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (so: SalesOrder) => {
    setSelectedSO(so);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedSO) return;
    try {
      await api.delete(`/sale-orders/${selectedSO.id}`);
      toast.success('Sales order cancelled and items restocked');
      fetchSOs();
    } catch (error) {
      console.error('Delete sales order failed:', error);
      toast.error('Failed to cancel sales order');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const confirmBulkDelete = async () => {
    try {
      await Promise.all(selectedRows.map(r => api.delete(`/sale-orders/${r.id}`)));
      toast.success(`${selectedRows.length} sales orders cancelled`);
      fetchSOs();
    } catch (error) {
      console.error('Bulk cancel failed:', error);
      toast.error('Some orders might not have been cancelled');
    } finally {
      setSelectedRows([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedSO) {
        await api.put(`/sale-orders/${selectedSO.id}`, data);
        toast.success('Sales order updated successfully');
      } else {
        await api.post('/sale-orders', data);
        toast.success('New sales order created');
      }
      fetchSOs();
      setIsFormOpen(false);
    } catch (error) {
       
       toast.error('Failed to save sales order');
    }
  };

  const columns: ColumnDef<SalesOrder>[] = [
    {
      accessorKey: 'so_number',
      header: 'Order Reference',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 border border-emerald-100 dark:border-emerald-900/30">
            <ShoppingBag size={18} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.so_number}</div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">{row.original.date}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'customer_name',
      header: 'Buyer / Client',
      cell: ({ row }) => (
        <div className="font-bold text-sm text-slate-700 dark:text-slate-300">
          {row.original.customer_name}
        </div>
      ),
    },
    {
      accessorKey: 'outlet',
      header: 'Sale Point',
      cell: ({ row }) => (
        <div className="text-xs font-semibold text-slate-500">
          {row.original.outlet}
        </div>
      ),
    },
    {
      accessorKey: 'total_amount',
      header: 'Gross Revenue',
      cell: ({ row }) => (
        <div className="font-mono font-bold text-sm text-slate-900 dark:text-white">
          ${row.original.total_amount?.toLocaleString()}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Logistics State',
      cell: ({ row }) => {
        const statusMap: any = {
          DRAFT: { label: 'Quote / Draft', color: 'bg-slate-100 text-slate-600' },
          CONFIRMED: { label: 'Confirmed', color: 'bg-blue-100 text-blue-600' },
          SHIPPED: { label: 'In Transit', color: 'bg-indigo-100 text-indigo-600' },
          DELIVERED: { label: 'Delivered', color: 'bg-emerald-100 text-emerald-600' },
          CANCELLED: { label: 'Voided', color: 'bg-red-100 text-red-600' },
        };
        const config = statusMap[row.original.status];
        return (
          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${config.color}`}>
            {config.label}
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Operations',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            title="View Details"
            onClick={() => handleView(row.original)}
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
            title="Print Invoice"
            onClick={() => window.print()}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-secondary rounded-lg transition-all"
          >
            <Printer size={16} />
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
        title="Distribution Orders" 
        description="Monitor sales pipeline from intent to delivery. Process customer orders, manage shipments and handle returns."
        breadcrumbs={[
          { label: 'Distribution', href: '/distribution' },
          { label: 'Sales Orders' }
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button 
              className="hidden lg:flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 rounded-xl text-sm font-bold hover:bg-slate-50 transition-all"
            >
              <Ship size={18} /> Batch Fulfillment
            </button>
            <button 
              onClick={handleCreate}
              className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
            >
              <Plus size={18} /> New Booking (POS)
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Monthly Target', val: '78%', sub: '$45k of $58k', icon: PackageCheck, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
          { label: 'Active Shipments', val: '14', sub: 'In Transit', icon: Ship, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/30' },
          { label: 'Unpaid Receivables', val: '$12k', sub: 'Across 5 Invoices', icon: FileText, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-950/30' },
        ].map((item, i) => (
          <div key={i} className="flex flex-col p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
               <div className={`p-2.5 rounded-2xl ${item.bg} ${item.color}`}>
                 <item.icon size={22} />
               </div>
               <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg">Performance</div>
            </div>
            <div className="text-4xl font-black tracking-tight mb-1">{item.val}</div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-tight">{item.label}</div>
            <div className="mt-4 pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
               <span className="text-[10px] font-medium text-slate-400">{item.sub}</span>
               <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary-rgb),0.6)]"></div>
            </div>
          </div>
        ))}
      </div>

      <DataTable 
        columns={columns} 
        data={sos} 
        enableSelection
        onSelectionChange={setSelectedRows}
        bulkActions={
          <button 
            onClick={() => setIsBulkDeleteOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-900/50 rounded-xl text-xs font-bold transition-all"
          >
            <Trash2 size={14} />
            Cancel Selected ({selectedRows.length})
          </button>
        }
      />

      <SalesOrderForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedSO}
        onSubmit={handleFormSubmit}
        isReadOnly={isReadOnly}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Void Sales Order?"
        message={`Are you sure you want to void order '${selectedSO?.so_number}'? This will reverse all financial impact and return items to inventory.`}
        confirmText="Void Order"
        variant="danger"
      />

      <ConfirmModal 
        isOpen={isBulkDeleteOpen}
        onClose={() => setIsBulkDeleteOpen(false)}
        onConfirm={confirmBulkDelete}
        title="Void Multiple Sales Orders"
        message={`Are you sure you want to void ${selectedRows.length} sales orders? This will reverse their financial impacts and return items to inventory.`}
        confirmText="Void Selected"
        variant="danger"
      />
    </div>
  );
}
