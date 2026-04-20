import api from './api';

const assignmentService = {
  getStudentDashboard: async () => {
    const response = await api.get('/assignments/my-dashboard');
    return response.data;
  },

  submitAssignment: async (assignmentId, data) => {
    const response = await api.post(`/assignments/${assignmentId}/submit`, data);
    return response.data;
  },

  createAssignment: async (data) => {
    const response = await api.post('/assignments', data);
    return response.data;
  },

  getSubmissions: async (assignmentId) => {
    const response = await api.get(`/assignments/${assignmentId}/submissions`);
    return response.data;
  }
};

export default assignmentService;
