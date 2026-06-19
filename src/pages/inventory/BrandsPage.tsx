import React, { useState, useEffect } from 'react';
import api from '../../lib/axiosInstance';
import { PageHeader } from '../../components/ui/PageHeader';
import { DataTable } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { BrandForm } from '../../components/modules/inventory/BrandForm';
import { ConfirmModal } from '../../components/ui/ConfirmModal';
import { Edit2, Trash2, Plus } from 'lucide-react';
import { ColumnDef } from '@tanstack/react-table';
import toast from 'react-hot-toast';

interface Brand {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<Brand | undefined>(undefined);

  const fetchBrands = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/brands');
      setBrands(response.data.data || response.data || []);
    } catch (error) {
      console.error('Failed to fetch brands:', error);
      toast.error('Failed to load brands');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleCreate = () => {
    setSelectedBrand(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (brand: Brand) => {
    setSelectedBrand(brand);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (data: any) => {
    try {
      if (selectedBrand) {
        await api.put(`/brands/${selectedBrand.id}`, data);
        toast.success('Brand details updated');
      } else {
        await api.post('/brands', data);
        toast.success('Brand added successfully');
      }
      setIsFormOpen(false);
      fetchBrands();
    } catch (error: any) {
      
      if (error.response?.data?.errors) {
        const errorMessages = Object.values(error.response.data.errors).flat().join(', ');
        toast.error(errorMessages || 'Failed to save brand');
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to save brand. Please check constraints.');
      }
    }
  };

  const handleDeleteTrigger = (brand: Brand) => {
    setSelectedBrand(brand);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedBrand) return;
    try {
      await api.delete(`/brands/${selectedBrand.id}`);
      toast.success('Brand removed from catalog');
      fetchBrands();
    } catch (error: any) {
       
       if (error.response?.data?.errors) {
         const errorMessages = Object.values(error.response.data.errors).flat().join(', ');
         toast.error(errorMessages || 'Failed to remove brand');
       } else if (error.response?.data?.message) {
         toast.error(error.response.data.message);
       } else {
         toast.error('Failed to remove brand. Constrained records might exist.');
       }
    } finally {
      setIsDeleteOpen(false);
    }
  };

  const columns: ColumnDef<Brand>[] = [
    {
      accessorKey: 'name',
      header: 'Manufacturer / Brand',
      cell: ({ row }) => (
        <div className="font-bold text-slate-900 dark:text-white">{row.original.name}</div>
      ),
    },
    {
      accessorKey: 'slug',
      header: 'Slug',
      cell: ({ row }) => (
        <div className="text-slate-500 font-mono text-xs">{row.original.slug}</div>
      ),
    },
    {
      accessorKey: 'is_active',
      header: 'Status',
      cell: ({ row }) => {
        return <StatusBadge status={row.original.is_active !== false} />;
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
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
        title="Inventory Brands" 
        description="Maintain manufacturer profiles and brand associations for your product catalog."
        breadcrumbs={[
          { label: 'Inventory', href: '/inventory' },
          { label: 'Brands' }
        ]}
        actions={
          <button 
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-slate-100 dark:text-slate-900 text-white rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} /> Add New Brand
          </button>
        }
      />

      <DataTable 
        columns={columns} 
        data={brands} 
      />

      <BrandForm 
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        initialData={selectedBrand}
        onSubmit={handleFormSubmit}
      />

      <ConfirmModal 
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        title="Remove Brand?"
        message={`Are you sure you want to remove '${selectedBrand?.name}'? This will disconnect it from all catalog items.`}
        confirmText="Confirm"
        variant="danger"
      />
    </div>
  );
}
