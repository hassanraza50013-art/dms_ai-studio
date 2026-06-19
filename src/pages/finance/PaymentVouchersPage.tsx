import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus, FileText, BadgeDollarSign, Wallet, ArrowUpRight, Printer, ShieldCheck } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';
import { PaymentVoucherForm } from '../../components/modules/finance/PaymentVoucherForm';

interface PaymentVoucher {
  id: number;
  voucher_number: string;
  partner_name: string;
  amount: number;
  date: string;
  payment_method: string;
  status: 'POSTED' | 'DRAFT' | 'VOID';
}

const DUMMY_VOUCHERS: PaymentVoucher[] = [
  { id: 1, voucher_number: 'PV-2024-001', partner_name: 'Tech Wholesale', amount: 32000, date: '2024-05-25', payment_method: 'BANK_TRANSFER', status: 'POSTED' },
  { id: 2, voucher_number: 'PV-2024-002', partner_name: 'Pak Packaging', amount: 5000, date: '2024-05-26', payment_method: 'CASH', status: 'POSTED' },
  { id: 3, voucher_number: 'PV-2024-003', partner_name: 'Zircon Importers', amount: 15000, date: '2024-05-26', payment_method: 'CHEQUE', status: 'DRAFT' },
];

const DUMMY_PARTNERS = [
  { id: '1', name: 'Tech Wholesale' },
  { id: '2', name: 'Pak Packaging' },
  { id: '3', name: 'Zircon Importers' },
];

export default function PaymentVouchersPage() {
  const [vouchers, setVouchers] = useState<PaymentVoucher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<PaymentVoucher | undefined>(undefined);

  const fetchVouchers = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/accounts/payments');
      setVouchers(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch payment vouchers:', error);
      toast.error('Failed to load payment vouchers');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  const handleCreate = () => {
    setSelectedVoucher(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (voucher: PaymentVoucher) => {
    setSelectedVoucher(voucher);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (voucher: PaymentVoucher) => {
    setSelectedVoucher(voucher);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedVoucher) return;
    try {
      await api.delete(`/accounts/payments/${selectedVoucher.id}`);
      toast.success('Payment voucher voided. Vendor liability restored.');
      fetchVouchers();
    } catch (error) {
      console.error('Delete voucher failed:', error);
      toast.error('Failed to void payment voucher');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedVoucher) {
        await api.put(`/accounts/payments/${selectedVoucher.id}`, data);
        toast.success('Voucher updated successfully');
      } else {
        await api.post('/accounts/payments', data);
        toast.success('Payment voucher created');
      }
      fetchVouchers();
      setIsFormOpen(false);
    } catch (error) {
      
      toast.error('Failed to save payment voucher');
    }
  };

  const columns: ColumnDef<PaymentVoucher>[] = [
    {
      accessorKey: 'voucher_number',
      header: 'Voucher Ref',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-danger border border-red-100 dark:border-red-900/30">
            <ArrowUpRight size={18} />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.voucher_number}</div>
            <div className="text-[10px] font-mono text-slate-400 mt-0.5">{row.original.date}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'partner_name',
      header: 'Paid To / Supplier',
      cell: ({ row }) => (
        <div className="font-bold text-sm text-slate-700 dark:text-slate-300">
          {row.original.partner_name}
        </div>
      ),
    },
    {
      accessorKey: 'payment_method',
      header: 'Source',
      cell: ({ row }) => (
        <div className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-bold text-[10px] uppercase text-slate-500 tracking-wider inline-block">
          {row.original.payment_method.replace('_', ' ')}
        </div>
      ),
    },
    {
      accessorKey: 'amount',
      header: 'Debit Value',
      cell: ({ row }) => (
        <div className="font-mono font-bold text-sm text-red-600 dark:text-red-400">
          -${row.original.amount?.toLocaleString()}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Ledger State',
      cell: ({ row }) => {
        const statusMap: any = {
          POSTED: { label: 'Disbursed', color: 'bg-emerald-100 text-emerald-600' },
          DRAFT: { label: 'In Review', color: 'bg-amber-100 text-amber-600' },
          VOID: { label: 'Voided', color: 'bg-slate-100 text-slate-600' },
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
      header: 'Control',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <button 
            title="Print Payment Proof"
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
        title="Payment Vouchers" 
        description="Record and authorize all outgoing payments to suppliers, service providers, and for business expenses."
        breadcrumbs={[
          { label: 'Finance', href: '/finance' },
          { label: 'Payment Vouchers' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Disburse Payment
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Monthly Outflow', val: '$52,000', icon: BadgeDollarSign, color: 'text-red-500' },
          { label: 'Account Balance', val: '$124,500', icon: Wallet, color: 'text-emerald-500' },
          { label: 'Pending Auth', val: '03', icon: ShieldCheck, color: 'text-amber-500' },
          { label: 'Total Vouchers', val: '86', icon: FileText, color: 'text-blue-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
             <div className="flex items-center gap-2 mb-2">
               <stat.icon size={16} className={stat.color} />
               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">{stat.label}</span>
             </div>
             <div className="text-xl font-black font-mono leading-tight">{stat.val}</div>
          </div>
        ))}
      </div>

      <DataTable 
        columns={columns} 
        data={vouchers} 
      />

      <PaymentVoucherForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedVoucher ? {
          partner_id: DUMMY_PARTNERS.find(p => p.name === selectedVoucher.partner_name)?.id || selectedVoucher.partner_name,
          amount: selectedVoucher.amount,
          date: selectedVoucher.date,
          payment_method: selectedVoucher.payment_method,
        } : undefined}
        onSubmit={handleFormSubmit}
        partners={DUMMY_PARTNERS}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Void Disbursement Voucher?"
        message={`Warning: voiding '${selectedVoucher?.voucher_number}' will restore the liability to '${selectedVoucher?.partner_name}' in the ledger. Use for correction of payment errors.`}
      />
    </div>
  );
}
