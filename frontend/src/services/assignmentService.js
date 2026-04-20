import api from './api';

const assignmentService = {
  getAssignments: async () => {
    const response = await api.get('/assignments');
    return response.data;
  },

  createAssignment: async (data) => {
    const response = await api.post('/assignments', data);
    return response.data;
  },

  submitAssignment: async (id, data) => {
    const response = await api.post(`/assignments/submit/${id}`, data);
    return response.data;
  }
};

export default assignmentService;
