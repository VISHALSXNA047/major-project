import api from './api';

const engagementService = {
  // Assignments
  getAssignments: async (subjectId) => {
    const response = await api.get(`/assignments?subjectId=${subjectId}`);
    return response.data;
  },

  createAssignment: async (assignmentData) => {
    const response = await api.post('/assignments', assignmentData);
    return response.data;
  },

  submitAssignment: async (id, submissionData) => {
    const response = await api.post(`/assignments/submit/${id}`, submissionData);
    return response.data;
  },

  // Notifications
  getNotifications: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },

  broadcastNotification: async (data) => {
    const response = await api.post('/notifications', data);
    return response.data;
  }
};

export default engagementService;
