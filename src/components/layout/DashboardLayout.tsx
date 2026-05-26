import React, { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { ModuleSwitcher } from './ModuleSwitcher';
import { motion, AnimatePresence } from 'motion/react';

export function DashboardLayout() {
  const { token } = useAuthStore();
  const { setActiveModule } = useUIStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  // Sync active module with current path
  useEffect(() => {
    const segments = location.pathname.split('/');
    if (segments[1]) {
      setActiveModule(segments[1]);
    } else {
      setActiveModule('dashboard');
    }
  }, [location.pathname, setActiveModule]);

  if (!token) return null;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <ModuleSwitcher />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 lg:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-[1600px] mx-auto w-full"
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
