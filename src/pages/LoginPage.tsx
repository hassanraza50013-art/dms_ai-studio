import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Eye, EyeOff, Lock, Mail, Loader2, Warehouse } from 'lucide-react';
import toast from 'react-hot-toast';

import api from '../lib/axiosInstance';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'naveed@gmail.com',
      password: 'password',
    }
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', {
        email: data.email,
        password: data.password,
      });

      const { user, token, abilities } = response.data.data ? response.data.data : response.data;
      
      let extractedAbilities = abilities;
      if (!extractedAbilities && user?.active_assignments) {
        const roles = new Set<string>();
        const permissions = new Set<string>();
        user.active_assignments.forEach((a: any) => {
          if (a.role) roles.add(a.role);
          if (Array.isArray(a.permissions)) {
            a.permissions.forEach((p: string) => permissions.add(p));
          }
        });
        extractedAbilities = { roles: Array.from(roles), permissions: Array.from(permissions) };
      }

      setAuth(token, user, extractedAbilities || { roles: [], permissions: [] });
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Login failed:', error);
      toast.error('Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-slate-950 font-sans">
      {/* Left: Branding/Illustration */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] border border-white rounded-full"></div>
          <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] border border-white rounded-full"></div>
        </div>
        
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center font-bold text-2xl">D</div>
          <h1 className="text-2xl font-bold tracking-tight">DMS Admin</h1>
        </div>

        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-5xl font-bold leading-tight mb-6">
              Modern Distribution <br /> 
              <span className="text-primary italic">Intelligence.</span>
            </h2>
            <p className="text-slate-400 text-lg max-w-md">
              Enterprise-grade management system designed for transparency, 
              speed, and precision in your supply chain.
            </p>
          </motion.div>
        </div>

        <div className="relative z-10 text-slate-500 text-sm flex items-center gap-6">
          <span>&copy; 2026 DMS Admin</span>
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
        </div>
      </div>

      {/* Right: Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 md:p-16 bg-slate-50 dark:bg-slate-950">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <div className="mb-10 text-center lg:text-left">
            <h3 className="text-4xl font-black mb-3 tracking-tight text-slate-900 dark:text-white">Sign In</h3>
            <p className="text-slate-500 dark:text-slate-400 font-medium tracking-tight">Access your ecosystem dashboard and manage Intelligence.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 ml-1">Authentication Mail</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                <input 
                  {...register('email')}
                  type="email" 
                  autoComplete="email"
                  className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 font-medium text-slate-900 dark:text-white shadow-sm"
                  placeholder="name@company.com"
                />
              </div>
              {errors.email && <p className="text-[10px] font-bold text-danger mt-1 uppercase tracking-wider ml-1">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">Security Key</label>
                <a href="#" className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">Recovery</a>
              </div>
              <div className="relative group">
                <Lock className="absolute left-4 top-3.5 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                <input 
                  {...register('password')}
                  type={showPassword ? "text" : "password"} 
                  autoComplete="current-password"
                  className="w-full pl-12 pr-14 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-600 font-medium text-slate-900 dark:text-white shadow-sm"
                  placeholder="••••••••"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && <p className="text-[10px] font-bold text-danger mt-1 uppercase tracking-wider ml-1">{errors.password.message}</p>}
            </div>

            <div className="flex items-center gap-2">
              <input 
                {...register('rememberMe')}
                id="remember" 
                type="checkbox" 
                className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary"
              />
              <label htmlFor="remember" className="text-sm text-slate-600 dark:text-slate-400">Keep me signed in</label>
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-primary hover:bg-primary-dark text-white py-3 rounded-lg font-bold shadow-lg shadow-primary/20 transform active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Access Dashboard</span>
              )}
            </button>
          </form>

          <div className="mt-10 pt-10 border-t border-slate-100 dark:border-slate-900 text-center">
            <p className="text-sm text-slate-500">
              Don't have an account? <a href="#" className="text-primary font-semibold hover:underline">Contact System Administrator</a>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
