import api from './api';

const userService = {
  getProfile: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },

  getAllUsers: async (role) => {
    const response = await api.get('/users', { params: { role } });
    return response.data;
  },

  getUser: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  updateUser: async (id, data) => {
    const response = await api.patch(`/users/${id}`, data);
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  }
};

export default userService;
