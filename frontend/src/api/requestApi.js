import apiClient, { cleanParams, unwrapData } from './client';

export const requestApi = {
  async listRequests(params = {}) {
    const res = await apiClient.get('/api/requests', {
      params: cleanParams(params),
    });
    return unwrapData(res) || [];
  },

  async getRequestById(requestId) {
    const res = await apiClient.get(`/api/requests/${requestId}`);
    return unwrapData(res);
  },

  async getRequestHistory(requestId) {
    const res = await apiClient.get(`/api/requests/${requestId}/history`);
    return unwrapData(res) || [];
  },

  async createRequest({ categoryId, title, location, description, priority }) {
    const res = await apiClient.post('/api/requests', {
      categoryId: Number(categoryId),
      title,
      location,
      description,
      priority,
    });
    return unwrapData(res);
  },

  async updateRequest(requestId, { categoryId, title, location, description, priority }) {
    const res = await apiClient.put(`/api/requests/${requestId}`, {
      categoryId: Number(categoryId),
      title,
      location,
      description,
      priority,
    });
    return unwrapData(res);
  },

  async deleteRequest(requestId) {
    const res = await apiClient.delete(`/api/requests/${requestId}`);
    return res.data;
  },

  async assignTechnician(requestId, { assignedTo, remarks }) {
    const res = await apiClient.patch(`/api/requests/${requestId}/assign`, {
      assignedTo: Number(assignedTo),
      remarks: remarks || null,
    });
    return unwrapData(res);
  },

  async updatePriority(requestId, { priority }) {
    const res = await apiClient.patch(`/api/requests/${requestId}/priority`, {
      priority,
    });
    return unwrapData(res);
  },

  async updateStatus(requestId, { status, resolutionNote, remarks }) {
    const res = await apiClient.patch(`/api/requests/${requestId}/status`, {
      status,
      resolutionNote: resolutionNote || null,
      remarks: remarks || null,
    });
    return unwrapData(res);
  },
};
