import React, { useState, useMemo } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { TrendingUp, ShoppingBag, Target, Users, Calendar, Download, Filter, Printer } from 'lucide-react';

const SALES_BY_CATEGORY = [
  { name: 'Electronics', value: 45600, color: '#3B82F6' },
  { name: 'Furniture', value: 28400, color: '#10B981' },
  { name: 'Accessories', value: 15200, color: '#F59E0B' },
  { name: 'Home Appliances', value: 32100, color: '#8B5CF6' },
];

const MONTHLY_REVENUE = [
  { month: 'Jan', revenue: 42000, margin: 12000 },
  { month: 'Feb', revenue: 38000, margin: 10500 },
  { month: 'Mar', revenue: 54000, margin: 15000 },
  { month: 'Apr', revenue: 49000, margin: 13200 },
  { month: 'May', revenue: 62000, margin: 18000 },
  { month: 'Jun', revenue: 58000, margin: 16500 },
  { month: 'Jul', revenue: 65000, margin: 19000 },
  { month: 'Aug', revenue: 70000, margin: 21000 },
  { month: 'Sep', revenue: 68000, margin: 20000 },
  { month: 'Oct', revenue: 75000, margin: 24000 },
  { month: 'Nov', revenue: 85000, margin: 28000 },
  { month: 'Dec', revenue: 95000, margin: 32000 },
];

export default function SalesAnalysisPage() {
  const [dateRange, setDateRange] = useState('This Quarter');

  const filteredData = useMemo(() => {
    switch (dateRange) {
      case 'Last 30 Days':
        return MONTHLY_REVENUE.slice(-1);
      case 'This Quarter':
        return MONTHLY_REVENUE.slice(-3);
      case 'This Year':
        return MONTHLY_REVENUE;
      default:
        return MONTHLY_REVENUE.slice(-3);
    }
  }, [dateRange]);

  const handleExport = () => {
    const headers = ['Month', 'Revenue', 'Margin'];
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + filteredData.map(row => `${row.month},${row.revenue},${row.margin}`).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "sales_analysis.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Sales Analysis" 
        description="Deep dive into your revenue streams, product performance, and market penetration metrics."
        breadcrumbs={[
          { label: 'Reports', href: '/reports' },
          { label: 'Sales' }
        ]}
        actions={
          <div className="flex items-center gap-2">
            <select 
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="This Quarter">This Quarter</option>
              <option value="This Year">This Year</option>
            </select>
            <button 
              onClick={() => window.print()}
              className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 hover:text-primary transition-all"
            >
              <Printer size={18} />
            </button>
            <button onClick={handleExport} className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 hover:text-primary transition-all">
              <Download size={18} />
            </button>
            <button className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 hover:text-primary transition-all">
              <Filter size={18} />
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Net Revenue', val: '$' + (filteredData.reduce((acc, c) => acc + c.revenue, 0) / 1000).toFixed(1) + 'K', icon: TrendingUp, change: '+14%', color: 'text-blue-500' },
          { label: 'Avg Order Value', val: '$840', icon: ShoppingBag, change: '+2.4%', color: 'text-emerald-500' },
          { label: 'Target Achievement', val: '92%', icon: Target, change: '+5%', color: 'text-amber-500' },
          { label: 'Loyalty Retention', val: '78%', icon: Users, change: '-1.2%', color: 'text-rose-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-5 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="flex items-center justify-between mb-4">
               <div className={`w-10 h-10 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center ${stat.color}`}>
                  <stat.icon size={20} />
               </div>
               <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${stat.change.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                 {stat.change}
               </span>
            </div>
            <div className="text-2xl font-black font-mono leading-none mb-1">{stat.val}</div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold">Revenue & Margin Trend</h3>
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-blue-500" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Revenue</span>
               </div>
               <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Margin</span>
               </div>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fontWeight: 700, fill: '#94A3B8' }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fontWeight: 700, fill: '#94A3B8' }}
                  tickFormatter={(val) => `$${val/1000}k`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', padding: '16px' }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={4} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="margin" stroke="#10B981" strokeWidth={4} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
           <h3 className="text-xl font-bold mb-8">Category Mix</h3>
           <div className="h-[250px] w-full mb-8">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie
                   data={SALES_BY_CATEGORY}
                   innerRadius={60}
                   outerRadius={80}
                   paddingAngle={5}
                   dataKey="value"
                 >
                   {SALES_BY_CATEGORY.map((entry, index) => (
                     <Cell key={`cell-${index}`} fill={entry.color} />
                   ))}
                 </Pie>
                 <Tooltip />
               </PieChart>
             </ResponsiveContainer>
           </div>
           <div className="space-y-4">
             {SALES_BY_CATEGORY.map((cat, i) => (
               <div key={i} className="flex items-center justify-between">
                 <div className="flex items-center gap-3">
                   <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                   <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{cat.name}</span>
                 </div>
                 <div className="text-sm font-black font-mono">${(cat.value/1000).toFixed(1)}k</div>
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
}
