import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface OrgProfileState {
  profile: {
    name: string;
    legal_name: string;
    email: string;
    phone: string;
    website: string;
    tax_number: string;
    address: string;
    currency: string;
    time_zone: string;
  };
  setProfile: (profile: Partial<OrgProfileState['profile']>) => void;
}

export const useOrgProfileStore = create<OrgProfileState>()(
  persist(
    (set) => ({
      profile: {
        name: 'Visionary ERP Solutions',
        legal_name: 'Visionary Tech (Pvt) Ltd',
        email: 'ops@visionary.io',
        phone: '+92 300 1234567',
        website: 'https://visionary.io',
        tax_number: 'NTN-8877665-2',
        address: 'Suite 402, Business Plaza, Karachi, Pakistan',
        currency: 'PKR',
        time_zone: 'UTC+5'
      },
      setProfile: (newProfile) => set((state) => ({ profile: { ...state.profile, ...newProfile } })),
    }),
    {
      name: 'org-profile-storage',
    }
  )
);
