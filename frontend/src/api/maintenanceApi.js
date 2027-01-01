import apiClient, { cleanParams, unwrapData } from './client';

export const maintenanceApi = {
  async listAssignedRequests(params = {}) {
    const res = await apiClient.get('/api/maintenance/requests', {
      params: cleanParams(params),
    });
    return unwrapData(res) || [];
  },

  async getAssignedHistory() {
    const res = await apiClient.get('/api/maintenance/history');
    return unwrapData(res) || [];
  },
};
