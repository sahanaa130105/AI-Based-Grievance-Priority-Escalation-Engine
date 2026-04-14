import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

// Attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const registerUser = (data) => API.post('/auth/register', data);
export const loginUser = (data) => API.post('/auth/login', data);
export const loginAdmin = (data) => API.post('/auth/admin/login', data);
export const getMe = () => API.get('/auth/me');

// Grievances
export const submitGrievance = (formData) =>
  API.post('/grievances', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const getMyGrievances = (params) => API.get('/grievances/my', { params });
export const getGrievance = (id) => API.get(`/grievances/${id}`);
export const trackGrievance = (id) => API.get(`/grievances/track/${id}`);
export const getAllGrievances = (params) => API.get('/grievances', { params });
export const getEscalatedGrievances = (params) => API.get('/grievances/escalated', { params });
export const updateStatus = (id, data) => API.put(`/grievances/${id}/status`, data);
export const addRemark = (id, data) => API.post(`/grievances/${id}/remarks`, data);
export const assignGrievance = (id, data) => API.put(`/grievances/${id}/assign`, data);

// Analytics
export const getOverview = () => API.get('/analytics/overview');
export const getCategoryAnalytics = () => API.get('/analytics/category');
export const getPriorityAnalytics = () => API.get('/analytics/priority');
export const getDepartmentAnalytics = () => API.get('/analytics/department');
export const getStatusAnalytics = () => API.get('/analytics/status');
export const getMonthlyTrends = () => API.get('/analytics/monthly');
export const getRecentActivity = () => API.get('/analytics/recent-activity');
export const getSentimentAnalytics = () => API.get('/analytics/sentiment');

export default API;
