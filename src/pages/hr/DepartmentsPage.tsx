import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { Briefcase, Users, Layers, MoreVertical, Plus, Edit2, Trash2 } from 'lucide-react';
import { DepartmentForm } from '../../components/modules/hr/DepartmentForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function DepartmentsPage() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<any>(undefined);

  const fetchDepartments = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/hr/departments');
      setDepartments(response.data.data || response.data);
    } catch (error) {
       console.error('Failed to fetch departments:', error);
       toast.error('Failed to load departments');
    } finally {
       setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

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

  const confirmDelete = async () => {
    if (!selectedDept) return;
    try {
      await api.delete(`/hr/departments/${selectedDept.id}`);
      toast.success('Department removed successfully');
      fetchDepartments();
    } catch (error) {
      console.error('Delete department failed:', error);
      toast.error('Failed to remove department');
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedDept) {
        await api.put(`/hr/departments/${selectedDept.id}`, data);
        toast.success('Department updated successfully');
      } else {
        await api.post('/hr/departments', data);
        toast.success('Department created successfully');
      }
      fetchDepartments();
      setIsFormOpen(false);
    } catch (error) {
      
      toast.error('Failed to save department');
    }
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
          const actualMembers = dept.members || 0;
          const color = dept.color || 'bg-slate-900';
          const iconColor = dept.iconColor || 'text-white';
          return (
          <div 
            key={dept.id} 
            onClick={() => navigate(`/hr/employees?department=${encodeURIComponent(dept.name)}`)}
            className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-8 shadow-sm group hover:border-primary/20 transition-all relative overflow-hidden cursor-pointer"
          >
             <div className="relative z-10">
                <div className="flex items-center justify-between mb-8">
                   <div className={`w-14 h-14 rounded-2xl ${color} ${iconColor} flex items-center justify-center shadow-lg`}>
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
             <div className={`absolute top-0 right-0 w-32 h-32 ${color} opacity-[0.03] rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:opacity-10 transition-opacity`} />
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
