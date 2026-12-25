/**
 * Travel Trip - API Service Layer
 * REST API client with session isolation & account switch state cleanup
 */

const AI_STATE_VERSION = 'v2.0-fresh';
const AI_STATE_VERSION_KEY = 'travel-trip:ai-state-version';

// Accessing the storage property itself can throw when storage is blocked.
function availableStorage(name) {
  try { return globalThis[name]; } catch { return null; }
}

const API = {
  AI_STATE_VERSION,
  AI_STATE_VERSION_KEY,
  BASE_URL: '/api/v1',
  ALT_BASE_URL: '/api',

  ensureFreshAiClientState() {
    const ls = availableStorage('localStorage');
    const ss = availableStorage('sessionStorage');
    if (!ls || typeof ls.getItem !== 'function' || typeof ls.setItem !== 'function') return false;
    try {
      if (ls.getItem(AI_STATE_VERSION_KEY) === AI_STATE_VERSION) return false;
      const exactAiKeys = [
        'travel-trip:planner-handoff',
        'travel-trip:inline-chat-pending',
        'travelmate_quick_draft',
        'travel-trip:assistant-approved',
        'travel-trip:planner-login'
      ];
      const aiPrefixes = [
        'travel-trip:floating-assistant:',
        'travel-trip:planner-chat:',
        'travel-trip:planner-virtual:',
        'travel-trip:assistant:',
        'travel-trip:planner-form:',
        'travel-trip:planner:',
        'travel-trip:editor:'
      ];
      const purge = (store) => {
        if (!store) return;
        for (const k of exactAiKeys) store.removeItem?.(k);
        if (typeof store.key === 'function' && typeof store.length === 'number') {
          const matched = [];
          for (let i = 0; i < store.length; i++) {
            const k = store.key(i);
            if (k && aiPrefixes.some(p => k.startsWith(p))) matched.push(k);
          }
          for (const k of matched) store.removeItem?.(k);
        }
      };
      purge(ls);
      purge(ss);
      ls.setItem(AI_STATE_VERSION_KEY, AI_STATE_VERSION);
      return true;
    } catch {
      return false;
    }
  },

  showExistingPost(error, target) {
    const id = error?.data?.existingPostId;
    if (!target || !Number.isSafeInteger(id) || error.code !== 'DUPLICATE_POST') return;
    const link = document.createElement('a');
    link.href = '/community.html?post=' + id;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Mở bài đã chia sẻ';
    target.append(' ', link);
  },

  async request(endpoint, options = {}) {
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };

    const token = this.auth.getToken();
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const exchangesSession = ['/auth/login', '/auth/user/login', '/auth/admin/login', '/auth/register', '/auth/register/verify', '/auth/logout'].includes(endpoint);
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

      const routeMissing = data?.code === 'API_ROUTE_NOT_FOUND' ||
        (data?.code == null && data?.error === 'Endpoint API không tồn tại');
      if (response.status === 404 && routeMissing && this.BASE_URL !== this.ALT_BASE_URL) {
        [response, data] = await fetchJson(this.ALT_BASE_URL);
      }

      if (!response.ok) {
        const error = new Error(data?.error || data?.message || `Lỗi HTTP: ${response.status}`);
        error.status = response.status;
        error.code = data?.code;
        error.adminLoginUrl = data?.adminLoginUrl;
        error.data = data;
        throw error;
      }
      return data;
    } catch (err) {
      if (!config.signal?.aborted) console.warn(`API call failed for ${endpoint}:`, err.message);
      throw err;
    }
  },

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

    clearClientState() {
      const exactKeys = [
        'travelmate_user', 'user', 'token',
        'travelmate_favorites_cache', 'travelmate_guest_favorites',
        'traveltrip_guest_map', 'traveltrip_guest_world_map',
        'travel_map_guest_vn', 'travel_map_scope',
        'travel-trip:planner-handoff', 'travel-trip:inline-chat-pending',
        'travel-trip:assistant-approved', 'travel-trip:planner-login',
        'travelmate_quick_draft', 'travelmate_redirect_url',
        AI_STATE_VERSION_KEY
      ];
      const prefixes = [
        'travel_map_user_', 'travel-trip:assistant:', 'travel-trip:floating-assistant:',
        'travel-trip:planner-chat:', 'travel-trip:planner-virtual:', 'travel-trip:editor:',
        'travel-trip:planner-form:', 'travel-trip:planner:'
      ];
      const wipe = (store) => {
        if (!store) return;
        try {
          for (const k of exactKeys) store.removeItem?.(k);
          if (typeof store.key === 'function' && typeof store.length === 'number') {
            const toRemove = [];
            for (let i = 0; i < store.length; i++) {
              const k = store.key(i);
              if (k && prefixes.some(p => k.startsWith(p))) toRemove.push(k);
            }
            for (const k of toRemove) store.removeItem?.(k);
          }
        } catch {}
      };
      wipe(availableStorage('localStorage'));
      wipe(availableStorage('sessionStorage'));
    },

    clearLocalSession() {
      this.clearClientState();
    },

    async login(email, password) {
      const res = await API.request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (res.user) {
        this.clearClientState();
        localStorage.setItem('travelmate_user', JSON.stringify(res.user));
        localStorage.setItem('user', JSON.stringify(res.user));
        return res.user;
      }
      throw new Error(res.error || 'Email hoặc mật khẩu không chính xác');
    },

    async adminLogin(email, password) {
      const res = await API.request('/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (res.user) {
        this.clearClientState();
        localStorage.setItem('travelmate_user', JSON.stringify(res.user));
        localStorage.setItem('user', JSON.stringify(res.user));
        return res.user;
      }
      throw new Error(res.error || 'Email hoặc mật khẩu không chính xác');
    },

    async register(name, email, password, confirmPassword, otpCode) {
      const res = await API.request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, confirmPassword, ...(otpCode ? { otpCode } : {}) })
      });
      if (res.user) {
        this.clearClientState();
        localStorage.setItem('travelmate_user', JSON.stringify(res.user));
        localStorage.setItem('user', JSON.stringify(res.user));
        return res.user;
      }
      throw new Error(res.error || 'Lỗi khi đăng ký tài khoản');
    },

    async sendRegisterOtp(name, email, password, confirmPassword) {
      return await API.request('/auth/register/send-otp', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, confirmPassword })
      });
    },

    async verifyRegisterOtp(name, email, password, confirmPassword, otpCode) {
      const res = await API.request('/auth/register/verify', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, confirmPassword, otpCode })
      });
      if (res.user) {
        this.clearClientState();
        localStorage.setItem('travelmate_user', JSON.stringify(res.user));
        localStorage.setItem('user', JSON.stringify(res.user));
        return res.user;
      }
      throw new Error(res.error || 'Xác minh OTP đăng ký thất bại');
    },

    async sendForgotPasswordOtp(email) {
      return await API.request('/auth/forgot-password/send-otp', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
    },

    async verifyForgotPasswordOtp(email, otpCode) {
      return await API.request('/auth/forgot-password/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ email, otpCode })
      });
    },

    async resetPasswordWithToken(email, resetToken, newPassword, confirmPassword) {
      return await API.request('/auth/forgot-password/reset', {
        method: 'POST',
        body: JSON.stringify({ email, resetToken, newPassword, confirmPassword })
      });
    },

    async resetPasswordWithOtp(email, otpCode, newPassword, confirmPassword) {
      return await API.request('/auth/forgot-password/reset', {
        method: 'POST',
        body: JSON.stringify({ email, otpCode, newPassword, confirmPassword })
      });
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
      try { sessionStorage.removeItem('traveltrip:planner-prompt'); sessionStorage.removeItem('traveltrip:advice-draft'); } catch {}
      try {
        await API.request('/auth/logout', { method: 'POST', signal: AbortSignal.timeout(3500) });
      } catch {
        // Still end local session if server did not reply
      } finally {
        this.clearClientState();
        window.location.href = redirect;
      }
    }
  },

  destinations: {
    async list(filters = {}) {
      const params = new URLSearchParams(filters);
      const res = await API.request(`/destinations?${params.toString()}`);
      return res.data || [];
    },

    async getById(id) {
      const res = await API.request(`/destinations/${id}`);
      return res.data;
    }
  },

  trips: {
    async list(filters = {}) {
      const params = new URLSearchParams(filters);
      const res = await API.request(`/trips?${params.toString()}`);
      return res.data || [];
    },

    async getById(id) {
      const res = await API.request(`/trips/${id}`);
      return res.data;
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

  places: {
    async search(query, destination = '', limit = 10, scope = '') {
      const params = new URLSearchParams({ q: query, destination, limit });
      if (scope) params.set('scope', scope);
      const res = await API.request(`/places/search?${params.toString()}`);
      return res.data || [];
    },
    async getCandidates(destination, category = '', limit = 30) {
      const params = new URLSearchParams({ destination, category, limit });
      const res = await API.request(`/places/candidates?${params.toString()}`);
      return res.data || [];
    },
    async exploreSuggestions(destinations = [], query = '', kind = 'all', limit = 40) {
      const destStr = Array.isArray(destinations) ? destinations.filter(Boolean).join(',') : String(destinations || '');
      const params = new URLSearchParams({ destinations: destStr, q: query, kind, limit: String(limit) });
      const res = await API.request(`/places/explore-suggestions?${params.toString()}`);
      return res;
    },
    async getById(placeId) {
      const res = await API.request(`/places/${encodeURIComponent(placeId)}`);
      return res.data;
    },
    async explorePosts(options = {}) {
      return (await API.places.explorePostsPage(options)).data || [];
    },
    async explorePostsPage({ destinationId = null, minRating = null, placeOnly = false, limit = 40, offset = 0 } = {}) {
      const params = new URLSearchParams({ limit: String(limit) });
      if (destinationId) params.set('destinationId', String(destinationId));
      if (minRating != null) params.set('minRating', String(minRating));
      if (placeOnly) params.set('placeOnly', '1');
      params.set('offset',String(offset));
      return API.request(`/places/explore-posts?${params.toString()}`);
    }
  },

  community: {
    async list(filters = {}) {
      const res = await API.request('/community?' + new URLSearchParams(filters));
      return res.data;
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
    async delete(id, reason) {
      return await API.request(`/community/${id}`, {
        method: 'DELETE', body:JSON.stringify({reason})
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
    async addComment(id, content, parentId = null, requestKey = null) {
      return await API.request(`/community/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content, parentId, requestKey })
      });
    },
    async deleteComment(id, commentId) {
      return await API.request(`/community/${id}/comments/${commentId}`, {
        method: 'DELETE'
      });
    },
    async hideComment(id, commentId, hidden = true) {
      return await API.request(`/community/${id}/comments/${commentId}/hide`, {
        method: 'PATCH',
        body: JSON.stringify({ hidden })
      });
    },
    async report(id, reason, description, requestKey) {
      return await API.request(`/community/${id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason, description, requestKey })
      });
    }
  },

  reviews: {
    list(filters = {}) { return API.request('/reviews?' + new URLSearchParams(filters)); },
    create(body) { return API.request('/reviews', { method:'POST',body:JSON.stringify(body) }); }
  },

  chat: {
    async sendMessage(message, tripContext = {}) {
      return await API.request('/chat', {
        method: 'POST',
        body: JSON.stringify({ message, tripContext })
      });
    }
  },

  upload: {
    async image(base64Data, filename = '') {
      return await API.request('/upload', {
        method: 'POST',
        body: JSON.stringify({ image: base64Data, filename })
      });
    },
    async library() {
      return await API.request('/upload/library');
    }
  },

  favorites: {
    async list() {
      if (!API.auth.getToken()) return [];
      const res = await API.request('/favorites');
      return res.data || [];
    },

    async toggle(destinationId) {
      destinationId = Number(destinationId);
      return await API.request(`/favorites/${destinationId}`, { method: 'POST' });
    },

    async check(destinationId) {
      if (!API.auth.getToken()) return { success: true, favorited: false, isFavorite: false };
      destinationId = Number(destinationId);
      return await API.request(`/favorites/check/${destinationId}`);
    },

    getLocalFavoriteIds() {
      return [];
    }
  },

  // Travel Map module (Bản đồ du lịch Việt Nam 34 tỉnh/thành)
  travelMap: {
    async get() {
      const res = await API.request('/travel-map');
      const data = res.data || res;
      return Object.assign(data, { data });
    },
    async saveProvince(province_code, status, visited_date, notes) {
      return await API.request('/travel-map', {
        method: 'POST',
        body: JSON.stringify({ province_code, status, visited_date, notes })
      });
    },
    async update(province_code, payload = {}) {
      return await this.saveProvince(
        province_code,
        payload.status,
        payload.visited_date || payload.visitedDate || null,
        payload.notes || payload.note || null
      );
    },
    async removeProvince(province_code) {
      return await API.request(`/travel-map/${encodeURIComponent(province_code)}`, {
        method: 'DELETE'
      });
    },
    async remove(province_code) {
      return await this.removeProvince(province_code);
    },
    async save(currentMapData) {
      return await API.request('/travel-map', {
        method: 'POST',
        body: JSON.stringify({ provinces: currentMapData.provinces || currentMapData })
      });
    },
    async getShared(shareToken) {
      const res = await API.request(`/travel-map/shared/${encodeURIComponent(shareToken)}`);
      return res.data || res;
    },
    async createShare(includeNotes = false) {
      return await API.request('/travel-map/share', {
        method: 'POST',
        body: JSON.stringify({ include_notes: includeNotes, includeNotes })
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
    async updateUserStatus(id, isActive) {
      return await API.request(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive })
      });
    },
    async resetUserPassword(id, newPassword, extra = {}) {
      return await API.request(`/admin/users/${id}/password`, {
        method: 'PATCH',
        body: JSON.stringify({ newPassword, ...extra })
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
    async getReviews(params = {}) {
      const qs = new URLSearchParams(Object.entries(params || {}).filter(([, v]) => v !== '' && v != null)).toString();
      const res = await API.request(`/admin/reviews${qs ? '?' + qs : ''}`);
      return res.data || [];
    },
    async approveReview(id, isApproved) {
      return await API.request(`/admin/reviews/${id}/approve`, {
        method: 'PATCH',
        body: JSON.stringify({ isApproved })
      });
    },
    async deleteReview(id, reason) {
      return await API.request(`/admin/reviews/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason })
      });
    },
    async getCommunityModeration(status = 'all') {
      const res = await API.request(`/admin/community?status=${encodeURIComponent(status)}`);
      return res.data || [];
    },
    async getCommunityModerationDetail(id) {
      const res = await API.request(`/admin/community/${id}`);
      return res.data;
    },
    async approveCommunityPost(id, approved = true) {
      return await API.request(`/admin/community/${id}/approve`, {
        method: 'PATCH',
        body: JSON.stringify({ approved })
      });
    },
    async deleteCommunityPost(id, reason) {
      return await API.request(`/admin/community/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason })
      });
    },
    async getReports(status = 'all') {
      const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
      const res = await API.request(`/admin/reports${qs}`);
      return res.data || [];
    },
    async resolveReport(id, action, reason) {
      return await API.request(`/admin/reports/${id}/resolve`, {
        method: 'PATCH',
        body: JSON.stringify({ action, reason })
      });
    },
    async getMyPermissions() {
      const res = await API.request('/admin/me/permissions');
      return res.data;
    },
    async getRoles() {
      const res = await API.request('/admin/roles');
      return res.data;
    },
    async updateUserPermissions(userId, payload) {
      return await API.request(`/admin/users/${userId}/permissions`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    },
    async getPlaces(params = {}) {
      const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null));
      return await API.request(`/admin/places?${qs.toString()}`);
    },
    async updatePlace(placeId, payload) {
      return await API.request(`/admin/places/${encodeURIComponent(placeId)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    },
    async createPlace(payload) {
      return await API.request('/admin/places', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
    },
    async getCommunityPosts(params = {}) {
      const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null));
      const res = await API.request(`/admin/community-posts?${qs.toString()}`);
      return res.data || [];
    },
    async updateCommunityPost(id, payload) {
      return await API.request(`/admin/community-posts/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
    },
    async updateCommunityPostStatus(id, action, reason = '') {
      return await API.request(`/admin/community-posts/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ action, reason })
      });
    },
    async getSupportRequests(status = 'all') {
      const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
      const res = await API.request(`/admin/support-requests${qs}`);
      return res.data || [];
    },
    async updateSupportRequest(id, payload) {
      return await API.request(`/admin/support-requests/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      });
    },
    async getAuditLogs() {
      const res = await API.request('/admin/audit-logs');
      return res.data || [];
    },
    async getSettings() {
      const res = await API.request('/admin/settings');
      return res.data || [];
    },
    async saveSettings(settings) {
      return await API.request('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ settings })
      });
    },

    async updatePlannerPlace(placeId, data) {
      return await API.request(`/admin/planner-places/${encodeURIComponent(placeId)}`, {
        method: 'PUT',
        body: JSON.stringify(data || {})
      });
    },

    async approvePlannerPlace(placeId) {
      return await API.request(`/admin/planner-places/${encodeURIComponent(placeId)}/approve`, {
        method: 'POST',
        body: JSON.stringify({})
      });
    },

    async deletePlannerPlace(placeId, reason) {
      return await API.request(`/admin/planner-places/${encodeURIComponent(placeId)}`, {
        method: 'DELETE',
        body: JSON.stringify({ reason })
      });
    }
  }
};

window.API = API;
if (typeof document !== 'undefined') {
  API.ensureFreshAiClientState();
}
