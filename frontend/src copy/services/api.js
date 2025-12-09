import axios from 'axios';
import { API_BASE_URL } from '../types/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTH API
// ============================================

export const authAPI = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (email, password, name) => {
    const response = await api.post('/auth/register', { email, password, name });
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },
};

// ============================================
// PRODUCTS API
// ============================================

export const productsAPI = {
  getAll: async (category) => {
    const params = category ? { category } : {};
    const response = await api.get('/products', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  create: async (productData) => {
    const response = await api.post('/products', productData);
    return response.data;
  },

  update: async (id, productData) => {
    const response = await api.put(`/products/${id}`, productData);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },
};

// ============================================
// DESIGNS API
// ============================================

export const designsAPI = {
  create: async (designData) => {
    const response = await api.post('/designs', designData);
    return response.data;
  },

  getMyDesigns: async () => {
    const response = await api.get('/designs/user/me');
    return response.data;
  },

  getPending: async () => {
    const response = await api.get('/designs/pending');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/designs/${id}`);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/designs/${id}`);
    return response.data;
  },
};

// ============================================
// REVIEWS API
// ============================================

export const reviewsAPI = {
  approve: async (designId, comment) => {
    const response = await api.post(`/reviews/${designId}/approve`, { comment });
    return response.data;
  },

  reject: async (designId, comment) => {
    const response = await api.post(`/reviews/${designId}/reject`, { comment });
    return response.data;
  },
};

// ============================================
// TECHNICAL SHEET API
// ============================================

export const technicalSheetAPI = {
  getByDesignId: async (designId) => {
    const response = await api.get(`/technical-sheets/${designId}`);
    return response.data;
  },
};

// ============================================
// UPLOAD API
// ============================================

export const uploadAPI = {
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

// ============================================
// ORDERS API
// ============================================

export const ordersAPI = {
  create: async (orderData) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },

  getMyOrders: async () => {
    const response = await api.get('/orders/user/me');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  getAll: async (status) => {
    const params = status ? { status } : {};
    const response = await api.get('/orders/all', { params });
    return response.data;
  },

  getPending: async () => {
    const response = await api.get('/orders/pending/all');
    return response.data;
  },

  updateStatus: async (id, statusData) => {
    const response = await api.patch(`/orders/${id}/status`, statusData);
    return response.data;
  },

  cancel: async (id) => {
    const response = await api.patch(`/orders/${id}/cancel`, {});
    return response.data;
  },
};

export default api;
