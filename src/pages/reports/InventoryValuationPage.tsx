import React, { useState, useMemo } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Cell, PieChart, Pie 
} from 'recharts';
import { Package, Home, AlertCircle, TrendingUp, History, Filter, Printer, Download } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';

interface WarehouseValuation {
  warehouse: string;
  equity: number;
  skus: number;
  aging_days: number;
  status: 'OPTIMAL' | 'OVERSTOCKED' | 'CRITICAL';
}

const VALUATION_DATA: WarehouseValuation[] = [
  { warehouse: 'Islamabad Central', equity: 425000, skus: 1240, aging_days: 14, status: 'OPTIMAL' },
  { warehouse: 'Lahore South', equity: 284000, skus: 850, aging_days: 28, status: 'OVERSTOCKED' },
  { warehouse: 'Karachi Port', equity: 850000, skus: 3200, aging_days: 8, status: 'OPTIMAL' },
  { warehouse: 'Peshawar Outlet', equity: 45000, skus: 120, aging_days: 42, status: 'CRITICAL' },
];

const EQUITY_BY_CATEGORY = [
  { name: 'Hardware', value: 340000, color: '#6366F1' },
  { name: 'Mobile Devices', value: 520000, color: '#EC4899' },
  { name: 'Peripherals', value: 120000, color: '#F59E0B' },
  { name: 'Licenses', value: 65000, color: '#10B981' },
];

export default function InventoryValuationPage() {
  const [data] = useState<WarehouseValuation[]>(VALUATION_DATA);
  const [filterStr, setFilterStr] = useState('All');

  const filteredData = useMemo(() => {
    if (filterStr === 'All') return data;
    return data.filter(d => d.status === filterStr);
  }, [data, filterStr]);

  const handleExport = () => {
    const headers = ['Warehouse Location', 'Asset Value', 'Unique SKUs', 'Stock Aging', 'Inventory Health'];
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + filteredData.map(row => `${row.warehouse},${row.equity},${row.skus},${row.aging_days},${row.status}`).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "inventory_valuation.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns: ColumnDef<WarehouseValuation>[] = [
    {
      accessorKey: 'warehouse',
      header: 'Warehouse Location',
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
            <Home size={18} />
          </div>
          <div className="font-bold text-slate-900 dark:text-white leading-tight">{row.original.warehouse}</div>
        </div>
      ),
    },
    {
      accessorKey: 'equity',
      header: 'Asset Value (Equity)',
      cell: ({ row }) => (
        <div className="font-mono font-black text-slate-900 dark:text-white">
          ${row.original.equity?.toLocaleString()}
        </div>
      ),
    },
    {
      accessorKey: 'skus',
      header: 'Unique SKUs',
      cell: ({ row }) => <span className="font-bold text-slate-500">{row.original.skus}</span>,
    },
    {
      accessorKey: 'aging_days',
      header: 'Stock Aging',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{row.original.aging_days} Days</span>
          {row.original.aging_days > 30 && <AlertCircle size={14} className="text-danger" />}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Inventory Health',
      cell: ({ row }) => {
        const config: any = {
           OPTIMAL: 'bg-emerald-100 text-emerald-600',
           OVERSTOCKED: 'bg-amber-100 text-amber-600',
           CRITICAL: 'bg-red-100 text-red-600',
        };
        return (
          <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${config[row.original.status]}`}>
            {row.original.status}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Inventory Valuation" 
        description="Monitor the total financial worth of your stock assets across various locations and categories."
        breadcrumbs={[
          { label: 'Reports', href: '/reports' },
          { label: 'Inventory' }
        ]}
        actions={
          <div className="flex items-center gap-2">
             <select 
                value={filterStr}
                onChange={(e) => setFilterStr(e.target.value)}
                className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="All">All Health Status</option>
                <option value="OPTIMAL">Optimal</option>
                <option value="OVERSTOCKED">Overstocked</option>
                <option value="CRITICAL">Critical</option>
              </select>
             <button 
                onClick={() => window.print()}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-50 transition-all shadow-sm"
              >
                <Printer size={18} /> Print 
             </button>
             <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 transition-all">
                <Download size={18} /> Export Data
             </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
             <h3 className="text-xl font-bold mb-8">Asset Density by Location</h3>
             <div className="h-[300px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={filteredData}>
                   <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                   <XAxis 
                    dataKey="warehouse" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8' }} 
                   />
                   <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: '#94A3B8' }}
                    tickFormatter={(val) => `$${val/1000}k`}
                   />
                   <Tooltip 
                    contentStyle={{ borderRadius: '15px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                   />
                   <Bar dataKey="equity" fill="#6366F1" radius={[10, 10, 0, 0]} barSize={40}>
                      {filteredData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.status === 'CRITICAL' ? '#EF4444' : '#6366F1'} />
                      ))}
                   </Bar>
                 </BarChart>
               </ResponsiveContainer>
             </div>
           </div>

           <DataTable 
             columns={columns} 
             data={filteredData} 
           />
        </div>

        <div className="space-y-6">
           <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-transparent text-slate-900 dark:text-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 dark:shadow-indigo-900/20 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-12">
                   <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <TrendingUp size={24} />
                   </div>
                   <div>
                      <div className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">Total Net Value</div>
                      <div className="text-3xl font-black font-mono text-slate-900 dark:text-white">${filteredData.reduce((acc, c) => acc + c.equity, 0)?.toLocaleString()}</div>
                   </div>
                </div>

                <div className="space-y-6">
                   <div className="flex items-center justify-between group">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">Fast Moving Assets</span>
                      <span className="text-sm font-black font-mono text-emerald-600 dark:text-emerald-400">62%</span>
                   </div>
                   <div className="w-full h-1 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                      <div className="w-[62%] h-full bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                   </div>

                   <div className="flex items-center justify-between group mt-8">
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">Stagnant Stock (Aging {'>'} 30d)</span>
                      <span className="text-sm font-black font-mono text-rose-600 dark:text-rose-400">18%</span>
                   </div>
                   <div className="w-full h-1 bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
                      <div className="w-[18%] h-full bg-rose-500 rounded-full shadow-[0_0_10px_rgba(244,63,94,0.5)]" />
                   </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
           </div>

           <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 p-8 shadow-sm">
              <h3 className="text-lg font-bold mb-6">Asset Distribution</h3>
              <div className="h-[200px] w-full mb-6">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={EQUITY_BY_CATEGORY}
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {EQUITY_BY_CATEGORY.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                 {EQUITY_BY_CATEGORY.map((cat, i) => (
                   <div key={i} className="flex items-center justify-between">
                     <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                       <span className="text-xs font-bold text-slate-500">{cat.name}</span>
                     </div>
                     <span className="text-xs font-black font-mono">${(cat.value/1000).toFixed(0)}k</span>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
