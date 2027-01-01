import apiClient, { unwrapData } from './client';

export const categoryApi = {
  async listCategories(includeInactive = false) {
    const res = await apiClient.get('/api/categories', {
      params: includeInactive ? { includeInactive: true } : {},
    });
    return unwrapData(res) || [];
  },

  async createCategory({ categoryName, description }) {
    const res = await apiClient.post('/api/categories', {
      categoryName,
      description: description || null,
    });
    return unwrapData(res);
  },
};
