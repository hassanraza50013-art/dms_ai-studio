import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { 
  Calendar, Clock, CheckCircle2, 
  XCircle, AlertCircle, Search, 
  Filter, Download, Plus, Edit2, Trash2 
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Cell 
} from 'recharts';
import { AttendanceForm } from '../../components/modules/hr/AttendanceForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import toast from 'react-hot-toast';

const ATTENDANCE_STATS = [
  { day: 'Mon', present: 148, absent: 8 },
  { day: 'Tue', present: 152, absent: 4 },
  { day: 'Wed', present: 150, absent: 6 },
  { day: 'Thu', present: 145, absent: 11 },
  { day: 'Fri', present: 140, absent: 16 },
];

const INITIAL_LOGS = [
  { id: 1, employee: 'Hassan Raza', date: '2024-05-18', status: 'PRESENT', checkIn: '08:55', checkOut: '17:15' },
  { id: 2, employee: 'Ahmed Khan', date: '2024-05-18', status: 'LATE', checkIn: '09:30', checkOut: '18:00' },
  { id: 3, employee: 'Sara Williams', date: '2024-05-18', status: 'ABSENT', checkIn: '-', checkOut: '-' },
];

export default function AttendancePage() {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(undefined);

  const fetchAttendance = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/hr/attendance');
      setData(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
      toast.error('Failed to load attendance');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const handleExport = () => {
    const headers = ['Employee', 'Date', 'Status', 'Check In', 'Check Out'];
    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + data.map(row => `${row.employee},${row.date},${row.status},${row.checkIn},${row.checkOut}`).join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "attendance_logs.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCreate = () => {
    setSelectedRecord(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (record: any) => {
    setSelectedRecord(record);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (record: any) => {
    setSelectedRecord(record);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedRecord) return;
    try {
      await api.delete(`/hr/attendance/${selectedRecord.id}`);
      toast.success('Attendance record deleted');
      fetchAttendance();
    } catch (error) {
      console.error('Delete attendance failed:', error);
      toast.error('Failed to delete attendance record');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (formData: any) => {
    try {
      if (selectedRecord) {
        await api.put(`/hr/attendance/${selectedRecord.id}`, formData);
        toast.success('Attendance log updated');
      } else {
        await api.post('/hr/attendance', formData);
        toast.success('Attendance logged successfully');
      }
      fetchAttendance();
      setIsFormOpen(false);
    } catch (error) {
      
      toast.error('Failed to save attendance');
    }
  };

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: 'employee',
      header: 'Employee',
      cell: ({ row }) => <span className="font-bold text-slate-900 dark:text-white">{row.original.employee}</span>,
    },
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => <span className="text-xs font-mono text-slate-500">{row.original.date}</span>,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const config: any = {
           PRESENT: 'bg-emerald-100 text-emerald-600',
           LATE: 'bg-amber-100 text-amber-600',
           ABSENT: 'bg-rose-100 text-rose-600',
           ON_LEAVE: 'bg-blue-100 text-blue-600',
        };
        return (
          <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${config[row.original.status]}`}>
            {row.original.status.replace('_', ' ')}
          </span>
        );
      },
    },
    {
      accessorKey: 'checkIn',
      header: 'Check In',
      cell: ({ row }) => <span className="text-xs font-mono">{row.original.checkIn}</span>,
    },
    {
      accessorKey: 'checkOut',
      header: 'Check Out',
      cell: ({ row }) => <span className="text-xs font-mono">{row.original.checkOut}</span>,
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
         </div>
       )
    }
  ];

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Time & Attendance" 
        description="Monitor staff punctuality, daily logs, and leave utilization across the organization."
        breadcrumbs={[
          { label: 'Human Resources', href: '/hr' },
          { label: 'Attendance' }
        ]}
        actions={
          <div className="flex items-center gap-2">
             <button onClick={handleExport} className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 hover:text-primary transition-all">
                <Download size={18} />
             </button>
             <button onClick={handleCreate} className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-lg shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all">
                <Plus size={18} /> Log Attendance
             </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
            <h3 className="text-xl font-bold mb-8">Attendance Trend (Current Week)</h3>
            <div className="h-[250px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ATTENDANCE_STATS}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                     <XAxis 
                        dataKey="day" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 11, fontWeight: 700, fill: '#94A3B8' }} 
                     />
                     <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 11, fontWeight: 700, fill: '#94A3B8' }}
                     />
                     <Tooltip 
                        contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)' }}
                     />
                     <Bar dataKey="present" fill="#3B82F6" radius={[10, 10, 0, 0]} barSize={40} />
                     <Bar dataKey="absent" fill="#F43F5E" radius={[10, 10, 0, 0]} barSize={40} />
                  </BarChart>
               </ResponsiveContainer>
            </div>
         </div>

         <div className="space-y-6">
            <div className="bg-slate-50 dark:bg-slate-800/50 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800">
               <h3 className="text-lg font-bold mb-6">Today's Snapshot</h3>
               <div className="space-y-4">
                  {[
                    { label: 'Present', val: '142', icon: CheckCircle2, color: 'text-emerald-500' },
                    { label: 'Late', val: '8', icon: Clock, color: 'text-amber-500' },
                    { label: 'Absent', val: '6', icon: XCircle, color: 'text-rose-500' },
                    { label: 'On Leave', val: '5', icon: AlertCircle, color: 'text-blue-500' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-2xl shadow-sm">
                       <div className="flex items-center gap-3">
                          <item.icon size={18} className={item.color} />
                          <span className="text-sm font-bold text-slate-600 dark:text-slate-400">{item.label}</span>
                       </div>
                       <span className="text-lg font-black font-mono">{item.val}</span>
                    </div>
                  ))}
               </div>
            </div>
         </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl overflow-hidden pb-4">
        <DataTable columns={columns} data={data} />
      </div>

      <AttendanceForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedRecord}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Log?"
        message={`Are you sure you want to delete attendance log for '${selectedRecord?.employee}'?`}
      />
    </div>
  );
}
