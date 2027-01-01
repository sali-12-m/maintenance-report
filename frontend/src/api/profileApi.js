import apiClient, { unwrapData } from './client';

export const profileApi = {
  async getProfile() {
    const res = await apiClient.get('/api/profile');
    return unwrapData(res);
  },

  async updateProfile({ fullName, phone, currentPassword, newPassword }) {
    const payload = {
      fullName,
      phone: phone === undefined ? null : phone,
    };
    if (newPassword && newPassword.trim() !== '') {
      payload.currentPassword = currentPassword;
      payload.newPassword = newPassword;
    }
    const res = await apiClient.put('/api/profile', payload);
    return unwrapData(res);
  },
};
