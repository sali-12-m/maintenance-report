import apiClient, { unwrapData } from './client';

export const authApi = {
  async getMe() {
    const res = await apiClient.get('/api/auth/me');
    return unwrapData(res);
  },

  async login({ email, password }) {
    const res = await apiClient.post('/api/auth/login', { email, password });
    return unwrapData(res);
  },

  async register({ fullName, email, password, phone, role }) {
    const res = await apiClient.post('/api/auth/register', {
      fullName,
      email,
      password,
      phone: phone || null,
      role,
    });
    return {
      user: unwrapData(res),
      message: res.data?.message || 'Account registered successfully.',
    };
  },

  async logout() {
    const res = await apiClient.post('/api/auth/logout');
    return res.data;
  },
};
