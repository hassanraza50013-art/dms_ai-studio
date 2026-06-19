import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { 
  DollarSign, Receipt, CreditCard, 
  Download, Printer, Search, 
  Filter, Calendar, TrendingUp, Edit2, Trash2
} from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import { PayrollForm } from '../../components/modules/hr/PayrollForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import toast from 'react-hot-toast';

interface PayrollRecord {
  id: number;
  employee: string;
  month: string;
  basic: number;
  allowances: number;
  deductions: number;
  net: number;
  status: 'PAID' | 'PENDING' | 'VOID';
}

const PAYROLL_DATA: PayrollRecord[] = [
  { id: 1, employee: 'Hassan Raza', month: 'May 2024', basic: 15000, allowances: 2500, deductions: 500, net: 17000, status: 'PENDING' },
  { id: 2, employee: 'Ahmed Khan', month: 'May 2024', basic: 8000, allowances: 1200, deductions: 200, net: 9000, status: 'PAID' },
  { id: 3, employee: 'Sara Williams', month: 'May 2024', basic: 7500, allowances: 1000, deductions: 150, net: 8350, status: 'PAID' },
  { id: 4, employee: 'John Doe', month: 'May 2024', basic: 6000, allowances: 800, deductions: 100, net: 6700, status: 'PENDING' },
];

export default function PayrollPage() {
  const [data, setData] = useState<PayrollRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<PayrollRecord | undefined>(undefined);

  const fetchPayroll = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/hr/payroll');
      setData(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch payroll:', error);
      toast.error('Failed to load payroll');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, []);

  const handleCreate = () => {
    setSelectedRecord(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (record: PayrollRecord) => {
    setSelectedRecord(record);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (record: PayrollRecord) => {
    setSelectedRecord(record);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedRecord) return;
    try {
      await api.delete(`/hr/payroll/${selectedRecord.id}`);
      toast.success('Payroll record deleted');
      fetchPayroll();
    } catch (error) {
      console.error('Delete payroll failed:', error);
      toast.error('Failed to remove payroll record');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (formData: any) => {
    const net = formData.basic + formData.allowances - formData.deductions;
    const payload = { ...formData, net };
    try {
      if (selectedRecord) {
        await api.put(`/hr/payroll/${selectedRecord.id}`, payload);
        toast.success('Payroll record updated');
      } else {
        await api.post('/hr/payroll', payload);
        toast.success('Payroll record added');
      }
      fetchPayroll();
      setIsFormOpen(false);
    } catch (error) {
      
      toast.error('Failed to save payroll');
    }
  };

  const totalLiability = data.reduce((acc, curr) => acc + curr.net, 0);
  const processedCount = data.filter(r => r.status === 'PAID').length;
  const processedPercent = data.length ? Math.round((processedCount / data.length) * 100) : 0;

  const columns: ColumnDef<PayrollRecord>[] = [
    {
      accessorKey: 'employee',
      header: 'Employee',
      cell: ({ row }) => <span className="font-bold text-slate-900 dark:text-white">{row.original.employee}</span>,
    },
    {
      accessorKey: 'month',
      header: 'Payroll Period',
      cell: ({ row }) => <span className="text-xs font-mono text-slate-500">{row.original.month}</span>,
    },
    {
      accessorKey: 'basic',
      header: 'Base Salary',
      cell: ({ row }) => <span className="font-mono text-slate-900 dark:text-white">${row.original.basic?.toLocaleString()}</span>,
    },
    {
      accessorKey: 'net',
      header: 'Net Payable',
      cell: ({ row }) => <span className="font-black font-mono text-slate-900 dark:text-white underline decoration-primary decoration-2 underline-offset-4">${row.original.net?.toLocaleString()}</span>,
    },
    {
      accessorKey: 'status',
      header: 'Payment Status',
      cell: ({ row }) => {
        const config: any = {
           PAID: 'bg-emerald-100 text-emerald-600',
           PENDING: 'bg-amber-100 text-amber-600',
           VOID: 'bg-rose-100 text-rose-600',
        };
        return (
          <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${config[row.original.status]}`}>
            {row.original.status}
          </span>
        );
      },
    },
    {
       id: 'actions',
       cell: ({ row }) => (
         <div className="flex items-center gap-2">
            <button onClick={() => handleEdit(row.original)} className="p-1.5 text-slate-400 hover:text-primary transition-colors">
               <Edit2 size={16} />
            </button>
            <button onClick={() => handleDeleteTrigger(row.original)} className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors">
               <Trash2 size={16} />
            </button>
            <button onClick={() => window.print()} className="p-1.5 text-slate-400 hover:text-primary transition-colors">
               <Printer size={16} />
            </button>
         </div>
       )
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Payroll Processing" 
        description="Automated compensation management, tax withholding, and digital payslip distribution hub."
        breadcrumbs={[
          { label: 'Human Resources', href: '/hr' },
          { label: 'Payroll' }
        ]}
        actions={
          <button onClick={handleCreate} className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-lg shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all">
            <CreditCard size={18} /> Run Payroll Batch
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
               <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center">
                  <DollarSign size={24} />
               </div>
               <div>
                  <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Total Monthly Liability</div>
                  <div className="text-3xl font-black font-mono">${totalLiability?.toLocaleString()}</div>
               </div>
            </div>
            <div className="flex items-center gap-2 text-emerald-500 font-bold text-xs uppercase tracking-widest">
               <TrendingUp size={16} /> +2.4% vs Last Month
            </div>
         </div>

         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-center">
            <div className="text-center">
               <div className="text-4xl font-black text-slate-900 dark:text-white mb-1">{data.length}</div>
               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Payees</div>
            </div>
            <div className="mx-8 w-px h-12 bg-slate-100 dark:bg-slate-800" />
            <div className="text-center">
               <div className="text-4xl font-black text-slate-900 dark:text-white mb-1">{processedPercent}%</div>
               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Processed</div>
            </div>
         </div>

         <div className="bg-emerald-500 text-white p-8 rounded-[2.5rem] shadow-xl shadow-emerald-500/20 relative overflow-hidden">
            <div className="relative z-10 flex flex-col justify-between h-full">
               <h3 className="font-black text-lg">Next Disbursement</h3>
               <div>
                  <div className="text-xs font-bold uppercase tracking-widest opacity-60 mb-2">Scheduled for</div>
                  <div className="text-3xl font-black font-mono">May 31, 2024</div>
               </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-[50px] -translate-y-1/2 translate-x-1/2" />
         </div>
      </div>

      <DataTable columns={columns} data={data} />

      <PayrollForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedRecord}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Record?"
        message={`Are you sure you want to delete payroll record for '${selectedRecord?.employee}'?`}
      />
    </div>
  );
}
