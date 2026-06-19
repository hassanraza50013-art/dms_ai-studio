import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { 
  Users, Mail, Phone, MapPin, 
  Search, Filter, Plus, 
  MoreHorizontal, Edit2, Trash2, 
  MailWarning, CheckCircle2,
  Calendar,
  Briefcase,
  TrendingUp,
  ShieldCheck,
  UserPlus,
  Eye
} from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { EmployeeForm } from '../../components/modules/hr/EmployeeForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';

interface Employee {
  id: number;
  name: string;
  role: string;
  department: string;
  email: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  joinDate: string;
}

export default function EmployeesPage() {
  const [searchParams] = useSearchParams();
  const [data, setData] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('department') || '');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | undefined>(undefined);

  const fetchEmployees = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/hr/employees');
      setData(response.data.data || response.data);
    } catch (error) {
       console.error('Failed to fetch employees:', error);
       toast.error('Failed to load personnel data');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleCreate = () => {
    setSelectedEmployee(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedEmployee) return;
    try {
      await api.delete(`/hr/employees/${selectedEmployee.id}`);
      toast.success('Personnel asset discharged from service');
      fetchEmployees();
    } catch (error) {
      console.error('Delete employee failed:', error);
      toast.error('Failed to discharge personnel');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (formData: any) => {
    try {
      if (selectedEmployee) {
        await api.put(`/hr/employees/${selectedEmployee.id}`, formData);
        toast.success('Personnel records synchronized successfully');
      } else {
        await api.post('/hr/employees', formData);
        toast.success('New personnel successfully enlisted');
      }
      fetchEmployees();
      setIsFormOpen(false);
    } catch (error) {
      
      toast.error('Failed to save personnel data');
    }
  };

  const columns: ColumnDef<Employee>[] = [
    {
      accessorKey: 'name',
      header: 'Intelligence Asset',
      cell: ({ row }) => (
        <div className="flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-slate-100 dark:border-slate-700 shadow-sm group-hover:scale-110 transition-transform p-0.5">
             <div className="w-full h-full rounded-[0.9rem] overflow-hidden bg-slate-200 dark:bg-slate-700">
               <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${row.original.name}`} alt="" className="w-full h-full object-cover" />
             </div>
          </div>
          <div>
            <div className="font-black text-slate-900 dark:text-white leading-tight text-lg tracking-tight group-hover:text-primary transition-colors">{row.original.name}</div>
            <div className="text-[10px] font-black uppercase text-slate-400 tracking-[0.15em] leading-none mt-1">{row.original.role}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'department',
      header: 'Operations Sector',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-sm font-black text-slate-700 dark:text-slate-300 tracking-tight leading-none uppercase">
            <Briefcase size={12} className="text-primary" />
            {row.original.department}
          </div>
          <span className="text-[9px] font-black uppercase text-slate-400 mt-1.5 tracking-widest leading-none tracking-tighter">Strategic Unit</span>
        </div>
      ),
    },
    {
      accessorKey: 'email',
      header: 'Communications',
      cell: ({ row }) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-xs font-black text-slate-500 uppercase tracking-widest leading-none">
             <Mail size={12} className="text-primary shrink-0" />
             {row.original.email}
          </div>
          <div className="w-20 h-1 bg-slate-100 dark:bg-slate-800 rounded-full mt-1" />
        </div>
      ),
    },
    {
      accessorKey: 'joinDate',
      header: 'Enlistment',
      cell: ({ row }) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-xs font-mono font-black text-slate-500 leading-none">
            <Calendar size={12} className="text-primary" />
            {row.original.joinDate}
          </div>
          <span className="text-[9px] font-black uppercase text-slate-400 mt-1.5 tracking-widest leading-none">Legacy Account</span>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Duty Status',
      cell: ({ row }) => {
        const config: any = {
           ACTIVE: 'bg-emerald-50 text-emerald-600 shadow-emerald-200/50',
           ON_LEAVE: 'bg-amber-50 text-amber-600 shadow-amber-200/50',
           TERMINATED: 'bg-rose-50 text-rose-600 shadow-rose-200/50',
        };
        return (
          <div className={cn("px-3 py-1.5 rounded-xl flex items-center gap-2 w-fit shadow-sm border border-transparent", config[row.original.status])}>
             <div className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-widest leading-none">
                {row.original.status.replace('_', ' ')}
             </span>
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Control',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all shadow-sm group/btn border border-transparent hover:border-slate-200">
            <Eye size={18} className="group-hover/btn:scale-110 transition-transform" />
          </button>
          <button 
            onClick={() => handleEdit(row.original)}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-primary rounded-xl transition-all shadow-sm group/btn border border-transparent hover:border-slate-200"
          >
            <Edit2 size={18} className="group-hover/btn:scale-110 transition-transform" />
          </button>
          <button 
            onClick={() => handleDeleteTrigger(row.original)}
            className="p-2.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-600 rounded-xl transition-all shadow-sm group/btn border border-transparent hover:border-rose-200"
          >
            <Trash2 size={18} className="group-hover/btn:scale-110 transition-transform" />
          </button>
        </div>
      ),
    },
  ];

  const filteredData = data.filter(emp => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Intelligence Network" 
        description="Unified talent dashboard for organizational workforce management and secure lifecycle tracking of global personnel assets."
        breadcrumbs={[
          { label: 'Human Resources', href: '/hr' },
          { label: 'Employees' }
        ]}
        actions={
          <button onClick={handleCreate} className="flex items-center gap-3 px-6 py-3 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-2xl shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all">
            <Plus size={20} /> Deploy Personnel
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Enlisted Personnel', val: '1,248', icon: UserPlus, color: 'text-blue-500' },
          { label: 'Active Duty', val: '982', icon: ShieldCheck, color: 'text-emerald-500' },
          { label: 'Sector Spread', val: '12 Units', icon: MapPin, color: 'text-purple-500' },
          { label: 'Efficiency Index', val: '99.2%', icon: TrendingUp, color: 'text-amber-500' },
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm relative group overflow-hidden"
          >
             <div className="flex items-center justify-between mb-4">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center bg-slate-50 dark:bg-slate-800 transition-transform group-hover:scale-110", stat.color)}>
                   <stat.icon size={24} />
                </div>
                <div className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-3 py-1 rounded-full shadow-sm">OPTIMIZED</div>
             </div>
             <div className="text-3xl font-black font-mono leading-none mb-1 tracking-tighter">{stat.val}</div>
             <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest leading-none">{stat.label}</div>
             <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-slate-50 dark:bg-white/5 rounded-full blur-xl group-hover:scale-150 transition-transform" />
          </motion.div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-md group">
          <Search className="absolute left-4 top-3 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Scan ID or Search Operational Personnel..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-transparent focus:border-slate-200 dark:focus:border-slate-800 rounded-2xl outline-none focus:ring-4 focus:ring-primary/5 text-sm font-medium transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3">
           <button className="flex items-center gap-3 px-6 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-primary transition-all">
              <Filter size={16} /> Filter Protocol
           </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4">
        <DataTable columns={columns} data={filteredData} />
      </div>

      <EmployeeForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedEmployee}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Discharge Personnel?"
        message={`Are you sure you want to discharge '${selectedEmployee?.name}'? This action will archive their profile and restrict system access.`}
      />
    </div>
  );
}
