import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Branch {
  id: number;
  name: string;
  code: string;
  organization_id: number;
  organization_name: string;
  contact_number: string;
  address: string;
  warehouses_count: number;
  is_active: boolean;
}

export interface Organization {
  id: number;
  name: string;
  short_name: string;
  registration_number: string;
  website: string;
  branches_count: number;
  is_active: boolean;
}

export interface WarehouseEntity {
  id: number;
  name: string;
  code: string;
  branch_id: number | string;
  branch_name: string;
  address: string;
  capacity_used: number;
  is_active: boolean;
}

interface CoreState {
  organizations: Organization[];
  branches: Branch[];
  warehouses: WarehouseEntity[];
  setOrganizations: (orgs: Organization[]) => void;
  setBranches: (branches: Branch[]) => void;
  setWarehouses: (warehouses: WarehouseEntity[]) => void;
  addBranch: (branch: Branch) => void;
  updateBranch: (branch: Branch) => void;
  deleteBranch: (id: number) => void;
  addOrganization: (org: Organization) => void;
  updateOrganization: (org: Organization) => void;
  deleteOrganization: (id: number) => void;
  addWarehouse: (warehouse: WarehouseEntity) => void;
  updateWarehouse: (warehouse: WarehouseEntity) => void;
  deleteWarehouse: (id: number) => void;
}

const INITIAL_ORGS: Organization[] = [
  { id: 1, name: 'Acme Distribution Network', short_name: 'ACME', registration_number: 'REG-1001-XYZ', website: 'https://acme-dist.com', branches_count: 5, is_active: true },
  { id: 2, name: 'Global Logistics Solutions', short_name: 'GLS', registration_number: 'REG-2005-ABC', website: 'https://globallogistics.io', branches_count: 12, is_active: true },
  { id: 3, name: 'Metro Supply Chain', short_name: 'METRO', registration_number: 'REG-3344-DEF', website: 'https://metrosupply.pk', branches_count: 3, is_active: false },
];

const INITIAL_BRANCHES: Branch[] = [
  { id: 1, name: 'Islamabad Logistics Hub', code: 'ISB-01', organization_id: 1, organization_name: 'Acme Distribution Network', contact_number: '+92 51 1234567', address: 'Plot 4, Sector I-9, Islamabad', warehouses_count: 3, is_active: true },
  { id: 2, name: 'Lahore Distribution Center', code: 'LHR-02', organization_id: 1, organization_name: 'Acme Distribution Network', contact_number: '+92 42 7654321', address: 'Ferozepur Road, Lahore', warehouses_count: 2, is_active: true },
  { id: 3, name: 'Karachi Port Facility', code: 'KHI-01', organization_id: 2, organization_name: 'Global Logistics Solutions', contact_number: '+92 21 3334445', address: 'Near Port Qasim, Karachi', warehouses_count: 5, is_active: true },
];

const INITIAL_WAREHOUSES: WarehouseEntity[] = [
  { id: 1, name: 'Cold Storage A', code: 'WH-CS-01', branch_id: '1', branch_name: 'Islamabad Logistics Hub', address: 'Plot 4, Sector I-9, Islamabad', capacity_used: 75, is_active: true },
  { id: 2, name: 'General Merchandise B', code: 'WH-GM-02', branch_id: '1', branch_name: 'Islamabad Logistics Hub', address: 'Sector I-9/3, Islamabad', capacity_used: 40, is_active: true },
  { id: 3, name: 'Bulk Distribution Hub', code: 'WH-BD-01', branch_id: '2', branch_name: 'Lahore Distribution Center', address: 'Ferozepur Road, Lahore', capacity_used: 90, is_active: true },
];

export const useCoreStore = create<CoreState>()(
  persist(
    (set) => ({
      organizations: INITIAL_ORGS,
      branches: INITIAL_BRANCHES,
      warehouses: INITIAL_WAREHOUSES,
      setOrganizations: (organizations) => set({ organizations }),
      setBranches: (branches) => set({ branches }),
      setWarehouses: (warehouses) => set({ warehouses }),
      addBranch: (branch) => set((state) => ({ branches: [branch, ...state.branches] })),
      updateBranch: (branch) => set((state) => ({ branches: state.branches.map((b) => b.id === branch.id ? branch : b) })),
      deleteBranch: (id) => set((state) => ({ branches: state.branches.filter((b) => b.id !== id) })),
      addOrganization: (org) => set((state) => ({ organizations: [org, ...state.organizations] })),
      updateOrganization: (org) => set((state) => ({ organizations: state.organizations.map((o) => o.id === org.id ? org : o) })),
      deleteOrganization: (id) => set((state) => ({ organizations: state.organizations.filter((o) => o.id !== id) })),
      addWarehouse: (warehouse) => set((state) => ({ warehouses: [warehouse, ...state.warehouses] })),
      updateWarehouse: (warehouse) => set((state) => ({ warehouses: state.warehouses.map((w) => w.id === warehouse.id ? warehouse : w) })),
      deleteWarehouse: (id) => set((state) => ({ warehouses: state.warehouses.filter((w) => w.id !== id) })),
    }),
    {
      name: 'core-storage',
    }
  )
);
