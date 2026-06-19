import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { 
  Search, 
  Filter, 
  Download, 
  ArrowUpRight, 
  ArrowDownRight, 
  Package, 
  History,
  Calendar,
  Warehouse
} from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import { cn } from '../../lib/utils';

interface StockMovement {
  id: number;
  date: string;
  reference_no: string;
  type: 'RECEIPT' | 'ISSUANCE' | 'ADJUSTMENT' | 'TRANSFER';
  product_name: string;
  sku: string;
  warehouse: string;
  quantity_change: number;
  remaining_stock: number;
  user: string;
}

const MOVEMENTS: StockMovement[] = [
  { id: 1, date: '2024-05-10 09:12', reference_no: 'PO-2024-001', type: 'RECEIPT', product_name: 'Samsung 24" LED Monitor', sku: 'MON-SS-24', warehouse: 'Islamabad Central', quantity_change: 20, remaining_stock: 45, user: 'Ahmed K.' },
  { id: 2, date: '2024-05-10 11:45', reference_no: 'SO-2024-432', type: 'ISSUANCE', product_name: 'Logitech MK270', sku: 'KB-LOG-MK27', warehouse: 'Lahore South', quantity_change: -5, remaining_stock: 8, user: 'Sara W.' },
  { id: 3, date: '2024-05-09 14:20', reference_no: 'ADJ-102', type: 'ADJUSTMENT', product_name: 'HP LaserJet Pro M404n', sku: 'PR-HP-M404', warehouse: 'Karachi Port', quantity_change: -1, remaining_stock: 3, user: 'John D.' },
  { id: 4, date: '2024-05-09 16:05', reference_no: 'TR-554', type: 'TRANSFER', product_name: 'Samsung 24" LED Monitor', sku: 'MON-SS-24', warehouse: 'Peshawar Outlet', quantity_change: 5, remaining_stock: 25, user: 'System' },
];

export default function StockLedgerPage() {
  const [data, setData] = useState<StockMovement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLedger = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/logistics/ledger');
      setData(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch stock ledger:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  const columns: ColumnDef<StockMovement>[] = [
    {
      accessorKey: 'date',
      header: 'Timestamp',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
            <History size={14} />
          </div>
          <span className="text-xs font-medium text-slate-500">{row.original.date}</span>
        </div>
      ),
    },
    {
      accessorKey: 'product_name',
      header: 'Item',
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight">{row.original.product_name}</div>
          <div className="text-[10px] font-black uppercase text-slate-400">SKU: {row.original.sku}</div>
        </div>
      ),
    },
    {
      accessorKey: 'warehouse',
      header: 'Location',
      cell: ({ row }) => (
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400">
          <Warehouse size={14} className="opacity-50" />
          {row.original.warehouse}
        </div>
      ),
    },
    {
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }) => {
        const config: any = {
          RECEIPT: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20',
          ISSUANCE: 'bg-rose-50 text-rose-600 dark:bg-rose-900/20',
          ADJUSTMENT: 'bg-amber-50 text-amber-600 dark:bg-amber-900/20',
          TRANSFER: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20',
        };
        return (
          <span className={cn("px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest", config[row.original.type])}>
            {row.original.type}
          </span>
        );
      },
    },
    {
      accessorKey: 'quantity_change',
      header: 'Qty Change',
      cell: ({ row }) => (
        <div className={cn(
          "font-mono font-black text-sm flex items-center gap-1",
          row.original.quantity_change > 0 ? "text-emerald-500" : "text-rose-500"
        )}>
          {row.original.quantity_change > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(row.original.quantity_change)}
        </div>
      ),
    },
    {
      accessorKey: 'remaining_stock',
      header: 'Closing Stock',
      cell: ({ row }) => (
        <div className="font-mono font-black text-slate-900 dark:text-white underline decoration-slate-200 dark:decoration-slate-800 underline-offset-4">
          {row.original.remaining_stock}
        </div>
      ),
    },
    {
      accessorKey: 'reference_no',
      header: 'Reference',
      cell: ({ row }) => <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full">{row.original.reference_no}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Stock Ledger" 
        description="Trace Every Movement. From procurement to point of sale, audit your item-level lifecycle."
        breadcrumbs={[
          { label: 'Logistics', href: '/logistics' },
          { label: 'Stock Ledger' }
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 hover:text-primary transition-all">
              <Download size={18} />
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 transition-all">
              <Calendar size={18} /> Date Range
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Inbound Items', val: '1,240', color: 'text-emerald-500' },
          { label: 'Outbound Items', val: '890', color: 'text-rose-500' },
          { label: 'Internal Transfers', val: '432', color: 'text-blue-500' },
          { label: 'Audit Discrepancies', val: '14', color: 'text-amber-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 px-6 py-4 rounded-[1.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none mb-2">{stat.label}</div>
            <div className={`text-2xl font-black font-mono leading-none ${stat.color}`}>{stat.val}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search Reference or Product..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 text-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
           <select className="px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold outline-none">
              <option>All Locations</option>
              <option>Islamabad Central</option>
              <option>Lahore South</option>
           </select>
           <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors">
              <Filter size={16} /> Advanced Filter
           </button>
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={data.filter(item => 
          item.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.reference_no.toLowerCase().includes(searchQuery.toLowerCase())
        )} 
      />
    </div>
  );
}
