/**
 * AI TravelMate - API Service Layer
 * Cung cấp kết nối REST API với cơ chế xử lý lỗi và demo adapter nhất quán
 */

const API = {
  BASE_URL: '/api/v1',
  ALT_BASE_URL: '/api',

  // Utility to handle fetch with fallback
  async request(endpoint, options = {}) {
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    const token = this.auth.getToken();
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers
      }
    };

    try {
      let response = await fetch(`${this.BASE_URL}${endpoint}`, config);
      
      // If 404, retry with alternative base URL
      if (!response.ok && response.status === 404 && this.BASE_URL !== this.ALT_BASE_URL) {
        response = await fetch(`${this.ALT_BASE_URL}${endpoint}`, config);
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || data.message || `Lỗi HTTP: ${response.status}`);
      }
      return data;
    } catch (err) {
      console.warn(`API call failed for ${endpoint}:`, err.message);
      throw err;
    }
  },

  // Auth module
  auth: {
    getToken() {
      try {
        const u = JSON.parse(localStorage.getItem('travelmate_user') || '{}');
        return u.token || null;
      } catch {
        return null;
      }
    },

    getCurrentUser() {
      try {
        const raw = localStorage.getItem('travelmate_user');
        if (!raw) return null;
        return JSON.parse(raw);
      } catch {
        return null;
      }
    },

    async login(email, password) {
      try {
        const res = await API.request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
        if (res.user) {
          localStorage.setItem('travelmate_user', JSON.stringify(res.user));
          return res.user;
        }
      } catch (err) {
        // Demo fallback
        if (email === 'demo@travelmate.vn' && password === 'demo123') {
          const user = { ...window.DEMO_DATA.currentUser, token: 'demo-token-xyz' };
          localStorage.setItem('travelmate_user', JSON.stringify(user));
          return user;
        }
        throw new Error(err.message || 'Email hoặc mật khẩu không chính xác');
      }
    },

    async register(name, email, password) {
      try {
        const res = await API.request('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password })
        });
        if (res.user) {
          localStorage.setItem('travelmate_user', JSON.stringify(res.user));
          return res.user;
        }
      } catch (err) {
        const user = {
          id: Date.now(),
          name,
          email,
          avatar: name ? name[0].toUpperCase() : 'U',
          role: 'user',
          token: 'demo-token-reg'
        };
        localStorage.setItem('travelmate_user', JSON.stringify(user));
        return user;
      }
    },

    logout() {
      localStorage.removeItem('travelmate_user');
      window.location.href = '/';
    }
  },

  // Destinations module
  destinations: {
    async list(filters = {}) {
      try {
        const params = new URLSearchParams(filters);
        const res = await API.request(`/destinations?${params.toString()}`);
        return res.data || [];
      } catch {
        // Fallback to rich client demo data
        let list = [...(window.DEMO_DATA.destinations || [])];
        if (filters.category && filters.category !== 'all') {
          list = list.filter(d => d.category.includes(filters.category));
        }
        if (filters.search) {
          const q = filters.search.toLowerCase();
          list = list.filter(d => d.name.toLowerCase().includes(q) || d.location.toLowerCase().includes(q));
        }
        return list;
      }
    },

    async getById(id) {
      try {
        const res = await API.request(`/destinations/${id}`);
        return res.data;
      } catch {
        const d = (window.DEMO_DATA.destinations || []).find(item => item.id == id);
        if (!d) throw new Error('Không tìm thấy điểm đến');
        return d;
      }
    }
  },

  // Trips module
  trips: {
    async list(filters = {}) {
      try {
        const params = new URLSearchParams(filters);
        const res = await API.request(`/trips?${params.toString()}`);
        return res.data || [];
      } catch {
        return [];
      }
    },

    async getById(id) {
      try {
        const res = await API.request(`/trips/${id}`);
        return res.data;
      } catch (err) {
        throw new Error('Không tìm thấy chuyến đi');
      }
    },

    async create(tripData) {
      return await API.request('/trips', {
        method: 'POST',
        body: JSON.stringify(tripData)
      });
    },

    async update(id, tripData) {
      return await API.request(`/trips/${id}`, {
        method: 'PUT',
        body: JSON.stringify(tripData)
      });
    },

    async delete(id) {
      return await API.request(`/trips/${id}`, {
        method: 'DELETE'
      });
    },

    async duplicate(id) {
      return await API.request(`/trips/${id}/duplicate`, {
        method: 'POST'
      });
    },

    async share(id, isPublic) {
      return await API.request(`/trips/${id}/share`, {
        method: 'POST',
        body: JSON.stringify({ isPublic })
      });
    },

    async addExpense(tripId, expense) {
      return await API.request(`/trips/${tripId}/expenses`, {
        method: 'POST',
        body: JSON.stringify(expense)
      });
    },

    async deleteExpense(tripId, expenseId) {
      return await API.request(`/trips/${tripId}/expenses/${expenseId}`, {
        method: 'DELETE'
      });
    },

    async generateItinerary(payload) {
      return await API.request('/trips/ai-generate', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    }
  },

  // Community module
  community: {
    async list(filters = {}) {
      try {
        const params = new URLSearchParams(filters);
        const res = await API.request(`/community?${params.toString()}`);
        return res.data || [];
      } catch {
        return [];
      }
    }
  },

  // Chat / AI Assistant
  chat: {
    async sendMessage(message, tripContext = {}) {
      return await API.request('/chat', {
        method: 'POST',
        body: JSON.stringify({ message, tripContext })
      });
    }
  }
};

window.API = API;
