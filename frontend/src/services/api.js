import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// Auth APIs
export const authAPI = {
  registerUser: (data) => api.post('/auth/user/register', data),
  loginUser: (data) => api.post('/auth/user/login', data),
  registerStore: (data) => api.post('/auth/store/register', data),
  loginStore: (data) => api.post('/auth/store/login', data),
};

// Medicine APIs
export const medicineAPI = {
  search: (q) => api.get(`/medicines/search?q=${encodeURIComponent(q)}`),
  popular: () => api.get('/medicines/popular'),
};

// Request APIs
export const requestAPI = {
  create: (data) => api.post('/requests', data),
  respond: (id, data) => api.post(`/requests/${id}/respond`, data),
  getHistory: () => api.get('/requests/history'),
  getStoreHistory: () => api.get('/requests/store-history'),
  getById: (id) => api.get(`/requests/${id}`),
  selectStore: (id, storeId) => api.post(`/requests/${id}/select`, { storeId }),
};

// Store APIs
export const storeAPI = {
  nearby: (lat, lng, radius = 5000) => api.get(`/stores/nearby?lat=${lat}&lng=${lng}&radius=${radius}`),
  getProfile: () => api.get('/stores/profile'),
  updateProfile: (data) => api.put('/stores/profile', data),
};

// Analytics APIs
export const analyticsAPI = {
  storeAnalytics: () => api.get('/analytics/store'),
};

// Demo mode - simulate API responses when backend is not available
export const demoMode = {
  mockStores: [
    { id: '1', name: 'Apollo Pharmacy', address: '123, MG Road', phone: '+91 9876543210', distance: 450, isOnline: true, rating: { average: 4.5, count: 120 } },
    { id: '2', name: 'MedPlus Health', address: '45, Koramangala', phone: '+91 9876543211', distance: 820, isOnline: true, rating: { average: 4.2, count: 98 } },
    { id: '3', name: 'Wellness Forever', address: '78, Indiranagar', phone: '+91 9876543212', distance: 1200, isOnline: false, rating: { average: 4.0, count: 67 } },
    { id: '4', name: 'Netmeds Store', address: '12, HSR Layout', phone: '+91 9876543213', distance: 1850, isOnline: true, rating: { average: 4.7, count: 203 } },
    { id: '5', name: 'GenericsMed', address: '90, Bellandur', phone: '+91 9876543214', distance: 2400, isOnline: true, rating: { average: 3.9, count: 45 } },
  ],
};

export default api;
