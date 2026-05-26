import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Briefcase, Users, Layers, MoreVertical, Plus, Edit2, Trash2 } from 'lucide-react';
import { DepartmentForm } from '../../components/modules/hr/DepartmentForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { EMPLOYEES } from './EmployeesPage';

const INITIAL_DEPARTMENTS = [
  { id: 1, name: 'Executive', head: 'Hassan Raza', members: 5, color: 'bg-slate-900', iconColor: 'text-white' },
  { id: 2, name: 'Operations', head: 'Ahmed Khan', members: 42, color: 'bg-blue-500', iconColor: 'text-blue-100' },
  { id: 3, name: 'Distribution', head: 'Sara Williams', members: 28, color: 'bg-emerald-500', iconColor: 'text-emerald-100' },
  { id: 4, name: 'Finance', head: 'Farhan Zaidi', members: 12, color: 'bg-teal-500', iconColor: 'text-teal-100' },
  { id: 5, name: 'Procurement', head: 'John Doe', members: 15, color: 'bg-orange-500', iconColor: 'text-orange-100' },
  { id: 6, name: 'human Resources', head: 'Maria S.', members: 8, color: 'bg-pink-500', iconColor: 'text-pink-100' },
];

export default function DepartmentsPage() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<any>(undefined);

  const handleCreate = () => {
    setSelectedDept(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (dept: any) => {
    setSelectedDept(dept);
    setIsFormOpen(true);
  };

  const handleDeleteTrigger = (dept: any) => {
    setSelectedDept(dept);
    setIsDeleteOpen(true);
  };

  const confirmDelete = () => {
    setDepartments(prev => prev.filter(d => d.id !== selectedDept?.id));
    toast.success('Department removed successfully');
    setIsDeleteOpen(false);
  };

  const handleFormSubmit = (data: any) => {
    if (selectedDept) {
      setDepartments(prev => prev.map(d => d.id === selectedDept.id ? { ...d, ...data } : d));
      toast.success('Department updated successfully');
    } else {
      const colors = ['bg-indigo-500', 'bg-violet-500', 'bg-fuchsia-500', 'bg-rose-500'];
      const iconColors = ['text-indigo-100', 'text-violet-100', 'text-fuchsia-100', 'text-rose-100'];
      const r = Math.floor(Math.random() * colors.length);
      const newDept = {
        ...data,
        id: Math.max(0, ...departments.map(d => d.id)) + 1,
        color: colors[r],
        iconColor: iconColors[r]
      };
      setDepartments(prev => [...prev, newDept]);
      toast.success('Department created successfully');
    }
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Departments" 
        description="Structural hierarchy and business unit resource allocation management."
        breadcrumbs={[
          { label: 'Human Resources', href: '/hr' },
          { label: 'Departments' }
        ]}
        actions={
          <button onClick={handleCreate} className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-2xl text-sm font-black shadow-lg shadow-slate-900/20 hover:scale-105 active:scale-95 transition-all">
            <Plus size={18} /> New Department
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => {
          const actualMembers = EMPLOYEES.filter(e => e.department.toLowerCase() === dept.name.toLowerCase()).length;
          return (
          <div 
            key={dept.id} 
            onClick={() => navigate(`/hr/employees?department=${encodeURIComponent(dept.name)}`)}
            className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8 shadow-sm group hover:border-primary/20 transition-all relative overflow-hidden cursor-pointer"
          >
             <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                   <div className={`w-14 h-14 rounded-2xl ${dept.color} ${dept.iconColor} flex items-center justify-center shadow-lg`}>
                      <Briefcase size={28} />
                   </div>
                   <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={(e) => { e.stopPropagation(); handleEdit(dept); }} className="p-2 text-slate-400 hover:text-primary transition-colors bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                         <Edit2 size={16} />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleDeleteTrigger(dept); }} className="p-2 text-slate-400 hover:text-rose-500 transition-colors bg-white dark:bg-slate-800 rounded-lg shadow-sm">
                         <Trash2 size={16} />
                      </button>
                   </div>
                </div>

                <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-1">{dept.name}</h3>
                <div className="flex items-center gap-2 mb-8">
                   <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Led by</div>
                   <div className="text-[10px] font-black text-primary uppercase">{dept.head}</div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                   <div className="flex items-center gap-2">
                       <Users size={16} className="text-slate-400" />
                       <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{actualMembers} Members</span>
                   </div>
                   <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 flex items-center justify-center text-[10px] font-black text-slate-400 group-hover:bg-primary group-hover:text-white transition-colors">
                      →
                   </div>
                </div>
             </div>

             {/* Background Decoration */}
             <div className={`absolute top-0 right-0 w-32 h-32 ${dept.color} opacity-[0.03] rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:opacity-10 transition-opacity`} />
          </div>
        )})}
      </div>

      <DepartmentForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedDept}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Department?"
        message={`Are you sure you want to delete '${selectedDept?.name}'?`}
      />
    </div>
  );
}
