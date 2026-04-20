import api from './api';

const notificationService = {
  getMyFeed: async () => {
    const response = await api.get('/notifications/me');
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },

  broadcast: async (data) => {
    // data: { title, message, targetRole }
    const response = await api.post('/notifications/broadcast', data);
    return response.data;
  }
};

export default notificationService;
