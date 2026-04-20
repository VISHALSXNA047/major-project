import api from './api';

const assignmentService = {
  createAssignment: async (data) => {
    const response = await api.post('/assignments', data);
    return response.data;
  },

  submitAssignment: async (assignmentId, data) => {
    const response = await api.post(`/assignments/submit/${assignmentId}`, data);
    return response.data;
  },

  listAssignments: async () => {
    const response = await api.get('/assignments');
    return response.data;
  }
};

export default assignmentService;
