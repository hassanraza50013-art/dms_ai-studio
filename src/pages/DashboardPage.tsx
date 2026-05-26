import React from 'react';
import { usePermissions } from '../hooks/usePermissions';
import { useAuthStore } from '../store/authStore';
import { useUIStore } from '../store/uiStore';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Package, Users, Building2, ShieldCheck, 
  Lock, FileText, ArrowUpRight, ArrowDownRight,
  TrendingUp, DollarSign, ShoppingCart, ShoppingBag, Layers,
  Users2
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip 
} from 'recharts';

const DUMMY_CHART_DATA = [
  { name: 'Jan', value: 4000 },
  { name: 'Feb', value: 3000 },
  { name: 'Mar', value: 5000 },
  { name: 'Apr', value: 4500 },
  { name: 'May', value: 6000 },
  { name: 'Jun', value: 5500 },
  { name: 'Jul', value: 7000 },
];

const DUMMY_STATS = [
  { label: 'Total Revenue', value: '$128,430', change: '+12.5%', isPositive: true, icon: DollarSign, color: 'text-blue-500' },
  { label: 'Units Sold', value: '14,320', change: '+8.2%', isPositive: true, icon: ShoppingCart, color: 'text-green-500' },
  { label: 'Pending Orders', value: '432', change: '-2.4%', isPositive: false, icon: ShoppingBag, color: 'text-amber-500' },
  { label: 'New Partners', value: '12', change: '+4.1%', isPositive: true, icon: Users, color: 'text-purple-500' },
];

const RECENT_TRANSACTIONS = [
  { id: 1, type: 'Sale', amount: '$450.00', status: 'Completed', date: '2 mins ago', customer: 'Nexus Solutions' },
  { id: 2, type: 'Purchase', amount: '$1,200.00', status: 'Pending', date: '15 mins ago', supplier: 'Tech Logix' },
  { id: 3, type: 'Transfer', amount: '50 units', status: 'In Transit', date: '1 hour ago', route: 'WH-01 → OUT-05' },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { setActiveModule, theme } = useUIStore();
  const { getAccessibleModules } = usePermissions();
  const navigate = useNavigate();
  const modules = getAccessibleModules().filter(m => m.id !== 'dashboard');

  const chartColor = theme === 'dark' ? '#3B82F6' : '#2563EB';
  const tickColor = theme === 'dark' ? '#64748B' : '#94A3B8';

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white mb-1">Visionary Command Center</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Greetings, <span className="text-slate-900 dark:text-white font-black">{user?.name || 'Administrator'}</span>. Your ecosystem is performing optimally today.</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="flex -space-x-2 mr-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-950 bg-slate-200 object-cover overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`} alt="User" />
                </div>
              ))}
              <div className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-950 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500">
                +4
              </div>
           </div>
          <button className="bg-primary text-white px-6 py-2.5 rounded-2xl text-sm font-black shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">
            Quick Transaction
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {DUMMY_STATS.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-[2rem] shadow-sm group hover:border-primary/20 transition-all hover:shadow-xl hover:shadow-slate-200/50 dark:hover:shadow-none"
          >
            <div className="flex items-center justify-between mb-6">
              <div className={`w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-3 ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <div className={`px-2 py-1 rounded-full text-[10px] font-black flex items-center gap-1 ${stat.isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                {stat.isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {stat.change}
              </div>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-3xl font-black font-mono tracking-tight">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-[2.5rem] shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="font-black text-xl text-slate-900 dark:text-white">Growth Trajectory</h3>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">Historical Revenue Insights</p>
            </div>
            <div className="flex items-center gap-2">
               <button className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest bg-slate-100 dark:bg-slate-800 rounded-full">Weekly</button>
               <button className="px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400">Monthly</button>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DUMMY_CHART_DATA}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#1E293B' : '#E2E8F0'} strokeOpacity={1} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fontWeight: 700, fill: tickColor }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fontWeight: 700, fill: tickColor }} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: theme === 'dark' ? '#0F172A' : '#FFFFFF',
                    borderRadius: '20px', 
                    border: theme === 'dark' ? '1px solid #1E293B' : 'none', 
                    boxShadow: '0 20px 50px rgba(0,0,0,0.1)', 
                    padding: '16px' 
                  }}
                  itemStyle={{ fontWeight: 800, color: chartColor }}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke={chartColor} 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Pane: Shortcuts & Live Feed */}
        <div className="space-y-6">
           <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-transparent text-slate-900 dark:text-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 dark:shadow-slate-900/40 relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="font-black text-lg mb-6 tracking-tight">Enterprise Launchpad</h3>
                <div className="grid grid-cols-4 gap-3">
                  {modules.slice(0, 12).map((module) => {
                    const IconComp = ({ 
                      inventory: Package, 
                      'business-contacts': Users, 
                      core: Building2, 
                      governance: ShieldCheck, 
                      rbac: Lock, 
                      finance: DollarSign,
                      reports: TrendingUp,
                      procurement: ShoppingCart,
                      distribution: ShoppingBag,
                      logistics: Layers,
                      hr: Users2
                    } as any)[module.id] || Package;

                    return (
                      <button 
                        key={module.id}
                        onClick={() => {
                          setActiveModule(module.id);
                          navigate(module.subModules?.[0].path || '/dashboard');
                        }}
                        className="group flex flex-col items-center justify-center aspect-square bg-white dark:bg-white/5 rounded-2xl hover:bg-primary dark:hover:bg-primary transition-all border border-slate-200 dark:border-white/5 hover:border-primary shadow-sm dark:shadow-lg hover:shadow-primary/40 relative"
                        title={module.name}
                      >
                        <IconComp className="text-slate-400 dark:text-white/40 group-hover:text-white transition-colors" size={24} />
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                           <span className="text-[8px] font-black uppercase text-white mt-8 tracking-tighter">{module.name}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/2" />
           </div>

           <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-[2.5rem] shadow-sm">
              <div className="flex items-center justify-between mb-8">
                 <h3 className="font-black text-lg">Live Transactions</h3>
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <div className="space-y-6">
                 {RECENT_TRANSACTIONS.map((tx, i) => (
                   <div key={i} className="group relative pl-6 border-l-2 border-slate-100 dark:border-slate-800 hover:border-primary transition-colors">
                      <div className="absolute left-[-5px] top-0 w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700 group-hover:bg-primary transition-colors" />
                      <div className="flex items-center justify-between mb-1">
                         <span className="text-xs font-black uppercase tracking-widest text-slate-400">{tx.type}</span>
                         <span className="text-xs font-black font-mono text-slate-900 dark:text-white">{tx.amount}</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-500 truncate">
                        {tx.customer || tx.supplier || tx.route}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-[9px] font-black uppercase text-primary/60">{tx.status}</span>
                        <span className="text-[9px] font-bold text-slate-400">{tx.date}</span>
                      </div>
                   </div>
                 ))}
              </div>
              <button 
                onClick={() => {
                   setActiveModule('governance');
                   navigate('/governance/audit-logs');
                }}
                className="w-full mt-8 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-primary hover:bg-slate-100 transition-all font-mono"
              >
                Access Audit Archives
              </button>
           </div>
        </div>
      </div>
    </div>
  );
}

