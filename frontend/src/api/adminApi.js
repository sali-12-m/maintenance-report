import apiClient, { cleanParams, unwrapData } from './client';

export const adminApi = {
  async getDashboardStats() {
    const res = await apiClient.get('/api/admin/dashboard');
    return unwrapData(res);
  },

  async listUsers(params = {}) {
    const res = await apiClient.get('/api/admin/users', {
      params: cleanParams(params),
    });
    return unwrapData(res) || [];
  },

  async getUserById(userId) {
    const res = await apiClient.get(`/api/admin/users/${userId}`);
    return unwrapData(res);
  },

  async createUser({ fullName, email, password, phone, role, isActive = true }) {
    const res = await apiClient.post('/api/admin/users', {
      fullName,
      email,
      password,
      phone: phone || null,
      role,
      isActive,
    });
    return unwrapData(res);
  },

  async updateUser(userId, { fullName, phone, role, isActive }) {
    const res = await apiClient.put(`/api/admin/users/${userId}`, {
      fullName,
      phone: phone === undefined ? null : phone,
      role,
      isActive,
    });
    return unwrapData(res);
  },

  async setUserActiveStatus(userId, isActive) {
    const res = await apiClient.patch(`/api/admin/users/${userId}/status`, {
      isActive,
    });
    return unwrapData(res);
  },
};
