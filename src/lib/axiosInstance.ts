/// <reference types="vite/client" />
import axios, { AxiosError } from 'axios';
import { useAuthStore } from '../store/authStore';
import { useContextStore } from '../store/contextStore';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://72.60.28.176:9010/api/v1/',
  timeout: 30000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

/* Request Interceptor */
api.interceptors.request.use((config) => {
  const { token } = useAuthStore.getState();
  const { organization_id, branch_id, warehouse_id } = useContextStore.getState();

  // Add Authorization header
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Add context headers
  if (organization_id) {
    config.headers['X-Organization-Id'] = organization_id.toString();
  }
  if (branch_id) {
    config.headers['X-Branch-Id'] = branch_id.toString();
  }
  if (warehouse_id) {
    config.headers['X-Warehouse-Id'] = warehouse_id.toString();
  }

  return config;
});

/* Response Interceptor */
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    // 401 - Unauthorized
    if (error.response?.status === 401) {
      useAuthStore.getState().clearAuth();
      // Only redirect if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    // 403 - Forbidden
    if (error.response?.status === 403) {
      toast.error('You do not have permission to perform this action');
    }

    // 422 - Validation Error
    if (error.response?.status === 422) {
      const data = error.response.data as any;
      if (data.errors) {
        Object.values(data.errors).forEach((errs: any) => {
          errs.forEach((e: string) => toast.error(e));
        });
      } else {
        toast.error(data.message || 'Validation failed');
      }
    }

    return Promise.reject(error);
  }
);

export default api;
