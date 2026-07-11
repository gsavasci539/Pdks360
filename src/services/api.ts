import axios, { AxiosError, AxiosInstance } from 'axios';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

const API_BASE_URL = Constants.expoConfig?.extra?.apiBaseUrl || (typeof process !== 'undefined' ? (process as any).env.EXPO_PUBLIC_API_BASE_URL : undefined) || 'http://89.252.184.134:5001';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config: any) => {
    try {
      const token = await SecureStore.getItemAsync('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error getting token from secure store:', error);
    }
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response: any) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Try to refresh token
        const refreshToken = await SecureStore.getItemAsync('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/refresh-token`, {
            refreshToken,
          });
          
          const { token } = response.data;
          await SecureStore.setItemAsync('authToken', token);
          
          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        await SecureStore.deleteItemAsync('authToken');
        await SecureStore.deleteItemAsync('refreshToken');
        // In a real app, you'd navigate to login here
      }
    }

    return Promise.reject(error);
  }
);

// Login API
export const loginAPI = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post('/login', { email, password });
    return response.data;
  },
  register: async (data: any) => {
    const response = await apiClient.post('/register', data);
    return response.data;
  },
  forgotPassword: async (email: string) => {
    const response = await apiClient.post('/forgot-password', { email });
    return response.data;
  },
  resetPassword: async (token: string, password: string) => {
    const response = await apiClient.post('/reset-password', { token, password });
    return response.data;
  },
};

// Profile API
export const profileAPI = {
  getProfile: async () => {
    const response = await apiClient.get('/employee/profile');
    return response.data;
  },
  updateProfile: async (data: any) => {
    const response = await apiClient.put('/employee/profile', data);
    return response.data;
  },
  changePassword: async (data: { currentPassword: string; newPassword: string }) => {
    const response = await apiClient.put('/employee/change-password', data);
    return response.data;
  },
  uploadProfileImage: async (imageUri: string) => {
    const formData = new (global as any).FormData();
    formData.append('image', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'profile.jpg',
    } as any);
    
    const response = await apiClient.post('/employee/profile-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

// Dashboard API
export const dashboardAPI = {
  getStats: async () => {
    const response = await apiClient.get('/dashboard/stats');
    return response.data;
  },
};

// Employees API
export const employeesAPI = {
  getAll: async () => {
    const response = await apiClient.get('/employees');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/employees/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/employees', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/employees/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/employees/${id}`);
    return response.data;
  },
};

// Departments API
export const departmentsAPI = {
  getAll: async () => {
    const response = await apiClient.get('/departments');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/departments/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/departments', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/departments/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/departments/${id}`);
    return response.data;
  },
};

// Attendance API
export const attendanceAPI = {
  getAttendance: async (filter: 'today' | 'week' | 'month') => {
    const response = await apiClient.get('/attendance', { params: { filter } });
    return response.data;
  },
  checkIn: async (data: { latitude: number; longitude: number; employeeId: string }) => {
    const response = await apiClient.post('/attendance/check-in', data);
    return response.data;
  },
  checkOut: async (data: { latitude: number; longitude: number; employeeId: string }) => {
    const response = await apiClient.post('/attendance/check-out', data);
    return response.data;
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/attendance/${id}`);
    return response.data;
  },
};

// Leave Requests API
export const leaveRequestsAPI = {
  getAll: async () => {
    const response = await apiClient.get('/leave-requests');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/leave-requests/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/leave-requests', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/leave-requests/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/leave-requests/${id}`);
    return response.data;
  },
  approve: async (id: string) => {
    const response = await apiClient.put(`/leave-requests/${id}/approve`);
    return response.data;
  },
  reject: async (id: string, reason: string) => {
    const response = await apiClient.put(`/leave-requests/${id}/reject`, { reason });
    return response.data;
  },
};

// Leave Types API
export const leaveTypesAPI = {
  getAll: async () => {
    const response = await apiClient.get('/leave-types');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/leave-types/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/leave-types', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/leave-types/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/leave-types/${id}`);
    return response.data;
  },
};

// Generic API export for custom endpoints
export const api = {
  get: async (url: string, config?: any) => {
    const response = await apiClient.get(url, config);
    return response.data;
  },
  post: async (url: string, data?: any, config?: any) => {
    const response = await apiClient.post(url, data, config);
    return response.data;
  },
  put: async (url: string, data?: any, config?: any) => {
    const response = await apiClient.put(url, data, config);
    return response.data;
  },
  delete: async (url: string, config?: any) => {
    const response = await apiClient.delete(url, config);
    return response.data;
  },
};

// Shifts API
export const shiftsAPI = {
  getAll: async () => {
    const response = await apiClient.get('/shifts');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/shifts/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/shifts', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/shifts/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/shifts/${id}`);
    return response.data;
  },
};

// Reports API
export const reportsAPI = {
  getAttendanceReport: async (params: { startDate: string; endDate: string }) => {
    const response = await apiClient.get('/reports/attendance', { params });
    return response.data;
  },
  getLeaveReport: async (params: { startDate: string; endDate: string }) => {
    const response = await apiClient.get('/reports/leave', { params });
    return response.data;
  },
  getOvertimeReport: async (params: { startDate: string; endDate: string }) => {
    const response = await apiClient.get('/reports/overtime', { params });
    return response.data;
  },
  exportToExcel: async (reportType: string, params: any) => {
    const response = await apiClient.get(`/reports/${reportType}/export`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
  exportToPDF: async (reportType: string, params: any) => {
    const response = await apiClient.get(`/reports/${reportType}/pdf`, {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
};

// Notifications API
export const notificationsAPI = {
  getAll: async () => {
    const response = await apiClient.get('/notifications');
    return response.data;
  },
  markAsRead: async (id: string) => {
    const response = await apiClient.put(`/notifications/${id}/read`);
    return response.data;
  },
  markAllAsRead: async () => {
    const response = await apiClient.put('/notifications/read-all');
    return response.data;
  },
};

// RFID Cards API
export const rfidCardsAPI = {
  getAll: async () => {
    const response = await apiClient.get('/rfidcards');
    return response.data;
  },
  assignToEmployee: async (cardId: string, employeeId: string) => {
    const response = await apiClient.put(`/rfidcards/${cardId}/assign`, { employeeId });
    return response.data;
  },
  unassignFromEmployee: async (cardId: string) => {
    const response = await apiClient.put(`/rfidcards/${cardId}/unassign`);
    return response.data;
  },
};

export default apiClient;
