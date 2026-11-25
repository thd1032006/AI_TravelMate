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

    const exchangesSession = ['/auth/login', '/auth/register', '/auth/logout'].includes(endpoint);
    const config = {
      credentials: token || exchangesSession ? 'same-origin' : 'omit',
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers
      }
    };

    try {
      const fetchJson = async baseUrl => {
        const response = await fetch(`${baseUrl}${endpoint}`, config);
        const data = await response.json().catch(error => {
          if (response.ok || config.signal?.aborted) throw error;
          return null;
        });
        return [response, data];
      };
      let [response, data] = await fetchJson(this.BASE_URL);

      // Chỉ chuyển sang tiền tố cũ khi máy chủ xác nhận đường dẫn chưa được đăng ký.
      const routeMissing = data?.code === 'API_ROUTE_NOT_FOUND' ||
        (data?.code == null && data?.error === 'Endpoint API không tồn tại');
      if (response.status === 404 && routeMissing && this.BASE_URL !== this.ALT_BASE_URL) {
        [response, data] = await fetchJson(this.ALT_BASE_URL);
      }

      if (!response.ok) {
        const error = new Error(data?.error || data?.message || `Lỗi HTTP: ${response.status}`);
        error.status = response.status;
        error.code = data?.code;
        throw error;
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
      const res = await API.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (res.user) {
        localStorage.setItem('travelmate_user', JSON.stringify(res.user));
        localStorage.setItem('user', JSON.stringify(res.user));
        return res.user;
      }
      throw new Error(res.error || 'Email hoặc mật khẩu không chính xác');
    },

    async register(name, email, password, confirmPassword) {
      const res = await API.request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, confirmPassword })
      });
      if (res.user) {
        localStorage.setItem('travelmate_user', JSON.stringify(res.user));
        localStorage.setItem('user', JSON.stringify(res.user));
        return res.user;
      }
      throw new Error(res.error || 'Lỗi khi đăng ký tài khoản');
    },

    async changePassword(currentPassword, newPassword, confirmPassword) {
      return await API.request('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword })
      });
    },

    async checkSoleAdmin() {
      return await API.request('/auth/sole-admin-check');
    },

    async deleteAccount(password, transferToUserId = null) {
      return await API.request('/auth/delete-account', {
        method: 'DELETE',
        body: JSON.stringify({ password, transferToUserId })
      });
    },

    async logout(redirect = '/') {
      try {
        await API.request('/auth/logout', { method: 'POST', signal: AbortSignal.timeout(3500) });
      } catch {
        // Vẫn kết thúc phiên trên thiết bị khi máy chủ chưa phản hồi.
      } finally {
        localStorage.removeItem('travelmate_user');
        localStorage.removeItem('user');
        window.location.href = redirect;
      }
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

    async share(id, isPublic, expectedVersion) {
      return await API.request(`/trips/${id}/share`, {
        method: 'POST',
        body: JSON.stringify({ isPublic, expectedVersion })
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

    async generateItinerary(payload, { signal } = {}) {
      return await API.request('/trips/ai-generate', {
        method: 'POST',
        signal,
        body: JSON.stringify(payload)
      });
    }
  },

  // Places & Candidate POIs module
  places: {
    async search(query, destination = '', limit = 10) {
      try {
        const params = new URLSearchParams({ q: query, destination, limit });
        const res = await API.request(`/places/search?${params.toString()}`);
        return res.data || [];
      } catch (err) {
        console.warn('Place search failed:', err);
        return [];
      }
    },
    async getCandidates(destination, category = '', limit = 30) {
      try {
        const params = new URLSearchParams({ destination, category, limit });
        const res = await API.request(`/places/candidates?${params.toString()}`);
        return res.data || [];
      } catch (err) {
        console.warn('Candidate places fetch failed:', err);
        return [];
      }
    },
    async getById(placeId) {
      try {
        const res = await API.request(`/places/${encodeURIComponent(placeId)}`);
        return res.data;
      } catch (err) {
        return null;
      }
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
    },
    async get(id) {
      const res = await API.request(`/community/${id}`);
      return res.data;
    },
    async create(postData) {
      return await API.request('/community', {
        method: 'POST',
        body: JSON.stringify(postData)
      });
    },
    async update(id, postData) {
      return await API.request(`/community/${id}`, {
        method: 'PUT',
        body: JSON.stringify(postData)
      });
    },
    async delete(id) {
      return await API.request(`/community/${id}`, {
        method: 'DELETE'
      });
    },
    async like(id) {
      return await API.request(`/community/${id}/like`, { method: 'POST' });
    },
    async save(id) {
      return await API.request(`/community/${id}/save`, { method: 'POST' });
    },
    async clone(id) {
      return await API.request(`/community/${id}/clone`, { method: 'POST' });
    },
    async getComments(id) {
      const res = await API.request(`/community/${id}/comments`);
      return res.data || [];
    },
    async addComment(id, content) {
      return await API.request(`/community/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content })
      });
    },
    async deleteComment(id, commentId) {
      return await API.request(`/community/${id}/comments/${commentId}`, {
        method: 'DELETE'
      });
    },
    async report(id, reason) {
      return await API.request(`/community/${id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      });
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
  },

  // Upload module
  upload: {
    async image(base64Data, filename = '') {
      return await API.request('/upload', {
        method: 'POST',
        body: JSON.stringify({ image: base64Data, filename })
      });
    }
  },

  // Favorites module (Danh sách điểm đến yêu thích)
  favorites: {
    async list() {
      try {
        const res = await API.request('/favorites');
        const list = res.data || [];
        try {
          localStorage.setItem('travelmate_favorites_cache', JSON.stringify(list.map(d => d.id)));
        } catch {}
        return list;
      } catch (err) {
        try {
          const raw = localStorage.getItem('travelmate_guest_favorites') || '[]';
          const ids = JSON.parse(raw);
          const allDests = window.DEMO_DATA?.destinations || [];
          return allDests.filter(d => ids.includes(d.id));
        } catch {
          return [];
        }
      }
    },

    async toggle(destinationId) {
      destinationId = Number(destinationId);
      try {
        const res = await API.request(`/favorites/${destinationId}`, { method: 'POST' });
        try {
          let cache = JSON.parse(localStorage.getItem('travelmate_favorites_cache') || '[]');
          if (res.favorited) {
            if (!cache.includes(destinationId)) cache.push(destinationId);
          } else {
            cache = cache.filter(id => id !== destinationId);
          }
          localStorage.setItem('travelmate_favorites_cache', JSON.stringify(cache));
        } catch {}
        return res;
      } catch (err) {
        let guestFavs = [];
        try { guestFavs = JSON.parse(localStorage.getItem('travelmate_guest_favorites') || '[]'); } catch {}
        const idx = guestFavs.indexOf(destinationId);
        let favorited = false;
        if (idx >= 0) {
          guestFavs.splice(idx, 1);
          favorited = false;
        } else {
          guestFavs.push(destinationId);
          favorited = true;
        }
        localStorage.setItem('travelmate_guest_favorites', JSON.stringify(guestFavs));
        return { success: true, favorited, isFavorite: favorited };
      }
    },

    async check(destinationId) {
      destinationId = Number(destinationId);
      try {
        const res = await API.request(`/favorites/check/${destinationId}`);
        return res;
      } catch {
        try {
          const cache = JSON.parse(localStorage.getItem('travelmate_favorites_cache') || localStorage.getItem('travelmate_guest_favorites') || '[]');
          const isFav = cache.includes(destinationId);
          return { success: true, favorited: isFav, isFavorite: isFav };
        } catch {
          return { success: true, favorited: false, isFavorite: false };
        }
      }
    },

    getLocalFavoriteIds() {
      try {
        const cache = localStorage.getItem('travelmate_favorites_cache') || localStorage.getItem('travelmate_guest_favorites') || '[]';
        return JSON.parse(cache);
      } catch {
        return [];
      }
    }
  },

  // Travel Map module (Bản đồ du lịch cá nhân & thế giới)
  travelMap: {
    async get() {
      const res = await API.request('/travel-map');
      const data = res.data || res;
      return Object.assign(data, { data });
    },
    async getWorld() {
      const res = await API.request('/travel-map/world');
      const data = res.data || res;
      return Object.assign(data, { data });
    },
    async saveProvince(province_code, status, visited_date, notes) {
      return await API.request('/travel-map', {
        method: 'POST',
        body: JSON.stringify({ province_code, status, visited_date, notes })
      });
    },
    async removeProvince(province_code) {
      return await API.request(`/travel-map/${encodeURIComponent(province_code)}`, {
        method: 'DELETE'
      });
    },
    async saveCountry(country_code, status, visited_date, notes) {
      return await API.request('/travel-map/world', {
        method: 'POST',
        body: JSON.stringify({ country_code, status, visited_date, notes })
      });
    },
    async removeCountry(country_code) {
      return await API.request(`/travel-map/world/${encodeURIComponent(country_code)}`, {
        method: 'DELETE'
      });
    },
    async save(currentMapData) {
      return await API.request('/travel-map', {
        method: 'POST',
        body: JSON.stringify({ provinces: currentMapData.provinces || currentMapData })
      });
    },
    async getShared(shareToken) {
      const res = await API.request(`/travel-map/shared/${shareToken}`);
      return res.data || res;
    },
    async createShare(includeNotes = false) {
      return await API.request('/travel-map/share', {
        method: 'POST',
        body: JSON.stringify({ includeNotes })
      });
    },
    async revokeShare() {
      return await API.request('/travel-map/share/revoke', {
        method: 'DELETE'
      });
    },
    async importLocal(items) {
      return await API.request('/travel-map/import', {
        method: 'POST',
        body: JSON.stringify({ items })
      });
    }
  },

  // Admin module
  admin: {
    async getStats() {
      const res = await API.request('/admin/stats');
      return res.data;
    },
    async getUsers() {
      const res = await API.request('/admin/users');
      return res.data || [];
    },
    async createUser(userData) {
      return await API.request('/admin/users', {
        method: 'POST',
        body: JSON.stringify(userData)
      });
    },
    async updateUserRole(userId, role) {
      return await API.request(`/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role })
      });
    },
    async updateUserStatus(userId, isActive) {
      return await API.request(`/admin/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive })
      });
    },

    async updateUserStatus(id, isActive) {
      return await API.request(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive })
      });
    },

    async resetUserPassword(id, newPassword) {
      return await API.request(`/admin/users/${id}/password`, {
        method: 'PATCH',
        body: JSON.stringify({ newPassword })
      });
    },

    async bulkDeleteUsers(ids, deleteTestUsers = false) {
      return await API.request('/admin/users/bulk-delete', {
        method: 'POST',
        body: JSON.stringify({ ids, deleteTestUsers })
      });
    },

    async bulkUpdateUserStatus(ids, isActive) {
      return await API.request('/admin/users/bulk-status', {
        method: 'POST',
        body: JSON.stringify({ ids, isActive })
      });
    },

    async deleteUser(id) {
      return await API.request(`/admin/users/${id}`, {
        method: 'DELETE'
      });
    },
    async getDestinations() {
      try {
        const res = await API.request('/admin/destinations');
        return res.data || [];
      } catch {
        return await API.destinations.list({ include_inactive: 1, all: 1 });
      }
    },
    async addDestination(destData) {
      return await API.request('/admin/destinations', {
        method: 'POST',
        body: JSON.stringify(destData)
      });
    },
    async updateDestination(id, destData) {
      return await API.request(`/admin/destinations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(destData)
      });
    },
    async deleteDestination(id) {
      return await API.request(`/admin/destinations/${id}`, {
        method: 'DELETE'
      });
    },
    async getChatLogs() {
      const res = await API.request('/admin/chat-logs');
      return res.data || [];
    },
    async getReviews() {
      const res = await API.request('/admin/reviews');
      return res.data || [];
    },
    async approveReview(id, isApproved) {
      return await API.request(`/admin/reviews/${id}/approve`, {
        method: 'PATCH',
        body: JSON.stringify({ isApproved })
      });
    },
    async deleteReview(id) {
      return await API.request(`/admin/reviews/${id}`, {
        method: 'DELETE'
      });
    },
    async getReports() {
      const res = await API.request('/admin/reports');
      return res.data || [];
    },
    async resolveReport(id, action) {
      return await API.request(`/admin/reports/${id}/resolve`, {
        method: 'PATCH',
        body: JSON.stringify({ action })
      });
    }
  }
};

window.API = API;
