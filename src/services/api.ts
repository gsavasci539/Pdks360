import axios, { AxiosError, AxiosInstance } from 'axios';
import Constants from 'expo-constants';
import { webStorage } from '@/utils/storage';

const API_BASE_URL = Constants.expoConfig?.extra?.apiBaseUrl || (typeof process !== 'undefined' ? (process as any).env.EXPO_PUBLIC_API_BASE_URL : undefined) || 'https://pdks.bytebridge.com.tr/api';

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
      const token = await webStorage.getItemAsync('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      // Silent fail - token error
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
        const refreshToken = await webStorage.getItemAsync('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/refresh-token`, {
            refreshToken,
          });

          const { token } = response.data;
          await webStorage.setItemAsync('authToken', token);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        await webStorage.deleteItemAsync('authToken');
        await webStorage.deleteItemAsync('refreshToken');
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
    // Fetch stats from multiple endpoints since /dashboard/stats doesn't exist
    try {
      const [employeesResponse, attendanceResponse] = await Promise.all([
        apiClient.get('/employees'),
        apiClient.get('/attendance')
      ]);
      
      const employees = employeesResponse.data || [];
      const attendance = attendanceResponse.data || [];
      
      // Calculate stats from the data
      const employeeCount = Array.isArray(employees) ? employees.length : 0;
      const todayPresent = Array.isArray(attendance) 
        ? attendance.filter((a: any) => a.status === 'Present').length 
        : 0;
      const onLeave = Array.isArray(employees) 
        ? employees.filter((e: any) => e.status === 'On Leave').length 
        : 0;
      const lateArrivals = Array.isArray(attendance)
        ? attendance.filter((a: any) => a.isLate).length
        : 0;
      
      return {
        employeeCount,
        todayPresent,
        onLeave,
        lateArrivals,
      };
    } catch (error) {
      // Silent fail - dashboard stats error
      // Return default values if endpoints fail
      return {
        employeeCount: 0,
        todayPresent: 0,
        onLeave: 0,
        lateArrivals: 0,
      };
    }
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
  getAttendance: async (filter: 'today' | 'week' | 'month' | 'year') => {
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
  create: async (data: any) => {
    const response = await apiClient.post('/rfidcards', data);
    return response.data;
  },
  update: async (cardId: string, data: any) => {
    const response = await apiClient.put(`/rfidcards/${cardId}`, data);
    return response.data;
  },
  delete: async (cardId: string) => {
    const response = await apiClient.delete(`/rfidcards/${cardId}`);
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

// Roles API
export const rolesAPI = {
  getAll: async () => {
    const response = await apiClient.get('/roles');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/roles/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/roles', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/roles/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/roles/${id}`);
    return response.data;
  },
};

// Branches API
export const branchesAPI = {
  getAll: async () => {
    const response = await apiClient.get('/branches');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/branches/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/branches', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/branches/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/branches/${id}`);
    return response.data;
  },
};

// System Settings API
export const systemSettingsAPI = {
  getSettings: async () => {
    const response = await apiClient.get('/system-settings');
    return response.data;
  },
  updateSettings: async (data: any) => {
    const response = await apiClient.post('/system-settings', data);
    return response.data;
  },
};

// System Logs API
export const systemLogsAPI = {
  getAll: async (filter?: string) => {
    const response = await apiClient.get('/system-logs', { params: { filter } });
    return response.data;
  },
};

// Audit Logs API
export const auditLogsAPI = {
  getAll: async (filter?: string) => {
    const response = await apiClient.get('/audit-logs', { params: { filter } });
    return response.data;
  },
};

// Projects API
export const projectsAPI = {
  getAll: async () => {
    const response = await apiClient.get('/projects');
    return response.data;
  },
  getById: async (id: string) => {
    const response = await apiClient.get(`/projects/${id}`);
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/projects', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/projects/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/projects/${id}`);
    return response.data;
  },
};

// Visitors API
export const visitorsAPI = {
  getAll: async () => {
    const response = await apiClient.get('/visitors');
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/visitors', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/visitors/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/visitors/${id}`);
    return response.data;
  },
};

// Salary API
export const salaryAPI = {
  calculate: async (data: { employee_id: string; base_salary: number; overtime_rate: number; overtime_hours?: number }) => {
    const response = await apiClient.post('/calculate-salary', data);
    return response.data;
  },
};

// Overtime Requests API
export const overtimeRequestsAPI = {
  getAll: async () => {
    const response = await apiClient.get('/overtime-requests');
    return response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/overtime-requests', data);
    return response.data;
  },
  updateStatus: async (id: string, status: string) => {
    const response = await apiClient.patch(`/overtime-requests/${id}`, { status });
    return response.data;
  },
};

// Official Holidays API
export const officialHolidaysAPI = {
  getAll: async () => {
    const response = await apiClient.get('/official-holidays');
    return response.data.data || response.data;
  },
  create: async (data: any) => {
    const response = await apiClient.post('/official-holidays', data);
    return response.data;
  },
  update: async (id: string, data: any) => {
    const response = await apiClient.put(`/official-holidays/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await apiClient.delete(`/official-holidays/${id}`);
    return response.data;
  },
  getAutoHolidays: async (year: number) => {
    const response = await apiClient.get(`/auto-holidays/${year}`);
    return response.data.data || response.data;
  },
};

// Attendance Entry/Exit API
export const attendanceEntryAPI = {
  getAttendance: async () => {
    const response = await apiClient.get('/attendance');
    return response.data;
  },
  entry: async (data: { employeeId: string; latitude?: number; longitude?: number }) => {
    const response = await apiClient.post('/attendance/entry', data);
    return response.data;
  },
  exit: async (data: { employeeId: string; latitude?: number; longitude?: number }) => {
    const response = await apiClient.post('/attendance/exit', data);
    return response.data;
  },
};

export default apiClient;
