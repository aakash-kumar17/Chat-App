import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Service
export const authService = {
  register: async (username, email, password) => {
    try {
      const response = await api.post('/auth/register', {
        username,
        email,
        password
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', {
        email,
        password
      });
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
        localStorage.setItem('currentUser', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
      localStorage.removeItem('authToken');
      localStorage.removeItem('currentUser');
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('currentUser');
    return user ? JSON.parse(user) : null;
  },

  getToken: () => {
    return localStorage.getItem('authToken');
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('authToken');
  }
};

// User Service
export const userService = {
  getAllUsers: async () => {
    try {
      const response = await api.get('/users');
      return response.data.users;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getCurrentUserInfo: async () => {
    try {
      const response = await api.get('/users/me');
      return response.data.user;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

// Message Service
export const messageService = {
  sendMessage: async (receiverId, message) => {
    try {
      const response = await api.post('/messages', {
        receiverId,
        message
      });
      return response.data.message;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  },

  getChatHistory: async (userId) => {
    try {
      const response = await api.get(`/messages/${userId}`);
      return response.data.messages;
    } catch (error) {
      throw error.response?.data || error.message;
    }
  }
};

export default api;
