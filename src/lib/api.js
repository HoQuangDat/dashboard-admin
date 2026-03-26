import axios from 'axios';
import { mockData } from './mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true' || true; // Set default true for Vercel show

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

// Mock Interceptor
api.interceptors.request.use(async (config) => {
  if (USE_MOCK) {
    // Artificial delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const url = config.url;
    const method = config.method;

    // Handle Mock Responses
    let responseData = { success: true, data: [] };

    if (url.includes('/auth/login')) {
      responseData = mockData.auth.login(config.data.email);
    } else if (url.includes('/dashboard/stats')) {
      responseData = { success: true, data: mockData.dashboard.stats };
    } else if (url.includes('/students')) {
      responseData = { success: true, data: mockData.students.list, pagination: mockData.students.pagination };
    } else if (url.includes('/classes')) {
      responseData = { success: true, data: mockData.classes.list, pagination: mockData.classes.pagination };
    } else if (url.includes('/teachers')) {
      responseData = { success: true, data: mockData.teachers.list, pagination: mockData.teachers.pagination };
    } else if (url.includes('/payments/monthly-revenue')) {
      responseData = { success: true, data: mockData.payments.monthlyRevenue };
    } else if (url.includes('/payments')) {
      responseData = { success: true, data: mockData.payments.list, summary: mockData.payments.summary, pagination: mockData.payments.pagination };
    } else if (url.includes('/notifications')) {
      responseData = { success: true, data: mockData.notifications.list, unreadCount: mockData.notifications.unreadCount };
    } else if (url.includes('/auth/me')) {
       const user = JSON.parse(localStorage.getItem('user'));
       responseData = { success: true, user: user || mockData.auth.login('admin@center.vn').user };
    }

    // Throw a "cancel" error with the response to short-circuit axios
    return Promise.reject({
      config,
      response: {
        data: responseData,
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      },
      isMock: true
    });
  }
  
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — handle 401 and Mock short-circuit
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // If it's a mock response, return it as success
    if (err.isMock) return err.response;

    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
